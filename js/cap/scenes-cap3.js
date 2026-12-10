/* Formation CAP — animations : indices IP/IK, schémas (principe, multifilaire, unifilaire), bornier,
   fil pilote, chauffe-eau heures creuses, VMC, volet roulant, variateur, fusible, disjoncteur vu de l'intérieur,
   différentiel, sélectivité. */
(function () {
  'use strict';
  const { el, fmt, clamp, Flow } = CC;
  const S_ = CC.scenes;

  /* --- Indices IP et IK --- */
  const IP1 = ['non protégé', '> 50 mm (main)', '> 12,5 mm (doigt)', '> 2,5 mm (outil)', '> 1 mm (fil)', 'protégé contre les poussières', 'étanche aux poussières'];
  const IP2 = ['non protégé', 'gouttes verticales', 'gouttes inclinées à 15°', 'pluie (60°)', 'projections de toutes directions', 'jets d’eau', 'jets puissants', 'immersion temporaire', 'immersion prolongée'];
  const LIEUX = { chambre: { n: 'Chambre', ip: [2, 0] }, sdb2: { n: 'Salle de bains, volume 2', ip: [2, 3] }, ext: { n: 'Extérieur abrité', ip: [2, 4] }, extpluie: { n: 'Extérieur exposé', ip: [4, 4] }, nettoyage: { n: 'Local lavé au jet', ip: [5, 5] } };
  S_.ipik = function (root, cfg, api) {
    const S = CC.stage(root, Object.assign({ vb: '0 0 360 200' }, cfg), api);
    const st = { a: cfg.a ?? 2, b: cfg.b ?? 0, lieu: cfg.lieu || 'ext', ik: cfg.ik ?? 2 };
    const g = el('g', null, S.layers.parts);
    function ok() { const L = LIEUX[st.lieu]; return st.a >= L.ip[0] && st.b >= L.ip[1]; }
    function draw() {
      g.innerHTML = '';
      el('rect', { x: 20, y: 20, width: 150, height: 110, rx: 12, class: 'sv-fill' }, g);
      el('text', { x: 95, y: 90, 'text-anchor': 'middle', style: 'font:900 40px sans-serif', class: 'sv-text', text: `IP${st.a}${st.b}` }, g);
      // gouttes et grains
      for (let i = 0; i < Math.min(8, st.b * 2); i++) el('ellipse', { cx: 200 + (i % 4) * 40, cy: 40 + Math.floor(i / 4) * 30, rx: 4, ry: 6, fill: '#4fc3f7' }, g);
      for (let i = 0; i < Math.min(12, st.a * 2); i++) el('circle', { cx: 195 + (i % 6) * 26, cy: 110 + Math.floor(i / 6) * 16, r: 2.5, fill: '#8a7a5a' }, g);
      S.text(95, 150, `1er chiffre : ${IP1[st.a]}`, 'small', g); S.text(95, 166, `2e chiffre : ${IP2[st.b]}`, 'small', g);
      S.text(95, 184, `IK${String(st.ik).padStart(2, '0')} : résistance aux chocs ${st.ik >= 7 ? 'élevée' : st.ik >= 4 ? 'moyenne' : 'faible'}`, 'small', g);
      const L = LIEUX[st.lieu];
      S.chips([{ text: `Lieu : ${L.n}` }, { text: `Minimum conseillé : IP${L.ip[0]}${L.ip[1]}` }, { text: ok() ? 'Adapté' : 'Insuffisant', cls: ok() ? 'ok' : 'ko' }]);
      S.changed();
    }
    S.seg({ id: 'lieu', label: 'Lieu d’installation', options: Object.keys(LIEUX).map(k => ({ v: k, label: LIEUX[k].n })), value: st.lieu }, v => { st.lieu = v; draw(); });
    S.slider({ id: 'a', label: '1er chiffre (solides)', min: 0, max: 6, step: 1, value: st.a }, v => { st.a = v; draw(); });
    S.slider({ id: 'b', label: '2e chiffre (eau)', min: 0, max: 8, step: 1, value: st.b }, v => { st.b = v; draw(); });
    S.slider({ id: 'ik', label: 'Indice IK (chocs)', min: 0, max: 10, step: 1, value: st.ik }, v => { st.ik = v; draw(); });
    draw();
    S.say('Valeurs minimales indicatives pour l’exercice : vérifier la norme et la notice selon le cas réel.');
    return { state: () => ({ a: st.a, b: st.b, ik: st.ik, lieu: st.lieu, ok: ok() }) };
  };

  /* --- Le même circuit en trois schémas : principe (développé), multifilaire, unifilaire --- */
  S_.schemas = function (root, cfg, api) {
    const S = CC.stage(root, Object.assign({ vb: '0 0 360 220' }, cfg), api);
    const st = { view: cfg.view || 'dev', pick: null, seen: [] };
    const g = el('g', null, S.layers.parts);
    const sw = (x, y, rot, lab) => `<g transform="translate(${x},${y}) rotate(${rot || 0})"><line x1="-18" y1="0" x2="-8" y2="0" class="sv-stroke"/><line x1="-8" y1="0" x2="10" y2="-10" class="sv-stroke"/><line x1="10" y1="0" x2="18" y2="0" class="sv-stroke"/></g>`;
    const lamp = (x, y) => `<circle cx="${x}" cy="${y}" r="10" class="sv-fill"/><path d="M${x - 7} ${y - 7} L${x + 7} ${y + 7} M${x - 7} ${y + 7} L${x + 7} ${y - 7}" class="sv-stroke"/>`;
    const tapItems = [];
    const item = (id, x, y, w, h, info) => tapItems.push({ id, x, y, w, h, info });
    function draw() {
      g.innerHTML = ''; tapItems.length = 0;
      if (st.view === 'dev') {
        g.innerHTML = `<line x1="40" y1="30" x2="40" y2="190" stroke="#8a5a2b" stroke-width="3"/><line x1="320" y1="30" x2="320" y2="190" stroke="#2e6fd8" stroke-width="3"/><text x="40" y="22" text-anchor="middle" class="sv-text small">L</text><text x="320" y="22" text-anchor="middle" class="sv-text small">N</text>
          <line x1="40" y1="110" x2="80" y2="110" class="sv-stroke"/>${sw(98, 110)}<text x="98" y="94" text-anchor="middle" class="sv-text small">Q1</text><line x1="116" y1="110" x2="150" y2="110" class="sv-stroke"/>${sw(168, 110)}<text x="168" y="94" text-anchor="middle" class="sv-text small">S1</text><line x1="186" y1="110" x2="240" y2="110" class="sv-stroke"/>${lamp(250, 110)}<text x="250" y="138" text-anchor="middle" class="sv-text small">E1</text><line x1="260" y1="110" x2="320" y2="110" class="sv-stroke"/>`;
        S.say('Schéma développé (de principe) : on suit le courant de la phase au neutre, sans se soucier de la position réelle des appareils.');
        item('Q1', 98, 110, 44, 36, 'Q1 : disjoncteur 10 A du circuit d’éclairage.'); item('S1', 168, 110, 44, 36, 'S1 : interrupteur.'); item('E1', 250, 110, 30, 30, 'E1 : point d’éclairage.');
      } else if (st.view === 'multi') {
        g.innerHTML = `<rect x="20" y="40" width="70" height="120" rx="6" class="sv-fill"/><text x="55" y="32" text-anchor="middle" class="sv-text small">Tableau</text>
          <rect x="35" y="60" width="40" height="40" rx="4" class="sv-fill"/><text x="55" y="84" text-anchor="middle" class="sv-text small">Q1</text>
          <path d="M65 70 H170 V150" fill="none" stroke="#8a5a2b" stroke-width="3"/><path d="M45 100 V180 H270 V130" fill="none" stroke="#2e6fd8" stroke-width="3"/><path d="M55 100 V195 H300" fill="none" stroke="#1fa55a" stroke-width="3"/><path d="M55 195 H300" stroke="#ffc400" stroke-width="1.5" stroke-dasharray="6 6"/>
          <rect x="150" y="140" width="40" height="40" rx="6" class="sv-fill"/><text x="170" y="164" text-anchor="middle" class="sv-text small">S1</text>
          <path d="M180 150 H270 V110" fill="none" stroke="#e5372c" stroke-width="3"/>${lamp(270, 100)}<text x="300" y="90" class="sv-text small">E1</text>`;
        S.say('Schéma multifilaire : chaque conducteur est dessiné. Phase (marron) vers l’interrupteur, retour lampe (couleur libre, ici rouge), neutre (bleu), terre (vert-jaune).');
        item('Q1', 55, 80, 40, 40, 'Q1 : disjoncteur du circuit.'); item('S1', 170, 160, 40, 40, 'S1 : interrupteur, coupe la phase.'); item('E1', 270, 100, 30, 30, 'E1 : point lumineux, reçoit retour lampe + neutre + terre.');
      } else {
        g.innerHTML = `<line x1="60" y1="20" x2="60" y2="60" class="sv-stroke"/><g transform="translate(60,80) rotate(90)"><line x1="-18" y1="0" x2="-8" y2="0" class="sv-stroke"/><line x1="-8" y1="0" x2="10" y2="-10" class="sv-stroke"/><line x1="10" y1="0" x2="18" y2="0" class="sv-stroke"/></g><text x="80" y="84" class="sv-text small">Q1 10 A</text>
          <line x1="60" y1="98" x2="60" y2="150" class="sv-stroke"/><line x1="52" y1="120" x2="68" y2="114" class="sv-stroke"/><line x1="52" y1="126" x2="68" y2="120" class="sv-stroke"/><line x1="52" y1="132" x2="68" y2="126" class="sv-stroke"/><text x="80" y="128" class="sv-text small">3 conducteurs 1,5 mm²</text>
          <line x1="60" y1="150" x2="200" y2="150" class="sv-stroke"/>${lamp(210, 150)}<text x="210" y="178" text-anchor="middle" class="sv-text small">E1 (commandé par S1)</text>`;
        S.say('Schéma unifilaire : un seul trait représente tous les conducteurs d’un circuit ; les petits traits obliques indiquent leur nombre.');
        item('Q1', 60, 80, 40, 40, 'Q1 : protection 10 A du circuit.'); item('E1', 210, 150, 30, 30, 'E1 : point lumineux.');
      }
      tapItems.forEach(it => { const t = el('rect', { x: it.x - it.w / 2, y: it.y - it.h / 2, width: it.w, height: it.h, class: 'hit' }, g); const gg = el('g', null, g); gg.append(t); S.tap(gg, it.id, () => { st.pick = it.id; if (!st.seen.includes(it.id)) st.seen.push(it.id); S.say(it.info); S.changed(); }); });
      S.chips([{ text: { dev: 'Développé', multi: 'Multifilaire', uni: 'Unifilaire' }[st.view] }]);
      S.changed();
    }
    S.seg({ id: 'view', label: 'Représentation', options: [{ v: 'dev', label: 'Développé' }, { v: 'multi', label: 'Multifilaire' }, { v: 'uni', label: 'Unifilaire' }], value: st.view }, v => { st.view = v; st.pick = null; draw(); });
    draw();
    return { state: () => ({ view: st.view, pick: st.pick, seen: st.seen.slice() }) };
  };

  /* --- Fil pilote : ordres envoyés aux radiateurs --- */
  const FP = { confort: { n: 'Confort', sig: 'aucun signal', T: 'consigne' }, eco: { n: 'Éco', sig: 'alternance complète', T: 'consigne – 3,5 °C' }, horsgel: { n: 'Hors-gel', sig: 'demi-alternance négative', T: '≈ 7 °C' }, arret: { n: 'Arrêt (délestage)', sig: 'demi-alternance positive', T: 'chauffage coupé' } };
  S_.filpilote = function (root, cfg, api) {
    const S = CC.stage(root, Object.assign({ vb: '0 0 360 200' }, cfg), api);
    const st = { o: cfg.o || 'confort' };
    const wave = el('path', { fill: 'none', stroke: '#2e9bff', 'stroke-width': 3 }, S.layers.parts);
    el('line', { x1: 20, y1: 70, x2: 200, y2: 70, stroke: 'var(--ligne)' }, S.layers.back);
    S.text(110, 20, 'Signal sur le fil pilote (par rapport au neutre)', 'small', S.layers.back);
    const rad = el('g', { transform: 'translate(285,70)' }, S.layers.parts);
    const heat = el('g', null, S.layers.top);
    const info = S.text(180, 160, '', 'big');
    function draw() {
      const pts = [];
      for (let i = 0; i <= 180; i++) { const x = 20 + i, s = Math.sin(i / 180 * 4 * Math.PI); let v = 0; if (st.o === 'eco') v = s; if (st.o === 'horsgel') v = Math.min(0, s); if (st.o === 'arret') v = Math.max(0, s); pts.push([x, 70 - v * 40]); }
      wave.setAttribute('d', CC.pathD(pts));
      rad.innerHTML = ''; for (let i = -24; i <= 24; i += 12) el('rect', { x: i - 5, y: -30, width: 10, height: 60, rx: 4, fill: st.o === 'arret' ? 'var(--carte)' : st.o === 'confort' ? '#ff8a3d' : st.o === 'eco' ? '#ffb27a' : '#ffd9c0', stroke: 'var(--scene-trait)' }, rad);
      heat.innerHTML = ''; const n = { confort: 3, eco: 2, horsgel: 1, arret: 0 }[st.o]; for (let i = 0; i < n; i++) el('path', { d: `M${270 + i * 15} 30 q5 -8 0 -16 q-5 -8 0 -16`, class: 'sv-stroke', stroke: '#e5372c' }, heat);
      info.textContent = `${FP[st.o].n} : ${FP[st.o].T}`;
      S.chips([{ text: 'Ordre : ' + FP[st.o].n }, { text: 'Signal : ' + FP[st.o].sig }]);
      S.changed();
    }
    S.seg({ id: 'o', label: 'Ordre du programmateur', options: Object.keys(FP).map(k => ({ v: k, label: FP[k].n })), value: st.o }, v => { st.o = v; draw(); });
    draw();
    S.say('Fil pilote : un conducteur (souvent noir ou gris) qui transmet l’ordre, sans transporter l’énergie de chauffe.');
    return { state: () => ({ o: st.o }) };
  };

  /* --- Chauffe-eau : contacteur heures creuses --- */
  S_.cumulus = function (root, cfg, api) {
    const S = CC.stage(root, Object.assign({ vb: '0 0 360 210' }, cfg), api);
    const st = { sel: cfg.sel || 'auto', hc: false, T: cfg.T || 30, disj: true, thermo: 60 };
    el('rect', { x: 250, y: 30, width: 80, height: 150, rx: 40, class: 'sv-fill' }, S.layers.back);
    const water = el('rect', { x: 256, y: 36, width: 68, height: 138, rx: 34 }, S.layers.back);
    const res = el('path', { d: 'M275 165 q7 -14 14 0 t14 0', fill: 'none', 'stroke-width': 4 }, S.layers.parts);
    const tT = S.text(290, 110, '', 'big');
    el('rect', { x: 30, y: 40, width: 60, height: 90, rx: 6, class: 'sv-fill' }, S.layers.parts); S.text(60, 30, 'Compteur', 'small', S.layers.parts);
    const sig = S.text(60, 90, '', 'small', S.layers.parts);
    const hcBox = el('rect', { x: 130, y: 60, width: 60, height: 70, rx: 6, class: 'sv-fill' }, S.layers.parts); S.text(160, 50, 'Contacteur HC', 'small', S.layers.parts);
    const selT = S.text(160, 100, '', 'small', S.layers.parts);
    const fl = new Flow(S.svg, 'M190 95 L250 95 L280 160', { layer: S.layers.mid });
    el('path', { d: 'M190 95 L250 95 L280 160', class: 'sv-wire thin' }, S.layers.back);
    el('path', { d: 'M90 85 L130 85', stroke: '#9aa0a6', 'stroke-dasharray': '4 3', 'stroke-width': 2, fill: 'none' }, S.layers.back);
    const heating = () => st.disj && st.T < st.thermo && (st.sel === 'on' || (st.sel === 'auto' && st.hc));
    CC.anim(dt => { if (heating()) st.T = Math.min(st.thermo, st.T + dt * 6); else st.T = Math.max(15, st.T - dt * 0.3); draw(true); });
    function draw(quiet) {
      const h = heating();
      water.setAttribute('fill', `rgb(${120 + st.T * 2},${170 - st.T},${230 - st.T * 2})`);
      res.setAttribute('stroke', h ? '#e5372c' : 'var(--scene-trait)');
      tT.textContent = fmt(st.T, 0) + ' °C';
      sig.textContent = st.hc ? 'HC' : 'HP';
      selT.textContent = { off: '0 (arrêt)', auto: 'AUTO', on: '1 (forcé)' }[st.sel];
      hcBox.style.fill = h ? 'var(--jaune)' : '';
      fl.setSpeed(h ? -60 : 0);
      if (!quiet) { S.chips([{ text: st.hc ? 'Heures creuses' : 'Heures pleines' }, { text: 'Sélecteur : ' + selT.textContent }, { text: h ? 'Chauffe' : 'Ne chauffe pas', cls: h ? 'ok' : '' }]); S.changed(); }
    }
    S.seg({ id: 'hc', label: 'Tarif envoyé par le compteur', options: [{ v: 0, label: 'Heures pleines' }, { v: 1, label: 'Heures creuses' }], value: 0 }, v => { st.hc = !!v; draw(); });
    S.seg({ id: 'sel', label: 'Sélecteur du contacteur', options: [{ v: 'off', label: '0' }, { v: 'auto', label: 'Auto' }, { v: 'on', label: '1 (marche forcée)' }], value: st.sel }, v => { st.sel = v; draw(); });
    draw();
    return { state: () => ({ sel: st.sel, hc: st.hc, heating: heating(), T: st.T }) };
  };

  /* --- VMC : circulation de l'air --- */
  S_.vmc = function (root, cfg, api) {
    const S = CC.stage(root, Object.assign({ vb: '0 0 360 210' }, cfg), api);
    const st = { speed: cfg.speed ?? 1, ent: true };
    // plan simplifié : pièces sèches à gauche, humides à droite
    [['Séjour', 20, 60, 'sec'], ['Chambre', 20, 140, 'sec'], ['Cuisine', 230, 60, 'hum'], ['Salle de bains', 230, 140, 'hum']].forEach(([n, x, y, k]) => { el('rect', { x, y: y - 40, width: 110, height: 70, rx: 6, class: 'sv-fill' }, S.layers.back); S.text(x + 55, y - 24, n, 'small', S.layers.back); S.text(x + 55, y + 22, k === 'sec' ? 'entrée d’air' : 'bouche d’extraction', 'small', S.layers.back); });
    el('rect', { x: 150, y: 15, width: 60, height: 30, rx: 6, class: 'sv-fill' }, S.layers.parts); S.text(180, 35, 'Caisson', 'small', S.layers.parts);
    const flows = ['M10 50 L60 50 L180 100 L285 60 L285 40 L200 30', 'M10 130 L60 130 L180 110 L285 140 L285 40 L200 30'].map(d => new Flow(S.svg, d, { layer: S.layers.mid, color: '#7fb3d5', spacing: 16 }));
    function draw() {
      flows.forEach(f => f.setSpeed(st.ent ? st.speed * 45 : st.speed * 10));
      S.chips([{ text: st.speed === 0 ? 'VMC arrêtée : air vicié, humidité' : st.speed === 1 ? 'Petite vitesse (permanente)' : 'Grande vitesse (cuisine en usage)', cls: st.speed === 0 ? 'ko' : 'ok' }, { text: st.ent ? 'Entrées d’air ouvertes' : 'Entrées d’air bouchées : débit insuffisant', cls: st.ent ? '' : 'ko' }]);
      S.changed();
    }
    S.seg({ id: 'speed', label: 'Vitesse', options: [{ v: 0, label: 'Arrêt' }, { v: 1, label: 'Petite' }, { v: 2, label: 'Grande' }], value: st.speed }, v => { st.speed = v; draw(); });
    S.seg({ id: 'ent', label: 'Entrées d’air des pièces sèches', options: [{ v: 1, label: 'Ouvertes' }, { v: 0, label: 'Bouchées' }], value: 1 }, v => { st.ent = !!v; draw(); });
    draw();
    S.say('L’air neuf entre par les pièces sèches, traverse le logement (détalonnage des portes) et ressort par les pièces humides.');
    return { state: () => ({ speed: st.speed, ent: st.ent, ok: st.speed > 0 && st.ent }) };
  };

  /* --- Volet roulant : commande montée/descente, inverseur, fins de course --- */
  S_.volet = function (root, cfg, api) {
    const S = CC.stage(root, Object.assign({ vb: '0 0 360 200' }, cfg), api);
    const st = { pos: cfg.pos ?? 50, cmd: 'stop', events: [] };
    el('rect', { x: 200, y: 20, width: 130, height: 150, rx: 4, fill: '#cfe9f7', stroke: 'var(--scene-trait)' }, S.layers.back);
    const tab = el('rect', { x: 200, y: 20, width: 130, height: 0, fill: '#9aa0a6' }, S.layers.parts);
    const slats = el('g', null, S.layers.parts);
    el('rect', { x: 196, y: 12, width: 138, height: 12, rx: 4, class: 'sv-fill' }, S.layers.parts);
    el('rect', { x: 30, y: 40, width: 120, height: 110, rx: 10, class: 'sv-fill' }, S.layers.parts);
    S.text(90, 30, 'Inverseur (montée / stop / descente)', 'small', S.layers.parts);
    const up = el('g', null, S.layers.parts), dn = el('g', null, S.layers.parts);
    el('path', { d: 'M90 55 l22 30 h-44 z', fill: 'var(--carte)', stroke: 'var(--scene-trait)', 'stroke-width': 2 }, up); el('rect', { x: 60, y: 50, width: 60, height: 40, class: 'hit' }, up);
    el('path', { d: 'M90 140 l22 -30 h-44 z', fill: 'var(--carte)', stroke: 'var(--scene-trait)', 'stroke-width': 2 }, dn); el('rect', { x: 60, y: 105, width: 60, height: 40, class: 'hit' }, dn);
    S.tap(up, 'up', () => { st.cmd = st.cmd === 'up' ? 'stop' : 'up'; st.events.push('up'); draw(); });
    S.tap(dn, 'down', () => { st.cmd = st.cmd === 'down' ? 'stop' : 'down'; st.events.push('down'); draw(); });
    CC.anim(dt => {
      if (st.cmd === 'up') { st.pos = Math.max(0, st.pos - dt * 25); if (st.pos === 0) { st.cmd = 'stop'; st.events.push('fdc-haut'); draw(); } }
      if (st.cmd === 'down') { st.pos = Math.min(100, st.pos + dt * 25); if (st.pos === 100) { st.cmd = 'stop'; st.events.push('fdc-bas'); draw(); } }
      tab.setAttribute('height', 1.5 * st.pos);
      slats.innerHTML = ''; for (let y = 24; y < 20 + 1.5 * st.pos; y += 8) el('line', { x1: 200, y1: y, x2: 330, y2: y, stroke: '#7a7f86' }, slats);
    });
    function draw() {
      up.querySelector('path').style.fill = st.cmd === 'up' ? 'var(--jaune)' : ''; dn.querySelector('path').style.fill = st.cmd === 'down' ? 'var(--jaune)' : '';
      S.chips([{ text: 'Moteur : ' + { up: 'enroulement montée alimenté', down: 'enroulement descente alimenté', stop: 'arrêté' }[st.cmd] }, { text: 'Jamais les deux enroulements en même temps (verrouillage)' }]);
      S.changed();
    }
    draw();
    S.say('Le moteur tubulaire a deux enroulements (montée, descente) et un neutre commun ; les fins de course coupent automatiquement en butée.');
    return { state: () => ({ pos: st.pos, cmd: st.cmd, events: st.events.slice(), has: e => st.events.includes(e) }) };
  };

  /* --- Variateur --- */
  S_.variateur = function (root, cfg, api) {
    const S = CC.stage(root, Object.assign({ vb: '0 0 360 190' }, cfg), api);
    const st = { lvl: 100, lamp: cfg.lamp || 'led-d' };
    const LAMPS = { inca: { n: 'Halogène 60 W', P: 60, ok: true }, 'led-d': { n: 'LED « dimmable » 8 W', P: 8, ok: true }, 'led-nd': { n: 'LED non dimmable 8 W', P: 8, ok: false } };
    const glow = el('circle', { cx: 270, cy: 80, r: 50, fill: 'url(#glow)' }, S.layers.back);
    el('circle', { cx: 270, cy: 80, r: 16, class: 'sv-fill' }, S.layers.parts);
    el('rect', { x: 40, y: 40, width: 90, height: 90, rx: 14, class: 'sv-fill' }, S.layers.parts);
    const knob = el('line', { x1: 85, y1: 85, x2: 85, y2: 55, stroke: 'var(--scene-trait)', 'stroke-width': 5, 'stroke-linecap': 'round' }, S.layers.parts);
    el('circle', { cx: 85, cy: 85, r: 22, fill: 'none', stroke: 'var(--scene-trait)', 'stroke-width': 3 }, S.layers.parts);
    let t = 0; const L = () => LAMPS[st.lamp];
    CC.anim(dt => { t += dt; const flick = !L().ok && st.lvl < 100 ? (Math.sin(t * 40) > 0.2 ? 1 : 0.2) : 1; glow.setAttribute('opacity', (st.lvl / 100) * flick); });
    function draw() {
      const a = -135 + st.lvl * 2.7, r = a * Math.PI / 180;
      knob.setAttribute('x2', 85 + Math.sin(r) * 28); knob.setAttribute('y2', 85 - Math.cos(r) * 28);
      S.chips([{ text: L().n }, { text: `Niveau ${st.lvl} %` }, { text: !L().ok && st.lvl < 100 ? 'Scintillement : lampe non compatible' : 'Fonctionnement normal', cls: !L().ok && st.lvl < 100 ? 'ko' : 'ok' }]);
      S.changed();
    }
    S.seg({ id: 'lamp', label: 'Lampe', options: Object.keys(LAMPS).map(k => ({ v: k, label: LAMPS[k].n })), value: st.lamp }, v => { st.lamp = v; draw(); });
    S.slider({ id: 'lvl', label: 'Variation', min: 10, max: 100, step: 10, value: st.lvl, unit: '%' }, v => { st.lvl = v; draw(); });
    draw();
    return { state: () => ({ lvl: st.lvl, lamp: st.lamp, flicker: !LAMPS[st.lamp].ok && st.lvl < 100 }) };
  };

  /* --- Fusible : il fond plus ou moins vite selon le courant --- */
  S_.fusible = function (root, cfg, api) {
    const S = CC.stage(root, Object.assign({ vb: '0 0 360 180' }, cfg), api);
    const st = { In: cfg.In || 10, I: 8, heat: 0, blown: false };
    el('rect', { x: 110, y: 50, width: 140, height: 60, rx: 22, class: 'sv-fill' }, S.layers.parts);
    el('rect', { x: 96, y: 62, width: 16, height: 36, fill: '#c0c0c0', stroke: 'var(--scene-trait)' }, S.layers.parts); el('rect', { x: 248, y: 62, width: 16, height: 36, fill: '#c0c0c0', stroke: 'var(--scene-trait)' }, S.layers.parts);
    const wire = el('path', { d: 'M114 80 L246 80', 'stroke-width': 3, fill: 'none' }, S.layers.top);
    const gap = el('rect', { x: 170, y: 72, width: 20, height: 16, fill: 'var(--carte)', opacity: 0 }, S.layers.top);
    el('path', { d: 'M20 80 L96 80 M264 80 L340 80', class: 'sv-wire' }, S.layers.back);
    const fl = new Flow(S.svg, 'M20 80 L340 80', { layer: S.layers.mid });
    S.text(180, 40, '', 'small', S.layers.parts).textContent = `Fusible gG ${st.In} A`;
    const msg = S.text(180, 150, '', 'big');
    CC.anim(dt => {
      if (st.blown) return;
      const k = st.I / st.In;
      if (k > 1.25) st.heat += dt * (k * k - 1.5) * (k > 5 ? 50 : 0.5); else st.heat = Math.max(0, st.heat - dt * 0.2);
      wire.setAttribute('stroke', `rgb(${180 + clamp(st.heat, 0, 1) * 75},${120 - clamp(st.heat, 0, 1) * 100},40)`);
      if (st.heat >= 1) { st.blown = true; draw(); }
    });
    function draw() {
      gap.setAttribute('opacity', st.blown ? 1 : 0);
      fl.setSpeed(st.blown ? 0 : -clamp(st.I * 8, 10, 240));
      msg.textContent = st.blown ? 'Fusible fondu : remplacer à l’identique après avoir trouvé la cause' : st.I / st.In > 1.25 ? 'Il chauffe… il va fondre' : 'Courant normal';
      S.chips([{ text: `I = ${st.I} A` }, { text: `I / In = ${fmt(st.I / st.In, 1)}` }, { text: st.blown ? 'Circuit ouvert' : 'Circuit fermé', cls: st.blown ? 'ko' : 'ok' }]);
      S.changed();
    }
    S.slider({ id: 'I', label: 'Courant dans le circuit', min: 0, max: 100, step: 2, value: st.I, unit: 'A' }, v => { st.I = v; draw(); });
    S.button({ id: 'new', label: 'Remplacer la cartouche' }, () => { st.blown = false; st.heat = 0; draw(); });
    draw();
    return { state: () => ({ I: st.I, In: st.In, blown: st.blown }) };
  };

  /* --- Disjoncteur vu de l'intérieur : bilame (thermique) et bobine (magnétique) --- */
  S_.disjint = function (root, cfg, api) {
    const S = CC.stage(root, Object.assign({ vb: '0 0 360 220' }, cfg), api);
    const st = { mode: 'normal', heat: 0, tripped: false, by: null, In: 16 };
    const I = () => ({ normal: 10, surcharge: 24, cc: 600 })[st.mode];
    el('rect', { x: 60, y: 20, width: 240, height: 170, rx: 12, class: 'sv-fill' }, S.layers.back);
    // bilame
    const bim = el('path', { fill: 'none', 'stroke-width': 7, 'stroke-linecap': 'round' }, S.layers.parts);
    S.text(120, 180, 'Bilame (thermique)', 'small', S.layers.parts);
    // bobine
    for (let i = 0; i < 6; i++) el('ellipse', { cx: 240, cy: 70 + i * 9, rx: 22, ry: 5, fill: 'none', stroke: '#c8743a', 'stroke-width': 3 }, S.layers.parts);
    const core = el('rect', { x: 234, y: 62, width: 12, height: 50, rx: 3, fill: '#7a7f86' }, S.layers.parts);
    S.text(240, 180, 'Bobine (magnétique)', 'small', S.layers.parts);
    const contact = el('line', { x1: 170, y1: 40, x2: 200, y2: 40, stroke: 'var(--scene-trait)', 'stroke-width': 6, 'stroke-linecap': 'round' }, S.layers.parts);
    S.text(185, 32, 'Contact', 'small', S.layers.parts);
    const fl = new Flow(S.svg, 'M20 40 L170 40 M200 40 L340 40', { layer: S.layers.mid });
    el('path', { d: 'M20 40 L170 40 M200 40 L340 40', class: 'sv-wire thin' }, S.layers.back);
    const msg = S.text(180, 212, '', 'small');
    CC.anim(dt => {
      if (st.tripped) return;
      if (st.mode === 'cc') { st.tripped = true; st.by = 'mag'; draw(); return; }
      if (st.mode === 'surcharge') st.heat += dt * 0.25; else st.heat = Math.max(0, st.heat - dt * 0.1);
      if (st.heat >= 1) { st.tripped = true; st.by = 'th'; draw(); }
      const b = clamp(st.heat, 0, 1) * 30;
      bim.setAttribute('d', `M120 150 Q${120 + b} 110 ${120 + b * 1.4} 70`);
      bim.setAttribute('stroke', `rgb(${180 + b * 2.5},${120 - b * 2},60)`);
    });
    function draw() {
      contact.setAttribute('y2', st.tripped ? 20 : 40);
      core.setAttribute('y', st.tripped && st.by === 'mag' ? 50 : 62);
      fl.setSpeed(st.tripped ? 0 : -clamp(I() * 6, 20, 260));
      msg.textContent = st.tripped ? (st.by === 'mag' ? 'Court-circuit : la bobine attire le noyau, ouverture instantanée' : 'Surcharge : le bilame s’est courbé, ouverture après un délai') : st.mode === 'surcharge' ? 'Surcharge : le bilame chauffe et se courbe lentement…' : 'Fonctionnement normal';
      S.chips([{ text: `Disjoncteur C${st.In}` }, { text: `I = ${I()} A` }, { text: st.tripped ? (st.by === 'mag' ? 'Déclenché : magnétique' : 'Déclenché : thermique') : 'Fermé', cls: st.tripped ? 'ko' : 'ok' }]);
      S.changed();
    }
    S.seg({ id: 'mode', label: 'Situation simulée', options: [{ v: 'normal', label: 'Normale (10 A)' }, { v: 'surcharge', label: 'Surcharge fictive (24 A)' }, { v: 'cc', label: 'Court-circuit fictif' }], value: 'normal' }, v => { st.mode = v; draw(); });
    S.button({ id: 'reset', label: 'Réarmer' }, () => { st.tripped = false; st.heat = 0; st.by = null; st.mode = 'normal'; root.querySelectorAll('button[data-ctrl="mode"]').forEach(b => b.classList.toggle('on', b.dataset.v === 'normal')); draw(); });
    draw();
    S.say('Simulation : ne jamais provoquer de surcharge ou de court-circuit sur une installation réelle.');
    return { state: () => ({ mode: st.mode, tripped: st.tripped, by: st.by }) };
  };

  /* --- Différentiel : aller = retour ; un défaut crée un déséquilibre --- */
  S_.rcd = function (root, cfg, api) {
    const S = CC.stage(root, Object.assign({ vb: '0 0 360 210' }, cfg), api);
    const st = { load: 10, leak: 0, sens: cfg.sens || 30, tripped: false, kind: 'diff' };
    el('ellipse', { cx: 110, cy: 100, rx: 22, ry: 60, fill: 'none', stroke: '#9b59b6', 'stroke-width': 8, opacity: .6 }, S.layers.back);
    S.text(110, 30, 'Tore', 'small', S.layers.back);
    el('path', { d: 'M20 80 L300 80', stroke: '#8a5a2b', 'stroke-width': 5, fill: 'none' }, S.layers.back); el('path', { d: 'M20 120 L300 120', stroke: '#2e6fd8', 'stroke-width': 5, fill: 'none' }, S.layers.back);
    S.text(14, 84, 'L', 'small', S.layers.back, 'end'); S.text(14, 124, 'N', 'small', S.layers.back, 'end');
    el('rect', { x: 290, y: 66, width: 50, height: 68, rx: 6, class: 'sv-fill' }, S.layers.parts); S.text(315, 104, 'App.', 'small', S.layers.parts);
    const leakPath = el('path', { d: 'M315 134 L315 190 L260 190', stroke: '#1fa55a', 'stroke-width': 3, fill: 'none', 'stroke-dasharray': '5 4' }, S.layers.parts);
    S.text(250, 194, 'terre', 'small', S.layers.parts, 'end');
    const fa = new Flow(S.svg, 'M20 80 L290 80', { layer: S.layers.mid }), fr = new Flow(S.svg, 'M290 120 L20 120', { layer: S.layers.mid }), ff = new Flow(S.svg, 'M315 134 L315 190 L260 190', { layer: S.layers.mid, color: '#1fa55a' });
    const sw = el('line', { x1: 160, y1: 70, x2: 190, y2: 70, stroke: 'var(--scene-trait)', 'stroke-width': 5 }, S.layers.top);
    function draw() {
      const Ia = st.tripped ? 0 : st.load, If = st.tripped ? 0 : st.leak / 1000, Ir = Math.max(0, Ia - If);
      fa.setSpeed(-clamp(Ia * 8, 0, 200)); fr.setSpeed(-clamp(Ir * 8, 0, 200)); ff.setSpeed(-clamp(If * 3000, 0, 200)); ff.setVisible(st.leak > 0 && !st.tripped);
      leakPath.style.display = st.leak > 0 ? '' : 'none';
      sw.setAttribute('y2', st.tripped ? 52 : 70);
      S.chips([{ text: `Aller ${fmt(Ia, 3)} A` }, { text: `Retour ${fmt(Ir, 3)} A` }, { text: `Écart ${fmt(st.tripped ? 0 : st.leak, 0)} mA`, cls: st.leak >= st.sens ? 'ko' : '' }, { text: st.tripped ? 'Déclenché' : 'Fermé', cls: st.tripped ? 'ko' : 'ok' }]);
      S.changed();
    }
    function check() { if (!st.tripped && st.leak >= st.sens) { st.tripped = true; } draw(); }
    S.slider({ id: 'load', label: 'Courant de l’appareil', min: 0, max: 30, step: 1, value: st.load, unit: 'A' }, v => { st.load = v; check(); });
    S.slider({ id: 'leak', label: 'Fuite vers la terre (défaut fictif)', min: 0, max: 60, step: 5, value: 0, unit: 'mA' }, v => { st.leak = v; check(); });
    S.button({ id: 'reset', label: 'Réarmer' }, () => { if (st.leak >= st.sens) { S.say('Le défaut est toujours là : il redéclenche. Il faut d’abord trouver et supprimer le défaut.'); return; } st.tripped = false; draw(); });
    draw();
    S.say('Le différentiel ne regarde pas la valeur du courant (30 A ne le gêne pas) : il compare l’aller et le retour.');
    return { state: () => ({ load: st.load, leak: st.leak, tripped: st.tripped }) };
  };

  /* --- Sélectivité : seul l'appareil juste au-dessus du défaut doit couper --- */
  S_.selectivite = function (root, cfg, api) {
    const S = CC.stage(root, Object.assign({ vb: '0 0 360 230' }, cfg), api);
    const st = { head: cfg.head || 'std', fault: null, tripped: [] };
    const N = { agcp: [180, 30], idA: [100, 95], idB: [260, 95], c1: [60, 165], c2: [140, 165], c3: [220, 165], c4: [300, 165] };
    const par = { idA: 'agcp', idB: 'agcp', c1: 'idA', c2: 'idA', c3: 'idB', c4: 'idB' };
    const labels = { agcp: 'Branchement 500 mA', idA: 'ID 30 mA (A)', idB: 'ID 30 mA (B)', c1: 'Éclairage', c2: 'Prises', c3: 'Lave-linge', c4: 'Four' };
    const G = {};
    Object.keys(par).forEach(k => el('path', { d: `M${N[par[k]][0]} ${N[par[k]][1] + 14} L${N[k][0]} ${N[k][1] - 14}`, class: 'sv-wire thin' }, S.layers.back));
    Object.keys(N).forEach(k => {
      const g = el('g', { transform: `translate(${N[k][0]},${N[k][1]})` }, S.layers.parts);
      G[k] = el('rect', { x: -34, y: -14, width: 68, height: 28, rx: 6, class: 'sv-fill' }, g);
      el('text', { y: 4, 'text-anchor': 'middle', class: 'sv-text small', text: labels[k] }, g);
      if (k.startsWith('c')) { el('rect', { x: -34, y: -14, width: 68, height: 50, class: 'hit' }, g); el('text', { y: 30, 'text-anchor': 'middle', class: 'sv-text small', text: '⚡ défaut ici' }, g); S.tap(g, 'f:' + k, () => fault(k)); }
    });
    function fault(k) {
      st.fault = k; const id = par[k];
      // défaut d'isolement de 300 mA en aval : le 30 mA coupe ; l'AGCP 500 mA sélectif ne doit pas couper
      st.tripped = st.head === 'std' ? [id] : [id, 'agcp'];
      draw();
    }
    function draw() {
      const off = new Set(); st.tripped.forEach(t => { off.add(t); Object.keys(par).forEach(k => { let p = k; while (p) { if (st.tripped.includes(p)) off.add(k); p = par[p]; } }); });
      Object.keys(G).forEach(k => { G[k].style.fill = st.tripped.includes(k) ? 'var(--rouge)' : off.has(k) ? 'var(--ligne)' : ''; });
      const sel = st.fault && !st.tripped.includes('agcp');
      S.chips([{ text: st.fault ? `Défaut sur : ${labels[st.fault]}` : 'Touche un circuit pour simuler un défaut d’isolement' }, st.fault ? { text: sel ? 'Sélectivité respectée : seule la partie en défaut est coupée' : 'Pas de sélectivité : toute la maison est coupée', cls: sel ? 'ok' : 'ko' } : null]);
      S.changed();
    }
    S.seg({ id: 'head', label: 'Disjoncteur de branchement', options: [{ v: 'std', label: 'Différentiel sélectif (S)' }, { v: 'inst', label: 'Différentiel instantané (non sélectif)' }], value: st.head }, v => { st.head = v; if (st.fault) fault(st.fault); else draw(); });
    S.button({ id: 'reset', label: 'Tout réarmer' }, () => { st.fault = null; st.tripped = []; draw(); });
    draw();
    return { state: () => ({ head: st.head, fault: st.fault, tripped: st.tripped.slice(), selective: !!st.fault && !st.tripped.includes('agcp') }) };
  };
})();
