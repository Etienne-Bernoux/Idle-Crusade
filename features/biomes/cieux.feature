# language: fr
Fonctionnalité: Les Cieux en guerre
  Un sixième biome, acheté cent points de Légende, où chaque ennemi blessé
  annonce une attaque à parer.

  Scénario: Le biome des Cieux s'achète 100 points, une seule fois
    Alors le biome des Cieux, payé avec 130 points, en laisse 30
    Et le biome des Cieux est refusé avec 99 points
    Et le biome des Cieux ne se rachète pas

  Scénario: Aucun record n'ouvre le biome des Cieux, seul l'achat le fait
    Alors le biome des Cieux reste fermé avec un record en zone 999
    Et le biome des Cieux, une fois acheté, est ouvert avec un record en zone 0

  Scénario: La fiche du biome des Cieux
    Alors le biome "Les Cieux en guerre" annonce "Ennemis ×3 125 · butin et Gloire ×50"
    Et le biome "Les Cieux en guerre" multiplie les points de vie par 3125 et la récompense par 50

  Scénario: Jugement, un ennemi ordinaire laisse plus de temps et punit moitié moins
    Alors le biome des Cieux laisse 8 secondes pour parer un ennemi ordinaire, contre 4,8 face à un boss
    Et le biome des Cieux ne retire que la moitié d'une pénalité de boss à l'attaque ratée d'un ennemi ordinaire

  Scénario: Jugement, rien n'est compté pendant un rattrapage
    Alors le biome des Cieux suspend les annonces tant que l'écran n'est pas regardé

  @navigateur
  Scénario: Avant l'achat, le biome des Cieux dit ce qui l'ouvre
    Étant donné le biome des Cieux encore à acheter, avec 130 points de Légende
    Et le jeu est ouvert
    Quand j'ouvre l'écran "Croisade"
    Alors le biome "Les Cieux en guerre" reste verrouillé avec "S'achète 100 points de Légende, à l'écran Légende"

  @navigateur
  Scénario: Le biome des Cieux s'achète à l'écran de la Légende puis se choisit au départ
    Étant donné le biome des Cieux encore à acheter, avec 130 points de Légende
    Et le jeu est ouvert
    Quand j'ouvre l'écran "Légende"
    Et le biome des Cieux est acheté
    Alors le biome des Cieux est marqué acquis
    Et l'écran affiche "30 points de Légende à placer"
    Quand je relance le jeu
    Et j'ouvre l'écran "Croisade"
    Et le biome "Les Cieux en guerre" est choisi
    Et je clique sur "Partir en Croisade"
    Alors le biome mène à "Parvis des Nuées", vague 1 sur 10

  @navigateur
  Scénario: Jugement, un ennemi ordinaire blessé annonce son attaque
    Étant donné le biome des Cieux est en cours, face à un ennemi ordinaire
    Et le jeu est ouvert
    Alors le biome fait annoncer une attaque à l'ennemi, sans parler de boss
