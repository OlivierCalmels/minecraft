// Vérifie que chaque montage fonctionne dans le simulateur : node outils/tester.mjs
import fs from 'node:fs'; import vm from 'node:vm';
const c = vm.createContext({ console });
vm.runInContext(['blocs', 'simu', 'donnees', 'defense', 'idees', 'maison', 'loisirs'].map(f => fs.readFileSync(new URL(`../js/${f}.js`, import.meta.url), 'utf8')).join('\n') + ';Object.assign(globalThis,{BLOCS,DIRS,OPP,Simu,plan,ELEMENTS,CIRCUITS,CONSTRUCTIONS})', c);
const { BLOCS, DIRS, OPP, Simu, plan, ELEMENTS, CIRCUITS, CONSTRUCTIONS } = c;
if (process.argv.includes('java')) Simu.bedrock = false; // node outils/tester.mjs java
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
  for (const b of blocs) if (b.t === 'entonnoir' && id !== 'trieur') { const [x, y, z] = DIRS[b.f ?? 'd'], s = m.get([b.x + x, b.y + y, b.z + z] + ''); if (!s || !['coffre', 'entonnoir', 'four', 'tonneau', 'distributeur', 'composteur'].includes(s.t)) pb.push('bec dans le vide ' + [b.x, b.y, b.z]); }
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
s = S('gare-deux'); { const X = () => s.wagons.map(w => w.x) + '', sort = x => { s.clic(x, 3, 0); s.go(60); }, part = x => s.clic(x, 1, 1);
  sort(1); ok('gare à deux : le wagonnet sort et attend', X() === '2' && !s.wagons[0].v, X()); sort(1); ok('gare à deux : un seul à la fois', s.wagons.length === 1);
  part(2); s.go(30); sort(1); ok('gare à deux : le 2e sort pendant le trajet', s.wagons.length === 2 && s.wagons[1].x === 2 && s.wagons[0].x > 3, X()); part(2); s.go(400); ok('gare à deux : le 1er est arrivé', s.wagons[0].x === 22 && s.wagons[1].x > 20 && s.wagons[1].x <= 21.01 && !s.wagons[1].v, X());
  s.toucher(s.wagons[1]); s.toucher(s.wagons[0]); ok('gare à deux : rangés', !s.wagons.length); sort(23); part(22); s.go(400); ok('gare à deux : retour', X() === '2', X()); }
s = S('machine-volante'); s.go(100); ok('machine au repos', s.at(0, 0, 0)?.t === 'observateur'); s.clic(0, 0, 0); s.go(500); ok('machine avance jusqu’au mur', s.at(10, 0, 1)?.t === 'observateur' && s.l('slime').every(b => b.x >= 6), s.l('slime').map(b => b.x) + ' ' + s.l('observateur').map(b => b.x)); { const a = s.at(10, 0, 1); s.go(100); ok('machine arrêtée', a === s.at(10, 0, 1)); }
// --- defense.js
s = S('porte-geante'); { const G = () => [4, 5].every(x => [1, 2, 3].every(y => s.at(x, y, 0)?.t === 'planche')), L = () => [4, 5].every(x => [1, 2, 3].every(y => !s.at(x, y, 0))); ok('géante fermée', G()); for (const x of [4, 5]) for (const z of [-1, 1]) { s.clic(x, 1, z); s.go(10); ok('géante ouverte', L()); s.go(40); ok('géante refermée', G()); } }
s = S('porte-code'); { const et = [0, 0, 0, 0]; let bon = 1; for (let c = 0; c < 16; c++) { for (let i = 0; i < 4; i++) if (et[i] !== (c >> i & 1)) { s.clic(i * 2, 1, -1); et[i] ^= 1; } s.go(20); if (s.at(10, 1, 0).on !== (c === 5)) bon = 0; } ok('code : une seule combinaison sur 16', bon); for (let i = 0; i < 4; i++) if (et[i]) s.clic(i * 2, 1, -1); s.go(20); s.clic(11, 1, 1); s.go(5); ok('code : bouton de sortie', s.at(10, 1, 0).on); }
s = S('sas'); { let bon = 1; for (let i = 0; i < 4; i++) { if (s.at(2, 1, 0).on === s.at(2, 1, 4).on) bon = 0; s.clic(2, 2, 2); s.go(12); } ok('sas : toujours une seule porte', bon && s.at(2, 1, 4).on); }
s = S('porte-bibliotheque'); ok('bibliothèque fermée', s.at(3, 1, 0)?.t === 'bibli' && s.at(3, 2, 0)?.t === 'bibli'); s.clic(-1, 1, 0); s.go(12); ok('bibliothèque ouverte', !s.at(3, 1, 0) && !s.at(3, 2, 0)); s.clic(-1, 1, 0); s.go(12); ok('bibliothèque refermée', !!s.at(3, 1, 0) && !!s.at(3, 2, 0));
for (const [id, L, c, t] of [['trappe-secrete', 2, [3, 1, 3], 0], ['pont-escamotable', 3, [3, 1, 4], 0], ['piege-fosse', 2, [3, 1, -1], 1], ['piege-fosse', 2, [4, 1, -1], 1]]) { s = S(id); const n = () => [3, 4].flatMap(x => [...Array(L).keys()].map(z => !!s.at(x, 0, z))); ok(id + ' fermé', n().every(Boolean)); s.clic(...c); s.go(16); ok(id + ' ouvert', !n().some(Boolean)); if (!t) s.clic(...c); s.go(50); ok(id + ' refermé', n().every(Boolean)); }
s = S('porte-sculk'); s.clic(2, 3, 0); s.go(4); ok('sculk ouvre', s.at(2, 1, 0).on); s.go(40); ok('sculk referme', !s.at(2, 1, 0).on);
s = S('porte-jour'); ok('jour ouverte', s.at(2, 1, 0).on); s.clic(2, 3, 0); s.go(4); ok('nuit fermée', !s.at(2, 1, 0).on); s.clic(3, 2, 1); s.go(4); ok('nuit bouton', s.at(2, 1, 0).on);
s = S('herse'); const hb = y => [1, 2, 3].every(x => s.at(x, y, 0)?.t === 'barriere'); ok('herse levée', hb(1)); s.clic(6, 1, 3); s.go(20); ok('herse baissée', hb(0) && !s.at(1, 1, 0)); s.clic(6, 1, 3); s.go(20); ok('herse relevée', hb(1));
s = S('escalier-escamotable'); s.clic(-1, 1, -1); s.go(12); ok('marches sorties', [0, 1, 2, 3, 4].every(k => s.at(k, k, 2)?.t === 'planche')); s.clic(-1, 1, -1); s.go(12); ok('marches rentrées', [0, 1, 2, 3, 4].every(k => s.at(k, k, 1)?.t === 'planche'));
s = S('escalator-wagonnet'); s.go(100); ok('wagonnet attend le bouton', s.wagons[0].x === 1 && !s.wagons[0].v); s.clic(0, 2, 0); s.go(300); ok('wagonnet en haut', s.wagons[0].x === 10 && s.wagons[0].y === 7, JSON.stringify(s.wagons)); s.clic(11, 8, 0); s.go(300); ok('wagonnet en bas', s.wagons[0].x === 1 && s.wagons[0].y === 1, JSON.stringify(s.wagons));
s = S('propulseur'); s.clic(2, 1, 1); s.go(5); ok('propulseur', s.at(1, 2, 1)?.t === 'slime'); s.go(40); ok('propulseur retour', s.at(1, 1, 1)?.t === 'slime' && !!s.at(2, 1, 1));
s = S('teleporteur'); ok('trappe ouverte', s.at(1, 3, 1).on); s.clic(2, 4, 1); s.go(4); ok('trappe fermée', !s.at(1, 3, 1).on);
s = S('canon'); s.clic(0, 3, -1); s.go(10); ok('canon : charges seules', [1, 2, 3, 4, 5].every(x => s.at(x, 1, -1).tirs === 1) && !s.at(7, 2, -1).tirs); s.go(24); ok('canon : projectile retardé', !s.at(7, 2, -1).tirs); s.go(30); ok('canon : projectile', s.at(7, 2, -1).tirs === 1);
const reste = () => s.l('tnt').length;
s = S('mine-plaque'); s.go(100); ok('mine stable', reste() === 5); s.clic(1, 2, 1); s.go(70); ok('mine : mèche', reste() === 5); s.go(60); ok('mine explose', !reste());
s = S('mine-fil'); s.go(100); ok('fil stable', reste() === 4); s.clic(3, 1, 2); s.go(140); ok('fil explose', !reste());
s = S('explosion-chaine'); s.go(100); ok('chaîne stable', reste() === 4); s.clic(0, 2, 0); s.go(70); ok('chaîne : tout est allumé avant la 1re explosion', s.l('tnt').length === 4 && s.l('tnt').every(t => t.on)); s.go(100); ok('chaîne explose', !reste());
s = S('coffre-piege'); s.go(100); ok('coffre stable', reste() === 3); s.clic(1, 2, 1); s.go(140); ok('coffre explose', !reste());
s = S('autodestruction'); s.go(100); s.clic(0, 1, -1); s.go(100); ok('une clé : rien', reste() === 3 && !s.l('tnt').some(t => t.on)); s.clic(0, 1, -1); s.go(20); s.clic(2, 1, -1); s.go(100); ok('autre clé : rien', reste() === 3); s.clic(0, 1, -1); s.go(140); ok('deux clés : boum', !reste());
for (const [id, c, n] of [['machicoulis', [5, 7, 1], 5], ['tour-archers', [4, 9, 4], 3], ['infirmerie', [1, 1, 1], 2], ['armurerie', [3, 2, 1], 3]]) { s = S(id); s.clic(...c); s.go(30); ok(id + ' tire', s.l('distributeur').length === n && s.l('distributeur').every(d => d.tirs === 1), s.l('distributeur').map(d => d.tirs)); }
s = S('couloir-fleches'); s.clic(2, 1, 3); s.go(30); ok('couloir : la bonne paire', s.l('distributeur').every(d => (d.tirs || 0) === (d.z === 3 ? 1 : 0)));
s = S('tourelle'); s.go(200); ok('tourelle à l’arrêt', !s.at(4, 1, 0).tirs); s.clic(2, 2, 0); s.go(200); ok('tourelle tire', s.at(4, 1, 0).tirs > 4, s.at(4, 1, 0).tirs); s.clic(2, 2, 0); s.go(60); { const n = s.at(4, 1, 0).tirs; s.go(100); ok('tourelle arrêtée', n === s.at(4, 1, 0).tirs); }
s = S('rideau-lave'); s.clic(4, 6, 0); s.go(30); ok('lave versée', s.liste().filter(b => b.t === 'lave_c').length === 15, s.liste().filter(b => b.t === 'lave_c').length); s.clic(4, 6, 0); s.go(30); ok('lave reprise', !s.liste().some(b => b.t === 'lave_c'));
s = S('alarme'); ok('alarme calme', !s.at(4, 1, 1).on); s.clic(-1, 1, 0); s.go(60); ok('alarme', s.at(4, 1, 1).on && s.at(3, 2, 1).coups === 1, s.at(3, 2, 1).coups); s.clic(4, 1, 2); s.go(60); ok('alarme remise à zéro', !s.at(4, 1, 1).on);
s = S('projecteurs'); ok('projecteurs jour', !s.l('lampe').some(l => l.on)); s.clic(0, 3, 0); s.go(12); ok('projecteurs nuit', s.l('lampe').every(l => l.on));
s = S('tour-vigie'); s.clic(2, 14, 2); s.go(5); ok('phare', s.at(2, 13, 2).on);
s = S('salle-forte'); s.clic(4, 2, 4); s.go(4); ok('salle forte dedans', s.at(3, 1, 5).on); s.go(30); s.clic(4, 2, 6); s.go(4); ok('salle forte dehors', s.at(3, 1, 5).on);
s = S('phare'); { let n = 0, a; for (let i = 0; i < 200; i++) { s.go(1); const o = s.at(3, 5, 0).on; if (o !== a) n++; a = o; } ok('phare clignote', n > 6, n); s.clic(2, 2, 0); s.go(80); n = 0; a = s.at(3, 5, 0).on; for (let i = 0; i < 80; i++) { s.go(1); if (s.at(3, 5, 0).on !== a) n++; } ok('phare fixe', !n); }
s = S('guirlande'); ok('guirlande arrêtée', !s.l('lampe').some(l => l.on)); s.clic(2, 2, 0); { const vus = new Set(), m = new Set(); for (let i = 0; i < 200; i++) { s.go(1); const l = s.l('lampe').filter(l => l.on); l.forEach(q => vus.add(q.x)); m.add(l.map(q => q.x) + ''); } ok('guirlande court', vus.size === s.l('lampe').length && m.size > 4, [...m].join(' | ')); }
s = S('voyant'); { let bon = 1; for (let i = 0; i < 4; i++) { if (s.at(1, 3, 0).on === s.at(1, 1, 0).on) bon = 0; s.clic(...s.l('levier').map(l => [l.x, l.y, l.z])[0]); s.go(15); } ok('voyant : toujours un seul feu', bon); }
s = S('sonnette'); s.clic(1, 2, 1); s.go(30); ok('sonnette', s.l('cloche')[0].coups === 1);
s = S('enchantement'); ok('enchantement : 15 bibliothèques', s.l('bibli').length === 15);
// --- maison.js et loisirs.js
const suivi = (s, t, lire, n) => { const m = []; for (let i = 0; i < n; i++) { s.go(1); m.push(s.l(t).map(lire).join('')); } return new Set(m).size; };
s = S('carrousel'); { const ordre = [[0, 0], [1, 0], [2, 0], [3, 1], [2, 1], [1, 1]], lit = () => ordre.map(([x, z]) => s.at(x, 0, z)?.t); let a = lit(), bon = 1; for (let i = 0; i < 6; i++) { s.clic(1, 2, -7); s.go(80); const b = lit(); if (b.some((t, j) => t !== a[(j + 5) % 6])) { bon = 0; console.log(a + ' -> ' + b); } a = b; } ok('carrousel : 6 crans, un tour complet', bon); }
s = S('vague'); ok('vague au repos', s.l('piston_collant').every(p => !p.ext)); s.clic(2, 2, 0); s.go(100); ok('vague ondule', suivi(s, 'piston_collant', p => +!!p.ext, 100) > 5); s.clic(2, 2, 0); s.go(100); ok('vague : blocs en place', ['rouge_b', 'orange_b', 'jaune_b', 'vert_b', 'bleu_b', 'rose_b'].every((t, i) => s.at(4 + i * 2, 1, 1)?.t === t));
s = S('compteur'); { const v = []; for (let i = 0; i < 8; i++) { s.clic(0, 1, 0); s.go(60); v.push(s.l('ampoule').map(a => +a.on || 0).join('')); } ok('compteur : 8 états différents', new Set(v).size === 8 && v[7] === '000', v + ''); }
s = S('melodie'); s.clic(0, 1, 0); { let ordre = []; for (let i = 0; i < 200; i++) { s.go(1); for (const n of s.l('note')) if (n.coups === 1 && !ordre.includes(n.x)) ordre.push(n.x); } ok('mélodie : 8 notes dans l’ordre', ordre + '' === '1,3,5,7,9,11,13,15' && s.l('note').every(n => n.coups === 1), ordre + ''); }
for (const [id, t, n] of [['carillon', 'cloche', 4], ['feu-artifice', 'distributeur', 6]]) { s = S(id); s.clic(0, 1, 0); s.go(200); ok(id, s.l(t).length === n && s.l(t).every(d => (d.tirs ?? d.coups) === 1)); }
s = S('orgue'); s.clic(2, 1, 1); s.go(30); ok('orgue : une seule note', s.l('note').every(n => (n.coups || 0) === (n.x === 2 ? 1 : 0)));
s = S('fontaine-dansante'); s.clic(2, 2, 0); s.go(100); ok('fontaine danse', suivi(s, 'distributeur', d => +!!d.tire, 200) > 5);
s = S('metronome'); s.clic(2, 2, 0); s.go(200); ok('marteau', s.l('note')[0].coups > 3 && suivi(s, 'piston_collant', p => +!!p.ext, 80) === 2);
s = S('va-et-vient'); s.clic(0, 1, 0); s.go(40); ok('va-et-vient on', s.l('ampoule')[0].on); s.clic(8, 1, 0); s.go(40); ok('va-et-vient off', !s.l('ampoule')[0].on);
s = S('couloir-lumineux'); s.clic(0, 1, 0); s.go(4); ok('couloir : début seul', s.at(1, 0, 1).on && !s.at(13, 0, 1).on); s.go(36); ok('couloir : fin', s.at(13, 0, 1).on);
s = S('escalier-lumineux'); s.clic(2, 3, 1); s.go(4); ok('la marche et la suivante', s.l('lampe').every(l => !!l.on === (l.x === 2 || l.x === 3)));
s = S('piste-danse'); s.clic(3, 1, 3); s.go(4); ok('piste : croix', s.l('lampe').filter(l => l.on).length === 5);
s = S('jauge-coffre'); { const v = []; for (let i = 0; i < 6; i++) { s.go(12); v.push(s.l('lampe').filter(l => l.on).length); s.clic(0, 1, 0); } ok('jauge progresse', v + '' === '0,1,2,3,4,5', v + ''); }
s = S('boite-lettres'); s.clic(0, 1, 0); s.go(12); ok('courrier', s.at(3, 1, 0).on);
s = S('porte-payante'); for (const v of [true, false]) { s.clic(0, 1, 0); s.go(12); s.clic(0, 1, 0); s.go(30); ok('payante ' + v, !!s.at(5, 1, 0).on === v); }
s = S('distributeur-boissons'); s.clic(3, 2, 1); s.go(30); ok('boisson', s.l('dropper').every(d => (d.tirs || 0) === (d.x === 3 ? 1 : 0)));
s = S('passage-niveau'); s.clic(0, 2, 0); { let a = 0; for (let i = 0; i < 300; i++) { s.go(1); a ||= s.at(10, 1, -1).on; } ok('passage à niveau', a && s.wagons[0].x === 15 && s.l('cloche').every(c => c.coups === 1), JSON.stringify(s.wagons)); }
s = S('porte-double'); s.clic(1, 3, -1); s.go(4); ok('double porte', s.l('porte_fer').every(p => p.on)); s.go(40); ok('double porte fermée', s.l('porte_fer').every(p => !p.on));
s = S('portail-ferme'); s.clic(3, 1, 2); s.go(4); ok('portillon', s.at(3, 1, 1).on); s.go(40); s.clic(4, 1, 0); s.go(4); ok('portillon bouton', s.at(3, 1, 1).on);
s = S('porte-fleche'); s.clic(3, 2, 0); s.go(4); ok('porte flèche', s.at(2, 1, 0).on); s.go(40); s.clic(1, 2, -1); s.go(4); ok('porte flèche sortie', s.at(2, 1, 0).on);
s = S('boutique'); s.clic(1, 2, 1); s.go(12); ok('boutique ouvre', s.l('cloche')[0].coups === 1); s.go(40); ok('boutique ferme', s.l('cloche')[0].coups === 2);
s = S('reveil'); s.clic(0, 1, 0); s.go(20); ok('réveil : silence la nuit', !s.l('cloche')[0].coups); s.clic(0, 1, 0); s.go(20); ok('réveil', s.l('cloche')[0].coups === 1);
s = S('coffre-alarme'); s.clic(1, 1, 0); s.go(4); ok('coffre alarme', s.l('cloche')[0].coups === 1 && s.l('lampe')[0].on);
s = S('lumiere-placard'); s.clic(2, 1, 1); s.go(4); ok('placard', s.l('lampe')[0].on);
s = S('tresor-piston'); ok('trésor caché', s.at(3, 0, 1)?.t === 'planche'); s.clic(1, 1, 0); s.go(12); ok('trésor visible', !s.at(3, 0, 1)); s.clic(1, 1, 0); s.go(12); ok('trésor recaché', s.at(3, 0, 1)?.t === 'planche');
s = S('table-escamotable'); s.clic(0, 1, 1); s.go(12); ok('table levée', s.at(1, 1, 1)?.t === 'sombre'); s.clic(0, 1, 1); s.go(12); ok('table rangée', s.at(1, 0, 1)?.t === 'sombre');
s = S('auvent'); ok('auvent ouvert', s.l('trappe').every(t => !t.on)); s.clic(5, 4, 0); s.go(4); ok('auvent replié', s.l('trappe').every(t => t.on), s.l('trappe').map(t => +t.on) + '');
s = S('buzzer'); s.clic(3, 1, 1); s.go(5); ok('buzzer', s.l('lampe').every(l => !!l.on === (l.x === 3)) && s.at(3, 1, -1).coups === 1);
s = S('telegraphe'); ok('télégraphe éteint', !s.at(1, 9, 1).on); s.clic(1, 1, 2); s.go(12); ok('télégraphe', s.at(1, 9, 1).on); s.go(50); ok('télégraphe fin', !s.at(1, 9, 1).on);
s = S('labyrinthe-mobile'); { let bon = 1; for (let i = 0; i < 4; i++) { if ((s.at(1, 1, 1)?.t === 'barriere') === (s.at(5, 1, 1)?.t === 'barriere')) bon = 0; s.clic(2, 1, 1); s.go(15); } ok('barrières qui s’échangent', bon); }
s = S('cage-piege'); { const c = y => [[1, 2], [3, 2], [2, 1], [2, 3]].every(([x, z]) => s.at(x, y, z)?.t === 'barriere'); ok('cage cachée', c(0)); s.clic(2, 1, 2); s.go(12); ok('cage levée', c(1)); s.go(40); ok('cage rabaissée', c(0)); }
s = S('boules-feu'); s.clic(4, 2, 0); s.go(30); ok('boules de feu', s.l('distributeur').every(d => d.tirs === 1));
s = S('bergerie'); s.clic(1, 0, 0); s.go(20); ok('tonte', s.l('distributeur')[0].tirs === 1);
s = S('stand-tir'); s.clic(0, 1, 0); s.go(5); ok('stand de tir', s.l('lampe').every(l => l.on));
s = S('basket'); s.clic(3, 3, 1); s.go(12); ok('basket', s.l('lampe')[0].on && s.l('cloche')[0].coups === 1, s.l('cloche')[0].coups);
s = S('douche'); s.clic(1, 3, 1); s.go(4); ok('douche', s.l('trappe')[0].on);
s = S('table-chevet'); s.clic(1, 2, 1); s.go(4); ok('chevet', s.l('lampe')[0].on);
s = S('phare-raye'); s.clic(4, 14, 4); s.go(4); ok('phare rayé', s.l('lampe')[0].on);
s = S('tour-horloge'); s.clic(3, 15, 3); s.go(4); ok('tour horloge', s.l('lampe')[0].on);
for (const c of CONSTRUCTIONS) for (const k of ['usage', 'comment', 'conseils', 'roles', 'essai']) if (!c[k] || !Object.keys(c[k]).length) ok(c.id + ' sans ' + k, false);
ok('identifiants uniques', new Set(CONSTRUCTIONS.map(c => c.id)).size === CONSTRUCTIONS.length); console.log(CONSTRUCTIONS.length + ' constructions');
s = S('tour-xp'); ok('tour : toit opaque', [...Array(400)].every((_, i) => s.at(i % 20 - 10, 26, (i / 20 | 0) - 10)?.t === 'cobble')); ok('tour : chute', s.at(-9, 23, 0).t === 'eau' && s.at(0, 1, 0).t === 'dalle' && ![...Array(21)].some((_, i) => s.at(0, i + 2, 0)));
console.log('Règles ' + (Simu.bedrock ? 'Bedrock' : 'Java') + ' :'); console.log(ko ? ko + ' échec(s)' : 'Tout fonctionne.'); process.exit(ko ? 1 : 0);
