# Acte II — Le réseau

> **Carte complète ([#21](https://github.com/DavidGiangiacomo/decroissance/issues/21)).** Ce document décrit l'acte II tel qu'il a été validé. La carte complète lui a ajouté des sites et a réparti ses parts et ses coûts sur eux : voir [carte.md](carte.md). Les valeurs à jour sont dans `data.js`.

Design validé dans [l'issue #14](https://github.com/DavidGiangiacomo/decroissance/issues/14), puis réglé dans le moteur avec le simulateur. Cette page décrit ce que le prototype fait, et ce qui a changé par rapport à la proposition.

## L'idée

Jusqu'à l'acte I, l'électricité était abondante et invisible. À l'acte II, elle devient une jauge : ce que les centrales produisent, ce que le pays consomme, et la marge entre les deux. Le joueur ferme à la fois des producteurs et des consommateurs, en gardant la marge juste au-dessus de zéro. C'est « l'électricité abondante » que le §9 retire au joueur, et l'« équilibre qui se dégrade » du §3, au sens propre.

Les quatre points validés :

1. **Le réseau est une jauge commune avec une marge**, et non des liens un à un comme à l'acte I. Tout passe par le poste de la Sère, dessiné au centre de la carte.
2. **Marge positive : rebond.** L'électricité en trop relance la croissance, en proportion de la marge : `g = 1 %/min × marge / production`. Toute la production en trop donnerait 1 %/min.
3. **« Bâclé » est un choix explicite au lancement** : l'aciérie et la chimie ont deux boutons, « Engager » et « Démolir vite ».
4. **Marge négative : délestage, dans un ordre fixe et affiché** sous la jauge : industrie, commerces, villes, puis eau et santé. Le réseau coupe dans cet ordre jusqu'à ce que la marge redevienne positive ou nulle.

## Les règles

- **Bilan.** La production est la somme des producteurs qui tournent ; la demande est celle des consommateurs alimentés. Un site en chantier ne produit ni ne consomme plus : il s'arrête à l'ouverture du chantier, comme à l'acte I.
- **Approvisionnements.** La raffinerie de Méraud fournit le fioul de la centrale thermique d'Orvenne : fermer la raffinerie arrête aussi la centrale. La chimie de la Sère fournit le chlore de l'eau potable d'Orvenne : sans chlore, l'eau est coupée, sauf si la filtration UV est faite.
- **Chaque site retire une part de ce qui reste**, de 5 à 70 %, comme aux actes III à V, et non plus une valeur fixe ([#31](https://github.com/DavidGiangiacomo/decroissance/issues/31), voir plus bas). Sa carte dit sa part, et ce qu'elle retirerait aujourd'hui : « −60 % · ≈ −297 996 927 aujourd'hui ».
- **Un site délesté est coupé.** Il s'arrête et retire la moitié de sa part ; ses employés passent dans la Casse et le Consentement baisse de 15. Les restes se démantèlent ensuite au coût normal, et retirent le reste : coupure et restes font ensemble la part entière. Une coupure coûte de la Casse, jamais de la progression (R4).
- **Un nœud délesté** (une ville, l'eau, le pompage, l'hôpital) ajoute sa Casse et coûte du Consentement. Il revient dès que la marge le permet, les plus vitaux d'abord.
- **Démolition rapide.** Elle divise par deux la durée, la Capacité et les Mains. À la fermeture, la pollution touche des gens (300 pour l'aciérie, 500 pour la chimie, ajoutés à la Casse) et laisse un sol pollué qui ne se régénère pas. Il deviendra un chantier de dépollution à l'acte IV.
- **Tout se voit avant de lancer (R4).** Chaque carte affiche ce que son lancement ferait maintenant au réseau : la nouvelle marge, les sites mis à l'arrêt, les délestages et les privations en cascade. Sélectionner un site fait clignoter sur la carte ce qu'il menace.
  - La carte en donne aussi le prix, dans les unités des compteurs du haut, par exemple « Casse +2 400 personnes sans reclassement, consentement −15 ».
  - Elle prévient quand son lancement, ou la fermeture qui suivra, ferait passer le Consentement sous le seuil du Conseil, 20 %. Le calcul part du Consentement du moment ; pendant le chantier, la carte le refait.
  - Ces deux ajouts viennent du troisième playtest ([#8](https://github.com/DavidGiangiacomo/decroissance/issues/8)). Le délestage de l'aciérie y avait été choisi sans que son prix soit affiché, et les deux relances du Conseil étaient parties d'une fermeture, avec un Consentement juste au-dessus d'un seuil que rien ne montrait.
  - Sous la jauge du réseau, une ligne réunit ce qui se lance tout de suite sans délester ni priver personne, et sans appeler le Conseil : « Sans délester personne, vous pouvez aussi lancer : Pistes de ski couvertes de Valdrance, Sobriété des deux villes. » Elle tient compte de la Capacité et des Mains du moment, et ne dit rien que les cartes ne disent déjà, une par une. Elle vient du quatrième playtest (voir plus bas).
- **La Capacité fait mur, et la relance le passe** ([#9](https://github.com/DavidGiangiacomo/decroissance/issues/9)). Les quatre gros chantiers coûtent de 590 à 910 de Capacité, et le stock en tient 1 150. Une carte qui attend de la Capacité dit combien de temps, et combien avec une relance lancée maintenant : « Capacité 102/780 · 3 min 49 s d'attente, 58 s avec une relance ». La relance ne s'offre que si la Capacité est tout ce qui manque : elle ne crée pas de Mains. Voir « Le mur de Capacité », plus bas.
- **Mesures.** La filtration UV rend l'eau d'Orvenne indépendante de la chimie. La sobriété réduit de 30 % la demande des deux villes. Sans elle, le barrage seul ne suffit pas aux villes et aux services vitaux (710 MW pour 600) ; avec elle, il leur suffit (575 MW).

## Entrée, chiffres perdus, fin

- L'acte II s'ouvre quand la carte de l'acte I est vidée. Le jeu s'arrête 4 s sur un carton « Acte II — Le réseau », puis les nouveaux sites, le poste et les lignes apparaissent sur la même carte. La jauge du réseau s'affiche sous les ressources. À côté du Consentement s'affiche désormais ce qu'il a gagné ou perdu pendant la dernière minute de jeu, tout compris : au deuxième playtest, c'est à l'acte II qu'il s'était effondré, sans que rien le montre. Sous sa jauge, une marque et une ligne rappellent le seuil du Conseil, dès l'acte I : « Sous 20 %, le Conseil relance la croissance sans vous. »
- Le compteur remonte dès l'ouverture, à cause du rebond : la stabilisation de l'acte I n'était pas acquise.
- Au deuxième chiffre perdu, la région la plus démantelée, mesurée à l'Empreinte retirée, s'éteint sur la carte. Le bourdonnement du réseau disparaît et la rivière arrive. Chaque chiffre perdu ensuite éteint une autre région.
- L'acte finit quand tous ses sites sont démantelés, restes compris. L'acte III s'ouvre alors ([acte-3.md](acte-3.md)) ; les données de l'acte II restent dans le rapport de session : ouverture, deuxième chiffre, coupures et délestages, démolitions qui ont pollué, Casse, relances.

## Contenu

Production de départ : 2 200 MW. Demande : 1 900 MW. Marge : +300 MW, soit un rebond de +0,14 %/min.

| Site | Sur le réseau | Part de l'Empreinte | Capacité | Mains | Durée | Particularité |
|---|---|---|---|---|---|---|
| Centrale thermique d'Orvenne | produit 1 200 MW | 60 % | 650 | 1 200 | 6 min | brûle le fioul de la raffinerie |
| Raffinerie de Méraud | produit 400 MW, consomme 100 MW | 35 % | 590 | 800 | 6 min | fournit le fioul de la centrale thermique |
| Aciérie de Cherbaix | consomme 500 MW | 70 % | 910 | 2 000 | 7 min 30 | démolition rapide possible |
| Chimie de la Sère | consomme 300 MW | 60 % | 780 | 1 500 | 6 min | fournit le chlore de l'eau ; démolition rapide possible |
| Zone commerciale d'Orvenne | consomme 150 MW | 15 % | 250 | 400 | 3 min | |
| Pistes de ski couvertes de Valdrance | consomme 80 MW | 8 % | 200 | 200 | 2 min 15 | |
| Écrans et éclairage de nuit | consomme 60 MW | 5 % | 150 | 100 | 1 min 30 | |
| Filtration UV de l'eau d'Orvenne | mesure | 0 | 300 | 300 | 3 min 45 | l'eau ne dépend plus du chlore |
| Sobriété des deux villes | mesure | 0 | 400 | 600 | 4 min 30 | demande des villes −30 % |

Les sept parts réunies laissent 2,3 % de l'Empreinte : de 5·10⁸ à l'ouverture, il en reste environ 1,2·10⁷ à la fin, rebond compris. Le §9 vise 1,1·10⁷. Les nœuds suivants ne se démantèlent pas, mais peuvent être délestés :

| Nœud | Sur le réseau | Si délesté |
|---|---|---|
| Barrage de la Sère | produit 600 MW | — : c'est le réseau de la fin |
| Valdrance | consomme 250 MW | 1 500 personnes, consentement −12 |
| Orvenne | consomme 200 MW | 1 200 personnes, consentement −12 |
| Pompage de la Sère | consomme 120 MW | 300 personnes, consentement −15 |
| Eau potable d'Orvenne | consomme 80 MW, chlore de la chimie | 400 personnes, consentement −20 |
| Hôpital d'Orvenne | consomme 60 MW | 80 personnes, consentement −25 |

## Son

Une couche s'ajoute à l'ouverture : le bourdonnement du réseau, à 50 Hz et ses harmoniques, dont le volume suit la production fossile. Il s'éteint au deuxième chiffre perdu, et la rivière arrive. Une région qui s'éteint fait un son de chute grave.

## Écarts avec la proposition, et pourquoi

- **La démolition rapide divise aussi la Capacité par deux.** La Capacité est le goulot de l'acte : économiser seulement du temps et des Mains ne tentait personne.
- **Le Consentement a été réglé.** La reconversion coûte 1 point par lot au lieu de 2, l'usure par chantier simultané passe de 1,2 à 0,8 point par minute, et une relance du Conseil rend 15 points. Sans ces changements, le Consentement s'effondrait à l'acte II et le Conseil relançait en boucle.
- **Les sites délestés gardent des restes à démanteler**, et un acte ne finit qu'une fois tous ses sites démantelés. Sinon, une coupure retirait des sites de la partie, ce que R4 interdit.
- **L'Empreinte de l'acte est passée de 4,56·10⁸ à 5,06·10⁸, puis à 5,57·10⁸, puis en parts.**
  - Avec la première valeur, le joueur pressé ne perdait pas le deuxième chiffre.
  - La deuxième hausse, de 10 %, vient du troisième playtest. Une relance du joueur, à l'acte II, avait ajouté environ 6 % d'Empreinte : l'acte avait fini à 1,004·10⁸, et le deuxième chiffre n'était tombé que 32 min après le premier, à l'acte III (I1). Avec 10 % de plus, la même partie le perdait à la dernière fermeture de l'acte, 22 min 17 après le premier.
  - Le revers : les joueurs rapides retiraient alors plus d'Empreinte qu'ils n'en avaient à l'ouverture de l'acte. Leur dernière fermeture butait sur le plafond de 95 %, et ils perdaient leur troisième chiffre une à quatre minutes après le deuxième.
  - Ces valeurs fixes ont été remplacées par des parts, validées le 2026-12-03 (voir « L'acte en parts », plus bas).
- **Les coûts en Capacité ont été baissés d'environ 15 % au réglage**, pour que l'écart entre les deux premiers chiffres tienne sous 25 min (I1). La proposition ne les chiffrait pas. Ceux des quatre gros chantiers ont ensuite été relevés de 30 %, pour que la relance ait un mur à passer (#9).

## L'acte en parts

Proposé pour [#31](https://github.com/DavidGiangiacomo/decroissance/issues/31) (point 1) et validé le 2026-12-03, après un banc d'essai.

- **Le problème.** En valeurs fixes, ce qui restait à la fin de l'acte était la différence entre deux nombres proches : l'Empreinte à l'ouverture et ce que l'acte retirait. Elle allait de 1,1·10⁶ à 9,8·10⁶ selon les bots, pour 1,1·10⁷ au §9. Au troisième playtest, il avait manqué 0,4 % pour perdre un chiffre.
- **La règle.** Chaque site retire une part de ce qui reste, comme aux actes III et IV. L'acte I garde ses valeurs fixes : ses sites valent surtout pour la croissance qu'ils portent, et son premier chiffre tombe avec la stabilisation.
- **Ce que montre le banc.** L'Empreinte à l'ouverture de l'acte II, multipliée par un facteur, puis ce qu'il en reste à l'ouverture de l'acte III (bot prudent, 10 s) :

| Empreinte à l'ouverture de l'acte II | En valeurs fixes | En parts |
|---|---|---|
| −6 % | 3,3·10⁵ : trois chiffres perdus dans l'acte | 1,1·10⁷ : un chiffre |
| telle quelle | 1,5·10⁶ : deux chiffres | 1,2·10⁷ : un chiffre |
| +6 %, l'effet d'une relance | 6,2·10⁶ : deux chiffres | 1,3·10⁷ : un chiffre |
| +12 % | 1,7·10⁷ : un chiffre | 1,4·10⁷ : un chiffre |

- **La suite de la partie revient sur le §9**, qui avait été réglé pour une fin d'acte II à 1,1·10⁷. Selon les bots, l'acte III s'ouvre à 1,2–1,4·10⁷ (1,1·10⁶ à 9,8·10⁶ avant), l'acte IV à 7·10⁴–1·10⁵ (7·10³ à 5,8·10⁴), l'acte V à 33–100 (4,7 à 72). Le troisième chiffre ne tombe plus une à quatre minutes après le deuxième : il tombe à l'acte III, 10 à 17 min plus tard.
- **Deux retouches l'accompagnent**, à l'acte IV et à l'acte V ([acte-4.md](acte-4.md), [acte-5.md](acte-5.md)). Arrivé plus haut à l'acte V, un joueur lent mettait jusqu'à 29 min à passer sous 10, au-delà d'I1.
- **Le revers.** Les petits sites retirent davantage tôt dans l'acte : les écrans, 5 % de 5·10⁸, retirent 2,5·10⁷ au lieu de 6,6·10⁶. La Capacité, qui suit l'Empreinte, revient alors plus lentement : l'acte II dure de 1 min 40 à 4 min 20 de plus selon les bots, sauf pour celui qui relance devant le mur.
- **Le seuil.** La raffinerie retire 35 %, et non 40 : même un joueur sorti très bas de l'acte I, à 4,6·10⁸, finit l'acte II au-dessus de 10⁷.

## Rythme mesuré

Avec `node tools/simulate.js <profil> <réaction>`, où la réaction est l'attente du bot avant chaque action. Le profil vaut pour les deux actes ; « vite » joue l'acte I comme le prudent. Les bots prennent les décisions de leur profil dès l'ouverture de l'acte : Rationnement et Honorer pour le prudent et le rapide, Marché et Amnistie pour le pressé ([decisions.md](decisions.md)).

| Joueur | Réaction | Écart entre les deux premiers chiffres | Durée de l'acte II | Coupures et délestages | Pollutions | Casse | Relances du Conseil |
|---|---|---|---|---|---|---|---|
| Prudent : mesures d'abord, aucune coupure | 10 s | 21 min 17 | 21 min 25 | 0 | 0 | 0 | 0 |
| Pressé : la plus grosse part d'abord | 10 s | 12 min 45 | 15 min 30 | 3 | 0 | 5 100 | 0 |
| Vite : prudent, mais démolit vite | 10 s | 12 min 44 | 18 min 30 | 0 | 2 | 800 | 0 |
| Prudent | 30 s | 20 min 10 | 20 min 30 | 0 | 0 | 0 | 0 |
| Prudent | 45 s | 22 min 21 | 21 min 54 | 0 | 0 | 0 | 0 |
| Pressé | 45 s | 13 min 55 | 16 min 30 | 3 | 0 | 5 100 | 0 |
| Vite | 45 s | 13 min 55 | 17 min 15 | 0 | 2 | 800 | 0 |

Mesures faites avec l'acte en parts (voir plus haut), le mur de Capacité (voir plus bas), les décisions des bots, après le réglage du quatrième playtest, et avec le bot corrigé : il lance un chantier dans la même réaction qu'un lot de formation ([decisions.md](decisions.md)). Le Marché fait passer la Casse du pressé de 3 400 à 5 100 personnes, et lui évite les relances du Conseil de l'acte.

À l'ouverture de l'acte III, il reste 1,21·10⁷ au prudent à 10 s, 1,22·10⁷ au pressé et 1,19·10⁷ au rapide : tous ont perdu un seul chiffre dans l'acte, comme le veut le §9. En valeurs fixes, il leur restait 1,5·10⁶, 1,1·10⁶ et 4,2·10⁶ : ils avaient perdu leur troisième chiffre à la fin de l'acte II.

Démolir vite ne fait pas toujours gagner de temps : fermer les gros consommateurs tôt creuse la marge, et le rebond reprend ce que la vitesse avait fait gagner.

## Le mur de Capacité

Proposé pour [#9](https://github.com/DavidGiangiacomo/decroissance/issues/9) et validé le 2026-11-28. En cinq playtests, une seule relance du joueur, alors que le §8 la veut « optimale à court terme dans à peu près toutes les situations ». Elle l'était déjà en partie, mais rien ne le montrait.

- **Le mur.** Les quatre gros chantiers de l'acte, là où la Capacité fait déjà goulot, coûtent 30 % de plus : centrale thermique 650, raffinerie 590, aciérie 910, chimie 780. Le stock passe de 900 à 1 150, pour que l'aciérie reste finançable. L'acte I ne change pas : la Capacité n'y bloque pas, et le même ajout ne change pas sa durée.
- **Le gain se voit (R4).** Sur la carte qui attend : l'attente, et l'attente avec une relance. Sur le bouton : « 1 min 30 · Capacité ×4 · chantiers ×2 ». À la fin d'une relance, le journal dit ce qu'elle a apporté : « Fin de la relance : +1 084 de Capacité, et 6 min 28 s de chantier en plus. »
- **Le plaisir.** Pendant les 90 s, la musique du mode Croissance revient, plus douce et plus lente, et le compteur de Capacité s'allume, avec son débit « ×4 ».
- **Le prix ne change pas** : le plancher double, et ne se montre qu'à l'acte IV. Rationnement et Amnistie restent l'autre façon de passer le mur, sans toucher au plancher.

Mesuré avec un bot qui joue comme le prudent, mais relance quand le chantier qu'il veut ne lui manque que de Capacité, pour plus d'une minute (`node tools/simulate.js relance-mur 10`) :

| Réaction | Acte II du prudent | Acte II de celui qui relance devant le mur | Ses relances | Ce qu'elles ont apporté | Son plancher | Fin : prudent, puis celui qui relance |
|---|---|---|---|---|---|---|
| 10 s | 21 min 25 | 13 min 24 | 2, à 13 min et 15 min 30 | +1 046 et +960 de Capacité, 6 min 28 et 3 min 52 de chantier | 9,6 | 1 h 48, 1 h 38 |
| 30 s | 20 min 30 | 16 min 29 | 1, à 16 min 30 | +1 011 de Capacité, 5 min de chantier | 4,8 | 1 h 59, 1 h 53 |
| 45 s | 21 min 54 | 15 min 51 | 2, à 18 min 36 et 20 min 51 | +653 et +765 de Capacité, 1 min 50 et 3 min de chantier | 9,6 | 2 h 06, 1 h 58 |

- Celui qui relance finit l'acte au moins 4 min avant le prudent, à toutes les réactions : c'est le premier critère de #9. Depuis l'acte en parts, l'écart s'est creusé : la Capacité revient moins vite, et la relance compte davantage. Son prix est visible : un plancher plus haut. Le second critère, de 1 à 5 relances dans les 20 premières minutes, se vérifiera en playtest.
- Le mur coûte de 1 min 30 à 2 min 10 d'acte II au prudent. I1 tient : il perd son deuxième chiffre au plus 22 min 21 après le premier.
- **Écartés.**
  - Lever le plafond du stock pendant la relance : mesuré, cela ne change rien, car le bot dépense sa Capacité dès qu'il peut.
  - Des chantiers 1,5 fois plus chers : le pressé à 45 s passait 27 min 02 sans chiffre perdu. À ×2, le prudent dépassait I1, avec 26 min 28.
  - Toucher aux actes III à V : la Capacité y suit une Empreinte devenue petite, et une relance n'en apporte presque plus.

## Quatrième playtest

Joué en 2 h 02, des cinq actes jusqu'à Clore ([#8](https://github.com/DavidGiangiacomo/decroissance/issues/8)). Le deuxième chiffre y est tombé 31 min 51 après le premier, au-delà d'I1. Deux causes, et deux changements :

- **Le premier chiffre était tombé avant l'arrêt de la croissance**, comme au troisième playtest. La cimenterie, lancée tôt, retirait 120 millions : assez pour passer sous 10⁹ pendant que l'Empreinte montait encore. L'écart avec le deuxième chiffre partait de là.
  - La cimenterie retire maintenant 30 millions, et la centrale à charbon 290 au lieu de 200. Le total de l'acte I ne change pas.
  - Un bot qui reprend l'ordre de ce playtest, à 20 s de réaction, perdait son premier chiffre à 6 min 20, avant l'arrêt à 7 min. Il le perd maintenant à 9 min 25, et l'écart avec le deuxième passe de 22 min 34 à 19 min 29.
  - Les autres bots perdent leur premier chiffre au même moment ou plus tard, plus près des 12 min du §9 : 11 min 15 au lieu de 8 min 20 pour le prudent à 30 s. Le prudent à 45 s tient désormais I1 à l'acte II : 24 min 53 au lieu de 27 min 33.
  - Fermer la centrale au gaz (−200 millions) avant l'arrêt inverserait encore l'ordre. C'est moins probable : son chantier dure 4 min.
- **L'acte II a été joué un chantier à la fois.** Il a duré 10 min de plus que chez le bot qui suit le même ordre, dont 8 min avec un seul chantier, alors qu'un second pouvait tourner sans délester personne. La ligne sous la jauge du réseau le dit maintenant (voir les règles).
  - Raccourcir les chantiers n'aidait pas les joueurs lents : à −20 %, le prudent à 45 s ne gagnait que 1 min 41 ; à −30 %, un bot faisait pire.
  - La ligne ne se mesure pas au simulateur : un prochain playtest dira si elle change la façon de jouer.
- **Écarté** : n'ouvrir les sites lourds de l'acte I qu'une fois le nombre arrêté. C'est efficace, mais il faudrait l'expliquer à l'écran, contre le « sans une ligne d'explication » du §4.

Le Consentement de l'acte III a été réglé au même moment ([acte-3.md](acte-3.md)).

## Cinquième playtest

Joué à partir du raccourci de l'acte II, jusqu'à Poursuivre ([#8](https://github.com/DavidGiangiacomo/decroissance/issues/8)). La ligne a servi.
- **Les neuf lancements de l'acte figuraient dans la ligne** « Sans délester personne… », et cinq fois sur neuf c'était le seul site proposé. Le testeur a mené jusqu'à cinq chantiers de front, contre un seul à la fois au quatrième playtest.
- **Le deuxième chiffre est tombé 17 min 39 après le premier**, contre 31 min 51 au quatrième. Le testeur avait pris Rationnement et Amnistie : 69 % de Capacité en plus.
- **Le prix :** les chantiers menés de front ont fait passer le Consentement de 60 à 27 %. Le testeur l'a vu, et l'a tenu au-dessus du seuil du Conseil.

## Points ouverts

- **Les joueurs très lents tiennent maintenant le plafond d'I1 à l'acte II.** Leur dépassement venait surtout du bot : chaque lot de formation repoussait son chantier suivant d'un temps de réaction. Corrigé, et avec ses décisions, le mur de Capacité et l'acte en parts, il perd son deuxième chiffre après 22 min 21 (prudent), 13 min 55 (pressé) et 13 min 55 (rapide) à 45 s de réaction, contre 24 min 53, 28 min 33 et 30 min 02 avant.
- **L'Empreinte de fin d'acte était très sensible. Résolu** par l'acte en parts ([#31](https://github.com/DavidGiangiacomo/decroissance/issues/31), point 1) : elle va maintenant de 1,19·10⁷ à 1,36·10⁷ selon les bots, pour 1,1·10⁷ au §9, et 6 % d'Empreinte en plus ou en moins à l'ouverture ne changent plus le nombre de chiffres perdus.
- **Un rebond minime subsiste à la fin** : avec la sobriété, il reste 25 MW de marge, soit +0,04 %/min. L'acte III pourra s'en servir ou le fermer.
- **Hors de cet acte** : les décisions Énergie et Dette, qui s'ouvrent avec lui, sont décrites dans [decisions.md](decisions.md). Le Marché change le prix du délestage ; les gens comme goulot, c'est l'acte III ([#15](https://github.com/DavidGiangiacomo/decroissance/issues/15)).
