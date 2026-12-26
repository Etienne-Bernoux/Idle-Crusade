# language: fr
Fonctionnalité: Les réglages du son
  Les bruitages se coupent d'une case et leur volume se règle de 0 à 100 %. Le
  jeu commence à 50 % et retient le choix du joueur.

  Plan du Scénario: Un réglage de volume hors limites est ramené dans les bornes
    Étant donné un volume sauvegardé à "<sauvegardé>"
    Alors le volume repris est <repris> %

    Exemples:
      | sauvegardé | repris |
      | -3         | 0      |
      | 0          | 0      |
      | 0,3        | 30     |
      | 1          | 100    |
      | 42         | 100    |
      | fort       | 50     |

  Scénario: Le volume est à moitié tant que le joueur n'a rien réglé
    Étant donné aucun réglage de volume
    Alors le volume repris est 50 %

  Plan du Scénario: Le réglage sonore survit à la fermeture du jeu
    Étant donné un réglage sonore "<case>" au volume de <volume> %
    Quand le réglage est sauvegardé puis relu
    Alors le réglage relu est "<case>" au volume de <volume> %

    Exemples:
      | case   | volume |
      | coupé  | 80     |
      | activé | 0      |
      | activé | 35     |

  @navigateur
  Scénario: Le réglage sonore vaut pour toutes les parties de l'appareil
    Étant donné un réglage sonore de départ activé à 50 %
    Et le jeu est ouvert
    Quand j'ouvre l'écran "Réglages"
    Et le réglage "Effets sonores" est décoché
    Et la partie 2 est ouverte depuis les Réglages
    Et j'ouvre l'écran "Réglages"
    Alors le réglage "Effets sonores" reste décoché

  @navigateur
  Scénario: Couper le son reste mémorisé après un rechargement
    Étant donné un réglage sonore de départ activé à 50 %
    Et le jeu est ouvert
    Quand j'ouvre l'écran "Réglages"
    Et le volume est poussé à 30 %
    Et le réglage "Effets sonores" est décoché
    Alors le volume est grisé
    Quand je clique sur "Fermer"
    Et je relance le jeu
    Et j'ouvre l'écran "Réglages"
    Alors le réglage "Effets sonores" reste décoché
    Et le volume affiché est "30 %"
    Et le volume est grisé

  @navigateur
  Scénario: La fenêtre des réglages se referme à la touche Échap
    Étant donné le jeu est ouvert
    Quand j'ouvre l'écran "Réglages"
    Et le réglage ouvert est quitté à la touche Échap
    Alors le réglage n'est plus à l'écran
