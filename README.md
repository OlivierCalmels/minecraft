# Atelier redstone

Site d'aide à la construction dans Minecraft : [oliviercalmels.github.io/minecraft](https://oliviercalmels.github.io/minecraft/).

- Les éléments de redstone : portée, interactions, démonstration à toucher.
- Les circuits de base.
- Des constructions, avec notice 3D étape par étape ou bloc par bloc, matériel et plans par étage.

## Ajouter une construction

Le contenu est dans `src/jeu/` : `donnees.js` (bases), `defense.js` (portes, escalators, TNT, tours, défense, maisons), `idees.js` (signaux, cachettes, trajets), `maison.js` (meubles, jardin, bâtiments) et `loisirs.js` (machines, pièges, élevages, jeux, véhicules). `P` pose un bloc, `F` remplit une zone, `E` commence une étape. Dimensions, matériel, plans et vignettes sont calculés.

- `src/jeu/blocs.js` : blocs, textures (dessinées par le code) et modèles.
- `src/jeu/simu.js` : simulateur de redstone, règles Bedrock (PS4) par défaut, simplifiées.
- `src/jeu/vue.js` : vue 3D. `src/jeu/index.d.ts` : types de tout ce qui précède.
- `src/*.tsx` : pages en React. `src/montage.ts` : matériel et plans par étage.

## Travailler sur le site

Node 22 ou plus récent : `npm install`, puis `npm run dev`. `npm run build` vérifie les types et construit `dist/`, à ne jamais modifier ni valider.

Chaque envoi sur `main` teste les montages, construit le site et le met en ligne (Settings → Pages → Source « GitHub Actions »).

Règles du dépôt `agents-skills`, avec une différence : `outils/publier.sh` ne convient pas, car il vérifie la racine du dépôt. À la place : `git pull --rebase`, `npm ci && npm test && npm run build && git init -q dist && python3 CHEMIN/agents-skills/outils/verifier.py dist`, puis `git push`. `outils/mettre-a-jour.py` se lance sur `public/`. La liste hors ligne de `sw.js` se remplit à la construction.

Le site vise la PS4, donc l'édition Bedrock. `npm test` vérifie les règles Bedrock, puis celles de Java. Il contrôle les supports, les orientations et le fonctionnement de chaque montage. Ajouter un test pour toute nouvelle machine.

Site non officiel, sans lien avec Mojang ni Microsoft.
