# language: fr
Fonctionnalité: Les Sceaux et leurs trois niveaux
  Chaque Serment vise trois zones, de plus en plus loin. Atteindre la première
  donne le Sceau en bois, puis en argent, puis en or. Au-delà, chaque zone de
  plus ajoute une étoile, trois au plus.

  Plan du Scénario: Le Sceau dépend de la zone la plus lointaine vaincue sous Serment
    Alors le sceau du "<serment>" est "<sceau>" avec <étoiles> étoiles quand la zone <zone> est vaincue

    Exemples:
      | serment                | zone | sceau     | étoiles |
      | Serment du Pèlerin     | 12   | absent    | 0       |
      | Serment du Pèlerin     | 13   | en bois   | 0       |
      | Serment du Pèlerin     | 14   | en argent | 0       |
      | Serment du Pèlerin     | 15   | en or     | 0       |
      | Serment du Pèlerin     | 16   | en or     | 1       |
      | Serment du Pèlerin     | 18   | en or     | 3       |
      | Serment du Pèlerin     | 19   | en or     | 3       |
      | Serment des Mains nues | 14   | absent    | 0       |
      | Serment des Mains nues | 15   | en bois   | 0       |
      | Serment des Mains nues | 16   | en argent | 0       |
      | Serment des Mains nues | 17   | en or     | 0       |
      | Serment de la Solde    | 9    | absent    | 0       |
      | Serment de la Solde    | 10   | en bois   | 0       |
      | Serment de la Solde    | 14   | en bois   | 0       |
      | Serment de la Solde    | 15   | en argent | 0       |
      | Serment de la Solde    | 17   | en or     | 0       |

  Plan du Scénario: On jure toujours la zone qui améliore le Sceau
    Quand le serment "Serment du Pèlerin" est juré avec un record en zone <record>
    Alors le serment demande la zone <cible>

    Exemples:
      | record | cible |
      | 0      | 13    |
      | 12     | 13    |
      | 13     | 14    |
      | 14     | 15    |
      | 15     | 16    |
      | 20     | 21    |

  Scénario: Un Serment manqué n'abîme pas le Sceau
    Quand le serment "Serment du Pèlerin" est juré avec un record en zone 13
    Et le serment s'arrête après 9 zones vaincues
    Alors le serment est manqué
    Et le sceau garde son record en zone 13

  Scénario: Un Serment tenu porte le record plus loin
    Quand le serment "Serment du Pèlerin" est juré avec un record en zone 13
    Et le serment s'arrête après 14 zones vaincues
    Alors le serment est tenu
    Et le sceau garde son record en zone 14

  Scénario: Une ancienne partie se charge sans Serment ni Sceau
    Alors le serment et les Sceaux d'une ancienne partie sont vides
