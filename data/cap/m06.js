/* CAP — Module 6 : Symboles et schémas */
(function () {
  const SY = CC.CAP.SYM;
  const sym = (id, label, info) => ({ id, label, info, svg: `<g transform="translate(-48,-24) scale(.8)">${SY[id]}</g>` });
  const symSvg = id => SY[id];
  const PLAN = `<rect x="20" y="20" width="320" height="150" fill="none" stroke="var(--scene-trait)" stroke-width="3"/><line x1="180" y1="20" x2="180" y2="170" stroke="var(--scene-trait)" stroke-width="3"/><rect x="170" y="80" width="20" height="30" fill="var(--scene)"/><text x="100" y="40" text-anchor="middle" class="sv-text small">Chambre</text><text x="260" y="40" text-anchor="middle" class="sv-text small">Séjour</text>`;
  CC.CAP.addModule({
    id: 'cap06', num: '06', title: 'Symboles et schémas', ep: 'EP1 (lire le dossier) — EP3 (diagnostiquer)',
    desc: 'Symboles normalisés, schémas de principe, développés, multifilaires, unifilaires, plans d’architecte et d’implantation, repérage, borniers, dossier technique, du schéma au matériel.',
    lessons: [
      {
        id: 'symboles', title: 'Les symboles normalisés', dur: 15, comp: ['C1', 'C7'], know: ['dossiers'],
        obj: 'Reconnaître les principaux symboles électriques.',
        intro: 'Un schéma est une langue internationale : un électricien japonais lit le tien sans traduction.',
        scene: { type: 'gallery', cols: 3, cellH: 96, items: [sym('disj', 'Disjoncteur', 'contact + croix + marques thermique/magnétique.'), sym('diff', 'Différentiel', 'contact + tore (ovale).'), sym('fuse', 'Fusible', 'rectangle traversé par le conducteur.'), sym('lamp', 'Lampe', 'cercle barré d’une croix.'), sym('prise', 'Prise de courant', 'demi-cercle (plan architectural).'), sym('moteur', 'Moteur triphasé', 'cercle avec M et 3~.'), sym('coil', 'Bobine', 'rectangle : bobine de contacteur ou de relais.'), sym('bp', 'Bouton poussoir', 'contact avec poussoir.'), sym('terre', 'Terre', 'trois traits de longueur décroissante.')], tip: 'Touche chaque symbole.' },
        steps: ['Les symboles suivent les normes internationales (série CEI 60617) : un même dessin partout.', 'Un contact se dessine <b>au repos</b> (bobine non alimentée, bouton non appuyé).', 'Contact à fermeture (NO) : ouvert au repos. Contact à ouverture (NF) : fermé au repos.', 'Sur les plans de bâtiment, on utilise des symboles d’implantation simplifiés (prise, interrupteur, point lumineux).'],
        exemple: 'Sur un schéma de contacteur, KM1 (bobine) et ses contacts KM1 sont dessinés à des endroits différents mais portent le même repère.',
        pro: 'Lire les symboles sans hésiter fait gagner un temps énorme en dépannage et en mise en service.',
        erreurs: ['Croire qu’un contact NF dessiné fermé est « en marche » : il est au repos.'],
        ex: [{ t: 'action', q: 'Touche le symbole du différentiel.', check: s => s.pick === 'diff', hint: 'Il a un ovale : le tore.', sol: [['tap', 'diff']], why: 'Le tore mesure l’écart aller-retour.' }, { t: 'qcm', q: 'Quel est ce symbole ?', svg: symSvg('moteur'), vb: '0 0 120 60', choices: ['Lampe', 'Moteur triphasé', 'Transformateur'], answer: 1, why: 'M = moteur ; 3~ = triphasé.' }, { t: 'qcm', q: 'Quel est ce symbole ?', svg: symSvg('fuse'), vb: '0 0 120 60', choices: ['Fusible', 'Résistance chauffante', 'Bobine'], answer: 0, why: 'Rectangle traversé par le conducteur.' }, { t: 'vf', q: 'Sur un schéma, les contacts sont dessinés dans leur état de repos.', answer: true, why: 'Bobine non alimentée, bouton relâché.' }],
        retenir: 'Symboles normalisés, contacts dessinés au repos.',
        memo: ['NO : ouvert au repos. NF : fermé au repos.'],
        cards: [['Symbole de la lampe ?', 'Cercle barré d’une croix.'], ['Contact NF au repos ?', 'Fermé.']],
        src: ['sitelec', 'ref-cap'], maitrise: ['Je reconnais 10 symboles.']
      },
      {
        id: 'schemas', title: 'Développé, multifilaire, unifilaire', dur: 15, comp: ['C1', 'C8'], know: ['dossiers'], prereq: ['cap06/symboles'],
        obj: 'Passer d’une représentation à l’autre pour un même circuit.',
        intro: 'Le même circuit d’éclairage peut être dessiné de trois façons. Chacune répond à une question différente.',
        scene: { type: 'schemas', view: 'uni', tip: 'Change de représentation et touche les appareils.' },
        steps: ['<b>Développé</b> (de principe) : on comprend le <b>fonctionnement</b>, de la phase au neutre.', '<b>Multifilaire</b> : chaque conducteur est dessiné : on sait <b>comment câbler</b>.', '<b>Unifilaire</b> : un trait par circuit, avec le nombre de conducteurs : vue d’<b>ensemble</b> d’une installation (tableau).', 'Les repères (Q1, S1, E1) sont les mêmes sur tous les schémas.'],
        exemple: 'Le schéma unifilaire du tableau est obligatoire dans le dossier remis au client ; le multifilaire sert au câblage d’un coffret.',
        pro: 'À l’épreuve EP1, on câble à partir d’un schéma et on explique son fonctionnement à partir du développé.',
        erreurs: ['Câbler directement à partir d’un unifilaire sans compter les conducteurs.'],
        ex: [{ t: 'action', q: 'Affiche le schéma qui montre chaque conducteur et touche l’interrupteur.', check: s => s.view === 'multi' && s.pick === 'S1', hint: 'Multifilaire, puis S1.', sol: [['set', 'view', 'multi'], ['tap', 'S1']], why: 'Le multifilaire montre la phase qui va à l’interrupteur et le retour lampe.' }, { t: 'match', q: 'Associe le schéma à son usage.', pairs: [['Développé', 'Comprendre le fonctionnement'], ['Multifilaire', 'Câbler conducteur par conducteur'], ['Unifilaire', 'Vue d’ensemble du tableau']], why: 'Trois schémas, trois usages.' }, { t: 'qcm', q: 'Sur un unifilaire, trois petits traits obliques sur un trait signifient…', choices: ['3 ampères', '3 conducteurs', '3 circuits'], answer: 1, why: 'Le nombre de traits = nombre de conducteurs.' }],
        retenir: 'Développé = fonctionnement ; multifilaire = câblage ; unifilaire = vue d’ensemble.',
        memo: ['Mêmes repères sur tous les schémas.'],
        cards: [['Schéma obligatoire remis au client ?', 'Le schéma (unifilaire) de l’installation, avec repérage des circuits.']],
        src: ['se-guide'], maitrise: ['Je redessine un va-et-vient dans les 3 représentations.']
      },
      {
        id: 'plans', title: 'Plans architecturaux et plans d’implantation', dur: 15, comp: ['C1', 'C2'], know: ['dossiers', 'acteurs'], prereq: ['cap06/symboles'],
        obj: 'Lire un plan et y placer les points électriques.',
        intro: 'Avant le premier trou, tout est sur le plan : où passent les murs, les portes, et où vont les prises.',
        scene: { type: 'zones', svgBack: PLAN, tip: 'Choisis un équipement puis touche l’endroit où l’installer.',
          items: [{ id: 'ecl', icon: '💡', label: 'Point lumineux', allowed: ['plafond-ch', 'plafond-se'] }, { id: 'inter', icon: '🔘', label: 'Interrupteur', allowed: ['porte-ch', 'porte-se'] }, { id: 'prise', icon: '🔌', label: 'Prise', allowed: ['mur-ch', 'mur-se'] }],
          zones: [{ id: 'plafond-ch', x: 55, y: 50, w: 90, h: 50, color: '#ffc400', label: 'Plafond' }, { id: 'porte-ch', x: 136, y: 112, w: 42, h: 56, color: '#2e9bff', label: 'Porte' }, { id: 'mur-ch', x: 24, y: 112, w: 80, h: 56, color: '#1fa55a', label: 'Mur' }, { id: 'plafond-se', x: 215, y: 50, w: 90, h: 50, color: '#ffc400', label: 'Plafond' }, { id: 'porte-se', x: 182, y: 112, w: 42, h: 56, color: '#2e9bff', label: 'Porte' }, { id: 'mur-se', x: 256, y: 112, w: 80, h: 56, color: '#1fa55a', label: 'Mur' }] },
        steps: ['Plans de <b>situation</b> (le terrain dans la commune), de <b>masse</b> (le bâtiment sur le terrain), <b>architecturaux</b> (pièces, murs, cotes).', 'Le plan d’<b>implantation électrique</b> ajoute les symboles : prises, interrupteurs, points lumineux, tableau.', 'L’<b>échelle</b> relie le dessin à la réalité : 1/50 → 1 cm sur le plan = 50 cm en vrai.', 'Les interrupteurs se placent près des portes, côté ouverture ; les prises réparties sur les murs.'],
        exemple: 'Un mur de 2 cm sur un plan au 1/100 mesure 2 m en réalité.',
        pro: 'Le plan d’implantation sert au métré (longueurs de gaines et câbles) et à la commande du matériel (C2).',
        erreurs: ['Oublier l’échelle dans un métré.'],
        ex: [{ t: 'action', q: 'Place un point lumineux, un interrupteur et une prise dans la chambre.', check: s => s.placed.ecl === 'plafond-ch' && s.placed.inter === 'porte-ch' && s.placed.prise === 'mur-ch', hint: 'Choisis chaque objet, puis touche sa zone dans la chambre.', sol: [['set', 'item', 'ecl'], ['tap', 'z:plafond-ch'], ['set', 'item', 'inter'], ['tap', 'z:porte-ch'], ['set', 'item', 'prise'], ['tap', 'z:mur-ch']], why: 'Chaque équipement à sa place.' }, { t: 'calc', q: 'Échelle 1/50 : une gaine mesure 8 cm sur le plan. Longueur réelle en mètres ?', answer: 4, unit: 'm', why: '8 × 50 = 400 cm = 4 m.' }, { t: 'match', q: 'Associe le plan à son contenu.', pairs: [['Plan de situation', 'Le terrain dans la commune'], ['Plan de masse', 'Le bâtiment sur la parcelle'], ['Plan d’implantation', 'Les points électriques']], why: 'Du plus large au plus détaillé.' }],
        retenir: 'Situation → masse → architectural → implantation ; toujours lire l’échelle.',
        memo: ['1/50 : 1 cm = 50 cm.'],
        cards: [['Au 1/100, 3 cm = ?', '3 m.']],
        src: ['ref-cap'], maitrise: ['Je fais un métré simple à partir d’un plan.']
      },
      {
        id: 'reperage', title: 'Repérage des appareils et des conducteurs', dur: 10, comp: ['C3', 'C8'], know: ['dossiers', 'qualite'], reuse: 'elec-m7/reperage',
        obj: 'Comprendre et appliquer le repérage des appareils, bornes et conducteurs.',
        intro: 'Dans une armoire de 200 fils, sans repères, personne ne s’y retrouve, même pas celui qui l’a câblée.',
        scene: { reuse: 'elec-m7/reperage' },
        steps: ['Chaque appareil a un repère : <b>Q</b> (protection/sectionnement), <b>KM</b> (contacteur de puissance), <b>KA</b> (relais auxiliaire), <b>F</b> (protection : fusible, relais thermique), <b>S</b> (bouton, interrupteur), <b>H</b> (voyant), <b>M</b> (moteur), <b>X</b> (bornier). Des variantes existent selon les normes et les entreprises.', 'Les bornes portent des numéros : 1-2, 3-4, 5-6 pour la puissance ; A1-A2 pour une bobine ; 13-14 contact NO, 11-12 contact NF.', 'Les conducteurs se repèrent avec des bagues ou étiquettes, identiques aux numéros du schéma.', 'Au tableau d’un logement, chaque disjoncteur est étiqueté avec le circuit qu’il protège.'],
        exemple: 'KM1 : 13-14 est un contact auxiliaire à fermeture du contacteur KM1.',
        pro: 'Le repérage fait partie des autocontrôles (C3) et facilite la maintenance (C6).',
        erreurs: ['Étiquette « prises » sans préciser la pièce.'],
        ex: [{ reuse: 'elec-m7/reperage#0' }, { t: 'match', q: 'Associe le repère à l’appareil.', pairs: [['KM1', 'Contacteur'], ['F2', 'Relais thermique'], ['S1', 'Bouton poussoir'], ['H1', 'Voyant']], why: 'Lettres usuelles.' }, { t: 'qcm', q: 'Les bornes A1-A2 d’un contacteur correspondent à…', choices: ['un contact de puissance', 'la bobine', 'un contact NF'], answer: 1, why: 'A1-A2 = bobine.' }],
        retenir: 'Même repère sur le schéma, l’appareil et le conducteur.',
        memo: ['13-14 : NO ; 11-12 : NF ; A1-A2 : bobine.'],
        cards: [['Repère d’un contacteur ?', 'KM.'], ['Contact 13-14 ?', 'Auxiliaire à fermeture (NO).']],
        src: ['sitelec-ktr'], maitrise: ['Je retrouve un appareil d’après son repère.']
      },
      {
        id: 'bornier', title: 'Lire un bornier et un dossier technique', dur: 15, comp: ['C1', 'C7', 'C8'], know: ['dossiers', 'communication'], prereq: ['cap06/reperage'],
        obj: 'Utiliser le bornier et les dossiers 1, 2, 3 pour préparer une intervention.',
        intro: 'Entre l’armoire et la machine, tous les fils passent par un bornier. Et toutes les réponses sont dans le dossier.',
        scene: { type: 'wiring', tip: 'Relie chaque câble de la machine à la bonne borne du bornier X1.',
          svg: '<rect x="250" y="20" width="90" height="190" rx="6" fill="var(--carte)" stroke="var(--scene-trait)" stroke-width="2"/><text x="295" y="14" text-anchor="middle" class="sv-text small">Bornier X1</text>',
          wires: [{ id: 'u', color: '#8a5a2b', label: 'U (moteur)', x: 70, y: 50 }, { id: 'v', color: '#14140f', label: 'V (moteur)', x: 70, y: 100 }, { id: 'w', color: '#9aa0a6', label: 'W (moteur)', x: 70, y: 150 }, { id: 'pe', color: '#1fa55a', label: 'PE', x: 70, y: 195 }],
          terms: [{ id: 'x1', x: 295, y: 45, label: 'X1:1 (U)' }, { id: 'x2', x: 295, y: 90, label: 'X1:2 (V)' }, { id: 'x3', x: 295, y: 135, label: 'X1:3 (W)' }, { id: 'xpe', x: 295, y: 185, label: 'X1:PE' }],
          result: m => { const ok = m.u === 'x1' && m.v === 'x2' && m.w === 'x3' && m.pe === 'xpe'; if (m.pe && m.pe !== 'xpe') return { msg: '⚠️ Le vert-jaune va uniquement sur la borne de terre.' }; return { msg: ok ? '✅ Raccordement conforme au schéma de bornier.' : 'Raccorde les quatre conducteurs.', lit: ok }; } },
        steps: ['Le <b>bornier</b> (repère X) est l’interface entre l’armoire et les équipements extérieurs ; chaque borne a un numéro.', 'Le schéma de bornier indique pour chaque borne : son numéro, le conducteur côté armoire et côté terrain.', 'Le référentiel parle de <b>dossiers</b> : 1 (technique : plans, schémas, notices), 2 (organisation : planning, matériel), 3 (santé-sécurité, environnement).', 'Avant d’intervenir : lire le dossier, repérer contraintes et risques, lister le matériel (C1, C2).'],
        exemple: 'Pour remplacer un moteur, on relève les bornes X1:1 à X1:3 et la terre avant de débrancher, et on reporte tout sur la fiche.',
        pro: 'Communiquer à la hiérarchie les écarts entre le dossier et le terrain est une attente de C8.',
        erreurs: ['Débrancher sans relever les repères.'],
        ex: [{ t: 'action', q: 'Raccorde le moteur au bornier X1 selon le schéma.', check: s => s.map.u === 'x1' && s.map.v === 'x2' && s.map.w === 'x3' && s.map.pe === 'xpe', hint: 'U → X1:1, V → X1:2, W → X1:3, PE → X1:PE.', sol: [['tap', 'w:u'], ['tap', 't:x1'], ['tap', 'w:v'], ['tap', 't:x2'], ['tap', 'w:w'], ['tap', 't:x3'], ['tap', 'w:pe'], ['tap', 't:xpe']], why: 'Chaque conducteur à la borne prévue.' }, { t: 'match', q: 'Associe le dossier à son contenu.', pairs: [['Dossier 1', 'Technique : plans, schémas, notices'], ['Dossier 2', 'Organisation : planning, matériel'], ['Dossier 3', 'Santé, sécurité, environnement']], why: 'Trois dossiers d’une opération.' }, { t: 'order', q: 'Préparer une intervention.', items: ['Lire le dossier de l’opération', 'Repérer les contraintes et les risques', 'Lister le matériel et l’outillage', 'Organiser le poste de travail'], why: 'Analyser, puis organiser.' }],
        retenir: 'Bornier X : interface armoire/terrain ; dossiers 1 technique, 2 organisation, 3 sécurité-environnement.',
        memo: ['Relever les repères avant de débrancher.'],
        cards: [['Contenu du dossier 3 ?', 'Santé, sécurité au travail et environnement.']],
        src: ['ref-cap', 'ccf-tunnel'], maitrise: ['Je prépare une intervention à partir d’un dossier.']
      },
      {
        id: 'interpreter', title: 'Du schéma au matériel réel', dur: 15, comp: ['C1', 'C6', 'C9'], know: ['dossiers', 'installBT'], prereq: ['cap06/schemas'],
        obj: 'Faire correspondre symboles, repères et appareils réels pour interpréter une installation.',
        intro: 'Devant un tableau inconnu, le schéma est la carte et les étiquettes sont les panneaux.',
        scene: { reuse: 'elec-m7/lire' },
        steps: ['Repère d’abord l’<b>origine</b> (arrivée, coupure générale), puis les <b>protections de tête</b> (différentiels), puis les <b>départs</b>.', 'Associe chaque symbole du schéma à l’appareil réel (forme, marquage, repère).', 'Vérifie la cohérence : calibre ↔ section, type de différentiel ↔ circuits protégés.', 'Note toute différence entre schéma et réalité : c’est une information à remonter.'],
        exemple: 'Le schéma indique « Q5 20 A lave-linge » ; sur le tableau, l’étiquette Q5 dit « LL » : correspondance confirmée.',
        pro: 'Expliquer le tableau au client (où couper, quoi réarmer) relève de C9.',
        erreurs: ['Se fier aux étiquettes sans vérifier.'],
        ex: [{ reuse: 'elec-m7/lire#0' }, { t: 'match', q: 'Associe le symbole (nom) à l’appareil réel.', pairs: [['Contact + tore', 'Interrupteur différentiel'], ['Contact + croix', 'Disjoncteur'], ['Rectangle traversé', 'Fusible']], why: 'Symbole ↔ matériel.' }, { t: 'order', q: 'Ordre de lecture d’un tableau.', items: ['Arrivée et coupure générale', 'Différentiels de tête', 'Disjoncteurs des départs', 'Circuits et pièces desservies'], why: 'De l’amont vers l’aval.' }],
        retenir: 'Lire de l’amont vers l’aval ; vérifier la cohérence schéma ↔ réel.',
        memo: ['Écart constaté = information à remonter.'],
        cards: [['Sens de lecture d’une installation ?', 'De l’amont (arrivée) vers l’aval (circuits).']],
        src: ['se-tableau'], maitrise: ['J’interprète un tableau de 2 rangées.']
      }
    ]
  });
})();
