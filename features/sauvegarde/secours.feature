# language: fr
Fonctionnalité: Récupérer sa partie quand le jeu ne s'ouvre plus
  Une page de secours, ouverte par sa propre adresse, ne lance pas le jeu.
  Elle donne le code de chaque partie et peut repasser l'achat à ×1.

  Scénario: Le code de secours recharge la partie
    Étant donné une partie où j'ai :
      | Or   | 12345 |
      | Zone | 340   |
    Quand le code de secours de cette partie est copié puis collé
    Alors la partie rouverte contient :
      | Or   | 12345 |
      | Zone | 340   |

  Scénario: Une sauvegarde illisible est montrée telle quelle
    Étant donné une sauvegarde illisible sur l'appareil
    Alors la partie 1 est donnée telle quelle sur la page de secours

  Scénario: La partie repasse à l'achat ×1 sans rien perdre
    Étant donné une partie réglée sur l'achat MAX avec 12345 or
    Quand la partie repasse à ×1 depuis la page de secours
    Alors la partie rouverte achète en ×1 et garde 12345 or
