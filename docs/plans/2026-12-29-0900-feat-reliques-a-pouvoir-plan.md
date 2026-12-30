---
title: Les reliques à pouvoir - Plan
type: feat
date: 2026-12-29
topic: reliques-a-pouvoir
artifact_contract: ce-unified-plan/v1
product_contract_source: owner-decisions
execution: code
---

# Les reliques à pouvoir - Plan

## Goal Capsule

- **Objectif :** trois légendaires pareilles deviennent, au toucher, une relique mythique qui plie une règle de tour. Le joueur coincé vers la zone 17 avance de nouveau, et il voit pourquoi.
- **Moyen :** quatre pouvoirs, un par emplacement (KTD1). L'arme entame l'ennemi pour de bon, l'armure fige le sable pendant une faille, la bannière ouvre 100 places de plus, l'amulette garde du sable pour l'ennemi suivant.
- **Ordre d'autorité :** les décisions d'Etienne (Key Decisions), puis les exigences R1 à R24, puis les KTD, puis les hypothèses. Noms, seuils et placements restent à son jugement (section « À juger par le propriétaire »).
- **Conditions d'arrêt :** s'arrêter et rendre compte, chiffres à l'appui, si une borne de `scripts/simulate.test.js` tombe sur 200 graines, si une cible de Serment bouge, ou si une sauvegarde ancienne perd une relique. Aucune borne n'est relâchée, aucune graine n'est changée.
- **Profil d'exécution :** deux PR. La première (U1 à U5) livre le rang mythique, les quatre pouvoirs et la grande scène. La seconde (U6) livre le Grand Coffre.
- **Livraison :** l'exécutant ouvre chaque PR ; Etienne relit et fusionne.
- **Bloquants ouverts :** aucun. Un point à confirmer avant la PR 1 : le joueur de référence du banc (KTD8).

---

## Product Contract

### Summary

Le joueur garde trois Oriflammes légendaires. Le bouton du sac devient violet : « ✨ Mythique ! ».
Dans le sac, une carte montre les trois reliques. Il la touche : l'écran entier s'assombrit, les trois reliques se rejoignent, et une seule en sort, violette.
Sous son nom, une phrase dit ce qu'elle change : « 100 places de plus au combat ».
En zone 11, la pastille de règle passe de 400 à 500, avec un « +100 » violet.
Un nœud nouveau de l'Arbre de Gloire, le Grand Coffre, porte le sac à 90 places.

### Problem Frame

Depuis la Croisade 7, le front reste entre les zones 17 et 17,5 : le sablier y retourne son verre 9 à 10 fois par Croisade.
Les reliques légendaires s'accumulent et ne servent plus qu'au sacrifice.
Un multiplicateur plus grand casse la borne ×16 (`docs/BACKLOG.md`, SAC-02). Il faut donc un déblocage qui change une règle, pas un chiffre.

### Ce que le banc mesure aujourd'hui

Croisades 1 à 10, patience de 300 s par zone. L'écart de forge est la distance, en zones, entre le front avec et sans forge ; sa borne est 1.

| Croisade | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 |
|---|---|---|---|---|---|---|---|---|---|---|
| Front, 200 graines | 7,09 | 8,97 | 12,20 | 12,78 | 13,05 | 13,97 | 16,97 | 17,21 | 17,38 | 17,48 |
| Écart de forge, 1000 graines | 0,05 | 0,53 | 0,18 | 0,51 | 0,06 | 0,97 | 0,47 | 0,68 | 0,86 | **0,99** |

### Quand un joueur a sa première mythique

| Croisade | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 |
|---|---|---|---|---|---|---|---|---|
| Joueur libre : en porte au moins une | 1 % | 13 % | 52 % | 91 % | 100 % | 100 % | 100 % | 100 % |
| Joueur libre : nombre porté | 0 | 0,1 | 0,7 | 1,8 | 3,1 | 3,8 | 4,0 | 4,0 |
| Joueur prudent : en porte au moins une | 0 % | 1 % | 8 % | 21 % | 41 % | 64 % | 80 % | 89 % |

- Le **joueur libre** fond tout triple de légendaires et porte la mythique, même contre une rare bien forgée.
- Le **joueur prudent** ne fond que s'il porte déjà la légendaire de la même sorte.
- La première mythique est plausible dès la **Croisade 4**. C'est plus tôt que « tard », et la moitié des joueurs libres en ont une à la Croisade 5.
- Trois pouvoirs sur quatre dorment jusqu'à la zone 16, atteinte vers la Croisade 7. La mythique arrive donc avant le mur, mais elle ne se sent vraiment qu'au mur.

### Ce que le banc accepte et refuse

Chaque candidat est imposé à tout le monde dès la Croisade 5, sur 200 graines. Sans pouvoir : fronts 16,97 ; 17,21 ; 17,38 ; 17,48, pire écart de forge 0,975.

| Candidat | C7 | C8 | C9 | C10 | Pire écart de forge | Sort |
|---|---|---|---|---|---|---|
| Plaie : l'ennemi ne reprend que la moitié des forces perdues | 17,03 | 17,37 | 17,55 | 17,80 | 0,965 | **retenu, arme** |
| Plaie aux trois quarts rendus | 16,98 | 17,25 | 17,46 | 17,65 | 0,965 | écarté : moins net |
| Places +100 | 16,98 | 17,20 | 17,40 | 17,51 | 1,115 (C6) | **retenu, bannière**, tient à 0,995 dès la Croisade 7 (KTD8) |
| Places +200, +400 | | | | | 1,195 ; 1,105 | refusés |
| Une part des soldats au camp frappe : 10, 25, 50 % | 16,98 | 17,23 | 17,38 | 17,50 | 1,015 ; 1,105 ; 1,145 | refusés |
| Grand verre ×1,5 | 17,03 | 17,32 | 17,57 | 17,78 | 1,065 (C9) | refusé ; un pourcentage de plus |
| Sable gardé en entier, plafond 60 s | 17,10 | 17,43 | 17,68 | 17,86 | 0,965 | refusé : jusqu'à 10 Croisades sur 200 sans un seul verre retourné |
| Sable gardé à moitié, plafond 24 s | 16,98 | 17,25 | 17,45 | 17,64 | 0,965 | **retenu, amulette** |
| Premier verre sans conséquence | 17,18 | 17,50 | 17,80 | 17,90 | 0,980 | écarté : efface la règle |
| Force +25 % à chaque verre retourné | 17,00 | 17,27 | 17,50 | 17,70 | 0,965 | écarté : un pourcentage |
| Coups d'affilée gardés au retournement | | | | 17,48 | 0,975 | écarté : aucun effet |
| Compétences prêtes au retournement | 17,32 | 17,57 | 17,89 | 17,91 | 0,990 | écarté : trop près de la borne, ne se voit pas |

La faille se mesure à part, car le banc verrouillé joue sans failles :

| Avec les failles | C7 | C8 | C9 | C10 | Écart de forge C10 | Pire écart |
|---|---|---|---|---|---|---|
| Sans pouvoir | 16,97 | 17,21 | 17,38 | 17,51 | 1,015 ± 0,054 | 1,130 (C6) |
| Sable gelé, imposé dès C7 : **retenu, armure** | 17,03 | 17,31 | 17,46 | 17,64 | 1,145 ± 0,059 | 1,145 (C10) |

Avec les failles, l'écart de forge dépasse déjà 1 sans aucun pouvoir. Le sable gelé ajoute 0,13 à la Croisade 10, et le banc verrouillé ne le voit pas.

### Key Decisions

Les six premières sont d'Etienne.

- Seules les mythiques portent un pouvoir. Leurs chiffres sont ceux de la légendaire. Governs R1, R2.
- Trois légendaires pareilles, fusion au toucher, scène plein écran, bouton du sac qui signale, mythique reconnue au premier regard. Governs R8 à R14.
- Quatre pouvoirs, un par emplacement. Governs R3.
- Les pouvoirs plient les règles de tour. Governs R4 à R7.
- « Grand Coffre », 90 places, 750 Gloire. Governs R21, R22.
- Une relique forgée ne fusionne jamais seule ; un niveau de sacrifice coûte deux doublons ; une place par sorte. Governs R9, R16, R17.
- Les pouvoirs dorment avec les règles, donc sous Serment (à la place d'Etienne, par défaut). Governs R18.

### Requirements

**Le rang**

- R1. La mythique a les mêmes chiffres que la légendaire de même niveau : effet, prix de forge, poids dans le Halo.
- R2. Elle ne tombe jamais d'un boss, d'un visiteur ni d'un trésor.
- R3. Chaque mythique porte le pouvoir de son emplacement.

**Les pouvoirs**

- R4. Arme, « La plaie ouverte » : quand le verre se vide, l'ennemi ne reprend que la moitié des forces perdues.
- R5. Armure, « Le sable gelé » : le sable ne coule pas tant que la faille d'un boss est ouverte.
- R6. Bannière, « L'appel du camp » : 100 soldats de plus au combat au tour III, et 100 de plus à chaque tour suivant, comme la limite elle-même.
- R7. Amulette, « Le sable gardé » : la moitié du sable restant à la mort d'un ennemi passe dans le verre suivant, 24 secondes au plus.

**La fusion**

- R8. Trois légendaires de la même sorte au sac proposent une fusion, si le joueur n'a pas déjà la mythique de cette sorte.
- R9. Rien ne fond sans geste : ni au butin, ni au chargement, ni à l'import. Les légendaires forgées comptent, car c'est le joueur qui touche.
- R10. Un toucher, une mythique. Un double toucher n'en consomme pas six.
- R11. La mythique naît au meilleur niveau des trois. Si le joueur porte la légendaire de la même sorte, elle prend aussi son niveau et sa patine s'ils sont meilleurs, et se porte toute seule. L'ancienne retourne au sac.
- R12. Sinon elle va au sac, et le joueur décide.

**Ce qui se voit**

- R13. Une mythique se reconnaît sans lire : violet, double cadre, étincelle. Au sac, au panneau, en orbite autour de l'ennemi.
- R14. Le bouton du sac dit « ✨ Mythique ! » tant qu'une fusion attend.
- R15. Chaque pouvoir se voit là où il agit, à 375 px, et se lit en une phrase au panneau et au sac.

**Ce qui ne change pas**

- R16. Deux légendaires pareilles se sacrifient à une mythique, comme à une légendaire. Une mythique ne se sacrifie pas.
- R17. Une mythique occupe une place, et le sac plein ne la fond jamais.
- R18. Sous Serment, les pouvoirs dorment. Ils dorment aussi pour un emplacement fermé par le Vœu de Fer.
- R19. En rattrapage, les places de plus comptent ; le sable ne coule pas, il ne se garde donc pas non plus.
- R20. Aucune sauvegarde ne perd de relique, au chargement comme à l'import.

**Le Grand Coffre**

- R21. Un nœud commun à 750 Gloire donne 30 places. Avec les deux Sacoches, le sac atteint 90.
- R22. Il ne referme pas les Serments d'un joueur dont l'Arbre était fini.

**Le banc**

- R23. Toutes les bornes tiennent, sans être relâchées, avec des mythiques en jeu.
- R24. Le simulateur appelle les mêmes fonctions que le jeu.

### Key Flows

- F1. **La fusion.** Troisième légendaire au sac ; bouton violet ; carte ; toucher ; scène ; mythique portée ou au sac. Covered by R8 à R14.
- F2. **Le mur cède.** Zone 17 : le verre se vide, l'ennemi remonte à moitié, le joueur finit au verre suivant. Covered by R4, R7, R15.
- F3. **Le boss.** Contre réussi, faille ouverte, sable bleu et immobile, coups doublés. Covered by R5, R15.
- F4. **L'armée.** Entrée en zone 11, pastille « 500 au combat ». Covered by R6, R15.

### Acceptance Examples

- AE1. **Covers R1.** Oriflamme mythique +5 et légendaire +5 : même effet, même prix du niveau suivant.
- AE2. **Covers R4.** Un ennemi part à 1 000, il lui reste 400 quand le verre se vide : il remonte à 700. Au verre suivant il lui reste 100 : il remonte à 550.
- AE3. **Covers R6.** Zone 11 : 500 places. Col étroit en zone 12 : 350 + 100, soit 450. Zone 21 : 1 200 + 300, soit 1 500.
- AE4. **Covers R7.** Ennemi tué avec 10 battements restants sur 15 : le verre suivant compte 20 battements, soit 16 s. Boss tué avec 70 battements restants : le suivant compte 45, soit 36 s.
- AE5. **Covers R9.** Une sauvegarde de version 6 avec trois légendaires pareilles : trois légendaires après chargement, une proposition au sac.
- AE6. **Covers R11.** Hache légendaire portée +12, trois Haches au sac +0 : la mythique est portée à +12, patine gardée, la légendaire +12 revient au sac.
- AE7. **Covers R8.** Une Hache mythique portée, trois légendaires au sac : pas de proposition ; elles se sacrifient.
- AE8. **Covers R18.** Serment en zone 18 : ni règle, ni pouvoir, et le panneau le dit.
- AE9. **Covers R22.** Arbre fini à 61 nœuds avant la mise à jour : les Serments restent ouverts, le Grand Coffre s'achète.

### Success Criteria

- Un joueur qui porte les quatre pouvoirs à la Croisade 10 gagne environ un tiers de zone (17,86 contre 17,52 sur 1000 graines).
- Un enfant de cinq ans montre du doigt la relique mythique dans un sac plein.
- Toutes les bornes passent sur les 200 graines verrouillées.

### Scope Boundaries

- Pas de pouvoir sur les rares ni les légendaires, pas de choix de pouvoir, pas de second niveau.
- Pas de fusion automatique vers le mythique.
- **Considéré et non construit :** un pouvoir par relique (seize), un pouvoir dès la zone 1, une collection des mythiques, un son nouveau. Le son des légendaires suffit pour ce lot.

### Deferred

- Un succès « Première mythique ».
- Montrer le pouvoir d'un emplacement avant d'avoir la mythique.

### Dependencies / Assumptions

- Le lot des règles de tour est dans `main` (`8792c33`).
- Le code du prototype n'est pas livré : il a servi à mesurer.

### Sources

- `docs/plans/2026-12-27-1010-feat-sac-par-sorte-plan.md` : ce lot reprend ses exigences reportées (rang, fusion, coffre).
- `docs/plans/2026-12-27-1700-feat-regles-de-tour-plan.md` : règles, sable, col étroit.

---

## Planning Contract

### Key Technical Decisions

- KTD1. **Un catalogue de quatre pouvoirs, un module pur.** `src/lib/pouvoirs.js` exporte `POUVOIRS`, indexé par emplacement (`id`, `nom`, `sprite`, `phrase`), et `pouvoirsActifs(equipped, slots, serment)`, qui rend un ensemble d'identifiants. Aucun autre fichier ne teste la rareté pour savoir si un pouvoir agit. Governs R3, R18, R24.
- KTD2. **La bannière passe par `reglesDe`.** L'argument d'options gagne `placesEnPlus` ; la limite vaut `400 × (rang + 1) × limiteMult + placesEnPlus × (rang + 1)`. L'ajout vient après le col étroit, qui reste donc plus serré que la voie directe. Governs R6.
- KTD3. **Le sable gardé et le sable gelé vivent dans `sablier.js`.** `verreNeuf` garde sa signature. `sableGarde(verre)` rend `min(30, floor(reste / 2))`. `sableCoule` reçoit `gele`. `reprendre(pv, pvDepart, pouvoirs)` rend la vie après retournement. Governs R4, R5, R7.
- KTD4. **`verreBase` vaut la taille à la naissance, réserve comprise.** `Sablier.svelte` affiche `round(taille / base)`. Sans cela, un verre agrandi par la réserve montrerait un faux « ×2 ». Governs R7, R15.
- KTD5. **La plaie garde le reste du retournement tel quel.** Les annonces du boss repartent à zéro comme aujourd'hui. Un boss qui remonte sous un seuil déjà passé refait donc son annonce : c'est une chance de contre de plus, et c'est ce que le prototype a mesuré. Governs R4.
- KTD6. **Deux échelles de rareté.** `RARITY_LADDER` s'arrête à légendaire et sert la fusion sans geste. La fusion au toucher a ses propres fonctions, `fusionsMythiques(inventory, equipped)` et `forgerMythique(inventory, equipped, defId, nextUid)`. Le chargement ne peut donc pas fondre une légendaire. Governs R8 à R12, R20.
- KTD7. **`weakestSorte` ignore les mythiques.** À force égale avec une légendaire, le départage pourrait sinon en choisir une. Il y a seize sortes mythiques au plus et 30 places au moins : il reste toujours une autre sorte à fondre. Governs R17.
- KTD8. **Le banc prend un joueur prudent, et le dit.** La borne de forge est lue avec un joueur qui ne quitte jamais une rare +18 pour une légendaire +0, car sa valeur immédiate est plus basse. Un joueur qui porte simplement une légendaire possédée en trois exemplaires, sans aucune mythique, dépasse déjà la borne aujourd'hui : 1,273 ± 0,024 sur 1000 graines. Le joueur libre avec les quatre pouvoirs donne 1,304 ± 0,024. Le lot ajoute donc 0,03 à un écart qui existait. Le joueur de référence devient le prudent, et un test de plus impose les quatre pouvoirs à tout le monde à partir de la Croisade 7. Le joueur libre reste une mesure à la main, écrite dans `docs/DESIGN.md`. Governs R23.
- KTD9. **Pas de niveau hérité d'une autre sorte ni d'une rare.** Hériter du niveau d'une rare portée fait monter l'écart de forge à 1,170. Seule la légendaire portée de la même sorte transmet. Governs R11.
- KTD10. **Le Grand Coffre est un nœud commun, sous l'Intendant.** Identifiant `grand-coffre`, 📦, profondeur 9 (750 Gloire), x 4, y 6, prérequis `intendant`, effet `invCap: 30`. Dans la branche Reliques, il ferait partie de ce que l'Écho de la branche exige, et le refermerait. Governs R21.
- KTD11. **`horsSerment: true` est une donnée du nœud.** `noeudsManquants` et l'arbre fini du simulateur l'ignorent. Le succès de l'Arbre entier le compte, mais reste acquis à qui l'a déjà. Governs R22.
- KTD12. **`SAVE_VERSION` reste 6.** La rareté est une chaîne ; `hydrate` garde toute relique dont le `defId` est connu. Rien n'est à migrer. Limite connue : une ancienne version du jeu (page restée ouverte, cache hors ligne de l'application installée, code importé sur un appareil en retard) ne conserve pas les mythiques. Son affichage lève une erreur, la couleur de la rareté y manque ; sac plein, son rangement fond la mythique ; puis elle réécrit la même sauvegarde. Monter la version n'y changerait rien : `parseSave` de l'ancienne version ne refuse aucun numéro (`migrate` rend telle quelle une version supérieure ou égale à la sienne). Governs R20.
- KTD13. **La réserve de sable ne se sauvegarde pas.** Elle vit en mémoire comme le verre, et se vide au rechargement, à une nouvelle Croisade et dans une zone sans sable. Governs R7.
- KTD14. **La scène suit `EvolutionScene`.** Même durée de 2,8 s, même jeton anti-réentrée, même son. Le sable est figé pendant ce temps par le sac ouvert ou par `fenetre`. Governs R10, R14.

### Les quatre pouvoirs

Pouvoir seul, imposé dès la Croisade 7, 200 graines ; la mesure de référence donne 17,48 à la Croisade 10 (erreur type 0,05).

| Emplacement | Pouvoir | Front C10 | Pire écart de forge | Phrase affichée | Ce qui se voit en combat |
|---|---|---|---|---|---|
| ⚔️ Arme | 💢 La plaie ouverte | 17,80 (+0,32) | 0,965 | « Quand le sable est écoulé, l'ennemi ne reprend que la moitié de ses forces. » | La barre de vie remonte à moitié ; la part perdue pour de bon reste hachurée en violet ; message « 💢 La plaie reste ouverte ! » |
| 🛡️ Armure | 🧊 Le sable gelé | 17,64 contre 17,51 avec failles (+0,13) | hors du banc verrouillé | « Le sable s'arrête pendant une faille. » | La barre de sable devient bleu glace, immobile, ⌛ devient 🧊, en même temps que « 💥 FAILLE OUVERTE » |
| 🚩 Bannière | 🎏 L'appel du camp | 17,51 (+0,03, dans le bruit) | 0,995 | « 100 places de plus au combat. » | Pastille « 🧮 500 au combat » avec « +100 » violet ; total des jetons « 500 / 863 » |
| 📿 Amulette | 🫙 Le sable gardé | 17,64 (+0,16) | 0,965 | « La moitié du sable restant passe à l'ennemi suivant. » | Bout violet dans la barre de sable, « 🫙 +5 s » à l'arrivée de l'ennemi |

- **La bannière ne déplace pas le front à la Croisade 10.** À ce stade les zones 11 à 15 se traversent vite ; elle fait gagner 3 s sur 73 à la Croisade 7. Imposée dès la Croisade 5, elle vaut 0,13 et 0,24 zone aux Croisades 5 et 6. Elle se sent donc surtout chez un joueur libre, et au tour V, que le banc n'atteint pas.
- La hausse par tour (R6) donne le même résultat que +100 fixe dans les zones que le banc atteint. En Légende, sur 6 graines, les profondeurs sont identiques avec +100 fixe, avec la hausse et sans pouvoir : 19, 22, 27, 32, 40, 49, 60. Des pouvoirs démesurés les bougent d'une zone au plus.

### Impact mesuré de l'ensemble

Quatre pouvoirs réunis. Le joueur prudent sacrifie et garde sa patine. Dans la colonne « imposés », tout le monde a les pouvoirs sans porter de mythique : seul le pouvoir est jugé.

| Mesure | Aujourd'hui | Joueur prudent, quatre pouvoirs | Avec le Grand Coffre | Quatre pouvoirs imposés dès C7 | Borne |
|---|---|---|---|---|---|
| Forge, 200 graines | 0,975 ± 0,050 (C10) | 0,960 ± 0,078 (C6) | 0,960 ± 0,078 (C6) | 0,965 ± 0,077 (C6) | 1 |
| Forge, 1000 graines | 0,994 ± 0,023 (C10) | 0,966 ± 0,034 (C6) | 0,965 ± 0,034 (C6) | 0,971 ± 0,034 (C6) | 1 |
| Forge à C10, 1000 graines | 0,994 ± 0,023 | 0,678 ± 0,022 | 0,666 ± 0,022 | 0,863 ± 0,018 | 1 |
| Compagnonnages, 1000 graines | 0,935 | 0,935 | 0,935 | 0,935 | 1,05 |
| Fronts C7 à C10, 1000 graines | 16,99 ; 17,21 ; 17,38 ; 17,52 | 16,99 ; 17,24 ; 17,44 ; 17,64 | 16,99 ; 17,23 ; 17,44 ; 17,62 | 17,07 ; 17,40 ; 17,59 ; 17,86 | |
| Croisades sans verre retourné, dès C7 | 0 | 0 | 0 | 0 | 0 |
| Suite `simulate.test.js` | 44 sur 44 | 44 sur 44 | 44 sur 44 | non lancée | |

Deux autres blocs de 200 graines, suite complète, Grand Coffre compris dans les deux colonnes :

| Bloc | Sans mythique | Joueur prudent, quatre pouvoirs |
|---|---|---|
| `SEED_SET=1` | 2 échecs : forge 1,05 (C6), plancher du rythme 9,7 % (C10) | 1 échec : forge 1,025 (C6) |
| `SEED_SET=2` | 1 échec : forge 1,015 (C10) | aucun |

Le lot n'ajoute aucun échec sur ces blocs. Celui de la Croisade 6 existe sans lui.

Grand Coffre seul, 200 graines : 0,965 (C6), 0,935 à la Croisade 10. Sa Gloire part plus tard dans les Échos, d'où l'écart avec aujourd'hui.

Les écarts entre 0,960 et 0,975 sont plus petits que l'erreur type : le lot ne dégrade pas la borne, il ne l'améliore pas non plus de façon prouvée. À la Croisade 10, la baisse est nette, parce que les pouvoirs aident aussi le joueur qui ne forge pas.

### Interactions avec le reste du jeu

- **Serments.** Les règles dorment, donc les pouvoirs aussi. Les cibles ne bougent pas.
- **Col étroit.** 450 places au lieu de 350 avec la bannière. Le verre deux fois plus petit réduit aussi le sable à garder.
- **Trésor du tour.** Il donne plus de légendaires, donc rapproche la mythique.
- **Sacrifice.** Les doublons gardent un emploi après la mythique. Effet mesuré sur l'écart de forge : 0,01 au plus.
- **Vœu de Fer.** Un seul emplacement ouvert, celui de l'arme : un seul pouvoir.
- **Halo.** La mythique y pèse 2, comme la légendaire.
- **Succès.** Une mythique ne compte pas comme légendaire trouvée. Les succès ont déjà un rang « Mythique » en `#b14cff` : la même couleur dit la même chose.

### Dans le sac et sur l'écran principal

- **Icône.** Cadre violet `#b14cff` doublé d'un filet clair, halo violet, ✨ dans le coin haut droit. Le légendaire reste or, cadre simple. La différence tient à la forme autant qu'à la couleur.
- **Sac.** La proposition est une carte violette en tête de liste, au-dessus des emplacements : trois icônes, une flèche, l'icône mythique, un bouton « ✨ Fondre » de 48 px. Si une copie forgée part, la carte dit son niveau. Une carte par sorte, la plus forte d'abord. La sorte mythique passe avant la légendaire à chiffres égaux, et montre la phrase du pouvoir.
- **Panneau des reliques.** Ligne violette, phrase du pouvoir sous l'effet. En zone 1 à 10, « dort jusqu'à la zone 11 » pour la bannière et « dort jusqu'à la zone 16 » pour les trois autres.
- **Autour de l'ennemi.** Dans l'orbite du Halo, la mythique est la plus grande, avec son étincelle.
- **Bouton du sac.** « ✨ Mythique ! » passe devant « ▲ 2 à équiper ». Le bouton pulse en violet, sans mouvement si `prefers-reduced-motion`.

### La scène

Fond sombre plein écran, comme l'évolution d'une troupe.

1. De 0 à 0,9 s : les trois légendaires arrivent de trois côtés et tournent en se rapprochant.
2. À 0,9 s : éclair violet, son des légendaires.
3. De 0,9 à 2,8 s : la mythique grandit, étincelle et rayons violets ; son nom, « Mythique », le nom du pouvoir et sa phrase.

Avec `prefers-reduced-motion`, les trois icônes puis la mythique apparaissent sans mouvement. La scène ne bloque pas le jeu et se ferme seule.

### Assumptions

- La patine transmise ne pèse que sur la même sorte, donc jamais comme un raccourci.
- Le sable gardé s'arrondit au battement inférieur. Le prototype gardait les demi-battements ; U2 remesure.

### Risques

| Risque | Parade |
|---|---|
| Le code livré ne redonne pas 0,960 sur les graines verrouillées | U2 mesure avant tout écran ; ne consommer aucun tirage au hasard de plus. Repli mesuré : aucun ; rendre compte |
| Le joueur libre dépasse la borne | Il la dépasse déjà sans mythique (KTD8). À confirmer par Etienne avant la PR 1 |
| Le sable gelé échappe au banc verrouillé | U2 garde la mesure avec failles comme rapport à la main, sans borne |
| La bannière déçoit à la Croisade 7 et après | Le dire. +200 places casse la borne : il n'y a pas de marge pour la renforcer |
| Une mythique +0 est plus faible que la rare +18 portée | C'est le choix voulu : une règle contre un chiffre. Le sac affiche « moins bien » pour le chiffre et la phrase du pouvoir à côté |
| La rangée de filtres déborde avec une rareté de plus | Sonde `forge.mjs` à 320 et 375 px |
| La barre de sable porte trop de signes (×2, +5 s, glace) | Le « +5 s » disparaît après 2 s ; sonde `sablier.mjs` à 320 px |

---

## Implementation Units

Boucle courte de moins de 3 minutes. Le banc à 200 graines ne tourne que si une constante d'équilibre change : U2 et U6. La passe navigateur complète revient à l'orchestrateur, une fois par PR.

### PR 1 : les mythiques et leurs pouvoirs

Rang, pouvoirs, écran et fusion partent ensemble : un pouvoir sans mythique ne se joue pas, une mythique sans pouvoir est une légendaire violette. Aucun joueur ne peut obtenir de mythique avant U5, ce qui garde chaque commit intermédiaire sans danger.

### U1. Le rang mythique

- **Goal :** le jeu connaît la rareté, la dessine, et rien ne la produit encore.
- **Requirements :** R1, R2, R13, R16, R17, R20 ; KTD6, KTD7, KTD12.
- **Dependencies :** aucune.
- **Files :** `src/lib/reliques.js`, `src/lib/reliques.test.js`, `src/lib/wonders.js`, `src/lib/wonders.test.js`, `src/lib/save.test.js`, `src/components/RelicIcon.svelte`, `src/components/WonderFoe.svelte`, `features/_commun/monde.js`, `features/arbre/merveilles.feature`, `features/arbre/arbre.steps.js`, `features/reliques/effets.feature`, `features/reliques/forge.feature`, `features/reliques/sacrifice.feature`, `features/reliques/inventaire.feature`, `features/reliques/reliques.steps.js`, `features/INVENTAIRE.md`.
- **Approach :** `mythique: { label: 'Mythique', weight: 0, color: '#b14cff', mult: 6 }`. `FORGE_BASE_COST.mythique` vaut 80 000 et `MELT_GOLD.mythique` 800. `sacrificeCandidates` accepte une cible légendaire ou mythique et ne prend que des légendaires. `stackInventory` départage à effet égal par le rang. `{rarete}` accepte « mythique ».
- **Test scenarios :**
  - Covers AE1.
  - 10 000 tirages, avec et sans poids de qualité, et trésor du tour : aucune mythique.
  - Une mythique dans un sac plein n'est jamais fondue, même la plus ancienne.
  - Sacrifice de deux légendaires sur une mythique : un niveau. Une mythique au sac n'est jamais candidate.
  - Trois légendaires pareilles dans `rangeInventory` : rien ne fond.
  - Covers AE5, plus un export suivi d'un import avec une mythique : la même relique, au même niveau.
  - Halo : la mythique compte 2.
- **Verification :** `npm run test:unit`, `npm run features`.

### U2. Les pouvoirs purs et le banc

- **Goal :** savoir, avant tout pixel, que le code livré tient les bornes.
- **Requirements :** R3 à R7, R11, R18, R23, R24 ; KTD1, KTD2, KTD3, KTD5, KTD8, KTD9.
- **Dependencies :** U1.
- **Files :** `src/lib/pouvoirs.js`, `src/lib/pouvoirs.test.js`, `src/lib/regles.js`, `src/lib/regles.test.js`, `src/lib/sablier.js`, `src/lib/sablier.test.js`, `src/lib/reliques.js`, `src/lib/reliques.test.js`, `scripts/simulate.mjs`, `scripts/simulate.test.js`.
- **Approach :** écrire le module, puis `fusionsMythiques` et `forgerMythique`, puis brancher le simulateur sur ces fonctions. Option `mythique` du simulateur : `'prudent'` par défaut, `'libre'`, `'sans'`, et `pouvoirsDes: 7` pour imposer les quatre.
- **Test scenarios :**
  - Covers AE2, AE3, AE4, AE6, AE7, AE8 en valeurs exactes.
  - Aucun pouvoir : `reglesDe`, `sableCoule` et la vie après retournement rendent ce qu'ils rendent aujourd'hui.
  - Vœu de Fer : seul le pouvoir de l'arme agit.
  - Réserve : jamais plus de 30 battements, jamais négative ; une suite de vingt ennemis tués vite ne fait pas grossir le verre sans fin.
  - Banc, option `'sans'` : résultats identiques à ceux d'avant, graine par graine.
  - Banc, quatre pouvoirs dès la Croisade 7 : forge à 1 au plus, compagnonnages à 1,05 au plus, au moins un verre retourné par Croisade.
  - Banc, preuve que le pouvoir se sent : le front de la Croisade 10 gagne au moins 0,2 zone (mesuré : 0,35).
  - Banc, preuve que la mesure porte : une partie des Croisades 10 du joueur prudent porte une mythique (mesuré : 89 %).
- **Verification :** tests unitaires, banc à 200 graines, puis 1000 graines une fois pour la forge, chiffres reportés dans la PR.
- **Stop :** la forge dépasse 1 sur les graines verrouillées, ou 1 plus une erreur type sur 1000. Rendre compte.

### U3. Le sable et la plaie à l'écran

- **Goal :** les trois pouvoirs du sablier agissent et se voient.
- **Requirements :** R4, R5, R7, R15, R19 ; KTD3 à KTD5, KTD13 ; F2, F3.
- **Dependencies :** U2.
- **Files :** `src/App.svelte` (`armerLeSablier`, `retournerLeVerre`, écoulement dans `applyOneTick`, mort de l'ennemi, barre de vie), `src/components/Sablier.svelte`, `features/regles/regles.feature`, `features/regles/regles.steps.js`, `features/INVENTAIRE.md`, `scripts/verif/sablier.mjs`, `scripts/verif/README.md`.
- **Approach :** `Sablier.svelte` reçoit `gele` et `garde`. La barre de vie reçoit la vie perdue pour de bon, `pvDepart` moins la vie après retournement, en hachures violettes jusqu'à la mort de l'ennemi. Le message de la plaie remplace celui du sable écoulé.
- **Test scenarios :**
  - Covers AE2, AE4. Logique, par la règle ; `@navigateur`, par l'écran.
  - Faille ouverte : le chiffre des secondes ne bouge pas pendant toute la faille, puis reprend au même niveau.
  - Ennemi tué au premier battement : « +N s » s'affiche une fois, pas de « ×2 ».
  - Verre agrandi puis retourné : « ×2 », pas « ×3 ».
  - Passage d'une zone à sable vers une zone sans sable, rechargement, nouvelle Croisade : réserve vide.
  - Rattrapage de 100 battements : la réserve n'a pas bougé.
  - Coup fatal sur le dernier grain : pas de plaie, l'ennemi meurt.
  - Pouvoir retiré en plein combat : l'effet cesse au battement suivant, la vie ne saute pas.
  - `prefers-reduced-motion` : couleurs et message restent.
- **Verification :** build, `npm test`, sonde `sablier.mjs` à 320 et 375 px.

### U4. Les places de plus à l'écran

- **Goal :** la bannière se lit dans la pastille, l'annonce et les jetons.
- **Requirements :** R6, R15, R18, R19 ; KTD2 ; F4.
- **Dependencies :** U2.
- **Files :** `src/App.svelte` (`regleIci`, `annoncesDeRegle`, `puceDeRegle`), `src/components/ZonePuces.svelte`, `src/components/JetonsArmee.svelte`, `features/regles/regles.feature`, `features/regles/regles.steps.js`, `features/INVENTAIRE.md`, `scripts/verif/armee.mjs`.
- **Approach :** `regleIci` et `annoncesDeRegle` passent les places du pouvoir, pour que l'annonce de la zone 11 dise 500. Chaque dérivé reçoit `equipped` en argument (`docs/solutions/patterns/svelte-dependances-cachees.md`).
- **Test scenarios :**
  - Covers AE3, AE8.
  - Équiper la bannière mythique en zone 12 : la pastille, les jetons et la force changent tout de suite.
  - La retirer avec 500 soldats alignés : 100 rentrent au camp.
  - Tour V : la pastille tient avec les deux règles à 320 px.
  - Recrutement automatique : il remplit les 100 places de plus.
- **Verification :** build, `npm test`, sonde `armee.mjs`.

### U5. La fusion au toucher

- **Goal :** trois légendaires, un toucher, une scène.
- **Requirements :** R8 à R16 ; KTD6, KTD9, KTD14 ; F1.
- **Dependencies :** U1 à U4.
- **Files :** `src/components/MythicScene.svelte`, `src/components/RelicBagModal.svelte`, `src/components/RelicPanel.svelte`, `src/App.svelte`, `src/lib/relique-compare.js`, `src/lib/relique-compare.test.js`, `features/reliques/fusion.feature`, `features/reliques/reliques.steps.js`, `features/INVENTAIRE.md`, `scripts/verif/forge.mjs`, `scripts/verif/README.md`, `docs/DESIGN.md`, `SPEC.md`, `docs/BACKLOG.md`, `docs/ROADMAP.md`.
- **Approach :** `forgerMythique` rend `{ inventory, equipped, relic, portee }` ou `null`. L'état change et se sauvegarde avant la scène : fermer le jeu pendant l'animation ne perd rien. Le second toucher d'un double toucher rend `null`, la mythique existant déjà.
- **Patterns to follow :** `EvolutionScene.svelte` et `triggerEvolution`.
- **Test scenarios :**
  - Covers AE5, AE6, AE7.
  - Deux légendaires : rien. Trois : bouton violet et carte. Sacrifier une des trois : la proposition disparaît.
  - Double toucher avec six exemplaires : une mythique, trois légendaires.
  - Une copie +7 parmi les trois : la carte le dit, la mythique naît à +7.
  - Emplacement vide ou autre relique portée : la mythique va au sac, la relique portée ne change pas.
  - Rechargement pendant la scène : la mythique est là, les trois légendaires n'y sont plus.
  - Sous Serment qui endort les reliques : la fusion marche, le panneau dit que le pouvoir dort.
  - Légendaires trouvées : le compte ne bouge pas.
  - 375 px : carte et bouton visibles sans défiler, bouton de 48 px, aucun débordement.
  - Mouvement réduit : scène lisible, sans animation.
- **Verification :** build, `npm test`, sonde `forge.mjs`. Puis la passe complète de la PR 1 par l'orchestrateur.

### PR 2 : le Grand Coffre

Séparée parce qu'elle touche l'Arbre, les Serments et l'ordre des achats de Gloire au banc : son effet doit pouvoir s'attribuer. Elle ne dépend pas de la PR 1.

### U6. Le nœud à 750 Gloire

- **Goal :** 90 places, sans refermer un Serment.
- **Requirements :** R21, R22 ; KTD10, KTD11.
- **Dependencies :** aucune ; se livre après la PR 1.
- **Files :** `src/lib/tree.js`, `src/lib/tree.test.js`, `src/lib/tree-view.test.js`, `src/lib/serments.js`, `src/lib/serments.test.js`, `src/lib/achievements.test.js`, `scripts/simulate.mjs`, `scripts/simulate.test.js`, `scripts/verif/arbre.mjs`, `features/arbre/arbre.feature`, `features/arbre/arbre.steps.js`, `features/serments/regles.feature`, `features/serments/serments.steps.js`, `features/INVENTAIRE.md`, `docs/DESIGN.md`, `SPEC.md`, `docs/BACKLOG.md`, `docs/ROADMAP.md`.
- **Approach :** l'Arbre passe de 61 à 62 nœuds et de 6 703 à 7 453 Gloire. La description du nœud est « +30 places de reliques ».
- **Test scenarios :**
  - Seul : 60 places. Avec les deux Sacoches : 90. Sans l'Intendant : non achetable.
  - Covers AE9. Les 61 autres nœuds, sans le coffre : Serments ouverts.
  - Écho de la branche Reliques : mêmes conditions qu'avant.
  - Succès de l'Arbre entier : gardé par qui l'avait, demande 62 nœuds aux autres.
  - Simulateur : un Arbre sans le seul coffre est fini.
  - Arbre à 375 px et au bureau : le nœud s'affiche, se touche et ne recouvre aucun voisin.
- **Verification :** `npm test`, banc à 200 graines, sonde `arbre.mjs`.
- **Stop :** une borne tombe, ou une cible de Serment bouge.

---

## Verification Contract

| Porte | Quand | Commande ou moyen |
|---|---|---|
| Boucle courte, moins de 3 min | à chaque itération | `npm run build`, `npm run test:unit`, `npm run features`, une sonde de l'unité |
| Banc, 200 graines | U2 et U6 | `node --test scripts/simulate.test.js` |
| Banc, 1000 graines | une fois, fin de U2 | la mesure de forge avec `SEEDS=1000`, moyenne et erreur type |
| Preuve par retrait | chaque scénario et chaque sonde | vus rouges avec le pouvoir retiré, au moins un par pouvoir |
| Navigateur, passe complète | une fois par PR, par l'orchestrateur | `npm run features:navigateur` et toutes les sondes, à 320, 375, 768 et 1280 px |
| Jeu réel | une fois, PR 1 | une partie avec trois légendaires pareilles, fondues, puis jouée en zones 11, 16 et 17 |

## Definition of Done

- R1 à R24 couverts, chaque règle visible ayant son scénario dans le même commit.
- Bornes inchangées, graines inchangées, les 44 tests du banc verts, plus les nouveaux.
- Une sauvegarde de version 6 s'ouvre sans perte et sans fusion.
- Aucun commentaire ajouté au code ; tout nombre affiché passe par `formatNumber`.
- Chaque PR liste les décisions réservées et ce qui n'est pas prouvé.

---

## Ce qui entre en conflit avec l'existant

| Existant | Conflit | Traitement |
|---|---|---|
| `features/reliques/fusion.feature`, exemple « rien après légendaire » | La fusion au toucher existe après légendaire | U5 : retitrer « rien ne fond seul après légendaire » |
| `src/lib/tree.test.js:81` et `features/arbre/arbre.feature:36`, 61 nœuds | Devient 62 | U6 |
| `features/arbre/arbre.feature:84`, Arbre fini à 6 703 | Devient 7 453 | U6 |
| `src/components/Sablier.svelte`, facteur d'agrandissement | Un verre agrandi par la réserve n'est pas un verre doublé | KTD4 |
| « Le sable est écoulé ! L'ennemi reprend des forces. » | À moitié vrai avec la plaie | U3 : autre message |
| 🩸 | Déjà aux statistiques, à la route, aux biomes et à l'Arbre | L'arme prend 💢, libre |
| `src/lib/achievements.js:29`, rang de succès « Mythique » `#b14cff` | Même mot, même couleur, autre objet | Assumé |
| L'idée « tard » | Première mythique plausible à la Croisade 4 | À confirmer, ci-dessous |

---

## Ce qui reste non prouvé

- Tout est mesuré sur un prototype. U2 refait les mesures sur le code livré.
- Le tour V avec les pouvoirs : le banc ne l'atteint pas, la Légende n'y montre aucune différence.
- L'écart de forge du sable gelé est mesuré à 200 graines seulement, dans un réglage où la borne est déjà dépassée.
- Aucun pixel n'a été essayé : lisibilité à 375 px, hachures de la barre de vie, durée de la scène.
- Le plaisir. Un tiers de zone à la Croisade 10 se mesure ; rien ne dit qu'un enfant le remarque sans les signes à l'écran.

---

## À juger par le propriétaire

**À confirmer en premier**

1. Le joueur de référence du banc est prudent. Le joueur qui fond et porte tout dépasse la borne de forge (1,304), mais il la dépasse déjà sans mythique (1,273). Recommandation : accepter, l'écart ajouté est de 0,03.
2. La première mythique arrive vers la Croisade 4 ou 5 pour un joueur qui les cherche. Trois pouvoirs sur quatre dorment alors jusqu'à la zone 16. Recommandation : garder trois légendaires, le nombre décidé.
3. La bannière est le pouvoir le plus faible au mur, et la borne interdit de l'augmenter.

**Nombres**

| Choix | Valeur proposée | Autre valeur connue du banc |
|---|---|---|
| Forces reprises avec la plaie | la moitié | trois quarts : +0,17 zone à la Croisade 10 au lieu de +0,32 |
| Places de plus | 100 par tour | 200 et 400 refusées |
| Sable gardé | la moitié, 24 s au plus | 12 s au plus : 17,62, presque pareil ; tout, 60 s au plus : la règle disparaît parfois |
| Or d'une mythique fondue | 800 | sans effet en jeu, elle ne fond pas |
| Durée de la scène | 2,8 s | non mesuré |

**Noms et emojis**

- « La plaie ouverte » 💢, « Le sable gelé » 🧊, « L'appel du camp » 🎏, « Le sable gardé » 🫙.
- « ✨ Mythique ! » sur le bouton, « ✨ Fondre » sur la carte, « 💢 La plaie reste ouverte ! ».
- « Grand Coffre » 📦, « +30 places de reliques ».

**Placements**

- La carte de fusion en tête du sac, avant les emplacements.
- La phrase du pouvoir sous l'effet, au panneau et au sac.
- Le Grand Coffre sous l'Intendant de l'Ost, hors des branches.
- Le violet `#b14cff` pour tout ce qui est mythique.

**Choix de règle faits à ta place**

- Les pouvoirs dorment sous Serment et pour un emplacement fermé par le Vœu de Fer.
- Une seule mythique par sorte ; les légendaires suivantes servent au sacrifice.
- Les copies forgées comptent pour la fusion au toucher.
- La mythique prend le niveau et la patine de la légendaire portée de la même sorte, et se porte seule dans ce cas.
- En rattrapage, seules les places de plus comptent, puisque le sable ne coule pas.
- Le Grand Coffre ne compte pas pour ouvrir les Serments.
- Une mythique ne compte pas comme légendaire trouvée.
