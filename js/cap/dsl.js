/* Formations — écriture compacte des leçons et exercices, et exercices à valeurs changeantes (plomberie, clim, artisan). */
(function () {
  const X = {
    q: (q, choices, answer, why, o) => Object.assign({ t: 'qcm', q, choices, answer, why }, o),
    v: (q, answer, why) => ({ t: 'vf', q, answer, why }),
    c: (q, answer, unit, why, o) => Object.assign({ t: 'calc', q, answer, unit, why }, o),
    m: (q, pairs, why) => ({ t: 'match', q, pairs, why }),
    o: (q, items, why) => ({ t: 'order', q, items, why }),
    mu: (q, choices, answers, why) => ({ t: 'multi', q, choices, answers, why }),
    a: (q, check, hint, sol, why) => ({ t: 'action', q, check, hint, sol, why }),
    li: (q, keys, model, why) => ({ t: 'libre', q, keys, model, why }),
    g: gen => ({ gen }),
    r: reuse => ({ reuse }),
    gu: (q, steps, why) => ({ q, steps, why }),
    st: (q, answer, unit, hint, o) => Object.assign({ q, answer, unit, hint }, o),
    stq: (q, choices, answer, hint) => ({ t: 'qcm', q, choices, answer, hint }),
    em: (id, ic, label, info) => ({ id, label, info, svg: `<text y="10" text-anchor="middle" style="font-size:28px">${ic}</text>` }),
    gal: (items, tip, cols) => ({ type: 'gallery', cols: cols || 3, cellH: 98, items, tip }),
    chk: (tip, items) => ({ type: 'checklist', tip, items: items.map(([id, label, res, info]) => ({ id, label, res, info })) }),
    sort: (tip, groups, items, okMsg) => ({ type: 'assign', h: 60 + items.length * 34, tip, groups: [{ id: 'none', label: 'À ranger' }].concat(groups.map(([id, label]) => ({ id, label }))), items: items.map(([id, label]) => ({ id, label, g: 'none' })), verdict: g => { const ok = items.every(([id, , w]) => g[id] === w); return { ok, msg: ok ? (okMsg || 'Tout est bien rangé.') : 'Touche chaque élément jusqu’à ce qu’il soit dans la bonne colonne.' }; } }),
    /* Solution de test d'un rangement : autant d'appuis que nécessaire. */
    sortSol: (groups, items) => items.flatMap(([id, , w]) => Array(groups.findIndex(g => g[0] === w) + 1).fill(['tap', id])),
    chkSol: items => items.map(i => ['tap', i[0]])
  };
  /* Leçon : L(id, titre, durée, compétences, connaissances, objectif, intro, scène, étapes, exemple, pro, erreurs, exercices, à retenir, mémo, cartes, sources, options) */
  X.L = (id, title, dur, comp, know, obj, intro, scene, steps, exemple, pro, erreurs, ex, retenir, memo, cards, src, o) => {
    const l = Object.assign({ id, title, dur, comp, know, obj, intro, steps, exemple, pro, erreurs, ex, retenir, memo, cards, src, maitrise: ['Je sais, sans aide : ' + obj.charAt(0).toLowerCase() + obj.slice(1), 'Je réussis les exercices du premier coup.'] }, o);
    if (scene) l.scene = scene; return l;
  };
  CC.CAP.dsl = X;

  const { pick, r2, F } = CC.genTools;
  CC.addGen({
    'eau-hauteur'() { const h = pick([5, 10, 15, 20, 25, 30, 35, 40]); return { q: `La surface de l’eau d’un réservoir est ${h} m au-dessus du robinet. Pression au robinet, robinet fermé ? (10 m ≈ 1 bar)`, answer: h / 10, unit: 'bar', why: `${h} ÷ 10 = ${F(h / 10)} bar.`, method: 'Divise la hauteur d’eau en mètres par 10.', rule: '10 m d’eau ≈ 1 bar.' }; },
    'eau-debit'() { const v = pick([5, 8, 10, 12, 15]), t = pick([30, 40, 50, 60, 75]); return { q: `Un seau de ${v} L se remplit en ${t} s. Débit en L/min ?`, answer: r2(v * 60 / t), unit: 'L/min', why: `${v} ÷ ${t} × 60 = ${F(v * 60 / t)} L/min.`, method: 'Litres ÷ secondes, puis × 60.', rule: 'Débit = volume ÷ temps.' }; },
    'eau-vitesse'() { const D = pick([10, 12, 14, 16, 20]), Q = pick([6, 9, 12, 15, 18]); const v = r2(21.22 * Q / (D * D)); return { q: `Tube de diamètre intérieur ${D} mm, débit ${Q} L/min. Vitesse de l’eau en m/s ? (v = 21,2 × Q ÷ D²)`, answer: v, unit: 'm/s', tol: 0.03, why: `21,2 × ${Q} ÷ ${D * D} = ${F(v)} m/s.`, method: 'Calcule D² d’abord, puis applique la formule avec Q en L/min et D en mm.', rule: 'v (m/s) = 21,2 × Q (L/min) ÷ D² (mm²).' }; },
    'eau-dilat'() { const [n, a] = pick([['cuivre', 0.017], ['PER', 0.15], ['multicouche', 0.025], ['PVC pression', 0.08]]), L = pick([5, 8, 10, 12]), d = pick([30, 40, 50]); const x = r2(a * L * d, 1); return { q: `Un tube en ${n} de ${L} m chauffe de ${d} °C. Allongement en mm ? (α = ${F(a, 3)} mm/m/°C)`, answer: x, unit: 'mm', tol: 0.15, why: `ΔL = ${F(a, 3)} × ${L} × ${d} = ${F(x, 1)} mm.`, method: 'Multiplie le coefficient par la longueur puis par l’écart de température.', rule: 'ΔL = α × L × ΔT.' }; },
    'eau-pente'() { const L = pick([2, 3, 4, 5, 6, 8]), p = pick([1, 1.5, 2, 3]); return { q: `Évacuation de ${L} m avec une pente de ${F(p)} cm par mètre. Dénivelé en cm ?`, answer: r2(L * p), unit: 'cm', why: `${L} × ${F(p)} = ${F(L * p)} cm.`, method: 'Longueur × pente.', rule: 'Pente courante : 1 à 3 cm par mètre.' }; },
    'eau-chaleur'() { const V = pick([50, 100, 150, 200, 300]), d = pick([30, 40, 45]); const E = r2(1.16 * V * d / 1000, 2); return { q: `Énergie pour chauffer ${V} L d’eau de ${d} °C, en kWh ? (1,16 Wh par litre et par °C)`, answer: E, unit: 'kWh', tol: 0.03, why: `1,16 × ${V} × ${d} = ${F(1.16 * V * d, 0)} Wh = ${F(E)} kWh.`, method: 'Multiplie, puis divise par 1 000 pour passer en kWh.', rule: 'E (Wh) = 1,16 × V (L) × ΔT (°C).' }; },
    'eau-chauffe'() { const V = pick([100, 150, 200, 300]), P = pick([1200, 1650, 2200, 3000]); const t = r2(1.16 * V * 45 / P, 1); return { q: `Ballon de ${V} L, résistance ${P} W, eau de 15 à 60 °C. Durée de chauffe en heures ? (sans pertes)`, answer: t, unit: 'h', tol: 0.12, why: `1,16 × ${V} × 45 = ${F(1.16 * V * 45, 0)} Wh ; ÷ ${P} = ${F(t, 1)} h.`, method: 'Calcule d’abord l’énergie en Wh, puis divise par la puissance.', rule: 't = E ÷ P.' }; },
    'eau-melange'() { const c = pick([55, 60, 65]), f = pick([10, 15]), m = 38; const x = r2((m - f) / (c - f) * 100, 0); return { q: `Eau chaude à ${c} °C, eau froide à ${f} °C, douche à 38 °C. Part d’eau chaude dans le mélange, en % ?`, answer: x, unit: '%', tol: 1, why: `(38 − ${f}) ÷ (${c} − ${f}) = ${F(x, 0)} %.`, method: '(température voulue − froide) ÷ (chaude − froide).', rule: 'Règle des mélanges.' }; },
    'chauf-debit'() { const P = pick([1, 1.5, 2, 5, 10]), d = pick([5, 7, 10, 20]); const q = r2(P * 1000 / (1.16 * d), 0); return { q: `Débit d’eau pour transporter ${F(P)} kW avec un écart départ-retour de ${d} °C, en L/h ?`, answer: q, unit: 'L/h', tol: Math.max(2, q * 0.02), why: `${F(P * 1000, 0)} ÷ (1,16 × ${d}) = ${F(q, 0)} L/h.`, method: 'Puissance en watts ÷ (1,16 × écart de température).', rule: 'P (W) = 1,16 × Q (L/h) × ΔT.' }; },
    'clim-cop'() { const e = pick([1, 1.5, 2, 2.5]), c = pick([2.5, 3, 3.5, 4, 4.5]); return { q: `Une PAC consomme ${F(e)} kW et fournit ${F(r2(e * c))} kW de chaleur. COP ?`, answer: c, unit: '', tol: 0.05, why: `${F(r2(e * c))} ÷ ${F(e)} = ${F(c)}.`, method: 'Chaleur fournie ÷ électricité consommée.', rule: 'COP = puissance utile ÷ puissance électrique.' }; },
    'clim-surchauffe'() { const te = pick([2, 4, 5, 6]), s = pick([4, 6, 8, 12, 15]); return { q: `Évaporation à ${te} °C, tuyau d’aspiration à ${te + s} °C. Surchauffe en K ?`, answer: s, unit: 'K', why: `${te + s} − ${te} = ${s} K.`, method: 'Température du tuyau d’aspiration moins température d’évaporation lue au manomètre.', rule: 'Surchauffe = T aspiration − T évaporation.' }; },
    'clim-sousref'() { const tc = pick([38, 42, 45, 48]), s = pick([2, 4, 5, 6, 8]); return { q: `Condensation à ${tc} °C, tuyau liquide à ${tc - s} °C. Sous-refroidissement en K ?`, answer: s, unit: 'K', why: `${tc} − ${tc - s} = ${s} K.`, method: 'Température de condensation moins température du tuyau liquide.', rule: 'Sous-refroidissement = T condensation − T liquide.' }; },
    'clim-co2'() { const [f, p] = pick([['R32', 675], ['R410A', 2088], ['R290', 3]]), m = pick([0.8, 1, 1.5, 2, 3]); const x = r2(p * m / 1000, 2); return { q: `Appareil chargé de ${F(m)} kg de ${f} (PRP ${p}). Équivalent CO₂ en tonnes ?`, answer: x, unit: 't', tol: 0.03, why: `${F(m)} × ${p} = ${F(m * p, 0)} kg = ${F(x)} t.`, method: 'Masse × PRP, puis ÷ 1 000.', rule: 't éq. CO₂ = kg × PRP ÷ 1 000.' }; },
    'clim-deperd'() { const S = pick([10, 15, 20, 30]), U = pick([0.3, 1.3, 2, 2.5]), d = pick([20, 24, 26]); return { q: `Paroi de ${S} m², U = ${F(U)} W/m².K, écart de ${d} °C. Déperdition en W ?`, answer: r2(S * U * d, 0), unit: 'W', tol: 2, why: `${F(U)} × ${S} × ${d} = ${F(S * U * d, 0)} W.`, method: 'Multiplie U, la surface et l’écart de température.', rule: 'P = U × S × ΔT.' }; },
    'art-ttc'() { const h = pick([350, 480, 620, 900, 1250]), t = pick([5.5, 10, 20]); return { q: `Total HT ${h} €, TVA ${F(t)} %. Total TTC ?`, answer: r2(h * (1 + t / 100)), unit: '€', tol: 0.05, why: `${h} × ${F(1 + t / 100, 3)} = ${F(h * (1 + t / 100), 2)} €.`, method: 'Multiplie par 1 + taux.', rule: 'TTC = HT × (1 + taux).' }; },
    'art-ht'() { const h = pick([200, 400, 500, 800, 1500]), t = pick([10, 20]); return { q: `Total TTC ${F(r2(h * (1 + t / 100)))} €, TVA ${t} %. Total HT ?`, answer: h, unit: '€', tol: 0.05, why: `${F(h * (1 + t / 100), 2)} ÷ ${F(1 + t / 100)} = ${h} €.`, method: 'Divise le TTC par 1 + taux. Ne retire pas directement le pourcentage !', rule: 'HT = TTC ÷ (1 + taux).' }; },
    'art-marge'() { const a = pick([80, 120, 200, 350]), k = pick([1.2, 1.25, 1.3, 1.4]); return { q: `Tu achètes un robinet ${a} € HT et tu appliques un coefficient de ${F(k)}. Prix de vente HT ?`, answer: r2(a * k), unit: '€', tol: 0.05, why: `${a} × ${F(k)} = ${F(a * k)} €.`, method: 'Prix d’achat × coefficient.', rule: 'Prix de vente = achat × coefficient.' }; },
    'art-heure'() { const n = pick([1800, 2000, 2500]), f = pick([600, 800, 1000]), h = pick([80, 100, 110]); const x = r2((n + f) / 0.78 / h, 1); return { q: `Objectif ${n} € par mois, ${f} € de frais, 22 % de cotisations, ${h} h facturées. Prix minimum de l’heure ?`, answer: x, unit: '€', tol: 0.6, why: `(${n} + ${f}) ÷ 0,78 ÷ ${h} = ${F(x, 1)} €.`, method: 'Additionne objectif et frais, divise par 0,78, puis par les heures facturées.', rule: 'Prix = (revenu + frais) ÷ (1 − cotisations) ÷ heures.' }; }
  });
})();
