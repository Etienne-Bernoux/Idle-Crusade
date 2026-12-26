# language: fr
Fonctionnalité: Jouer sous un Vœu
  Le Vœu se choisit sur l'écran de Croisade et change la partie qui commence.

  @navigateur
  Scénario: Partir avec le Vœu de Silence coupe les compétences
    Étant donné le vœu de la branche Guerre est mérité après cinq zones vaincues
    Et le jeu est ouvert
    Alors le vœu n'empêche pas encore de lancer "Cri de Guerre"
    Quand j'ouvre l'écran "Croisade"
    Et le vœu "Vœu de Silence" est choisi
    Et je clique sur "Partir en Croisade"
    Alors le vœu interdit de lancer "Cri de Guerre"

  @navigateur
  Scénario: Sous le Vœu de Fer, il ne reste que l'emplacement d'arme
    Étant donné le vœu de Fer est en cours
    Et le jeu est ouvert
    Alors le vœu ne laisse que l'emplacement "Arme"
    Et le vœu explique la fermeture de 3 emplacements
    Et le vœu "Vœu de Fer" est nommé près de la zone

  @navigateur
  Scénario: Sous le Vœu de Silence, la Percée entame l'armure du boss
    Étant donné le vœu de Silence est en cours devant le boss de la zone 1
    Et le jeu est ouvert
    Alors le vœu ne laisse au boss que 12 % d'armure
