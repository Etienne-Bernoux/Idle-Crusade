# language: fr
Fonctionnalité: Les Merveilles de l'Arbre
  Une fois la branche entamée, une troisième voie donne des nœuds qui se voient :
  ennemis en or, reliques en orbite, charges, étendards. Chacun change une règle du combat.

  Plan du Scénario: Le Halo compte les reliques portées, les légendaires double
    Étant donné l'Arbre avec le seul nœud "Halo"
    Alors l'Arbre multiplie les dégâts par <facteur> avec <reliques> reliques portées dont <légendaires> légendaires

    Exemples:
      | reliques | légendaires | facteur |
      | 0        | 0           | 1       |
      | 1        | 0           | 1,01    |
      | 4        | 0           | 1,04    |
      | 4        | 4           | 1,08    |

  Scénario: Le Halo compte une mythique double, comme une légendaire
    Étant donné l'Arbre avec le seul nœud "Halo"
    Alors l'Arbre multiplie les dégâts par 1,08 avec 4 reliques portées dont 4 mythiques

  Plan du Scénario: L'Acharnement monte tant que l'ennemi tient
    Étant donné l'Arbre avec le seul nœud "Acharnement"
    Alors l'Arbre multiplie les dégâts par <facteur> après <coups> coups sur le même ennemi

    Exemples:
      | coups | facteur |
      | 0     | 1       |
      | 1     | 1,03    |
      | 2     | 1,04    |
      | 50    | 1,04    |

  Plan du Scénario: L'Embrasement demande deux compétences à la fois
    Étant donné l'Arbre avec le seul nœud "Embrasement"
    Alors l'Arbre multiplie les dégâts par <facteur> avec <actives> compétences actives

    Exemples:
      | actives | facteur |
      | 0       | 1       |
      | 1       | 1       |
      | 2       | 1,1     |
      | 3       | 1,1     |

  Plan du Scénario: Les Étendards plantés suivent les zones vaincues
    Étant donné l'Arbre avec le seul nœud "Étendards plantés"
    Alors l'Arbre multiplie les dégâts par <facteur> après <zones> zones vaincues

    Exemples:
      | zones | facteur |
      | 0     | 1       |
      | 8     | 1,04    |
      | 20    | 1,1     |

  Plan du Scénario: Le Fauchage reporte l'excédent, sans dépasser le quart
    Étant donné l'Arbre avec le seul nœud "Fauchage"
    Alors l'Arbre laisse <reste> PV à l'ennemi suivant de 1 000 PV quand l'excédent est de <excédent>

    Exemples:
      | excédent | reste |
      | 0        | 1000  |
      | 100      | 900   |
      | 250      | 750   |
      | 90000    | 750   |

  Plan du Scénario: L'Éveil retire des PV au boss pour chaque relique portée
    Étant donné l'Arbre avec le seul nœud "Éveil"
    Alors l'Arbre laisse <reste> PV à un boss de 1 000 PV face à <reliques> reliques portées

    Exemples:
      | reliques | reste |
      | 0        | 1000  |
      | 1        | 990   |
      | 4        | 960   |

  Scénario: Un ennemi sur vingt est en or
    Étant donné l'Arbre avec le seul nœud "Ennemi d'or"
    Alors l'Arbre dore 5 ennemis sur les 100 cas possibles, payés 3 fois leur prix

  Scénario: Avec le Filon, un second ennemi d'or suit le premier
    Étant donné l'Arbre avec les nœuds "Ennemi d'or, Filon"
    Quand l'Arbre dore un ennemi par chance
    Alors l'Arbre dore encore 1 ennemi à coup sûr, puis s'en remet à la chance

  Plan du Scénario: La Fanfare ne salue que les longs combats de boss
    Étant donné l'Arbre avec le seul nœud "Fanfare"
    Alors l'Arbre répond "<réponse>" à un boss vaincu en <secondes> secondes

    Exemples:
      | secondes | réponse |
      | 11       | rien    |
      | 12       | un Ban  |

  Plan du Scénario: L'Exploit paie chaque boss vaincu en Gloire
    Étant donné l'Arbre avec le seul nœud "Exploit"
    Alors l'Arbre multiplie la Gloire gagnée par <facteur> après <boss> boss vaincus

    Exemples:
      | boss | facteur |
      | 0    | 1,1     |
      | 10   | 1,155   |
