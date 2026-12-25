# language: fr
Fonctionnalité: Cinq zones, cinq boss
  Aux Terres de Croisade, chaque zone a ses vagues d'ennemis, son décor, son
  type et son boss. Plus on avance, plus tout est blindé et mieux cela paie.

  Plan du Scénario: Les cinq zones, leurs vagues et leur boss
    Alors les vagues de la zone <zone>, "<nom>", sont au nombre de <vagues>
    Et le boss de la zone <zone> est "<boss>", de type "<type>"

    Exemples:
      | zone | nom                 | vagues | boss                | type        |
      | 1    | Forêt Sombre        | 10     | Roi Gobelin         | Bête        |
      | 2    | Ruines              | 12     | Liche des Ruines    | Mort-vivant |
      | 3    | Château Hanté       | 14     | Comte Vampire       | Ombre       |
      | 4    | Cathédrale Profanée | 16     | Archidémon          | Démon       |
      | 5    | Enfer               | 18     | Seigneur des Enfers | Démon       |

  Plan du Scénario: Les habitants de chaque zone
    Alors les vagues de la zone <zone> alignent "<habitants>"

    Exemples:
      | zone | habitants                                                                                    |
      | 1    | Gobelin Maraudeur, Sanglier Enragé, Loup Galeux, Orc Brute, Rat Géant                        |
      | 2    | Squelette Brisé, Chauve-souris Vorace, Araignée Géante, Spectre Errant, Goule Affamée        |
      | 3    | Armure Hantée, Fantôme Hurlant, Gargouille, Chauve-souris Géante, Corbeau Maudit             |
      | 4    | Cultiste Déchu, Démon Mineur, Gargouille de Pierre, Spectre de Crypte, Chauve-souris Maudite |
      | 5    | Diablotin, Chien des Enfers, Âme Damnée, Golem de Lave, Démon Ailé                           |

  Plan du Scénario: La vie, l'or et l'armure de chaque boss
    Alors le boss de la zone <zone> a <vie> points de vie, lâche <or> or et porte <armure> % d'armure
    Et les vagues de la zone <zone> portent <armure des vagues> % d'armure

    Exemples:
      | zone | vie       | or        | armure | armure des vagues |
      | 1    | 700       | 1 000     | 15     | 0                 |
      | 2    | 5 000     | 5 000     | 25     | 5                 |
      | 3    | 35 000    | 20 000    | 35     | 10                |
      | 4    | 250 000   | 50 000    | 45     | 15                |
      | 5    | 1 800 000 | 3 000 000 | 55     | 20                |
