/* Courant Clair — moteur : outils SVG, particules sur chemin, solveur de circuit */
(function () {
  'use strict';
  const NS = 'http://www.w3.org/2000/svg';

  /* Crée un élément SVG. */
  function el(tag, attrs, parent) {
    const e = document.createElementNS(NS, tag);
    if (attrs) for (const k in attrs) {
      if (k === 'text') e.textContent = attrs[k];
      else if (attrs[k] !== undefined && attrs[k] !== null) e.setAttribute(k, attrs[k]);
    }
    if (parent) parent.appendChild(e);
    return e;
  }
  /* Crée un élément HTML. */
  function h(tag, attrs, ...kids) {
    const e = document.createElement(tag);
    if (attrs) for (const k in attrs) {
      const v = attrs[k];
      if (v === undefined || v === null || v === false) continue;
      if (k === 'class') e.className = v;
      else if (k === 'html') e.innerHTML = v;
      else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
      else e.setAttribute(k, v === true ? '' : v);
    }
    for (const kid of kids.flat()) if (kid !== null && kid !== undefined && kid !== false)
      e.appendChild(typeof kid === 'string' || typeof kid === 'number' ? document.createTextNode(String(kid)) : kid);
    return e;
  }
  function pts(list) { return list.map(p => p.join(',')).join(' '); }
  function pathD(list) { return 'M' + list.map(p => p[0] + ' ' + p[1]).join(' L'); }

  /* ---------- Moteur de particules ----------
     Des points (électrons ou gouttes) suivent un chemin SVG.
     speed en px/s ; négatif = sens inverse ; 0 = arrêt. ac = oscillation. */
  const flows = new Set();
  const anims = new Set();
  /* Temps de simulation : pause et ralenti communs à toutes les animations. */
  const time = { scale: 1, paused: false, t: 0 };
  let raf = 0, last = 0;
  function sample(path) {
    const L = path.getTotalLength();
    const step = 2, table = [];
    for (let s = 0; s <= L; s += step) { const p = path.getPointAtLength(s); table.push(p.x, p.y); }
    return { L, step, table };
  }
  class Flow {
    constructor(svg, d, opt) {
      opt = opt || {};
      this.kind = opt.kind || 'electron';
      this.spacing = opt.spacing || (this.kind === 'drop' ? 22 : 18);
      this.speed = opt.speed || 0;
      this.ac = !!opt.ac;
      this.svg = svg;
      this.g = el('g', { 'pointer-events': 'none' }, opt.layer || svg);
      const p = typeof d === 'string' ? el('path', { d, fill: 'none', stroke: 'none' }, this.g) : d;
      this.s = sample(p);
      const n = Math.max(1, Math.floor(this.s.L / this.spacing));
      this.dots = [];
      for (let i = 0; i < n; i++) {
        const c = this.kind === 'drop'
          ? el('ellipse', { rx: opt.r || 3.6, ry: (opt.r || 3.6) * 0.8, class: opt.cls || 'drop' }, this.g)
          : el('circle', { r: opt.r || 2.8, class: opt.cls || 'electron' }, this.g);
        if (opt.color) c.style.fill = opt.color;
        this.dots.push(c);
      }
      this.phase = Math.random() * this.spacing;
      this.visible = true;
      this.draw(0);
      flows.add(this); start();
    }
    setSpeed(v) { this.speed = v; }
    setVisible(b) { this.visible = b; this.g.style.display = b ? '' : 'none'; }
    setColor(c) { this.dots.forEach(d => d.style.fill = c); }
    draw(t) {
      const { L, step, table } = this.s, n = this.dots.length, sp = L / n;
      for (let i = 0; i < n; i++) {
        let s = (i * sp + this.phase) % L; if (s < 0) s += L;
        const k = Math.min(table.length / 2 - 1, Math.round(s / step)) * 2;
        this.dots[i].setAttribute(this.kind === 'drop' ? 'cx' : 'cx', table[k]);
        this.dots[i].setAttribute('cy', table[k + 1]);
      }
    }
    tick(dt, t) {
      if (!this.visible) return;
      const v = this.ac ? this.speed * Math.sin(t * 2 * Math.PI * 0.6) : this.speed;
      if (v === 0 && this._drawn) return;
      this.phase += v * dt; this._drawn = true;
      this.draw(t);
    }
    remove() { flows.delete(this); this.g.remove(); }
  }
  function loop(ts) {
    const raw = last ? Math.min(0.05, (ts - last) / 1000) : 0; last = ts;
    const dt = time.paused ? 0 : raw * time.scale;
    time.t += dt;
    const t = time.t;
    for (const f of flows) {
      if (!f.svg.isConnected) { flows.delete(f); continue; }
      f.tick(dt, t);
    }
    for (const fn of anims) fn(dt, t);
    raf = (flows.size || anims.size) ? requestAnimationFrame(loop) : 0;
    if (!raf) last = 0;
  }
  function start() { if (!raf && !document.hidden) raf = requestAnimationFrame(loop); }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { cancelAnimationFrame(raf); raf = 0; last = 0; } else start();
  });
  /* Minuteries liées à la scène affichée (nettoyées au changement d'écran). */
  const timers = new Set();
  function later(fn, ms) { const id = setTimeout(() => { timers.delete(id); fn(); }, ms); timers.add(id); return id; }
  function every(fn, ms) { const id = setInterval(fn, ms); timers.add(-id); return id; }
  function clearAll() { for (const id of timers) id < 0 ? clearInterval(-id) : clearTimeout(id); timers.clear(); for (const f of flows) f.remove(); anims.clear(); time.paused = false; }
  /* Fonction appelée à chaque image avec (dt, t) en temps de simulation. */
  function anim(fn) { anims.add(fn); start(); return () => anims.delete(fn); }

  /* ---------- Solveur de circuit (analyse nodale) ----------
     elems : {a, b, R} résistances ; {a, b, V, r} sources (V de a vers b, a = moins).
     Renvoie tensions des nœuds et courant de chaque élément (de a vers b à l'intérieur). */
  function solve(nodeNames, elems, ground) {
    const idx = {}; let n = 0;
    nodeNames.forEach(k => { if (k !== ground) idx[k] = n++; });
    const G = Array.from({ length: n }, () => new Float64Array(n + 1));
    const add = (a, b, g) => {
      const i = a === ground ? -1 : idx[a], j = b === ground ? -1 : idx[b];
      if (i >= 0) G[i][i] += g; if (j >= 0) G[j][j] += g;
      if (i >= 0 && j >= 0) { G[i][j] -= g; G[j][i] -= g; }
    };
    const inj = (a, cur) => { const i = a === ground ? -1 : idx[a]; if (i >= 0) G[i][n] += cur; };
    for (let i = 0; i < n; i++) G[i][i] += 1e-9;
    for (const e of elems) {
      if (e.V !== undefined) { const r = e.r || 0.05; add(e.a, e.b, 1 / r); inj(e.b, e.V / r); inj(e.a, -e.V / r); }
      else add(e.a, e.b, 1 / Math.max(e.R, 1e-6));
    }
    for (let c = 0; c < n; c++) {
      let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(G[r][c]) > Math.abs(G[p][c])) p = r;
      [G[c], G[p]] = [G[p], G[c]];
      const d = G[c][c] || 1e-12;
      for (let r = 0; r < n; r++) if (r !== c) {
        const f = G[r][c] / d; if (!f) continue;
        for (let k = c; k <= n; k++) G[r][k] -= f * G[c][k];
      }
    }
    const v = {}; v[ground] = 0;
    nodeNames.forEach(k => { if (k !== ground) v[k] = G[idx[k]][n] / (G[idx[k]][idx[k]] || 1e-12); });
    const cur = elems.map(e => e.V !== undefined ? (e.V - (v[e.b] - v[e.a])) / (e.r || 0.05) : (v[e.a] - v[e.b]) / Math.max(e.R, 1e-6));
    return { v, i: cur };
  }

  /* Formatage français des nombres. */
  function fmt(x, d) {
    if (!isFinite(x)) return '∞';
    if (d === undefined) d = Math.abs(x) >= 100 ? 0 : Math.abs(x) >= 10 ? 1 : 2;
    return x.toFixed(d).replace('.', ',').replace(/,0+$/, '').replace(/(,\d*?)0+$/, '$1');
  }
  function clamp(x, a, b) { return Math.max(a, Math.min(b, x)); }
  function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

  window.CC = window.CC || {};
  Object.assign(window.CC, { el, h, pts, pathD, Flow, solve, fmt, clamp, shuffle, later, every, clearAll, anim, time, scenes: {} });
})();
