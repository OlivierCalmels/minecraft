// Vérifie que chaque montage fonctionne dans le simulateur : node outils/tester.mjs
import fs from 'node:fs'; import vm from 'node:vm';
const c = vm.createContext({ console });
vm.runInContext(['blocs', 'simu', 'donnees'].map(f => fs.readFileSync(new URL(`../js/${f}.js`, import.meta.url), 'utf8')).join('\n') + ';Object.assign(globalThis,{BLOCS,DIRS,OPP,Simu,plan,ELEMENTS,CIRCUITS,CONSTRUCTIONS})', c);
const { BLOCS, DIRS, OPP, Simu, plan, ELEMENTS, CIRCUITS, CONSTRUCTIONS } = c;
let ko = 0; const ok = (n, v, d = '') => { if (!v) { ko++; console.log('ÉCHEC', n, d); } else console.log('OK   ', n); };
const tout = { ...Object.fromEntries(ELEMENTS.map(e => [e.id, plan(e.demo)])), ...Object.fromEntries([...CIRCUITS, ...CONSTRUCTIONS].map(e => [e.id, plan(e.plan)])) };

// Solidité : pas deux blocs au même endroit, chaque pièce a son support, posé avant ou à la même étape.
for (const [id, { blocs, etapes }] of Object.entries(tout)) {
  const m = new Map(), pb = [];
  for (const b of blocs) { for (const y of BLOCS[b.t]?.haut ? [0, 1] : [0]) { const k = [b.x, b.y + y, b.z] + ''; if (m.has(k)) pb.push(`double ${b.t}/${m.get(k).t} ${k}`); m.set(k, b); } if (!BLOCS[b.t]) pb.push('inconnu ' + b.t); }
  for (const b of blocs) {
    const d = ['torche', 'levier', 'bouton', 'crochet'].includes(b.t) ? b.at ?? 'd' : BLOCS[b.t].pose ? 'd' : null; if (!d || b.t === 'fil') continue;
    const [x, y, z] = DIRS[d], s = m.get([b.x + x, b.y + y, b.z + z] + '');
    if (!s || !(BLOCS[s.t].plein || s.t === 'slime') || (s.e > b.e && !s.deco)) pb.push(`sans support ${b.t} ${[b.x, b.y, b.z]} (${s?.t})`);
  }
  for (const b of blocs) if (b.t === 'entonnoir' && id !== 'trieur') { const [x, y, z] = DIRS[b.f ?? 'd'], s = m.get([b.x + x, b.y + y, b.z + z] + ''); if (!s || !['coffre', 'entonnoir', 'four', 'tonneau'].includes(s.t)) pb.push('bec dans le vide ' + [b.x, b.y, b.z]); }
  ok('solidité ' + id, !pb.length, pb.slice(0, 5).join(' | '));
  for (let e = 0; e < etapes.length; e++) if (!etapes[e].texte) ok(id + ' étape sans texte', false);
}
const S = id => { const s = new Simu(tout[id].blocs); s.at = (x, y, z) => s.m.get([x, y, z] + ''); s.go = n => { while (n--) s.pas(); }; s.clic = (x, y, z) => s.toucher(s.at(x, y, z)); s.l = t => [...s.m.values()].filter(b => b.t === t); return s; };
let s;
s = S('poudre'); s.clic(0, 1, 0); s.go(6); ok('poudre : 15 blocs', s.at(15, 1, 0).p === 1 && s.at(16, 1, 0).p === 0 && !s.at(17, 1, 0).on);
s = S('bloc'); s.clic(0, 1, 0); s.go(6); ok('bloc', s.at(3, 1, 0).on);
s = S('repeteur'); s.clic(0, 1, 1); s.go(10); ok('répéteur en cours', !s.at(7, 1, 1).on); s.go(30); ok('répéteur', s.at(7, 1, 1).on);
s = S('comparateur'); for (let i = 0; i < 3; i++) s.clic(0, 1, 0); s.go(8); ok('comparateur 8', s.at(3, 0, 0).on && s.at(9, 0, 0).on && !s.at(15, 0, 0).on, s.l('lampe').map(l => l.on)); s.clic(0, 1, 0); s.go(8); ok('comparateur 15', s.at(15, 0, 0).on);
s = S('levier'); s.clic(0, 1, 0); s.clic(0, 1, 2); s.go(10); ok('bouton on', s.at(2, 1, 2).on); s.go(30); ok('bouton off, levier on', !s.at(2, 1, 2).on && s.at(2, 1, 0).on);
s = S('plaque'); s.clic(0, 2, 0); s.go(5); ok('plaque', s.at(2, 0, 0).on);
s = S('crochet'); s.clic(3, 1, 0); s.go(5); ok('crochet', s.at(8, 1, 0).on);
s = S('cible'); s.clic(0, 1, 0); s.go(5); ok('cible', s.at(2, 1, 0).on);
s = S('sculk'); s.clic(0, 1, 0); s.go(5); ok('sculk', s.at(2, 1, 0).on);
s = S('capteur'); ok('capteur jour', s.at(0, 1, 0).on && !s.at(2, 1, 0).on); s.clic(2, 2, 0); s.go(5); ok('capteur nuit', s.at(2, 1, 0).on);
s = S('torche'); ok('torche', s.at(3, 1, 0).on); s.clic(0, 1, 0); s.go(12); ok('torche inversée', !s.at(3, 1, 0).on);
s = S('bloc-redstone'); ok('bloc redstone', s.at(2, 1, 0).on && !s.at(3, 1, 0).on); s.clic(0, 1, 1); s.go(12); ok('bloc redstone déplacé', !s.at(2, 1, 0).on && s.at(3, 1, 0).on);
s = S('ampoule'); s.clic(0, 1, 0); s.go(40); ok('ampoule on', s.at(4, 1, 0).on); s.clic(0, 1, 0); s.go(40); ok('ampoule off', !s.at(4, 1, 0).on);
s = S('piston'); s.clic(1, 1, 1); s.go(10); ok('piston sort', s.at(3, 1, 0)?.t === 'planche' && s.at(3, 1, 2)?.t === 'planche'); s.clic(1, 1, 1); s.go(10); ok('piston rentre', s.at(3, 1, 0)?.t === 'planche' && s.at(2, 1, 2)?.t === 'planche');
s = S('slime'); s.clic(0, 2, 0); s.go(10); ok('slime', s.at(3, 3, 0)?.t === 'planche' && s.at(3, 2, 1)?.t === 'brique'); s.clic(0, 2, 0); s.go(10); ok('slime retour', s.at(2, 3, 0)?.t === 'planche');
s = S('observateur'); s.clic(0, 1, 0); let vu = 0; for (let i = 0; i < 20; i++) { s.go(1); vu ||= s.at(4, 1, 0).on; } ok('observateur', vu && !s.at(4, 1, 0).on);
s = S('distributeur'); s.clic(0, 2, 0); s.go(30); ok('distributeur verse', s.at(0, 1, 0).tire); s.clic(0, 2, 0); s.go(30); ok('distributeur reprend', !s.at(0, 1, 0).tire);
s = S('entonnoir'); s.clic(0, 2, 1); s.go(5); ok('entonnoir bloqué', s.at(0, 2, 0).on);
s = S('rails'); let l = 0; s.clic(0, 2, 0); for (let i = 0; i < 200; i++) { s.go(1); l ||= s.at(5, 1, 1).on; } ok('rails', l && s.wagons[0].x === 9 && !s.wagons[0].v, JSON.stringify(s.wagons));
s = S('porte'); s.clic(2, 1, 1); s.go(5); ok('porte', s.at(1, 1, 0).on);
s = S('inverseur'); ok('NON', s.at(3, 1, 0).on); s.clic(0, 1, 0); s.go(12); ok('NON 2', !s.at(3, 1, 0).on);
s = S('ou'); s.clic(4, 1, 0); s.go(5); ok('OU', s.at(2, 1, 2).on);
s = S('et'); ok('ET 00', !s.at(1, 1, 2).on); s.clic(0, 1, -1); s.go(15); ok('ET 10', !s.at(1, 1, 2).on); s.clic(2, 1, -1); s.go(15); ok('ET 11', s.at(1, 1, 2).on); s.clic(0, 1, -1); s.go(15); ok('ET 01', !s.at(1, 1, 2).on);
s = S('memoire'); ok('mémoire départ', s.at(0, 1, 1).on); s.clic(0, 1, 0); s.go(60); ok('mémoire éteinte', !s.at(0, 1, 1).on); s.clic(4, 1, 2); s.go(60); ok('mémoire allumée', s.at(0, 1, 1).on);
s = S('interrupteur'); s.clic(0, 1, 0); s.go(40); ok('interrupteur', s.at(5, 1, 0).on);
s = S('horloge'); let n = 0, a; for (let i = 0; i < 200; i++) { s.go(1); const o = s.at(3, 1, 0).on; if (o !== a) n++; a = o; } ok('horloge bat', n > 8, n); s.clic(2, 2, 0); s.go(60); n = 0; for (let i = 0; i < 60; i++) { s.go(1); if (s.at(3, 1, 0).on) n++; } ok('horloge arrêtée', !n);
s = S('monter'); ok('monter 0', !s.at(1, 5, 0).on); s.clic(0, 1, 0); s.go(20); ok('monter 1', s.at(1, 5, 0).on);
s = S('porte-fer'); s.clic(2, 1, 1); s.go(3); ok('porte fer ouverte', s.at(2, 1, 0).on); s.go(30); ok('porte fer fermée', !s.at(2, 1, 0).on);
s = S('porte-pistons'); const F = () => [3, 4].every(x => [1, 2].every(y => s.at(x, y, 0)?.t === 'planche')); ok('porte pistons fermée', F(), JSON.stringify(s.l('planche'))); for (const [x, z] of [[3, 1], [4, 1], [3, -1], [4, -1]]) { s.clic(x, 1, z); s.go(10); ok('porte pistons ouverte', ![3, 4].some(x => s.at(x, 1, 0) || s.at(x, 2, 0))); s.go(40); ok('porte pistons refermée', F()); }
s = S('lampadaire'); ok('lampadaire jour', !s.at(0, 4, 0).on); s.clic(0, 5, 0); s.go(3); ok('lampadaire nuit', s.at(0, 4, 0).on);
s = S('trieur'); ok('trieur bloqué', [0, 1, 2].every(x => s.at(x, 2, 0).on)); ok('filtres et arrivée libres', [0, 1, 2].every(x => !s.at(x, 3, 0).on && !s.at(x, 4, 0).on)); for (const x of [0, 1, 2]) { s.clic(x, 3, 0); s.go(20); ok('trieur ouvre seulement ' + x, [0, 1, 2].every(y => s.at(y, 2, 0).on === (y !== x))); s.clic(x, 3, 0); s.go(20); ok('trieur referme ' + x, s.at(x, 2, 0).on); } s.clic(0, 3, 0); s.clic(2, 3, 0); s.go(20); ok('trieur 0 et 2 sans 1', !s.at(0, 2, 0).on && s.at(1, 2, 0).on && !s.at(2, 2, 0).on);
s = S('ble'); s.clic(8, 3, -1); s.go(30); ok('blé verse', s.l('distributeur').every(d => d.tire)); ok('blé récolté en entier', !s.l('ble').length, s.l('ble').length); s.clic(8, 3, -1); s.go(30); ok('blé reprend', s.l('distributeur').every(d => !d.tire));
for (const x of [0, 7]) { s = S('canne'); ok('canne départ', s.l('canne').length === 16); s.clic(x, 3, 1); s.go(30); ok('canne coupée depuis ' + x, s.l('canne').length === 8 && s.l('piston').every(p => !p.ext), s.l('canne').length); }
for (const x of [0, 5]) { s = S('pasteques'); s.clic(x, 2, 0); s.go(30); ok('pastèques depuis ' + x, s.l('pasteque').length === 0 && s.l('tige').length === 6 && !s.l('entonnoir').some(e => e.on)); }
s = S('gare'); s.clic(0, 2, 0); s.go(400); ok('gare aller', s.wagons[0].x === 18, JSON.stringify(s.wagons)); s.clic(19, 2, 0); s.go(400); ok('gare retour', s.wagons[0].x === 1, JSON.stringify(s.wagons));
s = S('machine-volante'); s.go(100); ok('machine au repos', s.at(0, 0, 0)?.t === 'observateur'); s.clic(0, 0, 0); s.go(300); const xs = [...s.m.values()].filter(b => b.t !== 'tete').map(b => `${b.t}@${b.x},${b.z}`); ok('machine avance jusqu’au mur', s.at(10, 0, 1)?.t === 'observateur' && s.l('slime').every(b => b.x >= 7), xs.join(' '));
s = S('tour-xp'); ok('tour : chute', s.at(-9, 23, 0).t === 'eau' && s.at(0, 1, 0).t === 'dalle' && ![...Array(21)].some((_, i) => s.at(0, i + 2, 0)));
console.log(ko ? ko + ' échec(s)' : 'Tout fonctionne.'); process.exit(ko ? 1 : 0);
