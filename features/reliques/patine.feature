# language: fr
Fonctionnalité: La Patine d'une relique portée
  Une relique qu'on garde équipée prend de la valeur avec les vraies heures qui
  passent, même jeu fermé. En changer fait repartir la nouvelle de zéro.

  Plan du Scénario: Le bonus grandit au fil des heures
    Étant donné la relique "Oriflamme" en version commune
    Quand la relique est portée pendant <heures> heures
    Alors la patine est "<palier>" et multiplie le bonus par <multiplicateur>

    Exemples:
      | heures | palier   | multiplicateur |
      | 0      | Neuve    | 1              |
      | 7      | Neuve    | 1,0875         |
      | 8      | Cuivrée  | 1,1            |
      | 20     | Dorée    | 1,25           |
      | 32     | Auréolée | 1,4            |
      | 40     | Auréolée | 1,5            |

  Scénario: Après quarante heures, le bonus ne grandit plus
    Étant donné la relique "Oriflamme" en version commune
    Quand la relique est portée pendant 1 000 heures
    Alors la patine est "Auréolée" et multiplie le bonus par 1,5

  Scénario: Remettre la même relique efface sa patine
    Étant donné la relique "Oriflamme" en version commune
    Quand la relique est portée pendant 40 heures
    Et la relique est retirée puis remise
    Alors la patine est "Neuve" et multiplie le bonus par 1

  Scénario: Une horloge reculée ne donne aucun bonus
    Étant donné la relique "Oriflamme" en version commune
    Quand la relique est équipée avec une horloge en avance de 10 heures
    Alors la patine est "Neuve" et multiplie le bonus par 1
