/* Calculîles — hors ligne : le service worker commun du moteur (moteur/sw.js), avec la liste des fichiers du jeu. */
self.CACHE = 'calculiles-v25';
self.PREFIX = 'calculiles-';
self.FILES = [
  "./",
  "index.html",
  "moteur/archipel.css",
  "style.css",
  "dessins/lettres.css",
  "dessins/proportions.css",
  "dessins/formes.css",
  "levels.js",
  "defis.js",
  "defis/lettres.js",
  "defis/proportions.js",
  "dessins.js",
  "dessins/lettres.js",
  "dessins/proportions.js",
  "dessins/formes.js",
  "moteur/archipel.js",
  "types/saisie.js",
  "types/choix.js",
  "types/nombre.js",
  "types/sentier.js",
  "types/partage.js",
  "types/tableau.js",
  "types/balance.js",
  "types/croisement.js",
  "types/graphique.js",
  "types/plan.js",
  "game.js",
  "moteur/sw.js",
  "manifest.webmanifest",
  "icons/icon-192.png",
  "icons/icon-512.png",
  "moteur/fonts/fredoka-latin-ext.woff2",
  "moteur/fonts/fredoka-latin.woff2"
];
importScripts('moteur/sw.js');
