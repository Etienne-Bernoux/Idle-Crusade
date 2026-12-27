---
title: Le sac par sorte - Plan
type: feat
date: 2026-12-27
topic: sac-par-sorte
artifact_contract: ce-unified-plan/v1
product_contract_source: ce-brainstorm
execution: code
---

# Le sac par sorte - Plan

## Goal Capsule

- **Objectif :** un joueur dont le sac est bien rempli le lit d'un coup d'oeil, ne perd plus de relique sans le savoir, et trouve un usage à ses doubles jusqu'au bout.
- **Moyens :** un sac compté par sorte et rangé par une seule fonction pure (KTD1, KTD2), un rang mythique lancé par le joueur (KTD6), un noeud à 90 places (KTD9).
- **Autorité produit :** Etienne. Les seuils, prix, libellés et le multiplicateur du rang mythique restent à son jugement.
- **Ordre d'autorité :** les R pour ce que voit le joueur, les KTD pour le mécanisme, puis les unités. `CLAUDE.md` et `features/README.md` s'appliquent partout.
- **Conditions d'arrêt :** s'arrêter et rendre compte, sans relâcher de borne ni changer un réglage existant, si une borne de `scripts/simulate.test.js` tombe à la fin de U2, de U4 ou de U7. Seul repli permis : celui de KTD7.
- **Profil d'exécution :** une seule PR pour ce lot, huit unités dans l'ordre, un commit au moins par unité. Le simulateur (U2) passe avant toute unité qui ajoute de la puissance.
- **Fin de chantier :** l'exécutant ouvre la PR, Etienne juge à l'usage et décide de la fusion.
- **Bloquants ouverts :** aucun.

---

## Product Contract

Product Contract preservation : deux règles ont été amendées par le propriétaire pendant l'exécution, après que la borne « la forge déplace le front d'une zone au plus » est tombée à la fin de U2 : R4 (seules les copies non forgées fusionnent) et le sacrifice (deux doubles pour un niveau, R10). Le rang mythique (R7, R8, R9, R13, AE4, U4, U5) a ensuite quitté ce lot : à ×7,5 comme au repli ×7, la borne ×16 tombe dès que la mythique est forgée à +19 ou +20. Le reste est inchangé.

### Summary

Le sac compte une place par sorte de relique au lieu d'une par exemplaire, fusionne tout seul les triples de communes et de rares, et propose de fondre trois légendaires pareilles en une relique mythique.
Il gagne des filtres, l'affichage de sa capacité et un dernier noeud de l'Arbre de Gloire qui le porte à 90 places.

### Problem Frame

Chaque exemplaire occupe une place : douze fois la même relique prend douze des 30 à 60 places (`src/App.svelte`, `BASE_INVENTORY_CAP`, noeuds Sacoche de `src/lib/tree.js`).
Quand le sac est plein, le jeu fond tout seul les exemplaires les plus faibles et annonce seulement « relique fondue », sans dire laquelle ; les communes et les rares peuvent partir avant d'avoir atteint trois exemplaires.
La fusion se fait un toucher à la fois, tout en bas de la liste, et rien ne signale qu'elle est possible.
La liste tient en une colonne sans filtre, la capacité n'apparaît que dans les Statistiques, et une légendaire en double n'a d'usage que le sacrifice à la relique portée de même nom.

Ce plan est le premier de trois lots décidés par Etienne ; les reliques à pouvoir puis les familles à réunir suivront, chacun dans sa propre PR.

### Key Decisions

- **Une place par sorte, fusion automatique.** Governs R1, R4. (session-settled: user-directed — chosen over le comptage par exemplaire avec un bouton « Tout fusionner » : les doublons continueraient de manger des places et la fonte silencieuse resterait)
- **La mythique naît au toucher, avec une grande scène.** Governs R7, R8. (session-settled: user-directed — chosen over une fusion automatique des légendaires : le joueur ne pourrait plus choisir le sacrifice et le moment pourrait passer inaperçu)
- **Un noeud cher de l'Arbre de Gloire fixe le sac à 90 places.** Governs R11. (session-settled: user-directed — chosen over un sac sans limite : la liste deviendrait très longue et les noeuds Sacoche perdraient leur raison d'être)
- **Trois PR qui se suivent : sac, puis pouvoirs, puis familles.** (session-settled: user-directed — chosen over une seule PR : si une borne tombe au banc, on ne saurait pas quelle couche est en cause)

### Requirements

**Compter par sorte**

- R1. Tous les exemplaires d'une même relique à la même rareté n'occupent qu'une place et qu'une ligne, avec leur nombre.
- R2. Le sac affiche sa capacité, places prises sur places totales, dans la fenêtre du sac.
- R3. Quand une nouvelle sorte arrive dans un sac plein, la sorte la plus faible est fondue en or et le joueur lit le nom de la relique fondue.

**Fusion automatique**

- R4. Dès que le sac contient trois exemplaires non forgés d'une même commune ou d'une même rare, ils fusionnent sans geste en un exemplaire de la rareté suivante. Une relique forgée ne fusionne jamais toute seule.
- R5. Une fusion automatique se voit à l'écran au moment où elle a lieu, y compris quand le sac est fermé.
- R6. À la première ouverture d'une sauvegarde existante, les triples déjà présents fusionnent et le joueur reçoit un résumé de ce qui a changé.

**Le rang mythique**

- R7. *(Reporté au lot des reliques à pouvoir.)* Trois légendaires pareilles dans le sac font apparaître une proposition de fusion en relique mythique, que le joueur lance lui-même.
- R8. *(Reporté au lot des reliques à pouvoir.)* La naissance d'une mythique joue une scène plein écran, à la manière de l'évolution d'une troupe.
- R9. *(Reporté au lot des reliques à pouvoir.)* Une mythique se distingue d'une légendaire au premier regard, dans le sac comme sur l'écran principal.
- R10. Le sacrifice de légendaires en double à la relique portée reste possible, au choix du joueur ; un niveau de forge coûte deux doubles, et l'écran le dit là où le sacrifice est proposé.

**Capacité**

- R11. *(Reporté au lot des reliques à pouvoir.)* Un nouveau noeud de l'Arbre de Gloire, plus cher que les deux Sacoches, porte le sac à 90 places ; aucun autre moyen ne l'agrandit au-delà.

**Lire et trier**

- R12. Le joueur peut filtrer le sac par emplacement, par rareté et sur « mieux que ce que je porte ».
- R13. *(Reporté au lot des reliques à pouvoir.)* Le bouton du sac signale une fusion mythique disponible.
- R14. Le sac reste lisible et entièrement atteignable à 375 px de large.

**Équilibrage**

- R15. Le rang mythique et la fusion automatique ne font tomber aucune borne du banc, mesurées en durée de run sur 200 graines, et aucune borne existante n'est relâchée.

### Acceptance Examples

- AE1. **Covers R1.** Douze Lames Rouillées communes et une rare occupent deux places.
- AE2. **Covers R4, R5.** Un boss lâche la troisième Amulette d'Os commune, sac fermé : une animation montre la fusion et le sac contient une Amulette d'Os rare de plus, zéro commune.
- AE3. **Covers R4.** La fusion de trois communes crée la troisième rare de la même relique : ces trois rares fusionnent à leur tour en une légendaire.
- AE4. *(Reporté avec le rang mythique.)* **Covers R7, R10.** Avec trois Oriflammes légendaires dans le sac et une quatrième portée, le joueur peut soit lancer la fusion mythique, soit sacrifier les doubles deux par deux à celle qu'il porte ; rien ne se déclenche seul.
- AE5. **Covers R3.** Sac plein, une sorte nouvelle plus forte que la plus faible du sac arrive : la plus faible fond et son nom s'affiche avec l'or gagné.
- AE6. *(Reporté avec R11.)* **Covers R11.** Avec les deux Sacoches et le nouveau noeud, la capacité affichée est 90.

AE1 décrit le comptage des places : dans une partie, ces douze communes auraient déjà fusionné (R4).

### Success Criteria

- Un sac de fin de partie tient sur moins d'écrans qu'aujourd'hui à 375 px, sans défilement pour atteindre une fusion.
- Aucune relique ne disparaît sans que son nom ait été affiché.

### Scope Boundaries

**Reporté aux lots suivants**

- Le rang mythique (R7, R8, R9, R13, AE4, U4, U5, et avec eux KTD6, KTD7, KTD8, KTD12, A2 et A3) part avec le lot des reliques à pouvoir, où une mythique portera un pouvoir plutôt qu'un multiplicateur plus grand. Motif mesuré : la borne ×16 tombe à ×7,5 et à ×7 une fois la mythique forgée à +19 ou +20.

- Le noeud de l'Arbre de Gloire qui porte le sac à 90 places (R11, AE6, U7, et avec lui KTD9 et KTD10) part avec le lot des reliques à pouvoir, sur décision du propriétaire prise après l'écriture de ce plan. Dans ce lot la capacité reste à 30, plus les deux noeuds Sacoche existants.

- Les reliques à pouvoir, qui changent une règle au lieu d'ajouter un pourcentage.
- Les familles à réunir et leurs bonus.

**Hors périmètre**

- Aucune nouvelle relique dans ce lot.
- Aucun changement de la forge, de la patine ni des chances de rareté.

**Envisagé et non construit**

- Une confirmation avant la fusion mythique : la proposition montre déjà ce qui part et ce qui arrive, et le meilleur niveau est gardé.
- Un verrou sur une relique pour la protéger de la fonte : une seule sorte part à la fois et son nom est dit.
- Un compteur ou un succès propre aux mythiques : à ajouter avec les pouvoirs si le rang plaît.

### Dependencies / Assumptions

- Le simulateur ne modélise ni la fusion, ni la capacité du sac, ni l'or de fonte (`scripts/simulate.mjs`, en-tête) : R15 ne se prouve qu'après y avoir ajouté la fusion et le rang mythique.
- Hypothèse : la capacité de base reste 30 et les deux Sacoches gardent +10 et +20 ; le nouveau noeud ajoute les 30 dernières places.
- Hypothèse : les filtres ne sont pas mémorisés d'une ouverture à l'autre.

### Outstanding Questions

**À juger par Etienne, sans bloquer l'exécution.** La valeur provisoire s'applique tant qu'il n'a pas tranché.

| Sujet | Valeur provisoire | Porteur |
|---|---|---|
| Multiplicateur mythique | ×7,5, repli ×7 | KTD7 |
| Coût de forge de départ d'une mythique | 500 000 or | KTD7 |
| Or de fonte d'une mythique | 800 | U4 |
| Niveau de naissance d'une mythique | le meilleur des trois consommées | A3 |
| Prix du noeud | 750 Gloire | KTD9 |
| Nom et pictogramme du noeud | « Grand Coffre », 📦 | U7 |
| Livrer le noeud dans ce lot ou avec les pouvoirs | dans ce lot | KTD9 |
| Couleur et signe du rang | violet `#b14cff`, étincelle ✨ | U4 |
| Libellé du signal sur le bouton du sac | « ✨ Mythique ! » | U5 |
| Durée de l'annonce de fusion | 2,2 s | U3 |

### Sources / Research

- `src/lib/reliques.js` : raretés et poids, `FUSE_COUNT = 3`, `capInventory`, `stackInventory`, `MELT_GOLD`, sacrifice.
- `src/App.svelte` : `BASE_INVENTORY_CAP = 30`, `addToInventory`, popup de fonte.
- `src/lib/tree.js` : noeuds Sacoche (+10) et Grande Sacoche (+20).
- `src/components/RelicBagModal.svelte`, `src/components/RelicPanel.svelte` : liste en une colonne, bouton du sac, pastille « à équiper ».
- `src/lib/relique-compare.js` : verdicts mieux, égal, autre, moins.
- `src/lib/achievements.js` : familles de succès liées aux reliques, dont les fusions.
- `features/reliques/` : scénarios `inventaire`, `fusion`, `sacrifice`, `forge` à faire évoluer.
- `docs/DESIGN.md`, section des bornes d'équilibre : plafonds par emplacement au premier palier de forge, et note sur la dilution quand le nombre de reliques augmente.
- `src/lib/serments.js` : `noeudsManquants`, qui ferme les Serments dès qu'un noeud de l'Arbre manque.

---

## Planning Contract

### Key Technical Decisions

**Le sac**

- KTD1. **La sorte est la clé `relique + rareté`, calculée et jamais stockée.** Les exemplaires restent des instances avec leur niveau, dans le même tableau `inventory`. La sauvegarde garde donc sa forme et `SAVE_VERSION` reste à 6. Une ligne montre et équipe l'exemplaire le plus forgé de sa sorte ; le sacrifice continue de prendre le moins forgé. (session-settled: user-directed — chosen over le comptage par exemplaire : les doublons mangeraient des places) Porte R1.
- KTD2. **Un seul rangement pur sert toutes les entrées.** Une fonction de `src/lib/reliques.js` reçoit le sac, les arrivées et la capacité, puis rend le nouveau sac et un rapport : fusions et fontes, dans l'ordre. Le boss, le visiteur, le Conseil, l'échange de relique, le chargement et le simulateur l'appellent tous. La relancer sur un sac rangé ne change rien, ce qui remplace une migration. Porte R3, R4, R6.
- KTD3. **La fonte suit R3 à la lettre : une sorte part quand une sorte nouvelle dépasse la capacité.** La plus faible se juge à la force existante (rareté fois niveau de forge) ; à égalité part celle qui a moins d'exemplaires, puis la plus ancienne. La nouvelle venue peut être celle qui part. La règle actuelle « le meilleur exemplaire de chaque relique n'est jamais fondu » disparaît, car R3 la contredit. Une baisse de capacité ne purge rien : la Légende reprend l'Arbre et ramène le sac à 30, les sortes en trop restent et le compteur affiche par exemple « 52 / 30 ».
- KTD4. **Le rapport de rangement est la seule source de ce qui s'affiche, et il attend d'être vu.** Il porte R3, R5 et R6 par la surface du moment :

| Moment | Surface |
|---|---|
| Boss vaincu | une ligne dans la transition de zone, sous la relique trouvée |
| Visiteur, Conseil ou échange, sac fermé | une annonce au-dessus du combat, une à la fois |
| Sac ouvert | la ligne d'arrivée surlignée et la fonte nommée, dans le sac |
| Onglet caché 60 s ou plus | des morceaux de plus dans le bandeau d'absence |
| Onglet caché moins de 60 s | l'annonce, au retour |
| Chargement ou import qui a changé le sac | un bandeau de résumé, fermé par le joueur |

- KTD5. **Une cascade ou plusieurs fusions d'un coup se lisent en une annonce.** Elle montre la plus belle relique obtenue avec sa rareté de départ et d'arrivée, puis « et N autres ». Les fontes, elles, sont toujours toutes nommées, regroupées par sorte, y compris après une absence.

**Le rang mythique**

- KTD6. **`mythique` devient une rareté du catalogue, de poids de tirage nul, que seul un geste du joueur atteint.** L'échelle de fusion est coupée en deux : commune vers rare vers légendaire est automatique, légendaire vers mythique ne passe que par l'action du sac. Le Halo compte une mythique comme une légendaire, sans puissance de plus. (session-settled: user-directed — chosen over une fusion automatique des légendaires : le joueur ne pourrait plus choisir le sacrifice) Porte R7, R9, R10.
- KTD7. **Le multiplicateur se choisit au banc, en partant de ×7,5.** Le meilleur stuff mesuré au niveau 20 vaut ×36,11 pour une borne à ×40, et la référence ×14,62 pour ×16 (`docs/DESIGN.md`) : la marge est de 9 % environ. À or de forge égal, avec 500 000 or de départ, une mythique ×7,5 vaut 0,96 à 1,09 fois la légendaire ; à ×9 elle vaut 1,15 à 1,30 fois et sort de la marge. Si une borne tombe à ×7,5, essayer ×7 ; si elle tombe encore, s'arrêter. Ces rapports sont calculés depuis `levelMult` et `forgeCost`, pas mesurés en run. Porte R15.
- KTD8. **Le banc mesure la mythique par deux voies, car dix Croisades risquent de n'en faire presque pas naître.** Un équipement mythique imposé, au niveau que paie l'or de la légendaire de même profondeur, passe sous les bornes existantes ×8, ×15, ×16 et ×40. Une campagne plus longue, sur moins de graines, dit à quelle Croisade naît la première mythique et à quel niveau ; si ce niveau dépasse le niveau à or égal, c'est lui que les bornes jugent. Les tests existants sur la légendaire ne bougent pas. Porte R15.

**La capacité**

- KTD9. **Le noeud est un noeud commun, enfant de l'Intendant de l'Ost, au palier 9 du barème.** Il vaut 750 Gloire, contre 45 et 75 pour les Sacoches, et ajoute 30 places. Le mettre dans la branche Reliques refermerait l'Écho des Reliques à qui l'a déjà ouvert, et un enfant de la Grande Sacoche tracerait un trait entre deux onglets du téléphone. Son identifiant n'est pas `reliques-reliquaire4`, que la migration rembourse. (session-settled: user-directed — chosen over un sac sans limite : la liste deviendrait très longue) Porte R11.
  - **Conflit à signaler à Etienne :** seize reliques et quatre raretés font 64 sortes au plus, et les deux Sacoches donnent déjà 60 places. Dans ce lot le noeud ne sert donc qu'à quatre sortes au mieux ; il prend son sens quand les lots suivants ajoutent des reliques. Exécuter tel que décidé.
  - Sans les Sacoches, le noeud donne 60 places ; les 90 demandent les trois.
- KTD10. **Le nouveau noeud ne compte pas pour ouvrir les Serments.** Les Serments exigent l'Arbre complet : sans cette exception, un joueur qui l'a fini les verrait se refermer jusqu'à payer 750 Gloire. `noeudsManquants` ignore ce noeud, par une donnée portée par le noeud. Le succès « Grand Œuvre », qui demande l'Arbre entier, le compte, et reste acquis à qui l'a déjà.

**La mesure**

- KTD11. **Le simulateur joue le vrai rangement avant toute nouvelle puissance.** Il appelle la fonction de KTD2 avec la capacité de l'Arbre, crédite l'or de fonte, garde tout le sac d'une Croisade à l'autre et rééquipe la meilleure relique du sac après chaque rangement. La capacité de base quitte `src/App.svelte` pour `src/lib/reliques.js`, où les deux la lisent. Porte R15.
- KTD12. **Deux joueurs encadrent le choix de R10 au banc.** L'un sacrifie ses doubles dès qu'il peut, comme aujourd'hui. L'autre garde trois légendaires pour la mythique et remet au sac la forgée pour transmettre son niveau. Chaque borne doit tenir pour les deux.

### High-Level Technical Design

**Trajet d'une relique.** Toute entrée passe par le même rangement, et l'affichage ne lit que son rapport.

1. Une entrée propose des arrivées : boss, visiteur, Conseil, échange, chargement, import ou simulateur.
2. Le rangement rend le sac et le rapport.
3. Le jeu crédite l'or de fonte et les compteurs depuis le rapport.
4. Le rapport va à la surface du moment (KTD4), ou attend le retour du joueur.

**Ordre de décision du rangement.**

1. Ajouter les arrivées au sac.
2. Tant qu'une sorte commune ou rare a trois exemplaires, les fusionner, noter la fusion et recommencer.
3. Compter les sortes. Si une sorte nouvelle porte le total au-delà de la capacité, fondre la plus faible, la noter et recompter.
4. Rendre le sac et le rapport.

La fusion passe avant la fonte : une arrivée qui complète un triple ne coûte donc aucune place.

**Vie d'une sorte.**

| Rareté | Trois exemplaires au sac | Double de la relique portée | Sac plein et sorte la plus faible |
|---|---|---|---|
| Commune | devient rare, seule | rien | fond, nom affiché |
| Rare | devient légendaire, seule | rien | fond, nom affiché |
| Légendaire | proposition de mythique, au toucher | sacrifice, au toucher | fond, nom affiché |
| Mythique | rien au-delà | rien (A2) | fond, nom affiché |

### Assumptions

Paris pris par le plan sans validation d'Etienne. Chacun retient l'option la plus simple pour un enfant de cinq ans et la plus prudente pour l'équilibre.

- A1. Les fusions automatiques comptent pour les succès de fusion, de reliques trouvées et de légendaires, comme les fusions d'aujourd'hui. Ne pas les compter rendrait la famille presque inaccessible, puisque le joueur ne lance plus que les mythiques. La borne « catalogue complet à ×3 au plus » joue déjà tous les succès acquis.
- A2. Une mythique ne reçoit pas de sacrifice et ne se sacrifie pas. Elle peut fondre comme toute sorte si elle est la plus faible, ce qui n'arrive presque jamais.
- A3. Une mythique naît au meilleur niveau des trois exemplaires consommés, règle actuelle de la fusion. Née de copies non forgées, elle est donc souvent plus faible que la légendaire forgée qu'on porte. La proposition le montre avant le toucher ; hériter du niveau porté risque de dépasser la marge de KTD7.
- A4. Une relique portée ne participe jamais à une fusion. Remise au sac, elle ne complète un triple que si elle n'a jamais été forgée.
- A5. Les fusions ont aussi lieu quand les reliques dorment ou que des emplacements sont fermés par un Serment ou un Voeu.
- A6. Les filtres se combinent entre groupes ; toucher un filtre actif le retire.
- A7. Le premier chargement ne fond rien : un sac d'aujourd'hui tient en exemplaires dans sa capacité, donc aussi en sortes.

### System-Wide Impact

- **Sauvegarde :** le sac change de contenu au premier chargement, sans retour possible. Le rangement s'exécute après l'hydratation, avec la capacité recalculée depuis les noeuds acquis, car les dérivés Svelte ne sont pas encore à jour à ce moment. Puis la partie s'enregistre.
- **Arbre :** 62 noeuds et 7 453 Gloire au lieu de 61 et 6 703. Tests, scénarios et docs figés sur ces nombres changent avec U7.
- **Compteurs :** le premier chargement peut faire tomber plusieurs succès d'un coup. U3 vérifie qu'ils s'affichent l'un après l'autre.
- **Affichages par rareté :** tout code qui teste l'égalité avec `legendaire` est à relire en U4 : son, éclair, Halo, taille en orbite.

### Risks & Dependencies

- **La fusion automatique rend les joueurs plus forts avant même la mythique.** Les bornes les plus exposées sont le front de la forge à la Croisade 6 (0,965 pour 1), les zones triviales des Croisades 5 et 6, la part d'or en forge et les zones trop faciles des Serments. U2 les mesure seules, avant tout le reste.
- **La mythique peut décevoir.** Avec ×7,5 et une naissance au niveau 0, la grande scène peut livrer une relique « moins bien ». C'est le prix de R15 ; la décision est au tableau des questions.
- **L'annonce peut cacher le carrefour ou un succès.** Elle ne capte aucun toucher et attend son tour derrière un succès affiché.
- **Le noeud retarde les Échos au simulateur,** qui achète tout noeud avant un Écho. U7 repasse donc le banc.

### Documentation Notes

- Chaque unité met à jour les docs qui décrivent sa règle, dans son commit. U8 vérifie l'ensemble.
- Les réglages à juger au doigt vont dans `docs/BACKLOG.md` sous `SAC-01` et suivants, l'unité livrée sous `V5-15`.

---

## Implementation Units

### U1. Le rangement par sorte

- **Goal:** une fonction pure range un sac et raconte ce qu'elle a fait.
- **Requirements:** R1, R3, R4 ; KTD1, KTD2, KTD3.
- **Dependencies:** aucune.
- **Files:** `src/lib/reliques.js`, `src/lib/reliques.test.js`, `src/App.svelte`, `features/reliques/inventaire.feature`, `features/reliques/fusion.feature`, `features/reliques/reliques.steps.js`, `docs/DESIGN.md`, `SPEC.md`.
- **Approach:**
  1. Regrouper les lignes par sorte, et y ajouter un compteur de sortes.
  2. Écrire le rangement à partir de `fuseRelique`, en gardant son choix des moins forgées et du meilleur niveau.
  3. Remplacer le plafond par exemplaire et ses tests, et faire passer `addToInventory` par le rangement pour que le jeu reste jouable à ce commit.
  4. Déplacer la capacité de base dans ce module (KTD11).
- **Patterns to follow:** fonctions pures du même module ; `forgeRelique` pour la forme des retours.
- **Test scenarios:**
  - Covers AE1. Douze communes et une rare de même relique, comptées sans rangement, donnent deux sortes.
  - Covers AE3. Deux rares et deux communes au sac, une commune arrive : une légendaire, et un rapport de deux fusions.
  - Quatre communes d'un coup : une rare et une commune.
  - Trois légendaires : aucune fusion.
  - Une copie forgée ne fusionne pas ; la rare née d'un triple est au niveau 0.
  - Covers AE5. Sac plein, sorte plus forte qui arrive : la plus faible part avec tous ses exemplaires, nommée au rapport.
  - La nouvelle venue est la plus faible : c'est elle qui fond.
  - Une arrivée complète un triple dans un sac plein : aucune fonte.
  - Vingt sortes pour dix places sans arrivée : rien ne fond.
  - Ranger deux fois donne le même sac et un second rapport vide.
  - Une commune forgée et une commune neuve de même relique tiennent sur une ligne, qui montre la forgée.
- **Verification:** les tests unitaires et les scénarios de logique passent. Ce niveau prouve les règles et non leur affichage, que U3 couvre.

### U2. Le simulateur joue le rangement

- **Goal:** savoir ce que la fusion automatique, la capacité et l'or de fonte font aux bornes, avant d'ajouter de la puissance.
- **Requirements:** R15 ; KTD11.
- **Dependencies:** U1.
- **Files:** `scripts/simulate.mjs`, `scripts/simulate.test.js`, `scripts/sample.mjs`, `docs/DESIGN.md`, `docs/ROADMAP.md`.
- **Approach:** brancher le rangement au butin de boss et au visiteur, avant le sacrifice. Le rééquipement remet la patine à zéro, comme le jeu.
- **Execution note:** relever d'abord les valeurs du banc sur la base de la branche, pour comparer avant et après avec les mêmes graines.
- **Patterns to follow:** options de politique de `campagne`, tests de bornes voisins.
- **Test scenarios:**
  - Une campagne ne laisse jamais trois communes ou trois rares de même sorte au sac.
  - Le nombre de sortes ne dépasse jamais la capacité que donne l'Arbre du moment.
  - Une fonte crédite l'or avec le bonus de fonte de l'Arbre.
  - Mêmes graines, deux passages : mêmes durées.
  - Toutes les bornes existantes tiennent sur 200 graines.
- **Verification:** tableau avant et après dans `docs/DESIGN.md`. Condition d'arrêt du Goal Capsule applicable ici : si une borne tombe, ne pas commencer U3.

### U3. Les fusions et les fontes se voient

- **Goal:** le jeu montre chaque rangement, sac ouvert ou fermé.
- **Requirements:** R3, R5, R6 ; KTD2, KTD4, KTD5.
- **Dependencies:** U1, U2.
- **Files:** `src/App.svelte`, `src/components/RelicFusionToast.svelte` (nouveau), `src/components/AbsenceBanner.svelte`, `src/lib/absence.js`, `src/lib/absence.test.js`, `src/components/RelicBagModal.svelte`, `features/reliques/fusion.feature`, `features/reliques/inventaire.feature`, `features/reliques/reliques.steps.js`, `features/absence/absence.feature`, `features/absence/absence.steps.js`, `scripts/verif/forge.mjs`, `scripts/verif/README.md`.
- **Approach:**
  1. Tenir compteurs, identifiants et or de fonte dans `addToInventory`, à partir du rapport.
  2. Garder le rapport en attente tant que l'onglet est caché, puis le remettre à sa surface.
  3. Dans la transition de zone, prévoir une ligne dédiée plutôt que `feats`, dont la clé est le pictogramme.
  4. Retirer la fusion manuelle des communes et des rares, et le popup « relique fondue » sans nom.
  5. Ranger après l'hydratation, au chargement comme à l'import.
- **Patterns to follow:** `AchievementToast.svelte` pour l'annonce, `AbsenceBanner.svelte` pour le résumé, garde d'identifiant des overlays de `CLAUDE.md`, `docs/solutions/patterns/svelte-dependances-cachees.md`.
- **Test scenarios:**
  - Covers AE2. Navigateur : deux communes au sac, un boss donne la troisième, sac fermé ; la fusion se lit dans la transition et la sauvegarde contient une rare et zéro commune.
  - Covers AE5. Navigateur : sac plein ; le nom de la relique fondue et l'or s'affichent.
  - Navigateur : une sauvegarde avec deux triples s'ouvre sur un résumé, et un second chargement n'affiche rien.
  - Absence de plus de 60 s avec trois fusions et une fonte : la phrase dit les fusions et nomme la fondue.
  - Rattrapage de moins de 60 s avec une fonte : le nom s'affiche au retour.
  - Échanger une relique dont deux copies sont au sac, sac ouvert : la ligne de la rare obtenue est surlignée.
  - Trois rares fusionnées : quatre reliques trouvées et une légendaire aux succès, sans aucun geste.
  - Transition avec fusion, palier de forge et carrefour à 375 px : les trois voies restent tapables sans défiler.
- **Verification:** `forge.mjs` passe à 375 et 1280 px. La sonde voit l'ordre et la place des annonces, mais ne juge pas leur lisibilité.

### U4. Le rang mythique existe et se mesure

*(Reporté au lot des reliques à pouvoir.)* Arrêtée sur la borne ×16 : rien n'en est livré.

- **Goal:** la rareté mythique est au catalogue, avec un multiplicateur que le banc accepte.
- **Requirements:** R9, R15 ; KTD6, KTD7, KTD8, KTD12.
- **Dependencies:** U2, U3.
- **Files:** `src/lib/reliques.js`, `src/lib/reliques.test.js`, `src/lib/wonders.js`, `src/lib/wonders.test.js`, `src/components/RelicIcon.svelte`, `src/components/WonderFoe.svelte`, `src/components/RelicPanel.svelte`, `scripts/simulate.mjs`, `scripts/simulate.test.js`, `features/_commun/monde.js`, `features/arbre/merveilles.feature`, `features/arbre/arbre.steps.js`, `features/reliques/effets.feature`, `features/reliques/forge.feature`, `features/reliques/inventaire.feature`, `docs/DESIGN.md`, `SPEC.md`.
- **Approach:** ajouter au type partagé `{rarete}` le mot « mythique », seul changement du dossier commun. Les bornes par emplacement de `reliques.test.js` se lisent aussi à cette rareté. Distinguer le rang par la couleur des succès mythiques et par un signe, pas par la couleur seule.
- **Execution note:** poser la mesure de KTD8 avant de figer le multiplicateur.
- **Patterns to follow:** `paliersAtteints` et `meilleurStuff` pour les niveaux et l'équipement mesurés.
- **Test scenarios:**
  - Dix mille tirages à chaque niveau de Providence : aucune mythique.
  - À niveau égal, une mythique bat la légendaire de même relique.
  - Le premier niveau de forge d'une mythique coûte plus que celui d'une légendaire, et la fondre rend plus d'or que fondre trois légendaires neuves.
  - Une mythique portée n'offre aucun sacrifice.
  - Le Halo donne le même facteur avec une mythique et avec une légendaire.
  - Équipement mythique à or de forge égal : les quatre bornes de KTD8 tiennent sur 200 graines.
  - Toutes les bornes de campagne tiennent pour les deux joueurs de KTD12.
- **Verification:** `docs/DESIGN.md` porte le multiplicateur retenu, les mesures et la Croisade de la première mythique. Condition d'arrêt du Goal Capsule applicable ici.

### U5. La naissance d'une mythique

*(Reporté au lot des reliques à pouvoir.)*

- **Goal:** le joueur voit qu'une mythique est possible, la lance, et assiste à sa naissance.
- **Requirements:** R7, R8, R10, R13 ; KTD6.
- **Dependencies:** U4.
- **Files:** `src/App.svelte`, `src/components/MythicScene.svelte` (nouveau), `src/components/RelicBagModal.svelte`, `src/components/RelicPanel.svelte`, `features/reliques/fusion.feature`, `features/reliques/sacrifice.feature`, `features/reliques/reliques.steps.js`, `scripts/verif/forge.mjs`.
- **Approach:** placer la proposition en tête du sac, avant toute liste. Elle montre les trois légendaires, la mythique obtenue, son niveau et le verdict face à la relique portée. Sur le bouton du sac, le signal mythique passe avant « à équiper ».
- **Patterns to follow:** `EvolutionScene.svelte` et `triggerEvolution` : clé, durée, aucun toucher capté, mouvement réduit.
- **Test scenarios:**
  - Covers AE4. Navigateur : trois légendaires au sac et une portée ; la fusion et le sacrifice sont proposés, et rien n'a bougé après plusieurs battements.
  - Toucher la proposition : la scène s'affiche, le sac compte une mythique et trois légendaires de moins, et l'état est enregistré.
  - Sacrifier une copie sur trois : la proposition et le signal du bouton disparaissent.
  - Double toucher rapide sur la proposition avec trois copies : une seule mythique.
  - Mythique plus faible que la portée : la proposition l'annonce avant le toucher.
  - Mouvement réduit : la scène reste lisible sans animation.
- **Verification:** à 375 px, la proposition est visible à l'ouverture du sac sans défiler.

### U6. Lire et filtrer le sac

- **Goal:** un gros sac se lit en moins d'écrans et se réduit à ce que l'on cherche.
- **Requirements:** R1, R2, R12, R14.
- **Dependencies:** U3.
- **Files:** `src/components/RelicBagModal.svelte`, `src/components/RelicPanel.svelte`, `src/components/StatsModal.svelte`, `src/App.svelte`, `src/lib/relique-compare.js`, `src/lib/relique-compare.test.js`, `features/reliques/inventaire.feature`, `features/reliques/reliques.steps.js`, `scripts/verif/forge.mjs`, `scripts/verif/mobile.mjs`, `scripts/verif/stats.mjs`.
- **Approach:**
  1. Écrire « places prises / capacité » dans le titre, et compter en sortes aux Statistiques et sur le bouton du sac.
  2. Poser deux rangées de filtres sous le titre : emplacements, puis raretés et « Mieux ».
  3. Resserrer la ligne : le rappel « porté » s'en va, car la relique portée reste collée en haut de sa section.
  4. Masquer les sections vides sous un filtre, et proposer « Tout voir » quand rien ne reste.
- **Patterns to follow:** `rankCandidates` et `upgradeSlots` pour le verdict, `docs/solutions/patterns/verifier-le-responsive-vraiment.md`.
- **Test scenarios:**
  - Filtre « Rare » et emplacement « Arme » : seules les armes rares restent.
  - Filtre « Mieux » : restent les verdicts « mieux » et « libre », rien d'autre.
  - Filtre sans résultat : message et « Tout voir », qui rend la liste entière.
  - Fermer puis rouvrir le sac : aucun filtre actif.
  - Un filtre actif et une sorte qui disparaît par fusion : la liste se met à jour sans erreur.
  - À 375 px avec 48 sortes : aucun débordement horizontal, filtres et « Fermer » d'au moins 44 px et à portée.
  - Même sauvegarde de 48 sortes, avant et après la branche, à 375 px : la hauteur défilable baisse.
- **Verification:** la baisse de hauteur est chiffrée dans la PR.

### U7. Le noeud des 90 places

*(Reporté au lot des reliques à pouvoir : ne pas exécuter dans ce lot.)*

- **Goal:** l'Arbre propose un dernier agrandissement du sac, sans rien refermer.
- **Requirements:** R11, R15 ; KTD9, KTD10.
- **Dependencies:** U2, U6.
- **Files:** `src/lib/tree.js`, `src/lib/tree.test.js`, `src/lib/tree-view.test.js`, `src/lib/serments.js`, `src/lib/serments.test.js`, `scripts/simulate.mjs`, `scripts/verif/arbre.mjs`, `features/arbre/arbre.feature`, `features/serments/regles.feature`, `features/serments/serments.steps.js`, `SPEC.md`, `docs/DESIGN.md`.
- **Approach:** placer le noeud sur l'axe de l'Intendant (x 4, y 6), où le plus proche voisin est à plus de 100 px. Au simulateur, « Arbre fini » suit la même règle que les Serments.
- **Test scenarios:**
  - Covers AE6. Deux Sacoches et le noeud : 90 places ; le noeud seul : 60.
  - Aucun ensemble de noeuds ne dépasse 90.
  - Arbre complet sauf ce noeud : les Serments sont ouverts, l'Écho des Reliques aussi.
  - Arbre complet sauf un autre noeud : les Serments restent fermés.
  - Le noeud coûte plus que les deux Sacoches réunies, et l'Arbre annonce 62 noeuds pour 7 453 Gloire.
  - Au téléphone, l'onglet du tronc montre le noeud relié à l'Intendant, sans chevauchement.
  - Une Légende avec 40 sortes au sac : les 40 restent et le compteur dit « 40 / 30 ».
- **Verification:** `arbre.mjs` passe, et le banc de 200 graines tient. Condition d'arrêt du Goal Capsule applicable ici.

### U8. Passe finale et docs

- **Goal:** la PR est prête à juger, avec des docs qui disent ce que fait le jeu.
- **Requirements:** R14, R15.
- **Dependencies:** U1, U2, U3, U6.
- **Files:** `docs/BACKLOG.md`, `docs/ROADMAP.md`, `features/INVENTAIRE.md`, `scripts/verif/README.md`, `CLAUDE.md`.
- **Approach:** retirer de l'inventaire Gherkin les manques désormais couverts, dont les places du sac. Ouvrir `SAC-01` et suivants avec les lignes du tableau des questions. Ne toucher à la liste des sondes de `CLAUDE.md` que si une sonde est ajoutée.
- **Test scenarios:** aucun test nouveau, cette unité lance la passe complète une seule fois.
- **Verification:** la Definition of Done est remplie, captures à 375 px à l'appui.

---

## Verification Contract

| Quand | Commande | Ce que ça prouve |
|---|---|---|
| À chaque itération, 3 min au plus | `npm run build`, `npm test` | compilation, règles pures, scénarios de logique |
| À chaque itération d'interface | `forge.mjs`, plus une sonde du domaine touché | le vrai jeu, à 375 et 1280 px |
| Fin de U2, U4 et U7 | `node --test scripts/simulate.test.js` sur 200 graines | les bornes d'équilibre |
| Fin de U2, U4 et U7 | `node scripts/simulate.mjs --banc` | les tableaux de `docs/DESIGN.md` |
| Une fois, avant la PR | `npm run features:navigateur -- <port> <chemin playwright>` et toutes les sondes de `scripts/verif/` | l'absence de régression ailleurs |

- La variable `SEEDS` réduit l'échantillon pendant qu'on écrit une mesure ; seul un passage à 200 graines permet de conclure.
- Un correctif d'équilibre ou d'affichage se prouve par retrait : le test échoue sans lui.
- `npm run features:ecarts` ne gagne aucun écart nouveau.

---

## Definition of Done

- R1 à R15, hors exigences reportées (R7, R8, R9, R11, R13), sont vrais dans le jeu, et AE1, AE2, AE3 et AE5 ont chacun un test ou un scénario qui les nomme.
- Aucune borne existante de `scripts/simulate.test.js` n'a changé de valeur.
- Les deux critères de succès sont prouvés : hauteur du sac mesurée avant et après, et noms des fontes vérifiés pour chaque ligne du tableau de KTD4 où une fonte peut arriver.
- Chaque règle visible a son scénario dans le même commit que son code.
- Le code ne contient aucun commentaire ajouté, ni reste d'un essai abandonné, ni appel mort à l'ancienne fusion manuelle.
- Les docs citées dans les unités sont à jour, et le tableau des questions est repris dans la description de la PR.
- Chaque unité remplit sa propre ligne Verification.
