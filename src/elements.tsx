// Petits éléments communs aux pages.
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { BLOCS, CIRCUITS, CONSTRUCTIONS, ELEMENTS, orientation, Photo, type Bloc, type Construction } from './jeu';
import { planDe, position, type Lot } from './montage';

export const NIVEAUX = ['', 'Facile', 'Moyen', 'Avancé'];
export const surPS4 = (c: Construction) => c.edition.includes('Bedrock');
export const nb = (n: number) => n.toLocaleString('fr-FR');

export const Lien = ({ vers, classe, children }: { vers: string; classe?: string; children: ReactNode }) => <a href={`#/${vers}`} className={classe}>{children}</a>;

/** Texte d'une notice. Seule balise admise : un lien interne, <a href="#/…">. */
export const Texte = ({ children }: { children: string }) => children.split(/(<a href="#\/[^"]*">[^<]*<\/a>)/).map((t, i) => {
  const l = /^<a href="#\/([^"]*)">([^<]*)</.exec(t);
  return l ? <Lien key={i} vers={l[1]}>{l[2]}</Lien> : t;
});
export const Paragraphes = ({ textes }: { textes: string[] }) => textes.map((t) => <p key={t}><Texte>{t}</Texte></p>);
export const Liste = ({ textes }: { textes: string[] }) => <ul>{textes.map((t) => <li key={t}><Texte>{t}</Texte></li>)}</ul>;

// ---------- Blocs et matériel ----------
export const Icone = ({ t }: { t: string }) => <img className="ic" src={Photo.icone(t === 'wagon' ? 'rail' : t) || undefined} alt="" width="40" height="40" />;
export const Quantite = ({ o }: { o: Lot }) => (
  <span>
    <b>{nb(o.n)} ×</b> {o.nom}{o.sens && <> <i>{o.sens}</i></>}
    {o.n > 64 && <> <small>({Math.floor(o.n / 64)} × 64{o.n % 64 ? ` + ${o.n % 64}` : ''})</small></>}
  </span>
);
export const Pieces = ({ lots }: { lots: Lot[] }) => !!lots.length && <ul className="pieces">{lots.map((o) => <li key={o.nom + o.sens}><Icone t={o.t} /><Quantite o={o} /></li>)}</ul>;

/** Fiche d'un bloc touché. `a` : coin du montage, pour donner sa place. `ici` : élément dont on lit déjà la page. */
export function FicheBloc({ b, a, roles, ici }: { b: Bloc; a?: number[]; roles?: Record<string, string>; ici?: string }) {
  const i = BLOCS[b.t], el = ELEMENTS.find((e) => e.id === i.el);
  const lignes = [orientation(b), b.t === 'poudre' && `Signal ${b.p || 0} sur 15`, a && position(b, a)].filter(Boolean);
  const role = roles?.[b.t] ?? el?.court;
  return (
    <>
      <Icone t={b.t === 'tete' ? 'piston' : b.t} />
      <div>
        <b>{i.nom}</b> <small lang="en">{i.en}</small>
        {lignes.map((t) => <span key={String(t)} className="l">{t}</span>)}
        {role && <p>{role}</p>}
        {el && el.id !== ici && <Lien vers={`element/${el.id}`}>Tout savoir sur ce bloc</Lien>}
      </div>
    </>
  );
}

// ---------- Vignettes ----------
// Une photo par image affichée, à mesure qu'on approche des cartes : la page reste fluide.
const file: (() => void)[] = [];
function suivante() { file.shift()?.(); if (file.length) requestAnimationFrame(suivante); }
function demander(f: () => void) { if (file.push(f) === 1) requestAnimationFrame(suivante); }
/** Montages à photographier sans leurs murs, pour voir la machine. */
const SANS_MURS = ['ble', 'canne', 'xp-generateur', 'tour-xp'];

export function Vignette({ id }: { id: string }) {
  const image = useRef<HTMLImageElement>(null), [src, setSrc] = useState<string>();
  useEffect(() => {
    let la = true;
    const oeil = new IntersectionObserver((vus) => {
      if (!vus.some((v) => v.isIntersecting)) return;
      oeil.disconnect();
      demander(() => {
        if (!la) return;
        const e = [...CONSTRUCTIONS, ...CIRCUITS].find((c) => c.id === id)!, sansMurs = e.ouvert || SANS_MURS.includes(id);
        setSrc(Photo.prendre(`p-${id}`, planDe(e).blocs.filter((b) => !b.deco && !b.horsTaille && !(b.mur && sansMurs)), 480, 300, .88, e.dos ? -1 : 1));
      });
    }, { rootMargin: '300px' });
    oeil.observe(image.current!);
    return () => { la = false; oeil.disconnect(); };
  }, [id]);
  return <img ref={image} src={src || undefined} alt="" width="320" height="200" />;
}

export const Carte = ({ c }: { c: Construction }) => (
  <a className="carte" href={`#/construction/${c.id}`}>
    <Vignette id={c.id} />
    <b>{c.nom}</b>
    <span>{NIVEAUX[c.niveau]}{!surPS4(c) && <>. <strong>Pas sur PS4</strong></>}</span>
  </a>
);
