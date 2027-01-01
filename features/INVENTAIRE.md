# Inventaire des fonctionnalités

Ce que fait le jeu, relevé dans le code (`src/lib/`, `src/App.svelte`, `src/components/`) au commit
`1f2cca3`, et le scénario prévu pour le décrire. Tous les lots sont écrits : les titres ci-dessous sont ceux du relevé, les fichiers `.feature` font foi. Les règles d'écriture sont dans
[README.md](README.md).

- `logique` : la règle vit dans un module de `src/lib/`, nommé entre parenthèses. Exécutée par `npm test`.
- `navigateur` : parcours visible, exécuté à part, étiqueté `@navigateur`.
- `non couvert` : règle dans `src/App.svelte`, sans module à appeler. Elle est listée avec sa
  fonction et sa ligne. On ne refactore pas `App.svelte` pour la couvrir.

Un titre peut devenir un `Plan du Scénario`. Un domaine se compose toujours de
`features/<domaine>/*.feature` et de `features/<domaine>/<domaine>.steps.js`.

## Lots

Chaque lot ne crée que des fichiers dans ses propres dossiers.

| Lot | Dossiers possédés sous `features/` |
|---|---|
| fait | `reliques/`, `sauvegarde/` |
| A. Combat | `combat/`, `zones/` |
| B. Armée | `recrutement/`, `ameliorations/`, `roles/`, `nombres/`, `compagnonnages/` |
| C. Pouvoirs et terrains | `statistiques/`, `competences/`, `biomes/`, `carrefour/`, `voeux/`, `serments/`, `banniere/` |
| D. Prestige | `croisade/`, `arbre/`, `legende/`, `depart/` |
| G. Rythme | `rythme/` |
| E. Objectifs et réglages | `quetes/`, `succes/`, `reglages/` |
| F. Retour et surprises | `conseil/`, `visiteur/`, `absence/` |
| H. Moments joués | `tir/` |
| I. Règles de tour | `regles/` |

`_commun/`, `vocabulaire.json`, `conventions.test.js`, `README.md`, ce fichier et `cucumber.js`
n'appartiennent à aucun lot : un besoin de changement se signale, il ne se fait pas.

## Faits

### reliques
Fichiers : `effets`, `butin`, `forge`, `fusion`, `sacrifice`, `inventaire`, `patine`, `familles`.
Modules : `reliques.js`, `familles.js`, `relique-compare.js`, `patine.js`, `prestige.js` (chances de rareté).
- `logique` Vingt-quatre sortes, six par emplacement, à chances égales au butin, sauf la part que chaque relique portée attire vers sa sorte (`reliques.js`)
- `logique` Une relique du sac se compare à celle portée dans son emplacement (`relique-compare.js`)
- `logique` `navigateur` Le Max forge d'un geste tous les niveaux que l'or et le palier permettent, et s'arrête quand l'effet ne monte plus (`forgeReliqueMax`, `reliques.js`)
- `logique` `navigateur` Les Oiseleurs retiennent les oiseaux plus longtemps, puis les rappellent plus tôt (`visiteur.js`)
- `logique` `navigateur` La Meute ajoute des cibles dorées au Pas de tir, puis agrandit toutes les cibles (`tir.js`)
- `logique` Deux puis quatre reliques portées d'une famille l'éveillent ; un Serment l'endort, un emplacement fermé ne compte pas (`familles.js`)
- `logique` Une relique qui endort une famille n'est plus proposée à équiper, et la ligne du sac dit ce que le choix réveille (`familles.js`, `upgradeSlots`)
- `logique` `navigateur` Les Tambours font attendre la cadence, puis la font monter deux fois plus vite ; baguettes sous l'anneau, puis second cercle (`rythme.js`)
- `logique` `navigateur` Les Pourfendeurs laissent plus de temps pour parer, puis élargissent la faille ; annonce bordée d'éclairs, puis éclair sur le boss (`boss.js`)
- `navigateur` Sous le Vœu de Silence, les Pourfendeurs disent qu'il n'y a pas d'annonce
- `navigateur` La pastille déplie les pièces de la famille, le sol de l'armée s'allume au palier, et le bandeau attend la fermeture du sac
- `navigateur` Il faut toucher deux fois pour ranger une relique forgée
- `navigateur` Le sac a son écran, l'écran principal garde les reliques portées et leur forge
- `navigateur` Le bouton du sac invite pour une relique meilleure que la portée ou un emplacement vide, jamais pour un doublon moins bon, et ouvrir le sac ne l'acquitte pas (`upgradeSlots`, `relique-compare.js`)
- `navigateur` Le titre du sac et son bouton comptent les places en sortes
- `logique` `navigateur` Les filtres d'emplacement, de rareté et « Mieux » se combinent, ne sont pas retenus, et « Tout voir » les retire (`filterSections`, `relique-compare.js`)
- `navigateur` Une fusion sans geste se lit dans la transition de zone, le sac, le résumé de chargement ou au retour sur l'onglet (`rangement.js`)
- `logique` Le rang mythique ne tombe jamais au butin, se range avant la légendaire et ne fond ni seul ni sac plein (`reliques.js`)
- `logique` À bonus égal, la mythique se range avant la légendaire (`rankCandidates`)
- `navigateur` Trois légendaires proposent la fusion, au bouton du sac et en carte ; deux non, ni une mythique déjà possédée, ni après un sacrifice (`fusionsMythiques`)
- `navigateur` Un toucher fond les trois et joue la scène, un double toucher n'en consomme pas six, un rechargement ne perd rien
- `navigateur` La mythique prend le niveau et la place de la légendaire portée de sa sorte ; sinon elle attend au sac, et la carte dit quand une copie forgée y passe (`forgerMythique`)
- `navigateur` Le panneau dit la règle d'une mythique portée, et pourquoi elle dort (tour sans sa règle, tout Serment)
- `navigateur` Une seule fusion par scène : la scène prend les touchers et une seconde fusion attend sa fin
- `navigateur` Le filtre « Mythique » garde les fusions proposées

Non couvert : règle dans App.svelte
- La fonte quand le sac dépasse la capacité agrandie par l'Arbre (`addToInventory`).
- Les nœuds de l'Arbre qui font mieux payer une relique fondue (`addToInventory`, 410).
- Éclat de forge et message « Palier n ouvert ! » (`triggerForgeFx`, 460 ; `forgeSlot`, 507).

### sauvegarde
Fichiers : `sauvegarde`, `anciennes-versions`, `code`, `parties`, `secours`.
Modules : `save.js`, `rescue.js`, `resume.js`, `tree.js` (remboursements).

- `logique` Effacer une partie laisse les autres ; `navigateur` effacer la partie en cours la fait repartir de zéro
- `logique` Un code retouché à la main est refusé

Non couvert : règle dans App.svelte
- Sauvegarde automatique toutes les 10 s (`onMount`, 2631 ; constante, 146). La sauvegarde à la
  fermeture est couverte par un scénario navigateur.
- « Copié » et le refus du presse-papier (`copyExport`, 1448).
- Une relique ou un nœud disparu du catalogue est ignoré (`hydrate`, 2561).

## Lot A. Combat

### combat
Modules : `combat.js`, `wear.js`, `army.js`, `frappe.js` (dégâts du clic seulement).
- `logique` Une troupe forte contre un type d'ennemi frappe ×1,5, une faible ×0,7 (`combat.js`)
- `logique` Tableau des forces et faiblesses des cinq troupes contre les cinq types (`combat.js`)
- `logique` L'armure retire sa part des dégâts, 80 % au plus (`combat.js`)
- `logique` La perce d'armure réduit l'armure sans passer sous zéro (`combat.js`)
- `logique` Un critique multiplie les dégâts (×3 sans bonus) et ignore l'armure (`combat.js`)
- `logique` Au-delà de 100 points de critique, le surplus passe en puissance (`combat.js`)
- `logique` Une armée frappe toujours au moins 1 dégât (`combat.js`)
- `logique` L'ennemi change d'allure aux trois quarts, à la moitié et au quart de sa vie (`wear.js`)
- `logique` Le nombre de figurines suit la taille de la troupe, cinq au plus (`army.js`)
- `logique` Une bannière apparaît à chaque palier de troupe (`army.js`)
- `navigateur` Cliquer sur l'ennemi le blesse, même sans armée
- `navigateur` Une armée fait baisser les points de vie toute seule, puis l'ennemi suivant arrive

Non couvert : règle dans App.svelte
- Ordre d'arrivée des ennemis d'une zone (`spawnNextEnemy`, 1020).
- Vie et or d'un ennemi selon la zone, la voie et la Croisade (`scaledEnemy`, 1006 ; `recompense`, 1878).
- Un battement dure 800 ms (constante, 140 ; `applyOneTick`, 2210).

### zones
Modules : `content.js`, `boss.js`. Sondes voisines : `vague.mjs`, `critique.mjs`, `decors.mjs`.
- `logique` Les cinq zones, leur nombre de vagues et leur boss (`content.js`)
- `logique` L'or et l'armure de chaque boss (`content.js`)
- `logique` Après la cinquième zone, le voyage recommence plus fort : Forêt Sombre II (`content.js`)
- `logique` Chaque tour multiplie la vie des ennemis par 3 125 (`content.js`)
- `logique` Les chiffres romains des zones profondes (`content.js`)
- `logique` Un boss annonce une attaque aux trois quarts, à la moitié et au quart de sa vie (`boss.js`)
- `logique` À chaque annonce sa parade : Carapace et Percée, Fureur et Cri de Guerre, Voile et Potion de Rage, Rapine et Ferveur (`boss.js`)
- `logique` Une annonce non parée affaiblit l'armée jusqu'à la fin du boss (`boss.js`)
- `logique` Un boss n'annonce que ce que le joueur sait parer (`boss.js`)
- `logique` Une zone donnée produit toujours les mêmes annonces (`boss.js`)
- `navigateur` Battre le boss ouvre la zone suivante et donne une relique
- `navigateur` Parer une annonce ouvre une faille

Non couvert : règle dans App.svelte
- La faille multiplie les dégâts par 1,6 pendant 6 coups (`castActive`, 1259 ; `applyOneTick`, 2210).
- Bannière « PROFONDEUR » à chaque nouveau tour (`triggerDepthMilestone`, 1135).
- Enchaînement des zones et durée de la transition (`startZoneTransition`, 1153).

### horde
Module : `horde.js`. Sonde voisine : `horde.mjs`.
- `logique` La Horde se forme après la première Légende, quand un coup atteint la vie maximale, à partir de deux vagues restantes (`horde.js`)
- `logique` Sa vie et son or sont ceux des vagues réunies, chaque vague garde son tirage d'ennemi d'or (`horde.js`)
- `logique` Elle survit à la sauvegarde (`horde.js`, `save.js`)
- `navigateur` La meute, le badge, la barre commune, le boss seul ensuite, le rattrapage et le sablier (`scripts/verif/horde.mjs`)

## Lot B. Armée

### recrutement
Modules : `economy.js`, `content.js`, `ralliement.js`.
- `logique` Les cinq troupes, leur prix de départ et leurs dégâts (`content.js`)
- `logique` Chaque recrue coûte 15 % de plus que la précédente (`economy.js`)
- `logique` Acheter par 1, par 10 ou au maximum (`economy.js`)
- `logique` Par 10, rien n'est acheté si l'or manque pour les dix (`economy.js`)
- `logique` Au maximum, tout l'or possible y passe (`economy.js`)
- `logique` Le recrutement automatique prend la troupe la plus rentable (`economy.js`)
- `navigateur` Au téléphone, la première recrue se prend sans défiler, l'appel part après trois recrues
- `logique` Le recrutement automatique ne prend rien sans or suffisant (`economy.js`)
- `navigateur` Recruter un paysan dépense l'or et fait grandir l'armée
- `navigateur` Une troupe verrouillée dit comment l'obtenir
- `logique` L'Héritage rallie dix paysans au départ, vingt soldats en zone 2, vingt chevaliers en zone 4, puis
  trente paysans par boss vaincu (`ralliement.js`)
- `logique` En Avant-garde, les soldats et les chevaliers des zones sautées sont déjà là (`ralliement.js`)
- `navigateur` Le premier boss vaincu fait arriver les soldats et les paysans libérés

Non couvert : règle dans App.svelte
- Déblocage des troupes par zone ou par nœud de l'Arbre (`isTroopUnlocked`, 955).
- Dix recrues automatiques au plus par battement (`autoRecruit`, 2088 ; quantité dans `economy.js`).

### ameliorations
Modules : `upgrades.js`, `frappe.js`. Sonde : `ameliorer.mjs`.
- `logique` Une troupe double sa force à 25, 100 et 400 recrues (`upgrades.js`)
- `logique` Une seule amélioration par troupe, douze niveaux : prix et force (`upgrades.js`)
- `logique` Les niveaux 4, 8 et 12 changent le rôle de la troupe (`upgrades.js`)
- `logique` Une amélioration trop chère ou au maximum est refusée (`upgrades.js`)
- `logique` Une ancienne partie garde la force qu'elle a payée (`upgrades.js`)
- `logique` Aiguiser la Frappe : prix et dégâts des six niveaux (`frappe.js`)
- `logique` Le Max achète d'un coup tous les niveaux que l'or permet, troupe ou Frappe (`upgrades.js`, `frappe.js`)
- `navigateur` Le Max entraîne une troupe de plusieurs niveaux d'un seul geste
- `navigateur` Le Max jusqu'au bout ne joue que la dernière évolution
- `navigateur` Entraîner une troupe depuis Améliorer les troupes
- `navigateur` Au quatrième niveau, le rôle évolue sous les yeux du joueur
- `navigateur` Aiguiser la Frappe jusqu'à « Affûtée à fond »

Non couvert : règle dans App.svelte
- Les améliorations payées en or partent avec la Croisade (`doPrestige`, 1597).

### roles
Modules : `roles.js`, `techniques.js`, `composition.js`. Sondes voisines : `armee.mjs`, `ameliorer.mjs`.
- `logique` Les cinq rôles et ce qu'ils apportent (`roles.js`)
- `logique` Chaque rôle a un plafond (`roles.js`)
- `logique` Les trois rangs de chaque rôle, leur nom et leur technique (`roles.js`)
- `logique` La troupe change d'apparence une seule fois, au dernier rang (`content.js`)
- `logique` Ce que chaque technique fait au combat (`techniques.js`)
- `logique` Combien de recrues manquent avant le prochain gain (`roles.js`)
- `logique` La composition se compare à la même armée sans rôles (`composition.js`)
- `logique` Le conseil de recrutement désigne le prochain gain visible (`composition.js`)
- `logique` Aucun conseil quand plus rien n'apporte de gain visible (`composition.js`)
- `navigateur` Le panneau montre le multiplicateur de composition et la prochaine recrue utile

Non couvert : règle dans App.svelte
- Le conseil tient compte des bonus en cours (`compoAdvice`, 884).

### compagnonnages
Modules : `compagnonnages.js`. Sonde : `compagnons.mjs`.
- `logique` Les six paires et leur prix (`compagnonnages.js`)
- `logique` Ouvert à dix recrues de chaque troupe (`compagnonnages.js`)
- `logique` Scellé une seule fois, jamais à crédit (`compagnonnages.js`)
- `logique` La troupe ancienne gagne beaucoup, la récente un peu, le reste de l'armée rien (`compagnonnages.js`)
- `logique` Le lien reste dans la sauvegarde (`save.js`)
- `navigateur` Sceller la Milice depuis la Caserne fait flotter son fanion, encore là après relance ; avant l'achat le gain se lit comme une promesse

Non couvert : règle dans App.svelte
- Les liens partent avec la Croisade et la Légende (`doPrestige`, `doLegende`), vérifié par la sonde pour la Croisade seule.

### nombres
Module : `format.js`.
- `logique` Les milliers sont séparés par une espace (`format.js`)
- `logique` À partir du million, les grands nombres s'abrègent (`format.js`)
- `logique` Au-delà des abréviations, le nombre s'écrit avec un exposant court, « 4,7 e31 » (`format.js`)
- `logique` Un petit multiplicateur garde une décimale, un grand aucune (`format.js`)

## Lot C. Pouvoirs et terrains

### statistiques
Modules : `factors.js`. Fichiers : `detail`, `ecran`. Ajouté avec l'écran des statistiques.
- `logique` Chaque bonus actif multiplie le total, un bonus inactif n'est pas listé (`factors.js`)
- `logique` L'armure de l'ennemi a sa propre ligne (`factors.js`)
- `navigateur` Les dégâts annoncés sont ceux du champ de bataille, Échap ferme l'écran
- `navigateur` Sans troupe, l'écran dit de recruter

Non couvert en scénario : sources nommées, temps restants et mise en page, tenus par
`scripts/verif/stats.mjs`.

### competences
Module : `actives.js`.
- `logique` Les cinq compétences : effet, durée et recharge (`actives.js`)
- `logique` À quelle zone chaque compétence s'ouvre (`actives.js`)
- `logique` Châtiment demande Foudre du Ciel (`actives.js`)
- `logique` Deux compétences lancées ensemble cumulent leurs effets (`actives.js`)
- `logique` La recharge ne descend jamais sous une seconde (`actives.js`)
- `logique` Cor de Guerre n'allonge que le Cri de Guerre (`actives.js`)
- `navigateur` Au téléphone, chaque compétence écrit son effet, compte son temps d'effet puis sa recharge en secondes
- `navigateur` Lancer le Cri de Guerre l'active, puis il se recharge

Non couvert : règle dans App.svelte
- Châtiment vaut 15 coups d'armée (`castActive`, 1259 ; `armyHit`, 1816).
- Les compétences repartent à neuf en Croisade (`resetActives`, 1244).

### biomes
Module : `biomes.js`.
- `logique` Les cinq biomes à record et la zone qui les ouvre (`biomes.js`)
- `logique` `@navigateur` Les Cieux en guerre : achat, ouverture, règle du Jugement (`biomes.js`, `boss.js`)
- `logique` Ce que chaque biome change aux ennemis et au butin (`biomes.js`)
- `logique` Profusion, Disette, Bain de Sang et Vacuité : la règle de chaque biome (`biomes.js`)
- `logique` Le prochain biome à ouvrir et sa zone (`biomes.js`)
- `logique` Un biome encore fermé ramène aux Terres de Croisade (`biomes.js`)
- `navigateur` Choisir les Terres Maudites avant de repartir

Non couvert : règle dans App.svelte
- Un biome compte pour les succès au premier boss battu (`applyOneTick`, 2210).

### carrefour
Module : `route.js`. Sonde voisine : `route.mjs`.
- `logique` Un carrefour propose toujours la voie directe et deux autres (`route.js`)
- `logique` À partir des tours à règle, le col étroit prend la place d'un des deux paris (`voiesPour`)
- `logique` Le même carrefour propose toujours les mêmes voies (`route.js`)
- `logique` Ce que chaque voie donne et ce qu'elle coûte (`route.js`)
- `logique` Une voie inconnue ramène à la voie directe (`route.js`)
- `navigateur` Après un boss, choisir une voie change la zone suivante
- `navigateur` Une barre montre le temps du choix, et la route prise par défaut est annoncée

Non couvert : règle dans App.svelte
- Sans choix, la voie directe est prise au bout de 12 s (`CARREFOUR_MS`, `startZoneTransition`).

### voeux
Module : `voeux.js`.
- `logique` Les trois Vœux et leur renoncement (`voeux.js`)
- `logique` Chaque Vœu rapporte moitié plus de Gloire (`voeux.js`)
- `logique` Un Vœu s'ouvre avec la clé de voûte de sa branche (`voeux.js`)
- `logique` La branche Croisade n'a pas de Vœu (`voeux.js`)
- `logique` Un Vœu non ouvert est ignoré (`voeux.js`)
- `navigateur` Partir avec le Vœu de Silence coupe les compétences
- `navigateur` Le Vœu en cours est nommé près de la zone, et le Vœu de Fer dit quels emplacements il ferme
- `navigateur` Sous le Vœu de Silence, les boutons sont grisés et écrivent « muet »

Non couvert : règle dans App.svelte
- Sous Silence, les boss n'annoncent rien (`muet`, 857).
- Sous Fer, seul le premier emplacement de relique compte (`usableSlots`, 543).

### serments
Fichiers : `regles`, `sceaux`, `parcours`.
Modules : `serments.js`, `tree.js`, `save.js`. Sonde voisine : `scripts/verif/serments.mjs`.
- `logique` Chaque Serment dit sa règle (`serments.js`)
- `logique` Sous le Pèlerin, l'Arbre ne donne plus de bonus mais garde ses déblocages (`serments.js`)
- `logique` Un seul Serment endort les reliques, un seul change le prix des recrues (`serments.js`)
- `logique` Il faut l'Arbre complet pour jurer (`serments.js`)
- `logique` Le Grand Coffre ne fait pas partie de ce qu'il faut pour jurer (`serments.js`)
- `logique` Le Sceau, ses niveaux et ses étoiles selon la zone vaincue (`serments.js`)
- `logique` La zone jurée améliore toujours le Sceau (`serments.js`)
- `logique` Un Serment manqué garde le record, un Serment tenu le porte plus loin (`serments.js`)
- `logique` Une ancienne partie se charge sans Serment ni Sceau (`save.js`)
- `navigateur` Jurer un Serment et voir sa cible pendant la partie
- `navigateur` Vaincre la zone visée plante une bannière sur l'armée
- `navigateur` Entrer dans la Légende garde les Sceaux et met fin au Serment

Non couvert : règle dans App.svelte
- Un Serment part de la zone 1, dans les Terres de Croisade (`doPrestige`).
- « Serment manqué » au départ suivant (`annoncerSerment`), vu par la sonde.
- Un Sceau gagné pendant le rattrapage est annoncé sans la scène du boss (`tick`).

### banniere
Fichiers : `banniere`, `garde`, `envol`.
Modules : `banniere.js`, `serments.js`, `save.js`. Sondes voisines : `serments.mjs`, `visiteur.mjs`.
- `logique` La bannière active porte le meilleur Sceau (`banniere.js`)
- `navigateur` Autant d'étendards que de Sceaux, un seul bouton à la même place, aucun sans Sceau
- `navigateur` La toucher fait sauter l'armée, sous Serment aussi, au clavier aussi
- `navigateur` Sans armée, dix touchers ne rapportent rien
- `navigateur` Avec les animations réduites, elle luit sans que l'armée saute
- `logique` Chaque Sceau apprend son oiseau, jamais la colombe, l'oie ni le héron (`banniere.js`)
- `navigateur` L'oiseau appris se pose sur la bannière libre et agit quand on le relâche
- `navigateur` Bannière occupée ou Serment en cours, il agit tout de suite
- `navigateur` Le corbeau reste perché tant que toutes les compétences sont prêtes
- `navigateur` Il survit au rechargement, pas à la Croisade ni à la Légende
- `navigateur` L'écran des Serments dit quel oiseau apprend chaque Sceau
- `navigateur` En bois, l'oiseau s'envole au boss suivant, sans rien dire après une absence
- `navigateur` En or, son départ se fête, une gerbe de plus par étoile, rien avec les animations réduites
- Sonde `serments.mjs` : 44 px, atteignable au centre et aux bords à 375, 768, 1100 et 1280 px, distincte de la Frappe

## Lot D. Prestige

### croisade
Module : `prestige.js`. Sondes voisines : `jeu.mjs`, `fin.mjs`.
- `logique` La Croisade s'ouvre après cinq zones vaincues (`avant-garde.js`)
- `logique` La Gloire gagnée selon les vagues et la profondeur (`prestige.js`)
- `logique` Aucune Gloire avant la cinquième zone (`prestige.js`)
- `logique` La profondeur compte plus que la durée (`prestige.js`)
- `navigateur` L'écran de Croisade dit ce qu'on perd et ce qu'on garde
- Sonde `depart.mjs` : « Partir en Croisade » est à l'écran dès l'ouverture, les options sont repliées
- `navigateur` Partir en Croisade ramène en zone 1 avec la Gloire promise et les reliques

Non couvert : règle dans App.svelte
- Ce qui est remis à zéro (`doPrestige`, 1597).
- Cumul des bonus de Gloire (`pendingGloire`, 1315).

### arbre
Modules : `tree.js`, `wonders.js`, `tree-view.js` (révélation, étoile et branches du téléphone, vues au
navigateur). Sonde : `arbre.mjs`.
- `logique` Un nœud s'achète si le précédent est acquis et la Gloire suffisante (`tree.js`)
- `logique` Le prix des dix profondeurs (`tree.js`)
- `logique` Quatre branches, chacune partagée en deux voies (`tree.js`)
- `logique` Ce que coûte le chemin jusqu'à un nœud verrouillé (`tree.js`)
- `logique` Les nœuds communs et ce qu'ils débloquent (`tree.js`)
- `navigateur` Un nœud trop cher dit la Gloire qui manque
- `logique` Tout acquérir prend les moins chers d'abord et ne dépasse pas la Gloire (`tree.js`)
- `logique` Tout acquérir ouvre les nœuds rendus accessibles en chemin (`tree.js`)
- `logique` Un Écho demande une branche complète (`tree.js`)
- `logique` Le Max d'un Écho prend d'un geste tous les niveaux que la Gloire paie, sur une branche complète (`tree.js`)
- `navigateur` Le bouton « ⏫ Max » monte un Écho de plusieurs niveaux, dès que deux sont à portée (`ArbreModal`)
- `logique` Le prix d'un Écho monte de moitié à chaque fois (`tree.js`)
- `logique` Réductions de prix et de recharge ont un plancher à 25 % (`tree.js`)
- `logique` Halo, Acharnement, Embrasement et Étendards plantés majorent les dégâts selon ce qu'on porte,
  l'ennemi qui tient, les compétences actives et les zones vaincues (`wonders.js`)
- `logique` Le Fauchage reporte l'excédent, sans dépasser le quart des PV suivants (`wonders.js`)
- `logique` L'Éveil retire des PV au boss par relique portée (`wonders.js`)
- `logique` Un ennemi sur vingt est en or, et le Filon en amène un second (`wonders.js`)
- `logique` La Fanfare ne salue que les longs combats de boss (`wonders.js`)
- `logique` L'Exploit paie chaque boss vaincu en Gloire (`wonders.js`)
- `navigateur` Acquérir un nœud depuis l'Arbre dépense la Gloire
- `navigateur` Tout acquérir en un geste
- `navigateur` Un nœud lointain reste un mystère jusqu'à son voisin
- `navigateur` Au téléphone, l'Arbre s'ouvre sur la branche du prochain nœud, l'achat allume sa ligne
- `navigateur` Au téléphone, on passe d'une branche à l'autre
- `navigateur` Un point sur le bouton de l'Arbre dit qu'un nœud est à portée
- `navigateur` Sous le Serment du Pèlerin, l'Arbre dit qu'il dort
- `logique` Le Grand Coffre porte le sac à 90 places avec ou sans Sacoches, et demande l'Intendant (`tree.js`)
- `navigateur` L'Arbre acheté, le sac affiche 90 places
- `logique` Le code d'export garde le Grand Coffre ; une sauvegarde d'avant reprend telle quelle (`save.js`)

Non couvert : règle dans App.svelte
- Achat et son (`buyTreeNode`, 1745 ; `buyAllTreeNodes`, 1737 ; `buyBranchEcho`, 1729).

### legende
Fichiers : `legende`, `ecran`, `troupes`.
Modules : `legende.js`, `legende-troupes.js`. Sonde voisine : `legende-troupes.mjs`.
- `logique` La Légende s'ouvre à la zone 10 (`legende.js`)
- `logique` Les points de Légende selon la zone atteinte (`legende.js`)
- `logique` Les quatre voies du Panthéon et leur bonus par niveau (`legende.js`)
- `logique` Un niveau de Panthéon coûte toujours un point (`legende.js`)
- `logique` Sans point, le Panthéon refuse (`legende.js`)
- `logique` Le Sacre coûte 1 000 points une fois et porte chaque niveau de ×1,2 à ×1,3 (`legende.js`)
- `navigateur` Entrer dans la Légende vide l'Arbre et donne les points promis
- `logique` Le Panthéon prend dix, cent ou tous les points d'un coup, et refuse quand il en manque (`legende.js`)
- `logique` Redistribuer rend chaque point placé (`legende.js`)
- `navigateur` L'écran range la Légende en trois onglets et s'ouvre sur l'utile
- `navigateur` Les points se redistribuent une seule fois par Légende
- `logique` Une troupe de Légende coûte 100 points et ouvre le treizième entraînement à elle seule (`legende-troupes.js`, `upgrades.js`)
- `logique` La Jacquerie, la Grande Charge, la Pluie de lances, le Géant et le Jugement : quand chacun agit (`legende-troupes.js`)
- `navigateur` Chaque pouvoir se voit en jeu, et dort sous la quatrième étoile
- `navigateur` La quatrième étoile se gagne en or, grisée tant que la troupe n'est pas débloquée
- `navigateur` Le déblocage survit à la Croisade et à la Légende, et la redistribution ne le rembourse pas

Non couvert : règle dans App.svelte
- Ce qui est remis à zéro (`doLegende`, 1536).

### depart
Modules : `depart.js`, `avant-garde.js`, `depart-choisi.js`. Sondes voisines : `depart.mjs`, `avantgarde.mjs`, `depart-choisi.mjs`.
- `logique` Le héraut sonne quand l'ennemi demande plus de cinq minutes (`depart.js`)
- `logique` Le héraut se tait seulement sous deux minutes et demie (`depart.js`)
- `logique` Le héraut se tait si la Croisade n'achète rien de nouveau (`depart.js`)
- `logique` Le héraut annonce la Légende quand la Croisade ne sert plus (`depart.js`)
- `logique` La chaîne entière des nœuds que la prochaine Croisade permettra d'acheter (`depart.js`)
- `logique` La zone de départ de l'Avant-garde selon le record (`avant-garde.js`)
- `navigateur` En arrivant, le héraut crie « Pars en Croisade ! »
- `logique` L'or des zones sautées est versé au départ (`avant-garde.js`)
- `logique` Parti en Avant-garde, il faut encore cinq zones pour repartir (`avant-garde.js`)
- `navigateur` Partir en Avant-garde commence à la zone annoncée
- `navigateur` Le héraut apparaît quand l'armée cale
- `logique` Le départ choisi coûte 100 points une fois et s'arrête cinq zones sous le record (`depart-choisi.js`)
- `logique` Le départ choisi ouvre les troupes des zones sautées, qui ne comptent qu'après cinq boss (`depart-choisi.js`)
- `navigateur` Acheter le départ choisi, puis choisir sa zone en entrant dans la Légende ou à la Croisade
- `navigateur` Sous un Serment le départ choisi attend ; parti trop loin, la Croisade de retour ne compte pas
- `logique` Le Dragon coûte 100 points une fois ; il éclot au 3e boss avalé, change de forme au 10e et au 25e, s'arrête au 60e (`dragon.js`)
- `logique` Il frappe d'une part des dégâts de l'armée qui monte avec les boss avalés et les paliers d'écailles (`dragon.js`)
- `logique` Il avale des reliques du sac (jamais une mythique) pour des écailles ; un œuf n'avale rien (`dragon.js`)
- `logique` Toutes les dix frappes de l'armée il crache, et l'ennemi brûle cinq temps sans cumul (`dragon.js`)
- `logique` Chaque boss avalé, œuf compris, multiplie les dégâts de toute l'armée au taux du Panthéon, plafonné à 60 (`dragon.js`)
- `logique` Une des cinq troupes débloquées chevauche le Dragon éclos et change le souffle : or (Paysan), brûlure plus longue (Soldat), armure ignorée (Chevalier), critique (Champion), recharges avancées (Paladin) (`rider.js`)
- `navigateur` Choisir le cavalier à la Caserne, le voir sur le dos du Dragon, le retrouver au rechargement, et voir chaque effet (`scripts/verif/dragon.mjs`)
- `navigateur` Le multiplicateur s'applique en jeu et au rattrapage, et se lit aux Statistiques, à la Caserne et à l'avalement (`scripts/verif/dragon.mjs`)
- `navigateur` Débloquer le Dragon, voir l'œuf, puis le dragonnet après trois boss
- `navigateur` Le Dragon ne recouvre rien et ne déplace rien, de 375 à 1280 px (`scripts/verif/dragon.mjs`)

Non couvert : règle dans App.svelte
- L'Avant-garde n'existe qu'aux Terres de Croisade (`avantGardeZone`, 1302).

## Lot E. Objectifs et réglages

### quetes
Module : `quests.js`. Sonde voisine : `quetes.mjs`.
- `logique` Trois quêtes au plus sont proposées (`quests.js`)
- `logique` Les quêtes les plus avancées passent devant (`quests.js`)
- `logique` Une seule quête par famille, la prochaine à atteindre (`quests.js`)
- `logique` Une seule quête qui avance toute seule (`quests.js`)
- `logique` Une quête accomplie laisse place à la suivante (`quests.js`)
- `navigateur` Le bandeau de quêtes ouvre l'écran des succès
- `navigateur` Au téléphone, chaque quête écrit sa cible

### succes
Module : `achievements.js`.
- `logique` Les quatre raretés et leur bonus (`achievements.js`)
- `logique` Un succès s'obtient au palier exact, pas avant (`achievements.js`)
- `logique` Chaque famille et ses paliers (`achievements.js`)
- `logique` Les succès uniques et leur condition (`achievements.js`)
- `logique` Les succès des nouveautés et ce qu'ils comptent (`achievements.js`, `exploits.js`)
- `logique` Les bonus de succès se multiplient (`achievements.js`)
- `logique` Un succès déjà obtenu n'est pas redonné (`achievements.js`)
- `logique` L'avancement vers un palier (`achievements.js`)
- `navigateur` Atteindre dix paysans annonce le succès et met le compteur à jour
- `navigateur` Un succès gagné en jouant compte sans recharger le jeu
- `logique` La fenêtre range les succès par famille, avec le prochain palier (`achievement-board.test.js`)

Non couvert : règle dans App.svelte
- Pas de rafale d'annonces à l'ouverture d'une partie avancée (`announceAchievements`).
- Le geste qui inscrit chaque exploit (`marquer`), vérifié en partie par la sonde `succes.mjs`.

### reglages
Module : `audio.js`. Sonde voisine : `son.mjs`.
- `logique` Le volume reste entre muet et maximum, moitié par défaut (`audio.js`)
- `logique` Son coupé ou volume à zéro : aucun effet sonore (`audio.js`)
- `logique` Un effet sans fichier son est joué par le synthétiseur (`audio.js`)
- `navigateur` Couper le son reste mémorisé après un rechargement
- `navigateur` Le réglage sonore vaut pour toutes les parties de l'appareil
- `navigateur` Échap referme la fenêtre des réglages

Non couvert : règle dans App.svelte
- Application du réglage au lecteur (`reglerSon`, 287).

## Lot F. Retour et surprises

### conseil
Module : `conseil.js`.
- `logique` Combien de cartes attendent selon la durée d'absence (`conseil.js`)
- `logique` Trois cartes au plus (`conseil.js`)
- `logique` Une carte s'efface après 24 heures (`conseil.js`)
- `logique` Les trois cartes et leurs deux choix (`conseil.js`)
- `logique` Ce que rapporte chaque choix (`conseil.js`)
- `navigateur` Revenir après deux heures ouvre le Conseil, et un choix fait disparaître la carte
- `navigateur` « Plus tard » garde les cartes dans l'en-tête
- `navigateur` Le gain d'une carte est montré avant de passer à la suite

Non couvert : règle dans App.svelte
- Versement du gain (`choisirConseil`, 822).

### visiteur
Module : `visiteur.js`. Sonde voisine : `visiteur.mjs`, qui montre comment forcer un visiteur.
- `logique` Un visiteur passe toutes les quatre à huit minutes (`visiteur.js`)
- `logique` L'oie passe plus souvent que le corbeau, et lui plus que le héron (`visiteur.js`)
- `logique` L'oie rapporte deux minutes de revenus (`visiteur.js`)
- `logique` Sans armée capable de tuer, l'oie rapporte cinq victimes (`visiteur.js`)
- `logique` Le corbeau rend les compétences prêtes (`visiteur.js`)
- `navigateur` Attraper l'oie rapporte de l'or
- `navigateur` Attraper le héron donne une relique, nommée dans un bandeau
- `logique` Chaque élan multiplie l'or ou l'armée, un temps donné (`elan.js`)
- `logique` Un élan se multiplie avec la compétence de même nature (`elan.js`)
- `logique` Le premier visiteur d'une partie neuve arrive à 90 s (`visiteur.js`)
- `logique` Chaque colombe de l'envolée paie plus et reste moins (`visiteur.js`)
- `navigateur` Attraper l'aigle affiche l'élan puis il s'éteint
- `navigateur` Une colombe attrapée en appelle une autre, une colombe manquée arrête tout

Non couvert : règle dans App.svelte
- Le premier visiteur d'une partie neuve est l'aigle si une armée est là (`avancerVisiteur`).
- La Frappe ne profite pas de l'élan (`presages.mjs` le vérifie).
- Une Croisade ou une Légende éteint l'élan (`doPrestige`, `doLegende`).
- Un visiteur reste 12 s, jamais pendant une fenêtre ouverte (`avancerVisiteur`, 1931).
- Pas de corbeau sous Silence, pas de héron sans relique à gagner, pas d'aigle sans armée (`avancerVisiteur`, 1931).

### absence
Module : `absence.js` (le résumé) ; le rattrapage vit dans `App.svelte`. La règle visible est qu'un onglet
endormi rattrape son retard, alors qu'un jeu fermé ne produit rien.
- `navigateur` Un sommeil de moins d'une minute rattrape l'or et l'annonce en un seul message
- `navigateur` Après une minute d'absence, un résumé attend le joueur
- `navigateur` Un onglet resté en arrière-plan résume aussi au retour
- `logique` Le seuil d'une minute et la phrase du résumé (`absence.test.js`)
- `navigateur` Un jeu fermé ne rapporte pas d'or

Non couvert : règle dans App.svelte
- Nombre de battements rattrapés et message unique (`tick`, 2480).

## Lot G. Rythme

### rythme
Modules : `rythme.js`, `frappe.js`. Sonde voisine : `rythme.mjs`.
- `logique` Un clic est parfait, en rythme ou raté selon sa distance au battement (`rythme.js`)
- `logique` La cadence monte d'un point en rythme, de deux sur un parfait (`rythme.js`)
- `logique` Les boss des zones 3, 8 et 13 ouvrent les crans et relèvent le plafond de cadence (`rythme.js`)
- `logique` Un raté ou un silence fait redescendre la cadence sans la vider (`rythme.js`)
- `logique` Un rattrapage ne donne aucune cadence (`rythme.js`)
- `logique` Le coup en rythme suit la force de l'armée (`rythme.js`)
- `logique` Marteler vaut moins que tenir le rythme (`rythme.js`)
- `logique` L'armée charge tous les quatre coups, l'onde part tous les huit (`rythme.js`)
- `navigateur` Tenir le rythme remplit l'anneau, le silence le vide
- `navigateur` La barre d'espace frappe, la garder enfoncée ne tient pas le rythme
- `navigateur` La Caserne montre les crans ouverts et ceux à gagner

Non couvert : règle dans App.svelte
- Un clic pendant l'arrivée d'un ennemi est gardé et porté sur le suivant (`frapper`).
- Sans armée, ni charge ni onde (`porterFrappe`).

## Lot H. Moments joués

### tir
Fichiers : `regles`, `parcours`. Modules : `tir.js`, `save.js`. Sonde : `scripts/verif/tir.mjs`.
- `logique` Le Pas de tir s'ouvre au boss de la zone 2 et le reste (`tirDebloque`)
- `logique` Centre, anneau, bord, cible dorée et série décident des points (`decocher`)
- `logique` Le score décide du multiplicateur et des étoiles, zéro ne coûte rien (`multDuScore`, `tirGagne`)
- `logique` Volée de 30 s, recharge de 2 min, temps d'absence (`tirSuivant`, `tirRecharge`, `tirRepris`)
- `navigateur` Bouton, manche, volée, pause, relance du jeu, annonce de boss

Non couvert : règle dans App.svelte
- La volée ni ne s'applique ni ne s'use tant que l'écran de tir est ouvert (`applyOneTick`).
- L'entrée dans une nouvelle zone rend la main (`startZoneTransition`), vérifiée par la sonde.
- Aucun passant n'arrive pendant une manche.

## Lot I. Règles de tour

### regles
Modules : `regles.js`, `sablier.js`, `route.js`, `pouvoirs.js`. Sondes : `sablier.mjs`, `armee.mjs`, `mobile.mjs`, `fin.mjs`.
- `logique` À partir du tour III, armée comptée, sablier puis les deux, et un Serment fait dormir la règle (`reglesDe`)
- `logique` Le verre vidé double (`ecouler`, `retourner`), le col étroit resserre la règle
- `logique` Le sable attend en rattrapage, onglet caché, Pas de tir, transition, fenêtre et Croisade ; le coup mortel passe avant lui (`sableCoule`)
- `logique` Les plus forts prennent les places, le camp choisi est écarté, le champ ne se vide pas (`placer`, `basculerRepos`)
- `logique` Seul le boss qui ferme un tour à règle paie le Trésor (`tresorDuBoss`)
- `navigateur` La règle s'annonce à l'entrée en zone 11, en jeu, au chargement, après une absence et à l'import, et reste affichée
- `navigateur` Le camp est vidé à la Croisade et à la Légende
- `navigateur` Sans personne au camp, le Trésor n'annonce aucun retour
- `navigateur` Un jeton envoie sa troupe au camp ou la rappelle, le choix survit au rechargement
- `navigateur` Le Trésor donne la relique légendaire et le Ban, sans relique au Néant
- `navigateur` Un sablier vidé rend à l'ennemi toute sa vie et double ; il efface les annonces du boss
- `navigateur` Le sable attend pendant une absence, dans un onglet caché et sous les Réglages, les Statistiques et le Sac
- `navigateur` Le col étroit est proposé à partir de la zone 11, pas sous un Serment, au Néant ni devant un boss à Trésor, et son boss lâche une légendaire
- `navigateur` Un verre vidé rend au boss affaibli par l'Éveil sa vie de départ
- `logique` La bannière mythique ajoute cent places par tour à règle, que le col étroit ne resserre pas (`reglesDe`, `placesEnPlus`)
- `navigateur` La pastille et les jetons comptent les places appelées dès qu'on porte la bannière, les rendent quand elle repart ; sous un Serment, rien
- `logique` La plaie ouverte ne rend que la moitié des forces perdues (`reprendre`)
- `logique` Le sable gardé passe à moitié au verre suivant, 30 battements au plus (`sableGarde`)
- `logique` Le sable gardé ne sert qu'à un verre, et ne se met de côté que si le sable coulait (`verreArme`, `reserveDuSable`)
- `navigateur` Une absence ne redonne pas le sable gardé à chaque ennemi
- `navigateur` La part perdue pour de bon reste marquée sur la vie et le verre vide l'annonce
- `navigateur` Une relique mythique d'armure gèle le sable tant que dure la faille
- `navigateur` Le sable gardé agrandit le verre suivant, en violet, sans compter comme un verre doublé ; il ne survit pas au rechargement

Non couvert : règle dans App.svelte
- La réserve se vide dans une zone sans sablier, à la Croisade, à la Légende et à l'import ; rien ne se met de côté sac ou Pas de tir ouvert (`applyOneTick`).
- Le recrutement automatique ignore une recrue qui n'ajouterait rien au combat (`forceDeRecrue`).
- Limite connue : après un rechargement, un verre vidé rend à un ennemi entamé par le Fauchage toute sa vie (la vie de départ n'est pas sauvegardée).

## Écarts entre le jeu et ce qu'il annonce

Les écarts relevés à l'écriture des scénarios sont corrigés, chacun avec un scénario ou un test qui
rougit sans le correctif. `npm run features:ecarts` ne contient plus aucun scénario : un nouvel écart
s'y ajoute avec l'étiquette `@ecart`.

Restent connus, sans correction :
- **Multiplicateur critique de l'en-tête** : il ignore un Voile manqué, alors que l'armure et la
  puissance affichées suivent désormais les malus de boss. Il n'a qu'une décimale (×2,25 s'écrit ×2,3).
- **Or de fonte** : l'or d'une relique fondue ne compte pas dans « or amassé ».
- **Sauvegarde v3 avec `guerre-cle`** : la migration rembourse la Gloire mais ne rend pas la troupe
  Champion que ce nœud débloquait.
- **Marche forcée** : la voie n'est proposée qu'une zone sur deux, le bonus de Gloire au prorata
  plafonne donc vers ×1,25 en jeu, le ×1,5 du calcul est inatteignable.
- **Faille** : le simulateur ne la modélise pas, l'effet de son sixième coup sur la durée de run
  n'est pas mesuré.
