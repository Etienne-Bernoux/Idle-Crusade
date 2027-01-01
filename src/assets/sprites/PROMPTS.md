# Sprites — Prompts Nano Banana (recette validée)

## Recette

À chaque génération :
1. **Joindre une image de référence** = le sprite **Soldat** (canon du style chibi)
   - exception : pour le Soldat lui-même, le Paysan v3 (tunique cream, fond magenta) sert de seed initial
2. **Fond magenta solide `#FF00FF`** (Gemini ne fait pas de vraie transparence)
3. **Suffixe anti-watermark** : `no signature, no watermark, no logo`
4. **Format** : 1024×1024 pour les unités, 1024×512 pour les décors
5. **Orientation** : alliés en `3/4 view facing right`, ennemis en `3/4 view facing LEFT`
6. **Style chibi marqué** : tête ~30% du corps, contours noirs épais
7. Dépose le PNG en `src/assets/sprites/<nom>_raw.png`
8. Lance `python scripts/chroma_key.py --batch src/assets/sprites/` → produit `<nom>.png` propre, puis `npm run sprites` → `<nom>.webp`

## Art Bible

- Pixel art 16-bit, esprit Octopath Traveler / Stardew Valley combat
- Palette dark fantasy saturée mais lisible
- Lumière top-left
- Cadrage centré, marges minimales
- Posture idle de combat (statique, animations en CSS)

---

## 1. Paysan — `paysan_raw.png` (référence : Soldat)

```
Pixel art 16-bit sprite, single medieval peasant warrior, 3/4 view facing right,
body and head turned slightly to the right, holding a wooden pitchfork pointed
forward in idle combat stance, off-white cream linen tunic (NOT brown, light
beige color), brown leather belt, brown trousers, worn leather boots, dirty
determined face with tousled brown hair, character ~70% of canvas height,
SOLID FLAT MAGENTA BACKGROUND (#FF00FF, pure RGB 255 0 255, fill the entire
background, no checkerboard, no gradient, no transparency indicator), centered
composition, dark fantasy palette, top-left lighting, no text, no UI, no ground
shadow, no signature, no watermark, no logo, 1024x1024, clean alpha edges,
EXACT SAME ART STYLE as the reference image (the soldier sprite): same chibi
proportions head ~30% of body, same thick black contour line weight, same
palette family, same character design energy
```

## 2. Soldat — `soldat_raw.png` (référence : Paysan v3)

```
Pixel art 16-bit sprite, single medieval foot soldier, 3/4 view facing right,
body and head turned slightly to the right, holding a short steel sword in right
hand and a round wooden shield with iron rim in left hand, chainmail hauberk
over a red tunic, iron nasal helmet with chainmail coif, leather greaves and
worn boots, determined expression, character ~70% of canvas height,
SOLID FLAT MAGENTA BACKGROUND (#FF00FF, pure RGB 255 0 255, fill the entire
background, no checkerboard, no gradient), centered composition, dark fantasy
palette, top-left lighting, no text, no UI, no ground shadow, no signature,
no watermark, no logo, 1024x1024, clean alpha edges,
EXACT SAME ART STYLE as the reference image: same chibi proportions head ~30%
of body, same thick black contour line weight, same palette family
```

## 3. Chevalier — `chevalier_raw.png` (référence : Soldat)

```
Pixel art 16-bit sprite, single medieval armored knight on foot, 3/4 view
facing right, body and head turned slightly to the right, holding a longsword
pointed up over right shoulder, full plate armor with engraved details, deep
red surcoat with white heraldic cross emblem on chest, great helm with visor
down, iron gauntlets and sabatons, character ~75% of canvas height,
SOLID FLAT MAGENTA BACKGROUND (#FF00FF, pure RGB 255 0 255, fill the entire
background, no checkerboard, no gradient), centered composition, dark fantasy
palette with metallic silver / crimson red / steel blue accents, top-left
lighting, no text, no UI, no ground shadow, no signature, no watermark,
no logo, 1024x1024, clean alpha edges,
EXACT SAME ART STYLE as the reference image (the soldier sprite): same chibi
proportions head ~30% of body, same thick black contour line weight, same
palette family, same character design energy
```

## 4. Champion — `champion_raw.png` (référence : Soldat)

```
Pixel art 16-bit sprite, single legendary medieval champion warrior, 3/4 view
facing right, body and head turned slightly to the right, holding a massive
two-handed greatsword resting on right shoulder, ornate gold-trimmed black
plate armor with intricate engravings, long flowing crimson red cape behind,
golden crown circlet on great helm with visor up showing a fierce shadowed
face, character ~80% of canvas height, SOLID FLAT MAGENTA BACKGROUND (#FF00FF,
pure RGB 255 0 255, fill the entire background, no checkerboard, no gradient),
centered composition, dark fantasy palette with regal gold / obsidian black /
crimson, dramatic top-left lighting with subtle rim light on the armor,
no text, no UI, no ground shadow, no signature, no watermark, no logo,
1024x1024, clean alpha edges,
EXACT SAME ART STYLE as the reference image (the soldier sprite): same chibi
proportions head ~30% of body, same thick black contour line weight, same
palette family, same character design energy
```

## 5. Gobelin Maraudeur — `gobelin_raw.png` (référence : Soldat) — **facing LEFT**

```
Pixel art 16-bit sprite, single goblin marauder, 3/4 view FACING LEFT (the
opposite direction of the reference soldier), body and head turned slightly
to the left, hunched aggressive posture, mossy green skin, big pointed ears,
sharp yellow teeth visible in a snarl, holding a rusty crooked dagger in right
hand and a small battered wooden buckler in left hand, ragged dirty leather
scraps as armor, bone necklace, scrappy loincloth, character ~55% of canvas
height (smaller than human troops), SOLID FLAT MAGENTA BACKGROUND (#FF00FF,
pure RGB 255 0 255, fill the entire background, no checkerboard, no gradient),
centered composition, dark fantasy palette with mossy green / dirty brown /
rust, top-left lighting, no text, no UI, no ground shadow, no signature,
no watermark, no logo, 1024x1024, clean alpha edges,
EXACT SAME ART STYLE as the reference image (the soldier sprite): same chibi
proportions head ~30% of body, same thick black contour line weight, same
palette family, same pixel art rendering style
```

## 6. Forêt Sombre (background) — `foret_raw.png` (référence : Soldat)

> ⚠️ Pour les décors : **ne pas utiliser le batch `chroma_key.py`** tel quel
> — il efface un coin de 200×200 px qui sera visible. À retoucher manuellement
> ou à régénérer en cropping la watermark hors du cadre.

```
Pixel art 16-bit landscape background, dark medieval forest at twilight,
dense black silhouetted gnarled trees, pale crescent moonlight filtering
through grey-blue fog, dirt forest path running across the lower third,
fireflies and atmospheric mist, no characters, no text, ominous mood, dark
blue-purple-charcoal palette with slight teal moonlight highlights,
1024x512 horizontal landscape, lower third left clear for combat sprites,
no signature, no watermark, no logo,
SAME ART STYLE FAMILY as the reference soldier sprite: same pixel grain,
same black outline philosophy on key elements, same color palette tone
```

## 7. Bestiaire et décors des Terres de Croisade (US 47) — Z Image

29 ennemis et 4 décors générés avec **Z Image** (Higgsfield CLI, 0,15 crédit l'image). Ce modèle
n'accepte ni image de référence ni fond transparent, et **ignore la consigne de fond magenta** : il
rend un dégradé avec une ombre au sol, donc `chroma_key.py` ne s'applique pas. La recette qui tient
est un **fond blanc** détouré par `scripts/cutout-sprite.mjs`.

Gabarit d'un ennemi (`--aspect_ratio 1:1`), `<sujet>` étant la seule partie qui change :

```
Pixel art 16-bit game sprite, one single <sujet>, full body, 3/4 view facing LEFT,
chibi proportions with big head, thick black pixel outline around the whole character,
chunky visible pixels, retro SNES JRPG enemy sprite, dark fantasy palette, top-left lighting,
character centered and filling 80% of the canvas, isolated on a PLAIN PURE WHITE BACKGROUND,
flat white studio backdrop, no ground, no floor, no cast shadow, no gradient, no text, no UI,
no signature, no watermark, no logo
```

Gabarit d'un décor (`--aspect_ratio 16:9`) :

```
Pixel art 16-bit landscape background, <lieu>, no characters, no text, ominous mood,
chunky visible pixels, black outlines on key elements, retro SNES JRPG battle background,
lower third left clear for combat sprites, no signature, no watermark, no logo
```

Trois pièges rencontrés, tous réglés dans le sujet du prompt plutôt qu'au détourage :

- **Un sujet « accroupi », « rôdant » ou « à genoux » fait apparaître une dalle grise** soudée au
  personnage, que le détourage ne peut pas séparer. Écrire « standing », « flying in mid-air » ou
  « jumping in mid-air ».
- **Un sujet décrit comme sombre sur toute la ligne donne une image noire.** Nommer une couleur
  claire et saturée (« bright cyan-blue », « bright crimson red »).
- **Le fond rendu est parfois gris, pas blanc.** `cutout-sprite.mjs` cale donc son seuil sur la
  luminosité réelle de la première ligne de l'image.

```bash
node scripts/cutout-sprite.mjs <nom>_raw.png src/assets/sprites/<nom>.png [--holes] [--solo]
npm run sprites
```

`--holes` retire les poches de fond blanc enfermées (entre des ailes, entre des jambes), `--solo`
ne garde que le plus gros morceau (ombre détachée, second personnage). Un décor ne se détoure pas :
copier le `_raw.png` sous son nom final, `npm run sprites` le ramène à 910×512.

---

## Bestiaire et décors des Terres Maudites

Mêmes gabarits Z Image que la section 7. Le texte ci-dessous est le `<lieu>` des cinq premiers et le
`<sujet>` des trente suivants. `maudites_corbeau` a été retourné horizontalement après détourage.

- `maudites_marais` : putrid cursed swamp, stagnant bright acid-green water, rotting mangrove roots, drowned dead trees, giant pale green mushrooms, bubbling mud, sickly yellow-green mist, murky olive sky
- `maudites_potence` : desolate gallows field at dusk, several large wooden L shaped gibbets each with one diagonal brace and a thick rope noose loop hanging from the beam, dry yellow grass, leaning grave stakes, burnt orange and ochre sky with a huge pale moon
- `maudites_verger` : petrified orchard landscape, two rows of bare stone-grey fruit trees with twisted branches, hanging glowing amber fruits, cracked dry brown earth with a few dry grass tufts, warm amber twilight sky
- `maudites_necropole` : sunken necropolis half flooded by deep teal water, drowned stone tombs, broken egyptian style obelisks and columns, glowing turquoise lanterns, pale blue shafts of light
- `maudites_coeur` : heart of an ancient curse, huge pulsating magenta crystal heart embedded in a cavern of twisted flesh-like roots, glowing purple veins across the ground, crimson and violet sky
- `maudites_noye` : bloated drowned zombie standing upright, swollen pale turquoise skin, bright green seaweed hanging from head and arms, torn yellow fisherman rags, water dripping
- `maudites_sangsue` : giant leech monster with only one head, one thick curved body shaped like a comma, standing upright on its tail, glossy bright purple and magenta segmented skin, one round sucker mouth full of tiny teeth at the top, one tail at the bottom
- `maudites_crapaud` : venomous giant toad standing up on its four legs, bright lime-green skin covered with orange poison warts, big yellow eyes, wide mouth
- `maudites_moustiques` : compact swarm of three big mosquitoes flying together in mid-air as one cluster, bright red swollen abdomens, pale cyan wings, long needle snouts, angry eyes
- `maudites_racine` : strangling root monster standing upright on root legs, twisted bright green vines and tan roots forming a creature, long looping tendril arms, glowing yellow eyes
- `maudites_mere_marais` : huge swamp mother boss, enormous regal toad witch standing upright, bright emerald green skin, crown of pink water lilies and reeds, orange belly, holding a gnarled staff, glowing yellow eyes
- `maudites_pendu` : undead skeleton villager standing upright, a cut frayed rope noose loosely around its neck, tilted skull, bright blue patched tunic, creaking bony arms
- `maudites_corbeau` : carrion crow flying in mid-air with wings spread, glossy bright violet and blue feathers, bare pink head, big yellow beak, red eye
- `maudites_bourreau` : decapitated headless knight body standing upright, absolutely no head and no hood, flat neck stump with a bright green ghostly flame rising above the shoulders, bright crimson red tunic, brown leather apron, holding a large double-bladed axe
- `maudites_epouvantail` : living scarecrow standing upright, bright orange pumpkin head with glowing yellow grin, straw bursting from a patched blue shirt, pointed brown hat, holding a sickle
- `maudites_chien` : undead skeleton hound standing on four legs, only bare ivory bones, clearly visible rib cage with empty gaps, bare dog skull with long jaw and sharp teeth, bony spine and bony tail, bright red spiked collar, glowing turquoise eye sockets
- `maudites_grand_bourreau` : giant grand executioner boss standing upright, bright scarlet red hood with glowing yellow eyes, massive muscular body, black leather straps with gold buckles, holding an enormous golden-edged axe
- `maudites_arbre` : screaming tree monster standing on root legs, warm orange-brown bark, wide open howling mouth, hollow glowing yellow eyes, branch arms raised, a few bright red leaves
- `maudites_ronce` : carnivorous bramble plant monster standing upright, big bright crimson rose bulb head with sharp white fangs, green thorny vines as arms and legs
- `maudites_guepes` : giant angry wasp flying in mid-air, bright yellow and black striped body, orange wings, huge red eyes, long stinger, with two small wasps close beside it
- `maudites_seve` : corrupted sap slime monster standing upright, glossy translucent bright amber orange goo body, purple bubbles inside, two round glowing eyes, dripping arms
- `maudites_berger` : petrified old human shepherd man statue come alive standing upright, sandy beige cracked stone skin, long carved stone beard, wide brimmed stone hat, bright green moss patches, bright red scarf, holding a wooden shepherd crook, glowing cyan eyes
- `maudites_chene` : gigantic ancient oak treant boss standing on thick root legs, massive golden-brown trunk, wise angry face with glowing emerald eyes, crown of bright autumn orange leaves, huge branch fists
- `maudites_momie` : waterlogged mummy standing upright, soaked pale turquoise bandages unraveling, bright teal glowing eyes, green algae, water dripping
- `maudites_pretre` : drowned undead priest standing upright, bright royal blue soaked robes with gold trim, tall mitre hat, pale green skin, holding a golden staff with a glowing turquoise orb
- `maudites_anguille` : spectral eel flying in mid-air in an S shaped curve, glowing bright cyan translucent body, yellow lightning fins, sharp teeth
- `maudites_statue` : weeping stone guardian statue standing upright, light blue-grey marble body, bright turquoise water streaming from its eyes and cracks, golden egyptian collar
- `maudites_cloche` : haunted funeral bell monster flying in mid-air, big shiny bronze gold bell with an angry face, glowing violet eyes, purple ribbons, clapper like a tongue
- `maudites_pharaon` : submerged pharaoh boss standing upright, bright gold and lapis blue striped headdress, turquoise mummy skin, glowing eyes, holding a golden scepter, green seaweed draped on shoulders
- `maudites_pourriture` : avatar of rot monster standing upright, lumpy bright chartreuse green mass with purple pustules, many yellow eyes, stubby legs and arms
- `maudites_chimere` : deformed chimera standing on four legs, orange lion body, purple goat head with curved horns, green snake tail, one small bat wing
- `maudites_aberration` : crawling aberration insect monster standing tall on many long legs, glossy bright reddish-brown cockroach shell, long antennae, too many glowing green eyes
- `maudites_echo` : plague ghost flying in mid-air, floating bright toxic green spectral skull wearing a white plague doctor beak mask, tattered purple wisps trailing
- `maudites_gardien` : festering guardian knight standing upright, bright rusty orange armor oozing lime green slime, large round shield with a purple eye, spiked mace
- `maudites_plaie` : primal curse boss, towering standing demon made of magenta corrupted flesh, one huge glowing yellow eye in its chest, crown of purple crystal horns, long clawed arms
## 8. Bestiaire et décors du Royaume des Ombres

35 images Z Image, gabarits de la section 7. La colonne donne le `<lieu>` (`ombres_fond_*`) ou le `<sujet>`.

Retouches après détourage : `--solo` sur `ombres_ombre_portee`, `ombres_souffleur` et `ombres_applaudissement` ; miroir horizontal (orientation à gauche) sur `silhouette`, `murmure`, `double`, `eclat`, `scribe`, `encre`, `souffleur`, `absence` et `echo` ; `ombres_page` recadré sur la créature (260, 790, 1060×890) avant détourage, Z Image l'ayant posée sur une feuille et un fond sombre.

| Fichier | Texte |
|---|---|
| `ombres_fond_seuil` | threshold of twilight, a tall ancient stone gateway standing open onto a violet dusk sky, bright orange last glow on the horizon, glowing cyan lanterns, purple mist over a flagstone path |
| `ombres_fond_galerie` | gallery of reflections, a long hall lined with tall ornate silver mirrors glowing bright teal and cyan, polished dark marble floor reflecting pale light, cracked glass shards |
| `ombres_fond_bibliotheque` | silent ancient library, towering wooden bookshelves with colourful book spines, floating loose pages, warm amber candlelight and pale moonlight from a high arched window |
| `ombres_fond_theatre` | empty old theatre stage, heavy crimson red velvet curtains, a single bright white spotlight beam, gilded balconies with empty seats, violet haze |
| `ombres_fond_nuit` | absolute night, an endless deep indigo starless void with a huge eclipsed moon ringed by a bright violet corona, broken floating stone platforms with pale cyan glowing edges |
| `ombres_voile` | living veil, a floating ghostly sheet of billowing translucent bright violet fabric with two glowing cyan eyes, flying in mid-air |
| `ombres_silhouette` | mute silhouette man, a standing slender indigo blue shadow person with no mouth, bright cyan glowing rim light around his body and two white eyes |
| `ombres_chat` | night cat monster standing on four legs, rich violet purple fur with bright cyan rim light, big glowing yellow eyes, raised curved tail |
| `ombres_lanterne` | possessed lantern monster, the monster is only a floating bright golden brass lantern itself, with two angry glowing cyan eyes and a toothy mouth on its glass, a small curl of lavender smoke on top, no animal, no hands, flying in mid-air |
| `ombres_murmure` | whisper spirit, a small floating wisp creature shaped like a swirl of bright pink and violet mist with a big whispering mouth and small glowing eyes, flying in mid-air |
| `ombres_gardien_seuil` | guardian of the threshold boss, a huge standing armored sentinel in bright violet and gold armor carrying a giant golden key, a glowing cyan doorway emblem on his chest |
| `ombres_reflet` | hostile mirror monster, an ornate golden framed oval standing mirror with a snarling bright cyan face inside the glass and two small clawed legs, the mirror is the whole body, standing |
| `ombres_double` | inverted doppelganger swordsman, one standing warrior with colour-inverted look, bright white and turquoise skin, magenta armor, glowing eyes, holding a sword |
| `ombres_eclat` | sharp shard creature, a floating jagged bright cyan crystal shard with a single fierce eye and small pointed claws, flying in mid-air |
| `ombres_ombre_portee` | cast shadow monster, a standing tall violet shadow blob with long clawed arms, bright magenta rim light, glowing white eyes and toothy grin |
| `ombres_verre` | hungry glass creature, a standing golem made of bright blue translucent stained glass panes with a huge open mouth full of sharp glass teeth |
| `ombres_ton_reflet` | your own reflection boss, one standing knight made of shining silver mirror glass with bright cyan cracks and a turquoise cape, holding a mirrored sword |
| `ombres_grimoire` | snapping grimoire monster, a flying bright crimson red spellbook open like jaws with sharp white teeth and golden clasps, flying in mid-air |
| `ombres_scribe` | blind scribe, a standing old monk in a bright mustard yellow robe with a red blindfold over his eyes, holding a giant white quill and a scroll |
| `ombres_encre` | living ink creature, a standing glossy bright royal blue ink slime monster with dripping arms, white glowing eyes and a golden pen nib on its head |
| `ombres_page` | living paper monster, one single loose blank sheet of bright ivory parchment paper with no writing, curled corners, the sheet itself has two angry red eyes and a jagged grinning mouth, two tiny paper wings, no animal, no body under the paper, flying in mid-air |
| `ombres_chandelier` | walking candelabrum monster, the monster body is a bright gold three branched candelabrum itself with orange flames, an angry face on its central stem, four curved brass legs, no other creature, standing |
| `ombres_bibliothecaire` | eyeless librarian boss, a tall standing librarian with smooth face with no eyes, long bright emerald green robe, stacked colourful books on his back, holding a golden lamp |
| `ombres_masque` | smiling theatre mask monster, a floating bright white and gold comedy mask with a wide grin and flowing magenta ribbons, flying in mid-air |
| `ombres_marionnette` | broken marionette puppet, one single wooden jester doll with one head, loose dangling cut red strings on its wrists, bright turquoise and pink jester costume, jointed wooden limbs, no stick, no pole, standing |
| `ombres_applaudissement` | clapping hands icon creature, just two huge white cartoon gloves with bright red cuffs smacking palm against palm, a big yellow star burst at the contact point, nothing else, flying in mid-air |
| `ombres_rideau` | red curtain monster, a standing creature made of draped bright scarlet red theatre curtain cloth with golden tassels, two big glowing yellow eyes and two long wrapping fabric arms |
| `ombres_souffleur` | ghost theatre prompter, a floating pale cyan ghost with small round glasses holding an open red script book and a finger to its lips, flying in mid-air |
| `ombres_premier_role` | lead actor boss, a tall standing phantom performer in a bright purple and gold tailcoat with a red cape, white half mask and a golden star sceptre |
| `ombres_absence` | absence creature, a standing humanoid shaped hole made of deep indigo starry space with a thick bright white glowing outline |
| `ombres_faim` | shapeless hunger monster, a floating amorphous bright violet blob with a giant round mouth full of white teeth and pink tongue, many small eyes, flying in mid-air |
| `ombres_echo` | reversed echo spirit, a floating bright turquoise spirit surrounded by concentric glowing sound rings, head turned backwards, flying in mid-air |
| `ombres_froid` | living cold elemental, a standing creature made of bright icy light blue crystals with white frost spikes and glowing blue eyes |
| `ombres_regard` | inverted gaze monster, one single giant floating eyeball with a bright golden iris, white sclera and violet tentacles, flying in mid-air |
| `ombres_celle_qui_eteint` | boss sorceress who snuffs out light, a tall standing pale woman with long flowing bright violet hair, silver moon crown, indigo gown with glowing cyan trim, holding a golden candle snuffer staff |

---

## Pipeline

```bash
# Une fois tous les *_raw.png déposés :
python scripts/chroma_key.py --batch src/assets/sprites/

# Pour un sprite seul :
python scripts/chroma_key.py src/assets/sprites/<nom>_raw.png src/assets/sprites/<nom>.png

# Puis conversion en WebP :
npm run sprites
```

Le script :
- Retire le fond magenta (tolérance ±60 sur RGB)
- Efface un coin 200×200 px en bas-droite (watermark Gemini)
- Sort un PNG avec vrai canal alpha

## Troupes au rang final

Une image par troupe, `<id>_final`, montrée quand son rôle atteint le rang 3. **Nano Banana 3** (Higgsfield
CLI, `nano_banana_3`, `--aspect_ratio 1:1 --resolution 1k`, 0,5 crédit l'image) : il accepte une image de
référence et respecte le fond magenta. La référence est le sprite de base de la troupe, posé sur un fond
`#FF00FF` en 1024×1024. Détourage par `chroma_key.py`, puis `npm run sprites`.

```
Redraw the character of the reference image as his final, most glorious evolution. It must clearly
be THE SAME <nom> character, promoted to a legendary rank. <sujet>. The new equipment must be big,
simple and readable at 32 pixels. Full body, feet visible, 3/4 view facing RIGHT exactly like the
reference, same body size and same feet position in the picture as the reference, nothing cropped by
the edges. EXACT SAME ART STYLE as the reference image: pixel art 16-bit sprite, same chunky pixel
size, same chibi proportions, same thick black contour line, same palette family, top-left lighting.
SOLID FLAT MAGENTA BACKGROUND (#FF00FF, pure RGB 255 0 255, fill the entire background, no gradient,
no glow on the background), no magenta, pink or purple on the character, no text, no UI, no ground
shadow, no signature, no watermark, no logo
```

| Fichier | `<nom>` | `<sujet>` | Essais |
|---|---|---|---|
| `paysan_final` | peasant | Keep the tousled brown hair, the same bare determined face, the off-white cream linen tunic, the brown trousers and boots, the same pose with the fork held in both hands pointing forward to the right. Upgrade: the wooden fork becomes a big heroic war fork with large thick shining GOLD prongs, a flowing bright OCEAN BLUE cape behind his back shaped like a breaking wave with a white foam edge, a bright blue headband with its knot flying behind, a shiny steel shoulder plate and a wide golden belt buckle | 1 |
| `soldat_final` | foot soldier | Keep the same face, the chainmail, the short steel sword and the round shield, the brown boots, the same pose. Upgrade: the iron helmet gets a tall bright CRIMSON RED legionary horsehair crest running front to back and golden trim, the round shield becomes bigger, bright red with a thick golden rim and a golden eagle boss in its centre, golden shoulder plates, a bright red cape behind his back | 1 |
| `chevalier_final` | armored knight | Keep the closed great helm, the silver plate armor, the crimson red tabard with the white cross, the longsword resting over his shoulder, the same pose. Upgrade: the sword blade becomes a big solid bright YELLOW blade shaped like a jagged lightning bolt with a thick black outline, a tall ELECTRIC BLUE feather plume on top of the helm, a flowing electric blue cape behind his back, polished silver armor with golden edges and big golden shoulder plates | 2 |
| `champion_final` | black armored champion | Keep the obsidian black plate armor with gold trim, the open black helmet with the same fierce face, the crimson red cape, the greatsword resting over his shoulder, the same pose. Upgrade: a VERY LARGE rectangular royal BANNER in bright vivid scarlet red with a very thick bright golden border and one simple big golden lion, flying behind him to the left on a tall golden pole fixed on his back and rising well above his head, a big bright pointed GOLDEN CROWN on the helmet, big bright solid GOLD shoulder plates and a bright GOLD breastplate over the black armor, a thick white fur collar on the crimson cape | 2 |
| `paladin_final` | holy paladin | Keep the white and gold plate armor, the winged golden helmet with the same face, the golden war hammer held upright, the blue shield with the golden sun, the blue cape, the same pose. Upgrade: two big wide open white angel WINGS with golden feather tips spread behind his back, a large thick solid GOLDEN HALO ring with a black outline behind his head, a bigger bright golden hammer head with a white sun engraved on it, more gold on the armor | 2 |

Deux pièges :

- **Un objet « glowing » déborde sur le magenta** et laisse une frange rose au détourage. Pour le chevalier et
  le paladin, la phrase suivante est ajoutée à la fin du prompt :
  `NO GLOW, NO AURA, NO LIGHT HAZE, NO TRANSPARENCY anywhere: every element is opaque with hard pixel edges and a thick black outline, directly against the flat magenta`.
- **Le paladin a un grain plus fin que les autres** : à 512 px il pèse 65 Ko. Son profil dans
  `optimize-sprites.mjs` le sort en 384 px q75.

## Troupes de Légende

Une image par troupe, `<id>_legende`, montrée quand son amélioration de Légende est achetée. Même modèle,
même détourage et même gabarit que les troupes au rang final ; la référence est cette fois l'image
`<id>_final`, posée sur `#FF00FF` en 1024×1024.

```
Redraw the character of the reference image as his legendary mythical form. It must clearly be THE SAME <nom> character, promoted beyond legend. <sujet>. The new equipment must be big, simple and readable at 32 pixels. Full body, feet visible, 3/4 view facing RIGHT exactly like the reference, nothing cropped by the edges. EXACT SAME ART STYLE as the reference image: pixel art 16-bit sprite, same chunky pixel size, same chibi proportions, same thick black contour line, same palette family, top-left lighting. SOLID FLAT MAGENTA BACKGROUND (#FF00FF, pure RGB 255 0 255, fill the entire background, no gradient, no glow on the background), no magenta, pink or purple on the character, no text, no UI, no ground shadow, no signature, no watermark, no logo. NO GLOW, NO AURA, NO LIGHT HAZE, NO TRANSPARENCY anywhere: every element is opaque with hard pixel edges and a thick black outline, directly against the flat magenta
```

| Fichier | `<nom>` | `<sujet>` | Essais |
|---|---|---|---|
| `paysan_legende` | peasant | Keep the tousled brown hair, the same determined face, the off-white cream linen tunic, the brown trousers and boots. Upgrade into the leader of a peasant uprising: a very large wide-brimmed yellow STRAW HAT, a big bright ORANGE-RED scarf and short ragged crimson cape, a huge burning TORCH with a big solid orange and yellow flame raised high in his back hand, a big iron three-pronged war pitchfork in the front hand pointing forward to the right | 1 |
| `soldat_legende` | foot soldier | Keep the same face, the chainmail, the red tunic, the brown boots. Upgrade into the master of spears: a VERY LONG golden SPEAR held upright that rises well above his head with a big broad leaf-shaped blade, a quiver of three more long spears strapped on his back fanning out behind him, an emerald GREEN cape, a polished bronze muscle breastplate, a bronze helmet with a tall emerald green crest, a round emerald green shield with a golden rim | 1 |
| `chevalier_legende` | armored knight | Keep the closed great helm with the tall electric blue feather plume, the silver and gold plate armor, the crimson red tabard with the white cross. Upgrade: he is now RIDING a powerful WHITE WAR HORSE, seated in the saddle, the horse galloping toward the right with a crimson red caparison cloth with golden trim and a golden head armor, the knight holding a long striped jousting lance couched and pointing forward to the right, his electric blue cape flying behind. Horse and rider fit entirely inside the picture, side view facing right | 1 |
| `champion_legende` | black armored champion | Keep the obsidian black plate armor with gold trim, the open black helmet with the same fierce face, the big golden crown, the crimson red cape. Upgrade into a colossal GIANT: enormously broad massive body with a small head, gigantic oversized golden stone GAUNTLETS fists as big as his torso, a gigantic two-handed stone WAR MAUL with golden bands resting over his shoulder, huge spiked golden shoulder plates, glowing-free solid orange cracks on the armor | 1 |
| `paladin_legende` | holy paladin | Keep the white and gold plate armor, the winged golden helmet with the same face. Upgrade into the angel of final judgement: FOUR huge wide open white angel wings with golden tips, a gigantic straight SWORD made of solid bright gold and white held upright with both hands in front, a golden SCALES of justice emblem floating above his head instead of a halo, a long flowing deep NAVY BLUE and gold robe-tabard over the armor | 1 |

## Bestiaire et décors de l'Abîme Écarlate

35 images Z Image (Higgsfield CLI), mêmes gabarits que la section 7. Après détourage, les sprites sortis tournés vers la droite ont été retournés en miroir (`ecarlate_nageur`, `ecarlate_filet`, `ecarlate_trident`, `ecarlate_apprenti`, `ecarlate_braise`, `ecarlate_forgeron`, `ecarlate_champion`), et les petites ombres au sol de `ecarlate_artere`, `ecarlate_veine` et `ecarlate_instinct` effacées.

| Fichier | `<sujet>` ou `<lieu>` |
|---|---|
| `ecarlate_fleuve` | a wide river of glowing bright crimson red water winding through a canyon of red rocks under an orange and pink sunset sky, red reeds and a small wooden jetty |
| `ecarlate_nageur` | bright coral red fish-man swimmer monster with smooth scales, big round yellow eyes and orange fins, standing upright |
| `ecarlate_piranha` | bright crimson red piranha fish monster with big white pointy teeth and orange fins, jumping in mid-air |
| `ecarlate_vague` | big curling ocean wave monster shaped like a breaking sea wave, made of bright ruby red water with white foam on its curled crest, big cartoon eyes and a wide grin, no legs |
| `ecarlate_sangsue` | giant queen leech monster with a plump glossy bright magenta pink body, big cartoon eyes and a small golden crown, standing upright on its curled tail |
| `ecarlate_noye` | angry drowned sailor zombie with bright turquoise skin, red and white striped shirt and red seaweed hair, standing upright with raised fists |
| `ecarlate_batelier` | huge broad-shouldered ferryman boss monster in a bright scarlet red hooded cloak, with large glowing yellow eyes and a long white beard, holding a big wooden boat oar, standing upright |
| `ecarlate_arene` | a huge ancient gladiator arena with red stone walls, tall arches, bright red banners and torches, orange sandy floor under a red sunset sky |
| `ecarlate_gladiateur` | gladiator ghost monster, a spirit with a bright orange body and a ghostly tail, wearing a red crested bronze helmet, holding a short sword and a round shield, flying in mid-air |
| `ecarlate_fauve` | fierce lion monster with bright orange fur and a flaming crimson red mane, standing on four legs and roaring |
| `ecarlate_foule` | three-headed bright red spectator imp monster, three cheering faces on one body, waving a small yellow pennant flag, standing upright |
| `ecarlate_filet` | living fishing net monster made of thick bright orange rope with small steel barbs, two big glowing yellow eyes and rope arms, standing upright |
| `ecarlate_trident` | living trident weapon monster, a bright orange rusty three pronged trident with one big cartoon eye and two small arms, flying in mid-air |
| `ecarlate_champion` | undefeated champion gladiator boss, huge muscular warrior in shining golden and crimson red armor with a tall red plume helmet, holding a great sword, standing upright |
| `ecarlate_forge` | a giant underground blacksmith forge with channels of bright orange molten metal, huge anvils, hanging chains and a great red brick furnace |
| `ecarlate_enclume` | anvil creature shaped exactly like a blacksmith anvil with a pointed horn and a wide flat top, made of bright red-hot iron, angry yellow cartoon eyes on its side and two tiny legs, standing |
| `ecarlate_soufflet` | living blacksmith bellows monster, bright red leather bellows with a brass nozzle, big cartoon eyes and two little legs, standing |
| `ecarlate_lame` | living sword monster, one short wide cartoon broadsword standing point upward, glowing bright orange blade with a big smiling face with two huge round eyes and an open mouth in the middle of the blade, golden crossguard and brown hilt at the bottom, one sword only, flying in mid-air |
| `ecarlate_apprenti` | melting apprentice monster made of bright orange molten metal with big round yellow eyes and a brown leather apron, standing upright |
| `ecarlate_braise` | screaming ember monster, a ball of bright yellow and orange fire with a wide open shouting mouth and red glowing coals, flying in mid-air |
| `ecarlate_forgeron` | master blacksmith boss, big muscular smith with bright red skin and a fiery orange beard, brown leather apron, holding a huge grey steel hammer against his shoulder, standing upright |
| `ecarlate_autel` | a crimson temple with a great stone altar holding a huge glowing red crystal, tall red pillars, golden candelabras and red curtains |
| `ecarlate_officiant` | cult priest monster in a bright crimson red hooded robe with golden trim and glowing yellow eyes, holding a golden incense burner, standing upright |
| `ecarlate_calice` | living golden chalice monster overflowing with sparkling bright pink magic potion, with big cartoon eyes and two little legs, standing |
| `ecarlate_dague` | living ritual dagger monster, one curved bright pink crystal dagger blade pointing upward with one huge round cartoon eye in the middle of the blade, golden crossguard and golden hilt, one dagger only, no arms, flying in mid-air |
| `ecarlate_choeur` | singing choir ghost monster, a bright rose pink spirit with its round mouth wide open, wearing a white and red choir collar, flying in mid-air |
| `ecarlate_veine` | living crystal vine snake monster, bright crimson red twisting vine with glowing pink crystal knots and big cartoon eyes, standing upright on its coil |
| `ecarlate_pretre` | scarlet high priest boss, tall priest in ornate bright scarlet red and gold robes with a very tall golden mitre, holding a staff topped with a glowing red gem, standing upright |
| `ecarlate_coeur_monde` | the glowing core of the world, an enormous faceted bright red crystal floating above a chasm of orange lava, surrounded by spiky crimson crystal pillars |
| `ecarlate_battement` | heart-shaped bright red crystal gemstone monster with cartoon eyes and two small golden wings, flying in mid-air |
| `ecarlate_artere` | living serpent monster made of glowing bright red segmented crystal with a cartoon face and yellow eyes, rearing up and standing on its coil |
| `ecarlate_colosse` | huge colossus golem made of smooth bright coral red boulders with glowing yellow cracks, standing upright |
| `ecarlate_cri` | primal scream spirit monster, a bright magenta creature with a huge wide open shouting mouth and spiky orange hair, flying in mid-air |
| `ecarlate_instinct` | wild instinct beast, a bright orange-red spirit wolf monster with a flaming mane and yellow eyes, standing on four legs |
| `ecarlate_coeur` | final boss giant living crystal, a huge heart-shaped faceted bright ruby red gemstone with an angry cartoon face, a golden crown and two crystal arms, flying in mid-air |
---

## Bestiaire et décors du Néant

Même recette et mêmes gabarits que la section 7 ; seul `<sujet>` ou `<lieu>` change. `neant_nageur_gris`,
`neant_chanteur_absent` et `neant_instant_repete` sont retournés horizontalement après détourage.

### Décors (`<lieu>`)

- `neant_bord_du_monde` : the edge of the world, a cracked stone cliff ending abruptly in a starless indigo void, a pale luminous white-blue horizon line, small broken rocks floating away, faded violet sky
- `neant_mer_de_cendres` : an endless sea of ash, rolling grey-violet ash dunes glowing with scattered bright orange embers, half-buried broken statues, a pale amber horizon under a starless dusk sky
- `neant_horloge_brisee` : a gigantic broken clock tower with a shattered golden clock face, huge brass gears and clock hands floating in mid-air, deep teal-blue starless sky with a pale horizon
- `neant_choeur_du_vide` : a ruined open-air choir amphitheatre floating in an emerald-teal void, broken stone arches and tall silent organ pipes, ghostly cyan light rings in the sky, pale horizon
- `neant_pur` : the pure void, a vast starless deep purple emptiness with a single thin glowing white horizon line, a few floating fragments of pale stone, a faint bright magenta rift in the sky

### Ennemis (`<sujet>`)

- `neant_fragment_errant` : floating living boulder creature made of charcoal grey rock shards with bright white-blue glowing cracks and one glowing eye, flying in mid-air
- `neant_vent_de_rien` : wind spirit shaped as a swirling bright turquoise whirlwind with two hollow glowing eyes and small curled arms, flying in mid-air
- `neant_silhouette_effacee` : floating humanoid figure in a bright violet hooded cloak with a blank featureless glowing white face, the bottom of the cloak breaking apart into bright violet square pixels, flying in mid-air
- `neant_poussiere_ancienne` : one single sand golem made entirely of bright golden ochre sand with two glowing turquoise eyes and big sandy fists, standing
- `neant_bord_coupant` : living blade creature, a sharp triangular shard of bright cyan-blue crystal with one angry eye and two thin blade arms, flying in mid-air
- `neant_dernier_gardien` : giant ancient stone golem guardian standing, dark slate blue stone armor with glowing bright orange runes and cracks, holding a huge brass halberd
- `neant_vague_de_cendre` : living wave monster of purple-grey ash curling forward with glowing bright orange embers inside, two fierce yellow eyes and a wide mouth
- `neant_braise_morte` : standing ember imp made of charcoal black coal with bright ember orange glowing cracks and a small red-orange flame on its head
- `neant_nageur_gris` : standing slender fish-man swimmer with slate blue-teal scaly skin, bright orange fins on head and arms, webbed hands, empty glowing white eyes
- `neant_statue_fondue` : standing half-melted bronze knight statue dripping molten bright orange metal, green verdigris patches, drooping helmet
- `neant_souffle_tiede` : warm breath spirit, one round salmon pink and coral orange cloud creature with puffed cheeks and tiny hands, flying in mid-air
- `neant_ce_qui_reste` : large ornate brass funeral urn monster standing on two stubby legs, bright crimson red bands, a glowing orange ash ghost with fierce eyes rising out of its opened lid
- `neant_seconde_perdue` : living hourglass creature with a bright brass frame and glowing blue sand, two eyes on the upper glass bulb and small thin legs, standing
- `neant_rouage_nu` : living brass gear creature, a big golden cogwheel body with a single red eye in its center and two small metal arms, flying in mid-air
- `neant_aiguille_folle` : crazy clock hand creature, a tall thin standing figure made of a giant pointed bright red clock hand with a manic grinning face on a brass hub and two waving arms
- `neant_instant_repete` : twin-headed clockwork jester standing, bright magenta and teal costume, holding a golden circular arrow loop ring
- `neant_poids_immobile` : heavy living clock weight creature, a massive brass cylinder counterweight with a grumpy face, hanging iron chain on top, short thick iron legs, standing
- `neant_temps_arrete` : majestic clockwork king boss standing, a huge round clock face with roman numerals as his chest, golden brass armor, royal blue cape, crown made of gears, holding a long clock-hand scepter
- `neant_note_sans_son` : living musical note creature, a big glossy bright cyan eighth note with one large eye and small arms, flying in mid-air
- `neant_bouche_cousue` : standing hooded choir monk in a bright crimson red robe with a pale green face and a mouth sewn shut with thick black stitches, wide glowing yellow eyes
- `neant_resonance_creuse` : living bronze bell creature with two glowing green eyes and a wide open mouth, two small teal arms, jumping in mid-air
- `neant_chanteur_absent` : empty floating opera singer costume with nobody inside, a bright purple and gold coat with high collar, white gloves, a hovering golden theatre mask where the face should be
- `neant_silence_epais` : thick blob monster of dense glossy emerald green jelly with sleepy glowing eyes and one finger raised to where its lips would be, standing
- `neant_note_finale` : towering demonic maestro boss standing, long royal purple tailcoat, golden horns shaped like a treble clef, wild white hair, raising a glowing conductor baton, golden music notes swirling around
- `neant_rien` : little void creature, a floating cube of deep indigo with bright magenta glowing edges and two big white eyes, flying in mid-air
- `neant_moins_que_rien` : living black hole creature, a floating ring of swirling bright magenta and orange light around a round dark center with two white eyes and a toothy grin, flying in mid-air
- `neant_oubli` : forgetful ghost creature, a floating bright lavender pink thought cloud spirit with a sad blank face and small wispy hands, flying in mid-air
- `neant_fin` : standing grim reaper with a bright crimson red hooded robe, ivory skull face, holding a large scythe with a glowing cyan blade
- `neant_zero` : living number zero creature, a thick upright oval ring of glowing electric blue crystal with one eye on top and small arms and legs, standing
- `neant_boss` : colossal void god boss standing, deep violet body filled with bright pink and blue nebula swirls, huge glowing white eyes, crown of floating broken stone shards, big clawed hands

---

## Bestiaire et décors des Cieux en guerre

35 images Z Image (Higgsfield CLI), gabarits de la section 7, 39 générations en tout (5,85 crédits) :
`fond_champs`, `enclume`, `lance` et `harpe` ont été refaits.

Détourage : Z Image a souvent posé le sujet sur un fond gris en dégradé que `cutout-sprite.mjs` ne
retire pas. Pour `aigle`, `balance`, `cherubin`, `executeur`, `forgeronne`, `harpie`, `heraut`,
`lance` et `nuee`, le fond a d'abord été blanchi par remplissage de proche en proche depuis les bords
(écart de luminance d'au plus 6 entre voisins, 3 pour `nuee`), puis détouré par le script (`--solo`
pour `cherubin` et `executeur`). `--holes` pour `harpe` et `aureole`. Miroir horizontal sur
`cherubin`, `harpie`, `roc`, `forgeronne` et `voilee`.

La colonne donne le `<lieu>` (`cieux_fond_*`) ou le `<sujet>`.

| Fichier | `<lieu>` ou `<sujet>` |
|---|---|
| `cieux_fond_parvis` | a sky city forecourt floating on golden clouds, tall broken white marble gates and columns, dramatic storm clouds with bright golden light beams, distant lightning |
| `cieux_fond_champs` | a battlefield high in the sky made only of solid golden and grey clouds, violent storm, huge yellow lightning bolts striking the cloud floor, deep navy sky, no grass, no trees, no earth, no bricks |
| `cieux_fond_forge` | a colossal titan forge in the sky, giant golden anvils and chains hanging between storm clouds, molten gold channels, orange glow, dark blue thunderheads |
| `cieux_fond_choeur` | a ruined celestial cathedral choir open to a stormy violet and gold sky, broken organ pipes and stained glass floating among clouds |
| `cieux_fond_trone` | an immense empty golden throne of judgment above the clouds, two giant golden scales hanging, radiant halo of light, black and gold storm sky |
| `cieux_ange_dechu` | fallen angel soldier standing upright, one white wing and one broken dark wing, cracked golden armor, bright pale skin, glowing cyan eyes, holding a broken sword |
| `cieux_cherubin` | furious chubby cherub flying in mid-air, small golden wings, bright pink cheeks, frowning glowing eyes, holding a golden bow |
| `cieux_nuee` | living storm cloud creature flying in mid-air, puffy bright white and blue cloud body with angry yellow eyes and small lightning bolts underneath |
| `cieux_harpie` | storm harpy flying in mid-air with wings spread, bright turquoise and gold feathers, sharp talons, wild white hair, yellow eyes |
| `cieux_heraut` | broken angel herald standing upright, white marble skin with golden cracks, long golden trumpet, torn bright red sash, ragged wings |
| `cieux_gardien_portes` | giant gatekeeper angel boss standing upright, massive golden armor, four big white wings, huge golden key halberd, closed helmet with glowing eyes |
| `cieux_aigle` | thunder eagle flying in mid-air with wings spread, bright golden and white feathers, electric blue lightning on wing tips, fierce eye |
| `cieux_belier` | cloud ram monster standing on four legs, fluffy bright white cloud wool, big curled golden horns, angry blue glowing eyes |
| `cieux_anguille` | lightning eel flying in mid-air in an S shaped curve, bright electric blue body with yellow zigzag fins, sharp teeth |
| `cieux_griffon` | golden griffin standing on four legs, bright golden lion body, white eagle head and wings, orange beak |
| `cieux_lion` | celestial lion standing on four legs, bright ivory white fur, flaming golden mane, a golden halo above its head |
| `cieux_roc` | gigantic storm roc bird boss flying in mid-air with huge wings spread, deep blue and bright gold feathers, crown of lightning, glowing white eyes |
| `cieux_golem_marbre` | white marble golem standing upright, cracked bright stone body with glowing golden veins, one carved angel wing on its shoulder |
| `cieux_enclume` | blacksmith anvil monster made of a single huge golden iron anvil with the classic pointed anvil horn shape, two angry eyes on its side, two tiny legs, blue sparks |
| `cieux_forgeronne` | female titan blacksmith standing upright, bright copper skin, long flaming orange braid, golden apron, holding a huge blue glowing hammer |
| `cieux_roue` | living winged wheel creature flying in mid-air, a golden wheel with many small cyan eyes on its rim and two white wings |
| `cieux_colosse` | bronze colossus standing upright, huge bright bronze body with teal verdigris patches, glowing orange eyes, massive fists |
| `cieux_titan` | enormous storm titan boss standing upright, bright slate blue skin, long white beard of clouds, golden bracers and belt, holding a giant yellow lightning bolt |
| `cieux_sans_visage` | faceless angel flying in mid-air, smooth blank white face, long bright lavender robe, two large white wings, golden halo |
| `cieux_cloche` | winged celestial bell monster flying in mid-air, shiny golden bell with an angry face and two white feathered wings |
| `cieux_harpe` | haunted golden harp with nobody playing it, the harp frame itself is the monster with an angry carved face on the wooden column, silver strings, two tiny legs |
| `cieux_aureole` | razor halo creature flying in mid-air, a large spinning bright golden ring with sharp blades around it and one big cyan eye in the center |
| `cieux_spectre` | winged ghost flying in mid-air, translucent bright cyan spirit with ragged feathered wings and hollow glowing eyes |
| `cieux_archange` | fallen archangel boss standing upright, bright crimson and black armor with gold trim, six huge dark purple wings, broken golden halo, holding a flaming orange sword |
| `cieux_balance` | living golden balance scales monster flying in mid-air, two hanging golden pans as hands, one big glowing eye on the central pillar |
| `cieux_lance` | enchanted flying weapon with no body and no character holding it, just one giant golden spear pointing diagonally, a pair of white wings on its shaft and one fierce blue eye on the spearhead |
| `cieux_voilee` | veiled guardian woman standing upright, flowing bright white and gold veil covering her eyes, teal armor, holding a tall golden shield |
| `cieux_tourbillon` | golden whirlwind spirit flying in mid-air, swirling bright gold and white tornado with glowing blue eyes and curled arms |
| `cieux_executeur` | celestial executioner angel standing upright, bright white hood hiding the face, red sash, golden wings, holding a huge golden axe |
| `cieux_seraphin` | majestic seraph final boss flying in mid-air, six huge bright wings of white gold and orange fire, golden mask with many glowing blue eyes, long flowing red and white robe |

## Icônes de reliques

24 icônes Z Image (`--aspect_ratio 1:1`), nommées `relique_<id>` d'après `src/lib/reliques.js`.
Détourage par `cutout-sprite.mjs` (`--solo` partout sauf `relique_banniere_loup`, plus `--holes` sur
`amulette_os`, `anneau_corbeau`, `masse_briseur`, `oeil_faucon`, `lanterne_veilleur`, `arc_lunaire`,
`etendard_aile`, `timbales_guerre`, `grelots_fou`, `pierre_foudre`), puis
`npm run sprites` : le profil `relique_` recadre, centre et sort un 256×256 q68.

Premier gabarit, seulement pour les lignes du premier tableau. Les mots « inventory item » et
« no text, no UI » y font surgir des chiffres et des objets parasites : ne pas le réutiliser.

```
Pixel art 16-bit RPG inventory item icon, one single <subject>, object only, large and centered,
filling 85% of the canvas, thick black pixel outline around the whole object, very chunky big pixels,
simple bold readable shape, bright saturated colours, retro SNES JRPG item sprite, top-left lighting,
isolated on a PLAIN PURE WHITE BACKGROUND, flat white studio backdrop, no character, no hands,
no ground, no cast shadow, no gradient, no frame, no text, no UI, no signature, no watermark, no logo
```

| Fichier | `<subject>` |
|---|---|
| `relique_cotte_maille` | chainmail shirt with short sleeves, made of silver steel rings, brown leather collar trim, front view, empty, nobody wearing it |
| `relique_heaume_terni` | medieval knight great helm, a tall flat-topped bucket helmet of dull tarnished grey-brown steel with greenish stains, a narrow cross-shaped eye slit and brass bands, empty |
| `relique_gantelet_brise` | single iron armor gauntlet glove clenched into a closed fist, grey steel plates with a large jagged crack across the back, empty armor piece |
| `relique_banniere_loup` | bright red war banner hanging from a wooden crossbar with a swallowtail bottom, a large grey wolf head emblem in the middle |
| `relique_amulette_os` | tribal necklace of ivory white bone beads and curved animal fangs strung on a brown leather cord forming a wide loop, one larger fang at the bottom |
| `relique_anneau_corbeau` | silver finger ring whose top is a small sculpted black raven head with a yellow beak, a chunky jewellery ring with a large hole in the middle |
| `relique_dague_traitre` | dagger with a strongly curved crescent shaped dark blade like a sickle fang, thick bright green poison dripping from the tip, purple grip and brass crossguard |
| `relique_lanterne_veilleur` | old dark iron lantern with a ring handle on top, glass panes and a bright pale blue flame burning inside |

Gabarit à reprendre :

```
A single <subject>. Exactly one object, alone in the middle of the picture. Pixel art 16-bit game
sprite, thick black pixel outline, very chunky big pixels, simple bold readable shape, bright
saturated colours, retro SNES JRPG style, top-left lighting, large, filling 85% of the canvas,
isolated on a PLAIN PURE WHITE BACKGROUND, flat white studio backdrop
```

| Fichier | `<subject>` |
|---|---|
| `relique_hache_brisee` | battle axe with one straight brown wooden handle and one big single steel axe head, the steel head split by a thick black zigzag crack with a notch missing from its edge |
| `relique_oriflamme` | battle pennant on a short golden pole, a large golden yellow flag cloth split into two long pointed flame shaped tails with orange red edges, waving to the right, the flag cloth is very large |
| `relique_oeil_faucon` | round amber orange gemstone pendant shaped like a falcon eye with a black slit pupil, golden frame with two small golden wings, small golden loop on top |
| `relique_epee_pourfendeuse` | holy longsword pointing straight up, wide pale blue blade with a column of glowing cyan runes, golden wing shaped crossguard, blue grip and golden pommel |
| `relique_heaume_tueur_rois` | black iron great helm with a glowing red eye slit, its top covered with several broken snapped golden crown fragments stuck at different angles like trophies |
| `relique_lame_rouillee` | short medieval sword seen flat, floating diagonally, straight double-edged blade covered in big orange rust patches with a notched edge, straight crossguard, brown leather grip and round pommel |
| `relique_masse_briseur` | huge sledgehammer with one long brown wooden handle and one big rectangular grey stone head with two iron bands, floating diagonally |
| `relique_cor_heraut` | viking drinking-horn shaped war trumpet, one smooth curved tapering ivory tube, wide open mouth on the left, pointed tip on the right, decorated with three wide gold bands |
| `relique_arc_lunaire` | very chunky short toy bow filling the whole frame, the bow body is one single very thick fat crescent moon shape in solid bright pale blue silver with a dark outline, a fat brown leather grip in the middle, one thick white bowstring joining the two tips, a small yellow star charm on the string, no arrow, upright, bold simple shapes |
| `relique_cape_plumes` | short cloak made of big overlapping turquoise and blue bird feathers, round golden clasp at the neck, front view, spread open, empty, nobody wearing it |
| `relique_peau_loup` | empty short fur shoulder cape, a piece of clothing with no animal and no face, thick shaggy grey and white fur with jagged tufts, wide fur collar, closed at the front by two crossed white fangs on a brown leather cord, a bushy fur tail hanging at the bottom, front view, nobody wearing it |
| `relique_etendard_aile` | battle standard on a short golden pole, topped by two large white spread wings, one bright turquoise square flag cloth hanging below the wings, the flag cloth is very large |
| `relique_timbales_guerre` | big round copper war kettledrum with a cream white drum skin on top, a bright orange banner cloth with golden fringe wrapped around its front, two crossed wooden mallets resting on the drum skin |
| `relique_etendard_foudre` | battle standard on a short black iron pole, one large deep purple flag cloth with a jagged torn bottom edge and one big bright yellow lightning bolt emblem in the middle, waving to the right |
| `relique_grelots_fou` | round golden bracelet with five big shiny round golden jingle bells hanging from it, red and green ribbon wrapped around the ring, a large hole in the middle |
| `relique_pierre_foudre` | pendant with one big jagged bright blue crystal, a glowing yellow lightning bolt inside the crystal, dark iron claw setting, small golden loop on top |

Retouches à la main sur le `_raw.png`, avant détourage :

- `anneau_corbeau` : objets parasites recouverts de blanc, contour droit de l'anneau redessiné.
- `cor_heraut` : pied parasite sous le pavillon recouvert de blanc, puis rotation de -30°.
- `masse_briseur` : ombre brune au sol effacée.
- `lame_rouillee` : fond retiré avec un seuil strict (232), le seuil du script mangeait le fil clair.
- `oriflamme` : touffe d'herbe effacée.
- `epee_pourfendeuse` : rotation de 45° après détourage, pour rester lisible à 32 px.

## Œuf du Dragon

`dragon_oeuf.webp` : l'œuf montré dans la zone de combat avant l'éclosion du Dragon (`src/components/Dragon.svelte`) et la coquille de la scène d'éclosion (`src/components/EvolutionScene.svelte`). Prompt de génération non consigné.

## Icônes de nœuds de l'Arbre

Une image `noeud_<id>.webp` (tirets de l'identifiant remplacés par `_`) remplace le picto du nœud dans l'Arbre, sur bureau et sur téléphone (`src/components/node-images.js`). Même gabarit que les reliques (Z Image, `--aspect_ratio 1:1`, « Gabarit à reprendre »), détourage `cutout-sprite.mjs --solo`, puis `npm run sprites` : le profil `noeud_` sort un 256×256 q68.

| Fichier | `<subject>` |
|---|---|
| `noeud_grand_coffre` | large medieval treasure chest, closed, made of dark brown wooden planks with thick golden brass bands, golden corner plates and a big golden lock on the front, rounded lid, seen three quarter front |
