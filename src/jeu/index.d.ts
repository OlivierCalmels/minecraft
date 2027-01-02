// Types du jeu : blocs, notices et vue 3D. Le code est en JavaScript, dans les fichiers voisins.
export type Dir = 'n' | 's' | 'e' | 'w' | 'u' | 'd';
export interface Bloc {
  /** Type de bloc, clé de BLOCS. */
  t: string;
  x: number; y: number; z: number;
  /** Étape où on le pose. */
  e: number;
  /** Orientation. */
  f?: Dir;
  /** Face sur laquelle il est fixé. */
  at?: Dir;
  /** Décor autour du montage, à ne pas compter. */
  deco?: number;
  /** Apparaît tout seul. */
  auto?: number;
  /** Caché par « Voir dedans ». */
  mur?: number;
  horsTaille?: number;
  haute?: number;
  large?: number;
  wagon?: number;
  reserve?: number;
  /** Force du signal, 0 à 15. */
  p?: number;
}
export const BLOCS: Record<string, { nom: string; en: string; auto?: number; el?: string; f?: string; haut?: number }>;
export const ATLAS: { toile: HTMLCanvasElement; tuiles: Record<string, number> };
export function orientation(b: Bloc): string;

export interface Plan { blocs: Bloc[]; etapes: { titre: string; texte: string }[] }
type Ecrire = (...outils: never[]) => void;
export function plan(ecrire: Ecrire): Plan;
export interface Element {
  id: string; ic: string; nom: string; cat: string; court: string; essai: string;
  faits: [string, string][]; texte: string[]; inter: string[]; piege?: string; craft?: string; demo: Ecrire;
}
export interface Montage {
  id: string; nom: string; usage: string; comment: string[]; conseils?: string[]; panne?: string[]; essai?: string;
  /** Rôle de chaque type de bloc dans ce montage. */
  roles?: Record<string, string>;
  /** À regarder par derrière. */
  dos?: number; ouvert?: number; plan: Ecrire;
}
export interface Circuit extends Montage { court: string }
export interface Construction extends Montage { cat: string; niveau: 1 | 2 | 3; edition: string }
export const ELEMENTS: Element[];
export const CIRCUITS: Circuit[];
export const CONSTRUCTIONS: Construction[];

export function cadre(blocs: Bloc[]): { a: number[]; b: number[]; c: number[]; r: number };
export const Photo: {
  /** Image d'un montage, gardée en mémoire sous `cle`. `dos` : -1 pour le voir par derrière. */
  prendre(cle: string, blocs: Bloc[], w: number, h: number, part?: number, dos?: 1 | -1): string;
  icone(t: string): string;
};
/** Ce que montre la vue. `neufs` : blocs entourés. `marche` : le montage réagit quand on le touche. */
export interface Montre { blocs: Bloc[]; neufs?: Bloc[]; ymax?: number; murs?: boolean; marche?: boolean }
export class Vue {
  constructor(boite: HTMLElement, options: { choisir?: (b: Bloc | null) => void; dire?: (texte: string) => void; tourne?: boolean });
  lent: boolean;
  /** À redessiner. */
  sale: boolean;
  nord?: (angle: number) => void;
  r: { domElement: HTMLCanvasElement };
  charger(tous: Bloc[], dos?: number): void;
  montrer(m: Montre): void;
  recentrer(): void;
  image(t: number): void;
  fermer(): void;
}
