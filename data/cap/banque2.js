/* CAP — Banque de questions supplémentaires (modules 13 à 24). */
(function () {
  const B = CC.CAP.addBank;
  const q = (qq, choices, answer, why, comp) => ({ t: 'qcm', q: qq, choices, answer, why, comp });
  const v = (qq, answer, why, comp) => ({ t: 'vf', q: qq, answer, why, comp });
  const c = (qq, answer, unit, why, comp, tol) => ({ t: 'calc', q: qq, answer, unit, why, comp, tol });
  B('cap13', [
    c('Moteur 50 Hz, 3 paires de pôles. Vitesse de synchronisme ?', 1000, 'tr/min', '60 × 50 ÷ 3 = 1 000.', ['C4']),
    q('Le relais thermique se règle sur…', ['la puissance du moteur', 'le courant nominal de la plaque', 'la tension'], 1, 'Courant nominal.', ['C6']),
    q('Contact du relais thermique placé dans la commande ?', ['95-96', '13-14', 'A1-A2'], 0, '95-96 (NF).', ['C6']),
    q('Bouton d’arrêt d’un démarrage direct : contact…', ['NO', 'NF'], 1, 'NF : il ouvre la commande.', ['C3']),
    v('Un moteur monophasé sans condensateur démarre seul.', false, 'Pas de champ tournant.', ['C6']),
    q('Les kW de la plaque d’un moteur indiquent…', ['la puissance absorbée', 'la puissance utile', 'la puissance réactive'], 1, 'Puissance mécanique.', ['C1']),
    c('Vitesse de synchronisme 1 500 tr/min, vitesse réelle 1 425 tr/min. Glissement en % ?', 5, '%', '75 ÷ 1 500 = 5 %.', ['C4'], 0.1),
    q('Le variateur de vitesse règle la vitesse en faisant varier…', ['la fréquence', 'le nombre de pôles', 'la section'], 0, 'Fréquence.', ['C4']),
    q('Le pressostat est…', ['un capteur de pression', 'un actionneur', 'un fusible'], 0, 'Capteur.', ['C1']),
    v('Le contacteur reste fermé tant que sa bobine est alimentée.', true, 'Ressort de rappel sinon.', ['C4'])
  ]);
  B('cap14', [
    q('Pour mesurer une résistance, l’installation doit être…', ['sous tension', 'hors tension'], 1, 'Hors tension.', ['C4']),
    q('Pince autour de phase + neutre : on lit…', ['le courant consommé', 'le courant de fuite', 'la tension'], 1, 'Fuite.', ['C4']),
    q('Tension d’essai d’isolement pour 230/400 V ?', ['50 V', '500 V continu', '230 V alternatif'], 1, '500 V continu.', ['C4']),
    v('« OL » en continuité signifie que le conducteur est coupé.', true, 'Hors limite.', ['C4']),
    q('Fonction dangereuse aux bornes d’une prise ?', ['V~', 'A (ampèremètre)', 'OFF'], 1, 'Court-circuit.', ['C1']),
    c('Résistance théorique d’un élément de 1 150 W en 230 V ?', 46, 'Ω', '230² ÷ 1 150 = 46 Ω.', ['C4'], 0.5),
    q('Norme du VAT ?', ['NF EN 61243-3', 'NF C 15-100', 'NF C 14-100'], 0, 'NF EN 61243-3.', ['C1']),
    q('Un appareil CAT II convient…', ['au tableau', 'aux appareils branchés sur prise', 'au branchement'], 1, 'CAT II : circuits sur prise.', ['C4']),
    c('Fuites de 9, 7 et 6 mA sous le même différentiel. Total en mA ?', 22, 'mA', '9 + 7 + 6 = 22 mA.', ['C4']),
    v('On vérifie le VAT avant et après la mesure.', true, 'Sur une source connue.', ['C1'])
  ]);
  B('cap15', [
    q('Premier essai de mise en service ?', ['Test des différentiels', 'Continuité des conducteurs de protection', 'Essais fonctionnels'], 1, 'Hors tension d’abord.', ['C4']),
    q('Le contrôle visuel se fait…', ['sous tension', 'hors tension'], 1, 'Avant les essais.', ['C4']),
    c('AGCP 500 mA : résistance de terre maximale ?', 100, 'Ω', '50 ÷ 0,5.', ['C4']),
    q('Référence pour valider le fonctionnement ?', ['Le cahier des charges', 'L’avis du voisin'], 0, 'Cahier des charges.', ['C5']),
    v('Les réglages se font sous la responsabilité d’un personnel de qualification supérieure.', true, 'Critère de C4.', ['C4']),
    q('Levée de réserves : tâche du référentiel ?', ['T3.2', 'T1.1', 'T5.1'], 0, 'T3.2.', ['C5']),
    q('Isolement 0,1 MΩ : décision ?', ['Mettre sous tension', 'Chercher le défaut avant', 'Ignorer'], 1, 'Isolement insuffisant.', ['C5']),
    q('Compétences de l’EP2 ?', ['C4, C5, C7', 'C1, C2, C3', 'C6, C9'], 0, 'EP2.', ['C4']),
    v('Un résultat de mesure se compare toujours à une valeur de référence.', true, 'Sinon pas de conclusion.', ['C5']),
    q('Que remettre au client à la fin ?', ['Schéma, repérage, notices', 'Les déchets', 'Rien'], 0, 'Dossier client.', ['C9'])
  ]);
  B('cap16', [
    q('Resserrer les bornes d’un tableau : maintenance…', ['préventive', 'corrective'], 0, 'Avant la panne.', ['C6']),
    q('Différentiel qui saute par temps humide : piste ?', ['Surcharge', 'Fuite à la terre par humidité', 'Court-circuit'], 1, 'Humidité.', ['C6']),
    q('Disjoncteur qui saute après 10 minutes : piste ?', ['Surcharge', 'Court-circuit'], 0, 'Thermique.', ['C6']),
    v('On peut réparer un circuit sous tension une fois la panne localisée.', false, 'Consigner d’abord.', ['C6']),
    q('Habilitation du dépannage BT ?', ['BR', 'B0', 'H2'], 0, 'BR.', ['C1']),
    q('Où noter une intervention de maintenance ?', ['Carnet de maintenance', 'Nulle part'], 0, 'Traçabilité.', ['C6']),
    q('Première étape du diagnostic ?', ['Recueillir les informations', 'Changer une pièce'], 0, 'Écouter et observer.', ['C6']),
    v('La cause racine et la pièce défectueuse sont toujours la même chose.', false, 'Ex. borne desserrée → disjoncteur noirci.', ['C6']),
    q('Tension présente avant l’interrupteur fermé, absente après : en cause ?', ['L’interrupteur', 'Le compteur'], 0, 'La tension s’arrête dedans.', ['C6']),
    q('Un compte rendu contient…', ['constat, cause, travaux, essais', 'un avis sur le client'], 0, 'Des faits.', ['C8'])
  ]);
  B('cap17', [
    c('Longueur maximale d’un lien Ethernet cuivre (m) ?', 100, 'm', '100 m.', ['C3']),
    q('Câblage des prises RJ45 d’un logement ?', ['En étoile', 'En guirlande'], 0, 'Depuis le coffret.', ['C3']),
    q('Arrivée de la fibre dans le logement ?', ['DTIO', 'AGCP', 'DTI cuivre'], 0, 'DTIO.', ['C1']),
    v('Courants forts et faibles peuvent partager la même gaine.', false, 'Cheminements séparés.', ['C3']),
    q('Les paires d’un câble réseau sont torsadées pour…', ['limiter les perturbations', 'les rendre plus solides'], 0, 'Compensation des parasites.', ['C3']),
    q('Le brassage se fait sur…', ['le panneau de brassage', 'le tableau électrique'], 0, 'Cordons.', ['C9']),
    q('Support pour la TV d’antenne ?', ['Coaxial', 'Paire torsadée', 'Fibre'], 0, 'Coaxial.', ['C1']),
    v('Il faut le même code (T568A ou T568B) aux deux extrémités d’un lien.', true, 'Sinon les paires se croisent.', ['C4']),
    q('VDI signifie…', ['Voix, données, images', 'Ventilation, distribution, isolation'], 0, 'Courants faibles.', ['C1']),
    q('Le switch sert à…', ['relier plusieurs équipements réseau', 'couper le courant'], 0, 'Ports réseau.', ['C1'])
  ]);
  B('cap18', [
    q('Fonction ET : sortie à 1 si…', ['une entrée vaut 1', 'toutes les entrées valent 1'], 1, 'ET.', ['C1']),
    q('Placement d’un thermostat d’ambiance ?', ['Au-dessus du radiateur', 'Vers 1,50 m, loin des sources de chaleur'], 1, 'Mesure représentative.', ['C5']),
    q('Rôle d’un délesteur ?', ['Couper temporairement le non prioritaire', 'Augmenter l’abonnement'], 0, 'Éviter la coupure générale.', ['C5']),
    v('Un scénario « Départ » peut couper la VMC.', false, 'Fonctionnement permanent.', ['C9']),
    q('KNX est un protocole…', ['filaire (bus)', 'radio'], 0, 'Bus.', ['C1']),
    q('Différentiel du thermostat (hystérésis) : rôle ?', ['Éviter les marches/arrêts trop fréquents', 'Protéger des fuites'], 0, 'Écart toléré.', ['C5']),
    c('Confort de 6 h à 8 h et de 18 h à 23 h : heures de confort par jour ?', 7, 'h', '2 + 5 = 7 h.', ['C9'], 0),
    q('Capteur, traitement, actionneur : le moteur de volet est…', ['un actionneur', 'un capteur'], 0, 'Il agit.', ['C1']),
    v('Changer le mot de passe par défaut d’une box domotique est une bonne pratique.', true, 'Sécurité.', ['C7']),
    q('Fonction NON : la sortie…', ['inverse l’entrée', 'copie l’entrée'], 0, 'Inversion.', ['C1'])
  ]);
  B('cap19', [
    q('Seuil de non-lâcher en alternatif (ordre de grandeur) ?', ['1 mA', '10 mA', '1 A'], 1, 'Environ 10 mA.', ['C1']),
    q('Première étape de la consignation ?', ['Séparer', 'VAT', 'Condamner'], 0, 'Séparer.', ['C1']),
    q('Habilitation visée par le référentiel CAP ?', ['B1V', 'H2V', 'BC'], 0, 'B1V.', ['C1']),
    q('Qui délivre l’habilitation ?', ['L’employeur', 'Le Consuel', 'La mairie'], 0, 'L’employeur.', ['C1']),
    v('On peut toucher une victime encore en contact avec un conducteur pour la dégager.', false, 'Couper d’abord.', ['C1']),
    q('Numéro du SAMU ?', ['15', '17', '18'], 0, '15.', ['C1']),
    q('Extincteur pour un feu électrique ?', ['Eau', 'CO₂'], 1, 'CO₂.', ['C1']),
    q('Hiérarchie de la prévention : en premier ?', ['Supprimer le danger', 'Porter des gants'], 0, 'Consigner.', ['C1']),
    v('Il n’existe pas d’habilitation B0V.', true, 'B0 seulement (H0V existe en HT).', ['C1']),
    q('Recyclage de l’habilitation recommandé par l’INRS ?', ['Tous les 3 ans', 'Jamais', 'Tous les 10 ans'], 0, '3 ans.', ['C1'])
  ]);
  B('cap20', [
    c('Total HT 500 €, TVA 20 %. Total TTC ?', 600, '€', '500 × 1,2.', ['C9']),
    c('Total TTC 550 € à 10 %. Total HT ?', 500, '€', '550 ÷ 1,1.', ['C9']),
    q('Filière d’une lampe usagée ?', ['DEEE', 'Gravats', 'Ordures ménagères'], 0, 'DEEE.', ['C3']),
    q('Chaque soir, le lieu d’activité est…', ['restitué propre et en ordre', 'laissé en l’état'], 0, 'Critère de C2.', ['C2']),
    q('Question ouverte ?', ['Comment utilisez-vous la pièce ?', 'Blanc ou gris ?'], 0, 'Laisse s’exprimer.', ['C9']),
    c('Câble : 230 m nécessaires, couronnes de 100 m. Nombre de couronnes ?', 3, 'couronnes', '2,3 → 3.', ['C2'], 0),
    v('Un devis doit indiquer sa durée de validité.', true, 'Mention importante.', ['C9']),
    q('Attitude AP1 du référentiel ?', ['Rigueur et précision', 'Esprit d’équipe'], 0, 'AP1.', ['C8']),
    q('À qui signaler un aléa de chantier ?', ['À la hiérarchie', 'À personne'], 0, 'C8.', ['C8']),
    q('Assurance des travaux de construction sur 10 ans ?', ['Garantie décennale', 'Assurance auto'], 0, 'Décennale.', ['C1'])
  ]);
  B('cap21', [
    q('Coefficient de l’EP1 ?', ['7 dont 1 PSE', '4', '2'], 0, 'EP1.', ['C1']),
    q('Premier réflexe en début d’épreuve ?', ['Lire tout le sujet', 'Câbler tout de suite'], 0, 'Analyser.', ['C1']),
    v('Le tri des déchets fait partie des critères évalués à l’EP1.', true, 'C3.', ['C3']),
    q('Signaler un matériel manquant relève de…', ['C2', 'C9'], 0, 'Organiser.', ['C2']),
    q('Autocontrôle après raccordement ?', ['Tirer sur chaque conducteur', 'Repeindre la boîte'], 0, 'Serrage.', ['C3'])
  ]);
  B('cap22', [
    q('Durée de l’EP2 ponctuelle ?', ['2 h', '8 h'], 0, '2 h.', ['C4']),
    q('Compétence « outils numériques » ?', ['C7', 'C3'], 0, 'C7.', ['C7']),
    v('Publier la photo du domicile d’un client sans accord est acceptable.', false, 'Usage éthique (C7).', ['C7']),
    q('Bouton test sans effet : action ?', ['Remplacer le différentiel', 'Le laisser'], 0, 'Il ne protège plus.', ['C5']),
    q('Ordre : isolement avant ou après la mise sous tension ?', ['Avant', 'Après'], 0, 'Avant.', ['C4'])
  ]);
  B('cap23', [
    q('Compétences de l’EP3 ?', ['C6, C9', 'C4, C5'], 0, 'EP3.', ['C6']),
    q('Remplacer une bobine 24 V : on choisit…', ['24 V', '230 V'], 0, 'Même tension de commande.', ['C6']),
    v('Le client doit savoir utiliser l’installation après l’intervention.', true, 'Critère de C9.', ['C9']),
    q('Avant de déposer un appareil ?', ['Consigner et repérer les conducteurs', 'Tirer les fils'], 0, 'Procédure.', ['C6']),
    q('Meilleure vérification de la compréhension du client ?', ['Lui faire refaire le geste', 'Lui demander « c’est clair ? »'], 0, 'Faire faire.', ['C9'])
  ]);
  B('cap24', [
    q('Une question ratée revient…', ['immédiatement', 'dans un mois'], 0, 'Points faibles.', ['C7']),
    q('Banque officielle de sujets ?', ['BNSEEP', 'Wikipédia'], 0, 'BNSEEP.', ['C7']),
    v('Les examens blancs de l’application sont des sujets officiels.', false, 'Entraînement original.', ['C7']),
    q('Partie d’examen sous 70 % : à faire ?', ['Revoir les leçons puis les points faibles', 'Rien'], 0, 'Boucle d’amélioration.', ['C7']),
    q('Intervalle après la 3e réussite d’affilée ?', ['7 jours', '1 jour'], 0, '1, 3, puis 7 jours.', ['C7'])
  ]);
})();
