// Ce que l'appareil retient : dernière page, filtre, avancement de chaque montage, matériel coché.
export interface Avancement {
  /** Étape montrée, 0 avant la première. */
  etape: number;
  onglet: string;
  /** Mode « bloc par bloc », et nombre de blocs posés. */
  un: boolean;
  n: number;
}
interface Etat { route: string; cat: string; montage: Record<string, Partial<Avancement>>; coche: Record<string, Record<string, boolean>> }

const CLE = 'minecraft-etat'; // ne pas renommer : l'avancement serait perdu
export const etat: Etat = { route: '', montage: {}, coche: {}, cat: '' };
try { Object.assign(etat, JSON.parse(localStorage.getItem(CLE) ?? '{}')); } catch { /* stockage refusé ou illisible */ }

export function garder(suite: Partial<Etat> = {}) {
  Object.assign(etat, suite);
  try { localStorage.setItem(CLE, JSON.stringify(etat)); } catch { /* stockage refusé */ }
}
