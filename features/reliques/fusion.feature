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

  Scénario: Ranger le sac fusionne les triples sans geste, jusqu'au bout de la cascade
    Étant donné un inventaire de reliques :
      | relique   | rareté | niveau | nombre |
      | Oriflamme | Rare   | 0      | 2      |
      | Oriflamme | Commun | 0      | 2      |
    Quand une relique "Oriflamme" commune arrive dans un sac de 30 places
    Alors l'inventaire contient :
      | relique   | rareté     | niveau | nombre |
      | Oriflamme | Légendaire | 0      | 1      |

  Scénario: Une relique forgée ne fusionne jamais sans geste
    Étant donné un inventaire de reliques :
      | relique   | rareté | niveau | nombre |
      | Oriflamme | Commun | 4      | 1      |
      | Oriflamme | Commun | 2      | 1      |
      | Oriflamme | Commun | 0      | 2      |
    Alors aucune fusion n'est proposée
    Quand une relique "Oriflamme" commune arrive dans un sac de 30 places
    Alors l'inventaire contient :
      | relique   | rareté | niveau | nombre |
      | Oriflamme | Commun | 4      | 1      |
      | Oriflamme | Commun | 2      | 1      |
      | Oriflamme | Rare   | 0      | 1      |

  @navigateur
  Scénario: Une fusion qui donne une légendaire compte pour les succès
    Étant donné la fusion attend trois "Oriflamme" rares à l'inventaire
    Et le jeu est ouvert
    Quand la fusion proposée est lancée à l'écran
    Alors la fusion a porté au compte des succès 4 reliques trouvées et 1 relique légendaire
