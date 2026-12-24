# language: fr
Fonctionnalité: Le voyage n'a pas de fin
  Après la cinquième zone, les mêmes lieux reviennent un cran plus profond, avec
  un chiffre romain et des ennemis bien plus forts.

  Plan du Scénario: Les zones reviennent avec un chiffre qui monte
    Alors en profondeur, la zone <numéro> s'appelle "<nom>"

    Exemples:
      | numéro | nom              |
      | 5      | Enfer            |
      | 6      | Forêt Sombre II  |
      | 10     | Enfer II         |
      | 11     | Forêt Sombre III |
      | 16     | Forêt Sombre IV  |
      | 96     | Forêt Sombre XX  |
      | 101    | Forêt Sombre 21  |

  Plan du Scénario: Chaque tour multiplie la vie et l'or par 3 125
    Alors en profondeur, le boss de la zone <numéro> a <vie> points de vie et lâche <or> or

    Exemples:
      | numéro | vie           | or            |
      | 1      | 700           | 1 000         |
      | 6      | 2 187 500     | 3 125 000     |
      | 11     | 6 835 937 500 | 9 765 625 000 |

  Scénario: Seules la vie et la paie changent d'un tour à l'autre
    Alors en profondeur, la zone 8 garde les vagues, l'armure et les habitants de la zone 3
