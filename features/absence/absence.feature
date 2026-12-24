# language: fr
Fonctionnalité: Un onglet endormi rattrape son retard, un jeu fermé ne produit rien
  Tant que le jeu reste ouvert, même en arrière-plan, l'armée continue : le temps
  manqué est joué d'un coup au réveil. Jeu fermé, rien n'avance.

  @navigateur
  Scénario: Un onglet endormi rattrape l'or manqué et l'annonce en une fois
    Étant donné le rattrapage attend un camp de 20 paysans
    Et le jeu est ouvert
    Quand le rattrapage suit 1 minute de sommeil de l'onglet
    Alors le rattrapage annonce en un seul message tout l'or gagné

  @navigateur
  Scénario: Les boss vaincus pendant le sommeil ouvrent les zones et laissent leurs reliques
    Étant donné le rattrapage attend un camp de 500 paysans
    Et le jeu est ouvert
    Quand le rattrapage suit 10 minutes de sommeil de l'onglet
    Alors le rattrapage a dépassé la zone "Forêt Sombre"
    Et le rattrapage a rangé des reliques à l'inventaire

  @navigateur
  Scénario: Dormir dans un onglet ouvert ne réunit pas le Conseil
    Étant donné le rattrapage attend un camp de 20 paysans
    Et le jeu est ouvert
    Quand le rattrapage suit 120 minutes de sommeil de l'onglet
    Alors le rattrapage n'a fait attendre aucune décision

  @navigateur
  Scénario: Un jeu fermé ne rapporte pas d'or
    Étant donné l'absence a duré 2 heures, jeu fermé, avec 5 000 or et 1 paysan
    Et le jeu est ouvert
    Alors l'absence a laissé la bourse à 5 000 or quand le combat reprend
