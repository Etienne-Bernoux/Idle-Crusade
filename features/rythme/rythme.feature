# language: fr
Fonctionnalité: Frapper en rythme
  Un anneau se referme sur l'ennemi à chaque battement. Frapper au moment où il
  touche la cible porte plus fort et fait monter la cadence, qui réveille peu à
  peu les quatre crans du Tambour de guerre.

  Plan du Scénario: Le clic se juge à sa distance du battement
    Quand le tambour reçoit un clic à <écart> ms du battement
    Alors le rythme juge ce clic "<verdict>"

    Exemples:
      | écart | verdict   |
      | -181  | raté      |
      | -180  | en rythme |
      | -71   | en rythme |
      | -70   | parfait   |
      | 0     | parfait   |
      | 70    | parfait   |
      | 71    | en rythme |
      | 180   | en rythme |
      | 181   | raté      |

  Scénario: Un clic en rythme fait monter la cadence d'un point, un parfait de deux
    Quand le tambour reçoit un clic à 100 ms du battement
    Alors la cadence est de 1 point
    Quand le tambour reçoit un clic à 0 ms du battement
    Alors la cadence est de 3 points

  Plan du Scénario: Les boss battus ouvrent les crans du Tambour, et la cadence monte plus haut
    Étant donné mon record est la zone <record>
    Quand le tambour reçoit 20 clics parfaits de suite
    Alors la cadence est de <points> points
    Et le tambour compte <crans> crans ouverts

    Exemples:
      | record | crans | points |
      | 0      | 1     | 4      |
      | 2      | 1     | 4      |
      | 3      | 2     | 8      |
      | 7      | 2     | 8      |
      | 8      | 3     | 12     |
      | 12     | 3     | 12     |
      | 13     | 4     | 16     |

  Plan du Scénario: Un clic raté fait descendre la cadence sans la vider
    Étant donné une cadence de <avant> points
    Quand le tambour reçoit un clic à 400 ms du battement
    Alors la cadence est de <après> points

    Exemples:
      | avant | après |
      | 16    | 12    |
      | 12    | 9     |
      | 4     | 3     |
      | 0     | 0     |

  Plan du Scénario: Le silence laisse un répit, puis la cadence retombe point par point
    Étant donné une cadence de 8 points
    Quand le tambour bat <battements> fois sans clic
    Alors la cadence est de <points> points

    Exemples:
      | battements | points |
      | 2          | 8      |
      | 3          | 7      |
      | 6          | 4      |
      | 10         | 0      |

  Scénario: Une longue absence ne donne aucune cadence
    Étant donné une cadence de 0 point
    Quand le tambour rattrape 500 battements d'un coup
    Alors la cadence est de 0 point

  Plan du Scénario: Le coup en rythme suit la force de l'armée et la cadence
    Alors le rythme porte un clic "<verdict>" à <dégâts> dégâts, avec 1 000 dégâts d'armée et une cadence de <points> points

    Exemples:
      | verdict   | points | dégâts |
      | raté      | 16     | 8      |
      | en rythme | 0      | 74     |
      | en rythme | 4      | 104    |
      | en rythme | 8      | 144    |
      | en rythme | 12     | 184    |
      | en rythme | 16     | 224    |
      | parfait   | 16     | 280    |

  Plan du Scénario: Marteler vaut moins que tenir le rythme
    Alors le rythme tenu dix secondes dépasse un clic toutes les <intervalle> ms

    Exemples:
      | intervalle |
      | 50         |
      | 100        |
      | 200        |
      | 400        |

  Plan du Scénario: Chaque cran du Tambour a son effet
    Alors le cran du tambour "<cran>" s'ouvre avec le boss de la zone <zone> et annonce "<effet>"

    Exemples:
      | cran              | zone | effet                                  |
      | Le Pas de l'armée | 3    | Ton armée charge un coup de plus       |
      | L'Onde de choc    | 8    | Une onde traverse l'armure             |
      | La Transe         | 13   | +10 % de critique pour toute l'armée   |

  Scénario: À pleine cadence, l'armée charge tous les quatre coups et l'onde part tous les huit
    Étant donné mon record est la zone 13
    Et une cadence de 16 points
    Quand le tambour reçoit 16 clics parfaits de suite
    Alors le tambour a lancé 4 fois "Le Pas de l'armée"
    Et le tambour a lancé 2 fois "L'Onde de choc"

  @navigateur
  Scénario: Tenir le rythme à l'écran remplit l'anneau, le silence le vide
    Étant donné un tambour qui a déjà battu le boss de la zone 3
    Et le jeu est ouvert
    Quand je suis le rythme 8 fois en cliquant
    Alors la cadence affichée est de 8 sur 8
    Quand je lâche le rythme
    Alors la cadence affichée est de 0 sur 8

  @navigateur
  Scénario: La barre d'espace frappe, la garder enfoncée ne tient pas le rythme
    Étant donné un tambour qui a déjà battu le boss de la zone 3
    Et le jeu est ouvert
    Quand je tiens la cadence 4 fois à la barre d'espace
    Alors la cadence affichée est de 8 sur 8
    Quand je lâche le rythme
    Et je garde la barre d'espace enfoncée sans suivre le rythme
    Alors la cadence affichée est de 0 sur 8

  @navigateur
  Scénario: La Caserne montre les crans ouverts et ceux à gagner
    Étant donné un tambour qui a déjà battu le boss de la zone 3
    Et le jeu est ouvert
    Quand j'ouvre l'écran "Améliorer"
    Alors l'écran affiche "Tambour de guerre"
    Et l'écran affiche "Ton armée charge un coup de plus"
    Et l'écran affiche "Bats le boss de la zone 8"
    Et l'écran affiche "Bats le boss de la zone 13"
