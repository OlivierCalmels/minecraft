const $ = (s, r = document) => r.querySelector(s), page = $('#page');
const CLE = 'minecraft-etat'; let etat = { route: '', montage: {}, coche: {}, cat: '' };
try { etat = { ...etat, ...JSON.parse(localStorage.getItem(CLE)) }; } catch { }
const garder = () => { try { localStorage.setItem(CLE, JSON.stringify(etat)); } catch { } };
const PLANS = new Map(), donner = e => PLANS.get(e) ?? PLANS.set(e, plan(e.plan ?? e.demo)).get(e);
const nb = n => n.toLocaleString('fr-FR'), lien = (r, t, c = '') => `<a href="#/${r}" class="${c}">${t}</a>`;
let vue, attente = [];

/* ---------- Calculs sur un montage ---------- */
const reel = b => !b.deco && !b.auto && !BLOCS[b.t].auto;
function mesurer(p) { const l = p.blocs.filter(b => !b.deco && !b.horsTaille && b.t !== 'courant'), k = cadre(l); return { l, a: k.a, dim: k.b.map((v, i) => v - k.a[i]) }; }
function compter(l) {
  const m = new Map(), plus = (t, nom, n = 1) => { const o = m.get(nom) ?? { t, nom, n: 0 }; o.n += n; m.set(nom, o); };
  for (const b of l) { if (!reel(b)) continue; if (b.t === 'dalle_eau') { plus('dalle', 'Dalle'); plus('eau', 'Eau (source)'); } else plus(b.t, BLOCS[b.t].nom); if (b.wagon || b.reserve) plus('wagon', 'Wagonnet', b.reserve); if (b.large) plus('eau', 'Seau d’eau (dans un distributeur)'); }
  return [...m.values()];
}
const piles = n => n > 64 ? ` <small>(${Math.floor(n / 64)} × 64${n % 64 ? ' + ' + n % 64 : ''})</small>` : '';
const icone = t => `<img class="ic" src="${Photo.icone(t === 'wagon' ? 'rail' : t)}" alt="" width="40" height="40">`;
const pieces = l => l.length ? `<ul class="pieces">${l.map(o => `<li>${icone(o.t)}<span><b>${nb(o.n)} ×</b> ${o.nom}${piles(o.n)}</span></li>`).join('')}</ul>` : '';
function groupes(l) { const m = new Map(); for (const b of l) { if (!reel(b)) continue; const k = BLOCS[b.t].nom + '|' + orientation(b), o = m.get(k) ?? { t: b.t, nom: BLOCS[b.t].nom + (orientation(b) ? ` <i>${orientation(b).toLowerCase()}</i>` : ''), n: 0 }; o.n++; m.set(k, o); } return [...m.values()]; }
const position = (b, a) => `colonne ${b.x - a[0] + 1}, rang ${b.z - a[2] + 1}, étage ${b.y - a[1] + 1}`;

/* ---------- Plans par étage ---------- */
function plans(p) {
  const { l, a, dim } = mesurer(p), T = Math.max(16, Math.min(40, Math.floor(720 / (Math.max(dim[0], dim[2]) + 1)))), sig = new Map(), sortie = [];
  for (let y = a[1]; y < a[1] + dim[1]; y++) {
    const q = p.blocs.filter(b => b.y === y && (b.deco ? b.x >= a[0] && b.x < a[0] + dim[0] && b.z >= a[2] && b.z < a[2] + dim[2] : l.includes(b) || b.t === 'courant')); if (!q.some(b => !b.deco)) continue;
    const s = JSON.stringify(q.map(b => [b.x, b.z, b.t, b.f, b.at, b.haute])), d = sortie.at(-1); if (d && d.s === s) { d.y1 = y; continue; }
    sortie.push({ s, y0: y, y1: y, q });
  }
  return sortie.map(e => {
    const c = document.createElement('canvas'); c.width = (dim[0] + 1) * T; c.height = (dim[2] + 1) * T; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.fillStyle = '#f3f5f6'; g.fillRect(0, 0, c.width, c.height);
    g.font = `700 ${Math.min(14, T * .55)}px Atkinson,sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#1b2024';
    for (let i = 0; i < dim[0]; i++) g.fillText(i + 1, (i + 1.5) * T, T / 2); for (let i = 0; i < dim[2]; i++) g.fillText(i + 1, T / 2, (i + 1.5) * T);
    const HAUT = { herbe: 'herbe_haut', terre_labouree: 'laboure', dalle: 'dalle', dalle_eau: 'dalle', eau: 'eau', courant: 'eau', tonneau: 'tonneau', distributeur: 'four_cote', four: 'four_cote', observateur: 'obs_cote', piston: 'cobble', piston_collant: 'cobble', lampe: 'lampe0', cible: 'cible_haut' };
    const img = [];
    for (const b of e.q) {
      const x = (b.x - a[0] + 1) * T, y = (b.z - a[2] + 1) * T, n = HAUT[b.t] ?? b.t, i = ATLAS.tuiles[n]; g.globalAlpha = b.deco ? .35 : 1;
      if (i != null && !['poudre', 'ble', 'canne', 'tige', 'levier', 'rail', 'porte_fer', 'porte_bois', 'fil', 'sculk'].includes(b.t)) g.drawImage(ATLAS.toile, i % 16 * 16, (i >> 4) * 16, 16, 16, x, y, T, T);
      else img.push([Photo.icone(b.t), x, y]);
      g.globalAlpha = 1;
      if (b.t === 'dalle_eau' || b.t === 'eau') { g.fillStyle = '#fff'; g.fillText(b.t === 'eau' ? 'S' : 'E', x + T / 2, y + T / 2); }
      const f = BLOCS[b.t].f || b.t === 'courant' ? b.f : null; if (f) img.push([f, x, y]);
      g.strokeStyle = 'rgba(27,32,36,.35)'; g.strokeRect(x + .5, y + .5, T, T);
    }
    for (const [u, x, y] of img.filter(i => i[0].length > 2)) attente.push(new Promise(ok => { const m = new Image(); m.onload = () => { g.drawImage(m, x, y, T, T); ok(); }; m.onerror = ok; m.src = u; }).then(() => fleches(x, y)));
    const fleches = (x, y) => { for (const [d, X, Y] of img) if (d.length < 2 && (x === undefined || (X === x && Y === y))) { const s = { n: '↑', s: '↓', e: '→', w: '←', u: '●', d: '×' }[d]; g.font = `700 ${T * .8}px Atkinson,sans-serif`; g.lineWidth = Math.max(3, T / 9); g.strokeStyle = '#1b2024'; g.strokeText(s, X + T / 2, Y + T / 2); g.fillStyle = '#ffe14a'; g.fillText(s, X + T / 2, Y + T / 2); } }; fleches();
    const n = y => y - a[1] + 1; return { titre: e.y0 === e.y1 ? `Étage ${n(e.y0)}` : `Étages ${n(e.y0)} à ${n(e.y1)}, identiques`, c, l: compter(e.q), nat: (dim[0] + 1) * T };
  });
}

/* ---------- Scène 3D et commandes ---------- */
const SCENE = `<div class="scene" id="scene"><span class="nord" id="nord" title="Nord"><i></i>N</span><button class="mini" id="recentrer" aria-label="Recentrer la vue"><svg viewBox="0 0 24 24"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg></button><p class="dit" id="dit" role="status"></p></div>`;
function ouvrirScene(opts) {
  try { vue = new Vue($('#scene'), opts); } catch { $('#scene').classList.add('sans'); $('#dit').textContent = 'La 3D n’est pas disponible sur ce navigateur. Les plans par étage restent lisibles.'; $('#dit').classList.add('vu'); return null; }
  vue.nord = a => { $('#nord i').style.transform = `rotate(${a}rad)`; }; $('#recentrer').onclick = () => vue.recentrer(); return vue;
}
let minuteur; function dire(t) { const d = $('#dit'); if (!d) return; d.textContent = t; d.classList.add('vu'); clearTimeout(minuteur); minuteur = setTimeout(() => d.classList.remove('vu'), 2600); }
function ficheBloc(b, a, roles = {}) {
  const i = BLOCS[b.t], el = i.el && ELEMENTS.find(e => e.id === i.el), o = orientation(b), etatB = b.t === 'poudre' ? `Signal ${b.p || 0} sur 15` : b.t === 'tete' ? '' : '';
  return `${icone(b.t === 'tete' ? 'piston' : b.t)}<div><b>${i.nom}</b> <small lang="en">${i.en}</small>${[o, etatB, a ? position(b, a)[0].toUpperCase() + position(b, a).slice(1) : ''].filter(Boolean).map(t => `<span class="l">${t}</span>`).join('')}${roles[b.t] ? `<p>${roles[b.t]}</p>` : el ? `<p>${el.court}</p>` : ''}${el && !location.hash.endsWith('/' + el.id) ? lien('element/' + el.id, 'Tout savoir sur ce bloc') : ''}</div>`;
}

/* ---------- Pages ---------- */
const liste = (l, c = '') => `<ul class="${c}">${l.map(t => `<li>${t}</li>`).join('')}</ul>`;
const ps4 = c => c.edition.includes('Bedrock');
const ouvrage = c => `<a class="carte" href="#/construction/${c.id}"><img data-photo="${c.id}" alt="" width="320" height="200"><b>${c.nom}</b><span>${['', 'Facile', 'Moyen', 'Avancé'][c.niveau]}${ps4(c) ? '' : '. <strong>Pas sur PS4</strong>'}</span></a>`;
function photos() { const l = [...document.querySelectorAll('img[data-photo]')]; const file = []; let actif = false; const un = () => { const i = file.shift(); if (!i) { actif = false; return; } if (!i.isConnected) return un(); const e = [...CONSTRUCTIONS, ...CIRCUITS].find(c => c.id === i.dataset.photo), p = donner(e); i.src = Photo.prendre('p-' + e.id, p.blocs.filter(b => !b.deco && !b.horsTaille && !(b.mur && (e.ouvert || ['ble', 'canne', 'xp-generateur', 'tour-xp'].includes(e.id)))), 480, 300, .88, e.dos ? -1 : 1); requestAnimationFrame(un); }; const oeil = new IntersectionObserver(v => { for (const q of v) if (q.isIntersecting) { oeil.unobserve(q.target); file.push(q.target); } if (file.length && !actif) { actif = true; requestAnimationFrame(un); } }, { rootMargin: '300px' }); l.forEach(i => oeil.observe(i)); }

const PAGES = {
  accueil() {
    const h = CONSTRUCTIONS.find(c => c.id === 'porte-pistons');
    page.innerHTML = `<section class="heros"><div><h1>Atelier redstone</h1><p class="gros">Comprends chaque élément, puis construis en suivant une notice en 3D, bloc par bloc.</p><p class="actions">${lien('constructions', 'Choisir une construction', 'btn fort')}${lien('elements', 'Apprendre les éléments', 'btn')}</p></div><div>${SCENE}<p class="essai">${h.essai} Fais glisser pour tourner autour.</p></div></section>
    <section><h2>Les constructions</h2><div class="cartes">${['carrousel', 'vague', 'porte-code', 'fontaine-dansante', 'machine-volante', 'canon', 'tour-xp', 'chateau'].map(i => ouvrage(CONSTRUCTIONS.find(c => c.id === i))).join('')}</div><p>${lien('constructions', `Voir les ${CONSTRUCTIONS.length} constructions`)}</p></section>
    <section class="deux"><div><h2>Cinq règles qui expliquent presque tout</h2><ol class="regles"><li><b>Le signal va de 0 à 15.</b> Il perd 1 par bloc de poudre. Un répéteur le remet à 15.</li><li><b>La poudre agit là où elle pointe</b>, et sur le bloc juste en dessous.</li><li><b>Un bloc plein transmet le courant</b> à ce qui le touche. Le verre non.</li><li><b>Une torche fait l’inverse</b> de ce que reçoit son bloc.</li><li><b>Un piston pousse 12 blocs</b>, pas un de plus.</li></ol></div>
    <div><h2>Tes touches sur PS4</h2><table><tr><th>L2</th><td>Poser un bloc, ouvrir, régler un répéteur ou un capteur</td></tr><tr><th>R2</th><td>Casser, frapper</td></tr><tr><th>Rond</th><td>S’accroupir. Indispensable pour poser un bloc contre un coffre ou un entonnoir.</td></tr><tr><th>Croix</th><td>Sauter. Deux fois de suite pour voler en créatif.</td></tr><tr><th>Carré</th><td>Fabriquer</td></tr><tr><th>Flèche du bas</th><td>Jeter l’objet tenu</td></tr></table><h2>Dans quel sens ça se pose</h2><p>La plupart des pannes viennent d’un bloc à l’envers. Regarde ce tableau avant de poser.</p><table><tr><th>Piston, distributeur, four, coffre</th><td>La face avant se tourne vers toi.</td></tr><tr><th>Observateur</th><td>Le visage regarde au loin, le point rouge est de ton côté.</td></tr><tr><th>Répéteur, comparateur</th><td>La sortie part devant toi.</td></tr><tr><th>Entonnoir</th><td>Le bec va vers le bloc que tu vises. Accroupis-toi pour viser un coffre ou un autre entonnoir.</td></tr></table><p>Dans les notices, le nord est indiqué sur la vue 3D. En jeu, active « Afficher les coordonnées » dans les réglages du monde : le 1er nombre augmente vers l’est, le 3e vers le sud. Le soleil se lève à l’est. Tu peux aussi tourner tout le montage, tant que les blocs gardent leur place entre eux.</p></div></section>`;
    if (ouvrirScene({ dire, tourne: !matchMedia('(prefers-reduced-motion: reduce)').matches })) { const b = donner(h).blocs; vue.charger(b); vue.montrer({ blocs: b, marche: true }); } photos();
  },
  elements() {
    const cats = [...new Set(ELEMENTS.map(e => e.cat))], ordre = ['Transporter', 'Alimenter', 'Déclencher', 'Mesurer', 'Agir'], quoi = { Transporter: 'Amener le courant d’un endroit à un autre.', Alimenter: 'Donner du courant sans qu’on y touche.', Déclencher: 'Donner du courant quand quelqu’un agit.', Mesurer: 'Regarder le monde et en faire un signal.', Agir: 'Faire quelque chose avec le courant.' };
    page.innerHTML = `<h1>Les éléments</h1><p class="gros">Pour chacun : sa portée, ses réactions avec les autres, et une démonstration à toucher.</p>${ordre.filter(c => cats.includes(c)).map(c => `<section><h2>${c}</h2><p>${quoi[c]}</p><div class="cases">${ELEMENTS.filter(e => e.cat === c).map(e => `<a class="case" href="#/element/${e.id}"><img src="${Photo.icone(e.ic)}" alt="" width="72" height="72"><b>${e.nom}</b></a>`).join('')}</div></section>`).join('')}`;
  },
  circuits() { page.innerHTML = `<h1>Les circuits de base</h1><p class="gros">Sept petits montages à connaître. On les retrouve dans presque toutes les machines.</p><div class="cartes">${CIRCUITS.map(c => `<a class="carte" href="#/circuit/${c.id}"><img data-photo="${c.id}" alt="" width="320" height="200"><b>${c.nom}</b><span>${c.court}</span></a>`).join('')}</div>`; photos(); },
  constructions() {
    const TETE = 'Machines et mécanismes', cats = [...new Set([TETE, ...CONSTRUCTIONS.map(c => c.cat)])]; if (!cats.includes(etat.cat)) etat.cat = '';
    page.innerHTML = `<h1>Les constructions</h1><p class="gros">Chacune a sa notice de montage en 3D, son matériel et ses plans par étage.</p><label class="cherche">Chercher<input type="search" id="cherche" placeholder="porte, lumière, TNT…" autocomplete="off"></label><p id="rien" role="status" hidden>Aucune construction ne correspond.</p><div class="filtres" role="group" aria-label="Filtrer">${['', ...cats].map(c => `<button data-cat="${c}" aria-pressed="${c === etat.cat}">${c || 'Tout'}</button>`).join('')}</div>${cats.filter(c => !etat.cat || c === etat.cat).map(c => `<section><h2>${c}</h2><div class="cartes">${CONSTRUCTIONS.filter(q => q.cat === c).map(ouvrage).join('')}</div></section>`).join('')}`;
    page.querySelectorAll('[data-cat]').forEach(b => b.onclick = () => { etat.cat = b.dataset.cat; garder(); PAGES.constructions(); $(`[data-cat="${etat.cat}"]`).focus(); }); photos();
    const net = t => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    $('#cherche').oninput = e => { const m = net(e.target.value).split(/\s+/).filter(Boolean); let n = 0; page.querySelectorAll('.carte').forEach(a => { const c = CONSTRUCTIONS.find(q => a.hash.endsWith('/' + q.id)), t = net([c.nom, c.cat, c.usage, ['', 'facile', 'moyen', 'avance'][c.niveau]].join(' ')), v = m.every(x => t.includes(x)); a.hidden = !v; n += v; }); page.querySelectorAll('section').forEach(s => { s.hidden = !s.querySelector('.carte:not([hidden])'); }); $('#rien').hidden = n > 0; };
  },
  element(id) {
    const i = ELEMENTS.findIndex(e => e.id === id), e = ELEMENTS[i]; if (!e) return PAGES.accueil(); const p = donner(e), u = CONSTRUCTIONS.filter(c => donner(c).blocs.some(b => !b.deco && BLOCS[b.t].el === id));
    page.innerHTML = `<article class="fiche"><header>${lien('elements', 'Les éléments', 'retour')}<h1>${e.nom}</h1><p class="gros">${e.court}</p></header><div class="cote">${SCENE}<p class="essai">${e.essai}</p><div class="commandes"><label class="coche"><input type="checkbox" id="lent"> Ralenti</label><button id="zero">Remettre à zéro</button></div><div class="bloc" id="bloc" hidden></div></div>
    <div class="corps"><h2>En bref</h2><table>${e.faits.map(([a, b]) => `<tr><th>${a}</th><td>${b}</td></tr>`).join('')}</table><h2>Comment ça marche</h2>${e.texte.map(t => `<p>${t}</p>`).join('')}<h2>Avec les autres éléments</h2>${liste(e.inter)}${e.piege ? `<p class="piege"><b>Le piège classique</b>${e.piege}</p>` : ''}${e.craft ? `<h2>Le fabriquer</h2><p>${e.craft}</p>` : ''}${u.length && id !== 'bloc' ? `<h2>Utilisé dans</h2><p class="liens">${u.slice(0, 10).map(c => lien('construction/' + c.id, c.nom)).join('')}</p>${u.length > 10 ? `<p>Et dans ${u.length - 10} autres constructions.</p>` : ''}` : ''}<nav class="suite">${i ? lien('element/' + ELEMENTS[i - 1].id, '← ' + ELEMENTS[i - 1].nom) : '<span></span>'}${ELEMENTS[i + 1] ? lien('element/' + ELEMENTS[i + 1].id, ELEMENTS[i + 1].nom + ' →') : ''}</nav></div></article>`;
    const v = ouvrirScene({ dire, choisir: b => voirBloc(b) }), zero = () => v?.montrer({ blocs: p.blocs, marche: true }); v?.charger(p.blocs); zero(); $('#zero').onclick = zero; $('#lent').onchange = q => { if (v) v.lent = q.target.checked; };
  },
  circuit(id) { montage(CIRCUITS.find(c => c.id === id), 'circuits', 'Les circuits'); },
  construction(id) { montage(CONSTRUCTIONS.find(c => c.id === id), 'constructions', 'Les constructions'); },
};
function voirBloc(b, a, roles) { const f = $('#bloc'); f.hidden = !b; if (b) f.innerHTML = ficheBloc(b, a, roles); }

function montage(e, retour, nomRetour) {
  if (!e) return PAGES.accueil();
  const p = donner(e), { a, dim } = mesurer(p), N = p.etapes.length, M = etat.montage[e.id] = { etape: N, onglet: 'montage', un: false, n: 0, ...etat.montage[e.id] }; M.etape = Math.min(N, Math.max(0, M.etape | 0));
  const mat = compter(p.blocs), ordre = p.blocs.filter(reel).map((b, i) => ({ b, i })).sort((x, y) => x.b.e - y.b.e || x.i - y.i).map(o => o.b), murs = p.blocs.some(b => b.mur), coches = etat.coche[e.id] ??= {}; M.n = Math.min(ordre.length, M.n);
  const espace = `${dim[0]} × ${dim[2]} × ${dim[1]} de haut`, creux = -Math.min(0, a[1]);
  const parEtape = p.etapes.map((s, i) => groupes(p.blocs.filter(b => b.e === i)));
  const ong = [['montage', 'Montage'], ['comprendre', 'Comprendre'], ['materiel', 'Matériel'], ['plans', 'Plans']]; if (!ong.some(o => o[0] === M.onglet)) M.onglet = 'montage';
  page.innerHTML = `<article class="fiche"><header>${lien(retour, nomRetour, 'retour')}<h1>${e.nom}</h1><p class="gros">${e.usage}</p><dl class="faits"><div><dt>Place</dt><dd>${espace}</dd></div>${e.niveau ? `<div><dt>Niveau</dt><dd>${['', 'Facile', 'Moyen', 'Avancé'][e.niveau]}</dd></div><div><dt>Version</dt><dd>${ps4(e) ? 'PS4 (Bedrock) et Java' : 'Java, pas sur PS4'}</dd></div>` : ''}<div><dt>Blocs</dt><dd>${nb(ordre.length)}</dd></div></dl></header>
  <div class="cote">${SCENE}<p class="essai" id="essai"></p>
    <div class="pas"><button id="avant" aria-label="Étape précédente">←</button><div class="fil" id="fil" aria-hidden="true">${p.etapes.map((_, i) => `<button data-e="${i + 1}" tabindex="-1"></button>`).join('')}</div><button id="apres" class="fort" aria-label="Étape suivante">→</button></div>
    <div id="courante" aria-live="polite"></div>
    <div class="commandes"><label class="coche"><input type="checkbox" id="un" ${M.un ? 'checked' : ''}> Bloc par bloc</label>${murs ? '<label class="coche"><input type="checkbox" id="dedans"> Voir dedans</label>' : ''}<label class="coche"><input type="checkbox" id="lent"> Ralenti</label><button id="zero">Remettre à zéro</button>${dim[1] > 1 ? `<label class="etage"><span id="etage-nom">Tous les étages</span><input type="range" id="etage" min="1" max="${dim[1]}" value="${dim[1]}"></label>` : ''}</div>
    <div class="bloc" id="bloc" hidden></div></div>
  <div class="corps"><div class="onglets" role="tablist">${ong.map(([i, n]) => `<button role="tab" id="t-${i}" aria-controls="o-${i}" data-o="${i}">${n}</button>`).join('')}</div>
    <section role="tabpanel" id="o-montage" aria-labelledby="t-montage"><h2>Toutes les étapes</h2><ol class="etapes">${p.etapes.map((s, i) => `<li data-e="${i + 1}"><button>${s.titre}</button><div class="impr"><p>${s.texte}</p>${pieces(parEtape[i])}</div></li>`).join('')}</ol></section>
    <section role="tabpanel" id="o-comprendre" aria-labelledby="t-comprendre"><h2>Comment ça marche</h2>${e.comment.map(t => `<p>${t}</p>`).join('')}${e.conseils ? `<h2>Conseils</h2>${liste(e.conseils)}` : ''}${e.panne ? `<h2>Si ça ne marche pas</h2>${liste(e.panne)}` : ''}<h2>Éléments utilisés</h2><p class="liens">${[...new Set(p.blocs.filter(reel).map(b => BLOCS[b.t].el).filter(i => i && i !== 'bloc'))].map(i => lien('element/' + i, ELEMENTS.find(q => q.id === i).nom)).join('') || 'Aucun élément de redstone.'}</p></section>
    <section role="tabpanel" id="o-materiel" aria-labelledby="t-materiel"><h2>Matériel</h2><p>${creux ? `Le bas du montage est à ${creux} bloc${creux > 1 ? 's' : ''} sous le niveau du sol. ` : ''}Coche ce que tu as déjà.</p><ul class="pieces a-cocher">${mat.map(o => `<li><label><input type="checkbox" data-m="${o.nom}" ${coches[o.nom] ? 'checked' : ''}>${icone(o.t)}<span><b>${nb(o.n)} ×</b> ${o.nom}${piles(o.n)}</span></label></li>`).join('')}</ul></section>
    <section role="tabpanel" id="o-plans" aria-labelledby="t-plans"><h2>Plans par étage</h2><p>Vue de dessus, du bas vers le haut, nord en haut. La flèche montre l’avant du bloc, ● vers le haut, × vers le bas. S = source d’eau, E = dalle avec de l’eau.</p><div id="liste-plans"></div></section></div></article>`;
  const v = ouvrirScene({ dire, choisir: b => voirBloc(b, a, e.roles) }); v?.charger(p.blocs, e.dos);
  let plansFaits; const boitePlans = $('#liste-plans'), faitPlans = () => { if (plansFaits || !boitePlans.isConnected) return; plansFaits = 1; for (const q of plans(p)) { const f = document.createElement('figure'); f.innerHTML = `<figcaption><b>${q.titre}</b></figcaption>`; q.c.style.width = q.nat + 'px'; q.c.setAttribute('role', 'img'); q.c.setAttribute('aria-label', q.titre + ' : ' + q.l.map(o => o.n + ' ' + o.nom).join(', ')); f.append(q.c); f.insertAdjacentHTML('beforeend', `<p>${q.l.map(o => `${o.n} × ${o.nom}`).join(', ')}</p>`); boitePlans.append(f); } };
  window.avantImpression = faitPlans; setTimeout(faitPlans, 1500); // prêts avant une impression
  const onglet = o => { M.onglet = o; for (const [i] of ong) { $('#o-' + i).classList.toggle('cache', i !== o); $('#t-' + i).setAttribute('aria-selected', i === o); $('#t-' + i).tabIndex = i === o ? 0 : -1; } if (o === 'plans') faitPlans(); garder(); };
  page.querySelectorAll('[data-o]').forEach(b => { b.onclick = () => onglet(b.dataset.o); b.onkeydown = k => { const d = { ArrowRight: 1, ArrowLeft: -1 }[k.key]; if (d) { const i = ong.findIndex(o => o[0] === M.onglet), n = ong[(i + d + ong.length) % ong.length][0]; onglet(n); $('#t-' + n).focus(); } }; });
  const fini = () => M.un ? M.n >= ordre.length : M.etape >= N;
  function voir() {
    let blocs, neufs = [], et;
    if (M.un) { const d = ordre.slice(0, M.n), pres = new Set(d), last = d.at(-1); et = last ? last.e + 1 : 0; blocs = fini() ? p.blocs : p.blocs.filter(b => pres.has(b) || (b.deco) || (!reel(b) && b.e < et - 1 + (d.length === ordre.filter(o => o.e < et).length ? 1 : 0))); neufs = last && !fini() ? [last] : []; }
    else { et = M.etape; blocs = p.blocs.filter(b => b.e < et || b.deco); neufs = fini() ? [] : blocs.filter(b => b.e === et - 1 && !b.deco); }
    const y = $('#etage'), tous = !y || +y.value === dim[1]; if (y) $('#etage-nom').textContent = tous ? 'Tous les étages' : `Jusqu’à l’étage ${y.value}`;
    v?.montrer({ blocs, neufs, ymax: tous ? 1e9 : a[1] + +y.value - 1, murs: !$('#dedans')?.checked, marche: fini() }); $('#bloc').hidden = true;
    $('#essai').textContent = fini() ? (e.essai ?? '') : M.un ? `Bloc ${M.n} sur ${nb(ordre.length)}` : et ? 'Les blocs à poser sont entourés de jaune.' : 'Avance pour poser les premiers blocs.';
    page.querySelectorAll('#fil button').forEach((b, i) => { b.classList.toggle('on', i < et); b.classList.toggle('ici', i === et - 1); });
    page.querySelectorAll('.etapes li').forEach((l, i) => l.classList.toggle('ici', i === et - 1 && !fini()));
    const s = p.etapes[et - 1], c = $('#courante'), b = M.un && M.n && !fini() ? ordre[M.n - 1] : null;
    c.innerHTML = fini() ? `<h2>Montage terminé</h2><p>${e.niveau ? 'Voici la construction finie. ' : ''}Reviens à la première étape pour la monter pas à pas.</p><p><button class="btn fort" id="debut">Commencer le montage</button></p>` : !et ? '<h2>Prêt à commencer</h2><p>Avance avec la flèche.</p>' : `<h2>Étape ${et} sur ${N} : ${s.titre}</h2><p>${s.texte}</p>${b ? `<div class="bloc">${ficheBloc(b, a, e.roles)}</div>` : pieces(parEtape[et - 1])}`;
    if ($('#debut')) $('#debut').onclick = () => { M.un ? M.n = 1 : M.etape = 1; voir(); };
    $('#avant').disabled = M.un ? !M.n : !M.etape; $('#apres').disabled = fini(); garder();
  }
  const aller = d => { if (M.un) M.n = Math.max(0, Math.min(ordre.length, M.n + d)); else M.etape = Math.max(0, Math.min(N, M.etape + d)); voir(); };
  $('#avant').onclick = () => aller(-1); $('#apres').onclick = () => aller(1);
  const saute = n => { M.un ? M.n = ordre.findIndex(b => b.e === n - 1) + 1 || M.n : M.etape = n; voir(); };
  page.querySelectorAll('#fil button').forEach(b => b.onclick = () => saute(+b.dataset.e)); page.querySelectorAll('.etapes li > button').forEach(b => b.onclick = () => { saute(+b.parentElement.dataset.e); $('.cote').scrollIntoView({ block: 'start' }); });
  $('#un').onchange = q => { const et = M.un ? (ordre[M.n - 1]?.e ?? -1) + 1 : M.etape, f = fini(); M.un = q.target.checked; if (M.un) M.n = f ? ordre.length : Math.max(0, ordre.findIndex(b => b.e === et - 1) + 1); else M.etape = f ? N : et; voir(); };
  for (const i of ['#etage', '#dedans']) if ($(i)) $(i).oninput = voir; $('#zero').onclick = voir; $('#lent').onchange = q => { if (v) v.lent = q.target.checked; };
  page.querySelectorAll('[data-m]').forEach(c => c.onchange = () => { coches[c.dataset.m] = c.checked; garder(); });
  onglet(M.onglet); voir();
}

function router(premier) {
  const r = location.hash.replace(/^#\/?/, ''), [nom, id] = r.split('/'), f = Object.hasOwn(PAGES, nom) ? nom : 'accueil';
  vue?.fermer(); vue = null; window.avantImpression = null; attente = []; PAGES[f](id); etat.route = f === 'accueil' ? '' : r; garder();
  document.querySelectorAll('#menu a').forEach(a => { const m = a.hash.slice(2) || 'accueil'; a.toggleAttribute('aria-current', m === f || m === f + 's'); if (a.hasAttribute('aria-current')) a.setAttribute('aria-current', 'page'); });
  document.title = ($('h1')?.textContent ?? '') + (f === 'accueil' ? ' Minecraft' : ' – Atelier redstone'); if (premier !== true) { scrollTo(0, 0); page.focus({ preventScroll: true }); }
}
addEventListener('hashchange', router);
addEventListener('beforeprint', () => { window.avantImpression?.(); if (vue) { let i = $('#photo-impr'); if (!i) { i = document.createElement('canvas'); i.id = 'photo-impr'; $('#scene').after(i); } vue.sale = true; vue.image(performance.now()); const c = vue.r.domElement; i.width = c.width; i.height = c.height; i.getContext('2d').drawImage(c, 0, 0); } });
if (!location.hash && etat.route) history.replaceState(null, '', '#/' + etat.route);
router(true);
