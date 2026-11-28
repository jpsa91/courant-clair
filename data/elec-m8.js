/* Électricité — M8 Dépannage et normes */
(function () {
  const TAB = (extra) => [
    { id: 'ID1', label: 'Inter diff 1', cal: 40, kind: 'A', items: [{ id: 'ecl1', label: 'Éclairage|séjour', cal: 16, room: 'sej' }, { id: 'pr1', label: 'Prises|séjour', cal: 20, room: 'sej2' }, { id: 'four', label: 'Four', cal: 20, room: 'cui' }, { id: 'plaque', label: 'Plaque', cal: 32, room: 'cui' }] },
    { id: 'ID2', label: 'Inter diff 2', cal: 40, kind: 'A', items: [{ id: 'ecl2', label: 'Éclairage|chambres', cal: 16, room: 'ch' }, { id: 'pr2', label: 'Prises|chambres', cal: 20, room: 'ch2' }, { id: 'll', label: 'Lave-|linge', cal: 20, room: 'bua' }, { id: 'ce', label: 'Chauffe-|eau', cal: 20, room: 'cel' }] }
  ];
  const ROOMS = [{ id: 'sej', label: 'Séjour' }, { id: 'cui', label: 'Cuisine' }, { id: 'ch', label: 'Chambres' }, { id: 'bua', label: 'Buanderie' }, { id: 'cel', label: 'Cellier' }];
  const OV = { Na: [30, 190], Pa: [30, 40], Q: [90, 40], X1: [140, 40], X2: [205, 40], X3: [270, 40], X4: [330, 40], Y1: [140, 190], Y2: [205, 190], Y3: [270, 190], Y4: [330, 190] };
  const LIGNE = { N: [30, 190], P: [30, 50], A: [110, 50], B: [220, 50], C: [310, 50], D: [310, 190] };
  const box = (txt, c) => `<rect x="-24" y="-16" width="48" height="30" rx="5" fill="${c || '#fff'}" stroke="#14140f" stroke-width="2"/><text y="4" text-anchor="middle" style="font:700 10px sans-serif" fill="#14140f">${txt}</text>`;

  CC.addModule({
    id: 'elec-m8', track: 'elec', num: 'M8', title: 'Dépannage et normes',
    lessons: [
      {
        id: 'methode', title: 'La méthode de diagnostic',
        scene: { type: 'panel', rows: TAB(), rooms: ROOMS, faults: { tripped: ['ecl2'] }, tip: 'Symptôme : plus de lumière dans les chambres. Regarde le tableau.' },
        text: [
          'Une panne se cherche avec méthode, pas au hasard.',
          'D’abord on observe : qu’est-ce qui ne marche plus, depuis quand, après quel geste ?',
          'Ensuite on regarde le tableau : un levier baissé raconte déjà beaucoup.',
          'On isole le circuit, on cherche la cause, on répare hors tension, puis on teste.'
        ],
        retenir: 'Observer, regarder le tableau, isoler, chercher la cause, réparer hors tension, tester.',
        ex: [
          { t: 'action', q: 'Rétablis la lumière dans les chambres.', check: s => s.live('ecl2'), hint: 'Un disjoncteur a son levier baissé (rouge) : touche-le pour le réarmer.', sol: [['tap', 'ecl2']], why: 'Le disjoncteur réarmé tient : c’était peut-être une ampoule en fin de vie (court-circuit bref).' },
          { t: 'order', q: 'Remets la méthode dans l’ordre.', items: ['Observer le symptôme', 'Regarder le tableau', 'Isoler le circuit en cause', 'Chercher et réparer la cause hors tension', 'Remettre sous tension et tester'], why: 'Du plus simple au plus précis, toujours en sécurité.' },
          { t: 'qcm', q: 'Un disjoncteur ressaute aussitôt après réarmement. Que faire ?', choices: ['Le bloquer avec du scotch', 'Le laisser coupé et chercher la cause', 'Mettre un calibre plus gros', 'Réarmer dix fois'], answer: 1, why: 'Il protège : s’il ressaute, un défaut est toujours là.' }
        ]
      },
      {
        id: 'diffsaute', title: 'Le différentiel saute',
        scene: { type: 'panel', rows: TAB(), rooms: ROOMS, faults: { tripped: ['ID2'], leak: 'll' }, tip: 'Le différentiel 2 a sauté. Réarme-le… et s’il ressaute, cherche le coupable.' },
        text: [
          'Un différentiel qui saute signale une fuite de courant sur un des circuits de sa rangée.',
          'Méthode : on baisse tous les disjoncteurs de la rangée, on réarme le différentiel, puis on remonte les disjoncteurs un par un.',
          'Celui qui fait sauter le différentiel désigne le circuit en défaut : on le laisse coupé.',
          'Causes fréquentes : humidité dans une boîte ou une prise extérieure, appareil (lave-linge, chauffe-eau) en défaut.'
        ],
        retenir: 'Tout baisser, réarmer le différentiel, remonter un par un : le coupable se dénonce.',
        ex: [
          { t: 'action', q: 'Trouve le circuit en défaut et remets en service tous les autres circuits de la rangée 2.', check: s => s.live('ID2') && s.live('ecl2') && s.live('pr2') && s.live('ce') && !s.live('ll'), hint: 'Baisse les 4 disjoncteurs de la rangée 2, réarme le différentiel, puis remonte-les un par un.', sol: [['tap', 'll'], ['tap', 'ID2']], why: 'Le lave-linge fuit : on le laisse coupé et on fait vérifier l’appareil.' },
          { t: 'qcm', q: 'Le différentiel saute dès qu’on branche le lave-linge, sur n’importe quelle prise. Le défaut vient probablement…', choices: ['du tableau', 'du lave-linge', 'du compteur', 'de l’éclairage'], answer: 1, why: 'Le défaut suit l’appareil : c’est lui qui fuit.' },
          { t: 'match', q: 'Associe le symptôme à la cause probable.', pairs: [['Saute quand il pleut', 'Humidité dans une prise extérieure'], ['Saute au lancement du lave-linge', 'Fuite dans l’appareil'], ['Ne réarme plus même tout baissé', 'Défaut en amont ou appareil défectueux']], why: 'Le moment du déclenchement oriente la recherche.' }
        ]
      },
      {
        id: 'disjsaute', title: 'Le disjoncteur saute',
        scene: {
          type: 'circuit', nodes: OV, iref: 6, ac: true, thermalK: 3, vb: '0 0 360 225',
          tip: 'Le disjoncteur a sauté avec les trois appareils allumés.',
          parts: [
            { id: 'src', t: 'ac', a: 'Na', b: 'Pa', V: 230, label: '230 V', labelPos: 'right' },
            { id: 'Q', t: 'breaker', a: 'Pa', b: 'Q', In: 16, curve: 'C', label: 'Disjoncteur', tripped: true },
            { id: 'w1', t: 'wire', a: 'Q', b: 'X1' }, { id: 'w2', t: 'wire', a: 'X1', b: 'X2' }, { id: 'w3', t: 'wire', a: 'X2', b: 'X3' },
            { id: 'rad', t: 'load', a: 'X1', b: 'Y1', P: 2000, on: true },
            { id: 'bou', t: 'load', a: 'X2', b: 'Y2', P: 2200, on: true },
            { id: 'fer', t: 'load', a: 'X3', b: 'Y3', P: 1500, on: true },
            { id: 'v2', t: 'wire', a: 'Y3', b: 'Y2' }, { id: 'v3', t: 'wire', a: 'Y2', b: 'Y1' }, { id: 'v4', t: 'wire', a: 'Y1', b: 'Na' }
          ],
          deco: [{ icon: 'radiateur', x: 140, y: 72, s: .7 }, { icon: 'bouilloire', x: 205, y: 72, s: .7 }, { text: 'Fer', x: 270, y: 76 },
            { text: '2 000 W', x: 140, y: 212 }, { text: '2 200 W', x: 205, y: 212 }, { text: '1 500 W', x: 270, y: 212 }],
          hud: [{ label: 'I', of: 'Q', q: 'I', unit: 'A', d: 1 }, { fn: s => s.parts.Q.tripped ? 'DISJONCTÉ' : 'Calibre 16 A' }]
        },
        text: [
          'Un disjoncteur qui saute après quelques secondes ou minutes : surcharge, trop d’appareils sur le circuit.',
          'Un disjoncteur qui saute instantanément, même seul : court-circuit (fil abîmé, appareil défectueux, ampoule qui claque).',
          'On ne remplace jamais un disjoncteur par un calibre plus gros : on supprime la cause.'
        ],
        retenir: 'Saute après un moment = surcharge ; saute à l’instant = court-circuit.',
        ex: [
          { t: 'action', q: 'Garde le radiateur en marche et remets le courant sans surcharge.', check: s => !s.parts.Q.tripped && s.on('Q') && s.on('rad') && s.I('Q') < 16, hint: 'Éteins des appareils pour rester sous 16 A, puis réarme le disjoncteur (touche-le).', sol: [['tap', 'bou'], ['tap', 'fer'], ['tap', 'Q']], why: 'Radiateur seul ≈ 8,7 A : le disjoncteur tient.' },
          { t: 'qcm', q: 'Le disjoncteur saute à l’instant où l’on branche une vieille lampe, même seule. C’est…', choices: ['une surcharge', 'un court-circuit dans la lampe', 'une fuite d’eau', 'normal'], answer: 1, why: 'Coupure instantanée = court-circuit : la lampe est à réparer ou à jeter.' },
          { t: 'qcm', q: 'Le disjoncteur 16 A d’une chambre saute souvent. Peut-on mettre un 32 A ?', choices: ['Oui', 'Non : le câble ne serait plus protégé', 'Oui si on met une multiprise', 'Oui en hiver'], answer: 1, why: 'Le calibre protège le câble : on répartit les appareils sur d’autres circuits.' }
        ]
      },
      {
        id: 'plusrien', title: 'Prise ou lampe qui ne marche plus',
        scene: {
          type: 'circuit', nodes: LIGNE, ac: true, iref: 0.3, probe: ['A', 'B', 'C', 'D'], pickAll: true,
          tip: 'Touche les points jaunes pour mesurer la tension, puis touche le fil coupé pour le réparer.',
          parts: [
            { id: 'src', t: 'ac', a: 'N', b: 'P', label: '230 V' },
            { id: 'w1', t: 'wire', a: 'P', b: 'A' },
            { id: 'w2', t: 'wire', a: 'A', b: 'B', fault: true },
            { id: 'w3', t: 'wire', a: 'B', b: 'C' },
            { id: 'L', t: 'lamp', a: 'C', b: 'D', Vn: 230, P: 60, label: 'Lampe' },
            { id: 'w4', t: 'wire', a: 'D', b: 'N' }
          ],
          deco: [{ text: 'A', x: 110, y: 36 }, { text: 'B', x: 220, y: 36 }, { text: 'C', x: 310, y: 36 }, { text: 'D', x: 296, y: 206 }]
        },
        text: [
          'Si une seule prise ou lampe ne marche plus, alors que le disjoncteur est armé : on cherche une coupure sur le chemin.',
          'On vérifie d’abord l’appareil (ampoule, autre prise), puis les connexions.',
          'Avec un testeur, la tension est présente jusqu’à la coupure, puis disparaît : la panne est entre les deux.'
        ],
        retenir: 'La coupure est entre le dernier point où il y a de la tension et le premier où il n’y en a plus.',
        ex: [
          { t: 'action', q: 'Mesure, trouve le fil coupé et répare-le.', check: s => s.has('repaired:w2') && s.lit('L'), hint: 'Le point A a 230 V, le point B n’en a pas : le défaut est entre A et B.', sol: [['tap', 'node:A'], ['tap', 'node:B'], ['tap', 'w2']], why: 'La tension s’arrêtait entre A et B : le fil A–B était coupé.' },
          { t: 'order', q: 'Une lampe ne s’allume plus : que vérifier, dans l’ordre ?', items: ['Changer l’ampoule', 'Regarder le disjoncteur du circuit', 'Couper et vérifier l’absence de tension', 'Contrôler les connexions'], why: 'Du plus simple au plus technique, et en sécurité.' },
          { t: 'qcm', q: 'Point A : 230 V, point B : 0 V. Où est la panne ?', choices: ['Avant A', 'Entre A et B', 'Après B', 'Dans le compteur'], answer: 1, why: 'La tension disparaît entre A et B.' }
        ]
      },
      {
        id: 'normes', title: 'La NF C 15-100 et le Consuel',
        scene: {
          type: 'chain', tip: 'Touche chaque étape d’une installation neuve.',
          items: [
            { id: 'norme', label: 'Travaux NF C 15-100', info: 'la norme française des installations électriques basse tension des logements (version de 2024).', svg: box('NF C|15-100'.replace('|', ' ')) },
            { id: 'attestation', label: 'Attestation Consuel', info: 'attestation de conformité visée par le Consuel : nécessaire pour faire mettre en service une installation neuve ou entièrement rénovée.', svg: box('CONSUEL', '#c8f08f') },
            { id: 'mise', label: 'Mise en service', info: 'le distributeur met l’installation sous tension, sur présentation de l’attestation.', svg: '<circle r="13" fill="url(#glow)"/><circle r="7" fill="#fff" stroke="#14140f" stroke-width="2"/>' }
          ]
        },
        text: [
          'La NF C 15-100 fixe les règles de sécurité des installations électriques des logements ; sa version 2024 remplace celle de 2015.',
          'Pour une installation neuve ou entièrement rénovée, il faut une attestation de conformité visée par le Consuel.',
          'Sans elle, le distributeur ne met pas l’installation en service.'
        ],
        retenir: 'Installation neuve : NF C 15-100 + attestation Consuel avant la mise en service.',
        ex: [
          { t: 'action', q: 'Touche le document sans lequel le distributeur ne met pas le courant.', check: s => s.pick === 'attestation', hint: 'C’est l’étape du milieu.', sol: [['tap', 'attestation']], why: 'L’attestation Consuel prouve la conformité de l’installation neuve.' },
          { t: 'order', q: 'Installation neuve : remets dans l’ordre.', items: ['Réaliser les travaux selon la NF C 15-100', 'Obtenir l’attestation de conformité Consuel', 'Demander la mise en service'], why: 'La conformité est vérifiée avant la mise sous tension.' },
          { t: 'qcm', q: 'Que fixe la NF C 15-100 ?', choices: ['Le prix de l’électricité', 'Les règles des installations électriques des logements', 'Les horaires des électriciens', 'La couleur des tableaux'], answer: 1, why: 'C’est la norme de référence des installations basse tension.' }
        ]
      }
    ],
    exam: [
      { t: 'qcm', q: 'Un différentiel saute. Première chose à faire pour trouver le circuit fautif ?', choices: ['Baisser tous les disjoncteurs de sa rangée', 'Changer le différentiel', 'Appeler le distributeur', 'Débrancher le compteur'], answer: 0, why: 'On repart de zéro, puis on remonte un par un.' },
      { t: 'qcm', q: 'Un disjoncteur saute après 10 minutes de chauffage et de four ensemble. C’est…', choices: ['un court-circuit', 'une surcharge', 'une fuite à la terre', 'une coupure réseau'], answer: 1, why: 'Déclenchement retardé = thermique = surcharge.' },
      { t: 'qcm', q: 'Toute la maison est coupée et le disjoncteur de branchement est baissé. Ça peut venir…', choices: ['d’une fuite importante ou d’un dépassement de puissance', 'd’une ampoule seulement', 'de la box internet', 'jamais'], answer: 0, why: 'Il est différentiel 500 mA et limite la puissance de l’abonnement.' },
      { t: 'qcm', q: 'Qui vise l’attestation de conformité d’une installation neuve ?', choices: ['La mairie', 'Le Consuel', 'Le notaire', 'Le fournisseur d’électricité'], answer: 1, why: 'Le Consuel vise l’attestation de conformité.' },
      { t: 'qcm', q: 'Peut-on intervenir sur une prise en se fiant à l’étiquette du tableau ?', choices: ['Oui', 'Non, on vérifie l’absence de tension au VAT', 'Oui si c’est écrit en rouge', 'Oui le matin'], answer: 1, why: 'Seul le VAT prouve l’absence de tension.' },
      { t: 'calc', q: 'Radiateur 2 000 W seul sur 230 V : intensité ? (au dixième)', answer: 8.7, tol: 0.1, unit: 'A', d: 1, why: '2 000 ÷ 230 ≈ 8,7 A.' }
    ]
  });
})();
