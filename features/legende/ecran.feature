# language: fr
Fonctionnalité: L'écran de la Légende
  Il dit ce qu'on perd, ce qu'on garde et combien de points on emporte, puis
  c'est là qu'on les place au Panthéon. Il tient en trois onglets, les points à
  placer restant en vue sur chacun.

  @navigateur
  Scénario: La Légende se range en trois onglets et garde les points à placer en vue
    Étant donné une Légende déjà vécue, avec 19 points à placer
    Et le jeu est ouvert
    Quand j'ouvre l'écran "Légende"
    Alors la Légende propose les onglets "Entrer", "Troupes" et "Panthéon"
    Et la Légende garde "19 points de Légende à placer" en vue sur chaque onglet

  @navigateur
  Scénario: La Légende prête s'ouvre sur l'onglet pour y entrer
    Étant donné une Légende déjà vécue, avec 19 points à placer
    Et le jeu est ouvert
    Quand j'ouvre l'écran "Légende"
    Alors la Légende s'ouvre sur l'onglet "Entrer"

  @navigateur
  Scénario: La Légende fermée, avec des points en réserve, s'ouvre sur le Panthéon
    Étant donné une Légende encore fermée avec 7 points à placer
    Et le jeu est ouvert
    Quand j'ouvre l'écran "Légende"
    Alors la Légende s'ouvre sur l'onglet "Panthéon"

  @navigateur
  Scénario: La Légende fermée, sans point, s'ouvre sur ce qu'il reste à faire
    Étant donné une Légende encore fermée, la zone 8 étant la plus profonde atteinte
    Et le jeu est ouvert
    Quand j'ouvre l'écran "Légende"
    Alors la Légende s'ouvre sur l'onglet "Entrer"

  @navigateur
  Scénario: Avant la zone 10, l'écran de la Légende dit où aller
    Étant donné une Légende encore fermée, la zone 8 étant la plus profonde atteinte
    Et le jeu est ouvert
    Quand j'ouvre l'écran "Légende"
    Alors l'écran affiche "Bats le boss de la zone 10 pour entrer dans la Légende."
    Et l'écran affiche "Plus profond atteint : 8 / 10"

  @navigateur
  Scénario: Entrer dans la Légende vide l'Arbre et donne les points promis
    Étant donné une Légende prête, la zone 14 étant la plus profonde atteinte, avec 500 Gloire et le Cierge de Croisade acquis
    Et le jeu est ouvert
    Quand j'ouvre l'écran "Légende"
    Alors la Légende promet "+10" points
    Et la Légende annonce qu'on perd :
      | Ton or                                    |
      | Ta Gloire, l'Arbre et les Échos           |
      | Ton Vœu en cours                          |
      | Tes troupes et leurs améliorations        |
      | Tes compagnonnages                        |
      | Ta progression de zone                    |
      | Ton biome : retour aux Terres de Croisade |
    Et la Légende annonce qu'on garde :
      | Toutes tes reliques        |
      | Ton Panthéon et tes points |
      | Ton record de profondeur   |
    Quand je clique sur "Entrer dans la Légende"
    Alors l'écran affiche "LÉGENDE #1"
    Et la Légende a ramené à "Forêt Sombre" sans Gloire ni nœud acquis
    Quand j'ouvre l'écran "Légende"
    Alors la Légende s'ouvre sur l'onglet "Panthéon"
    Quand je place au Panthéon des points sur "Fureur Éternelle"
    Alors l'écran affiche "9 points de Légende à placer"
    Et l'écran affiche "niveau 1"

  @navigateur
  Scénario: Placer dix points d'un coup, puis tout le reste
    Étant donné une Légende déjà vécue, avec 19 points à placer
    Et le jeu est ouvert
    Quand j'ouvre l'écran "Légende"
    Et je choisis "×10" au Panthéon
    Et je place au Panthéon des points sur "Fureur Éternelle"
    Alors l'écran affiche "9 points de Légende à placer"
    Et l'écran affiche "niveau 10"
    Et le Panthéon refuse de placer sur "Fureur Éternelle"
    Quand je choisis "×100" au Panthéon
    Alors le Panthéon refuse de placer sur "Renom Éternel"
    Quand je choisis "MAX" au Panthéon
    Et je place au Panthéon des points sur "Renom Éternel"
    Alors l'écran affiche "0 point de Légende à placer"
    Et l'écran affiche "niveau 9"

  @navigateur
  Scénario: Les points se redistribuent une seule fois par Légende
    Étant donné une Légende déjà vécue, avec 12 points à placer
    Et le jeu est ouvert
    Quand j'ouvre l'écran "Légende"
    Alors la redistribution des points de Légende est "refusée"
    Quand je place au Panthéon des points sur "Fureur Éternelle"
    Et je confirme la redistribution des points de Légende
    Alors l'écran affiche "12 points de Légende à placer"
    Et la redistribution des points de Légende est "refusée"
    Et l'écran affiche "de retour à ta prochaine entrée dans la Légende"
    Quand je place au Panthéon des points sur "Renom Éternel"
    Alors la redistribution des points de Légende est "refusée"
    Quand je relance le jeu
    Et j'ouvre l'écran "Légende"
    Alors la redistribution des points de Légende est "refusée"
    Quand j'entre de nouveau dans la Légende
    Alors l'écran affiche "LÉGENDE #2"
    Quand j'ouvre l'écran "Légende"
    Alors la redistribution des points de Légende est "ouverte"
