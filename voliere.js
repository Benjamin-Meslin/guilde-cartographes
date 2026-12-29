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
   v0.2.88 : le MARCHÉ DES ARPENTEURS (demande de Benjamin du 2026-12-27 :
   « les échanges et vente entre amis », arbitrée : troc ET vente, par
   pigeon OU de la main à la main). Il vit dans la volière des amis,
   sous le formulaire des pigeons : une proposition scellée cède un
   objet OU des florins (jamais rien, jamais plus de 10 000 fl) contre
   un objet OU des florins. Le scellé emprunte les gestes du sac v0.2.67
   (prendrePourVoliere/recevoirPourVoliere) : ce qui est cédé quitte le
   sac et la bourse à la proposition, il revient si l'ami refuse, si
   l'offreur annule, ou si la proposition expire (15 minutes la main
   tendue pour le direct, 7 jours pour le pigeon porteur). Le pigeon
   porteur se paie PRIX_PIGEON comme tout pigeon d'ami ; le direct est
   GRATUIT mais borné : l'acceptation se juge à 250 m entre la position
   de l'offreur au scellé et celle du destinataire au moment de dire
   oui (la position ne survit jamais à l'échange côté serveur, elle
   est effacée à toute résolution). Les résolutions s'appliquent UNE
   SEULE FOIS par un registre localStorage (gc-marche-appliques).
   Module autonome comme les Comptes et les Amis : même projet Supabase,
   même clé publique gravée, bibliothèque chargée à la demande, tout
   l'arbitrage tranché côté serveur par les RPC du schéma
   (poser_perchoir, envoyer_pigeon, mes_pigeons, lire_pigeon). Le sac
   et la bourse restent locaux : le pigeon n'emporte que le colis
   déclaré, la Guilde ne tient pas les comptes des bourses.
   v0.2.96 : LE MARCHÉ FRAPPE EN TEMPS RÉEL (rapport de Benjamin du
   2026-12-27 : « le marché à proximité doit être automatique pas au
   bout de 15 min (on est juste à côté) », arbitré : « l'ami clique
   Accepter mais le voit en temps réel »). Le manque : une proposition
   directe n'était visible que si le destinataire rouvrait lui-même
   sa volière, et la conclusion ne revenait à l'offreur qu'au prochain
   passage : les deux à côté, rien ne bougeait, la main tendue
   expirait. Remède : le patron de la Rencontre (v0.2.89) se réutilise
   tel quel, chacun diffuse sur SON canal privé « rencontre:<uuid> »,
   les amis acceptés écoutent les canaux des uns des autres, les
   policies déjà en place couvrent le broadcast : AUCUN geste SQL, la
   position ne quitte jamais l'appareil, le payload ne porte RIEN
   (chaque camp relit ses propres échanges par mes_echanges). Le
   scellé prévient l'ami (« marche »), la réponse prévient l'offreur
   (« marche_vue ») ; l'écoute démarre avec la volière vivante et le
   temps réel est un BONUS : sans lui, la volière vit comme avant.
   v0.2.99 : LE CANAL PARLE (rapport de Benjamin du 2026-12-27 :
   « le commerce en direct ne fonctionne pas bien », l'ami ne voit
   pas la proposition). Constat : le « bonus » avalait ses échecs —
   un canal privé refusé (CHANNEL_ERROR, TIMED_OUT) restait muet et
   la volière faisait semblant de vivre. Désormais le statut de
   l'abonnement crie dans la volière (UNE plainte par page) et nomme
   le remède : réglage Realtime « Allow public access » sur Disabled
   + policies de la section 6sexies du schéma.
   v0.2.100 : LE SCELLÉ PARLE AUSSI (suite du rapport : l'invitation
   de l'alliance disait « réseau ou clé » en avalant sa raison).
   erreurTexte, le traducteur d'obstacles de la volière, décode à
   son tour les codes du grand livre : PGRST202/204 (fonction
   absente côté serveur) et 42501 (permissions) nomment leur
   remède — recolle le schéma Supabase — au lieu d'un « obstacle »
   muet : si le scellé du Marché ne s'écrit pas, la volière dit
   pourquoi.
   v0.2.101 : LE MARCHÉ PARLE SUR PLACE (rapport de Benjamin du
   2026-12-27 : « quand je clique sur sceller la proposition cela
   ne fonctionne toujours pas. Le bouton s'affiche juste en rouge »
   — le rouge est le :hover du bouton, pas un verdict ; le VRAI
   verdict montait à la zone de la volière, bien au-dessus du
   formulaire : sur téléphone, l'arpenteur ne voyait jamais la
   raison du refus). Remède : le Marché porte sa PROPRE zone de
   message, juste au-dessus du scellé — validations, erreurs du
   serveur (décodées par erreurTexte depuis la v0.2.100) et
   résolutions se lisent là où la main se pose.
   v0.2.104 : LE MARCHÉ FEUILLETTE LES SACS (demande de Benjamin du
   2026-12-27 : « il faudrait que l'on puisse voir et choisir dans
   l'inventaire de l'autre utilisateur quand on fait du commerce
   pour sélectionner un objet (comme on peut sélectionner un objet
   dans son propre inventaire) », arbitrée le même jour : le sac de
   l'ami arrive PAR LE TEMPS RÉEL, éphémère, RIEN ne se pose en base
   (patron Rencontre) ; AUTOMATIQUE entre amis liés dès que la
   volière s'ouvre ; et si l'ami n'a pas diffusé (hors ligne), le
   champ texte reste le repli, taper le nom exact comme avant).
   Chacun diffuse le RÉSUMÉ de son sac sur son canal privé : nom,
   emoji, valeur, nombre d'exemplaires, drapeau fragment — JAMAIS
   les clés d'un fragment (la connaissance ne se diffuse pas en
   clair), JAMAIS la bourse. Le Marché propose alors un déroulant
   « Je demande » nourri du sac de l'ami choisi, avec l'option
   « Autre objet (tape son nom exact ci-dessous) » ; le scellé lit
   le déroulant d'abord, le champ texte ensuite.
   v0.2.126 : LE MARCHÉ VEND DES CARTES (demande de Benjamin du
   2026-12-29 : « passons à la suite », arbitrée le même jour : la
   vente individuelle d'arpenteur à arpenteur, entre AMIS LIÉS
   seulement, et la carte achetée devient un TROPHÉE exposé dans la
   Cartothèque de la Guilde de l'acheteur, téléchargeable en PNG).
   Le carton « Les cartes du Marché » vit sous les propositions du
   Marché : mes cartes en vente (bouton « Retirer de la vente ») et
   celles des amis liés (bouton « Acheter »). Le PNG part au bucket
   public cartes/marche/<arpenteur>/, les RPC du schéma 6undecies
   posent, retirent et vendent ; les bourses restent LOCALES :
   l'acheteur paie de sa sienne au verdict « vendue », le vendeur
   encaisse à son prochain passage (registre localStorage
   gc-cartes-marche-creditees, patron du scellé v0.2.88). */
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

  // v0.2.104 : le sac d'un ami arrive par le temps réel, il se périme
  // comme un pain (cinq minutes) : un ami parti referme sa volière,
  // son sac cesse d'être de confiance. La borne du résumé évite qu'un
  // sac délirant sature le canal.
  var SAC_PEREMPTION_MS = 5 * 60 * 1000;
  var SAC_TYPES_MAX = 100;

  var etat = { client: null, session: null, amis: null, pigeons: null, alliance: null,
    echanges: null,
    blocs: [], deplierAlliance: false, charge: false, erreur: null,
    canauxMarche: {}, sacsAmis: {} };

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
    // v0.2.100 : les codes du grand livre nomment leur remède (un
    // scellé qui ne s'écrit pas doit dire pourquoi, pas « obstacle »).
    var m = typeof e.message === "string" ? e.message : "";
    if (m.indexOf("PGRST202") !== -1 || m.indexOf("PGRST204") !== -1 ||
        m.indexOf("Could not find") !== -1) {
      return "Le grand livre ne connaît pas cette page (fonction absente côté serveur) : recolle le schéma Supabase dans le SQL Editor (rejouable), puis reviens.";
    }
    if (m.indexOf("42501") !== -1 || m.indexOf("must be owner") !== -1) {
      return "Le grand livre refuse la page (permissions) : recolle le schéma Supabase dans le SQL Editor (rejouable), puis reviens.";
    }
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
    rendreMarche(d);
    rendrePigeons(d, dire);
    ecouterMarche(); // v0.2.96 : l'écoute du Marché démarre avec la volière vivante
    diffuserSac();   // v0.2.104 : chaque peinture remontre mon sac à mes amis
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
      return c.rpc("mes_echanges");
    }).then(function (rep) {
      if (rep && rep.error) throw rep.error;
      etat.echanges = rep && rep.data ? rep.data : [];
      // v0.2.126 : les cartes du Marché (les miennes, mes trophées,
      // les vivantes des amis liés) chargent avec le reste.
      return c.rpc("mes_cartes_marche");
    }).then(function (rep) {
      if (rep && rep.error) throw rep.error;
      etat.cartesMarche = rep && rep.data ? rep.data : null;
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
      if (objetPris.fragment) { colis.fragment = true; colis.cles = objetPris.cles || []; } // v0.2.90 : le fragment garde ses clés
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
      var depose = window.Commissions.recevoirPourVoliere({ nom: colis.nom, emoji: colis.emoji, valeur: colis.valeur, fragment: colis.fragment || false, cles: colis.cles || null }); // v0.2.90 : le fragment garde ses clés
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

  // ---------- v0.2.88 : Le Marché des arpenteurs (troc et vente sous scellé) ----------
  // Arbitré avec Benjamin le 2026-12-27 : troc (objets contre objets) et
  // vente (objets contre florins), par PIGEON PORTEUR (vol 1 à 5 jours,
  // se paie PRIX_PIGEON comme tout pigeon d'ami) ou DE LA MAIN À LA
  // MAIN (direct, GRATUIT, l'acceptation se juge à 250 m). Le scellé :
  // ce que l'offreur cède quitte son sac et sa bourse à la proposition,
  // il lui revient au refus, à l'annulation et à l'expiration (15
  // minutes la main tendue en direct, 7 jours pour le pigeon porteur).

  var CLE_MARCHE = "gc-marche-appliques";
  var MARCHE_FLORINS_MAX = 10000; // miroir du schéma (patron Caisse commune)
  var MARCHE_TAILLE_OBJET = 40;   // miroir du schéma

  // ---------- v0.2.126 : le Marché vend des cartes ----------
  // La vente individuelle d'arpenteur à arpenteur, entre amis liés
  // (arbitré avec Benjamin le 2026-12-29 : le patron du Marché des
  // arpenteurs, et la carte achetée devient un trophée téléchargeable
  // en PNG dans la Cartothèque de la Guilde de l'acheteur). Le PNG
  // vit dans le bucket public « cartes », dossier du vendeur ; les
  // bourses restent LOCALES : l'acheteur paie chez lui au verdict
  // « vendue », le vendeur encaisse à son prochain passage.
  var CARTE_MARCHE_MAX = 2 * 1024 * 1024; // miroir du bucket : 2 Mo par feuille
  var CLE_VENTES_CARTES = "gc-cartes-marche-creditees"; // l'encaissement ne se paie qu'une fois

  function ventesCartesAppliquees() {
    try {
      var t = window.localStorage.getItem(CLE_VENTES_CARTES);
      var liste = t ? JSON.parse(t) : [];
      return Array.isArray(liste) ? liste : [];
    } catch (e) { return []; }
  }

  function ventesCartesNoter(id) {
    var liste = ventesCartesAppliquees();
    if (liste.indexOf(id) === -1) liste.push(id);
    try { window.localStorage.setItem(CLE_VENTES_CARTES, JSON.stringify(liste)); } catch (e) { /* sans registre, l'encaissement réessaiera */ }
  }

  function urlCarteMarche(fichier) {
    return SUPABASE_URL + "/storage/v1/object/public/cartes/" + String(fichier);
  }

  function vendreCarte(blob, titre, prix) {
    return new Promise(function (resoudre, rejeter) {
      if (!blob || typeof blob.size !== "number" || blob.size < 1) {
        rejeter(new Error("feuille_vide"));
        return;
      }
      if (blob.size > CARTE_MARCHE_MAX) {
        rejeter(new Error("trop_lourde"));
        return;
      }
      var le_titre = String(titre || "").trim();
      if (!le_titre || le_titre.length > 80) {
        rejeter(new Error("titre_invalide"));
        return;
      }
      var le_prix = parseInt(prix, 10);
      if (isNaN(le_prix) || le_prix < 1 || le_prix > MARCHE_FLORINS_MAX) {
        rejeter(new Error("prix_invalide"));
        return;
      }
      clientSupabase().then(function (c) {
        return c.auth.getSession().then(function (rep) {
          var session = rep && rep.data && rep.data.session ? rep.data.session : null;
          var uid = session && session.user ? session.user.id : null;
          if (!uid) throw new Error("hors_session");
          var chemin = "cartes/marche/" + uid + "/" + String(Date.now()) + "-" +
            String(Math.floor(Math.random() * 1000000000)) + ".png";
          return c.storage.from("cartes").upload(chemin, blob, {
            contentType: "image/png",
            upsert: false
          }).then(function (rep2) {
            if (rep2 && rep2.error) throw new Error("depot");
            return c.rpc("poser_carte_marche", { titre: le_titre, prix: le_prix, fichier: chemin });
          });
        });
      }).then(function (rep) {
        if (rep && rep.error) throw new Error("rpc");
        resoudre(rep && rep.data);
      })["catch"](rejeter);
    });
  }

  // L'encaissement du vendeur : chaque carte vendue se paie UNE SEULE
  // FOIS (registre localStorage), au prochain passage de vendeur.
  function appliquerVentesCartes(donnees, dire) {
    var miennes = (donnees && Array.isArray(donnees.miennes)) ? donnees.miennes : [];
    var deja = ventesCartesAppliquees();
    for (var i = 0; i < miennes.length; i++) {
      var v = miennes[i];
      if (!v || !v.vendue) continue;
      if (v.id && deja.indexOf(v.id) !== -1) continue;
      ventesCartesNoter(v.id);
      if (crediter(v.prix)) {
        dire("Ta carte « " + (v.titre || "sans titre") + " » s'est vendue : " + v.prix + " fl de " + (v.acheteur_pseudo || "un arpenteur") + " rejoignent ta bourse.");
      } else {
        dire("Ta carte « " + (v.titre || "sans titre") + " » s'est vendue (" + v.prix + " fl) : la bourse les prendra au prochain passage.");
      }
    }
  }

  function vignetteCarteMarche(v) {
    var img = document.createElement("img");
    img.src = urlCarteMarche(v.fichier);
    img.alt = v.titre || "feuille";
    img.style.maxWidth = "240px";
    img.style.maxHeight = "140px";
    img.style.border = "1px solid #7a6a4f";
    return img;
  }

  function rendreCartesMarche(corps, dire) {
    var c = carte();
    c.appendChild(titre("Les cartes du Marché"));
    var donnees = etat.cartesMarche;
    appliquerVentesCartes(donnees, dire);
    var miennes = (donnees && Array.isArray(donnees.miennes)) ? donnees.miennes : [];
    var enVente = [];
    for (var i = 0; i < miennes.length; i++) {
      if (miennes[i] && !miennes[i].vendue) enVente.push(miennes[i]);
    }
    if (enVente.length === 0) {
      c.appendChild(paragraphe("Aucune carte à toi en vente : grave une feuille 🖼, le Marché la proposera."));
    } else {
      for (var j = 0; j < enVente.length; j++) {
        peindreMaCarteMarche(enVente[j], c, dire);
      }
    }
    var desAmis = (donnees && Array.isArray(donnees.en_vente)) ? donnees.en_vente : [];
    if (desAmis.length === 0) {
      c.appendChild(paragraphe("Aucun ami lié n'a de carte en vente pour l'instant."));
    } else {
      for (var k = 0; k < desAmis.length; k++) {
        peindreCarteAmiMarche(desAmis[k], c, dire);
      }
    }
    c.appendChild(paragraphe("Une carte achetée devient un trophée : la Cartothèque 🖼 l'expose."));
    corps.appendChild(c);
  }

  function peindreMaCarteMarche(v, c, dire) {
    var ligne = document.createElement("div");
    ligne.className = "voliere-pigeon";
    ligne.appendChild(vignetteCarteMarche(v));
    ligne.appendChild(paragraphe("« " + (v.titre || "sans titre") + " » — " + v.prix + " fl"));
    ligne.appendChild(bouton("Retirer de la vente", function () { retirerCarteMarche(v, dire); }));
    c.appendChild(ligne);
  }

  function peindreCarteAmiMarche(v, c, dire) {
    var ligne = document.createElement("div");
    ligne.className = "voliere-pigeon";
    ligne.appendChild(vignetteCarteMarche(v));
    ligne.appendChild(paragraphe("« " + (v.titre || "sans titre") + " », par " + (v.vendeur_pseudo || "?") + " — " + v.prix + " fl"));
    ligne.appendChild(bouton("Acheter (" + v.prix + " fl)", function () { acheterCarteMarche(v, dire); }));
    c.appendChild(ligne);
  }

  function acheterCarteMarche(v, dire) {
    var oui = false;
    try {
      oui = window.confirm("Ta bourse paiera " + v.prix + " fl pour « " + (v.titre || "cette carte") + " » de " + (v.vendeur_pseudo || "ton ami") + ".");
    } catch (err) { oui = false; }
    if (!oui) return;
    clientSupabase().then(function (c) {
      return c.rpc("acheter_carte_marche", { id_carte: v.id }).then(function (rep) {
        if (rep && rep.error) throw rep.error;
        var verdict = rep && rep.data;
        if (verdict === "vendue") {
          debiter(v.prix);
          return synchroniser().then(function () {
            dire("La carte rejoint tes trophées : la Cartothèque 🖼 l'expose.");
            return null;
          });
        }
        if (verdict === "deja_vendue") { dire("Un autre arpenteur a été plus rapide : la carte est déjà vendue."); return null; }
        if (verdict === "pas_ami") { dire("Le Marché ne vend qu'entre amis liés : le lien a dû se défaire."); return null; }
        if (verdict === "soi_meme") { dire("On n'achète pas sa propre carte."); return null; }
        dire("Le Marché répond : " + verdict);
        return null;
      });
    }).catch(function (e) { dire(erreurTexte(e)); });
  }

  function retirerCarteMarche(v, dire) {
    var oui = false;
    try {
      oui = window.confirm("Retirer « " + (v.titre || "cette carte") + " » de la vente ? Elle restera gravée dans ta Cartothèque.");
    } catch (err) { oui = false; }
    if (!oui) return;
    clientSupabase().then(function (c) {
      return c.rpc("retirer_carte_marche", { id_carte: v.id }).then(function (rep) {
        if (rep && rep.error) throw rep.error;
        var verdict = rep && rep.data;
        if (verdict === "retiree") {
          return synchroniser().then(function () {
            dire("La carte quitte le Marché : elle reste gravée dans ta Cartothèque.");
            return null;
          });
        }
        if (verdict === "deja_vendue") { dire("Trop tard : un arpenteur l'a déjà achetée, le trophée ne se reprend pas."); return null; }
        dire("Le Marché répond : " + verdict);
        return null;
      });
    }).catch(function (e) { dire(erreurTexte(e)); });
  }

  // Les trophées de l'acheteur, demandés par script.js au bouton 🖼.
  // Jamais bloquant : sans session ou sans réseau, la gravure reprend.
  function mesTropheesCartes() {
    return new Promise(function (resoudre) {
      clientSupabase().then(function (c) {
        return c.rpc("mes_cartes_marche");
      }).then(function (rep) {
        var achetees = (rep && rep.data && Array.isArray(rep.data.achetees)) ? rep.data.achetees : [];
        var trophees = [];
        for (var i = 0; i < achetees.length; i++) {
          var a = achetees[i];
          if (!a || !a.fichier) continue;
          trophees.push({ titre: a.titre || "une carte", par: a.vendeur_pseudo || "?", le: a.vendue_le || null, url: urlCarteMarche(a.fichier) });
        }
        resoudre(trophees);
      })["catch"](function () { resoudre([]); });
    });
  }

  function crediter(n) {
    try {
      if (window.Core && typeof window.Core.ajouterFlorins === "function") {
        window.Core.ajouterFlorins(n);
        return true;
      }
    } catch (e) { /* sans Core, les florins restent une promesse */ }
    return false;
  }

  function marcheAppliques() {
    try {
      var t = window.localStorage.getItem(CLE_MARCHE);
      var liste = t ? JSON.parse(t) : [];
      return Array.isArray(liste) ? liste : [];
    } catch (e) { return []; }
  }

  function marcheNoter(id) {
    var liste = marcheAppliques();
    if (liste.indexOf(id) === -1) liste.push(id);
    try { window.localStorage.setItem(CLE_MARCHE, JSON.stringify(liste)); } catch (e) { /* sans registre, le scellé se rendra à la peinture suivante */ }
  }

  function marcheRetirer(id) {
    var garde = [];
    var liste = marcheAppliques();
    for (var i = 0; i < liste.length; i++) {
      if (liste[i] !== id) garde.push(liste[i]);
    }
    try { window.localStorage.setItem(CLE_MARCHE, JSON.stringify(garde)); } catch (e) { /* le scellé réessaiera */ }
  }

  function decrireCote(cote) {
    if (!cote) return "rien";
    var morceaux = [];
    if (cote.objet) morceaux.push(cote.objet.nom + " " + (cote.objet.emoji || ""));
    if (cote.florins) morceaux.push(cote.florins + " fl");
    return morceaux.length ? morceaux.join(" et ") : "rien";
  }

  // Le retour du scellé et le fruit de l'échange, appliqués UNE SEULE
  // FOIS par proposition offerte (registre localStorage). Si le sac
  // ne peut pas recevoir, la proposition reste au registre en attente
  // et la livraison réessaie à la peinture suivante.
  function appliquerResolutions(dire) {
    var liste = etat.echanges || [];
    var deja = marcheAppliques();
    for (var i = 0; i < liste.length; i++) {
      var e = liste[i];
      if (e.sens !== "offert" || e.statut === "propose") continue;
      if (deja.indexOf(e.id) !== -1) continue;
      marcheNoter(e.id);
      var cede = e.cede || {};
      var demande = e.demande || {};
      var qui = e.autre_pseudo || "ton ami";
      if (e.statut === "accepte") {
        var bienPris = true;
        if (demande.objet && window.Commissions && typeof window.Commissions.recevoirPourVoliere === "function") {
          bienPris = window.Commissions.recevoirPourVoliere(demande.objet);
        }
        if (bienPris) {
          if (demande.florins) crediter(demande.florins);
          dire("Marché : " + qui + " accepte l'échange, voici " + decrireCote(demande) + ".");
        } else {
          marcheRetirer(e.id); // sac trop plein : on réessaiera
          dire("Marché : " + qui + " a accepté, mais ton sac est trop plein pour " + (demande.objet ? demande.objet.nom : "l'objet") + " ; allège-le, la livraison t'attend.");
        }
      } else {
        var rendu = true;
        if (cede.objet && window.Commissions && typeof window.Commissions.recevoirPourVoliere === "function") {
          rendu = window.Commissions.recevoirPourVoliere(cede.objet);
        }
        if (rendu) {
          if (cede.florins) crediter(cede.florins);
          dire("Marché : la proposition pour " + qui + " est " + (e.statut === "refuse" ? "refusée" : (e.statut === "annule" ? "annulée" : "expirée")) + ", ton scellé te revient (" + decrireCote(cede) + ").");
        } else {
          marcheRetirer(e.id); // sac trop plein : on réessaiera
          dire("Marché : proposition close, mais ton sac est trop plein pour reprendre " + (cede.objet ? cede.objet.nom : "l'objet") + " ; allège-le.");
        }
      }
    }
  }

  // ---------- v0.2.104 : les sacs se feuillètent au Marché ----------

  // Les deux selects du Marché vivant, posés à chaque peinture du volet :
  // le temps réel repeuple le déroulant « Je demande » sans repeindre
  // toute la volière.
  var selectAmiMarche = null;
  var selectDemandeMarche = null;

  // Le résumé du sac qui voyage aux amis : nom, emoji, valeur, nombre
  // d'exemplaires, drapeau fragment. JAMAIS les clés d'un fragment (la
  // connaissance ne se diffuse pas en clair), JAMAIS la bourse.
  function resumerSacPourMarche() {
    var types = typesDuSac();
    var resume = [];
    for (var i = 0; i < types.length && resume.length < SAC_TYPES_MAX; i++) {
      resume.push({
        nom: String(types[i].nom || ""),
        emoji: String(types[i].emoji || ""),
        valeur: Number(types[i].valeur) || 0,
        nombre: Number(types[i].nombre) || 1,
        fragment: !!types[i].fragment
      });
    }
    return resume;
  }

  // Mon sac se montre à mes amis (automatique, arbitré avec Benjamin) :
  // le résumé part sur MON canal, seuls mes amis acceptés l'entendent
  // (la policy de la Rencontre les y autorise), rien ne se pose en base.
  function diffuserSac() {
    var monId = etat.session && etat.session.user && etat.session.user.id ? etat.session.user.id : null;
    var canal = monId ? etat.canauxMarche[monId] : null;
    if (!canal) return;
    try {
      canal.send({ type: "broadcast", event: "sac", payload: { sac: resumerSacPourMarche() } });
    } catch (e) { /* le canal s'est refermé : la prochaine peinture suffira */ }
  }

  // Le sac d'un ami arrive par le temps réel : il se garde en mémoire
  // (rien en base), se périme comme un pain, et repeuple le déroulant
  // du Marché si l'ami affiché est le sien. Le résumé reçu ne se croit
  // pas sur parole : seuls les cinq champs attendus passent, bornés.
  function sacRecu(idAmi, message) {
    if (!idAmi) return;
    var payload = (message && message.payload) || {};
    var recu = Array.isArray(payload.sac) ? payload.sac : [];
    var types = [];
    for (var i = 0; i < recu.length && types.length < SAC_TYPES_MAX; i++) {
      var t = recu[i];
      if (!t || typeof t.nom !== "string" || !t.nom) continue;
      types.push({
        nom: t.nom,
        emoji: typeof t.emoji === "string" ? t.emoji : "",
        valeur: Number(t.valeur) || 0,
        nombre: Number(t.nombre) || 1,
        fragment: !!t.fragment
      });
    }
    etat.sacsAmis[idAmi] = { sac: types, quand: Date.now() };
    repeuplerDemandeMarche();
  }

  // Le pseudo de l'ami choisi, pour dire « Le sac de X ne s'affiche
  // pas » au lieu d'un id muet.
  function pseudoAmiMarche(idAmi) {
    var amis = etat.amis || [];
    for (var i = 0; i < amis.length; i++) {
      if (amis[i].id === idAmi && amis[i].statut === "accepte") return amis[i].pseudo || "l'ami";
    }
    return "l'ami";
  }

  // Les options du déroulant « Je demande » : le sac de l'ami choisi,
  // l'échappatoire du nom tapé, et l'aveu honnête quand l'ami n'a pas
  // diffusé (hors ligne : le champ texte reste le repli, arbitré).
  function optionsDemandeMarche(idAmi) {
    var sac = idAmi ? etat.sacsAmis[idAmi] : null;
    if (!sac || Date.now() - sac.quand > SAC_PEREMPTION_MS) {
      return [{ valeur: "texte", libelle: "Le sac de " + pseudoAmiMarche(idAmi) + " ne s'affiche pas (hors ligne ?) : tape le nom exact ci-dessous" }];
    }
    var options = [{ valeur: "", libelle: "aucun objet" }];
    for (var i = 0; i < sac.sac.length; i++) {
      var t = sac.sac[i];
      options.push({
        valeur: t.nom,
        libelle: t.nom + " " + t.emoji + " (" + t.valeur + " fl)" + (t.nombre > 1 ? " x" + t.nombre : "")
      });
    }
    options.push({ valeur: "texte", libelle: "Autre objet (tape son nom exact ci-dessous)" });
    return options;
  }

  // Repeuple le déroulant « Je demande » du sac de l'ami COURANT :
  // quand l'arpenteur change d'ami, quand un sac arrive par le temps
  // réel. Les elements peints d'un volet refermé s'écrivent sans
  // effet, la prochaine peinture repart du bon pied.
  function repeuplerDemandeMarche() {
    if (!selectAmiMarche || !selectDemandeMarche) return;
    var options = optionsDemandeMarche(selectAmiMarche.value);
    while (selectDemandeMarche.firstChild) {
      selectDemandeMarche.removeChild(selectDemandeMarche.firstChild);
    }
    for (var i = 0; i < options.length; i++) {
      var opt = document.createElement("option");
      opt.value = options[i].valeur;
      opt.textContent = options[i].libelle;
      selectDemandeMarche.appendChild(opt);
    }
  }

  function rendreMarche(corps) {
    // v0.2.101 : le Marché parle SUR PLACE. Ses verdicts montaient à
    // la zone de la volière, bien AU-DESSUS du formulaire : sur
    // téléphone, l'arpenteur ne voyait que le bouton rougir (le
    // :hover), jamais la raison du refus. Zone propre maintenant,
    // juste au-dessus du scellé.
    var direMarche = faireDire("marche-");
    appliquerResolutions(direMarche);
    var c = carte();
    c.appendChild(titre("Le Marché des arpenteurs"));
    var amis = (etat.amis || []).filter(function (l) { return l.statut === "accepte"; });
    if (amis.length === 0) {
      c.appendChild(paragraphe("Le Marché ouvre aux amis liés : lie-toi d'amitié par code (volet 🤝 Amis) pour troquer et vendre."));
    } else {
      var options = amis.map(function (l) {
        return { valeur: l.id, libelle: l.pseudo + " (" + l.code_arpenteur + ")" };
      });
      var blocAmiChoisi = champChoix("marche-ami", "Ami", options);
      // champChoix pose le select en dernier enfant du label : la
      // volière s'en saisit pour écouter le changement d'ami.
      selectAmiMarche = blocAmiChoisi.lastChild;
      c.appendChild(blocAmiChoisi);
      c.appendChild(champChoix("marche-canal", "Canal", [
        { valeur: "pigeon", libelle: "Par pigeon (vol 1 à 5 jours, " + PRIX_PIGEON + " fl)" },
        { valeur: "direct", libelle: "De la main à la main (à 250 m, 15 minutes, gratuit)" }
      ]));
      var types = typesDuSac();
      var optionsObjet = [{ valeur: "", libelle: "aucun objet" }].concat(
        types.map(function (t) {
          return { valeur: t.nom, libelle: t.nom + " " + t.emoji + " (" + t.valeur + " fl)" };
        })
      );
      c.appendChild(champChoix("marche-cede-objet", "Je cède un objet (facultatif)", optionsObjet));
      c.appendChild(champTexte("marche-cede-florins", "Je cède des florins (facultatif)"));
      // v0.2.104 : le déroulant « Je demande » se nourrit du sac de
      // l'ami choisi (reçu par le temps réel) ; l'échappatoire « Autre
      // objet » et le champ texte ci-dessous restent le repli quand
      // l'ami n'a pas diffusé (hors ligne).
      var blocDemandeChoisi = champChoix("marche-demande-choix",
        "Je demande un objet (le sac de l'ami, facultatif)",
        optionsDemandeMarche(selectAmiMarche.value));
      selectDemandeMarche = blocDemandeChoisi.lastChild;
      c.appendChild(blocDemandeChoisi);
      selectAmiMarche.addEventListener("change", function () { repeuplerDemandeMarche(); });
      c.appendChild(champTexte("marche-demande-objet", "Je demande un objet (nom exact, facultatif)"));
      c.appendChild(champTexte("marche-demande-florins", "Je demande des florins (facultatif)"));
      c.appendChild(paragraphe("Tout est SOUS SCELLÉ : ce que tu cèdes quitte ton sac et ta bourse à la proposition, il te revient si l'ami refuse, si tu annules, ou si la proposition expire (15 minutes en direct, 7 jours par pigeon)."));
      var zoneMarche = document.createElement("p");
      zoneMarche.id = "marche-message";
      zoneMarche.className = "comptes-message";
      zoneMarche.setAttribute("role", "status");
      c.appendChild(zoneMarche);
      c.appendChild(bouton("Sceller la proposition", function () { proposerMarche(direMarche); }));
    }
    corps.appendChild(c);
    rendreEchanges(corps, direMarche);
    // v0.2.126 : le Marché vend aussi des cartes, le carton suit les
    // propositions (il partage la zone de message du Marché).
    rendreCartesMarche(corps, direMarche);
  }

  function proposerMarche(dire) {
    var idAmi = valeur("marche-ami");
    var canal = valeur("marche-canal") || "pigeon";
    var nomCede = valeur("marche-cede-objet");
    var cedeFlorins = parseInt(valeur("marche-cede-florins"), 10) || 0;
    // v0.2.104 : le déroulant du sac de l'ami d'abord (arbitré avec
    // Benjamin), le champ texte reste le repli.
    var selDemande = document.getElementById("marche-demande-choix");
    var nomDemande = "";
    if (selDemande && selDemande.value && selDemande.value !== "texte") {
      nomDemande = String(selDemande.value).trim();
    } else {
      nomDemande = (valeur("marche-demande-objet") || "").trim();
    }
    var demandeFlorins = parseInt(valeur("marche-demande-florins"), 10) || 0;

    if (!idAmi) { dire("Choisis d'abord un ami."); return; }
    if (canal !== "pigeon" && canal !== "direct") { dire("Choisis un canal : le pigeon porteur, ou la main à la main."); return; }
    if (!nomCede && cedeFlorins <= 0) { dire("Ta proposition ne cède rien : un objet, ou des florins."); return; }
    if (!nomDemande && demandeFlorins <= 0) { dire("Ta proposition ne demande rien en retour : un objet, ou des florins."); return; }
    if (cedeFlorins < 0 || cedeFlorins > MARCHE_FLORINS_MAX) { dire("Les florins cédés se bornent à " + MARCHE_FLORINS_MAX + " fl."); return; }
    if (demandeFlorins < 0 || demandeFlorins > MARCHE_FLORINS_MAX) { dire("Les florins demandés se bornent à " + MARCHE_FLORINS_MAX + " fl."); return; }
    if (nomDemande.length > MARCHE_TAILLE_OBJET) { dire("Le nom de l'objet demandé se borne à " + MARCHE_TAILLE_OBJET + " caractères."); return; }

    // v0.2.90, arbitré avec Benjamin : la vente d'un fragment se paie au
    // moins 5 fl par feuille (la valeur du certificat est ce plancher).
    // Le troc (un objet en échange) reste libre : un troc n'est pas une vente.
    if (nomCede && !nomDemande) {
      var typesSacMarche = typesDuSac();
      var typeCede = null;
      for (var ti = 0; ti < typesSacMarche.length; ti++) {
        if (typesSacMarche[ti].nom === nomCede) typeCede = typesSacMarche[ti];
      }
      if (typeCede && typeCede.fragment && demandeFlorins < typeCede.valeur) {
        dire("Le Marché refuse de brader la connaissance : " + typeCede.valeur + " fl minimum pour ce fragment (" + (typeCede.valeur / 5) + " feuilles à 5 fl). Demande plus, ou troque-le.");
        return;
      }
    }

    var prix = canal === "pigeon" ? PRIX_PIGEON : 0; // le pigeon porteur se paie, la main à la main est gratuite
    var laBourse = bourse();
    if (laBourse !== null && laBourse < prix + cedeFlorins) {
      dire("Ta bourse est trop légère : " + (prix > 0 ? "le pigeon porteur coûte " + prix + " fl, " : "") + "et tu cèdes " + cedeFlorins + " fl.");
      return;
    }

    var pos = null;
    if (canal === "direct") {
      pos = positionLocale();
      if (!pos) { dire("La main à la main demande ta position du moment : réactive-la, ou passe par le pigeon."); return; }
    }

    // Le scellé se lève APRÈS toutes les validations : l'objet quitte le
    // sac, les florins quittent la bourse, uniquement si tout se tient.
    var objetPris = null;
    if (nomCede) {
      if (!window.Commissions || typeof window.Commissions.prendrePourVoliere !== "function") {
        dire("Le sac ne répond pas : impossible de sceller l'objet.");
        return;
      }
      objetPris = window.Commissions.prendrePourVoliere(nomCede);
      if (!objetPris) { dire("L'objet a quitté le sac entre-temps : choisis-en un autre."); return; }
    }
    if (cedeFlorins > 0) debiter(cedeFlorins);
    if (prix > 0) debiter(prix);

    var restaure = function () {
      if (objetPris && window.Commissions && typeof window.Commissions.recevoirPourVoliere === "function") {
        window.Commissions.recevoirPourVoliere(objetPris);
      }
      crediter(cedeFlorins + prix);
    };

    var cede = { objet: null, florins: cedeFlorins };
    if (objetPris) {
      cede.objet = { nom: objetPris.nom, emoji: objetPris.emoji, valeur: objetPris.valeur };
      if (objetPris.fragment) { cede.objet.fragment = true; cede.objet.cles = objetPris.cles || []; } // v0.2.90 : la fiche du fragment voyage entière
    }
    var demande = { objet: nomDemande ? { nom: nomDemande } : null, florins: demandeFlorins };

    dire("Le scellé se lève...");
    clientSupabase().then(function (c) {
      return c.rpc("proposer_echange", {
        destinataire: idAmi,
        canal: canal,
        cede: cede,
        demande: demande,
        latitude: pos ? pos.lat : null,
        longitude: pos ? pos.lon : null
      }).then(function (rep) {
        if (rep && rep.error) throw rep.error;
        var verdict = rep && rep.data ? rep.data : "";
        if (verdict === "propose") {
          return synchroniser().then(function () {
            dire("La proposition est scellée, la main est tendue : " + decrireCote(cede) + " contre " + decrireCote(demande) + ", à 250 m, pendant 15 minutes.");
            diffuserMarche("marche"); // v0.2.96 : l'ami à portée la voit se poser
            return null;
          });
        }
        if (verdict.indexOf("propose_") === 0) {
          var jours = parseInt(verdict.substring(8), 10) || JOURS_SANS_PERCHOIR;
          return synchroniser().then(function () {
            dire("Le pigeon porteur s'envole avec le scellé : " + decrireCote(cede) + " contre " + decrireCote(demande) + ", il arrive dans " + jours + " jour" + (jours > 1 ? "s" : "") + ".");
            diffuserMarche("marche"); // v0.2.96 : l'ami à portée la voit se poser
            return null;
          });
        }
        restaure();
        if (verdict === "pas_ami") { dire("Ce n'est plus un ami lié : le Marché ferme cette proposition."); return null; }
        if (verdict === "soi_meme") { dire("On ne marchande pas avec soi-même."); return null; }
        if (verdict === "inconnu") { dire("Cet arpenteur est inconnu du grand livre."); return null; }
        if (verdict === "cede_vide") { dire("Le scellé ne peut pas partir vide : un objet, ou des florins."); return null; }
        if (verdict === "demande_vide") { dire("Le scellé ne peut rien demander : précise un objet, ou des florins."); return null; }
        if (verdict === "montant_invalide") { dire("Les montants se bornent à " + MARCHE_FLORINS_MAX + " fl de chaque côté."); return null; }
        if (verdict === "coordonnees_invalides") { dire("La position du moment reste muette : réactive-la, ou passe par le pigeon."); return null; }
        if (verdict === "hors_session") { dire("Session refermée : reprends-la aux Comptes, puis reviens."); return null; }
        dire("La Guilde hésite sur ce verdict : " + (verdict || "silence du grand livre") + ".");
        return null;
      });
    }).catch(function (e) { restaure(); dire(erreurTexte(e)); });
  }

  function rendreEchanges(corps, dire) {
    var c = carte();
    c.appendChild(titre("Les propositions du Marché"));
    var liste = etat.echanges || [];
    if (liste.length === 0) {
      c.appendChild(paragraphe("Aucune proposition au Marché, pour l'instant : troc ou vente, tout commence par un scellé."));
    }
    // Patron peindrePigeon : chaque ligne se peint dans sa PROPRE
    // fonction (le paramètre e est à elle seule), sinon les boutons
    // d'une boucle var captureraient tous la même proposition.
    for (var i = 0; i < liste.length; i++) {
      peindreEchange(liste[i], c, dire);
    }
    corps.appendChild(c);
  }

  function peindreEchange(e, c, dire) {
    var ligne = document.createElement("div");
    ligne.className = "voliere-pigeon";
    var entete = (e.sens === "offert" ? "Proposition à " : "Proposition de ") +
      (e.autre_pseudo || "?") + (e.canal === "direct" ? " (de la main à la main)" : " (par pigeon)");
    ligne.appendChild(paragraphe(entete));
    ligne.appendChild(paragraphe("cède " + decrireCote(e.cede) + " contre " + decrireCote(e.demande)));
    if (e.statut === "propose") {
      if (e.canal === "pigeon" && !arrive(e.arrive_le)) {
        ligne.appendChild(paragraphe("En vol : arrive dans " + joursRestants(e.arrive_le) + " jour(s)."));
      } else if (e.sens === "offert") {
        ligne.appendChild(paragraphe("La proposition attend la réponse de ton ami" + (e.canal === "direct" ? " (la main tendue dure 15 minutes)" : "") + "."));
        ligne.appendChild(bouton("Annuler", function () { annulerEchange(e, dire); }));
      } else {
        ligne.appendChild(paragraphe("La proposition t'attend" + (e.canal === "direct" ? " (à 250 m, la main tendue dure 15 minutes)" : "") + "."));
        ligne.appendChild(bouton("Accepter", function () { accepterEchange(e, dire); }));
        ligne.appendChild(bouton("Refuser", function () { refuserEchange(e, dire); }));
      }
    } else {
      var etats = { accepte: "conclu", refuse: "refusé", annule: "annulé", expire: "expiré" };
      ligne.appendChild(paragraphe("(" + (etats[e.statut] || e.statut) + ")"));
    }
    c.appendChild(ligne);
  }

  function accepterEchange(e, dire) {
    var cede = e.cede || {};
    var demande = e.demande || {};
    var objetPris = null;
    var laBourse = bourse();

    // Toutes les vérifications AVANT le premier geste : le scellé de
    // l'ami ne se rompt pas sur un sac plein ou une bourse légère.
    if (cede.objet) {
      if (!window.Commissions || typeof window.Commissions.peutAccueillirPourVoliere !== "function") {
        dire("Le sac ne répond pas : impossible de recevoir l'objet cédé.");
        return;
      }
      if (!window.Commissions.peutAccueillirPourVoliere(cede.objet.nom)) {
        dire("Ton sac est trop plein pour recevoir " + cede.objet.nom + " : vide-le (vends, ou étends-le chez Capucine), puis accepte.");
        return;
      }
    }
    if (demande.objet) {
      if (!window.Commissions || typeof window.Commissions.prendrePourVoliere !== "function") {
        dire("Le sac ne répond pas : impossible de joindre l'objet demandé.");
        return;
      }
      objetPris = window.Commissions.prendrePourVoliere(demande.objet.nom);
      if (!objetPris) {
        dire("Tu ne portes pas " + demande.objet.nom + " : cet échange n'est pas pour toi, ou fais-toi prêter l'objet.");
        return;
      }
    }
    if (demande.florins && laBourse !== null && laBourse < demande.florins) {
      if (objetPris) window.Commissions.recevoirPourVoliere(objetPris);
      dire("Ta bourse est trop légère : il manque " + (demande.florins - laBourse) + " fl.");
      return;
    }
    var pos = null;
    if (e.canal === "direct") {
      pos = positionLocale();
      if (!pos) {
        if (objetPris) window.Commissions.recevoirPourVoliere(objetPris);
        dire("La main à la main demande ta position du moment : réactive-la.");
        return;
      }
    }

    // Ici, les gestes : ce qui est demandé part de chez toi.
    if (objetPris && demande.objet && objetPris.nom !== demande.objet.nom) {
      window.Commissions.recevoirPourVoliere(objetPris);
      dire("Le sac a répondu avec un autre objet : l'échange ne se scellera pas sur un quiproquo.");
      return;
    }
    if (demande.florins) debiter(demande.florins);
    var rends = function () {
      if (objetPris && window.Commissions && typeof window.Commissions.recevoirPourVoliere === "function") {
        window.Commissions.recevoirPourVoliere(objetPris);
      }
      crediter(demande.florins || 0);
    };

    dire("Le scellé passe de main en main...");
    var objetReel = null; // v0.2.90 : la fiche du fragment voyage entière (le nom doit correspondre)
    if (objetPris) {
      objetReel = { nom: objetPris.nom, emoji: objetPris.emoji, valeur: objetPris.valeur };
      if (objetPris.fragment) { objetReel.fragment = true; objetReel.cles = objetPris.cles || []; }
    }
    clientSupabase().then(function (c) {
      return c.rpc("resoudre_echange", {
        id_echange: e.id,
        accepte: true,
        latitude: pos ? pos.lat : null,
        longitude: pos ? pos.lon : null,
        objet_reel: objetReel
      }).then(function (rep) {
        if (rep && rep.error) throw rep.error;
        var verdict = rep && rep.data ? rep.data : "";
        if (verdict === "echange_accepte") {
          if (cede.objet && window.Commissions && typeof window.Commissions.recevoirPourVoliere === "function") {
            var depose = window.Commissions.recevoirPourVoliere(cede.objet);
            if (!depose) dire("L'échange est conclu, mais ton sac est trop plein : " + cede.objet.nom + " reste à reprendre.");
          }
          if (cede.florins) crediter(cede.florins);
          return synchroniser().then(function () {
            dire("L'échange est conclu : " + decrireCote(cede) + " est à toi.");
            diffuserMarche("marche_vue"); // v0.2.96 : l'offreur voit la réponse en temps réel
            return null;
          });
        }
        rends();
        if (verdict === "trop_loin") { dire("Trop loin : la main à la main se tend à 250 m au plus, rapproche-toi de ton ami."); return null; }
        if (verdict === "trop_tot") { dire("Le pigeon porteur n'est pas encore atterri : la proposition s'ouvre à son arrivée."); return null; }
        if (verdict === "objet_manquant") { dire("L'objet demandé ne répond pas au scellé : l'échange ne peut pas se conclure."); return null; }
        if (verdict === "echange_expire") { dire("La proposition a expiré entre-temps."); return null; }
        if (verdict === "pas_propose") { dire("La proposition n'attend plus de réponse."); return null; }
        if (verdict === "hors_session") { dire("Session refermée : reprends-la aux Comptes, puis reviens."); return null; }
        dire("La Guilde hésite sur ce verdict : " + (verdict || "silence du grand livre") + ".");
        return null;
      });
    }).catch(function (e2) { rends(); dire(erreurTexte(e2)); });
  }

  function refuserEchange(e, dire) {
    dire("La proposition retourne à son expéditeur...");
    clientSupabase().then(function (c) {
      return c.rpc("resoudre_echange", {
        id_echange: e.id,
        accepte: false,
        latitude: null,
        longitude: null,
        objet_reel: null
      }).then(function (rep) {
        if (rep && rep.error) throw rep.error;
        var verdict = rep && rep.data ? rep.data : "";
        if (verdict === "echange_refuse") {
          return synchroniser().then(function () {
            dire("La proposition est refusée : le scellé retourne à son offreur.");
            diffuserMarche("marche_vue"); // v0.2.96 : l'offreur voit la réponse en temps réel
            return null;
          });
        }
        if (verdict === "echange_expire") { dire("La proposition avait déjà expiré."); return null; }
        if (verdict === "pas_propose") { dire("La proposition n'attendait plus de réponse."); return null; }
        dire("La Guilde hésite sur ce verdict : " + (verdict || "silence du grand livre") + ".");
        return null;
      });
    }).catch(function (e2) { dire(erreurTexte(e2)); });
  }

  function annulerEchange(e, dire) {
    dire("Le scellé se reprend...");
    clientSupabase().then(function (c) {
      return c.rpc("annuler_echange", {
        id_echange: e.id
      }).then(function (rep) {
        if (rep && rep.error) throw rep.error;
        var verdict = rep && rep.data ? rep.data : "";
        if (verdict === "echange_annule" || verdict === "echange_expire") {
          // Le retour du scellé se joue à la synchronisation suivante,
          // par appliquerResolutions (registre d'application unique).
          return synchroniser().then(function () {
            dire(verdict === "echange_annule" ? "La proposition est annulée : ton scellé te revient." : "La proposition avait expiré : ton scellé te revient.");
            diffuserMarche("marche_vue"); // v0.2.96 : l'ami voit le scellé se reprendre
            return null;
          });
        }
        if (verdict === "pas_propose") { dire("La proposition n'attend plus : elle a peut-être déjà trouvé preneur."); return null; }
        if (verdict === "hors_session") { dire("Session refermée : reprends-la aux Comptes, puis reviens."); return null; }
        dire("La Guilde hésite sur ce verdict : " + (verdict || "silence du grand livre") + ".");
        return null;
      });
    }).catch(function (e2) { dire(erreurTexte(e2)); });
  }

  // ---------- v0.2.96 : le Marché frappe en temps réel ----------
  // Le patron de la Rencontre (v0.2.89) réutilisé tel quel : chacun
  // diffuse sur SON canal privé, les amis acceptés écoutent les canaux
  // des uns des autres. Le payload ne porte RIEN : chaque camp relit
  // ses propres échanges par mes_echanges, la position ne quitte
  // jamais l'appareil. Le temps réel est un BONUS : sans lui, la
  // volière vit comme avant (resynchronisation à l'ouverture).

  function direMarche(t) {
    var dire = faireDire("voliere-amis-");
    dire(t);
  }

  // Le retour du Marché : on resynchronise TOUT (les propositions et
  // leurs conclusions arrivent ensemble), puis le message s'affiche
  // dans la volière des amis.
  function retourMarche(texte) {
    synchroniser().then(function () { direMarche(texte); });
  }

  var plaindreMarche = false;   // v0.2.99 : une seule plainte par page, le canal n'insiste pas

  function brancherCanalMarche(canal, proprietaire) {
    canal.on("broadcast", { event: "marche" }, function () {
      retourMarche("Le Marché frappe : une proposition vient de se poser ci-dessous.");
    });
    canal.on("broadcast", { event: "marche_vue" }, function () {
      retourMarche("Ton scellé au Marché vient de recevoir une réponse : regarde les propositions.");
    });
    // v0.2.104 : le sac du propriétaire du canal arrive par ici, le
    // déroulant « Je demande » s'en nourrit (rien ne se pose en base).
    canal.on("broadcast", { event: "sac" }, function (message) {
      sacRecu(proprietaire, message);
    });
    try {
      // v0.2.99 : l'abonnement ne meurt plus en silence. Sans ce cri,
      // un canal privé refusé laissait croire que « le temps réel est
      // un bonus » alors que l'ami ne voyait JAMAIS la proposition
      // sans rouvrir la volière.
      canal.subscribe(function (statut) {
        if ((statut === "CHANNEL_ERROR" || statut === "TIMED_OUT") && !plaindreMarche) {
          plaindreMarche = true;
          direMarche("Le temps réel du Marché ne s'accroche pas au grand livre (" + statut + ") : vérifie dans le dashboard Supabase le réglage Realtime « Allow public access » (sur Disabled) et les policies de la section 6sexies du schéma, puis rouvre la volière.");
        }
      });
    } catch (e) { /* le canal se rouvrira au prochain passage */ }
  }

  // Idempotent : chaque peinture de la volière des amis n'abonne que
  // les canaux manquants (le mien pour diffuser, un par ami accepté
  // pour écouter). Les canaux vivent le temps de la page, aucun
  // détachement nécessaire : le JWT de session les ferme de lui-même.
  function ecouterMarche() {
    if (!cle() || !etat.session || !etat.charge) return;
    var amis = (etat.amis || []).filter(function (l) { return l.statut === "accepte"; });
    clientSupabase().then(function (c) {
      var monId = etat.session.user && etat.session.user.id ? etat.session.user.id : null;
      if (!monId) return;
      if (!etat.canauxMarche[monId]) {
        var monCanal = c.channel("rencontre:" + monId, { config: { private: true } });
        etat.canauxMarche[monId] = monCanal;
        brancherCanalMarche(monCanal, monId);
      }
      for (var i = 0; i < amis.length; i++) {
        var idAmi = amis[i].id;
        if (!idAmi || etat.canauxMarche[idAmi]) continue;
        var canal = c.channel("rencontre:" + idAmi, { config: { private: true } });
        etat.canauxMarche[idAmi] = canal;
        brancherCanalMarche(canal, idAmi);
      }
      // v0.2.104 : les canaux viennent d'exister (le premier passage
      // de la volière diffuse dans le vide), mon sac part maintenant.
      diffuserSac();
    }).catch(function () { /* le temps réel est un bonus : la volière vit sans lui */ });
  }

  // Diffuse sur MON canal : seuls mes amis acceptés l'entendent (la
  // policy de la Rencontre les y autorise, dans les deux sens).
  function diffuserMarche(evenement) {
    var monId = etat.session && etat.session.user && etat.session.user.id ? etat.session.user.id : null;
    if (!monId) return;
    var canal = etat.canauxMarche[monId];
    if (!canal) return;
    try {
      canal.send({ type: "broadcast", event: evenement, payload: {} });
    } catch (e) { /* le canal s'est refermé : la prochaine synchronisation suffira */ }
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
    url: function () { return SUPABASE_URL; },
    vendreCarte: vendreCarte, // v0.2.126 : la gravure propose la mise en vente
    mesTropheesCartes: mesTropheesCartes // v0.2.126 : la Cartothèque expose les trophées
  };
})();
