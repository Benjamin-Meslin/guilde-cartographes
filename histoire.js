/* La Guilde des Cartographes, v0.2.24 : contenu narratif.
 * PNJ caractérisés, quêtes de l'histoire principale (l'Atlas aux pages manquantes,
 * 16 quêtes réparties en 7 chapitres), banque d'énigmes du Message chiffré,
 * catégories de repérage.
 * v0.2.41 : banque d'énigmes étendue de 12 à 31.
 * v0.2.42 : énigmes érudit (champ registre : la page du Grand Registre qui
 * éclaire, dépliée dans le mini-jeu) et énigmes de collection (champ fiche :
 * un cartographe, posées seulement si sa fiche est débloquée).
 * v0.2.46 : Hortense la botaniste rejoint la Guilde (naturaliste de
 * terrain, elle signe les commissions de l'Herbier du Cabinet).
 * v0.2.52 : Hortense est promue Botaniste en chef de la Guilde : elle
 * signe aussi le croquis botanique, la planche dessinée qui rejoint
 * l'onglet 🌱 Botaniste du carnet de croquis.
 * v0.2.53 : Agaléon le jeune, érudit de la Guilde : banque de faits de
 * cartographie (AGALEON_FAITS, un par rencontre) et énigmes de savoir.
 * v0.2.55 : Agaléon raconte aussi le lien entre la carte et la plante :
 * huit faits de géographie botanique rejoignent sa banque (Humboldt,
 * Wallace, Merian, les herbiers géolocalisés... trente au total).
 * v0.2.56 : le tournant du récit. Le chapitre 8 « Le Second livre »
 * (quête 17) convoque l'arpenteur au pupitre du Grand Maître : son
 * champ ouvreLivre bascule le jeu au second livre (Cabinet, herbier,
 * croquis botanique, onglet Botaniste, rangs naturalistes). TEXTE
 * PROVISOIRE, Benjamin remplacera la lettre et les dialogues.
 * v0.2.58 : LE SECOND LIVRE ENTIER (chapitres 9 à 16, quêtes 18 à 33) :
 * l'herbier de terrain de Marcheval, planche à planche, jusqu'au Jardin
 * d'avant ; Hortense mène la voie naturaliste, Agaléon pose deux
 * énigmes, la quête 33 referme le second livre et OFFRE L'ATLAS DU
 * CABINET (champ offreStyle, jamais en vente). TEXTE PROVISOIRE :
 * Benjamin a demandé « toute l'histoire du livre 2 avec les indications
 * que je t'ai données, j'adapterai peut-être par la suite » (brief du
 * Livre 2 au KNOWLEDGE : botaniste en chef, Agaléon donne une ou deux
 * quêtes, Humboldt/Merian/Wallace en toile de fond, la fin du livre 2
 * offre le style du naturaliste).
 * v0.2.62 : LE TOME 2 ADAPTÉ SUR LA DÉCOUVERTE D'HUMBOLDT. La Guilde
 * a retrouvé des écrits et une carte d'Alexander von Humboldt : le
 * Tableau physique qui range la montagne et sa flore par étages, la
 * preuve que cartographier un territoire c'est aussi connaître son
 * environnement naturel. Le Grand Maître en fait la mission du
 * second livre : découvrir la flore des territoires explorés. Les
 * lettres citent les vrais savants de la voie naturaliste :
 * Théophraste, Dioscoride, Pline, Linné, Jussieu, Bonpland, Lamarck
 * et de Candolle (1815), Flahault (1897), Gaussen et le CNRS (1947),
 * les atlas de Johnston. Mécanique intacte : ids, types, titres de
 * chapitres et récompenses inchangés, seuls les textes bougent.
 */
"use strict";

window.HISTOIRE = (function () {
  // ---------- Personnages ----------
  var PNJ = {
    aurel: {
      nom: "Maître Aurel Vasseur",
      emoji: "🦉",
      role: "Grand Maître de la Guilde",
      salutations: [
        "Arpenteur. La carte ne se dessine qu'en marchant.",
        "Vous voilà. L'encre n'attend pas.",
        "Le papier vierge vous tend les bras. Répondez-lui."
      ],
      encouragement: "Un cartographe qui rate son tracé ne déchire pas la feuille : il repasse l'encre.",
      felicitations: [
        "Net, propre, précis. La Guilde a de l'avenir.",
        "Voilà qui mérite une page à votre nom dans le registre."
      ]
    },
    anselme: {
      nom: "Frère Anselme",
      emoji: "📚",
      role: "Archiviste et chiffreur de la Guilde",
      salutations: [
        "Chut ! Les archives dorment. À part le registre de 1743, qui ronfle.",
        "Ah, un arpenteur. J'annotais justement votre dossier. Et votre dossier s'annotait aussi.",
        "Approchez. Mais pas trop près des manuscrits, ils sont jaloux."
      ],
      encouragement: "Échec consigné à l'encre pâle. L'encre pâle, c'est l'encre qui s'efface : réessayez.",
      felicitations: [
        "Magnifique ! J'en fais une note de bas de page immédiatement.",
        "Je classe cela dans la catégorie « satisfaisant ». Mes rayons manquent cruellement de cette catégorie."
      ]
    },
    ysolt: {
      nom: "Ysolt la vagabonde",
      emoji: "🧭",
      role: "Cartographe de terrain",
      salutations: [
        "T'es debout ? Bien. Le terrain non plus ne dort jamais.",
        "Une bonne paire de jambes vaut mieux que dix traités. Allons-y.",
        "Mouille tes bottes avec moi. C'est comme ça qu'on apprend le pays."
      ],
      encouragement: "Raté ? Le vent tourne, on réessaie. C'est tout.",
      felicitations: [
        "Ça, c'est du terrain ! Tu sens l'herbe et le bon travail.",
        "Bien vu. Tu commences à lire le pays comme moi."
      ]
    },
    capucine: {
      nom: "Capucine Rey",
      emoji: "🕯",
      role: "Fournisseuse de la Guilde",
      salutations: [
        "Tiens, un arpenteur ! Ta bourse et moi allons bien nous entendre.",
        "J'ai de l'encre, des lanternes et un sourire gratuit. Le reste, ce sont des florins.",
        "On échange ? Tu me racontes tes découvertes, je garde tes florins."
      ],
      encouragement: "Perdu ? Pas de souci : ma chandelle brûle encore, et mes prix aussi.",
      felicitations: [
        "Joli ! Pour fêter ça, tout est à moitié prix. Deux fois plus cher, mais à moitié prix.",
        "Voilà qui mérite une lanterne de ma réserve. Ou juste mes félicitations : celles-là sont gratuites."
      ]
    },
    hortense: {
      nom: "Hortense la Botaniste en chef",
      emoji: "🌿",
      role: "Botaniste en chef de la Guilde",
      salutations: [
        "Une carte sans herbier n'est qu'un papier. Montre-moi ce que tu rapportes.",
        "Les grands cartographes rapportaient des planches, pas seulement des contours.",
        "Regarde autour de toi : chaque plante est une frontière qui ne demande qu'à être tracée.",
        "Botaniste en chef, désormais : la Guilde m'a confié le vélin autant que la presse à planches."
      ],
      encouragement: "Raté ? La botanique pardonne : la plante reste là, tu reviendras.",
      felicitations: [
        "Belle planche ! Ton herbier commence à respirer.",
        "Le Cabinet tiraillera ce spécimen pendant des semaines. Beau travail.",
        "Voilà une planche digne du carnet : je l'épingle moi-même à l'onglet Botaniste."
      ]
    },
    agaleon: {
      nom: "Agaléon le jeune",
      emoji: "📖",
      role: "Érudit de la Guilde",
      salutations: [
        "Ah, un cartographe ! Approche : j'ai des cartes plein les bras et des histoires plein la tête.",
        "Savais-tu que chaque carte ment un peu ? C'est ce qui les rend lisibles. Assieds-toi.",
        "Je collectionne les faits de cartographie comme d'autres les timbres. En veux-tu un ?"
      ],
      encouragement: "Pas de honte à sécher sur une énigme : les plus grands ont séché avant toi.",
      felicitations: [
        "Vu d'un coup d'œil ! Le Cabinet des cartes t'aurait aimé.",
        "Déluré ! Je le noterai dans mes marges, à l'encre rouge."
      ]
    },
    theodore: {
      nom: "Théodore Marcheval",
      emoji: "👻",
      role: "Grand Maître disparu",
      salutations: ["(Une main invisible retourne une page.)"],
      encouragement: "(Le silence d'une carte inachevée.)",
      felicitations: ["(Quelque part, de l'encre sèche sur le papier.)"]
    }
  };

  // ---------- Faits de cartographie d'Agaléon (un par rencontre) ----------
  var AGALEON_FAITS = [
    "Ératosthène a mesuré la Terre vers 240 av. J.-C. avec un bâton, un puits et l'ombre du soleil : il ne s'est trompé que de quelques pourcents.",
    "Sur la projection de Mercator, le Groenland paraît grand comme l'Afrique ; l'Afrique est en réalité quatorze fois plus vaste.",
    "Le nord magnétique ne tient pas en place : il se déplace de plusieurs dizaines de kilomètres par an, et les vieilles cartes indiquent un nord qui n'existe plus.",
    "La ligne de changement de date zigzague exprès : elle s'écarte de l'axe du méridien pour ne couper ni la Sibérie, ni les îles du Pacifique en deux jours.",
    "La boussole ne pointe pas vers le vrai nord : l'écart entre les deux, la déclinaison, change selon où tu te trouves, et les cartographes la traquent depuis des siècles.",
    "John Harrison a mis quarante ans à construire H4, une horloge de marine qui tenait le cap du temps en pleine mer : les marins pouvaient enfin connaître leur longitude.",
    "Marie Tharp a cartographié les fonds océaniques depuis son bureau, en traçant les sondeurs d'hommes : c'est elle qui a vu naître la théorie de la dérive des continents.",
    "Les cartes anciennes écrivaient « HIC SUNT DRACONES » au bord du connu : ici sont les dragons, là où la connaissance s'arrêtait.",
    "Le mètre est né d'une carte : il a été défini comme la dix-millionième partie du quart du méridien terrestre, mesuré entre Dunkerque et Barcelone.",
    "Le plan de Turgot, en 1739, montre Paris maison par maison : ses planches se luttaient comme un livre, chaque quart de la ville à son tour.",
    "Le GPS ne mesure pas une position : il mesure des retards d'horloge. Chaque satellite te crie l'heure, et ta position nait de leur désaccord.",
    "Les sondeurs de profondeurs comptaient en brasses : un bras tendu après l'autre, jusqu'à ce que le plomb touche le fond.",
    "Greenwich n'a été choisi comme méridien d'origine qu'en 1884, à Washington ; la France, farouchement attachée à Paris, n'a rallié le point zéro qu'en 1911.",
    "Gauss a démontré qu'on ne peut pas écraser une sphère sur une feuille sans la déchirer : toute carte plane ment quelque part, inévitablement.",
    "OpenStreetMap est née en 2004 : une carte du monde entier, dessinée par des bénévoles, que n'importe qui peut corriger d'un simple clic.",
    "Ptolémée a fixé le nord en haut de nos cartes par convention : rien n'obligeait la géographie à placer le ciel au sommet de la feuille.",
    "La côte de Bretagne mesure d'autant plus longtemps qu'on la mesure plus finement : c'est le paradoxe du littoral, la carte n'a jamais fini de compter.",
    "Les portulans du Moyen Âge, à lignes de rhumbs rayonnantes, permettaient au pilote de reporter son cap au compas directement sur la carte.",
    "Humboldt a tracé les premières isothermes en 1817 : des lignes de même température, l'ancêtre de toutes les cartes météo du monde.",
    "Sur une carte au 1:25 000, un centimètre de papier porte 250 mètres de terrain : la carte est un monde rétréci qui garde toutes ses distances.",
    "Les cartes en relief anciennes taillaient des montagnes en pâte de papier : le doigt du stratège suivait les vallées avant même de marcher.",
    "Le mot « atlas » pour un recueil de cartes vient de Mercator : il a dédié son œuvre au titan grec qui porte le ciel sur ses épaules.",
    "En 1805, Humboldt a dressé le Chimborazo comme une carte à la verticale : à chaque étage d'altitude ses plantes, des palmiers de la vallée au lichen des neiges. La géographie des plantes venait de naître.",
    "Les botanistes voyageurs lisaient l'altitude dans les fleurs avant le baromètre : chaque bande de végétation est une courbe de niveau vivante, une borne que personne ne déplace.",
    "Wallace a tracé une ligne invisible entre Bornéo et les Célèbes : à l'ouest des tapirs, à l'est des oiseaux de paradis ; deux mondes vivants que seule une carte sait séparer.",
    "Les grandes expéditions embarquaient un botaniste à côté du cartographe : Cook mesurait les côtes pendant que Banks pressait des fleurs ; la carte et l'herbier avançaient du même pas.",
    "Maria Sibylla Merian a traversé l'Atlantique en 1699 pour peindre les plantes du Surinam et leurs papillons : quand les cartes n'osaient quitter la côte, elle dessinait l'intérieur des terres.",
    "Les arpenteurs du roi cartographiaient les forêts comme des réserves de marine : chaque chêne était compté sur la carte, destiné à devenir la quille d'un navire.",
    "Le cocotier de mer voyage sur les flots sans boussole : les naturalistes ont longtemps suivi ses noix à la dérive pour deviner les courants de l'océan Indien.",
    "Chaque plante d'un herbier moderne porte sa latitude et sa longitude : pressée dans le papier, elle reste un point sur la carte, et des siècles d'herbiers dessinent la répartition du vivant."
  ];

  // ---------- Titres des chapitres (1 à 8) ----------
  var TITRES_CHAPITRES = {
    1: "L'Apprentissage",
    2: "La Page déchirée",
    3: "Le Chiffre d'Anselme",
    4: "Le Point de vue",
    5: "Les Pas de Théodore",
    6: "Le Grimoire de Théodore",
    7: "L'Atlas réuni",
    8: "Le Second livre",
    // v0.2.58 : le second livre, l'herbier de terrain de Marcheval.
    9: "Le Catalogue d'Hortense",
    10: "Les Planches du disparu",
    11: "Le Sentier des presses",
    12: "Le Pupitre d'Agaléon",
    13: "La Ligne du monde vivant",
    14: "La Grille du naturaliste",
    15: "Le Jardin d'avant",
    16: "L'Atlas du Cabinet"
  };

  // ---------- Histoire principale : l'Atlas aux pages manquantes ----------
  // 16 quêtes au livre 1 (ids 1 à 16, contigus, == positions dans la liste), champ chap : chapitre 1 à 7.
  // requisRang : index dans TITRES (0 Apprenti, 1 Compagnon, 2 Arpenteur, 3 Cartographe...)
  // v0.2.56 : le chapitre 8 (id 17) est le tournant du récit : la quête
  // qui porte ouvreLivre: 2 bascule le jeu au second livre (Cabinet du
  // naturaliste, herbier, croquis botanique, onglet Botaniste du carnet,
  // voie des rangs naturalistes). TEXTE PROVISOIRE : Benjamin remplacera
  // la lettre, le dialogue et les formules par sa propre plume.
  var CHAPITRES = [
    // ----- Chapitre 1 : L'Apprentissage -----
    {
      id: 1,
      chap: 1,
      titre: "Le Premier repère",
      pnj: "aurel",
      type: "reperage",
      cat: "banc",
      xp: 20,
      florins: 15,
      requisRang: 0,
      lettre: "Arpenteur,\n\nLa Guilde vous ouvre ses portes, et le monde vous ouvre la sienne. La coutume veut qu'un apprenti confirme son premier repère de terrain : trouvez un banc public et allez vous asseoir dessus comme si le monde entier vous regardait.\n\nQuand la Guilde saura que vous savez marcher, elle saura que vous saurez cartographier.\n\nAu registre,\nMaître Aurel Vasseur, Grand Maître de la Guilde des Cartographes",
      surPlace: "Voici votre premier repère. Confirmez-le, et le registre portera votre nom.",
      succes: "Net, propre, précis. Retournez au journal : une missive vous attend.",
      consigne: "Rejoins le repère indiqué sur la carte (banc public). L'arrivée sur place confirme le repère."
    },
    {
      id: 2,
      chap: 1,
      titre: "Le Regard de l'arpenteur",
      pnj: "ysolt",
      type: "croquis",
      seuil: 50,
      xp: 25,
      florins: 20,
      requisRang: 0,
      lettre: "Salut, petit arpenteur,\n\nAurel t'a appris à marcher ; moi je vais t'apprendre à regarder. Un cartographe qui ne croque pas son premier carrefour n'est qu'un promeneur avec des chaussettes propres.\n\nTrouve un coin de pays qui te plaît, photographie-le, et rapporte-moi un croquis honnête. Pas besoin d'un chef-d'œuvre : besoin d'un regard.\n\nYsolt",
      surPlace: "Prends la photo, puis laisse courir ton doigt. Le terrain pardonne les tremblements, pas les mensonges.",
      succes: "Pas mal du tout pour un premier croquis. Garde ce doigt, il va servir.",
      consigne: "Prends une photo du paysage, puis reproduis ses contours au doigt. Un croquis fidèle (score 50 % exigé) valide la mission."
    },
    {
      id: 3,
      chap: 1,
      titre: "Le Mot de passe des archives",
      pnj: "anselme",
      type: "messageChiffre",
      palier: 1,
      xp: 25,
      florins: 20,
      requisRang: 0,
      lettre: "Bonjour.\n\nLes archives ne se franchissent pas comme un champ. On y entre par des mots de passe, et même les souris doivent s'annoncer.\n\nEn voici un, simple, pour échauffer votre esprit avant que l'histoire ne devienne sérieuse. Réussissez-le, et je vous ouvre le rayon des atlas.\n\nF.A., archiviste",
      surPlace: "Le mot de passe de la petite porte. Réfléchissez, puis écrivez.",
      succes: "Exact. Le rayon des atlas vous est ouvert. Et le premier atlas du rayon... manque une page.",
      consigne: "Déchiffre l'énigme et tape ta réponse. Trois essais, un indice après deux échecs."
    },
    // ----- Chapitre 2 : La Page déchirée -----
    {
      id: 4,
      chap: 2,
      titre: "Les Neuf fragments",
      pnj: "aurel",
      type: "carteDechiree",
      taille: 3,
      xp: 30,
      florins: 25,
      requisRang: 0,
      lettre: "Arpenteur,\n\nIl y a vingt ans, notre Grand Maître Théodore Marcheval partit cartographier les terres d'ici, et ne revint jamais. On vient de retrouver au fond des archives une page arrachée de son atlas, déchirée en neuf morceaux.\n\nNul ici n'a la patience de la reconstituer. Vous, si.\n\nM.A.V.",
      surPlace: "Voici les neuf fragments. La patience est une encre qui ne sèche jamais.",
      succes: "La page est entière. Regardez : une rivière y coule, une route s'y perd... et au dos, une note d'expédition : « Les fragments dormaient au fil d'un chemin. »",
      consigne: "Reconstitue la carte en échangeant les fragments : touche une pièce puis une autre pour les permuter. Utilise la vignette comme modèle."
    },
    {
      id: 5,
      chap: 2,
      titre: "Les Chemins de la page",
      pnj: "aurel",
      type: "itineraire",
      etapes: 2,
      xp: 35,
      florins: 35,
      requisRang: 0,
      lettre: "Arpenteur,\n\nLa page reconstituée porte une note au dos, de la main de Marcheval : « Les fragments dormaient au fil d'un chemin. »\n\nCe chemin, la Guilde veut le connaître. Deux étapes suffiront à le suivre. Marchez-le comme on relit une lettre.\n\nM.A.V.",
      surPlace: "Deux étapes, comme deux lignes d'une même phrase. Marchez.",
      succes: "Le chemin est tracé. Et il mène quelque part : Anselme murmure que la page parle aussi... par énigmes.",
      consigne: "Suis l'itinéraire : deux étapes autour de toi, validées en arrivant sur place."
    },
    // ----- Chapitre 3 : Le Chiffre d'Anselme -----
    {
      id: 6,
      chap: 3,
      titre: "L'Énigme de la page",
      pnj: "anselme",
      type: "messageChiffre",
      palier: 2,
      xp: 30,
      florins: 25,
      requisRang: 0,
      lettre: "On me murmure que vous avez recomposé la page de Marcheval.\n\nJ'en ai lu des copies plus propres, mais rarement d'aussi intrigantes : une énigme y dort. Et les archives, je vous le confie, détestent dormir.\n\nRéveillez-la.\n\nFrère Anselme, archiviste (et chiffreur à ses heures perdues)",
      surPlace: "Voici l'énigme de la page. Réfléchissez, puis écrivez. L'orthographe, je m'en fiche : le sens, jamais.",
      succes: "Magnifique ! J'en fais une note de bas de page immédiatement. Et cette note dit : Marcheval cherchait un point de vue.",
      consigne: "Déchiffre l'énigme et tape ta réponse. Trois essais, un indice après deux échecs."
    },
    {
      id: 7,
      chap: 3,
      titre: "Le Point de vue de Théodore",
      pnj: "ysolt",
      type: "reperage",
      cat: "pointDeVue",
      xp: 35,
      florins: 30,
      requisRang: 0,
      lettre: "Anselme a déchiffré la page à sa façon : avec des points de vue. Figure-toi que c'est exactement mon domaine.\n\nThéodore avait ses belvédères, ses empilements de cailloux d'où il relisait le pays. Monte à un point de vue, toi aussi, et regarde le monde comme lui.\n\nYsolt",
      surPlace: "Monte, respire, regarde. C'est tout le métier dans trois verbes.",
      succes: "Tu as vu ce qu'il voyait. Maintenant, il faut le dessiner : retourne au journal.",
      consigne: "Rejoins le repère indiqué sur la carte (point de vue). L'arrivée sur place confirme le repère."
    },
    // ----- Chapitre 4 : Le Point de vue -----
    {
      id: 8,
      chap: 4,
      titre: "Le Croquis du point de vue",
      pnj: "ysolt",
      type: "croquis",
      seuil: 50,
      xp: 40,
      florins: 40,
      requisRang: 1,
      lettre: "Salut !\n\nOn me dit que tu décryptes de vieilles pages, assis au chaud. Moi je dessine debout, dans le vent, là où le pays se montre.\n\nThéodore, de son temps, croquait chaque point de vue comme un serment. Fais pareil : monte quelque part d'où l'on voit loin, et rapporte-moi un croquis digne du terrain.\n\nYsolt",
      surPlace: "Alors ? Le pays ne pose jamais, mais il ne ment jamais. Croque-le.",
      succes: "Ça, c'est du terrain ! Regarde ta feuille : ton tracé suit le même passage que les notes de Théodore.",
      consigne: "Prends une photo du paysage, puis reproduis ses contours au doigt. Un croquis fidèle (score 50 % exigé) valide la mission."
    },
    {
      id: 9,
      chap: 4,
      titre: "La Marge du carnet",
      pnj: "anselme",
      type: "messageChiffre",
      palier: 3,
      xp: 40,
      florins: 35,
      requisRang: 1,
      lettre: "Votre croquis suit le passage des notes de Théodore, m'a-t-on dit. Or son carnet, je l'ai reçu ce matin, et sa marge est chargée d'une énigme de son cru : une des siennes, c'est-à-dire une des pires.\n\nLes archivistes n'ont pas le droit d'y répondre, règlement intérieur, article premier. Vous, vous n'êtes pas encore archiviste.\n\nF.A.",
      surPlace: "L'énigme de la marge. Les archivistes échouent par règlement ; échouez par vous-même, ce sera plus honnête.",
      succes: "Voilà. La marge dit : « Là où je marchais, mes pas connaissaient les arbres. » Une piste végétale, arpenteur. Botanisez.",
      consigne: "Déchiffre l'énigme et tape ta réponse. Trois essais, un indice après deux échecs."
    },
    // ----- Chapitre 5 : Les Pas de Théodore -----
    {
      id: 10,
      chap: 5,
      titre: "Sur la route du disparu",
      pnj: "aurel",
      type: "itineraire",
      etapes: 3,
      xp: 60,
      florins: 80,
      requisRang: 2,
      lettre: "Arpenteur,\n\nLe croquis confirme la route de Théodore : trois étapes, comme trois plis dans une lettre.\n\nReprenez ses pas. L'atlas se souviendra de vous comme on se souvient des bonnes jambes.\n\nM.A.V.",
      surPlace: "Ses pas sont les vôtres, désormais. Marchez.",
      succes: "Trois étapes, trois traits d'encre fraîche. Vous avez marché dans les pas d'un Grand Maître disparu. Ysolt, du terrain, fait signe : un arbre bizarre garde des papiers sur ce chemin.",
      consigne: "Suis l'itinéraire : trois étapes autour de toi, validées en arrivant sur place."
    },
    {
      id: 11,
      chap: 5,
      titre: "L'Arbre secrétaire",
      pnj: "ysolt",
      type: "reperage",
      cat: "arbre",
      xp: 45,
      florins: 40,
      requisRang: 2,
      lettre: "La marge du carnet parle d'arbres, et je connais la manie : Théodore laissait ses billets à un « arbre secrétaire », un gros ancien qui garde les papiers des arpenteurs pressés.\n\nTrouve un arbre remarquable et salue-le de ma part. S'il ne te répond rien, c'est qu'il prend des notes.\n\nYsolt",
      surPlace: "Le voilà, ou un de ses cousins. Salue-le. Les arbres secrétaires notent tout.",
      succes: "Un vieux tronc, une ombre épaisse : voilà un bureau de campagne. Aurel veut y retourner : une autre page y dormait, paraît-il.",
      consigne: "Rejoins le repère indiqué sur la carte (arbre remarquable). L'arrivée sur place confirme le repère."
    },
    {
      id: 12,
      chap: 5,
      titre: "La Seconde page",
      pnj: "aurel",
      type: "carteDechiree",
      taille: 4,
      xp: 45,
      florins: 45,
      requisRang: 2,
      lettre: "Arpenteur,\n\nL'arbre secrétaire tenait en effet un billet : une seconde page d'atlas, déchirée en seize morceaux, emportée par les corbeaux et les saisons.\n\nNous l'avons récupérée du mieux que nous avons pu. Vous savez ce que la Guilde attend : la patience, encore.\n\nM.A.V.",
      surPlace: "Seize fragments. La patience est une encre qui ne sèche jamais, je vous l'ai déjà écrit.",
      succes: "La seconde page est entière. Deux pages, deux routes : ensemble, elles dessinent le chemin du carnet verrouillé.",
      consigne: "Reconstitue la carte en échangeant les fragments : touche une pièce puis une autre pour les permuter. Utilise la vignette comme modèle."
    },
    // ----- Chapitre 6 : Le Grimoire de Théodore -----
    {
      id: 13,
      chap: 6,
      titre: "L'Entraînement d'Anselme",
      pnj: "anselme",
      type: "grimoire",
      taille: 6,
      xp: 50,
      florins: 45,
      requisRang: 2,
      lettre: "Le carnet de Marcheval est verrouillé par une grille de chiffres. Avant de vous y casser le poignet, entraînez-vous : je vous ai préparé une grille de six rangées, douce comme un registre bien tenu.\n\nLes archives ont des doigts trop poussiéreux pour compter, mais vous, vous avez des doigts d'arpenteur : ils savent tenir un crayon.\n\nF.A.",
      surPlace: "Six rangées, six colonnes, six carrés. Une loi : chaque chiffre, une seule fois. Douce, la loi, quand on la respecte.",
      succes: "Bien. Votre poignet est prêt. La véritable serrure attend : neuf fois neuf cases, et le déclic n'accepte que les grilles justes.",
      consigne: "Complète la grille : chaque chiffre, une seule fois par ligne, colonne et carré."
    },
    {
      id: 14,
      chap: 6,
      titre: "La Serrure de neuf cases",
      pnj: "anselme",
      type: "grimoire",
      taille: 9,
      xp: 80,
      florins: 60,
      requisRang: 2,
      lettre: "Le carnet de Marcheval refuse de s'ouvrir : sa serrure est un carré de neuf fois neuf cases, et le déclic n'accepte que les grilles justes.\n\nLes nombres n'ont jamais effrayé un archiviste, mais les archives ont des doigts trop poussiéreux pour compter.\n\nÀ vous.\n\nF.A.",
      surPlace: "Chaque ligne, chaque colonne, chaque carré : un chiffre, une seule fois. C'est la loi des archives comme celle des grilles.",
      succes: "Clic. Le carnet s'ouvre... et voilà sa dernière page, datée d'hier. HIER. Faites suivre au Grand Maître : je crois que nous avons du courrier.",
      consigne: "Complète la grille : chaque chiffre de 1 à 9, une seule fois par ligne, colonne et carré."
    },
    // ----- Chapitre 7 : L'Atlas réuni -----
    {
      id: 15,
      chap: 7,
      titre: "Le Cortège de la Guilde",
      pnj: "ysolt",
      type: "itineraire",
      etapes: 4,
      xp: 60,
      florins: 70,
      requisRang: 3,
      lettre: "Dernière ligne droite ! Le carnet ouvert, la lettre d'hier, la Guilde en émoi : on organise le cortège du registre.\n\nLa coutume veut que l'arpenteur du jour rejoigne la cérémonie par ses propres jambes : quatre étapes, comme quatre points cardinaux. Je t'attendrai sur la dernière, le plus beau costume lavé pour l'occasion.\n\nYsolt",
      surPlace: "Quatre étapes. Marche droit, on te regarde.",
      succes: "Le cortège est complet. La Guilde entière t'attend au registre : va chercher ton nom.",
      consigne: "Suis l'itinéraire : quatre étapes autour de toi, validées en arrivant sur place."
    },
    {
      id: 16,
      chap: 7,
      titre: "Le Registre de la Guilde",
      pnj: "aurel",
      type: "epilogue",
      xp: 100,
      florins: 200,
      requisRang: 3,
      lettre: "Arpenteur,\n\nHier. Vingt ans de deuil, et le disparu écrit encore. Sa lettre dit ceci :\n\n« Je ne me suis pas perdu. Je marchais simplement devant mes cartes. La carte n'est jamais finie : c'est sa bénédiction. »\n\nL'atlas est réuni, arpenteur, et vous avec. La Guilde vous nomme Chevalier cartographe errant.\n\nAllez : il reste du monde vierge.\n\nM.A.V.",
      surPlace: "Le registre porte désormais votre nom, et à côté une devise que vous choisirez vous-même. Vous n'êtes plus apprenti : vous êtes arpenteur.",
      succes: "L'histoire est à vous. Le monde reste à faire.",
      consigne: "Rejoins le Grand Maître pour la cérémonie du registre."
    },
    // ----- Chapitre 8 : Le Second livre (v0.2.56, le tournant du récit) -----
    {
      id: 17,
      chap: 8,
      titre: "La Convocation du second livre",
      pnj: "aurel",
      type: "epilogue",
      xp: 100,
      florins: 150,
      requisRang: 3,
      ouvreLivre: 2,
      lettre: "Arpenteur,\n\nL'Atlas aux pages manquantes est réuni, et le registre porte votre nom. Mais Anselme, au fond des archives, vient de rapporter autre chose qu'une poussière : une caisse oubliée, des écrits et une carte d'Alexander von Humboldt. On y voit le Chimborazo dressé de la base au sommet, et le long de la pente, chaque plante notée à sa hauteur, la forêt torride des piémonts, les quinquinas, les lichens des neiges. Cette carte dit une chose que la Guilde n'osera plus démentir : cartographier un territoire, c'est aussi connaître ce qui y pousse, ce qui y vit, ce qui y fleurit.\n\nJ'ai relu vos cartes, et j'y ai vu la même chose que vous : des arbres notés en marge, des fleuves suivis de trop près, des fleurs comptées entre deux courbes de niveau.\n\nJe vous charge donc d'une mission, arpenteur : découvrir la flore des territoires que vous avez explorés. La Guilde ouvre son second livre, celui des explorateurs-naturalistes. Le Cabinet vous attend, l'herbier aussi, et par-dessus le Grand Maître, une échelle de rangs que vous seul pouvez commencer à gravir.\n\nRejoignez-moi au pupitre. Le monde vert garde ses cartes à faire.\n\nM.A.V.",
      surPlace: "Aurel déplie la carte retrouvée sur le pupitre : « Regardez, arpenteur : Humboldt dessinait la montagne ET ses plantes, chaque étage à sa hauteur, chaque fleur à son lieu. Voilà ce que la Guilde attend de vous désormais : découvrir la flore des territoires que vous explorez. Le second livre de la Guilde s'ouvre à votre nom. »",
      succes: "Le second livre est ouvert, et la mission de flore avec lui : le Cabinet du naturaliste vous attend, l'herbier, le croquis botanique, et l'échelle des naturalistes par-dessus le Grand Maître.",
      consigne: "Rejoins le Grand Maître pour la cérémonie du second livre."
    },
    // ----- Chapitre 9 : Le Catalogue d'Hortense (v0.2.58, le second livre) -----
    {
      id: 18,
      chap: 9,
      titre: "La Leçon du Cabinet",
      pnj: "hortense",
      type: "epilogue",
      xp: 50,
      florins: 40,
      requisRang: 3,
      lettre: "Arpenteur,\n\nTu as vu la carte du maître : Humboldt lisait la terre par étages, et ses écrits disent la méthode, plante à plante, lieu à lieu. Dans la même caisse, Anselme a retrouvé un registre que personne n'osait ouvrir : le catalogue de l'herbier de Marcheval. Vingt ans d'absence, vingt ans de planches : notre disparu ne copiait pas le maître, il le poursuivait. Il ne cartographiait pas seulement les routes, il pressait la terre feuille à feuille, et chaque planche portait un lieu.\n\nLe Cabinet t'attend. Le catalogue est à moi, désormais, et l'herbier sera à toi.\n\nHortense, Botaniste en chef de la Guilde",
      surPlace: "Hortense dépose le catalogue à côté des écrits retrouvés : « Humboldt d'un côté, Marcheval de l'autre : la même leçon, à cent cinquante ans d'écart. Chaque page du catalogue nomme une plante et un lieu. Marcheval a laissé son herbier en plan dispersé, sur les terres mêmes que tu arpentes. Le second livre commence ici : planche à planche, tu vas réveiller son herbier, et avec lui la flore des territoires explorés. »",
      succes: "La leçon est donnée : le catalogue est ouvert à ton nom. La première planche attend, quelque part près d'un arbre.",
      consigne: "Retourne au journal pour la première planche de l'herbier de Marcheval."
    },
    {
      id: 19,
      chap: 9,
      titre: "Le Premier spécimen",
      pnj: "hortense",
      type: "reperage",
      cat: "arbre",
      xp: 55,
      florins: 45,
      requisRang: 3,
      lettre: "La première planche du catalogue est un arbre, ça ne m'étonne pas : Marcheval commençait toujours par le plus grand. Il notait l'écorce, l'âge, l'ombre portée sur la carte, à la manière de Théophraste, qui décrivait les plantes par leurs formes et leurs lieux il y a plus de deux mille ans, et dont les écrits d'Humboldt portent la trace, recopiés de main en main.\n\nTrouve un arbre remarquable et tiens-lui compagnie le temps d'une planche. S'il bouge, c'est du vent ; si la planche est bonne, c'est du métier.\n\nHortense",
      surPlace: "Le voilà. Mesure-le du regard : c'est ainsi qu'on commence un herbier de terrain.",
      succes: "Belle station. Le catalogue porte sa première planche, et le second livre son premier spécimen.",
      consigne: "Rejoins le repère indiqué sur la carte (arbre remarquable). L'arrivée sur place confirme le repère."
    },
    {
      id: 20,
      chap: 9,
      titre: "L'Énigme du catalogue",
      pnj: "agaleon",
      type: "messageChiffre",
      palier: 3,
      xp: 55,
      florins: 45,
      requisRang: 3,
      lettre: "On me dit que le second livre est ouvert, et que ses pages sentent la sève. Ça tombe bien : j'ai lu le catalogue de Marcheval, et le disparu avait une manie d'érudit : il chiffrait ses dédicaces.\n\nEn voici une, choisie entre cent. Les grands naturalistes ont séché sur pire.\n\nAgaléon le jeune, érudit de la Guilde",
      surPlace: "La dédicace chiffrée du catalogue. Réfléchis, puis écris : les planches n'attendent que toi.",
      succes: "Vu d'un coup d'œil ! La dédicace disait : « Que celui qui lit les plantes lise la terre. » Marcheval annote mieux que la moitié des archives.",
      consigne: "Déchiffre l'énigme et tape ta réponse. Trois essais, un indice après deux échecs."
    },
    // ----- Chapitre 10 : Les Planches du disparu -----
    {
      id: 21,
      chap: 10,
      titre: "La Planche en seize morceaux",
      pnj: "hortense",
      type: "carteDechiree",
      taille: 4,
      xp: 65,
      florins: 55,
      requisRang: 3,
      lettre: "Arpenteur,\n\nUne planche de l'herbier nous est revenue par le colporteur : seize morceaux, emportés par le vent d'un arbre secrétaire à l'autre. C'est la planche d'un coteau entier, fleurs, roches et courbes de niveau ensemble, à la façon du Tableau physique : Humboldt rangeait la montagne et sa flore sur une même feuille, et Marcheval fais tenir un coteau dans une planche.\n\nLa presse du Cabinet l'attend. Reconstitue-la : la patience est une encre qui ne sèche jamais, dit Aurel, et il a raison une fois sur deux.\n\nHortense",
      surPlace: "Seize morceaux d'un coteau. Remets la planche entière, et le Cabinet la pressera.",
      succes: "La planche est entière. Regarde : la fleur y est notée par son lieu, comme une ville sur une carte. Marcheval cartographiait le vivant.",
      consigne: "Reconstitue la planche en échangeant les fragments : touche une pièce puis une autre pour les permuter. Utilise la vignette comme modèle."
    },
    {
      id: 22,
      chap: 10,
      titre: "Le Tableau de la nature",
      pnj: "ysolt",
      type: "croquis",
      seuil: 60,
      xp: 65,
      florins: 55,
      requisRang: 3,
      lettre: "Salut, arpenteur-naturaliste !\n\nLa planche reconstituée m'a rappelé l'histoire que racontent les écrits retrouvés : parti avec son compagnon Bonpland, le botaniste de l'expédition, Humboldt gravit les Andes et publia en 1805 le Tableau physique : sur une seule planche, la montagne entière, ses roches, son climat et ses plantes rangés par étages d'altitude, du torride des vallées au lichen des neiges. Une carte à la verticale, rien moins. Toute la géographie des plantes part de là, et les atlas physiques du siècle suivant, ceux de Johnston entre autres, en gardèrent la leçon.\n\nFais pareil : trouve un pays qui se lit par étages et rapporte-moi un croquis à la Humboldt.\n\nYsolt",
      surPlace: "Le pays ne pose jamais, mais il ne ment jamais. Lis-le par étages, et croque.",
      succes: "Ça, c'est un tableau de la nature ! Le Cabinet pourra l'accrocher à côté des planches du disparu.",
      consigne: "Prends une photo du paysage, puis reproduis ses contours au doigt. Un croquis fidèle (score 60 % exigé) valide la mission."
    },
    // ----- Chapitre 11 : Le Sentier des presses -----
    {
      id: 23,
      chap: 11,
      titre: "Le Sentier des planches",
      pnj: "hortense",
      type: "itineraire",
      etapes: 3,
      xp: 70,
      florins: 65,
      requisRang: 4,
      lettre: "Le catalogue nomme un sentier : trois lieux, trois planches, pressées au retour de chaque marche. Marcheval appelait ça son sentier des presses, et le sentier existe encore, sous tes propres pas.\n\nReprends-le. Trois étapes, comme trois planches d'un même herbier.\n\nHortense",
      surPlace: "Trois étapes, trois planches. Marche comme on presse : sans se presser.",
      succes: "Le sentier des presses est retrouvé. Trois planches de plus au catalogue, et le sentier continue : Agaléon marmonne quelque chose au pupitre.",
      consigne: "Suis l'itinéraire : trois étapes autour de toi, validées en arrivant sur place."
    },
    {
      id: 24,
      chap: 11,
      titre: "L'Eau des racines",
      pnj: "hortense",
      type: "reperage",
      cat: "fontaine",
      xp: 60,
      florins: 50,
      requisRang: 4,
      lettre: "Le catalogue a une page que je n'arrête pas de relire : Marcheval rinçait ses racines d'étude aux fontaines, disait-il, parce que « l'eau qui chante apprend aux plantes où vivre ».\n\nLes botanistes savent cela depuis Dioscoride, il y a deux mille ans : le lieu fait partie de la vertu, et pas de carte du vivant sans l'eau dessus. Trouve une fontaine, et écoute ce qu'elle enseigne.\n\nHortense",
      surPlace: "L'eau chante, les plantes écoutent, et toi tu notes. Le métier tient dans l'ordre.",
      succes: "Une fontaine, un bassin, des feuilles autour : voilà une page de la carte du vivant, bien vivante.",
      consigne: "Rejoins le repère indiqué sur la carte (fontaine). L'arrivée sur place confirme le repère."
    },
    // ----- Chapitre 12 : Le Pupitre d'Agaléon -----
    {
      id: 25,
      chap: 12,
      titre: "Le Savoir du pupitre",
      pnj: "agaleon",
      type: "messageChiffre",
      palier: 4,
      xp: 75,
      florins: 60,
      requisRang: 4,
      lettre: "J'ai relu le catalogue en entier, dans le sens des époques et dans l'autre, de Pline l'Ancien, qui voulait décrire le monde en entier, jusqu'à la dernière page de Marcheval. Il reste une marge que le disparu gardait pour lui : une question, pas une énigme, une question de celles qui font marcher les arpenteurs vingt ans.\n\nJe te la donne parce que tu marches. Réponds mieux que les archives.\n\nAgaléon",
      surPlace: "La question de la marge. Les érudits y sont tous restés ; à toi de marcher.",
      succes: "Ah ! La marge dit : « Le monde vert garde ses cartes à faire. » Ce n'était pas une énigme, c'était un plan de marche. Anselme veut te voir : le registre des planches attend des chiffres.",
      consigne: "Déchiffre l'énigme et tape ta réponse. Trois essais, un indice après deux échecs."
    },
    {
      id: 26,
      chap: 12,
      titre: "L'Herbier en chiffres",
      pnj: "anselme",
      type: "grimoire",
      taille: 6,
      xp: 70,
      florins: 60,
      requisRang: 4,
      lettre: "Bonjour.\n\nLe registre du Cabinet, c'est moi qui le tiens, et je vous préviens : une planche sans chiffres est une planche perdue. Lieu, date, altitude, distance : tout se note, tout se croise. C'est la leçon de Linné, qui donna un nom à chaque plante, et de Jussieu, qui les rangea en familles : le monde vivant se lit comme un registre, ligne par ligne.\n\nAvant de confier le registre à vos doigts d'arpenteur, exercez-les sur une grille de six. Les archives exigent de l'ordre ; l'herbier, de la méthode.\n\nF.A., archiviste",
      surPlace: "Six rangées, six colonnes, six carrés. Une loi : chaque chiffre, une seule fois. L'herbier aime l'ordre.",
      succes: "Bien. Le registre vous est ouvert, et le Cabinet compte ses planches comme des archives : avec vos doigts.",
      consigne: "Complète la grille : chaque chiffre, une seule fois par ligne, colonne et carré."
    },
    // ----- Chapitre 13 : La Ligne du monde vivant -----
    {
      id: 27,
      chap: 13,
      titre: "Le Belvédère de la ligne",
      pnj: "ysolt",
      type: "reperage",
      cat: "pointDeVue",
      xp: 75,
      florins: 65,
      requisRang: 5,
      lettre: "Agaléon m'a raconté Wallace, l'autre soir : un naturaliste qui a tracé une ligne invisible entre deux mondes vivants, à l'ouest des singes, à l'est des oiseaux de paradis. Une ligne que seules les cartes savent dessiner.\n\nMonte à un point de vue et regarde ton pays comme Wallace : où commence un monde, où finit l'autre ?\n\nYsolt",
      surPlace: "Monte, respire, et trace des yeux : la ligne de ton pays vivant est quelque part là.",
      succes: "Tu as vu la ligne. Elle ne sépare pas deux pays : elle sépare deux façons d'être vivant. Marche-la, à présent.",
      consigne: "Rejoins le repère indiqué sur la carte (point de vue). L'arrivée sur place confirme le repère."
    },
    {
      id: 28,
      chap: 13,
      titre: "Tracer sa ligne",
      pnj: "hortense",
      type: "itineraire",
      etapes: 4,
      xp: 85,
      florins: 80,
      requisRang: 5,
      lettre: "Arpenteur,\n\nWallace a tracé sa ligne en bateau ; tu traceras la tienne en marchant. Sais-tu que dès 1815, Lamarck et de Candolle dessinaient la petite carte des régions botaniques de la France ? Leurs lignes ne suivaient pas les routes : elles suivaient les plantes, là où l'olivier s'arrête, là où la vigne hésite, là où le maïs refuse de mûrir.\n\nQuatre étapes, quatre lieux, et entre eux, observe : chaque pas change ce qui pousse.\n\nC'est ça, la cartographie du vivant : la ligne ne sépare pas seulement, elle raconte.\n\nHortense",
      surPlace: "Quatre étapes, une ligne à toi. Marche droit, on te regarde, et le vivant aussi.",
      succes: "Ta ligne est tracée. Le catalogue en garde le tracé, et moi, je garde l'idée : Marcheval cherchait exactement ça.",
      consigne: "Suis l'itinéraire : quatre étapes autour de toi, validées en arrivant sur place."
    },
    // ----- Chapitre 14 : La Grille du naturaliste -----
    {
      id: 29,
      chap: 14,
      titre: "La Serrure du Cabinet",
      pnj: "anselme",
      type: "grimoire",
      taille: 9,
      xp: 90,
      florins: 75,
      requisRang: 5,
      lettre: "Le Cabinet garde un meuble que je n'ai jamais su ouvrir : le petit coffre de Marcheval, fermé par une grille de neuf fois neuf cases. Le déclic n'accepte que les grilles justes, et mes doigts d'archiviste, vous le savez, sont trop poussiéreux pour compter.\n\nSa serrure garde, à ce qu'on murmure, la dernière page du catalogue.\n\nF.A.",
      surPlace: "Chaque ligne, chaque colonne, chaque carré : un chiffre, une seule fois. C'est la loi des archives comme celle des grilles.",
      succes: "Clic. Le coffre s'ouvre... et voilà sa dernière page : « Le Jardin d'avant n'est pas un lieu. Cherche l'arbre qui le garde. »",
      consigne: "Complète la grille : chaque chiffre de 1 à 9, une seule fois par ligne, colonne et carré."
    },
    {
      id: 30,
      chap: 14,
      titre: "La Planche du maître",
      pnj: "ysolt",
      type: "croquis",
      seuil: 70,
      xp: 90,
      florins: 80,
      requisRang: 5,
      lettre: "La dernière page dit que le Jardin d'avant se cherche. Alors préparons la planche qui va avec : Merian, encore elle, peignait la métamorphose entière, la chenille et son hôte ensemble, la vie saisie de bout en bout.\n\nUne planche de maître, arpenteur : le paysage le plus vivant que tu connaisses, croqué comme si le Cabinet devait l'encadrer.\n\nYsolt",
      surPlace: "Le paysage ne pose jamais. Tant mieux : les planches de maître sont toujours prises sur le vif.",
      succes: "Voilà une planche de maître ! Le Cabinet l'épinglera au centre de l'herbier. Reste l'arbre du Jardin d'avant.",
      consigne: "Prends une photo du paysage, puis reproduis ses contours au doigt. Un croquis fidèle (score 70 % exigé) valide la mission."
    },
    // ----- Chapitre 15 : Le Jardin d'avant -----
    {
      id: 31,
      chap: 15,
      titre: "L'Arbre du Jardin d'avant",
      pnj: "hortense",
      type: "reperage",
      cat: "arbre",
      xp: 95,
      florins: 85,
      requisRang: 5,
      lettre: "Arpenteur,\n\nLe Jardin d'avant n'est pas un lieu, disait la dernière page. Alors cherche ce qui garde un lieu : Marcheval, sur la dernière planche du catalogue, a noté un arbre, un seul, celui où il écrivit la phrase que la Guilde connaît : « Je marchais simplement devant mes cartes. »\n\nTrouve l'arbre qui te fait penser au sien, et reste un moment dessous.\n\nHortense",
      surPlace: "Le voilà, ou un de ses cousins. Assieds-toi : les arbres secrétaires notent tout, et celui-ci garde un jardin.",
      succes: "L'ombre est épaisse, l'écorce est lisible. C'est ici que le second livre se referme : Agaléon t'attend, il ne l'a jamais dit mais il a préparé une question.",
      consigne: "Rejoins le repère indiqué sur la carte (arbre remarquable). L'arrivée sur place confirme le repère."
    },
    {
      id: 32,
      chap: 15,
      titre: "La Question du disparu",
      pnj: "agaleon",
      type: "messageChiffre",
      palier: 4,
      xp: 100,
      florins: 90,
      requisRang: 5,
      lettre: "Il me reste une question, la dernière du catalogue, celle que Marcheval posa à la Guilde en partant. Vingt ans que les érudits la retournent, vingt ans qu'elle garde son silence.\n\nTu as pressé les planches, tracé ta ligne, lu la terre par étages : réponds-lui à ton tour.\n\nAgaléon le jeune",
      surPlace: "La question du disparu. Les érudits ont séché ; l'arpenteur, lui, a marché. Écris.",
      succes: "Ah, arpenteur ! La réponse dit : « Le monde vert garde ses cartes à faire, et celui qui les fait garde le monde. » Va la porter au Grand Maître : le second livre attend sa dernière page.",
      consigne: "Déchiffre l'énigme et tape ta réponse. Trois essais, un indice après deux échecs."
    },
    // ----- Chapitre 16 : L'Atlas du Cabinet (la fin du second livre) -----
    {
      id: 33,
      chap: 16,
      titre: "La Remise de l'Atlas du Cabinet",
      pnj: "aurel",
      type: "epilogue",
      xp: 150,
      florins: 300,
      requisRang: 5,
      offreStyle: "cabinet",
      lettre: "Arpenteur,\n\nL'herbier de Marcheval est réuni, planche à planche, et votre mission avec lui : la flore des territoires que vous avez explorés a désormais ses cartes. Les écrits retrouvés disaient vrai : après Humboldt, d'autres ont tenu la promesse. Flahault esquissa sa carte botanique au 1/200 000, Gaussen peignit la France végétale feuille à feuille, et le CNRS fonda son Service de la carte de la végétation. La Guilde, à sa manière, marche dans leurs pas.\n\nLe catalogue refermé dit une chose que je vous livre en confidence : le disparu n'a jamais cherché un lieu. Il cherchait un regard, celui qui lit la carte et le vivant d'un même trait.\n\nVous avez ce regard. La Guilde l'a vu naître au fil de vos planches.\n\nRejoignez-moi au pupitre : le second livre se referme, et la Guilde ne laisse jamais refermer un livre sans offrande.\n\nM.A.V.",
      surPlace: "Aurel referme le catalogue à côté de la carte d'Humboldt et pose une main sur votre épaule : « Les cartes avaient fait de vous un arpenteur, les planches ont fait de vous un naturaliste. Voici l'Atlas du Cabinet : le style de ceux qui cartographient le monde vivant. »",
      succes: "L'Atlas du Cabinet est à vous, et il habille déjà vos cartes. Le second livre est refermé : la Guilde tient son herbier, et le monde vert garde ses cartes à faire.",
      consigne: "Rejoins le Grand Maître pour la cérémonie de l'Atlas du Cabinet."
    }
  ];

  // ---------- Énigmes du Message chiffré ----------
  var ENIGMES = [
    { palier: 1, question: "Dressée sur les places, je bois la pluie et donne à boire aux passants. Qui suis-je ?", reponses: ["une fontaine", "la fontaine", "fontaine"], indice: "Cherche l'eau qui jaillit." },
    { palier: 1, question: "On me suit en ville, je porte des noms de saints, d'artistes ou de fleurs. Qui suis-je ?", reponses: ["une rue", "la rue", "rue", "une avenue", "avenue"], indice: "Elle a un nom et des numéros." },
    { palier: 1, question: "Posé sur quatre pieds, je reçois les fatigués sans jamais me lasser. Qui suis-je ?", reponses: ["un banc", "le banc", "banc"], indice: "On s'y repose en public." },
    { palier: 1, question: "Je pars des montagnes et finis dans la mer, en serpentant. Qui suis-je ?", reponses: ["une riviere", "la riviere", "riviere", "un fleuve", "le fleuve", "fleuve"], indice: "Son lit n'a pas d'oreillers." },
    { palier: 1, question: "Je bois par les racines et je sue par les feuilles, sans jamais ouvrir la bouche. Qui suis-je ?", reponses: ["un arbre", "l arbre", "arbre"], indice: "Il a des branches et de l'ombre." },
    { palier: 1, question: "La nuit je veille sur les pas, le jour je dors le long des rues. Qui suis-je ?", reponses: ["un lampadaire", "le lampadaire", "lampadaire"], indice: "Il tient une lampe au bout d'un poteau." },
    { palier: 1, question: "Je fais traverser l'eau sans jamais mouiller les chaussures. Qui suis-je ?", reponses: ["un pont", "le pont", "pont"], indice: "Il enjambe les rivières." },
    { palier: 1, question: "Je pointe vers le ciel et je sonne les heures au-dessus des toits. Qui suis-je ?", reponses: ["le clocher", "un clocher", "clocher"], indice: "Il couronne souvent les églises." },
    { palier: 1, question: "Rouge ou jaune, j'avale le courrier sans jamais savoir lire. Qui suis-je ?", reponses: ["la boite aux lettres", "une boite aux lettres", "boite aux lettres", "une boite a lettres", "boite a lettres"], indice: "On y glisse des enveloppes." },
    { palier: 2, question: "Je tourne sans me déplacer, et mon aiguille connaît toujours le nord. Qui suis-je ?", reponses: ["une boussole", "la boussole", "boussole"], indice: "Elle tient dans la main et indique le chemin." },
    { palier: 2, question: "Je me lève à l'est et me couche à l'ouest, j'éclaire la carte sans jamais y figurer. Qui suis-je ?", reponses: ["le soleil", "soleil"], indice: "Il signe les jours." },
    { palier: 2, question: "Petit point d'eau discret où l'on jette des pièces en fermant les yeux. Qui suis-je ?", reponses: ["un puits", "le puits", "puits", "une source", "la source", "source"], indice: "On y fait des vœux." },
    { palier: 2, question: "Je tiens le monde entier sur une feuille, et pourtant je ne pèse presque rien. Qui suis-je ?", reponses: ["une carte", "la carte", "carte"], indice: "L'Atlas en est rempli." },
    { palier: 2, question: "Je grandis le petit et rapetisse le immense, les cartographes me tracent en bas de leur feuille. Qui suis-je ?", reponses: ["l echelle", "une echelle", "la echelle", "echelle"], indice: "Elle dit combien de pas tient un travers de doigt." },
    { palier: 2, question: "Je voyage sans valise, je change de silhouette à chaque heure et je porte la pluie. Qui suis-je ?", reponses: ["un nuage", "le nuage", "nuage"], indice: "On lit le temps à venir sur moi." },
    { palier: 2, question: "Les herbes me traversent, je ne suis pavé nulle part, et pourtant mille pas m'ont fait avant les ingénieurs. Qui suis-je ?", reponses: ["un sentier", "le sentier", "sentier", "un chemin", "le chemin", "chemin"], indice: "Il serpente là où la rue ne va pas." },
    { palier: 2, question: "Le vent fait mon métier, j'ai tourné pour moudre, et mes ailes n'ont jamais volé. Qui suis-je ?", reponses: ["un moulin", "le moulin", "moulin", "un moulin a vent", "moulin a vent"], indice: "Il veille sur les collines." },
    { palier: 3, question: "Je sépare deux mondes, on me franchit, mais je n'existe vraiment que sur le papier. Qui suis-je ?", reponses: ["une frontiere", "la frontiere", "frontiere"], indice: "Les cartes la tracent en pointillés." },
    { palier: 3, question: "Dans la nuit je ne bouge jamais, et pourtant tous les marins me suivent. Qui suis-je ?", reponses: ["l etoile polaire", "etoile polaire", "l etoile du nord", "l etoile polaire du nord"], indice: "Elle indique le nord, littéralement." },
    { palier: 3, question: "Là où le ciel touche la terre, le regard s'arrête. Comment appelle-t-on cette ligne ?", reponses: ["l horizon", "horizon"], indice: "On la voit au loin, jamais de près." },
    { palier: 3, question: "Je suis un pont de terre entre deux mers, assez étroit pour se perdre d'un seul coup de carte. Qui suis-je ?", reponses: ["un isthme", "l isthme", "isthme"], indice: "Panama en est un célèbre." },
    { palier: 3, question: "À mon approche, le fleuve oublie son nom et se divise pour mourir dans la mer. Qui suis-je ?", reponses: ["un delta", "le delta", "delta"], indice: "Je porte une lettre de l'alphabet grec." },
    { palier: 3, question: "Je relie les points d'égale hauteur ; bien serrées, je dis une pente raide. Qui suis-je ?", reponses: ["une courbe de niveau", "la courbe de niveau", "courbe de niveau", "les courbes de niveau", "courbes de niveau"], indice: "Les atlas en dessinent autour des montagnes." },
    { palier: 3, question: "Deux fois par jour je monte, deux fois je descends, et je n'ai pas de jambes. Qui suis-je ?", reponses: ["la maree", "une maree", "maree", "les marees", "marees"], indice: "La lune me tire." },
    { palier: 3, question: "Les montagnes me gardent comme une porte discrète entre deux sommets. Qui suis-je ?", reponses: ["un col", "le col", "col"], indice: "Les randonneurs y passent d'un versant à l'autre." },
    { palier: 4, question: "De pôle en pôle, je relie tous les lieux qui partagent la même heure. Qui suis-je ?", reponses: ["un meridien", "le meridien", "meridien"], indice: "Greenwich en abrite un célèbre." },
    { palier: 4, question: "Tous les méridiens se croisent en moi, et il y fait très froid. Qui suis-je ?", reponses: ["le pole", "un pole", "pole", "le pôle nord", "le pole sud", "pôle"], indice: "Il y en a deux, et les ours n'en fréquentent qu'un." },
    { palier: 4, question: "Je mesure en degrés l'éloignement du nord ; personne ne m'a jamais vue, on me calcule. Qui suis-je ?", reponses: ["la latitude", "une latitude", "latitude"], indice: "Sa compagne mesure l'est et l'ouest." },
    { palier: 4, question: "Je dis au navire s'il arrive trop tôt ou trop tard sur sa terre, et les chronomètres ont été inventés pour me trouver. Qui suis-je ?", reponses: ["la longitude", "une longitude", "longitude"], indice: "Sa compagne mesure le nord et le sud." },
    { palier: 4, question: "J'aplatis la rondeur du monde sur la feuille, et j'en assume tous les mensonges. Qui suis-je ?", reponses: ["une projection", "la projection", "projection"], indice: "Mercator en a signé une célèbre." },
    { palier: 4, question: "Je ne touche aucun pôle, mais tous les degrés partent de moi, et le jour m'y dure toujours douze heures. Qui suis-je ?", reponses: ["l equateur", "equateur", "la ligne d equateur"], indice: "Je partage la terre en deux hémisphères." },
    // v0.2.42 : énigmes érudit, elles citent la page du Grand Registre qui éclaire
    { palier: 3, question: "Planté droit au soleil, je porte une ombre qui mesure les heures et les angles du ciel. Qui suis-je ?", reponses: ["un gnomon", "le gnomon", "gnomon"], indice: "C'est un bâton de mesure, cousin du cadran solaire.", registre: "Ératosthène et la taille du monde" },
    { palier: 3, question: "Carte marine née en Méditerranée, je suis couverte de roses et de lignes de cap, et les marins me lisent port après port. Qui suis-je ?", reponses: ["un portulan", "le portulan", "portulan", "les portulans", "portulans"], indice: "La Carte Pisane est l'une des plus vieilles.", registre: "La boussole et les portulans" },
    { palier: 3, question: "Seize branches sur les cartes des marins, je nomme les caps et j'oriente le regard des navigateurs. Qui suis-je ?", reponses: ["la rose des vents", "une rose des vents", "rose des vents", "la rose du vent", "rose du vent"], indice: "Le nord y est souvent fleuré.", registre: "La boussole et les portulans" },
    { palier: 3, question: "Le titan qui portait le ciel me prête son nom, et Mercator m'employa le premier pour des recueils de cartes. Qui suis-je ?", reponses: ["un atlas", "l atlas", "atlas"], indice: "On me feuillette, on m'offre, on m'empile sur les étagères.", registre: "Mercator, la carte des navigateurs" },
    { palier: 4, question: "Delambre et Méchain me traquèrent de Dunkerque à Barcelone pour me définir comme la dix-millionième partie du quart du méridien. Qui suis-je ?", reponses: ["le metre", "un metre", "metre"], indice: "C'est l'unité qui règle tous tes pas.", registre: "Le mètre et le méridien" },
    { palier: 4, question: "Une seule base mesurée au sol, puis plus jamais de chaîne : seulement des angles, de clocher en clocher. Quelle méthode couvrit ainsi la France entière ?", reponses: ["la triangulation", "une triangulation", "triangulation"], indice: "Elle travaille en réseaux de triangles.", registre: "La triangulation, l'art de viser" },
    { palier: 4, question: "Née en 2004, surnommée la Wikipédia des cartes, je suis le monde partagé que ta Guilde arpente à chaque commission. Qui suis-je ?", reponses: ["openstreetmap", "osm"], indice: "Trois mots anglais : les initiales sont sur tes commissions.", registre: "OpenStreetMap, la carte des arpenteurs" },
    // v0.2.42 : énigmes de collection, une par cartographe, posées si sa fiche est débloquée
    { palier: 3, question: "Bibliothécaire d'Alexandrie, je mesurai la Terre entière avec un puits, un bâton et des pas comptés par des professionnels. Qui suis-je ?", reponses: ["eratosthene"], indice: "Il inventa aussi le mot « géographie ».", fiche: "eratosthene" },
    { palier: 3, question: "Ma Géographie donna à chaque lieu une adresse de nombres, et Colomb navigua sur mes cartes aux longitudes trop courtes. Qui suis-je ?", reponses: ["ptolemee", "claude ptolemee"], indice: "Alexandrie encore, quatorze siècles d'autorité.", fiche: "ptolemee" },
    { palier: 3, question: "Pour le roi Roger de Sicile, je dessinai le monde connu le sud en haut : la Tabula Rogeriana. Qui suis-je ?", reponses: ["al idrisi", "idrisi"], indice: "Un géographe arabe de Palerme.", fiche: "idrisi" },
    { palier: 3, question: "Dans mon atelier des Vosges, je baptisai l'Amérique en 1507, puis regrettai le baptême sur mes cartes suivantes. Qui suis-je ?", reponses: ["waldseemuller", "martin waldseemuller"], indice: "Un nom d'imprimeur allemand, honorant Amerigo.", fiche: "waldseemuller" },
    { palier: 3, question: "Ma projection de 1569 mit les caps en lignes droites, et le Groenland enfle sur mes cartes pour toujours. Qui suis-je ?", reponses: ["mercator", "gerardus mercator", "gerard mercator"], indice: "Son nom reste sur toutes les cartes du monde.", fiche: "mercator" },
    { palier: 4, question: "En 1570, j'assemblai dans un même livre des cartes dues à d'autres mains : le premier atlas moderne. Qui suis-je ?", reponses: ["ortelius", "abraham ortelius"], indice: "Anvers, et le Theatrum Orbis Terrarum.", fiche: "ortelius" },
    { palier: 4, question: "Je triai les témoignages et rayai les îles de légende, et le royaume rapetissa sur mes cartes : Louis XIV m'en fit le reproche. Qui suis-je ?", reponses: ["delisle", "guillaume delisle"], indice: "Un Français qui rendit aux cartes leur honnêteté.", fiche: "delisle" },
    { palier: 4, question: "De clocher en clocher, mes triangles couvrirent le royaume entier : la première grande carte topographique d'un pays. Qui suis-je ?", reponses: ["cassini", "cesar francois cassini", "cassini de thury"], indice: "Une dynastie d'astronomes parisiens.", fiche: "cassini" },
    { palier: 4, question: "Marchand enrichi, je pris la mesure des choses à cinquante ans et arpentai mon archipel à pied dix-sept ans durant. Qui suis-je ?", reponses: ["ino tadataka", "inotadataka", "tadataka"], indice: "Il mesura le Japon, du Hokkaidō au Kyūshū.", fiche: "inotadataka" },
    { palier: 4, question: "Ligne à ligne, je traçai le plancher de l'Atlantique et y vis la vallée qui court au milieu des océans. Qui suis-je ?", reponses: ["marie tharp", "tharp"], indice: "Une cartographe de New York, océans et plaques.", fiche: "tharp" }
  ];

  // ---------- Catégories de repérage et d'Overpass ----------
  var CATEGORIES = {
    banc: { filtre: '["amenity"="bench"]', libelle: "banc" },
    fontaine: { filtre: '["amenity"="fountain"]', libelle: "fontaine" },
    arbre: { filtre: '["natural"="tree"]', libelle: "arbre" },
    pointDeVue: { filtre: '["tourism"="viewpoint"]', libelle: "point de vue" },
    oeuvre: { filtre: '["tourism"="artwork"]', libelle: "œuvre d'art" },
    mairie: { filtre: '["amenity"="townhall"]', libelle: "mairie" },
    // v0.2.35 : catégories élargies pour densifier les commissions proches
    panneau: { filtre: '["tourism"="information"]', libelle: "panneau d'information" },
    arret: { filtre: '["highway"="bus_stop"]', libelle: "arrêt de transport" },
    memorial: { filtre: '["historic"~"^(memorial|monument)$"]', libelle: "mémorial" }
  };

  // Catégorie de repérage par palier (1 à 4)
  var REPERAGES = [
    { palier: 1, cat: "banc" },
    { palier: 2, cat: "fontaine" },
    { palier: 3, cat: "arbre" },
    { palier: 4, cat: "pointDeVue" }
  ];

  return {
    PNJ: PNJ,
    TITRES_CHAPITRES: TITRES_CHAPITRES,
    CHAPITRES: CHAPITRES,
    ENIGMES: ENIGMES,
    AGALEON_FAITS: AGALEON_FAITS,
    CATEGORIES: CATEGORIES,
    REPERAGES: REPERAGES
  };
})();
