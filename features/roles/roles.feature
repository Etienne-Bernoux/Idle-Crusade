# language: fr
Fonctionnalité: Le rôle de chaque troupe
  En plus de ses dégâts, chaque troupe apporte quelque chose à toute l'armée.
  Quand la troupe s'entraîne, son rôle gagne trois rangs : un nouveau nom, et une
  technique que l'on voit au combat. Le panneau Composition dit ce que ces rôles
  rapportent et quoi recruter ensuite.

  Plan du Scénario: Chaque troupe a son rôle
    Alors le rôle du <troupe> s'appelle "<rôle>" et promet "<promesse>"
    Et le rôle du <troupe> affiche "<apport>" avec <effectif> recrues

    Exemples:
      | troupe    | rôle          | promesse                                         | effectif | apport                 |
      | Paysan    | Marée humaine | +1 pt de critique tous les 25 paysans            | 100      | +4 pts de critique     |
      | Soldat    | Discipline    | +1 % de dégâts à toute l'armée tous les 5 soldats | 20       | +4 % dégâts            |
      | Chevalier | Charge        | +1 pt de pénétration d'armure par chevalier      | 12       | +12 pts de pénétration |
      | Champion  | Étendard      | +0,25 au multiplicateur de critique par champion | 8        | +2 × sur les critiques |
      | Paladin   | Aura sacrée   | +2 % de dégâts à toute l'armée par paladin        | 6        | +12 % dégâts           |

  Plan du Scénario: À chaque rang, le rôle change de nom et gagne une technique
    Alors le rôle du <troupe> au rang <rang> s'appelle "<nom>" : "<effet>"

    Exemples:
      | troupe    | rang | nom                  | effet                                       |
      | Paysan    | 1    | Marée montante       | 1 coup sur 20 est toujours un critique      |
      | Paysan    | 2    | Déferlante           | 1 coup sur 16 est toujours un critique      |
      | Paysan    | 3    | Raz-de-marée         | 1 coup sur 12 est toujours un critique      |
      | Soldat    | 1    | Rangs serrés         | 1 coup sur 24 frappe deux fois              |
      | Soldat    | 2    | Phalange             | 1 coup sur 18 frappe deux fois              |
      | Soldat    | 3    | Légion               | 1 coup sur 12 frappe deux fois              |
      | Chevalier | 1    | Charge lourde        | Le 1er coup perce toute l'armure            |
      | Chevalier | 2    | Charge fracassante   | Les 2 premiers coups percent toute l'armure |
      | Chevalier | 3    | Charge du tonnerre   | Les 3 premiers coups percent toute l'armure |
      | Champion  | 1    | Étendard de guerre   | Un ennemi sous 3 % de vie est achevé        |
      | Champion  | 2    | Étendard de victoire | Un ennemi sous 5 % de vie est achevé        |
      | Champion  | 3    | Étendard royal       | Un ennemi sous 8 % de vie est achevé        |
      | Paladin   | 1    | Aura ardente         | Contre un boss, toute l'armée frappe +30 %  |
      | Paladin   | 2    | Aura solaire         | Contre un boss, toute l'armée frappe +50 %  |
      | Paladin   | 3    | Aura divine          | Contre un boss, toute l'armée frappe +75 %  |

  Plan du Scénario: Le rôle évolue aux niveaux 4, 8 et 12 de l'entraînement
    Alors le rôle du Paysan entraîné au niveau <niveau> est au rang <rang>

    Exemples:
      | niveau | rang |
      | 0      | 0    |
      | 3      | 0    |
      | 4      | 1    |
      | 7      | 1    |
      | 8      | 2    |
      | 11     | 2    |
      | 12     | 3    |

  Plan du Scénario: Chaque rang renforce aussi ce que le rôle apporte
    Étant donné le rôle du Paysan au rang <rang>
    Alors le rôle apporte <apport> avec 100 recrues

    Exemples:
      | rang | apport |
      | 0    | 4      |
      | 1    | 5,52   |
      | 2    | 7,62   |
      | 3    | 10,51  |

  Scénario: La Marée montante assure un critique tous les vingt coups
    Étant donné le rôle du Paysan au rang 1
    Alors le rôle rend critiques 3 coups sur 60

  Scénario: Sans évolution, aucun critique n'est assuré
    Étant donné le rôle du Paysan au rang 0
    Alors le rôle rend critiques 0 coups sur 60

  Scénario: La Légion frappe deux fois tous les douze coups
    Étant donné le rôle du Soldat au rang 3
    Alors le rôle porte 24 coups de 100 dégâts à 2 600 dégâts en tout

  Scénario: La Charge du tonnerre ignore l'armure sur ses trois premiers coups
    Étant donné le rôle du Chevalier au rang 3
    Alors le rôle laisse passer entiers les 3 premiers coups contre 55 % d'armure

  Scénario: L'Étendard de guerre achève un ennemi presque mort
    Étant donné le rôle du Champion au rang 1
    Alors le rôle achève un ennemi à 3 % de vie mais pas à 4 %

  Scénario: L'Aura ardente ne renforce l'armée que contre un boss
    Étant donné le rôle du Paladin au rang 1
    Alors le rôle porte 10 coups de 100 dégâts à 1 300 dégâts en tout contre un boss
    Et le rôle porte 10 coups de 100 dégâts à 1 000 dégâts en tout

  Plan du Scénario: La troupe change d'apparence une seule fois, quand son rôle atteint le dernier rang
    Alors le rôle du <troupe> au rang <rang> se montre sous son apparence "<apparence>"

    Exemples:
      | troupe    | rang | apparence |
      | Paysan    | 0    | de base   |
      | Paysan    | 1    | de base   |
      | Paysan    | 2    | de base   |
      | Paysan    | 3    | finale    |
      | Soldat    | 3    | finale    |
      | Chevalier | 3    | finale    |
      | Champion  | 3    | finale    |
      | Paladin   | 3    | finale    |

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
