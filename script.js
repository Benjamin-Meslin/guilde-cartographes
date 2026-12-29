/* La Guilde des Cartographes, v0.1.
 * Cur : carte parchemin (OpenFreeMap + MapLibre), brouillard-papier, GPS, HUD de guilde,
 * persistance, API Core partagée avec le moteur de commissions (commissions.js).
 * v0.2.5 : triangulation (visées au cap + altitude), import de sauvegarde,
 * habillage achetable (palettes, couleurs, courbes de niveau, ombrage).
 * v0.2.37 : marqueurs personnels (croix noire, maison) posés d'un appui long
 * sur la carte, effacés ou rejoints par itinéraire au clic, persistés.
 * v0.2.38 : les honneurs de la Guilde, promotions dotées en florins et dons
 * d'optique par rang, rétrocharge au boot, sceaux et privilèges de terrain.
 * v0.2.46 : l'Herbier de la Guilde (naturaliste.js) persiste ses planches
 * et la lettre de créance Pl@ntNet dans le champ naturaliste de la
 * sauvegarde et des exports (champ additif, comme commissions).
 * v0.2.48 : le Cabinet du naturaliste attend le livre 2 : tant qu'il ne
 * se dit pas disponible, le bouton 🌿 Herbier reste caché (la sauvegarde
 * de l'herbier continue de voyager, rien ne se perd).
 * v0.2.49 : la carte de la végétation. Les stations ✿ référencées par le
 * Cabinet (role « plante ») se peignent en vert sur la carte, cercle et
 * lettre à l'encre, dans le style initial comme après chaque changement
 * de palette.
 * v0.2.50 : le Carnet de croquis (carnet.js) persiste ses pages (photo
 * et tracé des croquis réussis) dans le champ carnet de la sauvegarde
 * et des exports (champ additif, comme naturaliste).
 * v0.2.56 : le tournant du récit. La quête qui clôt le premier livre
 * appelle Core.ouvrirLivre(2) : la bascule voyage dans la sauvegarde
 * (champ livre), la voie des naturalistes prolonge l'échelle des rangs
 * par-dessus le Grand Maître (Cueilleur des chemins à Grand Maître
 * naturaliste, dotations versées, XP déjà gagnée rattrapée d'un coup).
 * v0.2.59 : la graineterie de Timothée Sauvage. Le clic sur son
 * marqueur G (second livre seulement) ouvre son dialogue, comme chez
 * Capucine et Barnabé (garde de distance inchangée).
 * v0.2.73 : le Nuage de la Guilde (nuage.js). Quand une session de compte
 * vit, chaque sauvegarde locale part aussi dans la base (table
 * sauvegardes, une ligne par arpenteur, RLS : personne d'autre ne la
 * lit), au plus une copie par minute ; au démarrage, si le nuage garde
 * une copie PLUS RÉCENTE que l'appareil (ou que l'appareil repart de
 * zéro), le jeu propose de la reprendre. Vider les données du site ne
 * perd plus rien : le compte garde l'avance (incident du 2026-12-26 :
 * histoire, styles et collectionnables perdus au « Effacer et
 * réinitialiser », l'export manuel était le seul filet).
 * v0.2.75 : la Guilde rend ses dons. Un rang déjà versé ne se repaie
 * jamais, mais un don manquant se réapplique au boot et à l'import
 * (restitutions) : la rose des vents du rang Arpenteur, perdue au
 * chargement d'un parchemin qui disait le rang versé sans emporter le
 * don, revient d'elle-même. Un don de rang versé ne se perd jamais.
 * v0.2.76 : l'import persiste lui-même son paquet. L'ancien chemin
 * appelait sauver(), qui relisait l'état des modules (Commissions,
 * Naturaliste, Carnet) initialisés au démarrage d'AVANT l'import :
 * leur état périmé écrasait commissions, naturaliste et carnet tout
 * juste importés (chapitres, boutique, trouvailes, inventaire et
 * pages partaient en fumée ; seuls les dons de rang revenaient, par
 * la restitution). persisterImport écrit le paquet importé tel quel,
 * les modules l'adoptent à leur init au rechargement qui suit.
 * v0.2.84 : la part cartographiée de l'alliance. Chaque feuille
 * NOUVELLE marchée posée par un arpenteur membre d'une alliance
 * verse un demi-florin à la Caisse commune, même hors expédition
 * (le papier pré-cartographié de la Guilde ne compte jamais) : le
 * GPS fix annonce les CLÉS de ses feuilles à
 * ALLIANCE.partagerFeuilles (garde défensive si le module manque),
 * le serveur dédoublonne par alliance et bank les demi-florins.
 * v0.2.85 : l'Atlas partagé. Pendant une expédition de l'alliance,
 * les feuilles nouvelles des membres rejoignent l'atlas commun :
 * le troisième ensemble feuillesAlliance lève le brouillard comme
 * le papier de la Guilde, sans payer la prime ni la part, et
 * l'atlas des autres se tire en pages de 5000 (cadence d'une
 * minute) pour absorber leurs cartes sans jamais y contribuer.
 * v0.2.87 : la carte des fresques. Chaque graffiti rendu à la
 * Guilde se dresse en pastille ✎ rose aérosol là où l'arpenteur
 * l'a photographié (patron des stations ✿ du Cabinet du
 * naturaliste) : le rôle "fresque" rejoint les listes des couches
 * marqueurs, la position vit dans la page du carnet.
 * v0.2.110 : le brouillard tient le dézoom (bug d'affichage
 * rapporté par Benjamin le 2026-12-27 : « quand on dézoom, les
 * feuilles non découvertes s'effacent un peu de temps laissant
 * apparaître le territoire en dessous »). Le voile de papier
 * vierge ne se redessinait qu'à la fin du geste (moveend) : au
 * dézoom, le cadre grandit bien plus vite que la marge de 10 %
 * du dernier dessin, la couronne de territoire nouvelle restait
 * sans papier jusqu'à la fin du geste. Le voile se régénère
 * maintenant à CHAQUE image (carte.on("move") : quelques
 * centaines d'anneaux au pire, une image y suffit) et la marge
 * passe de 10 à 30 % pour couvrir le battement de retard de
 * l'image précédente ; moveend garde ses autres métiers
 * (enseignes, grille, commissions).
 * v0.2.111 « La Cartothèque » : le bouton 🖼 de la colonne Guilde
 * grave le cadre actuel en belle feuille PNG : une seconde carte
 * MapLibre cachée rejoue l'habillage en usage, le voile couvre les
 * terres non découvertes (blanc franc, ou hachures de papier
 * d'inexploré acheté chez Capucine), et le cartouche signe la
 * feuille : titre, date et sceau de l'arpenteur, avec
 * l'attribution OpenStreetMap qu'OpenDbL exige.
 * v0.2.112 « La carte te rejoint » : le GPS démarrait déjà tout seul
 * à l'ouverture, mais seul le bouton Localiser ramenait la vue sur
 * l'arpenteur ; le premier fix de la session recentre maintenant
 * la carte d'elle-même (les suivants déplacent le marqueur, le
 * bouton garde son métier).
 * v0.2.114 « La Cartothèque de l'alliance » : la feuille gravée
 * peut rejoindre la Cartothèque COLLECTIVE : après le partage ou
 * le téléchargement, l'arpenteur propose son PNG (titre demandé),
 * le dépôt part au bucket Supabase « cartes » et l'Archiviste ou
 * le Cartothécaire de l'alliance l'expose dans la galerie ; le
 * Négociateur fixe le prix, le Diplomate vend et achète au Marché.
 * v0.2.116 : LA TRIANGULATION D'ÉQUIPE (LES FAISCEAUX) : la photo
 * n'ouvre plus une LIGNE mais un FAISCEAU (secteur de 60 degrés,
 * demi-ouverture 30, rayon = portée de l'optique) : le recoupement
 * des faisceaux dessine la zone, solo comme en équipe. Le solo garde
 * ses trois visées et recoupe les secteurs (Sutherland-Hodgman,
 * aire minimale 15000 m2, cœur au centroïde, rayon plafonné
 * à 400 m) ; viserEquipe pose le faisceau au grand livre de
 * l'alliance, où deux arpenteurs différents suffisent à valider.
 * v0.2.117 : le Cabinet garde un double de ses planches. Incident du
 * 2026-12-28 : l'import (le dossier Charger) et la reprise du Nuage
 * (même chemin, chargerContenuSauvegarde) ÉCRASAIENT le champ
 * naturaliste par celui du paquet, même absent : un appareil sans
 * herbier vidait l'herbier de l'appareil qui en avait un. La fusion
 * remplace l'écrasement : fusionnerNaturaliste réunit le paquet
 * entrant à l'herbier vivant (union des planches par espèce, la
 * lettre entrante gagne, stations dédoublonnées à moins de 10 m
 * pour une même espèce), puis window.NATURALISTE.absorber
 * synchronise le module vivant ; naturaliste.js garde en outre un
 * double local relu à l'init (voir son en-tête).
 * v0.2.119 : le faisceau vise juste. Incident du 2026-12-28 (rapport
 * MOBILE de Benjamin : « Le faisceau de triangulation est tracé
 * dans le sens inverse à la direction de la photo »). Le cap est un
 * AZIMUT (0 = nord, sens horaire) : en plan local (x = est, y =
 * nord), l'axe pointe vers (sin cap, cos cap). Le peintre du
 * solo suivait la convention des angles mathématiques (cos, sin :
 * 0 = est, antihoraire) : le secteur se peignait au cap miroir
 * (90 - cap), la photo regardait l'est quand l'arpenteur visait le
 * nord. L'axe prend (sin, cos) et le parcours de l'arc repart du
 * bord droit (i de 6 à -6) pour garder le sens trigonométrique du
 * polygone, la découpe de demi-plans garde l'intérieur à gauche
 * des côtés.
 * v0.2.121 : LES SIGNATURES DE CAPUCINE. Demande de Benjamin du
 * 2026-12-28 : « Il faut des styles cartographiques vraiment
 * originaux chez Capucines, un peu dans le style de carte de jeu
 * vidéo, sans pour autant imiter à la perfection des styles de
 * cartes de jeu vidéo déjà existants (pour éviter les problèmes
 * juridiques). Il faut de l'originalité, une vraie différence
 * entre les styles pas juste des variations de teintes. » Réponse :
 * un MOTEUR DE SIGNATURES. Chaque atlas signe sa carte d'une
 * TECHNIQUE : trame du papier (surcouche motif-papier sur un
 * polygone monde), grain de forêt et d'eau (fill-pattern sur les
 * calques de terrain), double trait des routes (calque
 * routes-casing sous les mineures), motif du voile (le brouillard
 * prend le patron de l'atlas, comme le papier-inexplorer de la
 * v0.2.111 à l'export). Les motifs se peignent au runtime sur
 * canvas 24x24 : scanlines, pixels, quadrillage, damier,
 * hachures, lignes, points, camo, feuillage, cuisés depuis la
 * palette composée, posés en images préfixées « sig- » ; le
 * renderer peut les réclamer (styleimagemissing les repeint).
 * majRenduStyle repart de RENDU_DEFAUT puis recouvre : chaque
 * bascule réinitialise (la grille or du Grand Maître ne survit
 * plus à un passage vers l'Atlas sidéral, qui n'en dit rien).
 * Juridique : pixels, scanlines, blueprint et eau-forte sont des
 * GENRES libres ; aucun nom ni motif copié d'un jeu réel, aucun
 * nom de jeu réel au catalogue.
 * v0.2.122 : LA VAGUE 2 DES STYLES. Benjamin a accepté la vague 1
 * et lance la vague 2 : l'Aquarelle de l'Écolier et l'Atlas du
 * Conteur rejoignent le catalogue. Quatre peintres de plus au
 * moteur : grain (mouchetis d'encre diluée), taches (blobs
 * d'aquarelle à coordonnées fixes), ondes (lignes d'eau
 * onduleuses), plateau (grille de plateau, carreaux plus larges
 * que le quadrillage). FIX LATENT : RENDU_DEFAUT gagne line-blur 0
 * sur chemins, rails, routes-mineures, routes-majeures et
 * autoroutes — sans lui, le flou délavé de l'Aquarelle survivrait
 * au retour parchemin (le merge de majRenduStyle ne réinitialise
 * que ce que RENDU_DEFAUT couvre).
 * v0.2.123 : LE FOND SIDÉRAL. Demande de Benjamin du 2026-12-28 :
 * « il faut que le fond de carte qui est actuellement blanc soit
 * noir dans l'atlas sf (atlas sidéral) ». Le calque fond suit la
 * clé papier de la palette (#E8ECF2, un blanc bleuté, d'où le
 * blanc) ; le rendu de l'Atlas sidéral règle désormais son propre
 * fond noir #0A0E14 (le trace de sa palette), posé par
 * majRenduStyle APRÈS majPalette : il gagne. AUCUN fix
 * RENDU_DEFAUT : PROPRIETES_HABILLAGE re-pose le fond à CHAQUE
 * habillage, le retour parchemin et les autres atlas se rangent
 * tout seuls (le noir ne survit ni au parchemin ni au style
 * suivant).
 * v0.2.124 : LE CIEL SIDÉRAL. Demande de Benjamin du 2026-12-28 :
 * « tant qu'à faire, est ce possible d'ajouter des points blancs
 * pour créer un effet étoiles sur le fond noir (il faut qu'ils
 * soient répartis aléatoirement, comme les étoiles dans le ciel) ».
 * Le fond devient une CINQUIÈME FENTE du moteur de signatures
 * (papier, foret, eau, brouillard, fond) : sa propriété est
 * background-pattern et le retour propre est déjà celui du moteur
 * (une fente absente de la signature RETIRE son pattern à chaque
 * bascule). Le quatorzième peintre, etoiles, pose des points de
 * phosphore à coordonnées FIXES sur le carreau 24x24 (patron du
 * grain : le carreau doit se répéter sans couture, l'irrégularité
 * du ciel se peint à la main) ; le carreau se peint OPAQUE au
 * trace (le noir : un background-pattern peut couvrir la couleur
 * du calque, le noir voyage avec ses étoiles) et les étoiles
 * brillent au papier de la palette.
 * v0.2.125 : LA NUIT SANS COUTURE. Demande de Benjamin du
 * 2026-12-29 : « il faut que les points étoilés soient que sur
 * le fond noir et soient plus aléatoire, pas la répétition
 * d'un schéma ». La v0.2.124 semait quinze étoiles à la main
 * sur un carreau 24x24 : le carreau revenait tous les 24 pixels
 * (12 à l'écran), l'oeil lisait le schéma. Le peintre etoiles
 * passe à un GRAND carreau 512x512 semé d'environ 350 étoiles
 * par un générateur déterministe (LCG seedé en dur, jamais
 * Math.random : la nuit est aléatoire pour l'oeil, identique
 * pour tous les arpenteurs et rejouable par le harnais), les
 * rayons (0.4 à 1.7) et les éclats (0.35 à 1) varient à chaque
 * étoile : la répétition tous les 512 pixels (256 à l'écran)
 * devient indétectable, aucun schéma ne se lit. Les autres
 * peintres gardent leur carreau 24x24 ; le peintre reste
 * réservé à la fente fond de la signature sidérale (le seul
 * atlas à la référencer), le carreau reste OPAQUE au trace et
 * le fond noir #0A0E14 reste le secours sans canvas.
 * v0.2.126 : LE MARCHÉ VEND DES CARTES. Demande de Benjamin du
 * 2026-12-29 : « passons à la suite », arbitrée le même jour :
 * la vente individuelle d'arpenteur à arpenteur, entre AMIS LIÉS
 * seulement, et la carte achetée devient un TROPHÉE exposé dans
 * la Cartothèque de la Guilde de l'acheteur, téléchargeable en
 * PNG. La gravure d'une feuille propose la mise en vente après
 * la proposition à l'alliance (titre, prix 1 à 10 000 fl) ; le
 * bouton 🖼 ouvre la Cartothèque : les trophées s'y exposent,
 * sinon la gravure reprend comme avant.
 * v0.2.127 : L'ATELIER DE LA CARTOTHÈQUE. Demande de Benjamin du
 * 2026-12-29 : plus de tracé au doigt pour la Cartothèque ; une vraie
 * page de composition (cartotheque.html + cartotheque.js, patron
 * QuestMap) choisit l'emprise d'un lieu par son nom (Nominatim),
 * la détourre en île (contour du lieu, par défaut) ou en tampon de
 * chasse et règle de l'arpenteur (ces deux détourés se vendent chez
 * Capucine) ; le hors-emprise reste masqué et l'inexploré ne se
 * révèle jamais (le brouillard du grand livre voile l'emprise).
 * La mise en page se règle en direct : titre obligatoire, flèche du
 * nord, barre d'échelle, légende, easter egg du serpent de mer. La
 * feuille gravée revient à la Guilde (gc-feuille-composee) et
 * reprend le flux des propositions : alliance (v0.2.114) puis
 * Marché (v0.2.126).
 * v0.2.128 : LE TUTORIEL DE LA GUILDE. Demande de Benjamin du
 * 2026-12-29 : à la première ouverture, un accueil explique le
 * concept de la Guilde (le monde réel est la carte, l'encre se
 * pose en marchant) et propose la visite guidée ou de la passer ;
 * le tutoriel interactif met en surbrillance chaque élément de
 * l'appli, un par un (tutoriel.js, module autonome ES5), et
 * l'onglet qui remplace le Guide la rejoue quand l'arpenteur
 * veut.
 */
"use strict";

(function () {
  // ---------- Palette parchemin ----------
  var ENC = {
    papier: "#F3EAD8",
    papierVierge: "#EFE6D0",
    viergeTrait: "#D9CBAB",
    encre: "#2E2618",
    foret: "#8A9A5B",
    herbe: "#A9B26A",
    parc: "#A3B06B",
    ferme: "#D8C68F",
    residentiel: "#EAE0C8",
    eau: "#7FA8C9",
    route: "#C08A3E",
    chemin: "#B08A4F",
    routeMajeure: "#8A5A2B",
    autoroute: "#7A4218",
    rail: "#8A7A5B",
    batiment: "#D9C7A9",
    accent: "#A03027",
    trace: "#1A1408" // itinéraire : encre noire, ne se confond avec aucune route
  };

  var TUILES_URL = "https://tiles.openfreemap.org/planet";
  var GLYPHS_URL = "https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf";

  // ---------- Enseignes POI achetables chez Capucine ----------
  // Dessinées depuis les tuiles vectorielles déjà chargées (querySourceFeatures,
  // zéro requête réseau). Glyphes : lettres et caractères sûrs en Noto Sans
  // uniquement (pas d'emoji, les pbf OpenFreeMap ne les portent pas).
  var ENSEIGNES_POI = {
    cimetieres: { sourceLayer: "poi", classes: ["cemetery"], lettres: { parchemin: "†", fantasy: "†", sf: "†", urbain: "†", militaire: "‡", western: "†", nature: "†" }, couleur: "#6E5E7E", nom: "Cimetières" },
    villes: { sourceLayer: "place", classes: ["city", "town", "village", "hamlet"], lettres: { parchemin: "V", fantasy: "V", sf: "V", urbain: "V", militaire: "V", western: "V", nature: "V" }, couleur: "#8A6A2E", nom: "Villes et villages" },
    bars: { sourceLayer: "poi", classes: ["bar", "beer", "cafe"], lettres: { parchemin: "B", fantasy: "B", sf: "B", urbain: "B", militaire: "B", western: "B", nature: "B" }, couleur: "#8A3A2B", nom: "Bars et cafés" },
    commerces: { sourceLayer: "poi", classes: ["shop", "grocery", "bakery", "alcohol_shop", "clothing_store"], lettres: { parchemin: "C", fantasy: "C", sf: "C", urbain: "C", militaire: "C", western: "C", nature: "C" }, couleur: "#4A7A3A", nom: "Commerces" },
    cultes: { sourceLayer: "poi", classes: ["place_of_worship"], lettres: { parchemin: "‡", fantasy: "‡", sf: "‡", urbain: "‡", militaire: "‡", western: "‡", nature: "‡" }, couleur: "#5A5A8A", nom: "Lieux de culte" },
    sante: { sourceLayer: "poi", classes: ["hospital", "pharmacy", "doctors", "dentist"], lettres: { parchemin: "+", fantasy: "+", sf: "+", urbain: "+", militaire: "+", western: "+", nature: "+" }, couleur: "#B03A3A", nom: "Soins et pharmacies" },
    // Enseignes thématiques (v0.2.27) : une par style, posées comme les
    // autres sur n'importe quelle carte déjà cartographiée.
    auberges: { sourceLayer: "poi", classes: ["hotel", "hostel", "restaurant", "fast_food"], lettres: { parchemin: "A", fantasy: "A", sf: "A", urbain: "A", militaire: "A", western: "A", nature: "A" }, couleur: "#A8784A", nom: "Auberges et restaurants" },
    chateaux: { sourceLayer: "poi", classes: ["castle", "monument", "memorial", "artwork"], lettres: { parchemin: "T", fantasy: "T", sf: "T", urbain: "T", militaire: "T", western: "T", nature: "T" }, couleur: "#7A6A9A", nom: "Châteaux et monuments" },
    savoirs: { sourceLayer: "poi", classes: ["library", "school", "university"], lettres: { parchemin: "S", fantasy: "S", sf: "S", urbain: "S", militaire: "S", western: "S", nature: "S" }, couleur: "#3A6A9A", nom: "Savoirs" },
    mairies: { sourceLayer: "poi", classes: ["townhall", "post"], lettres: { parchemin: "M", fantasy: "M", sf: "M", urbain: "M", militaire: "M", western: "M", nature: "M" }, couleur: "#8A6A3A", nom: "Mairies et postes" },
    gardes: { sourceLayer: "poi", classes: ["police", "fire_station"], lettres: { parchemin: "G", fantasy: "G", sf: "G", urbain: "G", militaire: "G", western: "G", nature: "G" }, couleur: "#B04A3A", nom: "Gardes et secours" },
    banques: { sourceLayer: "poi", classes: ["bank", "atm"], lettres: { parchemin: "D", fantasy: "D", sf: "D", urbain: "D", militaire: "D", western: "D", nature: "D" }, couleur: "#6A8A4A", nom: "Banques" },
    sommets: { sourceLayer: "mountain_peak", classes: ["peak", "volcano"], lettres: { parchemin: "▲", fantasy: "▲", sf: "▲", urbain: "▲", militaire: "▲", western: "▲", nature: "▲" }, couleur: "#8A8A8A", nom: "Sommets" }
  };

  // ---------- Style de carte parchemin ----------
  var STYLE = {
    version: 8,
    glyphs: GLYPHS_URL,
    sources: {
      openmaptiles: { type: "vector", url: TUILES_URL },
      brouillard: {
        type: "geojson",
        data: { type: "FeatureCollection", features: [] }
      },
      commissions: {
        type: "geojson",
        data: { type: "FeatureCollection", features: [] }
      },
      trouvailles: {
        type: "geojson",
        data: { type: "FeatureCollection", features: [] }
      },
      triangulation: {
        type: "geojson",
        data: { type: "FeatureCollection", features: [] }
      },
      itineraire: {
        type: "geojson",
        data: { type: "FeatureCollection", features: [] }
      },
      enseignes: {
        type: "geojson",
        data: { type: "FeatureCollection", features: [] }
      },
      // v0.2.121 : le monde entier en un polygone, pour la surcouche
      // de trame du papier signée par les atlas (motif-papier).
      "motif-monde": {
        type: "geojson",
        data: {
          type: "Feature",
          properties: {},
          geometry: { type: "Polygon", coordinates: [[[-180, -85], [-180, 85], [180, 85], [180, -85], [-180, -85]]] }
        }
      }
    },
    layers: [
      { id: "fond", type: "background", paint: { "background-color": ENC.papier } },

      // v0.2.121 : la surcouche de signature. Un seul polygone (le
      // monde) tramé du motif de papier de l'atlas en usage ;
      // transparente au parchemin, visible dès qu'un atlas signe
      // son écran. Le fill-pattern se pose par majSignatureStyle.
      { id: "motif-papier", type: "fill", source: "motif-monde",
        layout: { visibility: "none" },
        paint: { "fill-color": "rgba(0,0,0,0)" } },

      { id: "foret", type: "fill", source: "openmaptiles", "source-layer": "landcover",
        filter: ["==", ["get", "class"], "wood"],
        paint: { "fill-color": ENC.foret, "fill-opacity": 0.55 } },
      { id: "herbe", type: "fill", source: "openmaptiles", "source-layer": "landcover",
        filter: ["==", ["get", "class"], "grass"],
        paint: { "fill-color": ENC.herbe, "fill-opacity": 0.45 } },

      { id: "parc", type: "fill", source: "openmaptiles", "source-layer": "landuse",
        filter: ["match", ["get", "class"], ["park", "grass", "cemetery"], true, false],
        paint: { "fill-color": ENC.parc, "fill-opacity": 0.45 } },
      { id: "fermes", type: "fill", source: "openmaptiles", "source-layer": "landuse",
        filter: ["==", ["get", "class"], "farmland"],
        paint: { "fill-color": ENC.ferme, "fill-opacity": 0.5 } },
      { id: "residentiel", type: "fill", source: "openmaptiles", "source-layer": "landuse",
        filter: ["==", ["get", "class"], "residential"],
        paint: { "fill-color": ENC.residentiel, "fill-opacity": 0.7 } },

      { id: "eau", type: "fill", source: "openmaptiles", "source-layer": "water",
        paint: { "fill-color": ENC.eau } },
      { id: "cours-deau", type: "line", source: "openmaptiles", "source-layer": "waterway",
        paint: { "line-color": ENC.eau, "line-width": ["interpolate", ["linear"], ["zoom"], 10, 0.6, 16, 2] } },

      { id: "batiments", type: "fill", source: "openmaptiles", "source-layer": "building",
        minzoom: 14,
        paint: { "fill-color": ENC.batiment, "fill-opacity": 0.9, "fill-outline-color": "rgba(46,38,24,0.15)" } },

      { id: "chemins", type: "line", source: "openmaptiles", "source-layer": "transportation",
        filter: ["match", ["get", "class"], ["path", "track"], true, false],
        paint: { "line-color": ENC.chemin, "line-dasharray": [2, 1.5],
                 "line-width": ["interpolate", ["linear"], ["zoom"], 13, 0.5, 17, 2] } },
      // v0.2.121 : le double trait des routes signées. Posé SOUS les
      // routes, plus large : halo lumineux (line-blur) ou épaisseur de
      // gravure selon l'atlas, couleur fixée par son rendu
      // (rendu["routes-casing"]), jamais par la palette de base.
      // Invisible au parchemin : seul un atlas signé le dresse.
      { id: "routes-casing", type: "line", source: "openmaptiles", "source-layer": "transportation",
        filter: ["match", ["get", "class"], ["minor", "service", "tertiary", "secondary", "primary", "trunk", "motorway"], true, false],
        layout: { visibility: "none", "line-cap": "round" },
        paint: { "line-color": "#2E2618", "line-blur": 0,
                 "line-width": ["interpolate", ["linear"], ["zoom"], 12, 1.4, 16, 3.4] } },
      { id: "routes-mineures", type: "line", source: "openmaptiles", "source-layer": "transportation",
        filter: ["match", ["get", "class"], ["minor", "service"], true, false],
        paint: { "line-color": ENC.route,
                 "line-width": ["interpolate", ["linear"], ["zoom"], 12, 0.5, 16, 2.2] } },
      { id: "routes-majeures", type: "line", source: "openmaptiles", "source-layer": "transportation",
        filter: ["match", ["get", "class"], ["tertiary", "secondary", "primary", "trunk"], true, false],
        paint: { "line-color": ENC.routeMajeure,
                 "line-width": ["interpolate", ["linear"], ["zoom"], 10, 0.7, 16, 3.5] } },
      { id: "autoroutes", type: "line", source: "openmaptiles", "source-layer": "transportation",
        filter: ["==", ["get", "class"], "motorway"],
        paint: { "line-color": ENC.autoroute,
                 "line-width": ["interpolate", ["linear"], ["zoom"], 8, 0.7, 16, 4.5] } },
      { id: "rails", type: "line", source: "openmaptiles", "source-layer": "transportation",
        filter: ["==", ["get", "class"], "rail"],
        minzoom: 12,
        paint: { "line-color": ENC.rail, "line-dasharray": [3, 2],
                 "line-width": ["interpolate", ["linear"], ["zoom"], 12, 0.6, 16, 1.6] } },

      { id: "frontieres", type: "line", source: "openmaptiles", "source-layer": "boundary",
        filter: ["match", ["to-number", ["get", "admin_level"]], [2, 4], true, false],
        paint: { "line-color": ENC.accent, "line-dasharray": [2, 2], "line-width": 0.8 } },

      { id: "noms-lieux", type: "symbol", source: "openmaptiles", "source-layer": "place",
        filter: ["match", ["get", "class"], ["city", "town", "village", "hamlet"], true, false],
        layout: {
          "text-field": ["coalesce", ["get", "name:fr"], ["get", "name"]],
          "text-font": ["Noto Sans Regular"],
          "text-size": ["interpolate", ["linear"], ["zoom"], 8, 11, 12, 14],
          "text-letter-spacing": 0.05
        },
        paint: { "text-color": ENC.encre, "text-halo-color": ENC.papier, "text-halo-width": 1.2 } },

      // ---------- Trouvailles de l'Atlas : sous le papier vierge ----------
      // Les gemmes et reliques ne se révèlent que sur les terres déjà
      // cartographiées : le brouillard-papier les cache naturellement.
      { id: "trouvailles-points", type: "circle", source: "trouvailles",
        paint: {
          "circle-color": ["get", "couleur"],
          "circle-stroke-color": ENC.papier,
          "circle-stroke-width": 2,
          "circle-radius": 9,
          "circle-opacity": 0.95
        } },
      { id: "trouvailles-lettres", type: "symbol", source: "trouvailles",
        layout: {
          "text-field": ["get", "lettre"],
          "text-font": ["Noto Sans Regular"],
          "text-size": 11
        },
        paint: { "text-color": "#F8F2E4" } },

      // ---------- Toponymes achetables : sous le papier vierge ----------
      // Les noms de rues et de quartiers ne s'écrivent que sur les terres
      // déjà cartographiées : le brouillard-papier les cache naturellement.
      { id: "toponymes-quartiers", type: "symbol", source: "openmaptiles", "source-layer": "place",
        filter: ["match", ["get", "class"], ["suburb", "neighbourhood", "quarter"], true, false],
        minzoom: 11,
        layout: {
          "text-field": ["coalesce", ["get", "name:fr"], ["get", "name"]],
          "text-font": ["Noto Sans Regular"],
          "text-size": ["interpolate", ["linear"], ["zoom"], 11, 9, 15, 12],
          "text-letter-spacing": 0.04,
          "visibility": "none"
        },
        paint: { "text-color": ENC.encre, "text-halo-color": ENC.papier, "text-halo-width": 1 } },
      { id: "toponymes-rues", type: "symbol", source: "openmaptiles", "source-layer": "transportation_name",
        minzoom: 14,
        layout: {
          "symbol-placement": "line",
          "text-field": ["coalesce", ["get", "name:fr"], ["get", "name"]],
          "text-font": ["Noto Sans Regular"],
          "text-size": 10,
          "visibility": "none"
        },
        paint: { "text-color": ENC.encre, "text-halo-color": ENC.papier, "text-halo-width": 1 } },
      // Toponymes universels (v0.2.27) : hameaux et lieux-dits isolés, et
      // noms des cours d'eau, posés sous le papier vierge comme les autres.
      { id: "toponymes-hameaux", type: "symbol", source: "openmaptiles", "source-layer": "place",
        filter: ["match", ["get", "class"], ["locality", "isolated_dwelling"], true, false],
        minzoom: 13,
        layout: {
          "text-field": ["coalesce", ["get", "name:fr"], ["get", "name"]],
          "text-font": ["Noto Sans Regular"],
          "text-size": 9,
          "visibility": "none"
        },
        paint: { "text-color": ENC.encre, "text-halo-color": ENC.papier, "text-halo-width": 1 } },
      { id: "toponymes-rivieres", type: "symbol", source: "openmaptiles", "source-layer": "water_name",
        layout: {
          "symbol-placement": "line",
          "text-field": ["coalesce", ["get", "name:fr"], ["get", "name"]],
          "text-font": ["Noto Sans Regular"],
          "text-size": 10,
          "visibility": "none"
        },
        paint: { "text-color": ENC.encre, "text-halo-color": ENC.papier, "text-halo-width": 1 } },

      // ---------- Enseignes de cartographie : visibles sur terres cartographiées ----------
      { id: "enseignes-points", type: "circle", source: "enseignes",
        paint: {
          "circle-color": ["get", "couleur"],
          "circle-stroke-color": ENC.papier,
          "circle-stroke-width": 1.5,
          "circle-radius": 7
        } },
      { id: "enseignes-lettres", type: "symbol", source: "enseignes",
        layout: {
          "text-field": ["get", "lettre"],
          "text-font": ["Noto Sans Regular"],
          "text-size": 10
        },
        paint: { "text-color": "#F8F2E4" } },
      // v0.2.33 : les icônes des atlas remplacent les lettres quand le style
      // en usage en porte et que les images sont posées (garde dans majEnseignes).
      { id: "enseignes-symboles", type: "symbol", source: "enseignes",
        layout: {
          "icon-image": ["get", "icone"],
          "icon-size": 1.15,
          "icon-allow-overlap": true,
          "visibility": "none"
        } },

      // ---------- Brouillard : papier vierge ----------
      { id: "brouillard", type: "fill", source: "brouillard",
        paint: { "fill-color": ENC.papierVierge, "fill-opacity": 1 } },
      { id: "brouillard-traits", type: "line", source: "brouillard",
        paint: { "line-color": ENC.viergeTrait, "line-width": 0.6 } },

      // ---------- Faisceaux de triangulation : la photo ouvre un secteur, pas une ligne ----------
      { id: "triangulation-faisceaux", type: "fill", source: "triangulation",
        paint: { "fill-color": ENC.accent, "fill-opacity": 0.08 } },
      { id: "triangulation-contours", type: "line", source: "triangulation",
        layout: { "line-cap": "round", "line-join": "round" },
        paint: { "line-color": ENC.accent, "line-width": 2, "line-dasharray": [6, 3], "line-opacity": 0.85 } },

      // ---------- Itinéraire de la Guilde : tirets de pirate, visibles même sur le papier vierge ----------
      { id: "itineraire", type: "line", source: "itineraire",
        layout: { "line-cap": "round", "line-join": "round" },
        paint: { "line-color": ENC.trace, "line-width": 3, "line-dasharray": [1, 1], "line-opacity": 0.95 } },

      // ---------- Marqueurs de la Guilde (au-dessus du papier vierge) ----------
      { id: "marqueurs-commission", type: "circle", source: "commissions",
        paint: {
          "circle-color": ["match", ["get", "role"], "histoire", ENC.papier, "capucine", "#C09A2E", "barnabe", "#3A5A8C", "ambulant", "#7A5A9A", "plante", "#4A7A3A", "fresque", "#C0457A", ENC.accent],
          "circle-stroke-color": ENC.encre,
          "circle-stroke-width": 2,
          "circle-radius": ["match", ["get", "role"], "histoire", 11, "capucine", 9, "barnabe", 9, "ambulant", 9, "plante", 6, "fresque", 6, 7]
        } },
      { id: "marqueurs-commission-texte", type: "symbol", source: "commissions",
        layout: {
          "text-field": ["get", "lettre"],
          "text-font": ["Noto Sans Regular"],
          "text-size": ["match", ["get", "role"], "histoire", 12, "capucine", 11, "barnabe", 11, "ambulant", 11, 10]
        },
        paint: {
          "text-color": ["match", ["get", "role"], "histoire", ENC.accent, "capucine", ENC.encre, "barnabe", ENC.papier, "ambulant", ENC.papier, "plante", ENC.encre, "fresque", ENC.encre, ENC.papier]
        } }
    ]
  };

  // ---------- Constantes d'exploration ----------
  var CLE_SAUVEGARDE = "guilde-cartographes-v1";
  // v0.2.27 : prime unique de l'Atlas. Sa clé vit À CÔTÉ de la sauvegarde :
  // le premier mouvement peut tarder à écrire cette dernière, la prime ne
  // doit attendre personne pour se verrouiller.
  var CLE_PRIME_FEUILLES = "guilde-cartographes-prime-feuilles-v1";
  var PRIME_FEUILLES_FL = 1; // v0.2.29 : 2 fl payait trop cher l'update, la prime reste un geste d'accueil
  var GRAVIER_FIN = 0.001;
  var GRAVIER_GROS = 0.004;
  var RAYON_REVELATION_M = 120;
  var RAYON_GUILDE_M = 100;

  // ---------- Triangulation : chaque mètre d'altitude d'allonge la visée ----------
  var VISEE_PORTEE_MIN_M = 400;
  var VISEE_PORTEE_MAX_M = 2500;
  var VISEE_ALTITUDE_M_PAR_METRE = 4;
  // Le faisceau remplace la ligne (redressement de Benjamin v0.2.116) :
  // la photo ouvre un SECTEUR de 60 degres (demi-ouverture 30), et le
  // recoupement des faisceaux dessine la zone, pas un point de ligne.
  var VISEE_DEMI_OUVERTURE_DEG = 30;
  var FAISCEAU_AIRE_MIN_M2 = 15000;
  var FAISCEAU_RAYON_MAX_M = 400;

  // ---------- Terrain achetable : modèle numérique d'élévation (DEM) gratuit ----------
  var DEM_URL = "https://elevation-tiles-prod.s3.amazonaws.com/terrarium/{z}/{x}/{y}.png";
  var TITRES = [
    { titre: "Apprenti", xp: 0 },
    { titre: "Compagnon", xp: 100 },
    { titre: "Arpenteur", xp: 300 },
    { titre: "Cartographe", xp: 700 },
    { titre: "Maître cartographe", xp: 1500 },
    { titre: "Grand Maître", xp: 3000 },
    // v0.2.56 : le tournant du récit. La voie des naturalistes prolonge
    // l'échelle PAR-DESSUS le Grand Maître : Cueilleur des chemins est
    // supérieur au dernier rang de cartographe. Elle ne se lit qu'une
    // fois le second livre ouvert (chapitre 8 de l'histoire) ; avant la
    // bascule, le plafond reste le Grand Maître et l'XP s'accumule en
    // silence, prête à être rattrapée.
    { titre: "Cueilleur des chemins", xp: 4500 },
    { titre: "Herboriste", xp: 6000 },
    { titre: "Botaniste de terrain", xp: 8000 },
    { titre: "Phytogéographe", xp: 10500 },
    { titre: "Explorateur-naturaliste", xp: 13500 },
    { titre: "Maître botaniste", xp: 17000 },
    { titre: "Grand Maître naturaliste", xp: 21000 }
  ];

  // v0.2.56 : le second livre. La bascule vit dans la sauvegarde
  // (data.livre, posée par la quête qui clôt le premier livre) ; tant
  // qu'elle n'a pas eu lieu, les rangs naturalistes restent sous l'encre.
  function livreOuvert() {
    return typeof data.livre === "number" && data.livre >= 2;
  }

  function titresRendus() {
    return livreOuvert() ? TITRES : TITRES.slice(0, 6);
  }

  // v0.2.38 : les honneurs de la Guilde. Chaque rang franchi verse sa
  // dotation en florins ET un don (optique de Barnabé, atlas pour le
  // dernier rang) ; l'article déjà possédé se rembourse à son prix, et
  // l'exclusif du Grand Maître ne s'achète nulle part. Tout se verse UNE
  // SEULE FOIS : les drapeaux voyagent dans la sauvegarde et les exports
  // (data.honneurs), et la rétrocharge au boot rattrape les rangs gagnés
  // avant la mise à jour (patron de la prime des feuilles, v0.2.27).
  var HONNEURS_RANGS = [null,
    { cle: "compagnon", dotation: 30, dons: [{ type: "optique", id: "marqueurs", nom: "Pochette de marqueurs", prix: 90 }] },
    { cle: "arpenteur", dotation: 60, dons: [{ type: "optique", id: "rose", nom: "Rose des vents gravée", prix: 120 }] },
    { cle: "cartographe", dotation: 120, dons: [{ type: "optique", id: "jumelles", nom: "Jumelles de marine", prix: 180 }] },
    { cle: "maitre", dotation: 200, dons: [{ type: "optique", id: "longuevue", nom: "Longue-vue de belvédère", prix: 450 }] },
    { cle: "grandmaitre", dotation: 300, dons: [
      { type: "optique", id: "lunette", nom: "Lunette d'approche", prix: 0, exclusif: true },
      { type: "style", id: "grandmaitre", nom: "Atlas du Grand Maître", prix: 0, exclusif: true }
    ] },
    // v0.2.56 : la voie des naturalistes verse elle aussi sa dotation à
    // chaque franchissement ; les dons d'objets botaniques attendent le
    // vendeur d'herbes et de graines (la réserve d'exclusifs naturelle
    // viendra avec lui, pas avant).
    { cle: "cueilleur", dotation: 400, dons: [] },
    { cle: "herboriste", dotation: 500, dons: [] },
    { cle: "botaniste", dotation: 600, dons: [] },
    { cle: "phytogeographe", dotation: 750, dons: [] },
    { cle: "explorateur", dotation: 900, dons: [] },
    { cle: "maitrebotaniste", dotation: 1100, dons: [] },
    { cle: "grandmaitrenaturaliste", dotation: 1500, dons: [] }
  ];

  // ---------- État ----------
  var data = { feuilles: [], guilde: [], feuillesAlliance: [], feuillesFragmentees: [], atlasCurseur: 0, xp: 0, florins: 0, commissions: null, triangulation: { rayons: [] }, marqueurs: { liste: [] }, triangulationsEquipeAppliquees: [], livre: 1, honneurs: { verses: {}, dons: {} } };
  var feuilles = new Set();
  var guilde = new Set();
  // v0.2.85 : l'Atlas de l'alliance, troisième ensemble : les feuilles
  // partagées par les expéditions lèvent le brouillard comme le papier
  // de la Guilde, sans payer la prime ni la part. Le curseur suit le
  // tirage en pages côté serveur.
  var feuillesAlliance = new Set();
  var atlasCurseur = 0;
  var carte = null;
  var marqueur = null;
  var dernierePosition = null;
  // v0.2.37 : marqueurs personnels de l'arpenteur (croix, maison), et leurs
  // homologues MapLibre posés sur la carte, pour les retirer proprement.
  var marqueursPerso = [];
  var marqueursDom = {};
  var dernierRang = 0;
  var moduleCommissionsInit = false;
  var visees = [];
  var dernierCap = null;
  var derniereAltitude = null;
  var primeFeuillesEnAttente = null;
  var honneursEnAttente = null; // v0.2.38 : le carton des honneurs attend la carte prête

  // ---------- Utilitaires ----------
  function $(id) { return document.getElementById(id); }

  function statut(texte) {
    var el = $("statut");
    if (el) el.textContent = texte;
  }

  function cleFeuille(lat, lon) {
    return Math.round(lat / GRAVIER_FIN) + "|" + Math.round(lon / GRAVIER_FIN);
  }

  function distanceMetres(lat1, lon1, lat2, lon2) {
    var R = 6371000;
    var mLat = (lat2 - lat1) * Math.PI / 180;
    var mLon = (lon2 - lon1) * Math.PI / 180;
    var a = Math.sin(mLat / 2) * Math.sin(mLat / 2) +
            Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
            Math.sin(mLon / 2) * Math.sin(mLon / 2);
    return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }

  // ---------- Révélation (poser l'encre) ----------
  function revelerEnsemble(lat, lon, rayon, ensemble, nouvellesCles) {
    var nouvelles = 0;
    var pas = GRAVIER_FIN;
    var dLat = rayon / 111320;
    var dLon = rayon / (111320 * Math.max(0.2, Math.cos(lat * Math.PI / 180)));
    for (var lat2 = lat - dLat; lat2 <= lat + dLat + 1e-9; lat2 += pas) {
      for (var lon2 = lon - dLon; lon2 <= lon + dLon + 1e-9; lon2 += pas) {
        if (distanceMetres(lat, lon, lat2, lon2) <= rayon) {
          var k = cleFeuille(lat2, lon2);
          if (!ensemble.has(k)) {
            ensemble.add(k);
            nouvelles++;
            if (nouvellesCles) nouvellesCles.push(k);   // v0.2.84 : la part les porte au serveur
          }
        }
      }
    }
    return nouvelles;
  }

  function reveler(lat, lon) {
    return revelerEnsemble(lat, lon, RAYON_REVELATION_M, feuilles);
  }

  // v0.2.85 : le Core rend aussi les CLÉS des feuilles nouvelles : la
  // part cartographiée les porte au RPC de l'alliance (le serveur
  // dédoublonne, il ne paie jamais deux fois la même feuille).
  function revelerCles(lat, lon) {
    var cles = [];
    revelerEnsemble(lat, lon, RAYON_REVELATION_M, feuilles, cles);
    return cles;
  }

  // ---------- v0.2.90 : Les Fragments de carte, la connaissance marchande ----------
  // Arbitré avec Benjamin le 2026-12-27 : un fragment n'est PAS un
  // butin, c'est une PARTIE DE SA CONNAISSANCE. Chaque feuille
  // révélée EN MARCHANT est vendable d'office ; l'arpenteur trace au
  // doigt les feuilles à certifier, le fragment détaché rejoint le
  // sac et se vend ou s'échange au Marché (pigeon porteur ou main à
  // la main, florins ou troc) ; chez le receveur qui l'applique, la
  // zone s'ouvre COMME S'IL Y AVAIT MARCHÉ (atlas, brouillard, part
  // d'alliance), et ces feuilles redeviennent vendables, une fois,
  // par lui. Une feuille ne se certifie qu'UNE FOIS par arpenteur :
  // data.feuillesFragmentees garde les clés détachées (le certificat
  // vendu ne se réimprime pas). Détacher ne referme JAMAIS la carte
  // de l'arpenteur : on vend une copie de sa connaissance, jamais on
  // ne s'efface soi-même de la carte.

  var FRAGMENT_SEUIL_M = 60;        // le doigt cueille les feuilles marchées à 60 m du trait
  var FRAGMENT_MAX_FEUILLES = 300;  // borne d'un certificat (le colis reste léger)
  var FRAGMENT_PRIX_MIN_FL = 5;     // prix minimum entre arpenteurs (arbitré avec Benjamin) : la vente, jamais le troc
  var decoupage = null;             // { selection: {cle: true}, points: [[lon, lat],...], enTrace: bool, hud: {racine, compte} }

  function fragmentaires() {
    if (!Array.isArray(data.feuillesFragmentees)) data.feuillesFragmentees = [];
    return data.feuillesFragmentees;
  }

  function feuilleDetachee(k) {
    return fragmentaires().indexOf(k) !== -1;
  }

  function fragmentSelectionN() {
    var n = 0, k;
    if (!decoupage) return 0;
    for (k in decoupage.selection) {
      if (Object.prototype.hasOwnProperty.call(decoupage.selection, k)) n++;
    }
    return n;
  }

  // Le trait cueille les feuilles ARPENTÉES autour du point (patron
  // de revelerEnsemble, mais on ne fait que CHOISIR des feuilles déjà
  // marchées, jamais détachées : rien ne se révèle ici).
  function cueillirAutour(lat, lon) {
    var pas = GRAVIER_FIN;
    var dLat = FRAGMENT_SEUIL_M / 111320;
    var dLon = FRAGMENT_SEUIL_M / (111320 * Math.max(0.2, Math.cos(lat * Math.PI / 180)));
    for (var lat2 = lat - dLat; lat2 <= lat + dLat + 1e-9; lat2 += pas) {
      for (var lon2 = lon - dLon; lon2 <= lon + dLon + 1e-9; lon2 += pas) {
        if (distanceMetres(lat, lon, lat2, lon2) <= FRAGMENT_SEUIL_M) {
          var k = cleFeuille(lat2, lon2);
          if (feuilles.has(k) && !feuilleDetachee(k)) decoupage.selection[k] = true;
        }
      }
    }
  }

  function majTraceFragment() {
    if (!decoupage) return;
    var src = carte.getSource("fragment-trace-src");
    if (!src) return;
    var n = fragmentSelectionN();
    src.setData({
      type: "FeatureCollection",
      features: decoupage.points.length >= 2
        ? [{ type: "Feature", properties: {}, geometry: { type: "LineString", coordinates: decoupage.points } }]
        : []
    });
    if (decoupage.hud) {
      decoupage.hud.compte.textContent = "Fragment : " + n + " feuille" + (n > 1 ? "s" : "") + " sélectionnée" + (n > 1 ? "s" : "");
    }
  }

  function ajouterPointFragment(ll) {
    if (!ll || typeof ll.lat !== "number" || typeof ll.lng !== "number") return;
    decoupage.points.push([ll.lng, ll.lat]);
    cueillirAutour(ll.lat, ll.lng);
    majTraceFragment();
  }

  function surTraceFragmentDebut(e) {
    if (!decoupage) return;
    decoupage.enTrace = true;
    ajouterPointFragment(e.lngLat);
  }

  function surTraceFragmentMove(e) {
    if (!decoupage || !decoupage.enTrace) return;
    ajouterPointFragment(e.lngLat);
  }

  function surTraceFragmentFin() {
    if (decoupage) decoupage.enTrace = false;
  }

  function batisseurHudFragment() {
    var racine = document.createElement("div");
    racine.className = "fragment-hud";
    var compte = document.createElement("span");
    compte.className = "fragment-hud-compte";
    racine.appendChild(compte);
    var bDetacher = document.createElement("button");
    bDetacher.type = "button";
    bDetacher.className = "btn-principal";
    bDetacher.textContent = "Détacher";
    bDetacher.addEventListener("click", detacherFragment);
    racine.appendChild(bDetacher);
    var bAnnuler = document.createElement("button");
    bAnnuler.type = "button";
    bAnnuler.className = "btn-secondaire";
    bAnnuler.textContent = "Annuler";
    bAnnuler.addEventListener("click", quitterDecoupage);
    racine.appendChild(bAnnuler);
    return { racine: racine, compte: compte };
  }

  function demarrerDecoupage() {
    if (decoupage) return;
    if (!carte) { statut("La carte ne répond pas : le découpage attendra."); return; }
    if (!feuilles.size) { statut("Rien à détacher : marche d'abord, ta carte se couvrira de feuilles."); return; }
    fragmentaires();
    decoupage = { selection: {}, points: [], enTrace: false, hud: null };
    if (!carte.getSource("fragment-trace-src")) {
      carte.addSource("fragment-trace-src", { type: "geojson", data: { type: "FeatureCollection", features: [] } });
    }
    if (!carte.getLayer("fragment-trace")) {
      carte.addLayer({
        id: "fragment-trace",
        type: "line",
        source: "fragment-trace-src",
        layout: { "line-join": "round", "line-cap": "round" },
        paint: { "line-color": "#B5652E", "line-width": 3, "line-opacity": 0.9 }
      });
    }
    decoupage.hud = batisseurHudFragment();
    document.body.appendChild(decoupage.hud.racine);
    // la main trace, la carte ne panique plus : le doigt règne
    if (carte.dragPan && carte.dragPan.disable) carte.dragPan.disable();
    carte.on("mousedown", surTraceFragmentDebut);
    carte.on("mousemove", surTraceFragmentMove);
    carte.on("mouseup", surTraceFragmentFin);
    carte.on("touchstart", surTraceFragmentDebut);
    carte.on("touchmove", surTraceFragmentMove);
    carte.on("touchend", surTraceFragmentFin);
    majTraceFragment();
    statut("Trace au doigt les feuilles à certifier : le trait cueille tes feuilles arpentées à " + FRAGMENT_SEUIL_M + " m.");
  }

  function quitterDecoupage() {
    if (!decoupage) return;
    carte.off("mousedown", surTraceFragmentDebut);
    carte.off("mousemove", surTraceFragmentMove);
    carte.off("mouseup", surTraceFragmentFin);
    carte.off("touchstart", surTraceFragmentDebut);
    carte.off("touchmove", surTraceFragmentMove);
    carte.off("touchend", surTraceFragmentFin);
    if (carte.dragPan && carte.dragPan.enable) carte.dragPan.enable();
    if (decoupage.hud && decoupage.hud.racine && decoupage.hud.racine.parentNode) {
      decoupage.hud.racine.parentNode.removeChild(decoupage.hud.racine);
    }
    if (carte.getLayer("fragment-trace")) carte.removeLayer("fragment-trace");
    if (carte.getSource("fragment-trace-src")) carte.removeSource("fragment-trace-src");
    decoupage = null;
  }

  function detacherFragment() {
    if (!decoupage) return;
    var cles = [];
    for (var k in decoupage.selection) {
      if (Object.prototype.hasOwnProperty.call(decoupage.selection, k)) cles.push(k);
    }
    if (!cles.length) { statut("Aucune feuille arpentée sous le trait : trace sur ta carte découverte."); return; }
    if (cles.length > FRAGMENT_MAX_FEUILLES) { statut("Le certificat se borne à " + FRAGMENT_MAX_FEUILLES + " feuilles : trace plus court."); return; }
    var fragment = {
      nom: "Fragment de carte (" + cles.length + " feuilles)",
      emoji: "🗂",
      valeur: cles.length * FRAGMENT_PRIX_MIN_FL,
      fragment: true,
      cles: cles
    };
    if (window.Commissions && typeof window.Commissions.recevoirPourVoliere === "function" &&
        window.Commissions.recevoirPourVoliere(fragment)) {
      for (var i = 0; i < cles.length; i++) fragmentaires().push(cles[i]);
      sauver();
      quitterDecoupage();
      statut("Fragment détaché : " + cles.length + " feuilles de ta carte rejoignent ton sac. Vends-le ou échange-le au Marché des arpenteurs (" + FRAGMENT_PRIX_MIN_FL + " fl minimum par feuille).");
    } else {
      statut("Ton sac est plein : vends, ou étends-le chez Capucine, puis détache ton fragment.");
    }
  }

  // Appliquer un fragment REÇU : les feuilles s'ouvrent comme si
  // l'arpenteur y avait marché (atlas, brouillard, HUD, part
  // d'alliance par le même chemin que la marche). Le certificat se
  // consomme côté sac, ces feuilles redeviennent vendables par lui.
  function appliquerFragment(cles) {
    if (!Array.isArray(cles) || !cles.length) return 0;
    var nouvelles = [];
    for (var i = 0; i < cles.length; i++) {
      var k = cles[i];
      if (!feuilles.has(k)) { feuilles.add(k); nouvelles.push(k); }
    }
    if (nouvelles.length) {
      sauver();
      majBrouillard();
      majHud();
      if (window.ALLIANCE && typeof window.ALLIANCE.partagerFeuilles === "function") {
        window.ALLIANCE.partagerFeuilles(nouvelles);
      }
    }
    return nouvelles.length;
  }

  // Papier pré-cartographié par la Guilde (destinations de commissions, rendez-vous, triangulation) : sans XP.
  function revelerGuilde(lat, lon, rayon) {
    return revelerEnsemble(lat, lon, rayon || RAYON_GUILDE_M, guilde);
  }

  // ---------- Brouillard (papier vierge) ----------
  function celluleGrosseRevelee(latCentre, lonCentre) {
    for (var dLat = -1.5; dLat <= 1.5; dLat += 1) {
      for (var dLon = -1.5; dLon <= 1.5; dLon += 1) {
        var k = cleFeuille(latCentre + dLat * GRAVIER_FIN, lonCentre + dLon * GRAVIER_FIN);
        if (feuilles.has(k) || guilde.has(k) || feuillesAlliance.has(k)) return true;
      }
    }
    return false;
  }

  // v0.2.85 : l'atlas de l'alliance absorbe une page du serveur : les
  // clés nouvelles rejoignent le troisième ensemble, le curseur
  // n'avance que vers l'avant, et la carte ne se redessine que s'il
  // y a du nouveau. Rien ne se paie : l'atlas ne verse ni prime ni
  // part, et ses feuilles ne repartent JAMAIS au RPC (seules TES
  // feuilles marchées partagent, jamais celles reçues).
  function absorberAtlas(cles, curseur) {
    var ajoutees = 0;
    if (Array.isArray(cles)) {
      for (var i = 0; i < cles.length; i++) {
        var k = cles[i];
        if (typeof k === "string" && !feuillesAlliance.has(k)) {
          feuillesAlliance.add(k);
          ajoutees++;
        }
      }
    }
    if (typeof curseur === "number" && curseur > atlasCurseur) {
      atlasCurseur = curseur;
    }
    if (ajoutees > 0) {
      sauver();
      majBrouillard();
    }
    return ajoutees;
  }

  // v0.2.111 : la géométrie du voile déménage ici, la Cartothèque grave
  // ses feuilles avec les mêmes cellules que la carte vivante. Zoom
  // court : un seul polygone plein cadre (une image, pas de grille) ;
  // sinon la grille du gros gravier masque les feuilles inconnues.
  function cellulesBrouillard(w, e, s, n) {
    var polygones = [];
    if (carte.getZoom() < 11) {
      polygones.push([[[w, n], [w, s], [e, s], [e, n], [w, n]]]);
    } else {
      for (var lat = Math.floor(s / GRAVIER_GROS) * GRAVIER_GROS; lat < n; lat += GRAVIER_GROS) {
        for (var lon = Math.floor(w / GRAVIER_GROS) * GRAVIER_GROS; lon < e; lon += GRAVIER_GROS) {
          if (!celluleGrosseRevelee(lat + GRAVIER_GROS / 2, lon + GRAVIER_GROS / 2)) {
            polygones.push([[
              [lon, lat], [lon, lat + GRAVIER_GROS],
              [lon + GRAVIER_GROS, lat + GRAVIER_GROS], [lon + GRAVIER_GROS, lat],
              [lon, lat]
            ]]);
          }
        }
      }
    }
    return polygones;
  }

  function majBrouillard() {
    if (!carte || !carte.getStyle()) return;
    var b = carte.getBounds();
    var w = b.getWest(), e = b.getEast(), s = b.getSouth(), n = b.getNorth();
    // v0.2.110 : 30 % de marge (10 % avant) : le dessin d'une image
    // couvre la croissance du cadre jusqu'au prochain "move".
    var dx = (e - w) * 0.3, dy = (n - s) * 0.3;
    w -= dx; e += dx; s -= dy; n += dy;

    var polygones = cellulesBrouillard(w, e, s, n);
    var source = carte.getSource("brouillard");
    if (source) {
      source.setData({
        type: "Feature",
        properties: {},
        geometry: { type: "MultiPolygon", coordinates: polygones }
      });
    }
  }

  // ---------- v0.2.111 : la Cartothèque (feuilles PNG du cadre actuel) ----------
  // Le bouton 🖼 de la colonne Guilde grave le cadre actuel en belle
  // feuille PNG : une seconde carte MapLibre cachée rejoue l'habillage
  // en usage, le voile couvre les terres non découvertes (blanc franc,
  // ou hachures de papier d'inexploré acheté chez Capucine), et le
  // cartouche signe la feuille : titre, date et sceau de l'arpenteur,
  // avec l'attribution OpenStreetMap qu'OpenDbL exige.
  var carteExport = null;
  var exportEnCours = false;
  var MOIS_FR = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];

  function possedePapierInexplorer() {
    return !!(window.Commissions && typeof window.Commissions.possede === "function" && window.Commissions.possede("papier-inexplorer"));
  }

  function imageHachures() {
    // Motif 16x16 : papier clair, des traits d'encre diluée en diagonale
    var cv = document.createElement("canvas");
    cv.width = 16;
    cv.height = 16;
    var c2 = cv.getContext("2d");
    c2.fillStyle = "#F2ECDC";
    c2.fillRect(0, 0, 16, 16);
    c2.strokeStyle = "#B8A98A";
    c2.lineWidth = 2;
    c2.beginPath();
    c2.moveTo(-4, 8);
    c2.lineTo(8, -4);
    c2.moveTo(0, 16);
    c2.lineTo(16, 0);
    c2.moveTo(8, 20);
    c2.lineTo(20, 8);
    c2.stroke();
    return c2.getImageData(0, 0, 16, 16);
  }

  function exporterCarte() {
    if (!carte || !carte.getStyle || !carte.getStyle()) {
      statut("La carte n'est pas encore montée : la Cartothèque attend.");
      return;
    }
    if (exportEnCours) {
      statut("La Cartothèque grave déjà une feuille : laisse l'encre sécher.");
      return;
    }
    if (typeof maplibregl === "undefined" || !STYLE) {
      statut("La Cartothèque ne trouve pas ses outils de gravure.");
      return;
    }
    exportEnCours = true;
    statut("La Cartothèque prépare la feuille... (les tuiles se posent, l'encre sèche)");
    var centre = carte.getCenter();
    var zoom = carte.getZoom();
    var lg = Math.round(Math.min(window.innerWidth || 800, 1600));
    var ht = Math.round(Math.min(window.innerHeight || 600, 1200));
    var hache = possedePapierInexplorer();
    var conteneur = document.createElement("div");
    conteneur.id = "cartotheque-cadre";
    conteneur.style.position = "fixed";
    conteneur.style.left = "-99999px";
    conteneur.style.top = "0";
    conteneur.style.width = lg + "px";
    conteneur.style.height = ht + "px";
    document.body.appendChild(conteneur);
    carteExport = new maplibregl.Map({
      container: conteneur,
      style: JSON.parse(JSON.stringify(STYLE)),
      center: [centre.lng, centre.lat],
      zoom: zoom,
      interactive: false,
      attributionControl: false,
      preserveDrawingBuffer: true,
      fadeDuration: 0
    });
    carteExport.on("styleimagemissing", repondreImageManquante);
    var fini = false;
    var gardeFou = null;
    function cloturer(message) {
      if (fini) return;
      fini = true;
      if (gardeFou) {
        clearTimeout(gardeFou);
        gardeFou = null;
      }
      try {
        if (carteExport) carteExport.remove();
      } catch (err) {}
      carteExport = null;
      if (conteneur.parentNode) conteneur.parentNode.removeChild(conteneur);
      exportEnCours = false;
      if (message) statut(message);
    }
    gardeFou = setTimeout(function () {
      cloturer("La Cartothèque n'a pas vu les tuiles arriver : vérifie la connexion et réessaie.");
    }, 20000);
    carteExport.on("load", function () {
      // Le style en usage se rejoue tel quel : la permutation est
      // synchrone, appliquerHabillage repeint la carte cachée puis
      // rend la carte vivante.
      var vraieCarte = carte;
      carte = carteExport;
      try {
        appliquerHabillage(dernierDescripteur);
      } catch (err) {}
      carte = vraieCarte;
      // Les espaces non découverts : blanc franc par défaut, hachures
      // de papier d'inexploré quand Capucine l'a vendu. Le voile se
      // peint APRÈS le rejeu de l'habillage, qui teinte le brouillard.
      if (carteExport.getLayer("brouillard")) {
        // v0.2.121 : la signature de l'atlas en usage voile déjà la
        // feuille (le rejeu de l'habillage ci-dessus l'a posée) ; le
        // papier-inexplorer vendu (v0.2.111) ne signe que les styles
        // sans signature, le parchemin en tête.
        var sigExport = (dernierDescripteur && dernierDescripteur.signature && dernierDescripteur.signature.brouillard) || null;
        if (sigExport) {
          // le motif vit dans le style rejoué : la feuille garde son voile signé
        } else if (hache) {
          if (!carteExport.hasImage("inexplorer-hachures")) {
            carteExport.addImage("inexplorer-hachures", imageHachures(), { pixelRatio: 2 });
          }
          carteExport.setPaintProperty("brouillard", "fill-pattern", "inexplorer-hachures");
        } else {
          carteExport.setPaintProperty("brouillard", "fill-color", "#FFFFFF");
        }
      }
      if (carteExport.getLayer("brouillard-traits")) {
        carteExport.setPaintProperty("brouillard-traits", "line-color", hache ? "#B8A98A" : "#C9C2B2");
      }
      var b = carteExport.getBounds();
      var w = b.getWest(), est = b.getEast(), s = b.getSouth(), n = b.getNorth();
      var mx = (est - w) * 0.3, my = (n - s) * 0.3; // la marge du voile, comme la carte vivante
      var source = carteExport.getSource("brouillard");
      if (source) {
        source.setData({
          type: "Feature",
          properties: {},
          geometry: { type: "MultiPolygon", coordinates: cellulesBrouillard(w - mx, est + mx, s - my, n + my) }
        });
      }
      carteExport.once("idle", function () {
        if (fini || !carteExport) return;
        var donnees;
        try {
          donnees = carteExport.getCanvas().toDataURL("image/png");
        } catch (err) {
          cloturer("La Cartothèque n'a pas pu lire son rendu : réessaie.");
          return;
        }
        graverCartouche(donnees, hache, cloturer);
      });
    });
  }

  // ---------- v0.2.126 : la Cartothèque de la Guilde (les trophées du Marché) ----------
  // Le bouton 🖼 ouvre la Cartothèque : les cartes achetées au
  // Marché des arpenteurs s'y exposent avec leur téléchargement PNG ;
  // sans trophée (ou sans session), la gravure d'une feuille reprend
  // exactement comme avant.
  // v0.2.127 : la Cartothèque ouvre l'atelier de composition (page
  // soeur, patron QuestMap) au lieu de graver le cadre actuel ; la
  // gravure reste le bouton de la vitrine, et le repli des trophées.
  function ouvrirCartotheque() {
    var module = null;
    try { module = window.VOLIERE; } catch (err) { module = null; }
    if (!module || typeof module.mesTropheesCartes !== "function") { ouvrirPageComposition(); return; }
    module.mesTropheesCartes().then(function (trophees) {
      if (!trophees || trophees.length === 0) { ouvrirPageComposition(); return; }
      peindreCartotheque(trophees);
    })["catch"](function () { ouvrirPageComposition(); });
  }

  // Le carton de célébration devient une vitrine : pas de veille de
  // 4200 ms, l'arpenteur feuillette ses trophées, télécharge, puis
  // grave une nouvelle feuille ou referme.
  function peindreCartotheque(trophees) {
    var el = $("celebration");
    if (!el) { exporterCarte(); return; }
    el.textContent = "";
    var fort = document.createElement("strong");
    fort.className = "celebration-titre";
    fort.textContent = "La Cartothèque de la Guilde";
    el.appendChild(fort);
    var p = document.createElement("p");
    p.textContent = "Tes cartes achetées au Marché : " + trophees.length + " trophée(s).";
    el.appendChild(p);
    for (var i = 0; i < trophees.length; i++) {
      (function (t) {
        var bloc = document.createElement("p");
        var lien = document.createElement("a");
        lien.href = t.url;
        lien.download = (t.titre || "carte") + ".png";
        lien.textContent = "« " + (t.titre || "une carte") + " », par " + (t.par || "?") + " — Télécharger le PNG";
        bloc.appendChild(lien);
        el.appendChild(bloc);
      })(trophees[i]);
    }
    var bas = document.createElement("p");
    // v0.2.127 : la vitrine ouvre aussi l'atelier de composition
    // (l'emprise d'un lieu, son détouré, sa mise en page en direct).
    var boutonComposer = document.createElement("button");
    boutonComposer.type = "button";
    boutonComposer.textContent = "Composer une feuille";
    boutonComposer.addEventListener("click", function () {
      refermerCartotheque();
      ouvrirPageComposition();
    });
    bas.appendChild(boutonComposer);
    var boutonGraver = document.createElement("button");
    boutonGraver.type = "button";
    boutonGraver.textContent = "Graver une nouvelle feuille";
    boutonGraver.addEventListener("click", function () {
      refermerCartotheque();
      exporterCarte();
    });
    var boutonFermer = document.createElement("button");
    boutonFermer.type = "button";
    boutonFermer.textContent = "Fermer";
    boutonFermer.addEventListener("click", refermerCartotheque);
    bas.appendChild(boutonGraver);
    bas.appendChild(boutonFermer);
    el.appendChild(bas);
    // la vitrine reste ouverte : aucune veille ne la referme.
    if (veilleCelebration) { clearTimeout(veilleCelebration); veilleCelebration = null; }
    el.classList.remove("cache");
    el.classList.remove("celebration-ouverte");
    el.classList.remove("celebration-echec");
    void el.offsetWidth; // force le recalcul : l'animation rejoue
    el.classList.add("celebration-ouverte");
  }

  function refermerCartotheque() {
    var el = $("celebration");
    if (!el) return;
    el.classList.add("cache");
    el.classList.remove("celebration-ouverte");
    el.classList.remove("celebration-echec");
  }

  // ---------- v0.2.127 : l'atelier de composition (page soeur) ----------
  // La Cartothèque ouvre une nouvelle page (cartotheque.html, patron
  // QuestMap) : l'emprise d'un lieu choisi par son nom s'y détourre
  // (île, tampon de chasse, règle de l'arpenteur), la mise en page
  // se règle en direct, et la feuille gravée revient ici pour les
  // propositions. Le contexte voyage par localStorage : le style
  // habillé (montage caché, rejeu de l'habillage, getStyle() FILTRÉ
  // sur les calques de STYLE : les marqueurs POI vivants ne fuient
  // jamais sur la feuille), les images motifs régénérées par le
  // collecteur à capteur, la palette, le papier d'inexploré, les
  // détourés possédés, et le centre de la carte.
  function possedeDetoure(id) {
    return !!(window.Commissions && typeof window.Commissions.possede === "function" && window.Commissions.possede(id));
  }

  function collecterNomsImages(style) {
    var noms = {};
    function visiter(valeur) {
      if (!valeur) return;
      if (typeof valeur === "string") {
        if ((valeur.indexOf("sig-") === 0 || valeur.indexOf("ic-") === 0 || valeur === "inexplorer-hachures") && !noms[valeur]) {
          noms[valeur] = true;
        }
        return;
      }
      if (Array.isArray(valeur)) {
        for (var i = 0; i < valeur.length; i++) visiter(valeur[i]);
        return;
      }
      if (typeof valeur === "object") {
        for (var cle in valeur) {
          if (Object.prototype.hasOwnProperty.call(valeur, cle)) visiter(valeur[cle]);
        }
      }
    }
    var calques = (style && style.layers) || [];
    for (var c = 0; c < calques.length; c++) {
      visiter(calques[c].paint);
      visiter(calques[c].layout);
    }
    return Object.keys(noms);
  }

  function ouvrirPageComposition() {
    if (!carte || !carte.getStyle || !carte.getStyle()) {
      statut("La carte n'est pas encore montée : l'atelier attend.");
      return;
    }
    if (exportEnCours) {
      statut("La Cartothèque grave déjà une feuille : laisse l'encre sécher.");
      return;
    }
    if (typeof maplibregl === "undefined" || !STYLE) {
      statut("L'atelier ne trouve pas ses outils de gravure.");
      return;
    }
    exportEnCours = true;
    statut("L'atelier de la Cartothèque se prépare : le style voyage...");
    var centre = carte.getCenter();
    var conteneur = document.createElement("div");
    conteneur.id = "atelier-contexte-cadre";
    conteneur.style.position = "fixed";
    conteneur.style.left = "-99999px";
    conteneur.style.top = "0";
    conteneur.style.width = "64px";
    conteneur.style.height = "64px";
    document.body.appendChild(conteneur);
    var carteAtelier = new maplibregl.Map({
      container: conteneur,
      style: JSON.parse(JSON.stringify(STYLE)),
      center: [centre.lng, centre.lat],
      zoom: carte.getZoom(),
      interactive: false,
      attributionControl: false,
      fadeDuration: 0
    });
    carteAtelier.on("styleimagemissing", repondreImageManquante);
    var fini = false;
    var gardeFou = null;
    function cloturerAtelier(message) {
      if (fini) return;
      fini = true;
      if (gardeFou) { clearTimeout(gardeFou); gardeFou = null; }
      try { if (carteAtelier) carteAtelier.remove(); } catch (err) {}
      if (conteneur.parentNode) conteneur.parentNode.removeChild(conteneur);
      exportEnCours = false;
      if (message) statut(message);
    }
    gardeFou = setTimeout(function () {
      cloturerAtelier("L'atelier n'a pas vu le style arriver : vérifie la connexion et réessaie.");
    }, 20000);
    carteAtelier.on("load", function () {
      var vraieCarte = carte;
      // Le rejeu de l'habillage sur la carte cachée (permutation
      // synchrone, patron exporterCarte) : le style capté est
      // exactement celui que la carte vivante porte.
      carte = carteAtelier;
      try {
        appliquerHabillage(dernierDescripteur);
      } catch (err) {} finally {
        carte = vraieCarte;
      }
      // Le collecteur d'images : un capteur reçoit les images que
      // repondreImageManquante pose pendant la permutation ; les
      // motifs de signature et les hachures voyagent en dataURL.
      var images = {};
      var capteur = {
        addImage: function (nom, donnees) {
          images[nom] = donnees;
        }
      };
      var noms = collecterNomsImages(carteAtelier.getStyle());
      carte = capteur;
      try {
        for (var i = 0; i < noms.length; i++) {
          if (noms[i] === "inexplorer-hachures") {
            capteur.addImage("inexplorer-hachures", imageHachures());
          } else {
            try { repondreImageManquante({ id: noms[i] }); } catch (err) {}
          }
        }
      } finally {
        carte = vraieCarte;
      }
      var imagesVoyage = {};
      for (var nomImage in images) {
        if (!Object.prototype.hasOwnProperty.call(images, nomImage)) continue;
        try {
          var d = images[nomImage];
          var largeur = d && d.width, hauteur = d && d.height;
          if (!largeur || !hauteur || !d.data) continue;
          var cv = document.createElement("canvas");
          cv.width = largeur;
          cv.height = hauteur;
          var c2v = cv.getContext("2d");
          var pixels = null;
          if (typeof ImageData !== "undefined" && d instanceof ImageData) {
            pixels = d;
          } else {
            pixels = new ImageData(new Uint8ClampedArray(d.data), largeur, hauteur);
          }
          c2v.putImageData(pixels, 0, 0);
          imagesVoyage[nomImage] = cv.toDataURL("image/png");
        } catch (err) {}
      }
      // Le style filtré : seuls les calques de STYLE voyagent, les
      // marqueurs POI vivants (commissions, rencontres, trace) restent
      // sur la carte de la Guilde.
      var styleBrut = carteAtelier.getStyle();
      var idsStyle = {};
      for (var s = 0; s < STYLE.layers.length; s++) idsStyle[STYLE.layers[s].id] = true;
      var calquesGardes = [];
      var sourcesUtilisees = {};
      for (var l = 0; l < styleBrut.layers.length; l++) {
        var calque = styleBrut.layers[l];
        if (idsStyle[calque.id]) {
          calquesGardes.push(calque);
          if (calque.source) sourcesUtilisees[calque.source] = true;
        }
      }
      var sourcesGardes = {};
      for (var nomSource in sourcesUtilisees) {
        if (Object.prototype.hasOwnProperty.call(styleBrut.sources || {}, nomSource)) {
          sourcesGardes[nomSource] = styleBrut.sources[nomSource];
        }
      }
      var contexte = {
        version: "v0-2-127",
        style: {
          version: styleBrut.version,
          glyphs: styleBrut.glyphs,
          sprite: styleBrut.sprite,
          layers: calquesGardes,
          sources: sourcesGardes
        },
        images: imagesVoyage,
        palette: dernierePalette || null,
        papier: possedePapierInexplorer(),
        detoures: {
          tampon: possedeDetoure("detourage-tampon"),
          rectangle: possedeDetoure("detourage-rectangle")
        },
        centre: [centre.lat, centre.lng],
        zoom: carte.getZoom()
      };
      var erreurQuota = false;
      try {
        localStorage.setItem("gc-composition-contexte", JSON.stringify(contexte));
      } catch (err) {
        erreurQuota = true;
      }
      if (erreurQuota) {
        cloturerAtelier("Le style de l'atelier est trop lourd pour voyager : réessaie, ou grave le cadre actuel.");
        return;
      }
      cloturerAtelier(null);
      location.href = "cartotheque.html";
    });
  }


  function graverCartouche(donneesPng, hache, cloturer) {
    var img = new Image();
    img.onload = function () {
      try {
        var pal = dernierePalette || ENC;
        var lg = img.width, ht = img.height;
        var bande = Math.max(70, Math.round(ht * 0.1));
        var cv = document.createElement("canvas");
        cv.width = lg;
        cv.height = ht + bande;
        var c2 = cv.getContext("2d");
        c2.drawImage(img, 0, 0);
        // Le cartouche : papier du style en usage, filet d'encre, titre,
        // date, sceau de l'arpenteur et attribution OpenStreetMap (ODbL).
        c2.fillStyle = pal.papier || ENC.papier;
        c2.fillRect(0, ht, lg, bande);
        c2.strokeStyle = pal.encre || ENC.encre;
        c2.lineWidth = 2;
        c2.strokeRect(1, 1, lg - 2, ht + bande - 2);
        var marge = 14;
        c2.fillStyle = pal.encre || ENC.encre;
        c2.textBaseline = "middle";
        c2.textAlign = "left";
        var taille = Math.max(13, Math.round(bande * 0.22));
        c2.font = "bold " + taille + "px Georgia, serif";
        c2.fillText("La Guilde des Cartographes", marge, ht + bande * 0.32);
        c2.font = Math.max(11, Math.round(taille * 0.8)) + "px Georgia, serif";
        var d = new Date();
        var heure = (d.getHours() < 10 ? "0" : "") + d.getHours() + " h " + (d.getMinutes() < 10 ? "0" : "") + d.getMinutes();
        c2.fillText("Feuille gravée le " + d.getDate() + " " + MOIS_FR[d.getMonth()] + " " + d.getFullYear() + " à " + heure, marge, ht + bande * 0.68);
        var r = bande * 0.28;
        dessinerSceau(c2, lg - marge - r - 6, ht + bande / 2, r, pal);
        c2.textAlign = "right";
        c2.font = "10px Georgia, serif";
        c2.fillText("Données cartographiques © OpenStreetMap contributors", lg - marge - r * 2 - 20, ht + bande / 2);
        c2.textAlign = "left";
        function p2(x) { return (x < 10 ? "0" : "") + x; }
        var nom = "carte-guilde-" + d.getFullYear() + p2(d.getMonth() + 1) + p2(d.getDate()) + "-" + p2(d.getHours()) + p2(d.getMinutes()) + ".png";
        deposerFeuille(cv, nom, hache, cloturer);
      } catch (err) {
        cloturer("La Cartothèque n'a pas pu graver le cartouche : réessaie.");
      }
    };
    img.onerror = function () {
      cloturer("La Cartothèque n'a pas pu lire son rendu : réessaie.");
    };
    img.src = donneesPng;
  }

  function dessinerSceau(c2, x, y, r, pal) {
    // La rose des vents, sceau de l'arpenteur : huit rayons, nord dressé
    c2.save();
    c2.strokeStyle = pal.encre || ENC.encre;
    c2.lineWidth = Math.max(1, r * 0.08);
    c2.beginPath();
    c2.arc(x, y, r, 0, Math.PI * 2);
    c2.stroke();
    for (var i = 0; i < 8; i++) {
      var a = i * Math.PI / 4 - Math.PI / 2;
      var l = (i % 2 === 0) ? r * 0.85 : r * 0.55;
      c2.beginPath();
      c2.moveTo(x, y);
      c2.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l);
      c2.stroke();
    }
    c2.fillStyle = pal.encre || ENC.encre;
    c2.font = "bold " + Math.max(8, Math.round(r * 0.45)) + "px Georgia, serif";
    c2.textAlign = "center";
    c2.fillText("N", x, y - r * 1.35);
    c2.restore();
  }

  // v0.2.127 : les propositions détachées de la gravure. La fonction
  // sert la feuille gravée du cadre actuel (deposerFeuille) comme la
  // feuille composée revenue de l'atelier (la reprise au boot) ; les
  // libellés des prompts ne bougent pas (le titre d'alliance, v0.2.114,
  // et celui du Marché, v0.2.126).
  function proposerFeuilleDeposee(leBlob, nom) {
    // v0.2.114 : la proposition à la Cartothèque de l'alliance suit
    // la gravure (partage ou téléchargement) : le module Alliance
    // dépose le PNG au bucket puis le RPC proposer_carte grave la
    // proposition ; garde défensive si le module manque.
    function proposerFeuilleAlliance() {
      if (!leBlob) return;
      var module = null;
      try { module = window.ALLIANCE; } catch (err) { module = null; }
      if (!module || typeof module.proposerCarte !== "function") return;
      var vouloir = false;
      try {
        vouloir = window.confirm("Proposer cette feuille à la Cartothèque de l'alliance ? L'Archiviste ou le Cartothécaire l'exposera.");
      } catch (err) { vouloir = false; }
      if (!vouloir) return;
      var titreDefaut = String(nom || "").replace(/\.png$/, "");
      var demande = null;
      try { demande = window.prompt("Titre de la feuille :", titreDefaut); } catch (err) { demande = titreDefaut; }
      if (!demande) return;
      module.proposerCarte(leBlob, demande).then(function (verdict) {
        if (verdict === "proposee") {
          statut("La feuille rejoint les propositions de la Cartothèque de l'alliance : l'Archiviste ou le Cartothécaire l'exposera.");
        } else if (verdict === "pleine") {
          statut("La Cartothèque de l'alliance est pleine (" + 20 + " cartes) : une feuille doit être écartée d'abord.");
        } else if (verdict === "hors_session" || verdict === "pas_membre") {
          statut("La proposition demande une session ouverte et une alliance : la feuille reste gravée.");
        } else if (verdict === "fichier_invalide" || verdict === "titre_invalide") {
          statut("Le grand livre refuse la feuille (" + verdict + ") : la feuille reste gravée.");
        } else {
          statut("La Cour répond : " + verdict);
        }
      })["catch"](function (e) {
        var m = (e && typeof e.message === "string") ? e.message : "";
        if (m === "trop_lourde") {
          statut("La feuille dépasse les 2 Mo du bucket : grave un cadre plus petit.");
          return;
        }
        statut("La proposition attend (réseau, session ou grand livre) : la feuille reste gravée, retente.");
      });
    }
    // v0.2.126 : la mise en vente au Marché des arpenteurs suit la
    // proposition à l'alliance. Vente individuelle, entre amis liés
    // (voliere.js porte le Marché, son bucket et ses RPC) ; la
    // bourse de l'acheteur paie chez lui, l'arpenteur encaisse à son
    // prochain passage.
    function proposerFeuilleMarche() {
      if (!leBlob) return;
      var module = null;
      try { module = window.VOLIERE; } catch (err) { module = null; }
      if (!module || typeof module.vendreCarte !== "function") return;
      var vouloir = false;
      try {
        vouloir = window.confirm("Mettre cette feuille en vente au Marché des arpenteurs ?");
      } catch (err) { vouloir = false; }
      if (!vouloir) return;
      var titreDefaut = String(nom || "").replace(/\.png$/, "");
      var demande = null;
      try { demande = window.prompt("Titre de la carte à vendre :", titreDefaut); } catch (err) { demande = titreDefaut; }
      if (!demande) return;
      var titreMarche = String(demande).trim();
      var prixDemande = null;
      try { prixDemande = window.prompt("Prix de vente en florins (1 à 10000) :", "100"); } catch (err) { prixDemande = "100"; }
      if (!prixDemande) return;
      var prixMarche = parseInt(prixDemande, 10);
      if (isNaN(prixMarche) || prixMarche < 1 || prixMarche > 10000) prixMarche = 100;
      module.vendreCarte(leBlob, titreMarche, prixMarche).then(function (verdict) {
        if (verdict === "posee") {
          statut("La feuille rejoint le Marché des arpenteurs : tes amis liés verront la vente à leur prochain passage.");
        } else if (verdict === "pleine") {
          statut("Ton étal du Marché est plein (10 cartes) : retire une carte de la vente d'abord.");
        } else {
          statut("Le Marché répond : " + verdict);
        }
      })["catch"](function (e) {
        var m = (e && typeof e.message === "string") ? e.message : "";
        if (m === "trop_lourde") {
          statut("La feuille dépasse les 2 Mo du bucket : grave un cadre plus petit.");
          return;
        }
        if (m === "hors_session") {
          statut("La mise en vente demande une session ouverte : la feuille reste gravée.");
          return;
        }
        if (m === "titre_invalide" || m === "prix_invalide") {
          statut("Le Marché refuse la mise en vente (" + m + ") : la feuille reste gravée.");
          return;
        }
        statut("La mise en vente attend (réseau, session ou grand livre) : la feuille reste gravée, retente.");
      });
    }
    proposerFeuilleAlliance();
    proposerFeuilleMarche();
  }

  // v0.2.127 : la feuille composée à l'atelier revient : elle reprend
  // le flux des propositions (alliance puis Marché), une seule fois
  // par venue : la clé est purgée avant tout, un refus ne re-propose
  // jamais deux fois la même feuille.
  function reprendreFeuilleComposee() {
    var stock = null;
    try { stock = localStorage.getItem("gc-feuille-composee"); } catch (err) { stock = null; }
    if (!stock) return;
    try { localStorage.removeItem("gc-feuille-composee"); } catch (err) {}
    var feuille = null;
    try { feuille = JSON.parse(stock); } catch (err) { feuille = null; }
    if (!feuille || !feuille.png || !feuille.nom) return;
    var blobFeuille = null;
    try { blobFeuille = dataURLVersBlob(feuille.png); } catch (err) { blobFeuille = null; }
    if (!blobFeuille) return;
    statut("La feuille " + feuille.nom + " revient de l'atelier : la Cartothèque attend tes propositions.");
    proposerFeuilleDeposee(blobFeuille, feuille.nom);
  }

  function deposerFeuille(cv, nom, hache, cloturer) {
    var leBlob = null;   // v0.2.114 : la feuille gravée peut rejoindre la Cartothèque de l'alliance
    function conclure() {
      var excuse = hache
        ? " (terres inconnues en papier d'inexploré)"
        : " (terres inconnues en blanc : le papier d'inexploré de Capucine, 120 fl, les hachure)";
      cloturer("La Cartothèque a gravé la feuille : " + nom + excuse);
      proposerFeuilleDeposee(leBlob, nom);
    }
    function telecharger(blob) {
      leBlob = blob;
      var url = URL.createObjectURL(blob);
      var a = document.createElement("a");
      a.href = url;
      a.download = nom;
      document.body.appendChild(a);
      a.click();
      setTimeout(function () {
        if (a.parentNode) a.parentNode.removeChild(a);
        URL.revokeObjectURL(url);
      }, 1500);
      conclure();
    }
    if (!cv.toBlob) {
      telecharger(dataURLVersBlob(cv.toDataURL("image/png")));
      return;
    }
    cv.toBlob(function (blob) {
      if (!blob) {
        cloturer("La Cartothèque n'a pas pu préparer la feuille : réessaie.");
        return;
      }
      leBlob = blob;
      var fichier = null;
      try {
        fichier = new File([blob], nom, { type: "image/png" });
      } catch (err) {
        fichier = null;
      }
      if (fichier && navigator.canShare && navigator.canShare({ files: [fichier] })) {
        navigator.share({ files: [fichier], title: "La Guilde des Cartographes" }).then(function () {
          conclure();
        })["catch"](function () {
          telecharger(blob);
        });
      } else {
        telecharger(blob);
      }
    }, "image/png");
  }

  function dataURLVersBlob(dataUrl) {
    var morceaux = dataUrl.split(",");
    var octets = atob(morceaux[1]);
    var bin = "";
    for (var i = 0; i < octets.length; i++) {
      bin += String.fromCharCode(octets.charCodeAt(i));
    }
    return new Blob([bin], { type: "image/png" });
  }

  // ---------- HUD ----------
  function rangIndex() {
    var idx = 0;
    var rendus = titresRendus(); // v0.2.56 : la voie des naturalistes n'existe qu'au second livre
    for (var i = 0; i < rendus.length; i++) {
      if (data.xp >= rendus[i].xp) idx = i;
    }
    return idx;
  }

  function rangTitre() {
    return titresRendus()[rangIndex()].titre;
  }

  function palier() {
    return Math.min(rangIndex(), 3);
  }

  function majHud() {
    var idx = rangIndex();
    var rendus = titresRendus();
    var t = rendus[idx];
    var suivant = rendus[idx + 1] || null;
    $("rang-titre").textContent = t.titre;
    if (suivant) {
      var pct = Math.max(0, Math.min(100, Math.round(((data.xp - t.xp) / (suivant.xp - t.xp)) * 100)));
      $("rang-xp").textContent = data.xp + " / " + suivant.xp + " XP";
      $("barre-xp-remplie").style.width = pct + "%";
    } else {
      $("rang-xp").textContent = data.xp + " XP";
      $("barre-xp-remplie").style.width = "100%";
    }
    $("florins").textContent = data.florins;
    $("cases").textContent = feuilles.size;
  }

  // ---------- Honneurs de la Guilde (v0.2.38) ----------
  // En jeu, franchir un rang déclenche la cérémonie : carton de promotion,
  // dotation en florins et don de la Guilde (l'article déjà possédé se
  // rembourse). Les drapeaux data.honneurs.verses garantissent qu'aucun
  // rang ne paie deux fois, quel que soit le chemin (jeu, boot, import).
  function honneursData() {
    if (!data.honneurs || typeof data.honneurs !== "object") data.honneurs = { verses: {}, dons: {} };
    if (!data.honneurs.verses) data.honneurs.verses = {};
    if (!data.honneurs.dons) data.honneurs.dons = {};
    return data.honneurs;
  }

  function franchirHonneurs() {
    var franchis = [];
    while (dernierRang < rangIndex()) {
      dernierRang++;
      var h = HONNEURS_RANGS[dernierRang] || null;
      var total = h ? h.dotation : 0;
      var phrase = "";
      if (h) {
        for (var j = 0; j < h.dons.length; j++) {
          var don = h.dons[j];
          var offert = null;
          if (window.Commissions && typeof window.Commissions.appliquerDonHonneur === "function") {
            offert = window.Commissions.appliquerDonHonneur(don);
          }
          if (offert === true) {
            honneursData().dons[don.id] = true;
            phrase += (phrase ? " ; " : "") + "la Guilde t'offre " + don.nom;
          } else if (offert === false && don.prix > 0) {
            total += don.prix;
            phrase += (phrase ? " ; " : "") + don.nom + " déjà en ta possession : " + don.prix + " fl remboursés";
          }
        }
        honneursData().verses[h.cle] = true;
      }
      data.florins += total;
      franchis.push({ rang: dernierRang, titre: TITRES[dernierRang].titre, dotation: h ? h.dotation : 0, verse: total, phrase: phrase });
    }
    if (!franchis.length) return null;
    if (franchis.length === 1) {
      var f = franchis[0];
      celebrer("Promotion de la Guilde",
        "La Guilde te nomme " + f.titre + " ! Dotation de " + f.dotation + " fl" +
        (f.phrase ? ", et " + f.phrase : "") + ".");
    } else {
      var titresF = [];
      var sommeF = 0;
      for (var iF = 0; iF < franchis.length; iF++) { titresF.push(franchis[iF].titre); sommeF += franchis[iF].verse; }
      celebrer("Honneurs de la Guilde",
        "La Guilde te nomme " + titresF.join(", puis ") + " ! " + sommeF + " fl versés en dotations" +
        (franchis[franchis.length - 1].phrase ? ", et " + franchis[franchis.length - 1].phrase : "") + ".");
    }
    statut("La Guilde te nomme " + TITRES[dernierRang].titre + " !");
    majHud();
    return franchis;
  }

  // v0.2.56 : le tournant du récit. La quête qui clôt le premier livre
  // appelle Core.ouvrirLivre(2) : la bascule s'écrit dans la sauvegarde,
  // la voie des naturalistes s'ouvre dans l'échelle des rangs, et les
  // honneurs rattrapent l'XP déjà gagnée au-dessus du Grand Maître (le
  // Cabinet du naturaliste, l'herbier, le croquis botanique et l'onglet
  // Botaniste du carnet suivent, chacun lit NATURALISTE.disponible()).
  function ouvrirLivre(n) {
    if (typeof n !== "number" || n < 2) return null;
    if (typeof data.livre === "number" && data.livre >= n) return null;
    data.livre = n;
    majHud();
    sauver();
    var franchis = franchirHonneurs();
    statut("Le second livre de la Guilde s'ouvre : la voie des explorateurs-naturalistes est à toi, le Cabinet du naturaliste t'attend.");
    return franchis;
  }

  // Rétrocharge : au chargement d'une sauvegarde (ou à l'import), les rangs
  // déjà atteints qu'aucun drapeau ne couvre se versent d'un coup. Les dons
  // se patchent dans la sauvegarde persistée (les commissions ne sont pas
  // encore initialisées), le versement s'écrit AUSSITÔT, le carton attend
  // la carte prête (patron de la prime des feuilles).
  function donDejaPossede(lu, don) {
    var c = (lu && lu.commissions) || data.commissions;
    if (!c || typeof c !== "object") return false;
    if (don.type === "style") {
      return !!(c.boutique && Array.isArray(c.boutique.achats) && c.boutique.achats.indexOf(don.id) !== -1);
    }
    return !!(c.optique && Array.isArray(c.optique.achats) && c.optique.achats.indexOf(don.id) !== -1);
  }

  function appliquerDonSurSauvegarde(lu, don) {
    if (!lu) return;
    if (!lu.commissions || typeof lu.commissions !== "object") lu.commissions = {};
    var c = lu.commissions;
    if (don.type === "style") {
      if (!c.boutique || !Array.isArray(c.boutique.achats)) {
        c.boutique = { style: "parchemin", achats: [], couleurs: [] };
      }
      if (c.boutique.achats.indexOf(don.id) === -1) {
        c.boutique.achats.push(don.id);
        c.boutique.style = don.id; // l'atlas d'honneur s'applique en arrivant
      }
    } else {
      if (!c.optique || !Array.isArray(c.optique.achats)) {
        c.optique = { achats: [] };
      }
      if (c.optique.achats.indexOf(don.id) === -1) {
        c.optique.achats.push(don.id);
        // v0.2.44 : la rose des vents, don du rang d'Arpenteur, devient la
        // boussole en usage (elle remplace le compas, plus d'ornement posé).
        if (don.id === "rose") c.optique.boussole = "rose";
      }
    }
    data.commissions = c;
  }

  function verserHonneurs(lu, immediat) {
    var hon = honneursData();
    var verses = {};
    var cle;
    if (lu && lu.honneurs && lu.honneurs.verses && typeof lu.honneurs.verses === "object") {
      for (cle in lu.honneurs.verses) verses[cle] = true;
    }
    for (cle in hon.verses) verses[cle] = true;
    var donsMarques = {};
    var d0;
    for (d0 in hon.dons) donsMarques[d0] = true;
    var rangMax = rangIndex();
    var total = 0;
    var promotions = [];
    var donsOfferts = [];
    var remboursements = [];
    var restitutions = [];
    for (var i = 1; i <= rangMax; i++) {
      var h = HONNEURS_RANGS[i];
      if (!h) continue;
      if (verses[h.cle] === true) {
        // v0.2.75 : un rang déjà versé ne se repaie JAMAIS, mais la
        // Guilde REND ses dons : un don manquant (sauvegarde perdue,
        // parchemin d'import vieilli) se réapplique, sans rien devoir.
        // Incident du 2026-12-26 : la rose des vents du rang Arpenteur
        // ne revenait plus après le chargement d'un parchemin qui
        // disait le rang versé mais n'emportait pas le don.
        for (var j2 = 0; j2 < h.dons.length; j2++) {
          var donVieux = h.dons[j2];
          if (!donsMarques[donVieux.id] && !donDejaPossede(lu, donVieux)) {
            appliquerDonSurSauvegarde(lu, donVieux);
            donsMarques[donVieux.id] = true;
            restitutions.push(donVieux);
          }
        }
        continue;
      }
      total += h.dotation;
      promotions.push({ rang: i, titre: TITRES[i].titre, dotation: h.dotation });
      for (var j = 0; j < h.dons.length; j++) {
        var don = h.dons[j];
        if (donDejaPossede(lu, don)) {
          if (don.prix > 0) { total += don.prix; remboursements.push(don); }
        } else {
          appliquerDonSurSauvegarde(lu, don);
          donsOfferts.push(don);
          donsMarques[don.id] = true;
        }
      }
      verses[h.cle] = true;
    }
    hon.verses = verses;
    hon.dons = donsMarques;
    if (!promotions.length && !restitutions.length) return null;
    data.florins += total;
    var bilan = { promotions: promotions, florins: total, dons: donsOfferts, remboursements: remboursements, restitutions: restitutions };
    // Le versement s'écrit AUSSITÔT dans la sauvegarde persistée : fermer le
    // jeu avant le premier mouvement ne perd rien, recharger ne re-paie pas.
    // (Relecture du brut courant : la prime des feuilles a pu écrire avant.)
    if (immediat) {
      try {
        var brutH = localStorage.getItem(CLE_SAUVEGARDE);
        if (brutH) {
          var luH = JSON.parse(brutH);
          luH.florins = (typeof luH.florins === "number" ? luH.florins : 0) + total;
          luH.honneurs = { verses: verses, dons: donsMarques };
          if (lu && lu.commissions && typeof lu.commissions === "object") {
            luH.commissions = lu.commissions; // les dons (et l'atlas) y sont patchés
          }
          localStorage.setItem(CLE_SAUVEGARDE, JSON.stringify(luH));
        }
      } catch (err) {}
    }
    return bilan;
  }

  function annoncerHonneurs(bilan) {
    if (!bilan) return;
    // v0.2.75 : la restitution seule (rang versé, don manquant rendu)
    // a sa propre voix : rien à payer, rien à promouvoir.
    if (!bilan.promotions.length && bilan.restitutions && bilan.restitutions.length) {
      var nomsRendus = [];
      for (var r0 = 0; r0 < bilan.restitutions.length; r0++) nomsRendus.push(bilan.restitutions[r0].nom);
      celebrer("Honneurs de la Guilde",
        "La Guilde te rend " + nomsRendus.join(", ") +
        " : un don de rang versé ne se perd jamais.");
      statut("Honneurs de la Guilde : " + nomsRendus.join(", ") + " rendu(s).");
      return;
    }
    var titres = [];
    for (var i = 0; i < bilan.promotions.length; i++) titres.push(bilan.promotions[i].titre);
    var phrase = "L'Atlas reconnaît le chemin déjà parcouru : " + titres.join(", ") + ". " +
      bilan.florins + " fl versés en dotations";
    if (bilan.dons.length) {
      var nomsDons = [];
      for (var j = 0; j < bilan.dons.length; j++) nomsDons.push(bilan.dons[j].nom);
      phrase += ", et la Guilde t'offre " + nomsDons.join(", ");
    }
    if (bilan.remboursements.length) {
      var nomsR = [];
      for (var k = 0; k < bilan.remboursements.length; k++) nomsR.push(bilan.remboursements[k].nom);
      phrase += " (" + nomsR.join(", ") + " déjà en ta possession : prix remboursé)";
    }
    phrase += ".";
    if (bilan.restitutions && bilan.restitutions.length) {
      var nomsR2 = [];
      for (var k2 = 0; k2 < bilan.restitutions.length; k2++) nomsR2.push(bilan.restitutions[k2].nom);
      phrase += " La Guilde te rend " + nomsR2.join(", ") + " : un don de rang versé ne se perd jamais.";
    }
    celebrer("Honneurs de la Guilde", phrase);
    statut("Honneurs de la Guilde : " + bilan.florins + " fl versés pour tes rangs gagnés avant cette mise à jour.");
  }

  function ajouterXp(n) {
    data.xp += n;
    franchirHonneurs(); // v0.2.38 : chaque rang franchi verse dotation et don
    majHud();
    sauver();
  }

  function ajouterFlorins(n) {
    data.florins += n;
    majHud();
    sauver();
  }

  // ---------- Célébrations : le carton parchemin des grands moments ----------
  var veilleCelebration = null;
  function celebrer(titre, texte, echec) {
    var el = $("celebration");
    if (!el) return;
    el.textContent = "";
    var fort = document.createElement("strong");
    fort.className = "celebration-titre";
    fort.textContent = titre;
    el.appendChild(fort);
    var p = document.createElement("p");
    p.textContent = texte;
    el.appendChild(p);
    el.classList.remove("cache");
    el.classList.remove("celebration-ouverte");
    el.classList.remove("celebration-echec");
    void el.offsetWidth; // force le recalcul : l'animation rejoue même si le carton était déjà passé par là
    el.classList.add("celebration-ouverte");
    if (echec) el.classList.add("celebration-echec"); // verdict manqué : liseré rouge braise
    if (veilleCelebration) clearTimeout(veilleCelebration);
    veilleCelebration = setTimeout(function () {
      el.classList.add("cache");
      el.classList.remove("celebration-ouverte");
      el.classList.remove("celebration-echec");
      veilleCelebration = null;
    }, 4200);
  }

  // ---------- Persistance ----------
  function sauver() {
    data.feuilles = Array.from(feuilles);
    data.guilde = Array.from(guilde);
    data.feuillesAlliance = Array.from(feuillesAlliance);
    data.atlasCurseur = atlasCurseur;
    data.triangulation = { rayons: visees };
    // v0.2.37 : les repères de l'arpenteur voyagent dans la sauvegarde
    data.marqueurs = { liste: marqueursPerso };
    if (window.Commissions && typeof window.Commissions.etatPourSauvegarde === "function") {
      data.commissions = window.Commissions.etatPourSauvegarde();
    }
    // v0.2.46 : l'herbier du Cabinet du naturaliste voyage dans la sauvegarde
    if (window.NATURALISTE && typeof window.NATURALISTE.etatPourSauvegarde === "function") {
      data.naturaliste = window.NATURALISTE.etatPourSauvegarde();
    }
    // v0.2.50 : les pages du Carnet de croquis voyagent dans la sauvegarde
    if (window.CARNET && typeof window.CARNET.etatPourSauvegarde === "function") {
      data.carnet = window.CARNET.etatPourSauvegarde();
    }
    // v0.2.73 : l'horodatage de l'appareil, pour comparer au Nuage.
    data.dateMaj = Date.now();
    try {
      localStorage.setItem(CLE_SAUVEGARDE, JSON.stringify(data));
    } catch (err) {
      statut("Impossible de sauvegarder (stockage plein ?)");
    }
    // v0.2.73 : le Nuage de la Guilde emporte une copie sur le compte
    // quand une session vit. window.NUAGE est facultatif : sans lui, le
    // jeu reste exactement celui d'avant, et le nuage n'est jamais
    // bloquant (l'appareil reste la source de vérité).
    if (window.NUAGE && typeof window.NUAGE.enregistrer === "function") {
      try { window.NUAGE.enregistrer(contenuExport()); } catch (err) { /* le nuage attend */ }
    }
  }

  // ---------- Prime des feuilles (v0.2.27) : la Guilde paie l'encre déjà posée ----------
  // À la mise à jour, l'Atlas verse 1 fl par feuille déjà DÉCOUVERTE en
  // marchant : le travail d'avant n'est pas perdu, il se paie. La prime se
  // verse UNE SEULE FOIS : le drapeau voyage dans la sauvegarde (et les
  // exports) ET dans sa propre clé locale, le premier mouvement pouvant
  // tarder à écrire la sauvegarde. Les feuilles de la Guilde (papier
  // pré-cartographié) ne comptent pas : seules tes feuilles marchées paient.
  function verserPrimeFeuilles(lu) {
    if (lu && lu.primeFeuilles === true) data.primeFeuilles = true; // le drapeau survit aux recharges sans re-payer
    var dejaVu = false;
    try { dejaVu = !!localStorage.getItem(CLE_PRIME_FEUILLES); } catch (err) {}
    var prime = null;
    if (feuilles.size > 0 && (!lu || lu.primeFeuilles !== true) && !dejaVu) {
      var florins = PRIME_FEUILLES_FL * feuilles.size;
      data.florins += florins;
      data.primeFeuilles = true;
      prime = { feuilles: feuilles.size, florins: florins };
      // Le versement s'écrit AUSSITÔT dans la sauvegarde existante (florins
      // et drapeau seuls, rien d'autre ne bouge : commissions pas encore
      // initialisées) : fermer le jeu avant le premier mouvement ne perd
      // rien, recharger ne re-paye pas.
      try {
        var brutPrime = localStorage.getItem(CLE_SAUVEGARDE);
        if (brutPrime) {
          var luPrime = JSON.parse(brutPrime);
          luPrime.florins = (typeof luPrime.florins === "number" ? luPrime.florins : 0) + florins;
          luPrime.primeFeuilles = true;
          localStorage.setItem(CLE_SAUVEGARDE, JSON.stringify(luPrime));
        }
      } catch (err) {}
    }
    if (!dejaVu) {
      // Nouveau joueur ou premier passage : la clé se pose d'emblée, une
      // carte qui commence après la mise à jour ne touchera jamais la prime.
      try { localStorage.setItem(CLE_PRIME_FEUILLES, "v0-2-27"); } catch (err) {}
    }
    return prime;
  }

  function annoncerPrimeFeuilles(prime) {
    if (!prime) return;
    celebrer("Prime de la Guilde", "L'Atlas paie l'encre déjà posée : " + prime.feuilles +
      " feuille(s) découverte(s) avant cette mise à jour, " + prime.florins +
      " fl versés (" + PRIME_FEUILLES_FL + " fl par feuille).");
    statut("Prime de la Guilde : " + prime.florins + " fl versés pour tes " +
      prime.feuilles + " feuille(s) déjà cartographiée(s).");
  }

  function charger() {
    var lu = null;
    try {
      var brut = localStorage.getItem(CLE_SAUVEGARDE);
      if (brut) {
        lu = JSON.parse(brut);
        if (Array.isArray(lu.feuilles)) feuilles = new Set(lu.feuilles);
        if (Array.isArray(lu.guilde)) guilde = new Set(lu.guilde);
        if (Array.isArray(lu.feuillesAlliance)) feuillesAlliance = new Set(lu.feuillesAlliance); // v0.2.85 : l'atlas revient
        if (Array.isArray(lu.feuillesFragmentees)) data.feuillesFragmentees = lu.feuillesFragmentees; // v0.2.90 : les certificats vendus ne se réimpriment pas
        if (Array.isArray(lu.triangulationsEquipeAppliquees)) data.triangulationsEquipeAppliquees = lu.triangulationsEquipeAppliquees; // les triangulations d'équipe déjà appliquées ne paient pas deux fois
        if (typeof lu.atlasCurseur === "number") atlasCurseur = lu.atlasCurseur;
        if (typeof lu.xp === "number") data.xp = lu.xp;
        if (typeof lu.florins === "number") data.florins = lu.florins;
        if (lu.commissions) data.commissions = lu.commissions;
        if (lu.naturaliste) data.naturaliste = lu.naturaliste; // v0.2.46 : herbier et lettre de créance
        if (lu.carnet) data.carnet = lu.carnet; // v0.2.50 : pages du Carnet de croquis
        if (lu.triangulation && Array.isArray(lu.triangulation.rayons)) visees = lu.triangulation.rayons.slice();
        if (lu.marqueurs && Array.isArray(lu.marqueurs.liste)) marqueursPerso = lu.marqueurs.liste.slice();
        if (typeof lu.nomSauvegarde === "string") data.nomSauvegarde = lu.nomSauvegarde;
        if (typeof lu.capteurCapInverse === "boolean") data.capteurCapInverse = lu.capteurCapInverse;
        if (typeof lu.livre === "number") data.livre = lu.livre; // v0.2.56 : le second livre ouvert par le tournant du récit
        if (typeof lu.dateMaj === "number") data.dateMaj = lu.dateMaj; // v0.2.73 : l'horodatage suit la sauvegarde (comparaison au Nuage)
      }
    } catch (err) {
      statut("Sauvegarde illisible, départ à zéro");
    }
    dernierRang = rangIndex();
    primeFeuillesEnAttente = verserPrimeFeuilles(lu); // le carton s'ouvre une fois la carte prête
    honneursEnAttente = verserHonneurs(lu, true); // v0.2.38 : les rangs d'avant la mise à jour se paient aussi
  }

  // v0.2.73 : le paquet exporté, un seul artisan pour le parchemin
  // téléchargé ET la copie du Nuage (mêmes champs, même vérité).
  function contenuExport() {
    return {
      jeu: "guilde-cartographes",
      version: 4,
      date: new Date().toISOString(),
      dateMaj: typeof data.dateMaj === "number" ? data.dateMaj : Date.now(), // v0.2.73
      xp: data.xp,
      florins: data.florins,
      feuilles: data.feuilles,
      guilde: data.guilde,
      feuillesAlliance: data.feuillesAlliance, // v0.2.85 : l'atlas de l'alliance suit l'export
      feuillesFragmentees: data.feuillesFragmentees || [], // v0.2.90 : les feuilles déjà certifiées ne se réimpriment pas
      triangulationsEquipeAppliquees: data.triangulationsEquipeAppliquees || [], // les triangulations d'équipe suivent l'export
      atlasCurseur: typeof data.atlasCurseur === "number" ? data.atlasCurseur : 0,
      commissions: data.commissions,
      naturaliste: data.naturaliste || null, // v0.2.46 : herbier du Cabinet
      carnet: data.carnet || null, // v0.2.50 : pages du Carnet de croquis
      triangulation: data.triangulation,
      marqueurs: data.marqueurs,
      primeFeuilles: data.primeFeuilles === true,
      honneurs: data.honneurs || { verses: {}, dons: {} },
      livre: data.livre || 1, // v0.2.56 : le second livre ouvert par le tournant du récit
      capteurCapInverse: data.capteurCapInverse === true
    };
  }

  function exporter() {
    data.feuilles = Array.from(feuilles);
    data.guilde = Array.from(guilde);
    data.feuillesAlliance = Array.from(feuillesAlliance); // v0.2.85 : l'atlas voyage aussi
    data.atlasCurseur = atlasCurseur;
    // Le nom de la sauvegarde se choisit ici (v0.2.22) : il titre le
    // parchemin exporté ; annuler arrête l'export, et le dernier nom
    // donné revient en proposition au prochain passage.
    var nom = window.prompt("Nom de la sauvegarde :", data.nomSauvegarde || "");
    if (nom === null) {
      statut("Export annulé : la sauvegarde reste dans le jeu.");
      return;
    }
    nom = nom.replace(/[\\\/:*?"<>|]/g, " ").replace(/\s+/g, " ").trim().slice(0, 40);
    data.nomSauvegarde = nom;
    sauver(); // le nom survit à la session, proposé au prochain export
    var contenu = contenuExport();
    var blob = new Blob([JSON.stringify(contenu)], { type: "application/json" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "guilde-cartographes-" + (nom || "sauvegarde") + ".json";
    document.body.appendChild(a);
    a.click();
    setTimeout(function () {
      URL.revokeObjectURL(a.href);
      a.remove();
    }, 2000);
    statut("Sauvegarde téléchargée : guilde-cartographes-" + (nom || "sauvegarde") + ".json");
  }

  // ---------- GPS ----------
  // v0.2.112 : le premier fix de la session recentre la carte sur
  // l'arpenteur ; les suivants se contentent de déplacer le marqueur.
  var premierFixRecu = false;

  function surFix(pos) {
    var lat = pos.coords.latitude;
    var lon = pos.coords.longitude;
    var precision = pos.coords.accuracy || 0;
    dernierePosition = [lon, lat];
    if (pos.coords.altitude !== null && pos.coords.altitude !== undefined && isFinite(pos.coords.altitude)) {
      derniereAltitude = pos.coords.altitude;
    }
    if (marqueur) marqueur.setLngLat(dernierePosition);
    // v0.2.112 : à l'ouverture, le premier fix recentre la carte sur
    // l'arpenteur, sans attendre le bouton Localiser ; les fix suivants
    // ne recentrent plus, le bouton garde son métier.
    if (!premierFixRecu && carte) {
      premierFixRecu = true;
      carte.jumpTo({ center: dernierePosition, zoom: Math.max(carte.getZoom(), 15) });
    }
    // La vue subjective suit le regard. Sans boussole capteur, la direction de
    // marche oriente la carte ; avec boussole, le cap GPS la recalle en marchant
    // (les boussoles de téléphone dérivent). Seuil volontairement haut : un GPS
    // immobile invente parfois une vitesse, la carte ne doit pas tourner seule.
    if (capActif && pos.coords.heading !== null && pos.coords.heading !== undefined && isFinite(pos.coords.heading) &&
        pos.coords.speed !== undefined && pos.coords.speed !== null && pos.coords.speed > 1.2) {
      var cap = ((pos.coords.heading % 360) + 360) % 360;
      if (capRecu) {
        recalerCap(cap);
      } else {
        dernierCap = cap;
        haloRegard(cap);
        orienterCarte(cap);
      }
    }
    var nouvellesCles = revelerCles(lat, lon);
    var nouvelles = nouvellesCles.length;
    if (nouvelles > 0) {
      sauver();
      majBrouillard();
      majHud();
      // v0.2.84 : chaque feuille marchée profite à l'alliance entière
      // (un demi-florin par feuille NOUVELLE à la Caisse commune, et
      // l'Atlas partagé pendant les expéditions), si le volet Alliance
      // est là ; garde défensive s'il manque.
      if (window.ALLIANCE && typeof window.ALLIANCE.partagerFeuilles === "function") {
        window.ALLIANCE.partagerFeuilles(nouvellesCles);
      }
    }
    // v0.2.105 : l'avant-poste t'accoste — chaque fix passe la main à
    // l'Alliance (garde défensive) : à 250 m d'un campement ⛺, le
    // panneau de l'avant-poste s'ouvre une fois par poste.
    if (window.ALLIANCE && typeof window.ALLIANCE.regarderApproche === "function") {
      window.ALLIANCE.regarderApproche(lat, lon);
    }
    if (moduleCommissionsInit && window.Commissions) {
      window.Commissions.surFix(lat, lon);
    } else {
      statut("Position ±" + Math.round(precision) + " m, " + nouvelles + " feuille(s) posée(s)");
    }
  }

  function erreurGps(err) {
    var messages = {
      1: "Localisation refusée, autorise-la dans le navigateur",
      2: "Position indisponible",
      3: "Délai dépassé"
    };
    statut(messages[err.code] || "Erreur de localisation");
  }

  function demarrerGps() {
    if (!("geolocation" in navigator)) {
      statut("Géolocalisation non disponible");
      return;
    }
    statut("Recherche de ta position : la carte te rejoindra au premier fix.");
    navigator.geolocation.watchPosition(surFix, erreurGps, {
      enableHighAccuracy: true,
      maximumAge: 5000,
      timeout: 20000
    });
  }

  // ---------- Vue subjective : la carte suit ton regard ----------
  // Le cap du haut de l'écran (boussole du téléphone, degrés, 0 = nord,
  // sens horaire) oriente la carte : ce que tu as devant toi est en haut.
  var capActif = false;
  var capRecu = false;
  var dernierBearingCarte = null;
  var veilleCap = null;

  // La boussole frémit à l'arrêt : le cap est lissé (moyenne circulaire) pour
  // que la carte ne pivote pas toute seule sur un téléphone posé à plat.
  var capLisse = null;
  function lisserCap(cap) {
    if (capLisse === null) { capLisse = cap; return cap; }
    var ecart = ((cap - capLisse) % 360 + 540) % 360 - 180;
    // Lissage adaptatif : la boussole frémit à l'arrêt (lissage fort sur les
    // petits écarts), mais la carte doit suivre vite un vrai mouvement de
    // tête (lissage léger au-delà de 25° d'écart).
    var douceur = Math.abs(ecart) < 8 ? 0.15 : (Math.abs(ecart) > 25 ? 0.45 : 0.3);
    capLisse = (capLisse + ecart * douceur + 360) % 360;
    return capLisse;
  }

  // Le halo de vision : un cône de fanal projeté depuis le marqueur du joueur,
  // qui montre où porte le regard ; le marqueur reste un point, sans aiguille.
  var elHalo = null;
  function haloRegard(cap) {
    if (!capActif || !elHalo) return;
    elHalo.style.display = "block";
    // La carte tourne sous le marqueur (orienterCarte : bearing = cap, ce
    // que tu as devant toi est en haut) mais le halo, posé en DOM, ne
    // tourne pas avec elle. Pour rester collé au regard, il retranche le
    // bearing courant de la carte : au repos (bearing 0) le cône pointe
    // vers le cap, et une fois la carte orientée (bearing = cap) il
    // revient TOUJOURS pointer vers le haut de l'écran. Normalisation
    // sur ]−180, 180] pour que la transition CSS prenne le chemin court.
    var b = (carte && typeof carte.getBearing === "function") ? carte.getBearing() : 0;
    var rotation = ((cap - b) % 360 + 540) % 360 - 180;
    elHalo.style.transform = "rotate(" + Math.round(rotation * 10) / 10 + "deg)";
  }
  function eteindreHalo() {
    if (elHalo) elHalo.style.display = "none";
  }

  function orienterCarte(cap) {
    if (!carte) return;
    // MapLibre tourne la carte dans le sens horaire : bearing = cap met
    // la direction du regard (0 = nord, sens horaire) en haut de l'écran.
    // (v0.2.27 : l'ancien −cap orientait la carte à l'envers, et le halo
    // compensait en sens inverse : les deux erreurs se masquaient.)
    var cible = ((cap % 360) + 360) % 360;
    if (dernierBearingCarte !== null) {
      var ecart = Math.abs(((cible - dernierBearingCarte) % 360 + 540) % 360 - 180);
      if (ecart < 3) return; // on ne secoue pas la carte pour un frémissement
    }
    dernierBearingCarte = cible;
    // Rotation courte : les caps s'enchaînent et chaque easeTo annulerait le
    // précédent dans un effet élastique ; 120 ms suivent le regard sans onduler.
    carte.easeTo({ bearing: cible, duration: 120 });
  }

  // Recalage du regard : en marchant, le cap GPS (le vrai cap de déplacement)
  // corrige la dérive de la boussole du téléphone, qui subit les distorsions
  // magnétiques locales. Léger (10 % par fix) et seulement au-delà de 12°
  // d'écart : la boussole garde sa réactivité, le GPS la remet droit.
  function recalerCap(capGps) {
    if (capLisse === null) return;
    var ecart = ((capGps - capLisse) % 360 + 540) % 360 - 180;
    if (Math.abs(ecart) < 12) return; // la boussole a peut-être raison
    capLisse = (capLisse + ecart * 0.1 + 360) % 360;
    dernierCap = capLisse;
    haloRegard(capLisse);
    orienterCarte(capLisse);
  }

  function surCap(evenement) {
    var cap = null;
    // iOS : webkitCompassHeading est déjà le cap (0 = nord, sens horaire)
    if (evenement.webkitCompassHeading !== undefined && evenement.webkitCompassHeading !== null) {
      cap = evenement.webkitCompassHeading;
    } else if (evenement.absolute === true && evenement.alpha !== null && evenement.alpha !== undefined) {
      // Android (deviceorientationabsolute) : alpha est anti-horaire
      cap = (360 - evenement.alpha) % 360;
    }
    if (cap === null || !isFinite(cap)) return;
    capRecu = true;
    cap = ((cap % 360) + 360) % 360;
    if (data.capteurCapInverse) cap = (cap + 180) % 360; // v0.2.28 : boussole du téléphone lue à l'envers
    cap = lisserCap(cap);
    dernierCap = cap;
    haloRegard(cap);
    orienterCarte(cap);
  }

  function ecouterOrientation() {
    if ("ondeviceorientationabsolute" in window) {
      window.addEventListener("deviceorientationabsolute", surCap);
    } else {
      window.addEventListener("deviceorientation", surCap);
    }
    // Si aucun cap ne arrive, le GPS prendra le relais en marchant.
    veilleCap = setTimeout(function () {
      if (!capRecu) statut("Pas de boussole ici : la carte suivra ta direction de marche en bougeant.");
    }, 3000);
  }

  function arreterEcouteCap() {
    window.removeEventListener("deviceorientationabsolute", surCap);
    window.removeEventListener("deviceorientation", surCap);
    if (veilleCap) { clearTimeout(veilleCap); veilleCap = null; }
  }

  function basculerCap() {
    var bouton = $("btn-cap");
    if (capActif) {
      capActif = false;
      arreterEcouteCap();
      eteindreHalo();
      capLisse = null;
      dernierBearingCarte = null;
      if (carte) carte.easeTo({ bearing: 0, pitch: 0, duration: 300 });
      if (bouton) bouton.setAttribute("aria-pressed", "false");
      statut("Vue subjective coupée : le nord reprend sa place en haut de la carte.");
      return;
    }
    capActif = true;
    if (bouton) bouton.setAttribute("aria-pressed", "true");
    // Vue à la première personne : la carte se penche vers l'horizon, tu
    // regardes au loin ; le monde redeviendra plat au retour au nord.
    if (carte) carte.easeTo({ pitch: 45, duration: 400 });
    var DOE = window.DeviceOrientationEvent;
    if (DOE && typeof DOE.requestPermission === "function") {
      // iOS 13+ : la permission capteur se demande dans un geste utilisateur
      DOE.requestPermission().then(function (rep) {
        if (rep === "granted") ecouterOrientation();
        else {
          capActif = false;
          if (bouton) bouton.setAttribute("aria-pressed", "false");
          statut("Capteur refusé : la vue subjective ne peut pas suivre ton regard.");
        }
      }).catch(function () {
        ecouterOrientation();
      });
    } else if (DOE || "ondeviceorientation" in window) {
      ecouterOrientation();
    } else {
      ecouterOrientation();
    }
    statut("Vue subjective : la carte tourne dans le sens où tu regardes.");
  }

  // ---------- Inversion du capteur (v0.2.28) ----------
  // Diagnostic : le calcul d'orientation est bon depuis la v0.2.27 (bearing
  // = cap), mais sur ce téléphone la carte pointe le nord quand on fait
  // face au sud : la boussole du magnétomètre annonce le cap opposé (capteur
  // monté à l'envers, ou téléphone tenu haut-parleur vers soi). Aucune
  // auto-détection : un faux positif réel existe (marcher en pointant le
  // téléphone derrière soi). L'inversion se choisit donc à la main, par
  // appui long sur 🧭 Regard, et ne touche QUE les lectures boussole dans
  // surCap : le cap GPS reste vrai par nature.
  function inverserCapteur() {
    data.capteurCapInverse = !data.capteurCapInverse;
    var inverse = data.capteurCapInverse === true;
    if (capLisse !== null) {
      // Le cap lissé se retourne aussitôt : halo et carte suivent sans
      // attendre la prochaine lecture boussole.
      capLisse = (capLisse + 180) % 360;
      dernierCap = capLisse;
      if (capActif) {
        haloRegard(capLisse);
        orienterCarte(capLisse);
      }
    }
    if (inverse) {
      statut("🧭 Cap du capteur inversé : la boussole de ce téléphone lisait le nord à l'envers.");
    } else {
      statut("🧭 Cap du capteur rétabli : la boussole reprend son sens d'origine.");
    }
  }

  // ---------- Triangulation : trois visées, un triangle, son cœur sur la carte ----------
  function destination(lat, lon, cap, dist) {
    var R = 6371000;
    var d = dist / R;
    var br = cap * Math.PI / 180;
    var l1 = lat * Math.PI / 180, g1 = lon * Math.PI / 180;
    var l2 = Math.asin(Math.sin(l1) * Math.cos(d) + Math.cos(l1) * Math.sin(d) * Math.cos(br));
    var g2 = g1 + Math.atan2(Math.sin(br) * Math.sin(d) * Math.cos(l1), Math.cos(d) - Math.sin(l1) * Math.sin(l2));
    return { lat: l2 * 180 / Math.PI, lon: ((g2 * 180 / Math.PI + 540) % 360) - 180 };
  }

  // ---------- v0.2.116 : les faisceaux, géométrie du recoupement ----------
  // La photo n'ouvre plus une ligne mais un SECTEUR : sommet = position
  // de l'arpenteur, axe = cap au moment de la photo, demi-ouverture
  // 30 degres, rayon = portee de l'optique. Tout se calcule en plan
  // local (patron de la projection : kx = 111320 x cos(latitude
  // moyenne), ky = 111320), puis revient en degres pour la carte.
  function polygoneFaisceau(v, kx, ky) {
    var ouverture = VISEE_DEMI_OUVERTURE_DEG * Math.PI / 180;
    var cap = (v.cap || 0) * Math.PI / 180;
    var sx = v.lon * kx, sy = v.lat * ky;
    var portee = v.portee || 0;
    var points = [[sx, sy]];
    var i, a;
    // v0.2.119 : le cap est un AZIMUT (0 = nord, sens horaire) : en
    // plan local (x = est, y = nord), l'axe du cap pointe vers
    // (sin cap, cos cap), jamais (cos cap, sin cap) qui le peindrait
    // au cap miroir (90 - cap).
    for (i = 6; i >= -6; i--) {
      a = cap + ouverture * i / 6;
      points.push([sx + portee * Math.sin(a), sy + portee * Math.cos(a)]);
    }
    return points;
  }

  // Deux faisceaux se recoupent comme deux convexes : chaque cote de
  // l'un coupe l'autre en demi-plans, le restant est la zone commune.
  function pointDansDemiPlan(p, a, b) {
    return (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]) >= 0;
  }

  function couperPolygone(sujet, a, b) {
    var ex = b[0] - a[0], ey = b[1] - a[1];
    var sortie = [], n = sujet.length, i, courant, suivant, d1, d2, t;
    for (i = 0; i < n; i++) {
      courant = sujet[i];
      suivant = sujet[(i + 1) % n];
      d1 = ex * (courant[1] - a[1]) - ey * (courant[0] - a[0]);
      d2 = ex * (suivant[1] - a[1]) - ey * (suivant[0] - a[0]);
      if (d1 >= 0) sortie.push(courant);
      if ((d1 >= 0 && d2 < 0) || (d1 < 0 && d2 >= 0)) {
        t = d1 / (d1 - d2);
        sortie.push([courant[0] + t * (suivant[0] - courant[0]),
                     courant[1] + t * (suivant[1] - courant[1])]);
      }
    }
    return sortie;
  }

  function intersectionPolygones(sujet, cadre) {
    var resultat = sujet.slice(), i;
    for (i = 0; i < cadre.length; i++) {
      resultat = couperPolygone(resultat, cadre[i], cadre[(i + 1) % cadre.length]);
      if (resultat.length === 0) return [];
    }
    return resultat;
  }

  function airePolygone(p) {
    var s = 0, i, a, b;
    for (i = 0; i < p.length; i++) {
      a = p[i];
      b = p[(i + 1) % p.length];
      s += a[0] * b[1] - b[0] * a[1];
    }
    return Math.abs(s) / 2;
  }

  function centroidePolygone(p) {
    var sx = 0, sy = 0, i;
    for (i = 0; i < p.length; i++) { sx += p[i][0]; sy += p[i][1]; }
    return [sx / p.length, sy / p.length];
  }

  function majTriangulation() {
    if (!carte || !carte.getSource("triangulation")) return;
    var features = [];
    var latMoy = 0, i, j;
    for (i = 0; i < visees.length; i++) latMoy += (visees[i].lat || 0);
    latMoy = visees.length ? latMoy / visees.length : 0;
    var kx = 111320 * Math.max(0.2, Math.cos(latMoy * Math.PI / 180)), ky = 111320;
    for (i = 0; i < visees.length; i++) {
      var pts = polygoneFaisceau(visees[i], kx, ky);
      var anneau = [];
      for (j = 0; j < pts.length; j++) anneau.push([pts[j][0] / kx, pts[j][1] / ky]);
      anneau.push([pts[0][0] / kx, pts[0][1] / ky]); // l'anneau se referme
      features.push({
        type: "Feature",
        properties: {},
        geometry: { type: "Polygon", coordinates: [anneau] }
      });
    }
    carte.getSource("triangulation").setData({ type: "FeatureCollection", features: features });
  }

  function tenterTriangulation() {
    if (visees.length < 3) return false;
    var latMoy = 0, i;
    for (i = 0; i < visees.length; i++) latMoy += (visees[i].lat || 0);
    latMoy = latMoy / visees.length;
    var kx = 111320 * Math.max(0.2, Math.cos(latMoy * Math.PI / 180)), ky = 111320;
    var polygones = [];
    for (i = 0; i < visees.length; i++) polygones.push(polygoneFaisceau(visees[i], kx, ky));
    var commun = polygones[0];
    for (i = 1; i < polygones.length; i++) {
      commun = intersectionPolygones(commun, polygones[i]);
      if (commun.length === 0) break;
    }
    var aire = (commun && commun.length) ? airePolygone(commun) : 0;
    if (!commun || commun.length < 3 || aire < FAISCEAU_AIRE_MIN_M2) {
      statut("Ces faisceaux se ressemblent trop : varie les caps ou les points de vue, le recoupement doit dessiner une vraie zone.");
      return false;
    }
    var coeur = centroidePolygone(commun);
    var rayon = Math.min(FAISCEAU_RAYON_MAX_M, Math.sqrt(aire) / 1.6);
    // Le savoir se paie au territoire : un XP par hectare du cœur révélé au
    // monde (minimum 1 : même un tout petit recoupement apprend quelque chose).
    var superficieRevelee = Math.PI * rayon * rayon;
    var xpTriangulation = Math.max(1, Math.round(superficieRevelee / 10000));
    revelerGuilde(coeur[1] / ky, coeur[0] / kx, rayon);
    visees = [];
    majTriangulation();
    majBrouillard();
    sauver();
    statut("Triangulation réussie ! Le cœur du recoupement, " + Math.round(rayon) + " m de rayon, rejoint la carte de la Guilde.");
    celebrer("Triangulation réussie !", "Le cœur du recoupement, " + Math.round(rayon) + " m de rayon, rejoint la carte de la Guilde : +" + xpTriangulation + " XP.");
    ajouterXp(xpTriangulation); // en dernier : une éventuelle promotion garde le dernier mot au statut
    return true;
  }

  // La visée se mérite : le rayon ne se trace qu'après une photo du
  // paysage. La photo définit la direction : le cap retenu est celui du
  // moment où elle est prise, comme un cartographe qui vise à travers
  // son objectif.
  function viser() {
    // L'art de trianguler se mérite : l'instrument se vend chez l'opticien de la Guilde
    if (window.Commissions && typeof window.Commissions.outilAchete === "function" &&
        !window.Commissions.outilAchete("triangulation")) {
      statut("La triangulation se mérite : Barnabé Rouquin, l'opticien de la Guilde, vend l'Instrument du triangulateur.");
      return;
    }
    if (!dernierePosition) {
      statut("Position inconnue : la Guilde ne peut pas viser. Active la localisation.");
      return;
    }
    var input = document.createElement("input");
    input.type = "file";
    input.accept = "image/*";
    input.capture = "environment";
    input.addEventListener("change", function () {
      var f = input.files && input.files[0];
      if (!f) return;
      var url = URL.createObjectURL(f);
      var img = new Image();
      img.onload = function () {
        URL.revokeObjectURL(url);
        poserVisee();
      };
      img.onerror = function () {
        URL.revokeObjectURL(url);
        statut("Photo illisible : la visée attend un paysage net, retente.");
      };
      img.src = url;
    });
    input.click();
  }

  function poserVisee() {
    if (dernierCap === null) {
      statut("Une visée a besoin d'un cap : active la boussole (🧭 Regard) ou marche un peu.");
      return;
    }
    var altitude = derniereAltitude || 0;
    // Jumelles et longue-vue de l'opticien étendent la portée de chaque visée :
    // des mètres à plat, ET le gain d'altitude est amplifié par l'optique
    // (nu x1, jumelles x1,5, longue-vue x2, les deux x3) : depuis une hauteur,
    // le bon matériel paie l'altitude bien au-delà de son prix à plat.
    var bonusPortee = (window.Commissions && typeof window.Commissions.bonusPorteeVisee === "function") ? window.Commissions.bonusPorteeVisee() : 0;
    var facteurAltitude = (window.Commissions && typeof window.Commissions.facteurAltitudeVisee === "function") ? window.Commissions.facteurAltitudeVisee() : 1;
    var portee = Math.max(VISEE_PORTEE_MIN_M + bonusPortee, Math.min(VISEE_PORTEE_MAX_M + bonusPortee, VISEE_PORTEE_MIN_M + bonusPortee + altitude * VISEE_ALTITUDE_M_PAR_METRE * facteurAltitude));
    var fin = destination(dernierePosition[1], dernierePosition[0], dernierCap, portee);
    var visee = { lat: dernierePosition[1], lon: dernierePosition[0], cap: dernierCap, portee: portee, finLat: fin.lat, finLon: fin.lon };
    if (visees.length >= 3) visees.shift(); // la plus ancienne visée s'envole
    visees.push(visee);
    sauver();
    majTriangulation();
    if (visees.length === 3) {
      tenterTriangulation();
    } else {
      statut("Faisceau " + visees.length + "/3 posé, portée " + Math.round(portee) + " m" +
        (altitude > 2 ? " (depuis " + Math.round(altitude) + " m d'altitude)" : "") + " : le recoupement dessinera la zone.");
    }
  }

  // v0.2.116 : la visée pour l'ALLIANCE, même photo, même instrument :
  // le faisceau part au grand livre, où les faisceaux vivants 24 h de
  // deux arpenteurs DIFFÉRENTS suffisent à valider le recoupement.
  function viserEquipe() {
    // L'art de trianguler se mérite, en solo comme pour l'alliance
    if (window.Commissions && typeof window.Commissions.outilAchete === "function" &&
        !window.Commissions.outilAchete("triangulation")) {
      statut("La triangulation se mérite : Barnabé Rouquin, l'opticien de la Guilde, vend l'Instrument du triangulateur.");
      return;
    }
    if (!dernierePosition) {
      statut("Position inconnue : la Guilde ne peut pas viser. Active la localisation.");
      return;
    }
    var module = window.ALLIANCE;
    if (!module || typeof module.poserViseeEquipe !== "function") {
      statut("L'alliance n'écoute pas encore : ouvre le volet Alliance d'abord.");
      return;
    }
    var input = document.createElement("input");
    input.type = "file";
    input.accept = "image/*";
    input.capture = "environment";
    input.addEventListener("change", function () {
      var f = input.files && input.files[0];
      if (!f) return;
      var url = URL.createObjectURL(f);
      var img = new Image();
      img.onload = function () {
        URL.revokeObjectURL(url);
        poserViseeEquipe();
      };
      img.onerror = function () {
        URL.revokeObjectURL(url);
        statut("Photo illisible : la visée attend un paysage net, retente.");
      };
      img.src = url;
    });
    input.click();
  }

  function poserViseeEquipe() {
    if (dernierCap === null) {
      statut("Une visée a besoin d'un cap : active la boussole (🧭 Regard) ou marche un peu.");
      return;
    }
    var altitude = derniereAltitude || 0;
    var bonusPortee = (window.Commissions && typeof window.Commissions.bonusPorteeVisee === "function") ? window.Commissions.bonusPorteeVisee() : 0;
    var facteurAltitude = (window.Commissions && typeof window.Commissions.facteurAltitudeVisee === "function") ? window.Commissions.facteurAltitudeVisee() : 1;
    var portee = Math.max(VISEE_PORTEE_MIN_M + bonusPortee, Math.min(VISEE_PORTEE_MAX_M + bonusPortee, VISEE_PORTEE_MIN_M + bonusPortee + altitude * VISEE_ALTITUDE_M_PAR_METRE * facteurAltitude));
    var module = window.ALLIANCE;
    module.poserViseeEquipe(dernierePosition[1], dernierePosition[0], ((dernierCap % 360) + 360) % 360, portee);
    statut("Faisceau posé pour l'alliance, portée " + Math.round(portee) + " m" +
      (altitude > 2 ? " (depuis " + Math.round(altitude) + " m d'altitude)" : "") + " : il vit 24 heures.");
  }

  // ---------- Import de sauvegarde : reprendre un parchemin exporté ----------

  // v0.2.76 : l'import écrit LUI-MÊME son paquet dans le stockage.
  // sauver() relit l'état des modules (Commissions, Naturaliste,
  // Carnet) tels qu'ils sont EN MÉMOIRE : à l'import, ils n'ont pas
  // encore vu le contenu importé (ils l'adoptent à leur init, au
  // rechargement qui suit), et leur état périmé écrasait dans la
  // sauvegarde les commissions, naturaliste et carnet tout juste
  // importés. Ici, on persiste le paquet importé tel quel : seuls
  // les champs hauts niveau (feuilles, guilde, visées, marqueurs),
  // déjà affectés plus haut, rejoignent data, jamais l'état des
  // modules. Le Nuage reçoit la même copie saine.
  function persisterImport() {
    data.feuilles = Array.from(feuilles);
    data.guilde = Array.from(guilde);
    data.feuillesAlliance = Array.from(feuillesAlliance);
    data.atlasCurseur = atlasCurseur;
    data.triangulation = { rayons: visees };
    data.marqueurs = { liste: marqueursPerso };
    data.dateMaj = Date.now(); // l'import date l'appareil : le Nuage comparaît après
    try {
      localStorage.setItem(CLE_SAUVEGARDE, JSON.stringify(data));
    } catch (err) {
      statut("Impossible de garder la sauvegarde (stockage plein ?)");
      return;
    }
    if (window.NUAGE && typeof window.NUAGE.enregistrer === "function") {
      try { window.NUAGE.enregistrer(contenuExport()); } catch (err) { /* le nuage attend */ }
    }
  }

  // v0.2.117 : la fusion de l'herbier. L'incident du 2026-12-28 : un
  // paquet d'import ou de reprise du Nuage dont le champ naturaliste
  // manquait (appareil sans herbier, le PC de test) écrasait l'herbier
  // vivant, et persisterImport gravait la perte. La fusion ne perd
  // plus rien : le paquet entrant se réunit à la session, jamais
  // l'inverse, et un paquet sans champ laisse la session intacte.
  function fusionnerNaturaliste(arrivant) {
    var vivante = null;
    if (typeof window !== "undefined" && window.NATURALISTE &&
        typeof window.NATURALISTE.etatPourSauvegarde === "function") {
      vivante = window.NATURALISTE.etatPourSauvegarde();
    }
    var base = {
      herbier: (vivante && Array.isArray(vivante.herbier)) ? vivante.herbier.slice() : [],
      clePlantnet: (vivante && typeof vivante.clePlantnet === "string") ? vivante.clePlantnet : "",
      referencements: (vivante && Array.isArray(vivante.referencements)) ? vivante.referencements.slice() : []
    };
    if (!arrivant || typeof arrivant !== "object") {
      return { herbier: base.herbier, clePlantnet: base.clePlantnet, referencements: base.referencements };
    }
    function espece(t) {
      return String(t || "").toLowerCase().replace(/\s+/g, " ").trim();
    }
    var planches = [];
    var vues = {};
    var i, j;
    if (Array.isArray(arrivant.herbier)) {
      for (i = 0; i < arrivant.herbier.length; i++) {
        var pe = arrivant.herbier[i];
        if (!pe || typeof pe !== "object") continue;
        var cleE = espece(pe.cle || pe.sci);
        if (!cleE) continue;
        planches.push(pe);
        vues[cleE] = true;
      }
    }
    for (i = 0; i < base.herbier.length; i++) {
      var pv = base.herbier[i];
      var cleV = espece(pv && (pv.cle || pv.sci));
      if (cleV && vues[cleV]) continue;
      planches.push(pv);
    }
    var stations = base.referencements.slice();
    if (Array.isArray(arrivant.referencements)) {
      for (i = 0; i < arrivant.referencements.length; i++) {
        var st = arrivant.referencements[i];
        if (!st || typeof st !== "object") continue;
        var cleS = espece(st.cle || st.sci);
        if (!cleS || typeof st.lat !== "number" || typeof st.lon !== "number") continue;
        var connue = false;
        for (j = 0; j < stations.length; j++) {
          var au = stations[j];
          if (au && typeof au.lat === "number" && typeof au.lon === "number" &&
              espece(au.cle || au.sci) === cleS &&
              distanceMetres(st.lat, st.lon, au.lat, au.lon) < 10) {
            connue = true;
            break;
          }
        }
        if (!connue) stations.push(st);
      }
    }
    return {
      herbier: planches,
      clePlantnet: (typeof arrivant.clePlantnet === "string" && arrivant.clePlantnet) ? arrivant.clePlantnet : base.clePlantnet,
      referencements: stations
    };
  }

  function chargerContenuSauvegarde(texte) {
    var lu = null;
    try { lu = JSON.parse(texte); } catch (err) { return false; }
    if (!lu || lu.jeu !== "guilde-cartographes" || !Array.isArray(lu.feuilles)) return false;
    feuilles = new Set(lu.feuilles);
    guilde = new Set(Array.isArray(lu.guilde) ? lu.guilde : []);
    feuillesAlliance = new Set(Array.isArray(lu.feuillesAlliance) ? lu.feuillesAlliance : []); // v0.2.85 : l'atlas suit l'import
    atlasCurseur = typeof lu.atlasCurseur === "number" ? lu.atlasCurseur : 0;
    if (typeof lu.xp === "number") data.xp = lu.xp;
    if (typeof lu.florins === "number") data.florins = lu.florins;
    data.commissions = lu.commissions || null;
    data.naturaliste = fusionnerNaturaliste(lu.naturaliste || null); // v0.2.117 : l'herbier FUSIONNE au paquet, un paquet sans herbier ne vide plus le Cabinet
    if (typeof window !== "undefined" && window.NATURALISTE &&
        typeof window.NATURALISTE.absorber === "function") {
      window.NATURALISTE.absorber(data.naturaliste); // v0.2.117 : le module vivant suit la fusion
    }
    data.carnet = lu.carnet || null; // v0.2.50 : le carnet suit l'import
    visees = (lu.triangulation && Array.isArray(lu.triangulation.rayons)) ? lu.triangulation.rayons.slice() : [];
    marqueursPerso = (lu.marqueurs && Array.isArray(lu.marqueurs.liste)) ? lu.marqueurs.liste.slice() : [];
    if (typeof lu.capteurCapInverse === "boolean") data.capteurCapInverse = lu.capteurCapInverse;
    if (typeof lu.livre === "number") data.livre = lu.livre; // v0.2.56 : le second livre suit l'import
    dernierRang = rangIndex();
    var primeImport = verserPrimeFeuilles(lu); // un parchemin d'avant la prime la touche aussi
    var honneursImport = verserHonneurs(lu, false); // v0.2.38 : les rangs gagnés ailleurs paient aussi ici
    persisterImport(); // v0.2.76 : JAMAIS sauver() ici, il écraserait l'import avec l'état périmé des modules
    majHud();
    majBrouillard();
    majTriangulation();
    majMarqueursPerso();
    statut("Sauvegarde" + (lu.date ? " du " + new Date(lu.date).toLocaleDateString("fr-FR") : "") +
      " chargée : la carte reprend où l'encre s'était arrêtée.");
    if (primeImport) annoncerPrimeFeuilles(primeImport);
    if (honneursImport) annoncerHonneurs(honneursImport);
    return true;
  }

  function importerSauvegarde() {
    var input = document.createElement("input");
    input.type = "file";
    input.accept = ".json,application/json";
    input.addEventListener("change", function () {
      var f = input.files && input.files[0];
      if (!f) return;
      var fr = new FileReader();
      fr.onload = function () {
        if (!chargerContenuSauvegarde(fr.result)) {
          statut("Ce parchemin n'est pas une sauvegarde de la Guilde : rien n'a changé.");
          return;
        }
        setTimeout(function () { location.reload(); }, 900);
      };
      fr.readAsText(f);
    });
    input.click();
  }

  // ---------- Habillage achetable : palettes, couleurs, terrain ----------
  var PROPRIETES_HABILLAGE = [
    ["fond", "background-color", "papier"],
    ["foret", "fill-color", "foret"],
    ["herbe", "fill-color", "herbe"],
    ["parc", "fill-color", "parc"],
    ["fermes", "fill-color", "ferme"],
    ["residentiel", "fill-color", "residentiel"],
    ["eau", "fill-color", "eau"],
    ["cours-deau", "line-color", "eau"],
    ["batiments", "fill-color", "batiment"],
    ["chemins", "line-color", "chemin"],
    ["routes-mineures", "line-color", "route"],
    ["routes-majeures", "line-color", "routeMajeure"],
    ["autoroutes", "line-color", "autoroute"],
    ["rails", "line-color", "rail"],
    ["frontieres", "line-color", "accent"],
    ["noms-lieux", "text-color", "encre"],
    ["noms-lieux", "text-halo-color", "papier"],
    ["toponymes-quartiers", "text-color", "encre"],
    ["toponymes-quartiers", "text-halo-color", "papier"],
    ["toponymes-rues", "text-color", "encre"],
    ["toponymes-rues", "text-halo-color", "papier"],
    ["toponymes-hameaux", "text-color", "encre"],
    ["toponymes-hameaux", "text-halo-color", "papier"],
    ["toponymes-rivieres", "text-color", "encre"],
    ["toponymes-rivieres", "text-halo-color", "papier"],
    ["brouillard", "fill-color", "papierVierge"],
    ["brouillard-traits", "line-color", "viergeTrait"],
    ["itineraire", "line-color", "trace"],
    ["triangulation-faisceaux", "fill-color", "accent"],
    ["triangulation-contours", "line-color", "accent"]
  ];

  function majOmbrage(actif) {
    if (!carte) return;
    if (actif && !carte.getSource("relief")) {
      carte.addSource("relief", { type: "raster-dem", tiles: [DEM_URL], encoding: "terrarium", tileSize: 256, maxzoom: 13 });
    }
    if (actif && !carte.getLayer("ombrage")) {
      carte.addLayer({
        id: "ombrage", type: "hillshade", source: "relief",
        paint: {
          "hillshade-exaggeration": 0.35,
          "hillshade-shadow-color": "#6B5C44",
          "hillshade-highlight-color": "#FFFDF4",
          "hillshade-accent-color": "#8A7A5B",
          "hillshade-illumination-direction": 315
        }
      }, "foret");
    }
    if (carte.getLayer("ombrage")) {
      carte.setLayoutProperty("ombrage", "visibility", actif ? "visible" : "none");
    }
  }

  function majTopo(actif) {
    if (!carte) return;
    if (actif && !carte.getSource("contour-source")) {
      if (!window.mlcontour || typeof window.mlcontour.DemSource !== "function") {
        statut("Les lignes topographiques attendent leur outil (connexion ?) : elles apparaîtront au prochain lancement.");
        return;
      }
      var dem = new window.mlcontour.DemSource({ url: DEM_URL, encoding: "terrarium", maxzoom: 13, timeoutMs: 10000 });
      if (typeof dem.setupMaplibre === "function") dem.setupMaplibre(maplibregl);
      carte.addSource("contour-source", {
        type: "vector",
        tiles: [dem.contourProtocolUrl({
          thresholds: { 11: [200, 1000], 12: [100, 500], 14: [50, 200], 15: [20, 100] },
          contourLayer: "contours",
          elevationKey: "ele",
          levelKey: "level"
        })],
        maxzoom: 15
      });
    }
    if (actif && !carte.getLayer("contour-lines")) {
      carte.addLayer({
        id: "contour-lines", type: "line", source: "contour-source", "source-layer": "contours",
        paint: { "line-color": "rgba(46,38,24,0.45)", "line-width": ["match", ["get", "level"], 1, 1.1, 0.6] }
      }, "brouillard");
      carte.addLayer({
        id: "contour-labels", type: "symbol", source: "contour-source", "source-layer": "contours",
        filter: [">", ["get", "level"], 0],
        layout: {
          "symbol-placement": "line",
          "text-size": 10,
          "text-field": ["concat", ["number-format", ["get", "ele"], {}], " m"],
          "text-font": ["Noto Sans Regular"]
        },
        paint: { "text-color": ENC.encre, "text-halo-color": ENC.papier, "text-halo-width": 1 }
      }, "brouillard");
    }
    if (carte.getLayer("contour-lines")) {
      carte.setLayoutProperty("contour-lines", "visibility", actif ? "visible" : "none");
      carte.setLayoutProperty("contour-labels", "visibility", actif ? "visible" : "none");
    }
  }

  // ---------- Grille des coordonnées (v0.2.33) ----------
  // Un quadrillage de longitude et latitude dessiné au runtime, sous les
  // terrains : il épouse le viewport et son pas suit le zoom. L'Atlas
  // sidéral la porte dans son rendu ; elle s'achète aussi seule chez
  // Capucine, teintée par le style en usage (RENDU_DEFAUT pour le parchemin).
  function pasGrille(zoom) {
    if (zoom >= 14) return 0.01;
    if (zoom >= 12) return 0.025;
    if (zoom >= 10) return 0.05;
    if (zoom >= 8) return 0.1;
    return 0.5;
  }

  function donneesGrille() {
    var features = [];
    if (!carte || typeof carte.getBounds !== "function" || typeof carte.getZoom !== "function") return features;
    var bornes = carte.getBounds();
    if (!bornes || typeof bornes.getWest !== "function") return features;
    var zoom = carte.getZoom();
    var pas = pasGrille(typeof zoom === "number" ? zoom : 12);
    var ouest = Math.floor(bornes.getWest() / pas) * pas;
    var est = bornes.getEast();
    var sud = Math.floor(bornes.getSouth() / pas) * pas;
    var nord = bornes.getNorth();
    for (var lon = ouest; lon <= est; lon += pas) {
      features.push({
        type: "Feature",
        properties: { axe: "meridien", degre: Number(lon.toFixed(4)) },
        geometry: { type: "LineString", coordinates: [[lon, sud], [lon, nord]] }
      });
    }
    for (var lat = sud; lat <= nord; lat += pas) {
      features.push({
        type: "Feature",
        properties: { axe: "parallele", degre: Number(lat.toFixed(4)) },
        geometry: { type: "LineString", coordinates: [[ouest, lat], [est, lat]] }
      });
    }
    return features;
  }

  function majGrille(actif) {
    if (!carte) return;
    if (actif && !carte.getSource("grille-src")) {
      carte.addSource("grille-src", { type: "geojson", data: { type: "FeatureCollection", features: [] } });
    }
    if (actif && !carte.getLayer("grille")) {
      carte.addLayer({
        id: "grille", type: "line", source: "grille-src",
        paint: { "line-color": "rgba(46,38,24,0.28)", "line-width": 0.7, "line-dasharray": [4, 3] }
      }, "foret");
    }
    if (carte.getLayer("grille")) {
      carte.setLayoutProperty("grille", "visibility", actif ? "visible" : "none");
      if (actif && carte.getSource("grille-src")) {
        carte.getSource("grille-src").setData({ type: "FeatureCollection", features: donneesGrille() });
      }
    }
  }

  // ---------- Polices de caractère achetables (glyphes OpenFreeMap : Noto Sans) ----------
  var POLICES_CARTE = {
    regular: "Noto Sans Regular",
    gras: "Noto Sans Bold",
    italique: "Noto Sans Italic"
  };

  // Les toponymes achetés (rues, quartiers) sont posés sous le papier vierge :
  // ils ne nomment que les terres déjà cartographiées.
  function majToponymes(actifs) {
    if (!carte) return;
    actifs = actifs || [];
    if (carte.getLayer("toponymes-rues")) {
      carte.setLayoutProperty("toponymes-rues", "visibility", actifs.indexOf("rues") !== -1 ? "visible" : "none");
    }
    if (carte.getLayer("toponymes-quartiers")) {
      carte.setLayoutProperty("toponymes-quartiers", "visibility", actifs.indexOf("quartiers") !== -1 ? "visible" : "none");
    }
    if (carte.getLayer("toponymes-hameaux")) {
      carte.setLayoutProperty("toponymes-hameaux", "visibility", actifs.indexOf("hameaux") !== -1 ? "visible" : "none");
    }
    if (carte.getLayer("toponymes-rivieres")) {
      carte.setLayoutProperty("toponymes-rivieres", "visibility", actifs.indexOf("rivieres") !== -1 ? "visible" : "none");
    }
  }

  function majPolice(idPolice) {
    if (!carte) return;
    var pile = [POLICES_CARTE[idPolice] || POLICES_CARTE.regular];
    var calques = ["noms-lieux", "toponymes-quartiers", "toponymes-rues", "toponymes-hameaux", "toponymes-rivieres", "contour-labels"];
    for (var i = 0; i < calques.length; i++) {
      if (carte.getLayer(calques[i])) carte.setLayoutProperty(calques[i], "text-font", pile);
    }
  }

  var dernierHabillage = { enseignes: [], style: "parchemin" };
  // v0.2.31 : la palette effective du dernier habillage demandé. La légende
  // la lit via Core.couleurs(), même quand aucune carte n'est encore montée.
  var dernierePalette = ENC;
  // v0.2.111 : le descripteur entier du dernier habillage demandé.
  // La Cartothèque le rejoue tel quel sur sa carte cachée pour graver
  // des feuilles fidèles au style en usage.
  var dernierDescripteur = null;

  // Pose les enseignes achetées sur la carte, depuis les tuiles vectorielles déjà
  // chargées (aucune requête réseau). Les enseignes sont sous le brouillard :
  // elles ne se dessinent que sur les terres déjà cartographiées.
  function majEnseignes() {
    if (!carte) return;
    var actives = dernierHabillage.enseignes || [];
    var features = [];
    var styleIcones = dernierHabillage.style;
    var iconesActives = !!(dernierHabillage.icones && ICONES_STYLES[styleIcones]);
    for (var i = 0; i < actives.length; i++) {
      var cfg = ENSEIGNES_POI[actives[i]];
      if (!cfg) continue;
      var brutes = carte.querySourceFeatures("openmaptiles", { sourceLayer: cfg.sourceLayer });
      var vuesUtile = [];
      for (var j = 0; j < brutes.length; j++) {
        var p = brutes[j] && brutes[j].properties;
        if (p && cfg.classes.indexOf(p.class) !== -1) vuesUtile.push(brutes[j]);
      }
      var vues = vuesUtile.slice(0, 400);
      for (var k = 0; k < vues.length; k++) {
        var g = vues[k].geometry;
        var lat = null, lon = null;
        if (g && g.type === "Point") { lon = g.coordinates[0]; lat = g.coordinates[1]; }
        else if (g && (g.type === "Polygon" || g.type === "MultiPolygon")) {
          var anneau = g.type === "Polygon" ? g.coordinates[0] : g.coordinates[0][0];
          if (anneau && anneau.length) {
            var sx = 0, sy = 0;
            for (var a = 0; a < anneau.length; a++) { sx += anneau[a][0]; sy += anneau[a][1]; }
            lon = sx / anneau.length; lat = sy / anneau.length;
          }
        }
        if (lat === null) continue;
        features.push({
          type: "Feature",
          geometry: { type: "Point", coordinates: [Number(lon.toFixed(4)), Number(lat.toFixed(4))] },
          properties: {
            couleur: cfg.couleur,
            lettre: cfg.lettres[dernierHabillage.style] || cfg.lettres.parchemin,
            icone: iconesActives ? nomIconeEnseigne(styleIcones, actives[i]) : ""
          }
        });
      }
    }
    // Dédup par clé (arrondi déjà à 4 décimales dans la géométrie)
    var uniques = [];
    var deja = {};
    for (var f = 0; f < features.length; f++) {
      var cle = features[f].properties.couleur + features[f].properties.lettre + features[f].geometry.coordinates.join(",");
      if (deja[cle]) continue;
      deja[cle] = true;
      uniques.push(features[f]);
    }
    if (carte.getSource("enseignes")) carte.getSource("enseignes").setData({ type: "FeatureCollection", features: uniques });
    // v0.2.33 : les icônes de l'atlas en usage remplacent les lettres dès que
    // leurs images sont posées ; sinon (pas d'icônes, canvas absent, image
    // manquante) les lettres de la Guilde gardent la pastille.
    var iconesPoses = iconesActives ? poserIconesEnseignes(styleIcones) : false;
    if (carte.getLayer("enseignes-lettres")) {
      carte.setLayoutProperty("enseignes-lettres", "visibility", iconesPoses ? "none" : "visible");
    }
    if (carte.getLayer("enseignes-symboles")) {
      carte.setLayoutProperty("enseignes-symboles", "visibility", iconesPoses ? "visible" : "none");
    }
  }

  // ---------- Refonte des styles (v0.2.32) ----------
  // Un atlas ne change pas que les couleurs : chaque style porte ses
  // tirets de chemins, rails et frontières, ses halos et espacements de
  // toponymes, son traitement de l'eau, ses courbes de niveau et son
  // ombrage. Valeurs CONSTANTES par style (les couleurs, elles, suivent
  // la palette composée) ; le rendu de base rétablit les réglages
  // d'origine du parchemin de la Guilde, et le retour au parchemin les
  // remet donc en place. Les calques de terrain (courbes, ombrage)
  // n'existent que s'ils sont achetés : chaque pose est gardée.
  var RENDU_DEFAUT = {
    "chemins": { "line-dasharray": [2, 1.5], "line-blur": 0 },
    "rails": { "line-dasharray": [3, 2], "line-blur": 0 },
    "frontieres": { "line-dasharray": [2, 2] },
    "noms-lieux": { "text-letter-spacing": 0.05, "text-halo-width": 1.2, "text-transform": "none", "text-size": ["interpolate", ["linear"], ["zoom"], 8, 11, 12, 14] },
    "foret": { "fill-opacity": 0.55 },
    "eau": { "fill-outline-color": "rgba(0,0,0,0)" },
    "ombrage": { "hillshade-shadow-color": "#6B5C44", "hillshade-highlight-color": "#FFFDF4", "hillshade-accent-color": "#8A7A5B" },
    "contour-lines": { "line-color": "rgba(46,38,24,0.45)" },
    "grille": { "line-color": "rgba(46,38,24,0.28)" },
    // v0.2.122 : FIX LATENT — le flou délavé de l'Aquarelle vit
    // dans le rendu du style ; sans retours propres ici, il
    // survivrait au retour parchemin (le merge ne réinitialise
    // que ce que RENDU_DEFAUT couvre). Les trois calques de
    // routes reprennent leur netteté à chaque bascule.
    "routes-mineures": { "line-blur": 0 },
    "routes-majeures": { "line-blur": 0 },
    "autoroutes": { "line-blur": 0 },
    // v0.2.121 : les retours propres des calques signés — le casing
    // rentre dans le rang (invisible, encre de base) et les bâtiments
    // reprennent leur aplat (le Plan du Mécanicien les passe en
    // contours : son rendu recouvre ces valeurs).
    "routes-casing": { "line-color": "#2E2618", "line-blur": 0 },
    "batiments": { "fill-opacity": 0.9, "fill-outline-color": "rgba(46,38,24,0.15)" }
  };
  var RENDU_PROPRIETES_LAYOUT = { "text-letter-spacing": true, "text-transform": true, "text-size": true };

  function majRenduStyle(rendu) {
    if (!carte) return;
    // v0.2.121 : chaque bascule repart de RENDU_DEFAUT puis
    // recouvre. Avant, conf = rendu || RENDU_DEFAUT : un rendu qui
    // se taisait sur un calque laissait vivre les réglages du style
    // précédent (la grille or du Grand Maître survivait à un passage
    // vers l'Atlas sidéral, qui n'en dit rien). Le recouvrement se
    // fait calque par calque, propriété par propriété.
    var conf = {}, calque, prop;
    for (calque in RENDU_DEFAUT) {
      if (!RENDU_DEFAUT.hasOwnProperty(calque)) continue;
      conf[calque] = {};
      for (prop in RENDU_DEFAUT[calque]) {
        if (RENDU_DEFAUT[calque].hasOwnProperty(prop)) conf[calque][prop] = RENDU_DEFAUT[calque][prop];
      }
    }
    if (rendu) {
      for (calque in rendu) {
        if (!rendu.hasOwnProperty(calque)) continue;
        if (!conf[calque]) conf[calque] = {};
        for (prop in rendu[calque]) {
          if (rendu[calque].hasOwnProperty(prop)) conf[calque][prop] = rendu[calque][prop];
        }
      }
    }
    for (calque in conf) {
      if (!conf.hasOwnProperty(calque) || !carte.getLayer(calque)) continue;
      var props = conf[calque];
      for (prop in props) {
        if (!props.hasOwnProperty(prop)) continue;
        if (RENDU_PROPRIETES_LAYOUT[prop]) carte.setLayoutProperty(calque, prop, props[prop]);
        else carte.setPaintProperty(calque, prop, props[prop]);
      }
    }
  }

  // ---------- Les signatures des atlas (v0.2.121) ----------
  // Chaque atlas signe sa carte d'une TECHNIQUE, pas seulement de
  // teintes : trame du papier, grain des forêts, eau, double trait
  // des routes, motif du voile. Les motifs se dessinent au runtime
  // sur un canvas 24x24 (le patron du voile inexploré de la
  // v0.2.111), cuisés depuis la palette composée, puis se posent en
  // images de calque préfixées « sig- » (une par fente et par style).
  // Sans canvas, la carte reste lisible : chaque pose est gardée et
  // la fente silencieuse garde son aplat d'origine.
  function hexVersRgba(hex, alpha) {
    var h = String(hex || "#000000").replace("#", "");
    if (h.length === 3) h = h.charAt(0) + h.charAt(0) + h.charAt(1) + h.charAt(1) + h.charAt(2) + h.charAt(2);
    var n = parseInt(h, 16);
    if (isNaN(n)) return "rgba(0,0,0," + alpha + ")";
    return "rgba(" + ((n >> 16) & 255) + "," + ((n >> 8) & 255) + "," + (n & 255) + "," + alpha + ")";
  }

  // Les quatorze peintres. Chacun reçoit un contexte carré (24x24,
  // sauf le ciel de la v0.2.125 : 512x512), un fond (null =
  // transparent : la trame du papier se pose SUR la carte, encre
  // diluée) et une couleur de trait déjà diluée.
  function dessinerMotifSig(ctx, motif, fond, trait) {
    var x, y;
    // v0.2.125 : le côté du carreau se lit sur le canvas (le ciel
    // vit sur 512, les autres peintres sur 24), le fond opaque
    // couvre TOUTE la surface du carreau.
    var cote = ctx.canvas && ctx.canvas.width ? ctx.canvas.width : 24;
    if (fond) {
      ctx.fillStyle = fond;
      ctx.fillRect(0, 0, cote, cote);
    } else {
      ctx.clearRect(0, 0, cote, cote);
    }
    ctx.strokeStyle = trait;
    ctx.fillStyle = trait;
    if (motif === "scanlines") {
      // Écran cathodique : des lignes horizontales serrées.
      ctx.lineWidth = 1;
      for (y = 1; y < 24; y += 3) {
        ctx.beginPath();
        ctx.moveTo(0, y + 0.5);
        ctx.lineTo(24, y + 0.5);
        ctx.stroke();
      }
    } else if (motif === "pixels") {
      // Console 8 bits : des pixels 2x2 posés une rangée sur deux.
      for (y = 0; y < 24; y += 4) {
        for (x = (y / 4) % 2 === 0 ? 0 : 2; x < 24; x += 4) ctx.fillRect(x, y, 2, 2);
      }
    } else if (motif === "quadrillage") {
      // Plan technique : des carreaux de 8.
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (x = 0; x <= 24; x += 8) {
        ctx.moveTo(x + 0.5, 0);
        ctx.lineTo(x + 0.5, 24);
      }
      for (y = 0; y <= 24; y += 8) {
        ctx.moveTo(0, y + 0.5);
        ctx.lineTo(24, y + 0.5);
      }
      ctx.stroke();
    } else if (motif === "damier") {
      // Damier : des cases de 4 posées une sur deux.
      for (y = 0; y < 24; y += 4) {
        for (x = 0; x < 24; x += 4) {
          if (((x + y) / 4) % 2 === 0) ctx.fillRect(x, y, 4, 4);
        }
      }
    } else if (motif === "hachures") {
      // Eau-forte : des diagonales d'encre, patron du voile.
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (x = -24; x < 24; x += 6) {
        ctx.moveTo(x, 24);
        ctx.lineTo(x + 24, 0);
      }
      ctx.stroke();
    } else if (motif === "lignes") {
      // Eau de graveur : des lignes régulières.
      ctx.lineWidth = 1;
      for (y = 2; y < 24; y += 5) {
        ctx.beginPath();
        ctx.moveTo(0, y + 0.5);
        ctx.lineTo(24, y + 0.5);
        ctx.stroke();
      }
    } else if (motif === "points") {
      // Pointillé de cartographe : un point sur la grille de 6.
      for (y = 3; y < 24; y += 6) {
        for (x = 3; x < 24; x += 6) {
          ctx.beginPath();
          ctx.arc(x, y, 1.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    } else if (motif === "camo") {
      // Terrain de manœuvre : des taches posées, dessinées pour
      // l'Atlas de campagne, jamais copiées d'un uniforme réel.
      ctx.beginPath();
      ctx.ellipse(6, 6, 4, 2.5, 0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(17, 9, 3.5, 5, -0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(9, 18, 5, 3, 0.9, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(20, 20, 2.5, 2, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (motif === "feuillage") {
      // Sous-bois : des feuilles en arc, rangées décalées.
      ctx.lineWidth = 1.2;
      for (y = 2; y < 24; y += 6) {
        for (x = 2 + ((y / 6) % 2 === 0 ? 0 : 3); x < 24; x += 6) {
          ctx.beginPath();
          ctx.arc(x, y, 2.4, Math.PI * 0.15, Math.PI * 0.85);
          ctx.stroke();
        }
      }
    } else if (motif === "grain") {
      // v0.2.122, Aquarelle de l'Écolier : grain d'eau, un
      // mouchetis d'encre diluée posé à la main (coordonnées
      // FIXES, jamais aléatoires : le patron doit se répéter
      // sans couture sur le papier).
      var pts = [[3, 4, 0.9], [9, 2, 0.7], [15, 5, 1.1], [21, 3, 0.8],
        [6, 10, 1.0], [12, 8, 0.7], [18, 12, 0.9], [2, 16, 0.8],
        [10, 15, 1.2], [16, 19, 0.7], [22, 17, 1.0], [5, 21, 0.9],
        [13, 22, 0.6], [20, 22, 0.8]];
      for (x = 0; x < pts.length; x++) {
        ctx.beginPath();
        ctx.arc(pts[x][0], pts[x][1], pts[x][2], 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (motif === "taches") {
      // v0.2.122, Aquarelle de l'Écolier : les forêts en taches
      // d'eau, des blobs mouillés à coordonnées fixes.
      ctx.beginPath();
      ctx.ellipse(5, 5, 4, 3, 0.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(15, 8, 5, 3.5, -0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(8, 17, 4.5, 4, 0.9, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(19, 19, 3.5, 2.5, -0.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (motif === "ondes") {
      // v0.2.122, Aquarelle de l'Écolier : les eaux en ondes,
      // lignes horizontales onduleuses.
      ctx.lineWidth = 1.2;
      for (y = 3; y < 24; y += 6) {
        ctx.beginPath();
        ctx.moveTo(0, y + 2);
        ctx.quadraticCurveTo(6, y - 1, 12, y + 2);
        ctx.quadraticCurveTo(18, y + 5, 24, y + 2);
        ctx.stroke();
      }
    } else if (motif === "plateau") {
      // v0.2.122, Atlas du Conteur : la grille de plateau, des
      // carreaux plus larges que le quadrillage du Mécanicien
      // (12 contre 8), trait discret sur le carton.
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (x = 0; x <= 24; x += 12) {
        ctx.moveTo(x + 0.5, 0);
        ctx.lineTo(x + 0.5, 24);
      }
      for (y = 0; y <= 24; y += 12) {
        ctx.moveTo(0, y + 0.5);
        ctx.lineTo(24, y + 0.5);
      }
      ctx.stroke();
    } else if (motif === "etoiles") {
      // v0.2.125, Atlas sidéral : la nuit sans couture. La v0.2.124
      // semait quinze étoiles à la main sur un carreau 24x24 : le
      // schéma revenait tous les 24 pixels (12 à l'écran). Le ciel
      // se sème maintenant sur un GRAND carreau 512x512 par un
      // générateur déterministe (LCG seedé en dur, jamais
      // Math.random : la nuit est aléatoire pour l'oeil, identique
      // pour tous les arpenteurs et rejouable par le harnais),
      // positions, rayons (0.4 à 1.7) et éclats (0.35 à 1) variés
      // à chaque étoile : la répétition tous les 512 pixels (256
      // à l'écran) devient indétectable, aucun schéma ne se lit.
      var graine = 20261229;
      for (x = 0; x < 350; x++) {
        graine = (graine * 1664525 + 1013904223) % 4294967296;
        var posA = (graine / 4294967296) * cote;
        graine = (graine * 1664525 + 1013904223) % 4294967296;
        var posB = (graine / 4294967296) * cote;
        graine = (graine * 1664525 + 1013904223) % 4294967296;
        var rayonE = 0.4 + (graine / 4294967296) * 1.3;
        graine = (graine * 1664525 + 1013904223) % 4294967296;
        var eclatE = 0.35 + (graine / 4294967296) * 0.65;
        ctx.globalAlpha = eclatE;
        ctx.beginPath();
        ctx.arc(posA, posB, rayonE, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
  }

  function imageMotifSig(motif, fond, trait) {
    try {
      var cv = document.createElement("canvas");
      // v0.2.125 : le ciel de l'Atlas sidéral vit sur un grand
      // carreau 512x512 (la répétition d'un carreau 24x24 se lit
      // à l'oeil), les autres peintres gardent leur 24x24.
      var t = motif === "etoiles" ? 512 : 24;
      cv.width = t;
      cv.height = t;
      var c2 = cv.getContext && cv.getContext("2d");
      if (!c2) return null;
      dessinerMotifSig(c2, motif, fond, trait);
      return c2.getImageData(0, 0, t, t);
    } catch (err) {
      return null;
    }
  }

  function nomImageSig(styleId, fente) {
    return "sig-" + styleId + "-" + fente;
  }

  function poserMotifSig(nom, motif, fond, trait) {
    if (!carte || typeof carte.addImage !== "function") return false;
    var img = imageMotifSig(motif, fond, trait);
    if (!img) return false;
    try {
      if (carte.hasImage && carte.hasImage(nom)) carte.removeImage(nom);
    } catch (err) {}
    try {
      carte.addImage(nom, img, { pixelRatio: 2 });
      return true;
    } catch (err2) {
      return false;
    }
  }

  // Couleurs d'une fente, cuisées depuis la palette composée : le
  // papier se pose transparent (encre diluée à 0.1), forêt et eau
  // gardent leur aplat et prennent un trait de trace, le voile se
  // peint en papier vierge encré (le patron de la v0.2.111).
  function couleursFenteSig(pal, fente) {
    if (fente === "papier") return { fond: null, trait: hexVersRgba(pal.encre, 0.1) };
    if (fente === "foret") return { fond: pal.foret, trait: hexVersRgba(pal.trace, 0.8) };
    if (fente === "eau") return { fond: pal.eau, trait: hexVersRgba(pal.trace, 0.7) };
    // v0.2.124 : le ciel du fond — le carreau se peint OPAQUE au
    // trace de la palette (le noir sidéral : un background-pattern
    // peut couvrir la couleur du calque, le noir voyage avec ses
    // étoiles), et les étoiles brillent au papier.
    if (fente === "fond") return { fond: pal.trace, trait: hexVersRgba(pal.papier, 0.95) };
    return { fond: pal.papierVierge, trait: pal.viergeTrait };
  }

  // La signature se pose APRÈS le rendu : le double trait lit sa
  // couleur dans le rendu appliqué, les motifs cuisent la palette
  // composée. Sans signature (parchemin, atlas non signé), chaque
  // fente rend son aplat d'origine et le casing rentre dans le rang.
  function majSignatureStyle(desc) {
    if (!carte) return;
    var sig = (desc && desc.signature) || null;
    var pal = dernierePalette || ENC;
    var styleId = (desc && desc.style) || "parchemin";
    var fentes = ["papier", "foret", "eau", "brouillard", "fond"];
    var calques = { papier: "motif-papier", foret: "foret", eau: "eau", brouillard: "brouillard", fond: "fond" };
    var i, fente, calque, couleurs, nom;
    for (i = 0; i < fentes.length; i++) {
      fente = fentes[i];
      calque = calques[fente];
      if (!carte.getLayer(calque)) continue;
      // v0.2.124 : la fente fond (le ciel étoilé) vit sur le calque
      // background, sa propriété est background-pattern ; les
      // autres fentes restent des remplissages (fill-pattern).
      var propMotif = fente === "fond" ? "background-pattern" : "fill-pattern";
      if (sig && sig[fente]) {
        couleurs = couleursFenteSig(pal, fente);
        nom = nomImageSig(styleId, fente);
        if (poserMotifSig(nom, sig[fente], couleurs.fond, couleurs.trait)) {
          carte.setPaintProperty(calque, propMotif, nom);
          if (fente === "papier") carte.setLayoutProperty(calque, "visibility", "visible");
        }
      } else {
        carte.setPaintProperty(calque, propMotif, null);
        if (fente === "papier") carte.setLayoutProperty(calque, "visibility", "none");
      }
    }
    if (carte.getLayer("routes-casing")) {
      carte.setLayoutProperty("routes-casing", "visibility", sig && sig.casing ? "visible" : "none");
    }
  }

  // ---------- Icônes des atlas (v0.2.33) ----------
  // Chaque atlas porte ses propres pictogrammes d'enseignes : les glyphes
  // Noto Sans n'ont pas d'emoji, les icônes se dessinent donc au runtime
  // sur un canvas (une image par famille et par style, posée via addImage).
  // Sans canvas disponible (harnais, vieux navigateur), les lettres de la
  // Guilde restent l'affichage : rien ne casse, le calque garde none.
  var ICONES_STYLES = {
    fantasy: { trait: "#4A2A6A", fond: "#F2E8F8", epaisseur: 3, forme: "rond" },
    sf: { trait: "#1A2430", fond: "#DEE9F2", epaisseur: 1.6, forme: "carre" },
    urbain: { trait: "#222222", fond: "#F0F0EA", epaisseur: 2.2, forme: "carre" },
    militaire: { trait: "#2A2E18", fond: "#E8E4D0", epaisseur: 3.4, forme: "carre" },
    western: { trait: "#3A2A18", fond: "#F0E4C8", epaisseur: 2.8, forme: "rond" },
    nature: { trait: "#1F3A24", fond: "#EAF0E2", epaisseur: 2.2, forme: "rond" },
    // v0.2.121 : les quatre atlas signés posent leurs pictogrammes
    // dans leur encres propres (phosphore sur nuit, encre console,
    // filet cyan sur indigo, eau-forte sur ivoire).
    radar: { trait: "#3EFA9E", fond: "#04120B", epaisseur: 1.6, forme: "carre" },
    pixellia: { trait: "#1C1626", fond: "#F4EBC8", epaisseur: 2.6, forme: "carre" },
    mecanicien: { trait: "#9FD8F2", fond: "#12203E", epaisseur: 1.4, forme: "carre" },
    graveur: { trait: "#1A140C", fond: "#F1E9D2", epaisseur: 2.4, forme: "rond" },
    // v0.2.122 : la vague 2 — pastille ronde d'encre diluée pour
    // l'Aquarelle, pastille carrée de carton pour le Conteur.
    aquarelle: { trait: "#5A4A3A", fond: "#F6EFDD", epaisseur: 2, forme: "rond" },
    conteur: { trait: "#241E14", fond: "#E8DCC0", epaisseur: 2.6, forme: "carre" }
  };

  function nomIconeEnseigne(style, famille) {
    return "ic-" + style + "-" + famille;
  }

  // Le pictogramme de chaque famille : des traits simples, lisibles à 40 px,
  // dessinés dans l'esprit du style (fond pastille, trait, épaisseur).
  function dessinerPicto(ctx, famille, cfg, taille) {
    var t = taille, c = t / 2, m = cfg.epaisseur;
    ctx.lineWidth = m;
    ctx.strokeStyle = cfg.trait;
    ctx.fillStyle = cfg.trait;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    // Pastille de fond : ronde ou carrée selon la signature du style
    ctx.beginPath();
    if (cfg.forme === "carre") {
      var r = 3;
      ctx.moveTo(r, 1); ctx.lineTo(t - r - 1, 1); ctx.quadraticCurveTo(t - 1, 1, t - 1, r);
      ctx.lineTo(t - 1, t - r - 1); ctx.quadraticCurveTo(t - 1, t - 1, t - r - 1, t - 1);
      ctx.lineTo(r, t - 1); ctx.quadraticCurveTo(1, t - 1, 1, t - r - 1);
      ctx.lineTo(1, r); ctx.quadraticCurveTo(1, 1, r, 1);
    } else {
      ctx.arc(c, c, c - 1.5, 0, Math.PI * 2);
    }
    ctx.fillStyle = cfg.fond;
    ctx.fill();
    ctx.strokeStyle = cfg.trait;
    ctx.stroke();
    // Le motif, au trait de l'atlas
    ctx.beginPath();
    if (famille === "cimetieres") {
      ctx.moveTo(c, t * 0.25); ctx.lineTo(c, t * 0.75);
      ctx.moveTo(t * 0.28, t * 0.4); ctx.lineTo(t * 0.72, t * 0.4);
    } else if (famille === "villes") {
      ctx.moveTo(c, t * 0.22); ctx.lineTo(c, t * 0.78);
      ctx.moveTo(t * 0.22, c); ctx.lineTo(t * 0.78, c);
      ctx.moveTo(t * 0.32, t * 0.32); ctx.lineTo(t * 0.68, t * 0.68);
      ctx.moveTo(t * 0.68, t * 0.32); ctx.lineTo(t * 0.32, t * 0.68);
    } else if (famille === "bars") {
      ctx.moveTo(t * 0.28, t * 0.35); ctx.lineTo(t * 0.6, t * 0.35);
      ctx.lineTo(t * 0.6, t * 0.68); ctx.lineTo(t * 0.28, t * 0.68); ctx.closePath();
      ctx.moveTo(t * 0.6, t * 0.44); ctx.arc(t * 0.6, t * 0.51, t * 0.12, -Math.PI / 2, Math.PI / 2);
    } else if (famille === "commerces") {
      ctx.moveTo(t * 0.3, t * 0.42); ctx.lineTo(t * 0.7, t * 0.42);
      ctx.lineTo(t * 0.64, t * 0.72); ctx.lineTo(t * 0.36, t * 0.72); ctx.closePath();
      ctx.moveTo(t * 0.4, t * 0.42); ctx.quadraticCurveTo(c, t * 0.24, t * 0.6, t * 0.42);
    } else if (famille === "cultes") {
      ctx.moveTo(t * 0.3, t * 0.6); ctx.quadraticCurveTo(c, t * 0.26, t * 0.7, t * 0.6);
      ctx.lineTo(t * 0.3, t * 0.6);
      ctx.moveTo(t * 0.34, t * 0.68); ctx.lineTo(t * 0.66, t * 0.68);
    } else if (famille === "sante") {
      ctx.moveTo(c, t * 0.26); ctx.lineTo(c, t * 0.74);
      ctx.moveTo(t * 0.26, c); ctx.lineTo(t * 0.74, c);
    } else if (famille === "auberges") {
      ctx.moveTo(t * 0.24, t * 0.56); ctx.lineTo(t * 0.76, t * 0.56);
      ctx.lineTo(t * 0.76, t * 0.74); ctx.lineTo(t * 0.24, t * 0.74); ctx.closePath();
      ctx.moveTo(t * 0.24, t * 0.56); ctx.lineTo(t * 0.24, t * 0.36);
      ctx.moveTo(t * 0.36, t * 0.48); ctx.lineTo(t * 0.48, t * 0.48);
    } else if (famille === "chateaux") {
      ctx.moveTo(t * 0.32, t * 0.72); ctx.lineTo(t * 0.32, t * 0.32);
      ctx.lineTo(t * 0.38, t * 0.32); ctx.lineTo(t * 0.38, t * 0.38); ctx.lineTo(t * 0.44, t * 0.38);
      ctx.lineTo(t * 0.44, t * 0.32); ctx.lineTo(t * 0.56, t * 0.32); ctx.lineTo(t * 0.56, t * 0.38);
      ctx.lineTo(t * 0.62, t * 0.38); ctx.lineTo(t * 0.62, t * 0.32); ctx.lineTo(t * 0.68, t * 0.32);
      ctx.lineTo(t * 0.68, t * 0.72); ctx.closePath();
    } else if (famille === "savoirs") {
      ctx.moveTo(c, t * 0.4); ctx.quadraticCurveTo(t * 0.36, t * 0.3, t * 0.26, t * 0.36);
      ctx.lineTo(t * 0.26, t * 0.66); ctx.quadraticCurveTo(t * 0.36, t * 0.6, c, t * 0.68);
      ctx.quadraticCurveTo(t * 0.64, t * 0.6, t * 0.74, t * 0.66);
      ctx.lineTo(t * 0.74, t * 0.36); ctx.quadraticCurveTo(t * 0.64, t * 0.3, c, t * 0.4);
    } else if (famille === "mairies") {
      ctx.moveTo(t * 0.38, t * 0.26); ctx.lineTo(t * 0.38, t * 0.74);
      ctx.moveTo(t * 0.38, t * 0.28); ctx.lineTo(t * 0.68, t * 0.36);
      ctx.lineTo(t * 0.38, t * 0.46);
    } else if (famille === "gardes") {
      ctx.moveTo(t * 0.3, t * 0.3); ctx.lineTo(t * 0.7, t * 0.3);
      ctx.lineTo(t * 0.7, t * 0.55); ctx.quadraticCurveTo(t * 0.7, t * 0.68, c, t * 0.76);
      ctx.quadraticCurveTo(t * 0.3, t * 0.68, t * 0.3, t * 0.55); ctx.closePath();
    } else if (famille === "banques") {
      ctx.arc(c, c, t * 0.24, 0, Math.PI * 2);
      ctx.moveTo(t * 0.42, t * 0.58); ctx.lineTo(t * 0.58, t * 0.42);
    } else if (famille === "sommets") {
      ctx.moveTo(t * 0.28, t * 0.7); ctx.lineTo(c, t * 0.28); ctx.lineTo(t * 0.72, t * 0.7); ctx.closePath();
      ctx.fill();
      return;
    } else {
      ctx.moveTo(c, t * 0.3); ctx.lineTo(c, t * 0.7);
    }
    ctx.stroke();
  }

  // Pose une seule icône dessinée (canvas -> addImage), pour la famille
  // demandée. Renvoie true quand l'image est disponible après l'appel :
  // déjà en place (hasImage), ou posée à l'instant. Aucun échec ne se
  // souvient d'ici (v0.2.34) : le prochain passage retentera la famille.
  function poserUneIcone(nom, style, famille) {
    var cfg = ICONES_STYLES[style];
    if (!carte || !cfg) return false;
    if (typeof carte.hasImage === "function" && carte.hasImage(nom)) return true;
    try {
      var cv = document.createElement("canvas");
      if (typeof cv.getContext !== "function") return false;
      var taille = 40;
      cv.width = taille; cv.height = taille;
      var ctx = cv.getContext("2d");
      if (!ctx || typeof ctx.getImageData !== "function") return false;
      dessinerPicto(ctx, famille, cfg, taille);
      if (typeof carte.addImage !== "function") return false;
      carte.addImage(nom, { width: taille, height: taille, data: ctx.getImageData(0, 0, taille, taille).data });
    } catch (e) {
      return false;
    }
    return typeof carte.hasImage === "function" ? carte.hasImage(nom) : true;
  }

  // Toutes les icônes des familles déployées sont-elles en place ? La
  // bascule lettres/symboles suit cette disponibilité réelle (v0.2.34),
  // jamais le succès d'une pose ponctuelle : rien ne se verrouille.
  function imagesEnPlace(style, familles) {
    if (typeof carte.hasImage !== "function") return false;
    for (var i = 0; i < familles.length; i++) {
      if (!carte.hasImage(nomIconeEnseigne(style, familles[i]))) return false;
    }
    return true;
  }

  // Pose les icônes du style sur la carte : une image par famille. Chaque
  // famille se pose pour elle-même (v0.2.34 : l'échec d'une seule n'arrête
  // ni les autres ni le retentatif du moveend suivant), et le calque
  // symboles ne remplace les lettres que si toutes les images existent.
  function poserIconesEnseignes(style) {
    if (!carte || !ICONES_STYLES[style]) return false;
    var familles = dernierHabillage.enseignes || [];
    for (var i = 0; i < familles.length; i++) {
      poserUneIcone(nomIconeEnseigne(style, familles[i]), style, familles[i]);
    }
    return imagesEnPlace(style, familles);
  }

  // v0.2.34 : le renderer réclame lui-même une image manquante au moment de
  // dessiner (événement styleimagemissing de MapLibre) : la Guilde dessine
  // la pastille sur-le-champ. Ce filet couvre le vrai navigateur, où la
  // pose au moveend peut passer après un premier rendu du calque symboles.
  function repondreImageManquante(e) {
    if (!e || !e.id || typeof carte.addImage !== "function") return;
    var nom = String(e.id);
    // v0.2.121 : un motif de signature réclamé au rendu se repeint
    // sur-le-champ depuis le descripteur vivant (palette composée et
    // signature de l'atlas en usage), le temps de l'init n'importe pas.
    if (nom.indexOf("sig-") === 0) {
      var morceauxSig = nom.split("-");
      var fenteSig = morceauxSig.length === 3 ? morceauxSig[2] : null;
      var sigVivante = (dernierDescripteur && dernierDescripteur.signature) || null;
      if (!fenteSig || !sigVivante || !sigVivante[fenteSig]) return;
      var couleursSig = couleursFenteSig(dernierePalette || ENC, fenteSig);
      poserMotifSig(nom, sigVivante[fenteSig], couleursSig.fond, couleursSig.trait);
      return;
    }
    if (nom.indexOf("ic-") !== 0) return;
    var morceaux = nom.split("-");
    if (morceaux.length !== 3) return;
    var familles = dernierHabillage.enseignes || [];
    if (familles.indexOf(morceaux[2]) === -1) return;
    poserUneIcone(nom, morceaux[1], morceaux[2]);
  }

  function appliquerHabillage(desc) {
    dernierDescripteur = desc || null; // v0.2.111 : la Cartothèque rejoue ce descripteur
    var pal = Object.assign({}, ENC, (desc && desc.palette) || {});
    var couleurs = (desc && desc.couleurs) || [];
    for (var i = 0; i < couleurs.length; i++) {
      var touches = couleurs[i] && couleurs[i].touches;
      if (!touches) continue;
      for (var cle in touches) pal[cle] = touches[cle];
    }
    // v0.2.31 : la palette est mémorisée avant la carte, la légende suit
    // le style en usage même sans carte montée (harnais, tests).
    dernierePalette = pal;
    if (!carte) return;
    for (var p = 0; p < PROPRIETES_HABILLAGE.length; p++) {
      var conf = PROPRIETES_HABILLAGE[p];
      if (carte.getLayer(conf[0])) {
        carte.setPaintProperty(conf[0], conf[1], pal[conf[2]]);
      }
    }
    if (carte.getLayer("marqueurs-commission")) {
      carte.setPaintProperty("marqueurs-commission", "circle-color", ["match", ["get", "role"], "histoire", pal.papier, "capucine", "#C09A2E", "barnabe", "#3A5A8C", "ambulant", "#7A5A9A", "plante", "#4A7A3A", "fresque", "#C0457A", pal.accent]);
      carte.setPaintProperty("marqueurs-commission", "circle-stroke-color", pal.encre);
      carte.setPaintProperty("marqueurs-commission-texte", "text-color", ["match", ["get", "role"], "histoire", pal.accent, "capucine", pal.encre, "barnabe", pal.papier, "ambulant", pal.papier, "plante", pal.encre, "fresque", pal.encre, pal.papier]);
    }
    // v0.2.89 : les marqueurs d'encre du mode Rencontre suivent la
    // palette (cercle accent, contour papier, pseudo papier halo encre) ;
    // calques ajoutés paresseusement par RENCONTRE, d'où les gardes.
    if (carte.getLayer("marqueurs-rencontre")) {
      carte.setPaintProperty("marqueurs-rencontre", "circle-color", pal.accent);
      carte.setPaintProperty("marqueurs-rencontre", "circle-stroke-color", pal.papier);
      carte.setPaintProperty("marqueurs-rencontre-texte", "text-color", pal.papier);
      carte.setPaintProperty("marqueurs-rencontre-texte", "text-halo-color", pal.encre);
    }
    // v0.2.99 : le campement ⛺ est devenu une ICÔNE DESSINÉE posée par
    // l'Alliance (l'emoji texte manquait à la police de glyphes des
    // tuiles : la couche se posait sans rien montrer). Ses couleurs
    // vivent dans l'icône, il n'y a plus rien à repeindre ici — et
    // repeindre text-color d'un calque d'icônes lèverait une exception
    // qui casserait la palette entière.
    majTopo(!!(desc && desc.topo));
    majOmbrage(!!(desc && desc.ombrage));
    majGrille(!!(desc && desc.grille));
    majToponymes((desc && desc.toponymes) || []);
    majPolice((desc && desc.police) || "regular");
    // v0.2.32 : la refonte du style (tirets, halos, espacements, eau,
    // courbes, ombrage) se pose après la création des calques de terrain
    majRenduStyle((desc && desc.rendu) || null);
    // v0.2.121 : les signatures (trames, grains, double trait, voile)
    // se posent après le rendu : le casing lit sa couleur dans le
    // rendu appliqué, les motifs cuisent la palette composée.
    majSignatureStyle(desc);
    dernierHabillage = {
      enseignes: (desc && desc.enseignes) || [],
      style: (desc && desc.style) || "parchemin",
      toponymes: (desc && desc.toponymes) || [],
      police: (desc && desc.police) || "regular",
      icones: !!(desc && desc.icones)
    };
    majEnseignes();
  }

  // ---------- API Core (consommée par commissions.js) ----------
  var Core = {
    get data() { return data; },
    carte: function () { return carte; },
    position: function () { return dernierePosition; },
    statut: statut,
    sauver: sauver,
    restaurerContenu: chargerContenuSauvegarde, // v0.2.73 : le Nuage rend une sauvegarde (même chemin que 📂 Charger)
    contenuPourNuage: contenuExport, // v0.2.73 : la copie qui part dans le nuage
    distanceMetres: distanceMetres,
    ajouterXp: ajouterXp,
    ajouterFlorins: ajouterFlorins,
    rangIndex: rangIndex,
    rangTitre: rangTitre,
    palier: palier,
    TITRES: function () { return titresRendus(); }, // v0.2.56 : la légende ne montre la voie des naturalistes qu'au second livre
    ouvrirLivre: ouvrirLivre,
    HONNEURS: function () { return HONNEURS_RANGS; }, // v0.2.38 : dotations et dons par rang
    // v0.2.31 : la légende lit la palette du style en usage, pas la base
    couleurs: function () { return dernierePalette; },
    enseignes: function () { return ENSEIGNES_POI; },
    majHud: majHud,
    majBrouillard: majBrouillard,
    absorberAtlas: absorberAtlas, // v0.2.85 : l'atlas de l'alliance lève le brouillard
    demarrerDecoupage: demarrerDecoupage, // v0.2.90 : le sac ouvre le tracé au doigt
    appliquerFragment: appliquerFragment, // v0.2.90 : le fragment reçu s'ouvre comme si on y avait marché
    atlasCurseur: function () { return atlasCurseur; },
    revelerGuilde: revelerGuilde,
    viser: viser,
    viserEquipe: viserEquipe,
    appliquerHabillage: appliquerHabillage,
    exporterCarte: exporterCarte, // v0.2.111 : la Cartothèque grave le cadre actuel en feuille PNG
    celebrer: celebrer,
    _test: {
      chargerContenuSauvegarde: chargerContenuSauvegarde,
      charger: charger,
      verserPrimeFeuilles: verserPrimeFeuilles,
      primeEnAttente: function () { return primeFeuillesEnAttente; },
      visees: function () { return visees; },
      tenterTriangulation: tenterTriangulation,
      destination: destination,
      dernierCap: function () { return dernierCap; },
      fixerCap: function (cap) { dernierCap = cap; },
      fixerAltitude: function (alt) { derniereAltitude = alt; },
      poserVisee: poserVisee,
      surClicCarte: surClicCarte,
      fixerCarte: function (c) { carte = c; },
      imageManquante: repondreImageManquante,
      majSignatureStyle: majSignatureStyle, // v0.2.121 : le moteur de signatures, pour l'harnais
      imageMotifSig: imageMotifSig, // v0.2.121 : les peintres de motifs, pour l'harnais
      surCap: surCap,
      inverserCapteur: inverserCapteur,
      capteurCapInverse: function () { return data.capteurCapInverse === true; },
      capLisse: function () { return capLisse; },
      // v0.2.37 : les marqueurs personnels, pour l'harnais
      marqueursPerso: function () { return marqueursPerso; },
      dataMarqueurs: function () { return data.marqueurs; },
      poserChoixMarqueur: poserChoixMarqueur,
      poserMarqueurPerso: poserMarqueurPerso,
      supprimerMarqueurPerso: supprimerMarqueurPerso,
      majMarqueursPerso: majMarqueursPerso,
      brancherAppuiLongMarqueur: brancherAppuiLongMarqueur,
      ouvrirPopupMarqueurPerso: ouvrirPopupMarqueurPerso,
      svgMarqueurs: function () { return SVG_MARQUEURS_PERSO; },
      // v0.2.38 : les honneurs de la Guilde, pour l'harnais
      franchirHonneurs: franchirHonneurs,
      verserHonneurs: verserHonneurs,
      annoncerHonneurs: annoncerHonneurs,
      honneursEnAttente: function () { return honneursEnAttente; },
      honneursData: function () { return honneursData(); }
    }
  };
  window.Core = Core;

  // ---------- Marqueurs personnels (v0.2.37) : croix et maison de l'arpenteur ----------
  // La Pochette de marqueurs se vend chez Barnabé Rouquin (commissions.js) ;
  // ici vit le geste : un appui long sur la carte (ouvre le choix de l'icône),
  // un clic sur le repère posé (offre l'effacement et l'itinéraire). Les
  // pastilles sont des marqueurs DOM en SVG, dessinées à la main : rien dans
  // les tuiles, rien à charger, l'encre de l'arpenteur reste à l'arpenteur.
  var SVG_MARQUEURS_PERSO = {
    croix: "<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M5.5 5.5 18.5 18.5M18.5 5.5 5.5 18.5\" stroke=\"#2E2618\" stroke-width=\"3.2\" stroke-linecap=\"round\"/></svg>",
    maison: "<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M4.5 11.5 12 4.5l7.5 7\" fill=\"none\" stroke=\"#2E2618\" stroke-width=\"2.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M6.8 10.6V19h10.4v-8.4\" fill=\"#F3EAD8\" stroke=\"#2E2618\" stroke-width=\"2\" stroke-linejoin=\"round\"/><path d=\"M10.2 19v-4.4h3.6V19\" fill=\"#2E2618\"/></svg>"
  };

  function elementMarqueurPerso(m) {
    var el = document.createElement("div");
    el.className = "marqueur-perso";
    el.setAttribute("data-id", m.id);
    el.innerHTML = SVG_MARQUEURS_PERSO[m.icone] || SVG_MARQUEURS_PERSO.croix;
    el.title = "Marqueur personnel";
    el.addEventListener("click", function (ev) {
      if (ev && ev.stopPropagation) ev.stopPropagation(); // le clic nourrit le repère, pas la carte
      ouvrirPopupMarqueurPerso(m);
    });
    return el;
  }

  function dessinerMarqueurPerso(m) {
    if (!carte || typeof maplibregl === "undefined" || marqueursDom[m.id]) return;
    marqueursDom[m.id] = new maplibregl.Marker({ element: elementMarqueurPerso(m) })
      .setLngLat([m.lon, m.lat])
      .addTo(carte);
  }

  function majMarqueursPerso() {
    for (var id in marqueursDom) {
      if (marqueursDom[id] && marqueursDom[id].remove) marqueursDom[id].remove();
    }
    marqueursDom = {};
    for (var i = 0; i < marqueursPerso.length; i++) dessinerMarqueurPerso(marqueursPerso[i]);
  }

  function poserMarqueurPerso(lngLat, icone) {
    if (!lngLat || typeof lngLat.lat !== "number" || typeof lngLat.lng !== "number") return null;
    var m = {
      id: "m" + Date.now() + "-" + Math.floor(Math.random() * 100000),
      lat: lngLat.lat,
      lon: lngLat.lng,
      icone: icone === "maison" ? "maison" : "croix"
    };
    marqueursPerso.push(m);
    dessinerMarqueurPerso(m);
    sauver();
    statut(icone === "maison"
      ? "Marqueur maison posé : la carte garde ton repère."
      : "Marqueur croix posé : la carte garde ton repère.");
    return m;
  }

  function supprimerMarqueurPerso(id) {
    var retire = false;
    for (var i = 0; i < marqueursPerso.length; i++) {
      if (marqueursPerso[i].id === id) { marqueursPerso.splice(i, 1); retire = true; break; }
    }
    if (marqueursDom[id]) {
      if (marqueursDom[id].remove) marqueursDom[id].remove();
      delete marqueursDom[id];
    }
    if (retire) {
      sauver();
      statut("Marqueur retiré de la carte.");
    }
    return retire;
  }

  function ouvrirPopupMarqueurPerso(m) {
    if (!carte || typeof maplibregl === "undefined") return;
    var html = "<strong>Marqueur personnel</strong>" +
      "<p>Un repère de l'arpenteur : garde-le ou pars le voir.</p>" +
      "<button type=\"button\" id=\"marqueur-perso-itineraire\">🧭 Tracer l'itinéraire</button>" +
      "<button type=\"button\" id=\"marqueur-perso-supprimer\">✕ Supprimer</button>";
    var pop = new maplibregl.Popup({ closeButton: false, closeOnClick: true, offset: 12, className: "popup-guilde" })
      .setLngLat([m.lon, m.lat])
      .setHTML(html)
      .addTo(carte);
    var bi = document.getElementById("marqueur-perso-itineraire");
    var bs = document.getElementById("marqueur-perso-supprimer");
    if (bi) bi.addEventListener("click", function () {
      if (pop.remove) pop.remove();
      if (window.Commissions && typeof window.Commissions.tracerItineraire === "function") {
        window.Commissions.tracerItineraire("marqueur", { lat: m.lat, lon: m.lon, nom: "ton marqueur" });
      }
    });
    if (bs) bs.addEventListener("click", function () {
      if (pop.remove) pop.remove();
      supprimerMarqueurPerso(m.id);
    });
  }

  // L'appui long ouvre le choix de l'icône au point tenu : croix ou maison.
  // Sans la Pochette achetée chez Barnabé, le geste reste celui du pan.
  function poserChoixMarqueur(lngLat) {
    if (!lngLat) return;
    if (!window.Commissions || typeof window.Commissions.outilAchete !== "function" ||
        !window.Commissions.outilAchete("marqueurs")) {
      statut("Les marqueurs se méritent : Barnabé Rouquin, l'opticien de la Guilde, vend la Pochette de marqueurs.");
      return;
    }
    if (!carte || typeof maplibregl === "undefined") return;
    var html = "<strong>Poser un marqueur ?</strong>" +
      "<p>Choisis l'icône de l'arpenteur :</p>" +
      "<button type=\"button\" id=\"choix-marqueur-croix\">✕ Croix noire</button>" +
      "<button type=\"button\" id=\"choix-marqueur-maison\">⌂ Maison</button>";
    var pop = new maplibregl.Popup({ closeButton: false, closeOnClick: true, offset: 12, className: "popup-guilde" })
      .setLngLat(lngLat)
      .setHTML(html)
      .addTo(carte);
    var bc = document.getElementById("choix-marqueur-croix");
    var bm = document.getElementById("choix-marqueur-maison");
    if (bc) bc.addEventListener("click", function () {
      if (pop.remove) pop.remove();
      poserMarqueurPerso(lngLat, "croix");
    });
    if (bm) bm.addEventListener("click", function () {
      if (pop.remove) pop.remove();
      poserMarqueurPerso(lngLat, "maison");
    });
  }

  function brancherAppuiLongMarqueur() {
    if (!carte) return;
    var appuiLong = null; // {x, y, lngLat, t} : le doigt qui se pose et ne glisse pas
    carte.on("touchstart", function (e) {
      if (!e.originalEvent || !e.originalEvent.touches || e.originalEvent.touches.length !== 1 || !e.point) {
        appuiLong = null;
        return;
      }
      appuiLong = { x: e.point.x, y: e.point.y, lngLat: e.lngLat, t: Date.now() };
    });
    // le doigt qui glisse fait glisser la carte : ce n'est plus un appui posé
    carte.on("touchmove", function (e) {
      if (appuiLong && e.point) {
        var dx = e.point.x - appuiLong.x, dy = e.point.y - appuiLong.y;
        if (dx * dx + dy * dy > 144) appuiLong = null; // 12 px de dérive tolérés
      }
    });
    carte.on("touchcancel", function () { appuiLong = null; });
    carte.on("touchend", function (e) {
      var app = appuiLong;
      appuiLong = null;
      // un simple tap ne pose rien : il faut tenir une demi-seconde
      if (!app || !e.originalEvent || Date.now() - app.t < 500) return;
      poserChoixMarqueur(app.lngLat);
    });
    // souris : l'appui long du clavier-câblé, c'est le clic droit
    carte.on("contextmenu", function (e) {
      if (e && e.preventDefault) e.preventDefault();
      poserChoixMarqueur(e && e.lngLat);
    });
  }


  // ---------- Infobulle de la Guilde (v0.2.21) ----------
  // Un clic sur un marqueur de la carte ouvre un carton parchemin qui
  // donne son nom et son rôle : plus besoin de rouvrir la légende à
  // chaque fois. Les calques cliquables, par ordre de priorité.
  var CALQUES_INFOBULLE = [
    "marqueurs-commission", "marqueurs-commission-texte",
    "trouvailles-points", "trouvailles-lettres",
    "enseignes-points", "enseignes-lettres", "enseignes-symboles",
    "marqueurs-avant-poste"
  ];

  function echapperHtml(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  function surClicCarte(e) {
    if (!e || !e.point) return;
    var calques = [];
    for (var i = 0; i < CALQUES_INFOBULLE.length; i++) {
      if (carte.getLayer(CALQUES_INFOBULLE[i])) calques.push(CALQUES_INFOBULLE[i]);
    }
    if (!calques.length) return;
    var features = carte.queryRenderedFeatures(e.point, { layers: calques });
    if (!features || !features.length) return;
    var p = features[0].properties || {};
    // Marqueur $ d'un colporteur ambulant : un clic ouvre sa besace
    // (reprise du sac, consommables, élément cartographique mystère).
    if (p.role === "ambulant" && window.Commissions && typeof window.Commissions.ouvrirColporteur === "function") {
      window.Commissions.ouvrirColporteur();
      return;
    }
    // v0.2.30 : un clic sur Capucine ou Barnabé ouvre leur dialogue, le
    // bouton du carton mène à leur commerce (garde de distance inchangée).
    // v0.2.59 : la graineterie de Timothée Sauvage suit la même voie au
    // second livre (le marqueur G n'existe qu'une fois le livre ouvert).
    if ((p.role === "capucine" || p.role === "barnabe" || p.role === "sauvage") && window.Commissions &&
        typeof window.Commissions.ouvrirPopMarqueur === "function" &&
        window.Commissions.ouvrirPopMarqueur(p.role)) {
      return;
    }
    // v0.2.105 : un clic sur le campement ⛺ d'un avant-poste ouvre le
    // panneau de l'alliance, déplié sur son tableau (patron du
    // colporteur : le clic agit, l'infobulle ne suffisait pas).
    if (p.role === "avant_poste" && window.ALLIANCE &&
        typeof window.ALLIANCE.ouvrirAvantPoste === "function") {
      window.ALLIANCE.ouvrirAvantPoste();
      return;
    }
    var titre = p.titre || "";
    var texte = "";
    if (window.Commissions && typeof window.Commissions.decrireMarqueur === "function") {
      var d = window.Commissions.decrireMarqueur(p);
      if (d) { titre = d.titre || titre; texte = d.texte || ""; }
    }
    if (!titre) {
      // Enseignes achetées chez Capucine : leurs pastilles n'ont pas de
      // titre dans les tuiles, le catalogue le donne depuis la lettre.
      for (var id in ENSEIGNES_POI) {
        var cfg = ENSEIGNES_POI[id];
        if (cfg && p.lettre) {
          for (var style in cfg.lettres) {
            if (cfg.lettres[style] === p.lettre) {
              titre = cfg.nom;
              texte = "enseigne de cartographie, dessinée sur les terres déjà cartographiées";
              break;
            }
          }
        }
        if (titre) break;
      }
    }
    if (!titre) return;
    var html = "<strong>" + echapperHtml(titre) + "</strong>" + (texte ? "<p>" + echapperHtml(texte) + "</p>" : "");
    new maplibregl.Popup({ closeButton: false, closeOnClick: true, offset: 12, className: "popup-guilde" })
      .setLngLat(e.lngLat)
      .setHTML(html)
      .addTo(carte);
  }

  // ---------- Démarrage ----------
  function demarrer() {
    if (typeof maplibregl === "undefined") {
      statut("MapLibre n'a pas pu être chargé (connexion ?)");
      return;
    }
    charger();

    // attributionControl: false : MapLibre en installe une par défaut en bas à
    // droite (pastille « MapLibre ») ; une seule pastille des sources suffit,
    // celle de la Guilde, déménagée dans l'en-tête juste après.
    carte = new maplibregl.Map({
      container: "map",
      style: STYLE,
      center: [2.4, 46.5],
      zoom: 5.6,
      attributionControl: false
    });

    // v0.2.34 : le renderer qui réclame une image manquante reçoit sa
    // pastille dessinée sur-le-champ (filet de la pose par famille).
    carte.on("styleimagemissing", repondreImageManquante);

    var elJoueur = document.createElement("div");
    elJoueur.className = "marqueur-joueur";
    elHalo = document.createElement("div");
    elHalo.className = "marqueur-joueur-halo";
    elJoueur.appendChild(elHalo);
    marqueur = new maplibregl.Marker({ element: elJoueur })
      .setLngLat([2.4, 46.5])
      .addTo(carte);

    // Boussole de guilde : la rose des vents, remise au nord d'un appui
    carte.addControl(new maplibregl.NavigationControl({ showZoom: false, showCompass: true, visualizePitch: false }), "bottom-left");

    // Attribution des sources : la pastille d'info rejoint l'en-tête de la Guilde,
    // sous tout le bloc (titre, rang, XP, florins, encre) sur sa propre ligne :
    // elle ne passe derrière rien et le coin haut-droit de la carte redevient libre.
    carte.addControl(new maplibregl.AttributionControl({
      compact: true,
      customAttribution: "© OpenStreetMap contributors, tuiles OpenFreeMap"
    }), "top-right");
    var infoSources = document.querySelector(".maplibregl-ctrl-top-right .maplibregl-ctrl-attrib");
    if (infoSources) {
      infoSources.removeAttribute("open");
      infoSources.classList.remove("maplibregl-compact-show");
      infoSources.classList.add("info-sources");
      var boutonInfo = infoSources.querySelector(".maplibregl-ctrl-attrib-button");
      if (boutonInfo) {
        boutonInfo.title = "Sources de la carte";
        boutonInfo.setAttribute("aria-label", "Sources de la carte");
      }
      $("hud").appendChild(infoSources);
    }

    // v0.2.110 : le brouillard vit sur "move", pas seulement
    // "moveend" : au dézoom, le cadre grandit bien plus vite que la
    // marge du dernier dessin et la couronne de territoire nouvelle
    // restait sans papier vierge le temps du geste, laissant lire le
    // monde dessous (bug rapporté le 2026-12-27). Quelques centaines
    // d'anneaux au pire : une image y suffit.
    carte.on("move", function () {
      majBrouillard();
    });
    carte.on("moveend", function () {
      majBrouillard();
      majEnseignes();
      // v0.2.33 : la grille des coordonnées épouse le viewport au glisser
      if (carte.getLayer("grille")) majGrille(true);
      if (moduleCommissionsInit && window.Commissions) window.Commissions.surMoveend();
    });
    carte.on("load", function () {
      majBrouillard();
      majHud();
      if (window.Commissions) {
        window.Commissions.init(Core);
        moduleCommissionsInit = true;
      }
      if (window.NATURALISTE) {
        window.NATURALISTE.init(Core); // v0.2.46 : le Cabinet ouvre ses planches
        // v0.2.48 : la compétence naturaliste se débloque au livre 2 : tant
        // que le Cabinet ne se dit pas disponible, le volet reste fermé.
        var btnHerbier = document.getElementById("btn-herbier");
        if (btnHerbier && !window.NATURALISTE.disponible()) btnHerbier.style.display = "none";
      }
      if (window.CARNET) {
        window.CARNET.init(Core); // v0.2.50 : le Carnet de croquis rouvre ses pages
      }
      majMarqueursPerso(); // v0.2.37 : les repères de l'arpenteur reprennent leur place
      statut("Marche pour poser l'encre sur la carte");
      if (primeFeuillesEnAttente) {
        annoncerPrimeFeuilles(primeFeuillesEnAttente);
        primeFeuillesEnAttente = null;
      }
      if (honneursEnAttente) {
        annoncerHonneurs(honneursEnAttente);
        honneursEnAttente = null;
      }
    });

    // Infobulle de la Guilde : le nom et le rôle de chaque marqueur au
    // clic, et la main du cartographe qui s'ouvre au survol.
    carte.on("click", surClicCarte);
    for (var ci = 0; ci < CALQUES_INFOBULLE.length; ci++) {
      carte.on("mouseenter", CALQUES_INFOBULLE[ci], function () {
        if (carte.getCanvas) carte.getCanvas().style.cursor = "pointer";
      });
      carte.on("mouseleave", CALQUES_INFOBULLE[ci], function () {
        if (carte.getCanvas) carte.getCanvas().style.cursor = "";
      });
    }

    // v0.2.37 : l'appui long sur la carte pose un marqueur personnel
    // (croix ou maison, au choix) ; le clic simple garde son infobulle.
    brancherAppuiLongMarqueur();

    $("btn-loc").addEventListener("click", function () {
      if (dernierePosition) {
        carte.jumpTo({ center: dernierePosition, zoom: Math.max(carte.getZoom(), 15) });
      } else {
        statut("Position encore inconnue, active la localisation");
      }
    });
    // v0.2.28 : 🧭 Regard garde son clic (vue subjective) et gagne l'appui
    // long (~600 ms) : retourner le cap d'une boussole qui lit le nord à
    // l'envers. Garde anti-basculement : l'appui long pose un drapeau pour
    // que le click qui suit ne bascule pas la vue, et le menu contextuel
    // (appui long souri) ne s'ouvre jamais.
    var boutonCap = $("btn-cap");
    var veilleAppuiLong = null;
    var appuiLongTire = false;
    boutonCap.addEventListener("contextmenu", function (e) { e.preventDefault(); });
    boutonCap.addEventListener("pointerdown", function () {
      veilleAppuiLong = setTimeout(function () {
        appuiLongTire = true;
        inverserCapteur();
      }, 600);
    });
    boutonCap.addEventListener("pointerup", function () {
      if (veilleAppuiLong) { clearTimeout(veilleAppuiLong); veilleAppuiLong = null; }
    });
    boutonCap.addEventListener("pointerleave", function () {
      if (veilleAppuiLong) { clearTimeout(veilleAppuiLong); veilleAppuiLong = null; }
    });
    boutonCap.addEventListener("pointercancel", function () {
      if (veilleAppuiLong) { clearTimeout(veilleAppuiLong); veilleAppuiLong = null; }
    });
    boutonCap.addEventListener("click", function () {
      if (appuiLongTire) {
        appuiLongTire = false; // l'appui long a déjà agi : ce click ne bascule rien
        return;
      }
      basculerCap();
    });
    $("btn-visee").addEventListener("click", viser);
    $("btn-export").addEventListener("click", exporter);
    $("btn-import").addEventListener("click", importerSauvegarde);
    var boutonCartotheque = $("btn-carte");
    if (boutonCartotheque) boutonCartotheque.addEventListener("click", ouvrirCartotheque);

    demarrerGps();
    majHud();
    majTriangulation(); // les visées d'une sauvegarde chargée reprennent leur tracé
    reprendreFeuilleComposee(); // v0.2.127 : la feuille de l'atelier reprend son flux

    if (window.TUTORIEL && typeof window.TUTORIEL.premierOuverture === "function") {
      window.TUTORIEL.premierOuverture(); // v0.2.128 : l'accueil du premier voyage
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", demarrer);
  } else {
    demarrer();
  }
})();
