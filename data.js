// Décroissance — données (géographie fictive : l'Ostrane). Acte I : le MVP ; acte II : le réseau (issue #14) ;
// acte III : les gens (issue #15) ; acte IV : le legs (issue #16) ; acte V : rendre (issue #17) ; les fins (issue #20) ;
// le mode Croissance (issue #19).
// Valeurs de réglage. Toutes les durées sont en secondes de jeu réelles.
(function (root) {
  const DATA = {
    pays: 'Ostrane',
    E0: 1_000_000_000,   // Empreinte de départ
    K0: 6,              // Capacité/s à E = E0
    KEXP: 0.6,           // K/s = K0 × (E/E0)^KEXP
    KCAP: 1150,          // stock de Capacité maximal : de quoi payer l'aciérie, le plus cher des chantiers (#9)
    PLANCHER0: 2.4,         // plancher irréductible : un seul chiffre (issue #4), doublé à chaque relance
    TICK: 0.1,           // 10 Hz
    OFFLINE_CAP: 12 * 3600,

    // Bouton Croissance
    // coAuto : quand le Conseil relance sans vous, la croissance rachète l'adhésion (et sort de la spirale).
    RELANCE: { dur: 90, g: 4.0, kMul: 4, speedMul: 2, co: 3, coAuto: 15, plancherMul: 2, autoSeuil: 20, autoCooldown: 240 },

    // Reconversion des déplacés en Mains
    RECONV: { batch: 300, dur: 45, co: 0.5 },

    // Consentement
    CO_EQ: 70,           // valeur d'équilibre vers laquelle Co dérive
    CO_DRIFT: 0.6 / 60,  // points / s
    CO_HATE: 0.55 / 60,   // points / s perdus par chantier simultané au-delà du premier

    // Pauses
    PAUSE_STABILISE: 3,
    PAUSE_CHIFFRE: 2.2,
    PAUSE_ACTE: 4,       // carton d'ouverture d'un acte
    PAUSE_PLANCHER: 3,   // l'Empreinte s'arrête sur le plancher

    // Acte II : le réseau. Production et demande en MW ; la marge entre les deux fait tout.
    REBOND: 1,           // %/min de croissance quand toute la production est en trop (marge / production = 1)
    DELESTAGE: ['industrie', 'commerce', 'ville', 'vital'],   // ordre du délestage, affiché au joueur
    SOBRIETE: 0.7,       // part de la demande des villes qui reste après la mesure de sobriété
    POSTE: { x: 270, y: 296 },   // poste électrique où convergent les lignes du réseau, sur la carte

    // Acte III : les gens. Les Mains deviennent le goulot, le Consentement devient volatil.
    SEMAINE: 5,              // secondes réelles par semaine fictive (formations, attente)
    MAINS_MAX: 40000,        // plafond humain : Mains disponibles, engagées et en formation
    CO_ATTENTE: 0.4 / 60,    // points / s perdus par millier de personnes qui attendent une formation
    CO_FORMES: 1,            // points rendus quand un lot finit sa formation : +0,5 net par lot
    // Vivres, en points : 100 couvre les besoins du pays. Une exploitation qu'on démantèle cesse de produire à
    // l'ouverture du chantier, et sa terre, convertie, en rend `releve` en `releveDur` s. Sous 100 : pénurie.
    VIVRES: { besoin: 100, base: 30, ceintures: 30, releve: 0.9, releveDur: 300, casse: 15 / 60, co: 0.1 / 60 },

    // Acte IV : le legs. Sans Capacité, un élément de l'acte se fait à bras : ce facteur sur ses Mains ou ses gardiens.
    A_BRAS: 2,

    // Acte V : rendre. Ce qui reste se rend à la main, un geste à la fois, région par région. Chaque région demande
    // les quatre gestes. part = part de l'Empreinte restante que le geste retire ; M = l'équipe, qui reste ensuite sur
    // la terre rendue et sort du jeu ; T = points de Terre rendue, repoussés en regen s. Durées et repousses tiennent
    // R3 : aucun geste de plus de 90 s, même fait par les habitants, aucune repousse de plus de 4 min.
    GESTES: [
      { cle: 'demonter', nom: 'Démonter', part: 0.12, M: 400, dur: 35, T: 0.4, regen: 120,
        desc: 'Les dernières lignes, les clôtures, les glissières, les panneaux.' },
      { cle: 'debitumer', nom: 'Débitumer', part: 0.17, M: 900, dur: 45, T: 0.9, regen: 240,
        desc: 'Les routes, les parkings, les dalles : le sol dessous revoit la pluie.' },
      { cle: 'rouvrir', nom: 'Rouvrir', part: 0.14, M: 600, dur: 40, T: 0.7, regen: 180,
        desc: "Les ruisseaux busés, les seuils, les berges : l'eau reprend son lit." },
      { cle: 'planter', nom: 'Planter', part: 0.09, M: 300, dur: 30, T: 0.6, regen: 240,
        desc: "Des haies, des vergers, des bois. Il faudra trente ans pour qu'ils fassent de l'ombre." },
    ],
    // Sans assez de Mains pour une équipe, les habitants font le geste : `lent` fois plus long, et `co` points de Consentement.
    HABITANTS: { lent: 2, co: 3 },

    // Les décisions (§7, issue #18) : cinq branches de deux décisions exclusives, prises une fois, sans retour. Une branche
    // s'ouvre avec son acte et se ferme avec lui ; ne pas décider ne change rien. Effets, selon la décision :
    //   kMul : Capacité/s multipliée, jusqu'à la fin de la partie, ou pendant kDur s ;
    //   avance : Capacité avancée à l'ouverture de l'acte IV, au-delà du plafond ;
    //   co : Consentement, tout de suite ; coupures : sur les délestages et privations, { casse, co } multipliés ;
    //   mains : part des Mains (engagées comprises) ajoutée tout de suite, prise parmi ceux qui attendent une formation ;
    //   retour : { dans, co }, le retour de bâton ; derive : points/s du retour du Consentement vers CO_EQ ;
    //   usure : facteur sur l'usure (attente, chantiers menés de front) ; scandale : Consentement à la première Casse ;
    //   perteMains : part des Mains disponibles qui quittent le jeu, sur la terre ; terre : vitesse de repousse ;
    //   coTerre : Consentement gagné par point de Terre rendue.
    // Le plafond ×2 (I2) vaut par ressource, places de formation comprises : les Mains ne prennent donc rien de permanent.
    DECISIONS: [
      { id: 'energie', nom: 'Énergie', acte: 2, choix: [
        { id: 'rationnement', nom: 'Rationnement', kMul: 1.35, co: -10,
          desc: "Des quotas d'électricité par foyer et par entreprise, fixés par l'État." },
        { id: 'marche', nom: 'Marché', coupures: { casse: 1.5, co: 0 },
          desc: "Le prix de l'électricité suit la rareté. Les foyers qui ne peuvent plus payer sont coupés par leur fournisseur, et non par l'État." },
      ] },
      { id: 'dette', nom: 'Dette', acte: 2, choix: [
        { id: 'amnistie', nom: 'Amnistie', kMul: 1.25,
          desc: "L'Ostrane cesse de rembourser ses créanciers." },
        { id: 'honorer', nom: 'Honorer', kMul: 0.75, kDur: 2400, avance: 500,
          desc: "L'Ostrane rembourse, à chaque échéance." },
      ] },
      { id: 'travail', nom: 'Travail', acte: 3, choix: [
        { id: 'requisition', nom: 'Réquisition', mains: 0.8, retour: { dans: 600, co: -20 },
          desc: 'Ceux qui attendent une formation sont affectés aux chantiers, sans formation.' },
        { id: 'volontariat', nom: 'Volontariat', mains: 0.25, co: 10,
          desc: "Ceux qui le veulent rejoignent les chantiers sans attendre leur formation." },
      ] },
      { id: 'information', nom: 'Information', acte: 3, choix: [
        { id: 'publier', nom: 'Tout publier', co: -20, derive: 1.0 / 60,
          desc: 'Chaque personne touchée est comptée et publiée.' },
        { id: 'gerer', nom: 'Gérer', usure: 0.5, scandale: -30,
          desc: 'La communication accompagne chaque chantier.' },
      ] },
      { id: 'terre', nom: 'Terre', acte: 4, choix: [
        { id: 'retourTerre', nom: 'Retour à la terre', perteMains: 0.3, terre: 1.4, coTerre: 0.5,
          desc: 'Des familles reprennent les terres rendues, pour les cultiver.' },
        { id: 'rewilding', nom: 'Rewilding', terre: 1.1,
          desc: 'Les terres rendues sont laissées à elles-mêmes.' },
      ] },
    ],

    // Les fins. Poursuivre : chaque pas retire `part` de ce qui reste ; le premier dure `dur` s, chacun le double du précédent.
    POURSUIVRE: { part: 0.10, dur: 60 },
    // L'épilogue : secondes entre deux lignes de l'inventaire.
    EPILOGUE: { ligne: 4 },

    // Le mode Croissance : qui ne relâche jamais le bouton peut ne plus l'arrêter. La carte se rejoue à l'envers,
    // en incrémental classique : les sites sont des générateurs, payés en Capacité, sans plafond.
    //   chaine : relances enchaînées avant que « Ne plus arrêter » apparaisse ; delai : s entre la fin d'une relance
    //     et la suivante pour qu'elles s'enchaînent ;
    //   duree : s de mode avant que l'écran se fige (et pas avant que l'Empreinte ait dépassé celle du départ) ;
    //   g0 : %/min de croissance dès le basculement ; k0 : Capacité/s au basculement, qui suit ensuite l'Empreinte ;
    //   tiers : par acte, le coût du premier niveau d'un site et la croissance de chaque niveau, en %/min ;
    //   ratio : chaque niveau coûte tant de fois le précédent ;
    //   palier : chiffres gagnés entre deux paliers ; à chaque palier, la Capacité reçue est multipliée par palierK,
    //     et les sites de l'acte suivant s'ouvrent ; auto : palier où l'achat automatique se débloque ;
    //   co : points de Consentement gagnés par minute ; Emax : garde-fou numérique.
    CROISSANCE: {
      chaine: 3, delai: 30, duree: 600,
      g0: 500, k0: 30, ratio: 4,
      tiers: [{ cout: 200, g: 0.55 }, { cout: 7.5e4, g: 0.75 }, { cout: 1e7, g: 0.95 }, { cout: 1.2e9, g: 1.2 }],
      palier: 3, palierK: 2, auto: 2,
      co: 20, achatsMax: 400, Emax: 1e250,
    },

    // Régions de la carte. Au deuxième chiffre perdu, la plus démantelée s'éteint.
    regions: {
      'Valdrance': { code: 'valdrance', nom: 'Valdrance', x: 250, y: 150, r: 125 },
      'Cherbaix': { code: 'cherbaix', nom: 'Le bassin de Cherbaix', x: 485, y: 250, r: 95 },
      'Méraud': { code: 'meraud', nom: 'Méraud', x: 120, y: 375, r: 85 },
      'Orvenne': { code: 'orvenne', nom: 'Orvenne', x: 265, y: 425, r: 90 },
      'Vallée de la Sère': { code: 'sere', nom: 'La vallée de la Sère', x: 345, y: 300, r: 85 },
      'Plaine': { code: 'plaine', nom: 'La plaine de Valdrance', x: 140, y: 270, r: 80 },
      'Morvel': { code: 'morvel', nom: 'La pointe de Morvel', x: 540, y: 352, r: 55 },
    },

    // Sites (E = Empreinte retirée à la clôture, à l'acte I ; part = part de l'Empreinte restante retirée, ensuite ;
    //        g = contribution à la croissance, %/min)
    sites: [
      { id: 'pub', nom: 'Régie publicitaire nationale', region: 'Valdrance',
        E: 3.0e6, K: 60, M: 0, dur: 40, g: 0.3, deplaces: 400, co: 0, T: 0.15, regen: 240, kBack: 0,
        court: 'Publicité', x: 236, y: 152,
        desc: 'Affichage, écrans, démarchage. Douze mille panneaux, et la moitié des recettes des journaux du pays.' },
      { id: 'credit', nom: 'Crédit à la consommation', region: 'Valdrance',
        E: 3.0e6, K: 60, M: 0, dur: 40, g: 0.3, deplaces: 500, co: 0, T: 0.15, regen: 240, kBack: 0,
        court: 'Crédit', x: 350, y: 112,
        desc: 'Paiement en douze fois et extensions de garantie : de quoi remplacer téléphones et appareils tous les deux ou trois ans.' },
      { id: 'aero', nom: "Aérodrome d'affaires de Valdrance", region: 'Valdrance',
        E: 4.0e6, K: 140, M: 200, dur: 60, g: 0.25, deplaces: 300, co: 3, T: 0.6, regen: 360, kBack: 60,
        court: 'Aérodrome', x: 196, y: 208,
        desc: "Jets privés, aviation d'affaires et vols de loisir. Une piste de 2 400 m, quarante mouvements par jour." },
      { id: 'suv', nom: 'Usine de SUV de Cherbaix', region: 'Cherbaix',
        E: 6.0e6, K: 150, M: 200, dur: 60, g: 0.3, deplaces: 900, co: 3, T: 0.45, regen: 360, kBack: 80,
        court: 'Usine SUV', x: 472, y: 204,
        desc: "Deux tonnes par véhicule. Alimentée par la centrale à charbon voisine." },
      { id: 'dc', nom: "Data center d'Orvenne", region: 'Orvenne',
        E: 4.0e6, K: 140, M: 200, dur: 60, g: 0.25, deplaces: 200, co: 3, T: 0.3, regen: 300, kBack: 60,
        court: 'Data center', x: 318, y: 394,
        desc: 'Quarante mégawatts, jour et nuit, pour miner des cryptoactifs.' },
      { id: 'mode', nom: "Mode rapide d'Orvenne", region: 'Orvenne',
        E: 2.5e6, K: 50, M: 0, dur: 35, g: 0.25, deplaces: 300, co: 0, T: 0.1, regen: 240, kBack: 0,
        court: 'Mode rapide', x: 226, y: 352,
        desc: 'Un entrepôt et trois cents boutiques. Une collection toutes les six semaines, quarante mille tonnes de vêtements jetés par an.' },
      { id: 'jetable', nom: 'Électroménager de la Sère', region: 'Vallée de la Sère',
        E: 3.0e6, K: 70, M: 0, dur: 40, g: 0.25, deplaces: 300, co: 0, T: 0.15, regen: 240, kBack: 20,
        court: 'Électroménager', x: 300, y: 262,
        desc: "Lave-linge, fours et aspirateurs garantis deux ans. Les pièces détachées ne sont plus fabriquées au bout de cinq." },
      { id: 'croisiere', nom: 'Terminal de croisière de Méraud', region: 'Méraud',
        E: 3.0e6, K: 120, M: 200, dur: 55, g: 0.25, deplaces: 250, co: 2, T: 0.35, regen: 300, kBack: 40,
        court: 'Croisières', x: 72, y: 442,
        desc: 'Trois paquebots par semaine en saison, à quai moteurs allumés. Six mille passagers par escale.' },
      { id: 'golf', nom: 'Golfs irrigués de la plaine', region: 'Plaine',
        E: 2.0e6, K: 90, M: 150, dur: 50, g: 0.25, deplaces: 100, co: 2, T: 0.55, regen: 300, kBack: 20,
        court: 'Golfs', x: 100, y: 196,
        desc: "Quatre parcours de dix-huit trous, arrosés chaque nuit d'avril à octobre : deux millions de mètres cubes par an." },
      { id: 'ciment', nom: 'Cimenterie de la Sère', region: 'Vallée de la Sère',
        E: 3.0e7, K: 350, M: 600, dur: 170, g: 0, deplaces: 800, co: 0, T: 0.8, regen: 480, kBack: 200,
        court: 'Cimenterie', x: 336, y: 300,
        desc: 'Clinker, fours à 1 450 °C. Fournit le béton de tout le pays.' },
      { id: 'charbon', nom: 'Centrale à charbon de Cherbaix', region: 'Cherbaix',
        E: 2.9e8, K: 400, M: 1200, dur: 240, g: 0, deplaces: 600, co: 0, T: 1, regen: 480, kBack: 100,
        court: 'Centrale charbon', x: 490, y: 288,
        desc: "1 200 MW. Alimente l'usine de SUV et l'hôpital régional de Cherbaix." },
      { id: 'gaz', nom: 'Centrale au gaz de Méraud', region: 'Méraud',
        E: 2.0e8, K: 400, M: 1200, dur: 240, g: 0, deplaces: 400, co: 0, T: 0.8, regen: 480, kBack: 100,
        court: 'Centrale gaz', x: 152, y: 378,
        desc: "Cycle combiné, 900 MW. Secours électrique de l'hôpital de Cherbaix." },
      // Mesure : ne retire rien. Elle rend l'hôpital indépendant des centrales.
      { id: 'autonomie', mesure: true, nom: "Autonomie de l'hôpital de Cherbaix", region: 'Cherbaix',
        E: 0, K: 350, M: 300, dur: 90, g: 0, deplaces: 0, co: 0, T: 0, regen: 0, kBack: 0,
        court: 'Autonomie hôpital', x: 420, y: 336,
        desc: 'Solaire, stockage, groupe de secours. Coûte du temps et de la Capacité, ne fait rien baisser.' },

      // ---- Acte II : le réseau. prod / cons en MW ; categorie fixe la place dans l'ordre de délestage. Chaque site
      //      retire une part de ce qui reste : la fin de l'acte ne dépend plus de quelques pour cent d'Empreinte (#31). ----
      { id: 'thermique', acte: 2, nom: "Centrale thermique d'Orvenne", region: 'Orvenne', categorie: 'production',
        prod: 1200, besoin: { de: 'raffinerie', quoi: 'fioul' },
        part: 0.48, K: 560, M: 1200, dur: 360, g: 0, deplaces: 450, co: 0, T: 2.1, regen: 900, kBack: 150,
        court: 'Thermique', x: 176, y: 424,
        desc: '1 200 MW au fioul lourd. La plus grosse production du réseau, et la plus émettrice.' },
      { id: 'raffinerie', acte: 2, nom: 'Raffinerie de Méraud', region: 'Méraud', categorie: 'production',
        prod: 400, cons: 100,
        part: 0.26, K: 500, M: 800, dur: 360, g: 0, deplaces: 800, co: 0, T: 2.1, regen: 900, kBack: 200,
        court: 'Raffinerie', x: 96, y: 346,
        desc: "Produit son propre courant, 400 MW, et le fioul de la centrale thermique d'Orvenne." },
      { id: 'acierie', acte: 2, nom: 'Aciérie de Cherbaix', region: 'Cherbaix', categorie: 'industrie',
        cons: 500, besoin: { de: 'cokerie', quoi: 'coke' }, rapide: { casse: 300 },
        part: 0.57, K: 800, M: 2000, dur: 450, g: 0, deplaces: 1800, co: 3, T: 3.5, regen: 900, kBack: 300,
        court: 'Aciérie', x: 526, y: 246,
        desc: "Hauts-fourneaux et laminoirs, au coke de la cokerie voisine. Le premier consommateur d'électricité du pays." },
      { id: 'chimie', acte: 2, nom: 'Chimie de la Sère', region: 'Vallée de la Sère', categorie: 'industrie',
        cons: 300, rapide: { casse: 500 },
        part: 0.48, K: 680, M: 1500, dur: 360, g: 0, deplaces: 1100, co: 3, T: 2.8, regen: 900, kBack: 250,
        court: 'Chimie', x: 372, y: 388,
        desc: "Engrais, solvants, chlore. Le chlore de l'eau potable d'Orvenne vient d'ici." },
      { id: 'commerce', acte: 2, nom: "Zone commerciale d'Orvenne", region: 'Orvenne', categorie: 'commerce',
        cons: 150,
        part: 0.11, K: 180, M: 400, dur: 180, g: 0, deplaces: 700, co: 2, T: 0.85, regen: 600, kBack: 50,
        court: 'Commerces', x: 364, y: 432,
        desc: "Quarante hectares de parkings et de galeries, deux cents enseignes. 150 MW, surtout pour la climatisation." },
      { id: 'ski', acte: 2, nom: 'Pistes de ski couvertes de Valdrance', region: 'Valdrance', categorie: 'commerce',
        cons: 80,
        part: 0.06, K: 140, M: 200, dur: 135, g: 0, deplaces: 120, co: 2, T: 0.55, regen: 600, kBack: 30,
        court: 'Ski couvert', x: 166, y: 132,
        desc: "Trois pistes sous un toit, maintenues à −5 °C toute l'année : 80 MW en continu." },
      { id: 'ecrans', acte: 2, nom: 'Écrans et éclairage de nuit', region: 'Valdrance', categorie: 'commerce',
        cons: 60,
        part: 0.04, K: 100, M: 100, dur: 90, g: 0, deplaces: 60, co: 2, T: 0.3, regen: 600, kBack: 20,
        court: 'Écrans de nuit', x: 402, y: 152,
        desc: 'Façades lumineuses, vitrines et parkings, éclairés toute la nuit : 60 MW.' },
      // Un approvisionnement n'est jamais délesté, comme la raffinerie : le délester arrêterait ce qu'il fait tourner,
      // sans que l'aperçu du lancement l'ait annoncé (R4).
      { id: 'turbines', acte: 2, nom: 'Turbines à gaz de la plaine', region: 'Plaine', categorie: 'production',
        prod: 250, besoin: { de: 'methanier', quoi: 'gaz' },
        part: 0.2, K: 180, M: 500, dur: 180, g: 0, deplaces: 200, co: 0, T: 1, regen: 900, kBack: 80,
        court: 'Turbines', x: 70, y: 230,
        desc: "Des turbines de pointe, 250 MW, démarrées en dix minutes les soirs d'hiver. Le gaz vient du terminal de Méraud." },
      { id: 'methanier', acte: 2, nom: 'Terminal méthanier de Méraud', region: 'Méraud', categorie: 'approvisionnement',
        cons: 30,
        part: 0.15, K: 140, M: 400, dur: 180, g: 0, deplaces: 200, co: 0, T: 0.8, regen: 900, kBack: 60,
        court: 'Méthanier', x: 56, y: 310,
        desc: 'Deux cuves de cent soixante mille mètres cubes et un quai pour les navires. Il alimente les turbines de la plaine.' },
      { id: 'cokerie', acte: 2, nom: 'Cokerie de Cherbaix', region: 'Cherbaix', categorie: 'approvisionnement',
        cons: 60,
        part: 0.15, K: 140, M: 500, dur: 180, g: 0, deplaces: 500, co: 1, T: 1, regen: 900, kBack: 100,
        court: 'Cokerie', x: 474, y: 150,
        desc: "Soixante fours qui changent la houille en coke. Sans coke, les hauts-fourneaux de l'aciérie s'arrêtent." },
      { id: 'aluminium', acte: 2, nom: "Électrolyse d'aluminium de Morvel", region: 'Morvel', categorie: 'industrie',
        cons: 150,
        part: 0.3, K: 300, M: 800, dur: 270, g: 0, deplaces: 700, co: 1, T: 1.2, regen: 900, kBack: 150,
        court: 'Aluminium', x: 520, y: 410,
        desc: 'Trois cents cuves sous 150 MW, jour et nuit. Une coupure de quatre heures fige le métal dans les cuves.' },
      { id: 'verrerie', acte: 2, nom: 'Verrerie de la Sère', region: 'Vallée de la Sère', categorie: 'industrie',
        cons: 50,
        part: 0.1, K: 100, M: 300, dur: 135, g: 0, deplaces: 300, co: 1, T: 0.6, regen: 600, kBack: 40,
        court: 'Verrerie', x: 360, y: 250,
        desc: 'Bouteilles et flacons. Le four, à 1 550 °C, ne s\'éteint que pour sa réfection, tous les quinze ans.' },
      { id: 'papeterie', acte: 2, nom: 'Papeterie de Valdrance', region: 'Valdrance', categorie: 'industrie',
        cons: 40,
        part: 0.08, K: 90, M: 250, dur: 120, g: 0, deplaces: 250, co: 1, T: 0.6, regen: 600, kBack: 30,
        court: 'Papeterie', x: 210, y: 80,
        desc: "Carton d'emballage et papier des prospectus. Elle prélève dans la Sère autant d'eau que Valdrance." },
      // Mesures de l'acte II : elles ne retirent rien, elles rendent la suite possible.
      { id: 'uv', acte: 2, mesure: true, effet: 'uv', nom: "Filtration UV de l'eau d'Orvenne", region: 'Orvenne',
        E: 0, K: 300, M: 300, dur: 225, g: 0, deplaces: 0, co: 0, T: 0, regen: 0, kBack: 0,
        court: 'Filtration UV', x: 282, y: 430,
        desc: "L'eau potable d'Orvenne ne dépendra plus du chlore de la chimie. Ne fait rien baisser." },
      { id: 'sobriete', acte: 2, mesure: true, effet: 'sobriete', nom: 'Sobriété des deux villes', region: 'Valdrance',
        E: 0, K: 400, M: 600, dur: 270, g: 0, deplaces: 0, co: 5, T: 0, regen: 0, kBack: 0,
        court: 'Sobriété', x: 280, y: 140,
        desc: "Chauffage, éclairage, horaires : la demande de Valdrance et d'Orvenne baisse de 30 %. Ne fait rien baisser." },

      // ---- Acte III : les gens. part = part de l'Empreinte restante que le site retire en fermant ;
      //      desservi = ce qui l'approvisionne (sans lui, le chantier se fait à bras) ; vivres = points de vivres produits. ----
      { id: 'port', acte: 3, nom: 'Port de Méraud', region: 'Méraud', categorie: 'logistique',
        part: 0.4, K: 70, M: 3900, dur: 390, g: 0, deplaces: 2400, co: 3, T: 1.65, regen: 900, kBack: 150,
        court: 'Port', x: 66, y: 400,
        desc: 'Terminaux à conteneurs, silos et quais vraquiers. Les céréales partent par ici, le soja des élevages arrive par ici.' },
      { id: 'autoroute', acte: 3, nom: 'Autoroute de la Sère', region: 'Vallée de la Sère', categorie: 'logistique',
        part: 0.32, K: 60, M: 3000, dur: 345, g: 0, deplaces: 900, co: 3, T: 1.65, regen: 900, kBack: 100,
        court: 'Autoroute', x: 398, y: 292,
        desc: "Deux fois trois voies le long de la Sère. Les entrepôts, les serres et les centrales d'achat vivent de ses camions." },
      { id: 'entrepots', acte: 3, nom: 'Plateforme logistique de Valdrance', region: 'Valdrance', categorie: 'logistique',
        desservi: ['autoroute'], part: 0.32, K: 50, M: 3500, dur: 315, g: 0, deplaces: 1900, co: 2, T: 1.1, regen: 720, kBack: 60,
        court: 'Entrepôts', x: 392, y: 206,
        desc: 'Six cent mille mètres carrés sous tôle. Livré en deux heures, dans tout le pays.' },
      { id: 'centrales', acte: 3, nom: "Centrales d'achat de Cherbaix", region: 'Cherbaix', categorie: 'logistique',
        desservi: ['autoroute'], part: 0.32, K: 50, M: 3000, dur: 315, g: 0, deplaces: 1800, co: 2, T: 1.1, regen: 720, kBack: 40,
        court: "Centrales d'achat", x: 470, y: 380,
        desc: 'Trois enseignes, un seul fichier de fournisseurs. Tout ce qui se vend dans le pays passe par leurs quais.' },
      { id: 'cereales', acte: 3, nom: 'Céréales irriguées de la plaine', region: 'Plaine', categorie: 'agro',
        desservi: ['port'], vivres: 30, part: 0.45, K: 40, M: 5600, dur: 465, g: 0, deplaces: 1100, co: 3, T: 4.9, regen: 900, kBack: 20,
        court: 'Céréales', x: 118, y: 250,
        desc: "Douze mille hectares de maïs arrosé tout l'été, pour l'export. Les convertir demande des haies, des rotations et des gens." },
      { id: 'elevages', acte: 3, nom: 'Élevages hors-sol de la plaine', region: 'Plaine', categorie: 'agro',
        desservi: ['port'], vivres: 20, part: 0.36, K: 40, M: 4300, dur: 390, g: 0, deplaces: 1600, co: 3, T: 2.75, regen: 720, kBack: 20,
        court: 'Élevages', x: 186, y: 300,
        desc: 'Porcs et volailles par centaines de milliers, nourris au soja débarqué à Méraud.' },
      { id: 'serres', acte: 3, nom: "Serres chauffées d'Orvenne", region: 'Orvenne', categorie: 'agro',
        desservi: ['autoroute'], vivres: 10, part: 0.24, K: 30, M: 2200, dur: 270, g: 0, deplaces: 650, co: 2, T: 1.65, regen: 600, kBack: 30,
        court: 'Serres', x: 432, y: 452,
        desc: 'Tomates et fraises en janvier, sous quarante hectares de verre chauffé.' },
      { id: 'peche', acte: 3, nom: 'Pêche industrielle de Méraud', region: 'Méraud', categorie: 'agro',
        desservi: ['port'], vivres: 10, part: 0.28, K: 30, M: 2200, dur: 315, g: 0, deplaces: 1000, co: 2, T: 2.2, regen: 900, kBack: 40,
        court: 'Pêche', x: 34, y: 452,
        desc: "Chalutiers-usines et criée automatisée. Les prises dépassent le quota de la mer d'Ostrane depuis dix ans." },
      { id: 'fret', acte: 3, nom: 'Aéroport de fret de la Sère', region: 'Vallée de la Sère', categorie: 'logistique',
        part: 0.3, K: 50, M: 2000, dur: 300, g: 0, deplaces: 1300, co: 1, T: 2, regen: 720, kBack: 60,
        court: 'Fret aérien', x: 420, y: 410,
        desc: 'Colis express et produits frais, quarante vols de nuit. Les fleurs coupées arrivent le matin, en vitrine le soir.' },
      { id: 'rocade', acte: 3, nom: 'Rocade de Valdrance', region: 'Valdrance', categorie: 'logistique',
        part: 0.2, K: 40, M: 1600, dur: 270, g: 0, deplaces: 450, co: 0, T: 1.5, regen: 720, kBack: 40,
        court: 'Rocade', x: 350, y: 180,
        desc: 'Trente kilomètres à deux fois deux voies autour de Valdrance. Les camions de lait de la plaine la prennent chaque nuit.' },
      { id: 'canal', acte: 3, nom: 'Canal à grand gabarit de la Sère', region: 'Vallée de la Sère', categorie: 'logistique',
        part: 0.25, K: 40, M: 1800, dur: 300, g: 0, deplaces: 350, co: 0, T: 2, regen: 900, kBack: 30,
        court: 'Canal', x: 420, y: 120,
        desc: 'Neuf écluses pour des péniches de trois mille tonnes. Les betteraves descendent vers la sucrerie, le gravier remonte.' },
      { id: 'sucrerie', acte: 3, nom: 'Betteraves et sucrerie de la plaine', region: 'Plaine', categorie: 'agro',
        desservi: ['autoroute', 'canal'], vivres: 6, part: 0.3, K: 30, M: 2400, dur: 330, g: 0, deplaces: 650, co: 1, T: 4, regen: 900, kBack: 20,
        court: 'Sucrerie', x: 230, y: 260,
        desc: 'Huit mille hectares de betteraves, et une sucrerie qui tourne cent jours par an, sans arrêt.' },
      { id: 'laiterie', acte: 3, nom: 'Laiterie industrielle de la plaine', region: 'Plaine', categorie: 'agro',
        desservi: ['rocade'], vivres: 4, part: 0.25, K: 30, M: 2000, dur: 300, g: 0, deplaces: 800, co: 1, T: 3, regen: 720, kBack: 20,
        court: 'Laiterie', x: 110, y: 150,
        desc: "Un million de litres par jour, en poudre et en briques. La moitié part à l'export." },
      { id: 'saumon', acte: 3, nom: 'Élevages de saumon de Morvel', region: 'Morvel', categorie: 'agro',
        desservi: ['port'], part: 0.25, K: 30, M: 1500, dur: 270, g: 0, deplaces: 450, co: 0, T: 1.5, regen: 900, kBack: 20,
        court: 'Saumon', x: 560, y: 420,
        desc: 'Des cages en mer, au large de la pointe. Les poissons sont nourris de farines débarquées à Méraud.' },
      // Mesures de l'acte III
      { id: 'ceintures', acte: 3, mesure: true, effet: 'ceintures', nom: 'Ceintures maraîchères', region: 'Orvenne',
        E: 0, K: 100, M: 2400, dur: 390, g: 0, deplaces: 0, co: 0, T: 0, regen: 0, kBack: 0,
        court: 'Ceintures maraîchères', x: 0, y: 0,
        desc: "Du maraîchage autour de Valdrance et d'Orvenne : 30 points de vivres de plus. Ne fait rien baisser." },
      { id: 'centres', acte: 3, mesure: true, effet: 'centres', nom: 'Centres de formation', region: 'Valdrance',
        E: 0, K: 150, M: 1800, dur: 315, g: 0, deplaces: 0, co: 0, T: 0, regen: 0, kBack: 0,
        court: 'Centres de formation', x: 0, y: 0,
        desc: 'Des formateurs, des ateliers, des places : deux lots en formation à la fois. Ne fait rien baisser.' },

      // ---- Acte IV : le legs (issue #16). Chaque élément retire une part de l'Empreinte qui reste. Sans Capacité,
      //      un élément de l'acte se fait à bras : deux fois plus de Mains, ou de gardiens.
      //      garde : ce qui ne se démantèle pas. Tant qu'elle n'est pas instituée, la charge fuit (g, %/min).
      //        M = gardiens d'une garde réduite (le double pour une garde pleine), formés sur une place de formation
      //        pendant dur, puis perdus pour toujours ; ans = durée de la garde, affichée.
      //      sol : dépollution au temps réel seul, hors ligne compris ; rien ne l'accélère. seulementSi : n'existe que
      //        si ce site de l'acte II a été démoli trop vite.
      //        sousDosage : la Casse qu'une garde réduite ajoute à l'épilogue, sans que le jeu l'ait dit avant (§7) ;
      //        incident : ce qui l'a faite ; dosages : ce que fait chaque dosage, dit sur la carte, sans dire ce qu'il coûte.
      //      finCapacite : après lui, la Capacité ne se renouvelle plus, et le rebond du réseau s'arrête. ----
      { id: 'combustibles', acte: 4, garde: true, ans: 100000, nom: 'Combustibles usés de la pointe de Morvel', region: 'Morvel',
        g: 0.25, part: 0.7, K: 400, M: 3000, dur: 540, sousDosage: 1200, deplaces: 0,
        incident: 'Une piscine de refroidissement mal suivie, faute de monde, et découverte trop tard.',
        dosages: { reduite: 'une surveillance à distance, et une visite par saison', pleine: 'une présence permanente sur le site' }, co: 0, T: 0, regen: 0, kBack: 0,
        court: 'Pointe de Morvel', x: 546, y: 352,
        desc: "Une centrale qu'aucune liste de chantiers n'a jamais montrée. Son réacteur s'arrête ; ses combustibles usés resteront dangereux cent mille ans." },
      { id: 'galeries', acte: 4, garde: true, ans: 10000, nom: 'Galeries du bassin de Cherbaix', region: 'Cherbaix',
        g: 0.15, part: 0.55, K: 250, M: 1500, dur: 420, sousDosage: 600, deplaces: 0,
        incident: "Une pompe arrêtée tout un hiver : l'eau des galeries a gagné la nappe de Cherbaix.",
        dosages: { reduite: 'une équipe de pompage, et des relevés chaque mois', pleine: 'deux équipes qui se relaient, et des pompes de secours' }, co: 0, T: 0, regen: 0, kBack: 0,
        court: 'Galeries', x: 530, y: 125,
        desc: "Trois cents kilomètres de galeries, noyées une à une. L'eau qui remonte se charge de métaux : il faudra la pomper et la traiter tant qu'il y aura de l'eau." },
      { id: 'digues', acte: 4, garde: true, ans: 300, nom: 'Digues de la Sère', region: 'Vallée de la Sère',
        g: 0.1, part: 0.4, K: 150, M: 800, dur: 300, sousDosage: 300, deplaces: 0,
        incident: "Une crue centennale, sur un tronçon que plus personne n'inspectait.",
        dosages: { reduite: 'une inspection par an, après les crues', pleine: "des équipes sur chaque tronçon, toute l'année" }, co: 0, T: 0, regen: 0, kBack: 0,
        court: 'Digues', x: 270, y: 236,
        desc: 'Quarante kilomètres de levées de terre et de béton. Sans entretien, la Sère reprend la plaine à la première grande crue.' },
      { id: 'reseau', acte: 4, finCapacite: true, nom: 'Réseau national', region: 'Vallée de la Sère', categorie: 'reseau',
        part: 0.65, K: 300, M: 2500, dur: 420, g: 0, deplaces: 1500, co: 5, T: 3, regen: 900, kBack: 0,
        court: 'Réseau', x: 270, y: 296,
        desc: 'Lignes à très haute tension, pylônes, le poste de la Sère. Après lui, les villes ne tiennent plus qu\'au barrage, en direct.' },
      { id: 'decharges', acte: 4, sol: true, nom: 'Décharges de Valdrance', region: 'Valdrance',
        part: 0.45, K: 0, M: 400, dur: 1200, g: 0, deplaces: 0, co: 0, T: 4.6, regen: 900, kBack: 0,
        court: 'Décharges', x: 290, y: 80,
        desc: 'Cinquante ans de déchets des deux villes, de mâchefers et de boues. Des plantes et des champignons les fixent, à leur rythme.' },
      { id: 'pfas', acte: 4, sol: true, nom: 'PFAS de la Sère', region: 'Vallée de la Sère',
        part: 0.5, K: 0, M: 400, dur: 1500, g: 0, deplaces: 0, co: 0, T: 5.3, regen: 900, kBack: 0,
        court: 'PFAS', x: 330, y: 346,
        desc: "Les polluants éternels des berges, en aval de la chimie. Les filtres et les roselières les retiennent lentement." },
      { id: 'nitrates', acte: 4, sol: true, nom: 'Nitrates de la plaine', region: 'Plaine',
        part: 0.45, K: 0, M: 400, dur: 900, g: 0, deplaces: 0, co: 0, T: 4.6, regen: 900, kBack: 0,
        court: 'Nitrates', x: 152, y: 196,
        desc: 'Vingt ans d\'engrais dans les nappes. Des haies, des prairies, et des années d\'eau qui passe.' },
      { id: 'terrils', acte: 4, sol: true, nom: 'Terrils de Cherbaix', region: 'Cherbaix',
        part: 0.45, K: 0, M: 300, dur: 1200, g: 0, deplaces: 0, co: 0, T: 4, regen: 900, kBack: 0,
        court: 'Terrils', x: 520, y: 320,
        desc: 'Six collines de schistes, qui brûlent encore par endroits. Des bouleaux s\'y installent et retiennent ce qui ruisselle.' },
      { id: 'hydrocarbures', acte: 4, sol: true, nom: 'Hydrocarbures de Méraud', region: 'Méraud',
        part: 0.4, K: 0, M: 300, dur: 1050, g: 0, deplaces: 0, co: 0, T: 3.5, regen: 900, kBack: 0,
        court: 'Hydrocarbures', x: 120, y: 322,
        desc: 'Les sols du port et de la raffinerie, imprégnés sur six mètres. Des bactéries les dégradent, une saison après l\'autre.' },
      { id: 'boues', acte: 4, sol: true, nom: 'Boues rouges de Morvel', region: 'Morvel',
        part: 0.35, K: 0, M: 250, dur: 900, g: 0, deplaces: 0, co: 0, T: 3, regen: 900, kBack: 0,
        court: 'Boues rouges', x: 500, y: 460,
        desc: "Les résidus de l'alumine, dans trois bassins à ciel ouvert. Un couvert végétal les tient en place." },
      { id: 'sol-acierie', acte: 4, sol: true, seulementSi: 'acierie', carte: false, nom: "Sols de l'aciérie de Cherbaix", region: 'Cherbaix',
        part: 0.3, K: 0, M: 300, dur: 600, g: 0, deplaces: 0, co: 0, T: 0, regen: 0, kBack: 0,
        court: 'Sols de l\'aciérie', x: 0, y: 0,
        desc: "Le sol que la démolition rapide de l'aciérie a pollué. Une fois dépollué, il se régénère." },
      { id: 'sol-chimie', acte: 4, sol: true, seulementSi: 'chimie', carte: false, nom: 'Sols de la chimie de la Sère', region: 'Vallée de la Sère',
        part: 0.3, K: 0, M: 300, dur: 600, g: 0, deplaces: 0, co: 0, T: 0, regen: 0, kBack: 0,
        court: 'Sols de la chimie', x: 0, y: 0,
        desc: 'Le sol que la démolition rapide de la chimie a pollué. Une fois dépollué, il se régénère.' },
    ],

    // Nœuds qui ne sont pas des chantiers mais dépendent de sites
    noeuds: [
      { id: 'hopital', nom: 'Hôpital régional de Cherbaix', region: 'Cherbaix', casse: 60, co: 30, x: 420, y: 336 },
      // Acte II : le réseau. Ces nœuds ne se démantèlent pas ; les consommateurs peuvent être délestés.
      { id: 'barrage', acte: 2, type: 'barrage', court: 'Barrage', nom: 'Barrage de la Sère', region: 'Vallée de la Sère', prod: 600, x: 486, y: 93 },
      { id: 'valdrance', acte: 2, type: 'ville', categorie: 'ville', nom: 'Valdrance', region: 'Valdrance', cons: 250, casse: 1500, co: 12, x: 294, y: 156 },
      { id: 'orvenne', acte: 2, type: 'ville', categorie: 'ville', nom: 'Orvenne', region: 'Orvenne', cons: 200, casse: 1200, co: 12, x: 264, y: 428 },
      { id: 'pompage', acte: 2, type: 'pompage', categorie: 'vital', court: 'Pompage', nom: 'Pompage de la Sère', region: 'Vallée de la Sère', cons: 120, casse: 300, co: 15, x: 322, y: 222 },
      { id: 'eau', acte: 2, type: 'eau', categorie: 'vital', court: 'Eau potable', nom: "Eau potable d'Orvenne", region: 'Orvenne', cons: 80, casse: 400, co: 20,
        besoin: { de: 'chimie', quoi: 'chlore', sauf: 'uv' }, x: 300, y: 436 },
      { id: 'hopital_orvenne', acte: 2, type: 'hopital', categorie: 'vital', court: 'Hôpital', nom: "Hôpital d'Orvenne", region: 'Orvenne', cons: 60, casse: 80, co: 25, x: 210, y: 398 },
    ],

    // Graphe : from alimente to. Un dépendant est alimenté tant qu'au moins un de ses alimentants est actif.
    liens: [
      { from: 'charbon', to: 'suv', quoi: 'électricité' },
      { from: 'charbon', to: 'hopital', quoi: 'électricité' },
      { from: 'gaz', to: 'hopital', quoi: 'secours' },
    ],

    // Acte III : des noms. Chaque lot en formation en montre trois, tirés de ces listes et des métiers du site d'origine.
    PRENOMS: {
      f: ['Mireille', 'Joëlle', 'Nadia', 'Sandrine', 'Fatou', 'Inès', 'Leïla', 'Ana', 'Samia', 'Chloé', 'Amina', 'Josiane',
        'Malika', 'Sylvie', 'Nathalie', 'Agnès', 'Aïcha', 'Lucie', 'Rachida', 'Élodie', 'Céline', 'Monique', 'Yasmina', 'Martine'],
      m: ['Karim', 'Thierry', 'Sébastien', 'Grégoire', 'Marek', 'Yannick', 'Hervé', 'Bruno', 'Patrice', 'Didier', 'Rémi', 'Kevin',
        'Pascal', 'Mehdi', 'Jordan', 'Olivier', 'Franck', 'Antoine', 'Gilles', 'Tomasz', 'Mamadou', 'Ludovic', 'Farid', 'Jean-Luc'],
    },
    NOMS: ['Aubrac', 'Benali', 'Tissier', 'Morvan', 'Lefèvre', 'Diallo', 'Kowalski', 'Garnier', 'Haddad', 'Roux', 'Marchetti',
      'Nguyen', 'Perrin', 'Ferreira', 'Lambert', 'Mercier', 'Bouaziz', 'Caron', 'Duval', 'Fontaine', 'Girard', 'Hamon', 'Jacquet',
      'Leroux', 'Masson', 'Ndiaye', 'Picard', 'Renaud', 'Sanchez', 'Texier', 'Vidal', 'Weber', 'Barbier', 'Colin', 'Dumont', 'Faure'],
    // Métiers par site d'origine : [masculin, féminin]
    METIERS: {
      pub: [['commercial', 'commerciale'], ['afficheur', 'afficheuse']],
      credit: [['conseiller clientèle', 'conseillère clientèle'], ['télévendeur', 'télévendeuse']],
      aero: [['agent de piste', 'agente de piste'], ['pilote', 'pilote']],
      suv: [['monteur', 'monteuse'], ['peintre carrossier', 'peintre carrossière']],
      dc: [['technicien de salle', 'technicienne de salle'], ['administrateur réseau', 'administratrice réseau']],
      mode: [['vendeur', 'vendeuse'], ['préparateur de commandes', 'préparatrice de commandes']],
      jetable: [['monteur', 'monteuse'], ['régleur', 'régleuse']],
      croisiere: [['agent d\'escale', 'agente d\'escale'], ['lamaneur', 'lamaneuse']],
      golf: [['jardinier', 'jardinière'], ['arroseur', 'arroseuse']],
      ciment: [['opérateur de four', 'opératrice de four'], ['conducteur de broyeur', 'conductrice de broyeur']],
      charbon: [['chauffeur de chaudière', 'chauffeuse de chaudière'], ['mécanicien', 'mécanicienne']],
      gaz: [['technicien de turbine', 'technicienne de turbine'], ['électricien', 'électricienne']],
      thermique: [['conducteur de chaudière', 'conductrice de chaudière'], ['électricien', 'électricienne']],
      raffinerie: [['opérateur de raffinage', 'opératrice de raffinage'], ['chaudronnier', 'chaudronnière']],
      acierie: [['fondeur', 'fondeuse'], ['lamineur', 'lamineuse']],
      chimie: [['opérateur de synthèse', 'opératrice de synthèse'], ['laborantin', 'laborantine']],
      commerce: [['vendeur', 'vendeuse'], ['caissier', 'caissière']],
      ski: [['perchiste', 'perchiste'], ['moniteur', 'monitrice']],
      ecrans: [['électricien', 'électricienne'], ["poseur d'enseignes", "poseuse d'enseignes"]],
      turbines: [['technicien de turbine', 'technicienne de turbine'], ['électricien', 'électricienne']],
      methanier: [['opérateur de terminal', 'opératrice de terminal'], ['agent de quai', 'agente de quai']],
      cokerie: [['enfourneur', 'enfourneuse'], ['chauffeur de fours', 'chauffeuse de fours']],
      aluminium: [['électrolyseur', 'électrolyseuse'], ['fondeur', 'fondeuse']],
      verrerie: [['conducteur de four', 'conductrice de four'], ['contrôleur qualité', 'contrôleuse qualité']],
      papeterie: [['conducteur de machine à papier', 'conductrice de machine à papier'], ['bobinier', 'bobinière']],
      port: [['docker', 'docker'], ['grutier', 'grutière'], ['agent de quai', 'agente de quai']],
      autoroute: [["agent d'exploitation", "agente d'exploitation"], ['péagiste', 'péagiste']],
      entrepots: [['préparateur de commandes', 'préparatrice de commandes'], ['cariste', 'cariste']],
      centrales: [['acheteur', 'acheteuse'], ['chauffeur poids lourd', 'chauffeuse poids lourd']],
      cereales: [["conducteur d'engins agricoles", "conductrice d'engins agricoles"], ['irrigant', 'irrigante']],
      elevages: [['éleveur', 'éleveuse'], ['technicien sanitaire', 'technicienne sanitaire']],
      serres: [['ouvrier de serre', 'ouvrière de serre'], ['chauffagiste', 'chauffagiste']],
      peche: [['marin pêcheur', 'marin pêcheuse'], ['mareyeur', 'mareyeuse']],
      fret: [['agent de piste', 'agente de piste'], ['manutentionnaire', 'manutentionnaire']],
      rocade: [["agent d'exploitation", "agente d'exploitation"], ['patrouilleur', 'patrouilleuse']],
      canal: [['éclusier', 'éclusière'], ['marinier', 'marinière']],
      sucrerie: [['conducteur de diffuseur', 'conductrice de diffuseur'], ['planteur', 'planteuse']],
      laiterie: [['conducteur de ligne', 'conductrice de ligne'], ['collecteur de lait', 'collectrice de lait']],
      saumon: [['aquaculteur', 'aquacultrice'], ['plongeur', 'plongeuse']],
      reseau: [['monteur de lignes', 'monteuse de lignes'], ['électricien', 'électricienne'], ['agent de poste', 'agente de poste']],
    },
    METIERS_COMMUNS: [['ouvrier', 'ouvrière'], ['technicien', 'technicienne'], ['opérateur', 'opératrice'], ['magasinier', 'magasinière']],

    // Casse quand un site (chantier) est coupé : ses gens sont perdus, sans reclassement
    COUPURE_SITE_CO: 15,
    COUPURE_SITE_E: 0.5, // fraction de ce que le site retirerait, tout de même retirée (il s'arrête, il n'est pas démantelé)
    RETRAIT_MAX: 0.95,   // une fermeture ne retire jamais plus que cette part de ce qui reste : l'Empreinte ne passe pas sous zéro
  };

  // ---- Acte V : rendre (issue #17). Les gestes de chaque région, tirés de GESTES : « demonter-valdrance », etc.
  //      Ils n'ont pas de repère sur la carte : c'est leur région qui reverdit. ----
  for (const [cle, r] of Object.entries(DATA.regions)) {
    const lieu = /^(Le|La) /.test(r.nom) ? r.nom[0].toLowerCase() + r.nom.slice(1) : r.nom;
    for (const g of DATA.GESTES) {
      DATA.sites.push({ id: `${g.cle}-${r.code}`, acte: 5, geste: g.cle, carte: false, nom: `${g.nom}, ${lieu}`, region: cle,
        part: g.part, K: 0, M: g.M, dur: g.dur, g: 0, deplaces: 0, co: 0, T: g.T, regen: g.regen, kBack: 0,
        court: g.nom, x: r.x, y: r.y, desc: g.desc });
    }
  }

  if (typeof module !== 'undefined' && module.exports) module.exports = DATA;
  else root.DATA = DATA;
})(typeof window !== 'undefined' ? window : globalThis);
