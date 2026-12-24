# language: fr
Fonctionnalité: Mériter un Vœu
  Un Vœu s'ouvre quand on a poussé une voie de sa branche jusqu'au dernier
  nœud. La branche Croisade n'en a pas.

  Plan du Scénario: Le dernier nœud d'une voie ouvre le Vœu de la branche
    Alors le vœu "<vœu>" est ouvert avec le seul "<nœud>"

    Exemples:
      | nœud               | vœu             |
      | Avarice            | Vœu de Pauvreté |
      | Trésor de Guerre   | Vœu de Pauvreté |
      | Croisade Sanglante | Vœu de Silence  |
      | Coup de Grâce      | Vœu de Silence  |
      | Élu du Ciel        | Vœu de Fer      |
      | Grand Reliquaire   | Vœu de Fer      |

  Plan du Scénario: S'arrêter juste avant le dernier nœud ne suffit pas
    Alors le vœu "<vœu>" reste fermé avec toute la branche "<branche>" sauf ses derniers nœuds

    Exemples:
      | vœu             | branche  |
      | Vœu de Pauvreté | Fortune  |
      | Vœu de Silence  | Guerre   |
      | Vœu de Fer      | Reliques |

  Scénario: La branche Croisade n'ouvre aucun Vœu
    Alors le vœu reste introuvable avec "Apothéose" et "Armée de Légende"

  Scénario: Un Vœu qui n'est plus ouvert est ignoré
    Alors le vœu "Vœu de Silence" retenu avec un arbre vide ne compte pas
