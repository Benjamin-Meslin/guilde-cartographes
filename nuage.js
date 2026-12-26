/* Le Nuage de la Guilde : la sauvegarde de compte (v0.2.73).
 * Incident du 2026-12-26 : Benjamin a perdu histoire, styles et
 * collectionnables au « Effacer et réinitialiser » du site (la
 * sauvegarde locale vit dans le stockage du site : le vidage l'emporte,
 * l'export manuel était le seul filet). Le Nuage corrige le fond :
 * quand une session de compte vit, chaque sauvegarde locale part aussi
 * dans la base Supabase (table sauvegardes : une ligne par arpenteur,
 * RLS, personne d'autre ne la lit ni ne l'écrit), au plus une copie par
 * minute (l'appareil reste la source de vérité, le nuage est une copie).
 * Au démarrage, si le nuage garde une copie PLUS RÉCENTE que celle de
 * l'appareil (ou que l'appareil repart de zéro), le jeu propose de la
 * reprendre : vider les données du site ne perd plus rien.
 * Module autonome, jamais bloquant : sans session, sans clé ou hors
 * ligne, il se tait et le jeu reste exactement celui d'avant.
 * Sortie attendue du harnais : « RÉSULTAT : X test(s) passé(s), 0 échec(s) sur N ».
 */
"use strict";

(function () {
  var SUPABASE_URL = "https://kmhjsptstqzoqkujmptg.supabase.co";
  // Clé publique « anon » du projet, gravée dans l'app (v0.2.65) :
  // publique par design, ce sont les règles RLS du schéma qui protègent
  // la base. Le repli de scellement reste, si le projet migre un jour.
  var CLE_ANON = "sb_publishable_I1Puj8Jr2DkZWzvSWcr-Kg_yUVqMTYf";
  var CLE_STOCKEE = "guilde-cle-supabase";
  var CDN_SUPABASE = "https://unpkg.com/@supabase/supabase-js@2";

  // Miroir de la clé de sauvegarde de script.js (CLE_SAUVEGARDE) : le
  // Nuage relit l'horodatage de l'appareil pour comparer, sans dépendre
  // des internals de Core au moment de la comparaison.
  var CLE_SAUVEGARDE = "guilde-cartographes-v1";
  var TAILLE_MAX = 2000000; // 2 Mo : un coffre de sauvegarde, pas un grenier
  var THROTTLE_MS = 60000;  // une copie par minute au plus
  var VEILLE_MS = 5000;     // la veille guette la session qui se réveille

  var etat = { client: null, dernierEnvoi: 0, uidVeille: null, propose: false };

  // ---------- Clé ----------

  function cle() {
    if (CLE_ANON) return CLE_ANON;
    try {
      return localStorage.getItem(CLE_STOCKEE) || "";
    } catch (e) { return ""; }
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
      // Le client partage la session persistée avec comptes.js, amis.js,
      // voliere.js et alliance.js (même projet, même stockage).
      etat.client = sup.createClient(SUPABASE_URL, laCle);
      return etat.client;
    });
  }

  // ---------- Session et horodatage ----------

  function sessionComptes() {
    try {
      if (window.COMPTES && typeof window.COMPTES.session === "function") {
        return window.COMPTES.session();
      }
    } catch (e) { /* comptes.js n'est pas là : pas de nuage */ }
    return null;
  }

  function uid() {
    var s = sessionComptes();
    return s && s.user ? s.user.id : null;
  }

  // L'horodatage de l'appareil : 0 si la sauvegarde locale manque ou
  // date d'avant la v0.2.73 (le nuage, s'il existe, propose alors).
  function dateMajLocale() {
    try {
      var brut = localStorage.getItem(CLE_SAUVEGARDE);
      if (!brut) return 0;
      var lu = JSON.parse(brut);
      if (typeof lu.dateMaj === "number") return lu.dateMaj;
      return 0;
    } catch (e) { return 0; }
  }

  // ---------- Écrire dans le nuage ----------

  function enregistrer(contenu) {
    var s = sessionComptes();
    if (!s || !s.user) return; // pas de session : la copie attendra la prochaine sauvegarde
    var texte = JSON.stringify(contenu || {});
    if (texte.length > TAILLE_MAX) return; // trop lourd : l'appareil reste seul juge
    var maintenant = Date.now();
    if (maintenant - etat.dernierEnvoi < THROTTLE_MS) return; // le pas de minute
    etat.dernierEnvoi = maintenant;
    clientSupabase().then(function (client) {
      return client.from("sauvegardes").upsert({
        arpenteur: s.user.id,
        contenu: contenu,
        taille: texte.length,
        maj_le: new Date().toISOString()
      });
    }).then(function (rep) {
      if (rep && rep.error) throw new Error("upsert");
    }).catch(function () {
      // Hors ligne, clé absente ou session refermée : la copie repartira
      // au prochain passage, rien ne se perd sur l'appareil.
      etat.dernierEnvoi = 0;
    });
  }

  // ---------- Lire et proposer ----------

  function lireNuage(id) {
    return clientSupabase().then(function (client) {
      return client.from("sauvegardes").select("contenu, taille, maj_le")
        .eq("arpenteur", id).maybeSingle();
    }).then(function (rep) {
      if (rep && rep.error) throw new Error("select");
      return rep && rep.data ? rep.data : null;
    });
  }

  // Comparer l'appareil au nuage, une fois par session apparue :
  // nuage plus récent (ou appareil vide) : proposer de reprendre ;
  // sinon : rafraîchir le nuage depuis l'appareil.
  function verifier() {
    var id = uid();
    if (!id || etat.propose) return;
    etat.propose = true;
    lireNuage(id).then(function (ligne) {
      var locale = dateMajLocale();
      if (!ligne || !ligne.contenu) {
        // Aucune copie dans le nuage : l'appareil ouvre le compte.
        if (window.Core && typeof window.Core.contenuPourNuage === "function") {
          enregistrer(window.Core.contenuPourNuage());
        }
        return;
      }
      var nuageMaj = 0;
      if (typeof ligne.contenu.dateMaj === "number") {
        nuageMaj = ligne.contenu.dateMaj;
      } else if (typeof ligne.contenu.date === "string") {
        nuageMaj = Date.parse(ligne.contenu.date) || 0;
      }
      if (nuageMaj > locale) {
        var quand = new Date(nuageMaj).toLocaleString("fr-FR");
        var reprendre = window.confirm(
          "Le Nuage de la Guilde garde une sauvegarde de ton compte plus récente que celle de cet appareil (" +
          quand + ").\n\nOK : la copie du nuage reprend ici.\nAnnuler : l'appareil garde sa sauvegarde.");
        if (reprendre && window.Core && typeof window.Core.restaurerContenu === "function") {
          if (window.Core.restaurerContenu(JSON.stringify(ligne.contenu))) {
            setTimeout(function () { location.reload(); }, 900);
          }
        }
      } else {
        // L'appareil est à jour ou en avance : il rafraîchit le nuage.
        if (window.Core && typeof window.Core.contenuPourNuage === "function") {
          enregistrer(window.Core.contenuPourNuage());
        }
      }
    }).catch(function () { /* pas de nuage aujourd'hui */ });
  }

  // ---------- La veille : guetter la session qui se réveille ----------

  function veiller() {
    var id = uid();
    if (id && id !== etat.uidVeille) {
      etat.uidVeille = id;
      etat.propose = false;
      verifier();
    }
    if (!id) etat.uidVeille = null; // déconnecté : prêt pour la prochaine session
    setTimeout(veiller, VEILLE_MS);
  }

  function demarrer() {
    setTimeout(veiller, 1200); // le temps que comptes.js restaure sa session
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", demarrer);
  } else {
    demarrer();
  }

  window.NUAGE = {
    enregistrer: enregistrer, // appelé par Core.sauver() (facultatif, jamais bloquant)
    verifier: verifier        // comparaison immédiate appareil/nuage (harnais)
  };
})();
