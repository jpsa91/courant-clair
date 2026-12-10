/* Formation CAP — animations : moteur monophasé à condensateur, plaque signalétique, contacteur en coupe,
   relais thermique, démarrage direct (commande/puissance, auto-maintien), logique d'automatisme, variateur de vitesse,
   multimètre virtuel, pince ampèremétrique, mesure d'isolement, liste de contrôles. */
(function () {
  'use strict';
  const { el, fmt, clamp, Flow } = CC;
  const S_ = CC.scenes;

  /* --- Moteur monophasé : le condensateur crée le champ tournant --- */
  S_.monomoteur = function (root, cfg, api) {
    const S = CC.stage(root, Object.assign({ vb: '0 0 360 200' }, cfg), api);
    const st = { cap: cfg.cap ?? false, on: false, speed: 0, hum: false };
    el('circle', { cx: 120, cy: 100, r: 70, class: 'sv-fill' }, S.layers.back);
    const rot = el('g', null, S.layers.parts);
    for (let i = 0; i < 8; i++) el('rect', { x: -4, y: -50, width: 8, height: 100, fill: '#9aa0a6', transform: `rotate(${i * 22.5})` }, rot);
    el('circle', { r: 10, fill: 'var(--scene-trait)' }, rot);
    const capG = el('g', { transform: 'translate(270,70)' }, S.layers.parts);
    el('rect', { x: -22, y: -30, width: 44, height: 60, rx: 10, fill: '#2e6fd8' }, capG); el('text', { y: 5, 'text-anchor': 'middle', style: 'font:700 10px sans-serif', fill: '#fff', text: 'µF' }, capG);
    const capT = S.text(270, 120, '', 'small');
    const vib = S.text(120, 190, '', 'small');
    let a = 0;
    CC.anim(dt => {
      const target = st.on ? (st.cap ? 1 : 0) : 0;
      st.speed += (target - st.speed) * Math.min(1, dt * 1.2);
      a += st.speed * dt * 360;
      const j = st.on && !st.cap ? Math.sin(Date.now() / 20) * 1.5 : 0;
      rot.setAttribute('transform', `translate(${120 + j},100) rotate(${a})`);
    });
    function draw() {
      capG.style.opacity = st.cap ? 1 : 0.2; capT.textContent = st.cap ? 'Condensateur raccordé' : 'Condensateur absent ou HS';
      vib.textContent = st.on && !st.cap ? 'Le moteur ronfle sans démarrer : pas de champ tournant' : '';
      S.chips([{ text: st.on ? 'Sous tension' : 'Hors tension' }, { text: st.on && st.cap ? 'Le moteur tourne' : st.on ? 'Bloqué : il chauffe !' : 'À l’arrêt', cls: st.on && st.cap ? 'ok' : st.on ? 'ko' : '' }]);
      S.changed();
    }
    S.seg({ id: 'cap', label: 'Condensateur', options: [{ v: 0, label: 'Absent / défectueux' }, { v: 1, label: 'Raccordé' }], value: st.cap ? 1 : 0 }, v => { st.cap = !!v; draw(); });
    S.seg({ id: 'on', label: 'Alimentation 230 V', options: [{ v: 0, label: 'Coupée' }, { v: 1, label: 'Établie' }], value: 0 }, v => { st.on = !!v; draw(); });
    draw();
    return { state: () => ({ cap: st.cap, on: st.on, runs: st.on && st.cap }) };
  };

  /* --- Plaque signalétique interactive --- */
  S_.plaque = function (root, cfg, api) {
    const S = CC.stage(root, Object.assign({ vb: '0 0 360 200' }, cfg), api);
    const P = cfg.p || { kw: 4, u: '230/400', i: '14,5/8,4', cos: 0.82, n: 1440, hz: 50, ip: 55, cl: 'F' };
    const st = { pick: null, seen: [] };
    el('rect', { x: 20, y: 20, width: 320, height: 160, rx: 10, fill: '#e9eef3', stroke: '#14140f', 'stroke-width': 2 }, S.layers.back);
    el('text', { x: 180, y: 42, 'text-anchor': 'middle', style: 'font:900 13px sans-serif', fill: '#14140f', text: 'MOTEUR ASYNCHRONE 3~' }, S.layers.back);
    const F = [
      { id: 'kw', x: 70, y: 75, t: `${fmt(P.kw)} kW`, info: 'puissance UTILE, mécanique, disponible sur l’arbre (pas la puissance absorbée).' },
      { id: 'u', x: 180, y: 75, t: `${P.u} V  Δ/Y`, info: 'tensions de fonctionnement : la plus petite en triangle, la plus grande en étoile.' },
      { id: 'i', x: 290, y: 75, t: `${P.i} A`, info: 'courants nominaux correspondants (Δ / Y) : sert au réglage du relais thermique.' },
      { id: 'cos', x: 70, y: 115, t: `cos φ ${fmt(P.cos)}`, info: 'facteur de puissance à pleine charge.' },
      { id: 'n', x: 180, y: 115, t: `${P.n} tr/min`, info: 'vitesse nominale, un peu inférieure à la vitesse de synchronisme (glissement).' },
      { id: 'hz', x: 290, y: 115, t: `${P.hz} Hz`, info: 'fréquence du réseau.' },
      { id: 'ip', x: 110, y: 155, t: `IP${P.ip}`, info: 'protection contre poussières et eau.' },
      { id: 'cl', x: 250, y: 155, t: `Classe ${P.cl}`, info: 'classe d’isolation : température maximale des enroulements.' }
    ];
    F.forEach(f => {
      const g = el('g', null, S.layers.parts);
      const r = el('rect', { x: f.x - 50, y: f.y - 16, width: 100, height: 26, rx: 6, fill: '#fff', stroke: '#9aa0a6' }, g);
      el('text', { x: f.x, y: f.y + 2, 'text-anchor': 'middle', style: 'font:700 12px sans-serif', fill: '#14140f', text: f.t }, g);
      S.tap(g, f.id, () => { st.pick = f.id; if (!st.seen.includes(f.id)) st.seen.push(f.id); S.say(f.t + ' : ' + f.info); F.forEach(x => x._r.setAttribute('stroke', x.id === f.id ? '#e0a800' : '#9aa0a6')); S.changed(); });
      f._r = r;
    });
    S.chips([{ text: 'Touche chaque indication' }]);
    return { state: () => ({ pick: st.pick, seen: st.seen.slice() }) };
  };

  /* --- Contacteur en coupe : bobine, électroaimant, ressort, contacts --- */
  S_.contacteur = function (root, cfg, api) {
    const S = CC.stage(root, Object.assign({ vb: '0 0 360 230' }, cfg), api);
    const st = { coil: false, Ucoil: cfg.Ucoil || 230, Usup: 230, burnt: false };
    el('rect', { x: 90, y: 20, width: 180, height: 190, rx: 10, class: 'sv-fill' }, S.layers.back);
    const fixed = el('rect', { x: 130, y: 150, width: 100, height: 40, rx: 4, fill: '#7a7f86' }, S.layers.parts);
    for (let i = 0; i < 6; i++) el('ellipse', { cx: 145 + i * 14, cy: 170, rx: 5, ry: 18, fill: 'none', stroke: '#c8743a', 'stroke-width': 3 }, S.layers.parts);
    const mob = el('g', null, S.layers.parts);
    el('rect', { x: 130, y: 0, width: 100, height: 24, rx: 4, fill: '#9aa0a6' }, mob);
    el('rect', { x: 175, y: -60, width: 10, height: 60, fill: 'var(--scene-trait)' }, mob);
    const bridges = [0, 1, 2].map(i => el('rect', { x: 110 + i * 50, y: -66, width: 40, height: 8, rx: 2, fill: '#c8743a' }, mob));
    const spring = el('path', { fill: 'none', stroke: '#1fa55a', 'stroke-width': 3 }, S.layers.parts);
    [0, 1, 2].forEach(i => { el('rect', { x: 106 + i * 50, y: 36, width: 10, height: 10, fill: '#c8743a' }, S.layers.parts); el('rect', { x: 144 + i * 50, y: 36, width: 10, height: 10, fill: '#c8743a' }, S.layers.parts); S.text(130 + i * 50, 32, (1 + 2 * i) + '-' + (2 + 2 * i), 'small', S.layers.parts); });
    S.text(180, 222, 'Bobine A1-A2', 'small', S.layers.parts);
    const fl = new Flow(S.svg, 'M20 60 L106 41 M154 41 L340 60', { layer: S.layers.mid });
    let y = 0;
    CC.anim(dt => { const target = st.coil && !st.burnt && st.Usup >= st.Ucoil * 0.85 && st.Usup <= st.Ucoil * 1.1 ? 1 : 0; y += (target - y) * Math.min(1, dt * 12); mob.setAttribute('transform', `translate(0,${110 + y * 14})`); spring.setAttribute('d', `M240 ${110 + y * 14} q10 6 0 12 q-10 6 0 12 q10 6 0 12 L240 150`); });
    function closed() { return st.coil && !st.burnt && st.Usup >= st.Ucoil * 0.85 && st.Usup <= st.Ucoil * 1.1; }
    function draw() {
      if (st.coil && st.Usup > st.Ucoil * 1.5) st.burnt = true;
      fl.setSpeed(closed() ? -80 : 0);
      bridges.forEach(b => b.setAttribute('fill', closed() ? '#e39a5c' : '#c8743a'));
      S.chips([{ text: `Bobine ${st.Ucoil} V, alimentée en ${st.coil ? st.Usup + ' V' : '0 V'}` }, { text: st.burnt ? 'Bobine grillée (surtension)' : closed() ? 'Contacts de puissance fermés' : 'Contacts ouverts (ressort)', cls: st.burnt ? 'ko' : closed() ? 'ok' : '' }]);
      S.changed();
    }
    S.seg({ id: 'coil', label: 'Commande de la bobine', options: [{ v: 0, label: 'Non alimentée' }, { v: 1, label: 'Alimentée' }], value: 0 }, v => { st.coil = !!v; draw(); });
    S.seg({ id: 'Usup', label: 'Tension appliquée à la bobine', options: [{ v: 24, label: '24 V' }, { v: 230, label: '230 V' }, { v: 400, label: '400 V' }], value: 230 }, v => { st.Usup = v; draw(); });
    S.seg({ id: 'Ucoil', label: 'Tension nominale de la bobine', options: [{ v: 24, label: '24 V' }, { v: 230, label: '230 V' }], value: st.Ucoil }, v => { st.Ucoil = v; st.burnt = false; draw(); });
    draw();
    S.say('Circuit de commande (bobine) et circuit de puissance (contacts 1-2, 3-4, 5-6) sont séparés.');
    return { state: () => ({ coil: st.coil, closed: closed(), burnt: st.burnt, Ucoil: st.Ucoil, Usup: st.Usup }) };
  };

  /* --- Relais thermique : réglage au courant nominal du moteur --- */
  S_.rth = function (root, cfg, api) {
    const S = CC.stage(root, Object.assign({ vb: '0 0 360 200' }, cfg), api);
    const st = { In: cfg.In || 8.4, set: cfg.set || 6, load: 100, heat: 0, tripped: false };
    el('rect', { x: 40, y: 30, width: 150, height: 120, rx: 8, class: 'sv-fill' }, S.layers.back);
    const bims = [0, 1, 2].map(i => el('path', { fill: 'none', 'stroke-width': 6, 'stroke-linecap': 'round' }, S.layers.parts));
    const c9596 = el('line', { x1: 230, y1: 70, x2: 270, y2: 70, stroke: 'var(--scene-trait)', 'stroke-width': 5 }, S.layers.parts);
    S.text(250, 60, '95-96 (vers bobine KM)', 'small', S.layers.parts);
    el('circle', { cx: 300, cy: 130, r: 30, class: 'sv-fill' }, S.layers.parts); S.text(300, 135, 'M 3~', 'small', S.layers.parts);
    const msg = S.text(180, 190, '', 'small');
    const I = () => st.In * st.load / 100;
    CC.anim(dt => {
      if (st.tripped) return;
      const k = I() / st.set;
      if (k > 1.15) st.heat += dt * (k * k - 1.2) * 0.35; else st.heat = Math.max(0, st.heat - dt * 0.15);
      if (st.heat >= 1) { st.tripped = true; draw(); }
      const b = clamp(st.heat, 0, 1) * 22;
      bims.forEach((p, i) => { const x = 75 + i * 40; p.setAttribute('d', `M${x} 140 Q${x + b} 100 ${x + b * 1.3} 50`); p.setAttribute('stroke', `rgb(${180 + b * 3},${120 - b * 3},60)`); });
    });
    function draw() {
      c9596.setAttribute('y2', st.tripped ? 52 : 70);
      msg.textContent = st.tripped ? 'Relais déclenché : 95-96 ouvert, le contacteur retombe, le moteur s’arrête.' : I() / st.set > 1.15 ? 'Courant supérieur au réglage : les bilames chauffent…' : 'Fonctionnement normal.';
      S.chips([{ text: `Moteur : In plaque ${fmt(st.In)} A` }, { text: `Courant actuel ${fmt(I(), 1)} A` }, { text: `Réglage ${fmt(st.set, 1)} A`, cls: Math.abs(st.set - st.In) < 0.3 ? 'ok' : '' }, { text: st.tripped ? 'Déclenché' : 'Armé', cls: st.tripped ? 'ko' : 'ok' }]);
      S.changed();
    }
    S.slider({ id: 'set', label: 'Réglage du relais', min: 4, max: 12, step: 0.2, value: st.set, unit: 'A', d: 1 }, v => { st.set = v; draw(); });
    S.slider({ id: 'load', label: 'Charge du moteur', min: 50, max: 150, step: 10, value: st.load, unit: '%' }, v => { st.load = v; draw(); });
    S.button({ id: 'reset', label: 'Réarmer (bouton bleu)' }, () => { st.tripped = false; st.heat = 0; draw(); });
    draw();
    return { state: () => ({ set: st.set, In: st.In, load: st.load, I: I(), tripped: st.tripped }) };
  };

  /* --- Démarrage direct : commande (S1 arrêt NF, S2 marche NO, KM1 13-14 auto-maintien) et puissance --- */
  S_.demarrage = function (root, cfg, api) {
    const S = CC.stage(root, Object.assign({ vb: '0 0 360 240' }, cfg), api);
    const st = { km: false, f1: false, q1: true, s2: false, events: [], selfHold: cfg.selfHold ?? true, jam: false };
    // circuit de commande (à gauche)
    S.text(90, 16, 'Commande', 'small', S.layers.back); S.text(270, 16, 'Puissance', 'small', S.layers.back);
        el('path', { d: 'M40 40 L90 40 L90 60 M90 90 L90 110 M90 140 L90 170 L90 200 M90 200 L140 200', class: 'sv-wire thin' }, S.layers.back);
    const mk = (id, y, lab, nf) => { const g = el('g', { transform: `translate(90,${y})` }, S.layers.parts); el('rect', { x: -30, y: -16, width: 60, height: 32, class: 'hit' }, g); const lever = el('line', { x1: 0, y1: -12, x2: nf ? 0 : 10, y2: nf ? 12 : 10, class: 'sv-stroke', 'stroke-width': 3 }, g); el('text', { x: -14, y: 4, 'text-anchor': 'end', class: 'sv-text small', text: lab }, g); return { g, lever }; };
    const S1 = mk('S1', 75, 'S1 arrêt', true), S2 = mk('S2', 125, 'S2 marche', false);
    const hold = el('g', { transform: 'translate(120,125)' }, S.layers.parts); el('path', { d: 'M-30 -35 L0 -35 L0 -12 M0 12 L0 35 L-30 35', fill: 'none', class: 'sv-stroke' }, hold); const hl = el('line', { x1: 0, y1: -12, x2: 10, y2: 10, class: 'sv-stroke', 'stroke-width': 3 }, hold); el('text', { x: 14, y: 4, class: 'sv-text small', text: 'KM1 13-14' }, hold);
    const f1c = el('g', { transform: 'translate(90,155)' }, S.layers.parts); const f1l = el('line', { x1: 0, y1: -12, x2: 0, y2: 12, class: 'sv-stroke', 'stroke-width': 3 }, f1c); el('text', { x: -14, y: 4, 'text-anchor': 'end', class: 'sv-text small', text: 'F1 95-96' }, f1c);
    const coil = el('rect', { x: 70, y: 180, width: 40, height: 20, rx: 3, class: 'sv-fill' }, S.layers.parts); S.text(90, 215, 'KM1 (bobine)', 'small', S.layers.parts);
    // puissance (à droite)
    ['L1', 'L2', 'L3'].forEach((t, i) => { const x = 220 + i * 30; el('path', { d: `M${x} 30 L${x} 200`, class: 'sv-wire thin' }, S.layers.back); S.text(x, 26, t, 'small', S.layers.back); });
    const q1 = el('g', null, S.layers.parts); el('rect', { x: 190, y: 50, width: 120, height: 26, rx: 4, class: 'sv-fill' }, q1); S.text(250, 67, 'Q1 sectionneur', 'small', q1); S.tap(q1, 'Q1', () => { st.q1 = !st.q1; if (!st.q1) st.km = false; draw(); });
    const kmBox = el('rect', { x: 190, y: 95, width: 120, height: 26, rx: 4, class: 'sv-fill' }, S.layers.parts); S.text(250, 112, 'KM1 contacts', 'small', S.layers.parts);
    const f1Box = el('rect', { x: 190, y: 140, width: 120, height: 26, rx: 4, class: 'sv-fill' }, S.layers.parts); S.text(250, 157, 'F1 relais thermique', 'small', S.layers.parts);
    const mot = el('g', { transform: 'translate(250,205)' }, S.layers.parts); el('circle', { r: 20, class: 'sv-fill' }, mot); const fan = el('path', { d: 'M0 -14 L4 0 L0 14 L-4 0 Z', fill: 'var(--scene-trait)' }, mot);
    let a = 0; CC.anim(dt => { if (st.km && st.q1) { a += dt * 360 * 1.5; fan.setAttribute('transform', `rotate(${a})`); } });
    S.tap(S1.g, 'S1', () => { st.events.push('S1'); st.km = false; S1.lever.setAttribute('x2', 10); setTimeout(() => { S1.lever.setAttribute('x2', 0); }, 300); draw(); });
    S.tap(S2.g, 'S2', () => { st.events.push('S2'); st.s2 = true; if (!st.f1 && st.q1 && !st.jam) st.km = true; draw(); CC.later(() => { st.s2 = false; if (!st.selfHold) st.km = false; draw(); }, 400); });
    function draw() {
      S2.lever.setAttribute('x2', st.s2 ? 0 : 10); S2.lever.setAttribute('y2', st.s2 ? 12 : 10);
      hl.setAttribute('x2', st.km ? 0 : 10); hl.setAttribute('y2', st.km ? 12 : 10); hold.style.display = st.selfHold ? '' : 'none';
      f1l.setAttribute('x2', st.f1 ? 10 : 0);
      coil.style.fill = st.km ? 'var(--jaune)' : ''; kmBox.style.fill = st.km ? 'var(--jaune)' : ''; f1Box.style.fill = st.f1 ? 'var(--rouge)' : '';
      q1.querySelector('rect').style.fill = st.q1 ? '' : 'var(--ligne)';
      S.chips([{ text: st.q1 ? 'Q1 fermé' : 'Q1 ouvert (consigné)' }, { text: st.km ? 'KM1 enclenché : moteur en marche' : 'KM1 au repos : moteur arrêté', cls: st.km ? 'ok' : '' }, st.f1 ? { text: 'F1 déclenché (surcharge)', cls: 'ko' } : null]);
      S.changed();
    }
    S.button({ id: 'surcharge', label: 'Simuler une surcharge (F1)' }, () => { st.f1 = true; st.km = false; st.events.push('F1'); draw(); });
    S.button({ id: 'rearm', label: 'Réarmer F1' }, () => { st.f1 = false; draw(); });
    draw();
    S.say('Appuie sur S2 (marche) : KM1 s’enclenche et son contact 13-14 le maintient. S1 (arrêt) ou F1 coupent la bobine.');
    return { state: () => ({ km: st.km, f1: st.f1, q1: st.q1, events: st.events.slice(), has: e => st.events.includes(e) }) };
  };

  /* --- Variation de vitesse : fréquence → vitesse --- */
  S_.varvitesse = function (root, cfg, api) {
    const S = CC.stage(root, Object.assign({ vb: '0 0 360 200' }, cfg), api);
    const st = { f: 50, p: cfg.p || 2, g: 0.04 };
    el('rect', { x: 30, y: 50, width: 90, height: 90, rx: 10, class: 'sv-fill' }, S.layers.parts); S.text(75, 100, 'Variateur', 'small', S.layers.parts);
    const disp = S.text(75, 78, '', 'big', S.layers.parts);
    el('path', { d: 'M120 95 L210 95', class: 'sv-wire' }, S.layers.back);
    const fan = el('g', { transform: 'translate(270,95)' }, S.layers.parts); for (let i = 0; i < 4; i++) el('path', { d: 'M0 0 L10 -50 L-10 -50 Z', fill: '#4c6f8f', transform: `rotate(${i * 90})` }, fan); el('circle', { r: 8, fill: 'var(--scene-trait)' }, fan);
    let a = 0;
    const n = () => 60 * st.f / st.p * (1 - st.g);
    CC.anim(dt => { a += n() / 60 * dt * 360 * 0.05; fan.setAttribute('transform', `translate(270,95) rotate(${a})`); });
    function draw() { disp.textContent = st.f + ' Hz'; S.chips([{ text: `ns = 60 f / p = ${fmt(60 * st.f / st.p, 0)} tr/min` }, { text: `n ≈ ${fmt(n(), 0)} tr/min` }, { text: `U/f constant : U ≈ ${fmt(400 * st.f / 50, 0)} V`, cls: 'ok' }]); S.changed(); }
    S.slider({ id: 'f', label: 'Fréquence de sortie', min: 10, max: 60, step: 5, value: st.f, unit: 'Hz' }, v => { st.f = v; draw(); });
    S.seg({ id: 'p', label: 'Paires de pôles du moteur', options: [{ v: 1, label: '1' }, { v: 2, label: '2' }, { v: 3, label: '3' }], value: st.p }, v => { st.p = v; draw(); });
    draw();
    S.say('Le variateur change la fréquence (et la tension dans le même rapport) pour régler la vitesse : économies sur pompes et ventilateurs. Animation ralentie.');
    return { state: () => ({ f: st.f, p: st.p, n: n() }) };
  };

  /* --- Multimètre virtuel : fonction, calibre, points de mesure, choix dangereux signalés --- */
  S_.multimetre2 = function (root, cfg, api) {
    const S = CC.stage(root, Object.assign({ vb: '0 0 360 230' }, cfg), api);
    const st = { fn: 'off', where: null, live: cfg.live ?? true, broken: cfg.broken ?? false, danger: false };
    // circuit : prise 230 V, interrupteur, lampe ; bornes repérées
    el('path', { d: 'M200 40 L330 40 L330 200 L200 200', class: 'sv-wire thin' }, S.layers.back);
    el('rect', { x: 180, y: 20, width: 40, height: 200, rx: 6, class: 'sv-fill' }, S.layers.parts); S.text(200, 120, 'Prise', 'small', S.layers.parts);
    el('circle', { cx: 330, cy: 120, r: 16, class: 'sv-fill' }, S.layers.parts); el('path', { d: 'M318 108 L342 132 M318 132 L342 108', class: 'sv-stroke' }, S.layers.parts);
    if (st.broken) el('rect', { x: 260, y: 194, width: 14, height: 12, fill: 'var(--scene)' }, S.layers.parts);
    const pts = { prise: [215, 120, 'aux bornes de la prise (phase-neutre)'], lampe: [330, 150, 'aux bornes de la lampe'], fil: [270, 200, 'aux deux bouts du fil de retour'], serie: [330, 70, 'en coupant le circuit (en série)'] };
    Object.keys(pts).forEach(k => { const [x, y] = pts[k]; const g = el('g', null, S.layers.top); el('circle', { cx: x, cy: y, r: 8, fill: 'var(--jaune)', stroke: 'var(--noir)', 'stroke-width': 2 }, g); el('circle', { cx: x, cy: y, r: 20, class: 'hit' }, g); S.tap(g, 'p:' + k, () => { st.where = k; read(); }); });
    // appareil
    el('rect', { x: 20, y: 20, width: 130, height: 200, rx: 12, fill: '#ffc400', stroke: '#14140f', 'stroke-width': 2 }, S.layers.parts);
    el('rect', { x: 32, y: 32, width: 106, height: 44, rx: 4, fill: '#cfe3c8', stroke: '#14140f' }, S.layers.parts);
    const scr = el('text', { x: 85, y: 62, 'text-anchor': 'middle', style: 'font:700 18px ui-monospace,monospace', fill: '#14140f' }, S.layers.parts);
    const knob = el('text', { x: 85, y: 130, 'text-anchor': 'middle', style: 'font:700 14px sans-serif', fill: '#14140f' }, S.layers.parts);
    function read() {
      st.danger = false; let v = '----', warn = '';
      const live = st.live;
      if (st.fn === 'off') v = 'OFF';
      else if (!st.where) v = '0';
      else if (st.fn === 'vac') v = (st.where === 'prise' || st.where === 'lampe') ? (live && !(st.broken && st.where === 'lampe') ? (st.where === 'lampe' ? (st.broken ? '0.0' : '229') : '231') : '0.0') + ' V~' : st.where === 'fil' ? '0.0 V~' : '----';
      else if (st.fn === 'vdc') v = '0.0 V=', warn = (st.where === 'prise' && live) ? 'Position V⎓ sur de l’alternatif : lecture fausse.' : '';
      else if (st.fn === 'ohm' || st.fn === 'cont') {
        if (live && st.where !== 'fil') { st.danger = true; v = 'ERR'; warn = '⚠️ Ohmmètre/continuité SOUS TENSION : mesure fausse et appareil en danger. Couper et consigner d’abord.'; }
        else if (st.where === 'fil') v = st.broken ? 'OL' : (st.fn === 'cont' ? '0.1 Ω ♪' : '0.1 Ω');
        else if (st.where === 'lampe') v = '35 Ω';
        else v = 'OL';
      } else if (st.fn === 'a') {
        if (st.where === 'prise' || st.where === 'lampe') { st.danger = true; v = 'FUSE'; warn = '⚠️ Ampèremètre en parallèle sur une tension : court-circuit à travers l’appareil (fusible interne fondu au mieux).'; }
        else if (st.where === 'serie') v = live && !st.broken ? '0.26 A' : '0.00 A';
        else v = '0.00 A';
      }
      scr.textContent = v; knob.textContent = { off: 'OFF', vac: 'V~', vdc: 'V⎓', a: 'A', ohm: 'Ω', cont: '♪ continuité' }[st.fn];
      S.say(st.where ? `Pointes ${pts[st.where][2]}. ${warn}` : 'Choisis une fonction puis touche un point de mesure jaune.');
      S.chips([{ text: st.live ? 'Circuit SOUS tension' : 'Circuit HORS tension (consigné)', cls: st.live ? 'ko' : 'ok' }, st.danger ? { text: 'Choix dangereux', cls: 'ko' } : null]);
      st.reading = v; S.changed();
    }
    S.seg({ id: 'fn', label: 'Sélecteur', options: [{ v: 'off', label: 'OFF' }, { v: 'vac', label: 'V~' }, { v: 'vdc', label: 'V⎓' }, { v: 'a', label: 'A' }, { v: 'ohm', label: 'Ω' }, { v: 'cont', label: '♪' }], value: 'off' }, v => { st.fn = v; read(); });
    S.seg({ id: 'live', label: 'État du circuit', options: [{ v: 1, label: 'Sous tension' }, { v: 0, label: 'Hors tension' }], value: st.live ? 1 : 0 }, v => { st.live = !!v; read(); });
    read();
    return { state: () => ({ fn: st.fn, where: st.where, live: st.live, danger: st.danger, reading: st.reading }) };
  };

  /* --- Pince ampèremétrique : un conducteur, deux conducteurs, courant de fuite --- */
  S_.pince = function (root, cfg, api) {
    const S = CC.stage(root, Object.assign({ vb: '0 0 360 200' }, cfg), api);
    const st = { pos: cfg.pos || 'cable', I: 9.6, leak: cfg.leak || 0 };
    const cables = { L: [140, '#8a5a2b'], N: [180, '#2e6fd8'], PE: [220, '#1fa55a'] };
    Object.keys(cables).forEach(k => { const [x, c] = cables[k]; el('line', { x1: x, y1: 10, x2: x, y2: 190, stroke: c, 'stroke-width': 8 }, S.layers.back); S.text(x, 200, k, 'small', S.layers.back); });
    const jaw = el('ellipse', { cy: 100, ry: 28, fill: 'none', stroke: '#e5372c', 'stroke-width': 8 }, S.layers.parts);
    el('rect', { x: 20, y: 60, width: 80, height: 70, rx: 8, fill: '#ffc400', stroke: '#14140f', 'stroke-width': 2 }, S.layers.parts);
    const scr = el('text', { x: 60, y: 100, 'text-anchor': 'middle', style: 'font:700 16px ui-monospace,monospace', fill: '#14140f' }, S.layers.parts);
    function val() { if (st.pos === 'L') return st.I; if (st.pos === 'N') return st.I - st.leak / 1000; if (st.pos === 'LN') return st.leak / 1000; return st.leak / 1000; }
    function draw() {
      const x = { L: 140, N: 180, LN: 160, cable: 180 }[st.pos], rx = { L: 22, N: 22, LN: 44, cable: 64 }[st.pos];
      jaw.setAttribute('cx', x); jaw.setAttribute('rx', rx);
      const v = val(); scr.textContent = v < 0.1 ? fmt(v * 1000, 0) + ' mA' : fmt(v, 2) + ' A';
      S.chips([{ text: { L: 'Autour de la phase seule', N: 'Autour du neutre seul', LN: 'Autour de L + N', cable: 'Autour du câble entier (L+N+PE)' }[st.pos] }, { text: st.pos === 'LN' ? 'Lecture = courant de fuite (aller – retour)' : st.pos === 'L' ? 'Lecture = courant consommé' : '' }]);
      S.changed();
    }
    S.seg({ id: 'pos', label: 'Position des mâchoires', options: [{ v: 'L', label: 'Phase seule' }, { v: 'N', label: 'Neutre seul' }, { v: 'LN', label: 'Phase + neutre' }, { v: 'cable', label: 'Câble entier' }], value: st.pos }, v => { st.pos = v; draw(); });
    S.slider({ id: 'leak', label: 'Fuite vers la terre (fictive)', min: 0, max: 40, step: 2, value: st.leak, unit: 'mA' }, v => { st.leak = v; draw(); });
    draw();
    return { state: () => ({ pos: st.pos, leak: st.leak, reading: val() }) };
  };

  /* --- Mesure d'isolement (simulée) --- */
  S_.isolement = function (root, cfg, api) {
    const S = CC.stage(root, Object.assign({ vb: '0 0 360 200' }, cfg), api);
    const st = { cut: false, unplug: false, circuit: cfg.circuit || 'sain', done: null, min: cfg.min || 1 };
    const R = { sain: 250, humide: 0.3, abime: 0.05 };
    el('rect', { x: 30, y: 40, width: 120, height: 110, rx: 10, fill: '#ffc400', stroke: '#14140f', 'stroke-width': 2 }, S.layers.parts);
    el('rect', { x: 42, y: 52, width: 96, height: 36, rx: 3, fill: '#cfe3c8', stroke: '#14140f' }, S.layers.parts);
    const scr = el('text', { x: 90, y: 76, 'text-anchor': 'middle', style: 'font:700 14px ui-monospace,monospace', fill: '#14140f' }, S.layers.parts);
    S.text(90, 120, '500 V ⎓', 'small', S.layers.parts);
    el('path', { d: 'M150 80 L240 80 M150 110 L240 110', class: 'sv-wire thin' }, S.layers.back);
    el('rect', { x: 240, y: 60, width: 90, height: 70, rx: 8, class: 'sv-fill' }, S.layers.parts); S.text(285, 100, 'Circuit testé', 'small', S.layers.parts);
    const msg = S.text(180, 180, '', 'small');
    function draw() {
      const val = st.done ? (R[st.circuit] >= 200 ? '> 200 MΩ' : fmt(R[st.circuit], 2) + ' MΩ') : '---';
      scr.textContent = val;
      const ok = st.done && R[st.circuit] >= st.min;
      msg.textContent = !st.done ? 'Mesure entre conducteurs actifs et terre, installation hors tension.' : ok ? 'Isolement satisfaisant.' : 'Isolement insuffisant : chercher l’humidité ou le conducteur abîmé.';
      S.chips([{ text: st.cut ? 'Hors tension, consigné' : 'SOUS tension', cls: st.cut ? 'ok' : 'ko' }, { text: st.unplug ? 'Récepteurs débranchés' : 'Récepteurs branchés' }, st.done ? { text: ok ? 'Conforme (seuil de l’exercice : ' + st.min + ' MΩ)' : 'Défaut d’isolement', cls: ok ? 'ok' : 'ko' } : null]);
      S.changed();
    }
    S.button({ id: 'cut', label: '1. Consigner (hors tension)' }, () => { st.cut = true; st.done = null; draw(); });
    S.button({ id: 'unplug', label: '2. Débrancher les récepteurs' }, () => { st.unplug = true; st.done = null; draw(); });
    S.button({ id: 'test', label: '3. Lancer la mesure' }, () => { if (!st.cut) { S.say('⚠️ Interdit sous tension : consigne d’abord.'); st.done = null; S.changed(); return; } if (!st.unplug) S.say('Récepteurs branchés : la mesure peut être faussée ou les endommager.'); st.done = true; draw(); });
    S.seg({ id: 'circuit', label: 'Circuit (cas simulé)', options: [{ v: 'sain', label: 'Circuit A' }, { v: 'humide', label: 'Circuit B' }, { v: 'abime', label: 'Circuit C' }], value: st.circuit }, v => { st.circuit = v; st.done = null; draw(); });
    draw();
    S.say('Valeur minimale à retenir : celle de la norme en vigueur (l’exercice utilise ' + st.min + ' MΩ ; à vérifier dans le texte).');
    return { state: () => ({ cut: st.cut, unplug: st.unplug, done: !!st.done, circuit: st.circuit, R: R[st.circuit], ok: !!st.done && R[st.circuit] >= st.min }) };
  };

  /* --- Liste de contrôles : étapes à réaliser dans l'ordre, chaque étape révèle un résultat --- */
  S_.checklist = function (root, cfg, api) {
    const S = CC.stage(root, Object.assign({ vb: `0 0 360 ${40 + cfg.items.length * 34}` }, cfg), api);
    const st = { done: [], order: true };
    cfg.items.forEach((it, i) => {
      const y = 24 + i * 34;
      const g = el('g', null, S.layers.parts);
      const box = el('rect', { x: 10, y: y - 14, width: 340, height: 28, rx: 8, class: 'sv-fill' }, g);
      const chk = el('text', { x: 26, y: y + 5, 'text-anchor': 'middle', class: 'sv-text', text: '○' }, g);
      el('text', { x: 44, y: y + 5, class: 'sv-text small', text: it.label }, g);
      const res = el('text', { x: 342, y: y + 5, 'text-anchor': 'end', class: 'sv-text small', text: '' }, g);
      S.tap(g, it.id, () => {
        if (st.done.includes(it.id)) return;
        if (st.done.length !== i) st.order = false;
        st.done.push(it.id); chk.textContent = '✓'; res.textContent = it.res || ''; box.style.stroke = it.bad ? 'var(--rouge)' : 'var(--vert)';
        S.say(it.label + (it.info ? ' : ' + it.info : ''));
        S.chips([{ text: `${st.done.length}/${cfg.items.length} étapes` }, { text: st.order ? 'Ordre respecté' : 'Ordre non respecté', cls: st.order ? 'ok' : 'ko' }]);
        S.changed();
      });
    });
    S.chips([{ text: `0/${cfg.items.length} étapes` }]);
    return { state: () => ({ done: st.done.slice(), order: st.order, all: st.done.length === cfg.items.length }) };
  };
})();
