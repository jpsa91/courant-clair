/* CAP — Cas de dépannage fictifs (laboratoire de maintenance, EP3, examens blancs).
   Chaque cas : contexte client, symptômes, observations et mesures simulées, hypothèses, cause, raisonnement complet. */
(function () {
  const C = (id, title, level, comp, o) => Object.assign({ t: 'case', id, title, level, comp, q: title }, o);
  CC.CAP.addCases([
    C('cas-diff-pluie', 'Le différentiel saute quand il pleut', 'Niveau 1', ['C6', 'C9'], {
      context: 'M. Durand : « Depuis l’automne, le courant saute dans toute une partie de la maison, surtout les jours de pluie. »',
      symptoms: ['Interrupteur différentiel n°2 déclenché', 'Se réarme, puis redéclenche quelques heures plus tard', 'Plus fréquent par temps humide'],
      obs: [['Circuits sous l’ID n°2', 'Prises séjour, éclairage extérieur, prises garage'], ['Pince de fuite par circuit', 'Éclairage extérieur : 22 mA ; autres : 2 à 3 mA'], ['Luminaire de façade', 'Joint fendu, eau dans le boîtier'], ['Isolement éclairage extérieur (hors tension)', '0,4 MΩ']],
      hyp: [['Surcharge du circuit de prises', false, 'une surcharge ferait déclencher un disjoncteur, pas un différentiel'], ['Fuite à la terre sur un circuit extérieur', true, 'symptôme lié à l’humidité'], ['Différentiel défectueux', false, 'possible mais peu probable : la fuite est mesurée'], ['Court-circuit', false, 'ferait sauter un disjoncteur instantanément']],
      choices: ['Disjoncteur des prises trop faible', 'Infiltration d’eau dans le luminaire de façade', 'Compteur défectueux', 'Différentiel à remplacer'], answer: 1,
      why: 'Le différentiel détecte une fuite à la terre. Les mesures de fuite par circuit isolent l’éclairage extérieur (22 mA), confirmé par un isolement faible et l’eau dans le boîtier : le luminaire (IP insuffisant ou joint abîmé) est en cause. Solution : remplacer le luminaire par un modèle à l’IP adapté, refaire l’isolement.' }),
    C('cas-four-disj', 'Le disjoncteur du four saute après 10 minutes', 'Niveau 1', ['C6'], {
      context: 'Mme Leroy : « Le four coupe au bout d’un moment, surtout quand la plaque marche en même temps. »',
      symptoms: ['Disjoncteur « Four » 20 A déclenché', 'Pas de déclenchement immédiat', 'Différentiel non concerné'],
      obs: [['Étiquette du disjoncteur', '« Four + plaque »'], ['Câble', '2,5 mm²'], ['Puissances', 'Four 2 500 W, plaque 7 200 W'], ['Courant mesuré à la pince, tout allumé', '≈ 35 A']],
      hyp: [['Surcharge', true, 'déclenchement retardé = thermique'], ['Court-circuit', false, 'serait instantané'], ['Fuite à la terre', false, 'le différentiel ne déclenche pas']],
      choices: ['Court-circuit dans le four', 'Four et plaque sur le même circuit : surcharge', 'Différentiel défectueux', 'Prise du four desserrée'], answer: 1,
      why: 'Déclenchement après quelques minutes = déclencheur thermique = surcharge. Four et plaque partagent un circuit 20 A/2,5 mm² alors que la plaque exige son propre circuit 32 A/6 mm². 35 A sur un 20 A : surcharge. Solution : créer le circuit spécialisé de la plaque.' }),
    C('cas-ce-froid', 'Plus d’eau chaude', 'Niveau 1', ['C6', 'C9'], {
      context: 'Famille Petit : « Pas d’eau chaude ce matin. »',
      symptoms: ['Eau froide', 'Aucune protection déclenchée'],
      obs: [['Disjoncteur chauffe-eau', 'Armé'], ['Contacteur heures creuses', 'Sélecteur sur 0'], ['Remarque du client', '« J’ai fait le ménage du tableau hier »']],
      hyp: [['Sélecteur du contacteur sur arrêt', true, 'observé'], ['Résistance coupée', false, 'à vérifier seulement si la commande est bonne'], ['Disjoncteur déclenché', false, 'il est armé']],
      choices: ['Résistance HS', 'Sélecteur du contacteur HC laissé sur 0', 'Thermostat cassé', 'Compteur sans signal'], answer: 1,
      why: 'Avant de mesurer quoi que ce soit, on lit l’état du matériel : le sélecteur est sur 0 (arrêt). Le remettre sur Auto rétablit la chauffe en heures creuses (ou sur 1 pour chauffer tout de suite, puis revenir sur Auto). Expliquer au client le rôle du sélecteur (C9).' }),
    C('cas-lampe-morte', 'Une lampe ne s’allume plus', 'Niveau 1', ['C4', 'C6'], {
      context: 'Bureau : une seule lampe ne fonctionne plus, les autres du circuit marchent.',
      symptoms: ['Lampe éteinte', 'Ampoule neuve testée ailleurs : bonne', 'Les autres points du circuit fonctionnent'],
      obs: [['Tension à l’entrée de l’interrupteur (habilité)', '230 V'], ['Tension en sortie, interrupteur fermé', '0 V'], ['Continuité de l’interrupteur hors tension, fermé', 'OL']],
      hyp: [['Disjoncteur déclenché', false, 'les autres points marchent'], ['Interrupteur défectueux', true, 'la tension s’arrête dans l’interrupteur'], ['Ampoule grillée', false, 'testée ailleurs']],
      choices: ['Disjoncteur', 'Interrupteur défectueux', 'Câble d’alimentation du tableau', 'Ampoule'], answer: 1,
      why: 'La tension est présente avant l’interrupteur et absente après, interrupteur fermé ; hors tension, la continuité de l’interrupteur fermé est OL : il est défectueux. Consigner, remplacer à l’identique, essayer.' }),
    C('cas-moteur-ronfle', 'Le ventilateur ronfle sans tourner', 'Niveau 2', ['C6'], {
      context: 'Restaurant : le ventilateur de la hotte (moteur monophasé) ronfle mais ne démarre pas.',
      symptoms: ['Bruit de ronflement', 'Le moteur chauffe', 'Démarre parfois si on lance l’hélice à la main (à proscrire)'],
      obs: [['Tension aux bornes du moteur', '230 V'], ['Condensateur', 'Gonflé'], ['Valeur sur la plaque', '4 µF 450 V']],
      hyp: [['Condensateur défectueux', true, 'gonflé, symptôme typique'], ['Absence de tension', false, '230 V présents'], ['Roulements bloqués', false, 'il démarre lancé à la main']],
      choices: ['Disjoncteur', 'Condensateur de démarrage/permanent défectueux', 'Bobinage du transformateur', 'Différentiel'], answer: 1,
      why: 'Un monophasé sans condensateur fonctionnel n’a pas de champ tournant : il ronfle, chauffe, et ne démarre que lancé. Le condensateur est gonflé. Le remplacer à l’identique (4 µF 450 V), hors tension, après décharge.' }),
    C('cas-moteur-tri-sens', 'La pompe tourne à l’envers', 'Niveau 2', ['C5', 'C6'], {
      context: 'Après remplacement d’une pompe triphasée, le débit est très faible.',
      symptoms: ['Pompe qui fonctionne mais débite peu', 'Bruit anormal'],
      obs: [['Flèche de sens sur la pompe', 'Sens horaire attendu'], ['Sens observé au démarrage', 'Anti-horaire'], ['Raccordement', 'L1 et L2 inversés par rapport à l’ancien moteur']],
      hyp: [['Sens de rotation inversé', true, 'observé'], ['Pompe défectueuse', false, 'elle est neuve'], ['Couplage incorrect', false, 'le moteur ne chaufferait pas de façon anormale à ce stade, le sens est en cause']],
      choices: ['Changer le couplage en triangle', 'Inverser deux phases pour corriger le sens', 'Remplacer la pompe', 'Augmenter le réglage du relais thermique'], answer: 1,
      why: 'Le sens d’un moteur triphasé dépend de l’ordre des phases. Après remplacement, deux phases ont été inversées : on les remet dans l’ordre (consigné), puis on vérifie le sens à la mise en service.' }),
    C('cas-rth', 'Le relais thermique déclenche tous les jours', 'Niveau 2', ['C6', 'C8'], {
      context: 'Atelier : le convoyeur s’arrête chaque après-midi, le relais thermique est déclenché.',
      symptoms: ['F1 déclenché', 'Réarmement possible', 'Moteur chaud'],
      obs: [['Plaque moteur', '400 V Y, 5,8 A'], ['Réglage du relais', '5,8 A'], ['Courant mesuré', '7,2 A sur les trois phases'], ['Mécanique', 'Rouleau du convoyeur qui frotte, roulement bruyant']],
      hyp: [['Réglage trop bas', false, 'il est au courant nominal'], ['Surcharge mécanique', true, 'courant élevé et frottement'], ['Manque de phase', false, 'courants égaux sur les trois phases']],
      choices: ['Augmenter le réglage à 8 A', 'Surcharge mécanique : remplacer le roulement', 'Changer le contacteur', 'Supprimer le relais thermique'], answer: 1,
      why: 'Le relais est bien réglé (5,8 A) et le moteur tire 7,2 A sur les trois phases : surcharge équilibrée, d’origine mécanique (roulement). Augmenter le réglage détruirait le moteur. Remonter l’information à la hiérarchie (C8) et faire remplacer le roulement.' }),
    C('cas-ka-colle', 'Le contacteur ne colle plus', 'Niveau 2', ['C4', 'C6'], {
      context: 'Le chauffage d’un local commandé par contacteur ne se met plus en marche.',
      symptoms: ['Thermostat en demande', 'Contacteur muet'],
      obs: [['Tension aux bornes A1-A2 (habilité)', '230 V présents'], ['Résistance de la bobine hors tension', 'OL'], ['Tension de bobine indiquée', '230 V']],
      hyp: [['Pas d’ordre de commande', false, '230 V arrivent sur la bobine'], ['Bobine coupée', true, 'résistance infinie'], ['Contacts de puissance usés', false, 'le contacteur ne colle même pas']],
      choices: ['Thermostat', 'Bobine du contacteur coupée', 'Disjoncteur de branchement', 'Câble du radiateur'], answer: 1,
      why: 'L’ordre arrive (230 V sur A1-A2) mais le contacteur ne colle pas ; hors tension, la bobine est ouverte (OL). Remplacer le contacteur (ou la bobine) à l’identique : même tension de bobine, même calibre.' }),
    C('cas-terre', 'La terre est mauvaise', 'Niveau 2', ['C4', 'C5'], {
      context: 'Contrôle avant mise en service d’une extension de maison.',
      symptoms: ['Aucun symptôme pour le client', 'Mesure de contrôle hors norme'],
      obs: [['Disjoncteur de branchement', '500 mA'], ['Résistance de terre mesurée', '180 Ω'], ['Piquet de terre', 'Planté dans un remblai sec']],
      hyp: [['Prise de terre insuffisante', true, '180 Ω > 100 Ω'], ['Différentiel défectueux', false, 'non lié à la mesure'], ['Conducteur de protection coupé', false, 'la mesure porte sur la prise de terre']],
      choices: ['Conforme, rien à faire', 'Prise de terre à améliorer (R > 50 / 0,5 = 100 Ω)', 'Remplacer l’AGCP', 'Supprimer le différentiel'], answer: 1,
      why: 'Avec un AGCP de 500 mA, R doit être ≤ 50 ÷ 0,5 = 100 Ω. 180 Ω est trop élevé : améliorer la prise de terre (piquets supplémentaires, terrain humide) puis refaire la mesure : levée de réserve.' }),
    C('cas-scintille', 'Les LED scintillent', 'Niveau 1', ['C5', 'C9'], {
      context: 'Mme Garnier a fait poser un variateur dans la salle à manger ; les lampes clignotent quand on baisse.',
      symptoms: ['Scintillement à faible niveau', 'Normal à 100 %'],
      obs: [['Lampes', '3 LED de 4 W, non marquées « dimmable »'], ['Variateur', 'Plage 10-200 W']],
      hyp: [['LED non variables', true, 'pas de mention dimmable'], ['Puissance mini non atteinte', true, '12 W pour un mini de 10 W : limite'], ['Court-circuit', false, 'aucun déclenchement']],
      choices: ['Disjoncteur trop faible', 'LED non « dimmable » (et charge proche du minimum du variateur)', 'Différentiel défectueux', 'Câble trop long'], answer: 1,
      why: 'Les LED ne sont pas compatibles avec la variation, et la charge est à la limite du minimum du variateur. Solution : LED « dimmable » compatibles et charge dans la plage, ou variateur adapté. Expliquer au client (C9).' }),
    C('cas-prise-noircie', 'Une prise noircie', 'Niveau 1', ['C6', 'C9'], {
      context: 'M. Faure : « Ma prise de cuisine sent le brûlé, elle est noircie. »',
      symptoms: ['Plastron bruni', 'Odeur de brûlé', 'Utilisée pour une bouilloire et un grille-pain via une multiprise'],
      obs: [['Bornes (hors tension)', 'Une borne desserrée, cuivre noirci'], ['Circuit', '16 A, 1,5 mm²'], ['Usage', 'Bouilloire 2 200 W + grille-pain 1 000 W']],
      hyp: [['Mauvais contact (borne desserrée)', true, 'cuivre noirci'], ['Surcharge sur la multiprise', true, '3 200 W ≈ 14 A en continu sur un point'], ['Fuite à la terre', false, 'pas de déclenchement différentiel']],
      choices: ['Différentiel défectueux', 'Échauffement par mauvais contact aggravé par une forte charge', 'Compteur', 'Rien : c’est normal'], answer: 1,
      why: 'Une borne desserrée crée un point chaud (effet Joule) ; la forte charge (≈ 14 A) l’aggrave. Remplacer la prise, reprendre les conducteurs abîmés, serrer correctement ; conseiller de ne pas cumuler les appareils puissants sur une multiprise.' }),
    C('cas-va-et-vient', 'Le va-et-vient ne marche que d’un côté', 'Niveau 2', ['C4', 'C6'], {
      context: 'Couloir : la lumière ne s’allume que si l’interrupteur du fond est dans une certaine position.',
      symptoms: ['Fonctionnement dans 2 positions sur 4', 'Après des travaux de peinture'],
      obs: [['Interrupteur de l’entrée', 'Phase raccordée sur une borne navette'], ['Interrupteur du fond', 'Correct']],
      hyp: [['Commun et navette inversés', true, 'phase sur une navette'], ['Ampoule défectueuse', false, 'elle s’allume parfois'], ['Disjoncteur', false, 'il est armé']],
      choices: ['Ampoule', 'Inversion commun/navette sur l’interrupteur de l’entrée', 'Différentiel', 'Câble du plafonnier coupé'], answer: 1,
      why: 'Quand le commun et une navette sont inversés, la lampe ne fonctionne que dans certaines combinaisons. Remettre la phase sur la borne commune (consigné), essayer les 4 combinaisons.' })
  ]);
})();
