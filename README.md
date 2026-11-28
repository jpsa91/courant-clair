# Courant Clair

Application iPhone (PWA) pour apprendre l'électricité et la plomberie de la maison :
13 modules, 64 leçons animées, 192 exercices, mini-examens et révisions. Fonctionne hors connexion.

- `index.html` : page de l'app ; `css/` : style ; `js/` : moteur, écrans et animations
- `data/` : un fichier par module (contenu des leçons)
- `sw.js` : hors connexion (régénérer avec `node tests/make-sw.js` après chaque modification)
- `tests/run.js` : test automatique de toutes les leçons ; `tests/offline.js` : test hors connexion
- `confidentialite.html` : page de confidentialité / assistance (demandée par l'App Store)
