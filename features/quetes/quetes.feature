# language: fr
Fonctionnalité: Les quêtes du bandeau
  Sous le nom de la zone, le jeu montre jusqu'à trois quêtes : les prochains
  succès à paliers les plus proches. Une barre dit où en est chacune.

  Scénario: Une partie neuve propose les premiers effectifs
    Étant donné des quêtes sans aucun avancement
    Alors les quêtes proposées sont :
      | quête         | barre |
      | Paysan ×10    | 0     |
      | Soldat ×10    | 0     |
      | Chevalier ×10 | 0     |

  Scénario: Les quêtes les plus avancées passent devant, trois au plus
    Étant donné des quêtes avancées par :
      | Compétences | 1 |
      | Fusions     | 3 |
      | Forges      | 4 |
    Alors les quêtes proposées sont :
      | quête         | barre |
      | 6 forges      | 66    |
      | 6 fusions     | 50    |
      | 5 compétences lancées | 20    |

  Scénario: Une famille n'a qu'une quête à la fois, son prochain palier
    Étant donné des quêtes avancées par :
      | Paysans | 24 |
    Alors les quêtes proposées sont :
      | quête         | barre |
      | Paysan ×25    | 96    |
      | Soldat ×10    | 0     |
      | Chevalier ×10 | 0     |

  Scénario: Une seule quête qui avance toute seule à la fois
    Étant donné des quêtes avancées par :
      | Boss      | 5  |
      | Vagues    | 99 |
      | Critiques | 45 |
    Alors les quêtes proposées sont :
      | quête      | barre |
      | 100 vagues | 99    |
      | Paysan ×10 | 0     |
      | Soldat ×10 | 0     |

  Plan du Scénario: Ces compteurs avancent sans que le joueur agisse
    Étant donné des quêtes dont il ne reste que "<une>" et "<autre>" à accomplir
    Alors seule la quête "<une>" est proposée

    Exemples:
      | une               | autre             |
      | 2 000 boss        | 30 000 vagues     |
      | 30 000 vagues     | 300 000 critiques |
      | 300 000 critiques | 3 000 reliques    |
      | 3 000 reliques    | 350 légendaires   |
      | 350 légendaires   | 1,0 Z or amassés  |

  Scénario: Les quêtes que le joueur mène lui-même peuvent s'afficher ensemble
    Étant donné des quêtes dont il ne reste que "100 forges" et "100 fusions" à accomplir
    Alors les quêtes proposées sont :
      | quête       | barre |
      | 100 forges  | 0     |
      | 100 fusions | 0     |

  Scénario: Une quête accomplie laisse place au palier suivant
    Étant donné des quêtes avancées par :
      | Paysans | 9 |
    Alors la première quête est "Paysan ×10" avec une barre à 90 %
    Quand les quêtes avancent à :
      | Paysans | 10 |
    Alors la première quête est "Paysan ×25" avec une barre à 40 %

  Scénario: Une quête à grand objectif s'écrit en abrégé
    Étant donné des quêtes avancées par :
      | Or amassé | 99999999999 |
    Alors la première quête est "100 Md or amassés" avec une barre à 99 %

  Scénario: Quand tous les paliers sont atteints, le bandeau est vide
    Étant donné des quêtes toutes accomplies
    Alors aucune quête n'est proposée

  @navigateur
  Scénario: Toucher une quête ouvre l'écran des succès
    Étant donné des quêtes dans une partie qui commence
    Et le jeu est ouvert
    Alors le bandeau montre 3 quêtes
    Quand la quête "Avoir 25 paysans en même temps" est touchée
    Alors l'écran affiche "Succès — "

  @navigateur
  Scénario: Au téléphone, chaque quête écrit sa cible
    Étant donné des quêtes dans une partie qui commence
    Et le jeu est ouvert
    Et les quêtes se lisent sur un téléphone
    Alors chaque quête écrit sa cible en chiffres
