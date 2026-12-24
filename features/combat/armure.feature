# language: fr
Fonctionnalité: L'armure amortit les coups
  L'armure d'un ennemi retire sa part des dégâts, jamais plus de 80 %. La
  Charge des Chevaliers en perce une partie, la Percée l'annule.

  Plan du Scénario: L'armure retire sa part, 80 % au plus
    Alors un coup de 100 contre <armure> % d'armure porte <dégâts>

    Exemples:
      | armure | dégâts |
      | 0      | 100    |
      | 15     | 85     |
      | 55     | 45     |
      | 80     | 20     |
      | 95     | 20     |

  Plan du Scénario: La perce d'armure ne descend pas sous zéro
    Alors un coup de 100 contre <armure> % d'armure, percée de <perce> points, porte <dégâts>

    Exemples:
      | armure | perce | dégâts |
      | 55     | 10    | 55     |
      | 15     | 40    | 100    |

  Scénario: La Percée ignore toute l'armure
    Alors un coup de 100 qui ignore l'armure de 55 % porte 100

  Scénario: Une armée frappe toujours au moins 1 dégât
    Alors un coup de 2 contre 80 % d'armure porte 1
