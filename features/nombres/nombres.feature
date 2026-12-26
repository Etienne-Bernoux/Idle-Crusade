# language: fr
Fonctionnalité: Lire les grands nombres
  L'or, les prix et les points de vie vont de quelques unités à des nombres
  immenses. Le jeu les écrit pour qu'ils se lisent d'un coup d'œil.

  Plan du Scénario: Sous le million, les milliers sont séparés par une espace
    Alors le nombre <valeur> s'écrit "<affichage>"

    Exemples:
      | valeur  | affichage |
      | 0       | 0         |
      | 999     | 999       |
      | 1 000   | 1 000     |
      | 1247    | 1 247     |
      | 999 999 | 999 999   |

  Scénario: Sous le million, aucun nombre ne s'affiche avec des décimales
    Alors le nombre 1247,83 s'écrit "1 247"

  Plan du Scénario: À partir du million, le nombre s'abrège
    Alors le nombre <valeur> s'écrit "<affichage>"

    Exemples:
      | valeur                            | affichage |
      | 1 000 000                         | 1,0 M     |
      | 2 300 000                         | 2,3 M     |
      | 99 600 000                        | 99,6 M    |
      | 350 000 000                       | 350 M     |
      | 999 400 000                       | 999 M     |
      | 999 950 000                       | 1,0 Md    |
      | 2 300 000 000                     | 2,3 Md    |
      | 1 000 000 000 000                 | 1,0 T     |
      | 4 200 000 000 000 000             | 4,2 P     |
      | 1 000 000 000 000 000 000         | 1,0 E     |
      | 1 000 000 000 000 000 000 000     | 1,0 Z     |
      | 1 000 000 000 000 000 000 000 000 | 1,0 Y     |

  Plan du Scénario: Au-delà des abréviations, le nombre s'écrit en puissance de dix
    Alors le nombre <valeur> s'écrit "<affichage>"

    Exemples:
      | valeur                                    | affichage |
      | 1 000 000 000 000 000 000 000 000 000     | 1,0 e27   |
      | 1 200 000 000 000 000 000 000 000 000 000 | 1,2 e30   |

  Plan du Scénario: Un petit multiplicateur garde une décimale, un grand aucune
    Alors le multiplicateur <valeur> s'écrit "<affichage>"

    Exemples:
      | valeur | affichage |
      | 1      | ×1        |
      | 1,3    | ×1,3      |
      | 1,69   | ×1,7      |
      | 3      | ×3        |
      | 10     | ×10       |
      | 10,9   | ×10       |
      | 160    | ×160      |
