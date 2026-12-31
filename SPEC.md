# Idle Crusade — Spec produit

> Idle game de combat médiéval en navigateur. Statique, déployé sur GitHub Pages :
> <https://etienne-bernoux.github.io/Idle-Crusade/>
>
> Ce document décrit **le quoi et le pourquoi**. Le découpage en versions et leur état vivent dans
> [docs/ROADMAP.md](docs/ROADMAP.md), les tickets dans [docs/BACKLOG.md](docs/BACKLOG.md),
> les formules d'équilibrage dans [docs/DESIGN.md](docs/DESIGN.md), et les plans d'implémentation
> par US dans [docs/plans/](docs/plans/).

## Vision en une phrase

Tu construis ton armée, elle se bat seule contre des hordes médiévales. Tu pushes vers de nouvelles zones, tu loots des reliques sur les boss, et tu pars en croisade pour reset et devenir plus fort à chaque cycle.

## Pillars

1. **L'idle est central.** Le combat est le moteur narratif, pas le cœur tactique du gameplay.
2. **Pas de tactique.** Auto-battler simple, 1 ou 2 actions actives au plus.
3. **La satisfaction du prestige.** Reset = puissance, le hook long terme.
4. **Statique et autonome.** Site statique sans backend, déployé sur GitHub Pages.

## Boucle de gameplay

```
Frappe à la main / Troupes ──> combattent la zone actuelle ──> Or
Or ──> recrute et améliore les troupes
Boss de fin de zone ──> zone suivante + Relique
[Prestige] Croisade ──> reset Or/Troupes/Zones, conserve Reliques + Points de Gloire
Points de Gloire ──> Arbre de Gloire (permanent)
[Zone 10] Légende ──> reset Gloire et Arbre, Panthéon permanent
```

## Mécaniques

### Ressources

| Ressource           | Description                              | Reset au prestige ? |
|---------------------|------------------------------------------|---------------------|
| Or                  | Monnaie principale, drop des combats     | Oui                 |
| Reliques            | Équipement permanent (drop boss)         | Non                 |
| Points de Gloire    | Monnaie de prestige                      | Non (la Légende, si) |
| Points de Légende   | Monnaie de la Légende                    | Non                 |

### Troupes

Cinq tiers, débloqués progressivement. Chaque achat fait monter le coût (×1.15 par unité, façon Cookie Clicker).

| Tier | Nom        | Coût base | DPS de base | Déblocage                          |
|------|------------|-----------|-------------|------------------------------------|
| 1    | Paysan     | 10        | 2,5         | Disponible dès le départ            |
| 2    | Soldat     | 100       | 20          | Zone 2 atteinte                     |
| 3    | Chevalier  | 1 000     | 250         | Zone 4 atteinte (boss du Château battu) |
| 4    | Champion   | 10 000    | 2 500       | Nœud « Adoubement du Champion » de l'Arbre |
| 5    | Paladin    | 100 000   | 31 250      | Nœud « Ordre des Paladins » de l'Arbre (US 48) |

> Les nombres sont des bases pour le design ; l'équilibrage chiffré final vit dans `docs/DESIGN.md`.

### Combat

- Auto-battler. Tick logique : **1 tick / 800 ms** (animations en CSS, indépendantes). Un catch-up tick rattrape les ticks dus quand l'onglet a été throttlé.
- Stats agrégées de l'armée (DPS total) vs PV de la cible.
- Une vague = un ennemi ; la dernière vague de la zone est le boss.
- Sans armée, seul le clic sur l'ennemi fait des dégâts (la Frappe).
- La Frappe se joue **en rythme** : un anneau se referme sur l'ennemi à chaque battement de 800 ms. Un clic
  au bon moment porte ×3, plus une part du coup de l'armée, et fait monter une cadence qui retombe peu à peu.
  Marteler rapporte moins que tenir le rythme, et garder le doigt appuyé ne fait rien.
- Le **Tambour de guerre** a quatre crans, ouverts par les boss des zones 3, 8 et 13 (le premier est acquis) :
  la frappe grandit avec l'armée, l'armée charge un coup de plus, une onde de choc traverse l'armure, puis
  la Transe donne 10 points de critique à toute l'armée. Ne jamais cliquer ne coûte rien.
  L'écran des statistiques donne les deux valeurs du clic, hors du rythme et en rythme.
- Vague morte → vague suivante (fade out / respawn).
- Boss mort → zone débloquée + drop de Relique aléatoire.
- L'armée n'a pas de PV (on simplifie). Mort possible uniquement dans les modes futurs.

### Améliorer les troupes

En or, pendant un run : chaque troupe a **un seul** entraînement, en douze niveaux. Chaque niveau la
renforce. Aux niveaux 4, 8 et 12, son **rôle évolue** : il change de nom, rapporte davantage à l'armée et
gagne une technique visible au combat (critique assuré, double frappe, armure percée, ennemi achevé,
jugement des boss). La fiche annonce toujours la prochaine évolution, et une scène la célèbre.
L'entraînement part avec la Croisade ou la Légende.

Une **troupe de Légende**, débloquée 100 points de Légende, ouvre pour sa troupe les niveaux 13 à 16, payés
en or. Au niveau 16 : quatrième étoile, nouveau costume et un pouvoir qui se voit sur le champ de bataille.
Le déblocage est gardé pour toujours, les niveaux repartent comme les autres. Voir `docs/DESIGN.md`
§ Troupes de Légende.

### Compagnonnages

En or, pendant un run : un Compagnonnage lie deux troupes. Il s'ouvre quand les deux sont débloquées
et comptent au moins **10** recrues chacune, se scelle une fois et part avec la Croisade ou la Légende.
La plus ancienne des deux troupes y gagne beaucoup, la plus récente un peu, et personne d'autre : le
Paysan reprend de la valeur à chaque nouvelle troupe. La Caserne liste les paires (portraits, seuil,
prix, gain) et les deux rangs liés marchent sous un fanion commun sur le champ de bataille.

### Carrefour

À l'entrée d'une zone, trois voies sont proposées pendant 12 s, avec une barre de temps. Sans choix,
la voie directe est prise et annoncée. À partir de la zone 11, sauf sous un Serment, au Néant ou devant un
boss qui paie le Trésor du tour, Le col étroit remplace un des deux paris : moins de soldats, moins de sable, une relique légendaire au boss. La voie prise et le Vœu en cours restent nommés sous le nom de
la zone.

### Actifs

Cliquables, à effet immédiat ou court, avec cooldown.

| Actif | Effet | Durée | Cooldown | Ouvert à |
|---|---|---|---|---|
| 📯 Cri de Guerre | ×2 dégâts | 10 s | 25 s | zone 1 |
| 🧪 Potion de Rage | +40 points de critique | 8 s | 40 s | zone 2 |
| 🗡️ Percée | ignore l'armure | 12 s | 50 s | zone 3 |
| 💰 Ferveur | ×3 or | 15 s | 60 s | zone 4 |
| ⚡ Châtiment | L'équivalent de 15 coups d'armée, instantanément | instantané | 75 s | nœud « Foudre du Ciel » de l'Arbre (US 48) |

> **La Potion de Soin est retirée (US 23).** Elle promettait de restaurer des PV que l'armée n'a pas
> (cf. § Combat) ; lui en donner aurait introduit la mort, donc le soft-lock, dans un jeu conçu sans.
> Remplacée par la Potion de Rage, qui exploite les critiques d'US 22.

Chaque actif exploite un levier **différent** (dégâts, critique, armure, économie) et se débloque à un
palier distinct. Les nœuds « cooldown des actifs » de l'Arbre portent sur tous ; les bonus de durée du
Cri ne portent que sur lui.

### Zones

Progression linéaire. Chaque zone = N vagues, la dernière étant le boss.

Après la première Légende, quand l'armée abat un ennemi d'un seul coup, les vagues normales restantes
arrivent ensemble : **la Horde**, un seul combat, vie et or additionnés. Voir `docs/DESIGN.md` § La Horde.

| #  | Zone               | Vagues | PV / vague | PV boss | Or / vague |
|----|--------------------|--------|------------|---------|------------|
| 1  | Forêt Sombre       | 10     | 50         | 500     | 5          |
| 2  | Ruines             | 12     | 300        | 3 000   | 25         |
| 3  | Château Hanté      | 14     | 1 800      | 18 000  | 100        |
| 4  | Cathédrale Profanée| 16     | 11 000     | 110 000 | 400        |
| 5  | Enfer              | 18     | 65 000     | 650 000 | 1 500      |

> Scaling : ×6 par zone sur PV/Or. Voir `docs/DESIGN.md` pour la formule.
>
> ⚠️ Cette table est le **cadrage initial**, pas la vérité. Les 5 zones sont livrées mais leurs
> valeurs ont bougé à l'implémentation (le boss de l'Enfer est à 1,8 M PV, pas 650 k). Les chiffres
> vivants sont le catalogue `ZONE_TEMPLATE` dans `src/lib/content.js` — on ne les recopie pas ici pour éviter
> deux sources de vérité.
>
> **Depuis US 18, ces 5 zones ne sont plus la fin du jeu mais des *thèmes* qui rebouclent en
> profondeur** : zone 6 = « Forêt Sombre II », etc. Il y a toujours une zone suivante. Voir
> `docs/DESIGN.md` § Zones sans fin.

**Au troisième tour, une règle** : zones 11 à 15, l'armée comptée, 400 soldats au combat et les autres
au camp, au choix du joueur. Le boss de la zone 15 paie le Trésor du tour (une relique légendaire et
un Ban de guerre) et toute l'armée revient.

Zones 16 à 20, le sablier : 12 s par ennemi, 60 s par boss ; verre vidé, l'ennemi reprend ses forces et
le verre double. Zones 21 à 25, les deux règles à la fois, puis le cycle recommence avec 400 places de
plus par tour. Le sable ne coule que pendant un combat regardé. Voir `docs/DESIGN.md` § Règles de tour.

### Reliques

- Drop garanti à la mort du boss de zone (sauf dans le Néant).
- Pool aléatoire pondéré (commun / rare / légendaire).
- Effets : +X% dégâts globaux, +Y% Or, +Z points de critique, Cri de Guerre plus long. 24 sortes, six par
  emplacement.
- Équipables : 4 slots (Arme, Armure, Bannière, Amulette).
- Conservées au prestige.
- Le sac compte une place par sorte de relique (même relique, même rareté). Trois communes ou trois rares
  non forgées d'une sorte fusionnent sans geste (une relique forgée ne fusionne jamais toute seule) ;
  deux légendaires en double se sacrifient pour un niveau de forge à la relique portée ; quand une sorte nouvelle dépasse la capacité, la plus faible fond en or. La capacité (30, 60 avec les
  deux Sacoches) passe à 90 avec le nœud Grand Coffre de l'Arbre.
- Trois légendaires de la même sorte proposent au sac une **mythique** : on la fond d'un toucher, une grande
  scène la montre. Elle porte le même bonus qu'une légendaire et **change une règle de tour**, un pouvoir par
  emplacement : la plaie de l'ennemi ne se referme qu'à moitié (arme), le sable gèle pendant une faille
  (armure), cent places de plus au combat par tour (bannière), le sable restant se garde en partie pour le
  verre suivant (amulette). Elle ne tombe jamais au butin, ne se sacrifie pas et ne fond jamais.
- Le sac compare chaque relique à celle de son emplacement (mieux, moins bien, pareil, autre effet,
  emplacement libre) ; en ranger une forgée demande de toucher deux fois.
- Quatre familles de quatre reliques, une par emplacement. Porter deux puis quatre pièces d'une famille
  change un geste : les oiseaux, le Pas de tir, la Frappe en rythme ou l'annonce du boss. Voir
  `docs/DESIGN.md` § Familles de reliques.
- L'écran principal ne montre que les reliques portées et leur forge. Le sac a son écran : candidates
  rangées par emplacement (les meilleures d'abord), relique portée en vue, sacrifice, places prises sur la
  capacité, et des filtres par emplacement, rareté et « mieux » qui ne sont pas retenus.
- Le bouton du sac n'invite que si une relique y est meilleure que la portée (même effet, plus fort)
  ou attend un emplacement vide. Ouvrir le sac ne l'acquitte pas.

### Biomes

- Choisi au départ d'une Croisade, le biome multiplie les PV, l'or et la Gloire, et porte une règle.
- Cinq s'ouvrent avec le record de profondeur : Terres de Croisade, Terres Maudites (zone 5), Royaume des
  Ombres (7), Abîme Écarlate (9), Néant (11).
- Le sixième, Les Cieux en guerre, s'achète 100 points de Légende et se garde pour toujours. Chaque
  ennemi blessé y annonce une attaque à parer. Voir `docs/DESIGN.md` § Biomes.

### Prestige (Croisade)

- Disponible après 5 zones jouées dans le run (le boss de la zone 5 pour un départ en zone 1).
- La fenêtre garde ses boutons à l'écran, liste la chaîne de nœuds que la Gloire permettra d'acheter et
  replie les Serments, le biome de départ et les Vœux sous leur choix courant. Un point sur le bouton
  de l'Arbre signale un nœud à portée.
- Reset : Or, troupes et leurs améliorations, progression de zone.
- Conservé : reliques (équipées et en inventaire), Points de Gloire, Arbre de Gloire, Échos, niveau de la Frappe.
- Le record ouvre l'**Avant-garde** : repartir cinq zones sous le record de la Légende en cours, dans les
  Terres de Croisade, avec l'or des zones sautées. Le **départ choisi** de la Légende la remplace.
- La marche forcée majore la Gloire de la Croisade au prorata des zones franchies sur cette voie (×1,5 si toutes le sont).
- Gain de Gloire : selon les vagues vaincues et la profondeur, formule dans `docs/DESIGN.md` § Prestige.
- La Gloire se dépense dans l'**Arbre de Gloire** (`src/lib/tree.js`, 62 nœuds) : dégâts, or, reliques,
  Gloire, troupes ralliées en route, et les déblocages du Champion, du Paladin, du Châtiment et du recrutement automatique.
  - Chaque branche porte trois **Merveilles** et un ou deux nœuds qui changent une règle du combat et se
    voient dans la scène : ennemi d'or, charge de cavalerie, reliques en orbite, étendards plantés.
  - L'Arbre se découvre de proche en proche : les nœuds ouverts sont nommés, le voisin suivant est un
    « ? », le reste n'est pas dessiné. Une carte désigne le prochain nœud à acheter.
  - Sur ordinateur, c'est une étoile : le tronc au centre, quatre branches autour. Jusqu'à 900 px de
    large, l'Arbre montre une branche à la fois (cinq onglets, le tronc d'abord), qui pousse de bas en
    haut avec le nom de chaque nœud découvert et le prix de ceux à acheter. Il s'ouvre sur le prochain nœud.
  - Une branche complète ouvre son **Écho**, sans limite, sur le dernier anneau (à la cime de sa
    branche sur téléphone). Un bouton « Max » prend d'un geste tous les niveaux que la Gloire paie.
- **Serments de Croisade** (`src/lib/serments.js`), une fois l'Arbre de Gloire complet (le Grand Coffre ne compte pas) : au moment de
  partir, on peut jurer une contrainte et une zone à vaincre. Réussir donne un **Sceau**, une
  bannière plantée derrière l'armée pour toujours ; échouer ne coûte que cette Croisade.
  - Pèlerin : l'Arbre n'a plus d'effet (zones 13, 14, 15). Mains nues : les reliques n'ont plus
    d'effet (15, 16, 17). Solde : recrues un million de fois plus chères (10, 15, 17).
  - Le Sceau est en bois, en argent puis en or, et gagne jusqu'à trois étoiles au-delà.
  - Un Serment ou un Vœu, jamais les deux. Un Serment part de la zone 1, dans les Terres de Croisade.
  - Les Sceaux survivent à la Légende ; le Serment en cours, non.
  - **La bannière** : un étendard derrière l'armée se touche à tout moment, sans rien rapporter.
    Chaque Sceau lui apprend un oiseau (Pèlerin : aigle, Mains nues : corbeau, Solde : coq). Attrapé
    quand elle est libre, il s'y pose au lieu d'agir, et un toucher le relâche avec son effet normal.
    Elle n'en garde qu'un, se vide à chaque Croisade et à la Légende, et ne garde rien sous Serment.
    Le corbeau reste perché tant que toutes les compétences sont prêtes. Aucun bonus permanent. ✅
    Avec un Sceau en bois, l'oiseau non relâché s'envole à la chute du boss suivant ; en argent et en
    or, il reste jusqu'à la fin de la Croisade. L'or et ses étoiles n'ajoutent que du spectacle. ✅

### La Légende

La deuxième couche de prestige, ouverte à partir de la zone 10 : **2 points de Légende par zone** atteinte
au-delà de la neuvième.

- Reset : or, Gloire, Arbre de Gloire et Échos, Vœu, Serment, troupes et leurs améliorations,
  compagnonnages, progression de zone, biome.
- Conservé : reliques, Sceaux, Panthéon et points de Légende, record, déblocages achetés en points.
- L'écran a trois onglets : **Entrer**, **Troupes**, **Panthéon**.
- Le **Panthéon** a quatre voies (dégâts, or, effets des reliques, Gloire), chaque niveau coûte un point et
  multiplie par 1,2, ou par 1,3 une fois le Sacre acheté (1 000 points, une fois pour toutes, et l'écran de
  jeu change de visage). Achat par 1, 10, 100 ou au maximum. Les points placés peuvent être redistribués une
  fois par Légende.
- Ce que les points débloquent, 100 chacun : les cinq **troupes de Légende**, le **départ choisi** et le
  biome **Les Cieux en guerre**.
- **Départ choisi** : à chaque Croisade et à chaque Légende, choisir sa zone de départ, de la zone 1 jusqu'à
  cinq zones sous le record. L'or et les troupes des zones sautées sont là ; ces zones ne comptent pour
  repartir qu'après cinq boss. Un Serment part toujours de la zone 1.

### Save

- Format : JSON sérialisé, stocké en `localStorage` sous la clé `croisade.save`. ✅
- Autosave toutes les **10 s** (le cadrage disait 5 s), + une sauvegarde sur `beforeunload`. ✅
- Bouton manuel "Exporter / Importer" (code `IDLECRUSADE1:` en base64, écran de Réglages). ✅
- Trois parties séparées par appareil, choisies dans les Réglages ; la partie 1 garde la clé `croisade.save`, les deux autres `croisade.save.2` et `.3`. Changer de partie recharge la page. ✅
- Chaque partie peut être effacée, après confirmation nommant la partie ; effacer la partie en cours la fait repartir de zéro. ✅
- Le son (actif ou coupé, volume) vaut pour l'appareil, sous la clé `croisade.son`, et non par partie. ✅
- Un code importé dont les champs n'ont pas le bon type est refusé avant tout remplacement. ✅
- Au retour d'une absence d'au moins une minute (onglet en arrière-plan ou machine endormie), un résumé dit l'or, les ennemis et les zones gagnés ; il se ferme à la main ou après 12 secondes. ✅
- Serment en cours (`serment`) et records par Serment (`sceaux`) sont enregistrés dans chaque partie ; une ancienne sauvegarde se charge sans Serment ni Sceau. ✅
- Versionning du save (`SAVE_VERSION = 6`) avec défauts pour les champs absents (forward-compat). ✅

### Les Présages

Certains passants lancent un élan de quelques secondes (or ou armée multipliés), que le joueur
combine avec ses compétences ; la colombe revient tant qu'on l'attrape. L'écran se teinte, un grand
compte à rebours s'affiche et les chiffres grossissent : le moment se voit sans lire.

### Statistiques

Le bouton « Stats » de l'en-tête ouvre un écran qui suit le combat en direct et dit d'où vient
chaque chiffre : les dégâts de l'armée (force de chaque troupe, puis chaque bonus actif avec sa
source et son temps restant), la Frappe, les coups critiques, l'armure, l'or, la Gloire, les
reliques, l'ennemi en face, les compétences et les compteurs de toujours. Un bonus inactif n'est
pas listé. Le dernier chiffre de la chaîne est celui du combat.

### Le Pas de tir

Un moment qui se joue, ouvert pour toujours par la première victoire sur le boss de la zone 2. Un
bouton rond près de l'ennemi ouvre un écran de tir ; le combat continue dans un bandeau en haut.

- Une manche dure **12 s** : on touche des cibles qui surgissent, glissent et volent. Le centre paie
  plus que le bord, enchaîner double puis triple les points, une cible dorée vaut trois centres.
- Le score donne une **volée** : toute l'armée frappe de **×1,2 à ×2 pendant 30 s**, puis le Pas de tir
  se recharge en **2 min**. Rien d'autre n'est gagné, ni or ni Gloire.
- La volée se voit : pluie de flèches au retour puis à chaque coup, halo sur l'armée, compte à rebours.
- Toucher le bandeau, une annonce de boss ou un carrefour ramènent au combat. La manche reste en pause et se reprend.
- Ne rien toucher ne coûte rien : on rejoue aussitôt.
- La volée ne s'use pas jeu fermé, la recharge si. Une Croisade ou une Légende éteint la volée.

## Glossaire

- **DPS** : dégâts par seconde de l'armée agrégée.
- **Tick** : pas logique du moteur de jeu, un toutes les 800 ms.
- **Vague** : groupe de mobs entre deux respawns.
- **Boss** : ennemi unique en fin de zone, drop garanti.
- **Croisade** : nom du prestige.
- **Gloire** : monnaie meta du prestige.
- **Relique** : équipement permanent à effets passifs.
- **Vœu** : règle changée contre un renoncement, pour une Croisade, payée en Gloire.
- **Serment** : contrainte jurée pour une Croisade, avec une zone à vaincre.
- **Sceau** : trophée d'un Serment tenu, étendard permanent au-dessus de l'armée ; il apprend un oiseau à la bannière, sans aucun bonus permanent.
- **Volée** : renfort temporaire de toute l'armée, gagné au Pas de tir.

## Hors-périmètre (V1-V4)

- Multijoueur / leaderboards
- Versions mobiles natives
- Synchronisation cloud
- Microtransactions
- Musique de fond (les effets sonores sont livrés : fichiers générés, synthèse en repli)
