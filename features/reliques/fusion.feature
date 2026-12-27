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
      | rien après légendaire   | Oriflamme | Légendaire | 3        | Hache Brisée | Commun   | 1        |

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
