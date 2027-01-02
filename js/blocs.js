/* Catalogue des blocs : noms, textures dessinées par le code (16 × 16, originales) et modèles 3D. */
const DIRS = { n: [0, 0, -1], s: [0, 0, 1], e: [1, 0, 0], w: [-1, 0, 0], u: [0, 1, 0], d: [0, -1, 0] };
const OPP = { n: 's', s: 'n', e: 'w', w: 'e', u: 'd', d: 'u' };
const VERS = { n: 'le nord', s: 'le sud', e: 'l’est', w: 'l’ouest', u: 'le haut', d: 'le bas' };

/* c : laisse passer le courant (conducteur) · fixe : un piston ne peut pas le pousser · casse : se casse quand un piston le pousse
   plein : cube entier opaque · el : fiche de l'élément · f : ce que désigne l'orientation */
const BLOCS = {
  pierre: { nom: 'Pierre', en: 'Stone', plein: 1, c: 1, el: 'bloc' },
  cobble: { nom: 'Pierres (cobblestone)', en: 'Cobblestone', plein: 1, c: 1, el: 'bloc' },
  brique: { nom: 'Pierre taillée', en: 'Stone Bricks', plein: 1, c: 1, el: 'bloc' },
  planche: { nom: 'Planches', en: 'Planks', plein: 1, c: 1, el: 'bloc' },
  terre: { nom: 'Terre', en: 'Dirt', plein: 1, c: 1 },
  herbe: { nom: 'Bloc d’herbe', en: 'Grass Block', plein: 1, c: 1 },
  sable_ames: { nom: 'Sable des âmes', en: 'Soul Sand', plein: 1, c: 1 },
  magma: { nom: 'Bloc de magma', en: 'Magma Block', plein: 1, c: 1 },
  obsidienne: { nom: 'Obsidienne', en: 'Obsidian', plein: 1, c: 1, fixe: 1 },
  boue: { nom: 'Boue', en: 'Mud', plein: 1, c: 1 },
  terre_labouree: { nom: 'Terre labourée', en: 'Farmland', fixe: 0 },
  verre: { nom: 'Verre', en: 'Glass', el: 'bloc' },
  eau: { nom: 'Eau (source)', en: 'Water', liquide: 1, fixe: 0, casse: 1, seau: 1 },
  courant: { nom: 'Eau qui coule', en: 'Flowing water', liquide: 1, casse: 1, auto: 1 },
  dalle: { nom: 'Dalle', en: 'Slab' },
  dalle_eau: { nom: 'Dalle haute + seau d’eau dedans', en: 'Waterlogged top slab' },
  ble: { nom: 'Blé (graines)', en: 'Wheat', casse: 1 },
  canne: { nom: 'Canne à sucre', en: 'Sugar Cane', casse: 1 },
  tige: { nom: 'Tige de pastèque (graine)', en: 'Melon Stem', casse: 1 },
  pasteque: { nom: 'Pastèque', en: 'Melon', plein: 1, c: 1, casse: 1, auto: 1 },
  barriere: { nom: 'Barrière en bois', en: 'Fence' },
  porte_bois: { nom: 'Porte en bois', en: 'Wooden Door', casse: 1, haut: 1, el: 'porte', f: 'Façade vers' },
  porte_fer: { nom: 'Porte en fer', en: 'Iron Door', casse: 1, haut: 1, el: 'porte', f: 'Façade vers' },
  poudre: { nom: 'Poudre de redstone', en: 'Redstone Dust', casse: 1, pose: 1, el: 'poudre' },
  levier: { nom: 'Levier', en: 'Lever', casse: 1, el: 'levier', touche: 1 },
  bouton: { nom: 'Bouton en pierre', en: 'Stone Button', casse: 1, el: 'levier', touche: 1 },
  plaque: { nom: 'Plaque de pression en pierre', en: 'Stone Pressure Plate', casse: 1, pose: 1, el: 'plaque', touche: 1 },
  torche: { nom: 'Torche de redstone', en: 'Redstone Torch', casse: 1, el: 'torche' },
  bloc_redstone: { nom: 'Bloc de redstone', en: 'Block of Redstone', plein: 1, el: 'bloc-redstone' },
  repeteur: { nom: 'Répéteur', en: 'Repeater', casse: 1, pose: 1, el: 'repeteur', f: 'Sortie vers', touche: 1 },
  comparateur: { nom: 'Comparateur', en: 'Comparator', casse: 1, pose: 1, el: 'comparateur', f: 'Sortie vers' },
  piston: { nom: 'Piston', en: 'Piston', el: 'piston', f: 'Tête vers' },
  piston_collant: { nom: 'Piston collant', en: 'Sticky Piston', el: 'piston', f: 'Tête vers' },
  tete: { nom: 'Tête de piston', en: 'Piston Head', fixe: 1, auto: 1, el: 'piston' },
  slime: { nom: 'Bloc de slime', en: 'Slime Block', plein: 0, c: 1, el: 'slime' },
  observateur: { nom: 'Observateur', en: 'Observer', plein: 1, el: 'observateur', f: 'Visage vers', touche: 1 },
  distributeur: { nom: 'Distributeur', en: 'Dispenser', plein: 1, c: 1, fixe: 1, el: 'distributeur', f: 'Bouche vers' },
  entonnoir: { nom: 'Entonnoir', en: 'Hopper', fixe: 1, el: 'entonnoir', f: 'Bec vers' },
  coffre: { nom: 'Coffre', en: 'Chest', fixe: 1, f: 'Façade vers' },
  tonneau: { nom: 'Tonneau', en: 'Barrel', plein: 1, c: 1, fixe: 1, f: 'Couvercle vers' },
  four: { nom: 'Four', en: 'Furnace', plein: 1, c: 1, fixe: 1, f: 'Façade vers' },
  lampe: { nom: 'Lampe à redstone', en: 'Redstone Lamp', plein: 1, c: 1, el: 'lampe' },
  ampoule: { nom: 'Ampoule en cuivre', en: 'Copper Bulb', plein: 1, el: 'ampoule' },
  cible: { nom: 'Cible', en: 'Target', plein: 1, c: 1, el: 'cible', touche: 1 },
  capteur: { nom: 'Capteur de lumière', en: 'Daylight Detector', fixe: 1, el: 'capteur', touche: 1 },
  sculk: { nom: 'Capteur de sculk', en: 'Sculk Sensor', fixe: 1, el: 'sculk', touche: 1 },
  crochet: { nom: 'Crochet', en: 'Tripwire Hook', casse: 1, el: 'crochet' },
  fil: { nom: 'Ficelle', en: 'String', casse: 1, pose: 1, el: 'crochet', touche: 1 },
  rail: { nom: 'Rails', en: 'Rail', pose: 1, el: 'rails' },
  rail_prop: { nom: 'Rails de propulsion', en: 'Powered Rail', pose: 1, el: 'rails' },
  rail_detect: { nom: 'Rails détecteurs', en: 'Detector Rail', pose: 1, el: 'rails', touche: 1 },
  tnt: { nom: 'TNT', en: 'TNT', plein: 1 },
  bibli: { nom: 'Bibliothèque', en: 'Bookshelf', plein: 1, c: 1 },
  fer: { nom: 'Bloc de fer', en: 'Block of Iron', plein: 1, c: 1 },
  neige: { nom: 'Bloc de neige', en: 'Snow Block', plein: 1, c: 1 },
  poudreuse: { nom: 'Neige poudreuse (seau)', en: 'Powder Snow', plein: 1 },
  citrouille: { nom: 'Citrouille sculptée', en: 'Carved Pumpkin', plein: 1, c: 1, casse: 1, f: 'Visage vers' },
  glace: { nom: 'Glace bleue', en: 'Blue Ice', plein: 1, c: 1 },
  sable: { nom: 'Sable', en: 'Sand', plein: 1, c: 1 },
  laine: { nom: 'Laine', en: 'Wool', plein: 1, c: 1 },
  cactus: { nom: 'Cactus', en: 'Cactus', casse: 1 },
  baies: { nom: 'Buisson à baies sucrées', en: 'Sweet Berry Bush', casse: 1 },
  lave: { nom: 'Lave (seau)', en: 'Lava', liquide: 1, casse: 1 },
  lave_c: { nom: 'Lave qui coule', en: 'Flowing lava', liquide: 1, casse: 1, auto: 1 },
  trappe: { nom: 'Trappe en bois', en: 'Wooden Trapdoor', el: 'porte' },
  echelle: { nom: 'Échelle', en: 'Ladder', casse: 1 },
  cloche: { nom: 'Cloche', en: 'Bell', casse: 1, touche: 1 },
  coffre_piege: { nom: 'Coffre piégé', en: 'Trapped Chest', fixe: 1, touche: 1, f: 'Façade vers' },
  monstre: { nom: 'Place d’un monstre', en: 'Mob', fixe: 1, auto: 1 },
  bateau: { nom: 'Bateau', en: 'Boat' },
  buche: { nom: 'Bûche de chêne noir', en: 'Dark Oak Log', plein: 1, c: 1 },
  sombre: { nom: 'Planches de chêne noir', en: 'Dark Oak Planks', plein: 1, c: 1 },
  blanc_b: { nom: 'Béton blanc', en: 'White Concrete', plein: 1, c: 1 },
  rouge_b: { nom: 'Béton rouge', en: 'Red Concrete', plein: 1, c: 1 },
  feuilles: { nom: 'Feuilles', en: 'Leaves' },
  fleur: { nom: 'Fleur, au choix', en: 'Flower', casse: 1 },
  lanterne: { nom: 'Lanterne', en: 'Lantern', casse: 1 },
  escalier: { nom: 'Escalier en chêne noir', en: 'Dark Oak Stairs', f: 'Dossier vers' },
  escalier_p: { nom: 'Escalier en pierre taillée', en: 'Stone Brick Stairs', f: 'Dossier vers' },
  dalle_s: { nom: 'Dalle en chêne noir', en: 'Dark Oak Slab' },
  tapis: { nom: 'Tapis rouge', en: 'Red Carpet', casse: 1 },
  feu: { nom: 'Feu de camp', en: 'Campfire', fixe: 1 },
  tableau: { nom: 'Tableau', en: 'Painting', casse: 1 },
  panneau: { nom: 'Panneau', en: 'Sign', casse: 1 },
  balise: { nom: 'Balise', en: 'Beacon', fixe: 1 },
  magnetite: { nom: 'Magnétite', en: 'Lodestone', plein: 1, c: 1 },
  rayon: { nom: 'Rayon de la balise', en: 'Beacon beam', auto: 1 },
  vitrail: { nom: 'Verre coloré', en: 'Stained Glass' },
  portail: { nom: 'Portail du Nether', en: 'Nether Portal', auto: 1, fixe: 1 },
  enchant: { nom: 'Table d’enchantement', en: 'Enchanting Table', fixe: 1 },
  noir_b: { nom: 'Béton noir', en: 'Black Concrete', plein: 1, c: 1 },
  gris_b: { nom: 'Béton gris clair', en: 'Light Gray Concrete', plein: 1, c: 1 },
  bleu_b: { nom: 'Béton bleu', en: 'Blue Concrete', plein: 1, c: 1 },
  jaune_b: { nom: 'Béton jaune', en: 'Yellow Concrete', plein: 1, c: 1 },
  vert_b: { nom: 'Béton vert', en: 'Green Concrete', plein: 1, c: 1 },
  orange_b: { nom: 'Béton orange', en: 'Orange Concrete', plein: 1, c: 1 },
  rose_b: { nom: 'Béton rose', en: 'Pink Concrete', plein: 1, c: 1 },
  lit: { nom: 'Lit', en: 'Bed', casse: 1, f: 'Pieds vers' },
  chaudron: { nom: 'Chaudron', en: 'Cauldron' },
  note: { nom: 'Bloc musical', en: 'Note Block', plein: 1, c: 1, touche: 1 },
  dropper: { nom: 'Dropper', en: 'Dropper', plein: 1, c: 1, fixe: 1, el: 'distributeur', f: 'Bouche vers' },
  toile: { nom: 'Toile d’araignée', en: 'Cobweb', casse: 1 },
  pointe: { nom: 'Spéléothème pointu', en: 'Pointed Dripstone', casse: 1 },
  portillon: { nom: 'Portillon', en: 'Fence Gate', el: 'porte', f: 'S’ouvre vers' },
  ruche: { nom: 'Ruche', en: 'Beehive', plein: 1, c: 1, f: 'Entrée vers' },
  champi: { nom: 'Bloc de champignon rouge', en: 'Red Mushroom Block', plein: 1, c: 1 },
  champignon: { nom: 'Champignon', en: 'Mushroom', casse: 1 },
  foin: { nom: 'Botte de foin', en: 'Hay Bale', plein: 1, c: 1 },
  grille: { nom: 'Barreaux de fer', en: 'Iron Bars' },
  composteur: { nom: 'Composteur', en: 'Composter' },
  verrue: { nom: 'Verrue du Nether', en: 'Nether Wart', casse: 1 },
  cacao: { nom: 'Cabosse de cacao', en: 'Cocoa Pod', casse: 1 },
  alambic: { nom: 'Alambic', en: 'Brewing Stand', fixe: 1 },
  enclume: { nom: 'Enclume', en: 'Anvil', fixe: 1 },
  pousse: { nom: 'Pousse d’arbre', en: 'Sapling', casse: 1 },
  tapis_b: { nom: 'Tapis blanc', en: 'White Carpet', casse: 1 },
  gravier: { nom: 'Gravier', en: 'Gravel', plein: 1, c: 1 },
  escalier_b: { nom: 'Escalier en quartz', en: 'Quartz Stairs', f: 'Dossier vers' },
  generateur: { nom: 'Générateur de monstres', en: 'Monster Spawner', fixe: 1, auto: 1 },
};

/* ---------- Textures ---------- */
const ATLAS = { n: 16, tuiles: {}, toile: null };
function hasard(g) { return () => ((g = Math.imul(g ^ g >>> 15, g | 1), g ^= g + Math.imul(g ^ g >>> 7, g | 61), (g ^ g >>> 14) >>> 0) / 4294967296); }
function dessinerAtlas() {
  if (ATLAS.toile) return ATLAS.toile;
  const T = ATLAS.toile = document.createElement('canvas'); T.width = T.height = 256;
  const g = T.getContext('2d'); let i = 0;
  const tuile = (nom, f) => {
    const ox = i % 16 * 16, oy = (i >> 4) * 16; ATLAS.tuiles[nom] = i++;
    let s = 7; for (const c of nom) s = s * 31 + c.charCodeAt(0) | 0; const r = hasard(s);
    const p = (x, y, c, w = 1, h = 1) => { g.fillStyle = c; g.fillRect(ox + x, oy + y, w, h); };
    f({ p, r, bruit: (cs, x = 0, y = 0, w = 16, h = 16) => { for (let a = x; a < x + w; a++) for (let b = y; b < y + h; b++) p(a, b, cs[r() * cs.length | 0]); },
      cadre: (c, d, x = 0, y = 0, w = 16, h = 16) => { p(x, y, c, w, 1); p(x, y, c, 1, h); p(x, y + h - 1, d, w, 1); p(x + w - 1, y, d, 1, h); } });
  };
  const PIERRE = ['#84878a', '#7b7e82', '#8c8f92', '#80838a'], COB = ['#73767a', '#7f8286', '#6a6d71'], BOIS = ['#b48a50', '#ad834a', '#bb9259'], FONCE = ['#4e5054', '#55575c', '#47494d'];
  const planches = t => { t.bruit(BOIS); for (const y of [3, 7, 11, 15]) t.p(0, y, '#7d5c31', 16); t.p(5, 0, '#8d6a3b', 1, 3); t.p(12, 4, '#8d6a3b', 1, 3); t.p(3, 8, '#8d6a3b', 1, 3); t.p(9, 12, '#8d6a3b', 1, 3); };
  const cobble = t => { t.bruit(COB); for (const [x, y, w, h] of [[0, 0, 5, 4], [6, 0, 6, 3], [13, 1, 3, 5], [1, 5, 6, 4], [8, 4, 4, 5], [0, 10, 4, 5], [5, 10, 6, 5], [12, 7, 4, 5], [12, 13, 4, 3]]) { t.p(x, y, '#9a9da1', w, 1); t.p(x, y + h, '#4b4e52', w, 1); t.p(x + w, y, '#54575b', 1, h); } };
  const fer = t => { t.bruit(['#d2d5d8', '#cbced2', '#d9dcde']); t.cadre('#eef0f1', '#9a9ea3'); };
  tuile('pierre', t => t.bruit(PIERRE));
  tuile('cobble', cobble);
  tuile('magnetite', t => { t.bruit(['#8b8e92', '#84878b', '#94979b']); t.cadre('#b4b7ba', '#55585c'); t.p(4, 4, '#55585c', 8, 8); t.p(5, 5, '#a3a6a9', 6, 6); t.p(7, 6, '#3d4044', 2, 4); t.p(6, 7, '#3d4044', 4, 2); });
  tuile('brique', t => { t.bruit(PIERRE); for (const [x, y, w] of [[0, 0, 16], [0, 8, 8], [8, 8, 8]]) t.cadre('#a5a8ab', '#54575a', x, y, w, 8); });
  tuile('planche', planches);
  tuile('terre', t => t.bruit(['#7e5b3c', '#896545', '#745236', '#92704e']));
  tuile('herbe_haut', t => t.bruit(['#69a043', '#619639', '#73ab4c', '#5a8d35']));
  tuile('herbe_cote', t => { t.bruit(['#7e5b3c', '#896545', '#745236']); for (let x = 0; x < 16; x++) t.p(x, 0, x % 3 ? '#69a043' : '#5a8d35', 1, 2 + (t.r() * 3 | 0)); });
  tuile('sable_ames', t => { t.bruit(['#523f32', '#5b483a', '#493628']); for (const [x, y] of [[2, 3], [9, 2], [5, 9], [11, 10]]) { t.p(x, y, '#33251b', 3, 3); t.p(x + 1, y + 1, '#1f1610'); } });
  tuile('magma', t => { t.bruit(['#4a1d15', '#5a241a', '#3d1711']); for (let k = 0; k < 9; k++) { const x = t.r() * 13 | 0, y = t.r() * 14 | 0; t.p(x, y, '#e8741d', 3, 1); t.p(x + 1, y + 1, '#f7b03a', 2, 1); } });
  tuile('obsidienne', t => { t.bruit(['#17111f', '#1e1629', '#130e1a']); for (let k = 0; k < 12; k++) t.p(t.r() * 16 | 0, t.r() * 16 | 0, '#43325c'); });
  tuile('boue', t => t.bruit(['#3f3a3d', '#46414a', '#38343a', '#4c4649']));
  tuile('laboure', t => { t.bruit(['#4c301c', '#543621', '#442a18']); for (const x of [1, 5, 9, 13]) t.p(x, 0, '#361f10', 2, 16); });
  tuile('verre', t => { t.cadre('#dff3f7', '#a9cfd8'); t.p(3, 2, '#ecfafc', 1, 4); t.p(4, 2, '#ecfafc', 2, 1); t.p(11, 11, '#ecfafc', 2, 1); t.p(12, 9, '#ecfafc', 1, 2); });
  tuile('eau', t => { t.bruit(['#3a72d4', '#3f79da', '#356bcb']); for (const y of [3, 9, 14]) t.p(t.r() * 9 | 0, y, '#6fa0ee', 5, 1); });
  tuile('dalle', t => { t.bruit(['#a3a6a8', '#9c9fa1', '#a9acae']); t.cadre('#c0c3c5', '#75787a'); });
  tuile('ble', t => { for (const x of [1, 4, 7, 10, 13]) { t.p(x, 5, '#a58b2f', 1, 11); t.p(x - 1, 2, '#dcbb4a', 3, 5); t.p(x, 1, '#f0d56b', 1, 5); } });
  tuile('canne', t => { for (const x of [2, 7, 12]) for (let y = 0; y < 16; y++) { t.p(x, y, y % 5 ? '#8cc264' : '#5f8f42', 2, 1); } t.p(4, 3, '#a6d57d', 2, 1); t.p(9, 9, '#a6d57d', 2, 1); });
  tuile('tige', t => { t.p(7, 4, '#8a9b32', 2, 12); t.p(4, 7, '#a9b845', 3, 2); t.p(9, 5, '#a9b845', 3, 2); });
  tuile('pasteque', t => { t.bruit(['#6e9b22', '#77a528']); for (const x of [1, 5, 9, 13]) for (let y = 0; y < 16; y++) t.p(x + (y % 5 == 2 ? 1 : 0), y, '#456f17', 2, 1); });
  tuile('fer', fer);
  tuile('porte_fer', t => { fer(t); t.p(3, 2, '#8d9298', 10, 5); t.p(4, 3, '#b7dbe6', 4, 3); t.p(9, 3, '#b7dbe6', 3, 3); t.p(3, 9, '#aeb2b7', 10, 5); t.p(13, 9, '#6d7278', 1, 2); });
  tuile('porte_bois', t => { planches(t); t.cadre('#8d6a3b', '#6a4d28'); t.p(3, 2, '#6a4d28', 10, 5); t.p(4, 3, '#cfe7ee', 4, 3); t.p(9, 3, '#cfe7ee', 3, 3); t.p(13, 9, '#33261a', 1, 2); });
  tuile('poudre', t => { t.bruit(['#ffffff', '#e2e2e2', '#d2d2d2']); });
  tuile('noir', t => t.p(0, 0, '#26272b', 16, 16));
  tuile('manche', t => t.bruit(['#75572f', '#805f35']));
  tuile('torche_on', t => t.bruit(['#ff5a3c', '#ff2a1a', '#ff8a5c']));
  tuile('torche_off', t => t.bruit(['#5a1713', '#491310']));
  for (const on of [0, 1]) {
    const R = on ? '#ff3a22' : '#6b1a14', L = on ? '#ff9b7e' : '#8a2a20';
    tuile('repeteur' + on, t => { t.bruit(['#b0b3b5', '#a8abad', '#b8bbbd']); t.p(7, 2, R, 2, 12); t.p(7, 2, L, 1, 12); t.p(5, 12, R, 6, 1); t.p(6, 13, R, 4, 1); });
    tuile('comparateur' + on, t => { t.bruit(['#b0b3b5', '#a8abad', '#b8bbbd']); t.p(3, 4, R, 10, 1); t.p(4, 4, R, 1, 8); t.p(11, 4, R, 1, 8); t.p(7, 9, '#eae6df', 2, 2); t.p(5, 12, R, 6, 1); });
    tuile('lampe' + on, t => { t.bruit(on ? ['#f2c46b', '#f7d58c', '#e9b354'] : ['#5f3a20', '#6b4226', '#53321b']); t.cadre(on ? '#8a5a2b' : '#3c2412', on ? '#7a4d22' : '#321d0e'); t.p(7, 1, on ? '#a9713a' : '#40270f', 2, 14); t.p(1, 7, on ? '#a9713a' : '#40270f', 14, 2); });
    tuile('ampoule' + on, t => { t.bruit(['#c4704f', '#b96747', '#cd7a58']); t.cadre('#df9474', '#8a4630'); t.p(4, 4, on ? '#ffe39a' : '#5a3a2c', 8, 8); t.p(5, 5, on ? '#fff6d2' : '#6b4738', 6, 6); t.p(7, 4, '#8a4630', 2, 8); });
    tuile('prop' + on, t => { for (const y of [1, 5, 9, 13]) t.p(1, y, '#7a5a34', 14, 2); t.p(3, 0, '#e4b93c', 2, 16); t.p(11, 0, '#e4b93c', 2, 16); t.p(7, 0, R, 2, 16); });
    tuile('detect' + on, t => { for (const y of [1, 5, 9, 13]) t.p(1, y, '#7a5a34', 14, 2); t.p(3, 0, '#b9bdc1', 2, 16); t.p(11, 0, '#b9bdc1', 2, 16); t.p(5, 5, on ? '#d9543f' : '#83868a', 6, 6); });
  }
  tuile('rail', t => { for (const y of [1, 5, 9, 13]) t.p(1, y, '#7a5a34', 14, 2); t.p(3, 0, '#b9bdc1', 2, 16); t.p(11, 0, '#b9bdc1', 2, 16); });
  tuile('bloc_redstone', t => { t.bruit(['#b3170f', '#a5130c', '#c01d13']); t.cadre('#e23b2a', '#6d0b06'); t.cadre('#8a0f09', '#d2301f', 4, 4, 8, 8); });
  tuile('piston_cote', t => { cobble(t); t.p(0, 0, '#b48a50', 16, 4); t.p(0, 3, '#7d5c31', 16, 1); t.p(0, 4, '#3c3e41', 16, 1); });
  tuile('piston_tete', t => { planches(t); t.cadre('#8d6a3b', '#6a4d28'); t.p(5, 5, '#a3a6a9', 6, 6); });
  tuile('piston_tete_c', t => { planches(t); t.cadre('#8d6a3b', '#6a4d28'); t.p(3, 3, '#74b95a', 10, 9); t.p(4, 12, '#74b95a', 3, 1); t.p(5, 5, '#9fdc82', 4, 3); });
  tuile('piston_dos', t => { cobble(t); t.p(6, 6, '#4b4e52', 4, 4); });
  tuile('piston_int', t => { t.bruit(COB); t.cadre('#54575b', '#54575b'); t.p(5, 5, '#75572f', 6, 6); });
  tuile('obs_face', t => { t.bruit(FONCE); t.cadre('#85888c', '#2f3134'); t.p(2, 5, '#1d1e21', 4, 4); t.p(10, 5, '#1d1e21', 4, 4); t.p(3, 6, '#c33a2c', 2, 2); t.p(11, 6, '#c33a2c', 2, 2); t.p(4, 11, '#9b9ea2', 8, 2); });
  tuile('obs_cote', t => { t.bruit(['#6b6e72', '#74777b', '#626569']); t.cadre('#85888c', '#3c3e41'); });
  tuile('obs_haut', t => { t.bruit(['#6b6e72', '#74777b', '#626569']); t.cadre('#85888c', '#3c3e41'); t.p(7, 4, '#2b2c2f', 2, 9); t.p(5, 10, '#2b2c2f', 6, 1); t.p(6, 11, '#2b2c2f', 4, 1); });
  for (const on of [0, 1]) tuile('obs_dos' + on, t => { t.bruit(FONCE); t.cadre('#85888c', '#2f3134'); t.p(6, 6, on ? '#ff3a22' : '#5c1712', 4, 4); });
  tuile('four_cote', t => { t.bruit(COB); t.cadre('#9a9da1', '#4b4e52'); });
  tuile('distrib', t => { t.bruit(COB); t.cadre('#9a9da1', '#4b4e52'); t.p(4, 4, '#54575b', 8, 8); t.p(5, 5, '#141517', 6, 6); });
  tuile('four_face', t => { t.bruit(COB); t.cadre('#9a9da1', '#4b4e52'); t.p(3, 2, '#3a3c3f', 10, 4); t.p(3, 9, '#1c1d1f', 10, 5); t.p(5, 11, '#ef8b2b', 6, 3); t.p(6, 10, '#ffd35a', 3, 3); });
  tuile('entonnoir', t => { t.bruit(['#45474c', '#4d4f55', '#3e4045']); t.p(0, 0, '#66696f', 16, 1); });
  tuile('coffre', t => { t.bruit(['#a5712c', '#ae7932', '#9b6927']); t.cadre('#5b3c14', '#4b310f'); t.p(0, 6, '#5b3c14', 16, 1); });
  tuile('coffre_face', t => { t.bruit(['#a5712c', '#ae7932', '#9b6927']); t.cadre('#5b3c14', '#4b310f'); t.p(0, 6, '#5b3c14', 16, 1); t.p(7, 5, '#d5d8da', 2, 4); });
  tuile('tonneau', t => { t.bruit(['#8a6335', '#93693a', '#815c30']); for (const x of [4, 9, 13]) t.p(x, 0, '#5d411f', 1, 16); t.p(0, 2, '#56585c', 16, 2); t.p(0, 12, '#56585c', 16, 2); });
  tuile('tonneau_haut', t => { t.bruit(['#a87c45', '#b0844c']); t.cadre('#5d411f', '#4c3417'); t.p(5, 5, '#3c2a13', 6, 6); });
  tuile('slime', t => { t.bruit(['#7bc862', '#74c05c', '#83d06a']); t.cadre('#9fe388', '#4f9a3b'); t.cadre('#5dab47', '#5dab47', 4, 4, 8, 8); });
  tuile('cible_haut', t => { t.p(0, 0, '#f2ece2', 16, 16); t.cadre('#d8462f', '#d8462f', 1, 1, 14, 14); t.cadre('#d8462f', '#d8462f', 4, 4, 8, 8); t.p(6, 6, '#d8462f', 4, 4); });
  for (const on of [0, 1]) tuile('capteur' + on, t => { t.bruit(on ? ['#5d7fa8', '#6889b1'] : ['#d9c59a', '#e2cfa6']); t.cadre('#7d5c31', '#6a4d28'); for (const k of [5, 10]) { t.p(k, 1, '#8d6a3b', 1, 14); t.p(1, k, '#8d6a3b', 14, 1); } });
  tuile('sculk', t => { t.bruit(['#0d2b35', '#113641', '#0a222b']); for (let k = 0; k < 10; k++) t.p(t.r() * 15 | 0, t.r() * 15 | 0, '#2bb8b0'); });
  tuile('fil', t => { t.p(0, 7, '#f4f4f4', 16, 1); });
  tuile('generateur', t => { for (let a = 0; a < 16; a++) for (let b = 0; b < 16; b++) if (a % 4 == 0 || b % 4 == 0 || a == 15 || b == 15) t.p(a, b, (a + b) % 3 ? '#22303d' : '#304455'); t.p(6, 6, '#e06a26', 3, 3); });
  tuile('tnt', t => { t.bruit(['#c8341f', '#d13d27', '#bd2e1a']); for (const x of [3, 7, 11, 15]) t.p(x, 0, '#8f2212', 1, 16); t.p(0, 5, '#efe9dd', 16, 6); t.p(2, 7, '#2a2624', 3, 2); t.p(7, 7, '#2a2624', 2, 2); t.p(11, 7, '#2a2624', 3, 2); });
  tuile('tnt_haut', t => { t.bruit(['#d8c9a6', '#cfbf9a']); for (const x of [2, 7, 12]) for (const y of [2, 7, 12]) t.p(x, y, '#b03320', 3, 3); t.p(7, 7, '#2a2624', 2, 2); });
  tuile('blanc', t => t.p(0, 0, '#ffffff', 16, 16));
  tuile('bibli', t => { planches(t); for (const y of [1, 9]) { t.p(1, y, '#3d2a14', 14, 6); let x = 1; while (x < 14) { const l = 1 + (t.r() * 2 | 0); t.p(x, y + (t.r() * 2 | 0), ['#8b2f2a', '#2f5d8b', '#3f7a45', '#a8802c', '#6a4a86'][t.r() * 5 | 0], l, 5); x += l + (t.r() < .3 ? 1 : 0); } t.p(1, y + 6, '#b48a50', 14, 1); } });
  tuile('neige', t => t.bruit(['#f4f8fa', '#eaf1f5', '#ffffff']));
  tuile('poudreuse', t => { t.bruit(['#f4f8fa', '#e2edf3', '#ffffff']); for (let k = 0; k < 14; k++) t.p(t.r() * 16 | 0, t.r() * 16 | 0, '#b9d4e2'); });
  tuile('citrouille', t => { t.bruit(['#d3802a', '#dc8a33', '#c97623']); for (const x of [0, 5, 10, 15]) t.p(x, 0, '#a85c17', 1, 16); });
  tuile('citrouille_face', t => { t.bruit(['#d3802a', '#dc8a33', '#c97623']); t.p(3, 5, '#33190a', 3, 2); t.p(10, 5, '#33190a', 3, 2); t.p(4, 10, '#33190a', 8, 2); t.p(6, 9, '#33190a', 1, 1); });
  tuile('glace', t => { t.bruit(['#74a8f5', '#7db0f8', '#6a9ef0']); t.p(2, 3, '#a9ccfd', 5, 1); t.p(8, 9, '#a9ccfd', 6, 1); t.p(4, 13, '#a9ccfd', 4, 1); });
  tuile('sable', t => t.bruit(['#dccf9f', '#d6c896', '#e3d7ab']));
  tuile('laine', t => { t.bruit(['#e7e9ea', '#dfe2e3']); for (let y = 0; y < 16; y += 4) t.p(y % 8 ? 0 : 8, y, '#ced2d4', 8, 1); });
  tuile('cactus_t', t => { t.bruit(['#4f8a35', '#5a963e']); for (const x of [2, 7, 12]) t.p(x, 0, '#3a6b26', 1, 16); for (let k = 0; k < 9; k++) t.p(t.r() * 16 | 0, t.r() * 16 | 0, '#e8edd2'); });
  tuile('baies_t', t => { for (let k = 0; k < 46; k++) t.p(t.r() * 14 | 0, 3 + t.r() * 12 | 0, t.r() < .5 ? '#3f7a35' : '#57964a', 2, 1); for (const [x, y] of [[3, 7], [9, 5], [12, 10], [6, 12]]) t.p(x, y, '#c9252d', 2, 2); });
  tuile('lave_t', t => { t.bruit(['#d9560f', '#e26a16', '#cf4a0b']); for (let k = 0; k < 7; k++) t.p(t.r() * 12 | 0, t.r() * 16 | 0, '#f9b83c', 4, 1); });
  tuile('trappe_t', t => { planches(t); t.cadre('#6a4d28', '#6a4d28'); t.p(4, 4, '#3d2a14', 3, 3); t.p(9, 4, '#3d2a14', 3, 3); t.p(4, 9, '#3d2a14', 3, 3); t.p(9, 9, '#3d2a14', 3, 3); });
  tuile('echelle_t', t => { for (const x of [2, 12]) t.p(x, 0, '#8d6a3b', 2, 16); for (const y of [1, 5, 9, 13]) t.p(1, y, '#b48a50', 14, 2); });
  tuile('buche', t => { t.bruit(['#4a3520', '#533c25', '#40301c']); for (const x of [2, 6, 9, 13]) t.p(x, 0, '#33240f', 1, 16); });
  tuile('buche_bout', t => { t.bruit(['#5a4022', '#634828']); t.cadre('#40301c', '#33240f'); t.cadre('#47311a', '#47311a', 4, 4, 8, 8); });
  tuile('sombre', t => { t.bruit(['#4f3519', '#573b1d', '#482f16']); for (const y of [3, 7, 11, 15]) t.p(0, y, '#33210d', 16); });
  tuile('blanc_b', t => t.bruit(['#e6e9ea', '#e9eced', '#e3e6e8']));
  tuile('rouge_b', t => t.bruit(['#b52a22', '#ba2e26', '#ae261f']));
  tuile('feuilles', t => { for (let a = 0; a < 16; a++) for (let b = 0; b < 16; b++) if (t.r() < .86) t.p(a, b, ['#3f7a30', '#4b8a3a', '#356a28'][t.r() * 3 | 0]); });
  tuile('fleur_t', t => { t.p(7, 8, '#4b8a3a', 2, 8); t.p(5, 11, '#4b8a3a', 2, 1); t.p(5, 3, '#e8577d', 6, 5); t.p(7, 2, '#e8577d', 2, 7); t.p(7, 5, '#ffd95a', 2, 2); });
  tuile('tableau_t', t => { t.p(0, 0, '#7d5c31', 16, 16); t.p(1, 1, '#9cc7de', 14, 8); t.p(1, 9, '#5f9a4a', 14, 6); t.p(10, 3, '#ffe27a', 3, 3); t.p(3, 6, '#7a8a96', 5, 3); t.p(4, 5, '#8c9ca8', 3, 1); });
  tuile('vitrail_t', t => { t.bruit(['#5fc3e8', '#55b8de']); t.cadre('#a5e0f5', '#3a93b6'); });
  tuile('portail_t', t => { t.bruit(['#7a2fc4', '#8b3fd6', '#6824ab']); for (let k = 0; k < 9; k++) t.p(t.r() * 13 | 0, t.r() * 16 | 0, '#b988ee', 3, 1); });
  tuile('enchant_h', t => { t.bruit(['#8f1f24', '#a0262b']); t.cadre('#17111f', '#17111f'); t.p(5, 5, '#5fd8d0', 6, 6); });
  tuile('noir_b', t => t.bruit(['#1d1f24', '#23252b', '#191b1f']));
  tuile('gris_b', t => t.bruit(['#8d9094', '#94979b', '#878a8e']));
  tuile('bleu_b', t => t.bruit(['#2c5fb0', '#3166b9', '#2858a6']));
  tuile('jaune_b', t => t.bruit(['#efb92b', '#f3c038', '#e8b122']));
  tuile('vert_b', t => t.bruit(['#4d8a36', '#53923b', '#478131']));
  tuile('orange_b', t => t.bruit(['#de6c1a', '#e47522', '#d66514']));
  tuile('rose_b', t => t.bruit(['#dd7fa4', '#e28aad', '#d5769b']));
  tuile('note', t => { t.bruit(['#6e4630', '#764c35', '#663f2a']); t.cadre('#4a2d1c', '#3f2617'); t.p(5, 4, '#2a1a10', 6, 1); t.p(5, 4, '#2a1a10', 1, 6); t.p(10, 4, '#2a1a10', 1, 6); t.p(3, 9, '#2a1a10', 3, 2); t.p(8, 9, '#2a1a10', 3, 2); });
  tuile('toile_t', t => { for (let k = 0; k < 16; k++) { t.p(k, k, '#eef1f3'); t.p(15 - k, k, '#eef1f3'); } t.cadre('#e2e6e9', '#e2e6e9', 4, 4, 8, 8); t.p(0, 7, '#e2e6e9', 16, 1); t.p(7, 0, '#e2e6e9', 1, 16); });
  tuile('ruche', t => { planches(t); for (const y of [4, 9]) t.p(0, y, '#8a6333', 16, 1); });
  tuile('ruche_f', t => { planches(t); t.p(4, 7, '#3d2a14', 8, 4); t.p(6, 11, '#efa92b', 2, 4); });
  tuile('champi', t => { t.bruit(['#c42f28', '#cb352d', '#bb2a23']); for (const [x, y, w] of [[2, 2, 4], [10, 4, 3], [5, 10, 3], [11, 11, 4]]) t.p(x, y, '#f0e9e2', w, w); });
  tuile('champignon_t', t => { t.p(7, 9, '#e8ddd0', 2, 7); t.p(4, 5, '#c42f28', 8, 4); t.p(5, 4, '#c42f28', 6, 1); t.p(6, 6, '#f0e9e2', 2, 1); });
  tuile('foin', t => { t.bruit(['#c9a227', '#d3ac31', '#bf981f']); for (const y of [3, 12]) t.p(0, y, '#93502a', 16, 1); });
  tuile('foin_h', t => { t.bruit(['#d9b43c', '#cfa930']); t.cadre('#a8841c', '#a8841c'); t.cadre('#a8841c', '#a8841c', 4, 4, 8, 8); });
  tuile('grille_t', t => { for (const x of [1, 5, 9, 13]) t.p(x, 0, '#8f9499', 2, 16); t.p(0, 1, '#a6abb0', 16, 1); t.p(0, 14, '#a6abb0', 16, 1); });
  tuile('verrue_t', t => { for (const x of [2, 7, 12]) { t.p(x, 7, '#8f1f24', 2, 9); t.p(x - 1, 4, '#b32a30', 4, 4); } });
  tuile('cacao', t => { t.bruit(['#a4601f', '#b06a25']); t.cadre('#c98433', '#7d4714'); });
  tuile('pousse_t', t => { t.p(7, 8, '#6a4d28', 2, 8); t.p(3, 3, '#4b8a3a', 10, 5); t.p(5, 1, '#5a9c47', 6, 3); t.p(4, 8, '#3f7a30', 8, 2); });
  tuile('gravier', t => t.bruit(['#86827f', '#7a7673', '#938f8b', '#6e6a67']));
  tuile('pointe_t', t => { t.bruit(['#8a6f5c', '#947865', '#806552']); });
  tuile('or', t => t.bruit(['#e9b935', '#f2c94c', '#dcab28']));
  return T;
}

/* ---------- Modèles : listes de boîtes en seizièmes, orientées vers le sud (+z) ou vers le haut ---------- */
const tourS = { s: v => v, n: ([x, y, z]) => [-x, y, -z], e: ([x, y, z]) => [z, y, -x], w: ([x, y, z]) => [-z, y, x], u: ([x, y, z]) => [x, z, -y], d: ([x, y, z]) => [x, -z, y] };
const tourU = { u: v => v, d: ([x, y, z]) => [x, -y, -z], s: ([x, y, z]) => [x, -z, y], n: ([x, y, z]) => [x, z, -y], e: ([x, y, z]) => [y, -x, z], w: ([x, y, z]) => [-y, x, z] };
const C = (t, o) => ({ b: [0, 0, 0, 16, 16, 16], t, ...o });
const croix = t => [{ b: [0, 0, 5, 16, 16, 5.01], t }, { b: [0, 0, 11, 16, 16, 11.01], t }, { b: [5, 0, 0, 5.01, 16, 16], t }, { b: [11, 0, 0, 11.01, 16, 16], t }];
function modele(b, simu) {
  const f = b.f ?? 's', on = b.on ? 1 : 0;
  const S = l => ({ l, r: tourS[f] }), U = l => ({ l, r: tourU[f] }), Z = l => ({ l, r: tourS.s });
  const rail = t => b.pente ? ({ l: [0, 1, 2, 3].map(i => ({ b: [0, i * 4, 12 - i * 4, 16, i * 4 + 1, 16 - i * 4], t: { u: t, _: 'manche' } })), r: tourS[OPP[b.f]] }) : ({ l: [{ b: [0, 0, 0, 16, 1, 16], t: { u: t, d: t }, seul: 'ud' }], r: tourS[b.f === 'e' || b.f === 'w' ? 'e' : 's'] });
  const X = (t, s = 1) => Z(s ? [{ b: [0, 0, 8, 16, 16, 8.01], t }, { b: [8, 0, 0, 8.01, 16, 16], t }] : croix(t));
  switch (b.t) {
    case 'note': return Z([C(on ? 'lampe1' : 'note', { vif: on })]);
    case 'lit': return S([{ b: [0, 3, 0, 16, 9, 32], t: 'rouge_b' }, { b: [0, 9, 0, 16, 10, 9], t: 'blanc' }, ...[[0, 0], [13, 0], [0, 29], [13, 29]].map(([x, z]) => ({ b: [x, 0, z, x + 3, 3, z + 3], t: 'planche' }))]);
    case 'chaudron': return Z([{ b: [0, 3, 0, 16, 16, 2], t: 'entonnoir' }, { b: [0, 3, 14, 16, 16, 16], t: 'entonnoir' }, { b: [0, 3, 2, 2, 16, 14], t: 'entonnoir' }, { b: [14, 3, 2, 16, 16, 14], t: 'entonnoir' }, { b: [2, 3, 2, 14, 12, 14], t: b.lave ? 'lave_t' : b.vide ? 'entonnoir' : 'eau' }, ...[[0, 0], [12, 0], [0, 12], [12, 12]].map(([x, z]) => ({ b: [x, 0, z, x + 4, 3, z + 4], t: 'entonnoir' }))]);
    case 'dropper': return S([C({ s: 'distrib', _: 'four_cote' }), ...(b.flash ? [{ b: [5, 5, 17, 11, 11, 25], t: 'vitrail_t' }] : [])]);
    case 'toile': return X('toile_t'); case 'verrue': return Z(croix('verrue_t')); case 'champignon': return X('champignon_t'); case 'pousse': return X('pousse_t');
    case 'pointe': return Z((b.bas ? [[5, 16, 11], [6, 10, 10], [7, 4, 9]] : [[5, 5, 11], [6, 11, 10], [7, 16, 9]]).map(([a, h, c], i) => ({ b: b.bas ? [a, h - 6, a, c, h, c] : [a, i * 5, a, c, h, c], t: 'pointe_t' })));
    case 'portillon': return S(on ? [{ b: [0, 5, 7, 2, 16, 9], t: 'planche' }, { b: [14, 5, 7, 16, 16, 9], t: 'planche' }, { b: [0, 6, 9, 2, 15, 16], t: 'planche' }, { b: [14, 6, 9, 16, 15, 16], t: 'planche' }] : [{ b: [0, 5, 7, 2, 16, 9], t: 'planche' }, { b: [14, 5, 7, 16, 16, 9], t: 'planche' }, { b: [2, 6, 7, 14, 9, 9], t: 'planche' }, { b: [2, 12, 7, 14, 15, 9], t: 'planche' }, { b: [6, 9, 7, 10, 12, 9], t: 'planche' }]);
    case 'ruche': return S([C({ s: 'ruche_f', _: 'ruche' })]);
    case 'foin': return Z([C({ u: 'foin_h', d: 'foin_h', _: 'foin' })]);
    case 'grille': return S([{ b: [0, 0, 7.5, 16, 16, 8.5], t: 'grille_t' }]);
    case 'composteur': return Z([{ b: [0, 0, 0, 16, 16, 2], t: 'planche' }, { b: [0, 0, 14, 16, 16, 16], t: 'planche' }, { b: [0, 0, 2, 2, 16, 14], t: 'planche' }, { b: [14, 0, 2, 16, 16, 14], t: 'planche' }, { b: [2, 0, 2, 14, 9, 14], t: 'terre' }]);
    case 'cacao': return S([{ b: [4, 3, 8, 12, 12, 16], t: 'cacao' }]);
    case 'alambic': return Z([{ b: [2, 0, 2, 14, 2, 14], t: 'pierre' }, { b: [7, 2, 7, 9, 14, 9], t: 'or' }, { b: [3, 2, 3, 6, 7, 6], t: 'vitrail_t' }, { b: [10, 2, 3, 13, 7, 6], t: 'vitrail_t' }, { b: [6.5, 2, 11, 9.5, 7, 14], t: 'vitrail_t' }]);
    case 'enclume': return S([{ b: [2, 0, 2, 14, 4, 14], t: 'noir' }, { b: [5, 4, 5, 11, 10, 11], t: 'noir' }, { b: [3, 10, 0, 13, 16, 16], t: 'entonnoir' }]);
    case 'tapis_b': return Z([{ b: [0, 0, 0, 16, 1, 16], t: 'blanc_b' }]);
    case 'tableau': return S([{ b: [0, 0, 0, 16, 32, 1], t: 'tableau_t', u2: 1 }]);
    case 'panneau': return S([{ b: [0, 4, 0, 16, 12, 2], t: 'planche' }]);
    case 'balise': return Z([{ b: [0, 0, 0, 16, 16, 16], t: 'verre' }, { b: [1, 0, 1, 15, 3, 15], t: 'obsidienne' }, { b: [4, 3, 4, 12, 12, 12], t: 'vitrail_t', vif: 1 }]);
    case 'rayon': return Z([{ b: [5, 0, 5, 11, 16, 11], t: 'vitrail_t', vif: 1, eau: 1 }]);
    case 'vitrail': return Z([{ b: [0, 0, 0, 16, 16, 16], t: 'vitrail_t', eau: 1 }]);
    case 'portail': return S([{ b: [0, 0, 6, 16, 16, 10], t: 'portail_t', vif: 1, eau: 1 }]);
    case 'enchant': return Z([{ b: [0, 0, 0, 16, 12, 16], t: { u: 'enchant_h', _: 'obsidienne' } }, { b: [3, 14, 5, 13, 16, 11], t: 'blanc' }]);
    case 'buche': { const l = [C({ u: 'buche_bout', d: 'buche_bout', _: 'buche' })]; return b.axe ? { l, r: tourU[b.axe] } : Z(l); }
    case 'feuilles': return Z([C('feuilles')]);
    case 'fleur': return Z([{ b: [0, 0, 8, 16, 16, 8.01], t: 'fleur_t' }, { b: [8, 0, 0, 8.01, 16, 16], t: 'fleur_t' }]);
    case 'lanterne': { const h = b.pend ? 5 : 0; return Z([{ b: [5, h, 5, 11, h + 7, 11], t: 'lampe1', vif: 1 }, { b: [6, h + 7, 6, 10, h + 9, 10], t: 'noir' }, ...(b.pend ? [{ b: [7.5, 14, 7.5, 8.5, 16, 8.5], t: 'noir' }] : [])]); }
    case 'escalier': case 'escalier_p': case 'escalier_b': { const t = b.t === 'escalier' ? 'sombre' : b.t === 'escalier_b' ? 'blanc_b' : 'brique', y = b.inv ? 8 : 0; return S([{ b: [0, y, 0, 16, y + 8, 16], t }, { b: [0, 8 - y, 8, 16, 16 - y, 16], t }]); }
    case 'dalle_s': return Z([{ b: b.haute ? [0, 8, 0, 16, 16, 16] : [0, 0, 0, 16, 8, 16], t: 'sombre' }]);
    case 'tapis': return Z([{ b: [0, 0, 0, 16, 1, 16], t: 'rouge_b' }]);
    case 'feu': return Z([{ b: [0, 0, 1, 16, 4, 5], t: 'buche' }, { b: [0, 0, 11, 16, 4, 15], t: 'buche' }, { b: [1, 3, 0, 5, 7, 16], t: 'buche' }, { b: [11, 3, 0, 15, 7, 16], t: 'buche' }, { b: [5, 4, 5, 11, 13, 11], t: 'lave_t', vif: 1 }]);
    case 'tnt': return Z([C(b.on && simu && simu.t % 8 < 4 ? 'blanc' : { u: 'tnt_haut', d: 'tnt_haut', _: 'tnt' })]);
    case 'bibli': return Z([C({ u: 'planche', d: 'planche', _: 'bibli' })]);
    case 'citrouille': return S([C({ s: 'citrouille_face', _: 'citrouille' })]);
    case 'cactus': return Z([{ b: [1, 0, 1, 15, 16, 15], t: 'cactus_t' }]);
    case 'baies': return Z(croix('baies_t'));
    case 'lave': case 'lave_c': return Z([{ b: [0, 0, 0, 16, b.h ?? 14, 16], t: 'lave_t', vif: 1 }]);
    case 'trappe': return S([{ b: b.on ? [0, 0, 13, 16, 16, 16] : [0, b.basse ? 0 : 13, 0, 16, b.basse ? 3 : 16, 16], t: 'trappe_t' }]);
    case 'echelle': return { l: [{ b: [0, 0, 14.9, 16, 16, 15], t: 'echelle_t' }], r: tourS[b.at] };
    case 'cloche': return Z([{ b: [1, 13, 7, 15, 15, 9], t: 'planche' }, { b: on ? [6, 4, 5, 12, 12, 11] : [5, 4, 5, 11, 12, 11], t: 'or' }, { b: on ? [5, 3, 4, 13, 5, 12] : [4, 3, 4, 12, 5, 12], t: 'or' }]);
    case 'coffre_piege': return S([{ b: [1, 0, 1, 15, 14, 15], t: { s: 'coffre_face', _: 'coffre' } }, { b: [7, 7, 15, 9, 11, 16], t: 'torche_on' }]);
    case 'monstre': return Z([{ b: [4, 0, 4, 12, 3, 12], t: 'cible_haut' }, { b: [6, 3, 6, 10, 17, 10], t: 'noir' }, { b: [4, 17, 4, 12, 25, 12], t: 'noir' }, { b: [5, 20, 12, 7, 22, 12.4], t: 'torche_on', vif: 1 }, { b: [9, 20, 12, 11, 22, 12.4], t: 'torche_on', vif: 1 }]);
    case 'bateau': return Z([{ b: [1, 0, 2, 15, 3, 14], t: 'planche' }, { b: [1, 3, 0, 15, 8, 2], t: 'planche' }, { b: [1, 3, 14, 15, 8, 16], t: 'planche' }, { b: [-1, 3, 2, 1, 8, 14], t: 'planche' }, { b: [15, 3, 2, 17, 8, 14], t: 'planche' }]);
    case 'herbe': return Z([C({ u: 'herbe_haut', d: 'terre', _: 'herbe_cote' })]);
    case 'terre_labouree': return Z([{ b: [0, 0, 0, 16, 15, 16], t: { u: 'laboure', _: 'terre' } }]);
    case 'eau': case 'courant': return Z([{ b: [0, 0, 0, 16, b.h ?? 14, 16], t: 'eau', eau: 1 }]);
    case 'dalle': return Z([{ b: b.haute ? [0, 8, 0, 16, 16, 16] : [0, 0, 0, 16, 8, 16], t: 'dalle' }]);
    case 'dalle_eau': return Z([{ b: [0, 8, 0, 16, 16, 16], t: 'dalle' }, { b: [0.1, 0, 0.1, 15.9, 8, 15.9], t: 'eau', eau: 1 }]);
    case 'ble': return Z(croix('ble')); case 'canne': return Z(croix('canne')); case 'tige': return Z(croix('tige').slice(0, 1).map(q => ({ ...q, b: [0, 0, 8, 16, 16, 8.01] })).concat({ b: [8, 0, 0, 8.01, 16, 16], t: 'tige' }));
    case 'barriere': {
      const l = [{ b: [6, 0, 6, 10, 16, 10], t: 'planche' }], bras = { n: [7, 0, 9, 6], s: [7, 10, 9, 16], w: [0, 7, 6, 9], e: [10, 7, 16, 9] };
      for (const d in bras) { const n = simu?.v(b, d), [x0, z0, x1, z1] = bras[d]; if (n && (n.t === 'barriere' || BLOCS[n.t].plein)) for (const y of [6, 12]) l.push({ b: [x0, y, z0, x1, y + 3, z1], t: 'planche' }); }
      return Z(l);
    }
    case 'porte_bois': case 'porte_fer': return S(on ? [{ b: [0, 0, 0, 3, 32, 16], t: b.t, u2: 1 }] : [{ b: [0, 0, 13, 16, 32, 16], t: b.t, u2: 1 }]);
    case 'poudre': {
      const k = b.force || b.p || 0, tint = k ? [0.42 + k * 0.038, 0.03 + k * 0.006, 0.02] : [0.3, 0.02, 0.02], c = simu ? simu.branches(b) : {}, l = [{ b: [5, 0, 5, 11, 0.6, 11], t: 'poudre', tint }];
      const bras = { n: [7, 0, 0, 9, .5, 5], s: [7, 0, 11, 9, .5, 16], w: [0, 0, 7, 5, .5, 9], e: [11, 0, 7, 16, .5, 9] };
      const mont = { n: [7, 0, 0, 9, 16, .5], s: [7, 0, 15.5, 9, 16, 16], w: [0, 0, 7, .5, 16, 9], e: [15.5, 0, 7, 16, 16, 9] };
      for (const d in bras) { if (c[d]) l.push({ b: bras[d], t: 'poudre', tint }); if (c[d] === 'haut') l.push({ b: mont[d], t: 'poudre', tint }); }
      return Z(l);
    }
    case 'levier': case 'bouton': {
      const base = b.t === 'levier' ? [{ b: [5, 0, 4, 11, 3, 12], t: 'cobble' }, on ? { b: [7, 2, 3, 9, 12, 5], t: 'manche' } : { b: [7, 2, 11, 9, 12, 13], t: 'manche' }, on ? { b: [7, 11, 3, 9, 13, 5], t: 'torche_on' } : { b: [7, 11, 11, 9, 13, 13], t: 'torche_off' }] : [{ b: [5, 0, 6, 11, on ? 1 : 2, 10], t: 'pierre' }];
      return { l: base, r: tourU[OPP[b.at ?? 'd']] };
    }
    case 'plaque': return Z([{ b: [1, 0, 1, 15, on ? .5 : 1, 15], t: 'pierre' }]);
    case 'torche': {
      const T = on ? 'torche_on' : 'torche_off', l = [{ b: [7, 0, 7, 9, 8, 9], t: 'manche' }, { b: [6.7, 8, 6.7, 9.3, 10.5, 9.3], t: T, vif: on }];
      if ((b.at ?? 'd') === 'd') return Z(l);
      const [dx, , dz] = DIRS[b.at]; return Z(l.map((q, i) => ({ ...q, b: q.b.map((v, k) => v + [dx * (i ? 4 : 6), 3, dz * (i ? 4 : 6)][k % 3]) })));
    }
    case 'repeteur': { const z = 8 - (b.delai ?? 1) * 1.6, T = on ? 'torche_on' : 'torche_off'; return S([{ b: [0, 0, 0, 16, 2, 16], t: { u: 'repeteur' + on, _: 'dalle' } }, { b: [7, 2, 11, 9, 6, 13], t: T, vif: on }, { b: [7, 2, z, 9, 6, z + 2], t: T, vif: on }]); }
    case 'comparateur': { const v = b.p > 0 ? 1 : 0, T = v ? 'torche_on' : 'torche_off'; return S([{ b: [0, 0, 0, 16, 2, 16], t: { u: 'comparateur' + v, _: 'dalle' } }, { b: [4, 2, 3, 6, 6, 5], t: T, vif: v }, { b: [10, 2, 3, 12, 6, 5], t: T, vif: v }, { b: [7, 2, 12, 9, b.moins ? 5 : 4, 14], t: b.moins ? 'torche_on' : 'torche_off' }]); }
    case 'piston': case 'piston_collant': { const c = b.t === 'piston' ? 'piston_tete' : 'piston_tete_c'; return U(b.ext ? [{ b: [0, 0, 0, 16, 12, 16], t: { u: 'piston_int', d: 'piston_dos', _: 'piston_cote' }, dec: 4 }] : [C({ u: c, d: 'piston_dos', _: 'piston_cote' })]); }
    case 'tete': return U([{ b: [0, 12, 0, 16, 16, 16], t: { u: b.collant ? 'piston_tete_c' : 'piston_tete', d: 'piston_tete', _: 'planche' } }, { b: [6, -4, 6, 10, 12, 10], t: 'manche' }]);
    case 'observateur': return S([C({ s: 'obs_face', n: 'obs_dos' + on, u: 'obs_haut', d: 'obs_haut', _: 'obs_cote' })]);
    case 'distributeur': return S([C({ s: 'distrib', _: 'four_cote' }), ...(b.flash ? [b.objet === 'tnt' ? { b: [2, 2, 17, 14, 14, 29], t: 'tnt' } : { b: [7, 7, 17, 9, 9, 30], t: b.objet ? 'fer' : 'manche' }] : [])]);
    case 'four': return S([C({ s: 'four_face', _: 'four_cote' })]);
    case 'entonnoir': {
      const l = [{ b: [0, 11, 0, 16, 16, 2], t: 'entonnoir' }, { b: [0, 11, 14, 16, 16, 16], t: 'entonnoir' }, { b: [0, 11, 2, 2, 16, 14], t: 'entonnoir' }, { b: [14, 11, 2, 16, 16, 14], t: 'entonnoir' }, { b: [0, 10, 0, 16, 11, 16], t: 'entonnoir' }, { b: [4, 4, 4, 12, 10, 12], t: 'entonnoir' }];
      const bec = { d: [6, 0, 6, 10, 4, 10], s: [6, 4, 12, 10, 8, 16], n: [6, 4, 0, 10, 8, 4], e: [12, 4, 6, 16, 8, 10], w: [0, 4, 6, 4, 8, 10] };
      l.push({ b: bec[b.f ?? 'd'], t: 'entonnoir' }); if (b.on) l.push({ b: [6.5, 11, 6.5, 9.5, 12, 9.5], t: 'torche_on' }); return Z(l);
    }
    case 'coffre': return S([{ b: [1, 0, 1, 15, 14, 15], t: { s: 'coffre_face', _: 'coffre' } }, { b: [7, 7, 15, 9, 11, 16], t: 'fer' }]);
    case 'tonneau': return U([C({ u: 'tonneau_haut', d: 'tonneau_haut', _: 'tonneau' })]);
    case 'lampe': return Z([C('lampe' + on, { vif: on })]);
    case 'ampoule': return Z([C('ampoule' + on, { vif: on })]);
    case 'cible': return Z([C('cible_haut')]);
    case 'capteur': return Z([{ b: [0, 0, 0, 16, 6, 16], t: { u: 'capteur' + (b.inv ? 1 : 0), _: 'planche' } }]);
    case 'sculk': return Z([{ b: [0, 0, 0, 16, 8, 16], t: 'sculk' }, ...[[2, 2], [12, 2], [2, 12], [12, 12]].map(([x, z]) => ({ b: [x, 8, z, x + 2, 14, z + 2], t: on ? 'torche_on' : 'sculk' }))]);
    case 'crochet': return { l: [{ b: [5, 0, 4, 11, 2, 12], t: 'planche' }, { b: [7, 2, 7, 9, 9, 9], t: 'fer' }], r: tourU[OPP[b.at]] };
    case 'fil': return { l: [{ b: [0, 1, 0, 16, 1.4, 16], t: { u: 'fil', d: 'fil' }, seul: 'ud' }], r: tourS[b.f === 'n' || b.f === 's' ? 'e' : 's'] };
    case 'rail': return rail('rail'); case 'rail_prop': return rail('prop' + on); case 'rail_detect': return rail('detect' + on);
    case 'wagon': return Z([{ b: [0, 2, 2, 16, 4, 14], t: 'entonnoir' }, { b: [0, 4, 2, 16, 12, 4], t: 'entonnoir' }, { b: [0, 4, 12, 16, 12, 14], t: 'entonnoir' }, { b: [0, 4, 4, 2, 12, 12], t: 'entonnoir' }, { b: [14, 4, 4, 16, 12, 12], t: 'entonnoir' }]);
    default: return Z([C(ATLAS.tuiles[b.t] != null ? b.t : 'pierre')]);
  }
}
const OMBRE = { u: 1, d: .5, n: .8, s: .8, e: .64, w: .64 };
const FACES = { u: [[0, 1, 1], [1, 1, 1], [1, 1, 0], [0, 1, 0]], d: [[0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1]], s: [[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]], n: [[1, 0, 0], [0, 0, 0], [0, 1, 0], [1, 1, 0]], e: [[1, 0, 1], [1, 0, 0], [1, 1, 0], [1, 1, 1]], w: [[0, 0, 0], [0, 0, 1], [0, 1, 1], [0, 1, 0]] };
const nomDir = v => Object.keys(DIRS).find(d => DIRS[d].every((c, i) => Math.round(v[i]) === c));

/* Transforme une liste de blocs en deux maillages : opaque et translucide. */
function mailler(blocs, simu) {
  dessinerAtlas();
  const G = [nouveau(), nouveau()], occ = new Map();
  function nouveau() { return { pos: [], uv: [], col: [], idx: [], ref: [] }; }
  for (const b of blocs) if (!b.dx && !b.dy && !b.dz) occ.set(b.x + ',' + b.y + ',' + b.z, b);
  const cache = (b, d) => { if (b.dx || b.dy || b.dz) return false; const [x, y, z] = DIRS[d], n = occ.get((b.x + x) + ',' + (b.y + y) + ',' + (b.z + z)); if (!n) return false; return BLOCS[n.t]?.plein && !((n.t === 'piston' || n.t === 'piston_collant')) || (BLOCS[b.t]?.liquide && BLOCS[n.t]?.liquide) || (b.t === 'verre' && n.t === 'verre'); };
  for (const b of blocs) {
    const m = modele(b, simu), ox = b.x + (b.dx || 0), oy = b.y + (b.dy || 0), oz = b.z + (b.dz || 0);
    for (const q of m.l) {
      const g = G[q.eau || b.t === 'slime' ? 1 : 0], [x0, y0, z0, x1, y1, z1] = q.b;
      for (const d in FACES) {
        if (q.seul && !q.seul.includes(d)) continue;
        const nom = typeof q.t === 'string' ? q.t : q.t[d] ?? q.t._; if (!nom) continue;
        const dr = nomDir(m.r(DIRS[d])), bord = d === 'u' ? y1 >= 14 : d === 'd' ? y0 <= 0 : d === 's' ? z1 >= 16 : d === 'n' ? z0 <= 0 : d === 'e' ? x1 >= 16 : x0 <= 0;
        if (bord && cache(b, dr)) continue;
        const i = ATLAS.tuiles[nom], tx = i % 16, ty = i >> 4, n = g.pos.length / 3, s = q.vif ? 1.05 : OMBRE[dr], c = q.tint ?? [1, 1, 1];
        for (const [a, h, e] of FACES[d]) {
          const x = a ? x1 : x0, y = h ? y1 : y0, z = e ? z1 : z0, v = m.r([x / 16 - .5, y / 16 - .5, z / 16 - .5]);
          g.pos.push(v[0] + .5 + ox, v[1] + .5 + oy, v[2] + .5 + oz);
          let U = d === 'n' || d === 's' || d === 'u' || d === 'd' ? (d === 'n' ? 16 - x : x) : (d === 'e' ? 16 - z : z), V = d === 'u' || d === 'd' ? z : 16 - (q.u2 ? y / 2 : y + (q.dec || 0));
          U = Math.min(15.75, Math.max(.25, U)); V = Math.min(15.75, Math.max(.25, V));
          g.uv.push((tx + U / 16) / 16, 1 - (ty + V / 16) / 16); g.col.push(c[0] * s, c[1] * s, c[2] * s);
        }
        g.idx.push(n, n + 1, n + 2, n, n + 2, n + 3); g.ref.push(b);
      }
    }
  }
  return G;
}
/* Phrase d'orientation montrée dans la fiche et la notice. */
function orientation(b) {
  const i = BLOCS[b.t]; if (!i) return '';
  if (b.t === 'dalle' || b.t === 'dalle_s') return b.haute ? 'Moitié haute' : 'Moitié basse';
  if (['torche', 'levier', 'bouton', 'crochet', 'echelle'].includes(b.t)) return (b.at ?? 'd') === 'd' ? 'Posé sur le bloc du dessous' : `Accroché au bloc côté ${{ n: 'nord', s: 'sud', e: 'est', w: 'ouest', u: 'plafond' }[b.at]}`;
  if (b.t === 'capteur') return b.inv ? 'Mode nuit (bleuté)' : 'Mode jour';
  return i.f ? `${i.f} ${VERS[b.f ?? (b.t === 'entonnoir' ? 'd' : 's')]}` + (b.t === 'repeteur' ? `, réglé sur ${b.delai ?? 1}` : '') + (b.inv && b.t.startsWith('escalier') ? ', à l’envers' : '') + (b.t === 'comparateur' ? (b.moins ? ', mode soustraction' : ', mode comparaison') : '') : '';
}
if (typeof module !== 'undefined') module.exports = { BLOCS, DIRS, OPP, orientation };
