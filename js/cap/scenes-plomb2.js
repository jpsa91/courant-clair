/* Formations Plomberie, Climatisation et Artisan — animations : pertes de charge, dilatation, brasage, dureté de l'eau,
   légionelles, retour d'eau, pompe de relevage, vase d'expansion, radiateurs, loi d'eau, déperditions,
   circuit frigorifique, manomètres, tirage au vide, COP, prix de l'heure, seuils, trésorerie, maison plomberie. */
(function () {
  'use strict';
  const { el, fmt, clamp, Flow } = CC;
  const S_ = CC.scenes;
  const pipe = (S, d, w) => { el('path', { d, class: 'sv-pipe', style: `stroke-width:${w || 16}` }, S.layers.back); el('path', { d, class: 'sv-pipe-in', style: `stroke-width:${(w || 16) - 6}` }, S.layers.back); };
  const heat = t => { const k = clamp((t - 10) / 60, 0, 1); return `rgb(${60 + 180 * k | 0},${150 - 70 * k | 0},${230 - 180 * k | 0})`; };

  /* --- Vitesse et pertes de charge dans un tube lisse (formule de Blasius, eau à 20 °C) --- */
  const pdc = (Q, D, L) => { const q = Q / 60000, d = D / 1000, v = q / (Math.PI * d * d / 4), Re = Math.max(1, v * d / 1e-6), lam = Re < 2300 ? 64 / Re : 0.3164 * Math.pow(Re, -0.25); return { v, dp: lam * L / d * 1000 * v * v / 2 / 1e5 }; };
  CC.pdc = pdc;
  S_.pertes = function (root, cfg, api) {
    const S = CC.stage(root, Object.assign({ vb: '0 0 360 150' }, cfg), api);
    const st = { Q: cfg.Q || 12, D: cfg.D || 10, L: cfg.L || 15 };
    const g = el('g', null, S.layers.back); const fl = new Flow(S.svg, 'M20 70 L340 70', { layer: S.layers.mid, kind: 'drop' });
    const msg = S.text(180, 135, '', 'small');
    const calc = () => { const r = pdc(st.Q, st.D, st.L); return Object.assign(r, { ok: r.v <= 2 && r.dp <= 1 }); };
    function draw() {
      const r = calc(); g.innerHTML = '';
      el('path', { d: 'M20 70 L340 70', class: 'sv-pipe', style: `stroke-width:${st.D * 1.7 + 8}` }, g); el('path', { d: 'M20 70 L340 70', class: 'sv-pipe-in', style: `stroke-width:${st.D * 1.7}` }, g);
      fl.setSpeed(clamp(r.v * 60, 8, 260));
      msg.textContent = r.v > 2 ? 'Trop rapide : bruit, usure, coups de bélier' : r.dp > 1 ? 'Trop de pression perdue en route' : 'Vitesse et perte raisonnables';
      S.chips([{ text: `Vitesse ${fmt(r.v, 1)} m/s`, cls: r.v > 2 ? 'ko' : 'ok' }, { text: `Pression perdue ${fmt(r.dp, 2)} bar`, cls: r.dp > 1 ? 'ko' : 'ok' }]);
      S.changed();
    }
    S.slider({ id: 'Q', label: 'Débit', min: 3, max: 40, step: 1, value: st.Q, unit: 'L/min' }, v => { st.Q = v; draw(); });
    S.seg({ id: 'D', label: 'Diamètre intérieur', options: [10, 12, 14, 16, 20, 26].map(v => ({ v, label: v + ' mm' })), value: st.D }, v => { st.D = v; draw(); });
    S.slider({ id: 'L', label: 'Longueur', min: 5, max: 60, step: 5, value: st.L, unit: 'm' }, v => { st.L = v; draw(); });
    draw(); S.say('Modèle : tube lisse et droit, sans coudes. Repère de confort utilisé ici : 2 m/s au plus.');
    return { state: () => Object.assign({ Q: st.Q, D: st.D, L: st.L }, calc()) };
  };

  /* --- Dilatation des tubes (coefficients du calepin CAPEB/CSTB) --- */
  const ALPHA = { cuivre: ['Cuivre', 0.017], per: ['PER', 0.15], multi: ['Multicouche', 0.025], pvc: ['PVC pression', 0.08] };
  S_.dilat = function (root, cfg, api) {
    const S = CC.stage(root, Object.assign({ vb: '0 0 360 160' }, cfg), api);
    const st = { mat: cfg.mat || 'per', L: cfg.L || 10, dT: 0, lyre: false };
    const g = el('g', null, S.layers.parts);
    const dl = () => ALPHA[st.mat][1] * st.dT * st.L;
    function draw() {
      const d = dl(), sag = st.lyre ? 0 : Math.min(45, d * 0.6); g.innerHTML = '';
      [20, 340].forEach(x => el('rect', { x: x - 8, y: 50, width: 16, height: 50, fill: '#8a8a80' }, g));
      const path = st.lyre ? `M28 75 L150 75 L150 ${40 + d * .1} L210 ${40 + d * .1} L210 75 L332 75` : `M28 75 Q180 ${75 + sag * 2} 332 75`;
      el('path', { d: path, fill: 'none', stroke: heat(10 + st.dT), 'stroke-width': 12, 'stroke-linejoin': 'round' }, g);
      S.text(180, 150, st.lyre ? 'La lyre (ou un changement de direction) absorbe l’allongement' : d > 15 ? 'Tube bloqué : il se tord, tire sur les raccords et claque' : 'Allongement faible', 'small', g);
      S.chips([{ text: `ΔL = ${ALPHA[st.mat][1]} × ${st.dT} × ${st.L}`.replace('.', ',') }, { text: `= ${fmt(d, 1)} mm`, cls: d > 15 && !st.lyre ? 'ko' : 'ok' }]); S.changed();
    }
    S.seg({ id: 'mat', label: 'Matériau', options: Object.keys(ALPHA).map(k => ({ v: k, label: ALPHA[k][0] })), value: st.mat }, v => { st.mat = v; draw(); });
    S.slider({ id: 'dT', label: 'Échauffement du tube', min: 0, max: 60, step: 5, value: 0, unit: '°C' }, v => { st.dT = v; draw(); });
    S.slider({ id: 'L', label: 'Longueur droite', min: 2, max: 20, step: 1, value: st.L, unit: 'm' }, v => { st.L = v; draw(); });
    S.seg({ id: 'lyre', label: 'Lyre de dilatation', options: [{ v: 0, label: 'Sans' }, { v: 1, label: 'Avec' }], value: 0 }, v => { st.lyre = !!v; draw(); });
    draw();
    return { state: () => ({ mat: st.mat, L: st.L, dT: st.dT, lyre: st.lyre, dl: dl() }) };
  };

  /* --- Brasage capillaire du cuivre --- */
  S_.brasage = function (root, cfg, api) {
    const S = CC.stage(root, Object.assign({ vb: '0 0 360 170' }, cfg), api);
    const st = { prep: false, flux: false, T: 20, kind: cfg.kind || 'tendre', done: null };
    const RG = { tendre: [230, 300, 'étain-cuivre ou étain-argent'], fort: [600, 750, 'cuivre-phosphore ou argent'] };
    const g = el('g', null, S.layers.parts);
    function draw() {
      const [a, b] = RG[st.kind], k = clamp((st.T - 100) / 700, 0, 1); g.innerHTML = '';
      const col = `rgb(${200 + 55 * k | 0},${116 + (k > .6 ? -40 : 0) | 0},${58 + 10 * k | 0})`;
      el('rect', { x: 20, y: 70, width: 170, height: 30, fill: col, stroke: 'var(--scene-trait)' }, g); el('rect', { x: 170, y: 62, width: 60, height: 46, fill: col, stroke: 'var(--scene-trait)', 'stroke-width': 2 }, g); el('rect', { x: 210, y: 70, width: 130, height: 30, fill: col, stroke: 'var(--scene-trait)' }, g);
      if (st.prep) el('rect', { x: 150, y: 70, width: 20, height: 30, fill: '#ffd9b0' }, g);
      if (st.T > 100) el('text', { x: 200, y: 140, 'text-anchor': 'middle', style: 'font-size:28px', text: '🔥' }, g);
      if (st.done === 'ok') el('path', { d: 'M168 60 L168 110 M232 60 L232 110', stroke: '#e9eef3', 'stroke-width': 5 }, g);
      S.text(180, 30, `Brasage ${st.kind} : ${RG[st.kind][2]}`, 'small', g);
      S.chips([{ text: `Température ${st.T} °C`, cls: st.T >= a && st.T <= b ? 'ok' : '' }, { text: st.prep ? 'Tube ébavuré et décapé' : 'Tube brut', cls: st.prep ? 'ok' : 'ko' }, st.done ? { text: st.done === 'ok' ? 'Joint étanche' : 'Joint raté', cls: st.done } : null]); S.changed();
    }
    S.seg({ id: 'kind', label: 'Procédé', options: [{ v: 'tendre', label: 'Tendre (étain)' }, { v: 'fort', label: 'Fort' }], value: st.kind }, v => { st.kind = v; st.done = null; draw(); });
    S.button({ id: 'prep', label: '1. Ébavurer et décaper' }, () => { st.prep = true; draw(); });
    S.button({ id: 'flux', label: '2. Décapant (flux)' }, () => { st.flux = true; S.say('Flux appliqué sur le tube.'); draw(); });
    S.slider({ id: 'T', label: 'Chauffe (chalumeau)', min: 20, max: 900, step: 10, value: 20, unit: '°C' }, v => { st.T = v; st.done = null; draw(); });
    S.button({ id: 'apport', label: '3. Apporter la brasure' }, () => {
      const [a, b] = RG[st.kind];
      const why = !st.prep ? 'le tube est sale : la brasure ne mouille pas.' : !st.flux ? 'sans décapant, l’oxyde empêche la brasure de couler.' : st.T < a ? 'trop froid : la brasure fait des boules et n’entre pas.' : st.T > b ? 'trop chaud : le flux brûle et le métal s’abîme.' : '';
      st.done = why ? 'ko' : 'ok'; S.say(why ? '❌ Joint raté : ' + why : '✅ La brasure est aspirée tout autour par capillarité. Laisser refroidir sans bouger, puis rincer.'); draw();
    });
    draw();
    return { state: () => ({ kind: st.kind, prep: st.prep, flux: st.flux, T: st.T, done: st.done }) };
  };

  /* --- Dureté de l'eau et adoucisseur --- */
  S_.durete = function (root, cfg, api) {
    const S = CC.stage(root, Object.assign({ vb: '0 0 360 150' }, cfg), api);
    const st = { th: cfg.th || 35, by: 0, T: 60 };
    const g = el('g', null, S.layers.parts), out = () => st.th * st.by / 100, tart = () => clamp((out() - 8) * (st.T - 40) / 900, 0, 1);
    function draw() {
      g.innerHTML = ''; const o = out(), k = tart();
      el('circle', { cx: 270, cy: 75, r: 48, fill: '#d9b48a', stroke: 'var(--scene-trait)', 'stroke-width': 3 }, g); el('circle', { cx: 270, cy: 75, r: 42 * (1 - k * .75), fill: '#4fc3f7' }, g);
      S.text(270, 140, 'Tuyau d’eau chaude après quelques années', 'small', g);
      el('rect', { x: 40, y: 30, width: 60, height: 95, rx: 10, class: 'sv-fill' }, g); S.text(70, 80, 'Adoucisseur', 'small', g);
      S.chips([{ text: `Eau du réseau ${st.th} °f` }, { text: `Après mélange ${fmt(o, 0)} °f`, cls: o >= 8 && o <= 15 ? 'ok' : 'ko' }, { text: o < 8 ? 'Trop douce : corrosion possible' : o > 15 ? 'Entartrage' : 'Bon réglage' }]); S.changed();
    }
    S.slider({ id: 'th', label: 'Dureté du réseau (TH)', min: 5, max: 50, step: 5, value: st.th, unit: '°f' }, v => { st.th = v; draw(); });
    S.slider({ id: 'by', label: 'Part d’eau dure laissée (mitigeage)', min: 0, max: 100, step: 5, value: 0, unit: '%' }, v => { st.by = v; draw(); });
    S.slider({ id: 'T', label: 'Température de l’eau chaude', min: 45, max: 75, step: 5, value: 60, unit: '°C' }, v => { st.T = v; draw(); });
    draw(); S.say('L’adoucisseur sort une eau à 0 °f ; on y remélange un peu d’eau du réseau. Repère courant : 8 à 15 °f.');
    return { state: () => ({ th: st.th, by: st.by, out: out(), T: st.T }) };
  };

  /* --- Légionelles et brûlures selon la température --- */
  S_.legio = function (root, cfg, api) {
    const S = CC.stage(root, Object.assign({ vb: '0 0 360 170' }, cfg), api);
    const st = { bal: cfg.bal || 45, rob: cfg.rob || 60 };
    const g = el('g', null, S.layers.parts); let t = 0; const bugs = Array.from({ length: 24 }, () => ({ x: 40 + Math.random() * 90, y: 40 + Math.random() * 95, p: Math.random() * 6 })), bg = el('g', null, S.layers.top);
    const lvl = T => T < 20 ? 0.1 : T < 25 ? 0.2 : T <= 45 ? 1 : T < 50 ? 0.5 : T < 55 ? 0.15 : 0;
    CC.anim(dt => { t += dt; bg.innerHTML = ''; const n = Math.round(24 * lvl(st.bal)); for (let i = 0; i < n; i++) { const b = bugs[i]; el('ellipse', { cx: b.x + Math.sin(t + b.p) * 6, cy: b.y + Math.cos(t * .8 + b.p) * 6, rx: 5, ry: 2.5, fill: '#5b8c3a' }, bg); } });
    function draw() {
      g.innerHTML = ''; el('rect', { x: 30, y: 25, width: 110, height: 125, rx: 26, fill: heat(st.bal), opacity: .55, stroke: 'var(--scene-trait)', 'stroke-width': 3 }, g); S.text(85, 18, 'Ballon ' + st.bal + ' °C', 'small', g);
      el('path', { d: 'M140 45 L250 45 L250 95', fill: 'none', stroke: heat(st.rob), 'stroke-width': 8 }, g); el('text', { x: 250, y: 130, 'text-anchor': 'middle', style: 'font-size:28px', text: st.rob > 50 ? '🔥' : '🚿' }, g); S.text(270, 40, 'Robinet de douche ' + st.rob + ' °C', 'small', g);
      S.chips([{ text: st.bal >= 55 ? 'Légionelles : pas de développement' : 'Légionelles : développement possible', cls: st.bal >= 55 ? 'ok' : 'ko' }, { text: st.rob <= 50 ? 'Pas de brûlure rapide' : 'Risque de brûlure', cls: st.rob <= 50 ? 'ok' : 'ko' }]); S.changed();
    }
    S.slider({ id: 'bal', label: 'Température du ballon', min: 30, max: 70, step: 5, value: st.bal, unit: '°C' }, v => { st.bal = v; draw(); });
    S.slider({ id: 'rob', label: 'Au robinet (après mitigeur thermostatique)', min: 35, max: 70, step: 1, value: st.rob, unit: '°C' }, v => { st.rob = v; draw(); });
    draw();
    return { state: () => ({ bal: st.bal, rob: st.rob, ok: st.bal >= 55 && st.rob <= 50 }) };
  };

  /* --- Retour d'eau : protection du réseau d'eau potable --- */
  S_.retour = function (root, cfg, api) {
    const S = CC.stage(root, Object.assign({ vb: '0 0 360 170' }, cfg), api);
    const st = { prot: 'rien', dep: false };
    pipe(S, 'M20 40 L340 40', 18); pipe(S, 'M180 40 L180 110', 14);
    el('rect', { x: 130, y: 108, width: 100, height: 50, rx: 6, fill: '#c9b15a', stroke: 'var(--scene-trait)', 'stroke-width': 2 }, S.layers.parts); S.text(180, 138, 'Eau polluée', 'small', S.layers.parts);
    S.text(60, 22, 'Réseau d’eau potable', 'small', S.layers.back); const pv = S.text(212, 80, '', 'small', S.layers.parts, 'start');
    const fn = new Flow(S.svg, 'M20 40 L180 40 L180 108', { layer: S.layers.mid, kind: 'drop' }), fb = new Flow(S.svg, 'M180 108 L180 40 L340 40', { layer: S.layers.mid, kind: 'drop', color: '#a8862a' });
    function draw() {
      const bad = st.dep && st.prot === 'rien';
      fn.setVisible(!st.dep); fn.setSpeed(st.dep ? 0 : 60); fb.setVisible(bad); fb.setSpeed(bad ? 70 : 0);
      pv.textContent = { rien: 'aucune protection', clapet: 'clapet anti-retour', disc: 'disconnecteur' }[st.prot];
      S.chips([{ text: st.dep ? 'Réseau en dépression' : 'Réseau sous pression' }, { text: bad ? 'L’eau polluée est aspirée dans le réseau !' : 'Réseau protégé', cls: bad ? 'ko' : 'ok' }]);
      S.say(st.dep ? (bad ? 'Un camion de pompiers tire sur le réseau : la pression chute et le tuyau aspire.' : 'L’organe de protection s’est fermé : rien ne remonte.') : 'Fonctionnement normal : l’eau va du réseau vers l’utilisation.'); S.changed();
    }
    S.seg({ id: 'prot', label: 'Protection posée', options: [{ v: 'rien', label: 'Aucune' }, { v: 'clapet', label: 'Clapet anti-retour' }, { v: 'disc', label: 'Disconnecteur' }], value: 'rien' }, v => { st.prot = v; draw(); });
    S.seg({ id: 'dep', label: 'Situation du réseau', options: [{ v: 0, label: 'Normale' }, { v: 1, label: 'Chute de pression' }], value: 0 }, v => { st.dep = !!v; draw(); });
    draw();
    return { state: () => ({ prot: st.prot, dep: st.dep, bad: st.dep && st.prot === 'rien' }) };
  };

  /* --- Pompe de relevage : flotteurs marche, arrêt, alarme --- */
  S_.relevage = function (root, cfg, api) {
    const S = CC.stage(root, Object.assign({ vb: '0 0 360 210' }, cfg), api);
    const st = { lvl: 20, inflow: 3, power: true, clapet: true, run: false, alarm: false, cycles: 0 };
    el('path', { d: 'M60 60 L60 195 L220 195 L220 60', fill: 'none', stroke: 'var(--scene-trait)', 'stroke-width': 5 }, S.layers.back);
    const w = el('rect', { x: 63, width: 154, fill: '#7fb3d5', opacity: .7 }, S.layers.back);
    pipe(S, 'M150 175 L150 25 L330 25', 14); S.text(300, 14, 'vers l’égout', 'small', S.layers.back);
    const pump = el('rect', { x: 130, y: 160, width: 40, height: 30, rx: 5, class: 'sv-fill' }, S.layers.parts); S.text(150, 180, 'P', 'small', S.layers.parts);
    const f = el('circle', { cx: 90, r: 9, fill: 'var(--jaune)', stroke: '#14140f' }, S.layers.top);
    [[150, 'arrêt'], [105, 'marche'], [75, 'alarme']].forEach(([y, t]) => { el('line', { x1: 222, y1: y, x2: 234, y2: y, class: 'sv-stroke' }, S.layers.back); S.text(238, y + 4, t, 'small', S.layers.back, 'start'); });
    const fl = new Flow(S.svg, 'M150 160 L150 25 L330 25', { layer: S.layers.mid, kind: 'drop' });
    const yL = () => 192 - st.lvl * 1.3; let last = '';
    CC.anim(dt => {
      st.lvl = clamp(st.lvl + st.inflow * dt * 3 - (st.run ? 26 * dt : 0) + (!st.run && !st.clapet && st.lvl < 45 ? 14 * dt : 0), 0, 100);
      if (st.power && st.lvl > 67 && !st.run) { st.run = true; st.cycles++; } if (st.lvl < 32 || !st.power) st.run = false; st.alarm = st.lvl > 90;
      w.setAttribute('y', yL()); w.setAttribute('height', 193 - yL()); f.setAttribute('cy', yL() - 4);
      const k = [st.run, st.alarm, st.power].join(); if (k !== last) { last = k; draw(); }
    });
    function draw() { fl.setSpeed(st.run ? 90 : 0); fl.setVisible(st.run); pump.style.fill = st.run ? 'var(--vert)' : ''; S.chips([{ text: st.run ? 'Pompe en marche' : 'Pompe à l’arrêt', cls: st.run ? 'ok' : '' }, st.alarm ? { text: '🚨 Alarme niveau haut', cls: 'ko' } : null, !st.clapet ? { text: 'Sans clapet : l’eau du tuyau redescend' } : null]); S.changed(); }
    S.slider({ id: 'inflow', label: 'Arrivée d’eaux usées', min: 0, max: 8, step: 1, value: st.inflow }, v => { st.inflow = v; });
    S.seg({ id: 'power', label: 'Alimentation électrique', options: [{ v: 1, label: 'Présente' }, { v: 0, label: 'Coupée' }], value: 1 }, v => { st.power = !!v; draw(); });
    S.seg({ id: 'clapet', label: 'Clapet anti-retour', options: [{ v: 1, label: 'Posé' }, { v: 0, label: 'Oublié' }], value: 1 }, v => { st.clapet = !!v; draw(); });
    draw();
    return { state: () => ({ run: st.run, alarm: st.alarm, power: st.power, clapet: st.clapet, cycles: st.cycles, lvl: st.lvl }) };
  };

  /* --- Vase d'expansion d'un circuit de chauffage (loi de Boyle, dilatation de l'eau) --- */
  const RT = [[10, 999.7], [20, 998.2], [30, 995.6], [40, 992.2], [50, 988], [60, 983.2], [70, 977.8], [80, 971.8]];
  const RHO = T => { for (let i = 1; i < RT.length; i++) if (T <= RT[i][0]) return RT[i - 1][1] + (RT[i][1] - RT[i - 1][1]) * (T - RT[i - 1][0]) / 10; return 971.8; };
  S_.vase = function (root, cfg, api) {
    const S = CC.stage(root, Object.assign({ vb: '0 0 360 190' }, cfg), api);
    const st = { T: 20, V: cfg.V || 120, vase: cfg.vase ?? 18, pre: cfg.pre ?? 1 };
    const P0 = 1.5, g = el('g', null, S.layers.parts);
    function calc() { // eau froide à 1,5 bar ; gaz : (pre+1)·V = (P+1)·Vg
      const Vg0 = st.vase * (st.pre + 1) / (P0 + 1), dV = Math.max(0, st.V * (RHO(10) / RHO(st.T) - 1)); const Vg = Math.min(st.vase, Vg0) - dV; const P = Vg <= 0.6 ? 9 : (Math.min(st.vase, Vg0) * (P0 + 1)) / Vg - 1; return { dV, P: Math.min(9, P), open: P > 3 };
    }
    function draw() {
      const c = calc(), k = clamp(1 - (st.vase ? (Math.min(st.vase, st.vase * (st.pre + 1) / 2.5) - c.dV) / st.vase : 0), 0, 1); g.innerHTML = '';
      el('rect', { x: 30, y: 50, width: 80, height: 90, rx: 8, fill: heat(st.T), stroke: 'var(--scene-trait)', 'stroke-width': 2 }, g); S.text(70, 100, st.T + ' °C', 'big', g); S.text(70, 42, 'Circuit ' + st.V + ' L', 'small', g);
      el('path', { d: 'M110 95 L190 95', class: 'sv-pipe', style: 'stroke-width:10' }, g);
      el('ellipse', { cx: 240, cy: 95, rx: 50, ry: 56, fill: '#c9d4dd', stroke: 'var(--scene-trait)', 'stroke-width': 2 }, g); el('path', { d: `M${190 + 100 * k} 45 L${190 + 100 * k} 145 L190 145 L190 45 Z`, fill: heat(st.T), opacity: .7, 'clip-path': 'url(#vclip)' }, g); el('line', { x1: 190 + 100 * k, y1: 48, x2: 190 + 100 * k, y2: 142, stroke: '#14140f', 'stroke-width': 4 }, g); S.text(240, 32, 'Vase ' + st.vase + ' L (eau | air)', 'small', g);
      if (c.open) el('text', { x: 150, y: 70, 'text-anchor': 'middle', style: 'font-size:24px', text: '💦' }, g);
      S.text(180, 180, c.open ? 'La soupape s’ouvre à 3 bar : le circuit perd de l’eau' : 'La membrane absorbe la dilatation', 'small', g);
      S.chips([{ text: `L’eau prend ${fmt(c.dV, 1)} L de plus` }, { text: c.open ? 'Pression > 3 bar : soupape' : `Pression ${fmt(c.P, 1)} bar`, cls: c.open ? 'ko' : 'ok' }]); S.changed();
    }
    const cp = el('clipPath', { id: 'vclip' }, S.svg.querySelector('defs')); el('ellipse', { cx: 240, cy: 95, rx: 48, ry: 54 }, cp);
    S.slider({ id: 'T', label: 'Température de l’eau', min: 10, max: 80, step: 5, value: 20, unit: '°C' }, v => { st.T = v; draw(); });
    S.slider({ id: 'vase', label: 'Volume du vase', min: 2, max: 35, step: 1, value: st.vase, unit: 'L' }, v => { st.vase = v; draw(); });
    S.slider({ id: 'pre', label: 'Prégonflage (air du vase)', min: 0, max: 2, step: 0.5, value: st.pre, unit: 'bar', d: 1 }, v => { st.pre = v; draw(); });
    draw();
    return { state: () => Object.assign({ T: st.T, vase: st.vase, pre: st.pre }, calc()) };
  };

  /* --- Boucle de radiateurs : air, équilibrage --- */
  S_.radiateurs = function (root, cfg, api) {
    const S = CC.stage(root, Object.assign({ vb: '0 0 360 200' }, cfg), api);
    const st = { te: [100, 100, 100], air: (cfg.air || [false, false, false]).slice(), on: true }; const res = [1, 1.8, 3.2];
    el('rect', { x: 10, y: 120, width: 46, height: 60, rx: 6, class: 'sv-fill' }, S.layers.parts); S.text(33, 154, 'Chaud.', 'small', S.layers.parts);
    el('path', { d: 'M56 135 L345 135', stroke: '#e5372c', 'stroke-width': 7, fill: 'none' }, S.layers.back); el('path', { d: 'M56 168 L345 168', stroke: '#2e6fd8', 'stroke-width': 7, fill: 'none' }, S.layers.back);
    const G = [0, 1, 2].map(i => { const x = 95 + i * 92, g = el('g', null, S.layers.parts); el('path', { d: `M${x} 135 L${x} 100 M${x + 58} 168 L${x + 58} 100`, stroke: 'var(--scene-trait)', 'stroke-width': 4, fill: 'none' }, S.layers.back); S.tap(g, 'purge' + i, () => { st.air[i] = false; S.say('Purgé : l’air sort, l’eau arrive en haut. Penser à remettre la pression du circuit.'); draw(); }); return g; });
    function flows() { const k = st.te.map((o, i) => st.air[i] ? 0.12 * o / 100 : 1 / (res[i] + Math.pow(100 / Math.max(o, 5), 2) - 1)); const t = k.reduce((a, b) => a + b, 0); return k.map(x => x / t * 100); }
    const temps = () => flows().map((q, i) => st.air[i] ? 30 : clamp(28 + q * 0.95, 25, 60));
    function draw() {
      const T = temps(); G.forEach((g, i) => { g.innerHTML = ''; const x = 88 + i * 92; for (let k = 0; k < 6; k++) { const top = st.air[i]; el('rect', { x: x + k * 12, y: 40, width: 10, height: 62, rx: 4, fill: heat(T[i]), stroke: 'var(--scene-trait)' }, g); if (top) el('rect', { x: x + k * 12, y: 40, width: 10, height: 34, rx: 4, fill: '#dfe7ee' }, g); } el('text', { x: x + 35, y: 30, 'text-anchor': 'middle', class: 'sv-text small', text: `${['Près', 'Milieu', 'Loin'][i]} : ${Math.round(T[i])} °C` }, g); el('rect', { x: x - 6, y: 16, width: 84, height: 92, class: 'hit' }, g); });
      const ec = Math.max(...T) - Math.min(...T); S.chips([{ text: `Écart entre radiateurs ${Math.round(ec)} °C`, cls: ec <= 6 ? 'ok' : 'ko' }, st.air.some(Boolean) ? { text: 'Air dans un radiateur', cls: 'ko' } : null]); S.changed();
    }
    ['près de la chaudière', 'du milieu', 'le plus loin'].forEach((n, i) => S.slider({ id: 'te' + i, label: 'Té de réglage, radiateur ' + n, min: 10, max: 100, step: 5, value: 100, unit: '%' }, v => { st.te[i] = v; draw(); }));
    draw(); S.say('Touche un radiateur pour le purger. Ferme un peu les tés des radiateurs proches pour envoyer de l’eau au loin.');
    return { state: () => { const T = temps(); return { T, te: st.te.slice(), air: st.air.slice(), gap: Math.max(...T) - Math.min(...T), noAir: !st.air.some(Boolean) }; } };
  };

  /* --- Loi d'eau : température de départ selon la température extérieure --- */
  S_.loideau = function (root, cfg, api) {
    const S = CC.stage(root, Object.assign({ vb: '0 0 360 210' }, cfg), api);
    const st = { pente: cfg.pente || 1.5, par: 0, ext: 5, em: cfg.em || 'rad' };
    const X = t => 40 + (20 - t) * 8.5, Y = t => 180 - (t - 20) * 2.6, dep = e => clamp(20 + st.par + st.pente * (20 - e), 20, 75), need = e => 20 + (st.em === 'rad' ? 1.2 : 0.5) * (20 - e);
    el('path', { d: 'M40 20 L40 180 L345 180', class: 'sv-stroke' }, S.layers.back); [-15, -5, 5, 15].forEach(t => S.text(X(t), 195, t + '°', 'small', S.layers.back)); [20, 40, 60].forEach(t => S.text(34, Y(t) + 4, t + '°', 'small', S.layers.back, 'end')); S.text(200, 14, 'Température de départ de l’eau', 'small', S.layers.back);
    const c1 = el('path', { fill: 'none', stroke: '#e5372c', 'stroke-width': 3 }, S.layers.parts), c2 = el('path', { fill: 'none', stroke: 'var(--doux)', 'stroke-width': 2, 'stroke-dasharray': '5 4' }, S.layers.parts), dot = el('circle', { r: 6, fill: 'var(--jaune)', stroke: '#14140f' }, S.layers.top);
    function room() { return 20 + (dep(st.ext) - need(st.ext)) / (st.em === 'rad' ? 3 : 2); }
    function draw() { const r = [15, 5, -5, -15]; c1.setAttribute('d', CC.pathD(r.map(t => [X(t), Y(dep(t))]))); c2.setAttribute('d', CC.pathD(r.map(t => [X(t), Y(need(t))]))); dot.setAttribute('cx', X(st.ext)); dot.setAttribute('cy', Y(dep(st.ext))); const T = room(); S.chips([{ text: `Dehors ${st.ext} °C` }, { text: `Départ ${fmt(dep(st.ext), 0)} °C` }, { text: `Dans la maison ≈ ${fmt(T, 1)} °C`, cls: Math.abs(T - 20) <= 1 ? 'ok' : 'ko' }]); S.changed(); }
    S.seg({ id: 'em', label: 'Émetteurs', options: [{ v: 'rad', label: 'Radiateurs' }, { v: 'sol', label: 'Plancher chauffant' }], value: st.em }, v => { st.em = v; draw(); });
    S.slider({ id: 'pente', label: 'Pente de la courbe', min: 0.2, max: 2.5, step: 0.1, value: st.pente, d: 1 }, v => { st.pente = v; draw(); });
    S.slider({ id: 'ext', label: 'Température extérieure', min: -15, max: 15, step: 5, value: 5, unit: '°C' }, v => { st.ext = v; draw(); });
    draw(); S.say('Trait rouge : ton réglage. Pointillés : le besoin de la maison (exemple).');
    return { state: () => ({ pente: st.pente, ext: st.ext, em: st.em, room: room(), ok: [-15, 5].every(e => Math.abs(dep(e) - need(e)) <= 4) }) };
  };

  /* --- Déperditions d'une maison (U × S × ΔT + renouvellement d'air) --- */
  S_.deperd = function (root, cfg, api) {
    const S = CC.stage(root, Object.assign({ vb: '0 0 360 200' }, cfg), api);
    const st = { mur: cfg.mur ?? 0, toit: cfg.toit ?? 0, fen: cfg.fen ?? 0, ext: -5 };
    const U = { mur: [2, 0.3], toit: [2.5, 0.2], fen: [4.5, 1.3] }, SF = { mur: 110, toit: 60, fen: 16 }, g = el('g', null, S.layers.parts);
    function calc() { const dT = 19 - st.ext, p = {}; Object.keys(SF).forEach(k => p[k] = U[k][st[k]] * SF[k] * dT); p.air = 0.34 * 0.6 * 250 * dT; p.sol = 0.8 * 60 * dT * 0.5; const tot = Object.values(p).reduce((a, b) => a + b, 0); return { p, tot }; }
    function draw() {
      const { p, tot } = calc(); g.innerHTML = '';
      el('path', { d: 'M110 90 L180 35 L250 90 Z', fill: st.toit ? '#f2c94c' : '#d9d4c2', stroke: 'var(--scene-trait)', 'stroke-width': 2 }, g); el('rect', { x: 118, y: 90, width: 124, height: 85, fill: st.mur ? '#f7e3a1' : '#e9e6dc', stroke: 'var(--scene-trait)', 'stroke-width': st.mur ? 6 : 2 }, g); el('rect', { x: 165, y: 110, width: 32, height: 32, fill: '#cfe9f7', stroke: 'var(--scene-trait)', 'stroke-width': st.fen ? 4 : 1 }, g);
      [['toit', 180, 24, 'Toit'], ['mur', 60, 135, 'Murs'], ['fen', 305, 118, 'Fenêtres'], ['air', 305, 150, 'Air'], ['sol', 180, 194, 'Sol']].forEach(([k, x, y, n]) => { const t = S.text(x, y, `${n} ${fmt(p[k] / 1000, 1)} kW`, 'small', g); t.style.fill = p[k] / tot > .3 ? 'var(--rouge)' : ''; });
      S.chips([{ text: `Pertes totales ${fmt(tot / 1000, 1)} kW` }, { text: `Dehors ${st.ext} °C, dedans 19 °C` }]); S.changed();
    }
    const o = (id, l) => S.seg({ id, label: l, options: [{ v: 0, label: 'Non isolé' }, { v: 1, label: 'Isolé' }], value: st[id] }, v => { st[id] = v; draw(); });
    o('mur', 'Murs'); o('toit', 'Toiture'); S.seg({ id: 'fen', label: 'Fenêtres', options: [{ v: 0, label: 'Simple vitrage' }, { v: 1, label: 'Double vitrage récent' }], value: st.fen }, v => { st.fen = v; draw(); });
    S.slider({ id: 'ext', label: 'Température extérieure', min: -15, max: 10, step: 5, value: -5, unit: '°C' }, v => { st.ext = v; draw(); });
    draw(); S.say('Maison d’exemple de 100 m². Valeurs simplifiées : une vraie étude se fait pièce par pièce.');
    return { state: () => ({ mur: st.mur, toit: st.toit, fen: st.fen, ext: st.ext, kw: calc().tot / 1000 }) };
  };

  /* --- Circuit frigorifique : 4 organes, chaud / froid --- */
  S_.frigo = function (root, cfg, api) {
    const S = CC.stage(root, Object.assign({ vb: '0 0 360 230' }, cfg), api);
    const st = { on: cfg.on ?? false, mode: cfg.mode || 'chaud', ext: cfg.ext ?? 7, pick: null, seen: [] };
    const loop = 'M70 115 L70 45 L290 45 L290 185 L70 185 Z';
    [['M70 115 L70 45 L180 45', '#e5372c'], ['M180 45 L290 45 L290 115', '#e8833a'], ['M290 115 L290 185 L180 185', '#2e6fd8'], ['M180 185 L70 185 L70 115', '#7fb3d5']].forEach(([d, c]) => el('path', { d, fill: 'none', stroke: c, 'stroke-width': 9, 'stroke-linejoin': 'round' }, S.layers.back));
    const fl = new Flow(S.svg, loop, { layer: S.layers.mid, color: '#fff', spacing: 24 });
    const O = { comp: [70, 115, 'Compresseur', 'aspire le gaz froid à basse pression et le comprime : il ressort chaud, à haute pression.'], cond: [180, 45, 'Condenseur', 'le gaz chaud cède sa chaleur et devient liquide.'], det: [290, 115, 'Détendeur', 'fait chuter la pression : le liquide devient très froid.'], evap: [180, 185, 'Évaporateur', 'le fluide froid prend la chaleur autour de lui et redevient gaz.'] }, bx = {};
    Object.keys(O).forEach(k => { const [x, y, n, i] = O[k], g = el('g', null, S.layers.parts); bx[k] = el('rect', { x: x - 46, y: y - 19, width: 92, height: 38, rx: 9, class: 'sv-fill' }, g); el('text', { x, y: y + 4, 'text-anchor': 'middle', class: 'sv-text small', text: n }, g); S.tap(g, k, () => { st.pick = k; if (!st.seen.includes(k)) st.seen.push(k); Object.keys(bx).forEach(z => bx[z].style.stroke = z === k ? 'var(--jaune-fonce)' : ''); S.say(`${n} : ${i}`); S.changed(); }); });
    const a = S.text(180, 17, '', 'small', S.layers.parts), b = S.text(180, 222, '', 'small', S.layers.parts), m = S.text(180, 118, '', 'big', S.layers.parts);
    const cop = () => { const Tc = st.mode === 'chaud' ? 40 : st.ext + 12, Te = st.mode === 'chaud' ? st.ext - 6 : 8; return clamp(0.5 * (Tc + 273) / Math.max(12, Tc - Te) - (st.mode === 'chaud' ? 0 : 1), 1, 8); };
    function draw() { fl.setSpeed(st.on ? 60 : 0); a.textContent = st.mode === 'chaud' ? '🏠 Dans la maison : la chaleur est rendue ici' : '🌳 Dehors : la chaleur est rejetée ici'; b.textContent = st.mode === 'chaud' ? '🌳 Dehors : la chaleur est prise à l’air' : '🏠 Dans la maison : la chaleur est enlevée ici'; m.textContent = st.on ? `1 kW payé → ${fmt(cop(), 1)} kW de ${st.mode === 'chaud' ? 'chaleur' : 'froid'}` : 'À l’arrêt'; S.chips([{ text: st.mode === 'chaud' ? 'Mode chauffage' : 'Mode climatisation' }, { text: `Dehors ${st.ext} °C` }, st.on ? { text: `${st.mode === 'chaud' ? 'COP' : 'EER'} ≈ ${fmt(cop(), 1)}`, cls: 'ok' } : null]); S.changed(); }
    S.seg({ id: 'on', label: 'Appareil', options: [{ v: 0, label: 'Arrêt' }, { v: 1, label: 'Marche' }], value: st.on ? 1 : 0 }, v => { st.on = !!v; draw(); });
    S.seg({ id: 'mode', label: 'Vanne 4 voies', options: [{ v: 'chaud', label: 'Chauffer' }, { v: 'froid', label: 'Refroidir' }], value: st.mode }, v => { st.mode = v; draw(); });
    S.slider({ id: 'ext', label: 'Température extérieure', min: -15, max: 40, step: 1, value: st.ext, unit: '°C' }, v => { st.ext = v; draw(); });
    draw();
    return { state: () => ({ on: st.on, mode: st.mode, ext: st.ext, pick: st.pick, seen: st.seen.slice(), cop: cop() }) };
  };

  /* --- Manomètres : surchauffe et sous-refroidissement, diagnostic (R32, ordres de grandeur) --- */
  const CAS = { normal: ['Fonctionnement normal', 8.5, 27, 12, 39], manque: ['Manque de fluide', 5.5, 22, 13, 35.5], conds: ['Condenseur encrassé', 9.5, 35, 14, 50], evaps: ['Évaporateur / filtre encrassé', 6, 23.8, -2, 33] };
  // R32 : pression lue au manomètre (bar) → température d'ébullition/condensation (°C)
  const SAT = [[3.0, -20], [3.9, -15], [4.8, -10], [5.9, -5], [7.1, 0], [8.5, 5], [10.1, 10], [11.8, 15], [13.7, 20], [18.3, 30], [20.9, 35], [23.8, 40], [26.9, 45], [30.4, 50], [34.2, 55], [38.3, 60]];
  const sat = p => { for (let i = 1; i < SAT.length; i++) if (p <= SAT[i][0]) { const [a, b] = [SAT[i - 1], SAT[i]]; return a[1] + (b[1] - a[1]) * (p - a[0]) / (b[0] - a[0]); } return 61; };
  S_.mano = function (root, cfg, api) {
    const S = CC.stage(root, Object.assign({ vb: '0 0 360 190' }, cfg), api);
    const st = { cas: cfg.cas || 'normal', guess: null }; const secret = cfg.secret; const g = el('g', null, S.layers.parts);
    const val = () => { const c = CAS[st.cas], te = sat(c[1]), tc = sat(c[2]); return { bp: c[1], hp: c[2], te, tc, tasp: c[3], tliq: c[4], sur: c[3] - te, sr: tc - c[4] }; };
    function dial(x, col, p, max, n) { el('circle', { cx: x, cy: 70, r: 48, fill: '#fff', stroke: col, 'stroke-width': 7 }, g); const a = (-135 + 270 * p / max) * Math.PI / 180; el('line', { x1: x, y1: 70, x2: x + Math.sin(a) * 36, y2: 70 - Math.cos(a) * 36, stroke: '#14140f', 'stroke-width': 4 }, g); el('text', { x, y: 100, 'text-anchor': 'middle', style: 'font:700 12px sans-serif', fill: '#14140f', text: fmt(p, 1) + ' bar' }, g); S.text(x, 134, n, 'small', g); }
    function draw() { const v = val(); g.innerHTML = ''; dial(90, '#2e6fd8', v.bp, 20, 'Basse pression (bleu)'); dial(270, '#e5372c', v.hp, 50, 'Haute pression (rouge)'); S.text(90, 152, `Évaporation ${fmt(v.te, 0)} °C`, 'small', g); S.text(90, 168, `Tuyau d’aspiration ${fmt(v.tasp, 0)} °C`, 'small', g); S.text(270, 152, `Condensation ${fmt(v.tc, 0)} °C`, 'small', g); S.text(270, 168, `Tuyau liquide ${fmt(v.tliq, 0)} °C`, 'small', g); S.chips([{ text: `Surchauffe ${fmt(v.sur, 0)} K` }, { text: `Sous-refroidissement ${fmt(v.sr, 0)} K` }, secret ? null : { text: CAS[st.cas][0], cls: st.cas === 'normal' ? 'ok' : 'ko' }]); S.changed(); }
    if (!secret) S.seg({ id: 'cas', label: 'État de l’appareil (simulé)', options: Object.keys(CAS).map(k => ({ v: k, label: CAS[k][0] })), value: st.cas }, v => { st.cas = v; draw(); });
    else S.seg({ id: 'guess', label: 'Ton diagnostic', options: Object.keys(CAS).map(k => ({ v: k, label: CAS[k][0] })), value: null }, v => { st.guess = v; S.say(v === st.cas ? '✅ Bon diagnostic.' : '❌ Compare la surchauffe et le sous-refroidissement avec le cas normal.'); S.changed(); });
    draw(); S.say('Pressions lues au manomètre, fluide R32. Ordres de grandeur pour apprendre à raisonner.');
    return { state: () => Object.assign({ cas: st.cas, guess: st.guess }, val()) };
  };

  /* --- Tirage au vide --- */
  S_.vide = function (root, cfg, api) {
    const S = CC.stage(root, Object.assign({ vb: '0 0 360 180' }, cfg), api);
    const st = { p: 1000, pump: false, iso: false, leak: cfg.leak ?? false, hold: 0, hist: [] };
    el('path', { d: 'M40 15 L40 150 L345 150', class: 'sv-stroke' }, S.layers.back); const Y = p => 150 - Math.log10(Math.max(p, .1) / .1) / 4 * 130; [1000, 100, 10, 1].forEach(v => { S.text(35, Y(v) + 4, v, 'small', S.layers.back, 'end'); el('line', { x1: 40, y1: Y(v), x2: 345, y2: Y(v), stroke: 'var(--ligne)' }, S.layers.back); }); S.text(200, 170, 'Pression absolue (mbar) au fil du temps', 'small', S.layers.back);
    const c = el('path', { fill: 'none', stroke: '#2e6fd8', 'stroke-width': 3 }, S.layers.parts); let k = '', acc = 0;
    CC.anim(dt => { if (st.pump) { st.p = Math.max(st.leak ? 18 : 0.5, st.p * Math.exp(-dt * 0.9)); st.hold = 0; } else if (st.p < 999) { if (st.leak) st.p = Math.min(1000, st.p * Math.exp(dt * 0.6)); st.hold += dt; } acc += dt; if (acc > .06) { acc = 0; st.hist.push(st.p); if (st.hist.length > 300) st.hist.shift(); c.setAttribute('d', CC.pathD(st.hist.map((p, i) => [42 + i, Y(p)]))); } const n = verdict(); if (n !== k) { k = n; draw(); } });
    const verdict = () => st.pump ? (st.p < 2 ? 'Vide profond atteint : arrête la pompe et surveille' : 'La pompe retire l’air et l’humidité…') : st.p > 900 ? 'Circuit plein d’air' : st.hold < 2 ? 'Pompe isolée : on surveille la remontée' : st.leak && st.p > 5 ? 'La pression remonte : fuite ou humidité' : st.p < 2 ? 'Le vide tient : circuit étanche et sec' : 'Vide insuffisant';
    function draw() { S.chips([{ text: st.pump ? 'Pompe à vide en marche' : 'Pompe isolée' }, { text: verdict(), cls: /tient/.test(verdict()) ? 'ok' : /fuite/.test(verdict()) ? 'ko' : '' }]); S.changed(); }
    S.seg({ id: 'pump', label: 'Pompe à vide', options: [{ v: 0, label: 'Isolée / arrêtée' }, { v: 1, label: 'En marche' }], value: 0 }, v => { st.pump = !!v; draw(); });
    S.seg({ id: 'leak', label: 'Raccords (simulés)', options: [{ v: 0, label: 'Bien serrés' }, { v: 1, label: 'Mal serrés' }], value: st.leak ? 1 : 0 }, v => { st.leak = !!v; draw(); });
    draw(); S.say('Temps très accéléré. La durée et le niveau de vide à respecter sont dans la notice.');
    return { state: () => ({ p: st.p, pump: st.pump, leak: st.leak, tight: !st.pump && st.p < 2 && st.hold >= 2, leaking: !st.pump && st.leak && st.p > 5 && st.p < 999 && st.hold >= 2 }) };
  };

  /* --- Dimensionner une PAC : besoin de la maison et puissance disponible --- */
  S_.bivalence = function (root, cfg, api) {
    const S = CC.stage(root, Object.assign({ vb: '0 0 360 210' }, cfg), api);
    const st = { P: cfg.P || 5, D: cfg.D || 10, base: -7 };
    const X = t => 45 + (20 - t) * 8.2, Y = p => 180 - p * 9, need = t => Math.max(0, st.D * (18 - t) / 25), pac = t => st.P * (1 + (t - 7) * 0.022);
    el('path', { d: 'M45 15 L45 180 L345 180', class: 'sv-stroke' }, S.layers.back); [15, 5, -5, -15].forEach(t => S.text(X(t), 196, t + '°', 'small', S.layers.back)); [5, 10, 15].forEach(p => S.text(40, Y(p) + 4, p, 'small', S.layers.back, 'end')); S.text(60, 14, 'kW', 'small', S.layers.back);
    const a = el('path', { fill: 'none', stroke: '#e5372c', 'stroke-width': 3 }, S.layers.parts), b = el('path', { fill: 'none', stroke: '#2e6fd8', 'stroke-width': 3 }, S.layers.parts), d = el('circle', { r: 7, fill: 'var(--jaune)', stroke: '#14140f' }, S.layers.top);
    function eq() { for (let t = 18; t >= -20; t -= .25) if (pac(t) < need(t)) return t; return -20; }
    const cover = () => pac(st.base) / need(st.base) * 100;
    function draw() { const R = [18, 7, -7, -17]; a.setAttribute('d', CC.pathD(R.map(t => [X(t), Y(need(t))]))); b.setAttribute('d', CC.pathD(R.map(t => [X(t), Y(pac(t))]))); const e = eq(); d.style.display = e <= -17 ? 'none' : ''; d.setAttribute('cx', X(e)); d.setAttribute('cy', Y(need(e))); const c = cover(); S.chips([{ text: `À ${st.base} °C, la PAC couvre ${fmt(c, 0)} % du besoin`, cls: c >= 70 && c <= 110 ? 'ok' : 'ko' }, { text: e > -17 ? `Appoint utile sous ${fmt(e, 0)} °C` : 'Jamais d’appoint' }, { text: c > 110 ? 'Trop grosse : marche-arrêt, usure' : c < 70 ? 'Trop petite : appoint coûteux' : 'Taille raisonnable' }]); S.changed(); }
    S.slider({ id: 'P', label: 'Puissance de la PAC (à +7 °C)', min: 3, max: 16, step: 1, value: st.P, unit: 'kW' }, v => { st.P = v; draw(); });
    S.slider({ id: 'D', label: 'Pertes de la maison (à −7 °C)', min: 4, max: 16, step: 1, value: st.D, unit: 'kW' }, v => { st.D = v; draw(); });
    draw(); S.say('Rouge : besoin de la maison. Bleu : puissance de la PAC. Fourchette pédagogique : 70 à 110 % ; le vrai calcul suit la norme et le fabricant.');
    return { state: () => ({ P: st.P, D: st.D, cover: cover(), eq: eq(), ok: cover() >= 70 && cover() <= 110 }) };
  };

  /* --- Artisan : prix de l'heure --- */
  S_.prixheure = function (root, cfg, api) {
    const S = CC.stage(root, Object.assign({ vb: '0 0 360 170' }, cfg), api);
    const st = { net: 2000, frais: 900, cot: 22, h: cfg.h || 100, prix: cfg.prix || 30 }; const g = el('g', null, S.layers.parts);
    const mini = () => (st.net + st.frais) / (1 - st.cot / 100) / st.h, reste = () => st.prix * st.h * (1 - st.cot / 100) - st.frais;
    function draw() { g.innerHTML = ''; const ca = st.prix * st.h, co = ca * st.cot / 100, r = reste(), k = 300 / Math.max(ca, st.frais + co, 1); let x = 30; [[co, '#9b59b6', 'Cotisations'], [st.frais, '#e8833a', 'Frais'], [Math.max(0, r), '#1fa55a', 'Pour toi']].forEach(([v, c, n]) => { el('rect', { x, y: 50, width: Math.max(1, v * k), height: 40, fill: c }, g); if (v * k > 46) { el('text', { x: x + v * k / 2, y: 74, 'text-anchor': 'middle', style: 'font:700 11px sans-serif', fill: '#fff', text: fmt(v, 0) + ' €' }, g); S.text(x + v * k / 2, 106, n, 'small', g); } x += v * k; }); S.text(180, 36, `${st.h} h facturées × ${st.prix} € = ${fmt(ca, 0)} € encaissés`, 'small', g); S.text(180, 134, 'Prix minimum pour atteindre ton objectif', 'small', g); S.text(180, 156, `${fmt(mini(), 0)} € HT de l’heure`, 'big', g); S.chips([{ text: `Il te reste ${fmt(r, 0)} € par mois`, cls: r >= st.net ? 'ok' : 'ko' }]); S.changed(); }
    S.slider({ id: 'net', label: 'Ce que tu veux gagner par mois', min: 1000, max: 4000, step: 100, value: st.net, unit: '€' }, v => { st.net = v; draw(); });
    S.slider({ id: 'frais', label: 'Frais (véhicule, outils, assurances…)', min: 200, max: 2500, step: 100, value: st.frais, unit: '€' }, v => { st.frais = v; draw(); });
    S.slider({ id: 'h', label: 'Heures vraiment facturées par mois', min: 40, max: 150, step: 5, value: st.h, unit: 'h' }, v => { st.h = v; draw(); });
    S.slider({ id: 'prix', label: 'Ton prix de l’heure (HT)', min: 20, max: 90, step: 1, value: st.prix, unit: '€' }, v => { st.prix = v; draw(); });
    draw(); S.say('Exemple avec 22 % de cotisations et hors matériel. Les devis, trajets et achats ne sont pas des heures facturées !');
    return { state: () => ({ net: st.net, frais: st.frais, h: st.h, prix: st.prix, mini: mini(), reste: reste(), ok: reste() >= st.net }) };
  };

  /* --- Artisan : seuils de la micro-entreprise 2026 (prestations de services) --- */
  S_.seuils = function (root, cfg, api) {
    const S = CC.stage(root, Object.assign({ vb: '0 0 360 130' }, cfg), api);
    const st = { ca: 20000 }; const X = v => 20 + v / 100000 * 320;
    el('rect', { x: 20, y: 50, width: 320, height: 26, rx: 5, fill: 'none', stroke: 'var(--scene-trait)' }, S.layers.back); const b = el('rect', { x: 20, y: 50, height: 26, rx: 5 }, S.layers.parts);
    [[37500, 'TVA 37 500 €', 40], [83600, 'Micro 83 600 €', 40]].forEach(([v, n, y]) => { el('line', { x1: X(v), y1: 44, x2: X(v), y2: 82, stroke: 'var(--rouge)', 'stroke-width': 3 }, S.layers.top); S.text(X(v), y - 4, n, 'small', S.layers.top); });
    const m = S.text(180, 108, '', 'small', S.layers.top); const zone = () => st.ca > 83600 ? 'sortie' : st.ca > 37500 ? 'tva' : 'franchise';
    function draw() { b.setAttribute('width', st.ca / 100000 * 320); const z = zone(); b.setAttribute('fill', { franchise: '#1fa55a', tva: '#e8833a', sortie: '#e5372c' }[z]); m.textContent = { franchise: 'Micro-entreprise, sans TVA à facturer', tva: 'Toujours micro, mais TVA à facturer', sortie: 'Plafond dépassé : on quitte la micro après deux années de dépassement' }[z]; S.chips([{ text: `Encaissé sur l’année : ${fmt(st.ca, 0)} €` }]); S.changed(); }
    S.slider({ id: 'ca', label: 'Chiffre d’affaires annuel', min: 0, max: 100000, step: 2500, value: st.ca, unit: '€' }, v => { st.ca = v; draw(); });
    draw(); S.say('Seuils 2026, prestations de services. Un seuil majoré de TVA (41 250 €) existe aussi. À revérifier chaque année.');
    return { state: () => ({ ca: st.ca, zone: zone() }) };
  };

  /* --- Artisan : trésorerie sur 6 mois --- */
  S_.tresor = function (root, cfg, api) {
    const S = CC.stage(root, Object.assign({ vb: '0 0 360 190' }, cfg), api);
    const st = { delai: 2, ac: 0, dep: 3000 }; const g = el('g', null, S.layers.parts);
    function serie() { const fact = 5000, ch = 3600; let c = st.dep; const o = []; for (let m = 0; m < 6; m++) { c += fact * st.ac / 100; if (m - st.delai >= 0) c += fact * (1 - st.ac / 100); c -= ch; o.push(c); } return o; }
    function draw() { g.innerHTML = ''; const s = serie(), k = 60 / Math.max(6000, ...s.map(Math.abs)); el('line', { x1: 20, y1: 95, x2: 345, y2: 95, class: 'sv-stroke' }, g); s.forEach((v, i) => { const h = Math.abs(v) * k, x = 32 + i * 53; el('rect', { x, y: v >= 0 ? 95 - h : 95, width: 38, height: Math.max(2, h), fill: v >= 0 ? '#1fa55a' : '#e5372c' }, g); S.text(x + 19, v >= 0 ? 88 - h : 110 + h, fmt(v, 0), 'small', g); S.text(x + 19, 184, 'M' + (i + 1), 'small', g); }); const mn = Math.min(...s); S.chips([{ text: mn < 0 ? `Découvert jusqu’à ${fmt(mn, 0)} €` : 'Jamais à découvert', cls: mn < 0 ? 'ko' : 'ok' }]); S.changed(); }
    S.slider({ id: 'ac', label: 'Acompte demandé', min: 0, max: 50, step: 10, value: 0, unit: '%' }, v => { st.ac = v; draw(); });
    S.slider({ id: 'delai', label: 'Délai de paiement du solde', min: 0, max: 3, step: 1, value: 2, unit: 'mois' }, v => { st.delai = v; draw(); });
    S.slider({ id: 'dep', label: 'Réserve au départ', min: 0, max: 10000, step: 1000, value: 3000, unit: '€' }, v => { st.dep = v; draw(); });
    draw(); S.say('Exemple : 5 000 € de travaux facturés et 3 600 € de dépenses chaque mois. L’activité est rentable… mais la banque peut dire non.');
    return { state: () => ({ delai: st.delai, ac: st.ac, dep: st.dep, min: Math.min(...serie()) }) };
  };

  /* --- Maison virtuelle : plomberie et chauffage --- */
  const ROOMS = [['Salle de bains', 10, 10, 130, 90], ['WC', 140, 10, 60, 90], ['Cuisine', 200, 10, 150, 90], ['Buanderie / chaufferie', 10, 100, 170, 95], ['Séjour', 180, 100, 170, 95], ['Extérieur', 10, 195, 340, 38]];
  const EQ = [['compteur', '🔢', 90, 217, 'Compteur et arrivée', 'Robinet avant compteur (service des eaux), compteur, puis ton robinet d’arrêt général.', 'Premier geste en cas de fuite : fermer le robinet d’arrêt général.'], ['reducteur', '🎚️', 30, 180, 'Réducteur de pression', 'Ramène la pression du réseau vers 3 bar.', 'Conseillé dès que le réseau dépasse 3 bar.'], ['ballon', '♨️', 72, 140, 'Chauffe-eau', 'Eau froide en bas, chaude en haut, groupe de sécurité sur l’arrivée froide.', 'Soupape à 7 bar ; au moins 55 °C contre les légionelles.'], ['ll', '🧺', 118, 180, 'Lave-linge', 'Alimentation Ø int. 10 mm, évacuation Ø 40.', 'Robinet d’arrêt individuel, évacuation siphonnée.'], ['pac', '🌬️', 300, 217, 'Unité extérieure de PAC', 'Prend la chaleur de l’air pour chauffer l’eau du circuit.', 'Évacuer l’eau de dégivrage ; penser au bruit pour les voisins.'], ['vase', '🎈', 155, 140, 'Vase d’expansion', 'Absorbe la dilatation de l’eau du chauffage.', 'Prégonflage à vérifier circuit vide de pression.'], ['nourrice', '🔀', 155, 180, 'Nourrice (collecteur)', 'Un départ séparé vers chaque appareil.', 'Un robinet par départ : on coupe un seul appareil.'], ['douche', '🚿', 35, 50, 'Douche', 'Alimentation Ø int. 12 mm, évacuation Ø 40 (Ø 50 pour les receveurs extra-plats).', 'Mitigeur thermostatique ; 50 °C au plus au robinet.'], ['lavabo', '🚰', 80, 50, 'Lavabo', 'Alimentation Ø int. 10 mm, évacuation Ø 32.', 'Siphon accessible pour le nettoyage.'], ['baignoire', '🛁', 115, 80, 'Baignoire', 'Alimentation Ø int. 13 mm, évacuation Ø 40.', 'Trappe d’accès au siphon.'], ['wc', '🚽', 170, 55, 'WC', 'Alimentation Ø int. 10 mm, évacuation Ø 100.', 'Raccord court vers la chute ; robinet d’arrêt obligatoire en pratique.'], ['evier', '🍽️', 230, 50, 'Évier', 'Alimentation Ø int. 12 mm, évacuation Ø 40.', 'Pente mini 1 cm par mètre.'], ['lv', '🫧', 275, 50, 'Lave-vaisselle', 'Alimentation Ø int. 10 mm, évacuation Ø 40.', 'Crosse de vidange en hauteur contre le retour d’eau.'], ['chute', '⬇️', 330, 50, 'Chute et ventilation', 'Descente Ø 100 prolongée jusqu’au toit.', 'La ventilation protège les siphons.'], ['radia', '🔥', 215, 150, 'Radiateur', 'Robinet thermostatique, té de réglage, purgeur.', 'Purger puis remettre la pression du circuit.'], ['plancher', '🟧', 270, 175, 'Plancher chauffant', 'Tubes noyés dans la dalle, eau à basse température.', 'Température de surface limitée à 28 °C.'], ['clim', '❄️', 325, 130, 'Unité intérieure de climatisation', 'Refroidit et déshumidifie l’air.', 'Évacuer l’eau de condensation avec une pente.'], ['arrosage', '🌱', 165, 217, 'Robinet de jardin', 'Alimentation avec purge pour l’hiver.', 'Clapet anti-retour contre l’aspiration d’eau sale.']];
  S_.houseplomb = function (root, cfg, api) {
    const S = CC.stage(root, Object.assign({ vb: '0 0 360 240' }, cfg), api); const st = { pick: null, seen: [] }, cs = {};
    ROOMS.forEach(([n, x, y, w, h]) => { el('rect', { x, y, width: w, height: h, fill: 'var(--carte)', stroke: 'var(--scene-trait)', 'stroke-width': 2 }, S.layers.back); S.text(x + 6, y + 14, n, 'small', S.layers.back, 'start'); });
    EQ.forEach(([id, ic, x, y, n, c, r]) => { const g = el('g', null, S.layers.parts); cs[id] = el('circle', { cx: x, cy: y, r: 12, fill: 'var(--scene)', stroke: 'var(--scene-trait)' }, g); el('text', { x, y: y + 5, 'text-anchor': 'middle', style: 'font-size:13px', text: ic }, g); el('circle', { cx: x, cy: y, r: 18, class: 'hit' }, g); S.tap(g, id, () => { st.pick = id; if (!st.seen.includes(id)) st.seen.push(id); Object.keys(cs).forEach(k => { cs[k].style.stroke = k === id ? 'var(--jaune-fonce)' : ''; cs[k].style.strokeWidth = k === id ? 4 : ''; }); S.say(`${n} — ${c} À retenir : ${r}`); S.chips([{ text: n, cls: 'ok' }, { text: `${st.seen.length}/${EQ.length} découverts` }]); S.changed(); }); });
    S.chips([{ text: `${EQ.length} équipements à découvrir` }]); S.say('Touche un équipement : son rôle, ses diamètres et la règle à connaître.');
    return { state: () => ({ pick: st.pick, seen: st.seen.slice() }) };
  };
})();
