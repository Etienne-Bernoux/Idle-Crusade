# language: fr
Fonctionnalité: Les reliques trouvées sur les boss
  Un boss vaincu laisse tomber une relique au hasard. La rareté se tire à part,
  et la branche Reliques de l'Arbre améliore les chances. Une relique portée attire
  en plus un butin sur quarante vers sa propre sorte.

  Scénario: Sans relique portée, les vingt-quatre reliques ont la même chance de tomber
    Quand le butin de 240 boss est ramassé
    Alors le butin compte 24 reliques différentes, 10 fois chacune

  Scénario: Quatre reliques portées attirent un butin sur dix vers leurs sortes
    Étant donné un butin tiré avec ces reliques portées :
      | Hache Brisée     |
      | Peau de Loup     |
      | Oriflamme        |
      | Pierre de Foudre |
    Quand le butin de 960 boss est ramassé
    Alors le butin compte 60 fois chaque relique portée et 36 fois chacune des 20 autres

  Plan du Scénario: Providence rend les belles reliques plus fréquentes
    Étant donné un butin amélioré par <nœuds> nœuds Providence
    Quand le butin de 100 boss est ramassé
    Alors le butin compte <communes> communes, <rares> rares et <légendaires> légendaires

    Exemples:
      | nœuds | communes | rares | légendaires |
      | 0     | 70       | 25    | 5           |
      | 1     | 60       | 32    | 8           |
      | 2     | 50       | 39    | 11          |

  Scénario: Le butin ne donne jamais de mythique
    Étant donné un butin amélioré par 8 nœuds Providence
    Quand le butin de 1 000 boss est ramassé
    Alors le butin ne compte aucune mythique
