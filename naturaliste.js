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
   d'oiseau identifié dans le navigateur même hors ligne) viendra en
   v0.2.49 : la volière attend ses hôtes.
   v0.2.47 : le volet et le mini-jeu renvoient l'arpenteur vers
   my.plantnet.org par un lien cliquable (création de compte et clé
   API gratuites) ; les liens du Cabinet prennent la livrée d'encre
   de la Guilde (style.css).
   v0.2.48 : la compétence naturaliste attend le livre 2 de la Guilde
   (LIVRE_DEBLOCAGE) : jusqu'au deuxième livre, le Cabinet reste
   fermé, la commission d'herbier n'est pas proposée au journal et le
   bouton 🌿 reste caché. */
(function () {
  "use strict";

  // Le livre où la compétence naturaliste se débloque : le Cabinet
  // n'ouvre qu'au livre 2 de la Guilde. Tant que le premier livre
  // tient l'affiche, LIVRE_ACTUEL reste à 1 ; le passer à 2 le jour
  // où le deuxième livre paraît rouvre le Cabinet à tous.
  var LIVRE_DEBLOCAGE = 2;
  var LIVRE_ACTUEL = 1;

  function debloque() { return LIVRE_ACTUEL >= LIVRE_DEBLOCAGE; }

  function $(id) { return document.getElementById(id); }

  var Core = null;
  var etat = { herbier: [], clePlantnet: "" };

  // ---------- Pl@ntNet : la lettre de créance du Cabinet ----------

  var PLANETNET_URL = "https://my-api.plantnet.org/v2/identify/all";
  var SEUIL_SCORE = 0.25; // en dessous, le Cabinet avoue son ignorance
  var TAILLE_PHOTO_PX = 800; // l'API n'a pas besoin de plus, le réseau non plus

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
    if (Core && typeof Core.sauver === "function") Core.sauver();
    return planche;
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
    var form = new FormData();
    form.append("images", blob, "plante.jpg");
    form.append("organs", organe || "auto");
    var url = PLANETNET_URL +
      "?api-key=" + encodeURIComponent(etat.clePlantnet) +
      "&lang=fr&include-related-images=false";
    return fetch(url, { method: "POST", body: form })
      .then(function (rep) {
        if (!rep.ok) throw new Error("plantnet-" + rep.status);
        return rep.json();
      })
      .then(function (data) { return lireReponsePlantnet(data); });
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
    consigne.textContent = "Photographie une plante (fleur, feuille, fruit ou écorce au choix) : si le Cabinet la nomme et qu'elle est nouvelle de ton herbier, la planche se presse et la commission est rendue.";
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
    apercu.width = 480;
    apercu.height = 360;
    apercu.className = "croquis-photo";
    apercu.style.display = "none";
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
      fin(true, undefined);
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
          if (plancheDe(cle)) {
            message.textContent = "« " + (espece.nom || espece.sci) + " » (" + espece.sci + ") presse déjà dans ton herbier : cherche une plante que ton herbier ignore.";
            return;
          }
          ajouterPlanche({ sci: espece.sci, nom: espece.nom, score: espece.score });
          fin(true, undefined);
        })
        .catch(function () {
          enCours = false;
          message.textContent = "Le Cabinet n'a pas su joindre Pl@ntNet (réseau, lettre de créance ou quota du jour) : presse la planche sur parole en attendant.";
          ouvrirSurParole();
        });
    });
    actions.appendChild(boutonNommer);
    ecran.appendChild(actions);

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
      etat.herbier.length + " planche(s) pressée(s) sur " + etat.herbier.length + " espèce(s) rencontrée(s). Une même espèce ne se presse jamais deux fois : cherche ce que ton herbier ignore encore."
    ));

    var creance = document.createElement("div");
    creance.className = "quete";
    if (etat.clePlantnet) {
      var ok = paragraphe("Lettre de créance Pl@ntNet : enregistrée ✔ (elle ne quitte jamais ton navigateur).");
      creance.appendChild(ok);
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

  // ---------- Init et sauvegarde ----------

  function init(core) {
    Core = core;
    var lu = Core.data.naturaliste;
    if (lu && typeof lu === "object") {
      if (Array.isArray(lu.herbier)) etat.herbier = lu.herbier;
      if (typeof lu.clePlantnet === "string") etat.clePlantnet = lu.clePlantnet;
    }
  }

  function etatPourSauvegarde() {
    return { herbier: etat.herbier, clePlantnet: etat.clePlantnet };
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
    herbiere: herbiere,
    _test: {
      forcerLivre: function (n) { LIVRE_ACTUEL = n; },
      debloque: debloque,
      PLANETNET_URL: PLANETNET_URL,
      SEUIL_SCORE: SEUIL_SCORE,
      ORGANES: ORGANES,
      cleEspece: cleEspece,
      plancheDe: plancheDe,
      ajouterPlanche: ajouterPlanche,
      lireReponsePlantnet: lireReponsePlantnet,
      nommerParPlantnet: nommerParPlantnet,
      herbiere: herbiere,
      etat: function () { return etat; },
      reinitialiser: function () {
        etat = { herbier: [], clePlantnet: "" };
      },
      fixerCore: function (c) { Core = c; }
    }
  };
})();
