# language: fr
Fonctionnalité: L'écran de la Légende
  Il dit ce qu'on perd, ce qu'on garde et combien de points on emporte, puis
  c'est là qu'on les place au Panthéon.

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
    Et je clique sur "Fureur Éternelle"
    Alors l'écran affiche "Panthéon — 9 points à placer"
    Et l'écran affiche "niveau 1"
