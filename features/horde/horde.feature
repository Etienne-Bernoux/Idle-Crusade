# language: fr
Fonctionnalité: La Horde
  Après la première Légende, quand l'armée abat un ennemi d'un seul coup, les vagues qui restent
  dans la zone arrivent ensemble, en un seul combat. Le boss reste seul, après.

  Plan du Scénario: la Horde se forme quand l'armée écrase l'ennemi après la première Légende
    Alors la Horde réunit <reunies> vagues après <legendes> Légende, un coup de <coup> sur 100 PV, à la vague <vague> sur 10

    Exemples:
      | legendes | coup | vague | reunies |
      | 1        | 100  | 2     | 8       |
      | 0        | 100  | 2     | 0       |
      | 1        | 99   | 2     | 0       |
      | 1        | 100  | 8     | 2       |
      | 1        | 100  | 9     | 0       |

  Scénario: la vie et l'or de la Horde sont ceux des vagues réunies
    Alors la Horde de 3 vagues de 60, 75 et 50 PV pour 5, 7 et 4 or a 185 PV et vaut 16 or

  Scénario: chaque vague de la Horde garde sa chance d'être en or
    Alors la Horde de 3 vagues pour 5, 7 et 4 or, dont la deuxième dorée payant 10 fois, vaut 79 or

  Scénario: la Horde survit à un rechargement
    Alors la Horde de 5 vagues se retrouve après sauvegarde
