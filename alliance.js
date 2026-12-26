/* Alliance de la Guilde : la page de hiérarchie de l'alliance.
   v0.2.63 : première brique du mode en ligne (v1). Benjamin a demandé
   (2026-12-25) « une page qui montre la hiérarchie de l'alliance et
   qui affiche le nom, le rôle et le niveau de chaque joueur. Il
   s'agira d'un arbre hiérarchique un peu à la Total War » ; arbitré
   le 2026-12-26 : backend Supabase pour la v1, l'arbre livré
   standalone avec une alliance d'exemple, et la position d'un
   arpenteur ne se partagera jamais en continu : seul le mode
   Rencontre, activé volontairement, la montrera à tous ses amis
   (pas seulement à l'alliance) le temps de l'activation.
   Le volet « 🛡 Alliance » dessine l'arbre des étages : Grand Maître,
   Chancelier, conseillers, officiers, puis les Compagnons en rangées.
   Chaque nœud porte le nom, le rôle, le rang et l'XP, un sceau gravé
   et le statut (en ligne / dernier passage) ; un clic ouvre le profil
   (feuilles découvertes, florins cotisés, ancienneté, rôles exercés) ;
   les branches se replient. Module autonome comme l'Almanach : aucune
   dépendance aux autres scripts, la palette se lit dans Core si le
   jeu est là (teinte du style en usage).
   v0.2.72 : la fondation devient RÉELLE (design « Alliances vivantes »
   arbitré le 2026-12-26). Authentifié sans alliance, le volet propose
   de FONDER : nom unique au monde (3 à 24 caractères, premier arrivé,
   arbitré par le serveur), citation de 80 caractères au plus gravée
   sur la banderole, 200 florins pris sur la bourse LOCALE (la Guilde
   ne tient pas les comptes des bourses), le fondateur devient Grand
   Maître. Membre d'une alliance, l'arbre affiche la vraie hiérarchie
   et le statut de passage (« en ligne / vu il y a... », jamais où).
   Sans compte, l'alliance d'exemple reste en scène.
   v0.2.74 : le Comptoir de la Caisse commune (design « Alliances
   vivantes », point (b) arbitré le 2026-12-26). Membre d'une alliance,
   le volet ouvre sous l'arbre le Comptoir : la Caisse (florins réels
   de l'alliance) se remplit par les DONS VOLONTAIRES de la bourse
   locale (pas de cotisation obligatoire, don de 1 à 10 000 florins),
   chaque écriture rejoint le journal (tenu pour l'Archiviste), et
   JAMAIS de retrait personnel : l'alliance n'est pas une banque, un
   membre qui part ne récupère rien. Les dépenses collectives et les
   quêtes de Charges viendront par-dessus. */
(function () {
  "use strict";

  function $(id) { return document.getElementById(id); }

  // ---------- Palette du style en usage (repli : parchemin de base) ----------

  function palette() {
    try {
      if (window.Core && typeof window.Core.couleurs === "function") {
        var c = window.Core.couleurs();
        if (c && c.papier && c.encre && c.accent) return c;
      }
    } catch (e) { /* sans Core, l'Alliance reste parchemin */ }
    return {
      papier: "#F3EAD8", papierVierge: "#EFE6D0", encre: "#2E2618",
      accent: "#A03027", foret: "#8A9A5B", eau: "#7FA8C9",
      routeMajeure: "#8A5A2B", rail: "#8A7A5B"
    };
  }

  // ---------- Les rôles (design du mode en ligne, arbitré le 2026-12-25) ----------
  // etage : 0 Grand Maître, 1 Chancelier, 2 conseillers, 3 officiers,
  // 4 Compagnons (le corps, en rangées sous l'arbre).
  // parent : la branche de l'arbre (les assistants pendent de leur
  // conseiller, l'Intendant du Trésorier, le Maréchal et l'Éclaireur
  // du Cartographe en chef).

  var ROLES = {
    gm:          { titre: "Grand Maître", etage: 0, parent: null, couleur: "accent",
                   devoir: "fondateur de l'alliance : nomme qui il veut, transfère son titre, peut dissoudre l'alliance" },
    chancelier:  { titre: "Chancelier", etage: 1, parent: "gm", couleur: "routeMajeure",
                   devoir: "l'intérim du Grand Maître : nomme et rétrograde sous le rang de conseiller, ne touche jamais au Grand Maître" },
    tresorier:   { titre: "Trésorier", etage: 2, parent: "chancelier", couleur: "encre",
                   devoir: "la cagnotte de l'alliance : cotisations, achats collectifs, redevances aux membres" },
    diplomate:   { titre: "Diplomate", etage: 2, parent: "chancelier", couleur: "encre",
                   devoir: "les pigeons inter-alliances : pactes territoriaux, tarifs d'échange, la courtoisie entre maisons" },
    carto:       { titre: "Cartographe en chef", etage: 2, parent: "chancelier", couleur: "encre",
                   devoir: "les commissions d'alliance : triangulations d'équipe, arbitrage des doublons, emprises prioritaires" },
    archiviste:  { titre: "Archiviste", etage: 2, parent: "chancelier", couleur: "encre",
                   devoir: "la cartothèque : registre des membres et de leurs découvertes, historique, journal des nominations" },
    naturaliste: { titre: "Naturaliste", etage: 2, parent: "chancelier", couleur: "foret",
                   devoir: "la voie des plantes du second livre : veille sur l'herbier collectif" },
    ornitho:     { titre: "Ornithologue", etage: 2, parent: "chancelier", couleur: "eau",
                   devoir: "la voie des oiseaux du second livre : veille sur la volière" },
    marechal:    { titre: "Maréchal des arpenteurs", etage: 3, parent: "carto", couleur: "encre",
                   devoir: "les expéditions de groupe et les défis hebdomadaires de cartographie, les classements internes" },
    intendant:   { titre: "Intendant", etage: 3, parent: "tresorier", couleur: "encre",
                   devoir: "les réserves : prêts de florins plafonnés, distribution de consommables aux expéditions" },
    eclaireur:   { titre: "Éclaireur", etage: 3, parent: "carto", couleur: "encre",
                   devoir: "le balisage des zones vierges et les signalements de territoires à cartographier" },
    herboriste:  { titre: "Herboriste", etage: 3, parent: "naturaliste", couleur: "foret",
                   devoir: "assistant du Naturaliste : les plantes médicinales et les consommables botaniques" },
    phyto:       { titre: "Phytogéographe", etage: 3, parent: "naturaliste", couleur: "foret",
                   devoir: "assistant du Naturaliste : la répartition des espèces sur la carte d'alliance" },
    guetteur:    { titre: "Guetteur de migrations", etage: 3, parent: "ornitho", couleur: "eau",
                   devoir: "assistant de l'Ornithologue : le calendrier saisonnier des passages et les alertes" },
    compteur:    { titre: "Compteur d'oiseaux", etage: 3, parent: "ornitho", couleur: "eau",
                   devoir: "assistant de l'Ornithologue : les recensements d'excursion, esprit sciences participatives" },
    compagnon:   { titre: "Compagnon", etage: 4, parent: null, couleur: "rail",
                   devoir: "le corps de l'alliance : toute recrue entre directement Compagnon, avec tous les droits" }
  };

  var ORDRE_ARBRE = ["gm", "chancelier", "tresorier", "diplomate", "carto", "archiviste",
                     "naturaliste", "ornitho", "marechal", "intendant", "eclaireur",
                     "herboriste", "phyto", "guetteur", "compteur"];

  // ---------- L'alliance d'exemple (données factices, v0.2.63) ----------
  // feuilles = feuilles découvertes, cotises = florins versés à la
  // cagnotte, anciennete = jours dans l'alliance, roles = exercés
  // (le journal des nominations de l'Archiviste, en raccourci).

  var ALLIANCE_EXEMPLE = {
    nom: "La Rose du Méridien",
    devise: "Là où l'encre sèche, le chemin reste.",
    cagnotte: 1240
  };

  var MEMBRES = [
    { nom: "Bertrand de l'Écluse", role: "gm", rang: "Grand Maître", xp: 3120,
      enLigne: true, vu: "aujourd'hui", feuilles: 2140, cotises: 300, anciennete: 512,
      roles: ["Compagnon (512 jours)", "Grand Maître (depuis 3 ans)"] },
    { nom: "Mahaut Verdier", role: "chancelier", rang: "Maître cartographe", xp: 1740,
      enLigne: false, vu: "il y a une heure", feuilles: 860, cotises: 210, anciennete: 388,
      roles: ["Compagnon (388 jours)", "Archiviste (120 jours)", "Chancelier (depuis 40 jours)"] },
    { nom: "Gaspard Rouille", role: "tresorier", rang: "Cartographe", xp: 820,
      enLigne: true, vu: "aujourd'hui", feuilles: 402, cotises: 180, anciennete: 233,
      roles: ["Compagnon (233 jours)", "Trésorier (depuis 18 jours)"] },
    { nom: "Constance de Lorme", role: "diplomate", rang: "Maître cartographe", xp: 1510,
      enLigne: false, vu: "hier", feuilles: 703, cotises: 195, anciennete: 301,
      roles: ["Compagnon (301 jours)", "Diplomate (depuis 95 jours)"] },
    { nom: "Thibault Sertreau", role: "carto", rang: "Maître cartographe", xp: 1890,
      enLigne: true, vu: "aujourd'hui", feuilles: 1120, cotises: 260, anciennete: 420,
      roles: ["Éclaireur (2 ans)", "Cartographe en chef (depuis 1 an)"] },
    { nom: "Eudes Favière", role: "archiviste", rang: "Cartographe", xp: 905,
      enLigne: false, vu: "il y a 3 jours", feuilles: 470, cotises: 150, anciennete: 260,
      roles: ["Compagnon (260 jours)", "Archiviste (depuis 60 jours)"] },
    { nom: "Bérangère Allioux", role: "naturaliste", rang: "Botaniste de terrain", xp: 1210,
      enLigne: true, vu: "aujourd'hui", feuilles: 640, cotises: 170, anciennete: 310,
      roles: ["Compagnon (310 jours)", "Naturaliste (depuis 80 jours)"] },
    { nom: "Firmin Auclair", role: "ornitho", rang: "Explorateur-naturaliste", xp: 1080,
      enLigne: false, vu: "hier", feuilles: 530, cotises: 140, anciennete: 285,
      roles: ["Compagnon (285 jours)", "Ornithologue (depuis 75 jours)"] },
    { nom: "Rainald Croq", role: "marechal", rang: "Cartographe", xp: 760,
      enLigne: true, vu: "aujourd'hui", feuilles: 380, cotises: 120, anciennete: 190,
      roles: ["Compagnon (190 jours)", "Maréchal des arpenteurs (depuis 30 jours)"] },
    { nom: "Adélaïde Mousquet", role: "intendant", rang: "Arpenteur", xp: 340,
      enLigne: false, vu: "il y a 2 jours", feuilles: 190, cotises: 90, anciennete: 130,
      roles: ["Compagnon (130 jours)", "Intendant (depuis 22 jours)"] },
    { nom: "Sylvestre Brume", role: "eclaireur", rang: "Arpenteur", xp: 410,
      enLigne: true, vu: "aujourd'hui", feuilles: 230, cotises: 75, anciennete: 150,
      roles: ["Compagnon (150 jours)", "Éclaireur (depuis 25 jours)"] },
    { nom: "Garance Millet", role: "herboriste", rang: "Herboriste", xp: 520,
      enLigne: false, vu: "hier", feuilles: 260, cotises: 60, anciennete: 140,
      roles: ["Compagnon (140 jours)", "Herboriste (depuis 35 jours)"] },
    { nom: "Ambroise de la Rive", role: "phyto", rang: "Phytogéographe", xp: 640,
      enLigne: false, vu: "il y a 5 jours", feuilles: 310, cotises: 55, anciennete: 160,
      roles: ["Compagnon (160 jours)", "Phytogéographe (depuis 20 jours)"] },
    { nom: "Léonce Haut-Vent", role: "guetteur", rang: "Cueilleur des chemins", xp: 280,
      enLigne: true, vu: "aujourd'hui", feuilles: 150, cotises: 45, anciennete: 110,
      roles: ["Compagnon (110 jours)", "Guetteur de migrations (depuis 15 jours)"] },
    { nom: "Perrine Ducoin", role: "compteur", rang: "Compagnon", xp: 150,
      enLigne: false, vu: "aujourd'hui", feuilles: 90, cotises: 30, anciennete: 85,
      roles: ["Compagnon (85 jours)", "Compteur d'oiseaux (depuis 10 jours)"] },
    { nom: "Josèphe Carrel", role: "compagnon", rang: "Compagnon", xp: 210,
      enLigne: false, vu: "hier", feuilles: 120, cotises: 30, anciennete: 64,
      roles: ["Compagnon (64 jours)"] },
    { nom: "Marius Ferchaud", role: "compagnon", rang: "Arpenteur", xp: 350,
      enLigne: true, vu: "aujourd'hui", feuilles: 180, cotises: 45, anciennete: 120,
      roles: ["Compagnon (120 jours)"] },
    { nom: "Berthe Nivelle", role: "compagnon", rang: "Compagnon", xp: 120,
      enLigne: false, vu: "il y a 2 jours", feuilles: 70, cotises: 20, anciennete: 40,
      roles: ["Compagnon (40 jours)", "nouvelle recrue"] },
    { nom: "Odon Sablon", role: "compagnon", rang: "Compagnon", xp: 95,
      enLigne: false, vu: "il y a une semaine", feuilles: 55, cotises: 15, anciennete: 28,
      roles: ["Compagnon (28 jours)", "nouvelle recrue"] },
    { nom: "Alix Tourneur", role: "compagnon", rang: "Arpenteur", xp: 480,
      enLigne: true, vu: "aujourd'hui", feuilles: 260, cotises: 60, anciennete: 210,
      roles: ["Compagnon (210 jours)"] },
    { nom: "Fabrice Muret", role: "compagnon", rang: "Compagnon", xp: 60,
      enLigne: false, vu: "aujourd'hui", feuilles: 35, cotises: 10, anciennete: 12,
      roles: ["Compagnon (12 jours)", "nouvelle recrue"] },
    { nom: "Benjamin", role: "compagnon", rang: null, xp: null, toi: true,
      enLigne: true, vu: "maintenant", feuilles: 0, cotises: 0, anciennete: 0,
      roles: ["Compagnon (aujourd'hui)", "nouvelle recrue"] }
  ];
  var MEMBRES_EXEMPLE = MEMBRES.slice();   // v0.2.72 : l'exemple se restaure quand le mode réel s'efface

  function membre(roleId) {
    for (var i = 0; i < MEMBRES.length; i++) {
      if (MEMBRES[i].role === roleId) return MEMBRES[i];
    }
    return null;
  }

  function compagnons() {
    var out = [];
    for (var i = 0; i < MEMBRES.length; i++) {
      if (MEMBRES[i].role === "compagnon") out.push(MEMBRES[i]);
    }
    return out;
  }

  // L'arpenteur lui-même : rang et XP réels si le jeu est là (badge
  // « toi » sur son nœud), Compagnon neuf sinon.
  function rangDuJoueur() {
    try {
      if (window.Core && typeof window.Core.rangTitre === "function") {
        var t = window.Core.rangTitre();
        if (t) return t;
      }
    } catch (e) {}
    return "Compagnon";
  }

  function xpDuJoueur() {
    try {
      if (window.Core && window.Core.data && typeof window.Core.data.xp === "number") {
        return window.Core.data.xp;
      }
    } catch (e) {}
    return 0;
  }

  function rangDe(m) {
    if (!m) return "Compagnon";
    if (m.toi) return rangDuJoueur();
    return m.rang || "Compagnon";
  }

  function xpDe(m) {
    if (!m) return 0;
    if (m.toi) return xpDuJoueur();
    return m.xp || 0;
  }

  function statutDe(m) {
    if (m && m.statut) return m.statut;   // v0.2.72 : le statut de passage dicté par le serveur
    return m && m.enLigne ? "en ligne" : "vu " + (m ? m.vu : "longtemps");
  }

  // ---------- Sceau gravé (à la place du portrait Total War) ----------

  function initiales(nom) {
    var petits = { "de": true, "des": true, "du": true, "la": true, "le": true, "les": true, "von": true, "van": true };
    var mots = String(nom || "").split(" ").map(function (m) {
      return m.replace(/^(l'|d')/i, "");
    }).filter(function (m) { return m.length > 0 && !petits[m.toLowerCase()]; });
    var s = (mots[0] || "?").charAt(0);
    if (mots.length > 1) s += mots[1].charAt(0);
    return s.toUpperCase();
  }

  function sceauSVG(pal, couleur, nom) {
    return '<svg viewBox="0 0 40 40" aria-hidden="true">' +
      '<circle cx="20" cy="20" r="18.6" fill="' + pal.papier + '" stroke="' + pal.encre + '" stroke-width="1.3"/>' +
      '<circle cx="20" cy="20" r="14.6" fill="none" stroke="' + couleur + '" stroke-width="0.8" stroke-dasharray="2 1.6"/>' +
      '<path d="M20 6 L22.4 17.6 L34 20 L22.4 22.4 L20 34 L17.6 22.4 L6 20 L17.6 17.6 Z" fill="' + couleur + '" opacity="0.35"/>' +
      '<path d="M20 10 L21.4 18.6 L30 20 L21.4 21.4 L20 30 L18.6 21.4 L10 20 L18.6 18.6 Z" fill="' + couleur + '"/>' +
      '<text x="20" y="23.6" text-anchor="middle" font-size="8.5" fill="' + pal.encre + '">' + initiales(nom) + '</text>' +
      '</svg>';
  }

  // ---------- La carte d'un membre (nœud de l'arbre ou feuille) ----------

  function creerCarte(pal, m, r, roleId, position) {
    var el = document.createElement("div");
    el.className = "arbre-noeud" +
      (roleId === "gm" ? " noeud-maitre" : "") +
      (roleId === "compagnon" ? " noeud-compagnon" : "");
    el.setAttribute("data-role", roleId);
    if (position) {
      el.style.left = Math.round(position.x - LARG / 2) + "px";
      el.style.top = Math.round(position.y) + "px";
    }
    el.style.width = LARG + "px";

    var sceau = document.createElement("span");
    sceau.className = "noeud-sceau";
    sceau.innerHTML = sceauSVG(pal, pal[r.couleur] || pal.encre, m ? m.nom : r.titre);
    el.appendChild(sceau);

    var nom = document.createElement("span");
    nom.className = "noeud-nom";
    nom.textContent = m ? m.nom : r.titre;
    el.appendChild(nom);

    var role = document.createElement("span");
    role.className = "noeud-role";
    role.textContent = r.titre +
      (m && m.roles && m.roles.indexOf("nouvelle recrue") !== -1 ? " · nouvelle recrue" : "");
    el.appendChild(role);

    var niveau = document.createElement("span");
    niveau.className = "noeud-niveau";
    niveau.textContent = rangDe(m) + " · " + xpDe(m) + " XP";
    el.appendChild(niveau);

    var statut = document.createElement("span");
    statut.className = "noeud-statut " + (m && m.enLigne ? "en-ligne" : "hors-ligne");
    statut.textContent = statutDe(m);
    el.appendChild(statut);

    if (m && m.toi) {
      var badge = document.createElement("span");
      badge.className = "noeud-toi";
      badge.textContent = "toi";
      el.appendChild(badge);
    }

    el.addEventListener("click", function () { ouvrirProfil(m, r); });

    if (position && aDesEnfants(roleId)) {
      var pli = document.createElement("button");
      pli.type = "button";
      pli.className = "noeud-pli" + (plies[roleId] ? " plie" : "");
      pli.title = plies[roleId] ? "Déplier la branche" : "Replier la branche";
      pli.textContent = plies[roleId] ? "▸" : "▾";
      pli.addEventListener("click", function (ev) {
        if (ev && ev.stopPropagation) ev.stopPropagation();
        plies[roleId] = !plies[roleId];
        dessiner();
      });
      el.appendChild(pli);
    }
    return el;
  }

  // ---------- Profil du membre ----------

  function ouvrirProfil(m, r) {
    var corps = $("profil-alliance");
    if (!m || !corps) return;
    var pal = palette();
    while (corps.firstChild) corps.removeChild(corps.firstChild);

    var carte = document.createElement("div");
    carte.className = "profil-carte";

    var tete = document.createElement("div");
    tete.className = "profil-tete";
    var sceau = document.createElement("span");
    sceau.className = "noeud-sceau";
    sceau.innerHTML = sceauSVG(pal, pal[r.couleur] || pal.encre, m.nom);
    tete.appendChild(sceau);
    var identite = document.createElement("div");
    identite.className = "profil-identite";
    var nom = document.createElement("strong");
    nom.textContent = m.nom + (m.toi ? " (toi)" : "");
    identite.appendChild(nom);
    var role = document.createElement("span");
    role.className = "profil-role";
    role.textContent = r.titre + " — étage " + (r.etage + 1) + " de l'alliance";
    identite.appendChild(role);
    tete.appendChild(identite);
    carte.appendChild(tete);

    var lignes = [
      statutDe(m),
      "Rang : " + rangDe(m) + " · " + xpDe(m) + " XP",
      "Feuilles découvertes : " + (m.feuilles == null ? "—" : m.feuilles),
      "Florins cotisés à la cagnotte : " + (m.cotises == null ? "—" : m.cotises),
      "Ancienneté : " + (m.anciennete == null ? "à la Guilde" : (m.anciennete === 0 ? "aujourd'hui" : m.anciennete + " jours")),
      "Rôles exercés : " + (m.roles || []).join(" ; ")
    ];
    for (var i = 0; i < lignes.length; i++) {
      var p = document.createElement("p");
      p.className = i === 0
        ? "profil-statut " + (m.enLigne ? "en-ligne" : "hors-ligne")
        : "profil-ligne";
      p.textContent = lignes[i];
      carte.appendChild(p);
    }

    var devoir = document.createElement("p");
    devoir.className = "profil-devoir";
    devoir.textContent = "Le sceau de " + r.titre + " : " + r.devoir + ".";
    carte.appendChild(devoir);

    var fermer = document.createElement("button");
    fermer.type = "button";
    fermer.className = "profil-fermer";
    fermer.textContent = "Refermer le profil";
    fermer.addEventListener("click", function () {
      while (corps.firstChild) corps.removeChild(corps.firstChild);
    });
    carte.appendChild(fermer);

    corps.appendChild(carte);
  }

  // ---------- L'arbre : mesure et pose (tidy tree) ----------

  var LARG = 140, HAUT = 96, GX = 16, GY = 56, MARGE = 14;
  var plies = {};   // roleId -> true : la branche est repliée

  function aDesEnfants(roleId) {
    for (var k in ROLES) {
      if (ROLES[k].parent === roleId) return true;
    }
    return false;
  }

  function enfants(roleId) {
    if (plies[roleId]) return [];
    var out = [];
    for (var k in ROLES) {
      if (ROLES[k].parent === roleId) out.push(k);
    }
    return out;
  }

  function largeur(roleId) {
    var en = enfants(roleId);
    if (!en.length) return LARG;
    var t = 0;
    for (var i = 0; i < en.length; i++) t += largeur(en[i]) + (i > 0 ? GX : 0);
    return Math.max(LARG, t);
  }

  function poser(roleId, gauche, prof, pos) {
    var l = largeur(roleId);
    pos[roleId] = { x: gauche + l / 2, y: MARGE + prof * (HAUT + GY) };
    var en = enfants(roleId);
    if (!en.length) return;
    var tl = 0;
    for (var i = 0; i < en.length; i++) tl += largeur(en[i]) + (i > 0 ? GX : 0);
    var gx = gauche + (l - tl) / 2;
    for (var j = 0; j < en.length; j++) {
      poser(en[j], gx, prof + 1, pos);
      gx += largeur(en[j]) + GX;
    }
  }

  function dessiner() {
    var plan = $("arbre-plan");
    if (!plan) return;
    while (plan.firstChild) plan.removeChild(plan.firstChild);

    var pal = palette();
    var pos = {};
    poser("gm", MARGE, 0, pos);

    var largeurArbre = largeur("gm") + 2 * MARGE;
    var bas = 0;
    for (var k in pos) bas = Math.max(bas, pos[k].y + HAUT);
    var hauteurArbre = bas + MARGE;

    // La bande des Compagnons : le corps de l'alliance, en rangées.
    var liste = compagnons();
    var nbComp = liste.length;
    var parRangee = Math.min(4, Math.max(1, nbComp));
    var ranges = Math.ceil(nbComp / parRangee);
    var largeurBande = parRangee * LARG + (parRangee - 1) * GX + 2 * MARGE;
    var W = Math.max(largeurArbre, largeurBande);
    var hauteurBande = 46 + ranges * (HAUT + 12);
    var topBande = hauteurArbre + GY;

    plan.style.width = W + "px";
    plan.style.height = (topBande + hauteurBande) + "px";

    // Les liens d'encre : une courbe du bas du parent au haut de l'enfant.
    var svgNS = "http://www.w3.org/2000/svg";
    var svg = document.createElementNS(svgNS, "svg");
    svg.setAttribute("class", "arbre-liens");
    svg.setAttribute("width", W);
    svg.setAttribute("height", hauteurArbre);
    for (var id in pos) {
      var parentId = ROLES[id].parent;
      if (!parentId || !pos[parentId]) continue;
      var a = pos[parentId], b = pos[id];
      var chemin = document.createElementNS(svgNS, "path");
      var y1 = Math.round(a.y + HAUT), y2 = Math.round(b.y);
      var mi = Math.round((y1 + y2) / 2);
      chemin.setAttribute("d",
        "M " + Math.round(a.x) + " " + y1 +
        " C " + Math.round(a.x) + " " + mi + ", " + Math.round(b.x) + " " + mi +
        ", " + Math.round(b.x) + " " + y2);
      chemin.setAttribute("fill", "none");
      chemin.setAttribute("stroke", pal.encre);
      chemin.setAttribute("stroke-width", "1.4");
      svg.appendChild(chemin);
    }
    plan.appendChild(svg);

    // Les nœuds de l'arbre, par-dessus les liens.
    for (var rid in pos) plan.appendChild(creerCarte(pal, membre(rid), ROLES[rid], rid, pos[rid]));

    // La bande des Compagnons, feuilles du corps de l'alliance.
    var bande = document.createElement("div");
    bande.className = "compagnons-bande";
    bande.style.left = MARGE + "px";
    bande.style.top = topBande + "px";
    bande.style.width = (W - 2 * MARGE) + "px";
    var titre = document.createElement("div");
    titre.className = "compagnons-titre";
    titre.textContent = "Les Compagnons (" + nbComp + ") — le corps de l'alliance, toute recrue entre directement Compagnon";
    bande.appendChild(titre);
    var rangees = document.createElement("div");
    rangees.className = "compagnons-rangees";
    for (var i = 0; i < liste.length; i++) {
      rangees.appendChild(creerCarte(pal, liste[i], ROLES.compagnon, "compagnon", null));
    }
    bande.appendChild(rangees);
    plan.appendChild(bande);
  }

  // ---------- Le volet : entête, arbre, profil, légende des étages ----------

  function paragraphe(texte) {
    var p = document.createElement("p");
    p.textContent = texte;
    return p;
  }

  function blocEtages() {
    var d = document.createElement("details");
    var s = document.createElement("summary");
    s.textContent = "Les étages de la Guilde";
    d.appendChild(s);
    d.appendChild(paragraphe("Cinq étages, du sceau le plus lourd au plus commun. Les quotas tiennent au rôle : un seul Grand Maître, au plus deux Chanceliers, un siège par conseiller, les officiers sans limite."));
    for (var i = 0; i < ORDRE_ARBRE.length; i++) {
      var r = ROLES[ORDRE_ARBRE[i]];
      d.appendChild(paragraphe("— " + r.titre + " : " + r.devoir + "."));
    }
    d.appendChild(paragraphe("— Compagnon : " + ROLES.compagnon.devoir + ". Pas de rang d'apprenti : le badge « nouvelle recrue », discret et sans aucune restriction, s'efface de lui-même au bout de quelques jours."));
    return d;
  }

  function blocEnLigne() {
    var d = document.createElement("details");
    var s = document.createElement("summary");
    s.textContent = "Le mode en ligne à venir";
    d.appendChild(s);
    d.appendChild(paragraphe("La v1 ouvrira les comptes (backend Supabase), les amis par code d'arpenteur et les alliances à cotisation. Deux règles déjà gravées : la position d'un arpenteur ne se partage jamais en continu, seul le mode Rencontre, activé volontairement, la montre à tous ses amis le temps de l'activation ; et un fragment de carte ne s'échange que s'il a été découvert ou acheté soi-même, un fragment reçu devient lié."));
    d.appendChild(paragraphe("Le pigeon voyageur portera les messages (1 à 5 jours de vol selon l'éloignement au moment de l'envoi, gratuit entre membres d'une même alliance, 10 florins sinon), et les expéditions trianguleront à plusieurs sur la carte d'alliance."));
    return d;
  }

  function remplir() {
    var corps = $("corps-alliance");
    if (!corps) return;
    while (corps.firstChild) corps.removeChild(corps.firstChild);
    MEMBRES = MEMBRES_EXEMPLE.slice();   // v0.2.72 : le retour à l'exemple restaure la distribution

    corps.appendChild(paragraphe("Le grand livre de l'alliance : qui tient quel sceau, et où chacun marche. Le mode en ligne ouvrira ici la hiérarchie de ta propre coalition ; en attendant, la Guilde montre l'exemple d'une alliance telle qu'elle la dessinera."));

    var entete = document.createElement("div");
    entete.className = "alliance-entete";
    var nom = document.createElement("strong");
    nom.textContent = ALLIANCE_EXEMPLE.nom;
    entete.appendChild(nom);
    var devise = document.createElement("span");
    devise.className = "alliance-devise";
    devise.textContent = "« " + ALLIANCE_EXEMPLE.devise + " »";
    entete.appendChild(devise);
    var meta = document.createElement("span");
    meta.className = "alliance-meta";
    meta.textContent = "Cagnotte : " + ALLIANCE_EXEMPLE.cagnotte + " florins · " + MEMBRES.length + " membres · alliance d'exemple";
    entete.appendChild(meta);
    corps.appendChild(entete);

    var defile = document.createElement("div");
    defile.id = "arbre-alliance";
    defile.className = "arbre-defile";
    var plan = document.createElement("div");
    plan.id = "arbre-plan";
    plan.className = "arbre-plan";
    defile.appendChild(plan);
    corps.appendChild(defile);

    var profil = document.createElement("div");
    profil.id = "profil-alliance";
    corps.appendChild(profil);

    corps.appendChild(blocEtages());
    corps.appendChild(blocEnLigne());

    plies = {};
    dessiner();
  }

  // ---------- v0.2.72 : la fondation réelle (design « Alliances vivantes ») ----------

  var SUPABASE_URL = "https://kmhjsptstqzoqkujmptg.supabase.co";
  // Clé publique « anon » du projet, gravée dans l'app (v0.2.65) :
  // publique par design, ce sont les règles RLS du schéma qui protègent
  // la base. Le repli de scellement reste, si le projet migre un jour.
  var CLE_ANON = "sb_publishable_I1Puj8Jr2DkZWzvSWcr-Kg_yUVqMTYf";
  var CLE_STOCKEE = "guilde-cle-supabase";
  var CDN_SUPABASE = "https://unpkg.com/@supabase/supabase-js@2";

  var PRIX_FONDATION = 200;   // florins, sur la bourse locale (arbitré le 2026-12-26 : fondation modérée)

  var etatEnLigne = { client: null, alliance: null };

  function cle() {
    if (CLE_ANON) return CLE_ANON;
    try {
      return localStorage.getItem(CLE_STOCKEE) || "";
    } catch (e) { return ""; }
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
    if (etatEnLigne.client) return Promise.resolve(etatEnLigne.client);
    var laCle = cle();
    if (!laCle) return Promise.reject(new Error("cle"));
    if (typeof navigator !== "undefined" && navigator.onLine === false) {
      return Promise.reject(new Error("hors_ligne"));
    }
    return chargerBibliotheque().then(function (sup) {
      // Le client partage la session persistée avec comptes.js et
      // voliere.js (même projet, même stockage) : auth.uid() vit.
      etatEnLigne.client = sup.createClient(SUPABASE_URL, laCle);
      return etatEnLigne.client;
    });
  }

  function sessionComptes() {
    try {
      if (window.COMPTES && typeof window.COMPTES.session === "function") {
        return window.COMPTES.session();
      }
    } catch (e) { /* comptes.js n'est pas là : mode exemple */ }
    return null;
  }

  function bourseLocale() {
    try {
      if (window.Core && window.Core.data && typeof window.Core.data.florins === "number") {
        return window.Core.data.florins;
      }
    } catch (e) { /* sans Core, pas de bourse locale à débiter */ }
    return null;
  }

  function debiterLocal(n) {
    try {
      if (window.Core && typeof window.Core.ajouterFlorins === "function") {
        window.Core.ajouterFlorins(-n);
        return true;
      }
    } catch (e) { /* sans Core, la fondation se paie d'un remerciement */ }
    return false;
  }

  // Le registre du serveur, traduit pour l'arbre : le statut de passage
  // vient du serveur (jamais où, seulement quand). Les feuilles et les
  // cotises restent l'affaire de l'exemple : la Guilde ne tient pas les
  // comptes des bourses des autres.
  function membresPourArbre(a) {
    var maSession = sessionComptes();
    var monId = maSession && maSession.user ? maSession.user.id : null;
    var sortie = [];
    var liste = (a && a.membres) || [];
    for (var i = 0; i < liste.length; i++) {
      var m = liste[i];
      var roleId = ROLES[m.role] ? m.role : "compagnon";
      var jours = m.depuis ? Math.max(0, Math.floor((Date.now() / 1000 - m.depuis) / 86400)) : null;
      sortie.push({
        id: m.id,
        nom: m.pseudo,
        role: roleId,
        rang: m.rang || "Compagnon",
        xp: m.xp || 0,
        toi: m.id === monId,
        enLigne: m.passe === "en ligne",
        statut: m.passe || "jamais vu",
        feuilles: null,
        cotises: null,
        anciennete: jours,
        roles: [ROLES[roleId].titre + (jours == null ? " (à la Guilde)" : " (" + (jours === 0 ? "aujourd'hui" : jours + " jours") + ")")]
      });
    }
    return sortie;
  }

  // Le formulaire de fondation : nom unique au monde, citation sur la
  // banderole, 200 florins sur la bourse locale. Les classes des
  // Comptes (comptes-champ, comptes-action) font le décor, le module
  // reste autonome.
  function rendreFondation(corps) {
    while (corps.firstChild) corps.removeChild(corps.firstChild);

    corps.appendChild(paragraphe(
      "Aucune alliance encore à ton nom : la Guilde te laisse fonder la tienne. " +
      "Le nom est unique au monde (premier arrivé), la citation se grave sur la banderole, " +
      "et le sceau se paie " + PRIX_FONDATION + " florins, pris sur ta bourse locale. " +
      "Tu en serais le Grand Maître : le siège le plus lourd, celui qui signe."
    ));

    var carte = document.createElement("div");
    var champNom = document.createElement("input");
    champNom.type = "text";
    champNom.className = "comptes-champ";
    champNom.placeholder = "Le nom de l'alliance (3 à 24 caractères)";
    champNom.maxLength = 24;
    var champCitation = document.createElement("input");
    champCitation.type = "text";
    champCitation.className = "comptes-champ";
    champCitation.placeholder = "Citation ou dicton (facultatif, 80 caractères au plus)";
    champCitation.maxLength = 80;
    var bouton = document.createElement("button");
    bouton.type = "button";
    bouton.className = "comptes-action";
    bouton.textContent = "Fonder l'alliance (" + PRIX_FONDATION + " florins)";
    var message = document.createElement("p");
    var bourse = bourseLocale();
    if (bourse == null) {
      message.textContent = "La Guilde ne voit pas ta bourse : ouvre le jeu, puis reviens.";
    } else {
      message.textContent = "Ta bourse : " + bourse + " florins.";
    }
    carte.appendChild(champNom);
    carte.appendChild(champCitation);
    carte.appendChild(bouton);
    carte.appendChild(message);
    corps.appendChild(carte);

    bouton.addEventListener("click", function () {
      fonder(champNom.value, champCitation.value, function (t) { message.textContent = t; });
    });
  }

  // Fonder : le nom d'abord (le serveur arbitre l'unicité, premier
  // arrivé), les 200 florins ensuite, seulement si le grand livre a
  // gravé l'alliance. Un échec de débit n'annule rien : la Guilde
  // garde la fondation offerte à qui n'a pas de bourse locale.
  function fonder(nom, citation, dire) {
    var leNom = String(nom || "").trim();
    if (leNom.length < 3 || leNom.length > 24) {
      dire("Le nom doit compter de 3 à 24 caractères.");
      return;
    }
    var laCitation = String(citation || "").trim();
    if (laCitation.length > 80) {
      dire("La citation doit compter 80 caractères au plus.");
      return;
    }
    var bourse = bourseLocale();
    if (bourse == null) {
      dire("La Guilde ne voit pas ta bourse : ouvre le jeu, puis reviens.");
      return;
    }
    if (bourse < PRIX_FONDATION) {
      dire("Ta bourse est trop légère : il te faut " + PRIX_FONDATION + " florins, tu en as " + bourse + ".");
      return;
    }
    dire("Le grand livre grave ton sceau...");
    clientSupabase().then(function (client) {
      return client.rpc("creer_alliance", { nom: leNom, citation: laCitation });
    }).then(function (rep) {
      if (rep && rep.error) throw new Error("rpc");
      var verdict = rep && rep.data;
      if (verdict === "fondee") {
        if (debiterLocal(PRIX_FONDATION)) {
          dire("L'alliance « " + leNom + " » est fondée : " + PRIX_FONDATION +
            " florins posés sur la table, tu en es le Grand Maître.");
        } else {
          dire("L'alliance « " + leNom + " » est fondée : tu en es le Grand Maître.");
        }
        charger();
      } else if (verdict === "nom_pris") {
        dire("Ce nom est déjà pris : le monde est grand, les noms uniques. Choisis-en un autre.");
      } else if (verdict === "deja_membre") {
        dire("Tu es déjà engagé dans une alliance.");
        charger();
      } else if (verdict === "nom_invalide") {
        dire("Le nom doit compter de 3 à 24 caractères.");
      } else if (verdict === "citation_invalide") {
        dire("La citation doit compter 80 caractères au plus, et sans caractères de gravure.");
      } else if (verdict === "hors_session") {
        dire("Session refermée : reprends-la aux Comptes, puis reviens.");
      } else {
        dire("Le grand livre répond : " + verdict);
      }
    }).catch(function () {
      dire("Le grand livre reste fermé (réseau ou clé) : la fondation attend.");
    });
  }

  // Charger : membre d'une alliance, l'arbre se remplit du registre
  // réel ; authentifié sans alliance, la fondation se propose ; sans
  // compte ou hors ligne, l'exemple reste en scène.
  function charger() {
    clientSupabase().then(function (client) {
      return client.rpc("mon_alliance");
    }).then(function (rep) {
      if (rep && rep.error) throw new Error("rpc");
      var a = rep && rep.data;
      if (!a) {
        etatEnLigne.alliance = null;
        var corps = $("corps-alliance");
        if (corps) rendreFondation(corps);
        return;
      }
      etatEnLigne.alliance = a;
      rendreAlliance(a);
    }).catch(function () {
      remplir();
    });
  }

  // ---------- v0.2.74 : le Comptoir de la Caisse commune ----------

  var DON_MAX = 10000;   // un don compte de 1 à 10 000 florins : la main large, sans erreur de plume

  // Le Comptoir : la Caisse de l'alliance, ses dons volontaires et le
  // journal des écritures. Jamais de retrait personnel : l'alliance
  // n'est pas une banque, un membre qui part ne récupère rien.
  function blocComptoir(a) {
    var d = document.createElement("details");
    var s = document.createElement("summary");
    s.textContent = "Le Comptoir de la Caisse commune";
    d.appendChild(s);

    var caisse = (a && typeof a.tresorerie === "number") ? a.tresorerie : 0;
    d.appendChild(paragraphe(
      "La Caisse porte " + caisse + " florins. Elle se remplit par les dons " +
      "volontaires (et bientôt les quêtes de Charges) : pas de cotisation " +
      "obligatoire, et jamais de retrait personnel, l'alliance n'est pas " +
      "une banque, un membre qui part ne récupère rien."
    ));

    var carte = document.createElement("div");
    var champDon = document.createElement("input");
    champDon.type = "number";
    champDon.className = "comptes-champ";
    champDon.placeholder = "Montant du don (1 à " + DON_MAX + " florins)";
    champDon.min = "1";
    champDon.max = String(DON_MAX);
    var boutonDon = document.createElement("button");
    boutonDon.type = "button";
    boutonDon.className = "comptes-action";
    boutonDon.textContent = "Verser à la Caisse";
    var messageDon = document.createElement("p");
    var bourse = bourseLocale();
    if (bourse == null) {
      messageDon.textContent = "La Guilde ne voit pas ta bourse : ouvre le jeu, puis reviens.";
    } else {
      messageDon.textContent = "Ta bourse : " + bourse + " florins.";
    }
    carte.appendChild(champDon);
    carte.appendChild(boutonDon);
    carte.appendChild(messageDon);
    d.appendChild(carte);

    boutonDon.addEventListener("click", function () {
      verser(champDon.value, function (t) { messageDon.textContent = t; });
    });

    // Le journal des écritures : l'Archiviste le tiendra, il se lit déjà.
    d.appendChild(paragraphe("Journal des écritures :"));
    var ecritures = (a && Array.isArray(a.ecritures)) ? a.ecritures : [];
    if (ecritures.length === 0) {
      d.appendChild(paragraphe("Aucune écriture encore : la Caisse attend son premier don."));
    } else {
      for (var i = 0; i < ecritures.length; i++) {
        var e = ecritures[i];
        var quand = e.quand ? new Date(e.quand * 1000).toLocaleDateString("fr-FR") : "—";
        d.appendChild(paragraphe(quand + " : " + e.pseudo + " a versé " + e.montant +
          " florins" + (e.libelle ? " (" + e.libelle + ")" : "") + "."));
      }
    }
    return d;
  }

  // Verser à la Caisse : le don part de la bourse LOCALE, il ne touche
  // le serveur que par le RPC, qui l'inscrit à la Caisse et au journal.
  // Le débit local ne suit que le verdict 'depose'.
  function verser(montant, dire) {
    var n = parseInt(String(montant || "").trim(), 10);
    if (!isFinite(n) || Math.floor(n) !== n || n < 1 || n > DON_MAX) {
      dire("Le don compte de 1 à " + DON_MAX + " florins.");
      return;
    }
    var bourse = bourseLocale();
    if (bourse == null) {
      dire("La Guilde ne voit pas ta bourse : ouvre le jeu, puis reviens.");
      return;
    }
    if (bourse < n) {
      dire("Ta bourse est trop légère : il te faut " + n + " florins, tu en as " + bourse + ".");
      return;
    }
    dire("La Caisse compte ton offrande...");
    clientSupabase().then(function (client) {
      return client.rpc("deposer_a_la_caisse", { montant: n });
    }).then(function (rep) {
      if (rep && rep.error) throw new Error("rpc");
      var verdict = rep && rep.data;
      if (verdict === "depose") {
        if (debiterLocal(n)) {
          dire(n + " florins déposés à la Caisse commune : le journal en garde l'écriture.");
        } else {
          dire(n + " florins déposés à la Caisse commune.");
        }
        charger();
      } else if (verdict === "pas_membre") {
        dire("Tu n'es plus inscrit dans cette alliance.");
        charger();
      } else if (verdict === "montant_invalide") {
        dire("Le don compte de 1 à " + DON_MAX + " florins.");
      } else if (verdict === "hors_session") {
        dire("Session refermée : reprends-la aux Comptes, puis reviens.");
      } else {
        dire("Le Comptoir répond : " + verdict);
      }
    }).catch(function () {
      dire("Le Comptoir reste fermé (réseau ou clé) : le don attend.");
    });
  }

  function rendreAlliance(a) {
    var corps = $("corps-alliance");
    if (!corps) return;
    while (corps.firstChild) corps.removeChild(corps.firstChild);

    MEMBRES = membresPourArbre(a);

    corps.appendChild(paragraphe(
      "L'arbre de ton alliance : qui tient quel sceau, et la dernière fois que chacun " +
      "est passé à la Guilde. Les sièges vides attendent leurs titulaires."
    ));

    var entete = document.createElement("div");
    entete.className = "alliance-entete";
    var nom = document.createElement("strong");
    nom.textContent = a.nom;
    entete.appendChild(nom);
    if (a.citation) {
      var devise = document.createElement("span");
      devise.className = "alliance-devise";
      devise.textContent = "« " + a.citation + " »";
      entete.appendChild(devise);
    }
    var meta = document.createElement("span");
    meta.className = "alliance-meta";
    var fondee = a.fondee_le ? new Date(a.fondee_le * 1000).toLocaleDateString("fr-FR") : "—";
    meta.textContent = "Niveau " + (a.niveau || 1) + " · Renommée " + (a.renommee || 0) +
      " · Caisse commune : " + (a.tresorerie || 0) + " florins · " + MEMBRES.length +
      (MEMBRES.length > 1 ? " membres" : " membre") + " · fondée le " + fondee;
    entete.appendChild(meta);
    corps.appendChild(entete);

    var defile = document.createElement("div");
    defile.id = "arbre-alliance";
    defile.className = "arbre-defile";
    var plan = document.createElement("div");
    plan.id = "arbre-plan";
    plan.className = "arbre-plan";
    defile.appendChild(plan);
    corps.appendChild(defile);

    var profil = document.createElement("div");
    profil.id = "profil-alliance";
    corps.appendChild(profil);

    corps.appendChild(blocComptoir(a));   // v0.2.74 : dons volontaires et journal des écritures
    corps.appendChild(blocEtages());
    corps.appendChild(paragraphe(
      "Le Registre des Charges ouvrira les quêtes de chacun, du Compagnon au Grand " +
      "Maître, et les dépenses collectives viendront au Comptoir : les briques suivantes de la v1."
    ));

    plies = {};
    dessiner();
  }

  // Ouvre le volet : la même mécanique que les autres volets, en
  // autonome (le module ne dépend ni de Core ni de Commissions).
  function ouvrir() {
    var volets = document.querySelectorAll(".volet");
    for (var i = 0; i < volets.length; i++) volets[i].classList.add("cache");
    if ($("voile")) $("voile").classList.remove("cache");
    if ($("volet-alliance")) {
      $("volet-alliance").classList.remove("cache");
      // v0.2.72 : le volet suit la session — membre ou fondateur, il
      // montre la vraie alliance ; sans compte, l'exemple reste.
      if (sessionComptes()) charger();
      else dessiner();
    }
  }

  function demarrer() {
    remplir();
    // v0.2.66 : le bouton « 🛡 Alliance » de la barre déploie désormais
    // la roue des options du mode en ligne (roue.js) ; ce module ne le
    // câble plus. Le volet s'ouvre par window.ALLIANCE.ouvrir(), que la
    // roue appelle sur son rayon « Alliance ».
    // v0.2.72 : si une session vit déjà (restaurée aux Comptes), le
    // volet se remplit de la vraie alliance dès le départ.
    if (sessionComptes()) charger();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", demarrer);
  } else {
    demarrer();
  }

  window.ALLIANCE = {
    ouvrir: ouvrir,
    redessiner: dessiner,
    membres: function () { return MEMBRES.slice(); },
    roles: function () { return ROLES; },
    plis: function () { return plies; },
    rafraichir: charger,                                     // v0.2.72 : après un changement côté serveur
    alliance: function () { return etatEnLigne.alliance; }    // v0.2.72 : la vraie alliance, ou null
  };
})();
