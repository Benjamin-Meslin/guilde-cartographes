/* Roue de l'Alliance : le volant des options du mode en ligne (v0.2.66).
   Pour gagner de la place, la barre d'outils ne porte plus chaque option
   de la Guilde en ligne : le bouton « 🛡 Alliance » déploie une roue
   circulaire, à la façon du menu d'armes, où chaque rayon est une
   option. Trois rayons aujourd'hui (la hiérarchie de l'alliance, les
   Quêtes de la v0.2.77, la volière de l'ALLIANCE) ; depuis la v0.2.82
   la volière NICHE dans les volets (plus de volet autonome) : le
   rayon 🕊 reste un RACCOURCI, il ouvre le volet Alliance et déplie
   la volière de l'alliance qui y vit. La roue est
   prête à en prendre d'autres (Rencontre...) sans rien casser : il
   suffit d'allonger la liste OPTIONS.
   La roue ne connaît personne : elle n'appelle que les API publiques
   (window.ALLIANCE, window.VOLIERE), jamais l'intérieur des modules,
   et elle referme la roue avant d'ouvrir le volet choisi.
   Le bouton « 🤝 Amis » reste à côté, visible hors de la roue :
   l'amitié se demande d'égal à égal, sans passer par l'Alliance.
   Module autonome comme les autres : aucune dépendance au chargement. */
(function () {
  "use strict";

  function $(id) { return document.getElementById(id); }

  var NS_SVG = "http://www.w3.org/2000/svg";

  // Géométrie de la roue : un disque de 300, un moyeu, des rayons qui
  // s'ouvrent tout autour (à la manière du menu d'armes).
  var TAILLE = 300;
  var CENTRE = TAILLE / 2;
  var R_MOYEU = 44;
  var R_INTERIEUR = 50;
  var R_EXTERIEUR = 140;

  // Les rayons de la roue : pour ajouter une option du mode en ligne
  // (Rencontre, pigeon...), il suffit d'ajouter une ligne ici.
  var OPTIONS = [
    {
      icone: "🛡",
      libelle: "Alliance",
      note: "la hiérarchie en arbre",
      ouvrir: function () {
        if (window.ALLIANCE && typeof window.ALLIANCE.ouvrir === "function") {
          window.ALLIANCE.ouvrir();
        }
      }
    },
    {
      // v0.2.77 : le rayon Quêtes (design « Alliances vivantes », point (g)) :
      // il ouvre le Registre des Charges du volet Alliance (point (c)).
      icone: "📜",
      libelle: "Quêtes",
      note: "le Registre des Charges",
      ouvrir: function () {
        if (window.ALLIANCE && typeof window.ALLIANCE.ouvrirRegistre === "function") {
          window.ALLIANCE.ouvrirRegistre();
        } else if (window.ALLIANCE && typeof window.ALLIANCE.ouvrir === "function") {
          window.ALLIANCE.ouvrir();
        }
      }
    },
    {
      // v0.2.82 : le rayon devient un RACCOURCI : la volière de
      // l'alliance niche dans le volet Alliance, le rayon l'ouvre et
      // la déplie (VOLIERE.ouvrirAlliance) ; sans la volière chargée,
      // le volet Alliance reste.
      icone: "🕊",
      libelle: "Volière",
      note: "la volière de l'alliance, gratuite",
      ouvrir: function () {
        if (window.VOLIERE && typeof window.VOLIERE.ouvrirAlliance === "function") {
          window.VOLIERE.ouvrirAlliance();
        } else if (window.ALLIANCE && typeof window.ALLIANCE.ouvrir === "function") {
          window.ALLIANCE.ouvrir();
        }
      }
    }
  ];

  var ouverte = false;
  var construite = false;
  var rayons = []; // les groupes <g> de chaque rayon, dans l'ordre d'OPTIONS

  // ---------- Petits outils de parchemin ----------

  function nb(v) { return Math.round(v * 100) / 100; }

  function point(rayon, degres) {
    var rad = (degres * Math.PI) / 180;
    return [nb(CENTRE + rayon * Math.cos(rad)), nb(CENTRE + rayon * Math.sin(rad))];
  }

  // Le chemin d'un rayon : un secteur annulaire, du bord du moyeu au
  // bord de la roue. n rayons se partagent le tour complet.
  function cheminSecteur(i, n) {
    var a0 = -90 + (360 / n) * i;
    var a1 = a0 + 360 / n;
    var grand = a1 - a0 > 180 ? 1 : 0;
    var p1 = point(R_INTERIEUR, a0);
    var p2 = point(R_INTERIEUR, a1);
    var p3 = point(R_EXTERIEUR, a1);
    var p4 = point(R_EXTERIEUR, a0);
    return "M " + p1[0] + " " + p1[1] +
      " A " + R_INTERIEUR + " " + R_INTERIEUR + " 0 " + grand + " 1 " + p2[0] + " " + p2[1] +
      " L " + p3[0] + " " + p3[1] +
      " A " + R_EXTERIEUR + " " + R_EXTERIEUR + " 0 " + grand + " 0 " + p4[0] + " " + p4[1] +
      " Z";
  }

  function element(tag, classe, texte) {
    var e = document.createElementNS(NS_SVG, tag);
    if (classe) e.setAttribute("class", classe);
    if (texte !== undefined) e.textContent = texte;
    return e;
  }

  // ---------- Peindre la roue ----------

  function construire() {
    var conteneur = $("roue-alliance");
    if (!conteneur || construite) return;
    construite = true;

    // Le fond sombre : un clic à côté de la roue la referme.
    var fond = document.createElement("div");
    fond.id = "roue-fond";
    fond.addEventListener("click", fermer);
    conteneur.appendChild(fond);

    var svg = document.createElementNS(NS_SVG, "svg");
    svg.id = "roue-svg";
    svg.setAttribute("viewBox", "0 0 " + TAILLE + " " + TAILLE);
    svg.setAttribute("role", "presentation");
    conteneur.appendChild(svg);

    var n = OPTIONS.length;
    rayons = [];
    for (var i = 0; i < n; i++) {
      rayons.push(peindreRayon(svg, i, n));
    }

    // Le moyeu : le cœur de la roue, qui porte le nom du rayon éclairé.
    var moyeu = element("g", "roue-moyeu");
    var disque = element("circle", "roue-moyeu");
    disque.setAttribute("cx", CENTRE);
    disque.setAttribute("cy", CENTRE);
    disque.setAttribute("r", R_MOYEU);
    moyeu.appendChild(disque);
    var titre = element("text", "roue-hub-titre", "Alliance");
    titre.setAttribute("x", CENTRE);
    titre.setAttribute("y", CENTRE - 6);
    titre.id = "roue-hub-titre";
    moyeu.appendChild(titre);
    var note = element("text", "roue-hub-note", "choisis ton rayon");
    note.setAttribute("x", CENTRE);
    note.setAttribute("y", CENTRE + 14);
    note.id = "roue-hub-note";
    moyeu.appendChild(note);
    svg.appendChild(moyeu);
  }

  function peindreRayon(svg, i, n) {
    var option = OPTIONS[i];
    var groupe = element("g", "roue-rayon");
    groupe.setAttribute("role", "menuitem");
    groupe.setAttribute("aria-label", option.libelle);

    var secteur = element("path", "roue-secteur");
    secteur.setAttribute("d", cheminSecteur(i, n));
    groupe.appendChild(secteur);

    // L'icône au cœur du rayon, le libellé vers le moyeu.
    var a0 = -90 + (360 / n) * i;
    var milieu = a0 + 180 / n;
    var rIcone = (R_INTERIEUR + R_EXTERIEUR) / 2 + 6;
    var rLibelle = R_INTERIEUR + 26;
    var pIcone = point(rIcone, milieu);
    var pLibelle = point(rLibelle, milieu);

    var icone = element("text", "roue-icone", option.icone);
    icone.setAttribute("x", pIcone[0]);
    icone.setAttribute("y", pIcone[1]);
    groupe.appendChild(icone);

    var libelle = element("text", "roue-libelle", option.libelle);
    libelle.setAttribute("x", pLibelle[0]);
    libelle.setAttribute("y", pLibelle[1] + 4);
    groupe.appendChild(libelle);

    groupe.addEventListener("click", function () { choisir(option); });
    groupe.addEventListener("mouseenter", function () { eclairer(option); });
    groupe.addEventListener("mouseleave", reteindre);
    svg.appendChild(groupe);
    return groupe;
  }

  // ---------- Le moyeu suit le rayon éclairé ----------

  function eclairer(option) {
    if ($("roue-hub-titre")) $("roue-hub-titre").textContent = option.libelle;
    if ($("roue-hub-note")) $("roue-hub-note").textContent = option.note;
  }

  function reteindre() {
    if ($("roue-hub-titre")) $("roue-hub-titre").textContent = "Alliance";
    if ($("roue-hub-note")) $("roue-hub-note").textContent = "choisis ton rayon";
  }

  // ---------- Ouvrir, choisir, refermer ----------

  function ouvrir() {
    construire();
    var conteneur = $("roue-alliance");
    if (!conteneur) return;
    reteindre();
    conteneur.classList.remove("cache");
    ouverte = true;
    var bouton = $("btn-alliance");
    if (bouton) bouton.setAttribute("aria-expanded", "true");
  }

  function fermer() {
    var conteneur = $("roue-alliance");
    if (conteneur) conteneur.classList.add("cache");
    ouverte = false;
    var bouton = $("btn-alliance");
    if (bouton) bouton.setAttribute("aria-expanded", "false");
  }

  function basculer() {
    if (ouverte) fermer(); else ouvrir();
  }

  function choisir(option) {
    fermer(); // la roue se referme avant d'ouvrir le volet choisi
    option.ouvrir();
  }

  function demarrer() {
    construire();
    var bouton = $("btn-alliance");
    if (bouton) bouton.addEventListener("click", basculer);
    // Échap referme la roue, comme les menus qui se respectent.
    document.addEventListener("keydown", function (e) {
      if (ouverte && e && e.key === "Escape") fermer();
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", demarrer);
  } else {
    demarrer();
  }

  window.ROUE = {
    ouvrir: ouvrir,
    fermer: fermer,
    basculer: basculer,
    ouverte: function () { return ouverte; },
    options: function () {
      return OPTIONS.map(function (o) {
        return { icone: o.icone, libelle: o.libelle, note: o.note };
      });
    }
  };
})();
