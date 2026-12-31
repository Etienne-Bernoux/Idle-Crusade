# Roadmap

Side-project sans deadline. On ship une version quand sa Definition of Done est verte.

## Vision long terme

Un idle game médiéval qu'on peut lancer dans un onglet, oublier, revenir voir, et qui donne envie de prestige.

## Vue d'ensemble

| Version | Nom            | Objectif                                                   | DoD résumée                                            | État        |
|---------|----------------|------------------------------------------------------------|--------------------------------------------------------|-------------|
| V0      | Mockup         | Valider le feel visuel + cadrer la spec                    | Spec écrite + mockup statique en ligne                 | ✅ fait      |
| V1      | MVP jouable    | Une boucle complète et savable                             | 1 troupe, 1 zone, 1 boss, save, déployé                | ✅ fait      |
| V2      | Profondeur     | Étoffer le contenu et les mécaniques                       | 4 troupes, 5 zones, 4 actifs, reliques                 | ✅ fait      |
| V3      | Prestige       | Ajouter le hook long terme                                 | Croisade, Gloire, Arbre de Gloire                      | ✅ fait      |
| V3+     | Profondeur bis | Donner de la matière à la boucle de prestige               | Arbre en graphe, zones sans fin, biomes, combat, rôles | ✅ fait      |
| V4      | Polish         | Lisser, sentir bon                                         | Anims, sons, settings, équilibrage stable              | 🟡 en cours  |
| V5      | Décision       | Donner au joueur des choix qui comptent                    | Légende, boss télégraphiés, composition lisible        | 🟡 en cours  |

## V1 — MVP jouable

**Objectif** : prouver la boucle. Un joueur peut se loguer, recruter, voir son armée taper, débloquer le boss, le battre.

**Livrables**
- Setup Vite + Svelte — *livré en **JS pur**, TypeScript écarté (YAGNI)*
- 1 type de troupe : Paysan
- 1 zone : Forêt Sombre (10 vagues + boss)
- Tick de combat fonctionnel — *livré à **1 tick / 800 ms**, pas 10 Hz : un idle n'a pas besoin de 10 Hz, et le catch-up tick couvre les onglets throttlés*
- Affichage : armée + ennemi + HP + ressources
- Save / autosave en `localStorage`
- Déploiement GitHub Pages via GitHub Action

**Definition of Done**
- [x] Le jeu tourne en local sur `npm run dev`
- [x] On peut clear la zone 1 et battre le boss en moins de 10 min
- [x] Le save survit à un reload de page
- [x] Le jeu est en ligne — `etienne-bernoux.github.io/Idle-Crusade/` (le projet a été renommé Croisade → Idle Crusade)

**Risques**
- Boucle pas assez engageante avec une seule troupe → on accepte (c'est le but du V2)
- Performance du tick à 10 Hz sur de vieux navigateurs → bench tôt

## V2 — Profondeur

**Objectif** : on sent le jeu. Plusieurs choix, plusieurs zones, du loot.

**Livrables**
- [x] 4 tiers de troupes (Paysan, Soldat, Chevalier, Champion désactivé jusqu'en V3)
- [x] 5 zones avec progression linéaire
- [x] 5 boss — *sprites pixel art pour les cinq zones des Terres de Croisade depuis l'US 47*
- [x] Système de Reliques (drop boss + inventaire + 4 slots équipables) + borne d'inventaire avec fonte auto
- [x] Actifs : **4 livrés** (US 23), au-delà des 2 cadrés. La Potion de Soin a été **retirée** — elle supposait des PV d'armée qui n'existent pas — et remplacée par Potion de Rage, Percée et Ferveur
- [x] UI revue — panneaux Caserne / Reliques (la **Forge** arrive avec V3, elle dépense la Gloire)
- [x] Bouton Export / Import save (US 33)
- [x] *hors cadrage initial* : layout responsive mobile, juice visuel (pulse boss, flash légendaire, shake)

**Definition of Done**
- [x] On peut atteindre la zone 5 et battre son boss
- [x] Pool de reliques : **24 définitions × 3 raretés** au butin (commun / rare / légendaire) = 72 instances distinctes, la mythique se forge
- [x] Les actifs sont fonctionnels avec cooldowns visuels — **4/4** (US 23)

## V3 — Prestige ✅ livrée

**Objectif** : ajouter le hook qui fait revenir.

> Livrée par les US 13 et 15. Formules de gain de Gloire et courbe mesurée :
> [DESIGN.md](DESIGN.md) § Prestige. Le découpage V3-01 → V3-07 du
> [BACKLOG.md](BACKLOG.md) n'a pas été suivi ticket par ticket — l'historique git fait foi.

**Livrables**
- [x] Mécanique de Croisade (reset + gain de Gloire) — US 13
- [x] Tier Champion débloquable en Gloire — US 13
- [x] Meta-upgrades dépensables en Gloire — livrés en **Arbre de Gloire** (US 16), pas en liste
      plate de 6-8 lignes, puis en **vrai graphe à embranchements** (US 19)
- [x] Écran de prestige avec gain estimé avant validation — US 13
- [x] Équilibrage de la courbe — US 15

**Definition of Done**
- [x] Première Croisade jouable
- [x] Boucle prestige cohérente : chaque cycle est plus rapide
- [x] Pas de soft-lock connu sur les premiers cycles

> ⚠️ **Régression corrigée le 28/07 (PR #33)** : l'écran de Croisade avait été supprimé du template
> par le merge d'US 23, rendant le prestige injouable pendant les US 24 à 26. Aucun test ne pouvait
> l'attraper — la logique pure était intacte, c'est le câblage qui manquait. C'est ce qui a motivé
> la vérification navigateur systématique de la boucle, et pas seulement de la logique.

## V3+ — Profondeur bis ✅ livrée

**Objectif** : donner de la matière à la boucle de prestige, une fois qu'elle tourne. Ces US ne
figuraient dans aucun cadrage : elles sont nées du constat qu'un prestige sans quoi dépenser ni où
repartir est un bouton, pas une boucle.

| US | Apport | Module |
|----|--------|--------|
| 14 | Achat groupé ×1 / ×10 / max | `economy.js` |
| 16 | Arbre de Gloire à 4 branches, remplace la Forge plate | `tree.js` |
| 17 | Paliers de troupe + améliorations payées en or | `upgrades.js` |
| 18 | **Zones sans fin** par cycles de profondeur + Échos (puits de Gloire infini) | `content.js` |
| 19 | Arbre reconstruit en vrai graphe (embranchements et fusions) | `tree.js` |
| 20 | **Biomes** au choix : difficulté contre récompense | `biomes.js` |
| 21 | Chaque biome a son bestiaire et sa règle signature | `biomes.js`, `content.js` |
| 22 | **Combat vivant** : types d'ennemis, affinités, armure, critiques | `combat.js` |
| 23 | 4 actifs distincts, retrait de la Potion de Soin | `actives.js` |
| 24 | **Rôles de troupes** : chaque tier apporte une capacité, pas juste du dps | `roles.js` |
| 25 | Critiques dans l'Arbre + séparation nette in-run / permanent | `tree.js`, `upgrades.js` |
| 26 | Forge et fusion de reliques | `reliques.js` |

**Ce que ça a changé structurellement** : la progression a désormais **deux niveaux distincts** —
l'Arbre (payé en Gloire, global, survit au prestige) et les améliorations de troupes (payées en or,
propres à un tier, perdues au prestige). Un test verrouille l'invariant : aucune ligne payée en or
n'a d'effet transverse. Détail dans [DESIGN.md](DESIGN.md) § US 25.

## V4 — Polish 🟡 en cours

**Objectif** : ça brille.

**Livrables**
- [ ] Animations affinées (swing par classe, particules sur boss) — *juice partiel livré :
      télégraphe pulsant, faille, flash de critique, composition qui monte*
- [x] **Sons et SFX** — synthétisés au Web Audio (US 39), puis remplacés par des effets générés
      en `.m4a`, synthèse gardée en repli (`npm run sounds`, macOS requis)
- [x] Achievements — **236 livrés** (207 à l'US 29, 25 pour les nouveautés, 3 pour le Dragon, 1 pour le Sacre), très au-delà des 15-20 cadrés, avec raretés et
      multiplicateurs légers
- [ ] Équilibrage stable après tests — simulateur recalibré (US 27), mais Légende, succès et
      boss télégraphiés n'ont pas eu de passe complète
- [x] Écran de réglages — export / import de save (US 33), interrupteur son et volume (US 39)
- [x] **Décors et bestiaire illustrés** (US 47, puis PR #63) — les cinq biomes en pixel art,
      décors et ennemis
- [x] **Trois déblocages dans l'Arbre** (US 48) — recrutement automatique (45 Gloire), compétence
  Châtiment (120), tier Paladin avec son sprite (480), étalés de la racine au sommet
- [x] **Début de partie raccourci** (US 47) — premier run 8 min 55 → 6 min 16 au simulateur
- [x] **Le Sacre** : achat unique à 1 000 points de Légende, Panthéon à ×1,3 au lieu de ×1,2 et écran
  de jeu consacré
- [x] **Héraut du départ** (US 49) : à l'arrêt de la progression, désigne la Croisade ou la Légende
- [x] **Quêtes** (US 50) : au plus trois succès les plus proches, en bande
- [x] **Mémoire de la vague** (US 51) : un ennemi entamé garde ses PV au rechargement
- [x] **Armée sur le champ de bataille** (US 52) : rangs, figurines et bannières selon les effectifs
- [x] **Visiteur** (US 53) : un passant à attraper : or, actifs prêts ou relique
- [x] **Les Présages** : deux élans (marché, ban de guerre), l'envolée de colombes, premier visiteur à 90 s
- [x] **Rythme en dents de scie** (PR #61) : échelle des cycles, or des boss, Chevalier en zone 4
- [x] **Départ avancé** (PR #62) : proposé sur l'écran de Croisade
- [x] **Succès atteignables** (PR #64) : seuils ramenés à des valeurs jouables
- [x] **« Tout acquérir »** (PR #65) : achète d'un geste tous les nœuds abordables de l'Arbre
- [x] **Trois parties** (PR #66) : trois sauvegardes séparées, choisies dans les Réglages
- [x] **Les Merveilles de l'Arbre** : seize nœuds qui changent une règle et se voient, un arbre qui se
      découvre de proche en proche, une carte « Prochain nœud », les Échos en dernier anneau
      (voir [DESIGN.md](DESIGN.md) § Les Merveilles de l'Arbre)
- [x] **L'Arbre au téléphone** : une branche à la fois, qui pousse vers le haut avec ses noms et ses
      prix ; l'étoile reste sur ordinateur
- [x] **Le Pas de tir** : douze secondes de tir sur cibles mobiles dans un écran à part, le combat
      continuant au-dessus ; le score renforce l'armée de ×1,2 à ×2 pendant 30 s
      (voir [DESIGN.md](DESIGN.md) § Le Pas de tir)
- [x] **Compagnonnages** : six liens payés en or entre deux troupes, fanion commun sur le champ de
      bataille (voir [DESIGN.md](DESIGN.md) § Compagnonnages)
- [x] **Les rôles évoluent** : un seul entraînement par troupe au lieu de trois lignes, et trois rangs
      qui donnent au rôle une technique visible au combat
      (voir [DESIGN.md](DESIGN.md) § Entraînement et évolution des rôles)

**Definition of Done**
- [ ] Au moins une session de tests joueurs externe
- [ ] Plus aucun bug bloquant
- [x] Sons toggleables, réglage du son gardé par appareil

## V5 — Décision ✅ livrée

**Objectif** : le jeu avait beaucoup de systèmes et presque aucun ne demandait une décision.
Constat mesuré, pas ressenti : la politique optimale des actifs était « lancer dès que prêt », la
composition valait ×2,06 sans que rien ne le dise, et l'Arbre classait ses branches au lieu
d'offrir un choix.

> Pistes et rejets argumentés : [ideation/2026-07-29-prochains-gros-morceaux.md](ideation/2026-07-29-prochains-gros-morceaux.md)

**Livrables**
- [x] **Légende** — 2ᵉ couche de prestige, casse le mur de progression (US 28)
- [x] **Arbre refondu** en spécialisations divergentes, sans reconvergence (US 28)
- [x] **Boss télégraphiés** — les actifs ont enfin une décision (US 30)
- [x] **Lecture de composition** — le ×2,06 devient visible (US 31)
- [x] **Pierres de Vœu** — une règle changée contre un renoncement (US 34)
- [x] **La Route** — un carrefour à chaque entrée de zone, trois voies sur cinq (US 41)
- [x] **Conseil du retour** — l'absence produit des décisions, pas du butin (US 37)
- [x] **La Frappe** — sans armée, on frappe à la main, et ça s'améliore (US 38)
- [x] **La Frappe en rythme** : un anneau bat sur l'ennemi, le clic au bon moment suit la force de l'armée, et
  les quatre crans du Tambour de guerre s'ouvrent aux zones 3, 8 et 13
- [x] **La Patine** — une relique portée mûrit ; la jeter coûte sa maturation (US 40)
- [x] **Serments de Croisade** : Arbre fini, on jure une contrainte et une zone ; trois Serments, trois
  niveaux chacun, et un Sceau en bannière sur l'armée qui survit à la Légende
- [x] **L'oiseau gardé** : la bannière se touche, chaque Sceau lui apprend un oiseau qu'elle garde et
  que le joueur relâche quand il veut
- [x] **Application installable** : icône d'onglet, manifeste et service worker ; le jeu s'installe sur l'écran d'accueil et se relance sans réseau
- [x] **Sac de reliques** : la gestion des reliques non portées a son écran, avec une invitation à
  l'ouvrir seulement quand il y a mieux à équiper
- [x] **Sac par sorte** : une place par relique et rareté, fusion sans geste des communes et des rares non
  forgées, deux doubles pour un niveau de forge, fusions et fontes annoncées, places affichées et filtres

**Definition of Done**
- [ ] Aucun système du jeu dont la politique optimale soit un automatisme
- [ ] Deux runs consécutifs se jouent différemment

## Les règles de tour

- [x] Zones 11 à 15, 400 soldats combattent ; un jeton par troupe l'envoie au camp ou la rappelle.
  Le boss de la zone 15 paie le Trésor du tour et l'armée revient.
- [x] Zones 16 à 20, le sablier ; zones 21 à 25, les deux règles ; le cycle recommence ensuite.
- [x] La voie « Le col étroit » au carrefour
  ([plan](plans/2026-12-27-1700-feat-regles-de-tour-plan.md)).

## Idées V5+ (parking)

À reconsidérer après V4 stable. Pas d'engagement.

- ~~Nouvelle couche de prestige (Légende ?)~~ : livrée par l'US 28
- ~~Skill tree alternatif aux meta-upgrades~~ — remonté et livré : l'Arbre de Gloire **est** le
  système de meta-upgrades depuis l'US 16, en vrai graphe depuis l'US 19
- Events temporels (Halloween, Yule)
- Boss optionnels avec drop unique
- ~~Mobile-friendly (responsive)~~ — remonté et livré en V2 (US 8)
- Achievements liés à Steam si portage Tauri/Electron
- Mode New Game+ avec règles modifiées
- Compagnons / familiers passifs
- Localisation EN

## Hypothèses critiques

- ~~Le jeu marche avec une boucle simple sans nécessiter de tactique~~ — **révisée en cours de
  route** : les US 22 et 24 ont introduit affinités, armure et rôles, donc la composition de
  l'armée compte désormais. La mesure d'US 24 le chiffre : ×2,06 pour une composition pensée
  contre ×1,30 pour un empilement d'un seul tier. Ce n'est plus « sans tactique », c'est « la
  tactique est facultative mais récompensée »
- localStorage est suffisant (pas besoin de sync cross-device en V1-V4)
- ~~Le tick à 10 Hz tient sur du mobile bas de gamme~~ — sans objet : le tick est à 800 ms, et le catch-up tick absorbe le throttling des onglets en arrière-plan
- GitHub Pages tient la charge (anonyme, peu de risque)

## Indicateurs de succès (subjectifs)

- Tu y joues toi-même volontiers, sans forcer.
- Un pote externe lance le jeu, comprend la boucle en moins de 2 min, joue 15 min.
- Le code reste lisible jusqu'en V4 (refactor possible mais pas requis).

## Dette et hygiène

- [x] **Éclatement de l'UI terminé** (US 42) — les écrans vivent dans `src/components/`
      (50 composants), `App.svelte` compte environ 3 200 lignes. Frontière CSS documentée dans
      `CLAUDE.md`.
- [x] **Sondes navigateur versionnées** dans `scripts/verif/` — 30 sondes. Elles avaient déjà été
      perdues une fois en vivant dans un répertoire temporaire.
- [ ] **Équilibrage de bout en bout** — le simulateur modélise reliques, actifs, voies et Patine,
      les clics en rythme (`--rythme`) et le rangement du sac (sortes, fusion, fonte).
- [ ] **Session de test joueur externe** — jamais faite.

## Le ralliement de l'Héritage

- [x] Les 400 paysans offerts au départ deviennent des renforts qui arrivent en route : 10 paysans au départ,
  20 soldats en zone 2, 20 chevaliers en zone 4, puis 30 paysans libérés par boss vaincu. L'écran de victoire
  annonce qui arrive. Mesures et pistes écartées dans [DESIGN.md](DESIGN.md).

## Les reliques à pouvoir (SAC-02)

- [x] Trois légendaires pareilles se fondent au toucher en une mythique, qui change une règle de tour selon
  son emplacement. Mesures dans [DESIGN.md](DESIGN.md).
- [x] Le nœud Grand Coffre de l'Arbre porte le sac à 90 places (SAC-01).

## Les familles de reliques

- [x] Porter deux puis quatre reliques d'une famille (Oiseleurs, Meute, Tambours, Pourfendeurs) change les
  oiseaux, le Pas de tir, la Frappe en rythme ou l'annonce du boss. Une pastille par famille compte les
  pièces. Effets et mesures dans [DESIGN.md](DESIGN.md).
- [ ] Hausse de l'écart de forge avec les Tambours complets : à arbitrer (voir DESIGN, « Tout allumé »).

## L'écran des statistiques (V5-12)

Bouton « Stats » dans l'en-tête. Les facteurs des dégâts, de l'or et de la Gloire sont des listes
dans `src/lib/factors.js`, lues à la fois par le combat et par l'écran : ajouter un bonus, c'est
l'ajouter à la liste et lui donner un nom dans `StatsModal.svelte`. Non compté dans les dégâts/s,
comme dans le combat affiché : le coup périodique de la Grande Charge.

## Les Cieux en guerre

- [x] Sixième biome, acheté 100 points de Légende, et sa règle du Jugement : 5 zones illustrées,
  25 ennemis et 5 boss. Nombres dans [DESIGN.md](DESIGN.md).

## Les lots de la Légende et du confort

- [x] **Redistribution du Panthéon** une fois par Légende, et points dépensés par 10 (PR #98)
- [x] **Entraîner et forger au maximum** d'un geste (PR #95, PR #99)
- [x] **24 sortes de reliques**, et les reliques portées attirent leur sorte au butin (PR #97)
- [x] **Troupes de Légende** : débloquées 100 points de Légende, niveaux 13 à 16 payés en or, quatrième
  étoile, costume et pouvoir (PR #101, #103, #109, #111)
- [x] **Départ choisi** : sa zone de départ, achetée 100 points de Légende (PR #104)
- [x] **En-tête compact** au téléphone (PR #105)
- [x] **Légende en trois onglets** : Entrer, Troupes, Panthéon (PR #106)
- [x] **Écho au maximum** d'un geste dans l'Arbre (PR #107)
- [x] **25 succès** pour les nouveautés (PR #108)
- [x] **Scènes des pouvoirs** tenues dans la zone de combat (PR #112)

## La Horde

- [x] Après la première Légende, dès que l'armée abat un ennemi d'un seul coup, les vagues restantes de la
  zone arrivent ensemble, en un seul combat ; le boss reste seul. Règles dans [DESIGN.md](DESIGN.md).

## Le Dragon

- [x] Sixième troupe, débloquée 100 points de Légende et gardée pour toujours : une seule bête, trois
  tailles, un souffle qui enflamme l'ennemi. Deux succès. Nombres dans [DESIGN.md](DESIGN.md).
- [x] Il naît d'un œuf et grandit en avalant les boss vaincus (plus d'or) ; il avale des reliques du sac
  pour des écailles gardées à la Croisade et à la Légende.
- [x] Chaque boss avalé multiplie les dégâts de toute l'armée au taux du Panthéon (×1,2, ×1,3 avec Le
  Sacre), jusqu'à 60 boss : 100 points dans le Dragon pèsent enfin face à 100 points de Panthéon.
- [x] Dès l'éclosion, une troupe débloquée monte sur son dos et change le souffle ; choix gratuit, gardé à
  la Croisade et à la Légende. Un succès.
