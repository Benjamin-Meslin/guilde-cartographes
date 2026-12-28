/* Le Cabinet du naturaliste : l'Herbier de la Guilde.
   La Guilde n'emploie pas que des arpenteurs : ses cartographes furent
   souvent des explorateurs-naturalistes. Le volet « Herbier » déplie les
   planches pressées par l'arpenteur, et la commission « Herbier de la
   Guilde » se rend par une plante que l'herbier ignore encore.
   v0.2.46 : le Cabinet s'ouvre. Pl@ntNet nomme la plante photographiée
   (API gratuite, lettre de créance personnelle saisie dans le volet,
   500 identifications par jour, jamais embarquée dans le code public,
   elle reste dans la sauvegarde du navigateur) ; sans lettre de créance,
   la planche se presse « sur parole ». L'ornithologie (BirdNet, chant
   d'oiseau identifié dans le navigateur même hors ligne) suivra le
   livre 2 : la volière attend ses hôtes.
   v0.2.47 : le volet et le mini-jeu renvoient l'arpenteur vers
   my.plantnet.org par un lien cliquable (création de compte et clé
   API gratuites) ; les liens du Cabinet prennent la livrée d'encre
   de la Guilde (style.css).
   v0.2.48 : la compétence naturaliste attend le livre 2 de la Guilde
   (LIVRE_DEBLOCAGE) : jusqu'au deuxième livre, le Cabinet reste
   fermé, la commission d'herbier n'est pas proposée au journal et le
   bouton 🌿 reste caché.
   v0.2.49 : la carte de la végétation. Chaque plante nommée par le
   Cabinet se référence là où elle pousse : nouvelle espèce = 5 florins,
   nouvelle station à 10 m ou plus de toute station connue de la même
   espèce = 1 florin (la Guilde dresse ainsi la carte mondiale de la
   végétation, station par station). Sans lettre de créance, la planche
   se presse sur parole mais la station ne se référence pas. Le volet
   🌿 offre aussi la photographie libre, sans commission.
   v0.2.56 : le tournant du récit. Le Cabinet lit la bascule du second
   livre dans la sauvegarde (Core.data.livre, posée par la quête qui
   clôt le premier) : la voie naturaliste s'ouvre avec lui.
   v0.2.103 : le Cabinet nomme son verdict. L'aperçu photo compte
   autant de pixels que l'écran n'en affiche (devicePixelRatio, un
   canvas 480x360 étiré rendait la photo floue), l'échec Pl@ntNet
   dit sa vraie cause (401 lettre refusée, 400 requête ou image
   refusée, 413 photo trop lourde, 429 quota du jour, 5xx Pl@ntNet
   souffle, réseau), la lettre de créance est trimmée à l'envoi
   comme à la saisie.
   v0.2.106 : le relais de la Guilde. Pl@ntNet refuse les appels
   navigateur venant d'un domaine non déclaré sur le compte
   propriétaire de la clé (403 « CORS error: Origin not allowed ») ;
   l'appel part maintenant par l'Edge Function Supabase (serveur à
   serveur, sans entête Origin le contrôle ne tire plus), la clé
   de l'arpenteur voyage en champ de formulaire, jamais en
   paramètre d'URL (les journaux), et le verdict Pl@ntNet revient
   brut : expliquerPlantnet le décode déjà.
   v0.2.107 : la lettre toujours à portée de main. Un 401 peut
   venir du relais (à la création d'une Edge Function, la
   plateforme Supabase vérifie les JWT par défaut, son refus dit
   « Invalid JWT » : le remède est le réglage « Verify JWT » de
   la fonction plantnet) ou de Pl@ntNet (lettre refusée :
   ressaisis-la) ; et le volet permet maintenant de CHANGER la
   lettre de créance même quand une clé est déjà enregistrée
   (le champ n'apparaissait qu'en l'absence de clé, le message
   « ressaisis ta clé » pointait vers une option inexistante).
   v0.2.117 : le Cabinet garde un double de ses planches. Incident du
   2026-12-28 : l'herbier entier disparaissait quand l'import ou la
   reprise du Nuage apportait un paquet sans champ naturaliste (un
   appareil sans herbier écrasait celui qui en avait un). Le Cabinet
   tient maintenant un double de ses planches et stations dans un
   tiroir localStorage dédié (gravé à chaque planche et station,
   relu à l'init si la sauvegarde revient vide), et absorber (qui
   réunit le paquet entrant au module vivant) sert la fusion de
   script.js.
   v0.2.118 : la photo ne couvre plus l'écran du Cabinet. Incident
   du 2026-12-28 : une fois la photo prise, l'aperçu (.croquis-photo,
   position absolute et inset 0, taillé pour le cadre positionné du
   Carnet) devenait un calque plein écran dans le volet : la croix
   ✕ restait sous la toile et seul le plantage de l'app refermait
   l'herboriste. La toile garde sa classe mais des styles en ligne
   la ramènent dans le flux du volet.
   v0.2.120 : la photo ne couvre plus le bouton Reconnaître. Incident
   du 2026-12-28 (mission herbier) : après la photo, le bouton
   « Faire nommer par le Cabinet » tombait sous le pli, mangé par la
   photo qui occupait tout l'écran du volet. La barre d'actions se
   dresse maintenant AVANT la toile et la photo se borne à 40vh
   (object-fit contain garde le ratio) : le bouton reste à l'écran,
   mission comme Cabinet, quel que soit le téléphone. */
(function () {
  "use strict";

  // Le livre où la compétence naturaliste se débloque : le Cabinet
  // n'ouvre qu'au livre 2 de la Guilde. Tant que le premier livre
  // tient l'affiche, LIVRE_ACTUEL reste à 1 ; le passer à 2 le jour
  // où le deuxième livre paraît rouvre le Cabinet à tous.
  var LIVRE_DEBLOCAGE = 2;
  var LIVRE_ACTUEL = 1;

  // v0.2.56 : le tournant du récit. La quête qui clôt le premier livre
  // pose la bascule dans la sauvegarde (Core.data.livre, via
  // Core.ouvrirLivre) ; le Cabinet la lit ici. LIVRE_ACTUEL reste le
  // déverrouillage de test (_test.forcerLivre) : le jeu réel passe par
  // la sauvegarde, rien d'autre.
  function debloque() {
    if (LIVRE_ACTUEL >= LIVRE_DEBLOCAGE) return true;
    return !!(Core && Core.data && typeof Core.data.livre === "number" && Core.data.livre >= LIVRE_DEBLOCAGE);
  }

  function $(id) { return document.getElementById(id); }

  var Core = null;
  var etat = { herbier: [], clePlantnet: "", referencements: [] };

  // ---------- Pl@ntNet : la lettre de créance du Cabinet ----------

  var PLANETNET_URL = "https://my-api.plantnet.org/v2/identify/all";
  // v0.2.106 : le relais des appels Pl@ntNet (Edge Function
  // Supabase, le verdict revient brut, expliquerPlantnet le décode).
  var SUPABASE_URL = "https://kmhjsptstqzoqkujmptg.supabase.co";
  var SEUIL_SCORE = 0.25; // en dessous, le Cabinet avoue son ignorance
  var TAILLE_PHOTO_PX = 800; // l'API n'a pas besoin de plus, le réseau non plus

  // v0.2.49 : la carte de la végétation. La Guilde prime le référencement :
  // nouvelle espèce, puis chaque nouvelle station assez éloignée des
  // stations déjà connues de la même espèce (cartographie de la végétation,
  // pas de la même touffe d'herbe dix fois).
  var PRIME_NOUVELLE_ESPECE = 5;
  var PRIME_STATION = 1;
  var DISTANCE_STATION_M = 10;
  var MAX_AFFICHAGE_STATIONS = 300; // plafond des pastilles ✿ : les plus récentes

  var ORGANES = [
    { id: "flower", nom: "🌸 Fleur" },
    { id: "leaf", nom: "🍃 Feuille" },
    { id: "fruit", nom: "🍎 Fruit" },
    { id: "bark", nom: "🌳 Écorce" },
    { id: "auto", nom: "❓ Je ne sais pas" }
  ];

  function cleEspece(t) {
    return String(t || "").toLowerCase().replace(/\s+/g, " ").trim();
  }

  // Une espèce ne se presse qu'une fois : la clé dédoublonne l'herbier.
  function plancheDe(cle) {
    for (var i = 0; i < etat.herbier.length; i++) {
      if (etat.herbier[i].cle === cle) return etat.herbier[i];
    }
    return null;
  }

  function ajouterPlanche(p) {
    var cle = p.cle ? cleEspece(p.cle) : cleEspece(p.sci);
    if (!cle) return null;
    if (plancheDe(cle)) return null;
    var planche = {
      cle: cle,
      nom: p.nom || p.sci || "plante sans nom",
      sci: p.sci || "",
      score: (typeof p.score === "number") ? p.score : null,
      parole: !!p.parole,
      quand: Date.now()
    };
    etat.herbier.push(planche);
    ecrireDouble(); // v0.2.117 : le tiroir grave la planche
    if (Core && typeof Core.sauver === "function") Core.sauver();
    return planche;
  }

  // ---------- v0.2.49 : la carte de la végétation ----------

  // Distance à vol d'oiseau entre deux stations (formule de l'haversine,
  // rayon terrestre moyen) : le Cabinet n'a pas besoin de mieux.
  function distanceStationsM(lat1, lon1, lat2, lon2) {
    var R = 6371000;
    var rad = Math.PI / 180;
    var dLat = (lat2 - lat1) * rad;
    var dLon = (lon2 - lon1) * rad;
    var a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * rad) * Math.cos(lat2 * rad) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }

  // La station la plus proche de la même espèce (null si l'espèce est
  // encore inconnue de la carte) et sa distance en mètres.
  function plusProcheStation(cle, lat, lon) {
    var station = null;
    var dMin = Infinity;
    for (var i = 0; i < etat.referencements.length; i++) {
      var r = etat.referencements[i];
      if (r.cle !== cle) continue;
      var d = distanceStationsM(lat, lon, r.lat, r.lon);
      if (d < dMin) { dMin = d; station = r; }
    }
    return { station: station, distance: dMin };
  }

  // Référence une plante nommée là où elle pousse et verse la prime de
  // la Guilde : 5 florins si l'espèce est nouvelle sur la carte, 1 florin
  // si la station se dresse à DISTANCE_STATION_M ou plus de toute station
  // déjà connue de la même espèce, rien (et pas de station) en dessous.
  function referencer(espece, lat, lon) {
    var cle = espece && espece.cle ? cleEspece(espece.cle) : cleEspece(espece && espece.sci);
    if (!cle || typeof lat !== "number" || typeof lon !== "number") return null;
    var proche = plusProcheStation(cle, lat, lon);
    if (proche.station && proche.distance < DISTANCE_STATION_M) {
      return { prime: 0, distanceMin: proche.distance, station: null };
    }
    var prime = proche.station ? PRIME_STATION : PRIME_NOUVELLE_ESPECE;
    var ref = {
      cle: cle,
      nom: (espece.nom || espece.sci || "plante sans nom"),
      lat: lat,
      lon: lon,
      quand: Date.now()
    };
    etat.referencements.push(ref);
    ecrireDouble(); // v0.2.117 : le tiroir grave la station
    if (Core && typeof Core.sauver === "function") Core.sauver();
    if (prime > 0 && Core && typeof Core.ajouterFlorins === "function") Core.ajouterFlorins(prime);
    // la pastille ✿ se dresse tout de suite sur la carte
    if (typeof window !== "undefined" && window.Commissions &&
        typeof window.Commissions.majMarqueurs === "function") {
      window.Commissions.majMarqueurs();
    }
    return { prime: prime, distanceMin: proche.distance, station: ref };
  }

  // Lit la réponse Pl@ntNet : la première espèce au-dessus du seuil.
  // Structure : { results: [ { score, species: { scientificNameWithoutAuthor,
  // commonNames: [...] } } ], ... }.
  function lireReponsePlantnet(data) {
    if (!data || !Array.isArray(data.results)) return null;
    for (var i = 0; i < data.results.length; i++) {
      var r = data.results[i];
      if (!r || !r.species) continue;
      var score = (typeof r.score === "number") ? r.score : 0;
      if (score < SEUIL_SCORE) continue;
      var sci = r.species.scientificNameWithoutAuthor || r.species.scientificName || "";
      if (!sci) continue;
      var noms = r.species.commonNames;
      var nom = (Array.isArray(noms) && noms.length) ? noms[0] : "";
      return { sci: sci, nom: nom, score: score };
    }
    return null;
  }

  function nommerParPlantnet(blob, organe) {
    // v0.2.103 : la lettre se trimme AUSSI à l'envoi, une sauvegarde
    // ancienne peut garder une clé collée avec un espace ou un saut
    // de ligne (le trim à la saisie de v0.2.46 ne rattrapait pas
    // les clés déjà posées dans le navigateur).
    var cle = String(etat.clePlantnet || "").trim();
    var form = new FormData();
    form.append("cle", cle);
    form.append("images", blob, "plante.jpg");
    form.append("organs", organe || "auto");
    // v0.2.106 : Pl@ntNet refuse les appels navigateur (403 CORS :
    // Origin non déclaré sur le compte de la clé) ; l'appel passe
    // par le relais de la Guilde, serveur à serveur, et la clé
    // voyage en champ de formulaire, jamais en paramètre d'URL.
    var url = SUPABASE_URL + "/functions/v1/plantnet";
    return fetch(url, { method: "POST", body: form })
      .then(function (rep) {
        if (rep.ok) return rep.json();
        // v0.2.103 : le corps d'erreur de Pl@ntNet remonte avec le
        // statut (patron du grand livre v0.2.100 : le verdict ne
        // se jette plus).
        return rep.text().then(function (corps) {
          throw new Error("plantnet-" + rep.status +
            (corps ? " " + String(corps).slice(0, 200) : ""));
        }, function () {
          throw new Error("plantnet-" + rep.status);
        });
      })
      .then(function (data) { return lireReponsePlantnet(data); });
  }

  // v0.2.103 : le Cabinet nomme son verdict (patron expliquerGrandLivre
  // de l'alliance, v0.2.100) : chaque cause porte son remède, le message
  // ne dit plus « réseau ou clé » pour tout et n'importe quoi.
  function expliquerPlantnet(e) {
    var m = String((e && e.message) || e || "");
    var st = "";
    var corps = "";
    if (m.indexOf("plantnet-") === 0) {
      var suite = m.slice(9);
      st = suite.split(" ")[0];
      if (suite.indexOf(" ") !== -1) { corps = suite.slice(suite.indexOf(" ") + 1); }
    }
    if (st === "401") {
      // v0.2.107 : le 401 peut venir du RELAIS (à la création d'une
      // Edge Function, la plateforme Supabase vérifie les JWT par
      // défaut ; son refus dit « Invalid JWT » ou « Missing
      // authorization header ») ou de Pl@ntNet (lettre refusée) :
      // le remède n'est pas le même, le message nomme son camp.
      var jwt = corps.indexOf("Invalid JWT") !== -1 ||
        corps.indexOf("Missing authorization header") !== -1;
      if (jwt) {
        return "Le relais de la Guilde réclame une session (401" +
          (corps ? " " + corps : "") + ") : dans le Dashboard Supabase, ouvre la fonction « plantnet », désactive « Verify JWT » puis Deploy. En attendant, la planche se presse sur parole.";
      }
      return "Pl@ntNet refuse la lettre de créance (401) : ressaisis ta clé dans le volet 🌿, proprement, sans espace ni saut de ligne." +
        (corps ? " Réponse de Pl@ntNet : " + corps : "");
    }
    if (st === "400") {
      return "Pl@ntNet refuse la requête (400) : la photo ou l'organe ne passe pas, reprends la planche et retente." +
        (corps ? " Réponse de Pl@ntNet : " + corps : "");
    }
    if (st === "413") {
      return "Pl@ntNet juge la photo trop lourde (413) : reprends-en une plus simple et retente.";
    }
    if (st === "429") {
      return "Le quota du jour est épuisé (429) : la lettre gratuite nomme 500 plantes par jour, reviens demain, ou presse la planche sur parole.";
    }
    if (st.charAt(0) === "4") {
      return "Pl@ntNet refuse l'appel (" + st + ")" + (corps ? " : " + corps : "") + ". Reprends la planche et retente.";
    }
    if (st.charAt(0) === "5") {
      return "Pl@ntNet souffle (erreur " + st + " de son côté) : retente dans un instant, ou presse la planche sur parole.";
    }
    if (m === "reduction" || m === "photo") {
      return "La photo n'a pas pu être préparée pour l'envoi : reprends-en une autre, puis retente.";
    }
    return "Le Cabinet n'a pas su joindre Pl@ntNet (réseau) : vérifie ta connexion et retente. Sur parole, la planche se presse toujours.";
  }

  // La photo part réduite : l'identification n'exige pas les mégapixels.
  function reduirePhoto(fichier) {
    return new Promise(function (resoudre, rejeter) {
      var img = new Image();
      var url = URL.createObjectURL(fichier);
      img.onload = function () {
        try { URL.revokeObjectURL(url); } catch (e) {}
        var f = Math.min(1, TAILLE_PHOTO_PX / Math.max(img.width, img.height));
        var canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(img.width * f));
        canvas.height = Math.max(1, Math.round(img.height * f));
        canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
        if (typeof canvas.toBlob !== "function") { rejeter(new Error("reduction")); return; }
        canvas.toBlob(function (b) {
          if (b) resoudre(b);
          else rejeter(new Error("reduction"));
        }, "image/jpeg", 0.85);
      };
      img.onerror = function () {
        try { URL.revokeObjectURL(url); } catch (e) {}
        rejeter(new Error("photo"));
      };
      img.src = url;
    });
  }

  // ---------- Le mini-jeu de l'Herbier (journal des commissions) ----------

  function boutonSecondaire(conteneur, texte, action) {
    var b = document.createElement("button");
    b.type = "button";
    b.className = "btn-secondaire";
    b.textContent = texte;
    b.addEventListener("click", action);
    conteneur.appendChild(b);
    return b;
  }

  function herbiere(ecran, fin) {
    ecran.textContent = "";
    var organeChoisi = "auto";
    var fichierPhoto = null;
    var enCours = false;

    var consigne = document.createElement("p");
    consigne.className = "journal-info";
    consigne.textContent = fin
      ? "Photographie une plante (fleur, feuille, fruit ou écorce au choix) : si le Cabinet la nomme et qu'elle est nouvelle de ton herbier, la planche se presse et la commission est rendue."
      : "Photographie une plante (fleur, feuille, fruit ou écorce au choix) : le Cabinet la nomme et la référence là où elle pousse. Nouvelle espèce sur la carte : 5 florins ; nouvelle station à 10 m ou plus d'une station connue de la même espèce : 1 florin. L'herbier, lui, ne presse que les espèces nouvelles.";
    ecran.appendChild(consigne);

    var barreOrganes = document.createElement("div");
    barreOrganes.className = "mini-jeu-actions";
    var boutonsOrganes = [];
    for (var o = 0; o < ORGANES.length; o++) {
      (function (org, rang) {
        var b = boutonSecondaire(barreOrganes, org.nom, function () {
          organeChoisi = org.id;
          for (var r = 0; r < boutonsOrganes.length; r++) {
            boutonsOrganes[r].className = (r === rang) ? "btn-principal" : "btn-secondaire";
          }
        });
        b.classList.add("btn-organe");
        boutonsOrganes.push(b);
      })(ORGANES[o], o);
    }
    ecran.appendChild(barreOrganes);

    var apercu = document.createElement("canvas");
    // v0.2.103 : l'aperçu suit la densité de l'écran (rapport de
    // Benjamin : « le rendu de la photo est particulièrement flou »).
    // Un canvas de 480x360 étiré sur la largeur d'un téléphone à
    // densité 3 rendait chaque pixel sur trois : la toile compte
    // maintenant autant de pixels que l'écran n'en affiche, le CSS
    // (.croquis-photo, width 100 %) garde la même place à l'écran.
    var densite = Math.max(1, Math.min(3, window.devicePixelRatio || 1));
    apercu.width = Math.round(480 * densite);
    apercu.height = Math.round(360 * densite);
    apercu.className = "croquis-photo";
    // v0.2.118 : la photo ne couvre plus l'écran du Cabinet. La classe
    // .croquis-photo (position absolute, inset 0, width 100 %,
    // height 100 %) est taillée pour la page du Carnet, dont le cadre
    // est positionné ; dans le volet du Cabinet AUCUN ancêtre n'est
    // positionné, la toile prenait le viewport pour bloc contenant :
    // une fois la photo chargée elle devenait un calque plein écran
    // qui recouvrait la croix ✕ et avalait les appuis (incident du
    // 2026-12-28 : seul le plantage de l'app refermait l'herboriste).
    // Les styles en ligne ramènent la toile dans le flux du volet ;
    // la classe reste posée (le harnais v0.2.103 l'épingle), le
    // Carnet ne partage que la classe, jamais ce code.
    apercu.style.position = "static";
    apercu.style.inset = "auto";
    apercu.style.width = "100%";
    apercu.style.height = "auto";
    apercu.style.display = "none";
    // v0.2.120 : la photo ne couvre plus le bouton Reconnaître. La
    // toile 4:3 à width 100 % mangeait la hauteur visible du volet
    // sur téléphone et le bouton « Faire nommer par le Cabinet »
    // tombait sous le pli (incident du 2026-12-28, mission herbier).
    // La hauteur se borne à 40vh : object-fit contain garde le
    // ratio 4:3, la photo se cadre sans distorsion et les boutons
    // restent à l'écran sans dépendre du défilement du volet.
    apercu.style.maxHeight = "40vh";
    apercu.style.objectFit = "contain";
    ecran.appendChild(apercu);

    var message = document.createElement("p");
    message.className = "mini-jeu-note";
    message.textContent = "";
    ecran.appendChild(message);

    var zoneSurParole = document.createElement("div");
    zoneSurParole.className = "mini-jeu-actions";

    function presserSurParole(nom) {
      var n = String(nom || "").replace(/\s+/g, " ").trim().slice(0, 60);
      if (!n) return;
      var planche = ajouterPlanche({ cle: "parole: " + n, nom: n, sci: "", parole: true });
      if (!planche) {
        message.textContent = "« " + n + " » presse déjà dans ton herbier : nomme-en une autre.";
        return;
      }
      // Sur parole, rien n'est vérifié : la planche se presse, mais la
      // Guilde ne référence ni ne prime la station (v0.2.49).
      message.textContent = "Planche pressée sur parole : « " + n + " ». Sans lettre de créance, la Guilde ne référence pas la station : pas de pastille ✿, pas de florins.";
      if (fin) fin(true, undefined);
    }

    var actions = document.createElement("div");
    actions.className = "mini-jeu-actions";
    var input = document.createElement("input");
    input.type = "file";
    input.accept = "image/*";
    input.capture = "environment";
    input.className = "cache-visuellement";
    input.addEventListener("change", function () {
      var f = input.files && input.files[0];
      if (!f) return;
      fichierPhoto = f;
      var img = new Image();
      var url = URL.createObjectURL(f);
      img.onload = function () {
        try { URL.revokeObjectURL(url); } catch (e) {}
        var actx = apercu.getContext("2d");
        var fRatio = Math.min(apercu.width / img.width, apercu.height / img.height);
        var w = img.width * fRatio, h = img.height * fRatio;
        actx.clearRect(0, 0, apercu.width, apercu.height);
        actx.drawImage(img, (apercu.width - w) / 2, (apercu.height - h) / 2, w, h);
        apercu.style.display = "";
        message.textContent = "La plante est dans le cadre. Le Cabinet peut la nommer.";
        boutonNommer.style.display = "";
      };
      img.onerror = function () {
        try { URL.revokeObjectURL(url); } catch (e) {}
        message.textContent = "Cette photo ne s'ouvre pas : reprends-en une autre.";
      };
      img.src = url;
    });
    ecran.appendChild(input);

    var boutonPhoto = document.createElement("button");
    boutonPhoto.type = "button";
    boutonPhoto.className = "btn-principal";
    boutonPhoto.textContent = "📸 Photographier la plante";
    boutonPhoto.addEventListener("click", function () { input.click(); });
    actions.appendChild(boutonPhoto);

    var boutonNommer = document.createElement("button");
    boutonNommer.type = "button";
    boutonNommer.className = "btn-secondaire";
    boutonNommer.textContent = "🔍 Faire nommer par le Cabinet (Pl@ntNet)";
    boutonNommer.style.display = "none";
    boutonNommer.addEventListener("click", function () {
      if (!fichierPhoto || enCours) return;
      enCours = true;
      message.textContent = "Le Cabinet examine la plante...";
      reduirePhoto(fichierPhoto)
        .then(function (blob) { return nommerParPlantnet(blob, organeChoisi); })
        .then(function (espece) {
          enCours = false;
          if (!espece) {
            message.textContent = "Le Cabinet hésite : approche la fleur, la feuille ou l'écorce, photographie mieux, et retente.";
            return;
          }
          var cle = cleEspece(espece.sci);
          var nomAffiche = espece.nom || espece.sci;
          // v0.2.49 : la plante se référence sur la carte de la végétation
          // (station ✿ + prime de la Guilde) avant même de consulter
          // l'herbier : espèce nouvelle ou déjà pressée, la station compte.
          var prime = null;
          var pos = (Core && typeof Core.position === "function") ? Core.position() : null;
          if (pos && typeof pos[0] === "number" && typeof pos[1] === "number") {
            prime = referencer({ cle: cle, sci: espece.sci, nom: espece.nom }, pos[1], pos[0]);
          }
          var textePrime = "";
          if (prime && prime.prime === PRIME_NOUVELLE_ESPECE) {
            textePrime = " Première station de l'espèce sur la carte : la Guilde verse " + PRIME_NOUVELLE_ESPECE + " florins.";
          } else if (prime && prime.prime === PRIME_STATION) {
            textePrime = " Nouvelle station à " + Math.round(prime.distanceMin) + " m de la plus proche : la Guilde verse " + PRIME_STATION + " florin.";
          } else if (prime) {
            textePrime = " Une station de la même espèce se dresse à moins de " + DISTANCE_STATION_M + " m : la Guilde ne prime pas deux fois la même touffe.";
          }
          if (prime && prime.prime > 0 && Core && typeof Core.statut === "function") {
            Core.statut("Prime de référencement : +" + prime.prime + " florin(s).");
          }
          if (plancheDe(cle)) {
            message.textContent = "« " + nomAffiche + " » (" + espece.sci + ") presse déjà dans ton herbier : " +
              (fin ? "cherche une plante que ton herbier ignore." : "la planche reste la même, la station ✿ est sur la carte.") + textePrime;
            return;
          }
          ajouterPlanche({ sci: espece.sci, nom: espece.nom, score: espece.score });
          message.textContent = "Planche pressée : « " + nomAffiche + " » (" + espece.sci + ")." + textePrime;
          if (fin) fin(true, undefined);
        })
        .catch(function (e) {
          enCours = false;
          // v0.2.103 : le Cabinet nomme son verdict au lieu du
          // fourre-tout « (réseau, lettre de créance ou quota du
          // jour) » qui ne disait rien de la vraie cause.
          message.textContent = expliquerPlantnet(e);
          ouvrirSurParole();
        });
    });
    actions.appendChild(boutonNommer);
    // v0.2.120 : la barre d'actions se dresse AVANT la toile.
    // Rapport MOBILE du 2026-12-28, mission herbier : le bouton
    // Reconnaître vivait après la photo dans le flux ; sur téléphone
    // la photo mangeait l'écran du volet et le bouton restait sous
    // le pli, impossible à atteindre. Au-dessus de la toile, plus
    // rien ne peut le masquer, mission comme Cabinet, quel que soit
    // l'écran.
    ecran.insertBefore(actions, apercu);

    function ouvrirSurParole() {
      if (zoneSurParole.parentNode) return;
      var explication = document.createElement("span");
      explication.className = "journal-info";
      explication.textContent = "Sur parole : tape le nom de la plante, la planche se pressera marquée « sur parole ». ";
      zoneSurParole.appendChild(explication);
      var champ = document.createElement("input");
      champ.type = "text";
      champ.placeholder = "nom de la plante";
      champ.className = "champ-sans-creance";
      zoneSurParole.appendChild(champ);
      var b = document.createElement("button");
      b.type = "button";
      b.className = "btn-secondaire";
      b.textContent = "✍️ Presser la planche";
      b.addEventListener("click", function () { presserSurParole(champ.value); });
      zoneSurParole.appendChild(b);
      ecran.appendChild(zoneSurParole);
    }

    if (!etat.clePlantnet) {
      message.textContent = "Le Cabinet n'a pas de lettre de créance Pl@ntNet : sans elle, les planches se pressent sur parole. Tout arpenteur peut en demander une gratuitement sur ";
      message.appendChild(lienPlantnet());
      var suiteMj = document.createElement("span");
      suiteMj.textContent = " (l'Herbier 🌿 la collecte aussi).";
      message.appendChild(suiteMj);
      ouvrirSurParole();
    }
  }

  // ---------- Le volet de l'Herbier ----------

  function lienPlantnet() {
    var a = document.createElement("a");
    a.href = "https://my.plantnet.org/";
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    a.textContent = "my.plantnet.org";
    a.title = "Créer un compte Pl@ntNet et obtenir une clé API (gratuit, 500 identifications par jour)";
    return a;
  }

  function paragraphe(texte) {
    var p = document.createElement("p");
    p.className = "journal-info";
    p.textContent = texte;
    return p;
  }

  function remplir() {
    var corps = $("corps-herbier");
    if (!corps) return;
    corps.textContent = "";

    corps.appendChild(paragraphe(
      "Le Cabinet du naturaliste : la Guilde n'employa jamais que des arpenteurs à jambes ; ses cartographes étaient aussi des explorateurs-naturalistes, et l'herbier se presse en marchant. Chaque planche est une espèce que tu as fait nommer sur le terrain."
    ));
    corps.appendChild(paragraphe(
      etat.herbier.length + " planche(s) pressée(s) sur " + etat.herbier.length + " espèce(s) rencontrée(s), " + etat.referencements.length + " station(s) sur la carte de la végétation. Une même espèce ne se presse jamais deux fois : cherche ce que ton herbier ignore encore."
    ));

    var creance = document.createElement("div");
    creance.className = "quete";
    if (etat.clePlantnet) {
      var ok = paragraphe("Lettre de créance Pl@ntNet : enregistrée ✔ (elle ne quitte jamais ton navigateur).");
      creance.appendChild(ok);
      // v0.2.107 : la lettre se change toujours : un 401 Pl@ntNet
      // enjoint de la ressaisir « proprement », l'option doit
      // exister même quand une clé est déjà enregistrée.
      var ligneChgt = document.createElement("div");
      ligneChgt.className = "mini-jeu-actions";
      var champChgt = document.createElement("input");
      champChgt.type = "text";
      champChgt.placeholder = "ressaisis la clé API Pl@ntNet (elle remplacera l'ancienne)";
      champChgt.className = "champ-sans-creance";
      ligneChgt.appendChild(champChgt);
      var bChgt = document.createElement("button");
      bChgt.type = "button";
      bChgt.className = "btn-secondaire";
      bChgt.textContent = "Changer la lettre";
      bChgt.addEventListener("click", function () {
        var v = String(champChgt.value || "").trim();
        if (!v) return;
        etat.clePlantnet = v;
        if (Core && typeof Core.sauver === "function") Core.sauver();
        remplir();
      });
      ligneChgt.appendChild(bChgt);
      creance.appendChild(ligneChgt);
    } else {
      var pLien = paragraphe("Lettre de créance Pl@ntNet : sans elle, les planches se pressent sur parole. Tout arpenteur peut en obtenir une gratuitement sur ");
      pLien.appendChild(lienPlantnet());
      var suiteLien = document.createElement("span");
      suiteLien.textContent = " (compte développeur gratuit, 500 identifications par jour) : colle-la ici, elle restera dans ton navigateur et ta sauvegarde.";
      pLien.appendChild(suiteLien);
      creance.appendChild(pLien);
      var ligne = document.createElement("div");
      ligne.className = "mini-jeu-actions";
      var champ = document.createElement("input");
      champ.type = "text";
      champ.placeholder = "clé API Pl@ntNet";
      champ.className = "champ-sans-creance";
      ligne.appendChild(champ);
      var b = document.createElement("button");
      b.type = "button";
      b.className = "btn-secondaire";
      b.textContent = "Enregistrer la lettre";
      b.addEventListener("click", function () {
        var v = String(champ.value || "").trim();
        if (!v) return;
        etat.clePlantnet = v;
        if (Core && typeof Core.sauver === "function") Core.sauver();
        remplir();
      });
      ligne.appendChild(b);
      creance.appendChild(ligne);
    }
    corps.appendChild(creance);

    // v0.2.49 : la photographie libre. Sans commission, l'arpenteur
    // cartographie la végétation à sa guise : le mini-jeu se joue dans le
    // volet même, ne referme jamais, et chaque plante nommée dresse sa
    // station sur la carte (primes de référencement de la Guilde).
    var libre = document.createElement("div");
    libre.className = "quete";
    libre.appendChild(paragraphe(
      "Cartographier la végétation : chaque plante nommée par le Cabinet se plante là où elle pousse. La Guilde verse " + PRIME_NOUVELLE_ESPECE + " florins par nouvelle espèce référencée, " + PRIME_STATION + " florin par nouvelle station à " + DISTANCE_STATION_M + " m ou plus de toute station connue de la même espèce (sur parole : planche pressée, mais ni station ni florins)."
    ));
    var ligneLibre = document.createElement("div");
    ligneLibre.className = "mini-jeu-actions";
    var btnLibre = document.createElement("button");
    btnLibre.type = "button";
    btnLibre.className = "btn-principal";
    btnLibre.textContent = "📸 Cartographier une plante";
    var zoneLibre = null;
    btnLibre.addEventListener("click", function () {
      if (!zoneLibre) {
        zoneLibre = document.createElement("div");
        libre.appendChild(zoneLibre);
      }
      herbiere(zoneLibre, null);
    });
    ligneLibre.appendChild(btnLibre);
    libre.appendChild(ligneLibre);
    corps.appendChild(libre);

    var liste = document.createElement("div");
    liste.className = "sac-liste";
    if (!etat.herbier.length) {
      liste.appendChild(paragraphe("Aucune planche encore. La commission « Herbier de la Guilde » (lettre N du journal) t'attend : cueille une plante, le Cabinet la nomme."));
    }
    for (var i = 0; i < etat.herbier.length; i++) {
      (function (pl) {
        var ligneP = document.createElement("p");
        ligneP.className = "sac-valeur";
        ligneP.textContent = "🌿 " + pl.nom +
          (pl.sci ? " (" + pl.sci + ")" : "") +
          (pl.score !== null ? " · certitude " + Math.round(pl.score * 100) + " %" : "") +
          (pl.parole ? " · sur parole" : "") +
          " · pressée le " + new Date(pl.quand).toLocaleDateString("fr-FR");
        liste.appendChild(ligneP);
      })(etat.herbier[i]);
    }
    corps.appendChild(liste);
  }

  function ouvrir() {
    if (!debloque()) {
      if (Core && typeof Core.statut === "function") {
        Core.statut("Le Cabinet du naturaliste attend le deuxième livre de la Guilde.");
      }
      return;
    }
    var volets = document.querySelectorAll(".volet");
    for (var i = 0; i < volets.length; i++) volets[i].classList.add("cache");
    if ($("volet-herbier")) $("volet-herbier").classList.remove("cache");
    remplir();
  }

  // ---------- v0.2.117 : le double du Cabinet (le tiroir) ----------
  // Incident du 2026-12-28 : un paquet d'import ou de reprise du
  // Nuage sans champ naturaliste vidait l'herbier de l'appareil (le
  // champ écrasé repartait de zéro au rechargement, la reprise était
  // acceptée sans méfiance). Le Cabinet grave un double de ses
  // planches et stations dans un tiroir à lui : si la sauvegarde
  // revient vide, le double reprend place et Core.sauver repose le
  // champ aussitôt. Le tiroir ne doit JAMAIS bloquer le Cabinet :
  // chaque geste reste en try, la planche vit quand même.
  var CLE_DOUBLE = "guilde-cartographes-herbier-double-v1";

  function ecrireDouble() {
    try {
      localStorage.setItem(CLE_DOUBLE, JSON.stringify(etatPourSauvegarde()));
    } catch (err) { /* le tiroir reste muet, la planche vit quand même */ }
  }

  function lireDouble() {
    try {
      var lu = localStorage.getItem(CLE_DOUBLE);
      if (!lu) return null;
      var d = JSON.parse(lu);
      if (!d || typeof d !== "object") return null;
      return d;
    } catch (err) { return null; }
  }

  function reprendreDouble() {
    if (etat.herbier.length || etat.referencements.length || etat.clePlantnet) return;
    var d = lireDouble();
    if (!d) return;
    if (Array.isArray(d.herbier)) etat.herbier = d.herbier;
    if (Array.isArray(d.referencements)) etat.referencements = d.referencements;
    if (typeof d.clePlantnet === "string" && d.clePlantnet) etat.clePlantnet = d.clePlantnet;
    if (!etat.herbier.length && !etat.referencements.length) return;
    if (Core && typeof Core.sauver === "function") Core.sauver();
    if (Core && typeof Core.statut === "function") {
      Core.statut("Le Cabinet retrouve son double : " + etat.herbier.length +
        " planche(s) et " + etat.referencements.length + " station(s) reprennent place.");
    }
  }

  // v0.2.117 : absorber réunit un paquet entrant (l'import ou la
  // reprise du Nuage, déjà fusionné par script.js) au module vivant :
  // les planches se dédupliquent par espèce (l'entrante remplace la
  // vivante), les stations à moins de 10 m d'une même espèce ne se
  // replantent pas, la lettre de créance entrante gagne, et le tiroir
  // suit la fusion.
  function absorber(paquet) {
    if (!paquet || typeof paquet !== "object") return;
    var i, j, p, cle, doublon;
    if (Array.isArray(paquet.herbier)) {
      for (i = 0; i < paquet.herbier.length; i++) {
        p = paquet.herbier[i];
        if (!p || typeof p !== "object") continue;
        cle = p.cle ? cleEspece(p.cle) : cleEspece(p.sci);
        if (!cle) continue;
        doublon = -1;
        for (j = 0; j < etat.herbier.length; j++) {
          if (cleEspece(etat.herbier[j].cle) === cle) { doublon = j; break; }
        }
        if (doublon !== -1) etat.herbier[doublon] = p;
        else etat.herbier.push(p);
      }
    }
    if (typeof paquet.clePlantnet === "string" && paquet.clePlantnet) {
      etat.clePlantnet = paquet.clePlantnet;
    }
    if (Array.isArray(paquet.referencements)) {
      for (i = 0; i < paquet.referencements.length; i++) {
        var st = paquet.referencements[i];
        if (!st || typeof st !== "object") continue;
        cle = st.cle ? cleEspece(st.cle) : cleEspece(st.sci);
        if (!cle || typeof st.lat !== "number" || typeof st.lon !== "number") continue;
        var proche = plusProcheStation(cle, st.lat, st.lon);
        if (proche.station && proche.distance < DISTANCE_STATION_M) continue;
        etat.referencements.push(st);
      }
    }
    ecrireDouble();
    if (Core && typeof Core.sauver === "function") Core.sauver();
  }

  // ---------- Init et sauvegarde ----------

  function init(core) {
    Core = core;
    var lu = Core.data.naturaliste;
    if (lu && typeof lu === "object") {
      if (Array.isArray(lu.herbier)) etat.herbier = lu.herbier;
      if (typeof lu.clePlantnet === "string") etat.clePlantnet = lu.clePlantnet;
      if (Array.isArray(lu.referencements)) etat.referencements = lu.referencements;
    }
    reprendreDouble(); // v0.2.117 : une sauvegarde revenue vide retrouve son double
  }

  function etatPourSauvegarde() {
    return { herbier: etat.herbier, clePlantnet: etat.clePlantnet, referencements: etat.referencements };
  }

  function demarrer() {
    var bouton = $("btn-herbier");
    if (bouton) bouton.addEventListener("click", ouvrir);
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", demarrer);
  } else {
    demarrer();
  }

  window.NATURALISTE = {
    init: init,
    ouvrir: ouvrir,
    disponible: function () { return debloque(); },
    etatPourSauvegarde: etatPourSauvegarde,
    absorber: absorber,
    herbiere: herbiere,
    referencements: function () { return etat.referencements; },
    MAX_AFFICHAGE_STATIONS: MAX_AFFICHAGE_STATIONS,
    _test: {
      forcerLivre: function (n) { LIVRE_ACTUEL = n; },
      debloque: debloque,
      PLANETNET_URL: PLANETNET_URL,
      SUPABASE_URL: SUPABASE_URL,
      SEUIL_SCORE: SEUIL_SCORE,
      ORGANES: ORGANES,
      PRIME_NOUVELLE_ESPECE: PRIME_NOUVELLE_ESPECE,
      PRIME_STATION: PRIME_STATION,
      DISTANCE_STATION_M: DISTANCE_STATION_M,
      MAX_AFFICHAGE_STATIONS: MAX_AFFICHAGE_STATIONS,
      cleEspece: cleEspece,
      plancheDe: plancheDe,
      ajouterPlanche: ajouterPlanche,
      distanceStationsM: distanceStationsM,
      plusProcheStation: plusProcheStation,
      referencer: referencer,
      lireReponsePlantnet: lireReponsePlantnet,
      nommerParPlantnet: nommerParPlantnet,
      expliquerPlantnet: expliquerPlantnet,
      herbiere: herbiere,
      etat: function () { return etat; },
      reinitialiser: function () {
        etat = { herbier: [], clePlantnet: "", referencements: [] };
      },
      lireDouble: lireDouble,
      ecrireDouble: ecrireDouble,
      reprendreDouble: reprendreDouble,
      absorber: absorber,
      CLE_DOUBLE: CLE_DOUBLE,
      fixerCore: function (c) { Core = c; }
    }
  };
})();
