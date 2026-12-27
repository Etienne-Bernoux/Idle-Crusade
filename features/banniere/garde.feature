# language: fr
Fonctionnalité: La bannière garde un oiseau
  Chaque Sceau apprend un oiseau à la bannière. Attrapé quand elle est libre, il
  s'y pose au lieu d'agir ; on le relâche d'un toucher, quand on veut.

  @navigateur
  Scénario: L'aigle attrapé se pose sur la bannière et attend qu'on le relâche
    Étant donné la bannière d'une armée portant 1 Sceaux
    Et le jeu est ouvert
    Quand le visiteur "aigle" se présente
    Et le visiteur est attrapé
    Alors la bannière porte l'oiseau "aigle"
    Et la bannière n'a lancé aucun élan
    Et l'écran affiche "Perché jusqu'au prochain boss"
    Quand la bannière est activée au clavier sous le nom "Relâcher l'aigle"
    Alors la bannière a lancé l'élan "Ban de guerre"
    Et la bannière est libre

  @navigateur
  Scénario: Avec le seul Sceau du Pèlerin, le coq agit comme d'habitude
    Étant donné la bannière d'une armée portant 1 Sceaux
    Et le jeu est ouvert
    Quand le visiteur "coq" se présente
    Et le visiteur est attrapé
    Alors la bannière a lancé l'élan "Jour de marché"
    Et la bannière est libre

  @navigateur
  Scénario: Bannière occupée, le deuxième aigle agit tout de suite
    Étant donné la bannière d'une armée qui garde déjà l'oiseau "aigle"
    Et le jeu est ouvert
    Quand le visiteur "aigle" se présente
    Et le visiteur est attrapé
    Alors la bannière a lancé l'élan "Ban de guerre"
    Et la bannière porte l'oiseau "aigle"
    Quand la bannière est touchée
    Alors la bannière est libre
    Et la bannière a lancé l'élan "Ban de guerre"

  @navigateur
  Scénario: Avec un Sceau en argent la bannière annonce toute la Croisade
    Étant donné la bannière d'une armée portant le Sceau de la Solde en argent
    Et le jeu est ouvert
    Quand le visiteur "coq" se présente
    Et le visiteur est attrapé
    Alors la bannière porte l'oiseau "coq"
    Et l'écran affiche "Perché jusqu'à la fin de la Croisade"

  @navigateur
  Scénario: Deux touchers rapides ne relâchent qu'une fois
    Étant donné la bannière d'une armée qui garde déjà l'oiseau "coq"
    Et le jeu est ouvert
    Quand la bannière est touchée deux fois de suite
    Alors la bannière est libre
    Et la bannière a lancé l'élan "Jour de marché"
    Et l'écran affiche "Jour de marché ! Or ×5"

  @navigateur
  Scénario: Le corbeau reste perché tant que tout est prêt
    Étant donné la bannière d'une armée qui garde déjà l'oiseau "corbeau"
    Et le jeu est ouvert
    Quand la bannière est touchée
    Alors l'écran affiche "Tout est déjà prêt !"
    Et la bannière porte l'oiseau "corbeau"

  @navigateur
  Scénario: Le corbeau relâché recharge les compétences
    Étant donné la bannière d'une armée qui garde déjà l'oiseau "corbeau"
    Et le jeu est ouvert
    Quand je clique sur "Cri de Guerre"
    Alors le visiteur attendu voit "Cri de Guerre" indisponible
    Quand la bannière est touchée
    Alors le visiteur a rendu "Cri de Guerre" disponible
    Et la bannière est libre

  @navigateur
  Scénario: Sous Serment un oiseau appris agit tout de suite
    Étant donné la bannière d'une armée sous le Serment de la Solde, avec le Sceau du Pèlerin
    Et le jeu est ouvert
    Quand le visiteur "aigle" se présente
    Et le visiteur est attrapé
    Alors la bannière a lancé l'élan "Ban de guerre"
    Et la bannière est libre

  @navigateur
  Scénario: La colombe ne se perche pas
    Étant donné la bannière d'une armée portant 3 Sceaux
    Et le jeu est ouvert
    Quand le visiteur "colombe" se présente
    Et le visiteur est attrapé
    Alors la colombe de rang 2 suit
    Et la bannière est libre

  @navigateur
  Scénario: L'oiseau gardé survit au rechargement
    Étant donné la bannière d'une armée portant 1 Sceaux
    Et le jeu est ouvert
    Quand le visiteur "aigle" se présente
    Et le visiteur est attrapé
    Et je relance le jeu
    Alors la bannière porte l'oiseau "aigle"

  @navigateur
  Plan du Scénario: La bannière se vide au départ
    Étant donné la bannière d'une armée qui garde l'oiseau "coq" devant un départ
    Et le jeu est ouvert
    Quand j'ouvre l'écran "<écran>"
    Et je clique sur "<départ>"
    Alors la bannière est libre

    Exemples:
      | écran    | départ                |
      | Croisade | Partir en Croisade    |
      | Légende  | Entrer dans la Légende |

  @navigateur
  Scénario: L'écran de Croisade dit quel oiseau apprend chaque Serment
    Étant donné la bannière d'une armée devant le choix d'un Serment
    Et le jeu est ouvert
    Quand j'ouvre l'écran "Croisade"
    Alors la bannière apprend au Pèlerin l'aigle, aux Mains nues le corbeau et à la Solde le coq, sans déborder à 375 px

  @navigateur
  Scénario: Relâché aussitôt posé, l'oiseau ne laisse pas son annonce revenir
    Étant donné la bannière d'une armée portant 1 Sceaux
    Et le jeu est ouvert
    Quand le visiteur "aigle" se présente
    Et le visiteur est attrapé
    Et la bannière est touchée
    Alors la bannière est libre
    Et la bannière ne réaffiche pas "Perché" trois secondes plus tard
