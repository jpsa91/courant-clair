/* Électricité — M5 Éclairage */
(function () {
  const lampe = { Vn: 230, P: 60 };
  const SIMPLE = { N: [40, 190], P: [40, 50], A: [140, 50], B: [230, 50], C: [310, 50], D: [310, 190] };
  const DOUBLE = { N: [30, 200], P: [30, 40], T1: [150, 40], T2: [280, 40], M1: [150, 110], M2: [280, 110], U1: [150, 200], U2: [280, 200] };
  const VV = { N: [30, 190], P: [30, 100], C1: [100, 100], A1: [150, 60], B1: [150, 140], A2: [230, 60], B2: [230, 140], C2: [270, 100], Q: [320, 100], R: [320, 190] };
  const TL = { N: [30, 205], P: [30, 40], T1: [90, 40], T2: [150, 40], T3: [210, 40], T4: [300, 40], U1: [90, 100], U2: [150, 100], U3: [210, 100], W: [150, 160], X: [150, 205], C: [300, 105], D: [300, 205] };
  const MIN = { N: [30, 205], P: [30, 40], T1: [90, 40], T2: [150, 40], T4: [230, 40], T5: [320, 40], U1: [90, 100], U2: [150, 100], W: [120, 160], X: [120, 205], C: [230, 105], D: [230, 205], E: [320, 105], F: [320, 205], Y: [120, 100] };

  CC.addModule({
    id: 'elec-m5', track: 'elec', num: 'M5', title: 'Éclairage',
    lessons: [
      {
        id: 'simple', title: 'Le simple allumage',
        scene: {
          type: 'circuit', nodes: SIMPLE, ac: true, iref: 0.3,
          parts: [
            { id: 'src', t: 'ac', a: 'N', b: 'P', label: '230 V' },
            { id: 'w1', t: 'wire', a: 'P', b: 'A', label: 'phase', color: '#8d5524' },
            { id: 'S', t: 'switch', a: 'A', b: 'B', label: 'Interrupteur' },
            { id: 'w2', t: 'wire', a: 'B', b: 'C', label: 'retour lampe', color: '#e5372c' },
            { id: 'L', t: 'lamp', a: 'C', b: 'D', ...lampe, label: 'Lampe' },
            { id: 'w3', t: 'wire', a: 'D', b: 'N', label: 'neutre', color: '#2e6fd8' }
          ]
        },
        text: [
          'Un interrupteur commande une lampe depuis un seul endroit.',
          'Il coupe toujours la phase, jamais le neutre : lampe éteinte, la douille n’est plus sous tension par la phase.',
          'Le fil qui va de l’interrupteur à la lampe s’appelle le retour lampe.'
        ],
        retenir: 'L’interrupteur coupe la phase ; le neutre va directement à la lampe.',
        ex: [
          { t: 'action', q: 'Allume la lampe.', check: s => s.lit('L'), hint: 'Touche l’interrupteur.', sol: [['tap', 'S']], why: 'La phase passe par l’interrupteur fermé jusqu’à la lampe.' },
          { t: 'qcm', q: 'Quel fil l’interrupteur doit-il couper ?', choices: ['Le neutre', 'La phase', 'La terre', 'N’importe lequel'], answer: 1, why: 'Couper la phase met la lampe hors tension quand elle est éteinte.' },
          { t: 'calc', q: 'Combien de points lumineux au maximum sur un circuit d’éclairage (1,5 mm², 16 A) ?', answer: 8, tol: 0, why: 'La NF C 15-100 limite un circuit d’éclairage à 8 points lumineux.' }
        ]
      },
      {
        id: 'double', title: 'Le double allumage',
        scene: {
          type: 'circuit', nodes: DOUBLE, ac: true, iref: 0.3, tip: 'Un double interrupteur = deux interrupteurs dans le même boîtier.',
          parts: [
            { id: 'src', t: 'ac', a: 'N', b: 'P', label: '230 V' },
            { id: 'w1', t: 'wire', a: 'P', b: 'T1' }, { id: 'w2', t: 'wire', a: 'T1', b: 'T2' },
            { id: 'S1', t: 'switch', a: 'T1', b: 'M1', label: 'Touche 1', labelPos: 'left' },
            { id: 'S2', t: 'switch', a: 'T2', b: 'M2', label: 'Touche 2', labelPos: 'left' },
            { id: 'L1', t: 'lamp', a: 'M1', b: 'U1', ...lampe, label: 'Plafonnier', labelPos: 'left' },
            { id: 'L2', t: 'lamp', a: 'M2', b: 'U2', ...lampe, label: 'Applique', labelPos: 'left' },
            { id: 'w3', t: 'wire', a: 'U2', b: 'U1' }, { id: 'w4', t: 'wire', a: 'U1', b: 'N' }
          ]
        },
        text: [
          'Le double allumage commande deux lampes (ou deux groupes) depuis un même endroit.',
          'Une phase arrive, et deux retours lampe repartent : un par touche.',
          'C’est deux simples allumages réunis dans un seul boîtier.'
        ],
        retenir: 'Double allumage : 1 phase entrante, 2 retours lampe.',
        ex: [
          { t: 'action', q: 'Allume seulement l’applique.', check: s => s.lit('L2') && !s.lit('L1'), hint: 'Touche 2 seulement.', sol: [['tap', 'S2']], why: 'Chaque touche commande son propre retour lampe.' },
          { t: 'calc', q: 'Combien de retours lampe partent d’un double interrupteur ?', answer: 2, tol: 0, why: 'Une touche = un retour lampe.' },
          { t: 'qcm', q: 'Quel exemple correspond à un double allumage ?', choices: ['Un couloir commandé de deux bouts', 'Un plafonnier et une applique commandés du même endroit', 'Une lampe avec minuterie', 'Une prise commandée'], answer: 1, why: 'Deux lampes, un seul emplacement de commande.' }
        ]
      },
      {
        id: 'vaetvient', title: 'Le va-et-vient',
        scene: {
          type: 'circuit', nodes: VV, ac: true, iref: 0.3, tip: 'Chaque inter bascule entre deux fils (les navettes).',
          parts: [
            { id: 'src', t: 'ac', a: 'N', b: 'P', label: '230 V' },
            { id: 'w0', t: 'wire', a: 'P', b: 'C1' },
            { id: 'K1', t: 'spdt', c: 'C1', a: 'A1', b: 'B1', pos: 'a', label: 'Inter du bas', ly: -24 },
            { id: 'n1', t: 'wire', a: 'A1', b: 'A2', label: 'navette 1' },
            { id: 'n2', t: 'wire', a: 'B1', b: 'B2', label: 'navette 2' },
            { id: 'K2', t: 'spdt', c: 'C2', a: 'A2', b: 'B2', pos: 'b', label: 'Inter du haut', ly: -24 },
            { id: 'w1', t: 'wire', a: 'C2', b: 'Q' },
            { id: 'L', t: 'lamp', a: 'Q', b: 'R', ...lampe, label: 'Lampe' },
            { id: 'w2', t: 'wire', a: 'R', b: 'N' }
          ]
        },
        text: [
          'Le va-et-vient commande une lampe depuis deux endroits : bas et haut d’un escalier, deux bouts d’un couloir.',
          'Chaque inter envoie la phase sur l’une ou l’autre des deux navettes.',
          'La lampe s’allume quand les deux inters choisissent la même navette.'
        ],
        retenir: 'Va-et-vient : 2 inters reliés par 2 navettes ; on allume ou éteint de chaque côté.',
        ex: [
          { t: 'action', q: 'La lampe est éteinte. Allume-la en touchant uniquement l’inter du haut.', check: s => s.lit('L') && s.parts.K1.pos === 'a', hint: 'Ne touche pas l’inter du bas.', sol: [['tap', 'K2']], why: 'Les deux inters sont maintenant sur la même navette.' },
          { t: 'match', q: 'Associe la borne au fil.', pairs: [['Commun de l’inter du bas', 'Phase'], ['Commun de l’inter du haut', 'Retour lampe'], ['Les deux autres bornes', 'Navettes']], why: 'La phase entre par un commun, le retour lampe sort par l’autre.' },
          { t: 'qcm', q: 'Combien de navettes relient deux interrupteurs va-et-vient ?', choices: ['1', '2', '3', '4'], answer: 1, why: 'Deux navettes, une pour chaque position.' }
        ]
      },
      {
        id: 'telerupteur', title: 'Le télérupteur',
        scene: {
          type: 'circuit', nodes: TL, ac: true, iref: 0.3, tip: 'Appuie sur un poussoir : la bobine fait basculer le contact (en haut à droite).',
          parts: [
            { id: 'src', t: 'ac', a: 'N', b: 'P', label: '230 V', labelPos: 'right' },
            { id: 'w1', t: 'wire', a: 'P', b: 'T1' }, { id: 'w2', t: 'wire', a: 'T1', b: 'T2' }, { id: 'w3', t: 'wire', a: 'T2', b: 'T3' }, { id: 'w4', t: 'wire', a: 'T3', b: 'T4' },
            { id: 'P1', t: 'push', a: 'T1', b: 'U1' }, { id: 'P2', t: 'push', a: 'T2', b: 'U2' }, { id: 'P3', t: 'push', a: 'T3', b: 'U3' },
            { id: 'u1', t: 'wire', a: 'U1', b: 'U2', thin: true }, { id: 'u2', t: 'wire', a: 'U3', b: 'U2', thin: true },
            { id: 'TLc', t: 'coil', a: 'U2', b: 'W', R: 2000, tag: 'TL', mode: 'tl' },
            { id: 'w5', t: 'wire', a: 'W', b: 'X' },
            { id: 'K', t: 'contact', a: 'T4', b: 'C', by: 'TLc' },
            { id: 'L', t: 'lamp', a: 'C', b: 'D', ...lampe, label: 'Lampe' },
            { id: 'w6', t: 'wire', a: 'D', b: 'X' }, { id: 'w7', t: 'wire', a: 'X', b: 'N' }
          ],
          deco: [{ text: 'P1', x: 72, y: 74 }, { text: 'P2', x: 132, y: 74 }, { text: 'P3', x: 192, y: 74 }, { text: 'Bobine', x: 190, y: 134 }]
        },
        text: [
          'Avec plus de deux points de commande (long couloir, cage d’escalier), on utilise des boutons-poussoirs et un télérupteur.',
          'Chaque appui envoie une impulsion à la bobine du télérupteur, qui bascule son contact : allumé, puis éteint.',
          'On peut ajouter autant de poussoirs que l’on veut, tous branchés en parallèle.'
        ],
        retenir: 'Télérupteur : une impulsion = un changement d’état.',
        ex: [
          { t: 'action', q: 'Allume la lampe avec le poussoir P3.', check: s => s.lit('L') && s.has('press:P3'), hint: 'Touche P3 une fois.', sol: [['tap', 'P3']], why: 'L’impulsion bascule le contact : la lampe s’allume.' },
          { t: 'qcm', q: 'Un poussoir, c’est…', choices: ['un interrupteur qui reste en position', 'un bouton qui ne ferme que pendant l’appui', 'un disjoncteur', 'une prise'], answer: 1, why: 'Il revient seul : il donne juste une impulsion.' },
          { t: 'match', q: 'Associe.', pairs: [['Poussoir', 'Donne une impulsion'], ['Bobine du télérupteur', 'Reçoit l’impulsion'], ['Contact du télérupteur', 'Allume ou éteint la lampe']], why: 'Le circuit de commande pilote le circuit de puissance.' }
        ]
      },
      {
        id: 'minuterie', title: 'Minuterie et détecteur',
        scene: {
          type: 'circuit', nodes: MIN, ac: true, iref: 0.3, tip: 'Appuie sur un poussoir, ou passe devant le détecteur.',
          parts: [
            { id: 'src', t: 'ac', a: 'N', b: 'P', label: '230 V', labelPos: 'right' },
            { id: 'w1', t: 'wire', a: 'P', b: 'T1' }, { id: 'w2', t: 'wire', a: 'T1', b: 'T2' }, { id: 'w3', t: 'wire', a: 'T2', b: 'T4' }, { id: 'w4', t: 'wire', a: 'T4', b: 'T5' },
            { id: 'P1', t: 'push', a: 'T1', b: 'U1' }, { id: 'P2', t: 'push', a: 'T2', b: 'U2' },
            { id: 'u1', t: 'wire', a: 'U1', b: 'Y', thin: true }, { id: 'u2', t: 'wire', a: 'U2', b: 'Y', thin: true },
            { id: 'M', t: 'coil', a: 'Y', b: 'W', R: 2000, tag: 'MIN', mode: 'min', dur: 6 },
            { id: 'w5', t: 'wire', a: 'W', b: 'X' },
            { id: 'K', t: 'contact', a: 'T4', b: 'C', by: 'M' },
            { id: 'L1', t: 'lamp', a: 'C', b: 'D', ...lampe },
            { id: 'DET', t: 'detector', a: 'T5', b: 'E', dur: 5 },
            { id: 'L2', t: 'lamp', a: 'E', b: 'F', ...lampe },
            { id: 'w6', t: 'wire', a: 'F', b: 'D' }, { id: 'w7', t: 'wire', a: 'D', b: 'X' }, { id: 'w8', t: 'wire', a: 'X', b: 'N' }
          ],
          deco: [{ text: 'P1', x: 72, y: 74 }, { text: 'P2', x: 130, y: 74 }, { text: 'Minuterie', x: 172, y: 134 }, { text: 'Couloir', x: 230, y: 222 }, { text: 'Détecteur', x: 290, y: 76 }, { text: 'Entrée', x: 320, y: 222 }]
        },
        text: [
          'La minuterie allume pendant un temps réglé, puis éteint toute seule : idéal pour une cage d’escalier.',
          'Le détecteur de présence allume quand quelqu’un passe, et éteint après un délai sans mouvement.',
          'Les deux évitent les lampes oubliées allumées.'
        ],
        retenir: 'Minuterie = durée après un appui ; détecteur = allumage au passage.',
        ex: [
          { t: 'action', q: 'Lance la minuterie du couloir.', check: s => s.lit('L1') && s.has('coil:M'), hint: 'Appuie sur P1 ou P2.', sol: [['tap', 'P1']], why: 'L’impulsion lance la minuterie : le couloir s’allume pour quelques secondes.' },
          { t: 'qcm', q: 'Où un détecteur de présence est-il le plus utile ?', choices: ['Dans un salon où l’on lit sans bouger', 'Dans une entrée ou un garage où l’on ne fait que passer', 'Dans une chambre la nuit', 'Sur une prise de courant'], answer: 1, why: 'Il détecte le mouvement : parfait pour les lieux de passage.' },
          { t: 'order', q: 'Que se passe-t-il avec une minuterie ?', items: ['On appuie sur un poussoir', 'La lampe s’allume', 'Le temps réglé s’écoule', 'La lampe s’éteint seule'], why: 'Une impulsion, puis extinction automatique.' }
        ]
      }
    ],
    exam: [
      { t: 'qcm', q: 'Pour commander une lampe depuis 4 endroits, on utilise plutôt…', choices: ['un simple allumage', 'un double allumage', 'des poussoirs et un télérupteur', 'un va-et-vient seul'], answer: 2, why: 'Au-delà de deux points de commande, le télérupteur est la solution simple.' },
      { t: 'qcm', q: 'Comment s’appelle le fil entre l’interrupteur et la lampe ?', choices: ['Le neutre', 'Le retour lampe', 'La navette', 'La terre'], answer: 1, why: 'Il « retourne » la phase commandée vers la lampe.' },
      { t: 'qcm', q: 'Quelle section pour un circuit d’éclairage ?', choices: ['1,5 mm²', '2,5 mm²', '4 mm²', '6 mm²'], answer: 0, why: 'Éclairage : 1,5 mm² protégé en 16 A.' },
      { t: 'qcm', q: 'Les poussoirs d’un télérupteur sont branchés…', choices: ['en série', 'en parallèle', 'sur la terre', 'sur le neutre seulement'], answer: 1, why: 'Chacun peut envoyer l’impulsion : en parallèle.' },
      { t: 'calc', q: 'Une minuterie réglée sur 2 min 30 s : combien de secondes ?', answer: 150, tol: 0, unit: 's', why: '2 × 60 + 30 = 150 s.' },
      { t: 'qcm', q: 'Dans un va-et-vient, la lampe est allumée quand…', choices: ['les deux inters sont sur la même navette', 'un seul inter est fermé', 'les inters sont démontés', 'le neutre est coupé'], answer: 0, why: 'Le courant ne trouve un chemin que si les deux inters choisissent la même navette.' }
    ]
  });
})();
