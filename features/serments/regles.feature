# language: fr
Fonctionnalité: Les Serments de Croisade
  Un Serment ajoute une contrainte à toute une Croisade et fixe une zone à
  atteindre. Contrairement au Vœu, il n'offre aucune contrepartie pendant la
  partie : ce qu'on gagne est un Sceau, porté par l'armée pour toujours.

  Plan du Scénario: Chaque Serment dit sa règle
    Alors le serment "<serment>" annonce la règle "<règle>"

    Exemples:
      | serment               | règle                                                                                                       |
      | Serment du Pèlerin    | L'Arbre de Gloire ne donne plus aucun bonus. Tu gardes ce qu'il t'a ouvert : les troupes, les compétences, le recrutement automatique et les places de reliques. |
      | Serment des Mains nues | Tes reliques s'endorment : elles n'ont plus d'effet. Tu les gardes, et les boss en lâchent toujours.      |
      | Serment de la Solde   | Chaque recrue coûte un million de fois plus cher. Les améliorations gardent leur prix.                      |

  Scénario: Sous le Pèlerin, l'Arbre complet ne donne plus ni dégâts, ni or, ni Gloire
    Alors le serment "Serment du Pèlerin" laisse à l'Arbre complet 1 fois les dégâts, 1 fois l'or et 1 fois la Gloire

  Scénario: Sous le Pèlerin, on garde ce que l'Arbre a ouvert
    Alors le serment "Serment du Pèlerin" garde le Champion, le Paladin, le Châtiment et le recrutement automatique

  Plan du Scénario: Un seul Serment endort les reliques
    Alors le serment "<serment>" laisse les reliques "<état>"

    Exemples:
      | serment                | état       |
      | Serment du Pèlerin     | éveillées  |
      | Serment des Mains nues | endormies  |
      | Serment de la Solde    | éveillées  |

  Plan du Scénario: Un seul Serment change le prix des recrues
    Alors le serment "<serment>" multiplie le prix des recrues par <prix>

    Exemples:
      | serment                | prix      |
      | Serment des Mains nues | 1         |
      | Serment de la Solde    | 1 000 000 |

  Plan du Scénario: Il faut l'Arbre complet pour jurer
    Alors les serments sont "<état>" quand il manque <nœuds> nœuds à l'Arbre

    Exemples:
      | nœuds | état                  |
      | 0     | ouverts               |
      | 1     | annoncés mais fermés  |
      | 30    | annoncés mais fermés  |
      | 31    | cachés                |

  Scénario: Le Grand Coffre ne fait pas partie de ce qu'il faut pour jurer
    Alors les serments sont ouverts à qui tient tout l'Arbre sauf le seul nœud "Grand Coffre"

  Scénario: Un Sceau déjà gagné reste visible quand l'Arbre est vide
    Alors les serments restent annoncés avec un Arbre vide et un Sceau gagné
