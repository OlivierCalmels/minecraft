import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { BLOCS, dessinerAtlas, mailler } from './blocs.js';
import { Simu } from './simu.js';
/* Vue 3D : dessine un montage, le fait tourner, choisit un bloc, anime la simulation. */
const matieres = () => { const t = new THREE.CanvasTexture(dessinerAtlas()); t.magFilter = t.minFilter = THREE.NearestFilter; t.generateMipmaps = false;
  return [new THREE.MeshBasicMaterial({ map: t, vertexColors: true, alphaTest: .5, side: THREE.DoubleSide }), new THREE.MeshBasicMaterial({ map: t, vertexColors: true, transparent: true, opacity: .68, depthWrite: false, side: THREE.DoubleSide })]; };
function objets(blocs, simu, mats) {
  return mailler(blocs, simu).map((g, i) => {
    const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(g.pos, 3)); q.setAttribute('uv', new THREE.Float32BufferAttribute(g.uv, 2)); q.setAttribute('color', new THREE.Float32BufferAttribute(g.col, 3)); q.setIndex(g.idx);
    const m = new THREE.Mesh(q, mats[i]); m.renderOrder = i; m.userData.ref = g.ref; return m;
  });
}
function cadre(blocs) { const a = [1e9, 1e9, 1e9], b = [-1e9, -1e9, -1e9]; for (const q of blocs) [q.x, q.y, q.z].forEach((v, i) => { a[i] = Math.min(a[i], v); b[i] = Math.max(b[i], v + 1 + (i === 1 && BLOCS[q.t]?.haut ? 1 : 0)); }); return { a, b, c: a.map((v, i) => (v + b[i]) / 2), r: Math.hypot(...a.map((v, i) => b[i] - v)) / 2 }; }

/* Distance à laquelle les 8 coins du montage tiennent dans l'image. */
function recul(cam, { a, b, c }, v, part) {
  let bas = 0, haut = 600; const p = new THREE.Vector3();
  for (let i = 0; i < 24; i++) {
    const d = (bas + haut) / 2; cam.position.set(c[0] + v.x * d, c[1] + v.y * d, c[2] + v.z * d); cam.lookAt(...c); cam.updateMatrixWorld(); cam.updateProjectionMatrix(); let ok = true;
    for (const x of [a[0], b[0]]) for (const y of [a[1], b[1]]) for (const z of [a[2], b[2]]) { p.set(x, y, z).applyMatrix4(cam.matrixWorldInverse); if (p.z > -.2) ok = false; else { p.applyMatrix4(cam.projectionMatrix); if (Math.abs(p.x) > part || Math.abs(p.y) > part) ok = false; } }
    ok ? haut = d : bas = d;
  }
  return Math.max(2.5, haut);
}

/* Vignettes : un seul moteur de rendu, partagé, puis des images. */
const Photo = { cache: new Map(),
  prendre(cle, blocs, w, h, part = .9, dos = 1) {
    if (this.cache.has(cle)) return this.cache.get(cle);
    try {
      this.r ??= new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); this.m ??= matieres();
      this.r.setPixelRatio(1); this.r.setSize(w, h, false); this.r.setClearColor(0, 0);
      const s = new THREE.Scene(), simu = new Simu(blocs), o = objets(simu.liste(), simu, this.m), k = cadre(blocs), cam = new THREE.PerspectiveCamera(28, w / h, .1, 500); s.add(...o);
      const v = new THREE.Vector3(.62, .62, dos).normalize(); v.multiplyScalar(recul(cam, k, v, part)); cam.position.set(k.c[0] + v.x, k.c[1] + v.y, k.c[2] + v.z); cam.lookAt(...k.c); this.r.render(s, cam);
      const u = this.r.domElement.toDataURL(); o.forEach(q => q.geometry.dispose()); this.cache.set(cle, u); return u;
    } catch { return ''; }
  },
  icone(t, plus) { return this.prendre('i-' + t + JSON.stringify(plus || ''), [{ t, x: 0, y: 0, z: 0, f: ['observateur', 'distributeur', 'four', 'coffre', 'porte_fer', 'porte_bois'].includes(t) ? 's' : t.startsWith('piston') || t === 'tonneau' ? 'u' : t === 'entonnoir' ? 'd' : 'e', at: 'd', ...(t === 'poudre' ? { force: 15 } : {}), ...plus }], 96, 96, .92); } };

class Vue {
  constructor(boite, { choisir, dire, tourne }) {
    this.boite = boite; this.choisir = choisir; this.dire = dire;
    this.r = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); this.r.setPixelRatio(Math.min(2, devicePixelRatio)); this.r.setClearColor(0, 0);
    boite.prepend(this.r.domElement); this.r.domElement.setAttribute('role', 'img');
    this.s = new THREE.Scene(); this.cam = new THREE.PerspectiveCamera(38, 1, .1, 900); this.c = new OrbitControls(this.cam, this.r.domElement);
    Object.assign(this.c, { enableDamping: true, dampingFactor: .12, autoRotate: !!tourne, autoRotateSpeed: .8 }); this.c.addEventListener('change', () => { this.sale = true; this.nord?.(this.c.getAzimuthalAngle()); }); this.c.addEventListener('start', () => { this.c.autoRotate = false; });
    this.mats = matieres(); this.lent = false; this.reste = 0;
    this.trait = new THREE.LineSegments(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: 0xffffff, depthTest: false, transparent: true })); this.neufs = new THREE.LineSegments(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: 0xffe14a })); this.trait.renderOrder = 5; this.neufs.renderOrder = 4; this.s.add(this.trait, this.neufs);
    let bas; const e = this.r.domElement;
    e.addEventListener('pointerdown', p => { bas = bas ? { multi: 1 } : { x: p.clientX, y: p.clientY, id: p.pointerId }; });
    e.addEventListener('pointerup', p => { if (bas && !bas.multi && Math.hypot(p.clientX - bas.x, p.clientY - bas.y) < 8) this.viser(p); bas = null; }); e.addEventListener('pointercancel', () => { bas = null; });
    new ResizeObserver(() => this.taille()).observe(boite); this.taille();
    const boucle = t => { if (this.fin) return; requestAnimationFrame(boucle); this.image(t); }; requestAnimationFrame(boucle);
  }
  fermer() { this.fin = true; this.r.dispose(); this.r.forceContextLoss(); this.r.domElement.remove(); }
  taille() { const w = this.boite.clientWidth, h = this.boite.clientHeight; if (!w || !h) return; this.r.setSize(w, h); this.cam.aspect = w / h; this.cam.updateProjectionMatrix(); this.sale = true; }
  charger(tous, dos) { this.tous = tous; this.dos = dos ? -1 : 1; this.k = cadre(tous); this.recentrer(); }
  recentrer() {
    const { c } = this.k, v = new THREE.Vector3(.55, .6, this.dos).normalize(), d = recul(this.cam, this.k, v, .86); v.multiplyScalar(d);
    this.c.target.set(...c); this.cam.position.set(c[0] + v.x, c[1] + v.y, c[2] + v.z); this.c.minDistance = 2; this.c.maxDistance = d * 3; this.c.update(); this.sale = true;
  }
  /* n = nombre de blocs montrés ; neufs = blocs à souligner ; marche = simulation interactive */
  montrer({ blocs, neufs = [], ymax = 1e9, murs = true, marche }) {
    this.simu = new Simu(blocs); this.marche = marche; this.ymax = ymax; this.murs = murs; this.neuf = neufs.length > 500 ? [] : neufs; this.choix = null; this.maille = true; this.reste = 0; this.dernier = null;
  }
  visibles() { return this.simu.liste().filter(b => b.y <= this.ymax && (this.murs || !b.mur)); }
  boites(l, objet, e) {
    const p = []; for (const b of l) { const h = BLOCS[b.t]?.haut ? 2 : 1, x0 = b.x + (b.dx || 0) - e, y0 = b.y + (b.dy || 0) - e, z0 = b.z + (b.dz || 0) - e, x1 = x0 + 1 + 2 * e, y1 = y0 + h + 2 * e, z1 = z0 + 1 + 2 * e;
      const S = [[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], [x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]]; for (const [a, c] of [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]]) p.push(...S[a], ...S[c]); }
    objet.geometry.dispose(); objet.geometry = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  }
  image(t) {
    const dt = Math.min(100, t - (this.avant ?? t)); this.avant = t;
    if (this.simu && this.marche && (this.simu.calme < 6 || this.glisse)) {
      this.reste += dt / (this.lent ? 250 : 50); while (this.reste >= 1) { this.reste--; if (this.simu.pas()) this.maille = true; }
    } else this.reste = 0;
    if (this.simu) {
      this.glisse = false; const T = this.simu.t + this.reste;
      for (const b of this.simu.m.values()) if (b.glisse) { const q = 1 - (T - b.glisse.t) / 2.4; if (q <= 0) { b.glisse = null; b.dx = b.dy = b.dz = 0; } else { const u = Math.min(1, q); b.dx = b.glisse.x * u; b.dy = b.glisse.y * u; b.dz = b.glisse.z * u; this.glisse = true; } this.maille = true; }
    }
    if (this.maille && this.simu) {
      this.maille = false; this.o?.forEach(q => { this.s.remove(q); q.geometry.dispose(); }); const l = this.visibles(); this.o = objets(l, this.simu, this.mats); this.s.add(...this.o);
      const v = new Set(l); this.boites(this.choix && v.has(this.choix) ? [this.choix] : [], this.trait, .02); const N = new Set(this.neuf.map(b => b.x + ',' + b.y + ',' + b.z)); this.boites(l.filter(b => N.has(b.x + ',' + b.y + ',' + b.z)), this.neufs, .01); this.sale = true;
    }
    this.c.update(); if (this.sale) { this.sale = false; this.r.render(this.s, this.cam); }
  }
  viser(p) {
    const q = this.r.domElement.getBoundingClientRect(), ray = new THREE.Raycaster(); ray.setFromCamera(new THREE.Vector2((p.clientX - q.x) / q.width * 2 - 1, 1 - (p.clientY - q.y) / q.height * 2), this.cam);
    const h = ray.intersectObjects(this.o || []); let i = h.find(a => !BLOCS[a.object.userData.ref[a.faceIndex >> 1].t]?.liquide) ?? h[0];
    const b = i?.object.userData.ref[i.faceIndex >> 1]; this.choix = b && b.t !== 'wagon' ? b : null; this.maille = true;
    let dit; if (b && this.marche) dit = this.simu.toucher(b); this.choisir?.(this.choix, dit); if (dit) this.dire?.(dit);
  }
}
export { cadre, Photo, Vue };
