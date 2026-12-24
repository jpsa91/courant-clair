/* Formation CAP — exercices paramétrables : les valeurs changent à chaque tirage.
   Chaque générateur renvoie un exercice concret { t:'calc', q, answer, unit, why, method, rule }. */
(function () {
  'use strict';
  const { fmt } = CC;
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const rnd = (a, b, step) => { step = step || 1; const n = Math.round((b - a) / step); return +(a + step * Math.floor(Math.random() * (n + 1))).toFixed(6); };
  const r2 = (x, d) => +x.toFixed(d === undefined ? 2 : d);
  const F = (x, d) => fmt(x, d);
  const RHO = { cuivre: 0.0225, aluminium: 0.036 }; // Ω·mm²/m (valeurs usuelles de calcul en service)

  const G = {
    'ohm-I'() { const R = pick([2, 4, 5, 6, 8, 10, 12, 20, 23, 46, 100]); const U = pick([6, 12, 24, 48, 230]); const I = r2(U / R, 3);
      return { q: `Une résistance de ${R} Ω est alimentée sous ${U} V. Quelle est l’intensité ?`, answer: I, unit: 'A', why: `I = U ÷ R = ${U} ÷ ${R} = ${F(I, 3)} A.`, method: 'Repère ce qu’on cherche (I), puis applique I = U ÷ R avec U en volts et R en ohms.', rule: 'Loi d’Ohm : U = R × I.' }; },
    'ohm-U'() { const R = pick([2, 5, 10, 20, 47, 100]); const I = pick([0.1, 0.2, 0.5, 1, 1.5, 2, 3]); const U = r2(R * I);
      return { q: `Un courant de ${F(I)} A traverse une résistance de ${R} Ω. Quelle tension à ses bornes ?`, answer: U, unit: 'V', why: `U = R × I = ${R} × ${F(I)} = ${F(U)} V.`, method: 'Multiplie la résistance par l’intensité.', rule: 'Loi d’Ohm : U = R × I.' }; },
    'ohm-R'() { const I = pick([0.5, 1, 2, 4, 5, 10]); const R = pick([2, 4, 6, 12, 23, 46]); const U = r2(R * I);
      return { q: `Sous ${F(U)} V, un appareil absorbe ${F(I)} A. Quelle est sa résistance ?`, answer: R, unit: 'Ω', why: `R = U ÷ I = ${F(U)} ÷ ${F(I)} = ${R} Ω.`, method: 'Divise la tension par l’intensité.', rule: 'Loi d’Ohm : R = U ÷ I.' }; },
    'puissance-P'() { const U = pick([12, 24, 230]); const I = pick([0.5, 2, 4, 5, 8, 10, 16]); const P = r2(U * I);
      return { q: `Un appareil résistif fonctionne sous ${U} V et absorbe ${F(I)} A. Quelle puissance ?`, answer: P, unit: 'W', why: `P = U × I = ${U} × ${F(I)} = ${F(P)} W.`, method: 'Pour un appareil résistif (chauffage, ampoule à filament), P = U × I.', rule: 'P (W) = U (V) × I (A) en continu ou en résistif.' }; },
    'puissance-I'() { const P = pick([460, 690, 1150, 1840, 2300, 3450]); const I = r2(P / 230);
      return { q: `Un radiateur de ${P} W est branché en 230 V. Quel courant absorbe-t-il ?`, answer: I, unit: 'A', why: `I = P ÷ U = ${P} ÷ 230 = ${F(I)} A.`, method: 'Isole I dans P = U × I : I = P ÷ U.', rule: 'P = U × I (récepteur résistif).' }; },
    'energie-kWh'() { const P = pick([60, 100, 500, 1000, 1500, 2000, 2500]); const h = pick([0.5, 2, 3, 4, 5, 8, 10]); const E = r2(P * h / 1000, 3);
      return { q: `Un appareil de ${P} W fonctionne ${F(h)} h. Énergie consommée en kWh ?`, answer: E, unit: 'kWh', why: `E = P × t = ${P} W × ${F(h)} h = ${F(P * h)} Wh = ${F(E, 3)} kWh.`, method: 'Multiplie la puissance (W) par la durée (h), puis divise par 1 000 pour passer en kWh.', rule: 'E (Wh) = P (W) × t (h) ; 1 kWh = 1 000 Wh.' }; },
    'energie-cout'() { const P = pick([1000, 1500, 2000, 3000]); const h = pick([2, 3, 4, 6]); const j = pick([10, 20, 30]); const pr = pick([0.2, 0.25]); const E = P * h * j / 1000; const c = r2(E * pr);
      return { q: `Un chauffage de ${P} W tourne ${h} h par jour pendant ${j} jours. Prix du kWh : ${F(pr)} €. Coût ?`, answer: c, unit: '€', tol: 0.05, why: `E = ${P} × ${h} × ${j} = ${F(P * h * j)} Wh = ${F(E)} kWh ; coût = ${F(E)} × ${F(pr)} = ${F(c)} €.`, method: 'Calcule d’abord l’énergie totale en kWh, puis multiplie par le prix du kWh.', rule: 'Coût = énergie (kWh) × prix du kWh.' }; },
    'serie'() { const a = pick([10, 22, 47, 100]), b = pick([15, 33, 68, 220]), c = pick([0, 10, 56]); const R = a + b + c;
      return { q: `Résistances en série : ${a} Ω, ${b} Ω${c ? ', ' + c + ' Ω' : ''}. Résistance équivalente ?`, answer: R, unit: 'Ω', why: `En série on additionne : ${a} + ${b}${c ? ' + ' + c : ''} = ${R} Ω.`, method: 'En série, le courant traverse toutes les résistances l’une après l’autre : on additionne.', rule: 'Série : Réq = R1 + R2 + …' }; },
    'parallele'() { const [a, b] = pick([[10, 10], [20, 20], [6, 3], [12, 6], [30, 60], [100, 100], [40, 10]]); const R = r2(a * b / (a + b));
      return { q: `Deux résistances de ${a} Ω et ${b} Ω sont en parallèle. Résistance équivalente ?`, answer: R, unit: 'Ω', why: `Réq = (R1 × R2) ÷ (R1 + R2) = ${a * b} ÷ ${a + b} = ${F(R)} Ω.`, method: 'Pour deux résistances : produit divisé par la somme. Le résultat est toujours plus petit que la plus petite.', rule: 'Parallèle : 1/Réq = 1/R1 + 1/R2.' }; },
    'noeud'() { const i1 = pick([1, 2, 3, 5]), i2 = pick([0.5, 1.5, 2, 4]), i3 = pick([1, 2.5, 3]); const t = r2(i1 + i2 + i3);
      return { q: `Trois appareils en parallèle absorbent ${F(i1)} A, ${F(i2)} A et ${F(i3)} A. Courant dans le fil d’alimentation commun ?`, answer: t, unit: 'A', why: `Loi des nœuds : ${F(i1)} + ${F(i2)} + ${F(i3)} = ${F(t)} A.`, method: 'Tout le courant qui part vers les appareils passe d’abord par le fil commun : on additionne.', rule: 'Loi des nœuds : la somme des courants qui arrivent = la somme des courants qui partent.' }; },
    'maille'() { const U = pick([12, 24, 230]); const u1 = r2(U * pick([0.25, 0.4, 0.5, 0.6])); const u2 = r2(U - u1);
      return { q: `Deux récepteurs en série sur ${U} V. Le premier a ${F(u1)} V à ses bornes. Tension aux bornes du second ?`, answer: u2, unit: 'V', why: `Loi des mailles : ${U} − ${F(u1)} = ${F(u2)} V.`, method: 'En série, la tension de la source se partage entre les récepteurs.', rule: 'Loi des mailles : la somme des tensions des récepteurs = tension de la source.' }; },
    'conv-mA'() { const mA = pick([30, 300, 500, 1500, 2500, 12]); return { q: `Convertis ${mA} mA en ampères.`, answer: mA / 1000, unit: 'A', d: 3, why: `${mA} mA = ${mA} ÷ 1 000 = ${F(mA / 1000, 3)} A.`, method: '« milli » = un millième : on divise par 1 000.', rule: '1 A = 1 000 mA.' }; },
    'conv-kW'() { const W = pick([750, 1500, 2200, 3500, 9000, 12000]); return { q: `Convertis ${W} W en kW.`, answer: W / 1000, unit: 'kW', d: 2, why: `${W} W ÷ 1 000 = ${F(W / 1000)} kW.`, method: '« kilo » = mille : on divise par 1 000.', rule: '1 kW = 1 000 W.' }; },
    'conv-Wh'() { const kWh = pick([0.5, 1.2, 3, 7.5]); return { q: `Convertis ${F(kWh)} kWh en Wh.`, answer: kWh * 1000, unit: 'Wh', why: `${F(kWh)} × 1 000 = ${F(kWh * 1000)} Wh.`, method: 'On passe de kilo à l’unité : × 1 000.', rule: '1 kWh = 1 000 Wh.' }; },
    'resistivite'() { const L = pick([10, 20, 25, 40, 50]); const S = pick([1.5, 2.5, 4, 6]); const R = r2(RHO.cuivre * L / S, 3);
      return { q: `Résistance d’un conducteur en cuivre de ${L} m et ${F(S)} mm² ? (ρ = 0,0225 Ω·mm²/m)`, answer: R, unit: 'Ω', d: 3, tol: 0.003, why: `R = ρ × L ÷ S = 0,0225 × ${L} ÷ ${F(S)} = ${F(R, 3)} Ω.`, method: 'Longueur en mètres, section en mm², ρ en Ω·mm²/m : R = ρ L / S.', rule: 'R = ρ × L ÷ S : plus long → plus résistant, plus gros → moins résistant.' }; },
    'chute'() { const L = pick([15, 20, 25, 30, 40]); const S = pick([1.5, 2.5]); const I = S === 1.5 ? pick([5, 8, 10]) : pick([10, 16, 20]); const dU = r2(2 * RHO.cuivre * L * I / S, 2); const pct = r2(dU / 230 * 100, 2);
      return { q: `Circuit monophasé 230 V, cuivre ${F(S)} mm², longueur ${L} m (aller), courant ${I} A. Chute de tension en volts ? (aller + retour, ρ = 0,0225)`, answer: dU, unit: 'V', tol: 0.05, why: `ΔU = 2 × ρ × L × I ÷ S = 2 × 0,0225 × ${L} × ${I} ÷ ${F(S)} = ${F(dU)} V, soit ${F(pct)} % de 230 V.`, method: 'Le courant fait l’aller ET le retour : longueur × 2. Puis ΔU = R × I.', rule: 'Chute de tension maximale (installation alimentée par le réseau public BT) : 3 % pour l’éclairage, 5 % pour les autres usages.' }; },
    'periode'() { const f = pick([50, 60, 25, 100, 400]); const T = r2(1000 / f, 2);
      return { q: `Un signal alternatif a une fréquence de ${f} Hz. Quelle est sa période en millisecondes ?`, answer: T, unit: 'ms', why: `T = 1 ÷ f = 1 ÷ ${f} = ${F(T / 1000, 4)} s = ${F(T)} ms.`, method: 'La période est l’inverse de la fréquence ; passe ensuite les secondes en millisecondes (× 1 000).', rule: 'T = 1 / f.' }; },
    'efficace'() { const Ueff = pick([12, 24, 48, 230, 400]); const Um = r2(Ueff * Math.SQRT2, 1);
      return { q: `Tension efficace ${Ueff} V (sinusoïdale). Quelle est la valeur maximale ?`, answer: Um, unit: 'V', tol: 1, why: `Umax = Ueff × √2 = ${Ueff} × 1,414 ≈ ${F(Um, 1)} V.`, method: 'En sinusoïdal, la valeur max vaut la valeur efficace × √2 (≈ 1,414).', rule: 'Ueff = Umax ÷ √2.' }; },
    'mono-cosphi'() { const I = pick([4, 6, 8, 10]); const c = pick([0.8, 0.85, 0.9]); const P = r2(230 * I * c);
      return { q: `Un moteur monophasé 230 V absorbe ${I} A avec un cos φ de ${F(c)}. Puissance active absorbée ?`, answer: P, unit: 'W', tol: 5, why: `P = U × I × cos φ = 230 × ${I} × ${F(c)} = ${F(P)} W.`, method: 'En alternatif avec déphasage, la puissance active fait intervenir cos φ.', rule: 'Monophasé : P = U I cos φ ; S = U I ; Q = U I sin φ.' }; },
    'tri-P'() { const I = pick([5, 8, 10, 12, 16]); const c = pick([0.8, 0.85]); const P = r2(Math.sqrt(3) * 400 * I * c, 0);
      return { q: `Moteur triphasé 400 V, ${I} A par phase, cos φ = ${F(c)}. Puissance active absorbée ? (arrondi au watt)`, answer: P, unit: 'W', tol: 15, why: `P = √3 × U × I × cos φ = 1,732 × 400 × ${I} × ${F(c)} ≈ ${F(P, 0)} W.`, method: 'En triphasé, U est la tension entre phases (400 V) et on multiplie par √3.', rule: 'Triphasé équilibré : P = √3 U I cos φ.' }; },
    'tri-I'() { const P = pick([3000, 5500, 7500, 11000]); const I = r2(P / (Math.sqrt(3) * 400), 1);
      return { q: `Un chauffage triphasé résistif de ${P} W est alimenté en 400 V. Courant par phase ?`, answer: I, unit: 'A', tol: 0.2, why: `I = P ÷ (√3 × U) = ${P} ÷ (1,732 × 400) ≈ ${F(I, 1)} A.`, method: 'Résistif : cos φ = 1. On isole I dans P = √3 U I.', rule: 'Triphasé : P = √3 U I cos φ.' }; },
    'S-apparente'() { const P = pick([800, 1200, 1600, 2400]); const c = pick([0.8, 0.6]); const S = r2(P / c, 0);
      return { q: `Un récepteur absorbe ${P} W avec cos φ = ${F(c)}. Puissance apparente ?`, answer: S, unit: 'VA', tol: 2, why: `S = P ÷ cos φ = ${P} ÷ ${F(c)} = ${F(S, 0)} VA.`, method: 'cos φ = P ÷ S, donc S = P ÷ cos φ.', rule: 'Triangle des puissances : S² = P² + Q².' }; },
    'transfo'() { const U1 = pick([230, 400]); const U2 = pick([12, 24, 48]); const N1 = pick([460, 920, 1150]); const N2 = r2(N1 * U2 / U1, 0);
      return { q: `Transformateur ${U1} V / ${U2} V, ${N1} spires au primaire. Nombre de spires au secondaire ?`, answer: N2, unit: 'spires', tol: 1, why: `N2 = N1 × U2 ÷ U1 = ${N1} × ${U2} ÷ ${U1} = ${F(N2, 0)} spires.`, method: 'Les tensions sont dans le même rapport que les nombres de spires.', rule: 'Transformateur parfait : U2 ÷ U1 = N2 ÷ N1.' }; },
    'vitesse-sync'() { const f = 50, p = pick([1, 2, 3, 4]); const n = 60 * f / p;
      return { q: `Moteur alimenté en ${f} Hz, ${p} paire${p > 1 ? 's' : ''} de pôles. Vitesse de synchronisme en tr/min ?`, answer: n, unit: 'tr/min', why: `n = 60 × f ÷ p = 60 × ${f} ÷ ${p} = ${n} tr/min.`, method: 'Le champ tournant fait un tour par période pour une paire de pôles : 50 tr/s = 3 000 tr/min, divisé par p.', rule: 'ns = 60 f / p.' }; },
    'glissement'() { const ns = pick([3000, 1500, 1000]); const n = ns === 3000 ? pick([2850, 2880, 2910]) : ns === 1500 ? pick([1420, 1440, 1455]) : pick([950, 960, 940]); const g = r2((ns - n) / ns * 100, 1);
      return { q: `Moteur asynchrone : vitesse de synchronisme ${ns} tr/min, vitesse réelle ${n} tr/min. Glissement en % ?`, answer: g, unit: '%', tol: 0.15, why: `g = (ns − n) ÷ ns = (${ns} − ${n}) ÷ ${ns} = ${F(g, 1)} %.`, method: 'Différence entre vitesse du champ et vitesse du rotor, rapportée à la vitesse du champ.', rule: 'g = (ns − n) / ns.' }; },
    'rendement'() { const Pa = pick([1000, 2000, 1500, 4000]); const e = pick([0.75, 0.8, 0.85, 0.9]); const Pu = r2(Pa * e, 0);
      return { q: `Un moteur absorbe ${Pa} W et fournit ${Pu} W sur son arbre. Rendement en % ?`, answer: e * 100, unit: '%', tol: 0.5, why: `η = Pu ÷ Pa = ${Pu} ÷ ${Pa} = ${F(e)} soit ${F(e * 100)} %. Les ${F(Pa - Pu)} W restants sont perdus en chaleur.`, method: 'Rendement = puissance utile ÷ puissance absorbée, toujours inférieur à 1.', rule: 'η = Pu / Pa ; pertes = Pa − Pu.' }; },
    'joule'() { const R = pick([0.1, 0.2, 0.5]); const I = pick([10, 16, 20, 32]); const P = r2(R * I * I);
      return { q: `Un mauvais contact présente ${F(R)} Ω et laisse passer ${I} A. Puissance dissipée en chaleur ?`, answer: P, unit: 'W', why: `P = R × I² = ${F(R)} × ${I}² = ${F(P)} W : de quoi faire fondre un boîtier.`, method: 'Effet Joule : la chaleur augmente avec le carré du courant.', rule: 'P = R I².' }; },
    'differentiel'() { const IL = pick([0.012, 0.02, 0.035, 0.05, 0.1]); const trip = IL >= 0.03; return { t: 'qcm', q: `Une fuite de ${F(IL * 1000, 0)} mA vers la terre apparaît derrière un différentiel 30 mA. Que fait-il ?`, choices: ['Il déclenche', 'Il ne déclenche pas forcément', 'Il déclenche seulement après une surcharge', 'Rien, il ne voit pas les fuites'], answer: trip ? 0 : 1, why: trip ? 'Au-delà de sa sensibilité (30 mA), il doit déclencher.' : 'Un 30 mA déclenche entre 15 et 30 mA environ : en dessous de 15 mA, il peut ne pas déclencher.', method: 'Compare la fuite à la sensibilité IΔn.', rule: 'Un différentiel déclenche au plus tard à IΔn ; il ne doit pas déclencher sous IΔn/2.' }; }
  };
  CC.gen = function (name) {
    const g = G[name]; if (!g) return null;
    const ex = g(); ex.t = ex.t || 'calc'; ex.gen = name; return ex;
  };
  CC.genNames = Object.keys(G);
  CC.addGen = o => { Object.assign(G, o); CC.genNames = Object.keys(G); };
  CC.genTools = { pick, rnd, r2, F };
})();
