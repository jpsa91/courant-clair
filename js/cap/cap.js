/* Formation CAP Électricien — données, progression, révisions espacées et écrans. */
(function () {
  'use strict';
  const { h, shuffle, fmt } = CC;

  /* ---------- Registres de contenus ---------- */
  const CAP = CC.CAP = { mods: [], labs: [], sims: {}, cat: [], glo: [], src: {}, comp: {}, exams: [], house: null, cases: [], bank: {} };
  /* CAP.scope : formation à laquelle se rattachent les contenus en cours de chargement. */
  CAP.scope = 'elec';
  const tag = x => { x.course = x.course || CAP.scope; return x; };
  CAP.addModule = m => { CAP.mods.push(tag(m)); };
  CAP.addLab = l => CAP.labs.push(tag(l));
  CAP.addSim = (id, s) => { CAP.sims[id] = tag(s); };
  CAP.addCat = list => CAP.cat.push(...list.map(tag));
  CAP.addGlo = list => CAP.glo.push(...list.map(tag));
  CAP.addSrc = o => { Object.values(o).forEach(tag); Object.assign(CAP.src, o); };
  CAP.addExam = e => CAP.exams.push(tag(e));
  CAP.addCases = list => CAP.cases.push(...list.map(tag));
  /* Plusieurs formations : chaque module porte un champ course (défaut : elec). */
  CAP.courses = {};
  CAP.addCourse = (id, o) => { CAP.courses[id] = Object.assign({ id }, o); };
  CAP.addBank = (mid, list) => { CAP.bank[mid] = (CAP.bank[mid] || []).concat(list); };

  const LEVELS = [
    { n: 'Non étudié', c: 'l0', s: 0 }, { n: 'Découvert', c: 'l1', s: 0.15 }, { n: 'En cours d’acquisition', c: 'l2', s: 0.4 },
    { n: 'Compris', c: 'l3', s: 0.7 }, { n: 'Maîtrisé en simulation', c: 'l4', s: 1 }, { n: 'À réviser', c: 'l5', s: 0.55 }];
  CAP.LEVELS = LEVELS;
  const INT = [0, 1, 3, 7, 14, 30, 60]; // jours entre deux révisions selon la « boîte »
  const DAY = 86400000;

  /* ---------- Sauvegarde locale (séparée de la partie Électricité/Plomberie) ---------- */
  const KEY = 'courant-clair-cap-v1';
  let P;
  function load() {
    try { P = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { P = {}; }
    ['lessons', 'srs', 'time', 'exams', 'ltime'].forEach(k => P[k] = P[k] || {});
    P.errors = P.errors || [];
  }
  load();
  let cur = P.course || 'elec'; // formation affichée
  function save() { try { localStorage.setItem(KEY, JSON.stringify(P)); } catch (e) { /* stockage plein */ } }
  CAP.progress = () => P;
  const today = () => new Date().toISOString().slice(0, 10);

  /* ---------- Accès aux contenus ---------- */
  const findMod = id => CAP.mods.find(m => m.id === id);
  const lkey = (m, l) => m.id + '/' + l.id;
  function oldLesson(ref) { // « elec-m1/ohm » → leçon de la partie Électricité
    const cap = ref.startsWith('cap:'); if (cap) ref = ref.slice(4);
    const [mid, lid] = ref.split('/'); const m = (cap ? CAP.mods : CC.modules || []).find(x => x.id === mid);
    const l = m && m.lessons.find(x => x.id === lid); return l ? { m, l, i: m.lessons.indexOf(l), cap } : null;
  }
  function sceneOf(l) {
    if (l.scene && l.scene.reuse) { const o = oldLesson(l.scene.reuse); return !o ? null : o.cap ? sceneOf(o.l) : o.l.scene; }
    if (l.scene) return l.scene;
    if (l.reuse) { const o = oldLesson(l.reuse); return !o ? null : o.cap ? sceneOf(o.l) : o.l.scene; }
    return null;
  }
  /* Exercice concret : référence à l'ancien contenu, générateur, ou objet direct. */
  function realEx(ex) {
    if (!ex) return null;
    if (ex.reuse) { const [ref, i] = ex.reuse.split('#'); const o = oldLesson(ref); return !o ? null : o.cap ? realEx(o.l.ex[+i]) : o.l.ex[+i]; }
    if (ex.gen) { const g = CC.gen(ex.gen); return g ? Object.assign(g, ex.q ? { q: ex.q } : {}) : null; }
    return ex;
  }
  CAP.realEx = realEx;
  const tOf = ex => ex.t || ((ex.reuse ? realEx(ex) : null) || {}).t || (ex.gen ? 'calc' : '');
  function itemKeys(m, l) {
    const out = [];
    l.ex.forEach((ex, i) => { if (tOf(ex) !== 'action') out.push(`cap/${m.id}/${l.id}/${i}`); });
    if (l.guided) out.push(`cap/${m.id}/${l.id}/g`);
    (l.cards || []).forEach((c, i) => out.push(`card/${m.id}/${l.id}/${i}`));
    return out;
  }
  function byKey(key) {
    const [kind, mid, lid, i] = key.split('/');
    if (kind === 'exam') { const e = CAP.exams.find(x => x.id === mid); return e && e.fixed ? { ex: e.fixed[+lid] } : null; }
    if (kind === 'bank') { const m = findMod(mid); const ex = (CAP.bank[mid] || [])[+lid]; return ex ? { ex, m } : null; }
    if (kind === 'case') { const c = CAP.cases.find(x => x.id === mid); return c ? { ex: c, m: null } : null; }
    const m = findMod(mid); if (!m) return null;
    const l = m.lessons.find(x => x.id === lid); if (!l) return null;
    if (kind === 'card') return l.cards && l.cards[+i] ? { card: l.cards[+i], m, l } : null;
    if (i === 'g') return l.guided ? { ex: l.guided, m, l } : null;
    return l.ex[+i] ? { ex: l.ex[+i], m, l } : null;
  }
  CAP.byKey = byKey;

  /* ---------- Révisions espacées ---------- */
  function srs(key, ok, ctx) {
    const r = P.srs[key] = P.srs[key] || { box: 0, due: 0, ok: 0, ko: 0 };
    const now = Date.now();
    if (ok) { r.ok++; r.box = Math.min(INT.length - 1, (ctx === 'learn' ? Math.max(r.box, 0) : r.box) + 1); r.due = now + INT[r.box] * DAY - 3600000; }
    else {
      r.ko++; r.box = 0; r.due = now;
      const it = byKey(key);
      P.errors.unshift({ key, d: now, q: it && it.ex ? (realEx(it.ex) || {}).q || it.ex.q : it && it.card ? it.card[0] : key });
      P.errors = P.errors.slice(0, 300);
    }
    r.last = now; save();
  }
  CAP.srs = srs;
  function keyHere(k) {
    const [kind, id] = k.split('/');
    if (kind === 'case') return mine(CAP.cases.find(x => x.id === id));
    if (kind === 'exam') return mine(CAP.exams.find(x => x.id === id));
    const m = findMod(id); return !!m && mine(m) && !!byKey(k);
  }
  const dueKeys = () => Object.keys(P.srs).filter(k => P.srs[k].due <= Date.now() && keyHere(k));

  /* ---------- Niveaux ---------- */
  function level(m, l) {
    const r = P.lessons[lkey(m, l)];
    if (!r) return 0;
    if (!r.done) return (r.ex && r.ex.some(Boolean)) || r.g ? 2 : 1;
    const keys = itemKeys(m, l);
    if (keys.some(k => P.srs[k] && P.srs[k].due <= Date.now() && P.srs[k].box < 4)) return 5;
    return keys.length && keys.every(k => P.srs[k] && P.srs[k].box >= 3) ? 4 : 3;
  }
  CAP.level = level;
  function modStats(m) {
    let s = 0, d = 0; m.lessons.forEach(l => { const lv = level(m, l); s += LEVELS[lv].s; if (lv >= 3) d++; });
    return { pct: m.lessons.length ? s / m.lessons.length : 0, done: d, n: m.lessons.length };
  }
  const courseOf = m => (m && m.course) || 'elec';
  const mine = x => ((x && x.course) || 'elec') === cur;
  const cmods = () => CAP.mods.filter(m => courseOf(m) === cur);
  const course = () => CAP.courses[cur] || { title: 'Formation', icon: '🎓' };
  const compOf = () => course().comp || {};
  function setCourse(c) { if (CAP.courses[c]) { cur = c; P.course = c; save(); } }
  CAP.setCourse = setCourse; CAP.curCourse = () => cur;
  function allLessons() { const o = []; cmods().forEach(m => m.lessons.forEach((l, i) => o.push({ m, l, i }))); return o; }
  function globalStats() {
    const all = allLessons(); let s = 0, d = 0;
    all.forEach(({ m, l }) => { const lv = level(m, l); s += LEVELS[lv].s; if (lv >= 3) d++; });
    return { pct: all.length ? s / all.length : 0, done: d, n: all.length };
  }
  function compStats(c) {
    const ls = allLessons().filter(x => (x.l.comp || []).includes(c));
    let s = 0; ls.forEach(({ m, l }) => s += LEVELS[level(m, l)].s);
    return { pct: ls.length ? s / ls.length : 0, n: ls.length, ls };
  }
  CAP.compStats = compStats;
  function nextLesson() {
    const all = allLessons();
    const ready = x => (x.l.prereq || []).every(p => { const [mid, lid] = p.split('/'); const m = findMod(mid); const l = m && m.lessons.find(z => z.id === lid); return !l || level(m, l) >= 3; });
    return all.find(x => level(x.m, x.l) < 3 && ready(x)) || all.find(x => level(x.m, x.l) < 3) || null;
  }
  const minutes = s => s < 60 ? s + ' s' : Math.round(s / 60) + ' min';
  function weekTime() { let t = 0; for (let k = 0; k < 7; k++) t += P.time[new Date(Date.now() - k * DAY).toISOString().slice(0, 10)] || 0; return t; }

  /* ---------- Temps d'apprentissage ---------- */
  let timedKey = null;
  setInterval(() => {
    if (document.hidden || !/^#\/cap/.test(location.hash)) return;
    P.time[today()] = (P.time[today()] || 0) + 15;
    if (timedKey) P.ltime[timedKey] = (P.ltime[timedKey] || 0) + 15;
    save();
  }, 15000);

  /* ---------- Outils d'écran ---------- */
  const go = h2 => CC.go(h2);
  const top = (t, back) => CC.topbar(t, back);
  const wrap = (...k) => h('div', { class: 'wrap' }, ...k);
  const lvChip = lv => h('span', { class: 'lv ' + LEVELS[lv].c }, LEVELS[lv].n);
  const bar = p => h('div', { class: 'bar' }, h('i', { style: `width:${Math.round(p * 100)}%` }));
  const compChips = list => h('span', { class: 'comps' }, (list || []).map(c => h('a', { class: 'cchip', href: '#/cap/comp/' + c }, c)));

  /* Barre de commande des animations : pause, ralenti, noms, rejouer. */
  function stageBar(stageEl, remount) {
    const pause = h('button', { type: 'button', class: 'sbtn', 'data-sb': 'pause', 'aria-label': 'Pause' }, CC.time.paused ? '▶' : '⏸');
    pause.addEventListener('click', () => { CC.time.paused = !CC.time.paused; pause.textContent = CC.time.paused ? '▶' : '⏸'; pause.setAttribute('aria-label', CC.time.paused ? 'Lecture' : 'Pause'); });
    const speeds = [[0.25, '¼×'], [0.5, '½×'], [1, '1×']].map(([v, t]) => {
      const b = h('button', { type: 'button', class: 'sbtn' + (CC.time.scale === v ? ' on' : ''), 'data-sb': 'speed' + v }, t);
      b.addEventListener('click', () => { CC.time.scale = v; speeds.forEach(x => x.classList.toggle('on', x === b)); });
      return b;
    });
    const names = h('button', { type: 'button', class: 'sbtn on', 'data-sb': 'names' }, 'Noms');
    names.addEventListener('click', () => { const off = stageEl.classList.toggle('nolab'); names.classList.toggle('on', !off); });
    const again = h('button', { type: 'button', class: 'sbtn', 'data-sb': 'replay' }, '↺ Rejouer');
    again.addEventListener('click', () => { CC.time.paused = false; pause.textContent = '⏸'; remount(); });
    return h('div', { class: 'stagebar' }, pause, ...speeds, names, again);
  }
  CAP.stageBar = stageBar;
  /* Monte une scène (animation/simulation) dans un conteneur. */
  function mountScene(stageEl, cfg, api) {
    CC.clearAll();
    const fn = CC.scenes[cfg.type];
    if (!fn) { stageEl.textContent = 'Animation introuvable : ' + cfg.type; return null; }
    return fn(stageEl, cfg, api);
  }
  CAP.mountScene = mountScene;

  /* Carte d'exercice CAP : générateur, correction enrichie, exercice similaire, révisions. */
  function capExercise(raw, opt) {
    let ex = realEx(raw);
    const holder = h('div');
    const build = () => {
      ex = realEx(raw);
      holder.innerHTML = '';
      const card = CC.exercise(ex, Object.assign({}, opt, {
        extra: (ok, fb) => {
          if (ok || opt.once) return;
          const sim = raw.gen ? h('button', { type: 'button', class: 'btn sec', 'data-similar': '1', style: 'margin-top:8px', onclick: build }, '🔁 Nouvel exercice similaire') : null;
          if (sim) fb.append(sim);
        }
      }));
      card._ex = ex;
      holder.append(card);
      if (card._watch) holder._watch = card._watch;
    };
    build();
    holder._ex = () => ex;
    return holder;
  }
  CAP.capExercise = capExercise;

  /* ---------- Écrans ---------- */
  function dash() {
    const g = globalStats(), due = dueKeys().length, nx = nextLesson();
    const rec = due ? { t: `🔁 Révision du jour : ${due} question${due > 1 ? 's' : ''}`, href: '#/cap/rev/jour' }
      : nx ? { t: '▶ ' + nx.l.title, href: `#/cap/l/${nx.m.id}/${nx.i}` } : { t: '🏆 Tout est validé : examen blanc', href: '#/cap/exams' };
    const tile = (ic, t, href, sub) => h('a', { class: 'tile', href }, h('span', { class: 'ti' }, ic), h('span', null, h('b', null, t), sub ? h('span', { class: 'muted small' }, sub) : null));
    const C = course(), hasComp = Object.keys(compOf()).length > 0;
    return [top(C.title, '#/'), wrap(
      h('div', { class: 'hero cap' },
        h('h2', null, C.icon + ' ' + C.title),
        C.sub ? h('p', { class: 'small', style: 'color:#d8d4c4' }, C.sub) : null,
        h('p', null, `${cmods().length} modules · ${g.n} leçons · ${g.done} comprises`),
        bar(g.pct),
        h('div', { class: 'small', style: 'margin:8px 0 4px;color:#d8d4c4' }, 'Activité recommandée aujourd’hui'),
        h('a', { class: 'btn', href: rec.href, 'data-reco': '1' }, rec.t)),
      h('div', { class: 'card' }, h('h3', null, 'J’ai du temps pour une séance'),
        h('div', { class: 'row' }, [5, 15, 30].map(n => h('a', { class: 'btn sec', href: '#/cap/session/' + n }, n + ' min')))),
      h('div', { class: 'stats' },
        h('div', null, h('b', null, String(g.done)), h('span', null, 'leçons comprises')),
        h('div', null, h('b', null, String(due)), h('span', null, 'à réviser')),
        h('div', null, h('b', null, minutes(weekTime())), h('span', null, 'cette semaine'))),
      h('div', { class: 'tiles' },
        tile('🗺️', 'Parcours', '#/cap/parcours', `les ${cmods().length} modules`),
        hasComp ? tile('🎯', 'Compétences', '#/cap/comp', C.compSub || 'du référentiel') : null,
        CAP.labs.some(mine) ? tile('🧪', 'Laboratoires', '#/cap/labs', 'simulateurs libres') : null,
        C.house ? tile('🏠', 'Maison virtuelle', '#/cap/maison') : null,
        CAP.cases.some(mine) ? tile('🔧', 'Diagnostic', '#/cap/diag', C.diagSub || 'pannes fictives') : null,
        CAP.cat.some(mine) ? tile('📦', 'Catalogue', '#/cap/cat', 'matériel') : null,
        tile('🔁', 'Révisions', '#/cap/rev'),
        tile('🃏', 'Flashcards', '#/cap/cards'),
        tile('📝', 'Examens blancs', '#/cap/exams'),
        tile('📖', 'Glossaire', '#/cap/glo'),
        tile('🔎', 'Recherche', '#/cap/search'),
        tile('❗', 'Mes erreurs', '#/cap/err'),
        tile('📚', 'Documentation', '#/cap/docs'),
        hasComp ? tile('🧭', 'Couverture', '#/cap/couverture', 'référentiel ↔ contenus') : null,
        tile('🎓', 'Autres formations', '#/cap/formations'),
        tile('💾', 'Sauvegarde', '#/cap/save')),
      h('p', { class: 'muted small', style: 'text-align:center' }, C.note || 'Outil d’apprentissage théorique et de simulation. Ne délivre ni diplôme ni habilitation. Toute manipulation réelle demande une formation pratique encadrée.'))];
  }

  function parcours() {
    return [top('Parcours · ' + course().title, '#/cap'), wrap(cmods().map(m => {
      const s = modStats(m);
      return h('a', { class: 'card modcard', href: '#/cap/m/' + m.id, 'data-mod': m.id },
        h('div', { class: 'mod-head' }, h('span', { class: 'num' }, m.num), h('h3', null, m.title), h('span', { class: 'muted small' }, `${s.done}/${s.n}`)),
        h('div', { class: 'muted small', style: 'padding:0 16px' }, m.desc || ''),
        h('div', { style: 'padding:0 16px 14px' }, bar(s.pct)));
    }))];
  }

  function modPage(mid) {
    const m = findMod(mid); if (!m) return dash();
    setCourse(courseOf(m));
    return [top(`Module ${m.num}`, '#/cap/parcours'), wrap(
      h('div', { class: 'card' }, h('h2', null, m.title), h('p', { class: 'muted' }, m.desc || ''), m.ep ? h('div', { class: 'small' }, 'Prépare surtout : ' + m.ep) : null),
      h('div', { class: 'card mod' }, m.lessons.map((l, i) => {
        const lv = level(m, l);
        return h('a', { class: 'les' + (lv >= 3 ? ' done' : ''), href: `#/cap/l/${m.id}/${i}`, 'data-lesson': `${m.id}/${i}` },
          h('span', { class: 'chk' }, lv >= 3 ? '✓' : String(i + 1)),
          h('span', { class: 't' }, l.title, h('br'), h('span', { class: 'muted small' }, `${l.dur || 15} min · `), lvChip(lv)));
      })),
      h('div', { class: 'row' },
        h('a', { class: 'btn', href: '#/cap/rev/mod/' + m.id }, '🔁 Réviser ce module'),
        h('a', { class: 'btn sec', href: '#/cap/cards/' + m.id }, '🃏 Flashcards')),
      (CAP.bank[m.id] || []).length ? h('a', { class: 'btn noir large', style: 'margin-top:10px', href: '#/cap/rev/banque/' + m.id, 'data-bank': m.id }, `📚 Banque de questions (${CAP.bank[m.id].length})`) : null)];
  }

  function sources(list) {
    return (list || []).map(id => { const s = CAP.src[id]; return s ? h('li', null, h('a', { href: s.url, target: '_blank', rel: 'noopener' }, s.title), h('span', { class: 'muted small' }, ` — ${s.author}${s.date ? ', ' + s.date : ''}`)) : h('li', null, id); });
  }

  function lessonPage(mid, idx) {
    const m = findMod(mid); idx = +idx; const l = m && m.lessons[idx];
    if (!l) return dash();
    setCourse(courseOf(m));
    const key = lkey(m, l); timedKey = key;
    const rec = P.lessons[key] = P.lessons[key] || { ex: [], g: false, done: false, first: Date.now() };
    rec.seen = (rec.seen || 0) + 1; save();
    const stageEl = h('div', { class: 'stage', id: 'stage' });
    const scfg = sceneOf(l);
    let scene = null; let watchers = [];
    const api = { changed: () => { const s = scene && scene.state(); watchers.forEach(w => w(s)); } };
    const mount = () => { if (!scfg) return; scene = mountScene(stageEl, scfg, api); api.changed(); };
    const banner = h('div', { class: 'done-banner', style: rec.done ? '' : 'display:none' }, '✅ Leçon comprise ! Elle reviendra en révision pour être maîtrisée.');
    const check = () => {
      const all = l.ex.every((_, j) => rec.ex[j]) && (!l.guided || rec.g);
      if (all && !rec.done) { rec.done = true; rec.doneAt = Date.now(); banner.style.display = ''; }
      save();
    };
    const exCards = l.ex.map((ex, i) => {
      const k = `cap/${m.id}/${l.id}/${i}`;
      const c = capExercise(ex, {
        idx: i, badge: rec.ex[i] ? 'déjà réussi ✓' : `${i + 1}/${l.ex.length}`, scene: () => scene && scene.state(),
        onResult: (ok, soft) => {
          if (tOf(ex) !== 'action') srs(k, ok, 'learn');
          if (!ok) return;
          rec.ex[i] = true; check();
        }
      });
      if (c._watch) watchers.push(c._watch);
      return c;
    });
    const guided = l.guided ? capExercise(Object.assign({ t: 'guided' }, l.guided), {
      idx: 'guided', badge: rec.g ? 'déjà réussi ✓' : 'pas à pas',
      onResult: ok => { srs(`cap/${m.id}/${l.id}/g`, ok, 'learn'); if (ok) { rec.g = true; check(); } }
    }) : null;
    // Explication progressive : une étape à la fois
    const steps = l.steps || [];
    const stepBox = h('div', { class: 'steps' });
    let shown = 0;
    const moreBtn = h('button', { type: 'button', class: 'btn sec', 'data-more': '1' }, 'Étape suivante ›');
    const showMore = () => { if (shown < steps.length) stepBox.append(h('div', { class: 'stepx' }, h('span', { class: 'sn' }, String(shown + 1)), h('p', { html: steps[shown] }))); shown++; if (shown >= steps.length) moreBtn.style.display = 'none'; };
    moreBtn.addEventListener('click', showMore);
    showMore();
    const allBtn = h('button', { type: 'button', class: 'btn sec', onclick: () => { while (shown < steps.length) showMore(); } }, 'Tout afficher');
    const sec = (t, ...k) => h('section', { class: 'lsec' }, h('h3', null, t), ...k);
    const reuse = l.reuse ? oldLesson(l.reuse) : null;
    const prereq = (l.prereq || []).map(p => { const [a, b] = p.split('/'); const pm = findMod(a); const pl = pm && pm.lessons.find(z => z.id === b); return pl ? h('a', { class: 'cchip', href: `#/cap/l/${a}/${pm.lessons.indexOf(pl)}` }, pl.title) : null; });
    const prev = idx > 0 ? `#/cap/l/${m.id}/${idx - 1}` : null;
    const cm = cmods(), mi = cm.indexOf(m), nm = cm[mi + 1];
    const next = idx < m.lessons.length - 1 ? `#/cap/l/${m.id}/${idx + 1}` : nm ? `#/cap/l/${nm.id}/0` : '#/cap';
    const page = wrap(
      h('div', { class: 'muted small', style: 'margin:4px 0 6px' }, `Module ${m.num} · ${m.title} · leçon ${idx + 1}/${m.lessons.length} · ${l.dur || 15} min`),
      h('div', { class: 'lhead' }, lvChip(level(m, l)), compChips(l.comp)),
      h('div', { class: 'card obj' }, h('b', null, '🎯 Objectif : '), l.obj,
        prereq.length ? h('div', { class: 'small', style: 'margin-top:6px' }, 'Prérequis : ', ...prereq) : null,
        reuse ? h('div', { class: 'small', style: 'margin-top:6px' }, '♻️ Déjà abordé dans ', h('a', { href: reuse.cap ? `#/cap/l/${reuse.m.id}/${reuse.i}` : `#/l/${reuse.m.id}/${reuse.i}` }, `${reuse.cap ? CAP.courses[courseOf(reuse.m)].title : reuse.m.track === 'plomb' ? 'Plomberie' : 'Électricité'} ${reuse.m.num} · ${reuse.l.title}`)) : null),
      l.intro ? sec('1. Découverte', h('p', { class: 'intro', html: l.intro })) : null,
      scfg ? sec('2. Observe et manipule', stageBar(stageEl, mount), stageEl) : null,
      steps.length ? sec('3. Explication pas à pas', stepBox, h('div', { class: 'row' }, moreBtn, allBtn)) : null,
      l.exemple ? sec('4. Exemple concret', h('p', { html: l.exemple })) : null,
      l.pro ? sec('5. Sur le terrain', h('p', { html: l.pro })) : null,
      l.erreurs && l.erreurs.length ? sec('⚠️ Erreurs fréquentes', h('ul', { class: 'errs' }, l.erreurs.map(e => h('li', { html: e })))) : null,
      l.prat ? h('div', { class: 'card prat' }, '🧑‍🏫 ', h('b', null, 'Pratique réelle encadrée : '), l.prat) : null,
      guided ? sec('6. Exercice guidé', guided) : null,
      sec(guided ? '7. À toi de jouer' : '6. À toi de jouer', ...exCards),
      banner,
      sec('📌 Fiche mémo', h('div', { class: 'retenir' }, l.retenir || ''), l.memo ? h('ul', { class: 'memo' }, l.memo.map(x => h('li', { html: x }))) : null,
        l.cards && l.cards.length ? h('a', { class: 'btn sec', href: `#/cap/cards/${m.id}/${l.id}` }, `🃏 ${l.cards.length} flashcards`) : null),
      l.maitrise ? sec('✅ Critères de maîtrise', h('ul', null, l.maitrise.map(x => h('li', null, x)))) : null,
      l.src && l.src.length ? sec('📚 Sources', h('ul', { class: 'src' }, sources(l.src))) : null);
    const nav = h('nav', { class: 'nav' },
      h('button', { class: 'btn sec', disabled: !prev, onclick: () => prev && go(prev) }, '‹ Précédent'),
      h('button', { class: 'btn', 'data-next': '1', onclick: () => go(next) }, 'Suivant ›'));
    setTimeout(mount, 0);
    return [top(l.title, '#/cap/m/' + m.id), page, nav];
  }

  /* Série de questions (révisions, examens blancs). */
  function quiz(title, back, items, onEnd, opts) {
    opts = opts || {};
    const page = wrap(); const results = []; let i = 0;
    const dots = h('div', { class: 'progress-dots' }, items.map(() => h('i')));
    function show() {
      page.innerHTML = '';
      [...dots.children].forEach((d, k) => d.className = k < i ? (results[k] ? 'ok' : 'ko') : k === i ? 'cur' : '');
      page.append(dots);
      if (i >= items.length) { page.append(onEnd(results)); return; }
      const it = items[i];
      const nextBtn = h('button', { class: 'btn large', style: 'display:none', 'data-quiz-next': '1', onclick: () => { i++; show(); window.scrollTo(0, 0); } }, i < items.length - 1 ? 'Question suivante ›' : 'Voir le résultat');
      if (it.card) {
        page.append(h('div', { class: 'muted small' }, `Carte ${i + 1}/${items.length}`), flashcard(it, ok => { results[i] = ok; if (it.key) srs(it.key, ok); nextBtn.style.display = ''; nextBtn.click(); }));
        return;
      }
      page.append(h('div', { class: 'muted small' }, `Question ${i + 1}/${items.length}${it.tag ? ' · ' + it.tag : ''}`),
        capExercise(it.ex, { once: !opts.soft, idx: i, onResult: ok => { results[i] = ok; if (it.key) srs(it.key, ok); nextBtn.style.display = ''; } }), nextBtn);
    }
    show();
    return [top(title, back), page];
  }
  function flashcard(it, done) {
    const c = h('div', { class: 'card flash', 'data-flash': '1' },
      h('div', { class: 'fq', html: it.card[0] }),
      h('div', { class: 'fa', style: 'display:none', html: it.card[1] }));
    const flip = h('button', { class: 'btn large', 'data-flip': '1' }, 'Retourner la carte');
    const yes = h('button', { class: 'btn', 'data-know': '1', style: 'display:none' }, 'Je savais ✓');
    const no = h('button', { class: 'btn sec', 'data-know': '0', style: 'display:none' }, 'À revoir');
    flip.addEventListener('click', () => { c.querySelector('.fa').style.display = ''; flip.style.display = 'none'; yes.style.display = no.style.display = ''; });
    yes.addEventListener('click', () => done(true)); no.addEventListener('click', () => done(false));
    return h('div', null, c, flip, h('div', { class: 'row' }, yes, no));
  }
  const itemOf = key => { const b = byKey(key); return b ? (b.card ? { key, card: b.card } : { key, ex: b.ex.t === 'guided' || b.ex.steps ? Object.assign({ t: 'guided' }, b.ex) : b.ex, tag: b.m ? 'Module ' + b.m.num : '' }) : null; };
  const endCard = (res, back, msg) => h('div', { class: 'card', style: 'text-align:center' },
    h('div', { class: 'score', 'data-score': res.filter(Boolean).length }, `${res.filter(Boolean).length}/${res.length}`),
    h('p', { class: 'muted' }, msg || 'Les questions réussies reviendront plus tard ; les ratées reviennent vite.'),
    h('a', { class: 'btn', href: back }, 'Terminer'));

  function revPage(mode, arg) {
    if (!mode) {
      const due = dueKeys().length, errs = Object.keys(P.srs).filter(k => P.srs[k].ko && P.srs[k].box < 2 && keyHere(k)).length;
      return [top('Révisions', '#/cap'), wrap(
        h('a', { class: 'card tile big', href: '#/cap/rev/jour' }, h('b', null, `🔁 Révision du jour (${due})`), h('span', { class: 'muted small' }, 'Les questions arrivées à échéance : 1, 3, 7, 14, 30 jours selon tes résultats.')),
        h('a', { class: 'card tile big', href: '#/cap/rev/erreurs' }, h('b', null, `❗ Mes points faibles (${errs})`), h('span', { class: 'muted small' }, 'Uniquement ce que tu as raté récemment.')),
        h('a', { class: 'card tile big', href: '#/cap/rev/hebdo' }, h('b', null, '📅 Révision de la semaine'), h('span', { class: 'muted small' }, '20 questions mélangées sur tout ce que tu as étudié.')),
        h('a', { class: 'card tile big', href: '#/cap/cards' }, h('b', null, '🃏 Flashcards'), h('span', { class: 'muted small' }, 'Questions-réponses rapides des leçons étudiées.')))];
    }
    let keys = [];
    if (mode === 'jour') keys = dueKeys().sort((a, b) => P.srs[a].box - P.srs[b].box).slice(0, 20);
    if (mode === 'erreurs') keys = shuffle(Object.keys(P.srs).filter(k => P.srs[k].ko && P.srs[k].box < 2 && keyHere(k))).slice(0, 15);
    if (mode === 'hebdo') keys = shuffle(Object.keys(P.srs).filter(k => keyHere(k))).slice(0, 20);
    if (mode === 'mod') { const m = findMod(arg); if (m) keys = shuffle(m.lessons.flatMap(l => itemKeys(m, l).filter(k => !k.startsWith('card'))).concat((CAP.bank[m.id] || []).map((_, i) => `bank/${m.id}/${i}`))).slice(0, 12); }
    if (mode === 'banque') { keys = shuffle((CAP.bank[arg] || []).map((_, i) => `bank/${arg}/${i}`)).slice(0, 15); }
    const items = keys.map(itemOf).filter(Boolean);
    if (!items.length) return [top('Révisions', '#/cap/rev'), wrap(h('div', { class: 'card' }, h('h2', null, '🎉 Rien à réviser ici pour l’instant'), h('p', { class: 'muted' }, 'Étudie de nouvelles leçons : leurs questions reviendront ici au bon moment.'), h('a', { class: 'btn', href: '#/cap' }, 'Tableau de bord')))];
    return quiz('Révisions', '#/cap/rev', items, res => endCard(res, '#/cap/rev'));
  }

  function cardsPage(mid, lid) {
    let list = [];
    CAP.mods.forEach(m => { if (mid ? m.id !== mid : !mine(m)) return; m.lessons.forEach(l => { if (lid && l.id !== lid) return; if (!mid && level(m, l) === 0) return; (l.cards || []).forEach((c, i) => list.push({ key: `card/${m.id}/${l.id}/${i}`, card: c })); }); });
    if (!list.length) return [top('Flashcards', '#/cap'), wrap(h('div', { class: 'card' }, h('h2', null, 'Pas encore de cartes'), h('p', { class: 'muted' }, 'Les cartes des leçons que tu as ouvertes apparaîtront ici.')))];
    list = shuffle(list).slice(0, 20);
    return quiz('Flashcards', mid ? '#/cap/m/' + mid : '#/cap', list, res => endCard(res, mid ? '#/cap/m/' + mid : '#/cap', 'Les cartes « à revoir » reviendront dès demain.'));
  }

  function sessionPage(n) {
    n = +n; const due = dueKeys().length, nx = nextLesson(); const plan = [];
    if (n <= 5) { plan.push(due ? ['🔁 Révision du jour (5 questions max)', '#/cap/rev/jour'] : ['🃏 10 flashcards', '#/cap/cards']); }
    else if (n <= 15) { if (due) plan.push(['🔁 Révision du jour', '#/cap/rev/jour']); if (nx) plan.push(['📘 Leçon : ' + nx.l.title + ` (${nx.l.dur || 15} min)`, `#/cap/l/${nx.m.id}/${nx.i}`]); }
    else { if (due) plan.push(['🔁 Révision du jour', '#/cap/rev/jour']); if (nx) plan.push(['📘 Leçon : ' + nx.l.title, `#/cap/l/${nx.m.id}/${nx.i}`]); plan.push(['🧪 Laboratoire libre (5 min)', '#/cap/labs']); plan.push(['❗ Points faibles', '#/cap/rev/erreurs']); }
    if (!plan.length) plan.push(['📝 Examen blanc', '#/cap/exams']);
    return [top(`Séance de ${n} minutes`, '#/cap'), wrap(h('div', { class: 'card' }, h('h2', null, 'Ton programme'), h('ol', { class: 'plan' }, plan.map(([t, href]) => h('li', null, h('a', { href }, t))))))];
  }

  function compPage(c) {
    const R = compOf();
    if (c && R[c]) {
      const st = compStats(c), C = R[c];
      return [top(c + ' · ' + C.ep, '#/cap/comp'), wrap(
        h('div', { class: 'card' }, h('h2', null, `${c} — ${C.title}`), bar(st.pct), h('p', { class: 'muted small' }, `Épreuve : ${C.ep} · ${st.n} leçons liées`)),
        h('div', { class: 'card' }, h('h3', null, 'Critères officiels d’évaluation'), h('ul', null, C.criteres.map(x => h('li', null, x)))),
        C.pratique ? h('div', { class: 'card prat' }, '🧑‍🏫 ', h('b', null, 'À pratiquer en situation réelle encadrée : '), C.pratique) : null,
        h('div', { class: 'card mod' }, st.ls.map(({ m, l, i }) => h('a', { class: 'les', href: `#/cap/l/${m.id}/${i}` }, h('span', { class: 't' }, `${m.num} · ${l.title} `, lvChip(level(m, l)))))))];
    }
    return [top('Compétences', '#/cap'), wrap(
      h('p', { class: 'muted' }, (course().compIntro || 'Compétences du référentiel officiel.') + ' La barre suit ta progression dans les leçons liées.'),
      Object.keys(R).map(k => { const st = compStats(k); return h('a', { class: 'card tile big', href: '#/cap/comp/' + k, 'data-comp': k }, h('b', null, `${k} — ${R[k].title}`), h('span', { class: 'muted small' }, `${R[k].ep} · ${st.n} leçons · ${Math.round(st.pct * 100)} %`), bar(st.pct)); }))];
  }

  function examsPage() {
    return [top('Examens blancs', '#/cap'), wrap(
      h('p', { class: 'muted' }, 'Entraînement théorique et cas pratiques simulés. Ce ne sont pas des sujets officiels : les annales officielles sont référencées dans la documentation.'),
      CAP.exams.filter(mine).map(e => { const r = (P.exams[e.id] || []); const best = r.length ? Math.max(...r.map(x => x.s)) : null;
        return h('a', { class: 'card tile big', href: '#/cap/exam/' + e.id, 'data-exam': e.id }, h('b', null, e.title), h('span', { class: 'muted small' }, `${e.desc} · ${e.n || 20} questions${best !== null ? ` · meilleur : ${best}/${e.n || 20}` : ''}`)); }))];
  }
  function examRun(id) {
    const e = CAP.exams.find(x => x.id === id); if (!e) return examsPage();
    setCourse(e.course || 'elec');
    let items = [];
    const n = e.n || 20;
    (e.fixed || []).forEach((ex, i) => items.push({ key: `exam/${e.id}/${i}`, ex, mod: e.ep || 'cas', comp: ex.comp || [] }));
    (e.cases || []).forEach(cid => { const c = CAP.cases.find(x => x.id === cid); if (c) items.push({ key: `case/${c.id}`, ex: c, mod: 'Cas pratique', comp: c.comp || [] }); });
    const pool = [];
    cmods().forEach(m => { if (e.mods && !e.mods.includes(m.id)) return; m.lessons.forEach(l => { if (e.comp && !(l.comp || []).some(c => e.comp.includes(c))) return; l.ex.forEach((ex, i) => { const t = tOf(ex); if (t !== 'action' && t !== 'libre') pool.push({ key: `cap/${m.id}/${l.id}/${i}`, ex, mod: 'Module ' + m.num, comp: l.comp || [] }); }); }); });
    Object.keys(CAP.bank).forEach(mid => { if (!mine(findMod(mid)) || !findMod(mid) || (e.mods && !e.mods.includes(mid))) return; CAP.bank[mid].forEach((ex, i) => { if (e.comp && !(ex.comp || []).some(c => e.comp.includes(c))) return; pool.push({ key: `bank/${mid}/${i}`, ex, mod: 'Module ' + findMod(mid).num, comp: ex.comp || [] }); }); });
    items = items.concat(shuffle(pool).slice(0, Math.max(0, n - items.length))).slice(0, n);
    items = items.map(x => Object.assign(x, { tag: x.mod }));
    return quiz(e.title, '#/cap/exams', items, res => {
      const s = res.filter(Boolean).length;
      P.exams[e.id] = (P.exams[e.id] || []).concat([{ d: Date.now(), s, n: items.length }]); save();
      const byMod = {}, byComp = {};
      items.forEach((it, k) => { const a = byMod[it.mod] = byMod[it.mod] || [0, 0]; a[1]++; if (res[k]) a[0]++; (it.comp || []).forEach(c => { const b = byComp[c] = byComp[c] || [0, 0]; b[1]++; if (res[k]) b[0]++; }); });
      const weak = Object.keys(byMod).filter(k => byMod[k][0] / byMod[k][1] < 0.7);
      return h('div', null,
        h('div', { class: 'card', style: 'text-align:center' }, h('div', { class: 'score', 'data-score': s }, `${s}/${items.length}`),
          h('h2', null, s / items.length >= 0.8 ? '🏅 Très bon niveau' : s / items.length >= 0.5 ? 'C’est en bonne voie' : 'À retravailler'),
          h('p', { class: 'muted' }, 'Toutes les questions ratées sont ajoutées à tes révisions.')),
        h('div', { class: 'card' }, h('h3', null, 'Analyse par partie'), h('ul', null, Object.keys(byMod).map(k => h('li', null, `${k} : ${byMod[k][0]}/${byMod[k][1]}`)))),
        Object.keys(byComp).length ? h('div', { class: 'card' }, h('h3', null, 'Par compétence'), h('ul', null, Object.keys(byComp).sort().map(k => h('li', null, `${k} : ${byComp[k][0]}/${byComp[k][1]}`)))) : null,
        weak.length ? h('div', { class: 'card prat' }, h('b', null, 'Lacunes à travailler : '), weak.join(', ')) : null,
        h('div', { class: 'row' }, h('a', { class: 'btn', href: '#/cap/rev/erreurs' }, 'Réviser mes erreurs'), h('a', { class: 'btn sec', href: '#/cap/exams' }, 'Examens')));
    });
  }

  function errPage() {
    const list = P.errors.filter(e => keyHere(e.key)).slice(0, 80);
    const counts = {}; P.errors.forEach(e => counts[e.key] = (counts[e.key] || 0) + 1);
    const top5 = Object.keys(counts).filter(k => keyHere(k)).sort((a, b) => counts[b] - counts[a]).slice(0, 8);
    return [top('Mes erreurs', '#/cap'), wrap(
      top5.length ? h('div', { class: 'card' }, h('h3', null, 'Erreurs les plus fréquentes'), h('ol', null, top5.map(k => { const b = byKey(k); const q = b.card ? b.card[0] : (realEx(b.ex) || {}).q || b.ex.q || k; return h('li', null, `${q} (${counts[k]}×) `, b.m ? h('a', { href: `#/cap/l/${b.m.id}/${b.m.lessons.indexOf(b.l)}` }, '→ leçon') : null); }))) : null,
      h('div', { class: 'card' }, h('h3', null, 'Historique'), list.length ? h('ul', { class: 'hist' }, list.map(e => h('li', null, h('span', { class: 'muted small' }, new Date(e.d).toLocaleDateString('fr-FR') + ' · '), e.q))) : h('p', { class: 'muted' }, 'Aucune erreur enregistrée pour l’instant.')),
      h('a', { class: 'btn', href: '#/cap/rev/erreurs' }, 'Retravailler mes points faibles'))];
  }

  function gloPage(term) {
    const list = CAP.glo.filter(mine).sort((a, b) => a[0].localeCompare(b[0], 'fr'));
    const inp = h('input', { type: 'search', class: 'search', placeholder: `Filtrer ${list.length} termes…`, 'aria-label': 'Filtrer le glossaire', value: term ? decodeURIComponent(term) : '' });
    const box = h('dl', { class: 'glo' });
    const draw = () => { const q = norm(inp.value); box.innerHTML = ''; list.filter(g => !q || norm(g[0] + ' ' + g[1]).includes(q)).forEach(g => box.append(h('dt', null, g[0]), h('dd', { html: g[1] }))); };
    inp.addEventListener('input', draw); draw();
    return [top('Glossaire', '#/cap'), wrap(inp, box)];
  }
  const norm = s => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/<[^>]+>/g, ' ');
  CAP.norm = norm;
  function searchPage() {
    const inp = h('input', { type: 'search', class: 'search', placeholder: 'Rechercher : différentiel, triphasé, IP44…', 'aria-label': 'Recherche' });
    const out = h('div');
    const draw = () => {
      const q = norm(inp.value).trim(); out.innerHTML = '';
      if (q.length < 2) return;
      const res = [];
      CAP.mods.forEach(m => m.lessons.forEach((l, i) => { const t = norm([l.title, l.obj, l.intro, (l.steps || []).join(' '), (l.memo || []).join(' '), l.retenir].join(' ')); if (t.includes(q)) res.push([norm(l.title).includes(q) ? 0 : 1, (CAP.courses[courseOf(m)] || {}).icon || '📘', `${m.num} · ${l.title}`, `#/cap/l/${m.id}/${i}`]); }));
      (CC.modules || []).forEach(m => m.lessons.forEach((l, i) => { if (norm(l.title + ' ' + l.text.join(' ')).includes(q)) res.push([2, m.track === 'plomb' ? '💧' : '⚡', `${m.num} · ${l.title}`, `#/l/${m.id}/${i}`]); }));
      CAP.glo.forEach(g => { if (norm(g[0] + ' ' + g[1]).includes(q)) res.push([norm(g[0]).includes(q) ? 0 : 3, '📖', g[0], '#/cap/glo/' + encodeURIComponent(g[0])]); });
      CAP.cat.forEach(c => { if (norm(c.name + ' ' + c.fn + ' ' + (c.tags || '')).includes(q)) res.push([1, '📦', c.name, '#/cap/cat/' + c.id]); });
      Object.keys(CAP.sims).forEach(id => { const s = CAP.sims[id]; if (norm(s.title + ' ' + (s.desc || '')).includes(q)) res.push([1, '🧪', s.title, '#/cap/sim/' + id]); });
      res.sort((a, b) => a[0] - b[0]);
      out.append(h('p', { class: 'muted small' }, `${res.length} résultat${res.length > 1 ? 's' : ''}`), h('div', { class: 'card mod' }, res.slice(0, 60).map(r => h('a', { class: 'les', href: r[3] }, h('span', { class: 'chk' }, r[1]), h('span', { class: 't' }, r[2])))));
    };
    inp.addEventListener('input', draw);
    setTimeout(() => inp.focus(), 50);
    return [top('Recherche', '#/cap'), wrap(inp, out)];
  }

  function docsPage() {
    const groups = {};
    Object.keys(CAP.src).filter(id => mine(CAP.src[id])).forEach(id => { const s = CAP.src[id]; (groups[s.cat || 'Autres'] = groups[s.cat || 'Autres'] || []).push(s); });
    return [top('Documentation', '#/cap'), wrap(
      h('p', { class: 'muted' }, 'Base documentaire : chaque leçon renvoie à ses sources. « Permanent » = connaissance scientifique stable ; « Réglementaire » = peut évoluer, à revérifier.'),
      Object.keys(groups).map(g => h('div', { class: 'card' }, h('h3', null, g), h('ul', { class: 'src' }, groups[g].map(s => h('li', null,
        h('a', { href: s.url, target: '_blank', rel: 'noopener' }, s.title),
        h('div', { class: 'muted small' }, [s.author, s.date, s.level, s.kind === 'reg' ? '⚖️ Réglementaire' : '🔬 Permanent', s.verif ? 'vérifié le ' + s.verif : null, s.note].filter(Boolean).join(' · '))))))))];
  }

  function coveragePage() {
    const R = compOf(), all = allLessons();
    const rows = Object.keys(R).map(c => {
      const ls = all.filter(x => (x.l.comp || []).includes(c));
      const anim = ls.filter(x => sceneOf(x.l)).length, ex = ls.reduce((n, x) => n + x.l.ex.length + (x.l.guided ? 1 : 0), 0);
      return h('tr', null, h('td', null, h('a', { href: '#/cap/comp/' + c }, c)), h('td', null, String(ls.length)), h('td', null, String(anim)), h('td', null, String(ex)), h('td', null, R[c].ep));
    });
    const kn = (course().knowledge || []).map(k => {
      const ls = all.filter(x => (x.l.know || []).includes(k.id));
      return h('tr', null, h('td', null, k.title), h('td', { class: ls.length ? '' : 'ko' }, String(ls.length)), h('td', { class: 'small' }, ls.slice(0, 4).map(x => x.m.num + ' ' + x.l.title).join(' · ') + (ls.length > 4 ? '…' : '')));
    });
    const nEx = all.reduce((n, x) => n + x.l.ex.length + (x.l.guided ? 1 : 0), 0);
    return [top('Couverture du référentiel', '#/cap'), wrap(
      h('div', { class: 'stats' }, h('div', null, h('b', null, String(all.length)), h('span', null, 'leçons')), h('div', null, h('b', null, String(all.filter(x => sceneOf(x.l)).length)), h('span', null, 'animations')), h('div', null, h('b', null, String(nEx)), h('span', null, 'exercices'))),
      h('div', { class: 'card' }, h('h3', null, 'Compétences'), h('table', { class: 'tbl' }, h('tr', null, ['Comp.', 'Leçons', 'Anim.', 'Exos', 'Épreuve'].map(t => h('th', null, t))), rows)),
      kn.length ? h('div', { class: 'card' }, h('h3', null, 'Connaissances associées'), h('table', { class: 'tbl' }, h('tr', null, ['Connaissance', 'Leçons', 'Exemples'].map(t => h('th', null, t))), kn)) : null)];
  }

  function savePage() {
    const out = h('textarea', { rows: 5, 'aria-label': 'Données de sauvegarde', readonly: true });
    const data = () => JSON.stringify({ app: 'courant-clair', v: 1, date: new Date().toISOString(), base: localStorage.getItem('courant-clair-v1'), cap: localStorage.getItem(KEY) });
    const msg = h('p', { class: 'muted small', 'aria-live': 'polite' });
    const dl = () => {
      const blob = new Blob([data()], { type: 'application/json' });
      const a = h('a', { href: URL.createObjectURL(blob), download: `courant-clair-sauvegarde-${today()}.json` }); document.body.append(a); a.click(); a.remove();
      msg.textContent = 'Fichier créé. Garde-le dans Fichiers ou iCloud Drive.';
    };
    const restore = txt => {
      try {
        const o = JSON.parse(txt); if (o.app !== 'courant-clair') throw new Error('format');
        if (o.base) localStorage.setItem('courant-clair-v1', o.base);
        if (o.cap) localStorage.setItem(KEY, o.cap);
        load(); msg.textContent = '✅ Progression restaurée. L’application va se recharger.'; setTimeout(() => location.reload(), 800);
      } catch (e) { msg.textContent = '❌ Ce fichier n’est pas une sauvegarde Courant Clair valide.'; }
    };
    const file = h('input', { type: 'file', accept: 'application/json,.json', 'aria-label': 'Choisir un fichier de sauvegarde' });
    file.addEventListener('change', () => { const f = file.files[0]; if (!f) return; const r = new FileReader(); r.onload = () => restore(r.result); r.readAsText(f); });
    const paste = h('textarea', { rows: 3, placeholder: 'Ou colle ici le texte d’une sauvegarde', 'aria-label': 'Coller une sauvegarde' });
    return [top('Sauvegarde', '#/cap'), wrap(
      h('div', { class: 'card' }, h('h3', null, 'Sauvegarder ma progression'), h('p', { class: 'muted small' }, 'Tout est enregistré sur cet appareil. Une sauvegarde te protège si tu changes de téléphone ou effaces les données.'),
        h('div', { class: 'row' }, h('button', { class: 'btn', onclick: dl }, '💾 Télécharger'), h('button', { class: 'btn sec', onclick: () => { out.value = data(); out.select(); try { navigator.clipboard.writeText(out.value); msg.textContent = 'Copié.'; } catch (e) { msg.textContent = 'Sélectionne et copie le texte.'; } } }, '📋 Copier le texte')), out),
      h('div', { class: 'card' }, h('h3', null, 'Restaurer'), file, paste, h('button', { class: 'btn sec', style: 'margin-top:8px', onclick: () => restore(paste.value) }, 'Restaurer depuis le texte')),
      msg)];
  }

  /* Laboratoires et simulateurs indépendants. */
  function labsPage() {
    return [top('Laboratoires', '#/cap'), wrap(
      h('p', { class: 'muted' }, 'Manipule librement, sans exercice imposé. Tout est simulé : aucun geste à reproduire sur une vraie installation.'),
      CAP.labs.filter(mine).map(lb => h('a', { class: 'card tile big', href: '#/cap/lab/' + lb.id, 'data-lab': lb.id }, h('b', null, lb.icon + ' ' + lb.title), h('span', { class: 'muted small' }, lb.desc + ` · ${lb.sims.length} simulateurs`))))];
  }
  function labPage(id) {
    const lb = CAP.labs.find(x => x.id === id); if (!lb) return labsPage();
    return [top(lb.title, '#/cap/labs'), wrap(h('p', { class: 'muted' }, lb.desc),
      (lb.links || []).map(([t, href]) => h('a', { class: 'btn sec', href, style: 'margin:6px 0' }, t)),
      h('div', { class: 'card mod' }, lb.sims.map(sid => { const s = CAP.sims[sid]; return s ? h('a', { class: 'les', href: '#/cap/sim/' + sid, 'data-sim': sid }, h('span', { class: 'chk' }, '🧪'), h('span', { class: 't' }, s.title, h('br'), h('span', { class: 'muted small' }, s.desc || ''))) : null; })))];
  }
  function simPage(id) {
    const s = CAP.sims[id]; if (!s) return labsPage();
    const stageEl = h('div', { class: 'stage', id: 'stage' });
    const resolve = sc => { if (sc.reuse && sc.reuse.startsWith('cap:')) { const [mid, lid] = sc.reuse.slice(4).split('/'); const m = findMod(mid); const l = m && m.lessons.find(x => x.id === lid); return l ? sceneOf(l) : null; } return sceneOf({ scene: sc }); };
    const scfg = resolve(s.scene);
    const mount = () => { if (scfg) mountScene(stageEl, scfg, null); else stageEl.textContent = 'Simulation indisponible.'; };
    setTimeout(mount, 0);
    const lab = CAP.labs.find(lb => lb.sims.includes(id));
    return [top(s.title, lab ? '#/cap/lab/' + lab.id : '#/cap/labs'), wrap(
      s.desc ? h('p', { class: 'muted' }, s.desc) : null,
      stageBar(stageEl, mount), stageEl,
      s.help ? h('div', { class: 'card' }, h('h3', null, 'À observer'), h('ul', null, s.help.map(x => h('li', { html: x })))) : null,
      s.model ? h('div', { class: 'card prat small' }, h('b', null, 'Modèle simplifié : '), s.model) : null)];
  }

  function catPage(id) {
    if (id) {
      const c = CAP.cat.find(x => x.id === id); if (!c) return catPage();
      const quizEx = { t: 'qcm', q: 'Reconnais ce matériel : quel est son nom ?', svg: c.svg, vb: c.vb || '0 0 200 120', choices: shuffle([c.name].concat(shuffle(CAP.cat.filter(x => x.id !== c.id && x.family === c.family).concat(CAP.cat.filter(x => x.id !== c.id && x.course === c.course))).map(x => x.name).filter((v, i, a) => a.indexOf(v) === i && v !== c.name).slice(0, 3))), why: c.fn };
      quizEx.answer = quizEx.choices.indexOf(c.name);
      return [top(c.name, '#/cap/cat'), wrap(
        h('div', { class: 'card catfig', html: `<svg viewBox="${c.vb || '0 0 200 120'}" role="img" aria-label="${c.name}">${c.svg}</svg>` }),
        c.sym ? h('div', { class: 'card' }, h('h3', null, 'Symbole'), h('div', { class: 'symfig', html: `<svg viewBox="0 0 120 60" role="img" aria-label="Symbole">${c.sym}</svg>` })) : null,
        h('div', { class: 'card' }, h('h3', null, 'Fonction'), h('p', { html: c.fn }), h('h3', null, 'Principe'), h('p', { html: c.how }),
          c.diff ? h('div', null, h('h3', null, 'À ne pas confondre'), h('p', { html: c.diff })) : null,
          c.specs ? h('div', null, h('h3', null, 'Sur la fiche technique'), h('ul', null, c.specs.map(x => h('li', { html: x })))) : null,
          c.lesson ? h('a', { class: 'btn sec', href: c.lesson }, '📘 Voir la leçon') : null),
        h('h3', null, 'Exercice de reconnaissance'), CC.exercise(quizEx, { idx: 0 }))];
    }
    const fams = {}; CAP.cat.filter(mine).forEach(c => (fams[c.family] = fams[c.family] || []).push(c));
    return [top('Catalogue du matériel', '#/cap'), wrap(
      h('a', { class: 'btn sec', href: '#/cap/catquiz' }, '🎯 Quiz de reconnaissance (10 pièces)'),
      Object.keys(fams).map(f => h('div', null, h('h3', { class: 'famh' }, f), h('div', { class: 'catgrid' }, fams[f].map(c => h('a', { class: 'catitem', href: '#/cap/cat/' + c.id, 'data-cat': c.id, html: `<svg viewBox="${c.vb || '0 0 200 120'}" aria-hidden="true">${c.svg}</svg><span>${c.name}</span>` }))))))];
  }
  function catQuiz() {
    const items = shuffle(CAP.cat.filter(mine)).slice(0, 10).map(c => {
      const ch = shuffle([c.name].concat(shuffle(CAP.cat.filter(x => mine(x) && x.name !== c.name)).map(x => x.name).slice(0, 3)));
      return { ex: { t: 'qcm', q: 'Quel est ce matériel ?', svg: c.svg, vb: c.vb || '0 0 200 120', choices: ch, answer: ch.indexOf(c.name), why: c.name + ' : ' + c.fn.replace(/<[^>]+>/g, '') } };
    });
    return quiz('Reconnaissance du matériel', '#/cap/cat', items, res => endCard(res, '#/cap/cat', 'Refais le quiz : les pièces changent à chaque fois.'));
  }

  /* Maison virtuelle et diagnostic : scènes dédiées (voir scenes-cap). */
  function housePage() { const st = h('div', { class: 'stage', id: 'stage' }); setTimeout(() => mountScene(st, { type: course().house || 'house' }, null), 0); return [top('Maison virtuelle', '#/cap'), wrap(h('p', { class: 'muted' }, 'Touche une pièce, puis un équipement : ' + (cur === 'elec' ? 'son rôle, son circuit au tableau, la règle à connaître.' : 'son rôle, ses diamètres, la règle à connaître.')), st)]; }
  function diagPage(cid) {
    if (cid) { const c = CAP.cases.find(x => x.id === cid); if (!c) return diagPage(); const holder = capExercise(c, { idx: 0, onResult: ok => srs('case/' + c.id, ok) }); return [top('Diagnostic', '#/cap/diag'), wrap(holder)]; }
    const diag = CAP.cases.filter(c => c.t === 'case' && mine(c));
    return [top('Diagnostic de pannes', '#/cap'), wrap(h('p', { class: 'muted' }, 'Pannes fictives : lis le contexte, examine les indices, choisis tes hypothèses, puis la cause. La correction explique tout le raisonnement.'),
      h('div', { class: 'card mod' }, diag.map(c => h('a', { class: 'les', href: '#/cap/diag/' + c.id, 'data-case': c.id }, h('span', { class: 'chk' }, P.srs['case/' + c.id] && P.srs['case/' + c.id].ok ? '✓' : '🔧'), h('span', { class: 't' }, c.title, h('br'), h('span', { class: 'muted small' }, c.level || ''))))))];
  }

  /* Carte d'accès depuis l'accueil de l'application. */
  function statsOf(c) { const save0 = cur; cur = c; const g = globalStats(); const n = cmods().length; cur = save0; return Object.assign(g, { mods: n }); }
  CC.capCard = function () {
    return h('div', null, Object.keys(CAP.courses).map(c => {
      const C = CAP.courses[c], g = statsOf(c);
      return h('div', { class: 'card' },
        h('a', { class: 'track cap', href: '#/cap/c/' + c, 'data-track': 'cap-' + c, style: 'text-decoration:none;color:inherit' },
          h('span', { class: 'ico' }, C.icon),
          h('span', { style: 'flex:1' }, h('h2', null, C.title), h('div', { class: 'muted' }, `${g.mods} modules · ${g.done}/${g.n} leçons`))),
        bar(g.pct));
    }));
  };
  function formationsPage() {
    return [top('Formations', '#/'), wrap(Object.keys(CAP.courses).map(c => { const C = CAP.courses[c], g = statsOf(c); return h('a', { class: 'card tile big', href: '#/cap/c/' + c, 'data-course': c }, h('b', null, C.icon + ' ' + C.title), h('span', { class: 'muted small' }, (C.sub || '') + ` · ${g.mods} modules · ${g.done}/${g.n} leçons`), bar(g.pct)); }))];
  }

  CC.capRender = function (parts) {
    timedKey = null;
    const [a, b, c] = parts;
    switch (a) {
      case 'c': setCourse(b); return dash();
      case 'formations': return formationsPage();
      case 'parcours': return parcours();
      case 'm': return modPage(b);
      case 'l': return lessonPage(b, c);
      case 'rev': return revPage(b, c);
      case 'cards': return cardsPage(b, c);
      case 'session': return sessionPage(b);
      case 'comp': return compPage(b);
      case 'exams': return examsPage();
      case 'exam': return examRun(b);
      case 'err': return errPage();
      case 'glo': return gloPage(b);
      case 'search': return searchPage();
      case 'docs': return docsPage();
      case 'couverture': return coveragePage();
      case 'save': return savePage();
      case 'labs': return labsPage();
      case 'lab': return labPage(b);
      case 'sim': return simPage(b);
      case 'cat': return catPage(b);
      case 'catquiz': return catQuiz();
      case 'maison': return housePage();
      case 'diag': return diagPage(b);
      default: return dash();
    }
  };
  CAP._itemKeys = itemKeys; CAP._findMod = findMod; CAP._sceneOf = sceneOf;
})();
