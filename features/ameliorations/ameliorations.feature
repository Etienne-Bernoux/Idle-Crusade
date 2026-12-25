# language: fr
Fonctionnalité: Améliorer les troupes
  Une troupe nombreuse gagne en force toute seule, à 25, 100 et 400 recrues.
  L'or achète aussi, troupe par troupe, l'Entraînement, l'Équipement et la
  Doctrine, et aiguise la Frappe du joueur.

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

  Plan du Scénario: Chaque amélioration a son prix et son niveau maximum
    Alors l'amélioration "<amélioration>" du Paysan débute à <prix> or et monte jusqu'au niveau <maximum>

    Exemples:
      | amélioration | prix   | maximum |
      | Entraînement | 1 500  | 5       |
      | Équipement   | 7 500  | 5       |
      | Doctrine     | 24 000 | 3       |

  Plan du Scénario: Une troupe plus chère s'améliore plus cher
    Alors l'amélioration "Entraînement" du <troupe> débute à <prix> or et monte jusqu'au niveau 5

    Exemples:
      | troupe    | prix       |
      | Soldat    | 15 000     |
      | Chevalier | 150 000    |
      | Champion  | 1 500 000  |
      | Paladin   | 15 000 000 |

  Plan du Scénario: Chaque niveau coûte cinq fois le précédent
    Étant donné l'amélioration "Entraînement" du Paysan au niveau <niveau>
    Alors l'amélioration suivante coûte <prix> or

    Exemples:
      | niveau | prix    |
      | 0      | 1 500   |
      | 1      | 7 500   |
      | 2      | 37 500  |
      | 3      | 187 500 |
      | 4      | 937 500 |

  Plan du Scénario: L'Entraînement et l'Équipement multiplient la force de la troupe
    Étant donné l'amélioration "<amélioration>" du Paysan au niveau <niveau>
    Alors l'amélioration porte la force affichée de la troupe à "<force>"

    Exemples:
      | amélioration | niveau | force |
      | Entraînement | 1      | ×1,3  |
      | Entraînement | 5      | ×3,7  |
      | Équipement   | 1      | ×1,4  |
      | Équipement   | 5      | ×5,4  |

  Scénario: Tout cumulé, une troupe frappe environ 160 fois plus fort
    Alors les améliorations au maximum d'une troupe de 400 Paysans affichent "×159"

  Scénario: Acheter une amélioration dépense l'or
    Étant donné l'amélioration "Équipement" du Paysan au niveau 0
    Et j'ai 8 000 or
    Quand l'amélioration est achetée
    Alors l'amélioration est au niveau 1
    Et il me reste 500 or

  Scénario: Une amélioration trop chère est refusée
    Étant donné l'amélioration "Équipement" du Paysan au niveau 0
    Et j'ai 7 499 or
    Quand l'amélioration est achetée
    Alors l'amélioration est au niveau 0
    Et il me reste 7 499 or

  Plan du Scénario: Une amélioration au maximum ne prend plus d'or
    Étant donné l'amélioration "<amélioration>" du Paysan au niveau <maximum>
    Et j'ai 900 000 000 or
    Quand l'amélioration est achetée
    Alors l'amélioration est au niveau <maximum>
    Et il me reste 900 000 000 or

    Exemples:
      | amélioration | maximum |
      | Entraînement | 5       |
      | Équipement   | 5       |
      | Doctrine     | 3       |

  Plan du Scénario: La Doctrine renforce le rôle de la troupe
    Étant donné l'amélioration "Doctrine" du <troupe> au niveau <niveau>
    Alors l'amélioration donne au rôle de <effectif> recrues un apport de <apport>

    Exemples:
      | troupe    | effectif | niveau | apport |
      | Soldat    | 10       | 0      | 2      |
      | Soldat    | 10       | 1      | 3      |
      | Chevalier | 40       | 1      | 60     |
      | Paysan    | 625      | 3      | 84,38  |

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
  Scénario: Acheter un Entraînement depuis Améliorer les troupes
    Étant donné l'amélioration à l'écran part de 1 500 or et d'aucune recrue
    Et le jeu est ouvert
    Quand j'ouvre l'écran "Améliorer"
    Alors l'écran affiche "remis à zéro par la Croisade"
    Et l'écran affiche "Gardée à la Croisade et à la Légende"
    Quand l'amélioration "Entraînement" du Paysan est cliquée
    Alors l'amélioration "Entraînement" du Paysan affiche "1/5"
    Et l'amélioration du Paysan porte sa force à "×1,3"
    Et l'écran affiche "🪙 0 disponible"

  @navigateur
  Scénario: Aiguiser la Frappe jusqu'à « Affûtée à fond »
    Étant donné l'amélioration à l'écran part de 20 000 or et d'aucune recrue
    Et le jeu est ouvert
    Quand j'ouvre l'écran "Améliorer"
    Et la Frappe est aiguisée 6 fois à l'écran
    Alors l'écran affiche "Affûtée à fond"
    Et l'écran affiche "60 dégâts par clic · niveau 6/6"
    Et l'écran affiche "🪙 7 811 disponible"
