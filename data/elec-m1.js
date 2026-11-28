/* Électricité — M1 Les bases */
(function () {
  // Boucle simple : pile à gauche, interrupteur en haut, ampoule à droite.
  const N = { A: [60, 60], B: [60, 180], C: [150, 60], D: [220, 60], E: [300, 60], F: [300, 180] };

  CC.addModule({
    id: 'elec-m1', track: 'elec', num: 'M1', title: 'Les bases',
    lessons: [
      {
        id: 'courant', title: 'Le courant : des électrons qui avancent',
        scene: {
          type: 'circuit', nodes: N, iref: 0.5, tip: 'Touche l’interrupteur pour fermer le circuit.',
          parts: [
            { id: 'pile', t: 'battery', p: 'A', m: 'B', V: 4.5, label: 'Pile 4,5 V' },
            { id: 'w1', t: 'wire', a: 'A', b: 'C' },
            { id: 'S', t: 'switch', a: 'C', b: 'D', label: 'Interrupteur' },
            { id: 'w2', t: 'wire', a: 'D', b: 'E' },
            { id: 'L', t: 'lamp', a: 'E', b: 'F', Vn: 4.5, P: 2, label: 'Ampoule' },
            { id: 'w3', t: 'wire', a: 'F', b: 'B' }
          ]
        },
        text: [
          'Un fil de cuivre est rempli de minuscules particules : les électrons (points bleus).',
          'Quand le circuit est fermé, la pile les pousse et ils avancent tous en même temps, comme des billes dans un tuyau plein.',
          'C’est ce mouvement qu’on appelle le courant électrique.',
          'Les électrons vont du – vers le + ; par convention, on dessine le courant dans l’autre sens.'
        ],
        retenir: 'Le courant électrique, c’est le déplacement des électrons dans un conducteur.',
        ex: [
          { t: 'action', q: 'Fais circuler les électrons pour allumer l’ampoule.', check: s => s.lit('L'), hint: 'Touche l’interrupteur.', sol: [['tap', 'S']], why: 'Circuit fermé : les électrons avancent et l’ampoule s’allume.' },
          { t: 'qcm', q: 'Avant d’allumer, où sont les électrons ?', choices: ['Déjà dans le fil, immobiles', 'Dans la pile seulement', 'Dans l’ampoule seulement', 'Il n’y en a pas'], answer: 0, why: 'Les électrons sont toujours dans le métal ; la pile les met seulement en mouvement.' },
          { t: 'match', q: 'Associe chaque élément à son rôle.', pairs: [['Pile', 'Pousse les électrons'], ['Fil de cuivre', 'Chemin des électrons'], ['Ampoule', 'Transforme en lumière'], ['Interrupteur', 'Ouvre ou ferme le chemin']], why: 'Un circuit a toujours une source, un chemin et un récepteur.' }
        ]
      },
      {
        id: 'ferme', title: 'Le circuit fermé',
        scene: {
          type: 'circuit', nodes: N, iref: 0.5, tip: 'Il y a deux interrupteurs sur le même chemin.',
          parts: [
            { id: 'pile', t: 'battery', p: 'A', m: 'B', V: 4.5, label: 'Pile' },
            { id: 'S1', t: 'switch', a: 'A', b: 'C', label: 'Inter 1' },
            { id: 'w1', t: 'wire', a: 'C', b: 'D' },
            { id: 'S2', t: 'switch', a: 'D', b: 'E', label: 'Inter 2' },
            { id: 'L', t: 'lamp', a: 'E', b: 'F', Vn: 4.5, P: 2, label: 'Ampoule' },
            { id: 'w3', t: 'wire', a: 'F', b: 'B' }
          ]
        },
        text: [
          'Le courant ne circule que s’il peut faire un tour complet : de la pile, à travers l’ampoule, et retour à la pile.',
          'C’est un circuit fermé, comme une piste de course sans coupure.',
          'Une seule coupure, n’importe où, et tout s’arrête : le circuit est ouvert.'
        ],
        retenir: 'Pas de boucle complète, pas de courant.',
        ex: [
          { t: 'action', q: 'Allume l’ampoule.', check: s => s.lit('L'), hint: 'Les deux interrupteurs doivent être fermés : il faut un tour complet.', sol: [['tap', 'S1'], ['tap', 'S2']], why: 'Les deux interrupteurs fermés : la boucle est complète.' },
          { t: 'qcm', q: 'Inter 1 fermé, Inter 2 ouvert : que se passe-t-il ?', choices: ['L’ampoule brille à moitié', 'L’ampoule est éteinte', 'L’ampoule brille fort', 'La pile se décharge quand même'], answer: 1, why: 'Une seule coupure suffit à ouvrir le circuit : plus aucun courant.' },
          { t: 'match', q: 'Associe.', pairs: [['Circuit fermé', 'Le courant passe'], ['Circuit ouvert', 'Le courant ne passe pas'], ['Fil coupé', 'Circuit ouvert']], why: 'Ouvert = coupé, fermé = tour complet.' }
        ]
      },
      {
        id: 'tension', title: 'La tension (en volts)',
        scene: {
          type: 'circuit', nodes: N, iref: 0.5, tip: 'Fais glisser le curseur : plus de tension, plus de « pression ».',
          parts: [
            { id: 'pile', t: 'battery', p: 'A', m: 'B', V: 3, label: 'Source' },
            { id: 'w1', t: 'wire', a: 'A', b: 'E' },
            { id: 'L', t: 'lamp', a: 'E', b: 'F', Vn: 12, P: 6, label: 'Ampoule 12 V' },
            { id: 'w3', t: 'wire', a: 'F', b: 'B' }
          ],
          controls: [{ id: 'V', label: 'Tension de la source', min: 0, max: 12, step: 0.5, value: 3, unit: 'V', target: ['pile', 'V'] }],
          hud: [{ label: 'U', of: 'L', q: 'U', unit: 'V', d: 1 }]
        },
        text: [
          'La tension, c’est la pression de l’eau dans un tuyau.',
          'Plus elle est forte, plus elle pousse les électrons.',
          'Elle se mesure en volts (V) : 1,5 V pour une pile, 230 V pour une prise.',
          'Chaque appareil est fait pour une tension précise.'
        ],
        retenir: 'La tension (V) pousse les électrons, comme la pression pousse l’eau.',
        ex: [
          { t: 'action', q: 'Règle la tension pour que l’ampoule 12 V brille normalement.', check: s => Math.abs(s.V - 12) < 0.3 && s.lit('L'), hint: 'Une ampoule 12 V veut 12 V : pousse le curseur à 12.', sol: [['set', 'V', 12]], why: 'À sa tension nominale, l’ampoule donne sa pleine lumière.' },
          { t: 'calc', q: 'On met 4 piles de 1,5 V bout à bout. Quelle tension obtient-on ?', answer: 6, unit: 'V', why: '4 × 1,5 V = 6 V : en série, les tensions s’additionnent.' },
          { t: 'qcm', q: 'Quelle est la tension d’une prise en France ?', choices: ['12 V', '110 V', '230 V', '400 V'], answer: 2, why: 'Une prise domestique délivre 230 V (monophasé).' }
        ]
      },
      {
        id: 'intensite', title: 'L’intensité (en ampères)',
        scene: {
          type: 'circuit', nodes: N, iref: 1, tip: 'Choisis une ampoule plus ou moins puissante et regarde l’ampèremètre.',
          parts: [
            { id: 'pile', t: 'battery', p: 'A', m: 'B', V: 12, label: 'Batterie 12 V' },
            { id: 'A1', t: 'ammeter', a: 'A', b: 'D', label: 'Ampèremètre' },
            { id: 'w2', t: 'wire', a: 'D', b: 'E' },
            { id: 'L', t: 'lamp', a: 'E', b: 'F', Vn: 12, P: 6, label: 'Ampoule' },
            { id: 'w3', t: 'wire', a: 'F', b: 'B' }
          ],
          controls: [{ id: 'P', label: 'Puissance de l’ampoule', min: 3, max: 24, step: 3, value: 6, unit: 'W', target: ['L', 'P'] }],
          hud: [{ label: 'I', of: 'A1', q: 'I', unit: 'A', d: 2 }]
        },
        text: [
          'L’intensité, c’est le débit : combien d’électrons passent chaque seconde.',
          'Elle se mesure en ampères (A), avec un ampèremètre placé sur le chemin du courant.',
          'Un appareil puissant demande une grosse intensité : les points bleus vont plus vite.'
        ],
        retenir: 'L’intensité (A) est le débit d’électrons ; I = P ÷ U.',
        ex: [
          { t: 'action', q: 'Règle l’ampoule pour que l’intensité soit de 1 A.', check: s => Math.abs(s.I('A1') - 1) < 0.06, hint: 'I = P ÷ U : il faut P = 1 A × 12 V.', sol: [['set', 'P', 12]], why: '12 W ÷ 12 V = 1 A.' },
          { t: 'calc', q: 'Un radiateur de 2 300 W sur 230 V : combien d’ampères ?', answer: 10, unit: 'A', why: 'I = P ÷ U = 2 300 ÷ 230 = 10 A.' },
          { t: 'qcm', q: 'Comment branche-t-on un ampèremètre ?', choices: ['Sur le chemin du courant (en série)', 'Aux deux bornes de l’appareil (en parallèle)', 'Sur la terre', 'N’importe comment'], answer: 0, why: 'Pour compter les électrons qui passent, l’ampèremètre doit être sur leur chemin.' }
        ]
      },
      {
        id: 'ohm', title: 'La résistance et la loi d’Ohm',
        scene: {
          type: 'circuit', nodes: N, iref: 1, tip: 'Change la résistance : elle freine les électrons.',
          parts: [
            { id: 'pile', t: 'battery', p: 'A', m: 'B', V: 12, label: 'Source' },
            { id: 'A1', t: 'ammeter', a: 'A', b: 'D', label: 'Ampèremètre' },
            { id: 'w2', t: 'wire', a: 'D', b: 'E' },
            { id: 'R', t: 'res', a: 'E', b: 'F', R: 12, label: 'Résistance' },
            { id: 'w3', t: 'wire', a: 'F', b: 'B' }
          ],
          controls: [
            { id: 'V', label: 'Tension U', min: 0, max: 24, step: 1, value: 12, unit: 'V', target: ['pile', 'V'] },
            { id: 'Rv', label: 'Résistance R', min: 2, max: 48, step: 1, value: 12, unit: 'Ω', target: ['R', 'R'] }
          ],
          hud: [{ label: 'U', of: 'R', q: 'U', unit: 'V', d: 1 }, { label: 'R', of: 'R', q: 'R', unit: 'Ω', d: 0 }, { label: 'I', of: 'A1', q: 'I', unit: 'A', d: 2 }]
        },
        text: [
          'La résistance freine le courant, comme un tuyau étroit freine l’eau.',
          'Elle se mesure en ohms (Ω).',
          'La loi d’Ohm relie les trois : U = R × I, donc I = U ÷ R.'
        ],
        retenir: 'U = R × I : plus de résistance, moins de courant.',
        ex: [
          { t: 'action', q: 'Avec U = 12 V, obtiens un courant de 2 A.', check: s => Math.abs(s.V - 12) < 0.01 && Math.abs(s.I('A1') - 2) < 0.08, hint: 'R = U ÷ I = 12 ÷ 2.', sol: [['set', 'Rv', 6]], why: 'R = 12 ÷ 2 = 6 Ω.' },
          { t: 'calc', q: 'U = 230 V et R = 46 Ω. Combien d’ampères ?', answer: 5, unit: 'A', why: 'I = U ÷ R = 230 ÷ 46 = 5 A.' },
          { t: 'qcm', q: 'Si la résistance double (même tension), le courant…', choices: ['double', 'est divisé par deux', 'ne change pas', 's’annule'], answer: 1, why: 'I = U ÷ R : si R double, I est divisé par deux.' }
        ]
      },
      {
        id: 'energie', title: 'Puissance, énergie, kWh et facture',
        scene: { type: 'energy', price: 0.2, tip: 'Choisis un appareil et une durée : le compteur tourne.' },
        text: [
          'La puissance (W), c’est la force de l’appareil à un instant : P = U × I.',
          'L’énergie, c’est la puissance multipliée par le temps : 1 000 W pendant 1 h = 1 kWh.',
          'Ta facture compte des kWh, comme un compteur d’eau compte des litres.'
        ],
        retenir: 'kWh = puissance en kW × heures ; c’est ce que tu paies.',
        ex: [
          { t: 'action', q: 'Affiche le coût d’un radiateur 1 000 W allumé 5 heures.', check: s => s.app === 'radiateur' && Math.abs(s.hours - 5) < 0.01, hint: 'Choisis le radiateur puis règle la durée sur 5 h.', sol: [['set', 'app', 'radiateur'], ['set', 'hours', 5]], why: '1 kW × 5 h = 5 kWh, soit environ 1 € à 0,20 €/kWh.' },
          { t: 'calc', q: 'Four 3 000 W sur 230 V : combien d’ampères ? (arrondi au dixième)', answer: 13.04, tol: 0.1, unit: 'A', d: 1, why: 'I = 3 000 ÷ 230 ≈ 13,0 A.' },
          { t: 'calc', q: 'Bouilloire 2 000 W utilisée 30 minutes : combien de kWh ?', answer: 1, unit: 'kWh', why: '2 kW × 0,5 h = 1 kWh.' }
        ]
      }
    ],
    exam: [
      { t: 'qcm', q: 'Quelle unité mesure l’énergie facturée ?', choices: ['Le volt', 'L’ampère', 'Le kilowattheure', 'L’ohm'], answer: 2, why: 'Le fournisseur facture l’énergie en kWh.' },
      { t: 'qcm', q: 'Quelle formule donne la puissance ?', choices: ['P = U × I', 'P = U ÷ I', 'P = R ÷ U', 'P = I ÷ U'], answer: 0, why: 'La puissance est le produit de la tension par l’intensité.' },
      { t: 'calc', q: 'Une ampoule de 10 W reste allumée 100 heures. Combien de kWh ?', answer: 1, unit: 'kWh', why: '0,01 kW × 100 h = 1 kWh.' },
      { t: 'calc', q: 'U = 12 V, I = 3 A. Quelle résistance ?', answer: 4, unit: 'Ω', why: 'R = U ÷ I = 12 ÷ 3 = 4 Ω.' },
      { t: 'qcm', q: 'L’analogie de l’eau : l’intensité correspond…', choices: ['à la pression', 'au débit', 'à la couleur du tuyau', 'à la longueur du tuyau'], answer: 1, why: 'Le débit d’eau ↔ l’intensité ; la pression ↔ la tension.' },
      { t: 'calc', q: 'Plaque de cuisson 7 200 W sur 230 V : combien d’ampères ? (arrondi à l’unité)', answer: 31.3, tol: 0.5, unit: 'A', d: 0, why: '7 200 ÷ 230 ≈ 31 A.' },
      { t: 'order', q: 'Range du plus petit au plus grand.', items: ['1 W', '1 kW', '1 MW'], why: '1 kW = 1 000 W ; 1 MW = 1 000 kW.' }
    ]
  });
})();
