---
title: Les règles de tour - Plan
type: feat
date: 2026-12-27
topic: regles-de-tour
artifact_contract: ce-unified-plan/v1
product_contract_source: owner-decisions
execution: code
---

# Les règles de tour - Plan

## Goal Capsule

- **Objectif :** à partir de la zone 11, chaque tour de carte serre le joueur d'une façon visible, puis le relâche d'un coup.
- **Moyen :** un catalogue de règles par tour, lu par le jeu et par le banc (KTD1). Zones 11 à 15 : l'armée comptée, 400 soldats au combat. Zones 16 à 20 : le sablier, 12 secondes par ennemi et 60 par boss. Zones 21 à 25 : les deux. Puis le cycle recommence.
- **Ordre d'autorité :** les décisions d'Etienne (Key Decisions), puis les exigences R1 à R23, puis les KTD, puis les hypothèses. Seuils, libellés et placements restent à son jugement (section « À juger par le propriétaire »).
- **Conditions d'arrêt :** s'arrêter et rendre compte, chiffres à l'appui, si une borne de `scripts/simulate.test.js` tombe sur 200 graines, si une cible de Serment bouge, ou si l'une des règles bloque un joueur sans issue. Aucune borne n'est relâchée.
- **Profil d'exécution :** deux PR. La première (U1 à U4) livre l'armée comptée et son trésor. La seconde (U5 à U8) livre le sablier, le tour double et la voie.
- **Livraison :** l'exécutant ouvre chaque PR ; Etienne relit et fusionne.
- **Bloquants ouverts :** aucun. Un point à confirmer : le banc impose l'armée avant le sablier, l'inverse de l'ordre dans lequel Etienne les a citées (KTD2).

---

## Product Contract

### Summary

Le joueur qui entre en zone 11 voit une règle s'annoncer : seuls 400 soldats tiennent sur le champ de bataille.
Il choisit qui combat en touchant de gros jetons sous l'ennemi, ou laisse les plus forts y aller tout seuls.
Le boss de la zone 15 lâche une relique légendaire et lance un Ban de guerre : la règle tombe, toute l'armée revient, la zone 16 s'ouvre en trombe.
Le tour suivant pose un sablier : si le sable est écoulé, l'ennemi retrouve toute sa vie et le joueur a un verre deux fois plus grand.
Au carrefour, une voie nouvelle, « Le col étroit », serre la règle du moment contre une relique légendaire.

### Problem Frame

Depuis la zone 6, les cinq mêmes lieux reviennent et seules la vie et la paie changent : `cycleOf` et `zoneScaleAt` (`src/lib/content.js:235-241`), et un scénario le dit en toutes lettres (`features/zones/profondeur.feature:32`).
Le mur se dresse vers la zone 18 (`docs/DESIGN.md:361-385`), et ajouter des zones derrière ne se verrait jamais.
Entre les zones 11 et 15, un joueur avancé tue chaque ennemi en un battement : il n'a rien à décider.

### Ce que le banc mesure aujourd'hui

Le front va de la zone 12 à la zone 18 selon la Croisade : c'est là que les règles doivent agir. Mesures sur 20 à 40 graines, patience de 300 s par zone ; un battement vaut 0,8 s (`scripts/simulate.mjs:71`).

| Croisade | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 |
|---|---|---|---|---|---|---|---|---|---|---|
| Front moyen, départ zone 1 | 7,1 | 9,0 | 12,3 | 12,9 | 13,2 | 14,5 | 17,1 | 17,5 | 17,7 | 17,8 |
| Durée (min) | 14,7 | 13,8 | 12,2 | 11,1 | 10,0 | 10,5 | 10,1 | 11,0 | 11,2 | 10,9 |

| Zone de travail | Ennemi : médiane, p90, pire (battements) | Boss : médiane, p90 | Armée |
|---|---|---|---|
| zone 12, Croisade 3 | 7, 16, 27 | 47, 105 | 443 |
| zone 13, Croisade 4 | 11, 19, 35 | 99, 132 | 515 |
| zone 14, Croisade 6 | 5, 13, 21 | 50, 99 | 863 |
| zones 11 à 15, Croisade 7 et plus | 1 | 1 à 5 | 1 000 à 1 190 |
| zone 17, Croisades 7 à 10 | 1 à 4, 9 à 25, 48 | 7 à 17 | 1 290 |
| zone 18, Croisades 8 à 10 | 9 à 12, 22 à 26, 47 | 40 à 77, jusqu'à 129 | 1 360 |

Une « vague » est un seul ennemi, la dernière étant le boss : « la vague recommence » veut donc dire « l'ennemi en face retrouve toute sa vie ».

### Ce que le banc accepte et refuse

Les bornes tranchent l'ordre des deux règles. Chaque ligne est un passage complet de `scripts/simulate.test.js` (35 tests, 200 graines) sur une copie du simulateur ; la copie sans règle passe 35 sur 35.

| Réglage | Résultat |
|---|---|
| Sablier en zones 11 à 15, neuf réglages de 15 à 30 battements | refusé à chaque fois (butin jusqu'à ×50,7 pour une borne de 40, forge, Riposte, compagnonnages) |
| Armée de 300 en zones 11 à 15 | refusé (la forge déplace le front de plus d'une zone, compagnonnages) |
| Armée de 400 en zones 11 à 15, choix automatique ou meilleur choix | **accepté** |
| Sablier 15 et 75 battements en zones 16 à 20 | **accepté** |
| Sablier 20 et 100 battements en zones 16 à 20 | **accepté** |
| Les trois tours ensemble, 400 soldats, sable 15 et 75, trésor, choix automatique ou meilleur choix | **accepté** |
| Le même, sans le trésor | **accepté** |
| Première PR seule : 400 soldats en zones 11 à 15 et trésor, les deux choix | **accepté** |
| Les trois tours ensemble, 350 soldats | refusé (forge 1,06 zone pour une borne de 1 ; rythme 9,5 % pour un plancher de 10) |
| Les trois tours ensemble, 450 ou 500 soldats | refusé de peu (forge 1,01 et 1,05 zone) |
| Les trois tours ensemble, 600 soldats | **accepté** |
| Les trois tours ensemble, sable 10 et 40 battements | refusé (rythme 9,1 % pour un plancher de 10) |

**La fenêtre est étroite, et elle l'était déjà.** Le jeu d'aujourd'hui passe avec 0,94 zone pour la forge (borne 1) et 1,050 pour les compagnonnages (borne 1,05). Avec les règles proposées : 0,92 et 1,045, et un gain du rythme de 10,8 % à la Croisade 10 pour un plancher de 10 (13,8 % aujourd'hui). Un refus à 1,01 tient donc autant au tirage qu'au réglage.
Sur deux autres jeux de 200 graines, la différence reste mince : le premier passe sans règle et refuse les compagnonnages à 400 (Croisade 6, +5,5 % pour 5 % permis), et refuse la forge à 600 ; le second échoue déjà sans règle, sur la même borne qu'avec. Le contrat du dépôt porte sur les graines par défaut ; ce plan s'y tient et le dit.

Un sablier en zones 11 à 15 échoue parce qu'il transforme un joueur un peu faible en joueur arrêté : tout écart de butin ou de forge devient alors un écart énorme de durée, et c'est ce que les bornes interdisent.

### Key Decisions

- **Une règle imposée par tour, à partir de la zone 11.** Governs R1, R2. (décision d'Etienne : choisie plutôt qu'un sixième biome, que des Serments seuls ou qu'un mode à part)
- **Le sablier et l'armée comptée, pour commencer.** Governs R6 à R16. (décision d'Etienne)
- **Une difficulté choisie au carrefour, comme voie de plus.** Governs R20 à R22. (décision d'Etienne : ni nouveau système, ni nouvel écran)
- **Pas de zones au-delà du mur, pas de multiplicateur permanent.** Governs R17, R18. (décision d'Etienne)

### Requirements

**Les règles et leur annonce**

- R1. À partir de la zone 11, chaque tour de cinq zones porte sa règle : armée comptée (tour III), sablier (tour IV), les deux (tour V), puis le même cycle de trois.
- R2. Les zones 1 à 10 ne changent en rien.
- R3. La règle s'annonce à l'entrée du tour, y compris quand l'avant-garde fait partir le joueur directement en zone 11 ou 16, et reste lisible tant qu'elle s'applique.
- R4. Sous Serment, les règles dorment : ni limite, ni sable, ni trésor, ni voie nouvelle.
- R5. Les règles s'appliquent dans les cinq biomes, avec les mêmes nombres.

**L'armée comptée**

- R6. Le champ de bataille accepte 400 soldats au tour III, puis 400 de plus à chaque tour : 1 200 au tour V, 1 600 au tour VI, 2 400 au tour VIII.
- R7. Sans rien toucher, les plus forts combattent : paladins, champions, chevaliers, soldats, paysans, jusqu'à la limite.
- R8. Toucher le jeton d'une troupe l'envoie au camp ; la toucher de nouveau la rappelle. Les places libérées se remplissent dans l'ordre de R7.
- R9. Les soldats en trop attendent au camp. Ils ne frappent pas, ne donnent ni rôle ni technique, mais ils restent payés, comptent pour les paliers, les compagnonnages, les succès et les ralliements, et reviennent tous dès que la règle tombe.
- R10. Le joueur ne peut pas vider le champ de bataille.
- R11. Le recrutement automatique n'achète que ce qui rend l'armée au combat plus forte.

**Le sablier**

- R12. Chaque ennemi a son verre : 12 secondes, 60 pour un boss. Il s'écoule à l'écran.
- R13. Verre vide : l'ennemi retrouve sa vie de départ, un boss recommence ses annonces, et le nouveau verre dure deux fois plus longtemps que le précédent.
- R14. L'ennemi suivant repart toujours avec un verre de taille normale.
- R15. Le sable ne coule que si le joueur voit le combat : jamais onglet caché, en rattrapage, pendant le Pas de tir, un écran de transition ou une fenêtre ouverte.
- R16. Le sable ne retire rien d'acquis : or, troupes et vagues franchies restent.

**Le relâchement**

- R17. Le boss qui ferme un tour à règle (zones 15, 20, 25…) lâche une relique légendaire à coup sûr et lance un Ban de guerre qui ouvre le tour suivant.
- R18. Aucun bonus permanent ne récompense une règle.
- R19. Dans le Néant, où les boss ne lâchent rien, le trésor se réduit au Ban de guerre.

**La voie choisie**

- R20. À partir de la zone 11, le carrefour propose « Le col étroit » à la place d'un des deux paris habituels.
- R21. Cette voie réduit la limite d'un huitième et le sable de moitié pour une zone ; le boss de la zone lâche une relique légendaire.
- R22. Elle n'est offerte ni sous Serment ni dans le Néant.

**Équilibrage**

- R23. Toutes les bornes du banc passent sur 200 graines, sans être relâchées, avec le choix automatique et avec le meilleur choix de troupes. Comme aujourd'hui, elles se jugent sur la voie directe.

### Key Flows

- F1. Entrer dans un tour compté : le boss de la zone 10 tombe, l'écran de transition annonce la règle, les jetons apparaissent sous l'ennemi, l'armée affichée se réduit aux soldats au combat. Covered by R1, R3, R7.
- F2. Choisir : l'enfant touche le jeton des chevaliers, ils partent au camp, des paysans prennent leur place, la force affichée change tout de suite. Covered by R8, R9.
- F3. Le relâchement : le boss de la zone 15 tombe, relique dorée, Ban de guerre, les jetons disparaissent, toute l'armée charge en zone 16. Covered by R9, R17.
- F4. Le verre se vide : un message le dit, l'ennemi retrouve sa vie, le verre se retourne en plus grand, le joueur garde ses compétences pour la fin du suivant. Covered by R12, R13.
- F5. Serrer la vis : au carrefour de la zone 13, le joueur prend « Le col étroit », la limite passe à 350, le boss lâche une légendaire. Covered by R20, R21.

### Acceptance Examples

- AE1. **Covers R1, R6.** Zone 10 : aucune règle. Zone 11 : 400 soldats, pas de sable. Zone 16 : sable, pas de limite. Zone 21 : 1 200 soldats et du sable. Zone 26 : 1 600 soldats.
- AE2. **Covers R7.** Avec 383 paysans, 143 soldats, 137 chevaliers, 124 champions et 6 paladins, le combat aligne 0, 133, 137, 124 et 6 : 400 en tout.
- AE3. **Covers R8.** Même armée, chevaliers au camp : 127 paysans, 143 soldats, 124 champions, 6 paladins.
- AE4. **Covers R9.** Au camp, les 383 paysans gardent leurs paliers : rappelés, ils frappent avec le multiplicateur de 383, pas de 127.
- AE5. **Covers R10.** Une seule troupe reste au combat : toucher son jeton la secoue et ne change rien.
- AE6. **Covers R12, R13.** Un ennemi de la zone 16 survit 12 s : il retrouve toute sa vie, le verre suivant dure 24 s, puis 48 s. L'ennemi d'après repart à 12 s.
- AE7. **Covers R15.** Onglet caché pendant trois minutes face à un boss : au retour, le verre a le même niveau qu'au départ, et les dégâts du rattrapage sont comptés.
- AE8. **Covers R4.** Sous le Serment de la Solde, la zone 15 se joue avec toute l'armée et la chute du boss ne donne pas de trésor.
- AE9. **Covers R3.** Record 16 : l'avant-garde part de la zone 11 et la règle s'annonce au départ, sans écran de transition.
- AE10. **Covers R21.** Col étroit en zone 12 : 350 soldats, relique légendaire. En zone 17 : 6 s par ennemi, 30 s pour le boss.

### Success Criteria

- Un enfant de 5 ans comprend « il n'y a que 400 places » et « le sable coule, vite ! » sans qu'on lise le texte.
- La zone 16 se franchit plus vite que la zone 15, à l'inverse d'aujourd'hui. Mesuré à la Croisade 7 : 34 s puis 10 s avec les règles, 19 s puis 20 s sans (peu de graines, à reconfirmer en U5).
- Lancer ses compétences compte davantage sous le sablier : zones 16 et 17 en 34 s avec, 130 s sans (Croisade 9, 8 graines). Sans règle, l'écart est de 75 à 167 s.

### Scope Boundaries

- Deux règles, une voie. Aucune autre règle, aucun nouvel écran, aucun mode.
- Aucune modification des cibles des Serments, des biomes, des Vœux ni du gain de Légende.
- Les nombres de vie et d'or par tour restent ceux de `ZONE_SCALE`.

**Considéré et non construit**

- **Payer l'or des dégâts perdus quand le verre se vide.** Aucun effet mesurable sur le front ni sur la durée. À revoir si le retour au début est vécu comme une injustice.
- **Un verre qui ne s'agrandit pas.** Les fronts tombent davantage et un joueur trop faible peut rester bloqué sans fin.
- **Un verre qui casse au bout d'un ou deux tours.** Refusé au banc au tour III, et la règle disparaîtrait au moment où elle se sent.
- **Régler le nombre exact de soldats par troupe.** Un curseur par troupe est un écran, pas un geste.
- **Une explication sous Serment que « la règle dort ».** L'absence de pastille suffit. À revoir si Etienne la cherche.

### Deferred to Follow-Up Work

- D'autres règles de tour, si l'usage montre que le cycle de trois lasse.
- Une voie plus dure à partir de la Croisade 8, où le col étroit ne coûte presque rien en zones 11 à 14 (Risques).

### Dependencies / Assumptions

- Le travail en cours sur le sac de reliques touche aussi `src/App.svelte` ; la première PR part de `main` après sa fusion.
- `docs/plans/` reçoit ce fichier au début de la première PR.

### Sources / Research

- Tours et zones : `src/lib/content.js:220-272`.
- Carrefour : `src/lib/route.js:65-83`, `src/App.svelte:126` (12 s), `956`, `1394`.
- Boucle de combat : `src/App.svelte:858-898` (apparition), `1743-1942` (battement), `1970-2001` (rattrapage).
- Retour de vie d'un boss : `BREACH_TICKS`, `TELEGRAPH_TICKS` et l'invariant « rater un contre ne fait jamais perdre » (`src/lib/boss.js:13-15`, `29`, `78-79`).
- Dégâts par troupe : `src/lib/factors.js:28`. Rôles : `src/lib/roles.js`. Techniques : `src/lib/techniques.js`.
- Élans : `src/lib/elan.js`, `src/lib/wonders.js:54`, `src/components/Elan.svelte`.
- Serments : `src/lib/serments.js:45-57`. Avant-garde : `src/lib/avant-garde.js:4-10`. Légende : `src/lib/legende.js`.

---

## Planning Contract

### Key Technical Decisions

- KTD1. **Les règles sont des données dans un module pur, `src/lib/regles.js`.** Il répond à quatre questions : quelles règles pour cette zone, qui combat, ce que rapporte le boss, que garder d'une sauvegarde. Le jeu et le banc l'appellent tous les deux, sinon le banc mesurerait une autre règle que celle jouée. Le cycle est un tableau `[['armee'], ['sablier'], ['armee', 'sablier']]`, jamais un `if (zone === 11)`. Le Serment en cours est un argument : il rend une réponse vide. Governs R1, R2, R4, R5, R6.
- KTD2. **L'armée comptée ouvre, le sablier suit.** Le banc refuse le sablier en zones 11 à 15 à toutes les longueurs essayées et l'accepte en zones 16 à 20. L'ordre sert aussi la progression : on apprend d'abord un choix sans pression de temps. Governs R1, R23.
- KTD3. **400 soldats : la seule limite essayée qui serre et que le banc accepte.** À 300, le refus est net (la forge déplace le front de 2,5 zones) ; à 350, il est mince ; 600 passe mais ne se sent qu'à partir de la Croisade 6. À 400, un joueur de Croisade 3 (443 soldats) sent à peine la règle et un joueur de Croisade 6 garde 20 à 30 % de sa force. La hausse de 400 par tour suit l'armée, qui passe de 1 525 soldats en zone 20 à 2 290 en zone 30 dans une Légende profonde. Une limite fixe à 400 coûterait jusqu'à 0,7 zone de profondeur de plus en Légende. Governs R6.
- KTD4. **Deux comptes : les soldats possédés et les soldats au combat.** `placer(counts, limite, repos)` donne les seconds. Les dégâts, les rôles, les techniques et les rangs affichés lisent les seconds ; les paliers, les compagnonnages, les prix, les succès et les ralliements lisent les premiers. `tierDps` reçoit donc les deux. Recruter au-delà de la limite garde ainsi un intérêt : le palier suivant profite aux soldats alignés. Governs R9.
- KTD5. **Le geste : cinq gros jetons à la place des petites pastilles de composition.** `CompositionReadout` montre déjà une pastille par troupe sous l'ennemi. Pendant un tour compté, ces pastilles et la ligne de conseil laissent la place à cinq boutons natifs d'au moins 56 px : cinq jetons et leurs écarts font 312 px, ils tiennent à 375 px. L'écran ne gagne qu'une rangée, pendant ces tours seulement. Les rangs de l'armée ne conviennent pas : environ 26 px de large sur téléphone. La caserne non plus : toucher une ligne y recrute déjà. Governs R8.
- KTD6. **Le choix automatique ne punit jamais.** L'écart entre lui et le meilleur choix vaut jusqu'à 45 % de dégâts en plus (Croisade 5 et 6), mais 0,1 zone de front. Un enfant qui ne touche à rien avance ; celui qui essaie est récompensé. Le meilleur choix est presque toujours « les chevaliers au camp », pour garder le critique des paysans. Governs R7, R23.
- KTD7. **Le sable coule quand trois conditions tiennent : `withAnim`, onglet visible, combat à l'écran.** `withAnim` seul ne suffit pas : un onglet caché, avant l'étranglement fort du navigateur, reçoit un battement par seconde environ et passe encore par le chemin direct. `avancerVisiteur` teste déjà `document.hidden` pour cette raison (`src/App.svelte:1600-1601`). En rattrapage, le verre reste figé et les dégâts comptent : c'est le principe écrit en `src/App.svelte:1922`, « jamais hors ligne ». Conséquence assumée : cacher l'onglet, ouvrir une fenêtre ou recharger la page évite le sable. Le banc, lui, le fait couler tout le temps ; il mesure donc le cas le plus dur. Governs R15.
- KTD8. **Le verre double à chaque retournement.** C'est la garantie qu'aucun joueur ne reste coincé : l'or ne vient que des ennemis vaincus, un sable à taille fixe pourrait bloquer pour toujours. Avec le doublement, la pire vague mesurée dure 200 à 250 battements, comme aujourd'hui. Le retour de vie reprend la vie d'apparition, mémorisée dans `spawnNextEnemy` après la moisson et l'éveil, pas `hpMax`. Il remet à zéro les coups, les annonces, le télégraphe et la faille. Governs R13, R14.
- KTD9. **Le verre n'est pas sauvegardé, le choix des troupes l'est.** Recharger la page rend un verre neuf et garde la vie de l'ennemi. Le champ `repos`, `[]` par défaut, est additif : `SAVE_VERSION` reste à 6 (`src/lib/save.js`). Au chargement, un identifiant inconnu est retiré, et un choix qui viderait le champ est ignoré. Une nouvelle Croisade ou une Légende remet `repos` à vide. Governs R10, R13.
- KTD10. **La récompense est un moment, pas un multiplicateur.** Le premier tirage du boss utilise des poids `{ commun: 0, rare: 0, legendaire: 1 }`, que `rollRelique` accepte déjà (`src/lib/reliques.js:54`), et l'Élan `ban` existant (×4, 16 s) démarre. L'Élan ne s'use pas pendant la transition (garde `isRespawning`, `src/App.svelte:1746`) : il s'entend en entier au tour suivant. Le trésor tombe aussi en rattrapage, l'annonce étant réservée au direct. Governs R17, R18, R19.
- KTD11. **Le col étroit gagne sur un axe neuf : la rareté.** Butin, gloire, temps et or sont pris par les quatre voies existantes, et un test interdit deux voies sur le même axe (`src/lib/route.test.js:34`). `voieEffects` reçoit trois clés neutres : `limiteMult: 1`, `sableMult: 1`, `reliqueSure: false`. La voie reste hors de la rotation `paris` : l'y ajouter décalerait tous les carrefours connus depuis la zone 2. À partir de la zone 11, le carrefour rend `['directe', paris[zone % 4], 'etroit']`.
  La limite baisse à ×0,875, soit 350 soldats. Prise à tous les carrefours, la voie sort des bornes à ce réglage (compagnonnages 1,067) comme à ×0,75 (forge 2,70 zones), mais les quatre voies actuelles en sortent aussi quand on les tient tout du long : forge jusqu'à 1,81 zone, compagnonnages jusqu'à 1,070. À ×0,875, le col étroit reste dans ce que le jeu accepte déjà ; à ×0,75, il en sort. Governs R20, R21, R22.
- KTD12. **Annonce en trois temps, avec ce qui existe.** Une ligne dans les faits de l'écran de transition (`.zone-feats`), une pastille permanente dans `ZonePuces`, et le bandeau `Annonce` quand la partie commence dans un tour à règle. Les faits sont indexés par leur emoji (`{#each feats as f (f.sprite)}`) : deux lignes ne doivent jamais partager le même. Governs R3.
- KTD13. **Le recrutement automatique compare des gains réels.** Il classe aujourd'hui sur la force d'un soldat isolé (`src/App.svelte:1678-1696`). Sous la limite, chaque option vaut la différence de force de l'armée alignée avec une unité de plus ; une option sans gain sort de la liste. S'il ne reste rien, l'or s'accumule pour la zone suivante. Hors tour compté, le calcul actuel reste tel quel. Governs R11.

### Interactions avec le reste du jeu

- **Serments.** Les cibles vont de la zone 10 à la zone 17 (Pèlerin 13, 14, 15 ; Mains nues 15, 16, 17 ; Solde 10, 15, 17). Les règles dorment pendant un Serment : les cibles gardent leur calage et le banc le vérifie déjà. Le revers : un Serment devient aussi une façon de traverser les zones 11 à 17 sans règle.
- **Avant-garde.** Le départ en zone 11 demande un record de 16, en zone 16 un record de 21. Un départ en zone 16 ne passe pas par le trésor de la zone 15. Les tests d'avant-garde passent ; hors borne, le front moyen avec avant-garde perd 0,8 zone à la Croisade 7 (16,2 à 15,4) et 0,2 à 0,3 ensuite.
- **Légende.** Elle s'ouvre en zone 10 et paie 2 points par zone. Profondeurs mesurées sur 6 graines, avant et après : 18,7 à 18,3 ; 22,0 à 21,5 ; 24,7 à 24,2 ; 29,2 à 29,2. Le mur ne recule ni n'avance vraiment. La table de `docs/DESIGN.md` se régénère en U8.
- **Biomes.** Mêmes nombres partout. Fronts à la Croisade 9, arbre complet, 8 graines, avant et après : Croisade 17,1 à 17,0 ; maudites 16,6 à 16,1 ; ombres 15,5 à 14,0 ; écarlate 14,3 à 13,9 ; Néant 13,0 à 12,1. Les ombres perdent le plus, à surveiller.
- **Vœux.** Sous Silence, les compétences ne se lancent plus et le sablier devient plus dur. Le doublement évite le blocage. Non mesuré ; U5 le mesure.
- **Succès.** Les légendaires trouvées comptent dans une famille de succès qui augmente l'effet des reliques (`src/lib/achievements.js:137`). Le trésor et le col étroit la font avancer plus vite. Les seuils et le bonus total ne changent pas.

### Impact mesuré de l'ensemble

Croisades 1 à 10, limite 400, sable 15 et 75, trésor compris : fronts 7,1 ; 9,0 ; 12,2 ; 12,7 ; 13,1 ; 13,9 ; 16,9 ; 17,1 ; 17,4 ; 17,5 (200 graines, contre 7,1 ; 9,0 ; 12,3 ; 12,8 ; 13,3 ; 14,5 ; 17,1 ; 17,5 ; 17,7 ; 17,8 sans règle). L'écart va de 0 à 0,6 zone, le plus fort à la Croisade 6. Le verre se retourne 9 à 10 fois par Croisade à partir de la septième, presque toujours en zones 17 et 18.

### Assumptions

Choix faits sans Etienne, les plus simples pour un enfant et les plus sûrs pour l'équilibre.

- « La vague recommence depuis le début » veut dire l'ennemi en cours, pas la zone.
- Le trésor va au boss qui ferme le tour, pas à chaque zone.
- Une règle qui dort sous Serment vaut mieux qu'un recalage des neuf cibles.
- Cacher l'onglet pour éviter le sable n'est pas une triche à combattre.

### Risques

| Risque | Parade |
|---|---|
| Le rythme ne pèse presque pas : zones 16 et 17 en 30 s au rythme parfait, 34 s sans | Le dire à Etienne. Le sablier valorise les compétences, pas la Frappe. Un retour de la Frappe sur le sable serait une autre règle, à mesurer |
| À la Croisade 8 et après, le col étroit ne coûte presque rien en zones 11 à 14 | Mesuré à ×0,75 : deux fois plus de légendaires (33 contre 16 à la Croisade 8), niveaux de forge inchangés. Si Etienne trouve la voie gratuite, ×0,75 est le cran suivant ; ×0,5 est trop dur (Croisade 7 de 16,9 à 14,4) |
| Le meilleur choix de troupes est presque toujours le même | Assumé pour un premier pas. Les affinités de l'ennemi le font bouger un peu ; le retour visuel immédiat garde le geste vivant |
| Les jetons poussent le combat hors de l'écran à 375 px | U3 le vérifie à 320, 375 et 768 px ; en dernier recours, la ligne de tête « Composition » se masque pendant le tour |
| Un calcul lit encore les soldats possédés au lieu des alignés | U2 liste chaque lecture de `counts` dans `src/App.svelte` ; le test d'unité compare la force affichée et celle qui frappe |
| Une borne tombe à l'intégration alors que le prototype passait, parce que les marges sont de quelques centièmes | Écrire le tirage dans le même ordre que le prototype : le trésor ne consomme aucun tirage de plus. Si le refus reste sous 0,05, le rapporter comme tel à Etienne, sans relâcher la borne |
| Le rythme parfait ne gagne plus que 10,8 % à la Croisade 10, plancher à 10 | Tout durcissement du sable passe d'abord par cette borne : 10 et 40 battements la cassent |

---

## Implementation Units

Chaque unité se vérifie en moins de 3 minutes. Le banc complet tient dans cette boucle : `npm test` entier, 200 graines comprises, prend 43 s sur cette machine au repos. La passe navigateur complète revient à l'orchestrateur, une fois par PR.

### PR 1 : l'armée comptée

La plus petite chose amusante : une règle, un geste, un trésor. **Si une seule PR doit partir, c'est celle-ci.** Le tour IV et les suivants y restent sans règle.

### U1. Règles pures et banc de l'armée comptée

- **Goal :** savoir, avant tout pixel, que la limite et le trésor tiennent les bornes.
- **Requirements :** R1, R2, R4, R5, R6, R7, R9, R10, R17, R19, R23 ; KTD1 à KTD4, KTD6, KTD10.
- **Dependencies :** aucune.
- **Files :** `src/lib/regles.js`, `src/lib/regles.test.js`, `src/lib/factors.js`, `src/lib/factors.test.js`, `scripts/simulate.mjs`, `scripts/simulate.test.js`, `docs/plans/`.
- **Approach :** `reglesDe(zone, serment)` rend `{ ids, limite, sable }`. `placer(counts, limite, repos)` rend les soldats alignés. `tresorDuBoss(zone, serment)` dit si le tour se ferme. `sanitizeRepos` relit une sauvegarde. Le simulateur appelle ces fonctions dans `dpsOf`, dans la valeur d'une recrue et à la chute du boss ; une recrue sans gain sort de ses achats, sinon il dépense son or pour rien. Une option `repos: 'meilleur'` joue le meilleur des 31 choix possibles.
- **Execution note :** l'unité ne change rien à l'écran ; elle se fusionne avec U2, jamais seule.
- **Test scenarios :**
  - Covers AE1, AE2, AE3, AE5, AE8 en valeurs exactes.
  - Zones 1 à 10 : réponse vide, et une partie simulée jusqu'à la zone 10 est identique à celle d'avant.
  - Moins de soldats que de places : tout le monde combat.
  - `repos` contenant toutes les troupes possédées, un identifiant inconnu ou un type inattendu : le champ n'est jamais vide.
  - Covers AE4. La force d'une troupe rappelée utilise le palier de toute la troupe.
  - Preuve que la mesure porte : au moins une partie simulée laisse des soldats au camp.
- **Verification :** `node --test src/lib/regles.test.js src/lib/factors.test.js`, puis le banc à 200 graines avec le choix automatique et avec le meilleur.
- **Stop :** une borne tombe. Seul repli permis sans Etienne : 600 soldats, accepté lui aussi, en le signalant car la règle se sent alors plus tard. 450 et 500 sont refusés.

### U2. La règle se voit et s'applique

- **Goal :** entrer en zone 11 change le combat, et l'écran dit pourquoi.
- **Requirements :** R3, R4, R5, R7, R9, R11 ; KTD4, KTD12, KTD13 ; F1.
- **Dependencies :** U1.
- **Files :** `src/App.svelte`, `src/components/ZonePuces.svelte`, `src/components/ArmyRanks.svelte`, `src/lib/economy.js`, `src/lib/economy.test.js`, `features/regles/regles.feature`, `features/regles/regles.steps.js`, `features/vocabulaire.json`, `features/zones/profondeur.feature`, `features/INVENTAIRE.md`, `scripts/verif/armee.mjs`, `scripts/verif/avantgarde.mjs`, `scripts/verif/README.md`.
- **Approach :** un dérivé `alignes` remplace `counts` dans `roleFx` (574), `techniques` (575), `troopDpsByTier` (583), `compo` (730), `compoAdvice` (734) et la propriété `counts` d'`ArmyRanks` (2419). Les lignes de la caserne (818-839), les paliers et la fiche d'entraînement (1428-1443) gardent les soldats possédés. La pastille dit « 🧮 400 au combat ». L'annonce de la transition s'ajoute à `feats` quand `cycleOf(next)` change ; au départ d'une Croisade, `pushPop('visiteur', …)` la porte. Le domaine Gherkin `regles` réserve « règle », « sablier » et « jeton » ; « camp » est déjà pris par les étapes du tir et du rattrapage.
- **Patterns to follow :** `docs/solutions/patterns/svelte-dependances-cachees.md` : passer les dépendances en argument.
- **Test scenarios :**
  - Covers AE1. Scénario de logique sur les zones 10, 11, 15 et 16.
  - Covers AE9. `@navigateur` : départ en zone 11, bandeau et pastille présents.
  - Covers AE8. Sous Serment : pas de pastille, armée entière.
  - Recrutement automatique, champ plein de paladins et de champions : aucun paysan acheté ; un achat qui franchit un palier utile passe.
  - La force affichée par troupe égale celle qui sert au coup.
  - Rattrapage de 100 battements en zone 11 : la limite s'applique aussi.
- **Verification :** build, `npm test`, sondes `armee.mjs` et `avantgarde.mjs`.

### U3. Choisir qui combat

- **Goal :** un toucher envoie une troupe au camp, un toucher la rappelle.
- **Requirements :** R8, R10 ; KTD5, KTD9 ; F2.
- **Dependencies :** U2.
- **Files :** `src/components/JetonsArmee.svelte`, `src/App.svelte`, `src/lib/save.js`, `src/lib/save.test.js`, `features/regles/regles.feature`, `features/regles/regles.steps.js`, `features/INVENTAIRE.md`, `scripts/verif/armee.mjs`, `scripts/verif/mobile.mjs`.
- **Approach :** les jetons remplacent les pastilles et le conseil de `CompositionReadout` ; la ligne de tête reste. Chaque jeton montre le portrait de la troupe, le nombre au combat en gros et, dessous, le nombre au camp avec 🏕️. Au-dessus, « 400 / 863 ». Une troupe au camp est grise. Après un toucher, un message court donne l'effet : « Force de l'armée : +38 % » ou « −12 % ». Le CSS vit dans le composant.
- **Test scenarios :**
  - Covers AE3, AE5. `@navigateur`.
  - 320, 375 et 768 px : chaque jeton mesure au moins 56 px (48 à 320 px), aucun débordement horizontal, le point touché au centre et près des bords est bien le jeton.
  - Rechargement : le choix est gardé. Sauvegarde ancienne sans le champ : aucun repos, aucune erreur.
  - Nouvelle Croisade et Légende : choix remis à vide.
  - Zone 16 : les jetons disparaissent, les pastilles de composition reviennent.
  - Atteignable au clavier, nom accessible « Envoyer les chevaliers au camp » ou « Rappeler les chevaliers ».
- **Verification :** build, tests, sondes `armee.mjs` et `mobile.mjs`.

### U4. Le trésor du tour

- **Goal :** la chute du boss de la zone 15 se fête et ouvre la zone 16 en trombe.
- **Requirements :** R9, R17, R18, R19 ; KTD10 ; F3.
- **Dependencies :** U1, U2.
- **Files :** `src/App.svelte`, `features/regles/regles.feature`, `features/regles/regles.steps.js`, `features/INVENTAIRE.md`, `scripts/verif/fin.mjs`.
- **Approach :** dans la branche boss de `applyOneTick` (1845-1922), le premier tirage reçoit les poids du trésor ; le Ban remplace l'Élan en cours, après `fanfareSurge`. La transition ajoute « 👑 Trésor du tour : relique légendaire et Ban de guerre ! » et « 🏕️ Toute l'armée revient ! ». L'éclat des légendaires se déclenche déjà tout seul.
- **Test scenarios :**
  - Boss de la zone 15 : première relique légendaire, Ban lancé. Boss de la zone 14 : tirage normal.
  - Biome qui double le butin : une seule légendaire garantie, la seconde relique tirée normalement.
  - Néant : pas de relique, Ban lancé, texte sans relique. Serment : rien.
  - Rattrapage : relique et Ban accordés, aucune annonce.
  - Fanfare de l'Arbre au même boss : une seule ligne de Ban affichée.
- **Verification :** build, tests, sonde `fin.mjs`. Puis la passe complète de la PR 1 par l'orchestrateur.

### PR 2 : le sablier et la voie

### U5. Le sable au banc

- **Goal :** caler le verre avant de le dessiner.
- **Requirements :** R1, R12, R13, R14, R16, R23 ; KTD2, KTD7, KTD8.
- **Dependencies :** U1.
- **Files :** `src/lib/regles.js`, `src/lib/regles.test.js`, `src/lib/sablier.js`, `src/lib/sablier.test.js`, `scripts/simulate.mjs`, `scripts/simulate.test.js`.
- **Approach :** `verreNeuf(ticks)`, `ecouler(verre)` et `retourner(verre)` ; le verre porte sa taille et ce qui reste. Les nombres vivent dans `regles.js` : 15 et 75 battements. Le cycle complet des trois entrées s'active ici. Le simulateur fait couler le sable à chaque battement de combat.
- **Test scenarios :**
  - Covers AE6 en battements : 15, 30, 60 ; boss 75, 150.
  - Un joueur trop faible finit toujours par passer : pour tout temps de combat fini, le nombre de retournements est borné.
  - Une partie simulée retourne le verre au moins une fois à partir de la Croisade 7.
  - Mesure rapportée sans borne : Vœu de Silence, départ zone 16 en avant-garde, compétences coupées.
- **Verification :** tests unitaires, puis le banc à 200 graines avec toutes les règles et le trésor.
- **Stop :** une borne tombe. Replis permis, dans l'ordre : 20 et 100 battements, puis pas de sable au tour V. Au-delà, rendre compte.

### U6. Le sablier à l'écran

- **Goal :** voir le sable couler, le voir se retourner, avoir envie de lancer ses compétences.
- **Requirements :** R3, R12 à R16 ; KTD7, KTD8, KTD9, KTD12 ; F4.
- **Dependencies :** U5.
- **Files :** `src/components/Sablier.svelte`, `src/App.svelte`, `features/regles/regles.feature`, `features/regles/regles.steps.js`, `features/INVENTAIRE.md`, `scripts/verif/sablier.mjs`, `scripts/verif/README.md`.
- **Approach :** une barre dorée pleine largeur juste sous la barre de vie, avec ⌛ et les secondes en gros. Elle rougit et tremble dans le dernier quart. Verre vide : le sablier se retourne, la barre de vie remonte, un message dit « ⌛ Le sable est écoulé ! L'ennemi reprend des forces. », la barre porte « ×2 ». `spawnNextEnemy` mémorise la vie de départ. `sableCoule` réunit les conditions de KTD7 ; la liste des fenêtres s'appuie sur `fenetreOuverte` (813), à compléter avec le sac, le Conseil, les statistiques et la Croisade, sans changer ce que `fenetreOuverte` règle déjà pour les succès.
- **Test scenarios :**
  - Covers AE6, AE7.
  - Onglet caché mais encore cadencé à un battement par seconde : le verre ne bouge pas.
  - Pas de tir, transition, chaque fenêtre ouverte : verre figé, puis reprise au même niveau.
  - Boss au second télégraphe quand le verre se vide : annonces reprises depuis la première, faille fermée, aucun contre fantôme.
  - Ennemi doré, ennemi affaibli par la moisson : doré gardé, vie de départ reprise et non vie maximale.
  - Coup fatal sur le dernier grain : l'ennemi meurt, le verre ne se retourne pas.
  - Rechargement : verre neuf, vie de l'ennemi gardée.
  - `prefers-reduced-motion` : ni tremblement ni rotation, le message reste.
- **Verification :** build, tests, sondes `sablier.mjs` et `vague.mjs`.

### U7. Le col étroit

- **Goal :** le joueur qui trouve la règle facile la serre lui-même et gagne une légendaire.
- **Requirements :** R20, R21, R22, R23 ; KTD11 ; F5.
- **Dependencies :** U4, U6.
- **Files :** `src/lib/route.js`, `src/lib/route.test.js`, `src/App.svelte`, `scripts/simulate.mjs`, `scripts/simulate.test.js`, `features/carrefour/voies.feature`, `features/carrefour/choix.feature`, `features/carrefour/carrefour.steps.js`, `features/INVENTAIRE.md`, `scripts/verif/route.mjs`.
- **Approach :** `voiesPour(zone, { etroit })` ; le jeu passe `etroit` quand une règle est éveillée dans la zone suivante et que le biome lâche des reliques. La description reste une phrase : « Moins de soldats, moins de sable. Le boss lâche une relique légendaire. » En rattrapage, la zone suivante repart sur la voie directe, comme aujourd'hui.
- **Test scenarios :**
  - Zones 2 à 10 : les mêmes voies qu'avant, comparées une à une.
  - Zone 11 et au-delà : trois choix distincts, dont la voie directe et le col étroit ; toujours les mêmes pour une zone donnée.
  - Covers AE10. Sous Serment et dans le Néant : jamais proposée.
  - Zone 15 par le col étroit : une seule légendaire garantie, elles ne se cumulent pas.
  - Banc : le col pris à chaque carrefour, comparé à la voie directe, coûte du front aux Croisades 3 à 7.
- **Verification :** build, tests, sonde `route.mjs`, puis le banc à 200 graines, plus la mesure de la voie prise partout, rapportée à côté des quatre autres.
- **Stop :** une borne tombe sur la voie directe, ou le col étroit pris partout dépasse la pire des quatre voies actuelles (forge 1,81 zone, compagnonnages 1,070). Livrer alors la PR 2 sans la voie et rendre compte.

### U8. Documents et table de Légende

- **Goal :** les documents disent le jeu tel qu'il est.
- **Requirements :** tous.
- **Dependencies :** U5 à U7.
- **Files :** `docs/DESIGN.md`, `SPEC.md`, `docs/ROADMAP.md`, `docs/BACKLOG.md`, `CLAUDE.md` (liste des sondes).
- **Approach :** une section « Les règles de tour » avec les tables de ce plan, regénérées sur le code livré et accompagnées de leur commande. La table de profondeur de Légende se relance avec `node scripts/simulate.mjs --legende` (long, en arrière-plan).
- **Verification :** relecture ; aucun nombre sans sa commande.

---

## Verification Contract

| Porte | Quand | Commande ou moyen |
|---|---|---|
| Boucle courte, moins de 3 min | à chaque itération | `npm run build`, `npm test` (43 s), une ou deux sondes de l'unité |
| Banc, 200 graines | compris dans `npm test` ; à relire en détail à la fin de U1, U5, U7 | `node --test scripts/simulate.test.js` |
| Preuve par retrait | chaque scénario et chaque sonde | vus rouges avec la règle retirée, au moins deux règles cassées par domaine Gherkin |
| Navigateur, passe complète | une fois par PR, par l'orchestrateur | `npm run features:navigateur` et toutes les sondes, à 320, 375, 768 et 1280 px |
| Jeu réel | une fois par PR | une partie amenée en zone 10 puis jouée jusqu'à la zone 16, puis 17 ; un vrai redémarrage du serveur |

Les sondes et `vite preview` tournent hors du bac à sable ; le chemin de Playwright se passe en argument.

## Definition of Done

- R1 à R23 couverts, chaque règle visible du joueur ayant son scénario dans le même commit.
- Banc à 35 tests sur 35 sur 200 graines, bornes inchangées, plus les tests ajoutés.
- Aucun commentaire ajouté au code, tout nombre affiché passe par `formatNumber`.
- Une sauvegarde d'avant s'ouvre en zone 13 sans erreur et la règle s'applique.
- La PR liste les décisions réservées et ce qui n'a pas pu être prouvé.

---

## Ce qui entre en conflit avec l'existant

| Existant | Conflit | Traitement |
|---|---|---|
| `features/zones/profondeur.feature:32`, « Seules la vie et la paie changent d'un tour à l'autre » | Faux à partir de la zone 11 | U2 : l'étape compare les zones 8 et 3 et reste vraie ; retitrer « Au deuxième tour, seules la vie et la paie changent » |
| `features/carrefour/voies.feature`, « Le carrefour revient toutes les quatre zones » | Faux à partir de la zone 11 : un des deux paris cède sa place | U7 : borner le scénario aux zones 2 à 10, ajouter celui des zones 11 et suivantes |
| `src/lib/route.test.js:12` et `:34`, gains et axes connus | Aucun ne connaît la rareté ni la limite | U7 : ajouter l'axe « rareté » et les deux coûts à la liste, sans retirer de contrôle |
| `src/lib/route.test.js:65`, neutre comparé en entier | Trois clés de plus | U7 : mettre à jour l'attendu |
| « La vague » dans le vocabulaire du joueur | Une vague est un ennemi | Le message dit « l'ennemi », pas « la vague » |
| ⏳ | Déjà au carrefour (« Temps écoulé ») et sur un ennemi du Néant (`src/lib/content.js:112`) | Le sablier prend ⌛, libre aujourd'hui |
| ⛺ | Déjà le ralliement des soldats (`src/lib/ralliement.js:5`) | Le camp prend 🏕️, libre aujourd'hui |
| « Rater un contre ne fait jamais perdre » (`src/lib/boss.js:13-15`) | Le sable rend sa vie au boss, contre raté ou non | L'invariant tient : c'est le temps qui coûte, jamais le contre. À écrire dans `docs/DESIGN.md` |
| `docs/DESIGN.md:361-385`, profondeurs de Légende | Baissent de 0 à 0,5 zone | U8 |

---

## À juger par le propriétaire

**À confirmer en premier**

1. L'ordre : armée comptée en zones 11 à 15, sablier en 16 à 20. Le banc refuse l'inverse.
2. Le sablier arrive tard : la zone 16 s'atteint vers la Croisade 7.
3. Les marges du banc sont de quelques centièmes, avec ou sans ce plan. Toute retouche des nombres ci-dessous se remesure.
4. Le rythme de Frappe pèse peu sous le sablier ; ce sont les compétences qui comptent.

**Nombres**

| Choix | Valeur proposée | Autre valeur connue du banc |
|---|---|---|
| Soldats au combat, tour III | 400 | 300 et 350 refusés, 450 et 500 refusés de peu, 600 accepté |
| Hausse par tour | 400 | limite fixe à 400 : jusqu'à 0,7 zone de profondeur en moins en Légende |
| Verre d'un ennemi | 12 s | 16 s accepté, fronts identiques, environ 7 retournements au lieu de 10 ; 8 s refusé |
| Verre d'un boss | 60 s | 80 s accepté |
| Agrandissement du verre | ×2 | fixe : fronts plus bas, risque de blocage |
| Col étroit, limite | ×0,875 (350 soldats) | ×0,75 (300) plus franc, mais plus déséquilibrant qu'aucune voie actuelle ; ×0,5 trop dur |
| Col étroit, sable | ×0,5 (6 s et 30 s) | ×0,75 : mêmes fronts à 0,1 zone près |
| Ban de guerre du trésor | ×4, 16 s, celui qui existe | aucun |
| Jetons | 56 px | non mesuré, à voir au doigt |

**Noms et emojis**

- « L'armée comptée » 🧮, « Le sablier » ⌛, « Le col étroit » 🏔️ (autre nom possible : « Le défilé »), « Trésor du tour » 👑, le camp 🏕️.
- « Le sable est écoulé ! L'ennemi reprend des forces. »
- « Moins de soldats, moins de sable. Le boss lâche une relique légendaire. »

**Placements**

- Les jetons sous l'ennemi, à la place des pastilles de composition.
- La barre de sable sous la barre de vie, plutôt qu'un sablier posé dans la scène en face de l'Élan.
- La pastille de règle à côté de celles du Vœu et de la voie.

**Choix de règle faits à ta place**

- Les règles dorment sous Serment, trésor compris.
- Le sable s'arrête quand une fenêtre est ouverte ou l'onglet caché, ce qui permet de l'éviter.
- Les soldats au camp gardent leurs paliers et leurs liens.
- Le trésor se gagne à chaque Croisade, pas une seule fois.
- Le col étroit remplace un des deux paris habituels à partir de la zone 11, au lieu d'un quatrième bouton.
- Le recrutement automatique garde l'or quand aucun achat ne renforce l'armée alignée.
- Le tour V cumule les deux règles, puis le cycle de trois recommence.
