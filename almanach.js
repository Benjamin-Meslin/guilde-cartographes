/* Guide de la Guilde : le mode d'emploi de l'arpenteur.
   Les consommables de la besace, les rangs et leurs honneurs, les marchands
   et les savoirs du terrain, servis dans le volet « 📚 Guide ».
   Module autonome comme le Registre : aucune dépendance aux autres scripts ;
   le rang courant se lit dans Core seulement s'il est là (badge « ton rang »).
   v0.2.43 : demandé par Benjamin : « un onglet infos (trouver un nom plus
   joli) qui explique quelques éléments de l'appli (par exemples les
   fonctions de chaques consommable, les éléments débloqués par niveaux
   etc.) ».
   v0.2.44 : la Rose des vents gravée devient une boussole (don de l'Arpenteur,
   elle remplace le compas : textes du marchand et du rang mis à jour).
   v0.2.45 : les consommables deviennent des bonus d'exception (prix du
   jour entre 80 et 140 florins, l'encre la plus chère) ; le mystère
   reste la petite loterie entre 5 et 20 florins.
   v0.2.59 : la graineterie de Timothée Sauvage rejoint les marchands :
   outils de botanique du second livre (carnet relié cuir, couleurs
   fines, sécateur d'argent ; jamais la loupe de campagne).
   v0.2.94 : l'Almanach devient le Guide (demande de Benjamin du 2026-12-27) :
   l'écran seul change de nom, le fichier garde le sien (almanach.js, ids
   compris), rien ne bouge pour les sauvegardes. */
(function () {
  "use strict";

  function $(id) { return document.getElementById(id); }

  // ---------- Données ----------

  var INTRO = "Le Guide de la Guilde : le petit savoir de l'arpenteur. Ce que le terrain t'apprend à tes dépens, le Guide le raconte à l'avance : déplie chaque section, et va porter plus loin.";

  // Les effets reprennent mot pour mot la besace du colporteur (commissions.js,
  // CONSOMMABLES) : le harnais v0.2.43 vérifie l'égalité à chaque exécution.
  var CONSOMMABLES = [
    { emoji: "🎺", nom: "Sifflet d'appel",
      texte: "la Guilde remplace aussitôt une commission par une autre. Il ne souffle que si une place est libre dans ton journal de commissions." },
    { emoji: "🧪", nom: "Encre révélatrice",
      texte: "elle révèle 400 m de terrain autour de toi sur ta carte. Le flacon ne se vide que si des feuilles neuves en sortent." },
    { emoji: "🥖", nom: "Galette de route",
      texte: "elle double les XP de ta prochaine mission rendue. L'effet se cumule galette après galette." },
    { emoji: "👢", nom: "Cirage de bottes",
      texte: "cueillette élargie (60 m au lieu de 30) pendant 30 minutes, une heure au rang de Maître cartographe. Les applications se cumulent." }
  ];

  // Les seuils, dotations et dons reprennent script.js (TITRES, HONNEURS_RANGS)
  // et les privilèges de commissions.js : le harnais v0.2.43 croise les valeurs.
  var RANGS = [
    { titre: "Apprenti", seuil: "dès l'entrée dans la Guilde",
      lignes: [
        "Trois commissions à la fois.",
        "Trouvailles et butin se cueillent à 30 m (60 m les bottes cirées)."
      ] },
    { titre: "Compagnon", seuil: "100 XP", dotation: "30 florins", don: "la Pochette de marqueurs",
      lignes: ["Le don du rang ouvre les marqueurs personnels (croix noire et maison), posés d'un appui long sur la carte."] },
    { titre: "Arpenteur", seuil: "300 XP", dotation: "60 florins", don: "la Rose des vents gravée",
      lignes: ["Les objets éphémères se montrent plus vite et plus nombreux (plafond de 8).",
               "La Rose des vents gravée, don du rang, remplace le compas de la carte."] },
    { titre: "Cartographe", seuil: "700 XP", dotation: "120 florins", don: "les Jumelles de marine",
      lignes: [
        "Une quatrième place de commission.",
        "La dragonnière se fie à toi : le dragon de compagnie devient adoptable."
      ] },
    { titre: "Maître cartographe", seuil: "1500 XP", dotation: "200 florins", don: "la Longue-vue de belvédère",
      lignes: ["Le cirage de bottes dure une heure au lieu d'une demi-heure."] },
    { titre: "Grand Maître", seuil: "3000 XP", dotation: "300 florins", don: "la Lunette d'approche et l'Atlas du Grand Maître",
      lignes: [
        "La Lunette allonge la visée de 600 m, l'Atlas dore la carte : ni l'un ni l'autre ne se vendent nulle part.",
        "Une cinquième place de commission.",
        "Les objets éphémères fourmillent (20 s à 3 min, plafond de 10)."
      ] }
  ];

  var MARCHANDS = [
    { emoji: "🎨", nom: "Capucine Rey, l'échoppe de la Guilde",
      texte: "les atlas et les éléments cartographiques : couleurs, typographies, terrain, ornements. L'atlas complet débloque ses sous-éléments, et tout se déplie ensuite dans 🎨 Composer, sans retourner à l'échoppe." },
    { emoji: "🔭", nom: "Barnabé Rouquin, l'opticien",
      texte: "les instruments du terrain : visée de triangulation, pochette de marqueurs, jumelles, longue-vue, et les boussoles de collection, dont la Rose des vents gravée qui remplace le compas." },
    { emoji: "👝", nom: "Le colporteur des chemins",
      texte: "il rachète tes trophées, sa besace vend les consommables à prix d'exception (entre 80 et 140 florins selon l'instrument), et son élément cartographique mystère, la petite loterie entre 5 et 20 florins, ne se tente qu'une fois par colporteur rencontré." },
    { emoji: "🐉", nom: "La dragonnière",
      texte: "le dragon de compagnie (1000 florins, dès le rang de Cartographe) vend pour toi à distance et à plein tarif, pour toujours. Le dragon loué, lui, prend 20 % de commission." },
    { emoji: "🌱", nom: "Timothée Sauvage, la graineterie",
      texte: "les outils de botanique du second livre : le Carnet relié cuir (70 florins, douze pages par onglet du carnet de croquis), la Boîte de couleurs fines (90 florins, cinq encres fines de plus au croquis) et le Sécateur d'argent (120 florins, primes taillées : 50 % de florins de plus sur les commissions de botanique). La loupe de campagne ne s'y vendra jamais." }
  ];

  var TERRAIN = [
    { emoji: "🧭", nom: "Les trouvailles",
      texte: "des objets uniques semés par la Guilde, à vendre ou à garder au coffre. Une trouvaille collectionnable vendue se rachète à l'échoppe, moitié plus cher." },
    { emoji: "🪙", nom: "Le butin",
      texte: "pièces, florins et coffres des chemins, qui repoussent un jour après la cueillette." },
    { emoji: "✨", nom: "Les objets éphémères",
      texte: "ils surgissent près de toi au fil de tes pas, puis s'évaporent. Leur cadence et leur nombre montent avec ton rang." },
    { emoji: "🌫", nom: "Le brouillard-papier",
      texte: "la carte ne se dévoile qu'arpentée : chaque feuille d'encre posée éclaire une case de terrain, et l'encre révélatrice en déplie 400 m d'un coup." }
  ];

  var SECTIONS = [
    { titre: "Les consommables de la besace",
      intro: "Le colporteur des chemins en vend quatre, bonus d'exception dont le prix du jour se joue entre 80 et 140 florins à chaque rencontre, l'encre révélatrice la plus chère. Chacun s'utilise depuis le Sac de l'arpenteur, et n'y tient qu'une place par type, empilée ×N.",
      listes: CONSOMMABLES },
    { titre: "Les rangs de la Guilde",
      intro: "Chaque mission rendue et chaque page d'histoire écrite rapporte de l'expérience. Les titres montent à 100, 300, 700, 1500 puis 3000 XP. Chaque franchissement verse sa dotation et son don, une seule fois : les rangs gagnés avant les honneurs sont rattrapés au chargement de la sauvegarde, et l'article du don déjà possédé se rembourse à son prix. Le second livre de la Guilde ouvre ensuite, par-dessus le Grand Maître, la voie des naturalistes : Cueilleur des chemins, Herboriste, Botaniste de terrain, Phytogéographe, Explorateur-naturaliste, Maître botaniste, puis Grand Maître naturaliste, chacun verse sa dotation.",
      rangs: true },
    { titre: "Les marchands et leurs échoppes",
      intro: "Cinq adresses pour les florins de l'arpenteur, et aucune n'attend le même jour.",
      listes: MARCHANDS },
    { titre: "Le terrain et ses trésors",
      intro: "Le monde de la Guilde vit sous tes pas : voici ce qu'il cache et ce qui repousse.",
      listes: TERRAIN }
  ];

  // ---------- Rendu ----------

  function paragraphe(texte) {
    var p = document.createElement("p");
    p.textContent = texte;
    return p;
  }

  // Le rang du joueur, lu défensivement : sans Core (ou Core de test), tout
  // le Guide reste affichable, simplement sans badge.
  function rangCourant() {
    try {
      if (window.Core && typeof window.Core.rangIndex === "function") {
        var r = window.Core.rangIndex();
        if (typeof r === "number" && r >= 0 && r < RANGS.length) return r;
      }
    } catch (e) { /* sans Core, le Guide reste statique */ }
    return null;
  }

  function blocRangs(d) {
    var courant = rangCourant();
    for (var r = 0; r < RANGS.length; r++) {
      var rang = RANGS[r];
      var p = document.createElement("p");
      var fort = document.createElement("strong");
      fort.textContent = rang.titre + " (" + rang.seuil + ")";
      p.appendChild(fort);
      if (courant === r) {
        var badge = document.createElement("span");
        badge.className = "almanach-rang";
        badge.textContent = "ton rang";
        p.appendChild(badge);
      }
      d.appendChild(p);
      if (rang.dotation) {
        d.appendChild(paragraphe("La Guilde verse " + rang.dotation + " et offre " + rang.don + "."));
      }
      for (var l = 0; l < rang.lignes.length; l++) d.appendChild(paragraphe(rang.lignes[l]));
    }
  }

  function sectionBloc(sec) {
    var d = document.createElement("details");
    var s = document.createElement("summary");
    s.textContent = sec.titre;
    d.appendChild(s);
    if (sec.intro) d.appendChild(paragraphe(sec.intro));
    if (sec.listes) {
      var ul = document.createElement("ul");
      for (var i = 0; i < sec.listes.length; i++) {
        var li = document.createElement("li");
        li.appendChild(document.createTextNode(sec.listes[i].emoji + " " + sec.listes[i].nom + " : "));
        li.appendChild(document.createTextNode(sec.listes[i].texte));
        ul.appendChild(li);
      }
      d.appendChild(ul);
    }
    if (sec.rangs) blocRangs(d);
    return d;
  }

  function remplir() {
    var corps = $("corps-almanach");
    if (!corps) return;
    corps.appendChild(paragraphe(INTRO));
    for (var i = 0; i < SECTIONS.length; i++) corps.appendChild(sectionBloc(SECTIONS[i]));
  }

  // Ouvre le volet : la même mécanique que les autres volets, en autonome
  // (le module ne dépend ni de Core ni de Commissions).
  function ouvrir() {
    var volets = document.querySelectorAll(".volet");
    for (var i = 0; i < volets.length; i++) volets[i].classList.add("cache");
    if ($("voile")) $("voile").classList.remove("cache");
    if ($("volet-almanach")) $("volet-almanach").classList.remove("cache");
  }

  function demarrer() {
    remplir();
    var bouton = $("btn-almanach");
    if (bouton) bouton.addEventListener("click", ouvrir);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", demarrer);
  } else {
    demarrer();
  }

  window.ALMANACH = { ouvrir: ouvrir };
})();
