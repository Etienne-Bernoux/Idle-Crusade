# language: fr
Fonctionnalité: Les coups critiques
  Un coup sur douze environ est critique : il triple les dégâts et ignore
  l'armure. Au-delà de 100 points de critique, tous les coups le sont et le
  surplus rend les critiques plus puissants.

  Scénario: Sans aucun bonus, 8 coups sur 100 sont critiques
    Alors sans bonus, 8 coups sur 100 sont critiques

  Scénario: Un critique triple les dégâts et ignore l'armure
    Alors un coup critique de 100 contre 55 % d'armure porte 300

  Plan du Scénario: Au-delà de 100 points, le surplus passe en puissance
    Alors avec <points> points de critique, le critique tombe à <chance> % et multiplie par <puissance>

    Exemples:
      | points | chance | puissance |
      | 8      | 8      | 3         |
      | 100    | 100    | 3         |
      | 150    | 100    | 4         |
      | 165    | 100    | 4,3       |

  Scénario: Le surplus vaut davantage quand les critiques sont plus forts
    Alors avec 150 points de critique et des critiques à ×4, le critique multiplie par 5,5

  Scénario: Un critique affaibli ne frappe jamais moins fort qu'un coup normal
    Alors un coup critique de 100 réduit à un dixième de sa puissance porte 100

  Scénario: La puissance annoncée de l'armée est une moyenne, critiques comprises
    Alors au combat, une armée de 100 dégâts sans armure ni affinité est annoncée à 116
