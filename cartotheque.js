/* L'atelier de la Cartothèque, v0.2.127 - La Guilde des Cartographes.
 * Page soeur de la carte : elle compose une feuille sur l'emprise d'un
 * lieu choisi par son nom (patron QuestMap : Nominatim), détourée en
 * ile (contour du lieu), en tampon de chasse a bord organique ou en
 * rectangle net (les deux derniers se vendent chez Capucine). Le
 * hors-emprise reste masqué, et JAMAIS une cellule non cartographiée
 * ne se révèle : le brouillard du grand livre (feuilles, guilde,
 * alliance) voile l'inexploré, hachuré si le papier d'inexploré est
 * possédé. Les options se voient en direct : titre obligatoire,
 * flèche du nord, barre d'échelle, légende, easter egg du serpent de
 * mer. La feuille gravée revient a la Guilde (gc-feuille-composee)
 * pour la proposition a l'alliance et la mise en vente au Marché.
 */
"use strict";

(function () {
  var CLE_SAUVEGARDE = "guilde-cartographes-v1";
  var CLE_CONTEXTE = "gc-composition-contexte";
  var CLE_FEUILLE = "gc-feuille-composee";
  var GRAVIER_FIN = 0.001;
  var GRAVIER_GROS = 0.004;
  var SEGMENTS_TAMPON = 64;
  var MOIS_FR = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
  var ENC = { papier: "#F3EAD8", papierVierge: "#EFE6D0", encre: "#2E2618" };
  var MONDE = [[-180, -85], [-180, 85], [180, 85], [180, -85], [-180, -85]];

  var ctx = null;
  var feuilles = null, guilde = null, alliance = null;
  var carte = null;
  var empriseIle = null;   // anneau extérieur du contour du lieu [lng, lat]
  var centreLieu = null;   // { lat, lng }
  var nomLieu = "", typeLieu = "";
  var anneaux = null;       // l'emprise en cours (anneaux GeoJSON)
  var detoure = "ile";
  var exportEnCours = false;

  function $(id) { return document.getElementById(id); }

  function statut(t) {
    var el = $("gc-statut");
    if (el) el.textContent = t;
  }

  function dateTexte() {
    var d = new Date();
    return d.getDate() + " " + MOIS_FR[d.getMonth()] + " " + d.getFullYear();
  }

  // ---------- Le grand livre lu sur place (jamais de révélation) ----------

  function cleFeuille(lat, lon) {
    return Math.round(lat / GRAVIER_FIN) + "|" + Math.round(lon / GRAVIER_FIN);
  }

  function celluleGrosseRevelee(latCentre, lonCentre) {
    for (var dLat = -1.5; dLat <= 1.5; dLat += 1) {
      for (var dLon = -1.5; dLon <= 1.5; dLon += 1) {
        var k = cleFeuille(latCentre + dLat * GRAVIER_FIN, lonCentre + dLon * GRAVIER_FIN);
        if (feuilles.has(k) || guilde.has(k) || alliance.has(k)) return true;
      }
    }
    return false;
  }

  // La grille du gros gravier, et elle seule : l'emprise d'une
  // feuille composée est petite, le plein-cadre du patron vivant ne
  // se justifie pas ici, et le hors-emprise est masqué de toute façon.
  function cellulesVoile(w, e, s, n) {
    var polygones = [];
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
    return polygones;
  }

  function lireGrandLivre() {
    feuilles = new Set(); guilde = new Set(); alliance = new Set();
    var lu = null;
    try { lu = JSON.parse(localStorage.getItem(CLE_SAUVEGARDE) || "null"); } catch (err) { lu = null; }
    if (!lu) return;
    if (Array.isArray(lu.feuilles)) lu.feuilles.forEach(function (k) { feuilles.add(k); });
    if (Array.isArray(lu.guilde)) lu.guilde.forEach(function (k) { guilde.add(k); });
    if (Array.isArray(lu.feuillesAlliance)) lu.feuillesAlliance.forEach(function (k) { alliance.add(k); });
  }

  // ---------- Géométrie de l'emprise ----------

  function boundsAnneaux(liste) {
    var w = 180, e = -180, s = 90, n = -90;
    for (var i = 0; i < liste.length; i++) {
      var p = liste[i];
      if (p[0] < w) w = p[0];
      if (p[0] > e) e = p[0];
      if (p[1] < s) s = p[1];
      if (p[1] > n) n = p[1];
    }
    return { w: w, e: e, s: s, n: n };
  }

  function centroideAnneaux(liste) {
    var sx = 0, sy = 0;
    for (var i = 0; i < liste.length; i++) { sx += liste[i][0]; sy += liste[i][1]; }
    return { lat: sy / liste.length, lng: sx / liste.length };
  }

  function anneauxTampon(c, r) {
    var graine = 0;
    for (var i = 0; i < nomLieu.length; i++) graine = (graine * 31 + nomLieu.charCodeAt(i)) % 997;
    var phi = graine / 997 * Math.PI * 2;
    var phi2 = (graine % 17) / 17 * Math.PI * 2;
    var cosLat = Math.max(0.2, Math.cos(c.lat * Math.PI / 180));
    var points = [];
    for (var s = 0; s <= SEGMENTS_TAMPON; s++) {
      var angle = s / SEGMENTS_TAMPON * Math.PI * 2;
      var rr = r * (1 + 0.06 * Math.sin(3 * angle + phi) + 0.04 * Math.sin(7 * angle + phi2));
      points.push([c.lng + rr * Math.cos(angle) / cosLat, c.lat + rr * Math.sin(angle)]);
    }
    return points;
  }

  function anneauxRectangle(c, r) {
    var cosLat = Math.max(0.2, Math.cos(c.lat * Math.PI / 180));
    var demiLat = r, demiLon = r / cosLat;
    return [
      [c.lng - demiLon, c.lat + demiLat], [c.lng + demiLon, c.lat + demiLat],
      [c.lng + demiLon, c.lat - demiLat], [c.lng - demiLon, c.lat - demiLat],
      [c.lng - demiLon, c.lat + demiLat]
    ];
  }

  // Le masque : le monde entier, l'emprise en trou. Posé au sommet
  // des calques (pas de before) : il couvre le brouillard ET le fond,
  // le hors-emprise reste du papier uni, jamais une terre inconnue
  // ne transparaît.
  function donneesMasque() {
    if (!anneaux) return { type: "Feature", properties: {}, geometry: { type: "MultiPolygon", coordinates: [[MONDE]] } };
    return {
      type: "Feature",
      properties: {},
      geometry: { type: "MultiPolygon", coordinates: [[MONDE, anneaux]] }
    };
  }

  function donneesVoile() {
    var b = anneaux ? boundsAnneaux([anneaux]) : boundsAnneaux([[carte.getCenter().lng, carte.getCenter().lat], [carte.getCenter().lng, carte.getCenter().lat]]);
    var dx = Math.max(0.01, (b.e - b.w) * 0.3), dy = Math.max(0.01, (b.n - b.s) * 0.3);
    return {
      type: "Feature",
      properties: {},
      geometry: { type: "MultiPolygon", coordinates: cellulesVoile(b.w - dx, b.e + dx, b.s - dy, b.n + dy) }
    };
  }

  function poserMasque(cible) {
    if (cible.getSource("detoure-s")) return;
    cible.addSource("detoure-s", { type: "geojson", data: donneesMasque() });
    var papier = (ctx && ctx.palette && ctx.palette.papierVierge) || ENC.papierVierge;
    cible.addLayer({
      id: "detoure",
      type: "fill",
      source: "detoure-s",
      paint: { "fill-color": papier, "fill-opacity": 1 }
    });
  }

  function majPapier(cible) {
    if (!cible.getLayer || !cible.getLayer("brouillard")) return;
    var motifActuel = null;
    try { motifActuel = cible.getPaintProperty("brouillard", "fill-pattern") || null; } catch (err) { motifActuel = null; }
    if (ctx && ctx.papier && !motifActuel) {
      if (!cible.hasImage("inexplorer-hachures")) {
        cible.addImage("inexplorer-hachures", hachuresPapier(), { pixelRatio: 2 });
      }
      cible.setPaintProperty("brouillard", "fill-pattern", "inexplorer-hachures");
    }
    if (cible.getLayer("brouillard-traits")) {
      cible.setPaintProperty("brouillard-traits", "line-color", (ctx && ctx.papier) ? "#B8A98A" : "#C9C2B2");
    }
  }

  function hachuresPapier() {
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

  function brancherImages(cible) {
    cible.on("styleimagemissing", function (e) {
      var nom = e && e.id;
      var d = ctx && ctx.images && ctx.images[nom];
      if (!d) return;
      var im = new Image();
      im.onload = function () {
        try { cible.addImage(nom, im, { pixelRatio: 2 }); } catch (err) {}
      };
      im.src = d;
    });
  }

  // ---------- Nominatim, patron QuestMap ----------

  function nomCourt(r) {
    var dn = String(r.display_name || "");
    var seg = dn.split(",");
    return seg.length > 0 ? seg[0].replace(/^\s+|\s+$/g, "") : String(r.osm_id || "lieu");
  }

  function prioriserPolygones(res) {
    var poly = [], points = [];
    for (var i = 0; i < res.length; i++) {
      if (res[i].osm_type === "relation" || res[i].osm_type === "way") poly.push(res[i]);
      else points.push(res[i]);
    }
    return poly.concat(points);
  }

  function chercher() {
    var q = ($("gc-recherche").value || "").replace(/^\s+|\s+$/g, "");
    if (!q) { statut("Écris d'abord un nom de lieu : commune, île, quartier..."); return; }
    statut("L'atelier feuillette le grand livre des lieux...");
    var b = carte.getBounds();
    var viewbox = [b.getWest().toFixed(4), b.getNorth().toFixed(4), b.getEast().toFixed(4), b.getSouth().toFixed(4)].join(",");
    var url = "https://nominatim.openstreetmap.org/search?q=" + encodeURIComponent(q) +
      "&format=json&limit=20&accept-language=fr&viewbox=" + viewbox;
    fetch(url).then(function (rep) {
      if (!rep.ok) throw new Error("reponse " + rep.status);
      return rep.json();
    }).then(function (res) {
      if (!res || res.length === 0) { statut("Le grand livre ne connaît pas ce nom : essaye en plus grand ou plus proche."); return; }
      peindreResultats(prioriserPolygones(res));
      statut(res.length + " lieu(x) trouvé(s) : choisis l'emprise.");
    })["catch"](function () {
      statut("La recherche de lieu demande le réseau : Nominatim reste injoignable.");
    });
  }

  function peindreResultats(res) {
    var cadre = $("gc-resultats");
    cadre.textContent = "";
    res.slice(0, 12).forEach(function (r) {
      var p = document.createElement("p");
      p.textContent = nomCourt(r) + " (" + (r.type || "lieu") + ")";
      p.addEventListener("click", function () { choisirLieu(r); });
      cadre.appendChild(p);
    });
    cadre.style.display = "block";
  }

  function choisirLieu(r) {
    $("gc-resultats").style.display = "none";
    statut("L'atelier cherche le contour de " + nomCourt(r) + "...");
    var prefixe = r.osm_type === "relation" ? "R" : r.osm_type === "way" ? "W" : "N";
    var url = "https://nominatim.openstreetmap.org/lookup?osm_ids=" + prefixe + r.osm_id +
      "&format=json&polygon_geojson=1&accept-language=fr";
    fetch(url).then(function (rep) {
      if (!rep.ok) throw new Error("reponse " + rep.status);
      return rep.json();
    }).then(function (res) {
      var geo = res && res[0] && res[0].geojson ? res[0].geojson : null;
      nomLieu = nomCourt(r);
      typeLieu = String(r.type || "lieu");
      empriseIle = contourDuLieu(geo);
      centreLieu = centroideAnneaux(empriseIle);
      basculerEmprise(detoure, true);
      statut("Emprise posée sur " + nomLieu + " : règle la mise en page, puis grave.");
    })["catch"](function () {
      statut("Le contour du lieu demande le réseau : retente quand la connexion revient.");
    });
  }

  function contourDuLieu(geo) {
    if (geo && geo.type === "Polygon" && geo.coordinates && geo.coordinates.length > 0) {
      return geo.coordinates[0];
    }
    if (geo && geo.type === "MultiPolygon" && geo.coordinates && geo.coordinates.length > 0) {
      var meilleur = null, aire = -1;
      for (var i = 0; i < geo.coordinates.length; i++) {
        var anneau = geo.coordinates[i][0];
        var b = boundsAnneaux(anneau);
        var a = (b.e - b.w) * (b.n - b.s);
        if (a > aire) { aire = a; meilleur = anneau; }
      }
      if (meilleur) return meilleur;
    }
    // Sans contour (un sommet, un hameau) : l'île devient un îlot
    // d'environ 800 m autour du point, l'emprise existe toujours.
    var lat = (centreLieu && centreLieu.lat) || (ctx && ctx.centre && ctx.centre[0]) || 47;
    var lng = (centreLieu && centreLieu.lng) || (ctx && ctx.centre && ctx.centre[1]) || 2;
    var cosLat = Math.max(0.2, Math.cos(lat * Math.PI / 180));
    var r = 0.004;
    return [
      [lng - r / cosLat, lat + r], [lng + r / cosLat, lat + r],
      [lng + r / cosLat, lat - r], [lng - r / cosLat, lat - r],
      [lng - r / cosLat, lat + r]
    ];
  }

  // ---------- L'emprise et la mise en page en direct ----------

  function basculerEmprise(valeur, recadrer) {
    if (!empriseIle) return;
    if (valeur === "tampon" || valeur === "rectangle") {
      var possede = !!(ctx && ctx.detoures && ctx.detoures[valeur]);
      if (!possede) {
        var radioIle = document.querySelector("input[name='gc-detoure'][value='ile']");
        if (radioIle) radioIle.checked = true;
        detoure = "ile";
        anneaux = empriseIle;
        statut(valeur === "tampon"
          ? "Le tampon de chasse se vend chez Capucine : la feuille reste en île."
          : "La règle de l'arpenteur se vend chez Capucine : la feuille reste en île.");
        appliquerEmprise(false);
        return;
      }
    }
    detoure = valeur;
    appliquerEmprise(recadrer);
  }

  function appliquerEmprise(recadrer) {
    if (!empriseIle) return;
    var v = parseInt($("gc-rayon").value, 10) || 12;
    var r = v * 0.001;
    if (detoure === "ile") anneaux = empriseIle;
    else if (detoure === "tampon") anneaux = anneauxTampon(centreLieu, r);
    else anneaux = anneauxRectangle(centreLieu, r);
    var src = carte.getSource("detoure-s");
    if (src) src.setData(donneesMasque());
    var voile = carte.getSource("brouillard");
    if (voile) voile.setData(donneesVoile());
    if (recadrer) {
      var b = boundsAnneaux(anneaux);
      carte.fitBounds([[b.w, b.s], [b.e, b.n]], { padding: 60, maxZoom: 15, duration: 600 });
    }
    majBoutonGraver();
    majApercu();
  }

  function majBoutonGraver() {
    var bouton = $("gc-graver");
    if (!bouton) return;
    bouton.disabled = !(anneaux && ($("gc-titre").value || "").replace(/^\s+|\s+$/g, ""));
  }

  function p2(x) { return (x < 10 ? "0" : "") + x; }

  function majApercu() {
    var titre = $("gc-titre").value || "";
    var elTitre = $("apercu-titre");
    elTitre.textContent = titre;
    elTitre.classList.toggle("gc-off", !titre);
    $("apercu-nord").classList.toggle("gc-off", !$("gc-nord").checked);
    var leg = $("apercu-legende");
    if ($("gc-legende").checked && nomLieu) {
      var b = boundsAnneaux(anneaux || []);
      var dx = Math.max(0.01, (b.e - b.w) * 0.3), dy = Math.max(0.01, (b.n - b.s) * 0.3);
      var voilées = cellulesVoile(b.w - dx, b.e + dx, b.s - dy, b.n + dy).length;
      leg.innerHTML = "";
      var l1 = document.createElement("strong");
      l1.textContent = nomLieu + (typeLieu ? " (" + typeLieu + ")" : "");
      leg.appendChild(l1);
      var l2 = document.createElement("div");
      l2.textContent = "▨ terres non cartographiées" + (voilées > 0 ? "" : " : aucune ici, tout est parcouru");
      leg.appendChild(l2);
      var l3 = document.createElement("div");
      l3.textContent = "Composée le " + dateTexte();
      leg.appendChild(l3);
      leg.classList.remove("gc-off");
    } else {
      leg.classList.add("gc-off");
    }
    majApercuEchelle();
    $("apercu-serpent").classList.toggle("gc-off", !$("gc-serpent").checked);
  }

  function majApercuEchelle() {
    var el = $("apercu-echelle");
    if (!$("gc-echelle").checked || !carte || !carte.getCenter) { el.classList.add("gc-off"); return; }
    var c = carte.getCenter();
    var mParPx = 40075016.686 * Math.cos(c.lat * Math.PI / 180) / (512 * Math.pow(2, carte.getZoom()));
    var jolie = distanceJolie(mParPx * 160);
    el.innerHTML = "";
    var trait = document.createElement("span");
    trait.className = "gc-trait";
    trait.style.width = Math.round(jolie / mParPx) + "px";
    el.appendChild(trait);
    el.appendChild(document.createTextNode(labelDistance(jolie)));
    el.classList.remove("gc-off");
  }

  function distanceJolie(brut) {
    var puiss = Math.pow(10, Math.floor(Math.log(brut) / Math.LN10));
    var base = brut / puiss;
    var m = base < 1.5 ? 1 : base < 3.5 ? 2 : base < 7.5 ? 5 : 10;
    return m * puiss;
  }

  function labelDistance(m) {
    return m >= 1000 ? "~ " + (m / 1000) + " km" : "~ " + Math.round(m) + " m";
  }

  function dessinerRose(c2, x, y, r) {
    c2.save();
    c2.strokeStyle = (ctx && ctx.palette && ctx.palette.encre) || ENC.encre;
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
    c2.fillStyle = (ctx && ctx.palette && ctx.palette.encre) || ENC.encre;
    c2.font = "bold " + Math.max(8, Math.round(r * 0.45)) + "px Georgia, serif";
    c2.textAlign = "center";
    c2.fillText("N", x, y - r * 1.35);
    c2.restore();
  }

  // ---------- La gravure : l'export de la feuille composée ----------

  function graver() {
    var titre = ($("gc-titre").value || "").replace(/^\s+|\s+$/g, "");
    if (!anneaux) { statut("Choisis d'abord un lieu : l'emprise attend son nom."); return; }
    if (!titre) { statut("La feuille réclame un titre : l'encre attend."); return; }
    if (exportEnCours) { statut("L'atelier grave déjà : laisse l'encre sécher."); return; }
    exportEnCours = true;
    statut("La gravure taille la feuille... (les tuiles se posent, l'encre sèche)");
    var conteneur = document.createElement("div");
    conteneur.id = "gc-cadre-export";
    conteneur.style.position = "fixed";
    conteneur.style.left = "-99999px";
    conteneur.style.top = "0";
    conteneur.style.width = "1400px";
    conteneur.style.height = "1000px";
    document.body.appendChild(conteneur);
    var b = boundsAnneaux(anneaux);
    var carteExport = new maplibregl.Map({
      container: conteneur,
      style: ctx.style,
      interactive: false,
      attributionControl: false,
      preserveDrawingBuffer: true,
      fadeDuration: 0
    });
    brancherImages(carteExport);
    var fini = false;
    var gardeFou = null;
    function cloturer(message) {
      if (fini) return;
      fini = true;
      if (gardeFou) { clearTimeout(gardeFou); gardeFou = null; }
      try { if (carteExport) carteExport.remove(); } catch (err) {}
      if (conteneur.parentNode) conteneur.parentNode.removeChild(conteneur);
      exportEnCours = false;
      if (message) statut(message);
    }
    gardeFou = setTimeout(function () {
      cloturer("L'atelier n'a pas vu les tuiles arriver : vérifie la connexion et réessaie.");
    }, 20000);
    carteExport.on("load", function () {
      // Le cadrage de l'export se joue une fois le style monté, sans
      // animation : l'emprise remplit la feuille, l'idle suit.
      carteExport.fitBounds([[b.w, b.s], [b.e, b.n]], { padding: 80, maxZoom: 15, duration: 0 });
      poserMasque(carteExport);
      majPapier(carteExport);
      var src = carteExport.getSource("detoure-s");
      if (src) src.setData(donneesMasque());
      var dx = (b.e - b.w) * 0.3, dy = (b.n - b.s) * 0.3;
      var voile = carteExport.getSource("brouillard");
      if (voile) {
        voile.setData({
          type: "Feature",
          properties: {},
          geometry: { type: "MultiPolygon", coordinates: cellulesVoile(b.w - dx, b.e + dx, b.s - dy, b.n + dy) }
        });
      }
      carteExport.once("idle", function () {
        if (fini || !carteExport) return;
        var donnees;
        try {
          donnees = carteExport.getCanvas().toDataURL("image/png");
        } catch (err) {
          cloturer("L'atelier n'a pas pu lire son rendu : réessaie.");
          return;
        }
        var be = carteExport.getBounds();
        var mParPx = distanceMetres(be.getSouth(), be.getWest(), be.getSouth(), be.getEast()) / 1400;
        cloturer(null);
        dessinerFeuille(donnees, titre, mParPx, cellulesVoile(b.w - dx, b.e + dx, b.s - dy, b.n + dy).length > 0);
      });
    });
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

  function dessinerFeuille(donneesPng, titre, mParPx, voileVisible) {
    var img = new Image();
    img.onload = function () {
      var pal = (ctx && ctx.palette) || ENC;
      var lg = img.width, ht = img.height;
      var bande = Math.max(70, Math.round(ht * 0.1));
      var bandeau = Math.max(48, Math.round(lg * 0.04));
      var cv = document.createElement("canvas");
      cv.width = lg;
      cv.height = ht + bande + bandeau;
      var c2 = cv.getContext("2d");
      c2.drawImage(img, 0, bandeau);
      // Le bandeau du titre : obligatoire, il signe la feuille en haut.
      c2.fillStyle = pal.papier || ENC.papier;
      c2.fillRect(0, 0, lg, bandeau);
      c2.fillStyle = pal.encre || ENC.encre;
      c2.font = "bold " + Math.max(20, Math.round(bandeau * 0.55)) + "px Georgia, serif";
      c2.textAlign = "center";
      c2.textBaseline = "middle";
      c2.fillText(titre, lg / 2, bandeau / 2);
      c2.strokeStyle = pal.encre || ENC.encre;
      c2.lineWidth = 2;
      c2.strokeRect(1, 1, lg - 2, cv.height - 2);
      c2.beginPath();
      c2.moveTo(0, bandeau);
      c2.lineTo(lg, bandeau);
      c2.stroke();
      // Les options de mise en page, sur la zone de la carte.
      if ($("gc-nord").checked) {
        dessinerRose(c2, lg - 54, bandeau + 46, 26);
      }
      if ($("gc-echelle").checked) {
        var jolie = distanceJolie(mParPx * 180);
        var lgTrait = jolie / mParPx;
        var ex = 24, ey = ht + bandeau - 26;
        c2.strokeStyle = pal.encre || ENC.encre;
        c2.lineWidth = 3;
        c2.beginPath();
        c2.moveTo(ex, ey);
        c2.lineTo(ex + lgTrait, ey);
        c2.moveTo(ex, ey - 6);
        c2.lineTo(ex, ey);
        c2.moveTo(ex + lgTrait, ey - 6);
        c2.lineTo(ex + lgTrait, ey);
        c2.stroke();
        c2.lineWidth = 1;
        c2.font = "12px Georgia, serif";
        c2.textAlign = "left";
        c2.fillText(labelDistance(jolie), ex + lgTrait + 8, ey + 4);
      }
      if ($("gc-legende").checked) {
        var lx = 24, ly = ht + bandeau - 150;
        c2.fillStyle = "rgba(251, 246, 233, 0.92)";
        c2.fillRect(lx, ly, Math.min(300, lg - 60), voileVisible ? 92 : 74);
        c2.strokeStyle = pal.encre || ENC.encre;
        c2.lineWidth = 1;
        c2.strokeRect(lx, ly, Math.min(300, lg - 60), voileVisible ? 92 : 74);
        c2.fillStyle = pal.encre || ENC.encre;
        c2.font = "bold 15px Georgia, serif";
        c2.fillText(nomLieu + (typeLieu ? " (" + typeLieu + ")" : ""), lx + 10, ly + 22);
        c2.font = "13px Georgia, serif";
        var ligne = 2;
        if (voileVisible) {
          c2.fillText("▨ terres non cartographiées", lx + 10, ly + 22 + 20 * ligne);
          ligne++;
        }
        c2.fillText("Composée le " + dateTexte(), lx + 10, ly + 22 + 20 * ligne);
      }
      if ($("gc-serpent").checked) {
        dessinerSerpent(c2, lg - 200, ht + bandeau - 110, pal);
      }
      // Le cartouche : le patron de la Cartothèque, en bas.
      c2.fillStyle = pal.papier || ENC.papier;
      c2.fillRect(0, ht + bandeau, lg, bande);
      c2.strokeStyle = pal.encre || ENC.encre;
      c2.lineWidth = 2;
      c2.strokeRect(1, 1, lg - 2, cv.height - 2);
      c2.beginPath();
      c2.moveTo(0, ht + bandeau);
      c2.lineTo(lg, ht + bandeau);
      c2.stroke();
      c2.fillStyle = pal.encre || ENC.encre;
      c2.textBaseline = "middle";
      c2.textAlign = "left";
      var marge = 14;
      var taille = Math.max(13, Math.round(bande * 0.22));
      c2.font = "bold " + taille + "px Georgia, serif";
      c2.fillText("La Guilde des Cartographes", marge, ht + bandeau + bande * 0.32);
      c2.font = Math.max(11, Math.round(taille * 0.8)) + "px Georgia, serif";
      var d = new Date();
      var heure = (d.getHours() < 10 ? "0" : "") + d.getHours() + " h " + (d.getMinutes() < 10 ? "0" : "") + d.getMinutes();
      c2.fillText("Feuille composée le " + dateTexte() + " à " + heure, marge, ht + bandeau + bande * 0.68);
      var r = bande * 0.28;
      dessinerRose(c2, lg - marge - r - 6, ht + bandeau + bande / 2, r);
      c2.textAlign = "right";
      c2.font = "10px Georgia, serif";
      c2.fillText("Données cartographiques © OpenStreetMap contributors", lg - marge - r * 2 - 20, ht + bandeau + bande / 2);
      c2.textAlign = "left";
      // La feuille voyage vers la Guilde, puis s'expose.
      var d2 = new Date();
      var nom = "feuille-composee-" + d2.getFullYear() + p2(d2.getMonth() + 1) + p2(d2.getDate()) + "-" + p2(d2.getHours()) + p2(d2.getMinutes()) + ".png";
      var finale = cv.toDataURL("image/png");
      var erreurQuota = false;
      try {
        localStorage.setItem(CLE_FEUILLE, JSON.stringify({ png: finale, nom: nom }));
      } catch (err) {
        erreurQuota = true;
      }
      peindreActions(finale, nom);
      statut(erreurQuota
        ? "La feuille est gravée mais trop grande pour voyager vers la Guilde : télécharge-la."
        : "La feuille est gravée : l'atelier la garde. Télécharge-la, ou propose-la à la Guilde.");
    };
    img.onerror = function () {
      statut("L'atelier n'a pas pu lire son rendu : réessaie.");
    };
    img.src = donneesPng;
  }

  function dessinerSerpent(c2, x, y, pal) {
    c2.save();
    c2.strokeStyle = pal.encre || ENC.encre;
    c2.fillStyle = pal.encre || ENC.encre;
    c2.lineWidth = 2;
    // Trois bosses, la tête et l'oeil : un monstre marin d'encre.
    for (var i = 0; i < 3; i++) {
      c2.beginPath();
      c2.arc(x + i * 34, y + 10, 13, Math.PI, 0);
      c2.stroke();
    }
    c2.beginPath();
    c2.moveTo(x + 3 * 34, y + 10);
    c2.lineTo(x + 3 * 34 + 14, y + 10 - 12);
    c2.stroke();
    c2.beginPath();
    c2.arc(x + 3 * 34 + 16, y + 10 - 14, 5, 0, Math.PI * 2);
    c2.stroke();
    c2.beginPath();
    c2.arc(x + 3 * 34 + 18, y + 10 - 16, 1.2, 0, Math.PI * 2);
    c2.fill();
    c2.font = "italic 13px Georgia, serif";
    c2.textAlign = "right";
    c2.fillText("Le Grand Serpent veille par ici, dit-on.", x + 3 * 34 + 26, y + 34);
    c2.restore();
  }

  function peindreActions(png, nom) {
    var cadre = $("gc-actions");
    cadre.textContent = "";
    var tel = document.createElement("a");
    tel.href = png;
    tel.download = nom;
    tel.textContent = "Télécharger la feuille";
    cadre.appendChild(tel);
    var proposer = document.createElement("button");
    proposer.type = "button";
    proposer.textContent = "Proposer à la Guilde (alliance et Marché)";
    proposer.addEventListener("click", function () {
      location.href = "index.html";
    });
    cadre.appendChild(proposer);
  }

  // ---------- Le boot de l'atelier ----------

  function demarrer() {
    try {
      ctx = JSON.parse(localStorage.getItem(CLE_CONTEXTE) || "null");
    } catch (err) { ctx = null; }
    if (!ctx || !ctx.style) {
      statut("L'atelier attend le contexte de la Guilde : rouvre la Cartothèque 🖼 depuis la carte.");
      return;
    }
    lireGrandLivre();
    carte = new maplibregl.Map({
      container: "gc-carte",
      style: ctx.style,
      center: ctx.centre || [2.35, 47.4],
      zoom: 12,
      attributionControl: { compact: true }
    });
    brancherImages(carte);
    carte.on("load", function () {
      poserMasque(carte);
      majPapier(carte);
      var src = carte.getSource("detoure-s");
      if (src) src.setData(donneesMasque());
      var voile = carte.getSource("brouillard");
      if (voile) voile.setData(donneesVoile());
      statut("Choisis un lieu pour ouvrir l'emprise : la feuille restera fermée jusque-là.");
    });
    carte.on("move", majApercuEchelle);
    $("gc-retour").addEventListener("click", function () { location.href = "index.html"; });
    $("gc-chercher").addEventListener("click", chercher);
    $("gc-recherche").addEventListener("keydown", function (e) {
      if (e.key === "Enter") chercher();
    });
    var radios = document.querySelectorAll("input[name='gc-detoure']");
    for (var i = 0; i < radios.length; i++) {
      radios[i].addEventListener("change", function () {
        basculerEmprise(this.value, true);
      });
    }
    $("gc-rayon").addEventListener("input", function () { appliquerEmprise(false); });
    $("gc-titre").addEventListener("input", function () {
      majBoutonGraver();
      majApercu();
    });
    var cases = ["gc-nord", "gc-echelle", "gc-legende", "gc-serpent"];
    for (var c = 0; c < cases.length; c++) {
      $(cases[c]).addEventListener("change", majApercu);
    }
    $("gc-graver").addEventListener("click", graver);
    var rose = $("apercu-rose");
    if (rose && rose.getContext) dessinerRose(rose.getContext("2d"), 22, 22, 16);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", demarrer);
  } else {
    demarrer();
  }
})();
