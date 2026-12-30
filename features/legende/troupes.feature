# language: fr
Fonctionnalité: Les troupes de Légende
  Cent points de Légende donnent à une troupe un nouveau costume et un exploit
  qui part tout seul. C'est acquis pour toujours.

  Scénario: La Légende débloque une troupe pour 100 points
    Alors la Légende avec 130 points débloque "La Jacquerie" et en garde 30

  Plan du Scénario: La Légende refuse ce qu'on ne peut pas payer ou ce qui n'est pas prêt
    Alors la Légende avec <points> points refuse de débloquer "<nom>"

    Exemples:
      | nom                | points |
      | La Jacquerie       | 99     |
      | La Grande Charge   | 0      |
      | La Pluie de lances | 500    |
      | Le Géant           | 500    |
      | Le Jugement        | 500    |

  @navigateur
  Scénario: La Légende débloque la Jacquerie depuis son écran et le paysan change de costume
    Étant donné une Légende déjà vécue, avec 150 points à placer
    Et le jeu est ouvert
    Quand j'ouvre l'écran "Légende"
    Alors la Légende montre "La Pluie de lances" comme "Bientôt"
    Quand la Légende me fait débloquer "La Jacquerie"
    Alors la Légende montre "La Jacquerie" comme "Débloquée"
    Et l'écran affiche "Panthéon — 50 points à placer"
    Et la Légende habille le "paysan" de son nouveau costume

  @navigateur
  Scénario: La Légende refuse une troupe quand les points manquent
    Étant donné une Légende déjà vécue, avec 99 points à placer
    Et le jeu est ouvert
    Quand j'ouvre l'écran "Légende"
    Alors la Légende refuse le bouton de "La Jacquerie"

  @navigateur
  Scénario: La Légende suivante garde la troupe débloquée
    Étant donné une Légende prête avec la troupe "La Grande Charge" déjà débloquée
    Et le jeu est ouvert
    Quand j'ouvre l'écran "Légende"
    Et j'entre de nouveau dans la Légende
    Alors l'écran affiche "LÉGENDE #2"
    Quand j'ouvre l'écran "Légende"
    Alors la Légende montre "La Grande Charge" comme "Débloquée"

  @navigateur
  Scénario: La redistribution de la Légende ne rend pas les points d'une troupe
    Étant donné une Légende déjà vécue, avec 112 points à placer
    Et le jeu est ouvert
    Quand j'ouvre l'écran "Légende"
    Et la Légende me fait débloquer "La Jacquerie"
    Et je place au Panthéon des points sur "Fureur Éternelle"
    Et je confirme la redistribution des points de Légende
    Alors l'écran affiche "Panthéon — 12 points à placer"
    Et la Légende montre "La Jacquerie" comme "Débloquée"
