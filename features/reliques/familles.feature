# language: fr
Fonctionnalité: Les familles de reliques
  Porter deux, puis quatre reliques d'une même famille l'éveille. Seules les pièces
  portées comptent, quelle que soit leur rareté, et chaque palier se voit à l'écran.

  Plan du Scénario: la famille s'éveille à deux pièces et se complète à quatre
    Quand les reliques portées sont "<reliques>"
    Alors la relique compte <pièces> pièces pour la famille "La Meute", au palier <palier>

    Exemples:
      | reliques                                                              | pièces | palier |
      | Cotte de Mailles                                                      | 1      | 0      |
      | Cotte de Mailles, Bannière du Loup                                    | 2      | 2      |
      | Cotte de Mailles, Bannière du Loup, Dague du Traître                  | 3      | 2      |
      | Cotte de Mailles, Bannière du Loup, Dague du Traître, Œil du Faucon   | 4      | 4      |

  Scénario: une relique partagée compte pour deux familles
    Quand les reliques portées sont "Heaume Terni, Oriflamme, Lanterne du Veilleur"
    Alors la relique compte 2 pièces pour la famille "Les Oiseleurs", au palier 2
    Et la relique compte 2 pièces pour la famille "Les Pourfendeurs", au palier 2

  Scénario: sous un Serment les familles dorment
    Quand les reliques portées sous Serment sont "Cotte de Mailles, Bannière du Loup, Dague du Traître, Œil du Faucon"
    Alors la relique compte 4 pièces pour la famille "La Meute", au palier 0

  Scénario: sous le Vœu de Fer seule l'arme compte
    Quand les reliques portées sous le Vœu de Fer sont "Cotte de Mailles, Bannière du Loup, Dague du Traître, Œil du Faucon"
    Alors la relique compte 1 pièces pour la famille "La Meute", au palier 0

  Scénario: une relique qui endort une famille n'est plus proposée à équiper
    Quand les reliques portées sont "Cotte de Mailles, Bannière du Loup"
    Alors la relique du sac "Oriflamme" annonce "🌙 endort la Meute" et n'est pas à équiper

  Scénario: une relique qui complète une famille le dit avant d'être portée
    Quand les reliques portées sont "Cotte de Mailles, Bannière du Loup, Dague du Traître"
    Alors la relique du sac "Œil du Faucon" annonce "🌙 complète la Meute" et reste à équiper

  @navigateur
  Scénario: la deuxième pièce allume la pastille et le sol, et le bandeau attend la fermeture du sac
    Étant donné la relique "Cotte de Mailles" rare à +0 est équipée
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
    Étant donné la relique "Cotte de Mailles" rare à +0 est équipée
    Et la relique "Bannière du Loup" rare attend dans le sac
    Et le jeu est ouvert
    Quand la relique pastille "🌙 1/4" est touchée
    Alors la relique de famille montre "Cotte de Mailles" comme "portée"
    Et la relique de famille montre "Bannière du Loup" comme "dans le sac"
    Et la relique de famille montre "Œil du Faucon" comme "à trouver"
