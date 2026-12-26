# language: fr
Fonctionnalité: Jouer une manche au Pas de tir
  Le Pas de tir s'ouvre par-dessus le jeu. Le combat continue dans le bandeau du haut,
  et la volée gagnée se voit sur l'armée au retour.

  @navigateur
  Plan du Scénario: Le bouton n'apparaît qu'une fois le Pas de tir ouvert
    Étant donné le tir attend un camp de 20 paysans
    Et mon record est la zone <record>
    Et le jeu est ouvert
    Alors le tir montre <boutons> bouton

    Exemples:
      | record | boutons |
      | 1      | 0       |
      | 2      | 1       |

  @navigateur
  Scénario: Toucher une cible lance une volée qui survit à une relance du jeu
    Étant donné le tir attend un camp de 20 paysans
    Et mon record est la zone 2
    Et le jeu est ouvert
    Quand le tir commence
    Et une flèche touche la première cible à l'écran
    Alors le tir laisse le combat continuer
    Et la manche affiche "×1,2"
    Quand la manche va à son terme
    Et je clique sur "Au combat !"
    Alors la volée "×1,2" est affichée et l'armée brille
    Quand je relance le jeu
    Alors la volée "×1,2" est affichée et l'armée brille

  @navigateur
  Scénario: Revenir au combat met la manche en pause
    Étant donné le tir attend un camp de 20 paysans
    Et mon record est la zone 2
    Et le jeu est ouvert
    Quand le tir commence
    Et une flèche touche la première cible à l'écran
    Et je clique sur "Revenir au combat"
    Alors le tir propose "Reprendre"
    Quand le tir commence
    Alors la manche affiche "×1,2"

  @navigateur
  Scénario: Une annonce de boss rend la main au joueur
    Étant donné le tir est ouvert face à un boss qui va annoncer
    Et mon record est la zone 2
    Et le jeu est ouvert
    Quand le tir commence
    Alors le tir se ferme tout seul sur l'annonce du boss
    Et le tir propose "Reprendre"

  @navigateur
  Scénario: Sans aucune cible touchée, on peut rejouer tout de suite
    Étant donné le tir attend un camp de 20 paysans
    Et mon record est la zone 2
    Et le jeu est ouvert
    Quand le tir commence
    Et la manche va à son terme
    Et je clique sur "Rejouer"
    Alors la manche affiche "×1"
