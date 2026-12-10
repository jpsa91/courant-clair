/* CAP — Module 3 : Courant continu, alternatif et triphasé */
(function () {
  CC.CAP.addModule({
    id: 'cap03', num: '03', title: 'Continu, alternatif et triphasé', ep: 'EP2 (grandeurs) — base des moteurs',
    desc: 'Continu et alternatif, sinusoïde, fréquence, période, amplitude, valeur efficace, monophasé et triphasé, déphasage, facteur de puissance, puissances active/réactive/apparente, équilibrage, étoile et triangle.',
    lessons: [
      {
        id: 'acdc', title: 'Courant continu et courant alternatif', dur: 10, comp: ['C4'], know: ['grandeurs'], prereq: ['cap01/sens'],
        reuse: 'elec-m2/acdc',
        obj: 'Distinguer continu et alternatif et savoir où on les rencontre.',
        intro: 'Ta voiture fonctionne en 12 V continu, ta maison en 230 V alternatif, ton téléphone en 5 V continu. Pourquoi deux types de courant ?',
        scene: { reuse: 'elec-m2/acdc' },
        steps: [
          'En <b>continu</b> (DC, symbole =), la tension garde le même signe : piles, batteries, panneaux solaires, électronique.',
          'En <b>alternatif</b> (AC, symbole ~), la tension change de sens en permanence : le réseau électrique.',
          'L’alternatif se transforme facilement (transformateur) pour transporter l’énergie loin : c’est pour cela que le réseau est alternatif.',
          'Les chargeurs et alimentations convertissent l’alternatif du réseau en continu pour l’électronique.'
        ],
        exemple: 'Un panneau photovoltaïque produit du continu ; l’onduleur le transforme en alternatif 230 V pour la maison.',
        pro: 'Le multimètre a deux positions : V⎓ (continu) et V~ (alternatif). Se tromper donne une lecture fausse.',
        erreurs: ['Mesurer une prise sur la position V⎓ du multimètre.'],
        ex: [
          { reuse: 'elec-m2/acdc#0' },
          { t: 'match', q: 'Continu ou alternatif ?', pairs: [['Batterie de voiture', 'Continu'], ['Prise de courant', 'Alternatif'], ['Panneau solaire', 'Continu'], ['Sortie d’un onduleur PV', 'Alternatif']], why: 'Stockage et électronique : continu ; réseau : alternatif.' },
          { t: 'qcm', q: 'Pourquoi le réseau est-il en alternatif ?', choices: ['Parce qu’il est moins dangereux', 'Parce qu’il se transforme facilement pour le transport', 'Parce que les centrales ne savent pas faire de continu'], answer: 1, why: 'Le transformateur ne fonctionne qu’en alternatif.' }
        ],
        retenir: 'Continu (=) : sens constant ; alternatif (~) : change de sens, se transforme facilement.',
        memo: ['DC = continu ; AC = alternatif.', 'Onduleur : continu → alternatif ; redresseur/chargeur : alternatif → continu.'],
        cards: [['Symbole du courant alternatif ?', '~'], ['Rôle d’un onduleur ?', 'Transformer du continu en alternatif.']],
        src: ['sitelec-ac'], maitrise: ['Je classe 5 sources en continu ou alternatif.']
      },
      {
        id: 'sinus', title: 'La sinusoïde : période, fréquence, amplitude', dur: 15, comp: ['C4'], know: ['grandeurs', 'mesure'], prereq: ['cap03/acdc'],
        obj: 'Lire période, fréquence et valeur maximale sur une sinusoïde.',
        intro: 'La tension d’une prise n’est jamais « 230 V » à un instant donné : elle monte, descend, change de signe… 50 fois par seconde.',
        scene: { type: 'osc', net: 'mono', f: 50, tip: 'Observe une période, puis change la fréquence.' },
        steps: [
          'La tension du réseau suit une <b>sinusoïde</b> : une vague régulière.',
          'La <b>période T</b> est la durée d’une vague complète (en secondes). La <b>fréquence f</b> est le nombre de vagues par seconde (en hertz) : <b>f = 1 ÷ T</b>.',
          'Réseau français : f = 50 Hz, donc T = 1 ÷ 50 = 0,02 s = <b>20 ms</b>.',
          'L’<b>amplitude</b> (valeur maximale) Û du réseau 230 V vaut environ 325 V.',
          'Sur l’oscilloscope, on compte les carreaux : nombre de carreaux d’une période × valeur d’un carreau = T.'
        ],
        exemple: 'À l’écran, une période occupe 4 carreaux de 5 ms : T = 20 ms, f = 50 Hz.',
        pro: 'Un groupe électrogène mal réglé peut sortir 48 Hz ou 52 Hz : certains appareils (horloges, moteurs) le ressentent.',
        erreurs: ['Confondre période (s) et fréquence (Hz).', 'Croire que la tension vaut 230 V en permanence.'],
        ex: [
          { t: 'action', q: 'Règle la fréquence de l’Amérique du Nord (60 Hz) et observe la période.', check: s => s.f === 60, hint: 'Curseur fréquence sur 60.', sol: [['set', 'f', 60]], why: 'À 60 Hz, T ≈ 16,7 ms : les vagues sont plus serrées.' },
          { gen: 'periode' },
          { t: 'calc', q: 'Une période dure 10 ms. Quelle est la fréquence ?', answer: 100, unit: 'Hz', why: 'f = 1 ÷ 0,010 = 100 Hz.', method: 'Convertis 10 ms en 0,010 s, puis fais l’inverse.' }
        ],
        retenir: 'f = 1 ÷ T ; réseau : 50 Hz, T = 20 ms, Û ≈ 325 V.',
        memo: ['1 période = 1 vague complète.', '50 Hz = 50 vagues par seconde.'],
        cards: [['Période du réseau 50 Hz ?', '20 ms.'], ['Relation f et T ?', 'f = 1 ÷ T.']],
        src: ['sitelec-ac'], maitrise: ['Je calcule f à partir de T et inversement.']
      },
      {
        id: 'efficace', title: 'La valeur efficace', dur: 10, comp: ['C4'], know: ['grandeurs', 'mesure'], prereq: ['cap03/sinus'],
        obj: 'Comprendre ce que signifie « 230 V efficaces » et relier valeur efficace et valeur maximale.',
        intro: 'Si la tension monte à 325 V, pourquoi dit-on 230 V ? Parce que 230 V alternatifs chauffent un radiateur exactement comme 230 V continus.',
        scene: { type: 'osc', net: 'mono', f: 50, tip: 'Fige le curseur au sommet de la vague.' },
        steps: [
          'La <b>valeur efficace</b> (Ueff, ou U) est la valeur continue qui produirait le même échauffement dans une résistance.',
          'Pour une sinusoïde : <b>Ueff = Û ÷ √2</b> ≈ Û × 0,707. Inversement Û = Ueff × √2 ≈ Ueff × 1,414.',
          '230 V × 1,414 ≈ 325 V : c’est la valeur crête.',
          'Les multimètres « TRMS » mesurent la vraie valeur efficace, même si le signal n’est pas une sinusoïde parfaite.'
        ],
        exemple: 'Un isolant de câble doit supporter la valeur crête (325 V), pas seulement 230 V.',
        pro: 'Toutes les valeurs des plaques signalétiques (230 V, 400 V, 16 A) sont des valeurs efficaces.',
        erreurs: ['Penser que le multimètre affiche la valeur maximale.'],
        ex: [
          { t: 'action', q: 'Place le curseur manuel à 5 ms : la tension y est maximale.', check: s => s.manual && Math.abs(s.t - 0.005) < 0.0006, hint: 'Curseur de temps sur 5 ms (un quart de période).', sol: [['set', 'cur', 5]], why: 'Au quart de période, u = Û ≈ 325 V.' },
          { gen: 'efficace' },
          { t: 'qcm', q: 'Que lit un multimètre sur une prise ?', choices: ['La valeur maximale 325 V', 'La valeur efficace 230 V', 'La valeur moyenne 0 V'], answer: 1, why: 'Les appareils de mesure affichent la valeur efficace.' }
        ],
        retenir: 'Ueff = Û ÷ √2 ; 230 V efficaces ↔ 325 V crête.',
        memo: ['√2 ≈ 1,414.', 'Plaques signalétiques = valeurs efficaces.'],
        cards: [['Valeur crête du 230 V ?', '≈ 325 V.']],
        src: ['sitelec-ac'], maitrise: ['Je passe de Û à Ueff et inversement.']
      },
      {
        id: 'triphase', title: 'Monophasé et triphasé', dur: 15, comp: ['C4', 'C1'], know: ['grandeurs', 'reseaux'], prereq: ['cap03/sinus'],
        obj: 'Comprendre les trois phases décalées et les tensions 230 V / 400 V.',
        intro: 'Les gros moteurs, les ateliers et certaines maisons sont alimentés en triphasé : trois tensions qui se relaient comme trois rameurs.',
        scene: { type: 'osc', net: 'tri', f: 50, tip: 'Affiche les trois phases et regarde leur somme.' },
        steps: [
          'Le <b>triphasé</b> utilise trois phases L1, L2, L3, de même tension et même fréquence, <b>décalées de 120°</b> (un tiers de période, 6,67 ms).',
          'Tension simple (entre une phase et le neutre) : <b>V = 230 V</b>. Tension composée (entre deux phases) : <b>U = 400 V</b>.',
          'Relation : <b>U = V × √3</b> (230 × 1,732 ≈ 400).',
          'À chaque instant, la somme des trois tensions est nulle : avec des charges équilibrées, le neutre ne porte presque pas de courant.',
          'Couleurs des conducteurs de phase : marron, noir, gris ; neutre : bleu ; protection : vert-jaune.'
        ],
        exemple: 'Une maison en triphasé alimente ses circuits en 230 V en répartissant les circuits sur les trois phases ; un moteur triphasé utilise le 400 V.',
        pro: 'Mesurer 400 V entre deux bornes d’une prise de maison n’est jamais normal : cela révèle une erreur de raccordement grave.',
        erreurs: ['Croire que le triphasé « fait 690 V » (3 × 230).', 'Utiliser le bleu pour une phase.'],
        ex: [
          { t: 'action', q: 'Affiche les trois phases et fige le curseur manuel.', check: s => s.net === 'tri' && s.manual && s.show.every(Boolean), hint: 'Triphasé, « Toutes », puis déplace le curseur.', sol: [['set', 'net', 'tri'], ['set', 'show', 'all'], ['set', 'cur', 10]], why: 'La somme des trois valeurs instantanées est nulle.' },
          { t: 'calc', q: 'Tension simple 230 V. Tension composée ? (arrondi)', answer: 400, unit: 'V', tol: 3, why: 'U = 230 × √3 ≈ 398 ≈ 400 V.' },
          { t: 'match', q: 'Associe le conducteur à sa couleur.', pairs: [['Neutre', 'Bleu'], ['Protection (terre)', 'Vert-jaune'], ['Phase', 'Marron, noir ou gris']], why: 'Code couleur obligatoire.' },
          { t: 'qcm', q: 'Décalage entre deux phases ?', choices: ['90°', '120°', '180°'], answer: 1, why: '360° ÷ 3 = 120°.' }
        ],
        retenir: 'Triphasé : 3 phases à 120°, 230 V phase-neutre, 400 V entre phases (U = V√3).',
        memo: ['Phases : marron, noir, gris.', 'Neutre bleu, PE vert-jaune.'],
        cards: [['Tension entre deux phases ?', '400 V.'], ['Décalage des phases ?', '120° (6,67 ms à 50 Hz).']],
        src: ['sitelec-tri'], maitrise: ['J’explique 230 V / 400 V.', 'Je connais les couleurs.']
      },
      {
        id: 'dephasage', title: 'Déphasage et facteur de puissance', dur: 15, comp: ['C4'], know: ['grandeurs', 'conversion'], prereq: ['cap03/efficace'],
        obj: 'Comprendre le déphasage entre courant et tension et le rôle du cos φ.',
        intro: 'Un moteur de 230 V qui tire 10 A ne consomme pas 2 300 W : une partie du courant sert seulement à créer son champ magnétique.',
        scene: { type: 'phasor', phi: 0, I: 10, tip: 'Choisis un récepteur inductif et augmente φ.' },
        steps: [
          'Avec une résistance, courant et tension montent et descendent <b>ensemble</b> : ils sont en phase (φ = 0).',
          'Avec une bobine (moteur, transformateur, ancien ballast), le courant est <b>en retard</b> : c’est le <b>déphasage φ</b>.',
          'Le <b>facteur de puissance</b> cos φ indique la part utile : 1 pour un radiateur, 0,8 environ pour un moteur.',
          'Plus cos φ est faible, plus il faut de courant pour la même puissance utile : câbles et protections plus gros, pertes plus grandes.'
        ],
        exemple: 'Moteur 230 V, 10 A, cos φ = 0,8 : P = 230 × 10 × 0,8 = 1 840 W.',
        pro: 'En industrie, on installe des batteries de condensateurs pour remonter le cos φ et éviter les pénalités d’énergie réactive.',
        erreurs: ['Calculer P = U × I pour un moteur sans cos φ.'],
        ex: [
          { t: 'action', q: 'Règle un récepteur inductif avec cos φ ≈ 0,8.', check: s => s.kind === 'L' && Math.abs(s.cos - 0.8) < 0.02, hint: 'Inductif, φ ≈ 37°.', sol: [['set', 'kind', 'L'], ['set', 'phi', 37]], why: 'cos 37° ≈ 0,8 : valeur typique d’un moteur.' },
          { gen: 'mono-cosphi' },
          { t: 'qcm', q: 'cos φ d’un radiateur électrique ?', choices: ['0', '0,5', '1'], answer: 2, why: 'Récepteur résistif : en phase, cos φ = 1.' }
        ],
        retenir: 'Bobine → courant en retard (φ) ; P = U × I × cos φ.',
        memo: ['Résistif : cos φ = 1.', 'Moteur : cos φ ≈ 0,8.'],
        cards: [['Formule de la puissance active en monophasé ?', 'P = U × I × cos φ.']],
        src: ['sitelec-puiss'], maitrise: ['Je calcule P avec un cos φ.']
      },
      {
        id: 'puissances', title: 'Puissances active, réactive et apparente', dur: 15, comp: ['C4'], know: ['grandeurs', 'gestion'], prereq: ['cap03/dephasage'],
        obj: 'Distinguer P (W), Q (var) et S (VA) et utiliser le triangle des puissances.',
        intro: 'Ton abonnement est en kVA, ta consommation en kWh, et la plaque du moteur en kW. Trois unités, trois puissances.',
        scene: { type: 'phasor', phi: 20, I: 8, tip: 'Observe le triangle P, Q, S quand φ change.' },
        steps: [
          '<b>Puissance active P</b> (W) : transformée en travail ou chaleur. P = U I cos φ.',
          '<b>Puissance réactive Q</b> (var) : échangée pour magnétiser les bobines, sans travail utile. Q = U I sin φ.',
          '<b>Puissance apparente S</b> (VA) : ce que la ligne doit transporter. S = U I.',
          'Triangle : <b>S² = P² + Q²</b> et cos φ = P ÷ S.',
          'En triphasé équilibré : P = √3 U I cos φ ; S = √3 U I.'
        ],
        exemple: 'Abonnement 9 kVA : la puissance apparente totale appelée ne doit pas dépasser 9 000 VA.',
        pro: 'Le dimensionnement d’un câble ou d’un transformateur se fait sur S (ou le courant), pas seulement sur P.',
        erreurs: ['Additionner P et Q directement : ils se composent en triangle.'],
        ex: [
          { t: 'action', q: 'Obtiens un récepteur purement résistif : Q = 0.', check: s => Math.abs(s.Q) < 1, hint: 'Choisis Résistif (φ = 0).', sol: [['set', 'kind', 'R']], why: 'φ = 0 : P = S, Q = 0.' },
          { gen: 'S-apparente' }, { gen: 'tri-P' },
          { t: 'match', q: 'Associe chaque puissance à son unité.', pairs: [['Active P', 'Watt (W)'], ['Réactive Q', 'Volt-ampère réactif (var)'], ['Apparente S', 'Volt-ampère (VA)']], why: 'Trois unités pour ne pas les confondre.' }
        ],
        retenir: 'P (W) utile ; Q (var) magnétisation ; S (VA) transportée ; S² = P² + Q².',
        memo: ['cos φ = P ÷ S.', 'Tri : P = √3 U I cos φ.'],
        cards: [['Unité de la puissance apparente ?', 'Le voltampère (VA).'], ['Triangle des puissances ?', 'S² = P² + Q².']],
        src: ['sitelec-puiss', 'sitelec-tri'], maitrise: ['Je calcule S à partir de P et cos φ.']
      },
      {
        id: 'equilibrage', title: 'Équilibrer les phases', dur: 10, comp: ['C3', 'C4'], know: ['installBT', 'grandeurs'], prereq: ['cap03/triphase'],
        obj: 'Répartir les charges sur les trois phases pour limiter le courant de neutre.',
        intro: 'Dans un tableau triphasé, si tout est branché sur L1, cette phase surchauffe pendant que L2 et L3 dorment.',
        scene: { type: 'balance', I: [25, 5, 5], tip: 'Répartis les charges pour annuler le courant de neutre.' },
        steps: [
          'En triphasé, chaque circuit monophasé est raccordé entre une phase et le neutre.',
          'Si les trois phases portent le même courant, le courant de neutre est (presque) <b>nul</b>.',
          'Si les charges sont déséquilibrées, le neutre transporte la différence, et l’abonnement « saute » sur la phase la plus chargée.',
          'Bonne pratique : répartir les gros circuits (four, plaque, chauffe-eau, chauffage) sur les trois phases.'
        ],
        exemple: 'Plaque de cuisson sur L1, chauffe-eau sur L2, four et lave-linge sur L3.',
        pro: 'Le relevé des courants par phase à la pince est un autocontrôle simple après mise en service.',
        erreurs: ['Brancher tous les circuits puissants sur la même phase.'],
        ex: [
          { t: 'action', q: 'Équilibre l’installation : courant de neutre inférieur à 1 A, avec au moins 15 A par phase.', check: s => s.IN < 1 && s.I.every(v => v >= 15), hint: 'Mets les trois phases à la même valeur, 15 A ou plus.', sol: [['set', 'I1', 15], ['set', 'I2', 15], ['set', 'I3', 15]], why: 'Courants égaux à 120° : leur somme est nulle.' },
          { t: 'vf', q: 'Avec trois charges identiques sur trois phases, le neutre porte un courant nul (théorique).', answer: true, why: 'Les trois courants décalés de 120° s’annulent.' },
          { t: 'qcm', q: 'Pourquoi équilibrer les phases ?', choices: ['Pour l’esthétique du tableau', 'Pour éviter de surcharger une phase et le neutre', 'Parce que le compteur l’exige à chaque prise'], answer: 1, why: 'Une phase surchargée fait déclencher l’abonnement et chauffe.' }
        ],
        retenir: 'Répartir les charges sur L1, L2, L3 ; équilibré → neutre ≈ 0.',
        memo: ['Vérifier à la pince le courant de chaque phase.'],
        cards: [['Effet d’un déséquilibre ?', 'Courant dans le neutre, phase surchargée.']],
        src: ['sitelec-tri'], maitrise: ['Je répartis 6 circuits sur 3 phases.']
      },
      {
        id: 'couplage', title: 'Couplage étoile et triangle', dur: 15, comp: ['C3', 'C4', 'C5'], know: ['conversion', 'grandeurs'], prereq: ['cap03/triphase'],
        obj: 'Choisir le couplage d’un moteur triphasé d’après sa plaque et le réseau.',
        intro: 'La plaque d’un moteur indique « 230/400 V ». Sur un réseau 400 V, faut-il l’étoile ou le triangle ? Une erreur et le moteur grille.',
        scene: { type: 'couplage', c: 'triangle', net: 400, plate: '230/400', tip: 'Choisis le couplage pour que chaque enroulement reçoive sa tension.' },
        steps: [
          'Un moteur triphasé a trois enroulements, chacun conçu pour la <b>plus petite</b> tension de la plaque (230 V pour « 230/400 V »).',
          'En <b>triangle (Δ)</b>, chaque enroulement reçoit la tension entre phases U.',
          'En <b>étoile (Y)</b>, chaque enroulement reçoit U ÷ √3.',
          'Règle : sur un réseau 400 V, un moteur 230/400 V se couple en <b>étoile</b> ; un moteur 400/690 V en <b>triangle</b>.',
          'Le couplage se fait avec des barrettes sur la plaque à bornes (U1 V1 W1 / W2 U2 V2).'
        ],
        exemple: 'Pompe 230/400 V sur réseau 400 V : barrette horizontale W2-U2-V2 (étoile).',
        pro: 'Le démarrage étoile-triangle, utilisé pour des moteurs 400/690 V, réduit l’appel de courant au démarrage.',
        erreurs: ['Coupler en triangle un moteur 230/400 V sur du 400 V : 400 V par enroulement, il grille.'],
        prat: 'Le câblage réel d’une plaque à bornes se fait hors tension, consigné, sous encadrement.',
        ex: [
          { t: 'action', q: 'Couple correctement le moteur 230/400 V sur le réseau 400 V.', check: s => s.plate === '230/400' && s.net === 400 && s.ok, hint: 'Chaque enroulement doit recevoir 230 V.', sol: [['set', 'plate', '230/400'], ['set', 'net', 400], ['set', 'c', 'etoile']], why: 'Étoile : 400 ÷ √3 ≈ 230 V par enroulement.' },
          { t: 'qcm', q: 'Moteur 400/690 V sur réseau 400 V : couplage ?', choices: ['Étoile', 'Triangle'], answer: 1, why: 'L’enroulement veut 400 V : triangle.' },
          { t: 'calc', q: 'Réseau 400 V, couplage étoile : tension par enroulement ? (arrondi)', answer: 231, unit: 'V', tol: 3, why: '400 ÷ 1,732 ≈ 231 V.' }
        ],
        retenir: 'Enroulement = plus petite tension de la plaque ; Δ : U ; Y : U ÷ √3.',
        memo: ['230/400 V sur 400 V → étoile.', '400/690 V sur 400 V → triangle.'],
        cards: [['Couplage d’un moteur 230/400 V sur réseau 400 V ?', 'Étoile.']],
        src: ['sitelec-tri'], maitrise: ['Je choisis le couplage pour toute plaque.']
      }
    ]
  });
})();
