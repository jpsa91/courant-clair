/* Courant Clair — cadre commun des animations : SVG, indicateurs, réglages */
(function () {
  'use strict';
  const { el, h, fmt } = CC;

  /* Prépare la zone de scène. Renvoie des outils pour la scène. */
  CC.stage = function (root, cfg, api) {
    root.innerHTML = '';
    const hud = h('div', { class: 'hud' });
    const svg = el('svg', { viewBox: cfg.vb || '0 0 360 230', role: 'img', 'aria-label': cfg.alt || 'Animation interactive' });
    const ctrls = h('div', { class: 'controls' });
    const tip = h('div', { class: 'tip', 'aria-live': 'polite' });
    root.append(hud, svg, ctrls, tip);
    const defs = el('defs', null, svg);
    const g1 = el('radialGradient', { id: 'glow' }, defs);
    el('stop', { offset: '0%', 'stop-color': '#fff7b0' }, g1);
    el('stop', { offset: '45%', 'stop-color': '#ffd400', 'stop-opacity': '.9' }, g1);
    el('stop', { offset: '100%', 'stop-color': '#ffc400', 'stop-opacity': '0' }, g1);
    const layers = { back: el('g', null, svg), mid: el('g', null, svg), parts: el('g', null, svg), top: el('g', null, svg) };
    const values = {};

    const S = {
      svg, hud, ctrls, tip, layers, values,
      /* Curseur. onInput(valeur) */
      slider(c, onInput) {
        values[c.id] = c.value;
        const out = h('output', null, fmt(c.value, c.d) + (c.unit ? ' ' + c.unit : ''));
        const inp = h('input', { type: 'range', min: c.min, max: c.max, step: c.step || 1, value: c.value, 'data-ctrl': c.id, 'aria-label': c.label });
        inp.addEventListener('input', () => {
          const v = parseFloat(inp.value); values[c.id] = v;
          out.textContent = (c.fmt ? c.fmt(v) : fmt(v, c.d)) + (c.unit ? ' ' + c.unit : '');
          onInput(v);
        });
        if (c.fmt) out.textContent = c.fmt(c.value) + (c.unit ? ' ' + c.unit : '');
        ctrls.append(h('div', { class: 'ctrl' }, h('label', null, c.label), out, inp));
        return inp;
      },
      /* Boutons à choix unique. */
      seg(c, onPick) {
        values[c.id] = c.value;
        const box = h('div', { class: 'seg', role: 'group', 'aria-label': c.label || '' });
        const btns = c.options.map(o => {
          const val = typeof o === 'object' ? o.v : o, lab = typeof o === 'object' ? o.label : String(o);
          const b = h('button', { type: 'button', 'data-ctrl': c.id, 'data-v': String(val), class: val === c.value ? 'on' : '' }, lab);
          b.addEventListener('click', () => {
            values[c.id] = val; btns.forEach(x => x.classList.toggle('on', x === b)); onPick(val);
          });
          return b;
        });
        box.append(...btns);
        ctrls.append(c.label ? h('div', null, h('div', { class: 'small muted' }, c.label), box) : box);
        return box;
      },
      /* Bouton d'action simple. */
      button(c, onClick) {
        const b = h('button', { type: 'button', class: 'btn sec', 'data-ctrl': c.id, 'data-v': 'go' }, c.label);
        b.addEventListener('click', onClick);
        let row = ctrls.querySelector('.seg.btnrow');
        if (!row) { row = h('div', { class: 'seg btnrow' }); ctrls.append(row); }
        row.append(b);
        return b;
      },
      /* Indicateurs (pastilles noires). */
      chips(list) {
        hud.innerHTML = '';
        list.forEach(c => { if (c) hud.append(h('span', { class: 'chip' + (c.cls ? ' ' + c.cls : '') }, c.text)); });
      },
      say(t) { tip.textContent = t || ''; },
      /* Rend un groupe touchable. */
      tap(g, id, fn) {
        g.classList.add('sv-tap'); g.setAttribute('data-id', id); g.setAttribute('role', 'button'); g.setAttribute('tabindex', '0');
        g.addEventListener('click', e => { e.stopPropagation(); fn(); });
        g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fn(); } });
        return g;
      },
      text(x, y, t, cls, parent, anchor) {
        return el('text', { x, y, class: 'sv-text' + (cls ? ' ' + cls : ''), 'text-anchor': anchor || 'middle' , text: t }, parent || layers.top);
      },
      changed() { api && api.changed && api.changed(); }
    };
    if (cfg.tip) S.say(cfg.tip);
    return S;
  };

  /* Petites icônes dessinées (appareils). */
  CC.icon = function (name, x, y, s, parent) {
    const g = el('g', { transform: `translate(${x},${y}) scale(${(s || 1)})` }, parent);
    const st = { class: 'sv-fill' };
    switch (name) {
      case 'four': el('rect', { x: -16, y: -14, width: 32, height: 28, rx: 4, ...st }, g); el('rect', { x: -11, y: -6, width: 22, height: 14, rx: 2, fill: '#ff8a3d', opacity: .7 }, g); break;
      case 'radiateur': for (let i = -12; i <= 12; i += 6) el('rect', { x: i - 2.5, y: -13, width: 5, height: 26, rx: 2, ...st }, g); break;
      case 'bouilloire': el('path', { d: 'M-11 12 L-9 -8 Q0 -14 9 -8 L11 12 Z', ...st }, g); el('path', { d: 'M10 -4 Q18 0 11 8', class: 'sv-stroke' }, g); break;
      case 'lavelinge': el('rect', { x: -14, y: -15, width: 28, height: 30, rx: 4, ...st }, g); el('circle', { cx: 0, cy: 3, r: 8, ...st }, g); break;
      case 'tv': el('rect', { x: -16, y: -11, width: 32, height: 20, rx: 2, ...st }, g); el('line', { x1: -6, y1: 13, x2: 6, y2: 13, class: 'sv-stroke' }, g); break;
      case 'frigo': el('rect', { x: -10, y: -16, width: 20, height: 32, rx: 3, ...st }, g); el('line', { x1: -10, y1: -4, x2: 10, y2: -4, class: 'sv-stroke' }, g); break;
      case 'plaque': el('rect', { x: -16, y: -10, width: 32, height: 20, rx: 3, ...st }, g); el('circle', { cx: -7, cy: 0, r: 5, fill: '#e5372c', opacity: .6 }, g); el('circle', { cx: 7, cy: 0, r: 5, fill: '#e5372c', opacity: .6 }, g); break;
      case 'chargeur': el('rect', { x: -7, y: -12, width: 14, height: 24, rx: 3, ...st }, g); el('rect', { x: -4, y: -8, width: 8, height: 12, fill: '#2e9bff' }, g); break;
      case 'perso':
        el('circle', { cx: 0, cy: -18, r: 7, ...st }, g);
        el('path', { d: 'M0 -11 L0 10 M0 -4 L-12 4 M0 -4 L12 4 M0 10 L-8 26 M0 10 L8 26', class: 'sv-stroke', 'stroke-width': 3 }, g); break;
      case 'goutte': el('path', { d: 'M0 -12 Q9 0 6 6 A6 6 0 0 1 -6 6 Q-9 0 0 -12Z', fill: '#4fc3f7' }, g); break;
      default: el('circle', { r: 12, ...st }, g);
    }
    return g;
  };
})();
