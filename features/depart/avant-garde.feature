# language: fr
Fonctionnalité: L'Avant-garde
  Quand on est déjà allé loin, la Croisade peut repartir plus avant, au début
  d'un tour de cinq zones resté au moins cinq zones sous la profondeur atteinte.

  Plan du Scénario: La zone de départ dépend de la profondeur atteinte depuis la dernière Légende
    Alors l'Avant-garde part de la zone <départ> quand la zone <profondeur> est la plus profonde atteinte

    Exemples:
      | profondeur | départ |
      | 0          | 1      |
      | 10         | 1      |
      | 11         | 6      |
      | 15         | 6      |
      | 16         | 11     |
      | 21         | 16     |

  Plan du Scénario: L'or des zones sautées est versé au départ
    Alors l'Avant-garde partie de la zone <départ> emporte <or> or des zones sautées

    Exemples:
      | départ | or          |
      | 1      | 0           |
      | 6      | 3242981     |
      | 11     | 10137558606 |

  Plan du Scénario: Parti en Avant-garde, il faut encore jouer cinq zones pour repartir
    Alors parti en Avant-garde de la zone 6, après <zones> zones vaincues au total la Croisade est "<état>"

    Exemples:
      | zones | état    |
      | 5     | fermée  |
      | 9     | fermée  |
      | 10    | ouverte |

  @navigateur
  Scénario: Partir en Avant-garde commence à la zone annoncée
    Étant donné le départ d'une partie calée en zone 12, où la Croisade rapporte de quoi acheter
    Et le jeu est ouvert
    Quand j'ouvre l'écran "Croisade"
    Et les choix de départ sont dépliés
    Alors l'écran affiche "Avant-garde : zone 6, Forêt Sombre II"
    Et l'écran affiche "Tu sautes 5 zones et tu gardes leur or."
    Quand je clique sur "Avant-garde : zone 6"
    Et je clique sur "Partir en Croisade"
    Alors le départ se fait à "Forêt Sombre II" avec au moins 3 242 981 or
    Quand j'ouvre l'écran "Croisade"
    Alors l'écran affiche "Zones vaincues : 0 / 5"

  @navigateur
  Scénario: L'Avant-garde n'existe qu'aux Terres de Croisade
    Étant donné le départ d'une partie calée en zone 12, où la Croisade rapporte de quoi acheter
    Et le jeu est ouvert
    Quand j'ouvre l'écran "Croisade"
    Et les choix de départ sont dépliés
    Alors l'écran affiche "D'où repartir ?"
    Quand je clique sur "Terres Maudites"
    Alors le départ n'offre plus d'Avant-garde
