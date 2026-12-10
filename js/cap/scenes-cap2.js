/* Formation CAP — animations : oscilloscope mono/triphasé, champ tournant, déphasage et puissances,
   équilibrage des phases, couplage étoile/triangle, alternateur, transformateur, transport, photovoltaïque. */
(function () {
  'use strict';
  const { el, fmt, clamp, Flow } = CC;
  const S_ = CC.scenes;
  const COL = ['#8a5a2b', '#14140f', '#7a7a7a']; // L1 marron, L2 noir, L3 gris
  const COLD = ['#c8743a', '#e6e1d3', '#9aa0a6'];
  const isDark = () => matchMedia('(prefers-color-scheme: dark)').matches;
  const pc = i => (isDark() ? COLD : COL)[i];

  /* --- Oscilloscope : sinusoïdes, période, valeur efficace, triphasé décalé de 120° --- */
  S_.osc = function (root, cfg, api) {
    const S = CC.stage(root, Object.assign({ vb: '0 0 360 220' }, cfg), api);
    const st = { net: cfg.net || 'mono', f: cfg.f || 50, cur: null, show: [true, true, true], Ueff: 230 };
    const gx = 30, gy = 105, gw = 310, gh = 80, WIN = 0.04; // fenêtre de 40 ms
    for (let k = 0; k <= 8; k++) el('line', { x1: gx + gw * k / 8, y1: gy - gh, x2: gx + gw * k / 8, y2: gy + gh, stroke: 'var(--ligne)' }, S.layers.back);
    for (let k = -2; k <= 2; k++) el('line', { x1: gx, y1: gy + k * gh / 2, x2: gx + gw, y2: gy + k * gh / 2, stroke: k ? 'var(--ligne)' : 'var(--doux)' }, S.layers.back);
    S.text(gx + gw, gy + gh + 14, '40 ms', 'small', S.layers.back, 'end'); S.text(gx, gy + gh + 14, '0', 'small', S.layers.back, 'start');
    S.text(gx + 3, gy - gh + 12, '+325 V', 'small', S.layers.back, 'start');
    const waves = [0, 1, 2].map(i => el('path', { fill: 'none', stroke: pc(i), 'stroke-width': 2.5 }, S.layers.parts));
    const cursor = el('line', { y1: gy - gh, y2: gy + gh, stroke: 'var(--rouge)', 'stroke-width': 2 }, S.layers.top);
    const dots = [0, 1, 2].map(i => el('circle', { r: 5, fill: pc(i), stroke: 'var(--jaune)', 'stroke-width': 2 }, S.layers.top));
    const leg = S.text(180, 214, '', 'small');
    let tAuto = 0;
    const Um = () => st.Ueff * Math.SQRT2;
    const u = (i, t) => Um() * Math.sin(2 * Math.PI * st.f * t - i * 2 * Math.PI / 3);
    function drawWaves() {
      const n = st.net === 'tri' ? 3 : 1;
      waves.forEach((w, i) => {
        if (i >= n || !st.show[i]) { w.setAttribute('d', ''); return; }
        const pts = []; for (let k = 0; k <= 160; k++) { const t = WIN * k / 160; pts.push([gx + gw * k / 160, gy - gh * u(i, t) / 325]); }
        w.setAttribute('d', CC.pathD(pts));
      });
      leg.textContent = (st.net === 'tri' ? 'L1 marron · L2 noir · L3 gris · décalage 120°' : 'Tension phase-neutre') + ` · T = ${fmt(1000 / st.f, 1)} ms`;
    }
    function place(t) {
      const n = st.net === 'tri' ? 3 : 1; const x = gx + gw * t / WIN;
      cursor.setAttribute('x1', x); cursor.setAttribute('x2', x);
      const vals = [];
      dots.forEach((d, i) => { if (i >= n || !st.show[i]) { d.style.display = 'none'; return; } d.style.display = ''; const v = u(i, t); vals[i] = v; d.setAttribute('cx', x); d.setAttribute('cy', gy - gh * v / 325); });
      const ch = [{ text: `t = ${fmt(t * 1000, 1)} ms` }];
      for (let i = 0; i < n; i++) if (st.show[i]) ch.push({ text: `${n > 1 ? 'L' + (i + 1) : 'u'} = ${fmt(vals[i], 0)} V` });
      if (n === 3 && st.show.every(Boolean)) ch.push({ text: `somme = ${fmt(Math.abs(vals.reduce((a, b) => a + b, 0)) < 0.5 ? 0 : vals.reduce((a, b) => a + b, 0), 0)} V`, cls: 'ok' });
      ch.push({ text: `Ûmax ${fmt(Um(), 0)} V · Ueff ${st.Ueff} V` });
      S.chips(ch);
      st.t = t; st.vals = vals;
    }
    CC.anim(dt => { if (st.cur !== null) return; tAuto = (tAuto + dt * 0.01) % WIN; place(tAuto); });
    S.seg({ id: 'net', label: 'Réseau', options: [{ v: 'mono', label: 'Monophasé' }, { v: 'tri', label: 'Triphasé' }], value: st.net }, v => { st.net = v; drawWaves(); place(st.cur ?? tAuto); S.changed(); });
    S.slider({ id: 'f', label: 'Fréquence', min: 25, max: 100, step: 5, value: st.f, unit: 'Hz' }, v => { st.f = v; drawWaves(); S.changed(); });
    S.slider({ id: 'cur', label: 'Curseur de temps (manuel)', min: 0, max: 40, step: 0.5, value: 0, unit: 'ms' }, v => { st.cur = v / 1000; place(st.cur); S.changed(); });
    S.seg({ id: 'show', label: 'Phases affichées', options: [{ v: 'all', label: 'Toutes' }, { v: '0', label: 'L1' }, { v: '1', label: 'L2' }, { v: '2', label: 'L3' }], value: 'all' }, v => { st.show = [0, 1, 2].map(i => v === 'all' || +v === i); drawWaves(); place(st.cur ?? tAuto); S.changed(); });
    drawWaves(); place(0);
    S.say('Le point rouge parcourt le temps très au ralenti (1 % de la vitesse réelle). Utilise le curseur pour figer un instant.');
    return { state: () => ({ net: st.net, f: st.f, T: 1 / st.f, t: st.t, vals: st.vals || [], manual: st.cur !== null, show: st.show.slice() }) };
  };

  /* --- Champ magnétique tournant : trois bobines à 120°, la somme tourne --- */
  S_.rotfield = function (root, cfg, api) {
    const S = CC.stage(root, Object.assign({ vb: '0 0 360 230' }, cfg), api);
    const st = { f: 0.4, dir: 1, rotor: cfg.rotor || 'aimant', show: true };
    const cx = 180, cy = 112, R = 70;
    el('circle', { cx, cy, r: R + 18, class: 'sv-fill' }, S.layers.back);
    const ang = [90, 210, 330];
    const coils = ang.map((a, i) => { const r = a * Math.PI / 180, x = cx + Math.cos(r) * (R + 2), y = cy - Math.sin(r) * (R + 2); const g = el('g', { transform: `translate(${x},${y}) rotate(${-a + 90})` }, S.layers.parts); el('rect', { x: -16, y: -8, width: 32, height: 16, rx: 4, fill: pc(i), stroke: 'var(--scene-trait)' }, g); el('text', { y: -12, 'text-anchor': 'middle', class: 'sv-text small', text: 'L' + (i + 1), transform: `rotate(${a - 90})` }, g); return r; });
    const comp = [0, 1, 2].map(i => el('line', { x1: cx, y1: cy, stroke: pc(i), 'stroke-width': 3, opacity: .7 }, S.layers.mid));
    const res = el('line', { x1: cx, y1: cy, stroke: 'var(--rouge)', 'stroke-width': 6, 'stroke-linecap': 'round' }, S.layers.top);
    const rotor = el('g', null, S.layers.top);
    el('rect', { x: -6, y: -34, width: 12, height: 34, fill: '#e5372c' }, rotor); el('rect', { x: -6, y: 0, width: 12, height: 34, fill: '#2e6fd8' }, rotor);
    el('circle', { r: 4, fill: 'var(--scene-trait)' }, rotor);
    let wt = 0, ra = 0, rspeed = 0;
    CC.anim(dt => {
      wt += 2 * Math.PI * st.f * dt;
      let sx = 0, sy = 0;
      coils.forEach((a, i) => { const m = Math.cos(wt - st.dir * i * 2 * Math.PI / 3); const vx = Math.cos(a) * m * 40, vy = -Math.sin(a) * m * 40; sx += vx; sy += vy; comp[i].setAttribute('x2', cx + vx); comp[i].setAttribute('y2', cy + vy); comp[i].style.display = st.show ? '' : 'none'; });
      res.setAttribute('x2', cx + sx); res.setAttribute('y2', cy + sy);
      const target = Math.atan2(sy, sx);
      if (st.rotor === 'aimant') ra = target;
      else if (st.rotor === 'cage') { rspeed += (st.dir * 2 * Math.PI * st.f * 0.94 - rspeed) * Math.min(1, dt * 1.5); ra += rspeed * dt; }
      rotor.style.display = st.rotor === 'aucun' ? 'none' : '';
      rotor.setAttribute('transform', `translate(${cx},${cy}) rotate(${ra * 180 / Math.PI + 90})`);
      st.angle = target;
    });
    S.slider({ id: 'f', label: 'Vitesse d’animation (fréquence ralentie)', min: 0.1, max: 1.5, step: 0.1, value: st.f, unit: 'Hz' }, v => { st.f = v; S.changed(); });
    S.seg({ id: 'dir', label: 'Ordre des phases', options: [{ v: 1, label: 'L1-L2-L3' }, { v: -1, label: 'Deux phases inversées' }], value: 1 }, v => { st.dir = v; S.say(v < 0 ? 'Deux phases inversées : le champ tourne dans l’autre sens, le moteur aussi.' : 'Ordre normal.'); S.changed(); });
    S.seg({ id: 'rotor', label: 'Dans le stator', options: [{ v: 'aucun', label: 'Rien' }, { v: 'aimant', label: 'Aimant (synchrone)' }, { v: 'cage', label: 'Rotor à cage (asynchrone)' }], value: st.rotor }, v => { st.rotor = v; S.changed(); });
    S.seg({ id: 'show', label: 'Champs de chaque bobine', options: [{ v: 1, label: 'Afficher' }, { v: 0, label: 'Masquer' }], value: 1 }, v => { st.show = !!v; });
    S.chips([{ text: 'Flèche rouge = champ total' }, { text: 'Il garde la même force et tourne' }]);
    return { state: () => ({ dir: st.dir, rotor: st.rotor, f: st.f }) };
  };

  /* --- Déphasage et triangle des puissances --- */
  S_.phasor = function (root, cfg, api) {
    const S = CC.stage(root, Object.assign({ vb: '0 0 360 220' }, cfg), api);
    const st = { phi: cfg.phi ?? 37, I: cfg.I || 10, kind: 'L' };
    const g = el('g', null, S.layers.parts);
    function calc() { const r = st.phi * Math.PI / 180, Sx = 230 * st.I; return { cos: Math.cos(r), P: Sx * Math.cos(r), Q: Sx * Math.sin(r) * (st.kind === 'C' ? -1 : 1), S: Sx }; }
    function draw() {
      const c = calc(); g.innerHTML = '';
      // vecteurs de Fresnel à gauche
      const ox = 30, oy = 110, r = st.phi * Math.PI / 180 * (st.kind === 'C' ? -1 : 1);
      el('line', { x1: ox, y1: oy, x2: ox + 130, y2: oy, stroke: '#2e9bff', 'stroke-width': 4 }, g); S.text(ox + 140, oy + 4, 'U', 'big', g, 'start');
      const L = 30 + st.I * 6;
      el('line', { x1: ox, y1: oy, x2: ox + Math.cos(r) * L, y2: oy + Math.sin(r) * L, stroke: 'var(--rouge)', 'stroke-width': 4 }, g); S.text(ox + Math.cos(r) * L + 6, oy + Math.sin(r) * L + 6, 'I', 'big', g, 'start');
      if (st.phi > 3) el('path', { d: `M${ox + 40} ${oy} A40 40 0 0 ${st.kind === 'C' ? 0 : 1} ${ox + Math.cos(r) * 40} ${oy + Math.sin(r) * 40}`, class: 'sv-stroke' }, g);
      S.text(ox + 52, oy + (st.kind === 'C' ? -14 : 22), 'φ', 'small', g);
      // triangle des puissances à droite
      const bx = 200, by = 170, k = 140 / 6000;
      const px = c.P * k, qy = Math.abs(c.Q) * k;
      el('path', { d: `M${bx} ${by} L${bx + px} ${by} L${bx + px} ${by - qy} Z`, fill: 'color-mix(in srgb, var(--jaune) 25%, transparent)', stroke: 'var(--scene-trait)', 'stroke-width': 2 }, g);
      S.text(bx + px / 2, by + 14, 'P ' + fmt(c.P, 0) + ' W', 'small', g);
      if (qy > 10) S.text(bx + px + 4, by - qy / 2, 'Q ' + fmt(Math.abs(c.Q), 0) + ' var', 'small', g, 'start');
      S.text(bx + px / 2 - 10, by - qy / 2 - 8, 'S ' + fmt(c.S, 0) + ' VA', 'small', g, 'end');
      S.chips([{ text: `φ = ${st.phi}°` }, { text: `cos φ = ${fmt(c.cos, 2)}`, cls: c.cos >= 0.93 ? 'ok' : '' }, { text: `P = U·I·cos φ = ${fmt(c.P, 0)} W` }]);
      S.changed();
    }
    S.seg({ id: 'kind', label: 'Récepteur', options: [{ v: 'R', label: 'Résistif' }, { v: 'L', label: 'Inductif (moteur)' }, { v: 'C', label: 'Capacitif' }], value: st.kind }, v => { st.kind = v; if (v === 'R') { st.phi = 0; const s = root.querySelector('input[data-ctrl="phi"]'); if (s) { s.value = 0; s.dispatchEvent(new Event('input')); } } draw(); });
    S.slider({ id: 'phi', label: 'Déphasage φ', min: 0, max: 80, step: 1, value: st.phi, unit: '°' }, v => { st.phi = v; if (v > 0 && st.kind === 'R') st.kind = 'L'; draw(); });
    S.slider({ id: 'I', label: 'Courant (230 V)', min: 1, max: 20, step: 1, value: st.I, unit: 'A' }, v => { st.I = v; draw(); });
    draw();
    return { state: () => Object.assign({ phi: st.phi, I: st.I, kind: st.kind }, calc()) };
  };

  /* --- Équilibrage des phases : courant dans le neutre --- */
  S_.balance = function (root, cfg, api) {
    const S = CC.stage(root, Object.assign({ vb: '0 0 360 220' }, cfg), api);
    const st = { I: cfg.I || [10, 10, 10] };
    const g = el('g', null, S.layers.parts);
    const IN = () => { let x = 0, y = 0; st.I.forEach((v, i) => { const a = -i * 2 * Math.PI / 3; x += v * Math.cos(a); y += v * Math.sin(a); }); return Math.hypot(x, y); };
    function draw() {
      g.innerHTML = '';
      const n = IN();
      ['L1', 'L2', 'L3', 'N'].forEach((t, i) => { const y = 30 + i * 30, w = i < 3 ? 3 + st.I[i] / 3 : 3 + n / 3; el('line', { x1: 20, y1: y, x2: 200, y2: y, stroke: i < 3 ? pc(i) : '#2e6fd8', 'stroke-width': w, 'stroke-linecap': 'round' }, g); S.text(14, y + 4, t, 'small', g, 'end'); S.text(205, y + 4, fmt(i < 3 ? st.I[i] : n, 1) + ' A', 'small', g, 'start'); });
      // vecteurs
      const cx = 290, cy = 120, k = 2.2; let x = 0, y = 0;
      st.I.forEach((v, i) => { const a = -i * 2 * Math.PI / 3 - Math.PI / 2; el('line', { x1: cx + x, y1: cy + y, x2: cx + x + Math.cos(a) * v * k, y2: cy + y + Math.sin(a) * v * k, stroke: pc(i), 'stroke-width': 4 }, g); x += Math.cos(a) * v * k; y += Math.sin(a) * v * k; });
      if (n > 0.3) el('line', { x1: cx, y1: cy, x2: cx + x, y2: cy + y, stroke: '#2e6fd8', 'stroke-width': 3, 'stroke-dasharray': '5 3' }, g);
      el('circle', { cx, cy, r: 4, fill: 'var(--scene-trait)' }, g);
      S.text(290, 210, 'Les flèches bout à bout : si elles se referment, IN = 0', 'small', g);
      S.chips([{ text: `Courant de neutre IN = ${fmt(n, 1)} A`, cls: n < 1 ? 'ok' : n > 10 ? 'ko' : '' }]);
      S.changed();
    }
    [0, 1, 2].forEach(i => S.slider({ id: 'I' + (i + 1), label: 'Charge sur L' + (i + 1), min: 0, max: 30, step: 1, value: st.I[i], unit: 'A' }, v => { st.I[i] = v; draw(); }));
    draw();
    return { state: () => ({ I: st.I.slice(), IN: IN() }) };
  };

  /* --- Couplage étoile / triangle d'un moteur triphasé --- */
  S_.couplage = function (root, cfg, api) {
    const S = CC.stage(root, Object.assign({ vb: '0 0 360 210' }, cfg), api);
    const st = { c: cfg.c || 'etoile', net: cfg.net || 400, plate: cfg.plate || '230/400' };
    const g = el('g', null, S.layers.parts);
    const Uw = () => st.c === 'triangle' ? st.net : st.net / Math.sqrt(3);
    const Umax = () => +st.plate.split('/')[0];
    function draw() {
      g.innerHTML = '';
      el('rect', { x: 40, y: 30, width: 180, height: 130, rx: 10, class: 'sv-fill' }, g);
      const top = ['U1', 'V1', 'W1'], bot = ['W2', 'U2', 'V2'];
      top.forEach((t, i) => { el('circle', { cx: 80 + i * 50, cy: 65, r: 9, fill: '#d9b36b', stroke: 'var(--scene-trait)' }, g); S.text(80 + i * 50, 48, t, 'small', g); el('line', { x1: 80 + i * 50, y1: 20, x2: 80 + i * 50, y2: 56, stroke: pc(i), 'stroke-width': 4 }, g); });
      bot.forEach((t, i) => { el('circle', { cx: 80 + i * 50, cy: 125, r: 9, fill: '#d9b36b', stroke: 'var(--scene-trait)' }, g); S.text(80 + i * 50, 150, t, 'small', g); });
      // enroulements (pointillés internes) : U1-U2, V1-V2, W1-W2
      [[80, 130], [130, 180], [180, 80]].forEach(([a, b]) => el('path', { d: `M${a} 74 Q${(a + b) / 2} 95 ${b} 116`, fill: 'none', stroke: 'var(--doux)', 'stroke-dasharray': '3 3' }, g));
      // barrettes
      const bar = (x1, y1, x2, y2) => el('line', { x1, y1, x2, y2, stroke: '#c0c0c0', 'stroke-width': 9, 'stroke-linecap': 'round', opacity: .95 }, g);
      if (st.c === 'etoile') bar(80, 125, 180, 125);
      else { bar(80, 65, 80, 125); bar(130, 65, 130, 125); bar(180, 65, 180, 125); }
      S.text(130, 185, st.c === 'etoile' ? 'Étoile : une barrette horizontale relie W2-U2-V2' : 'Triangle : trois barrettes verticales', 'small', g);
      // plaque signalétique
      el('rect', { x: 240, y: 40, width: 105, height: 70, rx: 6, fill: '#f0f0f0', stroke: 'var(--scene-trait)' }, g);
      el('text', { x: 292, y: 62, 'text-anchor': 'middle', style: 'font:700 12px sans-serif', fill: '#14140f', text: 'Moteur 3~' }, g);
      el('text', { x: 292, y: 82, 'text-anchor': 'middle', style: 'font:700 13px sans-serif', fill: '#14140f', text: st.plate.replace('/', ' / ') + ' V' }, g);
      el('text', { x: 292, y: 100, 'text-anchor': 'middle', style: 'font:11px sans-serif', fill: '#14140f', text: 'Δ / Y' }, g);
      const ok = Math.abs(Uw() - Umax()) < 5, low = Uw() < Umax() - 5;
      S.chips([{ text: `Réseau ${st.net} V entre phases` }, { text: `Chaque enroulement reçoit ${fmt(Uw(), 0)} V`, cls: ok ? 'ok' : 'ko' }, { text: ok ? 'Couplage correct' : low ? 'Sous-alimenté : couple trop faible' : 'Surtension : le moteur grille', cls: ok ? 'ok' : 'ko' }]);
      S.changed();
    }
    S.seg({ id: 'c', label: 'Couplage', options: [{ v: 'etoile', label: 'Étoile (Y)' }, { v: 'triangle', label: 'Triangle (Δ)' }], value: st.c }, v => { st.c = v; draw(); });
    S.seg({ id: 'net', label: 'Réseau (tension entre phases)', options: [{ v: 230, label: '230 V' }, { v: 400, label: '400 V' }], value: st.net }, v => { st.net = v; draw(); });
    S.seg({ id: 'plate', label: 'Plaque du moteur', options: [{ v: '230/400', label: '230/400 V' }, { v: '400/690', label: '400/690 V' }], value: st.plate }, v => { st.plate = v; draw(); });
    draw();
    return { state: () => ({ c: st.c, net: st.net, plate: st.plate, Uw: Uw(), ok: Math.abs(Uw() - Umax()) < 5 }) };
  };

  /* --- Alternateur : un aimant qui tourne devant une bobine produit une tension alternative --- */
  S_.alternator = function (root, cfg, api) {
    const S = CC.stage(root, Object.assign({ vb: '0 0 360 220' }, cfg), api);
    const st = { n: cfg.n || 1500, p: 1 };
    const cx = 90, cy = 105;
    el('circle', { cx, cy, r: 62, class: 'sv-fill' }, S.layers.back);
    const coil = el('g', null, S.layers.parts);
    el('rect', { x: cx - 18, y: cy - 82, width: 36, height: 22, rx: 4, fill: '#c8743a', stroke: 'var(--scene-trait)' }, coil);
    el('rect', { x: cx - 18, y: cy + 60, width: 36, height: 22, rx: 4, fill: '#c8743a', stroke: 'var(--scene-trait)' }, coil);
    const mag = el('g', null, S.layers.parts);
    const gx = 175, gy = 105, gw = 170, gh = 70;
    el('line', { x1: gx, y1: gy, x2: gx + gw, y2: gy, class: 'sv-stroke' }, S.layers.back);
    const wave = el('path', { fill: 'none', stroke: '#2e9bff', 'stroke-width': 2.5 }, S.layers.parts);
    const lamp = el('circle', { cx: 290, cy: 30, r: 26, fill: 'url(#glow)', opacity: 0 }, S.layers.top); S.text(290, 34, '💡', '', S.layers.top);
    let a = 0; const hist = [];
    function drawMag() { mag.innerHTML = ''; const k = st.p; for (let i = 0; i < 2 * k; i++) { const g = el('g', { transform: `rotate(${i * 180 / k})` }, mag); el('rect', { x: -7, y: -48, width: 14, height: 40, rx: 3, fill: i % 2 ? '#2e6fd8' : '#e5372c' }, g); el('text', { y: -34, 'text-anchor': 'middle', style: 'font:700 10px sans-serif', fill: '#fff', text: i % 2 ? 'S' : 'N' }, g); } el('circle', { r: 6, fill: 'var(--scene-trait)' }, mag); }
    CC.anim(dt => {
      const visual = st.n / 3000 * 1.2; // tours/s affichés (très ralenti)
      a += 2 * Math.PI * visual * dt;
      mag.setAttribute('transform', `translate(${cx},${cy}) rotate(${a * 180 / Math.PI})`);
      const amp = st.n / 3000;
      hist.push(amp * Math.cos(a * st.p)); if (hist.length > 170) hist.shift();
      wave.setAttribute('d', CC.pathD(hist.map((v, i) => [gx + gw - (hist.length - 1 - i), gy - v * gh])));
      lamp.setAttribute('opacity', clamp(amp * Math.abs(Math.cos(a * st.p)) * 1.4, 0, 1));
    });
    function info() { const f = st.p * st.n / 60; S.chips([{ text: `${st.n} tr/min` }, { text: `${st.p} paire${st.p > 1 ? 's' : ''} de pôles` }, { text: `f = p × n ÷ 60 = ${fmt(f, 1)} Hz`, cls: Math.abs(f - 50) < 0.5 ? 'ok' : '' }]); S.changed(); }
    S.slider({ id: 'n', label: 'Vitesse de rotation', min: 0, max: 3000, step: 250, value: st.n, unit: 'tr/min' }, v => { st.n = v; info(); });
    S.seg({ id: 'p', label: 'Paires de pôles', options: [{ v: 1, label: '1' }, { v: 2, label: '2' }], value: 1 }, v => { st.p = v; drawMag(); info(); });
    drawMag(); info();
    S.say('Plus l’aimant tourne vite, plus la tension est forte et plus la fréquence est élevée. Animation très ralentie.');
    return { state: () => ({ n: st.n, p: st.p, f: st.p * st.n / 60 }) };
  };

  /* --- Transformateur : rapport des spires, alternatif obligatoire --- */
  S_.transfo = function (root, cfg, api) {
    const S = CC.stage(root, Object.assign({ vb: '0 0 360 220' }, cfg), api);
    const st = { U1: cfg.U1 || 230, N1: cfg.N1 || 1000, N2: cfg.N2 || 100, ac: true, I2: 2 };
    el('path', { d: 'M110 40 L250 40 L250 170 L110 170 Z M130 60 L230 60 L230 150 L130 150 Z', fill: '#9aa0a6', 'fill-rule': 'evenodd', stroke: 'var(--scene-trait)' }, S.layers.back);
    const w1 = el('g', null, S.layers.parts), w2 = el('g', null, S.layers.parts);
    const flux = new Flow(S.svg, 'M120 50 L240 50 L240 160 L120 160 Z', { layer: S.layers.mid, spacing: 22, color: '#9b59b6' });
    const fl1 = new Flow(S.svg, 'M20 70 L100 70 L100 140 L20 140', { layer: S.layers.mid }), fl2 = new Flow(S.svg, 'M340 70 L260 70 L260 140 L340 140', { layer: S.layers.mid });
    el('path', { d: 'M20 70 L110 70 M20 140 L110 140 M250 70 L340 70 M250 140 L340 140', class: 'sv-wire thin' }, S.layers.back);
    const t1 = S.text(55, 60, '', 'small'), t2 = S.text(305, 60, '', 'small');
    const msg = S.text(180, 205, '', 'small');
    function draw() {
      const U2 = st.ac ? st.U1 * st.N2 / st.N1 : 0, I1 = st.ac ? st.I2 * st.N2 / st.N1 : 0;
      [[w1, 120, st.N1], [w2, 240, st.N2]].forEach(([w, x, N]) => { w.innerHTML = ''; const k = clamp(Math.round(N / 100), 1, 12); for (let i = 0; i < k; i++) el('ellipse', { cx: x, cy: 68 + i * (74 / k), rx: 16, ry: 4, fill: 'none', stroke: '#c8743a', 'stroke-width': 3 }, w); });
      flux.ac = true; flux.setSpeed(st.ac ? 60 : 0); fl1.ac = fl2.ac = true; fl1.setSpeed(st.ac ? 50 : 0); fl2.setSpeed(st.ac ? 50 : 0);
      t1.textContent = `U1 = ${st.U1} V ${st.ac ? '~' : '='}`; t2.textContent = `U2 = ${fmt(U2, 1)} V`;
      msg.textContent = st.ac ? 'Le flux alternatif traverse le circuit magnétique et induit U2.' : '⚠️ En continu : le flux ne varie pas, rien au secondaire, et le primaire chauffe dangereusement.';
      S.chips([{ text: `N1 = ${st.N1} spires` }, { text: `N2 = ${st.N2} spires` }, { text: `U2/U1 = N2/N1 = ${fmt(st.N2 / st.N1, 3)}` }, { text: `I1 ≈ ${fmt(I1, 2)} A pour I2 = ${st.I2} A` }]);
      S.changed();
    }
    S.seg({ id: 'U1', label: 'Tension au primaire', options: [{ v: 230, label: '230 V' }, { v: 400, label: '400 V' }], value: st.U1 }, v => { st.U1 = v; draw(); });
    S.slider({ id: 'N1', label: 'Spires au primaire N1', min: 100, max: 2000, step: 50, value: st.N1 }, v => { st.N1 = v; draw(); });
    S.slider({ id: 'N2', label: 'Spires au secondaire N2', min: 20, max: 2000, step: 10, value: st.N2 }, v => { st.N2 = v; draw(); });
    S.seg({ id: 'ac', label: 'Alimentation', options: [{ v: 1, label: 'Alternatif' }, { v: 0, label: 'Continu' }], value: 1 }, v => { st.ac = !!v; draw(); });
    draw();
    return { state: () => ({ U1: st.U1, N1: st.N1, N2: st.N2, ac: st.ac, U2: st.ac ? st.U1 * st.N2 / st.N1 : 0 }) };
  };

  /* --- Transport : pourquoi monter la tension --- */
  S_.transport = function (root, cfg, api) {
    const S = CC.stage(root, Object.assign({ vb: '0 0 360 190' }, cfg), api);
    const st = { U: cfg.U || 400 };
    const P = 10e6, R = 2; // 10 MW transportés, ligne de 2 Ω (exemple pédagogique)
    el('path', { d: 'M40 90 L320 90', class: 'sv-wire' }, S.layers.back);
    const line = el('path', { d: 'M40 90 L320 90', fill: 'none', 'stroke-linecap': 'round' }, S.layers.parts);
    S.text(40, 70, '🏭', 'big', S.layers.parts); S.text(320, 70, '🏘️', 'big', S.layers.parts);
    const fl = new Flow(S.svg, 'M40 90 L320 90', { layer: S.layers.mid });
    const t = S.text(180, 150, '', 'big');
    function calc() { const I = P / st.U, loss = R * I * I; return { I, loss, pct: Math.min(100, loss / P * 100) }; }
    function draw() {
      const c = calc();
      line.setAttribute('stroke', c.pct > 50 ? '#e5372c' : c.pct > 1 ? '#ffc400' : 'transparent'); line.setAttribute('stroke-width', c.pct > 1 ? 12 : 0); line.setAttribute('opacity', .6);
      fl.setSpeed(-clamp(c.I / 100, 8, 260));
      t.textContent = c.pct >= 100 ? 'Impossible : toute l’énergie part en chaleur' : `Pertes : ${fmt(c.pct, c.pct < 1 ? 4 : 1)} % de l’énergie`;
      S.chips([{ text: `P = 10 MW` }, { text: `I = P ÷ U = ${fmt(c.I, 0)} A` }, { text: `Pertes R·I² = ${c.loss >= 1e6 ? fmt(c.loss / 1e6, 1) + ' MW' : fmt(c.loss / 1000, 1) + ' kW'}`, cls: c.pct < 1 ? 'ok' : 'ko' }]);
      S.changed();
    }
    S.seg({ id: 'U', label: 'Tension de la ligne', options: [{ v: 400, label: '400 V' }, { v: 20000, label: '20 kV (HTA)' }, { v: 400000, label: '400 kV (HTB)' }], value: st.U }, v => { st.U = v; draw(); });
    draw();
    S.say('Exemple pédagogique : 10 MW sur une ligne de 2 Ω.');
    return { state: () => Object.assign({ U: st.U }, calc()) };
  };

  /* --- Photovoltaïque et autoconsommation --- */
  S_.pv = function (root, cfg, api) {
    const S = CC.stage(root, Object.assign({ vb: '0 0 360 230' }, cfg), api);
    const st = { sun: cfg.sun || 60, conso: cfg.conso || 2, bat: false, soc: 50 };
    const node = [180, 120];
    const spots = { pv: [60, 50], home: [300, 120], grid: [60, 190], bat: [300, 200] };
    S.text(60, 30, '☀️ Panneaux 3 kWc', 'small', S.layers.parts); S.text(300, 95, '🏠 Maison', 'small', S.layers.parts); S.text(60, 220, '🔌 Réseau (compteur)', 'small', S.layers.parts);
    const batT = S.text(300, 225, '', 'small', S.layers.parts);
    el('circle', { cx: node[0], cy: node[1], r: 12, class: 'sv-fill' }, S.layers.parts); S.text(180, 145, 'Onduleur / tableau', 'small', S.layers.parts);
    const mk = k => { const d = CC.pathD([spots[k], node]); el('path', { d, class: 'sv-wire thin' }, S.layers.back); return new Flow(S.svg, d, { layer: S.layers.mid }); };
    const F = { pv: mk('pv'), home: mk('home'), grid: mk('grid'), bat: mk('bat') };
    function calc() {
      const prod = 3 * st.sun / 100, c = st.conso; let auto = Math.min(prod, c), surplus = prod - auto, deficit = c - auto, bIn = 0, bOut = 0;
      if (st.bat) { if (surplus > 0 && st.soc < 100) { bIn = surplus; surplus = 0; } else if (deficit > 0 && st.soc > 0) { bOut = Math.min(deficit, 2); deficit -= bOut; } }
      return { prod, conso: c, auto, inj: surplus, buy: deficit, bIn, bOut, rate: prod ? auto / prod : 0 };
    }
    CC.anim(dt => { if (!st.bat) return; const c = calc(); st.soc = clamp(st.soc + (c.bIn - c.bOut) * dt * 4, 0, 100); batT.textContent = `🔋 Batterie ${fmt(st.soc, 0)} %`; });
    function draw() {
      const c = calc();
      F.pv.setSpeed(c.prod * 40); F.home.setSpeed(c.conso * 40);
      F.grid.setSpeed(c.inj > 0 ? -c.inj * 40 : c.buy * 40); F.grid.setColor(c.inj > 0 ? '#1fa55a' : 'var(--bleu)');
      F.bat.setVisible(st.bat); F.bat.setSpeed(c.bIn ? -c.bIn * 40 : c.bOut * 40);
      batT.textContent = st.bat ? `🔋 Batterie ${fmt(st.soc, 0)} %` : 'Sans batterie';
      S.chips([{ text: `Production ${fmt(c.prod, 1)} kW` }, { text: `Consommation ${fmt(c.conso, 1)} kW` }, { text: c.inj > 0 ? `Injecté au réseau ${fmt(c.inj, 1)} kW` : `Acheté au réseau ${fmt(c.buy, 1)} kW`, cls: c.inj > 0 ? 'ok' : '' }, { text: `Autoconsommation ${fmt(c.rate * 100, 0)} %` }]);
      S.changed();
    }
    S.slider({ id: 'sun', label: 'Ensoleillement', min: 0, max: 100, step: 10, value: st.sun, unit: '%' }, v => { st.sun = v; draw(); });
    S.slider({ id: 'conso', label: 'Consommation de la maison', min: 0, max: 4, step: 0.5, value: st.conso, unit: 'kW' }, v => { st.conso = v; draw(); });
    S.seg({ id: 'bat', label: 'Stockage', options: [{ v: 0, label: 'Sans batterie' }, { v: 1, label: 'Avec batterie' }], value: 0 }, v => { st.bat = !!v; draw(); });
    draw();
    return { state: () => Object.assign({ sun: st.sun, bat: st.bat }, calc()) };
  };
})();
