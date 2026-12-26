# language: fr
Fonctionnalité: Les cartes du Conseil attendent le retour du joueur
  Après au moins 20 minutes jeu fermé, des décisions attendent : une carte, puis
  une de plus par tranche d'une heure et demie, trois au plus. Chaque carte reste
  24 heures.

  Plan du Scénario: Plus l'absence est longue, plus il y a de cartes, jusqu'à trois
    Quand le Conseil se réunit après <minutes> minutes d'absence
    Alors les cartes du Conseil sont au nombre de <cartes>

    Exemples:
      | minutes | cartes |
      | 19      | 0      |
      | 20      | 1      |
      | 89      | 1      |
      | 90      | 2      |
      | 179     | 2      |
      | 180     | 3      |
      | 1440    | 3      |
      | 10080   | 3      |

  Plan du Scénario: Les cartes d'un même retour sont toutes différentes
    Quand le Conseil se réunit après 300 minutes d'absence avec un sort de <sort>
    Alors les cartes du Conseil sont au nombre de 3
    Et aucune carte n'est présentée deux fois

    Exemples:
      | sort  |
      | 0     |
      | 0,5   |
      | 0,999 |

  Plan du Scénario: Une carte s'efface après 24 heures
    Étant donné le Conseil réuni après 300 minutes d'absence
    Quand les cartes ont attendu <heures> heures
    Alors les cartes du Conseil sont au nombre de <cartes>

    Exemples:
      | heures | cartes |
      | 23     | 3      |
      | 24     | 0      |
      | 25     | 0      |

  @navigateur
  Scénario: Revenir après deux heures ouvre le Conseil, et un choix fait disparaître la carte
    Étant donné le Conseil attend un joueur parti depuis 2 heures
    Et le jeu est ouvert
    Alors l'écran affiche "Pendant ton absence, ton camp a dû attendre tes ordres."
    Et le Conseil montre 2 cartes à l'écran
    Quand le premier choix de la première carte est pris
    Et je clique sur "Continuer"
    Alors le Conseil montre 1 carte à l'écran
    Quand je clique sur "Plus tard"
    Alors le Conseil signale 1 carte en haut de l'écran

  @navigateur
  Scénario: « Plus tard » garde les cartes, même après avoir relancé le jeu
    Étant donné le Conseil attend un joueur parti depuis 2 heures
    Et le jeu est ouvert
    Quand je clique sur "Plus tard"
    Alors le Conseil montre 0 carte à l'écran
    Et le Conseil signale 2 cartes en haut de l'écran
    Quand je relance le jeu
    Alors le Conseil signale 2 cartes en haut de l'écran
    Quand j'ouvre l'écran "Conseil"
    Alors le Conseil montre 2 cartes à l'écran

  @navigateur
  Scénario: Une nouvelle absence n'ajoute pas une carte qui attend déjà
    Étant donné le Conseil attend un joueur parti depuis 5 heures, avec la carte "Un prisonnier" déjà en attente
    Et le jeu est ouvert
    Alors le Conseil montre 3 cartes à l'écran
    Et la carte "Un prisonnier" n'apparaît qu'une fois

  @navigateur
  Scénario: Une carte qui expire disparaît d'un jeu resté ouvert
    Étant donné le Conseil attend avec la carte "Un prisonnier", qui expire dans 4 secondes
    Et le jeu est ouvert
    Alors le Conseil signale 1 carte en haut de l'écran
    Et le Conseil n'est plus proposé en haut de l'écran
