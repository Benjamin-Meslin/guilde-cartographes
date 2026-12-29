/* La Guilde des Cartographes, v0.1 : moteur de commissions et histoire.
 * Commissions secondaires générées autour du joueur (POI OpenStreetMap via Overpass,
 * monde partagé), chapitres de l'histoire principale, PNJ, journal, marqueurs.
 * v0.2.3 : fresque urbaine (graffiti sans marqueur, privilégiée en ville via Nominatim),
 * sac de l'arpenteur (trophées, revente), troisième miroir Overpass.
 * v0.2.4 : trouvailles de l'Atlas (gemmes et reliques uniques semées par le terrain),
 * messages de panne de la Guilde (grève ou sieste des employés).
 * v0.2.5 : butin des chemins (pièces, coffres, curiosités revendables), boutique de Capucine
 * (styles de cartographie, couleurs composables, lignes topographiques, ombrage), cinquième
 * miroir Overpass avec délai de garde par tentative et relance automatique après une panne.
 * v0.2.7 : accostage piéton du butin et des trouvailles, posés sur les voies accessibles
 * à pied (lues dans les tuiles vectorielles déjà chargées, aucun aller-retour réseau).
 * v0.2.35 : commissions denses près de l'arpenteur. Le palier d'un kilomètre
 * trie ses POI par distance (les places se remplissent d'abord sous les 500 m),
 * les catégories Overpass s'élargissent (panneaux, arrêts, mémoriaux), et quand
 * les POI réels ne suffisent pas, la Guilde plante une commission fictive le
 * long d'un sentier piéton interpolée dans la géométrie de la voie (plafonnée
 * pour que les POI réels du monde partagé restent majoritaires).
 * v0.2.36 : objets vivants. Pièces, coffres et curiosités éphémères qui
 * apparaissent près de l'arpenteur au fil de ses pas, à une cadence et en
 * des lieux tirés au sort (accostés sur les voies à pied des tuiles chargées,
 * zéro réseau), expirent d'eux-mêmes et ne mémorisent jamais d'exclusion.
 * v0.2.37 : marqueurs personnels. La Pochette de marqueurs se vend chez
 * Barnabé Rouquin : l'arpenteur pose ses croix et maisons d'un appui long
 * sur la carte (le tracé, l'effacement et l'itinéraire vivent dans script.js),
 * et la légende présente les pastilles de l'arpenteur.
 * v0.2.38 : les honneurs de la Guilde. Dons d'optique par rang (appliqués
 * ici sur l'état du commerce, possédé = remboursé côté script.js), achats
 * réservés par rang (dragon de compagnie pour les Cartographes), Atlas du
 * Grand Maître doré jamais en vente, sceaux dans la légende, privilèges
 * passifs : places de commissions, cadence et plafond des vivants, cirage.
 * v0.2.39 : le mystère de la besace ne se tente qu'une fois par colporteur
 * rencontré (drapeau par cellule de marchand, mystereTente dans l'état).
 * v0.2.40 : la génération fuit les lieux de la dernière commission rendue
 * (POI et étapes, et piquets fictifs à moins de 60 m : rien ne se repose
 * directement au même endroit tant qu'un autre lieu se propose), et le
 * composer montre la symbologie réelle : pastilles des couleurs achetées,
 * trio papier-encre-eau des styles, échantillon des polices.
 * v0.2.42 : les tirages d'énigmes (commissions M et chapitres de l'histoire)
 * ne posent l'énigme d'un cartographe que si sa fiche est débloquée.
 * v0.2.44 : la Rose des vents gravée devient une boussole : elle rejoint la
 * collection et remplace le compas de la carte au lieu d'un ornement posé
 * (les poses d'avant migrent en boussole en usage au chargement).
 * v0.2.45 : les consommables du colporteur deviennent des bonus
 * d'exception : leur prix du jour se joue entre 80 et 140 florins selon
 * l'instrument (l'encre révélatrice, qui dévoile le terrain sans
 * marcher, est la plus chère) ; l'élément mystère reste la petite
 * loterie de la besace, entre 5 et 20 florins.
 * v0.2.46 : l'Herbier de la Guilde. La commission du Cabinet du
 * naturaliste (sans marqueur : la plante se cueille où elle pousse)
 * se rend par une photographie nommée par Pl@ntNet, ou pressée sur
 * parole sans lettre de créance : seule une espèce NOUVELLE de
 * l'herbier compte (le Cabinet vit dans naturaliste.js).
 * v0.2.48 : le Cabinet attend le livre 2 (la commission d'herbier ne
 * se propose que si le Cabinet s'est déclaré disponible) ; le menu
 * ◆ Boussoles laisse changer de rose sans retourner chez l'opticien ;
 * le journal de l'histoire offre de regénérer le lieu de la quête en
 * cours (rendez-vous ou jalons replantés autour de l'arpenteur).
 * v0.2.49 : la carte de la végétation. Les stations référencées par
 * le Cabinet (naturaliste.js) se dressent en pastilles ✿ sur la carte
 * (role « plante », plafonnées aux 300 plus récentes), un clic ouvre
 * leur carton, et la légende les nomme.
 * v0.2.50 : le carnet de croquis. Le verdict du mini-jeu emporte la
 * page réussie (fin(reussi, score, capture)) : les croquis se collent
 * dans l'onglet Paysagiste, les fresques dans Street-artiste (carnet.js).
 * v0.2.52 : le croquis botanique d'Hortense. Nouvelle commission sans
 * marqueur (comme l'herbier, la plante pousse où elle pousse) : la photo
 * se décalque à l'encre (mini-jeux.croquisBotanique) et la planche réussie
 * rejoint l'onglet 🌱 Botaniste du carnet. Elle ne se propose que si le
 * Cabinet s'est déclaré disponible (livre 2).
 * v0.2.53 : Agaléon le jeune, érudit de la Guilde. Son pupitre apparaît
 * à portée de marche (pop à l'approche) : il raconte un fait de
 * cartographie par rencontre (banque AGALEON_FAITS, jamais deux fois le
 * même avant le tour complet) et confie jusqu'à deux énigmes de savoir,
 * jouées depuis le Journal (sans marqueur, trophée Encre d'étude).
 * v0.2.56 : le tournant du récit. terminerChapitre lit le champ
 * ouvreLivre de la quête (chapitre 8 de l'histoire, quête 17) et
 * déclenche Core.ouvrirLivre : le second livre ouvre le Cabinet, et la
 * légende des rangs montre alors la voie des naturalistes (sceaux).
 * v0.2.57 : trois fiches naturalistes rejoignent la collection :
 * Humboldt, Merian, Wallace (champ livre: 2). Elles restent scellées
 * au premier livre : ficheCellule n'en sème aucune et la collection
 * (journal, volet, coffre) n'en montre que depuis le second livre.
 * v0.2.58 : la fin du second livre (chapitre 16, quête 33, champ
 * offreStyle) OFFRE l'Atlas du Cabinet, le style du naturaliste :
 * jamais en vente (champ offre de chaque exclusif : la vitrine et
 * les refus d'achat nomment son offreur), il s'applique en arrivant.
 * v0.2.59 : la graineterie de Timothée Sauvage, grainetier de la
 * Guilde (second livre seulement). Trois outils de botanique : le
 * Carnet relié cuir (12 pages par onglet du carnet de croquis), la
 * Boîte de couleurs fines (cinq encres fines de plus au croquis), le
 * Sécateur d'argent (primes taillées : +50 % de florins sur les
 * commissions de botanique). La loupe de campagne reste refusée
 * (arbitrage de Benjamin). Les effets se posent au boot comme à
 * l'achat (l'achat vit dans la sauvegarde boutique).
 * v0.2.60 : le bouton « Changer de lieu » change vraiment de lieu :
 * la régénération du rendez-vous, du repère, des jalons de Théodore
 * et du comptoir exclut le lieu courant (même POI, ou si proche qu'on
 * y est déjà : 60 m), puis choisit parmi les AUTRES lieux autour de
 * l'arpenteur ; sans rien d'autre à portée, la Guilde garde son
 * rendez-vous et le dit, au lieu de replanter au même endroit.
 * v0.2.61 : la victoire d'une quête ne referme plus le mini-jeu d'une
 * autre : terminerCommission et terminerChapitre referment tout le
 * reste mais rendent le volet au mini-jeu en cours ; l'arrivée sur
 * place d'une autre commission, ou du rendez-vous du chapitre,
 * n'ouvre plus sa fiche par-dessus (un statut renvoie au Journal).
 * Et les commissions à mini-jeu du Journal (croquis, grimoire, plan
 * déchiré, message chiffré) gagnent « Ouvrir la commission » : la
 * fiche se rouvre même refermée, plus jamais de quête inaccessible.
 * v0.2.62 : la collection s'élargit à vingt-deux fiches : neuf
 * naturalistes scellés au second livre rejoignent Humboldt, Merian
 * et Wallace (Théophraste, Dioscoride, Pline, Linné, Jussieu,
 * Bonpland, de Candolle, Flahault, Gaussen), et le coffre annonce
 * les douze fiches naturalistes du second livre.
 * v0.2.86 : L'AVANT-POSTE. Les avants-postes d'alliance s'ancrent
 * sur le POI réel le plus proche : suggererAvantPoste (exposé à
 * l'API) cherche à 1 km les lieux publics (mairie, panneau, arrêt,
 * mémorial, point de vue, banc, fontaine) et rend le plus proche ;
 * sans POI, il rend le point d'une voie piétonne à 400 m ; sans
 * rien, l'appelant replie sur la position brute. Le tableau de
 * l'alliance vit dans ces lieux, les nominations s'y officialisent.
 * v0.2.87 : LES FRESQUES CARTOGRAPHIÉES. Chaque graffiti rendu à la
 * Guilde (commission de fresque urbaine : photo + tracé au doigt)
 * se dresse en pastille ✎ sur la carte, là où l'arpenteur
 * l'a photographié (patron des stations ✿ du Cabinet, sans prime :
 * la commission paie déjà). La position du moment du rendu voyage
 * avec la page du carnet (5e argument optionnel d'ajouterDessin),
 * majMarqueurs dessine les pastilles role "fresque", dédoublonnées
 * à 25 m (la plus récente reste).
 * v0.2.121 : LES SIGNATURES DE CAPUCINE. Demande de Benjamin du
 * 2026-12-28 : « Il faut des styles cartographiques vraiment
 * originaux chez Capucines, un peu dans le style de carte de jeu
 * vidéo, sans pour autant imiter à la perfection des styles de
 * cartes de jeu vidéo déjà existants (pour éviter les problèmes
 * juridiques). Il faut de l'originalité, une vraie différence entre
 * les styles pas juste des variations de teintes. » Réponse : le
 * catalogue gagne un champ `signature` par atlas (papier, foret,
 * eau, casing, brouillard : des noms de motifs peints par le moteur
 * de script.js), QUATRE atlas nouveaux — l'Atlas Radar (écran
 * cathodique, scanlines, routes doublées d'un halo phosphore, 500
 * fl ; la Volière Radar garde ses pigeons, l'atlas signe l'écran),
 * l'Atlas Pixellia (console 8 bits, pixels et damier, 500 fl), le
 * Plan du Mécanicien (blueprint, quadrillage, eau hachurée et
 * bâtiments en contours, 450 fl) et la Carte du Graveur (eau-forte
 * monochrome, hachures et lignes d'eau, un accent rouge seul,
 * 450 fl) — et les six payants existants refondus avec le même
 * moteur (signatures ajoutées, prix inchangés, rétrocompatibilité
 * par calcul : qui possédait un atlas reçoit sa refonte sans
 * re-payer). Le parchemin offert reste NU : le papier-inexplorer
 * vendu garde sa valeur. descripteurBoutique transmet la
 * signature à Core.appliquerHabillage. Juridique : pixels,
 * scanlines, blueprint et eau-forte sont des GENRES libres ; aucun
 * nom ni motif copié d'un jeu réel, aucun nom de jeu réel ici.
 * v0.2.122 : LA VAGUE 2 DES STYLES. Benjamin a accepté la vague 1
 * et lance la vague 2 : l'Aquarelle de l'Écolier (450 fl — grain
 * d'eau : papier grainé, forêts en taches d'eau, eaux en ondes,
 * traits délavés, PAS de double route) et l'Atlas du Conteur
 * (500 fl — zones franches : aplats nets sans motif terrain,
 * grille de plateau discrète sur le papier, double trait des
 * routes) rejoignent le catalogue, après la Carte du Graveur. Le
 * moteur de signatures de la v0.2.121 est déjà générique : quatre
 * peintres de plus dans script.js (grain, taches, ondes,
 * plateau). Juridique : grain d'eau, taches d'aquarelle et
 * grille de plateau sont des GENRES libres.
 * v0.2.123 : LE FOND SIDÉRAL. Demande de Benjamin du 2026-12-28 :
 * « il faut que le fond de carte qui est actuellement blanc soit
 * noir dans l'atlas sf (atlas sidéral) ». Le fond suit la clé
 * papier de la palette (posé par majPalette en premier à chaque
 * habillage) ; le rendu de l'Atlas sidéral règle désormais son
 * propre fond noir #0A0E14 (le trace de sa palette, noir bleuté
 * d'encre spatiale), posé par majRenduStyle APRÈS la palette : il
 * gagne, et la palette le repose à la bascule suivante, rien ne
 * survit. La palette sidérale ne change PAS : toponymes, marqueurs
 * et pastilles gardent leur papier.
 * v0.2.124 : LE CIEL SIDÉRAL. Demande de Benjamin du 2026-12-28 :
 * « tant qu'à faire, est ce possible d'ajouter des points blancs
 * pour créer un effet étoiles sur le fond noir (il faut qu'ils
 * soient répartis aléatoirement, comme les étoiles dans le ciel) ».
 * La signature sidérale gagne fond: "etoiles" : le fond devient
 * une fente du moteur de signatures (script.js), son ciel se
 * dessine sur le calque background (background-pattern) et le
 * retour propre est déjà celui du moteur — une fente absente
 * retire son pattern, ni le parchemin ni l'Atlas Pixellia
 * n'héritent du ciel.
 */
"use strict";

window.Commissions = (function () {
  var Core = null;
  var H = null;
  var MJ = null;
  var NAT = null; // v0.2.46 : le Cabinet du naturaliste (naturaliste.js)
  var CARN = null; // v0.2.50 : le Carnet de croquis (carnet.js)

  var RAYON_ACTIVATION_M = 60;
  var NB_MAX_ACTIVES = 3;
  var RAYON_ACTION_M = 1500;
  // La recherche de commissions s'élargit par paliers : 1 km d'abord (à
  // portée de pas), puis 2, puis 6, puis 20. Même hors de la carte visible,
  // les commissions proches restent dans le journal.
  var RAYONS_RECHERCHE = [1000, 2000, 6000, 20000];
  // v0.2.35 : densité près de l'arpenteur. Les POI du premier palier (1 km)
  // sont triés par distance et le composer pioche dans une fenêtre de
  // proches : les places se remplissent d'abord sous les 500 m, puis sous
  // le kilomètre, avant d'élargir la cascade. Un seul appel par palier.
  var FENETRE_PROXIMITE = 4;
  // Commissions fictives sur les voies piétonnes (v0.2.35) : posées le long
  // des sentiers quand les POI réels ne suffisent pas, seulement à portée
  // de pas (RAYON_FICTIF_M), jamais dans les bottes de l'arpenteur
  // (DIST_MIN_FICTIVE_M), et plafonnées à un tiers des places pour que les
  // POI du monde partagé restent majoritaires dans le journal.
  var RAYON_FICTIF_M = 1000;
  var PLAFOND_FICTIVES = 1;
  var DIST_MIN_FICTIVE_M = 80;
  var ECART_PIQUET_M = 60;
  // Objets vivants (v0.2.36) : le monde respire près de l'arpenteur. Des
  // pièces, coffres et curiosités éphémères naissent au fil des pas, à une
  // cadence et en des lieux tirés au sort, s'accostent sur les voies à pied
  // des tuiles déjà chargées (zéro réseau), expirent d'eux-mêmes et ne
  // mémorisent JAMAIS d'exclusion : chaque tirage est neuf.
  var VIVANTS_CADENCE_MS = [40000, 300000];   // un objet tente de naître toutes les 40 s à 5 min
  var VIVANTS_EXPIRE_MS = [900000, 2700000];  // il s'évapore au bout de 15 à 45 min
  var VIVANTS_DISTANCE_M = [120, 900];        // jamais dans les bottes, jamais hors de portée de pas
  var VIVANTS_PLAFOND = 6;                    // la carte n'en noircit pas
  var XP_PALIERS = [10, 25, 50, 100];
  var FL_PALIERS = [10, 20, 35, 60];

  // v0.2.38 : les honneurs de la Guilde. Le rang acquis donne des privilèges
  // de terrain passifs, sans rien à activer : l'Arpenteur voit les objets
  // vivants naître plus vite et plus nombreux, le Cartographe porte une
  // commission de plus, le Maître cartographe cire ses bottes une heure,
  // le Grand Maître en porte une cinquième et le monde respire encore.
  function rangArpenteur() {
    return (Core && typeof Core.rangIndex === "function") ? Core.rangIndex() : 0;
  }

  function nbPlacesCommissions() {
    var r = rangArpenteur();
    if (r >= 5) return NB_MAX_ACTIVES + 2; // Grand Maître : la cinquième place
    if (r >= 3) return NB_MAX_ACTIVES + 1; // Cartographe puis Maître : la quatrième
    return NB_MAX_ACTIVES;
  }

  var MOTS_PLACES = ["trois", "quatre", "cinq"];

  function motPlaces(n) {
    return MOTS_PLACES[n - NB_MAX_ACTIVES] || String(n);
  }

  function cadenceVivants() {
    var r = rangArpenteur();
    if (r >= 5) return [20000, 180000]; // Grand Maître : le monde fourmille
    if (r >= 2) return [30000, 240000]; // Arpenteur : l'œil s'aiguise
    return VIVANTS_CADENCE_MS;
  }

  function plafondVivants() {
    var r = rangArpenteur();
    if (r >= 5) return 10;
    if (r >= 2) return 8;
    return VIVANTS_PLAFOND;
  }

  function minutesCirage() {
    return rangArpenteur() >= 4 ? 60 : 30; // Maître cartographe : cirage une heure
  }

  // Le titre d'un rang (affichages et messages), sans jamais planter sur un
  // Core de test qui ne connaît pas tous les rangs.
  function titreDeRang(idx) {
    var t = (Core && typeof Core.TITRES === "function") ? Core.TITRES() : [];
    return (t[idx] && t[idx].titre) || ("rang " + idx);
  }

  // Le sac de l'arpenteur : une place par TYPE d'objet (le ×N regroupé n'en
  // prend qu'une). Huit places au départ, quatre de plus par agrafe de
  // Capucine. Le coffre, lui, ne compte pas : trouvailles et fiches s'y
  // accumulent sans limite.
  var PLACES_SAC_DEFAUT = 8;
  var PLACES_PAR_EXTENSION = 4;
  var PRIX_EXTENSION_SAC = 80;
  var PRIX_PAPIER_INEXPLORER = 120; // v0.2.111 : le papier d'inexploré de la Cartothèque
  var PRIX_DETOURE_TAMPON = 150;    // v0.2.127 : le tampon de chasse de l'atelier de composition
  var PRIX_DETOURE_RECTANGLE = 80;  // v0.2.127 : la règle de l'arpenteur de l'atelier de composition

  var etat = {
    actives: [],
    faites: 0,
    chapitre: 1,
    chapitresFinis: [],
    lettreLue: false,
    rendezVous: null,
    chapitreSurPlace: false,
    itineraire: null,
    historique: [],
    inventaire: [],
    sacExtensions: 0,
    tropheesEnAttente: [],
    trouvailles: { graine: 0, ramassees: [] },
    butin: { ramasses: [], quand: {} },
    objetsVivants: { actifs: [], horizon: 0 },
    fiches: { trouvees: [] },
    ajustements: {},
    boutique: { style: "parchemin", achats: [], couleurs: [], topo: false, ombrage: false, grille: false, enseignes: [], toponymes: [], police: "regular" },
    optique: { achats: [], boussole: "guilde" },
    dragon: { compagnie: false },
    // La galette de route double les XP de la prochaine mission rendue (une fois).
    bonusXp: 0,
    // Le cirage de bottes élargit la cueillette : rayon doublé, 30 minutes par pot.
    cirageJusqua: 0,
    // PNJ déjà salués à l'approche (v0.2.27) : un pop par marchand et par
    // passage à portée de voix, réarmé dès qu'aucun PNJ n'est plus à portée.
    pnjSalue: {},
    // v0.2.39 : le mystère de la besace se tente UNE FOIS par colporteur
    // rencontré (clé "A:i|j" : même cellule, même marchand, pour toujours).
    mystereTente: {},
    // v0.2.40 : la dernière commission rendue marque ses lieux : la
    // génération qui suit ne s'y pose pas directement.
    dernierLieuFait: null,
    // v0.2.53 : indice du prochain fait de cartographie d'Agaléon (modulo
    // la taille de la banque : il ne se répète pas avant d'avoir tout dit).
    agaleonFait: 0
  };

  var derniereGeneration = 0;
  var generationEnCours = false;
  var relancePanne = null; // après une panne totale, la Guilde retente d'elle-même une fois
  var dernierePosGeneration = null;
  var messageGeneration = null;
  var messageItineraire = null;
  var trace = null; // { ref: id de commission ou "histoire", lat, lon, nom }
  // v0.2.61 : la commission (ou le chapitre, "histoire") dont le mini-jeu
  // occupe le volet. Une victoire ailleurs ne le referme plus.
  var miniJeuOuvertPour = null;

  // ------------------------------------------------------------------
  // Utilitaires
  // ------------------------------------------------------------------
  function $(id) { return document.getElementById(id); }

  function choisir(tableau) {
    return tableau[Math.floor(Math.random() * tableau.length)];
  }

  // Quand les serveurs du monde réel lâchent, la Guilde trouve toujours
  // une excuse : grève ou sieste, tirée au sort.
  function messagePanne(suite) {
    return choisir([
      "Les employés de la Guilde semblent être en grève",
      "Les employés de la Guilde dorment encore"
    ]) + " : " + suite;
  }

  function distanceVers(poi) {
    var p = Core.position();
    if (!p) return null;
    return Core.distanceMetres(p[1], p[0], poi.lat, poi.lon);
  }

  function versChaine(d) {
    if (d === null || d === undefined) return "distance inconnue";
    if (d < 1000) return Math.round(d) + " m";
    return (d / 1000).toFixed(1) + " km";
  }

  // Direction cardinale d'un lieu par rapport à l'arpenteur
  var CARDINAUX = ["N", "NE", "E", "SE", "S", "SO", "O", "NO"];

  function capVers(lat, lon, latCible, lonCible) {
    var cos = Math.cos(((lat + latCible) / 2) * Math.PI / 180);
    var dx = (lonCible - lon) * cos;
    var dy = latCible - lat;
    return ((Math.atan2(dx, dy) * 180 / Math.PI) % 360 + 360) % 360;
  }

  function cardinal(cap) {
    return CARDINAUX[Math.round((((cap % 360) + 360) % 360) / 45) % 8];
  }

  // « au NE » si la position est connue, chaîne vide sinon
  function directionVers(poi) {
    var p = Core.position();
    if (!p || !poi) return "";
    return " au " + cardinal(capVers(p[1], p[0], poi.lat, poi.lon));
  }

  function nomPoi(e, libelle) {
    var nom = (e.tags && (e.tags.name || e.tags.operator)) || null;
    return nom ? nom : libelle + " n°" + e.id;
  }

  function coordonnees(e) {
    if (e.lat !== undefined && e.lon !== undefined) return { lat: e.lat, lon: e.lon };
    if (e.center) return { lat: e.center.lat, lon: e.center.lon };
    return null;
  }

  // ------------------------------------------------------------------
  // Volets (overlays)
  // ------------------------------------------------------------------
  function fermerVolets() {
    $("voile").classList.add("cache");
    var volets = document.querySelectorAll(".volet");
    for (var i = 0; i < volets.length; i++) volets[i].classList.add("cache");
    miniJeuOuvertPour = null; // v0.2.61 : volet refermé, plus personne dedans
  }

  function afficherVolet(id) {
    fermerVolets();
    $("voile").classList.remove("cache");
    $(id).classList.remove("cache");
  }

  // v0.2.61 : un mini-jeu occupe-t-il le volet ?
  function miniJeuOccupe() {
    var v = $("volet-mini-jeu");
    return !!(v && !v.classList.contains("cache"));
  }

  // v0.2.61 : la victoire d'une autre quête ne referme plus le mini-jeu
  // en cours. On referme tout le reste (fiches, journal, boutique), puis
  // on rend le volet au mini-jeu d'une AUTRE quête ; le mini-jeu de la
  // quête qui se rend, lui, se referme comme avant.
  function fermerVoletsSaufMiniJeu(idQuete) {
    var pour = miniJeuOuvertPour;
    var garder = pour !== null && pour !== idQuete && miniJeuOccupe();
    fermerVolets();
    if (!garder) return;
    $("voile").classList.remove("cache");
    $("volet-mini-jeu").classList.remove("cache");
    miniJeuOuvertPour = pour;
  }

  // ------------------------------------------------------------------
  // Overpass : le monde partagé (serveur principal + miroir de secours)
  // ------------------------------------------------------------------
  var SERVEURS_OVERPASS = [
    "https://overpass-api.de/api/interpreter",
    "https://maps.mail.ru/osm/tools/overpass/api/interpreter",
    "https://overpass.kumi.systems/api/interpreter",
    "https://overpass.private.coffee/api/interpreter",
    "https://overpass.osm.jp/api/interpreter"
  ];
  var DELAI_TENTATIVE_OVERPASS_MS = 12000; // un serveur muet ne retient pas la cascade

  function requeteOverpass(serveur, q) {
    var ctrl = (typeof AbortController === "function") ? new AbortController() : null;
    var minuteur = ctrl ? setTimeout(function () { ctrl.abort(); }, DELAI_TENTATIVE_OVERPASS_MS) : null;
    var promesse = fetch(serveur + "?data=" + encodeURIComponent(q), ctrl ? { signal: ctrl.signal } : undefined)
      .then(function (r) {
        if (!r.ok) throw new Error("HTTP " + r.status);
        return r.json();
      });
    if (minuteur) {
      promesse = promesse.finally(function () { clearTimeout(minuteur); });
    }
    return promesse;
  }

  function overpass(lat, lon, categories, rayon) {
    var q = "[out:json][timeout:20];(";
    for (var i = 0; i < categories.length; i++) {
      var cat = H.CATEGORIES[categories[i]];
      q += "nwr(around:" + rayon + "," + lat.toFixed(5) + "," + lon.toFixed(5) + ")" + cat.filtre + ";";
    }
    q += ");out center 200;";
    var requete = function (serveur) {
      return requeteOverpass(serveur, q);
    };
    var suite = Promise.reject(new Error("Aucun serveur essayé"));
    for (var s = 0; s < SERVEURS_OVERPASS.length; s++) {
      (function (serveur) {
        suite = suite.catch(function () { return requete(serveur); });
      })(SERVEURS_OVERPASS[s]);
    }
    return suite.then(function (data) {
      var res = {};
      for (var a = 0; a < categories.length; a++) res[categories[a]] = [];
      for (var b = 0; b < (data.elements || []).length; b++) {
        var e = data.elements[b];
        var co = coordonnees(e);
        if (!co) continue;
        for (var c = 0; c < categories.length; c++) {
          var cle = categories[c];
          if (res[cle].length < 60 && e.tags && poiCorrespond(e, cle)) {
            res[cle].push({ id: e.type + e.id, lat: co.lat, lon: co.lon, nom: nomPoi(e, H.CATEGORIES[cle].libelle) });
            break;
          }
        }
      }
      return res;
    });
  }

  // v0.2.35 : les voies piétonnes autour de l'arpenteur, pour poser une
  // commission fictive le long d'un sentier quand les POI réels manquent.
  // Le mot-clé « geom » rend la géométrie complète des ways : la position
  // s'interpole le long d'un segment au hasard, pas seulement aux croisements.
  function overpassVoies(lat, lon, rayon) {
    var q = "[out:json][timeout:20];way(around:" + rayon + "," + lat.toFixed(5) + "," + lon.toFixed(5) +
      ')["highway"~"^(footway|path|pedestrian|steps)$"];out geom 40;';
    var suite = Promise.reject(new Error("Aucun serveur essayé"));
    for (var s = 0; s < SERVEURS_OVERPASS.length; s++) {
      (function (serveur) {
        suite = suite.catch(function () { return requeteOverpass(serveur, q); });
      })(SERVEURS_OVERPASS[s]);
    }
    return suite;
  }

  function poiCorrespond(e, cle) {
    var t = e.tags;
    switch (cle) {
      case "banc": return t.amenity === "bench";
      case "fontaine": return t.amenity === "fountain";
      case "arbre": return t.natural === "tree";
      case "pointDeVue": return t.tourism === "viewpoint";
      case "oeuvre": return t.tourism === "artwork";
      case "mairie": return t.amenity === "townhall";
      // v0.2.35 : catégories élargies pour densifier les alentours
      case "panneau": return t.tourism === "information";
      case "arret": return t.highway === "bus_stop";
      case "memorial": return t.historic === "memorial" || t.historic === "monument";
      default: return false;
    }
  }

  function plusProche(pool, lat, lon) {
    var meilleur = null, dMin = Infinity;
    for (var i = 0; i < pool.length; i++) {
      var d = Core.distanceMetres(lat, lon, pool[i].lat, pool[i].lon);
      if (d < dMin) { dMin = d; meilleur = pool[i]; }
    }
    return meilleur;
  }

  // v0.2.60 : le bouton « Changer de lieu » doit changer le lieu. Un
  // candidat trop proche du rendez-vous courant (même POI, ou à moins
  // de 60 m : la même place peut changer d'identifiant d'une réponse
  // Overpass à l'autre) ne se reprend pas : la régénération choisit
  // parmi les AUTRES lieux, et la Guilde garde son rendez-vous quand
  // rien d'autre ne s'offre.
  function horsLieu(pool, lieu) {
    var v = [];
    for (var i = 0; i < pool.length; i++) {
      if (lieu && pool[i].id === lieu.id) continue;
      if (lieu && Core.distanceMetres(pool[i].lat, pool[i].lon, lieu.lat, lieu.lon) < ECART_PIQUET_M) continue;
      v.push(pool[i]);
    }
    return v;
  }

  // v0.2.86 : le lieu d'un AVANT-POSTE d'alliance, un vrai lieu sur le
  // terrain. Le POI réel le plus proche à 1 km (lieux publics : mairie,
  // panneau, arrêt, mémorial, point de vue, banc, fontaine), sinon un
  // point d'une voie piétonne à 400 m, sinon le rejet : l'appelant
  // (le volet Alliance) replie sur la position brute. Rend
  // { lat, lon, nom } (le nom peut être null).
  function suggererAvantPoste(lat, lon) {
    return overpass(lat, lon, ["mairie", "panneau", "arret", "memorial", "pointDeVue", "banc", "fontaine"], 1000)
      .then(function (res) {
        var pool = [];
        for (var k in res) {
          for (var i = 0; i < res[k].length; i++) pool.push(res[k][i]);
        }
        var meilleur = plusProche(pool, lat, lon);
        if (meilleur) {
          return { lat: meilleur.lat, lon: meilleur.lon, nom: meilleur.nom || null };
        }
        return overpassVoies(lat, lon, 400).then(function (data) {
          var point = null;
          var dMin = Infinity;
          var elems = (data && data.elements) || [];
          for (var w = 0; w < elems.length; w++) {
            var geom = elems[w].geometry;
            if (!geom) continue;
            for (var g = 0; g < geom.length; g++) {
              var d = Core.distanceMetres(lat, lon, geom[g].lat, geom[g].lon);
              if (d < dMin) {
                dMin = d;
                point = { lat: geom[g].lat, lon: geom[g].lon, nom: null };
              }
            }
          }
          if (!point) throw new Error("aucune voie");
          return point;
        });
      });
  }

  // ------------------------------------------------------------------
  // Nominatim : suis-je en ville ? (pour la fresque urbaine : les graffitis
  // ne sont pas dans OSM, en ville on en trouve à chaque coin de rue)
  // ------------------------------------------------------------------
  var villeCache = null; // { lat, lon, ville, quand }

  function estEnVille(lat, lon) {
    if (villeCache && Date.now() - villeCache.quand < 600000 &&
        Core.distanceMetres(lat, lon, villeCache.lat, villeCache.lon) < 1500) {
      return Promise.resolve(villeCache.ville);
    }
    var url = "https://nominatim.openstreetmap.org/reverse?lat=" + lat.toFixed(5) + "&lon=" + lon.toFixed(5) +
      "&format=jsonv2&accept-language=fr";
    return fetch(url).then(function (r) {
      if (!r.ok) throw new Error("HTTP " + r.status);
      return r.json();
    }).then(function (d) {
      var a = (d && d.address) || {};
      var ville = !!(a.city || a.town || a.municipality || a.borough || a.city_district);
      villeCache = { lat: lat, lon: lon, ville: ville, quand: Date.now() };
      return ville;
    }).catch(function () {
      villeCache = { lat: lat, lon: lon, ville: false, quand: Date.now() };
      return false;
    });
  }

  // ------------------------------------------------------------------
  // Itinéraires : chemin réel (OSRM piéton + secours), tirets de pirate
  // ------------------------------------------------------------------
  var SERVEURS_ITINERAIRE = [
    "https://routing.openstreetmap.de/routed-foot/route/v1/foot/",
    "https://router.project-osrm.org/route/v1/driving/"
  ];

  function itineraireOSRM(de, vers) {
    var coords = de[0].toFixed(6) + "," + de[1].toFixed(6) + ";" + vers.lon.toFixed(6) + "," + vers.lat.toFixed(6);
    var requete = function (base) {
      return fetch(base + coords + "?overview=full&geometries=geojson").then(function (r) {
        if (!r.ok) throw new Error("HTTP " + r.status);
        return r.json();
      });
    };
    var suite = Promise.reject(new Error("Aucun serveur essayé"));
    for (var s = 0; s < SERVEURS_ITINERAIRE.length; s++) {
      (function (base) {
        suite = suite.catch(function () { return requete(base); });
      })(SERVEURS_ITINERAIRE[s]);
    }
    return suite.then(function (data) {
      if (!data.routes || !data.routes.length || !data.routes[0].geometry) {
        throw new Error("Chemin introuvable");
      }
      return { coordinates: data.routes[0].geometry.coordinates, distance: data.routes[0].distance };
    });
  }

  function dessinerItineraire(coordinates) {
    var carte = Core.carte();
    if (!carte || !carte.getSource("itineraire")) return false;
    carte.getSource("itineraire").setData({
      type: "Feature",
      properties: {},
      geometry: { type: "LineString", coordinates: coordinates }
    });
    return true;
  }

  function effacerItineraire() {
    trace = null;
    var carte = Core.carte();
    if (carte && carte.getSource("itineraire")) {
      carte.getSource("itineraire").setData({ type: "FeatureCollection", features: [] });
    }
  }

  function tracerItineraire(ref, cible) {
    if (!cible) return Promise.resolve();
    if (trace && trace.ref === ref && trace.lat === cible.lat && trace.lon === cible.lon) {
      effacerItineraire();
      messageItineraire = "Itinéraire effacé de la carte.";
      Core.statut(messageItineraire);
      return Promise.resolve();
    }
    var p = Core.position();
    if (!p) {
      messageItineraire = "Position inconnue : la Guilde ne peut tracer d'itinéraire. Active la localisation.";
      Core.statut(messageItineraire);
      return Promise.resolve();
    }
    trace = { ref: ref, lat: cible.lat, lon: cible.lon, nom: cible.nom || "la destination" };
    messageItineraire = "La Guilde trace l'itinéraire vers " + trace.nom + "...";
    Core.statut(messageItineraire);
    return itineraireOSRM(p, cible)
      .then(function (route) {
        if (!trace || trace.ref !== ref) return; // une autre destination a été demandée entre-temps
        dessinerItineraire(route.coordinates);
        messageItineraire = "Itinéraire tracé vers " + trace.nom + " : " + versChaine(route.distance) + ".";
        Core.statut(messageItineraire);
      })
      .catch(function () {
        if (!trace || trace.ref !== ref) return;
        // dernier recours : la ligne à vol d'oiseau, comme sur les cartes de pirates
        dessinerItineraire([[p[0], p[1]], [cible.lon, cible.lat]]);
        var d = Core.distanceMetres(p[1], p[0], cible.lat, cible.lon);
        messageItineraire = "Chemin introuvable : cap à vol d'oiseau, " + versChaine(d) + " vers " + trace.nom + ".";
        Core.statut(messageItineraire);
      });
  }

  // ------------------------------------------------------------------
  // Génération des commissions secondaires
  // ------------------------------------------------------------------
  function palierCourant() {
    return Core.palier(); // 0..3
  }

  function parametresType(type, palier) {
    switch (type) {
      case "reperage":
        return { cat: H.REPERAGES[palier].cat };
      case "grimoire":
        return { taille: [4, 6, 6, 9][palier] };
      case "carteDechiree":
        return { taille: 3 };
      case "messageChiffre":
        var banque = [];
        for (var i = 0; i < H.ENIGMES.length; i++) {
          if (H.ENIGMES[i].palier > palier + 1) continue;
          // v0.2.42 : l'énigme d'un cartographe ne se pose que si sa fiche
          // est débloquée (le joueur a lu son histoire)
          if (H.ENIGMES[i].fiche && etat.fiches.trouvees.indexOf(H.ENIGMES[i].fiche) === -1) continue;
          banque.push(H.ENIGMES[i]);
        }
        return { enigme: choisir(banque) };
      case "savoir":
        // v0.2.53 : Agaléon pioche dans la même banque que le Message
        // chiffré (même garde-fou : l'énigme d'un cartographe attend sa
        // fiche débloquée).
        var banqueSavoir = [];
        for (var is = 0; is < H.ENIGMES.length; is++) {
          if (H.ENIGMES[is].palier > palier + 1) continue;
          if (H.ENIGMES[is].fiche && etat.fiches.trouvees.indexOf(H.ENIGMES[is].fiche) === -1) continue;
          banqueSavoir.push(H.ENIGMES[is]);
        }
        return { enigme: choisir(banqueSavoir) };
      case "croquis":
        return { seuil: [50, 50, 70, 85][palier] };
      case "croquisBotanique":
        // v0.2.52 : une plante se décalque plus nettement qu'un paysage,
        // ses contours sont francs ; la main reste juge.
        return { seuil: [45, 45, 60, 75][palier] };
      case "graffiti":
        return { seuil: [40, 40, 55, 70][palier] };
      case "itineraire":
        return { etapes: [2, 3, 3, 4][palier] };
      default:
        return {};
    }
  }

  var TITRES_TYPES = {
    reperage: { lettre: "R", pnj: "ysolt" },
    grimoire: { lettre: "G", pnj: "anselme" },
    messageChiffre: { lettre: "M", pnj: "anselme" },
    croquis: { lettre: "C", pnj: "ysolt" },
    carteDechiree: { lettre: "D", pnj: "anselme" },
    itineraire: { lettre: "I", pnj: "ysolt" },
    graffiti: { lettre: "A", pnj: "ysolt" },
    // v0.2.35 : commission fictive des sentiers, sans POI du monde partagé
    balisage: { lettre: "K", pnj: "ysolt" },
    // v0.2.46 : commission du Cabinet du naturaliste, sans marqueur (la
    // plante ne figure pas dans OSM) ; la pastille N ne se confond pas
    // avec le H des rendez-vous de l'histoire
    herbier: { lettre: "N", pnj: "hortense" },
    // v0.2.52 : le croquis botanique d'Hortense la Botaniste en chef,
    // sans marqueur lui aussi : la planche se dessine où pousse la plante
    croquisBotanique: { lettre: "B", pnj: "hortense" },
    // v0.2.53 : l'énigme de savoir d'Agaléon le jeune, sans marqueur
    // (elle se déchiffre au Journal) ; la pastille É ne se confond pas
    // avec l'E de l'émeraude des trouvailles
    savoir: { lettre: "É", pnj: "agaleon" }
  };

  // Trophées glissés dans le sac à la fin d'une commission (la Guilde les rachète).
  var OBJETS_COMMISSION = {
    reperage: { nom: "Caillou repère", emoji: "🪨", valeur: 5 },
    grimoire: { nom: "Plume de cygne", emoji: "🪶", valeur: 8 },
    messageChiffre: { nom: "Loupe d'archiviste", emoji: "🔍", valeur: 10 },
    croquis: { nom: "Craie de terrain", emoji: "🖍", valeur: 12 },
    carteDechiree: { nom: "Fragment de carte", emoji: "🗺️", valeur: 20 },
    itineraire: { nom: "Boussole ébréchée", emoji: "🧭", valeur: 18 },
    graffiti: { nom: "Pochoir d'artiste", emoji: "🎨", valeur: 15 },
    balisage: { nom: "Piquet de frêne", emoji: "🪧", valeur: 8 },
    herbier: { nom: "Presse-fleurs de route", emoji: "🌸", valeur: 12 },
    croquisBotanique: { nom: "Feuille de vélin", emoji: "📜", valeur: 14 },
    savoir: { nom: "Encre d'étude", emoji: "📚", valeur: 10 }
  };

  // ------------------------------------------------------------------
  // Trouvailles de l'Atlas : gemmes et reliques uniques semées sur le
  // terrain. Chaque pièce n'existe qu'en un exemplaire par arpenteur ;
  // elles n'apparaissent sur la carte que sur les terres déjà
  // cartographiées (le brouillard-papier les cache), et se ramassent à
  // l'approche. La Guilde les paie cher.
  // ------------------------------------------------------------------
  var TROUVAILLES = [
    { id: "saphir",    nom: "Saphir de Marcheval",     emoji: "💎", lettre: "S", couleur: "#2B4C8C", valeur: 60 },
    { id: "braise",    nom: "Braise de Théodore",      emoji: "🔴", lettre: "B", couleur: "#9A2436", valeur: 70 },
    { id: "emeraude",  nom: "Émeraude d'Ysolt",        emoji: "🟢", lettre: "E", couleur: "#1E7A3C", valeur: 80 },
    { id: "ambre",     nom: "Larme d'ambre d'Anselme", emoji: "🟠", lettre: "L", couleur: "#B5721A", valeur: 55 },
    { id: "opale",     nom: "Opale d'Aurel",           emoji: "⚪", lettre: "O", couleur: "#9C93B8", valeur: 90 },
    { id: "topaze",    nom: "Topaze de Capucine",      emoji: "🟡", lettre: "T", couleur: "#8A6A1E", valeur: 65 },
    { id: "scarabee",  nom: "Scarabée d'argent",       emoji: "🪲", lettre: "X", couleur: "#5E5E68", valeur: 100 },
    { id: "solitaire", nom: "Solitaire de la Guilde",  emoji: "💠", lettre: "J", couleur: "#3E6E8C", valeur: 120 }
  ];
  var TROUVAILLE_DLAT = 0.004; // ~444 m nord-sud
  var TROUVAILLE_DLON = 0.006; // ~460 m est-ouest aux latitudes de France
  var TROUVAILLE_RAYON_M = 30;
  var DENSITE_TROUVAILLES = 6; // une cellule sur six, en moyenne

  // ------------------------------------------------------------------
  // Fiches de cartographes : la mémoire du métier. Treize grands noms
  // de la cartographie, une fiche chacun, semée sur les terres déjà
  // cartographiées comme les trouvailles (pastille d'encre à initiale
  // claire). À l'approche, la Guilde consigne l'histoire du
  // cartographe et accorde son XP : le savoir ne se vend pas. Les
  // trois naturalistes (v0.2.57, champ livre: 2) attendent le second
  // livre : scellées au premier, la collection les révèle au
  // tournant.
  // ------------------------------------------------------------------
  var FICHES_CARTOGRAPHES = [
    {
      id: "eratosthene", nom: "Ératosthène", lettre: "É", couleur: "#2E2618",
      epoque: "≈ 276-194 av. J.-C.", lieu: "Alexandrie",
      titre: "Celui qui mesura la Terre",
      texte: "Directeur de la Grande Bibliothèque d'Alexandrie, il inventa le mot « géographie » et mesura la circonférence de la Terre avec un gnomon et un puits : au solstice, le soleil éclaire à midi le fond du puits de Syène quand le bâton d'Alexandrie porte encore une ombre. De cet écart et du temps qu'un chameau met à joindre les deux villes, il tira une circonférence à quelques pourcents de la vérité."
    },
    {
      id: "ptolemee", nom: "Ptolémée", lettre: "P", couleur: "#2E2618",
      epoque: "≈ 100-168 apr. J.-C.", lieu: "Alexandrie",
      titre: "Le monde en latitudes et longitudes",
      texte: "Sa Géographie compile les coordonnées de milliers de lieux et impose la grille des parallèles et des méridiens : chaque point du monde gagne une adresse chiffrée. Recopié, traduit et réimprimé pendant quatorze siècles, son canevas nourrit toutes les cartes du Moyen Âge, quitte à y glisser quelques continents de trop."
    },
    {
      id: "idrisi", nom: "Al-Idrīsī", lettre: "A", couleur: "#2E2618",
      epoque: "1100-1166", lieu: "Palerme",
      titre: "Le Livre de Roger",
      texte: "Cartographe arabe au service du roi normand Roger II de Sicile, il fit interroger des voyageurs pendant quinze ans avant de graver la Tabula Rogeriana, la carte du monde alors la plus exacte qui soit. Il la dessina le sud en haut : à Palerme, disait-il, on marche la tête vers le ciel."
    },
    {
      id: "waldseemuller", nom: "Martin Waldseemüller", lettre: "W", couleur: "#2E2618",
      epoque: "≈ 1470-1522", lieu: "Saint-Dié-des-Vosges",
      titre: "Celui qui baptisa l'Amérique",
      texte: "Dans son atelier des Vosges, il grava en 1507 la première carte où le monde nouveau porte un nom : America, en l'honneur d'Amerigo Vespucci, qui avait compris qu'il s'agissait d'un continent et non des Indes. Il effaça le nom de ses cartes suivantes, mais l'Amérique était baptisée pour toujours."
    },
    {
      id: "mercator", nom: "Gerardus Mercator", lettre: "M", couleur: "#2E2618",
      epoque: "1512-1594", lieu: "Duisbourg",
      titre: "La carte droite des navigateurs",
      texte: "Sa projection de 1569 met les caps sur des lignes droites : le navigateur trace une règle sur la carte et sa boussole tient la route. Pour cela, le monde s'étire vers les pôles ; le Groenland enfle démesurément, mais les océans se traversent sans dévier. Quatre siècles plus tard, les cartes du monde la portent encore."
    },
    {
      id: "ortelius", nom: "Abraham Ortelius", lettre: "O", couleur: "#2E2618",
      epoque: "1527-1598", lieu: "Anvers",
      titre: "Le premier atlas",
      texte: "En 1570, son Theatrum Orbis Terrarum assemble en un seul livre des cartes dues à d'autres mains : le premier atlas moderne, réédité toute une vie durant. Observant que les côtes des continents s'emboîtent comme des pièces d'un puzzle, il imagina des terres jadis arrachées et dispersées par des déluges : la dérive des continents pressentie trois siècles avant l'heure."
    },
    {
      id: "delisle", nom: "Guillaume Delisle", lettre: "D", couleur: "#2E2618",
      epoque: "1675-1726", lieu: "Paris",
      titre: "La carte qui rapetissa le royaume",
      texte: "Premier cartographe à trier les témoignages, il raya des cartes les rivages et les îles de légende hérités de Ptolémée et des portulans. Sa carte de France de 1718 redressa les côtes, et le royaume s'y trouva plus petit qu'on ne le croyait ; on prête à Louis XIV ce mot : « Vos cartes m'ont coûté plus de terres que toutes mes guerres. »"
    },
    {
      id: "cassini", nom: "César-François Cassini", lettre: "C", couleur: "#2E2618",
      epoque: "1714-1784", lieu: "Paris",
      titre: "Le royaume triangulé",
      texte: "Petit-fils de l'astronome qui mesura la Terre, il entreprit la première grande carte topographique de toute la France, assise sur un réseau de triangles mesuré de clocher en clocher. La carte des Cassini, à une ligne pour cent toises, fut achevée par son fils après sa mort et servit encore les états-majors un siècle durant."
    },
    {
      id: "inotadataka", nom: "Inō Tadataka", lettre: "I", couleur: "#2E2618",
      epoque: "1745-1818", lieu: "Edo (Japon)",
      titre: "Le marchand qui mesura le Japon",
      texte: "Marchand de saké enrichi, il se mit à la cartographie à cinquante ans, disciple des géomètres de l'Occident. Il arpenta le Japon à pied pendant dix-sept ans, de l'Hokkaidō au Kyūshū, et sa grande carte du pays, achevée après sa mort, resta la référence pendant un siècle."
    },
    {
      id: "tharp", nom: "Marie Tharp", lettre: "T", couleur: "#2E2618",
      epoque: "1920-2006", lieu: "New York",
      titre: "La cartographe du fond des océans",
      texte: "Tandis que les navires de Bruce Heezen enregistraient les profondeurs de l'Atlantique, elle traça le plancher océanique ligne à ligne et y vit ce que personne ne voulait voir : une vallée médiane qui court sur des milliers de kilomètres, cicatrice des plaques qui s'écartent. Sa carte du plancher des océans de 1977 décore encore les murs des laboratoires."
    },
    {
      id: "humboldt", nom: "Alexander von Humboldt", lettre: "H", couleur: "#2E2618",
      epoque: "1769-1859", lieu: "Berlin · Andes", livre: 2,
      titre: "Le tableau de la nature",
      texte: "Naturaliste et géographe, il gravit le Chimborazo jusqu'où l'air se raréfie et en rapporta le Tableau de la nature : sur une seule planche, la montagne entière, ses roches et ses plantes rangées par étages d'altitude, de la forêt torride des piémonts aux lichens du sommet. Il traça les isothermes pour relier les climats des continents et fonda la géographie des plantes : la carte et le monde vivant dressés d'un même trait."
    },
    {
      id: "merian", nom: "Maria Sibylla Merian", lettre: "M", couleur: "#2E2618",
      epoque: "1647-1717", lieu: "Amsterdam · Surinam", livre: 2,
      titre: "La métamorphose peinte",
      texte: "Graveuse sur le cuivre et peintre des insectes, elle partit en 1699, à cinquante-deux ans, étudier les chenilles du Surinam : élevées une à une sur leur plante hôte, suivies de la chrysalide au papillon. Ses planches fixent la métamorphose entière, l'insecte et son hôte peints ensemble, la vie d'un continent saisie de bout en bout. Les naturalistes y apprirent qu'un pays se cartographie aussi feuille à feuille."
    },
    {
      id: "wallace", nom: "Alfred Russel Wallace", lettre: "W", couleur: "#2E2618",
      epoque: "1823-1913", lieu: "Londres · Indes orientales", livre: 2,
      titre: "La ligne entre deux mondes",
      texte: "Huit ans d'arpentage dans les Indes orientales, de Singapour aux Moluques, des milliers de spécimens notés lieu par lieu : en dressant la géographie de la vie, il vit qu'un détroit sépare deux mondes vivants et traça la ligne qui porte son nom. C'est en observant où chaque espèce refuse de passer qu'il toucha, seul, à l'autre bout du monde, l'idée de la sélection naturelle."
    },
    {
      id: "theophraste", nom: "Théophraste", lettre: "T", couleur: "#2E2618",
      epoque: "≈ 371-288 av. J.-C.", lieu: "Athènes · Lesbos", livre: 2,
      titre: "Le premier herbier",
      texte: "Disciple et successeur d'Aristote à Athènes, il écrivit les Recherches sur les plantes : près de cinq cents espèces décrites par leurs formes, leurs lieux et leurs usages, de l'olivier de Lesbos aux herbes des rivages. La botanique naît là, utilitaire et médicinale d'abord, curieuse ensuite : la première table des matières du monde vert, il y a plus de deux mille ans."
    },
    {
      id: "dioscoride", nom: "Dioscoride", lettre: "D", couleur: "#2E2618",
      epoque: "≈ 40-90 apr. J.-C.", lieu: "Anazarbe · Rome", livre: 2,
      titre: "La Matière médicale",
      texte: "Médecin grec des armées romaines, il consigna cinq cents plantes, leurs vertus, leurs dangers et leurs sosies. Sa Matière médicale fut recopiée pendant quinze siècles, en grec, en arabe, en latin, et resta la pharmacie de poche du monde : chaque herboriste, jusqu'à Linné, marchait sur ses pas."
    },
    {
      id: "pline", nom: "Pline l'Ancien", lettre: "P", couleur: "#2E2618",
      epoque: "23-79 apr. J.-C.", lieu: "Rome · Vésuve", livre: 2,
      titre: "Le monde décrit en entier",
      texte: "Trente-sept livres pour embrasser le monde : le ciel, la terre, les mers, les plantes, les animaux et les remèdes, cueillis chez des centaines d'auteurs. Curieux de tout, il voulut observer de trop près l'éruption du Vésuve et mourut sur la plage de Stabies. Sa leçon reste : un pays ne se décrit pas pièce par pièce, il se décrit en entier."
    },
    {
      id: "linne", nom: "Carl von Linné", lettre: "L", couleur: "#2E2618",
      epoque: "1707-1778", lieu: "Uppsala · Suède", livre: 2,
      titre: "Le nom des plantes",
      texte: "Il donna à chaque être vivant deux noms latins, le genre et l'espèce : chaque plante du chemin gagna une adresse, comme un lieu sur la carte. Sa nomenclature rangea le chaos du monde, et ses « apôtres » partirent arpenter la terre pour la remplir, espèce par espèce."
    },
    {
      id: "jussieu", nom: "Antoine Laurent de Jussieu", lettre: "J", couleur: "#2E2618",
      epoque: "1748-1836", lieu: "Paris · Jardin du Roi", livre: 2,
      titre: "Les familles naturelles",
      texte: "Au Jardin du Roi de Paris, il rangea les plantes en familles naturelles, cent groupes dont la plupart tiennent encore : la botanique cessa d'être un tiroir à étiquettes et devint un arbre. Linné avait nommé ; Jussieu ordonnait, et la parenté du vivant se lut enfin sur une page."
    },
    {
      id: "bonpland", nom: "Aimé Bonpland", lettre: "B", couleur: "#2E2618",
      epoque: "1773-1858", lieu: "Andes · Paraguay", livre: 2,
      titre: "Le botaniste des Andes",
      texte: "Compagnon de Humboldt pendant cinq ans d'Amérique, il herborisa des Llanos au Chimborazo et rapporta six mille espèces, dont la moitié inconnues : la moitié botanique de l'expédition la plus célèbre du siècle. Il finit ses jours au Paraguay, jardinier obstiné des plantes qu'il avait été le premier à nommer."
    },
    {
      id: "candolle", nom: "Augustin Pyrame de Candolle", lettre: "D", couleur: "#2E2618",
      epoque: "1778-1841", lieu: "Genève · Paris", livre: 2,
      titre: "Les régions botaniques",
      texte: "Avec Lamarck, il traça en 1815 la petite carte des régions botaniques de France : des lignes tirées non des routes mais des plantes, où l'olivier s'arrête, où la vigne hésite, où le maïs refuse de mûrir. Il inventa le mot « taxonomie » et montra que la géographie sait lire le vivant : chaque climat a sa carte, chaque plante sa frontière."
    },
    {
      id: "flahault", nom: "Charles Flahault", lettre: "F", couleur: "#2E2618",
      epoque: "1852-1935", lieu: "Montpellier", livre: 2,
      titre: "La carte du vivant au 1/200 000",
      texte: "Botaniste de Montpellier, il lança en 1897 l'Essai de carte botanique et forestière de la France au 1/200 000 : la feuille de Perpignan fut éditée, onze autres restèrent inédites, mais la méthode était posée : cartographier la végétation comme un territoire, avec ses couleurs, ses limites et ses noms."
    },
    {
      id: "gaussen", nom: "Henri Gaussen", lettre: "G", couleur: "#2E2618",
      epoque: "1891-1981", lieu: "Toulouse", livre: 2,
      titre: "L'Atlas de la végétation",
      texte: "Il reprit les esquisses de Flahault et peignit la France végétale feuille à feuille : ses cartes en couleurs parurent dans l'Atlas de France, puis le CNRS fonda en 1947 le Service de la carte de la végétation. Un siècle après Humboldt, la promesse était tenue : la carte et le vivant dressés d'un même trait."
    }
  ];
  var FICHE_XP = 15;
  var DENSITE_FICHES = 10; // une cellule sur dix, en moyenne

  // v0.2.57 : le livre lu dans la sauvegarde (le tournant v0.2.56 y
  // bascule), et la part de la collection visible au livre courant :
  // au premier livre, les fiches naturalistes restent scellées.
  function livreOuvert(n) {
    return !!(Core && Core.data && typeof Core.data.livre === "number" && Core.data.livre >= n);
  }

  function fichesRendues() {
    var garde = [];
    for (var fi = 0; fi < FICHES_CARTOGRAPHES.length; fi++) {
      if (!FICHES_CARTOGRAPHES[fi].livre || livreOuvert(FICHES_CARTOGRAPHES[fi].livre)) garde.push(FICHES_CARTOGRAPHES[fi]);
    }
    return garde;
  }

  function hashTrouvaille(iLat, iLon, graine) {
    var s = iLat + "|" + iLon + "|" + graine;
    var h = 2166136261;
    for (var i = 0; i < s.length; i++) {
      h = h ^ s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  // ------------------------------------------------------------------
  // Accostage piéton (v0.2.7) : un objet semé au hasard doit tomber sur
  // une voie accessible à pied, pas dans un jardin entre deux maisons.
  // On lit les chemins déjà dessinés par les tuiles vectorielles de la
  // carte (aucune nouvelle requête réseau), on tire le point sur le
  // segment piéton le plus proche, et on mémorise l'ajustement dans la
  // sauvegarde : une fois accosté, un objet ne bouge plus jamais. Une
  // cellule sans aucune voie à portée de pied ne reçoit rien.
  // ------------------------------------------------------------------
  var ACCOSTAGE_ZOOM = 14;        // en dessous, les tuiles ne dessinent plus les chemins de quartier
  var ACCOSTAGE_CATEGORIQUE = 15; // zoom à partir duquel une recherche vide exclut la cellule
  var ACCOSTAGE_RAYON_M = 250;   // au-delà, la voie la plus proche est trop loin pour être joignable à pied
  var CLASSES_PIETONNES = { path: 1, pedestrian: 1, track: 1, minor: 1, service: 1, tertiary: 1, secondary: 1 };
  var ajustementsNouveaux = false;

  function memoireAccostage() {
    if (!etat.ajustements) etat.ajustements = {};
    return etat.ajustements;
  }

  // Les segments piétons des tuiles chargées, prêts pour un accostage.
  function contexteAccostage() {
    var carte = Core.carte();
    if (!carte || typeof carte.querySourceFeatures !== "function" || !carte.getBounds) return null;
    var zoom = carte.getZoom ? carte.getZoom() : 0;
    if (zoom < ACCOSTAGE_ZOOM) return null;
    var brutes = carte.querySourceFeatures("openmaptiles", { sourceLayer: "transportation" });
    var segments = [];
    for (var f = 0; f < brutes.length; f++) {
      var p = brutes[f].properties || {};
      if (!CLASSES_PIETONNES[p.class]) continue;
      var geo = brutes[f].geometry;
      if (!geo) continue;
      var lignes = geo.type === "MultiLineString" ? geo.coordinates : [geo.coordinates];
      for (var l = 0; l < lignes.length; l++) {
        var pts = lignes[l];
        if (!pts || pts.length < 2) continue;
        for (var s = 1; s < pts.length; s++) segments.push([pts[s - 1], pts[s]]);
      }
    }
    var b = carte.getBounds();
    return {
      zoom: zoom,
      segments: segments,
      ouest: b.getWest(), est: b.getEast(), sud: b.getSouth(), nord: b.getNorth()
    };
  }

  // [lon, lat] si l'objet est accosté sur une voie, false si la cellule n'a
  // aucune voie à portée de pied, null tant qu'on ne sait pas encore.
  function positionAccostee(lat, lon, cle, ctx) {
    var memo = memoireAccostage();
    if (cle in memo) return memo[cle];
    if (!ctx) ctx = contexteAccostage();
    if (!ctx) return null;
    // le point n'est pas dans le cadre chargé : on ne décide rien sur des tuiles absentes
    if (lon < ctx.ouest || lon > ctx.est || lat < ctx.sud || lat > ctx.nord) return null;
    // des tuiles non chargées se présentent comme une carte vide : ne pas conclure
    if (!ctx.segments.length) return null;
    var cos = Math.cos(lat * Math.PI / 180);
    var px = lon * cos, py = lat;
    var dMin = Infinity, accoste = null;
    for (var s = 0; s < ctx.segments.length; s++) {
      var a = ctx.segments[s][0], b = ctx.segments[s][1];
      var ax = a[0] * cos, ay = a[1], bx = b[0] * cos, by = b[1];
      var dx = bx - ax, dy = by - ay;
      var norm2 = dx * dx + dy * dy;
      var t = norm2 > 0 ? ((px - ax) * dx + (py - ay) * dy) / norm2 : 0;
      if (t < 0) t = 0; else if (t > 1) t = 1;
      var qx = ax + t * dx, qy = ay + t * dy;
      var d2 = (px - qx) * (px - qx) + (py - qy) * (py - qy);
      if (d2 < dMin) { dMin = d2; accoste = [qx / cos, qy]; }
    }
    if (accoste && Math.sqrt(dMin) * 111320 <= ACCOSTAGE_RAYON_M) {
      memo[cle] = [Math.round(accoste[0] * 1e6) / 1e6, Math.round(accoste[1] * 1e6) / 1e6];
      ajustementsNouveaux = true;
      return memo[cle];
    }
    if (ctx.zoom >= ACCOSTAGE_CATEGORIQUE) {
      memo[cle] = false; // ni chemin ni sentier à portée : la Guilde ne sème pas ici
      ajustementsNouveaux = true;
      return false;
    }
    return null;
  }

  // v0.2.36 : l'accostage des objets vivants, sans mémoire. Contrairement
  // aux cellules de la grille, un vivant ne mémorise aucune exclusion :
  // un tirage qui échoue n'entache pas les suivants, chaque objet renaît
  // neuf. Même projection et mêmes garde-fous que positionAccostee.
  function accosterSansMemo(lat, lon, ctx) {
    if (!ctx) return null;
    // le point n'est pas dans le cadre chargé : on ne décide rien sur des tuiles absentes
    if (lon < ctx.ouest || lon > ctx.est || lat < ctx.sud || lat > ctx.nord) return null;
    // des tuiles non chargées se présentent comme une carte vide : ne pas conclure
    if (!ctx.segments.length) return null;
    var cos = Math.cos(lat * Math.PI / 180);
    var px = lon * cos, py = lat;
    var dMin = Infinity, accoste = null;
    for (var s = 0; s < ctx.segments.length; s++) {
      var a = ctx.segments[s][0], b = ctx.segments[s][1];
      var ax = a[0] * cos, ay = a[1], bx = b[0] * cos, by = b[1];
      var dx = bx - ax, dy = by - ay;
      var norm2 = dx * dx + dy * dy;
      var t = norm2 > 0 ? ((px - ax) * dx + (py - ay) * dy) / norm2 : 0;
      if (t < 0) t = 0; else if (t > 1) t = 1;
      var qx = ax + t * dx, qy = ay + t * dy;
      var d2 = (px - qx) * (px - qx) + (py - qy) * (py - qy);
      if (d2 < dMin) { dMin = d2; accoste = [qx / cos, qy]; }
    }
    if (accoste && Math.sqrt(dMin) * 111320 <= ACCOSTAGE_RAYON_M) {
      return [Math.round(accoste[0] * 1e6) / 1e6, Math.round(accoste[1] * 1e6) / 1e6];
    }
    return false;
  }

  // ------------------------------------------------------------------
  // Échoppe de Capucine (v0.2.8) : la boutique n'est plus un bouton,
  // c'est un lieu à trouver en marchant. Chaque secteur du monde
  // (0.02° de latitude sur 0.03° de longitude) porte sa propre échoppe,
  // semée de façon déterministe depuis la graine de l'arpenteur :
  // même graine, même échoppe, pour toujours. Le piquet brut est
  // accosté sur une voie accessible à pied, comme les trouvailles
  // (mémo « capucine:i|j|v ») : l'échoppe se tient au bord du chemin.
  // ------------------------------------------------------------------
  var ECHOPPE_DLAT = 0.02;
  var ECHOPPE_DLON = 0.03;
  var ECHOPPE_TOLERANCE_M = 150; // tolérance de négoce : le GPS sautille
  var presEchoppeAnnonce = false;
  var presOptiqueAnnonce = false;
  var presGraineterieAnnonce = false; // v0.2.59 : la graineterie, au second livre
  var secteurEchoppeAffiche = null;

  function hashEchoppe(i, j, variante, sel) {
    var s = (sel || "capucine") + "|" + variante + "|" + i + "|" + j + "|" + etat.trouvailles.graine;
    var h = 2166136261;
    for (var c = 0; c < s.length; c++) {
      h = h ^ s.charCodeAt(c);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  // Le piquet brut d'une variante de l'échoppe d'un secteur : déterministe.
  function piquetEchoppe(i, j, variante, sel) {
    var h = hashEchoppe(i, j, variante, sel);
    return {
      lat: (i + 0.2 + 0.6 * (h % 1000) / 1000) * ECHOPPE_DLAT,
      lon: (j + 0.2 + 0.6 * ((h >>> 10) % 1000) / 1000) * ECHOPPE_DLON
    };
  }

  // L'échoppe du secteur courant, accostée sur une voie si les tuiles le
  // permettent. Renvoie {lat, lon, cle, i, j, variante, brute} ou null tant
  // qu'aucune variante n'est accostable (tuiles absentes ou secteur sans voie).
  function positionEchoppe(lat, lon, ctx, sel) {
    var i = Math.floor(lat / ECHOPPE_DLAT);
    var j = Math.floor(lon / ECHOPPE_DLON);
    var memo = memoireAccostage();
    for (var v = 0; v < 4; v++) {
      var piquet = piquetEchoppe(i, j, v, sel);
      var cle = (sel || "capucine") + ":" + i + "|" + j + "|" + v;
      if (cle in memo) {
        var m = memo[cle];
        if (m) return { lat: m[1], lon: m[0], cle: cle, i: i, j: j, variante: v, brute: piquet, accostee: true };
        continue; // ce piquet est exclu : variante suivante
      }
      if (!ctx) ctx = contexteAccostage();
      if (!ctx) return null; // tuiles absentes ou trop éloignées : indécis
      var accostee = positionAccostee(piquet.lat, piquet.lon, cle, ctx);
      if (accostee === null) return null;
      if (accostee === false) continue;
      return { lat: accostee[1], lon: accostee[0], cle: cle, i: i, j: j, variante: v, brute: piquet, accostee: true };
    }
    return null;
  }

  // La position où négocier : l'échoppe accostée si elle est connue,
  // sinon son piquet brut (provisoire, jusqu'à ce que les tuiles tranchent).
  function echoppeProche(lat, lon, sel) {
    var ref = positionEchoppe(lat, lon, null, sel);
    if (ref) return { lat: ref.lat, lon: ref.lon, accostee: true, ref: ref };
    var i = Math.floor(lat / ECHOPPE_DLAT);
    var j = Math.floor(lon / ECHOPPE_DLON);
    var piquet = piquetEchoppe(i, j, 0, sel);
    return { lat: piquet.lat, lon: piquet.lon, accostee: false };
  }

  // L'optique de Barnabé Rouquin, marchand d'instruments : même mécanique de
  // piquet déterministe, sel de hash distinct pour que l'opticien ne plante
  // jamais son échoppe au même endroit que Capucine.
  function positionOptique(lat, lon, ctx) {
    return positionEchoppe(lat, lon, ctx, "barnabe");
  }

  function optiqueProche(lat, lon) {
    return echoppeProche(lat, lon, "barnabe");
  }

  // Le pupitre d'Agaléon le jeune, érudit de la Guilde : même mécanique de
  // piquet déterministe, sel de hash distinct pour que l'érudit ne tienne
  // jamais salon ni chez Capucine ni chez Barnabé.
  function agaleonProche(lat, lon) {
    return echoppeProche(lat, lon, "agaleon");
  }

  // v0.2.59 : la graineterie de Timothée Sauvage, grainetier de la
  // Guilde. Même mécanique de piquet déterministe, sel de hash distinct
  // pour que le grainetier ne plante jamais son échoppe au même endroit
  // que Capucine, Barnabé ou Agaléon. Elle ne pousse qu'au second livre :
  // tant que le Cabinet du naturaliste n'a pas ouvert, rien ne l'affiche.
  function graineterieProche(lat, lon) {
    return echoppeProche(lat, lon, "sauvage");
  }

  // La trouvaille d'une cellule de la grille, ou null. Déterministe :
  // même graine, même terrain ; la graine, propre à chaque arpenteur,
  // empêche de lire la carte du monde à l'avance. L'objet n'est posé
  // que sur une voie accessible à pied (accostage ci-dessus).
  function trouvailleCellule(iLat, iLon, ctx) {
    if (!etat.trouvailles || !etat.trouvailles.graine) return null;
    var h = hashTrouvaille(iLat, iLon, etat.trouvailles.graine);
    if (h % DENSITE_TROUVAILLES !== 0) return null;
    var type = TROUVAILLES[(h >>> 8) % TROUVAILLES.length];
    if (etat.trouvailles.ramassees.indexOf(type.id) !== -1) return null; // collection déjà complète pour ce type
    var lat = (iLat + 0.1 + ((h >>> 16) % 100) / 125) * TROUVAILLE_DLAT;
    var lon = (iLon + 0.1 + ((h >>> 24) % 100) / 125) * TROUVAILLE_DLON;
    var cle = "T:" + iLat + "|" + iLon;
    var acc = positionAccostee(lat, lon, cle, ctx);
    if (acc === false) return null; // aucune voie à pied dans cette cellule
    if (acc) { lon = acc[0]; lat = acc[1]; }
    return { type: type, lat: lat, lon: lon, cle: cle, accoste: !!acc };
  }

  // La fiche de cartographe d'une cellule, ou null. Même discipline que
  // les trouvailles : déterministe depuis la graine de l'arpenteur, un
  // exemplaire par cartographe, posée sur une voie à pied. Le sel « 909 »
  // du hash la distingue des trouvailles de la même cellule.
  function ficheCellule(iLat, iLon, ctx) {
    if (!etat.trouvailles || !etat.trouvailles.graine) return null;
    var h = hashTrouvaille(iLat * 5 + 13, iLon * 7 + 11, etat.trouvailles.graine + 909);
    if (h % DENSITE_FICHES !== 0) return null;
    var fiche = FICHES_CARTOGRAPHES[(h >>> 8) % FICHES_CARTOGRAPHES.length];
    // v0.2.57 : une fiche naturaliste (livre 2) reste scellée au
    // premier livre : la cellule ne porte pas encore de fiche.
    if (fiche.livre && !livreOuvert(fiche.livre)) return null;
    if (etat.fiches.trouvees.indexOf(fiche.id) !== -1) return null; // ce cartographe est déjà dans la collection
    var lat = (iLat + 0.1 + ((h >>> 16) % 100) / 125) * TROUVAILLE_DLAT;
    var lon = (iLon + 0.1 + ((h >>> 24) % 100) / 125) * TROUVAILLE_DLON;
    var cle = "F:" + iLat + "|" + iLon;
    var acc = positionAccostee(lat, lon, cle, ctx);
    if (acc === false) return null; // aucune voie à pied dans cette cellule
    if (acc) { lon = acc[0]; lat = acc[1]; }
    return { type: fiche, lat: lat, lon: lon, cle: cle, accoste: !!acc };
  }


  // ------------------------------------------------------------------
  // Objets vivants (v0.2.36) : le monde respire près de l'arpenteur.
  // À chaque passe de majTrouvailles, si l'horizon tiré au sort est
  // dépassé, UN objet tente de naître : distance et cap aléatoires
  // depuis le joueur, accosté sur la voie à pied la plus proche lue
  // dans les tuiles chargées (zéro réseau). Pas de setInterval : la
  // cadence reste aléatoire et l'appareil dort. Tuiles absentes : la
  // passe reste indécise et retente à la suivante ; jamais d'exclusion
  // catégorique mémorisée pour les vivants, contrairement aux cellules.
  // ------------------------------------------------------------------
  function tirageVivant(borne) {
    return borne[0] + Math.random() * (borne[1] - borne[0]);
  }

  function purgerVivants(maintenant) {
    var garde = [];
    for (var i = 0; i < etat.objetsVivants.actifs.length; i++) {
      if (etat.objetsVivants.actifs[i].expire > maintenant) garde.push(etat.objetsVivants.actifs[i]);
    }
    if (garde.length !== etat.objetsVivants.actifs.length) {
      etat.objetsVivants.actifs = garde;
      return true;
    }
    return false;
  }

  function majVivants(ctx) {
    var p = Core.position();
    if (!p) return false;
    var maintenant = Date.now();
    var changement = purgerVivants(maintenant);
    if (typeof etat.objetsVivants.horizon !== "number" || etat.objetsVivants.horizon <= 0) {
      etat.objetsVivants.horizon = maintenant + tirageVivant(cadenceVivants());
    }
    if (maintenant < etat.objetsVivants.horizon) return changement;
    if (etat.objetsVivants.actifs.length >= plafondVivants()) {
      etat.objetsVivants.horizon = maintenant + tirageVivant(cadenceVivants());
      return changement;
    }
    var cap = Math.random() * 2 * Math.PI;
    var dist = tirageVivant(VIVANTS_DISTANCE_M);
    var latCible = p[1] + dist * Math.cos(cap) / 111320;
    var lonCible = p[0] + dist * Math.sin(cap) / (111320 * Math.cos(p[1] * Math.PI / 180));
    var acc = accosterSansMemo(latCible, lonCible, ctx || contexteAccostage());
    if (acc === null) return changement; // tuiles absentes : indécis, la passe suivante retentera
    if (acc) {
      if (emplacementLibre(acc[1], acc[0])) {
        var famille = FAMILLES_BUTIN[Math.floor(Math.random() * FAMILLES_BUTIN.length)];
        var vivant = {
          id: "v" + maintenant + "-" + Math.floor(Math.random() * 100000),
          famille: famille,
          lat: acc[1],
          lon: acc[0],
          pose: maintenant,
          expire: maintenant + tirageVivant(VIVANTS_EXPIRE_MS)
        };
        if (famille === "piece") vivant.valeur = 5 + Math.floor(Math.random() * 11);
        else if (famille === "coffre") vivant.valeur = 25 + Math.floor(Math.random() * 36);
        else vivant.type = BUTIN.curiosite.types[Math.floor(Math.random() * BUTIN.curiosite.types.length)];
        etat.objetsVivants.actifs.push(vivant);
        changement = true;
        Core.statut("Quelque chose brille à l'horizon...");
      }
    }
    // né, recalé ou raté : l'horizon se retire, la cadence reste aléatoire
    etat.objetsVivants.horizon = maintenant + tirageVivant(cadenceVivants());
    return changement;
  }

  function majTrouvailles() {
    var carte = Core.carte();
    if (!carte || !carte.getSource("trouvailles")) return;
    var b = carte.getBounds();
    var ctx = contexteAccostage(); // les segments piétons des tuiles chargées, une seule fois
    var vivantsChangent = majVivants(ctx); // v0.2.36 : le monde respire aussi
    var features = [];
    var latMin = Math.floor(b.getSouth() / TROUVAILLE_DLAT) - 1;
    var latMax = Math.ceil(b.getNorth() / TROUVAILLE_DLAT) + 1;
    var lonMin = Math.floor(b.getWest() / TROUVAILLE_DLON) - 1;
    var lonMax = Math.ceil(b.getEast() / TROUVAILLE_DLON) + 1;
    if (latMax - latMin > 400 || lonMax - lonMin > 400) return; // dézoomé : on épargne le téléphone
    for (var i = latMin; i <= latMax; i++) {
      for (var j = lonMin; j <= lonMax; j++) {
        var t = trouvailleCellule(i, j, ctx);
        if (t) {
          features.push({
            type: "Feature",
            geometry: { type: "Point", coordinates: [t.lon, t.lat] },
            properties: { lettre: t.type.lettre, couleur: t.type.couleur, titre: t.type.nom }
          });
        }
        for (var f = 0; f < FAMILLES_BUTIN.length; f++) {
          var b = butinCellule(FAMILLES_BUTIN[f], i, j, ctx);
          if (!b) continue;
          var cfg = BUTIN[b.famille];
          features.push({
            type: "Feature",
            geometry: { type: "Point", coordinates: [b.lon, b.lat] },
            properties: {
              lettre: b.famille === "curiosite" ? b.type.lettre : cfg.lettre,
              couleur: b.famille === "curiosite" ? b.type.couleur : cfg.couleur,
              titre: b.famille === "curiosite" ? b.type.nom : cfg.titre
            }
          });
        }
        var fch = ficheCellule(i, j, ctx);
        if (fch) {
          features.push({
            type: "Feature",
            geometry: { type: "Point", coordinates: [fch.lon, fch.lat] },
            properties: { lettre: fch.type.lettre, couleur: fch.type.couleur, titre: fch.type.nom }
          });
        }
      }
    }
    // v0.2.36 : les objets vivants se dessinent comme le butin, mêmes
    // pastilles, mais ils ne durent qu'un moment : nés du hasard près de
    // l'arpenteur, ils s'évaporent à l'expiration tirée à leur naissance.
    for (var vi = 0; vi < etat.objetsVivants.actifs.length; vi++) {
      var viv = etat.objetsVivants.actifs[vi];
      var cfgV = BUTIN[viv.famille];
      features.push({
        type: "Feature",
        geometry: { type: "Point", coordinates: [viv.lon, viv.lat] },
        properties: {
          lettre: viv.famille === "curiosite" ? viv.type.lettre : cfgV.lettre,
          couleur: viv.famille === "curiosite" ? viv.type.couleur : cfgV.couleur,
          titre: viv.famille === "curiosite" ? viv.type.nom : cfgV.titre
        }
      });
    }
    carte.getSource("trouvailles").setData({ type: "FeatureCollection", features: features });
    if (ajustementsNouveaux || vivantsChangent) {
      ajustementsNouveaux = false;
      Core.sauver(); // les accostages et les vivants rejoignent la sauvegarde
    }
  }

  function ramasserTrouvailles(lat, lon) {
    var i0 = Math.round(lat / TROUVAILLE_DLAT);
    var j0 = Math.round(lon / TROUVAILLE_DLON);
    var ctx = contexteAccostage();
    var prise = false;
    var trouvePrise = null;
    var fichePrise = null;
    for (var di = -1; di <= 1; di++) {
      for (var dj = -1; dj <= 1; dj++) {
        var t = trouvailleCellule(i0 + di, j0 + dj, ctx);
        // on ne ramasse qu'un objet réellement accosté sur une voie à pied :
        // tant que les tuiles du coin ne sont pas chargées, l'objet attend
        if (t && t.accoste && Core.distanceMetres(lat, lon, t.lat, t.lon) <= rayonCueillette()) {
          etat.trouvailles.ramassees.push(t.type.id);
          etat.inventaire.push({ nom: t.type.nom, emoji: t.type.emoji, valeur: t.type.valeur, quand: Date.now(), trouvaille: true });
          trouvePrise = t.type;
          prise = true;
        }
        // le butin des chemins : pièces, coffres, curiosités. Leurs messages
        // passent d'abord ; une trouvaille, plus rare, les écrase à la fin.
        for (var f = 0; f < FAMILLES_BUTIN.length; f++) {
          var b = butinCellule(FAMILLES_BUTIN[f], i0 + di, j0 + dj, ctx);
          if (!b) continue;
          if (!b.accoste) continue;
          if (Core.distanceMetres(lat, lon, b.lat, b.lon) > rayonCueillette()) continue;
          if (ramasserButinCellule(b)) prise = true;
        }
        // la fiche de cartographe : le savoir rejoint la collection,
        // pas le sac ; son volet s'ouvre à la première approche
        var fch = ficheCellule(i0 + di, j0 + dj, ctx);
        if (fch && fch.accoste && Core.distanceMetres(lat, lon, fch.lat, fch.lon) <= rayonCueillette()) {
          etat.fiches.trouvees.push(fch.type.id);
          fichePrise = fch.type;
          prise = true;
        }
      }
    }
    // les objets vivants (v0.2.36) : nés du hasard près de l'arpenteur,
    // ils se ramassent comme le butin (même cueillette, mêmes messages),
    // puis disparaissent pour de bon : ils ne repoussent jamais.
    for (var vv = etat.objetsVivants.actifs.length - 1; vv >= 0; vv--) {
      var viv = etat.objetsVivants.actifs[vv];
      if (Core.distanceMetres(lat, lon, viv.lat, viv.lon) > rayonCueillette()) continue;
      if (viv.famille === "piece") {
        Core.ajouterFlorins(viv.valeur);
        Core.statut("Une pièce de florin ! +" + viv.valeur + " fl : la Guilde note tout.");
      } else if (viv.famille === "coffre") {
        Core.ajouterFlorins(viv.valeur);
        Core.statut("Un coffre oublié ! +" + viv.valeur + " fl dedans, l'encre était libre.");
      } else {
        // Le sac déborde : la curiosité vivante reste où elle est, visible
        // sur la carte ; elle se ramassera après une vente ou une agrafe.
        if (!sacPeutAccueillir(viv.type.nom)) {
          Core.statut("Ton sac est plein (" + typesSac() + "/" + capaciteSac() + " places) : " + viv.type.nom + " " + viv.type.emoji + " reste au sol. Vends, ou étends ton sac chez Capucine.");
          continue;
        }
        etat.inventaire.push({ nom: viv.type.nom, emoji: viv.type.emoji, valeur: viv.type.valeur, quand: Date.now() });
        Core.statut("Curiosité ! " + viv.type.nom + " " + viv.type.emoji + " rejoint ton sac (la Guilde rachète " + viv.type.valeur + " fl).");
      }
      etat.objetsVivants.actifs.splice(vv, 1);
      prise = true;
    }
    if (prise) {
      if (trouvePrise) {
        Core.statut("Trouvaille ! " + trouvePrise.nom + " " + trouvePrise.emoji + " rejoint ton sac : pièce unique, la Guilde la paie " + trouvePrise.valeur + " fl.");
      }
      Core.sauver();
      majTrouvailles();
      if ($("volet-inventaire") && !$("volet-inventaire").classList.contains("cache")) majInventaire();
      if ($("volet-journal") && !$("volet-journal").classList.contains("cache")) majJournal();
    }
    if (fichePrise) {
      Core.ajouterXp(FICHE_XP);
      consigner("Fiche retrouvée : " + fichePrise.nom, FICHE_XP, 0);
      Core.statut("Fiche de cartographe retrouvée : " + fichePrise.nom + " ! La Guilde consigne son histoire : +" + FICHE_XP + " XP.");
      ouvrirFicheCartographe(fichePrise);
    }
    return prise || !!fichePrise;
  }

  // ------------------------------------------------------------------
  // Butin des chemins : pièces, coffres, curiosités. Contrairement aux
  // trouvailles (pièces uniques), le butin est semé partout et repousse :
  // un exemplaire ramassé disparaît de sa cellule pour un jour entier,
  // puis le chemin est ressemé (v0.2.23). Les curiosités se revendent au
  // sac, les pièces et coffres versent leurs florins sur-le-champ.
  // ------------------------------------------------------------------
  var BUTIN_REPOUSSE_MS = 24 * 60 * 60 * 1000; // le butin repousse d'un jour à l'autre
  var BUTIN = {
    piece: { lettre: "ƒ", couleur: "#C09A2E", densite: 3, titre: "Pièce de florin" },
    coffre: { lettre: "V", couleur: "#6B4226", densite: 12, titre: "Coffre de la Guilde" },
    curiosite: {
      lettre: "", couleur: "", densite: 4, titre: "",
      types: [
        { nom: "Clou de charrette", emoji: "🔩", lettre: "N", couleur: "#7A6A5A", valeur: 3 },
        { nom: "Plume de corbeau", emoji: "🪶", lettre: "P", couleur: "#4A4A54", valeur: 5 },
        { nom: "Bille d'argile", emoji: "🧿", lettre: "F", couleur: "#3A6A7A", valeur: 4 },
        { nom: "Grenat brut", emoji: "♦️", lettre: "Q", couleur: "#8A2A3A", valeur: 8 }
      ]
    }
  };
  var FAMILLES_BUTIN = ["piece", "coffre", "curiosite"];

  function hashButin(famille, i, j) {
    // sous-hash indépendant du hash des trouvailles, propre à chaque famille
    return hashTrouvaille(i * 3 + famille.length * 7, j * 11 + famille.charCodeAt(0) * 5, etat.trouvailles.graine + famille.charCodeAt(0) * 17);
  }

  function butinCellule(famille, i, j, ctx) {
    if (!etat.trouvailles || !etat.trouvailles.graine) return null;
    if (!etat.butin) etat.butin = { ramasses: [], quand: {} };
    var h = hashButin(famille, i, j);
    var cfg = BUTIN[famille];
    if (h % cfg.densite !== 0) return null;
    var cle = famille + ":" + i + "|" + j;
    if (etat.butin.ramasses.indexOf(cle) !== -1) {
      // Le butin repousse (v0.2.23) : ramassé depuis plus d'un jour, la
      // cellule est ressemée. Les vieilles sauvegardes n'ont pas d'heure
      // de cueillette : leurs chemins sont ressemés d'office.
      var cueillette = etat.butin.quand ? etat.butin.quand[cle] : 0;
      if (cueillette && Date.now() - cueillette < BUTIN_REPOUSSE_MS) return null;
    }
    var b = {
      famille: famille,
      cle: cle,
      lat: (i + 0.15 + ((h >>> 8) % 100) / 140) * TROUVAILLE_DLAT,
      lon: (j + 0.15 + ((h >>> 20) % 100) / 140) * TROUVAILLE_DLON
    };
    var acc = positionAccostee(b.lat, b.lon, cle, ctx);
    if (acc === false) return null; // aucune voie à pied : le butin n'est pas semé ici
    if (acc) { b.lon = acc[0]; b.lat = acc[1]; b.accoste = true; }
    if (famille === "piece") b.valeur = 5 + ((h >>> 4) % 11);
    else if (famille === "coffre") b.valeur = 25 + ((h >>> 4) % 36);
    else b.type = cfg.types[(h >>> 3) % cfg.types.length];
    return b;
  }

  // ------------------------------------------------------------------
  // Le marchand ambulant (v0.2.22) : le colporteur des chemins. Plus
  // commun que l'échoppe, il s'installe au bord d'une voie accessible
  // à pied, une cellule de trouvailles sur six, semé de façon
  // déterministe depuis la graine de l'arpenteur : même cellule, même
  // marchand, même nom, pour toujours. Il n'est pas consommé : on lui
  // vend, on repart, il est toujours là.
  // ------------------------------------------------------------------
  var MARCHANDS_AMBULANTS = [
    "Gédéon le colporteur",
    "Mireille la mercière",
    "Bastien le roulier",
    "Ondine la brocanteuse",
    "Fabron le fripier",
    "Suzanne la rétameuse",
    "Colin le rémouleur",
    "Paquette la filassière"
  ];
  var DENSITE_MARCHAND_AMBULANT = 6; // une cellule trouvaille sur six, plus commun que l'échoppe

  function marchandAmbulantCellule(i, j, ctx) {
    if (!etat.trouvailles || !etat.trouvailles.graine) return null;
    var h = hashTrouvaille(i * 9 + 5, j * 13 + 7, etat.trouvailles.graine + 424);
    if (h % DENSITE_MARCHAND_AMBULANT !== 0) return null;
    var cle = "A:" + i + "|" + j;
    var lat = (i + 0.1 + ((h >>> 16) % 100) / 125) * TROUVAILLE_DLAT;
    var lon = (j + 0.1 + ((h >>> 24) % 100) / 125) * TROUVAILLE_DLON;
    var acc = positionAccostee(lat, lon, cle, ctx);
    if (acc === false) return null; // aucune voie à pied : le colporteur ne s'y installe pas
    if (acc) { lon = acc[0]; lat = acc[1]; }
    return {
      nom: MARCHANDS_AMBULANTS[(h >>> 6) % MARCHANDS_AMBULANTS.length],
      lat: lat,
      lon: lon,
      cle: cle,
      accoste: !!acc
    };
  }

  // Le colporteur des chemins le plus proche, uniquement accosté sur une
  // voie : le scan fouille les 25 cellules trouvailles autour de l'arpenteur.
  function marchandAmbulantProche(lat, lon) {
    var ci = Math.round(lat / TROUVAILLE_DLAT);
    var cj = Math.round(lon / TROUVAILLE_DLON);
    var ctx = contexteAccostage();
    var meilleur = null;
    var dMin = Infinity;
    for (var di = -2; di <= 2; di++) {
      for (var dj = -2; dj <= 2; dj++) {
        var m = marchandAmbulantCellule(ci + di, cj + dj, ctx);
        if (!m || !m.accoste) continue;
        var d = Core.distanceMetres(lat, lon, m.lat, m.lon);
        if (d < dMin) { dMin = d; meilleur = m; }
      }
    }
    return meilleur;
  }

  // À portée de qui vendre ? L'échoppe et l'optique d'abord, le colporteur
  // ensuite : le premier marchand à portée de voix achète.
  function marchandProche(lat, lon) {
    var ech = echoppeProche(lat, lon);
    if (Core.distanceMetres(lat, lon, ech.lat, ech.lon) <= ECHOPPE_TOLERANCE_M) return "Capucine Rey";
    var opt = optiqueProche(lat, lon);
    if (Core.distanceMetres(lat, lon, opt.lat, opt.lon) <= ECHOPPE_TOLERANCE_M) return "Barnabé Rouquin";
    var amb = marchandAmbulantProche(lat, lon);
    if (amb && Core.distanceMetres(lat, lon, amb.lat, amb.lon) <= ECHOPPE_TOLERANCE_M) return amb.nom;
    return null;
  }

  // ------------------------------------------------------------------
  // La besace du colporteur (v0.2.26) : le marchand ambulant ne rachète
  // pas seulement le sac, il ouvre aussi sa besace. Quatre consommables
  // de l'arpenteur, bonus d'exception depuis la v0.2.45 : leur prix du
  // jour se tire entre 80 et 140 florins selon l'instrument (l'encre
  // révélatrice, qui dévoile le terrain sans marcher, est la plus chère).
  // L'élément cartographique mystère reste la petite loterie de la
  // besace, entre 5 et 20 florins, et ne sort jamais un style complet
  // ni un article de plus de 100 fl.
  // ------------------------------------------------------------------
  var CONSOMMABLES = [
    { id: "sifflet", nom: "Sifflet d'appel", emoji: "🎺", effet: "la Guilde remplace aussitôt une commission par une autre" },
    { id: "encre", nom: "Encre révélatrice", emoji: "🧪", effet: "elle révèle 400 m de terrain autour de toi sur ta carte" },
    { id: "galette", nom: "Galette de route", emoji: "🥖", effet: "elle double les XP de ta prochaine mission rendue" },
    { id: "cirage", nom: "Cirage de bottes", emoji: "👢", effet: "cueillette élargie (60 m au lieu de 30) pendant 30 minutes" }
  ];

  function consommableParId(id) {
    for (var i = 0; i < CONSOMMABLES.length; i++) {
      if (CONSOMMABLES[i].id === id) return CONSOMMABLES[i];
    }
    return null;
  }

  function consommableDansSac(id) {
    for (var i = 0; i < etat.inventaire.length; i++) {
      if (etat.inventaire[i].consommable === id) return true;
    }
    return false;
  }

  // v0.2.45 : les consommables valent cher, bonus d'exception et non
  // menues dépenses : l'encre révélatrice qui dévoile le terrain sans
  // marcher ne se brade plus. Chaque instrument garde sa fourchette.
  var PRIX_BESACE = {
    sifflet: [80, 100],
    encre: [110, 140],
    galette: [90, 120],
    cirage: [80, 100]
  };

  function prixBesace(idConsommable) {
    var f = PRIX_BESACE[idConsommable];
    if (!f) return 100;
    return f[0] + Math.floor(Math.random() * (f[1] - f[0] + 1));
  }

  // Le prix de la loterie mystère varie d'une ouverture à l'autre :
  // toujours entre 5 et 20 florins, la petite tentation de la besace.
  function prixColporteur() {
    return 5 + Math.floor(Math.random() * 16);
  }

  // La cueillette s'élargit sous cirage : 30 m à pied sec, 60 m les bottes cirées.
  function rayonCueillette() {
    return (etat.cirageJusqua && Date.now() < etat.cirageJusqua) ? 60 : TROUVAILLE_RAYON_M;
  }

  // Acheter un consommable : le négoce se tient auprès du colporteur,
  // à portée de voix (150 m), bourse et sac permettant.
  function acheterConsommable(idC, prix) {
    var p = Core.position();
    if (!p) {
      Core.statut("Position inconnue : la besace du colporteur attend que tu la trouves.");
      return false;
    }
    var amb = marchandAmbulantProche(p[1], p[0]);
    if (!amb || Core.distanceMetres(p[1], p[0], amb.lat, amb.lon) > ECHOPPE_TOLERANCE_M) {
      Core.statut(consommableParId(idC) ? consommableParId(idC).nom + " attend dans la besace : approche-toi du colporteur." : "La besace attend : approche-toi du colporteur.");
      return false;
    }
    var art = consommableParId(idC);
    if (!art) return false;
    if (Core.data.florins < prix) {
      Core.statut(amb.nom + " secoue la besace : « " + art.nom + " coûte " + prix + " fl, arpenteur. Les chemins t'attendent. »");
      return false;
    }
    if (!sacPeutAccueillir(art.nom)) {
      Core.statut("Ton sac est plein (" + typesSac() + "/" + capaciteSac() + " places) : " + art.nom + " " + art.emoji + " reste dans la besace. Vends, ou étends ton sac.");
      return false;
    }
    Core.ajouterFlorins(-prix);
    etat.inventaire.push({ nom: art.nom, emoji: art.emoji, valeur: 0, quand: Date.now(), consommable: art.id });
    Core.sauver();
    Core.statut(amb.nom + " : « " + art.nom + ", emballé ! » −" + prix + " fl. Un consommable, ça s'utilise depuis le sac.");
    if ($("volet-colporteur") && !$("volet-colporteur").classList.contains("cache")) majColporteur();
    if ($("volet-inventaire") && !$("volet-inventaire").classList.contains("cache")) majInventaire();
    return true;
  }

  // Utiliser un consommable depuis le sac. Certains ne se consomment
  // que si le terrain s'y prête : le sifflet reste à la ceinture si
  // trois commissions courent déjà, l'encre reste au flacon si elle
  // ne révèle rien de neuf.
  function utiliserConsommable(idC) {
    var art = consommableParId(idC);
    if (!art || !consommableDansSac(idC)) return false;
    var p = Core.position();
    if (!p) {
      Core.statut("Position inconnue : attends d'être dehors pour " + (idC === "sifflet" ? "sonner" : "utiliser") + " ton " + art.nom.toLowerCase() + ".");
      return false;
    }
    if (idC === "sifflet") {
      if (etat.actives.length - nbSavoirActives() >= nbPlacesCommissions()) { // v0.2.53 : les énigmes de savoir ne prennent pas les places
        var gSifflet = nbGraffitiActives();
        Core.statut("Ton sifflet reste à ta ceinture : " + motPlaces(nbPlacesCommissions()) + " commissions courent déjà"
          + (gSifflet > 0 ? " (dont " + gSifflet + " fresque(s) urbaine(s) sans marqueur sur la carte : à toi de la dénicher, le journal la rappelle)" : "")
          + ", rends-en une d'abord.");
        return false;
      }
      consommer(idC);
      Core.statut("🎺 Le sifflet d'appel sonne : la Guilde reconsulte ses registres autour de toi.");
      majMarqueurs();
      var attente = generer(true);
      attente.then(function () {
        if ($("volet-journal") && !$("volet-journal").classList.contains("cache")) majJournal();
      });
      return true;
    }
    if (idC === "encre") {
      var neuves = Core.revelerGuilde(p[1], p[0], 400);
      if (!neuves) {
        Core.statut("L'encre révélatrice reste au flacon : le terrain alentour est déjà tout cartographié.");
        return false;
      }
      consommer(idC);
      Core.statut("🧪 L'encre révélatrice dévale 400 m de terrain autour de toi : " + neuves + " nouvelle(s) feuille(s) rejoint(en)t ta carte.");
      return true;
    }
    if (idC === "galette") {
      consommer(idC);
      etat.bonusXp += 1;
      Core.sauver();
      Core.statut("🥖 La galette de route est croquée : la prochaine mission rendue paiera ses XP double.");
      return true;
    }
    if (idC === "cirage") {
      consommer(idC);
      var minutesC = minutesCirage(); // v0.2.38 : le Maître cartographe cire une heure
      var base = Math.max(Date.now(), etat.cirageJusqua || 0);
      etat.cirageJusqua = base + minutesC * 60 * 1000;
      Core.sauver();
      Core.statut("👢 Les bottes reluisent de cirage : la cueillette porte à 60 m pendant " + minutesC + " minutes" + (minutesC === 60 ? " (privilège de Maître cartographe)" : "") + ".");
      return true;
    }
    return false;
  }

  // Retirer un consommable du sac (une seule unité, le ×N regroupé reste).
  function consommer(idC) {
    for (var i = 0; i < etat.inventaire.length; i++) {
      if (etat.inventaire[i].consommable === idC) {
        etat.inventaire.splice(i, 1);
        break;
      }
    }
    Core.sauver();
    if ($("volet-inventaire") && !$("volet-inventaire").classList.contains("cache")) majInventaire();
  }

  // L'élément cartographique mystère : couleurs, enseignes, toponymes et
  // polices de la boutique, jamais un style complet, jamais plus de 100 fl,
  // jamais un article déjà possédé.
  function poolMystereColporteur() {
    var pool = [];
    var familles = [
      { articles: COULEURS_CARTO },
      { articles: ENSEIGNES_BOUTIQUE },
      { articles: TOPONYMES_BOUTIQUE },
      { articles: POLICES_BOUTIQUE }
    ];
    for (var f = 0; f < familles.length; f++) {
      var articles = familles[f].articles;
      for (var a = 0; a < articles.length; a++) {
        var art = articles[a];
        if (art.prix > 100) continue;
        if (possedeArticle(art.id)) continue;
        pool.push(art);
      }
    }
    return pool;
  }

  // Tenter le mystère : le colporteur tire un élément au sort et
  // l'applique à ta carte comme Capucine l'aurait fait.
  function acheterMystereColporteur(prix) {
    var p = Core.position();
    if (!p) {
      Core.statut("Position inconnue : la besace du colporteur attend que tu la trouves.");
      return false;
    }
    var amb = marchandAmbulantProche(p[1], p[0]);
    if (!amb || Core.distanceMetres(p[1], p[0], amb.lat, amb.lon) > ECHOPPE_TOLERANCE_M) {
      Core.statut("La besace est close : approche-toi du colporteur pour tenter le mystère.");
      return false;
    }
    // v0.2.39 : le mystère ne se tente qu'UNE FOIS par colporteur rencontré.
    if (etat.mystereTente && etat.mystereTente[amb.cle] === true) {
      Core.statut(amb.nom + " garde sa besace close : « Le mystère ne se tente qu'une fois par arpenteur, et tu l'as déjà tenté ici. Un autre colporteur, un autre tirage. »");
      return false;
    }
    var pool = poolMystereColporteur();
    if (!pool.length) {
      Core.statut(amb.nom + " : « Ma besace est vide, arpenteur : tu possèdes déjà tout ce que je porte. »");
      return false;
    }
    if (Core.data.florins < prix) {
      Core.statut(amb.nom + " secoue la besace : « Le mystère coûte " + prix + " fl, arpenteur. Les chemins t'attendent. »");
      return false;
    }
    var tire = pool[Math.floor(Math.random() * pool.length)];
    Core.ajouterFlorins(-prix);
    if (!etat.mystereTente) etat.mystereTente = {};
    etat.mystereTente[amb.cle] = true; // v0.2.39 : ce colporteur ne tirera plus pour toi
    etat.boutique.achats.push(tire.id);
    if (COULEURS_CARTO.indexOf(tire) !== -1) etat.boutique.couleurs.push(tire.id);
    else if (ENSEIGNES_BOUTIQUE.indexOf(tire) !== -1) etat.boutique.enseignes.push(tire.id);
    else if (TOPONYMES_BOUTIQUE.indexOf(tire) !== -1) etat.boutique.toponymes.push(tire.id);
    else if (tire.id !== "regular") etat.boutique.police = tire.id;
    Core.sauver();
    appliquerBoutiqueCarte();
    Core.statut(amb.nom + " sort de sa besace : " + tire.nom + " " + (tire.note ? "(" + tire.note + ")" : "") + " −" + prix + " fl.");
    if ($("volet-colporteur") && !$("volet-colporteur").classList.contains("cache")) majColporteur();
    if ($("volet-legende") && !$("volet-legende").classList.contains("cache")) majLegendeSiOuverte();
    return true;
  }

  function majLegendeSiOuverte() {
    if ($("volet-legende") && !$("volet-legende").classList.contains("cache")) ouvrirLegende();
  }

  // Le panneau de la besace : consommables et mystère, prix du jour.
  function majColporteur(amb) {
    var corps = $("corps-colporteur");
    if (!corps) return;
    if (!amb) {
      var p = Core.position();
      amb = p ? marchandAmbulantProche(p[1], p[0]) : null;
    }
    corps.textContent = "";
    var intro = document.createElement("div");
    intro.className = "journal-info";
    intro.innerHTML = "<strong>" + (amb ? amb.nom : "Colporteur des chemins") + "</strong> · besace ouverte · <strong>" + Core.data.florins + " fl</strong> en bourse. « Tout se monnaye sur les routes, arpenteur : mes prix changent à chaque fois que j'ouvre la besace. »";
    corps.appendChild(intro);

    var conso = blocDeplie("◆ Consommables de l'arpenteur", true, "colporteur-consommables");
    for (var i = 0; i < CONSOMMABLES.length; i++) {
      (function (art) {
        var prix = prixBesace(art.id);
        var boutons = [];
        boutons.push(boutonBoutique("Acheter (" + prix + " fl)", function () { acheterConsommable(art.id, prix); }));
        conso.appendChild(ligneBoutique(art.emoji + " " + art.nom + " · " + art.effet, boutons));
      })(CONSOMMABLES[i]);
    }
    conso.appendChild(texteBloc("Un consommable rejoint ton sac et s'utilise depuis là, autant de fois que tu en portes. Le prix du jour se joue entre 80 et 140 florins selon l'instrument, d'une ouverture à l'autre : des bonus d'exception, l'encre révélatrice la plus chère."));
    corps.appendChild(conso);

    var mystere = blocDeplie("◆ Élément cartographique mystère", true, "colporteur-mystere");
    var pool = poolMystereColporteur();
    var dejaTente = !!(amb && etat.mystereTente && etat.mystereTente[amb.cle] === true);
    if (dejaTente) {
      // v0.2.39 : déjà tenté chez CE colporteur : la besace ne se rouvre pas
      var closeB = document.createElement("span");
      closeB.className = "sac-valeur";
      closeB.textContent = "besace close pour toi";
      mystere.appendChild(ligneBoutique("Élément cartographique mystère · déjà tenté chez " + (amb ? amb.nom : "ce colporteur") + " : un seul tirage par colporteur rencontré", [closeB]));
    } else if (pool.length) {
      var prixE = prixColporteur();
      var boutonsM = [];
      boutonsM.push(boutonBoutique("Tenter (" + prixE + " fl)", function () { acheterMystereColporteur(prixE); }));
      mystere.appendChild(ligneBoutique("Élément cartographique mystère · le colporteur tire au sort une couleur, une enseigne, un toponyme ou une police que tu ne possèdes pas (" + pool.length + " en besace)", boutonsM));
    } else {
      var videB = document.createElement("span");
      videB.className = "sac-valeur";
      videB.textContent = "besace vide : tu possèdes déjà tout ce qu'il porte";
      mystere.appendChild(ligneBoutique("Élément cartographique mystère · jamais un style complet, jamais un article de plus de 100 fl", [videB]));
    }
    mystere.appendChild(texteBloc("Le mystère ne sort ni style complet, ni rien de plus de 100 florins : des couleurs, des enseignes, des toponymes et des polices, comme chez Capucine. Et il ne se tente qu'une fois par colporteur rencontré."));
    corps.appendChild(mystere);

    corps.appendChild(texteBloc("Le colporteur rachète aussi ton sac : ouvre l'inventaire (🎒) pour lui vendre tes trophées et curiosités, ici à portée de voix."));
  }

  function ouvrirColporteur() {
    // La besace s'ouvre auprès du colporteur : hors de portée de voix, rien à faire
    var p = Core.position();
    if (!p) {
      Core.statut("Position inconnue : active la localisation pour croiser un colporteur.");
      return;
    }
    var amb = marchandAmbulantProche(p[1], p[0]);
    if (!amb) {
      Core.statut("Aucun colporteur aux alentours : ils errent de cellule en cellule, marche pour en croiser un.");
      return;
    }
    var d = Core.distanceMetres(p[1], p[0], amb.lat, amb.lon);
    if (d > ECHOPPE_TOLERANCE_M) {
      Core.statut(amb.nom + " est à " + versChaine(d) + " : approche-toi pour ouvrir sa besace.");
      return;
    }
    majColporteur(amb);
    afficherVolet("volet-colporteur");
  }

  // ------------------------------------------------------------------
  // Le sac et ses places : une place par TYPE d'objet. Le coffre aux
  // trésors (trouvailles, fiches) vit hors du comptage : illimité.
  // ------------------------------------------------------------------
  function capaciteSac() {
    return PLACES_SAC_DEFAUT + PLACES_PAR_EXTENSION * (etat.sacExtensions || 0);
  }

  function typesSac() {
    var vus = {};
    var n = 0;
    for (var i = 0; i < etat.inventaire.length; i++) {
      var o = etat.inventaire[i];
      if (o.trouvaille) continue; // les trouvailles dorment au coffre, hors des places du sac
      if (!vus[o.nom]) { vus[o.nom] = true; n++; }
    }
    return n;
  }

  function typeDansSac(nom) {
    for (var i = 0; i < etat.inventaire.length; i++) {
      if (!etat.inventaire[i].trouvaille && etat.inventaire[i].nom === nom) return true;
    }
    return false;
  }

  // Un objet rentre s'il empile un type déjà porté, ou s'il reste une place
  function sacPeutAccueillir(nom) {
    if (typeDansSac(nom)) return true;
    return typesSac() < capaciteSac();
  }

  // Les trophées retenus par un sac plein rejoignent celui-ci à la première
  // place libre (une vente, une agrafe de Capucine) : rien ne se perd.
  function reprendreTropheesAttente() {
    if (!etat.tropheesEnAttente || !etat.tropheesEnAttente.length) return false;
    var pris = false;
    while (etat.tropheesEnAttente.length && sacPeutAccueillir(etat.tropheesEnAttente[0].nom)) {
      var t = etat.tropheesEnAttente.shift();
      etat.inventaire.push(t);
      Core.statut("Ton sac respire : " + t.nom + " " + t.emoji + " le rejoint enfin.");
      pris = true;
    }
    if (pris) Core.sauver();
    return pris;
  }

  // Cueillette mémoire : l'heure de ramassage décide de la repousse, le butin
  // non collectionnable revient d'un jour à l'autre.
  function semerButinRamasse(b) {
    etat.butin.ramasses.push(b.cle);
    if (!etat.butin.quand) etat.butin.quand = {};
    etat.butin.quand[b.cle] = Date.now();
  }

  function ramasserButinCellule(b) {
    if (b.famille === "piece") {
      semerButinRamasse(b);
      Core.ajouterFlorins(b.valeur);
      Core.statut("Une pièce de florin ! +" + b.valeur + " fl : la Guilde note tout.");
    } else if (b.famille === "coffre") {
      semerButinRamasse(b);
      Core.ajouterFlorins(b.valeur);
      Core.statut("Un coffre oublié ! +" + b.valeur + " fl dedans, l'encre était libre.");
    } else {
      // Le sac déborde : la curiosité reste au sol, dans sa cellule, visible
      // sur la carte ; elle se ramassera après une vente ou une agrafe.
      if (!sacPeutAccueillir(b.type.nom)) {
        Core.statut("Ton sac est plein (" + typesSac() + "/" + capaciteSac() + " places) : " + b.type.nom + " " + b.type.emoji + " reste au sol. Vends, ou étends ton sac chez Capucine.");
        return false;
      }
      semerButinRamasse(b);
      etat.inventaire.push({ nom: b.type.nom, emoji: b.type.emoji, valeur: b.type.valeur, quand: Date.now() });
      Core.statut("Curiosité ! " + b.type.nom + " " + b.type.emoji + " rejoint ton sac (la Guilde rachète " + b.type.valeur + " fl).");
    }
    return true;
  }

  function titreCommission(type, params, palier) {
    switch (type) {
      case "reperage": return "Repérage : " + H.CATEGORIES[params.cat].libelle;
      case "grimoire": return "Grimoire de chiffres (" + params.taille + "×" + params.taille + ")";
      case "carteDechiree": return "Carte déchirée";
      case "messageChiffre": return "Message chiffré";
      case "croquis": return "Croquis sur le vif (" + params.seuil + " %)";
      case "itineraire": return "Itinéraire de l'arpenteur (" + params.etapes + " étapes)";
      case "graffiti": return "Fresque urbaine (" + params.seuil + " %)";
      case "balisage": return "Baliser un sentier";
      case "herbier": return "Herbier de la Guilde";
      case "croquisBotanique": return "Croquis botanique (" + params.seuil + " %)";
      case "savoir": return "Énigme d'Agaléon";
      default: return "Commission";
    }
  }

  // Recherche par paliers (v0.2.27) : 1 km à portée de pas, puis 2, puis 6,
  // puis 20. La Guilde élargit TANT QUE des places restent vides : les
  // commissions se cherchent d'abord à portée de marche, et une place
  // libre ne reste jamais vide tant qu'un rayon plus large peut la remplir.
  // v0.2.35 : à chaque palier, les POI sont triés par distance avant le
  // composer, qui pioche dans les plus proches : les places se remplissent
  // d'abord sous les 500 m, puis sous le kilomètre. Et quand les POI réels
  // du palier ne suffisent pas, la Guilde plante une commission fictive le
  // long d'un sentier piéton du même rayon (plafonnée, cf. PLAFOND_FICTIVES).
  var CATEGORIES_RECHERCHE = ["banc", "fontaine", "arbre", "pointDeVue", "oeuvre", "panneau", "arret", "memorial"];

  function chercherAutour(p, palier, estVille, tour, cumul) {
    var deja = cumul || 0;
    var cats = [];
    for (var i = 0; i < CATEGORIES_RECHERCHE.length; i++) {
      if (H.CATEGORIES[CATEGORIES_RECHERCHE[i]]) cats.push(CATEGORIES_RECHERCHE[i]);
    }
    return overpass(p[1], p[0], cats, RAYONS_RECHERCHE[tour])
      .then(function (pois) {
        for (var cle in pois) {
          if (pois.hasOwnProperty(cle)) {
            (function (liste) {
              liste.sort(function (a, b) {
                return Core.distanceMetres(p[1], p[0], a.lat, a.lon) -
                       Core.distanceMetres(p[1], p[0], b.lat, b.lon);
              });
            })(pois[cle]);
          }
        }
        var enDernier = tour + 1 >= RAYONS_RECHERCHE.length;
        var ajoutees = composer(pois, palier, estVille, enDernier, deja, p);
        var apresFictive = Promise.resolve(0);
        if (etat.actives.length - nbSavoirActives() < nbPlacesCommissions() && nbFictivesActives() < PLAFOND_FICTIVES &&
            RAYONS_RECHERCHE[tour] <= RAYON_FICTIF_M) {
          apresFictive = poserCommissionVoie(p, palier, RAYONS_RECHERCHE[tour]);
        }
        return apresFictive.then(function (fictives) {
          if (etat.actives.length - nbSavoirActives() < nbPlacesCommissions() && !enDernier) {
            messageGeneration = "La Guilde élargit ses registres : elle fouille à " + (RAYONS_RECHERCHE[tour + 1] / 1000) + " km autour de toi...";
            Core.statut(messageGeneration);
            return chercherAutour(p, palier, estVille, tour + 1, deja + ajoutees + fictives);
          }
        });
      });
  }

  function generer(force) {
    var p = Core.position();
    if (!p && Core.carte()) p = [Core.carte().getCenter().lng, Core.carte().getCenter().lat];
    if (!p) {
      messageGeneration = "Aucune position : la Guilde ne sait où t'envoyer.";
      Core.statut(messageGeneration);
      return Promise.resolve();
    }
    if (etat.actives.length - nbSavoirActives() >= nbPlacesCommissions() && !force) return Promise.resolve(); // v0.2.53 : le savoir ne prend pas les places
    if (!force && Date.now() - derniereGeneration < 60000) return Promise.resolve();
    if (generationEnCours) {
      messageGeneration = "La Guilde fouille déjà ses registres, un instant...";
      Core.statut(messageGeneration);
      return Promise.resolve();
    }
    generationEnCours = true;
    messageGeneration = "La Guilde consulte ses registres autour de toi...";
    Core.statut(messageGeneration);

    var palier = palierCourant();
    return estEnVille(p[1], p[0]).then(function (estVille) {
      derniereGeneration = Date.now();
      dernierePosGeneration = p;
      return chercherAutour(p, palier, estVille, 0);
    })
      .then(function () {
        generationEnCours = false;
      })
      .catch(function () {
        generationEnCours = false;
        messageGeneration = messagePanne("les commissions attendront un peu, retente dans un instant.");
        Core.statut(messageGeneration);
        if (!relancePanne) {
          relancePanne = setTimeout(function () {
            relancePanne = null;
            if (etat.actives.length - nbSavoirActives() < nbPlacesCommissions()) generer(true);
          }, 15000);
        }
      });
  }

  // Les fresques urbaines en cours : elles ne posent aucun marqueur sur la
  // carte, l'arpenteur ne les voit pas. Chaque message de la Guilde les
  // rappelle pour que trois commissions portées n'en montrent que deux.
  function nbGraffitiActives() {
    var n = 0;
    for (var g = 0; g < etat.actives.length; g++) {
      if (etat.actives[g].type === "graffiti") n++;
    }
    return n;
  }

  function composer(pools, palier, estVille, enDernier, cumul, pos) {
    var deja = cumul || 0;
    var typesPresents = {};
    for (var i = 0; i < etat.actives.length; i++) typesPresents[etat.actives[i].type] = true;

    // Un POI ne porte qu'une commission (v0.2.23) : les nouvelles se
    // répartissent sur des lieux DISTINCTS et fuient ceux que tes
    // commissions en cours occupent déjà. Fini les deux commissions
    // pile au même endroit.
    var pris = {};
    for (var u = 0; u < etat.actives.length; u++) {
      var occupee = etat.actives[u];
      if (occupee.poi) pris[occupee.poi.id] = true;
      if (occupee.etapes) {
        for (var oe = 0; oe < occupee.etapes.length; oe++) pris[occupee.etapes[oe].id] = true;
      }
    }
    var totalPois = 0;
    for (var cat in pools) {
      if (pools.hasOwnProperty(cat)) totalPois += pools[cat].length;
    }
    function libres(liste) {
      var v = [];
      for (var li = 0; li < liste.length; li++) {
        if (!pris[liste[li].id]) v.push(liste[li]);
      }
      return v;
    }
    // v0.2.40 : fuir les lieux de la dernière commission rendue. Un POI qui
    // s'y trouve, ou qui en est à moins de 60 m (un banc et une borne peuvent
    // se partager le même square), ne porte pas tout de suite la suivante ;
    // si le palier ne propose rien d'autre, la Guilde y retourne quand même.
    var lieuFait = etat.dernierLieuFait;
    var ciblesFaites = (lieuFait && Array.isArray(lieuFait.cibles)) ? lieuFait.cibles : [];
    var idsFaites = {};
    for (var lf = 0; lf < ciblesFaites.length; lf++) idsFaites[ciblesFaites[lf].id] = true;
    function horsLieuxFaits(liste) {
      var v = [];
      for (var hf = 0; hf < liste.length; hf++) {
        if (idsFaites[liste[hf].id]) continue;
        var tropPres = false;
        for (var hf2 = 0; hf2 < ciblesFaites.length; hf2++) {
          if (Core.distanceMetres(liste[hf].lat, liste[hf].lon, ciblesFaites[hf2].lat, ciblesFaites[hf2].lon) < ECART_PIQUET_M) { tropPres = true; break; }
        }
        if (!tropPres) v.push(liste[hf]);
      }
      return v;
    }
    // v0.2.35 : la Guilde préfère les POI à portée de pas. Chaque liste
    // libre se trie par distance (le palier les a déjà triés, les listes
    // fusionnées demandent un nouveau tri) et la fenêtre ne propose que
    // les FENETRE_PROXIMITE plus proches : assez de variété pour ne pas
    // retomber toujours au même endroit, assez de proximité pour denses.
    function trierProche(liste) {
      if (!pos || !liste || !liste.length) return liste;
      return liste.slice().sort(function (a, b) {
        return Core.distanceMetres(pos[1], pos[0], a.lat, a.lon) -
               Core.distanceMetres(pos[1], pos[0], b.lat, b.lon);
      });
    }
    function prendre(liste) {
      var dispo = trierProche(horsLieuxFaits(libres(liste)));
      if (!dispo.length) dispo = trierProche(libres(liste)); // v0.2.40 : rien d'autre à portée, la Guilde y retourne
      if (!dispo.length) return null;
      var p = choisir(dispo.slice(0, FENETRE_PROXIMITE));
      pris[p.id] = true;
      return p;
    }

    // fresque urbaine : pas de POI (les graffitis ne sont pas dans OSM),
    // elle se joue là où tu trouves un graffiti. Privilégiée en ville.
    var planGraffiti = null;
    if (estVille && !typesPresents.graffiti) planGraffiti = { type: "graffiti" };
    // v0.2.46 : l'herbier de la Guilde non plus ne porte pas de lieu (les
    // plantes ne sont pas dans OSM) : la commission se joue où pousse la
    // plante, une seule à la fois comme la fresque. Elle ne se propose que
    // si le Cabinet du naturaliste est chargé (naturaliste.js) : sans lui,
    // rien ne saurait nommer la plante.
    var planHerbier = null;
    // v0.2.48 : la commission d'herbier n'est proposée que si le Cabinet
    // s'est déclaré disponible (livre 2 de la Guilde).
    if (NAT && NAT.disponible && NAT.disponible() && !typesPresents.herbier) planHerbier = { type: "herbier" };
    // v0.2.52 : le croquis botanique d'Hortense, même règle : sans marqueur,
    // une seule à la fois, seulement quand le Cabinet s'est déclaré
    // disponible (livre 2 de la Guilde).
    var planCroquisBotanique = null;
    if (NAT && NAT.disponible && NAT.disponible() && !typesPresents.croquisBotanique) planCroquisBotanique = { type: "croquisBotanique" };

    var plans = [];
    // repérage
    var catRep = H.REPERAGES[palier].cat;
    if (!typesPresents.reperage) {
      var pRep = prendre(pools[catRep] || []);
      if (pRep) plans.push({ type: "reperage", poi: pRep });
    }
    // croquis
    if (!typesPresents.croquis) {
      var pCro = prendre((pools.pointDeVue || []).concat(pools.oeuvre || [], pools.fontaine || []));
      if (pCro) plans.push({ type: "croquis", poi: pCro });
    }
    // grimoire, message chiffré, carte déchirée : chacune sa table (les
    // tables de pique-nique et les panneaux font aussi de bons pupitres)
    var tables = (pools.banc || []).concat(pools.oeuvre || [], pools.panneau || [], pools.arret || []);
    if (!typesPresents.grimoire) {
      var pGri = prendre(tables);
      if (pGri) plans.push({ type: "grimoire", poi: pGri });
    }
    if (!typesPresents.messageChiffre) {
      var pMes = prendre(tables);
      if (pMes) plans.push({ type: "messageChiffre", poi: pMes });
    }
    if (!typesPresents.carteDechiree) {
      var pCar = prendre(tables);
      if (pCar) plans.push({ type: "carteDechiree", poi: pCar });
    }
    // itinéraire
    var nbEtapes = [2, 3, 3, 4][palier];
    if (!typesPresents.itineraire) {
      var fond = trierProche(horsLieuxFaits(libres((pools.banc || []).concat(pools.fontaine || [], pools.pointDeVue || [], pools.oeuvre || [], pools.panneau || [], pools.memorial || []))));
      if (fond.length < nbEtapes) fond = trierProche(libres((pools.banc || []).concat(pools.fontaine || [], pools.pointDeVue || [], pools.oeuvre || [], pools.panneau || [], pools.memorial || [])));
      if (fond.length >= nbEtapes) {
        var etapes = [];
        var base = choisir(fond.slice(0, FENETRE_PROXIMITE));
        pris[base.id] = true;
        etapes.push(base);
        var reste = fond.filter(function (f) { return f.id !== base.id; });
        // trier par distance a l'etape precedente pour un itineraire qui se suit
        while (etapes.length < nbEtapes && reste.length) {
          reste.sort(function (a, b) {
            return Core.distanceMetres(etapes[etapes.length - 1].lat, etapes[etapes.length - 1].lon, a.lat, a.lon) -
                   Core.distanceMetres(etapes[etapes.length - 1].lat, etapes[etapes.length - 1].lon, b.lat, b.lon);
          });
          var suivant = reste.shift();
          pris[suivant.id] = true;
          etapes.push(suivant);
        }
        if (etapes.length === nbEtapes) plans.push({ type: "itineraire", etapes: etapes });
      }
    }

    // melanger puis remplir jusqu'a 3 (la fresque urbaine reste en tete : privilegiee en ville)
    if (planHerbier) plans.push(planHerbier); // l'herbier participe au mélange, sans lieu à trouver
    if (planCroquisBotanique) plans.push(planCroquisBotanique); // v0.2.52 : la planche d'Hortense aussi, sans lieu à trouver
    for (var m = plans.length - 1; m > 0; m--) {
      var j = Math.floor(Math.random() * (m + 1));
      var t = plans[m]; plans[m] = plans[j]; plans[j] = t;
    }
    if (planGraffiti) plans.unshift(planGraffiti);
    var ajoutees = 0;
    for (var k = 0; k < plans.length && etat.actives.length - nbSavoirActives() < nbPlacesCommissions(); k++) {
      var plan = plans[k];
      var params = parametresType(plan.type, palier);
      var meta = TITRES_TYPES[plan.type];
      var c = {
        id: "c" + Date.now() + "-" + Math.floor(Math.random() * 100000),
        type: plan.type,
        palier: palier,
        params: params,
        poi: plan.poi || null,
        etapes: plan.etapes || null,
        etape: 0,
        titre: titreCommission(plan.type, params, palier),
        lettre: meta.lettre,
        pnj: meta.pnj,
        xp: XP_PALIERS[palier],
        florins: plan.type === "itineraire" ? FL_PALIERS[palier] * 2 : FL_PALIERS[palier],
        surPlace: false
      };
      etat.actives.push(c);
      ajoutees++;
    }
    // Le bilan ne s'annonce qu'en fin de cascade : dernier rayon atteint, ou
    // les trois places pleines. Sinon, silence : un rayon plus large suit et
    // remplira les places encore vides (v0.2.27).
    var bilan = deja + ajoutees;
    var final = enDernier || etat.actives.length - nbSavoirActives() >= nbPlacesCommissions();
    if (ajoutees > 0) {
      Core.sauver();
      majMarqueurs();
      if ($("volet-journal") && !$("volet-journal").classList.contains("cache")) majJournal();
    }
    if (bilan > 0 && final) {
      messageGeneration = bilan + " commission(s) de la Guilde affichée(s) sur ta carte.";
      var gActives = nbGraffitiActives();
      if (gActives > 0) {
        messageGeneration += " Dont " + gActives + " fresque(s) urbaine(s) sans marqueur sur la carte : à toi de la dénicher, le journal la rappelle.";
      }
      Core.statut(messageGeneration);
      if ($("volet-journal") && !$("volet-journal").classList.contains("cache")) majJournal();
    } else if (final && bilan === 0 && etat.actives.length - nbSavoirActives() >= nbPlacesCommissions()) {
      var gPleines = nbGraffitiActives();
      messageGeneration = "Tu portes déjà " + nbPlacesCommissions() + " commissions"
        + (gPleines > 0 ? " (dont " + gPleines + " fresque(s) urbaine(s) sans marqueur sur la carte : à toi de la dénicher, le journal la rappelle)" : "")
        + " : rends-en une pour en chercher d'autres.";
      Core.statut(messageGeneration);
      if ($("volet-journal") && !$("volet-journal").classList.contains("cache")) majJournal();
    } else if (final && bilan === 0 && totalPois > 0) {
      // des POI existent même au dernier rayon, mais les commissions en cours
      // les occupent déjà : inutile d'aller chercher plus loin, rends-en une
      messageGeneration = "Les POI des alentours portent déjà tes commissions en cours : rends-en une pour rouvrir les registres.";
      Core.statut(messageGeneration);
      if ($("volet-journal") && !$("volet-journal").classList.contains("cache")) majJournal();
    } else if (final && bilan === 0) {
      messageGeneration = "Aucun POI de la Guilde trouvé autour de toi, même en élargissant la recherche jusqu'à " + (RAYONS_RECHERCHE[RAYONS_RECHERCHE.length - 1] / 1000) + " km (zone trop sauvage ?). Élargis tes pas, puis réessaie.";
      Core.statut(messageGeneration);
      if ($("volet-journal") && !$("volet-journal").classList.contains("cache")) majJournal();
    }
    // sinon : silence, la cascade continue de fouiller un rayon plus large
    return ajoutees;
  }

  // ------------------------------------------------------------------
  // v0.2.35 : commissions fictives sur les voies piétonnes. Quand les POI
  // réels du monde partagé ne remplissent pas les places à portée de pas,
  // la Guilde plante un piquet le long d'un sentier : la position
  // s'interpole dans la géométrie de la voie (pas seulement aux nœuds),
  // la commission reste plafonnée (PLAFOND_FICTIVES) pour que les POI
  // réels restent majoritaires, et fuit commissions en cours et piquets
  // des marchands (ECART_PIQUET_M). Elle se joue comme un repérage :
  // arrivée sur place, elle se rend d'elle-même.
  // ------------------------------------------------------------------
  function nbFictivesActives() {
    var n = 0;
    for (var i = 0; i < etat.actives.length; i++) {
      if (etat.actives[i].fictive) n++;
    }
    return n;
  }

  function emplacementLibre(lat, lon) {
    for (var i = 0; i < etat.actives.length; i++) {
      var c = etat.actives[i];
      var cibles = c.etapes || (c.poi ? [c.poi] : []);
      for (var k = 0; k < cibles.length; k++) {
        if (Core.distanceMetres(lat, lon, cibles[k].lat, cibles[k].lon) < ECART_PIQUET_M) return false;
      }
    }
    var lieuFaitLibre = etat.dernierLieuFait;
    if (lieuFaitLibre && Array.isArray(lieuFaitLibre.cibles)) {
      // v0.2.40 : le piquet fictif fuit aussi le lieu de la dernière quête rendue
      for (var fk = 0; fk < lieuFaitLibre.cibles.length; fk++) {
        if (Core.distanceMetres(lat, lon, lieuFaitLibre.cibles[fk].lat, lieuFaitLibre.cibles[fk].lon) < ECART_PIQUET_M) return false;
      }
    }
    var ech = echoppeProche(lat, lon);
    if (ech && Core.distanceMetres(lat, lon, ech.lat, ech.lon) < ECART_PIQUET_M) return false;
    var opt = optiqueProche(lat, lon);
    if (opt && Core.distanceMetres(lat, lon, opt.lat, opt.lon) < ECART_PIQUET_M) return false;
    var agaL = agaleonProche(lat, lon); // v0.2.53 : pas de piquet fictif sur le pupitre de l'érudit
    if (agaL && Core.distanceMetres(lat, lon, agaL.lat, agaL.lon) < ECART_PIQUET_M) return false;
    var amb = marchandAmbulantProche(lat, lon);
    if (amb && Core.distanceMetres(lat, lon, amb.lat, amb.lon) < ECART_PIQUET_M) return false;
    return true;
  }

  function poserCommissionVoie(p, palier, rayon) {
    return overpassVoies(p[1], p[0], rayon).then(function (data) {
      var elements = (data && data.elements) || [];
      var candidats = [];
      for (var w = 0; w < elements.length; w++) {
        var g = elements[w].geometry;
        if (!g || g.length < 2) continue;
        var si = Math.floor(Math.random() * (g.length - 1));
        var t = Math.random();
        var a = g[si], b = g[si + 1];
        var lat = a.lat + (b.lat - a.lat) * t;
        var lon = a.lon + (b.lon - a.lon) * t;
        var d = Core.distanceMetres(p[1], p[0], lat, lon);
        if (d < DIST_MIN_FICTIVE_M || d > rayon) continue;
        if (!emplacementLibre(lat, lon)) continue;
        candidats.push({ lat: lat, lon: lon, d: d, cle: "voie-" + elements[w].type + elements[w].id + "-" + si });
        if (candidats.length >= 24) break;
      }
      if (!candidats.length) return 0;
      candidats.sort(function (a, b) { return a.d - b.d; });
      var vise = choisir(candidats.slice(0, FENETRE_PROXIMITE));
      var params = parametresType("balisage", palier);
      var meta = TITRES_TYPES.balisage;
      var c = {
        id: "c" + Date.now() + "-" + Math.floor(Math.random() * 100000),
        type: "balisage",
        palier: palier,
        params: params,
        poi: { id: vise.cle, lat: vise.lat, lon: vise.lon, nom: "bout de sentier" },
        etapes: null,
        etape: 0,
        titre: titreCommission("balisage", params, palier),
        lettre: meta.lettre,
        pnj: meta.pnj,
        xp: XP_PALIERS[palier],
        florins: FL_PALIERS[palier],
        surPlace: false,
        fictive: true
      };
      etat.actives.push(c);
      Core.sauver();
      majMarqueurs();
      if ($("volet-journal") && !$("volet-journal").classList.contains("cache")) majJournal();
      Core.statut("La Guilde plante un piquet au bout d'un sentier : « " + c.titre + " » rejoint tes commissions.");
      return 1;
    }).catch(function () { return 0; });
  }

  // ------------------------------------------------------------------
  // Marqueurs sur la carte
  // ------------------------------------------------------------------
  function cibleCommission(c) {
    if (c.type === "itineraire") return c.etapes[Math.min(c.etape, c.etapes.length - 1)];
    return c.poi;
  }

  function majMarqueurs() {
    var carte = Core.carte();
    if (!carte || !carte.getSource("commissions")) return;
    var features = [];
    for (var i = 0; i < etat.actives.length; i++) {
      var c = etat.actives[i];
      var cible = cibleCommission(c);
      if (!cible) continue;
      features.push({
        type: "Feature",
        geometry: { type: "Point", coordinates: [cible.lon, cible.lat] },
        properties: { role: "commission", lettre: c.lettre, titre: c.titre }
      });
    }
    var rv = rendezVousActif();
    if (rv) {
      features.push({
        type: "Feature",
        geometry: { type: "Point", coordinates: [rv.lon, rv.lat] },
        properties: { role: "histoire", lettre: "H", titre: "Rendez-vous de la Guilde" }
      });
    }
    // L'échoppe de Capucine Rey : un lieu à trouver en marchant, pas un bouton
    var pEch = Core.position();
    if (!pEch && carte.getCenter) pEch = [carte.getCenter().lng, carte.getCenter().lat];
    if (pEch) {
      var ech = echoppeProche(pEch[1], pEch[0]);
      features.push({
        type: "Feature",
        geometry: { type: "Point", coordinates: [ech.lon, ech.lat] },
        properties: { role: "capucine", lettre: "C", titre: "Échoppe de Capucine Rey" }
      });
      var opt = optiqueProche(pEch[1], pEch[0]);
      features.push({
        type: "Feature",
        geometry: { type: "Point", coordinates: [opt.lon, opt.lat] },
        properties: { role: "barnabe", lettre: "O", titre: "Optique de Barnabé Rouquin" }
      });
      // v0.2.53 : le pupitre d'Agaléon le jeune, érudit de la Guilde.
      var agaM = agaleonProche(pEch[1], pEch[0]);
      features.push({
        type: "Feature",
        geometry: { type: "Point", coordinates: [agaM.lon, agaM.lat] },
        properties: { role: "agaleon", lettre: "É", titre: "Pupitre d'Agaléon le jeune" }
      });
      // v0.2.59 : la graineterie de Timothée Sauvage, grainetier de la
      // Guilde : elle ne pousse qu'au second livre.
      if (livreOuvert(2)) {
        var sauM = graineterieProche(pEch[1], pEch[0]);
        features.push({
          type: "Feature",
          geometry: { type: "Point", coordinates: [sauM.lon, sauM.lat] },
          properties: { role: "sauvage", lettre: "G", titre: "Graineterie de Timothée Sauvage" }
        });
      }
      var amb = marchandAmbulantProche(pEch[1], pEch[0]);
      if (amb) {
        features.push({
          type: "Feature",
          geometry: { type: "Point", coordinates: [amb.lon, amb.lat] },
          properties: { role: "ambulant", lettre: "$", titre: amb.nom }
        });
      }
    }
    // v0.2.49 : la carte de la végétation. Les stations référencées par
    // le Cabinet se dressent en pastilles ✿, plafonnées aux
    // MAX_AFFICHAGE_STATIONS plus récentes (le papier n'est pas un
    // herbier de conservation, et la carte reste lisible).
    if (NAT && NAT.disponible && NAT.disponible() &&
        typeof NAT.referencements === "function") {
      var stations = NAT.referencements();
      var plafond = (typeof NAT.MAX_AFFICHAGE_STATIONS === "number")
        ? NAT.MAX_AFFICHAGE_STATIONS : 300;
      if (stations.length > plafond) {
        stations = stations.slice(stations.length - plafond);
      }
      for (var s = 0; s < stations.length; s++) {
        var st = stations[s];
        features.push({
          type: "Feature",
          geometry: { type: "Point", coordinates: [st.lon, st.lat] },
          properties: { role: "plante", lettre: "✿", titre: "Station botanique : " + st.nom }
        });
      }
    }
    // v0.2.87 : la carte des fresques urbaines. Chaque graffiti rendu
    // à la Guilde se dresse là où il a été photographié : pastille
    // ✎, naturellement plafonnée au carnet (douze pages au plus) ;
    // une même fresque reprise garde la pastille la plus récente
    // (à moins de 25 m, la plus vieille ne se redessine pas).
    if (CARN && typeof CARN.fresquesCartographiees === "function") {
      var fresquesVraies = CARN.fresquesCartographiees();
      var gardeFresques = [];
      for (var fv = fresquesVraies.length - 1; fv >= 0; fv--) {
        var fr = fresquesVraies[fv];
        var tropPresF = false;
        for (var gw = 0; gw < gardeFresques.length; gw++) {
          var gf = gardeFresques[gw];
          if (Core.distanceMetres(fr.lat, fr.lon, gf.lat, gf.lon) < 25) {
            tropPresF = true;
            break;
          }
        }
        if (!tropPresF) gardeFresques.push(fr);
      }
      for (var fa = gardeFresques.length - 1; fa >= 0; fa--) {
        var laFresque = gardeFresques[fa];
        features.push({
          type: "Feature",
          geometry: { type: "Point", coordinates: [laFresque.lon, laFresque.lat] },
          properties: { role: "fresque", lettre: "✎", titre: "Fresque urbaine : " + (laFresque.titre || "sans titre") }
        });
      }
    }
    // Les marqueurs ne dévoilent pas de terrain : des points posés sur le papier
    // vierge, c'est tout. Lire le terrain autour d'eux reste le travail des jambes.
    carte.getSource("commissions").setData({ type: "FeatureCollection", features: features });
    majTrouvailles();
  }

  function rendezVousActif() {
    if (etat.chapitre > H.CHAPITRES.length) return null;
    var ch = H.CHAPITRES[etat.chapitre - 1];
    if (!etat.lettreLue) return null;
    if (ch.type === "itineraire" && etat.itineraire && etat.itineraire.etapes.length) {
      return etat.itineraire.etapes[Math.min(etat.itineraire.etape, etat.itineraire.etapes.length - 1)];
    }
    return etat.rendezVous;
  }

  // ------------------------------------------------------------------
  // Proximité (sur chaque fix GPS)
  // ------------------------------------------------------------------
  // ------------------------------------------------------------------
  // Pop des PNJ des chemins (v0.2.27) : à portée de voix (150 m), chaque
  // marchand salue l'arpenteur une fois par approche : un carton ouvre
  // son dialogue, un bouton mène à son commerce, « Plus tard » passe son
  // chemin. Le salut se réarme dès qu'aucun PNJ n'est plus à portée.
  // ------------------------------------------------------------------
  var REPLIQUES_PNJ = {
    capucine: "Tiens, un arpenteur ! Ta bourse et moi allons bien nous entendre : entre donc, ça sent la chandelle et l'encre fraîche.",
    barnabe: "Approche de l'œil, arpenteur ! Mes instruments voient plus loin que tes jambes ne marchent : viens choisir ton matériel.",
    ambulant: "Voilà de la poussière qui marche ! Ouvre ma besace : consommables, élément mystère, et je rachète ton sac au passage.",
    agaleon: "Un cartographe ! Parfait : je collectionne les faits de cartes et les énigmes qui font réfléchir. Lequel des deux te tente ?",
    sauvage: "Des mains de botaniste, arpenteur ! Mes outils font pousser les carnets et les palettes : entre, ça sent la sève et le cuir neuf."
  };

  function ouvrirPopPnj(pnj) {
    etat.pnjSalue[pnj.cle] = true;
    var corps = $("corps-pnj");
    if (!corps) return;
    corps.textContent = "";
    var entete = document.createElement("div");
    entete.className = "pnj-bande";
    entete.innerHTML = '<span class="pnj-emoji">' + pnj.emoji + '</span><div><strong>' + pnj.nom + '</strong><br><em>' + pnj.role + '</em></div>';
    corps.appendChild(entete);
    var replique = document.createElement("p");
    replique.className = "pnj-replique";
    replique.textContent = "« " + (REPLIQUES_PNJ[pnj.cle] || "Salut, arpenteur des chemins.") + " »";
    corps.appendChild(replique);
    var actions = document.createElement("div");
    actions.className = "mini-jeu-actions";
    var btnCommerce = document.createElement("button");
    btnCommerce.type = "button";
    btnCommerce.className = "btn-principal";
    btnCommerce.textContent = pnj.bouton;
    btnCommerce.addEventListener("click", pnj.ouvrir);
    actions.appendChild(btnCommerce);
    var btnPlusTard = document.createElement("button");
    btnPlusTard.type = "button";
    btnPlusTard.className = "btn-secondaire";
    btnPlusTard.textContent = "Plus tard";
    btnPlusTard.addEventListener("click", fermerVolets);
    actions.appendChild(btnPlusTard);
    corps.appendChild(actions);
    afficherVolet("volet-pnj");
  }

  // ------------------------------------------------------------------
  // v0.2.53 : Agaléon le jeune, érudit de la Guilde. Son pupitre se
  // dresse à portée de marche ; son carton compte trois boutons : un
  // fait de cartographie (jamais deux fois le même avant le tour
  // complet de sa banque), ses énigmes de savoir (deux à la fois, elles
  // ne prennent pas les places des commissions de la Guilde), et
  // « Plus tard ».
  // ------------------------------------------------------------------
  function enteteAgaleon(corps) {
    var pnj = H.PNJ.agaleon || { nom: "Agaléon le jeune", emoji: "📖", role: "Érudit de la Guilde" };
    var entete = document.createElement("div");
    entete.className = "pnj-bande";
    entete.innerHTML = '<span class="pnj-emoji">' + pnj.emoji + '</span><div><strong>' + pnj.nom + '</strong><br><em>' + pnj.role + '</em></div>';
    corps.appendChild(entete);
  }

  function ouvrirPopAgaleon() {
    etat.pnjSalue.agaleon = true;
    var corps = $("corps-pnj");
    if (!corps) return;
    corps.textContent = "";
    enteteAgaleon(corps);
    var replique = document.createElement("p");
    replique.className = "pnj-replique";
    replique.textContent = "« " + (REPLIQUES_PNJ.agaleon || "Salut, arpenteur des chemins.") + " »";
    corps.appendChild(replique);
    var actions = document.createElement("div");
    actions.className = "mini-jeu-actions";
    var btnFait = document.createElement("button");
    btnFait.type = "button";
    btnFait.className = "btn-principal";
    btnFait.textContent = "📜 Un fait de cartographie";
    btnFait.addEventListener("click", raconteFaitAgaleon);
    actions.appendChild(btnFait);
    var btnQuetes = document.createElement("button");
    btnQuetes.type = "button";
    btnQuetes.className = "btn-principal";
    btnQuetes.textContent = "🎓 Les quêtes de savoir";
    btnQuetes.addEventListener("click", proposerQuetesAgaleon);
    actions.appendChild(btnQuetes);
    var btnTard = document.createElement("button");
    btnTard.type = "button";
    btnTard.className = "btn-secondaire";
    btnTard.textContent = "Plus tard";
    btnTard.addEventListener("click", fermerVolets);
    actions.appendChild(btnTard);
    corps.appendChild(actions);
    afficherVolet("volet-pnj");
  }

  // Un fait de cartographie par rencontre : l'index persiste (agaleonFait),
  // la banque se referme quand tout a été raconté, puis recommence.
  function raconteFaitAgaleon() {
    var faits = (H.AGALEON_FAITS && H.AGALEON_FAITS.length) ? H.AGALEON_FAITS : [];
    var fait = faits.length ? faits[etat.agaleonFait % faits.length] : "Toute carte ment un peu : c'est le prix de la lisibilité.";
    if (faits.length) etat.agaleonFait = (etat.agaleonFait + 1) % faits.length;
    Core.sauver();
    var corps = $("corps-pnj");
    if (!corps) return;
    corps.textContent = "";
    enteteAgaleon(corps);
    var paragraphe = document.createElement("p");
    paragraphe.className = "pnj-replique";
    paragraphe.textContent = "« " + fait + " »";
    corps.appendChild(paragraphe);
    var actions = document.createElement("div");
    actions.className = "mini-jeu-actions";
    var btnAutre = document.createElement("button");
    btnAutre.type = "button";
    btnAutre.className = "btn-principal";
    btnAutre.textContent = "🗣 Un autre fait";
    btnAutre.addEventListener("click", raconteFaitAgaleon);
    actions.appendChild(btnAutre);
    var btnQuetes = document.createElement("button");
    btnQuetes.type = "button";
    btnQuetes.className = "btn-principal";
    btnQuetes.textContent = "🎓 Les quêtes de savoir";
    btnQuetes.addEventListener("click", proposerQuetesAgaleon);
    actions.appendChild(btnQuetes);
    var btnTard = document.createElement("button");
    btnTard.type = "button";
    btnTard.className = "btn-secondaire";
    btnTard.textContent = "Plus tard";
    btnTard.addEventListener("click", fermerVolets);
    actions.appendChild(btnTard);
    corps.appendChild(actions);
    afficherVolet("volet-pnj");
  }

  // Les énigmes de savoir d'Agaléon : deux à la fois, poussées hors de la
  // génération des commissions de la Guilde (elles ne prennent pas de
  // place), jouées depuis le Journal ou en reparlant à l'érudit.
  function nbSavoirActives() {
    var n = 0;
    for (var i = 0; i < etat.actives.length; i++) {
      if (etat.actives[i].type === "savoir") n++;
    }
    return n;
  }

  function proposerQuetesAgaleon() {
    if (nbSavoirActives() >= 2) {
      Core.statut("Agaléon le jeune n'a que deux énigmes à la fois : déchiffre celles que tu portes, il t'en confiera d'autres.");
      return;
    }
    var palier = palierCourant();
    var params = parametresType("savoir", palier);
    var c = {
      id: "s" + Date.now() + "-" + Math.floor(Math.random() * 100000),
      type: "savoir",
      palier: palier,
      params: params,
      poi: null,
      etapes: null,
      etape: 0,
      titre: titreCommission("savoir", params, palier),
      lettre: "É",
      pnj: "agaleon",
      xp: XP_PALIERS[palier],
      florins: FL_PALIERS[palier],
      surPlace: false
    };
    etat.actives.push(c);
    Core.sauver();
    majMarqueurs();
    if ($("volet-journal") && !$("volet-journal").classList.contains("cache")) majJournal();
    Core.statut("Agaléon te confie une énigme de savoir : « " + c.titre + " ». Elle t'attend au Journal (📜).");
  }

  // v0.2.30 : un clic sur le marqueur de Capucine ou de Barnabé ouvre le
  // carton de dialogue du marchand, sans attendre le salut de l'approche
  // (le pop de salut reste une fois par passage à l'approche). Le bouton
  // du carton mène à son commerce, la garde de distance est inchangée.
  function ouvrirPopMarqueur(role) {
    var pnj = null;
    if (role === "capucine") {
      pnj = { cle: "capucine", nom: "Capucine Rey", emoji: "🕯", role: "Fournisseuse de la Guilde", bouton: "Entrer dans l'échoppe", ouvrir: ouvrirBoutique };
    } else if (role === "barnabe") {
      pnj = { cle: "barnabe", nom: "Barnabé Rouquin", emoji: "🔭", role: "Opticien de la Guilde", bouton: "Entrer dans l'optique", ouvrir: ouvrirOptique };
    } else if (role === "agaleon") {
      // v0.2.53 : le pupitre d'Agaléon ouvre son propre carton (trois boutons)
      ouvrirPopAgaleon();
      return true;
    } else if (role === "sauvage") {
      // v0.2.59 : la graineterie ne salue qu'au second livre
      if (!livreOuvert(2)) return false;
      pnj = { cle: "sauvage", nom: "Timothée Sauvage", emoji: "🌱", role: "Grainetier de la Guilde", bouton: "Entrer dans la graineterie", ouvrir: ouvrirGraineterie };
    } else {
      return false;
    }
    ouvrirPopPnj(pnj);
    return true;
  }

  // Les PNJ à portée de voix, puis le pop : une seule salutation par PNJ
  // et par approche, jamais par-dessus un volet déjà ouvert.
  function verifierPnj(lat, lon) {
    var pnjs = [];
    var ech = echoppeProche(lat, lon);
    if (Core.distanceMetres(lat, lon, ech.lat, ech.lon) <= ECHOPPE_TOLERANCE_M) {
      pnjs.push({ cle: "capucine", nom: "Capucine Rey", emoji: "🕯", role: "Fournisseuse de la Guilde", bouton: "Entrer dans l'échoppe", ouvrir: ouvrirBoutique });
    }
    var opt = optiqueProche(lat, lon);
    if (Core.distanceMetres(lat, lon, opt.lat, opt.lon) <= ECHOPPE_TOLERANCE_M) {
      pnjs.push({ cle: "barnabe", nom: "Barnabé Rouquin", emoji: "🔭", role: "Opticien de la Guilde", bouton: "Entrer dans l'optique", ouvrir: ouvrirOptique });
    }
    var amb = marchandAmbulantProche(lat, lon);
    if (amb && Core.distanceMetres(lat, lon, amb.lat, amb.lon) <= ECHOPPE_TOLERANCE_M) {
      pnjs.push({ cle: "ambulant", nom: amb.nom, emoji: "🎒", role: "Colporteur des chemins", bouton: "Ouvrir la besace", ouvrir: ouvrirColporteur });
    }
    var aga = agaleonProche(lat, lon);
    if (Core.distanceMetres(lat, lon, aga.lat, aga.lon) <= ECHOPPE_TOLERANCE_M) {
      pnjs.push({ cle: "agaleon", salon: true }); // v0.2.53 : carton propre de l'érudit
    }
    // v0.2.59 : la graineterie de Timothée Sauvage ne salue qu'au second livre.
    if (livreOuvert(2)) {
      var sau = graineterieProche(lat, lon);
      if (Core.distanceMetres(lat, lon, sau.lat, sau.lon) <= ECHOPPE_TOLERANCE_M) {
        pnjs.push({ cle: "sauvage", nom: "Timothée Sauvage", emoji: "🌱", role: "Grainetier de la Guilde", bouton: "Entrer dans la graineterie", ouvrir: ouvrirGraineterie });
      }
    }
    if (!pnjs.length) {
      etat.pnjSalue = {}; // plus personne à portée : les saluts se réarment
      return false;
    }
    var voile = $("voile");
    if (voile && !voile.classList.contains("cache")) return false; // un volet est déjà ouvert
    for (var i = 0; i < pnjs.length; i++) {
      if (etat.pnjSalue[pnjs[i].cle]) continue;
      if (pnjs[i].salon) { ouvrirPopAgaleon(); return true; }
      ouvrirPopPnj(pnjs[i]);
      return true;
    }
    return false;
  }

  function surFix(lat, lon) {
    var changements = false;

    // Trophées retenus par un sac plein : la première place libre les accueille
    if (reprendreTropheesAttente()) changements = true;

    // commissions actives
    for (var i = etat.actives.length - 1; i >= 0; i--) {
      var c = etat.actives[i];
      if (etat.actives.indexOf(c) === -1) continue;
      if (c.type === "graffiti") continue; // pas de lieu : elle se joue ou tu trouves un graffiti
      if (c.type === "herbier") continue; // v0.2.46 : pas de lieu non plus : la plante se cueille où elle pousse
      if (c.type === "croquisBotanique") continue; // v0.2.52 : pas de lieu non plus : la plante se dessine où elle pousse
      if (c.type === "savoir") continue; // v0.2.53 : l'énigme d'Agaléon non plus : elle se déchiffre au Journal
      if (c.type === "reperage" || c.type === "balisage") {
        var d = Core.distanceMetres(lat, lon, c.poi.lat, c.poi.lon);
        if (d <= RAYON_ACTIVATION_M) {
          terminerCommission(c);
          changements = true;
        }
        continue;
      }
      if (c.type === "itineraire") {
        var cible = c.etapes[c.etape];
        var di = Core.distanceMetres(lat, lon, cible.lat, cible.lon);
        if (di <= RAYON_ACTIVATION_M) {
          c.etape++;
          if (c.etape >= c.etapes.length) {
            Core.statut("Dernière étape atteinte !");
            terminerCommission(c);
          } else {
            Core.statut("Étape " + c.etape + "/" + c.etapes.length + " validée. Encre sèche, cap sur la suivante.");
            Core.sauver();
            majMarqueurs();
            if (trace && trace.ref === c.id) tracerItineraire(c.id, c.etapes[c.etape]);
          }
          changements = true;
        }
        continue;
      }
      if (!c.surPlace) {
        var dj = Core.distanceMetres(lat, lon, c.poi.lat, c.poi.lon);
        if (dj <= RAYON_ACTIVATION_M) {
          c.surPlace = true;
          Core.sauver();
          // v0.2.61 : un mini-jeu en cours ne se referme plus : la fiche
          // attend sagement au Journal (📜), elle s'y rouvre désormais.
          if (miniJeuOccupe()) {
            Core.statut("Sur place pour « " + c.titre + " » : achève ton mini-jeu, sa fiche t'attend au Journal (📜).");
          } else {
            ouvrirFicheCommission(c);
          }
          changements = true;
        }
      }
    }

    // histoire
    var ch = chapitreCourant();
    if (ch && etat.lettreLue) {
      if (ch.type === "itineraire" && etat.itineraire) {
        var it = etat.itineraire;
        var cibleH = it.etapes[it.etape];
        var dih = Core.distanceMetres(lat, lon, cibleH.lat, cibleH.lon);
        if (dih <= RAYON_ACTIVATION_M) {
          it.etape++;
          if (it.etape >= it.etapes.length) {
            terminerChapitre(ch);
          } else {
            Core.statut("Étape " + (it.etape + 1) + "/" + it.etapes.length + " des pas de Théodore validée.");
            Core.sauver();
            majMarqueurs();
            if (trace && trace.ref === "histoire") tracerItineraire("histoire", it.etapes[it.etape]);
          }
          changements = true;
        }
      } else if (ch.type !== "itineraire") {
        var rv = etat.rendezVous;
        if (rv && !etat.chapitreSurPlace) {
          var dr = Core.distanceMetres(lat, lon, rv.lat, rv.lon);
          if (dr <= RAYON_ACTIVATION_M) {
            etat.chapitreSurPlace = true;
            Core.sauver();
            // v0.2.61 : idem côté récit, le dialogue attend au Journal.
            if (miniJeuOccupe()) {
              Core.statut("Le rendez-vous du chapitre est atteint : achève ton mini-jeu, le dialogue t'attend au Journal (📜).");
            } else {
              ouvrirDialogueHistoire();
            }
            changements = true;
          }
        }
      }
    }
    // Échoppe de Capucine : une annonce à l'approche, le négoce attend sur place
    var echP = echoppeProche(lat, lon);
    if (echP) {
      var dEch = Core.distanceMetres(lat, lon, echP.lat, echP.lon);
      if (dEch <= RAYON_ACTIVATION_M) {
        if (!presEchoppeAnnonce) {
          presEchoppeAnnonce = true;
          Core.statut("L'échoppe de Capucine Rey est là : entre y faire négoce.");
        }
      } else {
        presEchoppeAnnonce = false;
      }
    }
    // Optique de Barnabé Rouquin : même annonce à l'approche, son propre réarmement
    var optP = optiqueProche(lat, lon);
    if (optP) {
      var dOpt = Core.distanceMetres(lat, lon, optP.lat, optP.lon);
      if (dOpt <= RAYON_ACTIVATION_M) {
        if (!presOptiqueAnnonce) {
          presOptiqueAnnonce = true;
          Core.statut("L'optique de Barnabé Rouquin est là : entre y choisir tes instruments.");
        }
      } else {
        presOptiqueAnnonce = false;
      }
    }
    // v0.2.59 : la graineterie de Timothée Sauvage, même annonce à
    // l'approche, seulement au second livre.
    if (livreOuvert(2)) {
      var sauP = graineterieProche(lat, lon);
      var dSau = Core.distanceMetres(lat, lon, sauP.lat, sauP.lon);
      if (dSau <= RAYON_ACTIVATION_M) {
        if (!presGraineterieAnnonce) {
          presGraineterieAnnonce = true;
          Core.statut("La graineterie de Timothée Sauvage est là : entre y choisir tes outils de botanique.");
        }
      } else {
        presGraineterieAnnonce = false;
      }
    }
    // PNJ des chemins (v0.2.27) : à portée de voix, le premier marchand
    // non salué de l'approche ouvre son dialogue et son commerce.
    verifierPnj(lat, lon);

    // Changement de secteur : le marqueur de l'échoppe suit l'arpenteur
    var secteurCourant = Math.floor(lat / ECHOPPE_DLAT) + "|" + Math.floor(lon / ECHOPPE_DLON);
    if (secteurCourant !== secteurEchoppeAffiche) {
      secteurEchoppeAffiche = secteurCourant;
      majMarqueurs();
    }
    // trouvailles de l'Atlas (ramassage à l'approche, en dernier pour que
    // le message de trouvaille reste affiché)
    if (ramasserTrouvailles(lat, lon)) changements = true;

    if (changements && $("volet-journal") && !$("volet-journal").classList.contains("cache")) majJournal();
  }

  function surMoveend() {
    var p = Core.position();
    if (!p) return;
    majTrouvailles(); // les trouvailles suivent la fenêtre de la carte
    if (etat.actives.length - nbSavoirActives() >= nbPlacesCommissions()) return;
    if (dernierePosGeneration) {
      var d = Core.distanceMetres(p[1], p[0], dernierePosGeneration[1], dernierePosGeneration[0]);
      if (d < 500) return;
    }
    generer(false);
  }

  // ------------------------------------------------------------------
  // Fiche d'une commission (sur place)
  // ------------------------------------------------------------------
  function ouvrirFicheCommission(c) {
    var pnj = H.PNJ[c.pnj];
    var corps = $("corps-commission");
    corps.textContent = "";
    var entete = document.createElement("div");
    entete.className = "pnj-bande";
    entete.innerHTML = '<span class="pnj-emoji">' + pnj.emoji + '</span><div><strong>' + pnj.nom + '</strong><br><em>' + pnj.role + '</em></div>';
    corps.appendChild(entete);
    var replique = document.createElement("p");
    replique.className = "pnj-replique";
    replique.textContent = "« " + choisir(pnj.salutations) + " »";
    corps.appendChild(replique);
    var titre = document.createElement("h3");
    titre.textContent = c.titre;
    corps.appendChild(titre);
    var consigne = document.createElement("p");
    consigne.textContent = consigneType(c);
    corps.appendChild(consigne);
    var gain = document.createElement("p");
    gain.className = "mini-jeu-note";
    gain.textContent = "Récompense : " + c.xp + " XP et " + c.florins + " florins.";
    corps.appendChild(gain);
    var actions = document.createElement("div");
    actions.className = "mini-jeu-actions";
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "btn-principal";
    btn.textContent = "Commencer la commission";
    btn.addEventListener("click", function () {
      lancerMiniJeu(c, null);
    });
    actions.appendChild(btn);
    corps.appendChild(actions);
    afficherVolet("volet-commission");
  }

  function consigneType(c) {
    switch (c.type) {
      case "grimoire": return "Assieds-toi et remplis la grille du grimoire.";
      case "carteDechiree": return "Reconstitue la carte en échangeant les fragments.";
      case "messageChiffre": return "Déchiffre le message et tape la réponse.";
      case "croquis": return "Prends une photo du paysage et croque ses contours.";
      case "itineraire": return "Suis les étapes : l'arrivée sur place valide chacune.";
      case "reperage": return "Arrive sur place, le repère se confirme de lui-même.";
      case "graffiti": return "Débusque un graffiti (en ville, ils sont à chaque coin), photographie-le et reproduis-le au doigt.";
      case "herbier": return "Photographie une plante que ton herbier ne connaît pas encore : le Cabinet du naturaliste la nomme (Pl@ntNet, ou sur parole sans lettre de créance), la planche se presse, la commission se rend.";
      case "croquisBotanique": return "Photographie une plante, puis décalque-la à l'encre : Hortense la Botaniste en chef accroche la planche dessinée au carnet (onglet 🌱 Botaniste).";
      case "savoir": return "Déchiffre l'énigme de savoir d'Agaléon le jeune : la réponse se tape au clavier, elle vaut XP et florins (trophée Encre d'étude).";
      case "balisage": return "Arrive au bout du sentier : le piquet de la Guilde se plante de lui-même.";
      default: return "";
    }
  }

  // v0.2.50 : la page réussie se colle dans le Carnet de croquis
  // (carnet.js). Les croquis vont à l'onglet Paysagiste, les fresques à
  // Street-artiste ; l'onglet Botaniste attend la commission d'Hortense
  // (livre 2). Carnet plein : la Guilde le dit, l'arpenteur déchire.
  function collerAuCarnet(c, capture, score, dessin) {
    if (!capture) return;
    if (!c || (c.type !== "croquis" && c.type !== "graffiti" && c.type !== "croquisBotanique")) return;
    if (!CARN || typeof CARN.ajouterDessin !== "function") return;
    // v0.2.52 : la planche d'Hortense rejoint l'onglet 🌱 Botaniste
    var onglet = (c.type === "graffiti") ? "streetArtiste" : (c.type === "croquisBotanique" ? "botaniste" : "paysagiste");
    // v0.2.87 : la fresque se CARTOGRAPHIE. Le graffiti se dresse là
    // où l'arpenteur le photographie : sa position au moment du rendu
    // (Core.position vient en [lon, lat]) voyage avec la page, et la
    // pastille ✎ se dresse sur la carte comme les stations ✿ du
    // Cabinet. Sans position (GPS muet), la page se colle sans
    // pastille : l'art reste, le repère attend.
    var position = null;
    if (c.type === "graffiti" && Core && typeof Core.position === "function") {
      try {
        var pos = Core.position();
        if (pos && typeof pos[0] === "number" && typeof pos[1] === "number") {
          position = { lon: pos[0], lat: pos[1] };
        }
      } catch (e) {
        position = null;
      }
    }
    var res = CARN.ajouterDessin(onglet, capture, c.titre, score, position, dessin); // v0.2.91 : le dessin seul suit, le carnet masquera la photo
    if (!res.colle && res.raison === "plein" && Core && typeof Core.statut === "function") {
      var nomOnglet = (c.type === "graffiti") ? "Street-artiste" : (c.type === "croquisBotanique" ? "Botaniste" : "Paysagiste");
      Core.statut("Le carnet de croquis (" + nomOnglet + ") est plein : déchire une page pour en libérer une.");
    }
    if (res.colle && position) {
      majMarqueurs();   // v0.2.87 : la pastille ✎ se dresse tout de suite
    }
  }

  function lancerMiniJeu(c, messageEchec) {
    var conteneur = $("mini-jeu-conteneur");
    var retour = $("mini-jeu-titre");
    retour.textContent = c.titre;
    conteneur.textContent = "";
    var ecran = document.createElement("div");
    conteneur.appendChild(ecran);
    if (messageEchec) {
      var note = document.createElement("p");
      note.className = "mini-jeu-retour";
      note.textContent = messageEchec;
      conteneur.appendChild(note);
    }
    afficherVolet("volet-mini-jeu");
    miniJeuOuvertPour = c.id; // v0.2.61 : ce mini-jeu occupe le volet
    var fin = function (reussi, score, capture, dessin) {
      if (reussi) {
        collerAuCarnet(c, capture, score, dessin); // v0.2.50 : la page réussie rejoint le carnet (v0.2.91 : le dessin seul suit)
        terminerCommission(c, score);
      } else {
        // Verdict manqué en carton (v0.2.20) : la mission n'est pas
        // consommée, le mini-jeu se relance, l'arpenteur retente
        if (Core && typeof Core.celebrer === "function") {
          var texteEchec;
          if ((c.type === "croquis" || c.type === "graffiti" || c.type === "croquisBotanique") && score !== undefined) {
            texteEchec = "Rendu à " + score + " % (seuil : " + c.params.seuil + " %). Retente, arpenteur.";
          } else {
            texteEchec = "La Guilde attend mieux : retente, arpenteur.";
          }
          Core.celebrer("Mission échouée", texteEchec, true);
        }
        var pnj = H.PNJ[c.pnj];
        lancerMiniJeu(c, pnj.nom + " : « " + pnj.encouragement + " »");
      }
    };
    switch (c.type) {
      case "grimoire":
        MJ.grimoire(ecran, c.params.taille, fin);
        break;
      case "carteDechiree":
        MJ.carteDechiree(ecran, c.params.taille, fin);
        break;
      case "messageChiffre":
        MJ.messageChiffre(ecran, c.params.palier, c.params.enigme, fin);
        break;
      case "croquis":
        MJ.croquis(ecran, c.params.seuil, fin);
        break;
      case "graffiti":
        MJ.graffiti(ecran, c.params.seuil, fin);
        break;
      case "herbier":
        // v0.2.46 : le Cabinet du naturaliste vit sa vie (naturaliste.js),
        // ici la commission lui confie l'écran et le verdict
        if (NAT && typeof NAT.herbiere === "function") NAT.herbiere(ecran, fin);
        else fin(false, 0);
        break;
      case "croquisBotanique":
        // v0.2.52 : la planche d'Hortense. Même moteur de croquis, la
        // photo cadre une plante, l'encre la décalque pour le carnet.
        if (MJ && typeof MJ.croquisBotanique === "function") MJ.croquisBotanique(ecran, c.params.seuil, fin);
        else fin(false, 0);
        break;
      case "savoir":
        // v0.2.53 : l'énigme de savoir d'Agaléon, même moteur que le
        // Message chiffré (la réponse se tape au clavier).
        if (MJ && typeof MJ.messageChiffre === "function") MJ.messageChiffre(ecran, c.palier, c.params.enigme, fin);
        else fin(false, 0);
        break;
      default:
        fin(false, 0);
    }
  }

  function consigner(titre, xp, florins) {
    etat.historique.push({ titre: titre, xp: xp, florins: florins, quand: Date.now() });
    if (etat.historique.length > 60) etat.historique.splice(0, etat.historique.length - 60);
  }

  function terminerCommission(c, score) {
    var index = etat.actives.indexOf(c);
    if (index !== -1) etat.actives.splice(index, 1);
    // v0.2.40 : la quête rendue marque ses lieux : la génération qui suit ne
    // se posera pas directement au même endroit (repli si rien d'autre).
    var ciblesFaites = [];
    if (c.poi) ciblesFaites.push({ id: c.poi.id, lat: c.poi.lat, lon: c.poi.lon });
    if (c.etapes) {
      for (var cf = 0; cf < c.etapes.length; cf++) ciblesFaites.push({ id: c.etapes[cf].id, lat: c.etapes[cf].lat, lon: c.etapes[cf].lon });
    }
    if (ciblesFaites.length) etat.dernierLieuFait = { cibles: ciblesFaites };
    if (trace && trace.ref === c.id) {
      effacerItineraire();
      messageItineraire = "Destination atteinte : itinéraire effacé de la carte.";
    }
    etat.faites++;
    // v0.2.85 : l'expédition de l'alliance compte la quête rendue, si
    // une expédition du bon métier est en cours (les commissions de
    // botanique comptent naturaliste, les autres cartographe) ; garde
    // défensive si le volet Alliance manque.
    if (window.ALLIANCE && typeof window.ALLIANCE.annoncerQuete === "function") {
      window.ALLIANCE.annoncerQuete((c.type === "herbier" || c.type === "croquisBotanique") ? "naturaliste" : "cartographe");
    }
    var pnj = H.PNJ[c.pnj];
    var xpGagne = c.xp;
    var galette = etat.bonusXp > 0;
    if (galette) {
      xpGagne = c.xp * 2;
      etat.bonusXp = 0;
    }
    // v0.2.59 : le Sécateur d'argent de la graineterie taille la prime
    // des commissions de botanique : la Guilde verse 50 % de florins de
    // plus à qui le porte (herbier et croquis botanique).
    var flGagne = c.florins;
    var secateur = possedeArticle("secateur") && (c.type === "herbier" || c.type === "croquisBotanique");
    if (secateur) flGagne += Math.round(c.florins * 0.5);
    Core.ajouterXp(xpGagne);
    Core.ajouterFlorins(flGagne);
    consigner(c.titre, xpGagne, flGagne);
    var objet = OBJETS_COMMISSION[c.type];
    var tropheEnAttente = false;
    if (objet) {
      if (sacPeutAccueillir(objet.nom)) {
        etat.inventaire.push({ nom: objet.nom, emoji: objet.emoji, valeur: objet.valeur, quand: Date.now() });
      } else {
        // Sac plein : le PNJ conserve le trophée sur son bureau ; il rejoindra
        // le sac à la première place libre. Rien ne se perd.
        tropheEnAttente = true;
        etat.tropheesEnAttente.push({ nom: objet.nom, emoji: objet.emoji, valeur: objet.valeur, quand: Date.now() });
      }
    }
    Core.statut("Commission rendue" + (score !== undefined && score !== 100 ? " (" + score + " %)" : "") + " : " + choisir(pnj.felicitations) + " +" + xpGagne + " XP, +" + flGagne + " fl." +
      (galette ? " · la galette a doublé les XP" : "") +
      (secateur ? " · le sécateur d'argent a taillé la prime : +" + Math.round(c.florins * 0.5) + " fl" : "") +
      (objet ? (tropheEnAttente ? " · ton sac déborde : " + objet.nom + " " + objet.emoji + " attendra une place libre chez " + pnj.nom + "." : " · " + objet.nom + " " + objet.emoji + " glissé dans ton sac !") : ""));
    // Le verdict en carton parchemin (v0.2.20) : réussite et son détail,
    // pourcentage du rendu compris quand le mini-jeu en mesure un
    if (Core && typeof Core.celebrer === "function") {
      var detail;
      if ((c.type === "croquis" || c.type === "graffiti") && score !== undefined) {
        detail = "Rendu à " + score + " % (seuil : " + c.params.seuil + " %). +" + xpGagne + " XP, +" + flGagne + " fl.";
      } else {
        detail = "+" + xpGagne + " XP, +" + flGagne + " fl.";
      }
      if (galette) detail += " 🥖 La galette a doublé les XP !";
      if (secateur) detail += " 🌿 Le sécateur d'argent a taillé la prime !";
      if (objet && !tropheEnAttente) detail += " " + objet.emoji + " " + objet.nom + " glissé dans ton sac !";
      Core.celebrer("Mission réussie !", detail);
    }
    Core.sauver();
    majMarqueurs();
    fermerVoletsSaufMiniJeu(c.id); // v0.2.61 : le mini-jeu d'une autre quête garde son volet
    if ($("volet-journal") && !$("volet-journal").classList.contains("cache")) majJournal();
    if (etat.faites === 1) {
      setTimeout(function () {
        Core.statut("Capucine Rey murmure : « Des florins qui dorment ? Passe me voir... quand ma boutique ouvrira. »");
      }, 6000);
    }
    if (etat.actives.length - nbSavoirActives() < nbPlacesCommissions()) generer(false);
  }

  // Abandonner une commission (v0.2.25) : la quête retourne au registre
  // sans pénalité, et la Guilde en cherche aussitôt une autre à portée
  // de commissions. La place libérée relance la recherche depuis le
  // rayon de pas (2 km), qui s'élargit si les alentours sont trop vierges.
  function abandonnerCommission(c) {
    var index = etat.actives.indexOf(c);
    if (index === -1) return null;
    etat.actives.splice(index, 1);
    if (trace && trace.ref === c.id) {
      effacerItineraire();
      messageItineraire = "Commission abandonnée : itinéraire effacé de la carte.";
    }
    Core.sauver();
    majMarqueurs();
    var attente = null;
    if (etat.actives.length - nbSavoirActives() < nbPlacesCommissions()) attente = generer(true);
    Core.statut("Commission abandonnée : « " + c.titre + " » retourne au registre. La Guilde t'en cherche une autre.");
    majJournal();
    return attente;
  }

  // Recommencer l'histoire principale (v0.2.25) : l'Atlas se referme et
  // se rouvre à la première page. Seule l'histoire est remise à zéro ;
  // XP, florins, rang, sac, boutique, commissions et collections restent.
  function recommencerHistoire() {
    etat.chapitre = 1;
    etat.chapitresFinis = [];
    etat.lettreLue = false;
    etat.rendezVous = null;
    etat.chapitreSurPlace = false;
    etat.itineraire = null;
    if (trace && trace.ref === "histoire") {
      effacerItineraire();
      messageItineraire = "";
    }
    Core.sauver();
    majMarqueurs();
    majJournal();
    Core.statut("L'Atlas se referme et s'ouvre à la première page : les " + H.CHAPITRES.length + " quêtes de l'histoire t'attendent à nouveau.");
    return true;
  }

  // ------------------------------------------------------------------
  // Histoire principale
  // ------------------------------------------------------------------
  function chapitreCourant() {
    if (etat.chapitre > H.CHAPITRES.length) return null;
    return H.CHAPITRES[etat.chapitre - 1];
  }

  function rangNecessaire(ch) {
    return Core.TITRES()[ch.requisRang].titre;
  }

  function lireLettre() {
    var ch = chapitreCourant();
    if (!ch) return;
    var corps = $("corps-lettre");
    corps.textContent = "";
    var pnj = H.PNJ[ch.pnj];
    var entete = document.createElement("div");
    entete.className = "pnj-bande";
    entete.innerHTML = '<span class="pnj-emoji">' + pnj.emoji + '</span><div><strong>' + pnj.nom + '</strong><br><em>' + pnj.role + '</em></div>';
    corps.appendChild(entete);
    var papier = document.createElement("div");
    papier.className = "lettre-papier";
    var lignes = ch.lettre.split("\n");
    for (var i = 0; i < lignes.length; i++) {
      var p = document.createElement("p");
      if (lignes[i] === "") p.className = "lettre-vide"; else p.textContent = lignes[i];
      papier.appendChild(p);
    }
    corps.appendChild(papier);
    var actions = document.createElement("div");
    actions.className = "mini-jeu-actions";
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "btn-principal";
    if (ch.type === "itineraire") btn.textContent = "Se mettre en route";
    else if (ch.type === "reperage") btn.textContent = "Aller au repère";
    else btn.textContent = "Se rendre au rendez-vous";
    btn.addEventListener("click", function () {
      organiserMission(ch);
    });
    actions.appendChild(btn);
    corps.appendChild(actions);
    if (!etat.lettreLue) {
      etat.lettreLue = true;
      Core.sauver();
      majMarqueurs();
    }
    afficherVolet("volet-lettre");
  }

  function organiserMission(ch) {
    var p = Core.position();
    if (!p && Core.carte()) p = [Core.carte().getCenter().lng, Core.carte().getCenter().lat];
    if (!p) { Core.statut("Sans position, la Guilde ne peut fixer le rendez-vous."); return; }

    if (ch.type === "reperage") {
      // le repère : un banc autour du joueur
      overpass(p[1], p[0], [ch.cat], RAYON_ACTION_M)
        .then(function (pools) {
          var pool = pools[ch.cat] || [];
          if (!pool.length) { Core.statut("Aucun repère trouvé autour de toi : déplace-toi et relis la lettre."); return; }
          // v0.2.60 : régénérer doit changer le repère : le rendez-vous
          // courant ne se reprend pas ; sans autre lieu, la Guilde
          // garde le sien et le dit.
          var autre = horsLieu(pool, etat.rendezVous);
          if (!autre.length) {
            Core.statut("Aucun autre " + H.CATEGORIES[ch.cat].libelle + " autour de toi : la Guilde garde celui-ci. Éloigne-toi, puis reprends la lettre.");
            return;
          }
          etat.rendezVous = plusProche(autre, p[1], p[0]);
          Core.sauver();
          majMarqueurs();
          fermerVolets();
          Core.statut("Le repère est marqué sur ta carte : " + etat.rendezVous.nom + ", " + versChaine(distanceVers(etat.rendezVous)) + ".");
          majJournal();
        })
        .catch(function () {
          Core.statut(messagePanne("le repère attendra un meilleur moment."));
        });
      return;
    }

    if (ch.type === "itineraire") {
      overpass(p[1], p[0], ["banc", "fontaine", "pointDeVue", "oeuvre"], RAYON_ACTION_M)
        .then(function (pools) {
          var fond = (pools.banc || []).concat(pools.fontaine || [], pools.pointDeVue || [], pools.oeuvre || []);
          if (fond.length < ch.etapes) { Core.statut("Pas assez de lieux pour l'itinéraire autour de toi."); return; }
          // v0.2.60 : replanter doit déplacer les jalons : la première
          // étape courante ne se reprend pas comme point de départ.
          var ancienneBase = etat.itineraire ? etat.itineraire.etapes[0] : null;
          var departs = horsLieu(fond, ancienneBase);
          if (!departs.length) {
            Core.statut("Aucun autre départ pour les pas de Théodore : éloigne-toi, puis replante-les.");
            return;
          }
          var etapes = [];
          var base = plusProche(departs, p[1], p[0]);
          etapes.push(base);
          var reste = fond.filter(function (f) { return f.id !== base.id; });
          while (etapes.length < ch.etapes && reste.length) {
            reste.sort(function (a, b) {
              return Core.distanceMetres(etapes[etapes.length - 1].lat, etapes[etapes.length - 1].lon, a.lat, a.lon) -
                     Core.distanceMetres(etapes[etapes.length - 1].lat, etapes[etapes.length - 1].lon, b.lat, b.lon);
            });
            etapes.push(reste.shift());
          }
          etat.itineraire = { etapes: etapes, etape: 0 };
          Core.sauver();
          majMarqueurs();
          fermerVolets();
          Core.statut("Les pas de Théodore : " + etapes.length + " étapes. La première est marquée sur ta carte.");
          majJournal();
        })
        .catch(function () {
          Core.statut(messagePanne("l'itinéraire attendra."));
        });
      return;
    }

    if (ch.type === "epilogue") {
      overpass(p[1], p[0], ["mairie"], 3000)
        .then(function (pools) {
          var pool = pools.mairie || [];
          if (!pool.length) {
            etat.rendezVous = { id: "ici", lat: p[1], lon: p[0], nom: "ici même" };
          } else {
            // v0.2.60 : l'épilogue aussi change vraiment de lieu.
            var autreE = horsLieu(pool, etat.rendezVous);
            if (!autreE.length) {
              Core.statut("Aucune autre mairie autour de toi : la Guilde garde son rendez-vous. Éloigne-toi, puis reprends la lettre.");
              return;
            }
            etat.rendezVous = plusProche(autreE, p[1], p[0]);
          }
          Core.sauver();
          majMarqueurs();
          fermerVolets();
          Core.statut("Rendez-vous : " + etat.rendezVous.nom + ", " + versChaine(distanceVers(etat.rendezVous)) + ".");
          majJournal();
        })
        .catch(function () {
          etat.rendezVous = { id: "ici", lat: p[1], lon: p[0], nom: "ici même" };
          Core.sauver();
          majMarqueurs();
          Core.statut("Rendez-vous fixé ici même.");
        });
      return;
    }

    // chapitres de table : le rendez-vous au comptoir le plus plausible
    overpass(p[1], p[0], ["mairie", "banc", "fontaine"], 2500)
      .then(function (pools) {
        var pool = (pools.mairie || []).concat(pools.fontaine || [], pools.banc || []);
        if (!pool.length) {
          etat.rendezVous = { id: "ici", lat: p[1], lon: p[0], nom: "ici même" };
        } else {
          // v0.2.60 : le comptoir change vraiment de lieu : le
          // rendez-vous courant ne se reprend pas.
          var autre = horsLieu(pool, etat.rendezVous);
          if (!autre.length) {
            Core.statut("Aucun autre comptoir autour de toi : la Guilde garde son rendez-vous. Éloigne-toi, puis reprends la lettre.");
            return;
          }
          etat.rendezVous = plusProche(autre, p[1], p[0]);
        }
        Core.sauver();
        majMarqueurs();
        fermerVolets();
        Core.statut("Rendez-vous : " + etat.rendezVous.nom + ", " + versChaine(distanceVers(etat.rendezVous)) + ".");
        majJournal();
      })
      .catch(function () {
        etat.rendezVous = { id: "ici", lat: p[1], lon: p[0], nom: "ici même" };
        Core.sauver();
        majMarqueurs();
        Core.statut("Rendez-vous fixé ici même.");
      });
  }

  function ouvrirDialogueHistoire() {
    var ch = chapitreCourant();
    if (!ch) return;
    var pnj = H.PNJ[ch.pnj];
    var corps = $("corps-commission");
    corps.textContent = "";
    var entete = document.createElement("div");
    entete.className = "pnj-bande";
    entete.innerHTML = '<span class="pnj-emoji">' + pnj.emoji + '</span><div><strong>' + pnj.nom + '</strong><br><em>' + pnj.role + '</em></div>';
    corps.appendChild(entete);
    var replique = document.createElement("p");
    replique.className = "pnj-replique";
    replique.textContent = "« " + choisir(pnj.salutations) + " »";
    corps.appendChild(replique);
    var titre = document.createElement("h3");
    titre.textContent = "Chapitre " + ch.chap + " · " + ch.titre;
    corps.appendChild(titre);
    var texte = document.createElement("p");
    texte.textContent = ch.surPlace;
    corps.appendChild(texte);
    var actions = document.createElement("div");
    actions.className = "mini-jeu-actions";
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "btn-principal";
    btn.textContent = ch.type === "epilogue" ? "Recevoir l'hommage de la Guilde" : "Commencer la mission";
    btn.addEventListener("click", function () {
      lancerMissionHistoire(ch);
    });
    actions.appendChild(btn);
    corps.appendChild(actions);
    afficherVolet("volet-commission");
  }

  function lancerMissionHistoire(ch) {
    if (ch.type === "epilogue") {
      terminerChapitre(ch);
      return;
    }
    if (ch.type === "reperage") {
      // le repère est atteint : le dialogue confirme la mission sur place
      terminerChapitre(ch);
      return;
    }
    if (ch.type === "itineraire") {
      Core.statut("La mission se valide en marchant. Suis les marqueurs.");
      fermerVolets();
      return;
    }
    var conteneur = $("mini-jeu-conteneur");
    $("mini-jeu-titre").textContent = "Chapitre " + ch.chap + " · " + ch.titre;
    conteneur.textContent = "";
    var ecran = document.createElement("div");
    conteneur.appendChild(ecran);
    afficherVolet("volet-mini-jeu");
    miniJeuOuvertPour = "histoire"; // v0.2.61 : le mini-jeu du chapitre occupe le volet
    var fin = function (reussi, score, capture, dessin) {
      if (reussi) {
        collerAuCarnet(ch, capture, score, dessin); // v0.2.50 : le croquis du chapitre se colle aussi (v0.2.91 : le dessin seul suit)
        terminerChapitre(ch, score);
      } else {
        var pnj = H.PNJ[ch.pnj];
        var note = document.createElement("p");
        note.className = "mini-jeu-retour";
        note.textContent = pnj.nom + " : « " + pnj.encouragement + " » Retente, arpenteur.";
        conteneur.insertBefore(note, conteneur.firstChild);
      }
    };
    switch (ch.type) {
      case "carteDechiree":
        MJ.carteDechiree(ecran, ch.taille, fin);
        break;
      case "messageChiffre":
        MJ.messageChiffre(ecran, ch.palier, choisirEnigmePalier(ch.palier), fin);
        break;
      case "croquis":
        MJ.croquis(ecran, ch.seuil, fin);
        break;
      case "grimoire":
        MJ.grimoire(ecran, ch.taille, fin);
        break;
      default:
        fin(false, 0);
    }
  }

  function choisirEnigmePalier(palier) {
    var banque = [];
    for (var i = 0; i < H.ENIGMES.length; i++) {
      if (H.ENIGMES[i].palier !== palier) continue;
      // v0.2.42 : l'énigme d'un cartographe n'est posée par l'histoire que
      // si sa fiche est débloquée
      if (H.ENIGMES[i].fiche && etat.fiches.trouvees.indexOf(H.ENIGMES[i].fiche) === -1) continue;
      banque.push(H.ENIGMES[i]);
    }
    if (!banque.length) banque = H.ENIGMES;
    return choisir(banque);
  }

  function terminerChapitre(ch, score) {
    // v0.2.56 : le tournant du récit. La quête qui clôt le premier livre
    // porte ouvreLivre : la bascule précède l'XP de la quête, la
    // rétrocharge des honneurs naturalistes suit (Core.ouvrirLivre).
    if (ch.ouvreLivre && Core && typeof Core.ouvrirLivre === "function") {
      Core.ouvrirLivre(ch.ouvreLivre);
    }
    // v0.2.58 : la quête qui referme le second livre offre l'Atlas du
    // Cabinet, le style du naturaliste (jamais en vente : seule la fin
    // du second livre l'offre, il s'applique en arrivant).
    if (ch.offreStyle && STYLES_CARTO[ch.offreStyle] && !possedeArticle(ch.offreStyle)) {
      appliquerDonHonneur({ type: "style", id: ch.offreStyle, nom: STYLES_CARTO[ch.offreStyle].nom, prix: 0, exclusif: true });
      Core.statut("La Guilde t'offre l'Atlas du Cabinet : le style du naturaliste habille tes cartes.");
    }
    var pnj = H.PNJ[ch.pnj];
    if (trace && trace.ref === "histoire") {
      effacerItineraire();
      messageItineraire = "Destination atteinte : itinéraire effacé de la carte.";
    }
    var xpGagneH = ch.xp;
    var galetteH = etat.bonusXp > 0;
    if (galetteH) {
      xpGagneH = ch.xp * 2;
      etat.bonusXp = 0;
    }
    Core.ajouterXp(xpGagneH);
    Core.ajouterFlorins(ch.florins);
    consigner("Quête « " + ch.titre + " »", xpGagneH, ch.florins);
    etat.chapitresFinis.push(ch.id);
    etat.chapitre++;
    etat.lettreLue = false;
    etat.rendezVous = null;
    etat.chapitreSurPlace = false;
    etat.itineraire = null;
    Core.sauver();
    majMarqueurs();
    fermerVoletsSaufMiniJeu("histoire"); // v0.2.61 : le mini-jeu d'une commission garde son volet
    var suivante = chapitreCourant();
    var memeChapitre = !!(suivante && suivante.chap === ch.chap);
    if (memeChapitre) {
      Core.statut("Quête « " + ch.titre + " » accomplie : +" + xpGagneH + " XP, +" + ch.florins + " fl. " + ch.succes + (galetteH ? " · la galette a doublé les XP." : ""));
    } else {
      Core.statut("Chapitre « " + (H.TITRES_CHAPITRES[ch.chap] || ch.titre) + " » accompli : +" + xpGagneH + " XP, +" + ch.florins + " fl. " + ch.succes + (galetteH ? " · la galette a doublé les XP." : ""));
    }
    if (suivante) {
      setTimeout(function () {
        Core.statut(memeChapitre ? "La suite du chapitre t'attend au Journal." : "Une nouvelle missive de la Guilde t'attend au Journal.");
      }, 6000);
    } else {
      setTimeout(function () {
        Core.statut("L'Atlas est réuni. La Guilde te regarde marcher, arpenteur.");
      }, 6000);
    }
    majJournal();
  }

  // ------------------------------------------------------------------
  // Boutique de Capucine Rey : styles de cartographie, couleurs composables,
  // lignes topographiques, ombrage du relief. Les styles complets coûtent
  // cher, les couleurs moins, le terrain un prix moyen.
  // ------------------------------------------------------------------
  var STYLES_CARTO = {
    parchemin: { nom: "Parchemin de la Guilde", prix: 0, palette: null },
    fantasy: {
      nom: "Atlas féerique", prix: 500,
      // v0.2.32 : la refonte dépasse les couleurs : tirets ondulants, halos
      // amples, forêts denses, eaux bordées, courtes et ombrage féeriques.
      rendu: {
        "chemins": { "line-dasharray": [1.5, 2.2] },
        "rails": { "line-dasharray": [2.5, 2.5] },
        "frontieres": { "line-dasharray": [4, 1.5] },
        "noms-lieux": { "text-letter-spacing": 0.14, "text-halo-width": 1.6, "text-transform": "none", "text-size": 13 },
        "foret": { "fill-opacity": 0.7 },
        "eau": { "fill-outline-color": "#4A5F9E" },
        "ombrage": { "hillshade-shadow-color": "#5C4468", "hillshade-highlight-color": "#FFF4F8", "hillshade-accent-color": "#8A6A9A" },
        "contour-lines": { "line-color": "rgba(74,42,106,0.45)" },
        "routes-casing": { "line-color": "#8A6A9A", "line-blur": 2 }
      },
      palette: { papier: "#F2E8F8", papierVierge: "#EDE0F0", viergeTrait: "#D8C6E0", encre: "#2A1F3D",
        foret: "#6B8F6B", herbe: "#9CC08A", parc: "#90B080", ferme: "#E8D8A8", residentiel: "#E4D8EC",
        eau: "#6F8FC9", route: "#B08AC9", chemin: "#A892B8", routeMajeure: "#7A5A9A", autoroute: "#5A3A78",
        rail: "#8A7A9A", batiment: "#DCC8E8", accent: "#7A3078", trace: "#1A0F24" },
      // v0.2.33 : l'atlas porte ses pictogrammes d'enseignes (l'identité du
      // style : posés dès qu'il est en usage, sans achat séparé).
      icones: true,
      // v0.2.121 : la signature féerique — forêt pointillée de
      // cartographe, routes doublées d'un halo onirique, voile à
      // hachures d'encre. Refonte offerte aux possesseurs.
      signature: { foret: "points", casing: true, brouillard: "hachures" }
    },
    sf: {
      nom: "Atlas sidéral", prix: 500,
      // v0.2.32/33 : pointillés fins comme des circuits, lettres espacées
      // en capitales, forêts discrètes, eaux bordées de nuit, courbes et
      // ombrage froids ; l'Atlas sidéral porte aussi sa grille de coordonnées.
      // v0.2.123 : le fond de carte (le blanc des espaces sans
      // données) devient NOIR d'encre spatiale : le ciel de
      // l'atlas. Il vit dans le RENDU, pas dans la palette (les
      // toponymes, marqueurs et pastilles gardent leur papier).
      rendu: {
        "fond": { "background-color": "#0A0E14" },
        "chemins": { "line-dasharray": [1, 1.2] },
        "rails": { "line-dasharray": [1.5, 1.5] },
        "frontieres": { "line-dasharray": [1, 2] },
        "noms-lieux": { "text-letter-spacing": 0.18, "text-halo-width": 1.4, "text-transform": "uppercase", "text-size": 11.5 },
        "foret": { "fill-opacity": 0.4 },
        "eau": { "fill-outline-color": "#22354E" },
        "ombrage": { "hillshade-shadow-color": "#1A2430", "hillshade-highlight-color": "#DEE9F2", "hillshade-accent-color": "#4A6A8A" },
        "contour-lines": { "line-color": "rgba(26,36,48,0.5)" },
        "grille": { "line-color": "rgba(26,36,48,0.4)" },
        "routes-casing": { "line-color": "#2A3A54", "line-blur": 0 }
      },
      palette: { papier: "#E8ECF2", papierVierge: "#DEE4EC", viergeTrait: "#C0C8D4", encre: "#1A2430",
        foret: "#4A6A5A", herbe: "#7A9A8A", parc: "#708E78", ferme: "#C8CCA8", residentiel: "#D4DCE4",
        eau: "#3A5A8C", route: "#7A8AA0", chemin: "#6A7A90", routeMajeure: "#4A5A74", autoroute: "#2A3A54",
        rail: "#6A7484", batiment: "#C8D0DC", accent: "#2A6A9A", trace: "#0A0E14" },
      icones: true,
      // v0.2.121 : la signature sidérale — le papier se quadrille
      // de plan d'orbite, les routes doublées d'un trait franc.
      // v0.2.124 : le ciel s'ouvre — la fente fond porte le peintre
      // etoiles, des points de phosphore sur le noir d'encre
      // spatiale (le calque background, par background-pattern ;
      // coordonnées fixes dans script.js, le carreau se répète
      // sans couture, l'irrégularité de la nuit se peint à la main).
      signature: { fond: "etoiles", papier: "quadrillage", casing: true, brouillard: "quadrillage" }
    },
    urbain: {
      nom: "Atlas des villes", prix: 400,
      // v0.2.32 : traits continus, halos fins, lettres serrées : la ville
      // se lit d'un œil, courbes et ombrage discrets de plan urbain.
      rendu: {
        "chemins": { "line-dasharray": [1, 0] },
        "rails": { "line-dasharray": [2.5, 1] },
        "frontieres": { "line-dasharray": [3, 0.5] },
        "noms-lieux": { "text-letter-spacing": 0.02, "text-halo-width": 0.8, "text-transform": "none", "text-size": 11 },
        "foret": { "fill-opacity": 0.5 },
        "eau": { "fill-outline-color": "#2E4A5E" },
        "ombrage": { "hillshade-shadow-color": "#3A3A3A", "hillshade-highlight-color": "#F2F2F0", "hillshade-accent-color": "#707070" },
        "contour-lines": { "line-color": "rgba(34,34,34,0.5)" },
        "routes-casing": { "line-color": "#3A3A3A", "line-blur": 0 }
      },
      palette: { papier: "#F0F0EA", papierVierge: "#E6E6E0", viergeTrait: "#C8C8C0", encre: "#222222",
        foret: "#7A9A6A", herbe: "#A0B888", parc: "#98B078", ferme: "#E0D8B0", residentiel: "#E8E8E2",
        eau: "#5A8AA8", route: "#909090", chemin: "#808080", routeMajeure: "#5A5A5A", autoroute: "#3A3A3A",
        rail: "#707070", batiment: "#D8D8D2", accent: "#C0502A", trace: "#111111" },
      icones: true,
      // v0.2.121 : la signature des villes — pas de trame (le plan
      // se lit sec), mais les routes doublées d'un trait d'asphalte.
      signature: { casing: true }
    },
    militaire: {
      nom: "Atlas de campagne", prix: 450,
      // v0.2.32 : tirets épais d'état-major, frontières hachurées,
      // lettres posées : courbes et ombrage terriers, eaux bordées.
      rendu: {
        "chemins": { "line-dasharray": [3, 1] },
        "rails": { "line-dasharray": [3.5, 1.5] },
        "frontieres": { "line-dasharray": [5, 2] },
        "noms-lieux": { "text-letter-spacing": 0.08, "text-halo-width": 1, "text-transform": "uppercase", "text-size": 11.5 },
        "foret": { "fill-opacity": 0.62 },
        "eau": { "fill-outline-color": "#384E5C" },
        "ombrage": { "hillshade-shadow-color": "#4A4428", "hillshade-highlight-color": "#F2EED8", "hillshade-accent-color": "#7A7458" },
        "contour-lines": { "line-color": "rgba(42,46,24,0.55)" }
      },
      palette: { papier: "#E8E4D0", papierVierge: "#DED8C0", viergeTrait: "#C0B898", encre: "#2A2E18",
        foret: "#5A6E3A", herbe: "#8A9A50", parc: "#7E8E48", ferme: "#D0C080", residentiel: "#D8D4BE",
        eau: "#6A88A0", route: "#9A8A50", chemin: "#8A7A48", routeMajeure: "#6A5E38", autoroute: "#4A4428",
        rail: "#7A7458", batiment: "#C8C0A0", accent: "#7A2820", trace: "#14140A" },
      icones: true,
      // v0.2.121 : la signature de campagne — forêts en taches de
      // manœuvre (dessinées pour l'atlas, jamais copiées), voile à
      // hachures d'état-major.
      signature: { foret: "camo", brouillard: "hachures" }
    },
    western: {
      nom: "Atlas des pionniers", prix: 450,
      // v0.2.32 : longs tirets poussiéreux, rails à peine posés, halos
      // larges : courbes et ombrage cuivrés, eaux rares bien bordées.
      rendu: {
        "chemins": { "line-dasharray": [4, 2] },
        "rails": { "line-dasharray": [4, 1.5] },
        "frontieres": { "line-dasharray": [3.5, 3] },
        "noms-lieux": { "text-letter-spacing": 0.02, "text-halo-width": 1.8, "text-transform": "none", "text-size": 13 },
        "foret": { "fill-opacity": 0.5 },
        "eau": { "fill-outline-color": "#3A5A64" },
        "ombrage": { "hillshade-shadow-color": "#6A4E30", "hillshade-highlight-color": "#FFF6E2", "hillshade-accent-color": "#A07848" },
        "contour-lines": { "line-color": "rgba(58,42,24,0.5)" },
        "routes-casing": { "line-color": "#6A3E14", "line-blur": 0 }
      },
      palette: { papier: "#F0E4C8", papierVierge: "#E6D8B4", viergeTrait: "#C8B48C", encre: "#3A2A18",
        foret: "#8A8A4A", herbe: "#D8B878", parc: "#CCB070", ferme: "#E8CC88", residentiel: "#EADDC0",
        eau: "#6A9AA8", route: "#B07838", chemin: "#A06830", routeMajeure: "#8A5420", autoroute: "#6A3E14",
        rail: "#8A6A48", batiment: "#DCC49A", accent: "#B03A20", trace: "#2A1A0A" },
      icones: true,
      // v0.2.121 : la signature des pionniers — forêts hachurées à
      // l'eau-forte, routes doublées d'un trait de cuir.
      signature: { foret: "hachures", casing: true }
    },
    nature: {
      nom: "Atlas des forêts", prix: 450,
      // v0.2.32 : traits souples, forêts profondes, frontières discrètes :
      // courbes mousseuses et ombrage de sous-bois, eaux bordées de rive.
      rendu: {
        "chemins": { "line-dasharray": [1.2, 1.8] },
        "rails": { "line-dasharray": [2, 2.5] },
        "frontieres": { "line-dasharray": [1, 2.5] },
        "noms-lieux": { "text-letter-spacing": 0.1, "text-halo-width": 1.5, "text-transform": "none", "text-size": 12 },
        "foret": { "fill-opacity": 0.78 },
        "eau": { "fill-outline-color": "#1F5A5A" },
        "ombrage": { "hillshade-shadow-color": "#2E4A32", "hillshade-highlight-color": "#F2FAEE", "hillshade-accent-color": "#6FA85A" },
        "contour-lines": { "line-color": "rgba(31,58,36,0.5)" }
      },
      palette: { papier: "#EAF0E2", papierVierge: "#DFE8D4", viergeTrait: "#BFCFB0", encre: "#1F3A24",
        foret: "#3E7A46", herbe: "#8FBF6A", parc: "#6FA85A", ferme: "#D4D488", residentiel: "#DCE8CE",
        eau: "#3A8A8A", route: "#9A8A50", chemin: "#8A7A44", routeMajeure: "#7A6634", autoroute: "#5A4A24",
        rail: "#7A7A5A", batiment: "#C8D4B0", accent: "#2A7A4A", trace: "#12240E" },
      icones: true,
      // v0.2.121 : la signature des forêts — un feuillage peint en
      // arcs décalés, la seule robe qu'il lui manquait.
      signature: { foret: "feuillage" }
    },
    // v0.2.38 : l'Atlas du Grand Maître, rendu doré, offert au dernier rang
    // (jamais en vente, jamais au pool mystère : l'or ne l'achète pas, seul
    // le rang l'offre, et il s'applique en arrivant).
    grandmaitre: {
      nom: "Atlas du Grand Maître", prix: 0, exclusif: true,
      rendu: {
        "chemins": { "line-dasharray": [1, 0] },
        "rails": { "line-dasharray": [3, 1.5] },
        "frontieres": { "line-dasharray": [4, 1.5] },
        "noms-lieux": { "text-letter-spacing": 0.06, "text-halo-width": 1.4, "text-transform": "none", "text-size": 12 },
        "foret": { "fill-opacity": 0.55 },
        "eau": { "fill-outline-color": "#8A6A1E" },
        "ombrage": { "hillshade-shadow-color": "#6A5220", "hillshade-highlight-color": "#FBF3DC", "hillshade-accent-color": "#B08A2E" },
        "contour-lines": { "line-color": "rgba(138,106,30,0.5)" },
        "grille": { "line-color": "rgba(138,106,30,0.35)" }
      },
      palette: { papier: "#F6EBC8", papierVierge: "#EFE2BC", viergeTrait: "#D8C48E", encre: "#3A2E10",
        foret: "#6E7A3A", herbe: "#B8B060", parc: "#A8A050", ferme: "#E8D088", residentiel: "#EADFC0",
        eau: "#8FA8C9", route: "#B08A2E", chemin: "#A08A50", routeMajeure: "#8A6A1E", autoroute: "#6A5212",
        rail: "#9A8248", batiment: "#E8D8A8", accent: "#8A6A1E", trace: "#241C08" },
      icones: true,
      // v0.2.121 : la signature du Grand Maître — l'or n'achète
      // pas une trame, mais l'inexploré se voile d'or aux hachures.
      signature: { brouillard: "hachures" }
    },
    // v0.2.58 : l'Atlas du Cabinet, style du naturaliste, offert à la
    // fin du second livre (jamais en vente : seule la clôture du récit
    // l'offre, et il s'applique en arrivant). Papier ivoire de planche
    // d'herbier, encre vert profond, eaux d'étang : la carte se lit
    // comme une planche du Cabinet.
    cabinet: {
      nom: "Atlas du Cabinet", prix: 0, exclusif: true, offre: "à la fin du second livre",
      rendu: {
        "chemins": { "line-dasharray": [2.5, 1.2] },
        "rails": { "line-dasharray": [2.5, 2] },
        "frontieres": { "line-dasharray": [1.5, 2] },
        "noms-lieux": { "text-letter-spacing": 0.09, "text-halo-width": 1.5, "text-transform": "none", "text-size": 12 },
        "foret": { "fill-opacity": 0.68 },
        "eau": { "fill-outline-color": "#2A5A4A" },
        "ombrage": { "hillshade-shadow-color": "#3A4A38", "hillshade-highlight-color": "#F4F8EA", "hillshade-accent-color": "#7A9A60" },
        "contour-lines": { "line-color": "rgba(42,74,58,0.45)" },
        "grille": { "line-color": "rgba(42,74,58,0.3)" }
      },
      palette: { papier: "#F2EEDC", papierVierge: "#EAE6D0", viergeTrait: "#CCC8A8", encre: "#2A3A2A",
        foret: "#4A7A4E", herbe: "#9AB86A", parc: "#7AA054", ferme: "#DCD494", residentiel: "#E4E8D0",
        eau: "#4A8A7A", route: "#A89A58", chemin: "#96884A", routeMajeure: "#7A6E3C", autoroute: "#5A5228",
        rail: "#8A8460", batiment: "#D8DCC0", accent: "#3A7A4A", trace: "#16241A" },
      icones: true,
      // v0.2.121 : la signature du Cabinet — le voile de l'herbier
      // se hachure d'encre de plante.
      signature: { brouillard: "hachures" }
    },
    // v0.2.121 : LES QUATRE ATLAS SIGNÉS, première vague des styles
    // « vraiment originaux » réclamés par Benjamin. Chacun signe
    // l'écran d'une TECHNIQUE peinte au runtime (moteur de
    // signatures de script.js), pas d'une teinte de plus. Des
    // GENRES libres (cathodique, console 8 bits, blueprint,
    // eau-forte) : aucun nom ni motif copié d'un jeu réel, aucun nom
    // de jeu réel au catalogue.
    radar: {
      nom: "Atlas Radar", prix: 500,
      // L'écran cathodique de la vigie : nuit de vert, phosphore en
      // encre, routes doublées d'un halo, scanlines sur le monde et
      // sur l'inexploré. (La Volière Radar garde ses pigeons : le
      // mot « volière » nomme les oiseaux, l'atlas signe l'écran.)
      rendu: {
        "chemins": { "line-dasharray": [1, 1] },
        "rails": { "line-dasharray": [2, 1] },
        "frontieres": { "line-dasharray": [1, 1.5] },
        "noms-lieux": { "text-letter-spacing": 0.12, "text-halo-width": 2, "text-transform": "uppercase", "text-size": 11 },
        "foret": { "fill-opacity": 0.75 },
        "eau": { "fill-outline-color": "#1E7A4C" },
        "ombrage": { "hillshade-shadow-color": "#02100A", "hillshade-highlight-color": "#0A2418", "hillshade-accent-color": "#1E7A4C" },
        "contour-lines": { "line-color": "rgba(62,250,158,0.35)" },
        "grille": { "line-color": "rgba(62,250,158,0.4)" },
        "routes-casing": { "line-color": "#1E7A4C", "line-blur": 2 }
      },
      palette: { papier: "#04120B", papierVierge: "#0A1F14", viergeTrait: "#1E5A3C", encre: "#3EFA9E",
        foret: "#0A2E1A", herbe: "#123A24", parc: "#0F3320", ferme: "#1C4A2C", residentiel: "#0D2418",
        eau: "#0A2438", route: "#2ECC84", chemin: "#26A06A", routeMajeure: "#52FFA8", autoroute: "#7FFFB8",
        rail: "#1E7A4C", batiment: "#123826", accent: "#3EFA9E", trace: "#02100A" },
      icones: true,
      signature: { papier: "scanlines", casing: true, brouillard: "scanlines" }
    },
    pixellia: {
      nom: "Atlas Pixellia", prix: 500,
      // La cartouche de jeu : papier crème, encre violette, eaux en
      // aplat franc, pixels sur le monde, damier dans les forêts.
      rendu: {
        "chemins": { "line-dasharray": [2, 2] },
        "rails": { "line-dasharray": [3, 2] },
        "frontieres": { "line-dasharray": [2, 1] },
        "noms-lieux": { "text-letter-spacing": 0.15, "text-halo-width": 2, "text-transform": "uppercase", "text-size": 11.5 },
        "foret": { "fill-opacity": 0.85 },
        "eau": { "fill-outline-color": "#1A5A8A" },
        "ombrage": { "hillshade-shadow-color": "#1C1626", "hillshade-highlight-color": "#FFF8DC", "hillshade-accent-color": "#E0A030" },
        "contour-lines": { "line-color": "rgba(28,22,38,0.5)" },
        "routes-casing": { "line-color": "#1C1626", "line-blur": 0 }
      },
      palette: { papier: "#F4EBC8", papierVierge: "#EAE0B0", viergeTrait: "#C8B880", encre: "#1C1626",
        foret: "#2A5A2E", herbe: "#7AB048", parc: "#5A9A3A", ferme: "#E0C060", residentiel: "#E8DCA8",
        eau: "#2E8FC9", route: "#C05828", chemin: "#9A6A3A", routeMajeure: "#E07838", autoroute: "#F09A48",
        rail: "#6A5A8A", batiment: "#D8C088", accent: "#E04828", trace: "#0E0A18" },
      icones: true,
      signature: { papier: "pixels", foret: "damier", casing: true, brouillard: "pixels" }
    },
    mecanicien: {
      nom: "Plan du Mécanicien", prix: 450,
      // Le blueprint d'atelier : indigo, filets cyan, bâtiments en
      // contours vides, carreaux de plan sur le monde, eau et
      // forêts hachurées, capitales interlettrées.
      rendu: {
        "chemins": { "line-dasharray": [3, 2] },
        "rails": { "line-dasharray": [4, 2] },
        "frontieres": { "line-dasharray": [5, 2] },
        "noms-lieux": { "text-letter-spacing": 0.2, "text-halo-width": 1, "text-transform": "uppercase", "text-size": 11 },
        "foret": { "fill-opacity": 0.35 },
        "eau": { "fill-outline-color": "#9FD8F2" },
        "batiments": { "fill-opacity": 0.08, "fill-outline-color": "#9FD8F2" },
        "ombrage": { "hillshade-shadow-color": "#0A1428", "hillshade-highlight-color": "#2A4A78", "hillshade-accent-color": "#5A8AB8" },
        "contour-lines": { "line-color": "rgba(159,216,242,0.5)" },
        "grille": { "line-color": "rgba(159,216,242,0.4)" },
        "routes-casing": { "line-color": "#9FD8F2", "line-blur": 0 }
      },
      palette: { papier: "#12203E", papierVierge: "#1A2C50", viergeTrait: "#3A5A8C", encre: "#9FD8F2",
        foret: "#1E3A5A", herbe: "#2A4A6A", parc: "#24405E", ferme: "#3A5A7A", residentiel: "#1E3450",
        eau: "#1A3860", route: "#4A7AA0", chemin: "#3E6A90", routeMajeure: "#6A9AC0", autoroute: "#8FC0E0",
        rail: "#5A8AA8", batiment: "#24446E", accent: "#E8B048", trace: "#0A1428" },
      icones: true,
      signature: { papier: "quadrillage", foret: "hachures", eau: "hachures", casing: true, brouillard: "quadrillage" }
    },
    graveur: {
      nom: "Carte du Graveur", prix: 450,
      // L'eau-forte monochrome : ivoire, tout au trait noir sauf un
      // accent rouge, forêts hachurées, eaux en lignes régulières,
      // routes doublées d'un trait de burin.
      rendu: {
        "chemins": { "line-dasharray": [2.5, 1] },
        "rails": { "line-dasharray": [3, 1.5] },
        "frontieres": { "line-dasharray": [1.5, 1.5] },
        "noms-lieux": { "text-letter-spacing": 0.04, "text-halo-width": 1.6, "text-transform": "none", "text-size": 12.5 },
        "foret": { "fill-opacity": 0.4 },
        "eau": { "fill-outline-color": "#1A140C" },
        "ombrage": { "hillshade-shadow-color": "#1A140C", "hillshade-highlight-color": "#F8F2E0", "hillshade-accent-color": "#6A5E48" },
        "contour-lines": { "line-color": "rgba(26,20,12,0.6)" },
        "routes-casing": { "line-color": "#1A140C", "line-blur": 0 }
      },
      palette: { papier: "#F1E9D2", papierVierge: "#E8DEC2", viergeTrait: "#C4B696", encre: "#1A140C",
        foret: "#5A5242", herbe: "#8A8266", parc: "#7A7258", ferme: "#B8AC88", residentiel: "#C8BC9C",
        eau: "#8C8468", route: "#1A140C", chemin: "#3A3226", routeMajeure: "#1A140C", autoroute: "#1A140C",
        rail: "#4A4234", batiment: "#A89C7C", accent: "#A02818", trace: "#0E0A06" },
      icones: true,
      signature: { foret: "hachures", eau: "lignes", casing: true, brouillard: "hachures" }
    },
    // v0.2.122 : LA VAGUE 2 DES STYLES, réclamée par Benjamin après
    // son acceptation de la vague 1. Deux atlas de plus, deux
    // TECHNIQUES de plus au moteur de signatures. Des GENRES
    // libres : grain d'eau, taches d'aquarelle, grille de plateau.
    aquarelle: {
      nom: "Aquarelle de l'Écolier", prix: 450,
      // Le grain d'eau : papier grainé d'un mouchetis dilué,
      // forêts en taches d'eau mouillées, eaux en ondes, traits
      // DELAVÉS (flou), pas de double route — l'aquarelle ne
      // repasse jamais sur son trait.
      rendu: {
        "chemins": { "line-dasharray": [2, 1.5], "line-blur": 1.5 },
        "rails": { "line-dasharray": [3, 2], "line-blur": 2 },
        "frontieres": { "line-dasharray": [2, 2.5] },
        "noms-lieux": { "text-letter-spacing": 0.08, "text-halo-width": 2.2, "text-transform": "none", "text-size": 12 },
        "foret": { "fill-opacity": 0.6 },
        "eau": { "fill-outline-color": "#7FA6BE" },
        "ombrage": { "hillshade-shadow-color": "#6A5A46", "hillshade-highlight-color": "#FFFDF4", "hillshade-accent-color": "#9A8A6A" },
        "contour-lines": { "line-color": "rgba(90,74,58,0.35)" },
        "grille": { "line-color": "rgba(90,74,58,0.25)" },
        "routes-mineures": { "line-blur": 2 },
        "routes-majeures": { "line-blur": 2.5 },
        "autoroutes": { "line-blur": 2.5 }
      },
      palette: { papier: "#F6EFDD", papierVierge: "#EFE6CE", viergeTrait: "#D8CBAE", encre: "#5A4A3A",
        foret: "#9CB07E", herbe: "#BCC48E", parc: "#AEBE86", ferme: "#E2D6A8", residentiel: "#EEE4CC",
        eau: "#A3C4D8", route: "#C09A6A", chemin: "#AE8E60", routeMajeure: "#9A7048", autoroute: "#8A6040",
        rail: "#9A8A70", batiment: "#E0D4B8", accent: "#C07858", trace: "#6A5A46" },
      icones: true,
      signature: { papier: "grain", foret: "taches", eau: "ondes", brouillard: "grain" }
    },
    conteur: {
      nom: "Atlas du Conteur", prix: 500,
      // Les zones franches du conteur : aplats NETS sans motif de
      // terrain, une grille de plateau discrète sur le carton, le
      // double trait des routes, des capitales posées. L'histoire
      // se raconte en cases.
      rendu: {
        "chemins": { "line-dasharray": [3, 1] },
        "rails": { "line-dasharray": [4, 2] },
        "frontieres": { "line-dasharray": [2, 1] },
        "noms-lieux": { "text-letter-spacing": 0.1, "text-halo-width": 1.8, "text-transform": "uppercase", "text-size": 11.5 },
        "foret": { "fill-opacity": 0.9 },
        "eau": { "fill-outline-color": "#241E14" },
        "ombrage": { "hillshade-shadow-color": "#3A2E1E", "hillshade-highlight-color": "#F4ECD4", "hillshade-accent-color": "#B02818" },
        "contour-lines": { "line-color": "rgba(36,30,20,0.4)" },
        "grille": { "line-color": "rgba(36,30,20,0.35)" },
        "routes-casing": { "line-color": "#241E14", "line-blur": 0 }
      },
      palette: { papier: "#E8DCC0", papierVierge: "#E2D4B4", viergeTrait: "#C4B48E", encre: "#241E14",
        foret: "#8FA06A", herbe: "#C4BC84", parc: "#AAB878", ferme: "#E8CC88", residentiel: "#ECDCC0",
        eau: "#78A8C8", route: "#B06A3A", chemin: "#9A7848", routeMajeure: "#8A4A24", autoroute: "#703818",
        rail: "#6A5A40", batiment: "#D8C8A4", accent: "#B02818", trace: "#3A2E1E" },
      icones: true,
      signature: { papier: "plateau", casing: true, brouillard: "plateau" }
    }
  };

  var COULEURS_CARTO = [
    { id: "encre-pourpre", nom: "Encre pourpre", prix: 35, touches: { encre: "#4A1F3A" } },
    { id: "papier-rose", nom: "Papier rosé", prix: 40, touches: { papier: "#F6E8E0" } },
    { id: "eau-turquoise", nom: "Eau turquoise", prix: 30, touches: { eau: "#4FB8B0" } },
    { id: "foret-automne", nom: "Forêts d'automne", prix: 30, touches: { foret: "#B0763A" } },
    { id: "routes-ardoise", nom: "Routes d'ardoise", prix: 35, touches: { route: "#607088", routeMajeure: "#46505E", autoroute: "#2E3642" } },
    { id: "accent-azur", nom: "Accent azur", prix: 30, touches: { accent: "#2A6AA0" } },
    { id: "encre-nocturne", nom: "Encre de nuit", prix: 35, touches: { encre: "#1A2430" } },
    { id: "papier-paille", nom: "Papier paille", prix: 40, touches: { papier: "#F5EDC8" } },
    { id: "papier-vierge-sable", nom: "Papier vierge sable", prix: 35, touches: { papierVierge: "#E8DCC0" } },
    { id: "trait-cendre", nom: "Traits cendrés", prix: 30, touches: { viergeTrait: "#B0A898" } },
    { id: "eau-abysse", nom: "Eaux profondes", prix: 30, touches: { eau: "#2A4A6A" } },
    { id: "eau-lagon", nom: "Lagons du sud", prix: 40, touches: { eau: "#5FD4D0" } },
    { id: "herbe-prairie", nom: "Herbes de prairie", prix: 30, touches: { herbe: "#B8C97A" } },
    { id: "parcs-jade", nom: "Parcs de jade", prix: 30, touches: { parc: "#6FA88A" } },
    { id: "foret-pins", nom: "Forêts de pins sombres", prix: 35, touches: { foret: "#3A5A40" } },
    { id: "fermes-soleil", nom: "Fermes au soleil", prix: 35, touches: { ferme: "#E8CC7A" } },
    { id: "residentiel-terre", nom: "Terres bâties", prix: 35, touches: { residentiel: "#E2C4A8" } },
    { id: "chemin-roux", nom: "Chemins roux", prix: 30, touches: { chemin: "#9A6A3A" } },
    { id: "routes-imperiales", nom: "Routes impériales", prix: 40, touches: { route: "#C9A227", routeMajeure: "#9A7A1A", autoroute: "#6A5410" } },
    { id: "rails-cuivre", nom: "Rails de cuivre", prix: 30, touches: { rail: "#B0723A" } },
    { id: "batiments-ivoire", nom: "Bâtiments d'ivoire", prix: 35, touches: { batiment: "#EFE8D8" } },
    { id: "accent-vermillon", nom: "Accent vermillon", prix: 30, touches: { accent: "#C93A2A" } },
    { id: "trace-sepia", nom: "Trace sépia", prix: 35, touches: { trace: "#5A4632" } },
    { id: "papier-bleute", nom: "Papier bleuté", prix: 35, touches: { papier: "#E2E8F0", papierVierge: "#D4DCE8", viergeTrait: "#B4C0D0" } },
    // Éclats thématiques (v0.2.27) : deux touches par style, vendues à part
    // comme les couleurs libres, et regroupées à la vitrine par atlas d'origine.
    { id: "encre-sepia", nom: "Encre sépia", prix: 35, style: "parchemin", touches: { encre: "#4A3820" } },
    { id: "routes-terrees", nom: "Routes terreuses", prix: 30, style: "parchemin", touches: { route: "#A87838", routeMajeure: "#7A5426", autoroute: "#5A3E18" } },
    { id: "encre-amethyste", nom: "Encre d'améthyste", prix: 35, style: "fantasy", touches: { encre: "#4A2A6A" } },
    { id: "eau-onirique", nom: "Eaux oniriques", prix: 30, style: "fantasy", touches: { eau: "#8A6AC9" } },
    { id: "encre-neon", nom: "Encre néon", prix: 35, style: "sf", touches: { encre: "#0A3A4A" } },
    { id: "routes-orbitales", nom: "Routes orbitales", prix: 30, style: "sf", touches: { route: "#4A8AA0", routeMajeure: "#2A6A80", autoroute: "#1A4A5E" } },
    { id: "batiments-beton", nom: "Bâtiments de béton", prix: 30, style: "urbain", touches: { batiment: "#C8C8C8" } },
    { id: "encre-asphalte", nom: "Encre d'asphalte", prix: 35, style: "urbain", touches: { encre: "#2A2A2E" } },
    { id: "foret-camuflage", nom: "Forêts de camouflage", prix: 35, style: "militaire", touches: { foret: "#4A5A2E" } },
    { id: "routes-kaki", nom: "Routes kaki", prix: 30, style: "militaire", touches: { route: "#7A7A48", routeMajeure: "#5E5E34", autoroute: "#42421F" } },
    { id: "encre-cuir", nom: "Encre de cuir", prix: 35, style: "western", touches: { encre: "#3A2A18" } },
    { id: "eau-oasis", nom: "Eau d'oasis", prix: 30, style: "western", touches: { eau: "#4FA0A8" } },
    { id: "foret-profonde", nom: "Forêts profondes", prix: 35, style: "nature", touches: { foret: "#2A5A34" } },
    { id: "eau-vive", nom: "Eaux vives", prix: 30, style: "nature", touches: { eau: "#3A9A8A" } }
  ];

  var ENSEIGNES_BOUTIQUE = [
    { id: "cimetieres", nom: "Enseigne des cimetières", prix: 40, note: "une croix sur chaque nécropole" },
    { id: "villes", nom: "Enseigne des villes", prix: 60, note: "villes, bourgs et hameaux prennent leur marque" },
    { id: "bars", nom: "Enseigne des bars et cafés", prix: 35, note: "où se désaltérer sur le chemin" },
    { id: "commerces", nom: "Enseigne des commerces", prix: 45, note: "boutiques, boulangeries, épiceries" },
    { id: "cultes", nom: "Enseigne des lieux de culte", prix: 35, note: "églises, temples et chapelles" },
    { id: "sante", nom: "Enseigne des soins", prix: 40, note: "hôpitaux, pharmacies et cabinets" },
    // Enseignes thématiques (v0.2.27) : une par style, mais comme toutes les
    // enseignes, elles se posent sur n'importe quelle carte : l'Atlas des
    // pionniers peut marquer ses banques sur un parchemin de la Guilde.
    { id: "auberges", nom: "Enseigne des auberges", prix: 40, style: "parchemin", note: "hôtels, restaurants et fast-foods où se restaurer" },
    { id: "chateaux", nom: "Enseigne des châteaux et monuments", prix: 45, style: "fantasy", note: "châteaux, monuments, memorials et œuvres d'art" },
    { id: "savoirs", nom: "Enseigne des savoirs", prix: 40, style: "sf", note: "bibliothèques, écoles et universités" },
    { id: "mairies", nom: "Enseigne des mairies et postes", prix: 35, style: "urbain", note: "mairies et bureaux de poste" },
    { id: "gardes", nom: "Enseigne des gardes et secours", prix: 35, style: "militaire", note: "police et casernes de pompiers" },
    { id: "banques", nom: "Enseigne des banques", prix: 35, style: "western", note: "banques et distributeurs, où piocher l'or" },
    { id: "sommets", nom: "Enseigne des sommets", prix: 45, style: "nature", note: "pics et volcans dessinés en triangle" }
  ];

  var TERRAIN_BOUTIQUE = [
    { id: "topo", nom: "Lignes topographiques", prix: 150, note: "courbes de niveau sur ta carte" },
    { id: "ombrage", nom: "Ombrage du relief", prix: 180, note: "le relief se dessine en creux et en lumière" },
    // v0.2.33 : la grille des coordonnées se vend comme le terrain. Elle naît
    // de l'Atlas sidéral, qui la pose quand il est en usage ; l'achat seul la
    // teinte au style en usage, parchemin compris.
    { id: "grille", nom: "Grille des coordonnées", prix: 140, note: "un quadrillage de longitude et latitude épouse ta carte" }
  ];

  // v0.2.33 : correspondance article de terrain -> calque du rendu, pour
  // dire à l'échoppe quels atlas le posent quand ils sont en usage.
  var CORRESP_TERRAIN = { topo: "contour-lines", ombrage: "ombrage", grille: "grille" };

  var TOPONYMES_BOUTIQUE = [
    { id: "rues", nom: "Noms des rues", prix: 120, note: "chaque voie cartographiée porte son nom le long de son tracé" },
    { id: "quartiers", nom: "Noms des quartiers et lieux-dits", prix: 90, note: "quartiers, faubourgs et hameaux s'écrivent sur la carte" },
    // Toponymes universels (v0.2.27) : ils s'écrivent comme les autres,
    // sur les seules terres déjà cartographiées.
    { id: "rivieres", nom: "Noms des rivières", prix: 110, note: "les cours d'eau portent leur nom le long de leur tracé" },
    { id: "hameaux", nom: "Noms des hameaux et lieux-dits", prix: 80, note: "hameaux et lieux-dits isolés s'écrivent sur la carte" }
  ];

  var POLICES_BOUTIQUE = [
    { id: "regular", nom: "Encre droite", prix: 0, note: "le trait droit de la Guilde (Noto Sans Regular)" },
    { id: "gras", nom: "Encre appuyée", prix: 100, note: "les lettres prennent du poids (Noto Sans Bold)" },
    { id: "italique", nom: "Encre penchée", prix: 90, note: "une main de vagabonde dans les lettres (Noto Sans Italic)" }
  ];

  // v0.2.32 : un atlas complet acheté débloque ses éclats et son enseigne
  // thématique. La possession se dérive à la demande, rien ne migre : les
  // styles déjà achetés reçoivent la refonte et leurs sous-éléments sans
  // re-paiement, et le parchemin offert à tous ne débloque rien (sinon
  // chacun aurait éclats et auberges gratis).
  function styleQuiDebloque(idArticle) {
    for (var c = 0; c < COULEURS_CARTO.length; c++) {
      if (COULEURS_CARTO[c].id === idArticle) return COULEURS_CARTO[c].style || null;
    }
    for (var e = 0; e < ENSEIGNES_BOUTIQUE.length; e++) {
      if (ENSEIGNES_BOUTIQUE[e].id === idArticle) return ENSEIGNES_BOUTIQUE[e].style || null;
    }
    return null;
  }

  function possedeArticle(idArticle) {
    if (idArticle === "parchemin" || idArticle === "regular") return true;
    if (etat.boutique.achats.indexOf(idArticle) !== -1) return true;
    var styleMere = styleQuiDebloque(idArticle);
    return !!styleMere && styleMere !== "parchemin" && etat.boutique.achats.indexOf(styleMere) !== -1;
  }

  function descripteurBoutique() {
    var st = STYLES_CARTO[etat.boutique.style] || STYLES_CARTO.parchemin;
    var couleurs = [];
    for (var i = 0; i < etat.boutique.couleurs.length; i++) {
      for (var c = 0; c < COULEURS_CARTO.length; c++) {
        if (COULEURS_CARTO[c].id === etat.boutique.couleurs[i]) couleurs.push(COULEURS_CARTO[c]);
      }
    }
    var renduStyle = st.rendu || null;
    // v0.2.33 : le terrain que l'atlas en usage porte dans son rendu se pose
    // avec lui (sans achat séparé) ; l'achat seul l'affiche sur n'importe
    // quel style, teinté par le style en usage (RENDU_DEFAUT au parchemin).
    return {
      palette: st.palette,
      couleurs: couleurs,
      topo: !!etat.boutique.topo || !!(renduStyle && renduStyle["contour-lines"]),
      ombrage: !!etat.boutique.ombrage || !!(renduStyle && renduStyle["ombrage"]),
      grille: !!etat.boutique.grille || !!(renduStyle && renduStyle["grille"]),
      enseignes: (etat.boutique.enseignes || []).slice(),
      toponymes: (etat.boutique.toponymes || []).slice(),
      police: etat.boutique.police || "regular",
      style: etat.boutique.style,
      rendu: st.rendu || null,
      // v0.2.121 : la signature de l'atlas en usage voyage au
      // descripteur (les motifs, le casing, le voile signé).
      signature: st.signature || null,
      icones: !!etat.boutique.icones && st.icones === true
    };
  }

  function appliquerBoutiqueCarte() {
    if (Core && typeof Core.appliquerHabillage === "function") {
      Core.appliquerHabillage(descripteurBoutique());
    }
  }

  function acheterArticle(idArticle) {
    // Le négoce se tient dans l'échoppe : hors de portée de voix, pas de vente
    var pA = Core.position();
    if (pA) {
      var echA = echoppeProche(pA[1], pA[0]);
      var dA = Core.distanceMetres(pA[1], pA[0], echA.lat, echA.lon);
      if (dA > ECHOPPE_TOLERANCE_M) {
        Core.statut("Capucine Rey n'est pas à portée de voix : entre dans son échoppe pour négocer.");
        return false;
      }
    }
    // Extension de sac : quatre places de plus, achetable autant de fois
    // que la bourse le permet (article répétitif, jamais « possédé »)
    if (idArticle === "extension-sac") {
      if (Core.data.florins < PRIX_EXTENSION_SAC) {
        Core.statut("Capucine soupire : « L'agrafe de sac coûte " + PRIX_EXTENSION_SAC + " fl, arpenteur. Les coffres des chemins t'attendent. »");
        return false;
      }
      Core.ajouterFlorins(-PRIX_EXTENSION_SAC);
      etat.sacExtensions = (etat.sacExtensions || 0) + 1;
      Core.sauver();
      majBoutique();
      if ($("volet-inventaire") && !$("volet-inventaire").classList.contains("cache")) majInventaire();
      Core.statut("Capucine Rey : « " + PLACES_PAR_EXTENSION + " places de plus, voilà un sac qui respire ! » −" + PRIX_EXTENSION_SAC + " fl. Ton sac porte désormais " + capaciteSac() + " places.");
      return true;
    }
    // Couleur mystère : Capucine tire au hasard une couleur que tu ne possèdes pas
    if (idArticle === "mystere") {
      var libres = [];
      for (var cm = 0; cm < COULEURS_CARTO.length; cm++) {
        // v0.2.32 : jamais revendre un éclat que son atlas débloque déjà
        if (!possedeArticle(COULEURS_CARTO[cm].id)) libres.push(COULEURS_CARTO[cm]);
      }
      if (!libres.length) {
        Core.statut("Capucine Rey : « Tu possèdes déjà toutes mes couleurs, arpenteur. »");
        return false;
      }
      if (Core.data.florins < 10) {
        Core.statut("Capucine soupire : « La couleur mystère coûte 10 fl, arpenteur. Les coffres des chemins t'attendent. »");
        return false;
      }
      var tiree = libres[Math.floor(Math.random() * libres.length)];
      Core.ajouterFlorins(-10);
      etat.boutique.achats.push(tiree.id);
      etat.boutique.couleurs.push(tiree.id);
      Core.sauver();
      appliquerBoutiqueCarte();
      majBoutique();
      Core.statut("Capucine Rey : « Et voilà : " + tiree.nom + " ! Fais-en bon usage, arpenteur. » −10 fl.");
      return true;
    }
    // v0.2.111 : le papier d'inexploré, fourniture de la Cartothèque
    // (script.js grave les feuilles PNG) : une fois possédé, les terres
    // non découvertes des exportations passent du blanc franc aux
    // hachures d'atelier.
    if (idArticle === "papier-inexplorer") {
      if (possedeArticle(idArticle)) return false;
      if (Core.data.florins < PRIX_PAPIER_INEXPLORER) {
        Core.statut("Capucine soupire : « Le papier d'inexploré coûte " + PRIX_PAPIER_INEXPLORER + " fl, arpenteur. Les coffres des chemins t'attendent. »");
        return false;
      }
      Core.ajouterFlorins(-PRIX_PAPIER_INEXPLORER);
      etat.boutique.achats.push("papier-inexplorer");
      Core.sauver();
      majBoutique();
      Core.statut("Capucine Rey : « Le papier d'inexploré, voilà une belle fourniture : tes terres inconnues hachureront avec fierté. » −" + PRIX_PAPIER_INEXPLORER + " fl. La Cartothèque 🖼 suivra.");
      return true;
    }
    // v0.2.127 : les détourés de l'atelier de composition (la page
    // Cartothèque découpe l'emprise du lieu choisi) : le tampon de
    // chasse arrondit à bord organique, la règle cadre en rectangle.
    if (idArticle === "detourage-tampon") {
      if (possedeArticle(idArticle)) return false;
      if (Core.data.florins < PRIX_DETOURE_TAMPON) {
        Core.statut("Capucine soupire : « Le tampon de chasse coûte " + PRIX_DETOURE_TAMPON + " fl, arpenteur. Les coffres des chemins t'attendent. »");
        return false;
      }
      Core.ajouterFlorins(-PRIX_DETOURE_TAMPON);
      etat.boutique.achats.push("detourage-tampon");
      Core.sauver();
      majBoutique();
      Core.statut("Capucine Rey : « Le tampon de chasse, voilà l'outil des vrais bords : ton emprise de l'atelier se découpera en rond organique. » −" + PRIX_DETOURE_TAMPON + " fl. La Cartothèque 🖼 suivra.");
      return true;
    }
    if (idArticle === "detourage-rectangle") {
      if (possedeArticle(idArticle)) return false;
      if (Core.data.florins < PRIX_DETOURE_RECTANGLE) {
        Core.statut("Capucine soupire : « La règle de l'arpenteur coûte " + PRIX_DETOURE_RECTANGLE + " fl, arpenteur. Les coffres des chemins t'attendent. »");
        return false;
      }
      Core.ajouterFlorins(-PRIX_DETOURE_RECTANGLE);
      etat.boutique.achats.push("detourage-rectangle");
      Core.sauver();
      majBoutique();
      Core.statut("Capucine Rey : « La règle de l'arpenteur, nette et franche : ton emprise de l'atelier se cadrera en rectangle. » −" + PRIX_DETOURE_RECTANGLE + " fl. La Cartothèque 🖼 suivra.");
      return true;
    }
    var article = null, famille = "";
    if (STYLES_CARTO[idArticle] && idArticle !== "parchemin") { article = STYLES_CARTO[idArticle]; famille = "style"; }
    else {
      for (var c = 0; c < COULEURS_CARTO.length; c++) {
        if (COULEURS_CARTO[c].id === idArticle) { article = COULEURS_CARTO[c]; famille = "couleur"; break; }
      }
    }
    if (!article) {
      for (var t = 0; t < TERRAIN_BOUTIQUE.length; t++) {
        if (TERRAIN_BOUTIQUE[t].id === idArticle) { article = TERRAIN_BOUTIQUE[t]; famille = "terrain"; break; }
      }
    }
    if (!article) {
      for (var e = 0; e < ENSEIGNES_BOUTIQUE.length; e++) {
        if (ENSEIGNES_BOUTIQUE[e].id === idArticle) { article = ENSEIGNES_BOUTIQUE[e]; famille = "enseigne"; break; }
      }
    }
    if (!article) {
      for (var tp = 0; tp < TOPONYMES_BOUTIQUE.length; tp++) {
        if (TOPONYMES_BOUTIQUE[tp].id === idArticle) { article = TOPONYMES_BOUTIQUE[tp]; famille = "toponyme"; break; }
      }
    }
    if (!article) {
      for (var pl = 0; pl < POLICES_BOUTIQUE.length; pl++) {
        if (POLICES_BOUTIQUE[pl].id === idArticle) { article = POLICES_BOUTIQUE[pl]; famille = "police"; break; }
      }
    }
    if (!article || possedeArticle(idArticle)) return false;
    // v0.2.38 : certains articles se méritent : rang requis, ou exclusivité
    // d'honneur que même l'or n'achète pas
    if (article.rangMinimum && rangArpenteur() < article.rangMinimum) {
      Core.statut("Capucine Rey garde " + article.nom + " sous le comptoir : réservé au rang de " + titreDeRang(article.rangMinimum) + ", arpenteur.");
      return false;
    }
    if (article.exclusif) {
      Core.statut("Capucine Rey : « " + article.nom + " ne se vend pas : la Guilde l'offre " + (article.offre || "à ses Grand Maîtres") + ". »"); // v0.2.58 : chaque exclusif nomme son offreur
      return false;
    }
    if (Core.data.florins < article.prix) {
      Core.statut("Capucine soupire : « " + article.nom + " coûte " + article.prix + " fl, arpenteur. Les coffres des chemins t'attendent. »");
      return false;
    }
    Core.ajouterFlorins(-article.prix);
    etat.boutique.achats.push(idArticle);
    if (famille === "couleur") etat.boutique.couleurs.push(idArticle);
    if (famille === "terrain") etat.boutique[idArticle] = true;
    if (famille === "style") {
      etat.boutique.style = idArticle;
      // v0.2.33 : les pictogrammes de l'atlas acheté s'intègrent d'eux-mêmes
      if (STYLES_CARTO[idArticle].icones) etat.boutique.icones = true;
    }
    if (famille === "enseigne") etat.boutique.enseignes.push(idArticle);
    if (famille === "toponyme") etat.boutique.toponymes.push(idArticle);
    if (famille === "police") etat.boutique.police = idArticle;
    Core.sauver();
    appliquerBoutiqueCarte();
    majBoutique();
    Core.statut("Capucine Rey : « " + article.nom + ", emballé ! Fais-en bon usage, arpenteur. » −" + article.prix + " fl.");
    return true;
  }

  function basculerStyle(idStyle) {
    if (!possedeArticle(idStyle) || !STYLES_CARTO[idStyle]) return;
    etat.boutique.style = idStyle;
    Core.sauver();
    appliquerBoutiqueCarte();
    majBoutique();
    Core.statut("Style en usage : " + STYLES_CARTO[idStyle].nom + ".");
  }

  function basculerCouleur(idCouleur) {
    if (!possedeArticle(idCouleur)) return;
    var ix = etat.boutique.couleurs.indexOf(idCouleur);
    if (ix === -1) etat.boutique.couleurs.push(idCouleur);
    else etat.boutique.couleurs.splice(ix, 1);
    Core.sauver();
    appliquerBoutiqueCarte();
    majBoutique();
  }

  function basculerTerrain(idTerrain) {
    if (!possedeArticle(idTerrain)) return;
    etat.boutique[idTerrain] = !etat.boutique[idTerrain];
    Core.sauver();
    appliquerBoutiqueCarte();
    majBoutique();
  }

  function basculerEnseigne(idEnseigne) {
    if (!possedeArticle(idEnseigne)) return;
    var ix = etat.boutique.enseignes.indexOf(idEnseigne);
    if (ix === -1) etat.boutique.enseignes.push(idEnseigne);
    else etat.boutique.enseignes.splice(ix, 1);
    Core.sauver();
    appliquerBoutiqueCarte();
    majBoutique();
  }

  function basculerToponyme(idToponyme) {
    if (!possedeArticle(idToponyme)) return;
    var ix = etat.boutique.toponymes.indexOf(idToponyme);
    if (ix === -1) etat.boutique.toponymes.push(idToponyme);
    else etat.boutique.toponymes.splice(ix, 1);
    Core.sauver();
    appliquerBoutiqueCarte();
    majBoutique();
  }

  function basculerPolice(idPolice) {
    if (!possedeArticle(idPolice)) return;
    var art = null;
    for (var p = 0; p < POLICES_BOUTIQUE.length; p++) {
      if (POLICES_BOUTIQUE[p].id === idPolice) art = POLICES_BOUTIQUE[p];
    }
    if (!art) return;
    etat.boutique.police = idPolice;
    Core.sauver();
    appliquerBoutiqueCarte();
    majBoutique();
    Core.statut("Police en usage : " + art.nom + ".");
  }

  // v0.2.33 : les pictogrammes des atlas, sous-élément intégré au composer,
  // se replient et se déplient à volonté : posés, ils suivent le style en
  // usage (chaque atlas y met sa signature) ; repliés, les lettres de la
  // Guilde reprennent la pastille.
  function basculerIcones() {
    var st = STYLES_CARTO[etat.boutique.style] || STYLES_CARTO.parchemin;
    if (st.icones !== true) {
      // v0.2.34 : plus de refus muet (la bascule semblait active alors que
      // le style en usage ne porte pas de pictogrammes) : la Guilde dit
      // lequel atlas en déplie.
      Core.statut("Les pictogrammes suivent l'atlas en usage : " + st.nom + " garde les lettres de la Guilde, utilise un atlas à icônes pour déplier ses symboles.");
      return false;
    }
    etat.boutique.icones = !etat.boutique.icones;
    Core.sauver();
    appliquerBoutiqueCarte();
    majComposer();
    Core.statut(etat.boutique.icones
      ? "Icônes dépliées : les symboles du style en usage remplacent les lettres des enseignes."
      : "Icônes repliées : les lettres de la Guilde reprennent la pastille.");
    return true;
  }

  // ------------------------------------------------------------------
  // Optique de Barnabé Rouquin : instruments de triangulation, jumelles,
  // longues-vues et boussoles de collection.
  // ------------------------------------------------------------------
  var OUTILS_OPTIQUE = [
    { id: "triangulation", nom: "Instrument de triangulation", prix: 250, note: "l'art des trois visées rejoint ta panoplie : le bouton 🔭 Visée s'éveille" },
    { id: "jumelles", nom: "Jumelles de marine", prix: 180, note: "chaque visée porte 400 m plus loin ; depuis une hauteur, l'altitude pèse une fois et demie" },
    { id: "longuevue", nom: "Longue-vue de belvédère", prix: 450, note: "chaque visée porte 1 000 m plus loin ; depuis une hauteur, l'altitude pèse double" },
    // v0.2.37 : la pochette de marqueurs de l'arpenteur. Le tracé et la
    // suppression vivent dans script.js (appui long sur la carte) ; la
    // porte d'entrée du commerce reste ici, comme tout l'optique.
    { id: "marqueurs", nom: "Pochette de marqueurs", prix: 90, note: "croix noire et maison de l'arpenteur : un appui long sur la carte pose un repère à toi, avec itinéraire au clic" }
  ];

  var BOUSSOLES_OPTIQUE = {
    guilde: { nom: "Rose de la Guilde", prix: 0 },
    marine: { nom: "Boussole de marine", prix: 60 },
    celeste: { nom: "Boussole céleste", prix: 90 },
    campagne: { nom: "Boussole de campagne", prix: 120 },
    // v0.2.44 : la rose des vents gravée, don du rang d'Arpenteur, devient
    // une boussole : elle remplace le compas, plus d'ornement sur la carte.
    rose: { nom: "Rose des vents gravée", prix: 120 }
  };

  function possedeOptique(idArticle) {
    return idArticle === "guilde" || etat.optique.achats.indexOf(idArticle) !== -1;
  }

  // Le bonus de portée des visées : jumelles et longue-vue se cumulent ;
  // la Lunette d'approche (v0.2.38, don du rang de Grand Maître, jamais en
  // vente) s'y ajoute de la même façon.
  function bonusPorteeVisee() {
    var bonus = 0;
    if (possedeOptique("jumelles")) bonus += 400;
    if (possedeOptique("longuevue")) bonus += 1000;
    if (possedeOptique("lunette")) bonus += 600;
    return bonus;
  }

  // L'optique n'ajoute pas que des mètres : elle amplifie le gain que
  // l'altitude procure à chaque visée. Nu : x1 ; jumelles : x1,5 ;
  // longue-vue : x2 ; les deux se cumulent : x3. Depuis une hauteur,
  // la qualité de l'équipement change vraiment la donne.
  function facteurAltitudeVisee() {
    var facteur = 1;
    if (possedeOptique("jumelles")) facteur *= 1.5;
    if (possedeOptique("longuevue")) facteur *= 2;
    return facteur;
  }

  // ------------------------------------------------------------------
  // v0.2.38 : les dons des honneurs. La Guilde offre un instrument (ou un
  // atlas) à chaque rang franchi ; script.js verse les dotations et tient
  // les drapeaux (data.honneurs), ici vit l'application sur l'état du
  // commerce. L'article déjà possédé ne se donne pas deux fois : script.js
  // le rembourse alors à son prix.
  // ------------------------------------------------------------------
  function donOffert(idArticle) {
    var d = (Core && Core.data && Core.data.honneurs && Core.data.honneurs.dons) || null;
    return !!(d && d[idArticle] === true);
  }

  function appliquerDonHonneur(don) {
    if (!don || !don.id) return null;
    if (don.type === "style") {
      if (!STYLES_CARTO[don.id]) return null;
      if (possedeArticle(don.id)) return false;
      etat.boutique.achats.push(don.id);
      if (STYLES_CARTO[don.id].icones) etat.boutique.icones = true;
      etat.boutique.style = don.id; // l'atlas d'honneur s'applique en arrivant
      Core.sauver();
      appliquerBoutiqueCarte();
      if ($("volet-boutique") && !$("volet-boutique").classList.contains("cache")) majBoutique();
      return true;
    }
    if (possedeOptique(don.id)) return false;
    etat.optique.achats.push(don.id);
    // v0.2.44 : la rose des vents, don du rang d'Arpenteur, devient la
    // boussole en usage en arrivant (elle remplace le compas).
    if (don.id === "rose") {
      etat.optique.boussole = "rose";
      appliquerBoussoleCarte();
    }
    Core.sauver();
    if ($("volet-optique") && !$("volet-optique").classList.contains("cache")) majOptique();
    return true;
  }

  function acheterOptique(idArticle) {
    // Le négoce se tient dans l'optique : hors de portée de voix, pas de vente
    var pA = Core.position();
    if (pA) {
      var optA = optiqueProche(pA[1], pA[0]);
      var dA = Core.distanceMetres(pA[1], pA[0], optA.lat, optA.lon);
      if (dA > ECHOPPE_TOLERANCE_M) {
        Core.statut("Barnabé Rouquin n'est pas à portée de voix : entre dans son optique pour négocer.");
        return false;
      }
    }
    var article = null, famille = "outil";
    for (var o = 0; o < OUTILS_OPTIQUE.length; o++) {
      if (OUTILS_OPTIQUE[o].id === idArticle) { article = OUTILS_OPTIQUE[o]; break; }
    }
    if (!article && BOUSSOLES_OPTIQUE[idArticle]) { article = BOUSSOLES_OPTIQUE[idArticle]; famille = "boussole"; }
    if (!article || possedeOptique(idArticle)) return false;
    // v0.2.38 : certains instruments ne se vendent qu'à un rang acquis
    if (article.rangMinimum && rangArpenteur() < article.rangMinimum) {
      Core.statut("Barnabé Rouquin garde " + article.nom + " sous le comptoir : réservé au rang de " + titreDeRang(article.rangMinimum) + ", arpenteur.");
      return false;
    }
    if (article.exclusif) {
      Core.statut("Barnabé Rouquin : « " + article.nom + " ne se vend pas : la Guilde l'offre " + (article.offre || "à ses Grand Maîtres") + ". »"); // v0.2.58 : chaque exclusif nomme son offreur
      return false;
    }
    if (Core.data.florins < article.prix) {
      Core.statut("Barnabé Rouquin hausse le sourcil : « " + article.nom + " coûte " + article.prix + " fl, arpenteur. Les coffres des chemins t'attendent. »");
      return false;
    }
    Core.ajouterFlorins(-article.prix);
    etat.optique.achats.push(idArticle);
    if (famille === "boussole") etat.optique.boussole = idArticle;
    Core.sauver();
    if (famille === "boussole") appliquerBoussoleCarte();
    majOptique();
    Core.statut("Barnabé Rouquin : « " + article.nom + ", emballé ! Fais-en bon usage, arpenteur. » −" + article.prix + " fl.");
    return true;
  }

  function basculerBoussole(idBoussole) {
    if (!possedeOptique(idBoussole) || !BOUSSOLES_OPTIQUE[idBoussole]) return;
    etat.optique.boussole = idBoussole;
    Core.sauver();
    appliquerBoussoleCarte();
    majOptique();
    majBoussoles();
    Core.statut("Boussole en usage : " + BOUSSOLES_OPTIQUE[idBoussole].nom + ".");
  }

  // ------------------------------------------------------------------
  // v0.2.59 : la graineterie de Timothée Sauvage, grainetier de la
  // Guilde. Trois outils de botanique, la loupe de campagne refusée
  // (arbitrage de Benjamin) : la Guilde prête ses lettres de créance,
  // le grainetier vend ce qui se porte. L'achat vit dans la boutique de
  // la sauvegarde (etat.boutique.achats), les effets se posent au boot
  // comme à l'achat. L'échoppe ne pousse qu'au second livre.
  // ------------------------------------------------------------------
  var GRAINETERIE_ARTICLES = [
    { id: "carnet-cuir", nom: "Carnet relié cuir", prix: 70, effet: "le carnet de croquis gagne douze pages par onglet au lieu de huit" },
    { id: "couleurs-fines", nom: "Boîte de couleurs fines", prix: 90, effet: "cinq encres fines de plus au croquis : carmin, outremer, vert de sève, brun de noix, gris de futaie" },
    { id: "secateur", nom: "Sécateur d'argent", prix: 120, effet: "primes taillées : la Guilde verse 50 % de florins de plus sur les commissions de botanique (herbier, croquis botanique)" }
  ];

  function acheterBotanique(idArticle) {
    // Le négoce se tient dans la graineterie : hors de portée de voix, pas de vente
    var pA = Core.position();
    if (pA) {
      var sauA = graineterieProche(pA[1], pA[0]);
      var dA = Core.distanceMetres(pA[1], pA[0], sauA.lat, sauA.lon);
      if (dA > ECHOPPE_TOLERANCE_M) {
        Core.statut("Timothée Sauvage n'est pas à portée de voix : entre dans sa graineterie pour négocer.");
        return false;
      }
    }
    var article = null;
    for (var g = 0; g < GRAINETERIE_ARTICLES.length; g++) {
      if (GRAINETERIE_ARTICLES[g].id === idArticle) { article = GRAINETERIE_ARTICLES[g]; break; }
    }
    if (!article) return false;
    if (!livreOuvert(2)) {
      Core.statut("Timothée Sauvage n'ouvre sa graineterie qu'au second livre de la Guilde.");
      return false;
    }
    if (possedeArticle(idArticle)) return false; // déjà possédé : la vitrine ne montre plus le bouton
    if (Core.data.florins < article.prix) {
      Core.statut("Timothée Sauvage sourit : « " + article.nom + " coûte " + article.prix + " fl, arpenteur. Les graines, elles, sont gratuites. »");
      return false;
    }
    Core.ajouterFlorins(-article.prix);
    etat.boutique.achats.push(idArticle);
    appliquerEffetBotanique(idArticle);
    Core.sauver();
    if ($("volet-graineterie") && !$("volet-graineterie").classList.contains("cache")) majGraineterie();
    Core.statut("Timothée Sauvage : « " + article.nom + ", emballé dans du jute ! Fais-en pousser bon usage. » −" + article.prix + " fl.");
    return true;
  }

  // Les effets des outils de botanique se posent au boot aussi bien qu'à
  // l'achat : le carnet relié cuir élargit ses pages, la boîte de
  // couleurs fines étend la palette du croquis. Le sécateur, lui, se
  // lit à la volée dans terminerCommission. Chaque réglage est gardé :
  // un module absent ou antérieur ne fait jamais planter le négoce.
  function appliquerEffetBotanique(idArticle) {
    if (idArticle === "carnet-cuir" && CARN && typeof CARN.reglerPagesMax === "function") CARN.reglerPagesMax(12);
    if (idArticle === "couleurs-fines" && MJ && typeof MJ.reglerEncresFines === "function") MJ.reglerEncresFines(true);
  }

  function majGraineterie() {
    var corps = $("corps-graineterie");
    if (!corps) return;
    corps.textContent = "";
    var intro = document.createElement("div");
    intro.className = "journal-info";
    intro.innerHTML = "<strong>Timothée Sauvage</strong> · outils de botanique · <strong>" + Core.data.florins + " fl</strong> en bourse. « Mes outils ne nomment pas les plantes, arpenteur : ils font mieux presser, mieux dessiner, mieux payer. »";
    corps.appendChild(intro);
    for (var g = 0; g < GRAINETERIE_ARTICLES.length; g++) {
      (function (article) {
        var possede = possedeArticle(article.id);
        var texte = article.nom + (possede ? " · à toi" : " · " + article.prix + " fl") + " — " + article.effet;
        var boutons = [];
        if (!possede) {
          boutons.push(boutonBoutique("Acheter (" + article.prix + " fl)", function () { acheterBotanique(article.id); }));
        } else {
          var pris = document.createElement("span");
          pris.className = "sac-valeur";
          pris.textContent = "possédé";
          boutons.push(pris);
        }
        corps.appendChild(ligneBoutique(texte, boutons));
      })(GRAINETERIE_ARTICLES[g]);
    }
    corps.appendChild(texteBloc("La graineterie ne pousse qu'au second livre de la Guilde : ses outils servent le Cabinet du naturaliste. La loupe de campagne, elle, ne se vendra jamais : la Guilde prête ses lettres de créance."));
  }

  function ouvrirGraineterie() {
    var p = Core.position();
    if (!p) {
      Core.statut("Position inconnue : active la localisation pour trouver la graineterie.");
      return;
    }
    var sau = graineterieProche(p[1], p[0]);
    var d = Core.distanceMetres(p[1], p[0], sau.lat, sau.lon);
    if (d > RAYON_ACTIVATION_M) {
      Core.statut("La graineterie de Timothée Sauvage est à " + versChaine(d) + " : approche-toi pour y négoce.");
      return;
    }
    majGraineterie();
    afficherVolet("volet-graineterie");
  }

  // v0.2.48 : le menu ◆ Boussoles, sans retourner à l'optique. La Guilde
  // tient ses roses à portée de main : seules les acquisitions se
  // négocient encore chez Barnabé Rouquin (prix rappelé sur place).
  function majBoussoles() {
    var corps = $("corps-boussoles");
    if (!corps) return;
    corps.textContent = "";
    var intro = document.createElement("div");
    intro.className = "journal-info";
    intro.innerHTML = "La rose de la boussole de la carte change d'un appui, où que tu sois. Les instruments non possédés se négocient chez <strong>Barnabé Rouquin</strong> (" + Core.data.florins + " fl en bourse).";
    corps.appendChild(intro);
    for (var bid in BOUSSOLES_OPTIQUE) {
      (function (idB) {
        var b = BOUSSOLES_OPTIQUE[idB];
        var possede = possedeOptique(idB);
        var enUsage = etat.optique.boussole === idB;
        var boutons = [];
        if (!possede) {
          var chez = document.createElement("span");
          chez.className = "sac-valeur";
          chez.textContent = "chez Barnabé · " + b.prix + " fl";
          boutons.push(chez);
        } else if (!enUsage) {
          boutons.push(boutonBoutique("Utiliser", function () { basculerBoussole(idB); }));
        } else {
          var usage = document.createElement("span");
          usage.className = "sac-valeur";
          usage.textContent = "en usage";
          boutons.push(usage);
        }
        corps.appendChild(ligneBoutique(b.nom, boutons));
      })(bid);
    }
    corps.appendChild(texteBloc("Un appui sur la rose de la carte remet le nord ; la rose reste tournée comme la carte quand tu tournes."));
  }

  function ouvrirBoussoles() {
    afficherVolet("volet-boussoles");
    majBoussoles();
  }

  // La rose de la boussole de guilde se change au moyeu d'une classe CSS :
  // le contrôle MapLibre garde son moyeu, la rose devient celle de la
  // collection, la Rose des vents gravée comprise (v0.2.44).
  function appliquerBoussoleCarte() {
    var boutons = document.querySelectorAll(".maplibregl-ctrl-compass");
    for (var i = 0; i < boutons.length; i++) {
      boutons[i].classList.remove("boussole-marine", "boussole-celeste", "boussole-campagne", "boussole-rose");
      if (etat.optique.boussole !== "guilde") boutons[i].classList.add("boussole-" + etat.optique.boussole);
    }
  }

  function majOptique() {
    var corps = $("corps-optique");
    if (!corps) return;
    corps.textContent = "";
    var intro = document.createElement("div");
    intro.className = "journal-info";
    intro.innerHTML = "<strong>Barnabé Rouquin</strong> · instruments de cartographie · <strong>" + Core.data.florins + " fl</strong> en bourse. « Viser loin, arpenteur, c'est déjà cartographier. »";
    corps.appendChild(intro);

    var instruments = blocDeplie("◆ Instruments du triangulateur", true, "optique-instruments");
    for (var o = 0; o < OUTILS_OPTIQUE.length; o++) {
      (function (art) {
        var possede = possedeOptique(art.id);
        var boutons = [];
        if (!possede) {
          boutons.push(boutonBoutique("Acheter (" + art.prix + " fl)", function () { acheterOptique(art.id); }));
        } else {
          var usage = document.createElement("span");
          usage.className = "sac-valeur";
          usage.textContent = donOffert(art.id) ? "offert par la Guilde" : "possédé"; // v0.2.38 : les dons d'honneur se lisent à la vitrine
          boutons.push(usage);
        }
        instruments.appendChild(ligneBoutique(art.nom + (possede ? " · " + art.note : " · " + art.note + " · " + art.prix + " fl"), boutons));
      })(OUTILS_OPTIQUE[o]);
    }
    // v0.2.38 : la Lunette d'approche, don du rang de Grand Maître, ne se
    // vend pas : elle n'apparaît chez Barnabé qu'une fois offerte.
    if (possedeOptique("lunette")) {
      var offerte = document.createElement("span");
      offerte.className = "sac-valeur";
      offerte.textContent = "offerte par la Guilde";
      instruments.appendChild(ligneBoutique("Lunette d'approche · chaque visée porte 600 m plus loin", [offerte]));
    }
    instruments.appendChild(texteBloc("L'Instrument de triangulation éveille le bouton 🔭 Visée : trois photos du paysage, prises dans trois directions, dessinent un triangle dont le cœur rejoint la carte. Les jumelles et la longue-vue allongent chaque visée, et depuis une hauteur leur optique amplifie le gain d'altitude."));
    corps.appendChild(instruments);

    var boussoles = blocDeplie("◆ Boussoles de la Guilde", false, "optique-boussoles");
    for (var bid in BOUSSOLES_OPTIQUE) {
      (function (idB) {
        var b = BOUSSOLES_OPTIQUE[idB];
        var possede = possedeOptique(idB);
        var enUsage = etat.optique.boussole === idB;
        var boutons = [];
        if (!possede) {
          boutons.push(boutonBoutique("Acheter (" + b.prix + " fl)", function () { acheterOptique(idB); }));
        } else if (!enUsage) {
          boutons.push(boutonBoutique("Utiliser", function () { basculerBoussole(idB); }));
        } else {
          var usage = document.createElement("span");
          usage.className = "sac-valeur";
          usage.textContent = "en usage";
          boutons.push(usage);
        }
        boussoles.appendChild(ligneBoutique(b.nom + (possede ? "" : " · " + b.prix + " fl"), boutons));
      })(bid);
    }
    boussoles.appendChild(texteBloc("La boussole de guilde, en bas à gauche de la carte, change de rose selon l'instrument choisi : la rose reste tournée comme la carte."));
    corps.appendChild(boussoles);
  }

  function ouvrirOptique() {
    // L'optique se visite sur place : sans position ou hors du rayon, Barnabé ne t'ouvre pas
    var p = Core.position();
    if (!p) {
      Core.statut("Position inconnue : active la localisation pour trouver l'optique de Barnabé.");
      return;
    }
    var opt = optiqueProche(p[1], p[0]);
    var d = Core.distanceMetres(p[1], p[0], opt.lat, opt.lon);
    if (d > RAYON_ACTIVATION_M) {
      Core.statut("L'optique de Barnabé Rouquin est à " + versChaine(d) + " : approche-toi pour y négoce.");
      return;
    }
    majOptique();
    afficherVolet("volet-optique");
  }

  // v0.2.40 : la symbologie du composer se voit, elle ne se lit pas.
  // Les couleurs achetées montrent leurs vraies pastilles, les styles
  // leur papier, leur encre et leur eau, les polices leur rendu.
  function pastilleComposer(couleur) {
    var p = document.createElement("span");
    p.className = "leg-swatch";
    p.style.background = couleur;
    return p;
  }

  function pastillesTouches(touches) {
    var pastilles = [];
    for (var cle in touches) {
      if (touches.hasOwnProperty(cle)) pastilles.push(pastilleComposer(touches[cle]));
    }
    return pastilles;
  }

  function pastillesStyle(idStyle) {
    var st = STYLES_CARTO[idStyle];
    var palette = st && st.palette ? st.palette : { papier: "#F3EAD8", encre: "#2E2618", eau: "#7FA8C9" };
    return [pastilleComposer(palette.papier), pastilleComposer(palette.encre), pastilleComposer(palette.eau)];
  }

  function echantillonPolice(idPolice) {
    var e = document.createElement("span");
    e.className = "sac-valeur";
    e.textContent = "Aa";
    e.style.fontWeight = idPolice === "gras" ? "bold" : "normal";
    e.style.fontStyle = idPolice === "italique" ? "italic" : "normal";
    return e;
  }

  function ligneBoutique(texte, boutons, pastilles) {
    var ligne = document.createElement("div");
    ligne.className = "sac-ligne";
    var identite = document.createElement("span");
    identite.className = "sac-objet";
    identite.textContent = texte;
    ligne.appendChild(identite);
    // v0.2.40 : la symbologie se voit, juste après le nom, avant les
    // boutons : l'identité reste le premier enfant de la ligne.
    if (pastilles && pastilles.length) {
      for (var pi = 0; pi < pastilles.length; pi++) ligne.appendChild(pastilles[pi]);
    }
    for (var i = 0; i < boutons.length; i++) ligne.appendChild(boutons[i]);
    return ligne;
  }

  function boutonBoutique(texte, action) {
    var b = document.createElement("button");
    b.type = "button";
    b.className = "btn-secondaire";
    b.textContent = texte;
    b.addEventListener("click", action);
    return b;
  }

  function majBoutique() {
    var corps = $("corps-boutique");
    if (!corps) return;
    corps.textContent = "";
    var intro = document.createElement("div");
    intro.className = "journal-info";
    intro.innerHTML = "<strong>Capucine Rey</strong> · fournitures et styles · <strong>" + Core.data.florins + " fl</strong> en bourse. « Les couleurs, arpenteur, ça s'achète comme ça se gagne : en marchant. »";
    corps.appendChild(intro);

    var styles = blocDeplie("◆ Styles de cartographie (complets)", true, "boutique-styles");
    for (var sid in STYLES_CARTO) {
      (function (idStyle) {
        var st = STYLES_CARTO[idStyle];
        var possede = possedeArticle(idStyle);
        var enUsage = etat.boutique.style === idStyle;
        // v0.2.38 : l'exclusif d'honneur ne s'affiche jamais avec un prix,
        // l'article à rang requis ne montre le sien qu'au rang atteint ;
        // v0.2.58 : chaque exclusif nomme son offreur (Grand Maître, fin du second livre)
        var texte = st.nom + (possede ? "" :
          (st.exclusif ? " · jamais en vente : la Guilde l'offre " + (st.offre || "au rang de Grand Maître") :
          (st.rangMinimum && rangArpenteur() < st.rangMinimum ? " · réservé au rang de " + titreDeRang(st.rangMinimum) :
          " · " + st.prix + " fl")));
        var boutons = [];
        if (!possede) {
          if (st.exclusif) {
            var jamais = document.createElement("span");
            jamais.className = "sac-valeur";
            jamais.textContent = "l'or ne l'achète pas";
            boutons.push(jamais);
          } else if (st.rangMinimum && rangArpenteur() < st.rangMinimum) {
            var rangVitrine = document.createElement("span");
            rangVitrine.className = "sac-valeur";
            rangVitrine.textContent = "rang requis";
            boutons.push(rangVitrine);
          } else {
            boutons.push(boutonBoutique("Acheter (" + st.prix + " fl)", function () { acheterArticle(idStyle); }));
          }
        } else if (!enUsage) {
          boutons.push(boutonBoutique("Utiliser", function () { basculerStyle(idStyle); }));
        } else {
          var usage = document.createElement("span");
          usage.className = "sac-valeur";
          usage.textContent = "en usage";
          boutons.push(usage);
        }
        styles.appendChild(ligneBoutique(texte, boutons));
      })(sid);
    }
    styles.appendChild(texteBloc("Un style complet recolore toute la carte : papier, encre, terrains, routes et accent."));
    corps.appendChild(styles);

    var couleurs = blocDeplie("◆ Couleurs libres (composer sa carte)", false, "boutique-couleurs");
    // Couleur mystère : Capucine tire une couleur que tu ne possèdes pas
    (function () {
      var boutonsM = [];
      var reste = 0;
      for (var rm = 0; rm < COULEURS_CARTO.length; rm++) {
        // v0.2.32 : le mystère fuit aussi les éclats débloqués par un atlas
        if (!possedeArticle(COULEURS_CARTO[rm].id)) reste++;
      }
      if (!reste) {
        var complet = document.createElement("span");
        complet.className = "sac-valeur";
        complet.textContent = "collection complète";
        boutonsM.push(complet);
      } else {
        boutonsM.push(boutonBoutique("Tenter (10 fl)", function () { acheterArticle("mystere"); }));
      }
      couleurs.appendChild(ligneBoutique("Couleur mystère · Capucine tire au hasard une couleur que tu ne possèdes pas" + (reste ? " (" + reste + " restante(s))" : ""), boutonsM));
    })();
    function ajouterLigneCouleur(col, conteneur) {
      var possede = possedeArticle(col.id);
      var active = etat.boutique.couleurs.indexOf(col.id) !== -1;
      var inclu = styleQuiDebloque(col.id);
      var inclus = inclu && inclu !== "parchemin" && etat.boutique.achats.indexOf(inclu) !== -1 &&
        etat.boutique.achats.indexOf(col.id) === -1;
      var boutons = [];
      if (!possede) {
        boutons.push(boutonBoutique("Acheter (" + col.prix + " fl)", function () { acheterArticle(col.id); }));
      } else {
        boutons.push(boutonBoutique(active ? "Replier" : "Déplier", function () { basculerCouleur(col.id); }));
      }
      var suffixe = inclus
        ? " · inclus dans " + (/^[AEIOUYÉÈÊÀ]/i.test(STYLES_CARTO[inclu].nom) ? "l'" : "") + STYLES_CARTO[inclu].nom
        : (possede ? "" : " · " + col.prix + " fl");
      conteneur.appendChild(ligneBoutique(col.nom + suffixe, boutons));
    }
    for (var c = 0; c < COULEURS_CARTO.length; c++) {
      if (COULEURS_CARTO[c].style) continue; // les éclats thématiques se vendent groupés par atlas
      ajouterLigneCouleur(COULEURS_CARTO[c], couleurs);
    }
    couleurs.appendChild(texteBloc("Chaque couleur achetée se plaque par-dessus le style en usage : compose ta propre cartographie, tu peux déplier et replier à volonté."));
    corps.appendChild(couleurs);

    // Éclats thématiques (v0.2.27) : les touches nées d'un atlas précis se
    // vendent groupées sous leur style d'origine, mais elles teignent
    // n'importe quelle carte, comme les couleurs libres.
    for (var sid in STYLES_CARTO) {
      (function (idStyle) {
        var groupe = [];
        for (var cg = 0; cg < COULEURS_CARTO.length; cg++) {
          if (COULEURS_CARTO[cg].style === idStyle) groupe.push(COULEURS_CARTO[cg]);
        }
        if (!groupe.length) return;
        var nomStyle = STYLES_CARTO[idStyle].nom;
        var elision = /^[AEIOUYÉÈÊÀ]/i.test(nomStyle) ? "l'" : "";
        var eclats = blocDeplie("◆ Éclats de " + elision + nomStyle, false, "boutique-eclats-" + idStyle);
        for (var eg = 0; eg < groupe.length; eg++) ajouterLigneCouleur(groupe[eg], eclats);
        eclats.appendChild(texteBloc("Des touches nées de cet atlas : elles se plaquent par-dessus n'importe quel style, comme les couleurs libres."));
        corps.appendChild(eclats);
      })(sid);
    }

    var enseignes = blocDeplie("◆ Enseignes de cartographie", false, "boutique-enseignes");
    for (var e = 0; e < ENSEIGNES_BOUTIQUE.length; e++) {
      (function (art) {
        var possede = possedeArticle(art.id);
        var inclu = styleQuiDebloque(art.id);
        var inclus = inclu && inclu !== "parchemin" && etat.boutique.achats.indexOf(inclu) !== -1 &&
          etat.boutique.achats.indexOf(art.id) === -1;
        var active = possede && etat.boutique.enseignes.indexOf(art.id) !== -1;
        var boutons = [];
        if (!possede) {
          boutons.push(boutonBoutique("Acheter (" + art.prix + " fl)", function () { acheterArticle(art.id); }));
        } else {
          boutons.push(boutonBoutique(active ? "Replier" : "Déplier", function () { basculerEnseigne(art.id); }));
        }
        var suffixeE = inclus
          ? " · inclus dans " + (/^[AEIOUYÉÈÊÀ]/i.test(STYLES_CARTO[inclu].nom) ? "l'" : "") + STYLES_CARTO[inclu].nom
          : (possede ? "" : " · " + art.prix + " fl");
        enseignes.appendChild(ligneBoutique(art.nom + " · " + art.note + suffixeE, boutons));
      })(ENSEIGNES_BOUTIQUE[e]);
    }
    enseignes.appendChild(texteBloc("Chaque enseigne achetée pose ses symboles directement sur ta carte, là où le monde les porte : cimetières, villes, bars, commerces, lieux de culte, soins, auberges, châteaux, savoirs, mairies, gardes, banques et sommets. Une enseigne née d'un atlas fonctionne sur tous les styles : les banques de l'Atlas des pionniers se posent aussi bien sur un parchemin de la Guilde. Elles ne se dessinent que sur les terres déjà cartographiées."));
    corps.appendChild(enseignes);

    var toponymes = blocDeplie("◆ Toponymes de la carte", false, "boutique-toponymes");
    for (var tp = 0; tp < TOPONYMES_BOUTIQUE.length; tp++) {
      (function (art) {
        var possede = possedeArticle(art.id);
        var actif = possede && etat.boutique.toponymes.indexOf(art.id) !== -1;
        var boutons = [];
        if (!possede) {
          boutons.push(boutonBoutique("Acheter (" + art.prix + " fl)", function () { acheterArticle(art.id); }));
        } else {
          boutons.push(boutonBoutique(actif ? "Replier" : "Déplier", function () { basculerToponyme(art.id); }));
        }
        toponymes.appendChild(ligneBoutique(art.nom + " · " + art.note + (possede ? "" : " · " + art.prix + " fl"), boutons));
      })(TOPONYMES_BOUTIQUE[tp]);
    }
    toponymes.appendChild(texteBloc("Les toponymes achetés n'écrivent leurs noms que sur les terres déjà cartographiées : le papier vierge garde ses secrets."));
    corps.appendChild(toponymes);

    var polices = blocDeplie("◆ Polices de caractère", false, "boutique-polices");
    for (var pl = 0; pl < POLICES_BOUTIQUE.length; pl++) {
      (function (art) {
        var possede = possedeArticle(art.id);
        var enUsage = etat.boutique.police === art.id;
        var boutons = [];
        if (!possede) {
          boutons.push(boutonBoutique("Acheter (" + art.prix + " fl)", function () { acheterArticle(art.id); }));
        } else if (!enUsage) {
          boutons.push(boutonBoutique("Utiliser", function () { basculerPolice(art.id); }));
        } else {
          var usage = document.createElement("span");
          usage.className = "sac-valeur";
          usage.textContent = "en usage";
          boutons.push(usage);
        }
        polices.appendChild(ligneBoutique(art.nom + " · " + art.note + (possede ? "" : " · " + art.prix + " fl"), boutons));
      })(POLICES_BOUTIQUE[pl]);
    }
    polices.appendChild(texteBloc("La police en usage habille les noms de lieux de ta carte (glyphes OpenFreeMap : familles Noto Sans)."));
    corps.appendChild(polices);

    var terrain = blocDeplie("◆ Éléments de terrain", false, "boutique-terrain");
    for (var t = 0; t < TERRAIN_BOUTIQUE.length; t++) {
      (function (art) {
        var possede = possedeArticle(art.id);
        var actif = !!etat.boutique[art.id];
        var boutons = [];
        if (!possede) {
          boutons.push(boutonBoutique("Acheter (" + art.prix + " fl)", function () { acheterArticle(art.id); }));
        } else {
          boutons.push(boutonBoutique(actif ? "Replier" : "Déplier", function () { basculerTerrain(art.id); }));
        }
        // v0.2.33 : les atlas qui portent l'élément dans leur rendu le posent
        // quand ils sont en usage ; l'achat seul reste le seul chemin pour
        // l'afficher sur les styles qui ne le portent pas (prix conservé).
        var poseurs = [];
        for (var sidT in STYLES_CARTO) {
          if (sidT === "parchemin") continue;
          var stT = STYLES_CARTO[sidT];
          if (stT.rendu && stT.rendu[CORRESP_TERRAIN[art.id]] && possedeArticle(sidT)) poseurs.push(stT.nom);
        }
        var suffixeT = poseurs.length ? " · posé aussi en usage par : " + poseurs.join(", ") : "";
        terrain.appendChild(ligneBoutique(art.nom + (possede ? " · " + art.note : " · " + art.note + " · " + art.prix + " fl") + suffixeT, boutons));
      })(TERRAIN_BOUTIQUE[t]);
    }
    terrain.appendChild(texteBloc("Les lignes topographiques tracent les courbes de niveau ; l'ombrage dessine le relief en creux et en lumière ; la grille gradue ton territoire. Chaque élément se pose avec l'atlas qui le porte quand cet atlas est en usage, et s'achète ici pour l'afficher sur n'importe quel style. (Modèle d'élévation Mapzen, tuiles AWS.)"));
    corps.appendChild(terrain);

    var fournitures = blocDeplie("◆ Fournitures de l'arpenteur", false, "boutique-fournitures");
    (function () {
      var boutonsExt = [];
      boutonsExt.push(boutonBoutique("Étendre (+" + PRIX_EXTENSION_SAC + " fl)", function () { acheterArticle("extension-sac"); }));
      fournitures.appendChild(ligneBoutique("Extension de sac (+" + PLACES_PAR_EXTENSION + " places) · ton sac porte " + capaciteSac() + " places, " + typesSac() + " prise(s)", boutonsExt));
    })();
    (function () {
      var possedePapier = possedeArticle("papier-inexplorer");
      var boutonsPapier = [];
      if (!possedePapier) {
        boutonsPapier.push(boutonBoutique("Acheter (" + PRIX_PAPIER_INEXPLORER + " fl)", function () { acheterArticle("papier-inexplorer"); }));
      } else {
        var gPapier = document.createElement("span");
        gPapier.className = "sac-valeur";
        gPapier.textContent = "possédé";
        boutonsPapier.push(gPapier);
      }
      fournitures.appendChild(ligneBoutique("Papier d'inexploré (Cartothèque) · hachure les terres non découvertes de tes feuilles PNG" + (possedePapier ? "" : " · " + PRIX_PAPIER_INEXPLORER + " fl"), boutonsPapier));
    })();
    (function () {
      var possedeTampon = possedeArticle("detourage-tampon");
      var boutonsTampon = [];
      if (!possedeTampon) {
        boutonsTampon.push(boutonBoutique("Acheter (" + PRIX_DETOURE_TAMPON + " fl)", function () { acheterArticle("detourage-tampon"); }));
      } else {
        var gTampon = document.createElement("span");
        gTampon.className = "sac-valeur";
        gTampon.textContent = "possédé";
        boutonsTampon.push(gTampon);
      }
      fournitures.appendChild(ligneBoutique("Tampon de chasse (Cartothèque de l'atelier) · découpe l'emprise de la feuille composée en rond à bord organique" + (possedeTampon ? "" : " · " + PRIX_DETOURE_TAMPON + " fl"), boutonsTampon));
    })();
    (function () {
      var possedeRegle = possedeArticle("detourage-rectangle");
      var boutonsRegle = [];
      if (!possedeRegle) {
        boutonsRegle.push(boutonBoutique("Acheter (" + PRIX_DETOURE_RECTANGLE + " fl)", function () { acheterArticle("detourage-rectangle"); }));
      } else {
        var gRegle = document.createElement("span");
        gRegle.className = "sac-valeur";
        gRegle.textContent = "possédé";
        boutonsRegle.push(gRegle);
      }
      fournitures.appendChild(ligneBoutique("Règle de l'arpenteur (Cartothèque de l'atelier) · cadre l'emprise de la feuille composée en rectangle net" + (possedeRegle ? "" : " · " + PRIX_DETOURE_RECTANGLE + " fl"), boutonsRegle));
    })();
    fournitures.appendChild(texteBloc("Le sac de l'arpenteur offre une place par type d'objet : le ×N regroupé n'en prend qu'une. Huit places au départ ; chaque agrafe en ajoute quatre, sans limite. Le coffre aux trésors (trouvailles et fiches), lui, ne compte jamais."));
    corps.appendChild(fournitures);

    var colophon = document.createElement("p");
    colophon.className = "mini-jeu-note";
    colophon.textContent = "La messagerie par pigeon voyageur (trois jours de vol pour proposer un échange à un autre arpenteur) et les alliances de cartographes attendront le mode en ligne : Capucine garde déjà la plume.";
    corps.appendChild(colophon);
  }

  function ouvrirBoutique() {
    // L'échoppe se visite sur place : sans position ou hors du rayon, Capucine ne t'ouvre pas
    var p = Core.position();
    if (!p) {
      Core.statut("Position inconnue : active la localisation pour trouver l'échoppe de Capucine.");
      return;
    }
    var ech = echoppeProche(p[1], p[0]);
    var d = Core.distanceMetres(p[1], p[0], ech.lat, ech.lon);
    if (d > RAYON_ACTIVATION_M) {
      Core.statut("L'échoppe de Capucine Rey est à " + versChaine(d) + " : approche-toi pour y négoce.");
      return;
    }
    majBoutique();
    afficherVolet("volet-boutique");
  }

  // ------------------------------------------------------------------
  // Composer sa carte (v0.2.31) : la vitrine du possédé, hors échoppe.
  // Capucine vend styles, couleurs, enseignes et toponymes dans son
  // échoppe ; ici, l'arpenteur choisit où qu'il soit le style en usage
  // et déplie ou replie les éléments déjà payés. Aucun achat, aucune
  // garde de distance : les bascules ne travaillent que sur le possédé.
  // ------------------------------------------------------------------
  function majComposer() {
    var corps = $("corps-composer");
    if (!corps) return;
    corps.textContent = "";
    var intro = document.createElement("div");
    intro.className = "journal-info";
    intro.innerHTML = "<strong>Composer sa carte</strong> · l'atelier de l'arpenteur, où que tu sois. « Tes achats de Capucine, à replier et déplier d'ici. »";
    corps.appendChild(intro);

    function ligneCouleurComposer(col) {
      var active = etat.boutique.couleurs.indexOf(col.id) !== -1;
      return ligneBoutique(col.nom, [boutonBoutique(active ? "Replier" : "Déplier",
        function () { basculerCouleur(col.id); majComposer(); })], pastillesTouches(col.touches));
    }

    // Styles : le parchemin de la Guilde est offert à chacun, les autres
    // n'apparaissent ici qu'une fois achetés.
    var styles = blocDeplie("◆ Styles de cartographie", true, "composer-styles");
    for (var sid in STYLES_CARTO) {
      (function (idStyle) {
        if (!possedeArticle(idStyle)) return;
        var enUsage = etat.boutique.style === idStyle;
        var boutons = [];
        if (!enUsage) {
          boutons.push(boutonBoutique("Utiliser", function () { basculerStyle(idStyle); majComposer(); }));
        } else {
          var usage = document.createElement("span");
          usage.className = "sac-valeur";
          usage.textContent = "en usage";
          boutons.push(usage);
        }
        styles.appendChild(ligneBoutique(STYLES_CARTO[idStyle].nom, boutons, pastillesStyle(idStyle)));
      })(sid);
    }
    styles.appendChild(texteBloc("Le style en usage teinte toute la carte ; la légende en adopte les couleurs."));
    corps.appendChild(styles);

    // Couleurs libres possédées (les touches achetées se plaquent par-dessus
    // le style en usage, comme à l'échoppe).
    var couleursLibres = blocDeplie("◆ Couleurs libres", true, "composer-couleurs");
    var nbLibres = 0;
    for (var c = 0; c < COULEURS_CARTO.length; c++) {
      if (COULEURS_CARTO[c].style) continue;
      if (!possedeArticle(COULEURS_CARTO[c].id)) continue;
      nbLibres++;
      couleursLibres.appendChild(ligneCouleurComposer(COULEURS_CARTO[c]));
    }
    if (nbLibres) {
      couleursLibres.appendChild(texteBloc("Chaque couleur achetée se plaque par-dessus le style en usage : compose ta propre cartographie, déplie et replie à volonté."));
      corps.appendChild(couleursLibres);
    }

    // Éclats thématiques possédés, groupés par atlas d'origine
    for (var se in STYLES_CARTO) {
      (function (idStyle) {
        var groupe = [];
        for (var cg = 0; cg < COULEURS_CARTO.length; cg++) {
          if (COULEURS_CARTO[cg].style === idStyle && possedeArticle(COULEURS_CARTO[cg].id)) groupe.push(COULEURS_CARTO[cg]);
        }
        if (!groupe.length) return;
        var nomStyle = STYLES_CARTO[idStyle].nom;
        var elision = /^[AEIOUYÉÈÊÀ]/i.test(nomStyle) ? "l'" : "";
        var eclats = blocDeplie("◆ Éclats de " + elision + nomStyle, false, "composer-eclats-" + idStyle);
        for (var eg = 0; eg < groupe.length; eg++) eclats.appendChild(ligneCouleurComposer(groupe[eg]));
        eclats.appendChild(texteBloc("Des touches nées de cet atlas : elles se plaquent par-dessus n'importe quel style, comme les couleurs libres."));
        corps.appendChild(eclats);
      })(se);
    }

    // Enseignes possédées
    var enseignes = blocDeplie("◆ Enseignes de cartographie", false, "composer-enseignes");
    var nbEnseignes = 0;
    for (var e = 0; e < ENSEIGNES_BOUTIQUE.length; e++) {
      (function (art) {
        if (!possedeArticle(art.id)) return;
        nbEnseignes++;
        var active = etat.boutique.enseignes.indexOf(art.id) !== -1;
        enseignes.appendChild(ligneBoutique(art.nom + " · " + art.note,
          [boutonBoutique(active ? "Replier" : "Déplier", function () { basculerEnseigne(art.id); majComposer(); })]));
      })(ENSEIGNES_BOUTIQUE[e]);
    }
    if (nbEnseignes) {
      enseignes.appendChild(texteBloc("Chaque enseigne posée sur la carte ne se dessine que sur les terres déjà cartographiées."));
      corps.appendChild(enseignes);
    }

    // Toponymes possédés
    var toponymes = blocDeplie("◆ Toponymes de la carte", false, "composer-toponymes");
    var nbToponymes = 0;
    for (var tp = 0; tp < TOPONYMES_BOUTIQUE.length; tp++) {
      (function (art) {
        if (!possedeArticle(art.id)) return;
        nbToponymes++;
        var actif = etat.boutique.toponymes.indexOf(art.id) !== -1;
        toponymes.appendChild(ligneBoutique(art.nom + " · " + art.note,
          [boutonBoutique(actif ? "Replier" : "Déplier", function () { basculerToponyme(art.id); majComposer(); })]));
      })(TOPONYMES_BOUTIQUE[tp]);
    }
    if (nbToponymes) {
      toponymes.appendChild(texteBloc("Les toponymes dépliés n'écrivent leurs noms que sur les terres déjà cartographiées."));
      corps.appendChild(toponymes);
    }

    // Polices : l'encre droite de la Guilde est offerte à chacun
    var polices = blocDeplie("◆ Polices de caractère", false, "composer-polices");
    for (var pl = 0; pl < POLICES_BOUTIQUE.length; pl++) {
      (function (art) {
        if (!possedeArticle(art.id)) return;
        var enUsage = etat.boutique.police === art.id;
        var boutons = [];
        if (!enUsage) {
          boutons.push(boutonBoutique("Utiliser", function () { basculerPolice(art.id); majComposer(); }));
        } else {
          var usage = document.createElement("span");
          usage.className = "sac-valeur";
          usage.textContent = "en usage";
          boutons.push(usage);
        }
        polices.appendChild(ligneBoutique(art.nom + " · " + art.note, boutons, [echantillonPolice(art.id)]));
      })(POLICES_BOUTIQUE[pl]);
    }
    polices.appendChild(texteBloc("La police en usage habille les noms de lieux de ta carte."));
    corps.appendChild(polices);

    // Éléments de terrain possédés
    var terrain = blocDeplie("◆ Éléments de terrain", false, "composer-terrain");
    var nbTerrain = 0;
    for (var t = 0; t < TERRAIN_BOUTIQUE.length; t++) {
      (function (art) {
        if (!possedeArticle(art.id)) return;
        nbTerrain++;
        var actif = !!etat.boutique[art.id];
        terrain.appendChild(ligneBoutique(art.nom + " · " + art.note,
          [boutonBoutique(actif ? "Replier" : "Déplier", function () { basculerTerrain(art.id); majComposer(); })]));
      })(TERRAIN_BOUTIQUE[t]);
    }
    if (nbTerrain) {
      terrain.appendChild(texteBloc("Les lignes topographiques tracent les courbes de niveau ; l'ombrage dessine le relief en creux et en lumière ; la grille gradue ton territoire."));
      corps.appendChild(terrain);
    }

    // Icônes des atlas possédés (v0.2.33) : le sous-élément s'intègre au
    // composer dès qu'un atlas à pictogrammes est acheté. Les éléments de
    // terrain portés par un atlas n'entrent pas ici : seuls leurs achats
    // directs s'y listent, la dérivation suit l'atlas en usage.
    var stylesIcones = 0;
    for (var si in STYLES_CARTO) {
      if (STYLES_CARTO[si].icones && possedeArticle(si)) stylesIcones++;
    }
    if (stylesIcones) {
      var iconesBloc = blocDeplie("◆ Icônes des atlas", false, "composer-icones");
      for (var sj in STYLES_CARTO) {
        (function (idStyle) {
          if (!STYLES_CARTO[idStyle].icones || !possedeArticle(idStyle)) return;
          var nomStyleI = STYLES_CARTO[idStyle].nom;
          var elisionI = /^[AEIOUYÉÈÊÀ]/i.test(nomStyleI) ? "l'" : "";
          iconesBloc.appendChild(ligneBoutique("Icônes de " + elisionI + nomStyleI + " · les pictogrammes propres à cet atlas, posés quand il est en usage", []));
        })(sj);
      }
      iconesBloc.appendChild(ligneBoutique("Symboles à la place des lettres",
        [boutonBoutique(etat.boutique.icones ? "Replier" : "Déplier", function () { basculerIcones(); })]));
      // v0.2.34 : hors des atlas à icônes, la ligne ne reste plus muette :
      // le composer dit quel style en usage tient la pastille.
      var stUsageI = STYLES_CARTO[etat.boutique.style] || STYLES_CARTO.parchemin;
      if (stUsageI.icones !== true) {
        iconesBloc.appendChild(texteBloc(stUsageI.nom + " est en usage : il ne porte pas de pictogrammes, les lettres tiennent la pastille. Utilise un atlas à icônes pour voir ses symboles."));
      }
      iconesBloc.appendChild(texteBloc("Dépliées, les icônes du style en usage remplacent les lettres des enseignes ; repliées, les lettres de la Guilde reprennent la pastille. Le terrain porté par un atlas (courbes, ombrage, grille) ne se règle pas ici : il suit l'atlas en usage, ou s'achète à l'échoppe."));
      corps.appendChild(iconesBloc);
    }

    if (!etat.boutique.achats.length) {
      corps.appendChild(texteBloc("Rien à composer encore : Capucine Rey vend styles, couleurs, enseignes et toponymes dans son échoppe, à portée de son piquet 🕯."));
    }
    var colophon = document.createElement("p");
    colophon.className = "mini-jeu-note";
    colophon.textContent = "L'échoppe de Capucine reste la vitrine complète des achats : le composer ne montre que ce que tu possèdes déjà, sans prix ni négoce.";
    corps.appendChild(colophon);
  }

  function ouvrirComposer() {
    // Le composer vit hors de l'échoppe : aucune garde de distance, il
    // ne montre que le possédé et n'achète rien.
    majComposer();
    afficherVolet("volet-composer");
  }

  // ------------------------------------------------------------------
  // Journal : le menu des quêtes (principale, secondaires, accomplies)
  // ------------------------------------------------------------------
  function blocDeplie(titre, ouvert, idBloc) {
    var d = document.createElement("details");
    d.open = !!ouvert;
    if (idBloc) d.id = idBloc;
    var s = document.createElement("summary");
    s.textContent = titre;
    d.appendChild(s);
    return d;
  }

  function ligneLegendePastille(lettre, classe, libelle, note) {
    var ligne = document.createElement("div");
    ligne.className = "leg-ligne";
    var pastille = document.createElement("span");
    pastille.className = "leg-pastille" + (classe ? " " + classe : "");
    pastille.textContent = lettre;
    ligne.appendChild(pastille);
    var texte = document.createElement("span");
    texte.innerHTML = "<strong>" + libelle + "</strong>" + (note ? " · <span class=\"leg-libelle\">" + note + "</span>" : "");
    ligne.appendChild(texte);
    return ligne;
  }

  function ligneLegendeCouleur(couleur, libelle, note) {
    var ligne = document.createElement("div");
    ligne.className = "leg-ligne";
    var swatch = document.createElement("span");
    swatch.className = "leg-swatch";
    swatch.style.background = couleur;
    ligne.appendChild(swatch);
    var texte = document.createElement("span");
    texte.innerHTML = "<strong>" + libelle + "</strong>" + (note ? " · <span class=\"leg-libelle\">" + note + "</span>" : "");
    ligne.appendChild(texte);
    return ligne;
  }

  function ligneLegendeTrouvaille(lettre, couleur, libelle, note) {
    var ligne = ligneLegendePastille(lettre, "", libelle, note);
    var pastille = ligne.firstChild;
    pastille.style.background = couleur;
    pastille.style.borderColor = "rgba(46,38,24,0.5)";
    return ligne;
  }

  // Fiche d'un grand cartographe : elle s'ouvre à la première approche
  // de la pastille d'encre, et se relit depuis le journal.
  function ouvrirFicheCartographe(fiche) {
    var corps = $("corps-fiche");
    corps.textContent = "";
    var entete = document.createElement("div");
    entete.className = "pnj-bande";
    entete.innerHTML = '<span class="pnj-emoji">' + fiche.lettre + '</span><div><strong>' + fiche.nom + '</strong><br><em>' + fiche.epoque + " · " + fiche.lieu + '</em></div>';
    corps.appendChild(entete);
    var soustitre = document.createElement("p");
    soustitre.className = "pnj-replique";
    soustitre.textContent = "« " + fiche.titre + " »";
    corps.appendChild(soustitre);
    var histoire = document.createElement("p");
    histoire.textContent = fiche.texte;
    corps.appendChild(histoire);
    var collection = document.createElement("p");
    collection.className = "mini-jeu-note";
    collection.textContent = "Collection de la Guilde : " + etat.fiches.trouvees.length + " / " + fichesRendues().length + " fiches. Chaque fiche retrouvée vaut " + FICHE_XP + " XP : le savoir ne se vend pas."; // v0.2.57 : la collection ne compte que les fiches du livre courant
    corps.appendChild(collection);
    afficherVolet("volet-fiche");
  }

  function majJournal() {
    var corps = $("corps-journal");
    corps.textContent = "";

    // Progression
    var info = document.createElement("div");
    info.className = "journal-info";
    var t = Core.rangTitre();
    info.innerHTML = "<strong>" + t + "</strong> · " + Core.data.xp + " XP · " + Core.data.florins + " florins · " +
      etat.faites + " commission(s) rendue(s) · " + etat.chapitresFinis.length + "/" + H.CHAPITRES.length + " quête(s) de l'histoire";
    corps.appendChild(info);

    // ----- Aventure principale : tous les chapitres, découverts ou voilés -----
    var hist = blocDeplie("📜 Aventure principale", true, "quetes-principale");
    var courant = chapitreCourant();
    var rangIdx = Core.rangIndex();
    for (var c = 0; c < H.CHAPITRES.length; c++) {
      var ch = H.CHAPITRES[c];
      // Entête de chapitre au changement de chapitre : titre s'il est atteint, voilé sinon
      if (c === 0 || ch.chap !== H.CHAPITRES[c - 1].chap) {
        var nbQuetes = 0;
        for (var q = 0; q < H.CHAPITRES.length; q++) {
          if (H.CHAPITRES[q].chap === ch.chap) nbQuetes++;
        }
        var entete = document.createElement("div");
        entete.className = "chapitre-entete";
        entete.textContent = ch.id <= etat.chapitre
          ? "Chapitre " + ch.chap + " · " + (H.TITRES_CHAPITRES[ch.chap] || "?") + " (" + nbQuetes + " quête(s))"
          : "Chapitre " + ch.chap + " · voilé";
        hist.appendChild(entete);
      }
      var quete = document.createElement("div");
      quete.className = "quete";
      var etatSpan = document.createElement("span");
      var titreP = document.createElement("p");
      titreP.className = "quete-titre";

      var finie = etat.chapitresFinis.indexOf(ch.id) !== -1;
      if (finie) {
        etatSpan.className = "quete-etat fini";
        etatSpan.textContent = "✓";
        titreP.textContent = ch.titre + " — " + H.PNJ[ch.pnj].nom;
        var rec = document.createElement("p");
        rec.className = "quete-recompense";
        rec.textContent = "Accompli. Récompense : " + ch.xp + " XP, " + ch.florins + " florins.";
        titreP.insertBefore(etatSpan, titreP.firstChild);
        quete.appendChild(titreP);
        quete.appendChild(rec);
      } else if (courant && ch.id === courant.id) {
        etatSpan.className = "quete-etat encours";
        etatSpan.textContent = "▶";
        titreP.textContent = ch.titre + " — " + H.PNJ[ch.pnj].nom;
        titreP.insertBefore(etatSpan, titreP.firstChild);
        quete.appendChild(titreP);
        if (rangIdx < ch.requisRang) {
          var verrou = document.createElement("p");
          verrou.className = "quete-detail";
          verrou.textContent = "🔒 Le récit attend que tu gagnes le titre de " + rangNecessaire(ch) + ". Rends des commissions pour monter de rang.";
          quete.appendChild(verrou);
        } else if (!etat.lettreLue) {
          quete.appendChild(texteBloc(ch.consigne));
          quete.appendChild(boutonBloc("Lire la lettre", "btn-principal", function () { lireLettre(); }));
        } else if (ch.type === "itineraire" && etat.itineraire) {
          quete.appendChild(texteBloc("Étape " + (etat.itineraire.etape + 1) + "/" + etat.itineraire.etapes.length + " : " + etat.itineraire.etapes[etat.itineraire.etape].nom + " (" + versChaine(distanceVers(etat.itineraire.etapes[etat.itineraire.etape])) + ")"));
          quete.appendChild(boutonBloc("Relire la lettre", "btn-secondaire", function () { lireLettre(); }));
          quete.appendChild(boutonBloc(trace && trace.ref === "histoire" ? "🧭 Effacer l'itinéraire" : "🧭 Tracer l'itinéraire", "btn-secondaire", function () {
            var attente = tracerItineraire("histoire", etat.itineraire.etapes[etat.itineraire.etape]);
            majJournal();
            attente.then(function () { majJournal(); });
          }));
          // v0.2.48 : les jalons inaccessibles se replantent autour de l'arpenteur.
          quete.appendChild(boutonBloc("📍 Replanter les jalons", "btn-secondaire", function () { organiserMission(chapitreCourant()); }));
        } else if (etat.chapitreSurPlace) {
          quete.appendChild(texteBloc("Tu es sur place : le dialogue t'attend."));
          quete.appendChild(boutonBloc("Ouvrir le dialogue", "btn-principal", function () { ouvrirDialogueHistoire(); }));
        } else if (etat.rendezVous) {
          quete.appendChild(texteBloc("Rendez-vous : " + etat.rendezVous.nom + " (" + versChaine(distanceVers(etat.rendezVous)) + ")"));
          quete.appendChild(boutonBloc("Relire la lettre", "btn-secondaire", function () { lireLettre(); }));
          quete.appendChild(boutonBloc(trace && trace.ref === "histoire" ? "🧭 Effacer l'itinéraire" : "🧭 Tracer l'itinéraire", "btn-secondaire", function () {
            var attente = tracerItineraire("histoire", etat.rendezVous);
            majJournal();
            attente.then(function () { majJournal(); });
          }));
          // v0.2.48 : un rendez-vous trop loin ou inaccessible se régénère
          // autour de la position actuelle de l'arpenteur.
          quete.appendChild(boutonBloc("📍 Changer de lieu", "btn-secondaire", function () { organiserMission(chapitreCourant()); }));
        } else {
          quete.appendChild(texteBloc(ch.consigne));
          quete.appendChild(boutonBloc("Relire la lettre", "btn-secondaire", function () { lireLettre(); }));
        }
      } else {
        etatSpan.className = "quete-etat voile";
        etatSpan.textContent = "🔒";
        titreP.textContent = "Quête voilée";
        titreP.insertBefore(etatSpan, titreP.firstChild);
        quete.appendChild(titreP);
        var mystere = document.createElement("p");
        mystere.className = "quete-detail";
        mystere.textContent = "Le récit garde cette quête sous l'encre.";
        quete.appendChild(mystere);
      }
      hist.appendChild(quete);
    }
    if (!courant) {
      // v0.2.56 : le second livre ouvert, le journal le dit : la suite
      // s'écrit du côté du Cabinet, planche à planche.
      var secondLivre = !!(Core && Core.data && typeof Core.data.livre === "number" && Core.data.livre >= 2);
      hist.appendChild(texteBloc(secondLivre ?
        "L'Atlas aux pages manquantes est une histoire finie, et le second livre de la Guilde est ouvert : la suite s'écrit en marchant, du côté du Cabinet du naturaliste, planche à planche." :
        "L'Atlas aux pages manquantes est une histoire finie. Le monde, lui, reste à cartographier : les commissions continuent."));
    }
    if (trace && trace.ref === "histoire" && messageItineraire) {
      var msgHist = document.createElement("p");
      msgHist.className = "quete-detail";
      msgHist.textContent = messageItineraire;
      hist.appendChild(msgHist);
    }
    // Recommencer l'histoire (v0.2.25) : offerte dès qu'une quête est
    // accomplie, gardée par une confirmation en deux clics.
    if (etat.chapitresFinis.length > 0) {
      var actionsHist = document.createElement("div");
      actionsHist.className = "mini-jeu-actions";
      (function () {
        var confirme = false;
        var btnRejouer = boutonBloc("Recommencer l'histoire", "btn-secondaire", function () {
          if (!confirme) {
            confirme = true;
            btnRejouer.textContent = "Confirmer : tout rejouer ?";
            btnRejouer.className = "btn-principal";
            return;
          }
          recommencerHistoire();
        });
        actionsHist.appendChild(btnRejouer);
      })();
      hist.appendChild(actionsHist);
    }
    corps.appendChild(hist);

    // ----- Commissions suivies -----
    var nbSavoir = nbSavoirActives();
    var com = blocDeplie("🎯 Commissions suivies (" + (etat.actives.length - nbSavoir) + "/" + nbPlacesCommissions() + (nbSavoir > 0 ? " + " + nbSavoir + " énigme(s) de savoir" : "") + ")", true, "quetes-suivies");
    if (!etat.actives.length) {
      com.appendChild(texteBloc("Aucune commission en cours. Appuie sur « Chercher des commissions »."));
    }
    for (var i = 0; i < etat.actives.length; i++) {
      (function (cc) {
        if (cc.type === "graffiti") {
          var itemG = document.createElement("div");
          itemG.className = "quete";
          var pastilleG = document.createElement("span");
          pastilleG.className = "leg-pastille";
          pastilleG.textContent = cc.lettre;
          var ligneG = document.createElement("p");
          ligneG.className = "quete-titre";
          ligneG.textContent = cc.titre + " — graffiti à dénicher (pas de marqueur : à toi de le trouver)";
          ligneG.insertBefore(pastilleG, ligneG.firstChild);
          itemG.appendChild(ligneG);
          var detailG = document.createElement("p");
          detailG.className = "quete-detail";
          detailG.textContent = consigneType(cc) + " Récompense : " + cc.xp + " XP, " + cc.florins + " florins.";
          itemG.appendChild(detailG);
          var actionsG = document.createElement("div");
          actionsG.className = "mini-jeu-actions";
          actionsG.appendChild(boutonBloc("📸 Photographier le graffiti", "btn-principal", function () {
            lancerMiniJeu(cc, null);
          }));
          actionsG.appendChild(boutonBloc("Abandonner", "btn-secondaire", function () {
            abandonnerCommission(cc);
            majJournal();
          }));
          itemG.appendChild(actionsG);
          com.appendChild(itemG);
          return;
        }
        if (cc.type === "savoir") {
          var itemS = document.createElement("div");
          itemS.className = "quete";
          var pastilleS = document.createElement("span");
          pastilleS.className = "leg-pastille";
          pastilleS.textContent = cc.lettre;
          var ligneS = document.createElement("p");
          ligneS.className = "quete-titre";
          ligneS.textContent = cc.titre + " — énigme à démêler (pas de marqueur : elle se joue ici, au Journal)";
          ligneS.insertBefore(pastilleS, ligneS.firstChild);
          itemS.appendChild(ligneS);
          var detailS = document.createElement("p");
          detailS.className = "quete-detail";
          detailS.textContent = consigneType(cc) + " Récompense : " + cc.xp + " XP, " + cc.florins + " florins.";
          itemS.appendChild(detailS);
          var actionsS = document.createElement("div");
          actionsS.className = "mini-jeu-actions";
          actionsS.appendChild(boutonBloc("🎓 Déchiffrer l'énigme", "btn-principal", function () {
            lancerMiniJeu(cc, null);
          }));
          actionsS.appendChild(boutonBloc("Abandonner", "btn-secondaire", function () {
            abandonnerCommission(cc);
            majJournal();
          }));
          itemS.appendChild(actionsS);
          com.appendChild(itemS);
          return;
        }
        if (cc.type === "herbier" || cc.type === "croquisBotanique") {
          var itemH = document.createElement("div");
          itemH.className = "quete";
          var pastilleH = document.createElement("span");
          pastilleH.className = "leg-pastille";
          pastilleH.textContent = cc.lettre;
          var ligneH = document.createElement("p");
          ligneH.className = "quete-titre";
          ligneH.textContent = cc.titre + " — plante à " + (cc.type === "croquisBotanique" ? "dessiner" : "cueillir") + " (pas de marqueur : elle pousse où elle pousse)";
          ligneH.insertBefore(pastilleH, ligneH.firstChild);
          itemH.appendChild(ligneH);
          var detailH = document.createElement("p");
          detailH.className = "quete-detail";
          detailH.textContent = consigneType(cc) + " Récompense : " + cc.xp + " XP, " + cc.florins + " florins.";
          itemH.appendChild(detailH);
          var actionsH = document.createElement("div");
          actionsH.className = "mini-jeu-actions";
          actionsH.appendChild(boutonBloc(cc.type === "croquisBotanique" ? "🍃 Décalquer la plante" : "🌿 Photographier la plante", "btn-principal", function () {
            lancerMiniJeu(cc, null);
          }));
          actionsH.appendChild(boutonBloc("Abandonner", "btn-secondaire", function () {
            abandonnerCommission(cc);
            majJournal();
          }));
          itemH.appendChild(actionsH);
          com.appendChild(itemH);
          return;
        }
        var item = document.createElement("div");
        item.className = "quete";
        var cible = cibleCommission(cc);
        var d = distanceVers(cible);
        // Distance et direction vivantes, même hors de la carte visible
        var distTxt = cc.surPlace ? "tu es sur place !" : "à " + versChaine(d) + (d !== null ? directionVers(cible) : "");
        var etapeTxt = cc.type === "itineraire" ? " · étape " + (cc.etape + 1) + "/" + cc.etapes.length : "";
        var pastille = document.createElement("span");
        pastille.className = "leg-pastille";
        pastille.textContent = cc.lettre;
        var ligne1 = document.createElement("p");
        ligne1.className = "quete-titre";
        ligne1.textContent = cc.titre + " — " + (cible ? cible.nom : "?") + " (" + distTxt + ")" + etapeTxt;
        ligne1.insertBefore(pastille, ligne1.firstChild);
        item.appendChild(ligne1);
        var detail = document.createElement("p");
        detail.className = "quete-detail";
        detail.textContent = consigneType(cc) + " Récompense : " + cc.xp + " XP, " + cc.florins + " florins.";
        item.appendChild(detail);
        var actions = document.createElement("div");
        actions.className = "mini-jeu-actions";
        // v0.2.61 : les commissions à mini-jeu se rouvrent du Journal,
        // même refermées : la fiche (et son jeu) ne se perdent plus.
        if (cc.type === "croquis" || cc.type === "grimoire" || cc.type === "carteDechiree" || cc.type === "messageChiffre") {
          actions.appendChild(boutonBloc("📂 Ouvrir la commission", cc.surPlace ? "btn-principal" : "btn-secondaire", function () {
            ouvrirFicheCommission(cc);
          }));
        }
        actions.appendChild(boutonBloc(
          trace && trace.ref === cc.id ? "🧭 Effacer l'itinéraire" : "🧭 Tracer l'itinéraire",
          "btn-secondaire",
          function () {
            var attente = tracerItineraire(cc.id, cibleCommission(cc));
            majJournal();
            attente.then(function () { majJournal(); });
          }
        ));
        actions.appendChild(boutonBloc("Abandonner", "btn-secondaire", function () {
          var attenteAb = abandonnerCommission(cc) || Promise.resolve();
          majJournal();
          attenteAb.then(function () { majJournal(); });
        }));
        item.appendChild(actions);
        com.appendChild(item);
      })(etat.actives[i]);
    }
    if (messageGeneration) {
      var msg = document.createElement("p");
      msg.className = "quete-detail";
      msg.textContent = messageGeneration;
      com.appendChild(msg);
    }
    if (messageItineraire) {
      var msgI = document.createElement("p");
      msgI.className = "quete-detail";
      msgI.textContent = messageItineraire;
      com.appendChild(msgI);
    }
    var btnChercher = boutonBloc(
      generationEnCours ? "Recherche en cours..." : "Chercher des commissions",
      "btn-secondaire",
      function () {
        var attente = generer(true);
        majJournal();
        attente.then(function () { majJournal(); });
      }
    );
    btnChercher.disabled = generationEnCours;
    com.appendChild(btnChercher);
    corps.appendChild(com);

    // ----- Échoppe de Capucine : la boutique est un lieu, pas un bouton -----
    var echBloc = blocDeplie("🕯 Échoppe de Capucine", true, "quetes-echoppe");
    var pJ = Core.position();
    var refEch = pJ ? echoppeProche(pJ[1], pJ[0]) : null;
    if (refEch && pJ) {
      var dEch = Core.distanceMetres(pJ[1], pJ[0], refEch.lat, refEch.lon);
      var dirEch = cardinal(capVers(pJ[1], pJ[0], refEch.lat, refEch.lon));
      echBloc.appendChild(texteBloc("L'échoppe de Capucine Rey se tient au bord d'un chemin, à " + versChaine(dEch) + " au " + dirEch + " de toi. Trouve-la en marchant : c'est là que se négocient styles, couleurs, enseignes et terrain."));
      var actEch = document.createElement("div");
      actEch.className = "mini-jeu-actions";
      actEch.appendChild(boutonBloc(
        trace && trace.ref === "capucine" ? "🧭 Effacer l'itinéraire" : "🧭 Tracer l'itinéraire",
        "btn-secondaire",
        function () {
          var attente = tracerItineraire("capucine", { lat: refEch.lat, lon: refEch.lon, nom: "l'échoppe de Capucine" });
          majJournal();
          attente.then(function () { majJournal(); });
        }
      ));
      if (dEch <= RAYON_ACTIVATION_M) {
        actEch.appendChild(boutonBloc("Entrer dans l'échoppe", "btn-principal", function () { ouvrirBoutique(); }));
      }
      echBloc.appendChild(actEch);
    } else {
      echBloc.appendChild(texteBloc("L'échoppe de Capucine Rey se cache quelque part : active la localisation pour la repérer, puis marche."));
    }
    corps.appendChild(echBloc);

    // ----- Optique de Barnabé Rouquin : les instruments, un lieu encore -----
    var optBloc = blocDeplie("🔭 Optique de Barnabé Rouquin", true, "quetes-optique");
    var refOpt = pJ ? optiqueProche(pJ[1], pJ[0]) : null;
    if (refOpt && pJ) {
      var dOptJ = Core.distanceMetres(pJ[1], pJ[0], refOpt.lat, refOpt.lon);
      var dirOpt = cardinal(capVers(pJ[1], pJ[0], refOpt.lat, refOpt.lon));
      optBloc.appendChild(texteBloc("L'optique de Barnabé Rouquin se tient au bord d'un chemin, à " + versChaine(dOptJ) + " au " + dirOpt + " de toi. Trouve-la en marchant : c'est là que se négocient l'Instrument de triangulation, les jumelles, la longue-vue et les boussoles."));
      var actOpt = document.createElement("div");
      actOpt.className = "mini-jeu-actions";
      actOpt.appendChild(boutonBloc(
        trace && trace.ref === "barnabe" ? "🧭 Effacer l'itinéraire" : "🧭 Tracer l'itinéraire",
        "btn-secondaire",
        function () {
          var attente = tracerItineraire("barnabe", { lat: refOpt.lat, lon: refOpt.lon, nom: "l'optique de Barnabé" });
          majJournal();
          attente.then(function () { majJournal(); });
        }
      ));
      if (dOptJ <= RAYON_ACTIVATION_M) {
        actOpt.appendChild(boutonBloc("Entrer dans l'optique", "btn-principal", function () { ouvrirOptique(); }));
      }
      optBloc.appendChild(actOpt);
    } else {
      optBloc.appendChild(texteBloc("L'optique de Barnabé Rouquin se cache quelque part : active la localisation pour la repérer, puis marche."));
    }
    corps.appendChild(optBloc);

    // ----- Colporteur des chemins : le marchand ambulant qui rachète le sac -----
    var ambBloc = blocDeplie("🎒 Colporteur des chemins", true, "quetes-ambulant");
    var refAmb = pJ ? marchandAmbulantProche(pJ[1], pJ[0]) : null;
    if (refAmb && pJ) {
      var dAmb = Core.distanceMetres(pJ[1], pJ[0], refAmb.lat, refAmb.lon);
      var dirAmb = cardinal(capVers(pJ[1], pJ[0], refAmb.lat, refAmb.lon));
      ambBloc.appendChild(texteBloc(refAmb.nom + " tient la voie à " + versChaine(dAmb) + " au " + dirAmb + " de toi : il rachète ton sac et ouvre sa besace (consommables et élément cartographique mystère). Un clic sur son marqueur $ fait les deux."));
      if (dAmb <= ECHOPPE_TOLERANCE_M) {
        var actAmb = document.createElement("div");
        actAmb.className = "mini-jeu-actions";
        actAmb.appendChild(boutonBloc("Ouvrir la besace", "btn-principal", function () { ouvrirColporteur(); }));
        ambBloc.appendChild(actAmb);
      }
    } else {
      ambBloc.appendChild(texteBloc("Aucun colporteur aux alentours : ils errent de cellule en cellule, marche pour en croiser un (ou rends visite à une échoppe)."));
    }
    corps.appendChild(ambBloc);

    // ----- Fiches de cartographes : la mémoire du métier -----
    var fichesJour = fichesRendues(); // v0.2.57 : les naturalistes attendent le second livre
    var ficheBloc = blocDeplie("📇 Fiches de cartographes (" + etat.fiches.trouvees.length + "/" + fichesJour.length + ")", false, "quetes-fiches");
    for (var nf = 0; nf < fichesJour.length; nf++) {
      (function (fiche, numero) {
        var ligne = document.createElement("div");
        ligne.className = "quete";
        var titreF = document.createElement("p");
        titreF.className = "quete-titre";
        if (etat.fiches.trouvees.indexOf(fiche.id) !== -1) {
          titreF.textContent = fiche.nom + " · " + fiche.epoque;
          var coche = document.createElement("span");
          coche.className = "quete-etat fini";
          coche.textContent = "✓";
          titreF.insertBefore(coche, titreF.firstChild);
          ligne.appendChild(titreF);
          ligne.appendChild(boutonBloc("Relire la fiche", "btn-secondaire", function () { ouvrirFicheCartographe(fiche); }));
        } else {
          titreF.textContent = "Fiche n°" + numero + " : cartographe inconnu";
          ligne.appendChild(titreF);
        }
        ficheBloc.appendChild(ligne);
      })(fichesJour[nf], nf + 1);
    }
    ficheBloc.appendChild(texteBloc("Sur les terres que tu as déjà cartographiées gisent des fiches d'encre : pastilles sombres portant l'initiale d'un grand cartographe, semées comme les trouvailles et accostées sur les chemins. Ramasse-les en marchant (30 m à l'approche) : la Guilde consigne l'histoire du cartographe, +" + FICHE_XP + " XP par fiche." + (fichesJour.length === FICHES_CARTOGRAPHES.length ? " Le second livre a semé douze fiches naturalistes : de Théophraste à Gaussen, les voies nouvelles de la Guilde." : "")));
    corps.appendChild(ficheBloc);

    // ----- Quêtes accomplies (historique) -----
    var acc = blocDeplie("🏆 Accomplies (" + etat.historique.length + ")", false, "quetes-accomplies");
    if (!etat.historique.length) {
      var vide = document.createElement("p");
      vide.className = "historique-vide";
      vide.textContent = "Le registre de la Guilde est encore vierge : toute première commission y laissera une trace.";
      acc.appendChild(vide);
    }
    for (var h = etat.historique.length - 1; h >= 0 && h >= etat.historique.length - 30; h--) {
      var entree = etat.historique[h];
      var itemH = document.createElement("div");
      itemH.className = "quete";
      var ligneH = document.createElement("p");
      ligneH.className = "quete-titre";
      ligneH.textContent = entree.titre;
      var etatH = document.createElement("span");
      etatH.className = "quete-etat fini";
      etatH.textContent = "✓";
      ligneH.insertBefore(etatH, ligneH.firstChild);
      itemH.appendChild(ligneH);
      var gains = document.createElement("p");
      gains.className = "quete-recompense";
      gains.textContent = "+" + entree.xp + " XP, +" + entree.florins + " florins";
      itemH.appendChild(gains);
      acc.appendChild(itemH);
    }
    corps.appendChild(acc);
  }

  // ------------------------------------------------------------------
  // Infobulle de la Guilde (v0.2.21) : un clic sur un marqueur de la
  // carte dit son nom et son rôle, sans rouvrir la légende. La légende
  // et l'infobulle partagent les mêmes descriptions courtes.
  // ------------------------------------------------------------------
  var DESCRIPTIONS_COMMISSIONS = {
    reperage: "Repérage de terrain : à valider en arrivant sur place",
    grimoire: "Grimoire de chiffres : sudoku à remplir",
    messageChiffre: "Message chiffré : énigme à déchiffrer",
    croquis: "Croquis sur le vif : photo + tracé au doigt",
    carteDechiree: "Carte déchirée : puzzle à reconstituer",
    itineraire: "Itinéraire de l'arpenteur : étapes à suivre",
    graffiti: "Fresque urbaine : graffiti à dénicher en ville, sans marqueur",
    balisage: "Sentier à baliser : le piquet se plante en arrivant sur place",
    herbier: "Herbier de la Guilde : plante à photographier, espèce nouvelle à presser dans l'herbier (Cabinet du naturaliste)",
    croquisBotanique: "Croquis botanique : plante à photographier puis à décalquer, la planche dessinée rejoint l'onglet 🌱 Botaniste du carnet (Hortense la Botaniste en chef)",
    savoir: "Énigme de savoir : déchiffrée au clavier pour Agaléon le jeune, érudit de la Guilde (trophée Encre d'étude)"
  };

  function decrireMarqueur(p) {
    if (!p) return null;
    var role = p.role;
    if (role === "commission") {
      var typeTrouve = null;
      for (var type in TITRES_TYPES) {
        if (TITRES_TYPES[type].lettre === p.lettre) { typeTrouve = type; break; }
      }
      var titre = p.titre || (typeTrouve
        ? titreCommission(typeTrouve, parametresType(typeTrouve, 0), 0).replace(/ \(.*\)$/, "")
        : "Commission de la Guilde");
      return { titre: titre, texte: (typeTrouve && DESCRIPTIONS_COMMISSIONS[typeTrouve]) || "commission de la Guilde" };
    }
    if (role === "histoire") return { titre: "Rendez-vous de la Guilde", texte: "lettre, dialogue ou mission du chapitre en cours" };
    if (role === "capucine") return { titre: "Échoppe de Capucine Rey", texte: "fournitures de cartographie : entre quand tu es à portée" };
    if (role === "barnabe") return { titre: "Optique de Barnabé Rouquin", texte: "instruments de triangulation, jumelles et boussoles : entre quand tu es à portée" };
    if (role === "agaleon") return { titre: "Pupitre d'Agaléon le jeune", texte: "l'érudit des cartes tient un salon : faits de cartographie et énigmes de savoir, un clic ouvre son carton" };
    if (role === "sauvage") return { titre: "Graineterie de Timothée Sauvage", texte: "outils de botanique du second livre : carnet relié cuir, couleurs fines, sécateur d'argent : entre quand tu es à portée" };
    if (role === "ambulant") return { titre: p.titre || "Colporteur des chemins", texte: "marchand ambulant : un clic sur son marqueur $ ouvre sa besace (vente, consommables, mystère)" };
    // v0.2.49 : une station de la carte de la végétation.
    if (role === "plante") return { titre: p.titre || "Station botanique", texte: "plante référencée par le Cabinet du naturaliste : elle pousse là, la Guilde l'a portée sur la carte de la végétation" };
    // v0.2.93 : le campement ⛺ d'un avant-poste de l'alliance (la
    // distance se calcule AU CLIC depuis la position du moment, elle
    // n'est jamais posée dans la carte).
    if (role === "avant_poste") {
      var texteAvantPoste = "point d'accès au tableau de l'alliance : à 250 m ou moins, il se lit et s'écrit";
      try {
        if (Core && typeof Core.position === "function" && typeof Core.distanceMetres === "function" &&
            typeof p.lat === "number" && typeof p.lon === "number") {
          var posAvantPoste = Core.position();
          if (posAvantPoste && typeof posAvantPoste[0] === "number" && typeof posAvantPoste[1] === "number") {
            var metresAvantPoste = Core.distanceMetres(posAvantPoste[1], posAvantPoste[0], p.lat, p.lon);
            if (typeof metresAvantPoste === "number") texteAvantPoste += " (à " + Math.round(metresAvantPoste) + " m de toi)";
          }
        }
      } catch (e) { /* la distance est un argent d'appoint */ }
      return { titre: p.titre || "Avant-poste de l'alliance", texte: texteAvantPoste };
    }
    // Trouvailles, butin et fiches partagent la source « trouvailles » : pas
    // de role, mais un titre que l'on confronte aux catalogues de la Guilde.
    var nom = p.titre || "";
    if (!nom) return null;
    for (var t = 0; t < TROUVAILLES.length; t++) {
      if (TROUVAILLES[t].nom === nom) return { titre: nom, texte: "pièce unique, la Guilde la paie " + TROUVAILLES[t].valeur + " fl." };
    }
    for (var f = 0; f < FICHES_CARTOGRAPHES.length; f++) {
      if (FICHES_CARTOGRAPHES[f].nom === nom) return { titre: nom, texte: "fiche de cartographe : à l'approche, l'histoire s'ouvre, +" + FICHE_XP + " XP" };
    }
    if (nom === BUTIN.piece.titre) return { titre: nom, texte: "5 à 15 fl, en passant dessus" };
    if (nom === BUTIN.coffre.titre) return { titre: nom, texte: "25 à 60 fl, un employé l'a oublié là" };
    var typesCuriosite = BUTIN.curiosite.types;
    for (var c = 0; c < typesCuriosite.length; c++) {
      if (typesCuriosite[c].nom === nom) return { titre: nom, texte: "curiosité, la Guilde la rachète " + typesCuriosite[c].valeur + " fl" };
    }
    return { titre: nom, texte: "" };
  }

  // ------------------------------------------------------------------
  // Légende de la carte
  // ------------------------------------------------------------------
  function ouvrirLegende() {
    var corps = $("corps-legende");
    corps.textContent = "";
    var couleurs = (Core && typeof Core.couleurs === "function") ? Core.couleurs() : {};

    // Marqueurs de la Guilde
    var marqueurs = blocDeplie("◆ Marqueurs de la Guilde", true, "leg-marqueurs");
    for (var type in TITRES_TYPES) {
      marqueurs.appendChild(ligneLegendePastille(TITRES_TYPES[type].lettre, "", titreCommission(type, parametresType(type, 0), 0).replace(/ \(.*\)$/, ""), DESCRIPTIONS_COMMISSIONS[type]));
    }
    marqueurs.appendChild(ligneLegendePastille("H", "histoire", "Rendez-vous de l'histoire principale", "lettre, dialogue ou mission du chapitre en cours"));
    // v0.2.49 : la carte de la végétation, seulement quand le Cabinet
    // s'est déclaré disponible (livre 2).
    if (NAT && NAT.disponible && NAT.disponible() &&
        typeof NAT.referencements === "function") {
      marqueurs.appendChild(ligneLegendeTrouvaille("✿", "#4A7A3A", "Station botanique", "plante référencée par l'Herbier sur la carte de la végétation : elle reste là où elle pousse"));
    }
    marqueurs.appendChild(ligneLegendeTrouvaille("C", "#C09A2E", "Échoppe de Capucine Rey", "fournitures de cartographie : entre quand tu es à portée"));
    marqueurs.appendChild(ligneLegendeTrouvaille("O", "#3A5A8C", "Optique de Barnabé Rouquin", "instruments de triangulation, jumelles et boussoles : entre quand tu es à portée"));
    marqueurs.appendChild(ligneLegendeTrouvaille("É", "#5A6A8A", "Pupitre d'Agaléon le jeune", "l'érudit des cartes tient un salon : faits de cartographie et énigmes de savoir, un clic ouvre son carton"));
    marqueurs.appendChild(ligneLegendeTrouvaille("$", "#7A5A9A", "Colporteur des chemins", "marchand ambulant sur les voies : un clic sur son marqueur $ ouvre sa besace, qui rachète ton sac et vend consommables et mystère"));
    // v0.2.93 : le campement des avants-postes, seulement quand une
    // vraie alliance est là (ALLIANCE.alliance(), jamais l'exemple).
    if (window.ALLIANCE && typeof window.ALLIANCE.alliance === "function" && window.ALLIANCE.alliance()) {
      marqueurs.appendChild(ligneLegendeTrouvaille("⛺", "#2E2618", "Avant-poste de l'alliance", "campement du tableau : à 250 m ou moins, il se lit et s'écrit ; l'infobulle dit la distance"));
    }
    marqueurs.appendChild(ligneLegendePastille("●", "joueur", "Toi, arpenteur", "ta position GPS ; marcher pose l'encre ; le halo de vision suit ton regard en vue subjective"));
    marqueurs.appendChild(ligneLegendeTrouvaille("✕", "#2E2618", "Marqueurs personnels", "posés d'un appui long sur la carte (pochette vendue par Barnabé Rouquin) : un clic sur le repère l'efface ou trace l'itinéraire"));
    marqueurs.appendChild(ligneLegendeCouleur(couleurs.trace || "#1A1408", "Itinéraire de la Guilde", "petits tirets d'encre noire vers la destination tracée, visibles même sur le papier vierge"));
    marqueurs.appendChild(texteBloc("La boussole de guilde, en bas à gauche de la carte, montre le nord : la rose tourne avec la carte, et un appui remet le monde à l'endroit. Le bouton « 🧭 Regard » allume la vue subjective : la carte tourne dans le sens où tu regardes."));
    corps.appendChild(marqueurs);

    // Trouvailles de l'Atlas
    var trouve = blocDeplie("◆ Trouvailles de l'Atlas", false, "leg-trouvailles");
    for (var ti = 0; ti < TROUVAILLES.length; ti++) {
      var tr = TROUVAILLES[ti];
      trouve.appendChild(ligneLegendeTrouvaille(tr.lettre, tr.couleur, tr.nom, "pièce unique, la Guilde la paie " + tr.valeur + " fl."));
    }
    trouve.appendChild(texteBloc("Des gemmes et reliques sont semées sur le territoire, invisibles sur le papier vierge : elles ne se révèlent que sur les terres que tu as déjà cartographiées. Approche-toi pour les ramasser ; chacune n'existe qu'en un exemplaire par arpenteur."));
    corps.appendChild(trouve);

    // Fiches de cartographes
    var fichesLeg = blocDeplie("◆ Fiches de cartographes", false, "leg-fiches");
    fichesLeg.appendChild(ligneLegendeTrouvaille("F", "#2E2618", "Fiche de cartographe", "pastille d'encre à l'initiale du grand nom : à l'approche, l'histoire s'ouvre, +15 XP"));
    fichesLeg.appendChild(texteBloc("Les archives de la Guilde ont semé dix fiches, une par grand cartographe, d'Ératosthène à Marie Tharp : elles n'apparaissent que sur les terres déjà cartographiées et chacune n'existe qu'en un exemplaire par arpenteur. Le journal tient la collection."));
    corps.appendChild(fichesLeg);

    // Butin des chemins
    var butin = blocDeplie("◆ Butin des chemins", false, "leg-butin");
    butin.appendChild(ligneLegendeTrouvaille("ƒ", "#C09A2E", "Pièce de florin", "5 à 15 fl, en passant dessus"));
    butin.appendChild(ligneLegendeTrouvaille("V", "#6B4226", "Coffre de la Guilde", "25 à 60 fl, un employé l'a oublié là"));
    butin.appendChild(ligneLegendeTrouvaille("N", "#7A6A5A", "Clou de charrette", "curiosité, la Guilde la rachète 3 fl"));
    butin.appendChild(ligneLegendeTrouvaille("P", "#4A4A54", "Plume de corbeau", "curiosité, la Guilde la rachète 5 fl"));
    butin.appendChild(ligneLegendeTrouvaille("F", "#3A6A7A", "Bille d'argile", "curiosité, la Guilde la rachète 4 fl"));
    butin.appendChild(ligneLegendeTrouvaille("Q", "#8A2A3A", "Grenat brut", "curiosité, la Guilde la rachète 8 fl"));
    butin.appendChild(ligneLegendeTrouvaille("✨", "#B89A2E", "Objets éphémères", "pièces, coffres et curiosités vivants : ils apparaissent près de toi au fil de tes pas et s'évaporent au bout d'un moment"));
    butin.appendChild(texteBloc("Pièces et coffres versent leurs florins sur-le-champ (30 m à l'approche), les curiosités rejoignent le sac pour être revendues. Chaque exemplaire ramassé repousse dans sa cellule au bout d'un jour : les chemins se resement d'eux-mêmes, c'est le gagne-pain quotidien de la boutique de Capucine. Les objets éphémères, eux, ne repoussent jamais : ils naissent et s'évaporent au hasard de tes pas."));
    corps.appendChild(butin);

    // Enseignes achetées chez Capucine
    var catalogueEnseignes = (Core && typeof Core.enseignes === "function") ? Core.enseignes() : {};
    var enseignesActives = etat.boutique.enseignes || [];
    if (enseignesActives.length) {
      var ens = blocDeplie("◆ Enseignes de la carte", false, "leg-enseignes");
      for (var ei = 0; ei < enseignesActives.length; ei++) {
        var cfgE = catalogueEnseignes[enseignesActives[ei]];
        ens.appendChild(ligneLegendeTrouvaille(
          cfgE ? (cfgE.lettres[etat.boutique.style] || cfgE.lettres.parchemin) : "?",
          cfgE ? cfgE.couleur : "#888888",
          cfgE ? cfgE.nom : enseignesActives[ei],
          "symbole posé sur les terres cartographiées"
        ));
      }
      ens.appendChild(texteBloc("Les enseignes achetées chez Capucine dessinent leurs symboles sur la carte, uniquement là où tu as déjà posé l'encre."));
      // v0.2.33 : les pictogrammes de l'atlas en usage remplacent les lettres
      var stLeg = STYLES_CARTO[etat.boutique.style] || STYLES_CARTO.parchemin;
      if (etat.boutique.icones && stLeg.icones) {
        ens.appendChild(texteBloc("Les icônes de " + (/^[AEIOUYÉÈÊÀ]/i.test(stLeg.nom) ? "l'" : "") + stLeg.nom + " remplacent ici les lettres : chaque pastille porte le pictogramme de sa famille, dessiné dans l'esprit de l'atlas."));
      }
      corps.appendChild(ens);
    }

    // Terrains
    var terrains = blocDeplie("◆ Terrains de la carte", false, "leg-terrains");
    terrains.appendChild(ligneLegendeCouleur(couleurs.foret || "#8A9A5B", "Forêts et bois", "vert mousse"));
    terrains.appendChild(ligneLegendeCouleur(couleurs.herbe || "#A9B26A", "Prairies et herbes", "vert clair"));
    terrains.appendChild(ligneLegendeCouleur(couleurs.parc || "#A3B06B", "Parcs et cimetières", "vert tendre"));
    terrains.appendChild(ligneLegendeCouleur(couleurs.ferme || "#D8C68F", "Terres agricoles", "blé"));
    terrains.appendChild(ligneLegendeCouleur(couleurs.residentiel || "#EAE0C8", "Zones bâties", "parchemin soutenu"));
    terrains.appendChild(ligneLegendeCouleur(couleurs.batiment || "#D9C7A9", "Bâtiments", "visibles de près"));
    terrains.appendChild(ligneLegendeCouleur(couleurs.eau || "#7FA8C9", "Eau", "rivières, lacs, mers"));
    terrains.appendChild(ligneLegendeCouleur(couleurs.route || "#C08A3E", "Rues et chemins", "tirets : sentiers"));
    terrains.appendChild(ligneLegendeCouleur(couleurs.routeMajeure || "#8A5A2B", "Grandes routes", "jaune sombre"));
    terrains.appendChild(ligneLegendeCouleur(couleurs.autoroute || "#7A4218", "Autoroutes", "brun profond"));
    terrains.appendChild(ligneLegendeCouleur(couleurs.rail || "#8A7A5B", "Voies ferrées", "tirets réguliers"));
    terrains.appendChild(ligneLegendeCouleur(couleurs.accent || "#A03027", "Frontières", "tirets vermillon"));
    corps.appendChild(terrains);

    // Brouillard et encre
    var brouillard = blocDeplie("◆ Papier vierge et encre", false, "leg-brouillard");
    brouillard.appendChild(ligneLegendeCouleur(couleurs.papierVierge || "#EFE6D0", "Papier vierge", "terres non encore arpentées"));
    brouillard.appendChild(ligneLegendeCouleur(couleurs.papier || "#F3EAD8", "Papier cartographié", "révélé en marchant (120 m autour de toi)"));
    brouillard.appendChild(texteBloc("Marcher pose l'encre : chaque feuille de papier vierge traversée rejoint ta carte. Les marqueurs de la Guilde (commissions, échoppe, rendez-vous) restent visibles même sur le papier vierge, mais ils ne dévoilent rien du terrain autour d'eux : des points sur le blanc, à toi d'arpenter pour lire la lie du lieu."));
    corps.appendChild(brouillard);

    // Rangs
    var rangs = blocDeplie("◆ Rangs de la Guilde", false, "leg-rangs");
    var titres = Core.TITRES();
    // v0.2.38 : chaque rang porte son sceau, gravé dans la légende
    var SCEAUX_RANGS = ["de l'Apprenti", "du Compagnon", "de l'Arpenteur", "du Cartographe", "du Maître cartographe", "du Grand Maître", "du Cueilleur des chemins", "de l'Herboriste", "du Botaniste de terrain", "du Phytogéographe", "de l'Explorateur-naturaliste", "du Maître botaniste", "du Grand Maître naturaliste"];
    for (var r = 0; r < titres.length; r++) {
      rangs.appendChild(ligneLegendePastille(String(r), "", titres[r].titre, "à partir de " + titres[r].xp + " XP · Sceau " + (SCEAUX_RANGS[r] || ("de " + titres[r].titre))));
    }
    rangs.appendChild(texteBloc("Ton rang fixe la difficulté des commissions : palier 1 pour Apprenti, jusqu'au palier 4 pour Cartographe et au-delà. L'itinéraire paie double. Chaque rang franchi verse en outre sa dotation en florins et son don de la Guilde (marqueurs, rose des vents, jumelles, longue-vue, puis la Lunette d'approche et l'Atlas du Grand Maître doré) ; le Grand Maître porte une cinquième commission et voit naître plus d'objets vivants, le Cartographe une quatrième, le Maître cartographe cire ses bottes une heure. Le second livre de la Guilde ouvre ensuite la voie des naturalistes par-dessus le Grand Maître : Cueilleur des chemins, Herboriste, Botaniste de terrain, Phytogéographe, Explorateur-naturaliste, Maître botaniste, puis Grand Maître naturaliste, chacun verse sa dotation."));
    corps.appendChild(rangs);

    afficherVolet("volet-legende");
  }

  function ouvrirJournal() {
    majJournal();
    afficherVolet("volet-journal");
  }

  function texteBloc(t) {
    var p = document.createElement("p");
    p.textContent = t;
    return p;
  }

  function boutonBloc(t, classe, action) {
    var b = document.createElement("button");
    b.type = "button";
    b.className = classe;
    b.textContent = t;
    b.addEventListener("click", action);
    return b;
  }

  // ------------------------------------------------------------------
  // Sac de l'arpenteur (places limitées) et coffre aux trésors (illimité) :
  // deux sous-onglets d'un même volet. Le sac porte trophées et curiosités ;
  // le coffre expose les trouvailles de l'Atlas et les fiches de cartographes,
  // façon badges, sans jamais compter dans les places du sac.
  // ------------------------------------------------------------------
  var ongletSacAffiche = "sac";

  function boutonOngletSac(texte, idOnglet) {
    var b = document.createElement("button");
    b.type = "button";
    b.className = "sac-onglet" + (ongletSacAffiche === idOnglet ? " actif" : "");
    b.textContent = texte;
    b.addEventListener("click", function () {
      ongletSacAffiche = idOnglet;
      majInventaire();
    });
    return b;
  }

  function majInventaire() {
    var corps = $("corps-inventaire");
    if (!corps) return;
    reprendreTropheesAttente();
    corps.textContent = "";
    var onglets = document.createElement("div");
    onglets.className = "sac-onglets";
    onglets.appendChild(boutonOngletSac("🎒 Sac", "sac"));
    onglets.appendChild(boutonOngletSac("💎 Coffre", "coffre"));
    corps.appendChild(onglets);
    if (ongletSacAffiche === "coffre") afficherCoffre(corps);
    else afficherSac(corps);
  }

  function afficherSac(corps) {
    var places = document.createElement("p");
    places.className = "sac-places";
    places.textContent = typesSac() + "/" + capaciteSac() + " places prises" + (typesSac() >= capaciteSac() ? " : sac plein !" : "");
    corps.appendChild(places);

    // v0.2.90 : la connaissance marchande se certifie depuis le sac :
    // le bouton ouvre le tracé au doigt sur la carte (Core.demarrerDecoupage).
    corps.appendChild(boutonBloc("🗂 Détacher un fragment de carte", "btn-secondaire", function () {
      fermerVolets();
      if (window.Core && typeof window.Core.demarrerDecoupage === "function") window.Core.demarrerDecoupage();
    }));

    var groupes = {};
    var ordre = [];
    for (var i = 0; i < etat.inventaire.length; i++) {
      var o = etat.inventaire[i];
      if (o.trouvaille) continue; // les trouvailles dorment au coffre
      if (!groupes[o.nom]) {
        groupes[o.nom] = { nom: o.nom, emoji: o.emoji, valeur: o.valeur, n: 0, consommable: o.consommable || null, fragment: o.fragment || false, cles: o.cles || null };
        ordre.push(o.nom);
      }
      groupes[o.nom].n++;
    }
    if (!ordre.length) {
      var vide = document.createElement("p");
      vide.className = "historique-vide";
      vide.textContent = "Ton sac est vide. Les commissions payent en XP et en florins et glissent parfois un trophée dedans ; les curiosités des chemins s'y ramassent aussi.";
      corps.appendChild(vide);
    }
    for (var g = 0; g < ordre.length; g++) {
      (function (objet) {
        var ligne = document.createElement("div");
        ligne.className = "sac-ligne";
        var identite = document.createElement("span");
        identite.className = "sac-objet";
        identite.textContent = objet.emoji + " " + objet.nom + (objet.n > 1 ? " ×" + objet.n : "");
        ligne.appendChild(identite);
        var valeur = document.createElement("span");
        valeur.className = "sac-valeur";
        ligne.appendChild(valeur);
        if (objet.consommable) {
          valeur.textContent = "consommable : il s'utilise depuis le sac";
          ligne.appendChild(boutonBloc("Utiliser", "btn-secondaire", function () {
            utiliserConsommable(objet.consommable);
          }));
        } else if (objet.fragment) { // v0.2.90 : la connaissance marchande se vend, s'échange et surtout s'applique
          // arbitrage du jour : la valeur du certificat est le plancher
          // (5 fl par feuille), le compte de feuilles vit dans les clés.
          valeur.textContent = "connaissance : " + (objet.cles && objet.cles.length ? objet.cles.length : "?") + " feuilles — s'applique, se vend et s'échange entre arpenteurs (5 fl minimum par feuille au Marché)";
          ligne.appendChild(boutonBloc("Appliquer", "btn-secondaire", function () {
            appliquerFragmentSac(objet.nom);
          }));
        } else {
          valeur.textContent = "un marchand rachète " + objet.valeur + " fl. pièce";
          ligne.appendChild(boutonVendre(objet.nom, objet.valeur));
        }
        corps.appendChild(ligne);
      })(groupes[ordre[g]]);
    }
    // Trophées retenus par un sac plein : ils attendent une place libre
    if (etat.tropheesEnAttente.length) {
      var attenteTitre = document.createElement("p");
      attenteTitre.className = "sac-places";
      attenteTitre.textContent = "Retenus par la Guilde (sac plein) : ";
      corps.appendChild(attenteTitre);
      for (var a = 0; a < etat.tropheesEnAttente.length; a++) {
        (function (t) {
          var ligne = document.createElement("div");
          ligne.className = "sac-ligne";
          var identite = document.createElement("span");
          identite.className = "sac-objet";
          identite.textContent = t.emoji + " " + t.nom;
          ligne.appendChild(identite);
          var valeur = document.createElement("span");
          valeur.className = "sac-valeur";
          valeur.textContent = "rejoindra ton sac à la première place libre";
          ligne.appendChild(valeur);
          corps.appendChild(ligne);
        })(etat.tropheesEnAttente[a]);
      }
    }
    // Les dragons voyageurs (v0.2.23) : vendre sans marchand à portée
    var dragonLigne = document.createElement("div");
    dragonLigne.className = "sac-ligne";
    var dragonNom = document.createElement("span");
    dragonNom.className = "sac-objet";
    dragonNom.textContent = "🐉 Dragon de compagnie";
    dragonLigne.appendChild(dragonNom);
    var dragonVal = document.createElement("span");
    dragonVal.className = "sac-valeur";
    dragonLigne.appendChild(dragonVal);
    if (etat.dragon && etat.dragon.compagnie) {
      dragonVal.textContent = "il porte chaque vente, où que tu sois, sans péage";
      corps.appendChild(dragonLigne);
      corps.appendChild(texteBloc("Ton dragon de compagnie s'envole vers la Guilde à chaque vente sans marchand : aucun péage, aucune distance à parcourir."));
    } else if (rangArpenteur() < 3) {
      // v0.2.38 : réservé aux Cartographes, la vitrine le dit sans prix
      dragonVal.textContent = "réservé au rang de " + titreDeRang(3);
      corps.appendChild(dragonLigne);
      corps.appendChild(texteBloc("🐉 Sans marchand à portée de voix, la vente part par dragon voyageur loué : le péage du dragon garde 20 % du prix. Un dragon de compagnie (" + PRIX_DRAGON_COMPAGNIE + " fl.) t'en affranchit pour toujours : la dragonnière ne s'en sépare qu'à partir du rang de " + titreDeRang(3) + "."));
    } else {
      dragonVal.textContent = "vend de loin sans péage, pour toujours";
      dragonLigne.appendChild(boutonBloc("Adopter (" + PRIX_DRAGON_COMPAGNIE + " fl.)", "btn-secondaire", function () {
        acheterDragonCompagnie();
      }));
      corps.appendChild(dragonLigne);
      corps.appendChild(texteBloc("🐉 Sans marchand à portée de voix, la vente part par dragon voyageur loué : le péage du dragon garde 20 % du prix. Un dragon de compagnie (" + PRIX_DRAGON_COMPAGNIE + " fl.) t'en affranchit pour toujours."));
    }
    corps.appendChild(texteBloc("Une place par type d'objet : le ×N regroupé n'en prend qu'une. Chez Capucine Rey, une agrafe ajoute quatre places (" + PRIX_EXTENSION_SAC + " fl), autant de fois que tu veux. Vends le superflu pour faire de la place."));
  }

  function afficherCoffre(corps) {
    var intro = document.createElement("p");
    intro.className = "sac-places";
    intro.textContent = "Coffre aux trésors : " + etat.trouvailles.ramassees.length + "/" + TROUVAILLES.length + " trouvailles · " + etat.fiches.trouvees.length + "/" + fichesRendues().length + " fiches. Illimité : rien ici ne prend de place dans le sac."; // v0.2.57 : la collection compte au livre courant
    corps.appendChild(intro);

    var grille = document.createElement("div");
    grille.className = "coffre-grille";
    for (var ti = 0; ti < TROUVAILLES.length; ti++) {
      (function (tr) {
        var prise = etat.trouvailles.ramassees.indexOf(tr.id) !== -1;
        var c = document.createElement("div");
        c.className = "coffre-case" + (prise ? "" : " coffre-absente");
        c.title = prise ? tr.nom + " : trouvée" : "encore dans la nature";
        var l = document.createElement("span");
        l.className = "coffre-lettre";
        l.textContent = tr.lettre;
        l.style.background = prise ? tr.couleur : "transparent";
        l.style.borderColor = "rgba(46,38,24,0.5)";
        c.appendChild(l);
        var n = document.createElement("span");
        n.className = "coffre-nom";
        n.textContent = prise ? tr.nom : "???";
        c.appendChild(n);
        grille.appendChild(c);
      })(TROUVAILLES[ti]);
    }
    var fichesCoffre = fichesRendues(); // v0.2.57 : les naturalistes attendent le second livre
    for (var nf = 0; nf < fichesCoffre.length; nf++) {
      (function (fiche) {
        var prise = etat.fiches.trouvees.indexOf(fiche.id) !== -1;
        var c = document.createElement("div");
        c.className = "coffre-case" + (prise ? "" : " coffre-absente");
        c.title = prise ? fiche.nom + " : relis sa fiche" : "cartographe inconnu";
        var l = document.createElement("span");
        l.className = "coffre-lettre";
        l.textContent = fiche.lettre;
        l.style.background = prise ? "#2E2618" : "transparent";
        l.style.borderColor = "rgba(46,38,24,0.5)";
        l.style.color = "var(--papier)";
        c.appendChild(l);
        var n = document.createElement("span");
        n.className = "coffre-nom";
        n.textContent = prise ? fiche.nom : "???";
        c.appendChild(n);
        if (prise) {
          c.addEventListener("click", function () { ouvrirFicheCartographe(fiche); });
          c.className += " coffre-consultable";
        }
        grille.appendChild(c);
      })(fichesCoffre[nf]);
    }
    corps.appendChild(grille);

    // Les trouvailles possédées restent vendables depuis le coffre ;
    // une trouvaille vendue y reste rachetable, 50 % plus cher (v0.2.23)
    for (var tv = 0; tv < TROUVAILLES.length; tv++) {
      (function (tr) {
        if (etat.trouvailles.ramassees.indexOf(tr.id) === -1) return;
        var enSac = false;
        for (var vs = 0; vs < etat.inventaire.length; vs++) {
          if (etat.inventaire[vs].trouvaille && etat.inventaire[vs].nom === tr.nom) { enSac = true; break; }
        }
        var ligne = document.createElement("div");
        ligne.className = "sac-ligne";
        var identite = document.createElement("span");
        identite.className = "sac-objet";
        identite.textContent = tr.emoji + " " + tr.nom;
        ligne.appendChild(identite);
        var valeur = document.createElement("span");
        valeur.className = "sac-valeur";
        ligne.appendChild(valeur);
        if (enSac) {
          valeur.textContent = "pièce unique, la Guilde la paie " + tr.valeur + " fl.";
          ligne.appendChild(boutonVendre(tr.nom, tr.valeur));
        } else {
          var prix = prixRachat(tr);
          valeur.textContent = "vendue à la Guilde, rachetable " + prix + " fl. (50 % de plus)";
          ligne.appendChild(boutonBloc("Racheter (" + prix + " fl.)", "btn-secondaire", function () {
            racheterTrouvaille(tr);
          }));
        }
        corps.appendChild(ligne);
      })(TROUVAILLES[tv]);
    }
    corps.appendChild(texteBloc("Les trouvailles de l'Atlas sont des pièces uniques : vends-la et elle ne repoussera nulle part, mais la Guilde la garde en mémoire, rachetable 50 % plus cher. Les fiches de cartographes ne se vendent pas : le savoir ne s'achète pas. Les échanges entre arpenteurs attendront le mode en ligne : garde ce qui te plaît."));
  }

  // La vente se tient chez un marchand (v0.2.22) : échoppe de Capucine,
  // optique de Barnabé ou colporteur des chemins, à portée de voix.
  // Nul marchand, et la vente passe par les airs (v0.2.23) : un dragon
  // voyageur LOUÉ l'emporte pour 20 % du prix, un dragon de COMPAGNIE
  // (1000 fl, une fois) l'emporte gratis pour toujours.
  var PRIX_DRAGON_COMPAGNIE = 1000;
  var PEGATE_DRAGON = 0.2; // le péage du dragon voyageur loué, en part du prix

  function acheterDragonCompagnie() {
    if (etat.dragon && etat.dragon.compagnie) return false;
    // v0.2.38 : la dragonnière ne se fie qu'aux Cartographes confirmés
    if (rangArpenteur() < 3) {
      Core.statut("La dragonnière de la Guilde borne le chant du dragon : reviens avec le rang de " + titreDeRang(3) + ", arpenteur.");
      return false;
    }
    if (Core.data.florins < PRIX_DRAGON_COMPAGNIE) {
      Core.statut("La dragonnière de la Guilde attend " + PRIX_DRAGON_COMPAGNIE + " fl : ta bourse est trop légère, arpenteur.");
      return false;
    }
    if (!etat.dragon) etat.dragon = { compagnie: false };
    etat.dragon.compagnie = true;
    Core.ajouterFlorins(-PRIX_DRAGON_COMPAGNIE);
    Core.sauver();
    Core.statut("🐉 Un dragon de compagnie t'adopte : il portera toutes tes ventes, où que tu sois, sans péage.");
    majInventaire();
    return true;
  }

  function vendreObjet(nom, parDragon) {
    var p = Core.position();
    if (!p) {
      Core.statut("Position encore inconnue : la vente attend un marchand à portée de voix.");
      return false;
    }
    var acheteur = marchandProche(p[1], p[0]);
    var air = null; // "compagnie" ou "loue"
    if (!acheteur) {
      if (etat.dragon && etat.dragon.compagnie) air = "compagnie";
      else if (parDragon) air = "loue";
    }
    if (!acheteur && !air) {
      Core.statut("Nul marchand à portée de voix : rapproche-toi d'une échoppe ou d'un colporteur, ou vends de loin par dragon voyageur (−20 % sur le prix).");
      return false;
    }
    for (var i = 0; i < etat.inventaire.length; i++) {
      if (etat.inventaire[i].nom === nom) {
        var o = etat.inventaire.splice(i, 1)[0];
        var prix = o.valeur;
        if (air === "loue") prix = Math.floor(o.valeur * (1 - PEGATE_DRAGON));
        Core.ajouterFlorins(prix);
        if (air === "loue") {
          Core.statut("Un dragon voyageur loué porte ta vente à la Guilde : ton " + o.nom + " " + o.emoji + ", +" + prix + " fl. (péage du dragon : −20 %).");
        } else if (air === "compagnie") {
          Core.statut("Ton dragon de compagnie s'envole vers la Guilde : ton " + o.nom + " " + o.emoji + ", +" + prix + " fl., sans péage.");
        } else {
          Core.statut("Vendu à " + acheteur + " : ton " + o.nom + " " + o.emoji + ", +" + prix + " fl.");
        }
        Core.sauver();
        majInventaire();
        return true;
      }
    }
    return false;
  }

  // Le bouton de vente s'adapte à la portée (v0.2.23) : marchand à portée
  // de voix, dragon de compagnie sans péage, ou dragon voyageur loué dont
  // le prix affiché compte déjà le péage de 20 %.
  function boutonVendre(nom, valeur) {
    var p = Core.position();
    var pres = p ? marchandProche(p[1], p[0]) : null;
    if (pres) {
      return boutonBloc("Vendre (+" + valeur + " fl.)", "btn-secondaire", function () {
        vendreObjet(nom);
      });
    }
    if (etat.dragon && etat.dragon.compagnie) {
      return boutonBloc("🐉 Vendre de loin (+" + valeur + " fl.)", "btn-secondaire", function () {
        vendreObjet(nom);
      });
    }
    var prix = Math.floor(valeur * (1 - PEGATE_DRAGON));
    return boutonBloc("🐉 Vendre de loin (+" + prix + " fl.)", "btn-secondaire", function () {
      vendreObjet(nom, true);
    });
  }

  // v0.2.67 : la volière. Le pigeon voyageur emporte un objet du sac ou
  // des florins vers un ami ; le sac expose ici ses trois gestes, en
  // API publique, pour que voliere.js reste un module autonome.
  // Une place par type reste la règle : on liste les types, on ne prend
  // qu'un exemplaire, et le colis reçu respecte la capacité du sac.
  function sacPourVoliere() {
    var types = [];
    for (var i = 0; i < etat.inventaire.length; i++) {
      var o = etat.inventaire[i];
      var trouve = null;
      for (var j = 0; j < types.length; j++) {
        if (types[j].nom === o.nom) { trouve = types[j]; break; }
      }
      if (trouve) trouve.nombre++;
      else types.push({ nom: o.nom, emoji: o.emoji, valeur: o.valeur, nombre: 1, fragment: o.fragment || false }); // v0.2.90 : le Marché doit reconnaître un fragment cédé
    }
    return types;
  }

  function prendrePourVoliere(nom) {
    for (var i = 0; i < etat.inventaire.length; i++) {
      if (etat.inventaire[i].nom === nom) {
        var o = etat.inventaire.splice(i, 1)[0];
        Core.sauver();
        majInventaire();
        var fiche = { nom: o.nom, emoji: o.emoji, valeur: o.valeur };
        if (o.fragment) { fiche.fragment = true; fiche.cles = o.cles || []; } // v0.2.90 : la fiche entière voyage
        return fiche;
      }
    }
    return null;
  }

  function recevoirPourVoliere(item) {
    if (!item || !item.nom) return false;
    if (!sacPeutAccueillir(item.nom)) return false; // sac plein : le colis attend
    var depot = {
      nom: item.nom,
      emoji: item.emoji || "🎁",
      valeur: item.valeur || 0,
      quand: Date.now()
    };
    if (item.fragment) { depot.fragment = true; depot.cles = item.cles || []; } // v0.2.90 : le fragment garde ses clés
    etat.inventaire.push(depot);
    Core.sauver();
    majInventaire();
    return true;
  }

  // v0.2.90 : appliquer un fragment REÇU depuis le sac : les feuilles
  // s'ouvrent comme si l'arpenteur y avait marché. Le certificat ne se
  // consomme QUE s'il a ouvert au moins une feuille ; une connaissance
  // déjà dans l'atlas se revend, elle ne se brûle pas.
  function appliquerFragmentSac(nom) {
    for (var i = 0; i < etat.inventaire.length; i++) {
      var item = etat.inventaire[i];
      if (item.nom === nom && item.fragment) {
        var ouvertes = window.Core && typeof window.Core.appliquerFragment === "function"
          ? window.Core.appliquerFragment(item.cles || [])
          : 0;
        if (!window.Core) return;
        if (ouvertes > 0) {
          etat.inventaire.splice(i, 1);
          Core.sauver();
          majInventaire();
          Core.statut("Le fragment s'applique : " + ouvertes + " feuille" + (ouvertes > 1 ? "s" : "") + " s'ouvrent sur ta carte, comme si tu y avais marché. Ta connaissance grandit, et ton alliance en reçoit la part.");
        } else {
          Core.statut("Ton atlas connaît déjà ces feuilles : le fragment reste entier, revends-le ou échange-le au Marché.");
        }
        return;
      }
    }
    Core.statut("Ce fragment n'est plus dans ton sac.");
  }

  // v0.2.88 : le Marché veut savoir AVANT de conclure si un objet cédé
  // trouvera une place (le scellé ne se rompt pas sur un sac plein).
  function peutAccueillirPourVoliere(nom) {
    if (!nom) return false;
    return sacPeutAccueillir(nom);
  }

  // Rachat d'une trouvaille vendue (v0.2.23) : la Guilde la garde en
  // mémoire, mais la remet en vente 50 % plus cher. La transaction se
  // tient, comme la vente, chez un marchand à portée de voix.
  function prixRachat(tr) {
    return Math.round(tr.valeur * 1.5);
  }

  function racheterTrouvaille(tr) {
    var p = Core.position();
    if (!p) {
      Core.statut("Position encore inconnue : le rachat attend un marchand à portée de voix.");
      return false;
    }
    var acheteur = marchandProche(p[1], p[0]);
    if (!acheteur) {
      Core.statut("Nul marchand à portée de voix pour te rendre " + tr.nom + " : rapproche-toi d'une échoppe ou d'un colporteur.");
      return false;
    }
    for (var i = 0; i < etat.inventaire.length; i++) {
      if (etat.inventaire[i].trouvaille && etat.inventaire[i].nom === tr.nom) {
        Core.statut(tr.nom + " dort déjà dans ton coffre, arpenteur.");
        return false;
      }
    }
    var prix = prixRachat(tr);
    if (Core.data.florins < prix) {
      Core.statut(acheteur + " hausse les épaules : « " + tr.nom + " revient à " + prix + " fl, ta bourse est trop légère. »");
      return false;
    }
    etat.inventaire.push({ nom: tr.nom, emoji: tr.emoji, valeur: tr.valeur, quand: Date.now(), trouvaille: true });
    Core.ajouterFlorins(-prix);
    Core.sauver();
    Core.statut("Racheté à " + acheteur + " : ton " + tr.nom + " " + tr.emoji + " regagne ton coffre, −" + prix + " fl.");
    majInventaire();
    return true;
  }

  function ouvrirInventaire() {
    majInventaire();
    afficherVolet("volet-inventaire");
  }

  // ------------------------------------------------------------------
  // Init
  // ------------------------------------------------------------------
  function init(core) {
    Core = core;
    H = window.HISTOIRE;
    MJ = window.MiniJeux;
    NAT = window.NATURALISTE;
    CARN = window.CARNET; // v0.2.50 : le carnet de croquis
    if (Core.data.commissions) {
      var lu = Core.data.commissions;
      etat.actives = lu.actives || [];
      etat.faites = lu.faites || 0;
      etat.chapitre = lu.chapitre || 1;
      etat.chapitresFinis = lu.chapitresFinis || [];
      etat.lettreLue = !!lu.lettreLue;
      etat.rendezVous = lu.rendezVous || null;
      etat.chapitreSurPlace = !!lu.chapitreSurPlace;
      etat.itineraire = lu.itineraire || null;
      etat.historique = lu.historique || [];
      etat.inventaire = lu.inventaire || [];
      etat.sacExtensions = lu.sacExtensions || 0;
      etat.tropheesEnAttente = Array.isArray(lu.tropheesEnAttente) ? lu.tropheesEnAttente : [];
      if (lu.trouvailles && typeof lu.trouvailles.graine === "number") {
        etat.trouvailles = { graine: lu.trouvailles.graine, ramassees: Array.isArray(lu.trouvailles.ramassees) ? lu.trouvailles.ramassees : [] };
      }
      if (lu.butin && Array.isArray(lu.butin.ramasses)) {
        etat.butin = {
          ramasses: lu.butin.ramasses,
          quand: (lu.butin.quand && typeof lu.butin.quand === "object") ? lu.butin.quand : {}
        };
      }
      // v0.2.36 : les objets vivants traversent les sauvegardes ; les
      // expirés de la dernière session partiront à la première passe.
      if (lu.objetsVivants && Array.isArray(lu.objetsVivants.actifs)) {
        etat.objetsVivants = {
          actifs: lu.objetsVivants.actifs,
          horizon: typeof lu.objetsVivants.horizon === "number" ? lu.objetsVivants.horizon : 0
        };
      }
      if (lu.fiches && Array.isArray(lu.fiches.trouvees)) {
        etat.fiches = { trouvees: lu.fiches.trouvees };
      }
      if (lu.ajustements && typeof lu.ajustements === "object") {
        etat.ajustements = lu.ajustements; // les accostages déjà tranchés ne se recalculent pas
      }
      if (lu.boutique && Array.isArray(lu.boutique.achats)) {
        // v0.2.33 : les icônes des atlas déjà achetés s'intègrent d'elles-mêmes
        // au premier lancement (sauf repli explicite déjà persisté).
        var iconesAuto = false;
        for (var ia = 0; ia < lu.boutique.achats.length; ia++) {
          var stA = STYLES_CARTO[lu.boutique.achats[ia]];
          if (stA && stA.icones) iconesAuto = true;
        }
        etat.boutique = {
          style: lu.boutique.style || "parchemin",
          achats: lu.boutique.achats,
          couleurs: Array.isArray(lu.boutique.couleurs) ? lu.boutique.couleurs : [],
          topo: !!lu.boutique.topo,
          ombrage: !!lu.boutique.ombrage,
          grille: !!lu.boutique.grille,
          enseignes: Array.isArray(lu.boutique.enseignes) ? lu.boutique.enseignes : [],
          toponymes: Array.isArray(lu.boutique.toponymes) ? lu.boutique.toponymes : [],
          police: typeof lu.boutique.police === "string" ? lu.boutique.police : "regular",
          icones: typeof lu.boutique.icones === "boolean" ? lu.boutique.icones : iconesAuto
        };
      }
      if (lu.optique && Array.isArray(lu.optique.achats)) {
        etat.optique = {
          achats: lu.optique.achats,
          boussole: BOUSSOLES_OPTIQUE[lu.optique.boussole] ? lu.optique.boussole : "guilde"
        };
        // v0.2.44 : les poses de l'ancienne rose-ornement migrent : la rose
        // possédée et posée devient la boussole en usage (sauf si une
        // boussole de collection, choisie explicitement, l'occupe déjà).
        if (lu.optique.rosePosee === true && lu.optique.achats.indexOf("rose") !== -1 &&
            etat.optique.boussole === "guilde") {
          etat.optique.boussole = "rose";
        }
      }
      if (lu.dragon && lu.dragon.compagnie) {
        etat.dragon = { compagnie: true };
      }
      if (lu.mystereTente && typeof lu.mystereTente === "object") {
        etat.mystereTente = lu.mystereTente; // v0.2.39 : un tirage par colporteur, jamais deux
      }
      if (lu.dernierLieuFait && Array.isArray(lu.dernierLieuFait.cibles)) {
        etat.dernierLieuFait = lu.dernierLieuFait; // v0.2.40 : la génération fuit les lieux de la dernière quête rendue
      }
      etat.bonusXp = lu.bonusXp || 0;
      etat.cirageJusqua = lu.cirageJusqua || 0;
      // v0.2.53 : où en est Agaléon dans sa banque de faits de cartographie.
      etat.agaleonFait = (typeof lu.agaleonFait === "number") ? lu.agaleonFait : 0;
    }
    // La graine des trouvailles, propre à cet arpenteur, naît au premier lancement
    if (!etat.trouvailles.graine) {
      etat.trouvailles.graine = 1 + Math.floor(Math.random() * 2147483646);
    }

    $("btn-journal").addEventListener("click", ouvrirJournal);
    $("btn-inventaire").addEventListener("click", ouvrirInventaire);
    $("btn-legende").addEventListener("click", ouvrirLegende);
    $("btn-composer").addEventListener("click", ouvrirComposer); // v0.2.31 : composer sa carte, hors échoppe
    $("btn-boussoles").addEventListener("click", ouvrirBoussoles); // v0.2.48 : changer de rose sans retourner chez l'opticien
    $("voile").addEventListener("click", fermerVolets);
    var fermers = document.querySelectorAll("[data-fermer]");
    for (var i = 0; i < fermers.length; i++) {
      fermers[i].addEventListener("click", fermerVolets);
    }

    // v0.2.59 : les outils de botanique déjà possédés reprennent leurs
    // effets au lancement (carnet 12 pages, encres fines du croquis).
    if (possedeArticle("carnet-cuir")) appliquerEffetBotanique("carnet-cuir");
    if (possedeArticle("couleurs-fines")) appliquerEffetBotanique("couleurs-fines");
    majMarqueurs();
    appliquerBoutiqueCarte(); // le style acheté reprend ses droits dès le lancement
    appliquerBoussoleCarte(); // la boussole choisie reprend sa rose
    if (!etat.lettreLue && etat.chapitre === 1) {
      Core.statut("Une missive de la Guilde t'attend : ouvre le Journal (📜).");
    }
    if (etat.actives.length - nbSavoirActives() < nbPlacesCommissions()) generer(false);
  }

  return {
    init: init,
    surFix: surFix,
    surMoveend: surMoveend,
    etatPourSauvegarde: function () {
      // Les accostages (positions sur les voies) sont persistés ; les
      // exclusions (false), non : une cellule jugée sans chemin alors que
      // ses tuiles n'étaient pas chargées doit pouvoir être rejugée.
      if (!etat.ajustements) return etat;
      var copie = {};
      for (var k in etat) copie[k] = etat[k];
      var gardes = {};
      for (var cle in etat.ajustements) if (etat.ajustements[cle]) gardes[cle] = etat.ajustements[cle];
      copie.ajustements = gardes;
      return copie;
    },
    sauver: function () {
      Core.data.commissions = etat;
      Core.sauver();
    },
    majMarqueurs: majMarqueurs,
    decrireMarqueur: decrireMarqueur,
    ouvrirJournal: ouvrirJournal,
    ouvrirLegende: ouvrirLegende,
    ouvrirInventaire: ouvrirInventaire,
    ouvrirBoutique: ouvrirBoutique,
    ouvrirOptique: ouvrirOptique,
    ouvrirColporteur: ouvrirColporteur,
    ouvrirPopMarqueur: ouvrirPopMarqueur,
    ouvrirComposer: ouvrirComposer,
    outilAchete: possedeOptique,
    possede: possedeArticle, // v0.2.111 : la Cartothèque (script.js) sonde le papier d'inexploré
    appliquerDonHonneur: appliquerDonHonneur, // v0.2.38 : les dons des honneurs vivent côté commerce
    bonusPorteeVisee: bonusPorteeVisee,
    facteurAltitudeVisee: facteurAltitudeVisee,
    majInventaire: majInventaire,
    sacPourVoliere: sacPourVoliere,           // v0.2.67 : le sac liste ses types pour le pigeon
    prendrePourVoliere: prendrePourVoliere,   // v0.2.67 : un exemplaire s'envole
    recevoirPourVoliere: recevoirPourVoliere,  // v0.2.67 : un colis se dépose (si la place est là)
    peutAccueillirPourVoliere: peutAccueillirPourVoliere, // v0.2.88 : le Marché vérifie la place avant de conclure
    tracerItineraire: tracerItineraire,
    effacerItineraire: effacerItineraire,
    suggererAvantPoste: suggererAvantPoste,   // v0.2.86 : le lieu d'un avant-poste d'alliance (POI, sinon voie)
    _test: {
      lireLettre: lireLettre,
      lancerMiniJeu: lancerMiniJeu, // v0.2.50 : le carnet reçoit les pages réussies (harnais)
      organiserMission: organiserMission,
      ouvrirDialogueHistoire: ouvrirDialogueHistoire,
      lancerMissionHistoire: lancerMissionHistoire,
      chapitreCourant: chapitreCourant,
      abandonnerCommission: abandonnerCommission,
      recommencerHistoire: recommencerHistoire,
      verifierPnj: verifierPnj,
      ouvrirPopPnj: ouvrirPopPnj,
      ouvrirPopAgaleon: ouvrirPopAgaleon, // v0.2.53 : carton de l'érudit (harnais)
      raconteFaitAgaleon: raconteFaitAgaleon,
      proposerQuetesAgaleon: proposerQuetesAgaleon,
      agaleonProche: agaleonProche,
      graineterieProche: graineterieProche, // v0.2.59 : la graineterie du second livre (harnais)
      articlesGraineterie: function () { return GRAINETERIE_ARTICLES; },
      acheterBotanique: acheterBotanique,
      appliquerEffetBotanique: appliquerEffetBotanique,
      majGraineterie: majGraineterie,
      nbSavoirActives: nbSavoirActives,
      nbGraffitiActives: nbGraffitiActives,
      repliquesPnj: function () { return REPLIQUES_PNJ; },
      CONSOMMABLES: function () { return CONSOMMABLES; },
      prixColporteur: prixColporteur,
      prixBesace: prixBesace,
      prixBesaceTableau: function () { return PRIX_BESACE; },
      acheterConsommable: acheterConsommable,
      utiliserConsommable: utiliserConsommable,
      consommableDansSac: consommableDansSac,
      poolMystereColporteur: poolMystereColporteur,
      acheterMystereColporteur: acheterMystereColporteur,
      rayonCueillette: rayonCueillette,
      majColporteur: majColporteur,
      generer: generer,
      composer: composer,
      chercherAutour: chercherAutour,
      dernierLieuFait: function () { return etat.dernierLieuFait; },
      poserCommissionVoie: poserCommissionVoie,
      nbFictivesActives: nbFictivesActives,
      categoriesRecherche: function () { return CATEGORIES_RECHERCHE; },
      majVivants: majVivants,
      purgerVivants: purgerVivants,
      accosterSansMemo: accosterSansMemo,
      tracerItineraire: tracerItineraire,
      effacerItineraire: effacerItineraire,
      trace: function () { return trace; },
      etat: function () { return etat; },
      vendreObjet: vendreObjet,
      racheterTrouvaille: racheterTrouvaille,
      acheterDragonCompagnie: acheterDragonCompagnie,
      boutonVendre: boutonVendre,
      prixRachat: prixRachat,
      estEnVille: estEnVille,
      trouvailles: function () { return TROUVAILLES; },
      trouvailleCellule: trouvailleCellule,
      majTrouvailles: majTrouvailles,
      ramasserTrouvailles: ramasserTrouvailles,
      ficheCellule: ficheCellule,
      fichesCartographes: function () { return FICHES_CARTOGRAPHES; },
      fichesRendues: fichesRendues, // v0.2.57 : la part de la collection visible au livre courant
      ouvrirFicheCartographe: ouvrirFicheCartographe,
      butinCellule: butinCellule,
      ramasserButinCellule: ramasserButinCellule,
      butinRepousseMs: function () { return BUTIN_REPOUSSE_MS; },
      capaciteSac: capaciteSac,
      typesSac: typesSac,
      sacPeutAccueillir: sacPeutAccueillir,
      contexteAccostage: contexteAccostage,
      positionAccostee: positionAccostee,
      hashEchoppe: hashEchoppe,
      piquetEchoppe: piquetEchoppe,
      positionOptique: positionOptique,
      optiqueProche: optiqueProche,
      acheterOptique: acheterOptique,
      basculerBoussole: basculerBoussole,
      majBoussoles: majBoussoles,
      ouvrirBoussoles: ouvrirBoussoles,
      possedeOptique: possedeOptique,
      bonusPorteeVisee: bonusPorteeVisee,
      facteurAltitudeVisee: facteurAltitudeVisee,
      outilsOptique: function () { return OUTILS_OPTIQUE; },
      boussolesOptique: function () { return BOUSSOLES_OPTIQUE; },
      positionEchoppe: positionEchoppe,
      echoppeProche: echoppeProche,
      marchandAmbulantCellule: marchandAmbulantCellule,
      marchandAmbulantProche: marchandAmbulantProche,
      marchandProche: marchandProche,
      rayonsRecherche: function () { return RAYONS_RECHERCHE; },
      capVers: capVers,
      cardinal: cardinal,
      enseignesBoutique: function () { return ENSEIGNES_BOUTIQUE; },
      descripteurBoutique: descripteurBoutique,
      possedeArticle: possedeArticle,
      styleQuiDebloque: styleQuiDebloque,
      acheterArticle: acheterArticle,
      basculerStyle: basculerStyle,
      basculerCouleur: basculerCouleur,
      basculerTerrain: basculerTerrain,
      basculerEnseigne: basculerEnseigne,
      basculerToponyme: basculerToponyme,
      basculerPolice: basculerPolice,
      basculerIcones: basculerIcones,
      terrainBoutique: function () { return TERRAIN_BOUTIQUE; },
      toponymesBoutique: function () { return TOPONYMES_BOUTIQUE; },
      policesBoutique: function () { return POLICES_BOUTIQUE; },
      ouvrirBoutique: ouvrirBoutique,
      majComposer: majComposer,
      ouvrirComposer: ouvrirComposer,
      stylesCarto: function () { return STYLES_CARTO; },
      couleursCarto: function () { return COULEURS_CARTO; },
      messagePanne: messagePanne,
      // v0.2.38 : les honneurs de la Guilde, pour l'harnais
      rangArpenteur: rangArpenteur,
      nbPlacesCommissions: nbPlacesCommissions,
      cadenceVivants: cadenceVivants,
      plafondVivants: plafondVivants,
      minutesCirage: minutesCirage,
      appliquerDonHonneur: appliquerDonHonneur,
      donOffert: donOffert
    }
  };
})();
