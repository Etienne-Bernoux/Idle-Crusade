# language: fr
Fonctionnalité: Les règles de tour
  À partir de la zone 11, chaque tour de cinq zones impose sa règle : l'armée
  comptée, puis le sablier, puis les deux à la fois, et le cycle recommence.
  Sous l'armée comptée, une partie seulement des soldats combat : les plus forts
  d'abord, les autres attendent au camp. Sous le sablier, l'ennemi qui n'est pas
  abattu avant la fin du sable reprend ses forces, et le verre suivant dure deux
  fois plus longtemps. Le boss qui ferme un tour à règle paie le Trésor du
  tour : une relique légendaire et un Ban de guerre.

  Plan du Scénario: La règle de l'armée comptée revient un tour sur trois, puis sur deux d'affilée
    Alors la règle de la zone <zone> laisse "<places>" au combat

    Exemples:
      | zone | places        |
      | 10   | tout le monde |
      | 11   | 400 soldats   |
      | 15   | 400 soldats   |
      | 16   | tout le monde |
      | 21   | 1200 soldats  |
      | 26   | 1600 soldats  |
      | 31   | tout le monde |

  Plan du Scénario: La règle du sablier donne à chaque ennemi son temps
    Alors la règle de la zone <zone> retourne le sablier après "<ennemi>" et "<boss>" au boss

    Exemples:
      | zone | ennemi | boss  |
      | 11   | jamais | jamais |
      | 16   | 12 s   | 60 s   |
      | 21   | 12 s   | 60 s   |
      | 26   | jamais | jamais |
      | 31   | 12 s   | 60 s   |

  Scénario: Un sablier vidé revient deux fois plus long
    Alors la règle du sablier de la zone 16 se vide après "12 s, 24 s, 48 s"

  Scénario: Les plus forts partent au combat d'abord
    Alors la règle de la zone 11, sur "3 paladins, 20 champions, 150 chevaliers, 300 soldats, 1000 paysans", aligne "3 paladins, 20 champions, 150 chevaliers, 227 soldats"

  Scénario: Avec moins de soldats que de places, tout le monde combat
    Alors la règle de la zone 11, sur "20 soldats, 100 paysans", aligne "20 soldats, 100 paysans"

  Scénario: Sous un Serment, la règle dort
    Alors la règle de la zone 11 laisse "tout le monde" au combat sous le "Serment du Pèlerin"

  Scénario: Une recrue qui resterait au camp n'est pas achetée toute seule
    Alors la règle de la zone 11, champ plein avec "200 paladins, 200 champions", n'achète aucun "paysan"

  Scénario: Une recrue qui franchit un palier utile est achetée
    Alors la règle de la zone 11, champ plein avec "390 soldats, 399 paysans", achète toute seule un "paysan"

  Plan du Scénario: Seul le boss qui ferme un tour à règle paie le Trésor
    Alors la règle fait du boss de la zone <zone> un boss "<paie>"

    Exemples:
      | zone | paie      |
      | 10   | ordinaire |
      | 14   | ordinaire |
      | 15   | à Trésor  |

  Scénario: Sous un Serment, aucun Trésor
    Alors la règle ne réserve aucun Trésor au boss de la zone 15 sous le "Serment du Pèlerin"

  @navigateur
  Scénario: Le boss de la zone 15 paie le Trésor du tour
    Étant donné la règle d'une partie calée devant le boss de la zone 15
    Et le jeu est ouvert
    Alors l'écran affiche "Trésor du tour : relique légendaire et Ban de guerre !"
    Et l'écran affiche "Toute l'armée revient !"
    Et la règle laisse 1 légendaire dans le sac et lance le Ban

  @navigateur
  Scénario: Au Néant, le Trésor du tour n'a pas de relique
    Étant donné la règle d'une partie calée devant le boss de la zone 15
    Et la règle se joue au Néant
    Et le jeu est ouvert
    Alors l'écran affiche "Trésor du tour : Ban de guerre !"
    Et la règle laisse 0 légendaire dans le sac et lance le Ban

  @navigateur
  Scénario: Sans personne au camp, le Trésor n'annonce aucun retour
    Étant donné la règle d'une partie calée devant le boss de la zone 15 avec "300 paladins"
    Et le jeu est ouvert
    Alors l'écran affiche "Trésor du tour : relique légendaire et Ban de guerre !"
    Et la règle n'annonce aucun retour du camp

  @navigateur
  Scénario: La règle s'annonce quand on entre en zone 11 pendant une absence
    Étant donné la règle d'une partie calée devant le boss de la zone 10
    Et le jeu est ouvert
    Quand la règle commence pendant que le joueur est absent
    Alors l'écran affiche "L'armée comptée : 400 au combat"

  @navigateur
  Scénario: La règle s'annonce quand on charge une partie de la zone 12
    Étant donné la règle d'une partie calée en zone 1 avec "20 paysans"
    Et le jeu est ouvert
    Quand la règle arrive avec le code d'une partie de la zone 12
    Alors l'écran affiche "L'armée comptée : 400 au combat"

  @navigateur
  Scénario: La Croisade vide le camp
    Étant donné la règle d'une partie prête à repartir, les "chevaliers" au camp
    Et le jeu est ouvert
    Quand j'ouvre l'écran "Croisade"
    Et la règle repart après confirmation
    Alors la règle n'a plus personne au camp

  @navigateur
  Scénario: La Légende vide le camp
    Étant donné la règle d'une partie prête à repartir, les "chevaliers" au camp
    Et le jeu est ouvert
    Quand j'ouvre l'écran "Légende"
    Et la règle repart après confirmation
    Alors la règle n'a plus personne au camp

  @navigateur
  Scénario: La règle s'annonce quand la partie commence en zone 11
    Étant donné la règle d'une partie calée en zone 11 avec "3 paladins, 1000 paysans"
    Et le jeu est ouvert
    Alors l'écran affiche "L'armée comptée : 400 au combat"
    Et la règle reste affichée : "400 au combat"
    Et la règle laisse au combat "3 paladins, 397 paysans"

  @navigateur
  Scénario: La règle s'annonce quand le boss de la zone 10 tombe
    Étant donné la règle d'une partie calée devant le boss de la zone 10
    Et le jeu est ouvert
    Alors l'écran affiche "L'armée comptée : 400 au combat"
    Et la règle reste affichée : "400 au combat"

  @navigateur
  Scénario: La règle s'annonce quand l'Avant-garde part dans son tour
    Étant donné la règle d'une partie prête à repartir, déjà allée en zone 16
    Et le jeu est ouvert
    Quand j'ouvre l'écran "Croisade"
    Et la règle attend après le choix de l'Avant-garde
    Alors l'écran affiche "L'armée comptée : 400 au combat"
    Et la règle reste affichée : "400 au combat"

  @navigateur
  Scénario: Un jeton touché envoie sa troupe au camp, un second toucher la rappelle
    Étant donné la règle d'une partie calée en zone 11 avec "150 chevaliers, 600 soldats, 100 paysans"
    Et le jeu est ouvert
    Quand le jeton "chevalier" est touché
    Alors le jeton "chevalier" montre "0" au combat et "150" au camp
    Et le jeton "soldat" montre "400" au combat et "200" au camp
    Et le jeton annonce la force de l'armée
    Quand le jeton "chevalier" est touché
    Alors le jeton "chevalier" montre "150" au combat et "0" au camp

  @navigateur
  Scénario: La dernière troupe au combat refuse le camp
    Étant donné la règle d'une partie calée en zone 11 avec "20 chevaliers"
    Et le jeu est ouvert
    Quand le jeton "chevalier" est touché
    Alors le jeton "chevalier" refuse le camp
    Et le jeton "chevalier" montre "20" au combat et "0" au camp

  @navigateur
  Scénario: Le choix du camp est gardé au rechargement
    Étant donné la règle d'une partie calée en zone 11 avec "150 chevaliers, 600 soldats"
    Et le jeu est ouvert
    Quand le jeton "chevalier" est touché
    Et je relance le jeu
    Alors le jeton "chevalier" montre "0" au combat et "150" au camp

  @navigateur
  Scénario: Passé le tour compté, les jetons disparaissent
    Étant donné la règle d'une partie calée en zone 16 avec "150 chevaliers, 600 soldats"
    Et le jeu est ouvert
    Alors la règle reste affichée : "12 s par ennemi"
    Et le jeton n'est plus proposé

  @navigateur
  Scénario: Sous un Serment, ni pastille ni camp
    Étant donné la règle d'une partie calée en zone 11 avec "3 paladins, 1000 paysans"
    Et la règle est tue par un serment
    Et le jeu est ouvert
    Alors la règle laisse au combat "3 paladins, 1000 paysans"
    Et la règle n'affiche rien
    Et le jeton n'est plus proposé

  @navigateur
  Scénario: Le sablier s'annonce quand le boss de la zone 15 tombe
    Étant donné la règle d'une partie calée devant le boss de la zone 15
    Et le jeu est ouvert
    Alors l'écran affiche "Le sablier : 12 s par ennemi"
    Et la règle reste affichée : "12 s par ennemi"
    Et le sablier de la règle compte au plus "12 s"

  @navigateur
  Scénario: Le cinquième tour affiche ses deux règles
    Étant donné la règle d'une partie calée en zone 21 avec "3 paladins, 2000 paysans"
    Et le jeu est ouvert
    Alors la règle reste affichée : "1 200 au combat · ⌛ 12 s"
    Et le sablier de la règle compte au plus "12 s"
    Et la règle laisse au combat "3 paladins, 1197 paysans"

  @navigateur
  Scénario: Sous un Serment, aucun sablier
    Étant donné la règle d'une partie calée en zone 16 avec "10 paysans"
    Et la règle est tue par un serment
    Et le jeu est ouvert
    Alors la règle n'affiche rien
    Et le sablier de la règle n'est pas là

  @navigateur
  Scénario: Un sablier vidé rend à l'ennemi toute sa vie et double
    Étant donné la règle d'une partie entamée en zone 16 avec "10 paysans"
    Et le jeu est ouvert, horloge du sablier en main
    Quand le sablier de la règle s'écoule pendant 13 secondes
    Alors l'écran affiche "Le sable est écoulé ! L'ennemi reprend des forces."
    Et le sablier de la règle voit l'ennemi reprendre ses forces
    Et le sablier de la règle est marqué "×2"

  @navigateur
  Scénario: Un rattrapage à travers la zone 16 ne relance jamais un ennemi
    Étant donné la règle d'une partie entamée en zone 16 avec "10 paysans"
    Et le jeu est ouvert, horloge du sablier en main
    Quand le sablier de la règle saute 3 minutes d'absence
    Alors le sablier de la règle voit l'ennemi garder ses blessures
    Et le sablier de la règle affiche "12 s"
    Et le sablier de la règle n'est pas doublé

  @navigateur
  Scénario: Dans un onglet caché, le sable ne coule pas
    Étant donné la règle d'une partie entamée en zone 16 avec "10 paysans"
    Et le jeu est ouvert, horloge du sablier en main
    Quand le sablier de la règle attend 40 secondes dans un onglet caché
    Alors le sablier de la règle voit l'ennemi garder ses blessures
    Et le sablier de la règle affiche "12 s"
    Et le sablier de la règle n'est pas doublé

  @navigateur
  Plan du Scénario: Une fenêtre ouverte arrête le sable
    Étant donné la règle d'une partie entamée en zone 16 avec "10 paysans"
    Et le jeu est ouvert, horloge du sablier en main
    Quand la règle attend 30 secondes derrière la fenêtre "<fenêtre>"
    Alors le sablier de la règle n'est pas doublé
    Et le sablier de la règle reprend une fois la fenêtre fermée

    Exemples:
      | fenêtre      |
      | Réglages     |
      | Statistiques |
      | Sac          |

  @navigateur
  Scénario: Un sablier vidé devant un boss efface ses annonces
    Étant donné la règle d'une partie entamée contre le boss de la zone 16, deux annonces passées
    Et le jeu est ouvert, horloge du sablier en main
    Quand le sablier de la règle s'écoule pendant 62 secondes
    Alors le sablier de la règle voit l'ennemi reprendre ses forces
    Et le sablier de la règle a oublié les annonces du boss
    Et le sablier de la règle est marqué "×2"

  @navigateur
  Scénario: Un ennemi doré le reste quand le sablier se vide
    Étant donné la règle d'une partie entamée en zone 16 avec "10 paysans"
    Et la règle rend cet ennemi doré
    Et le jeu est ouvert
    Quand le sablier de la règle coule en temps réel pendant 14 secondes
    Alors le sablier de la règle est marqué "×2"
    Et le sablier de la règle laisse à l'ennemi son or

  @navigateur
  Scénario: Recharger rend un sablier neuf et garde les blessures
    Étant donné la règle d'une partie entamée en zone 16 avec "10 paysans"
    Et le jeu est ouvert, horloge du sablier en main
    Quand le sablier de la règle s'écoule pendant 8 secondes
    Et je relance le jeu
    Alors le sablier de la règle affiche "12 s"
    Et le sablier de la règle voit l'ennemi garder ses blessures

  @navigateur
  Scénario: Sans animations, le sablier ne tremble pas mais prévient
    Étant donné la règle d'une partie entamée en zone 16 avec "10 paysans"
    Et le jeu est ouvert, horloge du sablier en main
    Et la règle se joue sans animations
    Quand le sablier de la règle s'écoule pendant 10 secondes
    Alors le sablier de la règle presse sans trembler
    Quand le sablier de la règle s'écoule pendant 3 secondes
    Alors l'écran affiche "Le sable est écoulé ! L'ennemi reprend des forces."

  @navigateur
  Scénario: Passé la zone 11, le carrefour propose le col étroit
    Étant donné la règle d'une partie calée devant le boss de la zone 11 avec "900 paladins"
    Et le jeu est ouvert
    Quand la règle offre le carrefour et le col est pris
    Alors la règle reste affichée : "350 au combat"
    Et la règle garde la voie "Le col étroit" près de la zone

  @navigateur
  Scénario: Sous un Serment, pas de col étroit
    Étant donné la règle d'une partie calée devant le boss de la zone 11 avec "900 paladins"
    Et la règle est tue par un serment
    Et le jeu est ouvert
    Alors la règle n'offre pas le col au carrefour

  @navigateur
  Scénario: Au Néant, pas de col étroit
    Étant donné la règle d'une partie calée devant le boss de la zone 11 avec "900 paladins"
    Et la règle se joue au Néant
    Et le jeu est ouvert
    Alors la règle n'offre pas le col au carrefour

  @navigateur
  Scénario: Par le col, le boss lâche une relique légendaire
    Étant donné la règle d'une partie calée devant le boss de la zone 12 avec "900 paladins"
    Et la règle passe par le col
    Et le jeu est ouvert
    Alors la règle laisse 1 légendaire dans le sac

  @navigateur
  Scénario: Devant le boss qui ferme le tour, pas de col étroit
    Étant donné la règle d'une partie calée devant le boss de la zone 14 avec "900 paladins"
    Et le jeu est ouvert
    Alors la règle n'offre pas le col au carrefour

  @navigateur
  Scénario: Un sablier vidé rend au boss affaibli sa vie de départ, pas sa vie pleine
    Étant donné la règle d'une partie au boss de la zone 16 affaibli par 2 reliques portées
    Et le jeu est ouvert, horloge du sablier en main
    Quand le sablier de la règle s'écoule pendant 62 secondes
    Alors le sablier de la règle voit l'ennemi revenir à 98 % de sa vie
    Et le sablier de la règle est marqué "×2"


  Plan du Scénario: La plaie ouverte ne rend à l'ennemi que la moitié des forces perdues
    Alors la règle de la plaie, sur un ennemi parti à 1000 et tombé à <reste>, le remonte à <vie>

    Exemples:
      | reste | vie |
      | 400   | 700 |
      | 100   | 550 |

  Plan du Scénario: Le sable gardé passe à moitié au verre suivant, trente battements au plus
    Alors la règle du sablier gardé, avec <reste> battements restants, ajoute <gardes> au verre suivant

    Exemples:
      | reste | gardes |
      | 10    | 5      |
      | 70    | 30     |

  @navigateur
  Scénario: Avec la plaie ouverte, un sablier vidé ne rend que la moitié des forces
    Étant donné la règle d'une partie entamée en zone 16 avec "10 paysans"
    Et la règle porte une relique mythique à l'emplacement "arme"
    Et le jeu est ouvert, horloge du sablier en main
    Quand le sablier de la règle s'écoule pendant 13 secondes
    Alors l'écran affiche "La plaie reste ouverte !"
    Et le sablier de la règle voit l'ennemi revenir à 75 % de sa vie
    Et le sablier de la règle montre la part perdue pour de bon
    Et le sablier de la règle est marqué "×2"

  @navigateur
  Scénario: Le sable gelé s'arrête pendant une faille
    Étant donné la règle d'une partie au boss de la zone 16 qui lance sa carapace
    Et la règle porte une relique mythique à l'emplacement "armure"
    Et le jeu est ouvert, horloge du sablier en main
    Quand le sablier de la règle attend la faille ouverte par la percée
    Alors le sablier de la règle est gelé et ne bouge pas tant que la faille dure
    Et le sablier de la règle reprend après la faille

  @navigateur
  Scénario: Le sable gardé agrandit le verre de l'ennemi suivant
    Étant donné la règle d'une partie entamée en zone 16 avec "10 paysans"
    Et la règle n'a plus qu'un point de vie à abattre
    Et la règle porte une relique mythique à l'emplacement "amulette"
    Et le jeu est ouvert, horloge du sablier en main
    Quand le sablier de la règle s'écoule pendant 2 secondes
    Alors l'écran affiche "+6 s"
    Et le sablier de la règle compte au plus "18 s"
    Et le sablier de la règle n'est pas doublé
    Quand le sablier de la règle s'écoule pendant 3 secondes
    Alors le sablier de la règle ne rappelle plus le sable gardé
    Quand le sablier de la règle s'écoule pendant 16 secondes
    Alors le sablier de la règle est marqué "×2"
    Quand je relance le jeu
    Alors le sablier de la règle affiche "12 s"

  @navigateur
  Scénario: Le sable gardé ne sert qu'une fois pendant une absence
    Étant donné la règle d'une partie entamée en zone 16 avec "30000000 champions"
    Et la règle n'a plus qu'un point de vie à abattre
    Et la règle porte une relique mythique à l'emplacement "amulette"
    Et le jeu est ouvert, horloge du sablier en main
    Quand le sablier de la règle s'écoule pendant 2 secondes
    Et le sablier de la règle saute 2 minutes d'absence
    Alors le sablier de la règle compte un verre sans sable gardé

  Plan du Scénario: La bannière mythique appelle cent places de plus par tour à règle
    Alors la règle de la zone <zone>, sous la bannière mythique, laisse <places> places au combat

    Exemples:
      | zone | places |
      | 11   | 500    |
      | 16   | 0      |
      | 21   | 1500   |
      | 26   | 2000   |

  Scénario: Le col étroit resserre le camp, pas les places de la bannière
    Alors la règle de la zone 12, par le col et sous la bannière mythique, laisse 450 places au combat

  @navigateur
  Scénario: La bannière mythique du sac appelle cent soldats de plus, et les renvoie quand elle repart
    Étant donné la règle d'une partie calée en zone 12 avec "700 paysans"
    Et la règle garde une bannière mythique dans le sac
    Et le jeu est ouvert
    Alors la règle reste affichée : "400 au combat"
    Quand la règle porte la bannière "Mythique" tirée du sac
    Alors la règle reste affichée : "500 au combat +100"
    Et le jeton annonce "500 / 700" au total
    Quand la règle porte la bannière "Légendaire" tirée du sac
    Alors la règle reste affichée : "400 au combat"
    Et le jeton annonce "400 / 700" au total

  @navigateur
  Scénario: La zone 11 annonce les places de la bannière mythique
    Étant donné la règle d'une partie calée en zone 11 avec "700 paysans"
    Et la règle porte une relique mythique à l'emplacement "banniere"
    Et le jeu est ouvert
    Alors l'écran affiche "L'armée comptée : 500 au combat"
    Et le jeton annonce "500 / 700" au total

  @navigateur
  Scénario: Sous un Serment, ni règle ni places en plus
    Étant donné la règle d'une partie calée en zone 18 avec "700 paysans"
    Et la règle est tue par un serment
    Et la règle porte une relique mythique à l'emplacement "banniere"
    Et le jeu est ouvert
    Alors la règle n'affiche rien
