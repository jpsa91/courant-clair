/* CAP — Module 10 : Le tableau électrique */
(function () {
  const L = (id, title, o) => Object.assign({ id, title, dur: 15 }, o);
  const m = (x, y, t, c) => `<rect x="${x}" y="${y}" width="34" height="52" rx="4" fill="${c || '#fff'}" stroke="#14140f" stroke-width="1.5"/><text x="${x + 17}" y="${y + 30}" text-anchor="middle" style="font:700 9px sans-serif" fill="#14140f">${t}</text>`;
  const TAB = `<rect x="20" y="10" width="320" height="200" rx="10" fill="#e9e6dc" stroke="#14140f" stroke-width="2"/>
    ${m(36, 30, 'ID 40A', '#dbe9ff')}${m(72, 30, 'A 30mA', '#dbe9ff')}${m(112, 30, '10A')}${m(148, 30, '32A')}${m(184, 30, '20A')}${m(220, 30, '16A')}${m(256, 30, '')}
    <text x="129" y="96" text-anchor="middle" style="font:9px sans-serif" fill="#14140f">Éclairage</text><text x="165" y="96" text-anchor="middle" style="font:9px sans-serif" fill="#14140f">Prises 2,5²</text><text x="201" y="96" text-anchor="middle" style="font:9px sans-serif" fill="#14140f">L-linge</text><text x="237" y="96" text-anchor="middle" style="font:9px sans-serif" fill="#e5372c">?</text>
    ${m(36, 120, 'ID 40A', '#dbe9ff')}${m(72, 120, 'AC 30mA', '#dbe9ff')}${m(112, 120, '20A')}${m(148, 120, '32A')}${m(184, 120, '10A')}
    <text x="129" y="186" text-anchor="middle" style="font:9px sans-serif" fill="#14140f">Four</text><text x="165" y="186" text-anchor="middle" style="font:9px sans-serif" fill="#14140f">Plaque</text><text x="201" y="186" text-anchor="middle" style="font:9px sans-serif" fill="#14140f">Éclairage 2</text>
    <path d="M276 40 q14 10 4 26" stroke="#c8743a" stroke-width="3" fill="none"/><circle cx="280" cy="66" r="4" fill="#c8743a"/>
    <rect x="290" y="160" width="40" height="14" rx="3" fill="#1fa55a"/><text x="310" y="171" text-anchor="middle" style="font:700 8px sans-serif" fill="#fff">Terre</text>`;
  CC.CAP.addModule({
    id: 'cap10', num: '10', title: 'Le tableau électrique', ep: 'EP1 (réaliser), EP2 (contrôler), EP3 (dépanner)',
    desc: 'Composants, organisation, répartition, protections, repérage, coffret de communication, GTL, ETEL, lecture des schémas, dimensionnement, analyse et anomalies.',
    lessons: [
      L('composants', 'Identifier les composants du tableau', { comp: ['C1', 'C6'], know: ['installBT', 'protection'], reuse: 'elec-m7/lire',
        obj: 'Nommer chaque composant d’un tableau et son rôle.',
        intro: 'Le tableau de répartition est le cœur de l’installation : tout part de lui, tout s’y protège.',
        scene: { reuse: 'elec-m7/lire' },
        steps: ['En tête : <b>interrupteurs différentiels</b> (un par rangée en général).', 'Puis : <b>disjoncteurs divisionnaires</b>, un par circuit, avec étiquette.', 'Éventuellement : contacteur heures creuses, télérupteurs, minuterie, parafoudre, délesteur, programmateur.', 'Accessoires : rails DIN, peignes de raccordement, bornier de terre, obturateurs des emplacements libres, porte et plastron.'],
        exemple: 'Rangée 1 : ID 40 A type A + plaque, lave-linge, éclairage 1, prises 1, prises 2.',
        pro: 'Identifier les composants est la première étape d’un remplacement (C6) ou d’un diagnostic.',
        erreurs: ['Laisser un emplacement vide sans obturateur.'],
        ex: [{ reuse: 'elec-m7/lire#0' }, { reuse: 'elec-m7/lire#2' }, { t: 'multi', q: 'Coche ce qu’on trouve dans un tableau de logement.', choices: ['Interrupteurs différentiels', 'Disjoncteurs divisionnaires', 'Compteur Linky', 'Contacteur heures creuses', 'Bornier de terre'], answers: [0, 1, 3, 4], why: 'Le compteur est en amont, hors tableau de répartition.' }],
        retenir: 'Différentiels en tête, un disjoncteur par circuit, bornier de terre, obturateurs.',
        memo: ['Étiquette pour chaque disjoncteur.'], cards: [['Que protège-t-on avec un obturateur ?', 'L’accès aux parties actives par un emplacement vide.']],
        src: ['se-tableau'], maitrise: ['Je nomme tout ce qui est dans un tableau.'] }),
      L('gtl', 'GTL, ETEL et coffret de communication', { dur: 10, comp: ['C1', 'C2', 'C3'], know: ['normes', 'reseauxInfo'],
        obj: 'Connaître l’emplacement et les dimensions de la gaine technique logement.',
        intro: 'Le tableau ne se pose pas n’importe où : il a un emplacement réservé, la GTL, dans un espace technique dimensionné.',
        scene: { type: 'rules', vb: '0 0 360 200', tip: 'Règle les dimensions et l’environnement de l’ETEL.',
          controls: [{ id: 'w', label: 'Largeur de l’ETEL', options: [{ v: 450, label: '450 mm' }, { v: 600, label: '600 mm' }], value: 450 }, { id: 'p', label: 'Profondeur', options: [{ v: 200, label: '200 mm' }, { v: 250, label: '250 mm' }], value: 200 }, { id: 'lieu', label: 'Emplacement', options: [{ v: 'entree', label: 'Entrée' }, { v: 'sdb', label: 'Salle de bains' }, { v: 'escalier', label: 'Sous l’escalier' }], value: 'sdb' }],
          draw: st => `<rect x="${180 - st.w / 8}" y="20" width="${st.w / 4}" height="150" fill="none" stroke="var(--scene-trait)" stroke-width="3" stroke-dasharray="6 4"/><rect x="${180 - 50}" y="40" width="100" height="70" rx="6" fill="var(--carte)" stroke="var(--scene-trait)" stroke-width="2"/><text x="180" y="80" text-anchor="middle" class="sv-text small">Tableau</text><rect x="${180 - 40}" y="118" width="80" height="34" rx="4" fill="var(--carte)" stroke="var(--scene-trait)" stroke-width="2"/><text x="180" y="140" text-anchor="middle" class="sv-text small">Coffret de com.</text>`,
          verdict: st => st.w >= 600 && st.p >= 250 && st.lieu === 'entree' ? { ok: true, short: 'ETEL conforme', msg: '600 mm × 250 mm minimum, sur toute la hauteur, dans un lieu accessible.' } : { ok: false, short: st.lieu !== 'entree' ? 'Emplacement interdit' : 'Dimensions insuffisantes', msg: 'Ni salle de bains, ni sous un escalier ; 600 × 250 mm minimum.' } },
        steps: ['La <b>GTL</b> (gaine technique logement) regroupe le tableau de répartition, le coffret de communication et, selon le cas, le panneau de contrôle.', 'Elle prend place dans l’<b>ETEL</b> (espace technique électrique du logement) : au moins <b>600 mm de large et 250 mm de profondeur</b>, du sol au plafond (Schneider, NF C 15-100 2024).', 'Interdits : salle de bains, sous un escalier, dans un placard ; distances à respecter vis-à-vis du gaz, des sources de chaleur et des points d’eau.', 'Le <b>coffret de communication</b> est obligatoire : arrivée fibre (DTIO) ou cuivre (DTI), panneau de brassage RJ45, répartiteur TV.', 'Prévoir au moins 2 prises 2P+T 16 A dans la GTL, sur circuit dédié.'],
        exemple: 'Logement neuf : ETEL dans l’entrée, près de la porte palière.',
        pro: 'L’implantation de la GTL se décide dès la préparation du chantier (C1, C2).',
        erreurs: ['Installer le tableau dans un placard de salle de bains.'],
        ex: [{ t: 'action', q: 'Rends l’ETEL conforme.', check: s => s.ok, hint: '600 mm, 250 mm, dans l’entrée.', sol: [['set', 'w', 600], ['set', 'p', 250], ['set', 'lieu', 'entree']], why: 'Dimensions et emplacement conformes.' }, { t: 'multi', q: 'Que contient le coffret de communication ?', choices: ['DTIO ou DTI', 'Panneau de brassage RJ45', 'Répartiteur TV', 'Disjoncteur de branchement'], answers: [0, 1, 2], why: 'Le disjoncteur de branchement n’y est pas.' }, { t: 'qcm', q: 'Dimensions minimales de l’ETEL ?', choices: ['450 × 200 mm', '600 × 250 mm', '1 000 × 500 mm'], answer: 1, why: '600 mm de large, 250 mm de profondeur.' }],
        retenir: 'GTL dans l’ETEL ≥ 600 × 250 mm ; coffret de communication obligatoire.',
        memo: ['Pas de GTL en salle de bains, sous escalier ou en placard.'], cards: [['Dimensions de l’ETEL ?', '600 mm × 250 mm minimum, sur toute la hauteur.']],
        src: ['se-tableau', 'promotelec-pro'], maitrise: ['J’implante une GTL conforme.'] }),
      L('dimension', 'Dimensionner un tableau', { comp: ['C1', 'C2'], know: ['installBT', 'normes'], prereq: ['cap07/repartition'],
        obj: 'Compter les modules et rangées nécessaires avec une réserve.',
        intro: 'Commander un tableau trop petit, c’est le refaire dans deux ans. Trop grand, c’est de l’argent gâché.',
        steps: ['Lister tous les circuits (éclairage, prises, spécialisés, chauffage, VMC…).', 'Compter les modules : 1 par disjoncteur 1P+N standard, 2 par interrupteur différentiel (selon modèle), plus les appareils de commande.', 'Répartir sous les ID (≤ 8 circuits chacun) : cela fixe le nombre de rangées.', 'Ajouter une <b>réserve</b> d’emplacements libres pour les évolutions (la norme l’exige : vérifier la proportion dans l’édition en vigueur).'],
        exemple: '14 circuits + 2 ID (4 modules) + contacteur HC (1) = 19 modules ; avec réserve, un tableau 3 rangées de 13 modules convient.',
        pro: 'Le dimensionnement figure dans la préparation du matériel (C2, liste d’approvisionnement).',
        erreurs: ['Oublier les modules des différentiels.'],
        guided: { q: 'Logement : 12 circuits, 2 ID de 2 modules, 1 contacteur HC, 1 parafoudre de 1 module.', steps: [{ q: 'Modules des disjoncteurs ?', answer: 12, unit: 'modules', hint: '1 par circuit.' }, { q: 'Total des modules utilisés ?', answer: 18, unit: 'modules', hint: '12 + 4 + 1 + 1.' }, { q: 'Une rangée contient 13 modules. Combien de rangées au minimum pour ces 18 modules (avant réserve) ?', answer: 2, unit: 'rangées', tol: 0, hint: '18 ÷ 13 ≈ 1,4 : on arrondit au supérieur. La réserve s’ajoute ensuite.' }], why: 'On compte, on répartit, on garde de la réserve.' },
        ex: [{ t: 'calc', q: '16 circuits, au plus 8 circuits par interrupteur différentiel. Nombre minimal d’ID ?', answer: 2, unit: 'ID', tol: 0, why: '16 ÷ 8 = 2.' }, { t: 'calc', q: '20 circuits, 8 maximum par ID : nombre minimal d’ID ?', answer: 3, unit: 'ID', tol: 0, why: '20 ÷ 8 = 2,5 → 3.', method: 'Arrondis toujours au nombre supérieur.' }, { t: 'order', q: 'Étapes du dimensionnement.', items: ['Lister les circuits', 'Compter les modules', 'Répartir sous les différentiels', 'Ajouter la réserve', 'Choisir le tableau'], why: 'Du besoin au matériel.' }],
        retenir: 'Lister → compter → répartir (≤ 8 par ID) → réserve → choisir.',
        memo: ['Arrondir au supérieur.'], cards: [['Pourquoi une réserve dans le tableau ?', 'Pour les évolutions futures (exigée par la norme).']],
        src: ['se-tableau', 'se-nfc15100'], maitrise: ['Je dimensionne un tableau de T3.'] }),
      L('lecture', 'Lire le schéma du tableau', { comp: ['C1', 'C9'], know: ['dossiers'], reuse: 'elec-m7/unifilaire', prereq: ['cap06/schemas'],
        obj: 'Relier le schéma unifilaire et le tableau réel.',
        intro: 'Le schéma unifilaire remis au client doit correspondre exactement au tableau.',
        scene: { reuse: 'elec-m7/unifilaire' },
        steps: ['Chaque ligne du schéma = un circuit : protection (calibre, courbe), section, nombre de conducteurs, destination.', 'Les différentiels sont dessinés en tête de leurs groupes.', 'Les repères (Q1, Q2…) correspondent aux étiquettes du tableau.', 'Le schéma fait partie du dossier remis au client et sert aux interventions futures.'],
        exemple: 'Ligne « Q7 – 20 A – 3G2,5 – Lave-vaisselle » : disjoncteur 20 A, câble 3 × 2,5 mm².',
        pro: 'Mettre à jour le schéma après chaque modification est une bonne pratique qualité.',
        erreurs: ['Modifier un circuit sans mettre à jour le schéma.'],
        ex: [{ reuse: 'elec-m7/unifilaire#0' }, { reuse: 'elec-m7/unifilaire#1' }, { t: 'qcm', q: 'Une ligne « Q3 – 16 A – 3G1,5 – Prises chambre » : combien de conducteurs ?', choices: ['1', '3 dont un vert-jaune', '16'], answer: 1, why: '3G = 3 conducteurs dont un vert-jaune.' }],
        retenir: 'Schéma ↔ tableau : mêmes repères, mêmes calibres, mêmes sections.',
        memo: ['Mettre à jour après chaque modification.'], cards: [['Que lit-on sur une ligne d’unifilaire ?', 'Repère, calibre, section, nombre de conducteurs, destination.']],
        src: ['se-tableau'], maitrise: ['Je contrôle la cohérence schéma/tableau.'] }),
      L('anomalies', 'Analyser un tableau et repérer les anomalies', { comp: ['C4', 'C5', 'C6'], know: ['normes', 'protection'], prereq: ['cap10/composants'],
        obj: 'Repérer les anomalies courantes d’un tableau.',
        intro: 'Avant toute intervention sur un tableau existant, on l’observe : il raconte son histoire… et ses erreurs.',
        scene: { type: 'spot', svg: TAB, tip: 'Touche chaque élément suspect. Il y a 4 anomalies.',
          spots: [
            { id: 'disj32', x: 165, y: 56, bad: true, info: 'disjoncteur 32 A sur un circuit de prises en 2,5 mm² : le câble n’est plus protégé (20 A au maximum).' },
            { id: 'etiq', x: 237, y: 90, bad: true, info: 'disjoncteur sans étiquette : on ne sait pas ce qu’il protège.' },
            { id: 'nu', x: 280, y: 56, bad: true, info: 'conducteur dénudé qui dépasse : risque de contact direct.' },
            { id: 'typeAC', x: 72, y: 146, bad: true, info: 'plaque de cuisson sous un différentiel de type AC : type A exigé.' },
            { id: 'ecl', x: 129, y: 56, bad: false, info: 'éclairage protégé à 10 A.' },
            { id: 'idA', x: 72, y: 56, bad: false, info: 'ID 30 mA type A en tête de rangée.' },
            { id: 'terre', x: 310, y: 167, bad: false, info: 'bornier de terre raccordé.' }
          ] },
        steps: ['Méthode : regarder de l’amont vers l’aval, rangée par rangée.', 'Vérifier pour chaque circuit : calibre ↔ section, type de différentiel ↔ appareils, étiquette.', 'Chercher les risques : parties nues, traces de chauffe, connexions douteuses, emplacements vides sans obturateur.', 'Noter les anomalies, les classer (danger immédiat / non-conformité / amélioration) et les signaler.'],
        exemple: 'Disjoncteur 32 A sur du 2,5 mm² : danger, à corriger immédiatement.',
        pro: 'Rédiger la liste des anomalies et l’expliquer au client sans l’affoler fait partie de C9.',
        erreurs: ['Corriger sans signaler.'],
        ex: [{ t: 'action', q: 'Trouve les 4 anomalies sans désigner d’élément conforme.', check: s => s.all && !s.wrong.length, hint: 'Calibre, étiquette, conducteur nu, type de différentiel.', sol: [['tap', 'disj32'], ['tap', 'etiq'], ['tap', 'nu'], ['tap', 'typeAC']], why: 'Quatre anomalies à corriger.' }, { t: 'order', q: 'Classe ces actions dans l’ordre de priorité.', items: ['Supprimer le risque de contact direct', 'Remettre un calibre adapté à la section', 'Changer le type de différentiel', 'Étiqueter les circuits'], why: 'Danger immédiat d’abord.' }, { t: 'libre', q: 'Rédige la remarque pour le client sur le disjoncteur 32 A.', keys: [['32', 'calibre', 'disjoncteur'], ['cable', 'section', '2,5', '2.5', 'protege', 'chauff']], model: 'Le disjoncteur de 32 A est trop fort pour le câble de 2,5 mm² des prises : en cas de surcharge, le câble pourrait chauffer sans que le disjoncteur coupe. Il faut le remplacer par un 20 A.', why: 'Constat, risque, solution.' }],
        retenir: 'Calibre ↔ section, type de différentiel, étiquettes, parties nues : tout se vérifie.',
        memo: ['Classer : danger / non-conformité / amélioration.'], cards: [['Calibre max pour du 2,5 mm² (prises) ?', '20 A.']],
        src: ['se-tableau', 'se-nfc15100'], maitrise: ['Je trouve 4 anomalies sur un tableau.'] })
    ]
  });
})();
