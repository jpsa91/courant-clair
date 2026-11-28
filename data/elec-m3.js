/* Électricité — M3 Sécurité */
(function () {
  // Circuit prises : source 230 V, disjoncteur C16, trois appareils et un « court-circuit ».
  const OV = { Na: [30, 190], Pa: [30, 40], Q: [90, 40], X1: [140, 40], X2: [205, 40], X3: [270, 40], X4: [330, 40], Y1: [140, 190], Y2: [205, 190], Y3: [270, 190], Y4: [330, 190] };

  CC.addModule({
    id: 'elec-m3', track: 'elec', num: 'M3', title: 'Sécurité',
    lessons: [
      {
        id: 'corps', title: 'Les effets du courant sur le corps',
        scene: { type: 'body', tip: 'Augmente le courant et lis l’effet sur le corps.' },
        text: [
          'Le corps humain conduit le courant, surtout la peau mouillée.',
          'Quelques milliampères suffisent : à 10 mA, les muscles se bloquent et on ne peut plus lâcher le fil.',
          'À 30 mA, la respiration peut s’arrêter ; dès 75 mA, le cœur peut s’affoler (fibrillation).'
        ],
        retenir: 'Quelques dizaines de milliampères peuvent tuer : jamais de travail sous tension.',
        ex: [
          { t: 'action', q: 'Règle le courant au seuil où l’on ne peut plus lâcher le fil.', check: s => s.mA === 10, hint: 'C’est 10 mA.', sol: [['set', 'step', 3]], why: 'À 10 mA, les muscles se contractent : la main reste collée.' },
          { t: 'calc', q: '230 V sur un corps de 1 000 Ω (valeur d’exemple) : combien de milliampères ?', answer: 230, unit: 'mA', why: 'I = U ÷ R = 230 ÷ 1 000 = 0,23 A = 230 mA : mortel.' },
          { t: 'order', q: 'Range les effets du plus faible au plus fort courant.', items: ['Picotement', 'Impossible de lâcher', 'Arrêt de la respiration', 'Fibrillation du cœur'], why: '0,5 mA, 10 mA, 30 mA, 75 mA.' }
        ]
      },
      {
        id: 'terre', title: 'La terre et la liaison équipotentielle',
        scene: { type: 'earthfault', tip: 'Provoque le défaut, touche la machine, puis protège-la.' },
        text: [
          'Si un fil de phase touche la carcasse en métal d’un appareil, la carcasse se retrouve sous tension.',
          'Le fil de terre (vert-jaune) offre au courant de fuite un chemin vers le sol, plutôt que ton corps.',
          'Cette fuite est détectée par le différentiel 30 mA, qui coupe aussitôt.',
          'La liaison équipotentielle relie entre elles les parties métalliques pour qu’elles restent au même potentiel.'
        ],
        retenir: 'Terre + différentiel 30 mA : le duo qui protège les personnes.',
        ex: [
          { t: 'action', q: 'Branche la terre et le différentiel, puis provoque le défaut : le courant doit être coupé.', check: s => s.earth && s.diff && s.fault && s.tripped, hint: 'Branche la terre, mets le différentiel, puis « Provoquer le défaut ».', sol: [['set', 'earth', 1], ['set', 'diff', 1], ['set', 'fault', 'go']], why: 'La fuite part à la terre, le différentiel la voit et coupe.' },
          { t: 'qcm', q: 'Sans terre ni différentiel, on touche la carcasse en défaut. Que se passe-t-il ?', choices: ['Rien', 'Le courant passe par la personne', 'Le disjoncteur coupe tout de suite', 'L’appareil s’arrête'], answer: 1, why: 'Le seul chemin vers le sol, c’est le corps : électrisation.' },
          { t: 'qcm', q: 'À quoi sert la liaison équipotentielle ?', choices: ['À éclairer la salle de bains', 'À mettre les masses métalliques au même potentiel', 'À économiser de l’énergie', 'À remplacer le différentiel'], answer: 1, why: 'Sans différence de potentiel entre deux masses, pas de courant dans le corps qui les touche.' }
        ]
      },
      {
        id: 'differentiel', title: 'Le différentiel 30 mA',
        scene: { type: 'diff', tip: 'Crée une fuite et regarde l’écart entre l’aller et le retour.' },
        text: [
          'Le différentiel compare le courant qui part par la phase et celui qui revient par le neutre.',
          'Normalement, c’est pareil ; s’il en manque, c’est qu’il fuit ailleurs, peut-être dans quelqu’un.',
          'Il coupe au plus tard quand l’écart atteint 30 mA.',
          'Son bouton T (test) simule une fuite : appuie dessus une fois par mois.'
        ],
        retenir: 'Le différentiel protège les personnes : il coupe dès 30 mA de fuite.',
        ex: [
          { t: 'action', q: 'Teste le différentiel avec son bouton.', check: s => s.tested && s.tripped, hint: 'Appuie sur « Bouton T (test) ».', sol: [['set', 'test', 'go']], why: 'Le test simule une fuite : il doit déclencher.' },
          { t: 'calc', q: 'Aller : 2,000 A ; retour : 1,970 A. Quelle fuite en mA ?', answer: 30, unit: 'mA', why: '2,000 − 1,970 = 0,030 A = 30 mA : le différentiel doit couper.' },
          { t: 'qcm', q: 'Qui protège quoi ?', choices: ['Le différentiel protège les personnes, le disjoncteur protège les câbles', 'Les deux protègent seulement les câbles', 'Le différentiel protège les câbles', 'Le disjoncteur protège les personnes des fuites'], answer: 0, why: 'Le différentiel détecte les fuites ; le disjoncteur, les surintensités.' }
        ]
      },
      {
        id: 'disjoncteur', title: 'Le disjoncteur : thermique, magnétique, courbes',
        scene: { type: 'curve', In: 16, tip: 'Change la courbe et le courant : où le disjoncteur coupe-t-il ?' },
        text: [
          'Le disjoncteur a deux détecteurs : un thermique qui chauffe doucement en cas de surcharge, un magnétique qui réagit à l’instant en cas de court-circuit.',
          'La courbe dit à partir de quand le magnétique coupe : B dès 3 à 5 fois le calibre, C dès 5 à 10 fois, D dès 10 à 20 fois.',
          'En maison, on utilise en général la courbe C.'
        ],
        retenir: 'Thermique = surcharge (lent) ; magnétique = court-circuit (instantané).',
        ex: [
          { t: 'action', q: 'Un moteur démarre avec une pointe de 100 A sur un 16 A. Choisis la courbe qui ne coupe pas instantanément.', check: s => Math.abs(s.I - 100) <= 2 && s.curve === 'D', hint: 'Règle 100 A puis essaie les courbes : il faut sortir de la zone instantanée.', sol: [['set', 'I', 100], ['set', 'curve', 'D']], why: '100 A = 6,25 × In : seule la courbe D (10 à 20 × In) laisse passer cette pointe.' },
          { t: 'match', q: 'Associe la courbe à sa zone magnétique.', pairs: [['Courbe B', '3 à 5 × In'], ['Courbe C', '5 à 10 × In'], ['Courbe D', '10 à 20 × In']], why: 'Plus la lettre avance, plus le seuil magnétique est haut.' },
          { t: 'calc', q: 'Un disjoncteur C16 coupe à coup sûr instantanément au-delà de combien d’ampères ?', answer: 160, unit: 'A', why: 'Courbe C : 10 × 16 A = 160 A.' }
        ]
      },
      {
        id: 'surcharge', title: 'Surcharge et court-circuit',
        scene: {
          type: 'circuit', nodes: OV, iref: 6, ac: true, thermalK: 3, vb: '0 0 360 225',
          tip: 'Allume les appareils un par un, ou provoque un court-circuit.',
          parts: [
            { id: 'src', t: 'ac', a: 'Na', b: 'Pa', V: 230, label: '230 V', labelPos: 'right' },
            { id: 'Q', t: 'breaker', a: 'Pa', b: 'Q', In: 16, curve: 'C', label: 'Disjoncteur' },
            { id: 'w1', t: 'wire', a: 'Q', b: 'X1' }, { id: 'w2', t: 'wire', a: 'X1', b: 'X2' }, { id: 'w3', t: 'wire', a: 'X2', b: 'X3' }, { id: 'w4', t: 'wire', a: 'X3', b: 'X4' },
            { id: 'rad', t: 'load', a: 'X1', b: 'Y1', P: 2000 },
            { id: 'bou', t: 'load', a: 'X2', b: 'Y2', P: 2200 },
            { id: 'fer', t: 'load', a: 'X3', b: 'Y3', P: 1500 },
            { id: 'cc', t: 'switch', a: 'X4', b: 'Y4' },
            { id: 'v1', t: 'wire', a: 'Y4', b: 'Y3' }, { id: 'v2', t: 'wire', a: 'Y3', b: 'Y2' }, { id: 'v3', t: 'wire', a: 'Y2', b: 'Y1' }, { id: 'v4', t: 'wire', a: 'Y1', b: 'Na' }
          ],
          deco: [{ icon: 'radiateur', x: 140, y: 72, s: .7 }, { icon: 'bouilloire', x: 205, y: 72, s: .7 }, { text: 'Fer', x: 270, y: 76 }, { text: 'Court-', x: 330, y: 70 }, { text: 'circuit', x: 330, y: 84 },
            { text: '2 000 W', x: 140, y: 212 }, { text: '2 200 W', x: 205, y: 212 }, { text: '1 500 W', x: 270, y: 212 }, { text: '⚡', x: 330, y: 212 }],
          hud: [{ label: 'I', of: 'Q', q: 'I', unit: 'A', d: 1 }, { fn: s => s.parts.Q.tripped ? 'DISJONCTÉ' : 'Calibre 16 A', cls: '' }]
        },
        text: [
          'Surcharge : trop d’appareils sur un même circuit, le courant dépasse le calibre et le câble chauffe.',
          'Le thermique coupe au bout de quelques secondes ou minutes.',
          'Court-circuit : la phase touche le neutre sans rien entre les deux ; le courant devient énorme et le magnétique coupe à l’instant.',
          'Pour réarmer, touche le disjoncteur après avoir supprimé la cause.'
        ],
        retenir: 'Surcharge = trop d’appareils ; court-circuit = phase contre neutre.',
        ex: [
          { t: 'action', q: 'Provoque une surcharge : le disjoncteur doit couper par échauffement.', check: s => s.has('trip:Q:th'), hint: 'Allume les trois appareils et attends quelques secondes.', sol: [['tap', 'rad'], ['tap', 'bou'], ['tap', 'fer'], ['wait', 4000]], why: '5 700 W ≈ 25 A sur un 16 A : le thermique finit par couper.' },
          { t: 'calc', q: 'Radiateur 2 000 W + bouilloire 2 200 W sur 230 V : combien d’ampères ? (au dixième)', answer: 18.26, tol: 0.1, unit: 'A', d: 1, why: '4 200 ÷ 230 ≈ 18,3 A : au-dessus de 16 A, surcharge.' },
          { t: 'qcm', q: 'Un court-circuit fait couper le disjoncteur…', choices: ['au bout de 10 minutes', 'instantanément, par le magnétique', 'jamais', 'seulement s’il pleut'], answer: 1, why: 'Le courant de court-circuit est énorme : le magnétique coupe à l’instant.' }
        ]
      },
      {
        id: 'consignation', title: 'Consignation (VAT) et habilitation',
        scene: { type: 'lockout', tip: 'Mets le circuit en sécurité dans le bon ordre.' },
        text: [
          'Avant de toucher un circuit, on le consigne : on le coupe, on empêche qu’on le remette, on vérifie que c’est le bon, puis on vérifie qu’il n’y a plus de tension.',
          'Cette vérification se fait avec un VAT (vérificateur d’absence de tension), testé avant et après sur une source connue.',
          'Au travail, seule une personne formée et habilitée par son employeur peut intervenir.'
        ],
        retenir: 'Séparer, condamner, identifier, vérifier l’absence de tension : dans cet ordre.',
        ex: [
          { t: 'action', q: 'Consigne le circuit dans le bon ordre.', check: s => s.ok && s.steps.join() === 'separer,condamner,identifier,vat', hint: 'Couper, cadenas, identifier, VAT.', sol: [['set', 'separer', 'go'], ['set', 'condamner', 'go'], ['set', 'identifier', 'go'], ['set', 'vat', 'go']], why: 'Ordre respecté : le circuit est consigné.' },
          { t: 'order', q: 'Utiliser un VAT : remets dans l’ordre.', items: ['Tester le VAT sur une source sous tension connue', 'Vérifier l’absence de tension sur tous les conducteurs', 'Retester le VAT sur la source connue'], why: 'On prouve que le VAT marche avant et après la mesure.' },
          { t: 'qcm', q: 'Qui délivre l’habilitation électrique d’un salarié ?', choices: ['La mairie', 'L’employeur, après une formation', 'Le fournisseur d’électricité', 'Personne, elle est automatique'], answer: 1, why: 'L’employeur habilite son salarié après une formation adaptée (norme NF C 18-510).' }
        ]
      }
    ],
    exam: [
      { t: 'qcm', q: 'À partir de quel courant les muscles peuvent-ils rester bloqués ?', choices: ['0,5 mA', '10 mA', '500 mA', '10 A'], answer: 1, why: 'Vers 10 mA : contraction, impossible de lâcher.' },
      { t: 'qcm', q: 'Quelle est la sensibilité des différentiels qui protègent les circuits d’une maison ?', choices: ['300 mA', '500 mA', '30 mA', '3 A'], answer: 2, why: 'Tous les circuits terminaux sont protégés par des différentiels 30 mA.' },
      { t: 'qcm', q: 'Le bouton T d’un différentiel sert à…', choices: ['le réarmer', 'simuler une fuite pour vérifier qu’il coupe', 'mesurer la tension', 'augmenter sa sensibilité'], answer: 1, why: 'Le test simule une fuite : à faire régulièrement.' },
      { t: 'calc', q: 'Quel courant fait couper à coup sûr instantanément un disjoncteur B20 ? (en A)', answer: 100, unit: 'A', why: 'Courbe B : 5 × 20 A = 100 A.' },
      { t: 'qcm', q: 'Pourquoi tester le VAT avant ET après la mesure ?', choices: ['Pour user la pile', 'Pour être sûr qu’il fonctionnait pendant la mesure', 'C’est inutile', 'Pour le calibrer'], answer: 1, why: 'Un VAT en panne afficherait « 0 V » sur un fil sous tension.' },
      { t: 'match', q: 'Associe le défaut à l’appareil qui coupe.', pairs: [['Fuite vers la terre', 'Différentiel'], ['Surcharge', 'Disjoncteur (thermique)'], ['Court-circuit', 'Disjoncteur (magnétique)']], why: 'Chaque défaut a son détecteur.' },
      { t: 'qcm', q: 'Un multimètre peut-il remplacer un VAT pour consigner ?', choices: ['Oui, toujours', 'Non : on utilise un VAT conforme à sa norme', 'Oui s’il est jaune', 'Seulement en triphasé'], answer: 1, why: 'Le VAT est un appareil normalisé dédié à la vérification d’absence de tension.' }
    ]
  });
})();
