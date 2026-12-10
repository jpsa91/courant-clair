/* CAP — Module 5 : Matériel et outillage */
(function () {
  const cat = id => CC.CAP.cat.find(c => c.id === id) || { svg: '', name: id };
  const it = (id, info) => { const c = cat(id); return { id, label: c.name.length > 18 ? c.name.split(' ')[0] + (c.name.split(' ')[1] ? ' ' + c.name.split(' ')[1] : '') : c.name, info: info || c.fn.replace(/<[^>]+>/g, ''), svg: `<g transform="translate(-40,-28) scale(.4)">${c.svg}</g>` }; };
  const qsvg = id => cat(id).svg;
  CC.CAP.addModule({
    id: 'cap05', num: '05', title: 'Matériel et outillage', ep: 'EP1 (préparer, réaliser) — EP3 (remplacer)',
    desc: 'Conducteurs, câbles, gaines, goulottes, chemins de câbles, boîtes, bornes, appareillage modulaire, outillage, mesure, EPI, indices IP/IK, fiches techniques, reconnaissance visuelle.',
    lessons: [
      {
        id: 'cables', title: 'Conducteurs et câbles : désignation, sections, couleurs', dur: 15, comp: ['C2', 'C3'], know: ['installBT', 'normes'], reuse: 'elec-m4/cables',
        obj: 'Lire la désignation d’un conducteur et choisir section et couleur.',
        intro: 'Au rayon électricité : H07V-U, R2V, 3G2,5… Ces codes disent tout du câble si on sait les lire.',
        scene: { reuse: 'elec-m4/cables' },
        steps: ['<b>Conducteur</b> = une âme + un isolant (ex. H07V-U, à tirer sous conduit). <b>Câble</b> = plusieurs conducteurs sous une gaine commune (ex. R2V, pose directe).', 'H07V-U : H harmonisé, 07 = 450/750 V, V isolant PVC, U âme rigide massive (R câblée, K souple).', '« 3G2,5 » = 3 conducteurs dont un vert-jaune (G), de 2,5 mm².', 'Repères courants : éclairage 1,5 mm² (16 A max) ; prises 1,5 mm² (16 A) ou 2,5 mm² (20 A) ; plaque de cuisson 6 mm² (32 A).', 'Couleurs : vert-jaune exclusivement pour la protection ; bleu pour le neutre ; phase marron, noir, rouge… (jamais vert-jaune ni bleu).'],
        exemple: 'Circuit de prises de cuisine : 3G2,5 sous gaine ICTA Ø 20, protégé par disjoncteur 20 A.',
        pro: 'Vérifier la section avant de raccorder un disjoncteur : c’est la section qui fixe le calibre maximal.',
        erreurs: ['Utiliser un conducteur bleu comme phase.', 'Mettre un disjoncteur 20 A sur du 1,5 mm².'],
        ex: [{ reuse: 'elec-m4/cables#0' }, { t: 'qcm', q: 'Que signifie « 3G2,5 » ?', choices: ['3 câbles de 2,5 m', '3 conducteurs dont un vert-jaune, 2,5 mm²', '3 gaines de Ø 25'], answer: 1, why: 'G = avec conducteur vert-jaune.' }, { t: 'match', q: 'Associe la lettre de H07V-? à l’âme.', pairs: [['U', 'Rigide massive'], ['R', 'Rigide câblée'], ['K', 'Souple']], why: 'La dernière lettre décrit l’âme.' }, { t: 'vf', q: 'Le vert-jaune peut servir de phase si on n’a plus d’autre couleur.', answer: false, why: 'Le vert-jaune est réservé au conducteur de protection.' }],
        retenir: 'Section ↔ protection ; vert-jaune = terre, bleu = neutre ; « G » = avec vert-jaune.',
        memo: ['1,5 mm² : 16 A ; 2,5 mm² : 20 A ; 6 mm² : 32 A (repères courants en logement).'],
        cards: [['H07V-U : que veut dire le U ?', 'Âme rigide massive (un seul brin).'], ['Couleur réservée à la protection ?', 'Vert-jaune.']],
        src: ['legrand-guide', 'se-guide'], maitrise: ['Je décode une désignation.', 'J’associe section et calibre.']
      },
      {
        id: 'canalisations', title: 'Gaines, conduits, goulottes et chemins de câbles', dur: 10, comp: ['C2', 'C3'], know: ['installBT', 'regles'], reuse: 'elec-m4/gaines',
        obj: 'Choisir le mode de pose adapté au chantier.',
        intro: 'Neuf ou rénovation, maison ou atelier : on ne passe pas les câbles de la même façon partout.',
        scene: { type: 'gallery', cols: 3, cellH: 100, items: [it('icta'), it('goulotte'), it('chemin'), it('boite-enc'), it('boite-der'), it('r2v')], tip: 'Touche chaque élément.' },
        steps: ['<b>Encastré</b> (neuf) : gaine ICTA dans les murs et cloisons, conducteurs H07V-U tirés dedans.', '<b>Apparent</b> (rénovation) : goulotte ou moulure, conduit IRL rigide.', '<b>Industrie/tertiaire</b> : câbles R2V sur chemin de câbles.', 'Les connexions se font dans des boîtes accessibles : boîtes d’encastrement (appareillage) et de dérivation.', 'Ne pas trop remplir un conduit : les conducteurs doivent pouvoir être tirés et refroidir.'],
        exemple: 'Rénovation d’un studio : goulotte 2 compartiments, un pour les prises, un pour le réseau informatique.',
        pro: 'Séparer courants forts et courants faibles (réseau, TV) dans des compartiments différents évite les perturbations.',
        erreurs: ['Faire une connexion dans une gaine ou noyée dans le plâtre.'],
        ex: [{ t: 'action', q: 'Touche le support qui accueille de nombreux câbles dans un atelier.', check: s => s.pick === 'chemin', hint: 'Grille ou tablette métallique.', sol: [['tap', 'chemin']], why: 'Chemin de câbles : support collectif en industrie.' }, { t: 'match', q: 'Associe le chantier au mode de pose.', pairs: [['Maison neuve', 'Gaine ICTA encastrée'], ['Rénovation sans saignée', 'Goulotte apparente'], ['Atelier, faux plafond', 'Chemin de câbles']], why: 'Le mode de pose dépend du chantier.' }, { t: 'qcm', q: 'Où doit se trouver une connexion entre conducteurs ?', choices: ['Dans la gaine', 'Dans une boîte accessible', 'Sous le plâtre'], answer: 1, why: 'Les connexions doivent rester accessibles.' }],
        retenir: 'Encastré : ICTA ; apparent : goulotte/IRL ; industrie : chemin de câbles. Connexions toujours en boîte accessible.',
        memo: ['Courants forts et faibles séparés.'],
        cards: [['ICTA, pour quel usage ?', 'Conduit souple encastré dans murs et cloisons.']],
        src: ['se-guide'], maitrise: ['Je justifie un mode de pose.']
      },
      {
        id: 'connexions', title: 'Bornes de connexion', dur: 10, comp: ['C3', 'C6'], know: ['regles', 'installBT'], reuse: 'elec-m4/bornes',
        obj: 'Réaliser (en simulation) une connexion sûre et repérer une connexion dangereuse.',
        intro: 'Une connexion mal faite est invisible… jusqu’au jour où elle chauffe.',
        scene: { reuse: 'elec-m4/bornes' },
        steps: ['Bornes à levier : démontables, sans vis, efficaces sur fils rigides et souples.', 'Bornes automatiques (à enfichage) : pour fils rigides, non démontables facilement.', 'Bornes à vis : serrer fermement au couple, sans écraser ni couper les brins.', 'Respecter la longueur de dénudage indiquée : ni cuivre apparent, ni isolant pincé.'],
        exemple: 'Dans une boîte de dérivation : une borne à 3 entrées pour la phase, une pour le neutre, une pour la terre.',
        pro: 'Après chaque connexion : tirer légèrement sur chaque conducteur (autocontrôle).',
        erreurs: ['Laisser du cuivre dépasser de la borne.', 'Pincer l’isolant sous la vis.'],
        ex: [{ reuse: 'elec-m4/bornes#0' }, { t: 'order', q: 'Raccorder un conducteur dans une borne à levier.', items: ['Couper le circuit et vérifier l’absence de tension', 'Dénuder à la longueur indiquée', 'Lever le levier et insérer le conducteur', 'Rabaisser le levier', 'Tirer légèrement pour vérifier'], why: 'Sécurité, préparation, connexion, contrôle.' }, { t: 'qcm', q: 'Défaut le plus dangereux d’une borne à vis ?', choices: ['Une vis trop brillante', 'Un serrage insuffisant', 'Une borne de couleur grise'], answer: 1, why: 'Mauvais contact = point chaud.' }],
        retenir: 'Bonne longueur de dénudage, serrage correct, test de traction.',
        memo: ['Autocontrôle : tirer sur chaque fil.'],
        cards: [['Autocontrôle d’une connexion ?', 'Tirer légèrement sur le conducteur.']],
        src: ['se-guide'], maitrise: ['Je cite 3 types de bornes et leurs pièges.']
      },
      {
        id: 'modulaire', title: 'L’appareillage modulaire du tableau', dur: 15, comp: ['C1', 'C2'], know: ['installBT', 'protection', 'commande'], prereq: ['cap05/cables'],
        obj: 'Reconnaître les appareils modulaires et leur rôle.',
        intro: 'Ouvre un tableau : une rangée d’appareils de même hauteur, clipsés sur un rail. Chacun a un rôle précis.',
        scene: { type: 'gallery', cols: 3, cellH: 100, items: [it('disj'), it('id'), it('ddiff'), it('parafoudre'), it('tl'), it('hc')], tip: 'Touche chaque appareil.' },
        steps: ['Les appareils modulaires se fixent sur un <b>rail DIN</b> ; leur largeur se compte en modules de 18 mm.', 'Protection : disjoncteurs divisionnaires, interrupteurs différentiels, disjoncteurs différentiels, parafoudre.', 'Commande : télérupteur, minuterie, contacteur heures creuses, contacteur.', 'Chaque rangée est alimentée par des peignes de raccordement.'],
        exemple: 'Une rangée type : interrupteur différentiel 40 A 30 mA type A en tête, puis 6 à 8 disjoncteurs.',
        pro: 'Lire le marquage de chaque appareil (calibre, courbe, type, sensibilité) est le point de départ de tout diagnostic de tableau.',
        erreurs: ['Confondre interrupteur différentiel et disjoncteur différentiel.'],
        ex: [{ t: 'action', q: 'Touche l’appareil qui protège les personnes contre les fuites, sans protéger contre les surcharges.', check: s => s.pick === 'id', hint: 'Il a un bouton test T.', sol: [['tap', 'id']], why: 'L’interrupteur différentiel ne protège pas contre les surintensités.' }, { t: 'qcm', q: 'Largeur d’un module ?', choices: ['10 mm', '18 mm', '45 mm'], answer: 1, why: 'Un module = 18 mm.' }, { t: 'qcm', q: 'Reconnais ce matériel.', svg: qsvg('id'), vb: '0 0 200 120', choices: ['Disjoncteur divisionnaire', 'Interrupteur différentiel', 'Télérupteur'], answer: 1, why: 'Deux modules, sensibilité 30 mA, bouton T.' }],
        retenir: 'Rail DIN, modules de 18 mm ; protection (disj., différentiels, parafoudre) et commande (TL, minuterie, HC).',
        memo: ['Lire : calibre, courbe, type, sensibilité.'],
        cards: [['Largeur d’un module ?', '18 mm.']],
        src: ['se-tableau', 'sitelec-disj'], maitrise: ['Je nomme 6 appareils modulaires.']
      },
      {
        id: 'outillage', title: 'Outillage manuel et électroportatif', dur: 10, comp: ['C2'], know: ['regles', 'sst'], reuse: 'elec-m4/outillage',
        obj: 'Choisir l’outil adapté et l’utiliser en sécurité.',
        intro: 'Un bon outil au bon moment, c’est un travail propre et un doigt intact.',
        scene: { reuse: 'elec-m4/outillage' },
        steps: ['Outils isolés 1 000 V (marquage double triangle) : tournevis, pinces, clés.', 'Dénudeur et pince à dénuder pour ne pas blesser le cuivre ; tire-fil (aiguille) pour les gaines.', 'Électroportatif : perforateur, rainureuse (saignées) avec aspiration, scie cloche pour boîtes.', 'Vérifier l’état des outils avant usage : isolant fendu = outil retiré.'],
        exemple: 'Pose de boîtes en cloison sèche : scie cloche Ø 68 mm et boîtes à griffes.',
        pro: 'L’organisation du poste (outils rangés, approvisionnés) est un critère de la compétence C2.',
        erreurs: ['Utiliser un tournevis non isolé dans un tableau.'],
        ex: [{ reuse: 'elec-m4/outillage#0' }, { t: 'qcm', q: 'Marquage des outils isolés pour travaux électriques ?', choices: ['CE seul', 'Double triangle et 1 000 V', 'IP44'], answer: 1, why: 'Symbole double triangle et tension 1 000 V.' }, { t: 'match', q: 'Associe l’outil à l’usage.', pairs: [['Tire-fil', 'Passer les conducteurs dans la gaine'], ['Scie cloche', 'Percer pour une boîte'], ['Rainureuse', 'Faire une saignée']], why: 'Chaque outil a son usage.' }],
        retenir: 'Outils isolés 1 000 V en bon état ; le bon outil pour chaque geste.',
        memo: ['Isolant abîmé = outil retiré.'],
        cards: [['Diamètre courant d’une scie cloche pour boîte ?', '68 mm environ (boîte Ø 67).']],
        src: ['inrs-prev'], maitrise: ['Je prépare la liste d’outils d’une opération.']
      },
      {
        id: 'mesure', title: 'Le matériel de mesure', dur: 10, comp: ['C4', 'C2'], know: ['mesure', 'sst'],
        obj: 'Associer chaque appareil de mesure à son usage et à sa limite.',
        intro: 'Un multimètre ne sert pas à tout, et le VAT n’est pas un multimètre.',
        scene: { type: 'gallery', cols: 2, cellH: 110, items: [it('multimetre'), it('pince'), it('vat'), it('controleur')], tip: 'Touche chaque appareil.' },
        steps: ['<b>Multimètre</b> : tension, intensité (faible), résistance, continuité.', '<b>Pince ampèremétrique</b> : courant sans ouvrir le circuit.', '<b>VAT</b> : vérification d’absence de tension avant intervention (seul appareil conforme pour cela).', '<b>Contrôleur d’installation</b> : isolement, continuité de la terre, résistance de terre, test des différentiels.', 'Choisir la bonne <b>catégorie</b> : CAT III pour le tableau, CAT IV à l’origine (branchement).'],
        exemple: 'Avant de changer un interrupteur : VAT ; pour vérifier un radiateur qui ne chauffe pas : multimètre (résistance, hors tension).',
        pro: 'L’état des cordons et la catégorie de mesure font partie de la sécurité de l’électricien.',
        erreurs: ['Vérifier l’absence de tension au multimètre ou au tournevis testeur.'],
        ex: [{ t: 'action', q: 'Touche l’appareil obligatoire pour vérifier l’absence de tension.', check: s => s.pick === 'vat', hint: 'Deux poignées reliées par un cordon.', sol: [['tap', 'vat']], why: 'Le VAT est l’appareil normalisé de la consignation.' }, { t: 'match', q: 'Associe l’appareil à la mesure.', pairs: [['Pince', 'Courant sans couper'], ['VAT', 'Absence de tension'], ['Contrôleur d’installation', 'Résistance d’isolement']], why: 'Un appareil par usage.' }, { t: 'qcm', q: 'Catégorie de mesure adaptée au tableau d’un logement ?', choices: ['CAT I', 'CAT II', 'CAT III'], answer: 2, why: 'CAT III : distribution du bâtiment (CAT IV à l’origine de l’installation).' }],
        retenir: 'Multimètre ≠ VAT ; pince pour le courant ; contrôleur pour isolement et terre.',
        memo: ['CAT III tableau, CAT IV branchement.'],
        cards: [['Seul appareil pour la VAT ?', 'Le vérificateur d’absence de tension (VAT).']],
        src: ['inrs-prev', 'inrs-faq'], maitrise: ['Je choisis l’appareil pour 5 situations.']
      },
      {
        id: 'epi', title: 'Les équipements de protection', dur: 10, comp: ['C1', 'C2'], know: ['sst', 'habilitation'],
        obj: 'Choisir les EPI et EPC adaptés à une opération électrique.',
        intro: 'Le meilleur EPI ne remplace pas la consignation, mais il protège quand l’imprévu arrive.',
        scene: { type: 'gallery', cols: 3, items: [
          { id: 'gants', label: 'Gants isolants', info: 'classe 00 (500 V) ou 0 (1 000 V) en BT ; vérifier à l’air avant usage.', svg: '<text y="10" text-anchor="middle" style="font-size:30px">🧤</text>' },
          { id: 'ecran', label: 'Écran facial', info: 'protège des projections et de l’arc électrique.', svg: '<text y="10" text-anchor="middle" style="font-size:30px">🥽</text>' },
          { id: 'casque', label: 'Casque isolant', info: 'protège la tête des chocs et contacts.', svg: '<text y="10" text-anchor="middle" style="font-size:30px">⛑️</text>' },
          { id: 'tapis', label: 'Tapis isolant', info: 'équipement collectif : isole l’opérateur du sol.', svg: '<text y="10" text-anchor="middle" style="font-size:30px">🟫</text>' },
          { id: 'cadenas', label: 'Cadenas de consignation', info: 'condamne l’appareil de séparation en position ouverte.', svg: '<text y="10" text-anchor="middle" style="font-size:30px">🔒</text>' },
          { id: 'balisage', label: 'Balisage, pancarte', info: 'signale la zone et l’opération en cours.', svg: '<text y="10" text-anchor="middle" style="font-size:30px">🚧</text>' }
        ], tip: 'Touche chaque équipement.' },
        steps: ['<b>EPC</b> (collectifs) : balisage, nappes et tapis isolants, cadenas et pancartes de consignation.', '<b>EPI</b> (individuels) : gants isolants, écran facial anti-UV, casque, vêtements sans parties métalliques.', 'Gants isolants (INRS) : classe 00 jusqu’à 500 V, classe 0 jusqu’à 1 000 V en alternatif.', 'Les EPI se vérifient avant chaque usage (gonflage des gants, date, état).'],
        exemple: 'Mesure dans un tableau sous tension (personne habilitée) : écran facial, gants isolants, vêtements adaptés.',
        pro: 'Le choix des protections fait partie de l’analyse des risques (C1) et de la préparation (C2).',
        erreurs: ['Penser que les gants rendent le travail sous tension autorisé.'],
        prat: 'L’usage réel des EPI pour des opérations sous tension relève de l’habilitation et de la formation pratique.',
        ex: [{ t: 'action', q: 'Touche l’équipement qui empêche la remise sous tension pendant l’intervention.', check: s => s.pick === 'cadenas', hint: 'Il bloque l’appareil ouvert.', sol: [['tap', 'cadenas']], why: 'La condamnation (cadenas) est une étape de la consignation.' }, { t: 'qcm', q: 'Classe de gants isolants pour une tension BT jusqu’à 1 000 V AC ?', choices: ['Classe 00', 'Classe 0', 'Classe 2'], answer: 1, why: 'Classe 0 : jusqu’à 1 000 V AC (classe 00 : 500 V).' }, { t: 'match', q: 'EPI ou EPC ?', pairs: [['Gants isolants', 'EPI'], ['Balisage', 'EPC'], ['Écran facial', 'EPI'], ['Tapis isolant', 'EPC']], why: 'Individuel ou collectif.' }],
        retenir: 'EPC d’abord (balisage, consignation), EPI ensuite (gants, écran) ; vérifier avant usage.',
        memo: ['Gants : classe 00 = 500 V ; classe 0 = 1 000 V (AC).'],
        cards: [['Classe 0 des gants isolants ?', 'Jusqu’à 1 000 V alternatif.']],
        src: ['inrs-prev', 'ed6127'], maitrise: ['Je choisis les protections pour 3 opérations.']
      },
      {
        id: 'ipik', title: 'Indices IP et IK', dur: 10, comp: ['C1', 'C3'], know: ['normes', 'installBT'],
        obj: 'Lire un indice IP/IK et choisir un matériel adapté au lieu.',
        intro: 'Une prise de jardin et une prise de chambre n’ont pas la même résistance à l’eau. Tout est dans deux chiffres.',
        scene: { type: 'ipik', a: 2, b: 0, lieu: 'ext', tip: 'Choisis le lieu, puis règle l’indice du matériel.' },
        steps: ['<b>IP</b> = protection contre les corps solides (1er chiffre, 0 à 6) et contre l’eau (2e chiffre, 0 à 8).', 'IP2X : on ne peut pas toucher les parties actives avec le doigt (exigé pour l’appareillage).', 'IP44 : protégé des objets de plus de 1 mm et des projections d’eau : courant en extérieur abrité ou salle de bains.', '<b>IK</b> = résistance aux chocs mécaniques (IK00 à IK10).', 'Le lieu impose un minimum : volumes de salle de bains, extérieur, locaux lavés au jet. Vérifier la règle exacte dans la norme et la notice.'],
        exemple: 'Hublot d’extérieur exposé à la pluie : IP44 au minimum, souvent IP65 ; près d’un parking : IK élevé.',
        pro: 'L’indice figure sur l’emballage et la fiche technique : c’est un point de contrôle visuel à la réception (C4).',
        erreurs: ['Confondre IP et IK.', 'Poser un matériel IP20 dehors.'],
        ex: [{ t: 'action', q: 'Choisis « Extérieur exposé » puis un indice adapté.', check: s => s.lieu === 'extpluie' && s.ok, hint: 'Au moins IP44.', sol: [['set', 'lieu', 'extpluie'], ['set', 'a', 4], ['set', 'b', 4]], why: 'IP44 : poussières de plus de 1 mm et projections d’eau.' }, { t: 'qcm', q: 'Dans IP44, le second « 4 » concerne…', choices: ['les chocs', 'l’eau', 'les poussières'], answer: 1, why: '2e chiffre = eau.' }, { t: 'qcm', q: 'L’indice IK concerne…', choices: ['l’étanchéité', 'la résistance aux chocs', 'l’isolement électrique'], answer: 1, why: 'IK = chocs mécaniques.' }],
        retenir: 'IP = solides / eau ; IK = chocs ; le lieu fixe le minimum.',
        memo: ['IP2X : doigt protégé.', 'IP44 : projections d’eau.'],
        cards: [['IP65 : que signifie le 6 ?', 'Étanche aux poussières.']],
        src: ['inrs-prev', 'legrand-guide'], maitrise: ['Je lis un IP et je juge s’il est adapté.']
      },
      {
        id: 'fiches', title: 'Lire une fiche technique et reconnaître le matériel', dur: 15, comp: ['C1', 'C7', 'C6'], know: ['dossiers', 'installBT'], prereq: ['cap05/modulaire'],
        obj: 'Extraire d’une fiche technique les informations utiles au choix ou au remplacement.',
        intro: 'Pour remplacer un appareil à l’identique, la référence et les caractéristiques comptent plus que la marque.',
        steps: ['Repérer : désignation, référence, tension, calibre, courbe/type, pouvoir de coupure, nombre de modules, IP.', 'Comparer avec l’existant : un remplacement se fait à caractéristiques <b>égales ou supérieures</b> en sécurité, et compatibles avec la section.', 'Vérifier les conditions de pose : sections admises par les bornes, température, couple de serrage.', 'Noter la référence dans le carnet de maintenance (C6).'],
        exemple: 'Remplacer un disjoncteur C20 3 kA par un C20 4,5 kA : possible (pouvoir de coupure supérieur). Par un C32 : interdit si le câble est en 2,5 mm².',
        pro: 'Les outils numériques (catalogues en ligne, applications fabricants) servent à trouver une référence : compétence C7.',
        erreurs: ['Remplacer par un calibre supérieur « pour que ça ne saute plus ».'],
        ex: [{ t: 'qcm', q: 'Reconnais ce matériel.', svg: qsvg('rth'), vb: '0 0 200 120', choices: ['Contacteur', 'Relais thermique', 'Sectionneur'], answer: 1, why: 'Réglage en ampères et contacts 95-96 / 97-98.' }, { t: 'multi', q: 'Quelles informations faut-il pour remplacer un disjoncteur à l’identique ?', choices: ['Calibre', 'Courbe', 'Couleur du boîtier', 'Pouvoir de coupure', 'Nombre de pôles'], answers: [0, 1, 3, 4], why: 'La couleur ne compte pas.' }, { t: 'qcm', q: 'Reconnais ce matériel.', svg: qsvg('vat'), vb: '0 0 200 120', choices: ['Multimètre', 'Pince ampèremétrique', 'VAT'], answer: 2, why: 'Deux poignées et un cordon : vérificateur d’absence de tension.' }, { t: 'libre', q: 'Pourquoi ne pas remplacer un disjoncteur 16 A par un 25 A sur du 1,5 mm² ?', keys: [['cable', 'conducteur', 'section'], ['chauff', 'proteg', 'incend', 'surcharge']], model: 'Le câble de 1,5 mm² ne serait plus protégé : il pourrait chauffer au-delà de 16 A sans que le disjoncteur coupe, avec un risque d’incendie.', why: 'La protection est choisie pour protéger le câble.' }],
        retenir: 'Remplacer à caractéristiques égales ; jamais un calibre supérieur à ce que la section permet.',
        memo: ['Référence notée dans le carnet de maintenance.'],
        cards: [['Règle de remplacement d’une protection ?', 'Même calibre (adapté à la section), même courbe, pouvoir de coupure au moins égal.']],
        src: ['se-catalogues', 'ref-cap'], maitrise: ['Je relève les 5 informations clés d’une fiche.']
      }
    ]
  });
})();
