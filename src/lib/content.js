// Contenu du jeu : zones (vagues, mobs, boss) et tiers de troupes.
// Données PURES et sans dépendance à Vite : ce module doit rester importable par
// Node (tests d'équilibrage, simulateur `scripts/simulate.mjs`). Les visuels sont
// donc désignés par des clés (`spriteKey`, `bgSprite`) que l'UI résout en URLs
// d'assets via withSprites() — jamais d'`import ... from './assets/*.webp'` ici.

import { RANK_LEVELS, rankOf } from './upgrades.js'
import { clampFinite } from './economy.js'

// ---------- BARÈME COMMUN DES ZONES ----------
//
// Les VALEURS (vagues, PV, or) vivent ici et NULLE PART ailleurs. Chaque biome
// fournit seulement des noms et des visuels (BIOME_BESTIARY) : c'est ce qui
// permet d'avoir cinq mondes différents sans qu'aucun ne devienne
// accidentellement plus dur ou plus rentable que sa fiche ne l'annonce.
//
// Progression relevée puis figée : ×7,1 par zone sur les PV comme sur l'or des mobs.
export const ZONE_TEMPLATE = [
  { waves: 10, mobHp: [60, 75, 50, 95, 40], mobGold: [5, 7, 4, 10, 3], bossHp: 700, bossGold: 1000, mobArmor: 0, bossArmor: 15 },
  { waves: 12, mobHp: [420, 360, 560, 480, 620], mobGold: [28, 22, 40, 34, 50], bossHp: 5000, bossGold: 5000, mobArmor: 5, bossArmor: 25 },
  { waves: 14, mobHp: [3000, 2600, 4000, 2400, 3200], mobGold: [180, 150, 260, 140, 200], bossHp: 35000, bossGold: 20000, mobArmor: 10, bossArmor: 35 },
  { waves: 16, mobHp: [20000, 17000, 28000, 19000, 16000], mobGold: [1100, 950, 1700, 1050, 900], bossHp: 250000, bossGold: 50000, mobArmor: 15, bossArmor: 45 },
  { waves: 18, mobHp: [130000, 110000, 100000, 180000, 145000], mobGold: [8000, 7000, 6500, 13000, 9500], bossHp: 1800000, bossGold: 3000000, mobArmor: 20, bossArmor: 55 },
]

export const THEME_COUNT = ZONE_TEMPLATE.length

// ---------- BESTIAIRES : ce qui rend chaque biome reconnaissable ----------
//
// Une entrée = [nom de zone, décor, [5 mobs], boss]. Un mob/boss = [nom, emoji]
// ou [nom, emoji, clé de sprite] quand un pixel art existe.
const BIOME_BESTIARY = {
  croisade: [
    ['Forêt Sombre', { bgSprite: 'foret', type: 'bete' },
      [['Gobelin Maraudeur', '👹', 'gobelin'], ['Sanglier Enragé', '🐗', 'sanglier'], ['Loup Galeux', '🐺', 'loup'], ['Orc Brute', '👺', 'orc'], ['Rat Géant', '🐀', 'rat']],
      ['Roi Gobelin', '👑', 'roi_gobelin']],
    ['Ruines', { bgSprite: 'ruines', bg: 'radial-gradient(circle at 50% 20%, #3b3f4a 0%, #1a1c22 60%, #0e0f13 100%)', type: 'mortvivant' },
      [['Squelette Brisé', '💀', 'squelette'], ['Chauve-souris Vorace', '🦇', 'chauve_souris'], ['Araignée Géante', '🕷️', 'araignee'], ['Spectre Errant', '👻', 'spectre'], ['Goule Affamée', '🧟', 'goule']],
      ['Liche des Ruines', '💀', 'liche']],
    ['Château Hanté', { bgSprite: 'chateau', bg: 'radial-gradient(circle at 50% 25%, #3a2d4a 0%, #1a1422 55%, #0c0810 100%)', type: 'ombre' },
      [['Armure Hantée', '🛡️', 'armure'], ['Fantôme Hurlant', '👻', 'fantome'], ['Gargouille', '🗿', 'gargouille'], ['Chauve-souris Géante', '🦇', 'chauve_souris_geante'], ['Corbeau Maudit', '🐦‍⬛', 'corbeau']],
      ['Comte Vampire', '🧛', 'vampire']],
    ['Cathédrale Profanée', { bgSprite: 'cathedrale', bg: 'radial-gradient(circle at 50% 25%, #4a1f2a 0%, #1f0e14 55%, #0c0608 100%)', type: 'demon' },
      [['Cultiste Déchu', '🧎', 'cultiste'], ['Démon Mineur', '👿', 'demon_mineur'], ['Gargouille de Pierre', '🗿', 'gargouille_pierre'], ['Spectre de Crypte', '👻', 'spectre_crypte'], ['Chauve-souris Maudite', '🦇', 'chauve_souris_maudite']],
      ['Archidémon', '😈', 'archidemon']],
    ['Enfer', { bgSprite: 'enfer', bg: 'radial-gradient(circle at 50% 30%, #7a2410 0%, #3a0f06 50%, #0a0402 100%)', type: 'demon' },
      [['Diablotin', '👿', 'diablotin'], ['Chien des Enfers', '🐺', 'chien_enfers'], ['Âme Damnée', '👻', 'ame_damnee'], ['Golem de Lave', '🗿', 'golem_lave'], ['Démon Ailé', '🦇', 'demon_aile']],
      ['Seigneur des Enfers', '👹', 'seigneur_enfers']],
  ],

  maudites: [
    ['Marais Putride', { bgSprite: 'maudites_marais', bg: 'radial-gradient(circle at 50% 25%, #3f4a2a 0%, #1c2213 55%, #0a0d06 100%)', type: 'bete' },
      [['Noyé Boursouflé', '🧟', 'maudites_noye'], ['Sangsue Géante', '🪱', 'maudites_sangsue'], ['Crapaud Vénéneux', '🐸', 'maudites_crapaud'], ['Nuée de Moustiques', '🦟', 'maudites_moustiques'], ['Racine Étrangleuse', '🌿', 'maudites_racine']],
      ['Mère des Marais', '🐸', 'maudites_mere_marais']],
    ['Champ de Potence', { bgSprite: 'maudites_potence', bg: 'radial-gradient(circle at 50% 20%, #4a4438 0%, #221f18 60%, #0d0c09 100%)', type: 'mortvivant' },
      [['Pendu Grinçant', '💀', 'maudites_pendu'], ['Corbeau Charognard', '🐦‍⬛', 'maudites_corbeau'], ['Bourreau Sans Tête', '🪓', 'maudites_bourreau'], ['Épouvantail Vivant', '🎃', 'maudites_epouvantail'], ['Chien Squelette', '🐕', 'maudites_chien']],
      ['Grand Bourreau', '🪓', 'maudites_grand_bourreau']],
    ['Verger Pétrifié', { bgSprite: 'maudites_verger', bg: 'radial-gradient(circle at 50% 25%, #4a3a2a 0%, #221a12 55%, #0d0a06 100%)', type: 'construct' },
      [['Arbre Hurleur', '🌳', 'maudites_arbre'], ['Ronce Carnivore', '🥀', 'maudites_ronce'], ['Essaim de Guêpes', '🐝', 'maudites_guepes'], ['Sève Corrompue', '🫧', 'maudites_seve'], ['Berger Fossilisé', '🗿', 'maudites_berger']],
      ['Chêne Millénaire', '🌳', 'maudites_chene']],
    ['Nécropole Engloutie', { bgSprite: 'maudites_necropole', bg: 'radial-gradient(circle at 50% 25%, #2a3a4a 0%, #121a22 55%, #06090d 100%)', type: 'mortvivant' },
      [['Momie Gorgée d\'Eau', '🧟', 'maudites_momie'], ['Prêtre Noyé', '🧎', 'maudites_pretre'], ['Anguille Spectrale', '🐍', 'maudites_anguille'], ['Statue Suintante', '🗿', 'maudites_statue'], ['Cloche Funèbre', '🔔', 'maudites_cloche']],
      ['Pharaon Submergé', '⚱️', 'maudites_pharaon']],
    ['Cœur de la Malédiction', { bgSprite: 'maudites_coeur', bg: 'radial-gradient(circle at 50% 30%, #5a2a4a 0%, #2a1222 50%, #0d060a 100%)', type: 'demon' },
      [['Avatar de Pourriture', '🦠', 'maudites_pourriture'], ['Chimère Difforme', '🐐', 'maudites_chimere'], ['Aberration Rampante', '🪳', 'maudites_aberration'], ['Écho de Peste', '☠️', 'maudites_echo'], ['Gardien Suppurant', '🛡️', 'maudites_gardien']],
      ['La Plaie Première', '🦠', 'maudites_plaie']],
  ],

  ombres: [
    ['Seuil du Crépuscule', { bgSprite: 'ombres_fond_seuil', bg: 'radial-gradient(circle at 50% 25%, #2f2a4a 0%, #161322 55%, #08060d 100%)', type: 'ombre' },
      [['Voile Mouvant', '🌫️', 'ombres_voile'], ['Silhouette Muette', '👤', 'ombres_silhouette'], ['Chat de Nuit', '🐈‍⬛', 'ombres_chat'], ['Lanterne Éteinte', '🕯️', 'ombres_lanterne'], ['Murmure', '💬', 'ombres_murmure']],
      ['Gardien du Seuil', '🚪', 'ombres_gardien_seuil']],
    ['Galerie des Reflets', { bgSprite: 'ombres_fond_galerie', bg: 'radial-gradient(circle at 50% 20%, #2a3a3f 0%, #131c1f 60%, #06090a 100%)', type: 'ombre' },
      [['Reflet Hostile', '🪞', 'ombres_reflet'], ['Double Inversé', '👥', 'ombres_double'], ['Éclat Tranchant', '💠', 'ombres_eclat'], ['Ombre Portée', '🌑', 'ombres_ombre_portee'], ['Verre Affamé', '🔷', 'ombres_verre']],
      ['Ton Propre Reflet', '🪞', 'ombres_ton_reflet']],
    ['Bibliothèque Muette', { bgSprite: 'ombres_fond_bibliotheque', bg: 'radial-gradient(circle at 50% 25%, #3a2f22 0%, #1c1710 55%, #0a0806 100%)', type: 'construct' },
      [['Grimoire Claquant', '📕', 'ombres_grimoire'], ['Scribe Aveugle', '🧎', 'ombres_scribe'], ['Encre Vivante', '🖋️', 'ombres_encre'], ['Page Volante', '📄', 'ombres_page'], ['Chandelier Rampant', '🕯️', 'ombres_chandelier']],
      ['Bibliothécaire Sans Yeux', '📚', 'ombres_bibliothecaire']],
    ['Théâtre Vide', { bgSprite: 'ombres_fond_theatre', bg: 'radial-gradient(circle at 50% 25%, #4a2a3a 0%, #221219 55%, #0d0609 100%)', type: 'ombre' },
      [['Masque Souriant', '🎭', 'ombres_masque'], ['Marionnette Coupée', '🪆', 'ombres_marionnette'], ['Applaudissement Seul', '👏', 'ombres_applaudissement'], ['Rideau Étrangleur', '🎪', 'ombres_rideau'], ['Souffleur Fantôme', '👻', 'ombres_souffleur']],
      ['Le Premier Rôle', '🎭', 'ombres_premier_role']],
    ['Nuit Absolue', { bgSprite: 'ombres_fond_nuit', bg: 'radial-gradient(circle at 50% 30%, #1a1a2e 0%, #0d0d17 50%, #030308 100%)', type: 'ombre' },
      [['Absence', '⬛', 'ombres_absence'], ['Faim Sans Forme', '🕳️', 'ombres_faim'], ['Écho Retourné', '🔄', 'ombres_echo'], ['Froid Vivant', '❄️', 'ombres_froid'], ['Regard Inverse', '👁️', 'ombres_regard']],
      ['Celle Qui Éteint', '🌑', 'ombres_celle_qui_eteint']],
  ],

  ecarlate: [
    ['Fleuve Vermeil', { bgSprite: 'ecarlate_fleuve', bg: 'radial-gradient(circle at 50% 25%, #5a1a1a 0%, #2a0d0d 55%, #0d0404 100%)', type: 'bete' },
      [['Nageur Écorché', '🩸', 'ecarlate_nageur'], ['Piranha de Sang', '🐟', 'ecarlate_piranha'], ['Vague Carmin', '🌊', 'ecarlate_vague'], ['Sangsue Reine', '🪱', 'ecarlate_sangsue'], ['Noyé Furieux', '🧟', 'ecarlate_noye']],
      ['Batelier Rouge', '🚣', 'ecarlate_batelier']],
    ['Arène des Suppliciés', { bgSprite: 'ecarlate_arene', bg: 'radial-gradient(circle at 50% 20%, #6a2a1a 0%, #32140d 60%, #0f0604 100%)', type: 'bete' },
      [['Gladiateur Damné', '⚔️', 'ecarlate_gladiateur'], ['Fauve Affamé', '🦁', 'ecarlate_fauve'], ['Foule Assoiffée', '👥', 'ecarlate_foule'], ['Filet Barbelé', '🕸️', 'ecarlate_filet'], ['Trident Rouillé', '🔱', 'ecarlate_trident']],
      ['Champion Invaincu', '🏆', 'ecarlate_champion']],
    ['Forge de Chair', { bgSprite: 'ecarlate_forge', bg: 'radial-gradient(circle at 50% 25%, #6a3a1a 0%, #32190d 55%, #0f0704 100%)', type: 'construct' },
      [['Enclume Battante', '🔨', 'ecarlate_enclume'], ['Soufflet Vivant', '💨', 'ecarlate_soufflet'], ['Lame Inachevée', '🗡️', 'ecarlate_lame'], ['Apprenti Fondu', '🫠', 'ecarlate_apprenti'], ['Braise Hurlante', '🔥', 'ecarlate_braise']],
      ['Maître Forgeron', '🔨', 'ecarlate_forgeron']],
    ['Autel Palpitant', { bgSprite: 'ecarlate_autel', bg: 'radial-gradient(circle at 50% 25%, #7a1a2a 0%, #3a0d14 55%, #0f0406 100%)', type: 'demon' },
      [['Officiant Rouge', '🧎', 'ecarlate_officiant'], ['Calice Débordant', '🍷', 'ecarlate_calice'], ['Dague Rituelle', '🗡️', 'ecarlate_dague'], ['Chœur Étouffé', '🎶', 'ecarlate_choeur'], ['Veine Battante', '🫀', 'ecarlate_veine']],
      ['Grand Prêtre Écarlate', '🫀', 'ecarlate_pretre']],
    ['Cœur du Monde', { bgSprite: 'ecarlate_coeur_monde', bg: 'radial-gradient(circle at 50% 30%, #8a0a1a 0%, #40050d 50%, #120103 100%)', type: 'demon' },
      [['Battement', '🫀', 'ecarlate_battement'], ['Artère Vivante', '🩸', 'ecarlate_artere'], ['Colosse de Chair', '🧍', 'ecarlate_colosse'], ['Cri Primal', '🗣️', 'ecarlate_cri'], ['Instinct Nu', '🐾', 'ecarlate_instinct']],
      ['Le Cœur Lui-Même', '🫀', 'ecarlate_coeur']],
  ],

  neant: [
    ['Bord du Monde', { bgSprite: 'neant_bord_du_monde', bg: 'radial-gradient(circle at 50% 25%, #1a1a1a 0%, #0d0d0d 55%, #020202 100%)', type: 'construct' },
      [['Fragment Errant', '🪨', 'neant_fragment_errant'], ['Vent de Rien', '💨', 'neant_vent_de_rien'], ['Silhouette Effacée', '👤', 'neant_silhouette_effacee'], ['Poussière Ancienne', '✨', 'neant_poussiere_ancienne'], ['Bord Coupant', '📐', 'neant_bord_coupant']],
      ['Dernier Gardien', '🗿', 'neant_dernier_gardien']],
    ['Mer de Cendres', { bgSprite: 'neant_mer_de_cendres', bg: 'radial-gradient(circle at 50% 20%, #2a2a2a 0%, #141414 60%, #040404 100%)', type: 'construct' },
      [['Vague de Cendre', '🌫️', 'neant_vague_de_cendre'], ['Braise Morte', '🔥', 'neant_braise_morte'], ['Nageur Gris', '👤', 'neant_nageur_gris'], ['Statue Fondue', '🗿', 'neant_statue_fondue'], ['Souffle Tiède', '💨', 'neant_souffle_tiede']],
      ['Ce Qui Reste', '⚱️', 'neant_ce_qui_reste']],
    ['Horloge Brisée', { bgSprite: 'neant_horloge_brisee', bg: 'radial-gradient(circle at 50% 25%, #2a2a3a 0%, #14141c 55%, #040406 100%)', type: 'construct' },
      [['Seconde Perdue', '⏳', 'neant_seconde_perdue'], ['Rouage Nu', '⚙️', 'neant_rouage_nu'], ['Aiguille Folle', '🕰️', 'neant_aiguille_folle'], ['Instant Répété', '🔁', 'neant_instant_repete'], ['Poids Immobile', '⚖️', 'neant_poids_immobile']],
      ['Le Temps Arrêté', '🕰️', 'neant_temps_arrete']],
    ['Chœur du Vide', { bgSprite: 'neant_choeur_du_vide', bg: 'radial-gradient(circle at 50% 25%, #1a2a2a 0%, #0d1414 55%, #020404 100%)', type: 'ombre' },
      [['Note Sans Son', '🎵', 'neant_note_sans_son'], ['Bouche Cousue', '🤐', 'neant_bouche_cousue'], ['Résonance Creuse', '🔊', 'neant_resonance_creuse'], ['Chanteur Absent', '🎤', 'neant_chanteur_absent'], ['Silence Épais', '🔇', 'neant_silence_epais']],
      ['La Note Finale', '🎼', 'neant_note_finale']],
    ['Néant Pur', { bgSprite: 'neant_pur', bg: 'radial-gradient(circle at 50% 30%, #0a0a0a 0%, #050505 50%, #000000 100%)', type: 'ombre' },
      [['Rien', '⬛', 'neant_rien'], ['Moins Que Rien', '🕳️', 'neant_moins_que_rien'], ['Oubli', '💭', 'neant_oubli'], ['Fin', '🔚', 'neant_fin'], ['Zéro', '0️⃣', 'neant_zero']],
      ['Le Néant', '🕳️', 'neant_boss']],
  ],
  cieux: [
    ['Parvis des Nuées', { bgSprite: 'cieux_fond_parvis', bg: 'radial-gradient(circle at 50% 25%, #8a6a2a 0%, #2a2448 55%, #0c0a1a 100%)', type: 'demon' },
      [['Ange Déchu', '👼', 'cieux_ange_dechu'], ['Chérubin Furieux', '🏹', 'cieux_cherubin'], ['Nuée Grondante', '⛈️', 'cieux_nuee'], ['Harpie des Tempêtes', '🦅', 'cieux_harpie'], ['Héraut Brisé', '🎺', 'cieux_heraut']],
      ['Gardien des Portes', '🗝️', 'cieux_gardien_portes']],
    ['Champs de Foudre', { bgSprite: 'cieux_fond_champs', bg: 'radial-gradient(circle at 50% 20%, #6a5a2a 0%, #1c2448 60%, #080a18 100%)', type: 'bete' },
      [['Aigle Tonnant', '🦅', 'cieux_aigle'], ['Bélier des Nuées', '🐏', 'cieux_belier'], ['Anguille Éclair', '⚡', 'cieux_anguille'], ['Griffon Doré', '🦁', 'cieux_griffon'], ['Lion Céleste', '🦁', 'cieux_lion']],
      ['Roc des Tempêtes', '🌪️', 'cieux_roc']],
    ['Forge des Titans', { bgSprite: 'cieux_fond_forge', bg: 'radial-gradient(circle at 50% 25%, #9a5a1a 0%, #2a1c3a 55%, #0e0814 100%)', type: 'construct' },
      [['Golem de Marbre', '🗿', 'cieux_golem_marbre'], ['Enclume Vivante', '🔨', 'cieux_enclume'], ['Forgeronne Titane', '⚒️', 'cieux_forgeronne'], ['Roue aux Cent Yeux', '☸️', 'cieux_roue'], ['Colosse de Bronze', '🗽', 'cieux_colosse']],
      ['Titan de l\'Orage', '⚡', 'cieux_titan']],
    ['Chœur Déchu', { bgSprite: 'cieux_fond_choeur', bg: 'radial-gradient(circle at 50% 25%, #7a4a7a 0%, #241a40 55%, #0a0616 100%)', type: 'ombre' },
      [['Ange Sans Visage', '🎭', 'cieux_sans_visage'], ['Cloche Ailée', '🔔', 'cieux_cloche'], ['Harpiste Furieux', '🎵', 'cieux_harpe'], ['Gardien d\'Auréole', '💫', 'cieux_aureole'], ['Spectre Ailé', '👻', 'cieux_spectre']],
      ['Archange Déchu', '😈', 'cieux_archange']],
    ['Trône du Jugement', { bgSprite: 'cieux_fond_trone', bg: 'radial-gradient(circle at 50% 30%, #b8962a 0%, #3a2a50 50%, #0c0818 100%)', type: 'demon' },
      [['Balance Vivante', '⚖️', 'cieux_balance'], ['Porte-Lance Sacré', '🔱', 'cieux_lance'], ['Gardienne Voilée', '🛡️', 'cieux_voilee'], ['Tourbillon Doré', '🌪️', 'cieux_tourbillon'], ['Exécuteur Céleste', '🪓', 'cieux_executeur']],
      ['Le Grand Séraphin', '🔥', 'cieux_seraphin']],
  ],
}

// Assemble une zone à partir du barème commun et du bestiaire d'un biome. Les
// deux sources sont indexées de la même façon : le barème donne les nombres, le
// bestiaire les noms — impossible de désynchroniser une difficulté d'un décor.
function buildZone(themeIndex, biomeId) {
  const tpl = ZONE_TEMPLATE[themeIndex - 1]
  const bestiary = BIOME_BESTIARY[biomeId] ?? BIOME_BESTIARY.croisade
  const [name, visual, mobs, boss] = bestiary[themeIndex - 1]
  const { type, ...look } = visual
  return {
    name,
    ...look,
    type,
    waves: tpl.waves,
    // `type` vient de la zone : tous ses habitants le partagent, c'est ce qui
    // rend la consigne lisible (« ici, des morts-vivants → des soldats »).
    // `armor` vient du barème commun : c'est une valeur, pas un thème.
    mobs: mobs.map(([mobName, sprite, spriteKey], i) => ({
      name: mobName,
      sprite,
      spriteKey: spriteKey ?? null,
      hpMax: tpl.mobHp[i],
      gold: tpl.mobGold[i],
      type,
      armor: tpl.mobArmor,
    })),
    boss: {
      name: boss[0], sprite: boss[1], spriteKey: boss[2] ?? null,
      hpMax: tpl.bossHp, gold: tpl.bossGold,
      type, armor: tpl.bossArmor,
    },
  }
}

// Les 5 zones du biome de départ, conservées sous ce nom pour les tests et les
// outils qui n'ont pas besoin de connaître les biomes.
export const ZONES = Object.fromEntries(
  ZONE_TEMPLATE.map((_, i) => [i + 1, buildZone(i + 1, 'croisade')]),
)

export const BIOME_IDS = Object.keys(BIOME_BESTIARY)

// Catalogue de troupes. unlockZone 99 = pas encore débloquable (Chevalier/Champion).
export const BASE_DPS = 12
const bossHint = unlockZone => `Bats le boss de la zone ${unlockZone - 1}`
export const TROOPS = {
  paysan:    { name: 'Paysan',    spriteKey: 'paysan',    finalSpriteKey: 'paysan_final',    baseCost: 10,    dps: 2,    unlockZone: 1,  hint: '' },
  soldat:    { name: 'Soldat',    spriteKey: 'soldat',    finalSpriteKey: 'soldat_final',    baseCost: 100,   dps: 16,   unlockZone: 2,  hint: bossHint(2) },
  chevalier: { name: 'Chevalier', spriteKey: 'chevalier', finalSpriteKey: 'chevalier_final', baseCost: 1000,  dps: 200,  unlockZone: 4,  hint: bossHint(4) },
  champion:  { name: 'Champion',  spriteKey: 'champion',  finalSpriteKey: 'champion_final',   baseCost: 10000, dps: 2000, unlockZone: 1,  requiresMeta: 'champion', hint: 'Adoubement du Champion (Arbre)' },
  paladin:   { name: 'Paladin',   spriteKey: 'paladin',   finalSpriteKey: 'paladin_final',   baseCost: 100000, dps: 25000, unlockZone: 1, requiresMeta: 'paladin', hint: 'Ordre des Paladins (Arbre)' },
}
export const TROOP_ORDER = ['paysan', 'soldat', 'chevalier', 'champion', 'paladin']

// Résout les clés visuelles en URLs d'assets. Pur : renvoie une copie, laisse
// ZONES intact (le simulateur consomme la version sans sprites).
export function withSprites(zones, spriteUrls) {
  const out = {}
  for (const [id, z] of Object.entries(zones)) {
    out[id] = {
      ...z,
      bg: spriteUrls[z.bgSprite] ? `url(${spriteUrls[z.bgSprite]})` : z.bg,
      mobs: z.mobs.map(m => ({ ...m, spriteUrl: spriteUrls[m.spriteKey] ?? null })),
      boss: { ...z.boss, spriteUrl: spriteUrls[z.boss.spriteKey] ?? null },
    }
  }
  return out
}

// Idem pour les troupes : la donnée d'équilibrage ne connaît que la clé.
export function troopsWithSprites(troops, spriteUrls) {
  const out = {}
  for (const [id, t] of Object.entries(troops)) {
    out[id] = { ...t, spriteUrl: spriteUrls[t.spriteKey] ?? null, finalSpriteUrl: spriteUrls[t.finalSpriteKey] ?? null }
  }
  return out
}

export function spriteAtRank(troop, rank) {
  return (rank >= RANK_LEVELS.length && troop.finalSpriteUrl) || troop.spriteUrl
}

export function troopsInUniform(troops, trained) {
  return Object.fromEntries(Object.entries(troops)
    .map(([id, t]) => [id, { ...t, spriteUrl: spriteAtRank(t, rankOf(trained, id)) }]))
}

// ---------- ZONES SANS FIN ----------
//
// Les 5 zones de ZONES sont des THÈMES. Au-delà de la 5e, on reboucle sur eux en
// montant d'un CYCLE : zone 6 = « Forêt Sombre II », zone 10 = « Enfer II »,
// zone 11 = « Forêt Sombre III »… Le contenu (mobs, boss, décor) est réutilisé,
// seules les valeurs sont mises à l'échelle.
//
// Pourquoi ce découpage et pas une génération libre : un thème est déjà l'unité
// que le joueur reconnaît (« je suis dans les Ruines »), et c'est la maille
// naturelle d'un futur regroupement en biomes — un biome = un thème, un cycle =
// une profondeur. Voir docs/plans/2026-07-27-006-*.md § Suite.
export const ZONE_SCALE = 5

const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X',
  'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI', 'XVII', 'XVIII', 'XIX', 'XX']

// Au-delà de XX on écrit le nombre : « Enfer 27 » reste plus lisible que
// « Enfer XXVII » pour un joueur de 5 ans.
export function cycleLabel(cycle) {
  return ROMAN[cycle] ?? String(cycle)
}

export function themeIndexOf(zoneNumber) {
  return ((zoneNumber - 1) % THEME_COUNT) + 1
}

export function cycleOf(zoneNumber) {
  return Math.floor((zoneNumber - 1) / THEME_COUNT) + 1
}

export function zoneScaleAt(zoneNumber) {
  return Math.pow(ZONE_SCALE, THEME_COUNT * (cycleOf(zoneNumber) - 1))
}

function scaleEnemy(enemy, mult) {
  // type et armor traversent tels quels : la profondeur change les valeurs, pas
  // la nature de l'ennemi ni sa protection relative.
  return {
    ...enemy,
    hpMax: clampFinite(Math.round(enemy.hpMax * mult)),
    gold: clampFinite(Math.round(enemy.gold * mult)),
  }
}

// La zone effective au numéro `n`. Il y en a toujours une : le jeu ne se termine
// plus. Le premier cycle renvoie le thème tel quel (identité) — le début du jeu
// n'est pas touché par la mise à l'échelle.
export function zoneAt(n, biomeId = 'croisade', waveMult = 1) {
  const themeIndex = themeIndexOf(n)
  const theme = buildZone(themeIndex, biomeId)
  const cycle = cycleOf(n)
  // Le nombre de vagues est une règle de biome (« Profusion ») : on l'applique
  // ici, au même endroit que le reste de la composition d'une zone.
  const waves = Math.max(2, Math.round(theme.waves * waveMult))
  const base = { ...theme, waves, cycle, theme: themeIndex }
  if (cycle === 1) return base
  const mult = zoneScaleAt(n)
  return {
    ...base,
    name: `${theme.name} ${cycleLabel(cycle)}`,
    mobs: theme.mobs.map(m => scaleEnemy(m, mult)),
    boss: scaleEnemy(theme.boss, mult),
  }
}

