# language: fr
Fonctionnalité: Affronter un boss
  Le boss est la dernière vague de la zone. Le battre ouvre la zone suivante et
  rapporte une relique.

  @navigateur
  Scénario: Après la dernière vague ordinaire vient le boss
    Étant donné le boss de la zone 1 attend derrière la vague 9
    Et le jeu est ouvert
    Alors l'écran affiche "Vague 9 / 10"
    Quand au boss, je porte un coup
    Alors l'écran affiche "BOSS · Roi Gobelin"

  @navigateur
  Scénario: Battre le boss ouvre la zone suivante et donne une relique
    Étant donné le boss de la zone 1 n'a plus que 1 point de vie
    Et le jeu est ouvert
    Quand au boss, je porte un coup
    Alors l'écran affiche "⚔ RUINES ⚔"
    Et l'écran affiche "Tu as trouvé :"
    Et le boss a rapporté 1 000 or
    Et la zone derrière le boss est "Ruines"

  @navigateur
  Scénario: Battre le cinquième boss fait entrer en profondeur
    Étant donné le boss de la zone 5 n'a plus que 1 point de vie
    Et le jeu est ouvert
    Quand au boss, je porte un coup
    Alors l'écran affiche "⚔ PROFONDEUR II ⚔"
    Et la zone derrière le boss est "Forêt Sombre II"

  @navigateur
  Plan du Scénario: Le boss annonce aux trois quarts, à la moitié et au quart de sa vie
    Étant donné le boss de la zone 1 a <vie> points de vie, annonces déjà passées : <passées>
    Et le jeu est ouvert
    Et le boss attend que le temps reprenne
    Quand devant le boss, 2 battements passent
    Alors le boss affiche "<message>"

    Exemples:
      | vie | passées | message                      |
      | 526 | 0       |                              |
      | 525 | 0       | Le boss entre en fureur ! Lance Cri de Guerre    |
      | 351 | 1       |                              |
      | 350 | 1       | Un voile brouille ta visée ! Lance Potion de Rage |
      | 176 | 2       |                              |
      | 175 | 2       | Le boss cache son butin ! Lance Ferveur    |

  @navigateur
  Scénario: Une annonce laisse six battements pour réagir
    Étant donné le boss de la zone 1 a 528 points de vie, annonces déjà passées : 0
    Et le jeu est ouvert
    Et le boss attend que le temps reprenne
    Quand au boss, je porte un coup
    Et devant le boss, 1 battement passe
    Alors le boss affiche "Le boss entre en fureur ! Lance Cri de Guerre"
    Quand devant le boss, 5 battements passent
    Alors le boss affiche "Le boss entre en fureur ! Lance Cri de Guerre"
    Quand devant le boss, 1 battement passe
    Alors le boss affiche ""

  @navigateur
  Scénario: Parer une annonce ouvre une faille qui se referme
    Étant donné le boss de la zone 1 a 528 points de vie, annonces déjà passées : 0
    Et le jeu est ouvert
    Et le boss attend que le temps reprenne
    Quand au boss, je porte un coup
    Et devant le boss, 1 battement passe
    Et devant le boss, je lance "Cri de Guerre"
    Et devant le boss, 6 battements passent
    Alors la faille du boss est ouverte
    Quand devant le boss, 6 battements passent
    Alors la faille du boss est refermée

  @navigateur
  Plan du Scénario: Une annonce manquée se lit sur l'armure et sur la puissance annoncées
    Étant donné le boss de la zone 1 affronte 100 paysans, annonces manquées : "<manquées>"
    Et le jeu est ouvert
    Alors le boss montre <armure> % d'armure
    Et le boss subit une armée annoncée à "<puissance>"

    Exemples:
      | manquées | armure | puissance |
      |          | 15     | 1 680 dégâts/s |
      | Carapace | 50     | 1 213 dégâts/s |
      | Fureur   | 15     | 1 092 dégâts/s |
      | Voile    | 15     | 1 325 dégâts/s |

  @navigateur
  Scénario: La faille majore six coups d'armée
    Étant donné 5 paysans devant le boss de la zone 1, à 520 points de vie, annonces à venir
    Et le jeu est ouvert
    Et le boss attend que le temps reprenne
    Quand devant le boss, 1 battement passe
    Et devant le boss, je lance "Cri de Guerre"
    Et devant le boss, 4 battements passent
    Alors la faille du boss majore exactement 6 coups d'armée
