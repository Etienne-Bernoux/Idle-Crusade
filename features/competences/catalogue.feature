# language: fr
Fonctionnalité: Les cinq compétences et leur rythme
  Les compétences sont les boutons du bas de l'écran. Chacune dit ce qu'elle
  fait, dure un moment, puis se recharge avant de pouvoir resservir.

  Plan du Scénario: Chaque compétence a son effet annoncé, sa durée et sa recharge
    Alors la compétence "<compétence>" annonce "<annonce>"
    Et la compétence "<compétence>" dure <durée> secondes et se recharge en <recharge> secondes

    Exemples:
      | compétence     | annonce                | durée | recharge |
      | Cri de Guerre  | ×2 dégâts              | 10    | 25       |
      | Potion de Rage | +40 points de critique | 8     | 40       |
      | Percée         | Ignore l'armure        | 12    | 50       |
      | Ferveur        | ×3 or                  | 15    | 60       |

  Scénario: Le Châtiment est un coup unique, à recharger longtemps
    Alors la compétence "Châtiment" annonce "L'équivalent de 15 coups d'armée, instantanément"
    Et la compétence "Châtiment" dure 0,8 secondes et se recharge en 75 secondes

  Plan du Scénario: Les compétences s'ouvrent au fil des zones
    Alors la compétence "<compétence>" n'est pas proposée quand la zone <avant> est la plus loin ouverte
    Et la compétence "<compétence>" est proposée quand la zone <ouverture> est la plus loin ouverte

    Exemples:
      | compétence     | avant | ouverture |
      | Potion de Rage | 1     | 2         |
      | Percée         | 2     | 3         |
      | Ferveur        | 3     | 4         |

  Scénario: Le Cri de Guerre est là dès le début
    Alors la compétence "Cri de Guerre" est proposée quand la zone 1 est la plus loin ouverte

  Scénario: Le Châtiment reste absent sans Foudre du Ciel, même très loin
    Alors la compétence "Châtiment" n'est pas proposée quand la zone 20 est la plus loin ouverte

  Scénario: Foudre du Ciel débloque le Châtiment dès la première zone
    Étant donné la compétence offerte par "Foudre du Ciel" est acquise
    Alors la compétence "Châtiment" est proposée quand la zone 1 est la plus loin ouverte
