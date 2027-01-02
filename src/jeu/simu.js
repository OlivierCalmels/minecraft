import { BLOCS, DIRS, OPP } from './blocs.js';
/* Petit simulateur de redstone, simplifié. Règles Bedrock (PS4) par défaut ; Simu.bedrock = false pour celles de Java. Une étape = 1 tick de jeu = 1/20 s. */
class Simu {
  constructor(blocs) {
    this.m = new Map(); this.t = 0; this.ev = []; this.wagons = [];
    for (const o of blocs) {
      const b = { ...o };
      if (b.t === 'torche') b.on = b.on ?? true;
      if (b.t === 'capteur') { b.nuit = !!b.nuit; b.p = b.nuit === !!b.inv ? 15 : 0; }
      if (b.wagon) this.wagons.push({ t: 'wagon', x: b.x, yi: b.y, y: b.y, z: b.z, v: 0, dx: 0 });
      this.m.set(this.k(b.x, b.y, b.z), b);
      if (BLOCS[b.t].haut) b.bas = true;
    }
    this.auRepos = true; for (let i = 0; i < 60; i++) this.pas(); this.auRepos = false;
    for (const b of this.m.values()) if (b.t === 'observateur') b.vu = this.signature(b);
    this.ev = this.ev.filter(e => !e.obs); for (const b of this.m.values()) if (b.t === 'observateur') { b.on = false; b.att = false; }
    this.calme = 0;
  }
  k(x, y, z) { return x + ',' + y + ',' + z; }
  v(b, d, n = 1) { const [x, y, z] = DIRS[d]; return this.m.get(this.k(b.x + x * n, b.y + y * n, b.z + z * n)); }
  cond(b) { return !!b && !!BLOCS[b.t].c; }
  liste() { return [...this.m.values(), ...this.wagons, ...[...this.m.values()].filter(b => b.tire).flatMap(b => this.flot(b))]; }
  /* Eau versée par un distributeur : jet = longueur, large = s'étale d'un bloc de chaque côté. */
  flot(b) {
    const [x, h, z] = DIRS[b.f], l = [], T = b.fluide === 'lave' ? 'lave_c' : 'courant';
    for (let i = 1; i <= (b.jet || 0); i++) for (const c of b.large ? [0, -1, 1] : [0]) { const o = { t: T, x: b.x + x * i + z * c, y: b.y + h * i, z: b.z + z * i + x * c, h: h ? 16 : 14 - i * 1.6 - Math.abs(c) }, n = this.m.get(this.k(o.x, o.y, o.z)); if (!n || n.t === 'ble') l.push(o); }
    return l;
  }

  /* Branches d'une poudre : de quel côté elle se dirige. */
  branches(b) {
    const r = {}, plafond = this.cond(this.v(b, 'u'));
    for (const d of ['n', 's', 'e', 'w']) {
      const n = this.v(b, d), [x, , z] = DIRS[d];
      if (n) {
        if (['poudre', 'levier', 'bouton', 'plaque', 'torche', 'bloc_redstone', 'comparateur', 'cible', 'capteur', 'sculk', 'rail_detect', 'crochet'].includes(n.t)) r[d] = 'plat';
        else if (n.t === 'repeteur' && (n.f === d || n.f === OPP[d])) r[d] = 'plat';
        else if (n.t === 'observateur' && n.f === d) r[d] = 'plat';
        else if (Simu.bedrock && (n.t === 'piston' || n.t === 'piston_collant')) r[d] = 'plat'; // Bedrock : le fil se tourne vers un piston voisin
      }
      if (!r[d] && !plafond && n && (this.cond(n) || ['verre', 'observateur', 'piston', 'dalle'].includes(n.t)) && this.m.get(this.k(b.x + x, b.y + 1, b.z + z))?.t === 'poudre') r[d] = 'haut';
      if (!r[d] && !this.cond(n) && this.m.get(this.k(b.x + x, b.y - 1, b.z + z))?.t === 'poudre') r[d] = 'plat';
    }
    const l = Object.keys(r);
    if (!l.length) return { n: 'plat', s: 'plat', e: 'plat', w: 'plat' };
    if (l.length === 1) r[OPP[l[0]]] = r[OPP[l[0]]] ?? 'plat';
    return r;
  }
  /* Courant envoyé par n dans la direction d. fort = traverse un bloc jusqu'à la poudre. */
  emet(n, d, fort) {
    if (!n) return 0;
    switch (n.t) {
      case 'bloc_redstone': return fort ? 0 : 15;
      case 'levier': case 'bouton': case 'crochet': return n.on && (!fort || d === (n.at ?? 'd')) ? 15 : 0;
      case 'plaque': case 'rail_detect': case 'coffre_piege': return n.on && (!fort || d === 'd') ? 15 : 0;
      case 'torche': return n.on && (fort ? d === 'u' : d !== (n.at ?? 'd')) ? 15 : 0;
      case 'repeteur': return n.on && d === n.f ? 15 : 0;
      case 'comparateur': return d === n.f ? n.p || 0 : 0;
      case 'observateur': return n.on && d === OPP[n.f] ? 15 : 0;
      case 'capteur': case 'cible': case 'sculk': return fort ? 0 : n.p || 0;
      case 'poudre': return fort || d === 'u' ? 0 : d === 'd' || this.br.get(n)?.[d] ? n.p || 0 : 0;
    }
    return 0;
  }
  bloc(c, poudreAussi = true) { let p = 0; for (const d in DIRS) { const n = this.v(c, d); p = Math.max(p, this.emet(n, OPP[d], true), poudreAussi && n?.t === 'poudre' ? this.emet(n, OPP[d]) : 0); } return p; }
  depuis(b, d) { const n = this.v(b, d); return Math.max(this.emet(n, OPP[d]), this.cond(n) ? this.bloc(n) : 0); }
  recoit(b, sauf) { let p = 0; for (const d in DIRS) if (d !== sauf) p = Math.max(p, this.depuis(b, d)); return p; }
  poudres() {
    const l = [...this.m.values()].filter(b => b.t === 'poudre'); this.br = new Map(l.map(b => [b, this.branches(b)]));
    const neuf = new Map(), file = [];
    for (const b of l) { let p = 0; for (const d in DIRS) { const n = this.v(b, d); if (!n || n.t === 'poudre') continue; p = Math.max(p, this.emet(n, OPP[d]), this.cond(n) ? this.bloc(n, false) : 0); } neuf.set(b, p); if (p) file.push(b); }
    while (file.length) {
      const b = file.shift(), p = neuf.get(b) - 1; if (p <= 0) continue;
      for (const d of ['n', 's', 'e', 'w']) for (const h of [0, 1, -1]) {
        const [x, , z] = DIRS[d], n = this.m.get(this.k(b.x + x, b.y + h, b.z + z)); if (n?.t !== 'poudre') continue;
        if (h === 1 && this.cond(this.v(b, 'u'))) continue; if (h === -1 && this.cond(this.v(b, d))) continue;
        if (neuf.get(n) < p) { neuf.set(n, p); file.push(n); }
      }
    }
    for (const [b, p] of neuf) if (b.p !== p) { b.p = p; this.change = true; }
  }
  dans(n, f, plus) { this.ev.push({ t: this.t + n, f, ...plus }); }
  met(b, c, v) { if (b[c] !== v) { b[c] = v; this.change = true; } }
  signature(b) { const n = this.v(b, b.f); return n ? n.t + (n.on ?? '') + (n.p ?? '') + (n.ext ?? '') + (n.age ?? '') : ''; }
  pulse(b) { if (b.att) return; b.att = true; this.dans(2, () => { this.met(b, 'on', true); }, { obs: 1 }); this.dans(4, () => { this.met(b, 'on', false); b.att = false; }, { obs: 1 }); }
  comparer(b) {
    const ar = OPP[b.f], n = this.v(b, ar), entree = n?.sig != null ? n.sig : n?.t === 'ampoule' ? (n.on ? 15 : 0) : this.depuis(b, ar);
    const cote = (b.f === 'n' || b.f === 's' ? ['e', 'w'] : ['n', 's']).map(d => { const c = this.v(b, d); return c && ['poudre', 'repeteur', 'comparateur', 'bloc_redstone'].includes(c.t) ? this.emet(c, OPP[d]) : 0; });
    const c = Math.max(...cote); return b.moins ? Math.max(0, entree - c) : entree >= c ? entree : 0;
  }
  /* Blocs entraînés par un piston. null = trop lourd ou bloqué. */
  groupe(dep, d, piston) {
    const l = new Set(), casse = new Set(), pile = [dep];
    const libre = n => !(BLOCS[n.t].fixe && !(Simu.bedrock && ['coffre', 'coffre_piege', 'tonneau', 'four', 'entonnoir', 'distributeur', 'dropper', 'capteur', 'sculk'].includes(n.t))) && n !== piston && !n.ext && !(n.mv >= this.t) && !(n.occupe >= this.t);
    while (pile.length) {
      const b = pile.pop(); if (l.has(b)) continue;
      if (BLOCS[b.t].casse) { casse.add(b); continue; }
      if (!libre(b)) return null;
      l.add(b); if (l.size > 12) return null;
      const dv = this.v(b, d); if (dv) { if (dv === piston) return null; pile.push(dv); }
      if (b.t === 'slime') for (const s in DIRS) { const n = this.v(b, s); if (n && !l.has(n) && libre(n) && !BLOCS[n.t].casse) pile.push(n); }
    }
    return { l: [...l], casse: [...casse] };
  }
  bouge(g, d, piston) {
    const [x, y, z] = DIRS[d];
    for (const b of g.casse) this.casser(b);
    for (const b of g.l) this.m.delete(this.k(b.x, b.y, b.z));
    for (const b of g.l) { b.x += x; b.y += y; b.z += z; b.mv = this.t + 2; b.par = piston; b.glisse = { x: -x, y: -y, z: -z, t: this.t }; this.m.set(this.k(b.x, b.y, b.z), b); if (b.t === 'observateur') this.dans(2, () => { b.vu = this.signature(b); this.pulse(b); }, { obs: 1 }); }
    this.change = true;
  }
  casser(b) { this.m.delete(this.k(b.x, b.y, b.z)); this.change = true; const h = this.v(b, 'u'); if (b.t === 'canne' && h?.t === 'canne') this.casser(h); (this.recolte ??= []).push(b.t); }
  piston(b) {
    const haut = { x: b.x, y: b.y + 1, z: b.z };
    let veut = this.recoit(b, b.f) > 0 || (!Simu.bedrock && b.f !== 'u' && this.recoit(haut, 'd') > 0); // deuxième test : quasi-connexion (Java)
    if (Simu.bedrock) { // départ retardé de 2 ticks, et la course va toujours au bout, même sur une impulsion très courte
      if (veut && !b.ext && !b.pret) { b.pret = this.t + 2; this.dans(2, () => { }); }
      if (!b.ext && b.pret) { if (this.t < b.pret) return; veut = true; b.pret = 0; }
      if (b.ext && !veut && this.t - b.dep < 4) { this.dans(1, () => { }); return; }
    }
    const [x, y, z] = DIRS[b.f];
    if (b.occupe >= this.t && !b.ext) return;
    if (veut && !b.ext) {
      const dv = this.v(b, b.f), g = dv ? this.groupe(dv, b.f, b) : { l: [], casse: [] };
      if (!g || b.mv >= this.t) return;
      this.bouge(g, b.f, b); b.ext = true; b.dep = this.t;
      this.m.set(this.k(b.x + x, b.y + y, b.z + z), { t: 'tete', collant: b.t === 'piston_collant', f: b.f, x: b.x + x, y: b.y + y, z: b.z + z, glisse: { x: -x, y: -y, z: -z, t: this.t } }); this.change = true;
    } else if (!veut && b.ext) {
      this.m.delete(this.k(b.x + x, b.y + y, b.z + z)); b.ext = false; b.occupe = this.t + 2; this.change = true;
      const n = this.v(b, b.f, 2);
      // Impulsion trop courte : le bloc est encore en mouvement, le piston collant le lâche.
      if (b.t === 'piston_collant' && n && (Simu.bedrock || !(n.par === b && n.mv >= this.t)) && !BLOCS[n.t].casse) { const g = this.groupe(n, OPP[b.f], b); if (g) this.bouge(g, OPP[b.f], b); }
    }
  }
  pas() {
    this.t++; this.change = false;
    const dus = this.ev.filter(e => e.t <= this.t); this.ev = this.ev.filter(e => e.t > this.t); for (const e of dus) e.f();
    this.poudres();
    for (const b of [...this.m.values()]) {
      switch (b.t) {
        case 'torche': { const f = () => { const n = this.v(b, b.at ?? 'd'); return !(this.cond(n) && this.bloc(n) > 0); }; if (f() !== b.on && !b.att) { b.att = true; this.dans(2, () => { b.att = false; this.met(b, 'on', f()); }); } break; }
        case 'repeteur': {
          const q = b.delai ?? 1, f = () => this.depuis(b, OPP[b.f]) > 0;
          const bloque = (b.f === 'n' || b.f === 's' ? ['e', 'w'] : ['n', 's']).some(d => { const c = this.v(b, d); return c && (c.t === 'repeteur' && c.f === OPP[d] && c.on); });
          b.bloque = bloque;
          if (!bloque && f() !== !!b.on && !b.att) { b.att = true; this.dans(q * 2, () => { b.att = false; if (b.on) { if (!f()) this.met(b, 'on', false); } else { this.met(b, 'on', true); if (!f()) { b.att = true; this.dans(q * 2, () => { b.att = false; if (!f()) this.met(b, 'on', false); }); } } }); }
          break;
        }
        case 'comparateur': if (this.comparer(b) !== (b.p || 0) && !b.att) { b.att = true; this.dans(2, () => { b.att = false; this.met(b, 'p', this.comparer(b)); }); } break;
        case 'observateur': { if (this.auRepos || b.mv >= this.t) break; const s = this.signature(b); if (s !== b.vu) { b.vu = s; this.pulse(b); } break; }
        case 'piston': case 'piston_collant': this.piston(b); break;
        case 'lampe': { const p = this.recoit(b) > 0; if (p) { this.met(b, 'on', true); b.fin = 0; } else if (b.on) { if (!b.fin) { b.fin = this.t + 4; this.dans(4, () => { }); } else if (this.t >= b.fin) { this.met(b, 'on', false); b.fin = 0; } } break; }
        case 'porte_fer': case 'porte_bois': { let p = this.recoit(b); for (const d of ['n', 's', 'e', 'w', 'u']) p = Math.max(p, this.depuis({ x: b.x, y: b.y + 1, z: b.z }, d)); if (this.pp(b, p)) this.met(b, 'on', p > 0); break; }
        case 'tnt': if (!b.on && !this.auRepos && this.recoit(b) > 0) this.allumer(b); else if (b.on) this.change = true; break;
        case 'note': if (this.pp(b, this.recoit(b)) && b.alim && !this.auRepos) { b.coups = (b.coups || 0) + 1; b.on = true; this.change = true; this.dans(6, () => this.met(b, 'on', false)); } break;
        case 'portillon': case 'trappe': if (!b.fige) this.met(b, 'on', this.recoit(b) > 0); break;
        case 'cloche': if (this.pp(b, this.recoit(b)) && b.alim && !this.auRepos) { this.met(b, 'on', true); this.dans(10, () => this.met(b, 'on', false)); b.coups = (b.coups || 0) + 1; } break;
        case 'entonnoir': this.met(b, 'on', this.recoit(b) > 0); break;
        case 'distributeur': case 'dropper': if (this.pp(b, Math.max(this.recoit(b), Simu.bedrock ? 0 : this.recoit({ x: b.x, y: b.y + 1, z: b.z }, 'd'))) && b.alim && !this.auRepos) { b.tire = !b.tire; b.tirs = (b.tirs || 0) + 1; if (b.reserve) this.sortir(b); b.flash = !b.jet && !b.reserve; this.dans(5, () => { b.flash = false; this.change = true; }); this.change = true; if (b.tire) for (const o of this.flot(b)) { const n = this.m.get(this.k(o.x, o.y, o.z)); if (n) this.casser(n); } } break;
        case 'ampoule': if (this.pp(b, this.recoit(b)) && b.alim && !this.auRepos) this.met(b, 'on', !b.on); break;
        case 'crochet': { const d = OPP[b.at]; let on = false, n = this.v(b, d), i = 1; while (n?.t === 'fil' && i <= 41) { on ||= n.on; n = this.v(b, d, ++i); } this.met(b, 'on', !!on && n?.t === 'crochet'); break; }
      }
    }
    this.rails(); this.rouler();
    this.calme = this.change || this.ev.length || this.wagons.some(w => w.v) ? 0 : (this.calme || 0) + 1;
    return this.change;
  }
  /* TNT : mèche de 4 s, puis elle disparaît et allume les TNT proches. Les dégâts ne sont pas simulés. */
  allumer(b, n = 80) { b.on = true; this.change = true; this.dans(n, () => { this.m.delete(this.k(b.x, b.y, b.z)); this.change = true; this.boums = (this.boums || 0) + 1; for (const c of this.m.values()) if (c.t === 'tnt' && !c.on && Math.hypot(c.x - b.x, c.y - b.y, c.z - b.z) < 4.5) this.allumer(c, 12); }); }
  pp(b, p) { const a = p > 0; if (!!b.alim === a) return false; b.alim = a; return true; }
  rails() {
    const l = [...this.m.values()].filter(b => b.t === 'rail_prop'); if (!l.length) return;
    const src = new Set(l.filter(b => this.recoit(b) > 0));
    for (const b of l) { let on = src.has(b); const ds = b.f === 'e' || b.f === 'w' ? ['e', 'w'] : ['n', 's']; for (const d of ds) for (let i = 1; i <= 8 && !on; i++) { const n = this.v(b, d, i); if (n?.t !== 'rail_prop') break; on = src.has(n); } this.met(b, 'on', on); }
  }
  /* Distributeur rempli de wagonnets : en pose un sur le rail devant lui, si la place est libre. */
  sortir(b) { const r = this.v(b, b.f); if (r?.t.startsWith('rail') && !this.wagons.some(w => w.z === r.z && Math.abs(w.x - r.x) < 1)) this.wagons.push({ t: 'wagon', sorti: true, x: r.x, yi: r.y, y: r.y, z: r.z, v: 0, dx: 0 }); }
  rouler() { // wagonnets le long de l'axe est-ouest
    for (const w of this.wagons) {
      let r; for (const d of [0, 1, -1]) { const q = this.m.get(this.k(Math.round(w.x), w.yi + d, w.z)); if (q?.t.startsWith('rail')) { r = q; w.yi = q.y; break; } } w.y = w.yi + (r?.pente ? Math.max(0, Math.min(1, w.x + .5 - r.x)) : 0);
      if (!w.v) { if (r?.t === 'rail_prop' && r.on) w.v = this.cond(this.v(r, 'w')) ? .15 : this.cond(this.v(r, 'e')) ? -.15 : 0; }
      else {
        if (r?.t === 'rail_prop') { if (r.on) w.v = Math.sign(w.v) * Math.min(.4, Math.abs(w.v) + .06); else { const c = Math.round(w.x); if ((c - w.x) * w.v <= 0) { w.v = 0; w.x = c; } } }
        else w.v = Math.sign(w.v) * Math.max(.12, Math.abs(w.v) - .0015);
        const o = this.wagons.find(q => q !== w && q.z === w.z && q.yi === w.yi && (q.x - w.x) * w.v > 0 && Math.abs(q.x - w.x) <= 1 + Math.abs(w.v) && q.v * w.v <= 0); // choc : arrêtés ou face à face
        if (o) w.v = o.v = 0; else w.x += w.v; this.change = true;
      }
      for (const b of this.m.values()) if (b.t === 'rail_detect') this.met(b, 'on', this.wagons.some(q => Math.abs(q.x - b.x) < .7 && q.z === b.z));
    }
  }
  /* Action de la personne. Renvoie une phrase, ou rien si le bloc n'est pas interactif. */
  toucher(b) {
    this.calme = 0;
    const un = (n, txt) => { b.fini = this.t + n; this.met(b, 'on', true); this.dans(n, () => { if (this.t >= b.fini) this.met(b, 'on', false); }); return txt; };
    switch (b.t) {
      case 'wagon': if (!b.sorti) return; if (b.v) return 'Attends qu’il s’arrête'; this.wagons = this.wagons.filter(w => w !== b); this.change = true; return 'Wagonnet cassé : range-le dans le coffre';
      case 'levier': b.on = !b.on; return b.on ? 'Levier allumé' : 'Levier éteint';
      case 'bouton': return un(20, 'Bouton appuyé pendant 1 seconde');
      case 'coffre_piege': return un(20, 'Quelqu’un ouvre le coffre');
      case 'note': b.coups = (b.coups || 0) + 1; return un(6, 'Une note');
      case 'cloche': b.coups = (b.coups || 0) + 1; return un(10, 'Ding !');
      case 'plaque': return un(20, 'Quelqu’un marche sur la plaque');
      case 'fil': return un(20, 'Quelqu’un passe dans la ficelle');
      case 'rail_detect': return this.wagons.length ? undefined : un(20, 'Un wagonnet passe');
      case 'repeteur': if (this.fige) return; b.delai = (b.delai ?? 1) % 4 + 1; return `Répéteur réglé sur ${b.delai} (${(b.delai / 10).toLocaleString('fr')} s)`;
      case 'comparateur': b.moins = !b.moins; return b.moins ? 'Mode soustraction' : 'Mode comparaison';
      case 'observateur': this.pulse(b); return 'L’observateur voit un changement';
      case 'capteur': b.nuit = !b.nuit; b.p = b.nuit === !!b.inv ? 15 : 0; return b.nuit ? 'Il fait nuit' : 'Il fait jour';
      case 'cible': b.p = 15; this.dans(20, () => { b.p = 0; this.change = true; }); return 'Une flèche en plein centre : signal 15';
      case 'sculk': b.p = 12; this.met(b, 'on', true); this.dans(30, () => { b.p = 0; this.met(b, 'on', false); }); return 'Une vibration est entendue';
      case 'four': case 'coffre': case 'entonnoir': case 'tonneau': if (b.cycle) { const i = b.cycle.findIndex(c => c[0] === b.sig); [b.sig, b.dit] = b.cycle[(i + 1) % b.cycle.length]; return `${b.dit} : signal ${b.sig}`; }
    }
  }
}
Simu.bedrock = true;
export { Simu };
