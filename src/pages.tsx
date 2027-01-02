import { useState } from 'react';
import { Carte, FicheBloc, Lien, Liste, NIVEAUX, Paragraphes, Texte, Vignette } from './elements';
import { etat, garder } from './etat';
import { BLOCS, CIRCUITS, CONSTRUCTIONS, ELEMENTS, Photo, type Bloc, type Element } from './jeu';
import { planDe } from './montage';
import { Scene } from './Scene';

const construction = (id: string) => CONSTRUCTIONS.find((c) => c.id === id)!;

// ---------- Accueil ----------
const EN_VUE = ['carrousel', 'vague', 'porte-code', 'fontaine-dansante', 'machine-volante', 'canon', 'tour-xp', 'chateau'];
const TOUCHES = [
  ['L2', 'Poser un bloc, ouvrir, régler un répéteur ou un capteur'], ['R2', 'Casser, frapper'],
  ['Rond', 'S’accroupir. Indispensable pour poser un bloc contre un coffre ou un entonnoir.'],
  ['Croix', 'Sauter. Deux fois de suite pour voler en créatif.'], ['Carré', 'Fabriquer'], ['Flèche du bas', 'Jeter l’objet tenu'],
];
const SENS = [
  ['Piston, distributeur, four, coffre', 'La face avant se tourne vers toi.'], ['Observateur', 'Le visage regarde au loin, le point rouge est de ton côté.'],
  ['Répéteur, comparateur', 'La sortie part devant toi.'], ['Entonnoir', 'Le bec va vers le bloc que tu vises. Accroupis-toi pour viser un coffre ou un autre entonnoir.'],
];
const Tableau = ({ lignes }: { lignes: string[][] }) => <table><tbody>{lignes.map(([a, b]) => <tr key={a}><th>{a}</th><td>{b}</td></tr>)}</tbody></table>;

export function Accueil() {
  const h = construction('porte-pistons'), { blocs } = planDe(h);
  const [montre] = useState({ blocs, marche: true });
  return (
    <>
      <section className="heros">
        <div>
          <h1>Atelier redstone</h1>
          <p className="gros">Comprends chaque élément, puis construis en suivant une notice en 3D, bloc par bloc.</p>
          <p className="actions"><Lien vers="constructions" classe="btn fort">Choisir une construction</Lien><Lien vers="elements" classe="btn">Apprendre les éléments</Lien></p>
        </div>
        <div>
          <Scene tous={blocs} montre={montre} tourne={!matchMedia('(prefers-reduced-motion: reduce)').matches} />
          <p className="essai">{h.essai} Fais glisser pour tourner autour.</p>
        </div>
      </section>
      <section>
        <h2>Les constructions</h2>
        <div className="cartes">{EN_VUE.map((id) => <Carte key={id} c={construction(id)} />)}</div>
        <p><Lien vers="constructions">Voir les {CONSTRUCTIONS.length} constructions</Lien></p>
      </section>
      <section className="deux">
        <div>
          <h2>Cinq règles qui expliquent presque tout</h2>
          <ol className="regles">
            <li><b>Le signal va de 0 à 15.</b> Il perd 1 par bloc de poudre. Un répéteur le remet à 15.</li>
            <li><b>La poudre agit là où elle pointe</b>, et sur le bloc juste en dessous.</li>
            <li><b>Un bloc plein transmet le courant</b> à ce qui le touche. Le verre non.</li>
            <li><b>Une torche fait l’inverse</b> de ce que reçoit son bloc.</li>
            <li><b>Un piston pousse 12 blocs</b>, pas un de plus.</li>
          </ol>
        </div>
        <div>
          <h2>Tes touches sur PS4</h2>
          <Tableau lignes={TOUCHES} />
          <h2>Dans quel sens ça se pose</h2>
          <p>La plupart des pannes viennent d’un bloc à l’envers. Regarde ce tableau avant de poser.</p>
          <Tableau lignes={SENS} />
          <p>Dans les notices, le nord est indiqué sur la vue 3D. En jeu, active « Afficher les coordonnées » dans les réglages du monde : le 1er nombre augmente vers l’est, le 3e vers le sud. Le soleil se lève à l’est. Tu peux aussi tourner tout le montage, tant que les blocs gardent leur place entre eux.</p>
        </div>
      </section>
    </>
  );
}

// ---------- Listes ----------
const FAMILLES = [
  ['Transporter', 'Amener le courant d’un endroit à un autre.'], ['Alimenter', 'Donner du courant sans qu’on y touche.'], ['Déclencher', 'Donner du courant quand quelqu’un agit.'],
  ['Mesurer', 'Regarder le monde et en faire un signal.'], ['Agir', 'Faire quelque chose avec le courant.'],
];
export const Elements = () => (
  <>
    <h1>Les éléments</h1>
    <p className="gros">Pour chacun : sa portée, ses réactions avec les autres, et une démonstration à toucher.</p>
    {FAMILLES.map(([c, quoi]) => (
      <section key={c}>
        <h2>{c}</h2>
        <p>{quoi}</p>
        <div className="cases">
          {ELEMENTS.filter((e) => e.cat === c).map((e) => <a key={e.id} className="case" href={`#/element/${e.id}`}><img src={Photo.icone(e.ic) || undefined} alt="" width="72" height="72" /><b>{e.nom}</b></a>)}
        </div>
      </section>
    ))}
  </>
);

export const Circuits = () => (
  <>
    <h1>Les circuits de base</h1>
    <p className="gros">Sept petits montages à connaître. On les retrouve dans presque toutes les machines.</p>
    <div className="cartes">{CIRCUITS.map((c) => <a key={c.id} className="carte" href={`#/circuit/${c.id}`}><Vignette id={c.id} /><b>{c.nom}</b><span>{c.court}</span></a>)}</div>
  </>
);

const CATEGORIES = [...new Set(['Machines et mécanismes', ...CONSTRUCTIONS.map((c) => c.cat)])];
/** Sans accents ni majuscules. */
const net = (t: string) => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

export function Constructions() {
  const [cat, setCat] = useState(CATEGORIES.includes(etat.cat) ? etat.cat : ''), [cherche, setCherche] = useState('');
  const mots = net(cherche).split(/\s+/).filter(Boolean);
  const groupes = CATEGORIES.filter((c) => !cat || c === cat).map((c) => ({
    c, liste: CONSTRUCTIONS.filter((q) => { const t = net([q.nom, q.cat, q.usage, NIVEAUX[q.niveau]].join(' ')); return q.cat === c && mots.every((m) => t.includes(m)); }),
  })).filter((g) => g.liste.length);
  return (
    <>
      <h1>Les constructions</h1>
      <p className="gros">Chacune a sa notice de montage en 3D, son matériel et ses plans par étage.</p>
      <label className="cherche">Chercher<input type="search" placeholder="porte, lumière, TNT…" autoComplete="off" value={cherche} onChange={(e) => setCherche(e.target.value)} /></label>
      <p role="status" hidden={!!groupes.length}>Aucune construction ne correspond.</p>
      <div className="filtres" role="group" aria-label="Filtrer">
        {['', ...CATEGORIES].map((c) => <button key={c} aria-pressed={c === cat} onClick={() => { garder({ cat: c }); setCat(c); setCherche(''); }}>{c || 'Tout'}</button>)}
      </div>
      {groupes.map((g) => <section key={g.c}><h2>{g.c}</h2><div className="cartes">{g.liste.map((q) => <Carte key={q.id} c={q} />)}</div></section>)}
    </>
  );
}

// ---------- Un élément ----------
export function PageElement({ e }: { e: Element }) {
  const { blocs } = planDe(e), i = ELEMENTS.indexOf(e), avant = ELEMENTS[i - 1], apres = ELEMENTS[i + 1];
  const utilise = e.id === 'bloc' ? [] : CONSTRUCTIONS.filter((c) => planDe(c).blocs.some((b) => !b.deco && BLOCS[b.t].el === e.id));
  const [montre, setMontre] = useState({ blocs, marche: true }), [lent, setLent] = useState(false), [choisi, setChoisi] = useState<Bloc | null>(null);
  return (
    <article className="fiche">
      <header><Lien vers="elements" classe="retour">Les éléments</Lien><h1>{e.nom}</h1><p className="gros">{e.court}</p></header>
      <div className="cote">
        <Scene tous={blocs} montre={montre} lent={lent} choisir={setChoisi} />
        <p className="essai">{e.essai}</p>
        <div className="commandes">
          <label className="coche"><input type="checkbox" checked={lent} onChange={(q) => setLent(q.target.checked)} /> Ralenti</label>
          <button onClick={() => setMontre({ blocs, marche: true })}>Remettre à zéro</button>
        </div>
        {choisi && <div className="bloc"><FicheBloc b={choisi} ici={e.id} /></div>}
      </div>
      <div className="corps">
        <h2>En bref</h2>
        <Tableau lignes={e.faits} />
        <h2>Comment ça marche</h2>
        <Paragraphes textes={e.texte} />
        <h2>Avec les autres éléments</h2>
        <Liste textes={e.inter} />
        {e.piege && <p className="piege"><b>Le piège classique</b><Texte>{e.piege}</Texte></p>}
        {e.craft && <><h2>Le fabriquer</h2><p>{e.craft}</p></>}
        {!!utilise.length && (
          <>
            <h2>Utilisé dans</h2>
            <p className="liens">{utilise.slice(0, 10).map((c) => <Lien key={c.id} vers={`construction/${c.id}`}>{c.nom}</Lien>)}</p>
            {utilise.length > 10 && <p>Et dans {utilise.length - 10} autres constructions.</p>}
          </>
        )}
        <nav className="suite">
          {avant ? <Lien vers={`element/${avant.id}`}>← {avant.nom}</Lien> : <span />}
          {apres && <Lien vers={`element/${apres.id}`}>{apres.nom} →</Lien>}
        </nav>
      </div>
    </article>
  );
}
