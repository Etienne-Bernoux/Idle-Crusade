# language: fr
Fonctionnalité: Ranger et équiper ses reliques
  Quatre emplacements, une relique dans chacun. Le reste attend dans l'inventaire,
  une place par sorte, et une sorte nouvelle de trop fait fondre la plus faible en or.

  Scénario: Une sorte de relique tient sur une ligne, qui montre la plus forgée
    Étant donné un inventaire de reliques :
      | relique   | rareté | niveau | nombre |
      | Oriflamme | Commun | 0      | 3      |
      | Oriflamme | Commun | 1      | 1      |
      | Oriflamme | Rare   | 0      | 1      |
    Alors l'inventaire se lit ainsi :
      | ligne        | bonus    | copies |
      | Oriflamme    | +25 % or  | ×1     |
      | Oriflamme +1 | +11 % or  | ×4     |

  Scénario: Une sorte occupe une seule place, quel que soit son nombre
    Étant donné un inventaire de reliques :
      | relique       | rareté | niveau | nombre |
      | Lame Rouillée | Commun | 0      | 12     |
      | Lame Rouillée | Rare   | 0      | 1      |
    Alors l'inventaire compte 2 sortes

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

  Scénario: Un sac plein fond la sorte la plus faible quand une sorte nouvelle arrive
    Étant donné un inventaire de reliques :
      | relique       | rareté     | niveau | nombre |
      | Oriflamme     | Rare       | 0      | 1      |
      | Amulette d'Os | Commun     | 0      | 2      |
    Quand une relique "Lame Rouillée" légendaire arrive dans un sac de 2 places
    Alors l'inventaire fond "Amulette d'Os" commune pour 30 or
    Et l'inventaire contient :
      | relique       | rareté     | niveau | nombre |
      | Oriflamme     | Rare       | 0      | 1      |
      | Lame Rouillée | Légendaire | 0      | 1      |

  Scénario: La nouvelle venue est fondue si elle est la plus faible
    Étant donné un inventaire de reliques :
      | relique       | rareté | niveau | nombre |
      | Oriflamme     | Rare   | 0      | 1      |
      | Amulette d'Os | Rare   | 0      | 1      |
    Quand une relique "Lame Rouillée" commune arrive dans un sac de 2 places
    Alors l'inventaire fond "Lame Rouillée" commune pour 15 or

  Scénario: Une arrivée qui complète un triple ne coûte aucune place
    Étant donné un inventaire de reliques :
      | relique       | rareté | niveau | nombre |
      | Oriflamme     | Commun | 0      | 2      |
      | Amulette d'Os | Commun | 0      | 1      |
    Quand une relique "Oriflamme" commune arrive dans un sac de 2 places
    Alors l'inventaire ne fond rien
    Et l'inventaire compte 2 sortes

  Scénario: Un sac qui dépasse sa capacité garde tout tant que rien de nouveau n'arrive
    Étant donné un inventaire de reliques :
      | relique       | rareté | niveau | nombre |
      | Oriflamme     | Commun | 0      | 1      |
      | Amulette d'Os | Commun | 0      | 1      |
      | Lame Rouillée | Commun | 0      | 1      |
    Quand l'inventaire est rangé pour 1 place
    Alors l'inventaire ne fond rien
    Et l'inventaire compte 3 sortes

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

  @navigateur
  Scénario: Le sac n'est plus sur l'écran principal
    Étant donné la relique "Lame Rouillée" rare à +3 est équipée
    Et la relique "Lame Rouillée" commune attend dans le sac
    Et le jeu est ouvert
    Alors aucune relique du sac n'est sur l'écran principal
    Quand le sac de reliques est ouvert
    Alors la relique du sac "Lame Rouillée" est proposée face à la relique portée

  @navigateur
  Scénario: Le bouton du sac invite quand une relique y est meilleure que celle portée
    Étant donné la relique "Lame Rouillée" commune à +0 est équipée
    Et la relique "Lame Rouillée" rare attend dans le sac
    Et le jeu est ouvert
    Alors le sac de reliques invite à équiper 1 emplacement
    Quand le sac de reliques est ouvert
    Et la relique du sac "Lame Rouillée" est touchée
    Alors le sac de reliques n'invite pas

  @navigateur
  Scénario: Le bouton du sac n'invite pas pour un doublon moins bon
    Étant donné la relique "Lame Rouillée" rare à +0 est équipée
    Et la relique "Lame Rouillée" commune attend dans le sac
    Et le jeu est ouvert
    Alors le sac de reliques n'invite pas

  @navigateur
  Scénario: Ouvrir le sac ne suffit pas à faire taire l'invitation
    Étant donné la relique "Lame Rouillée" commune à +0 est équipée
    Et la relique "Lame Rouillée" rare attend dans le sac
    Et le jeu est ouvert
    Quand le sac de reliques est ouvert
    Et le sac de reliques est refermé
    Alors le sac de reliques invite à équiper 1 emplacement

  @navigateur
  Scénario: Le bouton du sac invite quand une relique attend un emplacement vide
    Étant donné la relique "Lame Rouillée" commune attend dans le sac
    Et le jeu est ouvert
    Alors le sac de reliques invite à équiper 1 emplacement

  @navigateur
  Scénario: La relique portée se forge toujours depuis l'écran principal
    Étant donné j'ai 1 000 000 or
    Et la relique "Lame Rouillée" commune à +0 est équipée
    Et le jeu est ouvert
    Quand la relique équipée reçoit un coup de marteau
    Alors la relique équipée porte le niveau "+1"

  @navigateur
  Scénario: La relique fondue est nommée avec son or
    Étant donné l'inventaire est plein de 30 sortes devant le prochain boss
    Quand le jeu est ouvert
    Et le butin suivant est joué d'avance
    Alors la relique perdue "Fondue : Hache Brisée Commun (+" s'annonce dans la transition de zone

  @navigateur
  Scénario: Le sac compte ses places en sortes, pas en exemplaires
    Étant donné le sac de reliques garde :
      | relique | rareté |
      | Lame Rouillée | Rare |
      | Lame Rouillée | Commun |
      | Lame Rouillée | Commun |
    Et le jeu est ouvert
    Alors le bouton du sac de reliques compte 2 sortes
    Quand le sac de reliques est ouvert
    Alors le sac de reliques compte "2 / 30 places"

  @navigateur
  Scénario: Les filtres d'emplacement et de rareté se combinent, et ne sont pas retenus
    Étant donné le sac de reliques garde :
      | relique | rareté |
      | Lame Rouillée | Rare |
      | Hache Brisée | Commun |
      | Oriflamme | Rare |
    Et le jeu est ouvert
    Quand le sac de reliques est ouvert
    Et le sac de reliques est filtré sur "Rare"
    Et le sac de reliques est filtré sur "Arme"
    Alors le sac de reliques montre ces seules lignes :
      | Lame Rouillée |
    Quand le sac de reliques est refermé
    Et le sac de reliques est ouvert
    Alors le sac de reliques n'a aucun filtre actif

  @navigateur
  Scénario: Le filtre « Mieux » ne garde que ce qui vaut d'être porté
    Étant donné la relique "Lame Rouillée" commune à +0 est équipée
    Et le sac de reliques garde :
      | relique | rareté |
      | Lame Rouillée | Rare |
      | Épée Pourfendeuse | Rare |
      | Oriflamme | Commun |
    Et le jeu est ouvert
    Quand le sac de reliques est ouvert
    Et le sac de reliques est filtré sur "Mieux"
    Alors le sac de reliques montre ces seules lignes :
      | Lame Rouillée |
      | Oriflamme     |

  @navigateur
  Scénario: Un filtre sans résultat propose de tout voir
    Étant donné la relique "Lame Rouillée" commune attend dans le sac
    Et le jeu est ouvert
    Quand le sac de reliques est ouvert
    Et le sac de reliques est filtré sur "Légendaire"
    Alors le sac de reliques dit qu'aucune relique ne correspond
    Quand le sac de reliques montre tout à nouveau
    Alors le sac de reliques montre ces seules lignes :
      | Lame Rouillée |

  @navigateur
  Scénario: Échanger depuis un sac plein ne fond pas la relique forgée qu'on retire
    Étant donné la relique "Lame Rouillée" commune à +3 est équipée
    Et l'inventaire est plein de 30 sortes sans commune, dont deux "Hache Brisée" rares
    Et le jeu est ouvert
    Quand la relique du sac "Hache Brisée" rare est touchée deux fois
    Alors l'inventaire enregistré garde "Lame Rouillée" commune à +3

  Scénario: Une mythique ne fond jamais, même dans un sac plein
    Étant donné un inventaire de reliques :
      | relique   | rareté   | niveau | nombre |
      | Oriflamme | Mythique | 0      | 1      |
    Quand une relique "Hache Brisée" légendaire arrive dans un sac de 1 place
    Alors l'inventaire fond "Hache Brisée" légendaire pour 200 or
    Et l'inventaire contient :
      | relique   | rareté   | niveau | nombre |
      | Oriflamme | Mythique | 0      | 1      |

  Scénario: À effet égal, la mythique se lit avant la légendaire
    Étant donné un inventaire de reliques :
      | relique   | rareté     | niveau | nombre |
      | Oriflamme | Légendaire | 0      | 1      |
      | Oriflamme | Mythique   | 0      | 1      |
    Alors l'inventaire range la mythique avant la légendaire
