/* Électricité — M6 Prises et circuits */
(function () {
  const socket = (x, y, c) => `<g transform="translate(${x},${y})"><rect x="-13" y="-13" width="26" height="26" rx="6" fill="#fff" stroke="${c || '#14140f'}" stroke-width="2"/><circle cx="-5" r="2.6" fill="#14140f"/><circle cx="5" r="2.6" fill="#14140f"/><rect x="-1.5" y="-10" width="3" height="5" fill="#14140f"/></g>`;
  const breaker = (x, y, txt) => `<g transform="translate(${x},${y})"><rect x="-18" y="-22" width="36" height="44" rx="5" fill="#fff" stroke="#14140f" stroke-width="2"/><rect x="-5" y="-16" width="10" height="12" rx="2" fill="#1fa55a"/><text y="15" text-anchor="middle" style="font:700 11px sans-serif" fill="#14140f">${txt}</text></g>`;
  const cable = (x1, x2, y, sec) => `<path d="M${x1} ${y} L${x2} ${y}" stroke="#c8743a" stroke-width="${3 + 3 * Math.sqrt(sec)}" stroke-linecap="round"/>`;
  const fr = n => String(n).replace('.', ',');

  // Prise 2P+T vue de derrière : bornes L, N et terre.
  const PRISE = '<rect x="160" y="40" width="170" height="170" rx="22" fill="#f4f1e6" stroke="#14140f" stroke-width="3"/><circle cx="245" cy="125" r="58" fill="none" stroke="#bbb" stroke-width="2"/><text x="245" y="225" text-anchor="middle" class="sv-text small">Prise 2P+T (vue arrière)</text>';
  const TEST = '<circle cx="40" cy="30" r="13" fill="#fff" stroke="#14140f" stroke-width="2"/><text x="62" y="34" class="sv-text small">Testeur</text>';

  CC.addModule({
    id: 'elec-m6', track: 'elec', num: 'M6', title: 'Prises et circuits',
    lessons: [
      {
        id: 'prise', title: 'Câbler une prise 2P+T',
        scene: {
          type: 'wiring', svg: PRISE + TEST, lamp: [40, 30], tip: 'Touche un fil, puis la borne repérée.',
          wires: [
            { id: 'L', color: '#8d5524', label: 'Phase', x: 90, y: 90 },
            { id: 'N', color: '#2e6fd8', label: 'Neutre', x: 90, y: 140 },
            { id: 'PE', color: '#3aa655', stripe: '#ffd400', label: 'Terre', x: 90, y: 190 }
          ],
          terms: [{ id: 'tL', x: 285, y: 125, label: 'L' }, { id: 'tN', x: 205, y: 125, label: 'N' }, { id: 'tT', x: 245, y: 80, label: '⏚' }],
          result: m => {
            if (Object.keys(m).length < 3) return { msg: 'Branche les trois fils.' };
            const ok = m.L === 'tL' && m.N === 'tN' && m.PE === 'tT';
            if (ok) return { msg: '✅ Prise correcte : le testeur s’allume et la terre est raccordée.', lit: true };
            if (m.PE !== 'tT') return { msg: '⚠️ La terre n’est pas sur la borne ⏚ : prise dangereuse.' };
            return { msg: '⚠️ Phase et neutre inversés ou mal placés : respecte les repères L et N.' };
          }
        },
        text: [
          'Une prise 2P+T a trois bornes : L pour la phase, N pour le neutre et ⏚ pour la terre.',
          'On coupe le circuit et on vérifie l’absence de tension avant tout.',
          'Le cuivre est enfoncé à fond, sans cuivre visible, et la prise est solidement fixée dans sa boîte.'
        ],
        retenir: 'Phase sur L, neutre sur N, vert-jaune sur ⏚ : et toujours hors tension.',
        ex: [
          { t: 'action', q: 'Câble la prise correctement.', check: s => s.map.L === 'tL' && s.map.N === 'tN' && s.map.PE === 'tT', hint: 'Suis les repères L, N et ⏚.', sol: [['tap', 'w:PE'], ['tap', 't:tT'], ['tap', 'w:L'], ['tap', 't:tL'], ['tap', 'w:N'], ['tap', 't:tN']], why: 'Chaque fil est sur sa borne : la prise est sûre.' },
          { t: 'order', q: 'Remplacer une prise : remets dans l’ordre.', items: ['Couper le disjoncteur du circuit', 'Vérifier l’absence de tension', 'Déposer l’ancienne prise', 'Raccorder la terre, la phase et le neutre', 'Fixer la prise et remettre le courant'], why: 'Consigner d’abord, raccorder, puis remettre sous tension.' },
          { t: 'qcm', q: 'Que signifie « 2P+T » ?', choices: ['2 prises et un tableau', '2 pôles (phase, neutre) + terre', '2 phases + terre', '2 puissances + transformateur'], answer: 1, why: 'Deux pôles actifs et un contact de terre.' }
        ]
      },
      {
        id: 'circuitsprises', title: 'Les circuits de prises',
        scene: {
          type: 'rules', tip: 'Règle la section, le disjoncteur et le nombre de prises.',
          controls: [
            { id: 'sec', label: 'Section', options: [{ v: 1.5, label: '1,5 mm²' }, { v: 2.5, label: '2,5 mm²' }], value: 1.5 },
            { id: 'cal', label: 'Disjoncteur', options: [{ v: 16, label: '16 A' }, { v: 20, label: '20 A' }], value: 20 },
            { id: 'n', label: 'Nombre de prises', min: 1, max: 14, step: 1, value: 10 }
          ],
          draw: st => breaker(30, 60, st.cal + ' A') + cable(48, 340, 60, st.sec) + Array.from({ length: st.n }, (_, i) => socket(70 + (i % 7) * 40, 100 + Math.floor(i / 7) * 34, i >= (st.sec === 2.5 && st.cal === 20 ? 12 : 8) ? '#e5372c' : '#14140f')).join(''),
          verdict: st => {
            if (st.sec === 1.5 && st.cal === 20) return { ok: false, short: 'Câble trop fin', msg: 'Un 1,5 mm² ne doit pas être protégé en 20 A : il chaufferait sans que rien ne coupe.' };
            if (st.sec === 2.5 && st.cal === 16) return { ok: null, short: 'Cas à vérifier', msg: 'Ce cas n’est pas dans le tableau de cette leçon : à vérifier dans la norme.' };
            const max = st.sec === 2.5 ? 12 : 8;
            return st.n <= max ? { ok: true, short: `Conforme (max ${max})`, msg: `${fr(st.sec)} mm² / ${st.cal} A : jusqu’à ${max} prises.` } : { ok: false, short: `Trop de prises (max ${max})`, msg: `${fr(st.sec)} mm² / ${st.cal} A : ${max} prises au maximum.` };
          }
        },
        text: [
          'Chaque circuit de prises est limité en nombre, pour éviter de trop charger le câble.',
          'En 1,5 mm² avec un disjoncteur 16 A : 8 prises au maximum.',
          'En 2,5 mm² avec un disjoncteur 20 A : 12 prises au maximum.',
          'La cuisine a son propre circuit : 6 prises au maximum, en 2,5 mm² / 20 A.'
        ],
        retenir: '1,5 mm²/16 A → 8 prises ; 2,5 mm²/20 A → 12 prises ; cuisine → 6.',
        ex: [
          { t: 'action', q: 'Il te faut 10 prises sur un seul circuit : rends-le conforme.', check: s => s.n === 10 && s.ok === true, hint: 'Il faut le câble et le disjoncteur qui autorisent 12 prises.', sol: [['set', 'sec', 2.5], ['set', 'cal', 20]], why: '2,5 mm² protégé en 20 A : jusqu’à 12 prises.' },
          { t: 'calc', q: 'Combien de prises au maximum sur le circuit dédié de la cuisine ?', answer: 6, tol: 0, why: 'Le circuit prises du plan de travail de cuisine est limité à 6 prises en 2,5 mm² / 20 A.' },
          { t: 'qcm', q: 'Un câble de 1,5 mm² sur un disjoncteur 20 A…', choices: ['est conforme', 'est interdit : le câble n’est pas protégé', 'permet 12 prises', 'est obligatoire'], answer: 1, why: 'Le disjoncteur doit être adapté à la section : 1,5 mm² → 16 A maximum.' }
        ]
      },
      {
        id: 'specialises', title: 'Les circuits spécialisés',
        scene: {
          type: 'rules', tip: 'Choisis l’appareil, puis la bonne section et le bon disjoncteur.',
          controls: [
            { id: 'app', label: 'Appareil', options: [{ v: 'plaque', label: 'Plaque de cuisson' }, { v: 'four', label: 'Four' }, { v: 'lavelinge', label: 'Lave-linge' }, { v: 'lavevaisselle', label: 'Lave-vaisselle' }], value: 'four' },
            { id: 'sec', label: 'Section', options: [{ v: 1.5, label: '1,5 mm²' }, { v: 2.5, label: '2,5 mm²' }, { v: 6, label: '6 mm²' }], value: 1.5 },
            { id: 'cal', label: 'Disjoncteur', options: [{ v: 16, label: '16 A' }, { v: 20, label: '20 A' }, { v: 32, label: '32 A' }], value: 16 }
          ],
          draw: st => breaker(40, 70, st.cal + ' A') + cable(58, 270, 70, st.sec) + `<g transform="translate(300,70) scale(1.6)">${{ plaque: '<rect x="-16" y="-10" width="32" height="20" rx="3" fill="#fff" stroke="#14140f" stroke-width="2"/><circle cx="-7" r="5" fill="#e5372c" opacity=".6"/><circle cx="7" r="5" fill="#e5372c" opacity=".6"/>', four: '<rect x="-16" y="-14" width="32" height="28" rx="4" fill="#fff" stroke="#14140f" stroke-width="2"/><rect x="-11" y="-6" width="22" height="14" rx="2" fill="#ff8a3d" opacity=".7"/>', lavelinge: '<rect x="-14" y="-15" width="28" height="30" rx="4" fill="#fff" stroke="#14140f" stroke-width="2"/><circle cy="3" r="8" fill="#fff" stroke="#14140f" stroke-width="2"/>', lavevaisselle: '<rect x="-14" y="-15" width="28" height="30" rx="4" fill="#fff" stroke="#14140f" stroke-width="2"/><line x1="-14" y1="-8" x2="14" y2="-8" stroke="#14140f" stroke-width="2"/>' }[st.app]}</g>` + `<text x="180" y="130" text-anchor="middle" class="sv-text small">Un circuit rien que pour lui</text>`,
          verdict: st => {
            const need = st.app === 'plaque' ? [6, 32] : [2.5, 20];
            const ok = st.sec === need[0] && st.cal === need[1];
            return ok ? { ok: true, short: 'Bon circuit', msg: `${fr(need[0])} mm² protégé en ${need[1]} A.` } : { ok: false, short: 'Pas adapté', msg: 'Cherche la section et le calibre prévus pour cet appareil.' };
          }
        },
        text: [
          'Les gros appareils ont chacun leur propre circuit, appelé circuit spécialisé.',
          'Four, lave-linge, lave-vaisselle, sèche-linge : 2,5 mm² protégé en 20 A.',
          'Plaque de cuisson en monophasé : 6 mm² protégé en 32 A.'
        ],
        retenir: 'Un gros appareil = un circuit à lui ; plaque en 6 mm² / 32 A.',
        ex: [
          { t: 'action', q: 'Prépare le circuit de la plaque de cuisson.', check: s => s.app === 'plaque' && s.ok, hint: 'Choisis la plaque, puis 6 mm² et 32 A.', sol: [['set', 'app', 'plaque'], ['set', 'sec', 6], ['set', 'cal', 32]], why: 'Plaque monophasée : 6 mm² / 32 A.' },
          { t: 'match', q: 'Associe l’appareil à son circuit.', pairs: [['Plaque de cuisson', '6 mm² / 32 A'], ['Four', '2,5 mm² / 20 A'], ['Éclairage', '1,5 mm² / 16 A']], why: 'Plus l’appareil est puissant, plus le câble est gros.' },
          { t: 'qcm', q: 'Peut-on brancher le lave-linge sur une prise du circuit de la chambre ?', choices: ['Oui', 'Non, il lui faut un circuit spécialisé', 'Oui avec une rallonge', 'Seulement la nuit'], answer: 1, why: 'Le lave-linge a son circuit dédié, en 2,5 mm² / 20 A.' }
        ]
      },
      {
        id: 'sdb', title: 'Les volumes de la salle de bains',
        scene: {
          type: 'zones', vb: '0 0 360 250', tip: 'Choisis un objet, puis touche la zone où tu veux l’installer.',
          svgBack: '<rect x="70" y="190" width="120" height="40" rx="8" fill="#fff" stroke="#14140f" stroke-width="2"/><path d="M10 232 L350 232" stroke="#14140f" stroke-width="3"/><text x="130" y="246" text-anchor="middle" class="sv-text small">Baignoire (vue de côté)</text>',
          zones: [
            { id: 'v0', label: 'Volume 0', x: 74, y: 196, w: 112, h: 32, color: '#2e6fd8' },
            { id: 'v1', label: 'Volume 1', x: 70, y: 30, w: 120, h: 160, color: '#4fc3f7' },
            { id: 'v2', label: 'Volume 2', x: 190, y: 30, w: 60, h: 200, color: '#ffc400' },
            { id: 'hv', label: 'Hors volume', x: 250, y: 30, w: 100, h: 200, color: '#1fa55a' }
          ],
          items: [
            { id: 'prise', label: 'Prise 2P+T', icon: '🔌', allowed: ['hv'], why: 'Les prises ordinaires vont hors volume.' },
            { id: 'inter', label: 'Interrupteur', icon: '🔘', allowed: ['hv'], why: 'Interrupteurs ordinaires hors volume.' },
            { id: 'lampe', label: 'Luminaire classe II', icon: '💡', allowed: ['v2', 'hv'], why: 'Classe II admis à partir du volume 2.' },
            { id: 'spot', label: 'Spot TBTS 12 V', icon: '🔆', allowed: ['v1', 'v2', 'hv'], why: 'Très basse tension de sécurité 12 V : admis dès le volume 1.' }
          ]
        },
        text: [
          'Eau + électricité = danger : la salle de bains est découpée en volumes autour de la douche ou de la baignoire.',
          'Volume 0 : dans le bac ; volume 1 : au-dessus, jusqu’à 2,25 m ; volume 2 : une bande de 60 cm autour.',
          'Plus on est près de l’eau, moins on a le droit d’installer de matériel.',
          'Détail des appareils autorisés par volume : à vérifier dans la NF C 15-100 en vigueur.'
        ],
        retenir: 'Prises et interrupteurs ordinaires : hors volume uniquement.',
        ex: [
          { t: 'action', q: 'Installe la prise de courant à un endroit autorisé.', check: s => s.placed.prise === 'hv', hint: 'Choisis la prise, puis la zone la plus éloignée de l’eau.', sol: [['set', 'item', 'prise'], ['tap', 'z:hv']], why: 'Hors volume : la prise 2P+T est autorisée.' },
          { t: 'order', q: 'Range les volumes du plus proche au plus éloigné de l’eau.', items: ['Volume 0', 'Volume 1', 'Volume 2', 'Hors volume'], why: 'Le volume 0 est l’intérieur du bac.' },
          { t: 'calc', q: 'Quelle est la largeur du volume 2, en centimètres ?', answer: 60, tol: 0, unit: 'cm', why: 'Le volume 2 s’étend sur 60 cm autour du volume 1.' }
        ]
      },
      {
        id: 'nombreprises', title: 'Le nombre minimum de prises par pièce',
        scene: {
          type: 'rules', tip: 'Choisis une pièce et règle le nombre de prises.',
          controls: [
            { id: 'room', label: 'Pièce', options: [{ v: 'sejour', label: 'Séjour 25 m²' }, { v: 'chambre', label: 'Chambre' }, { v: 'cuisine', label: 'Cuisine 10 m²' }, { v: 'sdb', label: 'Salle de bains' }], value: 'chambre' },
            { id: 'n', label: 'Prises installées', min: 0, max: 8, step: 1, value: 1 }
          ],
          draw: st => `<rect x="30" y="20" width="300" height="110" rx="6" fill="none" stroke="var(--scene-trait)" stroke-width="4"/>` + Array.from({ length: st.n }, (_, i) => socket(60 + i * 36, 110)).join(''),
          verdict: st => {
            const MIN = { sejour: 5, chambre: 3, cuisine: 6, sdb: 1 };
            const m = MIN[st.room];
            return st.n >= m ? { ok: true, short: `Conforme (min ${m})`, msg: st.room === 'cuisine' ? 'Dont 4 au-dessus du plan de travail.' : `Minimum ${m} prise${m > 1 ? 's' : ''}.` } : { ok: false, short: `Pas assez (min ${m})`, msg: `Il en faut au moins ${m}.` };
          }
        },
        text: [
          'La norme impose un minimum de prises pour éviter les multiprises.',
          'Chambre : 3 ; séjour : 5 jusqu’à 28 m², 7 au-delà ; cuisine : 6, dont 4 au-dessus du plan de travail.',
          'Salle de bains : au moins 1, hors volume.'
        ],
        retenir: 'Chambre 3, séjour 5 (7 si plus de 28 m²), cuisine 6 dont 4 au plan de travail.',
        ex: [
          { t: 'action', q: 'Mets le minimum de prises dans la chambre.', check: s => s.room === 'chambre' && s.n === 3, hint: 'Ni plus, ni moins : le minimum exact.', sol: [['set', 'room', 'chambre'], ['set', 'n', 3]], why: 'Une chambre : 3 prises minimum.' },
          { t: 'calc', q: 'Séjour de 35 m² : combien de prises au minimum ?', answer: 7, tol: 0, why: 'Au-delà de 28 m², le séjour demande au moins 7 prises.' },
          { t: 'qcm', q: 'Dans une cuisine, combien des 6 prises au-dessus du plan de travail ?', choices: ['2', '4', '6', 'aucune'], answer: 1, why: 'Au moins 4 prises au-dessus du plan de travail.' }
        ]
      }
    ],
    exam: [
      { t: 'qcm', q: 'Sur quelle borne d’une prise se raccorde le fil vert-jaune ?', choices: ['L', 'N', '⏚', 'N’importe laquelle'], answer: 2, why: 'Le vert-jaune va toujours sur la borne de terre.' },
      { t: 'calc', q: 'Combien de prises au maximum sur un circuit 1,5 mm² / 16 A ?', answer: 8, tol: 0, why: '8 prises au maximum.' },
      { t: 'calc', q: 'Combien de prises au maximum sur un circuit 2,5 mm² / 20 A ?', answer: 12, tol: 0, why: '12 prises au maximum.' },
      { t: 'qcm', q: 'Quel calibre pour le circuit d’un four ?', choices: ['10 A', '16 A en 1,5 mm²', '20 A en 2,5 mm²', '32 A en 1,5 mm²'], answer: 2, why: 'Four : circuit spécialisé 2,5 mm² / 20 A.' },
      { t: 'qcm', q: 'Jusqu’à quelle hauteur monte le volume 1 au-dessus de la baignoire ?', choices: ['1 m', '2,25 m', '3 m', 'Jusqu’au plafond quelle que soit sa hauteur'], answer: 1, why: 'Le volume 1 s’arrête à 2,25 m du fond du bac (simplifié).' },
      { t: 'qcm', q: 'Combien de prises au minimum dans une chambre ?', choices: ['1', '2', '3', '5'], answer: 2, why: 'Une chambre : 3 prises minimum.' }
    ]
  });
})();
