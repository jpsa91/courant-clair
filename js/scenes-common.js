/* Courant Clair — scènes génériques : galerie à toucher, câblage fil → borne */
(function () {
  'use strict';
  const { el, Flow } = CC;

  /* Galerie : on touche un objet pour voir son nom et son rôle.
     items : [{ id, label, info, svg (dessin SVG centré sur 0,0, ~60 px) }] */
  CC.scenes.gallery = function (root, cfg, api) {
    const n = cfg.items.length, cols = cfg.cols || Math.min(n, 3), rows = Math.ceil(n / cols);
    const W = 360, cw = W / cols, ch = cfg.cellH || 96;
    const S = CC.stage(root, Object.assign({ vb: `0 0 ${W} ${rows * ch + 8}` }, cfg), api);
    const st = { pick: null, seen: [] };
    const cells = {};
    cfg.items.forEach((it, i) => {
      const x = (i % cols) * cw + cw / 2, y = Math.floor(i / cols) * ch + ch / 2 - 6;
      const g = el('g', { transform: `translate(${x},${y})` }, S.layers.parts);
      const bg = el('rect', { x: -cw / 2 + 6, y: -ch / 2 + 8, width: cw - 12, height: ch - 6, rx: 12, class: 'sv-fill' }, g);
      const art = el('g', { transform: 'translate(0,-10)' }, g);
      art.innerHTML = it.svg || '';
      S.text(0, ch / 2 - 8, it.label, 'small', g);
      S.tap(g, it.id, () => {
        st.pick = it.id; if (!st.seen.includes(it.id)) st.seen.push(it.id);
        Object.values(cells).forEach(c => c.classList.remove('sv-sel')); bg.classList.add('sv-sel');
        S.say(`${it.label} : ${it.info}`);
        S.changed();
      });
      cells[it.id] = bg;
    });
    S.changed();
    return { state: () => Object.assign({}, st, { seen: st.seen.slice() }) };
  };

  /* Câblage : touche un fil, puis la borne où le brancher.
     wires : [{ id, color, label, x, y }] ; terms : [{ id, x, y, label }]
     result(map) → { msg, lit } pour montrer l'effet (facultatif). */
  CC.scenes.wiring = function (root, cfg, api) {
    const S = CC.stage(root, Object.assign({ vb: '0 0 360 240' }, cfg), api);
    const st = { map: {}, sel: null };
    const L = S.layers;
    if (cfg.svg) { const g = el('g', null, L.back); g.innerHTML = cfg.svg; }
    const links = {}, wireEnds = {};
    let glow = null, flows = [];
    if (cfg.lamp) {
      glow = el('circle', { cx: cfg.lamp[0], cy: cfg.lamp[1], r: 30, fill: 'url(#glow)', opacity: 0 }, L.back);
    }
    cfg.terms.forEach(t => {
      const g = el('g', null, L.parts);
      el('rect', { x: t.x - 13, y: t.y - 13, width: 26, height: 26, rx: 6, fill: '#d9d4c2', stroke: '#14140f', 'stroke-width': 2 }, g);
      el('circle', { cx: t.x, cy: t.y, r: 5, fill: '#8a8a80' }, g);
      el('rect', { x: t.x - 22, y: t.y - 22, width: 44, height: 44, class: 'hit' }, g);
      if (t.label) S.text(t.x + (t.lx || 0), t.y + (t.ly !== undefined ? t.ly : -18), t.label, 'small', g);
      S.tap(g, 't:' + t.id, () => {
        if (!st.sel) { S.say('Touche d’abord un fil.'); return; }
        st.map[st.sel] = t.id; draw(st.sel); st.sel = null; sel(); update();
      });
    });
    cfg.wires.forEach(w => {
      const g = el('g', null, L.top);
      el('path', { d: `M${w.x - 24} ${w.y} L${w.x} ${w.y}`, stroke: w.color, 'stroke-width': 8, 'stroke-linecap': 'round', style: w.stripe ? 'stroke-dasharray:6 6' : '' }, g);
      if (w.stripe) el('path', { d: `M${w.x - 18} ${w.y} L${w.x} ${w.y}`, stroke: w.stripe, 'stroke-width': 8, 'stroke-dasharray': '6 6' }, g);
      wireEnds[w.id] = el('circle', { cx: w.x, cy: w.y, r: 9, fill: w.color, stroke: '#14140f', 'stroke-width': 2 }, g);
      el('circle', { cx: w.x, cy: w.y, r: 22, class: 'hit' }, g);
      if (w.label) S.text(w.x - 30, w.y + 4, w.label, 'small', g, 'end');
      S.tap(g, 'w:' + w.id, () => { st.sel = w.id; sel(); S.say(`Fil « ${w.label || w.id} » choisi : touche une borne.`); });
    });
    function sel() { Object.entries(wireEnds).forEach(([k, c]) => c.setAttribute('r', k === st.sel ? 13 : 9)); }
    function draw(id) {
      const w = cfg.wires.find(x => x.id === id), t = cfg.terms.find(x => x.id === st.map[id]);
      if (links[id]) links[id].remove();
      const mx = (w.x + t.x) / 2;
      const d = `M${w.x} ${w.y} C${mx} ${w.y} ${mx} ${t.y} ${t.x} ${t.y}`;
      links[id] = el('path', { d, fill: 'none', stroke: w.color, 'stroke-width': 6, 'stroke-linecap': 'round' }, L.mid);
      if (w.stripe) { const p = el('path', { d, fill: 'none', stroke: w.stripe, 'stroke-width': 6, 'stroke-dasharray': '6 6' }, L.mid); links[id].after(p); const old = links[id]; links[id] = { remove: () => { old.remove(); p.remove(); } }; }
    }
    function update() {
      const r = cfg.result ? cfg.result(st.map) : null;
      flows.forEach(f => f.remove()); flows = [];
      if (r) {
        S.say(r.msg || '');
        if (glow) glow.setAttribute('opacity', r.lit ? 1 : 0);
        if (r.lit && cfg.flowPaths) cfg.flowPaths.forEach(d => { const f = new Flow(S.svg, d, { layer: L.top }); f.ac = true; f.setSpeed(70); flows.push(f); });
        st.lit = !!r.lit; st.msg = r.msg;
      }
      S.changed();
    }
    update();
    return { state: () => Object.assign({}, st, { map: Object.assign({}, st.map) }) };
  };

  /* Règles : on règle des choix, la scène dessine et donne un verdict.
     controls : [{ id, label, options|min/max }] ; draw(st) → chaîne SVG ; verdict(st) → { ok, msg } */
  CC.scenes.rules = function (root, cfg, api) {
    const S = CC.stage(root, Object.assign({ vb: '0 0 360 190' }, cfg), api);
    const st = {};
    const g = el('g', null, S.layers.parts);
    const v = S.text(180, (+(cfg.vb || '0 0 360 190').split(' ')[3]) - 10, '', 'big', S.layers.top);
    function update() {
      g.innerHTML = cfg.draw ? cfg.draw(st) : '';
      const r = cfg.verdict(st); st.ok = r.ok; st.msg = r.msg;
      v.textContent = (r.ok === true ? '✅ ' : r.ok === false ? '❌ ' : '❔ ') + r.short;
      v.style.fill = r.ok === true ? 'var(--vert)' : r.ok === false ? 'var(--rouge)' : 'var(--jaune-fonce)';
      S.say(r.msg || '');
      S.changed();
    }
    cfg.controls.forEach(c => {
      st[c.id] = c.value;
      if (c.options) S.seg(c, val => { st[c.id] = val; update(); });
      else S.slider(c, val => { st[c.id] = val; update(); });
    });
    update();
    return { state: () => Object.assign({}, st) };
  };

  /* Zones : choisir un objet puis toucher la zone où l'installer.
     zones : [{ id, label, x, y, w, h, color }] ; items : [{ id, label, icon, allowed: [zones] }] */
  CC.scenes.zones = function (root, cfg, api) {
    const S = CC.stage(root, Object.assign({ vb: '0 0 360 240' }, cfg), api);
    const st = { item: cfg.items[0].id, placed: {} };
    if (cfg.svgBack) { const b = el('g', null, S.layers.back); b.innerHTML = cfg.svgBack; }
    cfg.zones.forEach(z => {
      const g = el('g', null, S.layers.mid);
      el('rect', { x: z.x, y: z.y, width: z.w, height: z.h, fill: z.color, opacity: .35, stroke: z.color, 'stroke-width': 2 }, g);
      S.text(z.x + z.w / 2, z.y + 16, z.label, 'small', g);
      S.tap(g, 'z:' + z.id, () => {
        const it = cfg.items.find(i => i.id === st.item);
        st.placed[it.id] = z.id;
        const ok = it.allowed.includes(z.id);
        S.say((ok ? '✅ ' : '❌ ') + it.label + (ok ? ' : autorisé ici.' : ' : interdit ici.') + (it.why ? ' ' + it.why : ''));
        drawMarks(); S.changed();
      });
    });
    const marks = el('g', { 'pointer-events': 'none' }, S.layers.top);
    function drawMarks() {
      marks.innerHTML = '';
      Object.entries(st.placed).forEach(([iid, zid], k) => {
        const z = cfg.zones.find(x => x.id === zid), it = cfg.items.find(i => i.id === iid);
        const ok = it.allowed.includes(zid);
        const x = z.x + 14 + (k % 3) * 34, y = z.y + z.h - 18 - Math.floor(k / 3) * 30;
        el('circle', { cx: x, cy: y, r: 13, fill: ok ? '#1fa55a' : '#e5372c' }, marks);
        el('text', { x, y: y + 5, 'text-anchor': 'middle', style: 'font:14px sans-serif', text: it.icon }, marks);
      });
    }
    S.seg({ id: 'item', label: 'Objet à installer', options: cfg.items.map(i => ({ v: i.id, label: i.icon + ' ' + i.label })), value: st.item }, v => { st.item = v; });
    S.changed();
    return { state: () => ({ item: st.item, placed: Object.assign({}, st.placed), ok: id => cfg.items.find(i => i.id === id).allowed.includes(st.placed[id]) }) };
  };

  /* Chaîne : éléments en ligne reliés par un fil (électrons) ou un tuyau (gouttes).
     items : [{ id, label, info, svg, cut: true si on peut l'ouvrir/fermer }] ; kind : 'electron' | 'drop' */
  CC.scenes.chain = function (root, cfg, api) {
    const n = cfg.items.length, per = cfg.perRow || 3, rows = Math.ceil(n / per);
    const S = CC.stage(root, Object.assign({ vb: `0 0 360 ${rows * 110 + 10}` }, cfg), api);
    const st = { pick: null, open: {}, seen: [] };
    const pos = cfg.items.map((_, i) => { const r = Math.floor(i / per), c = i % per, cc = r % 2 ? per - 1 - c : c; return [60 + cc * 120, 55 + r * 110]; });
    const drop = cfg.kind === 'drop';
    const segs = [];
    for (let i = 0; i < n - 1; i++) {
      const [a, b] = [pos[i], pos[i + 1]];
      const d = a[1] === b[1] ? `M${a[0]} ${a[1]} L${b[0]} ${b[1]}` : `M${a[0]} ${a[1]} L${a[0] + (a[0] > 180 ? 50 : -50)} ${a[1]} L${a[0] + (a[0] > 180 ? 50 : -50)} ${b[1]} L${b[0]} ${b[1]}`;
      el('path', { d, class: drop ? 'sv-pipe' : 'sv-wire' }, S.layers.back);
      if (drop) el('path', { d, class: 'sv-pipe-in' }, S.layers.back);
      segs.push(new Flow(S.svg, d, { layer: S.layers.mid, kind: drop ? 'drop' : 'electron' }));
    }
    const boxes = {};
    cfg.items.forEach((it, i) => {
      const [x, y] = pos[i];
      const g = el('g', { transform: `translate(${x},${y})` }, S.layers.parts);
      const bg = el('rect', { x: -44, y: -34, width: 88, height: 62, rx: 10, class: 'sv-fill' }, g);
      const art = el('g', { transform: 'translate(0,-8)' }, g); art.innerHTML = it.svg || '';
      S.text(0, 44, it.label, 'small', g);
      const st8 = it.cut ? S.text(0, 22, '', 'small', g) : null;
      S.tap(g, it.id, () => {
        st.pick = it.id; if (!st.seen.includes(it.id)) st.seen.push(it.id);
        if (it.cut) st.open[it.id] = !st.open[it.id];
        Object.values(boxes).forEach(b => b.bg.classList.remove('sv-sel')); bg.classList.add('sv-sel');
        S.say(`${it.label} : ${it.info}`);
        update();
      });
      boxes[it.id] = { bg, st8 };
    });
    function update() {
      let flowing = true;
      cfg.items.forEach((it, i) => {
        if (it.cut) { boxes[it.id].st8.textContent = st.open[it.id] ? (drop ? 'fermé' : 'coupé') : (drop ? 'ouvert' : 'en service'); boxes[it.id].st8.style.fill = st.open[it.id] ? 'var(--rouge)' : 'var(--vert)'; }
        if (st.open[it.id]) flowing = false;
        if (i < n - 1) segs[i].setSpeed(flowing ? (drop ? 50 : -50) : 0);
      });
      st.flowing = flowing;
      S.changed();
    }
    update();
    return { state: () => Object.assign({}, st, { open: Object.assign({}, st.open), seen: st.seen.slice() }) };
  };

  /* Tableau électrique : différentiels et disjoncteurs qu'on peut manœuvrer.
     rows : [{ id, label, kind:'A'|'AC', items: [{ id, label, cal, room }] }]
     rooms : [{ id, label }] (plan de la maison) ; faults : { leak: 'idCircuit', short: 'id', tripped: ['id'] } */
  CC.scenes.panel = function (root, cfg, api) {
    const rows = cfg.rows, roomsH = cfg.rooms ? 70 : 0;
    const H = rows.length * 96 + 20 + roomsH;
    const S = CC.stage(root, Object.assign({ vb: `0 0 360 ${H}` }, cfg), api);
    const st = { on: {}, tripped: {}, events: [], pick: null };
    const L = S.layers, F = cfg.faults || {};
    const vis = {};
    el('rect', { x: 6, y: 6, width: 348, height: rows.length * 96 + 6, rx: 12, fill: '#e9e6dc', stroke: '#14140f', 'stroke-width': 2 }, L.back);
    rows.forEach((r, ri) => {
      const y = 16 + ri * 96;
      el('rect', { x: 14, y: y + 22, width: 332, height: 8, fill: '#9aa0a6' }, L.back);
      const all = [{ id: r.id, label: r.label, cal: r.cal, isId: true, kind: r.kind }].concat(r.items);
      all.forEach((it, k) => {
        const x = 18 + k * 56;
        st.on[it.id] = it.on !== undefined ? it.on : true;
        if ((F.tripped || []).includes(it.id)) { st.tripped[it.id] = true; }
        const g = el('g', { transform: `translate(${x},${y})` }, L.parts);
        el('rect', { x: 0, y: 0, width: it.isId ? 52 : 50, height: 52, rx: 4, fill: it.isId ? '#fff6cc' : '#fff', stroke: '#14140f', 'stroke-width': 1.5 }, g);
        const lev = el('rect', { x: 18, y: 6, width: 14, height: 18, rx: 3 }, g);
        el('text', { x: 25, y: 44, 'text-anchor': 'middle', style: 'font:700 10px sans-serif', fill: '#14140f', text: it.isId ? `${it.cal}A 30mA` : (cfg.hideCal ? '?' : it.cal + ' A') }, g);
        const lab = it.isId ? `${it.label}|type ${r.kind}` : (cfg.hideLabels ? '?' : it.label);
        String(lab).split('|').forEach((t, j) => el('text', { x: 25, y: 64 + j * 11, 'text-anchor': 'middle', class: 'sv-text small', text: t }, g));
        el('rect', { x: -2, y: -2, width: 56, height: 84, class: 'hit' }, g);
        S.tap(g, it.id, () => toggle(it.id));
        vis[it.id] = { lev, row: r, isId: it.isId };
      });
    });
    let roomEls = {};
    if (cfg.rooms) {
      const y0 = rows.length * 96 + 18, w = 340 / cfg.rooms.length;
      cfg.rooms.forEach((rm, i) => {
        const g = el('g', null, L.parts);
        const box = el('rect', { x: 10 + i * w, y: y0, width: w - 6, height: 56, rx: 6, class: 'sv-fill' }, g);
        const bulb = el('circle', { cx: 10 + i * w + (w - 6) / 2, cy: y0 + 20, r: 10, fill: 'url(#glow)' }, g);
        S.text(10 + i * w + (w - 6) / 2, y0 + 48, rm.label, 'small', g);
        roomEls[rm.id] = bulb;
      });
    }
    function live(id) {
      const v = vis[id];
      if (v.isId) return st.on[id] && !st.tripped[id];
      return st.on[id] && !st.tripped[id] && live(v.row.id);
    }
    function toggle(id) {
      st.pick = id;
      if (st.tripped[id]) { st.tripped[id] = false; st.on[id] = true; st.events.push('rearm:' + id); }
      else { st.on[id] = !st.on[id]; st.events.push((st.on[id] ? 'on:' : 'off:') + id); }
      check(); update();
    }
    function check() {
      // défauts : fuite → le différentiel saute ; court-circuit / surcharge → le disjoncteur saute
      if (F.leak && live(F.leak)) { const idr = vis[F.leak].row.id; st.tripped[idr] = true; st.events.push('trip:' + idr); }
      if (F.short && live(F.short)) { st.tripped[F.short] = true; st.events.push('trip:' + F.short); }
    }
    function update() {
      Object.keys(vis).forEach(id => {
        const v = vis[id], ok = st.on[id] && !st.tripped[id];
        v.lev.setAttribute('y', ok ? 6 : st.tripped[id] ? 14 : 22);
        v.lev.style.fill = st.tripped[id] ? '#e5372c' : ok ? '#1fa55a' : '#8a8a80';
      });
      if (cfg.rooms) cfg.rooms.forEach(rm => {
        const feeds = rows.flatMap(r => r.items).filter(it => it.room === rm.id);
        roomEls[rm.id].setAttribute('opacity', feeds.some(it => live(it.id)) ? 1 : 0.05);
      });
      const tr = Object.keys(st.tripped).filter(k => st.tripped[k]);
      S.chips([tr.length ? { text: 'Déclenché : ' + tr.map(k => label(k)).join(', '), cls: 'ko' } : { text: 'Tout est armé', cls: 'ok' }]);
      S.changed();
    }
    function label(id) { for (const r of rows) { if (r.id === id) return r.label; const it = r.items.find(x => x.id === id); if (it) return String(it.label).replace('|', ' '); } return id; }
    update();
    return { state: () => { const o = { on: Object.assign({}, st.on), tripped: Object.assign({}, st.tripped), events: st.events.slice(), pick: st.pick }; o.live = live; o.has = e => o.events.some(x => x.startsWith(e)); return o; } };
  };

  /* Répartir : toucher un élément le fait passer au groupe suivant.
     groups : [{ id, label }] ; items : [{ id, label, g: groupe de départ }] */
  CC.scenes.assign = function (root, cfg, api) {
    const G = cfg.groups, per = Math.ceil(cfg.items.length / 1);
    const H = 40 + cfg.items.length * 0 + 220;
    const S = CC.stage(root, Object.assign({ vb: `0 0 360 ${cfg.h || 250}` }, cfg), api);
    const st = { g: {} };
    cfg.items.forEach(it => st.g[it.id] = it.g || G[0].id);
    const w = 352 / G.length;
    G.forEach((gr, i) => {
      el('rect', { x: 4 + i * w, y: 4, width: w - 6, height: (cfg.h || 250) - 8, rx: 10, fill: gr.color || 'var(--carte)', stroke: 'var(--scene-trait)', 'stroke-width': 2, opacity: .9 }, S.layers.back);
      S.text(4 + i * w + (w - 6) / 2, 24, gr.label, '', S.layers.back);
    });
    const chipsG = el('g', null, S.layers.parts);
    function update() {
      chipsG.innerHTML = '';
      const count = {};
      cfg.items.forEach(it => {
        const gi = G.findIndex(x => x.id === st.g[it.id]); count[gi] = (count[gi] || 0);
        const k = count[gi]++;
        const x = 4 + gi * w + 8, y = 36 + k * 26;
        const g = el('g', null, chipsG);
        el('rect', { x, y, width: w - 22, height: 22, rx: 6, fill: it.color || '#fff', stroke: '#14140f', 'stroke-width': 1.2 }, g);
        el('text', { x: x + (w - 22) / 2, y: y + 15, 'text-anchor': 'middle', style: 'font:600 11px sans-serif', fill: '#14140f', text: it.label }, g);
        S.tap(g, it.id, () => { const i = G.findIndex(x => x.id === st.g[it.id]); st.g[it.id] = G[(i + 1) % G.length].id; update(); });
      });
      if (cfg.verdict) { const r = cfg.verdict(st.g); st.ok = r.ok; S.say((r.ok ? '✅ ' : '❌ ') + r.msg); }
      S.changed();
    }
    update();
    return { state: () => ({ g: Object.assign({}, st.g), ok: st.ok }) };
  };
})();
