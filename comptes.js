/* Comptes de la Guilde : l'annuaire des arpenteurs, brique n° 2 du mode
   en ligne (v0.2.64). Le projet Supabase de la Guilde est créé
   (https://kmhjsptstqzoqkujmptg.supabase.co, schéma supabase-schema.sql
   versionné au repo) ; ce module ouvre le volet « 🪪 Comptes » :
   inscription et connexion par courriel, code d'arpenteur à six
   caractères gravé à l'inscription (l'identité que l'on partage pour se
   retrouver : il n'existe pas d'annuaire public, on ne trouve quelqu'un
   que par son code), profil tenu à jour depuis la progression locale
   (rang, XP, feuilles), copie du code, déconnexion.
   Les règles gravées du design v1 (arbitré le 2026-12-26) :
   - la position d'un arpenteur ne se partage JAMAIS en continu et
     n'est jamais enregistrée en base (aucune table de positions : le
     mode Rencontre, opt-in, passera par un canal realtime éphémère) ;
   - le solo reste jouable hors ligne : sans réseau ou sans clé, le
     volet le dit et l'exploration continue sans rien perdre ;
   - la clé « anon » est PUBLIQUE et gravée dans l'app : ce sont les
     règles RLS du schéma qui protègent les données, pas le secret de
     la clé, et aucun utilisateur n'a rien à coller.
   Module autonome comme l'Almanach et l'Alliance : aucune dépendance
   aux autres scripts, la progression se lit dans Core si le jeu est là
   (rang et XP réels), la bibliothèque supabase-js ne se charge qu'en
   ligne et à la demande. */
(function () {
  "use strict";

  function $(id) { return document.getElementById(id); }

  // ---------- Réglages du projet (Settings → API du dashboard) ----------

  var SUPABASE_URL = "https://kmhjsptstqzoqkujmptg.supabase.co";
  // Clé publique « anon » du projet, gravée dans l'app (v0.2.65) : elle
  // est publique par design, ce sont les règles RLS du schéma
  // supabase-schema.sql qui protègent la base, aucun utilisateur n'a à la
  // coller. Le volet garde un champ de scellement en repli discret : si
  // le projet migre un jour, la nouvelle clé se scelle sur l'appareil
  // sans attendre une mise à jour.
  var CLE_ANON = "sb_publishable_I1Puj8Jr2DkZWzvSWcr-Kg_yUVqMTYf";
  var CLE_STOCKEE = "guilde-cle-supabase";
  var CDN_SUPABASE = "https://unpkg.com/@supabase/supabase-js@2";

  // Le code d'arpenteur, même alphabet que le schéma SQL (sans O/0,
  // I/1, L/U/V : il se dicte à voix haute sans ambiguïté).
  var ALPHABET_CODE = "ABCDEFGHJKMNPQRSTWXYZ23456789";
  var TAILLE_CODE = 6;

  var etat = { client: null, session: null, profil: null };

  // ---------- Clé et code ----------

  function cle() {
    if (CLE_ANON) return CLE_ANON;
    try {
      return localStorage.getItem(CLE_STOCKEE) || "";
    } catch (e) { return ""; }
  }

  // Sceller la clé publique sur l'appareil.
  function configurer(c) {
    var valeur = String(c || "").trim();
    if (!valeur) return false;
    try { localStorage.setItem(CLE_STOCKEE, valeur); } catch (e) { /* appareil privé */ }
    etat.client = null; // un nouveau projet peut avoir été scellé
    return true;
  }

  function genererCode() {
    var code = "";
    for (var i = 0; i < TAILLE_CODE; i++) {
      code += ALPHABET_CODE.charAt(Math.floor(Math.random() * ALPHABET_CODE.length));
    }
    return code;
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

  // ---------- Le profil, côté Guilde ----------

  function progressionLocale() {
    try {
      if (window.Core && window.Core.data && typeof window.Core.rangTitre === "function") {
        return {
          rang: window.Core.rangTitre(),
          xp: window.Core.data.xp || 0,
          feuilles: window.Core.data.cases || 0
        };
      }
    } catch (e) { /* sans Core, le profil reste celui de la base */ }
    return null;
  }

  function pseudoLocal() {
    var u = etat.session && etat.session.user ? etat.session.user : null;
    var meta = u && u.user_metadata ? u.user_metadata : null;
    return (meta && meta.pseudo) ? String(meta.pseudo).trim() : "Arpenteur";
  }

  function chargerProfil(c) {
    var id = etat.session.user.id;
    return c.from("profils")
      .select("id,pseudo,code_arpenteur,rang,xp,feuilles")
      .eq("id", id)
      .maybeSingle()
      .then(function (rep) {
        if (rep && rep.data) { etat.profil = rep.data; return etat.profil; }
        if (rep && rep.error) { return null; } // le schéma n'est pas encore passé
        return creerProfil(c, id); // le trigger n'a pas (encore) répondu
      });
  }

  function creerProfil(c, id) {
    var essais = 0;
    function tenter() {
      essais++;
      var fiche = { id: id, pseudo: pseudoLocal(), code_arpenteur: genererCode() };
      return c.from("profils").insert(fiche).select().single().then(function (rep) {
        if (rep && rep.data) { etat.profil = rep.data; return etat.profil; }
        if (rep && rep.error && String(rep.error.code) === "23505" && essais < 5) {
          return tenter(); // collision de code, on en grave un autre
        }
        return null;
      });
    }
    return tenter();
  }

  // La feuille de route locale rejoint le grand livre (rang, XP,
  // feuilles) : le solo reste la source, la base en garde la copie.
  function tenirAJour(c) {
    var prog = progressionLocale();
    if (!prog || !etat.profil) return Promise.resolve(null);
    return c.from("profils")
      .update({ rang: prog.rang, xp: prog.xp, feuilles: prog.feuilles })
      .eq("id", etat.session.user.id)
      .then(function (rep) {
        if (!rep || !rep.error) {
          etat.profil.rang = prog.rang;
          etat.profil.xp = prog.xp;
          etat.profil.feuilles = prog.feuilles;
        }
        return null;
      });
  }

  // ---------- Petits outils de parchemin ----------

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

  function champ(id, libelle, type) {
    var bloc = document.createElement("label");
    bloc.className = "comptes-champ";
    bloc.setAttribute("for", id);
    bloc.textContent = libelle;
    var input = document.createElement("input");
    input.id = id;
    input.type = type || "text";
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
    if ($("comptes-message")) $("comptes-message").textContent = texte;
  }

  function vider(corps) { corps.textContent = ""; }

  function valeur(id) {
    var el = $(id);
    return el ? String(el.value || "").trim() : "";
  }

  function texteDe(el) {
    var t = el.textContent || "";
    for (var i = 0; i < el.children.length; i++) t += " " + texteDe(el.children[i]);
    return t;
  }

  function traduire(err) {
    var m = String(err && err.message ? err.message : err || "");
    if (m.indexOf("already registered") !== -1 || m.indexOf("already been registered") !== -1) {
      return "ce courriel a déjà un compte dans le grand livre : reprends plutôt ta session.";
    }
    if (m.indexOf("Invalid login") !== -1) return "courriel ou mot de passe inconnu de la Guilde.";
    if (m.indexOf("at least 6") !== -1) return "le mot de passe demande six caractères au moins.";
    if (m.indexOf("Failed to fetch") !== -1) return "le réseau se dérobe.";
    return m || "erreur inconnue.";
  }

  function erreurTexte(e) {
    if (!e) return "La Guilde rencontre un obstacle inconnu.";
    if (e.message === "cle") return "La clé publique du projet manque : scelle-la d'abord.";
    if (e.message === "hors_ligne") return "Hors ligne : le grand livre attend le retour du réseau.";
    if (e.message === "bibliotheque") return "La bibliothèque Supabase n'a pu être chargée : le réseau se dérobe.";
    return "La Guilde rencontre un obstacle : " + traduire(e);
  }

  // ---------- Les trois visages du volet ----------

  function rendreHorsLigne(corps) {
    var c = carte();
    c.appendChild(titre("Hors ligne"));
    c.appendChild(paragraphe("Le grand livre des comptes attend le retour du réseau. L'exploration, elle, continue : la Guilde tient ta feuille de route en réserve sur ton appareil, rien ne se perd."));
    corps.appendChild(c);
  }

  function rendreCle(corps) {
    var c = carte();
    c.appendChild(titre("Sceller la clé publique"));
    c.appendChild(paragraphe("Ouvre le projet Supabase de la Guilde, Settings puis API : copie la clé « anon public ». C'est une clé publique par design (ce sont les règles RLS du schéma supabase-schema.sql qui protègent la base), elle peut vivre sur ton appareil."));
    var bloc = document.createElement("label");
    bloc.className = "comptes-champ";
    bloc.setAttribute("for", "comptes-cle");
    bloc.textContent = "Clé publique (anon)";
    var input = document.createElement("input");
    input.id = "comptes-cle";
    input.type = "text";
    bloc.appendChild(input);
    c.appendChild(bloc);
    c.appendChild(bouton("Sceller cette clé", function () {
      var v = valeur("comptes-cle");
      if (!v) { message("Colle d'abord la clé publique, arpenteur."); return; }
      configurer(v);
      // le message se pose après, le rafraîchissement l'efface
      rafraichir();
      message("Clé scellée sur ton appareil.");
    }));
    corps.appendChild(c);
  }

  function rendreFormulaires(corps) {
    var c1 = carte();
    c1.appendChild(titre("Ouvrir un compte d'arpenteur"));
    c1.appendChild(paragraphe("Un courriel, un mot de passe (six caractères au moins), et la Guilde te remet ton code d'arpenteur : six caractères, l'identité à partager pour se retrouver. Il n'existe pas d'annuaire : on ne trouve quelqu'un que par son code."));
    c1.appendChild(champ("comptes-pseudo", "Pseudonyme d'arpenteur"));
    c1.appendChild(champ("comptes-email", "Courriel", "email"));
    c1.appendChild(champ("comptes-mdp", "Mot de passe", "password"));
    c1.appendChild(bouton("Prendre rang dans la Guilde", function () { inscrire(); }));
    corps.appendChild(c1);

    var c2 = carte();
    c2.appendChild(titre("Reprendre sa session"));
    c2.appendChild(champ("comptes-email-conn", "Courriel", "email"));
    c2.appendChild(champ("comptes-mdp-conn", "Mot de passe", "password"));
    c2.appendChild(bouton("Reprendre sa session", function () { connecter(); }));
    corps.appendChild(c2);
  }

  function rendreProfil(corps) {
    var p = etat.profil;
    var c = carte();
    c.appendChild(titre(p.pseudo));
    var rang = document.createElement("p");
    rang.textContent = "Rang : " + (p.rang || "Apprenti") + " · " + (p.xp || 0) + " XP · " + (p.feuilles || 0) + " feuilles";
    c.appendChild(rang);
    c.appendChild(paragraphe("Ton code d'arpenteur, à partager pour se retrouver (pas d'annuaire : ce code est le seul chemin vers toi) :"));
    var code = document.createElement("div");
    code.className = "comptes-code";
    code.textContent = p.code_arpenteur || "";
    c.appendChild(code);
    var ligne = document.createElement("div");
    ligne.className = "comptes-actions";
    ligne.appendChild(bouton("Copier le code", function () { copierCode(p.code_arpenteur); }));
    ligne.appendChild(bouton("Se déconnecter", function () { deconnecter(); }));
    c.appendChild(ligne);
    c.appendChild(paragraphe("Et la règle gravée : la position d'un arpenteur ne se partagera jamais en continu, rien n'est jamais enregistré. Seul le mode Rencontre, activé volontairement, la montrera à tous tes amis le temps de l'activation."));
    corps.appendChild(c);
  }

  // ---------- Le rendu du volet ----------
  // dessiner : peint le volet depuis l'état courant, sans réseau.
  // rafraichir : va chercher session et profil au grand livre, puis dessine.

  function dessiner() {
    var corps = $("corps-comptes");
    if (!corps) return;
    vider(corps);
    message("");
    if (typeof navigator !== "undefined" && navigator.onLine === false) {
      rendreHorsLigne(corps);
      return;
    }
    if (!cle()) { rendreCle(corps); return; }
    if (!etat.session || !etat.profil) { rendreFormulaires(corps); return; }
    rendreProfil(corps);
  }

  function rafraichir() {
    var corps = $("corps-comptes");
    if (!corps) return;
    vider(corps);
    message("");
    if (typeof navigator !== "undefined" && navigator.onLine === false) {
      rendreHorsLigne(corps);
      return;
    }
    if (!cle()) { rendreCle(corps); return; }
    corps.appendChild(paragraphe("Le grand livre s'ouvre..."));
    clientSupabase().then(function (c) {
      return c.auth.getSession().then(function (rep) {
        etat.session = rep && rep.data && rep.data.session ? rep.data.session : null;
        if (!etat.session) {
          etat.profil = null;
          vider(corps);
          rendreFormulaires(corps);
          return null;
        }
        return chargerProfil(c).then(function () { return tenirAJour(c); }).then(function () {
          dessiner();
          return null;
        });
      });
    }).catch(function (e) {
      vider(corps);
      corps.appendChild(paragraphe(erreurTexte(e)));
    });
  }

  // ---------- Inscription, connexion, déconnexion ----------

  function apresAuth(c, rep) {
    if (!rep || rep.error) {
      message("La Guilde refuse : " + (rep && rep.error ? traduire(rep.error) : "erreur inconnue."));
      return null;
    }
    var sess = rep.data ? (rep.data.session || null) : null;
    if (!sess) {
      message("Compte créé. Confirme ton courriel si le Grand Maître te le demande, puis reprends ta session.");
      return null;
    }
    etat.session = sess;
    return chargerProfil(c).then(function () { return tenirAJour(c); }).then(function () {
      dessiner();
      return null;
    });
  }

  function inscrire() {
    var pseudo = valeur("comptes-pseudo");
    var email = valeur("comptes-email");
    var mdp = valeur("comptes-mdp");
    if (!pseudo || !email || mdp.length < 6) {
      message("Pseudonyme, courriel et mot de passe (six caractères au moins) : la Guilde exige les trois.");
      return;
    }
    message("Le sceau se grave...");
    clientSupabase().then(function (c) {
      return c.auth.signUp({ email: email, password: mdp, options: { data: { pseudo: pseudo } } })
        .then(function (rep) { return apresAuth(c, rep); });
    }).catch(function (e) { message(erreurTexte(e)); });
  }

  function connecter() {
    var email = valeur("comptes-email-conn");
    var mdp = valeur("comptes-mdp-conn");
    if (!email || !mdp) {
      message("Courriel et mot de passe : la Guilde exige les deux.");
      return;
    }
    message("Le grand livre feuillette...");
    clientSupabase().then(function (c) {
      return c.auth.signInWithPassword({ email: email, password: mdp })
        .then(function (rep) { return apresAuth(c, rep); });
    }).catch(function (e) { message(erreurTexte(e)); });
  }

  function deconnecter() {
    clientSupabase().then(function (c) {
      return c.auth.signOut();
    }).then(function () {
      etat.session = null;
      etat.profil = null;
      dessiner();
      message("Session refermée. Le grand livre se souviendra.");
    }).catch(function (e) { message(erreurTexte(e)); });
  }

  function copierCode(texte) {
    var code = String(texte || "");
    if (typeof navigator !== "undefined" && navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(code).then(function () {
        message("Code copié : " + code);
      }, function () {
        message("Copie impossible ; voici ton code : " + code);
      });
      return;
    }
    message("Copie impossible ; voici ton code : " + code);
  }

  // ---------- Ouvrir le volet (mécanique des autres volets, en autonome) ----------

  function ouvrir() {
    var volets = document.querySelectorAll(".volet");
    for (var i = 0; i < volets.length; i++) volets[i].classList.add("cache");
    if ($("voile")) $("voile").classList.remove("cache");
    if ($("volet-comptes")) {
      $("volet-comptes").classList.remove("cache");
      rafraichir();
    }
  }

  function demarrer() {
    var boutonBarre = $("btn-comptes");
    if (boutonBarre) boutonBarre.addEventListener("click", ouvrir);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", demarrer);
  } else {
    demarrer();
  }

  window.COMPTES = {
    ouvrir: ouvrir,
    rendre: dessiner,
    rafraichir: rafraichir,
    configurer: configurer,
    genererCode: genererCode,
    session: function () { return etat.session; },
    profil: function () { return etat.profil; },
    url: function () { return SUPABASE_URL; }
  };
})();
