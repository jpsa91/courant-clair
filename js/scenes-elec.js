/* Courant Clair — scènes spécialisées électricité */
(function () {
  'use strict';
  const { el, h, Flow, fmt, clamp, later, every } = CC;
  const S_ = CC.scenes;

  /* Énergie et facture : appareil × durée → kWh → euros. */
  S_.energy = function (root, cfg, api) {
    const S = CC.stage(root, cfg, api);
    const apps = cfg.apps || [
      { v: 'tv', label: 'TV 100 W', P: 100, icon: 'tv' },
      { v: 'radiateur', label: 'Radiateur 1 000 W', P: 1000, icon: 'radiateur' },
      { v: 'bouilloire', label: 'Bouilloire 2 000 W', P: 2000, icon: 'bouilloire' },
      { v: 'four', label: 'Four 3 000 W', P: 3000, icon: 'four' }];
    const price = cfg.price || 0.2;
    const st = { app: apps[0].v, hours: 1 };
    el('path', { d: 'M40 120 L140 120', class: 'sv-wire' }, S.layers.back);
    el('path', { d: 'M220 120 L300 120', class: 'sv-wire' }, S.layers.back);
    const flow = new Flow(S.svg, 'M40 120 L140 120 M220 120 L300 120', { layer: S.layers.mid });
    // compteur
    el('rect', { x: 140, y: 80, width: 80, height: 80, rx: 10, class: 'sv-fill' }, S.layers.parts);
    S.text(180, 100, 'Compteur', 'small', S.layers.parts);
    const disp = S.text(180, 128, '00000', 'big', S.layers.parts);
    S.text(180, 146, 'kWh', 'small', S.layers.parts);
    const ic = el('g', null, S.layers.parts);
    S.text(40, 196, 'Prix d’exemple : ' + fmt(price, 2) + ' €/kWh (vérifie ta facture)', 'small', S.layers.top, 'start');
    let total = 0;
    function update() {
      const a = apps.find(x => x.v === st.app);
      st.P = a.P; st.kwh = a.P * st.hours / 1000; st.cost = st.kwh * price;
      flow.setSpeed(-clamp(a.P / 12, 20, 260));
      ic.innerHTML = ''; CC.icon(a.icon, 320, 118, 1.3, ic);
      S.chips([{ text: `P = ${fmt(a.P, 0)} W` }, { text: `${fmt(st.hours)} h` }, { text: `E = ${fmt(st.kwh, 2)} kWh` }, { text: `Coût ≈ ${fmt(st.cost, 2)} €` }]);
      S.changed();
    }
    every(() => { total += (st.P || 0) / 3600; disp.textContent = String(Math.floor(total)).padStart(5, '0'); }, 100);
    S.seg({ id: 'app', label: 'Appareil', options: apps.map(a => ({ v: a.v, label: a.label })), value: st.app }, v => { st.app = v; update(); });
    S.slider({ id: 'hours', label: 'Durée d’utilisation', min: 0.5, max: 10, step: 0.5, value: 1, unit: 'h' }, v => { st.hours = v; update(); });
    update();
    return { state: () => Object.assign({}, st) };
  };

  /* Multimètre : choisir le calibre et la façon de brancher. */
  S_.multimeter = function (root, cfg, api) {
    const S = CC.stage(root, Object.assign({ vb: '0 0 360 250' }, cfg), api);
    const st = { mode: 'off', place: 'none', reading: '', ok: false, danger: false };
    const V = 9, R = 18, I = V / R;
    // circuit : pile, lampe
    const L = S.layers;
    el('path', { d: 'M40 40 L200 40 M200 40 L200 70 M200 110 L200 140 L40 140 L40 40', class: 'sv-wire' }, L.back);
    const fl = new Flow(S.svg, 'M40 140 L40 40 L200 40 L200 140 L40 140', { layer: L.mid });
    el('rect', { x: 26, y: 72, width: 28, height: 36, rx: 4, class: 'sv-fill' }, L.parts); S.text(40, 95, '9 V', 'small', L.parts);
    const glow = el('circle', { cx: 200, cy: 90, r: 30, fill: 'url(#glow)', opacity: .8 }, L.parts);
    el('circle', { cx: 200, cy: 90, r: 13, class: 'sv-fill' }, L.parts);
    el('path', { d: 'M191 81 L209 99 M191 99 L209 81', class: 'sv-stroke' }, L.parts);
    const gap = el('rect', { x: 110, y: 30, width: 24, height: 20, fill: 'var(--scene)', opacity: 0 }, L.parts);
    // multimètre
    el('rect', { x: 250, y: 30, width: 96, height: 150, rx: 12, fill: '#ffc400', stroke: '#14140f', 'stroke-width': 3 }, L.parts);
    el('rect', { x: 262, y: 42, width: 72, height: 34, rx: 4, fill: '#cfe3c4', stroke: '#14140f' }, L.parts);
    const disp = el('text', { x: 298, y: 66, 'text-anchor': 'middle', style: 'font:700 17px ui-monospace,Menlo,monospace', fill: '#14140f' }, L.parts);
    el('circle', { cx: 298, cy: 120, r: 26, fill: '#14140f' }, L.parts);
    const ptr = el('line', { x1: 298, y1: 120, x2: 298, y2: 98, stroke: '#ffc400', 'stroke-width': 4, 'stroke-linecap': 'round' }, L.parts);
    [['OFF', -70], ['V', -25], ['A', 25], ['Ω', 70]].forEach(([t, a]) => {
      const r = a * Math.PI / 180; el('text', { x: 298 + Math.sin(r) * 36, y: 122 - Math.cos(r) * 36 + 4, 'text-anchor': 'middle', style: 'font:800 11px sans-serif', fill: '#14140f', text: t }, L.parts);
    });
    el('circle', { cx: 278, cy: 166, r: 6, fill: '#14140f' }, L.parts); el('circle', { cx: 318, cy: 166, r: 6, fill: '#e5372c' }, L.parts);
    const leadR = el('path', { class: 'sv-stroke', stroke: '#e5372c', style: 'stroke:#e5372c', 'stroke-width': 3 }, L.top);
    const leadB = el('path', { class: 'sv-stroke', 'stroke-width': 3 }, L.top);
    const ANG = { off: -70, V: -25, A: 25, 'Ω': 70 };
    function update() {
      const a = ANG[st.mode] * Math.PI / 180;
      ptr.setAttribute('x2', 298 + Math.sin(a) * 22); ptr.setAttribute('y2', 120 - Math.cos(a) * 22);
      let reading = '', ok = false, danger = false, msg = '';
      const lampIn = st.place !== 'hors', series = st.place === 'serie';
      if (st.place === 'none') leadR.setAttribute('d', ''), leadB.setAttribute('d', '');
      if (st.place === 'bornes') { leadR.setAttribute('d', 'M318 166 C300 220 240 60 214 70'); leadB.setAttribute('d', 'M278 166 C260 230 230 120 214 112'); }
      if (st.place === 'serie') { leadR.setAttribute('d', 'M318 166 C300 230 160 80 134 40'); leadB.setAttribute('d', 'M278 166 C250 230 130 90 110 40'); }
      if (st.place === 'hors') { leadR.setAttribute('d', 'M318 166 C300 220 240 60 214 70'); leadB.setAttribute('d', 'M278 166 C260 230 230 120 214 112'); }
      gap.setAttribute('opacity', series ? 1 : 0);
      let lit = st.place !== 'hors';
      if (st.mode === 'off') reading = st.place === 'none' ? '' : 'OFF';
      else if (st.place === 'none') reading = '----';
      else if (st.mode === 'V') { if (st.place === 'bornes') { reading = '9,00 V'; ok = true; } else if (series) { reading = '9,00 V'; msg = 'En série, un voltmètre bloque le courant : la lampe s’éteint.'; lit = false; } else reading = '0,00 V'; }
      else if (st.mode === 'A') { if (series) { reading = CC.fmt(I, 2) + ' A'; ok = true; } else if (st.place === 'bornes') { reading = 'FUSIBLE'; danger = true; lit = false; msg = '⚠️ Ampèremètre en parallèle = court-circuit : le fusible du multimètre grille.'; } else reading = '0,00 A'; }
      else if (st.mode === 'Ω') { if (st.place === 'hors') { reading = R + ' Ω'; ok = true; } else { reading = 'ERREUR'; danger = true; msg = '⚠️ On ne mesure jamais une résistance sous tension : retire la lampe du circuit.'; } }
      if (st.place === 'hors') msg = msg || 'Lampe retirée du circuit : plus de tension sur elle.';
      if (st.mode === 'A' && st.place === 'serie') lit = true;
      disp.textContent = reading;
      glow.setAttribute('opacity', lit ? .8 : 0);
      fl.setSpeed(lit && st.place !== 'hors' ? -40 : 0);
      Object.assign(st, { reading, ok, danger });
      S.say(msg || 'Choisis le calibre, puis la façon de brancher les pointes.');
      S.changed();
    }
    S.seg({ id: 'mode', label: 'Calibre', options: [{ v: 'off', label: 'OFF' }, { v: 'V', label: 'V (tension)' }, { v: 'A', label: 'A (intensité)' }, { v: 'Ω', label: 'Ω (résistance)' }], value: 'off' }, v => { st.mode = v; update(); });
    S.seg({ id: 'place', label: 'Pointes de touche', options: [{ v: 'none', label: 'Rangées' }, { v: 'bornes', label: 'Aux bornes de la lampe' }, { v: 'serie', label: 'Dans le circuit (série)' }, { v: 'hors', label: 'Sur la lampe retirée' }], value: 'none' }, v => { st.place = v; update(); });
    update();
    return { state: () => Object.assign({}, st) };
  };

  /* Courbes : continu / alternatif, monophasé / triphasé. */
  S_.wave = function (root, cfg, api) {
    const S = CC.stage(root, Object.assign({ vb: '0 0 360 220' }, cfg), api);
    const st = { kind: cfg.kind || 'dc', net: 'mono', meas: 'PN' };
    const L = S.layers;
    el('rect', { x: 20, y: 14, width: 320, height: 120, rx: 8, class: 'sv-fill' }, L.back);
    el('line', { x1: 30, y1: 74, x2: 330, y2: 74, class: 'sv-stroke', 'stroke-dasharray': '4 4', opacity: .5 }, L.back);
    S.text(34, 30, '+', 'small', L.back, 'start'); S.text(34, 126, '–', 'small', L.back, 'start');
    const cols = ['#8d5524', '#14140f', '#888'];
    const curves = cols.map(c => el('path', { fill: 'none', stroke: c, 'stroke-width': 3 }, L.parts));
    curves[0].style.stroke = '#2e9bff';
    el('path', { d: 'M30 180 L330 180', class: 'sv-wire' }, L.back);
    const fl = new Flow(S.svg, 'M30 180 L330 180', { layer: L.mid });
    const lab = S.text(180, 205, '', 'small', L.top);
    let t = 0;
    function draw() {
      t += 0.05;
      const pts = (ph, amp) => { let d = ''; for (let x = 0; x <= 300; x += 5) { const y = 74 - amp * Math.sin((x / 300) * 4 * Math.PI - t * 2 + ph); d += (x ? 'L' : 'M') + (30 + x) + ' ' + y.toFixed(1); } return d; };
      if (cfg.mode === 'tri') {
        curves[0].style.stroke = cols[0];
        curves.forEach((c, i) => { c.setAttribute('d', st.net === 'tri' || i === 0 ? pts(-i * 2 * Math.PI / 3, 48) : ''); });
      } else {
        curves[0].setAttribute('d', st.kind === 'dc' ? 'M30 34 L330 34' : pts(0, 50));
        curves[1].setAttribute('d', ''); curves[2].setAttribute('d', '');
      }
    }
    every(draw, 50);
    function update() {
      if (cfg.mode === 'tri') {
        fl.ac = true; fl.setSpeed(70);
        st.U = st.net === 'tri' && st.meas === 'PP' ? 400 : 230;
        S.chips([{ text: st.net === 'tri' ? '3 phases + neutre' : '1 phase + neutre' }, { text: `U = ${st.U} V` }, { text: '50 Hz' }]);
        lab.textContent = st.net === 'tri' ? 'L1 marron · L2 noir · L3 gris : décalées d’un tiers de tour' : 'Une seule phase qui oscille';
        if (measBox) measBox.style.display = st.net === 'tri' ? '' : 'none';
      } else {
        fl.ac = st.kind === 'ac'; fl.setSpeed(st.kind === 'ac' ? 80 : -60);
        S.chips([{ text: st.kind === 'ac' ? 'Alternatif ~ 50 Hz' : 'Continu ⎓' }, { text: st.kind === 'ac' ? 'Prise 230 V' : 'Pile, batterie' }]);
        lab.textContent = st.kind === 'ac' ? 'Les électrons vont et viennent 50 fois par seconde' : 'Les électrons avancent toujours dans le même sens';
      }
      draw(); S.changed();
    }
    let measBox = null;
    if (cfg.mode === 'tri') {
      S.seg({ id: 'net', label: 'Réseau', options: [{ v: 'mono', label: 'Monophasé' }, { v: 'tri', label: 'Triphasé' }], value: 'mono' }, v => { st.net = v; if (v === 'mono') st.meas = 'PN'; update(); });
      measBox = S.seg({ id: 'meas', label: 'Mesurer entre', options: [{ v: 'PN', label: 'Phase et neutre' }, { v: 'PP', label: 'Deux phases' }], value: 'PN' }, v => { st.meas = v; update(); }).parentNode;
    } else S.seg({ id: 'kind', label: 'Source', options: [{ v: 'dc', label: 'Pile (continu)' }, { v: 'ac', label: 'Prise (alternatif)' }], value: st.kind }, v => { st.kind = v; update(); });
    update();
    return { state: () => Object.assign({}, st) };
  };

  /* Effets du courant sur le corps humain (seuils INRS, courant alternatif 50 Hz). */
  S_.body = function (root, cfg, api) {
    const S = CC.stage(root, Object.assign({ vb: '0 0 360 220' }, cfg), api);
    const STEPS = [0.5, 1, 5, 10, 20, 30, 50, 75, 100, 300, 1000];
    const st = { mA: 0.5 };
    const L = S.layers;
    // silhouette
    const g = el('g', { transform: 'translate(90,40)' }, L.parts);
    el('circle', { cx: 0, cy: 0, r: 16, class: 'sv-fill' }, g);
    el('path', { d: 'M-22 22 Q0 14 22 22 L26 90 L14 90 L12 150 L-12 150 L-14 90 L-26 90 Z', class: 'sv-fill' }, g);
    el('path', { d: 'M22 24 L60 4', class: 'sv-stroke', 'stroke-width': 9 }, g);
    const heart = el('path', { d: 'M-4 40 a5 5 0 0 1 9 -3 a5 5 0 0 1 9 3 q0 6 -9 12 q-9 -6 -9 -12z', fill: '#e5372c', transform: 'translate(-4,0)' }, g);
    el('path', { d: 'M150 44 L150 10 L330 10', class: 'sv-wire' }, L.back);
    S.text(250, 30, 'Fil sous tension', 'small', L.back);
    const fl = new Flow(S.svg, 'M330 10 L150 10 L150 44 L112 64 L100 120 L96 190', { layer: L.mid, spacing: 14 });
    el('line', { x1: 40, y1: 192, x2: 140, y2: 192, class: 'sv-stroke', 'stroke-width': 4 }, L.back);
    S.text(90, 210, 'Sol', 'small', L.back);
    const box = el('g', { transform: 'translate(200,70)' }, L.parts);
    el('rect', { x: 0, y: 0, width: 150, height: 110, rx: 10, class: 'sv-fill' }, box);
    const t1 = S.text(75, 34, '', 'big', box), t2 = S.text(75, 60, '', '', box), t3 = S.text(75, 80, '', 'small', box);
    function effect(mA) {
      if (mA < 0.5) return ['Rien', 'non ressenti', 'ok'];
      if (mA < 10) return ['Picotement', 'seuil de perception : 0,5 mA', 'ok'];
      if (mA < 30) return ['Muscles bloqués', 'on ne peut plus lâcher : 10 mA', 'warn'];
      if (mA < 75) return ['Asphyxie', 'paralysie respiratoire : 30 mA', 'ko'];
      if (mA < 1000) return ['Cœur en fibrillation', 'fibrillation : 75 mA', 'ko'];
      return ['Arrêt du cœur', '1 A et plus', 'ko'];
    }
    function update() {
      const [a, b, lvl] = effect(st.mA);
      st.effect = a; st.level = lvl;
      t1.textContent = CC.fmt(st.mA) + ' mA'; t2.textContent = a; t3.textContent = b;
      box.firstChild.style.stroke = lvl === 'ok' ? 'var(--vert)' : lvl === 'warn' ? 'var(--jaune-fonce)' : 'var(--rouge)';
      fl.ac = true; fl.setSpeed(Math.min(260, 20 + Math.log10(st.mA * 10) * 70));
      heart.style.animation = ''; heart.setAttribute('opacity', st.mA >= 75 ? (Date.now() % 2 ? .4 : 1) : 1);
      S.changed();
    }
    S.slider({ id: 'step', label: 'Courant qui traverse le corps', min: 0, max: STEPS.length - 1, step: 1, value: 0, fmt: i => CC.fmt(STEPS[i]) + ' mA' }, v => { st.mA = STEPS[v]; update(); });
    update();
    return { state: () => Object.assign({}, st) };
  };

  /* Défaut d'isolement : terre + différentiel protègent la personne. */
  S_.earthfault = function (root, cfg, api) {
    const S = CC.stage(root, Object.assign({ vb: '0 0 360 230' }, cfg), api);
    const st = { earth: false, diff: false, fault: false, touch: false, tripped: false, shock: false, eqp: false };
    const L = S.layers;
    // tableau + différentiel
    el('rect', { x: 14, y: 20, width: 70, height: 70, rx: 8, class: 'sv-fill' }, L.parts);
    const dTxt = S.text(49, 50, 'ID 30 mA', 'small', L.parts); const dState = S.text(49, 70, '', 'small', L.parts);
    // fils phase / neutre / terre
    el('path', { d: 'M84 40 L210 40 L210 80', class: 'sv-wire', style: 'stroke:#8d5524' }, L.back);
    el('path', { d: 'M84 60 L196 60 L196 80', class: 'sv-wire', style: 'stroke:#2e6fd8' }, L.back);
    const earthW = el('path', { d: 'M240 150 L240 200 L280 200', class: 'sv-wire', style: 'stroke:#3aa655;stroke-dasharray:10 6' }, L.back);
    el('path', { d: 'M270 200 L290 200 M274 206 L286 206 M278 212 L282 212', class: 'sv-stroke' }, L.back);
    S.text(300, 196, 'Terre', 'small', L.back, 'start');
    const fP = new Flow(S.svg, 'M84 40 L210 40 L210 80', { layer: L.mid });
    const fE = new Flow(S.svg, 'M230 140 L240 150 L240 200 L280 200', { layer: L.mid, color: '#2e9bff' });
    const fH = new Flow(S.svg, 'M150 120 L150 160 L150 200', { layer: L.mid });
    // machine
    const mach = el('rect', { x: 180, y: 80, width: 70, height: 70, rx: 8, class: 'sv-fill' }, L.parts);
    el('circle', { cx: 215, cy: 118, r: 18, class: 'sv-fill' }, L.parts);
    const spark = el('path', { d: 'M206 82 L214 92 L208 94 L218 104', stroke: '#ffc400', 'stroke-width': 3, fill: 'none', opacity: 0 }, L.top);
    const caseT = S.text(215, 168, 'Carcasse : 0 V', 'small', L.top);
    // personne
    const pers = CC.icon('perso', 150, 150, 1.4, L.parts); pers.style.opacity = .35;
    const hand = el('path', { d: 'M162 140 L180 120', class: 'sv-stroke', 'stroke-width': 4, opacity: 0 }, L.top);
    const verdict = S.text(110, 222, '', 'small', L.top);
    function update() {
      st.tripped = st.fault && st.diff && (st.earth || st.touch);
      const live = !st.tripped;
      const caseV = st.fault && live ? (st.earth ? 'tension dangereuse' : 'jusqu’à 230 V') : '0 V';
      st.shock = st.fault && live && st.touch;
      st.leak = st.fault && live && st.earth;
      fP.setSpeed(live ? -50 : 0); fP.ac = true;
      fE.setVisible(st.earth); fE.ac = true; fE.setSpeed(st.fault && st.earth && live ? 120 : 0);
      fH.setVisible(st.touch && st.fault); fH.ac = true; fH.setSpeed(st.shock ? 120 : 0);
      earthW.style.opacity = st.earth ? 1 : .15;
      spark.setAttribute('opacity', st.fault ? 1 : 0);
      pers.style.opacity = st.touch ? 1 : .35; hand.setAttribute('opacity', st.touch ? 1 : 0);
      caseT.textContent = 'Carcasse : ' + caseV;
      dTxt.textContent = st.diff ? 'ID 30 mA' : 'Sans ID';
      dState.textContent = st.diff ? (st.tripped ? 'COUPÉ' : 'en service') : '';
      dState.style.fill = st.tripped ? 'var(--rouge)' : '';
      verdict.textContent = st.shock ? (st.earth ? '⚡ Même avec la terre, sans différentiel la carcasse reste dangereuse !' : '⚡ Électrisation : le courant passe par la personne !') : st.tripped ? '✅ Le différentiel a coupé : personne protégée.' : st.leak ? 'Le courant fuit par la terre, mais rien ne coupe.' : '';
      S.chips([{ text: st.fault ? 'Défaut : phase sur carcasse' : 'Pas de défaut' }, st.shock ? { text: 'DANGER', cls: 'ko' } : st.tripped ? { text: 'Protégé', cls: 'ok' } : null]);
      S.changed();
    }
    S.seg({ id: 'earth', label: 'Fil de terre', options: [{ v: 0, label: 'Débranché' }, { v: 1, label: 'Branché' }], value: 0 }, v => { st.earth = !!v; update(); });
    S.seg({ id: 'diff', label: 'Différentiel 30 mA', options: [{ v: 0, label: 'Aucun différentiel' }, { v: 1, label: 'Présent' }], value: 0 }, v => { st.diff = !!v; update(); });
    S.button({ id: 'fault', label: '⚡ Provoquer le défaut' }, () => { st.fault = !st.fault; update(); });
    S.button({ id: 'touch', label: '✋ Toucher la machine' }, () => { st.touch = !st.touch; update(); });
    update();
    return { state: () => Object.assign({}, st) };
  };

  /* Interrupteur différentiel : compare l'aller et le retour. */
  S_.diff = function (root, cfg, api) {
    const S = CC.stage(root, Object.assign({ vb: '0 0 360 210' }, cfg), api);
    const st = { leak: 0, tripped: false, tested: false };
    const L = S.layers, Ip = 2;
    el('path', { d: 'M20 60 L340 60', class: 'sv-wire', style: 'stroke:#8d5524' }, L.back);
    el('path', { d: 'M20 110 L340 110', class: 'sv-wire', style: 'stroke:#2e6fd8' }, L.back);
    S.text(24, 50, 'Phase (aller)', 'small', L.back, 'start'); S.text(24, 130, 'Neutre (retour)', 'small', L.back, 'start');
    el('ellipse', { cx: 150, cy: 85, rx: 18, ry: 48, fill: 'none', stroke: '#c8743a', 'stroke-width': 10, opacity: .8 }, L.parts);
    S.text(150, 152, 'tore', 'small', L.parts);
    const leakP = el('path', { d: 'M290 60 L290 170 L290 190', class: 'sv-wire', style: 'stroke:#3aa655' }, L.back);
    S.text(298, 186, 'fuite vers la terre', 'small', L.back, 'start');
    const fP = new Flow(S.svg, 'M20 60 L340 60', { layer: L.mid }), fN = new Flow(S.svg, 'M340 110 L20 110', { layer: L.mid });
    const fL = new Flow(S.svg, 'M290 60 L290 190', { layer: L.mid });
    const box = el('g', { transform: 'translate(60,150)' }, L.parts);
    el('rect', { x: 0, y: 0, width: 60, height: 50, rx: 6, class: 'sv-fill' }, box);
    const lev = el('rect', { x: 24, y: 6, width: 12, height: 16, rx: 3 }, box);
    S.text(30, 42, '30 mA', 'small', box);
    S.tap(box, 'rearm', () => { if (st.tripped) { st.tripped = false; st.tested = st.tested; update(); } });
    function update() {
      if (st.leak >= 25 || st.testing) st.tripped = true;
      const on = !st.tripped;
      const lk = on ? st.leak / 1000 : 0;
      st.in = on ? Ip : 0; st.out = on ? Ip - lk : 0;
      fP.ac = fN.ac = fL.ac = true;
      fP.setSpeed(on ? 70 : 0); fN.setSpeed(on ? 70 : 0); fL.setSpeed(on && st.leak > 0 ? 40 : 0); fL.setVisible(st.leak > 0);
      leakP.style.opacity = st.leak > 0 ? 1 : .15;
      lev.setAttribute('y', on ? 6 : 16); lev.style.fill = on ? 'var(--vert)' : 'var(--rouge)';
      S.chips([{ text: `Aller ${CC.fmt(st.in, 3)} A` }, { text: `Retour ${CC.fmt(st.out, 3)} A` }, { text: `Écart ${on ? st.leak : 0} mA`, cls: st.leak >= 25 || st.tripped ? 'ko' : '' }]);
      S.say(st.tripped ? 'Déclenché ! Touche le différentiel pour le réarmer (après avoir supprimé la fuite).' : 'Même courant à l’aller et au retour : tout va bien.');
      S.changed();
    }
    S.slider({ id: 'leak', label: 'Fuite à la terre', min: 0, max: 40, step: 5, value: 0, unit: 'mA' }, v => { st.leak = v; update(); });
    S.button({ id: 'test', label: 'Bouton T (test)' }, () => { st.tested = true; st.testing = true; update(); st.testing = false; });
    update();
    return { state: () => Object.assign({}, st) };
  };

  /* Courbes de déclenchement B, C, D d'un disjoncteur 16 A. */
  S_.curve = function (root, cfg, api) {
    const S = CC.stage(root, Object.assign({ vb: '0 0 360 220' }, cfg), api);
    const In = cfg.In || 16, MAGL = { B: 3, C: 5, D: 10 }, MAGH = { B: 5, C: 10, D: 20 };
    const st = { curve: 'C', I: 20 };
    const L = S.layers, X0 = 40, X1 = 340, Y0 = 20, Y1 = 170;
    el('rect', { x: X0, y: Y0, width: X1 - X0, height: Y1 - Y0, class: 'sv-fill' }, L.back);
    const xOf = k => X0 + (Math.log10(k) / Math.log10(30)) * (X1 - X0); // 1 à 30 × In
    [1, 2, 5, 10, 20].forEach(k => { el('line', { x1: xOf(k), y1: Y0, x2: xOf(k), y2: Y1, class: 'sv-stroke', opacity: .2 }, L.back); S.text(xOf(k), Y1 + 14, k + '×In', 'small', L.back); });
    S.text(X0 - 4, Y0 + 10, 'lent', 'small', L.back, 'end'); S.text(X0 - 4, Y1, 'instant.', 'small', L.back, 'end');
    const zone = el('rect', { y: Y0, height: Y1 - Y0, fill: '#ffc400', opacity: .25 }, L.back);
    const curveP = el('path', { fill: 'none', stroke: '#2e9bff', 'stroke-width': 4 }, L.parts);
    const dot = el('circle', { r: 8, fill: '#e5372c', stroke: '#fff', 'stroke-width': 2 }, L.top);
    const res = S.text(190, 210, '', 'small', L.top);
    function update() {
      const lo = MAGL[st.curve], hi = MAGH[st.curve], k = st.I / In;
      // forme simplifiée : thermique (temps qui diminue quand le courant augmente), puis magnétique
      const yOf = x => x <= 1.13 ? Y0 + 4 : x < lo ? Y0 + 4 + (Y1 - 60 - Y0) * Math.log(x / 1.13) / Math.log(lo / 1.13) : x < hi ? (Y1 - 60) + 52 * Math.log(x / lo) / Math.log(hi / lo) : Y1 - 8;
      let d = ''; for (let x = 1.13; x < lo / 1.04; x *= 1.05) d += (d ? 'L' : 'M') + xOf(x).toFixed(1) + ' ' + yOf(x).toFixed(1);
      d += ` L${xOf(lo)} ${Y1 - 60} L${xOf(hi)} ${Y1 - 8} L${X1} ${Y1 - 8}`;
      curveP.setAttribute('d', d);
      zone.setAttribute('x', xOf(lo)); zone.setAttribute('width', xOf(hi) - xOf(lo));
      st.zone = k <= 1.13 ? 'none' : k < lo ? 'th' : k < hi ? 'unsure' : 'mag';
      const kk = Math.max(1, Math.min(30, k));
      dot.setAttribute('cx', xOf(kk)); dot.setAttribute('cy', st.zone === 'none' ? Y0 + 12 : yOf(kk));
      res.textContent = { none: 'Ne coupe pas : courant normal.', th: 'Thermique : coupe après un moment (surcharge).', unsure: 'Zone jaune : peut couper instantanément.', mag: 'Magnétique : coupe instantanément.' }[st.zone];
      S.chips([{ text: `${st.curve}${In}` }, { text: `I = ${st.I} A = ${CC.fmt(k, 1)} × In` }, { text: `Magnétique : ${lo} à ${hi} × In` }]);
      S.changed();
    }
    S.seg({ id: 'curve', label: 'Courbe', options: ['B', 'C', 'D'], value: 'C' }, v => { st.curve = v; update(); });
    S.slider({ id: 'I', label: 'Courant (calibre 16 A)', min: 10, max: 400, step: 2, value: 20, unit: 'A' }, v => { st.I = v; update(); });
    update();
    return { state: () => Object.assign({}, st) };
  };

  /* Consignation : séparer, condamner, identifier, vérifier (VAT). */
  S_.lockout = function (root, cfg, api) {
    const S = CC.stage(root, Object.assign({ vb: '0 0 360 200' }, cfg), api);
    const st = { steps: [], ok: true };
    const L = S.layers;
    const ORDER = ['separer', 'condamner', 'identifier', 'vat'];
    el('rect', { x: 20, y: 20, width: 140, height: 150, rx: 10, class: 'sv-fill' }, L.parts);
    S.text(90, 40, 'Tableau', 'small', L.parts);
    const brk = el('g', null, L.parts);
    el('rect', { x: 70, y: 60, width: 40, height: 60, rx: 5, class: 'sv-fill' }, brk);
    const lev = el('rect', { x: 82, y: 66, width: 16, height: 22, rx: 3, fill: 'var(--vert)' }, brk);
    S.text(90, 135, 'Circuit cuisine', 'small', L.parts);
    const lock = el('g', { opacity: 0 }, L.parts);
    el('rect', { x: 98, y: 96, width: 22, height: 18, rx: 3, fill: '#e5372c' }, lock);
    el('path', { d: 'M102 96 v-6 a7 7 0 0 1 14 0 v6', fill: 'none', stroke: '#e5372c', 'stroke-width': 3 }, lock);
    el('rect', { x: 30, y: 140, width: 120, height: 22, rx: 4, fill: '#ffc400' }, lock);
    S.text(90, 156, 'NE PAS MANŒUVRER', 'small', lock).style.fill = '#14140f';
    const tag = el('g', { opacity: 0 }, L.parts);
    el('rect', { x: 200, y: 30, width: 130, height: 30, rx: 6, fill: '#2e9bff' }, tag);
    S.text(265, 50, 'Prise cuisine = circuit 3', 'small', tag).style.fill = '#fff';
    const vat = el('g', { opacity: .35 }, L.parts);
    el('rect', { x: 230, y: 80, width: 40, height: 90, rx: 8, fill: '#ffc400', stroke: '#14140f', 'stroke-width': 2 }, vat);
    const vatScreen = S.text(250, 115, '?', 'big', vat); vatScreen.style.fill = '#14140f';
    el('path', { d: 'M250 170 L250 190 M290 120 C300 150 300 180 290 190', class: 'sv-stroke' }, vat);
    S.text(300, 110, 'VAT', 'big', vat, 'start');
    const msg = S.text(180, 194, '', 'small', L.top);
    function act(k) {
      if (st.steps.includes(k)) return;
      const expected = ORDER[st.steps.length];
      if (k !== expected) { st.ok = false; msg.textContent = '⚠️ Pas dans cet ordre ! Recommence (bouton « Remettre à zéro »).'; S.changed(); return; }
      st.steps.push(k);
      if (k === 'separer') { lev.setAttribute('y', 92); lev.style.fill = 'var(--doux)'; }
      if (k === 'condamner') lock.setAttribute('opacity', 1);
      if (k === 'identifier') tag.setAttribute('opacity', 1);
      if (k === 'vat') { vat.setAttribute('opacity', 1); vatScreen.textContent = '0 V'; }
      msg.textContent = st.steps.length === 4 ? '✅ Circuit consigné : tu peux travailler.' : '';
      S.chips(st.steps.map((x, i) => ({ text: (i + 1) + '. ' + { separer: 'Séparer', condamner: 'Condamner', identifier: 'Identifier', vat: 'VAT' }[x], cls: 'ok' })));
      S.changed();
    }
    S.button({ id: 'vat', label: '🔎 Vérifier l’absence de tension (VAT)' }, () => act('vat'));
    S.button({ id: 'separer', label: '⏻ Couper le disjoncteur' }, () => act('separer'));
    S.button({ id: 'identifier', label: '🏷️ Identifier le circuit' }, () => act('identifier'));
    S.button({ id: 'condamner', label: '🔒 Cadenas + pancarte' }, () => act('condamner'));
    S.changed();
    return { state: () => Object.assign({}, st, { steps: st.steps.slice() }) };
  };

  /* Câble : section, courant admissible et échauffement. */
  S_.cable = function (root, cfg, api) {
    const S = CC.stage(root, Object.assign({ vb: '0 0 360 200' }, cfg), api);
    const MAX = { 1.5: 16, 2.5: 20, 6: 32 };
    const st = { sec: 1.5, I: 10 };
    const L = S.layers;
    const sheath = el('circle', { cx: 70, cy: 90, r: 50, fill: '#e8e4d8', stroke: '#14140f', 'stroke-width': 2 }, L.parts);
    const cols = [['#8d5524', 'Phase'], ['#2e6fd8', 'Neutre'], ['#3aa655', 'Terre']];
    const cores = cols.map(([c], i) => {
      const a = -Math.PI / 2 + i * 2 * Math.PI / 3, g = el('g', null, L.parts);
      const ins = el('circle', { cx: 70 + Math.cos(a) * 22, cy: 90 + Math.sin(a) * 22, r: 16, fill: c }, g);
      if (i === 2) el('circle', { cx: 70 + Math.cos(a) * 22, cy: 90 + Math.sin(a) * 22, r: 16, fill: 'none', stroke: '#ffd400', 'stroke-width': 6, 'stroke-dasharray': '5 5' }, g);
      const cu = el('circle', { cx: 70 + Math.cos(a) * 22, cy: 90 + Math.sin(a) * 22, r: 6, fill: '#c8743a' }, g);
      return cu;
    });
    S.text(70, 162, 'Coupe du câble', 'small', L.parts);
    const wire = el('path', { d: 'M150 90 L340 90', fill: 'none', stroke: '#c8743a', 'stroke-width': 10, 'stroke-linecap': 'round' }, L.back);
    const fl = new Flow(S.svg, 'M150 90 L340 90', { layer: L.mid });
    const heatT = S.text(245, 130, '', 'small', L.top);
    function update() {
      const r = 3.2 * Math.sqrt(st.sec);
      cores.forEach(c => c.setAttribute('r', r));
      wire.setAttribute('stroke-width', 4 + r);
      const ratio = st.I / MAX[st.sec];
      st.over = ratio > 1;
      const hot = Math.min(1, Math.max(0, (ratio * ratio - 0.3) / 1.2));
      wire.setAttribute('stroke', `rgb(${200 + 55 * hot},${116 - 80 * hot},${58 - 40 * hot})`);
      fl.ac = true; fl.setSpeed(Math.max(10, st.I * 6));
      heatT.textContent = st.over ? '🔥 Le câble chauffe trop : risque d’incendie !' : ratio > 0.7 ? 'Tiède : c’est la limite.' : 'Température normale.';
      S.chips([{ text: `${CC.fmt(st.sec)} mm²` }, { text: `Protection max : ${MAX[st.sec]} A` }, { text: `I = ${st.I} A`, cls: st.over ? 'ko' : 'ok' }]);
      S.changed();
    }
    S.seg({ id: 'sec', label: 'Section du câble', options: [{ v: 1.5, label: '1,5 mm²' }, { v: 2.5, label: '2,5 mm²' }, { v: 6, label: '6 mm²' }], value: 1.5 }, v => { st.sec = v; update(); });
    S.slider({ id: 'I', label: 'Courant demandé', min: 0, max: 40, step: 1, value: 10, unit: 'A' }, v => { st.I = v; update(); });
    update();
    return { state: () => Object.assign({}, st) };
  };

  /* Types de différentiels : quelle forme de fuite chacun détecte-t-il ? */
  S_.difftypes = function (root, cfg, api) {
    const S = CC.stage(root, Object.assign({ vb: '0 0 360 180' }, cfg), api);
    const APPS = { lampe: ['Éclairage, prises', 'ac'], plaque: ['Plaque de cuisson', 'pulse'], lavelinge: ['Lave-linge à moteur variable', 'mixed'] };
    const DET = { AC: ['ac'], A: ['ac', 'pulse'], F: ['ac', 'pulse', 'mixed'] };
    const st = { app: 'lampe', type: 'AC' };
    const L = S.layers;
    el('rect', { x: 20, y: 14, width: 320, height: 110, rx: 8, class: 'sv-fill' }, L.back);
    el('line', { x1: 30, y1: 69, x2: 330, y2: 69, class: 'sv-stroke', opacity: .3 }, L.back);
    const wave = el('path', { fill: 'none', stroke: '#2e9bff', 'stroke-width': 3 }, L.parts);
    const name = S.text(180, 32, '', 'small', L.parts);
    const verdict = S.text(180, 150, '', 'big', L.top);
    function update() {
      const kind = APPS[st.app][1];
      let d = '';
      for (let x = 0; x <= 300; x += 3) {
        const t = x / 300 * 4 * Math.PI; let y;
        if (kind === 'ac') y = Math.sin(t);
        else if (kind === 'pulse') y = Math.max(0, Math.sin(t));
        else y = 0.6 * Math.sin(t) + 0.4 * Math.sin(t * 7);
        d += (x ? 'L' : 'M') + (30 + x) + ' ' + (69 - y * 40).toFixed(1);
      }
      wave.setAttribute('d', d);
      name.textContent = { ac: 'Fuite alternative (sinus)', pulse: 'Fuite redressée (demi-ondes)', mixed: 'Fuite à fréquences mélangées' }[kind];
      st.detect = DET[st.type].includes(kind);
      verdict.textContent = st.detect ? `✅ Le type ${st.type} détecte cette fuite` : `❌ Le type ${st.type} risque de ne pas la voir`;
      verdict.style.fill = st.detect ? 'var(--vert)' : 'var(--rouge)';
      S.changed();
    }
    S.seg({ id: 'app', label: 'Appareil en défaut', options: Object.keys(APPS).map(k => ({ v: k, label: APPS[k][0] })), value: 'lampe' }, v => { st.app = v; update(); });
    S.seg({ id: 'type', label: 'Type de différentiel', options: ['AC', 'A', 'F'], value: 'AC' }, v => { st.type = v; update(); });
    update();
    return { state: () => Object.assign({}, st) };
  };
})();
