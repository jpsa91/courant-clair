/* Formation CAP — animations : réseau en étoile, brassage, transmission (affaiblissement), thermostat (hystérésis),
   programmation horaire, délestage, scénario domotique, portes logiques, symbole d'habilitation, devis. */
(function () {
  'use strict';
  const { el, fmt, clamp, Flow } = CC;
  const S_ = CC.scenes;

  /* --- Réseau en étoile : box → switch → prises RJ45 → équipements --- */
  S_.reseau = function (root, cfg, api) {
    const S = CC.stage(root, Object.assign({ vb: '0 0 360 220' }, cfg), api);
    const devs = [{ id: 'pc', n: 'Ordinateur', x: 60, y: 180, ic: '💻' }, { id: 'tv', n: 'TV', x: 150, y: 190, ic: '📺' }, { id: 'cam', n: 'Caméra', x: 240, y: 190, ic: '📷' }, { id: 'nas', n: 'Disque réseau', x: 320, y: 170, ic: '🗄️' }];
    const st = { cut: {}, topo: 'etoile' };
    el('rect', { x: 150, y: 20, width: 60, height: 30, rx: 6, class: 'sv-fill' }, S.layers.parts); S.text(180, 40, 'Box', 'small', S.layers.parts);
    el('rect', { x: 140, y: 80, width: 80, height: 26, rx: 6, class: 'sv-fill' }, S.layers.parts); S.text(180, 97, 'Switch / brassage', 'small', S.layers.parts);
    el('path', { d: 'M180 50 L180 80', class: 'sv-wire thin' }, S.layers.back);
    const links = el('g', null, S.layers.back), F = {};
    devs.forEach(d => {
      const g = el('g', null, S.layers.parts); el('text', { x: d.x, y: d.y, 'text-anchor': 'middle', style: 'font-size:22px', text: d.ic }, g); el('text', { x: d.x, y: d.y + 16, 'text-anchor': 'middle', class: 'sv-text small', text: d.n }, g);
      const hit = el('g', null, S.layers.top); el('path', { d: `M180 106 L${d.x} ${d.y - 22}`, stroke: 'transparent', 'stroke-width': 24, fill: 'none' }, hit);
      S.tap(hit, 'c:' + d.id, () => { st.cut[d.id] = !st.cut[d.id]; draw(); });
      F[d.id] = new Flow(S.svg, `M180 106 L${d.x} ${d.y - 22}`, { layer: S.layers.mid, color: '#9b59b6', spacing: 14 });
    });
    function online(id) { if (st.topo === 'etoile') return !st.cut[id]; const i = devs.findIndex(d => d.id === id); return devs.slice(0, i + 1).every(d => !st.cut[d.id]); }
    function draw() {
      links.innerHTML = '';
      devs.forEach((d, i) => { const from = st.topo === 'etoile' || i === 0 ? [180, 106] : [devs[i - 1].x, devs[i - 1].y - 22]; el('path', { d: `M${from[0]} ${from[1]} L${d.x} ${d.y - 22}`, stroke: st.cut[d.id] ? 'var(--rouge)' : '#9b59b6', 'stroke-width': 3, 'stroke-dasharray': st.cut[d.id] ? '6 5' : '', fill: 'none' }, links); F[d.id].setSpeed(online(d.id) ? 50 : 0); F[d.id].setVisible(st.topo === 'etoile'); });
      S.chips(devs.map(d => ({ text: d.n + (online(d.id) ? ' : connecté' : ' : hors ligne'), cls: online(d.id) ? 'ok' : 'ko' })));
      S.changed();
    }
    S.seg({ id: 'topo', label: 'Câblage', options: [{ v: 'etoile', label: 'En étoile (norme)' }, { v: 'serie', label: 'En guirlande' }], value: 'etoile' }, v => { st.topo = v; draw(); });
    draw();
    S.say('Touche un câble pour le couper et observe ce qui reste connecté.');
    return { state: () => ({ topo: st.topo, cut: Object.assign({}, st.cut), online: devs.filter(d => online(d.id)).map(d => d.id) }) };
  };

  /* --- Transmission : longueur, catégorie de câble, affaiblissement --- */
  S_.signal = function (root, cfg, api) {
    const S = CC.stage(root, Object.assign({ vb: '0 0 360 200' }, cfg), api);
    const st = { L: cfg.L || 30, cat: 6 };
    const wave = el('path', { fill: 'none', stroke: '#9b59b6', 'stroke-width': 3 }, S.layers.parts);
    el('line', { x1: 20, y1: 90, x2: 340, y2: 90, stroke: 'var(--ligne)' }, S.layers.back);
    S.text(30, 30, 'Émetteur', 'small', S.layers.back, 'start'); S.text(330, 30, 'Récepteur', 'small', S.layers.back, 'end');
    function q() { return clamp(1 - Math.max(0, st.L - (st.cat >= 6 ? 90 : 70)) / 40, 0, 1) * (st.L <= 100 ? 1 : 0.4); }
    function draw() {
      const pts = []; const a = q();
      for (let i = 0; i <= 320; i++) { const att = 1 - (i / 320) * (1 - a); const v = Math.sign(Math.sin(i / 10)) * 30 * att + (1 - a) * Math.sin(i * 1.7) * 6; pts.push([20 + i, 90 - v]); }
      wave.setAttribute('d', CC.pathD(pts));
      const ok = st.L <= 100;
      S.chips([{ text: `Câble cat. ${st.cat}, ${st.L} m` }, { text: ok ? 'Liaison dans la limite des 100 m' : 'Au-delà de 100 m : liaison non garantie', cls: ok ? 'ok' : 'ko' }, { text: `Qualité du signal ${fmt(a * 100, 0)} %` }]);
      S.changed();
    }
    S.slider({ id: 'L', label: 'Longueur du lien', min: 10, max: 150, step: 10, value: st.L, unit: 'm' }, v => { st.L = v; draw(); });
    S.seg({ id: 'cat', label: 'Catégorie', options: [{ v: 5, label: 'Cat. 5e' }, { v: 6, label: 'Cat. 6' }, { v: 7, label: 'Cat. 6A/7' }], value: 6 }, v => { st.cat = v; draw(); });
    draw();
    S.say('Signal numérique : des 0 et des 1. Il s’affaiblit et se déforme avec la longueur. Modèle illustratif.');
    return { state: () => ({ L: st.L, cat: st.cat, ok: st.L <= 100 }) };
  };

  /* --- Thermostat : consigne, différentiel (hystérésis), courbe de température --- */
  S_.thermostat = function (root, cfg, api) {
    const S = CC.stage(root, Object.assign({ vb: '0 0 360 220' }, cfg), api);
    const st = { set: cfg.set || 19, hyst: 0.5, T: 16, heat: false, ext: 5, hist: [] };
    const gx = 30, gy = 170, gw = 300, gh = 130;
    el('path', { d: `M${gx} ${gy - gh} L${gx} ${gy} L${gx + gw} ${gy}`, class: 'sv-stroke' }, S.layers.back);
    const setL = el('line', { x1: gx, x2: gx + gw, stroke: '#e0a800', 'stroke-dasharray': '6 4' }, S.layers.back);
    const curve = el('path', { fill: 'none', stroke: '#e5372c', 'stroke-width': 2.5 }, S.layers.parts);
    const yT = t => gy - (t - 10) / 15 * gh;
    for (let t = 10; t <= 25; t += 5) S.text(gx - 4, yT(t) + 4, t + '°', 'small', S.layers.back, 'end');
    CC.anim(dt => {
      if (st.T < st.set - st.hyst) st.heat = true; else if (st.T > st.set + st.hyst) st.heat = false;
      st.T += dt * ((st.heat ? 1.2 : 0) - (st.T - st.ext) * 0.04);
      st.hist.push(st.T); if (st.hist.length > gw) st.hist.shift();
      curve.setAttribute('d', CC.pathD(st.hist.map((t, i) => [gx + i, yT(t)])));
    });
    function draw() {
      setL.setAttribute('y1', yT(st.set)); setL.setAttribute('y2', yT(st.set));
      S.chips([{ text: `Consigne ${fmt(st.set, 1)} °C` }, { text: `Différentiel ± ${fmt(st.hyst, 1)} °C` }, { text: `Extérieur ${st.ext} °C` }]);
      S.changed();
    }
    CC.every(() => { S.say(`Température ${fmt(st.T, 1)} °C — chauffage ${st.heat ? 'EN MARCHE' : 'à l’arrêt'}`); }, 300);
    S.slider({ id: 'set', label: 'Consigne', min: 15, max: 23, step: 0.5, value: st.set, unit: '°C', d: 1 }, v => { st.set = v; draw(); });
    S.slider({ id: 'hyst', label: 'Différentiel (écart toléré)', min: 0.2, max: 2, step: 0.1, value: st.hyst, unit: '°C', d: 1 }, v => { st.hyst = v; draw(); });
    S.slider({ id: 'ext', label: 'Température extérieure', min: -5, max: 15, step: 1, value: st.ext, unit: '°C' }, v => { st.ext = v; draw(); });
    draw();
    return { state: () => ({ set: st.set, hyst: st.hyst, T: st.T, heat: st.heat }) };
  };

  /* --- Programmation horaire : confort / éco sur 24 h --- */
  S_.prog = function (root, cfg, api) {
    const S = CC.stage(root, Object.assign({ vb: '0 0 360 170' }, cfg), api);
    const st = { h: Array.from({ length: 24 }, (_, i) => (cfg.init || []).includes(i)) };
    const g = el('g', null, S.layers.parts);
    for (let i = 0; i < 24; i++) {
      const x = 12 + i * 14, cell = el('g', null, g);
      const r = el('rect', { x, y: 40, width: 12, height: 60, rx: 2 }, cell); el('rect', { x: x - 1, y: 36, width: 14, height: 70, class: 'hit' }, cell);
      if (i % 3 === 0) S.text(x + 6, 120, i + 'h', 'small', g);
      S.tap(cell, 'h' + i, () => { st.h[i] = !st.h[i]; draw(); });
      st['r' + i] = r;
    }
    function draw() {
      for (let i = 0; i < 24; i++) st['r' + i].setAttribute('fill', st.h[i] ? '#ff8a3d' : '#9fc5e8');
      const n = st.h.filter(Boolean).length;
      S.chips([{ text: `Confort : ${n} h` }, { text: `Éco : ${24 - n} h` }, { text: `Économie estimée ≈ ${fmt((24 - n) / 24 * 3.5 * 7, 0)} % (ordre de grandeur)` }]);
      S.changed();
    }
    draw();
    S.say('Orange = confort, bleu = éco. Touche une heure pour la changer.');
    return { state: () => ({ h: st.h.slice(), confort: st.h.map((v, i) => v ? i : -1).filter(i => i >= 0) }) };
  };

  /* --- Délestage : priorité des charges selon la puissance souscrite --- */
  S_.delestage = function (root, cfg, api) {
    const S = CC.stage(root, Object.assign({ vb: '0 0 360 200' }, cfg), api);
    const L = [{ id: 'chauffage', n: 'Chauffage', P: 4, prio: 2 }, { id: 'ce', n: 'Chauffe-eau', P: 2.4, prio: 3 }, { id: 'four', n: 'Four', P: 2.5, prio: 1 }, { id: 'll', n: 'Lave-linge', P: 2, prio: 1 }];
    const st = { on: { chauffage: true, ce: true, four: false, ll: false }, kva: cfg.kva || 9, deles: true };
    const g = el('g', null, S.layers.parts);
    L.forEach((l, i) => { const x = 20 + i * 85; const b = el('g', null, g); el('rect', { x, y: 30, width: 75, height: 50, rx: 8, class: 'sv-fill' }, b); el('text', { x: x + 37, y: 52, 'text-anchor': 'middle', class: 'sv-text small', text: l.n }, b); el('text', { x: x + 37, y: 70, 'text-anchor': 'middle', class: 'sv-text small', text: l.P + ' kW' }, b); S.tap(b, l.id, () => { st.on[l.id] = !st.on[l.id]; draw(); }); l._b = b; });
    const bar = el('rect', { x: 20, y: 120, height: 26, rx: 4 }, S.layers.parts); el('rect', { x: 20, y: 120, width: 320, height: 26, rx: 4, fill: 'none', stroke: 'var(--scene-trait)' }, S.layers.parts);
    const lim = el('line', { y1: 112, y2: 154, stroke: 'var(--rouge)', 'stroke-width': 3 }, S.layers.parts);
    const msg = S.text(180, 180, '', 'small');
    function compute() {
      const asked = L.filter(l => st.on[l.id]); let tot = asked.reduce((a, l) => a + l.P, 0); const shed = [];
      if (st.deles) { const order = asked.slice().sort((a, b) => b.prio - a.prio); for (const l of order) { if (tot <= st.kva) break; shed.push(l.id); tot -= l.P; } }
      return { tot, shed, trip: tot > st.kva };
    }
    function draw() {
      const c = compute(); const k = 320 / 12;
      L.forEach(l => { l._b.querySelector('rect').style.fill = c.shed.includes(l.id) ? '#ffd9c0' : st.on[l.id] ? 'var(--jaune)' : ''; });
      bar.setAttribute('width', Math.min(320, c.tot * k)); bar.setAttribute('fill', c.trip ? '#e5372c' : '#1fa55a');
      lim.setAttribute('x1', 20 + st.kva * k); lim.setAttribute('x2', 20 + st.kva * k);
      msg.textContent = c.trip ? 'Dépassement : le disjoncteur de branchement va couper toute la maison !' : c.shed.length ? 'Délestage : ' + c.shed.map(i => L.find(l => l.id === i).n).join(', ') + ' coupé(s) temporairement' : 'Puissance appelée sous l’abonnement';
      S.chips([{ text: `Appelé ${fmt(c.tot, 1)} kW` }, { text: `Abonnement ≈ ${st.kva} kVA` }, { text: st.deles ? 'Délesteur actif' : 'Sans délesteur', cls: st.deles ? 'ok' : '' }]);
      S.changed();
    }
    S.seg({ id: 'deles', label: 'Gestionnaire d’énergie (délesteur)', options: [{ v: 1, label: 'Actif' }, { v: 0, label: 'Absent' }], value: 1 }, v => { st.deles = !!v; draw(); });
    draw();
    S.say('Touche les appareils pour les allumer. Le délesteur coupe d’abord les charges les moins prioritaires (chauffe-eau, puis chauffage). Modèle simplifié (kW ≈ kVA).');
    return { state: () => Object.assign({ on: Object.assign({}, st.on), deles: st.deles }, compute()) };
  };

  /* --- Scénario domotique : déclencheur + actions --- */
  S_.scenario = function (root, cfg, api) {
    const S = CC.stage(root, Object.assign({ vb: '0 0 360 120' }, cfg), api);
    const st = { trig: null, acts: {} };
    const box = el('g', null, S.layers.parts);
    function draw() {
      box.innerHTML = '';
      el('rect', { x: 10, y: 15, width: 110, height: 90, rx: 10, class: 'sv-fill' }, box); S.text(65, 35, 'SI…', 'big', box); S.text(65, 70, st.trig ? { depart: 'Bouton « Départ »', nuit: 'Il fait nuit', ouverture: 'Porte ouverte la nuit' }[st.trig] : '?', 'small', box);
      el('path', { d: 'M120 60 L150 60', class: 'sv-stroke' }, box);
      el('rect', { x: 150, y: 15, width: 200, height: 90, rx: 10, class: 'sv-fill' }, box); S.text(250, 35, 'ALORS…', 'big', box);
      const a = Object.keys(st.acts).filter(k => st.acts[k]); a.forEach((k, i) => S.text(250, 55 + i * 13, '• ' + { lum: 'éteindre les lumières', volets: 'fermer les volets', chauffage: 'chauffage en éco', alarme: 'activer l’alarme', prises: 'couper les prises commandées' }[k], 'small', box));
      S.changed();
    }
    S.seg({ id: 'trig', label: 'Déclencheur', options: [{ v: 'depart', label: 'Bouton Départ' }, { v: 'nuit', label: 'Tombée de la nuit' }, { v: 'ouverture', label: 'Ouverture de porte la nuit' }], value: null }, v => { st.trig = v; draw(); });
    ['lum', 'volets', 'chauffage', 'alarme', 'prises'].forEach(k => S.seg({ id: k, label: { lum: 'Lumières', volets: 'Volets', chauffage: 'Chauffage', alarme: 'Alarme', prises: 'Prises commandées' }[k], options: [{ v: 0, label: 'Ne rien faire' }, { v: 1, label: 'Inclure' }], value: 0 }, v => { st.acts[k] = !!v; draw(); }));
    draw();
    return { state: () => ({ trig: st.trig, acts: Object.assign({}, st.acts) }) };
  };

  /* --- Portes logiques ET / OU / NON --- */
  S_.logique = function (root, cfg, api) {
    const S = CC.stage(root, Object.assign({ vb: '0 0 360 170' }, cfg), api);
    const st = { a: false, b: false, op: cfg.op || 'ET' };
    const g = el('g', null, S.layers.parts);
    const out = () => st.op === 'ET' ? st.a && st.b : st.op === 'OU' ? st.a || st.b : !st.a;
    function draw() {
      g.innerHTML = '';
      const inp = (y, v, lab, id) => { const b = el('g', null, g); el('circle', { cx: 50, cy: y, r: 16, fill: v ? '#1fa55a' : 'var(--carte)', stroke: 'var(--scene-trait)', 'stroke-width': 2 }, b); el('text', { x: 50, y: y + 4, 'text-anchor': 'middle', class: 'sv-text small', text: v ? '1' : '0' }, b); el('text', { x: 50, y: y - 22, 'text-anchor': 'middle', class: 'sv-text small', text: lab }, b); el('circle', { cx: 50, cy: y, r: 24, class: 'hit' }, b); S.tap(b, id, () => { st[id] = !st[id]; draw(); }); el('line', { x1: 66, y1: y, x2: 140, y2: y, class: 'sv-stroke' }, g); };
      inp(60, st.a, 'Entrée A', 'a'); if (st.op !== 'NON') inp(120, st.b, 'Entrée B', 'b');
      el('rect', { x: 140, y: 40, width: 80, height: 100, rx: 10, class: 'sv-fill' }, g); el('text', { x: 180, y: 96, 'text-anchor': 'middle', class: 'sv-text big', text: st.op === 'ET' ? '&' : st.op === 'OU' ? '≥1' : '1 ○' }, g);
      el('line', { x1: 220, y1: 90, x2: 280, y2: 90, class: 'sv-stroke' }, g);
      el('circle', { cx: 300, cy: 90, r: 20, fill: out() ? 'var(--jaune)' : 'var(--carte)', stroke: 'var(--scene-trait)', 'stroke-width': 2 }, g); el('text', { x: 300, y: 125, 'text-anchor': 'middle', class: 'sv-text small', text: 'Sortie ' + (out() ? '1' : '0') }, g);
      S.chips([{ text: st.op === 'ET' ? 'ET : 1 si A ET B valent 1' : st.op === 'OU' ? 'OU : 1 si A OU B vaut 1' : 'NON : inverse A' }]);
      S.changed();
    }
    S.seg({ id: 'op', label: 'Fonction', options: [{ v: 'ET', label: 'ET' }, { v: 'OU', label: 'OU' }, { v: 'NON', label: 'NON' }], value: st.op }, v => { st.op = v; draw(); });
    draw();
    return { state: () => ({ a: st.a, b: st.b, op: st.op, out: out() }) };
  };

  /* --- Construire un symbole d'habilitation --- */
  S_.habil = function (root, cfg, api) {
    const S = CC.stage(root, Object.assign({ vb: '0 0 360 130' }, cfg), api);
    const st = { d: 'B', n: cfg.n || '2', l: 'V' };
    const D = { B: 'basse tension (et TBT)', H: 'haute tension' }, N = { '0': 'travaux d’ordre non électrique', '1': 'exécutant de travaux d’ordre électrique', '2': 'chargé de travaux d’ordre électrique', R: 'intervention BT générale (dépannage)', S: 'intervention BT élémentaire', C: 'consignation', E: 'opérations spécifiques (essai, mesurage, vérification, manœuvre)' };
    const Lt = { '': 'aucune', V: 'travail au voisinage', T: 'travaux sous tension', N: 'nettoyage sous tension', X: 'spécial' };
    const t = S.text(180, 60, '', '', S.layers.parts); t.setAttribute('style', 'font:900 44px sans-serif');
    const d1 = S.text(180, 95, '', 'small', S.layers.parts), d2 = S.text(180, 112, '', 'small', S.layers.parts);
    const withL = () => ['1', '2'].includes(st.n) || (st.n === '0' && st.d === 'H');
    function sym() { return st.d + st.n + (withL() ? st.l : ''); }
    function draw() {
      t.textContent = sym();
      d1.textContent = `${D[st.d]} — ${N[st.n]}`; d2.textContent = withL() && st.l ? 'Lettre : ' + Lt[st.l] : (st.n === '0' && st.d === 'B' ? 'Il n’existe pas de B0V.' : '');
      S.chips([{ text: sym() === 'B1V' ? 'B1V : niveau visé par le référentiel CAP' : 'Symbole ' + sym(), cls: sym() === 'B1V' ? 'ok' : '' }]);
      S.changed();
    }
    S.seg({ id: 'd', label: 'Domaine de tension', options: [{ v: 'B', label: 'B' }, { v: 'H', label: 'H' }], value: 'B' }, v => { st.d = v; draw(); });
    S.seg({ id: 'n', label: 'Type d’opération', options: ['0', '1', '2', 'R', 'S', 'C', 'E'].map(v => ({ v, label: v })), value: st.n }, v => { st.n = v; draw(); });
    S.seg({ id: 'l', label: 'Lettre additionnelle', options: [{ v: '', label: 'aucune' }, { v: 'V', label: 'V' }, { v: 'T', label: 'T' }, { v: 'N', label: 'N' }], value: 'V' }, v => { st.l = v; draw(); });
    draw();
    return { state: () => ({ sym: sym() }) };
  };

  /* --- Devis : quantités × prix, HT, TVA, TTC --- */
  S_.devis = function (root, cfg, api) {
    const S = CC.stage(root, Object.assign({ vb: '0 0 360 220' }, cfg), api);
    const lines = cfg.lines || [{ id: 'prise', n: 'Prise 2P+T posée', pu: 45, q: 3 }, { id: 'cable', n: 'Câble 3G2,5 (m)', pu: 2.2, q: 20 }, { id: 'disj', n: 'Disjoncteur 20 A', pu: 18, q: 1 }, { id: 'mo', n: 'Main-d’œuvre (h)', pu: 50, q: 2 }];
    const st = { q: {}, tva: cfg.tva || 20 };
    lines.forEach(l => st.q[l.id] = l.q);
    const g = el('g', null, S.layers.parts);
    function tot() { const ht = lines.reduce((a, l) => a + l.pu * st.q[l.id], 0); return { ht, tva: ht * st.tva / 100, ttc: ht * (1 + st.tva / 100) }; }
    function draw() {
      g.innerHTML = '';
      lines.forEach((l, i) => { const y = 24 + i * 24; el('text', { x: 14, y, class: 'sv-text small', text: l.n }, g); el('text', { x: 230, y, 'text-anchor': 'end', class: 'sv-text small', text: `${st.q[l.id]} × ${fmt(l.pu, 2)} €` }, g); el('text', { x: 346, y, 'text-anchor': 'end', class: 'sv-text small', text: fmt(l.pu * st.q[l.id], 2) + ' €' }, g); });
      const t = tot(), y0 = 30 + lines.length * 24;
      el('line', { x1: 14, y1: y0 - 10, x2: 346, y2: y0 - 10, stroke: 'var(--ligne)' }, g);
      [['Total HT', t.ht], [`TVA ${st.tva} %`, t.tva], ['Total TTC', t.ttc]].forEach(([k, v], i) => { el('text', { x: 230, y: y0 + 8 + i * 20, 'text-anchor': 'end', class: 'sv-text' + (i === 2 ? ' big' : ' small'), text: k }, g); el('text', { x: 346, y: y0 + 8 + i * 20, 'text-anchor': 'end', class: 'sv-text' + (i === 2 ? ' big' : ' small'), text: fmt(v, 2) + ' €' }, g); });
      S.changed();
    }
    lines.forEach(l => S.slider({ id: 'q_' + l.id, label: 'Quantité : ' + l.n, min: 0, max: l.id === 'cable' ? 50 : 10, step: 1, value: l.q }, v => { st.q[l.id] = v; draw(); }));
    S.seg({ id: 'tva', label: 'Taux de TVA (exemple)', options: [{ v: 20, label: '20 %' }, { v: 10, label: '10 %' }, { v: 5.5, label: '5,5 %' }], value: st.tva }, v => { st.tva = v; draw(); });
    draw();
    S.say('Prix fictifs. Les taux de TVA dépendent de la nature des travaux et du logement : à vérifier auprès de l’administration fiscale à la date du devis.');
    return { state: () => Object.assign({ q: Object.assign({}, st.q), tvaRate: st.tva }, tot()) };
  };
})();
