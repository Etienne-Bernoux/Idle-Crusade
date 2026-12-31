# Design — Équilibrage et courbes

> Document vivant. Les chiffres sont des points de départ, à ajuster en V3 (premier équilibrage) puis V4 (polish).

**Écarts constatés entre ce cadrage et le jeu livré** (V2) — le code est la source de vérité :

| Sujet | Cadrage ici | Livré | Verdict |
|---|---|---|---|
| Cri de Guerre — cooldown | 60 s | **25 s** | volontaire (US 10 : 60 s rendait l'actif oubliable), réductible par l'Arbre |
| Potion de Soin | Heal full armée | **retirée (US 23)** | remplacée par la Potion de Rage — l'armée n'a pas de PV |
| Pool de reliques | 12 noms | **24 défs × 3 raretés au butin** | l'effet (variété perçue) est tenu |
| Effets de reliques | dégâts / Or / vitesse / cooldowns | **dégâts, Or, critique, durée du Cri** | la vitesse et les cooldowns ne sont pas des effets de relique |
| Drop rate 70/25/5 | — | conforme | ✅ |
| Coût troupes ×1.15 | — | conforme | ✅ |
| PV de zones | table § Time-to-clear | ont dérivé à la hausse | à réétalonner au passage d'équilibrage V3-06 |

## Philosophie d'équilibrage

- **Premier prestige : ~1 h** de jeu actif/passif
- **Cycles de prestige de plus en plus courts** : ×0.6 par cycle environ jusqu'à plateau
- **Pas de soft-lock** : un joueur qui revient au bout de 24 h doit pouvoir progresser sans gimmick
- **Idle vs actif** : 70% de la progression vient du passif, 30% de l'actif (recrutement, déblocage, prestige)

## Formules de référence

### Coût d'achat d'une troupe

```
cost(n) = base × 1.15^n
```

où `n` = nombre déjà possédé, `base` = coût de base du tier.

| Tier       | Base   | Achat #10 | Achat #50  | Achat #100   |
|------------|--------|-----------|------------|--------------|
| Paysan     | 10     | 40        | 10 836     | 11 740 802   |
| Soldat     | 100    | 405       | 108 366    | 117 408 029  |
| Chevalier  | 1 000  | 4 046     | 1 083 657  | 1,17 G       |
| Champion   | 10 000 | 40 456    | 10 836 574 | 11,7 G       |
| Paladin    | 100 000 | 404 556  | 108 365 744 | 117 G       |

### Début de partie raccourci (US 47)

Le Soldat passe de 12 à **16** dps et le Chevalier de 150 à **200**. Le premier run tombait à
8 min 55 pour cinq zones, dont 2 min 15 sur la zone 3 et 3 min 53 sur la zone 5 : le Soldat rendait
0,12 dps par pièce d'or contre 0,20 pour le Paysan, donc les zones 2 et 3 se jouaient encore au
Paysan, et le Chevalier arrivait trop faible pour porter les zones 4 et 5.

Mesuré sur 3 à 4 graines (`node scripts/simulate.mjs --seeds=3`) :

| | Avant | Après |
|---|---|---|
| Premier run, zones 1 à 5 | 8 min 55 | **6 min 16** |
| Croisade n° 1 | 10 min 09 | **8 min 06** |
| Croisade n° 2 | 6 min 34 | **5 min 06** |
| Croisade n° 4 | 2 min 10 | **1 min 54** |
| Zone 8 sans Gloire | 63 min 57 | 57 min 11 |

L'effet s'éteint de lui-même : au-delà de la zone 5 le gain n'est plus que de 10 %, donc le mur
qui justifie la Croisade reste en place. Les quatre invariants du banc tiennent (stuff maximal
×4,05, ×5,20 patiné, succès complets ×1,90).

Trois leviers mesurés et écartés, en écart sur le premier run nu (sans reliques ni actifs,
4 graines) : retirer deux vagues par zone (−1 %, et la zone 8 s'allonge de 14 %), +30 % d'or en
zones 2 et 3 (−4 %), et le Chevalier à 220 dps (−30 %, mais la zone 8 perd 27 %, ce qui entame le
mur ; le réglage retenu donne −22 % et −11 %).

### Rythme en dents de scie

Le but : une partie qui répète « facile, de plus en plus dur, un déblocage relance ». La mesure se
fait en ticks par vague (1 = trivial) avec un joueur qui pousse et part en Croisade dès qu'une zone
au-delà de la 5ᵉ dépasse 5 minutes : `node scripts/simulate.mjs 8 --courbe --seeds=8`. Options :
`--patience=<s>`, `--epargnant` (joueur qui économise pour les gros achats au lieu de tout dépenser),
`--sans-paliers=paysan,…`, `--avant-garde` (départ avancé, voir plus bas).

**Première passe.** Trois nombres ont changé ensemble : `ZONE_SCALE` 7,1 → **5**, `DEPTH_BONUS_BASE` 4 → **2**,
`LEGENDE_PER_ZONE` 3 → **2**. Elle n'a pas touché aux zones 1 à 5 du premier run.

| Front atteint (nœuds d'Arbre au départ) | Cr. 1 | Cr. 2 | Cr. 3 | Cr. 4 | Cr. 5 | Cr. 6 |
|---|---|---|---|---|---|---|
| Avant | 5,0 (0) | 5,8 (6) | 9,0 (12) | 11,0 (39) | 14,0 (**53**) | 15,0 (53) |
| Après | 6,3 (0) | 8,0 (9) | 11,4 (18) | 12,9 (36) | 15,1 (51) | 17,0 (**53**) |

- **Le mur de la zone 6 tombe.** Premier run, vagues de mobs : la fin de zone 5 coûte 6,9 ticks, le
  début de zone 6 passait à 38 ; il est à 8,3. La zone 6 devient un souffle, et le mur recule d'une
  à deux zones. La sortie zone 8 sans Gloire passe de 61 à 31 min.
- **L'Arbre dure une Croisade de plus**, donc un déblocage de plus par boucle.

Écartés par la mesure : `ZONE_SCALE` 4,5 (la zone 6 devient plus facile que la 5, et la 3ᵉ Croisade
saute à la zone 16), Chevalier à 250 ou 300 dps (zones 3 à 5 plus douces,
mais l'Arbre se remplit plus vite).

**Seconde passe : le premier run.** Les déblocages tombaient sans rien soulager : le boss 1 payait
un seul Soldat, le boss 2 un seul Chevalier, et chaque zone ouvrait plus dur que la précédente ne
finissait. L'or des boss (dépensé dès la première vague suivante) passe de 120 / 1 000 / 7 000 /
350 000 à **1 000 / 5 000 / 20 000 / 3 000 000** (zones 1, 2, 3 et 5), et le Chevalier se débloque
en zone **4** au lieu de 3 : le Château, où le Soldat est faible, devient la montée qui le précède.

| Ticks par vague, premier run (8 graines) | z1 | z2 | z3 | z4 | z5 | z6 |
|---|---|---|---|---|---|---|
| Avant, impatient | 4,3 | 8,4 | 9,2 | 6,4 | 11,8 | 13,2 |
| Après, impatient | 4,3 | **3,2** Soldat | 10,3 | **4,7** Chevalier | 11,9 | **8,1** |
| Avant, épargnant | 4,3 | 6,5 | 6,7 | 5,4 | 8,5 | 12,2 |
| Après, épargnant | 4,3 | **3,0** Soldat | 10,1 | **4,3** Chevalier | 8,6 | **5,5** |

Les deux premières zones prennent 65 s au lieu de 1 min 55. Le Château reste la bosse du début : il
dure 1 min 56, dont 52 s de boss.

Cet or se retrouve à l'échelle dans les cycles suivants et remplissait l'Arbre une Croisade plus
tôt. `DEPTH_BONUS_BASE` passe donc de 2 à **1,6** : l'Arbre est plein au départ de la 7ᵉ Croisade.

| Zones triviales (≤ 1,2 tick par vague), impatient | Cr. 3 | Cr. 4 | Cr. 5 | Cr. 6 | Cr. 7 |
|---|---|---|---|---|---|
| Avant | 1,2 | 6,8 | 12,5 | 14 | 14 |
| Après | 2,4 | 5,9 | **8,0** | **10,6** | 14 |

**Ce qui rend les zones triviales.** Aucune cause isolée. À la 6ᵉ Croisade, retirer un à un les
paysans offerts, l'or de départ, les reliques, le critique ou les Échos laisse 14 zones triviales,
et retirer les dégâts de l'Arbre en laisse 13. Diviser par deux les pourcentages de l'Arbre,
ramener ses ×2 à ×1,5 et les paysans offerts de 425 à 175, tout ensemble, en laisse encore 12. La
cause est la structure : une zone vaut ×7, une armée ne tient en tension que 3 à 6 zones, et le run
repart toujours de la zone 1. Le nombre de zones triviales vaut donc le front moins cette rampe.

**Avant-garde (✅ câblée, au choix dans la fenêtre de Croisade, biome de départ seulement).** `src/lib/avant-garde.js` calcule un
départ en première zone de cycle, au moins 5 zones sous le record, avec l'or des zones sautées. À la
9ᵉ Croisade : départ zone 11, 4 zones triviales au lieu de 14, même front, 8 min 40 au lieu de
10 min, et 40 % de Gloire en moins puisque les vagues sautées ne comptent pas. Deux conditions,
tenues par le branchement :
- le record est `legendeDeepest`, pas `deepestEver` : après une Légende l'Arbre est vide ;
- la Croisade exige 5 zones **jouées** (`croisadeOuverte`). Sinon, à la 4ᵉ, jouer une seule zone
  rapporte 297 Gloire par minute contre 188 en poussant.

Écartés dans cette passe : l'or des boss seul, sans déplacer le Chevalier (zones 2, 3 et 4 à 4,3 /
3,4 / 6,0 : deux déblocages mais aucune montée entre eux) ; le Chevalier en zone 4 sans or de boss
(Château à 17,6 ticks par vague) ; `ZONE_SCALE` 6 (zone 6 à 20 ticks par vague : le mur revient) ;
`DEPTH_BONUS_BASE` 1,5 (sans Arbre, la zone 7 ne rapporte plus davantage par minute que la zone 6).

**Départ choisi (100 points de Légende, gardé pour toujours).** `src/lib/depart-choisi.js`. À chaque
Croisade et à chaque Légende, la zone de départ se choisit de 1 à `record − 5`, le record étant ici
`deepestEver`. Il remplace l'Avant-garde et vaut dans tous les biomes. L'or et les troupes ralliées des
zones sautées sont donnés. Ces zones ne comptent dans la profondeur qu'après 5 boss battus ; avant, parti
après la zone 1, on peut revenir en Croisade sans rien gagner. Un Serment part toujours de la zone 1.

### DPS d'une troupe

```
dps_tier(n)  = baseDps_tier × n × mult_tier(n)
mult_tier(n) = paliers(n) × 1.22^(niveau − étoiles) × 1.5^étoiles  (étoiles = 0 à 3, 4 au niveau 16)
dps_total    = (dps_héros + Σ dps_tier) × reliques × arbre × bannières × cri
```

Dans ce document, le code et le simulateur, ces valeurs sont des dégâts **par battement** (800 ms). L'écran les
convertit en dégâts par seconde (×1,25) partout où il écrit « dps » : un Paysan y annonce 2,5.

**Paliers automatiques** (US 17) : franchir 25, 100 ou 400 unités d'un tier **double** son dps (×8 au
total). C'est ce qui donne du sens au recrutement en masse.

Le palier du Paysan ne rend pas le jeu trop simple quand on **achète** ses paysans : le supprimer
change la sortie zone 5 de 1 % et la zone 8 de 4 % au plus. Le coût en ×1,15ⁿ s'en charge, 75 unités
de plus coûtent ×35 700. Il pesait vraiment avec les 400 paysans que le rameau Héritage **offrait** au départ :
×1,6 sur la sortie zone 5 quand la branche Croisade était complète. Ils arrivent désormais boss après boss,
voir « Le ralliement de l'Héritage ». Resserrer les seuils (25/50/100/200/400,
25/75/150/250, 30/60/90/120/150) ne crée pas de cycle de plus.

**Entraînement, payé en or** : une seule ligne par troupe, douze niveaux, et une évolution du rôle aux
niveaux 4, 8 et 12. Voir § Entraînement et évolution des rôles.

Gain maximal par troupe ≈ **×161** au niveau 12 (paliers ×8 × 1,22⁹ × 1,5³), borne verrouillée par un test.
Une troupe de Légende au niveau 16 monte à ≈ **×440** (paliers ×8 × 1,22¹² × 1,5⁴), voir § Troupes de
Légende.

> ⚠️ **Calibrage mesuré, pas deviné.** Le premier jet (seuils 10/25/50/100/200, multiplicateurs
> 1,6/1,8) **divisait par deux** la durée du premier run : 15:50 contre 31:10. Les améliorations
> écrasaient le reste du jeu. La version retenue (seuils espacés, multiplicateurs doux, coûts ×3)
> ramène le premier run à 28:21 — le rythme d'avant, avec un levier de plus. Table complète des
> variantes testées : `docs/plans/2026-07-27-005-feat-us-17-troop-upgrades-plan.md` § Calibrage.

### PV et or des ennemis

Les valeurs des 5 thèmes sont écrites à la main dans `ZONE_TEMPLATE` (`src/lib/content.js`), en
croissance d'environ ×7 par zone sur les PV comme sur l'or des mobs. L'or des boss suit une autre
logique : il paie le déblocage de la zone suivante (§ Rythme en dents de scie). Au-delà, `ZONE_SCALE` les met à l'échelle
(§ Zones sans fin).

| Zone | Vagues | PV des mobs | PV du boss | Or du boss | Durée, premier run |
|---|---|---|---|---|---|
| 1 | 10 | 40 à 95 | 700 | 1 000 | 34 s |
| 2 | 12 | 360 à 620 | 5 000 | 5 000 | 31 s |
| 3 | 14 | 2 400 à 4 000 | 35 000 | 20 000 | 1 min 56 |
| 4 | 16 | 16 000 à 28 000 | 250 000 | 50 000 | 1 min |
| 5 | 18 | 100 000 à 180 000 | 1 800 000 | 3 000 000 | 2 min 51 |

## Prestige

### Gain de Gloire

```
gloire = floor( sqrt( vagues × 100 × 1,6^max(0, zone_max − 5) ) )
```

Deux termes : les **vagues** vaincues (le volume de jeu) et un **bonus de profondeur** qui
multiplie le gain par 1,26 à chaque zone au-delà du minimum de Croisade.

| Sortie | Vagues | Gloire | Repère |
|---|---|---|---|
| zone 3 | 25 | 50 | abandon précoce |
| zone 5 | 70 | 83 | clear des 5 thèmes |
| zone 6 | 80 | 113 | un cycle entamé |
| zone 7 | 92 | 153 | |
| zone 10 | 140 | 383 | fin du 2ᵉ cycle |

> **Le bonus de profondeur n'est pas un confort, il est nécessaire.** Sans lui (US 18, mesuré) :
> sortir en zone 8 coûte 221 min contre 28 min en zone 5 pour 102 Gloire contre 83 — personne
> n'aurait jamais quitté la zone 5 et les zones sans fin auraient été du contenu mort. Il est placé
> **sous la racine** : en facteur direct, un joueur profond gagnerait 85 000 Gloire par run et
> remplirait l'Arbre entier (7 453) d'un coup.

> **Pourquoi 1,6.** Une base de 4 remplissait l'Arbre dès la 5ᵉ Croisade, une base de 2 aussi depuis
> que les boss paient les déblocages. À 1,6, l'Arbre dure 6 Croisades et pousser reste rentable
> (Gloire par minute sans Arbre : 12,4 en zone 5, 14,6 en zone 6, 15,0 en zone 7 ; Arbre complet :
> maximum en zone 16). À 1,5 le gain s'annule entre les zones 6 et 7.

> **Cette formule a remplacé `floor(sqrt(zones_clear × 10))` en US 15, sur la base d'une mesure.**
> L'ancienne version supposait que `zones_clear` monte à 10, 20, 50 — le jeu n'a que **5 zones**, donc
> le gain valait **7 à vie** et les cycles de prestige ne raccourcissaient pas (×0.97 mesuré au
> simulateur). Les vagues, elles, continuent de croître : la dernière zone reboucle sur son boss, donc
> farmer l'Enfer rapporte davantage. Le facteur 100 est calibré pour atteindre la cible ×0.6 de ce
> document (×0.53 mesuré au 2e cycle).

### Courbe de prestige mesurée

> ⚠️ **Chiffres de cette section obsolètes depuis l'US 27.** Ils ont été produits par un simulateur
> qui ne modélisait ni les reliques ni les actifs, et la mention « calibré à 3,5 % » datait d'US 15,
> avant que les US 22 à 26 n'ajoutent critiques, quatre actifs, rôles et forge de reliques. Mesure
> au navigateur : le premier cycle prend **10 min 11**, pas 22 min 18 — un facteur **2,2**. La
> courbe à jour est en § Courbe recalibrée.

`node scripts/simulate.mjs --no-relics --no-actives` — joueur rationnel, sans reliques ni actifs.

| Croisade | Durée du run | Ratio |
|---|---|---|
| #1 | 31 min | — |
| #2 | 16 min 39 | ×0.53 |
| #3 | 14 min 04 | ×0.84 |
| #4 | 12 min 38 | ×0.90 |
| #5 | 11 min 47 | ×0.93 |
| #6 | 9 min 22 | ×0.79 |

Détail du premier run : Forêt 1 min · Ruines 3 min · Château 3 min 41 · Cathédrale 7 min · Enfer
16 min 26. Le premier prestige tombe à **31 min** et non 1 h — écart assumé, la cible d'1 h avait été
posée avant que le contenu existe.

~~**Limite connue : la boucle plafonne vers 9-12 min.**~~ **Levée en US 18** par les zones sans fin
(cycles de profondeur) et les **Échos** — un palier répétable sans limite au pied de chaque branche
complète. Le jeu n'a plus de fin, et la Gloire a toujours un emploi.

### Arbre de Gloire (US 16 — remplace la Forge)

> L'Arbre compte aujourd'hui 62 nœuds (§ Les Merveilles de l'Arbre). Ce qui suit est l'Arbre de l'US 16.

40 paliers, 4 branches de 10. **Barème unique par profondeur**, identique pour les 4 branches :

| Palier | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | Branche complète |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Coût | 5 | 12 | 25 | 45 | 75 | 120 | 190 | 300 | 480 | 750 | **2 002** |

Pousser une branche à fond coûte plus que monter les trois autres au palier 5 (486) : la profondeur
est un choix, pas un passage obligé.

**Composition des effets** : les `%` d'une même idée s'**additionnent** (Fureur I..IV = +190%), les
keystones de fin de branche **multiplient** par-dessus (×2). Un arbre complet plafonne à ×5,8 dégâts,
×4,5 or, ×5,7 Gloire — garde-fous verrouillés par des tests.

**Planchers** : les réductions (coût de recrutement, cooldowns) sont bornées à −75%. Arbre complet,
recruter coûte encore quelque chose.

> ⚠️ **Ne pas offrir de zone déjà conquise.** Le design initial de la branche Croisade donnait un
> départ en zone 2 puis 3. Mesuré au simulateur : le cycle **rallonge** (×1.12). Les premières zones
> sont un tutoriel économique rentable — les sauter prive le joueur des revenus qui financent la
> suite, et fait baisser son gain de Gloire (calculé sur les vagues). Remplacé par des troupes offertes, qui
> font retraverser le début plus vite **en récoltant l'or** : d'abord 400 paysans d'un coup, trop fort,
> puis un ralliement étalé sur les zones (voir « Le ralliement de l'Héritage »).

### Courbe de prestige avec l'Arbre

`node scripts/simulate.mjs 20` :

| Croisade | 1 | 2 | 3 | 4 | 6 | 9 | 14 | 20 |
|---|---|---|---|---|---|---|---|---|
| Durée | 31 min | 20:34 | 18:49 | 13:44 | 12:45 | 5:01 | 3:57 | 2:58 |
| Ratio | — | ×0.66 | ×0.92 | ×0.73 | ×1.00 | ×0.37 | ×0.79 | ×1.00 |
| Gloire gagnée | 83 | 91 | 107 | 107 | 132 | 132 | 174 | 174 |

Les gros décrochages correspondent aux keystones (le Adoubement du Champion au cycle 9 débloque le 4ᵉ
tier de troupe). Les cycles à ×1.00 sont ceux où la Gloire part dans une branche qui n'accélère pas le
run (Reliques, ou un palier de Gloire) — c'est attendu, pas un plateau.

Le gain de Gloire **croît** désormais (83 → 174) grâce à la branche Croisade : la boucle s'auto-alimente,
ce qui répond au plateau constaté en US 15.

## Courbe recalibrée et valeur des branches (US 27)

Le simulateur modélise désormais les reliques et les actifs (`scripts/simulate.mjs`, options
`--no-relics` / `--no-actives` pour l'ancien comportement). Les actifs sont joués sur la vraie
timeline de ticks, les reliques tirées et équipées à chaque boss, et conservées d'une Croisade à
l'autre.

**Vérification** : premier cycle **10 min 03** simulé contre **10 min 11** mesuré au navigateur,
soit **1,3 % d'écart**. C'est ce qui autorise à nouveau à arbitrer sur le simulateur.

| Croisade | 1 | 2 | 3 | 4 |
|---|---|---|---|---|
| Durée | 10:03 | 6:12 | 4:32 | 3:34 |
| Ratio | — | ×0,62 | ×0,73 | ×0,79 |
| Gloire | 83 | 103 | 103 | 120 |

Le hasard des reliques fait qu'un run n'est plus une valeur mais une **distribution** : l'écart
entre graines atteint **×1,6**. Toute mesure se fait donc sur plusieurs graines (`--seeds=N`), et
une mesure isolée ne prouve rien — trois comparaisons de branches faites au navigateur sur une
seule graine se contredisaient l'une l'autre.

### Ce que vaut chaque branche

`node scripts/simulate.mjs 1 5 --branches --seeds=40` — 83 Gloire (le gain du premier prestige)
dépensés dans une seule branche, 200 runs, 0,44 s.

| Branche | Nœuds | Cycle suivant | vs baseline | Gloire rendue | Rendement combiné |
|---|---|---|---|---|---|
| _aucune_ | 0 | 10:08 | ×1,00 | +83 | 100 |
| ⚔ Guerre | 3 | 6:54 | ×0,68 | +83 | **147** |
| 🪙 Fortune | 3 | 7:50 | ×0,77 | +83 | 129 |
| 💎 Reliques | 3 | 9:02 | ×0,89 | +83 | **112** |
| 🏆 Croisade | 3 | 9:18 | ×0,92 | +103 | 135 |

Le rendement combiné (Gloire par minute de cycle, baseline 100) existe parce que **juger une
branche au seul chronomètre du run est un piège** : 🏆 Croisade paraît dernière alors qu'elle est
deuxième une fois son gain de Gloire compté. C'est son objet même.

### Sur plusieurs cycles — la mesure qui a corrigé le diagnostic

Une mesure à un seul cycle sous-note structurellement une branche dont le bénéfice arrive tard.
`node scripts/simulate.mjs 5 5 --curves --seeds=20` enferme la Gloire dans une branche sur 5 cycles :

| Branche | C2 | C3 | C4 | C5 | cumul |
|---|---|---|---|---|---|
| ⚔ Guerre | ×0,66 | ×0,59 | ×0,53 | ×0,47 | **×0,67** |
| 🪙 Fortune | ×0,70 | ×0,61 | ×0,57 | ×0,54 | ×0,71 |
| 💎 Reliques | ×0,80 | ×0,70 | ×0,65 | ×0,64 | **×0,77** |
| 🏆 Croisade | ×0,89 | ×0,85 | ×0,63 | ×0,61 | ×0,81 |

**C'est 🏆 Croisade qui est back-loaded**, pas Reliques : elle décroche d'un coup au cycle 4 quand sa
clé de voûte tombe (×0,85 → ×0,63). 💎 Reliques, elle, était uniformément plus faible — un problème
de puissance, pas de calendrier. Le premier diagnostic posé sur un seul cycle était donc faux.

**Correction appliquée (US 27)** : le tronc de 💎 Reliques n'achetait que des effets de **second
ordre** (+20% d'un bonus de relique déjà petit) là où ⚔ Guerre achète +35% sur toute l'armée. Son
premier nœud agit désormais sur une **quantité** — « Aubaine », +1 relique par boss. Un biome à zéro
drop (le Néant) le reste : un nœud ne doit pas annuler une règle de biome.

Effet mesuré : ×0,80 → **×0,77** cumulé, avec une pente plus franche (×0,80 → ×0,64 au fil des
cycles, contre ×0,79 → ×0,67 avant). **Volontairement pas poussé jusqu'à la parité** : des branches
identiques n'auraient plus d'objet, et l'écart résiduel est structurel — les reliques sont plafonnées
à 4 slots, donc les drops supplémentaires ont un rendement décroissant.

> Renommage au passage : la branche 💎 Reliques portait des nœuds nommés **Fortune II et III** alors
> qu'il existe une branche 🪙 **Fortune**. Devenus **Providence I et II**. Les ids des nœuds sont
> structurels (`reliques-chance1`…), donc aucune save n'est touchée.

**Ce que le simulateur joue désormais** : le rangement du jeu (une place par sorte, fusion sans geste
des copies non forgées, fonte au-delà de la capacité avec `invCapBonus` et `meltMult`) et le sacrifice
à deux copies. Front moyen à la Croisade 8, sur 200 graines, borne « la forge déplace le front d'une
zone au plus » :

| mesure | écart, graines par défaut | `SEED_SET=1` | `SEED_SET=2` |
|---|---|---|---|
| avant le sac par sorte | 0,81 | 0,79 | 0,76 |
| fusion sans geste, sacrifice à une copie | 1,07 | 1,03 | 0,99 |
| copies forgées exclues, sacrifice à deux copies | 0,99 | 0,99 | 0,93 |

La marge restante est de 0,015 zone : toute puissance ajoutée aux reliques doit repasser cette mesure.

## La Légende — la deuxième couche de prestige (US 28)

### Le mur, et pourquoi aucun réglage ne le corrigeait

Session de jeu d'Etienne : « j'ai tout maxé et l'accès à la dernière zone est impossible », « la
forge s'arrête trop tôt », « j'ai 236 000 points à dépenser et rien à acheter ». Trois symptômes,
une cause.

| Grandeur | Croissance par zone |
|---|---|
| PV des ennemis | **×7,4** |
| Or gagné | ×7,4 |
| Troupes achetables (coût 1,15ⁿ) | **+14** — linéaire |
| Paliers de troupe (×2 tous les 25) | ~×1,5 |
| Échos, seul puits « infini » | **+25 % additif** — linéaire |

Mesuré tout maxé (arbre complet + 12 échos par branche) : zone 12 en 36 s, zone 14 en 14 min,
zone 16 en **12 h**, zone 18 en **15 jours**, zone 20 jamais. Les Échos étaient **infinis en coût**
et **bornés en effet** : d'où une fortune de Gloire sans emploi.

> Rendre les Échos multiplicatifs a été chiffré puis écarté : suivre ×7,4 par zone leur demanderait
> **+220 % par niveau**. Ce n'est pas un réglage raté, c'est le mauvais levier.

> Ces mesures datent de l'US 28, avec un facteur de 7,1 entre les cycles. Il vaut 5 depuis (§ Rythme
> en dents de scie) : le mur recule de trois zones environ, sa nature ne change pas.

### Le principe

**Une monnaie linéaire en profondeur, dont chaque point est un multiplicateur.** Linéaire ×
multiplicatif = exponentiel. Coût de niveau **plat** : une courbe de coût ramènerait une croissance
polynomiale, donc le problème d'origine.

- Déblocage : zone 10 · Gain : `(zoneMax − 9) × 2`, calibré au simulateur
- Reset : Gloire, Arbre, Échos, troupes, or, améliorations · Conservé : reliques, records, Panthéon
- Panthéon : 4 voies (dégâts, or, effets de reliques, Gloire), ×1,2 par niveau, sans plafond
- Le Sacre : 1 000 points de Légende, une fois pour toutes (gardé à la Croisade et à la Légende,
  non rendu par la redistribution), porte le taux à ×1,3 et change l'écran de jeu sans rien déplacer (filet d'or, lueur,
  armée couronnée, titre). Le simulateur joue toujours ×1,2
- Achat par 1, 10, 100 ou au maximum ; les points placés se redistribuent une fois par Légende
- Les points paient aussi, 100 chacun, les troupes de Légende, le départ choisi et Les Cieux en guerre ;
  la redistribution ne les rembourse pas
- L'écran a trois onglets : Entrer, Troupes, Panthéon

Le gain est calculé sur `legendeDeepest` (profondeur depuis la dernière Légende) et **jamais** sur
`deepestEver`, qui ne redescend pas : sinon on réclamerait les mêmes points en boucle sans rejouer.

### Calibrage — `node scripts/simulate.mjs 7 5 --legende`

Profondeur atteinte par cycle, budget de 30 min par run (mesuré avec ×1,25 par niveau, avant le
passage à ×1,2) :

| Facteur entre zones | K | Cycles |
|---|---|---|
| 7,1 (ancien) | 3 | 15 → 18 → 21 → 25 → 30 → 38 → 48 |
| 5 | 3 | 18 → 22 → 28 → 36 → 47 → 60 — le contenu est avalé |
| **5** | **2** | **18 → 21 → 24 → 28 → 34 → 42 → 51** ← retenu, même rythme qu'avant |
| 5 | 1,5 | 18 → 20 → 23 → 26 → 29 → 33 → 38 — points non entiers |

L'accélération est **inhérente** : les points croissent avec la profondeur et leur effet est
multiplicatif. On la veut douce au début, franche ensuite.

> Se **concentrer** sur une voie bat le contenu ; s'éparpiller sur les quatre ne suffit pas
> (2,5 niveaux par voie et par zone). C'est la décision que le système demande, pas un piège.

## L'Arbre après refonte (US 28)

Retour d'Etienne : *« ton arbre est peu commun, habituellement on part du centre et on s'enfonce
dans des spécialisations »*. Il avait raison — l'ancien arbre s'écartait puis **reconvergeait** vers
une couronne unique, ce qui annulait au dernier palier la spécialisation du milieu.

Désormais : racine → 4 branches → 2 voies → **une clé de voûte par voie**, et plus aucune fusion.
Un test l'énonce : aucun nœud n'a plus d'un prérequis. Le sommet est le palier 7 (les paliers 8 et 9
servaient l'apex de branche et la couronne).

Le **Adoubement du Champion** quitte la branche Guerre et pend à la racine : un tier de troupe est du
contenu, pas la récompense d'une spécialisation — derrière une clé de branche il était inatteignable
pour trois joueurs sur quatre.

Save migrée v3 → v4 **par remboursement**, comme v1→v2 et v2→v3. Un nœud dont le prérequis a disparu
est retiré et remboursé lui aussi : le garder laisserait un acquis ni utilisable ni rachetable.

### Trois déblocages communs, étalés de la racine au sommet (US 48)

La sauvegarde d'une vraie joueuse (2 Croisades, 14 nœuds sur 50, Champion jamais pris) a montré que
du contenu posé au sommet de l'Arbre ne serait vu de presque personne. Les trois nœuds sont donc
communs (hors branche, comme le Adoubement du Champion) et étalés :

| Nœud | Palier | Coût | Prérequis | Débloque |
|---|---|---|---|---|
| 📯 Intendant de l'Ost | 3 | 45 | racine | le recrutement automatique (bouton « Auto » de la Caserne) |
| ⚡ Foudre du Ciel | 5 | 120 | Adoubement du Champion | la compétence Châtiment |
| 🌟 Ordre des Paladins | 8 | 480 | Foudre du Ciel | le tier Paladin |

- **Recrutement automatique** : à chaque tick, jusqu'à 10 achats à l'unité, en prenant à chaque fois
  la troupe payable au meilleur dps par pièce d'or. Il se coupe d'un clic (état sauvegardé), sinon il
  mange l'or qu'on voulait garder pour une amélioration.
- **Châtiment** : un coup, pas un état. 15 coups d'armée appliqués d'un bloc, soit +16 % de dégâts
  moyens au cooldown de base (75 s) et +64 % au plancher de cooldown de l'Arbre. Il ne contre aucune
  annonce de boss : les quatre actifs de zone gardent leur bijection avec les quatre annonces.
- **Paladin** : ×10 le coût du Champion, ×12,5 son dps, aucune faiblesse.

Mesure (`node scripts/simulate.mjs --seeds=3`) : les trois premières Croisades ne bougent pas
(8 min 06, 5 min 06, 3 min 13), la quatrième passe de 1 min 54 à 2 min 06 parce que le joueur simulé
paie l'Intendant, qui ne lui sert à rien puisqu'il recrute déjà de façon optimale. Le banc des
invariants est inchangé.

### Disposition radiale (US 36)

> La projection reste valable ; le cadre, la révélation et la fiche ont changé, voir
> § Les Merveilles de l'Arbre.

L'arbre partait du bas et montait en éventail. Il **rayonne désormais depuis son centre** : la
racine occupe le point central, les quatre branches se répartissent à 90° l'une de l'autre, et le
Adoubement du Champion — le seul nœud commun — coiffe l'ensemble au nord.

Le catalogue n'a pas bougé : il décrit toujours une grille (`x` = position dans l'éventail,
`y` = profondeur). C'est la **projection** qui est passée en polaire — angle depuis `x`, rayon
depuis `y`. La racine, à `y = 0`, est donc au centre par construction, sans cas particulier.

Un détail qui décide du rendu : le **premier anneau est écarté** (104 px contre 58 entre les
suivants). À faible rayon, 90° d'écart angulaire ne font que quelques pixels d'écart réel, et les
quatre branches s'entassaient sur la racine.

**Arbitrage assumé entre bureau et téléphone.** Sur grand écran l'arbre se met à l'échelle pour
tenir entier dans son cadre : sa forme d'ensemble *est* l'information, voir un quart de mandala ne
dit rien. Sous 900 px c'est l'inverse — mis à l'échelle, les nœuds tombent à 12-22 px, et **on
n'achète pas un nœud qu'on ne peut pas viser**. La tapabilité y passe donc avant la vue d'ensemble :
taille réelle, et on parcourt au doigt.

### Courbe et branches après refonte

| Croisade | 1 | 2 | 3 | 4 |
|---|---|---|---|---|
| Durée | 10:03 | 6:04 | 4:05 | 2:17 |
| Ratio | — | ×0,60 | ×0,67 | ×0,56 |

Cible de DESIGN (×0,6 par cycle) tenue. Valeur des branches, 83 Gloire, 40 graines :

| Branche | Cycle | vs baseline | Rendement combiné |
|---|---|---|---|
| ⚔ Guerre | 6:54 | ×0,68 | 147 |
| 🪙 Fortune | 7:50 | ×0,77 | 129 |
| 💎 Reliques | 8:05 | ×0,80 | 125 |
| 🏆 Croisade | 9:18 | ×0,92 | 135 |

## Les Merveilles de l'Arbre

L'Arbre comptait une trentaine de nœuds « +x % » : en acheter un ne changeait rien à l'écran. Douze
nœuds nouveaux et quatre retravaillés changent une règle du combat et se voient dans la scène. Règles
dans `src/lib/wonders.js`, catalogue dans `src/lib/tree.js`, révélation dans `src/lib/tree-view.js`.

61 nœuds, 6 703 Gloire (6 683 avant), à la livraison des Merveilles ; le Grand Coffre a porté depuis l'Arbre à 62 nœuds et 7 453 Gloire. Chaque branche a un tronc de deux nœuds, ses deux voies, et une
troisième voie courte, les **Merveilles** (45, 75 et 75 Gloire, sans clé de voûte) : 14 nœuds et
1 502 Gloire par branche, comme avant.

| Nœud | Effet | Ce qu'on voit |
|---|---|---|
| Fauchage (remplace Fureur II) | l'excédent d'un coup mortel entame l'ennemi suivant, jusqu'à 25 % de ses PV ; +25 % dégâts | une faux passe, l'ennemi arrive entamé |
| Acharnement (remplace Fureur IV) | +3 % par coup sur le même ennemi, plafond +4 % | une aura rouge monte autour de l'ennemi |
| Ennemi d'or (remplace Butin I) | un ennemi sur vingt vaut ×3 ; +10 % d'or | l'ennemi est doré, pluie de pièces |
| Exploit (remplace Gloire II) | +10 % de Gloire, puis +0,5 % par boss vaincu | jeton à la victoire de zone, ligne dans l'écran de Croisade |
| Riposte | la faille d'un boss dure 4 battements de plus | les battements restants sous « FAILLE OUVERTE » |
| Embrasement | deux compétences actives ensemble : +10 % dégâts | le champ de bataille s'embrase |
| Grande Charge | un coup d'armée ×4 toutes les 45 s | des chevaux traversent la scène |
| Appeau | visiteurs 30 % plus fréquents | une plume sur le visiteur |
| Coffre du boss | or des boss ×1,25 | les pièces jaillissent |
| Filon | un second ennemi d'or suit le premier | l'insigne du filon |
| Halo | +1 % dégâts par relique portée, double pour une légendaire | les reliques tournent autour de l'ennemi |
| Éclat | une relique lâchée par un boss recharge les compétences | la barre se rallume, jeton de victoire |
| Éveil | −1 % des PV des boss par relique portée | le boss apparaît entamé |
| Porte-bannière | élans 50 % plus longs | la durée de l'élan |
| Étendards plantés | +0,5 % dégâts par zone vaincue dans la Croisade | un drapeau de plus au fond du décor |
| Fanfare | un boss vaincu après 12 s ou plus lance un Ban de deux battements | l'élan démarre, jeton de victoire |

La **Croisade Sanglante** passe à ×2,2 et l'**Élu du Ciel** de ×2 à ×1,6 : les Merveilles prennent la
place que ces deux nœuds laissent. L'Arbre complet multiplie l'effet des reliques par 3,52 au lieu de 4,4.
Quatre nœuds disparaissent : `guerre-lame4`, `fortune-pillage4`, `reliques-reliquaire4`, `croisade-heritage4`
(190 Gloire chacun). Le dernier donnait 25 paysans de départ : des troupes offertes trop tôt
aplatissent le premier cercle. Les 400 paysans qui restaient ont suivi le même chemin, voir plus bas.

### Le ralliement de l'Héritage

Règle dans `src/lib/ralliement.js`. Mêmes identifiants et mêmes prix qu'avant, donc aucune migration : une
Croisade en cours garde ses paysans, la suivante part avec la nouvelle règle.

| Nœud | Gloire | Avant | Maintenant |
|---|---|---|---|
| Départ Armé | 45 | 10 paysans au départ | inchangé |
| Garnison | 75 | +40 paysans au départ | 20 soldats à l'ouverture de la zone 2 |
| Chevaliers Vassaux (était Armée Permanente) | 120 | +150 paysans au départ | 20 chevaliers à l'ouverture de la zone 4 |
| Armée de Légende (clé) | 300 | +200 paysans au départ | 30 paysans libérés par boss vaincu |

**Le défaut.** 400 paysans d'emblée, c'est trois paliers franchis (×8) sans un achat, et un prochain paysan à
10 × 1,15⁴⁰⁰ : le joueur n'en recrute plus jamais un seul. Coups par ennemi, zone par zone, racine et quatre
troncs acquis plus le rameau, 40 graines :

| Rameau complet (540 Gloire) | Sortie zone 8 | z1 | z2 | z3 | z4 | z5 | z6 | z7 | z8 |
|---|---|---|---|---|---|---|---|---|---|
| Héritage avant | 104 s (×0,24) | 1,0 | 1,0 | 1,0 | 1,1 | 1,1 | 1,0 | 1,2 | 2,3 |
| Héritage maintenant | 222 s (×0,51) | 1,6 | 1,3 | 2,6 | 1,5 | 3,0 | 1,3 | 2,3 | 6,4 |

Le rapport compare à la même partie sans rameau, 436 s. Au même prix, la Lame donne ×0,40 et le Pillage ×0,50.
Sans la clé (240 Gloire), l'Héritage passe de ×0,43 à ×0,89, contre ×0,76 pour la Lame et ×0,75 pour le
Pillage ; en zone 5 les trois se valent (×0,78). En zone 11, clé comprise, il passe de ×0,38 à ×0,61.

**Pourquoi des lots de 20.** Le premier palier est à 25 : il reste cinq recrues à payer pour doubler. À 25
soldats et 25 chevaliers, le palier tombe tout seul et la Solde ne ralentit plus assez la zone 10
(×1,26 pour ×1,3 exigé).

**Avant-garde.** Partir en zone 2 ou plus donne d'emblée les corps des zones sautées, mais pas les paysans
libérés : ces boss n'ont pas été vaincus.

Verrouillé par « l Héritage complet garde des zones dures entre deux déblocages » dans
`scripts/simulate.test.js`. Avec les 400 paysans, ce test échoue dès la zone 1.

**Écartés, mesurés en sortie de zone 8 avec la clé :**

- **L'escorte** (les paysans rentrent chez eux après quelques zones) : ×0,75, mais les zones 1 à 5 restent plates.
- **Les conscrits en recrues à payer moins cher** : ×0,68, zones 1 et 2 plates.
- **Des paysans qui ne comptent pas pour les paliers** : ×0,59, départ plat, et une règle cachée à expliquer.
- **La relève** (chaque corps grossit de 20 à 25 % à chaque boss) : effet boule de neige, ×0,28 en zone 11.
- **Dix recrues de chaque troupe par boss** : casse deux bornes, la forge et les Serments.

### Bonus ou déblocage

Les seize effets sont des **bonus** : le Pèlerin les éteint tous et garde les déblocages (troupes,
Châtiment, recrutement automatique, places d'inventaire). Mains nues éteint en plus le Halo et l'Éveil,
qui comptent les reliques portées ; l'Éclat y reste, puisque les boss lâchent toujours. Aucun de ces
nœuds ne touche à la Frappe, aucun ne se paie en or, aucun ne décide à la place du joueur : Fanfare et
Éclat récompensent un combat gagné.

Étendards plantés compte `zonesCleared` : un départ en Avant-garde plante donc les zones sautées.

### Un arbre qui se découvre

- Acquis ou ouvert (tous ses parents acquis) : le nœud montre son pictogramme, son nom et son prix.
- Un pas derrière un nœud ouvert : un « ? » sans nom. On sait qu'il y a quelque chose, pas quoi.
- Plus loin : rien n'est dessiné. Le cadre s'agrandit avec ce que le joueur a découvert.
- La carte **Prochain nœud** désigne le nœud ouvert le moins cher et ce qui manque pour l'avoir. Un
  nœud payable est toujours ouvert, donc jamais caché : `tree-view.test.js` le vérifie.
- Les **Échos** forment un dernier anneau en pointillés, un par branche.

Sur bureau l'arbre tient entier à gauche, la carte, la fiche et les boutons à droite. Sous 900 px il
garde sa taille réelle et défile, nœuds de 44 px au moins, fiche collée en bas.

### Migration v4 → v5

Les quatre identifiants retirés sont remboursés à leur ancien prix, et avec eux un nœud devenu
inaccessible. Un joueur qui possédait le Grand Œuvre le garde : un succès acquis ne se reperd pas. Le
remboursement est silencieux, aucun message ne l'annonce.

### Mesures

Bornes de `scripts/simulate.test.js`, jouées sur 200 graines (`scripts/sample.mjs`) au lieu de 4 à 8.
Aucune valeur de borne n'a changé, une mesure oui (la Solde, plus bas). À 4 ou 8 graines, l'Arbre
précédent échouait sur 24 jeux de graines neufs sur 24, trois bornes par jeu en moyenne : on mesurait le tirage. `SEED_SET=1` joue les 200
graines suivantes, `SEEDS=n` change la taille de l'échantillon. Les deux bornes d'écart de forge (avec et
sans les quatre pouvoirs) se jouent sur 1 000 graines, la même suite prolongée : à 200 graines, l'écart
passe de 0,960 à 1,065 quand on inverse seulement l'ordre des 16 sortes du catalogue.

| Bornes tenues | graines 1 à 200 | 201 à 400 | 401 à 600 | 601 à 800 |
|---|---|---|---|---|
| Arbre précédent (24 bornes) | 24 | 24 | 24 | 24 |
| Arbre des Merveilles (25 bornes) | 25 | 25 | 25 | 25 |

Durée moyenne d'une Croisade en secondes, mêmes 200 premières graines :

| Arbre | C1 | C2 | C3 | C4 | C5 | C6 | C7 | C8 | C9 | C10 |
|---|---|---|---|---|---|---|---|---|---|---|
| précédent | 921 | 861 | 730 | 632 | 617 | 610 | 603 | 668 | 658 | 673 |
| Merveilles | 921 | 842 | 721 | 647 | 630 | 612 | 621 | 654 | 648 | 665 |

Les deux bornes qui ont décidé du réglage, sur les quatre jeux :

| Borne | Arbre | 1 à 200 | 201 à 400 | 401 à 600 | 601 à 800 |
|---|---|---|---|---|---|
| Solde zone 17, médiane, 20 min au plus | précédent | 14,9 | 15,1 | 15,1 | 14,6 |
| | Merveilles | 15,7 | 15,8 | 15,9 | 15,5 |
| Solde zone 17, arrivées, 80 % au moins | précédent | 82 % | 86,5 % | 92,5 % | 90,5 % |
| | Merveilles | 83 % | 87 % | 90 % | 90 % |
| Forge, front de la Croisade 6, une zone au plus | précédent | 0,93 | 0,85 | 0,885 | 0,755 |
| | Merveilles | 0,965 | 0,91 | 0,945 | 0,845 |

**La Solde se juge en zone 17 par la médiane et la part d'arrivées**, pas par la moyenne. Une partie qui
n'arrive pas vaut l'infini : une seule sur 200 suffisait à rendre la moyenne infinie, avec les deux Arbres.
La limite reste 20 min. Les autres cibles gardent la moyenne, et chaque Serment doit être tenu par 80 % des
parties au moins.

**Pourquoi l'Exploit paie +10 % d'emblée.** Avec +0,9 % par boss et rien d'autre, 49 parties sur 200 calaient
sans la forge en zone 13 à la Croisade 6, faute de Gloire pour la clé de voûte de la Guerre, contre 17 avec l'Arbre précédent : la forge
paraissait déplacer le front, c'était l'Arbre qui se remplissait trop tard. Une part fixe de Gloire aide
aussi celui qui avance mal, une part par boss n'aide que celui qui avance bien. À +12 %, les
Compagnonnages allongent la Croisade 5 de plus de 5 %.

### Écarté

- **Quatrième chemin** (une quatrième voie au carrefour) : le simulateur ne mesure les voies que par
  politique fixe, un choix de plus n'y aurait aucune valeur mesurable. Remplacé par Étendards plantés.
- **Riposte** est gardée : le simulateur modélise la faille (`faille`), et un test verrouille qu'elle
  raccourcit les combats de boss sans dépasser 10 %.
- **Halo à 3 % et Acharnement à 10 %** : la forge déplaçait le front de plus d'une zone.
- **Gloire à la profondeur plus généreuse** : la Croisade 3 durait plus longtemps que la 2.

## Succès (US 28, étendus en US 29)

**235 jalons**, prédicats **purs** sur un instantané d'état — aucun compteur parallèle à maintenir,
donc rien qui puisse dériver. Seuls les ids obtenus sont persistés, plus les compteurs à vie que
l'état ne sait pas reconstituer (boss, vagues, critiques, actifs, forges, fusions, or cumulé) et la
liste `exploits` : les faits d'un instant (pouvoir vu, sorte de relique tenue, famille complétée,
oiseau lâché) que rien ne permet de relire après coup. Une sauvegarde ancienne la lit vide.

**Générés par familles**, pas écrits un par un : une famille déclare un compteur, une échelle de
paliers et une stat. Deux cents entrées à la main dériveraient au premier changement d'équilibrage ;
ici on ajoute un palier, pas une ligne de catalogue.

### Raretés et multiplicateurs

L'échelle des reliques prolongée d'un cran — 200 succès demandent plus de granularité au sommet que
24 reliques. La rareté se déduit de la position dans la famille.

| Rareté | Multiplicateur | Nombre |
|---|---|---|
| Commun | ×1,002 | 96 |
| Rare | ×1,005 | 59 |
| Légendaire | ×1,01 | 57 |
| Mythique | ×1,02 | 21 |

Les succès majorent les **mêmes quatre stats que le Panthéon** (dégâts, or, reliques, Gloire) — pas
un cinquième vocabulaire. Un test impose qu'aucune stat ne porte moins de 10 % du catalogue, faute
de quoi trois d'entre elles seraient décoratives.

### Les 25 succès des nouveautés

Familles de reliques, mythiques, forge « Max », troupes légendaires et leurs cinq pouvoirs, départ
choisi, redistribution, armée comptée, sablier, oiseau gardé, Pas de tir et Sceaux. Tous **communs**,
pour peser le moins possible : sur le catalogue complet ils ajoutent ×1,008 en dégâts et ×1,014 en
or, en reliques et en Gloire. Les mesures ci-dessous datent des 207 premiers.

### Ce que ça pèse réellement — mesuré

L'inquiétude légitime est l'empilement : 207 multiplicateurs, même minuscules, déplacent la courbe.
Mesuré au simulateur (`opts.achievements`), premier cycle de référence 9 min 50 :

| Profil | Succès obtenus | ×dégâts | Cycle |
|---|---|---|---|
| Début — zone 5, 1 Croisade | 22 | ×1,02 | **×0,97** |
| Milieu — zone 20, 30 Croisades | 89 | ×1,11 | **×0,87** |
| Vétéran — zone 60, 500 Croisades | 147 | ×1,29 | ×0,69 |
| Catalogue complet (théorique) | 207 | ×1,83 | ×0,45 |

Les profils ci-dessus datent d'avant le réétalonnage des seuils : les mêmes succès tombent
désormais plus tôt, le bonus du catalogue complet est inchangé.

### Seuils atteignables

Le coût d'une troupe croît de ×1,15 par unité : l'or nécessaire est exponentiel, donc un effectif
n'augmente que linéairement avec la profondeur (environ 58 unités toutes les 5 zones). Aucun palier
de troupe ne dépasse 400, et le dernier palier de chaque famille vise quelques dizaines d'heures.
Les ids gardent les anciens nombres (`troupe-paysan-15000` se débloque à 400) pour que les
sauvegardes conservent leurs succès sans migration.

> Réserve posée puis levée par la mesure : doter les succès d'effets crée bien un troisième système
> de progression face à l'Arbre et au Panthéon. Ce qui le rend acceptable est que sa pente est
> plate là où les deux autres sont raides, et qu'il récompense l'étendue du jeu plutôt que la
> profondeur — ce qu'aucun des deux autres ne fait.

## Lecture de composition (US 31)

L'US 24 a mesuré qu'une composition pensée vaut **×2,06** contre ×1,30 pour un empilement
mono-tier. Le levier le plus profond du jeu — et **rien à l'écran ne le disait**. Le joueur voyait
un dps global, jamais ce que sa composition lui apportait ni ce qui manquait.

Sous le dps s'affiche désormais :

- **⚖ Composition ×N** — ce que les rôles rapportent *réellement*, contre *cet* ennemi ;
- une pastille par tier avec sa contribution **marginale** (ce qu'on perdrait en retirant son rôle),
  **grisée quand elle ne rapporte rien** — l'information la plus utile du lot ;
- un conseil : quel recrutement fait le plus progresser, et jusqu'où.

### Ce qu'on ne mesure surtout pas

**Pas de score contre un optimum théorique.** Un « tu es à 60 % de la meilleure composition »
suppose de connaître cette meilleure composition, et donnerait au joueur un objectif faux dès que
l'hypothèse dérive. On affiche un rapport **vérifiable** : les dégâts avec rôles divisés par les
mêmes dégâts sans eux. C'est un fait, pas une opinion.

La contribution par tier est **marginale** et non absolue : « ce tier me rapporte ×1,18 » est ce
qu'un joueur peut utiliser, là où une part absolue dirait surtout qui est le plus nombreux.

### Deux détails qui décident de l'utilité

**Le contexte est passé en argument** (`compositionValue(counts, mults, ctx)`), jamais lu dans la
fonction : c'est le piège de réactivité documenté du projet, et il aurait figé le chiffre au premier
ennemi. Vérifié au navigateur — sur 11 ennemis, le ratio prend bien trois valeurs distinctes
(×1,61 · ×2,05 · ×1,68), ce qui montre au passage que **l'affinité de type se lit enfin**.

**Deux décimales, et un seuil de visibilité.** À une décimale, le conseil promettait « ×1,1 » quand
l'actuel affichait déjà ×1,1 : un conseil indistinguable ne conseille rien. Le ratio s'affiche
désormais au centième, et `bestNextStep` ne propose rien dont le gain passerait sous la résolution
d'affichage (`MIN_VISIBLE_GAIN`).

## La Frappe (US 38)

Le héros tapait tout seul à 12 dps : les premières secondes d'un run se **regardaient**. C'est
pourtant le seul moment du jeu où le joueur n'a ni armée, ni or, ni décision à prendre — et il
n'avait rien à faire non plus.

Désormais le héros ne frappe que si on le lui demande : **on clique sur l'ennemi**. Sans armée,
c'est le seul moyen d'avancer.

| | |
|---|---|
| Dégâts d'un clic nu | 8 |
| Progression | 6 niveaux, ×1,4 chacun (×7,5 au total) |
| Prix | 25 or, ×3,2 par niveau |
| Multiplicateurs | la Frappe suit ceux de l'armée (reliques, Arbre, Panthéon, succès) |

Sans ce dernier point, la Frappe serait morte après deux minutes et l'améliorer n'aurait aucun sens
passé la zone 1.

### Deux garde-fous, tous deux nés d'une mesure

**Le pilier idle tient parce que la Frappe est bornée par la vitesse d'un doigt.** À cinq clics par
seconde, une Frappe maximale rend **301 dps** — une armée de 100 paysans en fait déjà 400. Elle
amorce un run, elle ne peut pas le porter. Un test verrouille ce rapport : la première version, à
×1,7 sur 8 niveaux, atteignait **2 793 dps** et aurait transformé le jeu en clicker.

**Sans armée, le tick ne porte plus aucun coup.** `computeHit()` applique un plancher de 1 dégât,
utile pour qu'une armure épaisse ne bloque jamais un joueur qui a des troupes — mais appliqué à une
armée vide, il grignotait l'ennemi tout seul et rendait le clic facultatif. Le tick saute donc le
coup quand l'armée est à zéro… **sans sauter la suite** : c'est elle qui encaisse la mort de la
cible, y compris quand c'est le clic du joueur qui l'a tuée.

> Par défaut, le simulateur garde `heroDps` à la place des clics : un « joueur présent qui frappe de
> temps en temps ». Les bornes historiques du banc se lisent donc sans rythme. Les clics en rythme se
> mesurent à part, avec `--rythme` (voir la section suivante).

### Où elle vit (US 43)

La Frappe occupait une carte dans la Caserne, entre les troupes. Elle n'en est pas une : elle n'a
ni compte, ni palier de ×2, ni rôle. Elle vit désormais **en tête de « Améliorer »**, avec les
autres dépenses d'or, et la Caserne ne liste plus que ce qui se recrute.

Le rappel « clique sur l'ennemi » descend **sous la barre de vie**, et ne s'affiche que quand
l'armée ne fait rien. Il est là où il sert, à côté de la chose à cliquer, au moment où c'est le
seul moyen d'avancer.

> Mensonge d'affichage corrigé au passage : `averageHit` plancher à 1, donc sans armée l'écran
> annonçait « ton armée frappe à 1 dps ». Le combat, lui, était juste — il est gardé par
> `if (armeeDps > 0)`. C'est ce même `armeeDps` qui décide maintenant de l'affichage.

## La Frappe en rythme et le Tambour de guerre

La Frappe mourait à la zone 4 du premier run. Part des dégâts d'un clic par seconde, mesurée sur 20 graines :

| Moment | Part de la Frappe avant |
|---|---|
| premier run, zone 1 | 36 % |
| premier run, zones 2 et 3 | 4 à 6 % |
| premier run, zone 4 | 0,8 % |
| Croisade 3 | 0,0004 % |
| Croisade 10 | 0,000008 % |

Un anneau se referme sur l'ennemi à chaque battement (800 ms, le tick du combat). Le clic se juge à
l'horodatage du geste, pas au moment où le navigateur le livre : un ralenti ne vole pas un coup juste.

| | |
|---|---|
| Parfait | à 70 ms du battement au plus : ×3,75 et 2 points de cadence |
| En rythme | à 180 ms au plus : ×3 et 1 point |
| Raté | hors fenêtre, second clic du même battement, ou moins de 300 ms après le précédent |
| Force d'un clic | temps écoulé depuis le clic précédent / 650 ms, plafonnée à 1 |

Dégâts d'un clic en rythme : `(3 × Frappe + part × coup de l'armée) × 1,25 si parfait`. Un clic raté vaut
`Frappe × force`, soit exactement l'ancien clic s'il n'est pas martelé. Critique, armure, faille et bonus de
reliques s'appliquent ; l'élan d'un Présage, non.

| Cran | Ouvert par | Part du coup de l'armée | Effet à ce cran |
|---|---|---|---|
| aucun | | 5 % | |
| 1 Le Tambour | dès le départ | 8 % | la Frappe grandit avec l'armée |
| 2 Le Pas de l'armée | boss de la zone 3 | 12 % | tous les 4 coups de suite, l'armée charge à 30 % de sa force |
| 3 L'Onde de choc | boss de la zone 8 | 16 % | tous les 8 coups, une onde à 60 % qui ignore l'armure |
| 4 La Transe | boss de la zone 13 | 20 % | +10 points de critique pour toute l'armée |

Quand la charge et l'onde tombent sur le même battement, leurs dégâts s'affichent en un seul nombre.

Un cran demande 4 points. Un raté coûte autant de points que le cran atteint (1 au moins). Un silence laisse
deux battements, puis un point part à chaque battement. Le rattrapage d'un onglet endormi ne donne rien. Les crans
suivent le record de zone, déjà sauvegardé : aucun champ de sauvegarde ne s'ajoute.

### Le banc du rythme

`node scripts/simulate.mjs --rythme --seeds=200`. Même départ et même zone à vaincre pour les trois joueurs.
L'occasionnel joue 30 battements puis souffle 90, à 120 ms de gigue et un oubli sur dix. Le parfait ne
s'arrête jamais.

| | jamais de clic | occasionnel | parfait sans relâche |
|---|---|---|---|
| Croisade 1 | 689 s | 616 s (−10,5 %) | 519 s (−24,7 %) |
| Croisade 3 | 420 s | 404 s (−3,9 %) | 335 s (−20,3 %) |
| Croisade 10 | 363 s | 353 s (−2,9 %) | 304 s (−16,2 %) |
| Part des dégâts, Croisade 3 | 0 | 4,0 % | 23,9 % |

Deux bornes verrouillées dans `scripts/simulate.test.js` : le clic parfait et sans relâche fait gagner
**entre 10 et 30 %** de la durée d'un run, l'occasionnel moins de 60 % de ce gain ; et sans armée, même un
clic parfait à la Frappe maximale met au moins 5 fois plus de temps que l'armée en zone 4, 20 fois en zone 5.

**Pourquoi 650 ms de recharge.** À 600 ms, un double clic régulier toutes les 400 ms rapportait plus que
le rythme : un clic sur deux tombait juste, et l'autre ne coûtait presque rien.

**Limite connue, au tout début.** Un coup vaut toujours 1 dégât au moins. Sans armée et à la Frappe 0, marteler
12 fois par seconde fait donc 138 dégâts en 9,6 s contre 204 en tenant le rythme, hors critiques. L'écart est de
×1,5, et il faudrait environ 21 clics par seconde pour l'annuler. Il se creuse dès que la Frappe ou l'armée grandit.

**L'horloge du combat** ne passe plus par `setInterval`, dont la phase est indépendante du repère des
battements (après un import, par exemple). Chaque tick programme le suivant à la date du battement, pour que
le coup de l'armée tombe avec l'anneau.

## La Patine des reliques (US 40)

Le loot était un tri automatique : le plus gros pourcentage gagne, aucun arbitrage. Une relique
**équipée mûrit désormais à l'horloge murale** — +1,25 % de son effet par heure portée, plafonné à
**×1,5** en 40 h. Déséquiper remet à zéro.

C'est la **remise à zéro qui crée la décision**. Sans elle, la Patine ne serait qu'un compteur qui
monte ; avec elle, le drop d'une relique meilleure devient une vraie question — jeter 30 h de
maturation pour +15 % de base, est-ce que ça vaut le coup ? C'est un **coût d'opportunité**, la
seule chose qui transforme un inventaire en arbitrage.

| Palier | Seuil | Atteint en |
|---|---|---|
| · Neuve | ×1,00 | — |
| ◔ Cuivrée | ×1,10 | 8 h |
| ◑ Dorée | ×1,25 | 20 h |
| ◕ Auréolée | ×1,40 | 32 h |

**Ce n'est pas de la progression hors-ligne** — exclusion que le projet maintient. On ne gagne
aucune ressource en dormant : un objet qu'on a *choisi* de porter prend de la valeur. C'est le seul
mécanisme du jeu qui récompense le fait de fermer l'onglet.

> Art antérieur assumé : la file de compétences d'EVE Online, où l'engagement n'est pas « jouer
> plus » mais « avoir bien choisi avant de partir ».

**Plafond volontairement modeste.** Les effets de relique sont déjà bornés par nature (≤ 70 % de
dégâts par slot au niveau 5) ; un ×2 aurait doublé ces bornes et forcé à réétalonner tout le reste. La borne
combinée — plafond de nature × Patine — est désormais **inscrite dans le test** plutôt que laissée
implicite, pour que la documentation cesse d'être vraie par accident.

## Le banc des invariants (US 46)

Le projet avait pris une habitude : borner par le raisonnement, puis figer la borne dans un test
unitaire. **Trois fois de suite, la mesure de run a démoli ce que l'analyse validait** — la
non-dominance des voies et le plancher de boss (US 45), la lisibilité du conseil de composition
(US 31). Un test analytique ne voit pas qu'un bonus d'or achète de l'armée.

D'où ce banc : `node scripts/simulate.mjs --banc`. Il ne mesure qu'une chose, et c'est la seule qui
compte — **la vitesse de run relative à un joueur nu**.

| Ce qu'on mesure | sortie zone 5 | sortie zone 8 |
|---|---|---|
| reliques communes niv. 0, dégâts | ×1,33 | ×1,48 |
| reliques légendaires niv. 5, dégâts | ×2,37 | ×2,45 |
| référence niv. 5 | ×3,47 | ×3,69 |
| référence niv. 5 + Patine au plafond | ×4,80 | ×4,86 |
| meilleur mesuré niv. 5 + Patine | ×5,30 | ×6,06 |
| référence niv. 10 + Patine | ×6,61 | ×8,81 |
| meilleur mesuré niv. 10 + Patine | ×7,32 | ×9,72 |
| **référence niv. 15 + Patine** | **×7,78** | ×10,64 |
| **meilleur mesuré niv. 15 + Patine** | ×8,54 | **×13,86** |
| catalogue de succès complet (207) | ×1,94 | ×1,90 |

La **référence** porte la plus grosse base générique de chaque slot : c'est la mesure historique du
banc. Le **meilleur mesuré** cherche, slot par slot, la relique qui accélère le plus un vrai run.

### Ce que ça a appris

**La borne des reliques décrivait la mauvaise quantité.** « ≤ 70 % de dégâts par slot » est vrai,
et inutilisable : personne ne peut en déduire ce que vaut un stuff. Le nombre qui compte est
**×7,78 sur la durée d'un run** au niveau 15 pour le stuff de référence, verrouillé par un test qui
joue de vrais runs avec un plafond de ×8.

**La sortie zone 5 sature.** Un joueur nu y met 615 ticks pour 70 vagues, et une vague dure au moins un
tick : rien ne peut y dépasser ×8,79. Le plafond de ×8 ne distingue donc plus un stuff trop fort d'un
stuff énorme, et le meilleur stuff mesuré le dépassait déjà (×8,54) sans les reliques de niche. D'où
une seconde borne en sortie zone 8, à ×15 pour ×13,86 mesuré. La recherche s'arrête à un optimum
local : ce chiffre est un minorant.

**Au-delà du niveau 15, la borne se lit par profondeur.** Le plafond de forge n'a plus de limite, mais il
suit la zone la plus profonde. Le banc joue donc dix Croisades (8 graines), relève le niveau
réellement forgé sous chaque plafond, et le mesure en sortie zone 12, Patine au plafond. Un joueur nu
y met 144 fois le minimum d'un tick par vague : rien n'y sature.

| profondeur | plafond | niveau atteint | référence | meilleur mesuré |
|---|---|---|---|---|
| 9,0 | +10 | +7 | ×4,20 | ×5,72 |
| 14,4 | +15 | +15 | ×8,14 | ×16,73 |
| 17,8 | +20 | +20 | **×14,62** | **×36,11** |

Bornes verrouillées : ×16 pour la référence, ×40 pour le meilleur mesuré, et au moins ×1,5 d'un plafond
au suivant. Les PV montent de ×5 par zone, donc ×36 achète un peu plus de deux zones. Les bornes de
sortie zone 5 et 8 restent mesurées au plafond de la zone 11 : au niveau 20, elles ne lisent plus que
la saturation (×8,54 sur ×8,79 possibles, ×15,37 sur ×15,95).

**Les succès tiennent leur promesse.** ×1,94 pour le catalogue complet, contre le ×2,22 attendu du
×0,45 documenté en US 29. Cet invariant-là était juste.

**La Patine est INMESURABLE dans un run**, et c'est structurel : +1,25 %/heure contre des runs de
quelques minutes. La modéliser tick par tick est correct pour la fidélité, mais ne dira jamais
rien. Pour connaître son plafond il faut le forcer (`opts.patine`) — ce que fait le banc. C'est la
seule mécanique du jeu qui n'existe qu'**entre** les sessions, et le simulateur ne peut pas la voir
autrement.

> Piège rencontré en écrivant le banc : `patineMult` rejette les horodatages ≤ 0, par conception —
> une relique jamais portée n'a pas de patine. Antidater une relique avec un tick négatif renvoie
> donc silencieusement 1, et la première mesure a conclu que la Patine ne servait à rien.

## Ce que le simulateur ne voyait pas (US 45)

Deuxième équilibrage ciblé. La question posée était simple : **l'or a-t-il cessé d'être le goulot ?**
Avant d'y répondre il fallait combler les trous du modèle. Audit terme à terme de la formule d'or
du jeu contre celle du simulateur :

| Terme | Modélisé avant |
|---|---|
| `routeFx.goldMult` (×0,55 → ×1,8) | **non** |
| `bossFx.goldMult` (×0,5 si télégraphe raté) | **non** — et c'est un malus, donc la sim était optimiste |
| Patine sur l'effet des reliques (×1,5) | **non** |
| arbre, panthéon, succès, vœu, biome, actifs, **or des reliques** | oui |

Les trois sont désormais câblés, avec la vraie fonction du jeu et non une approximation. Le socle
de calibration n'a pas bougé d'une seconde (1er cycle 10 min 26 s) : ajouter de la modélisation
n'a rien perturbé.

### La réponse : non, l'or reste un goulot

On ne le lit pas dans une formule, on le mesure — si ajouter de l'or n'accélère plus, le mur est
ailleurs.

| ×or | durée (sortie zone 8) | gain | élasticité |
|---|---|---|---|
| ×1 | 2 h 19 min | — | — |
| ×1,8 | 1 h 33 min | 33 % | 0,42 |
| ×4 | 72 min | 48 % | 0,16 |
| ×8 | 51 min | 63 % | 0,09 |
| ×32 | 26 min | 82 % | 0,03 |

Fortement décroissant, mais **jamais nul**. Au maximum d'or de relique (≈ ×4), le run reste 48 %
plus rapide : l'arbitrage d'achat tient. L'inquiétude posée avant mesure était surévaluée.

### Un boss devenait invincible

Trouvé en modélisant les maluses de télégraphe. Le Voile non contré multipliait la puissance de
critique par **0**. Comme le jeu sature la chance de critique dès 91 points, **chaque coup est un
critique** — donc chaque coup faisait zéro. Mesuré à 165 points : **1 dégât par tick**.

L'invariant d'US 30 — « rater un contre ne fait jamais perdre » — était donc **faux**, et le test
censé le garder ne vérifiait que `dmgTakenMult`, que le Voile ne touche pas.

Trois corrections, dans cet ordre :

1. **Plancher à 1 sur la puissance de critique** — un critique ne peut jamais taper moins fort
   qu'un coup normal. Supprime le blocage, mais laisse 5,2 % des dégâts, sous le plancher annoncé.
2. **Le facteur de boss s'applique APRÈS la conversion du surplus** (`critMultFactor`), pas avant.
   Appliqué avant, le boss rabotait aussi la valeur du surplus — un double compte qui faisait
   dériver le ratio vers zéro à mesure que la chance montait. Appliqué après, **le ratio vaut
   exactement ce facteur, quelle que soit la chance** : la borne devient démontrable au lieu d'être
   calibrée à la main.
3. **Voile recalibré de 0 à 0,35**, puisque 0,35 × 0,65 (Fureur) = 22,8 % > 20 %.

Vérifié de 8 à 400 points de critique : **22,8 %** des dégâts dans le pire cas, stable. Le test
mesure désormais des **dégâts**, pas un facteur.

### Deux voies sur cinq étaient cassées

La mesure de run a démoli ce que l'analyse validait :

| Voie | avant (mesuré) | verdict |
|---|---|---|
| La route marchande | **-8 % de temps** et +108 % d'or | **strictement meilleure** — l'or supplémentaire achetait plus d'armée que les PV n'en coûtaient |
| Le sentier de traverse | **+47 % de temps** et -33 % d'or | **strictement pire** — l'armée mourait de faim, la « traverse » était plus lente |
| Les terres hantées | -1 % de temps, +5 % d'or, +1 relique | légèrement dominante |

Recalibré, et re-mesuré sur 8 graines à deux profondeurs :

| Voie | temps | or | ce qu'elle achète |
|---|---|---|---|
| La voie directe | — | — | ne pas parier |
| La route marchande | +4 % / +12 % | **+66 % / +70 %** | de l'or contre du temps |
| Le sentier de traverse | **-12 % / -16 %** | -33 % / -2 % | de la vitesse contre du butin |
| Les terres hantées | +14 % / +35 % | -13 % / -21 % | **+1 relique par boss**, contre tout le reste |
| La marche forcée | +53 % | -3 % | **×1,5 Gloire**, contre du temps |

La Gloire d'une Croisade est majorée de `0,5 × zones franchies en marche forcée / zones franchies`,
une zone comptant quand son boss tombe sur cette voie. La marche forcée n'est proposée qu'à une zone
sur deux et jamais en zone 1 : en jeu, le bonus reste sous ×1,25 environ. Les durées du tableau sont
mesurées voie tenue sur tout le run.

**`bossArmorPts` est un levier quasi mort**, et c'est structurel : l'armure plafonne à 80
(`combat.js`) et un critique l'ignore — or le jeu sature la chance de critique. Les terres hantées
paient donc en **or**, pas en armure. Le +25 reste pour les boss peu blindés.

### Ce que coûte un télégraphe raté, enfin chiffré

| contres réussis | durée (zone 5) | vs parfait |
|---|---|---|
| 100 % | 9 min 38 s | — |
| 75 % | 13 min 30 s | +40 % |
| 50 % | 15 min 37 s | +62 % |
| 0 % | 28 min 00 s | **+191 %** |

Tout rater triple le run. Ça ne bloque jamais — l'invariant, vérifié en run cette fois, pas en
ratio.

> Reste non modélisé : rien, sur l'or. Les dégâts de relique (+157 % max) sont maintenant couverts
> par le même chemin que l'or, la Patine comprise.

## Le plafond de critique, et ce qu'on en fait (US 44)

Premier équilibrage ciblé de la série. Le constat n'est pas ressenti, il est **compté** : la chance
de critique est plafonnée dur à 100 (`combat.js`), et le jeu en distribue bien davantage.

| Source | Points |
|---|---|
| Base | 8 |
| Arbre complet | 18 |
| Marée humaine (rôle paysan) | 25 |
| Potion de Rage | 40 |
| **Sous-total, sans une seule relique** | **91 / 100** |
| 3 reliques crit légendaires niv. 5 | +73,5 |
| … avec la Patine ×1,5 | **+110,3** |

Ces deux dernières lignes sont hors multiplicateur de reliques. Depuis l'ajout des paliers de forge,
l'Arbre, le Panthéon, les succès et le vœu majorent aussi les reliques de critique, comme le
simulateur l'a toujours supposé.

Un joueur milieu de partie est à **91 sur 100 sans porter de relique**. Au-delà, une branche
entière de l'Arbre, un actif sur quatre et trois reliques valaient **exactement zéro** — et rien à
l'écran ne le disait. Ce n'était pas une dérive de courbe : c'était du contenu mort.

### La conversion, et pourquoi ce taux-là

Le surplus passe en **puissance** de critique. Le taux n'est pas choisi au doigt mouillé : sous le
plafond, un point vaut `(critMult − 1)/100` des dégâts bruts par coup. On convertit **au même
taux**, donc franchir 100 n'est ni une perte ni une aubaine.

```
critOverflow(pts, mult) → { chance: min(pts, 100),
                            mult: mult + max(0, pts − 100) × (mult − 1)/100 }
```

**Conservateur par construction face à l'armure** : la vraie équivalence serait
`(critMult − armure passée)/100`, et l'armure passée est ≤ 1 puisqu'un critique l'ignore. Le
surplus rend donc toujours un peu moins que ce qu'il valait, jamais plus. Un test le verrouille
dans les deux sens.

### Ce que ça change, mesuré

| Étape | points | affiché | dégâts avant | après | gain |
|---|---|---|---|---|---|
| débutant | 8 | 8% ×8,00 | 1 560 | 1 560 | — |
| + armée complète | 33 | 33% ×8,00 | 3 310 | 3 310 | — |
| + Arbre complet | 51 | 51% ×8,00 | 4 570 | 4 570 | — |
| + Potion de Rage | 91 | 91% ×8,00 | 7 370 | 7 370 | — |
| + 3 reliques crit | 165 | 100% ×12,52 | 8 000 | 12 515 | **×1,56** |
| + Patine | 201 | 100% ×15,09 | 8 000 | 15 088 | **×1,89** |

**Sous 100 points, rien ne bouge** — donc aucun réétalonnage de la courbe d'early game. Au-dessus,
le simulateur mesure l'effet sur la profondeur : en Légende profonde, **+1 zone par cycle**
(13→14, 17→18, 20→21) et +11 % de points cumulés après quatre cycles. Un ×1,89 en dégâts n'achète
qu'une zone parce que les PV montent en exponentielle — c'est précisément la borne qu'on voulait.

**À l'écran** : la barre affiche `100% ×12,5 +65`. Le surplus est montré, pas escamoté — sinon le
joueur croit ses points perdus, ce qui était le vrai défaut.

> Ce que ça ne règle PAS, et qui reste à traiter pas à pas : le simulateur ne modélise toujours ni
> la Patine ni les voies. Les dégâts de relique (+157 % max) et l'or (+299 % max) restent bornés
> analytiquement, sans mesure de run.

## La Route — le carrefour d'entrée de zone (US 41)

Battre un boss ouvrait une transition purement décorative : deux secondes de fondu, et la zone
suivante s'enchaînait à l'identique. C'était le seul moment où le joueur regardait l'écran sans
rien décider. **Le carrefour occupe cette pause** — trois voies, un choix, la zone change.

| Voie | Effet | Le pari |
|---|---|---|
| 🛣️ La voie directe | rien | ne pas parier |
| 💰 La route marchande | ×1,8 or, ×1,35 PV | payer en temps ce qu'on gagne en or |
| 🏃 Le sentier de traverse | ×0,5 vagues, ×0,55 or | traverser vite, encaisser moins |
| 👻 Les terres hantées | +25 pts d'armure au boss, +1 relique | un mur contre du butin |
| 🩸 La marche forcée | ×1,6 PV, ×1,5 Gloire | souffrir maintenant, prestiger mieux |
| 🏔️ Le col étroit | 350 soldats, sable ×0,5, relique légendaire | serrer la règle contre du butin, à partir de la zone 11 (§ Règles de tour) |

**Trois voies tirées sur cinq, la directe toujours offerte.** Le tirage est déterministe par zone —
même profondeur, même carrefour — pour qu'un joueur puisse planifier plutôt que relancer. Et la
voie directe reste systématiquement sur la table : *refuser le pari doit toujours être possible*,
sinon ce n'est plus un choix, c'est un impôt.

**Aucune voie n'est strictement meilleure**, et c'est verrouillé par test : chacune gagne sur un axe
et perd sur un autre. La marchande enrichit mais durcit ; le sentier accélère mais appauvrit. Un
menu où une ligne domine n'est pas un menu.

### Trois décisions de portée

- **La voie s'applique par-dessus le biome, jamais à la place du barème.** Elle multiplie les mêmes
  facteurs qu'une règle de biome (`hpMult`, `goldMult`, `waveMult`), donc rien ne peut dériver hors
  des ordres de grandeur déjà mesurés — et le simulateur reste valide sans la modéliser.
- **Un pari se prend en jouant.** Le rattrapage hors ligne franchit les zones sans carrefour et
  remet la voie à `directe` : on ne veut pas qu'une marche forcée choisie hier plombe huit heures
  de sommeil.
- **Ne pas choisir n'immobilise pas.** La transition se lève seule au bout de 12 s sur la voie
  directe, une barre montre le temps qui reste et une annonce dit la route prise ; choisir la
  referme immédiatement. Le joueur qui ne regarde pas ne perd que le pari. Six secondes ne
  laissaient pas le temps de lire trois voies.

> Régression de cascade attrapée au navigateur : `.zone-transition` portait `pointer-events: none`
> — légitime pour un fondu décoratif, fatal dès qu'il porte des boutons. Et sur mobile, le
> `flex: 1 1 190px` du socle s'applique à la **hauteur** une fois la liste passée en colonne :
> trois boutons de 190 px qui grandissent encore, le troisième sous le pli. Sonde
> [`scripts/verif/route.mjs`](../scripts/verif/route.mjs), 17 contrôles.

## Le Conseil du retour (US 37)

L'idéation désignait « rythme et retour » comme l'axe le plus vide du jeu : revenir, c'était
regarder un nombre plus grand. Et le levier classique du genre — plus de bonus hors-ligne — ne crée
aucune raison de revenir **maintenant plutôt que demain**.

**Ce n'est pas de la progression hors-ligne.** Le projet l'exclut délibérément, et on ne la
réintroduit pas : on ne gagne rien en dormant. Ce qui attend au retour, ce sont des **arbitrages** —
des situations rencontrées pendant l'absence, dont il faut décider.

| Carte | Option A | Option B | Échange |
|---|---|---|---|
| ⛓️ Un prisonnier | 🪙 Rançon | ⚔ Exécution | or ↔ Gloire |
| ⛪ Une chapelle en ruine | 💎 Fouiller | 🪙 Récupérer la ferraille | relique ↔ or |
| 🏃 Un déserteur | ⚔ Faire un exemple | 🌾 Le renvoyer au rang | Gloire ↔ troupes |

Une carte par tranche de 1 h 30 d'absence, **trois au maximum** — au-delà c'est une corvée
administrative, pas une pause. Elles **expirent en 24 h** : c'est ce qui crée la raison de revenir
aujourd'hui, sans jamais détruire quoi que ce soit d'acquis.

### Trois règles qui font la différence entre un conseil et un distributeur

**Chaque carte échange deux monnaies différentes**, et un test l'impose. Si les deux options
donnaient la même chose, il n'y aurait pas de choix — seulement un montant. Laquelle vaut le plus
dépend de la situation : on veut de l'or quand on pousse, de la Gloire quand on part en Croisade.

**On peut partir sans trancher.** Les cartes attendent. Forcer un choix ferait du retour une corvée,
et une carte n'interrompt jamais le combat.

**Les montants suivent la progression** — ils se calculent depuis l'or moyen d'un ennemi ordinaire de
la zone courante, boss en face ou non. Une carte qui offrirait 50 or en zone 12 serait une insulte.

> Calibrage corrigé après mesure : la première version donnait **60 vagues de revenu**, soit cinq
> zones entières en profondeur — la fortune du joueur multipliée par plusieurs milliers. Ramené à 15
> et 30 vagues, avec un test qui borne le rapport.

## Pierres de Vœu (US 34)

Mesuré : l'Arbre **classe** ses branches au lieu d'offrir un choix (Guerre ×0,67 · Fortune ×0,71 ·
Reliques ×0,77 · Croisade ×0,81 sur 5 cycles). Et c'est **structurel** : tous les nœuds parlent la
même monnaie — un multiplicateur — donc ils se classeront toujours. Aucun rééquilibrage ne corrige
ça ; seuls des effets **non commensurables** le peuvent.

Un Vœu ne donne pas un pourcentage : il change une règle et impose un renoncement. Un seul à la
fois, choisi au départ d'une Croisade, débloqué en possédant l'apex de **sa** branche.

| Vœu | Branche | Renoncement | Contrepartie | Gagne sur |
|---|---|---|---|---|
| 🕊️ Pauvreté | 🪙 Fortune | or ÷5 | 2 reliques par boss, +2 crans de rareté | le butin |
| 🤫 Silence | ⚔ Guerre | plus d'actifs, plus d'annonces de boss | leurs effets permanents à 20 % (Percée : 20 % d'armure ignorée ; Châtiment acquis : +3,2 % de dégâts) | le jeu passif |
| ⛓️ Fer | 💎 Reliques | un seul emplacement | son effet ×2,5, trouvailles +1 cran | la concentration |

Prime commune **×1,5 de Gloire** : sans elle, ne rien prendre serait toujours le choix sûr et le
système ne serait qu'une option décorative.

### Mesuré, et deux fois corrigé

Budget de 120 min par run, 14 graines, arbre = la branche qui débloque le Vœu :

| Vœu | cycle vs sa branche | Gloire | reliques non-communes |
|---|---|---|---|
| 🕊️ Pauvreté | ×1,03 | +50 % | 3,9 (vs 2,3) |
| 🤫 Silence | **×1,28** | +50 % | 2,3 (=) |
| ⛓️ Fer | ×1,14 | +50 % | 4,0 (vs 3,9) |

Aucun n'est strictement meilleur qu'un autre — chacun paie quelque part. Deux corrections que la
mesure a imposées :

- **Le Vœu de Fer était strictement supérieur** à ×4 : plus rapide, plus riche, mieux loti. Ramené
  à ×2,5, il coûte enfin (×1,14) et gagne ailleurs — la qualité du butin.
- **Le Vœu du Nombre a été abandonné.** Interdire un tier de troupe n'est pas un renoncement, c'est
  un **plafond dur sur la profondeur** : la zone 13 devenait inatteignable, y compris avec plafonds
  de rôle doublés *et* recrutement à moitié prix. Le dps dépend du meilleur tier disponible et le
  contenu croît exponentiellement.

### Pourquoi la branche Croisade n'a pas de Vœu

Un second candidat y a été essayé — le **Vœu d'Errance** (biome tiré au sort, +80 % de Gloire). Avec
le tirage **modélisé dans le simulateur**, tomber sur les Terres Maudites (×5 PV) rendait le run
infaisable. Sans cette modélisation il paraissait gratuit : on aurait mesuré son bonus sans son coût.

Un renoncement ne doit pas pouvoir rendre une partie injouable. La question reste ouverte, et un
test verrouille l'état actuel pour que la combler soit une décision et non une dérive.

## Règles de tour

Au troisième tour (zones 11 à 15), 400 soldats combattent, les plus forts d'abord ; les autres
attendent au camp et le joueur choisit qui s'y repose, d'un toucher. Les effectifs possédés gardent
les prix, les paliers, les compagnonnages et les succès ; les effectifs au combat portent les dégâts,
les rôles, les techniques et les rangs de l'armée. Sous un Serment, la règle dort. Le boss de la zone
15 paie le Trésor du tour (une relique légendaire sûre, le Ban de guerre) et l'armée revient entière.
Règles dans `src/lib/regles.js`.

Fronts par Croisade au banc (1 000 graines, joueur qui ne choisit pas son camp), avant puis après :

| | C1 | C2 | C3 | C4 | C5 | C6 | C7 | C8 | C9 | C10 |
|---|---|---|---|---|---|---|---|---|---|---|
| avant | 7,09 | 8,93 | 12,27 | 12,90 | 13,31 | 14,48 | 17,10 | 17,49 | 17,71 | 17,88 |
| après | 7,09 | 8,91 | 12,18 | 12,80 | 13,06 | 13,99 | 17,21 | 17,52 | 17,82 | 17,91 |

La borne des compagnonnages se mesure à zones égales : le temps mis, avec et sans liens, pour vaincre
la zone la plus profonde que les deux parties de même graine atteignent dans la Croisade. La durée
totale du run comptait contre le lien les zones qu'il permettait de gagner en plus. Le seuil reste à
1,05. Pire Croisade, avant puis après la règle :

| graines | durée totale, avant | après | à zones égales, avant | après |
|---|---|---|---|---|
| verrouillées (200) | 1,045 | 1,046 | 0,954 | 0,935 |
| `SEED_SET=1` | 1,014 | 1,069 | 0,963 | 0,934 |
| `SEED_SET=2` | 1,036 | 1,104 | 0,970 | 0,935 |
| 1 000 graines | 1,035 ± 0,006 | 1,067 ± 0,008 | 0,965 ± 0,003 | 0,935 ± 0,002 |

La borne de la forge n'est pas acquise : sur 1 000 graines l'écart de front vaut 0,982 ± 0,035 pour
une borne à 1, les 200 graines verrouillées passent (0,980) et `SEED_SET=1` échoue à la Croisade 6
(13,005 à 14,075).

### Le sablier, et le cycle

Les règles se suivent par tour et recommencent tous les trois tours :

| Tour | Zones | Règle |
|---|---|---|
| III | 11 à 15 | 400 soldats au combat |
| IV | 16 à 20 | le sablier : 12 s par ennemi, 60 s par boss |
| V | 21 à 25 | les deux, avec 1 200 soldats au combat |
| VI et suivants | 26 et au-delà | le même cycle, la limite montant de 400 par tour |

Verre vidé, l'ennemi reprend toute sa vie et le verre double : 12, 24, 48 s. Le sable coûte du temps,
pas le mur : l'or des victimes continue de tomber et personne ne reste bloqué. Il ne coule que pendant
un combat regardé ; en rattrapage, dans un onglet caché, pendant une transition, une Croisade, une
manche du Pas de tir ou sous une fenêtre, il attend. Le banc le fait couler à chaque battement, c'est
la borne haute. Le verre n'est pas sauvegardé : recharger en rend un neuf et garde les blessures.

Banc sur 1 000 graines, à l'arrivée de l'armée comptée puis avec le sablier (`sampleCampaign` de
`scripts/sample.mjs`, `SEEDS=1000`, 10 Croisades) :

| | C1 | C2 | C3 | C4 | C5 | C6 | C7 | C8 | C9 | C10 |
|---|---|---|---|---|---|---|---|---|---|---|
| front, sans sablier | 7,09 | 8,91 | 12,18 | 12,80 | 13,06 | 13,99 | 17,21 | 17,52 | 17,82 | 17,91 |
| front, avec | 7,09 | 8,91 | 12,18 | 12,80 | 13,06 | 13,98 | 16,99 | 17,21 | 17,38 | 17,52 |

La marge de la forge reste mince : son pire écart de front passe de 0,982 à 0,994 ± 0,023 sur 1 000
graines, pour une borne à 1. Les graines verrouillées passent (`node --test scripts/simulate.test.js`),
`SEED_SET=1` échoue à la Croisade 6 (13,005 à 14,055, déjà le cas avant) et `SEED_SET=2` à la
Croisade 10 (16,51 à 17,545). Les compagnonnages à zones égales restent à 0,935.

Deux mesures sans borne. En Légende (`node scripts/simulate.mjs 7 5 --legende --seeds=6`), les
profondeurs par cycle passent de 20 · 23 · 27 · 33 · 40 · 50 · 60 sans règle à
19 · 22 · 27 · 32 · 40 · 49 · 60 avec les trois. Sous le Vœu de Silence, Arbre complet et départ en
zone 16 (8 graines, `runUntilZoneCleared` avec `depart: 16`), les zones 16 et 17 prennent deux fois
plus de battements qu'avant le sablier (1 433 à 2 903, 39,5 retournements), sans run bloqué.

### Le col étroit

À partir du tour III, sauf sous un Serment ou au Néant, le col prend au carrefour la place d'un des
deux paris : limite ×0,875 (350 soldats au tour III), sable ×0,5 (6 s et 30 s), et le boss lâche une
relique légendaire. Devant un boss qui paie le Trésor (zones 15, 20, 25...), le col n'est pas proposé :
sa légendaire serait déjà acquise, et le second pari habituel revient. Comme les quatre autres paris,
il n'est borné que par la voie directe. Pris à chaque carrefour qui le propose (la voie directe
ailleurs), sur les 200 graines verrouillées :

| Voie prise partout | front C4 | front C10 | forge, pire écart | liens, pire rapport |
|---|---|---|---|---|
| directe | 12,78 | 17,48 | 0,975 | 0,935 |
| col étroit | 12,45 | 17,36 | 0,960 | 0,935 |
| marchande | 12,27 | 17,23 | 3,040 | 0,947 |
| sentier | 12,89 | 17,88 | 0,875 | 0,926 |
| hantée | 12,82 | 17,62 | 1,135 | 0,952 |
| marche forcée | 12,78 | 17,34 | 1,385 | 0,979 |

Ces chiffres se refont avec `sampleCampaign({ cycles: 10, voie })`, avec et sans `forge: false`, et
`sampleCampaign({ cycles: 7, voie, compagnonnages: false })`. Le tableau est une mesure manuelle : la
suite ne verrouille que le front du col sous la voie directe des Croisades 3 à 7. `--voies` ne mesure
le col que si la zone de sortie porte une règle (`--zone=20`).

## Les Présages — élans et envolée

Le Visiteur ne paie plus seulement : il peut lancer un moment. Six passants, tirage en poids
oie 35, corbeau 20, coq 15, aigle 12, héron 10, colombe 8.

| Passant | Ce qu'il donne |
|---|---|
| 🐓 coq | Jour de marché : or des victimes ×5 pendant 24 s |
| 🦅 aigle | Ban de guerre : armée ×4 pendant 16 s |
| 🕊️ colombe | jusqu'à cinq captures de suite, `15 s de revenu × rang`, 7 s puis 0,6 s de moins à chaque rang |

L'élan se compte en battements et se sauvegarde. Il se multiplie avec les compétences (Cri ×8,
Ferveur ×15), ne touche ni la Frappe (invariant « elle amorce un run, elle ne peut pas le porter »)
ni les paiements de l'oie et des colombes. Une partie neuve reçoit son premier passant, l'aigle,
à 90 s.

Mesuré au banc (`--banc --seeds=8`, joueur qui attrape tout : un plafond) :

| | sans visiteur | anciens | avec Présages |
|---|---|---|---|
| premier run, sortie zone 3 | 185 s | 185 s | 152 s |
| premier run, sortie zone 5 | 399 s | 381 s | 357 s |
| Croisade 1 | 961 s | 941 s | 872 s |
| Croisade 6 | 604 s | 603 s | 583 s |
| marche zone 2 → 3 | ×3,01 | ×3,01 | ×2,16 |

Les élans pèsent 1,5 % des dégâts d'un run en moyenne (13 % au pire) et 2,4 % de l'or (38 % au
pire, un run court). `scripts/simulate.test.js` borne les moyennes à 20 %, le raccourcissement d'une
Croisade à 15 %, et exige que le premier run garde ses dents de scie.

### L'oiseau gardé sur la bannière

Un Sceau apprend un oiseau (Pèlerin : aigle, Mains nues : corbeau, Solde : coq). La bannière le garde
au lieu de lancer son effet, et le joueur le relâche quand il veut. Aucune durée ni puissance ne
change : seul l'instant est choisi.

Mesuré sur 200 graines (`node scripts/simulate.mjs --banniere --seeds=200`), joueur qui attrape tout
et porte les trois Sceaux en or. « Premier boss » relâche au premier boss qui suit la capture,
« pour le mur » au premier boss dont le combat dépasse la durée de l'élan. Face à ce boss, l'aigle
attend le Cri de Guerre s'il revient à temps, le coq part quand la fin du combat tient dans son élan,
le corbeau dès qu'une compétence recharge. Les rapports sont pris contre la même partie sans
visiteur.

| Arbre vide au départ | visiteurs seuls | premier boss | pour le mur | front (sans, visiteurs, premier, mur) |
|---|---|---|---|---|
| Croisade 1 | ×0,986 | ×0,981 | ×0,981 | 7,1 · 7,2 · 7,2 · 7,2 |
| Croisade 2 | ×1,004 | ×0,999 | ×0,999 | 9,0 · 9,4 · 9,3 · 9,3 |
| Croisade 3 | ×0,984 | ×0,977 | ×0,978 | 12,3 · 12,4 · 12,3 · 12,3 |
| Croisade 4 | ×1,005 | ×1,002 | ×1,003 | 12,8 · 12,9 · 12,9 · 12,9 |
| Croisade 5 | ×1,007 | ×1,007 | ×1,007 | 13,3 · 13,3 · 13,3 · 13,3 |
| Croisade 6 | ×0,988 | ×0,990 | ×0,990 | 14,5 · 14,8 · 14,7 · 14,7 |

| Arbre complet, jusqu'à la zone 17 | sans visiteur | visiteurs seuls | premier boss | pour le mur |
|---|---|---|---|---|
| butin de la veille de l'Arbre fini | 4,89 min | ×0,982 | ×0,988 | ×0,992 |
| butin de la dixième Croisade | 4,50 min | ×0,984 | ×0,990 | ×0,993 |

La borne des 15 % tient partout, avec de la marge : la bannière ne raccourcit pas plus une Croisade
que les élans lancés à la capture. `scripts/simulate.test.js` la verrouille. La mesure à l'Arbre
complet est courte (moins de cinq minutes), donc chaque oiseau n'y est perché qu'environ une fois par
partie ou moins.

Le Sceau règle la durée de garde et le spectacle, jamais la puissance de l'effet. En bois, l'oiseau
non relâché part à la chute du boss suivant, un boss déjà engagé comptant comme le suivant ; en
argent et en or il reste jusqu'à la fin de la Croisade. En or il part avec une gerbe de plumes et une
charge, plus une gerbe par étoile.

## Le Pas de tir

Règles dans `src/lib/tir.js`. Une manche dure 12 s, après 1,5 s de décompte.

| Touche | Points |
|---|---|
| bord | 10 |
| anneau | 25 |
| centre | 50 |
| cible dorée, où que ce soit | 150 |

Trois touches de suite doublent les points, six les triplent, une flèche perdue remet la série à zéro.

`multiplicateur = 1,2 + 0,8 × min(1, score / 2000)`, tronqué au dixième. Étoiles à ×1,2, ×1,5 et ×1,8.
Un score nul ne donne rien et ne lance pas la recharge.

- **Volée** : 30 s, comptées en battements. Elle multiplie les coups de l'armée et le Châtiment, jamais
  la Frappe. Elle ne s'use pas pendant que l'écran de tir est ouvert ni quand le jeu est fermé.
- **Recharge** : 120 s dès le score affiché. Elle avance aussi jeu fermé.
- **Ouverture** : boss de la zone 2, lu sur le record de zone, donc acquise pour toujours.

Mesuré au banc (`node scripts/simulate.mjs --tir --seeds=200`), une manche à chaque recharge :

| | ne joue jamais | score moyen (×1,6) | score plein (×2) |
|---|---|---|---|
| premier run, sortie zone 5 | 402 s | 373 s | 347 s |
| premier run, sortie zone 6 | 460 s | 427 s | 393 s |
| Croisade 3 | 721 s, zone 12,3 | 703 s, zone 12,5 | 687 s, zone 12,7 |
| Croisade 6 | 612 s, zone 14,9 | 618 s, zone 15,8 | 621 s, zone 16,5 |
| dégâts dus au tir, premier run | 0 % | 11,1 % | 17,2 % |

Le banc arrête une Croisade après 300 s sans avancer : plus tard dans la partie, le gain se lit donc
en zones plutôt qu'en secondes. `scripts/simulate.test.js` borne ces effets, y compris le cumul d'un tireur parfait
qui attrape aussi chaque passant (sortie de la zone 5 en 240 s au moins).

## Serments de Croisade

Réponse au mur de fin de partie, sans le déplacer : une contrainte ramène le joueur là où le jeu va
vite, avec une cible et un trophée durable. Règles dans `src/lib/serments.js`.

| Serment | Règle | Bois | Argent | Or |
|---|---|---|---|---|
| Pèlerin | l'Arbre ne donne plus aucun bonus, ses déblocages restent | 13 | 14 | 15 |
| Mains nues | les reliques n'ont plus d'effet, les boss en lâchent toujours | 15 | 16 | 17 |
| Solde | recrues × 1 000 000, améliorations au prix normal | 10 | 15 | 17 |

- **Niveau** = nombre de cibles inférieures ou égales au record sous ce Serment.
- **Étoiles** = `min(3, record − cible d'or)`, une par zone au-delà.
- **Cible jurée** = première cible au-dessus du record, puis `record + 1`. Elle est figée au départ.
- **Ouverture** : Arbre complet. L'annonce apparaît dès la moitié de l'Arbre, ou avec un Sceau.
- Le Pèlerin éteint aussi le bonus de Gloire de l'Arbre. Il garde troupes, Châtiment, recrutement
  automatique et places d'inventaire : retirer un tier de troupe rend la zone 13 inatteignable
  (voir § Pierres de Vœu).

### Un Serment n'est pas un Vœu

| | Vœu | Serment |
|---|---|---|
| Ouvert par | la clé d'une branche | l'Arbre complet |
| Pendant la partie | renoncement et contrepartie | contrainte seule |
| Cible, record | non | oui |
| Récompense | Gloire × 1,5 | un Sceau visible qui apprend un oiseau à la bannière, sans aucun bonus permanent |

**L'un ou l'autre, jamais les deux.** Cumulés, le Vœu de Fer allégerait ou aggraverait un Serment
sans que le banc l'ait mesuré, et le joueur aurait deux règles à retenir. Pour la même raison, un
Serment part toujours de la zone 1 dans les Terres de Croisade : c'est ce que mesure le banc, et un
record se compare alors toujours au même parcours.

### Mesuré

`node scripts/simulate.mjs --serments --seeds=8`, minutes jusqu'à la zone vaincue, sans Échos.
« Arbre fini » : la première Croisade après le dernier nœud. « 10ᵉ » : avec le butin de la dixième.

| Serment | Zone | Arbre fini | Moyenne | Sans Serment | Rapport | Moyenne, 10ᵉ |
|---|---|---|---|---|---|---|
| Pèlerin | 13 | 3,0 à 4,0 | 3,5 | 2,3 | ×1,5 | 3,1 |
| Pèlerin | 14 | 4,6 à 7,4 | 5,4 | 2,6 | ×2,1 | 4,0 |
| Pèlerin | 15 | 8,5 à 19,6 | 14,0 | 2,9 | ×4,8 | 9,4 |
| Mains nues | 15 | 4,5 à 4,6 | 4,5 | 2,9 | ×1,6 | 4,5 |
| Mains nues | 16 | 6,6 à 6,7 | 6,7 | 3,2 | ×2,1 | 6,7 |
| Mains nues | 17 | 17,7 à 18,0 | 18,0 | 4,4 | ×4,1 | 18,0 |
| Solde | 10 | 2,0 à 3,0 | 2,5 | 1,9 | ×1,4 | 2,0 |
| Solde | 15 | 4,2 à 7,0 | 5,7 | 2,9 | ×2,0 | 3,6 |
| Solde | 17 | 9,0 à 22,1 | 14,6 | 4,4 | ×3,4 | 9,5 |

Sur 200 graines, la Solde zone 17 a une médiane de 15,5 à 15,9 min selon le jeu, et 83 à 90 % des parties
y arrivent : voir § Les Merveilles de l'Arbre.

Une Croisade ordinaire à ce stade dure 9 à 13,6 min et bute en zone 17 ou 18. Le bois et l'argent
tiennent dans une partie plus courte, l'or demande une partie de même ordre ou un peu plus longue.
Les cinq types de troupes sont recrutés sous chaque Serment. Bornes verrouillées dans
`scripts/simulate.test.js`. Le banc ne compte ni les transitions de zone ni les réapparitions :
la durée jouée est plus longue, avec ou sans Serment.

- **Prix des recrues** : de ×10 à ×10 000, presque aucun effet, car l'or croît plus vite que le prix.
  À partir de ×10 000 000, la durée varie trop d'une graine à l'autre. D'où ×1 000 000.
- **Mains nues** ne dépend pas du butin : son or se rapproche par les Échos, le Panthéon et les succès.

### Le cercle

Facile : retour en zone 1, tout tombe vite. De plus en plus dur : la contrainte pèse jusqu'à la
cible. Déblocage : le Sceau se plante sur l'armée. Puis la Croisade suivante rend tout ce qui
dormait, et l'armée avance de nouveau sans effort. Le Sceau ne porte aucun bonus permanent : l'élan
vient de la contrainte levée. Il apprend seulement à la bannière à garder un oiseau, dont le joueur
choisit le moment (§ L'oiseau gardé sur la bannière). La cible suivante est plus loin, et le cercle
recommence.

### Écarté

- **Récompense en dégâts ou en or** : elle déplacerait le mur au lieu d'y répondre.
- **Automatisation** : lancer seul les compétences supprimerait la décision face aux annonces de
  boss (US 30), et le recrutement automatique existe déjà dans l'Arbre.
- **Troupe interdite** : plafond dur, déjà mesuré deux fois.
- **Sceaux effacés par la Légende** : ils sont la couche qui reste. L'Arbre, lui, est vidé : il faut
  le refaire avant de jurer à nouveau.

## Boss télégraphiés (US 30)

Deux constats mesurés, une seule mécanique. Les boss ne différaient d'un mob que par PV, armure et
type — rien ne s'y passait. Et la politique optimale des actifs était « lancer dès que prêt », donc
un automatisme et non une décision.

À trois paliers de PV (75 / 50 / 25 %), le boss **annonce** une action pendant une fenêtre.
Chaque annonce a **exactement un actif qui la contre** — bijection verrouillée par test, sans quoi
un actif resterait sans emploi et un autre servirait deux fois.

| Annonce | Contre | Si raté (jusqu'à la mort du boss) |
|---|---|---|
| 🛡️ Carapace | 🗡️ Percée | +35 points d'armure |
| 🔥 Fureur | 📯 Cri de Guerre | encaisse 35 % de dégâts en moins |
| 🌫️ Voile | 🧪 Potion de Rage | les critiques ne passent plus |
| 💰 Rapine | 💰 Ferveur | moitié moins d'or |

Contré : **faille ouverte**, ×1,6 dégâts pendant 6 ticks. Sans récompense, contrer ne serait
qu'« éviter d'être puni ».

**Invariant non négociable, verrouillé par test** : tout rater ralentit fort mais ne bloque jamais.
Le pilier « on ne peut pas perdre » reste intact — c'est ce qui autorise cette tactique dans un idle.

**Le boss n'annonce jamais ce qu'on ne peut pas contrer.** Trouvé au navigateur : en zone 3 il
annonçait Rapine, dont le contre (Ferveur) n'ouvre qu'en zone 4 — une punition sans parade. Les
annonces sont désormais filtrées sur les actifs débloqués, ce qui fait grandir la scène au rythme du
joueur : une annonce en zone 1, trois à partir de la zone 4. Le choix reste **déterministe** par
zone : on apprend un boss, on ne subit pas un tirage.

**Fenêtre de réaction : 6 ticks (4,8 s).** Elle valait 3,2 s au départ ; un pilote automatisé la
ratait une fois sur deux à cause de ses seuls temps d'aller-retour. Si une machine la rate, un enfant
de 5 ans la rate. Une annonce doit être une invitation, pas un test de réflexes.

> Coût assumé sur la vision : `SPEC.md` pilier 2 dit « pas de tactique ». Ce pilier est déjà révisé
> de fait depuis les US 22 et 24 — « la tactique est facultative mais récompensée ». Le boss
> télégraphié y reste tant que rater coûte du temps et du butin, jamais la partie.

## Reliques

### Pool initial (V2)

Cadrage initial. Le catalogue livré compte 24 sortes (`src/lib/reliques.js`), aux effets de dégâts, d'or, de
critique et de durée du Cri.

| Nom                     | Rareté    | Effet                              | Slot     |
|-------------------------|-----------|------------------------------------|----------|
| Épée du Bûcheron        | Commun    | +5% dégâts                         | Arme     |
| Lame du Capitaine       | Commun    | +12% dégâts                        | Arme     |
| Épée Sainte             | Rare      | +25% dégâts                        | Arme     |
| Excalibur Mineur        | Légendaire| +60% dégâts                        | Arme     |
| Cuir Renforcé           | Commun    | +5% Or                             | Armure   |
| Cotte d'Étoile          | Rare      | +20% Or                            | Armure   |
| Plastron Royal          | Légendaire| +50% Or                            | Armure   |
| Bannière Brûlante       | Commun    | +5% vitesse d'attaque              | Bannière |
| Étendard de Bataille    | Rare      | +15% vitesse d'attaque             | Bannière |
| Bannière de Croisade    | Légendaire| +35% vitesse d'attaque             | Bannière |
| Amulette de Vie         | Commun    | +10% PV armée                      | Amulette |
| Amulette du Roi         | Légendaire| −20% cooldowns actifs              | Amulette |

### Reliques de niche

| Relique | Slot | Effet (commun) | Où elle sert |
|---|---|---|---|
| ⚔️ Épée Pourfendeuse | Arme | +15 % dégâts contre les démons | deux zones sur cinq du biome de départ et de l'Écarlate, une dans les Maudites |
| 🔨 Masse du Briseur | Arme | +15 % dégâts contre les constructs | aucune zone du biome de départ ; une sur cinq ailleurs, trois au Néant |
| 👑 Heaume du Tueur de Rois | Armure | +10 % dégâts contre les boss | environ 47 % des PV d'une zone |
| 🏮 Lanterne du Veilleur | Amulette | +12 % dégâts contre les ombres | quatre zones sur cinq du biome des Ombres |
| 📯 Cor du Héraut | Bannière | +14 % de durée du Cri de guerre, plafonné à ×2 | partout, sauf sous le Vœu de Silence |

Le Cor légendaire atteint son plafond de ×2 dès le niveau 2, et plus tôt avec les multiplicateurs de
reliques : les niveaux suivants se paient sans effet.

Le bonus s'ajoute à la somme des dégâts de reliques quand la cible correspond : frappe de l'armée,
frappe à la main et dps affiché. Mesuré sur six zones, 8 graines, une seule relique portée :

- légendaire niveau 5 : les génériques restent devant partout, sauf la Lanterne au biome des Ombres
  (×1,59 contre ×1,45) ;
- rare niveau 2 : le **Heaume du Tueur de Rois** bat les armures génériques au biome de départ (×1,36
  contre ×1,12) et en Écarlate, et le **Cor du Héraut** égale ou bat les bannières au biome de départ
  et dans les Maudites. Les boss sont partout : la niche du Heaume n'en est pas vraiment une.

**Dilution.** Le catalogue compte 24 sortes, six par emplacement. À chances égales, passer de 16 à 24
sortes retarde la mythique d'environ deux Croisades. Chaque relique portée attire donc 2,5 % des butins
vers sa propre sorte (`WORN_DROP_SHARE`) : avec quatre reliques portées, une sorte portée tombe une fois
sur 16 (6,25 %) et chacune des vingt autres 3,75 % du temps. Sans relique portée, les 24 sortes ont la
même chance. Le levier lit le premier tirage du butin, sans en ajouter.

Sa portée :

- seules comptent les reliques d'un emplacement ouvert : sous le Vœu de Fer, les trois emplacements
  fermés n'attirent rien ;
- sous un Serment qui éteint les reliques, elles comptent quand même, puisqu'elles restent portées ;
- tous les butins le suivent : boss (Trésor du tour compris), héron et Conseil.

Joueur prudent, 1 000 graines. Part qui porte au moins une mythique, en % :

| Catalogue | C3 | C4 | C5 | C6 | C7 | C8 | C9 | C10 |
|---|---|---|---|---|---|---|---|---|
| 16 sortes | 0,0 | 1,1 | 6,0 | 20,0 | 43,3 | 63,7 | 78,9 | 86,9 |
| 24 sortes sans levier | 0,0 | 0,0 | 1,3 | 4,6 | 13,2 | 29,4 | 45,6 | 63,2 |
| 24 sortes, levier à 2,5 % | 0,2 | 0,9 | 6,8 | 20,2 | 42,2 | 64,1 | 77,0 | 85,1 |

Or dépensé en forge, en % de l'or gagné :

| Catalogue | C3 | C4 | C5 | C6 | C7 | C8 | C9 |
|---|---|---|---|---|---|---|---|
| 16 sortes | 46,5 | 43,5 | 39,0 | 39,3 | 55,7 | 50,0 | 34,8 |
| 24 sortes sans levier | 46,1 | 44,6 | 39,2 | 39,8 | 57,6 | 49,9 | 40,4 |
| 24 sortes, levier à 2,5 % | 45,9 | 44,8 | 39,6 | 39,8 | 57,6 | 49,4 | 35,4 |

Pire écart de front avec et sans forge (Croisade 6, borne : une zone) :

| Catalogue | 1 000 graines |
|---|---|
| 16 sortes | 0,965 ± 0,034 |
| 24 sortes sans levier | 0,875 ± 0,032 |
| 24 sortes, levier à 2,5 % | 0,933 ± 0,034 |
| 24 sortes, levier à 2,5 %, quatre pouvoirs dès la Croisade 7 | 0,927 ± 0,034 |

### Drop rate par boss

| Rareté      | Probabilité base | Avec upgrade qualité (max) |
|-------------|------------------|----------------------------|
| Commun      | 70%              | 40%                        |
| Rare        | 25%              | 45%                        |
| Légendaire  | 5%               | 15%                        |

## Actifs

| Actif | Effet | Durée | Cooldown | Ouvert à |
|---|---|---|---|---|
| 📯 Cri de Guerre | ×2 dégâts | 10 s | 25 s | zone 1 |
| 🧪 Potion de Rage | +40 pts de critique | 8 s | 40 s | zone 2 |
| 🗡️ Percée | ignore l'armure | 12 s | 50 s | zone 3 |
| 💰 Ferveur | ×3 or | 15 s | 60 s | zone 4 |
| ⚡ Châtiment | L'équivalent de 15 coups d'armée, instantanément | instantané | 75 s | nœud de l'Arbre (US 48) |

Garde-fous testés : **durée < cooldown** pour chacun (un actif reste un acte, pas un état), paliers de
déblocage **distincts**, et chaque actif exploite un levier différent — aucun n'est la variante d'un
autre. Plancher de cooldown à 1 s même arbre complet.

> **Potion de Soin retirée en US 23** : elle soignait des PV inexistants. Voir SPEC § Actifs.

## Anti-patterns à éviter

- Une seule stratégie dominante (ex : "spam paysan, ignore le reste")
- Un soft-lock où une zone est trop dure et aucune progression hors prestige
- Un prestige qui rend trop fort instantanément (perte de challenge)
- Une UI qui demande de cliquer toutes les 10 s pour progresser (c'est un idle)
- Une courbe exponentielle qui rend le late-game illisible (chiffres en 10^20+)
- Des achievements gating la progression (ils doivent être bonus)

## Bench / playtest

À faire en V3 et V4 :
- 1 partie blind (tester sans guide), noter les frictions
- 1 partie speedrun (combien de prestiges en 4 h ?)
- 1 partie idle pure (laisser tourner 8 h, mesurer la progression)


## Zones sans fin (US 18)

Les 5 zones écrites à la main sont des **thèmes**. Au-delà, on reboucle en montant d'un **cycle** :
zone 6 = « Forêt Sombre II », zone 11 = « Forêt Sombre III »…

```
theme(n) = ((n - 1) mod 5) + 1
cycle(n) = floor((n - 1) / 5) + 1
échelle(n) = 5 ^ (5 × (cycle(n) - 1))          // appliquée aux PV ET à l'or
```

À l'intérieur d'un cycle, une zone vaut environ ×7 la précédente. Le facteur **5** est plus petit
exprès : le raccord de cycle (zone 5 → 6, 10 → 11…) ne donne que ×1,2 sur le boss, donc chaque nouveau
cycle s'ouvre sur un souffle avant de remonter. En dessous de 4,8 la zone 6 serait plus facile que la
zone 5. Un test vérifie le ratio : entre 6 et 9 dans un cycle, entre 1 et 2 au raccord.

### Échos — le puits de Gloire sans fin

Une branche **entièrement acquise** ouvre son Écho, achetable indéfiniment :

```
coût(niveau) = 1000 × 1.5^niveau     effet = +25% (additif) sur la stat de la branche
```

Le bouton « Max » prend d'un geste tous les niveaux que la Gloire paie (`buyEchoMax`).

Nécessaire, pas décoratif : un joueur profond gagne plus que l'Arbre entier (7 453 Gloire) en un run.

### Affichage des grands nombres

Au-delà du million, `formatNumber()` abrège : `1,8 M`, `228 Md`, `4,1 P`, puis `1,2×10^30`. Test de
garde : aucune valeur affichée ne dépasse 12 caractères sur 30 cycles de profondeur — DESIGN classe
en anti-pattern les « chiffres en 10^20+ » illisibles.

## Biomes (US 20)

Difficulté **choisie** avant chaque Croisade. Dimension orthogonale aux zones : le biome multiplie les
PV de tous les ennemis du run, et bonifie d'autant l'or et la Gloire.

| Biome | Ennemis | Butin / Gloire | Ouvert à | Règle signature |
|---|---|---|---|---|
| 🌿 Terres de Croisade | ×1 | ×1 | — | aucune |
| 🥀 Terres Maudites | ×5 | ×2,2 | zone 5 | **Profusion** : 2 reliques par boss, +50% de vagues |
| 🌑 Royaume des Ombres | ×25 | ×4,8 | zone 7 | **Disette** : or ÷2, reliques +2 crans de rareté |
| 🩸 Abîme Écarlate | ×125 | ×10,5 | zone 9 | **Bain de Sang** : Cri ×2 durée / ÷2 cooldown, recrutement ×2 |
| 🕳️ Néant | ×625 | ×23 | zone 11 | **Vacuité** : aucune relique, Gloire ×1,5 |
| 🌩️ Les Cieux en guerre | ×3 125 | ×50 | 100 points de Légende | **Jugement** : chaque ennemi blessé annonce une attaque |

La récompense des Cieux prolonge la courbe : de ×1 à ×23 en quatre pas, soit un rapport moyen de
23^(1/4) ≈ 2,19 par biome, et 23 × 2,19 ≈ 50.

Chaque biome a aussi **son propre bestiaire** : 5 zones nommées, leurs mobs, leurs boss, leurs décors.
Aucun nom n'est réutilisé d'un biome à l'autre (test).

> **Ce qui garantit l'équilibre malgré la variété : un barème COMMUN.** `ZONE_TEMPLATE` (content.js)
> porte toutes les valeurs — vagues, PV, or. Les bestiaires ne portent que des noms et des visuels. Un
> biome ne *peut pas* devenir accidentellement plus dur ou plus rentable que sa fiche ne l'annonce ; un
> test compare tous les biomes valeur par valeur.

Chaque règle a un **contrepoids** (test), et n'utilise que des leviers déjà présents dans la boucle :
vagues, nombre de drops, qualité, coût des troupes, Cri de Guerre, Gloire. Aucune mécanique de combat
neuve, donc rien qui puisse dériver en silence.

### Les Cieux en guerre : la règle du Jugement

Le biome s'achète une fois (100 points de Légende), survit aux Croisades, aux Légendes et à la
redistribution du Panthéon. Il ne s'annonce pas comme « prochain biome » : aucun record ne l'ouvre.

| | Boss | Ennemi ordinaire |
|---|---|---|
| Quand | aux seuils 75, 50 et 25 % des PV | une fois, dès qu'il est blessé et survit |
| Attaques | celles dont la parade est débloquée | seulement celles dont la parade est prête ou active ; aucune prête, aucune annonce |
| Fenêtre | 6 battements (4,8 s) | 10 battements (8 s) |
| Parade | la faille s'ouvre au terme | la faille s'ouvre tout de suite |
| Ratée | carapace +35, fureur ×0,65, voile ×0,35, rapine ×0,5 | moitié moins : +18, ×0,825, ×0,675, ×0,75 |
| Fenêtre ouverte à l'écran, sac, Pas de tir | comme ailleurs | l'annonce attend |

Une annonce ne se crée, n'avance et ne se juge que sur un battement regardé : ni en rattrapage, ni
onglet caché. Un ennemi qui meurt emporte son annonce sans pénalité. Les troupes de Légende qui
visent les boss (Géant, Jugement du Paladin, Pluie de lances) servent aussi contre les ennemis
ordinaires. Le Vœu de Silence coupe les annonces ; un Serment ramène aux Terres de Croisade.
Le simulateur et le banc ignorent les Cieux : ils n'ouvrent que les biomes à record.

### Paliers de rareté

| Palier | 0 | 1 | 2 | 3 | 4 | 5 |
|---|---|---|---|---|---|---|
| Commun | 70 | 60 | 50 | 40 | 32 | 25 |
| Rare | 25 | 32 | 39 | 45 | 48 | 50 |
| Légendaire | 5 | 8 | 11 | **15** | 20 | **25** |

L'Arbre plafonne au palier **3**. Les paliers 4 et 5 n'existent que par la règle **Disette** — sans
quoi elle n'aurait aucun effet sur un joueur ayant déjà maxé la branche Reliques.

### Profils mesurés (même arbre, sortie zone 5)

| Biome | Durée | Vagues | Or | Gloire |
|---|---|---|---|---|
| 🌿 | 5 min | 70 | 1,6 M | +199 |
| 🥀 | 19 min | **105** | 4,1 M | +538 |
| 🌑 | 74 min | 70 | 3,9 M *(or bridé)* | +478 |
| 🩸 | 201 min | 70 | 16,9 M | +2 091 |
| 🕳️ | 468 min | 70 | 37,0 M | +4 581 |

> ⚠️ **Piège d'implémentation (deux fois rencontré).** `zoneOf(n)` doit recevoir le biome en
> **argument**, pas le lire dans son corps : sinon Svelte ne voit pas la dépendance et `$: zone` garde
> le bestiaire précédent — les ennemis étaient corrects (spawn impératif) mais le nom de zone et le
> nombre de vagues, non. Et `biome` doit être déclaré **avant** `enemy`, puisque son initialisation
> appelle `zoneOf`.

**Invariant : `rewardMult < hpMult`.** Si la récompense montait aussi vite que la difficulté, monter
serait toujours gagnant et le choix disparaîtrait. Le gain vient de ce qu'un joueur fort traverse la
difficulté plus vite qu'elle ne monte. Un test le verrouille.

### Ce que la mesure a tranché

Le rendement instantané d'un run (Gloire/min) donne un optimum **incohérent** (B1 → B2 → B1 selon le
palier d'arbre). La bonne métrique est la **progression cumulée sur une série de cycles**. Sur 12
Croisades :

| Stratégie | Temps de jeu | Arbre atteint | Gloire cumulée |
|---|---|---|---|
| Rester en 🌿 | 160 min | **28/50** | 1 520 |
| Monter dès que possible | 275 min | **41/50** | 3 868 |

Monter coûte +72% de temps et rapporte +154% de progression : arbitrage réel. Et **rester dans le
premier biome plafonne l'Arbre à 28/50** — on ne peut pas le terminer sans monter, ce qui donne au
biome un rôle structurel et pas décoratif.

Facteur testé de ×2,2 à ×2,8 ; au-delà de 2,5 monter devient évident et le choix s'efface.

> ⚠️ **Piège d'implémentation.** Le multiplicateur du biome doit être lu depuis le **primitif**
> (`biomeEffects(biome)`) et jamais depuis un dérivé `$:` : `doPrestige()` et `hydrate()` changent
> `biome` puis appellent `spawnNextEnemy()` dans le même tour synchrone, où un dérivé n'est pas encore
> recalculé. Symptôme : le premier ennemi du run sort avec les PV du biome précédent. Aucun test
> unitaire ne l'attrape — c'est le pilotage navigateur qui l'a montré.

## Combat vivant (US 22)

### Types et affinités

Cinq natures : 🐾 Bête · 💀 Mort-vivant · 😈 Démon · 🌑 Ombre · 🗿 Construct. **Le type est porté par la
ZONE**, pas par la créature : la consigne tactique doit être lisible d'un coup d'œil.

| Tier | Fort (×1,5) | Faible (×0,7) |
|---|---|---|
| Paysan | Bête | Construct |
| Soldat | Mort-vivant | Ombre |
| Chevalier | Démon, Construct | Bête |
| Champion | Ombre, Démon | — |
| Paladin | Mort-vivant, Démon | — |

À dps nominal identique, l'écart entre la meilleure et la pire composition va de **×1,43 à ×2,14**.
L'armée équilibrée n'est jamais optimale ni catastrophique : arbitrage spécialisation / polyvalence.

### Armure

Pourcentage encaissé, issu du **barème commun** : mobs 0→20%, boss 15→55%. Plafond absolu **80%**,
plancher de **1 dégât** — aucun ennemi n'est mathématiquement invincible.

### Critiques

Base **8%**, ×3 dégâts, **armure ignorée**. C'est l'interaction qui fait le sel :

| Armure | Sans crit | 30% de crit | Gain |
|---|---|---|---|
| 0% | 12 000 | 19 200 | ×1,60 |
| 45% | 6 600 | 15 420 | ×2,34 |
| 55% | 5 400 | 14 580 | **×2,70** |

Cinq reliques portent un effet `crit` (+3 base et +18 en légendaire pour la Dague du Traître, +2 et +12
pour les quatre autres), réparties sur trois slots. Elles ajoutent des **points**, jamais un pourcentage relatif, et ces points
sont majorés par le multiplicateur de reliques (Arbre, Panthéon, succès, vœu) comme les dégâts et l'or.

> Le dps **affiché** est `averageHit` (espérance), pas le dernier tirage : un joueur compare ses achats,
> il a besoin d'une valeur stable. Un test vérifie que 20 000 tirages convergent à moins de 5%.

## Rôles de troupes (US 24)

Chaque tier apporte une capacité passive à l'armée, en plus de son dps. Avant, seuls `dps` et
`baseCost` les distinguaient : monter en tier était « plus fort », jamais « autre chose ».

| Tier | Rôle | Effet | Seuil | Plafond | Effectif pour plafonner |
|---|---|---|---|---|---|
| 🌾 Paysan | Marée humaine | +1 pt de critique | 25 | +25 | 625 |
| ⚔️ Soldat | Discipline | +1% dégâts d'armée | 5 | +50% | 250 |
| 🐎 Chevalier | Charge | +1 pt de pénétration | 1 | 40 | 40 |
| 🛡️ Champion | Étendard | +0,25 au ×critique | 1 | +3 | 12 |
| 🌟 Paladin | Aura sacrée | +2% de dégâts d'armée (même pot que la Discipline) | 1 | +100% | 50 |

**Seuils** pour que la progression se voie arriver, **plafonds** pour qu'aucun rôle ne casse le jeu.
Les deux sont testés, ainsi que l'atteignabilité réelle des plafonds.

La **pénétration** retire des points d'armure avant calcul (jamais négative) ; elle est distincte de
`ignoreArmor` (actif Percée, critiques) qui annule tout.

### Ce que ça récompense — boss à 55% d'armure, type Démon

| Composition | dps nominal | sans rôles | avec rôles | gain |
|---|---|---|---|---|
| tout paysans (600) | 1 200 | 785 | 1 519 | ×1,94 |
| tout soldats (150) | 1 800 | 1 177 | 1 530 | ×1,30 |
| tout chevaliers (45) | 6 750 | 6 622 | 10 348 | ×1,56 |
| mixte pensé | 5 310 | 4 699 | 9 668 | **×2,06** |
| mixte + 8 champions | 21 310 | 20 395 | 56 432 | **×2,77** |

Le gain va à la composition, pas à l'empilement — d'où l'absence de recalibrage malgré un premier run
qui passe de 25:56 à 22:18 : un joueur qui empile un seul tier reste au niveau d'avant.

## Entraînement et évolution des rôles

Avant, chaque troupe avait trois lignes en parallèle (Entraînement, Équipement, Doctrine) : 15 boutons
et 65 achats pour cinq troupes. Le joueur les montait toutes à tour de rôle, ce n'était pas un choix.
Il reste **un bouton par troupe**. La décision est de savoir **quelle troupe faire évoluer ensuite**.

```
prix(niveau)  = baseCost × 150 × 2,1^niveau
force(niveau) = 1,22^(niveau − rang) × 1,5^rang
rôle(rang)    = apport et plafond × 1,38^rang
```

Un niveau ordinaire donne +22 % de force. Un niveau d'évolution (4, 8, 12) donne +50 %, renforce le
rôle de 38 % et lui apporte une **technique**, qui se voit au combat :

| Troupe | Rang 1 (niveau 4) | Rang 2 (niveau 8) | Rang 3 (niveau 12) | Technique |
|---|---|---|---|---|
| Paysan | Marée montante : 20 | Déferlante : 16 | Raz-de-marée : 12 | un coup sur N est un critique assuré |
| Soldat | Rangs serrés : 24 | Phalange : 18 | Légion : 12 | un coup sur N frappe deux fois |
| Chevalier | Charge lourde : 1 | Charge fracassante : 2 | Charge du tonnerre : 3 | les N premiers coups percent toute l'armure |
| Champion | Étendard de guerre : 3 % | Étendard de victoire : 5 % | Étendard royal : 8 % | un ennemi sous ce seuil de vie est achevé |
| Paladin | Aura ardente : +30 % | Aura solaire : +50 % | Aura divine : +75 % | dégâts de toute l'armée contre un boss |

Les cadences sont comptées, pas tirées au sort : l'enfant peut attendre le coup. Une troupe sans recrue
ne prête pas sa technique. L'entraînement part avec la Croisade et la Légende.

**L'apparence change une fois.** Aux rangs 1 et 2, la troupe garde son sprite, avec un halo et des étoiles.
Au rang 3 elle prend son sprite final (`finalSpriteKey` dans `TROOPS`), partout où la troupe s'affiche, et
la scène d'évolution le dévoile. Une fois l'entraînement remis à zéro, elle retrouve son sprite de base.

**Où tombent les évolutions.** Au premier run, la première arrive en zone 5, la plus lente avec la zone 3,
et les suivantes en zones 6 et 7. À la Croisade 3, le rang 3 arrive entre les zones 8 et 11.

**Mesuré au banc**, 40 graines, `node scripts/simulate.mjs 6 6 --courbe [--epargnant] --seeds=40` :

| Croisade | Impatient, avant | après | Épargnant, avant | après |
|---|---|---|---|---|
| 1 | 15:35 | 14:40 | 14:47 | 14:18 |
| 2 | 14:13 | 13:46 | 13:15 | 13:22 |
| 3 | 12:11 | 12:11 | 11:47 | 12:02 |
| 4 | 10:58 | 11:04 | 10:27 | 10:38 |
| 5 | 10:21 | 9:59 | 10:02 | 10:19 |
| 6 | 10:04 | 10:29 | 10:24 | 10:33 |

**Le saut au niveau d'évolution n'est pas décoratif.** Avec une hausse égale à chaque niveau (×1,285),
la forge déplaçait le front de 1,0 à 1,8 zone à la Croisade 6, pour une zone permise. Un réglage passait
sur les graines verrouillées et échouait sur deux jeux neufs. Avec le saut, elle reste sous une zone
sur quatre jeux de 200 graines. Deux écarts restent hors des graines verrouillées, là où la version
précédente n'en avait aucun : sur `SEED_SET=2`, les Compagnonnages allongent la Croisade 2 de 5,03 %
pour 5 % permis ; sur `SEED_SET=3`, au moins une partie sous le Serment de la Solde n'atteint pas la
zone intermédiaire, ce qui rend sa moyenne infinie.

**Reprise des anciennes parties.** Chaque troupe reçoit le plus petit niveau qui lui rend au moins ses
dégâts et son rang de Doctrine. L'ancienne Doctrine renforçait le rôle davantage (×3,375 au maximum
contre ×2,63) : l'excédent déjà payé reste acquis jusqu'à la prochaine Croisade (`oldDoctrines`).

Le simulateur compte les techniques dans les dégâts réels, mais les **estime** quand il choisit un achat
(part d'armure 5 %, part des boss 25 %).

### Troupes de Légende et quatrième étoile

`src/lib/legende-troupes.js`. Chaque troupe a son pendant de Légende, débloqué **100 points de Légende**
dans l'onglet Troupes et gardé à travers les Croisades et les Légendes.

Le déblocage porte le plafond d'entraînement de la troupe de 12 à **16**. Les niveaux 13 à 16 se paient en or
dans « Améliorer les troupes », au même barème, et repartent à la Croisade comme à la Légende. Les niveaux 13
à 15 donnent +22 % de force, le 16 donne +50 % et la **quatrième étoile**. Le rôle reste au rang 3.

Au niveau 16, la troupe change de costume et son pouvoir s'éveille, tant qu'elle est au combat.

| Troupe | Pouvoir | Règle |
|---|---|---|
| Paysan | La Jacquerie | toutes les 5 vagues, la vague entière est piétinée, jamais le boss |
| Soldat | La Pluie de lances | à chaque annonce de boss, 8 % de sa vie tombent, sans jamais l'achever |
| Chevalier | La Grande Charge | à l'entrée d'une zone, jusqu'à 5 vagues tombent d'un coup, jamais le boss |
| Champion | Le Géant | un boss à 60 % de vie en perd 25 %, une fois par boss |
| Paladin | Le Jugement | sablier vidé sur un boss : il garde ses blessures et l'armée oublie ses annonces ratées, une fois par boss |

Les scènes des pouvoirs restent dans la zone de combat (`LegendeScene.svelte`).

## Deux niveaux de progression, deux rôles (US 25)

| | Payé en | Portée | Survie au prestige |
|---|---|---|---|
| 🏰 **Arbre de Gloire** | Gloire | effets **globaux** et structurels | conservé |
| ⚒ **Améliorer les troupes** | or | **propre à un tier** | perdu |

Avant US 25, les améliorations en or comptaient deux lignes transverses (« Bannière » +10% dégâts
globaux, « Pillage » +15% or) qui faisaient doublon avec l'Arbre : deux systèmes au même niveau de
lecture, aux mêmes effets, l'un temporaire et l'autre permanent. Retirées. **Un test verrouille
l'invariant** : plus aucune ligne payée en or n'a d'effet transverse.

À leur place, la Doctrine (3 niveaux, ×1,5) amplifiait le **rôle** du tier. Elle s'est fondue dans
l'entraînement : ce sont désormais les évolutions qui renforcent l'apport *et le plafond* du rôle.

### Critiques dans l'Arbre

La Voie du Cor (branche Guerre) est devenue la **Voie de la Précision** :

| Palier | Nœud | Effet |
|---|---|---|
| 3 | Précision | +5 pts de critique |
| 4 | Souffle Court | −15% cooldown des actifs |
| 5 | Œil Aiguisé | +7 pts de critique |
| 6 | Coup Fatal | +1 au multiplicateur de critique |

Plus « Main Chanceuse » (+6 pts) dans la Voie de la Chance, branche Reliques. Total arbre complet :
**+18 points, +1 au multiplicateur**, bornés par test (≤ 30 pts, ≤ +3) — un critique doit rester un
événement.

Conséquence : aucun nœud ne fournit plus de durée de Cri, `warCryDurationMult` a donc disparu de
`treeEffects`. Restent la règle de biome « Bain de Sang » et le Cor du Héraut (relique, plafonné à ×2).

## Amélioration des reliques (US 26)

Trois voies, volontairement différentes :

| | Voie | Coût | Effet | Nature |
|---|---|---|---|---|
| 🔨 | **Forger** | or : base × 3^(n mod 5) × 3125^⌊n/5⌋, base 2 000 / 12 000 / 80 000 selon la rareté | 1,75^⌊n/5⌋ × (1 + 0,15 × (n mod 5)) | continue |
| 🔥 | **Sacrifier** | 2 légendaires identiques à la relique portée, pas plus forgées qu'elle | +1 niveau, sous le plafond | par palier |
| ⚗️ | **Fusion** (sans geste) | 3 communes ou 3 rares de même sorte, non forgées | rareté supérieure | par palier |

La fusion donne enfin un **usage aux doublons**, qui ne seraient sinon que du stock.

**Une relique forgée ne fusionne jamais toute seule** : l'or investi ne part pas sans geste, et un niveau
de forge ne monte pas de rareté gratuitement.

**Le sacrifice coûte deux copies.** Avec la fusion sans geste et un sacrifice à une copie, la forge
déplaçait le front de 1,07 zone à la Croisade 8, pour 1 zone permise (200 graines). La fusion en était
la cause principale ; les deux règles ensemble ramènent l'écart sous la borne.

### Le plafond de forge suit la profondeur

`max = 5 × (1 + ⌊(zone − 1) / 5⌋)`, sans limite, où la zone est la plus profonde jamais vaincue
(`deepestEver`) : +5 au départ, +10 après la zone 6, +15 après la zone 11, +20 après la zone 16. Ce record survit à la
Croisade **et** à la Légende, donc ni les niveaux achetés ni le droit de forger ne se perdent. Les
niveaux 0 à 5 valent et coûtent exactement ce qu'ils valaient avant.

Sans ces paliers, les quatre slots étaient au maximum à la fin de la première Croisade et la forge ne
prenait plus une pièce d'or. Mesuré sur 8 graines (`--courbe 8 --seeds=8`) :

| Croisade | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 |
|---|---|---|---|---|---|---|---|---|
| durée avant | 15:26 | 14:02 | 14:50 | 10:43 | 12:42 | 11:34 | 11:41 | 10:32 |
| durée après | 15:42 | 14:00 | 12:27 | 11:31 | 9:34 | 9:59 | 9:52 | 9:28 |
| front avant | 7,0 | 8,3 | 11,9 | 12,0 | 13,0 | 13,8 | 17,0 | 17,0 |
| front après | 7,1 | 8,9 | 12,3 | 13,0 | 13,3 | 14,6 | 17,3 | 17,3 |
| or en forge | 6 % | 18 % | 47 % | 43 % | 38 % | 26 % | 0 % | 0 % |
| durée, 16 reliques | 16:01 | 13:59 | 12:28 | 11:42 | 10:15 | 10:05 | 9:35 | 9:41 |
| front, 16 reliques | 7,3 | 9,0 | 12,0 | 12,9 | 13,3 | 14,4 | 17,0 | 17,1 |
| or en forge, 16 reliques | 5 % | 16 % | 37 % | 49 % | 37 % | 29 % | 0 % | 0 % |

Les lignes « 16 reliques » et le tableau suivant datent du catalogue à 16 sortes. Les chiffres du
catalogue à 24 sont au § Les reliques de niche, sous « Dilution ».

Ces mesures portent encore un plafond dur à +15, atteint à la septième Croisade : la forge s'arrêtait
à nouveau. Il a été levé. Mesuré avec un catalogue de 16 sortes, 8 graines (`--courbe 10 --seeds=8`) ; les cinq
premières Croisades ne changent pas :

| Croisade | 6 | 7 | 8 | 9 | 10 |
|---|---|---|---|---|---|
| durée, plafond +15 | 10:05 | 9:35 | 9:41 | 9:25 | 11:38 |
| durée, sans plafond dur | 10:04 | 10:39 | 11:21 | 11:03 | 10:28 |
| front, plafond +15 | 14,4 | 17,0 | 17,1 | 17,1 | 17,6 |
| front, sans plafond dur | 14,4 | 17,3 | 17,6 | 17,8 | 17,8 |
| or en forge, plafond +15 | 29 % | 0 % | 0 % | 0 % | 0 % |
| or en forge, sans plafond dur | 38 % | 61 % | 45 % | 39 % | 15 % |

La forge s'éteint encore à la douzième Croisade sans Légende : le front cale à 17,8 et le plafond +25
demande la zone 21.

Limite numérique : le prix devient infini au niveau 435 (légendaire), 436 (rare) et 437 (commun), et la
forge refuse. `RELIC_LEVEL_LIMIT` (500) ne borne que les saves au niveau absurde, jamais un niveau payé.

Coût mesuré : environ deux zones triviales de plus à la cinquième Croisade (7,7 → 10,1 sur 32 graines)
sans avant-garde, 4,5 avec.

### Bornes d'équilibre

Chaque palier de cinq niveaux multiplie l'effet par **1,75**, soit ×5,36 au niveau 15.

Second plafond, **par nature d'effet**, au premier palier : ≤ 70% de dégâts, ≤ 120% d'or, ≤ 35 pts de critique par slot,
et ≤ 160% pour les dégâts de niche, qui ne servent que contre leur cible.
Un même pourcentage ne pèse pas pareil selon ce qu'il majore — +105% d'or est sain, +105% de dégâts ne
le serait pas. C'est ce découpage qui a corrigé une première borne posée sur la valeur brute.

> Ces bornes par slot sont vraies mais **ne disent rien d'exploitable** : on n'en déduit pas ce que
> vaut un stuff. La borne qui compte est mesurée en run — **×7,78** pour un stuff maximal patiné —
> et vit désormais dans [le banc des invariants](#le-banc-des-invariants-us-46).

> ~~Le simulateur ne modélise pas les reliques.~~ Il les modélise depuis longtemps, Patine comprise
> depuis l'US 45, et le banc d'US 46 mesure leur plafond en durée de run.

Le sac compte une place par **sorte** (relique et rareté), quel que soit le nombre d'exemplaires. Trois
communes ou trois rares de même sorte fusionnent sans geste, en cascade, avant toute fonte. Quand une
sorte nouvelle dépasse la capacité, la sorte la plus faible (rareté × niveaux, sans comparer un
pourcentage d'or à des points de critique) fond avec tous ses exemplaires ; à force égale part celle qui
en a le moins, puis la plus ancienne. Un sac déjà au-dessus de sa capacité ne perd rien tant qu'aucune
sorte nouvelle n'arrive. La fonte rend davantage sur une relique forgée.

### Le Grand Coffre (SAC-01)

Le nœud porte une image (`noeud_grand_coffre.webp`, 11 Ko) à la place d'un picto : c'est le seul de l'Arbre, les autres gardent leur emoji tant qu'aucune image `noeud_<id>.webp` n'existe.

Nœud commun de l'Arbre (`grand-coffre`, 750 Gloire, après l'Intendant de l'Ost, hors des branches pour ne
pas retarder l'Écho Reliques). Il porte le sac à **90 places**, avec ou sans les Sacoches (30 de base, 60
avec les deux). Il ne compte pas pour ouvrir les Serments (`horsSerment` sur le nœud) : qui les avait
ouverts les garde. Le Grand Œuvre le compte, un succès déjà gagné reste gagné. L'Arbre passe à 62 nœuds et
7 453 Gloire.

Le joueur soigneux l'achète au banc, donc sa Gloire ne part plus aux Échos à ce moment-là. Forge
(écart de front avec et sans) et compagnonnages, avant puis après :

| Mesure | Avant | Après |
|---|---|---|
| Pire écart de forge (C6), 200 graines verrouillées | 0,960 ± 0,078 | 0,960 ± 0,078 |
| `SEED_SET=1` | 1,025 ± 0,082 | 1,025 ± 0,082 |
| `SEED_SET=2` | 0,915 ± 0,071 | 0,915 ± 0,071 |
| 1 000 graines | 0,966 ± 0,034 | 0,965 ± 0,034 |
| Compagnonnages (1 000 graines) | 0,935 | 0,935 |

Le front de la Croisade 10 recule de 0,01 zone (17,625 à 17,615 sur 1 000 graines).

## Compagnonnages

Des liens entre deux troupes, payés en or, perdus à la Croisade et à la Légende
(`src/lib/compagnonnages.js`). Ouverts à 10 recrues de chacune des deux troupes.

| Compagnonnage | Ancienne | Récente | Prix |
|---|---|---|---|
| La Milice | Paysan | Soldat | 10 000 |
| Les Écuyers | Paysan | Chevalier | 150 000 |
| La Lance fournie | Soldat | Chevalier | 500 000 |
| Les Porte-étendards | Soldat | Champion | 15 000 000 |
| Les Frères d'armes | Chevalier | Champion | 100 000 000 |
| Les Pèlerins | Paysan | Paladin | 1 000 000 000 |

```
mult_lien(ancienne) = 1 + Σ min(4 % × recrues de la récente, 200 %)
mult_lien(récente)  = 1 + Σ min(0,1 % × recrues de l'ancienne, 2 %)
```

Le multiplicateur entre dans le dps de ces deux troupes seulement : l'invariant « rien de payé en or
n'a d'effet transverse » tient, un lien ne touche jamais le reste de l'armée. Il déroge en revanche à
la règle « une ligne d'or ne sert qu'un tier » d'US 25, puisqu'il en sert deux.

### Pourquoi le lien est déséquilibré

Mesuré au banc (8 graines). Un lien symétrique (+2 % par compagnon sur les deux troupes) casse cinq
bornes existantes, même très affaibli : l'Arbre se remplit dès la sixième Croisade, les zones
triviales reviennent aux Croisades 5 et 6, la forge pèse sur le premier run et déplace le front de
plus d'une zone. Le multiplicateur posé sur la troupe la plus chère se compose en fin de run. Il va
donc à la troupe ancienne, qui en avait besoin.

### Mesures

| politique | premier run | Cr. 2 | Cr. 3 | Cr. 4 | Cr. 5 | Cr. 6 | Cr. 7 |
|---|---|---|---|---|---|---|---|
| sans | 6:44 | 14:20 (z8,8) | 12:59 (z12,1) | 11:02 (z12,7) | 10:06 (z13,2) | 10:22 (z14,2) | 10:10 (z17,1) |
| au meilleur rendement | 6:42 | 14:02 (z9,4) | 12:01 (z12,3) | 10:47 (z12,9) | 10:30 (z13,5) | 10:12 (z14,9) | 10:21 (z17,2) |
| dès que payable | 7:19 | 14:01 (z9,5) | 12:18 (z12,3) | 10:46 (z12,9) | 10:32 (z13,5) | 10:22 (z15,1) | 10:23 (z17,2) |

`node scripts/simulate.mjs --compagnonnages --seeds=200`, Arbre des Merveilles. Critère retenu : à zones égales,
aucune Croisade ralentie de plus de 5 % par les liens, aucun front qui recule, la Croisade 3
raccourcie, et au premier run un écart d'au moins
15 s entre acheter au meilleur rendement et acheter dès que possible (bornes dans
`scripts/simulate.test.js`).

Ce que la borne à zones égales attrape : un lien qui coûte plus qu'il ne rapporte et qu'on achète
quand même (liens sans effet achetés dès que payables : 1,115). Elle ne voit pas des liens trop forts
(effets triplés : 0,840), et le joueur du banc, qui n'achète que ce qui rapporte, ne la fait sauter ni
avec des liens dix fois plus faibles (0,993) ni vingt fois plus chers (0,990) : la Croisade 3
raccourcie couvre le lien trop faible.

Deux limites. Le réglage est à la marge : les réglages voisins un peu plus généreux font échouer une
borne de forge d'environ un huitième de zone. Et le premier run ne bouge presque pas (-2 s) : le lien
raccourcit surtout la Croisade 3 (-58 s). La 5 et la 7 durent 24 et 11 s de plus, pour un front un peu plus
loin. Banc complet après coup : la forge table gagne un peu au premier
palier (×4,20 devient ×4,81 à la zone 9), le plafond de butin ne bouge pas.

### Avec les Serments et les Présages

Les liens sont payés en or : ils restent sous les trois Serments, Pèlerin compris, qui n'éteint que
l'Arbre. Le seuil de 10 recrues et les prix ne changent pas sous la Solde : les recrues offertes par
l'Arbre l'atteignent, et un lien y coûte presque rien face à une recrue un million de fois plus chère.
C'est donc là qu'ils comptent le plus. Mesuré avec l'Arbre complet, sans reliques, 4 graines,
minutes jusqu'à la cible du premier puis du deuxième niveau :

| Serment | sans liens | avec liens |
|---|---|---|
| Pèlerin | 10,1 · 16,1 | 10,0 · 16,1 |
| Mains nues | 4,6 · 6,8 | 4,5 · 6,7 |
| Solde | 7,2 · 19,7 | 5,1 · 18,4 |

Les bornes des Serments du banc tiennent. Avec tous les visiteurs attrapés, les Croisades 1 à 6
passent de 921, 842, 721, 647, 630, 612 s à 911, 845, 720, 640, 644, 618 s (200 graines) : le front va un peu
plus loin à chacune (de z7,2, 9,4, 12,3, 12,9, 13,5, 14,9 à z7,3, 9,9, 12,4, 13,0, 13,6, 15,3).

Sous 1280 px, dès qu'un Sceau flotte au-dessus de l'armée, les liens passent sous les pieds des
troupes : les étendards occupent la place des fanions.

## Reliques mythiques et pouvoirs (SAC-02)

Trois légendaires de la même sorte au sac se fondent, au toucher seulement, en une mythique. Une
mythique ne tombe jamais au butin, ne se sacrifie pas et ne fond pas quand le sac est plein. Elle
multiplie le bonus par 6, comme une légendaire : ce qu'elle apporte de plus est une règle changée, un
pouvoir par emplacement.

| Emplacement | Pouvoir | Règle | Se réveille |
|---|---|---|---|
| Arme | La plaie ouverte | Un verre vidé ne rend à l'ennemi que la moitié des forces perdues | zone 16 |
| Armure | Le sable gelé | Le sable ne coule pas tant qu'une faille est ouverte | zone 16 |
| Bannière | L'appel du camp | Cent places de plus au combat par tour à règle | zone 11 |
| Amulette | Le sable gardé | La moitié du sable restant passe au verre suivant, 30 battements au plus | zone 16 |

La mythique naît au meilleur niveau des trois copies consommées (les trois les moins forgées). Seule la
légendaire portée de la même sorte lui transmet son niveau et sa patine, et elle se porte alors toute
seule. Les pouvoirs dorment sous le Serment des Mains nues et sur un emplacement fermé par le Vœu de
Fer. Un pouvoir dort aussi dans tout tour qui n'a pas sa règle (la bannière en zones 16 à 20, les trois
pouvoirs du sable en zones 26 à 30), et le panneau donne la zone de son réveil.

Le sable gardé ne sert qu'à un verre : il se vide quand l'ennemi suivant le reçoit. Il ne se met de côté
que si le sable coulait au coup fatal, donc ni sac ou Pas de tir ouvert, ni pendant une faille gelée, ni
pendant un rattrapage.

**Limite connue.** Une ancienne version du jeu restée en cache ne conserve pas les mythiques : elle
charge toute sauvegarde quel que soit son numéro de version, fond la mythique d'un sac plein et réécrit
la partie.

### Ce que le banc mesure

La borne de forge est lue avec un joueur **prudent** : il ne fond que la sorte qu'il porte déjà, donc
ne quitte jamais une rare forgée pour une mythique +0. Écart de forge en zones, pire Croisade, et ratio
des compagnonnages :

| Graines | Avant les mythiques | Prudent | Quatre pouvoirs imposés dès la Croisade 7 |
|---|---|---|---|
| 200 verrouillées | 0,975 ± 0,050 ; 0,935 | 0,960 ± 0,078 ; 0,935 | 0,965 ± 0,077 ; 0,935 |
| 200, `SEED_SET=1` | 1,050 ± 0,083 ; 0,934 | 1,025 ± 0,082 ; 0,934 | 1,050 ± 0,083 ; 0,934 |
| 200, `SEED_SET=2` | 1,035 ± 0,052 ; 0,935 | 0,915 ± 0,071 ; 0,935 | 0,915 ± 0,071 ; 0,940 |
| 1000 | 0,994 ± 0,023 ; 0,935 | 0,966 ± 0,034 ; 0,935 | 0,971 ± 0,034 |

`SEED_SET=1` dépassait déjà la borne d'une zone avant ce lot.

### Le joueur libre, mesuré à la main

Il fond tout triple de légendaires et porte la mythique, même contre une rare bien forgée. Sur les 200
graines verrouillées, l'écart de forge vaut 0,850, 1,130, 1,210 puis **1,330 ± 0,052** aux Croisades 7
à 10 : il dépasse la borne, que les tests ne lisent pas sur lui. Il la dépassait déjà sans aucune
mythique, en portant une légendaire possédée en trois exemplaires (1,273 ± 0,024 sur 1000 graines, mesure
du plan). Au front de la Croisade 10, il atteint 18,4 zones contre 17,6 pour le prudent.

## Familles de reliques

Quatre familles de quatre pièces, une par emplacement, aucune partagée (`src/lib/familles.js`). Seules
les pièces portées comptent, quelle que soit leur rareté. Un Serment les endort, le Vœu de Fer n'en
laisse compter qu'une pièce. Chaque effet est lu quand la chose commence (passage d'un oiseau, manche,
coup, battement d'annonce, ouverture de faille).

| Famille | 2 pièces | 4 pièces |
|---|---|---|
| Les Oiseleurs | un oiseau reste une fois et demie plus longtemps, un petit n'apparaît pas encore | un petit vole à côté, et le suivant revient après 80 % de l'attente |
| La Meute | une deuxième cible dorée par manche | une troisième, et toutes les cibles à 125 % |
| Les Tambours | la cadence attend 4 battements de silence au lieu de 2 | +2 en rythme et +4 parfait |
| Les Pourfendeurs | 8 battements pour parer au lieu de 6 | faille à 8 coups au lieu de 6, 12 avec la Riposte |

La part des joueurs qui tiennent chaque palier se lit avec
`node scripts/simulate.mjs --familles --seeds=200` : à la première Croisade, de 20 % à 28 % par famille
à 2 pièces pour le chercheur et aucune à 4 ; à la sixième, au moins 97 % à 4.

### Bornes des Tambours et des Pourfendeurs

Les bornes sont tenues par `node --test scripts/simulate.test.js`. Les chiffres viennent de
`sampleRhythm`, `sampleBossTicks` et `sampleCampaign` (`scripts/sample.mjs`), 200 graines, famille
imposée par `{ famille, famillePieces }`.

| Mesure | Sans famille | Avec |
|---|---|---|
| Tambours 4, temps gagné par le joueur parfait (Croisades 1, 3, 10) | 26,6 %, 17,3 %, 11,4 % | inchangé |
| Tambours 4, part occasionnel / parfait | 0,430, 0,184, 0,137 | 0,429, 0,198, 0,176 |
| Pourfendeurs 4, coups de boss sans Riposte | 526,4 | 518,3 (×0,984) |
| Pourfendeurs 4, coups de boss avec Riposte | 509,1 | 501,1 (×0,984) |

Le front bouge au plus de 0,02 zone avec les Tambours et de 0,08 zone avec les Pourfendeurs, sur les
Croisades 1 à 6. Les effets sont petits en run : ils changent le geste plus que la durée. Le sursis
des Pourfendeurs n'est pas modélisé, le banc pare toujours à temps.

### Tout allumé

`sampleCampaign({ cycles: 10, visiteurs: 'tous', tir: 2000, faille: true, joueur: 'occasionnel' })`,
avec et sans forge, `SEEDS=1000` sur `SEED_SET=0` puis `SEED_SET=1`. On compare graine par graine
l'écart de forge avec et sans famille.

- Tambours 4 : à la cinquième Croisade l'écart monte de 0,017 ± 0,006 puis de 0,014 ± 0,007 zone, au
  delà de deux erreurs types les deux fois. Aux septième et dixième, le second jeu de graines dépasse
  aussi (0,025 ± 0,009 et 0,018 ± 0,007), pas le premier.
- Pourfendeurs 4 : aucune hausse au delà de deux erreurs types.

- Les quatre familles ensemble : hausse à la cinquième Croisade sur les deux jeux (0,045 ± 0,011 puis
  0,050 ± 0,012).

La valeur de repli du plan (un point de plus par coup au lieu du doublement) a été mesurée sur les
mêmes graines et ne suffit pas : 0,017 ± 0,006 à la cinquième Croisade du premier jeu, 0,018 ± 0,008
à la septième et 0,013 ± 0,006 à la dixième du second. Le plan demande alors de s'arrêter. Les valeurs
écrites sont gardées en attendant un arbitrage.

## Le Dragon

Débloqué 100 points de Légende, gardé à la Croisade et à la Légende. Il est hors des systèmes des
soldats : composition, armée comptée, étoiles, entraînement, affinité, compagnonnages et Levée
d'armée. L'or ne le fait plus grandir : avec 100 points de Légende, un joueur en a tant qu'il passait
d'un coup au niveau 1 000 et ne voyait aucune évolution.

**Croissance.** Chaque boss vaincu par l'armée est avalé : un cran, compté par Croisade (la Croisade
et la Légende rendent un œuf). Un boss sauté par un départ choisi n'est pas avalé ; ceux du rattrapage
d'absence comptent. L'œuf se fissure au 1er et au 2e boss, éclot au 3e, devient drake au 10e, grand
dragon au 25e, et grandit encore jusqu'au 60e.

**Appétit.** Chaque boss avalé multiplie les dégâts de toute l'armée par le taux du Panthéon (×1,2,
×1,3 avec Le Sacre) : ×(taux ^ boss avalés), plafonné à 60 boss. L'œuf compte : ×1,44 avant même
d'éclore, ×8,9 à 12 boss, ×95 à 25, ×56 000 à 60 (×6,9 millions avec Le Sacre). Il repart à ×1 avec
la croissance à chaque Croisade, et un boss sauté ne compte pas. C'est un facteur de la chaîne
(`appetit`) : il vaut pour les troupes, les coups en rythme et les compétences, pas pour la Frappe
hors rythme. La part, le souffle et les écailles du Dragon ne changent pas ; calculés sur l'armée,
ils montent avec elle.

**Écailles.** Une relique du sac (jamais une mythique, jamais une portée) peut être avalée : commune 1,
rare 3, légendaire 10 écailles. Paliers à 10, 30, 75, 150 et 300 (Cuivre, Jade, Saphir, Améthyste,
Or), +4 points chacun. Les écailles sont gardées pour toujours. Seul un Dragon éclos mange. Une
légendaire ou une relique forgée demande deux taps.

**Dégâts.** Le Dragon frappe d'une part de la frappe de l'armée, calculée sur l'armée sans lui (pas de
boucle). C'est un facteur de la chaîne (`dragon`, ×(1 + part)), donc il suit la profondeur, les
multiplicateurs, l'armure et le critique, à la zone 1 comme à un départ profond. Sans armée, il ne
fait rien ; la Frappe seule ne l'inclut pas. Toutes les 10 frappes il souffle : l'ennemi perd
`2 × sa frappe` à chacun des 5 battements suivants, sans cumul.

| Boss avalés | Forme | Part sans écailles | Avec 30 écailles (Jade) | Avec 300 (Or) |
|---|---|---|---|---|
| 0 à 2 | Œuf | 0 % | 0 % | 0 % |
| 3 | Dragonnet | 10 % | 18 % | 30 % |
| 9 | Dragonnet | 16 % | 24 % | 36 % |
| 10 | Drake | 20 % | 28 % | 40 % |
| 24 | Drake | 27 % | 35 % | 47 % |
| 25 | Grand dragon | 30 % | 38 % | 50 % |
| 40 | Grand dragon | 33 % | 41 % | 53 % |
| 60 | Grand dragon | 40 % | 48 % | 60 % |

La part ci-dessus est celle des frappes. La brûlure ajoute `2 × la frappe du Dragon` sur 5 battements
toutes les 10 frappes, soit à peu près autant que ses frappes : sur la durée, l'apport réel est donc
proche du double de la part (jusqu'à environ +120 % au maximum).

Une sauvegarde d'avant (niveau payé en or) reprend la taille qu'elle avait : niveau 1 à 9 donne 3 boss,
10 à 24 donne 10, 25 et plus donne 25.

**Cavalier.** Dès l'éclosion, une des cinq troupes débloquées peut monter sur son dos, depuis sa
ligne de la Caserne. Le choix est gratuit et se change à tout moment ; toucher le cavalier assis le fait
descendre. Il est gardé à la Croisade et à la Légende. Sur un œuf, ou tant que sa troupe est
reverrouillée, il n'est pas en selle et n'a aucun effet. Les effets valent en direct et au rattrapage.

| Cavalier | Effet |
|---|---|
| Paysan | chaque temps de brûlure fait lâcher 5 % de l'or de l'ennemi (1 au moins), en plus de la récompense |
| Soldat | la brûlure dure 8 battements au lieu de 5 |
| Chevalier | la brûlure ignore toute l'armure de l'ennemi |
| Champion | au souffle, un tirage avec la chance de critique du jeu ; réussi, la brûlure est multipliée par le multiplicateur critique, 3 au plus |
| Paladin | chaque souffle retire 2 s à chaque recharge en cours, jamais sous la fin de l'effet actif |

Le simulateur ne débloque jamais le Dragon : il est hors du banc.

**Place à l’écran.** Le Dragon a sa case à lui dans le bloc de combat : il ne recouvre ni troupe, ni
étendard, ni ennemi, ni texte, ni bouton, et sa présence ne déplace rien. Il porte un liseré clair
pour se détacher de tous les décors. Entre 901 et 1040 px de large, la place manque : il y est petit.

## La Horde

Ouverte après la première Légende. Quand le coup de l'armée sur un ennemi d'une vague normale atteint sa
vie maximale, les vagues normales restantes (au moins 2) arrivent en un seul ennemi. Rien à acheter. La
frappe à la main, le Châtiment, la Charge et la Jacquerie ne la déclenchent pas.

- **Vie et or** : la somme des vagues réunies. La Horde prend le type, l'armure et le nom du premier ennemi.
- **Compteurs** : chaque vague réunie compte (vagues de la Croisade et de la partie, quêtes, succès).
- **Ennemi d'or** : un tirage par vague réunie, le filon se poursuit, chaque vague dorée paie son multiple.
- **Reliques** : les vagues normales n'en donnent pas, rien ne change.
- **Sablier** : le verre vaut 12 s par vague réunie.
- **Arrivée** : l'armée laisse passer un battement, le temps de voir la Horde. Pas en rattrapage.
- **Tout le reste** (critique, rythme, annonce des Cieux, brûlure du Dragon, Moisson, achèvement) la
  traite comme un seul ennemi. La Jacquerie la piétine si elle arrive sur une vague multiple de 5.
- **Visiteurs** : l'oie et la colombe paient d'après l'or d'un seul ennemi, pas de la Horde.

Le simulateur ne passe jamais de Légende : la Horde est hors du banc.
