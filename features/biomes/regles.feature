# language: fr
Fonctionnalité: Chaque biome a sa règle
  Un biome apporte son bestiaire, des ennemis plus durs contre un butin plus
  riche, et une règle qui change la façon de jouer.

  Plan du Scénario: La fiche d'un biome annonce sa difficulté et sa récompense
    Alors le biome "<biome>" annonce "<fiche>"
    Et le biome "<biome>" multiplie les points de vie par <vie> et la récompense par <récompense>

    Exemples:
      | biome              | fiche                                | vie | récompense |
      | Terres Maudites    | Ennemis ×5 · butin et Gloire ×2,2    | 5   | 2,2        |
      | Royaume des Ombres | Ennemis ×25 · butin et Gloire ×4,8   | 25  | 4,8        |
      | Abîme Écarlate     | Ennemis ×125 · butin et Gloire ×10,5 | 125 | 10,5       |
      | Néant              | Ennemis ×625 · butin et Gloire ×23   | 625 | 23         |

  Plan du Scénario: Chaque biome a ses propres lieux et ses propres boss
    Alors le biome "<biome>" commence à "<lieu>", gardé par "<boss>"

    Exemples:
      | biome              | lieu                | boss             |
      | Terres de Croisade | Forêt Sombre        | Roi Gobelin      |
      | Terres Maudites    | Marais Putride      | Mère des Marais  |
      | Royaume des Ombres | Seuil du Crépuscule | Gardien du Seuil |

  Scénario: Les Terres de Croisade ne changent rien
    Alors le biome "Terres de Croisade" ne modifie aucune règle

  Plan du Scénario: Profusion, moitié de vagues en plus
    Alors le biome "Terres Maudites" porte la zone <zone> à <vagues> vagues

    Exemples:
      | zone | vagues |
      | 1    | 15     |
      | 2    | 18     |
      | 5    | 27     |

  Scénario: Profusion, deux reliques par boss
    Alors le biome "Terres Maudites" fait tomber 2 reliques par boss

  Scénario: Disette, l'or est divisé par deux
    Alors le biome "Royaume des Ombres" multiplie l'or gagné par 0,5

  Scénario: Disette, les reliques sont deux crans plus rares
    Alors le biome "Royaume des Ombres" fait passer les chances de 70, 25 et 5 à 50, 39 et 11 pour cent

  Scénario: Bain de Sang, un Cri de Guerre deux fois plus long et deux fois plus fréquent
    Alors le biome "Abîme Écarlate" donne au Cri de Guerre 20 secondes et une recharge de 12,5 secondes

  Scénario: Bain de Sang ne touche pas les autres compétences
    Alors le biome "Abîme Écarlate" laisse à "Potion de Rage" 8 secondes et une recharge de 40 secondes

  Plan du Scénario: Bain de Sang, le recrutement coûte le double
    Alors le biome "Abîme Écarlate" vend le premier <troupe> <prix> or

    Exemples:
      | troupe    | prix  |
      | paysan    | 20    |
      | soldat    | 200   |
      | chevalier | 2 000 |

  Scénario: Vacuité, aucune relique ne subsiste
    Alors le biome "Néant" fait tomber 0 relique par boss

  Scénario: Vacuité majore la Gloire de moitié
    Alors le biome "Néant" multiplie encore la Gloire par 1,5
