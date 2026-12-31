# language: fr
Fonctionnalité: Les succès à paliers
  Le jeu récompense d'un succès chaque palier franchi, famille par famille :
  les effectifs, les boss, les forges, les Croisades et le reste.

  Plan du Scénario: Les paliers de chaque famille de succès
    Alors les succès "<famille>" tombent aux paliers "<paliers>"

    Exemples:
      | famille            | paliers                                                                                                              |
      | Paysans            | 10 ; 25 ; 50 ; 100 ; 150 ; 225 ; 300 ; 400                                                                           |
      | Soldats            | 10 ; 25 ; 50 ; 100 ; 150 ; 225 ; 300 ; 400                                                                           |
      | Chevaliers         | 10 ; 25 ; 50 ; 100 ; 150 ; 225 ; 300 ; 400                                                                           |
      | Champions          | 10 ; 25 ; 50 ; 100 ; 150 ; 225 ; 300 ; 400                                                                           |
      | Zone atteinte      | 2 ; 3 ; 4 ; 5 ; 6 ; 7 ; 8 ; 9 ; 10 ; 11 ; 12 ; 13 ; 15 ; 17 ; 20 ; 23 ; 27 ; 32 ; 40 ; 50                          |
      | Boss               | 1 ; 3 ; 6 ; 12 ; 25 ; 50 ; 100 ; 200 ; 400 ; 700 ; 1 200 ; 2 000                                                    |
      | Vagues             | 10 ; 30 ; 100 ; 250 ; 600 ; 1 200 ; 2 500 ; 4 500 ; 8 000 ; 13 000 ; 20 000 ; 30 000                                |
      | Critiques          | 10 ; 50 ; 200 ; 600 ; 1 500 ; 4 000 ; 10 000 ; 25 000 ; 50 000 ; 100 000 ; 180 000 ; 300 000                        |
      | Compétences        | 5 ; 15 ; 30 ; 60 ; 120 ; 220 ; 350 ; 550 ; 850 ; 1 300 ; 2 000 ; 3 000                                              |
      | Reliques           | 1 ; 5 ; 15 ; 30 ; 60 ; 120 ; 250 ; 500 ; 900 ; 1 500 ; 2 200 ; 3 000                                                |
      | Légendaires        | 1 ; 3 ; 8 ; 20 ; 45 ; 90 ; 180 ; 350                                                                                |
      | Forges             | 1 ; 3 ; 6 ; 10 ; 20 ; 35 ; 60 ; 100                                                                                  |
      | Fusions            | 1 ; 3 ; 6 ; 10 ; 20 ; 35 ; 60 ; 100                                                                                  |
      | Or amassé          | 1 000 ; 25 000 ; 500 000 ; 10,0 M ; 200 M ; 5,0 Md ; 100 Md ; 2,0 T ; 50,0 T ; 1,0 P ; 20,0 P ; 500 P ; 10,0 E ; 1,0 Z |
      | Croisades          | 1 ; 2 ; 3 ; 5 ; 7 ; 9 ; 12 ; 16 ; 20 ; 25 ; 32 ; 40                                                                 |
      | Légendes           | 1 ; 2 ; 3 ; 4 ; 5 ; 6 ; 7 ; 8 ; 10 ; 12                                                                             |
      | Nœuds d'Arbre      | 1 ; 5 ; 12 ; 22 ; 32 ; 42 ; 52 ; 58                                                                                  |
      | Points de Panthéon | 1 ; 4 ; 10 ; 20 ; 35 ; 55 ; 80 ; 120 ; 180 ; 250                                                                     |
      | Améliorations      | 1 ; 5 ; 10 ; 18 ; 26 ; 36 ; 48 ; 60                                                                                  |
      | Familles complètes | 1 ; 4                                                                                                                |
      | Troupes légendaires | 1 ; 5                                                                                                               |

  Plan du Scénario: Un succès s'obtient au palier exact, pas avant
    Étant donné le succès "<succès>" pas encore obtenu
    Quand le compteur de succès "<famille>" est à <avant>
    Alors le succès n'est pas obtenu
    Quand le compteur de succès "<famille>" est à <palier>
    Alors le succès est obtenu

    Exemples:
      | succès              | famille            | avant | palier |
      | Paysan ×10          | Paysans            | 9     | 10     |
      | Champion ×400       | Champions          | 399   | 400    |
      | Zone 10             | Zone atteinte      | 9     | 10     |
      | 25 boss             | Boss               | 24    | 25     |
      | 1 200 vagues        | Vagues             | 1199  | 1200   |
      | 50 critiques        | Critiques          | 49    | 50     |
      | 120 compétences lancées | Compétences        | 119   | 120    |
      | 5 reliques          | Reliques           | 4     | 5      |
      | 3 légendaires       | Légendaires        | 2     | 3      |
      | 10 forges           | Forges             | 9     | 10     |
      | 6 fusions           | Fusions            | 5     | 6      |
      | 25 000 or amassés   | Or amassé          | 24999 | 25000  |
      | 7 Croisades         | Croisades          | 6     | 7      |
      | 2 Légendes          | Légendes           | 1     | 2      |
      | 12 nœuds            | Nœuds d'Arbre      | 11    | 12     |
      | 4 points de Légende | Points de Panthéon | 3     | 4      |
      | 18 améliorations    | Améliorations      | 17    | 18     |
      | 4 familles au complet   | Familles complètes  | 3 | 4 |
      | 5 troupes légendaires   | Troupes légendaires | 4 | 5 |

  Scénario: Plusieurs paliers franchis d'un coup donnent tous leurs succès
    Quand le compteur de succès "Boss" est à 6
    Alors les succès obtenus sont "1 boss ; 3 boss ; 6 boss"

  Scénario: Les paladins n'ont pas de succès d'effectif
    Quand le compteur de succès "Paladins" est à 1000
    Alors les succès obtenus sont ""

  Plan du Scénario: L'avancement vers un succès se mesure sur son propre compteur
    Quand le compteur de succès "<famille>" est à <valeur>
    Alors le succès "<succès>" est avancé à <actuel> sur <cible>

    Exemples:
      | famille | valeur | succès     | actuel | cible |
      | Boss    | 5      | 6 boss     | 5      | 6     |
      | Paysans | 3      | Paysan ×25 | 3      | 25    |
      | Forges  | 0      | 100 forges | 0      | 100   |
