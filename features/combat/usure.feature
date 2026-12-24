# language: fr
Fonctionnalité: L'ennemi accuse les coups
  L'allure de l'ennemi se dégrade trois fois : aux trois quarts, à la moitié et
  au quart de sa vie.

  Plan du Scénario: Trois stades d'usure
    Alors un ennemi à <vie> points de vie sur 100 en est au stade d'usure <stade>

    Exemples:
      | vie | stade |
      | 100 | 0     |
      | 76  | 0     |
      | 75  | 1     |
      | 51  | 1     |
      | 50  | 2     |
      | 26  | 2     |
      | 25  | 3     |
