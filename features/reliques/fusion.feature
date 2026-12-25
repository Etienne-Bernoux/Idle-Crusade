# language: fr
Fonctionnalité: Fusionner trois reliques identiques
  Trois exemplaires de la même relique et de la même rareté n'en font plus qu'un,
  d'une rareté supérieure.

  Plan du Scénario: Trois exemplaires donnent la rareté suivante
    Étant donné un inventaire de reliques :
      | relique   | rareté   | niveau | nombre |
      | Oriflamme | <départ> | 0      | 3      |
    Quand la fusion réunit les "Oriflamme" de rareté <départ>
    Alors l'inventaire contient :
      | relique   | rareté    | niveau | nombre |
      | Oriflamme | <arrivée> | 0      | 1      |

    Exemples:
      | départ  | arrivée    |
      | Commun  | Rare       |
      | Rare    | Légendaire |

  Plan du Scénario: Ce qui ne fusionne pas
    Étant donné un inventaire de reliques :
      | relique     | rareté     | niveau | nombre     |
      | <première>  | <rareté 1> | 0      | <nombre 1> |
      | <seconde>   | <rareté 2> | 0      | <nombre 2> |
    Alors aucune fusion n'est proposée

    Exemples:
      | cas                     | première  | rareté 1   | nombre 1 | seconde      | rareté 2 | nombre 2 |
      | deux ne suffisent pas   | Oriflamme | Commun     | 2        | Hache Brisée | Commun   | 1        |
      | deux raretés mélangées  | Oriflamme | Commun     | 2        | Oriflamme    | Rare     | 1        |
      | rien après légendaire   | Oriflamme | Légendaire | 3        | Hache Brisée | Commun   | 1        |

  Scénario: La fusion prend les moins forgées et garde leur meilleur niveau
    Étant donné un inventaire de reliques :
      | relique   | rareté | niveau | nombre |
      | Oriflamme | Commun | 4      | 1      |
      | Oriflamme | Commun | 2      | 1      |
      | Oriflamme | Commun | 0      | 2      |
    Quand la fusion réunit les "Oriflamme" de rareté Commun
    Alors l'inventaire contient :
      | relique   | rareté | niveau | nombre |
      | Oriflamme | Rare   | 2      | 1      |
      | Oriflamme | Commun | 4      | 1      |
