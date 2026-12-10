/* CAP — Laboratoires virtuels et simulateurs indépendants des cours. */
(function () {
  const CAP = CC.CAP;
  const sim = (id, title, desc, scene, help, model) => CAP.addSim(id, { title, desc, scene, help, model });
  // Circuits
  sim('atomes', 'Électrons libres et conducteurs', 'Matériau et tension : quand y a-t-il un courant ?', { type: 'atom', mat: 'cuivre', V: 0 }, ['Le cuivre a des électrons libres ; le plastique non.', 'Sans tension, les électrons bougent au hasard : pas de courant.']);
  sim('sens', 'Sens du courant', 'Électrons et sens conventionnel côte à côte.', { type: 'sens' }, ['Électrons : du – vers le +.', 'Convention : du + vers le –.']);
  sim('resnet', 'Construire série, parallèle, mixte', 'Choisis le montage, règle les résistances, retire-en une.', { type: 'resnet', mode: 'serie', U: 12 }, ['Série : même courant, tensions qui s’additionnent.', 'Parallèle : même tension, courants qui s’additionnent.', 'Touche une résistance pour la retirer.'], 'Résistances idéales, source parfaite.');
  sim('potentiel', 'Potentiels dans un circuit', 'Touche les points pour lire le potentiel de chacun.', { reuse: 'cap:cap01/tension' }, ['La tension « chute » à la traversée de chaque récepteur.']);
  sim('ancien-serie', 'Ampoules en série et en parallèle', 'Le circuit à ampoules de la partie Électricité.', { reuse: 'elec-m2/serie' });
  // Calculs
  sim('ohm', 'Loi d’Ohm', 'U, R → I et P en temps réel, avec la droite U-I.', { type: 'ohmlab', U: 12, R: 6 }, ['12 V sur 6 Ω : 2 A et 24 W.', 'La caractéristique d’une résistance est une droite.'], 'Résistance idéale.');
  sim('chute', 'Chute de tension', 'Longueur, section, courant, métal : conforme ou pas ?', { type: 'chute', L: 30, S: 2.5, I: 16 }, ['Limites : 3 % éclairage, 5 % autres usages (réseau public BT).']);
  sim('phasor', 'Déphasage et puissances', 'φ, cos φ, triangle P, Q, S.', { type: 'phasor', phi: 30, I: 10 });
  sim('balance', 'Équilibrage des phases', 'Courant dans le neutre selon les charges.', { type: 'balance', I: [20, 10, 5] });
  sim('courbe-conso', 'Lire une courbe de consommation', 'Curseur sur 24 heures.', { type: 'courbe', curve: 'conso', x: 12 });
  sim('courbe-lampe', 'Caractéristique d’une lampe', 'Une courbe qui n’est pas une droite.', { type: 'courbe', curve: 'lampe', x: 6 });
  sim('energie', 'Énergie et facture', 'Appareil × durée → kWh → euros.', { reuse: 'elec-m1/energie' });
  sim('rendement', 'Rendement des appareils', 'Puissance utile et pertes.', { type: 'rendement', app: 'moteur' });
  sim('transport', 'Transport de l’énergie', 'Pourquoi la très haute tension.', { type: 'transport', U: 20000 });
  // Schémas
  sim('schemas', 'Trois représentations d’un circuit', 'Développé, multifilaire, unifilaire.', { type: 'schemas', view: 'dev' });
  sim('couplage', 'Couplage étoile / triangle', 'Plaque à bornes et barrettes.', { type: 'couplage', c: 'etoile', net: 400, plate: '230/400' });
  sim('demarrage', 'Démarrage direct d’un moteur', 'Commande, puissance, auto-maintien.', { type: 'demarrage' }, ['S2 marche, S1 arrêt, F1 protection thermique.', 'KM1 13-14 assure l’auto-maintien.']);
  sim('logique', 'Portes logiques', 'ET, OU, NON.', { type: 'logique', op: 'ET' });
  sim('plaque', 'Plaque signalétique', 'Toutes les indications d’un moteur.', { type: 'plaque' });
  sim('va-et-vient', 'Va-et-vient', 'Commande d’un point lumineux depuis deux endroits.', { reuse: 'elec-m5/vaetvient' });
  sim('telerupteur', 'Télérupteur', 'Commande par impulsions.', { reuse: 'elec-m5/telerupteur' });
  // Mesures
  sim('multimetre', 'Multimètre virtuel', 'Choisis la fonction et le point de mesure ; les choix dangereux sont signalés.', { type: 'multimetre2', live: true }, ['V~ en parallèle ; A en série ; Ω hors tension.']);
  sim('multimetre-panne', 'Multimètre : retrouver un fil coupé', 'Circuit avec un conducteur coupé.', { type: 'multimetre2', live: true, broken: true }, ['Mets hors tension avant toute mesure de continuité.']);
  sim('pince', 'Pince ampèremétrique', 'Courant consommé et courant de fuite.', { type: 'pince', pos: 'L', leak: 10 });
  sim('isolement', 'Mesure d’isolement', 'Procédure et interprétation.', { type: 'isolement', circuit: 'sain' }, null, 'Valeurs illustratives ; seuil à vérifier dans la norme en vigueur.');
  sim('oscillo', 'Oscilloscope mono / triphasé', 'Période, valeurs instantanées, déphasage de 120°.', { type: 'osc', net: 'tri', f: 50 }, ['Fige le temps avec le curseur manuel.', 'La somme des trois tensions est nulle à chaque instant.']);
  sim('ancien-multimetre', 'Multimètre : calibres', 'Le multimètre de la partie Électricité.', { reuse: 'elec-m2/multimetre' });
  // Protections
  sim('disjint', 'Disjoncteur vu de l’intérieur', 'Thermique et magnétique en action.', { type: 'disjint' }, ['Simulation : ne jamais provoquer de défaut sur une installation réelle.']);
  sim('fusible', 'Fusible', 'Plus le courant est fort, plus il fond vite.', { type: 'fusible', In: 10 }, null, 'Temps de fusion illustratifs.');
  sim('rcd', 'Différentiel : aller et retour', 'Défaut fictif et déséquilibre.', { type: 'rcd' });
  sim('selectivite', 'Sélectivité', 'Qui doit couper en cas de défaut ?', { type: 'selectivite', head: 'std' });
  sim('masses', 'Masse, terre et différentiel', 'Tension de contact et courant dans le corps.', { type: 'masses', pe: true, diff: true }, null, 'Schéma TT simplifié.');
  sim('slt', 'Schémas TT, TN, IT', 'Chemin du courant de défaut.', { type: 'slt', s: 'TT' });
  sim('joule', 'Effet Joule et points chauds', 'Section, courant, serrage.', { type: 'joule', I: 16, S: 1.5 }, null, 'Températures illustratives.');
  sim('courbes', 'Courbes B, C, D', 'Seuils magnétiques des disjoncteurs.', { reuse: 'elec-m3/disjoncteur' });
  sim('corps', 'Effets du courant sur le corps', 'Seuils de danger.', { reuse: 'elec-m3/corps' });
  // Maintenance
  sim('rth', 'Relais thermique', 'Réglage et surcharge.', { type: 'rth', In: 8.4, set: 8.4 });
  sim('contacteur', 'Contacteur en coupe', 'Bobine, ressort, contacts.', { type: 'contacteur' });
  sim('monomoteur', 'Moteur monophasé à condensateur', 'Le condensateur crée le champ tournant.', { type: 'monomoteur', cap: true });
  sim('plusrien', 'Recherche de coupure', 'Suivre le potentiel jusqu’à la panne.', { reuse: 'elec-m8/plusrien' });
  sim('consignation', 'Consignation', 'Les étapes dans l’ordre.', { reuse: 'elec-m3/consignation' });
  // Résidentiel
  sim('maison', 'Maison électrique virtuelle', 'Pièces, équipements, circuits, règles.', { type: 'house' });
  sim('filpilote', 'Fil pilote', 'Ordres envoyés aux radiateurs.', { type: 'filpilote' });
  sim('cumulus', 'Chauffe-eau et heures creuses', 'Contacteur jour/nuit.', { type: 'cumulus', sel: 'auto' });
  sim('vmc', 'VMC', 'Circulation de l’air.', { type: 'vmc', speed: 1 });
  sim('volet', 'Volet roulant', 'Montée, descente, fins de course.', { type: 'volet', pos: 50 });
  sim('variateur', 'Variateur de lumière', 'Compatibilité des lampes.', { type: 'variateur', lamp: 'led-d' });
  sim('delestage', 'Délestage', 'Puissance souscrite et priorités.', { type: 'delestage', kva: 9 });
  sim('prog', 'Programmation horaire', 'Confort / éco sur 24 h.', { type: 'prog', init: [6, 7, 18, 19, 20, 21] });
  sim('thermostat', 'Thermostat', 'Consigne et différentiel.', { type: 'thermostat', set: 19 });
  sim('reseau', 'Réseau en étoile', 'Box, switch, prises RJ45.', { type: 'reseau' });
  sim('pv', 'Photovoltaïque et batterie', 'Autoconsommation, injection, stockage.', { type: 'pv' });
  sim('ipik', 'Indices IP et IK', 'Choisir un matériel selon le lieu.', { type: 'ipik', a: 4, b: 4, lieu: 'ext' });
  // Machines et électromagnétisme
  sim('aimant', 'Aimant et boussoles', 'Lignes de champ.', { type: 'aimant' });
  sim('electroaimant', 'Électroaimant', 'Courant, spires, noyau.', { type: 'electroaimant', I: 2 });
  sim('induction', 'Induction', 'Un aimant qui bouge crée une tension.', { type: 'induction' });
  sim('laplace', 'Force de Laplace', 'Courant + champ = mouvement.', { type: 'laplace' });
  sim('rotfield', 'Champ tournant', 'Trois bobines, un champ qui tourne.', { type: 'rotfield', rotor: 'cage' });
  sim('alternateur', 'Alternateur', 'Vitesse, pôles, fréquence.', { type: 'alternator', n: 1500 });
  sim('transfo', 'Transformateur', 'Rapport des spires, alternatif obligatoire.', { type: 'transfo', N1: 1000, N2: 100 });
  sim('varvitesse', 'Variateur de vitesse', 'Fréquence et vitesse.', { type: 'varvitesse' });

  const lab = (id, icon, title, desc, sims, links) => CAP.addLab({ id, icon, title, desc, sims, links });
  lab('circuits', '🔌', 'Laboratoire de circuits', 'Construire et observer des circuits pédagogiques.', ['atomes', 'sens', 'resnet', 'potentiel', 'ancien-serie']);
  lab('calculs', '🧮', 'Laboratoire de calculs', 'Modifier des grandeurs et voir instantanément leurs relations.', ['ohm', 'chute', 'phasor', 'balance', 'energie', 'rendement', 'transport', 'courbe-conso', 'courbe-lampe']);
  lab('schemas', '📐', 'Laboratoire de schémas', 'Lire, comparer et faire fonctionner des schémas.', ['schemas', 'couplage', 'demarrage', 'logique', 'plaque', 'va-et-vient', 'telerupteur']);
  lab('mesures', '📏', 'Laboratoire de mesures', 'Instruments virtuels et exercices de mesure.', ['multimetre', 'multimetre-panne', 'pince', 'isolement', 'oscillo', 'ancien-multimetre']);
  lab('protections', '🛡️', 'Laboratoire des protections', 'Phénomènes électriques et réactions des protections.', ['disjint', 'fusible', 'rcd', 'selectivite', 'masses', 'slt', 'joule', 'courbes', 'corps']);
  lab('maintenance', '🔧', 'Laboratoire de maintenance', 'Pannes fictives à plusieurs causes possibles et matériels à diagnostiquer.', ['plusrien', 'rth', 'contacteur', 'monomoteur', 'multimetre-panne', 'consignation'], [['🔧 12 cas de pannes complets', '#/cap/diag']]);
  lab('residentiel', '🏠', 'Laboratoire résidentiel', 'Explorer une maison et ses équipements.', ['maison', 'filpilote', 'cumulus', 'vmc', 'volet', 'variateur', 'delestage', 'prog', 'thermostat', 'reseau', 'pv', 'ipik']);
  lab('machines', '⚙️', 'Machines et électromagnétisme (bonus)', 'Aimants, induction, moteurs, transformateurs.', ['aimant', 'electroaimant', 'induction', 'laplace', 'rotfield', 'alternateur', 'transfo', 'varvitesse']);
})();
