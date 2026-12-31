# language: fr
Fonctionnalité: Dépenser sa Gloire sur l'écran de l'Arbre
  On touche un nœud pour le lire, puis on l'acquiert, ou bien on prend d'un seul
  geste tout ce que la Gloire permet. Sur un ordinateur l'Arbre est une étoile ;
  sur un téléphone il montre une branche à la fois, qui pousse vers le haut.

  @navigateur
  Scénario: Acquérir un nœud depuis l'Arbre dépense la Gloire
    Étant donné un Arbre encore vierge avec 100 Gloire
    Et le jeu est ouvert
    Quand j'ouvre l'écran "Arbre"
    Et je clique sur "Cierge de Croisade"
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
    Quand je clique sur "À ta portée : Cierge de Croisade"
    Et je clique sur "Acquérir · 🏆 5"
    Alors l'écran affiche "Prochain nœud : Fureur"

  @navigateur
  Scénario: Au téléphone, l'Arbre s'ouvre sur la branche du prochain nœud
    Étant donné un Arbre où "Cierge de Croisade, Fureur" sont déjà acquis, avec 12 Gloire
    Et le jeu est ouvert
    Et l'Arbre se consulte sur un téléphone
    Quand j'ouvre l'écran "Arbre"
    Alors l'Arbre montre la branche "Fortune" seule
    Et le nœud "Ennemi d'or" de l'Arbre est nommé sous les yeux
    Quand je clique sur "Acquérir · 🏆 12"
    Alors l'écran affiche "✓ Acquis"
    Et l'Arbre allume la ligne de "Cierge de Croisade" à "Ennemi d'or"
    Et le nœud "Butin" de l'Arbre est nommé sous les yeux

  @navigateur
  Scénario: Au téléphone, on passe d'une branche à l'autre
    Étant donné un Arbre où "Cierge de Croisade, Fureur" sont déjà acquis, avec 0 Gloire
    Et le jeu est ouvert
    Et l'Arbre se consulte sur un téléphone
    Quand j'ouvre l'écran "Arbre"
    Et la branche "Guerre" est choisie
    Alors l'Arbre montre la branche "Guerre" seule
    Et la branche "Guerre" annonce 1 nœud acquis sur 14
    Et le nœud "Fauchage" de l'Arbre est nommé sous les yeux
    Quand l'Arbre est ramené au prochain nœud
    Alors l'Arbre montre la branche "Fortune" seule

  @navigateur
  Scénario: Un point sur le bouton de l'Arbre dit qu'un nœud est à portée
    Étant donné un Arbre où "Cierge de Croisade" sont déjà acquis, avec 100 Gloire
    Et le jeu est ouvert
    Alors l'Arbre signale un nœud à portée

  @navigateur
  Scénario: Sans assez de Gloire, le bouton de l'Arbre ne signale rien
    Étant donné un Arbre où "Cierge de Croisade" sont déjà acquis, avec 0 Gloire
    Et le jeu est ouvert
    Alors l'Arbre ne signale aucun nœud à portée

  @navigateur
  Scénario: Sous le Serment du Pèlerin, l'Arbre dit qu'il dort
    Étant donné un Arbre endormi par le Serment du Pèlerin
    Et le jeu est ouvert
    Quand j'ouvre l'écran "Arbre"
    Alors l'écran affiche "aucun bonus jusqu'à la fin de ce Serment"

  @navigateur
  Scénario: Un nœud trop cher dit la Gloire qui manque
    Étant donné un Arbre encore vierge avec 2 Gloire
    Et le jeu est ouvert
    Quand j'ouvre l'écran "Arbre"
    Et je clique sur "Cierge de Croisade"
    Alors l'écran affiche "Il te manque 3 Gloire"

  @navigateur
  Scénario: Le Max monte un Écho de plusieurs niveaux d'un seul geste
    Étant donné un Arbre dont la branche "Guerre" est déjà complète, avec 5000 Gloire
    Et le jeu est ouvert
    Quand j'ouvre l'écran "Arbre"
    Et je clique sur "Écho Guerre"
    Et je clique sur "⏫ Max · +3 niveaux · 🏆 4 750"
    Alors l'écran affiche "niveau 3"
    Et l'Arbre affiche 250 Gloire à dépenser
