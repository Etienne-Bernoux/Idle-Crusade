# language: fr
Fonctionnalité: Un visiteur traverse l'écran de temps en temps
  Toutes les quatre à huit minutes de jeu, un animal traverse le haut de l'écran.
  Il faut le toucher avant qu'il reparte. L'oie passe le plus souvent, le corbeau
  moins, le héron d'or rarement.

  Plan du Scénario: Un visiteur passe toutes les quatre à huit minutes
    Quand le visiteur suivant est attendu avec un sort de <sort>
    Alors le visiteur arrive au bout de <minutes> minutes

    Exemples:
      | sort | minutes |
      | 0    | 4       |
      | 0,5  | 6       |
      | 1    | 8       |

  Scénario: Sur cent passages, soixante oies, trente corbeaux et dix hérons
    Quand le visiteur passe cent fois, à tous les sorts possibles
    Alors les visiteurs venus se répartissent ainsi :
      | visiteur | passages |
      | oie      | 60       |
      | corbeau  | 30       |
      | héron    | 10       |

  @navigateur
  Scénario: Un visiteur qu'on ignore repart sans rien donner
    Étant donné le visiteur trouve un camp sans armée avec 0 or
    Et le jeu est ouvert
    Quand le visiteur "oie" se présente
    Alors le visiteur s'en va
    Et le visiteur n'a rien laissé

  @navigateur
  Scénario: Aucun visiteur ne passe pendant qu'une fenêtre est ouverte
    Étant donné le visiteur trouve un camp de 20 paysans
    Et le jeu est ouvert
    Quand j'ouvre l'écran "Succès"
    Et le visiteur "oie" est annoncé pendant que le combat continue
    Alors le visiteur reste absent
    Quand je clique sur "Fermer"
    Alors le visiteur "oie" est à l'écran
