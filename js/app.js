/* Courant Clair — écrans, exercices, progression */
(function () {
  'use strict';
  const { h, shuffle, fmt } = CC;
  const MODS = CC.modules = CC.modules || [];
  CC.addModule = m => MODS.push(m);
  const TRACKS = {
    elec: { name: 'Électricité', icon: '⚡', cls: 'elec', sub: 'Comprendre, lire un tableau, dépanner' },
    plomb: { name: 'Plomberie', icon: '💧', cls: 'plomb', sub: 'Arrivée, évacuation, appareils, fuites' }
  };

  /* ---------- Sauvegarde sur le téléphone ---------- */
  const KEY = 'courant-clair-v1';
  let P;
  try { P = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { P = {}; }
  P.lessons = P.lessons || {}; P.badges = P.badges || {}; P.fails = P.fails || {};
  function save() { try { localStorage.setItem(KEY, JSON.stringify(P)); } catch (e) { /* stockage plein ou interdit */ } }
  CC.progress = () => P;

  const lessonKey = (m, l) => m.id + '/' + l.id;
  const isDone = (m, l) => !!(P.lessons[lessonKey(m, l)] || {}).done;
  const modsOf = t => MODS.filter(m => m.track === t);
  function trackStats(t) {
    let n = 0, d = 0; modsOf(t).forEach(m => m.lessons.forEach(l => { n++; if (isDone(m, l)) d++; }));
    return { n, d };
  }
  function findMod(id) { return MODS.find(m => m.id === id); }

  /* Tous les exercices hors animation (examens, révisions). */
  function pool(m) {
    const out = [];
    m.lessons.forEach(l => l.ex.forEach((ex, i) => { if (ex.t !== 'action') out.push({ key: `${m.id}/${l.id}/${i}`, ex }); }));
    (m.exam || []).forEach((ex, i) => out.push({ key: `${m.id}/exam/${i}`, ex }));
    return out;
  }
  function exByKey(key) {
    const [mid, lid, i] = key.split('/'); const m = findMod(mid); if (!m) return null;
    if (lid === 'exam') return (m.exam || [])[+i] || null;
    const l = m.lessons.find(x => x.id === lid); return l ? l.ex[+i] : null;
  }

  /* ---------- Exercices ---------- */
  const TAGS = { qcm: 'Question', calc: 'Calcul', order: 'Remettre dans l’ordre', match: 'Associer', action: 'Dans l’animation ↑', vf: 'Vrai ou faux', multi: 'Plusieurs réponses', libre: 'Réponse libre', guided: 'Exercice guidé', case: 'Cas de dépannage' };
  const norm = s => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’']/g, ' ');
  function parseNum(s) { return parseFloat(String(s).replace(/\s/g, '').replace(',', '.')); }

  /* opt : { once, onResult(ok), scene } — renvoie une carte d'exercice. */
  function exercise(ex, opt) {
    const card = h('div', { class: 'card ex', 'data-ex': opt.idx !== undefined ? opt.idx : '' });
    const fb = h('div', { class: 'feedback', 'aria-live': 'polite' });
    let judged = false, okOnce = false;
    function judge(ok, msg) {
      if (okOnce) return;
      if (opt.once && judged) return;
      judged = true;
      fb.className = 'feedback ' + (ok ? 'ok' : 'ko');
      fb.textContent = (ok ? '✅ Bravo. ' : '❌ Pas tout à fait. ') + (msg || ex.why || '');
      if (!ok && (ex.method || ex.rule)) {
        if (ex.method) fb.append(h('div', { class: 'fb-more' }, h('b', null, 'Méthode : '), ex.method));
        if (ex.rule) fb.append(h('div', { class: 'fb-more' }, h('b', null, 'Règle : '), ex.rule));
      }
      opt.extra && opt.extra(ok, fb);
      if (ok) { okOnce = true; card.classList.add('ok'); }
      opt.onResult && opt.onResult(ok);
    }
    card.append(h('div', { class: 'tag' }, h('span', null, TAGS[ex.t] || ''), opt.badge ? h('span', null, opt.badge) : null), h('div', { class: 'q' }, ex.q));
    if (ex.svg) card.append(h('div', { class: 'ex-fig', html: `<svg viewBox="${ex.vb || '0 0 200 100'}" role="img" aria-label="Illustration">${ex.svg}</svg>` }));
    const body = h('div');
    card.append(body, fb);

    if (ex.t === 'qcm') {
      const box = h('div', { class: 'choices' });
      const build = () => {
        box.innerHTML = '';
        shuffle(ex.choices.map((c, i) => [c, i])).forEach(([c, i]) => {
          const b = h('button', { type: 'button', class: 'choice', 'data-i': i }, c);
          b.addEventListener('click', () => {
            if (okOnce || (opt.once && judged)) return;
            const ok = i === ex.answer;
            b.classList.add(ok ? 'good' : 'bad');
            if (ok || opt.once) box.querySelectorAll('button').forEach(x => { x.disabled = true; if (+x.dataset.i === ex.answer) x.classList.add('good'); });
            judge(ok);
            if (!ok && !opt.once) retry.style.display = '';
          });
          box.append(b);
        });
      };
      const retry = h('button', { type: 'button', class: 'btn sec', style: 'display:none;margin-top:8px', onclick: () => { retry.style.display = 'none'; fb.textContent = ''; fb.className = 'feedback'; judged = false; build(); } }, 'Réessayer');
      build(); body.append(box, retry);
    }

    if (ex.t === 'calc') {
      const inp = h('input', { type: 'text', inputmode: 'decimal', autocomplete: 'off', 'aria-label': 'Ta réponse', placeholder: 'Ta réponse' });
      const go = h('button', { type: 'button', class: 'btn' }, 'Vérifier');
      const check = () => {
        const v = parseNum(inp.value);
        if (!isFinite(v)) { fb.className = 'feedback ko'; fb.textContent = 'Écris un nombre (virgule acceptée).'; return; }
        const tol = ex.tol !== undefined ? ex.tol : Math.max(Math.abs(ex.answer) * 0.02, 0.01);
        const ok = Math.abs(v - ex.answer) <= tol + 1e-9;
        judge(ok, ok ? ex.why : (ex.why || '') + ` Réponse : ${fmt(ex.answer, ex.d)}${ex.unit ? ' ' + ex.unit : ''}.`);
        if (ok || opt.once) { inp.disabled = true; go.disabled = true; }
      };
      go.addEventListener('click', check);
      inp.addEventListener('keydown', e => { if (e.key === 'Enter') check(); });
      body.append(h('div', { class: 'calc' }, inp, ex.unit ? h('span', { class: 'unit' }, ex.unit) : null, go));
    }

    if (ex.t === 'order') {
      const built = h('div', { class: 'order-built' });
      const box = h('div', { class: 'choices' });
      let seq = [];
      const build = () => {
        seq = []; built.innerHTML = ''; box.innerHTML = '';
        shuffle(ex.items.map((c, i) => [c, i])).forEach(([c, i]) => {
          const b = h('button', { type: 'button', class: 'choice', 'data-i': i }, c);
          b.addEventListener('click', () => {
            if (okOnce || (opt.once && judged) || b.classList.contains('used')) return;
            b.classList.add('used'); seq.push(i); built.append(h('div', null, c));
            if (seq.length === ex.items.length) {
              const ok = seq.every((x, k) => x === k);
              judge(ok, ok ? ex.why : 'Bon ordre : ' + ex.items.join(' → ') + '. ' + (ex.why || ''));
              if (!ok && !opt.once) again.style.display = '';
            }
          });
          box.append(b);
        });
      };
      const again = h('button', { type: 'button', class: 'btn sec', style: 'display:none;margin-top:8px', onclick: () => { again.style.display = 'none'; fb.textContent = ''; fb.className = 'feedback'; judged = false; build(); } }, 'Recommencer');
      body.append(h('div', { class: 'small muted' }, 'Touche les étapes dans le bon ordre.'), built, box, again);
      build();
    }

    if (ex.t === 'match') {
      const L = h('div', { class: 'col' }), R = h('div', { class: 'col' });
      let sel = null, done = 0, errors = 0;
      ex.pairs.forEach(([a], i) => {
        const b = h('button', { type: 'button', class: 'choice', 'data-l': i }, a);
        b.addEventListener('click', () => {
          if (b.classList.contains('paired') || okOnce) return;
          L.querySelectorAll('.choice').forEach(x => x.classList.remove('sel')); b.classList.add('sel'); sel = i;
        });
        L.append(b);
      });
      shuffle(ex.pairs.map(([, b], i) => [b, i])).forEach(([c, i]) => {
        const b = h('button', { type: 'button', class: 'choice', 'data-r': i }, c);
        b.addEventListener('click', () => {
          if (sel === null || b.classList.contains('paired') || okOnce) return;
          const lb = L.querySelector(`[data-l="${sel}"]`);
          if (ex.pairs[sel][1] === ex.pairs[i][1]) {
            const cls = 'pair-' + (done % 6);
            lb.classList.remove('sel'); lb.classList.add('paired', cls); b.classList.add('paired', cls);
            done++; sel = null;
            if (done === ex.pairs.length) judge(opt.once ? errors === 0 : true, errors && opt.once ? 'Il y a eu une erreur d’association. ' + (ex.why || '') : ex.why);
          } else {
            errors++; b.classList.add('bad'); setTimeout(() => b.classList.remove('bad'), 600);
            if (!opt.once) { fb.className = 'feedback ko'; fb.textContent = '❌ Ce n’est pas la bonne paire, essaie encore.'; opt.onResult && opt.onResult(false, true); }
          }
        });
        R.append(b);
      });
      body.append(h('div', { class: 'small muted' }, 'Touche un élément à gauche, puis son partenaire à droite.'), h('div', { class: 'match' }, L, R));
    }

    if (ex.t === 'vf') {
      const box = h('div', { class: 'choices two' });
      [['Vrai', true], ['Faux', false]].forEach(([lab, v], i) => {
        const b = h('button', { type: 'button', class: 'choice', 'data-i': i }, lab);
        b.addEventListener('click', () => {
          if (okOnce || (opt.once && judged)) return;
          const ok = v === ex.answer;
          b.classList.add(ok ? 'good' : 'bad');
          if (ok || opt.once) box.querySelectorAll('button').forEach(x => x.disabled = true);
          judge(ok);
          if (!ok && !opt.once) setTimeout(() => { b.classList.remove('bad'); judged = false; }, 900);
        });
        box.append(b);
      });
      body.append(box);
    }

    if (ex.t === 'multi') {
      const box = h('div', { class: 'choices' }), picked = new Set();
      const go = h('button', { type: 'button', class: 'btn', 'data-validate': '1', style: 'margin-top:8px' }, 'Valider');
      shuffle(ex.choices.map((c, i) => [c, i])).forEach(([c, i]) => {
        const b = h('button', { type: 'button', class: 'choice', 'data-i': i, 'aria-pressed': 'false' }, c);
        b.addEventListener('click', () => {
          if (okOnce || (opt.once && judged)) return;
          picked.has(i) ? picked.delete(i) : picked.add(i);
          b.classList.toggle('sel', picked.has(i)); b.setAttribute('aria-pressed', picked.has(i));
        });
        box.append(b);
      });
      go.addEventListener('click', () => {
        if (okOnce || (opt.once && judged)) return;
        const want = new Set(ex.answers);
        const ok = picked.size === want.size && [...picked].every(i => want.has(i));
        const good = ex.answers.map(i => ex.choices[i]).join(' ; ');
        judge(ok, ok ? ex.why : 'Bonnes réponses : ' + good + '. ' + (ex.why || ''));
        if (!ok && !opt.once) { judged = false; }
        if (ok || opt.once) { go.disabled = true; box.querySelectorAll('button').forEach(x => { x.disabled = true; if (want.has(+x.dataset.i)) x.classList.add('good'); }); }
      });
      body.append(h('div', { class: 'small muted' }, 'Plusieurs réponses possibles : touche toutes les bonnes, puis Valider.'), box, go);
    }

    if (ex.t === 'libre') {
      const ta = h('textarea', { rows: 3, 'aria-label': 'Ta réponse', placeholder: 'Écris ta réponse avec tes mots' });
      const go = h('button', { type: 'button', class: 'btn', style: 'margin-top:8px' }, 'Vérifier');
      const self = h('div', { class: 'row', style: 'display:none;margin-top:8px' });
      go.addEventListener('click', () => {
        if (okOnce) return;
        const t = norm(ta.value);
        if (t.trim().length < 2) { fb.className = 'feedback ko'; fb.textContent = 'Écris d’abord ta réponse.'; return; }
        const ok = (ex.keys || []).every(g => g.some(k => t.includes(norm(k))));
        if (ok) { judge(true, 'Réponse attendue : ' + ex.model + ' ' + (ex.why || '')); go.disabled = true; return; }
        fb.className = 'feedback'; fb.style.background = 'var(--ligne)';
        fb.textContent = 'Compare avec la réponse attendue : ' + ex.model;
        self.style.display = '';
      });
      self.append(
        h('button', { type: 'button', class: 'btn sec', 'data-self': 'ok', onclick: () => { self.style.display = 'none'; fb.style.background = ''; judge(true, 'Tu avais l’idée. ' + (ex.why || '')); go.disabled = true; } }, 'J’avais l’idée ✓'),
        h('button', { type: 'button', class: 'btn sec', 'data-self': 'ko', onclick: () => { self.style.display = 'none'; fb.style.background = ''; judge(false, 'Réponse attendue : ' + ex.model + ' ' + (ex.why || '')); judged = false; } }, 'Je m’étais trompé'));
      body.append(ta, go, self);
    }

    if (ex.t === 'guided') {
      let k = 0;
      const steps = h('div', { class: 'guided' });
      const showStep = () => {
        if (k >= ex.steps.length) { judge(true, ex.why); return; }
        const s = Object.assign({ t: 'calc' }, ex.steps[k]);
        const hintBtn = s.hint ? h('button', { type: 'button', class: 'btn sec small-btn', onclick: e => { e.target.replaceWith(h('div', { class: 'hint' }, '💡 ' + s.hint)); } }, '💡 Indice') : null;
        const c = exercise(s, { idx: 'g' + k, badge: `étape ${k + 1}/${ex.steps.length}`, onResult: ok => { if (ok) { k++; showStep(); } } });
        c.classList.add('step');
        if (hintBtn) c.insertBefore(hintBtn, c.querySelector('.feedback'));
        steps.append(c);
      };
      body.append(steps);
      showStep();
    }

    if (ex.t === 'case') {
      if (ex.context) body.append(h('p', { class: 'case-ctx' }, h('b', null, '👤 Client : '), ex.context));
      if (ex.symptoms) body.append(h('div', null, h('b', null, 'Symptômes'), h('ul', null, ex.symptoms.map(x => h('li', null, x)))));
      if (ex.obs) {
        const box = h('div', { class: 'case-obs' });
        ex.obs.forEach((o, i) => {
          const b = h('button', { type: 'button', class: 'choice', 'data-obs': i }, '🔍 ' + o[0]);
          b.addEventListener('click', () => { if (b._open) return; b._open = true; b.after(h('div', { class: 'case-res' }, o[1])); });
          box.append(b);
        });
        body.append(h('div', null, h('b', null, 'Observations et mesures disponibles (touche pour examiner)')), box);
      }
      const cause = () => {
        const c = exercise({ t: 'qcm', q: ex.ask || 'Quelle est la cause la plus cohérente ?', choices: ex.choices, answer: ex.answer, why: ex.why }, {
          once: opt.once, idx: 'cause', onResult: ok => judge(ok, (ok ? '' : 'Cause : ' + ex.choices[ex.answer] + '. ') + (ex.why || ''))
        });
        c.classList.add('step'); c.querySelector('.feedback').remove(); body.append(c);
      };
      if (ex.hyp && !opt.once) {
        const hb = h('div', { class: 'choices' }), pick = new Set();
        ex.hyp.forEach((x, i) => { const b = h('button', { type: 'button', class: 'choice', 'data-hyp': i }, x[0]); b.addEventListener('click', () => { if (hb._done) return; pick.has(i) ? pick.delete(i) : pick.add(i); b.classList.toggle('sel', pick.has(i)); }); hb.append(b); });
        const vb = h('button', { type: 'button', class: 'btn sec', 'data-hypok': '1', style: 'margin-top:8px' }, 'Valider mes hypothèses');
        vb.addEventListener('click', () => {
          if (hb._done) return; hb._done = true; vb.remove();
          [...hb.children].forEach((b, i) => { b.classList.remove('sel'); b.classList.add(ex.hyp[i][1] ? 'good' : 'bad'); b.disabled = true; b.append(h('div', { class: 'small muted' }, ex.hyp[i][2] || '')); });
          cause();
        });
        body.append(h('div', { style: 'margin-top:10px' }, h('b', null, 'Quelles hypothèses sont plausibles ?')), hb, vb);
      } else cause();
    }

    if (ex.t === 'action') {
      const status = h('div', { class: 'small muted' }, 'Agis directement dans l’animation en haut.');
      const go = h('button', { type: 'button', class: 'btn sec', style: 'margin-top:8px' }, 'Vérifier');
      go.addEventListener('click', () => {
        const s = opt.scene && opt.scene();
        if (s && ex.check(s)) judge(true);
        else { fb.className = 'feedback ko'; fb.textContent = '💡 ' + (ex.hint || 'Pas encore. Regarde l’animation et réessaie.'); }
      });
      body.append(status, go);
      card._watch = s => { if (!okOnce && s && ex.check(s)) { judge(true); go.disabled = true; } };
    }
    return card;
  }

  /* ---------- Écrans ---------- */
  const app = document.getElementById('app');
  function topbar(title, back) {
    return h('header', { class: 'top' },
      back ? h('button', { class: 'btn-ic', 'aria-label': 'Retour', onclick: () => go(back) }, '‹') : h('img', { class: 'logo', src: 'icons/logo.svg', alt: '' }),
      h('h1', null, title),
      h('button', { class: 'btn-ic', 'aria-label': 'Accueil', onclick: () => go('#/') }, '⌂'));
  }
  function go(hash) { if (location.hash === hash) render(); else location.hash = hash; }
  CC.go = go;
  CC.exercise = exercise; CC.topbar = topbar;

  function nextLesson(track) {
    const list = [];
    MODS.filter(m => !track || m.track === track).forEach(m => m.lessons.forEach((l, i) => list.push([m, l, i])));
    if (P.last) {
      const k = list.findIndex(([m, l]) => lessonKey(m, l) === P.last);
      if (k >= 0) { for (let j = k; j < list.length; j++) if (!isDone(list[j][0], list[j][1])) return list[j]; }
    }
    return list.find(([m, l]) => !isDone(m, l)) || null;
  }

  function home() {
    const nx = nextLesson();
    const fails = Object.keys(P.fails).filter(k => exByKey(k)).length;
    const page = h('div', { class: 'wrap' },
      h('div', { class: 'hero' },
        h('img', { class: 'hero-logo', src: 'icons/logo.svg', alt: 'Logo Courant Clair' }),
        h('h2', null, 'Courant Clair'),
        h('p', null, 'Électricité et plomberie de la maison, en touchant et en réglant.'),
        nx ? h('button', { class: 'btn', onclick: () => go(`#/l/${nx[0].id}/${nx[2]}`) }, '▶ Continuer : ' + nx[1].title) : h('div', { class: 'btn' }, '🏆 Tout est terminé !')),
      ...Object.keys(TRACKS).map(t => {
        const T = TRACKS[t], s = trackStats(t), mods = modsOf(t);
        return h('div', { class: 'card' },
          h('button', { class: 'track ' + T.cls, 'data-track': t, onclick: () => go('#/t/' + t), style: 'background:none;padding:0' },
            h('span', { class: 'ico' }, T.icon),
            h('span', { style: 'flex:1' }, h('h2', null, T.name), h('div', { class: 'muted' }, `${T.sub} · ${s.d}/${s.n} leçons`))),
          h('div', { class: 'bar' }, h('i', { style: `width:${s.n ? (100 * s.d / s.n) : 0}%` })),
          h('div', { class: 'badges' }, mods.map(m => h('span', { class: 'badge' + (P.badges[m.id] >= 8 ? ' ok' : '') }, (P.badges[m.id] >= 8 ? '🏅 ' : '') + m.num))));
      }),
      CC.capCard ? CC.capCard() : null,
      h('div', { class: 'row' },
        h('button', { class: 'btn noir', onclick: () => go('#/rev') }, `🔁 Révisions (${fails})`),
        h('button', { class: 'btn sec', onclick: () => showWarning(true) }, '⚠️ Sécurité')),
      h('p', { class: 'muted small', style: 'text-align:center;margin-top:20px' }, 'Application pédagogique. Ne remplace pas une formation ni l’habilitation électrique.'));
    return [topbar('Courant Clair'), page];
  }

  function trackPage(t) {
    const T = TRACKS[t];
    const page = h('div', { class: 'wrap' }, modsOf(t).map(m => {
      const d = m.lessons.filter(l => isDone(m, l)).length;
      return h('div', { class: 'card mod' },
        h('div', { class: 'mod-head' }, h('span', { class: 'num' }, m.num), h('h3', null, m.title), h('span', { class: 'muted small' }, `${d}/${m.lessons.length}`)),
        m.lessons.map((l, i) => h('button', { class: 'les' + (isDone(m, l) ? ' done' : ''), 'data-lesson': `${m.id}/${i}`, onclick: () => go(`#/l/${m.id}/${i}`) },
          h('span', { class: 'chk' }, isDone(m, l) ? '✓' : String(i + 1)), h('span', { class: 't' }, l.title))),
        h('button', { class: 'les exam' + (P.badges[m.id] >= 8 ? ' done' : ''), 'data-exam': m.id, onclick: () => go('#/exam/' + m.id) },
          h('span', { class: 'chk' }, P.badges[m.id] >= 8 ? '🏅' : '★'),
          h('span', { class: 't' }, 'Mini-examen (10 questions)' + (P.badges[m.id] !== undefined ? ` · meilleur : ${P.badges[m.id]}/10` : ''))));
    }));
    return [topbar(T.name, '#/'), page];
  }

  let watchers = [];
  function lessonPage(mid, idx) {
    const m = findMod(mid); idx = +idx;
    const l = m && m.lessons[idx];
    if (!l) return home();
    const key = lessonKey(m, l);
    P.last = key; save();
    const rec = P.lessons[key] = P.lessons[key] || { ex: [], done: false };
    const stageEl = h('div', { class: 'stage', id: 'stage' });
    let scene = null;
    watchers = [];
    const api = { changed: () => { const s = scene && scene.state(); watchers.forEach(w => w(s)); } };
    const mountScene = () => {
      CC.clearAll();
      const fn = CC.scenes[l.scene.type];
      if (!fn) { stageEl.textContent = 'Animation introuvable : ' + l.scene.type; return; }
      scene = null;
      scene = fn(stageEl, l.scene, api);
      api.changed();
    };
    const banner = h('div', { class: 'done-banner', style: rec.done ? '' : 'display:none' }, '✅ Leçon validée ! Passe à la suivante.');
    const exCards = l.ex.map((ex, i) => {
      const c = exercise(ex, {
        idx: i, badge: rec.ex[i] ? 'déjà réussi ✓' : `${i + 1}/3`, scene: () => scene && scene.state(),
        onResult: (ok, soft) => {
          const k = `${m.id}/${l.id}/${i}`;
          if (!ok) { if (ex.t !== 'action') { P.fails[k] = true; save(); } return; }
          rec.ex[i] = true;
          if (l.ex.every((_, j) => rec.ex[j])) { rec.done = true; banner.style.display = ''; }
          save();
        }
      });
      if (c._watch) watchers.push(c._watch);
      return c;
    });
    const prev = idx > 0 ? `#/l/${m.id}/${idx - 1}` : null;
    const next = idx < m.lessons.length - 1 ? `#/l/${m.id}/${idx + 1}` : `#/exam/${m.id}`;
    const page = h('div', { class: 'wrap' },
      h('div', { class: 'muted small', style: 'margin:4px 0 8px' }, `${m.num} · ${m.title} · leçon ${idx + 1}/${m.lessons.length}`),
      stageEl,
      h('div', { class: 'row', style: 'margin-top:8px' }, h('button', { class: 'btn sec', 'data-reset': '1', onclick: () => mountScene() }, '↺ Remettre l’animation à zéro')),
      h('div', { class: 'explain' }, l.text.map(t => h('p', null, t))),
      h('div', { class: 'retenir' }, l.retenir),
      banner,
      exCards);
    const nav = h('nav', { class: 'nav' },
      h('button', { class: 'btn sec', disabled: !prev, onclick: () => prev && go(prev) }, '‹ Précédent'),
      h('button', { class: 'btn', 'data-next': '1', onclick: () => go(next) }, idx < m.lessons.length - 1 ? 'Suivant ›' : 'Examen ★'));
    setTimeout(mountScene, 0);
    return [topbar(l.title, '#/t/' + m.track), page, nav];
  }

  /* Série de questions une par une (examen ou révisions). */
  function quiz(title, back, items, onEnd, mode) {
    const page = h('div', { class: 'wrap' });
    const dots = h('div', { class: 'progress-dots' }, items.map(() => h('i')));
    const results = [];
    let i = 0;
    function show() {
      page.innerHTML = '';
      [...dots.children].forEach((d, k) => d.className = k < i ? (results[k] ? 'ok' : 'ko') : k === i ? 'cur' : '');
      page.append(dots);
      if (i >= items.length) { page.append(onEnd(results)); return; }
      const it = items[i];
      const nextBtn = h('button', { class: 'btn large', style: 'display:none', 'data-quiz-next': '1', onclick: () => { i++; show(); window.scrollTo(0, 0); } }, i < items.length - 1 ? 'Question suivante ›' : 'Voir le résultat');
      page.append(h('div', { class: 'muted small' }, `Question ${i + 1}/${items.length}`),
        exercise(it.ex, {
          once: true, idx: i, onResult: ok => {
            results[i] = ok;
            if (ok) delete P.fails[it.key]; else P.fails[it.key] = true;
            save(); nextBtn.style.display = '';
          }
        }), nextBtn);
    }
    show();
    return [topbar(title, back), page];
  }

  function examPage(mid) {
    const m = findMod(mid); if (!m) return home();
    const items = shuffle(pool(m)).slice(0, 10);
    return quiz(`Examen ${m.num}`, '#/t/' + m.track, items, res => {
      const score = res.filter(Boolean).length;
      const best = Math.max(score, P.badges[m.id] || 0); P.badges[m.id] = best; save();
      const ok = score >= 8;
      const mi = MODS.indexOf(m), nm = MODS[mi + 1];
      return h('div', { class: 'card', style: 'text-align:center' },
        h('div', { class: 'score', 'data-score': score }, `${score}/10`),
        h('h2', null, ok ? '🏅 Badge ' + m.num + ' gagné !' : 'Encore un effort : 8/10 pour le badge.'),
        h('p', { class: 'muted' }, ok ? 'Bravo, tu maîtrises ce module.' : 'Les questions ratées sont dans « Révisions ».'),
        h('div', { class: 'row' },
          h('button', { class: 'btn sec', onclick: () => go('#/exam/' + m.id) }, 'Recommencer'),
          nm ? h('button', { class: 'btn', onclick: () => go(`#/l/${nm.id}/0`) }, 'Module suivant ›') : h('button', { class: 'btn', onclick: () => go('#/') }, 'Accueil')));
    });
  }

  function revPage() {
    const keys = shuffle(Object.keys(P.fails).filter(k => exByKey(k)));
    if (!keys.length) return [topbar('Révisions', '#/'), h('div', { class: 'wrap' }, h('div', { class: 'card' }, h('h2', null, '🎉 Rien à réviser'), h('p', { class: 'muted' }, 'Les questions ratées apparaîtront ici.')))];
    const items = keys.slice(0, 15).map(key => ({ key, ex: exByKey(key) }));
    return quiz('Révisions', '#/', items, res => h('div', { class: 'card', style: 'text-align:center' },
      h('div', { class: 'score' }, `${res.filter(Boolean).length}/${res.length}`),
      h('p', { class: 'muted' }, 'Les questions réussies sortent des révisions.'),
      h('button', { class: 'btn', onclick: () => go('#/') }, 'Accueil')), 'rev');
  }

  function showWarning(force) {
    if (P.warned && !force) return;
    const m = h('div', { class: 'modal', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'warn-t' },
      h('div', { class: 'card' },
        h('h2', { id: 'warn-t' }, '⚠️ Avant de commencer'),
        h('p', null, h('b', null, 'Application pédagogique. Ne remplace pas une formation ni l’habilitation électrique. Ne jamais intervenir sous tension.')),
        h('p', { class: 'muted' }, 'Pour l’eau : coupe le robinet d’arrêt avant toute intervention. En cas de doute, appelle un professionnel.'),
        h('button', { class: 'btn large', 'data-warn-ok': '1', onclick: () => { P.warned = true; save(); m.remove(); } }, 'J’ai compris')));
    document.body.append(m);
  }

  function render() {
    CC.clearAll();
    const parts = location.hash.replace(/^#\/?/, '').split('/');
    let view;
    if (parts[0] === 't' && TRACKS[parts[1]]) view = trackPage(parts[1]);
    else if (parts[0] === 'l') view = lessonPage(parts[1], parts[2]);
    else if (parts[0] === 'exam') view = examPage(parts[1]);
    else if (parts[0] === 'rev') view = revPage();
    else if (parts[0] === 'cap' && CC.capRender) view = CC.capRender(parts.slice(1));
    else view = home();
    app.innerHTML = '';
    app.append(...view);
    window.scrollTo(0, 0);
  }
  window.addEventListener('hashchange', render);
  CC.start = () => { render(); showWarning(false); };
  CC._pool = pool;
})();
