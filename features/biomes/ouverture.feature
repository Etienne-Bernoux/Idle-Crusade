# language: fr
Fonctionnalité: Ouvrir de nouveaux mondes
  Avant de partir en Croisade, on choisit son biome. Les mondes plus durs
  s'ouvrent avec le record de profondeur, et le restent pour toujours.

  Plan du Scénario: Chaque biome s'ouvre à sa zone
    Étant donné mon record est la zone <avant>
    Alors le biome "<biome>" est fermé
    Étant donné mon record est la zone <ouverture>
    Alors le biome "<biome>" est ouvert

    Exemples:
      | biome              | avant | ouverture |
      | Terres Maudites    | 4     | 5         |
      | Royaume des Ombres | 6     | 7         |
      | Abîme Écarlate     | 8     | 9         |
      | Néant              | 10    | 11        |

  Scénario: Les Terres de Croisade sont ouvertes dès le premier jour
    Étant donné mon record est la zone 0
    Alors le biome "Terres de Croisade" est ouvert

  Plan du Scénario: Le jeu annonce le prochain biome à ouvrir
    Étant donné mon record est la zone <record>
    Alors le biome annoncé ensuite est "<biome>" à la zone <zone>

    Exemples:
      | record | biome              | zone |
      | 0      | Terres Maudites    | 5    |
      | 5      | Royaume des Ombres | 7    |
      | 7      | Abîme Écarlate     | 9    |
      | 10     | Néant              | 11   |

  Scénario: Une fois tout ouvert, plus rien n'est annoncé
    Étant donné mon record est la zone 11
    Alors le biome suivant n'existe plus

  Scénario: Un biome encore fermé ramène aux Terres de Croisade
    Étant donné mon record est la zone 4
    Alors le biome retenu pour "Néant" est "Terres de Croisade"
