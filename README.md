# La Guilde des Cartographes

RPG géolocalisé publié en ligne (PWA). Le monde réel est une terre que la guilde n'a pas encore cartographiée : le joueur est un arpenteur, chaque pas posé au GPS fait apparaître l'encre sur la carte, le brouillard n'est que du papier vierge.

## Histoire : l'Atlas aux pages manquantes

Le Grand Maître Théodore Marcheval a disparu il y a vingt ans, au milieu d'une expédition, laissant l'atlas de la Guilde inachevé. En sept chapitres, l'arpenteur reconstitue la page déchirée, déchiffre le message d'Anselme, retrace les pas de Théodore et ouvre son grimoire, jusqu'à l'épilogue : l'Atlas réuni, et la certitude que le disparu marche simplement devant ses cartes.

Chapitres (quêtes principales, seize quêtes en sept chapitres, deux à trois par chapitre) :

1. **L'Apprentissage** (Maître Aurel Vasseur, Ysolt, Frère Anselme) : premier repère de terrain, premier croquis, mot de passe des archives
2. **La Page déchirée** : reconstituer la carte en neuf fragments, puis suivre le chemin où dormaient les fragments
3. **Le Chiffre d'Anselme** (Frère Anselme, Ysolt) : déchiffrer l'énigme de la page, rejoindre un point de vue de Théodore
4. **Le Point de vue** (Ysolt la vagabonde) : croquis sur le vif, énigme de la marge du carnet
5. **Les Pas de Théodore** : itinéraire en trois étapes, l'arbre secrétaire, la seconde page en seize fragments
6. **Le Grimoire de Théodore** (Frère Anselme) : entraînement sur une grille de six, puis la serrure de neuf cases
7. **L'Atlas réuni** : le cortège de la Guilde en quatre étapes, épilogue et hommage au registre

Les chapitres sont jalonnés de rangs (il faut être Compagnon pour le chapitre 4, Arpenteur pour le 5, Cartographe pour le 7) : l'histoire pousse à rendre des commissions secondaires. Le journal groupe les quêtes sous l'entête de leur chapitre, et ne dévoile un chapitre que lorsque l'arpenteur l'a atteint. L'histoire se rejoue : le bouton « Recommencer l'histoire » du journal referme l'Atlas à la première page (confirmation en deux clics), sans toucher au reste de la progression, XP, florins, rang, sac, boutique et commissions comprises.

**Les PNJ** : Maître Aurel Vasseur (Grand Maître, austère, parle en maximes), Frère Anselme (archiviste pointilleux et chiffreur), Ysolt la vagabonde (cartographe de terrain, directe), Capucine Rey (fournisseuse taquine, tient la boutique de la Guilde), Théodore Marcheval (le disparu, n'apparaît qu'en lettres).

## Mécaniques (décisions validées)

- **Monde partagé** : les POI viennent d'OpenStreetMap via Overpass (cinq serveurs en cascade : overpass-api.de, maps.mail.ru, kumi.systems, private.coffee, osm.jp, chacun sous un délai de garde de 12 s et une relance automatique après une panne), identiques pour tous. Nominatim (géocodage inversé) détecte si le joueur est en ville, pour privilégier la fresque urbaine.
- **Difficulté liée au joueur** : les commissions secondaires suivent le rang (Apprenti, Compagnon, Arpenteur, Cartographe, Maître cartographe, Grand Maître), la proximité choisit le lieu. 3 commissions actives simultanées, recherche par paliers : 2 km à portée de pas d'abord, puis 6 et 20 km seulement si le rayon n'a rien rapporté. Deux commissions ne tombent jamais au même endroit : chaque POI ne porte qu'une commission à la fois. Le journal donne distance, direction et itinéraire pour chacune, même hors de la carte visible. Une commission qui ne te plaît pas s'abandonne depuis le journal : l'abandon ne coûte rien (ni XP ni florins, l'itinéraire tracé s'efface) et la Guilde en cherche aussitôt une autre, en repartant du rayon de pas.
- **Sept commissions** : croquis sur le vif (photo + tracé au doigt, score de ressemblance, seuils 50/70/85 %), repérage de terrain (arrivée sur un POI OSM : banc, fontaine, arbre, point de vue selon palier), itinéraire de l'arpenteur (chaîne d'étapes, paie double), grimoire de chiffres (sudoku 4x4/6x6/9x9 généré), carte déchirée (puzzle), message chiffré (énigmes), fresque urbaine (graffiti : photo + reproduction au doigt, seuils 40/55/70 % ; sans marqueur ni POI, les graffitis n'étant pas référencés dans OSM, elle se joue au moment où l'on en trouve un, et la Guilde ne la propose qu'en ville). Le croquis se trace au feutre fin, au marqueur moyen ou à la bombe aérosol épaisse, et la carte déchirée s'affiche à la taille de l'écran : chaque fragment correspond au modèle, quelle que soit la largeur.
- **Sac de l'arpenteur** : chaque commission rendue glisse un trophée dans le sac (pochoir d'artiste, plume de cygne, fragment de carte, boussole ébréchée...). La vente se fait chez un marchand à portée de voix (150 m : échoppe de Capucine, optique de Barnabé ou colporteur des chemins), chaque objet se revend à sa valeur ; sans marchand, la vente part par dragon voyageur loué (−20 % de péage) ou par dragon de compagnie (1000 fl une fois, plus aucun péage, pour toujours) ; une trouvaille vendue reste rachetable depuis le coffre, 50 % plus cher. La boutique de Capucine vend styles de cartographie, couleurs et terrain, et les échanges entre arpenteurs attendent le mode en ligne.
- **Trouvailles de l'Atlas** : huit gemmes et reliques uniques (saphir de Marcheval, braise de Théodore, émeraude d'Ysolt, larme d'ambre, opale, topaze, scarabée d'argent, solitaire) sont semées aléatoirement sur le territoire, environ une par tranche de terrain. Elles n'apparaissent que sur les terres déjà cartographiées (le papier vierge les cache), se ramassent à l'approche (30 m), et chacune n'existe qu'en un exemplaire par arpenteur. La Guilde les paie cher (55 à 120 florins).
- **Vue subjective** : le bouton « 🧭 Regard » fait tourner la carte dans le sens où l'on regarde (boussole du téléphone, direction de marche en secours). Le cap est lissé (moyenne circulaire) pour que la carte ne tourne pas toute seule à l'arrêt, et un halo de vision en cône de fanal s'allume devant le marqueur du joueur : le halo compense la rotation de la carte et revient toujours pointer vers le haut de l'écran, la lumière seule montre où porte le regard, sans aiguille.
- **Triangulation** : l'Instrument du triangulateur s'achète chez Barnabé Rouquin, l'opticien de la Guilde (250 fl) : sans lui, le bouton « 🔭 Visée » reste muet. Une fois l'instrument en poche, le bouton ouvre l'appareil photo : le rayon de visée ne se trace qu'une fois le paysage photographié, dans le sens de ton regard au moment de la photo (plus tu es haut, plus la visée porte loin : 400 m au sol, jusqu'à 2,5 km depuis les hauteurs ; les jumelles de marine et la longue-vue de belvédère allongent chaque visée). Trois visées dessinent un triangle : son cœur rejoint la carte de la Guilde, d'un rayon proportionné à sa taille. L'art du cartographe qui vise depuis les collines et les belvédères.
- **Registre de la cartographie** : bouton « 📖 Registre », les pages de savoir de la Guilde : Ératosthène, Ptolémée, al-Idrisi, les portulans, Mercator, la triangulation expliquée (l'art que pratique le bouton Visée), les Cassini, le mètre et le méridien, le GPS, OpenStreetMap. Jouer devient aussi apprendre l'histoire de la carte.
- **Butin des chemins** : sur les terres cartographiées, des pièces de florin (5 à 15 fl, versées en passant), des coffres oubliés (25 à 60 fl) et des curiosités revendables (clous de charrette, plumes de corbeau, billes d'argile, grenats bruts) sont semés comme les trouvailles. Trouvailles et butin ne tombent que sur des voies accessibles aux piétons (sentiers, chemins, rues), lus dans les tuiles de la carte : jamais au milieu des maisons. Chaque exemplaire ramassé repousse dans sa cellule au bout d'un jour : les chemins se resement d'eux-mêmes, c'est le gagne-pain quotidien qui finance la boutique.
- **Économie** : XP par palier 10/25/50/100, florins 10/20/35/60 (double pour les itinéraires). Le butin des chemins (pièces, coffres, curiosités revendues) fournit le complément, et la boutique de Capucine dépense tout ça.
- **Échoppe de Capucine Rey** : la boutique n'est plus un bouton, c'est un lieu à trouver en marchant. Chaque secteur du monde (0.02° de latitude sur 0.03° de longitude) porte sa propre échoppe, semée de façon déterministe depuis la graine de l'arpenteur et accostée sur une voie piétonne (marqueur doré « C », distance et direction dans le journal, on y entre à 60 m). Elle vend : styles de cartographie complets (Atlas féerique, sidéral, des villes, de campagne : 400 à 500 fl, toute la carte change de palette), 24 couleurs libres (30 à 40 fl : encres, papiers, eaux, forêts, prairies, chemins, rails, accents, trace) qui se plaquent par-dessus le style en usage, la couleur mystère (10 fl : Capucine tire au hasard une couleur que tu ne possèdes pas), des enseignes de cartographie (35 à 60 fl : cimetières, villes, bars et cafés, commerces, lieux de culte, soins) qui dessinent leurs symboles sur les terres déjà cartographiées, lus dans les tuiles vectorielles sans requête réseau, et des éléments de terrain à prix moyen : lignes topographiques (150 fl, courbes de niveau générées depuis le modèle d'élévation Mapzen/AWS par maplibre-contour) et ombrage du relief (180 fl, estompage du DEM), des toponymes de la carte (noms des rues 120 fl, noms des quartiers et lieux-dits 90 fl : ils ne s'écrivent que sur les terres déjà cartographiées, le papier vierge garde ses secrets) et des polices de caractère pour les noms de lieux (Encre appuyée 100 fl, Encre penchée 90 fl, l'Encre droite reste celle de la Guilde ; familles Noto Sans des glyphes OpenFreeMap). Tout s'achète, se déplie et se replie à volonté.
- **Optique de Barnabé Rouquin** : une deuxième échoppe à trouver en marchant (marqueur bleu nuit « O »), tenue par l'opticien de la Guilde, semée elle aussi de façon déterministe et accostée sur une voie piétonne. Il y sont vendus : l'Instrument de triangulation (250 fl : sans lui, le bouton « 🔭 Visée » reste muet), les Jumelles de marine (180 fl : chaque visée porte 400 m plus loin), la Longue-vue de belvédère (450 fl : chaque visée porte 1 000 m plus loin, les deux se cumulent) et des boussoles de collection (marine 60 fl, céleste 90 fl, campagne 120 fl : la rose de la boussole de guilde change de dessin, la rose tournée reste celle de la Guilde).
- **Colporteur des chemins** : un marchand ambulant plus commun que les échoppes (une cellule de trouvailles sur six porte son poste), toujours accosté sur une voie piétonne, semé de façon déterministe (marqueur violet « $ », distance et direction dans le journal). Son nom varie au gré des cellules (Gédéon le colporteur, Mireille la mercière, Bastien le roulier, Ondine la brocanteuse...). C'est lui, ou une échoppe, qui rachète trophées et curiosités du sac, à portée de voix.
- **Fiches de cartographes** : dix fiches semées sur les terres déjà cartographiées comme les trouvailles, pastilles d'encre à initiale claire (une cellule sur dix, un exemplaire par arpenteur et par cartographe, accostées sur les chemins). Chacune ouvre l'histoire d'un grand nom du métier, d'Ératosthène à Marie Tharp en passant par al-Idrīsī, Mercator et les Cassini : époque, lieu et petite histoire, +15 XP par fiche retrouvée, le savoir ne se vend pas. La collection se relit dans le journal (bloc « 📇 Fiches de cartographes »).
- **Fragments de carte** : révéleront des zones non arpentées ; le mode en ligne à terme n'autorisera l'échange que de fragments découverts ou achetés soi-même.
- **Itinéraires de la Guilde** : depuis le journal, chaque commission et chaque rendez-vous de l'histoire peut recevoir un itinéraire, tracé en petits tirets d'encre noire comme sur une carte de pirates (elle ne se confond avec aucune route), visible même sur le papier vierge. Le chemin réel vient d'OSRM (profil piéton, serveur de secours), la ligne à vol d'oiseau en dernier recours. Une boussole (rose des vents) vit en bas à gauche de la carte.
- **Sauvegardes** : « 💾 Sauvegarde » exporte un fichier JSON (feuilles, commissions, trouvailles, visées, XP, florins) au nom de ton choix (le fichier devient guilde-cartographes-<nom>.json, le nom est proposé de nouveau au prochain export), « 📂 Charger » le relit : reprendre une progression sans rien perdre, ni perdre la première. Le fichier suffit à changer de téléphone.
- **Noms réels conservés**, habillage parchemin : papier `#F3EAD8`, encre `#2E2618`, accent vermillon `#A03027`. Typographie Cinzel + Cormorant.

## Lancer en local

Il faut servir les fichiers en HTTP (le service worker et la géolocalisation ne marchent pas en `file://`) :

```
cd ~\Documents\guilde-cartographes
python -m http.server 8000
```

puis ouvrir http://localhost:8000 (ou `npx serve .` si Node est installé). Internet requis (tuiles OpenFreeMap, CDN MapLibre, Google Fonts, Overpass, Nominatim, OSRM).

Astuce test : dans les outils de dev du navigateur, « Sensors > Location » permet de simuler des positions GPS pour voir les commissions s'activer en marchant virtuellement.

## Installer sur téléphone (PWA)

L'app est une PWA complète (manifest, icônes 192/512/maskable, service worker) : une fois le site publié en HTTPS (GitHub Pages par exemple), elle s'installe en deux gestes, sans passer par un magasin d'applications.

- **Android (Chrome)** : ouvrir le site, menu ⋮ puis « Installer l'app » (ou « Ajouter à l'écran d'accueil »). L'app s'ouvre en plein écran, sans barre d'adresse, avec son icône de rose des vents.
- **iPhone/iPad (Safari)** : ouvrir le site, bouton Partager (carré avec flèche), puis « Sur l'écran d'accueil ». C'est la seule voie sur iOS : Apple ne permet pas d'installer une app hors App Store, la PWA écran d'accueil en est l'équivalent officiel.
- **Ordinateur (Chrome/Edge)** : icône d'installation dans la barre d'adresse.

En mode installé, le service worker sert la coquille même hors connexion (les tuiles et requêtes Overpass exigent le réseau).

## En faire un APK Android

L'APK n'est pas nécessaire pour jouer (la PWA suffit), mais si une version Play Store ou un APK signé est voulu : le site étant en HTTPS, l'app est directement éligible à une Trusted Web Activity.

- **PWABuilder** (pwabuilder.com) : donner l'URL du site publié, télécharger le « Android package », un projet Android Studio complet avec l'APK signé générable. Signature à faire soi-même avant publication.
- **Bubblewrap** (Google) : `npm i -g @bubblewrap/cli && bubblewrap init --manifest https://.../manifest.webmanifest && bubblewrap build`. Exige le JDK et Android SDK.
- **Play Store** : publier le package généré (compte développeur Google à 25 USD, vérification de propriété du site via Digital Asset Links).
- **iOS** : pas d'APK possible ; la PWA écran d'accueil est la voie officielle, une version App Store exigerait un compte développeur Apple (99 USD/an) et un conteneur natif (WKWebView), ce qui n'apporte rien au jeu pour l'instant.

## Structure

- `index.html` : coquille de l'app (HUD, outils, volets : commissions, sac, légende, lettres, mini-jeux)
- `style.css` : charte parchemin complète (HUD, volets, PNJ, menu quêtes, sac, légende, sudoku, puzzle, croquis)
- `histoire.js` : contenu narratif (PNJ, chapitres, énigmes, catégories OSM)
- `mini-jeux.js` : les cinq mini-jeux jouables (sudoku généré unique, puzzle procédural, énigmes, croquis avec score de ressemblance, fresque urbaine sur le même moteur photo + tracé)
- `registre.js` : Registre de la cartographie (volet 📖 : histoire et concepts de la carte, d'Ératosthène à OpenStreetMap, triangulation expliquée)
- `commissions.js` : moteur (Overpass, génération des 3 commissions, proximité, menu des quêtes avec historique, sac de l'arpenteur, trouvailles de l'Atlas, butin des chemins, boutique de Capucine Rey, légende, histoire chapitre par chapitre, marqueurs)
- `script.js` : cur (carte MapLibre parchemin, brouillard-papier, GPS, vue subjective, triangulation au cap + altitude, habillage des styles achetés, lignes topographiques, ombrage, import de sauvegarde, HUD, persistance, API Core)
- `manifest.webmanifest` + `sw.js` + `icon.svg` + `icon-192.png` + `icon-512.png` + `icon-maskable-512.png` : PWA installable (Android, iOS, bureau)

## Publier sur GitHub Pages

```
cd ~\Documents\guilde-cartographes
git init
git add .
git commit -m "v0.2 : menu des quêtes, légende, PWA installable téléphone (icônes PNG, meta iOS)"
git branch -M main
git remote add origin https://github.com/Benjamin-Meslin/guilde-cartographes.git
git push -u origin main
```

Puis sur GitHub : Settings > Pages > Source : Deploy from a branch > `main` / root. L'app est servie sur `https://benjamin-meslin.github.io/guilde-cartographes/`.

## Feuille de route

- **v0 (fait)** : socle exploration (brouillard-papier persistant, GPS, HUD de guilde, PWA)
- **v0.1 (fait)** : histoire en 7 chapitres avec PNJ caractérisés, 6 commissions, POI Overpass, journal, XP et florins
- **v0.2 (fait)** : menu des quêtes (principale/secondaires/accomplies avec historique), légende dépliante de la carte, PWA installable sur téléphone (icônes PNG 192/512/maskable, meta iOS), PWA vers APK documenté
- **v0.2.1 (fait)** : recherche de commissions visible dans le journal (état en cours, bouton désactivé, message de résultat), serveur Overpass de secours, destinations des commissions pré-cartographiées même hors territoire découvert (encre de la Guilde, sans XP)
- **v0.2.2 (fait)** : itinéraires en petits tirets vers commissions et rendez-vous de l'histoire (OSRM piéton + secours, ligne à vol d'oiseau en dernier recours, visible même sur papier vierge), boussole de guilde (rose des vents, remise au nord)
- **v0.2.3 (fait)** : un seul bouton « 📜 Commissions » ouvre le journal (quêtes, commissions, sac), sac de l'arpenteur (trophées remportés en mission, revente à la Guilde), fresque urbaine (mini-jeu graffiti : photo + reproduction au doigt, sans POI, proposée en ville via Nominatim), troisième serveur Overpass de secours
- **v0.2.4 (fait)** : vue subjective (la carte suit le regard via la boussole du téléphone, bouton « 🧭 Regard »), trouvailles de l'Atlas (8 gemmes et reliques uniques, visibles seulement sur terres cartographiées), itinéraire en encre noire, messages de panne de la Guilde (grève ou sieste des employés)
- **v0.2.5 (fait)** : triangulation (trois visées au cap et à l'altitude révèlent la zone au centre du triangle), import de sauvegarde (« 📂 Charger » remplace « Repartir de zéro »), cascade Overpass élargie à 5 serveurs avec relance automatique, butin des chemins (pièces, coffres, curiosités revendables), boutique de Capucine (styles de cartographie, couleurs, lignes topographiques, ombrage)
- **v0.2.6 (fait)** : regard plus lisible (cône de vision + aiguille d'encre sur le marqueur du joueur, la pointe donne le sens exact du regard)
- **v0.2.7 (fait)** : accostage piéton, les trouvailles et le butin sont posés sur les voies accessibles aux piétons des tuiles vectorielles (aucune requête réseau, ajustement mémorisé dans la sauvegarde, les cellules sans chemin ne reçoivent rien)
- **v0.2.8 (fait)** : échoppe de Capucine Rey à trouver en marchant (un lieu déterministe par secteur, plus de bouton boutique), 24 couleurs libres et couleur mystère à 10 fl, enseignes de cartographie achetables (POI dessinés depuis les tuiles : cimetières, villes, bars, commerces, cultes, soins), commissions consultables à distance dans le journal (distance, direction cardinale, itinéraire) et recherche élargie par paliers 1,5/6/20 km, correctif du cône de vision (pivot mal positionné et rotation doublée en vue subjective)
- **v0.2.9 (fait)** : la visée de triangulation se mérite (le rayon ne se trace qu'après une photo du paysage, au cap du moment de la photo), attribution des sources remontée en haut à droite de la carte, habillée parchemin et accessible
- **v0.2.10 (fait)** : les marqueurs de la Guilde ne dévoilent plus le terrain autour d'eux (des points sur le papier vierge, l'arpentage reste la seule voie de l'encre), flèche du regard retirée (le marqueur reste un point, cap lissé contre les rotations fantômes à l'arrêt), Registre de la cartographie (volet 📖 : histoire de la carte et explication de la triangulation, d'Ératosthène à OpenStreetMap)
- **v0.2.11 (fait)** : halo de vision restauré en vue subjective : le cône de fanal reprend sa place devant le marqueur du joueur, seule l'aiguille d'encre reste retirée
- **v0.2.12 (fait)** : optique de Barnabé Rouquin, deuxième échoppe à trouver en marchant (marqueur « O ») : l'Instrument de triangulation s'y achète (le bouton 🔭 Visée attend l'instrument), les jumelles et la longue-vue étendent la portée des visées, et les boussoles de collection changent la rose de la boussole de guilde
- **v0.2.13 (fait)** : pastille d'info des sources dans l'en-tête, sous le titre, dans la ligne du rang et de l'XP (un tap la déroule sous la ligne), la barre d'expérience reprend toute la largeur
- **v0.2.14 (fait)** : fiches de cartographes à trouver en marchant (dix grands noms, d'Ératosthène à Marie Tharp : pastilles d'encre sur les terres cartographiées, une cellule sur dix, +15 XP par fiche, l'histoire s'ouvre au ramassage, la collection se relit dans le journal)
- **v0.2.15 (fait)** : la pastille d'info des sources descend sous tout le bloc de la Guilde (titre, rang, XP, florins, encre) sur sa propre ligne, le carton des sources se déroule sous la pastille : elle ne passe derrière rien
- **v0.2.16 (fait)** : une seule pastille des sources : l'attribution par défaut de MapLibre (le doublon en bas à droite) est retirée, seule reste celle de l'en-tête de la Guilde
- **v0.2.17 (fait)** : le regard se fait plus juste : en marchant, le cap GPS recalle la boussole qui dérive (10 % par fix au-delà de 12° d'écart), lissage adaptatif (fort au frémissement, léger au vrai mouvement de tête), rotation courte à 120 ms sans effet élastique, et la carte se penche vers l'horizon (pitch 3D) en mode regard ; la visée équilibre enfin optique et altitude : jumelles et longue-vue ajoutent leurs mètres à plat ET amplifient le gain d'altitude (×1,5 et ×2, cumulables ×3)
- **v0.2.18 (fait)** : une triangulation réussie affiche un carton de célébration au-dessus de la carte et paie son savoir en XP : un XP par hectare du territoire révélé par le cœur du triangle
- **v0.2.19 (fait)** : le sac devient un vrai inventaire : une place par type d'objet (le ×N regroupé n'en prend qu'une), huit places au départ, extension de +4 places chez Capucine (80 fl, répétable) ; sac plein : la curiosité reste au sol visible, le trophée de commission est retenu par le PNJ et rejoint le sac à la première place libre ; le coffre aux trésors, sous-onglet du sac, ne prend pas de place : trouvailles de l'Atlas et fiches de cartographes s'y accumulent en badges, illimités
- **v0.2.20 (fait)** : chaque fin de commission affiche son verdict en carton : « Mission réussie ! » avec le détail des gains (et le pourcentage du croquis ou de la fresque au-dessus du seuil), « Mission échouée » en liseré rouge braise avec le pourcentage rendu quand le mini-jeu en donne un ; la mission ratée reste réessayable
- **v0.2.21 (fait)** : un clic sur un marqueur de la carte ouvre une infobulle parchemin qui donne son nom et son rôle (commission et son type, rendez-vous de l'histoire, échoppe de Capucine, optique de Barnabé, trouvaille et sa valeur, pièce, coffre, curiosité, fiche de cartographe), sans rouvrir la légende à chaque fois ; la main du cartographe s'ouvre au survol des marqueurs
- **v0.2.22 (fait)** : la vente se tient chez un marchand à portée de voix (échoppe de Capucine, optique de Barnabé ou colporteur des chemins, un marchand ambulant plus commun que les échoppes, semé de façon déterministe sur les voies piétonnes, marqueur violet « $ », noms variés : Gédéon le colporteur, Mireille la mercière...) ; l'export de sauvegarde se nomme : guilde-cartographes-<nom>.json, le nom est proposé de nouveau au prochain export
- **v0.2.23 (fait)** : le halo du regard compense la rotation de la carte et revient toujours pointer vers le haut de l'écran ; les commissions restent à portée de pas (2 km d'abord, élargissement seulement si le rayon n'a rien rapporté, jamais deux au même endroit) ; le butin non collectionnable repousse un jour après la cueillette ; le croquis gagne feutre, marqueur et bombe aérosol ; la carte déchirée correspond enfin à son modèle ; vente de loin par dragon voyageur (−20 %) ou dragon de compagnie (1000 fl, plus aucun péage) ; une trouvaille vendue se rachète 50 % plus cher
- **v0.2.24 (fait)** : l'histoire s'allonge (seize quêtes, deux à trois par chapitre, journal groupé par entêtes de chapitre avec quêtes voilées) ; toponymes achetables chez Capucine (noms des rues et des quartiers, écrits seulement sur les terres déjà cartographiées) ; polices de caractère achetables pour les noms de lieux (Encre appuyée, Encre penchée, familles Noto Sans des glyphes OpenFreeMap)
- **v0.2.25 (fait)** : abandon de commission depuis le journal (sans pénalité, l'itinéraire lié s'efface, la Guilde en cherche aussitôt une autre en repartant du rayon de pas) ; recommencer l'histoire principale (bouton du journal, confirmation en deux clics, seule l'histoire est remise à zéro : XP, florins, rang, sac, boutique et commissions restent)
- **v0.2.26 (fait)** : le colporteur des chemins ouvre sa besace (clic sur son marqueur $ ou bouton du journal, à portée de voix 150 m) : il rachète toujours le sac et vend quatre consommables (sifflet d'appel : la Guilde cherche aussitôt une commission ; encre révélatrice : 400 m de terrain neufs ; galette de route : double les XP de la prochaine mission ; cirage de bottes : cueillette élargie à 60 m pendant 30 minutes, cumulable) et un élément cartographique mystère tiré au sort (couleur, enseigne, toponyme ou police jamais possédée, jamais un style complet ni un article de plus de 100 fl), le tout à prix variables de 5 à 20 florins à chaque ouverture ; les consommables s'utilisent depuis le sac
- **v0.3** : fragments qui révèlent des zones, prime hebdomadaire, et pour le mode alliance en ligne : triangulation d'équipe synchronisée (plusieurs arpenteurs photographient des visées depuis des points différents, la triangulation se valide à plusieurs sur la carte d'alliance), boutiques de cartes d'alliance (vendre de beaux PNG : emprise de territoire choisie, contours dans un style achetable, espaces non découverts affichés comme tels, blanc ou dans un style de territoire non découvert lui aussi achetable, sans jamais révéler automatiquement le terrain), pigeon voyageur (vraie messagerie relative à la distance : 1 à 5 jours de vol selon l'éloignement au moment de l'envoi, messages et échanges/ventes à 10 fl, gratuit entre membres d'une même alliance) et alliances (cotisation élevée, territoires explorés partagés entre membres)
- **v0.4** : charte finalisée (symboles de guilde, ornements, habillage complet des marqueurs)
- **v1** : mode en ligne (comptes, groupes d'amis, échange de fragments par rencontre), package APK si demandé

## Attributions

Données cartographiques © OpenStreetMap contributors. Tuiles vectorielles OpenFreeMap. Bibliothèque MapLibre GL JS. POI et géocodage : serveurs Overpass et Nominatim (OpenStreetMap). Itinéraires : OSRM (FOSSGIS). Modèle d'élévation Mapzen (tuiles terrarium hébergées par AWS), courbes de niveau par maplibre-contour.
