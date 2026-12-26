# language: fr
Fonctionnalité: Trois parties séparées sur le même appareil
  Les Réglages proposent trois parties. Chacune garde sa propre progression, pour
  que deux joueurs partagent la même tablette.

  Scénario: Au premier lancement, la partie 1 est en cours
    Étant donné aucune sauvegarde sur l'appareil
    Alors les parties se présentent ainsi :
      | partie   | état            | en cours |
      | Partie 1 | Nouvelle partie | oui      |
      | Partie 2 | Nouvelle partie | non      |
      | Partie 3 | Nouvelle partie | non      |

  Scénario: Jouer une partie ne touche pas aux autres
    Étant donné la partie 1 est arrivée en zone 7
    Et la partie 2 est arrivée en zone 3
    Alors les parties se présentent ainsi :
      | partie   | état            | en cours |
      | Partie 1 | Zone 7          | non      |
      | Partie 2 | Zone 3          | oui      |
      | Partie 3 | Nouvelle partie | non      |

  Scénario: La partie choisie reste la bonne au prochain lancement
    Étant donné la partie 1 est arrivée en zone 7
    Et la partie 3 est arrivée en zone 2
    Quand la partie 1 est choisie
    Et la partie est sauvegardée puis rouverte
    Alors les parties se présentent ainsi :
      | partie   | état            | en cours |
      | Partie 1 | Zone 7          | oui      |
      | Partie 2 | Nouvelle partie | non      |
      | Partie 3 | Zone 2          | non      |

  Scénario: La partie effacée redevient neuve, les autres restent
    Étant donné la partie 1 est arrivée en zone 7
    Et la partie 2 est arrivée en zone 3
    Quand la partie 1 est effacée
    Alors les parties se présentent ainsi :
      | partie   | état            | en cours |
      | Partie 1 | Nouvelle partie | non      |
      | Partie 2 | Zone 3          | oui      |
      | Partie 3 | Nouvelle partie | non      |

  @navigateur
  Scénario: La partie en cours s'efface après confirmation et repart de zéro
    Étant donné la partie en cours est en zone 7 avec 12 345 or et 20 paysans
    Et le jeu est ouvert
    Quand j'ouvre l'écran "Réglages"
    Alors la partie 1 affiche "Zone 7 · 0 Croisade"
    Quand la partie 1 est effacée après confirmation
    Alors la partie à l'écran se joue à "Forêt Sombre"
    Et la partie à l'écran compte 0 paysans

  @navigateur
  Scénario: Passer d'une partie à l'autre depuis les Réglages
    Étant donné la partie en cours est en zone 7 avec 12 345 or et 20 paysans
    Et le jeu est ouvert
    Alors la partie à l'écran se joue à "Ruines II"
    Quand j'ouvre l'écran "Réglages"
    Alors la partie 1 affiche "en cours"
    Et la partie 1 affiche "Zone 7"
    Et la partie 2 affiche "Nouvelle partie"
    Et la partie 3 affiche "Nouvelle partie"
    Quand la partie 2 est ouverte depuis les Réglages
    Alors la partie à l'écran se joue à "Forêt Sombre"
    Quand j'ouvre l'écran "Réglages"
    Alors la partie 2 affiche "en cours"
    Et la partie 1 affiche "Zone 7"
    Quand la partie 1 est ouverte depuis les Réglages
    Alors la partie à l'écran se joue à "Ruines II"
    Et la partie à l'écran compte 20 paysans
