// Calculs sur un montage : taille, matériel, plans par étage.
import { ATLAS, BLOCS, cadre, orientation, Photo, plan, type Bloc, type Element, type Montage, type Plan } from './jeu';

const PLANS = new Map<Montage | Element, Plan>();
export function planDe(e: Montage | Element): Plan {
  let p = PLANS.get(e);
  if (!p) PLANS.set(e, p = plan('plan' in e ? e.plan : e.demo));
  return p;
}

/** Bloc que le joueur pose lui-même. */
export const reel = (b: Bloc) => !b.deco && !b.auto && !BLOCS[b.t].auto;
export function mesurer(p: Plan) {
  const l = p.blocs.filter((b) => !b.deco && !b.horsTaille && b.t !== 'courant'), k = cadre(l);
  return { l, a: k.a, dim: k.b.map((v, i) => v - k.a[i]) };
}
export const position = (b: Bloc, a: number[]) => `Colonne ${b.x - a[0] + 1}, rang ${b.z - a[2] + 1}, étage ${b.y - a[1] + 1}`;

/** Une ligne de matériel. `sens` : orientation, précisée dans les étapes. */
export interface Lot { t: string; nom: string; sens?: string; n: number }
export function compter(l: Bloc[]): Lot[] {
  const m = new Map<string, Lot>();
  const plus = (t: string, nom: string, n = 1) => { const o = m.get(nom) ?? { t, nom, n: 0 }; o.n += n; m.set(nom, o); };
  for (const b of l.filter(reel)) {
    if (b.t === 'dalle_eau') { plus('dalle', 'Dalle'); plus('eau', 'Eau (source)'); } else plus(b.t, BLOCS[b.t].nom);
    if (b.wagon || b.reserve) plus('wagon', 'Wagonnet', b.reserve);
    if (b.large) plus('eau', 'Seau d’eau (dans un distributeur)');
  }
  return [...m.values()];
}
/** Pièces d'une étape, séparées selon leur orientation. */
export function groupes(l: Bloc[]): Lot[] {
  const m = new Map<string, Lot>();
  for (const b of l.filter(reel)) {
    const { nom } = BLOCS[b.t], sens = orientation(b).toLowerCase(), cle = `${nom}|${sens}`, o = m.get(cle) ?? { t: b.t, nom, sens, n: 0 };
    o.n++;
    m.set(cle, o);
  }
  return [...m.values()];
}

// ---------- Plans par étage ----------
export interface Etage { titre: string; lots: Lot[]; largeur: number; hauteur: number; dessiner: (c: HTMLCanvasElement) => void }

/** Texture de dessus, quand elle diffère du nom du bloc. */
const DESSUS: Record<string, string> = {
  herbe: 'herbe_haut', terre_labouree: 'laboure', dalle: 'dalle', dalle_eau: 'dalle', eau: 'eau', courant: 'eau', tonneau: 'tonneau', distributeur: 'four_cote', four: 'four_cote',
  observateur: 'obs_cote', piston: 'cobble', piston_collant: 'cobble', lampe: 'lampe0', cible: 'cible_haut',
};
/** Blocs montrés par leur icône 3D. */
const EN_ICONE = ['poudre', 'ble', 'canne', 'tige', 'levier', 'rail', 'porte_fer', 'porte_bois', 'fil', 'sculk'];
const FLECHE: Record<string, string> = { n: '↑', s: '↓', e: '→', w: '←', u: '●', d: '×' };

function dessinerEtage(c: HTMLCanvasElement, blocs: Bloc[], a: number[], dim: number[], T: number) {
  const g = c.getContext('2d')!, police = (px: number) => `700 ${px}px Atkinson,sans-serif`;
  g.imageSmoothingEnabled = false;
  g.fillStyle = '#f3f5f6';
  g.fillRect(0, 0, c.width, c.height);
  g.font = police(Math.min(14, T * .55));
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillStyle = '#1b2024';
  for (let i = 0; i < dim[0]; i++) g.fillText(String(i + 1), (i + 1.5) * T, T / 2);
  for (let i = 0; i < dim[2]; i++) g.fillText(String(i + 1), T / 2, (i + 1.5) * T);

  const icones: [string, number, number][] = [], fleches: [string, number, number][] = [];
  for (const b of blocs) {
    const x = (b.x - a[0] + 1) * T, y = (b.z - a[2] + 1) * T, i = ATLAS.tuiles[DESSUS[b.t] ?? b.t];
    g.globalAlpha = b.deco ? .35 : 1;
    if (i != null && !EN_ICONE.includes(b.t)) g.drawImage(ATLAS.toile, i % 16 * 16, (i >> 4) * 16, 16, 16, x, y, T, T);
    else icones.push([Photo.icone(b.t), x, y]);
    g.globalAlpha = 1;
    if (b.t === 'dalle_eau' || b.t === 'eau') { g.fillStyle = '#fff'; g.fillText(b.t === 'eau' ? 'S' : 'E', x + T / 2, y + T / 2); }
    if (b.f && (BLOCS[b.t].f || b.t === 'courant')) fleches.push([b.f, x, y]);
    g.strokeStyle = 'rgba(27,32,36,.35)';
    g.strokeRect(x + .5, y + .5, T, T);
  }
  const flecher = (l: typeof fleches) => l.forEach(([d, x, y]) => {
    g.font = police(T * .8);
    g.lineWidth = Math.max(3, T / 9);
    g.strokeStyle = '#1b2024';
    g.strokeText(FLECHE[d], x + T / 2, y + T / 2);
    g.fillStyle = '#ffe14a';
    g.fillText(FLECHE[d], x + T / 2, y + T / 2);
  });
  flecher(fleches);
  // Les icônes arrivent après : la flèche est redessinée par-dessus.
  for (const [src, x, y] of icones) {
    const m = new Image();
    m.onload = () => { g.drawImage(m, x, y, T, T); flecher(fleches.filter((f) => f[1] === x && f[2] === y)); };
    m.src = src;
  }
}

/** Du bas vers le haut. Les étages identiques qui se suivent n'en font qu'un. */
export function etages(p: Plan): Etage[] {
  const { l, a, dim } = mesurer(p), T = Math.max(16, Math.min(40, Math.floor(720 / (Math.max(dim[0], dim[2]) + 1))));
  const dedans = (b: Bloc) => b.x >= a[0] && b.x < a[0] + dim[0] && b.z >= a[2] && b.z < a[2] + dim[2];
  const suite: { s: string; y0: number; y1: number; q: Bloc[] }[] = [];
  for (let y = a[1]; y < a[1] + dim[1]; y++) {
    const q = p.blocs.filter((b) => b.y === y && (b.deco ? dedans(b) : l.includes(b) || b.t === 'courant'));
    if (!q.some((b) => !b.deco)) continue;
    const s = JSON.stringify(q.map((b) => [b.x, b.z, b.t, b.f, b.at, b.haute])), d = suite.at(-1);
    if (d?.s === s) d.y1 = y; else suite.push({ s, y0: y, y1: y, q });
  }
  const n = (y: number) => y - a[1] + 1;
  return suite.map((e) => ({
    titre: e.y0 === e.y1 ? `Étage ${n(e.y0)}` : `Étages ${n(e.y0)} à ${n(e.y1)}, identiques`,
    lots: compter(e.q), largeur: (dim[0] + 1) * T, hauteur: (dim[2] + 1) * T,
    dessiner: (c) => dessinerEtage(c, e.q, a, dim, T),
  }));
}
