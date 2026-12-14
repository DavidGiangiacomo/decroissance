// Simulation hors navigateur : un joueur automatique joue les actes I à V.
// node tools/simulate.js [profil] [réaction en s]     DOSAGE=pleine : gardes pleines à l'acte IV (réduites sinon)
//   DECISIONS=aucune : le bot ne prend aucune décision (il prend sinon celles de son profil, voir DECISIONS_PROFIL)
//   profils : prudent (par défaut), pressé, vite (prudent, mais démolit vite à l'acte II),
//             relance-1 (une relance à 2 min), relance-mur (prudent, mais relance quand la Capacité lui manque pour
//             plus d'une minute, aux actes I et II : l'usage du §8), relance-continue (relance sans arrêt, sans basculer),
//             croissance (relance sans arrêt, puis « Ne plus arrêter » : le mode Croissance, jusqu'à l'écran figé)
//   ex. : node tools/simulate.js prudent 10        node tools/simulate.js pressé 10
// tools/check.js fait jouer les mêmes joueurs avec simuler(), et les observe pas à pas.
// La page charge aussi ce fichier, en mode test (index.html?test), pour reprendre la partie d'un bot : partieA().
const E = typeof require === 'function' ? require('../engine.js') : window.Engine;
const D = E.D;

const ordreActe1 = ['pub', 'credit', 'mode', 'jetable', 'aero', 'suv', 'dc', 'croisiere', 'golf', 'ciment', 'charbon', 'autonomie', 'gaz'];
// Les décisions du §7, par profil, prises dès que la branche s'ouvre. Le prudent ménage le Consentement et les gens ;
// le pressé prend ce qui rapporte tout de suite. Les deux profils de relance continue ne décident rien.
const DECISIONS_PRUDENT = { energie: 'rationnement', dette: 'honorer', travail: 'volontariat', information: 'gerer', terre: 'retourTerre' };
const DECISIONS_PROFIL = {
  prudent: DECISIONS_PRUDENT, vite: DECISIONS_PRUDENT, 'relance-1': DECISIONS_PRUDENT, 'relance-mur': DECISIONS_PRUDENT,
  pressé: { energie: 'marche', dette: 'amnistie', travail: 'requisition', information: 'publier', terre: 'rewilding' },
};
const quand = (t) => E.fmtDur(t).padStart(11);

// Joue une partie. `reaction` : secondes d'attente avant chaque action (simule un humain).
// `suivi`, facultatif, observe la partie : engage(s, id, cout, ev) après chaque lancement, pas(s, ev) après chaque tick ;
// arret(s), s'il renvoie vrai, arrête la partie là. `ordre1`, facultatif : l'ordre dans lequel le bot essaie les sites
// de l'acte I (celui d'un playtest, par exemple) ; `strict1` : il les prend dans cet ordre, et attend que le suivant
// soit payable au lieu de passer au site d'après. `margeCo` : le Consentement que le bot prudent garde après un
// lancement, aux actes III à V (25 par défaut). `decisions` : 'profil' (celles de DECISIONS_PROFIL), 'aucune', ou un objet
// { branche: choix } ; le bot décide dès que la branche s'ouvre, comme une action, et le prudent garde sa marge.
function simuler({ profil = 'prudent', reaction = 0, dosage = 'reduite', suivi = {}, ordre1 = ordreActe1, strict1 = false, margeCo = 25, decisions = 'profil' } = {}) {
  const voulues = decisions === 'aucune' ? {} : decisions === 'profil' ? (DECISIONS_PROFIL[profil] || {}) : decisions;
  const s = E.create();
  s.started = true;
  const dt = 0.1;
  const marks = [];
  let prochainAchat = 0;   // mode Croissance : le prochain « Tout acheter » du bot
  let prochainAction = 0, relanceFaite = 0, maxE = s.E, minEavantStab = Infinity, rebond = 0;

  // Acte I : le joueur du MVP, inchangé. « Vite » y joue comme le prudent.
  function choixActe1() {
    const prudent = profil === 'prudent' || profil === 'vite' || profil === 'relance-mur';
    for (const id of ordre1) {
      const c = E.canEngage(s, id);
      // En ordre strict, le bot attend que le site suivant soit payable ; il ne passe outre que s'il ne peut pas l'ouvrir.
      if (strict1 && s.sites[id].state === 'actif' && !c.ok && c.raisons.some(r => /Capacité|Mains/.test(r))) return null;
      if (!c.ok) continue;
      if (prudent && c.coupures.length) continue;
      if (prudent && id === 'gaz' && s.hopital !== 'autonome') continue;
      if (prudent && !strict1 && id === 'autonomie' && s.sites.charbon.state === 'actif') continue;
      return { id };
    }
    return null;
  }

  // Acte II. Prudent : fait les mesures dès qu'il peut, puis la plus grosse Empreinte sans coupure.
  // Pressé : la plus grosse Empreinte finançable, sans regarder la jauge, sans mesures.
  // Vite : comme prudent, mais démolit vite tout ce qui peut l'être.
  function choixActe2() {
    const restants = D.sites.filter(d => E.acteDe(d) === 2 && (s.sites[d.id].state === 'actif' || (s.sites[d.id].state === 'coupe' && !d.mesure)));
    if (profil !== 'pressé') {
      for (const d of restants.filter(d => d.mesure)) if (E.canEngage(s, d.id).ok) return { id: d.id };
    }
    for (const d of restants.filter(d => !d.mesure).sort((a, b) => E.retrait(s, b) - E.retrait(s, a))) {
      const opts = profil === 'vite' && d.rapide ? { vite: true } : undefined;
      const c = E.canEngage(s, d.id, opts);
      if (!c.ok) continue;
      if (profil !== 'pressé' && (c.apercu.delestes.length || c.apercu.prives.length)) continue;
      return { id: d.id, opts };
    }
    return null;
  }

  // Acte III. Prudent : les mesures d'abord, puis la plus grosse part de l'Empreinte qui n'isole rien, ne crée pas
  // de pénurie et laisse le Consentement au-dessus de 25 (il attend sinon que l'adhésion revienne).
  // Pressé : la plus grosse part finançable, sans regarder ni la desserte, ni les vivres, ni le Consentement.
  function choixActe3() {
    const restants = D.sites.filter(d => E.acteDe(d) === 3 && s.sites[d.id].state === 'actif');
    if (profil !== 'pressé') {
      for (const d of restants.filter(d => d.mesure)) if (E.canEngage(s, d.id).ok) return { id: d.id };
    }
    for (const d of restants.filter(d => !d.mesure).sort((a, b) => b.part - a.part)) {
      const c = E.canEngage(s, d.id);
      if (!c.ok) continue;
      if (profil !== 'pressé') {
        if (c.apercu.isoles.length || (c.apercu.vivres && c.apercu.vivres.bas < c.apercu.vivres.besoin)) continue;
        if (s.Co - d.co < margeCo) continue;
      }
      return { id: d.id };
    }
    return null;
  }

  // Acte IV. Prudent : les sols d'abord (ils vont à leur rythme), puis les gardes, la plus grosse fuite d'abord,
  // le réseau national en dernier ; jamais sous 25 de Consentement. Pressé : la plus grosse part d'abord.
  const DOSAGE = dosage === 'pleine' ? 'pleine' : 'reduite';
  function choixActe4() {
    const restants = D.sites.filter(d => E.acteDe(d) === 4 && E.existe(s, d) && s.sites[d.id].state === 'actif');
    const ordre = profil === 'pressé' ? restants.sort((a, b) => b.part - a.part)
      : [...restants.filter(d => d.sol), ...restants.filter(d => d.garde).sort((a, b) => b.g - a.g), ...restants.filter(d => !d.sol && !d.garde)];
    for (const d of ordre) {
      const opts = d.garde ? { dosage: DOSAGE } : undefined;
      const c = E.canEngage(s, d.id, opts);
      if (!c.ok) continue;
      if (profil !== 'pressé' && s.Co - (d.co || 0) < margeCo) continue;
      if (profil !== 'pressé' && d.garde && !c.placeLibre && E.gardeEnAttente(s)) continue;   // une garde à la fois en attente
      return { id: d.id, opts };
    }
    return null;
  }

  // Les décisions : celle de la branche ouverte, si le bot en veut une. Le prudent attend d'avoir la marge de
  // Consentement que la décision coûte, tout de suite ou plus tard.
  function choixDecision() {
    for (const b of E.branchesOuvertes(s)) {
      const id = voulues[b.id];
      if (!id) continue;
      const c = E.CHOIX[id], cout = Math.max(0, -(c.co || 0), c.retour ? -c.retour.co : 0);
      if (profil !== 'pressé' && cout && s.Co - cout < margeCo) continue;
      return id;
    }
    return null;
  }

  let coMin3 = Infinity, mainsMax = 0, finDeux = null;   // finDeux : Casse, rebond et régions à la fin de l'acte II
  let coMin4 = Infinity, finTrois = null;               // finTrois : Empreinte et chiffres à la fin de l'acte III
  let coMin5 = Infinity, finQuatre = null;              // finQuatre : Empreinte, plancher et Mains à la fin de l'acte IV

  // Acte V. Un geste à la fois. Prudent : les plus petites équipes d'abord, pour que les Mains aillent le plus loin ;
  // quand elles manquent, il laisse faire les habitants, sans jamais descendre sous 25 de Consentement.
  // Pressé : la plus grosse part d'abord, sans rien regarder.
  function choixActe5() {
    if (E.gesteEnCours(s)) return null;
    const restants = E.GESTES.filter(d => s.sites[d.id].state === 'actif');
    restants.sort(profil === 'pressé' ? (a, b) => b.part - a.part : (a, b) => a.M - b.M);
    for (const d of restants) {
      const c = E.canEngage(s, d.id);
      if (!c.ok) continue;
      if (profil !== 'pressé' && c.habitants && s.Co - D.HABITANTS.co < margeCo) continue;
      return { id: d.id };
    }
    return null;
  }
  for (let i = 0; i < 240 * 60 * 10; i++) {
    // Un clic remplit toutes les places libres. À l'acte III, le prudent ne lance pas de lot qui ferait passer
    // le Consentement sous le seuil du Conseil.
    const formerOk = () => s.acte < 3 || profil === 'pressé' || s.Co - D.RECONV.co >= D.RELANCE.autoSeuil + 0.5;
    // Reconvertir ne prend pas le geste suivant : comme un joueur, le bot remplit les places et lance un chantier
    // dans la même réaction (sinon, à 45 s, chaque lot repoussait le chantier suivant de 45 s).
    const libre = s.t >= prochainAction;
    let lots = 0;
    if (libre) while (formerOk() && E.reconvertir(s)) lots++;
    // Relance-mur : quand rien n'est lançable et que le site qu'il lancerait ne lui manque que de Capacité, pour plus
    // d'une minute, il relance (§8 : « relancer pour financer trois chantiers difficiles est un bon calcul »).
    if (profil === 'relance-mur' && s.t >= prochainAction && s.acte <= 2 && E.peutRelancer(s) && !(s.acte === 1 ? choixActe1() : choixActe2())) {
      const ordre = s.acte === 1 ? ordre1 : D.sites.filter(d => E.acteDe(d) === 2 && s.sites[d.id].state === 'actif')
        .sort((a, b) => (b.mesure ? Infinity : E.retrait(s, b)) - (a.mesure ? Infinity : E.retrait(s, a))).map(d => d.id);
      for (const id of ordre) {
        const c = E.canEngage(s, id);
        if (s.sites[id].state !== 'actif' || c.ok || c.raisons.length !== 1 || !/Capacité/.test(c.raisons[0])) continue;
        if (s.acte === 1 && (c.coupures.length || (id === 'gaz' && s.hopital !== 'autonome'))) continue;
        if (s.acte === 2 && c.apercu && (c.apercu.delestes.length || c.apercu.prives.length)) continue;
        if (E.attenteCapacite(s, E.defs[id].K).sans > 60) {
          E.relancer(s);
          marks.push(`${quand(s.t)}  RELANCE devant ${id}  K=${Math.floor(s.K)}`);
          prochainAction = s.t + reaction;
        }
        break;
      }
    }
    while (s.t >= prochainAction) {
      const dec = choixDecision();
      if (dec) {
        E.decider(s, dec);
        prochainAction = s.t + reaction;
        marks.push(`${quand(s.t)}  DÉCISION ${E.CHOIX[dec].branche} : ${dec}  K=${Math.floor(s.K)} M=${s.M} attente=${s.deplaces} Co=${s.Co.toFixed(0)}`);
        continue;
      }
      const choix = s.acte === 1 ? choixActe1() : s.acte === 2 ? choixActe2() : s.acte === 3 ? choixActe3() : s.acte === 4 ? choixActe4() : choixActe5();
      if (!choix) break;
      const cout = E.canEngage(s, choix.id, choix.opts).cout;
      const ev = E.engage(s, choix.id, choix.opts);
      if (suivi.engage) suivi.engage(s, choix.id, cout, ev);
      prochainAction = s.t + reaction;
      const casse = ev.filter(e => e.type === 'coupure' || e.type === 'delestage' || e.type === 'privation' || e.type === 'isolement');
      marks.push(`${quand(s.t)}  ${choix.opts && choix.opts.vite ? 'démolition rapide' : choix.opts && choix.opts.dosage ? `garde ${choix.opts.dosage}${s.sites[choix.id].aBras ? ' à bras' : ''}` : E.defs[choix.id].geste ? `geste${s.sites[choix.id].habitants ? ', par les habitants' : ''}` : 'engage'} ${choix.id}  E=${E.fmtFin(s.E)}  K=${Math.floor(s.K)} M=${s.M} attente=${s.deplaces} Co=${s.Co.toFixed(0)}` +
        (casse.length ? `  ${casse.map(e => `${e.type.toUpperCase()} ${e.id || e.dep || e.ids.join('+')}`).join(', ')}` : ''));
    }
    if (lots && prochainAction <= s.t) prochainAction = s.t + reaction;
    if (profil === 'relance-1' && s.t > 120 && !relanceFaite) { E.relancer(s); relanceFaite++; marks.push(`${quand(s.t)}  RELANCE`); }
    if ((profil === 'croissance' || profil === 'relance-continue') && !E.relanceActive(s)) { E.relancer(s); }
    // Croissance : dès que « Ne plus arrêter » s'offre, le bot bascule. Il achète ensuite tout ce qui est payable,
    // après son temps de réaction, et met l'achat en automatique dès qu'il le peut.
    if (profil === 'croissance' && E.peutBasculer(s)) { E.basculer(s); marks.push(`${quand(s.t)}  BASCULE  E=${E.fmtE(s.E)}`); }
    if (E.enCroissance(s)) {
      if (!s.achatAuto) E.activerAchatAuto(s, true);
      if (s.t >= prochainAchat) { E.acheterTout(s); prochainAchat = s.t + reaction; }
    }
    const avant = s.E, gReb = E.gRebond(s);
    const evs = E.tick(s, dt);
    if (suivi.pas) suivi.pas(s, evs);
    if (s.paused <= 0 && gReb > 0) rebond += avant * (Math.exp(gReb / 100 / 60 * dt) - 1);
    for (const ev of evs) {
      if (ev.type === 'palier' || ev.type === 'fige') marks.push(`${quand(s.t)}  ${ev.type.toUpperCase()} ${ev.n || ''}  E=${E.fmtE(s.E)}  K=${E.fmtE(s.K)}  +${Math.round(E.gEff(s))} %/min  T=${E.T(s).toFixed(1)}`);
      // Acte V : un geste à la fois. Le joueur réagit à la fin du geste, pas à son lancement.
      if (ev.type === 'ferme' && E.defs[ev.id].geste) prochainAction = Math.max(prochainAction, s.t + reaction);
      if (['stabilise', 'chiffre', 'acte', 'fin', 'relance', 'ferme', 'garde', 'non-retour', 'plancher', 'pollution', 'region', 'arret', 'retour', 'penurie', 'penurie-fin'].includes(ev.type))
        marks.push(`${quand(s.t)}  ${ev.type.toUpperCase()} ${ev.id || ev.region || ev.digits || ev.n || ''}${ev.reembauche ? ` réembauche ${ev.reembauche}` : ''}  E=${E.fmtFin(s.E)}  K=${Math.floor(s.K)} M=${s.M} attente=${s.deplaces} Co=${s.Co.toFixed(0)} X=${E.fmt(s.X)}`);
    }
    if (s.E > maxE) maxE = s.E;
    if (s.ms.stabilise === null && s.E < minEavantStab) minEavantStab = s.E;
    if (s.acte >= 3) { coMin3 = Math.min(coMin3, s.Co); mainsMax = Math.max(mainsMax, s.M + s.Meng + E.enFormation(s)); }
    if (s.ms.fin2 !== null && !finDeux) finDeux = { casse: s.X, rebond, regions: [...s.regionsEteintes] };
    if (s.acte >= 4) coMin4 = Math.min(coMin4, s.Co);
    if (s.ms.fin3 !== null && !finTrois) finTrois = { E: s.E, T: E.T(s) };
    if (s.acte >= 5) coMin5 = Math.min(coMin5, s.Co);
    if (s.ms.fin4 !== null && !finQuatre) finQuatre = { E: s.E, plancher: s.plancher, M: s.M, T: E.T(s) };
    const fin = s.ms['fin' + E.DERNIER_ACTE];
    if (fin !== null && s.t - fin > 5) break;
    if (s.issue === 'croissance') break;   // l'écran s'est figé
    if (suivi.arret && suivi.arret(s)) break;
  }
  return { profil, reaction, s, marks, maxE, minEavantStab, rebond, coMin3, mainsMax, finDeux, coMin4, finTrois, coMin5, finQuatre };
}

// Le résumé d'une partie : les jalons, puis les mesures de chaque acte.
function resumer({ profil, reaction, s, marks, maxE, minEavantStab, rebond, coMin3, mainsMax, finDeux, coMin4, finTrois, coMin5, finQuatre }) {
  const r = E.rapport(s, 'simulation');
  const pertes = s.chrono.filter(e => e.type === 'chiffre').map(e => e.t);
  console.log(marks.join('\n'));
  console.log('---');
  console.log(`profil=${profil}  réaction=${reaction} s  E max=${E.fmtE(maxE)}  E min avant stabilisation=${E.fmt(minEavantStab)}`);
  console.log(`acte I   stabilisation=${r.stabilisation !== null ? E.fmtDur(r.stabilisation) : '—'}  premier chiffre=${r.premierChiffre !== null ? E.fmtDur(r.premierChiffre) : '—'}  carte vidée=${r.carteVidee !== null ? E.fmtDur(r.carteVidee) : '—'}`);
  if (r.acte2 !== null) {
    const ecart = pertes.length > 1 ? pertes[1] - pertes[0] : null;
    console.log(`acte II  ouvert=${E.fmtDur(r.acte2)}  deuxième chiffre=${r.deuxiemeChiffre !== null ? E.fmtDur(r.deuxiemeChiffre) : '—'}` +
      `  écart avec le premier=${ecart !== null ? E.fmtDur(ecart) : '—'}  réseau démantelé=${r.finActe2 !== null ? E.fmtDur(r.finActe2) : '—'}` +
      `  durée de l'acte=${r.finActe2 !== null ? E.fmtDur(r.finActe2 - r.acte2) : '—'}`);
    const f2 = finDeux || { casse: r.casse, rebond, regions: r.regionsEteintes };
    console.log(`         coupures et délestages=${r.coupures}  pollutions=${r.pollutions}  Casse=${E.fmt(f2.casse)}  rebond=+${E.fmt(f2.rebond)}  régions éteintes=${f2.regions.join(', ') || '—'}`);
  }
  if (r.acte3 !== null) {
    const ecarts = pertes.slice(1).map((t, i) => E.fmtDur(t - pertes[i]));
    console.log(`acte III ouvert=${E.fmtDur(r.acte3)}  carte vidée=${r.finActe3 !== null ? E.fmtDur(r.finActe3) : '—'}  durée de l'acte=${r.finActe3 !== null ? E.fmtDur(r.finActe3 - r.acte3) : '—'}` +
      `  chiffres perdus=${pertes.map(E.fmtDur).join(', ')}  écarts=${ecarts.join(', ')}`);
    console.log(`         pénuries=${r.penuries} (${E.fmt(r.cassePenurie)} personnes)  réembauchés=${E.fmt(r.reembauches)}  chantiers isolés=${r.chantiersIsoles}` +
      `  Co min acte III=${coMin3.toFixed(0)}  Mains au plus haut=${E.fmt(mainsMax)}  en attente à la fin=${E.fmt(s.deplaces)}` +
      `  relances du Conseil dans l'acte=${s.chrono.filter(e => e.type === 'relance' && e.auto && e.t >= r.acte3 && (r.acte4 === null || e.t < r.acte4)).length}`);
  }
  if (r.acte4 !== null) {
    const p4 = pertes.filter(t => t >= r.acte4 && (r.acte5 === null || t < r.acte5)), avant = pertes.filter(t => t < r.acte4).pop();
    const ecarts4 = p4.map((t, i) => E.fmtDur(t - (i ? p4[i - 1] : avant)));
    console.log(`acte IV  ouvert=${E.fmtDur(r.acte4)} à E=${E.fmt(finTrois.E)}  fin=${r.finActe4 !== null ? E.fmtDur(r.finActe4) : '—'}  durée de l'acte=${r.finActe4 !== null ? E.fmtDur(r.finActe4 - r.acte4) : '—'}` +
      `  chiffres perdus dans l'acte=${p4.map(E.fmtDur).join(', ') || '—'}  écarts (depuis le précédent)=${ecarts4.join(', ') || '—'}`);
    console.log(`         gardes=${r.gardes.map(g => `${g.id} ${g.dosage}${g.aBras ? ' à bras' : ''}`).join(', ')}  gardiens=${E.fmt(r.gardiens)}  réseau national=${r.reseauNational !== null ? E.fmtDur(r.reseauNational) : '—'}` +
      `  Co min acte IV=${coMin4.toFixed(0)}  relances du Conseil dans l'acte=${s.chrono.filter(e => e.type === 'relance' && e.auto && e.t >= r.acte4 && (r.acte5 === null || e.t < r.acte5)).length}  plancher=${E.fmtPlancher(finQuatre ? finQuatre.plancher : s.plancher)}`);
  }
  if (r.acte5 !== null) {
    const p5 = pertes.filter(t => t >= r.acte5), avant = pertes.filter(t => t < r.acte5).pop();
    const ecarts5 = p5.map((t, i) => E.fmtDur(t - (i ? p5[i - 1] : avant)));
    console.log(`acte V   ouvert=${E.fmtDur(r.acte5)} à E=${E.fmtFin(finQuatre.E)}, plancher ${E.fmtPlancher(finQuatre.plancher)}, ${E.fmt(finQuatre.M)} Mains  fin=${r.finActe5 !== null ? E.fmtDur(r.finActe5) : '—'}  durée de l'acte=${r.finActe5 !== null ? E.fmtDur(r.finActe5 - r.acte5) : '—'}` +
      `  chiffres perdus dans l'acte=${p5.map(E.fmtDur).join(', ') || '—'}  écarts (depuis le précédent)=${ecarts5.join(', ') || '—'}`);
    console.log(`         plancher atteint=${r.plancherAtteint !== null ? E.fmtDur(r.plancherAtteint) : '—'}  gestes=${r.gestes}, dont ${r.gestesHabitants} par les habitants  restés sur place=${E.fmt(r.installes)}  Mains à la fin=${E.fmt(s.M)}` +
      `  Co min acte V=${coMin5.toFixed(0)}  relances du Conseil dans l'acte=${s.chrono.filter(e => e.type === 'relance' && e.auto && e.t >= r.acte5).length}  plancher=${E.fmtPlancher(s.plancher)}`);
  }
  if (E.toutRendu(s)) {   // ce que dirait l'épilogue (§11) : pour les actes I à III, l'ordre sans Casse ; puis le prix des gardes réduites
    const inv = E.inventaire(s);
    const marque = (x) => x.id + (x.ajoute ? ' (à faire)' : x.sansVite ? ' (sans démolir vite)' : x.retarde ? ' (plus tard)' : '');
    for (const a of inv.actes.filter(a => a.propre)) {
      console.log(`${a.n === 1 ? 'épilogue' : '        '} acte ${['', 'I', 'II', 'III'][a.n]} : ${a.coupures ? `${a.coupures} coupure${a.coupures > 1 ? 's' : ''}, ${E.fmt(a.casse)} personnes` : 'aucune Casse'}` +
        `${a.aBras ? `, ${a.aBras} chantiers à bras` : ''}  ${a.identique ? 'ordre propre' : `sans Casse : ${a.propre.map(marque).join(', ')}`}`);
    }
    console.log(`         gardes : ${inv.gardes.map(g => `${g.id} ${g.dosage}${g.casse ? ` +${E.fmt(g.casse)}` : ''}`).join(', ')}  Casse ${E.fmt(inv.casseAvant)} + ${E.fmt(inv.casseGardes)} = ${E.fmt(inv.casseFinale)}`);
    // Avant de clore, les Mains qui restent peuvent renforcer des gardes réduites : le meilleur choix, si le joueur savait.
    const reduites = inv.gardes.filter(g => g.casse);
    let mieux = { casse: 0, ids: [] };
    for (let m = 1; m < (1 << reduites.length); m++) {
      const choix = reduites.filter((g, i) => (m >> i) & 1);
      const cout = choix.reduce((t, g) => t + E.peutRenforcer(s, g.id).cout, 0), casse = choix.reduce((t, g) => t + g.casse, 0);
      if (cout <= s.M && casse > mieux.casse) mieux = { casse, ids: choix.map(g => g.id) };
    }
    console.log(`         avec les ${E.fmt(s.M)} Mains qui restent : ${mieux.ids.length ? `renforcer ${mieux.ids.join(', ')}  Casse ${E.fmt(inv.casseFinale - mieux.casse)}` : 'aucune garde à renforcer'}`);
  }
  if (r.bascule !== null) {
    const paliers = s.chrono.filter(e => e.type === 'palier').map(e => E.fmtDur(e.t - r.bascule));
    const niveaux = E.GENERATEURS.reduce((a, d) => a + E.niveauDe(s, d), 0);
    console.log(`croissance bascule=${E.fmtDur(r.bascule)} à E=${E.fmtE(s.Ebascule)}  écran figé=${r.fige !== null ? E.fmtDur(r.fige) : '—'}  durée du mode=${r.fige !== null ? E.fmtDur(r.fige - r.bascule) : '—'}` +
      `  chiffres gagnés=${r.chiffresGagnes}  paliers=${r.paliers} (${paliers.join(', ')})  niveaux=${E.fmt(niveaux)}, dont ${E.fmt(r.niveauxAchetes)} achetés`);
  }
  if (r.decisions.length) console.log(`décisions ${r.decisions.map(d => `${d.branche}=${d.choix || (d.ouverte ? 'ouverte' : 'aucune')}${d.choix ? ` (${E.fmtDur(d.t)})` : ''}`).join('  ')}` +
    `${s.chrono.some(e => e.type === 'retour-baton') ? '  retour de bâton' : ''}${s.chrono.some(e => e.type === 'scandale') ? `  scandale à ${E.fmtDur(s.chrono.find(e => e.type === 'scandale').t)}` : ''}` +
    `${s.chrono.some(e => e.type === 'avance') ? '  avance des créanciers' : ''}  Co décisions=${E.fmtPoints(s.coCauses.decisions || 0)} terre=${E.fmtPoints(s.coCauses.terre || 0)}`);
  console.log(`fin      E=${E.fmtE(s.E)}  Co=${s.Co.toFixed(0)}  T=${E.T(s).toFixed(1)}/${E.Tmax().toFixed(1)}  relances=${r.relances}  relances du Conseil=${r.relancesConseil}`);
}

// Les raccourcis de test : l'état d'une partie de bot à un point donné, pour la reprendre de là sans rejouer ce qui
// précède. Les points : l'ouverture d'un acte, le choix final (tout est rendu), le basculement dans la croissance.
const NOMS_POINTS = { acte2: "à l'ouverture de l'acte II", acte3: "à l'ouverture de l'acte III", acte4: "à l'ouverture de l'acte IV", acte5: "à l'ouverture de l'acte V",
  fin: 'au choix final', croissance: 'au basculement dans la croissance' };
const POINTS = Object.keys(NOMS_POINTS);
const JOUEURS = ['prudent', 'pressé', 'vite', 'relance-1'];
function partieA(point, { profil = 'prudent', reaction = 10, dosage = 'reduite' } = {}) {
  if (!POINTS.includes(point)) return null;
  if (point === 'croissance') profil = 'croissance';   // seul ce bot bascule
  else if (!JOUEURS.includes(profil)) profil = 'prudent';
  const atteint = (s) => (point === 'fin' ? E.peutChoisir(s) : point === 'croissance' ? E.enCroissance(s) : s.acte >= Number(point.slice(4)));
  let copie = null;
  const { s } = simuler({ profil, reaction, dosage, suivi: { pas(x) { if (!copie && atteint(x)) copie = JSON.parse(JSON.stringify(x)); }, arret: () => !!copie } });
  if (!copie && point === 'fin' && E.toutRendu(s)) {   // une relance courait encore à la fin de la partie du bot
    for (let i = 0; i < 3000 && !E.peutChoisir(s); i++) E.tick(s, 0.1);
    if (E.peutChoisir(s)) copie = JSON.parse(JSON.stringify(s));
  }
  if (!copie) return null;
  // Ce que le rapport de session dira de cette partie : ce qui précède n'a pas été joué par le joueur.
  copie.raccourci = NOMS_POINTS[point] + (point === 'croissance' ? '' : `, ${profil} à ${reaction} s${dosage === 'pleine' ? ', gardes pleines' : ''}`);
  return copie;
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { simuler, resumer, partieA, POINTS, JOUEURS, NOMS_POINTS, DECISIONS_PROFIL };
  if (require.main === module) {
    resumer(simuler({ profil: process.argv[2] || 'prudent', reaction: Number(process.argv[3] || 0), dosage: process.env.DOSAGE,
      decisions: process.env.DECISIONS === 'aucune' ? 'aucune' : 'profil' }));
  }
} else {
  window.Simulateur = { simuler, partieA, POINTS, JOUEURS, NOMS_POINTS };
}
