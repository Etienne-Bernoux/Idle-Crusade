# language: fr
Fonctionnalité: Les Présages lancent un élan ou une envolée
  Le coq du marché et l'aigle de guerre lancent un élan : pendant quelques
  secondes l'or ou l'armée est multiplié, par-dessus les compétences. La colombe
  revient jusqu'à cinq fois de suite tant qu'on l'attrape, et paie de plus en plus.

  Plan du Scénario: Chaque élan multiplie une seule chose, un temps donné
    Quand le visiteur "<visiteur>" lance son élan
    Alors l'élan "<élan>" multiplie l'or par <or> et l'armée par <armée> pendant <durée> secondes

    Exemples:
      | visiteur | élan           | or | armée | durée |
      | coq      | Jour de marché | 5  | 1     | 24    |
      | aigle    | Ban de guerre  | 1  | 4     | 16    |

  Scénario: Le Ban de guerre et le Cri de Guerre se multiplient
    Quand le visiteur "aigle" lance son élan
    Alors l'élan avec "Cri de Guerre" en cours multiplie l'armée par 8

  Scénario: Le Jour de marché et la Ferveur se multiplient
    Quand le visiteur "coq" lance son élan
    Alors l'élan avec "Ferveur" en cours multiplie l'or par 15

  Scénario: Le premier visiteur d'une partie neuve arrive vite
    Alors le visiteur d'une partie neuve arrive après 90 secondes environ

  Plan du Scénario: Chaque colombe de l'envolée paie plus et file plus vite
    Alors la colombe de rang <rang> paie <butin> or pour 10 or par seconde et reste <secondes> secondes

    Exemples:
      | rang | butin | secondes |
      | 1    | 150   | 7        |
      | 2    | 300   | 6,4      |
      | 5    | 750   | 4,6      |

  @navigateur
  Scénario: Attraper l'aigle embrase l'écran le temps de l'élan
    Étant donné le visiteur trouve un camp de 20 paysans
    Et le jeu est ouvert
    Quand le visiteur "aigle" se présente
    Et le visiteur est attrapé
    Alors l'élan "Ban de guerre" est affiché avec "×4"
    Et l'élan finit par s'éteindre

  @navigateur
  Scénario: Une colombe attrapée en appelle une autre, une colombe manquée arrête tout
    Étant donné le visiteur trouve un camp sans armée avec 0 or
    Et le jeu est ouvert
    Quand le visiteur "colombe" se présente
    Et le visiteur est attrapé
    Alors la colombe de rang 2 suit
    Et le visiteur s'en va
