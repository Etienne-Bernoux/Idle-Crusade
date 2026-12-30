---
title: Les familles de reliques - Plan
type: feat
date: 2026-12-30
topic: familles-de-reliques
artifact_contract: ce-unified-plan/v1
product_contract_source: owner-decisions
execution: code
---

# Les familles de reliques - Plan

## Goal Capsule

- **Objectif :** porter deux, puis quatre reliques d'une même famille réveille un système que le joueur connaît déjà, et l'écran change à chaque palier.
- **Moyen :** quatre familles, une par système (oiseaux, Frappe en rythme, Pas de tir, failles de boss). Les effets aident le geste ou changent le moment ; un seul ajoute vraiment de la puissance (KTD4).
- **Ordre d'autorité :** les décisions d'Etienne (Key Decisions), puis R1 à R22, puis les KTD, puis les hypothèses. Noms, emojis, couleurs et placements restent à son jugement.
- **Conditions d'arrêt :** s'arrêter et rendre compte, chiffres à l'appui, si une borne de `scripts/simulate.test.js` tombe sur 200 graines même avec la valeur de repli, si le test d'identité (R20) échoue, ou si une sauvegarde ancienne perd une relique. Aucune borne relâchée, aucune graine changée.
- **Profil d'exécution :** deux PR. La première (U1 à U4) livre la mécanique, l'affichage, les Oiseleurs et la Meute. La seconde (U5 à U7) livre les Tambours et les Pourfendeurs, les deux familles qui peuvent toucher une borne serrée.
- **Livraison :** l'exécutant ouvre chaque PR ; Etienne relit et fusionne.
- **À confirmer avant U1 :** l'Oriflamme compte pour deux familles, car le catalogue n'a que trois bannières (KTD1).

---

## Product Contract

### Summary

Le joueur porte la Cotte de Mailles. Il met la Bannière du Loup.
Une pastille passe de « 🌙 1/4 » à « 🌙 2/4 » et s'allume. Le sol sous son armée prend une lueur argentée.
Au Pas de tir suivant, une deuxième cible dorée traverse.
Avec la Dague du Traître et l'Œil du Faucon, la famille est complète : des lunes montent de l'armée, une troisième cible dorée passe et toutes les cibles grossissent.

### Problem Frame

Aujourd'hui, choisir une relique revient à prendre le plus grand nombre. Seize sortes existent, et le joueur n'a aucune raison d'en garder une plus faible.
Un multiplicateur de plus n'est pas possible : la borne de forge n'a plus de marge (0,960 ± 0,078 sur les graines verrouillées, 0,966 ± 0,034 sur 1000).
Il faut donc un choix qui se voit et se joue, sans gonfler les dégâts de l'armée.

### Ce que le catalogue permet

Le catalogue a 5 armes, 4 armures, 3 bannières et 4 amulettes, et non 4 par emplacement.

Répartition retenue, dénombrée sur les 240 tenues complètes possibles :

| Tenue complète | Combinaisons | Part |
|---|---|---|
| Aucune famille éveillée | 16 | 7 % |
| Une famille au palier 2 | 158 | 66 % |
| Deux familles au palier 2 | 61 | 25 % |
| Une famille complète | 5 | 2 % |

- Le palier 2 arrive presque tout seul dès que les quatre emplacements sont remplis. C'est un cadeau de découverte.
- Le palier 4 se cherche. C'est le but à moyen terme.
- Jamais plus de deux familles éveillées à la fois. L'écran n'a que deux couleurs à montrer au plus.
- Ces parts comptent les combinaisons à égalité. Elles ne disent pas quand un joueur y arrive : U2 le mesure.

### Key Decisions

Tranchées par Etienne, non rouvertes :

- Quatre familles de quatre pièces, une par emplacement. Seules les pièces **portées** comptent.
- Une famille complète donne un effet visible, pas un gros multiplicateur.
- Deux paliers, 2 puis 4. On peut porter deux demi-familles.
- Une famille par système existant : oiseaux, Frappe en rythme, Pas de tir, failles de boss. Actives dès le début du jeu.
- Chaque palier change le visuel.

### Les quatre familles

| Famille | Arme | Armure | Bannière | Amulette | Système |
|---|---|---|---|---|---|
| 🪺 **Les Oiseleurs** | Lame Rouillée | Heaume Terni | Oriflamme | Anneau du Corbeau | visiteurs |
| 🪘 **Les Tambours** | Masse du Briseur | Gantelet Brisé | Cor du Héraut | Amulette d'Os | Frappe en rythme |
| 🌙 **La Meute** | Dague du Traître | Cotte de Mailles | Bannière du Loup | Œil du Faucon | Pas de tir |
| 🌩️ **Les Pourfendeurs** | Épée Pourfendeuse **ou** Hache Brisée | Heaume du Tueur de Rois | Oriflamme | Lanterne du Veilleur | failles de boss |

- 🪺, 🪘, 🌙 et 🌩️ ne servent nulle part dans `src/`, `features/` ni `docs/DESIGN.md`. 🐾 était tentant pour la Meute, mais il désigne déjà un type d'ennemi.
- Couleurs : Oiseleurs `#5fe0d0`, Tambours `#ff9a3d`, Meute `#dfe6f5`, Pourfendeurs `#ff6a6a`. Aucune ne reprend une couleur de rareté ni le vert « mieux ».

### Les effets

| Famille | 2 pièces | 4 pièces, en plus | Puissance ajoutée |
|---|---|---|---|
| 🪺 Oiseleurs | Les oiseaux restent 1,5 fois plus longtemps : 18 s au lieu de 12, colombe comprise | Ils reviennent 20 % plus vite | palier 2 : aucune pour qui les attrape tous ; palier 4 : faible |
| 🪘 Tambours | La cadence attend 4 battements de silence avant de baisser, au lieu de 2 | L'anneau se remplit deux fois plus vite : +2 en rythme, +4 parfait | le plafond ne bouge pas ; aide surtout le joueur irrégulier |
| 🌙 Meute | Une deuxième cible dorée à chaque manche | Une troisième, et toutes les cibles sont un quart plus grandes | aucune au-dessus du maximum actuel (×2, 30 s, recharge 120 s) |
| 🌩️ Pourfendeurs | Deux battements de plus pour parer une annonce : 6,4 s au lieu de 4,8 | La faille reste ouverte deux coups de plus : 8 au lieu de 6 | palier 2 : aide le geste ; palier 4 : réelle, à mesurer |

Phrases affichées, une par palier :

| Famille | 2 | 4 |
|---|---|---|
| 🪺 | Les oiseaux prennent leur temps. | Les oiseaux reviennent plus vite. |
| 🪘 | Ta cadence attend quand tu t'arrêtes. | Ton anneau se remplit deux fois plus vite. |
| 🌙 | Une deuxième cible dorée au Pas de tir. | Une troisième cible dorée, et des cibles plus grandes. |
| 🌩️ | Plus de temps pour parer le boss. | La faille du boss reste ouverte plus longtemps. |

### Ce qui change à l'écran

Les visiteurs ne passent que toutes les 4 à 8 minutes. Le visuel du système seul ne suffit donc pas : l'armée porte un signe permanent.

| Où | 2 pièces | 4 pièces |
|---|---|---|
| **Armée**, toutes les familles | une lueur de la couleur de la famille au sol, sous les soldats | la lueur s'élargit et respire ; l'emoji de la famille monte de l'armée, un toutes les 3 s |
| **Cadre des reliques** portées | la marque de famille s'allume (elle est grise à 1 pièce) | elle s'allume et le cadre porte un liseré de la couleur de la famille |
| 🪺 Oiseau | halo turquoise et traînée de plumes | un petit vole à côté du grand, dans la même zone à toucher |
| 🪘 Anneau | deux baguettes croisées sous l'anneau, l'anneau plein vire à l'orange | un second cercle orange bat autour, et chaque coup réussi lance une étincelle |
| 🌙 Pas de tir | halo de lune sur les cibles dorées | grandes cibles cerclées d'argent, et la volée de flèches devient argentée |
| 🌩️ Boss | l'annonce se borde d'éclairs et montre ses battements restants | un grand éclair SVG fend le boss tant que la faille est ouverte, ses points prennent la couleur de la famille |

- Deux familles à 2 pièces : la lueur se partage, moitié gauche, moitié droite.
- `prefers-reduced-motion` : lueur fixe, un emoji posé au pied de l'armée, pas d'étincelle ni d'éclair animé.
- Tout est en CSS, SVG et emoji. **Aucun sprite généré n'est demandé**, les 60 crédits Higgsfield restent intacts.

### Où la famille et sa progression s'affichent, à 375 px

1. **Panneau des reliques, sous le bouton du sac.** Une rangée de pastilles « 🪺 2/4 », une par famille ayant au moins une pièce portée. Quatre au plus, sur une seule ligne : environ 72 px chacune plus trois espaces de 6 px, soit 306 px pour 355 disponibles. Hauteur tapable de 44 px. Pastille grise à 1, colorée à 2 et 3, dorée et cerclée à 4.
2. **Toucher une pastille** déplie un encart dessous, dans le même panneau : le nom, les deux phrases (la seconde grisée tant qu'elle dort) et les quatre pièces avec leur état, « portée », « dans le sac » ou « à trouver ». Un second toucher le referme. Ce n'est pas un nouvel écran.
3. **Cadre d'une relique.** La marque de famille en bas à gauche (✨ mythique reste en haut à droite). L'Oriflamme en porte une seconde en bas à droite. Marque de 14 px au moins, affichée à partir d'un cadre de 36 px.
4. **Ligne du sac.** Le texte n'apparaît que si le choix fait changer un palier : « 🌙 réveille la Meute » ou « 🪺 endort les Oiseleurs ». Aucun compteur sur les autres lignes, et aucun nouveau filtre : les deux rangées actuelles sont pleines.
5. **Statistiques, section Reliques.** Une ligne par famille éveillée : « 🪺 Les Oiseleurs · 2 pièces ».

### Requirements

**Compter**

- **R1.** Une famille compte les reliques portées dans les emplacements ouverts, une par emplacement.
- **R2.** La sorte compte, quelle que soit la rareté : une commune vaut une mythique.
- **R3.** Les paliers sont 2 et 4. À 3 pièces, l'effet reste celui du palier 2. Le palier 4 garde celui du palier 2.
- **R4.** L'Oriflamme compte pour les Oiseleurs et pour les Pourfendeurs à la fois.
- **R5.** L'Épée Pourfendeuse et la Hache Brisée comptent chacune pour l'arme des Pourfendeurs.
- **R6.** Chaque famille est complète avec quatre pièces, et jamais plus de deux familles ne sont éveillées ensemble.

**Effets**

- **R7.** 🪺 2 : la durée de passage d'un visiteur est multipliée par 1,5. 🪺 4 : l'attente du visiteur suivant est multipliée par 0,8, après l'Appeau.
- **R8.** 🪘 2 : la cadence tient 4 battements de silence. 🪘 4 : les gains de cadence doublent. Le plafond et les effets des crans ne changent pas.
- **R9.** 🌙 2 : deux cibles dorées par manche. 🌙 4 : trois, et le rayon de toute cible est multiplié par 1,25. Le multiplicateur, sa durée et la recharge ne changent pas.
- **R10.** 🌩️ 2 : une annonce non parée après 6 battements en laisse 2 de plus. 🌩️ 4 : une faille dure 2 coups de plus, en addition avec la Riposte.
- **R11.** Une annonce parée aujourd'hui l'est toujours avec la famille.
- **R12.** L'effet se lit quand la chose commence : au départ du visiteur, au tirage de son attente, à l'ouverture de la manche, à l'ouverture de la faille. Changer de relique ensuite ne modifie pas ce qui est en cours.

**Sommeil**

- **R13.** Sous un Serment, quel qu'il soit, les familles dorment. Les marques sont grises et l'encart dit « 💤 ton Serment la fait dormir ».
- **R14.** Sous le Vœu de Fer, un emplacement fermé ne compte pas : aucune famille ne s'éveille.
- **R15.** Sous le Vœu de Silence, les Pourfendeurs comptent mais n'ont rien à faire. L'encart dit « 🤫 pas d'annonce sous Silence ».

**Montrer**

- **R16.** Chaque palier change l'armée, le cadre des reliques et le système réveillé, selon le tableau ci-dessus.
- **R17.** Franchir un palier affiche un bandeau « 🌙 La Meute s'éveille ! » ou « 🌙 La Meute est complète ! ». Si le sac est ouvert, le bandeau attend sa fermeture, pour que l'enfant voie l'armée changer.
- **R18.** Une relique qui ferait perdre un palier n'est ni « ⭐ Le meilleur », ni comptée dans « à équiper ». Son verdict « ▲ mieux » reste affiché, avec ce qu'elle endort.
- **R19.** À 320 et 375 px, aucun débordement horizontal, pastilles tapables à 44 px.

**Tenir**

- **R20.** Systèmes éteints, une partie simulée avec familles est identique, graine par graine, à une partie sans.
- **R21.** Aucun champ nouveau dans la sauvegarde. `SAVE_VERSION` reste à 6.
- **R22.** Aucun tirage au butin ne change : même catalogue, même ordre, mêmes graines.

### Key Flows

1. **Découverte.** Le joueur équipe sa deuxième pièce d'une famille, souvent sans le chercher. Il ferme le sac, le bandeau passe, le sol s'allume. Il touche la pastille et lit la phrase.
2. **Recherche.** L'encart montre « à trouver » sur deux pièces. Il garde une commune qu'il aurait sacrifiée.
3. **Arbitrage.** Une légendaire arrive. La ligne dit « 🌙 endort la Meute ». Il choisit entre le nombre et la famille.
4. **Mythique.** Il fond trois légendaires. La mythique garde la sorte, donc la famille ne bouge pas.

### Acceptance Examples

- **AE1.** Cotte de Mailles et Bannière du Loup portées, rien d'autre : la Meute est à 2, sa manche a deux cibles dorées.
- **AE2.** Une troisième pièce de la Meute : la pastille dit 3/4, l'effet reste celui de 2.
- **AE3.** Heaume Terni, Oriflamme et Lanterne du Veilleur : Oiseleurs et Pourfendeurs sont tous deux à 2, avec trois reliques.
- **AE4.** Une Oriflamme commune et une Lame Rouillée mythique : les Oiseleurs sont à 2.
- **AE5.** Meute complète, manche déjà ouverte, le joueur change d'amulette : la manche garde ses trois cibles dorées.
- **AE6.** Pourfendeurs à 2, compétence lancée 5,5 s après l'annonce : la faille s'ouvre. Sans la famille, l'annonce serait manquée.
- **AE7.** Pourfendeurs complets et Riposte : la faille dure 12 coups (6 + 4 + 2).
- **AE8.** Serment en cours, quatre pièces portées : aucun effet, aucune lueur.
- **AE9.** Vœu de Fer : seule l'arme compte, au plus « 1/4 ».

### Success Criteria

- Etienne ou son fils remarque chaque palier sans qu'on le lui dise.
- Aucune borne du banc ne bouge.
- Un joueur sait, sans quitter le panneau, quelle pièce il lui manque.

### Scope Boundaries

Hors lot : une dix-septième relique, une famille par biome, un filtre « famille », un succès ou une quête de famille, un effet à 3 pièces, un changement du butin pour favoriser une pièce manquante.

### Dependencies

`main` à `48f1eb9`. Aucun ticket ouvert ne bloque.

### Sources

`src/lib/reliques.js`, `pouvoirs.js`, `visiteur.js`, `rythme.js`, `tir.js`, `boss.js`, `resume.js`, `relique-compare.js`, `src/App.svelte`, `scripts/simulate.mjs`, `scripts/simulate.test.js`, `docs/DESIGN.md`, plan du 2026-12-29 sur les reliques à pouvoir.

---

## Planning Contract

### Décisions techniques

**KTD1. L'Oriflamme pour deux familles, deux armes pour une.** Il faut 16 places et le catalogue en offre 5/4/3/4.

| Option | Coût | Sort |
|---|---|---|
| Une bannière partagée, une famille à deux armes | Une phrase de plus à comprendre | **retenue** |
| Une 17e relique, bannière nouvelle | Change tous les tirages et toutes les graines du banc, dilue le butin, laisse quand même une arme en trop | refusée |
| Changer une relique d'emplacement | Casse les reliques déjà portées et `features/reliques/effets.feature` | refusée |

**KTD2. Un module pur, `src/lib/familles.js`.** Sur le modèle de `pouvoirs.js` :

- `FAMILLES` : identifiant, nom, emoji, couleur, pièces par emplacement (listes d'identifiants), phrases des deux paliers.
- `famillesDe(defId)` : les familles d'une relique.
- `famillesPortees(equipped, slots, serment)` : pour chaque famille, le nombre de pièces, le palier (0, 2 ou 4) et le sommeil.
- `effetsDeFamille(portees)` : un objet plat, neutre par défaut : `{ passageMult: 1, attenteMult: 1, silence: 2, remplissage: 1, dorees: 1, cibleMult: 1, sursis: 0, failleTicks: 0 }`.
- `paliersChanges(avant, apres)` : sert au bandeau et à la ligne du sac.

Les modules des systèmes ne connaissent pas les familles. Ils reçoivent une valeur, avec un défaut égal au comportement actuel.

**KTD3. Passer l'état en argument.** `$: familles = famillesPortees(equipped, usableSlots, serment?.id)`. Une fonction qui lirait `equipped` en cachette ne se recalculerait pas en Svelte 4. Le tick lit la version impérative, comme `pouvoirsIci()`.

**KTD4. Une seule famille ajoute de la puissance pure.** La Meute ne dépasse pas le score plein que le banc suppose déjà (2 000 points à chaque recharge). Les Tambours ne relèvent pas le plafond. Les Oiseleurs jouent sur une borne très large (rapport 0,98 à 1,00 pour une borne de 0,85). Restent les Pourfendeurs, à 2 coups de faille.

Écartés, et pourquoi :

| Idée | Raison |
|---|---|
| Recharge du tir plus courte | La part de dégâts du tir est à 17,2 % pour une borne de 20 %. À 105 s, le calcul donne environ 19,4 %. |
| Bonus de tir plus long | `tirRepris` le coupe à 30 s au rechargement, et une version en cache aussi |
| Charge tous les 3 coups, onde tous les 6 | Le joueur parfait gagne déjà 24,7 % pour une borne de 30 % |
| Fenêtre de frappe élargie | Même borne, et elle retire l'intérêt du geste |
| Faille plus forte (×1,8) | Multiplicateur brut, contraire à la décision 2 |

**KTD5. Le sursis d'annonce.** La Potion de Rage dure 8 s. Repousser simplement la fin de l'annonce à 6,4 s ferait expirer des parades lancées un peu tôt, valables aujourd'hui. La règle devient : au sixième battement, si la parade est active, la faille s'ouvre comme aujourd'hui ; sinon, l'annonce attend jusqu'à deux battements de plus et s'ouvre dès que la parade est là. Une fonction pure dans `boss.js`, `issueAnnonce({ ticksLeft, paree, sursis })`, rend `attend`, `faille` ou `manquee`. `bossTicksLeft` part toujours de 6 et peut descendre à -2.

`restoreBoss` n'accepte que 1 à 6 battements. `bossSnapshot` écrit donc `Math.max(1, ticksLeft)`. Une annonce en sursis survit au rechargement, et une version ancienne la lit sans erreur.

**KTD6. La durée d'un visiteur se fige à son départ.** `App.svelte` et `Visiteur.svelte` appellent chacun `dureeVisiteurMs`. Si l'un des deux voit une autre valeur, l'oiseau disparaît en plein ciel. `montrerVisiteur` calcule la durée une fois, la range dans `visiteur`, et la passe au composant.

**KTD7. Les cibles dorées en plus se tirent après les autres.** `planDeTir(graine, { dorees = 1, cibleMult = 1 })` ajoute ses tirages à la fin. Le plan de base reste identique à graine égale. Naissances : la deuxième entre 1,5 et 2,6 s, la troisième entre 8,2 et 8,9 s. Avec 2,7 s de traversée, la dernière sort à 11,6 s, avant la fin à 12 s. Le grossissement se pose sur chaque cible du plan (`gros`), et `placeCible` le lit : l'affichage et le toucher partagent donc le même rayon.

**KTD8. La sauvegarde ne change pas.** `equipped` y est déjà. Une version ancienne en cache ignore les familles et ne perd rien.

### Règles d'interaction

| Existant | Règle |
|---|---|
| Raretés | La sorte compte, pas la rareté (R2) |
| Pouvoirs mythiques | Ils s'ajoutent à la famille. Une mythique compte pour une pièce |
| « Le sable gelé » et Pourfendeurs 4 | Le sable s'arrête deux coups de plus par faille. Assumé, mesuré en U6 |
| « L'appel du camp » | Sans lien. Le défaut signalé sur les 100 places se traite ailleurs |
| Serments | Toutes les familles dorment, comme les pouvoirs mythiques. Mains nues n'est donc pas un cas à part |
| Vœu de Fer | Emplacements fermés non comptés |
| Vœu de Silence | Pas d'annonce, donc pas de faille |
| Forge | Le niveau d'une relique ne change pas sa famille |
| Sacrifice | Consomme des copies du sac, jamais la pièce portée |
| Fusion des triples | Garde la sorte, ne touche jamais une pièce portée. Trois communes d'une pièce deviennent une rare de la même pièce |
| Sac plein | La fonte garde sa règle actuelle. Elle peut fondre la seule copie d'une pièce non portée. Assumé, listé pour Etienne |
| Filtres du sac | Inchangés. « Mieux » suit le nombre, pas la famille |
| Riposte, Appeau | Riposte s'additionne, Appeau se multiplie : 0,7 × 0,8 = 0,56 |
| Rattrapage | Visiteurs et cadence n'avancent qu'en direct. Aucune compétence ne part, donc aucune faille |
| Conseil, « à équiper » | R18 |

### Hypothèses

- La marque de 14 px se lit sur un cadre de 36 px. À vérifier à l'écran en U1, avant le reste.
- La lueur au sol ne gêne ni les étoiles des troupes, ni les cordes de fanions qui passent sous l'armée en dessous de 1 280 px.
- Tenir la famille coûte des dégâts au joueur, puisqu'il renonce parfois à la relique la plus forte. Le banc impose les familles sans ce coût : ses mesures sont donc un maximum.

### Risques

| Risque | Gravité | Parade |
|---|---|---|
| Tambours 4 rapproche le joueur occasionnel du parfait (42 % de son gain, borne 60 %) | moyenne | Repli : +1 par coup au lieu de doubler |
| Pourfendeurs 4 creuse l'écart de forge, déjà à 1,130 en C6 failles ouvertes, hors borne verrouillée | moyenne | Comparaison appariée (protocole), repli à 1 coup |
| Panneau trop dense à 375 px | moyenne | Pastilles sur une ligne, détail replié |
| Trois signaux colorés sur l'armée (sol, fanions, rangs) | moyenne | La lueur reste derrière les soldats, un seul emoji monte à la fois |
| Le palier 2 arrive trop facilement | faible | C'est la découverte ; à juger en jeu |
| La troisième cible dorée croise d'autres cibles | faible | Mêmes tests de placement que l'actuelle, sur 200 graines |

---

## Simulateur et banc

### Ce que le banc voit aujourd'hui

Les bornes de forge et de compagnonnages se mesurent **sans** visiteurs, tir, failles ni clics en rythme. Les familles n'y changent rien par construction. R20 le prouve au lieu de le supposer.
Les vraies contraintes sont ailleurs : visiteurs, bannière, rythme, tir, Riposte.

### Modélisation (U2)

- Option `famille` : `'sans'` (défaut), un identifiant, une paire `['oiseleurs', 'meute']`, ou `'toutes'`.
- Option `famillePieces` : 2 ou 4. Option `famillesDes` : Croisade de départ, comme `pouvoirsDes`.
- La famille est imposée sans toucher aux reliques portées et sans aucun tirage de plus.
- Le code du jeu fournit les effets : le banc lit `effetsDeFamille`, il ne recopie aucun chiffre.

| Effet | Au banc |
|---|---|
| Oiseleurs 2 | Neutre : le joueur simulé attrape tout |
| Oiseleurs 4 | `delaiVisite` × 0,8 |
| Tambours 2 et 4 | Passés à `laisserFiler` et `jugerFrappe` |
| Meute 2 et 4 | Neutre : le joueur simulé marque déjà le score plein |
| Pourfendeurs 2 | Non modélisé : le banc pare toujours. Aucun chiffre ne sera annoncé |
| Pourfendeurs 4 | `BREACH_TICKS + eff.breachTicks + 2` |

- Commande `--familles` : par Croisade de 1 à 10, la part des joueurs au palier 2 et au palier 4, pour le joueur actuel (il équipe au nombre) et pour un joueur « chercheur » (il équipe la pièce de sa famille dès qu'il l'a). C'est la seule réponse à « quand ».

### Protocole

Mesurer d'abord chaque famille seule à 4 pièces, puis les six paires à 2 pièces, puis `'toutes'` à 4. Ce dernier cas est impossible en jeu : il sert de plafond, pas de condition.

| Mesure | Borne | Aujourd'hui | Repli si elle tombe |
|---|---|---|---|
| Systèmes éteints, 20 graines, chaque famille | identité stricte | | aucun : défaut à corriger |
| Oiseleurs 4, durée d'une Croisade | rapport ≥ 0,85 | 0,98 à 1,00 | attente × 0,9 |
| Oiseleurs 4, élans | ≤ 20 % des dégâts et de l'or | 1,5 % et 2,4 % | attente × 0,9 |
| Oiseleurs 4, premier run | dents de scie et 5 zones ≥ 300 s | tenu | attente × 0,9 |
| Tambours 4, joueur parfait | gain de 10 à 30 % | 24,7 % en C1 | +1 par coup |
| Tambours 2 et 4, joueur occasionnel | ≤ 60 % du gain du parfait | 42 % en C1 | +1 par coup, puis silence à 3 |
| Pourfendeurs 4, combats de boss | ≥ 0,9 × la durée faille ouverte | à mesurer | 1 coup |
| Pourfendeurs 4 avec Riposte | ≥ 0,9 × la durée avec Riposte | à mesurer | 1 coup |
| Chaque famille, front | +1 zone au plus | à mesurer | valeur de repli |

**Tout allumé, non verrouillé.** Visiteurs, tir, failles et rythme occasionnel ensemble, Croisades 1 à 10, 1000 graines. On compare l'écart de forge avec et sans famille, **graine par graine**. Si l'écart augmente de plus de deux fois son erreur type à une Croisade, prendre la valeur de repli et remesurer. S'il augmente encore, s'arrêter et rendre compte.

**Arrêt.** Une borne rouge avec le repli arrête l'unité. La famille garde alors son palier 2 et ses visuels, et Etienne choisit un autre palier 4.

---

## Implementation Units

### PR 1 : la mécanique, les Oiseleurs, la Meute

Le catalogue de la PR 1 ne contient que ces deux familles. Aucune pastille ne promet donc un effet absent.

#### U1. Compter et montrer

- **Goal :** la famille se compte, se lit et se voit. Commit `feat: count worn relic families and light the army ground`.
- **Requirements :** R1 à R6, R13, R14, R16 (armée, cadres), R17 à R19, R21, R22.
- **Dependencies :** aucune.
- **Files :** `src/lib/familles.js`, `src/lib/familles.test.js`, `src/lib/relique-compare.js` et son test, `src/components/FamillesPortees.svelte` (pastilles et encart), `RelicIcon.svelte`, `RelicPanel.svelte`, `RelicBagModal.svelte`, `ArmyRanks.svelte`, `StatsModal.svelte`, `src/App.svelte`, `features/reliques/familles.feature`, `features/reliques/reliques.steps.js`, `features/INVENTAIRE.md`, `scripts/verif/forge.mjs`, `scripts/verif/mobile.mjs`.
- **Approach :** `RelicIcon` reçoit `portees` (facultatif) et ne marque rien au butin, au Conseil ni dans la scène mythique. La lueur est un pseudo-élément derrière `.army`, hors du flux. `upgradeSlots` et `rankCandidates` reçoivent un prédicat « endort une famille ».
- **Test scenarios, unitaires :** chaque emplacement de chaque famille existe et porte des reliques du bon emplacement ; les 600 tenues, vides comprises, n'éveillent jamais plus de deux familles ; chaque famille atteint 4 ; paliers à 1, 2, 3 et 4 ; rareté indifférente ; Serment ; Vœu de Fer ; `paliersChanges`. Les tests R4 et R5 arrivent en U6 avec la quatrième famille.
- **Test scenarios, Gherkin logique :** AE1 (compte), AE2, AE8, AE9. **Navigateur :** équiper la deuxième pièce allume la pastille et le sol ; la ligne du sac annonce la famille qu'elle endort ; le bandeau attend la fermeture du sac.
- **Attention :** « famille » sert déjà dans les étapes de `succes/` et `quetes/`. Ne pas le réserver dans `features/vocabulaire.json`. Les étapes commencent par « relique », déjà réservé.
- **Verification :** boucle courte, puis captures à 320, 375, 768 et 1280 px avec étendards, fanions et rangs présents ensemble.
- **Stop :** si la marque ne se lit pas à 36 px, montrer la capture à Etienne avant de continuer.

#### U2. Le banc connaît les familles

- **Goal :** mesurer avant de régler. Commit `test: model relic families in the simulator`.
- **Requirements :** R20, R22.
- **Dependencies :** U1.
- **Files :** `scripts/simulate.mjs`, `scripts/simulate.test.js`, `scripts/sample.mjs` si une option ne passe pas.
- **Approach :** options et commande `--familles` ci-dessus.
- **Test scenarios :** identité stricte systèmes éteints, 20 graines ; même suite de visiteurs à graine égale, seuls les délais changent.
- **Verification :** banc à 200 graines une fois, puis `--familles` reporté dans la PR.
- **Stop :** toute différence systèmes éteints.

#### U3. 🪺 Les Oiseleurs

- **Goal :** les oiseaux restent, puis reviennent plus vite. Commit `feat: let the fowlers keep visitors longer and call them back sooner`.
- **Requirements :** R7, R12, R16.
- **Dependencies :** U1, U2.
- **Files :** `src/lib/visiteur.js` et son test, `src/components/Visiteur.svelte`, `src/App.svelte`, `features/reliques/familles.feature`, `scripts/verif/visiteur.mjs`, `scripts/simulate.test.js`.
- **Approach :** `dureeVisiteurMs(id, rang, mult = 1)`, durée figée au départ (KTD6). Le petit est un second élément dans le même bouton, sans zone à lui.
- **Test scenarios :** 18 s pour l'oie, 10,5 s pour la première colombe ; attente × 0,8 après l'Appeau ; changer de relique en vol ne change rien. **Navigateur :** l'oiseau est encore là après 13 s, et toucher le petit attrape l'oiseau.
- **Verification :** banc à 200 graines (visiteurs, bannière, premier run).
- **Stop :** protocole.

#### U4. 🌙 La Meute

- **Goal :** plus d'or au Pas de tir, puis des cibles plus grandes. Commit `feat: send extra golden targets when the pack is worn`.
- **Requirements :** R9, R12, R16.
- **Dependencies :** U1.
- **Files :** `src/lib/tir.js` et son test, `src/components/PasDeTir.svelte`, `src/components/PluieDeFleches.svelte`, `src/App.svelte`, `features/reliques/familles.feature`, `scripts/verif/tir.mjs`.
- **Approach :** KTD7. `mancheNeuve(graine, options)` est appelé à deux endroits, `App.svelte` et `PasDeTir.svelte` : les deux reçoivent les options.
- **Test scenarios :** une, deux et trois dorées sur 200 graines ; plan de base identique sans options ; toutes sorties avant 12 s ; cibles agrandies dans le champ à 320 px ; un toucher au bord agrandi compte ; `multDuScore` toujours plafonné à 2. **Navigateur :** trois dorées vues dans une manche.
- **Verification :** boucle courte. Pas de banc : aucune constante d'équilibre ne bouge.
- **Stop :** si les grandes cibles se chevauchent au point de gêner à 320 px, revenir à 1,15.

### PR 2 : les Tambours, les Pourfendeurs

#### U5. 🪘 Les Tambours

- **Goal :** la cadence pardonne le silence, puis monte plus vite. Commit `feat: hold and fill the war drum faster with the drummers family`.
- **Requirements :** R8, R16.
- **Dependencies :** PR 1.
- **Files :** `src/lib/familles.js`, `src/lib/rythme.js` et son test, `src/components/Tambour.svelte`, `src/App.svelte`, `features/reliques/familles.feature`, `scripts/verif/rythme.mjs`, `scripts/simulate.mjs`, `scripts/simulate.test.js`.
- **Approach :** `laisserFiler(rythme, repere, battements, silence = 2)` et `jugerFrappe(..., record, remplissage = 1)`. Le second cercle reprend la phase du premier (`caler`), sinon il contredit le battement.
- **Test scenarios :** quatre battements de silence sans perte, un point perdu au cinquième ; +2 et +4 ; plafond inchangé ; un raté coûte autant qu'avant. **Navigateur :** l'anneau garde sa cadence après 3 battements, le second cercle bat à 4 pièces.
- **Verification :** banc à 200 graines (rythme).
- **Stop :** protocole.

#### U6. 🌩️ Les Pourfendeurs

- **Goal :** plus de temps pour parer, puis une faille plus longue. Commit `feat: widen the boss parry and the breach with the cleavers family`.
- **Requirements :** R4, R5, R10, R11, R12, R15, R16.
- **Dependencies :** PR 1.
- **Files :** `src/lib/familles.js` et son test, `src/lib/boss.js`, `src/lib/resume.js` et leurs tests, `src/App.svelte`, `src/app.css` (`.telegraph`, `.breach`), `src/components/FailleEclair.svelte`, `features/reliques/familles.feature`, `scripts/verif/vague.mjs`, `scripts/simulate.mjs`, `scripts/simulate.test.js`.
- **Approach :** KTD5. À 375 px, l'annonce réduit déjà le boss : les battements restants tiennent dans la bordure, sans ligne de plus.
- **Test scenarios :** `issueAnnonce` à 6, 7 et 8 battements, parée ou non, avec et sans sursis ; une parade valable aujourd'hui l'est encore ; faille à 6, 8, 10 et 12 coups ; une annonce en sursis survit au rechargement ; AE3 ; les deux armes comptent. **Navigateur :** AE6, puis l'éclair visible tant que la faille dure.
- **Verification :** banc à 200 graines (Riposte, front), puis la mesure « tout allumé » à 1000 graines.
- **Stop :** protocole.

#### U7. Documenter

- **Goal :** l'équilibrage écrit avec ses mesures. Commit `docs: record relic families and their measured bounds`.
- **Requirements :** aucun nouveau.
- **Dependencies :** U3 à U6.
- **Files :** `docs/DESIGN.md`, `docs/ROADMAP.md`, `features/INVENTAIRE.md`, `scripts/verif/README.md`.
- **Verification :** chaque chiffre de `DESIGN.md` vient d'une commande citée.

---

## Verification Contract

| Porte | Quand | Commande ou moyen |
|---|---|---|
| Boucle courte, moins de 3 min | à chaque itération | `npm run build`, `npm run test:unit`, `npm run features`, une sonde de l'unité |
| Banc, 200 graines | U2, U3, U5, U6 | `node --test scripts/simulate.test.js` |
| Tout allumé, 1000 graines | une fois, fin de U6 | comparaison appariée avec et sans famille, moyenne et erreur type |
| Preuve par retrait | chaque scénario et chaque sonde | vus rouges avec l'effet retiré, au moins un par palier |
| Navigateur, passe complète | une fois par PR, par l'orchestrateur | `npm run features:navigateur` et les sondes, à 320, 375, 768 et 1280 px |
| Jeu réel | une fois par PR | passer de 1 à 2 puis à 4 pièces pour chaque famille, captures avant et après |

## Definition of Done

- R1 à R22 couverts, chaque règle visible ayant son scénario dans le même commit.
- Bornes et graines inchangées, tests du banc verts, plus les nouveaux.
- Pour chaque famille, trois captures à 375 px : aucune, 2 et 4 pièces. Elles se distinguent sans légende.
- Une sauvegarde de version 6 s'ouvre sans perte.
- Aucun commentaire ajouté au code ; tout nombre affiché passe par `formatNumber`.
- Chaque PR liste les décisions réservées et ce qui n'est pas prouvé.

---

## Ce qui entre en conflit avec l'existant

| Existant | Conflit | Traitement |
|---|---|---|
| Décision « 16 sortes, 4 par emplacement » | Le catalogue est à 5/4/3/4 | KTD1, à confirmer |
| « Actives dès le début du jeu » | Le Pas de tir s'ouvre au boss de la zone 2 | L'encart de la Meute dit « s'éveille avec le Pas de tir » jusque-là |
| `src/lib/tir.test.js:134`, une seule cible dorée | Vrai seulement sans la famille | U4 : le test garde l'appel sans options, un autre couvre 2 et 3 |
| `restoreBoss`, 1 à 6 battements | Le sursis descend sous 1 | KTD5 |
| `Visiteur.svelte` recalcule la durée | Deux sources pour un même temps | KTD6 |
| « ▲ à équiper » et « ⭐ Le meilleur » | Pousseraient à casser une famille | R18 |
| « Famille » aux Statistiques (type d'ennemi) et aux Succès | Même mot, autre objet | L'affichage dit toujours « famille de reliques » ou le nom propre |
| Famille « Les Pourfendeurs » et « Masse du Briseur » aux Tambours | Aucun, mais « Les Briseurs » en aurait créé un | Nom choisi pour l'éviter |

---

## Ce qui reste non prouvé

- Rien n'a été mesuré. Les effets sont dimensionnés par calcul et par les marges relevées dans `docs/DESIGN.md`.
- La Croisade où un joueur complète sa première famille : inconnue avant U2.
- L'effet du sursis d'annonce sur un vrai joueur : le banc pare toujours.
- L'effet des cibles plus grandes sur le score moyen : le banc suppose le score plein.
- Aucun pixel n'a été essayé.

---

## À juger par le propriétaire

**À confirmer en premier**

1. L'Oriflamme compte pour deux familles, et les Pourfendeurs ont deux armes possibles (KTD1).

**Tranché à ta place, réversible**

2. Les noms, les emojis, les couleurs et la répartition des 16 sortes.
3. Les huit effets et leurs chiffres.
4. La rareté ne compte pas : une commune vaut une mythique.
5. Les familles dorment sous tous les Serments, pas seulement Mains nues.
6. À 3 pièces, rien de plus qu'à 2.
7. Une relique qui endort une famille quitte « à équiper » et « Le meilleur ».
8. Le bandeau attend la fermeture du sac.
9. Les pastilles sont dans le panneau des reliques, pas dans le sac.
10. Les cibles dorées en plus comptent pour le record du Pas de tir. Il sera donc plus facile à battre.
11. Sac plein, le jeu peut fondre la seule copie d'une pièce de famille non portée.
12. Aucun sprite généré.

**À regarder en jeu**

13. Le palier 2 s'obtient presque sans y penser (93 % des tenues complètes en éveillent au moins une). Est-ce une bonne surprise, ou trop facile ?
14. La lueur au sol se remarque-t-elle quand l'armée est grande ?
