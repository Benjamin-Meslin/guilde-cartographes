/* Le Tutoriel de la Guilde, v0.2.128.
 * Module autonome (patron almanach.js) : il se câble seul au
 * DOMContentLoaded et expose window.TUTORIEL { premierOuverture,
 * lancer } pour que le moteur (script.js) ouvre l'accueil du
 * premier voyage une fois le monde peint. Le drapeau gc-tutoriel-vu
 * retient le passage (indépendant de la sauvegarde) ; l'onglet
 * rejoue la visite guidée quand l'arpenteur veut.
 */
"use strict";
(function () {
  var CLE_VU = "gc-tutoriel-vu";
  var ETAPES = [
    {
      cible: "map",
      titre: "La carte et son brouillard-papier",
      texte: "Marche dans le monde réel : chaque feuille de territoire traversé se grave d'elle-même, le reste reste du papier vierge, jamais de triche. Les marchands t'accostent près de leur marqueur : Capucine (fournitures), Barnabé (optique), Timothée (graines)."
    },
    {
      cible: "hud",
      titre: "Les honneurs de la Guilde",
      texte: "Ton rang, ton expérience, tes florins et tes feuilles gravées se lisent ici. Les commissions font monter les honneurs, et les honneurs ouvrent des privilèges."
    },
    {
      cible: "btn-journal",
      titre: "Les Commissions",
      texte: "Le Journal de la Guilde raconte l'histoire en quêtes et liste les commissions à accepter : c'est ici que la progression commence."
    },
    {
      cible: "btn-inventaire",
      titre: "Le sac de l'arpenteur",
      texte: "Trophées, trouvailles et fournitures voyagent dans ton sac, prêts à être gardés ou revendus."
    },
    {
      cible: "btn-composer",
      titre: "Composer sa carte",
      texte: "Tout ce que tu achètes chez Capucine se règle ici : style, couleurs, courbes de niveau, enseignes, signature."
    },
    {
      cible: "btn-carte",
      titre: "La Cartothèque de la Guilde",
      texte: "L'atelier compose de belles feuilles : choisis un lieu, détourre son emprise, règle la mise en page, grave. La feuille peut rejoindre l'alliance ou le Marché des arpenteurs."
    },
    {
      cible: "btn-alliance",
      titre: "Le mode en ligne",
      texte: "Alliances, amis par code d'arpenteur, pigeons voyageurs et comptes : la Guilde se vit à plusieurs."
    },
    {
      cible: "barre-outils",
      titre: "Les outils de l'arpenteur",
      texte: "Légende, Registre, Boussoles, Carnet, Visée, Localiser, Regard : les instruments de précision et les savoirs du terrain."
    },
    {
      cible: "btn-export",
      titre: "Ta sauvegarde",
      texte: "Tout vit dans ton appareil. Exporte ta sauvegarde quand tu veux, puis charge-la ailleurs : rien ne se perd."
    }
  ];
  var accueil = null;
  var voile = null;
  var spot = null;
  var bulle = null;
  var etape = 0;

  function $(id) { return document.getElementById(id); }

  function vu() {
    try { return window.localStorage.getItem(CLE_VU) === "1"; }
    catch (err) { return true; }
  }

  function marquerVu() {
    try { window.localStorage.setItem(CLE_VU, "1"); }
    catch (err) {}
  }

  function dire(message) {
    var barre = $("statut");
    if (barre) { barre.textContent = message; }
  }

  // ---------- l'accueil du premier voyage ----------

  function fermerAccueil() {
    if (accueil && accueil.parentNode) { accueil.parentNode.removeChild(accueil); }
    accueil = null;
  }

  function ouvrirAccueil() {
    fermerAccueil();
    accueil = document.createElement("div");
    accueil.id = "tuto-accueil";
    var carton = document.createElement("div");
    carton.className = "tuto-carton";
    var titre = document.createElement("h2");
    titre.textContent = "Bienvenue dans la Guilde des Cartographes";
    var texte = document.createElement("p");
    texte.textContent = "Ici, le monde réel est la carte : arpente, et chaque feuille de territoire traversé se grave d'elle-même sous tes pas, le voile ne se lève que là où tu es allé. Réponds aux commissions de la Guilde pour gagner expérience, florins et rangs ; fais tes fournitures chez Capucine, l'optique chez Barnabé, les graines chez Timothée ; grave de belles feuilles à la Cartothèque, puis vis en ligne : alliance, amis, pigeons et Marché des arpenteurs. Tout reste sur ton appareil, et la sauvegarde s'exporte quand tu veux.";
    var boutons = document.createElement("div");
    boutons.className = "tuto-boutons";
    var bPasser = document.createElement("button");
    bPasser.type = "button";
    bPasser.className = "tuto-secondaire";
    bPasser.textContent = "Passer le tutoriel";
    bPasser.addEventListener("click", passerTutoriel);
    var bVoir = document.createElement("button");
    bVoir.type = "button";
    bVoir.textContent = "Commencer le tutoriel";
    bVoir.addEventListener("click", lancerTutoriel);
    boutons.appendChild(bPasser);
    boutons.appendChild(bVoir);
    carton.appendChild(titre);
    carton.appendChild(texte);
    carton.appendChild(boutons);
    accueil.appendChild(carton);
    document.body.appendChild(accueil);
  }

  function premierOuverture() {
    if (!vu()) { ouvrirAccueil(); }
  }

  // ---------- la visite guidée, élément par élément ----------

  function poserHabit() {
    voile = document.createElement("div");
    voile.id = "tuto-voile";
    spot = document.createElement("div");
    spot.id = "tuto-spot";
    bulle = document.createElement("div");
    bulle.id = "tuto-bulle";
    document.body.appendChild(voile);
    document.body.appendChild(spot);
    document.body.appendChild(bulle);
  }

  function retirerHabit() {
    if (voile && voile.parentNode) { voile.parentNode.removeChild(voile); }
    if (spot && spot.parentNode) { spot.parentNode.removeChild(spot); }
    if (bulle && bulle.parentNode) { bulle.parentNode.removeChild(bulle); }
    voile = null;
    spot = null;
    bulle = null;
  }

  function positionner() {
    if (!spot) { return; }
    var cible = $(ETAPES[etape].cible);
    if (!cible) { return; }
    var r = cible.getBoundingClientRect();
    spot.style.left = (r.left - 6) + "px";
    spot.style.top = (r.top - 6) + "px";
    spot.style.width = (r.width + 12) + "px";
    spot.style.height = (r.height + 12) + "px";
    if (!bulle) { return; }
    var largeur = 320;
    var hauteur = bulle.offsetHeight || 150;
    var x = r.left + r.width / 2 - largeur / 2;
    if (x < 8) { x = 8; }
    if (x > window.innerWidth - largeur - 8) { x = window.innerWidth - largeur - 8; }
    var y = r.bottom + 16;
    if (y + hauteur > window.innerHeight - 8) { y = r.top - hauteur - 16; }
    if (y < 8) { y = 8; }
    bulle.style.left = x + "px";
    bulle.style.top = y + "px";
    bulle.style.maxWidth = largeur + "px";
  }

  function montrerEtape(i) {
    etape = i;
    if (!bulle) { return; }
    var e = ETAPES[i];
    bulle.innerHTML = "";
    var titre = document.createElement("h3");
    titre.textContent = e.titre;
    var texte = document.createElement("p");
    texte.textContent = e.texte;
    var progression = document.createElement("p");
    progression.className = "tuto-progression";
    progression.textContent = "Étape " + (i + 1) + " sur 9.";
    var boutons = document.createElement("div");
    boutons.className = "tuto-boutons";
    if (i > 0) {
      var bPrec = document.createElement("button");
      bPrec.type = "button";
      bPrec.className = "tuto-secondaire";
      bPrec.textContent = "Précédent";
      bPrec.addEventListener("click", function () { montrerEtape(etape - 1); });
      boutons.appendChild(bPrec);
    }
    var bPasser = document.createElement("button");
    bPasser.type = "button";
    bPasser.className = "tuto-secondaire";
    bPasser.textContent = "Passer";
    bPasser.addEventListener("click", passerTutoriel);
    boutons.appendChild(bPasser);
    var bSuiv = document.createElement("button");
    bSuiv.type = "button";
    bSuiv.textContent = (i + 1 >= ETAPES.length) ? "Terminer" : "Suivant";
    bSuiv.addEventListener("click", etapeSuivante);
    boutons.appendChild(bSuiv);
    bulle.appendChild(titre);
    bulle.appendChild(texte);
    bulle.appendChild(progression);
    bulle.appendChild(boutons);
    positionner();
  }

  function etapeSuivante() {
    if (etape + 1 >= ETAPES.length) { fermerTutoriel(); }
    else { montrerEtape(etape + 1); }
  }

  function fermerTutoriel() {
    retirerHabit();
    marquerVu();
    dire("Le tutoriel de la Guilde est terminé : arpente, l'encre attend.");
  }

  function passerTutoriel() {
    fermerAccueil();
    retirerHabit();
    marquerVu();
    dire("Le tutoriel restera à l'onglet 🎓 quand tu voudras.");
  }

  function lancerTutoriel() {
    fermerAccueil();
    retirerHabit();
    poserHabit();
    montrerEtape(0);
  }

  window.TUTORIEL = {
    premierOuverture: premierOuverture,
    lancer: lancerTutoriel
  };

  // ---------- le câblage de l'onglet ----------

  function demarrer() {
    var bouton = $("btn-tutoriel");
    if (bouton) { bouton.addEventListener("click", lancerTutoriel); }
    window.addEventListener("resize", function () {
      if (voile) { positionner(); }
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", demarrer);
  } else {
    demarrer();
  }
})();
