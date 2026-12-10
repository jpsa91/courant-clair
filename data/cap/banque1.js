/* CAP — Banque de questions supplémentaires (modules 01 à 12), utilisée par les examens blancs et les révisions. */
(function () {
  const B = CC.CAP.addBank;
  const q = (qq, choices, answer, why, comp) => ({ t: 'qcm', q: qq, choices, answer, why, comp });
  const v = (qq, answer, why, comp) => ({ t: 'vf', q: qq, answer, why, comp });
  const c = (qq, answer, unit, why, comp, tol) => ({ t: 'calc', q: qq, answer, unit, why, comp, tol });
  B('cap01', [
    q('Quelle particule se déplace dans un fil de cuivre parcouru par un courant ?', ['Le proton', 'L’électron libre', 'Le neutron'], 1, 'Les électrons libres du métal.', ['C4']),
    v('Le corps humain est un conducteur.', true, 'Il conduit, surtout la peau humide.', ['C1']),
    c('Un courant de 2 A circule pendant 1 minute. Charge transportée ?', 120, 'C', 'Q = 2 × 60 = 120 C.', ['C4']),
    q('Une lampe transforme l’énergie électrique en…', ['énergie mécanique', 'lumière et chaleur', 'énergie chimique'], 1, 'Récepteur : lumière (et chaleur).', ['C4']),
    v('Dans une boucle unique, une coupure n’importe où arrête le courant partout.', true, 'Circuit ouvert.', ['C4']),
    c('Une bouilloire de 2 200 W fonctionne 6 minutes. Énergie en Wh ?', 220, 'Wh', '2 200 × 0,1 h = 220 Wh.', ['C4']),
    q('Le rendement d’un appareil est toujours…', ['supérieur à 1', 'inférieur ou égal à 1', 'égal à 2'], 1, 'On ne crée pas d’énergie.', ['C5']),
    c('Un contact de 0,1 Ω est traversé par 20 A. Puissance dissipée ?', 40, 'W', 'P = R I² = 0,1 × 400 = 40 W.', ['C3']),
    q('Quel appareil mesure la tension ?', ['Ampèremètre', 'Voltmètre', 'Ohmmètre'], 1, 'Voltmètre, en parallèle.', ['C4']),
    v('Le sens conventionnel du courant va du – vers le + à l’extérieur du générateur.', false, 'Du + vers le –.', ['C4'])
  ]);
  B('cap02', [
    c('Sous 230 V, un radiateur absorbe 5 A. Sa résistance ?', 46, 'Ω', 'R = 230 ÷ 5 = 46 Ω.', ['C4']),
    c('Trois résistances de 30 Ω en parallèle. Résistance équivalente ?', 10, 'Ω', '30 ÷ 3 = 10 Ω.', ['C4']),
    c('Convertis 0,045 A en mA.', 45, 'mA', '0,045 × 1 000 = 45 mA.', ['C4']),
    q('Une chute de tension de 4 % sur un circuit d’éclairage (réseau public) est…', ['conforme', 'non conforme (limite 3 %)'], 1, 'Éclairage : 3 % max.', ['C5']),
    c('Puissance d’une résistance de 23 Ω sous 230 V ?', 2300, 'W', 'P = U² ÷ R = 52 900 ÷ 23 = 2 300 W.', ['C4']),
    v('En série, la tension est la même aux bornes de chaque résistance.', false, 'C’est le courant qui est le même ; les tensions se partagent.', ['C4']),
    c('Résistance de 50 m de cuivre 2,5 mm² (un conducteur, ρ = 0,0225) ?', 0.45, 'Ω', '0,0225 × 50 ÷ 2,5 = 0,45 Ω.', ['C4'], 0.01),
    q('Doubler la section d’un câble divise sa résistance par…', ['2', '4', '1'], 0, 'R est inversement proportionnelle à S.', ['C3']),
    c('Un four de 3 000 W tourne 2 h par jour pendant 30 jours. Énergie en kWh ?', 180, 'kWh', '3 × 2 × 30 = 180 kWh.', ['C9']),
    q('Loi des nœuds : 6 A arrivent, 2 A partent dans une branche. Courant dans l’autre branche ?', ['8 A', '4 A', '2 A'], 1, '6 – 2 = 4 A.', ['C4'])
  ]);
  B('cap03', [
    c('Période d’un signal de 50 Hz en ms ?', 20, 'ms', 'T = 1 ÷ 50 = 20 ms.', ['C4']),
    q('Que mesure un multimètre sur la position V~ d’une prise ?', ['La valeur crête', 'La valeur efficace', 'La fréquence'], 1, 'Valeur efficace (230 V).', ['C4']),
    c('Tension entre phases d’un réseau 230 V phase-neutre (arrondi) ?', 400, 'V', '230 × √3 ≈ 400 V.', ['C4'], 3),
    q('Couleur interdite pour une phase ?', ['Marron', 'Noir', 'Bleu'], 2, 'Bleu = neutre.', ['C3']),
    c('Moteur 230 V, 8 A, cos φ 0,75. Puissance active ?', 1380, 'W', '230 × 8 × 0,75 = 1 380 W.', ['C4'], 5),
    v('Un radiateur électrique a un cos φ proche de 1.', true, 'Récepteur résistif.', ['C4']),
    q('Inverser deux phases d’un moteur triphasé…', ['inverse son sens de rotation', 'double sa vitesse', 'l’arrête'], 0, 'Le champ tourne dans l’autre sens.', ['C5']),
    q('Moteur 400/690 V sur réseau 400 V : couplage ?', ['Étoile', 'Triangle'], 1, 'Chaque enroulement veut 400 V.', ['C3']),
    c('P = 3 000 W et S = 3 750 VA. cos φ ?', 0.8, '', 'cos φ = P ÷ S = 0,8.', ['C4'], 0.01),
    v('Avec trois charges identiques en triphasé, le courant de neutre est (théoriquement) nul.', true, 'Les courants s’annulent.', ['C4'])
  ]);
  B('cap04', [
    q('Quel moyen de production n’utilise pas d’alternateur ?', ['Hydraulique', 'Photovoltaïque', 'Nucléaire'], 1, 'Le PV produit directement du continu.', ['C1']),
    c('Alternateur à 2 paires de pôles. Vitesse pour produire 50 Hz (tr/min) ?', 1500, 'tr/min', 'n = 60 × 50 ÷ 2 = 1 500.', ['C4']),
    q('Pourquoi transporter en très haute tension ?', ['Pour aller plus vite', 'Pour réduire le courant et les pertes', 'Pour la sécurité des oiseaux'], 1, 'Pertes R I².', ['C1']),
    c('Transformateur 230/24 V, 920 spires au primaire. Spires au secondaire ?', 96, 'spires', '920 × 24 ÷ 230 = 96.', ['C4'], 1),
    v('Couper le disjoncteur de branchement met hors tension les câbles des panneaux PV au soleil.', false, 'Les panneaux restent sous tension : deux sources.', ['C1']),
    q('Qui gère le réseau de distribution jusqu’au compteur (le plus souvent) ?', ['RTE', 'Enedis', 'Le fournisseur'], 1, 'Gestionnaire de distribution.', ['C9']),
    q('Domaine HTA ?', ['De 1 kV à 50 kV', 'Jusqu’à 1 000 V', 'Au-delà de 50 kV'], 0, 'HTA : 1 à 50 kV.', ['C1']),
    c('Production du jour 10 kWh, autoconsommée 4 kWh. Taux d’autoconsommation en % ?', 40, '%', '4 ÷ 10 = 40 %.', ['C9']),
    v('Le compteur et le disjoncteur de branchement peuvent être réglés librement par l’électricien.', false, 'Ils relèvent du gestionnaire de réseau.', ['C1']),
    c('Batterie de 10 kWh, charge de 2,5 kW. Autonomie théorique en heures ?', 4, 'h', '10 ÷ 2,5 = 4 h.', ['C9'])
  ]);
  B('cap05', [
    q('Que signifie le « K » de H07V-K ?', ['Âme souple', 'Âme rigide', 'Isolant caoutchouc'], 0, 'K = souple.', ['C3']),
    q('Section courante d’un circuit de prises protégé à 20 A ?', ['1,5 mm²', '2,5 mm²', '6 mm²'], 1, '2,5 mm² / 20 A.', ['C3']),
    q('Où faire une connexion entre conducteurs ?', ['Dans une boîte accessible', 'Dans la gaine', 'Sous le plâtre'], 0, 'Connexions accessibles.', ['C3']),
    v('Le multimètre peut remplacer le VAT pour vérifier l’absence de tension.', false, 'Seul le VAT normalisé.', ['C1']),
    q('IP2X signifie…', ['protégé contre le doigt', 'étanche à l’immersion', 'résistant aux chocs'], 0, '1er chiffre 2 : > 12,5 mm.', ['C3']),
    q('Classe des gants isolants jusqu’à 500 V AC ?', ['00', '1', '3'], 0, 'Classe 00.', ['C1']),
    q('Un module de tableau mesure…', ['18 mm', '25 mm', '9 mm'], 0, '18 mm.', ['C2']),
    v('On peut remplacer un disjoncteur 16 A par un 20 A sur du 1,5 mm².', false, 'Le câble ne serait plus protégé.', ['C6']),
    q('Pose de câbles nombreux en atelier ?', ['Chemin de câbles', 'Gaine ICTA encastrée', 'Moulure'], 0, 'Support collectif.', ['C2']),
    q('Catégorie de mesure pour l’origine de l’installation ?', ['CAT II', 'CAT III', 'CAT IV'], 2, 'CAT IV à l’origine.', ['C4'])
  ]);
  B('cap06', [
    q('Un contact NF au repos est…', ['ouvert', 'fermé'], 1, 'Normalement fermé.', ['C1']),
    q('Repère usuel d’un contacteur ?', ['KM', 'F', 'Q'], 0, 'KM.', ['C1']),
    q('Bornes de la bobine d’un contacteur ?', ['A1-A2', '13-14', '95-96'], 0, 'A1-A2.', ['C1']),
    c('Plan au 1/100 : 4,5 cm. Longueur réelle (m) ?', 4.5, 'm', '4,5 × 100 cm = 4,5 m.', ['C2']),
    q('Quel schéma sert à câbler conducteur par conducteur ?', ['Unifilaire', 'Multifilaire', 'Plan de masse'], 1, 'Multifilaire.', ['C3']),
    v('Le dossier 3 concerne la santé, la sécurité et l’environnement.', true, 'Dossier 3.', ['C1']),
    q('Symbole : cercle avec M et 3~ ?', ['Moteur triphasé', 'Lampe', 'Transformateur'], 0, 'Moteur triphasé.', ['C1']),
    q('Contact auxiliaire 13-14 ?', ['NO', 'NF'], 0, 'À fermeture.', ['C1']),
    v('Sur un schéma, une bobine est dessinée alimentée.', false, 'Tout est dessiné au repos.', ['C1']),
    q('Repère d’un bornier ?', ['X', 'H', 'S'], 0, 'X.', ['C1'])
  ]);
  B('cap07', [
    q('L’interrupteur d’un point lumineux coupe…', ['le neutre', 'la phase', 'la terre'], 1, 'La phase.', ['C3']),
    q('Pour commander une lampe de 3 endroits, le plus simple ?', ['Télérupteur et poussoirs', 'Trois va-et-vient', 'Interrupteurs en série'], 0, 'Télérupteur.', ['C3']),
    q('Plaque de cuisson monophasée : protection ?', ['20 A', '32 A', '10 A'], 1, '6 mm² / 32 A.', ['C3']),
    q('Signal fil pilote « éco » ?', ['Aucun', 'Alternance complète', 'Demi-alternance positive'], 1, 'Alternance complète.', ['C5']),
    q('Position du contacteur HC pour chauffer en heures creuses ?', ['0', 'Auto', '1'], 1, 'Auto.', ['C5']),
    v('La VMC peut être commandée par l’interrupteur de la salle de bains.', false, 'Fonctionnement permanent.', ['C5']),
    q('Moteur de volet : conducteurs (avec la terre) ?', ['2', '3', '4'], 2, 'N, montée, descente, PE.', ['C3']),
    q('Au plus combien de circuits par interrupteur différentiel (NF C 15-100 2024) ?', ['6', '8', '10'], 1, '8.', ['C3']),
    v('Toute LED fonctionne avec un variateur.', false, 'Seulement « dimmable ».', ['C9']),
    q('Nombre minimal d’ID 30 mA dans un logement ?', ['1', '2', '4'], 1, 'Au moins 2, dont 1 type A.', ['C3'])
  ]);
  B('cap08', [
    q('Déclenchement instantané d’un disjoncteur : cause probable ?', ['Surcharge', 'Court-circuit', 'Fuite de 10 mA'], 1, 'Magnétique.', ['C6']),
    q('Courbe d’un disjoncteur pour circuits de logement ?', ['B', 'C', 'D'], 1, 'C.', ['C3']),
    q('Un fusible aM protège principalement contre…', ['les surcharges', 'les courts-circuits', 'les fuites'], 1, 'Accompagnement moteur.', ['C3']),
    v('Un interrupteur différentiel protège aussi contre les surcharges.', false, 'Il faut des disjoncteurs en aval.', ['C3']),
    q('Type de différentiel pour plaque et lave-linge ?', ['AC', 'A', 'Aucun'], 1, 'Type A.', ['C3']),
    q('Le pouvoir de coupure s’exprime en…', ['kA', 'kW', 'mA'], 0, 'Kiloampères.', ['C1']),
    q('Seuil magnétique d’une courbe D ?', ['3-5 In', '5-10 In', '10-20 In'], 2, '10-20 In.', ['C1']),
    v('Un parafoudre a besoin d’une bonne prise de terre.', true, 'Il écoule vers la terre.', ['C3']),
    q('Sélectivité : en cas de défaut, doit couper…', ['la protection la plus en amont', 'la protection juste en amont du défaut', 'toutes les protections'], 1, 'Continuité de service.', ['C5']),
    c('Différentiel 30 mA : seuil sous lequel il ne doit pas déclencher (IΔn/2), en mA ?', 15, 'mA', '30 ÷ 2 = 15 mA.', ['C4'])
  ]);
  B('cap09', [
    c('Schéma TT, différentiel de tête 300 mA. R de terre max (50 ÷ IΔn) ?', 166.7, 'Ω', '50 ÷ 0,3 ≈ 167 Ω.', ['C4'], 1),
    q('Schéma de liaison à la terre des logements ?', ['TT', 'TN', 'IT'], 0, 'TT.', ['C1']),
    q('Matériel sans borne de terre ?', ['Classe I', 'Classe II', 'Classe 0'], 1, 'Double isolation.', ['C3']),
    v('En IT, le premier défaut provoque la coupure.', false, 'Il est signalé, coupure au 2e.', ['C1']),
    q('Toucher la carcasse d’un appareil en défaut, c’est un contact…', ['direct', 'indirect'], 1, 'Masse mise sous tension.', ['C1']),
    q('Tension de contact considérée dangereuse en local sec au-delà de…', ['12 V', '50 V', '400 V'], 1, '50 V.', ['C1']),
    q('Liaison équipotentielle principale : où ?', ['À l’entrée du bâtiment', 'Dans le tableau seulement', 'Sur chaque prise'], 0, 'Canalisations à l’entrée.', ['C3']),
    v('Sans terre, le différentiel ne coupe que quand le courant traverse une personne.', true, 'Pas d’autre chemin.', ['C4']),
    q('En TN, un défaut d’isolement est éliminé par…', ['le différentiel uniquement', 'le disjoncteur ou le fusible (court-circuit)', 'le compteur'], 1, 'Courant de défaut élevé.', ['C1']),
    q('Couleur du conducteur de protection ?', ['Bleu', 'Vert-jaune', 'Noir'], 1, 'Vert-jaune.', ['C3'])
  ]);
  B('cap10', [
    q('Largeur minimale de l’ETEL ?', ['450 mm', '600 mm', '800 mm'], 1, '600 mm.', ['C1']),
    q('Emplacement interdit pour la GTL ?', ['Entrée', 'Salle de bains', 'Couloir'], 1, 'Pas en salle de bains.', ['C1']),
    c('22 circuits, 8 max par ID : nombre minimal d’ID ?', 3, 'ID', '22 ÷ 8 = 2,75 → 3.', ['C2'], 0),
    v('Le coffret de communication est obligatoire dans un logement.', true, 'Dans la GTL.', ['C3']),
    q('Anomalie la plus grave ?', ['Étiquette manquante', 'Disjoncteur 32 A sur câble 2,5 mm²', 'Tableau un peu poussiéreux'], 1, 'Câble non protégé.', ['C4']),
    q('Que mettre sur un emplacement vide du tableau ?', ['Rien', 'Un obturateur', 'Du ruban adhésif'], 1, 'Obturateur.', ['C3']),
    q('Le schéma remis au client doit correspondre…', ['au tableau réel', 'à un modèle type'], 0, 'Mêmes repères et calibres.', ['C9']),
    v('On peut raccorder deux circuits sur un même disjoncteur.', false, 'Un disjoncteur par circuit.', ['C3']),
    q('Nombre minimal de prises 2P+T dans la GTL (Schneider) ?', ['1', '2', '4'], 1, '2 prises sur circuit dédié.', ['C3']),
    q('Profondeur minimale de l’ETEL ?', ['150 mm', '250 mm', '400 mm'], 1, '250 mm.', ['C1'])
  ]);
  B('cap11', [
    q('Depuis quand la NF C 15-100 version 2024 est-elle obligatoire ?', ['Septembre 2024', 'Septembre 2025', 'Janvier 2027'], 1, 'Après un an de transition.', ['C1']),
    c('Séjour de 32 m² : prises minimum (5 sous 20 m², +1 par 4 m²) ?', 8, 'prises', '20→5, 24→6, 28→7, 32→8.', ['C3'], 0),
    q('Prises en chambre (minimum) ?', ['1', '3', '5'], 1, '3.', ['C3']),
    v('Une prise peut être placée directement au-dessus de l’évier.', false, 'Interdit.', ['C3']),
    q('Partie de la norme pour la recharge des véhicules électriques ?', ['7-722', '11', '1'], 0, '7-722.', ['C1']),
    q('Organisme qui vise l’attestation de conformité ?', ['Consuel', 'Enedis', 'AFNOR'], 0, 'Consuel.', ['C5']),
    q('Prise de courant en salle de bains ?', ['Dans la douche', 'Hors volumes', 'Partout'], 1, 'Hors volumes.', ['C3']),
    q('Hauteur minimale de la prise de hotte ?', ['1,20 m', '1,80 m', '2,50 m'], 1, '1,80 m.', ['C3']),
    v('Le texte officiel de la norme fait foi devant les guides de fabricants.', true, 'Seul le texte officiel.', ['C7']),
    q('Nouveauté 2024 parmi ces éléments ?', ['Suppression des 30 mA', 'Différentiel de type F', 'Fusibles obligatoires'], 1, 'Type F.', ['C1'])
  ]);
  B('cap12', [
    q('Pôles identiques de deux aimants…', ['s’attirent', 'se repoussent'], 1, 'Répulsion.', ['C4']),
    q('Ce qui renforce le plus un électroaimant ?', ['Un noyau de fer doux', 'Un fil plus coloré', 'Moins de spires'], 0, 'Noyau de fer.', ['C4']),
    v('Un aimant immobile dans une bobine produit une tension.', false, 'Il faut une variation.', ['C4']),
    c('Transformateur 400/230 V, 800 spires au primaire. Spires au secondaire ?', 460, 'spires', '800 × 230 ÷ 400 = 460.', ['C4'], 1),
    q('Le circuit magnétique d’un transformateur est en tôles pour…', ['limiter les pertes', 'faire joli', 'isoler la terre'], 0, 'Courants de Foucault.', ['C4']),
    q('Inverser le courant dans une barre placée dans un champ…', ['inverse la force', 'annule le champ', 'double la force'], 0, 'Laplace.', ['C4']),
    c('Rendement global : machine A 90 %, machine B 80 %. En % ?', 72, '%', '0,9 × 0,8 = 0,72.', ['C5']),
    q('Unité du champ magnétique ?', ['Tesla', 'Weber', 'Farad'], 0, 'Tesla.', ['C4']),
    v('Moteur et alternateur peuvent être la même machine utilisée dans deux sens.', true, 'Réversibilité.', ['C4']),
    q('Raccorder un groupe électrogène à une installation exige…', ['un inverseur de source', 'une multiprise', 'rien'], 0, 'Jamais de retour vers le réseau.', ['C1'])
  ]);
})();
