/* Amis de la Guilde : le carnet d'amitiés par code d'arpenteur (v0.2.66),
   brique n° 3 du mode en ligne. Pas d'annuaire public : on ne trouve un
   arpenteur QUE par son code, donné de bouche à oreille (ou par pigeon).
   Le bouton « 🤝 Amis » vit à côté de la roue de l'Alliance : l'amitié
   se demande d'égal à égal, sans passer par l'Alliance, et le mode
   Rencontre (opt-in) s'appuiera sur ce graphe distinct : il montrera
   la position à TOUS les amis acceptés, jamais à la seule alliance.
   v0.2.82 : la volière des amis NICHE dans ce volet, sous le carnet
   (le volet volière autonome et le bouton « 🕊 Volière » de la
   colonne Guilde s'effacent) : le bloc replié vient de
   window.VOLIERE.blocAmis(), garde défensive si la volière manque.
   Les règles gravées du design v1 (arbitré le 2026-12-26) tiennent
   toujours : la position ne se partage qu'en mode Rencontre,
   volontairement, jamais en continu, jamais en base.
   Module autonome comme les Comptes : même projet Supabase, même clé
   publique gravée, sa propre bibliothèque chargée à la demande. Tout
   l'arbitrage est tranché côté serveur par les RPC du schéma
   (envoyer_demande_ami, repondre_demande_ami, mes_amis), sous RLS. */
(function () {
  "use strict";

  function $(id) { return document.getElementById(id); }

  // ---------- Réglages du projet (mêmes que comptes.js) ----------

  var SUPABASE_URL = "https://kmhjsptstqzoqkujmptg.supabase.co";
  // Clé publique « anon » du projet, gravée dans l'app (v0.2.65) :
  // publique par design, ce sont les règles RLS du schéma qui protègent
  // la base. Le repli de scellement reste, si le projet migre un jour.
  var CLE_ANON = "sb_publishable_I1Puj8Jr2DkZWzvSWcr-Kg_yUVqMTYf";
  var CLE_STOCKEE = "guilde-cle-supabase";
  var CDN_SUPABASE = "https://unpkg.com/@supabase/supabase-js@2";

  // Le code d'arpenteur, même alphabet que le schéma SQL (sans O/0,
  // I/1, L/U/V : il se dicte à voix haute sans ambiguïté).
  var ALPHABET_CODE = "ABCDEFGHJKMNPQRSTWXYZ23456789";
  var TAILLE_CODE = 6;

  var etat = { client: null, session: null, liste: null };

  // ---------- Clé et code ----------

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
    etat.client = null; // un nouveau projet peut avoir été scellé
    return true;
  }

  function normaliser(code) {
    return String(code || "").trim().toUpperCase();
  }

  function conforme(code) {
    for (var i = 0; i < code.length; i++) {
      if (ALPHABET_CODE.indexOf(code.charAt(i)) === -1) return false;
    }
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

  function champ(id, libelle) {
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

  function bouton(texte, action) {
    var b = document.createElement("button");
    b.type = "button";
    b.className = "comptes-action";
    b.textContent = texte;
    b.addEventListener("click", action);
    return b;
  }

  function message(texte) {
    if ($("amis-message")) $("amis-message").textContent = texte;
  }

  function vider(corps) { corps.textContent = ""; }

  function valeur(id) {
    var el = $(id);
    return el ? String(el.value || "").trim() : "";
  }

  function erreurTexte(e) {
    if (!e) return "La Guilde rencontre un obstacle inconnu.";
    if (e.message === "cle") return "La clé publique du projet manque : scelle-la d'abord.";
    if (e.message === "hors_ligne") return "Hors ligne : le carnet attend le retour du réseau.";
    if (e.message === "bibliotheque") return "La bibliothèque Supabase n'a pu être chargée : le réseau se dérobe.";
    return "La Guilde rencontre un obstacle : " + String(e && e.message ? e.message : e);
  }

  // Une ligne de lien : le pseudo, le code, et le verdict demandé.
  function lien(pseudo, code, sentence, actions) {
    var ligne = document.createElement("div");
    ligne.className = "amis-lien";
    var nom = document.createElement("strong");
    nom.textContent = pseudo;
    ligne.appendChild(nom);
    var codeEl = document.createElement("span");
    codeEl.className = "amis-code";
    codeEl.textContent = code;
    ligne.appendChild(codeEl);
    if (sentence) ligne.appendChild(paragraphe(sentence));
    for (var i = 0; i < (actions || []).length; i++) ligne.appendChild(actions[i]);
    return ligne;
  }

  // ---------- Les visages du volet ----------

  function rendreHorsLigne(corps) {
    var c = carte();
    c.appendChild(titre("Hors ligne"));
    c.appendChild(paragraphe("Le carnet d'amitiés attend le retour du réseau. L'exploration, elle, continue : rien ne se perd sur ton appareil."));
    corps.appendChild(c);
  }

  function rendreCle(corps) {
    var c = carte();
    c.appendChild(titre("Sceller la clé publique"));
    c.appendChild(paragraphe("Ouvre le projet Supabase de la Guilde, Settings puis API : copie la clé « anon public ». C'est une clé publique par design (ce sont les règles RLS du schéma supabase-schema.sql qui protègent la base), elle peut vivre sur ton appareil."));
    var bloc = champ("amis-cle", "Clé publique (anon)");
    c.appendChild(bloc);
    c.appendChild(bouton("Sceller cette clé", function () {
      var v = valeur("amis-cle");
      if (!v) { message("Colle d'abord la clé publique, arpenteur."); return; }
      configurer(v);
      rafraichir().then(function () {
        message("Clé scellée sur ton appareil.");
        return null;
      });
    }));
    corps.appendChild(c);
  }

  function rendreSansSession(corps) {
    var c = carte();
    c.appendChild(titre("Prends rang dans la Guilde"));
    c.appendChild(paragraphe("L'amitié se scelle entre comptes : ouvre d'abord un compte d'arpenteur (ou reprends ta session) pour échanger les codes, puis reviens ici."));
    c.appendChild(bouton("Ouvrir les comptes", function () {
      if (window.COMPTES && typeof window.COMPTES.ouvrir === "function") {
        window.COMPTES.ouvrir();
      }
    }));
    corps.appendChild(c);
  }

  function rendreCarnet(corps) {
    var liste = etat.liste || [];

    // Inviter : le code, seul chemin vers un arpenteur.
    var c1 = carte();
    c1.appendChild(titre("Inviter un arpenteur"));
    c1.appendChild(paragraphe("Dicte-lui ta demande par son code d'arpenteur, six caractères reçus de sa bouche (pas d'annuaire : le code est le seul chemin vers lui)."));
    c1.appendChild(champ("amis-code", "Code d'arpenteur"));
    c1.appendChild(bouton("Envoyer la demande", function () { envoyerDemande(); }));
    corps.appendChild(c1);

    // Les demandes reçues : accepter ou refuser, d'égal à égal.
    var c2 = carte();
    c2.appendChild(titre("Demandes reçues"));
    var recues = liste.filter(function (l) {
      return l.statut === "en_attente" && !l.moi_demandeur;
    });
    if (recues.length === 0) {
      c2.appendChild(paragraphe("Aucune demande reçue pour l'heure."));
    } else {
      for (var i = 0; i < recues.length; i++) {
        (function (l) {
          var accepter = bouton("Accepter", function () { repondre(l.id_demande, true); });
          var refuser = bouton("Refuser", function () { repondre(l.id_demande, false); });
          c2.appendChild(lien(l.pseudo, l.code_arpenteur, "demande ton amitié", [accepter, refuser]));
        })(recues[i]);
      }
    }
    corps.appendChild(c2);

    // Le carnet : les amis acceptés, et les demandes en route.
    var c3 = carte();
    c3.appendChild(titre("Ton carnet d'amis"));
    var acceptes = liste.filter(function (l) { return l.statut === "accepte"; });
    if (acceptes.length === 0) {
      c3.appendChild(paragraphe("Ton carnet est vide : échange tes codes d'arpenteur, de bouche à oreille ou par pigeon, pour vous retrouver."));
    } else {
      for (var j = 0; j < acceptes.length; j++) {
        c3.appendChild(lien(acceptes[j].pseudo, acceptes[j].code_arpenteur, "au carnet", []));
      }
    }
    var enRoute = liste.filter(function (l) {
      return l.statut === "en_attente" && l.moi_demandeur;
    });
    c3.appendChild(paragraphe("Demandes en route :"));
    if (enRoute.length === 0) {
      c3.appendChild(paragraphe("aucune, pour l'heure."));
    } else {
      for (var k = 0; k < enRoute.length; k++) {
        c3.appendChild(lien(enRoute[k].pseudo, enRoute[k].code_arpenteur, "en attente de réponse", []));
      }
    }
    c3.appendChild(paragraphe("Et la règle gravée : la position d'un arpenteur ne se partagera jamais en continu, rien n'est jamais enregistré. Seul le mode Rencontre, activé volontairement, la montrera à tous tes amis le temps de l'activation."));
    corps.appendChild(c3);
  }

  // ---------- Le rendu du volet ----------
  // dessiner : peint le volet depuis l'état courant, sans réseau.
  // rafraichir : va chercher session et carnet au grand livre, puis dessine.

  function dessiner() {
    var corps = $("corps-amis");
    if (!corps) return;
    vider(corps);
    message("");
    if (typeof navigator !== "undefined" && navigator.onLine === false) {
      rendreHorsLigne(corps);
      return;
    }
    if (!cle()) { rendreCle(corps); return; }
    if (!etat.session) { rendreSansSession(corps); return; }
    rendreCarnet(corps);
    // v0.2.82 : la volière des amis niche sous le carnet (bloc replié,
    // le volet volière autonome et le bouton de la colonne Guilde
    // s'effacent) ; garde défensive si le module manque.
    if (window.VOLIERE && typeof window.VOLIERE.blocAmis === "function") {
      corps.appendChild(window.VOLIERE.blocAmis());
    }
    // v0.2.89 : le mode Rencontre niche sous la volière (opt-in, jamais
    // d'auto-extinction ; marqueurs d'encre éphémères) ; garde défensive
    // si le module manque.
    if (window.RENCONTRE && typeof window.RENCONTRE.bloc === "function") {
      corps.appendChild(window.RENCONTRE.bloc());
    }
  }

  function chargerListe(c) {
    return c.rpc("mes_amis").then(function (rep) {
      if (rep && rep.error) throw rep.error;
      etat.liste = (rep && rep.data) || [];
      return null;
    });
  }

  function rafraichir() {
    var corps = $("corps-amis");
    if (!corps) return Promise.resolve(null);
    vider(corps);
    message("");
    if (typeof navigator !== "undefined" && navigator.onLine === false) {
      rendreHorsLigne(corps);
      return Promise.resolve(null);
    }
    if (!cle()) { rendreCle(corps); return Promise.resolve(null); }
    corps.appendChild(paragraphe("Le carnet s'ouvre..."));
    // La chaîne est RENDUE : les messages de l'appelant (demande envoyée,
    // ami au carnet, clé scellée) se posent APRÈS le rechargement, sans
    // quoi dessiner les effacerait.
    return clientSupabase().then(function (c) {
      return c.auth.getSession().then(function (rep) {
        etat.session = rep && rep.data && rep.data.session ? rep.data.session : null;
        if (!etat.session) {
          etat.liste = null;
          dessiner();
          return null;
        }
        return chargerListe(c).then(function () {
          dessiner();
          return null;
        });
      });
    }).catch(function (e) {
      vider(corps);
      corps.appendChild(paragraphe(erreurTexte(e)));
      return null;
    });
  }

  // ---------- Demander, répondre ----------

  function envoyerDemande() {
    var code = normaliser(valeur("amis-code"));
    if (code.length !== TAILLE_CODE || !conforme(code)) {
      message("Six caractères de l'alphabet des codes (sans O ni 0, I ni 1) : vérifie le code, arpenteur.");
      return;
    }
    message("La demande prend la route...");
    clientSupabase().then(function (c) {
      return c.rpc("envoyer_demande_ami", { code: code }).then(function (rep) {
        if (rep && rep.error) throw rep.error;
        var verdict = rep && rep.data ? rep.data : "";
        if (verdict === "envoyee") {
          rafraichir().then(function () {
            message("Demande envoyée : " + code + " décidera à son retour.");
            return null;
          });
          return null;
        }
        if (verdict === "inconnu") { message("Aucun arpenteur ne porte ce code : vérifie les six caractères."); return null; }
        if (verdict === "soi_meme") { message("C'est ton propre code : on ne se demande pas en ami soi-même."); return null; }
        if (verdict === "deja_liens") { message("Un lien existe déjà avec cet arpenteur, ou la demande est déjà en route."); return null; }
        if (verdict === "hors_session") { message("Session refermée : reprends-la aux Comptes, puis reviens."); return null; }
        message("La Guilde hésite sur ce verdict : " + (verdict || "silence du grand livre") + ".");
        return null;
      });
    }).catch(function (e) { message(erreurTexte(e)); });
  }

  function repondre(id, accepte) {
    message(accepte ? "Le lien se grave..." : "La demande se referme...");
    clientSupabase().then(function (c) {
      return c.rpc("repondre_demande_ami", { id_demande: id, accepte: accepte }).then(function (rep) {
        if (rep && rep.error) throw rep.error;
        var verdict = rep && rep.data ? rep.data : "";
        if (verdict === "repondu") {
          rafraichir().then(function () {
            message(accepte ? "Nouvel ami au carnet !" : "Demande refermée sans suite.");
            return null;
          });
          return null;
        }
        if (verdict === "introuvable") {
          rafraichir().then(function () {
            message("Cette demande n'est plus sur la table.");
            return null;
          });
          return null;
        }
        if (verdict === "hors_session") { message("Session refermée : reprends-la aux Comptes, puis reviens."); return null; }
        message("La Guilde hésite sur ce verdict : " + (verdict || "silence du grand livre") + ".");
        return null;
      });
    }).catch(function (e) { message(erreurTexte(e)); });
  }

  // ---------- Ouvrir le volet (mécanique des autres volets, en autonome) ----------

  function ouvrir() {
    var volets = document.querySelectorAll(".volet");
    for (var i = 0; i < volets.length; i++) volets[i].classList.add("cache");
    if ($("voile")) $("voile").classList.remove("cache");
    if ($("volet-amis")) {
      $("volet-amis").classList.remove("cache");
      rafraichir();
    }
  }

  function demarrer() {
    var boutonBarre = $("btn-amis");
    if (boutonBarre) boutonBarre.addEventListener("click", ouvrir);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", demarrer);
  } else {
    demarrer();
  }

  window.AMIS = {
    ouvrir: ouvrir,
    rendre: dessiner,
    rafraichir: rafraichir,
    configurer: configurer,
    session: function () { return etat.session; },
    liste: function () { return etat.liste; },
    url: function () { return SUPABASE_URL; }
  };
})();
