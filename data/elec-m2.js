/* Électricité — M2 Circuits */
(function () {
  const SER = { A: [60, 60], B: [60, 180], C: [120, 60], D: [220, 60], E: [300, 60], F: [300, 180] };
  const PAR = { A: [50, 50], B: [50, 190], T1: [160, 50], T2: [280, 50], M1: [160, 105], M2: [280, 105], U1: [160, 190], U2: [280, 190] };

  CC.addModule({
    id: 'elec-m2', track: 'elec', num: 'M2', title: 'Circuits',
    lessons: [
      {
        id: 'serie', title: 'Le montage en série',
        scene: {
          type: 'circuit', nodes: SER, iref: 0.3, tip: 'Touche une ampoule pour la dévisser.',
          parts: [
            { id: 'pile', t: 'battery', p: 'A', m: 'B', V: 12, label: 'Batterie 12 V' },
            { id: 'w1', t: 'wire', a: 'A', b: 'C' },
            { id: 'LA', t: 'lamp', a: 'C', b: 'D', Vn: 12, P: 6, label: 'Ampoule A', removable: true },
            { id: 'w2', t: 'wire', a: 'D', b: 'E' },
            { id: 'LB', t: 'lamp', a: 'E', b: 'F', Vn: 12, P: 6, label: 'Ampoule B', removable: true },
            { id: 'w3', t: 'wire', a: 'F', b: 'B' }
          ],
          hud: [{ label: 'U(A)', of: 'LA', q: 'U', unit: 'V', d: 1 }, { label: 'U(B)', of: 'LB', q: 'U', unit: 'V', d: 1 }]
        },
        text: [
          'En série, les appareils sont à la queue leu leu sur un seul chemin.',
          'Ils se partagent la tension : deux ampoules 12 V sur 12 V brillent faiblement.',
          'Si une ampoule est dévissée, le chemin est coupé et tout s’éteint, comme une vieille guirlande.'
        ],
        retenir: 'En série : un seul chemin, la tension se partage, une coupure éteint tout.',
        ex: [
          { t: 'action', q: 'Dévisse l’ampoule A et observe B.', check: s => s.parts.LA.out && !s.lit('LB'), hint: 'Touche l’ampoule A.', sol: [['tap', 'LA']], why: 'A dévissée : le seul chemin est coupé, B s’éteint aussi.' },
          { t: 'calc', q: 'Deux ampoules identiques en série sur 12 V. Quelle tension reçoit chacune ?', answer: 6, unit: 'V', why: 'La tension se partage : 12 ÷ 2 = 6 V chacune.' },
          { t: 'qcm', q: 'Pourquoi n’installe-t-on pas les prises d’une maison en série ?', choices: ['Parce qu’une prise débranchée couperait les autres', 'Parce que c’est plus cher', 'Parce que le cuivre fond', 'Ça ne change rien'], answer: 0, why: 'En série, chaque appareil dépend des autres : une coupure arrête tout.' }
        ]
      },
      {
        id: 'parallele', title: 'Le montage en parallèle',
        scene: {
          type: 'circuit', nodes: PAR, iref: 0.6, tip: 'Chaque ampoule a son propre interrupteur.',
          parts: [
            { id: 'pile', t: 'battery', p: 'A', m: 'B', V: 12, label: 'Batterie' },
            { id: 'w1', t: 'wire', a: 'A', b: 'T1' }, { id: 'w2', t: 'wire', a: 'T1', b: 'T2' },
            { id: 'SA', t: 'switch', a: 'T1', b: 'M1', label: 'Inter A', labelPos: 'left' },
            { id: 'SB', t: 'switch', a: 'T2', b: 'M2', label: 'Inter B', labelPos: 'left' },
            { id: 'LA', t: 'lamp', a: 'M1', b: 'U1', Vn: 12, P: 6, label: 'A', labelPos: 'left' },
            { id: 'LB', t: 'lamp', a: 'M2', b: 'U2', Vn: 12, P: 6, label: 'B', labelPos: 'left' },
            { id: 'w3', t: 'wire', a: 'U2', b: 'U1' }, { id: 'w4', t: 'wire', a: 'U1', b: 'B' }
          ],
          hud: [{ label: 'I totale', of: 'w1', q: 'I', unit: 'A', d: 2 }]
        },
        text: [
          'En parallèle, chaque appareil a son propre chemin vers la source.',
          'Chacun reçoit toute la tension et fonctionne seul.',
          'Les intensités s’additionnent dans le fil commun.',
          'C’est ainsi que sont branchées toutes les prises et lampes d’une maison.'
        ],
        retenir: 'En parallèle : même tension pour tous, les intensités s’additionnent.',
        ex: [
          { t: 'action', q: 'Allume seulement l’ampoule B.', check: s => s.lit('LB') && !s.lit('LA'), hint: 'Ferme uniquement l’inter B.', sol: [['tap', 'SB']], why: 'En parallèle, chaque ampoule se commande seule.' },
          { t: 'calc', q: 'Deux radiateurs de 1 000 W en parallèle sur 230 V : intensité totale ? (au dixième)', answer: 8.7, tol: 0.1, unit: 'A', d: 1, why: '2 000 W ÷ 230 V ≈ 8,7 A dans le fil commun.' },
          { t: 'qcm', q: 'Dans une maison, prises et lampes sont branchées…', choices: ['en série', 'en parallèle', 'au hasard', 'sur la terre'], answer: 1, why: 'Chaque appareil reçoit 230 V et fonctionne indépendamment.' }
        ]
      },
      {
        id: 'multimetre', title: 'Utiliser un multimètre',
        scene: { type: 'multimeter', tip: 'Choisis le calibre, puis la façon de brancher les pointes.' },
        text: [
          'Le multimètre mesure la tension (V), l’intensité (A) ou la résistance (Ω).',
          'La tension se mesure aux bornes de l’appareil, comme on compare la pression avant et après.',
          'L’intensité se mesure dans le circuit, sur le chemin du courant.',
          'La résistance se mesure toujours hors tension.'
        ],
        retenir: 'V en parallèle, A en série, Ω hors tension.',
        ex: [
          { t: 'action', q: 'Mesure la tension aux bornes de la lampe.', check: s => s.mode === 'V' && s.place === 'bornes', hint: 'Calibre V, pointes aux bornes de la lampe.', sol: [['set', 'mode', 'V'], ['set', 'place', 'bornes']], why: 'Le voltmètre se branche en parallèle : il lit 9 V.' },
          { t: 'order', q: 'Mesurer une tension : remets les étapes dans l’ordre.', items: ['Choisir le calibre V', 'Brancher les cordons sur COM et V', 'Poser les pointes aux bornes', 'Lire l’affichage'], why: 'Calibre d’abord, cordons ensuite, mesure en dernier.' },
          { t: 'qcm', q: 'Ampèremètre branché en parallèle sur une lampe : que se passe-t-il ?', choices: ['Il mesure la tension', 'C’est un court-circuit : son fusible grille', 'La lampe brille plus', 'Rien'], answer: 1, why: 'L’ampèremètre ne résiste presque pas : en parallèle, il crée un court-circuit.' }
        ]
      },
      {
        id: 'acdc', title: 'Continu et alternatif',
        scene: { type: 'wave', kind: 'dc', tip: 'Passe de la pile à la prise et regarde les électrons.' },
        text: [
          'Une pile donne du courant continu : les électrons avancent toujours dans le même sens.',
          'La prise donne de l’alternatif : ils vont et viennent, comme une scie.',
          'En France, ce va-et-vient se fait 50 fois par seconde : 50 hertz (Hz).'
        ],
        retenir: 'Pile = continu ; prise = alternatif 230 V, 50 Hz.',
        ex: [
          { t: 'action', q: 'Passe en courant alternatif.', check: s => s.kind === 'ac', hint: 'Choisis « Prise (alternatif) ».', sol: [['set', 'kind', 'ac']], why: 'La courbe ondule : la tension change de sens en permanence.' },
          { t: 'match', q: 'Associe chaque source à son courant.', pairs: [['Pile', 'Continu'], ['Batterie de voiture', 'Continu'], ['Prise murale', 'Alternatif']], why: 'Piles et batteries : continu. Réseau : alternatif.' },
          { t: 'calc', q: 'À 50 Hz, combien de va-et-vient complets en une seconde ?', answer: 50, tol: 0, why: '50 Hz = 50 cycles par seconde.' }
        ]
      },
      {
        id: 'monotri', title: 'Monophasé 230 V et triphasé 400 V',
        scene: { type: 'wave', mode: 'tri', tip: 'Passe en triphasé, puis mesure entre deux phases.' },
        text: [
          'En monophasé, la maison reçoit une phase et un neutre : 230 V entre les deux.',
          'En triphasé, elle reçoit trois phases décalées et un neutre.',
          'Entre une phase et le neutre : toujours 230 V ; entre deux phases : 400 V.',
          'Le triphasé sert surtout aux gros moteurs et aux fortes puissances.'
        ],
        retenir: 'Phase–neutre = 230 V ; phase–phase = 400 V.',
        ex: [
          { t: 'action', q: 'Affiche la tension entre deux phases.', check: s => s.net === 'tri' && s.meas === 'PP', hint: 'Choisis « Triphasé » puis « Deux phases ».', sol: [['set', 'net', 'tri'], ['set', 'meas', 'PP']], why: 'Entre deux phases décalées, on mesure 400 V.' },
          { t: 'calc', q: '230 × 1,732 ≈ ? (arrondi à la dizaine)', answer: 400, tol: 3, unit: 'V', why: '230 × √3 ≈ 398, arrondi à 400 V : c’est la tension entre phases.' },
          { t: 'qcm', q: 'En triphasé, quelle tension trouve-t-on sur une prise ordinaire ?', choices: ['400 V', '230 V', '690 V', '110 V'], answer: 1, why: 'Une prise est branchée entre une phase et le neutre : 230 V.' }
        ]
      }
    ],
    exam: [
      { t: 'qcm', q: 'Trois lampes identiques en parallèle : chacune reçoit…', choices: ['un tiers de la tension', 'toute la tension', 'aucune tension', 'le double'], answer: 1, why: 'En parallèle, chaque branche reçoit la tension complète.' },
      { t: 'calc', q: 'Trois ampoules identiques en série sur 230 V : tension de chacune ? (arrondi à l’unité)', answer: 76.7, tol: 0.4, unit: 'V', d: 0, why: '230 ÷ 3 ≈ 77 V.' },
      { t: 'qcm', q: 'Quelle mesure exige que le circuit soit hors tension ?', choices: ['La tension', 'L’intensité', 'La résistance', 'Aucune'], answer: 2, why: 'L’ohmmètre envoie son propre petit courant : il faut couper.' },
      { t: 'match', q: 'Associe la grandeur à son unité.', pairs: [['Tension', 'Volt'], ['Intensité', 'Ampère'], ['Résistance', 'Ohm'], ['Fréquence', 'Hertz']], why: 'V, A, Ω, Hz.' },
      { t: 'qcm', q: 'Couleur conseillée de la phase L1 en triphasé ?', choices: ['Bleu', 'Vert-jaune', 'Marron', 'Blanc'], answer: 2, why: 'L1 marron, L2 noir, L3 gris ; le bleu est réservé au neutre.' },
      { t: 'calc', q: 'Une lampe de 60 W et une de 40 W en parallèle sur 230 V : intensité totale ? (au centième)', answer: 0.43, tol: 0.01, unit: 'A', d: 2, why: '100 W ÷ 230 V ≈ 0,43 A.' }
    ]
  });
})();
