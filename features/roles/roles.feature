# language: fr
Fonctionnalité: Le rôle de chaque troupe
  En plus de ses dégâts, chaque troupe apporte quelque chose à toute l'armée.
  Le panneau Composition dit ce que ces rôles rapportent et quoi recruter
  ensuite.

  Plan du Scénario: Chaque troupe a son rôle
    Alors le rôle du <troupe> s'appelle "<rôle>" et promet "<promesse>"
    Et le rôle du <troupe> affiche "<apport>" avec <effectif> recrues

    Exemples:
      | troupe    | rôle          | promesse                                         | effectif | apport                 |
      | Paysan    | Marée humaine | +1 pt de critique tous les 25 paysans            | 100      | +4 pts de critique     |
      | Soldat    | Discipline    | +1% de dégâts à toute l'armée tous les 5 soldats | 20       | +4 % dégâts            |
      | Chevalier | Charge        | +1 pt de pénétration d'armure par chevalier      | 12       | +12 pts de pénétration |
      | Champion  | Étendard      | +0,25 au multiplicateur de critique par champion | 8        | +2 × sur les critiques |
      | Paladin   | Aura sacrée   | +2% de dégâts à toute l'armée par paladin        | 6        | +12 % dégâts           |

  Plan du Scénario: Chaque rôle a un plafond
    Alors le rôle du <troupe> vaut <apport> avec <effectif> recrues

    Exemples:
      | troupe    | effectif | apport |
      | Paysan    | 625      | 25     |
      | Paysan    | 700      | 25     |
      | Soldat    | 250      | 50     |
      | Soldat    | 300      | 50     |
      | Chevalier | 40       | 40     |
      | Chevalier | 100      | 40     |
      | Champion  | 12       | 3      |
      | Champion  | 20       | 3      |
      | Paladin   | 50       | 100    |
      | Paladin   | 80       | 100    |

  Plan du Scénario: La carte dit combien de recrues manquent avant le prochain gain
    Alors le rôle du <troupe> avec <effectif> recrues demande encore <manquant> recrues

    Exemples:
      | troupe | effectif | manquant |
      | Paysan | 0        | 25       |
      | Paysan | 18       | 7        |
      | Paysan | 30       | 20       |
      | Soldat | 3        | 2        |

  Scénario: Un rôle au plafond n'annonce plus de gain
    Alors le rôle du Champion avec 12 recrues n'a plus rien à gagner

  @ecart
  Scénario: La carte du Champion affiche l'apport promis, au quart près
    Alors le rôle du Champion affiche "+0,25 × sur les critiques" avec 1 recrues

  Plan du Scénario: La composition se compare à la même armée sans les rôles
    Étant donné une composition de <effectif> <troupe> face à <armure> % d'armure
    Alors la composition vaut "<valeur>"

    Exemples:
      | troupe     | effectif | armure | valeur |
      | Paysans    | 24       | 0      | ×1,00  |
      | Paysans    | 25       | 0      | ×1,02  |
      | Soldats    | 50       | 0      | ×1,10  |
      | Champions  | 4        | 0      | ×1,07  |
      | Paladins   | 5        | 0      | ×1,10  |
      | Chevaliers | 20       | 0      | ×1,00  |
      | Chevaliers | 20       | 55     | ×1,28  |

  Scénario: La composition montre ce que chaque rôle rapporte à lui seul
    Étant donné une composition de 50 Soldats face à 0 % d'armure
    Et la composition compte aussi 20 Chevaliers
    Alors le rôle du Soldat rapporte "×1,10"
    Et le rôle du Chevalier rapporte "×1,00"

  Scénario: La composition conseille le plus gros gain, pas le plus proche
    Étant donné une composition de 4 Soldats face à 0 % d'armure
    Et la composition a débloqué les Paysans et les Soldats
    Alors la composition conseille encore 25 recrues de Paysan pour atteindre "×1,02"

  Scénario: La composition ne conseille que des troupes débloquées
    Étant donné une composition de 4 Soldats face à 0 % d'armure
    Et la composition a débloqué les Soldats seulement
    Alors la composition conseille encore 1 recrues de Soldat pour atteindre "×1,01"

  Scénario: La composition conseille les chevaliers contre l'armure
    Étant donné une composition de 10 Chevaliers face à 55 % d'armure
    Et la composition a débloqué les Chevaliers seulement
    Alors la composition conseille encore 1 recrues de Chevalier pour atteindre "×1,15"

  Scénario: La composition ne conseille pas un gain invisible
    Étant donné une composition de 10 Chevaliers face à 0 % d'armure
    Et la composition a débloqué les Chevaliers seulement
    Alors la composition ne conseille rien

  Scénario: La composition ne conseille plus rien quand tous les rôles sont au plafond
    Étant donné une composition de 625 Paysans face à 55 % d'armure
    Et la composition compte aussi 250 Soldats
    Et la composition compte aussi 40 Chevaliers
    Et la composition compte aussi 12 Champions
    Et la composition compte aussi 50 Paladins
    Alors la composition ne conseille rien

  @navigateur
  Scénario: Le panneau montre la composition et la prochaine recrue utile
    Étant donné une composition à l'écran de 50 soldats
    Et le jeu est ouvert
    Alors la composition affiche "×1,10"
    Et la composition recommande "encore 25 paysans → ×1,12"
    Et l'écran affiche "grâce à tes rôles"
