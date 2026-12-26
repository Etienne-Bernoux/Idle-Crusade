# language: fr
Fonctionnalité: L'écran de Croisade
  Avant de partir, le jeu dit ce que la Croisade rapporte, ce qu'elle prend et
  ce qu'elle laisse. Tant qu'elle est fermée, il dit quel boss battre.

  @navigateur
  Scénario: Avant cinq zones, l'écran dit quel boss battre
    Étant donné une Croisade encore fermée après 2 zones vaincues
    Et le jeu est ouvert
    Quand j'ouvre l'écran "Croisade"
    Alors l'écran affiche "Bats le boss de la zone 5 (Enfer) pour pouvoir partir en Croisade."
    Et l'écran affiche "Zones vaincues : 2 / 5"

  @navigateur
  Scénario: L'écran de Croisade dit ce qu'on perd et ce qu'on garde
    Étant donné une Croisade prête après 5 zones et 70 vagues, avec 12 345 or
    Et le jeu est ouvert
    Quand j'ouvre l'écran "Croisade"
    Alors la Croisade promet "+83" points de Gloire
    Et la Croisade annonce qu'on perd :
      | Ton or (12 345)              |
      | Toutes tes troupes           |
      | Les améliorations de troupes |
      | Tes compagnonnages           |
      | Ta progression de zone       |
    Et la Croisade annonce qu'on garde :
      | Ta Gloire et ton Arbre           |
      | Tes reliques (équipées incluses) |
      | Le compte de tes Croisades       |
    Quand je clique sur "Pas encore"
    Alors la Croisade n'a pas eu lieu

  @navigateur
  Scénario: Partir en Croisade ramène en zone 1 avec la Gloire promise et les reliques
    Étant donné une Croisade prête après 5 zones et 70 vagues, avec 12 345 or
    Et le jeu est ouvert
    Quand j'ouvre l'écran "Croisade"
    Et je clique sur "Partir en Croisade"
    Alors l'écran affiche "CROISADE #1"
    Et la Croisade a ramené à "Forêt Sombre" avec 83 Gloire
    Et la Croisade a renvoyé les paysans et les soldats
    Et la Croisade a laissé "Oriflamme" équipée
