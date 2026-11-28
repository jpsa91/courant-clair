/* Plomberie — P4 Appareils */
(function () {
  const MACHINE = '<rect x="20" y="70" width="110" height="130" rx="10" fill="#fff" stroke="#14140f" stroke-width="2"/><circle cx="75" cy="140" r="32" fill="#cfe9f7" stroke="#14140f" stroke-width="3"/><text x="75" y="64" text-anchor="middle" class="sv-text small">Lave-linge</text>';
  CC.addModule({
    id: 'plomb-p4', track: 'plomb', num: 'P4', title: 'Appareils',
    lessons: [
      {
        id: 'mitigeur', title: 'Le mitigeur et sa cartouche',
        scene: { type: 'mixer', tip: 'Gauche-droite : température ; bas-haut : débit.' },
        text: [
          'Un mitigeur mélange l’eau chaude et l’eau froide avec une seule manette.',
          'À l’intérieur, une cartouche à disques en céramique règle les deux arrivées.',
          'Quand le mitigeur goutte ou devient dur, on change la cartouche, eau coupée.',
          'Dans la salle de bains, l’eau ne doit pas dépasser 50 °C au robinet, pour éviter les brûlures.'
        ],
        retenir: 'Mitigeur : une manette, une cartouche ; il goutte ? on change la cartouche.',
        ex: [
          { t: 'action', q: 'Règle une douche à environ 38 °C avec un bon débit (au moins la moitié).', check: s => Math.abs(s.T - 38) <= 2 && s.deb >= 50, hint: 'Pousse la température vers 60 %, puis ouvre le débit.', sol: [['set', 'temp', 60], ['set', 'deb', 80]], why: 'Mélange équilibré : environ 38 °C, une bonne température de douche.' },
          { t: 'qcm', q: 'Un mitigeur goutte, manette fermée. Que changer ?', choices: ['Le flexible', 'La cartouche', 'Le siphon', 'Le compteur'], answer: 1, why: 'C’est la cartouche qui assure la fermeture.' },
          { t: 'calc', q: 'Température maximale conseillée au robinet d’une salle de bains, en °C ?', answer: 50, tol: 0, unit: '°C', why: '50 °C au maximum aux points de puisage de la salle de bains, contre les brûlures.' }
        ]
      },
      {
        id: 'chasse', title: 'Le mécanisme de chasse d’eau',
        scene: { type: 'flush', level: 70, tip: 'Tire la chasse et regarde le flotteur.' },
        text: [
          'Le réservoir se remplit par le robinet flotteur : quand le flotteur monte, il ferme l’arrivée d’eau.',
          'Quand on tire la chasse, le clapet se soulève et l’eau part dans la cuvette.',
          'Un tube de trop-plein évite que le réservoir déborde si le flotteur est mal réglé.'
        ],
        retenir: 'Flotteur = remplissage ; clapet = vidage ; trop-plein = sécurité.',
        ex: [
          { t: 'action', q: 'Tire la chasse.', check: s => s.flushed, hint: 'Touche « Tirer la chasse ».', sol: [['set', 'push', 'go']], why: 'Le clapet s’ouvre, puis le flotteur commande le remplissage.' },
          { t: 'match', q: 'Associe la pièce à son rôle.', pairs: [['Robinet flotteur', 'Remplit puis s’arrête'], ['Clapet', 'Laisse partir l’eau'], ['Trop-plein', 'Empêche de déborder']], why: 'Trois pièces, trois rôles.' },
          { t: 'order', q: 'Après avoir tiré la chasse : remets dans l’ordre.', items: ['Le clapet se soulève', 'Le réservoir se vide', 'Le clapet retombe', 'Le flotteur descend et ouvre l’arrivée', 'Le flotteur remonte et coupe l’eau'], why: 'Vidage, puis remplissage automatique.' }
        ]
      },
      {
        id: 'groupe', title: 'Le chauffe-eau et son groupe de sécurité',
        scene: { type: 'heater', mode: 'secu', thermo: 60, T: 20, tip: 'L’eau gonfle en chauffant. Observe le groupe de sécurité.' },
        text: [
          'L’eau se dilate en chauffant : sans issue, la pression monterait dangereusement dans le ballon.',
          'Le groupe de sécurité, obligatoire sur un cumulus, laisse s’échapper un peu d’eau au-delà de 7 bar.',
          'Qu’il goutte pendant la chauffe est normal ; on manœuvre sa vidange régulièrement (environ une fois par mois) pour éviter le tartre.'
        ],
        retenir: 'Groupe de sécurité : soupape à 7 bar, à manœuvrer régulièrement.',
        ex: [
          { t: 'action', q: 'Fais l’entretien du groupe de sécurité.', check: s => s.purged, hint: 'Manœuvre la vidange.', sol: [['set', 'purge', 'go']], why: 'Manœuvrer la soupape évite qu’elle se bloque avec le tartre.' },
          { t: 'calc', q: 'À quelle pression (en bar) s’ouvre la soupape d’un groupe de sécurité ?', answer: 7, tol: 0, unit: 'bar', why: 'Elle est tarée à 7 bar.' },
          { t: 'qcm', q: 'Le groupe de sécurité goutte un peu pendant que le ballon chauffe. C’est…', choices: ['une grave panne', 'normal : l’eau dilatée s’échappe', 'un signe de gel', 'un problème électrique'], answer: 1, why: 'L’eau qui gonfle doit sortir : quelques gouttes sont normales.' }
        ]
      },
      {
        id: 'machines', title: 'Raccorder un lave-linge ou un lave-vaisselle',
        scene: {
          type: 'wiring', svg: MACHINE, tip: 'Touche un tuyau ou le cordon, puis l’endroit où le brancher.',
          wires: [
            { id: 'arr', color: '#9aa0a6', label: 'Arrivée', x: 170, y: 90 },
            { id: 'vid', color: '#5f6368', label: 'Vidange', x: 170, y: 140 },
            { id: 'cord', color: '#14140f', label: 'Cordon', x: 170, y: 190 }
          ],
          terms: [
            { id: 'rf', x: 300, y: 40, label: 'Robinet eau froide' },
            { id: 'evac', x: 300, y: 100, label: 'Évacuation Ø 40 + siphon' },
            { id: 'prise', x: 300, y: 160, label: 'Prise circuit dédié' },
            { id: 'multi', x: 300, y: 215, label: 'Multiprise', ly: -16 }
          ],
          result: m => {
            if (m.cord === 'multi') return { msg: '⚠️ Jamais de multiprise pour un lave-linge : il lui faut sa prise sur circuit dédié.' };
            if (m.vid === 'rf' || m.arr === 'evac') return { msg: '⚠️ Arrivée et vidange inversées !' };
            const ok = m.arr === 'rf' && m.vid === 'evac' && m.cord === 'prise';
            return { msg: ok ? '✅ Machine raccordée : eau, évacuation et électricité au bon endroit.' : 'Raccorde les trois.', lit: ok };
          }
        },
        text: [
          'Une machine à laver a trois raccordements : l’arrivée d’eau froide, la vidange et l’électricité.',
          'L’arrivée se visse sur un robinet dédié ; la vidange va dans une évacuation Ø 40 avec siphon, sans être enfoncée jusqu’à l’eau.',
          'La prise est sur un circuit spécialisé (2,5 mm² / 20 A), jamais sur une multiprise.'
        ],
        retenir: 'Eau froide sur robinet dédié, vidange dans un siphon Ø 40, prise sur circuit spécialisé.',
        ex: [
          { t: 'action', q: 'Raccorde la machine.', check: s => s.map.arr === 'rf' && s.map.vid === 'evac' && s.map.cord === 'prise', hint: 'Arrivée au robinet, vidange à l’évacuation, cordon à la prise dédiée.', sol: [['tap', 'w:arr'], ['tap', 't:rf'], ['tap', 'w:vid'], ['tap', 't:evac'], ['tap', 'w:cord'], ['tap', 't:prise']], why: 'Trois raccordements, chacun à sa place.' },
          { t: 'order', q: 'Installer la machine : remets dans l’ordre.', items: ['Fermer le robinet d’eau', 'Visser le tuyau d’arrivée avec son joint', 'Placer la vidange dans l’évacuation', 'Brancher la prise', 'Ouvrir l’eau et vérifier qu’il n’y a pas de fuite'], why: 'L’eau d’abord coupée, l’électricité en dernier, puis contrôle.' },
          { t: 'qcm', q: 'Pourquoi un circuit électrique dédié pour le lave-linge ?', choices: ['Pour la couleur', 'Parce qu’il consomme beaucoup et est près de l’eau', 'Pour économiser l’eau', 'Ce n’est pas utile'], answer: 1, why: 'Forte puissance : circuit spécialisé, protégé par un différentiel 30 mA adapté.' }
        ]
      }
    ],
    exam: [
      { t: 'qcm', q: 'Quelle pièce coupe l’arrivée d’eau quand le réservoir du WC est plein ?', choices: ['Le clapet', 'Le robinet flotteur', 'Le siphon', 'Le trop-plein'], answer: 1, why: 'Le flotteur monte et ferme l’arrivée.' },
      { t: 'qcm', q: 'Le groupe de sécurité est obligatoire sur…', choices: ['un lavabo', 'un chauffe-eau à accumulation', 'une chasse d’eau', 'un compteur'], answer: 1, why: 'Il protège le ballon de la surpression.' },
      { t: 'qcm', q: 'Avec quoi étanche-t-on le tuyau d’arrivée d’un lave-linge ?', choices: ['Le joint fourni dans l’écrou', 'Du téflon sur le joint', 'De la colle PVC', 'Rien'], answer: 0, why: 'C’est un raccord à écrou et joint plat.' },
      { t: 'qcm', q: 'Un mitigeur thermostatique sert à…', choices: ['garder une température stable', 'augmenter la pression', 'filtrer l’eau', 'chauffer l’eau'], answer: 0, why: 'Il compense les variations pour garder la température choisie.' },
      { t: 'qcm', q: 'Que se passe-t-il si le flotteur est réglé trop haut ?', choices: ['Le réservoir se remplit moins', 'L’eau coule en continu par le trop-plein', 'La chasse ne marche plus', 'Rien'], answer: 1, why: 'Le niveau dépasse le trop-plein : l’eau file dans la cuvette.' },
      { t: 'qcm', q: 'Où va la vidange d’un lave-vaisselle ?', choices: ['Dans une évacuation avec siphon', 'Dans le robinet d’arrivée', 'Directement dans le jardin', 'Dans le chauffe-eau'], answer: 0, why: 'Évacuation siphonnée, souvent Ø 40.' }
    ]
  });
})();
