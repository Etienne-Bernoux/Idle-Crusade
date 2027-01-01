<script>
  import { onMount, tick as svelteTick } from 'svelte'
  import { fade } from 'svelte/transition'
  import SettingsModal from './components/SettingsModal.svelte'
  import AchievementToast from './components/AchievementToast.svelte'
  import AchievementsModal from './components/AchievementsModal.svelte'
  import AbsenceBanner from './components/AbsenceBanner.svelte'
  import RelicFusionToast from './components/RelicFusionToast.svelte'
  import { cumulRangement, lignesRangement } from './lib/rangement.js'
  import { ABSENCE_MIN_MS, resumeAbsence } from './lib/absence.js'
  import QuestStrip from './components/QuestStrip.svelte'
  import { pickQuests } from './lib/quests.js'
  import CompositionReadout from './components/CompositionReadout.svelte'
  import ConseilModal from './components/ConseilModal.svelte'
  import BarracksModal from './components/BarracksModal.svelte'
  import ArbreModal from './components/ArbreModal.svelte'
  import LegendeModal from './components/LegendeModal.svelte'
  import CroisadeModal from './components/CroisadeModal.svelte'
  import Herald from './components/Herald.svelte'
  import ArmyRanks from './components/ArmyRanks.svelte'
  import EvolutionScene from './components/EvolutionScene.svelte'
  import Dragon from './components/Dragon.svelte'
  import Brulure from './components/Brulure.svelte'
  import DragonCaserne from './components/DragonCaserne.svelte'
  import { DRAGON, appetiteMult, buyDragon, dragonPart, dragonShare, dragonSize, dragonTick, eatBoss, feedRelic, sanitizeDragonBosses, sanitizeScales, scaleTier } from './lib/dragon.js'
  import { breathMarks, burnGold, burnTicks, pickRider, sanitizeRider, seatedRider, shavedCooldown } from './lib/rider.js'
  import Avalage from './components/Avalage.svelte'
  import MythicScene from './components/MythicScene.svelte'
  import RankStars from './components/RankStars.svelte'
  import Sceau from './components/Sceau.svelte'
  import SermentStrip from './components/SermentStrip.svelte'
  import Compagnonnages from './components/Compagnonnages.svelte'
  import { COMPAGNONNAGES, compagnonnageById, compagnonnageMult, buyCompagnonnage, sanitizeCompagnonnages } from './lib/compagnonnages.js'
  import Visiteur from './components/Visiteur.svelte'
  import Elan from './components/Elan.svelte'
  import BoutonTir from './components/BoutonTir.svelte'
  import PasDeTir from './components/PasDeTir.svelte'
  import PluieDeFleches from './components/PluieDeFleches.svelte'
  import Annonce from './components/Annonce.svelte'
  import ZonePuces from './components/ZonePuces.svelte'
  import JetonsArmee from './components/JetonsArmee.svelte'
  import FailleEclair from './components/FailleEclair.svelte'
  import Tambour from './components/Tambour.svelte'
  import Recharge from './components/Recharge.svelte'
  import WonderFoe from './components/WonderFoe.svelte'
  import WonderScene from './components/WonderScene.svelte'
  import { ELANS, elanNeuf, elanEffets, elanSuivant, elanRepris } from './lib/elan.js'
  import { TIR_ZONE, tirNeuf, tirDebloque, tirGagne, tirMult, tirSuivant, tirSansBonus, tirRecharge, tirPret, tirRepris, mancheNeuve, mancheReprise } from './lib/tir.js'
  import RelicIcon from './components/RelicIcon.svelte'
  import RelicPanel from './components/RelicPanel.svelte'
  import RelicBagModal from './components/RelicBagModal.svelte'
  import { upgradeSlots } from './lib/relique-compare.js'
  import { famillesPortees, effetsDeFamille, changementsSiPortee, paliersChanges, annonceFamille } from './lib/familles.js'
  import { zoneDeDepart, croisadeOuverte, butinSaute, departSauve } from './lib/avant-garde.js'
  import { buyDepart, zoneMaxDepart, bornerDepart, troupesOuvertes, bossRestants, profondeurComptee, retourOuvert } from './lib/depart-choisi.js'
  import DepartLegende from './components/DepartLegende.svelte'
  import { armeeDeDepart, rallier, annonceDeRalliement } from './lib/ralliement.js'
  import StatsModal from './components/StatsModal.svelte'
  import { ARMY_FACTORS, BASE_FACTORS, FERVOR_FACTORS, GLORY_FACTORS, GOLD_FACTORS, factorList, product, goldEarned, gloryEarned, tierDps } from './lib/factors.js'
  import { VISITEURS, COLOMBE_MAX, PREMIER_VISITEUR, attenteTicks, premierDelaiTicks, dureeVisiteurMs, butinColombe, choisirVisiteur, revenuParSeconde, butinOie, actifsPrets, visiteurForce } from './lib/visiteur.js'
  import { croisadeBuys, nextHerald, sansActifs, stallSeconds } from './lib/depart.js'
  import { tirerCartes, montants, sanitizeConseil, estExpiree, orOrdinaire } from './lib/conseil.js'
  import { frappeLevel as clampFrappe, frappeDamage, frappePrice, buyFrappe, buyFrappeMax, FRAPPE_MAX } from './lib/frappe.js'
  import { CRANS, PART_ARMEE, RYTHME_NEUF, bonusCritique, coupEnRythme, cranDe, cransGagnes, cransOuverts, instantDuGeste, jugerFrappe, laisserFiler, pointsMax, poidsDuCoup, suspendre } from './lib/rythme.js'
  import { gesteDeFrappe } from './lib/gestes.js'
  import { creerLecteur, clampVolume, urlsDesSons } from './lib/audio.js'
  import { patineMult, patinePalier, prochainPalier, horodater } from './lib/patine.js'
  import { VOIES, voiesPour, voieEffects, resolveVoie, gloireMarche } from './lib/route.js'
  import { formatNumber, formatMult, formatExact } from './lib/format.js'
  import { loadSave, saveNow, switchSlot, slotSummaries, eraseSlot, loadSound, saveSound, exportSave, parseImport, describeSave, savedMobIdx, savedEnemyHp } from './lib/save.js'
  import { sanitizeTroopLegends, buyTroopLegend, legendarySkins, jacquerieTramples, chargedWaves, lancesRain, geantCrushes, jugementRises, legendAwake, fourthStar, legendOfTroop, troopLegendById, TROOP_LEGENDS, trainingCap } from './lib/legende-troupes.js'
  import Couronne from './components/Couronne.svelte'
  import SacreCadre from './components/SacreCadre.svelte'
  import SacreHalo from './components/SacreHalo.svelte'
  import SacreScene from './components/SacreScene.svelte'
  import LegendeScene from './components/LegendeScene.svelte'
  import { noterExploits, sanitizeExploits, exploitsDesReliques, releveExploits, FORGE_DUN_COUP } from './lib/exploits.js'
  import { savedWave, bossSnapshot, restoreBoss, cooldownsLeft, restoreCooldowns } from './lib/resume.js'
  import { wearStage } from './lib/wear.js'
  import { RARITIES, RELIC_TIER_LEVELS, reliquesWithSprites, forgeProgress, RELIQUE_SLOTS, SLOT_LABELS, rollRelique, reliqueEffect, equipRelique, rangeInventory, meltGold, fusionsMythiques, forgerMythique, BASE_INVENTORY_CAP,
    applyRelicMult, relicDamageMult, warCryDurationMult, sumEffects, maxForgeLevel, nextForgeCap, forgeCost, forgeRelique, forgeReliqueMax, sacrificeCandidates, sacrificeRelique, SACRIFICE_COUNT,
    stackInventory } from './lib/reliques.js'
  import { PRESTIGE_MIN_ZONES, gloireGain, rarityWeights } from './lib/prestige.js'
  import { BRANCHES, treeEffects, buyNode, buyAllAffordable, nodeById, buyEcho, buyEchoMax, sanitizeEchoes, branchNodes } from './lib/tree.js'
  import { treeView, nextNode } from './lib/tree-view.js'
  import { wornReliques, haloMult, bannerMult, rageMult, blazeMult, chargeTicks, awakenedHp, reapedHp, drawGolden,
    featMult, stretchSurge, fanfareSurge } from './lib/wonders.js'
  import { ENEMY_TYPES, affinityMult, affinityLabel, computeHit, averageHit, critOverflow, BASE_CRIT_CHANCE, BASE_CRIT_MULT, armorMult, facedArmor, perSecond, TICK_MS, critTitle } from './lib/combat.js'
  import { ROLES, roleEffects, roleName, techniqueLine, roleProgress, roleLabel } from './lib/roles.js'
  import { compositionValue, bestNextStep } from './lib/composition.js'
  import { ACTIVES, ACTIVE_IDS, activeTimings, activeEffects, passiveEffects, freshActiveState, isActiveUnlocked } from './lib/actives.js'
  import { BIOMES, DEFAULT_BIOME, biomeById, biomeEffects, isBiomeUnlocked, resolveBiome, nextBiome, buyBiome, sanitizeLegendBiomes } from './lib/biomes.js'
  import { PANTHEON, PANTHEON_BUY_MODES, LEGENDE_MIN_ZONE, legendeKnown, legendeGain, canEnterLegende, emptyPantheon,
    levelOf as pantheonLevel, buyPantheon, buyPantheonMax, respecPantheon, pantheonEffects, totalSpent as legendeSpent, buySacre, pantheonRate } from './lib/legende.js'
  import { VOEUX, VOEU_IDS, voeuEffects, unlockedVoeux, resolveVoeu } from './lib/voeux.js'
  import { etendardActif, peutPercher, peutRelacher, oiseauRepris, dureeDeGarde, apresBoss, gerbesDEnvol, NOMS_OISEAUX } from './lib/banniere.js'
  import { SERMENTS, MATIERES, sermentEffects, metaSousSerment, sermentsOuverts, sanitizeSceaux, jurer, resolveSerment,
    sermentTenu, noterZone, sceauxGagnes, sceauAmeliore } from './lib/serments.js'
  import { TELEGRAPHS, TELEGRAPH_THRESHOLDS, TELEGRAPH_TICKS, BREACH_DMG_MULT, BREACH_TICKS,
    telegraphsFor, isCountered, issueAnnonce, bossDebuffs, mobTelegraph, annonceGelee, tellOf } from './lib/boss.js'
  import { newlyUnlocked, achievementEffects,
    progress as achievementProgress, sanitizeAchievements, achievementById } from './lib/achievements.js'
  import { nextMilestone, trainingPrice, levelOf, rankOf, totalLevels, trainTroop, troopDmgMult, roleUpgradeMult, sanitizeDoctrines, sanitizeTroopUpgrades, trainTroopMax, RANK_LEVELS } from './lib/upgrades.js'
  import { NO_BLOW, techniquesOf, techniqueBlow, withBlow, finished, trainingView } from './lib/techniques.js'
  import { AUTO_RECRUIT_PER_TICK, BUY_MODES, DEFAULT_BUY_MODE, autoRecruitPick, clampFinite, isBuyMode, plannedPurchase } from './lib/economy.js'
  import { hordeSize, hordeHolds, hordeFoes, drawHordeGolden, hordeEnemy, sanitizeHorde } from './lib/horde.js'
  import HordePack from './components/HordePack.svelte'
  import { ecouler, retourner, sableCoule, verreArme, reserveDuSable, reprendre } from './lib/sablier.js'
  import { POUVOIRS, pouvoirsActifs, placesEnPlus, sommeilDuPouvoir } from './lib/pouvoirs.js'
  import Sablier from './components/Sablier.svelte'
  import { ARMEE_COMPTEE, SABLIER, TRESOR_DU_TOUR, CAMP, reglesDe, placer, tresorDuBoss, colOuvert, recalerRoles, gainDeRecrue, basculerRepos, sanitizeRepos } from './lib/regles.js'
  import { BASE_DPS, TROOPS as CONTENT_TROOPS, TROOP_ORDER, withSprites, troopsWithSprites, spriteAtRank, troopsInUniform, zoneAt, cycleOf, cycleLabel } from './lib/content.js'

  // Contenu (zones, troupes) : données pures dans src/lib/content.js, résolues
  // ici avec les URLs d'assets Vite. Voir withSprites().
  const SPRITE_URLS = Object.fromEntries(
    Object.entries(import.meta.glob('./assets/sprites/*.webp', { eager: true, import: 'default' }))
      .map(([path, url]) => [path.split('/').pop().replace('.webp', ''), url]),
  )
  // Les zones ne sont plus une map figée : elles sont générées à la demande et
  // il y en a toujours une de plus (zoneAt). Cache mémoïsé — une zone est
  // immuable, la recalculer à chaque render serait du gaspillage.
  // Cache mémoïsé : une zone est immuable POUR UN BIOME DONNÉ. La clé inclut donc
  // le biome et son multiplicateur de vagues — sans ça, changer de biome
  // continuerait de servir le bestiaire du précédent.
  const zoneCache = new Map()
  // `biomeId` est un ARGUMENT et pas seulement lu depuis le scope : les dérivés
  // qui appellent zoneOf doivent passer `biome` explicitement, sinon Svelte ne
  // voit pas la dépendance et ne recalcule jamais (le nom de la zone et son
  // nombre de vagues restaient ceux du biome précédent, alors que les ennemis
  // — spawnés impérativement — étaient corrects).
  function zoneOf(n, biomeId = biome, voieId = 'directe') {
    // `voieId` passé en ARGUMENT, jamais lu dans le corps : c'est le piège de
    // dépendance invisible du projet, et il figerait le nom de zone.
    const waveMult = biomeEffects(biomeId).waveMult * voieEffects(voieId).waveMult
    const key = `${biomeId}:${waveMult}:${n}`
    if (!zoneCache.has(key)) {
      zoneCache.set(key, withSprites({ [n]: zoneAt(n, biomeId, waveMult) }, SPRITE_URLS)[n])
    }
    return zoneCache.get(key)
  }
  // Le héros ne frappe plus de lui-même : c'est le clic du joueur. Sans armée,
  // cliquer est donc le SEUL moyen d'avancer — les premières secondes d'un run
  // se jouent au lieu de se regarder.
  const baseDps = 0
  let frappeNiveau = 0
  const TROOPS = troopsWithSprites(CONTENT_TROOPS, SPRITE_URLS)
  const RELIQUES = reliquesWithSprites(SPRITE_URLS)

  // tickMs DOIT rester entier constant. lastTickAt += n * tickMs reste exact
  // tant que c'est entier ; un buff qui modifierait tickMs corromprait l'horloge.
  const tickMs = TICK_MS
  const CARREFOUR_MS = 12000
  const LEGENDE_SCENE_MS = 1900
  const LEGENDE_SONS = { jacquerie: 'marteau', charge: 'faille', lances: 'arc', geant: 'bossMort', jugement: 'prestige' }
  const LEGENDE_SECOUSSES = ['charge', 'geant']
  const BUTIN_ANNONCE_MS = 4500
  const autosaveMs = 10000
  const PREMIERES_RECRUES = 3

  // Déclaré AVANT le reste du state : zoneOf() lit `biome` pour choisir le
  // bestiaire, et il est appelé dès l'initialisation de `enemy` ci-dessous.
  // Biome choisi pour le run courant, et record de profondeur JAMAIS remis à
  // zéro (c'est lui qui débloque les biomes, pas la progression du run).
  let biome = DEFAULT_BIOME
  let deepestEver = 0
  let legendeDeepest = 0   // profondeur atteinte depuis la dernière Légende
  let pendingBiome = DEFAULT_BIOME   // biome choisi dans l'écran de Croisade
  // Pierre de Vœu : une règle changée contre un renoncement. Comme le biome,
  // elle se choisit avant de partir et prend effet au prochain run.
  let voeu = null
  let pendingVoeu = null
  let pendingAvantGarde = false
  let runDepart = 1
  let departAchete = false
  let dragonAchete = false
  let dragonBoss = 0
  let dragonEcailles = 0
  let dragonCavalier = null
  let raccourcis = {}
  let raccourciId = 0
  let dragonRepas = 0
  let dragonGain = null
  let appetitEnAttente = false
  let eclosionEnAttente = null
  let pageCachee = false
  let avalage = null
  let avalageId = 0
  let dragonCoups = 0
  let brulure = null
  let crache = false
  let crachatId = 0
  let departChoisi = 1
  let sacre = false
  let sacreScene = false
  let sacreSceneId = 0
  let legendBiomes = []
  let choixLegende = false
  let serment = null
  let pendingSerment = null
  let sceaux = {}
  let oiseauGarde = null

  let gold = 0
  let counts = { paysan: 0, soldat: 0, chevalier: 0, champion: 0, paladin: 0 }
  let repos = []
  let campMessage = null
  let campSecoue = null
  let campId = 0
  let currentZone = 1
  let wave = 1
  let zonesUnlocked = 1
  let mobIdx = 0
  let enemy = zoneOf(1).mobs[0]
  let enemyHp = enemy.hpMax
  let isBoss = false
  let horde = null
  let hordeArrive = false
  let isHit = false
  let isRespawning = false
  let verre = null
  let verreBase = 0
  let pvDepart = 0
  let pvPerdu = 0
  let reserve = 0
  let sableDeReserve = 0
  let sableRecu = 0
  let sableRecuId = 0
  let isFlashing = false
  let showVictoryToast = false
  let army
  let victoryMessage = ''
  let isTransitioning = false
  let transitionZoneName = ''
  let transitionRelic = null
  let transitionTier = 0
  let transitionSceau = null
  let forgeFx = null
  let forgeFxId = 0
  let tierOpened = 0
  let tierOpenedId = 0
  let isShaking = false
  let isLegendaryFlash = false
  let activeState = freshActiveState()

  // Prestige. zonesCleared = boss de zone battus dans le run courant (base du
  // gain de Gloire) ; les trois autres survivent à la Croisade.
  let zonesCleared = 0
  // Vagues vaincues dans le run courant : c'est la base du gain de Gloire
  // (zonesCleared plafonne à 5 et donnait un gain constant à vie).
  let wavesCleared = 0
  let gloire = 0
  let treeNodes = []          // ids des nœuds de l'Arbre de Gloire possédés
  let echoes = {}             // niveaux d'Échos par branche (puits sans fin)
  let troopUpgrades = {}
  let oldDoctrines = {}
  let compagnonnages = []
  let prestigeCount = 0
  // Légende : deuxième couche de prestige. Elle remet l'Arbre à zéro et paie en
  // multiplicateurs sans plafond — la seule source de puissance exponentielle du
  // jeu (cf. docs/plans/2026-07-29-001).
  let legendePoints = 0
  let pantheon = emptyPantheon()
  let legendeCount = 0
  let pantheonRespecUsed = false
  let showLegendeScreen = false
  let legendTroops = []
  let legendScene = null
  let legendSceneId = 0
  let legendQueue = []
  // Succès. Seuls les ids obtenus sont persistés : les conditions sont des
  // prédicats purs sur l'état, donc rien à maintenir en double.
  let achievements = []
  let bossKills = 0
  let legendaryFound = 0
  // Compteurs à vie que l'état courant ne sait pas reconstituer. Tout le reste
  // (nœuds possédés, slots équipés, niveaux du Panthéon…) se dérive et n'est
  // donc pas persisté en double.
  let wavesTotal = 0
  let critCount = 0
  let activesCast = 0
  let forgeCount = 0
  let fuseCount = 0
  let goldTotal = 0
  let biomesSeen = []
  let neantCrusades = 0
  let deepestNoTree = 0
  let exploits = []
  let showAchievements = false
  let achievementFile = []
  let activesHeight = 0   // mesurée, pas devinée : sert de réserve en bas de page
  // Conseil du retour : des arbitrages rencontrés pendant l'absence. Ce n'est
  // PAS de la progression hors-ligne — le jeu l'exclut délibérément — ce sont
  // des décisions qui attendent.
  let conseil = []
  let showConseil = false
  let conseilBilan = null
  let rythme = RYTHME_NEUF
  let coupDeTambour = null
  let coupsEnAttente = []
  let ondes = 0
  let maintenant = Date.now()   // avancé par le tick : la Patine mûrit à l'horloge murale
  // Route : la voie empruntée pour la zone courante. « directe » = aucun pari.
  let voie = 'directe'
  let carrefour = null          // les voies proposées pendant la transition
  let zonesBattues = 0
  let zonesForcees = 0
  // Son. Le lecteur est créé une fois ; le contexte n'est réveillé qu'au premier
  // geste du joueur — les navigateurs interdisent le son avant.
  let soundOn = true
  let volume = 0.5
  const lecteur = creerLecteur(() => new (window.AudioContext || window.webkitAudioContext)(), {
    urls: urlsDesSons(import.meta.glob('./assets/sounds/*.m4a', { eager: true, query: '?url', import: 'default' })),
    chercher: (url) => fetch(url),
  })
  const FOND_SONORE = 0.25
  const sonner = (id, ton) => lecteur.jouer(id, { soundOn, volume: tirOuvert ? volume * FOND_SONORE : volume, ton })
  const sonnerTir = (id) => lecteur.jouer(id, { soundOn, volume })

  // Un aperçu à chaque réglage : sans retour immédiat, on règle à l'aveugle.
  function reglerSon() {
    lecteur.reveiller()
    sonner('recrutement')
    saveSound({ soundOn, volume })
  }
  // Réglages : pour l'instant l'export/import de save, seul filet contre la
  // perte d'un localStorage. Deux couches de prestige et 200 succès ne se
  // reconstituent pas.
  let showSettings = false
  let parties = []
  let exportCode = ''
  let importText = ''
  let importError = ''
  let importPreview = null
  let copied = false
  // Scène de boss : annonces télégraphiées et leur résolution.
  let bossPlan = []            // les annonces prévues pour ce boss
  let bossFired = []           // seuils déjà déclenchés
  let bossMissed = []          // annonces ratées : leurs malus durent jusqu'à la mort
  let bossTelegraph = null     // annonce en cours, null sinon
  let bossTicksLeft = 0
  let breachTicksLeft = 0
  let failleFoudre = false
  let bossCrushed = false
  let bossJudged = false
  let showPrestigeScreen = false
  let showArbre = false
  let herald = null
  let visiteur = null
  let visiteurCle = 0
  let visiteurAttente = null
  let premierVisiteur = false
  let elan = null
  let tir = tirNeuf()
  let tirOuvert = false
  let manche = null
  let salves = []
  let salveId = 0
  let voleeDue = false
  let voleeArgent = false
  let golden = false
  let mined = false
  let vein = 0
  let strikes = 0
  let surplus = 0
  let chargeWait = 0
  let techniqueBeat = 0
  let sceneFx = []
  let feats = []
  let showBarracks = false   // modale des améliorations de troupes
  let showStats = false
  let showBag = false
  let rangementFile = []
  let rangementId = 0
  let rangementCache = null
  let rangementSac = null
  let bilanRangement = null
  let transitionRangement = null
  $: if (!showBag) rangementSac = null
  let selectedNodeId = null   // nœud mis en avant dans le panneau de détail

  // Mode d'achat (×1 / ×10 / MAX). Persisté : c'est une préférence, la
  // redemander à chaque session serait la friction qu'on vient de supprimer.
  let buyMode = DEFAULT_BUY_MODE
  let autoRecruitOn = true
  let autoFlash = {}
  let autoFlashId = 0

  let inventory = []
  let equipped = { arme: null, armure: null, banniere: null, amulette: null }
  let nextReliqueUid = 0
  // Machinerie interne du catch-up. Initialisé dans onMount (performance.now()
  // n'a de sens qu'au mount).
  let lastTickAt = 0
  let departAbsence = null
  let bilanAbsence = null
  let bilanId = 0

  let pops = []
  let nextPopId = 0

  // Track tous les setTimeout pour cleanup au unmount/HMR.
  const pendingTimeouts = new Set()
  function later(fn, ms) {
    const id = setTimeout(() => {
      pendingTimeouts.delete(id)
      fn()
    }, ms)
    pendingTimeouts.add(id)
  }

  // Marge sur le cleanup vs animation CSS (animation: 1s damage, 1.2s gold).
  // 100 ms de plus pour éviter un micro-flash si le main thread est chargé
  // au moment de la dernière frame de l'animation.
  const AVALAGE_MS = 1200
  const GAIN_MS = 1800
  const POP_LIFE_MS = { damage: 1100, crit: 1400, smite: 1600, gold: 1300, relic: 1700, visiteur: 2300, reap: 1300, awaken: 1600, charge: 1600, rythme: 1000, pas: 1200, onde: 1300, technique: 1300, finish: 1500, brulure: 1100, perce: 1300 }

  function pushPop(kind, value, x = Math.random() * 80 - 40, duree = POP_LIFE_MS[kind]) {
    const id = nextPopId++
    pops = [...pops, { id, kind, value, x, duree }]
    later(() => pops = pops.filter(p => p.id !== id), duree)
  }

  // Coût recalculé depuis le primitif (convention US 3 : ne pas lire la dérivée —
  // robuste si un futur buff mute counts entre le render et le click).
  // costMult et mode passés en arguments (et non lus depuis le dérivé `meta`) :
  // sinon la dépendance à metaLevels/buyMode serait invisible pour Svelte, et
  // `troopRows` ne se recalculerait pas à l'achat d'Intendance.
  function purchaseOf(id, mode, costMult) {
    // Le coût du biome se compose avec celui de l'Arbre (Intendance).
    return plannedPurchase(mode, TROOPS[id].baseCost, counts[id], gold, costMult * currentBiomeFx().troopCostMult)
  }

  function recruit(id) {
    if (!isTroopUnlocked(id)) return
    // Recalculé depuis le primitif au moment du clic, jamais lu depuis la
    // dérivée affichée : l'or a pu bouger entre le render et le clic.
    const { count, cost } = purchaseOf(id, buyMode, meta.costMult)
    if (count === 0) return
    gold -= cost
    counts = { ...counts, [id]: counts[id] + count }
    army?.hop(id)
  }

  function addToInventory(arrivals, cap = inventoryCap) {
    const range = rangeInventory(inventory, arrivals, cap, nextReliqueUid)
    inventory = range.inventory
    marquer(...exploitsDesReliques({ inventory: arrivals }))
    nextReliqueUid = range.nextUid
    fuseCount += range.fusions.length
    legendaryFound += range.fusions.filter(f => f.relic.rarity === 'legendaire').length
    const or = meltGold(range.melted, meta.meltMult)
    gold = clampFinite(gold + or, gold)
    return cumulRangement(null, { fusions: range.fusions, melted: range.melted, or })
  }

  function sonnerFusion(rapport) {
    if (rapport?.fusions.some(f => f.relic.rarity === 'legendaire')) sonner('legendaire')
  }

  function montrerRangement(rapport, enDirect = true) {
    if (!rapport) return
    if (!enDirect || document.hidden) {
      rangementCache = cumulRangement(rangementCache, rapport)
      return
    }
    sonnerFusion(rapport)
    if (showBag) rangementSac = rapport
    else if (isTransitioning) transitionRangement = cumulRangement(transitionRangement, rapport)
    else rangementFile = [...rangementFile, { ...rapport, id: ++rangementId }]
  }

  function remettreRangement() {
    if (document.hidden) return
    const rapport = rangementCache
    rangementCache = null
    montrerRangement(rapport)
  }

  function rangerSauvegarde() {
    const rapport = addToInventory([], Infinity)
    if (!rapport) return
    bilanRangement = rapport
    saveNow(state())
  }

  function rangerApresChargement() {
    svelteTick().then(() => {
      toutAnnoncer = true
      rangerSauvegarde()
      return svelteTick()
    }).then(() => { toutAnnoncer = false })
  }

  function triggerForgeFx(fx) {
    const my = ++forgeFxId
    forgeFx = { ...fx, id: my }
    later(() => { if (my === forgeFxId) forgeFx = null }, 1000)
  }

  let mythicScene = null
  let mythicSceneId = 0
  function triggerMythicScene(relic) {
    const my = ++mythicSceneId
    mythicScene = { key: my, relic }
    later(() => { if (my === mythicSceneId) sonner('legendaire') }, 900)
    later(() => { if (my === mythicSceneId) mythicScene = null }, 2800)
  }

  function fondreMythique(defId) {
    if (mythicScene) return
    const res = forgerMythique(inventory, equipped, defId, nextReliqueUid)
    if (!res) return
    inventory = res.inventory
    equipped = res.portee ? { ...res.equipped, [RELIQUES[defId].slot]: horodater(res.relic, res.relic.equippedAt ?? Date.now()) } : res.equipped
    nextReliqueUid += 1
    saveNow(state())
    triggerMythicScene(res.relic)
  }

  function pouvoirAffiche(relic, zone, sermentId) {
    if (relic.rarity !== 'mythique') return null
    const slot = RELIQUES[relic.defId].slot
    return { ...POUVOIRS[slot], sommeil: sommeilDuPouvoir(slot, zone, sermentId) }
  }

  function triggerForgeHit(kind, slot, level, levels = 1) {
    const big = Math.floor(level / RELIC_TIER_LEVELS) > Math.floor((level - levels) / RELIC_TIER_LEVELS)
    triggerForgeFx({ kind, slot, big, levels })
    lecteur.reveiller()
    sonner('marteau')
  }

  function triggerTierOpened(tier) {
    const my = ++tierOpenedId
    tierOpened = tier
    later(() => sonner('legendaire'), 600)
    later(() => { if (my === tierOpenedId) tierOpened = 0 }, 3500)
  }

  // Forger la relique d'un slot : de l'or contre un niveau, donc plus d'effet.
  function forgeSlot(slot) {
    const relic = equipped[slot]
    if (!relic) return
    const res = forgeRelique(relic, gold, maxForgeLevel(deepestEver))
    if (!res) return
    gold = res.gold
    equipped = { ...equipped, [slot]: res.relic }
    forgeCount += 1
    triggerForgeHit('forge', slot, res.relic.level)
    saveNow(state())
  }

  function forgeSlotMax(slot) {
    const relic = equipped[slot]
    if (!relic) return
    const lot = forgeReliqueMax(relic, gold, maxForgeLevel(deepestEver), patineMult(relic.equippedAt, maintenant) * relicBoost)
    if (!lot) return
    gold = lot.gold
    equipped = { ...equipped, [slot]: lot.relic }
    forgeCount += lot.levels
    if (lot.levels >= FORGE_DUN_COUP) marquer('forge-max')
    triggerForgeHit('forge', slot, lot.relic.level, lot.levels)
    saveNow(state())
  }

  function sacrifice(slot) {
    const res = sacrificeRelique(equipped[slot], inventory, maxForgeLevel(deepestEver))
    if (!res) return
    inventory = res.inventory
    equipped = { ...equipped, [slot]: res.relic }
    triggerForgeHit('sacrifice', slot, res.relic.level)
    saveNow(state())
  }

  // Ce que porte chaque slot : effet exact, niveau, prix de la forge.
  // Le Vœu de Fer ramène l'armée à un seul emplacement de relique.
  $: usableSlots = vowFx.relicSlots ? RELIQUE_SLOTS.slice(0, vowFx.relicSlots) : RELIQUE_SLOTS
  $: pouvoirs = pouvoirsActifs(equipped, usableSlots, serment?.id)
  $: familles = famillesPortees(equipped, usableSlots, serment?.id)
  $: famillesEveillees = familles.filter(f => f.palier)
  $: sableGele = breachTicksLeft > 0 && pouvoirs.has(POUVOIRS.armure.id)
  $: forgeCap = maxForgeLevel(deepestEver)
  $: forgeCapNext = nextForgeCap(deepestEver)
  $: equippedRows = usableSlots.map(slot => {
    const relic = equipped[slot]
    if (!relic) return { slot, label: SLOT_LABELS[slot], relic: null }
    const def = RELIQUES[relic.defId]
    const brut = reliqueEffect(relic.defId, relic.rarity, relic.level)
    const patine = patineMult(relic.equippedAt, maintenant)
    const effect = brut ? applyRelicMult(brut, patine * relicBoost) : brut
    const next = reliqueEffect(relic.defId, relic.rarity, (relic.level ?? 0) + 1)
    const palier = patinePalier(patine)
    const suivant = prochainPalier(patine)
    const level = relic.level ?? 0
    const cost = forgeCost(relic.rarity, level, forgeCap)
    const nextPct = next ? applyRelicMult(next, patine * relicBoost).pct : 0
    const saturated = nextPct <= effect.pct
    return {
      slot,
      label: SLOT_LABELS[slot],
      relic,
      def,
      effect,
      patine,
      palier,
      suivant,
      level,
      nextPct,
      saturated,
      lot: forgeReliqueMax(relic, gold, forgeCap, patine * relicBoost),
      ...forgeProgress(level, forgeCap),
      copies: level < forgeCap && !saturated ? sacrificeCandidates(relic, inventory).length : 0,
      forgeesPrises: sacrificeCandidates(relic, inventory).slice(0, SACRIFICE_COUNT).filter(r => r.level > 0).map(r => r.level),
      cost,
      affordable: cost !== null && gold >= cost,
      funded: cost ? Math.min(1, Math.max(0, gold / cost)) : 1,
      color: RARITIES[relic.rarity].color,
      rarityLabel: RARITIES[relic.rarity].label,
      pouvoir: pouvoirAffiche(relic, currentZone, serment?.id),
    }
  })

  // Total cumulé par nature d'effet : c'est ce qu'un joueur veut lire d'un coup.
  $: relicTotals = sumEffects(relicEffects)

  $: inventoryRows = stackInventory(inventory).map(s => {
    const changements = changementsSiPortee(equipped, usableSlots, serment?.id, s.relic.defId)
    return { ...s, def: RELIQUES[s.relic.defId], effect: applyRelicMult(s.effect, relicBoost), changements, endort: changements.some(c => c.vers < c.de) }
  })

  $: bagUpgrades = upgradeSlots(equippedRows, inventoryRows)
  $: fusions = fusionsMythiques(inventory, equipped).map(f => ({ ...f, def: RELIQUES[f.defId] }))

  let famillesAAnnoncer = []
  $: if (!showBag && famillesAAnnoncer.length) annoncerFamilles()

  function annoncerFamilles() {
    pushPop('visiteur', famillesAAnnoncer.map(annonceFamille).join(' · '))
    famillesAAnnoncer = []
  }

  function equip(relic) {
    // Horodaté à l'équipement : la Patine mûrit à partir d'ici, et repart de
    // zéro si on change d'avis. Sans cette remise à zéro, il n'y a pas de coût
    // d'opportunité — donc pas de décision.
    const worn = equipped[RELIQUES[relic.defId].slot]
    const next = equipRelique(inventory, equipped, horodater(relic, Date.now()))
    const portees = famillesIci
    const avant = portees()
    equipped = next.equipped
    const changes = paliersChanges(avant, portees())
    famillesAAnnoncer = [
      ...famillesAAnnoncer.filter(a => !changes.some(c => c.id === a.id)),
      ...changes.filter(c => c.vers > c.de),
    ]
    inventory = next.inventory.filter(r => r.uid !== worn?.uid)
    montrerRangement(addToInventory(worn ? [worn] : [], Infinity))
    saveNow(state())           // action utilisateur : persister tout de suite
  }

  // Multiplicateurs des reliques équipées, recalculés depuis le primitif
  // (equipped + catalogue), jamais depuis la dérivée dps.
  // `maintenant` avance avec le tick : sans lui, la Patine ne se recalculerait
  // jamais pendant une session — c'est le piège de dépendance invisible du
  // projet, appliqué au temps.
  $: relicBoost = meta.relicEffectMult * legFx.relicMult * achFx.relicMult * vowFx.relicMult
  function effetsPortes(slots, porte, boost, quand) {
    return slots
      .map(s => porte[s])
      .filter(Boolean)
      .map(r => {
        const e = reliqueEffect(r.defId, r.rarity, r.level)
        if (!e) return null
        return { ...applyRelicMult(e, patineMult(r.equippedAt, quand) * boost), defId: r.defId }
      })
      .filter(Boolean)
  }
  const orDesReliques = (effets) => 1 + effets.filter(e => e.type === 'gold').reduce((s, e) => s + e.pct / 100, 0)
  $: reliquesDorment = sermentEffects(serment?.id).sansReliques
  $: relicEffects = reliquesDorment ? [] : effetsPortes(usableSlots, equipped, relicBoost, maintenant)
  $: relicDmgMult = relicDamageMult(relicEffects, enemy?.type, isBoss)
  $: relicGoldMult = orDesReliques(relicEffects)

  // Effets de l'Arbre de Gloire, dérivés des nœuds possédés (primitif durable).
  $: meta = metaSousSerment(serment?.id, treeEffects(treeNodes, echoes))
  // Le biome durcit les ennemis et bonifie tout ce qu'ils rapportent. On le lit
  // TOUJOURS depuis le primitif `biome` et jamais depuis un dérivé : `doPrestige`
  // et `hydrate` changent `biome` puis appellent `spawnNextEnemy()` dans le même
  // tour synchrone, où un `$:` n'est pas encore recalculé (le premier ennemi
  // sortait alors avec les PV du biome précédent).
  function currentBiomeFx() {
    return biomeEffects(biome)
  }

  function currentMeta() {
    return metaSousSerment(serment?.id, treeEffects(treeNodes, echoes))
  }

  function emplacementsOuverts() {
    const { relicSlots } = voeuEffects(voeu)
    return relicSlots ? RELIQUE_SLOTS.slice(0, relicSlots) : RELIQUE_SLOTS
  }

  function currentWorn() {
    if (sermentEffects(serment?.id).sansReliques) return []
    return wornReliques(equipped, emplacementsOuverts())
  }

  function tirerButin(poids = dropWeights) {
    return rollRelique(Math.random, poids, wornReliques(equipped, emplacementsOuverts()))
  }

  function pouvoirsIci() {
    return pouvoirsActifs(equipped, emplacementsOuverts(), serment?.id)
  }

  const runningActives = (states) => Object.values(states).filter(a => a.active).length
  const lastingMult = (fx, worn, zones) => haloMult(fx.haloPct, worn) * bannerMult(fx.bannerPct, zones)

  function famillesIci() {
    return famillesPortees(equipped, emplacementsOuverts(), serment?.id)
  }

  function visitorDelay() {
    return attenteTicks(Math.random(), tickMs, meta.lurePct, effetsDeFamille(famillesIci()).attenteMult)
  }

  let sceneFxId = 0
  function playScene(kind, ms, donnees = {}) {
    const id = ++sceneFxId
    sceneFx = [...sceneFx, { ...donnees, id, kind }]
    later(() => sceneFx = sceneFx.filter(f => f.id !== id), ms)
  }

  $: worn = reliquesDorment ? [] : wornReliques(equipped, usableSlots)
  $: lasting = lastingMult(meta, worn, zonesCleared)
  $: rage = meta.ragePct ? (rageMult(meta.ragePct, strikes) - 1) * 100 / meta.ragePct : 0
  $: blazing = blazeMult(meta.blazePct, runningActives(activeState)) > 1
  $: orbit = meta.haloPct ? worn.map(relic => ({ def: RELIQUES[relic.defId], rarity: relic.rarity })) : []
  // Dérivé réservé à l'AFFICHAGE, qui n'a pas cette contrainte de timing.
  $: biomeInfo = biomeById(biome)
  // La qualité des drops est un palier (0-3) que l'arbre fait monter.
  $: dropWeights = rarityWeights(meta.qualityLevel + biomeEffects(biome).qualityBonus + vowFx.qualityLevel)
  // L'Arbre agrandit la besace ; le cap reste une dérivée du primitif.
  $: inventoryCap = BASE_INVENTORY_CAP + meta.invCapBonus

  // Sous Silence, les actifs ne se lancent plus mais une fraction de leurs
  // effets est acquise en permanence.
  $: activeFx = muet
    ? passiveEffects(vowFx.passiveActivePct / 100, meta.activesUnlocked, tickMs)
    : activeEffects(activeState)
  // Ce que la COMPOSITION apporte, en plus du dps : chance de critique
  // (paysans), dégâts d'armée (soldats), pénétration (chevaliers),
  // multiplicateur de critique (champions).
  $: regleDuTour = reglesDe(currentZone, serment?.id, { ...voieEffects(voie), placesEnPlus: placesEnPlus(pouvoirs) })
  $: placesAppelees = regleDuTour.limite - reglesDe(currentZone, serment?.id, voieEffects(voie)).limite
  $: alignes = placer(counts, regleDuTour.limite, repos)
  $: roleFx = roleEffects(alignes, roleMults)
  $: techniques = techniquesOf(alignes, troopUpgrades)
  $: roleMults = TROOP_ORDER.reduce((acc, id) => ({
    ...acc, [id]: roleUpgradeMult(troopUpgrades, id, oldDoctrines),
  }), {})
  // Le dps de chaque tier passe par SON multiplicateur (paliers + améliorations),
  // les bonus globaux et l'Arbre s'appliquent ensuite sur le total.
  // dps PAR TIER : les affinités se calculent tier par tier, une somme globale
  // ne permettrait pas de dire « tes paysans sont faibles ici ».
  $: troopDpsByTier = tierDps(TROOP_ORDER, TROOPS, counts, troopUpgrades, compagnonnages, alignes)

  // Multiplicateur global : tout ce qui ne dépend pas du tier ni de la cible.
  $: tauxPantheon = pantheonRate(sacre)
  $: legFx = pantheonEffects(pantheon, tauxPantheon)
  $: vowFx = voeuEffects(voeu)
  $: routeFx = voieEffects(voie)
  $: carrefourRows = (carrefour ?? []).map(id => ({ ...VOIES[id], picked: voie === id }))
  $: armeeDps = TROOP_ORDER.reduce((s, id) => s + (troopDpsByTier[id] ?? 0), 0)
  $: frappeDegats = frappeDamage(frappeNiveau, globalDmgMult)
  $: frappePrix = frappePrice(frappeNiveau)

  // Frapper à la main. On n'applique QUE les dégâts : la mort de la cible et sa
  // récompense restent gérées par le tick, qui repasse dans les 800 ms. Un
  // second chemin de mort en parallèle serait une source de bugs silencieux.
  function strikeArgs(damage, target, curse, skills, chance, power, roles, breach) {
    return {
      heroDps: damage,
      troopDps: {},
      enemyType: target.type,
      armorPct: facedArmor(target.armor, curse.armorPts, skills.armorCut),
      critChancePct: chance,
      critMult: power,
      critMultFactor: curse.critMult,
      ignoreArmor: skills.ignoreArmor,
      armorPen: roles.armorPen,
      globalMult: curse.dmgTakenMult * (breach > 0 ? BREACH_DMG_MULT : 1),
    }
  }

  function frapper(horodatage) {
    if (isTransitioning) return
    lecteur.reveiller()
    const coup = jugerFrappe(rythme, instantDuGeste(horodatage, performance.now()), lastTickAt, deepestEver, effetsDeFamille(famillesIci()).remplissage)
    rythme = coup.rythme
    coupDeTambour = { cle: (coupDeTambour?.cle ?? 0) + 1, verdict: coup.verdict }
    if (coup.verdict !== 'rate') sonner('tambour', 1 + cranDe(rythme.points) * 0.08)
    const poids = poidsDuCoup({ ...coup, points: rythme.points })
    if (isRespawning) coupsEnAttente = [...coupsEnAttente, { coup, poids }]
    else porterFrappe(coup, poids)
  }

  function porterFrappe(coup, poids) {
    if (coup.verdict === 'rate') {
      const hit = computeHit(strikeArgs(frappeDegats * poids.base, enemy, bossFx, activeFx, critChance, critMult, roleFx, breachTicksLeft))
      infliger(hit)
      sonner(hit.crit ? 'critique' : 'frappe')
      pushPop(hit.crit ? 'crit' : 'damage', hit.damage)
      return
    }
    const args = armyArgs({ breach: breachTicksLeft > 0 ? BREACH_DMG_MULT : 1 })
    const hit = computeHit(coupEnRythme(args, frappeDamage(frappeNiveau), poids))
    infliger(hit)
    pushPop('rythme', { damage: hit.damage, crit: hit.crit, parfait: coup.verdict === 'parfait' }, 0)
    if (armeeDps > 0 && coup.effets.length) porterEffets(coup.effets)
  }

  function porterEffets(effets) {
    const coups = effets.map(({ id, armeePct }) => {
      const args = armyArgs({ breach: armeePct / 100 * (breachTicksLeft > 0 ? BREACH_DMG_MULT : 1) })
      return computeHit({ ...args, ignoreArmor: args.ignoreArmor || id === 'onde' })
    })
    coups.forEach(infliger)
    const onde = effets.some(e => e.id === 'onde')
    pushPop(onde ? 'onde' : 'pas', coups.reduce((somme, hit) => somme + hit.damage, 0), 0)
    army?.lunge()
    if (onde) { ondes += 1; triggerShake(); sonner('faille') }
  }

  function infliger(hit) {
    enemyHp -= hit.damage
    if (hit.crit) { critCount += 1; triggerCritFlash() }
  }

  function ameliorerFrappe(acheter) {
    const res = acheter(frappeNiveau, gold)
    if (!res) return
    frappeNiveau = res.level
    gold = res.gold
    saveNow(state())
  }

  $: conseilCtx = {
    zoneGold: orOrdinaire(zoneOf(currentZone, biome, voie).mobs),
    pendingGloire,
    paysans: counts.paysan ?? 0,
  }

  // Appliquer un choix. Chaque carte échange deux monnaies : le gain est
  // calculé au moment du clic, sur l'état courant.
  function choisirConseil(carteId, cote) {
    const carte = conseil.find(c => c.id === carteId)
    if (!carte) return
    const effet = montants(carteId, conseilCtx)[cote] ?? {}
    if (effet.gold) {
      gold = clampFinite(gold + effet.gold, gold)
      goldTotal = clampFinite(goldTotal + effet.gold, goldTotal)
    }
    if (effet.gloire) gloire = clampFinite(gloire + effet.gloire, gloire)
    if (effet.paysans) counts = { ...counts, paysan: (counts.paysan ?? 0) + effet.paysans }
    const drops = []
    if (effet.relique) {
      for (let i = 0; i < effet.relique; i++) {
        const roll = tirerButin()
        drops.push({ uid: nextReliqueUid++, defId: roll.defId, rarity: roll.rarity })
      }
      legendaryFound += drops.filter(r => r.rarity === 'legendaire').length
      montrerRangement(addToInventory(drops))
    }
    conseil = conseil.filter(c => c.id !== carteId)
    conseilBilan = { carteId, cote, effet, reliques: drops.map(r => ({ ...r, def: RELIQUES[r.defId] })) }
    saveNow(state())
  }
  function fermerBilan() {
    conseilBilan = null
    if (!conseil.length) showConseil = false
  }
  function fermerConseil() {
    conseilBilan = null
    showConseil = false
  }
  $: bossFx = bossDebuffs(bossMissed, isBoss ? 1 : biomeEffects(biome).jugement?.malusWeight ?? 1)
  // Le Vœu de Silence coupe les actifs — donc aussi les annonces de boss : il
  // n'y aurait rien à contrer, et laisser tomber trois malus imparables serait
  // une punition, pas un renoncement.
  $: muet = vowFx.mute
  $: voeuRows = VOEU_IDS.map(id => ({
    ...VOEUX[id],
    unlocked: unlockedVoeux(treeNodes).includes(id),
    picked: pendingVoeu === id,
    current: voeu === id,
  }))

  // Ce que valent réellement les rôles, ici et contre CET ennemi. On passe le
  // contexte en argument plutôt que de le lire dans la fonction : sinon Svelte
  // ne verrait pas la dépendance et le chiffre resterait périmé.
  $: compoCtx = {
    heroDps: baseDps,
    troopDps: troopDpsByTier,
    enemyType: enemy?.type ?? null,
    armorPct: facedArmor(enemy?.armor, bossFx.armorPts, activeFx.armorCut),
    critChanceBase: BASE_CRIT_CHANCE + meta.critChanceBonus
      + relicEffects.filter(e => e.type === 'crit').reduce((s, e) => s + e.pct, 0)
      + activeFx.critBonus,
    critMultBase: BASE_CRIT_MULT + meta.critMultBonus,
    ignoreArmor: activeFx.ignoreArmor,
    globalMult: globalDmgMult * lasting,
  }
  $: compo = compositionValue(alignes, roleMults, compoCtx)
  $: compoRows = troopRows
    .filter(t => t.unlocked && compo.per[t.id])
    .map(t => ({ ...t, ...compo.per[t.id] }))
  $: compoAdvice = bestNextStep(alignes, roleMults, compoCtx,
    troopRows.filter(t => t.unlocked).map(t => t.id))
  // Le chiffre qui monte doit se voir monter : c'est le seul retour visuel du
  // levier le plus profond du jeu.
  let compoPeak = 1
  $: if (compo.ratio > compoPeak + 0.004) { compoPeak = compo.ratio; flashCompo() }
  let isCompoUp = false
  let compoFlashId = 0
  function flashCompo() {
    const my = ++compoFlashId
    isCompoUp = true
    later(() => { if (my === compoFlashId) isCompoUp = false }, 900)
  }
  // L'actif attendu se met en avant : l'appariement doit se lire sans texte.
  $: awaitedCounter = bossTelegraph ? TELEGRAPHS[bossTelegraph].counter : null
  function baseSources(skills, tree, pantheonFx, achievementFx, roles) {
    return { skills: skills.dmgMult, tree: tree.dmgMult, pantheon: pantheonFx.dmgMult, achievements: achievementFx.dmgMult, roles: 1 + roles.armyDmgPct / 100 }
  }
  $: baseDmgMult = product(factorList(BASE_FACTORS, baseSources(activeFx, meta, legFx, achFx, roleFx)))
  $: globalDmgMult = baseDmgMult * relicDmgMult

  // Chance de critique : base + points apportés par les reliques équipées.
  $: critChance = BASE_CRIT_CHANCE
    + relicEffects.filter(e => e.type === 'crit').reduce((s, e) => s + e.pct, 0)
    + activeFx.critBonus
    + roleFx.critChance
    + meta.critChanceBonus
    + bonusCritique(rythme.points)

  // Le dps AFFICHÉ est une moyenne (crit et armure compris) et pas le dernier
  // tirage : un joueur veut une valeur stable pour comparer ses achats.
  $: elanFx = elanEffets(elan)
  $: tirFx = tirMult(tir)
  $: critMult = BASE_CRIT_MULT + roleFx.critMultBonus + meta.critMultBonus
  // Ce que le joueur voit doit être ce qui s'applique : au-delà de 100 points,
  // la chance plafonne et le surplus est déjà passé en puissance. Afficher
  // « 183% » annoncerait une valeur que le combat n'utilise pas.
  $: critAffiche = critOverflow(critChance, critMult)

  $: armyChain = factorList(ARMY_FACTORS, {
    ...baseSources(activeFx, meta, legFx, achFx, roleFx),
    appetit: appetiteMult(dragonBoss, tauxPantheon),
    dragon: 1 + dragonShare(dragonBoss, dragonEcailles),
    relics: relicDmgMult,
    halo: haloMult(meta.haloPct, worn),
    banner: bannerMult(meta.bannerPct, zonesCleared),
    rage: rageMult(meta.ragePct, strikes),
    blaze: blazeMult(meta.blazePct, runningActives(activeState)),
    surge: elanFx.dmgMult,
    volley: tirFx,
    curse: bossFx.dmgTakenMult,
    breach: breachTicksLeft > 0 ? BREACH_DMG_MULT : 1,
  })
  $: dragonBonus = dragonShare(dragonBoss, dragonEcailles)
  $: meneurDore = golden || Boolean(enemy.dorees?.includes(0))
  $: if (eclosionEnAttente && !pageCachee && !isTransitioning && !evolution && !avalage && !showBag && !fenetreOuverte) jouerEclosion()
  $: if (appetitEnAttente && !eclosionEnAttente && !isTransitioning && !evolution && !avalage) annoncerAppetit()
  $: headerArgs = {
    heroDps: baseDps,
    troopDps: troopDpsByTier,
    enemyType: enemy?.type ?? null,
    armorPct: facedArmor(enemy?.armor, bossFx.armorPts, activeFx.armorCut),
    critChancePct: critChance,
    critMult,
    critMultFactor: bossFx.critMult,
    ignoreArmor: activeFx.ignoreArmor,
    armorPen: roleFx.armorPen,
    globalMult: product(armyChain.filter(f => f.id !== 'surge')),
  }
  $: dps = averageHit(headerArgs)
  $: armureAffichee = Math.round(100 * (1 - armorMult(
    facedArmor(enemy?.armor, bossFx.armorPts, activeFx.armorCut), activeFx.ignoreArmor, roleFx.armorPen)))
  $: zone = zoneOf(currentZone, biome, voie)
  $: hpPercent = Math.max(0, enemyHp / enemy.hpMax * 100)
  $: wear = wearStage(enemyHp / enemy.hpMax)
  // Déblocage : donnée, pas branche. Une troupe demande une zone (`unlockZone`)
  // et éventuellement un achat de Forge (`requiresMeta`).
  function isTroopUnlocked(id, troopsUnlocked = meta.troopsUnlocked) {
    const t = TROOPS[id]
    if (zonesUnlocked < t.unlockZone) return false
    return !t.requiresMeta || troopsUnlocked.includes(t.requiresMeta)
  }

  $: effectifTotal = TROOP_ORDER.reduce((s, id) => s + counts[id], 0)
  $: premiersPas = prestigeCount === 0 && legendeCount === 0 && effectifTotal < PREMIERES_RECRUES && troopRows[0].buyCount > 0
  $: jetons = TROOP_ORDER.filter(id => counts[id] > 0).map(id => ({
    id,
    pluriel: `${id}s`,
    spriteUrl: uniforms[id].spriteUrl,
    auCombat: alignes[id],
    auCamp: counts[id] - alignes[id],
    repos: repos.includes(id),
  }))
  $: fenetreOuverte = showBarracks || showArbre || showSettings || showAchievements || showLegendeScreen
    || showPrestigeScreen || showStats || (showConseil && (conseil.length > 0 || Boolean(conseilBilan)))

  $: legendeConnue = legendeKnown(legendeCount, legendeDeepest)

  $: cavalier = seatedRider(dragonBoss, dragonCavalier, id => troopRows.find(t => t.id === id)?.unlocked)

  $: dressed = legendarySkins(TROOPS, legendTroops, SPRITE_URLS, troopUpgrades)
  $: uniforms = troopsInUniform(dressed, troopUpgrades)

  $: troopRows = TROOP_ORDER.map(id => {
    const plan = purchaseOf(id, buyMode, meta.costMult)
    return {
      id,
      name: TROOPS[id].name,
      spriteUrl: uniforms[id].spriteUrl,
      dps: TROOPS[id].dps,
      hint: TROOPS[id].hint,
      count: counts[id],
      cost: plan.displayCost,
      buyCount: plan.count,
      buyQty: plan.displayQty,
      unlocked: isTroopUnlocked(id, meta.troopsUnlocked),
      mult: troopDmgMult(troopUpgrades, id, counts[id]) * compagnonnageMult(compagnonnages, id, counts),
      affinity: affinityLabel(id, enemy?.type ?? null),
      role: ROLES[id],
      rank: rankOf(troopUpgrades, id),
      etoile: fourthStar(id, legendTroops, troopUpgrades, false),
      roleProgress: roleProgress(id, counts[id], roleMults[id]),
      nextAt: nextMilestone(counts[id]),
      autoBought: !!autoFlash[id],
    }
  })

  // Le biome s'applique ICI, une fois, au moment du spawn : l'ennemi porte déjà
  // ses PV définitifs, donc tout le reste du combat (dégâts, barre de vie,
  // catch-up) n'a pas à connaître le biome.
  function scaledEnemy(base) {
    // La voie choisie au carrefour s'applique PAR-DESSUS le biome : elle ne
    // touche jamais le barème commun, seulement ses facteurs — comme une règle
    // de biome. Rien ne peut donc dériver hors des ordres de grandeur mesurés.
    const r = voieEffects(voie)
    const hpMult = currentBiomeFx().hpMult * r.hpMult
    const scaled = hpMult === 1 ? { ...base } : { ...base, hpMax: clampFinite(Math.round(base.hpMax * hpMult)) }
    if (r.bossArmorPts > 0 && base === zoneOf(currentZone, biome, voie).boss) {
      scaled.armor = Math.min(95, (base.armor ?? 0) + r.bossArmorPts)
    }
    return scaled
  }

  function hordeAt(after, vagues, dorees, goldenMult) {
    const { mobs } = zoneOf(currentZone, biome, voie)
    return hordeEnemy(hordeFoes(mobs, after, vagues).map(scaledEnemy), dorees, goldenMult)
  }

  let respawnId = 0
  function spawnNextEnemy(withAnim = false) {
    respawnId++
    const fx = currentMeta()
    const z = zoneOf(currentZone, biome, voie)
    if (!hordeHolds(horde, { legendeCount, wave, waves: z.waves })) horde = null
    if (wave === z.waves) {
      enemy = scaledEnemy(z.boss)
      isBoss = true
    } else if (horde) {
      if (!horde.dorees) {
        const draw = drawHordeGolden(fx, vein, horde.vagues)
        horde = { ...horde, dorees: draw.dorees }
        vein = draw.vein
      }
      enemy = hordeAt(mobIdx, horde.vagues, horde.dorees, fx.goldenMult)
      mobIdx = (mobIdx + horde.vagues) % z.mobs.length
      isBoss = false
    } else {
      mobIdx = (mobIdx + 1) % z.mobs.length
      enemy = scaledEnemy(z.mobs[mobIdx])
      isBoss = false
    }
    enemyHp = enemy.hpMax
    golden = false
    mined = false
    if (isBoss) {
      const relics = currentWorn().length
      enemyHp = awakenedHp(enemy.hpMax, fx.awakenPct, relics)
      if (withAnim && enemyHp < enemy.hpMax) pushPop('awaken', fx.awakenPct * relics, 0)
    } else {
      if (!enemy.horde) {
        mined = fx.goldenMult > 1 && vein > 0
        const draw = drawGolden(fx, vein)
        golden = draw.golden
        vein = draw.vein
      }
      enemyHp = reapedHp(enemy.hpMax, fx.reapPct, surplus)
      if (withAnim && enemyHp < enemy.hpMax) {
        pushPop('reap', enemy.hpMax - enemyHp, 0)
        playScene('reap', 700)
      }
    }
    surplus = 0
    strikes = 0
    isRespawning = false
    bossPlan = isBoss ? telegraphsFor(currentZone, zonesUnlocked) : []
    bossFired = []
    bossMissed = []
    bossTelegraph = null
    bossTicksLeft = 0
    breachTicksLeft = 0
    bossCrushed = false
    bossJudged = false
    herald = null
    brulure = null
    hordeArrive = !!enemy.horde && withAnim
    armerLeSablier()
  }

  function armerLeSablier() {
    pvDepart = enemyHp
    pvPerdu = 0
    const { sable } = regleIci()
    const arme = sable ? verreArme(isBoss ? sable.ticksBoss : sable.ticks * (enemy.horde ?? 1), reserve, pouvoirsIci()) : null
    reserve = 0
    sableDeReserve = arme ? arme.recu : 0
    verre = arme ? arme.verre : null
    verreBase = arme ? arme.verre.taille : 0
    montrerLeSableRecu(sableDeReserve)
  }

  function montrerLeSableRecu(ticks) {
    const myId = ++sableRecuId
    sableRecu = ticks
    if (ticks) later(() => { if (myId === sableRecuId) sableRecu = 0 }, 2000)
  }

  function retournerLeVerre() {
    verre = retourner(verre)
    if ((isBoss || biomeEffects(biome).jugement) && jugementRises({ owned: legendTroops, fighting: alignes, trained: troopUpgrades, judged: bossJudged })) {
      bossJudged = true
      bossMissed = []
      pushPop('visiteur', 'Le Jugement ! Le boss garde ses blessures.', 0)
      jouerLegende('jugement')
      return
    }
    const actifs = pouvoirsIci()
    brulure = null
    enemyHp = reprendre(enemyHp, pvDepart, actifs)
    pvPerdu = pvDepart - enemyHp
    surplus = 0
    strikes = 0
    bossFired = []
    bossMissed = []
    bossTelegraph = null
    bossTicksLeft = 0
    breachTicksLeft = 0
    pushPop('visiteur', actifs.has(POUVOIRS.arme.id)
      ? `${POUVOIRS.arme.sprite} La plaie reste ouverte !`
      : `${SABLIER.sprite} Le sable est écoulé ! L'ennemi reprend des forces.`, 0)
  }

  function resumeEnemy(saved) {
    const z = zoneOf(currentZone, biome, voie)
    const boss = wave === z.waves
    mobIdx = savedMobIdx(saved, z.mobs.length) ?? 0
    const tenue = hordeHolds(horde, { legendeCount, wave, waves: z.waves }) ? horde : null
    const recul = tenue?.vagues ?? 1
    const attendu = boss ? scaledEnemy(z.boss)
      : tenue ? hordeAt(mobIdx - recul, recul, tenue.dorees ?? [], currentMeta().goldenMult)
      : scaledEnemy(z.mobs[mobIdx])
    const hp = savedEnemyHp(saved, attendu)
    if (hp !== null && !boss) mobIdx = ((mobIdx - recul) % z.mobs.length + z.mobs.length) % z.mobs.length
    spawnNextEnemy()
    if (hp === null) return
    enemyHp = hp
    golden = !isBoss && saved.golden === true
    mined = false
    vein = saved.vein > 0 ? currentMeta().goldenVein : 0
    bossCrushed = saved.bossCrushed === true
    bossJudged = saved.bossJudged === true
    const { jugement } = biomeEffects(biome)
    if (!isBoss && !jugement) return
    const fight = restoreBoss(saved, hp / enemy.hpMax, isBoss ? undefined : jugement.ticks)
    bossFired = fight.fired
    bossMissed = fight.missed
    bossTelegraph = fight.telegraph
    bossTicksLeft = fight.ticksLeft
  }

  // Jalon de profondeur : entrer dans un nouveau cycle de thèmes (la Forêt
  // Sombre II après l'Enfer) est le vrai moment fort maintenant que le jeu n'a
  // plus de fin. Reprend la mécanique de l'ancien écran de victoire finale.
  // invocationId : annule les timers du jalon précédent s'il en reste (états désync).
  let depthInvocationId = 0
  function triggerDepthMilestone(cycle) {
    const myId = ++depthInvocationId
    isFlashing = true
    later(() => { if (myId === depthInvocationId) isFlashing = false }, 500)
    victoryMessage = `⚔ PROFONDEUR ${cycleLabel(cycle)} ⚔`
    showVictoryToast = true
    later(() => { if (myId === depthInvocationId) showVictoryToast = false }, 3000)
  }

  // Transition cinématique entre zones (path live uniquement). Pause le combat
  // ~2 s, affiche l'écran "LES RUINES", puis bascule sur la zone suivante.
  let transitionInvocationId = 0
  function cancelTransition() {
    transitionInvocationId++
    isTransitioning = false
    isFlashing = false
    carrefour = null
  }
  function startZoneTransition(next, relic, tier = 0, sceau = null) {
    const myId = ++transitionInvocationId
    isFlashing = true
    later(() => { if (myId === transitionInvocationId) isFlashing = false }, 500)
    isTransitioning = true
    transitionZoneName = zoneOf(next, biome, 'directe').name
    transitionRelic = relic
    transitionTier = tier
    transitionSceau = sceau
    if (tier) triggerTierOpened(tier)
    // Carrefour : on choisit sa voie pendant la transition, qui est déjà une
    // pause. Ne pas choisir n'immobilise rien — la voie directe s'applique.
    voie = 'directe'
    carrefour = voiesPour(next, { etroit: colOuvert(next, serment?.id) && biomeEffects(biome).relicDrops > 0 })
    rendreLaMain()
    if (cycleOf(next) > cycleOf(next - 1)) triggerDepthMilestone(cycleOf(next))
    // Avance la zone DURABLEMENT tout de suite (l'écran la couvre) : un saveNow
    // ou un reload pendant les 2 s reflète la nouvelle zone, pas l'ancien boss
    // (sinon : re-spawn du boss au reload → drop dupliqué).
    currentZone = next
    wave = 1
    isRespawning = true   // pause le tick (guard existant) + masque le sprite jusqu'au reveal
    later(() => {
      if (myId !== transitionInvocationId) return
      isTransitioning = false
      carrefour = null
      spawnNextEnemy(true)    // lève isRespawning
      pushPop('visiteur', `⏳ Temps écoulé : ${VOIES[voie].nom}`, 0)
    }, CARREFOUR_MS)
  }

  // Juice visuel (live only), invocationId-gardé comme les overlays.
  let shakeId = 0
  function triggerShake() {
    const my = ++shakeId
    isShaking = true
    later(() => { if (my === shakeId) isShaking = false }, 400)
  }
  // Flash bref sur critique : le retour visuel qui rend le hasard satisfaisant.
  let isCritFlash = false
  let critFlashId = 0
  let isSmite = false
  let smiteId = 0
  function triggerSmite() {
    const my = ++smiteId
    isSmite = true
    later(() => { if (my === smiteId) isSmite = false }, 450)
  }

  function triggerCritFlash() {
    const my = ++critFlashId
    isCritFlash = true
    later(() => { if (my === critFlashId) isCritFlash = false }, 220)
  }

  let legendaryId = 0
  function triggerLegendaryFlash() {
    const my = ++legendaryId
    isLegendaryFlash = true
    later(() => { if (my === legendaryId) isLegendaryFlash = false }, 600)
  }

  // Durées et cooldowns effectifs, une entrée par actif. L'Arbre réduit le
  // cooldown de TOUS les actifs ; les bonus de durée du Cri ne touchent que lui
  // (fidélité aux libellés — voir activeTimings).
  function timingOf(id, cooldownMult, biomeId, warCryMult = 1) {
    return activeTimings(id, {
      cooldownMult,
      warCryDurationMult: warCryMult,
      biomeWarCryDurMult: biomeEffects(biomeId).warCryDurMult,
      biomeWarCryCdMult: biomeEffects(biomeId).warCryCdMult,
    })
  }
  $: activeTiming = ACTIVES.reduce((acc, a) => ({
    ...acc,
    [a.id]: timingOf(a.id, meta.cooldownMult, biome, warCryDurationMult(relicEffects)),
  }), {})

  // Un invocationId par actif : deux actifs différents ne doivent pas annuler
  // les timers l'un de l'autre.
  const activeInvocations = {}
  let cooldownEnds = {}
  let activeEnds = {}
  function startCooldown(id, ms) {
    const my = activeInvocations[id]
    cooldownEnds[id] = performance.now() + ms
    later(() => {
      if (my !== activeInvocations[id]) return
      activeState = { ...activeState, [id]: { ...activeState[id], ready: true } }
    }, ms)
  }
  function resetActives() {
    ACTIVE_IDS.forEach(id => { activeInvocations[id] = (activeInvocations[id] ?? 0) + 1 })
    activeState = freshActiveState()
    cooldownEnds = {}
    activeEnds = {}
  }
  function resumeActives(saved) {
    const { cooldownMult } = metaSousSerment(serment?.id, treeEffects(treeNodes, echoes))
    const durations = Object.fromEntries(ACTIVE_IDS.map(id => [id, timingOf(id, cooldownMult, biome).cooldownMs]))
    resetActives()
    for (const [id, { remainingMs, elapsedMs }] of Object.entries(restoreCooldowns(saved?.cooldowns, durations))) {
      activeState = { ...activeState, [id]: { active: false, ready: false, elapsedMs } }
      startCooldown(id, remainingMs)
    }
  }
  function raccourcirLesRecharges(withAnim) {
    const now = performance.now()
    for (const id of ACTIVE_IDS) {
      if (activeState[id]?.ready) continue
      const reste = (cooldownEnds[id] ?? 0) - now
      const gagne = shavedCooldown(reste, (activeEnds[id] ?? 0) - now)
      if (!gagne) continue
      activeState = { ...activeState, [id]: { ...activeState[id], elapsedMs: (activeState[id].elapsedMs ?? 0) + gagne } }
      startCooldown(id, reste - gagne)
      if (withAnim) montrerRaccourci(id, gagne)
    }
  }
  function montrerRaccourci(id, gagne) {
    const key = ++raccourciId
    raccourcis = { ...raccourcis, [id]: { key, secondes: Math.max(1, Math.round(gagne / 1000)) } }
    later(() => { if (raccourcis[id]?.key === key) raccourcis = { ...raccourcis, [id]: null } }, 1200)
  }
  function castActive(id) {
    if (muet) return
    if (!activeState[id]?.ready) return
    const burstHits = ACTIVES.find(a => a.id === id)?.effect.burstHits
    if (burstHits) {
      if (isRespawning || isTransitioning || armeeDps <= 0) return
      const dmg = armyHit({ surge: elanFx.dmgMult, volley: tirFx, burst: burstHits }).damage
      enemyHp -= dmg
      pushPop('smite', dmg, 0)
      triggerSmite()
      sonner('critique')
    }
    activesCast += 1
    army?.lunge()
    lecteur.reveiller()
    const { durationMs, cooldownMs } = activeTiming[id]
    const my = (activeInvocations[id] = (activeInvocations[id] ?? 0) + 1)
    // Réassignation (et non mutation) : Svelte ne suit pas les objets imbriqués.
    activeState = { ...activeState, [id]: { active: true, ready: false } }
    later(() => {
      if (my !== activeInvocations[id]) return
      activeState = { ...activeState, [id]: { ...activeState[id], active: false } }
    }, durationMs)
    activeEnds[id] = performance.now() + durationMs
    startCooldown(id, cooldownMs)
  }

  // Les actifs présentables : débloqués, avec leur état et leur minuterie.
  $: activeRows = ACTIVES
    .filter(a => isActiveUnlocked(a.id, zonesUnlocked, meta.activesUnlocked))
    .map(a => ({
      ...a,
      active: activeState[a.id]?.active ?? false,
      ready: activeState[a.id]?.ready ?? true,
      elapsedMs: activeState[a.id]?.elapsedMs ?? 0,
      cdMs: activeTiming[a.id]?.cooldownMs ?? a.cooldownMs,
      durMs: activeTiming[a.id]?.durationMs ?? a.durationMs,
      durSec: a.effect.burstHits ? 0 : Math.round((activeTiming[a.id]?.durationMs ?? a.durationMs) / 1000),
    }))

  // --- Croisade (prestige) ---
  $: croisadeMeritee = croisadeOuverte(zonesCleared, runDepart)
  $: canPrestige = croisadeMeritee || retourOuvert(departAchete, runDepart)
  $: zonesJouees = zonesCleared - (runDepart - 1)
  $: avantGardeZone = pendingBiome === DEFAULT_BIOME ? zoneDeDepart(legendeDeepest) : 1
  $: gloryChain = factorList(GLORY_FACTORS, {
    tree: meta.gloireMult,
    pantheon: legFx.gloireMult,
    achievements: achFx.gloireMult,
    vow: vowFx.gloireMult,
    march: gloireMarche(zonesForcees, zonesBattues),
    feats: featMult(meta.featPct, zonesBattues),
    biomeReward: biomeEffects(biome).rewardMult,
    biomeRule: biomeEffects(biome).gloireMult,
  })
  $: profondeurGloire = profondeurComptee(zonesCleared, runDepart)
  $: restants = bossRestants(zonesCleared, runDepart)
  $: pendingGloire = gloryEarned(gloireGain(wavesCleared, profondeurGloire), gloryChain)
  $: departPropose = bornerDepart(departChoisi, deepestEver)
  $: choixDeBiome = choixDeDepart(departPropose, deepestEver, pendingBiome)
  $: choixDeLegende = choixDeDepart(departPropose, deepestEver, DEFAULT_BIOME)

  function choixDeDepart(zone, record, biomeId) {
    const { name, bgSprite } = zoneOf(zone, biomeId)
    return {
      zone, max: zoneMaxDepart(record), nom: name, visuel: SPRITE_URLS[bgSprite] ?? null,
      troupes: troupesOuvertes(zone).map(id => TROOPS[id].name),
    }
  }

  function choisirDepart(zone) {
    departChoisi = bornerDepart(zone, deepestEver)
    saveNow(state())
  }

  function acheterDepart() {
    const res = buyDepart(departAchete, legendePoints)
    if (!res) return
    departAchete = true
    legendePoints = res.points
    lecteur.reveiller()
    sonner('legendaire')
    saveNow(state())
  }

  function acheterBiome(id) {
    const res = buyBiome(legendBiomes, id, legendePoints)
    if (!res) return
    legendBiomes = res.owned
    legendePoints = res.points
    lecteur.reveiller()
    sonner('legendaire')
    saveNow(state())
  }

  function acheterSacre() {
    const res = buySacre(sacre, legendePoints)
    if (!res) return
    sacre = true
    legendePoints = res.points
    showLegendeScreen = false
    const my = ++sacreSceneId
    sacreScene = true
    later(() => { if (my === sacreSceneId) sacreScene = false }, 3200)
    lecteur.reveiller()
    sonner('legendaire')
    saveNow(state())
  }

  function demanderLegende() {
    if (departAchete) choixLegende = true
    else doLegende()
  }

  function orDeDepart(zone, fx, voeuMult) {
    const porte = orDesReliques(effetsPortes(emplacementsOuverts(), equipped, fx.relicEffectMult * legFx.relicMult * achFx.relicMult * voeuMult, maintenant))
    return Math.floor(butinSaute(zone, biome) * porte * fx.goldMult * legFx.goldMult * achFx.goldMult)
  }
  $: croisadeAchats = croisadeMeritee ? croisadeBuys(gloire, pendingGloire, treeNodes, echoes) : []

  function marquer(...ids) {
    exploits = noterExploits(exploits, ids)
  }

  // --- Succès ---
  // Instantané recalculé par Svelte : la vérification suit l'état sans qu'aucun
  // appelant n'ait à penser à la déclencher.
  $: exploits = noterExploits(exploits, exploitsDesReliques({ equipped, inventory, familles }))
  $: achievementSnapshot = {
    ...releveExploits({
      exploits, equipped, inventory, familles, legendTroops, troopUpgrades, sceaux,
      tirRecord: tir.record, departAchete, runDepart, sacre,
    }),
    dragonAchete, dragonBoss, dragonCavalier,
    counts, deepestEver, bossKills, wavesTotal, critCount, activesCast,
    relicsFound: nextReliqueUid, legendaryFound, forgeCount, fuseCount,
    goldTotal, prestigeCount, legendeCount, neantCrusades, deepestNoTree,
    biomesSeen: biomesSeen.length,
    treeNodes: treeNodes.length,
    pantheonSpent: legendeSpent(pantheon),
    pantheonMin: Math.min(...PANTHEON.map(v => pantheonLevel(pantheon, v.id))),
    pantheonMax: Math.max(...PANTHEON.map(v => pantheonLevel(pantheon, v.id))),
    upgradeLevels: totalLevels(troopUpgrades),
    equippedCount: Object.values(equipped).filter(Boolean).length,
    maxForged: [...inventory, ...Object.values(equipped)].filter(Boolean)
      .some(r => (r.level ?? 0) >= maxForgeLevel(deepestEver)) ? 1 : 0,
  }
  // Les succès majorent les mêmes quatre stats que le Panthéon — pas un
  // cinquième vocabulaire à apprendre.
  $: achFx = achievementEffects(achievements)
  $: achievementCount = achievementProgress(achievements)
  $: annonce = pops.findLast(p => p.kind === 'visiteur')
  $: quests = pickQuests(achievementSnapshot, achievements)

  // Première passe après un chargement : on crédite SANS toast. Sinon une save
  // existante — ou l'arrivée de nouveaux succès au catalogue — déclencherait
  // cent notifications d'affilée au démarrage.
  //
  // Le garde `hydrated` est indispensable : le dérivé s'évalue AVANT onMount,
  // donc sur l'état par défaut. Sans lui, la passe silencieuse est consommée à
  // vide et la vraie fournée — celle de la save — sort en rafale.
  let hydrated = false
  let achievementsSettled = false
  let toutAnnoncer = false
  $: if (hydrated) {
    const gained = newlyUnlocked(achievementSnapshot, achievements)
    if (gained.length) {
      achievements = [...achievements, ...gained]
      announceAchievements(gained)
    } else {
      achievementsSettled = true
    }
  }

  function announceAchievements(gained) {
    if (!achievementsSettled) {
      achievementsSettled = true
      saveNow(state())
      return
    }
    achievementFile = [...achievementFile, ...(toutAnnoncer ? gained : gained.slice(-1)).map(achievementById)]
    sonner('succes')
    saveNow(state())
  }

  // --- Légende (2e prestige) ---
  $: canLegende = canEnterLegende(legendeDeepest)
  $: pendingLegende = legendeGain(legendeDeepest)
  $: pantheonRows = PANTHEON.map(v => ({
    ...v,
    level: pantheonLevel(pantheon, v.id),
    mult: pantheonEffects({ [v.id]: pantheonLevel(pantheon, v.id) }, tauxPantheon)[v.effect],
  }))

  function openSettings() {
    exportCode = exportSave(state())
    importText = ''
    importError = ''
    importPreview = null
    copied = false
    saveNow(state())
    parties = slotSummaries()
    showSettings = true
  }

  async function copyExport() {
    try {
      await navigator.clipboard.writeText(exportCode)
      copied = true
      later(() => copied = false, 2000)
    } catch (_) {
      // Presse-papier refusé (http, permission) : le champ reste sélectionnable
      // à la main, on ne bloque pas le joueur.
      importError = 'Copie automatique refusée par le navigateur — sélectionne le code à la main.'
    }
  }

  // On ne charge JAMAIS directement : le joueur voit d'abord ce qu'il écrase.
  function checkImport() {
    const res = parseImport(importText)
    importPreview = res.ok ? describeSave(res.data) : null
    importError = res.ok ? '' : res.reason
  }

  function changerPartie(n) {
    saveNow(state())
    if (switchSlot(n)) location.reload()
  }

  function effacerPartie(partie) {
    if (!eraseSlot(partie.slot)) return
    if (partie.active) location.reload()
    else parties = slotSummaries()
  }

  function confirmImport() {
    const res = parseImport(importText)
    if (!res.ok) { importError = res.reason; return }
    cancelTransition()
    hydrate(res.data)
    resumeActives(res.data)
    reserve = 0
    resumeEnemy(res.data)
    achievementsSettled = false
    achievementFile = []
    rangementFile = []
    rangementCache = null
    bilanRangement = null
    rangerApresChargement()
    saveNow(state())
    lastTickAt = performance.now()
    showSettings = false
    victoryMessage = '📥 PARTIE CHARGÉE'
    showVictoryToast = true
    later(() => showVictoryToast = false, 2500)
    annoncerRegle()
  }

  function buyPantheonPath(id, mode) {
    const qty = PANTHEON_BUY_MODES.find(m => m.id === mode).qty
    const res = qty === null
      ? buyPantheonMax(pantheon, id, legendePoints)
      : buyPantheon(pantheon, id, legendePoints, qty)
    if (!res) return
    pantheon = res.levels
    legendePoints = res.points
    saveNow(state())
  }

  function unlockTroopLegend(id) {
    const res = buyTroopLegend(legendTroops, id, legendePoints)
    if (!res) return
    legendTroops = res.owned
    legendePoints = res.points
    lecteur.reveiller()
    sonner('legendaire')
    saveNow(state())
  }

  function redistributePantheon() {
    if (pantheonRespecUsed) return
    const res = respecPantheon(pantheon, legendePoints)
    if (!res) return
    pantheon = res.levels
    legendePoints = res.points
    pantheonRespecUsed = true
    marquer('redistribution')
    saveNow(state())
  }

  // La Légende reprend TOUT ce que la Croisade reprend, plus la Gloire, l'Arbre
  // et les Échos. Seules les reliques et les records survivent : c'est ce qui
  // fait d'elle un vrai changement d'échelle et pas une Croisade en plus grand.
  function doLegende() {
    if (!canLegende) return
    const depart = departAchete ? bornerDepart(departChoisi, deepestEver) : 1
    choixLegende = false
    army?.march()
    legendePoints = clampFinite(legendePoints + pendingLegende, legendePoints)
    legendeCount += 1
    pantheonRespecUsed = false
    gloire = 0
    treeNodes = []
    echoes = {}
    voeu = null
    pendingVoeu = null
    serment = null
    pendingSerment = null
    oiseauGarde = null
    legendeDeepest = 0
    biome = DEFAULT_BIOME
    pendingBiome = DEFAULT_BIOME
    pendingAvantGarde = false
    runDepart = depart
    gold = 0
    counts = { paysan: 0, soldat: 0, chevalier: 0, champion: 0, paladin: 0 }
    repos = []
    troopUpgrades = {}
    oldDoctrines = {}
    compagnonnages = []
    dragonBoss = 0
    appetitEnAttente = false
    eclosionEnAttente = null
    dragonCoups = 0
    resetActives()
    elan = null
    tir = tirSansBonus(tir)
    manche = null
    currentZone = depart
    wave = 1
    horde = null
    zonesUnlocked = depart
    zonesCleared = depart - 1
    wavesCleared = 0
    mobIdx = 0
    showLegendeScreen = false
    cancelTransition()
    voie = 'directe'
    zonesBattues = 0
    zonesForcees = 0
    resetWonders()
    reserve = 0
    if (depart > 1) {
      const fx = currentMeta()
      gold = clampFinite(fx.startGold + orDeDepart(depart, fx, 1))
      counts = armeeDeDepart(depart, fx)
    }
    spawnNextEnemy()
    lastTickAt = performance.now()
    annoncerRegle()
    victoryMessage = `✨ LÉGENDE #${legendeCount} ✨`
    showVictoryToast = true
    later(() => showVictoryToast = false, 3000)
    saveNow(state())
  }

  // Reset du run. On reconstruit chaque champ explicitement (plutôt que de muter
  // au cas par cas) : un champ oublié se verrait tout de suite, et surtout on ne
  // touche pas à ce qui doit survivre — Gloire, Forge, reliques, compteur.
  function doPrestige() {
    if (!canPrestige) return
    army?.march()
    gloire = clampFinite(gloire + pendingGloire, gloire)
    if (croisadeMeritee) prestigeCount += 1
    if (croisadeMeritee && departAchete && runDepart >= 30) marquer('croisade-lointaine')
    // Le biome retenu dans l'écran de Croisade prend effet maintenant.
    if (biome === 'neant') neantCrusades += 1
    const manque = serment && !sermentTenu(serment, zonesCleared) ? serment.id : null
    serment = sermentsOuverts(treeNodes) ? jurer(pendingSerment, sceaux) : null
    pendingSerment = null
    oiseauGarde = null
    biome = serment ? DEFAULT_BIOME : resolveBiome(pendingBiome, deepestEver, legendBiomes)
    voeu = serment ? null : resolveVoeu(pendingVoeu, treeNodes)
    // Le départ du nouveau run est celui que l'Arbre a payé : or, troupes et
    // zones déjà conquises. Sans arbre, c'est un reset sec (0 / 0 / zone 1).
    runDepart = serment ? 1
      : departAchete ? bornerDepart(departChoisi, deepestEver)
      : pendingAvantGarde && biome === DEFAULT_BIOME ? zoneDeDepart(legendeDeepest) : 1
    const depart = metaSousSerment(serment?.id, treeEffects(treeNodes, echoes))
    gold = clampFinite(depart.startGold + orDeDepart(runDepart, depart, vowFx.relicMult))
    counts = armeeDeDepart(runDepart, depart)
    repos = []
    troopUpgrades = {}
    oldDoctrines = {}
    compagnonnages = []
    dragonBoss = 0
    appetitEnAttente = false
    eclosionEnAttente = null
    dragonCoups = 0
    // Les actifs repartent prêts : un buff du run précédent n'a plus d'objet.
    resetActives()
    elan = null
    tir = tirSansBonus(tir)
    manche = null
    currentZone = runDepart
    wave = 1
    horde = null
    zonesUnlocked = runDepart
    zonesCleared = runDepart - 1
    wavesCleared = 0
    mobIdx = 0
    showPrestigeScreen = false
    // Invalide une transition de zone encore en vol : sans ça son timer lèverait
    // isTransitioning/isRespawning sur le nouveau run (overlay fantôme).
    cancelTransition()
    voie = 'directe'
    zonesBattues = 0
    zonesForcees = 0
    resetWonders()
    reserve = 0
    spawnNextEnemy()
    // L'horloge du catch-up repart d'ici : sinon les ticks accumulés pendant que
    // l'écran de prestige était ouvert s'appliqueraient au nouveau run.
    lastTickAt = performance.now()
    annoncerRegle()
    triggerCrusadeToast(manque)
    saveNow(state())
  }

  function resetWonders() {
    vein = 0
    surplus = 0
    chargeWait = 0
    feats = []
  }

  let crusadeToastId = 0
  function triggerCrusadeToast(manque = null) {
    const my = ++crusadeToastId
    sonner('prestige')
    victoryMessage = `⚔ CROISADE #${prestigeCount} ⚔`
    showVictoryToast = true
    isFlashing = true
    later(() => { if (my === crusadeToastId) isFlashing = false }, 500)
    later(() => { if (my === crusadeToastId) showVictoryToast = false }, 3000)
    if (manque) annoncerSerment({ id: manque, manque: true })
  }

  let sermentToast = null
  let sermentToastId = 0
  function annoncerSerment(annonce) {
    const my = ++sermentToastId
    sermentToast = annonce
    later(() => { if (my === sermentToastId) sermentToast = null }, 4500)
  }

  function trainUnit(troopId, train = trainTroop) {
    const res = train(troopUpgrades, troopId, gold, TROOPS[troopId].baseCost, trainingCap(troopId, legendTroops))
    if (!res) return
    const before = rankOf(troopUpgrades, troopId)
    gold = res.gold
    troopUpgrades = res.troopUpgrades
    army?.hop(troopId)
    if (res.evolved) triggerEvolution(troopId, res.evolved, before)
    saveNow(state())
  }

  let evolution = null
  let evolutionId = 0
  function triggerEvolution(id, stars, from) {
    const etoile = fourthStar(id, legendTroops, troopUpgrades, false)
    const rank = rankOf(troopUpgrades, id)
    const legende = stars > RANK_LEVELS.length ? legendOfTroop(id) : null
    showEvolution({ id, rank, etoile,
      spriteUrl: legende ? SPRITE_URLS[legende.skinKey] : spriteAtRank(TROOPS[id], rank),
      before: roleName(id, from), name: legende?.name ?? roleName(id, rank), effect: legende?.desc ?? techniqueLine(id, rank) })
  }

  function showEvolution(scene) {
    const my = ++evolutionId
    evolution = { ...scene, key: my, troop: scene.troop ?? TROOPS[scene.id].name }
    lecteur.reveiller()
    sonner('legendaire')
    later(() => { if (my === evolutionId) evolution = null }, 2800)
  }

  function lierTroupes(id) {
    const res = buyCompagnonnage(compagnonnages, id, gold, counts)
    if (!res) return
    gold = res.gold
    compagnonnages = res.compagnonnages
    for (const troupe of compagnonnageById(id).troupes) army?.hop(troupe)
    saveNow(state())
  }

  // Choisir une voie ferme le carrefour tout de suite : le joueur a tranché,
  // rien ne justifie de lui faire attendre la fin du compte à rebours.
  function choisirVoie(id) {
    voie = resolveVoie(id)
    cancelTransition()
    spawnNextEnemy(true)
    saveNow(state())
  }

  $: treeAchetables = buyAllAffordable(treeNodes, gloire).bought.length

  function buyBranchEcho(branchId, buy = buyEcho) {
    const res = buy(branchId, treeNodes, echoes, gloire)
    if (!res) return
    gloire = res.gloire
    echoes = res.echoes
    saveNow(state())
  }

  function buyAllTreeNodes() {
    const res = buyAllAffordable(treeNodes, gloire)
    if (!res.bought.length) return
    gloire = res.gloire
    treeNodes = res.owned
    saveNow(state())
  }

  function buyTreeNode(id) {
    const res = buyNode(id, treeNodes, gloire)
    if (!res) return
    gloire = res.gloire
    treeNodes = res.owned
    saveNow(state())   // action utilisateur : persister tout de suite
  }

  $: barracksRows = TROOP_ORDER.filter(id => isTroopUnlocked(id, meta.troopsUnlocked)).map(id => {
    const level = levelOf(troopUpgrades, id)
    const cap = trainingCap(id, legendTroops)
    const price = trainingPrice(level, TROOPS[id].baseCost, cap)
    return {
      id,
      ...trainingView(id, level, cap),
      troop: TROOPS[id].name,
      spriteUrl: uniforms[id].spriteUrl,
      sprite: ROLES[id].sprite,
      desc: ROLES[id].desc,
      count: counts[id],
      mult: troopDmgMult(troopUpgrades, id, counts[id]) * compagnonnageMult(compagnonnages, id, counts),
      nextAt: nextMilestone(counts[id]),
      price,
      affordable: price !== null && gold >= price,
      lot: trainTroopMax(troopUpgrades, id, gold, TROOPS[id].baseCost, cap),
      etoile: fourthStar(id, legendTroops, troopUpgrades, legendeConnue),
      legende: { ...legendOfTroop(id), troopName: TROOPS[id].name, spriteUrl: SPRITE_URLS[legendOfTroop(id).skinKey] },
    }
  })

  // Choix de biome offert dans l'écran de Croisade, avec ce qui reste à débloquer.
  $: biomeChoices = BIOMES.map(b => ({
    ...b,
    unlocked: isBiomeUnlocked(b.id, deepestEver, legendBiomes),
    current: b.id === biome,
    picked: b.id === pendingBiome,
  }))
  $: upcomingBiome = nextBiome(deepestEver)

  $: treeRender = treeView(treeNodes, echoes, gloire)
  $: treeNext = nextNode(treeRender)
  $: treeSelected = treeRender.nodes.find(n => n.id === selectedNodeId) ?? null
  $: treeColumns = BRANCHES.map(b => ({
    ...b,
    total: branchNodes(b.id).length,
    depth: branchNodes(b.id).filter(n => treeNodes.includes(n.id)).length,
    echoLevel: echoes[b.id] ?? 0,
  }))

  function armyArgs(extra = {}) {
    return {
      heroDps: baseDps,
      troopDps: troopDpsByTier,
      enemyType: enemy.type,
      armorPct: facedArmor(enemy.armor, bossFx.armorPts, activeFx.armorCut),
      critChancePct: critChance,
      critMult,
      critMultFactor: bossFx.critMult,
      ignoreArmor: activeFx.ignoreArmor,
      armorPen: roleFx.armorPen,
      globalMult: product(factorList(ARMY_FACTORS, {
        ...baseSources(activeFx, meta, legFx, achFx, roleFx),
        relics: relicDamageMult(relicEffects, enemy.type, isBoss),
        halo: haloMult(meta.haloPct, currentWorn()),
        banner: bannerMult(meta.bannerPct, zonesCleared),
        curse: bossFx.dmgTakenMult,
        appetit: appetiteMult(dragonBoss, pantheonRate(sacre)),
        dragon: 1 + dragonShare(dragonBoss, dragonEcailles),
        ...extra,
      })),
    }
  }

  function armyHit(extra, blow = NO_BLOW) {
    const breach = breachTicksLeft > 0 ? BREACH_DMG_MULT : 1
    return computeHit(withBlow(armyArgs({ ...extra, breach, technique: blow.mult }), blow))
  }

  function cavalierEnSelle() {
    return seatedRider(dragonBoss, dragonCavalier, id => isTroopUnlocked(id))
  }

  function monterSurLeDragon(id) {
    if (!dragonSize(dragonBoss) || !isTroopUnlocked(id)) return
    dragonCavalier = pickRider(dragonCavalier, id)
    lecteur.reveiller()
    sonner('relique')
    saveNow(state())
  }

  function attiserLeDragon(extra, surge, withAnim) {
    const cavalier = cavalierEnSelle()
    const breach = breachTicksLeft > 0 ? BREACH_DMG_MULT : 1
    const critique = brulure?.crit
    let marques = null
    const tick = dragonTick({ strikes: dragonCoups, burn: brulure }, enemyHp, () => {
      const args = armyArgs({ ...extra, breach })
      marques = breathMarks(cavalier, { armorPct: args.armorPct, critChance, critMult, critMultFactor: bossFx.critMult })
      return Math.round(DRAGON.burnMult * marques.boost
        * dragonPart(averageHit({ ...args, ignoreArmor: args.ignoreArmor || marques.pierce }), dragonShare(dragonBoss, dragonEcailles)))
    }, burnTicks(cavalier))
    dragonCoups = tick.strikes
    brulure = tick.breathes ? { ...tick.burn, pierce: marques.pierce, crit: marques.boost > 1 } : tick.burn
    enemyHp -= tick.damage
    const butin = tick.damage ? burnGold(cavalier, recompense(enemy.gold, product(fervorChain(surge)))) : 0
    gold = clampFinite(gold + butin, gold)
    goldTotal = clampFinite(goldTotal + butin, goldTotal)
    if (tick.breathes && cavalier === 'paladin') raccourcirLesRecharges(withAnim)
    if (!withAnim) return
    if (tick.damage) pushPop(critique ? 'crit' : 'brulure', tick.damage)
    if (butin) pushPop('gold', butin)
    if (tick.breathes) cracherLeFeu()
    if (tick.breathes && marques.pierce) pushPop('perce', 0, 0)
  }

  function cracherLeFeu() {
    const my = ++crachatId
    crache = true
    sonner('faille')
    later(() => { if (my === crachatId) crache = false }, 650)
  }

  function acheterDragon() {
    const res = buyDragon(dragonAchete, legendePoints)
    if (!res) return
    dragonAchete = true
    legendePoints = res.points
    lecteur.reveiller()
    sonner('legendaire')
    saveNow(state())
  }

  function avalerLeBoss(withAnim) {
    const avant = dragonSize(dragonBoss)
    const boss = dragonBoss
    dragonBoss = eatBoss(dragonAchete, dragonBoss)
    dragonRepas += 1
    const apres = dragonSize(dragonBoss)
    if (apres !== avant) eclosionEnAttente = { avant: eclosionEnAttente ? eclosionEnAttente.avant : avant, apres }
    if (!withAnim || document.hidden || showBag || fenetreOuverte) return
    lancerAvalage(avant)
    appetitEnAttente = dragonBoss > boss
  }

  function jouerEclosion() {
    const { avant, apres } = eclosionEnAttente
    eclosionEnAttente = null
    showEvolution({ id: 'dragon', rank: 0, etoile: null, troop: 'Dragon', spriteUrl: SPRITE_URLS[apres.spriteKey],
      coquille: avant ? null : SPRITE_URLS[DRAGON.eggSpriteKey],
      before: avant?.name ?? 'Œuf', name: apres.name, effect: avant ? 'Ton Dragon grandit !' : 'Ton Dragon est né !' })
  }

  function annoncerAppetit() {
    appetitEnAttente = false
    const key = dragonRepas
    dragonGain = { key, mult: appetiteMult(dragonBoss, pantheonRate(sacre)) }
    later(() => { if (dragonGain?.key === key) dragonGain = null }, GAIN_MS)
  }

  function lancerAvalage(taille) {
    const proie = document.querySelector('.enemy-stage .sprite-img')
    const gueule = document.querySelector('.dragon')
    if (!proie || !gueule) return
    const centre = el => {
      const r = el.getBoundingClientRect()
      return { x: r.left + r.width / 2, y: r.top + r.height / 2, taille: r.width }
    }
    const my = ++avalageId
    const monte = taille && cavalierEnSelle()
    avalage = { key: my, proie: proie.getAttribute('src'), de: centre(proie), vers: centre(gueule),
      dragon: taille ? SPRITE_URLS[taille.spriteKey] : null, selle: taille?.id, ecailles: scaleTier(dragonEcailles),
      cavalier: monte ? { id: monte, sprite: uniforms[monte].spriteUrl } : null }
    later(() => { if (my === avalageId) avalage = null }, AVALAGE_MS)
  }

  function nourrirDeRelique(key) {
    const repas = feedRelic(inventory, key, dragonBoss, dragonEcailles)
    if (!repas) return
    inventory = repas.inventory
    dragonEcailles = repas.scales
    dragonRepas += 1
    lecteur.reveiller()
    sonner('relique')
    saveNow(state())
  }
  function showTechniques(struck, dmg, crit) {
    for (const id of struck) army?.strike(id)
    const twice = struck.includes('soldat')
    const pop = { sprites: struck.map(id => ROLES[id].sprite).join(''), dmg: twice ? Math.round(dmg / 2) : dmg, crit }
    pushPop('technique', pop)
    if (twice) later(() => pushPop('technique', pop), 180)
  }

  function chargeNow() {
    if (!meta.chargeBonus) return false
    chargeWait += 1
    if (chargeWait < chargeTicks(tickMs)) return false
    chargeWait = 0
    return true
  }

  function updateHerald() {
    if (isRespawning || isTransitioning) return
    herald = nextHerald({
      current: herald,
      seconds: stallSeconds({
        hpLeft: enemyHp,
        args: armyArgs(),
        fx: muet ? null : activeFx,
        hasArmy: armeeDps > 0,
        tickMs,
      }),
      croisadeCount: croisadeAchats.filter(a => a.nouveau).length,
      bankedCount: croisadeBuys(0, gloire, treeNodes, echoes).length,
      legendePoints: canLegende ? pendingLegende : 0,
    })
  }

  function goldChain(malus) {
    const bio = currentBiomeFx()
    return factorList(GOLD_FACTORS, {
      road: routeFx.goldMult,
      vow: vowFx.goldMult,
      curse: malus,
      relics: relicGoldMult,
      tree: meta.goldMult,
      pantheon: legFx.goldMult,
      achievements: achFx.goldMult,
      biomeReward: bio.rewardMult,
      biomeRule: bio.goldMult,
    })
  }

  function fervorChain(surge) {
    return factorList(FERVOR_FACTORS, {
      skills: activeFx.goldMult,
      surge: surge.goldMult,
      golden: golden ? meta.goldenMult : 1,
      boss: isBoss ? meta.bossGoldMult : 1,
    })
  }

  function recompense(base, ferveur, malus = bossFx.goldMult) {
    return goldEarned(base, goldChain(malus), ferveur)
  }

  function butinsParBoss() {
    const base = currentBiomeFx().relicDrops
    return base > 0 ? base + meta.relicDrops + vowFx.relicDrops + routeFx.relicDrops : 0
  }

  function toucherBanniere() {
    lecteur.reveiller()
    army?.salut()
    const debloques = ACTIVES.filter(a => isActiveUnlocked(a.id, zonesUnlocked, meta.activesUnlocked)).map(a => activeState[a.id])
    if (!peutRelacher(oiseauGarde, debloques)) {
      if (oiseauGarde) pushPop('visiteur', 'Tout est déjà prêt !', 0)
      sonner('recrutement')
      return
    }
    const id = oiseauGarde
    oiseauGarde = null
    marquer('oiseau-lache')
    pops = pops.filter(p => p.kind !== 'visiteur')
    liberer(id)
    lacher(id)
    saveNow(state())
  }

  function lacher(id) {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const gerbes = gerbesDEnvol(id, sceaux)
    playScene('envol', 1900, { oiseau: id, gerbes })
    if (gerbes) playScene('charge', 1300)
  }

  function percher(id) {
    oiseauGarde = id
    pushPop('visiteur', `${VISITEURS[id].sprite} Perché ${dureeDeGarde(id, sceaux)} !`, 0, BUTIN_ANNONCE_MS)
    sonner('succes')
  }

  function liberer(id) {
    if (VISITEURS[id].elan) {
      elan = stretchSurge(elanNeuf(VISITEURS[id].elan, tickMs), meta.surgePct)
      const { sprite, nom, stat, goldMult, dmgMult } = ELANS[elan.id]
      pushPop('visiteur', `${sprite} ${nom} ! ${stat} ×${goldMult * dmgMult}`, 0)
      sonner('faille')
    } else {
      activeState = actifsPrets(activeState)
      pushPop('visiteur', '✉️ Toutes tes compétences sont prêtes !', 0)
      sonner('succes')
    }
  }

  function avancerVisiteur() {
    if (document.hidden) return
    if (visiteurAttente === null) {
      premierVisiteur = wavesTotal === 0 && prestigeCount === 0 && legendeCount === 0
      visiteurAttente = premierVisiteur ? premierDelaiTicks(tickMs) : visitorDelay()
    }
    visiteurAttente -= 1
    const force = visiteurForce(window.__visiteur, import.meta.env.PROD, location.search)
    if (visiteur || (visiteurAttente > 0 && !force)) return
    if (tirOuvert || isTransitioning || showStats || showBarracks || showArbre || (showConseil && (conseil.length || conseilBilan)) || showSettings
      || showAchievements || showLegendeScreen || showPrestigeScreen || showBag) return
    delete window.__visiteur
    visiteurAttente = visitorDelay()
    const exclus = [muet && 'corbeau', butinsParBoss() <= 0 && 'heron', armeeDps <= 0 && 'aigle']
    const premier = premierVisiteur && armeeDps > 0 ? PREMIER_VISITEUR : null
    premierVisiteur = false
    montrerVisiteur(force ?? premier ?? choisirVisiteur(Math.random(), exclus))
  }

  function montrerVisiteur(id, rang = 1) {
    const cle = ++visiteurCle
    const portees = famillesIci()
    const duree = dureeVisiteurMs(id, rang, effetsDeFamille(portees).passageMult)
    visiteur = { cle, id, rang, duree, oiseleurs: portees.find(f => f.id === 'oiseleurs').palier }
    later(() => { if (visiteur?.cle === cle) visiteur = null }, duree)
  }

  function revenuCourant() {
    const ferveur = muet ? activeFx.goldMult : 1
    const cibles = zoneOf(currentZone, biome, voie).mobs.map(scaledEnemy).map(m => ({
      or: recompense(m.gold, ferveur, 1),
      pv: m.hpMax,
      coup: armeeDps > 0 ? averageHit({
        ...sansActifs(armyArgs(), muet ? null : activeFx),
        enemyType: m.type,
        armorPct: facedArmor(m.armor, 0, activeFx.armorCut),
        critMultFactor: 1,
        globalMult: baseDmgMult * lasting * relicDamageMult(relicEffects, m.type) * appetiteMult(dragonBoss, pantheonRate(sacre)) * (1 + dragonShare(dragonBoss, dragonEcailles)) / (muet ? 1 : activeFx.dmgMult),
      }) : 0,
    }))
    return revenuParSeconde(cibles, tickMs)
  }

  function attraperVisiteur() {
    if (!visiteur) return
    const { id, rang } = visiteur
    visiteur = null
    lecteur.reveiller()
    if (peutPercher(id, { sceaux, serment, garde: oiseauGarde })) {
      percher(id)
    } else if (VISITEURS[id].elan || id === 'corbeau') {
      liberer(id)
    } else if (VISITEURS[id].chaine) {
      const butin = butinColombe(revenuCourant(), recompense(enemy.goldUnite ?? enemy.gold, 1, 1), rang)
      gold = clampFinite(gold + butin, gold)
      goldTotal = clampFinite(goldTotal + butin, goldTotal)
      pushPop('visiteur', `🕊️ +${formatNumber(butin)} or !`, 0)
      sonner('succes')
      if (rang < COLOMBE_MAX) montrerVisiteur(id, rang + 1)
    } else if (id === 'oie') {
      const butin = butinOie(revenuCourant(), recompense(enemy.goldUnite ?? enemy.gold, 1, 1))
      gold = clampFinite(gold + butin, gold)
      goldTotal = clampFinite(goldTotal + butin, goldTotal)
      pushPop('visiteur', `🪿 +${formatNumber(butin)} or !`, 0)
      sonner('succes')
    } else {
      const relic = { uid: nextReliqueUid++, ...tirerButin() }
      const legendaire = relic.rarity === 'legendaire'
      if (legendaire) {
        legendaryFound += 1
        triggerLegendaryFlash()
      }
      sonner(legendaire ? 'legendaire' : 'relique')
      pushPop('relic', relic, 0)
      pushPop('visiteur', `${VISITEURS[id].sprite} ${RELIQUES[relic.defId].name} !`, 0, BUTIN_ANNONCE_MS)
      montrerRangement(addToInventory([relic]))
    }
    saveNow(state())
  }

  function rangerArmee() {
    alignes = placer(counts, regleIci().limite, repos)
    const rolesAvant = roleFx
    roleFx = roleEffects(alignes, roleMults)
    ;({ critChance, critMult, baseDmgMult } = recalerRoles({ critChance, critMult, baseDmgMult }, rolesAvant, roleFx))
    globalDmgMult = baseDmgMult * relicDmgMult
    techniques = techniquesOf(alignes, troopUpgrades)
    troopDpsByTier = tierDps(TROOP_ORDER, TROOPS, counts, troopUpgrades, compagnonnages, alignes)
    armeeDps = TROOP_ORDER.reduce((s, id) => s + (troopDpsByTier[id] ?? 0), 0)
  }

  async function toucherJeton(id) {
    const my = ++campId
    campMessage = null
    campSecoue = null
    const suivant = basculerRepos(counts, repos, id)
    if (!suivant) {
      await svelteTick()
      if (my !== campId) return
      campSecoue = id
      later(() => { if (my === campId) campSecoue = null }, 400)
      return
    }
    const avant = dps
    repos = suivant
    saveNow(state())
    await svelteTick()
    if (my !== campId || !(avant > 0)) return
    const ecart = Math.round((dps / avant - 1) * 100)
    campMessage = { cle: my, texte: `Force de l'armée : ${ecart < 0 ? '−' : '+'}${formatNumber(Math.abs(ecart))}\u202f%` }
    later(() => { if (my === campId) campMessage = null }, 2500)
  }

  function regleIci() {
    return reglesDe(currentZone, serment?.id, { ...voieEffects(voie), placesEnPlus: placesEnPlus(pouvoirsIci()) })
  }

  function annoncerRegle() {
    const annonces = annoncesDeRegle(currentZone)
    if (annonces.length) pushPop('visiteur', annonces.map(a => `${a.sprite} ${a.text}`).join(' · '), 0)
  }

  function annoncesDeRegle(zone) {
    const { limite, sable } = reglesDe(zone, serment?.id, { placesEnPlus: placesEnPlus(pouvoirsIci()) })
    return [
      limite && { sprite: ARMEE_COMPTEE.sprite, text: annonceArmee(limite) },
      sable && { sprite: SABLIER.sprite, text: `${SABLIER.nom} : ${secondesDe(sable.ticks)}\u202fs par ennemi` },
    ].filter(Boolean)
  }

  function secondesDe(ticks) {
    return formatNumber(Math.ceil(ticks * tickMs / 1000))
  }

  function regleEnClair() {
    return JSON.stringify(reglesDe(currentZone, serment?.id))
  }

  function puceDeRegle({ limite, sable }, appelees) {
    const plus = appelees > 0 ? `+${formatNumber(appelees)}` : null
    const places = limite && (plus ? formatNumber(limite - appelees) : `${formatNumber(limite)} au combat`)
    const apres = [plus && 'au combat', sable && `· ${SABLIER.sprite} ${secondesDe(sable.ticks)}\u202fs`].filter(Boolean).join(' ')
    if (!places) return sable ? { sprite: SABLIER.sprite, texte: `${secondesDe(sable.ticks)}\u202fs par ennemi` } : null
    return { sprite: ARMEE_COMPTEE.sprite, texte: places, plus, suite: apres || null }
  }

  function annonceArmee(limite) {
    return `${ARMEE_COMPTEE.nom} : ${formatNumber(limite)} au combat`
  }

  function forceDeRecrue(id, limite) {
    if (!limite) {
      return TROOPS[id].dps * troopDmgMult(troopUpgrades, id, counts[id]) * compagnonnageMult(compagnonnages, id, counts)
    }
    return gainDeRecrue({ troops: TROOPS, counts, limite, repos, upgrades: troopUpgrades, companions: compagnonnages }, id)
  }

  function autoRecruit(withAnim) {
    const bought = {}
    const { limite } = regleIci()
    for (let i = 0; i < AUTO_RECRUIT_PER_TICK; i++) {
      const options = TROOP_ORDER.filter(id => isTroopUnlocked(id)).map(id => ({
        id,
        cost: purchaseOf(id, 'x1', meta.costMult).displayCost,
        dps: forceDeRecrue(id, limite),
      }))
      const id = autoRecruitPick(options, gold)
      if (!id) break
      gold -= options.find(o => o.id === id).cost
      counts = { ...counts, [id]: counts[id] + 1 }
      bought[id] = true
    }
    if (!withAnim || Object.keys(bought).length === 0) return
    const my = ++autoFlashId
    autoFlash = bought
    later(() => { if (my === autoFlashId) autoFlash = {} }, 400)
  }

  function ouvrirTir() {
    if (tirOuvert || (bossTelegraph && isBoss) || !tirPret(tir)) return
    lecteur.reveiller()
    manche = manche ? mancheReprise(manche) : mancheNeuve(Math.floor(Math.random() * 2 ** 32), effetsDeFamille(famillesIci()))
    tirOuvert = true
  }

  function rendreLaMain() {
    tirOuvert = false
    if (!voleeDue) return
    voleeDue = false
    grandeVolee()
  }

  function garderManche(etat) {
    manche = etat.finie ? null : etat
  }

  function finirManche({ score, plan }) {
    voleeDue = score > 0
    voleeArgent = plan.some(c => c.gros)
    tir = tirGagne(tir, score, tickMs)
    saveNow(state())
  }

  function lancerSalve(nombre, etalement, argent = false) {
    const id = salveId++
    const fleches = Array.from({ length: nombre }, () => ({
      x: 22 + Math.random() * 56,
      y: 30 + Math.random() * 58,
      delai: Math.random() * etalement,
      angle: 38 + Math.random() * 24,
    }))
    salves = [...salves, { id, fleches, argent }]
    later(() => salves = salves.filter(s => s.id !== id), etalement + 800)
  }

  function grandeVolee() {
    later(() => {
      sonner('arc')
      army?.lunge()
      lancerSalve(26, 650, voleeArgent)
      later(() => { sonner('cible'); triggerShake() }, 420)
    }, 350)
  }

  function jouerLegende(kind) {
    if (document.hidden || fenetreOuverte || showBag || tirOuvert) return
    if (legendScene) {
      legendQueue = [...legendQueue.filter(k => k !== kind), kind]
      return
    }
    marquer(`pouvoir:${kind}`)
    const my = ++legendSceneId
    legendScene = { key: my, kind }
    lecteur.reveiller()
    sonner(LEGENDE_SONS[kind])
    if (LEGENDE_SECOUSSES.includes(kind)) triggerShake()
    later(() => {
      if (my !== legendSceneId) return
      legendScene = null
      const [suivante, ...reste] = legendQueue
      legendQueue = reste
      if (suivante) jouerLegende(suivante)
    }, LEGENDE_SCENE_MS)
  }

  function arracher(kind, hp, withAnim) {
    if (hp === null) return
    const arrache = Math.round(enemyHp - hp)
    enemyHp = hp
    if (!withAnim) return
    pushPop('crit', arrache, 0)
    jouerLegende(kind)
  }

  function enfoncerVagues(vagues, surge, withAnim) {
    const { mobs } = zoneOf(currentZone, biome, voie)
    const ferveur = product(fervorChain(surge)) / (golden ? meta.goldenMult : 1)
    let butin = 0
    for (let i = 1; i <= vagues; i++) butin += recompense(scaledEnemy(mobs[(mobIdx + i) % mobs.length]).gold, ferveur)
    gold = clampFinite(gold + butin, gold)
    goldTotal = clampFinite(goldTotal + butin, goldTotal)
    wavesCleared += vagues
    wavesTotal += vagues
    wave += vagues
    mobIdx = (mobIdx + vagues) % mobs.length
    if (withAnim && vagues) pushPop('gold', butin, 0)
  }

  function lancerPouvoirs(surge, withAnim) {
    if (isBoss) return false
    const assaut = { owned: legendTroops, fighting: alignes, trained: troopUpgrades, wave, waves: zoneOf(currentZone, biome, voie).waves }
    const chargees = chargedWaves(assaut)
    if (!chargees && !jacquerieTramples(assaut)) return false
    if (chargees) enfoncerVagues(chargees - 1, surge, withAnim)
    enemyHp = 0
    if (withAnim) jouerLegende(chargees ? 'charge' : 'jacquerie')
    return true
  }

  function applyOneTick(withAnim) {
    if (meta.autoRecruit && autoRecruitOn) autoRecruit(withAnim)
    // Guard du path live uniquement : le catch-up ne lève jamais isRespawning.
    if (isRespawning) return
    if (breachTicksLeft > 0) breachTicksLeft -= 1
    const surge = elanEffets(elan)
    elan = elanSuivant(elan)
    const volee = tirOuvert ? 1 : tirMult(tir)
    if (!tirOuvert) tir = tirSuivant(tir)

    // dps peut être flottant (multiplicateur reliques) → arrondir le coup pour
    // ne jamais afficher de décimales (pop dégâts).
    // Tirage réel : l'affinité de chaque tier, l'armure de la cible, et la
    // chance de critique (qui perce l'armure). Plus de variance décorative ±4 :
    // Scène de boss : on annonce, on laisse la fenêtre, on résout. Les deux
    // chemins (direct et rattrapage) la traversent — sinon un retour de longue
    // absence sauterait les annonces et le boss serait gratuit.
    const { jugement } = biomeEffects(biome)
    if (isBoss || jugement) {
      const ecrase = geantCrushes({ owned: legendTroops, fighting: alignes, trained: troopUpgrades, hp: enemyHp, hpMax: enemy.hpMax, crushed: bossCrushed })
      if (ecrase !== null) bossCrushed = true
      arracher('geant', ecrase, withAnim)
    }
    const gelee = annonceGelee({ jugement, isBoss, regarde: withAnim && !document.hidden, occupe: fenetreOuverte || showBag || tirOuvert })
    if ((isBoss || jugement) && !muet && !gelee) {
      if (bossTelegraph) {
        bossTicksLeft -= 1
        const { sursis, failleTicks } = effetsDeFamille(famillesIci())
        const paree = isCountered(bossTelegraph, activeState)
        const issue = issueAnnonce({ ticksLeft: paree && !isBoss ? 0 : bossTicksLeft, paree, sursis })
        if (issue === 'faille') {
          breachTicksLeft = BREACH_TICKS + meta.breachTicks + failleTicks
          failleFoudre = failleTicks > 0
          if (withAnim) sonner('faille')
          if (withAnim) triggerCritFlash()
        } else if (issue === 'manquee') {
          bossMissed = [...bossMissed, bossTelegraph]
          if (withAnim) triggerShake()
        }
        if (issue !== 'attend') bossTelegraph = null
      } else if (isBoss) {
        const pct = enemyHp / enemy.hpMax
        const idx = TELEGRAPH_THRESHOLDS.findIndex((t, i) =>
          pct <= t && !bossFired.includes(i) && bossPlan[i])
        if (idx !== -1) {
          bossFired = [...bossFired, idx]
          bossTelegraph = bossPlan[idx]
          rendreLaMain()
          if (withAnim) sonner('telegraphe')
          bossTicksLeft = TELEGRAPH_TICKS
          arracher('lances', lancesRain({ owned: legendTroops, fighting: alignes, trained: troopUpgrades, hp: enemyHp, hpMax: enemy.hpMax }), withAnim)
        }
      } else if (!bossFired.length && enemyHp < enemy.hpMax) {
        const id = mobTelegraph({ zoneIndex: currentZone, wave, zonesUnlocked, activeState })
        if (id) {
          bossFired = [0]
          bossTelegraph = id
          if (withAnim) sonner('telegraphe')
          bossTicksLeft = jugement.ticks
          arracher('lances', lancesRain({ owned: legendTroops, fighting: alignes, trained: troopUpgrades, hp: enemyHp, hpMax: enemy.hpMax }), withAnim)
        }
      }
    }

    // Sans armée, il n'y a pas de coup — mais la suite du tick DOIT continuer :
    // c'est elle qui encaisse la mort de la cible, y compris quand c'est le clic
    // du joueur qui l'a tuée. Un `return` ici privait de récompense tout début
    // de run.
    //
    // Le plancher de 1 dégât de computeHit() existe pour qu'une armure épaisse
    // ne bloque jamais un joueur qui a des troupes ; appliqué à une armée VIDE,
    // il grignotait l'ennemi tout seul et rendait le clic facultatif.
    const arrive = hordeArrive && withAnim
    hordeArrive = false
    const emporte = !arrive && lancerPouvoirs(surge, withAnim)
    let coupDArmee = 0
    if (armeeDps > 0 && !emporte && !arrive) {
      // le hasard du jeu, c'est le critique, et il est visible.
      const charge = chargeNow()
      const blow = techniqueBlow(techniques, { beat: ++techniqueBeat, strikes, isBoss, armorPct: enemy.armor })
      const hit = armyHit({
        surge: surge.dmgMult,
        volley: volee,
        rage: rageMult(meta.ragePct, strikes),
        blaze: blazeMult(meta.blazePct, runningActives(activeState)),
        charge: charge ? 1 + meta.chargeBonus : 1,
      }, blow)
      const dmg = hit.damage
      coupDArmee = dmg
      if (hit.crit) critCount += 1
      surplus = Math.max(0, dmg - Math.max(0, enemyHp))
      enemyHp -= dmg
      strikes += 1
      const finish = finished(techniques, enemyHp, enemy.hpMax)
      if (finish) enemyHp = 0

      if (withAnim) {
        if (charge) playScene('charge', 1300)
        if (volee > 1) lancerSalve(4, 180)
        if (blow.struck.length && !charge) showTechniques(blow.struck, dmg, hit.crit)
        else pushPop(charge ? 'charge' : hit.crit ? 'crit' : 'damage', dmg)
        if (finish) {
          army?.strike(techniques.finish.id)
          pushPop('finish', ROLES[techniques.finish.id].sprite, 0)
        }
        if (hit.crit) triggerCritFlash()
        if (hit.crit) sonner('critique')
        isHit = true
        later(() => isHit = false, 200)
      }
      if (dragonSize(dragonBoss)) attiserLeDragon({ surge: surge.dmgMult, volley: volee, rage: rageMult(meta.ragePct, strikes), blaze: blazeMult(meta.blazePct, runningActives(activeState)) }, surge, withAnim)
    }

    const combatRegarde = { pv: enemyHp, anime: withAnim, cache: document.hidden, tir: tirOuvert, transition: isTransitioning, fenetre: fenetreOuverte || showBag, gele: breachTicksLeft > 0 && pouvoirsIci().has(POUVOIRS.armure.id) }
    if (verre && sableCoule(combatRegarde)) {
      verre = ecouler(verre)
      if (verre.reste <= 0) retournerLeVerre()
    }

    if (enemyHp <= 0) {
      herald = null
      reserve = reserveDuSable(verre, sableCoule({ ...combatRegarde, pv: 1 }), pouvoirsIci())
      const earned = recompense(enemy.gold, product(fervorChain(surge)))
      gold = clampFinite(gold + earned, gold)
      goldTotal = clampFinite(goldTotal + earned, goldTotal)
      const fauchees = enemy.horde ?? 1
      wavesCleared += fauchees
      wavesTotal += fauchees
      if (withAnim && !isBoss) sonner('mobMort')
      // Décale le pop gold de 150 ms — laisse le pop damage du coup fatal
      // s'afficher seul une fraction de seconde, puis "tap → reward" se lit.
      // enemy ne mute qu'au respawn, donc enemy.gold reste valide à T+150.
      if (withAnim) later(() => pushPop('gold', earned), 150)
      if (withAnim && (golden || enemy.dorees?.length)) playScene('coins', 1300)

      if (isBoss) {
        // Drop garanti, AVANT toute logique de zone / return : sinon le boss
        // qui débloque une zone (return anticipé) ne dropperait jamais.
        // S'applique aux 2 paths ; le feedback visuel reste live-only.
        // Nombre de reliques dicté par le biome (2 en Profusion, 0 dans le Néant)
        // ET par l'Arbre. Le Néant reste à zéro : un biome qui supprime le butin
        // ne doit pas être contourné par un nœud.
        const drops = []
        const dropCount = butinsParBoss()
        const tresor = tresorDuBoss(currentZone, serment?.id)
        const retourDuCamp = tresor && TROOP_ORDER.some(id => counts[id] > alignes[id])
        const sure = tresor || (voieEffects(voie).reliqueSure && regleIci().ids.length > 0)
        for (let d = 0; d < dropCount; d++) {
          const roll = tirerButin(sure && d === 0 ? TRESOR_DU_TOUR.poids : dropWeights)
          drops.push({ uid: nextReliqueUid++, defId: roll.defId, rarity: roll.rarity })
        }
        legendaryFound += drops.filter(r => r.rarity === 'legendaire').length
        if (withAnim && drops.length) sonner(drops.some(r => r.rarity === 'legendaire') ? 'legendaire' : 'relique')
        const relic = drops[0] ?? null
        const rangement = drops.length ? addToInventory(drops) : null
        const enTransition = withAnim && !document.hidden && !showBag && !fenetreOuverte
        if (enTransition) sonnerFusion(rangement)
        else montrerRangement(rangement, withAnim)
        if (withAnim) {
          triggerShake()
          if (drops.some(r => r.rarity === 'legendaire')) triggerLegendaryFlash()
        }

        // Zones clear du run (base du gain de Gloire). `max`, pas `+1` : la
        // dernière zone boucle sur son boss, on ne farme pas de Gloire dessus.
        zonesCleared = Math.max(zonesCleared, currentZone)
        zonesBattues += 1
        const elanBefore = elan
        elan = fanfareSurge(elan, meta, strikes, tickMs)
        if (tresor) elan = stretchSurge(elanNeuf(TRESOR_DU_TOUR.elan, tickMs), meta.surgePct)
        const recharged = meta.refreshActives && drops.length > 0 && Object.values(activeState).some(a => !a.ready)
        if (recharged) activeState = actifsPrets(activeState)
        if (withAnim) {
          feats = [
            currentZone >= TIR_ZONE && !tirDebloque(deepestEver) && { sprite: '🏹', text: 'Le Pas de tir est ouvert !' },
            meta.bossGoldMult > 1 && { sprite: '🎁', text: `+${formatNumber(earned)} or` },
            !tresor && elan !== elanBefore && { sprite: '🎺', text: 'Ban de guerre !' },
            tresor && { sprite: TRESOR_DU_TOUR.sprite, text: `${TRESOR_DU_TOUR.nom} : ${drops.length ? 'relique légendaire et ' : ''}Ban de guerre !` },
            retourDuCamp && { sprite: CAMP.sprite, text: 'Toute l\'armée revient !' },
            recharged && { sprite: '🌠', text: 'Tes compétences sont prêtes !' },
            meta.featPct > 0 && { sprite: '🏆', text: `+${formatExact(meta.featPct * zonesBattues)}\u202f% de Gloire` },
          ].filter(Boolean)
        }
        if (voie === 'sanglante') zonesForcees += 1
        bossKills += 1
        if (dragonAchete) avalerLeBoss(withAnim)
        marquer(...regleIci().ids.map(id => `regle:${id}`))
        sonner('bossMort')
        const recordAvant = deepestEver
        const capBefore = maxForgeLevel(deepestEver)
        deepestEver = Math.max(deepestEver, currentZone)   // record permanent
        const capAfter = maxForgeLevel(deepestEver)
        if (withAnim) feats = [...feats, ...cransGagnes(recordAvant, deepestEver).map(c => ({ sprite: c.sprite, text: `Tambour : ${c.name} !` }))]
        legendeDeepest = Math.max(legendeDeepest, profondeurComptee(zonesCleared, runDepart))
        if (treeNodes.length === 0) deepestNoTree = Math.max(deepestNoTree, currentZone)
        if (!biomesSeen.includes(biome)) biomesSeen = [...biomesSeen, biome]
        const sceauxAvant = sceaux
        sceaux = noterZone(sceaux, serment, zonesCleared)
        if (oiseauGarde && !apresBoss(oiseauGarde, sceaux)) {
          const nom = NOMS_OISEAUX[oiseauGarde]
          if (withAnim) feats = [...feats, { sprite: VISITEURS[oiseauGarde].sprite, text: `${nom[0].toUpperCase()}${nom.slice(1)} s'est envolé !` }]
          oiseauGarde = null
        }
        const sceau = serment && sceauAmeliore(sceauxAvant, sceaux, serment.id)
        if (sceau && withAnim) sonner('succes')

        // Il y a toujours une zone suivante (zones sans fin) : plus de branche
        // « dernière zone », donc plus d'écran de victoire finale.
        const next = currentZone + 1
        if (next > zonesUnlocked) {
          const ralliement = rallier(counts, next, meta)
          counts = ralliement.counts
          if (withAnim) feats = [...ralliement.arrivees.map(annonceDeRalliement), ...feats]
        }
        if (withAnim && cycleOf(next) > cycleOf(currentZone)) feats = [...feats, ...annoncesDeRegle(next)]
        zonesUnlocked = Math.max(zonesUnlocked, next)
        if (withAnim) {
          // Live : écran de transition (révèle la relique, gère wave/zone/spawn).
          startZoneTransition(next, relic, capAfter > capBefore ? capAfter / RELIC_TIER_LEVELS : 0, sceau)
          transitionRangement = enTransition ? rangement : null
          saveNow(state())   // save sur kill boss : ne pas risquer de perdre la relique
          return
        }
        const limiteAvant = regleIci().limite
        currentZone = next   // Catch-up : avance sèche, sans écran.
        wave = 1
        voie = 'directe'     // Un pari se prend en jouant, jamais hors ligne.
        if (regleIci().limite !== limiteAvant) rangerArmee()
      } else {
        wave += fauchees
        const vagues = enemy.horde ? 0 : hordeSize({ legendeCount, damage: coupDArmee, hpMax: enemy.hpMax, wave, waves: zoneOf(currentZone, biome, voie).waves })
        horde = vagues ? { vagues, dorees: null } : null
      }

      if (withAnim) {
        isRespawning = true
        coupsEnAttente = []
        const my = respawnId
        later(() => {
          if (my !== respawnId) return
          spawnNextEnemy(true)
          coupsEnAttente.forEach(({ coup, poids }) => porterFrappe(coup, poids))
          coupsEnAttente = []
        }, 250)
      } else {
        // Catch-up : spawn instantané, pas de popup, pas de flash/toast.
        spawnNextEnemy()
      }
    }
  }

  function releveAbsence(at) {
    return { at, or: goldTotal, ennemis: wavesTotal, zones: bossKills }
  }

  function cloreAbsence() {
    const bilan = resumeAbsence(departAbsence, releveAbsence(Date.now()))
    departAbsence = null
    if (!bilan) return false
    bilanAbsence = { ...bilan, rangement: rangementCache }
    rangementCache = null
    const my = ++bilanId
    later(() => { if (my === bilanId) bilanAbsence = null }, 12000)
    return true
  }

  function suivreAbsence() {
    pageCachee = document.hidden
    if (document.hidden) {
      departAbsence ??= releveAbsence(Date.now())
      return
    }
    tick()
    cloreAbsence()
    remettreRangement()
  }

  // Catch-up : applique tous les ticks dus depuis lastTickAt.
  // Empêche les idle games de "perdre" le temps quand l'onglet est en background
  // (Chrome throttle setInterval à ~1×/min après 5 min d'arrière-plan).
  function tick() {
    // L'horloge murale sert à la Patine. On la rafraîchit ici plutôt que sur un
    // second intervalle : un seul battement pour tout le jeu.
    maintenant = Date.now()
    if (conseil.some(c => estExpiree(c, maintenant))) conseil = conseil.filter(c => !estExpiree(c, maintenant))
    const now = performance.now()
    const elapsed = now - lastTickAt
    const n = Math.floor(elapsed / tickMs)
    if (n <= 0) return
    lastTickAt += n * tickMs
    rythme = isTransitioning ? suspendre(rythme, lastTickAt) : laisserFiler(rythme, lastTickAt, n, effetsDeFamille(famillesIci()).silence)
    tir = tirRecharge(tir, n)

    if (n === 1) {
      applyOneTick(true)
      updateHerald()
      avancerVisiteur()
    } else {
      // Catch-up : on simule sec, puis un seul popup "welcome back" centré
      // résume le gain. Sinon le compteur d'or saute "magiquement" et le joueur
      // (5 ans) prend ça pour un bug.
      const goldBefore = gold
      const sceauxAvant = sceaux
      const regleAvant = regleEnClair()
      if (elapsed >= ABSENCE_MIN_MS) departAbsence ??= releveAbsence(Date.now() - elapsed)
      for (let i = 0; i < n; i++) applyOneTick(false)
      const gained = gold - goldBefore
      const resume = !document.hidden && cloreAbsence()
      remettreRangement()
      if (gained > 0 && !resume) pushPop('gold', gained, 0)
      const sceau = serment && sceauAmeliore(sceauxAvant, sceaux, serment.id)
      if (sceau) annoncerSerment(sceau)
      if (regleEnClair() !== regleAvant) annoncerRegle()
    }
  }

  function remaining(ends) {
    const now = performance.now()
    return Object.fromEntries(Object.entries(ends).map(([id, end]) => [id, Math.max(0, end - now)]))
  }

  $: statsState = showStats ? {
    maintenant, tickMs, order: TROOP_ORDER, troops: uniforms, relics: RELIQUES, counts, alignes, troopUpgrades, compagnonnages,
    enemy, enemyHp, isBoss, golden, headerArgs, dps, armyChain, surge: elanFx.dmgMult,
    strikeBase: frappeDamage(frappeNiveau, 1), frappeNiveau,
    strikeArgs: strikeArgs(frappeDegats, enemy, bossFx, activeFx, critChance, critMult, roleFx, breachTicksLeft),
    rythmeArgs: ['rythme', 'parfait'].map(verdict => coupEnRythme(headerArgs, frappeDamage(frappeNiveau),
      poidsDuCoup({ verdict, points: verdict === 'parfait' ? pointsMax(deepestEver) : 0 }))),
    armeePart: PART_ARMEE[cransOuverts(deepestEver).length], cadenceCrit: bonusCritique(rythme.points),
    critChance, critMult, roleFx, roleMults, activeFx, bossFx, bossMissed, muet,
    treeNodes, echoes, meta, pantheon, legFx, achievements, achFx, relicEffects, relicBoost, reliquesDorment,
    familles: famillesEveillees,
    dragonBoss, zonesCleared, activeState, elan, tir, breachTicksLeft, chargeWait, voeu, vowFx, serment, biome, voie, routeFx,
    goldChain: goldChain(bossFx.goldMult), fervorChain: fervorChain(elanFx), relicGoldMult,
    killGold: recompense(enemy.gold, product(fervorChain(elanFx))),
    revenue: armeeDps > 0 && baseDmgMult && lasting ? revenuCourant() : 0,
    wavesCleared, gloire, gloryChain, pendingGloire, canPrestige, runDepart, profondeurGloire, zonesBattues,
    relicCount: butinsParBoss(), dropWeights, inventoryCap, inventoryLength: inventoryRows.length,
    zonesUnlocked, activeTiming, activeLeft: remaining(activeEnds), cooldownLeft: cooldownsLeft(cooldownEnds, activeState, performance.now()),
    records: { wavesTotal, bossKills, critCount, activesCast, prestigeCount, legendeCount, deepestEver, goldTotal,
      relicsFound: nextReliqueUid, legendaryFound, forgeCount, fuseCount, achievements: achievements.length },
  } : null

  // Snapshot de l'état durable pour la sauvegarde (primitifs uniquement —
  // jamais les dérivés ni les transients comme enemy/pops/lastTickAt).
  function state() {
    return {
      mobIdx, horde, enemyName: enemy.name, enemyHp, bossCrushed, bossJudged,
      ...bossSnapshot({ isBoss: isBoss || !!biomeEffects(biome).jugement, fired: bossFired, missed: bossMissed, telegraph: bossTelegraph, ticksLeft: bossTicksLeft, activeState }),
      cooldowns: cooldownsLeft(cooldownEnds, activeState, performance.now()),
      gold, counts, repos, currentZone, wave, zonesUnlocked, inventory, equipped, nextReliqueUid,
      zonesCleared, wavesCleared, runDepart, gloire, treeNodes, echoes, prestigeCount, buyMode, autoRecruitOn, troopUpgrades, oldDoctrines, compagnonnages,
      biome, voeu, serment, sceaux, oiseauGarde, voie, zonesBattues, zonesForcees, deepestEver, legendeDeepest, legendePoints, pantheon, pantheonRespecUsed, legendeCount, legendTroops, departAchete, departChoisi, legendBiomes, dragonAchete, dragonBoss, dragonEcailles, dragonCavalier, sacre,
      conseil, savedAt: Date.now(), frappeNiveau,
      achievements, bossKills, legendaryFound, wavesTotal, critCount, activesCast,
      forgeCount, fuseCount, goldTotal, biomesSeen, neantCrusades, deepestNoTree, exploits, elan, tir, golden, vein,
    }
  }

  // Réhydrate l'état champ par champ avec défauts : une save à laquelle il
  // manque des champs (ajout de contenu futur) ne casse pas.
  function hydrate(raw) {
    gold = raw.gold ?? 0
    counts = { paysan: 0, soldat: 0, chevalier: 0, champion: 0, paladin: 0, ...(raw.counts ?? {}) }
    repos = sanitizeRepos(raw.repos, counts)
    currentZone = Number.isFinite(raw.currentZone) && raw.currentZone >= 1 ? Math.floor(raw.currentZone) : 1
    // Clamp défensif : wave dans [1, waves de la zone]. spawnNextEnemy (appelé
    // ensuite dans onMount) reconstruit l'ennemi cohérent (mob ou boss).
    voie = resolveVoie(raw.voie)
    zonesBattues = Math.max(0, Math.floor(raw.zonesBattues ?? 0))
    zonesForcees = Math.max(0, Math.floor(raw.zonesForcees ?? 0))
    wave = savedWave(raw, currentZone)
    horde = sanitizeHorde(raw.horde)
    zonesUnlocked = raw.zonesUnlocked ?? 1
    nextReliqueUid = raw.nextReliqueUid ?? 0
    // Prestige : défauts pour les saves V2 qui n'ont aucun de ces champs.
    zonesCleared = raw.zonesCleared ?? 0
    wavesCleared = raw.wavesCleared ?? 0
    runDepart = departSauve(raw.runDepart, zonesCleared)
    pendingAvantGarde = runDepart > 1
    gloire = raw.gloire ?? 0
    // Les ids inconnus sont filtrés : un nœud retiré du catalogue ne doit pas
    // ressusciter en effet fantôme (même défense que les reliques).
    treeNodes = (raw.treeNodes ?? []).filter(id => nodeById(id))
    echoes = sanitizeEchoes(raw.echoes)
    deepestEver = Math.max(0, Math.floor(raw.deepestEver ?? raw.zonesCleared ?? 0))
    legendeDeepest = Math.max(0, Math.floor(raw.legendeDeepest ?? 0))
    legendePoints = Math.max(0, Math.floor(raw.legendePoints ?? 0))
    pantheon = { ...emptyPantheon(), ...(raw.pantheon ?? {}) }
    legendeCount = Math.max(0, Math.floor(raw.legendeCount ?? 0))
    pantheonRespecUsed = raw.pantheonRespecUsed === true
    legendTroops = sanitizeTroopLegends(raw.legendTroops)
    departAchete = raw.departAchete === true
    dragonAchete = raw.dragonAchete === true
    dragonBoss = sanitizeDragonBosses(dragonAchete, raw.dragonBoss, raw.dragonNiveau)
    dragonEcailles = sanitizeScales(dragonAchete, raw.dragonEcailles)
    dragonCavalier = sanitizeRider(dragonAchete, raw.dragonCavalier)
    sacre = raw.sacre === true
    departChoisi = Math.max(1, Math.floor(raw.departChoisi ?? 1))
    achievements = sanitizeAchievements(raw.achievements)
    exploits = sanitizeExploits(raw.exploits)
    conseil = sanitizeConseil(raw.conseil, Date.now())
    frappeNiveau = clampFrappe(raw.frappeNiveau)
    bossKills = Math.max(0, Math.floor(raw.bossKills ?? 0))
    legendaryFound = Math.max(0, Math.floor(raw.legendaryFound ?? 0))
    const nb = v => Math.max(0, Math.floor(v ?? 0))
    wavesTotal = nb(raw.wavesTotal); critCount = nb(raw.critCount); activesCast = nb(raw.activesCast)
    forgeCount = nb(raw.forgeCount); fuseCount = nb(raw.fuseCount); goldTotal = nb(raw.goldTotal)
    neantCrusades = nb(raw.neantCrusades); deepestNoTree = nb(raw.deepestNoTree)
    biomesSeen = Array.isArray(raw.biomesSeen) ? raw.biomesSeen.filter(b => typeof b === 'string') : []
    legendBiomes = sanitizeLegendBiomes(raw.legendBiomes)
    biome = resolveBiome(raw.biome, deepestEver, legendBiomes)
    sceaux = sanitizeSceaux(raw.sceaux)
    serment = resolveSerment(raw.serment, sceaux)
    oiseauGarde = oiseauRepris(raw.oiseauGarde, { sceaux, serment })
    elan = elanRepris(raw.elan, tickMs, currentMeta().surgePct)
    tir = tirRepris(raw.tir, tickMs, Date.now() - raw.savedAt)
    pendingSerment = null
    voeu = serment ? null : resolveVoeu(raw.voeu, Array.isArray(raw.treeNodes) ? raw.treeNodes : [])
    pendingVoeu = voeu
    pendingBiome = biome
    troopUpgrades = sanitizeTroopUpgrades(raw.troopUpgrades, TROOP_ORDER)
    oldDoctrines = sanitizeDoctrines(raw.oldDoctrines, TROOP_ORDER)
    compagnonnages = sanitizeCompagnonnages(raw.compagnonnages)
    prestigeCount = raw.prestigeCount ?? 0
    buyMode = isBuyMode(raw.buyMode) ? raw.buyMode : DEFAULT_BUY_MODE
    autoRecruitOn = raw.autoRecruitOn !== false
    // Filtrer les instances dont le defId a disparu du catalogue (relique fantôme).
    const known = (r) => r && RELIQUES[r.defId]
    inventory = (raw.inventory ?? []).filter(known)
    equipped = { arme: null, armure: null, banniere: null, amulette: null }
    const rawEq = raw.equipped ?? {}
    for (const slot of RELIQUE_SLOTS) {
      if (known(rawEq[slot])) equipped[slot] = rawEq[slot]
    }
  }

  onMount(() => {
    // Ordre critique : charger AVANT de démarrer le moteur, sinon le premier
    // tick s'applique sur l'état par défaut (flash d'or à 0, mauvais mob).
    const son = loadSound()
    soundOn = son.soundOn
    volume = clampVolume(son.volume)
    const saved = loadSave()
    if (saved) hydrate(saved)
    // Ce que l'absence a produit : des arbitrages, pas des ressources. On les
    // ajoute à ceux qui attendaient déjà, sans jamais dépasser le plafond.
    if (saved?.savedAt) {
      const nouvelles = tirerCartes(Date.now() - saved.savedAt, Math.random, Date.now())
        .filter(c => !conseil.some(d => d.id === c.id))
      if (nouvelles.length) {
        conseil = sanitizeConseil([...conseil, ...nouvelles], Date.now())
        showConseil = true
      }
    }
    hydrated = true
    resumeActives(saved)
    resumeEnemy(saved)
    // Une save migrée doit être réécrite immédiatement : tant que l'ancien
    // format traîne en localStorage, un rechargement rejouerait la migration.
    if (saved?.migrated) saveNow(state())
    rangerApresChargement()
    lastTickAt = performance.now()   // après hydrate (pas d'offline-progress : voulu)
    annoncerRegle()
    let battement
    const battre = () => {
      battement = setTimeout(() => {
        try { tick() } finally { battre() }
      }, Math.max(1, lastTickAt + tickMs - performance.now()))
    }
    battre()
    const autosaveId = setInterval(() => saveNow(state()), autosaveMs)
    const onUnload = () => saveNow(state())
    window.addEventListener('beforeunload', onUnload)
    document.addEventListener('visibilitychange', suivreAbsence)
    return () => {
      clearTimeout(battement)
      clearInterval(autosaveId)
      window.removeEventListener('beforeunload', onUnload)
      document.removeEventListener('visibilitychange', suivreAbsence)
      pendingTimeouts.forEach(clearTimeout)
      pendingTimeouts.clear()
    }
  })
</script>

<div class="game" class:sacre style:--actives-h="{activesHeight}px">
  <header>
    <div class="title">
      {#if sacre}
        <span class="titre-sacre"><Couronne /><span class="titre-or">IDLE CRUSADE</span></span>
      {:else}
        ⚔ IDLE CRUSADE
      {/if}
    </div>
    <div class="resources">
      <div class="resource gold">
        <span class="icon">🪙</span>
        <span class="display">Or</span>
        <span class="value">{formatNumber(gold)}</span>
      </div>
      <div class="resource crit" title={critTitle(critChance, critAffiche.mult)}>
        <span class="icon">💥</span>
        <span class="display">Critique</span>
        <span class="value">
          {Math.round(critAffiche.chance)}&#8239;% ×{formatMult(critAffiche.mult)}
        </span>
      </div>
      <div class="resource gloire">
        <span class="icon">🏆</span>
        <span class="display">Gloire</span>
        <span class="value">{formatNumber(gloire)}</span>
      </div>
      {#if biomeInfo.hpMult > 1}
        <div class="resource biome" title={biomeInfo.ruleDesc}>
          <span class="icon">{biomeInfo.sprite}</span>
          <span class="display">{biomeInfo.ruleName}</span>
          <span class="value">×{String(biomeInfo.rewardMult).replace('.', ',')}</span>
        </div>
      {/if}
      {#if legendePoints > 0 || legendeCount > 0 || sacre}
        <div class="resource legende" title="Points de Légende à dépenser dans le Panthéon">
          <span class="icon">{sacre ? '👑' : '✨'}</span>
          <span class="display">Légende</span>
          <span class="value">{formatNumber(legendePoints)}</span>
        </div>
      {/if}
      {#if prestigeCount > 0}
        <div class="resource croisades">
          <span class="icon">⚔</span>
          <span class="display">Croisade</span>
          <span class="value">#{prestigeCount}</span>
        </div>
      {/if}
    </div>
    <div class="header-actions">
      <button class="header-btn" on:click={() => showBarracks = true}>
        <span class="icon">⚒</span>
        <span class="label">Améliorer</span>
      </button>
      {#if conseil.length}
        <button class="header-btn crusade ready" on:click={() => showConseil = true}
          title="Des décisions attendent ton retour">
          <span class="icon">🕯</span>
          <span class="label">Conseil</span>
          <span class="badge">{conseil.length}</span>
        </button>
      {/if}
      <button class="header-btn" on:click={openSettings} title="Sauvegarder ou charger une partie">
        <span class="icon">⚙</span>
        <span class="label">Réglages</span>
      </button>
      <button class="header-btn" on:click={() => showAchievements = true}>
        <span class="icon">🏅</span>
        <span class="label">Succès</span>
        <span class="badge">{achievementCount.done}/{achievementCount.total}</span>
      </button>
      <button class="header-btn stats" on:click={() => showStats = true} title="Toutes tes statistiques en direct">
        <span class="icon">📊</span>
        <span class="label">Stats</span>
      </button>
      <button class="header-btn" on:click={() => showArbre = true}>
        <span class="icon">🌳</span>
        <span class="label">Arbre</span>
        {#if treeRender.nodes.some(n => n.affordable)}<span class="header-dot" role="img" aria-label="Un nœud est à ta portée"></span>{/if}
      </button>
      <button
        class="header-btn crusade"
        class:ready={croisadeMeritee}
        on:click={() => showPrestigeScreen = true}
      >
        {#if herald === 'croisade'}<Herald target="croisade" />{/if}
        <span class="icon">⚔</span>
        <span class="label">Croisade</span>
        {#if croisadeMeritee}<span class="badge">+{formatNumber(pendingGloire)}</span>{/if}
      </button>
      {#if legendeConnue}
        <button
          class="header-btn legende"
          class:ready={canLegende}
          on:click={() => showLegendeScreen = true}
        >
          {#if herald === 'legende'}<Herald target="legende" />{/if}
          <span class="icon">✨</span>
          <span class="label">Légende</span>
          {#if canLegende}<span class="badge">+{formatNumber(pendingLegende)}</span>{/if}
        </button>
      {/if}
    </div>
    {#if bilanRangement}
      <AbsenceBanner titre="Ton sac a été rangé" texte={lignesRangement(bilanRangement).join(' · ')}
        fermer="Fermer le résumé du rangement" onClose={() => bilanRangement = null} />
    {/if}
    {#if bilanAbsence}
      <AbsenceBanner bilan={bilanAbsence} onClose={() => bilanAbsence = null} />
    {/if}
  </header>

  <!-- LEFT — CASERNE -->
  <aside class="panel caserne">
    <div class="panel-title">⚔ Caserne</div>

    <div class="buy-modes">
      {#each BUY_MODES as m (m.id)}
        <button
          class="buy-mode"
          class:active={buyMode === m.id}
          on:click={() => { buyMode = m.id; saveNow(state()) }}
        >{m.label}</button>
      {/each}
      {#if meta.autoRecruit}
        <button
          class="buy-mode auto-recruit"
          class:active={autoRecruitOn}
          aria-pressed={autoRecruitOn}
          title="Recrutement automatique"
          on:click={() => { autoRecruitOn = !autoRecruitOn; saveNow(state()) }}
        >📯 Auto</button>
      {/if}
    </div>

    {#each troopRows as t (t.id)}
      <div
        class="unit"
        class:locked={!t.unlocked}
        class:insolvable={t.unlocked && t.buyCount === 0}
        class:auto-bought={t.autoBought}
        on:click={() => t.unlocked && recruit(t.id)}
        on:keydown={(e) => t.unlocked && (e.key === 'Enter' || e.key === ' ') && recruit(t.id)}
        role="button"
        tabindex={t.unlocked ? 0 : -1}
      >
        <div class="unit-icon">
          <img src={t.spriteUrl} alt={t.name} class="unit-icon-img" />
        </div>
        <div class="unit-info">
          <div class="unit-name">{t.name}</div>
          {#if t.unlocked}
            <div class="unit-stats">
              +{formatMult(perSecond(t.dps * t.mult, tickMs))} dégâts/s
              {#if t.mult > 1}<span class="unit-mult">×{formatExact(t.mult)}</span>{/if}
              {#if t.affinity === 'strong'}
                <span class="unit-affinity strong" title="Fort contre cet ennemi">▲ +50&#8239;% contre {ENEMY_TYPES[enemy.type].plural}</span>
              {:else if t.affinity === 'faible'}
                <span class="unit-affinity faible" title="Faible contre cet ennemi">▼ −30&#8239;% contre {ENEMY_TYPES[enemy.type].plural}</span>
              {/if}
            </div>
            {#if t.nextAt}
              <div class="unit-milestone">encore {formatNumber(t.nextAt - t.count)} pour dégâts ×2</div>
            {/if}
            {#if t.role}
              <div class="unit-role" title={t.role.desc}>
                <span class="unit-role-name"><span class="unit-role-icon">{t.role.sprite}</span> {roleName(t.id, t.rank)}</span>
                {#if t.rank}<RankStars rank={t.rank} fourth={t.etoile} empty={false} size={11} />{/if}
                {#if t.roleProgress.current > 0}
                  <span class="unit-role-value">{roleLabel(t.id, t.roleProgress.current)}</span>
                {:else if t.roleProgress.next !== null}
                  <span class="unit-role-next">encore {formatNumber(t.roleProgress.missing)} recrue{t.roleProgress.missing > 1 ? 's' : ''}</span>
                {/if}
              </div>
            {/if}
            <div class="unit-cost">
              {#if t.buyQty > 1}<span class="unit-qty">×{formatNumber(t.buyQty)}</span>{/if}
              🪙 {formatNumber(t.cost)}
            </div>
          {:else}
            <div class="unit-stats">{t.hint}</div>
            <div class="unit-cost">🔒 verrouillé</div>
          {/if}
        </div>
        <div class="unit-count">{t.unlocked ? formatNumber(t.count) : '—'}</div>
      </div>
    {/each}

    {#if legendeConnue || dragonAchete}
      <DragonCaserne unlocked={dragonAchete} bosses={dragonBoss} scales={dragonEcailles} dps={dragonPart(dps, dragonBonus)}
        appetite={appetiteMult(dragonBoss, tauxPantheon)}
        sprite={SPRITE_URLS[dragonSize(dragonBoss)?.spriteKey ?? DRAGON.eggSpriteKey]} {tickMs}
        rider={dragonCavalier} troops={troopRows} onRide={monterSurLeDragon} />
    {/if}

    <Compagnonnages liste={COMPAGNONNAGES.filter(c => c.troupes.every(id => troopRows.find(t => t.id === id)?.unlocked))}
      acquis={compagnonnages} {counts} {gold} troops={uniforms} onBuy={lierTroupes} />
  </aside>

  <!-- CENTER — COMBAT -->
  <section class="combat" class:shake={isShaking} class:surging={elan} style:--zone-bg={zone.bg}>
    {#if sacre}<SacreCadre />{/if}
    {#if elan}<Elan {elan} {tickMs} surgePct={meta.surgePct} />{/if}
    <div class="zone-header" class:annoncee={annonce || showVictoryToast || ((achievementFile.length || rangementFile.length) && !fenetreOuverte && !showBag && !isTransitioning)}>
      {#if achievementFile.length && !sacreScene && !fenetreOuverte && !showBag && !isTransitioning && !annonce && !showVictoryToast}
        {#key achievementFile[0].id}
          <AchievementToast achievement={achievementFile[0]} onDone={() => achievementFile = achievementFile.slice(1)} />
        {/key}
      {:else if rangementFile.length && !sacreScene && !fenetreOuverte && !showBag && !isTransitioning && !annonce && !showVictoryToast}
        {#key rangementFile[0].id}
          <RelicFusionToast rangement={rangementFile[0]} onDone={() => rangementFile = rangementFile.slice(1)} />
        {/key}
      {/if}
      {#if annonce}{#key annonce.id}<Annonce texte={annonce.value} duree={annonce.duree} />{/key}{/if}
      {#if showVictoryToast}
        <div class="victory-toast" transition:fade={{ duration: 300 }}>{victoryMessage}</div>
      {/if}
      <div class="zone-name display">{zone.name}</div>
      <ZonePuces regle={puceDeRegle(regleDuTour, placesAppelees)} voeu={voeu ? VOEUX[voeu] : null} voie={voie !== 'directe' ? VOIES[voie] : null} cachees={!!annonce} />
      <div class="zone-progress">
        {#if isBoss}
          👑 <span class="display" style="color: var(--blood-bright)">BOSS · {enemy.name}</span>
        {:else if enemy.horde}
          Vagues {wave} à {zone.waves - 1} / {zone.waves} · puis <span class="display" style="color: var(--blood-bright)">le boss</span>
        {:else}
          Vague {wave} / {zone.waves} · Boss à
          <span class="display" style="color: var(--blood-bright)">
            {zone.waves - wave} vague{zone.waves - wave > 1 ? 's' : ''}
          </span>
        {/if}
      </div>
    </div>

    {#if serment}
      <SermentStrip {serment} {sceaux} {zonesCleared} />
    {/if}
    <QuestStrip {quests} onOpen={() => showAchievements = true} />

    {#if dragonAchete}
      <Dragon size={dragonSize(dragonBoss)} sprite={SPRITE_URLS[dragonSize(dragonBoss)?.spriteKey ?? DRAGON.eggSpriteKey]} breathing={crache}
        bosses={dragonBoss} meals={dragonRepas} tier={scaleTier(dragonEcailles)} away={!!avalage?.dragon} gain={dragonGain}
        rider={cavalier ? { id: cavalier, sprite: uniforms[cavalier].spriteUrl } : null} />
    {/if}
    <div class="enemy" class:etendards={serment || sceauxGagnes(sceaux).length}>
      <div class="enemy-stage" class:meute={enemy.horde}>
      {#if sacre}<SacreHalo />{/if}
      <Tambour repere={lastTickAt} points={rythme.points} ouverts={cransOuverts(deepestEver).length}
        coup={coupDeTambour} onde={ondes} boss={isBoss} away={isRespawning} discret={armeeDps > 0} palier={familles.find(f => f.id === 'tambours')?.palier ?? 0} />
        {#if breachTicksLeft > 0 && failleFoudre}<FailleEclair />{/if}
      {#if enemy.horde}
        {#key respawnId}<HordePack foes={enemy.pack.slice(1)} dorees={enemy.dorees} away={isRespawning} />{/key}
      {/if}
      <button
        class="enemy-sprite"
        class:hit={isHit}
        class:golden={meneurDore}
        class:boss={isBoss}
        style="opacity: {isRespawning ? 0 : 1}"
        use:gesteDeFrappe={{ frapper, reveiller: lecteur.reveiller }}
        aria-label="Frapper {enemy.name}"
      >
        <span class="foe-look" data-wear={wear}>
          {#if enemy.spriteUrl}
            <img src={enemy.spriteUrl} alt={enemy.name} class="sprite-img" />
          {:else}
            {enemy.sprite}
          {/if}
        </span>
      </button>
      <PluieDeFleches {salves} />
      {#if brulure && !isRespawning}<Brulure boss={isBoss} />{/if}
      <WonderFoe {rage} golden={meneurDore} {mined} goldenMult={meta.goldenMult} {orbit} fx={sceneFx} away={isRespawning} />
      {#each pops.filter(p => p.kind !== 'visiteur') as pop (pop.id)}
        <div
          class="pop {pop.kind}-pop"
          class:parfait={pop.value?.parfait}
          style:left="calc(50% + {pop.x}px)"
          style:color={pop.kind === 'relic' ? RARITIES[pop.value.rarity].color : null}
        >
          {#if pop.kind === 'crit'}CRITIQUE ! −{formatNumber(pop.value)}
          {:else if pop.kind === 'rythme'}🥁 −{formatNumber(pop.value.damage)}{#if pop.value.crit}&nbsp;💥{/if}
          {:else if pop.kind === 'pas'}⚔️ −{formatNumber(pop.value)}
          {:else if pop.kind === 'onde'}💥 ONDE ! −{formatNumber(pop.value)}
          {:else if pop.kind === 'smite'}⚡ CHÂTIMENT ! −{formatNumber(pop.value)}
          {:else if pop.kind === 'gold'}+{formatNumber(pop.value)} or
          {:else if pop.kind === 'relic'}<RelicIcon def={RELIQUES[pop.value.defId]} rarity={pop.value.rarity} size={64} />
          {:else if pop.kind === 'brulure'}🔥 −{formatNumber(pop.value)}
          {:else if pop.kind === 'perce'}🛡️💥 Armure percée !
          {:else if pop.kind === 'reap'}🌾 −{formatNumber(pop.value)}
          {:else if pop.kind === 'awaken'}🧿 −{formatExact(pop.value)}&#8239;%
          {:else if pop.kind === 'charge'}🐎 CHARGE ! −{formatNumber(pop.value)}
          {:else if pop.kind === 'technique'}{pop.value.sprites} {pop.value.crit ? 'CRITIQUE ! ' : ''}−{formatNumber(pop.value.dmg)}
          {:else if pop.kind === 'finish'}{pop.value} ACHEVÉ !
          {:else}−{formatNumber(pop.value)}{/if}
        </div>
      {/each}
      </div>
      <ArmyRanks bind:this={army} enflammee={tirFx > 1} counts={alignes} trained={troopUpgrades} legends={legendTroops} judging={isBoss && !!techniques.judgment} troops={uniforms} order={TROOP_ORDER} sceaux={sceauxGagnes(sceaux)} actif={etendardActif(sceaux, oiseauGarde)?.id} oiseau={oiseauGarde} onBanniere={toucherBanniere} liens={compagnonnages.map(compagnonnageById)} familles={famillesEveillees} {sacre} />
      <div class="telegraph-place" class:tenue={!!biomeEffects(biome).jugement}>
      {#if bossTelegraph}
        <div class="telegraph" class:foudre={effetsDeFamille(familles).sursis} transition:fade={{ duration: 150 }}>
          <span class="telegraph-icon">{TELEGRAPHS[bossTelegraph].sprite}</span>
          <span class="telegraph-tell">{tellOf(bossTelegraph, !isBoss)}</span>
          {#if effetsDeFamille(familles).sursis}
            {@const reste = bossTicksLeft + effetsDeFamille(familles).sursis}
            <span class="telegraph-reste" role="img" aria-label="Temps pour parer : {formatNumber(reste)}">{#each Array(Math.max(0, reste)) as _}<i></i>{/each}</span>
          {/if}
        </div>
      {/if}
      {#if breachTicksLeft > 0}
        <div class="breach" class:foudre={failleFoudre} transition:fade={{ duration: 150 }}>💥 FAILLE OUVERTE · dégâts ×{formatExact(BREACH_DMG_MULT)}
          <span class="breach-beats" aria-hidden="true">{#each Array(breachTicksLeft) as _}<i></i>{/each}</span>
        </div>
      {/if}
      </div>
      <div class="enemy-name display">{#if enemy.horde}<span class="horde-badge">HORDE ×{formatNumber(enemy.horde)}</span>{/if}{enemy.name}</div>
      <div class="enemy-traits">
        {#if enemy.type}
          <span class="enemy-type">{ENEMY_TYPES[enemy.type].sprite} {ENEMY_TYPES[enemy.type].name}</span>
        {/if}
        {#if enemy.armor > 0}
          <span class="enemy-armor" class:percee={brulure?.pierce && !isRespawning} title="Réduit les dégâts non critiques">
            🛡️ {armureAffichee}&#8239;%
            {#if roleFx.armorPen > 0}
              <span class="enemy-armor-pen">(−{formatExact(roleFx.armorPen)} par les chevaliers)</span>
            {/if}
          </span>
        {/if}
      </div>
      <div class="hp-container">
        <div class="hp-label">
          <span>PV</span>
          <span><span>{formatNumber(Math.max(0, enemyHp))}</span> / {formatNumber(enemy.hpMax)}</span>
        </div>
        <div class="hp-bar" class:low={isBoss && hpPercent < 25}>
          <div class="hp-fill" style="width: {hpPercent}%"></div>
          {#if pvPerdu > 0 && enemyHp > 0}
            <div class="hp-plaie" style="left: {(pvDepart - pvPerdu) / enemy.hpMax * 100}%; width: {pvPerdu / enemy.hpMax * 100}%"></div>
          {/if}
        </div>
        {#if verre}
          <Sablier reste={verre.reste} taille={verre.taille} base={verreBase} {tickMs} gele={sableGele} garde={sableDeReserve} recu={sableRecu} />
        {/if}
      </div>
      <div class="dps-readout">
        <!-- `dps` passe par averageHit, qui plancher à 1 : sans armée il
             afficherait « 1 dps ». Le signal honnête est armeeDps, celui-là
             même qui garde l'application des dégâts. -->
        {#if armeeDps > 0}
          Ton armée frappe à <span class="dps-value" class:dps-elan={elanFx.dmgMult * tirFx > 1}>{formatMult(perSecond(dps * elanFx.dmgMult, tickMs))} dégâts/s</span>
        {:else}
          <span class="dps-frappe">👆 Frappe quand l'anneau se referme</span>
        {/if}
      </div>

      <!-- Le levier le plus profond du jeu, enfin lisible : ce que les rôles
           rapportent RÉELLEMENT contre cet ennemi, et quoi recruter ensuite. -->
      {#if premiersPas}
        <button class="premiere-recrue" on:click={() => recruit('paysan')}>
          <img src={uniforms.paysan.spriteUrl} alt="" />
          Recruter un {TROOPS.paysan.name} · 🪙 {formatNumber(troopRows[0].cost)}
        </button>
      {/if}
      {#if effectifTotal > 0}
        <CompositionReadout ratio={compo.ratio} rows={regleDuTour.limite ? [] : compoRows} advice={regleDuTour.limite ? null : compoAdvice} up={isCompoUp} />
        {#if regleDuTour.limite}
          <JetonsArmee jetons={jetons} auCombat={TROOP_ORDER.reduce((s, id) => s + alignes[id], 0)} total={effectifTotal}
            message={campMessage} secoue={campSecoue} onToucher={toucherJeton} />
        {/if}
      {/if}
    </div>

    {#if tirDebloque(deepestEver)}<BoutonTir {tir} {manche} bloque={!!bossTelegraph && isBoss} {tickMs} onOuvrir={ouvrirTir} />{/if}
    <WonderScene {blazing} flags={meta.bannerPct ? zonesCleared : 0} fx={sceneFx} />

    {#if visiteur}
      {#key visiteur.cle}<Visiteur lured={meta.lurePct > 0} id={visiteur.id} rang={visiteur.rang} duree={visiteur.duree} oiseleurs={visiteur.oiseleurs} onAttrape={attraperVisiteur} />{/key}
    {/if}

    {#if isSmite}
      <div class="smite-flash">
        <svg class="smite-bolt" viewBox="0 0 60 200" aria-hidden="true">
          <polygon points="34,0 8,96 28,96 14,200 54,78 32,78 46,0" />
        </svg>
      </div>
    {/if}
    {#if isCritFlash}
      <div class="crit-flash"></div>
    {/if}
    {#if isLegendaryFlash}
      <div class="legendary-flash"></div>
    {/if}
    {#if isFlashing}
      <div class="victory-flash"></div>
    {/if}
    {#if isTransitioning}
      <div class="zone-transition" transition:fade={{ duration: 350 }}>
        <div class="zone-transition-label" class:avec-sceau={transitionSceau}><span class="lame">{'⚔ '}</span>{transitionZoneName.toUpperCase()}<span class="lame">{' ⚔'}</span></div>
        {#if transitionSceau}
          <div class="zone-transition-sceau" data-serment={transitionSceau.id}>
            <Sceau id={transitionSceau.id} niveau={transitionSceau.niveau} etoiles={transitionSceau.etoiles} taille={76} />
            <span>
              {transitionSceau.etoiles ? 'Ton record est battu !' : transitionSceau.niveau > 1 ? 'Ton Sceau grandit !' : 'Sceau gagné !'}
              <span class="zone-transition-sceau-nom">{SERMENTS[transitionSceau.id].sceau}, {MATIERES[transitionSceau.niveau - 1]}</span>
            </span>
            {#if transitionRelic}
              <span class="zone-transition-sceau-relique">
                <RelicIcon def={RELIQUES[transitionRelic.defId]} rarity={transitionRelic.rarity} size={40} />
              </span>
            {/if}
          </div>
        {/if}
        {#if transitionRelic}
          <div class="zone-transition-relic" class:avec-sceau={transitionSceau} style="color: {RARITIES[transitionRelic.rarity].color}">
            <RelicIcon def={RELIQUES[transitionRelic.defId]} rarity={transitionRelic.rarity} size={72} />
            <span>
              Tu as trouvé : {RELIQUES[transitionRelic.defId].name}
              <span class="relic-rarity">({RARITIES[transitionRelic.rarity].label})</span>
            </span>
          </div>
        {/if}
        {#if transitionRangement}
          <div class="zone-transition-rangement">
            {#each lignesRangement(transitionRangement) as ligne}<span>{ligne}</span>{/each}
          </div>
        {/if}
        {#if transitionTier}
          <div class="zone-transition-forge">🔨 Palier {transitionTier} de la forge ouvert !</div>
        {/if}
        {#if feats.length}
          <div class="zone-feats">
            {#each feats as f (f.sprite)}
              <span class="zone-feat"><span class="zone-feat-sprite">{f.sprite}</span>{f.text}</span>
            {/each}
          </div>
        {/if}
        {#if carrefourRows.length}
          <div class="carrefour">
            <div class="carrefour-titre">Quel chemin prends-tu ?</div>
            <div class="carrefour-temps" style:--carrefour-ms="{CARREFOUR_MS}ms"><span></span></div>
            <div class="carrefour-voies">
              {#each carrefourRows as v (v.id)}
                <button class="carrefour-voie" on:click={() => choisirVoie(v.id)}>
                  <span class="carrefour-icone">{v.sprite}</span>
                  <span class="carrefour-nom">{v.nom}</span>
                  <span class="carrefour-desc">{v.desc}</span>
                </button>
              {/each}
            </div>
          </div>
        {/if}
      </div>
    {/if}
    {#if legendScene}
      {#key legendScene.key}
        <LegendeScene kind={legendScene.kind} spriteUrl={SPRITE_URLS[troopLegendById(legendScene.kind).skinKey]} />
      {/key}
    {/if}
  </section>

  <RelicPanel dorment={reliquesDorment} rows={equippedRows} totals={relicTotals}
    capNext={forgeCapNext} capNextName={forgeCapNext ? zoneOf(forgeCapNext.zone, biome).name : ''}
    fx={forgeFx} {tierOpened} closed={RELIQUE_SLOTS.slice(usableSlots.length).map(s => SLOT_LABELS[s])}
    bagCount={inventoryRows.length} upgrades={bagUpgrades} mythique={fusions.length > 0}
    waiting={equippedRows.filter(r => !r.relic && bagUpgrades.includes(r.slot)).map(r => r.slot)}
    onForge={forgeSlot} onForgeMax={forgeSlotMax} onOpenBag={() => showBag = true} {familles} {equipped} slots={usableSlots} {inventory} tirOuvert={tirDebloque(deepestEver)} {muet} />

  <!-- BOTTOM — ACTIVES -->
  <div class="actives" bind:clientHeight={activesHeight}>
    {#each activeRows as a (a.id)}
      <button
        class="active-btn"
        class:active={a.active}
        class:awaited={!muet && awaitedCounter === a.id}
        class:cooling={!a.ready && !muet}
        class:muted={muet}
        disabled={!a.ready || muet}
        style:--cd-duration="{a.cdMs}ms"
        style:--cd-delay="-{a.elapsedMs}ms"
        style:--actif-duration="{a.durMs}ms"
        title={muet ? 'Ton Vœu de Silence la rend muette' : a.desc}
        on:click={() => castActive(a.id)}
      >
        <span class="icon">{a.sprite}</span>
        <span class="label">{a.name}</span>
        <span class="sub">{a.desc}{#if a.durSec} · {a.durSec}&#8239;s{/if}</span>
        <span class="brief">
          {#if muet}
            <span>🤫 muet</span>
          {:else}
            <span>{a.short}</span>
            {#if a.durSec}<span>{a.durSec}&#8239;s</span>{/if}
          {/if}
        </span>
        {#if !muet && (a.active || !a.ready)}
          {#if !a.ready}<div class="cooldown-overlay"></div>{/if}
          {#if a.active}
            <span class="actif-barre"></span>
            <Recharge ms={(activeEnds[a.id] ?? 0) - performance.now()} actif />
          {:else}
            {#key a.elapsedMs}<Recharge ms={(cooldownEnds[a.id] ?? 0) - performance.now()} />{/key}
          {/if}
        {/if}
        {#if raccourcis[a.id]}
          {#key raccourcis[a.id].key}<span class="raccourci">−{formatNumber(raccourcis[a.id].secondes)}&#8239;s</span>{/key}
        {/if}
      </button>
    {/each}
  </div>

  {#if showBarracks}
    <BarracksModal rows={barracksRows} {gold} {legendeConnue}
      frappe={{ niveau: frappeNiveau, max: FRAPPE_MAX, degats: frappeDegats, prix: frappePrix, lot: buyFrappeMax(frappeNiveau, gold) }}
      crans={CRANS.map(c => ({ ...c, ouvert: deepestEver >= c.zone }))} part={PART_ARMEE[cransOuverts(deepestEver).length]}
      onFrappe={() => ameliorerFrappe(buyFrappe)} onFrappeMax={() => ameliorerFrappe(buyFrappeMax)}
      onTrain={trainUnit} onTrainMax={id => trainUnit(id, trainTroopMax)} onClose={() => showBarracks = false} />
  {/if}


  {#if avalage}{#key avalage.key}<Avalage {avalage} />{/key}{/if}
  {#if evolution}{#key evolution.key}<EvolutionScene {evolution} />{/key}{/if}
  {#if mythicScene}{#key mythicScene.key}<MythicScene relic={mythicScene.relic} def={RELIQUES[mythicScene.relic.defId]} />{/key}{/if}

  {#if sacreScene}<SacreScene />{/if}

  {#if showStats}
    <StatsModal stats={statsState} onClose={() => showStats = false} />
  {/if}
  {#if showBag}
    <RelicBagModal dragon={dragonAchete ? { bosses: dragonBoss, scales: dragonEcailles, meals: dragonRepas,
      sprite: SPRITE_URLS[dragonSize(dragonBoss)?.spriteKey ?? DRAGON.eggSpriteKey] } : null} onFeed={nourrirDeRelique} dorment={reliquesDorment} {fusions} onFuse={fondreMythique} rows={equippedRows} items={inventoryRows} places={inventoryCap} rangement={rangementSac}
      fx={forgeFx} onSacrifice={sacrifice} onEquip={equip} onClose={() => showBag = false} {familles} />
  {/if}

  {#if showArbre}
    <ArbreModal {gloire} columns={treeColumns} view={treeRender} next={treeNext} selected={treeSelected}
      onSelect={id => selectedNodeId = id} onBuy={buyTreeNode} onEcho={buyBranchEcho} onEchoMax={id => buyBranchEcho(id, buyEchoMax)}
      buyable={treeAchetables} onBuyAll={buyAllTreeNodes}
      dort={sermentEffects(serment?.id).sansArbre}
      onClose={() => showArbre = false} />
  {/if}

  {#if showConseil && (conseil.length || conseilBilan)}
    <ConseilModal cartes={conseil} ctx={conseilCtx} bilan={conseilBilan}
      onChoisir={choisirConseil} onContinuer={fermerBilan} onClose={fermerConseil} />
  {/if}

  {#if showSettings}
    <SettingsModal
      {exportCode} bind:importText {importError} {importPreview} {copied}
      bind:soundOn bind:volume onSound={reglerSon}
      onCopy={copyExport} onCheck={checkImport} onConfirm={confirmImport}
      {parties} onPartie={changerPartie} onEfface={effacerPartie}
      onClose={() => showSettings = false}
    />
  {/if}

  {#if sermentToast}
    <div class="serment-toast" transition:fade={{ duration: 250 }}>
      <Sceau id={sermentToast.id} niveau={sermentToast.niveau ?? 0} etoiles={sermentToast.etoiles ?? 0} taille={48} />
      <span>
        <strong>{sermentToast.manque ? 'Serment manqué' : `${SERMENTS[sermentToast.id].sceau}, ${MATIERES[sermentToast.niveau - 1]} !`}</strong>
        <span>{sermentToast.manque ? 'Tu ne perds rien. Tu peux le jurer à nouveau.' : 'Gagné pendant ton absence.'}</span>
      </span>
    </div>
  {/if}


  {#if showAchievements}
    <AchievementsModal
      snapshot={achievementSnapshot} earned={achievements}
      onClose={() => showAchievements = false}
    />
  {/if}

  {#if showLegendeScreen}
    <LegendeModal {canLegende} pending={pendingLegende} {legendeDeepest} {legendePoints}
      seuil={LEGENDE_MIN_ZONE} rows={pantheonRows} {serment} aDesSceaux={sceauxGagnes(sceaux).length > 0}
      troupes={TROOP_LEGENDS.map(l => ({ ...l, owned: legendTroops.includes(l.id), ready: legendAwake(l.id, troopUpgrades), troopName: TROOPS[l.troop].name, spriteUrl: SPRITE_URLS[l.skinKey] }))} onTroupe={unlockTroopLegend}
      respecUsed={pantheonRespecUsed} onVoie={buyPantheonPath} onRedistribuer={redistributePantheon} onLegende={demanderLegende} onClose={() => { if (!choixLegende) showLegendeScreen = false }}
      {departAchete} {restants} onDepart={acheterDepart}
      {sacre} onSacre={acheterSacre}
      {legendBiomes} onBiome={acheterBiome} {dragonAchete} onDragon={acheterDragon} />
  {/if}

  {#if showLegendeScreen && choixLegende}
    <DepartLegende choix={choixDeLegende} onZone={choisirDepart} onLegende={doLegende} onClose={() => choixLegende = false} />
  {/if}

  {#if showPrestigeScreen}
    <CroisadeModal {canPrestige} pending={pendingGloire} {wavesCleared} zonesCleared={zonesJouees}
      {zonesBattues} {zonesForcees}
      {biomeInfo} {gold} {deepestEver} {biome} biomes={biomeChoices} {voeuRows} {upcomingBiome}
      bind:pendingBiome bind:pendingVoeu bind:pendingAvantGarde bind:pendingSerment
      {departAchete} choixDepart={choixDeBiome} onZone={choisirDepart} {restants}
      {serment} {sceaux} {treeNodes} zonesVaincues={zonesCleared} featPct={meta.featPct}
      {avantGardeZone} avantGardeNom={zoneOf(avantGardeZone, DEFAULT_BIOME).name}
      seuil={PRESTIGE_MIN_ZONES} zoneSeuil={zoneOf(runDepart - 1 + PRESTIGE_MIN_ZONES, biome).name}
      achats={croisadeAchats}
      onPrestige={doPrestige} onClose={() => showPrestigeScreen = false} />
  {/if}

  {#if tirOuvert}
    <PasDeTir depart={manche} options={effetsDeFamille(familles)} record={tir.record} {enemy} {hpPercent} touche={isHit} decor={zone.bg}
      counts={alignes} troops={uniforms} order={TROOP_ORDER} montures={zone.mobs.map(m => m.spriteUrl)}
      onSon={sonnerTir} onPause={garderManche} onFini={finirManche} onRetour={rendreLaMain} />
  {/if}

</div>
