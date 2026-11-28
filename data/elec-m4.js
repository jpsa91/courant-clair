/* Électricité — M4 Matériel */
(function () {
  const ring = (c) => `<path d="M-34 6 q8 -14 16 0 q8 14 16 0 q8 -14 16 0 q8 14 16 0" fill="none" stroke="${c}" stroke-width="12" stroke-linecap="round"/>`;
  const GAINES = [
    { id: 'icta', label: 'Gaine ICTA', info: 'gaine annelée grise, noyée dans les murs ou les dalles.', svg: ring('#8a8f94') },
    { id: 'tpc', label: 'Tube TPC rouge', info: 'gaine rouge pour les câbles enterrés dans le jardin.', svg: ring('#d23a2a') },
    { id: 'irl', label: 'Tube IRL', info: 'tube rigide gris, posé en apparent (garage, cave).', svg: '<rect x="-36" y="-2" width="72" height="14" rx="7" fill="#9aa0a6" stroke="#555" stroke-width="2"/>' },
    { id: 'moulure', label: 'Moulure', info: 'goulotte blanche collée en apparent, avec couvercle.', svg: '<rect x="-36" y="-6" width="72" height="20" rx="3" fill="#f3f3f3" stroke="#777" stroke-width="2"/><line x1="-36" y1="0" x2="36" y2="0" stroke="#999"/>' },
    { id: 'encastrement', label: 'Boîte d’encastrement', info: 'boîte ronde dans le mur, qui reçoit une prise ou un interrupteur.', svg: '<circle r="22" fill="#ffd27a" stroke="#14140f" stroke-width="2"/><circle r="14" fill="none" stroke="#14140f" stroke-width="2"/>' },
    { id: 'derivation', label: 'Boîte de dérivation', info: 'boîte où l’on raccorde les fils ; elle doit rester accessible.', svg: '<rect x="-24" y="-18" width="48" height="36" rx="5" fill="#e8e4d8" stroke="#14140f" stroke-width="2"/><circle cx="-24" cy="0" r="5" fill="#8a8f94"/><circle cx="24" cy="0" r="5" fill="#8a8f94"/>' }
  ];
  const OUTILS = [
    { id: 'vat', label: 'VAT', info: 'vérificateur d’absence de tension : obligatoire avant de toucher un fil.', svg: '<rect x="-12" y="-26" width="24" height="44" rx="6" fill="#ffc400" stroke="#14140f" stroke-width="2"/><rect x="-7" y="-20" width="14" height="10" fill="#cfe3c4"/><path d="M0 18 L0 28" stroke="#14140f" stroke-width="3"/>' },
    { id: 'tournevis', label: 'Tournevis isolé', info: 'manche isolé 1 000 V (double triangle), pour serrer les bornes.', svg: '<rect x="-34" y="-6" width="34" height="12" rx="5" fill="#e5372c"/><rect x="0" y="-2" width="34" height="4" fill="#8a8f94"/>' },
    { id: 'denuder', label: 'Pince à dénuder', info: 'retire l’isolant sans abîmer le cuivre.', svg: '<path d="M-30 -18 L10 2 M-30 18 L10 -2" stroke="#e5372c" stroke-width="9" stroke-linecap="round"/><path d="M10 0 L32 0" stroke="#555" stroke-width="7"/>' },
    { id: 'coupante', label: 'Pince coupante', info: 'coupe les fils de cuivre.', svg: '<path d="M-30 -16 L6 0 M-30 16 L6 0" stroke="#ffc400" stroke-width="9" stroke-linecap="round"/><path d="M6 0 L24 -8 M6 0 L24 8" stroke="#555" stroke-width="6"/>' },
    { id: 'multimetre', label: 'Multimètre', info: 'mesure tension, intensité, résistance (diagnostic, pas consignation).', svg: '<rect x="-18" y="-26" width="36" height="50" rx="6" fill="#ffc400" stroke="#14140f" stroke-width="2"/><rect x="-12" y="-20" width="24" height="12" fill="#cfe3c4"/><circle cy="8" r="8" fill="#14140f"/>' },
    { id: 'tire', label: 'Tire-fil', info: 'long ruban qu’on pousse dans une gaine pour tirer les fils.', svg: '<circle r="20" fill="none" stroke="#14140f" stroke-width="5"/><circle r="10" fill="none" stroke="#14140f" stroke-width="3"/>' }
  ];
  // Boîte de dérivation : trois bornes (L, N, terre) pour relier deux câbles.
  const BOITE = '<rect x="120" y="40" width="200" height="170" rx="14" fill="none" stroke="var(--scene-trait)" stroke-width="3"/><text x="220" y="30" text-anchor="middle" class="sv-text small">Boîte de dérivation</text>' +
    '<path d="M243 75 L345 75" stroke="#8d5524" stroke-width="8"/><path d="M243 130 L345 130" stroke="#2e6fd8" stroke-width="8"/><path d="M243 185 L345 185" stroke="#3aa655" stroke-width="8"/><path d="M243 185 L345 185" stroke="#ffd400" stroke-width="8" stroke-dasharray="6 6"/><text x="300" y="228" text-anchor="middle" class="sv-text small">Départs vers la pièce</text>';
  const W = [
    { id: 'Lin', color: '#8d5524', label: 'Phase arrivée', x: 100, y: 70 },
    { id: 'Nin', color: '#2e6fd8', label: 'Neutre arrivée', x: 100, y: 125 },
    { id: 'Pin', color: '#3aa655', stripe: '#ffd400', label: 'Terre arrivée', x: 100, y: 180 }
  ];
  const T = [{ id: 'b1', x: 230, y: 75, label: 'Borne 1' }, { id: 'b2', x: 230, y: 130, label: 'Borne 2' }, { id: 'b3', x: 230, y: 185, label: 'Borne 3' }];

  CC.addModule({
    id: 'elec-m4', track: 'elec', num: 'M4', title: 'Matériel',
    lessons: [
      {
        id: 'cables', title: 'Câbles : sections et couleurs',
        scene: { type: 'cable', tip: 'Change la section et le courant : regarde le câble chauffer.' },
        text: [
          'La section (en mm²), c’est la grosseur du cuivre : plus elle est grosse, plus le câble supporte d’ampères sans chauffer.',
          'En maison : 1,5 mm² pour l’éclairage (16 A max), 2,5 mm² pour les prises (20 A), 6 mm² pour la plaque de cuisson (32 A).',
          'Les couleurs sont imposées : neutre bleu, terre vert-jaune, phase d’une autre couleur (souvent marron, rouge ou noir).'
        ],
        retenir: 'Section adaptée au disjoncteur ; bleu = neutre, vert-jaune = terre, jamais autre chose.',
        ex: [
          { t: 'action', q: 'Une plaque de cuisson demande 32 A : choisis la section qui ne chauffe pas.', check: s => s.I === 32 && s.sec === 6, hint: 'Règle 32 A, puis essaie les sections.', sol: [['set', 'I', 32], ['set', 'sec', 6]], why: '6 mm² protégé par 32 A : c’est le circuit plaque.' },
          { t: 'match', q: 'Associe la couleur au conducteur.', pairs: [['Bleu', 'Neutre'], ['Vert-jaune', 'Terre'], ['Marron', 'Phase']], why: 'Le bleu et le vert-jaune sont réservés ; la phase prend une autre couleur.' },
          { t: 'qcm', q: 'Peut-on utiliser un fil vert-jaune comme phase ?', choices: ['Oui si on le repère', 'Non, jamais : il est réservé à la terre', 'Oui en éclairage', 'Seulement en 6 mm²'], answer: 1, why: 'Le vert-jaune est exclusivement réservé au conducteur de protection (terre).' }
        ]
      },
      {
        id: 'gaines', title: 'Gaines et boîtes',
        scene: { type: 'gallery', items: GAINES, tip: 'Touche chaque élément pour savoir où il sert.' },
        text: [
          'Les fils ne se posent jamais nus dans un mur : ils passent dans une gaine qui les protège et permet de les remplacer.',
          'Chaque gaine a son usage : noyée, enterrée ou apparente.',
          'Les raccordements se font dans des boîtes qui doivent rester accessibles.'
        ],
        retenir: 'Toujours sous gaine, raccords dans une boîte accessible.',
        ex: [
          { t: 'action', q: 'Touche la gaine qu’on utilise pour un câble enterré dans le jardin.', check: s => s.pick === 'tpc', hint: 'Elle est rouge.', sol: [['tap', 'tpc']], why: 'Le TPC rouge signale un câble électrique enterré.' },
          { t: 'match', q: 'Associe l’élément à son emploi.', pairs: [['Gaine ICTA', 'Noyée dans un mur ou une dalle'], ['Moulure', 'En apparent sur un mur'], ['Boîte de dérivation', 'Raccorder des fils']], why: 'Chaque protection correspond à une pose.' },
          { t: 'qcm', q: 'Peut-on noyer une boîte de raccordement dans le plâtre, sans accès ?', choices: ['Oui', 'Non, les connexions doivent rester accessibles', 'Oui si on met du scotch', 'Seulement au plafond'], answer: 1, why: 'Une connexion doit pouvoir être vérifiée : boîte accessible obligatoire.' }
        ]
      },
      {
        id: 'bornes', title: 'Les bornes de connexion',
        scene: {
          type: 'wiring', svg: BOITE, wires: W, terms: T,
          tip: 'Touche un fil arrivée, puis une borne. Les fils de départ sont déjà en place.',
          result: m => {
            const used = new Set(Object.values(m));
            if (Object.keys(m).length < 3) return { msg: 'Branche les trois fils.' };
            if (used.size < 3) return { msg: '⚠️ Deux conducteurs différents dans la même borne : court-circuit ou défaut !' };
            const ok = m.Lin === 'b1' && m.Nin === 'b2' && m.Pin === 'b3';
            return { msg: ok ? '✅ Chaque couleur retrouve sa couleur.' : '⚠️ Une couleur arrive sur la borne d’une autre : vérifie les départs.', lit: ok };
          }
        },
        text: [
          'Une borne relie plusieurs fils de même rôle : les phases ensemble, les neutres ensemble, les terres ensemble.',
          'On dénude à la longueur indiquée sur la borne, on enfonce le cuivre à fond, puis on tire pour vérifier.',
          'Jamais de fil torsadé au scotch : la connexion chaufferait.'
        ],
        retenir: 'Une borne = un seul rôle ; cuivre enfoncé à fond, sans cuivre visible.',
        ex: [
          { t: 'action', q: 'Les départs sont : phase sur la borne 1, neutre sur la 2, terre sur la 3. Branche les fils d’arrivée.', check: s => s.map.Lin === 'b1' && s.map.Nin === 'b2' && s.map.Pin === 'b3', hint: 'Chaque fil rejoint la borne de sa couleur.', sol: [['tap', 'w:Lin'], ['tap', 't:b1'], ['tap', 'w:Nin'], ['tap', 't:b2'], ['tap', 'w:Pin'], ['tap', 't:b3']], why: 'Phase avec phase, neutre avec neutre, terre avec terre.' },
          { t: 'order', q: 'Raccorder un fil dans une borne automatique.', items: ['Couper et vérifier l’absence de tension', 'Dénuder à la longueur indiquée', 'Enfoncer le fil à fond', 'Tirer doucement pour vérifier'], why: 'Sécurité d’abord, contrôle à la fin.' },
          { t: 'qcm', q: 'Que risque une connexion mal serrée ?', choices: ['Rien', 'Un échauffement, voire un incendie', 'Une meilleure conduction', 'Une baisse de la facture'], answer: 1, why: 'Un mauvais contact résiste au courant et chauffe.' }
        ]
      },
      {
        id: 'typesdiff', title: 'Les types de différentiels : AC, A, F',
        scene: { type: 'difftypes', tip: 'Choisis un appareil en défaut, puis un type de différentiel.' },
        text: [
          'Tous les appareils ne fuient pas de la même façon : certains produisent des fuites « redressées » ou à fréquences mélangées.',
          'Le type AC ne voit que les fuites alternatives ; le type A voit aussi les fuites redressées ; le type F voit en plus les fréquences mélangées.',
          'La NF C 15-100 de 2024 renforce l’usage des types A et F (règles exactes par circuit : à vérifier avec un professionnel).'
        ],
        retenir: 'AC < A < F : plus la lettre est élevée, plus le différentiel voit de types de fuites.',
        ex: [
          { t: 'action', q: 'La plaque de cuisson fuit : choisis un différentiel qui détecte cette fuite.', check: s => s.app === 'plaque' && s.detect, hint: 'Choisis la plaque, puis essaie A ou F.', sol: [['set', 'app', 'plaque'], ['set', 'type', 'A']], why: 'Le type A (ou F) détecte les fuites redressées.' },
          { t: 'match', q: 'Associe le type à ce qu’il détecte.', pairs: [['Type AC', 'Fuites alternatives seulement'], ['Type A', 'Aussi les fuites redressées'], ['Type F', 'Aussi les fréquences mélangées']], why: 'Chaque type ajoute une détection au précédent.' },
          { t: 'qcm', q: 'Un lave-linge à moteur à vitesse variable est mieux protégé par…', choices: ['un type AC', 'un type F', 'aucun différentiel', 'un fusible'], answer: 1, why: 'Le type F détecte les fuites à fréquences mélangées de ces moteurs.' }
        ]
      },
      {
        id: 'outillage', title: 'L’outillage',
        scene: { type: 'gallery', items: OUTILS, tip: 'Touche un outil pour savoir à quoi il sert.' },
        text: [
          'Le bon outil évite l’accident : manches isolés marqués 1 000 V et double triangle.',
          'Le VAT vérifie l’absence de tension ; le multimètre sert au diagnostic.',
          'La pince à dénuder retire l’isolant sans entailler le cuivre.'
        ],
        retenir: 'Outils isolés 1 000 V, et un VAT avant toute intervention.',
        ex: [
          { t: 'action', q: 'Touche l’outil indispensable avant de toucher un fil.', check: s => s.pick === 'vat', hint: 'Il vérifie l’absence de tension.', sol: [['tap', 'vat']], why: 'Le VAT confirme que le circuit est bien hors tension.' },
          { t: 'match', q: 'Associe l’outil à son usage.', pairs: [['Pince à dénuder', 'Retirer l’isolant'], ['Tire-fil', 'Passer des fils dans une gaine'], ['Tournevis isolé', 'Serrer une borne'], ['Pince coupante', 'Couper un fil']], why: 'Un outil, un usage.' },
          { t: 'qcm', q: 'Quel marquage indique un outil isolé pour l’électricité ?', choices: ['Un éclair rouge', '1 000 V et un double triangle', 'CE seulement', 'Une étoile'], answer: 1, why: 'Les outils isolés portent « 1 000 V » et le symbole double triangle.' }
        ]
      }
    ],
    exam: [
      { t: 'qcm', q: 'Quelle section pour un circuit de prises protégé en 20 A ?', choices: ['1,5 mm²', '2,5 mm²', '6 mm²', '0,75 mm²'], answer: 1, why: 'Prises en 20 A : 2,5 mm².' },
      { t: 'qcm', q: 'Quelle section pour un circuit d’éclairage protégé en 16 A ?', choices: ['1,5 mm²', '2,5 mm²', '6 mm²', '10 mm²'], answer: 0, why: 'Éclairage : 1,5 mm² avec disjoncteur 16 A.' },
      { t: 'qcm', q: 'Quelle couleur est réservée au neutre ?', choices: ['Rouge', 'Noir', 'Bleu', 'Marron'], answer: 2, why: 'Le bleu est réservé au neutre.' },
      { t: 'qcm', q: 'Un câble de 1,5 mm² protégé par un disjoncteur 32 A…', choices: ['est parfait', 'risque de surchauffer sans que rien ne coupe', 'consomme moins', 'protège mieux'], answer: 1, why: 'Le disjoncteur doit protéger le câble : 32 A est trop pour 1,5 mm².' },
      { t: 'qcm', q: 'Quel élément utiliser pour faire passer des fils dans une gaine déjà posée ?', choices: ['Un tire-fil', 'Une pince coupante', 'Un VAT', 'Un multimètre'], answer: 0, why: 'Le tire-fil est poussé dans la gaine puis tire les fils.' },
      { t: 'qcm', q: 'Quel différentiel ne voit que les fuites alternatives ?', choices: ['Type AC', 'Type A', 'Type F', 'Type B'], answer: 0, why: 'Le type AC est le plus basique.' }
    ]
  });
})();
