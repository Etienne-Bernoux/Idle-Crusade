# language: fr
Fonctionnalité: Entrer dans la Légende
  Une fois le boss de la zone 10 vaincu, on peut tout recommencer, Arbre compris, contre
  des points de Légende. Chaque point placé au Panthéon multiplie une force.

  Plan du Scénario: La Légende s'ouvre à la zone 10
    Alors la Légende est "<état>" quand la zone <zone> est la plus profonde atteinte

    Exemples:
      | zone | état    |
      | 1    | fermée  |
      | 9    | fermée  |
      | 10   | ouverte |
      | 25   | ouverte |

  Plan du Scénario: La Légende paie deux points par zone à partir de la zone 10
    Alors la Légende donne <points> points quand la zone <zone> est la plus profonde atteinte

    Exemples:
      | zone | points |
      | 9    | 0      |
      | 10   | 2      |
      | 11   | 4      |
      | 14   | 10     |
      | 20   | 22     |

  Plan du Scénario: Chaque niveau d'une voie du Panthéon multiplie sa force par 1,25
    Alors le Panthéon "<voie>" au niveau <niveau> multiplie "<force>" par <facteur> et rien d'autre

    Exemples:
      | voie               | force               | niveau | facteur    |
      | Fureur Éternelle   | dégâts              | 1      | 1,25       |
      | Fureur Éternelle   | dégâts              | 4      | 2,44140625 |
      | Opulence Éternelle | or gagné            | 2      | 1,5625     |
      | Faveur Éternelle   | effets des reliques | 2      | 1,5625     |
      | Renom Éternel      | Gloire gagnée       | 2      | 1,5625     |

  Plan du Scénario: Un niveau de Panthéon coûte toujours un point
    Alors le Panthéon fait passer une voie du niveau <niveau> au niveau <suivant> pour un point

    Exemples:
      | niveau | suivant |
      | 0      | 1       |
      | 20     | 21      |

  Scénario: Sans point, le Panthéon refuse
    Alors le Panthéon refuse tout niveau quand il ne reste aucun point

  Scénario: Le Panthéon prend dix points d'un coup
    Alors le Panthéon avec 25 points monte une voie de 10 niveaux et en garde 15

  Scénario: Avec 9 points, le Panthéon refuse d'en prendre dix
    Alors le Panthéon avec 9 points refuse de monter une voie de 10 niveaux

  Scénario: Le Panthéon prend cent points d'un coup
    Alors le Panthéon avec 640 points monte une voie de 100 niveaux et en garde 540

  Scénario: Avec 99 points, le Panthéon refuse d'en prendre cent
    Alors le Panthéon avec 99 points refuse de monter une voie de 100 niveaux

  Scénario: Au maximum, le Panthéon prend tous les points restants
    Alors le Panthéon avec 37 points monte une voie de 37 niveaux au maximum et n'en garde aucun

  Scénario: Redistribuer rend chaque point placé
    Alors le Panthéon redistribué avec 4 points en réserve et les voies aux niveaux 7, 3, 1 et 12 rend 27 points et des voies à zéro
