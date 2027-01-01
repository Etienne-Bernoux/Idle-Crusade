# language: fr
Fonctionnalité: Les succès uniques
  Trente et un succès ne suivent pas une échelle : ils récompensent une situation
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
      | Armée complète      | Avoir les cinq troupes en même temps                        | quatre sortes de troupes        | cinq sortes de troupes       |
      | Paré pour la guerre | Avoir les quatre emplacements de relique remplis                        | trois reliques équipées         | quatre reliques équipées     |
      | Chef-d'œuvre        | Forger une relique jusqu'au plafond du moment                       | aucune relique au plafond       | une relique au plafond       |
      | Équilibriste        | Avoir au moins 10 niveaux dans chacune des quatre voies du Panthéon | une voie du Panthéon à 9        | les quatre voies à 10        |
      | Monomaniaque        | Avoir 100 niveaux dans une seule voie du Panthéon                   | une voie du Panthéon à 99       | une voie du Panthéon à 100   |
      | Grand Voyageur      | Avoir joué les 6 biomes                                             | cinq biomes joués               | six biomes joués             |
      | Les mains vides     | Partir en Croisade depuis le Néant                                  | aucune Croisade depuis le Néant | une Croisade depuis le Néant |
      | À la loyale         | Vaincre le boss de la zone 10 sans aucun nœud d'Arbre                 | la zone 9 sans nœud             | la zone 10 sans nœud         |
      | Un air de famille   | Porter deux reliques d'une même famille                             | aucune famille éveillée         | une famille éveillée         |
      | Cabinet de curiosités | Trouver les 24 sortes de reliques                                   | vingt-trois sortes de reliques  | vingt-quatre sortes de reliques |
      | Première mythique   | Posséder une relique mythique                                       | aucune mythique                 | une mythique possédée        |
      | Les quatre pouvoirs | Porter quatre reliques mythiques en même temps                      | trois mythiques portées         | quatre mythiques portées     |
      | Coup de maître      | Gagner 5 niveaux de forge d'un coup avec « Max »                    | aucun coup de Max assez grand   | cinq niveaux forgés d un coup |
      | Légende vivante     | Mener une troupe légendaire à sa 4ᵉ étoile                         | aucune troupe légendaire au sommet | une troupe légendaire au sommet |
      | La Jacquerie        | Voir les fourches piétiner une vague                                | la foule jamais vue             | la foule vue                 |
      | La Pluie de lances  | Voir les lances tomber sur un boss                                  | les lances jamais vues          | les lances vues              |
      | La Grande Charge    | Voir les chevaliers charger à l'entrée d'une zone                   | la charge jamais vue            | la charge vue                |
      | Le Géant            | Voir le champion grandir face à un boss                             | le géant jamais vu              | le géant vu                  |
      | Le Jugement         | Voir le ciel s'ouvrir quand le sablier se vide                      | le jugement jamais vu           | le jugement vu               |
      | Par le raccourci    | Acheter le départ choisi                                            | le départ choisi pas acheté     | le départ choisi acheté      |
      | Parti de loin       | Commencer à la zone 30 ou plus avec le départ choisi                | un départ en zone 29            | un départ en zone 30         |
      | Croisé des profondeurs | Partir en Croisade après un départ à la zone 30 ou plus             | aucune Croisade partie de loin  | une Croisade partie de loin  |
      | Tête couronnée      | Acheter le Sacre                                                    | le Sacre pas acheté             | le Sacre acheté              |
      | Changer d'avis      | Redistribuer les points du Panthéon                                 | aucune redistribution           | une redistribution           |
      | Chaque place compte | Vaincre le boss d'une zone de l'armée comptée                       | aucun boss sous l armée comptée | un boss sous l armée comptée |
      | Avant le dernier grain | Vaincre le boss d'une zone du sablier                               | aucun boss sous le sablier      | un boss sous le sablier      |
      | Prends ton envol    | Lâcher un oiseau gardé sur la bannière                              | aucun oiseau lâché              | un oiseau lâché              |
      | Œil de lynx         | Marquer 2 000 points au Pas de tir                                  | un record de tir à 1999         | un record de tir à 2000      |
      | Parole tenue        | Gagner un Sceau de Serment                                          | aucun Sceau                     | un Sceau gagné               |
      | Trois fois parole   | Gagner les trois Sceaux en or                                       | deux Sceaux en or               | trois Sceaux en or           |

  Scénario: Posséder l'Arbre entier vaut le Grand Œuvre
    Étant donné le succès "Grand Œuvre" pas encore obtenu
    Alors le succès annonce "Acheter l'Arbre de Gloire en entier"
    Quand la situation du succès est "l'Arbre entier"
    Alors le succès est obtenu

  Scénario: Il manque un nœud à l'Arbre, le succès du Grand Œuvre attend
    Étant donné le succès "Grand Œuvre" pas encore obtenu
    Quand la situation du succès est "tout l'Arbre sauf un nœud"
    Alors le succès n'est pas obtenu
