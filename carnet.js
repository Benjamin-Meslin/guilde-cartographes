/* Le Carnet de croquis de la Guilde.
   La Guilde n'achète pas que des cartes : ses arpenteurs dessinent ce
   qu'ils voient. Chaque croquis ou fresque RÉUSSI se colle ici, sur une
   page de papier : la photo sous le tracé, telle qu'elle fut rendue.
   v0.2.50 : le carnet ouvre. Trois onglets tiennent la plume :
   🌱 Botaniste (croquis de plante : la commission d'Hortense attend le
   livre 2), 🏞️ Paysagiste (croquis de paysage rendus à la Guilde) et
   🎨 Street-artiste (fresques urbaines rendues à la Guilde). Huit pages
   par onglet : le carnet n'est pas une poubelle, déchire une page pour
   en libérer une. Les pages voyagent dans la sauvegarde (et l'export),
   avec les dessins en JPEG raisonnable : le carnet reste dans le
   navigateur. Les cinq encres du mini-jeu (noire, sanguine, indigo,
   vert feuille, ocre) datent de la même version.
   v0.2.54 : l'onglet Botaniste attend le livre 2. Tant que le Cabinet du
   naturaliste n'a pas déclaré la Guilde ouverte à son second livre,
   l'onglet ne se montre pas et aucune planche ne s'y sauvegarde.
   v0.2.59 : le Carnet relié cuir de la graineterie de Timothée Sauvage
   élargit le carnet : douze pages par onglet au lieu de huit, le
   réglage se repose au boot comme à l'achat (l'achat vit dans la
   sauvegarde boutique, le réglage vient de commissions.js).
   v0.2.87 : LES FRESQUES CARTOGRAPHIÉES. Chaque fresque urbaine
   rendue à la Guilde se dresse sur la carte, là où l'arpenteur
   l'a photographiée (patron des stations ✿ du Cabinet du
   naturaliste) : la page Street-artiste porte sa position, le
   5e argument d'ajouterDessin est OPTIONNEL (les pages anciennes
   restent sans pastille, champ additif), et
   fresquesCartographiees() rend la liste lue par commissions.js
   au moment de majMarqueurs. L'ornithologie (BirdNet) suivra le
   même patron au livre 2.
   v0.2.91 : LE DESSIN SANS LA PHOTO. La page porte désormais le
   dessin seul (dessin, JPEG du mini-jeu, champ ADDITIF : les pages
   anciennes vivent sans, le bouton ne se montre pas pour elles) ;
   le bouton 🎭 « Masquer la photo » bascule la vue entre la page
   rendue (photo sous le tracé) et le dessin seul sur son papier.
   La bascule est une VUE : jamais sauvegardée, remise à zéro au
   remplissage du volet. */
(function () {
  "use strict";

  var Core = null;

  // Les onglets du carnet : chacun reçoit ses pages d'une source.
  var ONGLETS = [
    { id: "botaniste", nom: "🌱 Botaniste", note: "croquis de plante : la commission d'Hortense la Botaniste en chef attend le livre 2" },
    { id: "paysagiste", nom: "🏞️ Paysagiste", note: "croquis de paysage rendus à la Guilde (commissions et histoire principale)" },
    { id: "streetArtiste", nom: "🎨 Street-artiste", note: "fresques urbaines rendues à la Guilde (photographie un graffiti, repasse-le au doigt)" }
  ];
  var MAX_PAR_ONGLET = 8;

  // v0.2.59 : le Carnet relié cuir de la graineterie élargit le carnet :
  // douze pages par onglet. Le réglage vient de commissions.js (boot et
  // achat) ; un carnet sans l'achat reste à huit pages.
  function reglerPagesMax(n) {
    if (n === 12) MAX_PAR_ONGLET = 12;
  }

  var etat = { ongletActif: "paysagiste", pages: { botaniste: [], paysagiste: [], streetArtiste: [] } };
  var demandeDechirure = null; // clé "{onglet}|{index}" d'une déchirure à confirmer

  function $(id) { return document.getElementById(id); }

  function pagesDe(onglet) {
    if (!Array.isArray(etat.pages[onglet])) etat.pages[onglet] = [];
    return etat.pages[onglet];
  }

  function ongletValide(onglet) {
    for (var i = 0; i < ONGLETS.length; i++) {
      if (ONGLETS[i].id === onglet) return true;
    }
    return false;
  }

  // v0.2.54 : le Cabinet du naturaliste (naturaliste.js) déclare la Guilde
  // ouverte à son second livre ; tant que non, l'onglet Botaniste reste
  // sous clef : il ne s'affiche pas et n'accueille aucune page.
  function cabinetDisponible() {
    var NAT = window.NATURALISTE;
    return !!(NAT && typeof NAT.disponible === "function" && NAT.disponible());
  }

  function ongletsVisibles() {
    var visibles = [];
    for (var i = 0; i < ONGLETS.length; i++) {
      if (ONGLETS[i].id === "botaniste" && !cabinetDisponible()) continue;
      visibles.push(ONGLETS[i]);
    }
    return visibles;
  }

  // Une page se colle après un croquis ou une fresque RÉUSSI : l'image
  // (photo sous le tracé, JPEG du mini-jeu), le titre de la mission, le
  // score de fidélité. Retourne { colle, raison } : "plein" quand
  // l'onglet porte déjà ses huit pages. v0.2.87 : le 5e argument
  // position { lat, lon } est OPTIONNEL (uniquement les fresques) :
  // la page le porte, la pastille se dresse sur la carte.
  function ajouterDessin(onglet, image, titre, score, position, dessin) {
    if (!ongletValide(onglet)) return { colle: false, raison: "onglet inconnu" };
    if (onglet === "botaniste" && !cabinetDisponible()) return { colle: false, raison: "livre 2" }; // v0.2.54 : la planche attend le second livre
    if (typeof image !== "string" || !image) return { colle: false, raison: "sans image" };
    var pages = pagesDe(onglet);
    if (pages.length >= MAX_PAR_ONGLET) return { colle: false, raison: "plein" };
    var page = {
      image: image,
      titre: String(titre || "Croquis sans titre").replace(/\s+/g, " ").trim().slice(0, 80),
      score: (typeof score === "number") ? score : null,
      quand: Date.now()
    };
    if (position && typeof position.lat === "number" && typeof position.lon === "number") {
      page.lat = position.lat;
      page.lon = position.lon;
    }
    // v0.2.91 : le dessin seul suit la page (champ additif, jamais
    // obligatoire : les pages d'avant la version vivront sans).
    if (typeof dessin === "string" && dessin) page.dessin = dessin;
    pages.push(page);
    if (Core && typeof Core.sauver === "function") Core.sauver();
    return { colle: true, page: page };
  }

  // v0.2.87 : la carte des fresques. Les pages Street-artiste qui
  // portent une position (les fresques rendues depuis la v0.2.87)
  // se dressent en pastilles ✎ sur la carte, lues par commissions.js
  // au moment de majMarqueurs (patron des stations ✿ du Cabinet :
  // les pages anciennes, sans position, restent au carnet seul).
  function fresquesCartographiees() {
    var liste = [];
    var pages = pagesDe("streetArtiste");
    for (var i = 0; i < pages.length; i++) {
      var p = pages[i];
      if (typeof p.lat === "number" && typeof p.lon === "number") {
        liste.push({ lat: p.lat, lon: p.lon, titre: p.titre, quand: p.quand });
      }
    }
    return liste;
  }

  // Déchirer une page : le carnet n'est pas une poubelle, mais huit pages
  // par onglet, il faut bien faire de la place.
  function dechirerPage(onglet, index) {
    if (!ongletValide(onglet)) return false;
    var pages = pagesDe(onglet);
    if (index < 0 || index >= pages.length) return false;
    pages.splice(index, 1);
    if (Core && typeof Core.sauver === "function") Core.sauver();
    return true;
  }

  // ---------- Le volet du Carnet ----------

  function remplir() {
    var corps = $("corps-carnet");
    if (!corps) return;
    corps.textContent = "";

    var visibles = ongletsVisibles(); // v0.2.54 : le Botaniste attend le livre 2
    var actifVisible = false;
    for (var v = 0; v < visibles.length; v++) {
      if (visibles[v].id === etat.ongletActif) actifVisible = true;
    }
    if (!actifVisible) etat.ongletActif = "paysagiste";

    var intro = document.createElement("p");
    intro.className = "journal-info";
    intro.textContent = "Le Carnet de croquis : chaque croquis ou fresque réussi s'y colle, la photo sous le tracé, tel que tu l'as rendu. " + visibles.length + " onglet" + (visibles.length > 1 ? "s" : "") + ", " + MAX_PAR_ONGLET + " pages chacun : déchire une page (deux clics, la Guilde n'aime pas les regrets) pour en libérer une." + (visibles.length < ONGLETS.length ? " L'onglet Botaniste ouvrira avec le second livre de la Guilde." : "");
    corps.appendChild(intro);

    var barreOnglets = document.createElement("div");
    barreOnglets.className = "mini-jeu-actions";
    for (var i = 0; i < visibles.length; i++) {
      (function (onglet, rang) {
        var b = document.createElement("button");
        b.type = "button";
        b.className = (onglet.id === etat.ongletActif) ? "btn-principal" : "btn-secondaire";
        b.textContent = onglet.nom + " (" + pagesDe(onglet.id).length + "/" + MAX_PAR_ONGLET + ")";
        b.addEventListener("click", function () {
          etat.ongletActif = onglet.id;
          demandeDechirure = null;
          remplir();
        });
        barreOnglets.appendChild(b);
      })(visibles[i], i);
    }
    corps.appendChild(barreOnglets);

    var ongletCourant = null;
    for (var o = 0; o < ONGLETS.length; o++) {
      if (ONGLETS[o].id === etat.ongletActif) ongletCourant = ONGLETS[o];
    }

    var note = document.createElement("p");
    note.className = "journal-info";
    note.textContent = (ongletCourant ? ongletCourant.note : "");
    corps.appendChild(note);

    var pages = pagesDe(etat.ongletActif);
    if (!pages.length) {
      var vide = document.createElement("p");
      vide.className = "journal-info";
      vide.textContent = "Aucune page dans cet onglet. Les croquis réussis des commissions s'y collent d'eux-mêmes.";
      corps.appendChild(vide);
      return;
    }

    var liste = document.createElement("div");
    liste.className = "sac-liste";
    for (var p = 0; p < pages.length; p++) {
      (function (page, index) {
        var bloc = document.createElement("div");
        bloc.className = "quete carnet-page";
        var img = document.createElement("img");
        img.src = page.image;
        img.className = "carnet-image";
        img.alt = page.titre;
        bloc.appendChild(img);
        var legende = document.createElement("p");
        legende.className = "sac-valeur";
        legende.textContent = "✏️ " + page.titre +
          (page.score !== null ? " · fidélité " + page.score + " %" : "") +
          " · collé le " + new Date(page.quand).toLocaleDateString("fr-FR");
        bloc.appendChild(legende);
        // v0.2.91 : masquer la photo pour ne voir que le dessin. La
        // bascule est une VUE de la page (jamais sauvegardée) : les
        // pages anciennes, sans dessin, ne connaissent pas le bouton.
        if (page.dessin) {
          var bMasquer = document.createElement("button");
          bMasquer.type = "button";
          bMasquer.className = "btn-secondaire";
          var dessinSeul = false;
          bMasquer.textContent = "🎭 Masquer la photo";
          bMasquer.addEventListener("click", function () {
            dessinSeul = !dessinSeul;
            img.src = dessinSeul ? page.dessin : page.image;
            bMasquer.textContent = dessinSeul ? "📸 Remettre la photo" : "🎭 Masquer la photo";
          });
          bloc.appendChild(bMasquer);
        }
        var bDechirer = document.createElement("button");
        bDechirer.type = "button";
        bDechirer.className = "btn-secondaire";
        var cle = etat.ongletActif + "|" + index;
        bDechirer.textContent = (demandeDechirure === cle) ? "❌ Confirmer la déchirure" : "✂️ Déchirer la page";
        bDechirer.addEventListener("click", function () {
          if (demandeDechirure === cle) {
            dechirerPage(etat.ongletActif, index);
            demandeDechirure = null;
            if (Core && typeof Core.statut === "function") {
              Core.statut("Page déchirée du carnet : la place est libre.");
            }
          } else {
            demandeDechirure = cle;
          }
          remplir();
        });
        bloc.appendChild(bDechirer);
        liste.appendChild(bloc);
      })(pages[p], p);
    }
    corps.appendChild(liste);
  }

  function ouvrir() {
    var volets = document.querySelectorAll(".volet");
    for (var i = 0; i < volets.length; i++) volets[i].classList.add("cache");
    if ($("volet-carnet")) $("volet-carnet").classList.remove("cache");
    remplir();
  }

  // ---------- Init et sauvegarde ----------

  function init(core) {
    Core = core;
    var lu = Core.data.carnet;
    if (lu && typeof lu === "object") {
      if (typeof lu.ongletActif === "string" && ongletValide(lu.ongletActif)) {
        etat.ongletActif = lu.ongletActif;
      }
      if (lu.pages && typeof lu.pages === "object") {
        for (var o = 0; o < ONGLETS.length; o++) {
          var id = ONGLETS[o].id;
          if (Array.isArray(lu.pages[id])) {
            etat.pages[id] = lu.pages[id].filter(function (p) {
              return p && typeof p === "object" && typeof p.image === "string" && p.image;
            });
          }
        }
      }
    }
  }

  function etatPourSauvegarde() {
    return {
      ongletActif: etat.ongletActif,
      pages: { botaniste: etat.pages.botaniste.slice(), paysagiste: etat.pages.paysagiste.slice(), streetArtiste: etat.pages.streetArtiste.slice() }
    };
  }

  function demarrer() {
    var bouton = $("btn-carnet");
    if (bouton) bouton.addEventListener("click", ouvrir);
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", demarrer);
  } else {
    demarrer();
  }

  window.CARNET = {
    init: init,
    ouvrir: ouvrir,
    ajouterDessin: ajouterDessin,
    dechirerPage: dechirerPage,
    MAX_PAR_ONGLET: MAX_PAR_ONGLET,
    fresquesCartographiees: fresquesCartographiees,   // v0.2.87 : la carte des fresques (pastilles ✎)
    etatPourSauvegarde: etatPourSauvegarde,
    _test: {
      ONGLETS: ONGLETS,
      reglerPagesMax: reglerPagesMax, // v0.2.59 : le Carnet relié cuir (harnais)
      pagesMax: function () { return MAX_PAR_ONGLET; },
      ongletValide: ongletValide,
      cabinetDisponible: cabinetDisponible, // v0.2.54 : le Botaniste attend le livre 2 (harnais)
      ongletsVisibles: ongletsVisibles,
      pagesDe: pagesDe,
      ajouterDessin: ajouterDessin,
      dechirerPage: dechirerPage,
      remplir: remplir,
      ouvrir: ouvrir,
      etat: function () { return etat; },
      reinitialiser: function () {
        etat = { ongletActif: "paysagiste", pages: { botaniste: [], paysagiste: [], streetArtiste: [] } };
        demandeDechirure = null;
      },
      fixerCore: function (c) { Core = c; }
    }
  };
})();
