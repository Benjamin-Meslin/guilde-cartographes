/* Service worker de La Guilde des Cartographes : coquille en cache, tuiles en direct. */
"use strict";

/* v0.2.92 : le nom change pour chasser un index ancien. Incident : le
   service worker v0-2-91, installé pendant la fenêtre de quatre minutes
   entre le déploiement du carnet (qui mettait ce sw en ligne avec
   l'index d'avant le bouton) et celui du bouton Rencontre, avait rempli
   son cache avec cet index d'avant, et cache-first le servait à vie,
   rechargements ou pas (le sw.js du commit du bouton était identique
   octet par octet : aucune mise à jour ne viendrait le corriger).
   Règle : toute livraison qui touche un fichier servi à l'arpenteur,
   index.html compris, changera le nom du cache ; l'installation
   recharge tout au réseau (cache: "reload") et la purge supprime le
   cache fautif.
   v0.2.94 : le nom change encore pour livrer le campement ⛺ des
   avants-postes et le Guide (ex-Almanach) : alliance.js, script.js,
   commissions.js, index.html et almanach.js sont servis à l'arpenteur,
   la règle s'applique.
   v0.2.97 : le nom change pour livrer le rayon Quêtes qui ouvre son
   Registre, le Marché qui frappe en temps réel et les invitations à
   l'alliance : alliance.js et voliere.js sont servis à l'arpenteur,
   la règle s'applique.
   v0.2.98 : le nom change pour livrer les campements ⛺ au
   démarrage, peints en tâche de fond sans ouvrir le volet :
   alliance.js est servi à l'arpenteur, la règle s'applique.
   v0.2.99 : le nom change pour livrer la tente dessinée (l'icône
   remplace l'emoji texte que la police des tuiles ignorait) et le
   canal du Marché qui parle : alliance.js, script.js et voliere.js
   sont servis à l'arpenteur, la règle s'applique.
   v0.2.100 : le nom change pour livrer le grand livre qui ouvre ses
   erreurs : la vraie raison remplace le « réseau ou clé » muet
   (alliance.js et voliere.js sont servis à l'arpenteur, la règle
   s'applique).
   v0.2.101 : le nom change pour livrer le Marché qui parle sur
   place : sa zone de message descend juste au-dessus du scellé
   (voliere.js est servi à l'arpenteur, la règle s'applique).
   v0.2.103 : le nom change pour livrer le Cabinet qui nomme son
   verdict : l'échec Pl@ntNet dit sa vraie cause et l'aperçu photo
   suit la densité de l'écran (naturaliste.js est servi à
   l'arpenteur, la règle s'applique).
   v0.2.104 : le nom change pour livrer le Marché qui feuillette les
   sacs : le déroulant « Je demande » se nourrit du sac de l'ami,
   reçu par le temps réel (voliere.js est servi à l'arpenteur,
   la règle s'applique).
   v0.2.105 : le nom change pour livrer l'avant-poste qui t'accoste :
   le panneau de l'alliance s'ouvre déplié sur le tableau à l'approche
   d'un campement ⛺ et au clic sur sa tente, et le volet suit la
   session scellée au grand livre (alliance.js et script.js sont
   servis à l'arpenteur, la règle s'applique).
   v0.2.106 : le nom change pour livrer le relais Pl@ntNet : le
   Cabinet appelle l'Edge Function Supabase de serveur à serveur
   (naturaliste.js est servi à l'arpenteur, la règle s'applique).
   v0.2.107 : le nom change pour livrer la lettre de créance à
   portée de main : le 401 du Cabinet nomme son vrai coupable
   (relais Supabase ou Pl@ntNet) et le volet 🌿 permet de changer
   une clé déjà enregistrée (naturaliste.js est servi à
   l'arpenteur, la règle s'applique).
   v0.2.108 : le nom change pour livrer le but collectif des
   expéditions : l'objectif « Feuilles trouvées » se compte au
   total de l'alliance, plus par membre (alliance.js est servi à
   l'arpenteur, la règle s'applique) ; le saut rattrape au passage
   les livraisons 105 à 107, qui avaient changé le commentaire
   mais laissé le nom figé à v0-2-104 (le service worker changé
   octet par octet forçait déjà le remplissage cache: "reload",
   aucun arpenteur n'a été servi figé).
   v0.2.109 : le nom change pour livrer le rythme par membre des
   expéditions (10 feuilles par membre, récompense 200 florins par
   membre) et le barème des Charges décalé d'un cran vers la
   Caisse, Grand Maître compris (alliance.js est servi à
   l'arpenteur, la règle s'applique).
   v0.2.110 : le nom change pour livrer le brouillard qui tient le
   dézoom : le voile de papier vierge se redessine à chaque image
   de carte, plus seulement à la fin du geste (script.js est
   servi à l'arpenteur, la règle s'applique).
   v0.2.111 : le nom change pour livrer la Cartothèque : le bouton
   🖼 de la colonne Guilde grave le cadre actuel de la carte en
   feuille PNG, avec son papier d'inexploré chez Capucine
   (script.js, commissions.js et index.html sont servis à
   l'arpenteur, la règle s'applique).
   v0.2.112 : le nom change pour livrer la carte qui rejoint
   l'arpenteur à l'ouverture : le premier fix GPS recentre la vue
   d'elle-même, le bouton Localiser garde son métier (script.js
   est servi à l'arpenteur, la règle s'applique).
   v0.2.113 : le nom change pour livrer l'expédition complète :
   5 feuilles, 1 quête de cartographe et 1 quête de naturaliste
   par membre, les trois cibles ensemble (alliance.js est servi à
   l'arpenteur, la règle s'applique).
   v0.2.114 : le nom change pour livrer la Cartothèque de
   l'alliance : chaque membre propose sa feuille gravée,
   l'Archiviste et le Cartothécaire l'exposent, le Négociateur
   fixe le prix, le Diplomate vend et achète au Marché des cartes
   (alliance.js et script.js sont servis à l'arpenteur, la règle
   s'applique).
   v0.2.115 : le nom change pour livrer la Prime de la semaine :
   l'étage paie (Compagnon 200 florins, Grand Maître 40), le serveur
   marque la prise, la bourse suit au verdict (alliance.js est
   servi à l'arpenteur, la règle s'applique).
   v0.2.116 : le nom change pour livrer la Triangulation d'équipe,
   les FAISCEAUX qui remplacent les lignes (alliance.js et
   script.js sont servis à l'arpenteur, la règle s'applique).
   v0.2.117 : le nom change pour livrer le Cabinet qui garde un
   double de ses planches : l'import et la reprise du Nuage
   fusionnent l'herbier au lieu de l'écraser, et un tiroir local
   rend planches et stations si la sauvegarde revient vide
   (naturaliste.js et script.js sont servis à l'arpenteur,
   la règle s'applique).
   v0.2.118 : le nom change pour livrer la photo qui ne couvre plus
   l'écran du Cabinet : l'aperçu revient dans le flux du volet et
   la croix ✕ redevient atteignable (naturaliste.js est servi à l'arpenteur,
   la règle s'applique).
   v0.2.119 : le nom change pour livrer le faisceau qui vise juste :
   l'axe du secteur suit enfin l'azimut de la boussole (script.js et
   alliance.js sont servis à l'arpenteur, la règle s'applique).
   v0.2.120 : le nom change pour livrer la photo qui ne couvre plus
   le bouton Reconnaître : la barre d'actions se dresse au-dessus de
   la toile bornée à 40vh (naturaliste.js est servi à l'arpenteur,
   la règle s'applique).
   v0.2.121 : le nom change pour livrer les Signatures de Capucine :
   les quatre atlas signés (Radar, Pixellia, Mécanicien, Graveur),
   les six payants refondus et le moteur de motifs de la carte
   (script.js et commissions.js sont servis à l'arpenteur, la règle
   s'applique).
   v0.2.122 : le nom change pour livrer la vague 2 des styles :
   l'Aquarelle de l'Écolier et l'Atlas du Conteur, leurs quatre
   peintres (grain, taches, ondes, plateau) et les retours propres
   des flous (script.js et commissions.js sont servis à
   l'arpenteur, la règle s'applique).
   v0.2.123 : le nom change pour livrer le fond noir de l'Atlas
   sidéral (le rendu de l'atlas règle le calque fond, la palette
   repose la couleur à chaque habillage ; script.js et
   commissions.js sont servis à l'arpenteur, la règle s'applique).
   v0.2.124 : le nom change pour livrer le ciel étoilé de l'Atlas
   sidéral (la signature sf gagne sa fente fond, le peintre etoiles
   vit dans le moteur de script.js ; script.js et commissions.js
   sont servis à l'arpenteur, la règle s'applique).
   v0.2.125 : le nom change pour livrer la nuit sans couture (le
   peintre etoiles sème 350 étoiles sur un grand carreau 512x512,
   le schéma du carreau 24x24 ne se lit plus ; script.js est
   servi à l'arpenteur, la règle s'applique).
   v0.2.126 : le nom change pour livrer le Marché qui vend des
   cartes (la vente individuelle entre amis liés, la Cartothèque
   des trophées au bouton 🖼 ; script.js et voliere.js sont
   servis à l'arpenteur, la règle s'applique).
   v0.2.127 : le nom change pour livrer l'atelier de la Cartothèque :
   la page de composition pose l'emprise d'un lieu choisi par son
   nom, la détourre (île, tampon de chasse, règle de l'arpenteur)
   et la feuille revient proposer à l'alliance puis au Marché
   (cartotheque.html, cartotheque.js, script.js, commissions.js et
   index.html sont servis à l'arpenteur, la règle s'applique).
   v0.2.128 : le nom change pour livrer le Tutoriel de la Guilde :
   l'accueil du premier voyage explique le concept, la visite
   guidée met chaque élément en surbrillance un par un et l'onglet
   qui remplace le Guide la rejoue quand on veut (tutoriel.js,
   script.js, style.css et index.html sont servis à l'arpenteur,
   la règle s'applique). */
var CACHE = "guilde-cartographes-v0-2-128";
var ASSETS = [
  "./",
  "./index.html",
  "./style.css",
  "./script.js",
  "./histoire.js",
  "./mini-jeux.js",
  "./registre.js",
  "./tutoriel.js",
  "./naturaliste.js",
  "./carnet.js",
  "./alliance.js",
  "./comptes.js",
  "./nuage.js",
  "./amis.js",
  "./voliere.js",
  "./rencontre.js",
  "./roue.js",
  "./commissions.js",
  "./cartotheque.html",
  "./cartotheque.js",
  "./manifest.webmanifest",
  "./icon.svg",
  "./icon-192.png",
  "./icon-512.png",
  "./icon-maskable-512.png"
];

self.addEventListener("install", function (e) {
  e.waitUntil(
    caches.open(CACHE)
      /* v0.2.71 : le remplissage contourne le cache HTTP du navigateur, sinon un
         asset perimé servi depuis ce cache peut se figer dans le cache neuf
         (incident v0.2.70 : index neuf rendu avec le style ancien, la colonne
         Guilde restait sans styles). */
      .then(function (c) {
        return c.addAll(ASSETS.map(function (u) { return new Request(u, { cache: "reload" }); }));
      })
      .then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener("activate", function (e) {
  e.waitUntil(
    caches.keys()
      .then(function (cles) {
        return Promise.all(
          cles.filter(function (k) { return k !== CACHE; })
              .map(function (k) { return caches.delete(k); })
        );
      })
      .then(function () { return self.clients.claim(); })
  );
});

self.addEventListener("fetch", function (e) {
  var url = new URL(e.request.url);
  if (url.origin !== self.location.origin) return; // CDN, tuiles, polices : réseau direct
  e.respondWith(
    caches.match(e.request, { ignoreSearch: true }).then(function (enCache) {
      if (enCache) return enCache;
      /* v0.2.71 : idem au repli réseau, jamais le cache HTTP du navigateur. */
      return fetch(e.request, { cache: "reload" }).then(function (reponse) {
        if (reponse.ok) {
          var copie = reponse.clone();
          caches.open(CACHE).then(function (c) { c.put(e.request, copie); });
        }
        return reponse;
      }).catch(function () {
        return caches.match("./index.html");
      });
    })
  );
});
