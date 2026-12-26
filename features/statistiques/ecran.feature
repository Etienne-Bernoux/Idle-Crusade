# language: fr
Fonctionnalité: L'écran des statistiques
  Le bouton « Stats » de l'en-tête montre en direct d'où vient chaque chiffre,
  pendant que le combat continue derrière.

  @navigateur
  Scénario: Les statistiques annoncent les dégâts du combat et se ferment au clavier
    Étant donné les statistiques d'une partie à 30 paysans
    Et le jeu est ouvert
    Quand j'ouvre l'écran "Stats"
    Alors les statistiques annoncent les mêmes dégâts que le champ de bataille
    Et les statistiques se ferment avec la touche Échap

  @navigateur
  Scénario: Sans troupe, les statistiques disent quoi faire
    Étant donné les statistiques d'une partie à 0 paysans
    Et le jeu est ouvert
    Quand j'ouvre l'écran "Stats"
    Alors l'écran affiche "recrute ton premier paysan"
