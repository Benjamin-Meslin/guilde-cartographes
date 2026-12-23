# La Guilde des Cartographes

RPG géolocalisé publié en ligne (PWA). Le monde réel est une terre que la guilde n'a pas encore cartographiée : le joueur est un arpenteur, chaque pas posé au GPS fait apparaître l'encre sur la carte, le brouillard n'est que du papier vierge.

## Histoire : l'Atlas aux pages manquantes

Le Grand Maître Théodore Marcheval a disparu il y a vingt ans, au milieu d'une expédition, laissant l'atlas de la Guilde inachevé. En sept chapitres, l'arpenteur reconstitue la page déchirée, déchiffre le message d'Anselme, retrace les pas de Théodore et ouvre son grimoire, jusqu'à l'épilogue : l'Atlas réuni, et la certitude que le disparu marche simplement devant ses cartes.

Chapitres (quêtes principales) :

1. **L'Apprentissage** (Maître Aurel Vasseur) : premier repérage de terrain
2. **La Page déchirée** : reconstituer la carte en neuf fragments
3. **Le Chiffre d'Anselme** (Frère Anselme) : déchiffrer une énigme
4. **Le Point de vue** (Ysolt la vagabonde) : croquis sur le vif
5. **Les Pas de Théodore** : itinéraire en trois étapes
6. **Le Grimoire de Théodore** : sudoku de neuf cases
7. **L'Atlas réuni** : épilogue, hommage de la Guilde

Les chapitres sont jalonnés de rangs (il faut être Compagnon pour le chapitre 4, Arpenteur pour le 5, Cartographe pour le 7) : l'histoire pousse à rendre des commissions secondaires.

**Les PNJ** : Maître Aurel Vasseur (Grand Maître, austère, parle en maximes), Frère Anselme (archiviste pointilleux et chiffreur), Ysolt la vagabonde (cartographe de terrain, directe), Capucine Rey (fournisseuse taquine, sa boutique ouvrira en v0.2), Théodore Marcheval (le disparu, n'apparaît qu'en lettres).

## Mécaniques (décisions validées)

- **Monde partagé** : les POI viennent d'OpenStreetMap via Overpass, identiques pour tous.
- **Difficulté liée au joueur** : les commissions secondaires suivent le rang (Apprenti, Compagnon, Arpenteur, Cartographe, Maître cartographe, Grand Maître), la proximité choisit le lieu. 3 commissions actives simultanées, rayon d'action 1,5 km.
- **Six commissions** : croquis sur le vif (photo + tracé au doigt, score de ressemblance, seuils 50/70/85 %), repérage de terrain (arrivée sur un POI OSM : banc, fontaine, arbre, point de vue selon palier), itinéraire de l'arpenteur (chaîne d'étapes, paie double), grimoire de chiffres (sudoku 4x4/6x6/9x9 généré), carte déchirée (puzzle), message chiffré (énigmes).
- **Économie** : XP par palier 10/25/50/100, florins 10/20/35/60 (double pour les itinéraires). Le fournisseur vendra lanterne (25 fl), encre fine (15 fl), fragments de carte (40-80 fl), longue-vue (200 fl), sceaux.
- **Fragments de carte** : révéleront des zones non arpentées ; le mode en ligne à terme n'autorisera l'échange que de fragments découverts ou achetés soi-même.
- **Noms réels conservés**, habillage parchemin : papier `#F3EAD8`, encre `#2E2618`, accent vermillon `#A03027`. Typographie Cinzel + Cormorant.

## Lancer en local

Il faut servir les fichiers en HTTP (le service worker et la géolocalisation ne marchent pas en `file://`) :

```
cd ~\Documents\guilde-cartographes
python -m http.server 8000
```

puis ouvrir http://localhost:8000 (ou `npx serve .` si Node est installé). Internet requis (tuiles OpenFreeMap, CDN MapLibre, Google Fonts, Overpass).

Astuce test : dans les outils de dev du navigateur, « Sensors > Location » permet de simuler des positions GPS pour voir les commissions s'activer en marchant virtuellement.

## Structure

- `index.html` : coquille de l'app (HUD, outils, volets : journal, lettres, commissions, mini-jeux)
- `style.css` : charte parchemin complète (HUD, volets, PNJ, sudoku, puzzle, croquis)
- `histoire.js` : contenu narratif (PNJ, chapitres, énigmes, catégories OSM)
- `mini-jeux.js` : les quatre mini-jeux jouables (sudoku généré unique, puzzle procédural, énigmes, croquis avec score de ressemblance)
- `commissions.js` : moteur (Overpass, génération des 3 commissions, proximité, journal, histoire chapitre par chapitre, marqueurs)
- `script.js` : cur (carte MapLibre parchemin, brouillard-papier, GPS, HUD, persistance, API Core)
- `manifest.webmanifest` + `sw.js` + `icon.svg` : PWA installable

## Publier sur GitHub Pages

```
cd ~\Documents\guilde-cartographes
git init
git add .
git commit -m "v0.1 : histoire de la Guilde, 6 commissions, PNJ, moteur POI Overpass, XP et florins"
git branch -M main
git remote add origin https://github.com/Benjamin-Meslin/guilde-cartographes.git
git push -u origin main
```

Puis sur GitHub : Settings > Pages > Source : Deploy from a branch > `main` / root. L'app est servie sur `https://benjamin-meslin.github.io/guilde-cartographes/`.

## Feuille de route

- **v0 (fait)** : socle exploration (brouillard-papier persistant, GPS, HUD de guilde, PWA)
- **v0.1 (fait)** : histoire en 7 chapitres avec PNJ caractérisés, 6 commissions, POI Overpass, journal, XP et florins
- **v0.2** : boutique de Capucine (lanterne, encre fine, fragments, longue-vue), fragments qui révèlent des zones, prime hebdomadaire
- **v0.3** : charte finalisée (symboles de guilde, ornements, habillage complet des marqueurs)
- **v1** : mode en ligne (comptes, groupes d'amis, échange de fragments par rencontre)

## Attributions

Données cartographiques © OpenStreetMap contributors. Tuiles vectorielles OpenFreeMap. Bibliothèque MapLibre GL JS.
