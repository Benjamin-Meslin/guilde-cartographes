/* La Guilde des Cartographes, v0.1 : contenu narratif.
 * PNJ caractérisés, chapitres de l'histoire principale (l'Atlas aux pages manquantes),
 * banque d'énigmes du Message chiffré, catégories de repérage.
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
    theodore: {
      nom: "Théodore Marcheval",
      emoji: "👻",
      role: "Grand Maître disparu",
      salutations: ["(Une main invisible retourne une page.)"],
      encouragement: "(Le silence d'une carte inachevée.)",
      felicitations: ["(Quelque part, de l'encre sèche sur le papier.)"]
    }
  };

  // ---------- Histoire principale : l'Atlas aux pages manquantes ----------
  // requisRang : index dans TITRES (0 Apprenti, 1 Compagnon, 2 Arpenteur, 3 Cartographe...)
  var CHAPITRES = [
    {
      id: 1,
      titre: "L'Apprentissage",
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
      titre: "La Page déchirée",
      pnj: "aurel",
      type: "carteDechiree",
      taille: 3,
      xp: 30,
      florins: 25,
      requisRang: 0,
      lettre: "Arpenteur,\n\nIl y a vingt ans, notre Grand Maître Théodore Marcheval partit cartographier les terres d'ici, et ne revint jamais. On vient de retrouver au fond des archives une page arrachée de son atlas, déchirée en neuf morceaux.\n\nNul ici n'a la patience de la reconstituer. Vous, si.\n\nM.A.V.",
      surPlace: "Voici les neuf fragments. La patience est une encre qui ne sèche jamais.",
      succes: "La page est entière. Regardez : une rivière y coule, une route s'y perd... et un mot griffonné en marge : « Le chiffre d'Anselme le lira. »",
      consigne: "Reconstitue la carte en échangeant les fragments : touche une pièce puis une autre pour les permuter. Utilise la vignette comme modèle."
    },
    {
      id: 3,
      titre: "Le Chiffre d'Anselme",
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
      id: 4,
      titre: "Le Point de vue",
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
      id: 5,
      titre: "Les Pas de Théodore",
      pnj: "aurel",
      type: "itineraire",
      etapes: 3,
      xp: 60,
      florins: 80,
      requisRang: 2,
      lettre: "Arpenteur,\n\nLe croquis confirme la route de Théodore : trois étapes, comme trois plis dans une lettre.\n\nReprenez ses pas. L'atlas se souviendra de vous comme on se souvient des bonnes jambes.\n\nM.A.V.",
      surPlace: "Ses pas sont les vôtres, désormais. Marchez.",
      succes: "Trois étapes, trois traits d'encre fraîche. Vous avez marché dans les pas d'un Grand Maître disparu. Le registre grince : son carnet attend, verrouillé par un grimoire.",
      consigne: "Suis l'itinéraire : trois étapes autour de toi, validées en arrivant sur place."
    },
    {
      id: 6,
      titre: "Le Grimoire de Théodore",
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
    {
      id: 7,
      titre: "L'Atlas réuni",
      pnj: "aurel",
      type: "epilogue",
      xp: 100,
      florins: 200,
      requisRang: 3,
      lettre: "Arpenteur,\n\nHier. Vingt ans de deuil, et le disparu écrit encore. Sa lettre dit ceci :\n\n« Je ne me suis pas perdu. Je marchais simplement devant mes cartes. La carte n'est jamais finie : c'est sa bénédiction. »\n\nL'atlas est réuni, arpenteur, et vous avec. La Guilde vous nomme Chevalier cartographe errant.\n\nAllez : il reste du monde vierge.\n\nM.A.V.",
      surPlace: "Le registre porte désormais votre nom, et à côté une devise que vous choisirez vous-même. Vous n'êtes plus apprenti : vous êtes arpenteur.",
      succes: "L'histoire est à vous. Le monde reste à faire.",
      consigne: "Rejoins le Grand Maître pour la cérémonie du registre."
    }
  ];

  // ---------- Énigmes du Message chiffré ----------
  var ENIGMES = [
    { palier: 1, question: "Dressée sur les places, je bois la pluie et donne à boire aux passants. Qui suis-je ?", reponses: ["une fontaine", "la fontaine", "fontaine"], indice: "Cherche l'eau qui jaillit." },
    { palier: 1, question: "On me suit en ville, je porte des noms de saints, d'artistes ou de fleurs. Qui suis-je ?", reponses: ["une rue", "la rue", "rue", "une avenue", "avenue"], indice: "Elle a un nom et des numéros." },
    { palier: 1, question: "Posé sur quatre pieds, je reçois les fatigués sans jamais me lasser. Qui suis-je ?", reponses: ["un banc", "le banc", "banc"], indice: "On s'y repose en public." },
    { palier: 1, question: "Je pars des montagnes et finis dans la mer, en serpentant. Qui suis-je ?", reponses: ["une riviere", "la riviere", "riviere", "un fleuve", "le fleuve", "fleuve"], indice: "Son lit n'a pas d'oreillers." },
    { palier: 2, question: "Je tourne sans me déplacer, et mon aiguille connaît toujours le nord. Qui suis-je ?", reponses: ["une boussole", "la boussole", "boussole"], indice: "Elle tient dans la main et indique le chemin." },
    { palier: 2, question: "Je me lève à l'est et me couche à l'ouest, j'éclaire la carte sans jamais y figurer. Qui suis-je ?", reponses: ["le soleil", "soleil"], indice: "Il signe les jours." },
    { palier: 2, question: "Petit point d'eau discret où l'on jette des pièces en fermant les yeux. Qui suis-je ?", reponses: ["un puits", "le puits", "puits", "une source", "la source", "source"], indice: "On y fait des vœux." },
    { palier: 3, question: "Je sépare deux mondes, on me franchit, mais je n'existe vraiment que sur le papier. Qui suis-je ?", reponses: ["une frontiere", "la frontiere", "frontiere"], indice: "Les cartes la tracent en pointillés." },
    { palier: 3, question: "Dans la nuit je ne bouge jamais, et pourtant tous les marins me suivent. Qui suis-je ?", reponses: ["l etoile polaire", "etoile polaire", "l etoile du nord", "l etoile polaire du nord"], indice: "Elle indique le nord, littéralement." },
    { palier: 3, question: "Là où le ciel touche la terre, le regard s'arrête. Comment appelle-t-on cette ligne ?", reponses: ["l horizon", "horizon"], indice: "On la voit au loin, jamais de près." },
    { palier: 4, question: "De pôle en pôle, je relie tous les lieux qui partagent la même heure. Qui suis-je ?", reponses: ["un meridien", "le meridien", "meridien"], indice: "Greenwich en abrite un célèbre." },
    { palier: 4, question: "Tous les méridiens se croisent en moi, et il y fait très froid. Qui suis-je ?", reponses: ["le pole", "un pole", "pole", "le pôle nord", "le pole sud", "pôle"], indice: "Il y en a deux, et les ours n'en fréquentent qu'un." }
  ];

  // ---------- Catégories de repérage et d'Overpass ----------
  var CATEGORIES = {
    banc: { filtre: '["amenity"="bench"]', libelle: "banc" },
    fontaine: { filtre: '["amenity"="fountain"]', libelle: "fontaine" },
    arbre: { filtre: '["natural"="tree"]', libelle: "arbre" },
    pointDeVue: { filtre: '["tourism"="viewpoint"]', libelle: "point de vue" },
    oeuvre: { filtre: '["tourism"="artwork"]', libelle: "œuvre d'art" },
    mairie: { filtre: '["amenity"="townhall"]', libelle: "mairie" }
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
    CHAPITRES: CHAPITRES,
    ENIGMES: ENIGMES,
    CATEGORIES: CATEGORIES,
    REPERAGES: REPERAGES
  };
})();
