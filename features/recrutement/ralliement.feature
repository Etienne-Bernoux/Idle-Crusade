# language: fr
Fonctionnalité: Les troupes que l'Héritage rallie en route
  La Voie de l'Héritage n'offre plus une armée toute faite. La Croisade commence
  avec dix paysans, puis des troupes gratuites arrivent quand un boss tombe.

  Plan du Scénario: Chaque nœud de l'Héritage a son moment
    Étant donné la troupe héritée des nœuds "<nœuds>"
    Quand la troupe avance sans rien acheter jusqu'à la zone <zone>
    Alors la troupe compte <paysans> paysans, <soldats> soldats et <chevaliers> chevaliers

    Exemples:
      | nœuds                                                         | zone | paysans | soldats | chevaliers |
      | Départ Armé                                                   | 1    | 10      | 0       | 0          |
      | Départ Armé, Garnison                                         | 1    | 10      | 0       | 0          |
      | Départ Armé, Garnison                                         | 2    | 10      | 20      | 0          |
      | Départ Armé, Garnison, Chevaliers Vassaux                     | 3    | 10      | 20      | 0          |
      | Départ Armé, Garnison, Chevaliers Vassaux                     | 4    | 10      | 20      | 20         |
      | Départ Armé, Garnison, Chevaliers Vassaux                     | 9    | 10      | 20      | 20         |
      | Départ Armé, Garnison, Chevaliers Vassaux, Armée de Légende   | 1    | 10      | 0       | 0          |
      | Départ Armé, Garnison, Chevaliers Vassaux, Armée de Légende   | 2    | 40      | 20      | 0          |
      | Départ Armé, Garnison, Chevaliers Vassaux, Armée de Légende   | 9    | 250     | 20      | 20         |

  Scénario: En Avant-garde, les soldats et les chevaliers attendent déjà
    Étant donné la troupe héritée des nœuds "Départ Armé, Garnison, Chevaliers Vassaux, Armée de Légende"
    Quand la troupe part en Avant-garde de la zone 6
    Alors la troupe compte 10 paysans, 20 soldats et 20 chevaliers

  @navigateur
  Scénario: Le premier boss vaincu fait arriver les soldats et les paysans libérés
    Étant donné la troupe héritée devant le premier boss presque vaincu, avec 40 paysans
    Et le jeu est ouvert
    Alors l'écran affiche "20 soldats te rejoignent !"
    Et l'écran affiche "30 paysans libérés te rejoignent !"
    Et la troupe Soldat compte 20 recrues à l'écran
    Et la troupe Paysan compte 70 recrues à l'écran
    Et la troupe Soldat défile 2 fois sur le champ de bataille
