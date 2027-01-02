import { useEffect, useLayoutEffect, useRef, useSyncExternalStore, type ReactNode } from 'react';
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { etat, garder } from './etat';
import { CIRCUITS, CONSTRUCTIONS, ELEMENTS } from './jeu';
import { PageMontage } from './PageMontage';
import { Accueil, Circuits, Constructions, Elements, PageElement } from './pages';
import './style.css';

const MENU = [['', 'Accueil'], ['elements', 'Éléments'], ['circuits', 'Circuits'], ['constructions', 'Constructions']];

/** Adresse → page, son titre et l'entrée du menu à marquer. Une adresse inconnue mène à l'accueil. */
function trouver(route: string): { page: ReactNode; titre: string; menu: string } {
  const [nom, id] = route.split('/');
  if (nom === 'elements') return { page: <Elements />, titre: 'Les éléments', menu: nom };
  if (nom === 'circuits') return { page: <Circuits />, titre: 'Les circuits de base', menu: nom };
  if (nom === 'constructions') return { page: <Constructions />, titre: 'Les constructions', menu: nom };
  const e = nom === 'element' && ELEMENTS.find((x) => x.id === id), c = nom === 'circuit' && CIRCUITS.find((x) => x.id === id), m = nom === 'construction' && CONSTRUCTIONS.find((x) => x.id === id);
  if (e) return { page: <PageElement key={id} e={e} />, titre: e.nom, menu: 'elements' };
  if (c) return { page: <PageMontage key={id} e={c} retour={['circuits', 'Les circuits']} />, titre: c.nom, menu: 'circuits' };
  if (m) return { page: <PageMontage key={id} e={m} retour={['constructions', 'Les constructions']} />, titre: m.nom, menu: 'constructions' };
  return { page: <Accueil />, titre: '', menu: '' };
}

const suivre = (f: () => void) => { addEventListener('hashchange', f); return () => removeEventListener('hashchange', f); };

function App() {
  const route = useSyncExternalStore(suivre, () => location.hash.replace(/^#\/?/, '')), { page, titre, menu } = trouver(route);
  const corps = useRef<HTMLElement>(null), premiere = useRef(true);
  useEffect(() => garder({ route: titre ? route : '' }), [route, titre]);
  useLayoutEffect(() => {
    document.title = titre ? `${titre} – Atelier redstone` : 'Atelier redstone Minecraft';
    if (!premiere.current) { scrollTo(0, 0); corps.current!.focus({ preventScroll: true }); }
    premiere.current = false;
  }, [route, titre]);
  return (
    <>
      <header className="tete">
        <a href="#/">Atelier redstone</a>
        <nav id="menu" aria-label="Principal">{MENU.map(([r, nom]) => <a key={r} href={`#/${r}`} aria-current={r === menu ? 'page' : undefined}>{nom}</a>)}</nav>
      </header>
      <main id="page" tabIndex={-1} ref={corps}>{page}</main>
      <footer>
        <p>Site personnel, non officiel. Il n’est ni approuvé par Mojang ou Microsoft, ni associé à eux. Les textures sont dessinées pour ce site.</p>
        <p>Les montages sont pensés pour Minecraft sur PS4 (édition Bedrock). La simulation suit ses règles, en simplifié : elle ne montre ni les objets, ni les monstres, ni la pousse, ni les dégâts des explosions.</p>
      </footer>
    </>
  );
}

// Sans page demandée, rouvrir la dernière.
if (!location.hash && etat.route) history.replaceState(null, '', `#/${etat.route}`);
// Affichage immédiat : au rechargement, le navigateur peut alors revenir où on lisait.
flushSync(() => createRoot(document.getElementById('root')!).render(<App />));
