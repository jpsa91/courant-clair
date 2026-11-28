/* Plomberie — P3 Évacuation */
(function () {
  CC.addModule({
    id: 'plomb-p3', track: 'plomb', num: 'P3', title: 'Évacuation',
    lessons: [
      {
        id: 'siphon', title: 'Le siphon et les odeurs',
        scene: { type: 'siphon', mode: 'odeur', tip: 'Après une longue absence, le siphon s’est vidé…' },
        text: [
          'Sous chaque évier, lavabo ou douche, le tuyau forme un U : le siphon.',
          'L’eau qui reste au fond du U, la garde d’eau (environ 5 cm), bloque les odeurs des égouts.',
          'Si le siphon se vide (absence, évaporation), les odeurs remontent : il suffit souvent de faire couler de l’eau.'
        ],
        retenir: 'La garde d’eau du siphon est un bouchon d’eau qui arrête les odeurs.',
        ex: [
          { t: 'action', q: 'Ça sent mauvais : supprime les odeurs.', check: s => s.full && s.wasEmpty, hint: 'Remplis le siphon.', sol: [['set', 'pour', 'go']], why: 'La garde d’eau est reconstituée : les odeurs sont bloquées.' },
          { t: 'qcm', q: 'À quoi sert l’eau qui reste dans le siphon ?', choices: ['À rien', 'À bloquer les odeurs', 'À augmenter la pression', 'À rincer le robinet'], answer: 1, why: 'C’est un bouchon d’eau anti-odeurs.' },
          { t: 'calc', q: 'Garde d’eau de 5 cm : combien de millimètres ?', answer: 50, unit: 'mm', why: '5 cm = 50 mm.' }
        ]
      },
      {
        id: 'diametres-evac', title: 'Les diamètres d’évacuation',
        scene: {
          type: 'rules', tip: 'Choisis l’appareil, puis le diamètre du tuyau PVC.',
          controls: [
            { id: 'app', label: 'Appareil', options: [{ v: 'lavabo', label: 'Lavabo' }, { v: 'douche', label: 'Douche' }, { v: 'evier', label: 'Évier' }, { v: 'll', label: 'Lave-linge' }, { v: 'wc', label: 'WC' }], value: 'lavabo' },
            { id: 'd', label: 'Diamètre PVC', options: [{ v: 32, label: 'Ø 32' }, { v: 40, label: 'Ø 40' }, { v: 100, label: 'Ø 100' }], value: 100 }
          ],
          draw: st => `<rect x="30" y="${80 - st.d / 4}" width="280" height="${st.d / 2}" rx="${st.d / 4}" fill="#9aa0a6" stroke="#14140f" stroke-width="2"/><text x="180" y="150" text-anchor="middle" class="sv-text small">PVC Ø ${st.d} mm</text>`,
          verdict: st => {
            const need = { lavabo: 32, douche: 40, evier: 40, ll: 40, wc: 100 }[st.app];
            return st.d === need ? { ok: true, short: 'Bon diamètre', msg: `Ø ${need} pour cet appareil.` } : { ok: false, short: st.d < need ? 'Trop petit : risque de bouchon' : 'Trop gros pour cet appareil', msg: 'Cherche le diamètre habituel.' };
          }
        },
        text: [
          'Plus un appareil rejette d’eau ou de matières, plus son évacuation est grosse.',
          'Lavabo : Ø 32 ; douche, baignoire, évier, lave-linge, lave-vaisselle : Ø 40.',
          'WC et descente principale (chute) : Ø 100.'
        ],
        retenir: 'Ø 32 lavabo, Ø 40 douche/évier/machines, Ø 100 WC et chute.',
        ex: [
          { t: 'action', q: 'Donne au WC le bon diamètre d’évacuation.', check: s => s.app === 'wc' && s.ok, hint: 'Choisis WC.', sol: [['set', 'app', 'wc'], ['set', 'd', 100]], why: 'Le WC évacue des matières : Ø 100.' },
          { t: 'match', q: 'Associe l’appareil à son diamètre.', pairs: [['Lavabo', 'Ø 32'], ['Douche', 'Ø 40'], ['WC', 'Ø 100']], why: 'Le diamètre suit le débit et les matières.' },
          { t: 'qcm', q: 'Peut-on raccorder une douche en Ø 32 ?', choices: ['Oui, c’est mieux', 'Non : Ø 40 au minimum pour évacuer assez vite', 'Oui avec du téflon', 'Seulement à l’étage'], answer: 1, why: 'Une douche débite beaucoup : Ø 40.' }
        ]
      },
      {
        id: 'ventilation', title: 'La ventilation des évacuations',
        scene: { type: 'siphon', mode: 'vent', tip: 'Vide la baignoire du dessus, avec et sans ventilation.' },
        text: [
          'Quand beaucoup d’eau descend dans la chute, elle aspire l’air derrière elle, comme un piston.',
          'Sans entrée d’air, elle aspire l’eau des siphons voisins : c’est le siphonnage, et les odeurs arrivent.',
          'La chute est donc prolongée jusqu’au toit (ventilation primaire), ou équipée d’un clapet aérateur.'
        ],
        retenir: 'Une chute ventilée protège la garde d’eau des siphons.',
        ex: [
          { t: 'action', q: 'Vide la baignoire du dessus sans désamorcer le siphon.', check: s => s.drained && s.full && s.vent, hint: 'Ventile la chute avant de vider.', sol: [['set', 'vent', 1], ['set', 'flush', 'go']], why: 'L’air entre par la ventilation : la garde d’eau reste en place.' },
          { t: 'qcm', q: 'Le lavabo glougloute et sent mauvais quand la baignoire se vide. Cause probable ?', choices: ['Pression trop forte', 'Mauvaise ventilation de l’évacuation', 'Compteur défectueux', 'Eau trop chaude'], answer: 1, why: 'Le siphon est aspiré faute d’entrée d’air.' },
          { t: 'match', q: 'Associe.', pairs: [['Ventilation primaire', 'Chute prolongée jusqu’au toit'], ['Clapet aérateur', 'Laisse entrer l’air, bloque les odeurs'], ['Siphonnage', 'Garde d’eau aspirée']], why: 'Ventiler, c’est laisser entrer l’air au bon endroit.' }
        ]
      },
      {
        id: 'deboucher', title: 'Déboucher',
        scene: { type: 'unclog', clog: 'siphon', tip: 'Le lavabo se vide mal. Essaie les outils.' },
        text: [
          'La plupart des bouchons de lavabo sont dans le siphon : cheveux et savon.',
          'On commence par la ventouse, puis on démonte le siphon au-dessus d’une bassine.',
          'Si le bouchon est plus loin, on utilise un furet ; les produits chimiques sont à éviter.'
        ],
        retenir: 'Ventouse, puis démontage du siphon, puis furet : du plus simple au plus long.',
        ex: [
          { t: 'action', q: 'Débouche le lavabo sans produit chimique.', check: s => s.cleared && !s.tried.includes('chimique'), hint: 'Commence par la ventouse.', sol: [['set', 'ventouse', 'go']], why: 'Bouchon proche : la ventouse suffit.' },
          { t: 'order', q: 'Démonter un siphon : remets dans l’ordre.', items: ['Placer une bassine dessous', 'Dévisser les écrous à la main', 'Nettoyer le siphon', 'Remonter avec les joints bien en place', 'Faire couler l’eau et vérifier'], why: 'On récupère l’eau, on nettoie, on vérifie l’étanchéité.' },
          { t: 'qcm', q: 'Pourquoi éviter les déboucheurs chimiques ?', choices: ['Ils sont trop efficaces', 'Ils sont dangereux et abîment les tuyaux', 'Ils sentent bon', 'Ils sont interdits partout'], answer: 1, why: 'Brûlures, vapeurs, joints et tuyaux abîmés.' }
        ]
      }
    ],
    exam: [
      { t: 'qcm', q: 'Quel diamètre d’évacuation pour un évier ?', choices: ['Ø 32', 'Ø 40', 'Ø 100', 'Ø 12'], answer: 1, why: 'Évier : Ø 40.' },
      { t: 'qcm', q: 'Quel diamètre pour une chute qui reçoit des WC ?', choices: ['Ø 40', 'Ø 100', 'Ø 32', 'Ø 20'], answer: 1, why: 'Chute avec WC : Ø 100.' },
      { t: 'qcm', q: 'Un siphon vide laisse passer…', choices: ['la pression', 'les odeurs', 'l’électricité', 'le bruit seulement'], answer: 1, why: 'Sans garde d’eau, rien ne bloque les gaz des égouts.' },
      { t: 'qcm', q: 'Le siphonnage, c’est…', choices: ['un siphon trop serré', 'la garde d’eau aspirée par l’écoulement', 'un siphon neuf', 'une fuite d’eau chaude'], answer: 1, why: 'L’écoulement aspire l’eau du siphon faute d’air.' },
      { t: 'qcm', q: 'Bouchon loin dans la canalisation : quel outil ?', choices: ['Une ventouse', 'Un furet', 'Un tournevis', 'Du téflon'], answer: 1, why: 'Le furet va chercher le bouchon loin.' },
      { t: 'calc', q: 'Tuyau de 2,5 m à 2 cm/m : dénivelé en cm ?', answer: 5, unit: 'cm', why: '2,5 × 2 = 5 cm.' }
    ]
  });
})();
