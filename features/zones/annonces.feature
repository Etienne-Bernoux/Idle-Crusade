# language: fr
Fonctionnalité: Les attaques annoncées par les boss
  En cours de combat, un boss annonce une attaque. Chacune se pare avec une
  compétence précise. Rater la parade ne fait jamais perdre : le boss devient
  seulement plus coriace ou moins généreux jusqu'à sa mort.

  Plan du Scénario: À chaque annonce sa parade
    Alors l'annonce "<annonce>" prévient "<message>"
    Et l'annonce "<annonce>" est parée par "<parade>"
    Et l'annonce "<annonce>" n'est pas parée par "<autre>"

    Exemples:
      | annonce  | message                      | parade         | autre          |
      | Carapace | Le boss se blinde ! Lance Percée          | Percée         | Cri de Guerre  |
      | Fureur   | Le boss entre en fureur ! Lance Cri de Guerre    | Cri de Guerre  | Potion de Rage |
      | Voile    | Un voile brouille ta visée ! Lance Potion de Rage | Potion de Rage | Ferveur        |
      | Rapine   | Le boss cache son butin ! Lance Ferveur    | Ferveur        | Percée         |

  Scénario: Carapace manquée ajoute 35 points d'armure
    Quand l'annonce "Carapace" est manquée
    Alors le boss blindé à 15 % d'armure encaisse 50 sur 100 dégâts

  Scénario: Fureur manquée retire 35 % des dégâts
    Quand l'annonce "Fureur" est manquée
    Alors le boss blindé à 0 % d'armure encaisse 65 sur 100 dégâts

  Scénario: Voile manqué écrase les critiques
    Quand l'annonce "Voile" est manquée
    Alors le boss encaisse 105 au lieu de 300 sur un critique de 100 dégâts

  Scénario: Rapine manquée coupe le butin en deux
    Quand l'annonce "Rapine" est manquée
    Alors le boss ne lâche que 500 or sur 1 000

  Scénario: Tout rater n'arrête jamais le combat
    Quand l'annonce "Carapace" est manquée
    Et l'annonce "Fureur" est manquée
    Et l'annonce "Voile" est manquée
    Et l'annonce "Rapine" est manquée
    Alors le boss encaisse 978 au lieu de 4 300 sur un critique de 1 000 dégâts à 165 points de critique

  Plan du Scénario: Un boss n'annonce que ce que le joueur sait parer
    Alors le boss de la zone <zone>, avec la zone <ouverte> ouverte, annonce "<annonces>"

    Exemples:
      | zone | ouverte | annonces                |
      | 1    | 1       | Fureur                  |
      | 2    | 2       | Fureur, Voile           |
      | 3    | 3       | Carapace, Fureur, Voile |
      | 4    | 4       | Carapace, Fureur, Voile |

  Plan du Scénario: Une zone annonce toujours les mêmes attaques, dans le même ordre
    Alors le boss de la zone <zone>, avec la zone 9 ouverte, annonce "<annonces>"

    Exemples:
      | zone | annonces                 |
      | 1    | Fureur, Voile, Rapine    |
      | 2    | Voile, Rapine, Carapace  |
      | 3    | Rapine, Carapace, Fureur |
      | 4    | Carapace, Fureur, Voile  |
      | 5    | Fureur, Voile, Rapine    |
