# language: fr
Fonctionnalité: Améliorer les troupes
  Une troupe nombreuse gagne en force toute seule, à 25, 100 et 400 recrues.
  L'or achète aussi, troupe par troupe, un entraînement en douze niveaux dont
  trois changent son rôle, et aiguise la Frappe du joueur. Le bouton Max achète
  d'un seul coup tous les niveaux que l'or permet.

  Plan du Scénario: Une troupe double sa force à 25, 100 et 400 recrues
    Alors les améliorations gratuites multiplient la force de <effectif> Paysans par <force>

    Exemples:
      | effectif | force |
      | 0        | 1     |
      | 24       | 1     |
      | 25       | 2     |
      | 99       | 2     |
      | 100      | 4     |
      | 399      | 4     |
      | 400      | 8     |

  Plan du Scénario: La carte annonce le prochain doublement
    Alors l'amélioration gratuite suivante de <effectif> Paysans arrive à <palier>

    Exemples:
      | effectif | palier |
      | 0        | 25     |
      | 25       | 100    |
      | 100      | 400    |

  Scénario: Passé 400 recrues, plus aucun doublement n'est annoncé
    Alors les améliorations gratuites de 400 Paysans sont toutes acquises

  Plan du Scénario: Une troupe plus chère s'entraîne plus cher
    Alors la première amélioration du <troupe> coûte <prix> or

    Exemples:
      | troupe    | prix       |
      | Paysan    | 1 500      |
      | Soldat    | 15 000     |
      | Chevalier | 150 000    |
      | Champion  | 1 500 000  |
      | Paladin   | 15 000 000 |

  Scénario: Une seule amélioration par troupe, douze niveaux, trois rangs
    Alors l'amélioration du Paysan monte jusqu'au niveau 12
    Et l'amélioration du Paysan change son rôle aux niveaux 4, 8 et 12

  Plan du Scénario: Chaque niveau coûte plus du double du précédent
    Étant donné l'amélioration du Paysan au niveau <niveau>
    Alors l'amélioration suivante coûte <prix> or

    Exemples:
      | niveau | prix      |
      | 0      | 1 500     |
      | 1      | 3 150     |
      | 2      | 6 615     |
      | 3      | 13 891    |
      | 7      | 270 163   |
      | 11     | 5 254 162 |

  Plan du Scénario: Chaque niveau renforce la troupe, et les niveaux 4, 8 et 12 davantage
    Étant donné l'amélioration du Paysan au niveau <niveau>
    Alors l'amélioration porte la force affichée de la troupe à "<force>"

    Exemples:
      | niveau | force |
      | 0      | ×1    |
      | 1      | ×1,22 |
      | 3      | ×1,82 |
      | 4      | ×2,72 |
      | 8      | ×7,42 |
      | 12     | ×20   |

  Scénario: Tout cumulé, une troupe frappe environ 160 fois plus fort
    Alors l'amélioration au maximum d'une troupe de 400 Paysans affiche "×161"

  Scénario: Améliorer une troupe dépense l'or
    Étant donné l'amélioration du Paysan au niveau 0
    Et j'ai 2 000 or
    Quand l'amélioration est achetée
    Alors l'amélioration est au niveau 1
    Et il me reste 500 or

  Scénario: Une amélioration trop chère est refusée
    Étant donné l'amélioration du Paysan au niveau 0
    Et j'ai 1 499 or
    Quand l'amélioration est achetée
    Alors l'amélioration est au niveau 0
    Et il me reste 1 499 or

  Scénario: Une amélioration au maximum ne prend plus d'or
    Étant donné l'amélioration du Paysan au niveau 12
    Et j'ai 900 000 000 or
    Quand l'amélioration est achetée
    Alors l'amélioration est au niveau 12
    Et il me reste 900 000 000 or

  Plan du Scénario: Le Max achète d'un coup tous les niveaux que l'or permet
    Étant donné l'amélioration du Paysan au niveau <départ>
    Et j'ai <or> or
    Quand l'amélioration est achetée au Max
    Alors l'amélioration est au niveau <arrivée>
    Et il me reste <reste> or

    Exemples:
      | départ | or         | arrivée | reste      |
      | 0      | 20 000 000 | 12      | 9 970 693  |
      | 0      | 5 000      | 2       | 350        |
      | 0      | 1 499      | 0       | 1 499      |
      | 12     | 20 000 000 | 12      | 20 000 000 |

  Plan du Scénario: Le Max aiguise la Frappe autant que l'or le permet
    Étant donné la Frappe au niveau <départ>
    Et j'ai <or> or
    Quand la Frappe est aiguisée au Max
    Alors la Frappe inflige <dégâts> dégâts par clic
    Et il me reste <reste> or

    Exemples:
      | départ | or     | dégâts | reste  |
      | 0      | 1 000  | 22     | 639    |
      | 0      | 20 000 | 60     | 7 811  |
      | 0      | 24     | 8      | 24     |
      | 6      | 20 000 | 60     | 20 000 |

  Plan du Scénario: Une ancienne partie garde la force qu'elle a payée
    Étant donné une amélioration d'avant : Entraînement <entraînement>, Équipement <équipement>, Doctrine <doctrine>
    Alors l'amélioration est convertie au niveau <niveau>

    Exemples:
      | entraînement | équipement | doctrine | niveau |
      | 0            | 0          | 0        | 0      |
      | 2            | 0          | 0        | 3      |
      | 3            | 2          | 1        | 7      |
      | 1            | 0          | 2        | 8      |
      | 5            | 5          | 3        | 12     |

  Scénario: La Doctrine déjà payée tient jusqu'à la prochaine Croisade
    Étant donné une amélioration d'avant : Entraînement 5, Équipement 5, Doctrine 3
    Alors l'amélioration garde un rôle au moins 3,375 fois plus fort

  Plan du Scénario: Aiguiser la Frappe la renforce, à un prix qui grimpe
    Étant donné la Frappe au niveau <niveau>
    Alors la Frappe inflige <dégâts> dégâts par clic
    Et la Frappe suivante coûte <prix> or

    Exemples:
      | niveau | dégâts | prix  |
      | 0      | 8      | 25    |
      | 1      | 11     | 80    |
      | 2      | 16     | 256   |
      | 3      | 22     | 819   |
      | 4      | 31     | 2 621 |
      | 5      | 43     | 8 388 |

  Scénario: Au sixième niveau, la Frappe est au bout
    Étant donné la Frappe au niveau 6
    Et j'ai 900 000 000 or
    Quand la Frappe est aiguisée
    Alors la Frappe inflige 60 dégâts par clic
    Et la Frappe n'a plus de prix
    Et il me reste 900 000 000 or

  Scénario: Aiguiser la Frappe dépense l'or
    Étant donné la Frappe au niveau 0
    Et j'ai 30 or
    Quand la Frappe est aiguisée
    Alors la Frappe inflige 11 dégâts par clic
    Et il me reste 5 or

  Scénario: Sans assez d'or, la Frappe reste comme elle est
    Étant donné la Frappe au niveau 0
    Et j'ai 24 or
    Quand la Frappe est aiguisée
    Alors la Frappe inflige 8 dégâts par clic
    Et il me reste 24 or

  Scénario: La Frappe profite des mêmes multiplicateurs que l'armée
    Alors la Frappe au niveau 2 inflige 31 dégâts quand l'armée frappe deux fois plus fort

  @navigateur
  Scénario: Entraîner une troupe depuis Améliorer les troupes
    Étant donné l'amélioration à l'écran part de 1 500 or et d'aucune recrue
    Et le jeu est ouvert
    Quand j'ouvre l'écran "Améliorer"
    Alors l'écran affiche "remis à zéro par la Croisade"
    Et l'écran affiche "Gardée à la Croisade et à la Légende"
    Et l'amélioration du Paysan annonce "dans 4 : Marée montante"
    Quand l'amélioration du Paysan est cliquée
    Alors l'amélioration du Paysan annonce "dans 3 : Marée montante"
    Et l'amélioration du Paysan porte sa force à "×1,22"
    Et l'écran affiche "🪙 0 disponible"

  @navigateur
  Scénario: Au quatrième niveau, le rôle évolue sous les yeux du joueur
    Étant donné l'amélioration du Paysan à l'écran part du niveau 3 avec assez d'or
    Et le jeu est ouvert
    Quand j'ouvre l'écran "Améliorer"
    Et l'amélioration du Paysan est cliquée
    Alors l'amélioration du rôle s'affiche en grand : "Marée montante"
    Et l'amélioration du Paysan annonce "dans 4 : Déferlante"

  @navigateur
  Scénario: Aiguiser la Frappe jusqu'à « Affûtée à fond »
    Étant donné l'amélioration à l'écran part de 20 000 or et d'aucune recrue
    Et le jeu est ouvert
    Quand j'ouvre l'écran "Améliorer"
    Et la Frappe est aiguisée 6 fois à l'écran
    Alors l'écran affiche "Affûtée à fond"
    Et l'écran affiche "60 dégâts par clic · niveau 6/6"
    Et l'écran affiche "🪙 7 811 disponible"

  @navigateur
  Scénario: Le Max entraîne une troupe de plusieurs niveaux d'un seul geste
    Étant donné l'amélioration à l'écran part de 5 000 or et d'aucune recrue
    Et le jeu est ouvert
    Quand j'ouvre l'écran "Améliorer"
    Alors l'amélioration Max du Paysan propose "+2 niveaux" pour "4 650" or
    Quand l'amélioration Max du Paysan est cliquée
    Alors l'amélioration du Paysan annonce "dans 2 : Marée montante"
    Et l'écran affiche "🪙 350 disponible"
    Et l'amélioration Max du Paysan est grisée

  @navigateur
  Scénario: Le Max jusqu'au bout ne joue que la dernière évolution
    Étant donné l'amélioration du Paysan à l'écran part du niveau 0 avec assez d'or
    Et le jeu est ouvert
    Quand j'ouvre l'écran "Améliorer"
    Et l'amélioration Max du Paysan est cliquée
    Alors l'amélioration du rôle s'affiche en grand : "Raz-de-marée"
    Et l'amélioration Max du Paysan n'est plus proposée
