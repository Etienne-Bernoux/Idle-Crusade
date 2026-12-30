# language: fr
Fonctionnalité: Sacrifier deux copies d'une relique légendaire
  Une légendaire équipée peut absorber deux copies d'elle-même : un niveau de forge
  gagné sans dépenser d'or.

  Contexte:
    Étant donné mon record est la zone 5
    Et la relique "Lame Rouillée" en version légendaire

  Scénario: Deux copies donnent un niveau
    Étant donné un inventaire de reliques :
      | relique       | rareté     | niveau | nombre |
      | Lame Rouillée | Légendaire | 0      | 3      |
    Quand la relique reçoit le sacrifice de deux copies
    Alors la relique est à +1
    Et l'inventaire contient :
      | relique       | rareté     | niveau | nombre |
      | Lame Rouillée | Légendaire | 0      | 1      |

  Scénario: Une seule copie ne suffit pas
    Étant donné un inventaire de reliques :
      | relique       | rareté     | niveau | nombre |
      | Lame Rouillée | Légendaire | 0      | 1      |
    Quand la relique reçoit le sacrifice de deux copies
    Alors la relique est à +0
    Et l'inventaire contient :
      | relique       | rareté     | niveau | nombre |
      | Lame Rouillée | Légendaire | 0      | 1      |

  Scénario: Les copies les moins forgées partent en premier
    Étant donné la relique est déjà forgée à +3
    Et un inventaire de reliques :
      | relique       | rareté     | niveau | nombre |
      | Lame Rouillée | Légendaire | 2      | 1      |
      | Lame Rouillée | Légendaire | 1      | 1      |
      | Lame Rouillée | Légendaire | 0      | 1      |
    Quand la relique reçoit le sacrifice de deux copies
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

  Scénario: Au niveau maximum du moment, les copies sont épargnées
    Étant donné la relique est déjà forgée à +5
    Et un inventaire de reliques :
      | relique       | rareté     | niveau | nombre |
      | Lame Rouillée | Légendaire | 0      | 2      |
    Quand la relique reçoit le sacrifice de deux copies
    Alors la relique est à +5
    Et l'inventaire contient :
      | relique       | rareté     | niveau | nombre |
      | Lame Rouillée | Légendaire | 0      | 2      |

  @navigateur
  Scénario: Le bouton dit le niveau de la copie forgée qu'il va prendre
    Étant donné la relique est déjà forgée à +3
    Et la relique portée a au sac une copie à +2 et une copie neuve
    Et le jeu est ouvert
    Alors le sacrifice de reliques propose "dont une +2"

  Scénario: Une mythique absorbe deux légendaires identiques
    Étant donné la relique "Lame Rouillée" en version mythique
    Et un inventaire de reliques :
      | relique       | rareté     | niveau | nombre |
      | Lame Rouillée | Légendaire | 0      | 2      |
      | Lame Rouillée | Mythique   | 0      | 1      |
    Quand la relique reçoit le sacrifice de deux copies
    Alors la relique est à +1
    Et l'inventaire contient :
      | relique       | rareté   | niveau | nombre |
      | Lame Rouillée | Mythique | 0      | 1      |

  Scénario: Une mythique n'est jamais sacrifiée
    Étant donné un inventaire de reliques :
      | relique       | rareté   | niveau | nombre |
      | Lame Rouillée | Mythique | 0      | 2      |
    Alors aucun sacrifice n'est proposé
