# language: fr
Fonctionnalité: Le Pas de tir, un moment joué qui renforce l'armée
  Une manche dure douze secondes. Des cibles bougent, on tire dessus, et le score
  décide de combien l'armée frappe plus fort ensuite. Rien d'autre n'est gagné : ni
  or, ni Gloire.

  Plan du Scénario: Le Pas de tir s'ouvre au premier boss de la zone 2, pour toujours
    Étant donné mon record est la zone <record>
    Alors le tir est <état>

    Exemples:
      | record | état     |
      | 0      | "fermé"  |
      | 1      | "fermé"  |
      | 2      | "ouvert" |
      | 14     | "ouvert" |

  Plan du Scénario: Plus la flèche est près du centre, plus elle rapporte
    Quand une flèche touche une cible <endroit>
    Alors la manche compte <points> points

    Exemples:
      | endroit          | points |
      | "au centre"      | 50     |
      | "sur l'anneau"   | 25     |
      | "au bord"        | 10     |
      | "à côté"         | 0      |

  Scénario: La cible dorée vaut trois centres, où qu'on la touche
    Quand une flèche touche la cible dorée au bord
    Alors la manche compte 150 points

  Plan du Scénario: Enchaîner sans rater double puis triple les points
    Quand <flèches> flèches de suite touchent le centre
    Alors la manche compte <points> points

    Exemples:
      | flèches | points |
      | 2       | 100    |
      | 3       | 200    |
      | 5       | 400    |
      | 6       | 550    |

  Scénario: Une flèche dans le vide casse la série
    Quand 3 flèches de suite touchent le centre
    Et une flèche part dans le vide
    Et 1 flèches de suite touchent le centre
    Alors la manche compte 250 points

  Plan du Scénario: Le score décide de la force de la volée
    Quand la manche finit à <points> points
    Alors la volée multiplie l'armée par <fois> et vaut <étoiles> étoiles

    Exemples:
      | points | fois | étoiles |
      | 10     | 1,2  | 1       |
      | 740    | 1,4  | 1       |
      | 750    | 1,5  | 2       |
      | 1 490  | 1,7  | 2       |
      | 1 500  | 1,8  | 3       |
      | 2 000  | 2    | 3       |
      | 9 000  | 2    | 3       |

  Scénario: La volée dure trente secondes, le Pas de tir se recharge en deux minutes
    Quand la manche finit à 1 000 points
    Alors la volée dure 30 secondes
    Et le tir se recharge en 120 secondes

  Scénario: Une manche sans aucune cible touchée ne coûte rien
    Quand la manche finit à 0 points
    Alors la volée ne part pas
    Et le tir se recharge en 0 secondes

  Scénario: Une manche interrompue garde ses points et son temps
    Quand 3 flèches de suite touchent le centre
    Et la manche est interrompue puis reprise
    Alors la manche compte 200 points
    Et la manche reprend au même instant après un nouveau décompte

  Scénario: Fermer le jeu laisse la recharge avancer, pas la volée
    Quand la manche finit à 1 000 points
    Et le tir reste fermé 60 secondes
    Alors la volée dure 30 secondes
    Et le tir se recharge en 60 secondes

  Scénario: Repartir en Croisade éteint la volée et garde le record
    Quand la manche finit à 1 000 points
    Et la volée est coupée par un départ
    Alors la volée ne part pas
    Et le tir garde un record de 1 000 points
