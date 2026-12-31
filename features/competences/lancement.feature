# language: fr
Fonctionnalité: Lancer une compétence
  Un clic lance la compétence : elle agit quelques secondes, puis son bouton
  reste grisé le temps de la recharge. Une nouvelle Croisade la rend prête.

  @navigateur
  Scénario: Le Cri de Guerre double les dégâts, puis se recharge
    Étant donné la compétence sera lancée par une armée de 5 paysans
    Et le jeu est ouvert
    Quand la compétence "Cri de Guerre" est lancée
    Alors la compétence "Cri de Guerre" agit et double les dégâts de l'armée
    Et la compétence "Cri de Guerre" retombe et attend sa recharge

  @navigateur
  Scénario: Une nouvelle Croisade rend les compétences prêtes
    Étant donné la compétence est mise à l'épreuve après cinq zones vaincues
    Et le jeu est ouvert
    Quand la compétence "Cri de Guerre" est lancée
    Et j'ouvre l'écran "Croisade"
    Et je clique sur "Partir en Croisade"
    Alors la compétence "Cri de Guerre" est de nouveau prête

  @navigateur
  Scénario: Au téléphone, la compétence écrit son effet, compte son temps d'effet puis sa recharge
    Étant donné la compétence sera lancée par une armée de 30 paysans
    Et le jeu est ouvert
    Et la compétence se joue sur un téléphone
    Alors la compétence "Cri de Guerre" écrit "×2" et "10 s" sous son icône
    Quand la compétence "Cri de Guerre" est lancée
    Alors la compétence "Cri de Guerre" compte son temps d'effet en secondes
    Et la compétence "Cri de Guerre" compte sa recharge en secondes
