# language: fr
Fonctionnalité: Fusionner trois reliques identiques
  Trois exemplaires de la même relique et de la même rareté n'en font plus qu'un,
  d'une rareté supérieure.

  Plan du Scénario: Trois exemplaires donnent la rareté suivante
    Étant donné un inventaire de reliques :
      | relique   | rareté   | niveau | nombre |
      | Oriflamme | <départ> | 0      | 3      |
    Quand la fusion réunit les "Oriflamme" de rareté <départ>
    Alors l'inventaire contient :
      | relique   | rareté    | niveau | nombre |
      | Oriflamme | <arrivée> | 0      | 1      |

    Exemples:
      | départ  | arrivée    |
      | Commun  | Rare       |
      | Rare    | Légendaire |

  Plan du Scénario: Ce qui ne fusionne pas
    Étant donné un inventaire de reliques :
      | relique     | rareté     | niveau | nombre     |
      | <première>  | <rareté 1> | 0      | <nombre 1> |
      | <seconde>   | <rareté 2> | 0      | <nombre 2> |
    Alors aucune fusion n'est proposée

    Exemples:
      | cas                     | première  | rareté 1   | nombre 1 | seconde      | rareté 2 | nombre 2 |
      | deux ne suffisent pas   | Oriflamme | Commun     | 2        | Hache Brisée | Commun   | 1        |
      | deux raretés mélangées  | Oriflamme | Commun     | 2        | Oriflamme    | Rare     | 1        |
      | rien ne fond seul après légendaire | Oriflamme | Légendaire | 3        | Hache Brisée | Commun   | 1        |

  Scénario: Ranger le sac fusionne les triples sans geste, jusqu'au bout de la cascade
    Étant donné un inventaire de reliques :
      | relique   | rareté | niveau | nombre |
      | Oriflamme | Rare   | 0      | 2      |
      | Oriflamme | Commun | 0      | 2      |
    Quand une relique "Oriflamme" commune arrive dans un sac de 30 places
    Alors l'inventaire contient :
      | relique   | rareté     | niveau | nombre |
      | Oriflamme | Légendaire | 0      | 1      |

  Scénario: Une relique forgée ne fusionne jamais sans geste
    Étant donné un inventaire de reliques :
      | relique   | rareté | niveau | nombre |
      | Oriflamme | Commun | 4      | 1      |
      | Oriflamme | Commun | 2      | 1      |
      | Oriflamme | Commun | 0      | 2      |
    Alors aucune fusion n'est proposée
    Quand une relique "Oriflamme" commune arrive dans un sac de 30 places
    Alors l'inventaire contient :
      | relique   | rareté | niveau | nombre |
      | Oriflamme | Commun | 4      | 1      |
      | Oriflamme | Commun | 2      | 1      |
      | Oriflamme | Rare   | 0      | 1      |

  @navigateur
  Scénario: Une fusion qui donne une légendaire compte pour les succès
    Étant donné la fusion attend trois "Oriflamme" rares à l'inventaire
    Quand le jeu est ouvert
    Alors la fusion a porté au compte des succès 4 reliques trouvées et 1 relique légendaire

  @navigateur
  Scénario: La fusion du butin de boss se lit dans la transition
    Étant donné la fusion attend une troisième "Lame Rouillée" commune au prochain boss
    Quand le jeu est ouvert
    Et le butin suivant est joué d'avance
    Alors la fusion "Lame Rouillée : Commun → Rare" s'annonce dans la transition de zone
    Et l'inventaire enregistré compte 1 "Lame Rouillée" rare et 0 commune

  @navigateur
  Scénario: La fusion faite onglet caché s'annonce au retour
    Étant donné la fusion attend une troisième "Lame Rouillée" commune au prochain boss
    Quand le jeu est ouvert
    Et le butin suivant est joué d'avance
    Et la fusion se joue pendant que l'onglet est caché
    Alors la fusion "Lame Rouillée : Commun → Rare" s'annonce au retour

  @navigateur
  Scénario: La fusion au chargement se lit dans un résumé, une seule fois
    Étant donné la fusion attend à l'inventaire trois "Lame Rouillée" communes et trois "Oriflamme" communes
    Quand le jeu est ouvert
    Alors la fusion "et 1 autre fusion" se lit dans le résumé du rangement
    Quand je relance le jeu
    Alors la fusion ne laisse aucun résumé du rangement

  @navigateur
  Scénario: La fusion née d'un échange se lit dans le sac
    Étant donné la fusion attend la relique portée "Lame Rouillée" commune, deux copies au sac et une "Hache Brisée" rare
    Quand le jeu est ouvert
    Et la relique du sac "Hache Brisée" est touchée
    Alors la fusion "Lame Rouillée : Commun → Rare" se lit dans le sac et la ligne "Lame Rouillée" s'illumine

  @navigateur
  Plan du Scénario: La fusion faite sous une fenêtre s'annonce à sa fermeture
    Étant donné la fusion attend une troisième "Lame Rouillée" commune à un boss qui tient quelques secondes
    Quand le jeu est ouvert
    Et le butin suivant est joué d'avance
    Et la fusion se joue pendant que la fenêtre "<fenêtre>" reste ouverte
    Alors la fusion "Lame Rouillée : Commun → Rare" s'annonce à la fermeture

    Exemples:
      | fenêtre  |
      | Réglages |
      | Stats    |

  @navigateur
  Scénario: La fusion d'une carte du Conseil attend que le gain soit refermé
    Étant donné le Conseil attend avec la carte "Une chapelle en ruine" et un camp sans armée à 100 or
    Et la fusion attend deux copies de "Lame Rouillée" communes au sac
    Et le jeu est ouvert
    Et le butin suivant est joué d'avance
    Quand j'ouvre l'écran "Conseil"
    Et je clique sur "Fouiller"
    Alors la fusion attend que le gain du Conseil soit refermé
    Quand je clique sur "Continuer"
    Alors la fusion "Lame Rouillée : Commun → Rare" s'annonce à la fermeture

  @navigateur
  Scénario: Trois légendaires déjà au sac ne fondent pas au chargement, elles se proposent
    Étant donné la fusion attend 3 "Hache Brisée" légendaires au sac
    Quand le jeu est ouvert
    Alors le bouton du sac de reliques annonce la mythique
    Et l'inventaire enregistré compte 3 "Hache Brisée" légendaires et 0 mythique
    Quand le sac de reliques est ouvert
    Alors la fusion mythique de "Hache Brisée" est proposée avec sa règle "l'ennemi ne reprend que la moitié de ses forces"

  @navigateur
  Scénario: Deux légendaires ne proposent rien
    Étant donné la fusion attend 2 "Hache Brisée" légendaires au sac
    Quand le jeu est ouvert
    Et le sac de reliques est ouvert
    Alors aucune fusion mythique n'est proposée au sac

  @navigateur
  Scénario: Un toucher fond les trois, joue la scène, et un rechargement ne perd rien
    Étant donné la fusion attend 3 "Hache Brisée" légendaires au sac
    Quand le jeu est ouvert
    Et la fusion mythique de "Hache Brisée" est touchée
    Alors la fusion joue la scène de "Hache Brisée" et son pouvoir "La plaie ouverte"
    Quand je relance le jeu
    Alors l'inventaire enregistré compte 0 "Hache Brisée" légendaire et 1 mythique
    Et le bouton du sac de reliques n'annonce plus la mythique

  @navigateur
  Scénario: La scène de la fusion se referme seule
    Étant donné la fusion attend 3 "Hache Brisée" légendaires au sac
    Quand le jeu est ouvert
    Et la fusion mythique de "Hache Brisée" est touchée
    Alors la fusion joue la scène de "Hache Brisée" et son pouvoir "La plaie ouverte"
    Et la fusion laisse la scène se refermer

  @navigateur
  Scénario: Un double toucher n'en consomme pas six
    Étant donné la fusion attend 6 "Hache Brisée" légendaires au sac
    Quand le jeu est ouvert
    Et la fusion mythique de "Hache Brisée" est touchée deux fois
    Alors l'inventaire enregistré compte 3 "Hache Brisée" légendaires et 1 mythique

  @navigateur
  Scénario: Deux touchers rapides au même endroit ne fondent pas la proposition suivante
    Étant donné la fusion attend 3 "Hache Brisée" légendaires et 3 "Lame Rouillée" légendaires au sac
    Quand le jeu est ouvert
    Et la fusion mythique en tête du sac est touchée deux fois au même endroit
    Alors l'inventaire enregistré compte en tout 1 mythique et 3 légendaires

  @navigateur
  Scénario: La scène de la fusion prend les touchers
    Étant donné la fusion attend 3 "Hache Brisée" légendaires et 3 "Lame Rouillée" légendaires au sac
    Quand le jeu est ouvert
    Et la fusion mythique de "Hache Brisée" est touchée
    Alors la fusion couvre le sac tant que sa scène joue

  @navigateur
  Scénario: Une seconde fusion attend la fin de la scène
    Étant donné la fusion attend 3 "Hache Brisée" légendaires et 3 "Lame Rouillée" légendaires au sac
    Quand le jeu est ouvert
    Et la fusion mythique de "Hache Brisée" est touchée
    Et la fusion mythique de "Lame Rouillée" est activée pendant la scène
    Alors l'inventaire enregistré compte en tout 1 mythique et 3 légendaires
    Et la fusion laisse la scène se refermer
    Quand la fusion mythique de "Lame Rouillée" est touchée
    Alors l'inventaire enregistré compte en tout 2 mythiques et 0 légendaire

  @navigateur
  Scénario: La mythique prend le niveau et la place de la légendaire portée
    Étant donné la relique "Hache Brisée" légendaire à +12 est équipée
    Et la fusion attend 3 "Hache Brisée" légendaires au sac
    Quand le jeu est ouvert
    Et la fusion mythique de "Hache Brisée" est touchée
    Alors la relique mythique "Hache Brisée" est portée à +12
    Et l'inventaire enregistré compte 1 "Hache Brisée" légendaire et 0 mythique
    Et la relique portée dit "La plaie ouverte"
    Et la fusion ne compte aucune relique légendaire de plus

  @navigateur
  Scénario: Une autre relique portée ne change pas, la mythique attend au sac
    Étant donné la relique "Lame Rouillée" légendaire à +2 est équipée
    Et la fusion attend 3 "Hache Brisée" légendaires au sac
    Quand le jeu est ouvert
    Et la fusion mythique de "Hache Brisée" est touchée
    Alors la relique portée à l'écran reste "Lame Rouillée"
    Et la relique mythique "Hache Brisée" attend au sac à +0

  @navigateur
  Scénario: La carte prévient quand une copie forgée y passe
    Étant donné la fusion attend 3 "Hache Brisée" légendaires au sac, dont une à +7
    Quand le jeu est ouvert
    Et le sac de reliques est ouvert
    Alors la fusion mythique de "Hache Brisée" est proposée avec sa règle "la mythique naît à +7"
    Quand la fusion mythique de "Hache Brisée" est touchée
    Alors la relique mythique "Hache Brisée" attend au sac à +7

  @navigateur
  Scénario: Sacrifier une des trois retire la proposition
    Étant donné la relique "Hache Brisée" légendaire à +0 est équipée
    Et la fusion attend 3 "Hache Brisée" légendaires au sac
    Quand le jeu est ouvert
    Et le sac de reliques est ouvert
    Et la fusion sacrifie deux de ces copies
    Alors aucune fusion mythique n'est proposée au sac

  @navigateur
  Scénario: La mythique déjà portée, trois légendaires ne proposent rien
    Étant donné la relique "Hache Brisée" mythique à +0 est équipée
    Et la fusion attend 3 "Hache Brisée" légendaires au sac
    Quand le jeu est ouvert
    Et le sac de reliques est ouvert
    Alors aucune fusion mythique n'est proposée au sac
    Et le sacrifice de reliques propose "Sacrifier 2 copies"

  @navigateur
  Scénario: Sous le Serment qui les endort, la fusion marche et le panneau dit que le pouvoir dort
    Étant donné la relique "Hache Brisée" légendaire à +0 est équipée
    Et la fusion attend 3 "Hache Brisée" légendaires au sac
    Et la relique portée est jouée en zone 16 sous le Serment des Mains nues
    Quand le jeu est ouvert
    Et la fusion mythique de "Hache Brisée" est touchée
    Alors la relique portée dit "ton Serment le fait dormir"

  @navigateur
  Scénario: Sous le Serment de la Solde, le panneau et le sac disent que le pouvoir dort
    Étant donné la relique "Hache Brisée" mythique à +0 est équipée
    Et la relique portée est jouée en zone 16 sous le Serment de la Solde
    Quand le jeu est ouvert
    Alors la relique portée dit "ton Serment le fait dormir"
    Quand le sac de reliques est ouvert
    Alors le sac de reliques dit sous la relique portée "ton Serment le fait dormir"

  @navigateur
  Scénario: Dans un tour sans armée comptée, le pouvoir de la bannière dort
    Étant donné la relique "Oriflamme" mythique à +0 est équipée
    Et la relique portée est jouée en zone 16
    Quand le jeu est ouvert
    Alors la relique portée dit "dort jusqu'à la zone 21"

  @navigateur
  Scénario: Dans un tour sans sablier, le pouvoir de l'arme dort
    Étant donné la relique "Hache Brisée" mythique à +0 est équipée
    Et la relique portée est jouée en zone 26
    Quand le jeu est ouvert
    Alors la relique portée dit "dort jusqu'à la zone 31"

  @navigateur
  Scénario: Le filtre des mythiques garde les fusions proposées
    Étant donné la fusion attend 3 "Hache Brisée" légendaires au sac
    Quand le jeu est ouvert
    Et le sac de reliques est ouvert
    Et le sac de reliques est filtré sur "Mythique"
    Alors la fusion mythique de "Hache Brisée" est proposée avec sa règle "l'ennemi ne reprend que la moitié de ses forces"

  @navigateur
  Scénario: Avant sa zone, le panneau dit quand le pouvoir se réveille
    Étant donné la relique "Hache Brisée" mythique à +0 est équipée
    Et la relique portée est jouée en zone 4
    Quand le jeu est ouvert
    Alors la relique portée dit "dort jusqu'à la zone 16"
