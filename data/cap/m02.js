/* CAP — Module 2 : Calculs électriques */
(function () {
  CC.CAP.addModule({
    id: 'cap02', num: '02', title: 'Calculs électriques', ep: 'EP2 (contrôler les grandeurs) et maths-sciences',
    desc: 'Unités et conversions, loi d’Ohm, puissance, énergie et coût, série, parallèle, mixte, lois des nœuds et des mailles, résistivité, chute de tension, graphiques, problèmes.',
    lessons: [
      {
        id: 'unites', title: 'Unités électriques et conversions', dur: 10, comp: ['C4', 'C7'], know: ['grandeurs'], prereq: ['cap01/energie'],
        obj: 'Utiliser les bonnes unités et convertir sans erreur (milli, kilo, méga).',
        intro: 'Sur une fiche technique, tu lis « 30 mA », « 9 kVA », « 2,5 mm² ». Une erreur de virgule et le calcul est faux d’un facteur 1 000.',
        steps: [
          'Les grandeurs de base : tension U en volts (V), intensité I en ampères (A), résistance R en ohms (Ω), puissance P en watts (W), énergie E en wattheures (Wh) ou joules (J), fréquence f en hertz (Hz).',
          'Préfixes : <b>milli (m)</b> = ÷ 1 000 ; <b>kilo (k)</b> = × 1 000 ; <b>méga (M)</b> = × 1 000 000.',
          'Exemples : 30 mA = 0,030 A ; 3,5 kW = 3 500 W ; 1 MW = 1 000 kW.',
          'Avant tout calcul, convertis en unités de base (V, A, Ω, W, h), calcule, puis reconvertis si besoin.',
          'Attention : <b>m</b> minuscule = milli, <b>M</b> majuscule = méga. Et 1 h = 3 600 s.'
        ],
        exemple: 'Différentiel 30 mA : il déclenche pour une fuite de 0,03 A. Un radiateur de 1,5 kW consomme 1 500 W.',
        pro: 'Lire correctement les unités d’une plaque signalétique (kW, A, V, Hz) est la première étape pour choisir câble et protection.',
        erreurs: ['Écrire 30 mA = 30 A.', 'Confondre kW (puissance) et kWh (énergie).', 'Additionner des mA et des A sans convertir.'],
        guided: { q: 'Calcule le courant d’un appareil de 1,15 kW sous 230 V.', steps: [{ q: 'Convertis 1,15 kW en watts.', answer: 1150, unit: 'W', hint: '× 1 000.' }, { q: 'Calcule I = P ÷ U.', answer: 5, unit: 'A', hint: '1 150 ÷ 230.' }], why: 'On convertit d’abord, puis on calcule : 5 A.' },
        ex: [
          { gen: 'conv-mA' }, { gen: 'conv-kW' }, { gen: 'conv-Wh' },
          { t: 'match', q: 'Associe la grandeur à son unité.', pairs: [['Tension', 'Volt (V)'], ['Intensité', 'Ampère (A)'], ['Résistance', 'Ohm (Ω)'], ['Fréquence', 'Hertz (Hz)']], why: 'À connaître par cœur.' }
        ],
        retenir: 'm = ÷ 1 000 ; k = × 1 000 ; M = × 1 000 000. Toujours convertir avant de calculer.',
        memo: ['30 mA = 0,03 A.', '1 kWh = 1 000 Wh.', '1 h = 3 600 s.'],
        cards: [['500 mA = ? A', '0,5 A'], ['2,2 kW = ? W', '2 200 W'], ['Unité de la fréquence ?', 'Le hertz (Hz).']],
        src: ['sitelec-form'], maitrise: ['Je convertis mA, kW, kWh sans erreur.']
      },
      {
        id: 'ohm', title: 'La loi d’Ohm', dur: 15, comp: ['C4'], know: ['grandeurs'], prereq: ['cap01/resistance'],
        obj: 'Appliquer U = R × I dans les trois sens et vérifier la cohérence d’un résultat.',
        intro: 'Avec une seule formule, tu peux prévoir le courant dans n’importe quel récepteur résistif. Manipule-la avant de la mémoriser.',
        scene: { type: 'ohmlab', U: 6, R: 12, tip: 'Bouge les curseurs : le point se déplace sur la droite U-I.' },
        steps: [
          '<b>U = R × I</b> : la tension aux bornes d’une résistance est égale à sa résistance multipliée par le courant.',
          'On en tire <b>I = U ÷ R</b> et <b>R = U ÷ I</b>. Le « triangle » U en haut, R et I en bas aide à s’en souvenir.',
          'Sur le graphe, la caractéristique d’une résistance est une <b>droite</b> passant par l’origine : c’est un récepteur linéaire.',
          'Exemple du référentiel : 12 V sur 6 Ω → I = 2 A, et P = U × I = 24 W (modèle résistif idéal).',
          'Vérifie toujours l’ordre de grandeur : sous 230 V, un radiateur de 23 Ω tire 10 A, pas 1 000 A.'
        ],
        exemple: 'Un radiateur de 2 300 W en 230 V : I = 10 A, donc R = 230 ÷ 10 = 23 Ω.',
        pro: 'En dépannage, mesurer la résistance d’un élément chauffant (hors tension) et la comparer à U² ÷ P permet de savoir s’il est sain.',
        erreurs: ['Inverser la division (R ÷ U au lieu de U ÷ R).', 'Oublier de convertir des mA en A.'],
        guided: { q: 'Un élément chauffant de 46 Ω est alimenté en 230 V.', steps: [{ q: 'Calcule l’intensité.', answer: 5, unit: 'A', hint: 'I = U ÷ R.' }, { q: 'Calcule la puissance.', answer: 1150, unit: 'W', hint: 'P = U × I.' }], why: 'I = 5 A et P = 1 150 W.' },
        ex: [
          { t: 'action', q: 'Reproduis l’exemple du référentiel : 12 V et 6 Ω.', check: s => Math.abs(s.U - 12) < 0.01 && Math.abs(s.R - 6) < 0.01, hint: 'U sur 12, R sur 6.', sol: [['set', 'U', 12], ['set', 'R', 6]], why: 'I = 2 A et P = 24 W.' },
          { gen: 'ohm-I' }, { gen: 'ohm-U' }, { gen: 'ohm-R' }
        ],
        retenir: 'U = R × I ; I = U ÷ R ; R = U ÷ I.',
        memo: ['Triangle : U en haut, R × I en bas.', 'Résistance = droite U-I passant par 0.'],
        cards: [['Loi d’Ohm ?', 'U = R × I.'], ['12 V sur 6 Ω : I = ?', '2 A.']],
        src: ['sitelec-dc', 'ref-cap', 'phet-dc'], maitrise: ['Je résous U, I ou R en moins de 30 secondes.', 'Je vérifie l’ordre de grandeur.']
      },
      {
        id: 'puissance', title: 'Puissance, énergie et coût', dur: 15, comp: ['C4', 'C9'], know: ['grandeurs', 'gestion'], prereq: ['cap02/ohm'],
        obj: 'Enchaîner P = U × I, E = P × t et le coût pour répondre à un client.',
        intro: 'Le client demande : « Combien me coûte mon chauffage d’appoint ? » Trois formules et tu réponds avec assurance.',
        scene: { reuse: 'elec-m1/energie' },
        steps: [
          'Puissance : <b>P = U × I</b> (récepteur résistif). Autres formes : P = R × I² et P = U² ÷ R.',
          'Énergie : <b>E = P × t</b>. En W et h on obtient des Wh ; ÷ 1 000 pour des kWh.',
          'Coût : <b>kWh × prix du kWh</b> (le prix dépend du contrat et de l’heure : à lire sur la facture).',
          'Méthode : 1) puissance en W ; 2) durée totale en h ; 3) énergie en kWh ; 4) coût.'
        ],
        exemple: 'Chauffage 1 500 W, 4 h par jour, 30 jours : 1,5 × 4 × 30 = 180 kWh ; à 0,25 € → 45 €.',
        pro: 'Ce calcul justifie une solution d’économie (programmation, thermostat, isolation) auprès du client : compétence C9.',
        erreurs: ['Oublier de multiplier par le nombre de jours.', 'Calculer en W au lieu de kWh pour le prix.'],
        ex: [
          { reuse: 'elec-m1/energie#0' },
          { gen: 'puissance-P' }, { gen: 'energie-cout' },
          { t: 'order', q: 'Ordre de calcul d’un coût de fonctionnement.', items: ['Relever la puissance en W', 'Calculer la durée totale en heures', 'Calculer l’énergie en kWh', 'Multiplier par le prix du kWh'], why: 'Puissance → durée → énergie → coût.' }
        ],
        retenir: 'P = U × I ; E = P × t ; coût = kWh × prix.',
        memo: ['P = R I² = U² / R.', 'kWh = W × h ÷ 1 000.'],
        cards: [['P = U² ÷ R pour 230 V et 23 Ω ?', '2 300 W.']],
        src: ['sitelec-dc', 'enedis'], maitrise: ['Je calcule un coût mensuel sans erreur.']
      },
      {
        id: 'serie', title: 'Les résistances en série', dur: 15, comp: ['C4'], know: ['grandeurs'], prereq: ['cap02/ohm'],
        obj: 'Calculer une résistance équivalente en série et la répartition des tensions.',
        intro: 'Les vieilles guirlandes : une ampoule grillée et tout s’éteint. Elles sont en série. Voyons ce que cela implique.',
        scene: { type: 'resnet', mode: 'serie', lockMode: true, U: 12, R1: 10, R2: 20, R3: 30, tip: 'Règle les résistances et observe tensions et courant.' },
        steps: [
          'En <b>série</b>, les récepteurs sont l’un après l’autre sur un <b>seul chemin</b>.',
          'Le <b>courant est le même</b> dans toutes les résistances.',
          'Les résistances s’additionnent : <b>Réq = R1 + R2 + R3</b>.',
          'La tension se partage : chaque résistance reçoit U = R × I, et la somme des tensions égale la tension de la source (loi des mailles).',
          'Si un élément s’ouvre, <b>tout</b> s’arrête, et la tension totale apparaît aux bornes de l’élément ouvert.'
        ],
        exemple: '10 + 20 + 30 = 60 Ω sous 12 V : I = 0,2 A ; tensions 2 V, 4 V, 6 V (total 12 V).',
        pro: 'Diagnostic : dans une chaîne série (contacts de sécurité, boucle d’arrêt d’urgence), on cherche l’élément ouvert là où l’on mesure toute la tension.',
        erreurs: ['Croire que le courant « diminue » après chaque résistance.', 'Additionner les courants en série.'],
        guided: { q: 'Trois résistances de 10, 20 et 30 Ω en série sous 12 V.', steps: [{ q: 'Résistance équivalente ?', answer: 60, unit: 'Ω', hint: 'On additionne.' }, { q: 'Courant ?', answer: 0.2, unit: 'A', hint: 'I = U ÷ Réq.' }, { q: 'Tension aux bornes de la 30 Ω ?', answer: 6, unit: 'V', hint: 'U = R × I.' }], why: 'Réq 60 Ω, I 0,2 A, U3 6 V.' },
        ex: [
          { t: 'action', q: 'Retire R2 et observe : que devient le courant ?', check: s => s.out[1] && s.It === 0, hint: 'Touche la résistance R2.', sol: [['tap', 'R2']], why: 'Le seul chemin est ouvert : plus de courant, et les 12 V apparaissent aux bornes de R2 ouverte.' },
          { gen: 'serie' }, { gen: 'maille' },
          { t: 'qcm', q: 'En série, le courant…', choices: ['est le même partout', 'se partage', 'est nul dans la dernière résistance'], answer: 0, why: 'Un seul chemin : un seul courant.' }
        ],
        retenir: 'Série : même courant ; Réq = somme ; tensions qui s’additionnent.',
        memo: ['Un seul chemin.', 'Un élément ouvert coupe tout.'],
        cards: [['Réq de 47 Ω et 33 Ω en série ?', '80 Ω.']],
        src: ['sitelec-dc', 'phet-dc'], maitrise: ['Je calcule Réq, I et chaque tension.']
      },
      {
        id: 'parallele', title: 'Les résistances en parallèle et la loi des nœuds', dur: 15, comp: ['C4'], know: ['grandeurs', 'installBT'], prereq: ['cap02/serie'],
        obj: 'Comprendre pourquoi les appareils d’une maison sont en parallèle et calculer les courants.',
        intro: 'Chez toi, éteindre la télé n’éteint pas le frigo. Tous les appareils sont branchés en parallèle.',
        scene: { type: 'resnet', mode: 'parallele', lockMode: true, U: 12, R1: 10, R2: 20, R3: 30, tip: 'Retire une résistance : les autres continuent.' },
        steps: [
          'En <b>parallèle</b>, chaque récepteur est relié directement aux deux bornes de la source : <b>même tension</b> pour tous.',
          'Chaque branche tire son propre courant I = U ÷ R.',
          '<b>Loi des nœuds</b> : le courant qui arrive à un nœud est égal à la somme des courants qui en partent : I = I1 + I2 + I3.',
          'La résistance équivalente est <b>plus petite que la plus petite</b> : 1/Réq = 1/R1 + 1/R2 + 1/R3 ; pour deux : (R1 × R2) ÷ (R1 + R2).',
          'Plus on branche d’appareils, plus le courant total augmente : c’est ce qui fait déclencher un disjoncteur en surcharge.'
        ],
        exemple: 'Radiateur 10 A + four 9 A + bouilloire 8 A sur le même circuit = 27 A dans le câble commun.',
        pro: 'La loi des nœuds explique le choix de la section du câble d’alimentation d’un tableau : il porte la somme des courants des circuits.',
        erreurs: ['Additionner les résistances en parallèle.', 'Croire qu’une branche ouverte coupe les autres.'],
        ex: [
          { t: 'action', q: 'Retire R1 : vérifie que R2 et R3 fonctionnent encore.', check: s => s.out[0] && s.I[1] > 0 && s.I[2] > 0, hint: 'Touche R1.', sol: [['tap', 'R1']], why: 'Chaque branche a son propre chemin.' },
          { gen: 'parallele' }, { gen: 'noeud' },
          { t: 'vf', q: 'En parallèle, la résistance équivalente est plus grande que chaque résistance.', answer: false, why: 'Elle est plus petite que la plus petite : on ajoute des chemins.' }
        ],
        retenir: 'Parallèle : même tension ; les courants s’additionnent (loi des nœuds) ; Réq < plus petite R.',
        memo: ['2 résistances : produit ÷ somme.', 'Deux résistances égales : R ÷ 2.'],
        cards: [['Loi des nœuds ?', 'Somme des courants entrants = somme des courants sortants.'], ['Réq de deux 20 Ω en parallèle ?', '10 Ω.']],
        src: ['sitelec-dc', 'phet-dc'], maitrise: ['Je calcule le courant total d’un circuit de prises chargé.']
      },
      {
        id: 'mixte', title: 'Circuits mixtes et loi des mailles', dur: 15, comp: ['C4'], know: ['grandeurs'], prereq: ['cap02/parallele'],
        obj: 'Réduire un circuit mixte pas à pas et appliquer la loi des mailles.',
        intro: 'Un circuit réel mélange série et parallèle : un câble (en série) alimente plusieurs appareils (en parallèle).',
        scene: { type: 'resnet', mode: 'mixte', lockMode: true, U: 12, R1: 10, R2: 20, R3: 20, tip: 'R1 en série avec R2 // R3.' },
        steps: [
          'Méthode : remplace d’abord chaque groupe parallèle par sa résistance équivalente, puis additionne ce qui est en série.',
          'Ici : R2 // R3 = 20 × 20 ÷ 40 = 10 Ω ; puis Réq = R1 + 10 = 20 Ω.',
          'Courant total : I = 12 ÷ 20 = 0,6 A. Tension sur R1 : 6 V ; sur le groupe : 6 V.',
          '<b>Loi des mailles</b> : en faisant le tour d’une boucle, la somme des tensions des récepteurs égale la tension de la source (6 + 6 = 12 V).'
        ],
        exemple: 'Un long câble (R1) qui alimente deux radiateurs (R2, R3) : la tension perdue dans le câble est la chute de tension.',
        pro: 'C’est exactement le modèle de la chute de tension : la résistance du câble est en série avec les récepteurs.',
        erreurs: ['Additionner R1 + R2 + R3 sans traiter le parallèle d’abord.'],
        guided: { q: 'R1 = 10 Ω en série avec (R2 = 20 Ω // R3 = 20 Ω), sous 12 V.', steps: [{ q: 'R2 // R3 ?', answer: 10, unit: 'Ω', hint: 'Deux résistances égales en parallèle : R ÷ 2.' }, { q: 'Réq totale ?', answer: 20, unit: 'Ω', hint: 'R1 + groupe.' }, { q: 'Courant total ?', answer: 0.6, unit: 'A', hint: 'I = U ÷ Réq.' }], why: 'On réduit le parallèle, puis la série.' },
        ex: [
          { t: 'action', q: 'Règle R1 pour que le courant total soit de 0,4 A (R2 = R3 = 20 Ω).', check: s => s.mode === 'mixte' && Math.abs(s.It - 0.4) < 0.01 && s.R[1] === 20 && s.R[2] === 20, hint: 'Réq = 12 ÷ 0,4 = 30 Ω, donc R1 = 30 – 10.', sol: [['set', 'R2v', 20], ['set', 'R3v', 20], ['set', 'R1v', 20]], why: 'R1 = 20 Ω : Réq = 30 Ω, I = 0,4 A.' },
          { gen: 'maille' },
          { t: 'calc', q: 'R1 = 5 Ω en série avec (R2 = 30 Ω // R3 = 60 Ω). Réq ?', answer: 25, unit: 'Ω', why: '30 × 60 ÷ 90 = 20 Ω ; 20 + 5 = 25 Ω.', method: 'Réduis le parallèle, puis ajoute la série.' }
        ],
        retenir: 'Mixte : réduire les parallèles, puis additionner les séries ; tour de maille = somme des tensions.',
        memo: ['Toujours de l’intérieur vers l’extérieur.'],
        cards: [['Loi des mailles ?', 'Dans une boucle, la somme des tensions des récepteurs = la tension de la source.']],
        src: ['sitelec-dc'], maitrise: ['Je réduis un circuit à 3 résistances.']
      },
      {
        id: 'resistivite', title: 'Résistivité : la résistance d’un câble', dur: 10, comp: ['C4', 'C3'], know: ['grandeurs', 'installBT'], prereq: ['cap02/ohm'],
        obj: 'Calculer la résistance d’un conducteur selon son métal, sa longueur et sa section.',
        intro: 'Pourquoi un câble de 2,5 mm² pour les prises et pas 1,5 mm² ? Parce que la section change la résistance, donc l’échauffement et la chute de tension.',
        scene: { type: 'chute', L: 25, S: 2.5, I: 16, tip: 'Change la longueur, la section et le métal : regarde R ligne.' },
        steps: [
          'La résistance d’un conducteur vaut <b>R = ρ × L ÷ S</b>.',
          'ρ (« rhô ») est la <b>résistivité</b> du métal. Valeurs de calcul en service : cuivre ≈ 0,0225 Ω·mm²/m, aluminium ≈ 0,036 Ω·mm²/m.',
          'L en mètres, S en mm². Pour un circuit, le courant fait l’<b>aller et le retour</b> : on compte 2 × L.',
          'Doubler la section divise la résistance par deux ; doubler la longueur la multiplie par deux.'
        ],
        exemple: '20 m de cuivre 1,5 mm² : R = 0,0225 × 20 ÷ 1,5 = 0,3 Ω (un seul conducteur).',
        pro: 'L’aluminium, moins conducteur, demande une section plus grosse pour le même courant (gros câbles de branchement).',
        erreurs: ['Oublier le retour (2 × L).', 'Mettre la section en m² au lieu de mm².'],
        ex: [
          { t: 'action', q: 'Divise la résistance de la ligne par plus de deux sans toucher la longueur.', check: s => s.S >= 6 && s.mat === 'cuivre', hint: 'Augmente fortement la section, en cuivre.', sol: [['set', 'S', 6]], why: '6 mm² au lieu de 2,5 : résistance divisée par 2,4.' },
          { gen: 'resistivite' },
          { t: 'qcm', q: 'À longueur et section égales, quel métal a la plus grande résistance ?', choices: ['Cuivre', 'Aluminium'], answer: 1, why: 'L’aluminium est plus résistif (≈ 0,036 contre 0,0225).' }
        ],
        retenir: 'R = ρ × L ÷ S ; compter l’aller et le retour.',
        memo: ['ρ cuivre ≈ 0,0225 ; ρ alu ≈ 0,036 Ω·mm²/m (valeurs de calcul).'],
        cards: [['Formule de la résistance d’un câble ?', 'R = ρ × L ÷ S.']],
        src: ['sitelec-form', 'se-guide'], maitrise: ['Je calcule la résistance d’une ligne aller-retour.']
      },
      {
        id: 'chute', title: 'La chute de tension', dur: 15, comp: ['C4', 'C5'], know: ['grandeurs', 'normes'], prereq: ['cap02/resistivite'],
        obj: 'Calculer une chute de tension et la comparer aux limites de la norme.',
        intro: 'Au fond du jardin, la pompe démarre mal et la lampe faiblit. Ce n’est pas la pompe : c’est le câble trop long et trop fin.',
        scene: { type: 'chute', L: 60, S: 1.5, I: 16, use: 'autre', tip: 'Trouve une section qui rend l’installation conforme.' },
        steps: [
          'Le câble a une résistance : une partie de la tension « se perd » dans le câble. C’est la <b>chute de tension</b> ΔU = R<sub>ligne</sub> × I.',
          'En monophasé : <b>ΔU = 2 × ρ × L × I ÷ S</b> (aller + retour).',
          'On l’exprime en % de la tension nominale : ΔU % = ΔU ÷ 230 × 100.',
          'NF C 15-100, installation alimentée par le réseau public basse tension : <b>3 %</b> maximum pour l’éclairage, <b>5 %</b> pour les autres usages, depuis l’origine de l’installation.',
          'Solutions : augmenter la section, raccourcir le parcours, ou répartir les charges.'
        ],
        exemple: 'Pompe 16 A à 60 m en 1,5 mm² : ΔU = 2 × 0,0225 × 60 × 16 ÷ 1,5 ≈ 28,8 V, soit 12,5 % : non conforme. En 6 mm² : ≈ 3,1 % → conforme.',
        pro: 'Le calcul de chute de tension fait partie du dimensionnement d’un circuit long (dépendance, garage, portail, borne de recharge).',
        erreurs: ['Oublier le facteur 2 en monophasé.', 'Comparer en volts au lieu de pourcentage.'],
        guided: { q: 'Circuit 230 V, cuivre 2,5 mm², 30 m, 20 A.', steps: [{ q: 'Résistance de la ligne aller-retour ? (ρ = 0,0225)', answer: 0.54, unit: 'Ω', tol: 0.01, hint: '2 × 0,0225 × 30 ÷ 2,5.' }, { q: 'Chute de tension en volts ?', answer: 10.8, unit: 'V', tol: 0.1, hint: 'ΔU = R × I.' }, { q: 'En pourcentage de 230 V ?', answer: 4.7, unit: '%', tol: 0.1, hint: '10,8 ÷ 230 × 100.' }], why: '4,7 % : conforme pour une prise (≤ 5 %), pas pour de l’éclairage (> 3 %).' },
        ex: [
          { t: 'action', q: 'Rends ce circuit de 60 m (16 A, autres usages) conforme.', check: s => s.L === 60 && s.I === 16 && s.use === 'autre' && s.ok, hint: 'Augmente la section jusqu’à passer sous 5 %.', sol: [['set', 'S', 6]], why: 'En 6 mm², ΔU ≈ 3,1 % : conforme.' },
          { gen: 'chute' },
          { t: 'qcm', q: 'Limite de chute de tension pour un circuit d’éclairage (réseau public BT) ?', choices: ['1 %', '3 %', '5 %', '10 %'], answer: 1, why: '3 % pour l’éclairage, 5 % pour les autres usages.' }
        ],
        retenir: 'ΔU = 2 ρ L I ÷ S ; limites : 3 % éclairage, 5 % autres usages.',
        memo: ['Chute trop forte → augmenter la section.', 'Pourcentage = ΔU ÷ 230 × 100.'],
        cards: [['Limites de chute de tension (réseau public BT) ?', '3 % éclairage, 5 % autres usages.']],
        src: ['se-guide', 'promotelec-pro'], maitrise: ['Je calcule ΔU % et choisis une section conforme.']
      },
      {
        id: 'graphiques', title: 'Lire un graphique', dur: 10, comp: ['C4', 'C7'], know: ['grandeurs', 'mesure'], prereq: ['cap02/ohm'],
        obj: 'Lire une valeur sur une courbe et en tirer une conclusion technique.',
        intro: 'Courbe de consommation Linky, caractéristique d’un composant, courbe de déclenchement : l’électricien lit des graphiques tous les jours.',
        scene: { type: 'courbe', curve: 'conso', x: 3, tip: 'Déplace le curseur pour trouver l’heure de pointe.' },
        steps: [
          'Repère d’abord les <b>axes</b> : quelle grandeur, quelle unité, quelle graduation.',
          'Pour lire une valeur : pars de l’axe horizontal, monte jusqu’à la courbe, puis va à l’horizontale lire l’axe vertical.',
          'Une droite qui passe par 0 = proportionnalité (comme U et I pour une résistance). Une courbe = relation non linéaire (comme une lampe à filament).',
          'Cherche les points remarquables : maximum, minimum, seuils.'
        ],
        exemple: 'Sur la courbe de consommation, le pic du soir (vers 19-20 h) montre quand le logement appelle le plus de puissance.',
        pro: 'Expliquer à un client sa courbe de charge permet de proposer un décalage des usages (heures creuses) ou une puissance d’abonnement adaptée.',
        erreurs: ['Lire la mauvaise graduation.', 'Conclure à une proportionnalité sur une courbe qui ne passe pas par 0.'],
        ex: [
          { t: 'action', q: 'Place le curseur sur l’heure de plus forte consommation du soir.', check: s => s.x >= 19 && s.x <= 20.5, hint: 'Entre 19 h et 20 h 30.', sol: [['set', 'x', 19.5]], why: 'Le pic du soir dépasse 4 kW.' },
          { t: 'qcm', q: 'Une caractéristique U-I en ligne droite passant par 0 indique…', choices: ['un récepteur linéaire (résistance)', 'un court-circuit', 'une lampe à filament'], answer: 0, why: 'Proportionnalité = résistance constante.' },
          { t: 'calc', q: 'Sur la caractéristique d’une résistance, on lit 0,6 A pour 12 V. Quelle est sa résistance ?', answer: 20, unit: 'Ω', why: 'R = 12 ÷ 0,6 = 20 Ω.' }
        ],
        retenir: 'Axes → graduation → lecture ; droite par 0 = proportionnalité.',
        memo: ['Toujours noter l’unité lue.'],
        cards: [['Comment lire une valeur sur une courbe ?', 'Axe horizontal → courbe → axe vertical.']],
        src: ['sitelec-form', 'enedis'], maitrise: ['Je lis une valeur et j’en tire une conclusion.']
      },
      {
        id: 'problemes', title: 'Résoudre un problème technique', dur: 30, comp: ['C1', 'C4'], know: ['grandeurs', 'normes'], prereq: ['cap02/chute', 'cap02/parallele'],
        obj: 'Suivre une méthode fiable pour résoudre un problème à plusieurs étapes.',
        intro: 'Un client veut brancher un radiateur de 2 000 W et un four de 2 500 W sur la même prise. Est-ce possible ? La méthode compte plus que la formule.',
        steps: [
          '<b>1. Lire</b> l’énoncé et noter les données avec leurs unités.',
          '<b>2. Identifier</b> ce qu’on cherche et la formule qui le relie aux données.',
          '<b>3. Convertir</b> dans les unités de base.',
          '<b>4. Calculer</b>, en écrivant la formule puis les valeurs.',
          '<b>5. Vérifier</b> l’ordre de grandeur et <b>conclure</b> par une phrase technique (conforme / non conforme / solution).'
        ],
        exemple: '2 000 + 2 500 = 4 500 W ; I = 4 500 ÷ 230 ≈ 19,6 A. Un circuit de prises en 2,5 mm² protégé à 20 A serait à la limite : le four doit avoir son circuit spécialisé.',
        pro: 'À l’épreuve, la démarche écrite et la conclusion comptent autant que le résultat chiffré.',
        erreurs: ['Ne pas conclure.', 'Calculer sans unités.'],
        guided: { q: 'Radiateur 2 000 W + four 2 500 W sur la même prise 16 A.', steps: [{ q: 'Puissance totale ?', answer: 4500, unit: 'W', hint: 'Les appareils sont en parallèle : les puissances s’additionnent.' }, { q: 'Courant total sous 230 V ? (1 décimale)', answer: 19.6, unit: 'A', tol: 0.1, hint: 'I = P ÷ U.' }, { t: 'qcm', q: 'Conclusion ?', choices: ['Possible sur la prise 16 A', 'Impossible : surcharge, le four doit avoir son circuit spécialisé'], answer: 1, hint: 'Compare à 16 A.' }], why: 'Près de 20 A : la protection 16 A déclencherait, et le four exige son circuit dédié.' },
        ex: [
          { t: 'order', q: 'Remets la méthode dans l’ordre.', items: ['Lire et noter les données', 'Identifier la grandeur cherchée et la formule', 'Convertir les unités', 'Calculer', 'Vérifier et conclure'], why: 'Une méthode, toujours la même.' },
          { gen: 'tri-I' }, { gen: 'chute' },
          { t: 'libre', q: 'Rédige la conclusion : un circuit présente 6,2 % de chute de tension pour des prises.', keys: [['non conforme', 'pas conforme', 'depasse', 'superieur'], ['section', 'longueur', 'cable']], model: 'Non conforme : 6,2 % dépasse la limite de 5 %. Il faut augmenter la section ou réduire la longueur du câble.', why: 'Une conclusion = verdict + justification + solution.' }
        ],
        retenir: 'Données → formule → conversion → calcul → vérification → conclusion.',
        memo: ['Toujours finir par une phrase de conclusion.'],
        cards: [['Les 5 étapes d’un problème ?', 'Données, formule, conversion, calcul, vérification/conclusion.']],
        src: ['ref-annexes'], maitrise: ['Je rédige une conclusion technique justifiée.']
      }
    ]
  });
})();
