/* CAP — Module 4 : Production et distribution */
(function () {
  const ic = t => `<text y="8" text-anchor="middle" style="font-size:26px">${t}</text>`;
  const PROD = [
    { id: 'nucleaire', label: 'Nucléaire', info: 'la fission chauffe de l’eau, la vapeur fait tourner une turbine et un alternateur. Pilotable, sans CO₂ direct, déchets à gérer.', svg: ic('⚛️') },
    { id: 'hydraulique', label: 'Hydraulique', info: 'l’eau d’un barrage fait tourner une turbine. Renouvelable et pilotable.', svg: ic('🌊') },
    { id: 'eolien', label: 'Éolien', info: 'le vent fait tourner les pales et l’alternateur. Renouvelable, production variable.', svg: ic('🌬️') },
    { id: 'solaire', label: 'Photovoltaïque', info: 'les cellules transforment directement la lumière en courant continu, sans pièce tournante. Renouvelable, variable.', svg: ic('☀️') },
    { id: 'thermique', label: 'Thermique (gaz)', info: 'la combustion chauffe de l’eau ou fait tourner une turbine. Pilotable, émet du CO₂.', svg: ic('🔥') },
    { id: 'biomasse', label: 'Biomasse', info: 'combustion de bois ou de déchets organiques. Renouvelable si la ressource est gérée.', svg: ic('🌳') }
  ];
  const box = t => `<rect x="-20" y="-14" width="40" height="26" rx="5" fill="#fff" stroke="#14140f" stroke-width="2"/><text y="4" text-anchor="middle" style="font:700 9px sans-serif" fill="#14140f">${t}</text>`;
  const RESEAU = [
    { id: 'centrale', label: 'Centrale', info: 'l’alternateur produit autour de 20 kV.', svg: ic('🏭') },
    { id: 'elev', label: 'Transfo élévateur', info: 'monte la tension à 400 kV pour réduire les pertes en ligne.', svg: box('↑ kV') },
    { id: 'tht', label: 'Lignes 400 kV', info: 'réseau de transport à très haute tension (HTB), géré par RTE.', svg: ic('🗼') },
    { id: 'source', label: 'Poste source', info: 'abaisse en HTA (20 kV) pour la distribution, gérée par Enedis.', svg: box('20 kV') },
    { id: 'poste', label: 'Poste de quartier', info: 'transformateur HTA/BT : 20 kV → 400 V entre phases / 230 V phase-neutre.', svg: box('400 V'), cut: true },
    { id: 'maison', label: 'Logement', info: 'branchement, compteur, disjoncteur de branchement, tableau.', svg: ic('🏠') }
  ];

  CC.CAP.addModule({
    id: 'cap04', num: '04', title: 'Production et distribution', ep: 'Connaissances « chaîne d’énergie » (EP1, EP2)',
    desc: 'Centrales et renouvelables, alternateurs, transformateurs, transport, réseau français, arrivée du bâtiment, compteur, disjoncteur de branchement, photovoltaïque, autoconsommation, stockage.',
    lessons: [
      {
        id: 'centrales', title: 'Les moyens de production', dur: 10, comp: ['C1'], know: ['production', 'environnement'],
        obj: 'Identifier les grands moyens de production et leurs caractéristiques.',
        intro: 'Quand tu allumes la lumière, l’électricité vient d’être produite à l’instant même, quelque part en France ou en Europe. Elle ne se stocke presque pas à grande échelle.',
        scene: { type: 'gallery', items: PROD, cols: 3, tip: 'Touche chaque moyen de production.' },
        steps: [
          'Presque toutes les centrales font tourner un <b>alternateur</b> : la différence est ce qui fait tourner la turbine (vapeur, eau, vent, gaz).',
          'Le photovoltaïque est l’exception : il produit directement du courant continu, sans rotation.',
          'On distingue les moyens <b>pilotables</b> (nucléaire, hydraulique, gaz) et <b>variables</b> (éolien, solaire).',
          'Production et consommation doivent être équilibrées à chaque instant : c’est ce qui maintient la fréquence à 50 Hz.'
        ],
        exemple: 'Un soir d’hiver sans vent, la production éolienne baisse : les centrales pilotables compensent.',
        pro: 'Le référentiel demande d’identifier les moyens de production centralisés et locaux (niveau information).',
        erreurs: ['Croire que les panneaux solaires font tourner un alternateur.'],
        ex: [
          { t: 'action', q: 'Touche le seul moyen de production sans pièce tournante.', check: s => s.pick === 'solaire', hint: 'Il transforme directement la lumière.', sol: [['tap', 'solaire']], why: 'Le photovoltaïque n’a pas d’alternateur.' },
          { t: 'multi', q: 'Coche les productions renouvelables.', choices: ['Hydraulique', 'Gaz', 'Éolien', 'Photovoltaïque', 'Biomasse'], answers: [0, 2, 3, 4], why: 'Le gaz est fossile.' },
          { t: 'qcm', q: 'Qu’est-ce qui maintient la fréquence du réseau à 50 Hz ?', choices: ['Le compteur Linky', 'L’équilibre entre production et consommation', 'Le disjoncteur de branchement'], answer: 1, why: 'Si la consommation dépasse la production, la fréquence baisse.' }
        ],
        retenir: 'Presque toutes les centrales font tourner un alternateur ; le PV produit du continu sans rotation.',
        memo: ['Pilotables : nucléaire, hydraulique, gaz.', 'Variables : éolien, solaire.'],
        cards: [['Point commun de presque toutes les centrales ?', 'Une turbine qui entraîne un alternateur.']],
        src: ['rte', 'ref-cap'], maitrise: ['Je classe 6 moyens de production.']
      },
      {
        id: 'alternateur', title: 'L’alternateur', dur: 10, comp: ['C1'], know: ['production', 'conversion'], prereq: ['cap03/sinus'],
        obj: 'Expliquer comment un aimant qui tourne produit une tension alternative.',
        intro: 'La dynamo d’un vélo s’allume quand tu pédales. Plus tu pédales vite, plus la lampe brille : c’est un petit alternateur.',
        scene: { type: 'alternator', n: 750, tip: 'Accélère l’aimant et observe la tension produite.' },
        steps: [
          'Un aimant qui tourne devant une bobine fait varier le champ magnétique qui la traverse : une tension apparaît, c’est l’<b>induction</b>.',
          'Quand le pôle nord passe, puis le pôle sud, la tension change de sens : elle est <b>alternative</b>.',
          'Plus la rotation est rapide, plus la tension et la fréquence augmentent.',
          'Fréquence produite : <b>f = p × n ÷ 60</b> (p paires de pôles, n en tr/min). 1 paire à 3 000 tr/min → 50 Hz.'
        ],
        exemple: 'Groupe électrogène : un moteur thermique tourne à 3 000 tr/min pour produire 50 Hz avec un alternateur à une paire de pôles.',
        pro: 'Un groupe électrogène en sous-régime produit une fréquence et une tension trop basses : danger pour les moteurs branchés.',
        erreurs: ['Croire que l’aimant « contient » l’électricité.'],
        ex: [
          { t: 'action', q: 'Règle l’alternateur pour produire exactement 50 Hz avec 2 paires de pôles.', check: s => s.p === 2 && Math.abs(s.f - 50) < 0.5, hint: 'f = p × n ÷ 60 : n = 50 × 60 ÷ 2.', sol: [['set', 'p', 2], ['set', 'n', 1500]], why: '2 × 1 500 ÷ 60 = 50 Hz.' },
          { t: 'calc', q: 'Alternateur à 1 paire de pôles, 3 000 tr/min : fréquence ?', answer: 50, unit: 'Hz', why: '1 × 3 000 ÷ 60 = 50 Hz.' },
          { t: 'qcm', q: 'Comment se nomme le phénomène qui crée la tension ?', choices: ['L’effet Joule', 'L’induction électromagnétique', 'La résistivité'], answer: 1, why: 'Un champ magnétique variable induit une tension.' }
        ],
        retenir: 'Aimant qui tourne + bobine = tension alternative ; f = p n ÷ 60.',
        memo: ['Plus vite → plus de tension et de fréquence.'],
        cards: [['Fréquence d’un alternateur ?', 'f = p × n ÷ 60.']],
        src: ['sitelec', 'rte'], maitrise: ['J’explique l’induction avec mes mots.', 'Je calcule f.']
      },
      {
        id: 'transfo', title: 'Le transformateur', dur: 15, comp: ['C1', 'C4'], know: ['conversion', 'reseaux'], prereq: ['cap04/alternateur'],
        obj: 'Calculer une tension secondaire et expliquer pourquoi un transformateur exige de l’alternatif.',
        intro: 'Les sonnettes, les éclairages 12 V et les postes de quartier utilisent un transformateur : deux bobines et du fer, rien qui bouge.',
        scene: { type: 'transfo', N1: 1000, N2: 200, tip: 'Change les spires, puis essaie le continu.' },
        steps: [
          'Le primaire, alimenté en alternatif, crée un flux magnétique variable dans le circuit de fer.',
          'Ce flux traverse le secondaire et y <b>induit</b> une tension.',
          'Rapport : <b>U2 ÷ U1 = N2 ÷ N1</b>. Moins de spires au secondaire = tension abaissée.',
          'Les courants sont dans le rapport inverse : si la tension baisse de 10 fois, le courant peut être 10 fois plus fort.',
          'En continu, le flux ne varie pas : <b>rien au secondaire</b> et le primaire surchauffe.'
        ],
        exemple: 'Transformateur de sonnette 230 V / 12 V : N2 ÷ N1 = 12 ÷ 230.',
        pro: 'Les transformateurs de sécurité (TBTS) isolent le circuit secondaire du réseau : utilisés en salle de bains et pour l’éclairage de piscine.',
        erreurs: ['Brancher un transformateur sur du continu.', 'Croire qu’un transformateur « crée » de la puissance.'],
        ex: [
          { t: 'action', q: 'Règle un transformateur 230 V → 23 V.', check: s => s.ac && s.U1 === 230 && Math.abs(s.U2 - 23) < 0.6, hint: 'Rapport 1/10 : par exemple N1 = 1 000 et N2 = 100.', sol: [['set', 'U1', 230], ['set', 'ac', 1], ['set', 'N1', 1000], ['set', 'N2', 100]], why: 'U2 = 230 × 100 ÷ 1 000 = 23 V.' },
          { gen: 'transfo' },
          { t: 'vf', q: 'Un transformateur fonctionne en courant continu.', answer: false, why: 'Il faut un flux variable : seulement en alternatif.' }
        ],
        retenir: 'U2 ÷ U1 = N2 ÷ N1 ; uniquement en alternatif.',
        memo: ['Abaisseur : N2 < N1.', 'Le courant varie en sens inverse de la tension.'],
        cards: [['Rapport de transformation ?', 'U2 ÷ U1 = N2 ÷ N1.']],
        src: ['sitelec', 'se-guide'], maitrise: ['Je calcule U2 ou N2.']
      },
      {
        id: 'transport', title: 'Transporter l’électricité', dur: 10, comp: ['C1'], know: ['reseaux', 'environnement'], prereq: ['cap04/transfo', 'cap01/joule'],
        obj: 'Expliquer pourquoi on transporte l’électricité à très haute tension.',
        intro: 'Les grands pylônes portent 400 000 V. Pourquoi une tension aussi énorme, si dangereuse ?',
        scene: { type: 'transport', U: 400, tip: 'Compare les pertes selon la tension.' },
        steps: [
          'Pour une même puissance, P = U × I : si la tension est 1 000 fois plus haute, le courant est 1 000 fois plus faible.',
          'Les pertes dans la ligne sont R × I² : diviser le courant par 1 000 divise les pertes par 1 000 000.',
          'D’où la chaîne : élévation à 400 kV ou 225 kV (transport, HTB), abaissement à 20 kV (distribution, HTA), puis 400/230 V (BT).',
          'Domaines de tension en alternatif : BT jusqu’à 1 000 V ; HTA jusqu’à 50 kV ; HTB au-delà.'
        ],
        exemple: '10 MW sous 400 V : 25 000 A, impossible. Sous 400 kV : 25 A, pertes négligeables.',
        pro: 'L’électricien CAP travaille en BT : intervenir près d’ouvrages HTA/HTB exige des habilitations spécifiques (H…).',
        erreurs: ['Croire que la haute tension « transporte plus vite ».'],
        ex: [
          { t: 'action', q: 'Choisis la tension qui rend les pertes négligeables.', check: s => s.U === 400000, hint: 'La plus haute.', sol: [['set', 'U', 400000]], why: '400 kV : I = 25 A, pertes ≈ 0,01 %.' },
          { t: 'order', q: 'Remets la chaîne dans l’ordre, de la centrale à la maison.', items: ['Alternateur de la centrale', 'Transformateur élévateur', 'Lignes HTB', 'Poste source (HTA)', 'Poste de quartier (BT)', 'Logement'], why: 'Élever pour transporter, abaisser pour distribuer.' },
          { t: 'qcm', q: 'Si le courant est divisé par 10, les pertes R·I² sont divisées par…', choices: ['10', '100', '1 000'], answer: 1, why: '(1/10)² = 1/100.' }
        ],
        retenir: 'Haute tension → faible courant → pertes R I² minimes.',
        memo: ['HTB : transport (RTE).', 'HTA : distribution (Enedis).', 'BT : ≤ 1 000 V.'],
        cards: [['Pourquoi transporter en très haute tension ?', 'Pour réduire le courant et donc les pertes R × I².']],
        src: ['rte', 'enedis', 'inrs-hab'], maitrise: ['J’explique la logique des niveaux de tension.']
      },
      {
        id: 'reseau', title: 'Le réseau électrique français', dur: 10, comp: ['C1', 'C9'], know: ['reseaux'], prereq: ['cap04/transport'],
        obj: 'Situer les acteurs et les niveaux du réseau, de la centrale au logement.',
        intro: 'Panne de courant dans la rue : qui appeler ? Le fournisseur qui envoie la facture, ou le gestionnaire du réseau ?',
        scene: { type: 'chain', kind: 'electron', items: RESEAU, perRow: 3, tip: 'Touche chaque étape. Le poste de quartier peut être coupé.' },
        steps: [
          '<b>Producteurs</b> : centrales et installations locales.',
          '<b>RTE</b> gère le transport HTB ; <b>Enedis</b> (ou une entreprise locale) gère la distribution HTA et BT jusqu’au compteur.',
          'Le <b>fournisseur</b> (celui de la facture) vend l’énergie ; il ne gère pas les câbles.',
          'La limite entre réseau public et installation privée se situe au <b>disjoncteur de branchement</b> (côté aval : responsabilité du client).'
        ],
        exemple: 'Coupure dans tout le quartier : c’est le réseau de distribution (Enedis). Disjoncteur de la maison déclenché : c’est l’installation privée.',
        pro: 'Savoir dire au client à qui s’adresser fait partie de la communication (C9).',
        erreurs: ['Appeler son fournisseur pour une panne de réseau.'],
        ex: [
          { t: 'action', q: 'Simule une coupure du poste de quartier.', check: s => s.open.poste && !s.flowing, hint: 'Touche le poste de quartier.', sol: [['tap', 'poste']], why: 'Tout le quartier est privé de courant.' },
          { t: 'match', q: 'Associe l’acteur à son rôle.', pairs: [['RTE', 'Transport très haute tension'], ['Enedis', 'Distribution jusqu’au compteur'], ['Fournisseur', 'Vente de l’énergie et facture']], why: 'Trois métiers différents.' },
          { t: 'qcm', q: 'Où commence l’installation privée du client ?', choices: ['Au poteau de la rue', 'Après le disjoncteur de branchement', 'Après le tableau'], answer: 1, why: 'Le disjoncteur de branchement marque la limite.' }
        ],
        retenir: 'Transport (RTE) → distribution (Enedis) → installation privée après le disjoncteur de branchement.',
        memo: ['Fournisseur ≠ gestionnaire de réseau.'],
        cards: [['Qui gère la distribution jusqu’au compteur ?', 'Le gestionnaire de réseau de distribution (Enedis le plus souvent).']],
        src: ['rte', 'enedis'], maitrise: ['J’oriente un client selon le type de panne.']
      },
      {
        id: 'branchement', title: 'Arrivée du bâtiment, compteur et disjoncteur de branchement', dur: 15, comp: ['C1', 'C9'], know: ['reseaux', 'protection', 'gestion'], prereq: ['cap04/reseau'],
        reuse: 'elec-m7/linky',
        obj: 'Identifier les éléments de l’arrivée électrique et le rôle du disjoncteur de branchement.',
        intro: 'Dans la gaine technique, avant le tableau, il y a des appareils que l’électricien ne touche pas… et un qu’il doit connaître par cœur.',
        scene: { reuse: 'elec-m7/linky' },
        steps: [
          'Le câble du réseau arrive au <b>coffret de branchement</b>, puis au <b>compteur</b> (Linky), propriété du gestionnaire de réseau.',
          'Le <b>disjoncteur de branchement</b> (AGCP) est l’organe de coupure générale. Il est différentiel (souvent 500 mA) et réglé selon la puissance souscrite.',
          'Après lui commence l’installation privée : tableau de répartition, différentiels 30 mA, disjoncteurs divisionnaires.',
          'Le compteur et le disjoncteur de branchement sont plombés ou réglés par le gestionnaire : on n’y intervient pas.'
        ],
        exemple: 'Abonnement 9 kVA en monophasé : disjoncteur de branchement réglé à 45 A (correspondance fixée par le gestionnaire : 6 kVA → 30 A, 9 kVA → 45 A, 12 kVA → 60 A).',
        pro: 'Lorsque l’abonnement « saute » souvent, on propose au client une puissance souscrite adaptée ou un délestage.',
        erreurs: ['Modifier le réglage du disjoncteur de branchement soi-même.'],
        ex: [
          { reuse: 'elec-m7/linky#0' },
          { t: 'qcm', q: 'Quel appareil est l’organe de coupure générale de la maison ?', choices: ['Le compteur', 'Le disjoncteur de branchement', 'Le différentiel 30 mA du tableau'], answer: 1, why: 'Il coupe toute l’installation.' },
          { t: 'order', q: 'Remets dans l’ordre, du réseau vers les circuits.', items: ['Coffret de branchement', 'Compteur', 'Disjoncteur de branchement', 'Interrupteurs différentiels 30 mA', 'Disjoncteurs divisionnaires'], why: 'Du public vers le privé.' }
        ],
        retenir: 'Réseau → compteur → disjoncteur de branchement (coupure générale) → tableau.',
        memo: ['AGCP : différentiel, réglé selon l’abonnement.', 'Compteur et AGCP : on n’y touche pas.'],
        cards: [['Organe de coupure générale ?', 'Le disjoncteur de branchement (AGCP).']],
        src: ['enedis', 'se-tableau'], maitrise: ['Je nomme chaque élément de l’arrivée.']
      },
      {
        id: 'pv', title: 'Photovoltaïque et autoconsommation', dur: 15, comp: ['C1', 'C9'], know: ['production', 'gestion', 'environnement'], prereq: ['cap03/acdc'],
        obj: 'Comprendre le fonctionnement d’une installation PV en autoconsommation.',
        intro: 'De plus en plus de clients posent des panneaux solaires. L’électricien doit comprendre où va l’énergie à chaque instant.',
        scene: { type: 'pv', tip: 'Fais varier le soleil et la consommation.' },
        steps: [
          'Les panneaux produisent du <b>continu</b> ; l’<b>onduleur</b> le convertit en alternatif 230 V synchronisé sur le réseau.',
          '<b>Autoconsommation</b> : la maison consomme d’abord sa propre production.',
          'S’il y a un surplus, il est <b>injecté</b> dans le réseau (vendu ou cédé) ; s’il manque, la maison <b>achète</b> au réseau.',
          'Le taux d’autoconsommation = énergie consommée sur place ÷ énergie produite. On l’améliore en décalant les usages en journée.',
          'Les installations PV suivent des règles spécifiques (guide UTE C 15-712) en plus de la NF C 15-100.'
        ],
        exemple: 'À midi, 2,4 kW produits et 1 kW consommés : 1,4 kW injectés. Lancer le lave-linge à midi améliore l’autoconsommation.',
        pro: 'Une installation PV a deux sources : avant toute intervention, il faut séparer le réseau ET l’onduleur/les panneaux.',
        erreurs: ['Croire que couper le disjoncteur de branchement met hors tension les câbles des panneaux : ils restent sous tension au soleil.'],
        prat: 'Les interventions sur la partie continue d’une installation PV demandent une formation et une habilitation spécifiques (symbole « P » pour les opérations élémentaires PV).',
        ex: [
          { t: 'action', q: 'Crée une situation où la maison injecte au réseau.', check: s => s.inj > 0 && !s.bat, hint: 'Beaucoup de soleil, peu de consommation, sans batterie.', sol: [['set', 'bat', 0], ['set', 'sun', 100], ['set', 'conso', 1]], why: 'Production > consommation : le surplus part au réseau.' },
          { t: 'qcm', q: 'Rôle de l’onduleur PV ?', choices: ['Stocker l’énergie', 'Convertir le continu en alternatif', 'Mesurer la consommation'], answer: 1, why: 'Les panneaux produisent du continu.' },
          { t: 'calc', q: 'Production du jour 12 kWh, dont 7,2 kWh consommés sur place. Taux d’autoconsommation en % ?', answer: 60, unit: '%', why: '7,2 ÷ 12 = 0,6 = 60 %.' }
        ],
        retenir: 'Panneaux (continu) → onduleur (alternatif) → maison d’abord, surplus au réseau.',
        memo: ['Deux sources : réseau + PV.', 'Décaler les usages en journée.'],
        cards: [['Taux d’autoconsommation ?', 'Énergie consommée sur place ÷ énergie produite.']],
        src: ['promotelec-pro', 'se-guide', 'inrs-faq'], maitrise: ['J’explique les flux d’énergie à un client.']
      },
      {
        id: 'stockage', title: 'Le stockage de l’énergie', dur: 10, comp: ['C1', 'C9'], know: ['production', 'gestion'], prereq: ['cap04/pv'],
        obj: 'Comprendre l’intérêt et les limites d’une batterie domestique.',
        intro: 'Le soleil brille à midi, mais on consomme le soir. Une batterie fait le pont entre les deux.',
        scene: { type: 'pv', tip: 'Active la batterie et observe sa charge.' },
        steps: [
          'Une batterie stocke le surplus de la journée et le restitue le soir.',
          'Sa capacité s’exprime en <b>kWh</b> (énergie), sa puissance de charge/décharge en <b>kW</b>.',
          'Le stockage a un rendement inférieur à 100 % et une durée de vie limitée en nombre de cycles.',
          'À grande échelle, les barrages avec pompage (STEP) stockent de l’énergie en remontant de l’eau.'
        ],
        exemple: 'Batterie de 5 kWh : peut fournir 1 kW pendant environ 5 h (hors pertes).',
        pro: 'Conseiller une batterie demande de comparer le surplus réel à la consommation du soir.',
        erreurs: ['Confondre capacité (kWh) et puissance (kW).'],
        ex: [
          { t: 'action', q: 'Active la batterie avec du surplus solaire pour qu’elle se charge.', check: s => s.bat && s.bIn > 0, hint: 'Batterie, beaucoup de soleil, peu de consommation.', sol: [['set', 'bat', 1], ['set', 'sun', 100], ['set', 'conso', 1]], why: 'Le surplus charge la batterie au lieu de partir au réseau.' },
          { t: 'calc', q: 'Une batterie de 6 kWh alimente une charge de 1,5 kW. Durée théorique en heures ?', answer: 4, unit: 'h', why: '6 ÷ 1,5 = 4 h.' },
          { t: 'match', q: 'Associe.', pairs: [['Capacité', 'kWh'], ['Puissance', 'kW'], ['STEP', 'Stockage par pompage d’eau']], why: 'Énergie et puissance ne se confondent pas.' }
        ],
        retenir: 'Batterie : capacité en kWh, puissance en kW ; elle décale l’énergie du midi vers le soir.',
        memo: ['Durée ≈ capacité ÷ puissance.'],
        cards: [['Unité de capacité d’une batterie ?', 'Le kWh.']],
        src: ['rte', 'promotelec-pro'], maitrise: ['Je calcule une autonomie.']
      }
    ]
  });
})();
