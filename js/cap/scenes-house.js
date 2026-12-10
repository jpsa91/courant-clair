/* Formation CAP — Maison électrique virtuelle : pièces, équipements, circuits du tableau, règles. */
(function () {
  'use strict';
  const { el } = CC;
  const R = {
    salon: { n: 'Séjour', x: 10, y: 10, w: 150, h: 100 }, cuisine: { n: 'Cuisine', x: 160, y: 10, w: 110, h: 100 },
    sdb: { n: 'Salle de bains', x: 270, y: 10, w: 80, h: 100 }, chambre: { n: 'Chambre', x: 10, y: 110, w: 120, h: 90 },
    entree: { n: 'Entrée / GTL', x: 130, y: 110, w: 80, h: 90 }, garage: { n: 'Garage', x: 210, y: 110, w: 140, h: 90 },
    ext: { n: 'Extérieur', x: 10, y: 200, w: 340, h: 34 }
  };
  const E = [
    { id: 'pc-salon', room: 'salon', ic: '🔌', x: 30, y: 85, n: 'Prises du séjour', c: 'Circuit 3 — prises séjour, 2,5 mm², disjoncteur 20 A, ID 1', r: '5 prises minimum sous 20 m², +1 par tranche de 4 m² (Promotelec).' },
    { id: 'ecl-salon', room: 'salon', ic: '💡', x: 85, y: 50, n: 'Point lumineux du séjour', c: 'Circuit 1 — éclairage jour, 1,5 mm², disjoncteur 10 A ou 16 A, ID 1', r: 'Au moins un point d’éclairage commandé par pièce.' },
    { id: 'rj-salon', room: 'salon', ic: '🖧', x: 135, y: 85, n: 'Prise RJ45', c: 'Câble cat. 6 en étoile vers le coffret de communication', r: 'Courant faible : cheminement séparé des courants forts.' },
    { id: 'plaque', room: 'cuisine', ic: '🍳', x: 185, y: 85, n: 'Plaque de cuisson', c: 'Circuit 7 — 6 mm², disjoncteur 32 A, ID 2 type A', r: 'Circuit spécialisé ; différentiel de type A.' },
    { id: 'four', room: 'cuisine', ic: '♨️', x: 215, y: 50, n: 'Four', c: 'Circuit 8 — 2,5 mm², disjoncteur 20 A, ID 2', r: 'Circuit spécialisé.' },
    { id: 'pc-cuisine', room: 'cuisine', ic: '🔌', x: 250, y: 85, n: 'Prises du plan de travail', c: 'Circuit 9 — 2,5 mm², disjoncteur 20 A, ID 2', r: '6 prises dont 4 au-dessus du plan de travail (cuisine > 4 m²) ; rien au-dessus de l’évier ou des feux.' },
    { id: 'll', room: 'sdb', ic: '🧺', x: 300, y: 90, n: 'Lave-linge', c: 'Circuit 10 — 2,5 mm², disjoncteur 20 A, ID 2 type A', r: 'Circuit spécialisé, différentiel type A.' },
    { id: 'seche', room: 'sdb', ic: '🌡️', x: 332, y: 55, n: 'Sèche-serviettes', c: 'Circuit chauffage — section selon puissance, fil pilote', r: 'Emplacement selon les volumes, IP et classe adaptés.' },
    { id: 'vmc', room: 'sdb', ic: '🌀', x: 288, y: 55, n: 'Bouche VMC', c: 'Circuit VMC dédié', r: 'Extraction dans les pièces humides, fonctionnement permanent.' },
    { id: 'pc-ch', room: 'chambre', ic: '🔌', x: 30, y: 180, n: 'Prises de la chambre', c: 'Circuit 4 — 2,5 mm², 20 A, ID 1', r: '3 prises minimum.' },
    { id: 'rad', room: 'chambre', ic: '🔥', x: 75, y: 135, n: 'Radiateur', c: 'Circuit chauffage chambre + fil pilote', r: 'Ordres confort, éco, hors-gel, arrêt par fil pilote.' },
    { id: 'volet', room: 'chambre', ic: '🪟', x: 110, y: 180, n: 'Volet roulant', c: 'Circuit volets — 1,5 mm², 16 A', r: 'Moteur : neutre, montée, descente, terre.' },
    { id: 'tableau', room: 'entree', ic: '🗄️', x: 150, y: 150, n: 'Tableau de répartition', c: 'AGCP → ID 1 (type A) et ID 2 (type A) → un disjoncteur par circuit', r: 'Dans la GTL ; ETEL 600 × 250 mm ; ≤ 8 circuits par ID.' },
    { id: 'coffret', room: 'entree', ic: '📶', x: 190, y: 150, n: 'Coffret de communication', c: 'DTIO, panneau de brassage RJ45, répartiteur TV', r: 'Obligatoire, dans la GTL.' },
    { id: 'pc-garage', room: 'garage', ic: '🔌', x: 235, y: 180, n: 'Prises du garage', c: 'Circuit 11 — 2,5 mm², 20 A, ID 1', r: 'IP adapté au local.' },
    { id: 'porte', room: 'garage', ic: '🚪', x: 280, y: 135, n: 'Porte motorisée', c: 'Circuit dédié selon notice', r: 'Fins de course et sécurités selon le fabricant.' },
    { id: 'irve', room: 'garage', ic: '🔋', x: 325, y: 180, n: 'Borne de recharge', c: 'Circuit dédié selon puissance (partie 7-722)', r: 'Protection différentielle adaptée selon la norme et le fabricant.' },
    { id: 'hublot', room: 'ext', ic: '🔦', x: 110, y: 217, n: 'Hublot extérieur', c: 'Circuit éclairage extérieur + détecteur', r: 'IP adapté à l’exposition (ex. IP44 minimum en extérieur exposé).' },
    { id: 'pc-ext', room: 'ext', ic: '🔌', x: 200, y: 217, n: 'Prise extérieure', c: 'Circuit dédié ou circuit de prises, ID 30 mA', r: 'Prise étanche à clapet, IP adapté.' },
    { id: 'pv', room: 'ext', ic: '☀️', x: 310, y: 217, n: 'Panneaux photovoltaïques', c: 'Onduleur → tableau, coupure dédiée', r: 'Deux sources : séparer réseau ET PV avant intervention ; guide UTE C 15-712.' }
  ];
  CC.scenes.house = function (root, cfg, api) {
    const S = CC.stage(root, Object.assign({ vb: '0 0 360 240' }, cfg), api);
    const st = { room: null, pick: null, seen: [] };
    const roomG = {};
    Object.keys(R).forEach(k => {
      const r = R[k], g = el('g', null, S.layers.back);
      roomG[k] = el('rect', { x: r.x, y: r.y, width: r.w, height: r.h, fill: 'var(--carte)', stroke: 'var(--scene-trait)', 'stroke-width': 2 }, g);
      el('text', { x: r.x + 6, y: r.y + 14, class: 'sv-text small', text: r.n }, g);
      S.tap(g, 'room:' + k, () => { st.room = k; hl(); S.say(`${r.n} : touche un équipement.`); S.changed(); });
    });
    const eqG = {};
    E.forEach(e => {
      const g = el('g', null, S.layers.parts);
      el('circle', { cx: e.x, cy: e.y, r: 12, fill: 'var(--scene)', stroke: 'var(--scene-trait)' }, g);
      el('text', { x: e.x, y: e.y + 5, 'text-anchor': 'middle', style: 'font-size:13px', text: e.ic }, g);
      el('circle', { cx: e.x, cy: e.y, r: 18, class: 'hit' }, g);
      S.tap(g, e.id, () => { st.pick = e.id; st.room = e.room; if (!st.seen.includes(e.id)) st.seen.push(e.id); hl(); S.say(`${e.n} — ${e.c}. Règle : ${e.r}`); S.chips([{ text: R[e.room].n }, { text: e.n, cls: 'ok' }, { text: `${st.seen.length}/${E.length} équipements découverts` }]); S.changed(); });
      eqG[e.id] = g;
    });
    function hl() { Object.keys(roomG).forEach(k => roomG[k].style.fill = k === st.room ? 'color-mix(in srgb, var(--jaune) 22%, var(--carte))' : 'var(--carte)'); Object.keys(eqG).forEach(k => eqG[k].querySelector('circle').style.stroke = k === st.pick ? 'var(--jaune-fonce)' : 'var(--scene-trait)'); }
    S.chips([{ text: `${E.length} équipements à découvrir` }]);
    S.say('Touche une pièce ou un équipement : son rôle, son circuit au tableau et la règle à connaître.');
    return { state: () => ({ room: st.room, pick: st.pick, seen: st.seen.slice() }) };
  };
  CC.HOUSE = E;
})();
