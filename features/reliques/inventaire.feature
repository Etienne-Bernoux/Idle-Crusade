# language: fr
Fonctionnalité: Ranger et équiper ses reliques
  Quatre emplacements, une relique dans chacun. Le reste attend dans l'inventaire,
  et ce qui n'y tient plus est fondu en or.

  Scénario: Les reliques identiques tiennent sur une ligne
    Étant donné un inventaire de reliques :
      | relique   | rareté | niveau | nombre |
      | Oriflamme | Commun | 0      | 3      |
      | Oriflamme | Commun | 1      | 1      |
      | Oriflamme | Rare   | 0      | 1      |
    Alors l'inventaire se lit ainsi :
      | ligne        | bonus    | copies |
      | Oriflamme    | +25 % or  | ×1     |
      | Oriflamme +1 | +11 % or  | ×1     |
      | Oriflamme    | +10 % or  | ×3     |

  Scénario: L'inventaire suit l'ordre des emplacements
    Étant donné un inventaire de reliques :
      | relique          | rareté | niveau | nombre |
      | Amulette d'Os    | Commun | 0      | 1      |
      | Oriflamme        | Commun | 0      | 1      |
      | Cotte de Mailles | Commun | 0      | 1      |
      | Lame Rouillée    | Commun | 0      | 1      |
    Alors l'inventaire se lit ainsi :
      | ligne            | bonus      | copies |
      | Lame Rouillée    | +5 % dégâts | ×1     |
      | Cotte de Mailles | +4 % dégâts | ×1     |
      | Oriflamme        | +10 % or    | ×1     |
      | Amulette d'Os    | +7 % or     | ×1     |

  Scénario: Équiper une relique rend la précédente à l'inventaire
    Étant donné la relique "Lame Rouillée" en version commune
    Et un inventaire de reliques :
      | relique      | rareté | niveau | nombre |
      | Hache Brisée | Rare   | 0      | 1      |
    Quand la relique "Hache Brisée" de l'inventaire est équipée
    Alors l'inventaire contient :
      | relique       | rareté | niveau | nombre |
      | Lame Rouillée | Commun | 0      | 1      |
    Et la relique "Hache Brisée" occupe l'emplacement "Arme"

  Scénario: Un inventaire trop plein fond ses doublons les plus faibles
    Étant donné un inventaire de reliques :
      | relique       | rareté     | niveau | nombre |
      | Oriflamme     | Légendaire | 0      | 1      |
      | Oriflamme     | Rare       | 0      | 1      |
      | Oriflamme     | Commun     | 0      | 1      |
      | Amulette d'Os | Commun     | 0      | 1      |
    Quand l'inventaire est ramené à 3 places
    Alors l'inventaire contient :
      | relique       | rareté     | niveau | nombre |
      | Oriflamme     | Légendaire | 0      | 1      |
      | Oriflamme     | Rare       | 0      | 1      |
      | Amulette d'Os | Commun     | 0      | 1      |
    Et la relique fondue rapporte 15 or

  Scénario: Le meilleur exemplaire de chaque relique n'est jamais fondu
    Étant donné un inventaire de reliques :
      | relique       | rareté | niveau | nombre |
      | Oriflamme     | Commun | 0      | 1      |
      | Amulette d'Os | Commun | 0      | 1      |
      | Lame Rouillée | Commun | 0      | 1      |
    Quand l'inventaire est ramené à 1 place
    Alors l'inventaire contient :
      | relique       | rareté | niveau | nombre |
      | Oriflamme     | Commun | 0      | 1      |
      | Amulette d'Os | Commun | 0      | 1      |
      | Lame Rouillée | Commun | 0      | 1      |

  Plan du Scénario: L'or rendu par une relique fondue
    Étant donné la relique "Oriflamme" en version <rareté>
    Et la relique est déjà forgée à +<niveau>
    Alors la relique fondue rapporte <or> or

    Exemples:
      | rareté     | niveau | or  |
      | commune    | 0      | 15  |
      | rare       | 0      | 50  |
      | légendaire | 0      | 200 |
      | légendaire | 1      | 230 |
      | légendaire | 2      | 260 |
      | légendaire | 5      | 350 |

  Plan du Scénario: Une relique du sac se compare à celle portée dans son emplacement
    Alors la relique "<trouvée>" <rareté> face à "<portée>" <rareté portée> se lit "<verdict>"

    Exemples:
      | trouvée       | rareté | portée              | rareté portée | verdict     |
      | Lame Rouillée | rare   | Lame Rouillée       | commune       | mieux       |
      | Lame Rouillée | commune | Lame Rouillée      | rare          | moins bien  |
      | Lame Rouillée | rare   | Lame Rouillée       | rare          | pareil      |
      | Lame Rouillée | rare   | Épée Pourfendeuse   | rare          | autre effet |

  Scénario: Une relique du sac qui trouve son emplacement vide est dite libre
    Alors la relique "Lame Rouillée" commune face à un emplacement vide se lit "emplacement libre"

  @navigateur
  Scénario: Il faut toucher deux fois pour ranger une relique forgée
    Étant donné la relique "Lame Rouillée" rare à +3 est équipée
    Et la relique "Épée Pourfendeuse" rare attend dans le sac
    Et le jeu est ouvert
    Quand la relique du sac "Épée Pourfendeuse" est touchée
    Alors la relique portée à l'écran reste "Lame Rouillée"
    Quand la relique du sac "Épée Pourfendeuse" est touchée
    Alors la relique portée à l'écran devient "Épée Pourfendeuse"
