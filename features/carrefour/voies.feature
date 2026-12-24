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

  Scénario: Le carrefour d'une zone est toujours le même, et revient toutes les quatre zones
    Alors le carrefour de la zone 6 propose "La voie directe", "Les terres hantées" et "La marche forcée"
    Et le carrefour de la zone 10 propose "La voie directe", "Les terres hantées" et "La marche forcée"

  Plan du Scénario: Chaque voie annonce son marché
    Alors la voie "<voie>" est présentée par "<annonce>"

    Exemples:
      | voie                   | annonce                                                            |
      | La voie directe        | Rien de particulier. Le chemin que tu aurais pris.                 |
      | La route marchande     | Bien plus d'or, mais des ennemis bien nourris                      |
      | Le sentier de traverse | Deux fois moins de vagues — donc deux fois moins de butin en chemin |
      | Les terres hantées     | Des poches vides et un boss blindé, mais une relique de plus       |
      | La marche forcée       | Ennemis coriaces, mais la Gloire s'en souvient                     |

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
