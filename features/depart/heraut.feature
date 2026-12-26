# language: fr
Fonctionnalité: Le héraut dit quand repartir
  Quand l'ennemi demande trop de temps, un héraut apparaît sur le bouton
  Croisade, ou Légende, mais seulement si repartir apporte quelque chose.

  Plan du Scénario: Le héraut sonne quand l'ennemi demande plus de cinq minutes
    Alors le héraut "<réaction>" devant un ennemi à <points> points de vie, face à 100 dégâts toutes les 0,8 seconde

    Exemples:
      | points | réaction |
      | 37500  | se tait  |
      | 37600  | sonne    |

  Plan du Scénario: Une fois sorti, le héraut ne rentre que sous deux minutes et demie
    Alors le héraut déjà sorti "<réaction>" quand l'ennemi demande encore <secondes> secondes

    Exemples:
      | secondes | réaction |
      | 151      | sonne    |
      | 150      | se tait  |

  Scénario: Sans armée, le héraut se tait
    Alors le héraut "se tait" devant un ennemi à 1000000 points de vie quand on n'a pas d'armée

  Scénario: Le héraut juge l'armée sans ses compétences en cours
    Alors le héraut juge une armée à 100 dégâts sous "Cri de Guerre" et sonne devant un ennemi à 40000 points de vie

  Scénario: Le héraut se tait si la Croisade n'achète rien de nouveau
    Étant donné un héraut face à une armée calée depuis 600 secondes
    Quand le héraut ne voit aucun achat à portée ni aucun point de Légende en attente
    Alors le héraut reste muet

  Scénario: Le héraut annonce la Croisade avant la Légende
    Étant donné un héraut face à une armée calée depuis 600 secondes
    Quand le héraut voit un achat à portée et 10 points de Légende en attente
    Alors le héraut désigne "la Croisade"

  Scénario: Le héraut annonce la Légende quand la Croisade ne sert plus
    Étant donné un héraut face à une armée calée depuis 600 secondes
    Quand le héraut ne voit aucun achat à portée mais 10 points de Légende en attente
    Alors le héraut désigne "la Légende"

  Scénario: Tant que la Gloire en réserve peut acheter, le héraut n'annonce pas la Légende
    Étant donné un héraut face à une armée calée depuis 600 secondes
    Quand le héraut voit que la Gloire en réserve peut déjà acheter, avec 10 points de Légende en attente
    Alors le héraut reste muet

  @navigateur
  Scénario: Le héraut apparaît quand l'armée cale
    Étant donné le départ d'une partie calée en zone 12, où la Croisade rapporte de quoi acheter
    Et le jeu est ouvert
    Alors le héraut du départ désigne le bouton "Croisade" avec "Le héraut sonne : il est temps de partir en Croisade"
    Quand j'ouvre l'écran "Croisade"
    Alors l'écran affiche "Maintenant à ta portée"

  @navigateur
  Scénario: En arrivant, le héraut crie ce qu'il faut faire
    Étant donné le départ d'une partie calée en zone 12, où la Croisade rapporte de quoi acheter
    Et le jeu est ouvert
    Alors le héraut du départ crie "Pars en Croisade !"
