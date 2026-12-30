# language: fr
Fonctionnalité: Les familles de reliques
  Porter deux, puis quatre reliques d'une même famille l'éveille. Seules les pièces
  portées comptent, quelle que soit leur rareté, et chaque palier se voit à l'écran.

  Plan du Scénario: la famille s'éveille à deux pièces et se complète à quatre
    Quand les reliques portées sont "<reliques>"
    Alors la relique compte <pièces> pièces pour la famille "La Meute", au palier <palier>

    Exemples:
      | reliques                                                     | pièces | palier |
      | Peau de Loup                                                 | 1      | 0      |
      | Peau de Loup, Bannière du Loup                               | 2      | 2      |
      | Peau de Loup, Bannière du Loup, Arc Lunaire                  | 3      | 2      |
      | Peau de Loup, Bannière du Loup, Arc Lunaire, Amulette d'Os   | 4      | 4      |

  Plan du Scénario: les Pourfendeurs laissent plus de temps pour parer, puis élargissent la faille
    Quand les reliques portées sont "<reliques>"
    Alors la relique portée laisse parer l'annonce jusqu'au battement <dernier>
    Et la relique portée ouvre une faille de <faille> coups, <riposte> avec la Riposte

    Exemples:
      | reliques                                                                                    | dernier | faille | riposte |
      | Épée Pourfendeuse                                                                           | 6       | 6      | 10      |
      | Épée Pourfendeuse, Heaume du Tueur de Rois                                                  | 8       | 6      | 10      |
      | Épée Pourfendeuse, Heaume du Tueur de Rois, Étendard de la Foudre, Pierre de Foudre         | 8       | 8      | 12      |

  Plan du Scénario: les Tambours font attendre la cadence, puis la font monter deux fois plus vite
    Quand les reliques portées sont "<reliques>"
    Alors la relique portée laisse passer <silence> battements avant le premier point perdu
    Et la relique portée donne <rythme> en rythme et <parfait> parfait

    Exemples:
      | reliques                                                              | silence | rythme | parfait |
      | Masse du Briseur                                                      | 2       | 1      | 2       |
      | Masse du Briseur, Gantelet Brisé                                      | 4       | 1      | 2       |
      | Masse du Briseur, Gantelet Brisé, Timbales de Guerre, Grelots du Fou  | 4       | 2      | 4       |

  Scénario: sous un Serment les familles dorment
    Quand les reliques portées sous Serment sont "Peau de Loup, Bannière du Loup, Arc Lunaire, Amulette d'Os"
    Alors la relique compte 4 pièces pour la famille "La Meute", au palier 0

  Scénario: sous le Vœu de Fer seule l'arme compte
    Quand les reliques portées sous le Vœu de Fer sont "Peau de Loup, Bannière du Loup, Arc Lunaire, Amulette d'Os"
    Alors la relique compte 1 pièces pour la famille "La Meute", au palier 0

  Scénario: une relique qui endort une famille n'est plus proposée à équiper
    Quand les reliques portées sont "Peau de Loup, Bannière du Loup"
    Alors la relique du sac "Oriflamme" annonce "🌙 endort la Meute" et n'est pas à équiper

  Scénario: une relique qui complète une famille le dit avant d'être portée
    Quand les reliques portées sont "Peau de Loup, Bannière du Loup, Arc Lunaire"
    Alors la relique du sac "Amulette d'Os" annonce "🌙 complète la Meute" et reste à équiper

  Plan du Scénario: les Oiseleurs retiennent les oiseaux, puis les rappellent plus tôt
    Quand les reliques portées sont "<reliques>"
    Alors la relique portée retient l'oie "<oie>" et la première colombe "<colombe>"
    Et la relique portée ramène l'oiseau suivant après "<attente>" de l'attente

    Exemples:
      | reliques                                                                  | oie  | colombe | attente |
      | Dague du Traître                                                          | 12 s | 7 s     | 100 %   |
      | Dague du Traître, Cape de Plumes                                          | 18 s | 10,5 s  | 100 %   |
      | Dague du Traître, Cape de Plumes, Étendard Ailé, Anneau du Corbeau        | 18 s | 10,5 s  | 80 %    |

  @navigateur
  Scénario: deux pièces des Oiseleurs gardent l'oiseau plus longtemps, et ça se voit
    Étant donné la relique "Dague du Traître" rare à +0 est équipée
    Et la relique "Cape de Plumes" rare à +0 est équipée
    Et le jeu des reliques est ouvert avec ses oiseaux à la demande
    Quand la relique attend l'oie
    Alors la relique des Oiseleurs la montre avec sa traînée, pour "18 s", sans petit

  @navigateur
  Scénario: quatre pièces des Oiseleurs font voler un petit à côté, qu'on peut toucher
    Étant donné la relique "Dague du Traître" rare à +0 est équipée
    Et la relique "Cape de Plumes" rare à +0 est équipée
    Et la relique "Étendard Ailé" rare à +0 est équipée
    Et la relique "Anneau du Corbeau" rare à +0 est équipée
    Et le jeu des reliques est ouvert avec ses oiseaux à la demande
    Quand la relique attend l'oie
    Et la relique du petit oiseau est touchée
    Alors l'écran affiche "🪿 +"

  Plan du Scénario: la Meute envoie plus de cibles dorées, puis des cibles plus grandes
    Quand les reliques portées sont "<reliques>"
    Alors la relique portée ouvre une manche à "<dorées>" cibles dorées, des cibles à "<taille>"

    Exemples:
      | reliques                                                     | dorées | taille |
      | Peau de Loup                                                 | 1      | 100 %  |
      | Peau de Loup, Bannière du Loup                               | 2      | 100 %  |
      | Peau de Loup, Bannière du Loup, Arc Lunaire, Amulette d'Os   | 3      | 125 %  |

  @navigateur
  Scénario: la deuxième pièce allume la pastille et le sol, et le bandeau attend la fermeture du sac
    Étant donné la relique "Peau de Loup" rare à +0 est équipée
    Et la relique "Bannière du Loup" rare attend dans le sac
    Et le jeu est ouvert
    Alors la relique compte à l'écran "🌙 1/4" et le sol de l'armée reste nu
    Quand le sac de reliques est ouvert
    Alors la relique du sac "Bannière du Loup" prévient "🌙 réveille la Meute"
    Quand la relique du sac "Bannière du Loup" est touchée
    Alors le bandeau de la relique se tait tant que le sac est ouvert
    Quand le sac de reliques est refermé
    Alors l'écran affiche "🌙 La Meute s’éveille !"
    Et la relique compte à l'écran "🌙 2/4" et le sol de l'armée s'allume

  @navigateur
  Scénario: toucher la pastille déplie les pièces de la famille
    Étant donné la relique "Peau de Loup" rare à +0 est équipée
    Et la relique "Bannière du Loup" rare attend dans le sac
    Et le jeu est ouvert
    Quand la relique pastille "🌙 1/4" est touchée
    Alors la relique de famille montre "Peau de Loup" comme "portée"
    Et la relique de famille montre "Bannière du Loup" comme "dans le sac"
    Et la relique de famille montre "Amulette d'Os" comme "à trouver"
    Et la relique de famille annonce "s’éveille avec le Pas de tir"

  @navigateur
  Scénario: deux pièces des Tambours croisent les baguettes sous l'anneau
    Étant donné la relique "Masse du Briseur" rare à +0 est équipée
    Et la relique "Gantelet Brisé" rare à +0 est équipée
    Et le jeu est ouvert
    Alors la relique des Tambours met des baguettes sous l'anneau, sans second cercle
    Quand la relique pastille "🪘 2/4" est touchée
    Alors la relique de famille annonce "Ta cadence attend quand tu t’arrêtes."

  @navigateur
  Scénario: quatre pièces des Tambours font battre un second cercle
    Étant donné la relique "Masse du Briseur" rare à +0 est équipée
    Et la relique "Gantelet Brisé" rare à +0 est équipée
    Et la relique "Timbales de Guerre" rare à +0 est équipée
    Et la relique "Grelots du Fou" rare à +0 est équipée
    Et le jeu est ouvert
    Alors la relique des Tambours met des baguettes sous l'anneau et un second cercle qui bat

  @navigateur
  Scénario: la Meute complète se voit au Pas de tir
    Étant donné mon record est la zone 3
    Et la relique "Peau de Loup" rare à +0 est équipée
    Et la relique "Bannière du Loup" rare à +0 est équipée
    Et la relique "Arc Lunaire" rare à +0 est équipée
    Et la relique "Amulette d'Os" rare à +0 est équipée
    Et le jeu est ouvert
    Quand la relique est mise à l’épreuve au Pas de tir
    Alors la relique de la Meute montre une cible cerclée d'argent et une cible de lune

  @navigateur
  Scénario: deux pièces des Pourfendeurs sauvent une parade tardive
    Étant donné la relique attend le boss qui lance sa carapace
    Et la relique "Épée Pourfendeuse" rare à +0 est équipée
    Et la relique "Heaume du Tueur de Rois" rare à +0 est équipée
    Et le jeu est ouvert
    Quand la relique laisse passer le temps habituel de la parade
    Et la relique pare l'annonce en retard
    Alors la relique ouvre la faille, sans éclair

  @navigateur
  Scénario: quatre pièces des Pourfendeurs fendent le boss d'un éclair tant que la faille dure
    Étant donné la relique attend le boss qui lance sa carapace
    Et la relique "Épée Pourfendeuse" rare à +0 est équipée
    Et la relique "Heaume du Tueur de Rois" rare à +0 est équipée
    Et la relique "Étendard de la Foudre" rare à +0 est équipée
    Et la relique "Pierre de Foudre" rare à +0 est équipée
    Et le jeu est ouvert
    Quand la relique pare l'annonce en retard
    Alors la relique ouvre la faille, fendue d'un éclair

  @navigateur
  Scénario: sous le Vœu de Silence les Pourfendeurs le disent
    Étant donné la relique "Épée Pourfendeuse" rare à +0 est équipée
    Et la relique "Heaume du Tueur de Rois" rare à +0 est équipée
    Et la relique attend sous le Vœu de Silence
    Et le jeu est ouvert
    Quand la relique pastille "🌩️ 2/4" est touchée
    Alors la relique de famille annonce "pas d’annonce sous Silence"
