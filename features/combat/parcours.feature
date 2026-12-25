# language: fr
Fonctionnalité: Frapper et laisser frapper
  Le joueur peut frapper l'ennemi à la main. Une armée, elle, le fait toute
  seule et enchaîne les ennemis.

  @navigateur
  Scénario: Sans armée, l'ennemi ne souffre que des clics
    Étant donné au combat, un "Loup Galeux" à 50 points de vie face à 0 paysans
    Et le jeu est ouvert
    Et au combat, le temps est suspendu
    Quand au combat, 10 battements passent
    Alors l'ennemi a encore 50 points de vie
    Quand je clique sur l'ennemi
    Alors l'ennemi a perdu 8 points de vie, ou 24 sur un critique

  @navigateur
  Scénario: Une armée blesse l'ennemi toute seule, puis le suivant arrive
    Étant donné au combat, un "Loup Galeux" à 50 points de vie face à 2 paysans
    Et le jeu est ouvert
    Alors l'ennemi a moins de 50 points de vie
    Et l'ennemi suivant, "Orc Brute", se présente

  @navigateur
  Scénario: Les dégâts et l'or qui s'envolent séparent les milliers
    Étant donné au combat, la zone 5 avec 60 champions
    Et le jeu est ouvert
    Alors au combat, les dégâts et l'or qui s'envolent séparent les milliers
