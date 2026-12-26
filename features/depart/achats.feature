# language: fr
Fonctionnalité: Ce que la prochaine Croisade permettra d'acheter
  L'écran de Croisade montre sous « Maintenant à ta portée » ce que la Gloire à
  gagner ouvre, et que la Gloire en poche ne suffisait pas à payer.

  Scénario: Seul le nœud suivant est annoncé, pas toute la suite
    Alors au départ, avec 0 Gloire en poche et 1000 à gagner, sont mis à portée "Cierge de Croisade"

  Scénario: Ce qu'on peut déjà payer n'est pas annoncé
    Étant donné un départ avec le Cierge de Croisade déjà acquis
    Alors au départ, avec 12 Gloire en poche et 40 à gagner, sont mis à portée "Adoubement du Champion, Intendant de l'Ost"

  Scénario: Ce qui reste trop cher n'est pas annoncé
    Alors au départ, avec 0 Gloire en poche et 4 à gagner, sont mis à portée ""

  Scénario: Un Écho devenu payable est annoncé
    Étant donné un départ avec la branche "Guerre" complète
    Alors au départ, avec 900 Gloire en poche et 100 à gagner, sont mis à portée "Écho Guerre"
