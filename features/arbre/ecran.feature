# language: fr
Fonctionnalité: Dépenser sa Gloire sur l'écran de l'Arbre
  On touche un nœud pour le lire, puis on l'acquiert, ou bien on prend d'un seul
  geste tout ce que la Gloire permet.

  @navigateur
  Scénario: Acquérir un nœud depuis l'Arbre dépense la Gloire
    Étant donné un Arbre encore vierge avec 100 Gloire
    Et le jeu est ouvert
    Quand j'ouvre l'écran "Arbre"
    Et je clique sur "Vœu de Croisade"
    Et je clique sur "Acquérir · 🏆 5"
    Alors l'écran affiche "✓ Acquis"
    Et l'écran affiche "conservé d'une Croisade à l'autre, perdu en entrant dans la Légende"
    Et l'Arbre affiche 95 Gloire à dépenser

  @navigateur
  Scénario: Tout acquérir en un geste
    Étant donné un Arbre encore vierge avec 90 Gloire
    Et le jeu est ouvert
    Quand j'ouvre l'écran "Arbre"
    Et je clique sur "Tout acquérir · 6 nœuds"
    Alors l'Arbre affiche 12 Gloire à dépenser

  @navigateur
  Scénario: Un nœud lointain reste un mystère jusqu'à son voisin
    Étant donné un Arbre encore vierge avec 5 Gloire
    Et le jeu est ouvert
    Quand j'ouvre l'écran "Arbre"
    Et je clique sur "Nœud mystère"
    Alors l'écran affiche "Acquiers un nœud voisin pour le découvrir."
    Quand je clique sur "À ta portée : Vœu de Croisade"
    Et je clique sur "Acquérir · 🏆 5"
    Alors l'écran affiche "Prochain nœud : Fureur I"
