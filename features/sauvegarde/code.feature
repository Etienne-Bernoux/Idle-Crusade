# language: fr
Fonctionnalité: Emporter sa partie avec un code
  Les Réglages donnent un code qui contient toute la partie. Collé ailleurs, il
  la recharge, après avoir montré ce qu'il contient.

  Scénario: Le code rend la partie telle qu'elle était
    Étant donné une partie où j'ai :
      | Or      | 12345 |
      | Zone    | 7     |
      | Paysans | 130   |
    Quand le code de cette partie est copié puis collé
    Alors la partie rouverte contient :
      | Or      | 12345 |
      | Zone    | 7     |
      | Paysans | 130   |

  Scénario: Le code garde le Grand Coffre et ses 90 places
    Étant donné une partie qui possède les nœuds "Cierge de Croisade, Intendant de l'Ost, Grand Coffre"
    Quand le code de cette partie est copié puis collé
    Alors la partie rouverte tient 90 reliques au sac

  Scénario: Le jeu montre ce que contient le code avant de remplacer la partie
    Étant donné une partie où j'ai :
      | Zone      | 7 |
      | Record    | 9 |
      | Croisades | 2 |
      | Légendes  | 1 |
      | Succès    | 3 |
    Quand le code de cette partie est copié puis collé
    Alors le code annonce la zone 7, le record 9, 2 Croisades, 1 Légende et 3 succès

  Plan du Scénario: Un texte qui n'est pas un code est refusé avec une explication
    Quand le code collé est "<texte>"
    Alors le code est refusé avec "<message>"

    Exemples:
      | texte                 | message                                                       |
      |                       | Colle d'abord un code de sauvegarde.                          |
      | bonjour               | Ce texte n'est pas un code Idle Crusade.                      |
      | IDLECRUSADE1:???      | Code illisible — il a sans doute été tronqué à la copie.      |
      | IDLECRUSADE1:e30=     | Ce code ne contient aucune progression.                       |

  Scénario: Un code retouché à la main est refusé avant tout remplacement
    Quand le code collé a été retouché avec de l'or écrit en lettres
    Alors le code est refusé avec "Code illisible — il a sans doute été tronqué à la copie."

  Scénario: Un code coupé à la copie est refusé
    Étant donné une partie où j'ai :
      | Or | 12345 |
    Quand le code de cette partie est collé sans sa deuxième moitié
    Alors le code est refusé avec "Code illisible — il a sans doute été tronqué à la copie."

  @navigateur
  Scénario: Charger une partie depuis les Réglages
    Étant donné la partie en cours est en zone 1 avec 5 000 or et 20 paysans
    Et le jeu est ouvert
    Quand j'ouvre l'écran "Réglages"
    Et le code d'une partie en zone 4 avec 777 paysans est collé dans les Réglages
    Alors l'écran affiche "Zone 4 · record zone 4"
    Quand je clique sur "Remplacer ma partie par celle-ci"
    Alors l'écran affiche "PARTIE CHARGÉE"
    Et la partie à l'écran se joue à "Cathédrale Profanée"
    Et la partie à l'écran compte 777 paysans

  Scénario: Le code garde une mythique et les légendaires qui attendent leur fusion
    Étant donné une partie qui porte une mythique à +3 et garde 3 légendaires
    Quand le code de cette partie est copié puis collé
    Alors la partie rouverte porte la même mythique et garde ses 3 légendaires
