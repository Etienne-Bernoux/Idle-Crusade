# language: fr
Fonctionnalité: Sacrifier une copie d'une relique légendaire
  Une légendaire équipée peut absorber une copie d'elle-même : un niveau de forge
  gagné sans dépenser d'or.

  Contexte:
    Étant donné mon record est la zone 5
    Et la relique "Lame Rouillée" en version légendaire

  Scénario: Une copie donne un niveau
    Étant donné un inventaire de reliques :
      | relique       | rareté     | niveau | nombre |
      | Lame Rouillée | Légendaire | 0      | 3      |
    Quand la relique reçoit le sacrifice d'une copie
    Alors la relique est à +1
    Et l'inventaire contient :
      | relique       | rareté     | niveau | nombre |
      | Lame Rouillée | Légendaire | 0      | 2      |

  Scénario: La copie la moins forgée part en premier
    Étant donné la relique est déjà forgée à +3
    Et un inventaire de reliques :
      | relique       | rareté     | niveau | nombre |
      | Lame Rouillée | Légendaire | 2      | 1      |
      | Lame Rouillée | Légendaire | 1      | 1      |
    Quand la relique reçoit le sacrifice d'une copie
    Alors la relique est à +4
    Et l'inventaire contient :
      | relique       | rareté     | niveau | nombre |
      | Lame Rouillée | Légendaire | 2      | 1      |

  Plan du Scénario: Ce qui ne peut pas être sacrifié
    Étant donné un inventaire de reliques :
      | relique   | rareté   | niveau   | nombre |
      | <relique> | <rareté> | <niveau> | 1      |
    Alors aucun sacrifice n'est proposé

    Exemples:
      | cas                              | relique       | rareté     | niveau |
      | une copie moins rare             | Lame Rouillée | Rare       | 0      |
      | une autre légendaire             | Hache Brisée  | Légendaire | 0      |
      | une copie plus forgée que portée | Lame Rouillée | Légendaire | 1      |

  Scénario: Une relique commune n'absorbe rien
    Étant donné la relique "Lame Rouillée" en version commune
    Et un inventaire de reliques :
      | relique       | rareté | niveau | nombre |
      | Lame Rouillée | Commun | 0      | 2      |
    Alors aucun sacrifice n'est proposé

  Scénario: Au niveau maximum du moment, la copie est épargnée
    Étant donné la relique est déjà forgée à +5
    Et un inventaire de reliques :
      | relique       | rareté     | niveau | nombre |
      | Lame Rouillée | Légendaire | 0      | 1      |
    Quand la relique reçoit le sacrifice d'une copie
    Alors la relique est à +5
    Et l'inventaire contient :
      | relique       | rareté     | niveau | nombre |
      | Lame Rouillée | Légendaire | 0      | 1      |
