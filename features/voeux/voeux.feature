# language: fr
Fonctionnalité: Les Pierres de Vœu
  Un Vœu change une règle du jeu contre un renoncement. On en prend un seul au
  départ d'une Croisade, et il rapporte moitié plus de Gloire.

  Plan du Scénario: Chaque Vœu dit ce qu'on abandonne et ce qu'on reçoit
    Alors le vœu "<vœu>" annonce le renoncement "<renoncement>"
    Et le vœu "<vœu>" annonce la contrepartie "<contrepartie>"

    Exemples:
      | vœu             | renoncement                                                         | contrepartie                                                 |
      | Vœu de Pauvreté | Ton or est divisé par 5                                             | Les boss lâchent 1 relique de plus, et elles sont 2 crans plus rares |
      | Vœu de Silence  | Tu ne peux plus lancer de compétences — et les boss n'annoncent plus rien | Leurs effets deviennent permanents, à 20 % de leur force                   |
      | Vœu de Fer      | Un seul emplacement de relique                                      | Son effet compte ×2,5, et tes trouvailles montent d'un cran  |

  Scénario: Le Vœu de Pauvreté divise l'or et enrichit les boss
    Alors le vœu "Vœu de Pauvreté" laisse 0,2 fois l'or, ajoute 1 relique par boss et monte la rareté de 2 crans

  Scénario: Le Vœu de Silence coupe les compétences et garde un cinquième de leurs effets
    Alors le vœu "Vœu de Silence" interdit de lancer les compétences et garde 20 pour cent de leurs effets

  Scénario: Sous Silence, chaque compétence agit à un cinquième, l'armure ignorée comprise
    Alors le vœu "Vœu de Silence" donne en permanence dégâts ×1,2, or ×1,4, 8 points de critique et 20 % d'armure ignorée

  Scénario: Sous Silence, le Châtiment acquis donne aussi un cinquième de sa frappe
    Alors le vœu "Vœu de Silence" avec "Foudre du Ciel" multiplie les dégâts par 1,2384

  Scénario: Le Vœu de Fer concentre tout sur un seul emplacement
    Alors le vœu "Vœu de Fer" laisse 1 emplacement, multiplie son effet par 2,5 et monte la rareté de 1 cran

  Plan du Scénario: Tout Vœu rapporte moitié plus de Gloire
    Alors le vœu "<vœu>" multiplie la Gloire par 1,5

    Exemples:
      | vœu             |
      | Vœu de Pauvreté |
      | Vœu de Silence  |
      | Vœu de Fer      |

  Scénario: Partir sans Vœu ne change rien
    Alors le vœu absent laisse l'or, le butin, les compétences et la Gloire intacts

  @navigateur
  Scénario: Sous le Vœu de Silence, les boutons se voient muets
    Étant donné le vœu "Vœu de Silence" est tenu par une armée
    Et le jeu est ouvert
    Alors le vœu rend le bouton "Cri de Guerre" muet, et le bouton l'écrit
