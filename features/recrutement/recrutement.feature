# language: fr
Fonctionnalité: Recruter son armée
  La Caserne propose cinq troupes. L'or les recrute, et chaque recrue d'une
  troupe fait monter le prix de la suivante.

  Plan du Scénario: Chaque troupe a son prix de départ et sa force
    Alors la troupe <troupe> se recrute <prix> or et frappe à <dégâts> dps

    Exemples:
      | troupe    | prix    | dégâts |
      | Paysan    | 10      | 2,5    |
      | Soldat    | 100     | 20     |
      | Chevalier | 1 000   | 250    |
      | Champion  | 10 000  | 2 500  |
      | Paladin   | 100 000 | 31 250 |

  Plan du Scénario: Chaque recrue coûte 15 % de plus que la précédente
    Étant donné la troupe Paysan déjà recrutée <déjà> fois
    Alors la troupe affiche un prix de <prix> or

    Exemples:
      | déjà | prix |
      | 0    | 10   |
      | 1    | 11   |
      | 2    | 13   |
      | 3    | 15   |
      | 4    | 17   |
      | 9    | 35   |

  Scénario: La Caserne recrute par ×1, ×10 ou MAX, et commence à ×1
    Alors la troupe se recrute par "×1", "×10" ou "MAX", en commençant à "×1"

  Scénario: Recruter un par un dépense le prix affiché
    Étant donné une bourse de 25 or
    Et la troupe Paysan déjà recrutée 0 fois
    Quand la troupe est recrutée en "×1"
    Alors la troupe compte 1 recrues de plus
    Et la bourse contient 15 or

  Scénario: Par 10, on paie la somme des dix prix
    Étant donné une bourse de 200 or
    Et la troupe Paysan déjà recrutée 0 fois
    Quand la troupe est recrutée en "×10"
    Alors la troupe compte 10 recrues de plus
    Et la bourse contient 0 or

  Scénario: Par 10, rien n'est recruté s'il manque de quoi payer les dix
    Étant donné une bourse de 199 or
    Et la troupe Paysan déjà recrutée 0 fois
    Quand la troupe est recrutée en "×10"
    Alors la troupe compte 0 recrues de plus
    Et la bourse contient 199 or
    Et la troupe propose "×10" pour 200 or

  Scénario: Au maximum, tout ce que l'or permet est recruté
    Étant donné une bourse de 100 or
    Et la troupe Paysan déjà recrutée 0 fois
    Quand la troupe est recrutée en "MAX"
    Alors la troupe compte 6 recrues de plus
    Et la bourse contient 14 or

  Scénario: Au maximum sans de quoi en recruter une, le prix d'une recrue s'affiche
    Étant donné une bourse de 9 or
    Et la troupe Paysan déjà recrutée 0 fois
    Quand la troupe est recrutée en "MAX"
    Alors la troupe compte 0 recrues de plus
    Et la bourse contient 9 or
    Et la troupe propose "×1" pour 10 or

  Plan du Scénario: Le recrutement automatique prend la troupe qui donne le plus de dégâts par pièce d'or
    Étant donné une bourse de 1 000 or
    Et la troupe Paysan déjà recrutée <paysans> fois
    Et la troupe Soldat déjà recrutée <soldats> fois
    Alors la troupe recrutée automatiquement est le <choix>

    Exemples:
      | paysans | soldats | choix  |
      | 0       | 0       | Paysan |
      | 10      | 0       | Soldat |
      | 10      | 10      | Paysan |

  Scénario: Le recrutement automatique ne recrute rien sans or suffisant
    Étant donné une bourse de 9 or
    Et la troupe Paysan déjà recrutée 0 fois
    Alors aucune troupe n'est recrutée automatiquement

  Plan du Scénario: Une troupe verrouillée donne le numéro de la zone dont il faut battre le boss
    Alors la troupe <troupe> demande de battre le boss de la zone <zone>

    Exemples:
      | troupe    | zone |
      | Soldat    | 1    |
      | Chevalier | 3    |

  @navigateur
  Scénario: Recruter un paysan dépense l'or et fait grandir l'armée
    Étant donné la troupe à l'écran est vide, avec 100 or en bourse
    Et le jeu est ouvert
    Quand je clique sur "Paysan"
    Alors la troupe Paysan compte 1 recrues à l'écran
    Et la bourse à l'écran contient 90 or
    Et la troupe Paysan défile 1 fois sur le champ de bataille
    Et la troupe Paysan coûte maintenant 11 or
    Et l'écran affiche "Ton armée frappe à"

  @navigateur
  Scénario: Une troupe verrouillée dit comment l'obtenir et ne se recrute pas
    Étant donné la troupe à l'écran est vide, avec 5 000 or en bourse
    Et le jeu est ouvert
    Alors la troupe Soldat se montre verrouillée avec "Bats le boss de la zone 1"
    Et la troupe Chevalier se montre verrouillée avec "Bats le boss de la zone 3"
    Et la troupe Champion se montre verrouillée avec "Adoubement du Champion (Arbre)"
    Et la troupe Paladin se montre verrouillée avec "Ordre des Paladins (Arbre)"
    Quand la troupe verrouillée Soldat est cliquée
    Alors la bourse à l'écran contient 5 000 or

  @navigateur
  Scénario: La carte et le champ de bataille annoncent les dégâts par seconde
    Étant donné la troupe Paysan forme seule l'armée, avec 1 recrue
    Et le jeu est ouvert
    Alors l'écran affiche "+2,5 dégâts/s"
    Et l'écran affiche "Ton armée frappe à 4,4 dégâts/s"

  @navigateur
  Scénario: Au téléphone, la première recrue se prend sans défiler
    Étant donné la troupe attend sa première recrue, avec 80 or en bourse
    Et le jeu est ouvert
    Et la troupe se recrute sur un téléphone
    Alors la troupe propose sa première recrue à l'écran
    Quand la troupe est recrutée 3 fois depuis cet appel
    Alors la troupe ne propose plus de première recrue

  Scénario: L'or s'arrête à un maximum au lieu de casser
    Étant donné une bourse enregistrée après avoir débordé
    Alors la bourse affiche "1,8 e308"
    Quand la bourse gagne autant qu'elle contient déjà
    Alors la bourse affiche "1,8 e308"
    Étant donné la troupe Paysan déjà recrutée 0 fois
    Quand la troupe est recrutée en "MAX"
    Alors la troupe compte 5048 recrues de plus
    Et la bourse affiche "1,1 e307"
