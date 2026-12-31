# language: fr
Fonctionnalité: Le départ choisi
  Cent points de Légende, une seule fois, permettent de choisir la zone d'où l'on
  repart après une Croisade ou une entrée en Légende, jusqu'à son record moins 5.

  Scénario: Le départ choisi coûte 100 points, une seule fois
    Alors le départ choisi, payé avec 130 points, en laisse 30
    Et le départ choisi est refusé avec 99 points
    Et le départ choisi ne se rachète pas

  Plan du Scénario: Le départ choisi s'arrête cinq zones sous le record
    Alors le départ choisi va jusqu'à la zone <maximum> avec un record en zone <record>

    Exemples:
      | record | maximum |
      | 0      | 1       |
      | 6      | 1       |
      | 7      | 2       |
      | 40     | 35      |

  Scénario: Le départ choisi ramène dans ses bornes une zone devenue trop profonde
    Alors le départ demandé en zone 75 avec un record en zone 40 se fait en zone 35

  Plan du Scénario: Le départ choisi ouvre les troupes des zones sautées
    Alors le départ en zone <zone> ouvre les troupes "<troupes>"

    Exemples:
      | zone | troupes                   |
      | 1    | Paysan                    |
      | 2    | Paysan, Soldat            |
      | 30   | Paysan, Soldat, Chevalier |

  Plan du Scénario: Les zones sautées au départ ne comptent qu'après cinq boss battus
    Alors le départ en zone 40, après <battus> boss battus, compte la profondeur <profondeur> pour <points> points de Légende

    Exemples:
      | battus | profondeur | points |
      | 0      | 0          | 0      |
      | 4      | 4          | 0      |
      | 5      | 44         | 70     |

  @navigateur
  Scénario: Le départ choisi s'achète depuis l'écran de la Légende
    Étant donné un départ encore à acheter, avec 130 points de Légende
    Et le jeu est ouvert
    Quand j'ouvre l'écran "Légende"
    Et le départ choisi est acheté
    Alors le départ choisi est marqué acquis
    Et l'écran affiche "30 points de Légende à placer"

  @navigateur
  Scénario: En entrant dans la Légende, le départ choisi mène à la zone retenue
    Étant donné un départ acquis, avec un record en zone 40
    Et le jeu est ouvert
    Quand j'ouvre l'écran "Légende"
    Et j'entre de nouveau dans la Légende
    Alors le départ proposé est la zone 1
    Quand le départ est poussé au maximum
    Alors le départ proposé est la zone 35
    Quand le départ est confirmé vers la Légende
    Alors l'écran affiche "LÉGENDE #2"
    Et le départ se fait en zone 35, troupes ouvertes et or versé
    Quand j'ouvre l'écran "Légende"
    Et je consulte l'onglet "Entrer" de la Légende
    Alors l'écran affiche "Bats encore 5 boss pour que les zones sautées comptent."

  @navigateur
  Scénario: À la Croisade, le départ choisi remplace l'Avant-garde et ne compte pas tout de suite
    Étant donné un départ acquis, avec un record en zone 40
    Et le jeu est ouvert
    Quand j'ouvre l'écran "Croisade"
    Alors le départ proposé est la zone 1
    Quand le départ est poussé au maximum
    Et je clique sur "Partir en Croisade"
    Alors le départ se fait en zone 35, troupes ouvertes et or versé
    Quand j'ouvre l'écran "Croisade"
    Alors l'écran affiche "Bats encore 5 boss pour que les zones sautées comptent."

  @navigateur
  Scénario: Sous un Serment, le départ choisi attend
    Étant donné un départ acquis et un Serment à portée, avec un record en zone 40
    Et le jeu est ouvert
    Quand j'ouvre l'écran "Croisade"
    Et le départ choisi cède la place au premier Serment
    Alors l'écran affiche "Le départ choisi attendra la fin du Serment."
    Et le départ choisi n'est plus proposé

  @navigateur
  Scénario: Parti trop loin, le départ choisi laisse rentrer sans rien rapporter
    Étant donné un départ acquis, avec un record en zone 40
    Et le jeu est ouvert
    Quand j'ouvre l'écran "Légende"
    Et j'entre de nouveau dans la Légende
    Et le départ est poussé au maximum
    Et le départ est confirmé vers la Légende
    Et j'ouvre l'écran "Croisade"
    Alors l'écran affiche "+0"
    Quand le départ choisi est abandonné pour la zone 1
    Alors le départ se fait à la zone 1 sans Croisade comptée
