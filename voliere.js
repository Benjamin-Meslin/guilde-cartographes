/* Volière de la Guilde : les pigeons voyageurs (v0.2.67), brique n° 4
   du mode en ligne. Deux volières, comme arbitré avec Benjamin : la
   volière des AMIS (pigeons entre arpenteurs liés, 10 florins le
   message, pris sur la bourse locale) et la volière de l'ALLIANCE
   (les pigeons y volent GRATUITS entre membres d'une même alliance,
   depuis la v0.2.80).
   Le pigeon porte un message (500 caractères au plus) et un colis
   FACULTATIF : des florins ou un objet du sac, jamais les deux. Son
   temps de vol, 1 à 5 jours, se juge entre les DEUX DERNIÈRES ADRESSES
   DÉCLARÉES (v0.2.78, arbitré par Benjamin le 2026-12-27 : le temps de
   trajet à vol d'oiseau se calcule « par rapport à la dernière adresse
   enregistrée ») : le pigeon part du perchoir de l'expéditeur et vole
   vers celui du destinataire, la position vivante ne quitte plus
   l'appareil (exception unique et assumée au principe « aucune position
   en base », arbitrée par Benjamin le 2026-12-26, jamais le trajet,
   jamais l'historique, jamais de lecture publique). Sans perchoir
   connu d'un côté ou de l'autre, trois jours de vol au jugé.
   v0.2.80 : les deux volières se SÉPARENT (demande de Benjamin du
   2026-12-27 : « un onglet volière pour les amis et un onglet
   volière pour l'alliance, pas que la volière pour les deux soit
   dans alliance »). La volière des AMIS quitte la roue de
   l'Alliance : elle vit désormais avec les amis, bouton « 🕊
   Volière » de la colonne Guilde, qui ouvre le volet sur l'onglet
   des amis. Le rayon 🕊 de la roue n'ouvre plus que la VOLIÈRE DE
   L'ALLIANCE, et elle devient RÉELLE : les membres de l'alliance
   (mon_alliance) y sont destinataires, les pigeons y volent
   GRATUITS (aucun péage, jamais, la règle convenue), le colis reste
   permis, et les pigeons reçus et envoyés se lisent sous les deux
   onglets (ils sont partagés : même table, même perchoir).
   v0.2.82 : la volière NICHE dans les volets (demande de Benjamin du
   2026-12-27 : « il faut une volière dans l'onglet ami et une
   volière dans l'onglet alliance »). Fin du volet autonome et du
   bouton « 🕊 Volière » de la colonne Guilde : le bloc replié « La
   volière des amis » vit sous le carnet du volet 🤝 Amis
   (VOLIERE.blocAmis), le bloc « La volière de l'alliance » vit dans
   le volet 🛡 Alliance, entre l'arbre et le Comptoir
   (VOLIERE.blocAlliance). Chaque bloc porte ses champs et son
   message sous son préfixe (voliere-amis-*, voliere-alliance-*), et
   repeint son hôte à chaque synchronisation. Le rayon 🕊 de la roue
   reste, comme RACCOURCI (arbitré avec Benjamin) :
   VOLIERE.ouvrirAlliance pose un drapeau, ouvre le volet Alliance,
   et le bloc volière y arrive déplié, une fois.
   Module autonome comme les Comptes et les Amis : même projet Supabase,
   même clé publique gravée, bibliothèque chargée à la demande, tout
   l'arbitrage tranché côté serveur par les RPC du schéma
   (poser_perchoir, envoyer_pigeon, mes_pigeons, lire_pigeon). Le sac
   et la bourse restent locaux : le pigeon n'emporte que le colis
   déclaré, la Guilde ne tient pas les comptes des bourses. */
(function () {
  "use strict";

  function $(id) { return document.getElementById(id); }

  // ---------- Réglages du projet (mêmes que comptes.js et amis.js) ----------

  var SUPABASE_URL = "https://kmhjsptstqzoqkujmptg.supabase.co";
  // Clé publique « anon » du projet, gravée dans l'app (v0.2.65) :
  // publique par design, ce sont les règles RLS du schéma qui protègent
  // la base. Le repli de scellement reste, si le projet migre un jour.
  var CLE_ANON = "sb_publishable_I1Puj8Jr2DkZWzvSWcr-Kg_yUVqMTYf";
  var CLE_STOCKEE = "guilde-cle-supabase";
  var CDN_SUPABASE = "https://unpkg.com/@supabase/supabase-js@2";

  var PRIX_PIGEON = 10;   // florins, sur la bourse locale (GRATUIT dans la volière de l'alliance)
  var TAILLE_MESSAGE = 500;
  var JOURS_SANS_PERCHOIR = 3; // miroir du schéma : trois jours au jugé

  var etat = { client: null, session: null, amis: null, pigeons: null, alliance: null,
    blocs: [], deplierAlliance: false, charge: false, erreur: null };

  // ---------- Clé ----------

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

  // ---------- La bibliothèque supabase-js, chargée à la demande ----------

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

  // ---------- Le jeu, côté Guilde : bourse, sac, position ----------

  function bourse() {
    try {
      if (window.Core && window.Core.data && typeof window.Core.data.florins === "number") {
        return window.Core.data.florins;
      }
    } catch (e) { /* sans Core, pas de bourse locale à débiter */ }
    return null;
  }

  function debiter(n) {
    try {
      if (window.Core && typeof window.Core.ajouterFlorins === "function") {
        window.Core.ajouterFlorins(-n);
        return true;
      }
    } catch (e) { /* sans Core, le vol se paie d'un remerciement */ }
    return false;
  }

  function positionLocale() {
    try {
      if (window.Core && typeof window.Core.position === "function") {
        var p = window.Core.position();
        if (p && typeof p[0] === "number" && typeof p[1] === "number") {
          return { lon: p[0], lat: p[1] }; // le jeu parle GeoJSON : [lon, lat]
        }
      }
    } catch (e) { /* sans position, le pigeon vole au jugé */ }
    return null;
  }

  function typesDuSac() {
    try {
      if (window.Commissions && typeof window.Commissions.sacPourVoliere === "function") {
        return window.Commissions.sacPourVoliere();
      }
    } catch (e) { /* sans sac, pas de colis d'objet */ }
    return [];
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

  function champTexte(id, libelle) {
    var bloc = document.createElement("label");
    bloc.className = "comptes-champ";
    bloc.setAttribute("for", id);
    bloc.textContent = libelle;
    var input = document.createElement("input");
    input.id = id;
    input.type = "text";
    input.setAttribute("autocomplete", "off");
    bloc.appendChild(input);
    return bloc;
  }

  function champMessage(id, libelle) {
    var bloc = document.createElement("label");
    bloc.className = "comptes-champ";
    bloc.setAttribute("for", id);
    bloc.textContent = libelle;
    var zone = document.createElement("textarea");
    zone.id = id;
    zone.rows = 3;
    zone.setAttribute("maxlength", String(TAILLE_MESSAGE));
    bloc.appendChild(zone);
    return bloc;
  }

  function champChoix(id, libelle, options) {
    var bloc = document.createElement("label");
    bloc.className = "comptes-champ";
    bloc.setAttribute("for", id);
    bloc.textContent = libelle;
    var choix = document.createElement("select");
    choix.id = id;
    for (var i = 0; i < options.length; i++) {
      var opt = document.createElement("option");
      opt.value = options[i].valeur;
      opt.textContent = options[i].libelle;
      choix.appendChild(opt);
    }
    bloc.appendChild(choix);
    return bloc;
  }

  function bouton(texte, action) {
    var b = document.createElement("button");
    b.type = "button";
    b.className = "comptes-action";
    b.textContent = texte;
    b.addEventListener("click", action);
    return b;
  }

  // v0.2.82 : plus de zone de message unique : chaque bloc niché porte
  // la sienne, sous son préfixe. dire(t) résout l'élément COURANT au
  // moment de l'appel : si la synchronisation a repeint le bloc entre-
  // temps, le message tombe dans la zone neuve, jamais dans une zone
  // détachée du volet.
  function faireDire(prefixe) {
    return function (t) {
      var z = $(prefixe + "message");
      if (z) z.textContent = t;
    };
  }

  function valeur(id) {
    var el = $(id);
    return el ? String(el.value || "") : "";
  }

  function erreurTexte(e) {
    if (!e) return "La Guilde rencontre un obstacle inconnu.";
    if (e.message === "cle") return "La clé publique du projet manque : scelle-la d'abord.";
    if (e.message === "hors_ligne") return "Hors ligne : la volière attend le retour du réseau.";
    if (e.message === "bibliotheque") return "La bibliothèque Supabase n'a pu être chargée : le réseau se dérobe.";
    return "La Guilde rencontre un obstacle : " + String(e && e.message ? e.message : e);
  }

  function joursRestants(arrivee) {
    var t = new Date(arrivee).getTime();
    if (isNaN(t)) return 0;
    return Math.max(0, Math.ceil((t - Date.now()) / 86400000));
  }

  function arrive(t) {
    var temps = new Date(t).getTime();
    return !isNaN(temps) && temps <= Date.now();
  }

  // ---------- Les faces propres à un bloc ----------
  // (hors ligne, clé manquante, session refermée : elles restent
  // atteignables si le réseau ou la session meurt pendant qu'un bloc
  // est déjà niché dans son volet)

  function rendreHorsLigne(corps) {
    var c = carte();
    c.appendChild(titre("Hors ligne"));
    c.appendChild(paragraphe("La volière attend le retour du réseau : les pigeons dorment sur leur perchoir. L'exploration, elle, continue sans rien perdre."));
    corps.appendChild(c);
  }

  function rendreCle(corps, prefixe, dire) {
    var c = carte();
    c.appendChild(titre("Sceller la clé publique"));
    c.appendChild(paragraphe("Ouvre le projet Supabase de la Guilde, Settings puis API : copie la clé « anon public ». C'est une clé publique par design (ce sont les règles RLS du schéma supabase-schema.sql qui protègent la base), elle peut vivre sur ton appareil."));
    var bloc = champTexte(prefixe + "cle", "Clé publique (anon)");
    c.appendChild(bloc);
    c.appendChild(bouton("Sceller cette clé", function () {
      var v = valeur(prefixe + "cle");
      if (!v) { dire("Colle d'abord la clé publique, arpenteur."); return; }
      configurer(v);
      synchroniser().then(function () {
        dire("Clé scellée sur ton appareil.");
        return null;
      });
    }));
    corps.appendChild(c);
  }

  function rendreSansSession(corps) {
    var c = carte();
    c.appendChild(titre("Prends rang dans la Guilde"));
    c.appendChild(paragraphe("Les pigeons ne volent qu'entre arpenteurs inscrits : ouvre un compte d'arpenteur (ou reprends ta session), puis reviens à la volière."));
    c.appendChild(bouton("Ouvrir les comptes", function () {
      if (window.COMPTES && typeof window.COMPTES.ouvrir === "function") {
        window.COMPTES.ouvrir();
      }
    }));
    corps.appendChild(c);
  }

  function rendreEnAttente(corps) {
    var c = carte();
    c.appendChild(titre("La volière ouvre ses cages..."));
    corps.appendChild(c);
  }

  function rendreErreur(corps, e) {
    var c = carte();
    c.appendChild(titre("La volière hésite"));
    c.appendChild(paragraphe(erreurTexte(e)));
    corps.appendChild(c);
  }

  // ---------- Les blocs nichés (v0.2.82) ----------
  // Chaque volière vit dans SON volet : le bloc des amis sous le
  // carnet du volet 🤝 Amis, le bloc de l'alliance dans le volet
  // 🛡 Alliance. Un bloc = un details replié : summary, zone de
  // message (id préfixé), puis les cartes. Les repeints reconstruisent
  // tout le bloc : seuls les champs au préfixe du bloc vivent dans le
  // DOM (les deux blocs peuvent coexister).

  function blocAmis() {
    var d = document.createElement("details");
    d.id = "voliere-amis";
    d.className = "voliere-bloc";
    garderBloc(d);
    peindreAmis(d);
    synchroniser();
    return d;
  }

  function blocAlliance() {
    var d = document.createElement("details");
    d.id = "voliere-alliance";
    d.className = "voliere-bloc";
    // le rayon 🕊 de la roue est un raccourci : le drapeau posé par
    // ouvrirAlliance() fait arriver ce bloc DÉPLIÉ, une fois.
    if (etat.deplierAlliance) {
      d.open = true;
      etat.deplierAlliance = false;
      if (typeof d.scrollIntoView === "function") d.scrollIntoView();
    }
    garderBloc(d);
    peindreAlliance(d);
    synchroniser();
    return d;
  }

  // Un seul bloc vivant par volière : quand son volet se repeint, le
  // bloc précédent (détaché) cède sa place au dernier niché.
  function garderBloc(d) {
    var restants = [];
    for (var i = 0; i < etat.blocs.length; i++) {
      if (etat.blocs[i].id !== d.id) restants.push(etat.blocs[i]);
    }
    restants.push(d);
    etat.blocs = restants;
  }

  function peindreLesBlocs() {
    for (var i = 0; i < etat.blocs.length; i++) {
      if (etat.blocs[i].id === "voliere-amis") peindreAmis(etat.blocs[i]);
      else if (etat.blocs[i].id === "voliere-alliance") peindreAlliance(etat.blocs[i]);
    }
  }

  function peindreAmis(d) {
    var dire = faireDire("voliere-amis-");
    d.textContent = "";
    var s = document.createElement("summary");
    s.textContent = "La volière des amis";
    d.appendChild(s);
    var zone = document.createElement("p");
    zone.id = "voliere-amis-message";
    zone.className = "comptes-message";
    zone.setAttribute("role", "status");
    d.appendChild(zone);
    if (typeof navigator !== "undefined" && navigator.onLine === false) {
      rendreHorsLigne(d);
      return;
    }
    if (etat.erreur) { rendreErreur(d, etat.erreur); return; }
    if (!cle()) { rendreCle(d, "voliere-amis-", dire); return; }
    if (!etat.charge) { rendreEnAttente(d); return; }
    if (!etat.session) { rendreSansSession(d); return; }
    rendreFormulaireAmis(d, dire);
    rendrePigeons(d, dire);
  }

  function peindreAlliance(d) {
    var dire = faireDire("voliere-alliance-");
    d.textContent = "";
    var s = document.createElement("summary");
    s.textContent = "La volière de l'alliance";
    d.appendChild(s);
    var zone = document.createElement("p");
    zone.id = "voliere-alliance-message";
    zone.className = "comptes-message";
    zone.setAttribute("role", "status");
    d.appendChild(zone);
    if (typeof navigator !== "undefined" && navigator.onLine === false) {
      rendreHorsLigne(d);
      return;
    }
    if (etat.erreur) { rendreErreur(d, etat.erreur); return; }
    if (!cle()) { rendreCle(d, "voliere-alliance-", dire); return; }
    if (!etat.charge) { rendreEnAttente(d); return; }
    if (!etat.session) { rendreSansSession(d); return; }
    rendreFormulaireAlliance(d, dire);
    rendrePigeons(d, dire);
  }

  // ---------- La volière des amis : lâcher, recevoir, suivre ----------

  function rendreFormulaireAmis(corps, dire) {
    var amis = (etat.amis || []).filter(function (l) { return l.statut === "accepte"; });

    // Lâcher un pigeon.
    var c1 = carte();
    c1.appendChild(titre("Lâcher un pigeon"));
    if (amis.length === 0) {
      c1.appendChild(paragraphe("Ton carnet d'amis est vide : lie-toi d'amitié par code (volet 🤝 Amis) pour échanger des pigeons."));
    } else {
      var options = amis.map(function (l) {
        return { valeur: l.id, libelle: l.pseudo + " (" + l.code_arpenteur + ")" };
      });
      c1.appendChild(champChoix("voliere-amis-ami", "Destinataire", options));
      c1.appendChild(champMessage("voliere-amis-texte", "Message (500 caractères au plus)"));
      c1.appendChild(champTexte("voliere-amis-florins", "Joindre des florins (facultatif)"));
      var types = typesDuSac();
      var optionsObjet = [{ valeur: "", libelle: "aucun objet" }].concat(
        types.map(function (t) {
          return { valeur: t.nom, libelle: t.nom + " " + t.emoji + " (" + t.valeur + " fl)" };
        })
      );
      c1.appendChild(champChoix("voliere-amis-objet", "Joindre un objet du sac (facultatif)", optionsObjet));
      c1.appendChild(paragraphe("Le pigeon coûte " + PRIX_PIGEON + " fl, pris sur ta bourse locale" +
        (bourse() === null ? "" : " (tu portes " + bourse() + " fl)") +
        ". Entre membres d'une même alliance, il vole GRATUIT : c'est la volière de l'alliance, dans le volet 🛡 Alliance."));
      c1.appendChild(bouton("Lâcher le pigeon", function () { envoyer("voliere-amis-", false, dire); }));
    }
    corps.appendChild(c1);
  }

  // v0.2.80 : les pigeons reçus et envoyés sont PARTAGÉS par les deux
  // volières (même table, même perchoir) : ils se peignent dans les
  // DEUX blocs nichés, quel que soit le volet ouvert.
  function rendrePigeons(corps, dire) {
    // Les pigeons reçus : arrivés se lisent, en vol se devinent.
    var c2 = carte();
    c2.appendChild(titre("Pigeons reçus"));
    var recus = (etat.pigeons || []).filter(function (p) { return p.sens === "recu"; });
    if (recus.length === 0) {
      c2.appendChild(paragraphe("Aucun pigeon au perchoir pour l'heure."));
    } else {
      for (var i = 0; i < recus.length; i++) {
        c2.appendChild(peindrePigeon(recus[i], true, dire));
      }
    }
    corps.appendChild(c2);

    // Les pigeons envoyés : on suit leur vol.
    var c3 = carte();
    c3.appendChild(titre("Pigeons envoyés"));
    var envoyes = (etat.pigeons || []).filter(function (p) { return p.sens === "envoye"; });
    if (envoyes.length === 0) {
      c3.appendChild(paragraphe("Aucun pigeon en vol de ton côté."));
    } else {
      for (var j = 0; j < envoyes.length; j++) {
        c3.appendChild(peindrePigeon(envoyes[j], false, dire));
      }
    }
    corps.appendChild(c3);
  }

  function peindrePigeon(p, recu, dire) {
    var ligne = document.createElement("div");
    ligne.className = "voliere-pigeon";
    var entete = document.createElement("div");
    entete.className = "voliere-entete";
    var qui = document.createElement("strong");
    qui.textContent = (recu ? "de " : "vers ") + p.pseudo + " (" + p.code_arpenteur + ")";
    entete.appendChild(qui);
    ligne.appendChild(entete);

    if (!arrive(p.arrive_le)) {
      var vol = document.createElement("p");
      var jours = joursRestants(p.arrive_le);
      vol.textContent = "en vol : arrive dans " + (jours > 0 ? jours : 1) + " jour" + ((jours > 1 || jours === 0) ? "s" : "");
      ligne.appendChild(vol);
      return ligne; // le sceau reste fermé : ni message, ni colis
    }

    ligne.classList.add("voliere-arrive");
    var texte = document.createElement("p");
    texte.textContent = "\"" + p.texte + "\"";
    ligne.appendChild(texte);

    var colis = p.colis;
    if (colis && colis.type === "florins") {
      ligne.appendChild(paragraphe("colis : " + colis.montant + " fl" + (p.lu ? " (pris)" : "")));
    } else if (colis && colis.type === "objet") {
      ligne.appendChild(paragraphe("colis : " + colis.nom + " " + (colis.emoji || "") + (p.lu ? " (pris)" : "")));
    }
    if (recu && colis && !p.lu) {
      ligne.appendChild(bouton("Prendre le colis", function () { prendreColis(p, dire); }));
    }
    return ligne;
  }

  // ---------- La volière de l'alliance : la volière réelle (v0.2.80) ----------

  function rendreFormulaireAlliance(corps, dire) {
    var c1 = carte();
    c1.appendChild(titre("La volière de l'alliance"));
    var a = etat.alliance;
    if (!a || !Array.isArray(a.membres) || a.membres.length === 0) {
      c1.appendChild(paragraphe(
        "Tu n'as pas encore d'alliance : fonde-la (volet 🛡 Alliance) ou attends qu'on t'y nomme, " +
        "et ses membres peupleront cette volière."
      ));
      corps.appendChild(c1);
      return;
    }
    var maSession = etat.session;
    var monId = maSession && maSession.user ? maSession.user.id : null;
    var membres = a.membres.filter(function (m) { return m.id !== monId; });
    if (membres.length === 0) {
      c1.appendChild(paragraphe(
        "Tu es seul dans ton alliance pour l'heure : les pigeons attendent d'autres sceaux."
      ));
      corps.appendChild(c1);
      return;
    }
    c1.appendChild(paragraphe(
      "Les pigeons volent GRATUITS entre membres de l'alliance, c'est la règle convenue : " +
      "aucun péage, jamais. Le colis reste permis (des florins ou un objet du sac)."
    ));
    var options = membres.map(function (m) {
      return { valeur: m.id, libelle: m.pseudo + " (" + (m.rang || "Compagnon") + ")" };
    });
    c1.appendChild(champChoix("voliere-alliance-ami", "Destinataire", options));
    c1.appendChild(champMessage("voliere-alliance-texte", "Message (500 caractères au plus)"));
    c1.appendChild(champTexte("voliere-alliance-florins", "Joindre des florins (facultatif)"));
    var types = typesDuSac();
    var optionsObjet = [{ valeur: "", libelle: "aucun objet" }].concat(
      types.map(function (t) {
        return { valeur: t.nom, libelle: t.nom + " " + t.emoji + " (" + t.valeur + " fl)" };
      })
    );
    c1.appendChild(champChoix("voliere-alliance-objet", "Joindre un objet du sac (facultatif)", optionsObjet));
    c1.appendChild(bouton("Lâcher le pigeon", function () { envoyer("voliere-alliance-", true, dire); }));
    corps.appendChild(c1);
  }

  // ---------- La synchronisation (v0.2.82) ----------
  // synchroniser : repeint les blocs nichés, pose le perchoir, va
  // chercher amis, pigeons et alliance, puis repeint encore. La
  // chaîne est RENDUE : les messages de l'appelant (pigeon lâché,
  // colis pris, clé scellée) se posent APRÈS le rechargement, dans la
  // zone de message du bloc repeint.

  function synchroniser() {
    etat.erreur = null;
    peindreLesBlocs();
    if (typeof navigator !== "undefined" && navigator.onLine === false) {
      return Promise.resolve(null);
    }
    if (!cle()) return Promise.resolve(null);
    return clientSupabase().then(function (c) {
      return c.auth.getSession().then(function (rep) {
        etat.session = rep && rep.data && rep.data.session ? rep.data.session : null;
        if (!etat.session) {
          etat.amis = null;
          etat.pigeons = null;
          etat.alliance = null;
          etat.charge = true;
          peindreLesBlocs();
          return null;
        }
        // Poser son perchoir : l'adresse du dernier séjour, pour que les
        // pigeons des amis sachent où voler (exception arbitrée, voir
        // l'en-tête : jamais le trajet, jamais l'historique).
        var pose = Promise.resolve(null);
        var pos = positionLocale();
        if (pos) {
          pose = c.rpc("poser_perchoir", { latitude: pos.lat, longitude: pos.lon })
            .then(function () { return null; })
            .catch(function () { return null; }); // le perchoir reste le dernier connu
        }
        return pose.then(function () {
          return chargerDonnees(c).then(function () {
            etat.charge = true;
            peindreLesBlocs();
            return null;
          });
        });
      });
    }).catch(function (e) {
      etat.erreur = e;
      etat.charge = true;
      peindreLesBlocs();
      return null;
    });
  }

  function chargerDonnees(c) {
    return c.rpc("mes_amis").then(function (rep) {
      if (rep && rep.error) throw rep.error;
      etat.amis = (rep && rep.data) || [];
      return c.rpc("mes_pigeons");
    }).then(function (rep) {
      if (rep && rep.error) throw rep.error;
      etat.pigeons = (rep && rep.data) || [];
      // v0.2.80 : la volière de l'alliance devient réelle, elle charge
      // l'alliance à chaque passage (membres destinataires, gratuit).
      return c.rpc("mon_alliance");
    }).then(function (rep) {
      if (rep && rep.error) throw rep.error;
      etat.alliance = rep && rep.data ? rep.data : null;
      return null;
    });
  }

  // ---------- Lâcher un pigeon ----------
  // envoyer(prefixe, gratuit, dire) : le bloc appelant passe son
  // préfixe de champs, son régime de péage (GRATUIT dans la volière
  // de l'alliance, v0.2.80) et sa fonction dire.

  function envoyer(prefixe, gratuit, dire) {
    var idAmi = valeur(prefixe + "ami");
    var texte = valeur(prefixe + "texte").trim();
    var montant = parseInt(valeur(prefixe + "florins"), 10) || 0;
    var nomObjet = valeur(prefixe + "objet");
    // la volière de l'alliance ne connaît pas le péage : le prix ne
    // vit que dans la volière des amis (le serveur, lui, accepte amis
    // ET membres de l'alliance, la gratuité reste côté client).
    var prix = gratuit ? 0 : PRIX_PIGEON;

    if (!idAmi) { dire("Choisis d'abord un destinataire."); return; }
    if (!texte) { dire("Un pigeon sans message ne sait pas où se poser : écris-lui quelques mots."); return; }
    if (texte.length > TAILLE_MESSAGE) { dire("Le message se borne à " + TAILLE_MESSAGE + " caractères."); return; }
    if (montant < 0) { dire("Le colis de florins ne se remplit pas de dettes."); return; }
    if (montant > 0 && nomObjet) { dire("Un seul colis par pigeon : des florins OU un objet, pas les deux."); return; }

    var laBourse = bourse();
    if (laBourse !== null && laBourse < prix + montant) {
      dire("Ta bourse est trop légère : " +
        (prix > 0
          ? "le pigeon coûte " + prix + " fl" + (montant > 0 ? ", plus les " + montant + " fl du colis" : "")
          : "les " + montant + " fl du colis ne tiennent pas") + ".");
      return;
    }

    var colis = null;
    var objetPris = null;
    if (montant > 0) {
      colis = { type: "florins", montant: montant };
    } else if (nomObjet) {
      if (!window.Commissions || typeof window.Commissions.prendrePourVoliere !== "function") {
        dire("Le sac ne répond pas : impossible de joindre l'objet.");
        return;
      }
      objetPris = window.Commissions.prendrePourVoliere(nomObjet);
      if (!objetPris) {
        dire("L'objet a quitté le sac entre-temps : choisis-en un autre.");
        return;
      }
      colis = { type: "objet", nom: objetPris.nom, emoji: objetPris.emoji, valeur: objetPris.valeur };
    }

    // v0.2.78 : le vol se juge entre les DEUX perchoirs (les dernières
    // adresses déclarées) : la position vivante ne part plus avec la
    // demande, le serveur relit le perchoir de chacun.
    dire("Le pigeon prend son envol...");
    clientSupabase().then(function (c) {
      return c.rpc("envoyer_pigeon", {
        destinataire: idAmi,
        texte: texte,
        colis: colis
      }).then(function (rep) {
        if (rep && rep.error) throw rep.error;
        var verdict = rep && rep.data ? rep.data : "";
        var restaure = function () {
          // le vol a échoué : l'objet retourne au sac
          if (objetPris && window.Commissions && typeof window.Commissions.recevoirPourVoliere === "function") {
            window.Commissions.recevoirPourVoliere(objetPris);
          }
        };
        if (verdict.indexOf("envoye_") === 0) {
          var jours = parseInt(verdict.substring(7), 10) || JOURS_SANS_PERCHOIR;
          // les florins ne quittent la bourse QUE si le vol part, et
          // jamais dans la volière de l'alliance : aucun péage, jamais
          var du = prix + (montant > 0 ? montant : 0);
          if (du > 0) debiter(du);
          return synchroniser().then(function () {
            dire("Le pigeon s'envole : il atteindra son destinataire dans " + jours + " jour" + (jours > 1 ? "s" : "") + ".");
            return null;
          });
        }
        if (verdict === "pas_ami") { restaure(); dire("Ce destinataire n'est plus lié à toi (ami ou membre de ton alliance) : le pigeon refuse le vol."); return null; }
        if (verdict === "soi_meme") { restaure(); dire("C'est ton propre perchoir : on ne s'envoie pas de pigeon à soi-même."); return null; }
        if (verdict === "inconnu") { restaure(); dire("Ce destinataire est inconnu du grand livre."); return null; }
        if (verdict === "texte_vide") { restaure(); dire("Le message s'est perdu en route : réécris-le."); return null; }
        if (verdict === "hors_session") { restaure(); dire("Session refermée : reprends-la aux Comptes, puis reviens."); return null; }
        restaure();
        dire("La Guilde hésite sur ce verdict : " + (verdict || "silence du grand livre") + ".");
        return null;
      });
    }).catch(function (e) {
      if (objetPris && window.Commissions && typeof window.Commissions.recevoirPourVoliere === "function") {
        window.Commissions.recevoirPourVoliere(objetPris); // l'objet retourne au sac
      }
      dire(erreurTexte(e));
    });
  }

  // ---------- Prendre le colis d'un pigeon arrivé ----------

  function prendreColis(p, dire) {
    var colis = p.colis;
    if (!colis) return;
    if (colis.type === "florins") {
      var montant = parseInt(colis.montant, 10) || 0;
      if (montant <= 0) { dire("Le colis est vide : la Guilde s'excuse."); return; }
      dire("Le colis s'ouvre...");
      clientSupabase().then(function (c) {
        return c.rpc("lire_pigeon", { id_pigeon: p.id }).then(function (rep) {
          if (rep && rep.error) throw rep.error;
          var verdict = rep && rep.data ? rep.data : "";
          if (verdict !== "lu") {
            dire(verdict === "introuvable" ? "Ce pigeon n'est plus sur le perchoir." : "La Guilde hésite sur ce verdict : " + (verdict || "silence") + ".");
            return null;
          }
          try {
            if (window.Core && typeof window.Core.ajouterFlorins === "function") {
              window.Core.ajouterFlorins(montant);
            }
          } catch (e) { /* sans Core, les florins restent une promesse */ }
          return synchroniser().then(function () {
            dire("+" + montant + " fl : le pigeon livre !");
            return null;
          });
        });
      }).catch(function (e) { dire(erreurTexte(e)); });
      return;
    }
    if (colis.type === "objet") {
      if (!window.Commissions || typeof window.Commissions.recevoirPourVoliere !== "function") {
        dire("Le sac ne répond pas : le colis attendra ton retour.");
        return;
      }
      var depose = window.Commissions.recevoirPourVoliere({ nom: colis.nom, emoji: colis.emoji, valeur: colis.valeur });
      if (!depose) {
        dire("Ton sac est plein : vide-le (vends, ou étends-le chez Capucine), puis prends le colis.");
        return;
      }
      dire("Le colis s'ouvre...");
      clientSupabase().then(function (c) {
        return c.rpc("lire_pigeon", { id_pigeon: p.id }).then(function (rep) {
          if (rep && rep.error) throw rep.error;
          return synchroniser().then(function () {
            dire("L'objet rejoint ton sac : le pigeon repart.");
            return null;
          });
        });
      }).catch(function (e) { dire(erreurTexte(e)); });
      return;
    }
  }

  // ---------- Le raccourci du rayon 🕊 (v0.2.82) ----------
  // La volière niche dans le volet Alliance : le rayon de la roue reste
  // un RACCOURCI (arbitré avec Benjamin). Il pose un drapeau, ouvre le
  // volet Alliance, et le bloc volière y arrive DÉPLIÉ, une fois.

  function ouvrirAlliance() {
    etat.deplierAlliance = true;
    if (window.ALLIANCE && typeof window.ALLIANCE.ouvrir === "function") {
      window.ALLIANCE.ouvrir();
    }
  }

  window.VOLIERE = {
    blocAmis: blocAmis,
    blocAlliance: blocAlliance,
    ouvrirAlliance: ouvrirAlliance,
    synchroniser: synchroniser,
    rafraichir: synchroniser, // l'ancien nom reste, pour les habitudes
    configurer: configurer,
    session: function () { return etat.session; },
    pigeons: function () { return etat.pigeons; },
    url: function () { return SUPABASE_URL; }
  };
})();
