# language: fr
Fonctionnalité: Un onglet endormi rattrape son retard, un jeu fermé ne produit rien
  Tant que le jeu reste ouvert, même en arrière-plan, l'armée continue : le temps
  manqué est joué d'un coup au réveil. Jeu fermé, rien n'avance.

  @navigateur
  Scénario: Un sommeil de moins d'une minute rattrape l'or et l'annonce en un seul message
    Étant donné le rattrapage attend un camp de 20 paysans
    Et le jeu est ouvert
    Quand le rattrapage suit 30 secondes de sommeil de l'onglet
    Alors le rattrapage annonce en un seul message tout l'or gagné
    Et le rattrapage n'affiche aucun résumé d'absence

  @navigateur
  Scénario: Après une minute d'absence, un résumé attend le joueur
    Étant donné le rattrapage attend un camp de 20 paysans
    Et le jeu est ouvert
    Quand le rattrapage suit 1 minute de sommeil de l'onglet
    Alors le rattrapage résume l'absence : or gagné, ennemis vaincus
    Et le rattrapage laisse son résumé jusqu'à ce qu'il soit fermé

  @navigateur
  Scénario: Un onglet resté en arrière-plan résume aussi au retour
    Étant donné le rattrapage attend un camp de 20 paysans
    Et le jeu est ouvert
    Quand le rattrapage suit 2 minutes en arrière-plan, battement après battement
    Alors le rattrapage résume l'absence : or gagné, ennemis vaincus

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
