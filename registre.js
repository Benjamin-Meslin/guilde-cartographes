/* Registre de la cartographie : les pages de savoir de la Guilde.
   Histoire et concepts de la carte, d'Ératosthène à OpenStreetMap, servis dans
   le volet « 📖 Registre ». Module autonome : aucune dépendance aux autres scripts.
   v0.2.42 : les pages vivent en données (PAGES) et sont exposées par
   window.REGISTRE : le Message chiffré déplie celle qui éclaire son énigme. */
(function () {
  "use strict";

  function $(id) { return document.getElementById(id); }

  // Une page du registre : bloc dépliant, surtitre d'époque, paragraphes.
  function page(titre, epoque, paragraphes) {
    var d = document.createElement("details");
    var s = document.createElement("summary");
    s.textContent = titre;
    d.appendChild(s);
    if (epoque) {
      var e = document.createElement("p");
      e.className = "registre-epoque";
      e.textContent = epoque;
      d.appendChild(e);
    }
    for (var i = 0; i < paragraphes.length; i++) {
      var p = document.createElement("p");
      p.textContent = paragraphes[i];
      d.appendChild(p);
    }
    return d;
  }

  // Les pages du Grand Registre (v0.2.42 : en données, citées par titre).
  var PAGES = [
    { titre: "Ératosthène et la taille du monde",
      epoque: "Alexandrie, vers 240 av. J.-C.",
      paragraphes: [
        "Ératosthène dirige la bibliothèque d'Alexandrie. On lui rapporte qu'à Syène (l'actuelle Assouan), au solstice, à midi, le soleil illumine le fond des puits : il est alors exactement à la verticale. Le même jour, à Alexandrie, un bâton planté droit (un gnomon) projette une ombre qui couvre un cinquantième du tour complet : environ 7,2 degrés.",
        "La Terre est ronde, les Grecs le savaient déjà (son ombre ronde sur la Lune lors des éclipses, les navires qui disparaissent coque la première). Si le soleil frappe Syène à la verticale et Alexandrie de biais, c'est que la surface a tourné de 7,2 degrés entre les deux villes : le même angle au centre de la Terre. Il ne reste qu'à connaître la distance Alexandrie-Syène, qu'il fait mesurer par des bématistes, des compteurs de pas professionnels : 5 000 stades.",
        "Un peu de règle de trois : si 7,2 degrés valent 5 000 stades, le tour complet (360 degrés) en vaut 250 000. Selon la valeur du stade, cela donne 39 000 à 46 000 kilomètres : la vérité (40 008 km) n'était pas loin. La première mesure de la Terre, avec un puits, un bâton et des pas."
      ] },
    { titre: "Ptolémée et le quadrillage du monde",
      epoque: "Alexandrie, vers 150 apr. J.-C.",
      paragraphes: [
        "Claude Ptolémée écrit la Géographie : huit volumes qui recensent des milliers de lieux, chacun à sa place par deux nombres, la latitude comptée depuis l'équateur et la longitude depuis son méridien d'origine aux îles Fortunées. Il y joint des recettes pour dérouler la sphère sur une feuille : les premières projections raisonnées.",
        "L'idée change tout : une carte devient un catalogue de nombres, copiable, corrigeable, transmissible. Pendant quatorze siècles, la Géographie est LA carte du monde.",
        "Traduite en latin à Florence au début du XVe siècle, elle relance les grandes découvertes : Colomb naviguait avec des cartes ptoléméennes, et leurs longitudes trop courtes l'ont persuadé que l'Asie était à portée de voile."
      ] },
    { titre: "Al-Idrisi et la carte du roi",
      epoque: "Palerme, 1154",
      paragraphes: [
        "Le roi normand Roger II de Sicile charge le géographe arabe al-Idrisi de compiler le savoir du monde. Quinze ans d'entretiens avec les voyageurs et les marchands de tous les ports, un globe d'argent couvert du monde connu, puis le Livre de Roger et ses soixante-dix cartes régionales assemblées : la Tabula Rogeriana.",
        "L'Europe, l'Afrique et l'Asie y figurent avec un soin inédit pour l'époque. Détail qui surprend : le sud est en haut de la carte. L'orientation d'une carte est une convention, pas une loi, et pendant des siècles chacun plaçait en haut ce qui lui semblait digne de dominer.",
        "Pendant que l'Europe occidentale oublie Ptolémée, les érudits du monde arabe le gardent, le corrigent (al-Khwarizmi réécrit sa géographie) et le nourrissent des routes des pèlerins et des marchands : le savoir circule autour de la Méditerranée, comme les navires."
      ] },
    { titre: "La boussole et les portulans",
      epoque: "Méditerranée, XIIIe-XVIe siècle",
      paragraphes: [
        "La boussole arrive de Chine, où l'aiguille aimantée servait déjà à guider les navires. En Méditerranée, les marins l'adoptent et dessinent les portulans : des cartes marines couvertes de roses des vents reliées par des réseaux de lignes de cap, où les côtes se suivent port par port, du premier regard utile sur la mer.",
        "La plus ancienne conservée, la Carte Pisane (vers 1300), montre déjà l'Europe et l'Afrique du Nord avec une précision qui étonne : la carte s'était faite en naviguant, cap après cap, par les marins eux-mêmes.",
        "La rose des vents et ses seize branches ont laissé plus qu'un outil : les points cardinaux (nord, sud, est, ouest) guident encore le journal que la Guilde te donne, et l'aiguille de ta boussole d'arpenteur fait le même travail que celle des galères génoises."
      ] },
    { titre: "Mercator, la carte des navigateurs",
      epoque: "Louvain et Duisburg, 1569",
      paragraphes: [
        "Problème millénaire : sur le globe, en gardant toujours le même cap par rapport au nord, on décrit une spirale qui s'enroule vers le pôle (la loxodromie). Sur une carte plate ordinaire, les caps droits se déforment : impossible de tenir un cap en lisant la carte.",
        "Gérard Mercator publie en 1569 sa projection : les méridiens restent des droites parallèles, et l'échelle grossit vers les pôles exactement comme se raccourcissent les parallèles. Résultat : les spirales du globe deviennent des lignes droites sur la carte, et les angles sont exacts. Le navigateur trace un cap, il le tient.",
        "Le prix : les tailles s'en ressentent. Le Groenland (2,2 millions de km²) semble rivaliser avec l'Afrique (30 millions). Fidèle aux angles, la carte de Mercator ment sur les aires : la faute n'est pas à son génie, mais à la sphère, qu'on ne peut aplatir sans rien trahir.",
        "Son ami Abraham Ortelius publie en 1570 le Theatrum Orbis Terrarum, premier atlas moderne : cartes uniformes, sources citées. Mercator forge le mot « atlas » pour ses propres recueils : le titan qui porte le ciel, réduit à porter des cartes."
      ] },
    { titre: "La triangulation, l'art de viser",
      epoque: "Frisius, Snellius, Picard : 1533-1670",
      paragraphes: [
        "Mesurer de longues distances au sol, à la chaîne ou à la corde, c'est lent et faux : le terrain ondule, les chaînes s'allongent. En 1533, le mathématicien Gemma Frisius décrit la méthode qui va tout changer : mesurer très soigneusement une seule petite base, puis ne plus mesurer que des angles.",
        "Voici l'idée. Depuis les deux extrémités de la base, on vise un point lointain bien visible, un clocher, une colline, avec un instrument d'angle. Le triangle est connu par un côté et deux angles : la trigonométrie donne les deux autres côtés. Ces nouveaux côtés servent de bases à d'autres triangles, et le réseau s'étend de proche en proche sur des centaines de kilomètres, sans plus jamais poser une chaîne au sol.",
        "En 1615, Willebrord Snellius applique la méthode aux Pays-Bas et relie quatorze villes d'une seule campagne de visées : la première grande triangulation de l'histoire. En 1669-1670, l'abbé Jean Picard mesure le méridien entre Paris et Amiens avec des instruments à lunette et des graduations au micromètre : la Terre se retrouve mesurée avec une précision inédite, si juste que Newton s'en servira pour peser le monde.",
        "C'est exactement le travail que te confie le bouton 🔭 Visée : chaque photo posée au cap de ton regard est une visée d'arpenteur, et trois visées dessinent un triangle dont la Guilde couvre le cœur. La même géométrie a dressé la carte de France : tu pratiques, à ton échelle, l'art royal des triangulateurs. L'Instrument du triangulateur, comme les jumelles qui allongent les visées, se vend chez Barnabé Rouquin, l'opticien de la Guilde."
      ] },
    { titre: "Les Cassini et la carte de France",
      epoque: "Paris, 1683-1789",
      paragraphes: [
        "L'Académie royale des sciences entreprend de trianguler tout le royaume : la dynastie Cassini (Jean-Dominique, puis Jacques, puis César-François) dirigera le chantier pendant un siècle. Des milliers de triangles, des clochers et des tours visés depuis les plateaux, des signaux dressés sur les collines pour se voir de loin.",
        "Sur ce réseau, la carte de Cassini se dresse au 1:86 400 : 180 feuilles couvrant la France entière, chemins, bois, moulins, paroisses. La première carte topographique complète d'un grand pays, vendue feuille par feuille : l'ancêtre de toutes les cartes d'état-major.",
        "On raconte que Louis XIV s'en amusa : ses arpenteurs avaient rapetissé son royaume sur la carte plus que toutes ses guerres n'en avaient détaché. La vérité était simplement que les anciennes cartes faisaient à la France plus d'honneur que de mesure."
      ] },
    { titre: "Le mètre et le méridien",
      epoque: "France, 1792-1799",
      paragraphes: [
        "La Révolution veut des mesures « pour tous les hommes, pour tous les temps » : le mètre est défini comme la dix-millionième partie du quart du méridien terrestre, du pôle à l'équateur en passant par Paris. Reste à mesurer ce quart de méridien.",
        "Deux astronomes, Jean-Baptiste Delambre et Pierre Méchain, se partagent l'arc de Dunkerque à Barcelone : plus de mille kilomètres de triangulation, sept ans de travail au milieu des guerres. Suspects de sorcellerie ou d'espionnage, arrêtés sur leurs tours par des paysans inquiets, ils dressent leurs signaux sous la garde parfois des armées.",
        "Au sommet de Montjuïc, dominant Barcelone, Méchain découvre une petite discordance dans ses angles : trois secondes d'arc, à peine. Il la cachera, elle le rongera, et le mètre qui en sortit ne fut pas la fraction exacte du méridien qu'on croyait (la Terre n'est pas une sphère parfaite). Peu importe : la convention a tenu. Aujourd'hui le mètre est défini par la vitesse de la lumière, et c'est lui, toujours, qui règle tes pas d'arpenteur."
      ] },
    { titre: "L'état-major et le ciel",
      epoque: "France et monde, XIXe-XXe siècle",
      paragraphes: [
        "Toutes les nations suivent : cartes d'état-major, réseaux géodésiques nationaux, projections savantes (la France adopte la projection conforme de Lambert pour ses levés). En 1884, la conférence de Washington fait de Greenwich le méridien d'origine du monde ; la France, fidèle à Paris, s'y rallie pour l'heure en 1911.",
        "Puis la carte monte dans le ciel : les photos aériennes après 1918, les satellites d'observation à partir des années 1960 photographient la Terre entière, et le GPS, lancé par l'armée américaine (premier satellite en 1978, constellation complète en 1995), met un instrument de géométrie dans chaque poche. Les satellites jouent les clochers des triangulateurs : le récepteur lit les temps de vol des signaux et calcule sa position, à quelques mètres près, en quelques secondes.",
        "La triangulation que tu pratiques sur ton terrain s'appelle d'ailleurs maintenant trilatération : au lieu de mesurer des angles, le GPS mesure des distances. Trois visées, trois satellites : la Guilde te fait rejouer quatre siècles de géodésie."
      ] },
    { titre: "OpenStreetMap, la carte des arpenteurs",
      epoque: "Monde, depuis 2004",
      paragraphes: [
        "En 2004, Steve Coast lance OpenStreetMap : une carte du monde libre et modifiable par tous, vite surnommée la Wikipédia des cartes. Des millions de contributeurs arpentent avec des GPS, des photos aériennes et la connaissance de leur quartier : chaque sentier, chaque banc, chaque fontaine que la Guilde t'envoie repérer vient de là, du travail des cartographes bénévoles du monde entier.",
        "Les outils qui lisent cette immense base sont ceux du jeu : Overpass te trouve tes commissions, Nominatim dit si tu es en ville, OSRM trace tes itinéraires piétons. Ta carte de jeu s'affiche grâce à MapLibre sur les tuiles d'OpenFreeMap, nées des mêmes données.",
        "La Guilde salue la lignée : Ératosthène avec son bâton, Picard avec ses lunettes, les Cassini sur leurs tours, les géodésiens révolutionnaires, et l'arpenteur d'OSM qui trace le sentier sous chez lui pour que tout le monde y voie clair. Tu es de cette lignée : chaque feuille d'encre que tu poses te range un peu plus parmi eux."
      ] }
  ];

  function remplir() {
    var corps = $("corps-registre");
    if (!corps) return;

    var intro = document.createElement("p");
    intro.textContent = "Le Grand Registre de la Guilde : ce que les arpenteurs savent de l'art de la carte, depuis le bâton d'Ératosthène jusqu'à la carte collaborative. Feuillette, apprends : le monde se lit mieux à celui qui connaît ses cartes. Et souviens-toi, au bouton 🔭 Visée : chaque triangle que tu traces sur le terrain, la Guilde le trace depuis quatre siècles.";
    corps.appendChild(intro);

    for (var i = 0; i < PAGES.length; i++) {
      corps.appendChild(page(PAGES[i].titre, PAGES[i].epoque, PAGES[i].paragraphes));
    }
  }

  // Ouvre le volet : la même mécanique que les autres volets, en autonome
  // (le module ne dépend ni de Core ni de Commissions).
  function ouvrir() {
    var volets = document.querySelectorAll(".volet");
    for (var i = 0; i < volets.length; i++) volets[i].classList.add("cache");
    if ($("voile")) $("voile").classList.remove("cache");
    if ($("volet-registre")) $("volet-registre").classList.remove("cache");
  }

  function demarrer() {
    remplir();
    var bouton = $("btn-registre");
    if (bouton) bouton.addEventListener("click", ouvrir);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", demarrer);
  } else {
    demarrer();
  }

  // v0.2.42 : exposé au Message chiffré, qui cite la page qui éclaire son énigme.
  window.REGISTRE = { pages: PAGES, ouvrir: ouvrir };
})();
