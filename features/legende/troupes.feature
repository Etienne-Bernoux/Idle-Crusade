# language: fr
Fonctionnalité: Les troupes de Légende
  La quatrième étoile d'une troupe coûte cent points de Légende et demande ses
  trois étoiles. Elle donne un exploit qui part tout seul et un costume, acquis
  pour toujours, qui s'éteignent tant que la troupe n'a pas retrouvé ses trois
  étoiles.

  Scénario: La Légende débloque une troupe pour 100 points
    Alors la Légende avec 130 points débloque "La Jacquerie" et en garde 30

  Plan du Scénario: La Légende refuse ce qu'on ne peut pas payer
    Alors la Légende avec <points> points refuse de débloquer "<nom>"

    Exemples:
      | nom                | points |
      | La Jacquerie       | 99     |
      | La Grande Charge   | 0      |

  Scénario: La Légende refuse la quatrième étoile sous la troisième
    Alors la Légende avec 500 points refuse "La Jacquerie" sous la troisième étoile

  Plan du Scénario: La Légende lance la Jacquerie toutes les cinq vagues, jamais sur le boss
    Alors la Légende lance la Jacquerie à la vague <vague> sur 12 : "<réponse>"

    Exemples:
      | vague | réponse |
      | 4     | non     |
      | 5     | oui     |
      | 10    | oui     |
      | 12    | non     |

  Plan du Scénario: La Légende lance la Grande Charge à l'entrée d'une zone et laisse le boss
    Alors la Légende lance la Grande Charge à la vague <vague> sur <total> et abat <abattues> vagues

    Exemples:
      | vague | total | abattues |
      | 1     | 10    | 5        |
      | 1     | 4     | 3        |
      | 2     | 10    | 0        |

  Plan du Scénario: La Légende fait pleuvoir les lances sur un boss qui annonce, sans jamais l'achever
    Alors la Légende fait tomber un boss de <avant> à <apres> points de vie sur 1000 avec la Pluie de lances

    Exemples:
      | avant | apres |
      | 750   | 670   |
      | 500   | 420   |
      | 50    | 1     |

  Plan du Scénario: La Légende dresse le Géant à 60 % de la vie du boss, une seule fois
    Alors la Légende avec le Géant laisse à un boss de <avant> points de vie sur 1000 "<apres>"

    Exemples:
      | avant | apres |
      | 601   | 601   |
      | 600   | 350   |
      | 100   | 1     |

  Scénario: La Légende ne relève pas deux fois le Géant contre le même boss
    Alors la Légende avec le Géant déjà passé laisse au boss ses 500 points de vie

  Scénario: La Légende lance le Jugement une seule fois contre le même boss
    Alors la Légende lance le Jugement contre un boss neuf mais pas contre un boss déjà jugé

  @navigateur
  Scénario: La Légende débloque la Jacquerie et le paysan au dernier rang change de costume
    Étant donné une Légende déjà vécue, avec 150 points à placer
    Et la Légende a entraîné le "paysan" jusqu'au dernier rang
    Et le jeu est ouvert
    Quand j'ouvre l'écran "Légende"
    Quand la Légende me fait débloquer "La Jacquerie"
    Alors la Légende montre "La Jacquerie" comme "Débloquée"
    Et l'écran affiche "50 points de Légende à placer"
    Et la Légende habille le "paysan" de son nouveau costume

  @navigateur
  Scénario: La Légende réclame trois étoiles avant de vendre la quatrième
    Étant donné une Légende déjà vécue, avec 150 points à placer
    Et le jeu est ouvert
    Quand j'ouvre l'écran "Légende"
    Alors la Légende réclame d'abord trois étoiles au "Paysan" pour "La Jacquerie"
    Et la Légende laisse au "paysan" son apparence ordinaire

  @navigateur
  Scénario: La Légende se gagne aussi depuis l'écran Améliorer, comme quatrième étoile
    Étant donné une Légende déjà vécue, avec 150 points à placer
    Et la Légende a entraîné le "paysan" jusqu'au dernier rang
    Et le jeu est ouvert
    Quand j'ouvre l'écran "Améliorer"
    Alors la Légende compte au "paysan" 3 étoiles sur 4
    Quand la Légende me fait faire évoluer le "paysan"
    Alors la Légende compte au "paysan" 4 étoiles sur 4
    Et l'écran affiche "50 points de Légende"
    Et la Légende habille le "paysan" de son nouveau costume

  @navigateur
  Scénario: La Légende reste cachée sur l'écran Améliorer tant qu'on ne la connaît pas
    Étant donné une Légende encore inconnue, avec le "paysan" à trois étoiles
    Et le jeu est ouvert
    Quand j'ouvre l'écran "Améliorer"
    Alors la Légende compte au "paysan" 3 étoiles sur 3
    Et la Légende n'offre aucune évolution au "paysan"

  @navigateur
  Scénario: La Légende garde la quatrième étoile après un reset et la rallume à trois étoiles
    Étant donné une Légende déjà vécue, avec 0 points à placer
    Et la Légende a déjà payé "La Jacquerie" mais le "paysan" est retombé sous trois étoiles
    Et le jeu est ouvert
    Quand j'ouvre l'écran "Légende"
    Alors la Légende annonce que "La Jacquerie" s'allume aux trois étoiles du "Paysan"
    Quand je clique sur "Fermer"
    Et j'ouvre l'écran "Améliorer"
    Alors la Légende montre la quatrième étoile du "paysan" endormie
    Et la Légende laisse au "paysan" son apparence ordinaire
    Quand la Légende me fait remonter le "paysan" à trois étoiles
    Alors la Légende compte au "paysan" 4 étoiles sur 4
    Et la Légende habille le "paysan" de son nouveau costume

  @navigateur
  Scénario: La Légende refuse une troupe quand les points manquent
    Étant donné une Légende déjà vécue, avec 99 points à placer
    Et la Légende a entraîné le "paysan" jusqu'au dernier rang
    Et le jeu est ouvert
    Quand j'ouvre l'écran "Légende"
    Alors la Légende refuse le bouton de "La Jacquerie"

  @navigateur
  Scénario: La Légende suivante garde la troupe débloquée
    Étant donné une Légende prête avec la troupe "La Grande Charge" déjà débloquée
    Et le jeu est ouvert
    Quand j'ouvre l'écran "Légende"
    Et j'entre de nouveau dans la Légende
    Alors l'écran affiche "LÉGENDE #2"
    Quand j'ouvre l'écran "Légende"
    Alors la Légende montre "La Grande Charge" comme "Débloquée"

  @navigateur
  Scénario: La redistribution de la Légende ne rend pas les points d'une troupe
    Étant donné une Légende déjà vécue, avec 112 points à placer
    Et la Légende a entraîné le "paysan" jusqu'au dernier rang
    Et le jeu est ouvert
    Quand j'ouvre l'écran "Légende"
    Et la Légende me fait débloquer "La Jacquerie"
    Et je place au Panthéon des points sur "Fureur Éternelle"
    Et je confirme la redistribution des points de Légende
    Alors l'écran affiche "12 points de Légende à placer"
    Et la Légende montre "La Jacquerie" comme "Débloquée"

  @navigateur
  Scénario: La Légende fait déferler la Jacquerie à la cinquième vague
    Étant donné une Légende armée de "La Jacquerie", à la vague 5 de la zone 14
    Et le jeu est ouvert
    Alors la Légende joue la scène "jacquerie" et mène à la vague 6

  @navigateur
  Scénario: La Légende lance la Grande Charge à l'entrée d'une zone
    Étant donné une Légende armée de "La Grande Charge", à la vague 1 de la zone 14
    Et le jeu est ouvert
    Alors la Légende joue la scène "charge" et mène à la vague 6

  @navigateur
  Scénario: La Légende fait pleuvoir les lances dès que le boss annonce son attaque
    Étant donné une Légende armée de "La Pluie de lances", face au boss de la zone 14 à 75 % de sa vie
    Et le jeu est ouvert
    Alors la Légende joue la scène "lances" et laisse au boss 67 % de sa vie

  @navigateur
  Scénario: La Légende dresse le Géant une seule fois, même après avoir relancé le jeu
    Étant donné une Légende armée de "Le Géant", face au boss de la zone 14 à 58 % de sa vie
    Et le jeu est ouvert
    Alors la Légende joue la scène "geant" et laisse au boss 33 % de sa vie
    Quand je relance le jeu
    Alors la Légende laisse au boss 33 % de sa vie sans rejouer la scène

  @navigateur
  Scénario: La Légende relève l'armée quand le sablier se vide sur un boss
    Étant donné une Légende armée de "Le Jugement", face au boss de la zone 16 à 70 % de sa vie
    Et le jeu est ouvert
    Quand la Légende laisse le sablier se vider
    Alors la Légende joue la scène "jugement" et laisse au boss 70 % de sa vie

  @navigateur
  Scénario: La Légende garde la Jacquerie endormie sous le dernier rang
    Étant donné une Légende armée de "La Jacquerie", à la vague 5 de la zone 14
    Et la Légende n'a porté ses troupes qu'à un niveau sous le dernier rang
    Et le jeu est ouvert
    Alors la Légende endormie ne joue aucune scène et ne mène pas à la vague 6

  @navigateur
  Scénario: La Légende garde la Grande Charge endormie sous le dernier rang
    Étant donné une Légende armée de "La Grande Charge", à la vague 1 de la zone 14
    Et la Légende n'a porté ses troupes qu'à un niveau sous le dernier rang
    Et le jeu est ouvert
    Alors la Légende endormie ne joue aucune scène et ne mène pas à la vague 6

  @navigateur
  Scénario: La Légende garde la Pluie de lances endormie sous le dernier rang
    Étant donné une Légende armée de "La Pluie de lances", face au boss de la zone 14 à 75 % de sa vie
    Et la Légende n'a porté ses troupes qu'à un niveau sous le dernier rang
    Et le jeu est ouvert
    Alors la Légende endormie ne joue aucune scène et laisse au boss 75 % de sa vie

  @navigateur
  Scénario: La Légende garde le Géant endormi sous le dernier rang
    Étant donné une Légende armée de "Le Géant", face au boss de la zone 14 à 58 % de sa vie
    Et la Légende n'a porté ses troupes qu'à un niveau sous le dernier rang
    Et le jeu est ouvert
    Alors la Légende endormie ne joue aucune scène et laisse au boss 58 % de sa vie

  @navigateur
  Scénario: La Légende garde le Jugement endormi sous le dernier rang
    Étant donné une Légende armée de "Le Jugement", face au boss de la zone 16 à 70 % de sa vie
    Et la Légende n'a porté ses troupes qu'à un niveau sous le dernier rang
    Et le jeu est ouvert
    Quand la Légende laisse le sablier se vider
    Alors la Légende endormie ne joue aucune scène et laisse au boss 100 % de sa vie
