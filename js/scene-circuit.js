/* Courant Clair — scène « circuit » : vrai calcul des courants, électrons qui circulent.
   Les composants se décrivent dans les fichiers de données (nœuds + pièces). */
(function () {
  'use strict';
  const { el, Flow, solve, fmt, clamp, later, every } = CC;
  const OPEN = 1e9, CLOSED = 1e-3;
  const MAG = { B: 5, C: 10, D: 20 };       // coupure magnétique certaine au-delà de x In
  const MAG_LOW = { B: 3, C: 5, D: 10 };    // en dessous : jamais de coupure magnétique

  CC.scenes.circuit = function (root, cfg, api) {
    const S = CC.stage(root, cfg, api);
    const N = cfg.nodes, parts = cfg.parts.map(p => Object.assign({}, p));
    const byId = {}; parts.forEach(p => byId[p.id] = p);
    const st = { pick: null, probe: null, events: [] };
    const iref = cfg.iref || 1;
    const vis = {};

    parts.forEach(p => {
      if (p.t === 'lamp' && p.R === undefined) p.R = (p.Vn || cfg.Vn || 230) ** 2 / (p.P || 60);
      if (p.t === 'load' && p.R === undefined) p.R = (p.Vn || 230) ** 2 / p.P;
      if (p.t === 'breaker') { if (p.on === undefined) p.on = true; p.heat = 0; p.tripped = !!p.tripped; }
      if (p.t === 'switch' && p.on === undefined) p.on = false;
      if (p.t === 'load' && p.on === undefined) p.on = false;
      if (p.t === 'spdt' && !p.pos) p.pos = 'a';
      if (p.t === 'contact') p.on = false;
      if (p.t === 'battery') { p.a = p.m; p.b = p.p; }
    });
    const ground = cfg.ground || (parts.find(p => p.t === 'battery') || {}).m || (parts.find(p => p.t === 'ac') || {}).a || Object.keys(N)[0];

    /* --- dessin --- */
    const P = k => N[k];
    function geom(a, b) {
      const A = P(a), B = P(b), dx = B[0] - A[0], dy = B[1] - A[1];
      return { A, B, mx: (A[0] + B[0]) / 2, my: (A[1] + B[1]) / 2, ang: Math.atan2(dy, dx) * 180 / Math.PI, len: Math.hypot(dx, dy) };
    }
    function linePath(p) {
      const list = [P(p.a)].concat(p.via || []).concat([P(p.b)]);
      return CC.pathD(list);
    }
    function wireBetween(A, B, gap) {
      // fil cuivre de A vers B en laissant un espace central (symbole)
      const dx = B[0] - A[0], dy = B[1] - A[1], L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, m = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2];
      el('path', { d: `M${A[0]} ${A[1]} L${m[0] - ux * gap} ${m[1] - uy * gap} M${m[0] + ux * gap} ${m[1] + uy * gap} L${B[0]} ${B[1]}`, class: 'sv-wire' }, S.layers.back);
    }
    function label(p, g0) {
      if (!p.label) return;
      const off = p.labelPos === 'below' ? 30 : -22;
      let x = g0.mx, y = g0.my;
      const vertical = Math.abs(Math.abs(g0.ang) - 90) < 20;
      const vbw = +(cfg.vb || '0 0 360 230').split(' ')[2];
      const left = p.labelPos ? p.labelPos === 'left' : x > vbw / 2;
      if (vertical) S.text(x + (left ? -24 : 24), y + 4, p.label, 'small', null, left ? 'end' : 'start');
      else S.text(x, y + off + (off > 0 ? 0 : 0), p.label, 'small');
    }
    function local(g0) { return el('g', { transform: `translate(${g0.mx},${g0.my}) rotate(${g0.ang})` }, S.layers.parts); }

    parts.forEach(p => {
      const v = vis[p.id] = {};
      if (p.t === 'wire') {
        v.path = el('path', { d: linePath(p), class: 'sv-wire' + (p.thin ? ' thin' : '') + (p.cut ? ' cut' : '') }, S.layers.back);
        if (p.color) v.path.style.stroke = p.color;
        if (p.pick || cfg.pickAll) {
          const hit = el('g', null, S.layers.parts);
          el('path', { d: linePath(p), stroke: 'transparent', 'stroke-width': 26, fill: 'none' }, hit);
          v.hit = hit; S.tap(hit, p.id, () => doPick(p));
        }
        if (p.label) { const g0 = geom(p.a, p.b); S.text(g0.mx, g0.my - 10, p.label, 'small'); }
        return;
      }
      if (p.t === 'spdt') {
        const C = P(p.c);
        el('circle', { cx: C[0], cy: C[1], r: 4, fill: 'var(--scene-trait)' }, S.layers.parts);
        ['a', 'b'].forEach(k => { const Q = P(p[k]); el('circle', { cx: Q[0], cy: Q[1], r: 4, fill: 'var(--scene-trait)' }, S.layers.parts); });
        const g = el('g', null, S.layers.parts);
        v.lever = el('line', { x1: C[0], y1: C[1], x2: C[0], y2: C[1], class: 'sv-stroke', 'stroke-width': 4 }, g);
        const bx = Math.min(C[0], P(p.a)[0], P(p.b)[0]) - 10, by = Math.min(C[1], P(p.a)[1], P(p.b)[1]) - 10;
        el('rect', { x: bx, y: by, width: Math.max(C[0], P(p.a)[0], P(p.b)[0]) - bx + 10, height: Math.max(C[1], P(p.a)[1], P(p.b)[1]) - by + 10, class: 'hit' }, g);
        S.tap(g, p.id, () => { p.pos = p.pos === 'a' ? 'b' : 'a'; update(); });
        if (p.label) S.text(C[0] + (p.lx || 0), C[1] + (p.ly || -14), p.label, 'small');
        return;
      }
      const g0 = geom(p.a, p.b);
      wireBetween(g0.A, g0.B, p.t === 'lamp' ? 13 : p.t === 'battery' ? 6 : p.t === 'ac' ? 15 : 18);
      const g = local(g0);
      v.g = g;
      switch (p.t) {
        case 'battery':
          el('line', { x1: 5, y1: -16, x2: 5, y2: 16, class: 'sv-stroke', 'stroke-width': 3 }, g);
          el('line', { x1: -5, y1: -8, x2: -5, y2: 8, class: 'sv-stroke', 'stroke-width': 6 }, g);
          el('text', { x: 16, y: -14, class: 'sv-text small', 'text-anchor': 'middle', text: '+', transform: `rotate(${-g0.ang} 16 -14)` }, g);
          break;
        case 'ac':
          el('circle', { r: 15, class: 'sv-fill' }, g);
          el('path', { d: 'M-8 0 Q-4 -8 0 0 T8 0', class: 'sv-stroke' }, g);
          break;
        case 'lamp':
          v.glow = el('circle', { r: 34, fill: 'url(#glow)', opacity: 0 }, g);
          el('circle', { r: 13, class: 'sv-fill' }, g);
          el('path', { d: 'M-9 -9 L9 9 M-9 9 L9 -9', class: 'sv-stroke' }, g);
          break;
        case 'res': case 'load': case 'coil': case 'ammeter':
          v.box = el('rect', { x: -17, y: -9, width: 34, height: 18, rx: p.t === 'ammeter' ? 9 : 3, class: 'sv-fill' }, g);
          if (p.t === 'ammeter') el('text', { x: 0, y: 5, class: 'sv-text', 'text-anchor': 'middle', text: 'A', transform: `rotate(${-g0.ang})` }, g);
          if (p.t === 'coil') el('text', { x: 0, y: 4, class: 'sv-text small', 'text-anchor': 'middle', text: p.tag || 'TL', transform: `rotate(${-g0.ang})` }, g);
          break;
        case 'switch': case 'contact': case 'push': case 'detector':
          el('circle', { cx: -16, r: 3.5, fill: 'var(--scene-trait)' }, g);
          el('circle', { cx: 16, r: 3.5, fill: 'var(--scene-trait)' }, g);
          v.lever = el('line', { x1: -16, y1: 0, x2: 15, y2: -14, class: 'sv-stroke', 'stroke-width': 4 }, g);
          if (p.t === 'push') el('path', { d: 'M0 -7 L0 -20 M-6 -20 L6 -20', class: 'sv-stroke' }, g);
          if (p.t === 'detector') el('path', { d: 'M-8 -22 a10 10 0 0 1 16 0 M-12 -28 a16 16 0 0 1 24 0', class: 'sv-stroke' }, g);
          if (p.t === 'contact') el('line', { x1: 0, y1: -8, x2: 0, y2: -24, class: 'sv-stroke', 'stroke-dasharray': '3 3' }, g);
          break;
        case 'breaker':
          v.box = el('rect', { x: -16, y: -13, width: 32, height: 26, rx: 4, class: 'sv-fill' }, g);
          v.lever = el('rect', { x: -4, y: -9, width: 8, height: 9, rx: 2 }, g);
          el('text', { x: 0, y: 11, class: 'sv-text small', 'text-anchor': 'middle', text: (p.curve || '') + p.In, transform: `rotate(${-g0.ang})` }, g);
          break;
      }
      if (p.t === 'load' && p.icon) CC.icon(p.icon, 0, -30, 0.8, g).setAttribute('transform', `translate(0,${-34}) rotate(${-g0.ang}) scale(.8)`);
      // zone de toucher
      const tappable = { switch: 1, push: 1, breaker: 1, load: 1, detector: 1 }[p.t] || p.pick || cfg.pickAll || p.removable;
      if (tappable) {
        el('rect', { x: -24, y: -26, width: 48, height: 46, class: 'hit' }, g);
        S.tap(g, p.id, () => {
          if (cfg.pickAll || p.pick) return doPick(p);
          if (p.removable) p.out = !p.out;
          else if (p.t === 'switch') p.on = !p.on;
          if (p.t === 'load') p.on = !p.on;
          if (p.t === 'breaker') { if (p.tripped) { p.tripped = false; p.on = true; p.heat = 0; } else p.on = !p.on; }
          if (p.t === 'push') { if (p.pressed) return; st.events.push('press:' + p.id); p.pressed = true; update(); later(() => { p.pressed = false; update(); }, 350); return; }
          if (p.t === 'detector') { st.events.push('detect:' + p.id); p.on = true; clearTimeout(p._t); p._t = later(() => { p.on = false; update(); }, (p.dur || 5) * 1000); }
          update();
        });
      }
      label(p, g0);
    });
    // décor : icônes et textes placés librement
    (cfg.deco || []).forEach(d => {
      if (d.icon) CC.icon(d.icon, d.x, d.y, d.s || 0.8, S.layers.parts);
      if (d.text) S.text(d.x, d.y, d.text, d.cls || 'small', S.layers.top, d.anchor);
    });
    // points de mesure
    if (cfg.probe) Object.keys(N).forEach(k => {
      if (cfg.probe !== true && !cfg.probe.includes(k)) return;
      const g = el('g', null, S.layers.top);
      el('circle', { cx: N[k][0], cy: N[k][1], r: 7, fill: 'var(--jaune)', stroke: 'var(--noir)', 'stroke-width': 2 }, g);
      el('circle', { cx: N[k][0], cy: N[k][1], r: 18, class: 'hit' }, g);
      S.tap(g, 'node:' + k, () => { st.probe = k; st.probed = st.probed || []; if (!st.probed.includes(k)) st.probed.push(k); update(); });
    });
    // électrons : un flux par pièce conductrice
    parts.forEach(p => {
      if (p.t === 'spdt') {
        vis[p.id].fa = new Flow(S.svg, CC.pathD([P(p.c), P(p.a)]), { layer: S.layers.mid });
        vis[p.id].fb = new Flow(S.svg, CC.pathD([P(p.c), P(p.b)]), { layer: S.layers.mid });
      } else if (!['battery', 'ac', 'coil'].includes(p.t)) {
        vis[p.id].flow = new Flow(S.svg, linePath(p), { layer: S.layers.mid, spacing: p.t === 'wire' ? 18 : 14 });
      }
    });

    function doPick(p) {
      st.pick = p.id;
      parts.forEach(q => { const v = vis[q.id]; if (v.path) v.path.classList.toggle('sv-sel', q.id === p.id); if (v.box) v.box.classList.toggle('sv-sel', q.id === p.id); });
      if (p.fault) { p.fault = false; st.events.push('repaired:' + p.id); }
      update();
    }

    /* --- calcul --- */
    let lastSolve = null;
    function compute() {
      const elems = [], map = [];
      parts.forEach(p => {
        const fault = p.fault ? OPEN : 0;
        const R = r => fault || r;
        switch (p.t) {
          case 'battery': elems.push({ a: p.m, b: p.p, V: p.V, r: p.r || 0.02 }); map.push([p.id, '']); break;
          case 'ac': elems.push({ a: p.a, b: p.b, V: p.V || 230, r: p.r || 0.3 }); map.push([p.id, '']); break;
          case 'wire': elems.push({ a: p.a, b: p.b, R: p.cut ? OPEN : R(p.R || CLOSED) }); map.push([p.id, '']); break;
          case 'switch': case 'detector': elems.push({ a: p.a, b: p.b, R: p.on ? R(CLOSED) : OPEN }); map.push([p.id, '']); break;
          case 'push': elems.push({ a: p.a, b: p.b, R: p.pressed ? CLOSED : OPEN }); map.push([p.id, '']); break;
          case 'contact': elems.push({ a: p.a, b: p.b, R: p.on ? CLOSED : OPEN }); map.push([p.id, '']); break;
          case 'breaker': elems.push({ a: p.a, b: p.b, R: p.on && !p.tripped ? CLOSED : OPEN }); map.push([p.id, '']); break;
          case 'load': elems.push({ a: p.a, b: p.b, R: p.on ? R(p.R) : OPEN }); map.push([p.id, '']); break;
          case 'ammeter': elems.push({ a: p.a, b: p.b, R: 0.01 }); map.push([p.id, '']); break;
          case 'spdt':
            elems.push({ a: p.c, b: p.a, R: p.pos === 'a' ? CLOSED : OPEN }); map.push([p.id, 'a']);
            elems.push({ a: p.c, b: p.b, R: p.pos === 'b' ? CLOSED : OPEN }); map.push([p.id, 'b']); break;
          default: elems.push({ a: p.a, b: p.b, R: p.out ? OPEN : R(p.R) }); map.push([p.id, '']);
        }
      });
      const r = solve(Object.keys(N), elems, ground);
      const cur = {};
      map.forEach(([id, k], i) => { cur[id + (k ? ':' + k : '')] = r.i[i]; });
      return { v: r.v, cur };
    }
    let coilWas = {};
    function update() {
      let res;
      for (let it = 0; it < 6; it++) {
        res = compute();
        let again = false;
        parts.forEach(p => {
          if (p.t === 'breaker' && p.on && !p.tripped) {
            const I = Math.abs(res.cur[p.id]);
            if (I > (MAG[p.curve || 'C']) * p.In) { p.tripped = true; again = true; st.events.push('trip:' + p.id + ':mag'); }
          }
          if (p.t === 'coil') {
            const on = Math.abs(res.cur[p.id]) > 1e-3;
            if (on && !coilWas[p.id]) {
              const cs = parts.filter(q => q.t === 'contact' && q.by === p.id);
              if (p.mode === 'min') { cs.forEach(q => q.on = true); clearTimeout(p._t); p._t = later(() => { cs.forEach(q => q.on = false); update(); }, (p.dur || 6) * 1000); }
              else cs.forEach(q => q.on = !q.on);
              again = true; st.events.push('coil:' + p.id);
            }
            coilWas[p.id] = on;
          }
        });
        if (!again) break;
      }
      lastSolve = res;
      render(res);
      S.changed();
    }
    // échauffement (thermique) : vérifié 10 fois par seconde
    if (parts.some(p => p.t === 'breaker')) every(() => {
      if (!lastSolve) return;
      let trip = false;
      parts.forEach(p => {
        if (p.t !== 'breaker' || !p.on || p.tripped) return;
        const k = Math.abs(lastSolve.cur[p.id]) / p.In;
        if (k > 1.13) { p.heat += 0.1 * (k * k - 1) / (cfg.thermalK || 4); if (p.heat >= 1) { p.tripped = true; trip = true; st.events.push('trip:' + p.id + ':th'); } }
        else p.heat = Math.max(0, p.heat - 0.02);
      });
      if (trip) update(); else if (cfg.hud) render(lastSolve);
    }, 100);

    function speed(I) {
      if (Math.abs(I) < 1e-6) return 0;
      const s = (I / iref) * 60;
      return -Math.sign(s) * clamp(Math.abs(s), 10, 260); // électrons : sens inverse du courant conventionnel
    }
    function render(res) {
      parts.forEach(p => {
        const v = vis[p.id], I = res.cur[p.id] || 0;
        if (v.flow) { v.flow.setSpeed(speed(I)); v.flow.ac = !!cfg.ac; }
        if (p.t === 'spdt') {
          const Q = P(p[p.pos]), C = P(p.c);
          v.lever.setAttribute('x2', C[0] + (Q[0] - C[0]) * 0.92); v.lever.setAttribute('y2', C[1] + (Q[1] - C[1]) * 0.92);
          v.fa.setSpeed(speed(res.cur[p.id + ':a'])); v.fb.setSpeed(speed(res.cur[p.id + ':b']));
          v.fa.setVisible(p.pos === 'a'); v.fb.setVisible(p.pos === 'b');
          v.fa.ac = v.fb.ac = !!cfg.ac;
        }
        if (p.t === 'lamp') {
          const Pw = I * I * p.R; p._b = Pw / (p.P || 60);
          v.glow.setAttribute('opacity', clamp(Math.sqrt(p._b), 0, 1.2));
          v.g.style.opacity = p.out ? 0.25 : 1;
        }
        if (v.lever && ['switch', 'contact', 'push', 'detector'].includes(p.t)) {
          const on = p.t === 'push' ? p.pressed : p.on;
          v.lever.setAttribute('x2', 15); v.lever.setAttribute('y2', on ? 0 : -14);
        }
        if (p.t === 'breaker') {
          const ok = p.on && !p.tripped;
          v.lever.setAttribute('y', ok ? -9 : -2);
          v.lever.style.fill = p.tripped ? 'var(--rouge)' : ok ? 'var(--vert)' : 'var(--doux)';
          if (v.box) v.box.style.stroke = p.tripped ? 'var(--rouge)' : '';
        }
        if (p.t === 'load' && v.box) v.box.style.fill = p.on ? 'var(--jaune)' : '';
        if (p.t === 'coil' && v.box) v.box.style.fill = Math.abs(I) > 1e-3 ? 'var(--jaune)' : '';
      });
      if (cfg.hud) S.chips(cfg.hud.map(c => hudItem(c, res)));
      if (st.probe) S.say(`Point ${st.probe} : ${fmt(Math.abs(res.v[st.probe]), 0)} V par rapport au neutre`);
    }
    function hudItem(c, res) {
      if (c.fn) return { text: c.fn(api_state(), res), cls: c.cls };
      const p = byId[c.of], I = Math.abs(res.cur[c.of] || 0);
      let x;
      if (c.q === 'I') x = I;
      if (c.q === 'U') x = Math.abs((res.v[p.a] || 0) - (res.v[p.b] || 0));
      if (c.q === 'P') x = I * I * p.R;
      if (c.q === 'R') x = p.R;
      if (c.q === 'V') x = Math.abs(res.v[c.node]);
      return { text: `${c.label} = ${fmt(x, c.d)} ${c.unit || ''}`.trim() };
    }

    /* --- réglages --- */
    (cfg.controls || []).forEach(c => {
      if (c.seg) S.seg(Object.assign({ options: c.seg }, c), val => { setTarget(c, val); update(); });
      else S.slider(c, val => { setTarget(c, val); update(); });
      setTarget(c, c.value);
    });
    function setTarget(c, val) {
      st[c.id] = val;
      if (!c.target) return;
      const [pid, prop] = c.target; const p = byId[pid];
      p[prop] = val;
      if (prop === 'P' && p.t === 'lamp') p.R = (p.Vn || cfg.Vn || 230) ** 2 / val;
    }

    function api_state() {
      const res = lastSolve || compute();
      const o = { pick: st.pick, probe: st.probe, probed: st.probed || [], events: st.events, parts: {}, v: res.v, values: S.values };
      parts.forEach(p => {
        const I = Math.abs(res.cur[p.id] || 0);
        o.parts[p.id] = { out: !!p.out, on: p.t === 'push' ? !!p.pressed : !!p.on, I, pos: p.pos, tripped: !!p.tripped, bright: p._b || 0, lit: (p._b || 0) > 0.08, fault: !!p.fault, R: p.R, V: p.V, P: p.P };
      });
      o.lit = id => o.parts[id].lit;
      o.on = id => o.parts[id].on;
      o.I = id => o.parts[id].I;
      o.has = e => o.events.some(x => x.startsWith(e));
      Object.keys(S.values).forEach(k => o[k] = S.values[k]);
      return o;
    }
    update();
    return { state: api_state };
  };
})();
