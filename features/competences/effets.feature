# language: fr
Fonctionnalité: Ce que les compétences changent au combat
  Tant qu'une compétence agit, elle change les dégâts, l'or, les critiques ou
  l'armure. Lancées ensemble, leurs effets se cumulent. Des reliques et l'Arbre
  de Gloire allongent le Cri ou raccourcissent les recharges.

  Plan du Scénario: Chaque compétence agit sur une seule chose
    Quand la compétence "<compétence>" est en cours
    Alors les compétences en cours donnent dégâts ×<dégâts>, or ×<or>, <critique> points de critique et une armure <armure>

    Exemples:
      | compétence     | dégâts | or | critique | armure  |
      | Cri de Guerre  | 2      | 1  | 0        | comptée |
      | Potion de Rage | 1      | 1  | 40       | comptée |
      | Percée         | 1      | 1  | 0        | ignorée |
      | Ferveur        | 1      | 3  | 0        | comptée |

  Scénario: Les effets de plusieurs compétences se cumulent
    Quand la compétence "Cri de Guerre" est en cours
    Et la compétence "Potion de Rage" est en cours
    Et la compétence "Percée" est en cours
    Et la compétence "Ferveur" est en cours
    Alors les compétences en cours donnent dégâts ×2, or ×3, 40 points de critique et une armure ignorée

  Scénario: Le Cor du Héraut n'allonge que le Cri de Guerre
    Étant donné la compétence "Cri de Guerre" est soutenue par un "Cor du Héraut" commun
    Alors la compétence "Cri de Guerre" dure 11,4 secondes et se recharge en 25 secondes
    Et la compétence "Potion de Rage" dure 8 secondes et se recharge en 40 secondes
    Et la compétence "Ferveur" dure 15 secondes et se recharge en 60 secondes

  Plan du Scénario: Souffle Court raccourcit la recharge de toutes les compétences
    Étant donné la compétence à recharger profite de "Souffle Court"
    Alors la compétence "<compétence>" dure <durée> secondes et se recharge en <recharge> secondes

    Exemples:
      | compétence     | durée | recharge |
      | Cri de Guerre  | 10    | 21,25    |
      | Potion de Rage | 8     | 34       |
      | Percée         | 12    | 42,5     |
      | Ferveur        | 15    | 51       |
      | Châtiment      | 0,8   | 63,75    |
