# La carte complète

Issue [#21](https://github.com/DavidGiangiacomo/decroissance/issues/21), §5 et §12 du [design doc](design-doc.md). Le MVP comptait 8 sites ; la carte en compte maintenant 49, plus 7 nœuds qui ne se démantèlent pas (l'hôpital de Cherbaix, le barrage, les deux villes, le pompage, l'eau potable, l'hôpital d'Orvenne). S'y ajoutent 5 mesures et 2 sols qui n'existent qu'après une démolition rapide, soit 56 chantiers sans compter les 28 gestes de l'acte V.

## Les sites, par acte

| Acte | Avant | Ajoutés | Total |
|---|---|---|---|
| I | 8 | mode rapide d'Orvenne, électroménager de la Sère, terminal de croisière de Méraud, golfs irrigués de la plaine | 12 |
| II | 7 | turbines à gaz de la plaine, terminal méthanier de Méraud, cokerie de Cherbaix, électrolyse d'aluminium de Morvel, verrerie de la Sère, papeterie de Valdrance | 13 |
| III | 8 | aéroport de fret de la Sère, rocade de Valdrance, canal à grand gabarit, betteraves et sucrerie, laiterie industrielle, élevages de saumon de Morvel | 14 |
| IV | 7 sur la carte | terrils de Cherbaix, hydrocarbures de Méraud, boues rouges de Morvel | 10 |

## Les neuf types du §5, par région

| Région | Sites | Types |
|---|---|---|
| Valdrance | publicité, crédit, aérodrome, ski couvert, écrans de nuit, papeterie, entrepôts, rocade, décharges | 1, 2, 3, 5, 9 |
| Le bassin de Cherbaix | usine de SUV, centrale à charbon, aciérie, cokerie, centrales d'achat, galeries, terrils | 2, 3, 4, 5, 8, 9 |
| Orvenne | data center, mode rapide, centrale thermique, commerces, serres | 1, 2, 4, 6 |
| La vallée de la Sère | électroménager, cimenterie, chimie, verrerie, autoroute, fret aérien, canal, digues, réseau national, PFAS | 1, 3, 5, 7, 9 |
| Méraud, la côte | croisières, centrale au gaz, raffinerie, méthanier, port, pêche, hydrocarbures | 2, 4, 5, 6, 9 |
| La plaine | golfs, turbines, céréales, élevages, sucrerie, laiterie, nitrates | 2, 4, 6, 9 |
| La pointe de Morvel | aluminium, saumon, combustibles usés, boues rouges | 3, 6, 8, 9 |

Chaque région a des sites d'au moins trois actes, et toutes sauf Orvenne ont un sol à dépolluer. Les régions restent les sept d'avant : les gestes de l'acte V et les régions éteintes aux chiffres perdus n'ont pas changé.

## Les nouveaux liens

- **Le gaz** : le terminal méthanier alimente les turbines de la plaine, comme la raffinerie alimente la centrale thermique. Fermer le terminal arrête les turbines ; au début de l'acte, la marge les couvre tout juste.
- **Le coke** : la cokerie alimente l'aciérie. Fermer la cokerie d'abord arrête l'aciérie, qui cesse de consommer 500 MW : la marge monte d'autant, et le rebond avec elle.
- **Les approvisionnements ne sont jamais délestés**, comme la raffinerie. Délester le méthanier ou la cokerie arrêterait ce qu'ils font tourner sans que l'aperçu du lancement l'ait annoncé (R4).
- **La desserte** : la sucrerie est desservie par l'autoroute et le canal, et n'est isolée que si les deux ferment ; la laiterie, par la rocade ; le saumon, par le port.

## Le réglage : le même rythme, sur plus de sites

Ajouter des sites sans rien retirer aurait allongé chaque acte, et l'acte II passait déjà 21 min entre deux chiffres. Par acte, ce qui fait le rythme reste ce qu'il était, et se répartit sur plus de sites :

- **Acte I** : la croissance des sites qui font monter l'Empreinte fait toujours 2,4 %/min, sur neuf sites au lieu de cinq. Les centrales et la cimenterie ne changent pas : le puzzle de l'hôpital reste celui du MVP.
- **Actes II à IV** : chaque site retire une part de ce qui reste. Le produit des parts de chaque acte est inchangé : les parts des anciens sites baissent (la thermique de 60 à 48 %, l'aciérie de 70 à 57 %, le port de 55 à 40 %, les sols de 65-70 % à 45-50 %). Les gardes et le réseau national ne changent pas.
- **Les coûts** : à l'acte II, les quatre gros chantiers coûtent de 500 à 800 de Capacité au lieu de 590 à 910 ; ils retirent moins, et les petits sites font baisser l'Empreinte plus tôt, donc la Capacité par seconde. Le mur reste un mur pour qui honore la dette. À l'acte III, les Mains de chaque site baissent d'un quart environ.
- **La Terre rendue et les vivres** de chaque acte sont ceux d'avant, répartis sur plus de sites.
- **Le Consentement** : avec deux fois plus de petits chantiers, on en mène plus de front. L'usure par chantier simultané passe de 0,8 à 0,55 point par minute, et les nouveaux sites coûtent peu en fermant (0 à 2 points). Sans cela, le bot prudent faisait relancer le Conseil une ou deux fois par partie, ce qu'il ne fait jamais.
- **Le bot** essaie les nouveaux sites de l'acte I juste après la publicité et le crédit ; ailleurs, il les trouve seul.

Rythme mesuré, bot prudent à 10 s : stabilisation à 3 min 04, premier chiffre à 6 min 25, carte vidée à 11 min 45, deuxième chiffre à 23 min 25, réseau démantelé à 39 min 20, fin de l'acte III à 1 h 02, de l'acte IV à 1 h 27, plancher à 1 h 48, fin à 1 h 49 : la même durée totale qu'avant, avec un acte II plus long de 6 min et un acte III plus court de 4. Au plus 23 min 31 sans chiffre perdu (le pressé à 45 s), pour 25 min permises. Aucune relance du Conseil pour le prudent. Le pressé, qui ne regarde pas les vivres, fait plus de pénuries : cinq au lieu de deux.

## La lisibilité de la carte

- **Les noms** : un site éteint d'un acte passé ne garde son nom que survolé, sélectionné ou atteint au clavier. À l'acte V, la carte est verte et sans texte.
- **Les liens** : ceux de l'acte en cours restent dessinés, ce sont eux que le joueur doit lire (§6). Ceux des actes passés s'effacent. Les lignes du réseau vers le poste sont discrètes. Survoler ou sélectionner un site, ou un nœud, ramène tous ses liens en entier ; un lien menacé par le chantier sélectionné reste rouge.
- **Les trois états** (§12) : actif (chaud, animé), éteint (gris), rendu (vert). La végétation revient en trois étapes : l'herbe au quart de la repousse, les arbustes aux trois cinquièmes, puis le site rendu, quand sa terre a fini de repousser. Un sol pollué ne verdit pas. Le lecteur d'écran dit « rendu ».
- **Au clavier** (#24) : Tab ne passe plus par les sites des actes passés, qui n'ont plus rien à lancer. La souris les atteint encore.

## Les noms de lieux

Aucun site ne nomme une entreprise. Les régions et les villes (Ostrane, Valdrance, Orvenne, Cherbaix, Méraud, Morvel) ne correspondent à aucun lieu connu. Une exception : **Sère** est le nom d'une commune du Gers, de 78 habitants. Le fleuve du jeu n'a rien à voir avec elle, mais le nom existe ; le changer touche toute la carte et tous les textes.

## Ce qui reste ouvert

- Le sixième playtest se jouera-t-il sur cette carte ou sur celle du MVP ? L'acte I a quatre sites de plus : la stabilisation arrive 14 s plus tard pour le bot à 10 s (3 min 04 au lieu de 2 min 50), mais un humain a quatre cartes de plus à lire avant elle.
- Les tableaux de contenu de [acte-2.md](acte-2.md), [acte-3.md](acte-3.md) et [acte-4.md](acte-4.md) décrivent l'acte tel qu'il a été validé, avant la carte complète. Les valeurs à jour sont dans `data.js`.
