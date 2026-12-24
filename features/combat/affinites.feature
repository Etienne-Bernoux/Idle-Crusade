# language: fr
Fonctionnalité: Chaque troupe a ses proies
  Un ennemi est une Bête, un Mort-vivant, un Démon, une Ombre ou un Construct.
  Une troupe forte contre lui frappe moitié plus fort, une troupe faible perd
  trois dixièmes de ses dégâts, les autres frappent normalement.

  Plan du Scénario: Les forces et faiblesses des cinq troupes
    Alors un coup de 100 des <troupe> porte <bête> contre "Bête"
    Et un coup de 100 des <troupe> porte <mort-vivant> contre "Mort-vivant"
    Et un coup de 100 des <troupe> porte <démon> contre "Démon"
    Et un coup de 100 des <troupe> porte <ombre> contre "Ombre"
    Et un coup de 100 des <troupe> porte <construct> contre "Construct"

    Exemples:
      | troupe     | bête | mort-vivant | démon | ombre | construct |
      | paysans    | 150  | 100         | 100   | 100   | 70        |
      | soldats    | 100  | 150         | 100   | 70    | 100       |
      | chevaliers | 70   | 100         | 150   | 100   | 150       |
      | champions  | 100  | 100         | 150   | 150   | 100       |
      | paladins   | 100  | 150         | 150   | 100   | 100       |

  Scénario: Dans une armée mêlée, chaque troupe garde sa propre affinité
    Alors au combat, 100 dégâts de paysans et 100 de soldats font 250 contre "Mort-vivant"

  @navigateur
  Scénario: La Caserne signale les troupes fortes et faibles face à l'ennemi
    Étant donné au combat, la zone 1 avec les Chevaliers débloqués
    Et le jeu est ouvert
    Alors au combat, la Caserne marque les "Paysan" de "+50%"
    Et au combat, la Caserne marque les "Chevalier" de "−30%"
