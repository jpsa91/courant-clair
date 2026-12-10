/* Formation CAP — animations : masses et tension de contact, liaison équipotentielle, schémas de liaison à la terre
   (TT, TN, IT), recherche d'anomalies (générique), aimant et boussole, électroaimant, induction, force de Laplace. */
(function () {
  'use strict';
  const { el, fmt, clamp, Flow } = CC;
  const S_ = CC.scenes;

  /* --- Masse d'un appareil : avec ou sans terre, avec ou sans différentiel --- */
  S_.masses = function (root, cfg, api) {
    const S = CC.stage(root, Object.assign({ vb: '0 0 360 220' }, cfg), api);
    const st = { pe: cfg.pe ?? false, fault: false, diff: cfg.diff ?? true, Rt: cfg.Rt || 50, tripped: false };
    el('rect', { x: 150, y: 40, width: 90, height: 90, rx: 8, fill: '#b8c2cc', stroke: 'var(--scene-trait)', 'stroke-width': 3 }, S.layers.back);
    S.text(195, 32, 'Lave-linge (masse métallique)', 'small', S.layers.back);
    CC.icon('perso', 290, 120, 1.3, S.layers.parts);
    el('line', { x1: 240, y1: 90, x2: 276, y2: 104, stroke: 'var(--scene-trait)', 'stroke-width': 3 }, S.layers.parts);
    el('line', { x1: 0, y1: 190, x2: 360, y2: 190, stroke: 'var(--doux)', 'stroke-width': 2 }, S.layers.back);
    const peLine = el('path', { d: 'M195 130 L195 175 L120 175 L120 190', stroke: '#1fa55a', 'stroke-width': 4, fill: 'none' }, S.layers.parts);
    const spark = el('text', { x: 160, y: 70, style: 'font-size:22px', text: '⚡' }, S.layers.top);
    const fpe = new Flow(S.svg, 'M195 130 L195 175 L120 175 L120 200', { layer: S.layers.mid, color: '#1fa55a' });
    const fbody = new Flow(S.svg, 'M240 90 L276 104 L290 150 L290 190', { layer: S.layers.mid, color: '#e5372c' });
    function calc() {
      if (!st.fault || st.tripped) return { Uc: 0, Ibody: 0, Ifault: 0 };
      const Rbody = 1000, Rsrc = 10;
      if (st.pe) { const If = 230 / (st.Rt + Rsrc); const Uc = If * st.Rt; return { Uc: Math.min(230, Uc), Ibody: Uc / (Rbody + 1000), Ifault: If }; }
      const Ib = 230 / (Rbody + 1000 + Rsrc); return { Uc: 230 * 0.5, Ibody: Ib, Ifault: Ib };
    }
    function update() {
      let c = calc();
      if (st.fault && st.diff && !st.tripped && c.Ifault >= 0.03) { st.tripped = true; c = calc(); }
      peLine.style.display = st.pe ? '' : 'none'; spark.style.display = st.fault ? '' : 'none';
      fpe.setVisible(st.pe && st.fault && !st.tripped); fpe.setSpeed(-120);
      fbody.setVisible(c.Ibody > 0.001); fbody.setSpeed(-60);
      const danger = c.Ibody >= 0.01;
      S.chips([{ text: st.tripped ? 'Différentiel déclenché : plus de danger' : st.fault ? 'Défaut : phase en contact avec la carcasse' : 'Pas de défaut' }, { text: `Courant dans le corps ≈ ${fmt(c.Ibody * 1000, 0)} mA`, cls: danger ? 'ko' : 'ok' }, st.pe && st.fault && !st.tripped ? { text: `Tension de contact ≈ ${fmt(c.Uc, 0)} V`, cls: c.Uc > 50 ? 'ko' : '' } : null]);
      S.changed();
    }
    S.seg({ id: 'pe', label: 'Masse reliée à la terre (PE)', options: [{ v: 0, label: 'Non' }, { v: 1, label: 'Oui' }], value: st.pe ? 1 : 0 }, v => { st.pe = !!v; st.tripped = false; update(); });
    S.seg({ id: 'diff', label: 'Différentiel 30 mA en amont', options: [{ v: 0, label: 'Absent' }, { v: 1, label: 'Présent' }], value: st.diff ? 1 : 0 }, v => { st.diff = !!v; st.tripped = false; update(); });
    S.button({ id: 'fault', label: '⚡ Provoquer le défaut (fictif)' }, () => { st.fault = true; update(); });
    S.button({ id: 'reset', label: 'Réparer / réarmer' }, () => { st.fault = false; st.tripped = false; update(); });
    update();
    S.say('Modèle simplifié (schéma TT, terre 50 Ω, corps 1 000 Ω + contact au sol 1 000 Ω).');
    return { state: () => Object.assign({ pe: st.pe, diff: st.diff, fault: st.fault, tripped: st.tripped }, calc()) };
  };

  /* --- Liaison équipotentielle d'une salle de bains --- */
  S_.equipot = function (root, cfg, api) {
    const S = CC.stage(root, Object.assign({ vb: '0 0 360 210' }, cfg), api);
    const items = [{ id: 'baignoire', label: 'Baignoire métallique', x: 70, y: 150 }, { id: 'eau', label: 'Canalisation d’eau', x: 180, y: 60 }, { id: 'chauffage', label: 'Radiateur à eau', x: 290, y: 110 }, { id: 'vidange', label: 'Vidange métallique', x: 150, y: 175 }];
    const st = { linked: {}, pick: null };
    el('rect', { x: 10, y: 10, width: 340, height: 190, rx: 10, class: 'sv-fill' }, S.layers.back);
    const box = el('rect', { x: 300, y: 20, width: 44, height: 30, rx: 4, fill: '#1fa55a' }, S.layers.parts); S.text(322, 40, 'PE', 'small', S.layers.parts);
    const links = el('g', null, S.layers.back);
    items.forEach(it => {
      const g = el('g', { transform: `translate(${it.x},${it.y})` }, S.layers.parts);
      el('circle', { r: 16, fill: '#b8c2cc', stroke: 'var(--scene-trait)', 'stroke-width': 2 }, g);
      el('text', { y: 30, 'text-anchor': 'middle', class: 'sv-text small', text: it.label }, g);
      el('rect', { x: -40, y: -20, width: 80, height: 56, class: 'hit' }, g);
      S.tap(g, it.id, () => { st.linked[it.id] = !st.linked[it.id]; st.pick = it.id; draw(); });
    });
    function draw() {
      links.innerHTML = '';
      items.forEach(it => { if (st.linked[it.id]) el('path', { d: `M${it.x} ${it.y} L322 50`, stroke: '#1fa55a', 'stroke-width': 3, fill: 'none' }, links); });
      const n = items.filter(it => st.linked[it.id]).length;
      S.chips([{ text: `${n}/${items.length} éléments reliés` }, { text: n === items.length ? 'Tous au même potentiel : pas de tension dangereuse entre eux' : 'Une différence de potentiel reste possible', cls: n === items.length ? 'ok' : 'ko' }]);
      S.changed();
    }
    draw();
    S.say('Touche chaque élément conducteur pour le relier au conducteur de protection (liaison équipotentielle).');
    return { state: () => ({ linked: Object.assign({}, st.linked), all: items.every(it => st.linked[it.id]) }) };
  };

  /* --- Schémas de liaison à la terre --- */
  const SLT = {
    TT: { n: 'TT', desc: 'Neutre du transformateur à la terre ; masses à une terre locale. Défaut : courant faible (quelques ampères) → coupure par le différentiel.', If: 'quelques A', prot: 'Différentiel', where: 'Logements alimentés par le réseau public BT' },
    TN: { n: 'TN', desc: 'Neutre à la terre ; masses reliées au neutre (PE ou PEN). Défaut = court-circuit franc → coupure par le disjoncteur ou le fusible.', If: 'des centaines d’A', prot: 'Disjoncteur / fusible (court-circuit)', where: 'Industrie avec poste de transformation privé' },
    IT: { n: 'IT', desc: 'Neutre isolé (ou impédant) ; masses à la terre. Un premier défaut ne provoque presque aucun courant : on continue de fonctionner, un contrôleur permanent d’isolement signale le défaut.', If: '≈ 0 au premier défaut', prot: 'Contrôleur permanent d’isolement (1er défaut), puis disjoncteur (2e défaut)', where: 'Hôpitaux (blocs), industries où la continuité est vitale' }
  };
  S_.slt = function (root, cfg, api) {
    const S = CC.stage(root, Object.assign({ vb: '0 0 360 220' }, cfg), api);
    const st = { s: cfg.s || 'TT', fault: false };
    const g = el('g', null, S.layers.parts);
    let fl = null;
    function draw() {
      g.innerHTML = ''; if (fl) { fl.remove(); fl = null; }
      const T = SLT[st.s];
      // transformateur
      el('circle', { cx: 50, cy: 70, r: 22, class: 'sv-fill' }, g); el('text', { x: 50, y: 74, 'text-anchor': 'middle', class: 'sv-text small', text: 'Transfo' }, g);
      el('path', { d: 'M72 60 L320 60 M72 80 L320 80', stroke: '#8a5a2b', 'stroke-width': 3, fill: 'none' }, g);
      el('path', { d: 'M50 92 L50 110', stroke: 'var(--scene-trait)', 'stroke-width': 3, fill: 'none' }, g);
      if (st.s !== 'IT') el('path', { d: 'M50 110 L50 170', stroke: '#2e6fd8', 'stroke-width': 3, fill: 'none' }, g);
      else el('text', { x: 50, y: 140, 'text-anchor': 'middle', class: 'sv-text small', text: 'isolé' }, g);
      const earth = (x, y) => { el('line', { x1: x - 14, y1: y, x2: x + 14, y2: y, class: 'sv-stroke' }, g); el('line', { x1: x - 9, y1: y + 6, x2: x + 9, y2: y + 6, class: 'sv-stroke' }, g); el('line', { x1: x - 4, y1: y + 12, x2: x + 4, y2: y + 12, class: 'sv-stroke' }, g); };
      if (st.s !== 'IT') earth(50, 170);
      // récepteur
      el('rect', { x: 230, y: 100, width: 80, height: 50, rx: 6, fill: '#b8c2cc', stroke: 'var(--scene-trait)', 'stroke-width': 2 }, g); el('text', { x: 270, y: 130, 'text-anchor': 'middle', class: 'sv-text small', text: 'Masse' }, g);
      el('path', { d: 'M270 80 L270 100', stroke: '#8a5a2b', 'stroke-width': 3 }, g);
      if (st.s === 'TN') { el('path', { d: 'M270 150 L270 190 L120 190 L120 110 L50 110', stroke: '#1fa55a', 'stroke-width': 3, fill: 'none' }, g); }
      else { el('path', { d: 'M270 150 L270 170', stroke: '#1fa55a', 'stroke-width': 3, fill: 'none' }, g); earth(270, 170); }
      el('path', { d: 'M75 200 Q170 215 260 190', stroke: 'var(--doux)', 'stroke-dasharray': '4 4', fill: 'none' }, g);
      el('text', { x: 170, y: 214, 'text-anchor': 'middle', class: 'sv-text small', text: st.s === 'TN' ? '' : 'retour par le sol' }, g);
      if (st.fault) {
        el('text', { x: 248, y: 96, style: 'font-size:18px', text: '⚡' }, g);
        if (st.s === 'TN') fl = new Flow(S.svg, 'M72 60 L270 60 L270 150 L270 190 L120 190 L120 110 L50 110', { layer: S.layers.mid, color: '#e5372c' });
        else if (st.s === 'TT') fl = new Flow(S.svg, 'M72 60 L270 60 L270 170 Q170 215 75 200 L50 170 L50 110', { layer: S.layers.mid, color: '#e5372c' });
        if (fl) fl.setSpeed(st.s === 'TN' ? -220 : -60);
      }
      S.chips([{ text: 'Schéma ' + T.n }, { text: 'Courant de défaut : ' + T.If }, { text: 'Protection : ' + T.prot }]);
      S.say(T.desc + ' Usage : ' + T.where + '.');
      S.changed();
    }
    S.seg({ id: 's', label: 'Schéma de liaison à la terre', options: Object.keys(SLT).map(k => ({ v: k, label: k })), value: st.s }, v => { st.s = v; draw(); });
    S.seg({ id: 'fault', label: 'Défaut d’isolement', options: [{ v: 0, label: 'Aucun' }, { v: 1, label: 'Phase à la masse (fictif)' }], value: 0 }, v => { st.fault = !!v; draw(); });
    draw();
    return { state: () => ({ s: st.s, fault: st.fault }) };
  };

  /* --- Recherche d'anomalies sur un dessin (générique) ---
     cfg : { svg, vb, spots: [{ id, x, y, r, bad, info }] } */
  S_.spot = function (root, cfg, api) {
    const S = CC.stage(root, Object.assign({ vb: cfg.vb || '0 0 360 230' }, cfg), api);
    const st = { found: [], wrong: [] };
    const bg = el('g', null, S.layers.back); bg.innerHTML = cfg.svg;
    const marks = el('g', { 'pointer-events': 'none' }, S.layers.top);
    cfg.spots.forEach(sp => {
      const g = el('g', null, S.layers.parts);
      el('circle', { cx: sp.x, cy: sp.y, r: sp.r || 18, class: 'hit' }, g);
      S.tap(g, sp.id, () => {
        if (sp.bad) { if (!st.found.includes(sp.id)) st.found.push(sp.id); } else if (!st.wrong.includes(sp.id)) st.wrong.push(sp.id);
        marks.innerHTML = '';
        cfg.spots.forEach(s2 => { if (st.found.includes(s2.id) || st.wrong.includes(s2.id)) { el('circle', { cx: s2.x, cy: s2.y, r: (s2.r || 18), fill: 'none', stroke: s2.bad ? '#e5372c' : '#1fa55a', 'stroke-width': 4 }, marks); } });
        S.say((sp.bad ? '❌ Anomalie : ' : '✅ Conforme : ') + sp.info);
        draw();
      });
    });
    const nBad = cfg.spots.filter(s => s.bad).length;
    function draw() { S.chips([{ text: `Anomalies trouvées : ${st.found.length}/${nBad}`, cls: st.found.length === nBad ? 'ok' : '' }]); S.changed(); }
    draw();
    return { state: () => ({ found: st.found.slice(), wrong: st.wrong.slice(), all: st.found.length === nBad }) };
  };

  /* --- Aimant et boussoles : lignes de champ --- */
  S_.aimant = function (root, cfg, api) {
    const S = CC.stage(root, Object.assign({ vb: '0 0 360 220' }, cfg), api);
    const st = { flip: false, lines: true, cx: 290, cy: 60 };
    const lines = el('g', null, S.layers.back);
    const mag = el('g', { transform: 'translate(180,110)' }, S.layers.parts);
    const needles = [];
    for (let i = 0; i < 9; i++) { const a = i / 9 * 2 * Math.PI; needles.push({ x: 180 + Math.cos(a) * 110, y: 110 + Math.sin(a) * 75 }); }
    const ng = el('g', null, S.layers.top);
    function field(x, y) { // dipôle simplifié : deux charges magnétiques
      const p = st.flip ? -1 : 1; let bx = 0, by = 0;
      [[180 + 40 * p, 1], [180 - 40 * p, -1]].forEach(([qx, q]) => { const dx = x - qx, dy = y - 110, r = Math.max(10, Math.hypot(dx, dy)); bx += q * dx / r ** 3; by += q * dy / r ** 3; });
      return Math.atan2(by, bx);
    }
    function draw() {
      mag.innerHTML = '';
      const nR = st.flip ? -1 : 1;
      el('rect', { x: -50, y: -14, width: 50, height: 28, fill: nR > 0 ? '#2e6fd8' : '#e5372c' }, mag); el('rect', { x: 0, y: -14, width: 50, height: 28, fill: nR > 0 ? '#e5372c' : '#2e6fd8' }, mag);
      el('text', { x: -25, y: 5, 'text-anchor': 'middle', style: 'font:700 13px sans-serif', fill: '#fff', text: nR > 0 ? 'S' : 'N' }, mag); el('text', { x: 25, y: 5, 'text-anchor': 'middle', style: 'font:700 13px sans-serif', fill: '#fff', text: nR > 0 ? 'N' : 'S' }, mag);
      lines.innerHTML = '';
      if (st.lines) for (let k = 1; k <= 3; k++) { const ry = 18 * k + 8, rx = 40 + 22 * k; el('ellipse', { cx: 180, cy: 110 - ry, rx, ry, fill: 'none', stroke: 'var(--ligne)', 'stroke-width': 2 }, lines); el('ellipse', { cx: 180, cy: 110 + ry, rx, ry, fill: 'none', stroke: 'var(--ligne)', 'stroke-width': 2 }, lines); }
      ng.innerHTML = '';
      needles.concat([{ x: st.cx, y: st.cy, big: true }]).forEach(n => {
        const a = field(n.x, n.y) * 180 / Math.PI, s = n.big ? 1.4 : 1;
        const g = el('g', { transform: `translate(${n.x},${n.y}) rotate(${a}) scale(${s})` }, ng);
        el('circle', { r: 11, fill: 'var(--carte)', stroke: 'var(--scene-trait)' }, g);
        el('path', { d: 'M0 -3 L9 0 L0 3 Z', fill: '#e5372c' }, g); el('path', { d: 'M0 -3 L-9 0 L0 3 Z', fill: '#2e6fd8' }, g);
      });
      S.chips([{ text: 'Les boussoles s’alignent sur le champ' }, { text: 'Le champ sort par le pôle Nord et rentre par le pôle Sud' }]);
      S.changed();
    }
    S.slider({ id: 'cx', label: 'Déplacer la grande boussole', min: 30, max: 330, step: 10, value: st.cx }, v => { st.cx = v; draw(); });
    S.seg({ id: 'flip', label: 'Aimant', options: [{ v: 0, label: 'Normal' }, { v: 1, label: 'Retourné' }], value: 0 }, v => { st.flip = !!v; draw(); });
    S.seg({ id: 'lines', label: 'Lignes de champ', options: [{ v: 1, label: 'Afficher' }, { v: 0, label: 'Masquer' }], value: 1 }, v => { st.lines = !!v; draw(); });
    draw();
    return { state: () => ({ flip: st.flip, cx: st.cx }) };
  };

  /* --- Électroaimant : courant, nombre de spires, noyau de fer --- */
  S_.electroaimant = function (root, cfg, api) {
    const S = CC.stage(root, Object.assign({ vb: '0 0 360 210' }, cfg), api);
    const st = { I: cfg.I ?? 0, N: 100, core: false };
    const coil = el('g', null, S.layers.parts);
    const core = el('rect', { x: 90, y: 92, width: 120, height: 26, rx: 4, fill: '#7a7f86' }, S.layers.back);
    const clips = [0, 1, 2, 3, 4].map(i => el('path', { d: '', fill: 'none', stroke: '#9aa0a6', 'stroke-width': 3 }, S.layers.top));
    const fl = new Flow(S.svg, 'M40 170 L40 105 L90 105 M210 105 L320 105 L320 170', { layer: S.layers.mid });
    el('path', { d: 'M40 170 L40 105 L90 105 M210 105 L320 105 L320 170 L40 170', class: 'sv-wire thin' }, S.layers.back);
    const force = () => st.I * st.N / 100 * (st.core ? 8 : 1); // unité arbitraire
    function draw() {
      coil.innerHTML = ''; const k = clamp(Math.round(st.N / 25), 2, 16);
      for (let i = 0; i < k; i++) el('ellipse', { cx: 95 + i * (110 / k), cy: 105, rx: 6, ry: 22, fill: 'none', stroke: '#c8743a', 'stroke-width': 3 }, coil);
      core.style.display = st.core ? '' : 'none';
      const F = force(), n = clamp(Math.floor(F / 3), 0, 5);
      clips.forEach((c, i) => { const x = 230 + i * 18, attracted = i < n, y = attracted ? 130 : 185; c.setAttribute('d', `M${x} ${y} l0 -14 a4 4 0 0 1 8 0 l0 10`); });
      fl.setSpeed(-clamp(st.I * 40, st.I > 0 ? 12 : 0, 220));
      S.chips([{ text: `I = ${fmt(st.I, 1)} A` }, { text: `${st.N} spires` }, { text: st.core ? 'Noyau de fer : champ renforcé' : 'Sans noyau' }, { text: `Attraction : ${n} trombone${n > 1 ? 's' : ''}`, cls: n ? 'ok' : '' }]);
      S.changed();
    }
    S.slider({ id: 'I', label: 'Courant dans la bobine', min: 0, max: 5, step: 0.5, value: st.I, unit: 'A' }, v => { st.I = v; draw(); });
    S.slider({ id: 'N', label: 'Nombre de spires', min: 50, max: 400, step: 50, value: st.N }, v => { st.N = v; draw(); });
    S.seg({ id: 'core', label: 'Noyau de fer doux', options: [{ v: 0, label: 'Sans' }, { v: 1, label: 'Avec' }], value: 0 }, v => { st.core = !!v; draw(); });
    draw();
    return { state: () => ({ I: st.I, N: st.N, core: st.core, F: force(), clips: clamp(Math.floor(force() / 3), 0, 5) }) };
  };

  /* --- Induction : un aimant qui bouge dans une bobine --- */
  S_.induction = function (root, cfg, api) {
    const S = CC.stage(root, Object.assign({ vb: '0 0 360 200' }, cfg), api);
    const st = { mode: 'fixe', sp: 1, maxU: 0 };
    for (let i = 0; i < 8; i++) el('ellipse', { cx: 200 + i * 10, cy: 90, rx: 6, ry: 30, fill: 'none', stroke: '#c8743a', 'stroke-width': 3 }, S.layers.parts);
    el('path', { d: 'M200 120 L200 160 L100 160 M270 120 L270 175 L100 175', class: 'sv-wire thin' }, S.layers.back);
    el('circle', { cx: 70, cy: 165, r: 26, class: 'sv-fill' }, S.layers.parts);
    const needle = el('line', { x1: 70, y1: 180, x2: 70, y2: 146, stroke: 'var(--rouge)', 'stroke-width': 3 }, S.layers.top);
    const mag = el('g', null, S.layers.top);
    el('rect', { x: 0, y: -10, width: 30, height: 20, fill: '#e5372c' }, mag); el('rect', { x: 30, y: -10, width: 30, height: 20, fill: '#2e6fd8' }, mag);
    let t = 0, x = 120, prev = 120;
    CC.anim(dt => {
      t += dt;
      if (st.mode === 'fixe') x = 120; else x = 150 + Math.sin(t * st.sp * 2) * 70;
      const v = dt ? (x - prev) / dt : 0; prev = x;
      const inside = clamp(1 - Math.abs(x + 30 - 235) / 120, 0, 1);
      const U = -v * inside * 0.02;
      st.maxU = Math.max(st.maxU * 0.995, Math.abs(U));
      mag.setAttribute('transform', `translate(${x},90)`);
      const a = clamp(U * 20, -60, 60) * Math.PI / 180; needle.setAttribute('x2', 70 + Math.sin(a) * 34); needle.setAttribute('y2', 180 - Math.cos(a) * 34);
    });
    function info() { S.chips([{ text: st.mode === 'fixe' ? 'Aimant immobile : aucune tension' : 'Aimant en mouvement : tension induite' }, { text: 'Plus vite → plus de tension' }]); S.changed(); }
    S.seg({ id: 'mode', label: 'Aimant', options: [{ v: 'fixe', label: 'Immobile' }, { v: 'va', label: 'En mouvement' }], value: 'fixe' }, v => { st.mode = v; info(); });
    S.slider({ id: 'sp', label: 'Vitesse du mouvement', min: 0.5, max: 3, step: 0.5, value: 1 }, v => { st.sp = v; info(); });
    info();
    return { state: () => ({ mode: st.mode, sp: st.sp }) };
  };

  /* --- Force de Laplace : un conducteur parcouru par un courant dans un champ magnétique --- */
  S_.laplace = function (root, cfg, api) {
    const S = CC.stage(root, Object.assign({ vb: '0 0 360 200' }, cfg), api);
    const st = { I: 0, dir: 1, Bdir: 1 };
    el('rect', { x: 120, y: 20, width: 120, height: 40, fill: '#e5372c' }, S.layers.back); el('rect', { x: 120, y: 140, width: 120, height: 40, fill: '#2e6fd8' }, S.layers.back);
    S.text(180, 45, '', 'big', S.layers.back).id = 'np';
    const bar = el('line', { x1: 100, y1: 100, x2: 260, y2: 100, stroke: '#c8743a', 'stroke-width': 8, 'stroke-linecap': 'round' }, S.layers.parts);
    const arrow = el('path', { fill: 'var(--vert)' }, S.layers.top);
    let off = 0;
    CC.anim(dt => { const target = st.I * st.dir * st.Bdir * 6; off += (target - off) * Math.min(1, dt * 4); bar.setAttribute('y1', 100); bar.setAttribute('y2', 100); bar.setAttribute('transform', `translate(${off},0)`); });
    function draw() {
      const F = st.I * st.dir * st.Bdir;
      arrow.setAttribute('d', F === 0 ? '' : F > 0 ? 'M280 90 l30 10 l-30 10 z' : 'M80 90 l-30 10 l30 10 z');
      root.querySelector('#np') && (root.querySelector('#np').textContent = '');
      S.chips([{ text: `I = ${st.I} A` }, { text: `Courant ${st.dir > 0 ? '→' : '←'}` }, { text: `Champ ${st.Bdir > 0 ? 'vers le bas' : 'vers le haut'}` }, { text: F === 0 ? 'Aucune force' : 'Force : la barre se déplace', cls: F ? 'ok' : '' }]);
      S.changed();
    }
    S.slider({ id: 'I', label: 'Courant dans la barre', min: 0, max: 5, step: 1, value: 0, unit: 'A' }, v => { st.I = v; draw(); });
    S.seg({ id: 'dir', label: 'Sens du courant', options: [{ v: 1, label: '→' }, { v: -1, label: '←' }], value: 1 }, v => { st.dir = v; draw(); });
    S.seg({ id: 'Bdir', label: 'Aimant', options: [{ v: 1, label: 'Nord en haut' }, { v: -1, label: 'Nord en bas' }], value: 1 }, v => { st.Bdir = v; draw(); });
    draw();
    S.say('Un courant dans un champ magnétique subit une force : c’est le principe de tous les moteurs électriques.');
    return { state: () => ({ I: st.I, dir: st.dir, Bdir: st.Bdir, F: st.I * st.dir * st.Bdir }) };
  };
})();
