# language: fr
Fonctionnalité: Trancher une carte du Conseil
  Trois cartes existent, chacune avec deux choix qui rapportent des choses
  différentes. Les montants suivent la progression : l'or d'un ennemi ordinaire de la zone, la
  Gloire que rapporterait la Croisade, le nombre de paysans.

  Scénario: Les trois cartes et leurs deux choix
    Alors le choix se présente ainsi sur chaque carte :
      | carte                 | premier choix    | gain    | second choix           | autre gain |
      | Un prisonnier         | Rançon           | or      | Exécution              | Gloire     |
      | Une chapelle en ruine | Fouiller         | relique | Récupérer la ferraille | or         |
      | Un déserteur          | Faire un exemple | Gloire  | Le renvoyer au rang    | paysans    |

  Plan du Scénario: Ce que rapporte chaque choix
    Étant donné le Conseil juge dans une zone où l'ennemi ordinaire vaut 40 or, avec 100 Gloire à gagner et 200 paysans
    Alors le choix "<choix>" de la carte "<carte>" rapporte "<gain>"

    Exemples:
      | carte                 | choix                  | gain        |
      | Un prisonnier         | Rançon                 | 600 or      |
      | Un prisonnier         | Exécution              | 20 Gloire   |
      | Une chapelle en ruine | Fouiller               | une relique |
      | Une chapelle en ruine | Récupérer la ferraille | 1 200 or    |
      | Un déserteur          | Faire un exemple       | 15 Gloire   |
      | Un déserteur          | Le renvoyer au rang    | 50 paysans  |

  Plan du Scénario: Même au tout début, aucun choix n'est vide
    Étant donné le Conseil juge dans une zone où l'ennemi ordinaire vaut 5 or, avec 0 Gloire à gagner et 0 paysans
    Alors le choix "<choix>" de la carte "<carte>" rapporte "<gain>"

    Exemples:
      | carte         | choix               | gain       |
      | Un prisonnier | Exécution           | 1 Gloire   |
      | Un déserteur  | Faire un exemple    | 1 Gloire   |
      | Un déserteur  | Le renvoyer au rang | 10 paysans |

  @navigateur
  Plan du Scénario: Le choix pris est versé aussitôt, au cours ordinaire de la zone
    Étant donné le Conseil attend avec la carte "<carte>" et un camp sans armée à 100 or
    Et le jeu est ouvert
    Alors l'écran affiche "Sanglier Enragé"
    Quand j'ouvre l'écran "Conseil"
    Et je clique sur "<choix>"
    Alors le Conseil fait passer "<ressource>" à <total>
    Et le Conseil montre 0 carte à l'écran

    Exemples:
      | carte                 | choix                  | ressource | total |
      | Un prisonnier         | Rançon                 | or        | 190   |
      | Un prisonnier         | Exécution              | Gloire    | 1     |
      | Une chapelle en ruine | Récupérer la ferraille | or        | 280   |
      | Une chapelle en ruine | Fouiller               | reliques  | 1     |
      | Un déserteur          | Le renvoyer au rang    | paysans   | 10    |
      | Un déserteur          | Faire un exemple       | Gloire    | 1     |

  @navigateur
  Scénario: L'or d'une carte compte dans l'or amassé
    Étant donné le Conseil attend avec la carte "Un prisonnier" et un camp sans armée à 100 or
    Et le jeu est ouvert
    Quand j'ouvre l'écran "Conseil"
    Et je clique sur "Rançon"
    Alors le Conseil a porté au compte des succès 90 or amassé et 0 relique légendaire

  @navigateur
  Scénario: Une relique légendaire fouillée compte pour les succès
    Étant donné le Conseil attend avec la carte "Une chapelle en ruine" et un camp sans armée à 100 or
    Et le jeu est ouvert
    Et le Conseil tient un sort favorable
    Quand j'ouvre l'écran "Conseil"
    Et je clique sur "Fouiller"
    Alors le Conseil a porté au compte des succès 0 or amassé et 1 relique légendaire

  @navigateur
  Scénario: Un boss en face ne gonfle pas ce que paie une carte
    Étant donné le Conseil attend face au boss avec la carte "Un prisonnier" et un camp sans armée à 100 or
    Et le jeu est ouvert
    Alors l'écran affiche "BOSS · Roi Gobelin"
    Quand j'ouvre l'écran "Conseil"
    Et je clique sur "Rançon"
    Alors le Conseil fait passer "or" à 190

  @navigateur
  Scénario: Le Conseil montre ce qui a été gagné avant de passer à la suite
    Étant donné le Conseil attend avec la carte "Un prisonnier" et un camp sans armée à 100 or
    Et le jeu est ouvert
    Quand j'ouvre l'écran "Conseil"
    Et je clique sur "Rançon"
    Alors le Conseil montre le gain "+90 or"
    Quand je clique sur "Continuer"
    Alors le Conseil n'est plus proposé en haut de l'écran
