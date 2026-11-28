/* Plomberie — P1 Bases */
(function () {
  const box = (txt, c) => `<rect x="-24" y="-16" width="48" height="30" rx="5" fill="${c || '#fff'}" stroke="#14140f" stroke-width="2"/><text y="4" text-anchor="middle" style="font:700 10px sans-serif" fill="#14140f">${txt}</text>`;
  const vanne = c => `<rect x="-12" y="-12" width="24" height="24" rx="4" fill="#4fc3f7" stroke="#14140f" stroke-width="2"/><rect x="-20" y="-22" width="40" height="7" rx="3" fill="${c}"/>`;
  const ARRIVEE = [
    { id: 'reseau', label: 'Réseau public', info: 'la canalisation de la rue, sous pression.', svg: '<path d="M-20 10 L0 -18 L20 10 Z" fill="#9aa0a6" stroke="#14140f" stroke-width="2"/>' },
    { id: 'avant', label: 'Robinet avant compteur', info: 'côté réseau : en principe manœuvré par le service des eaux.', svg: vanne('#2e6fd8') },
    { id: 'compteur', label: 'Compteur', info: 'compte les m³ consommés (1 m³ = 1 000 L).', svg: box('m³', '#c8f08f') },
    { id: 'arret', label: 'Robinet d’arrêt général', info: 'après le compteur : c’est TON robinet pour couper toute l’eau de la maison.', svg: vanne('#e5372c'), cut: true },
    { id: 'reducteur', label: 'Réducteur de pression', info: 'abaisse la pression (vers 3 bar) pour protéger tuyaux et appareils.', svg: box('3 bar') },
    { id: 'maison', label: 'Distribution', info: 'les tuyaux vers les robinets et appareils.', svg: '<path d="M-18 8 L-18 -6 L0 -20 L18 -6 L18 8 Z" fill="#fff" stroke="#14140f" stroke-width="2"/>' }
  ];

  CC.addModule({
    id: 'plomb-p1', track: 'plomb', num: 'P1', title: 'Les bases',
    lessons: [
      {
        id: 'pression', title: 'Pression et débit',
        scene: { type: 'pressure', P: 2, open: 40, tip: 'Règle la pression du réseau et l’ouverture du robinet.' },
        text: [
          'La pression, c’est la force qui pousse l’eau dans les tuyaux ; elle se mesure en bar.',
          'Le débit, c’est la quantité d’eau qui sort ; il se mesure en litres par minute.',
          'Plus de pression ou un robinet plus ouvert donnent plus de débit.',
          'Dans une maison, on vise environ 3 bar : au-delà, un réducteur de pression est conseillé.'
        ],
        retenir: 'Pression (bar) = la poussée ; débit (L/min) = la quantité.',
        ex: [
          { t: 'action', q: 'Obtiens un débit d’environ 12 L/min.', check: s => Math.abs(s.Q - 12) <= 0.6, hint: 'À 3 bar, ouvre le robinet en grand.', sol: [['set', 'P', 3], ['set', 'open', 100]], why: '3 bar et robinet grand ouvert : environ 12 L/min dans cette animation.' },
          { t: 'calc', q: 'Un seau de 10 L se remplit en 50 secondes. Débit en L/min ?', answer: 12, unit: 'L/min', why: '10 L en 50 s = 0,2 L/s ; × 60 = 12 L/min.' },
          { t: 'calc', q: '1 bar ≈ 10 m de hauteur d’eau. Un château d’eau 30 m plus haut que ton robinet donne environ combien de bar ?', answer: 3, unit: 'bar', why: '30 m ÷ 10 = 3 bar (sans compter les pertes).' }
        ]
      },
      {
        id: 'arrivee', title: 'L’arrivée d’eau',
        scene: { type: 'chain', kind: 'drop', items: ARRIVEE, tip: 'Touche chaque élément, de la rue jusqu’à la maison.' },
        text: [
          'L’eau arrive du réseau, passe le compteur, puis le robinet d’arrêt général qui coupe toute la maison.',
          'Un réducteur de pression protège l’installation quand le réseau pousse trop fort.',
          'Avant toute intervention, on coupe le robinet d’arrêt : c’est le geste n° 1, comme couper le disjoncteur.'
        ],
        retenir: 'Fuite ou travaux : d’abord fermer le robinet d’arrêt général, après le compteur.',
        ex: [
          { t: 'action', q: 'Une fuite ! Coupe l’eau de toute la maison avec TON robinet.', check: s => s.open.arret && !s.flowing, hint: 'C’est le robinet rouge, juste après le compteur.', sol: [['tap', 'arret']], why: 'Le robinet d’arrêt général, après le compteur, coupe toute l’installation.' },
          { t: 'order', q: 'Remets dans l’ordre, depuis la rue.', items: ['Réseau public', 'Compteur', 'Robinet d’arrêt général', 'Réducteur de pression', 'Robinets de la maison'], why: 'On suit le chemin de l’eau.' },
          { t: 'calc', q: 'Le compteur passe de 1 250 m³ à 1 262 m³ en un mois. Combien de litres ?', answer: 12000, unit: 'L', why: '12 m³ × 1 000 = 12 000 L.' }
        ]
      },
      {
        id: 'gravite', title: 'L’évacuation par gravité et la pente',
        scene: { type: 'slope', tip: 'Les eaux usées ne sont pas poussées : elles descendent. Règle la pente.' },
        text: [
          'L’eau propre arrive sous pression, mais l’eau sale repart seule, en descendant : c’est la gravité.',
          'Le tuyau d’évacuation doit donc toujours descendre, avec une pente régulière.',
          'On vise 1 à 3 cm par mètre : trop faible, ça stagne et ça bouche ; trop forte, l’eau file sans emporter les déchets.'
        ],
        retenir: 'Évacuation : pente de 1 à 3 cm par mètre, toujours vers le bas.',
        ex: [
          { t: 'action', q: 'Donne au tuyau une bonne pente.', check: s => s.verdict === 'ok', hint: 'Entre 1 et 3 cm par mètre.', sol: [['set', 'slope', 2]], why: '2 cm/m : l’eau et les déchets partent ensemble.' },
          { t: 'calc', q: 'Tuyau de 4 m avec une pente de 2 cm/m : de combien de cm descend-il ?', answer: 8, unit: 'cm', why: '4 × 2 = 8 cm de dénivelé.' },
          { t: 'qcm', q: 'Pourquoi l’évacuation n’a-t-elle pas besoin de pompe dans une maison ordinaire ?', choices: ['Parce que l’eau est sous pression', 'Parce qu’elle descend par gravité', 'Parce que le compteur la pousse', 'Parce que le siphon aspire'], answer: 1, why: 'Les eaux usées s’écoulent par gravité, grâce à la pente.' }
        ]
      },
      {
        id: 'eauchaude', title: 'La production d’eau chaude',
        scene: { type: 'heater', mode: 'prod', thermo: 40, T: 20, tip: 'L’eau froide entre en bas, l’eau chaude sort en haut.' },
        text: [
          'Un chauffe-eau à accumulation (cumulus) chauffe une réserve d’eau avec une résistance, souvent la nuit en heures creuses.',
          'L’eau froide entre en bas ; l’eau chaude, plus légère, monte et sort en haut.',
          'Pour limiter les légionelles (bactéries), l’eau doit atteindre au moins 55 °C dans le ballon.',
          'Autres solutions : chaudière gaz, chauffe-eau thermodynamique, chauffe-eau instantané.'
        ],
        retenir: 'Cumulus : froid en bas, chaud en haut ; 55 °C minimum contre les légionelles.',
        ex: [
          { t: 'action', q: 'Règle le thermostat pour limiter les légionelles sans gaspiller (entre 55 et 60 °C).', check: s => s.thermo >= 55 && s.thermo <= 60, hint: 'Monte le thermostat à 55 ou 60 °C.', sol: [['set', 'thermo', 55]], why: '55 à 60 °C : assez chaud contre les bactéries, sans excès.' },
          { t: 'qcm', q: 'Pourquoi l’eau chaude sort-elle par le haut du ballon ?', choices: ['Parce que la résistance est en haut', 'Parce que l’eau chaude est plus légère et monte', 'C’est un hasard', 'Pour faire joli'], answer: 1, why: 'L’eau chaude, moins dense, s’accumule en haut.' },
          { t: 'match', q: 'Associe l’appareil à son principe.', pairs: [['Cumulus électrique', 'Réserve chauffée par une résistance'], ['Chauffe-eau thermodynamique', 'Pompe à chaleur qui prend les calories de l’air'], ['Chauffe-eau instantané', 'Chauffe seulement quand on ouvre']], why: 'Accumulation, pompe à chaleur ou instantané.' }
        ]
      },
      {
        id: 'belier', title: 'Le coup de bélier',
        scene: { type: 'hammer', tip: 'Ferme le robinet brusquement, puis essaie avec un anti-bélier.' },
        text: [
          'L’eau qui circule est lourde : si on l’arrête net, elle « tape » dans les tuyaux.',
          'Ce choc, le coup de bélier, fait un bruit sec et peut abîmer joints et raccords.',
          'On le calme avec un anti-bélier, un petit amortisseur posé près de l’appareil, et avec un réducteur de pression.'
        ],
        retenir: 'Fermeture brusque = coup de bélier ; l’anti-bélier l’amortit.',
        ex: [
          { t: 'action', q: 'Ferme le robinet brusquement, mais sans coup de bélier.', check: s => s.closed && s.speed === 'rapide' && s.peak < 6, hint: 'Installe l’anti-bélier, puis ferme.', sol: [['set', 'ab', 1], ['set', 'close', 'go']], why: 'L’anti-bélier absorbe le pic de pression.' },
          { t: 'qcm', q: 'Quels appareils provoquent souvent des coups de bélier ?', choices: ['Ceux à fermeture brusque : lave-linge, mitigeurs', 'Les radiateurs électriques', 'Les ampoules', 'Les siphons'], answer: 0, why: 'Les électrovannes des machines ferment très vite.' },
          { t: 'qcm', q: 'Où place-t-on l’anti-bélier ?', choices: ['Sur l’évacuation', 'Au plus près de l’appareil qui ferme brusquement', 'Sur le compteur électrique', 'Dans le siphon'], answer: 1, why: 'Il amortit le choc là où il naît.' }
        ]
      }
    ],
    exam: [
      { t: 'qcm', q: 'En quelle unité mesure-t-on la pression de l’eau ?', choices: ['En litres', 'En bar', 'En degrés', 'En watts'], answer: 1, why: 'La pression s’exprime en bar.' },
      { t: 'qcm', q: 'Au-dessus de quelle pression conseille-t-on un réducteur ?', choices: ['1 bar', '3 bar', '10 bar', 'Jamais'], answer: 1, why: 'On vise environ 3 bar dans le logement.' },
      { t: 'qcm', q: 'Quel est le premier geste en cas de fuite ?', choices: ['Appeler un ami', 'Fermer le robinet d’arrêt général', 'Ouvrir tous les robinets', 'Couper le chauffage'], answer: 1, why: 'On stoppe l’arrivée d’eau.' },
      { t: 'calc', q: 'Tuyau de 3 m, pente de 1 cm/m : dénivelé en cm ?', answer: 3, unit: 'cm', why: '3 × 1 = 3 cm.' },
      { t: 'calc', q: '1 m³ = combien de litres ?', answer: 1000, unit: 'L', why: '1 m³ = 1 000 L.' },
      { t: 'qcm', q: 'Quelle température minimale vise-t-on dans le ballon contre les légionelles ?', choices: ['30 °C', '40 °C', '55 °C', '90 °C'], answer: 2, why: 'Au moins 55 °C.' }
    ]
  });
})();
