# language: fr
Fonctionnalité: Forger une relique
  L'or achète des niveaux de forge pour une relique équipée. Cinq niveaux font un
  palier, et chaque tranche de cinq zones battues ouvre le palier suivant.

  Contexte:
    Étant donné mon record est la zone 5

  Scénario: Payer pour un niveau de plus
    Étant donné la relique "Hache Brisée" en version commune
    Et j'ai 2 500 or
    Quand la forge frappe la relique
    Alors la relique est à +1
    Et la relique affiche "+6,9 % dégâts"
    Et il me reste 500 or

  Scénario: Sans assez d'or, rien ne se passe
    Étant donné la relique "Hache Brisée" en version commune
    Et j'ai 1 999 or
    Quand la forge frappe la relique
    Alors la relique est à +0
    Et il me reste 1 999 or

  Plan du Scénario: Le Max forge d'un geste tout ce que l'or et le palier permettent
    Étant donné la relique "Hache Brisée" en version commune
    Et j'ai <or> or
    Quand la forge frappe la relique au maximum
    Alors la relique est à +<niveau>
    Et il me reste <reste> or

    Exemples:
      | or        | niveau | reste   |
      | 1 999     | 0      | 1 999   |
      | 10 000    | 2      | 2 000   |
      | 1 000 000 | 5      | 758 000 |

  Plan du Scénario: Une relique plus rare coûte plus cher à forger
    Étant donné la relique "Oriflamme" en version <rareté>
    Alors la forge demande <prix> or

    Exemples:
      | rareté     | prix   |
      | commune    | 2 000  |
      | rare       | 12 000 |
      | légendaire | 80 000 |

  Plan du Scénario: Le prix triple à chaque niveau, puis bondit au palier suivant
    Étant donné mon record est la zone 6
    Et la relique "Oriflamme" en version commune
    Et la relique est déjà forgée à +<niveau>
    Alors la forge demande <prix> or

    Exemples:
      | niveau | prix       |
      | 1      | 6 000      |
      | 2      | 18 000     |
      | 3      | 54 000     |
      | 4      | 162 000    |
      | 5      | 6 250 000  |
      | 6      | 18 750 000 |

  Plan du Scénario: Chaque niveau renforce le bonus, et finir un palier encore plus
    Étant donné la relique "Oriflamme" en version légendaire
    Et la relique est déjà forgée à +<niveau>
    Alors la relique affiche "<bonus>"

    Exemples:
      | niveau | bonus    |
      | 0      | +60 % or  |
      | 1      | +69 % or  |
      | 4      | +96 % or  |
      | 5      | +105 % or |
      | 10     | +183 % or |

  Plan du Scénario: Le niveau maximum dépend de la zone la plus lointaine battue
    Étant donné mon record est la zone <record>
    Alors la forge monte jusqu'à +<maximum>
    Et la forge annonce que battre la zone <zone> ouvrira le palier <palier>

    Exemples:
      | record | maximum | zone | palier |
      | 0      | 5       | 6    | 2      |
      | 5      | 5       | 6    | 2      |
      | 6      | 10      | 11   | 3      |
      | 10     | 10      | 11   | 3      |
      | 11     | 15      | 16   | 4      |

  Scénario: Au maximum du moment, la forge refuse l'or
    Étant donné la relique "Oriflamme" en version commune
    Et la relique est déjà forgée à +5
    Et j'ai 900 000 000 or
    Quand la forge frappe la relique
    Alors la relique est à +5
    Et il me reste 900 000 000 or

  Plan du Scénario: Les enclumes montrent où en est le palier
    Étant donné mon record est la zone <record>
    Et la relique "Oriflamme" en version commune
    Et la relique est déjà forgée à +<niveau>
    Alors la forge affiche "Palier <palier>" et <enclumes> enclumes allumées sur 5

    Exemples:
      | record | niveau | palier | enclumes |
      | 5      | 0      | 1      | 0        |
      | 5      | 3      | 1      | 3        |
      | 5      | 5      | 1      | 5        |
      | 6      | 5      | 2      | 0        |
      | 6      | 7      | 2      | 2        |

  @navigateur
  Scénario: Forger depuis le panneau des reliques
    Étant donné la relique "Lame Rouillée" commune à +4 est équipée
    Et j'ai 5 000 000 or
    Et le jeu est ouvert
    Quand la relique équipée reçoit un coup de marteau
    Alors la relique équipée porte le niveau "+5"
    Et l'écran affiche "Au maximum pour l'instant"
    Et l'écran affiche "Palier 2 : bats la zone 6, Forêt Sombre II"

  Plan du Scénario: La mythique se forge au même prix que la légendaire
    Étant donné mon record est la zone 6
    Et la relique "Oriflamme" en version <rareté>
    Et la relique est déjà forgée à +5
    Alors la relique affiche "+105 % or"
    Et la forge demande 250 000 000 or

    Exemples:
      | rareté     |
      | légendaire |
      | mythique   |

  @navigateur
  Scénario: Le Max de la forge monte plusieurs niveaux d'un seul geste
    Étant donné la relique "Lame Rouillée" commune à +0 est équipée
    Et j'ai 10 000 or
    Et le jeu est ouvert
    Alors la relique propose au Max "+2 niveaux" pour "8 000" or
    Quand la relique équipée est forgée au Max
    Alors la relique équipée porte le niveau "+2"
    Et la relique ne propose plus rien au Max
