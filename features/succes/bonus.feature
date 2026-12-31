# language: fr
Fonctionnalité: Ce que rapportent les succès
  Chaque succès a une rareté et donne un petit bonus définitif aux dégâts, à
  l'or, aux reliques ou à la Gloire. Les bonus se multiplient entre eux.

  Scénario: Une partie neuve n'a aucun des 235 succès
    Alors le compteur des succès affiche "0 / 235"
    Et les succès multiplient les dégâts par 1, l'or par 1, les reliques par 1 et la Gloire par 1

  Plan du Scénario: Les quatre raretés de succès
    Alors <nombre> succès sont de rareté "<rareté>" et affichent "<bonus>"

    Exemples:
      | rareté     | nombre | bonus  |
      | Commun     | 98     | ×1,002 |
      | Rare       | 59     | ×1,005 |
      | Légendaire | 57     | ×1,010 |
      | Mythique   | 21     | ×1,020 |

  Plan du Scénario: Plus le palier est haut, plus le succès est rare
    Alors le succès "<succès>" est de rareté "<rareté>"

    Exemples:
      | succès           | rareté     |
      | Paysan ×10       | Commun     |
      | Paysan ×100      | Rare       |
      | Paysan ×225      | Légendaire |
      | Paysan ×400      | Mythique   |
      | Zone 50          | Mythique   |
      | 1,0 Z or amassés | Mythique   |

  Plan du Scénario: Chaque succès renforce une seule chose
    Étant donné les succès obtenus "<succès>"
    Alors les succès multiplient les dégâts par <dégâts>, l'or par <or>, les reliques par <reliques> et la Gloire par <Gloire>

    Exemples:
      | succès      | dégâts | or    | reliques | Gloire |
      | Paysan ×10  | 1,002  | 1     | 1        | 1      |
      | 10 vagues   | 1      | 1,002 | 1        | 1      |
      | 1 relique   | 1      | 1     | 1,002    | 1      |
      | 1 Croisade  | 1      | 1     | 1        | 1,002  |

  Scénario: Les bonus de deux succès se multiplient
    Étant donné les succès obtenus "Paysan ×10 ; Soldat ×10"
    Alors les succès multiplient les dégâts par 1,004004, l'or par 1, les reliques par 1 et la Gloire par 1

  Scénario: Le catalogue complet des succès reste un bonus modéré
    Étant donné tous les succès obtenus
    Alors le compteur des succès affiche "235 / 235"
    Et le résumé des succès affiche "×1,851 dégâts ; ×1,305 or ; ×1,311 reliques ; ×1,377 Gloire"

  Scénario: Un seul succès commun montre déjà son gain
    Étant donné les succès obtenus "Paysan ×10"
    Alors le résumé des succès affiche "×1,002 dégâts ; ×1 or ; ×1 reliques ; ×1 Gloire"

  Scénario: Un palier à un s'écrit au singulier
    Alors les succès à un s'intitulent "1 boss ; 1 relique ; 1 légendaire ; 1 forge ; 1 fusion ; 1 Croisade ; 1 Légende ; 1 nœud ; 1 point de Légende ; 1 amélioration ; 1 famille au complet ; 1 troupe légendaire"

  Scénario: Un succès acquis le reste et n'est pas annoncé deux fois
    Étant donné les succès obtenus "Paysan ×10"
    Quand le compteur de succès "Paysans" est à 10
    Alors les succès obtenus sont ""
    Quand le compteur de succès "Paysans" est à 0
    Alors le compteur des succès affiche "1 / 235"

  @navigateur
  Scénario: Recruter le dixième paysan annonce le succès et met le compteur à jour
    Étant donné une armée de 9 paysans pour les succès
    Et le jeu est ouvert
    Alors le bouton des succès affiche "0/235"
    Quand je clique sur "Paysan"
    Alors le succès annoncé à l'écran est "Paysan ×10"
    Et le bouton des succès affiche "1/235"

  @navigateur
  Scénario: Un succès gagné en jouant compte sans recharger le jeu
    Étant donné une armée de 9 paysans pour les succès
    Et le jeu est ouvert
    Alors la fenêtre des succès annonce "Aucun bonus"
    Quand je clique sur "Paysan"
    Alors la fenêtre des succès annonce "×1,002"

  @navigateur
  Scénario: Ouvrir une partie avancée crédite les succès sans rafale d'annonces
    Étant donné une armée de 100 paysans pour les succès
    Et le jeu est ouvert
    Alors le bouton des succès affiche "4/235"
    Et aucun succès n'est annoncé à l'écran
