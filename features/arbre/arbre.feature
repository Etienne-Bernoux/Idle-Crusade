# language: fr
Fonctionnalité: L'Arbre de Gloire
  La Gloire gagnée en Croisade s'échange contre des nœuds aux effets permanents.
  Chaque nœud s'atteint depuis le précédent, à partir du Cierge de Croisade.

  Plan du Scénario: Un nœud s'achète si le précédent est acquis et la Gloire suffisante
    Étant donné un Arbre où sont acquis "<acquis>", avec <gloire> Gloire
    Quand le nœud "Fureur" est demandé
    Alors le nœud est "<réponse>" et l'Arbre laisse <reste> Gloire

    Exemples:
      | acquis                    | gloire | réponse | reste |
      |                           | 100    | refusé  | 100   |
      | Cierge de Croisade           | 11     | refusé  | 11    |
      | Cierge de Croisade           | 12     | acquis  | 0     |
      | Cierge de Croisade, Fureur | 100    | refusé  | 100   |

  Plan du Scénario: Le prix monte avec la profondeur dans l'Arbre
    Alors le nœud "<nœud>" de l'Arbre coûte <prix> Gloire

    Exemples:
      | nœud               | prix |
      | Cierge de Croisade    | 5    |
      | Fureur           | 12   |
      | Fauchage           | 25   |
      | Lame Affûtée       | 45   |
      | Rage du Berserk    | 75   |
      | Acharnement        | 120  |
      | Coup Fatal         | 190  |
      | Croisade Sanglante | 300  |
      | Ordre des Paladins | 480  |
      | Grand Coffre       | 750  |
      | Riposte            | 45   |
      | Embrasement        | 75   |
      | Grande Charge      | 75   |

  Scénario: L'Arbre entier compte 62 nœuds
    Alors l'Arbre entier compte 62 nœuds pour 7 453 Gloire

  Plan du Scénario: Quatre branches, chacune partagée en deux voies et ses Merveilles
    Alors la branche "<branche>" offre "<première>", "<seconde>" et "Merveilles", en 14 nœuds pour 1 502 Gloire

    Exemples:
      | branche  | première          | seconde              |
      | Guerre   | Voie de la Lame   | Voie de la Précision |
      | Fortune  | Voie du Pillage   | Voie de l'Intendance |
      | Reliques | Voie de la Chance | Voie du Reliquaire   |
      | Croisade | Voie de la Gloire | Voie de l'Héritage   |

  Scénario: Les deux voies d'une branche sont indépendantes
    Étant donné un Arbre où sont acquis "Cierge de Croisade, Fureur, Fauchage", avec 45 Gloire
    Quand le nœud "Précision" est demandé
    Alors le nœud est "acquis" et l'Arbre laisse 0 Gloire

  Plan du Scénario: Un nœud verrouillé annonce le prix de tout le trajet
    Étant donné un Arbre où sont acquis "<acquis>", avec 0 Gloire
    Alors atteindre le nœud "<nœud>" de l'Arbre demande <total> Gloire

    Exemples:
      | acquis                    | nœud               | total |
      |                           | Croisade Sanglante | 582   |
      | Cierge de Croisade, Fureur | Croisade Sanglante | 565   |
      |                           | Ordre des Paladins | 650   |

  Plan du Scénario: Les nœuds communs débloquent du contenu nouveau
    Alors le nœud "<nœud>" de l'Arbre débloque "<contenu>"

    Exemples:
      | nœud                | contenu                    |
      | Adoubement du Champion | la troupe Champion         |
      | Ordre des Paladins  | la troupe Paladin          |
      | Foudre du Ciel      | la compétence Châtiment    |
      | Intendant de l'Ost  | le recrutement automatique |

  Plan du Scénario: Tout acquérir prend les moins chers d'abord sans dépasser la Gloire
    Étant donné un Arbre où sont acquis "", avec <gloire> Gloire
    Quand tout ce que l'Arbre permet est acquis d'un geste
    Alors l'Arbre compte <nœuds> nœuds acquis et laisse <reste> Gloire

    Exemples: Les nœuds rendus accessibles en chemin sont pris dans le même geste
      | gloire | nœuds | reste |
      | 4      | 0     | 4     |
      | 30     | 3     | 1     |
      | 90     | 6     | 12    |
      | 7453   | 62    | 0     |

  Plan du Scénario: Le Grand Coffre porte le sac à 90 places, avec ou sans Sacoches
    Alors l'Arbre avec les nœuds "<nœuds>" laisse le sac à <places> places

    Exemples:
      | nœuds                                  | places |
      | Intendant de l'Ost                     | 30     |
      | Sacoche                                | 40     |
      | Sacoche, Grande Sacoche                | 60     |
      | Grand Coffre                           | 90     |
      | Sacoche, Grand Coffre                  | 90     |
      | Sacoche, Grande Sacoche, Grand Coffre  | 90     |

  Scénario: Le Grand Coffre demande l'Intendant de l'Ost
    Étant donné un Arbre où sont acquis "Cierge de Croisade", avec 750 Gloire
    Quand le nœud "Grand Coffre" est demandé
    Alors le nœud est "refusé" et l'Arbre laisse 750 Gloire

  @navigateur
  Scénario: L'Arbre acheté, le sac affiche 90 places
    Étant donné un Arbre où "Cierge de Croisade, Intendant de l'Ost, Grand Coffre" sont déjà acquis, avec 0 Gloire
    Et le sac de reliques garde :
      | relique       | rareté |
      | Lame Rouillée | Rare   |
    Et le jeu est ouvert
    Quand le sac de reliques est ouvert
    Alors le sac de reliques compte "1 / 90 places"

  Scénario: L'Arbre complet transforme l'armée
    Alors l'Arbre complet donne :
      | dégâts multipliés par              | 4,51 |
      | or multiplié par                   | 4,5  |
      | Gloire multipliée par              | 4,7  |
      | effets des reliques multipliés par | 3,52 |
      | or de la fonte multiplié par       | 2    |
      | prix du recrutement multiplié par  | 0,75 |
      | recharge des actifs multipliée par | 0,85 |
      | points de critique en plus         | 18   |
      | places de reliques en plus         | 60   |
      | reliques en plus par boss          | 1    |
      | paysans au départ                  | 10   |
      | soldats ralliés                    | 20   |
      | chevaliers ralliés                 | 20   |
      | paysans libérés par boss           | 30   |
      | or au départ                       | 5000 |

  Scénario: Un Écho demande une branche complète
    Étant donné un Arbre où la branche "Guerre" est complète sauf "Coup de Grâce", avec 5 000 Gloire
    Quand l'Écho "Guerre" est demandé
    Alors l'Écho est "refusé" et l'Arbre laisse 5 000 Gloire

  Scénario: Une branche complète ouvre son Écho
    Étant donné un Arbre où la branche "Guerre" est complète, avec 5 000 Gloire
    Quand l'Écho "Guerre" est demandé
    Alors l'Écho est "acquis" et l'Arbre laisse 4 000 Gloire

  Plan du Scénario: Le prix d'un Écho monte de moitié à chaque fois
    Alors l'Écho suivant le niveau <niveau> coûte <prix> Gloire

    Exemples:
      | niveau | prix |
      | 0      | 1000 |
      | 1      | 1500 |
      | 2      | 2250 |
      | 3      | 3375 |
      | 4      | 5062 |

  Plan du Scénario: Le Max d'un Écho prend d'un geste tous les niveaux que la Gloire paie
    Étant donné un Arbre où la branche "Guerre" est complète, avec <gloire> Gloire
    Quand le maximum de l'Écho "Guerre" est demandé
    Alors l'Écho gagne <niveaux> niveaux pour <prix> Gloire et l'Arbre laisse <reste> Gloire

    Exemples:
      | gloire | niveaux | prix  | reste |
      | 999    | 0       | 0     | 999   |
      | 1 000  | 1       | 1000  | 0     |
      | 5 000  | 3       | 4750  | 250   |
      | 30 000 | 6       | 20780 | 9220  |

  Scénario: Le Max d'un Écho demande une branche complète
    Étant donné un Arbre où la branche "Guerre" est complète sauf "Coup de Grâce", avec 5 000 Gloire
    Quand le maximum de l'Écho "Guerre" est demandé
    Alors l'Écho gagne 0 niveaux pour 0 Gloire et l'Arbre laisse 5 000 Gloire

  Plan du Scénario: Chaque niveau d'Écho ajoute 25 % à sa branche
    Alors l'Écho "<branche>" au niveau 2 multiplie "<effet>" par 1,5

    Exemples:
      | branche  | effet               |
      | Guerre   | dégâts              |
      | Fortune  | or                  |
      | Reliques | effets des reliques |
      | Croisade | Gloire              |
