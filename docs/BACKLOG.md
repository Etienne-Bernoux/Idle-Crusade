# Backlog

Tickets découpés par version. Format : ID, titre, priorité (P0=must / P1=should / P2=nice), taille (S/M/L), tags.

Conventions :
- Un ticket = un commit (ou une PR) cohérent
- Les tickets P0 d'une version doivent être faits avant de passer à la suivante
- Les dépendances sont notées explicitement

> **État au 25/12/2026.** Ce backlog a été écrit avant le début du dev et n'a jamais servi de plan
> d'exécution : le découpage réellement livré est celui des **US 0 → 53** puis des PR sans numéro d'US, tracé dans
> [plans/](plans/) et dans l'historique git. Les sections **V1, V2 et V3 ci-dessous sont livrées**
> et ne sont conservées que pour mémoire — y compris V3, dont les tickets V3-01 → V3-07 décrivent
> une Forge plate que l'implémentation a remplacée par l'Arbre de Gloire.
>
> Les US postérieures à V3 ne figurent pas en tickets ici : elles sont nées en cours de route. Leur
> récapitulatif tient dans [ROADMAP.md](ROADMAP.md) § V3+, V4 et V5.
>
> **Le seul contenu actionnable de ce fichier est donc la section V4**, plus les quelques reliquats
> V1/V2 listés ci-dessous.

## Reliquats encore ouverts

- **V1-13** ~~achat ×10 / max~~ → **livré** par l'US 14.
- **V2-05** · `[P1/S/content]` Sélecteur de zone (revenir farmer une zone clear) — **à requalifier** :
  l'US 18 a rendu les zones sans fin, donc « revenir en arrière » n'a plus le même sens qu'au cadrage.
- **V2-12** · `[P1/S/ui]` Tooltip de relique — partiellement couvert : l'US 26 affiche les bonus des
  reliques équipées dans le panneau.
- ~~**V2-16** Export / Import save~~ → **livré** par l'US 33 (écran de Réglages, code
  `IDLECRUSADE1:` en base64, aperçu de la partie avant écrasement).
- **V2-18** · `[P2/S/ui]` Réglages du tick — jamais fait, faible valeur.

### Arbre de Gloire

**Livrées** : les Merveilles de l'Arbre (DESIGN.md § Les Merveilles de l'Arbre). Restent ouverts :

- **ARB-01** · `[P1/S/ui]` Valider à l'usage les noms, le rythme de la Grande Charge (45 s), la taille des reliques en
  orbite et des étendards, choisis sans le joueur.
- **ARB-02** · `[P2/S/balance]` La forge à la Croisade 6 reste la borne la plus serrée du banc : 0,965 zone au
  pire des quatre jeux de graines, pour une permise (DESIGN.md § Les Merveilles de l'Arbre).
- **ARB-03** · `[P2/S/ui]` Annoncer le remboursement des quatre nœuds retirés, aujourd'hui silencieux.
- **ARB-04** · `[P2/M/content]` Le Quatrième chemin (une voie de plus au carrefour), écarté faute de modèle au simulateur.
- **ARB-05** · `[P1/S/ui]` Valider au doigt l'Arbre du téléphone (ordre des onglets, taille des nœuds, sens de pousse,
  hauteur de la fiche, Écho à la cime de sa branche plutôt qu'en sixième onglet), choisi sans le joueur.

### La Frappe en rythme

**Livrée** : l'anneau, la cadence et le Tambour de guerre (DESIGN.md § La Frappe en rythme). Restent ouverts :

- **RYT-01** · `[P0/S/ui]` Valider au doigt, avec le petit, la largeur des fenêtres (180 et 70 ms), l'allure de
  l'anneau, le son du tambour et la chute de la cadence, choisis sans le joueur.
- **RYT-02** · `[P1/S/balance]` Valider à l'usage le gain (jusqu'à 25 % de temps) et le moment des crans (zones 3, 8, 13).
- **RYT-03** · `[P2/S/audio]` Latence des casques sans fil : le son du tambour suit le clic, seul l'anneau donne le temps.

### Serments de Croisade

**Livrés** : trois Serments, trois niveaux de Sceau, bannières sur l'armée (DESIGN.md § Serments de
Croisade), et la bannière qui garde un oiseau (DESIGN.md § L'oiseau gardé sur la bannière).
Restent ouverts :

- **SER-01** · `[P1/S/balance]` Jouer un Serment d'or à la main : les cibles ne sont prouvées qu'au simulateur.
- **SER-02** · `[P2/S/ui]` Entre 1100 et 1279 px, la ligne de conseil de composition peut toucher la
  barre de compétences. À 1280 × 720, ce chevauchement existait déjà sans Serment.
- **SER-03** · `[P2/M/content]` D'autres Serments, chacun mesuré au banc avec ses trois cibles.
- **SER-04** · `[P2/S/core]` Une automatisation en récompense, écartée au premier lot faute de candidate
  qui ne retire pas une décision.
- **SER-05** · `[P1/S/ui]` Juger la bannière au doigt avec l'enfant : taille et place de l'étendard et de
  l'oiseau, libellés des annonces et du refus, force du saut de l'armée, des gerbes et de la charge.
- **COMP-01** · `[P1/S/ui]` Valider les noms, les prix, les taux et le seuil des six Compagnonnages, choisis sans le joueur.
- **COMP-02** · `[P2/S/balance]` Le premier run ne raccourcit que de 2 s, et la Croisade 5 dure 24 s de plus
  avec les liens : ils relancent surtout la Croisade 3.
- **COMP-03** · `[P2/S/tests]` La rupture des liens à la Légende n'est pas vérifiée au navigateur (la Croisade l'est).
- **COMP-04** · `[P2/S/ui]` Vérifier avec l'enfant que les fanions se voient : ils restent petits sur téléphone.
- **ROLE-01** · `[P1/S/ui]` Valider les quinze noms de rang, les jalons 4, 8 et 12 et la durée de la scène, choisis sans le joueur.
- **ROLE-02** · `[P2/S/balance]` Sur `SEED_SET=2`, les Compagnonnages allongent la Croisade 2 de 5,03 % (5 % permis) :
  la marge de cette borne est mince. Sur `SEED_SET=3`, la borne du Serment de la Solde tombe aussi : compter
  les parties qui n'arrivent pas avant de toucher à un réglage.
- **ROLE-03** · `[P2/S/ui]` Vérifier avec l'enfant que les techniques se voient : un coup sur 24, c'est un toutes les 19 secondes.

---

### Fenêtres et systèmes autour du combat

- **UI-01** · `[P1/S/ui]` Valider à l'usage, choisis sans le joueur : sections de la Croisade repliées, quatre
  achats visibles avant « et N autres », double toucher (4 s) pour ranger une relique forgée, route
  affichée seulement hors voie directe, bandeau du héron 4,5 s.
- **UI-02** · `[P1/S/ui]` Valider à l'usage, choisis sans le joueur : nom « Sac de reliques », bouton en tête
  du panneau, ordre par emplacement puis meilleures d'abord, « meilleure » = même effet en plus fort.
  Une meilleure relique qu'on refuse laisse l'invitation allumée.

### Sac de reliques par sorte

- **SAC-01** · `[P1/M/core]` ✅ **Livré** : le nœud Grand Coffre de l'Arbre de Gloire (750 Gloire, après
  l'Intendant de l'Ost, hors Serments) porte le sac à 90 places.
- **SAC-02** · `[P1/M/core]` ✅ **Livré** : le rang mythique (trois légendaires pareilles, fusion au toucher,
  grande scène), avec un pouvoir par emplacement ([DESIGN.md](DESIGN.md)).
  Mesure qui avait sorti le multiplicateur plus grand (équipement imposé, patine 1,5, 4 graines ; la forge de départ à 500 000 or) :

  | Borne | Légendaire | ×7,5 à or égal | ×7,5 même niveau | ×7 à or égal | ×7 même niveau |
  |---|---|---|---|---|---|
  | Référence zone 5, ×8 (+15, or égal +13) | 7,92 | 7,92 | 8,03 | 7,71 | 7,92 |
  | Mesuré zone 8, ×15 | 13,01 | 13,12 | 13,70 | 13,01 | 13,46 |
  | Référence profonde, ×16 (+20, or égal +18) | 15,48 | 16,29 | 18,58 | 14,63 | 18,01 |
  | Mesuré profond, ×40 | 34,17 | 35,98 | 44,80 | 33,05 | 42,02 |

  Un joueur qui garde ses légendaires atteint des mythiques forgées à +19 ou +20, donc la colonne « même
  niveau » est celle qui juge. Seul ×6,25 tenait à +20, soit 4 % de plus qu'une légendaire.
- **SAC-03** · `[P2/S/ui]` Valider à l'usage, choisis sans le joueur : annonce de fusion de 2,2 s, titre
  « Ton sac a été rangé », phrases « Commun → Rare » et « Fondue », bouton « Sacrifier 2 copies », filtres sur
  deux rangées sous le titre « 48 / 30 places », filtres oubliés à la fermeture.

---

### Familles de reliques

- **FAM-01** · `[P2/S/core]` Arbitrer le palier 4 des Tambours : l'écart de forge monte de 0,017 zone à la
  cinquième Croisade, au delà de deux erreurs types sur deux jeux de graines (`docs/DESIGN.md`, « Tout
  allumé »). La valeur de repli du plan (+1 point par coup au lieu du doublement) ne suffit pas.

## V1 — MVP jouable ✅ livré

### Setup

- **V1-01** · `[P0/S/setup]` Init projet Vite + Svelte + TypeScript
  - `npm create vite@latest`, structure src/, eslint + prettier
- **V1-02** · `[P0/S/deploy]` GitHub Action de déploiement sur GitHub Pages
  - Workflow `pages.yml`, build + deploy sur push main
  - Vérifier l'URL de prod accessible
- **V1-03** · `[P0/S/setup]` Intégration des sprites validés en V0
  - Copier `assets/sprites/*.png` dans `public/sprites/`
  - Helper `<Sprite name="paysan" />`

### State & save

- **V1-04** · `[P0/M/core]` Définition du modèle de state TypeScript
  - Types : `GameState`, `Troop`, `Zone`, `Resources`
  - Format réel : `src/lib/save.js`
- **V1-05** · `[P0/M/core]` Svelte stores : `gameStore`, `combatStore`
  - Store principal + dérivés (DPS calculé, coût prochaine troupe)
- **V1-06** · `[P0/M/core]` Sauvegarde / chargement localStorage
  - Autosave toutes les 5 s
  - Load au démarrage, fallback sur état initial si corrompu
  - Versionning du save (`saveVersion: 1`)

### Boucle de combat

- **V1-07** · `[P0/M/combat]` Game loop à 10 Hz (`setInterval`)
  - Calcul des dégâts du tick : `dps_total / 10`
  - Application sur la cible courante
- **V1-08** · `[P0/M/combat]` Modèle de zone : vagues + boss
  - 1 zone (Forêt Sombre), 10 vagues, 1 boss
  - Transitions vague → vague, vague 10 → boss
- **V1-09** · `[P0/M/combat]` Mort de cible : respawn ou progression
  - Mob mort → next wave
  - Boss mort → zone "completed" (pas encore d'unlock zone 2 en V1)
- **V1-10** · `[P1/S/combat]` Drop d'or par mob/boss
  - Or ajouté aux ressources, calcul affiché en HUD

### Recrutement

- **V1-11** · `[P0/M/economy]` Coût d'une troupe (formule ×1.15)
  - `cost = base × 1.15^owned`
  - Affichage du coût courant dans la caserne
- **V1-12** · `[P0/S/economy]` Action "Recruter Paysan"
  - Décrément Or, incrément count, recalcul DPS
- **V1-13** · `[P1/S/ui]` Bouton "Acheter ×10 / max" (QoL)

### UI minimale

- **V1-14** · `[P0/M/ui]` Layout : header (ressources) + main (combat) + sidebar (caserne)
  - Reprendre le mockup HTML, le porter en composants Svelte
- **V1-15** · `[P0/M/ui]` Composant `BattleScene` (armée + ennemi + HP bar)
  - Animations CSS reprises du mockup
- **V1-16** · `[P0/S/ui]` Composant `Caserne` avec 1 carte de troupe
- **V1-17** · `[P1/S/ui]` Damage popups dynamiques

### Tests / qualité

- **V1-18** · `[P1/S/tests]` Tests unitaires sur les formules (cost, dps)
  - Vitest, 1 fichier
- **V1-19** · `[P2/S/qa]` Pass manuel : check qu'on clear la zone en <10 min

---

## V2 — Profondeur ✅ P0 livrés

> **V2-14** (Potion de Soin) est **abandonné**, pas en attente : l'US 23 l'a retiré du jeu et
> remplacé par trois autres actifs. Les reliquats encore ouverts sont remontés en tête de fichier.
> **V2-17** est couvert autrement (popups + toast de victoire, pas de système de toasts générique).

### Troupes

- **V2-01** · `[P0/M/economy]` Ajouter Soldat, Chevalier (et stub Champion)
- **V2-02** · `[P0/S/economy]` Système de déblocage par condition (zone clear, etc.)
- **V2-03** · `[P1/M/ui]` Caserne paginée ou scroll si plus de 4 cartes

### Zones

- **V2-04** · `[P0/M/content]` 4 nouvelles zones (Ruines → Enfer)
- **V2-05** · `[P0/S/content]` Sélecteur de zone (revenir farmer une zone clear)
- **V2-06** · `[P0/M/content]` Sprites des 5 boss (générer via Nano Banana, recette `PROMPTS.md`)

### Reliques

- **V2-07** · `[P0/L/loot]` Système de loot : pool, raretés, drop garanti boss
- **V2-08** · `[P0/M/loot]` Inventaire de Reliques (composant)
- **V2-09** · `[P0/M/loot]` 4 slots équipables (Arme / Armure / Bannière / Amulette)
- **V2-10** · `[P0/M/loot]` Effets passifs des Reliques (multiplicateurs sur stats)
- **V2-11** · `[P0/M/content]` 12 reliques distinctes minimum → **livré** : 24 sortes, six par emplacement
- **V2-12** · `[P1/S/ui]` Tooltip de relique (effet, rareté, source)

### Actifs

- **V2-13** · `[P0/M/combat]` Cri de Guerre (×2 dmg 10 s, CD 60 s)
- **V2-14** · `[P0/M/combat]` Potion de Soin (PV armée à introduire)
- **V2-15** · `[P0/S/ui]` Boutons d'actifs avec cooldown visuel

### QoL

- **V2-16** · `[P1/M/save]` Export / Import save (texte base64)
- **V2-17** · `[P1/S/ui]` Notifications toast (relique loot, zone clear)
- **V2-18** · `[P2/S/ui]` Réglages du tick (visuel only, pas le tick logique)

---

## V3 — Prestige ✅ livrée (autrement que décrit)

- **V3-01** · `[P0/L/prestige]` Mécanique Croisade : reset + calcul gain Gloire
  - Formule : `floor(sqrt(zones_clear × 10))`
- **V3-02** · `[P0/M/prestige]` Écran de prestige : preview du gain
- **V3-03** · `[P0/M/prestige]` Confirmation et reset effectif
- **V3-04** · `[P0/M/prestige]` Tier Champion débloquable en Gloire
- **V3-05** · `[P0/L/prestige]` 6 meta-upgrades :
  - +X% dégâts globaux (5 niv.)
  - +Y% drops d'or (5 niv.)
  - +Z% vitesse d'attaque (5 niv.)
  - −W% cooldowns actifs (3 niv.)
  - +V% qualité drops (3 niv.)
  - Débloquer Champion (one-shot)
- **V3-06** · `[P0/M/balance]` Premier passage d'équilibrage de la courbe
  - Premier prestige autour de 1 h, second autour de 30 min
- **V3-07** · `[P1/M/ui]` Compteur "Prestige #N" persistant en HUD

---

## V4 — Polish 🟡 en cours

- **V4-01** · `[P0/M/audio]` Intégration Tone.js ou audio HTML5 → **livré** en Web Audio synthétisé (US 39)
- **V4-02** · `[P0/M/audio]` SFX : clic recrutement, swing, hit, mort boss, prestige → **partiel** : recrutement, prestige, critique, faille, annonce de boss et succès livrés, pas de swing ni de hit
- **V4-03** · `[P1/M/audio]` Musique de fond loopable, toggle on/off
- **V4-04** · `[P0/M/anim]` Animations de swing par classe (paysan ≠ champion)
- **V4-05** · `[P1/M/anim]` Particules sur les boss à la mort
- **V4-06** · `[P0/L/achievements]` Système d'achievements
  - 15-20 jalons, sauvegarde dans le save, popup à l'unlock
  - **Livré** (US 29) : 207 succès, rangés par famille avec le prochain palier et sa progression ; leur bonus compte dès qu'ils sont obtenus
- **V4-07** · `[P0/M/balance]` Pass d'équilibrage final basé sur retours
- **V4-08** · `[P0/M/ui]` Page d'accueil / pause / settings
  - Volume, reset hard (avec confirmation), version, crédits
  - **Partiel** : son et volume (par appareil), export / import et effacement d'une partie livrés ; version et crédits absents

---

## V5 — Boucles de satisfaction 🟡 en cours

Chantiers nés de l'idéation du 24/12/2026 et de l'étude d'un idle de référence. Chacun doit produire
un cercle : simple, puis dur, puis un déblocage qui relance.

- **V5-01** · `[P0/M/content]` Les Présages : élans courts du Visiteur, cumulables avec les compétences → **livré**
- **V5-02** · `[P0/L/prestige]` Les Serments de Croisade : un défi choisi au départ, un Sceau visible au-dessus de l'armée  → **livré** (reliquats SER-01 à SER-03 plus haut)
- **V5-03** · `[P0/M/economy]` Les Compagnonnages : des améliorations en or qui lient deux troupes → **livré** (reliquats COMP-01 à COMP-04 plus haut)
- **V5-04** · `[P1/L/content]` Troupes spéciales nées d'un Compagnonnage, avec figurine et rôle propres
  - Dépend de V5-03
- **V5-13** · `[P0/M/ui]` Le Pas de tir : un premier moment joué, seul, avant tout bâtiment ou nouvelle troupe → **livré**
  - À faire essayer avant de construire autour : la question est « est-ce qu'on a envie d'y rejouer ? »
  - TIR-01 · Le clavier ouvre et quitte le Pas de tir mais ne vise pas
  - TIR-02 · Recharger la page pendant une manche la perd, sans coûter la recharge
- **V5-05** · `[P1/L/ui]` Mini-jeux de troupe dans un écran à part, le combat continuant derrière
  - Bande de combat réduite en haut de l'écran, retour en un geste pour parer une annonce de boss
  - Le bonus ne touche que la troupe concernée ; recharge par troupe
  - Dépend de V5-03, et de l'essai de V5-13
- **V5-06** · `[P1/M/anim]` Effet visible sur les figurines pour chaque bonus actif (halo, fanion, traînée)
- **V5-07** · `[P2/M/content]` La Lune de sang : un risque choisi en plein run, payé à retardement
- **V5-08** · `[P2/L/content]` La Bête de l'armée : un compagnon qui grandit (budget d'images)
- **V5-09** · `[P2/M/content]` Le Monstre dessiné par le petit : attend le dessin scanné
- **V5-10** · `[P1/S/deploy]` Icône d'onglet et application installable, jouable hors ligne → **livré**
  - La page, le manifeste, les icônes, toutes les images et tous les sons du build sont mis en cache dès la première visite, et les fichiers d'un ancien build sont purgés
- **V5-11** · `[P0/L/prestige]` Les Merveilles de l'Arbre : seize nœuds qui changent une règle et se voient, un arbre qui se découvre → **livré** (reliquats ARB-01 à ARB-04 plus haut)
- **V5-12** · `[P0/M/combat]` La Frappe en rythme et le Tambour de guerre : un geste joué à chaque battement, utile toute la partie → **livré** (reliquats RYT-01 à RYT-03 plus haut)

- **V5-12** · `[P1/M/ui]` L'écran des statistiques : toutes les stats en direct et le calcul des dégâts → **livré**
- **V5-14** · `[P0/L/economy]` Un seul entraînement par troupe, et des rôles qui évoluent aux niveaux 4, 8 et 12 → **livré** (reliquats ROLE-01 à ROLE-03 plus haut)

- **V5-15** · `[P1/L/content]` Les règles de tour : à partir de la zone 11, chaque tour de la carte impose sa règle
  - L'armée comptée et le Trésor du tour → **livré**
  - Le sablier, le tour aux deux règles et la route du col étroit → **livré**

Écartés : La Chronique enluminée (casse l'invariant « rien de payé en or n'a d'effet global »),
Les Lauriers (un par jour, trop lent pour un enfant).

---

## Backlog parking (V5+ ou jamais)

- ~~Nouvelle couche de prestige (Légende)~~ → **livrée** (US 28)
- ~~Skill tree alternatif~~ → **livré** (les Merveilles de l'Arbre)
- Events temporels (Halloween, Yule)
- Boss optionnels rares
- ~~Responsive / mobile~~ → **livré** (US 8)
- Localisation EN
- Steam release via Tauri
- Familiers passifs
- ~~Défis de Croisade à trophée~~ → **livrés** (Serments de Croisade)

---

## Légende

- **Priorité** : P0 must, P1 should, P2 nice-to-have
- **Taille** : S (≤2 h), M (½ journée), L (1+ jour)
- **Tags** : `setup`, `deploy`, `core`, `ui`, `combat`, `economy`, `content`, `loot`, `prestige`, `balance`, `audio`, `anim`, `tests`, `qa`, `save`, `achievements`
