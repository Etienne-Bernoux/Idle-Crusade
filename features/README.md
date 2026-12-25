# Les fonctionnalités, en scénarios

Ces fichiers `.feature` disent ce que fait Idle Crusade, dans les mots du jeu, et la machine vérifie
qu'ils disent vrai. Ils s'ajoutent aux tests unitaires et aux sondes, ils ne les remplacent pas.
Le relevé des fonctionnalités, ce qui reste non couvert et les écarts connus sont dans [INVENTAIRE.md](INVENTAIRE.md).

## Lancer

```bash
npm test                               # tests unitaires puis scénarios de logique
npm run features                       # scénarios de logique seuls, texte complet
npm run features -- features/reliques  # un seul domaine
npm run features:ecarts                # les écarts connus : rouges tant que le jeu n'est pas corrigé
```

Les scénarios `@navigateur` pilotent le vrai jeu. Playwright n'est pas une dépendance : on passe le
port et son chemin, comme pour les [sondes](../scripts/verif/README.md). Chrome doit être installé.

```bash
npm run build
npx vite preview --port 4177 --strictPort
npm run features:navigateur -- 4177 /chemin/vers/playwright/index.mjs
npm run features:navigateur -- 4177 /chemin/vers/playwright/index.mjs features/sauvegarde
```

## Où va quoi

```
features/
  <domaine>/*.feature          ce que le joueur peut constater
  <domaine>/<domaine>.steps.js les étapes de ce domaine, et de lui seul
  _commun/                     World, types de paramètres, étapes partagées, navigateur
  vocabulaire.json             les mots réservés de chaque domaine
  conventions.test.js          vérifie les règles ci-dessous (lancé par npm test)
```

Un domaine n'importe rien d'un autre domaine et ne modifie pas `_commun/`.

### Deux domaines ne peuvent pas définir la même étape

Cucumber partage toutes les étapes entre tous les fichiers. Pour éviter les collisions, chaque domaine
possède des mots, listés dans `vocabulaire.json` (`forg*` couvre « forge », « forgée »…).
**Le premier mot réservé d'une étape doit appartenir à son domaine.** D'autres peuvent suivre :

- `la relique multiplie les dégâts par {nombre} contre {string}` : premier mot réservé « relique ».
- `le boss lâche une relique` irait dans `zones`, pas dans `reliques`.
- Une étape commune ne contient aucun mot réservé.

Les textes entre guillemets et les paramètres ne comptent pas. Une étape s'écrit comme une phrase entre
guillemets simples, sans expression régulière, sans `{word}` ni `{}`.

### Ce qui est déjà fourni

| Étape commune | |
|---|---|
| `j'ai {nombre} or`, `il me reste {nombre} or` | `this.or` |
| `mon record est la zone {int}` | `this.record` |
| `le jeu est ouvert` | navigateur, ouvre une partie faite de `this.partie` |
| `j'ouvre l'écran {string}`, `je clique sur {string}` | navigateur, par le libellé affiché |
| `je relance le jeu`, `l'écran affiche {string}` | navigateur |

Types de paramètres : `{nombre}` (`12 345`, `6,9`), `{rarete}`, `{troupe}`. Pour le navigateur,
`_commun/navigateur.js` exporte `attendre` et `apresRechargement`. Un scénario navigateur échoue aussi
si le jeu lève une erreur. En logique, chaque scénario reçoit un `localStorage` vide.

## Écrire un scénario

1. **En français, avec les mots de l'écran.** « Sacrifier », « Palier 2 », « Zone 7 ». Jamais un nom de
   fonction, de variable ou un sélecteur CSS.
2. **Dire ce qui se passe, pas comment on clique.** « Quand la forge frappe la relique ».
3. **Un comportement par scénario.** Le titre énonce la règle, il doit suffire à la comprendre.
   Exception : un parcours navigateur raconte un trajet complet.
4. **Des valeurs exactes, prises au jeu.** « 162 000 or », pas « plus cher ». Paliers et seuils vont dans
   un `Plan du Scénario`, avec la valeur juste avant et juste après le seuil.
5. **Une règle vérifiable par un joueur.** Recopier la formule du code ne prouve rien.
6. **Navigateur seulement si le parcours se voit** et que la règle n'est pas déjà couverte en logique.

Le fichier commence par `# language: fr`, puis `Fonctionnalité:` et deux ou trois lignes qui
expliquent la règle à quelqu'un qui n'ouvrira jamais le code.

Côté étapes : zéro commentaire, 2 espaces, guillemets simples, pas de point-virgule. Les étapes
appellent directement les fonctions de `src/lib/`, sans jamais simuler un module du jeu.

## Prouver qu'un scénario peut échouer

Un scénario toujours vert ne protège de rien. Avant de livrer un domaine, casser au moins deux règles
dans `src/lib/`, voir les scénarios rougir, restaurer, puis vérifier que `git diff src` est vide.
Exemple : `FUSE_COUNT = 2` fait tomber cinq scénarios de fusion.

## Quand le jeu contredit ce qu'il annonce

Ne pas tordre le scénario, ne pas corriger le jeu. Écrire ce que le jeu **promet**, étiqueter `@ecart`
et signaler l'écart. Le scénario sort de `npm test` et se lance par `npm run features:ecarts`. Le jour
où il passe au vert, retirer l'étiquette. Un écart visible seulement dans le navigateur se consigne
dans l'inventaire : aucune commande ne lance `@navigateur` et `@ecart` ensemble.
