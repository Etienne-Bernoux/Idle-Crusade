# language: fr
Fonctionnalité: Ce que la prochaine Croisade permettra d'acheter
  L'écran de Croisade montre sous « Maintenant à ta portée » toute la suite de
  nœuds que « Tout acquérir » prendrait avec la Gloire en poche et celle à gagner,
  chacun avec son effet.

  Scénario: Toute la suite est annoncée, pas seulement le premier nœud
    Alors au départ, avec 0 Gloire en poche et 40 à gagner, sont mis à portée "Cierge de Croisade, Fureur, Ennemi d'or"

  Scénario: Ce qu'on pouvait déjà payer est dans la liste sans être neuf
    Étant donné un départ avec le Cierge de Croisade déjà acquis
    Alors au départ, avec 12 Gloire en poche et 40 à gagner, sont mis à portée "Fureur, Ennemi d'or, Aubaine, Gloire I"
    Et au départ, avec 12 Gloire en poche et 40 à gagner, sont neufs "Ennemi d'or, Aubaine, Gloire I"

  Scénario: Ce qui reste trop cher n'est pas annoncé
    Alors au départ, avec 0 Gloire en poche et 4 à gagner, sont mis à portée ""

  Scénario: Un Écho que le reste de la Gloire paie est annoncé
    Étant donné un départ avec l'Arbre entier déjà acquis
    Alors au départ, avec 900 Gloire en poche et 100 à gagner, sont mis à portée "Écho Guerre"
