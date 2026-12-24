# language: fr
Fonctionnalité: L'armée se voit au combat
  Chaque troupe recrutée se range face à l'ennemi. Une figurine de plus à chaque
  chiffre gagné, cinq au plus, et une bannière à 25, 100 et 400 recrues.

  Plan du Scénario: Le nombre de figurines suit la taille de la troupe
    Alors au combat, <recrues> paysans alignent <figurines> figurines

    Exemples:
      | recrues | figurines |
      | 0       | 0         |
      | 1       | 1         |
      | 9       | 1         |
      | 10      | 2         |
      | 100     | 3         |
      | 1000    | 4         |
      | 10000   | 5         |
      | 100000  | 5         |

  Plan du Scénario: Une bannière à chaque palier
    Alors au combat, <recrues> soldats lèvent <bannières> bannières

    Exemples:
      | recrues | bannières |
      | 24      | 0         |
      | 25      | 1         |
      | 99      | 1         |
      | 100     | 2         |
      | 399     | 2         |
      | 400     | 3         |

  Scénario: Seules les troupes recrutées montent au front
    Alors au combat, avec 12 paysans et 3 chevaliers, seuls les paysans puis les chevaliers montent au front
