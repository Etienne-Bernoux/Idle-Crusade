# language: fr
Fonctionnalité: La bannière derrière l'armée se touche
  Dès le premier Sceau gagné, l'un des étendards plantés derrière l'armée devient
  un bouton. On le touche quand on veut : l'armée répond, sans rien rapporter.

  Plan du Scénario: La bannière active porte le meilleur Sceau
    Alors la bannière des records <pèlerin>, <mains> et <solde> montre le "<active>"

    Exemples:
      | pèlerin | mains | solde | active              |
      | 13      | 0     | 0     | Sceau du Pèlerin    |
      | 13      | 0     | 17    | Sceau de la Solde   |
      | 15      | 18    | 17    | Sceau des Mains nues |
      | 15      | 17    | 17    | Sceau du Pèlerin    |

  @navigateur
  Plan du Scénario: Autant d'étendards que de Sceaux, et un seul bouton à la même place
    Étant donné la bannière d'une armée portant <nombre> Sceaux
    Et le jeu est ouvert
    Alors la bannière montre <nombre> étendards et un seul bouton
    Et la bannière occupe la même place qu'avec un seul étendard

    Exemples:
      | nombre |
      | 1      |
      | 2      |
      | 3      |

  @navigateur
  Scénario: Sans Sceau il n'y a pas de bannière à toucher
    Étant donné la bannière d'une armée portant 0 Sceaux
    Et le jeu est ouvert
    Alors la bannière n'a ni étendard ni bouton

  @navigateur
  Scénario: Toucher la bannière fait sauter l'armée
    Étant donné la bannière d'une armée portant 1 Sceaux
    Et le jeu est ouvert
    Quand la bannière est touchée
    Alors la bannière a fait sauter l'armée

  @navigateur
  Scénario: Sans armée, dix touchers rapides ne rapportent rien
    Étant donné la bannière d'un camp sans armée
    Et le jeu est ouvert
    Quand la bannière est touchée dix fois de suite
    Alors la bannière n'a changé ni l'or, ni l'ennemi, ni les compétences
    Et la bannière répond encore

  @navigateur
  Scénario: Sous Serment la bannière répond toujours
    Étant donné la bannière d'une armée sous le Serment de la Solde
    Et le jeu est ouvert
    Quand la bannière est touchée
    Alors la bannière a fait sauter l'armée

  @navigateur
  Scénario: La bannière s'atteint au clavier
    Étant donné la bannière d'une armée portant 1 Sceaux
    Et le jeu est ouvert
    Quand la bannière est activée au clavier sous le nom "Faire réagir l'armée"
    Alors la bannière a fait sauter l'armée

  @navigateur
  Scénario: Qui limite les animations voit la bannière luire sans que l'armée saute
    Étant donné la bannière d'une armée portant 1 Sceaux
    Et le jeu est ouvert
    Et la bannière est vue avec les animations réduites
    Quand la bannière est touchée
    Alors la bannière luit sans que l'armée saute
