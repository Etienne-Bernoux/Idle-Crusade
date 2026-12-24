# language: fr
Fonctionnalité: Retrouver sa partie en revenant
  Le jeu se sauvegarde tout seul dans le navigateur. En revenant, on reprend le
  combat là où il en était, sans rien perdre et sans rien gagner au passage.

  Scénario: La progression survit à la fermeture du jeu
    Étant donné une partie où j'ai :
      | Or        | 12345 |
      | Zone      | 4     |
      | Vague     | 9     |
      | Record    | 6     |
      | Gloire    | 88    |
      | Croisades | 2     |
      | Paysans   | 130   |
      | Paladins  | 3     |
    Quand la partie est sauvegardée puis rouverte
    Alors la partie rouverte contient :
      | Or        | 12345 |
      | Zone      | 4     |
      | Vague     | 9     |
      | Record    | 6     |
      | Gloire    | 88    |
      | Croisades | 2     |
      | Paysans   | 130   |
      | Paladins  | 3     |

  Scénario: Les reliques portées et rangées survivent aussi
    Étant donné une partie avec "Oriflamme" équipée à +4 et "Hache Brisée" à l'inventaire
    Quand la partie est sauvegardée puis rouverte
    Alors la partie rouverte a "Oriflamme" équipée à +4 et "Hache Brisée" à l'inventaire

  Scénario: Une première visite commence une partie neuve
    Étant donné aucune sauvegarde sur l'appareil
    Alors la partie rouverte est neuve

  Scénario: Une sauvegarde abîmée ne bloque pas le jeu
    Étant donné une sauvegarde illisible sur l'appareil
    Alors la partie rouverte est neuve

  Plan du Scénario: On reprend à la vague quittée, sans dépasser celles de la zone
    Étant donné une sauvegarde arrêtée à la vague <quittée> de la zone <zone>
    Alors la partie reprend à la vague <reprise>

    Exemples:
      | zone | quittée | reprise |
      | 1    | 7       | 7       |
      | 1    | 14      | 10      |
      | 4    | 14      | 14      |

  Scénario: L'ennemi blessé garde ses blessures
    Étant donné une sauvegarde arrêtée face à un "Orc Brute" à 37 points de vie sur 95
    Alors la partie reprend face à un "Orc Brute" à 37 points de vie sur 95

  Scénario: Un autre ennemi arrive en pleine forme
    Étant donné une sauvegarde arrêtée face à un "Orc Brute" à 37 points de vie sur 95
    Alors la partie reprend face à un "Rat Géant" à 40 points de vie sur 40

  Plan du Scénario: Fermer le jeu ne recharge pas les compétences
    Étant donné une sauvegarde où "<compétence>" se recharge encore <restant> secondes
    Alors la partie reprend avec "<compétence>" prête dans <attente> secondes

    Exemples: Le temps restant est conservé
      | compétence      | restant | attente |
      | Cri de Guerre   | 12      | 12      |
      | Potion de Rage  | 33      | 33      |

    Exemples: Jamais plus que la recharge complète
      | compétence      | restant | attente |
      | Cri de Guerre   | 300     | 25      |
      | Châtiment       | 300     | 75      |

  Scénario: L'attaque annoncée par un boss reste à parer
    Étant donné une sauvegarde arrêtée sur l'annonce "Carapace" à 4 coups de la fin
    Alors la partie reprend sur l'annonce "Carapace" à 4 coups de la fin

  @navigateur
  Scénario: Un paysan tout juste recruté est encore là après un rechargement
    Étant donné la partie en cours est en zone 1 avec 5 000 or et 20 paysans
    Et le jeu est ouvert
    Quand je clique sur "Paysan"
    Alors la partie à l'écran compte 21 paysans
    Quand je relance le jeu
    Alors la partie à l'écran compte 21 paysans
