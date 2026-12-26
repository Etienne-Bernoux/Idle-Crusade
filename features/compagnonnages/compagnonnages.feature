# language: fr
Fonctionnalité: Les Compagnonnages
  L'or lie deux troupes d'un même ost. La plus ancienne des deux y gagne
  beaucoup, la plus récente un peu, et personne d'autre. La Croisade les rompt.

  Plan du Scénario: Chaque compagnonnage lie deux troupes à son prix
    Alors le compagnonnage "<nom>" lie le <ancienne> au <recente> pour <prix> or

    Exemples:
      | nom                 | ancienne  | recente   | prix          |
      | La Milice           | Paysan    | Soldat    | 10 000        |
      | Les Écuyers         | Paysan    | Chevalier | 150 000       |
      | La Lance fournie    | Soldat    | Chevalier | 500 000       |
      | Les Porte-étendards | Soldat    | Champion  | 15 000 000    |
      | Les Frères d'armes  | Chevalier | Champion  | 100 000 000   |
      | Les Pèlerins        | Paysan    | Paladin   | 1 000 000 000 |

  Scénario: Il faut dix recrues de chaque troupe
    Alors le compagnonnage "La Milice" s'ouvre avec 10 Paysans et 10 Soldats
    Et le compagnonnage "La Milice" reste fermé avec 9 Paysans et 40 Soldats
    Et le compagnonnage "La Milice" reste fermé avec 40 Paysans et 9 Soldats

  Scénario: Le compagnonnage se paie une seule fois
    Étant donné j'ai 25 000 or
    Quand le compagnonnage "La Milice" est scellé avec 20 Paysans et 12 Soldats
    Et le compagnonnage "La Milice" est scellé avec 20 Paysans et 12 Soldats
    Alors le compagnonnage "La Milice" est acquis 1 fois
    Et il me reste 15 000 or

  Scénario: Sans assez d'or, rien n'est scellé
    Étant donné j'ai 9 999 or
    Quand le compagnonnage "La Milice" est scellé avec 20 Paysans et 12 Soldats
    Alors le compagnonnage "La Milice" est acquis 0 fois
    Et il me reste 9 999 or

  Plan du Scénario: La troupe ancienne gagne 4 % par nouveau compagnon, jusqu'à 200 %
    Alors le compagnonnage "La Milice" donne au Paysan un gain de <gain> % face à <nombre> Soldats

    Exemples:
      | nombre | gain |
      | 10     | 40   |
      | 25     | 100  |
      | 50     | 200  |
      | 400    | 200  |

  Plan du Scénario: La troupe récente gagne aussi, jusqu'à 2 %
    Alors le compagnonnage "La Milice" donne au Soldat un gain de <gain> % face à <nombre> Paysans

    Exemples:
      | nombre | gain |
      | 10     | 1    |
      | 20     | 2    |
      | 400    | 2    |

  Plan du Scénario: Un compagnonnage ne touche jamais le reste de l'armée
    Alors le compagnonnage "La Milice" ne donne rien au <autre>

    Exemples:
      | autre     |
      | Chevalier |
      | Champion  |
      | Paladin   |

  Scénario: Le compagnonnage reste dans la sauvegarde
    Quand le compagnonnage "Les Écuyers" est rangé dans la sauvegarde puis relu
    Alors le compagnonnage "Les Écuyers" est toujours là

  @navigateur
  Scénario: Sceller la Milice depuis la Caserne
    Étant donné j'ai 12 000 or
    Et une armée de compagnons de 30 Paysans et 20 Soldats
    Et le jeu est ouvert
    Alors le compagnonnage "La Milice" affiche "→ +80 %"
    Et le compagnonnage "La Milice" affiche "Sceller"
    Quand le compagnonnage "La Milice" est scellé à l'écran
    Alors le compagnonnage "La Milice" affiche "+80 %"
    Et le compagnonnage "La Milice" fait flotter son fanion sur l'armée
    Quand je relance le jeu
    Alors le compagnonnage "La Milice" fait flotter son fanion sur l'armée
