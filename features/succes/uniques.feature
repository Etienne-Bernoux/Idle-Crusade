# language: fr
Fonctionnalité: Les succès uniques
  Neuf succès ne suivent pas une échelle : ils récompensent une situation
  particulière, obtenue une fois pour toutes.

  Plan du Scénario: Chaque succès unique demande sa situation complète
    Étant donné le succès "<succès>" pas encore obtenu
    Alors le succès annonce "<description>"
    Quand la situation du succès est "<presque>"
    Alors le succès n'est pas obtenu
    Quand la situation du succès est "<atteinte>"
    Alors le succès est obtenu

    Exemples:
      | succès              | description                                                         | presque                         | atteinte                     |
      | Armée complète      | Avoir les quatre tiers de troupe en même temps                      | trois sortes de troupes         | quatre sortes de troupes     |
      | Paré pour la guerre | Avoir les quatre slots de reliques équipés                          | trois reliques équipées         | quatre reliques équipées     |
      | Chef-d'œuvre        | Forger une relique jusqu'au plafond du moment                       | aucune relique au plafond       | une relique au plafond       |
      | Équilibriste        | Avoir au moins 10 niveaux dans chacune des quatre voies du Panthéon | une voie du Panthéon à 9        | les quatre voies à 10        |
      | Monomaniaque        | Avoir 100 niveaux dans une seule voie du Panthéon                   | une voie du Panthéon à 99       | une voie du Panthéon à 100   |
      | Grand Voyageur      | Avoir joué les cinq biomes                                          | quatre biomes joués             | cinq biomes joués            |
      | Les mains vides     | Partir en Croisade depuis le Néant                                  | aucune Croisade depuis le Néant | une Croisade depuis le Néant |
      | À la loyale         | Vaincre le boss de la zone 10 sans aucun nœud d'Arbre                 | la zone 9 sans nœud             | la zone 10 sans nœud         |

  Scénario: Posséder l'Arbre entier vaut le Grand Œuvre
    Étant donné le succès "Grand Œuvre" pas encore obtenu
    Alors le succès annonce "Acheter l'Arbre de Gloire en entier"
    Quand la situation du succès est "l'Arbre entier"
    Alors le succès est obtenu

  @ecart
  Scénario: Il manque un nœud à l'Arbre, le succès du Grand Œuvre attend
    Étant donné le succès "Grand Œuvre" pas encore obtenu
    Quand la situation du succès est "tout l'Arbre sauf un nœud"
    Alors le succès n'est pas obtenu

  @ecart
  Scénario: Sans Paladin, le succès de l'armée complète attend
    Étant donné le succès "Armée complète" pas encore obtenu
    Quand la situation du succès est "quatre sortes de troupes"
    Alors le succès n'est pas obtenu
