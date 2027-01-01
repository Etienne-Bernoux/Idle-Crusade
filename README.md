# Idle Crusade

Idle game médiéval. Tu construis ton armée, elle se bat toute seule, tu pousses vers de nouvelles zones, tu pars en croisade pour reset et devenir plus fort.

Jouer : <https://etienne-bernoux.github.io/Idle-Crusade/>

> Site statique, installable et jouable hors ligne. Stack : **Vite + Svelte (JS pur)**. Persistance : `localStorage`. Déployé sur GitHub Pages à chaque push sur `main`.

## Dans le jeu

- **Armée** : 5 troupes (Paysan, Soldat, Chevalier, Champion, Paladin), paliers de recrues, un entraînement payé en or dont les rôles évoluent, compagnonnages entre deux troupes
- **Combat** : 5 zones qui recommencent plus fortes à chaque tour, carrefour à l'entrée d'une zone, boss dont on pare les annonces, 5 compétences, Frappe jouée en rythme, règles de tour à partir de la zone 11, et après la première Légende la Horde qui réunit les vagues qu'on écrase d'un coup
- **Moments** : visiteurs à attraper et leurs élans, Pas de tir
- **Reliques** : 24 sortes à porter, forger et fusionner, avec patine, familles et rang mythique
- **Croisade** : Arbre de Gloire et ses Échos, Vœux, Serments et leurs Sceaux
- **Légende** : Panthéon et son Sacre, troupes de Légende et leur quatrième étoile, le Dragon qui éclot d'un œuf, grandit en avalant les boss (chacun multiplie les dégâts de toute l'armée), gagne des écailles en avalant des reliques et dont le souffle enflamme l'ennemi (une des cinq troupes peut monter sur son dos et changer ce souffle), départ choisi, et le sixième biome, Les Cieux en guerre (les cinq autres s'ouvrent avec le record de zone)
- **Et aussi** : 236 succès, quêtes, Conseil du retour, écran de statistiques, bruitages avec repli synthétisé, export / import de la sauvegarde, trois parties séparées

## Si le jeu ne s'ouvre plus

Ajouter `#secours` à l'adresse : <https://etienne-bernoux.github.io/Idle-Crusade/#secours>. La page ne lance pas le jeu. Elle donne le code de chacune des trois parties et peut repasser leur achat à ×1. Elle ne voit que les parties du navigateur où on l'ouvre.

## Démarrer en local

```bash
nvm use         # Node 20
npm install
npm run dev     # http://localhost:5173
```

## Build

```bash
npm run build      # produit ./dist
npm run preview    # sert ./dist en local pour tester
```

## Vérifier et outiller

```bash
npm test                              # tests unitaires (node:test) puis scénarios Gherkin, en quelques secondes
npm run test:unit                     # tests unitaires seuls
npm run features                      # scénarios seuls, en toutes lettres
npm run features:navigateur -- <port> <playwright>   # parcours dans le vrai jeu, contre un preview lancé
npm run features:ecarts               # écarts connus entre le jeu et ce qu'il annonce
npm run banc                          # bornes d'équilibrage, plusieurs minutes, à lancer à la main
npm run test:tout                     # npm test puis le banc, avant une PR
node scripts/simulate.mjs             # courbe des cycles
node scripts/simulate.mjs --banc      # banc des invariants, en lecture
npm run sprites                       # convertit les PNG détourés en WebP
npm run sounds                        # régénère les effets sonores (macOS)
```

Playwright n'est pas une dépendance du projet : son chemin se passe en argument.

## Documents

- [SPEC.md](SPEC.md) : vision, mécaniques (le quoi / pourquoi)
- [docs/DESIGN.md](docs/DESIGN.md) : formules d'équilibrage et courbes
- [features/](features/README.md) : ce que fait le jeu, en scénarios exécutables, et [l'inventaire](features/INVENTAIRE.md) de ce qui n'est pas couvert
- [scripts/verif/README.md](scripts/verif/README.md) : les sondes navigateur
- [docs/ROADMAP.md](docs/ROADMAP.md) : versions V0→V5 et état d'avancement
- [docs/BACKLOG.md](docs/BACKLOG.md) : tickets par version
- [docs/plans/](docs/plans/) : plans détaillés par US
- [CLAUDE.md](CLAUDE.md) : conventions et workflow Claude Code
- `mockup-v0.html` : maquette HTML statique d'origine (V0), gardée pour comparaison visuelle
