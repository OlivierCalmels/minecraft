import { useEffect, useRef, useState } from 'react';
import { Vue, type Bloc, type Montre } from './jeu';

interface Props {
  /** Tous les blocs du montage : ils fixent le cadrage. */
  tous: Bloc[];
  dos?: number;
  /** Un nouvel objet relance la simulation. */
  montre: Montre;
  lent?: boolean;
  /** Tourne seule jusqu'au premier geste. */
  tourne?: boolean;
  choisir?: (b: Bloc | null) => void;
}

/** Vue 3D d'un montage. À l'impression, une photo de la vue la remplace. */
export function Scene({ tous, dos, montre, lent = false, tourne, choisir }: Props) {
  const boite = useRef<HTMLDivElement>(null), photo = useRef<HTMLCanvasElement>(null), aiguille = useRef<HTMLElement>(null);
  const vue = useRef<Vue>(null), auChoix = useRef(choisir), minuteur = useRef(0);
  const [dit, setDit] = useState({ texte: '', vu: false }), [absente, setAbsente] = useState(false);
  auChoix.current = choisir;

  useEffect(() => {
    let v: Vue;
    const dire = (texte: string) => {
      setDit({ texte, vu: true });
      clearTimeout(minuteur.current);
      minuteur.current = window.setTimeout(() => setDit({ texte, vu: false }), 2600);
    };
    try { v = new Vue(boite.current!, { dire, tourne, choisir: (b) => auChoix.current?.(b) }); } catch { setAbsente(true); return; }
    vue.current = v;
    v.nord = (a) => { aiguille.current!.style.transform = `rotate(${a}rad)`; };
    const photographier = () => {
      v.sale = true;
      v.image(performance.now());
      const c = v.r.domElement, i = photo.current!;
      i.width = c.width;
      i.height = c.height;
      i.getContext('2d')!.drawImage(c, 0, 0);
    };
    addEventListener('beforeprint', photographier);
    return () => { removeEventListener('beforeprint', photographier); clearTimeout(minuteur.current); v.fermer(); vue.current = null; };
  }, [tourne]);
  useEffect(() => vue.current?.charger(tous, dos), [tous, dos]);
  useEffect(() => vue.current?.montrer(montre), [montre]);
  useEffect(() => { if (vue.current) vue.current.lent = lent; }, [lent]);

  return (
    <>
      <div className={`scene${absente ? ' sans' : ''}`} id="scene" ref={boite}>
        <span className="nord" title="Nord"><i ref={aiguille} />N</span>
        <button className="mini" aria-label="Recentrer la vue" onClick={() => vue.current?.recentrer()}><svg viewBox="0 0 24 24"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" /></svg></button>
        <p className={`dit${absente || dit.vu ? ' vu' : ''}`} role="status">{absente ? 'La 3D n’est pas disponible sur ce navigateur. Les plans par étage restent lisibles.' : dit.texte}</p>
      </div>
      <canvas id="photo-impr" ref={photo} />
    </>
  );
}
