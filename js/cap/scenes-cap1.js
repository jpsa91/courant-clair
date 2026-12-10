/* Formation CAP — animations : charges, conducteurs, sens du courant, effet Joule, rendement,
   loi d'Ohm, montages série/parallèle/mixte, chute de tension, lecture de courbes. */
(function () {
  'use strict';
  const { el, fmt, clamp, Flow } = CC;
  const S_ = CC.scenes;

  /* --- Atomes, électrons libres, conducteurs et isolants --- */
  S_.atom = function (root, cfg, api) {
    const S = CC.stage(root, Object.assign({ vb: '0 0 360 200' }, cfg), api);
    const st = { mat: cfg.mat || 'cuivre', V: cfg.V || 0 };
    const g = el('g', null, S.layers.mid);
    const ions = [], es = [];
    el('rect', { x: 20, y: 30, width: 320, height: 120, rx: 14, class: 'sv-fill' }, S.layers.back);
    const lm = S.text(30, 22, '', 'small', null, 'start'), lp = S.text(330, 22, '', 'small', null, 'end');
    for (let r = 0; r < 3; r++) for (let c = 0; c < 7; c++) {
      const x = 50 + c * 44, y = 60 + r * 36;
      const a = el('g', { transform: `translate(${x},${y})` }, g);
      el('circle', { r: 9, fill: '#e39a5c', stroke: 'var(--scene-trait)', 'stroke-width': 1.5 }, a);
      el('text', { y: 4, 'text-anchor': 'middle', class: 'sv-text small', text: '+' }, a);
      ions.push({ x, y, a });
    }
    for (let i = 0; i < 21; i++) {
      const c = el('circle', { r: 3.4, class: 'electron' }, g);
      es.push({ c, x: 40 + Math.random() * 280, y: 40 + Math.random() * 100, vx: (Math.random() - .5) * 60, vy: (Math.random() - .5) * 60, home: ions[i], ph: Math.random() * 6 });
    }
    const label = S.text(180, 185, '', 'big');
    function draw() {
      const cu = st.mat === 'cuivre';
      ions.forEach(o => o.a.querySelector('circle').setAttribute('fill', cu ? '#e39a5c' : '#bfc7d1'));
      lm.textContent = st.V > 0 ? '– (borne moins)' : ''; lp.textContent = st.V > 0 ? '(borne plus) +' : '';
      label.textContent = cu ? (st.V > 0 ? 'Conducteur : les électrons libres avancent → courant' : 'Conducteur : électrons libres, mais pas de poussée') : 'Isolant : électrons attachés, aucun courant';
      S.chips([{ text: cu ? 'Cuivre : électrons libres' : 'Plastique : électrons liés' }, { text: `Tension : ${fmt(st.V)} V` }, { text: cu && st.V > 0 ? 'Courant : OUI' : 'Courant : NON', cls: cu && st.V > 0 ? 'ok' : '' }]);
      S.changed();
    }
    CC.anim((dt, t) => {
      const cu = st.mat === 'cuivre';
      es.forEach(e => {
        if (cu) {
          e.x += (e.vx + st.V * 9) * dt; e.y += e.vy * dt;
          if (e.y < 38 || e.y > 142) e.vy = -e.vy;
          if (e.x > 332) e.x = 30; if (e.x < 28) e.x = 330;
          if (Math.random() < 0.02) { e.vx = (Math.random() - .5) * 70; e.vy = (Math.random() - .5) * 70; }
        } else {
          e.ph += dt * 3; const r = 15 + Math.min(4, st.V / 3);
          e.x = e.home.x + Math.cos(e.ph) * r + st.V * 0.4; e.y = e.home.y + Math.sin(e.ph) * r;
        }
        e.c.setAttribute('cx', e.x.toFixed(1)); e.c.setAttribute('cy', e.y.toFixed(1));
      });
    });
    S.seg({ id: 'mat', label: 'Matériau', options: [{ v: 'cuivre', label: 'Cuivre' }, { v: 'plastique', label: 'Plastique (PVC)' }], value: st.mat }, v => { st.mat = v; draw(); });
    S.slider({ id: 'V', label: 'Tension appliquée', min: 0, max: 12, step: 1, value: st.V, unit: 'V' }, v => { st.V = v; draw(); });
    draw();
    return { state: () => ({ mat: st.mat, V: st.V, current: st.mat === 'cuivre' && st.V > 0 }) };
  };

  /* --- Sens conventionnel et sens des électrons --- */
  S_.sens = function (root, cfg, api) {
    const S = CC.stage(root, cfg, api);
    const st = { closed: false, show: 'both' };
    const loop = 'M70 170 L70 50 L290 50 L290 170 Z';
    el('path', { d: 'M70 120 L70 50 L290 50 L290 170 L70 170 L70 140', class: 'sv-wire' }, S.layers.back);
    // pile (gauche) : + en haut
    el('line', { x1: 55, y1: 120, x2: 85, y2: 120, class: 'sv-stroke', 'stroke-width': 3 }, S.layers.parts);
    el('line', { x1: 62, y1: 140, x2: 78, y2: 140, class: 'sv-stroke', 'stroke-width': 6 }, S.layers.parts);
    S.text(98, 118, '+', 'big', S.layers.parts); S.text(98, 146, '–', 'big', S.layers.parts);
    const lamp = el('g', { transform: 'translate(290,110)' }, S.layers.parts);
    const glow = el('circle', { r: 32, fill: 'url(#glow)', opacity: 0 }, lamp);
    el('circle', { r: 13, class: 'sv-fill' }, lamp); el('path', { d: 'M-9 -9 L9 9 M-9 9 L9 -9', class: 'sv-stroke' }, lamp);
    const sw = el('g', null, S.layers.parts);
    el('rect', { x: 150, y: 30, width: 60, height: 40, class: 'hit' }, sw);
    const lever = el('line', { x1: 160, y1: 50, x2: 198, y2: 34, class: 'sv-stroke', 'stroke-width': 4 }, sw);
    el('circle', { cx: 160, cy: 50, r: 3.5, fill: 'var(--scene-trait)' }, sw); el('circle', { cx: 200, cy: 50, r: 3.5, fill: 'var(--scene-trait)' }, sw);
    S.tap(sw, 'S', () => { st.closed = !st.closed; draw(); });
    el('rect', { x: 150, y: 44, width: 60, height: 12, fill: 'var(--scene)' }, S.layers.back);
    const fe = new Flow(S.svg, loop, { layer: S.layers.mid });           // électrons
    const arrows = el('g', null, S.layers.top); const ap = el('path', { d: loop, fill: 'none' }, arrows); const L = ap.getTotalLength();
    const tri = []; for (let i = 0; i < 6; i++) tri.push(el('path', { d: 'M-7 -6 L7 0 L-7 6 Z', fill: 'var(--jaune-fonce)', stroke: 'var(--noir)', 'stroke-width': 1 }, arrows));
    let ph = 0;
    CC.anim(dt => {
      if (!st.closed) return;
      ph = (ph - 40 * dt + L) % L; // courant conventionnel : du + vers le – à l'extérieur (sens inverse du tracé)
      tri.forEach((tr, i) => { const s = (ph + i * L / 6) % L, p = ap.getPointAtLength(s), q = ap.getPointAtLength((s - 2 + L) % L); const a = Math.atan2(q.y - p.y, q.x - p.x) * 180 / Math.PI; tr.setAttribute('transform', `translate(${p.x},${p.y}) rotate(${a})`); });
    });
    function draw() {
      lever.setAttribute('y2', st.closed ? 50 : 34); lever.setAttribute('x2', st.closed ? 200 : 198);
      glow.setAttribute('opacity', st.closed ? 1 : 0);
      fe.setSpeed(st.closed ? 45 : 0); // électrons : du – vers le + à l'extérieur (sens du tracé)
      fe.setVisible(st.show !== 'conv'); arrows.style.display = st.show !== 'elec' && st.closed ? '' : 'none';
      S.chips([{ text: st.closed ? 'Circuit fermé' : 'Circuit ouvert', cls: st.closed ? 'ok' : '' }, { text: '● électrons : du – vers le +' }, { text: '▶ courant conventionnel : du + vers le –' }]);
      S.changed();
    }
    S.seg({ id: 'show', label: 'Afficher', options: [{ v: 'elec', label: 'Électrons' }, { v: 'conv', label: 'Sens conventionnel' }, { v: 'both', label: 'Les deux' }], value: st.show }, v => { st.show = v; draw(); });
    draw();
    return { state: () => ({ closed: st.closed, show: st.show }) };
  };

  /* --- Effet Joule : échauffement d'un conducteur et d'un mauvais contact (modèle simplifié) --- */
  S_.joule = function (root, cfg, api) {
    const S = CC.stage(root, Object.assign({ vb: '0 0 360 190' }, cfg), api);
    const st = { I: cfg.I || 10, S: cfg.S || 1.5, loose: false };
    const wire = el('path', { d: 'M30 90 L330 90', fill: 'none', 'stroke-linecap': 'round' }, S.layers.back);
    const core = el('path', { d: 'M30 90 L330 90', fill: 'none', stroke: '#c8743a', 'stroke-linecap': 'round' }, S.layers.back);
    const contact = el('g', { transform: 'translate(180,90)' }, S.layers.parts);
    el('rect', { x: -18, y: -20, width: 36, height: 40, rx: 5, class: 'sv-fill' }, contact);
    const spot = el('circle', { r: 9, fill: '#c8743a' }, contact);
    const waves = el('g', null, S.layers.top);
    const fl = new Flow(S.svg, 'M30 90 L330 90', { layer: S.layers.mid });
    S.text(180, 150, 'Borne de raccordement', 'small', S.layers.top);
    const info = S.text(180, 175, '', 'big');
    let T = 20, Tc = 20;
    function heatColor(t) { const k = clamp((t - 20) / 280, 0, 1); return `rgb(${200 + 55 * k | 0},${116 - 80 * k | 0},${58 - 50 * k | 0})`; }
    function compute() {
      const Rm = 0.0225 / st.S; const Pw = st.I * st.I * Rm; T = 20 + Pw * 8;
      const Rc = st.loose ? 0.2 : 0.002; const Pc = st.I * st.I * Rc; Tc = 20 + Pc * 6;
      return { Pw, Pc };
    }
    function draw() {
      const { Pw, Pc } = compute();
      const w = 6 + st.S * 2;
      wire.setAttribute('stroke', 'var(--scene-trait)'); wire.setAttribute('stroke-width', w + 8);
      core.setAttribute('stroke-width', w); core.setAttribute('stroke', heatColor(T));
      spot.setAttribute('fill', heatColor(Tc)); spot.setAttribute('r', st.loose ? 11 : 8);
      fl.setSpeed(-clamp(st.I * 6, 0, 260));
      waves.innerHTML = '';
      const nW = Tc > 150 ? 3 : Tc > 70 ? 2 : 0;
      for (let i = 0; i < nW; i++) el('path', { d: `M${170 + i * 10} ${58} q5 -8 0 -16 q-5 -8 0 -16`, class: 'sv-stroke', stroke: '#e5372c' }, waves);
      const over = T > 70, fire = Tc > 150;
      info.textContent = fire ? '🔥 Contact desserré : point chaud, risque d’incendie' : over ? '⚠️ Câble trop chaud pour sa section' : 'Échauffement normal';
      S.chips([{ text: `P câble = R·I² ≈ ${fmt(Pw, 1)} W/m` }, { text: `T câble ≈ ${fmt(T, 0)} °C`, cls: over ? 'ko' : '' }, { text: `T borne ≈ ${Tc > 300 ? '> 300' : fmt(Tc, 0)} °C`, cls: fire ? 'ko' : '' }]);
      S.changed();
    }
    S.slider({ id: 'I', label: 'Courant', min: 0, max: 40, step: 1, value: st.I, unit: 'A' }, v => { st.I = v; draw(); });
    S.seg({ id: 'S', label: 'Section du câble', options: [{ v: 1.5, label: '1,5 mm²' }, { v: 2.5, label: '2,5 mm²' }, { v: 6, label: '6 mm²' }], value: st.S }, v => { st.S = v; draw(); });
    S.seg({ id: 'loose', label: 'Serrage de la borne', options: [{ v: 0, label: 'Bien serrée' }, { v: 1, label: 'Desserrée' }], value: 0 }, v => { st.loose = !!v; draw(); });
    draw();
    return { state: () => { const r = compute(); return { I: st.I, S: st.S, loose: st.loose, T, Tc, Pw: r.Pw, Pc: r.Pc, over: T > 70, fire: Tc > 150 }; } };
  };

  /* --- Rendement : puissance absorbée, utile, pertes (ordres de grandeur) --- */
  S_.rendement = function (root, cfg, api) {
    const S = CC.stage(root, Object.assign({ vb: '0 0 360 200' }, cfg), api);
    const APPS = { moteur: { n: 'Moteur électrique', eta: 0.85, u: 'mécanique' }, led: { n: 'Lampe LED', eta: 0.35, u: 'lumière' }, inca: { n: 'Lampe à incandescence', eta: 0.05, u: 'lumière' }, radiateur: { n: 'Radiateur électrique', eta: 1, u: 'chaleur' }, transfo: { n: 'Transformateur', eta: 0.95, u: 'électrique' } };
    const st = { app: cfg.app || 'moteur', Pa: 1000 };
    const g = el('g', null, S.layers.parts);
    function draw() {
      const A = APPS[st.app], Pu = st.Pa * A.eta, Pp = st.Pa - Pu;
      const H = 120, hu = H * A.eta, hp = H - hu;
      g.innerHTML = '';
      el('rect', { x: 20, y: 30, width: 70, height: H, fill: '#ffc400', stroke: 'var(--scene-trait)' }, g);
      el('path', { d: `M90 30 L200 ${30} L200 ${30 + hu} L90 ${30 + hu}Z`, fill: '#1fa55a', opacity: .8 }, g);
      if (hp > 0.5) el('path', { d: `M90 ${30 + hu} L200 ${30 + hu + 20} L200 ${30 + H + 20} L90 ${30 + H}Z`, fill: '#e5372c', opacity: .75 }, g);
      el('rect', { x: 200, y: 30, width: 130, height: Math.max(hu, 1), fill: '#1fa55a' }, g);
      if (hp > 0.5) el('rect', { x: 200, y: 50 + hu, width: 130, height: hp, fill: '#e5372c' }, g);
      S.text(55, 24, 'Absorbée', 'small', g); S.text(55, 95, fmt(st.Pa, 0) + ' W', 'big', g);
      S.text(265, 24, 'Utile (' + A.u + ')', 'small', g); if (hu > 14) S.text(265, 34 + hu / 2, fmt(Pu, 0) + ' W', 'big', g);
      if (hp > 14) S.text(265, 54 + hu + hp / 2, 'Pertes ' + fmt(Pp, 0) + ' W', 'big', g);
      S.chips([{ text: A.n }, { text: `η = Pu ÷ Pa = ${fmt(A.eta * 100, 0)} %` }]);
      S.changed();
    }
    S.seg({ id: 'app', label: 'Appareil', options: Object.keys(APPS).map(k => ({ v: k, label: APPS[k].n })), value: st.app }, v => { st.app = v; draw(); });
    S.slider({ id: 'Pa', label: 'Puissance absorbée', min: 100, max: 3000, step: 100, value: st.Pa, unit: 'W' }, v => { st.Pa = v; draw(); });
    draw();
    return { state: () => ({ app: st.app, Pa: st.Pa, eta: APPS[st.app].eta, Pu: st.Pa * APPS[st.app].eta }) };
  };

  /* --- Laboratoire de la loi d'Ohm : curseurs, calcul détaillé, graphe U-I --- */
  S_.ohmlab = function (root, cfg, api) {
    const S = CC.stage(root, Object.assign({ vb: '0 0 360 230' }, cfg), api);
    const st = { U: cfg.U || 12, R: cfg.R || 6, hide: cfg.hide || null };
    // circuit à gauche
    el('path', { d: 'M30 60 L150 60 L150 190 L30 190 Z', class: 'sv-wire' }, S.layers.back);
    el('rect', { x: 15, y: 100, width: 30, height: 50, fill: 'var(--scene)' }, S.layers.back);
    el('line', { x1: 18, y1: 115, x2: 42, y2: 115, class: 'sv-stroke', 'stroke-width': 3 }, S.layers.parts);
    el('line', { x1: 23, y1: 130, x2: 37, y2: 130, class: 'sv-stroke', 'stroke-width': 6 }, S.layers.parts);
    el('rect', { x: 136, y: 100, width: 28, height: 50, rx: 3, class: 'sv-fill' }, S.layers.parts);
    S.text(150, 129, 'R', '', S.layers.parts);
    el('circle', { cx: 90, cy: 60, r: 13, class: 'sv-fill' }, S.layers.parts); S.text(90, 65, 'A', '', S.layers.parts);
    const fl = new Flow(S.svg, 'M30 190 L30 60 L150 60 L150 190 Z', { layer: S.layers.mid });
    // graphe à droite
    const gx = 190, gy = 190, gw = 150, gh = 140;
    el('path', { d: `M${gx} ${gy - gh} L${gx} ${gy} L${gx + gw} ${gy}`, class: 'sv-stroke' }, S.layers.back);
    S.text(gx + gw, gy + 14, 'U (V)', 'small', S.layers.back, 'end'); S.text(gx - 4, gy - gh - 4, 'I (A)', 'small', S.layers.back, 'start');
    const line = el('line', { class: 'sv-stroke', stroke: '#2e9bff', 'stroke-width': 3 }, S.layers.parts);
    const dot = el('circle', { r: 6, fill: 'var(--jaune)', stroke: 'var(--noir)', 'stroke-width': 2 }, S.layers.top);
    const calc = S.text(180, 222, '', 'small');
    function draw() {
      const I = st.U / st.R, P = st.U * I;
      const Imax = 24 / 1; const sx = gw / 24, sy = gh / 6;
      const Iend = Math.min(6, 24 / st.R);
      line.setAttribute('x1', gx); line.setAttribute('y1', gy); line.setAttribute('x2', gx + Iend * st.R * sx); line.setAttribute('y2', gy - Iend * sy);
      dot.setAttribute('cx', gx + st.U * sx); dot.setAttribute('cy', gy - Math.min(I, 6.3) * sy);
      fl.setSpeed(-clamp(I * 40, 0, 240));
      const show = q => st.hide === q ? '?' : null;
      calc.textContent = st.hide ? 'À toi de calculer la valeur cachée !' : `I = U ÷ R = ${fmt(st.U)} ÷ ${fmt(st.R)} = ${fmt(I)} A   ·   P = U × I = ${fmt(P)} W`;
      S.chips([{ text: `U = ${show('U') || fmt(st.U)} V` }, { text: `R = ${show('R') || fmt(st.R)} Ω` }, { text: `I = ${show('I') || fmt(I)} A`, cls: 'ok' }, { text: `P = ${show('P') || fmt(P)} W` }]);
      S.changed();
    }
    S.slider({ id: 'U', label: 'Tension U', min: 0, max: 24, step: 0.5, value: st.U, unit: 'V' }, v => { st.U = v; draw(); });
    S.slider({ id: 'R', label: 'Résistance R', min: 1, max: 48, step: 1, value: st.R, unit: 'Ω' }, v => { st.R = v; draw(); });
    draw();
    return { state: () => ({ U: st.U, R: st.R, I: st.U / st.R, P: st.U * st.U / st.R }) };
  };

  /* --- Montages série, parallèle, mixte : courants et tensions de chaque résistance --- */
  S_.resnet = function (root, cfg, api) {
    const S = CC.stage(root, Object.assign({ vb: '0 0 360 230' }, cfg), api);
    const st = { mode: cfg.mode || 'serie', U: cfg.U || 12, R: [cfg.R1 || 10, cfg.R2 || 20, cfg.R3 || 30], out: [false, false, false], n: cfg.n || 3 };
    let flows = [], g = null, res = {};
    function solveNet() {
      const R = st.R.map((r, i) => st.out[i] || i >= st.n ? Infinity : r);
      const par = (a, b) => (a === Infinity ? b : b === Infinity ? a : a * b / (a + b));
      let Req, I = [], U = [];
      if (st.mode === 'serie') { Req = R.slice(0, st.n).reduce((a, b) => a + b, 0); const It = Req === Infinity ? 0 : st.U / Req; I = [It, It, It]; U = R.map(r => r === Infinity ? st.U : r * It); }
      else if (st.mode === 'parallele') { Req = R.slice(0, st.n).reduce((a, b) => par(a, b), Infinity); I = R.map(r => r === Infinity ? 0 : st.U / r); U = [st.U, st.U, st.U]; }
      else { const R23 = par(R[1], R[2]); Req = R[0] + R23; const It = Req === Infinity ? 0 : st.U / Req; const U23 = R23 === Infinity ? 0 : It * R23; I = [It, R[1] === Infinity ? 0 : U23 / R[1], R[2] === Infinity ? 0 : U23 / R[2]]; U = [R[0] === Infinity ? 0 : It * R[0], U23, U23]; }
      const It = Req === Infinity ? 0 : st.U / Req;
      return { Req, It, I, U };
    }
    function build() {
      flows.forEach(f => f.remove()); flows = [];
      if (g) g.remove(); g = el('g', null, S.layers.parts);
      const B = el('g', null, g);
      const paths = [];
      const resBox = (x, y, i, vert) => {
        const r = el('g', { transform: `translate(${x},${y})` }, B);
        el('rect', vert ? { x: -11, y: -22, width: 22, height: 44, fill: 'var(--scene)' } : { x: -24, y: -11, width: 48, height: 22, fill: 'var(--scene)' }, r);
        const box = el('rect', vert ? { x: -9, y: -20, width: 18, height: 40, rx: 3, class: 'sv-fill' } : { x: -20, y: -9, width: 40, height: 18, rx: 3, class: 'sv-fill' }, r);
        const right = vert && x > 300; el('text', { x: vert ? (right ? -16 : 18) : 0, y: vert ? 4 : -14, class: 'sv-text small', 'text-anchor': vert ? (right ? 'end' : 'start') : 'middle', text: 'R' + (i + 1) }, r);
        el('rect', { x: -26, y: -26, width: 52, height: 52, class: 'hit' }, r);
        S.tap(r, 'R' + (i + 1), () => { st.out[i] = !st.out[i]; draw(); });
        res[i] = { r, box };
      };
      const wire = d => { const p = el('path', { d, class: 'sv-wire' }); g.insertBefore(p, g.firstChild); return d; };
      // pile à gauche
      el('line', { x1: 15, y1: 112, x2: 45, y2: 112, class: 'sv-stroke', 'stroke-width': 3 }, B);
      el('line', { x1: 22, y1: 126, x2: 38, y2: 126, class: 'sv-stroke', 'stroke-width': 6 }, B);
      S.text(54, 108, '+', 'small', B);
      if (st.mode === 'serie') {
        wire('M30 112 L30 40 L330 40 L330 190 L30 190 L30 126');
        paths.push(['main', 'M30 126 L30 190 L330 190 L330 40 L30 40 L30 112']);
        [[110, 40], [250, 40], [330, 115]].slice(0, st.n).forEach(([x, y], i) => resBox(x, y, i, x === 330));
      } else if (st.mode === 'parallele') {
        wire('M30 112 L30 40 L300 40 M30 126 L30 190 L300 190');
        const xs = [120, 210, 300].slice(0, st.n);
        xs.forEach((x, i) => { wire(`M${x} 40 L${x} 190`); paths.push(['b' + i, `M${x} 190 L${x} 40`]); resBox(x, 115, i, true); });
        paths.push(['main', 'M30 126 L30 190 L120 190 M120 40 L30 40 L30 112']);
      } else {
        wire('M30 112 L30 40 L200 40 M200 40 L200 70 L320 70 L320 160 L200 160 L200 190 L30 190 L30 126 M200 70 L200 160');
        resBox(115, 40, 0, false); resBox(200, 115, 1, true); resBox(320, 115, 2, true);
        paths.push(['main', 'M30 126 L30 190 L200 190 L200 160 M200 70 L200 40 L30 40 L30 112']);
        paths.push(['b1', 'M200 160 L200 70']); paths.push(['b2', 'M200 160 L320 160 L320 70 L200 70']);
      }
      paths.forEach(([k, d]) => { const f = new Flow(S.svg, d, { layer: S.layers.mid }); f.key = k; flows.push(f); });
      draw();
    }
    function draw() {
      const r = solveNet();
      flows.forEach(f => {
        let I = r.It;
        if (f.key === 'b0') I = r.I[0]; if (f.key === 'b1') I = r.I[1]; if (f.key === 'b2') I = r.I[2];
        f.setSpeed(-clamp(I * 120, I > 1e-6 ? 12 : 0, 240));
      });
      Object.keys(res).forEach(i => { res[i].r.style.opacity = st.out[i] ? 0.3 : 1; });
      const ch = [{ text: `Réq = ${r.Req === Infinity ? '∞' : fmt(r.Req)} Ω` }, { text: `I = ${fmt(r.It, 3)} A`, cls: 'ok' }];
      for (let i = 0; i < st.n; i++) ch.push({ text: `R${i + 1} : ${st.out[i] ? 'retirée' : fmt(r.U[i] || 0) + ' V · ' + fmt(r.I[i], 3) + ' A'}` });
      S.chips(ch);
      S.say(st.mode === 'serie' ? 'Série : un seul chemin, même courant partout ; les tensions s’additionnent. Touche une résistance pour la retirer.' : st.mode === 'parallele' ? 'Parallèle : même tension pour toutes ; les courants s’additionnent au nœud (loi des nœuds). Touche une résistance pour la retirer.' : 'Mixte : R1 en série avec (R2 // R3). Touche une résistance pour la retirer.');
      S.changed();
    }
    if (!cfg.lockMode) S.seg({ id: 'mode', label: 'Montage', options: [{ v: 'serie', label: 'Série' }, { v: 'parallele', label: 'Parallèle' }, { v: 'mixte', label: 'Mixte' }], value: st.mode }, v => { st.mode = v; st.out = [false, false, false]; build(); });
    S.slider({ id: 'U', label: 'Tension de la source', min: 0, max: 24, step: 1, value: st.U, unit: 'V' }, v => { st.U = v; draw(); });
    [0, 1, 2].slice(0, st.n).forEach(i => S.slider({ id: 'R' + (i + 1) + 'v', label: 'R' + (i + 1), min: 5, max: 100, step: 5, value: st.R[i], unit: 'Ω' }, v => { st.R[i] = v; draw(); }));
    build();
    return { state: () => { const r = solveNet(); return { mode: st.mode, U: st.U, R: st.R.slice(), out: st.out.slice(), Req: r.Req, It: r.It, I: r.I.slice(), Ur: r.U.slice() }; } };
  };

  /* --- Chute de tension dans un câble --- */
  S_.chute = function (root, cfg, api) {
    const S = CC.stage(root, Object.assign({ vb: '0 0 360 180' }, cfg), api);
    const st = { L: cfg.L || 30, S: cfg.S || 1.5, I: cfg.I || 16, use: cfg.use || 'autre', mat: 'cuivre' };
    const RHO = { cuivre: 0.0225, alu: 0.036 };
    el('rect', { x: 10, y: 50, width: 44, height: 70, rx: 6, class: 'sv-fill' }, S.layers.parts); S.text(32, 40, 'Tableau', 'small', S.layers.parts);
    const grad = el('linearGradient', { id: 'vgrad' }, S.svg.querySelector('defs'));
    const s1 = el('stop', { offset: '0%', 'stop-color': '#1fa55a' }, grad), s2 = el('stop', { offset: '100%', 'stop-color': '#1fa55a' }, grad);
    const cab = el('path', { d: 'M54 85 L300 85', stroke: 'url(#vgrad)', 'stroke-linecap': 'round', fill: 'none' }, S.layers.back);
    const fl = new Flow(S.svg, 'M54 85 L300 85', { layer: S.layers.mid });
    const load = el('g', { transform: 'translate(320,85)' }, S.layers.parts); el('rect', { x: -18, y: -24, width: 36, height: 48, rx: 5, class: 'sv-fill' }, load);
    S.text(320, 40, 'Récepteur', 'small', S.layers.parts);
    const lenT = S.text(177, 70, '', 'small');
    const verdict = S.text(180, 150, '', 'big');
    function calc() { const R = 2 * RHO[st.mat] * st.L / st.S, dU = R * st.I, pct = dU / 230 * 100, lim = st.use === 'eclairage' ? 3 : 5; return { R, dU, pct, lim, ok: pct <= lim }; }
    function draw() {
      const c = calc();
      cab.setAttribute('stroke-width', 4 + st.S * 1.6);
      s2.setAttribute('stop-color', c.pct > c.lim ? '#e5372c' : c.pct > c.lim * 0.7 ? '#ffc400' : '#1fa55a');
      fl.setSpeed(-clamp(st.I * 6, 0, 220));
      lenT.textContent = `${st.L} m de câble ${st.mat === 'cuivre' ? 'cuivre' : 'aluminium'} ${fmt(st.S)} mm² (aller + retour = ${2 * st.L} m)`;
      verdict.textContent = c.ok ? `✅ ${fmt(c.pct)} % ≤ ${c.lim} % : conforme` : `❌ ${fmt(c.pct)} % > ${c.lim} % : section trop faible ou câble trop long`;
      S.chips([{ text: `R ligne = ${fmt(c.R, 3)} Ω` }, { text: `ΔU = ${fmt(c.dU)} V` }, { text: `U récepteur = ${fmt(230 - c.dU, 1)} V`, cls: c.ok ? 'ok' : 'ko' }]);
      S.changed();
    }
    S.slider({ id: 'L', label: 'Longueur du câble (aller)', min: 5, max: 120, step: 5, value: st.L, unit: 'm' }, v => { st.L = v; draw(); });
    S.seg({ id: 'S', label: 'Section', options: [1.5, 2.5, 4, 6, 10].map(v => ({ v, label: fmt(v) + ' mm²' })), value: st.S }, v => { st.S = v; draw(); });
    S.slider({ id: 'I', label: 'Courant', min: 1, max: 40, step: 1, value: st.I, unit: 'A' }, v => { st.I = v; draw(); });
    S.seg({ id: 'use', label: 'Usage (limite)', options: [{ v: 'eclairage', label: 'Éclairage 3 %' }, { v: 'autre', label: 'Autres usages 5 %' }], value: st.use }, v => { st.use = v; draw(); });
    S.seg({ id: 'mat', label: 'Métal', options: [{ v: 'cuivre', label: 'Cuivre' }, { v: 'alu', label: 'Aluminium' }], value: 'cuivre' }, v => { st.mat = v; draw(); });
    draw();
    return { state: () => Object.assign({ L: st.L, S: st.S, I: st.I, use: st.use, mat: st.mat }, calc()) };
  };

  /* --- Lecture de courbes : on déplace un curseur et on lit les valeurs --- */
  const CURVES = {
    resistance: { title: 'Caractéristique d’une résistance de 20 Ω', xl: 'U (V)', yl: 'I (A)', xmax: 24, ymax: 1.5, f: x => x / 20, unitX: 'V', unitY: 'A' },
    lampe: { title: 'Caractéristique d’une lampe à filament 12 V', xl: 'U (V)', yl: 'I (A)', xmax: 12, ymax: 1, f: x => 0.5 * Math.pow(x / 12, 0.6) * 1.6 * (x > 0 ? 1 : 0), unitX: 'V', unitY: 'A' },
    conso: { title: 'Puissance appelée par un logement sur 24 h', xl: 'heure', yl: 'P (kW)', xmax: 24, ymax: 6, f: x => 0.6 + 2.6 * Math.exp(-((x - 19.5) ** 2) / 3) + 1.4 * Math.exp(-((x - 7.5) ** 2) / 1.5) + (x < 6 || x > 22.5 ? 1.8 : 0), unitX: 'h', unitY: 'kW' },
    declenche: { title: 'Disjoncteur 16 A courbe C : temps de coupure thermique (allure)', xl: 'I / In', yl: 't (s)', xmax: 10, ymax: 120, f: x => x <= 1.13 ? 120 : Math.min(120, 30 / ((x - 1) ** 2)), unitX: '× In', unitY: 's' }
  };
  S_.courbe = function (root, cfg, api) {
    const C = CURVES[cfg.curve || 'resistance'];
    const S = CC.stage(root, Object.assign({ vb: '0 0 360 220' }, cfg), api);
    const st = { x: cfg.x !== undefined ? cfg.x : C.xmax / 2 };
    const gx = 40, gy = 180, gw = 300, gh = 150;
    for (let k = 0; k <= 6; k++) { const xx = gx + gw * k / 6, yy = gy - gh * k / 6; el('line', { x1: xx, y1: gy, x2: xx, y2: gy - gh, stroke: 'var(--ligne)' }, S.layers.back); el('line', { x1: gx, y1: yy, x2: gx + gw, y2: yy, stroke: 'var(--ligne)' }, S.layers.back); S.text(xx, gy + 13, fmt(C.xmax * k / 6, 1), 'small', S.layers.back); S.text(gx - 4, yy + 4, fmt(C.ymax * k / 6, 2), 'small', S.layers.back, 'end'); }
    S.text(gx + gw, gy + 28, C.xl, 'small', S.layers.back, 'end'); S.text(gx, gy - gh - 8, C.yl, 'small', S.layers.back, 'start');
    S.text(200, 16, C.title, 'small', S.layers.back);
    const pts = []; for (let i = 0; i <= 120; i++) { const x = C.xmax * i / 120; pts.push([gx + gw * x / C.xmax, gy - gh * clamp(C.f(x), 0, C.ymax) / C.ymax]); }
    el('path', { d: CC.pathD(pts), fill: 'none', stroke: '#2e9bff', 'stroke-width': 3 }, S.layers.parts);
    const vx = el('line', { stroke: 'var(--rouge)', 'stroke-dasharray': '4 3', 'stroke-width': 1.5 }, S.layers.top);
    const hy = el('line', { stroke: 'var(--rouge)', 'stroke-dasharray': '4 3', 'stroke-width': 1.5 }, S.layers.top);
    const dot = el('circle', { r: 6, fill: 'var(--jaune)', stroke: 'var(--noir)', 'stroke-width': 2 }, S.layers.top);
    function draw() {
      const y = C.f(st.x), px = gx + gw * st.x / C.xmax, py = gy - gh * clamp(y, 0, C.ymax) / C.ymax;
      vx.setAttribute('x1', px); vx.setAttribute('x2', px); vx.setAttribute('y1', gy); vx.setAttribute('y2', py);
      hy.setAttribute('x1', gx); hy.setAttribute('x2', px); hy.setAttribute('y1', py); hy.setAttribute('y2', py);
      dot.setAttribute('cx', px); dot.setAttribute('cy', py);
      S.chips([{ text: `${C.xl} = ${fmt(st.x, 1)} ${C.unitX}` }, { text: `${C.yl} = ${fmt(y, 2)} ${C.unitY}`, cls: 'ok' }]);
      S.changed();
    }
    S.slider({ id: 'x', label: 'Curseur : ' + C.xl, min: 0, max: C.xmax, step: C.xmax / 48, value: st.x, fmt: v => fmt(v, 1) }, v => { st.x = v; draw(); });
    draw();
    return { state: () => ({ x: st.x, y: C.f(st.x) }) };
  };
  CC.CURVES = CURVES;
})();
