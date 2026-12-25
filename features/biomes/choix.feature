# language: fr
Fonctionnalité: Choisir son biome avant de repartir
  L'écran de Croisade propose les biomes ouverts, et dit à quelle zone les
  autres s'ouvriront.

  @navigateur
  Scénario: Choisir les Terres Maudites avant de repartir
    Étant donné le biome se choisit après cinq zones vaincues
    Et le jeu est ouvert
    Quand j'ouvre l'écran "Croisade"
    Alors le biome "Royaume des Ombres" reste verrouillé avec "Bats le boss de la zone 7 pour l'ouvrir"
    Quand le biome "Terres Maudites" est choisi
    Et je clique sur "Partir en Croisade"
    Alors le biome mène à "Marais Putride", vague 1 sur 15

  @navigateur
  Scénario: Un boss des Terres Maudites laisse deux reliques
    Étant donné le biome des Terres Maudites arrive à son premier boss
    Et le jeu est ouvert
    Alors le biome a laissé 2 reliques à l'inventaire
