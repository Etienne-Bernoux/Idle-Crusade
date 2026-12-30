# language: fr
Fonctionnalité: Reprendre une partie d'une ancienne version du jeu
  Quand l'Arbre de Gloire change de forme, la Gloire dépensée dans l'ancien est
  rendue : à chacun de la replacer où il veut.

  Scénario: La Gloire mise dans l'ancienne Forge est rendue
    Étant donné une sauvegarde de l'époque de la Forge avec :
      | Fureur     | 2 |
      | Discipline | 1 |
    Alors la partie rouverte a 37 Gloire à dépenser

  Scénario: Un Champion obtenu à l'ancienne Forge reste acquis
    Étant donné une sauvegarde de l'époque de la Forge avec :
      | Fureur   | 2 |
      | Champion | 1 |
    Alors la partie rouverte a 25 Gloire à dépenser
    Et la partie rouverte possède "Cierge de Croisade" et "Adoubement du Champion"

  Scénario: La Gloire mise dans l'Arbre en colonnes est rendue
    Étant donné une sauvegarde de l'époque de l'Arbre en colonnes avec les 3 premiers nœuds de Guerre
    Alors la partie rouverte a 42 Gloire à dépenser

  Scénario: Un Champion obtenu dans l'Arbre en colonnes reste acquis
    Étant donné une sauvegarde de l'époque de l'Arbre en colonnes avec les 6 premiers nœuds de Guerre
    Alors la partie rouverte a 232 Gloire à dépenser
    Et la partie rouverte possède "Cierge de Croisade" et "Adoubement du Champion"

  Scénario: La clé de voûte d'une branche, payée 300 Gloire, est rendue à son prix
    Étant donné une sauvegarde de l'époque de la Couronne qui possède "Clé de voûte de Guerre"
    Alors la partie rouverte a 300 Gloire à dépenser

  Scénario: L'apex d'une branche, payé 480 Gloire, est rendu à son prix
    Étant donné une sauvegarde de l'époque de la Couronne qui possède "Croisade Sanglante"
    Alors la partie rouverte a 480 Gloire à dépenser

  Scénario: La Couronne de Croisade, payée 750 Gloire, est rendue à son prix
    Étant donné une sauvegarde de l'époque de la Couronne qui possède "Couronne de Croisade"
    Alors la partie rouverte a 750 Gloire à dépenser

  Scénario: Les nœuds de la Voie du Cor, disparue, sont rendus à leur prix
    Étant donné une sauvegarde de l'époque de la Couronne avec la Voie du Cor entière
    Alors la partie rouverte a 430 Gloire à dépenser

  Plan du Scénario: Un nœud retiré de l'Arbre est rendu à son prix, le reste est gardé
    Étant donné une sauvegarde de l'époque des deux voies qui possède le chemin de "<nœud retiré>"
    Alors la partie rouverte a 190 Gloire à dépenser
    Et la partie rouverte garde les <gardés> autres nœuds du chemin

    Exemples:
      | nœud retiré   | gardés |
      | Fureur Ultime | 6      |
      | Or du Sang    | 6      |
      | Fonte Sacrée  | 6      |
      | Héritage      | 6      |

  Scénario: Le remboursement n'est versé qu'une fois
    Étant donné une sauvegarde de l'époque de la Forge avec :
      | Fureur | 2 |
    Quand la partie est rouverte, sauvegardée puis rouverte encore
    Alors la partie rouverte a 25 Gloire à dépenser

  Scénario: Une sauvegarde d'avant le Grand Coffre reprend telle quelle
    Étant donné une partie qui possède les nœuds "Cierge de Croisade, Intendant de l'Ost"
    Quand la partie est sauvegardée puis rouverte
    Alors la partie rouverte tient 30 reliques au sac
    Et la partie rouverte possède "Cierge de Croisade" et "Intendant de l'Ost"
