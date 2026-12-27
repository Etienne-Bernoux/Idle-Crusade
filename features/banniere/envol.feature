# language: fr
Fonctionnalité: L'oiseau gardé s'envole
  En bois, il ne reste que jusqu'au prochain boss. En or, son départ de la
  bannière se fête, sans rien ajouter à son effet.

  @navigateur
  Scénario: En bois, l'oiseau non relâché s'envole au boss suivant
    Étant donné la bannière garde un aigle avec un Sceau en bois, devant le boss de la zone 3
    Et la bannière est vue sur un téléphone
    Et le jeu est ouvert
    Alors l'écran affiche "L'aigle s'est envolé !"
    Et la bannière est libre
    Et la bannière n'a lancé aucun élan
    Et la bannière laisse les chemins du carrefour tapables sans défiler

  @navigateur
  Scénario: En argent, l'oiseau reste après le boss
    Étant donné la bannière garde un aigle avec un Sceau en argent, devant le boss de la zone 6
    Et le jeu est ouvert
    Alors la bannière passe à la zone 7
    Et la bannière porte l'oiseau "aigle"

  @navigateur
  Scénario: Attrapé pendant un boss, l'oiseau en bois s'envole à la chute de ce boss
    Étant donné la bannière d'un camp sans armée devant un boss presque vaincu
    Et le jeu est ouvert
    Quand le visiteur "aigle" se présente
    Et le visiteur est attrapé
    Alors la bannière porte l'oiseau "aigle"
    Quand la bannière voit le boss achevé d'une Frappe
    Alors l'écran affiche "L'aigle s'est envolé !"
    Et la bannière est libre

  @navigateur
  Scénario: Pendant une absence, l'oiseau en bois part sans rien dire
    Étant donné la bannière garde un aigle avec un Sceau en bois, à quelques ennemis du boss
    Et le jeu est ouvert
    Quand la bannière est laissée le temps de plusieurs battements
    Alors la bannière est libre
    Et la bannière n'annonce aucun envol

  @navigateur
  Plan du Scénario: Le spectacle grandit avec le Sceau
    Étant donné la bannière garde un aigle dont le Sceau du Pèlerin porte le record <record>
    Et le jeu est ouvert
    Quand la bannière est touchée
    Alors la bannière fait voler l'aigle avec <gerbes> gerbes de plumes, sans capter le doigt
    Et la bannière a lancé l'élan "Ban de guerre"
    Et la bannière finit par ranger sa scène

    Exemples:
      | record | gerbes |
      | 14     | 0      |
      | 15     | 1      |
      | 18     | 4      |

  @navigateur
  Scénario: Avec les animations réduites, seul le texte annonce le départ
    Étant donné la bannière garde un aigle dont le Sceau du Pèlerin porte le record 18
    Et le jeu est ouvert
    Et la bannière est vue avec les animations réduites
    Quand la bannière est touchée
    Alors l'écran affiche "Ban de guerre ! Armée ×4"
    Et la bannière ne montre aucune scène d'envol
