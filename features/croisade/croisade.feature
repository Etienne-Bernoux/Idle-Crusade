# language: fr
Fonctionnalité: Partir en Croisade
  Après cinq zones vaincues, on peut recommencer depuis le début en échange de
  points de Gloire. La Gloire promise dépend des vagues vaincues et surtout de
  la profondeur atteinte.

  Plan du Scénario: La Croisade s'ouvre après cinq zones vaincues
    Alors après <zones> zones vaincues la Croisade est "<état>"

    Exemples:
      | zones | état    |
      | 0     | fermée  |
      | 4     | fermée  |
      | 5     | ouverte |
      | 12    | ouverte |

  Plan du Scénario: La Gloire gagnée grandit avec les vagues et la profondeur
    Alors une Croisade de <vagues> vagues, poussée jusqu'à la zone <zone>, rapporte <gloire> Gloire

    Exemples:
      | zone | vagues | gloire |
      | 5    | 70     | 83     |
      | 6    | 80     | 113    |
      | 7    | 92     | 153    |
      | 10   | 140    | 383    |

  Scénario: La profondeur compte plus que la durée
    Alors une Croisade de 140 vagues, poussée jusqu'à la zone 5, rapporte 118 Gloire
    Et une Croisade de 70 vagues, poussée jusqu'à la zone 7, rapporte 133 Gloire

  Scénario: Sans vague vaincue, il n'y a aucune Gloire à gagner
    Alors une Croisade de 0 vagues, poussée jusqu'à la zone 12, rapporte 0 Gloire
