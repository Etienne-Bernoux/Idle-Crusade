---
title: L'oiseau gardé - Plan
type: feat
date: 2026-12-27
topic: oiseau-garde
artifact_contract: ce-unified-plan/v1
product_contract_source: ce-brainstorm
execution: code
---

# L'oiseau gardé - Plan

## Goal Capsule

- **Objectif :** un Serment tenu rapporte au joueur quelque chose qu'il active lui-même et qui se voit, sans aucun bonus permanent.
- **Moyen :** l'étendard planté derrière l'armée devient un bouton, qui garde un oiseau visiteur pour le relâcher au moment choisi (KTD1, KTD2).
- **Ordre d'autorité :** les décisions d'Etienne (Key Decisions), puis les exigences R1 à R15, puis les KTD, puis les hypothèses de ce plan. Les seuils, libellés et durées restent à son jugement.
- **Conditions d'arrêt :** s'arrêter et rendre compte si R14 échoue encore au dernier cran de KTD9, si l'échec vient du Corbeau (que la durée d'un Élan ne corrige pas), ou si une cible de Serment bouge au banc.
- **Profil d'exécution :** une seule PR. U1 et U2 viennent d'abord, parce que la mesure peut changer la durée affichée au joueur.
- **Livraison :** l'exécutant mène l'intégration complète et ouvre la PR ; Etienne la relit et la fusionne.
- **Bloquants ouverts :** aucun.

---

## Product Contract

**Product Contract preservation :** R1 à R15, F1 à F3 et AE1 à AE6 inchangés. Les six questions renvoyées au plan sont résolues plus bas ; la seule qui touche une exigence est le Corbeau inutile, cas limite de R12 (KTD5).

### Summary

Un joueur qui a tenu un Serment peut garder sur sa bannière l'oiseau propre à ce Serment, puis le relâcher d'un toucher quand il le décide, devant un boss par exemple.
Hors de ce pouvoir, la bannière est un jouet : la toucher fait réagir l'armée, sans aucun chiffre.

### Problem Frame

Un Sceau n'est aujourd'hui qu'un étendard affiché, sans effet (`docs/DESIGN.md`, section des Serments).
Une fois l'or et les trois étoiles obtenus, plus rien ne donne envie de jurer.
Etienne a écarté tout multiplicateur permanent : il repousserait le mur de fin de partie au lieu de créer un nouveau tour de la boucle « dur, puis un déblocage qui relance ».
Les Élans des visiteurs existent déjà mais tombent au hasard, souvent loin du boss où ils serviraient.

### Key Decisions

- **Un oiseau par Serment** : Pèlerin l'Aigle, Solde le Coq, Mains nues le Corbeau. Governs R4. (session-settled: user-directed — chosen over une bannière où n'importe quel Sceau garde n'importe quel oiseau : les trois Serments deviendraient interchangeables)
- **Le Corbeau plutôt que la Colombe pour Mains nues.** Governs R4, R12. (session-settled: user-directed — chosen over la Colombe et sa capture en chaîne : un mini-jeu à déclencher, trop lourd sur téléphone)
- **Bannière au repos sous Serment.** Governs R9. (session-settled: user-directed — chosen over une bannière qui sert partout : il aurait fallu remesurer les cibles des trois Serments)
- **L'oiseau se pose tout seul.** Governs R5. (session-settled: user-directed — chosen over une fenêtre de quelques secondes pour toucher la bannière : un second geste rapide vers une cible de 44 px, injouable à 5 ans)
- **Si le banc montre un raccourcissement trop fort, l'Élan gardé dure moins.** Governs R14. (session-settled: user-directed — chosen over l'interdiction du cumul avec les compétences : on retirerait le moment où tout explose à l'écran, par une règle cachée)
- **Le niveau du Sceau allonge la garde, jamais la puissance.** Governs R10, R11. (session-settled: user-approved — chosen over une seconde place sur la bannière à l'or : deux oiseaux à volonté doublent le risque de cumul)

### Requirements

**La bannière-jouet**

- R1. Dès qu'un joueur possède un Sceau, un seul étendard derrière l'armée est tapable, quel que soit le nombre de Sceaux possédés.
- R2. Toucher la bannière vide fait réagir l'armée, à volonté, sans dégât, sans or et sans recharge.
- R3. La bannière reste tapable à 375 px de large, avec une cible d'au moins 44 px.

**Garder un oiseau**

- R4. Chaque Serment tenu apprend à la bannière un oiseau : Pèlerin l'Aigle, Solde le Coq, Mains nues le Corbeau.
- R5. Quand le joueur attrape un oiseau que sa bannière sait garder et que la bannière est vide, l'oiseau s'y pose au lieu de produire son effet.
- R6. La bannière n'a qu'une place : tant qu'elle est occupée, tout oiseau attrapé produit son effet comme aujourd'hui.
- R7. L'oiseau gardé est visible sur la bannière tant qu'il y reste.
- R8. La bannière se vide à chaque départ en Croisade.
- R9. Pendant un Serment, la bannière ne garde aucun oiseau et reste un jouet au sens de R2.

**Durée de garde**

- R10. Avec un Sceau de bois, l'oiseau non relâché s'envole sans effet quand le prochain boss tombe ; avec un Sceau d'argent ou d'or, il reste jusqu'à la fin de la Croisade.
- R11. Le Sceau d'or et les étoiles n'ajoutent que du spectacle au relâcher, jamais de durée, de puissance ni de place.

**Relâcher**

- R12. Toucher la bannière occupée relâche l'oiseau, qui produit alors l'effet qu'il aurait eu à la capture : Élan de l'Aigle, Élan du Coq, recharge des compétences pour le Corbeau.
- R13. La Colombe ne se garde jamais.

**Équilibrage**

- R14. La bannière ne raccourcit pas une Croisade au-delà de la borne de 15 % déjà verrouillée pour les visiteurs, mesurée en durée de run sur 200 graines, et aucune borne existante n'est relâchée.
- R15. Garder un oiseau ne décale pas l'arrivée du visiteur suivant.

### Key Flows

- F1. Garder puis relâcher
  - **Trigger :** en Croisade libre, le joueur attrape l'oiseau de l'un de ses Sceaux, bannière vide.
  - **Steps :** l'oiseau se pose sur la bannière ; le joueur continue ; devant un boss, il touche la bannière ; l'effet part.
  - **Covered by :** R4, R5, R7, R12
- F2. Bannière occupée
  - **Trigger :** un second oiseau est attrapé alors que la bannière en porte un.
  - **Steps :** le second oiseau produit son effet tout de suite ; le premier reste posé.
  - **Covered by :** R6
- F3. Sous Serment
  - **Trigger :** le joueur a juré un Serment pour cette Croisade.
  - **Steps :** tout oiseau attrapé produit son effet tout de suite ; toucher la bannière fait réagir l'armée.
  - **Covered by :** R2, R9

### Acceptance Examples

- AE1. **Covers R4, R5.** Avec le seul Sceau du Pèlerin et une bannière vide, attraper l'Aigle le pose sur la bannière sans Élan ; attraper le Coq lance son Élan comme aujourd'hui.
- AE2. **Covers R10.** Avec un Sceau de bois, un Aigle gardé en zone 3 et non relâché disparaît à la chute du boss de la zone 3. Avec un Sceau d'argent, il est encore là en zone 6.
- AE3. **Covers R6, R12.** Aigle posé, le joueur attrape un second Aigle : l'Élan part tout de suite. Il touche ensuite la bannière : un nouvel Élan part et la bannière est vide.
- AE4. **Covers R8.** Un Coq gardé au moment de partir en Croisade n'est plus sur la bannière au début de la suivante.
- AE5. **Covers R9.** Sous le Serment de la Solde, un joueur qui possède le Sceau du Pèlerin attrape l'Aigle : l'Élan part tout de suite, la bannière reste vide.
- AE6. **Covers R13.** Avec les trois Sceaux, attraper la Colombe lance sa capture en chaîne comme aujourd'hui.

### Success Criteria

- Un enfant de 5 ans comprend sans explication « j'ai attrapé l'oiseau, il est sur mon drapeau, je le lâche ».
- Les cibles des trois Serments calées au banc ne bougent pas.

### Scope Boundaries

- Aucun multiplicateur permanent, aucun nouveau chiffre affiché en permanence.
- Pas de seconde place sur la bannière.
- « La cire qui se recoule » (rejurer un Serment déjà en or) : hors périmètre, elle change la règle des cibles.
- « La Trêve » et « Touche l'étendard » comme récompenses à part : non retenues ici, la seconde survit comme socle (R2).
- Aucune modification des cibles ni des règles des Serments.

**Considéré et non construit**

- Un avertissement, dans la fenêtre de départ, qu'un oiseau gardé sera perdu : la perte est petite et la règle s'apprend en une fois. À revoir si Etienne ou l'enfant s'en plaint.
- Une ligne « l'oiseau s'est envolé » dans le résumé de retour d'absence : la bannière vide le montre déjà. À revoir si la disparition passe pour un bug.
- Une confirmation avant de relâcher : elle casserait le geste unique. À revoir si les relâchers par erreur sont fréquents.

### Deferred to Follow-Up Work

- Validation à l'usage avec l'enfant des choix réservés (taille et place de l'étendard, libellés, force du spectacle), inscrite au backlog par U5.

### Dependencies / Assumptions

- Le simulateur ne modélise pas encore un Élan déclenché au moment choisi : R14 ne se prouve qu'après l'avoir étendu.
- Un seul Élan tourne à la fois aujourd'hui ; ce plan ne change pas cette règle.

### Outstanding Questions

Aucune question ouverte. Les six questions renvoyées au plan sont tranchées ici :

| Question | Réponse |
|---|---|
| Stratégie de relâcher jouée par le banc | KTD8 |
| Raccourcissement si R14 échoue | KTD9 |
| Bannière unique avec plusieurs Sceaux | KTD1 |
| Corbeau relâché alors que tout est prêt | KTD5 |
| Envol de l'oiseau de bois | KTD6 |
| Spectacle de l'or et des étoiles | KTD7 |

### Sources / Research

- `docs/ideation/2026-12-26-recompense-des-sceaux-ideation.html` : idéation classée, idée 1 retenue avec l'idée 2 comme socle.
- `src/lib/elan.js` : Coq or ×5 pendant 24 s, Aigle armée ×4 pendant 16 s.
- `src/lib/visiteur.js` : la Colombe n'est pas un Élan.
- `src/lib/serments.js` : niveaux de Sceau et cibles.
- `src/components/ArmyRanks.svelte` : étendards affichés mais intouchables, animations d'armée existantes ; la zone de l'armée fait environ 75 px de haut à 375 px.
- `src/lib/content.js` : un boss paie 95 % de l'or de sa zone, ce qui pèse sur un Coq relâché devant lui.
- `scripts/simulate.mjs` et `scripts/simulate.test.js` : banc des invariants, 200 graines.
- `src/App.svelte` : `attraperVisiteur` (effets à la capture), `applyOneTick` (chute du boss, direct et rattrapage), `doPrestige` et `doLegende` (départs), `state` et `hydrate` (sauvegarde).
- `docs/solutions/patterns/svelte-dependances-cachees.md`, `docs/solutions/patterns/verifier-le-responsive-vraiment.md`, `docs/solutions/patterns/idle-game-tick-and-popups.md` : pièges déjà payés, repris dans U3, U4 et U5.

---

## Planning Contract

### Key Technical Decisions

- KTD1. **Un étendard actif, les autres en décor.** Tous les Sceaux restent plantés, comme les sondes et les scénarios existants le vérifient. Un seul est un `<button>`, à une place fixe, un peu plus grand. Occupé, il porte l'emblème du Serment de l'oiseau gardé ; vide, celui du meilleur Sceau (niveau, puis étoiles, puis ordre du catalogue). La place ne dépend jamais du Sceau montré : la cible d'un enfant ne bouge pas. Governs R1, R3, R7.
- KTD2. **Les règles vivent dans un module pur, `src/lib/banniere.js`.** Il répond à quatre questions : cet oiseau se pose-t-il, reste-t-il après une chute de boss, peut-il partir maintenant, que garder d'une sauvegarde. Le jeu et le banc l'appellent tous les deux, sinon le banc mesurerait une autre règle que celle jouée. L'oiseau de chaque Serment est un champ `oiseau` du catalogue `SERMENTS`, pas une seconde table. Governs R4, R5, R6, R9, R10, R13. (session-settled: user-directed — instancie « un oiseau par Serment » ; chosen over une bannière où n'importe quel Sceau garde n'importe quel oiseau : les trois Serments deviendraient interchangeables)
- KTD3. **L'état gardé est le seul identifiant de l'oiseau.** Durée de garde et spectacle se lisent sur le Sceau de son Serment au moment voulu. Le champ de sauvegarde `oiseauGarde`, `null` par défaut, est additif : `SAVE_VERSION` reste à 6. Au chargement, un identifiant inconnu, un oiseau sans son Sceau ou un oiseau sous Serment devient `null`. Governs R7, R8, R9.
- KTD4. **Un seul chemin d'effet pour capturer et relâcher.** L'effet de l'Aigle, du Coq et du Corbeau sort de `attraperVisiteur` dans une fonction commune. Un relâcher pendant un Élan le remplace, exactement comme une capture aujourd'hui. Governs R6, R12.
- KTD5. **Un Corbeau inutile ne part pas.** Si toutes les compétences débloquées sont prêtes, le toucher ne consomme pas l'oiseau : il sautille, l'armée réagit et un message court dit que tout est déjà prêt. Seules les compétences débloquées comptent, car une compétence verrouillée est toujours notée prête dans l'état. Le joueur n'est jamais coincé : le Cri de Guerre est débloqué dès la zone 1, le lancer suffit. Governs R12.
- KTD6. **L'envol se voit sur l'écran de victoire.** À la chute du boss, l'oiseau de bois quitte l'état dans la branche commune au direct et au rattrapage. En direct, l'écran de transition ajoute une ligne avec son image, « L'aigle s'est envolé ! », à côté des autres faits du boss. Le boss en cours au moment de la capture compte comme le prochain. Governs R10.
- KTD7. **Le spectacle s'additionne par paliers.** Bois et argent : l'oiseau vole de la bannière vers l'ennemi. Or : même vol, plus une gerbe de plumes dorées et la charge de l'armée. Chaque étoile ajoute une gerbe, trois au plus. La scène passe par `WonderScene`, qui ne capte aucun toucher. Avec `prefers-reduced-motion`, seule l'annonce reste. Governs R11.
- KTD8. **Le banc joue deux façons de relâcher, à deux moments de la partie.** Le joueur simulé a les trois Sceaux en or, donc la garde la plus longue.
  - *Premier boss* : relâche dès le premier boss qui suit la pose.
  - *Garder pour le mur* : relâche au premier boss dont le combat dépasse la durée de l'Élan.
  - Dans les deux cas, face au boss choisi, l'Aigle attend le Cri s'il revient avant la fin estimée du combat et part tout de suite sinon ; le Coq part quand la fin estimée tient dans l'Élan ; le Corbeau part dès qu'une compétence recharge. Un oiseau qui n'a pas trouvé son moment attend le boss suivant.
  - *Arbre vide* : les six premières Croisades de `campagne`, comparées à la carrière sans visiteur. C'est le joueur qui garde ses Sceaux après une Légende.
  - *Arbre complet* : une Croisade libre avec le butin hérité, en temps jusqu'à une zone fixe, volée du Pas de tir et faille de boss actives dans les deux parties comparées. La zone est la plus profonde que toutes les parties de référence atteignent. Une durée jusqu'au mur ne vaut rien ici : franchir le mur allonge la Croisade et cacherait le gain.
  - Governs R14.
- KTD9. **La durée ne baisse que si la mesure l'impose.** Si un rapport descend sous 0,85, l'Élan relâché garde la plus grande fraction de sa durée, par huitièmes, qui tient la borne sur 200 graines. Une seule constante dans `src/lib/elan.js` la porte, et l'Élan note qu'il vient de la bannière pour que sa jauge et sa reprise de sauvegarde lisent la bonne durée. Si un Élan du même nom a encore plus de temps devant lui, le toucher est refusé et l'oiseau reste, comme en KTD5. Si la borne tient à pleine durée, rien de tout cela n'est écrit. Governs R14. (session-settled: user-directed — instancie « l'Élan gardé dure moins » ; chosen over l'interdiction du cumul avec les compétences : on retirerait le moment où tout explose à l'écran, par une règle cachée)

### High-Level Technical Design

Ces schémas donnent la direction à relire, pas une spécification à recopier.

Cycle de vie de la bannière, en Croisade libre :

```mermaid
stateDiagram-v2
  [*] --> SansBanniere
  SansBanniere --> Vide: premier Sceau
  Vide --> Vide: toucher, l'armée réagit
  Vide --> Occupee: capture d'un oiseau appris
  Occupee --> Occupee: autre capture, effet immédiat
  Occupee --> Occupee: Corbeau inutile, refus
  Occupee --> Vide: toucher, effet et spectacle
  Occupee --> Vide: boss vaincu, Sceau de bois
  Occupee --> Vide: départ en Croisade ou Légende
```

Décision à la capture :

```mermaid
flowchart TB
  A["Oiseau attrapé"] --> B{"Serment en cours ?"}
  B -->|oui| E["Effet immédiat"]
  B -->|non| C{"Un Sceau possédé apprend cet oiseau ?"}
  C -->|non| E
  C -->|oui| D{"Bannière vide ?"}
  D -->|non| E
  D -->|oui| P["L'oiseau se pose, sauvegarde"]
```

Qui dépend de quoi :

```mermaid
flowchart TB
  S["serments.js : champ oiseau, niveau, étoiles"] --> B["banniere.js : règles pures"]
  B --> App["App.svelte : état, capture, toucher, boss, départ, sauvegarde"]
  B --> Sim["simulate.mjs : relâchers simulés"]
  App --> R["ArmyRanks.svelte : étendard actif"]
  R -->|toucher| App
  App --> W["WonderScene.svelte : spectacle"]
  Sim --> T["simulate.test.js : borne R14"]
```

### Impact sur le reste du jeu

- **Toucher l'ennemi** : l'étendard est voisin du bouton de Frappe, pas à l'intérieur ; un toucher sur l'un ne doit jamais déclencher l'autre.
- **Accessibilité** : la racine d'`ArmyRanks` est `aria-hidden` et sans pointeur. Ces attributs descendent sur l'armée et les étendards de décor, sinon le bouton serait invisible aux lecteurs d'écran et intouchable.
- **Sauvegarde** : trois chemins l'écrivent (pose, relâcher, chute de boss). L'export et l'import passent par la même lecture.
- **Statistiques et jauge d'Élan** : inchangées, elles lisent déjà l'Élan en cours.

### Assumptions

Choix faits sans Etienne, le plus simple pour un enfant de 5 ans et le plus sûr pour l'équilibre. Il peut les renverser à la relecture.

- « Un seul étendard tapable » (R1) n'impose pas d'effacer les autres (KTD1).
- Le Corbeau inutile est refusé plutôt que perdu (KTD5).
- À trois Sceaux sur téléphone, les étendards de décor peuvent passer en partie derrière l'étendard actif : la cible de 44 px prime.
- L'écran de Serment dit quel oiseau chaque Serment apprend. Sans cela, rien ne donne envie de jurer avant d'avoir gagné.
- R14 compare « visiteurs et bannière » à « aucun visiteur », comme la borne existante. Si les visiteurs seuls passent déjà sous 0,85 avec l'Arbre complet, moment jamais mesuré, la borne porte alors sur l'apport de la bannière (avec contre sans, visiteurs dans les deux cas) et l'écart est signalé dans `docs/DESIGN.md` et la PR.

### Risques

| Risque | Parade |
|---|---|
| Le cumul Aigle, Cri, volée et faille atteint ×25,6 un court instant | Mesuré par KTD8, corrigé par KTD9 |
| Un test de borne vert parce que l'oiseau n'est jamais relâché | U2 exige un nombre minimal de relâchers par stratégie |
| Le bouton de tir ou l'ennemi recouvre la cible à 375 px | U3 vérifie le point touché réel sur toute la cible, armée vide comprise |
| La mesure allonge `npm test` et casse la boucle courte de 3 min | Réutiliser les Croisades déjà calculées par la carrière ; relever la durée avant et après |
| Bornes déjà minces hors des graines par défaut (Solde sur `SEED_SET=3`, Compagnonnages sur `SEED_SET=2`) | Juger R14 sur les graines par défaut, ne pas toucher aux bornes existantes |

---

## Implementation Units

### U1. Règles pures de la bannière

- **Goal :** décider, sans interface, quel oiseau se pose, combien de temps il reste et s'il peut partir.
- **Requirements :** R4, R5, R6, R9, R10, R13 ; KTD2, KTD3, KTD5.
- **Dependencies :** aucune.
- **Files :** `src/lib/banniere.js`, `src/lib/banniere.test.js`, `src/lib/serments.js`, `src/lib/serments.test.js`.
- **Approach :** ajouter `oiseau` à chaque entrée de `SERMENTS` avec les identifiants de `VISITEURS`. Le module reçoit tout en argument (Sceaux, Serment en cours, oiseau gardé, compétences débloquées) et ne lit aucun état global. Il choisit aussi l'étendard actif de KTD1.
- **Patterns to follow :** `src/lib/visiteur.js` et `src/lib/elan.js` pour la forme ; `elanRepris` pour la relecture prudente d'une sauvegarde.
- **Test scenarios :**
  - Covers AE1. Sceau du Pèlerin seul, bannière vide : l'Aigle se pose, le Coq et le Corbeau non.
  - Covers AE3. Bannière occupée : un second Aigle ne se pose pas.
  - Covers AE5. Serment de la Solde en cours, Sceau du Pèlerin possédé : l'Aigle ne se pose pas.
  - Covers AE6. Trois Sceaux : Colombe, oie et héron ne se posent jamais.
  - Covers AE2. À la chute d'un boss, l'oiseau part avec un Sceau de bois, reste avec l'argent et avec l'or.
  - Record sous la première cible : pas de Sceau, donc aucun oiseau appris.
  - Corbeau : refusé si toutes les compétences débloquées sont prêtes ; accepté dès qu'une seule recharge ; une compétence verrouillée ne change rien.
  - Étendard actif : meilleur Sceau à vide, égalité départagée par les étoiles puis l'ordre du catalogue, Sceau de l'oiseau une fois occupé, aucun sans Sceau.
  - Relecture : identifiant inconnu, type inattendu, oiseau sans son Sceau et oiseau sous Serment donnent `null` ; un oiseau valide est conservé.
- **Verification :** chaque règle citée a un test qui échoue si on la retire.

### U2. Mesure et borne au banc

- **Goal :** savoir, avant toute interface, si garder un oiseau raccourcit trop une Croisade.
- **Requirements :** R14, R15 ; KTD8, KTD9.
- **Dependencies :** U1.
- **Files :** `scripts/simulate.mjs`, `scripts/sample.mjs`, `scripts/simulate.test.js`, `docs/DESIGN.md` ; seulement si KTD9 s'applique : `src/lib/elan.js`, `src/lib/elan.test.js`, `src/components/Elan.svelte`.
- **Approach :** ajouter au simulateur une option de bannière qui nomme la stratégie de relâcher. Elle appelle `src/lib/banniere.js` et ne consomme aucun tirage supplémentaire, pour que les parties comparées voient les mêmes visiteurs. La mesure à Arbre complet réutilise les Croisades de la carrière et la transmission de butin de `mesurerSerments`. Trois séries par moment : sans visiteur, visiteurs seuls, visiteurs et bannière. Le tableau de `docs/DESIGN.md` donne durées, rapports et front atteint ; le front est rapporté sans nouvelle borne.
- **Execution note :** mesurer d'abord à pleine durée. N'écrire la constante de KTD9 qu'après un échec constaté, et consigner le rapport qui l'a imposée.
- **Patterns to follow :** l'option `tir` et `bancVisiteurs` dans `scripts/simulate.mjs` ; le test « les visiteurs, élans compris » dans `scripts/simulate.test.js`.
- **Test scenarios :**
  - Arbre vide, six Croisades, chaque stratégie : rapport d'au moins 0,85 à chaque Croisade.
  - Arbre complet, zone fixe, chaque stratégie : rapport d'au moins 0,85, toutes les parties de référence arrivant à la zone.
  - Preuve que la mesure porte : chaque stratégie pose et relâche des oiseaux en nombre non nul, pour chacun des trois.
  - Covers R15. À graine égale, la suite des visiteurs et leurs délais sont identiques avec et sans bannière sur les battements communs.
  - Option absente : le résultat d'une partie est identique à celui d'avant.
  - Si KTD9 s'applique : la jauge part pleine, une reprise de sauvegarde ne rallonge pas l'Élan, et un Élan du même nom plus long fait refuser le relâcher.
- **Verification :** les bornes existantes passent sans modification, les cibles des Serments ne bougent pas, et le tableau de `docs/DESIGN.md` porte la commande qui l'a produit.

### U3. La bannière-jouet

- **Goal :** toucher l'étendard fait réagir l'armée, partout et tout le temps.
- **Requirements :** R1, R2, R3, R9 ; KTD1.
- **Dependencies :** U1.
- **Files :** `src/components/ArmyRanks.svelte`, `src/App.svelte`, `features/banniere/banniere.feature`, `features/banniere/banniere.steps.js`, `features/vocabulaire.json`, `features/INVENTAIRE.md`, `scripts/verif/serments.mjs`, `scripts/verif/README.md`.
- **Approach :** l'étendard actif devient un bouton natif dont la zone tactile garde 44 px même quand l'armée est vide et que son bloc n'a pas de hauteur. Le toucher enchaîne les sauts existants des rangs, le rebond de l'étendard et un petit son déjà livré ; aucun chiffre ne s'affiche. Armée vide : seul l'étendard réagit. Sous `prefers-reduced-motion`, une brève lueur remplace le mouvement. Le bouton ne porte pas de texte visible : l'armée est retournée en miroir sur téléphone.
- **Patterns to follow :** `hop` et `lunge` dans `src/components/ArmyRanks.svelte` ; le bouton natif de `src/components/BoutonTir.svelte` ; passer les dépendances réactives en argument.
- **Test scenarios :**
  - Un, deux puis trois Sceaux : autant d'étendards plantés, un seul bouton, à la même place à chaque fois.
  - Aucun Sceau : aucun bouton.
  - À 375, 768, 1100 et 1280 px, armée vide puis nombreuse : cible d'au moins 44 sur 44 px, entièrement à l'écran, et le point touché au centre comme près des bords est bien le bouton.
  - Dix touchers rapides sans armée : or, vie de l'ennemi, points de rythme et compétences inchangés, et le bouton répond toujours.
  - Sous Serment, toucher la bannière fait réagir l'armée.
  - Le bouton est atteignable au clavier et porte un nom accessible.
  - Mouvement réduit : aucun saut, la lueur apparaît.
- **Verification :** scénarios `@navigateur` du domaine et sonde `serments.mjs` verts ; les contrôles existants sur le nombre, la taille et la place des étendards passent sans être assouplis.

### U4. Garder et relâcher

- **Goal :** attraper, voir l'oiseau se poser, le relâcher au moment choisi.
- **Requirements :** R4, R5, R6, R7, R8, R9, R12, R13, R15 ; F1, F2, F3 ; KTD3, KTD4, KTD5.
- **Dependencies :** U1, U2, U3.
- **Files :** `src/App.svelte`, `src/components/ArmyRanks.svelte`, `src/components/SermentPicker.svelte`, `src/lib/save.js`, `src/lib/save.test.js`, `features/banniere/banniere.feature`, `features/banniere/banniere.steps.js`, `features/INVENTAIRE.md`, `scripts/verif/visiteur.mjs`, `scripts/verif/README.md`, `SPEC.md`, `docs/DESIGN.md`.
- **Approach :** la capture consulte U1 avant de produire l'effet. À la pose, l'oiseau arrive en volant sur l'étendard et l'annonce dit où est l'oiseau et jusqu'à quand : « jusqu'au prochain boss » en bois, « jusqu'à la fin de la Croisade » au-delà. L'étendard occupé montre l'oiseau en grand et bat doucement pour appeler le toucher. Le nom accessible du bouton passe de « faire réagir l'armée » à « relâcher » suivi de l'oiseau. Croisade et Légende vident la bannière. `docs/DESIGN.md` et `SPEC.md` cessent de dire qu'un Sceau n'a aucun effet et gardent « aucun bonus permanent ».
- **Patterns to follow :** le pouls d'appel de `src/components/BoutonTir.svelte` ; l'ordre de restauration de `hydrate` (Sceaux et Serment avant l'oiseau) ; `window.__visiteur` dans `scripts/verif/visiteur.mjs` pour forcer un passant.
- **Test scenarios :**
  - Covers AE1. Sceau du Pèlerin seul : l'Aigle se pose sans Élan, le Coq lance le sien.
  - Covers AE3. Aigle posé, second Aigle attrapé : Élan immédiat et Aigle toujours posé ; toucher ensuite relance un Élan complet et vide la bannière.
  - Covers AE4. Coq gardé, départ en Croisade : bannière vide. Même contrôle après une Légende.
  - Covers AE5. Sous le Serment de la Solde : effet immédiat, bannière vide.
  - Covers AE6. Trois Sceaux, Colombe attrapée : capture en chaîne comme aujourd'hui.
  - Corbeau, une compétence en recharge : relâché, tout redevient prêt. Tout déjà prêt : l'oiseau reste et le message s'affiche.
  - Deux touchers très rapprochés sur un oiseau posé : un seul effet, le second toucher n'est qu'un jeu.
  - Rechargement avec un oiseau posé : il est encore là. Ancienne sauvegarde sans le champ : bannière vide, aucune erreur.
  - Export puis import : l'oiseau gardé est conservé.
  - L'écran de Serment nomme l'oiseau de chaque Serment, sans débordement à 375 px.
- **Verification :** F1, F2 et F3 se jouent dans le navigateur à 375 et 1280 px ; les scénarios existants du visiteur passent inchangés.

### U5. Envol du bois et spectacle de l'or

- **Goal :** la perte se comprend, et un meilleur Sceau se voit au relâcher.
- **Requirements :** R10, R11 ; KTD6, KTD7.
- **Dependencies :** U4.
- **Files :** `src/App.svelte`, `src/components/WonderScene.svelte`, `features/banniere/banniere.feature`, `features/banniere/banniere.steps.js`, `features/INVENTAIRE.md`, `scripts/verif/visiteur.mjs`, `scripts/verif/README.md`, `SPEC.md`, `docs/DESIGN.md`, `docs/ROADMAP.md`, `docs/BACKLOG.md`.
- **Approach :** retirer l'oiseau de bois dans la branche de chute de boss que partagent le direct, le rattrapage et les victoires à la Frappe. La scène de relâcher reçoit l'oiseau et une intensité tirée du Sceau : elle ne touche à aucun chiffre. Ajouter à `docs/BACKLOG.md` une entrée de la série `SER` pour les choix réservés à Etienne.
- **Patterns to follow :** le tableau `feats` et `playScene` de `src/App.svelte` ; les scènes `charge` et `coins` de `src/components/WonderScene.svelte` ; nettoyage par `later()`.
- **Test scenarios :**
  - Covers AE2. Bois : Aigle gardé en zone 3, boss vaincu, la ligne d'envol s'affiche et la bannière est vide sans Élan de l'Aigle. Argent : toujours posé en arrivant en zone 6.
  - Bois, boss vaincu pendant un rattrapage d'absence : bannière vide, aucune ligne en retard ni erreur.
  - Oiseau attrapé pendant le combat du boss : il s'envole à la chute de ce boss.
  - Relâcher en argent, en or, puis en or à trois étoiles : une scène, une gerbe, quatre gerbes ; durée et puissance de l'Élan identiques dans les trois cas.
  - Mouvement réduit : aucune scène, l'annonce reste.
  - La scène ne capte aucun toucher et disparaît du document une fois finie.
- **Verification :** l'écran de victoire reste lisible à 375 px avec un Sceau gagné ou une relique affichés, et ses voies restent touchables sans défiler.

---

## Verification Contract

| Porte | Ce qu'elle prouve | Quand |
|---|---|---|
| `npm run build` et `npm test` | règles pures, sauvegarde, banc à 200 graines, scénarios de logique | à chaque unité |
| `scripts/verif/serments.mjs` | étendard actif, cible de 44 px, décor intact | U3, puis si `ArmyRanks` change |
| `scripts/verif/visiteur.mjs` | pose, relâcher, envol, spectacle | U4 et U5 |
| `npm run features:navigateur`, dossier `features/banniere` | parcours joueur R1 à R13 | U3, U4 et U5 |
| Toutes les sondes et tous les scénarios `@navigateur` | non-régression, dont `compagnons`, `tir`, `mobile`, `armee`, `presages` | une seule fois, à l'intégration |

- Boucle courte : trois minutes au plus, avec une ou deux sondes du domaine touché. La passe complète dure environ 26 minutes et ne se joue qu'avant d'ouvrir la PR.
- Le banc ne se relance à la main que pour U2, ou si une constante d'équilibrage change ensuite.
- Un nouveau scénario ou contrôle de sonde ne compte qu'après l'avoir vu échouer sans le code qu'il protège.
- Le chemin de Playwright se passe en argument, comme l'explique `scripts/verif/README.md`.

---

## Definition of Done

- R1 à R15 tenues ; AE1 à AE6 couverts chacun par au moins un test ou un scénario.
- R14 prouvée par un test permanent sur 200 graines, aucune borne existante modifiée, tableau de mesure dans `docs/DESIGN.md`.
- F1 joué à 375 px dans le vrai jeu, avec capture d'écran de l'oiseau posé et du relâcher.
- Chaque règle visible a son scénario Gherkin, livré dans le même commit.
- `SPEC.md`, `docs/DESIGN.md`, `docs/ROADMAP.md`, `docs/BACKLOG.md`, `features/INVENTAIRE.md` et `scripts/verif/README.md` disent ce que fait le jeu.
- Les hypothèses de ce plan sont listées dans la PR comme choix à valider par Etienne.
- Aucun commentaire dans le code, aucun reste d'essai abandonné : stratégie de banc non retenue, constante de KTD9 inutilisée, style ou scène orphelins.
