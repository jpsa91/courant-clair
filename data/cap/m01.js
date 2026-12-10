/* CAP — Module 1 : Fondamentaux de l'électricité */
(function () {
  const M = 'cap01';
  CC.CAP.addModule({
    id: M, num: '01', title: 'Fondamentaux de l’électricité', ep: 'Bases de EP1, EP2, EP3',
    desc: 'Atomes et électrons, conducteurs et isolants, courant, tension, potentiel, intensité, résistance, énergie, puissance, rendement, effet Joule.',
    lessons: [
      {
        id: 'atomes', title: 'Atomes, électrons et charges', dur: 15, comp: ['C4'], know: ['grandeurs'],
        obj: 'Expliquer d’où vient le courant électrique à partir des électrons.',
        intro: 'Quand tu frottes un ballon sur un pull, il attire tes cheveux. Ce petit phénomène vient des mêmes particules qui font tourner tous les moteurs : les <b>électrons</b>.',
        scene: { type: 'atom', mat: 'cuivre', V: 0, tip: 'Observe les électrons du cuivre, puis applique une tension.' },
        steps: [
          'Toute matière est faite d’<b>atomes</b>. Au centre, le noyau porte des charges <b>positives</b> ; autour, les <b>électrons</b> portent des charges <b>négatives</b>.',
          'Deux charges de même signe se repoussent ; deux charges de signe contraire s’attirent.',
          'Dans un métal comme le cuivre, certains électrons ne sont attachés à aucun atome : ce sont les <b>électrons libres</b>. Ils bougent au hasard en permanence.',
          'Quand on applique une tension, ces électrons libres sont tous poussés dans le même sens : ce déplacement d’ensemble, c’est le <b>courant électrique</b>.',
          'La charge électrique se mesure en <b>coulombs (C)</b>. Un courant de 1 ampère, c’est 1 coulomb qui passe chaque seconde.'
        ],
        exemple: 'Dans le câble de ta lampe de chevet, les électrons étaient déjà là avant que tu appuies sur l’interrupteur : l’interrupteur ne les « envoie » pas, il permet à la tension de les pousser tous ensemble.',
        pro: 'Comprendre que le courant est un déplacement de charges aide à raisonner en dépannage : pas de chemin fermé, pas de déplacement, donc pas de courant.',
        erreurs: ['Croire que les électrons viennent de la centrale : ils sont déjà dans les fils, c’est l’énergie qui voyage.', 'Croire que le courant « s’use » dans la lampe : il ressort intégralement, c’est l’énergie qui est transformée.'],
        guided: { q: 'Raisonnons pas à pas sur un courant de 2 A.', steps: [
          { t: 'qcm', q: 'Un courant de 1 A correspond à combien de coulombs par seconde ?', choices: ['1 C/s', '10 C/s', '1 000 C/s'], answer: 0, why: '1 A = 1 C/s par définition.', hint: 'Relis la dernière étape de l’explication.' },
          { q: 'Alors, avec 2 A, combien de coulombs passent en 10 secondes ?', answer: 20, unit: 'C', why: 'Q = I × t = 2 × 10 = 20 C.', hint: 'Charge = intensité × temps.' }
        ], why: 'La charge transportée vaut Q = I × t.' },
        ex: [
          { t: 'action', q: 'Fais apparaître un courant dans le matériau.', check: s => s.current, hint: 'Il faut un conducteur ET une tension.', sol: [['set', 'mat', 'cuivre'], ['set', 'V', 6]], why: 'Cuivre + tension : les électrons libres avancent ensemble.' },
          { t: 'qcm', q: 'Quelle est la charge de l’électron ?', choices: ['Positive', 'Négative', 'Nulle'], answer: 1, why: 'L’électron est négatif ; le noyau est positif.' },
          { t: 'vf', q: 'Deux charges négatives s’attirent.', answer: false, why: 'Deux charges de même signe se repoussent.' },
          { t: 'calc', q: 'Un courant de 0,5 A circule pendant 60 s. Quelle charge a traversé le fil ?', answer: 30, unit: 'C', why: 'Q = I × t = 0,5 × 60 = 30 C.', method: 'Multiplie l’intensité (A) par la durée (s).', rule: 'Q = I × t.' }
        ],
        retenir: 'Le courant électrique = des électrons libres poussés tous dans le même sens.',
        memo: ['Noyau +, électrons –.', 'Même signe : répulsion ; signes contraires : attraction.', '1 A = 1 coulomb par seconde.'],
        cards: [['Qu’est-ce qu’un électron libre ?', 'Un électron non attaché à un atome, capable de se déplacer dans un métal.'], ['Unité de la charge électrique ?', 'Le coulomb (C).']],
        src: ['sitelec-dc', 'ref-cap'], maitrise: ['Je sais expliquer avec mes mots ce qu’est le courant.', 'Je sais calculer Q = I × t.']
      },
      {
        id: 'conducteurs', title: 'Conducteurs et isolants', dur: 10, comp: ['C3', 'C4'], know: ['installBT', 'grandeurs'], prereq: ['cap01/atomes'],
        obj: 'Distinguer un conducteur d’un isolant et choisir le bon matériau pour chaque rôle.',
        intro: 'Un câble électrique, c’est du cuivre enfermé dans du plastique. Pourquoi deux matériaux si différents, collés l’un à l’autre ?',
        scene: { type: 'atom', mat: 'cuivre', V: 6, tip: 'Compare le cuivre et le plastique sous la même tension.' },
        steps: [
          'Un <b>conducteur</b> possède beaucoup d’électrons libres : cuivre, aluminium, or, eau salée, corps humain.',
          'Un <b>isolant</b> n’en a presque pas : PVC, caoutchouc, verre, céramique, air sec.',
          'Dans un câble, l’âme en cuivre transporte le courant, la gaine isolante empêche le contact et les courts-circuits.',
          'Aucun isolant n’est parfait : une tension trop forte, l’humidité ou l’usure le « percent ». C’est pour cela qu’on mesure l’<b>isolement</b>.'
        ],
        exemple: 'Un tournevis d’électricien a un manche isolé 1 000 V : le métal conduit, le manche te protège.',
        pro: 'En maintenance, une gaine abîmée ou une boîte humide transforme un isolant en conducteur : c’est l’origine de nombreux défauts d’isolement.',
        erreurs: ['Penser que l’eau pure est un isolant fiable : l’eau du robinet contient des sels et conduit.', 'Croire que le corps humain isole : il conduit, surtout la peau humide.'],
        ex: [
          { t: 'action', q: 'Montre un matériau dans lequel une tension ne crée AUCUN courant.', check: s => s.mat === 'plastique' && s.V > 0, hint: 'Choisis le plastique et garde une tension.', sol: [['set', 'mat', 'plastique'], ['set', 'V', 6]], why: 'Dans un isolant, les électrons restent liés à leurs atomes.' },
          { t: 'multi', q: 'Coche tous les conducteurs.', choices: ['Cuivre', 'PVC', 'Aluminium', 'Corps humain', 'Verre', 'Eau du robinet'], answers: [0, 2, 3, 5], why: 'Cuivre, aluminium, corps humain et eau du robinet conduisent.' },
          { t: 'match', q: 'Associe chaque partie du câble à son rôle.', pairs: [['Âme en cuivre', 'Transporter le courant'], ['Isolant PVC', 'Empêcher le contact'], ['Gaine extérieure', 'Protéger mécaniquement']], why: 'Chaque couche a son rôle.' }
        ],
        retenir: 'Conducteur = électrons libres ; isolant = électrons liés. Un câble associe les deux.',
        memo: ['Conducteurs : cuivre, alu, corps humain, eau.', 'Isolants : PVC, caoutchouc, verre, air sec.', 'Un isolant abîmé ou humide peut conduire.'],
        cards: [['Pourquoi le cuivre conduit-il ?', 'Il possède beaucoup d’électrons libres.'], ['Citer 3 isolants', 'PVC, caoutchouc, verre (ou céramique, air sec).']],
        src: ['sitelec-dc'], maitrise: ['Je classe 6 matériaux sans erreur.', 'J’explique le rôle de chaque couche d’un câble.']
      },
      {
        id: 'circuit', title: 'Générateurs, récepteurs, circuit ouvert et fermé', dur: 10, comp: ['C4', 'C5'], know: ['grandeurs'], prereq: ['cap01/atomes'],
        reuse: 'elec-m1/ferme',
        obj: 'Reconnaître générateur et récepteur, et expliquer pourquoi le courant exige une boucle fermée.',
        intro: 'Ta lampe de poche ne s’allume pas : pile vide, ampoule grillée, ou contact coupé ? Tout repose sur une idée simple : la boucle.',
        scene: { reuse: 'elec-m1/ferme' },
        steps: [
          'Le <b>générateur</b> fournit l’énergie électrique : pile, batterie, alternateur, réseau.',
          'Le <b>récepteur</b> la transforme : lampe (lumière), radiateur (chaleur), moteur (mouvement).',
          'Le courant ne circule que dans une <b>boucle fermée</b> : générateur → fils → récepteur → retour au générateur.',
          'Un interrupteur ouvert, un fil coupé ou une lampe grillée suffisent à ouvrir la boucle : plus aucun courant, partout dans la boucle.'
        ],
        exemple: 'Guirlande ancienne : une seule ampoule grillée et toute la guirlande s’éteint, car toutes les ampoules sont sur la même boucle.',
        pro: 'Diagnostic : « plus rien ne marche sur ce circuit » = cherche l’endroit où la boucle est ouverte (protection déclenchée, borne desserrée, conducteur coupé).',
        erreurs: ['Croire qu’un seul fil suffit pour alimenter un appareil : il faut un aller et un retour.', 'Confondre générateur et récepteur pour une batterie : elle est récepteur quand on la recharge.'],
        ex: [
          { reuse: 'elec-m1/ferme#0' },
          { t: 'match', q: 'Générateur ou récepteur ?', pairs: [['Pile', 'Générateur'], ['Alternateur', 'Générateur'], ['Moteur', 'Récepteur'], ['Radiateur', 'Récepteur']], why: 'Le générateur fournit l’énergie, le récepteur la transforme.' },
          { t: 'qcm', q: 'Une ampoule grillée dans une boucle unique. Les autres récepteurs de cette boucle…', choices: ['fonctionnent normalement', 'sont tous à l’arrêt', 'brillent plus fort'], answer: 1, why: 'La boucle est ouverte : plus aucun courant.' }
        ],
        retenir: 'Pas de boucle fermée, pas de courant. Générateur = fournit ; récepteur = transforme.',
        memo: ['Générateur : pile, batterie, alternateur, réseau.', 'Récepteur : lampe, moteur, radiateur.', 'Une coupure n’importe où ouvre toute la boucle.'],
        cards: [['Rôle d’un récepteur ?', 'Transformer l’énergie électrique en une autre forme (lumière, chaleur, mouvement).']],
        src: ['sitelec-dc'], maitrise: ['Je sais dire si un circuit est ouvert ou fermé.', 'Je classe générateurs et récepteurs.']
      },
      {
        id: 'sens', title: 'Sens conventionnel du courant et déplacement des électrons', dur: 10, comp: ['C4'], know: ['grandeurs'], prereq: ['cap01/circuit'],
        obj: 'Ne plus confondre le sens des électrons et le sens conventionnel utilisé sur les schémas.',
        intro: 'Sur tous les schémas, la flèche du courant part du + de la pile. Pourtant les électrons vont dans l’autre sens. Les deux sont vrais : voyons pourquoi.',
        scene: { type: 'sens', tip: 'Ferme l’interrupteur, puis compare les deux sens.' },
        steps: [
          'Les électrons, négatifs, sont attirés par la borne <b>+</b> : à l’extérieur du générateur, ils vont du <b>–</b> vers le <b>+</b>.',
          'Avant de connaître les électrons, les savants ont choisi un sens arbitraire : du <b>+</b> vers le <b>–</b>. C’est le <b>sens conventionnel</b>.',
          'Tous les schémas, formules et appareils de mesure utilisent le sens conventionnel. On le garde donc pour calculer.',
          'En alternatif, le sens s’inverse 100 fois par seconde (50 Hz) : la question du sens se pose surtout en continu.'
        ],
        exemple: 'Sur une batterie de voiture, l’ampèremètre affiche un courant positif sortant de la borne + : c’est le sens conventionnel.',
        pro: 'Pour brancher un ampèremètre ou une diode, on respecte toujours le sens conventionnel indiqué par le constructeur.',
        erreurs: ['Penser que le sens conventionnel est « faux » : c’est une convention, cohérente dans tous les calculs.'],
        ex: [
          { t: 'action', q: 'Ferme le circuit et affiche seulement le sens conventionnel.', check: s => s.closed && s.show === 'conv', hint: 'Touche l’interrupteur, puis « Sens conventionnel ».', sol: [['tap', 'S'], ['set', 'show', 'conv']], why: 'Flèches du + vers le – à l’extérieur du générateur.' },
          { t: 'qcm', q: 'À l’extérieur d’une pile, les électrons se déplacent…', choices: ['du + vers le –', 'du – vers le +', 'dans les deux sens à la fois'], answer: 1, why: 'Négatifs, ils sont attirés par la borne +.' },
          { t: 'vf', q: 'Les formules et les schémas utilisent le sens conventionnel.', answer: true, why: 'Oui, du + vers le – à l’extérieur du générateur.' }
        ],
        retenir: 'Électrons : du – vers le +. Sens conventionnel (schémas) : du + vers le –.',
        memo: ['Convention historique, toujours utilisée.', 'En alternatif, le sens change 100 fois par seconde.'],
        cards: [['Sens conventionnel du courant ?', 'Du + vers le – à l’extérieur du générateur.']],
        src: ['sitelec-dc'], maitrise: ['J’indique les deux sens sur un schéma simple.']
      },
      {
        id: 'tension', title: 'Tension et potentiel électrique', dur: 15, comp: ['C4'], know: ['grandeurs', 'mesure'], prereq: ['cap01/circuit'],
        obj: 'Comprendre la tension comme une différence de potentiel et savoir où la mesurer.',
        intro: 'Un oiseau se pose sur une ligne à haute tension sans être électrocuté. Pourquoi ? Parce qu’il n’y a aucune différence de potentiel entre ses deux pattes.',
        scene: { type: 'circuit', iref: 0.3, probe: true, tip: 'Touche les points jaunes : le potentiel de chaque point s’affiche.',
          nodes: { A: [60, 60], B: [60, 180], C: [180, 60], D: [300, 60], E: [300, 180], F: [180, 180] },
          parts: [
            { id: 'pile', t: 'battery', p: 'A', m: 'B', V: 12, label: 'Pile 12 V' },
            { id: 'w1', t: 'wire', a: 'A', b: 'C' },
            { id: 'L1', t: 'lamp', a: 'C', b: 'D', Vn: 6, P: 3, label: 'Lampe 1' },
            { id: 'w2', t: 'wire', a: 'D', b: 'E' },
            { id: 'L2', t: 'lamp', a: 'E', b: 'F', Vn: 6, P: 3, label: 'Lampe 2' },
            { id: 'w3', t: 'wire', a: 'F', b: 'B' }
          ] },
        steps: [
          'Chaque point d’un circuit a un <b>potentiel</b>, comme chaque étage d’un immeuble a une altitude.',
          'La <b>tension</b> entre deux points est la <b>différence</b> de leurs potentiels : U<sub>AB</sub> = V<sub>A</sub> – V<sub>B</sub>. Elle se mesure en <b>volts</b>.',
          'Un fil (sans résistance) a le même potentiel sur toute sa longueur : pas de tension entre ses deux bouts.',
          'La tension « chute » à la traversée de chaque récepteur : ici 6 V dans chaque lampe, 12 V au total.',
          'Le voltmètre se branche <b>en parallèle</b>, sur les deux points dont on veut la différence.'
        ],
        exemple: 'L’oiseau sur la ligne : ses deux pattes sont au même potentiel. Un humain qui touche la ligne ET le sol relie deux potentiels très différents.',
        pro: 'Au tableau, on mesure la tension entre phase et neutre (230 V), entre phase et terre (≈ 230 V) et entre neutre et terre (≈ 0 V). Une valeur anormale révèle un défaut.',
        erreurs: ['Dire « le courant de 230 V » : 230 V est une tension, le courant se mesure en ampères.', 'Croire qu’on peut mesurer une tension avec une seule pointe.'],
        ex: [
          { t: 'action', q: 'Touche le point situé entre les deux lampes et lis son potentiel.', check: s => s.probe === 'D' || s.probe === 'E', hint: 'C’est le point à droite, en haut ou en bas du fil qui relie les lampes.', sol: [['tap', 'node:D']], why: 'Entre les deux lampes, le potentiel vaut 6 V : la moitié de la tension a déjà « chuté » dans la lampe 1.' },
          { t: 'calc', q: 'V<sub>A</sub> = 12 V et V<sub>C</sub> = 12 V (même fil). Quelle tension entre A et C ?'.replace(/<[^>]+>/g, ''), answer: 0, tol: 0, unit: 'V', why: 'Même potentiel : U = 12 – 12 = 0 V.' },
          { t: 'qcm', q: 'Comment se branche un voltmètre ?', choices: ['En série dans le circuit', 'En parallèle sur les deux points', 'Sur un seul point'], answer: 1, why: 'Il mesure une différence entre deux points : en parallèle.' },
          { t: 'calc', q: 'Potentiel du point M : 230 V ; du point N : 0 V. Tension U_MN ?', answer: 230, unit: 'V', why: 'U = V_M – V_N = 230 V.' }
        ],
        retenir: 'Tension = différence de potentiel entre deux points (en volts) ; voltmètre en parallèle.',
        memo: ['U_AB = V_A – V_B.', 'Fil sans résistance : même potentiel partout.', 'Voltmètre en parallèle.'],
        cards: [['Qu’est-ce que la tension ?', 'La différence de potentiel entre deux points, en volts.'], ['Branchement du voltmètre ?', 'En parallèle.']],
        src: ['sitelec-dc'], maitrise: ['J’explique pourquoi l’oiseau ne risque rien.', 'Je calcule une tension à partir de deux potentiels.']
      },
      {
        id: 'intensite', title: 'L’intensité et l’ampèremètre', dur: 10, comp: ['C4'], know: ['grandeurs', 'mesure'], prereq: ['cap01/tension'],
        reuse: 'elec-m1/intensite',
        obj: 'Définir l’intensité et savoir comment on la mesure.',
        intro: 'La tension, c’est la pression ; l’intensité, c’est le débit. Un tuyau sous pression mais fermé ne débite rien.',
        scene: { reuse: 'elec-m1/intensite' },
        steps: [
          'L’<b>intensité</b> est la quantité d’électricité qui passe chaque seconde dans un fil. Elle se mesure en <b>ampères (A)</b>.',
          'L’ampèremètre se branche <b>en série</b> : le courant doit le traverser.',
          'Dans une boucle unique, l’intensité est la même partout.',
          'Pour un récepteur résistif : I = P ÷ U. Un radiateur de 2 300 W en 230 V absorbe 10 A.'
        ],
        exemple: 'Une bouilloire de 2 000 W absorbe environ 8,7 A ; un chargeur de téléphone, moins de 0,1 A.',
        pro: 'Sur chantier, on mesure l’intensité sans ouvrir le circuit avec une <b>pince ampèremétrique</b> placée autour d’un seul conducteur.',
        erreurs: ['Brancher un ampèremètre en parallèle : c’est un court-circuit à travers l’appareil.', 'Placer la pince autour du câble entier (phase + neutre) : elle affiche ≈ 0 A.'],
        ex: [
          { reuse: 'elec-m1/intensite#0' },
          { gen: 'puissance-I' },
          { t: 'qcm', q: 'Où place-t-on la pince ampèremétrique ?', choices: ['Autour du câble complet', 'Autour d’un seul conducteur', 'Sur la prise'], answer: 1, why: 'Autour du câble entier, aller et retour s’annulent : la pince lit ≈ 0.' }
        ],
        retenir: 'Intensité (A) = débit d’électricité ; ampèremètre en série, pince autour d’un seul conducteur.',
        memo: ['I = P ÷ U (résistif).', 'Même intensité partout dans une boucle.'],
        cards: [['Unité de l’intensité ?', 'L’ampère (A).'], ['Pince ampèremétrique : où ?', 'Autour d’un seul conducteur.']],
        src: ['sitelec-dc'], maitrise: ['Je calcule I à partir de P et U.', 'Je sais brancher un ampèremètre.']
      },
      {
        id: 'resistance', title: 'La résistance électrique', dur: 10, comp: ['C4'], know: ['grandeurs'], prereq: ['cap01/intensite'],
        obj: 'Comprendre ce que représente une résistance et de quoi elle dépend.',
        intro: 'Plus un tuyau est fin et long, plus l’eau a du mal à passer. Pour les électrons, c’est pareil : c’est la résistance.',
        scene: { type: 'ohmlab', U: 12, R: 12, tip: 'Garde 12 V et fais varier R : observe l’intensité.' },
        steps: [
          'La <b>résistance</b> mesure la difficulté du courant à traverser un matériau. Unité : l’<b>ohm (Ω)</b>.',
          'À tension égale, plus la résistance est grande, plus l’intensité est faible.',
          'Elle dépend du matériau, de la longueur (plus long = plus résistant) et de la section (plus gros = moins résistant).',
          'On la mesure à l’<b>ohmmètre</b>, toujours <b>hors tension</b> et composant isolé du reste du circuit.'
        ],
        exemple: 'Le fil fin et long d’un grille-pain a une forte résistance : il chauffe au rouge. Le câble d’alimentation, gros et court, reste froid.',
        pro: 'Une résistance anormale signale un défaut : bobinage coupé (∞), résistance de chauffe en court-circuit (≈ 0), contact oxydé (trop élevée).',
        erreurs: ['Mesurer une résistance sous tension : mesure fausse et appareil en danger.'],
        ex: [
          { t: 'action', q: 'Sous 12 V, règle R pour obtenir 0,5 A.', check: s => Math.abs(s.U - 12) < 0.01 && Math.abs(s.I - 0.5) < 0.02, hint: 'R = U ÷ I = 12 ÷ 0,5.', sol: [['set', 'U', 12], ['set', 'R', 24]], why: 'R = 12 ÷ 0,5 = 24 Ω.' },
          { t: 'qcm', q: 'Un câble deux fois plus long a une résistance…', choices: ['deux fois plus faible', 'identique', 'deux fois plus grande'], answer: 2, why: 'La résistance est proportionnelle à la longueur.' },
          { t: 'qcm', q: 'Dans quelles conditions mesure-t-on une résistance ?', choices: ['Sous tension', 'Hors tension, composant isolé', 'Avec la pince ampèremétrique'], answer: 1, why: 'L’ohmmètre injecte son propre petit courant : le circuit doit être hors tension.' }
        ],
        retenir: 'Résistance (Ω) : difficulté au passage du courant ; plus long → plus résistant ; plus gros → moins résistant.',
        memo: ['Mesure à l’ohmmètre, hors tension.', 'R ∞ = coupure ; R ≈ 0 = court-circuit.'],
        cards: [['Unité de la résistance ?', 'L’ohm (Ω).'], ['Que signifie R = ∞ à l’ohmmètre ?', 'Circuit coupé (pas de continuité).']],
        src: ['sitelec-dc'], maitrise: ['Je prévois l’effet de la longueur et de la section.']
      },
      {
        id: 'energie', title: 'Énergie et puissance', dur: 15, comp: ['C4', 'C9'], know: ['grandeurs', 'gestion'], prereq: ['cap01/intensite'],
        reuse: 'elec-m1/energie',
        obj: 'Distinguer puissance (W) et énergie (kWh) et calculer une consommation.',
        intro: 'Un sèche-cheveux de 2 000 W allumé 5 minutes consomme moins qu’une box internet de 15 W allumée tout le mois. La puissance ne suffit pas : il faut le temps.',
        scene: { reuse: 'elec-m1/energie' },
        steps: [
          'La <b>puissance</b> (en watts, W) dit à quelle vitesse un appareil consomme : c’est sa « force ».',
          'L’<b>énergie</b> (en wattheures, Wh, ou kilowattheures, kWh) est ce qui est réellement consommé : E = P × t.',
          '1 kWh = 1 000 W pendant 1 heure. C’est l’unité de ta facture.',
          'Pour un récepteur résistif, P = U × I. Pour un moteur, on verra plus tard le cos φ.'
        ],
        exemple: 'Box 15 W × 720 h (un mois) = 10,8 kWh. Sèche-cheveux 2 000 W × 1/12 h = 0,17 kWh.',
        pro: 'Expliquer au client la différence entre puissance souscrite (kVA, ce qui peut fonctionner en même temps) et énergie consommée (kWh, ce qu’il paie) fait partie de la compétence C9.',
        erreurs: ['Dire « kW/h » : l’unité est le kWh (kilowatt × heure).', 'Confondre puissance de l’abonnement (kVA) et consommation (kWh).'],
        ex: [
          { reuse: 'elec-m1/energie#0' },
          { gen: 'energie-kWh' },
          { gen: 'energie-cout' },
          { t: 'vf', q: 'Le kWh est une unité de puissance.', answer: false, why: 'Le kWh est une unité d’énergie ; la puissance est en W ou kW.' }
        ],
        retenir: 'Puissance (W) = vitesse de consommation ; énergie (kWh) = P × temps.',
        memo: ['E (Wh) = P (W) × t (h).', '1 kWh = 1 000 Wh.', 'Coût = kWh × prix du kWh.'],
        cards: [['Formule de l’énergie ?', 'E = P × t.'], ['Unité de la facture ?', 'Le kilowattheure (kWh).']],
        src: ['sitelec-dc', 'enedis'], maitrise: ['Je calcule la consommation et le coût d’un appareil.']
      },
      {
        id: 'rendement', title: 'Le rendement', dur: 10, comp: ['C3', 'C5'], know: ['conversion', 'environnement'], prereq: ['cap01/energie'],
        obj: 'Calculer un rendement et identifier où partent les pertes.',
        intro: 'Une vieille ampoule à filament chauffe tellement qu’on se brûle les doigts : presque toute son énergie part en chaleur, pas en lumière.',
        scene: { type: 'rendement', app: 'moteur', tip: 'Change d’appareil et compare les pertes.' },
        steps: [
          'Un appareil absorbe une puissance <b>Pa</b> et en restitue une partie utile <b>Pu</b> (lumière, mouvement…).',
          'Le <b>rendement</b> η (« êta ») = Pu ÷ Pa. Il est toujours inférieur ou égal à 1 (100 %).',
          'La différence Pa – Pu correspond aux <b>pertes</b>, presque toujours sous forme de chaleur.',
          'Améliorer le rendement réduit la facture : c’est l’objectif de l’efficacité énergétique demandée par le référentiel.'
        ],
        exemple: 'Remplacer une ampoule à incandescence de 60 W par une LED d’environ 8 W donne une lumière comparable pour 7 fois moins d’énergie (ordre de grandeur).',
        pro: 'Lors d’un remplacement de matériel, proposer au client un équipement plus efficace (LED, moteur à haut rendement, variateur) est une démarche éco-responsable (C3).',
        erreurs: ['Annoncer un rendement de 120 % : impossible, on ne crée pas d’énergie.'],
        ex: [
          { t: 'action', q: 'Affiche l’appareil dont le rendement est le plus mauvais.', check: s => s.app === 'inca', hint: 'Celui qui chauffe le plus pour éclairer.', sol: [['set', 'app', 'inca']], why: 'L’incandescence ne transforme qu’environ 5 % en lumière.' },
          { gen: 'rendement' },
          { t: 'qcm', q: 'Sous quelle forme part la majorité des pertes ?', choices: ['Lumière', 'Chaleur', 'Son'], answer: 1, why: 'Les pertes sont surtout thermiques (effet Joule, frottements).' }
        ],
        retenir: 'η = Pu ÷ Pa < 1 ; les pertes partent en chaleur.',
        memo: ['Pertes = Pa – Pu.', 'Radiateur : tout devient chaleur utile (η ≈ 100 %).'],
        cards: [['Formule du rendement ?', 'η = Pu ÷ Pa.']],
        src: ['sitelec-form', 'ref-cap'], maitrise: ['Je calcule un rendement et les pertes.']
      },
      {
        id: 'joule', title: 'L’effet Joule', dur: 15, comp: ['C3', 'C4', 'C6'], know: ['grandeurs', 'regles', 'protection'], prereq: ['cap01/resistance'],
        obj: 'Comprendre pourquoi un conducteur chauffe et pourquoi un serrage mal fait peut provoquer un incendie.',
        intro: 'Une rallonge enroulée qui alimente un radiateur peut fondre. Une borne mal serrée peut noircir tout un tableau. Même phénomène : l’effet Joule.',
        scene: { type: 'joule', I: 16, S: 1.5, tip: 'Fais varier le courant et la section, puis desserre la borne.' },
        steps: [
          'Tout conducteur qui a une résistance chauffe quand un courant le traverse : <b>P = R × I²</b>.',
          'Le courant compte <b>au carré</b> : deux fois plus de courant = quatre fois plus de chaleur.',
          'C’est pourquoi chaque section de câble a un courant maximal, et pourquoi la protection (disjoncteur) est choisie selon la section.',
          'Un contact desserré ajoute une petite résistance très localisée : toute la chaleur se concentre sur la borne → point chaud, isolant qui fond, incendie.',
          'L’effet Joule est aussi utile : radiateurs, plaques, chauffe-eau, fusibles.'
        ],
        exemple: 'Une borne desserrée de 0,2 Ω sous 16 A dissipe environ 51 W sur un point minuscule : comme un fer à souder enfermé dans le tableau.',
        pro: 'Au contrôle visuel, on cherche les traces de chauffe (isolant bruni, odeur), et on resserre les bornes au couple indiqué par le fabricant.',
        erreurs: ['Utiliser une rallonge enroulée pour un appareil puissant.', 'Remplacer un disjoncteur par un calibre plus fort « parce qu’il saute » : le câble n’est plus protégé.'],
        prat: 'Le serrage au couple et la recherche de points chauds (caméra thermique) s’apprennent en atelier encadré.',
        ex: [
          { t: 'action', q: 'Montre la situation dangereuse : borne desserrée avec 16 A.', check: s => s.loose && s.I >= 16 && s.fire, hint: 'Règle 16 A, puis « Desserrée ».', sol: [['set', 'I', 16], ['set', 'loose', 1]], why: 'Toute la chaleur se concentre sur la borne : risque d’incendie.' },
          { gen: 'joule' },
          { t: 'qcm', q: 'Si le courant double, la chaleur produite est multipliée par…', choices: ['2', '4', '8'], answer: 1, why: 'P = R I² : (2)² = 4.' },
          { t: 'libre', q: 'Explique en une phrase pourquoi une borne desserrée est dangereuse.', keys: [['chauf', 'chaleur', 'echauff', 'point chaud'], ['resistance', 'contact', 'joule', 'incend']], model: 'Le mauvais contact crée une résistance qui chauffe par effet Joule à un seul endroit, jusqu’à faire fondre l’isolant et provoquer un incendie.', why: 'C’est l’origine de nombreux incendies électriques.' }
        ],
        retenir: 'P = R × I² : le courant chauffe au carré ; un mauvais contact = point chaud = risque d’incendie.',
        memo: ['Section du câble ↔ courant maximal ↔ calibre de la protection.', 'Bornes serrées au couple du fabricant.'],
        cards: [['Formule de l’effet Joule ?', 'P = R × I².'], ['Effet d’un courant doublé sur l’échauffement ?', 'Chaleur × 4.']],
        src: ['sitelec-disj', 'inrs-prev'], maitrise: ['J’explique le lien section / courant / protection.', 'Je repère un risque de point chaud.']
      }
    ]
  });
})();
