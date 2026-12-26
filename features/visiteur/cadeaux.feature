# language: fr
Fonctionnalité: Ce que donne chaque visiteur attrapé
  L'oie paie de l'or, le corbeau rend toutes les compétences prêtes, le héron
  d'or apporte une relique.

  Plan du Scénario: L'oie paie deux minutes de ce que gagne l'armée
    Étant donné le visiteur juge une armée qui frappe <frappe> face à des ennemis de <vie> points de vie valant 8 or
    Alors l'oie paie <butin> or

    Exemples: Un ennemi se tue en un nombre entier de coups
      | frappe | vie | butin |
      | 100    | 100 | 1 200 |
      | 100    | 101 | 600   |

    Exemples: L'armée ne tue pas plus d'un ennemi par coup
      | frappe | vie | butin |
      | 1 000  | 10  | 1 200 |

  Scénario: Sans armée, l'oie paie cinq victimes
    Étant donné le visiteur juge une armée qui frappe 0 face à des ennemis de 100 points de vie valant 8 or
    Alors l'oie paie 40 or

  Scénario: Le corbeau rend toutes les compétences prêtes sans couper celles en cours
    Étant donné le corbeau trouve "Cri de Guerre" à recharger et "Potion de Rage" en cours
    Quand le corbeau est attrapé
    Alors le corbeau laisse "Cri de Guerre" et "Potion de Rage" prêtes
    Et le corbeau laisse "Potion de Rage" en cours

  @navigateur
  Scénario: Attraper l'oie rapporte de l'or
    Étant donné le visiteur trouve un camp sans armée avec 0 or
    Et le jeu est ouvert
    Alors l'écran affiche "Sanglier Enragé"
    Quand le visiteur "oie" se présente
    Et le visiteur est attrapé
    Alors l'écran affiche "🪿 +35 or !"
    Et le visiteur a porté la bourse à 35 or
    Et le visiteur s'en va

  @navigateur
  Scénario: Attraper le corbeau rend le Cri de Guerre disponible
    Étant donné le visiteur trouve un camp sans armée avec 0 or
    Et le jeu est ouvert
    Quand je clique sur "Cri de Guerre"
    Alors le visiteur attendu voit "Cri de Guerre" indisponible
    Quand le visiteur "corbeau" se présente
    Et le visiteur est attrapé
    Alors l'écran affiche "✉️ Toutes tes compétences sont prêtes !"
    Et le visiteur a rendu "Cri de Guerre" disponible

  @navigateur
  Scénario: Attraper le héron donne une relique
    Étant donné le visiteur trouve un camp sans armée avec 0 or
    Et le jeu est ouvert
    Quand le visiteur "héron" se présente
    Et le visiteur est attrapé
    Alors le visiteur a laissé 1 relique à l'inventaire
    Et le visiteur nomme cette relique dans un bandeau
