# language: fr
Fonctionnalité: Les voies d'un carrefour
  Après un boss, on choisit par où continuer. Chaque voie gagne quelque chose et
  paie autre chose, pour la zone qui s'ouvre.

  Plan du Scénario: Un carrefour propose la voie directe et deux paris
    Alors le carrefour de la zone <zone> propose "La voie directe", "<premier pari>" et "<second pari>"

    Exemples:
      | zone | premier pari           | second pari            |
      | 2    | Les terres hantées     | La marche forcée       |
      | 3    | La marche forcée       | La route marchande     |
      | 4    | La route marchande     | Le sentier de traverse |
      | 5    | Le sentier de traverse | Les terres hantées     |

  Scénario: Jusqu'à la zone 10, le carrefour d'une zone est toujours le même, et revient toutes les quatre zones
    Alors le carrefour de la zone 6 propose "La voie directe", "Les terres hantées" et "La marche forcée"
    Et le carrefour de la zone 10 propose "La voie directe", "Les terres hantées" et "La marche forcée"

  Plan du Scénario: À partir des tours à règle, le col étroit prend la place d'un pari
    Alors le carrefour à règle de la zone <zone> propose "La voie directe", "<pari>" et "Le col étroit"

    Exemples:
      | zone | pari                   |
      | 11   | La marche forcée       |
      | 12   | La route marchande     |
      | 13   | Le sentier de traverse |
      | 14   | Les terres hantées     |

  Plan du Scénario: Le col étroit n'est pas proposé devant un boss qui paie le Trésor
    Alors le carrefour qui ouvre la zone <zone> répond "<offre>" au col étroit

    Exemples:
      | zone | offre |
      | 10   | non   |
      | 11   | oui   |
      | 14   | oui   |
      | 15   | non   |
      | 16   | oui   |
      | 20   | non   |
      | 25   | non   |
      | 26   | oui   |

  Plan du Scénario: Le col étroit resserre la règle de la zone
    Alors la voie "Le col étroit" laisse à la zone <zone> "<places>" places et "<sable>" de sable

    Exemples:
      | zone | places | sable       |
      | 12   | 350    | aucun       |
      | 17   | aucune | 6 s et 30 s |
      | 22   | 1050   | 6 s et 30 s |

  Plan du Scénario: Chaque voie annonce son marché
    Alors la voie "<voie>" est présentée par "<annonce>"

    Exemples:
      | voie                   | annonce                                                            |
      | La voie directe        | Rien de particulier. Le chemin que tu aurais pris.                 |
      | La route marchande     | Bien plus d'or (×1,8), mais des ennemis bien nourris (PV ×1,7)                      |
      | Le sentier de traverse | Deux fois moins de vagues — donc deux fois moins de butin en chemin |
      | Les terres hantées     | Des poches vides (or ×0,75) et un boss blindé (+25 points d'armure), mais 1 relique de plus       |
      | La marche forcée       | Ennemis coriaces (PV ×1,6), mais chaque zone franchie ainsi rapporte sa Gloire ×1,5 |
      | Le col étroit          | Moins de soldats, moins de sable. Le boss lâche une relique légendaire. |

  Plan du Scénario: Ce que chaque voie change
    Alors la voie "<voie>" multiplie l'or par <or>, les points de vie par <vie> et la Gloire par <gloire>
    Et la voie "<voie>" ajoute <armure> points d'armure au boss et <reliques> relique au butin

    Exemples:
      | voie                   | or   | vie | gloire | armure | reliques |
      | La voie directe        | 1    | 1   | 1      | 0      | 0        |
      | La route marchande     | 1,8  | 1,7 | 1      | 0      | 0        |
      | Le sentier de traverse | 1    | 1   | 1      | 0      | 0        |
      | Les terres hantées     | 0,75 | 1   | 1      | 25     | 1        |
      | La marche forcée       | 1    | 1,6 | 1,5    | 0      | 0        |
      | Le col étroit          | 1    | 1   | 1      | 0      | 0        |

  Plan du Scénario: Le sentier de traverse coupe les vagues de moitié
    Alors la voie "La voie directe" laisse à la zone <zone> <normales> vagues
    Et la voie "Le sentier de traverse" ramène la zone <zone> à <vagues> vagues

    Exemples:
      | zone | normales | vagues |
      | 1    | 10       | 5      |
      | 4    | 16       | 8      |
      | 5    | 18       | 9      |

  Scénario: Une voie que le jeu ne connaît plus ramène à la voie directe
    Alors la voie retrouvée pour un choix disparu est "La voie directe"

  @navigateur
  Scénario: Une zone franchie en marche forcée reste payée jusqu'à la Croisade
    Étant donné le carrefour arrive après le boss de la zone 1, cinq zones déjà vaincues et une armée écrasante
    Et le jeu est ouvert
    Alors le carrefour demande "Quel chemin prends-tu ?"
    Quand la voie "La marche forcée" est prise au carrefour
    Et la voie est laissée derrière pendant que l'onglet dort 1 minute
    Alors la voie forcée paie 1 zone au prorata à la Croisade
    Quand je relance le jeu
    Alors la voie forcée paie 1 zone au prorata à la Croisade
    Quand je clique sur "Partir en Croisade"
    Alors la voie forcée est oubliée avec la Croisade

  @navigateur
  Plan du Scénario: La Gloire annoncée suit la part des zones franchies en marche forcée
    Étant donné la voie forcée a franchi <forcees> des 8 zones de cette Croisade
    Et le jeu est ouvert
    Quand j'ouvre l'écran "Croisade"
    Alors la voie forcée laisse la Croisade promettre <gloire> Gloire, annoncée par "<annonce>"

    Exemples:
      | forcees | gloire | annonce                                                |
      | 0       | 202    |                                                        |
      | 1       | 214    | 1 zone franchie sur 8, soit +6 % de Gloire             |
      | 4       | 252    | 4 zones franchies sur 8, soit +25 % de Gloire          |
      | 8       | 303    | 8 zones franchies sur 8, soit +50 % de Gloire          |
