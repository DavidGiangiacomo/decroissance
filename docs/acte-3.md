# Acte III — Les gens

> **Carte complète ([#21](https://github.com/DavidGiangiacomo/decroissance/issues/21)).** Ce document décrit l'acte III tel qu'il a été validé. La carte complète lui a ajouté des sites et a réparti ses parts et ses coûts sur eux : voir [carte.md](carte.md). Les valeurs à jour sont dans `data.js`.

Suite de l'acte II ([#14](https://github.com/DavidGiangiacomo/decroissance/issues/14)), pour [l'issue #15](https://github.com/DavidGiangiacomo/decroissance/issues/15). Contrairement à l'acte II, ce design n'a pas été validé avant d'être codé. Il part du §10 du design doc et de la liste de l'issue, puis il a été réglé au simulateur. Les choix à trancher sont regroupés en fin de page.

## L'idée

« Les Mains deviennent le goulot. Le panneau de reconversion s'ouvre, avec des durées en semaines fictives et des noms. Le Consentement devient volatil. » (§10). Ce que l'acte retire au joueur, selon le §9 : la main-d'œuvre disponible.

À ce stade, la Capacité ne se renouvelle presque plus : 0,45 par seconde à l'ouverture, moins de 0,05 à la fin. Les chantiers de l'acte III coûtent donc peu de Capacité, mais beaucoup de Mains. Ces Mains viennent des gens des sites fermés, qu'il faut former, et former prend du temps.

## Les règles

- **Les gens attendent, par origine.** Chaque fermeture ajoute un groupe à la liste d'attente : « Port de Méraud, 3 200, attend depuis 12 semaines ». Le groupe le plus ancien part en formation en premier. À l'acte III, attendre use le Consentement : 0,4 point par minute et par millier de personnes en attente.
- **Les formations.** Un lot réunit 300 personnes et dure 9 semaines fictives, soit 45 s. Il coûte 0,5 point de Consentement au départ et, à l'acte III, en rend 1 à l'arrivée. Le Consentement monte donc et descend selon la façon dont on traite les gens. La mesure « Centres de formation » ouvre une deuxième place. Un clic sur « Reconvertir » remplit toutes les places libres, et l'option « Former en continu » relance un lot dès qu'une place se libère, au même coût. Au-delà de 40 000 Mains disponibles, engagées et en formation, plus personne n'est formé (§4). Ce plafond n'est pas atteint à l'acte III.
- **Des noms.** Chaque lot en formation montre trois personnes : un prénom, un nom et le métier qu'elles avaient sur leur site d'origine, par exemple « Rachida Barbier, fondeuse ». Les tirages sont stables, et les listes sont dans `data.js`.
- **La desserte.** Le port de Méraud dessert les céréales, les élevages et la pêche. L'autoroute de la Sère dessert les entrepôts, les centrales d'achat et les serres. Un site qui n'est plus desservi est isolé : son chantier se fait à bras et coûte deux fois plus de Mains. La carte de chaque port et de chaque autoroute dit avant le lancement ce qu'on isolerait. Sélectionner un site fait clignoter sur la carte ce qu'il isolerait.
- **Les vivres.** 100 points couvrent les besoins du pays. Au départ, la production en donne 110 : 30 viennent des petites fermes, qui ne se démantèlent pas, et 80 de l'agro-industrie.
  - Une exploitation cesse de produire dès l'ouverture de son chantier.
  - Sa terre, convertie, rend 90 % de ses vivres en 5 minutes.
  - La mesure « Ceintures maraîchères » ajoute 30 points.
  - Sous 100, c'est la pénurie : chaque point manquant coûte 15 personnes par minute, ajoutées à la Casse, et du Consentement.
  - Avant le lancement, chaque exploitation affiche le point le plus bas qu'atteindraient les vivres, la durée de la pénurie, et ce qu'elle coûterait en Casse et en Consentement si rien d'autre ne changeait.
- **La relance, à l'acte III**, devient la « solution raisonnable » du §10. En plus de son effet ordinaire, elle couvre la pénurie par des importations tant qu'elle dure. Elle réembauche aussi tous les gens en attente, qui sortent de la liste : ils ne coûtent plus de Consentement, mais ne deviendront jamais des Mains. La relance du Conseil, sous 20 % de Consentement, fait la même chose. Un joueur qui laisse s'effondrer le Consentement perd donc ses futures Mains.
- **L'Empreinte retirée est une part.** Chaque site de l'acte III retire une part fixe de l'Empreinte qui reste quand il ferme, de 35 à 60 %. Sa carte affiche la part, et ce qu'elle représente aujourd'hui en chiffres pleins. Les huit parts réunies font perdre 2,2 chiffres, de 1,2·10⁷ à 7,1·10⁴ pour le joueur prudent. Les raisons de ce choix sont plus bas.

## Entrée, carte, son, fin

- **L'ouverture.** L'acte s'ouvre quand le réseau est démantelé. Le jeu s'arrête 4 s sur un carton « Acte III — Les gens ». Les huit sites apparaissent sur la même carte, avec la jauge des vivres et le panneau des gens. Comme depuis l'acte II, à côté du Consentement s'affiche ce qu'il a gagné ou perdu pendant la dernière minute de jeu, tout compris : formations, fermetures, attente, chantiers simultanés, relances.
- **La carte.** Les liens de desserte sont en pointillés serrés. Un site isolé porte un anneau pointillé. Chaque chiffre perdu éteint encore une région, comme depuis l'acte II. Une fermeture qui fait perdre deux chiffres d'un coup compte deux pertes et éteint deux régions.
- **Le son.**
  - Une couche de fret arrive : grondement de camions, avertisseurs de recul, cornes de navire. Son volume suit la logistique encore active.
  - Au troisième chiffre perdu (7 chiffres restants), les insectes arrivent.
  - Au quatrième (6 chiffres restants), le fret s'éteint et des voix lointaines arrivent.
- **La fin.** L'acte finit quand ses huit sites sont démantelés : « La carte est vide. Ce qui reste ne se démantèle pas. » L'acte IV s'ouvre alors ([acte-4.md](acte-4.md)). Les données de l'acte restent dans le rapport de session : chiffres perdus, pénuries, réembauchés, chantiers lancés à bras.
- **L'acte II** ne montre plus son propre panneau de fin : son dernier chantier ouvre directement l'acte III. Ses données restent dans le rapport.

## Contenu

La Capacité compte peu : de 30 à 150 par chantier.

| Site | Part de l'Empreinte | Mains | Durée | Gens à reconvertir | Particularité |
|---|---|---|---|---|---|
| Port de Méraud | 55 % | 5 400 | 6 min 30 | 3 200 | dessert les céréales, les élevages et la pêche |
| Autoroute de la Sère | 45 % | 4 200 | 5 min 45 | 1 200 | dessert les entrepôts, les centrales d'achat et les serres |
| Plateforme logistique de Valdrance | 45 % | 4 800 | 5 min 15 | 2 600 | desservie par l'autoroute |
| Centrales d'achat de Cherbaix | 45 % | 4 200 | 5 min 15 | 2 400 | desservies par l'autoroute |
| Céréales irriguées de la plaine | 60 % | 7 800 | 7 min 45 | 1 500 | desservies par le port ; 35 points de vivres |
| Élevages hors-sol de la plaine | 50 % | 6 000 | 6 min 30 | 2 200 | desservis par le port ; 25 points de vivres |
| Serres chauffées d'Orvenne | 35 % | 3 000 | 4 min 30 | 900 | desservies par l'autoroute ; 10 points de vivres |
| Pêche industrielle de Méraud | 40 % | 3 000 | 5 min 15 | 1 400 | desservie par le port ; 10 points de vivres |
| Ceintures maraîchères | mesure | 2 400 | 6 min 30 | — | +30 points de vivres |
| Centres de formation | mesure | 1 800 | 5 min 15 | — | deux lots en formation à la fois |

L'acte ajoute 31 points de Terre rendue possible. Le total possible passe de 22,8 à 53,8 %, ce que vise le §9 pour la fin de l'acte III (55 %).

## Le piège

- **Le port.** Après les céréales, c'est la plus grosse part, et il coûte moins de Mains qu'elles. Le fermer d'abord isole trois sites, dont les céréales, qui passent alors à 15 600 Mains.
- **Les vivres.** Fermer deux exploitations à la fois provoque une pénurie, comme fermer les céréales avant les ceintures.
- **Les gros employeurs.** Les fermer vite remplit la liste d'attente, et l'attente use le Consentement. Le Conseil relance alors et réembauche tout le monde.
- **Le bon ordre** est le suivant. Il est plus lent, et tout se voit à l'écran (R4).
  1. Les centres et les ceintures d'abord.
  2. Les sites desservis avant le port et l'autoroute.
  3. Une exploitation à la fois.
  4. Des formations en continu.

## Pourquoi des parts plutôt que des valeurs fixes

Quand l'acte II retirait des valeurs fixes, l'Empreinte variait d'un facteur neuf à l'entrée de l'acte III selon la façon de jouer : 1,1·10⁶ pour le bot pressé à 10 s, 9,8·10⁶ pour le bot qui relance devant le mur de Capacité, à 10 s. Au troisième playtest, une relance du joueur l'avait laissée à 1,0·10⁸. L'acte II est passé en parts à son tour ([acte-2.md](acte-2.md)) : les bots ouvrent maintenant l'acte III entre 1,19·10⁷ et 1,36·10⁷, mais une relance remonte toujours l'Empreinte. Avec des valeurs fixes calées sur le joueur prudent, deux problèmes se posent :

- le joueur qui a relancé ne perdrait aucun chiffre pendant tout l'acte (I1) ;
- le joueur rapide passerait sous zéro.

Avec des parts, chacun perd environ 2,2 chiffres dans l'acte, à partir de là où il en est. Une relance coûte alors toujours la même chose en Empreinte, environ 6 %, quel que soit le moment. C'est le plancher doublé qui la fait vraiment payer, comme le veut le §8.

Un garde-fou s'ajoute, pour tous les actes : une fermeture ne retire jamais plus de 95 % de ce qui reste. À l'acte II, la dernière fermeture d'un joueur très rapide pouvait faire passer l'Empreinte sous zéro.

## Rythme mesuré

Mesures faites avec `node tools/simulate.js <profil> <réaction>`. Les écarts sont comptés entre deux chiffres perdus successifs, à partir du deuxième. Les bots prennent les décisions de leur profil : Volontariat et Gérer pour le prudent et le rapide, Réquisition et Tout publier pour le pressé ([decisions.md](decisions.md)).

| Joueur | Réaction | Durée de l'acte III | Écarts entre chiffres | Pénuries | Réembauchés | Chantiers à bras | Relances du Conseil dans l'acte | Empreinte à la fin |
|---|---|---|---|---|---|---|---|---|
| Prudent : mesures d'abord, aucun isolement, aucune pénurie, Consentement au-dessus de 25 | 10 s | 26 min 55 | 11 min 28, 11 min 35 | 0 | 0 | 0 | 0 | 71 208 |
| Prudent | 30 s | 27 min 49 | 13 min 45, 11 min 15 | 0 | 0 | 0 | 0 | 71 680 |
| Prudent | 45 s | 27 min 34 | 13 min 31, 9 min 45 | 0 | 0 | 0 | 0 | 72 919 |
| Pressé : la plus grosse part d'abord, sans rien regarder | 10 s | 32 min 20 | 15 min 45, 7 min 25 | 1 545 personnes | 8 600 | 4 | 3 | 96 166 |
| Pressé | 30 s | 34 min | 16 min 15, 7 min 45 | 1 501 personnes | 6 400 | 4 | 3 | 97 737 |
| Pressé | 45 s | 35 min 18 | 16 min 46, 8 min 45 | 1 820 personnes | 7 000 | 5 | 2 | 92 553 |
| Vite (comme le prudent à l'acte III) | 10 s | 27 min | 17 min 06, 11 min 35 | 0 | 0 | 0 | 0 | 70 534 |

Mesures faites avec le mur de Capacité de l'acte II et l'acte II en parts ([acte-2.md](acte-2.md)), les décisions des bots et le bot corrigé ([decisions.md](decisions.md)), après le réglage du quatrième playtest (voir plus bas). Le premier écart part du deuxième chiffre, perdu à l'acte II. Chaque bot perd deux chiffres dans l'acte, et le troisième à la fermeture qui le clôt : il est compté avec l'acte IV ([acte-4.md](acte-4.md)).

Les bots remplissent toutes les places de formation d'un coup, comme le bouton.

Le §9 prévoit pour l'acte III 55 minutes, trois chiffres perdus, une Empreinte qui finit à 6·10⁴ et 55 % de Terre rendue. Au simulateur, l'acte dure de 27 à 35 minutes. Le premier playtest l'a joué en 26 minutes, le deuxième en 36 : un humain qui garde ses places de formation pleines va plus vite que les bots, qui ménagent davantage le Consentement. Tous les bots y perdent trois chiffres, le dernier à la fermeture qui clôt l'acte, et finissent entre 7,1·10⁴ et 9,8·10⁴. La Terre rendue atteint 31 à 49 % à la fin de l'acte selon les profils, puis continue de monter.

## Premier playtest

Joué en 26 minutes, sans pénurie, sans site isolé et sans relance, joueur ni Conseil ([#8](https://github.com/DavidGiangiacomo/decroissance/issues/8)). Il a montré deux défauts, corrigés depuis :

- **L'indicateur du Consentement trompait.** Il ne comptait que les usures continues, et oubliait les formations, les fermetures et les départs en formation. Il affichait une baisse de 0,2 à 1,8 point par minute pendant tout l'acte, alors que le Consentement gagnait certaines minutes jusqu'à 5,7 points et en perdait jusqu'à 7,5. Il affiche maintenant la variation mesurée sur la dernière minute de jeu.
- **La reconversion demandait un clic toutes les vingt secondes** : 50 clics pendant l'acte. Un clic remplit maintenant toutes les places libres, et l'option « Former en continu » les relance seule.

## Deuxième playtest

Joué en 36 minutes par un testeur naïf, sans pénurie ni site isolé, avec « Former en continu » coché dès l'ouverture et les mesures faites en premier ([#8](https://github.com/DavidGiangiacomo/decroissance/issues/8)). Il a montré trois défauts, corrigés depuis :

- **Le deuxième chiffre est tombé 32 min après le premier**, au-delà d'I1.
  - Une relance du joueur à l'acte II avait laissé l'Empreinte à 1,004·10⁸ en fin d'acte.
  - L'acte III ne retire rien pendant ses dix premières minutes quand on fait les mesures d'abord.
  - L'acte II retire maintenant 10 % de plus ([acte-2.md](acte-2.md)) : la même partie perd son deuxième chiffre à la fin de l'acte II, 22 min 17 après le premier, puis les suivants 17 min 34 et 18 min 23 plus tard.
- **Le seuil du Conseil ne se voyait pas.** Les deux relances du Conseil sont parties d'une fermeture qui coûtait 4 points, avec un Consentement juste au-dessus de 20 %. Le seuil est maintenant marqué sous la jauge du Consentement. Une carte prévient quand son lancement, ou la fermeture qui suivra, le ferait franchir.
- **La Casse n'était pas comprise.**
  - Le compteur dit maintenant « personnes touchées pour de bon ».
  - Les cartes donnent le prix d'une coupure, d'un délestage ou d'une pénurie avant le lancement.
  - Le journal définit la Casse à sa première apparition.

## Quatrième playtest

Joué en 2 h 02, des cinq actes jusqu'à Clore ([#8](https://github.com/DavidGiangiacomo/decroissance/issues/8)). Le panneau « Ce qui le fait bouger » a aidé à lire le Consentement. Mais il n'est jamais descendu sous 44 %. À l'acte III, chaque lot de formation en rendait un point net : le joueur ne s'est jamais approché du seuil du Conseil, et la tension que vise le §10, où la relance devient raisonnable, n'est pas apparue.

- **Un lot rend moins.** Son départ coûte 0,5 point au lieu de 1, et sa fin en rend 1 au lieu de 2 : +0,5 net par lot, au lieu de +1. Rejouée à décisions égales, jusqu'à Clore, la même partie descend à 31 %, sans relance du Conseil.
- **Avec leurs décisions, les bots prudents n'ont plus de relance du Conseil** ([decisions.md](decisions.md)). Volontariat et Gérer ménagent le Consentement, et le Rationnement ne coûte que 10 points à l'acte II. Leur Consentement descend encore à 22 % à l'acte III. Les mesures du point suivant ont été faites sans décision.
- **Le Conseil reste évitable, au prix de l'attente.** Les bots prudents relancent dès qu'il leur reste 25 points : tous ont maintenant une relance du Conseil à l'acte III, et leur acte III s'allonge, plus près des 55 min du §9. Un bot qui garde 35 points n'en a aucune. Il finit 14 min plus tard, et passe près de 29 min sans chiffre perdu à l'acte III ; à prudence égale, l'attente était la même avant ce réglage. Le jeu laisse le choix : attendre que le Consentement remonte, ou laisser le Conseil relancer et payer le plancher doublé.
- **Les variantes écartées.**
  - Plus douce, à −0,75 et +1,5 : la partie rejouée ne descendait qu'à 44 %.
  - Plus forte, à −0,5 et +0,75 : elle descendait à 24 %, avec une relance du Conseil, et douze bots sur quatorze cassaient I1.
  - Un Consentement qui remonte plus vite, à 1 point par minute au lieu de 0,6 : les bots évitaient le Conseil, mais la partie rejouée remontait à 43 %, et la tension disparaissait.

## Cinquième playtest

Joué à partir du raccourci de l'acte II, jusqu'à Poursuivre ([#8](https://github.com/DavidGiangiacomo/decroissance/issues/8)). La tension de l'acte III a disparu, et pas à cause du réglage : à cause des absences.
- **Le testeur a ouvert l'acte à 48 %.** Une absence de 29 min, pendant la raffinerie, l'avait fait remonter de 27 à 45 % environ. Volontariat (+10) puis Tout publier (−20) l'ont mis à 37 %.
- **Une absence de 27 min l'a ensuite fait passer de 34,5 à 62 %.** Avec Tout publier, le Consentement revient vers 70 % d'un point par minute, hors ligne compris. Il est resté entre 53 et 63 % jusqu'à la fin de l'acte.
- **Ces absences étaient des interruptions,** pas une stratégie : quitter le jeu ne devrait pas en être une non plus.

**Corrigé : ceux qui attendent une formation usent aussi le Consentement pendant une absence,** comme en jeu.
- Leur usure peut empêcher l'absence de le réparer, jamais le faire baisser : on ne revient pas sur une relance du Conseil.
- La même absence le laisse maintenant à 35 %, au lieu de 62 %. 2 455 personnes attendaient : leur usure, 0,98 point par minute, compensait le retour vers 70 %.
- Le journal le dit au retour : « Pendant votre absence (27 min 21 s), 2 455 personnes ont attendu une formation : le consentement n'a regagné que 0,5 point. »
- À l'acte II, rien ne change : l'attente n'y use pas le Consentement, en jeu non plus.
- Rejoué avec cette règle, le quatrième playtest n'a toujours aucune relance du Conseil : ses absences de l'acte IV, avec 4 600 personnes en attente, ne font plus remonter le Consentement, et il descend à 21 % dans l'acte.

## Points à trancher

1. **L'Empreinte en parts**, plutôt qu'en valeurs fixes comme aux actes I et II. C'est le choix le plus structurant de l'acte. **Tranché** avec l'acte IV ([#16](https://github.com/DavidGiangiacomo/decroissance/issues/16)) : les parts valent aussi pour lui. L'acte II y est passé à son tour ([#31](https://github.com/DavidGiangiacomo/decroissance/issues/31), [acte-2.md](acte-2.md)) ; seul l'acte I garde des valeurs fixes.
2. **La relance réembauche tout le monde.** C'est fort : sans décision, une relance du Conseil coûte 2 800 Mains futures au bot prudent à 10 s. Avec leurs décisions, les prudents n'en ont plus, mais le pressé en a deux ou trois à l'acte III, et 6 400 à 8 600 réembauchés. Une variante : elle n'en réembaucherait qu'une partie.
3. **Le Consentement, d'un playtest à l'autre.** Avec leurs décisions, les bots prudents descendent à 22–24 % à l'acte III, sans relance du Conseil. Les pressés l'ouvrent vers 41 %, puis Tout publier et le retour de bâton de la Réquisition font relancer le Conseil deux ou trois fois. Au premier playtest, le Consentement est resté entre 26 et 38 % pendant tout l'acte III, sans relance. Au deuxième, il est tombé de 58 à 16 % à l'acte II, et l'acte III s'est ouvert à 21 %. Au quatrième, il n'est jamais descendu sous 44 %, d'où le réglage des formations (voir plus haut). Le prochain playtest dira si l'acte III se joue maintenant près du seuil.
4. **La pénurie est rude**, à 15 personnes par point et par minute : fermer les céréales et les élevages ensemble, sans les ceintures, coûte environ 1 700 personnes.
5. **Les joueurs très lents** tiennent le plafond d'I1 à l'acte III depuis la correction du bot ([decisions.md](decisions.md)) : 13 min 45 au plus pour le prudent, 16 min 46 pour le pressé à 45 s, 17 min 06 pour le rapide. Le trou de 26 min 39 du pressé à 45 s, à l'entrée de l'acte IV, a disparu avec l'acte II en parts ([acte-4.md](acte-4.md)).
6. **Le son** est synthétisé en trois couches nouvelles, entendues au premier playtest. Il reste à les affiner ([#22](https://github.com/DavidGiangiacomo/decroissance/issues/22)).
7. **Hors de cet acte :**
   - les recettes fiscales du §6 ne sont pas modélisées, seuls les emplois apparaissent, sous la forme des gens par site d'origine ;
   - les décisions Travail et Information, qui s'ouvrent avec lui, sont décrites dans [decisions.md](decisions.md) ;
   - la Garde, qui absorbe des Mains pour toujours, c'est l'acte IV ([acte-4.md](acte-4.md)) ;
   - le Consentement se répare hors ligne : au deuxième playtest, une absence de 13 h l'a fait passer de 49,7 à 70 d'un coup. Quitter le jeu suffit donc à échapper au Conseil. **Tranché** avec l'acte IV : c'est gardé tel quel. **Revu** après le cinquième playtest : à partir de l'acte III, ceux qui attendent une formation l'empêchent de remonter pendant l'absence (voir plus haut).
