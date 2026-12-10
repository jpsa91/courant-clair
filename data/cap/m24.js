/* CAP — Module 24 : Examens blancs et révisions + définition des 10 examens blancs */
(function () {
  const L = (id, title, o) => Object.assign({ id, title, dur: 15 }, o);
  CC.CAP.addModule({
    id: 'cap24', num: '24', title: 'Examens blancs et révisions', ep: 'Toutes les épreuves',
    desc: 'Méthode de révision espacée, annales officielles, examens blancs théoriques, évaluations simulées, analyse des lacunes, révisions personnalisées, suivi des compétences.',
    lessons: [
      L('methode', 'Réviser efficacement avec la répétition espacée', { dur: 10, comp: ['C7'], know: ['communication'],
        obj: 'Utiliser les révisions de l’application pour mémoriser durablement.',
        intro: 'On oublie très vite ce qu’on vient d’apprendre… sauf si on le revoit au bon moment.',
        steps: ['Chaque question réussie revient de plus en plus tard : <b>1, 3, 7, 14, 30 puis 60 jours</b>.', 'Une question ratée revient <b>immédiatement</b> dans « Mes points faibles » et repart à zéro.', 'Une leçon passe « Maîtrisée en simulation » quand toutes ses questions ont tenu au moins 7 jours.', 'Le tableau de bord propose chaque jour l’activité la plus utile ; les séances de 5, 15 ou 30 minutes s’adaptent à ton temps.'],
        exemple: '15 minutes par jour régulièrement valent mieux que 3 heures le dimanche.',
        pro: 'La régularité est la clé d’une reconversion réussie en parallèle d’un travail.',
        erreurs: ['Ne faire que de nouvelles leçons sans réviser.'],
        ex: [{ t: 'order', q: 'Intervalles de révision après réussites successives.', items: ['1 jour', '3 jours', '7 jours', '14 jours', '30 jours'], why: 'Les intervalles s’allongent.' }, { t: 'qcm', q: 'Une question ratée…', choices: ['disparaît', 'revient immédiatement dans les points faibles', 'revient dans un mois'], answer: 1, why: 'L’erreur remet le compteur à zéro.' }, { t: 'vf', q: '15 minutes chaque jour sont plus efficaces que 3 heures une fois par semaine.', answer: true, why: 'Effet d’espacement.' }],
        retenir: 'Réussi → revient plus tard ; raté → revient tout de suite ; un peu chaque jour.',
        memo: ['1-3-7-14-30-60 jours.'], cards: [['Intervalles de révision ?', '1, 3, 7, 14, 30, 60 jours.']],
        src: ['ref-cap'], maitrise: ['J’utilise la révision du jour quotidiennement.'] }),
      L('annales', 'Annales officielles et ressources', { dur: 10, comp: ['C7'], know: ['dossiers'],
        obj: 'Savoir où trouver les sujets officiels et comment s’en servir.',
        intro: 'Les examens blancs de l’application sont originaux. Les vrais sujets se trouvent dans les banques officielles.',
        steps: ['La <b>BNSEEP</b> (banque nationale de sujets d’examens de l’enseignement professionnel) publie des sujets officiels.', 'Eduscol STI propose des ressources pour le CAP Électricien, dont des situations de CCF (ex. « tunnel de séchage »).', 'Méthode : traiter un sujet en temps limité, puis corriger avec la grille de compétences.', 'Vérifier la date et la version du référentiel de chaque sujet.'],
        exemple: 'Sujet ancien antérieur à la NF C 15-100 2024 : certaines valeurs peuvent avoir changé.',
        pro: 'S’entraîner sur des sujets réels habitue au format et au vocabulaire du jury.',
        erreurs: ['Croire qu’un sujet ancien est forcément à jour.'],
        ex: [{ t: 'qcm', q: 'Où trouver des sujets officiels ?', choices: ['BNSEEP', 'Un forum', 'Nulle part'], answer: 0, why: 'Banque officielle.' }, { t: 'vf', q: 'Les examens blancs de l’application sont des sujets officiels.', answer: false, why: 'Ce sont des entraînements originaux.' }, { t: 'qcm', q: 'Avant d’utiliser un sujet ancien, on vérifie…', choices: ['sa couleur', 'sa date et la version des normes', 'son nombre de pages'], answer: 1, why: 'Les règles évoluent.' }],
        retenir: 'Sujets officiels : BNSEEP et Eduscol ; vérifier les dates.',
        memo: ['Entraînement en temps limité.'], cards: [['BNSEEP ?', 'Banque nationale de sujets d’examens de l’enseignement professionnel.']],
        src: ['bnseep', 'ccf-tunnel', 'eduscol-cap'], maitrise: ['Je trouve un sujet et je le traite.'] }),
      L('lacunes', 'Analyser ses lacunes et planifier', { dur: 15, comp: ['C7', 'C8'], know: ['communication'], prereq: ['cap24/methode'],
        obj: 'Utiliser ses résultats pour cibler les révisions.',
        intro: 'Un examen blanc raté n’est pas un échec : c’est une carte précise de ce qu’il reste à travailler.',
        steps: ['Après chaque examen blanc : regarder le score <b>par partie</b> et <b>par compétence</b>.', 'Une partie sous 70 % = lacune : revoir les leçons, puis « Mes points faibles ».', 'L’écran <b>Compétences</b> montre la progression C1 à C9 ; l’écran <b>Mes erreurs</b> les erreurs les plus fréquentes.', 'Planifier : nouvelles leçons + révisions + un examen blanc par semaine en fin de parcours.'],
        exemple: 'Examen : Module 08 à 4/8 → revoir Protections, puis refaire l’examen 5.',
        pro: 'Savoir analyser ses écarts est aussi une compétence professionnelle (autocontrôle).',
        erreurs: ['Refaire le même examen sans revoir les leçons.'],
        ex: [{ t: 'qcm', q: 'Seuil indiqué par l’application pour signaler une lacune ?', choices: ['Sous 30 %', 'Sous 70 %', 'Sous 100 %'], answer: 1, why: 'Partie à moins de 70 % de réussite.' }, { t: 'order', q: 'Après un examen blanc.', items: ['Lire le score par partie et compétence', 'Identifier les lacunes', 'Revoir les leçons concernées', 'Travailler « Mes points faibles »', 'Refaire un examen'], why: 'Boucle d’amélioration.' }, { t: 'libre', q: 'Écris ton plan pour la semaine si ta lacune est le module Protections.', keys: [['protection', 'module 8', 'differentiel', 'disjoncteur'], ['revoir', 'reviser', 'lecon', 'points faibles', 'examen']], model: 'Revoir les leçons du module 08 Protections, faire chaque jour la révision du jour et mes points faibles, puis refaire l’examen blanc « Installation et protections » en fin de semaine.', why: 'Plan concret et daté.' }],
        retenir: 'Score par partie/compétence → lacunes → leçons → points faibles → nouvel examen.',
        memo: ['Un examen blanc par semaine en fin de parcours.'], cards: [['Que faire d’une partie sous 70 % ?', 'Revoir les leçons, travailler les points faibles, refaire un examen.']],
        src: ['ref-cap'], maitrise: ['Je construis mon plan de révision.'] })
    ]
  });

  // ---------- 10 examens blancs ----------
  const all = Array.from({ length: 24 }, (_, i) => 'cap' + String(i + 1).padStart(2, '0'));
  const E = (id, title, desc, o) => CC.CAP.addExam(Object.assign({ id, title, desc, n: 20 }, o));
  E('eb1', 'Examen blanc 1 — Théorie générale A', 'Tout le programme, tirage aléatoire', { mods: all });
  E('eb2', 'Examen blanc 2 — Théorie générale B', 'Tout le programme, nouveau tirage', { mods: all });
  E('eb3', 'Examen blanc 3 — Bases et calculs', 'Modules 01 à 04', { mods: ['cap01', 'cap02', 'cap03', 'cap04'] });
  E('eb4', 'Examen blanc 4 — Matériel, schémas, logement', 'Modules 05 à 07', { mods: ['cap05', 'cap06', 'cap07'] });
  E('eb5', 'Examen blanc 5 — Installation et protections', 'Modules 08 à 11', { mods: ['cap08', 'cap09', 'cap10', 'cap11'] });
  E('eb6', 'Examen blanc 6 — Machines et mesures', 'Modules 12 à 14', { mods: ['cap12', 'cap13', 'cap14'] });
  E('eb7', 'Examen blanc 7 — EP1 simulé', 'Compétences C1, C2, C3, C8 + sécurité', { comp: ['C1', 'C2', 'C3', 'C8'], cases: ['cas-four-disj'] });
  E('eb8', 'Examen blanc 8 — EP2 simulé', 'Compétences C4, C5, C7 + cas de mise en service', { comp: ['C4', 'C5', 'C7'], cases: ['cas-terre', 'cas-scintille'] });
  E('eb9', 'Examen blanc 9 — EP3 simulé', 'Compétences C6, C9 + cas de dépannage', { comp: ['C6', 'C9'], cases: ['cas-diff-pluie', 'cas-ce-froid', 'cas-rth', 'cas-va-et-vient'] });
  E('eb10', 'Examen blanc 10 — Examen final', '40 questions sur tout le programme + 3 cas', { mods: all, n: 40, cases: ['cas-prise-noircie', 'cas-moteur-tri-sens', 'cas-ka-colle'] });
})();
