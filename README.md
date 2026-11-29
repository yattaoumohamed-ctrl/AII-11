# AII Ascension — Build 10

## Ce qui change
- Chargement de véritables modèles GLB de créatures : Bog Monster, Stone Golem, Antler Wraith et Lava Brute.
- Animations intégrées aux modèles (lecture de l'animation Idle disponible).
- Maison 3D détaillée importée dans le village et dalle 3D de donjon dans la dimension.
- Foyer astral attaché au personnage, impulsion magique, anneaux d'énergie et particules étincelantes.
- Système de combo visuel conservé et effets d'étincelles renforcés.
- Cache du service worker renouvelé.

## Ressources externes et licences
- Modèles de monstres et de décor : vinish.dev, licence CC BY 4.0. Crédits à conserver dans le jeu : « 3D models by vinish.dev, CC BY 4.0 — https://vinish.dev/free-3d-models/ ».
- Three.js 0.160.0 et GLTFLoader servis par jsDelivr.
- Les modèles GLB sont chargés depuis les URL de leurs auteurs : une connexion Internet est nécessaire. Si un hébergeur bloque le chargement ou si le réseau est indisponible, les créatures de secours apparaissent.

## Limites honnêtes
- Le personnage principal reste un rig procédural dans cette version : il n'est pas encore remplacé par un avatar anime professionnel.
- Les modèles de monstres et de maison sont des ressources externes sous CC BY 4.0, pas des créations originales AII.
- Les portails disposent d’une interaction explicite, d’une transition visuelle, d’une zone dimensionnelle dédiée et d’un portail de retour. Le système reste une démonstration locale. Aucun multijoueur, compte, sauvegarde cloud ou histoire complète n'est inclus.
- Projet non testé sur Redmi / Chrome mobile.

## Installation GitHub Pages
Publier le contenu de ce dossier à la racine du dépôt, avec `index.html`, `game.js`, `style.css`, `manifest.json`, `sw.js` et `assets/`.


## Build 12 — gameplay village
- Trois PNJ avec rôles Marchande, Guide et Archiviste (dialogue indicatif par proximité).
- IA ennemie de proximité : poursuite, attaque avec délai, dégâts et réapparition du joueur.
- Première maison avec intérieur de démonstration et sortie.
- Collision de maison avec ouverture de porte approximative.
- Inventaire affiche des apparences d'équipement (pas encore un système d'achat/dégâts).
- Les modèles GLB distants peuvent échouer à charger ; le jeu conserve des créatures de secours très simples.


## Build 12 — refonte ciblée des portails
- Portail d’entrée et portail de retour construits comme des arches avec runes, anneaux, noyau et particules animées.
- Déclenchement volontaire par bouton lorsque le joueur est à proximité (plus de téléportation automatique au simple contact).
- Transition plein écran, apparition sur une plateforme dédiée, retour possible vers l’île originelle.
- Zone dimensionnelle enrichie avec chemin de dalles, monolithes et sanctuaire.
- Le personnage n’a pas été refait dans cette version : sa refonte est réservée au fichier 13.
- Contrôle technique effectué : vérification de syntaxe JavaScript. Pas de test navigateur/téléphone effectué ici.
