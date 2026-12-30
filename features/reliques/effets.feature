# language: fr
Fonctionnalité: Ce que rapporte une relique
  Une relique équipée donne un bonus permanent à toute l'armée. Sa force dépend
  de la relique elle-même et de sa rareté.

  Plan du Scénario: Le bonus de chaque relique commune
    Étant donné la relique "<relique>" en version commune
    Alors la relique se porte à l'emplacement "<emplacement>"
    Et la relique affiche "<bonus>"

    Exemples: Des dégâts
      | relique          | emplacement | bonus      |
      | Lame Rouillée    | Arme        | +5 % dégâts |
      | Hache Brisée     | Arme        | +6 % dégâts |
      | Cotte de Mailles | Armure      | +4 % dégâts |
      | Heaume Terni     | Armure      | +4 % dégâts |
      | Arc Lunaire      | Arme        | +5 % dégâts |
      | Peau de Loup     | Armure      | +4 % dégâts |

    Exemples: De l'or
      | relique           | emplacement | bonus   |
      | Bannière du Loup  | Bannière    | +8 % or  |
      | Oriflamme         | Bannière    | +10 % or |
      | Amulette d'Os     | Amulette    | +7 % or  |
      | Anneau du Corbeau | Amulette    | +9 % or  |
      | Étendard Ailé     | Bannière    | +9 % or |
      | Étendard de la Foudre | Bannière    | +8 % or |
      | Grelots du Fou    | Amulette    | +8 % or |

    Exemples: Des points de critique
      | relique          | emplacement | bonus       |
      | Dague du Traître | Arme        | +3 pts de critique |
      | Œil du Faucon    | Amulette    | +2 pts de critique |
      | Gantelet Brisé   | Armure      | +2 pts de critique |
      | Cape de Plumes   | Armure      | +2 pts de critique |
      | Pierre de Foudre | Amulette    | +2 pts de critique |

    Exemples: Un usage précis
      | relique                 | emplacement | bonus                            |
      | Épée Pourfendeuse       | Arme        | +15 % dégâts contre les démons    |
      | Masse du Briseur        | Arme        | +15 % dégâts contre les automates |
      | Heaume du Tueur de Rois | Armure      | +10 % dégâts contre les boss      |
      | Lanterne du Veilleur    | Amulette    | +12 % dégâts contre les ombres    |
      | Cor du Héraut           | Bannière    | +14 % durée du Cri de Guerre      |
      | Timbales de Guerre      | Bannière    | +14 % durée du Cri de Guerre |

  Plan du Scénario: Plus une relique est rare, plus son bonus est fort
    Étant donné la relique "Lame Rouillée" en version <rareté>
    Alors la relique affiche "<bonus>"

    Exemples:
      | rareté     | bonus       |
      | commune    | +5 % dégâts  |
      | rare       | +12 % dégâts |
      | légendaire | +30 % dégâts |
      | mythique   | +30 % dégâts |

  Plan du Scénario: Une relique spécialisée ne sert que contre sa cible
    Étant donné la relique "<relique>" en version commune
    Alors la relique multiplie les dégâts par <sur sa cible> contre "<cible>"
    Et la relique multiplie les dégâts par 1 contre "Bête"

    Exemples:
      | relique                 | cible     | sur sa cible |
      | Épée Pourfendeuse       | Démon     | 1,15         |
      | Masse du Briseur        | Automate | 1,15         |
      | Lanterne du Veilleur    | Ombre     | 1,12         |
      | Heaume du Tueur de Rois | Boss      | 1,1          |

  Scénario: Le Cor du Héraut double au mieux la durée du Cri de guerre
    Étant donné la relique "Cor du Héraut" en version légendaire
    Et la relique est déjà forgée à +4
    Alors la relique multiplie la durée du Cri de guerre par 2
