/* Plomberie — P2 Matériaux et raccords */
(function () {
  const tube = (c, inner) => `<rect x="-34" y="-8" width="68" height="16" rx="8" fill="${c}" stroke="#14140f" stroke-width="2"/>${inner || ''}`;
  const TUYAUX = [
    { id: 'cuivre', label: 'Cuivre', info: 'rigide et durable ; se cintre, se brase ou se sertit. Désigné intérieur/extérieur, ex. 14/16.', svg: tube('#c8743a') },
    { id: 'per', label: 'PER', info: 'tube souple en plastique, souvent passé dans une gaine (bleue pour l’eau froide, rouge pour la chaude) : facile à remplacer.', svg: '<path d="M-34 6 Q-10 -20 10 4 T34 -4" fill="none" stroke="#2e6fd8" stroke-width="12" stroke-linecap="round"/>' },
    { id: 'multicouche', label: 'Multicouche', info: 'plastique + feuille d’aluminium : se cintre à la main et garde sa forme ; raccords à sertir ou à compression.', svg: tube('#f3f3f3', '<line x1="-30" y1="0" x2="30" y2="0" stroke="#9aa0a6" stroke-width="3"/>') },
    { id: 'pvc', label: 'PVC', info: 'tube rigide gris collé, pour l’évacuation des eaux usées (Ø 32, 40, 100…).', svg: '<rect x="-34" y="-14" width="68" height="28" rx="4" fill="#9aa0a6" stroke="#14140f" stroke-width="2"/>' }
  ];

  CC.addModule({
    id: 'plomb-p2', track: 'plomb', num: 'P2', title: 'Matériaux et raccords',
    lessons: [
      {
        id: 'alimentation', title: 'Cuivre, PER et multicouche',
        scene: { type: 'gallery', items: TUYAUX, cols: 2, tip: 'Touche chaque tuyau pour découvrir son usage.' },
        text: [
          'Pour amener l’eau sous pression, trois matériaux dominent : le cuivre, le PER et le multicouche.',
          'Le cuivre est rigide et solide ; le PER est souple et passe dans une gaine ; le multicouche se plie et garde sa forme.',
          'Le PVC, lui, sert surtout à évacuer les eaux usées.'
        ],
        retenir: 'Alimentation : cuivre, PER, multicouche ; évacuation : PVC.',
        ex: [
          { t: 'action', q: 'Touche le tube souple qu’on glisse dans une gaine pour pouvoir le remplacer.', check: s => s.pick === 'per', hint: 'Il est bleu ou rouge, et ondule.', sol: [['tap', 'per']], why: 'Le PER sous gaine se tire et se remplace sans casser le mur.' },
          { t: 'match', q: 'Associe le tuyau à sa qualité.', pairs: [['Cuivre', 'Rigide, se brase'], ['PER', 'Souple, sous gaine'], ['Multicouche', 'Garde la forme qu’on lui donne'], ['PVC', 'Évacuation, se colle']], why: 'Chaque matériau a son point fort.' },
          { t: 'qcm', q: 'Que signifie « cuivre 14/16 » ?', choices: ['14 cm de long, 16 cm de large', 'Diamètre intérieur 14 mm, extérieur 16 mm', '14 bar, 16 °C', '14 coudes, 16 manchons'], answer: 1, why: 'Le cuivre se désigne intérieur/extérieur, en mm.' }
        ]
      },
      {
        id: 'pvc', title: 'Le PVC d’évacuation',
        scene: {
          type: 'assign', h: 230, tip: 'Touche chaque tuyau pour le ranger dans la bonne colonne.',
          groups: [{ id: 'none', label: 'À ranger' }, { id: 'alim', label: 'Alimentation' }, { id: 'evac', label: 'Évacuation' }],
          items: [{ id: 'cuivre', label: 'Cuivre 14/16' }, { id: 'per', label: 'PER 16' }, { id: 'mc', label: 'Multicouche 20' }, { id: 'pvc40', label: 'PVC Ø 40' }, { id: 'pvc100', label: 'PVC Ø 100' }].map(x => Object.assign(x, { g: 'none' })),
          verdict: g => {
            const ok = g.cuivre === 'alim' && g.per === 'alim' && g.mc === 'alim' && g.pvc40 === 'evac' && g.pvc100 === 'evac';
            return { ok, msg: ok ? 'Parfait : sous pression d’un côté, gravité de l’autre.' : 'Range chaque tuyau : alimentation (sous pression) ou évacuation.' };
          }
        },
        text: [
          'Le PVC gris d’évacuation se coupe à la scie, s’ébavure et se colle avec une colle spéciale.',
          'Il transporte l’eau par gravité, sans pression : il doit toujours avoir sa pente.',
          'On le fixe avec des colliers, et on prévoit des tampons de visite pour déboucher.'
        ],
        retenir: 'PVC d’évacuation : couper, ébavurer, coller, et respecter la pente.',
        ex: [
          { t: 'action', q: 'Range chaque tuyau dans la bonne colonne.', check: s => s.ok, hint: 'Les PVC vont en évacuation, les autres en alimentation.', sol: [['tap', 'cuivre'], ['tap', 'per'], ['tap', 'mc'], ['tap', 'pvc40'], ['tap', 'pvc40'], ['tap', 'pvc100'], ['tap', 'pvc100']], why: 'Alimentation sous pression ; évacuation par gravité.' },
          { t: 'order', q: 'Assembler deux PVC d’évacuation : remets dans l’ordre.', items: ['Couper le tube d’équerre', 'Ébavurer et nettoyer', 'Encoller les deux parties', 'Emboîter sans tourner et laisser sécher'], why: 'Une coupe nette et propre garantit un collage étanche.' },
          { t: 'qcm', q: 'Le PVC d’évacuation fonctionne…', choices: ['sous forte pression', 'par gravité, grâce à la pente', 'grâce au compteur', 'avec une pompe obligatoire'], answer: 1, why: 'Les eaux usées descendent toutes seules.' }
        ]
      },
      {
        id: 'diametres', title: 'Les diamètres d’alimentation',
        scene: {
          type: 'rules', tip: 'Choisis le point d’eau, puis le diamètre de tube PER (extérieur).',
          controls: [
            { id: 'app', label: 'Point d’eau', options: [{ v: 'lavabo', label: 'Lavabo' }, { v: 'wc', label: 'WC' }, { v: 'douche', label: 'Douche' }, { v: 'general', label: 'Arrivée générale' }], value: 'lavabo' },
            { id: 'd', label: 'Diamètre PER', options: [{ v: 12, label: 'Ø 12' }, { v: 16, label: 'Ø 16' }, { v: 20, label: 'Ø 20' }], value: 20 }
          ],
          draw: st => `<path d="M30 80 L300 80" stroke="#2e6fd8" stroke-width="${st.d * 1.3}" stroke-linecap="round"/><text x="180" y="130" text-anchor="middle" class="sv-text small">Tube PER Ø ${st.d} mm</text>`,
          verdict: st => {
            const need = { lavabo: 12, wc: 12, douche: 16, general: 20 }[st.app];
            if (st.d < need) return { ok: false, short: 'Trop petit', msg: `Repère courant : Ø ${need} au minimum ici.` };
            if (st.d > need + 4) return { ok: false, short: 'Inutilement gros', msg: `Repère courant : Ø ${need} suffit ici.` };
            return { ok: true, short: 'Bon diamètre', msg: `Ø ${need} : repère courant (à vérifier selon la longueur et la pression).` };
          }
        },
        text: [
          'Un tuyau trop fin donne un filet d’eau, surtout si plusieurs robinets coulent en même temps.',
          'Repères courants en PER : Ø 12 pour un lavabo ou un WC, Ø 16 pour une douche, une baignoire ou un évier, Ø 20 pour l’arrivée générale.',
          'Ces valeurs dépendent de la longueur et de la pression : à vérifier pour chaque projet.'
        ],
        retenir: 'Plus il y a d’eau à passer, plus le diamètre est gros : 12, 16, 20.',
        ex: [
          { t: 'action', q: 'Choisis le diamètre adapté à la douche.', check: s => s.app === 'douche' && s.ok, hint: 'Choisis Douche, puis le repère courant.', sol: [['set', 'app', 'douche'], ['set', 'd', 16]], why: 'Une douche demande un bon débit : Ø 16.' },
          { t: 'match', q: 'Associe le point d’eau au repère courant.', pairs: [['Lavabo', 'Ø 12'], ['Douche', 'Ø 16'], ['Arrivée générale', 'Ø 20']], why: 'Le diamètre suit le débit demandé.' },
          { t: 'qcm', q: 'Pourquoi l’arrivée générale est-elle plus grosse ?', choices: ['Pour faire joli', 'Parce qu’elle alimente tous les robinets à la fois', 'Pour réduire la pression', 'C’est obligatoire pour le gaz'], answer: 1, why: 'Elle doit fournir le débit de toute la maison.' }
        ]
      },
      {
        id: 'raccords', title: 'Raccords et étanchéité',
        scene: { type: 'seal', joint: 'plat', tip: 'Choisis le type de raccord et le produit d’étanchéité.' },
        text: [
          'Un raccord fileté conique (mâle dans femelle) s’étanche dans le filet : téflon ou filasse avec pâte.',
          'Un raccord à écrou avec portée plate s’étanche par un joint plat (fibre ou caoutchouc) : pas de téflon.',
          'On serre fermement, sans forcer au point d’écraser le joint ou de fendre l’écrou.'
        ],
        retenir: 'Filet conique → téflon ou filasse ; écrou à portée plate → joint plat.',
        ex: [
          { t: 'action', q: 'Rends le raccord à écrou étanche.', check: s => s.type === 'plat' && s.tight, hint: 'Sur un écrou à portée plate, c’est un joint qui étanche.', sol: [['set', 'type', 'plat'], ['set', 'prod', 'joint']], why: 'Le joint fibre écrasé entre les portées fait l’étanchéité.' },
          { t: 'match', q: 'Associe le raccord au bon produit.', pairs: [['Filetage conique mâle/femelle', 'Téflon ou filasse + pâte'], ['Écrou à portée plate', 'Joint fibre ou caoutchouc']], why: 'Le filet étanche lui-même dans un cas, le joint dans l’autre.' },
          { t: 'qcm', q: 'Mettre du téflon sur le filetage d’un écrou à joint plat…', choices: ['est indispensable', 'ne sert à rien : c’est le joint qui étanche', 'remplace le joint', 'est interdit par la loi'], answer: 1, why: 'Le filet de l’écrou ne sert qu’à serrer.' }
        ]
      }
    ],
    exam: [
      { t: 'qcm', q: 'Quel tuyau se colle ?', choices: ['Le cuivre', 'Le PER', 'Le PVC', 'Le multicouche'], answer: 2, why: 'Le PVC d’évacuation se colle.' },
      { t: 'qcm', q: 'Quelle couleur de gaine indique souvent l’eau chaude ?', choices: ['Bleue', 'Rouge', 'Verte', 'Jaune'], answer: 1, why: 'Rouge pour le chaud, bleu pour le froid (usage courant).' },
      { t: 'qcm', q: 'Quel tube contient une feuille d’aluminium ?', choices: ['Le multicouche', 'Le PER', 'Le PVC', 'Le cuivre'], answer: 0, why: 'L’aluminium lui fait garder sa forme.' },
      { t: 'qcm', q: 'Avec quoi étanche-t-on un raccord fileté conique ?', choices: ['Un joint plat', 'Du téflon ou de la filasse', 'Du scotch d’électricien', 'Rien'], answer: 1, why: 'L’étanchéité se fait dans le filet.' },
      { t: 'calc', q: 'Cuivre 12/14 : épaisseur de la paroi en mm ?', answer: 1, unit: 'mm', why: '(14 − 12) ÷ 2 = 1 mm.' },
      { t: 'qcm', q: 'Quel diamètre de PER pour un lavabo (repère courant) ?', choices: ['Ø 12', 'Ø 40', 'Ø 100', 'Ø 6'], answer: 0, why: 'Ø 12 suffit pour un lavabo.' }
    ]
  });
})();
