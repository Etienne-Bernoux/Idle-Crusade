# language: fr
Fonctionnalité: Les règles de tour
  À partir de la zone 11, un tour de cinq zones impose sa règle. Sous l'armée
  comptée, seuls quatre cents soldats combattent : les plus forts d'abord, les
  autres attendent au camp.

  Plan du Scénario: L'armée comptée vaut pour le troisième tour seulement
    Alors la règle de la zone <zone> laisse "<places>" au combat

    Exemples:
      | zone | places        |
      | 10   | tout le monde |
      | 11   | 400 soldats   |
      | 15   | 400 soldats   |
      | 16   | tout le monde |

  Scénario: Les plus forts partent au combat d'abord
    Alors la règle de la zone 11, sur "3 paladins, 20 champions, 150 chevaliers, 300 soldats, 1000 paysans", aligne "3 paladins, 20 champions, 150 chevaliers, 227 soldats"

  Scénario: Avec moins de soldats que de places, tout le monde combat
    Alors la règle de la zone 11, sur "20 soldats, 100 paysans", aligne "20 soldats, 100 paysans"

  Scénario: Sous un Serment, la règle dort
    Alors la règle de la zone 11 laisse "tout le monde" au combat sous le "Serment du Pèlerin"

  Scénario: Une recrue qui resterait au camp n'est pas achetée toute seule
    Alors la règle de la zone 11, champ plein avec "200 paladins, 200 champions", n'achète aucun "paysan"

  Scénario: Une recrue qui franchit un palier utile est achetée
    Alors la règle de la zone 11, champ plein avec "390 soldats, 399 paysans", achète toute seule un "paysan"

  @navigateur
  Scénario: La règle s'annonce quand la partie commence en zone 11
    Étant donné la règle d'une partie calée en zone 11 avec "3 paladins, 1000 paysans"
    Et le jeu est ouvert
    Alors l'écran affiche "L'armée comptée : 400 au combat"
    Et la règle reste affichée : "400 au combat"
    Et la règle laisse au combat "3 paladins, 397 paysans"

  @navigateur
  Scénario: La règle s'annonce quand le boss de la zone 10 tombe
    Étant donné la règle d'une partie calée devant le boss de la zone 10
    Et le jeu est ouvert
    Alors l'écran affiche "L'armée comptée : 400 au combat"
    Et la règle reste affichée : "400 au combat"

  @navigateur
  Scénario: La règle s'annonce quand l'Avant-garde part dans son tour
    Étant donné la règle d'une partie prête à repartir, déjà allée en zone 16
    Et le jeu est ouvert
    Quand j'ouvre l'écran "Croisade"
    Et la règle attend après le choix de l'Avant-garde
    Alors l'écran affiche "L'armée comptée : 400 au combat"
    Et la règle reste affichée : "400 au combat"

  @navigateur
  Scénario: Sous un Serment, ni pastille ni camp
    Étant donné la règle d'une partie calée en zone 11 avec "3 paladins, 1000 paysans"
    Et la règle est tue par un serment
    Et le jeu est ouvert
    Alors la règle laisse au combat "3 paladins, 1000 paysans"
    Et la règle n'affiche rien
