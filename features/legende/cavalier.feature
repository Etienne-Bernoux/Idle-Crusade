# language: fr
Fonctionnalité: Le cavalier du Dragon de Légende
  Une fois le Dragon éclos, une des cinq troupes débloquées peut monter sur son dos.
  Le choix est gratuit, il se change à tout moment, et chaque cavalier change le souffle.

  Plan du Scénario: La Légende n'assied un cavalier que sur un Dragon éclos
    Alors la Légende après <boss> boss avalés laisse "<assis>" en selle

    Exemples:
      | boss | assis    |
      | 2    | personne |
      | 3    | paysan   |

  Scénario: La Légende garde en mémoire le cavalier d'une troupe reverrouillée, sans effet
    Alors la Légende laisse "personne" en selle quand la troupe du cavalier est verrouillée

  Scénario: La Légende fait descendre le cavalier qu'on choisit une seconde fois
    Alors la Légende fait descendre le paysan choisi deux fois

  Scénario: La Légende fait lâcher de l'or à l'ennemi en feu avec le paysan
    Alors la Légende donne avec le paysan 50 or par temps de brûlure sur un ennemi qui en vaut 1 000

  Plan du Scénario: La Légende allonge la brûlure avec le seul soldat
    Alors la Légende fait brûler <temps> temps avec "<cavalier>" en selle

    Exemples:
      | cavalier | temps |
      | paysan   | 5     |
      | soldat   | 8     |

  Scénario: La Légende perce l'armure avec le chevalier
    Alors la Légende perce avec le chevalier une armure de 40, et rien sur un ennemi sans armure

  Scénario: La Légende fait un souffle critique avec le champion, triplé au plus
    Alors la Légende triple au plus la brûlure critique du champion

  Scénario: La Légende avance les compétences de 2 secondes avec le paladin
    Alors la Légende retire avec le paladin 2 secondes à une recharge de 20 secondes
    Et la Légende ne rend jamais une compétence prête pendant son effet
