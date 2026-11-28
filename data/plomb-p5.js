/* Plomberie — P5 Dépannage */
(function () {
  CC.addModule({
    id: 'plomb-p5', track: 'plomb', num: 'P5', title: 'Dépannage',
    lessons: [
      {
        id: 'fuite', title: 'Trouver une fuite',
        scene: { type: 'meter', leak: 'wc', tip: 'Tous les robinets sont fermés… et pourtant le compteur tourne.' },
        text: [
          'Pour savoir s’il y a une fuite, on ferme tous les robinets et on regarde le compteur : s’il tourne, l’eau fuit quelque part.',
          'On ferme ensuite les robinets d’arrêt un par un : celui qui arrête le compteur désigne la branche qui fuit.',
          'Fuite visible sur un raccord : on coupe l’eau, on resserre ou on change le joint.'
        ],
        retenir: 'Tout fermé et le compteur tourne = fuite ; on isole branche par branche.',
        ex: [
          { t: 'action', q: 'Trouve la branche qui fuit : le compteur doit s’arrêter, les autres branches restant ouvertes.', check: s => !s.turning && Object.values(s.closed).filter(Boolean).length === 1, hint: 'Ferme un robinet d’arrêt ; si le compteur tourne encore, rouvre-le et essaie le suivant.', sol: [['tap', 'wc']], why: 'Le WC fuit (souvent la chasse d’eau) : à réparer.' },
          { t: 'order', q: 'Rechercher une fuite : remets dans l’ordre.', items: ['Fermer tous les robinets de puisage', 'Relever le compteur', 'Attendre sans utiliser d’eau', 'Relire le compteur', 'Isoler les branches une par une'], why: 'On compare deux relevés sans consommer d’eau.' },
          { t: 'calc', q: 'Un robinet qui goutte perd 5 L par heure. Combien de litres par jour ?', answer: 120, unit: 'L', why: '5 × 24 = 120 L par jour.' }
        ]
      },
      {
        id: 'wccoule', title: 'Le WC qui coule',
        scene: { type: 'flush', level: 90, tip: 'Le WC coule sans arrêt. Regarde où va l’eau.' },
        text: [
          'Un WC qui coule en continu peut gaspiller des centaines de litres par jour.',
          'Si l’eau passe par le trop-plein, le flotteur est réglé trop haut : on le baisse.',
          'Si l’eau passe sous le clapet, son joint est usé ou entartré : on le nettoie ou on le change.'
        ],
        retenir: 'Eau dans le trop-plein → baisser le flotteur ; fuite au clapet → changer le joint.',
        ex: [
          { t: 'action', q: 'Arrête l’écoulement continu.', check: s => !s.overflow && s.joint === 'bon' && s.level <= 80, hint: 'L’eau passe par le trop-plein : baisse le réglage du flotteur.', sol: [['set', 'level', 70]], why: 'Le niveau reste sous le trop-plein : plus d’écoulement.' },
          { t: 'qcm', q: 'Le niveau est sous le trop-plein, mais l’eau coule encore dans la cuvette. Cause ?', choices: ['Flotteur trop haut', 'Joint de clapet usé', 'Pression trop basse', 'Siphon bouché'], answer: 1, why: 'L’eau fuit sous le clapet : joint à changer.' },
          { t: 'calc', q: 'Une chasse qui fuit perd 25 L/h. Combien de m³ en 10 jours ?', answer: 6, unit: 'm³', why: '25 × 24 × 10 = 6 000 L = 6 m³.' }
        ]
      },
      {
        id: 'pression', title: 'La baisse de pression',
        scene: { type: 'pressure', extras: true, P: 3, open: 100, arret: 50, aer: 'entartre', tip: 'Robinet grand ouvert, et pourtant un filet d’eau…' },
        text: [
          'Si un seul robinet est faible, on regarde d’abord son aérateur (le petit embout grillagé) : il s’entartre.',
          'Si toute la maison est faible, on vérifie que le robinet d’arrêt est bien ouvert, puis le réducteur de pression.',
          'Une baisse soudaine peut aussi venir d’une fuite ou de travaux sur le réseau.'
        ],
        retenir: 'Un robinet faible → aérateur ; toute la maison faible → robinet d’arrêt, réducteur, fuite.',
        ex: [
          { t: 'action', q: 'Retrouve un débit d’au moins 10 L/min.', check: s => s.Q >= 10, hint: 'Ouvre complètement le robinet d’arrêt et détartre l’aérateur.', sol: [['set', 'arret', 100], ['set', 'aer', 'go']], why: 'Robinet d’arrêt ouvert et aérateur propre : débit retrouvé.' },
          { t: 'match', q: 'Associe le symptôme à la piste.', pairs: [['Un seul robinet faible', 'Aérateur entartré'], ['Toute la maison faible', 'Robinet d’arrêt ou réducteur'], ['Compteur qui tourne sans usage', 'Fuite']], why: 'Le symptôme oriente la recherche.' },
          { t: 'qcm', q: 'Comment détartrer un aérateur ?', choices: ['Le dévisser et le tremper dans du vinaigre blanc', 'Le percer', 'Le peindre', 'Augmenter la pression'], answer: 0, why: 'Le vinaigre blanc dissout le calcaire.' }
        ]
      },
      {
        id: 'bouchon', title: 'Le bouchon loin dans la canalisation',
        scene: { type: 'unclog', clog: 'deep', tip: 'Le siphon a déjà été nettoyé, mais ça ne s’écoule toujours pas.' },
        text: [
          'Si le siphon est propre et que l’eau stagne encore, le bouchon est plus loin dans la canalisation.',
          'Le furet, un câble souple qu’on fait tourner, va le chercher.',
          'Si plusieurs appareils débordent en même temps, le problème est sur la canalisation commune : on fait appel à un professionnel.'
        ],
        retenir: 'Bouchon lointain → furet ; plusieurs appareils bouchés → canalisation commune.',
        ex: [
          { t: 'action', q: 'Débouche la canalisation.', check: s => s.cleared && !s.tried.includes('chimique'), hint: 'Il faut un outil qui va loin.', sol: [['set', 'furet', 'go']], why: 'Le furet atteint le bouchon que la ventouse ne peut pas déloger.' },
          { t: 'qcm', q: 'L’évier, la douche et le WC débordent ensemble. Le bouchon est…', choices: ['dans le siphon de l’évier', 'sur la canalisation commune, en aval', 'dans le robinet', 'dans le chauffe-eau'], answer: 1, why: 'Tous les appareils touchés : c’est la partie commune.' },
          { t: 'qcm', q: 'Pourquoi prévoir des tampons de visite sur les évacuations ?', choices: ['Pour décorer', 'Pour pouvoir y passer un furet', 'Pour aérer la maison', 'Pour vider le chauffe-eau'], answer: 1, why: 'Ils donnent accès à la canalisation pour la déboucher.' }
        ]
      },
      {
        id: 'eauchaude', title: 'Plus d’eau chaude',
        scene: { type: 'heater', mode: 'panne', T: 15, thermo: 55, tip: 'L’eau est froide ce matin. Regarde le tableau électrique.' },
        text: [
          'Plus d’eau chaude avec un cumulus électrique : on regarde d’abord le disjoncteur du chauffe-eau au tableau.',
          'On vérifie ensuite le contacteur heures creuses : en position « marche forcée », il chauffe tout de suite.',
          'Si tout est armé et que rien ne chauffe, le thermostat ou la résistance peuvent être en cause : intervention hors tension, souvent par un professionnel.'
        ],
        retenir: 'Plus d’eau chaude : disjoncteur, contacteur heures creuses, puis thermostat et résistance.',
        ex: [
          { t: 'action', q: 'Remets le chauffe-eau en chauffe.', check: s => !s.tripped && s.heating, hint: 'Le disjoncteur du chauffe-eau est déclenché : touche-le.', sol: [['tap', 'disj']], why: 'Disjoncteur réarmé : la résistance chauffe de nouveau.' },
          { t: 'order', q: 'Plus d’eau chaude : que vérifier, dans l’ordre ?', items: ['Le disjoncteur du chauffe-eau', 'Le contacteur heures creuses', 'Le thermostat (hors tension)', 'La résistance (hors tension)'], why: 'Du plus simple au plus technique.' },
          { t: 'qcm', q: 'À quoi sert la position « marche forcée » du contacteur heures creuses ?', choices: ['À chauffer tout de suite, même en heures pleines', 'À couper le chauffe-eau', 'À baisser la température', 'À vidanger'], answer: 0, why: 'Elle force la chauffe sans attendre la nuit.' }
        ]
      }
    ],
    exam: [
      { t: 'qcm', q: 'Le compteur tourne alors que tout est fermé. Cela indique…', choices: ['une fuite', 'une coupure du réseau', 'un compteur neuf', 'une pression trop basse'], answer: 0, why: 'De l’eau passe quelque part : fuite.' },
      { t: 'qcm', q: 'Un seul robinet a un faible débit. Première chose à vérifier ?', choices: ['Le compteur', 'L’aérateur du robinet', 'Le chauffe-eau', 'Le tableau électrique'], answer: 1, why: 'L’aérateur entartré est la cause la plus fréquente.' },
      { t: 'qcm', q: 'L’eau passe par le trop-plein du réservoir de WC. Que faire ?', choices: ['Changer la cuvette', 'Baisser le flotteur', 'Monter le flotteur', 'Couper l’électricité'], answer: 1, why: 'Le niveau doit rester sous le trop-plein.' },
      { t: 'calc', q: 'Une fuite de 2 L/h pendant 30 jours : combien de litres ?', answer: 1440, unit: 'L', why: '2 × 24 × 30 = 1 440 L.' },
      { t: 'qcm', q: 'Avant de changer un joint qui fuit, il faut…', choices: ['couper l’eau', 'ouvrir tous les robinets', 'monter la pression', 'chauffer le tuyau'], answer: 0, why: 'Toujours fermer l’arrivée d’eau avant d’intervenir.' },
      { t: 'qcm', q: 'Plus d’eau chaude et le disjoncteur du chauffe-eau est baissé. Il ressaute aussitôt réarmé. Que faire ?', choices: ['Le bloquer', 'Le laisser coupé et faire contrôler la résistance', 'Mettre un calibre plus gros', 'Vider le ballon soi-même sous tension'], answer: 1, why: 'Un défaut est présent (souvent la résistance) : contrôle hors tension.' }
    ]
  });
})();
