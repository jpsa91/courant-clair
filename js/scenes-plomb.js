/* Courant Clair — scènes plomberie : gouttes d'eau dans des tuyaux */
(function () {
  'use strict';
  const { el, Flow, fmt, clamp, later, every } = CC;
  const S_ = CC.scenes;
  function pipe(S, d, layer) {
    el('path', { d, class: 'sv-pipe' }, layer || S.layers.back);
    el('path', { d, class: 'sv-pipe-in' }, layer || S.layers.back);
  }
  const drops = (S, d, o) => new Flow(S.svg, d, Object.assign({ layer: S.layers.mid, kind: 'drop' }, o || {}));
  function gauge(S, x, y, label) {
    const g = el('g', { transform: `translate(${x},${y})` }, S.layers.parts);
    el('circle', { r: 22, class: 'sv-fill' }, g);
    const n = el('line', { x1: 0, y1: 0, x2: 0, y2: -16, stroke: '#e5372c', 'stroke-width': 3, 'stroke-linecap': 'round' }, g);
    const t = el('text', { y: 38, 'text-anchor': 'middle', class: 'sv-text small', text: label || '' }, g);
    return { set(v, max, txt) { const a = (-120 + 240 * clamp(v / max, 0, 1)) * Math.PI / 180; n.setAttribute('x2', Math.sin(a) * 16); n.setAttribute('y2', -Math.cos(a) * 16); if (txt !== undefined) t.textContent = txt; } };
  }

  /* Pression et débit : la pression pousse, l'ouverture du robinet règle le débit. */
  S_.pressure = function (root, cfg, api) {
    const S = CC.stage(root, Object.assign({ vb: '0 0 360 210' }, cfg), api);
    const st = { P: cfg.P || 3, open: cfg.open !== undefined ? cfg.open : 50, aer: cfg.aer || 'propre', arret: cfg.arret !== undefined ? cfg.arret : 100 };
    pipe(S, 'M10 70 L250 70 L250 100');
    const fl = drops(S, 'M10 70 L250 70 L250 100');
    const man = gauge(S, 80, 40, '');
    el('rect', { x: 236, y: 52, width: 28, height: 22, rx: 4, fill: '#9aa0a6', stroke: '#14140f', 'stroke-width': 2 }, S.layers.parts);
    const handle = el('rect', { x: 230, y: 42, width: 40, height: 8, rx: 3, fill: '#e5372c' }, S.layers.parts);
    if (cfg.extras) { el('rect', { x: 140, y: 58, width: 20, height: 24, rx: 3, fill: '#4fc3f7', stroke: '#14140f', 'stroke-width': 2 }, S.layers.parts); S.text(150, 100, 'robinet d’arrêt', 'small', S.layers.parts); }
    const jet = el('path', { fill: 'none', stroke: '#4fc3f7', 'stroke-width': 5, 'stroke-linecap': 'round', opacity: .8 }, S.layers.mid);
    el('path', { d: 'M200 160 L210 200 L290 200 L300 160', class: 'sv-fill' }, S.layers.parts);
    const water = el('rect', { x: 210, y: 200, width: 80, height: 0, fill: '#4fc3f7', opacity: .7 }, S.layers.parts);
    let level = 0;
    every(() => { level = (level + (st.Q || 0) * 0.02) % 38; water.setAttribute('y', 200 - level); water.setAttribute('height', level); }, 100);
    function update() {
      const k = (st.open / 100) * (cfg.extras ? st.arret / 100 : 1) * (st.aer === 'entartre' ? 0.45 : 1);
      st.Q = Math.round(12 * k * Math.sqrt(st.P / 3) * 10) / 10;
      fl.setSpeed(st.Q > 0 ? 20 + st.Q * 8 : 0);
      man.set(st.P, 8);
      handle.setAttribute('transform', `rotate(${-60 * st.open / 100} 250 46)`);
      const L = st.Q > 0 ? 6 + st.Q * 2.2 : 0;
      jet.setAttribute('d', st.Q > 0 ? `M250 104 Q${250 + L * 0.4} ${104 + L * 0.6} ${250 + L * 0.3} ${150}` : '');
      jet.setAttribute('stroke-width', clamp(st.Q / 2, 1, 7));
      S.chips([{ text: `Pression ${fmt(st.P, 1)} bar` }, { text: `Débit ≈ ${fmt(st.Q, 1)} L/min` }].concat(cfg.extras ? [{ text: 'Aérateur ' + (st.aer === 'entartre' ? 'entartré' : 'propre'), cls: st.aer === 'entartre' ? 'ko' : 'ok' }] : []));
      S.say(cfg.extras ? '' : st.P > 3 ? 'Au-delà de 3 bar, un réducteur de pression est conseillé.' : '');
      S.changed();
    }
    S.slider({ id: 'P', label: 'Pression du réseau', min: 0.5, max: 8, step: 0.5, value: st.P, unit: 'bar', d: 1 }, v => { st.P = v; update(); });
    S.slider({ id: 'open', label: 'Ouverture du robinet', min: 0, max: 100, step: 5, value: st.open, unit: '%' }, v => { st.open = v; update(); });
    if (cfg.extras) {
      S.slider({ id: 'arret', label: 'Robinet d’arrêt', min: 0, max: 100, step: 10, value: st.arret, unit: '%' }, v => { st.arret = v; update(); });
      S.button({ id: 'aer', label: '🧽 Détartrer l’aérateur' }, () => { st.aer = 'propre'; update(); });
    }
    update();
    return { state: () => Object.assign({}, st) };
  };

  /* Évacuation par gravité : la pente fait avancer l'eau. */
  S_.slope = function (root, cfg, api) {
    const S = CC.stage(root, Object.assign({ vb: '0 0 360 190' }, cfg), api);
    const st = { slope: 0 };
    el('rect', { x: 10, y: 30, width: 50, height: 26, rx: 4, class: 'sv-fill' }, S.layers.parts);
    S.text(35, 24, 'Évier', 'small', S.layers.parts);
    el('rect', { x: 318, y: 20, width: 26, height: 170, fill: '#cfd4d8', stroke: '#14140f', 'stroke-width': 2 }, S.layers.back);
    S.text(331, 14, 'Chute', 'small', S.layers.back);
    const p1 = el('path', { class: 'sv-pipe' }, S.layers.back), p2 = el('path', { class: 'sv-pipe-in' }, S.layers.back);
    let fl = null;
    const dep = el('g', null, S.layers.top);
    function update() {
      const y2 = 70 + st.slope * 12;   // 4 m représentés ≈ 260 px
      const d = `M35 56 L35 70 L318 ${y2}`;
      p1.setAttribute('d', d); p2.setAttribute('d', d);
      if (fl) fl.remove();
      fl = drops(S, d, { spacing: 20 });
      fl.setSpeed(st.slope === 0 ? 4 : 15 + st.slope * 30);
      dep.innerHTML = '';
      if (st.slope < 1) for (let i = 0; i < 6; i++) el('ellipse', { cx: 90 + i * 38, cy: 76 + (y2 - 70) * (55 + i * 38) / 283, rx: 9, ry: 4, fill: '#8d6e63' }, dep);
      st.verdict = st.slope < 1 ? 'low' : st.slope <= 3 ? 'ok' : 'high';
      S.chips([{ text: `Pente ${fmt(st.slope, 1)} cm/m` }, { text: st.verdict === 'ok' ? 'Bonne pente' : st.verdict === 'low' ? 'Trop faible : l’eau stagne' : 'Trop forte : l’eau file sans les déchets', cls: st.verdict === 'ok' ? 'ok' : 'ko' }]);
      S.changed();
    }
    S.slider({ id: 'slope', label: 'Pente du tuyau', min: 0, max: 6, step: 0.5, value: 0, unit: 'cm/m', d: 1 }, v => { st.slope = v; update(); });
    update();
    return { state: () => Object.assign({}, st) };
  };

  /* Chauffe-eau à accumulation. modes : 'prod' (thermostat), 'secu' (groupe de sécurité), 'panne' (diagnostic). */
  S_.heater = function (root, cfg, api) {
    const S = CC.stage(root, Object.assign({ vb: '0 0 360 230' }, cfg), api);
    const mode = cfg.mode || 'prod';
    const st = { thermo: cfg.thermo || 40, T: cfg.T || 15, heat: true, bar: 3, groupe: 'ok', tripped: mode === 'panne', hc: 'auto', purged: false, drip: false };
    const L = S.layers;
    const cp = el('clipPath', { id: 'tank' }, S.svg.querySelector('defs'));
    el('rect', { x: 120, y: 14, width: 100, height: 170, rx: 40 }, cp);
    const lg = el('g', { 'clip-path': 'url(#tank)' }, L.back);
    const layers = [0, 1, 2, 3, 4].map(i => el('rect', { x: 120, y: 14 + i * 34, width: 100, height: 35, fill: '#2e9bff', opacity: .85 }, lg));
    el('rect', { x: 120, y: 14, width: 100, height: 170, rx: 40, fill: 'none', stroke: 'var(--scene-trait)', 'stroke-width': 3 }, L.parts);
    const res = el('path', { d: 'M150 172 L150 140 L160 150 L170 140 L180 150 L190 140 L190 172', fill: 'none', stroke: '#e5372c', 'stroke-width': 4 }, L.parts);
    pipe(S, 'M20 196 L140 196 L140 184');   // eau froide en bas
    pipe(S, 'M200 14 L200 4 L340 4');       // eau chaude en haut
    S.text(60, 214, 'Eau froide', 'small', L.top); S.text(300, 22, 'Eau chaude', 'small', L.top);
    const fC = drops(S, 'M20 196 L140 196 L140 184', { color: '#2e9bff' }), fH = drops(S, 'M200 14 L200 4 L340 4', { color: '#ff7043' });
    const tT = S.text(170, 100, '', 'big', L.top);
    let man = null, drip = null, grp = null;
    if (mode === 'secu') {
      grp = el('g', null, L.parts);
      el('rect', { x: 40, y: 150, width: 40, height: 30, rx: 6, fill: '#4fc3f7', stroke: '#14140f', 'stroke-width': 2 }, grp);
      S.text(60, 146, 'Groupe de sécurité', 'small', grp);
      drip = drops(S, 'M60 180 L60 228', { spacing: 16 });
      man = gauge(S, 280, 120, '');
    }
    if (mode === 'panne') {
      const g = el('g', null, L.parts);
      el('rect', { x: 262, y: 120, width: 40, height: 52, rx: 5, class: 'sv-fill' }, g);
      st._lev = el('rect', { x: 274, y: 128, width: 16, height: 18, rx: 3 }, g);
      S.text(282, 186, 'Disjoncteur', 'small', g); S.text(282, 198, 'chauffe-eau', 'small', g);
      el('rect', { x: 255, y: 112, width: 54, height: 92, class: 'hit' }, g);
      S.tap(g, 'disj', () => { st.tripped = !st.tripped; tick(); });
    }
    function tick() {
      const on = st.heat && !st.tripped && (st.hc === 'force' || cfg.night !== false) && st.T < st.thermo;
      st.heating = on;
      if (on) st.T = Math.min(st.thermo, st.T + 1.5);
      if (mode === 'secu') {
        if (on) st.bar = Math.min(st.groupe === 'bloque' ? 12 : 7, st.bar + 0.2);
        st.drip = st.groupe === 'ok' && st.bar >= 7 || st.purging;
        if (st.drip && !st.purging) st.bar = 6.9;
      }
      draw();
    }
    function draw() {
      layers.forEach((r, i) => { const t = clamp((st.T - 15 - i * 4) / 45, 0, 1); r.setAttribute('fill', `rgb(${46 + 209 * t},${155 - 43 * t},${255 - 188 * t})`); });
      res.style.opacity = st.heating ? 1 : .25;
      tT.textContent = Math.round(st.T) + ' °C';
      fC.setSpeed(st.draw ? 40 : 0); fH.setSpeed(st.draw ? 40 : 0);
      if (man) { man.set(st.bar, 12, fmt(st.bar, 1) + ' bar'); drip.setVisible(st.drip); drip.setSpeed(st.drip ? 40 : 0); }
      if (st._lev) { st._lev.setAttribute('y', st.tripped ? 146 : 128); st._lev.style.fill = st.tripped ? '#e5372c' : '#1fa55a'; }
      S.chips([{ text: `Consigne ${st.thermo} °C` }, { text: st.heating ? 'Chauffe…' : 'Ne chauffe pas', cls: st.heating ? 'ok' : '' }].concat(mode === 'secu' && st.bar > 7.2 ? [{ text: 'SURPRESSION !', cls: 'ko' }] : []));
      S.changed();
    }
    every(tick, 250);
    if (mode !== 'panne') S.slider({ id: 'thermo', label: 'Thermostat', min: 30, max: 70, step: 5, value: st.thermo, unit: '°C' }, v => { st.thermo = v; if (st.T > v) st.T = v; draw(); });
    S.button({ id: 'draw', label: '🚿 Puiser de l’eau chaude' }, () => { st.draw = true; st.T = Math.max(15, st.T - 10); draw(); later(() => { st.draw = false; draw(); }, 1500); });
    if (mode === 'secu') {
      S.seg({ id: 'groupe', label: 'Groupe de sécurité', options: [{ v: 'ok', label: 'En bon état' }, { v: 'bloque', label: 'Entartré, bloqué' }], value: 'ok' }, v => { st.groupe = v; draw(); });
      S.button({ id: 'purge', label: '🔧 Manœuvrer la vidange' }, () => { st.purged = true; st.purging = true; st.bar = 3; draw(); later(() => { st.purging = false; draw(); }, 1200); });
    }
    if (mode === 'panne') S.seg({ id: 'hc', label: 'Contacteur heures creuses', options: [{ v: 'auto', label: 'Auto' }, { v: 'force', label: 'Marche forcée' }], value: 'auto' }, v => { st.hc = v; draw(); });
    draw();
    return { state: () => { const o = Object.assign({}, st); delete o._lev; return o; } };
  };

  /* Coup de bélier : fermeture brusque = onde de pression. */
  S_.hammer = function (root, cfg, api) {
    const S = CC.stage(root, Object.assign({ vb: '0 0 360 200' }, cfg), api);
    const st = { speed: 'rapide', ab: false, closed: false, peak: 3 };
    pipe(S, 'M10 80 L300 80');
    const fl = drops(S, 'M10 80 L300 80');
    el('rect', { x: 296, y: 62, width: 30, height: 36, rx: 5, fill: '#9aa0a6', stroke: '#14140f', 'stroke-width': 2 }, S.layers.parts);
    const ab = el('g', { opacity: .2 }, S.layers.parts);
    pipe(S, 'M240 80 L240 40', ab);
    el('rect', { x: 228, y: 14, width: 24, height: 30, rx: 8, fill: '#ffc400', stroke: '#14140f', 'stroke-width': 2 }, ab);
    S.text(240, 10, 'anti-bélier', 'small', ab);
    const graph = el('path', { fill: 'none', stroke: '#e5372c', 'stroke-width': 3 }, S.layers.top);
    el('line', { x1: 20, y1: 180, x2: 340, y2: 180, class: 'sv-stroke', opacity: .4 }, S.layers.back);
    S.text(24, 130, 'pression', 'small', S.layers.back, 'start');
    const bang = S.text(160, 60, '', 'big', S.layers.top);
    function update() {
      ab.setAttribute('opacity', st.ab ? 1 : .2);
      fl.setSpeed(st.closed ? 0 : 60);
      if (st.closed) {
        st.peak = st.speed === 'rapide' && !st.ab ? 12 : st.speed === 'rapide' ? 4.5 : 3.5;
        let d = 'M20 165'; for (let x = 0; x <= 320; x += 4) { const amp = (st.peak - 3) * 5 * Math.exp(-x / 70) * Math.cos(x / 9); d += ` L${20 + x} ${(165 - amp).toFixed(1)}`; }
        graph.setAttribute('d', d);
        bang.textContent = st.peak > 6 ? 'BANG !' : '';
      } else { graph.setAttribute('d', 'M20 165 L340 165'); bang.textContent = ''; }
      S.chips([{ text: `Pic ≈ ${fmt(st.peak, 1)} bar`, cls: st.peak > 6 ? 'ko' : 'ok' }]);
      S.changed();
    }
    S.seg({ id: 'speed', label: 'Fermeture du robinet', options: [{ v: 'rapide', label: 'Brusque (mitigeur, électrovanne)' }, { v: 'lent', label: 'Progressive' }], value: 'rapide' }, v => { st.speed = v; st.closed = false; update(); });
    S.seg({ id: 'ab', label: 'Anti-bélier', options: [{ v: 0, label: 'Absent' }, { v: 1, label: 'Installé' }], value: 0 }, v => { st.ab = !!v; st.closed = false; update(); });
    S.button({ id: 'close', label: '✋ Fermer le robinet' }, () => { st.closed = true; update(); });
    S.button({ id: 'open', label: '↺ Rouvrir' }, () => { st.closed = false; update(); });
    update();
    return { state: () => Object.assign({}, st) };
  };

  /* Étanchéité d'un raccord : le bon produit selon le type de raccord. */
  S_.seal = function (root, cfg, api) {
    const S = CC.stage(root, Object.assign({ vb: '0 0 360 180' }, cfg), api);
    const st = { type: cfg.joint || 'plat', prod: 'rien' };
    pipe(S, 'M10 80 L140 80'); pipe(S, 'M220 80 L350 80');
    const art = el('g', null, S.layers.parts);
    const leak = drops(S, 'M180 100 L180 175', { spacing: 14 });
    const v = S.text(180, 30, '', 'big', S.layers.top);
    function update() {
      art.innerHTML = st.type === 'plat'
        ? '<rect x="140" y="62" width="40" height="36" rx="4" fill="#d9a441" stroke="#14140f" stroke-width="2"/><rect x="178" y="60" width="6" height="40" fill="' + (st.prod === 'joint' ? '#14140f' : 'none') + '"/><path d="M184 66 L220 66 L220 94 L184 94 Z" fill="#c9a03a" stroke="#14140f" stroke-width="2"/>'
        : '<rect x="140" y="66" width="44" height="28" fill="#d9a441" stroke="#14140f" stroke-width="2"/><path d="M146 66 l6 28 M156 66 l6 28 M166 66 l6 28 M176 66 l6 28" stroke="#14140f" stroke-width="1.5"/>' + (st.prod === 'teflon' ? '<rect x="142" y="64" width="40" height="32" fill="#fff" opacity=".7"/>' : st.prod === 'filasse' ? '<rect x="142" y="64" width="40" height="32" fill="#c9b27a" opacity=".8"/>' : '') + '<rect x="184" y="60" width="36" height="40" rx="4" fill="#c9a03a" stroke="#14140f" stroke-width="2"/>';
      st.tight = st.type === 'plat' ? st.prod === 'joint' : (st.prod === 'teflon' || st.prod === 'filasse');
      leak.setVisible(!st.tight); leak.setSpeed(st.tight ? 0 : 40);
      v.textContent = st.tight ? '✅ Étanche' : '💧 Ça fuit';
      v.style.fill = st.tight ? 'var(--vert)' : 'var(--rouge)';
      S.say(st.type === 'plat' ? 'Raccord à écrou : c’est le joint plat qui fait l’étanchéité, pas le filetage.' : 'Filetage conique (mâle/femelle) : l’étanchéité se fait dans le filet.');
      S.changed();
    }
    S.seg({ id: 'type', label: 'Type de raccord', options: [{ v: 'plat', label: 'Écrou + portée plate' }, { v: 'conique', label: 'Filetage conique' }], value: st.type }, x => { st.type = x; update(); });
    S.seg({ id: 'prod', label: 'Étanchéité', options: [{ v: 'rien', label: 'Rien' }, { v: 'teflon', label: 'Téflon' }, { v: 'filasse', label: 'Filasse + pâte' }, { v: 'joint', label: 'Joint fibre' }], value: 'rien' }, x => { st.prod = x; update(); });
    update();
    return { state: () => Object.assign({}, st) };
  };

  /* Siphon : la garde d'eau bloque les odeurs ; la ventilation évite qu'il se vide. */
  S_.siphon = function (root, cfg, api) {
    const S = CC.stage(root, Object.assign({ vb: '0 0 360 220' }, cfg), api);
    const mode = cfg.mode || 'odeur';
    const st = { full: mode !== 'odeur', wasEmpty: mode === 'odeur', vent: false, drained: false };
    const L = S.layers;
    el('path', { d: 'M20 20 L120 20 L110 50 L30 50 Z', class: 'sv-fill' }, L.parts);
    S.text(70, 14, 'Lavabo', 'small', L.parts);
    const U = 'M70 50 L70 130 Q70 160 100 160 Q130 160 130 130 L130 110 L270 120';
    pipe(S, U);
    const water = el('path', { d: 'M70 118 L70 130 Q70 160 100 160 Q130 160 130 130 L130 118', fill: 'none', stroke: '#2e9bff', 'stroke-width': 10 }, L.mid);
    el('rect', { x: 270, y: 10, width: 30, height: 200, fill: '#cfd4d8', stroke: '#14140f', 'stroke-width': 2 }, L.back);
    S.text(264, 205, 'Chute', 'small', L.back, 'end');
    const ventP = el('g', { opacity: .15 }, L.back);
    el('path', { d: 'M285 10 L285 0', stroke: '#14140f', 'stroke-width': 30 }, ventP);
    S.text(264, 14, 'ventilation', 'small', ventP, 'end');
    const odor = new Flow(S.svg, 'M270 140 L130 118 L130 70 L100 40 L90 0', { layer: L.top, kind: 'drop', cls: 'odor', spacing: 18 });
    const big = drops(S, 'M285 0 L285 210', { spacing: 12 });
    big.setVisible(false);
    const v = S.text(200, 190, '', 'small', L.top);
    function update() {
      water.setAttribute('opacity', st.full ? 1 : 0);
      odor.setVisible(!st.full); odor.setSpeed(st.full ? 0 : 30);
      ventP.setAttribute('opacity', st.vent ? 1 : .15);
      v.textContent = st.full ? 'Garde d’eau en place : pas d’odeur.' : 'Siphon vide : les odeurs remontent !';
      S.chips([{ text: st.full ? 'Siphon plein' : 'Siphon vide', cls: st.full ? 'ok' : 'ko' }]);
      S.changed();
    }
    S.button({ id: 'pour', label: '💧 Faire couler de l’eau' }, () => { st.full = true; update(); });
    if (mode === 'odeur') S.button({ id: 'holiday', label: '🧳 3 mois d’absence' }, () => { st.full = false; st.wasEmpty = true; update(); });
    if (mode === 'vent') {
      S.seg({ id: 'vent', label: 'Ventilation de la chute', options: [{ v: 0, label: 'Absente' }, { v: 1, label: 'Ventilée' }], value: 0 }, x => { st.vent = !!x; update(); });
      S.button({ id: 'flush', label: '🛁 Vider la baignoire du dessus' }, () => {
        big.setVisible(true); big.setSpeed(200); st.drained = true;
        if (!st.vent) { st.full = false; S.say('Le grand volume d’eau aspire la garde du siphon (siphonnage).'); } else S.say('L’air entre par la ventilation : le siphon reste plein.');
        later(() => { big.setVisible(false); update(); }, 1200); update();
      });
    }
    update();
    return { state: () => Object.assign({}, st) };
  };

  /* Déboucher : le bon outil selon l'endroit du bouchon. */
  S_.unclog = function (root, cfg, api) {
    const S = CC.stage(root, Object.assign({ vb: '0 0 360 200' }, cfg), api);
    const where = cfg.clog || 'siphon';
    const st = { cleared: false, tried: [] };
    const L = S.layers;
    el('path', { d: 'M20 20 L140 20 L130 60 L30 60 Z', class: 'sv-fill' }, L.parts);
    const sink = el('rect', { x: 34, y: 56, width: 92, height: 0, fill: '#4fc3f7', opacity: .8 }, L.parts);
    const d = 'M80 60 L80 120 Q80 145 105 145 Q130 145 130 120 L130 110 L330 130';
    pipe(S, d);
    const fl = drops(S, d);
    const clog = el('ellipse', { cx: where === 'siphon' ? 105 : 260, cy: where === 'siphon' ? 145 : 124, rx: 16, ry: 9, fill: '#6d4c41' }, L.top);
    let lvl = 0;
    every(() => { if (!st.cleared) lvl = Math.min(34, lvl + 0.6); else lvl = Math.max(0, lvl - 3); sink.setAttribute('y', 60 - lvl); sink.setAttribute('height', lvl); }, 100);
    function tool(id, name, works, msg) {
      S.button({ id, label: name }, () => {
        st.tried.push(id);
        if (works) { st.cleared = true; S.say('✅ ' + msg); } else S.say('❌ ' + msg);
        update();
      });
    }
    function update() {
      clog.setAttribute('opacity', st.cleared ? 0 : 1);
      fl.setSpeed(st.cleared ? 60 : 0);
      S.chips([{ text: st.cleared ? 'Ça s’écoule' : 'Bouché', cls: st.cleared ? 'ok' : 'ko' }]);
      S.changed();
    }
    tool('ventouse', '🪠 Ventouse', where === 'siphon', where === 'siphon' ? 'La ventouse a délogé le bouchon proche.' : 'Le bouchon est trop loin pour la ventouse.');
    tool('demonter', '🔧 Démonter le siphon', where === 'siphon', where === 'siphon' ? 'Siphon nettoyé (cheveux, savon). Remonte-le avec ses joints.' : 'Le siphon est propre : le bouchon est plus loin.');
    tool('furet', '🌀 Furet', true, 'Le furet a atteint et cassé le bouchon.');
    tool('chimique', '🧪 Produit chimique', false, 'À éviter : dangereux, abîme les tuyaux, et souvent inefficace sur un vrai bouchon.');
    update();
    return { state: () => Object.assign({}, st, { tried: st.tried.slice() }) };
  };

  /* Mitigeur : la manette règle température et débit ; la cartouche s'use. */
  S_.mixer = function (root, cfg, api) {
    const S = CC.stage(root, Object.assign({ vb: '0 0 360 200' }, cfg), api);
    const st = { temp: 0, deb: 0, cart: cfg.worn ? 'usee' : 'neuve', changed: false };
    pipe(S, 'M30 190 L30 120 L150 120'); pipe(S, 'M330 190 L330 120 L210 120');
    const fc = drops(S, 'M30 190 L30 120 L150 120', { color: '#2e9bff' }), fh = drops(S, 'M330 190 L330 120 L210 120', { color: '#ff7043' });
    el('rect', { x: 150, y: 100, width: 60, height: 40, rx: 8, fill: '#cfd4d8', stroke: '#14140f', 'stroke-width': 2 }, S.layers.parts);
    el('path', { d: 'M170 100 L170 40 L250 40 L250 56', fill: 'none', stroke: '#9aa0a6', 'stroke-width': 14, 'stroke-linecap': 'round' }, S.layers.parts);
    const lever = el('line', { x1: 180, y1: 100, x2: 180, y2: 70, stroke: '#14140f', 'stroke-width': 8, 'stroke-linecap': 'round' }, S.layers.parts);
    const out = drops(S, 'M250 60 L250 110', { spacing: 12 });
    const tT = S.text(290, 90, '', 'big', S.layers.top);
    function update() {
      const T = 12 + (55 - 12) * st.temp / 100;
      const leak = st.cart === 'usee' && st.deb === 0;
      st.T = Math.round(T); st.Q = Math.round(12 * st.deb / 100 * 10) / 10; st.leak = leak;
      lever.setAttribute('x2', 180 + (st.temp - 50) * 0.4); lever.setAttribute('y2', 96 - st.deb * 0.3);
      fc.setSpeed(st.deb ? st.deb * (100 - st.temp) / 100 + 5 : 0); fh.setSpeed(st.deb ? st.deb * st.temp / 100 + 5 : 0);
      out.setSpeed(st.deb ? 30 + st.deb : leak ? 12 : 0); out.setVisible(st.deb > 0 || leak);
      out.setColor(`rgb(${80 + 175 * st.temp / 100},${180 - 60 * st.temp / 100},${255 - 180 * st.temp / 100})`);
      tT.textContent = st.deb ? st.T + ' °C' : leak ? 'goutte…' : '';
      S.chips([{ text: `Débit ${fmt(st.Q, 1)} L/min` }, { text: 'Cartouche ' + (st.cart === 'usee' ? 'usée' : 'neuve'), cls: st.cart === 'usee' ? 'ko' : 'ok' }]);
      S.changed();
    }
    S.slider({ id: 'temp', label: 'Manette gauche/droite : froid ↔ chaud', min: 0, max: 100, step: 5, value: 0, unit: '%' }, v => { st.temp = v; update(); });
    S.slider({ id: 'deb', label: 'Manette bas/haut : débit', min: 0, max: 100, step: 10, value: 0, unit: '%' }, v => { st.deb = v; update(); });
    if (cfg.worn) S.button({ id: 'cart', label: '🔧 Couper l’eau et changer la cartouche' }, () => { st.cart = 'neuve'; st.changed = true; update(); });
    update();
    return { state: () => Object.assign({}, st) };
  };

  /* Chasse d'eau : robinet flotteur, trop-plein, clapet. */
  S_.flush = function (root, cfg, api) {
    const S = CC.stage(root, Object.assign({ vb: '0 0 360 220' }, cfg), api);
    const st = { level: cfg.level || 70, flushed: false, joint: cfg.joint || 'bon', fill: 100 };
    const L = S.layers;
    el('rect', { x: 60, y: 20, width: 200, height: 150, rx: 6, class: 'sv-fill' }, L.back);
    const water = el('rect', { x: 62, width: 196, fill: '#4fc3f7', opacity: .6 }, L.back);
    pipe(S, 'M20 200 L40 200 L40 40 L90 40');
    const fin = drops(S, 'M20 200 L40 200 L40 40 L90 40');
    const of = 170 - 0.9 * 150 * 0.8;        // haut du trop-plein (niveau 80 %)
    el('rect', { x: 196, y: of, width: 14, height: 170 - of, fill: '#fff', stroke: '#14140f', 'stroke-width': 2 }, L.parts);
    S.text(203, of - 6, 'trop-plein', 'small', L.parts);
    const flo = el('ellipse', { cx: 120, rx: 18, ry: 10, fill: '#ffc400', stroke: '#14140f', 'stroke-width': 2 }, L.parts);
    el('rect', { x: 140, y: 160, width: 50, height: 10, rx: 3, fill: st.joint === 'use' ? '#8d6e63' : '#14140f' }, L.parts);
    S.text(165, 186, 'clapet', 'small', L.parts);
    const run = drops(S, 'M165 172 L165 214', { spacing: 10 });
    const ofRun = drops(S, `M203 ${of} L203 172 L180 214`, { spacing: 10 });
    const msg = S.text(300, 60, '', 'small', L.top);
    let flushing = false;
    every(() => {
      const target = 150 * st.level / 100;
      if (flushing) { st.fill = Math.max(0, st.fill - 12); if (st.fill === 0) flushing = false; }
      else st.fill = Math.min(target, st.fill + 4);
      draw();
    }, 120);
    function draw() {
      const y = 170 - st.fill * 0.9;
      water.setAttribute('y', y); water.setAttribute('height', 170 - y);
      flo.setAttribute('cy', y);
      st.overflow = st.level > 80;
      st.running = st.overflow || st.joint === 'use' || flushing;
      fin.setSpeed(st.fill < 150 * st.level / 100 || st.overflow || st.joint === 'use' ? 60 : 0);
      run.setVisible(flushing || st.joint === 'use'); run.setSpeed(flushing ? 120 : 20);
      ofRun.setVisible(st.overflow && !flushing); ofRun.setSpeed(40);
      msg.textContent = st.overflow ? 'Ça coule par le trop-plein' : st.joint === 'use' ? 'Fuite au clapet' : '';
      S.chips([{ text: st.running && !flushing ? 'La chasse coule en continu' : 'Silence', cls: st.running && !flushing ? 'ko' : 'ok' }]);
      S.changed();
    }
    S.slider({ id: 'level', label: 'Réglage du flotteur (niveau)', min: 40, max: 95, step: 5, value: st.level, unit: '%' }, v => { st.level = v; draw(); });
    S.button({ id: 'push', label: '🚽 Tirer la chasse' }, () => { flushing = true; st.flushed = true; draw(); });
    if (cfg.joint === 'use') S.button({ id: 'joint', label: '🔧 Changer le joint de clapet' }, () => { st.joint = 'bon'; draw(); });
    st.fill = 150 * st.level / 100;
    draw();
    return { state: () => Object.assign({}, st) };
  };

  /* Compteur d'eau : repérer une fuite en isolant les branches. */
  S_.meter = function (root, cfg, api) {
    const S = CC.stage(root, Object.assign({ vb: '0 0 360 220' }, cfg), api);
    const leakOn = cfg.leak || 'wc';
    const branches = cfg.branches || [{ id: 'cuisine', label: 'Cuisine' }, { id: 'wc', label: 'WC' }, { id: 'ce', label: 'Chauffe-eau' }];
    const st = { closed: {}, read: false };
    const L = S.layers;
    el('rect', { x: 14, y: 80, width: 70, height: 60, rx: 10, class: 'sv-fill' }, L.parts);
    const wheel = el('g', { transform: 'translate(49,110)' }, L.parts);
    el('circle', { r: 14, fill: '#fff', stroke: '#14140f', 'stroke-width': 2 }, wheel);
    el('path', { d: 'M0 -12 L4 0 L0 12 L-4 0 Z', fill: '#e5372c' }, wheel);
    S.text(49, 156, 'Compteur', 'small', L.parts);
    const flows = {};
    branches.forEach((b, i) => {
      const y = 40 + i * 70;
      const d = `M84 110 L140 110 L140 ${y} L320 ${y}`;
      pipe(S, d);
      flows[b.id] = drops(S, d);
      const g = el('g', null, L.parts);
      el('rect', { x: 180, y: y - 14, width: 26, height: 28, rx: 4, fill: '#4fc3f7', stroke: '#14140f', 'stroke-width': 2 }, g);
      st['h_' + b.id] = el('rect', { x: 172, y: y - 22, width: 42, height: 8, rx: 3, fill: '#e5372c' }, g);
      el('rect', { x: 166, y: y - 28, width: 54, height: 50, class: 'hit' }, g);
      S.text(270, y - 14, b.label, 'small', g);
      S.tap(g, b.id, () => { st.closed[b.id] = !st.closed[b.id]; update(); });
    });
    let ang = 0;
    every(() => { if (st.turning) { ang = (ang + 12) % 360; wheel.setAttribute('transform', `translate(49,110) rotate(${ang})`); } }, 60);
    function update() {
      st.turning = !st.closed[leakOn];
      branches.forEach(b => { flows[b.id].setSpeed(b.id === leakOn && !st.closed[b.id] ? 25 : 0); st['h_' + b.id].setAttribute('transform', st.closed[b.id] ? `rotate(90 ${193} ${40 + branches.indexOf(b) * 70 - 18})` : ''); });
      S.chips([{ text: 'Tous les robinets d’usage sont fermés' }, { text: st.turning ? 'Le compteur tourne !' : 'Compteur immobile', cls: st.turning ? 'ko' : 'ok' }]);
      S.changed();
    }
    update();
    return { state: () => ({ closed: Object.assign({}, st.closed), turning: st.turning }) };
  };
})();
