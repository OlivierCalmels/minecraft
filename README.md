# Atelier redstone

Site d'aide à la construction dans Minecraft : [oliviercalmels.github.io/minecraft](https://oliviercalmels.github.io/minecraft/).

- Les éléments de redstone : portée, interactions, démonstration à toucher.
- Les circuits de base.
- Des constructions, avec notice 3D étape par étape ou bloc par bloc, matériel et plans par étage.

## Ajouter une construction

Le contenu est dans `js/donnees.js` (bases) `js/defense.js` (portes, escalators, TNT, tours, défense, maisons) , `js/idees.js` (signaux, cachettes, trajets), `js/maison.js` (meubles, jardin, bâtiments) et `js/loisirs.js` (machines, pièges, élevages, jeux, véhicules). `P` pose un bloc, `F` remplit une zone, `E` commence une étape. Dimensions, matériel, plans et vignettes sont calculés.

- `js/blocs.js` : blocs, textures (dessinées par le code) et modèles.
- `js/simu.js` : simulateur de redstone, règles Bedrock (PS4) par défaut, simplifiées.
- `js/vue.js` : vue 3D. `js/app.js` : pages.

Le site vise la PS4, donc l'édition Bedrock. Avant de publier, lancer `node outils/tester.mjs` (règles Bedrock), puis `node outils/tester.mjs java`. Il contrôle les supports, les orientations et le fonctionnement de chaque montage. Ajouter un test pour toute nouvelle machine.

Site non officiel, sans lien avec Mojang ni Microsoft.
