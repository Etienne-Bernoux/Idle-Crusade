# language: fr
Fonctionnalité: Partir en Croisade sous Serment
  Le Serment se jure dans l'écran de Croisade. Il se joue seul : zone 1, Terres
  de Croisade, sans Vœu. Le manquer ne coûte que cette Croisade.

  @navigateur
  Scénario: Jurer un Serment et voir sa cible pendant la partie
    Étant donné un serment peut être juré, un Vœu étant en cours
    Et le jeu est ouvert
    Quand j'ouvre l'écran "Croisade"
    Et le serment "Serment du Pèlerin" est choisi
    Et je clique sur "Jurer et partir en Croisade"
    Alors le serment en cours rappelle "L'Arbre dort" et vise la zone 13
    Et le serment a remplacé le Vœu
    Quand je relance le jeu
    Alors le serment en cours rappelle "L'Arbre dort" et vise la zone 13

  @navigateur
  Scénario: Vaincre la zone visée plante une bannière sur l'armée
    Étant donné un serment "Serment du Pèlerin" à un coup de sa cible
    Et le jeu est ouvert
    Alors l'écran affiche "Sceau gagné !"
    Et le sceau du "Serment du Pèlerin" flotte au-dessus de l'armée
    Quand je relance le jeu
    Alors le sceau du "Serment du Pèlerin" flotte au-dessus de l'armée

  @navigateur
  Scénario: Entrer dans la Légende garde les Sceaux et met fin au Serment
    Étant donné un serment "Serment de la Solde" en cours, son Sceau en argent, devant la Légende
    Et le jeu est ouvert
    Quand j'ouvre l'écran "Légende"
    Et je clique sur "Entrer dans la Légende"
    Alors le serment est terminé
    Et le sceau du "Serment de la Solde" flotte au-dessus de l'armée
