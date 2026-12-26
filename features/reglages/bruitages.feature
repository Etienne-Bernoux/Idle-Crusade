# language: fr
Fonctionnalité: Les effets sonores
  Chaque moment fort a son bruitage. S'il manque un fichier sonore, le jeu en
  fabrique un lui-même ; sans son dans le navigateur, il reste muet sans casser.

  Plan du Scénario: Rien ne sonne avec le réglage coupé ou le volume à zéro
    Étant donné un réglage sonore "<case>" au volume de <volume> %
    Alors le réglage sonore laisse la frappe <effet>

    Exemples:
      | case   | volume | effet      |
      | activé | 100    | s'entendre |
      | activé | 5      | s'entendre |
      | activé | 0      | muette     |
      | coupé  | 100    | muette     |

  Plan du Scénario: Chaque bruitage a son fichier sonore
    Étant donné des fichiers sonores chargés
    Alors l'effet sonore "<moment>" vient de son fichier

    Exemples:
      | moment             |
      | frappe             |
      | frappe en rythme   |
      | coup critique      |
      | mort d'un ennemi   |
      | mort d'un boss     |
      | recrutement        |
      | relique trouvée    |
      | relique légendaire |
      | succès obtenu      |
      | coup de marteau    |
      | attaque annoncée   |
      | faille ouverte     |
      | départ en Croisade |

  Plan du Scénario: Sans fichier sonore utilisable, le bruitage est fabriqué par le jeu
    Étant donné des fichiers sonores <panne>
    Alors l'effet sonore "frappe" est fabriqué par le jeu

    Exemples:
      | panne      |
      | absents    |
      | bloqués    |
      | illisibles |

  Plan du Scénario: Le volume dose la force des bruitages
    Étant donné des fichiers sonores chargés
    Alors l'effet sonore "<moment>" au volume de <volume> % sort à <force> % de la puissance

    Exemples:
      | moment             | volume | force |
      | mort d'un boss     | 100    | 60    |
      | mort d'un boss     | 50     | 30    |
      | départ en Croisade | 100    | 60    |

  Scénario: La frappe, répétée sans cesse, sonne plus bas que la mort d'un boss
    Étant donné des fichiers sonores chargés
    Alors l'effet sonore "frappe" sonne moins fort que "mort d'un boss"

  Scénario: Le premier geste réveille le volume du navigateur
    Étant donné un volume mis en veille par le navigateur
    Quand le joueur fait un premier geste sonore
    Alors le volume du navigateur est réveillé

  Scénario: Un navigateur sans son n'empêche pas de jouer
    Étant donné un navigateur sans sortie sonore
    Alors le volume reste muet sur la frappe
