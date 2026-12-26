# language: fr
Fonctionnalité: Choisir sa route après un boss
  Le carrefour s'affiche pendant l'entrée dans la zone suivante. Le choix
  change les ennemis qu'on va rencontrer, et ne pas choisir n'arrête rien.

  @navigateur
  Scénario: Choisir la marche forcée durcit la zone suivante
    Étant donné le carrefour arrive après le boss de la zone 1
    Et le jeu est ouvert
    Alors le carrefour demande "Quel chemin prends-tu ?"
    Quand la voie "La marche forcée" est prise au carrefour
    Alors le carrefour est passé et l'adversaire a 576 points de vie, en vague 1 sur 12

  @navigateur
  Scénario: Le sentier de traverse raccourcit la zone suivante
    Étant donné le carrefour arrive après le boss de la zone 3
    Et le jeu est ouvert
    Alors le carrefour demande "Quel chemin prends-tu ?"
    Quand la voie "Le sentier de traverse" est prise au carrefour
    Alors le carrefour est passé et la zone suivante compte 8 vagues

  @navigateur
  Scénario: Sans choix, la voie directe est prise et le combat reprend
    Étant donné le carrefour arrive après le boss de la zone 1
    Et le jeu est ouvert
    Alors le carrefour demande "Quel chemin prends-tu ?"
    Et le carrefour est passé et l'adversaire a 360 points de vie, en vague 1 sur 12

  @navigateur
  Scénario: Le temps du choix se voit et la route prise est dite
    Étant donné le carrefour arrive après le boss de la zone 1
    Et le jeu est ouvert
    Alors le carrefour montre le temps qui reste
    Et le carrefour reste ouvert au moins 9 secondes
    Et le carrefour finit par annoncer "Temps écoulé : La voie directe"
