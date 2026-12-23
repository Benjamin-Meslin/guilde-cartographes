/* La Guilde des Cartographes, v0.1.
 * Cur : carte parchemin (OpenFreeMap + MapLibre), brouillard-papier, GPS, HUD de guilde,
 * persistance, API Core partagée avec le moteur de commissions (commissions.js).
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
      itineraire: {
        type: "geojson",
        data: { type: "FeatureCollection", features: [] }
      }
    },
    layers: [
      { id: "fond", type: "background", paint: { "background-color": ENC.papier } },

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

      // ---------- Brouillard : papier vierge ----------
      { id: "brouillard", type: "fill", source: "brouillard",
        paint: { "fill-color": ENC.papierVierge, "fill-opacity": 1 } },
      { id: "brouillard-traits", type: "line", source: "brouillard",
        paint: { "line-color": ENC.viergeTrait, "line-width": 0.6 } },

      // ---------- Itinéraire de la Guilde : tirets de pirate, visibles même sur le papier vierge ----------
      { id: "itineraire", type: "line", source: "itineraire",
        layout: { "line-cap": "round", "line-join": "round" },
        paint: { "line-color": ENC.trace, "line-width": 3, "line-dasharray": [1, 1], "line-opacity": 0.95 } },

      // ---------- Marqueurs de la Guilde (au-dessus du papier vierge) ----------
      { id: "marqueurs-commission", type: "circle", source: "commissions",
        paint: {
          "circle-color": ["match", ["get", "role"], "histoire", ENC.papier, ENC.accent],
          "circle-stroke-color": ENC.encre,
          "circle-stroke-width": 2,
          "circle-radius": ["match", ["get", "role"], "histoire", 11, 7]
        } },
      { id: "marqueurs-commission-texte", type: "symbol", source: "commissions",
        layout: {
          "text-field": ["get", "lettre"],
          "text-font": ["Noto Sans Regular"],
          "text-size": ["match", ["get", "role"], "histoire", 12, 10]
        },
        paint: {
          "text-color": ["match", ["get", "role"], "histoire", ENC.accent, ENC.papier]
        } }
    ]
  };

  // ---------- Constantes d'exploration ----------
  var CLE_SAUVEGARDE = "guilde-cartographes-v1";
  var GRAVIER_FIN = 0.001;
  var GRAVIER_GROS = 0.004;
  var RAYON_REVELATION_M = 120;
  var RAYON_GUILDE_M = 100;
  var TITRES = [
    { titre: "Apprenti", xp: 0 },
    { titre: "Compagnon", xp: 100 },
    { titre: "Arpenteur", xp: 300 },
    { titre: "Cartographe", xp: 700 },
    { titre: "Maître cartographe", xp: 1500 },
    { titre: "Grand Maître", xp: 3000 }
  ];

  // ---------- État ----------
  var data = { feuilles: [], guilde: [], xp: 0, florins: 0, commissions: null };
  var feuilles = new Set();
  var guilde = new Set();
  var carte = null;
  var marqueur = null;
  var dernierePosition = null;
  var dernierRang = 0;
  var moduleCommissionsInit = false;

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
  function revelerEnsemble(lat, lon, rayon, ensemble) {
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
          }
        }
      }
    }
    return nouvelles;
  }

  function reveler(lat, lon) {
    return revelerEnsemble(lat, lon, RAYON_REVELATION_M, feuilles);
  }

  // Papier pré-cartographié par la Guilde (destinations de commissions, rendez-vous) : sans XP.
  function revelerGuilde(lat, lon) {
    return revelerEnsemble(lat, lon, RAYON_GUILDE_M, guilde);
  }

  // ---------- Brouillard (papier vierge) ----------
  function celluleGrosseRevelee(latCentre, lonCentre) {
    for (var dLat = -1.5; dLat <= 1.5; dLat += 1) {
      for (var dLon = -1.5; dLon <= 1.5; dLon += 1) {
        var k = cleFeuille(latCentre + dLat * GRAVIER_FIN, lonCentre + dLon * GRAVIER_FIN);
        if (feuilles.has(k) || guilde.has(k)) return true;
      }
    }
    return false;
  }

  function majBrouillard() {
    if (!carte || !carte.getStyle()) return;
    var b = carte.getBounds();
    var w = b.getWest(), e = b.getEast(), s = b.getSouth(), n = b.getNorth();
    var dx = (e - w) * 0.1, dy = (n - s) * 0.1;
    w -= dx; e += dx; s -= dy; n += dy;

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
    var source = carte.getSource("brouillard");
    if (source) {
      source.setData({
        type: "Feature",
        properties: {},
        geometry: { type: "MultiPolygon", coordinates: polygones }
      });
    }
  }

  // ---------- HUD ----------
  function rangIndex() {
    var idx = 0;
    for (var i = 0; i < TITRES.length; i++) {
      if (data.xp >= TITRES[i].xp) idx = i;
    }
    return idx;
  }

  function rangTitre() {
    return TITRES[rangIndex()].titre;
  }

  function palier() {
    return Math.min(rangIndex(), 3);
  }

  function majHud() {
    var idx = rangIndex();
    var t = TITRES[idx];
    var suivant = TITRES[idx + 1] || null;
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

  function ajouterXp(n) {
    data.xp += n;
    if (rangIndex() > dernierRang) {
      dernierRang = rangIndex();
      statut("La Guilde te nomme " + TITRES[dernierRang].titre + " !");
    }
    majHud();
    sauver();
  }

  function ajouterFlorins(n) {
    data.florins += n;
    majHud();
    sauver();
  }

  // ---------- Persistance ----------
  function sauver() {
    data.feuilles = Array.from(feuilles);
    data.guilde = Array.from(guilde);
    if (window.Commissions && typeof window.Commissions.etatPourSauvegarde === "function") {
      data.commissions = window.Commissions.etatPourSauvegarde();
    }
    try {
      localStorage.setItem(CLE_SAUVEGARDE, JSON.stringify(data));
    } catch (err) {
      statut("Impossible de sauvegarder (stockage plein ?)");
    }
  }

  function charger() {
    try {
      var brut = localStorage.getItem(CLE_SAUVEGARDE);
      if (!brut) return;
      var lu = JSON.parse(brut);
      if (Array.isArray(lu.feuilles)) feuilles = new Set(lu.feuilles);
      if (Array.isArray(lu.guilde)) guilde = new Set(lu.guilde);
      if (typeof lu.xp === "number") data.xp = lu.xp;
      if (typeof lu.florins === "number") data.florins = lu.florins;
      if (lu.commissions) data.commissions = lu.commissions;
    } catch (err) {
      statut("Sauvegarde illisible, départ à zéro");
    }
    dernierRang = rangIndex();
  }

  function exporter() {
    data.feuilles = Array.from(feuilles);
    data.guilde = Array.from(guilde);
    var contenu = {
      jeu: "guilde-cartographes",
      version: 3,
      date: new Date().toISOString(),
      xp: data.xp,
      florins: data.florins,
      feuilles: data.feuilles,
      guilde: data.guilde,
      commissions: data.commissions
    };
    var blob = new Blob([JSON.stringify(contenu)], { type: "application/json" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "guilde-cartographes-sauvegarde.json";
    document.body.appendChild(a);
    a.click();
    setTimeout(function () {
      URL.revokeObjectURL(a.href);
      a.remove();
    }, 2000);
    statut("Sauvegarde téléchargée");
  }

  // ---------- GPS ----------
  function surFix(pos) {
    var lat = pos.coords.latitude;
    var lon = pos.coords.longitude;
    var precision = pos.coords.accuracy || 0;
    dernierePosition = [lon, lat];
    if (marqueur) marqueur.setLngLat(dernierePosition);
    // Sans boussole capteur, la direction de marche oriente la vue subjective
    if (capActif && !capRecu && pos.coords.heading !== null && pos.coords.heading !== undefined && isFinite(pos.coords.heading) &&
        pos.coords.speed !== undefined && pos.coords.speed !== null && pos.coords.speed > 0.8) {
      var cap = ((pos.coords.heading % 360) + 360) % 360;
      flecheRegard(cap);
      orienterCarte(cap);
    }
    var nouvelles = reveler(lat, lon);
    if (nouvelles > 0) {
      sauver();
      majBrouillard();
      majHud();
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

  function flecheRegard(cap) {
    var fleche = document.querySelector(".marqueur-joueur-fleche");
    if (!fleche) return;
    fleche.style.display = "block";
    fleche.style.transform = "rotate(" + cap + "deg)";
  }

  function orienterCarte(cap) {
    if (!carte) return;
    var cible = ((-cap % 360) + 360) % 360;
    if (dernierBearingCarte !== null) {
      var ecart = Math.abs(((cible - dernierBearingCarte) % 360 + 540) % 360 - 180);
      if (ecart < 5) return; // on ne secoue pas la carte pour un frémissement
    }
    dernierBearingCarte = cible;
    carte.easeTo({ bearing: cible, duration: 250 });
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
    flecheRegard(cap);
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
      flecheRegard(0);
      var fleche = document.querySelector(".marqueur-joueur-fleche");
      if (fleche) fleche.style.display = "none";
      dernierBearingCarte = null;
      if (carte) carte.easeTo({ bearing: 0, duration: 300 });
      if (bouton) bouton.setAttribute("aria-pressed", "false");
      statut("Vue subjective coupée : le nord reprend sa place en haut de la carte.");
      return;
    }
    capActif = true;
    if (bouton) bouton.setAttribute("aria-pressed", "true");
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

  // ---------- API Core (consommée par commissions.js) ----------
  var Core = {
    get data() { return data; },
    carte: function () { return carte; },
    position: function () { return dernierePosition; },
    statut: statut,
    sauver: sauver,
    distanceMetres: distanceMetres,
    ajouterXp: ajouterXp,
    ajouterFlorins: ajouterFlorins,
    rangIndex: rangIndex,
    rangTitre: rangTitre,
    palier: palier,
    TITRES: function () { return TITRES; },
    couleurs: function () { return ENC; },
    majHud: majHud,
    majBrouillard: majBrouillard,
    revelerGuilde: revelerGuilde
  };
  window.Core = Core;

  // ---------- Démarrage ----------
  function demarrer() {
    if (typeof maplibregl === "undefined") {
      statut("MapLibre n'a pas pu être chargé (connexion ?)");
      return;
    }
    charger();

    carte = new maplibregl.Map({
      container: "map",
      style: STYLE,
      center: [2.4, 46.5],
      zoom: 5.6,
      attributionControl: {
        compact: true,
        customAttribution: "© OpenStreetMap contributors, tuiles OpenFreeMap"
      }
    });

    var elJoueur = document.createElement("div");
    elJoueur.className = "marqueur-joueur";
    // Flèche de regard : elle pointe dans le sens où tu regardes (vue subjective)
    var elFleche = document.createElement("div");
    elFleche.className = "marqueur-joueur-fleche";
    elJoueur.appendChild(elFleche);
    marqueur = new maplibregl.Marker({ element: elJoueur })
      .setLngLat([2.4, 46.5])
      .addTo(carte);

    // Boussole de guilde : la rose des vents, remise au nord d'un appui
    carte.addControl(new maplibregl.NavigationControl({ showZoom: false, showCompass: true, visualizePitch: false }), "bottom-left");

    carte.on("moveend", function () {
      majBrouillard();
      if (moduleCommissionsInit && window.Commissions) window.Commissions.surMoveend();
    });
    carte.on("load", function () {
      majBrouillard();
      majHud();
      if (window.Commissions) {
        window.Commissions.init(Core);
        moduleCommissionsInit = true;
      }
      statut("Marche pour poser l'encre sur la carte");
    });

    $("btn-loc").addEventListener("click", function () {
      if (dernierePosition) {
        carte.jumpTo({ center: dernierePosition, zoom: Math.max(carte.getZoom(), 15) });
      } else {
        statut("Position encore inconnue, active la localisation");
      }
    });
    $("btn-cap").addEventListener("click", basculerCap);
    $("btn-export").addEventListener("click", exporter);
    $("btn-reset").addEventListener("click", function () {
      if (window.confirm("Effacer toute ta progression d'arpenteur ?")) {
        feuilles = new Set();
        guilde = new Set();
        data.xp = 0;
        data.florins = 0;
        data.commissions = null;
        dernierRang = 0;
        sauver();
        statut("Nouveau départ, Apprenti. Recharge la page pour réinitialiser l'histoire.");
      }
    });

    demarrerGps();
    majHud();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", demarrer);
  } else {
    demarrer();
  }
})();
