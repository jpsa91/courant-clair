/* Électricité — M7 Le tableau */
(function () {
  const box = (txt, c) => `<rect x="-22" y="-16" width="44" height="30" rx="5" fill="${c || '#fff'}" stroke="#14140f" stroke-width="2"/><text y="4" text-anchor="middle" style="font:700 11px sans-serif" fill="#14140f">${txt}</text>`;
  const CHAINE = [
    { id: 'reseau', label: 'Réseau', info: 'le câble du distributeur (Enedis) dans la rue.', svg: '<path d="M-20 10 L0 -18 L20 10 Z" fill="#9aa0a6" stroke="#14140f" stroke-width="2"/>' },
    { id: 'linky', label: 'Compteur Linky', info: 'il compte les kWh et peut limiter la puissance de l’abonnement.', svg: box('kWh', '#c8f08f') },
    { id: 'agcp', label: 'Disj. de branchement', info: 'appareil général de coupure : coupe toute la maison, différentiel 500 mA, réglé selon l’abonnement.', svg: box('500mA', '#fff'), cut: true },
    { id: 'id', label: 'Différentiels 30 mA', info: 'protègent les personnes, un par rangée.', svg: box('30mA', '#fff6cc') },
    { id: 'divis', label: 'Disjoncteurs', info: 'un par circuit : protègent les câbles.', svg: box('16A', '#fff') },
    { id: 'circuits', label: 'Circuits', info: 'prises, éclairages, appareils de la maison.', svg: '<circle r="13" fill="url(#glow)"/><circle r="7" fill="#fff" stroke="#14140f" stroke-width="2"/>' }
  ];
  const TAB = [
    { id: 'ID1', label: 'Inter diff 1', cal: 40, kind: 'A', items: [{ id: 'ecl1', label: 'Éclairage|séjour', cal: 16, room: 'sej' }, { id: 'pr1', label: 'Prises|séjour', cal: 20, room: 'sej' }, { id: 'four', label: 'Four', cal: 20, room: 'cui' }, { id: 'plaque', label: 'Plaque', cal: 32, room: 'cui' }] },
    { id: 'ID2', label: 'Inter diff 2', cal: 40, kind: 'A', items: [{ id: 'ecl2', label: 'Éclairage|chambres', cal: 16, room: 'ch' }, { id: 'pr2', label: 'Prises|chambres', cal: 20, room: 'ch' }, { id: 'll', label: 'Lave-|linge', cal: 20, room: 'bua' }, { id: 'ce', label: 'Chauffe-|eau', cal: 20, room: 'cel' }] }
  ];
  const ROOMS = [{ id: 'sej', label: 'Séjour' }, { id: 'cui', label: 'Cuisine' }, { id: 'ch', label: 'Chambres' }, { id: 'bua', label: 'Buanderie' }, { id: 'cel', label: 'Cellier' }];
  const sym = (inner) => `<g stroke="#14140f" stroke-width="2.5" fill="none">${inner}</g>`;
  const SYMBOLES = [
    { id: 'prise', label: 'Prise 2P+T', info: 'demi-cercle avec un trait : une prise de courant avec terre.', svg: sym('<path d="M-14 6 A14 14 0 0 1 14 6"/><line x1="-14" y1="6" x2="14" y2="6"/><line x1="0" y1="6" x2="0" y2="20"/><line x1="0" y1="-8" x2="0" y2="-18"/>') },
    { id: 'lampe', label: 'Point lumineux', info: 'cercle barré d’une croix : une lampe.', svg: sym('<circle r="14"/><path d="M-10 -10 L10 10 M-10 10 L10 -10"/>') },
    { id: 'inter', label: 'Interrupteur', info: 'petit cercle et trait incliné : un interrupteur simple.', svg: sym('<circle r="5"/><path d="M4 -4 L18 -18 L22 -14"/>') },
    { id: 'disj', label: 'Disjoncteur', info: 'interrupteur avec une croix : coupe en cas de surintensité.', svg: sym('<path d="M0 20 L0 8 L-12 -10 M0 -12 L0 -20 M-5 -17 L5 -7 M5 -17 L-5 -7"/>') },
    { id: 'diff', label: 'Différentiel', info: 'disjoncteur avec un tore (ovale) : détecte les fuites.', svg: sym('<path d="M0 20 L0 8 L-12 -10 M0 -12 L0 -20"/><ellipse cx="0" cy="12" rx="10" ry="4"/>') },
    { id: 'cable', label: '3 conducteurs', info: 'un trait avec 3 petites barres : trois fils dans la même ligne.', svg: sym('<line x1="-24" y1="0" x2="24" y2="0"/><path d="M-10 8 L-2 -8 M-2 8 L6 -8 M6 8 L14 -8"/>') }
  ];

  CC.addModule({
    id: 'elec-m7', track: 'elec', num: 'M7', title: 'Le tableau',
    lessons: [
      {
        id: 'linky', title: 'Du compteur Linky au disjoncteur de branchement',
        scene: { type: 'chain', items: CHAINE, tip: 'Touche chaque élément pour suivre le courant depuis la rue.' },
        text: [
          'Le courant arrive du réseau, passe par le compteur Linky, puis par le disjoncteur de branchement.',
          'Ce disjoncteur de branchement coupe toute la maison ; il est différentiel (500 mA) et réglé selon ton abonnement.',
          'Ensuite vient le tableau : différentiels 30 mA, puis un disjoncteur par circuit.'
        ],
        retenir: 'Réseau → compteur → disjoncteur de branchement → différentiels 30 mA → disjoncteurs → circuits.',
        ex: [
          { t: 'action', q: 'Coupe le courant de toute la maison d’un seul geste.', check: s => s.open.agcp && !s.flowing, hint: 'C’est le disjoncteur placé juste après le compteur.', sol: [['tap', 'agcp']], why: 'Le disjoncteur de branchement est l’organe de coupure générale.' },
          { t: 'order', q: 'Remets dans l’ordre, depuis la rue.', items: ['Compteur Linky', 'Disjoncteur de branchement', 'Interrupteur différentiel 30 mA', 'Disjoncteur divisionnaire', 'Prise de courant'], why: 'On va du général au particulier.' },
          { t: 'calc', q: 'En monophasé, le disjoncteur de branchement vaut 5 A par kVA. Abonnement 12 kVA : combien d’ampères ?', answer: 60, tol: 0, unit: 'A', why: '12 × 5 = 60 A (6 kVA → 30 A, 9 kVA → 45 A).' }
        ]
      },
      {
        id: 'lire', title: 'Lire un tableau électrique',
        scene: { type: 'panel', rows: TAB, rooms: ROOMS, tip: 'Chaque rangée : un interrupteur différentiel, puis ses disjoncteurs.' },
        text: [
          'Le tableau se lit par rangées : en tête, l’interrupteur différentiel ; à côté, les disjoncteurs qu’il protège.',
          'Sur chaque disjoncteur : le calibre (16 A, 20 A, 32 A) et une étiquette qui dit quel circuit il alimente.',
          'Un levier en bas = circuit coupé.'
        ],
        retenir: 'Une rangée = un différentiel + ses disjoncteurs ; l’étiquette dit quoi est quoi.',
        ex: [
          { t: 'action', q: 'Coupe uniquement le four.', check: s => !s.live('four') && ['ecl1', 'pr1', 'plaque', 'ecl2', 'pr2', 'll', 'ce'].every(s.live), hint: 'Touche le disjoncteur « Four » seulement.', sol: [['tap', 'four']], why: 'Couper un disjoncteur n’arrête que son circuit.' },
          { t: 'qcm', q: 'Que se passe-t-il si on coupe l’interrupteur différentiel 2 ?', choices: ['Rien', 'Tous les circuits de sa rangée sont coupés', 'Toute la maison est coupée', 'Seul l’éclairage s’éteint'], answer: 1, why: 'Il est en tête de rangée : il alimente tous ses disjoncteurs.' },
          { t: 'match', q: 'Associe le marquage à son sens.', pairs: [['40 A', 'Courant max de l’interrupteur différentiel'], ['30 mA', 'Sensibilité à la fuite'], ['Type A', 'Détecte aussi les fuites redressées']], why: 'Calibre, sensibilité, type : les trois infos d’un différentiel.' }
        ]
      },
      {
        id: 'repartition', title: 'Répartir les circuits sous les différentiels',
        scene: {
          type: 'assign', h: 250, tip: 'Touche un circuit pour le changer de rangée.',
          groups: [{ id: 'ID1', label: 'Différentiel 1' }, { id: 'ID2', label: 'Différentiel 2' }],
          items: [
            { id: 'ecl1', label: 'Éclairage séjour', g: 'ID1', color: '#fff6cc' }, { id: 'ecl2', label: 'Éclairage chambres', g: 'ID1', color: '#fff6cc' },
            { id: 'pr1', label: 'Prises séjour', g: 'ID1' }, { id: 'pr2', label: 'Prises chambres', g: 'ID1' },
            { id: 'four', label: 'Four', g: 'ID1' }, { id: 'll', label: 'Lave-linge', g: 'ID1' }, { id: 'lv', label: 'Lave-vaisselle', g: 'ID1' }
          ],
          verdict: g => {
            const n1 = Object.values(g).filter(x => x === 'ID1').length, n2 = 7 - n1;
            if (g.ecl1 === g.ecl2) return { ok: false, msg: 'Les deux éclairages sont sous le même différentiel : s’il saute, tout est dans le noir.' };
            if (n1 > 5 || n2 > 5) return { ok: false, msg: 'Répartis mieux : une rangée est surchargée.' };
            return { ok: true, msg: 'Bonne répartition : une coupure ne plonge pas toute la maison dans le noir.' };
          }
        },
        text: [
          'Si tous les éclairages sont sous le même différentiel, une seule fuite plonge la maison dans le noir.',
          'On répartit donc éclairages et prises entre plusieurs différentiels.',
          'Chaque interrupteur différentiel protège au maximum 8 circuits (valeur à vérifier selon la version de la norme et le cas).'
        ],
        retenir: 'Répartir les éclairages sur plusieurs différentiels.',
        ex: [
          { t: 'action', q: 'Répartis les circuits pour qu’une coupure ne mette jamais toute la maison dans le noir.', check: s => s.ok, hint: 'Les deux éclairages ne doivent pas être dans la même colonne, et équilibre les colonnes.', sol: [['tap', 'ecl2'], ['tap', 'pr2'], ['tap', 'll']], why: 'Un éclairage par différentiel, et des rangées équilibrées.' },
          { t: 'qcm', q: 'Pourquoi séparer les éclairages sur deux différentiels ?', choices: ['Pour consommer moins', 'Pour garder de la lumière si un différentiel saute', 'C’est plus joli', 'Pour aller plus vite'], answer: 1, why: 'On voit clair pour chercher la panne.' },
          { t: 'calc', q: 'Combien de circuits au maximum sous un interrupteur différentiel, selon la règle courante ?', answer: 8, tol: 0, why: 'La règle usuelle est de 8 circuits au plus par interrupteur différentiel.' }
        ]
      },
      {
        id: 'unifilaire', title: 'Le schéma unifilaire',
        scene: { type: 'gallery', items: SYMBOLES, tip: 'Touche un symbole pour le reconnaître.' },
        text: [
          'Le schéma unifilaire dessine chaque circuit avec un seul trait, même s’il contient plusieurs fils.',
          'Des petits traits obliques indiquent le nombre de conducteurs.',
          'Il accompagne le tableau et dit, pour chaque circuit : protection, section et usage.'
        ],
        retenir: 'Unifilaire : un trait par circuit, des symboles normalisés.',
        ex: [
          { t: 'action', q: 'Touche le symbole du différentiel.', check: s => s.pick === 'diff', hint: 'Il a un petit ovale : le tore.', sol: [['tap', 'diff']], why: 'Le tore rappelle la mesure de l’écart aller-retour.' },
          { t: 'match', q: 'Associe le symbole à son sens.', pairs: [['Cercle barré d’une croix', 'Point lumineux'], ['Demi-cercle avec un trait', 'Prise de courant'], ['Trait avec 3 barres obliques', 'Trois conducteurs']], why: 'Ce sont les symboles les plus courants.' },
          { t: 'qcm', q: 'Pourquoi un seul trait par circuit ?', choices: ['Parce qu’il n’y a qu’un fil', 'Pour simplifier la lecture', 'Parce que c’est obligatoire de n’avoir qu’un fil', 'Pour économiser l’encre'], answer: 1, why: 'Le schéma reste lisible même avec beaucoup de circuits.' }
        ]
      },
      {
        id: 'reperage', title: 'Repérage et étiquetage',
        scene: { type: 'panel', rows: TAB, rooms: ROOMS, hideLabels: true, tip: 'Les étiquettes ont disparu ! Coupe un disjoncteur et regarde quelle pièce s’éteint.' },
        text: [
          'Un tableau sans étiquettes, c’est dangereux : on risque de couper le mauvais circuit.',
          'Pour repérer, on coupe un disjoncteur à la fois et on regarde ce qui s’arrête.',
          'Puis on note l’étiquette, et on vérifie toujours au VAT avant d’intervenir.'
        ],
        retenir: 'Un disjoncteur = une étiquette claire ; on repère en coupant un à la fois.',
        ex: [
          { t: 'action', q: 'Trouve et coupe le disjoncteur de la buanderie, et seulement lui.', check: s => !s.live('ll') && ['ecl1', 'pr1', 'four', 'plaque', 'ecl2', 'pr2', 'ce'].every(s.live), hint: 'Coupe un disjoncteur : si la buanderie reste allumée, remets-le et essaie le suivant.', sol: [['tap', 'll']], why: 'Couper un à la fois permet de savoir qui alimente quoi.' },
          { t: 'order', q: 'Repérer un circuit : remets dans l’ordre.', items: ['Couper un seul disjoncteur', 'Regarder ce qui s’est arrêté', 'Écrire l’étiquette', 'Remettre le disjoncteur'], why: 'Un à la fois, sinon on mélange tout.' },
          { t: 'qcm', q: 'L’étiquette dit « prises chambre ». Avant de changer une prise, il faut…', choices: ['faire confiance à l’étiquette', 'couper, puis vérifier l’absence de tension au VAT', 'travailler vite', 'couper l’eau'], answer: 1, why: 'Une étiquette peut être fausse : le VAT est la seule preuve.' }
        ]
      }
    ],
    exam: [
      { t: 'qcm', q: 'Quel appareil coupe toute la maison ?', choices: ['Un disjoncteur divisionnaire', 'Le disjoncteur de branchement', 'Un interrupteur', 'La prise'], answer: 1, why: 'Il est juste après le compteur : coupure générale.' },
      { t: 'qcm', q: 'Quelle est la sensibilité du disjoncteur de branchement ?', choices: ['30 mA', '500 mA', '10 mA', '5 A'], answer: 1, why: 'Il est en général différentiel 500 mA.' },
      { t: 'calc', q: 'Abonnement 6 kVA en monophasé : réglage du disjoncteur de branchement (en A) ?', answer: 30, tol: 0, unit: 'A', why: '6 × 5 = 30 A.' },
      { t: 'qcm', q: 'Dans une rangée du tableau, l’appareil en tête est…', choices: ['un disjoncteur 16 A', 'un interrupteur différentiel', 'un compteur', 'un télérupteur'], answer: 1, why: 'Il protège toute la rangée contre les fuites.' },
      { t: 'qcm', q: 'Que représente un cercle barré d’une croix sur un schéma ?', choices: ['Une prise', 'Un point lumineux', 'Un disjoncteur', 'La terre'], answer: 1, why: 'C’est le symbole du point lumineux.' },
      { t: 'qcm', q: 'Après le compteur, à qui appartient l’installation ?', choices: ['Au distributeur jusqu’aux prises', 'Au client, à partir de la sortie du disjoncteur de branchement', 'À la mairie', 'Au fournisseur'], answer: 1, why: 'La limite est aux bornes de sortie du disjoncteur de branchement.' }
    ]
  });
})();
