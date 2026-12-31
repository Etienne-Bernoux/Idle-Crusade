# language: fr
Fonctionnalité: Le Dragon de Légende
  Cent points de Légende débloquent, une fois pour toutes, une sixième troupe :
  une seule bête, nourrie d'or à la Caserne, qui grandit et enflamme l'ennemi.
  La Croisade la remet à zéro, le déblocage reste.

  Scénario: La Légende débloque le Dragon pour 100 points
    Alors la Légende avec 130 points débloque le Dragon et en garde 30

  Scénario: La Légende refuse le Dragon à 99 points
    Alors la Légende avec 99 points refuse le Dragon

  Plan du Scénario: La Légende fait grandir le Dragon avec son niveau
    Alors la Légende donne au Dragon de niveau <niveau> la forme "<forme>"

    Exemples:
      | niveau | forme        |
      | 1      | Dragonnet    |
      | 9      | Dragonnet    |
      | 10     | Drake        |
      | 24     | Drake        |
      | 25     | Grand dragon |

  Scénario: La Légende fait cracher le Dragon toutes les dix frappes, et l'ennemi brûle
    Alors la Légende fait cracher le Dragon à la frappe 10, puis brûler l'ennemi 5 temps

  @navigateur
  Scénario: La Légende me donne un Dragon que je nourris et qui vole au combat
    Étant donné une Légende à 130 points, avec 5 000 000 or en caisse
    Et le jeu est ouvert
    Quand la Légende me débloque le Dragon
    Et la Légende me fait nourrir le Dragon
    Alors la Légende me montre un Dragon de niveau 1 au combat
