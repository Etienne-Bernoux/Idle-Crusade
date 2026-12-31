# language: fr
Fonctionnalité: Le Dragon de Légende
  Cent points de Légende débloquent, une fois pour toutes, une sixième troupe :
  une seule bête, qui naît d'un œuf, avale chaque boss vaincu pour grandir (chaque boss
  avalé multiplie les dégâts de toute l'armée au taux du Panthéon) et avale
  les reliques du sac pour gagner des écailles. La Croisade et la Légende rendent
  un œuf, les écailles et le déblocage restent.

  Scénario: La Légende débloque le Dragon pour 100 points
    Alors la Légende avec 130 points débloque le Dragon et en garde 30

  Scénario: La Légende refuse le Dragon à 99 points
    Alors la Légende avec 99 points refuse le Dragon

  Plan du Scénario: La Légende fait éclore puis grandir le Dragon avec les boss avalés
    Alors la Légende montre après <boss> boss avalés la forme "<forme>"

    Exemples:
      | boss | forme        |
      | 0    | Œuf          |
      | 2    | Œuf          |
      | 3    | Dragonnet    |
      | 9    | Dragonnet    |
      | 10   | Drake        |
      | 24   | Drake        |
      | 25   | Grand dragon |
      | 60   | Grand dragon |

  Plan du Scénario: La Légende fissure l'œuf du Dragon avant l'éclosion
    Alors la Légende fissure l'œuf de <traits> crans après <boss> boss avalés

    Exemples:
      | boss | traits |
      | 0    | 0      |
      | 1    | 1      |
      | 2    | 2      |

  Scénario: La Légende arrête la croissance du Dragon à 60 boss avalés
    Alors la Légende avec 60 boss avalés n'en compte pas un de plus

  Scénario: La Légende ne nourrit aucun Dragon avant le déblocage
    Alors la Légende sans Dragon débloqué ne compte aucun boss avalé

  Plan du Scénario: La Légende multiplie les dégâts de l'armée à chaque boss avalé
    Alors la Légende multiplie l'armée par <mult> après <boss> boss avalés "<sacre>" le Sacre

    Exemples:
      | boss | sacre | mult    |
      | 0    | sans  | 1,00    |
      | 1    | sans  | 1,20    |
      | 2    | sans  | 1,44    |
      | 12   | sans  | 8,92    |
      | 2    | avec  | 1,69    |

  Plan du Scénario: La Légende donne au Dragon une part des dégâts de l'armée
    Alors la Légende donne au Dragon <part> % des dégâts de l'armée après <boss> boss avalés avec <ecailles> écailles

    Exemples:
      | boss | ecailles | part |
      | 2    | 0        | 0    |
      | 3    | 0        | 10   |
      | 10   | 0        | 20   |
      | 25   | 0        | 30   |
      | 60   | 0        | 40   |
      | 25   | 30       | 38   |
      | 60   | 300      | 60   |

  Plan du Scénario: La Légende change une relique avalée en écailles
    Alors la Légende fait gagner <ecailles> écailles au Dragon pour une relique "<rarete>"

    Exemples:
      | rarete     | ecailles |
      | commun     | 1        |
      | rare       | 3        |
      | legendaire | 10       |

  Plan du Scénario: La Légende teinte le Dragon à chaque palier d'écailles
    Alors la Légende montre avec <ecailles> écailles le palier <palier>

    Exemples:
      | ecailles | palier |
      | 9        | 0      |
      | 10       | 1      |
      | 30       | 2      |
      | 75       | 3      |
      | 150      | 4      |
      | 300      | 5      |

  Scénario: La Légende protège la mythique, et l'œuf n'avale rien
    Alors la Légende refuse au Dragon une relique mythique
    Et la Légende refuse toute relique à un œuf

  Scénario: La Légende rend sa taille à un Dragon nourri d'or
    Alors la Légende reprend un Dragon d'or de niveau 1 000 en "Grand dragon"

  Scénario: La Légende fait cracher le Dragon toutes les dix frappes, et l'ennemi brûle
    Alors la Légende fait cracher le Dragon à la frappe 10, puis brûler l'ennemi 5 temps

  @navigateur
  Scénario: La Légende me donne un œuf qui éclot au troisième boss avalé
    Étant donné une Légende à 130 points, avec une armée devant un boss
    Et le jeu est ouvert
    Quand la Légende me débloque le Dragon
    Alors la Légende me montre son œuf puis son dragonnet au combat
