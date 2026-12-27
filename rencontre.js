/* Le Mode Rencontre de La Guilde des Cartographes (v0.2.89), brique
 * du mode en ligne : la position partagée aux amis, dans les règles
 * gravées du design v1 (arbitré avec Benjamin le 2026-12-26) : la
 * position n'est JAMAIS suivie ni persistée, JAMAIS en continu ; le
 * mode s'active VOLONTAIREMENT, il est visible, et il partage avec
 * TOUS LES AMIS acceptés (précision de Benjamin : pas seulement les
 * membres de l'alliance). Arbitré le 2026-12-27 : bouton dans le
 * volet 🤝 Amis + RACCOURCI DANS LA BARRE, et JAMAIS d'auto-
 * extinction (« je la coupe moi-même »).
 * Mécanisme : AUCUNE TABLE de positions, JAMAIS. Chaque arpenteur
 * diffuse sur SON canal « rencontre:<son uuid> » (canal PRIVATE :
 * Supabase vérifie à l'abonnement la policy rencontre_amis_visibles
 * du schéma, section 6sexies, avec le JWT de la session ; le topic se
 * reconnait par son suffixe, robuste au préfixe interne de Realtime).
 * Le payload broadcast ne porte QUE lat/lon : le pseudo se résout
 * LOCALEMENT depuis le carnet d'amis, jamais depuis la diffusion.
 * Cadence 10 s, peremption 30 s (un ami muet quitte la carte),
 * événement « depart » à la sortie (effacement immédiat chez les
 * amis). Les marqueurs d'encre vivent dans une source DÉDIÉE
 * rencontre-src (cercle accent, pseudo en papier, halo d'encre),
 * posée paresseusement à la première activation (patron majGrille) ;
 * script.js la repeint dans majPalette (garde getLayer).
 * Module autonome comme la Volière et les Amis : même projet Supabase,
 * même clé publique gravée, bibliothèque chargée à la demande ; il ne
 * lit la base que par mes_amis (une lecture, jamais d'écriture : la
 * position ne touche JAMAIS la base). */
(function () {
  "use strict";

  function $(id) { return document.getElementById(id); }

  // ---------- Réglages du projet (mêmes que comptes.js et amis.js) ----------

  var SUPABASE_URL = "https://kmhjsptstqzoqkujmptg.supabase.co";
  // Clé publique « anon » du projet, gravée dans l'app (v0.2.65).
  var CLE_ANON = "sb_publishable_I1Puj8Jr2DkZWzvSWcr-Kg_yUVqMTYf";
  var CLE_STOCKEE = "guilde-cle-supabase";
  var CDN_SUPABASE = "https://unpkg.com/@supabase/supabase-js@2";

  var CADENCE_MS = 10000;    // dix secondes entre deux partages de position
  var PEREMPTION_MS = 30000; // un ami muet depuis trente secondes quitte la carte

  var etat = {
    client: null, session: null, liste: [],
    actif: false, charge: false, erreur: null,
    monId: null, monCanal: null, canaux: {}, amis: {}, minuterie: null,
    blocs: [], deplier: false
  };

  // ---------- Clé et bibliothèque (patron des modules en ligne) ----------

  function cle() {
    if (CLE_ANON) return CLE_ANON;
    try {
      return localStorage.getItem(CLE_STOCKEE) || "";
    } catch (e) { return ""; }
  }

  function configurer(c) {
    var valeur = String(c || "").trim();
    if (!valeur) return false;
    try { localStorage.setItem(CLE_STOCKEE, valeur); } catch (e) { /* appareil privé */ }
    etat.client = null;
    return true;
  }

  function chargerBibliotheque() {
    if (window.supabase && typeof window.supabase.createClient === "function") {
      return Promise.resolve(window.supabase);
    }
    return new Promise(function (resoudre, rejeter) {
      var s = document.createElement("script");
      s.src = CDN_SUPABASE;
      s.onload = function () { resoudre(window.supabase); };
      s.onerror = function () { rejeter(new Error("bibliotheque")); };
      document.head.appendChild(s);
    });
  }

  function clientSupabase() {
    if (etat.client) return Promise.resolve(etat.client);
    var laCle = cle();
    if (!laCle) return Promise.reject(new Error("cle"));
    if (typeof navigator !== "undefined" && navigator.onLine === false) {
      return Promise.reject(new Error("hors_ligne"));
    }
    return chargerBibliotheque().then(function (sup) {
      etat.client = sup.createClient(SUPABASE_URL, laCle);
      return etat.client;
    });
  }

  // ---------- La position locale (jamais la même chose qu'une adresse) ----------

  function positionLocale() {
    try {
      if (window.Core && typeof window.Core.position === "function") {
        var p = window.Core.position();
        if (p && typeof p[0] === "number" && typeof p[1] === "number") {
          return { lon: p[0], lat: p[1] }; // le jeu parle GeoJSON : [lon, lat]
        }
      }
    } catch (e) { /* sans position, la Rencontre attend */ }
    return null;
  }

  // ---------- Petits outils de parchemin (atelier des Comptes) ----------

  function paragraphe(texte) {
    var p = document.createElement("p");
    p.textContent = texte;
    return p;
  }

  function carte() {
    var c = document.createElement("div");
    c.className = "comptes-carte";
    return c;
  }

  function titre(texte) {
    var h = document.createElement("h3");
    h.textContent = texte;
    return h;
  }

  function bouton(texte, action) {
    var b = document.createElement("button");
    b.type = "button";
    b.className = "comptes-action";
    b.textContent = texte;
    b.addEventListener("click", action);
    return b;
  }

  function dire(texte) {
    var z = $("rencontre-message");
    if (z) z.textContent = texte;
  }

  function erreurTexte(e) {
    if (!e) return "La Guilde rencontre un obstacle inconnu.";
    if (e.message === "cle") return "La clé publique du projet manque : scelle-la d'abord.";
    if (e.message === "hors_ligne") return "Hors ligne : la Rencontre attend le retour du réseau.";
    if (e.message === "bibliotheque") return "La bibliothèque Supabase n'a pu être chargée : le réseau se dérobe.";
    return "La Guilde rencontre un obstacle : " + String(e && e.message ? e.message : e);
  }

  function distanceKm(lat1, lon1, lat2, lon2) {
    var r = 6371;
    var dLat = (lat2 - lat1) * Math.PI / 180;
    var dLon = (lon2 - lon1) * Math.PI / 180;
    var a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    return r * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }

  // ---------- Le carnet d'amis (une lecture, jamais une écriture) ----------

  function listeAcceptes() {
    var gardes = [];
    var liste = etat.liste || [];
    for (var i = 0; i < liste.length; i++) {
      if (liste[i] && liste[i].statut === "accepte") gardes.push(liste[i]);
    }
    return gardes;
  }

  function pseudoDe(id) {
    var liste = etat.liste || [];
    for (var i = 0; i < liste.length; i++) {
      if (liste[i] && liste[i].id === id) return liste[i].pseudo || "?";
    }
    return "?";
  }

  // ---------- Les marqueurs d'encre (source dédiée, paresseuse) ----------

  function majMarqueurs() {
    var c = null;
    try {
      if (window.Core && typeof window.Core.carte === "function") c = window.Core.carte();
    } catch (e) { c = null; } /* sans carte, la liste du bloc suffit */
    if (!c) return;
    var features = [];
    var maintenant = Date.now();
    for (var id in etat.amis) {
      if (Object.prototype.hasOwnProperty.call(etat.amis, id)) {
        var a = etat.amis[id];
        if (maintenant - a.recu > PEREMPTION_MS) {
          delete etat.amis[id]; // un ami muet quitte la carte
          continue;
        }
        features.push({
          type: "Feature",
          geometry: { type: "Point", coordinates: [a.lon, a.lat] },
          properties: { pseudo: a.pseudo }
        });
      }
    }
    var data = { type: "FeatureCollection", features: features };
    if (!c.getSource("rencontre-src")) {
      c.addSource("rencontre-src", { type: "geojson", data: data });
    } else {
      c.getSource("rencontre-src").setData(data);
    }
    var pal = { accent: "#A03027", papier: "#F3EAD8", encre: "#2E2618" };
    try {
      if (window.Core && typeof window.Core.couleurs === "function" && window.Core.couleurs()) {
        pal = window.Core.couleurs();
      }
    } catch (e) { /* le parchemin de repli tient l'encre */ }
    if (!c.getLayer("marqueurs-rencontre")) {
      c.addLayer({
        id: "marqueurs-rencontre", type: "circle", source: "rencontre-src",
        paint: {
          "circle-color": pal.accent,
          "circle-stroke-color": pal.papier,
          "circle-stroke-width": 2,
          "circle-radius": 8
        }
      });
    }
    if (!c.getLayer("marqueurs-rencontre-texte")) {
      c.addLayer({
        id: "marqueurs-rencontre-texte", type: "symbol", source: "rencontre-src",
        layout: {
          "text-field": ["get", "pseudo"],
          "text-font": ["Noto Sans Regular"],
          "text-size": 11,
          "text-anchor": "top",
          "text-offset": [0, 0.8]
        },
        paint: {
          "text-color": pal.papier,
          "text-halo-color": pal.encre,
          "text-halo-width": 1.2
        }
      });
    }
  }

  // ---------- Le bloc niché dans le volet des amis ----------

  function bloc() {
    var d = document.createElement("details");
    d.id = "rencontre-bloc";
    d.className = "voliere-bloc";
    if (etat.deplier) {
      d.open = true;
      etat.deplier = false;
      if (typeof d.scrollIntoView === "function") d.scrollIntoView();
    }
    garderBloc(d);
    peindre(d);
    charger();
    return d;
  }

  function garderBloc(d) {
    var restants = [];
    for (var i = 0; i < etat.blocs.length; i++) {
      if (etat.blocs[i].id !== d.id) restants.push(etat.blocs[i]);
    }
    restants.push(d);
    etat.blocs = restants;
  }

  function peindreLesBlocs() {
    for (var i = 0; i < etat.blocs.length; i++) peindre(etat.blocs[i]);
  }

  function charger() {
    if (typeof navigator !== "undefined" && navigator.onLine === false) {
      etat.charge = true;
      peindreLesBlocs();
      return;
    }
    if (!cle()) {
      etat.charge = true;
      peindreLesBlocs();
      return;
    }
    clientSupabase().then(function (c) {
      return c.auth.getSession().then(function (rep) {
        etat.session = rep && rep.data && rep.data.session ? rep.data.session : null;
        if (!etat.session) {
          etat.liste = [];
          etat.charge = true;
          peindreLesBlocs();
          return null;
        }
        return c.rpc("mes_amis").then(function (rep2) {
          if (rep2 && rep2.error) throw rep2.error;
          etat.liste = (rep2 && rep2.data) || [];
          etat.charge = true;
          peindreLesBlocs();
          return null;
        });
      });
    }).catch(function (e) {
      etat.erreur = e;
      etat.charge = true;
      peindreLesBlocs();
    });
  }

  function peindre(d) {
    d.textContent = "";
    var s = document.createElement("summary");
    s.textContent = "Le Mode Rencontre";
    d.appendChild(s);
    var zone = document.createElement("p");
    zone.id = "rencontre-message";
    zone.className = "comptes-message";
    zone.setAttribute("role", "status");
    d.appendChild(zone);
    var c = carte();
    c.appendChild(titre("La position partagée aux amis"));
    if (typeof navigator !== "undefined" && navigator.onLine === false) {
      c.appendChild(paragraphe("Hors ligne : la Rencontre attend le retour du réseau. L'exploration, elle, continue sans rien perdre."));
      d.appendChild(c);
      return;
    }
    if (etat.erreur) {
      c.appendChild(paragraphe(erreurTexte(etat.erreur)));
      d.appendChild(c);
      return;
    }
    if (!cle()) {
      c.appendChild(paragraphe("La clé publique du projet manque : scelle-la aux Comptes (ou grave-la dans le code), puis reviens."));
      d.appendChild(c);
      return;
    }
    if (!etat.charge) {
      c.appendChild(paragraphe("La Rencontre interroge la Guilde..."));
      d.appendChild(c);
      return;
    }
    if (!etat.session) {
      c.appendChild(paragraphe("Les amis ne se retrouvent qu'entre arpenteurs inscrits : prends rang dans la Guilde (volet 🪪 Comptes), puis reviens."));
      d.appendChild(c);
      return;
    }
    if (etat.actif) {
      c.appendChild(paragraphe("En Rencontre : tes amis acceptés te voient marcher, et tu vois ceux qui y sont aussi. Rien ne s'écrit jamais dans le grand livre : la position vit le temps de l'activation, coupée d'un clic."));
      c.appendChild(bouton("Rentrer de Rencontre", function () { desactiver(); }));
      var enVue = amisEnVue();
      if (enVue.length === 0) {
        c.appendChild(paragraphe("Aucun ami en vue pour l'heure : ils se montreront en passant eux aussi en Rencontre."));
      } else {
        var pos = positionLocale();
        for (var i = 0; i < enVue.length; i++) {
          var a = enVue[i];
          var ligne = "En vue : " + a.pseudo;
          if (pos) {
            ligne += " (à " + (distanceKm(pos.lat, pos.lon, a.lat, a.lon) < 1
              ? Math.round(distanceKm(pos.lat, pos.lon, a.lat, a.lon) * 1000) + " m"
              : Math.round(distanceKm(pos.lat, pos.lon, a.lat, a.lon)) + " km") + ")";
          }
          c.appendChild(paragraphe(ligne));
        }
      }
    } else {
      c.appendChild(paragraphe("La Rencontre partage ta position du moment avec TOUS TES AMIS acceptés, le temps de l'activation : jamais en continu, jamais enregistrée, visible de toi comme d'eux. Leurs marqueurs d'encre se posent sur la carte, et eux seuls te voient."));
      c.appendChild(bouton("Partir en Rencontre", function () { activer(); }));
    }
    d.appendChild(c);
  }

  function amisEnVue() {
    var enVue = [];
    var maintenant = Date.now();
    for (var id in etat.amis) {
      if (Object.prototype.hasOwnProperty.call(etat.amis, id)) {
        var a = etat.amis[id];
        if (maintenant - a.recu <= PEREMPTION_MS) enVue.push(a);
      }
    }
    return enVue;
  }

  // ---------- Partir / rentrer : les canaux privés ----------

  function activer() {
    if (etat.actif) return;
    if (!etat.session) { dire("Prends rang dans la Guilde (volet 🪪 Comptes), puis reviens."); return; }
    if (listeAcceptes().length === 0) { dire("Ton carnet d'amis est vide : lie-toi d'amitié par code (volet 🤝 Amis)."); return; }
    var pos = positionLocale();
    if (!pos) { dire("La Rencontre demande ta position du moment : réactive-la, puis repars."); return; }
    etat.monId = etat.session.user && etat.session.user.id ? etat.session.user.id : null;
    if (!etat.monId) { dire("Session illisible : reprends-la aux Comptes, puis reviens."); return; }
    etat.erreursCanal = 0;
    dire("Les canaux de la Rencontre s'ouvrent...");
    etat.actif = true;
    clientSupabase().then(function (c) {
      // Mon canal : j'y diffuse, il me faut l'abonnement.
      etat.monCanal = c.channel("rencontre:" + etat.monId, { config: { private: true } });
      etat.monCanal.subscribe(function (statut) { retourAbonnement(statut, "ton canal"); });
      // Le canal de chaque ami accepté : je n'y diffuse rien, j'écoute.
      var amis = listeAcceptes();
      for (var i = 0; i < amis.length; i++) {
        var ami = amis[i];
        var canal = c.channel("rencontre:" + ami.id, { config: { private: true } });
        brancher(canal, ami.id);
        etat.canaux[ami.id] = canal;
      }
      diffuserPosition();
      etat.minuterie = setInterval(function () {
        eprouver();
        diffuserPosition();
      }, CADENCE_MS);
      peindreLesBlocs();
    }).catch(function (e) {
      etat.actif = false;
      dire(erreurTexte(e));
      peindreLesBlocs();
    });
  }

  function brancher(canal, idAmi) {
    canal.on("broadcast", { event: "position" }, function (rep) {
      var p = rep && rep.payload ? rep.payload : null;
      if (!p || typeof p.lat !== "number" || typeof p.lon !== "number") return;
      etat.amis[idAmi] = { id: idAmi, pseudo: pseudoDe(idAmi), lat: p.lat, lon: p.lon, recu: Date.now() };
      majMarqueurs();
      peindreLesBlocs();
    });
    canal.on("broadcast", { event: "depart" }, function () {
      if (Object.prototype.hasOwnProperty.call(etat.amis, idAmi)) {
        delete etat.amis[idAmi];
        majMarqueurs();
        peindreLesBlocs();
      }
    });
    canal.subscribe(function (statut) { retourAbonnement(statut, "le canal de " + pseudoDe(idAmi)); });
  }

  function retourAbonnement(statut, lequel) {
    if (statut === "CHANNEL_ERROR" || statut === "TIMED_OUT") {
      etat.erreursCanal = (etat.erreursCanal || 0) + 1;
      dire("La Guilde hésite sur " + lequel + " (" + statut + ") : vérifie que le schéma SQL (section 6sexies, la policy rencontre_amis_visibles) est bien passé dans Supabase.");
    }
  }

  function diffuserPosition() {
    if (!etat.actif || !etat.monCanal) return;
    var pos = positionLocale();
    if (!pos) return; // GPS muet ce dix-secondes : on ne diffuse rien
    try {
      etat.monCanal.send({
        type: "broadcast",
        event: "position",
        payload: { lat: pos.lat, lon: pos.lon } // rien d'autre : le pseudo se résout chez le receveur
      });
    } catch (e) { /* le canal s'est refermé : la cadence retentera */ }
  }

  function eprouver() {
    var avant = amisEnVue().length;
    majMarqueurs(); // purge les amis muets
    if (amisEnVue().length !== avant) peindreLesBlocs();
  }

  function desactiver() {
    if (!etat.actif) return;
    if (etat.minuterie) {
      clearInterval(etat.minuterie);
      etat.minuterie = null;
    }
    // Le départ part d'abord : les amis effacent le marqueur tout de suite.
    if (etat.monCanal) {
      try {
        etat.monCanal.send({ type: "broadcast", event: "depart", payload: {} });
      } catch (e) { /* on part quand même */ }
      try { etat.monCanal.unsubscribe(); } catch (e) { /* le canal se referme */ }
      etat.monCanal = null;
    }
    for (var id in etat.canaux) {
      if (Object.prototype.hasOwnProperty.call(etat.canaux, id)) {
        try { etat.canaux[id].unsubscribe(); } catch (e) { /* le canal se referme */ }
      }
    }
    etat.canaux = {};
    etat.amis = {};
    etat.actif = false;
    etat.erreursCanal = 0;
    majMarqueurs();
    dire("Tu rentres de Rencontre : personne ne te voit plus marcher.");
    peindreLesBlocs();
  }

  // ---------- Le raccourci de la barre ----------

  function demarrer() {
    var boutonBarre = $("btn-rencontre");
    if (boutonBarre) boutonBarre.addEventListener("click", function () {
      etat.deplier = true;
      if (window.AMIS && typeof window.AMIS.ouvrir === "function") {
        window.AMIS.ouvrir();
      }
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", demarrer);
  } else {
    demarrer();
  }

  window.RENCONTRE = {
    bloc: bloc,
    activer: activer,
    desactiver: desactiver,
    actif: function () { return etat.actif; },
    enVue: function () { return amisEnVue(); },
    configurer: configurer,
    session: function () { return etat.session; },
    url: function () { return SUPABASE_URL; }
  };
})();
