# Sondes de vérification navigateur

Le projet vérifie sa **logique pure** par `npm test` (node:test, zéro dépendance) et son
**comportement UI dans le navigateur**. Ces sondes sont la seconde moitié : elles pilotent le vrai
jeu et vérifient ce qu'aucun test unitaire ne peut voir — qu'un pan d'UI est câblé, qu'un bouton est
atteignable au doigt, qu'un son part réellement.

## Pourquoi elles vivent ici, désormais

Elles ont d'abord vécu dans un répertoire temporaire. Il a été nettoyé, et **six suites accumulées
sur une semaine ont disparu d'un coup** — impossible de rejouer la non-régression le jour où ça
comptait. Une vérification qu'on ne peut pas relancer n'est pas une vérification, c'est un souvenir.

## Lancer

Playwright n'est **pas** une dépendance du projet. On l'emprunte à une installation existante, dont
le chemin se passe en argument.

```sh
npm run build
npx vite preview --port 4173 &
node scripts/verif/son.mjs 4173 /chemin/vers/node_modules/playwright/index.mjs
```

Les deux arguments sont optionnels : port `4173` par défaut, et un chemin par défaut vers
l'installation locale.

## Ce qu'une bonne sonde fait — appris à la dure

- Pour **couper le réseau**, elle ouvre le contexte avec `serviceWorkers: 'block'` : sinon le cache hors
  ligne répond à la place du réseau, et la coupure ne teste plus rien.
- Elle **nomme ce qui échoue**, elle ne renvoie pas un booléen. Un audit mobile qui répondait
  `scrollWidth <= innerWidth` est resté vert pendant que le header débordait du double de l'écran.
- Elle **attend une condition, jamais un délai**. Un `waitForTimeout` calibré sur une machine au
  repos échoue sous charge — trois sondes l'ont appris.
- Elle vérifie qu'on peut **agir**, pas seulement que rien ne déborde.
- Elle mesure une **preuve objective** : ici le nombre de sources Web Audio créées, pas la
  présence d'un bouton « son ».
- Pour **frapper en rythme**, elle appelle `viser(page, écart)` du socle, qui lit l'heure du battement sur
  l'anneau affiché : la sonde suit ce que voit le joueur, pas une horloge à elle.
- Elle **ignore ce qu'un cadre défilable peut ramener à l'écran**, sinon tout contenu scrollable est
  un faux positif — trois itérations perdues à « corriger » un arbre qui allait bien.

## Les sondes

| Fichier | Ce qu'elle prouve |
|---|---|
| `jeu.mjs` | La boucle et ses systèmes répondent : Frappe, composition, Conseil et le gain montré, Vœux nommés et emplacements fermés, chaque écran s'ouvre, export/import |
| `mobile.mjs` | Le jeu est **jouable** sur 320 → 768 px : rien d'inatteignable, tout est tapable, on peut agir, et « Fermer » reste en vue dans Améliorer ; en zone 11, les jetons du camp font au moins 56 px (48 à 320) sans débordement |
| `son.mjs` | Le son part réellement, se coupe réellement, et ses réglages persistent d'une partie à l'autre ; les échantillons `.m4a` sont décodés et joués, et la synthèse prend le relais s ils sont bloqués |
| `fin.mjs` | Les trois déblocages de l'Arbre (US 48) : le bouton Auto recrute seul et se coupe, le Châtiment part avec son éclair, le Paladin a son sprite, l'Arbre complet est dessiné avec ses quatre Échos, et la barre d'actifs ne mord ni sur la Caserne ni hors de l'écran du téléphone ; le Trésor du tour tombe aussi pendant un rattrapage, sans écran |
| `decors.mjs` | Chaque zone de chaque biome affiche son décor illustré et le sprite de son mob comme de son boss, sur bureau et téléphone |
| `depart.mjs` | Le héraut (US 49) pointe la Croisade, puis la Légende, et reste absent sinon ; la fenêtre montre les achats avec leur effet et garde « Partir » à l'écran, options repliées, et la Légende ramène au biome de départ |
| `route.mjs` | Le carrefour apparaît à l'entrée d'une zone, et le choix change réellement la zone traversée ; une barre de temps dure 12 s, la route prise est dite puis reste nommée |
| `critique.mjs` | Au-delà de 100 points de critique, la puissance affichée monte et l'infobulle dit le surplus (US 44) |
| `vague.mjs` | Un ennemi entamé garde ses PV et son usure au chargement, et une valeur corrompue repart à pleins PV ; les Pourfendeurs à 2 et 4 pièces (annonce bordée, parade tardive, faille de 6 ou 8 coups, éclair) et les quatre pastilles de famille, à 375 et 1280 px. `CAPTURES=<dossier>` écrit les captures |
| `patine.mjs` | Une relique portée prend de la valeur, et changer d'avis la fait retomber |
| `quetes.mjs` | La bande montre au plus trois quêtes, barres entre 0 et 100 %, sans débordement à 375 px, et un toucher ouvre les Succès |
| `armee.mjs` | L'armée sur le champ de bataille (US 52) : rangs, figurines et bannières selon les effectifs, rien de couvert, barre de PV pas poussée, ennemi toujours tapable ; l'armée comptée s'applique aussi quand un rattrapage franchit la zone 11 ; la bannière mythique ajoute ses places à la pastille et aux jetons, à 1280, 375 et 320 px. `CAPTURES=<dossier>` écrit les captures |
| `visiteur.mjs` | Le Visiteur (US 53) forcé est visible et tapable à 375 et 1280 px sans débordement ; l'oie paie, le corbeau rend les actifs prêts, le héron donne une relique et la nomme dans un bandeau, et ignoré il repart sans trace ; l'aigle gardé se perche à l'écran sans rien couvrir, l'annonce tient et le toucher le relâche, et sous un Sceau en or à trois étoiles quatre gerbes partent puis la scène disparaît. `CAPTURES=<dossier>` écrit la bannière vide, occupée et pendant l'envol |
| `avantgarde.mjs` | Le départ avancé : offert à partir d'un record zone 11 dans le biome de départ, tapable à 375 et 1280 px, il mène en première zone de cycle avec l'or des zones sautées, et la Croisade ne se rouvre qu'après cinq zones jouées, y compris après rechargement |
| `arbre.mjs` | L'Arbre à 1280 px : on ne voit que le voisinage, l'étoile est entière à gauche de la fiche, un nœud mystère tait son nom puis s'ouvre, la carte désigne le prochain nœud, l'Écho apparaît au bout d'une branche. À 320 et 375 px, une branche à la fois : il s'ouvre sur le prochain nœud, en vue et non couvert, chaque nœud s'atteint en défilant, aucun nom n'est coupé ni superposé, tout bouton fait 44 px, l'achat allume la ligne ; couché à 740 px, le bouton reste en vue ; dans la scène, l'orbite, les étendards, l'embrasement, l'ennemi d'or et la charge se voient sans débordement, et ni chiffre ni relique ne passe sur le nom de l'ennemi, ni un chiffre hors de l'écran ; le Pèlerin les éteint, et une ancienne partie est remboursée ; un point signale un nœud à portée, l'Arbre dit qu'il dort sous le Pèlerin, et les prix de l'Arbre complet font 11 px à 1280. `CAPTURES=<dossier>` écrit les captures |
| `compagnons.mjs` | À 375 et 1280 px : le gain se lit comme une promesse avant l'achat et le nom reste après, sceller un compagnonnage renforce la troupe, le fanion relie les deux rangs sans rien couvrir, ni les Sceaux de 375 à 1280 px, le seuil bloque le bouton et la Croisade rompt les liens |
| `ameliorer.mjs` | À 375 et 1280 px : la fiche annonce l'évolution du rôle, l'achat du quatrième niveau joue la scène, et l'effet se mesure sur les PV de l'ennemi (le coup critique tombe à la cadence annoncée, le Soldat vaut le double, le Chevalier ouvre l'armure, le Champion achève, le Paladin juge les boss) ; à 320, 375 et 1280 px, le bouton Max dit ses niveaux et son prix, monte la troupe au sommet en une seule scène et affûte la Frappe d'un geste ; au niveau 12, la scène, la fenêtre et le combat montrent la nouvelle image de la troupe ; une ancienne partie arrive aux bons niveaux, tout texte fait 12 px, tout bouton 44 px, rien ne déborde. `CAPTURES=<dossier>` écrit les captures |
| `stats.mjs` | À 320, 375 et 1280 px : le bouton « Stats » ouvre l'écran, rien ne déborde ni ne se chevauche, la croix reste à portée, Échap ferme ; les dégâts par seconde sont ceux du combat, l'ennemi perd bien à chaque battement le coup annoncé, un clic de Frappe aussi, une victime rapporte l'or annoncé ; achat, compétence et visiteur changent le chiffre en direct avec leur temps restant. Un troisième argument `<dossier>` écrit les captures |
| `parties.mjs` | Les trois parties des Réglages sont séparées : changer d'emplacement recharge le jeu, et aucune partie n'écrase l'autre ; chaque résumé est en mots et l'effacement demande confirmation, sur bureau et téléphone |
| `succes.mjs` | Un bonus de succès change les dégâts à l'instant où il est accordé, et la fenêtre range les succès par famille, lisible à 375 px ; les succès des nouveautés sont crédités par la partie et par le geste (`CAPTURES=<dossier>` pour les vues) |
| `rythme.mjs` | La Frappe en rythme à 375 et 1280 px : l'anneau se referme sans mordre sur le nom ni les PV, un clic au battement frappe plus fort et monte la cadence, marteler fait moins, le silence la vide marche par marche, garder le bouton ou la touche enfoncés ne frappe qu'une fois, un ralenti ne vole pas un clic juste, clavier et doigt, chaque cran selon le record, les Tambours à 2 et 4 pièces. `CAPTURES=<dossier>` écrit les captures |
| `presages.mjs` | Les Présages à 375 et 1280 px : élan affiché sans couvrir PV ni boutons, annonce qui ne couvre ni ennemi, nom, PV, compteur, quêtes ni popups, armée ×4 et ×8 avec le Cri, compte à rebours, sauvegarde, envolée de cinq colombes, Frappe inchangée, premier visiteur vers 90 s. `CAPTURES=<dossier>` enregistre les écrans |
| `forge.mjs` | À 375 et 1280 px : les icônes des reliques sont chargées, le bouton de forge fait 44 px et n'est pas coupé même sans les polices, rien ne se charge hors du serveur du jeu, il débite l'or et monte le niveau, bute à +5 en zone 5 et à +10 en zone 6, le sacrifice consomme deux copies de la pile, la fusion se fait sans geste et se lit (résumé au chargement, sac ouvert, transition de zone avec les trois voies tapables), et battre le boss de la zone 6 ouvre le palier 2 sans cacher les voies du carrefour ; le sac a son écran et ne reste rien de lui sur l'écran principal, il compare les reliques, invite à équiper pour un emplacement libre et jamais pour des doublons moins bons, demande deux touchers pour ranger une relique forgée, et un sac de 600 reliques affiche ses places, se filtre par des boutons de 44 px et défile avec la portée et « Fermer » en vue ; à 1280, 375 et 320 px, avec et sans mouvement réduit, la fusion mythique (bouton violet, carte et bouton de 48 px sans défiler, scène qui tient dans l'écran et se referme seule, pouvoir au sac et au panneau) |
| `serments.mjs` | Les Serments à 375, 768, 1100 et 1280 px : fermés tant que l'Arbre n'est pas fini, jurés dans l'écran de Croisade avec des boutons de 44 px, rappelés pendant la partie, leur règle appliquée ; le Sceau gagné se plante derrière l'armée sans rien couvrir, la bannière qu'il donne fait 44 px, se touche au centre et aux bords avec ou sans armée et ne se confond pas avec la Frappe, et un Serment manqué ne coûte rien d'autre. `CAPTURES=<dossier>` écrit les captures |
| `tir.mjs` | Le Pas de tir à 375 et 1280 px : bouton caché puis visible sans rien couvrir, une vraie manche au doigt ou à la souris pendant que l'ennemi perd de la vie, volée visible sur l'armée et égale au score, extinction, recharge, retour automatique sur une annonce de boss ou un carrefour, manche en pause puis reprise, et rien de perdu si personne ne tire. `CAPTURES=<dossier>` enregistre les écrans |
| `sablier.mjs` | Le sablier en zones 16 et 21, à 375 et 1280 px : la pastille du tour, la barre qui ne couvre rien, le sable qui coule puis s'arrête sous une fenêtre, l'annonce du verre vide à l'écran et le verre doublé ; puis, à 1280, 375 et 320 px, les trois pouvoirs mythiques qui touchent le sablier (la plaie marquée sur la vie, le sable gardé en violet, le sable gelé immobile pendant la faille). `CAPTURES=<dossier>` écrit les captures |
| `legende-troupes.mjs` | Les troupes de Légende à 375 et 1280 px : la section de l'écran (débordement, cibles de 44 px, confirmation, achat), les costumes dans l'armée, les scènes de la Jacquerie et de la Grande Charge qui laissent passer le doigt, leur règle appliquée au rattrapage sans scène, et la vague qui résiste sans amélioration ; le Sacre (carte grisée sous 1 000 points, confirmation, scène, cadre, armée couronnée, taux affiché, persistance au rechargement). Un 3e argument `<dossier>` écrit les captures |
| `depart-choisi.mjs` | Le départ choisi à 375 et 1280 px : achat depuis la Légende, choix de zone en entrant dans la Légende et à la Croisade (cibles de 44 px, débordement), or et armée à l'arrivée en zones 30, 35 et 75, les zones sautées comptées au cinquième boss, la Croisade de retour et le Serment. Un 3e argument `<dossier>` écrit les captures |
| `cieux.mjs` | Les Cieux en guerre à 375 et 1280 px : achat depuis la Légende, choix verrouillé puis ouvert, un ennemi blessé annonce sans parler de boss, dans une place réservée et pour 8 s, une seule fois ; onglet caché, l'annonce d'un boss attend sans être manquée. Un 3e argument `<dossier>` écrit les captures |
| `dragon.mjs` | Le Dragon à 375 et 1280 px : ligne verrouillée, achat confirmé depuis la Légende, nourri à l'or, les trois tailles (scène de croissance), il reste dans la zone de combat sans couvrir l'ennemi, sa vie ni un bouton et sans prendre de tap, le jet puis les flammes et la vie qui tombe plus vite, la Croisade qui le remet à zéro, le rechargement, et son cavalier : absent de l'œuf, dessiné sur le dos sans rien déplacer, choix gardé, un effet observé par troupe. Un 3e argument `<dossier>` écrit les captures |
| `horde.mjs` | La Horde : absente avant la première Légende, formée au premier ennemi écrasé, meute et badge à l'écran sans rien déplacer ni couvrir à 375 et 1280, or et vagues comptés, reprise après rechargement, rattrapage, verre du sablier ; `<port> <playwright> <dossier>` écrit les captures |
| `debordement.mjs` | À 375 px, en mode MAX : un or qui dépasse les flottants s'arrête au plafond, la page répond, aucun NaN n'apparaît, et la partie, déjà débordée ou non, reste jouable après un vrai rechargement ; la page `#secours` s'ouvre sans lancer le jeu et donne le code de la partie |
| `installable.mjs` | L'icône d'onglet, le manifeste et ses icônes servies en PNG, puis le service worker : tous les fichiers du build sont en cache, le jeu se recharge une fois le réseau coupé et un ennemi jamais rencontré s'affiche quand même, y compris après une seule visite. |

Elles partagent `_socle.mjs` : lancement du navigateur, save de test complète, primitives
d'assertion. Une sonde ne décrit que ce qu'elle vérifie — et l'ajout d'un champ au jeu ne casse pas
trois fichiers.
