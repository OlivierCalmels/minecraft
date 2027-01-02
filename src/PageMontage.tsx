import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { flushSync } from 'react-dom';
import { FicheBloc, Icone, Lien, Liste, nb, NIVEAUX, Paragraphes, Pieces, Quantite, surPS4 } from './elements';
import { etat, garder, type Avancement } from './etat';
import { BLOCS, ELEMENTS, type Bloc, type Circuit, type Construction, type Montre, type Plan } from './jeu';
import { compter, etages, groupes, mesurer, planDe, reel, type Etage } from './montage';
import { Scene } from './Scene';

const ONGLETS = [['montage', 'Montage'], ['comprendre', 'Comprendre'], ['materiel', 'Matériel'], ['plans', 'Plans']];

/** Reprend l'avancement gardé, ramené dans les limites du montage. */
function reprendre(id: string, etapes: number, blocs: number): Avancement {
  const m = { etape: etapes, onglet: 'montage', un: false, n: 0, ...etat.montage[id] };
  return { un: !!m.un, n: Math.min(blocs, m.n), etape: Math.min(etapes, Math.max(0, m.etape | 0)), onglet: ONGLETS.some(([o]) => o === m.onglet) ? m.onglet : 'montage' };
}

function PlanEtage({ e }: { e: Etage }) {
  const toile = useRef<HTMLCanvasElement>(null);
  useEffect(() => e.dessiner(toile.current!), [e]);
  return (
    <figure>
      <figcaption><b>{e.titre}</b></figcaption>
      <canvas ref={toile} width={e.largeur} height={e.hauteur} style={{ width: e.largeur }} role="img" aria-label={`${e.titre} : ${e.lots.map((o) => `${o.n} ${o.nom}`).join(', ')}`} />
      <p>{e.lots.map((o) => `${o.n} × ${o.nom}`).join(', ')}</p>
    </figure>
  );
}
/** Longs à dessiner : préparés quand l'onglet s'ouvre, après un court délai, ou juste avant d'imprimer. */
function Plans({ p, ouvert }: { p: Plan; ouvert: boolean }) {
  const [prets, setPrets] = useState(false), liste = useMemo(() => (prets || ouvert ? etages(p) : []), [p, prets || ouvert]);
  useEffect(() => {
    const faire = () => flushSync(() => setPrets(true)), m = setTimeout(faire, 1500);
    addEventListener('beforeprint', faire);
    return () => { clearTimeout(m); removeEventListener('beforeprint', faire); };
  }, []);
  return liste.map((e) => <PlanEtage key={e.titre} e={e} />);
}

/** `retour` : page de la liste, et son nom. */
export function PageMontage({ e, retour }: { e: Construction | Circuit; retour: [string, string] }) {
  const p = planDe(e), N = p.etapes.length, c = 'niveau' in e ? e : null;
  const { a, dim, ordre, parEtape, materiel, murs, liens } = useMemo(() => {
    const reels = p.blocs.filter(reel);
    return {
      ...mesurer(p), materiel: compter(p.blocs), murs: p.blocs.some((b) => b.mur),
      // Ordre de pose : étape par étape, puis comme dans la notice.
      ordre: reels.map((b, i) => ({ b, i })).sort((x, y) => x.b.e - y.b.e || x.i - y.i).map((o) => o.b),
      parEtape: p.etapes.map((_, i) => groupes(p.blocs.filter((b) => b.e === i))),
      liens: [...new Set(reels.map((b) => BLOCS[b.t].el))].filter((i) => i && i !== 'bloc').map((i) => ELEMENTS.find((q) => q.id === i)!),
    };
  }, [p]);

  const [M, setM] = useState(() => reprendre(e.id, N, ordre.length)), [coches, setCoches] = useState(etat.coche[e.id] ?? {});
  const [haut, setHaut] = useState(dim[1]), [dedans, setDedans] = useState(false), [lent, setLent] = useState(false), [essai, setEssai] = useState(0);
  const cote = useRef<HTMLDivElement>(null);
  useEffect(() => { etat.montage[e.id] = M; etat.coche[e.id] = coches; garder(); }, [e.id, M, coches]);

  // ---------- Où on en est ----------
  const fini = M.un ? M.n >= ordre.length : M.etape >= N;
  const dernier = M.un ? ordre[M.n - 1] : undefined;
  const et = M.un ? (dernier ? dernier.e + 1 : 0) : M.etape; // étape en cours, à partir de 1
  const montre = useMemo((): Montre => {
    let blocs: Bloc[], neufs: Bloc[] = [];
    if (M.un) {
      const poses = new Set(ordre.slice(0, M.n)), etapeFinie = M.n === ordre.filter((o) => o.e < et).length;
      blocs = fini ? p.blocs : p.blocs.filter((b) => poses.has(b) || b.deco || (!reel(b) && b.e < et - 1 + (etapeFinie ? 1 : 0)));
      if (dernier && !fini) neufs = [dernier];
    } else {
      blocs = p.blocs.filter((b) => b.e < et || b.deco);
      if (!fini) neufs = blocs.filter((b) => b.e === et - 1 && !b.deco);
    }
    return { blocs, neufs, ymax: haut === dim[1] ? 1e9 : a[1] + haut - 1, murs: !dedans, marche: fini };
  }, [p, M.un, M.n, M.etape, haut, dedans, essai]);
  const [choix, setChoix] = useState<{ b: Bloc | null; montre: Montre }>(), choisi = choix?.montre === montre && choix.b; // oublié dès que la vue change

  const aller = (d: number) => setM((m) => (m.un ? { ...m, n: Math.max(0, Math.min(ordre.length, m.n + d)) } : { ...m, etape: Math.max(0, Math.min(N, m.etape + d)) }));
  const sauter = (n: number) => setM((m) => (m.un ? { ...m, n: ordre.findIndex((b) => b.e === n - 1) + 1 || m.n } : { ...m, etape: n }));
  const parBloc = (un: boolean) => setM(un
    ? { ...M, un, n: fini ? ordre.length : Math.max(0, ordre.findIndex((b) => b.e === M.etape - 1) + 1) }
    : { ...M, un, etape: fini ? N : et });
  const onglet = (o: string) => setM((m) => ({ ...m, onglet: o }));
  const auClavier = (k: KeyboardEvent) => {
    const d = { ArrowRight: 1, ArrowLeft: -1 }[k.key];
    if (!d) return;
    const suivant = ONGLETS[(ONGLETS.findIndex(([o]) => o === M.onglet) + d + ONGLETS.length) % ONGLETS.length][0];
    flushSync(() => onglet(suivant));
    document.getElementById(`t-${suivant}`)?.focus();
  };
  const volet = (id: string, contenu: ReactNode) => <section role="tabpanel" id={`o-${id}`} aria-labelledby={`t-${id}`} className={id === M.onglet ? '' : 'cache'}>{contenu}</section>;
  const creux = -Math.min(0, a[1]), s = p.etapes[et - 1];

  return (
    <article className="fiche">
      <header>
        <Lien vers={retour[0]} classe="retour">{retour[1]}</Lien>
        <h1>{e.nom}</h1>
        <p className="gros">{e.usage}</p>
        <dl className="faits">
          <div><dt>Place</dt><dd>{dim[0]} × {dim[2]} × {dim[1]} de haut</dd></div>
          {c && <><div><dt>Niveau</dt><dd>{NIVEAUX[c.niveau]}</dd></div><div><dt>Version</dt><dd>{surPS4(c) ? 'PS4 (Bedrock) et Java' : 'Java, pas sur PS4'}</dd></div></>}
          <div><dt>Blocs</dt><dd>{nb(ordre.length)}</dd></div>
        </dl>
      </header>

      <div className="cote" ref={cote}>
        <Scene tous={p.blocs} dos={e.dos} montre={montre} lent={lent} choisir={(b) => setChoix({ b, montre })} />
        <p className="essai">{fini ? e.essai : M.un ? `Bloc ${M.n} sur ${nb(ordre.length)}` : et ? 'Les blocs à poser sont entourés de jaune.' : 'Avance pour poser les premiers blocs.'}</p>
        <div className="pas">
          <button aria-label="Étape précédente" disabled={M.un ? !M.n : !M.etape} onClick={() => aller(-1)}>←</button>
          <div className="fil" aria-hidden="true">{p.etapes.map((_, i) => <button key={i} tabIndex={-1} className={`${i < et ? 'on' : ''}${i === et - 1 ? ' ici' : ''}`} onClick={() => sauter(i + 1)} />)}</div>
          <button className="fort" aria-label="Étape suivante" disabled={fini} onClick={() => aller(1)}>→</button>
        </div>
        <div id="courante" aria-live="polite">
          {fini ? (
            <>
              <h2>Montage terminé</h2>
              <p>{c && 'Voici la construction finie. '}Reviens à la première étape pour la monter pas à pas.</p>
              <p><button className="btn fort" onClick={() => setM(M.un ? { ...M, n: 1 } : { ...M, etape: 1 })}>Commencer le montage</button></p>
            </>
          ) : !et ? <><h2>Prêt à commencer</h2><p>Avance avec la flèche.</p></> : (
            <>
              <h2>Étape {et} sur {N} : {s.titre}</h2>
              <p>{s.texte}</p>
              {dernier ? <div className="bloc"><FicheBloc b={dernier} a={a} roles={e.roles} /></div> : <Pieces lots={parEtape[et - 1]} />}
            </>
          )}
        </div>
        <div className="commandes">
          <label className="coche"><input type="checkbox" checked={M.un} onChange={(q) => parBloc(q.target.checked)} /> Bloc par bloc</label>
          {murs && <label className="coche"><input type="checkbox" checked={dedans} onChange={(q) => setDedans(q.target.checked)} /> Voir dedans</label>}
          <label className="coche"><input type="checkbox" checked={lent} onChange={(q) => setLent(q.target.checked)} /> Ralenti</label>
          <button onClick={() => setEssai(essai + 1)}>Remettre à zéro</button>
          {dim[1] > 1 && <label className="etage"><span>{haut === dim[1] ? 'Tous les étages' : `Jusqu’à l’étage ${haut}`}</span><input type="range" min="1" max={dim[1]} value={haut} onChange={(q) => setHaut(+q.target.value)} /></label>}
        </div>
        {choisi && <div className="bloc"><FicheBloc b={choisi} a={a} roles={e.roles} /></div>}
      </div>

      <div className="corps">
        <div className="onglets" role="tablist" onKeyDown={auClavier}>
          {ONGLETS.map(([id, nom]) => <button key={id} role="tab" id={`t-${id}`} aria-controls={`o-${id}`} aria-selected={id === M.onglet} tabIndex={id === M.onglet ? 0 : -1} onClick={() => onglet(id)}>{nom}</button>)}
        </div>
        {volet('montage', (
          <>
            <h2>Toutes les étapes</h2>
            <ol className="etapes">
              {p.etapes.map((q, i) => (
                <li key={i} className={i === et - 1 && !fini ? 'ici' : ''}>
                  <button onClick={() => { sauter(i + 1); cote.current?.scrollIntoView({ block: 'start' }); }}>{q.titre}</button>
                  <div className="impr"><p>{q.texte}</p><Pieces lots={parEtape[i]} /></div>
                </li>
              ))}
            </ol>
          </>
        ))}
        {volet('comprendre', (
          <>
            <h2>Comment ça marche</h2>
            <Paragraphes textes={e.comment} />
            {e.conseils && <><h2>Conseils</h2><Liste textes={e.conseils} /></>}
            {e.panne && <><h2>Si ça ne marche pas</h2><Liste textes={e.panne} /></>}
            <h2>Éléments utilisés</h2>
            <p className="liens">{liens.length ? liens.map((q) => <Lien key={q.id} vers={`element/${q.id}`}>{q.nom}</Lien>) : 'Aucun élément de redstone.'}</p>
          </>
        ))}
        {volet('materiel', (
          <>
            <h2>Matériel</h2>
            <p>{!!creux && `Le bas du montage est à ${creux} bloc${creux > 1 ? 's' : ''} sous le niveau du sol. `}Coche ce que tu as déjà.</p>
            <ul className="pieces a-cocher">
              {materiel.map((o) => <li key={o.nom}><label><input type="checkbox" checked={!!coches[o.nom]} onChange={(q) => setCoches({ ...coches, [o.nom]: q.target.checked })} /><Icone t={o.t} /><Quantite o={o} /></label></li>)}
            </ul>
          </>
        ))}
        {volet('plans', (
          <>
            <h2>Plans par étage</h2>
            <p>Vue de dessus, du bas vers le haut, nord en haut. La flèche montre l’avant du bloc, ● vers le haut, × vers le bas. S = source d’eau, E = dalle avec de l’eau.</p>
            <div><Plans p={p} ouvert={M.onglet === 'plans'} /></div>
          </>
        ))}
      </div>
    </article>
  );
}
