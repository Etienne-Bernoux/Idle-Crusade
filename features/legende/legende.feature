# language: fr
Fonctionnalité: Entrer dans la Légende
  Une fois le boss de la zone 10 vaincu, on peut tout recommencer, Arbre compris, contre
  des points de Légende. Chaque point placé au Panthéon multiplie une force, et le Sacre,
acheté une seule fois, renforce ce multiplicateur.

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

  Plan du Scénario: Chaque niveau d'une voie du Panthéon multiplie sa force par 1,2
    Alors le Panthéon "<voie>" au niveau <niveau> multiplie "<force>" par <facteur> et rien d'autre

    Exemples:
      | voie               | force               | niveau | facteur    |
      | Fureur Éternelle   | dégâts              | 1      | 1,2        |
      | Fureur Éternelle   | dégâts              | 4      | 2,0736     |
      | Opulence Éternelle | or gagné            | 2      | 1,44       |
      | Faveur Éternelle   | effets des reliques | 2      | 1,44       |
      | Renom Éternel      | Gloire gagnée       | 2      | 1,44       |

  Plan du Scénario: Après le Sacre, chaque niveau d'une voie multiplie sa force par 1,3
    Alors le Panthéon sacré "<voie>" au niveau <niveau> multiplie sa force par <facteur>

    Exemples:
      | voie               | niveau | facteur |
      | Fureur Éternelle   | 1      | 1,3     |
      | Fureur Éternelle   | 4      | 2,8561  |
      | Opulence Éternelle | 2      | 1,69    |
      | Faveur Éternelle   | 2      | 1,69    |
      | Renom Éternel      | 2      | 1,69    |

  Scénario: Le Sacre coûte 1 000 points de Légende
    Alors le Panthéon sacré s'obtient avec 1 200 points et en laisse 200

  Scénario: Avec 999 points, le Sacre est refusé
    Alors le Panthéon sacré est refusé avec 999 points

  Scénario: Le Sacre ne s'achète qu'une fois
    Alors le Panthéon déjà sacré refuse un second Sacre avec 5 000 points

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
