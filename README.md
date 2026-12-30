# Idle Crusade

Idle game médiéval. Tu construis ton armée, elle se bat toute seule, tu pousses vers de nouvelles zones, tu pars en croisade pour reset et devenir plus fort.

> Site statique. Stack : **Vite + Svelte (JS pur)**. Persistance : `localStorage`. Déployé sur GitHub Pages à chaque push sur `main`.

## Dans le jeu

- 5 tiers de troupes, paliers et améliorations payées en or, rôles et affinités de combat
- 5 zones sans fin (par cycles de profondeur), 5 biomes illustrés, carrefour à chaque entrée de zone
- Boss à annonces, 5 actifs, Frappe à la main, Visiteur à attraper
- Reliques à équiper, forger et fusionner, avec patine
- Croisade (Arbre de Gloire, Vœux, départ avancé), puis Légende (Panthéon)
- Succès, quêtes, Conseil du retour, bruitages générés avec repli synthétisé, export / import de la sauvegarde, trois parties séparées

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
npm test                              # logique pure (node:test) puis scénarios Gherkin, en quelques secondes
npm run banc                          # bornes d'équilibrage verrouillées, plusieurs minutes
npm run test:tout                     # les deux, avant une PR
npm run features                      # scénarios seuls, en toutes lettres
npm run features:navigateur -- <port> <playwright>   # parcours dans le vrai jeu
npm run features:ecarts               # écarts connus entre le jeu et ce qu'il annonce
node scripts/simulate.mjs             # courbe des cycles
node scripts/simulate.mjs --banc      # banc des invariants, en lecture
npm run sprites                       # convertit les PNG détourés en WebP
```

Ce que fait le jeu se lit dans les scénarios de [features/](features/README.md).
Les sondes navigateur sont décrites dans [scripts/verif/README.md](scripts/verif/README.md).

## Documents

- [SPEC.md](SPEC.md) — vision, mécaniques (le quoi / pourquoi)
- [docs/ROADMAP.md](docs/ROADMAP.md) — versions V0→V5, DoD et état d'avancement
- [docs/BACKLOG.md](docs/BACKLOG.md) — tickets par version
- [docs/DESIGN.md](docs/DESIGN.md) — formules d'équilibrage et courbes
- [docs/plans/](docs/plans/) — plans détaillés par US
- [CLAUDE.md](CLAUDE.md) — conventions et workflow Claude Code
- `mockup-v0.html` — maquette HTML statique d'origine (V0), gardée pour comparaison visuelle
