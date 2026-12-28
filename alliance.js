/* Alliance de la Guilde : la page de hiérarchie de l'alliance.
   v0.2.63 : première brique du mode en ligne (v1). Benjamin a demandé
   (2026-12-25) « une page qui montre la hiérarchie de l'alliance et
   qui affiche le nom, le rôle et le niveau de chaque joueur. Il
   s'agira d'un arbre hiérarchique un peu à la Total War » ; arbitré
   le 2026-12-26 : backend Supabase pour la v1, l'arbre livré
   standalone avec une alliance d'exemple, et la position d'un
   arpenteur ne se partagera jamais en continu : seul le mode
   Rencontre, activé volontairement, la montrera à tous ses amis
   (pas seulement à l'alliance) le temps de l'activation.
   Le volet « 🛡 Alliance » dessine l'arbre des étages : Grand Maître,
   Chancelier, conseillers, officiers, puis les Compagnons en rangées.
   Chaque nœud porte le nom, le rôle, le rang et l'XP, un sceau gravé
   et le statut (en ligne / dernier passage) ; un clic ouvre le profil
   (feuilles découvertes, florins cotisés, ancienneté, rôles exercés) ;
   les branches se replient. Module autonome comme l'Almanach : aucune
   dépendance aux autres scripts, la palette se lit dans Core si le
   jeu est là (teinte du style en usage).
   v0.2.72 : la fondation devient RÉELLE (design « Alliances vivantes »
   arbitré le 2026-12-26). Authentifié sans alliance, le volet propose
   de FONDER : nom unique au monde (3 à 24 caractères, premier arrivé,
   arbitré par le serveur), citation de 80 caractères au plus gravée
   sur la banderole, 200 florins pris sur la bourse LOCALE (la Guilde
   ne tient pas les comptes des bourses), le fondateur devient Grand
   Maître. Membre d'une alliance, l'arbre affiche la vraie hiérarchie
   et le statut de passage (« en ligne / vu il y a... », jamais où).
   Sans compte, l'alliance d'exemple reste en scène.
   v0.2.74 : le Comptoir de la Caisse commune (design « Alliances
   vivantes », point (b) arbitré le 2026-12-26). Membre d'une alliance,
   le volet ouvre sous l'arbre le Comptoir : la Caisse (florins réels
   de l'alliance) se remplit par les DONS VOLONTAIRES de la bourse
   locale (pas de cotisation obligatoire, don de 1 à 10 000 florins),
   chaque écriture rejoint le journal (tenu pour l'Archiviste), et
   JAMAIS de retrait personnel : l'alliance n'est pas une banque, un
   membre qui part ne récupère rien.
   v0.2.77 : le REGISTRE DES CHARGES (design « Alliances vivantes »,
   point (c) arbitré le 2026-12-26, arbitrages de Benjamin du
   2026-12-27 : les 12 rôles d'un coup ; la récompense se partage,
   et PLUS LE SIÈGE EST HAUT, PLUS LARGE VA LA CAISSE — Compagnon
   80/20, étage 3 70/30, conseillers 60/40, Chancelier 50/50,
   Grand Maître 40/60 ; la jauge de renommée attend les achats
   collectifs). Membre d'une alliance, le volet ouvre sous le
   Comptoir le Registre : deux Charges actives au plus, prises à
   l'état local (mêmes moteurs que les commissions : commissions
   faites, feuilles dévoilées, repères posés, trouvailles, sac,
   ajustements, fiches, pigeons, herbier, dons, membres), réclamées
   quand le compte est bon : la part joueur va à la bourse locale,
   la part Caisse au RPC verser_prime_charge (sens 'prime' au
   journal), et l'XP suit. Les 12 sièges se lisent tous, chacun ne
   prend que les siennes. Le don volontaire du Comptoir passe de
   10 000 à 1 000 florins (arbitré).
   v0.2.79 : les NOMINATIONS (design « Alliances vivantes », point
   (h) arbitré le 2026-12-26). Le Grand Maître nomme qui il veut et
   peut TRANSMETTRE son titre (l'ancien rejoint le corps des
   Compagnons) ; le Chancelier nomme et rétrograde SOUS le rang de
   conseiller, sans jamais toucher au Grand Maître ; les autres
   sièges ne nomment pas. Quotas au serveur : un seul Grand Maître,
   deux Chanceliers au plus, un seul titulaire par siège de
   conseiller (Trésorier, Diplomate, Cartographe en chef,
   Archiviste, Naturaliste, Ornithologue), officiers illimités.
   Membre d'une alliance, le volet ouvre sous le Registre le grand
   livre des nominations : qui peut nommer voit chaque collègue avec
   son siège à choisir, et le journal de la Cour (les dix dernières
   nominations, l'Archiviste l'hérite) se lit par tous. TOUT est
   tranché côté serveur par le RPC nommer_membre (security
   definer) : le client ne fait que proposer.
   v0.2.81 : LA MAIN DES CONSEILLERS ET LES DEMANDES DE SIÈGE
   (demande de Benjamin du 2026-12-27 : « les conseillers nomment
   leurs assistants. Les compagnons peuvent faire des demandes de
   poste qui peuvent être acceptées ou refusées »). Chaque
   conseiller nomme et rétrograde ses assistants, les sièges dont le
   sien est le parent dans l'arbre (Cartographe en chef → Maréchal
   et Éclaireur, Trésorier → Intendant, Naturaliste → Herboriste et
   Phytogéographe, Ornithologue → Guetteur et Compteur d'oiseaux,
   et depuis la v0.2.114 Diplomate → Négociateur de cartes et
   Archiviste → Cartothécaire). Un Compagnon demande un siège (jamais celui du Grand
   Maître : le titre se transmet, il ne se demande pas) ; la main
   qui peut nommer à ce siège l'accepte ou la refuse (Grand Maître
   partout, Chancelier sous le rang de conseiller, conseiller sur
   ses assistants) ; une seule demande en attente par arpenteur, le
   retrait se peut, et l'acceptation repasse par la Cour (mêmes
   droits, mêmes quotas, journal gravé). CORRECTIF v0.2.79 : le
   client appelait nommer_membre avec un paramètre role alors que le
   serveur l'appelle nouveau : la nomination échouait en ligne, le
   volet parle désormais la langue du serveur.
   v0.2.82 : la volière de l'alliance NICHE dans ce volet, entre
   l'arbre et le Comptoir (bloc replié de window.VOLIERE.blocAlliance,
   garde défensive si la volière manque) ; le rayon 🕊 de la roue reste
   un raccourci : VOLIERE.ouvrirAlliance ouvre ce volet et le bloc
   volière y arrive déplié, une fois.
   v0.2.83 : LA RENOMMÉE ET LA BOUTIQUE (design « Alliances vivantes »,
   point (d) arbitré par Benjamin le 2026-12-27). Chaque Charge
   finie verse 10 POINTS DE RENOMMÉE à l'alliance (le RPC
   verser_prime_charge recalcule le niveau au serveur) ; les
   paliers 100/300/700/1500 montent l'alliance de niveau, chaque
   palier ouvre UNE PLACE DE CHARGE en plus et, selon le palier,
   apporte un ORNEMENT DE BANDEROLE (niveaux 2 et 4) ou un SCEAU
   AMÉLIORÉ (niveaux 3 et 5), déduits du niveau côté client (rien à
   graver). La JAUGE sous l'entête montre le chemin vers le prochain
   palier. La Boutique, entre le Comptoir et le Registre, achète des
   ornements de banderole À LA CAISSE (catalogue gravé côté serveur :
   lauriers 250, étoile 500, rose des vents 1000, couronne 2500 ;
   achat au sceau du Grand Maître ou du Chancelier, le Trésorier
   reçoit accord_requis) et verse des PRIMES aux membres (Grand
   Maître/Chancelier jusqu'à 1000 florins, Trésorier jusqu'à 100,
   jamais à soi-même) : la prime se RÉCLAME et crédite la bourse
   LOCALE au verdict « prise », même patron que le colis du pigeon.
   v0.2.84 : LA PART CARTOGRAPHIÉE (demande de Benjamin du 2026-12-27 :
   « la cartographie faite par un membre de l'alliance cartographie
   également pour les autres membres de cette alliance (+0,5 florin
   par feuille cartographiée pour l'alliance) »). Chaque feuille
   NOUVELLE MARCHÉE posée par un membre, même hors expédition, verse
   un DEMI-FLORIN à la Caisse commune : le Core annonce les CLÉS de
   ses feuilles à ALLIANCE.partagerFeuilles (silencieux, coalescé :
   un seul vol RPC à la fois, les clés posées pendant un vol
   repartent après, réseau mort : la file revient au prochain pas),
   le serveur dédoublonne par alliance et bank les demi-florins dans
   alliances.feuilles_partagees pour verser à la Caisse par florins
   ENTIERS (1 toutes les 2 feuilles, jamais arrondi). Sans alliance
   ou session morte : silence jusqu'au rafraîchissement du volet.
   Le client ne crédite RIEN, le serveur tient la Caisse.
   v0.2.85 : LES EXPÉDITIONS ET L'ATLAS PARTAGÉ (arbitrage de
   Benjamin, quatre retouches le 2026-12-27) : la Caisse finance
   des EXPÉDITIONS, 200 florins = un jour ; le lanceur, Grand
   Maître ou Chancelier, CHOISIT l'objectif : feuilles trouvées,
   quêtes de cartographe ou quêtes de naturaliste (les commissions
   de botanique comptent naturaliste, les autres cartographe) ;
   l'objectif et la récompense (50 feuilles ou 3 quêtes et 25
   florins PAR MEMBRE) suivent la TAILLE de l'alliance pour ne pas
   défavoriser les petites, et « tout le monde peut participer » :
   les pas de TOUS les membres comptent. Pendant l'expédition,
   l'ATLAS PARTAGÉ s'ouvre : les feuilles NOUVELLES marchées
   rejoignent la carte des autres membres (tirage en pages de 5000,
   cadence d'une minute, absorbées par Core.absorberAtlas : le
   brouillard se lève comme le papier de la Guilde, sans payer la
   prime ni la part, et les feuilles reçues ne repartent JAMAIS au
   RPC). Hors expédition, la feuille paie pour la Caisse mais ne
   rejoint PAS l'atlas : rien ne se simplifie au seul pas GPS.
   v0.2.86 : LES AVANTS-POSTES ET LE TABLEAU (demande de Benjamin du
   2026-12-27) : « les avants-postes, des vrais lieux sur le
   terrain, permettent d'envoyer et recevoir des messages groupés
   sur le tableau de l'alliance. Un message y est automatiquement
   envoyé quand une expédition/quête collective est lancée. Des
   quêtes individuelles peuvent toujours être envoyées par pigeon
   voyageur aux membres de l'alliance. C'est aussi le lieu où
   peuvent être acceptés les nouveaux rôles et où ils sont
   officialisés : ces décisions sont publiques pour tous. »
   Arbitré : les avants-postes sont AUTOMATIQUES et GRATUITS, ancrés
   sur le POI réel le plus proche (à 1 km au plus, repli sur les
   voies piétonnes, sinon la position brute), et chaque membre en a
   TOUJOURS un à proximité (le volet en plante un à 1 km s'il n'y en
   a pas). Le TABLEAU est UN par alliance : les avants-postes en
   sont les points d'accès, la proximité de 250 m se vérifie CÔTÉ
   CLIENT (la position ne quitte jamais l'appareil). Les
   nominations deviennent PENDANTES : le nommé prend son siège SUR
   PLACE et l'officialisation rejoint le tableau (les
   rétrogradations, elles, s'appliquent directement mais
   l'annonce est publique : pas de véto possible).
   v0.2.93 : LE CAMPEMENT ⛺ (demande de Benjamin du 2026-12-27 :
   « il faut un symbole pour l'avant-poste », arbitré le même jour :
   tente visible PARTOUT, papier vierge compris, pour MON alliance
   seulement, jamais l'exemple). majAvantPostesCarte() pose la
   source dédiée et son calque paresseusement au premier chargement
   réel (patron majMarqueurs de la Rencontre) ; script.js ajoute le
   calque aux infobulles et le repeint dans majPalette ;
   commissions.js décrit le campement (nom, distance calculée au
   clic, le rappel des 250 m) et la légende ne le liste qu'à la
   condition d'une vraie alliance.
   v0.2.95 : LE RAYON QUÊTES OUVERT SON REGISTRE (rapport de Benjamin
   du 2026-12-27, PWA déjà rechargée deux fois : « les trois boutons
   du menu alliance, dans la roue circulaire, renvoient au même
   menu »). Diagnostic : le volet se rend ASYNCHRONEMENT (charger()
   attend le RPC mon_alliance avant de peindre), et ouvrirRegistre()
   cherchait le bloc registre-charges AVANT sa peinture, le re-rendu
   écrasant le dépliage : le rayon posait le volet « pareil » que le
   rayon Alliance. Remède (patron du drapeau de la volière, v0.2.82) :
   ouvrirRegistre() pose deplierRegistre, et blocRegistre() consomme
   le drapeau À SA PEINTURE (bloc déplié, parchemin amené au regard).
   v0.2.97 : LES INVITATIONS (demande de Benjamin du 2026-12-27 :
   « je ne peux inviter personne dans l'alliance pour l'instant »).
   Jusqu'ici seule la fondation existait, aucune porte d'entrée :
   désormais TOUT membre invite, mais uniquement un AMI LIÉ, par
   PIGEON VOYAGEUR (vol 1 à 5 jours, patrons de la volière) ou DE LA
   MAIN À LA MAIN (250 m, la main tendue dure 15 minutes). La recrue
   accepte ou refuse dans le volet sans alliance (blocInvitationsRecues
   au-dessus de la fondation), elle entre Compagnon, sans cotisation.
   Le tout passe par trois RPC security definer (inviter_dans_alliance,
   mes_invitations_alliance, repondre_invitation_alliance) : le
   navigateur ne touche jamais la table. SANS le recollage du schéma,
   le front vit sans invitations (message affiché dans le bloc).
   v0.2.98 : LES CAMPEMENTS AU DÉMARRAGE (rapport de Benjamin du
   2026-12-27 : « je ne vois toujours pas l'avant poste sur la carte
   (alors que l'almanach est bien devenu guide) »). Diagnostic : le
   peintre majAvantPostesCarte() ne vivait que dans charger(), appelé
   par le volet Alliance ou ses gestes — après un rechargement, la
   carte oubliait les ⛺ tant que le volet n'avait pas été ouvert ; et
   la session ne se restaurait qu'aux Comptes, jamais au démarrage.
   Remède en deux gestes : chargerAuDemarrage() demande la session au
   grand livre (patron des perchoirs de la Volière) puis charge
   l'Alliance en tâche de fond — les ⛺ se peignent sans jamais ouvrir
   le volet, la couverture veille toujours ; et le peintre attend la
   feuille posée (MapLibre refuse addSource avant « Style is not done
   loading », l'exception tuerait le rendu en silence) :
   peindreQuandLaFeuilleEstPosee(), essais bornés, chaque chargement
   repeint.
   v0.2.99 : LA TENTE SE DESSINE, LE MARCHÉ PARLE (rapport de Benjamin
   du 2026-12-27 : « je vois bien inviter un arpenteur même sur
   téléphone mais je ne vois toujours pas l'avant poste et le commerce
   en direct ne fonctionne pas bien » — le bloc Inviter visible prouve
   le code frais, le panneau « L'avant-poste le plus proche est à
   X m » prouve la donnée). Diagnostic du ⛺ : il était le SEUL
   marqueur du jeu tracé en emoji TEXTE (text-field « ⛺ », police de
   glyphes des tuiles Noto Sans Regular) : le codepoint de la tente
   manque à cette police et MapLibre le rend EN SILENCE, la couche se
   posait mais rien ne paraissait. Remède : la tente devient une VRAIE
   ICÔNE DESSINÉE (patron des marqueurs de la Guilde : canvas 48 px,
   assiette papier cerclée d'encre, tente à sa porte), posée par
   addImage avant le calque, jamais plus dépendante des glyphes.
   v0.2.100 : LE GRAND LIVRE OUVRE SES ERREURS (rapport de Benjamin
   du 2026-12-27 : « quand j'invite quelqu'un dans l'alliance cela
   me dit le grand livre reste fermé (réseau ou clé) alors que je
   vois mon ami en direct sur la carte »). Diagnostic : le message
   MENTAIT — l'ami visible en direct, le volet rempli et la liste
   des invitations lue prouvent que la clé, le réseau et la session
   respirent ; l'appel qui échoue avalait sa raison : le catch
   fourre-tout « réseau ou clé » masquait l'erreur réelle du grand
   livre (fonction absente côté serveur, permissions, verdict
   inattendu). Remède : le patron de la volière (erreurTexte)
   arrive à l'Alliance — expliquerGrandLivre fait lire la vraie
   erreur, PGRST202/204 (fonction absente) et 42501 (permissions)
   nomment leur remède : recolle le schéma Supabase ; la fondation,
   l'invitation, la réponse et la nomination parlent toutes les
   quatre.
   v0.2.105 : L'AVANT-POSTE T'ACCOSTE (demande de Benjamin du
   2026-12-27 : « actuellement, il faut d'abord cliquer sur l'onglet
   compte puis sur le bouton alliance pour voir le panneau de
   l'avant poste. Il faudrait que cela marche toujours à proximité
   de l'avant poste et qu'il y ait un pop up à son approche
   (reclicable au clic sur l'icône d'avant-poste) qui affiche le
   panneau de l'alliance », arbitrée le même jour : le pop-up EST
   le volet Alliance, ouvert et déplié sur le bloc « L'Avant-poste
   et le tableau » ; il s'ouvre UNE FOIS par avant-poste à
   l'approche du rayon de 250 m, réarmé dès que l'arpenteur repasse
   au-delà ; le clic sur la tente ⛺ le rouvre à volonté). Deux
   maux : le volet n'ouvrait la vraie alliance qu'avec une session
   EN MÉMOIRE, restaurée aux Comptes — d'où le détour par l'onglet
   Comptes avant le bouton Alliance ; ouvrir() confie maintenant la
   session au grand livre (chargerAuDemarrage, patron des
   perchoirs) et le volet se repeint dès qu'elle respire. Et le
   panneau de l'avant-poste ne vivait qu'au fond du volet : le
   drapeau deplierAvantPoste (patron deplierRegistre v0.2.95,
   consommé à la peinture du bloc) porte l'approche
   (regarderApproche, appelée par chaque fix GPS de script.js) et
   le clic ⛺ (ouvrirAvantPoste) : le panneau s'ouvre LUI-MÊME à
   250 m du poste le plus proche. AUCUN SQL.
   v0.2.108 : LE BUT COLLECTIF DES EXPÉDITIONS (demande de
   Benjamin du 2026-12-27 : « pour les expéditions cartographiques,
   50 nouvelles feuilles par membre c'est trop, il faut 50
   nouvelles feuilles au total à 3 membres »). L'objectif
   « Feuilles trouvées » se grave à 50 AU TOTAL de l'alliance,
   quel que soit son nombre de membres : le multiplicateur par
   membre quitte les feuilles (il reste aux quêtes, 3 par membre,
   et à la récompense, 25 florins par membre). Le verdict vit au
   serveur dans lancer_expedition (schéma à recoller), le volet
   n'affiche que l'objectif gravé, son détail dit « au total ».
   v0.2.109 : LE RYTHME PAR MEMBRE ET LE BARÈME DÉCALÉ (demande de
   Benjamin du 2026-12-27 : « il faut que cela augmente de manière
   logique en fonction des membres, on va plutôt dire 10 feuilles
   par membre pour les expéditions carto. Il faut également que
   les récompenses soient plus importantes [...] je suis grand
   maître et je touche 40 % des charges alors que je devrais
   toucher 20 % et le reste aller à la guilde, pourquoi ? »).
   Expéditions : l'objectif FEUILLES passe à 10 PAR MEMBRE (le
   total fixe de la v0.2.108 ne grandissait pas avec l'alliance) et
   la récompense triple à 200 florins PAR MEMBRE (elle va entière
   à la Caisse, qui paie 200 pour lancer ; arbitré : 200 fl par
   membre), le verdict vit au serveur dans lancer_expedition
   (schéma à recoller). Charges : NON, le 40/60 du Grand Maître
   n'était pas un bug mais l'arbitrage v0.2.77 (plus le siège est
   haut, plus large va la Caisse ; le serveur ne revalide pas la
   part, il crédite le montant versé) ; arbitré à présent :
   l'échelle ENTIÈRE se décale d'un cran vers la Caisse (Compagnon
   60/40, officiers 50/50, conseillers 40/60, Chancelier 30/70,
   Grand Maître 20/80), le barème vit dans PARTS_CAISSE.
   v0.2.113 : L'EXPÉDITION COMPLÈTE (demande de Benjamin du
   2026-12-27 : « il faut également ajouter un nouveau type
   d'expédition : l'expédition complète qui comprend 5 feuille
   par membre, 1 quête de cartographie par membre et 1 quête de
   naturaliste par membre », arbitrée le même jour : récompense
   et coût identiques aux autres, 200 florins par membre). Le
   quatrième type mêle les trois métiers : les feuilles marchent
   dans le compteur marche, les quêtes de cartographe et de
   naturaliste dans les leurs (pas_carto, pas_nat), et l'objectif
   ne tombe que lorsque les TROIS cibles sont atteintes. Le
   verdict vit au serveur dans lancer_expedition, rendre_quete
   et cartographier_feuilles (schéma à recoller).
   v0.2.114 : LA CARTOTHÈQUE DE L'ALLIANCE (redressement de Benjamin
   du 2026-12-27 : « je ne sais pas si tu as bien compris, il faut
   que la cartothèque soit une fonction de l'alliance, pas
   individuelle, on vent des cartes à d'autres alliances qui
   peuvent les exposer comme des trophées, on peut également
   exposer des cartes dans la cartothèque de l'alliance créées par
   des membres de l'alliance », arbitrée le même jour). TOUT MEMBRE
   grave sa feuille (le bouton 🖼 Cartothèque de script.js) et la
   PROPOSE : l'Archiviste et son nouvel assistant le CARTOTHÉCAIRE
   exposent la proposition dans la galerie (ou l'écartent) ; le
   NÉGOCIATEUR DE CARTES, nouvel assistant du Diplomate, FIXE le
   prix de vente (1 à 10 000 florins : il ne négocie pas, il fixe) ;
   le DIPLOMATE met en vente et vend les cartes de Caisse à Caisse,
   et achète symétriquement au Marché des cartes : la carte vendue
   devient un TROPHÉE chez l'alliance acheteuse. Le PNG vit dans un
   bucket Supabase Storage PUBLIC « cartes » (2 Mo par feuille, cap
   de 20 cartes vivantes), la table cartes_alliances et les RPC
   proposer_carte, exposer_carte, retirer_carte, fixer_prix_carte,
   mettre_en_vente et acheter_carte tranchent au serveur (schéma à
   recoller). L'arbre et les nominations suivent : le Cartothécaire
   pend de l'Archiviste, le Négociateur du Diplomate.
   v0.2.115 : LA PRIME HEBDOMADAIRE (arbitrage de Benjamin du
   2026-12-27, brique choisie parmi le tracé au doigt, la prime
   hebdomadaire et la triangulation d'équipe : « plus on est bas
   dans la hiérarchie, plus on remporte de florins (montant
   fixe) », versée sur la bourse PERSONNELLE, authentifiée au
   serveur). Chaque semaine ISO (lundi à lundi), tout membre
   d'alliance touche une prime FIXE selon son étage, RELEVÉE sur
   demande de Benjamin (« il faut que la prime soit plus élevée
   puisqu'elle hebdomadaire (elle doit partir de 200 florins puis
   regresser) », pas régulier retenu) : Compagnon 200 florins,
   officiers 160, conseillers 120, Chancelier 80, Grand Maître 40.
   Le barème vit au serveur (montant_prime_hebdo), la
   prise se marque une fois par semaine (toucher_prime_hebdo,
   table primes_hebdo : la bourse LOCALE ne se crédite qu'au
   verdict « touchee », même patron que prendre_prime), et le
   grand livre embarque prime_hebdo : montant selon MON rôle,
   déjà touchée ou non (schéma à recoller). Sans alliance, pas
   de prime : elle paie la hiérarchie.
   v0.2.116 : LA TRIANGULATION D'ÉQUIPE (LES FAISCEAUX) (redressement
   de Benjamin du 2026-12-27 : « concernant la triangulation, il faut
   que ce soit un faisceau et non plus une ligne que crée la prise
   d'une photo. Comme cela cela permet d'être dans le faisceau et de
   ne pas devoir se situer sur une ligne » ; arbitrages : cible
   LIBRE, validation à 2 faisceaux d'arpenteurs DIFFÉRENTS, territoire
   révélé + XP à chaque viseur + florins à la Caisse). Chaque membre
   pose un FAISCEAU (photo au cap, secteur de 60 degrés, portée de
   l'optique) : il vit 24 heures au grand livre ; quand les faisceaux
   de deux arpenteurs différents se recoupent en une vraie zone (15000
   m2 au moins), le cœur rejoint la carte de TOUS (poser_visee_equipe,
   tables visees_equipe et triangulations_equipe), chaque viseur
   touche l'XP et la Caisse les florins, l'annonce descend au
   tableau et l'écriture passe sens « triangulation » (schéma à
   recoller).
   v0.2.119 : LE PEINTRE DE L'ÉQUIPE VISE JUSTE. Incident du
   2026-12-28 (rapport MOBILE de Benjamin : le faisceau se tracait
   dans le sens inverse de la photo). Le secteur vivant vivait le
   même miroir que le solo : axe mathématique (cos, sin) au lieu de
   l'azimut de la boussole (sin, cos), le faisceau se peignait au
   cap miroir (90 - cap). L'axe prend (sin, cos) et le parcours de
   l'arc repart du bord droit (i de 6 à -6), la peintre suit le
   correctif du solo, et le RPC poser_visee_equipe suit aussi (Leçon
   gravée dans le schéma : l'échantillon et le test du point
   vivaient le même miroir cohérent, le cœur validé atterrissait à
   l'endroit réfléchi). */
(function () {
  "use strict";

  function $(id) { return document.getElementById(id); }

  // ---------- Palette du style en usage (repli : parchemin de base) ----------

  function palette() {
    try {
      if (window.Core && typeof window.Core.couleurs === "function") {
        var c = window.Core.couleurs();
        if (c && c.papier && c.encre && c.accent) return c;
      }
    } catch (e) { /* sans Core, l'Alliance reste parchemin */ }
    return {
      papier: "#F3EAD8", papierVierge: "#EFE6D0", encre: "#2E2618",
      accent: "#A03027", foret: "#8A9A5B", eau: "#7FA8C9",
      routeMajeure: "#8A5A2B", rail: "#8A7A5B"
    };
  }

  // ---------- Les rôles (design du mode en ligne, arbitré le 2026-12-25) ----------
  // etage : 0 Grand Maître, 1 Chancelier, 2 conseillers, 3 officiers,
  // 4 Compagnons (le corps, en rangées sous l'arbre).
  // parent : la branche de l'arbre (les assistants pendent de leur
  // conseiller, l'Intendant du Trésorier, le Maréchal et l'Éclaireur
  // du Cartographe en chef).

  var ROLES = {
    gm:          { titre: "Grand Maître", etage: 0, parent: null, couleur: "accent",
                   devoir: "fondateur de l'alliance : nomme qui il veut, transfère son titre, peut dissoudre l'alliance" },
    chancelier:  { titre: "Chancelier", etage: 1, parent: "gm", couleur: "routeMajeure",
                   devoir: "l'intérim du Grand Maître : nomme et rétrograde sous le rang de conseiller, ne touche jamais au Grand Maître" },
    tresorier:   { titre: "Trésorier", etage: 2, parent: "chancelier", couleur: "encre",
                   devoir: "la cagnotte de l'alliance : cotisations, achats collectifs, redevances aux membres" },
    diplomate:   { titre: "Diplomate", etage: 2, parent: "chancelier", couleur: "encre",
                   devoir: "les pigeons inter-alliances : pactes territoriaux, tarifs d'échange, la courtoisie entre maisons" },
    carto:       { titre: "Cartographe en chef", etage: 2, parent: "chancelier", couleur: "encre",
                   devoir: "les commissions d'alliance : triangulations d'équipe, arbitrage des doublons, emprises prioritaires" },
    archiviste:  { titre: "Archiviste", etage: 2, parent: "chancelier", couleur: "encre",
                   devoir: "la cartothèque : registre des membres et de leurs découvertes, historique, journal des nominations" },
    naturaliste: { titre: "Naturaliste", etage: 2, parent: "chancelier", couleur: "foret",
                   devoir: "la voie des plantes du second livre : veille sur l'herbier collectif" },
    ornitho:     { titre: "Ornithologue", etage: 2, parent: "chancelier", couleur: "eau",
                   devoir: "la voie des oiseaux du second livre : veille sur la volière" },
    cartothequaire: { titre: "Cartothécaire", etage: 3, parent: "archiviste", couleur: "encre",
                   devoir: "assistant de l'Archiviste : expose et écarte les feuilles proposées à la Cartothèque de l'alliance" },
    negociateur: { titre: "Négociateur de cartes", etage: 3, parent: "diplomate", couleur: "encre",
                   devoir: "assistant du Diplomate : FIXE le prix de vente des cartes de la Cartothèque" },
    marechal:    { titre: "Maréchal des arpenteurs", etage: 3, parent: "carto", couleur: "encre",
                   devoir: "les expéditions de groupe et les défis hebdomadaires de cartographie, les classements internes" },
    intendant:   { titre: "Intendant", etage: 3, parent: "tresorier", couleur: "encre",
                   devoir: "les réserves : prêts de florins plafonnés, distribution de consommables aux expéditions" },
    eclaireur:   { titre: "Éclaireur", etage: 3, parent: "carto", couleur: "encre",
                   devoir: "le balisage des zones vierges et les signalements de territoires à cartographier" },
    herboriste:  { titre: "Herboriste", etage: 3, parent: "naturaliste", couleur: "foret",
                   devoir: "assistant du Naturaliste : les plantes médicinales et les consommables botaniques" },
    phyto:       { titre: "Phytogéographe", etage: 3, parent: "naturaliste", couleur: "foret",
                   devoir: "assistant du Naturaliste : la répartition des espèces sur la carte d'alliance" },
    guetteur:    { titre: "Guetteur de migrations", etage: 3, parent: "ornitho", couleur: "eau",
                   devoir: "assistant de l'Ornithologue : le calendrier saisonnier des passages et les alertes" },
    compteur:    { titre: "Compteur d'oiseaux", etage: 3, parent: "ornitho", couleur: "eau",
                   devoir: "assistant de l'Ornithologue : les recensements d'excursion, esprit sciences participatives" },
    compagnon:   { titre: "Compagnon", etage: 4, parent: null, couleur: "rail",
                   devoir: "le corps de l'alliance : toute recrue entre directement Compagnon, avec tous les droits" }
  };

  var ORDRE_ARBRE = ["gm", "chancelier", "tresorier", "diplomate", "carto", "archiviste",
                     "naturaliste", "ornitho", "negociateur", "cartothequaire", "marechal",
                     "intendant", "eclaireur", "herboriste", "phyto", "guetteur", "compteur"];

  // ---------- L'alliance d'exemple (données factices, v0.2.63) ----------
  // feuilles = feuilles découvertes, cotises = florins versés à la
  // cagnotte, anciennete = jours dans l'alliance, roles = exercés
  // (le journal des nominations de l'Archiviste, en raccourci).

  var ALLIANCE_EXEMPLE = {
    nom: "La Rose du Méridien",
    devise: "Là où l'encre sèche, le chemin reste.",
    cagnotte: 1240
  };

  var MEMBRES = [
    { nom: "Bertrand de l'Écluse", role: "gm", rang: "Grand Maître", xp: 3120,
      enLigne: true, vu: "aujourd'hui", feuilles: 2140, cotises: 300, anciennete: 512,
      roles: ["Compagnon (512 jours)", "Grand Maître (depuis 3 ans)"] },
    { nom: "Mahaut Verdier", role: "chancelier", rang: "Maître cartographe", xp: 1740,
      enLigne: false, vu: "il y a une heure", feuilles: 860, cotises: 210, anciennete: 388,
      roles: ["Compagnon (388 jours)", "Archiviste (120 jours)", "Chancelier (depuis 40 jours)"] },
    { nom: "Gaspard Rouille", role: "tresorier", rang: "Cartographe", xp: 820,
      enLigne: true, vu: "aujourd'hui", feuilles: 402, cotises: 180, anciennete: 233,
      roles: ["Compagnon (233 jours)", "Trésorier (depuis 18 jours)"] },
    { nom: "Constance de Lorme", role: "diplomate", rang: "Maître cartographe", xp: 1510,
      enLigne: false, vu: "hier", feuilles: 703, cotises: 195, anciennete: 301,
      roles: ["Compagnon (301 jours)", "Diplomate (depuis 95 jours)"] },
    { nom: "Thibault Sertreau", role: "carto", rang: "Maître cartographe", xp: 1890,
      enLigne: true, vu: "aujourd'hui", feuilles: 1120, cotises: 260, anciennete: 420,
      roles: ["Éclaireur (2 ans)", "Cartographe en chef (depuis 1 an)"] },
    { nom: "Eudes Favière", role: "archiviste", rang: "Cartographe", xp: 905,
      enLigne: false, vu: "il y a 3 jours", feuilles: 470, cotises: 150, anciennete: 260,
      roles: ["Compagnon (260 jours)", "Archiviste (depuis 60 jours)"] },
    { nom: "Bérangère Allioux", role: "naturaliste", rang: "Botaniste de terrain", xp: 1210,
      enLigne: true, vu: "aujourd'hui", feuilles: 640, cotises: 170, anciennete: 310,
      roles: ["Compagnon (310 jours)", "Naturaliste (depuis 80 jours)"] },
    { nom: "Firmin Auclair", role: "ornitho", rang: "Explorateur-naturaliste", xp: 1080,
      enLigne: false, vu: "hier", feuilles: 530, cotises: 140, anciennete: 285,
      roles: ["Compagnon (285 jours)", "Ornithologue (depuis 75 jours)"] },
    { nom: "Rainald Croq", role: "marechal", rang: "Cartographe", xp: 760,
      enLigne: true, vu: "aujourd'hui", feuilles: 380, cotises: 120, anciennete: 190,
      roles: ["Compagnon (190 jours)", "Maréchal des arpenteurs (depuis 30 jours)"] },
    { nom: "Adélaïde Mousquet", role: "intendant", rang: "Arpenteur", xp: 340,
      enLigne: false, vu: "il y a 2 jours", feuilles: 190, cotises: 90, anciennete: 130,
      roles: ["Compagnon (130 jours)", "Intendant (depuis 22 jours)"] },
    { nom: "Sylvestre Brume", role: "eclaireur", rang: "Arpenteur", xp: 410,
      enLigne: true, vu: "aujourd'hui", feuilles: 230, cotises: 75, anciennete: 150,
      roles: ["Compagnon (150 jours)", "Éclaireur (depuis 25 jours)"] },
    { nom: "Garance Millet", role: "herboriste", rang: "Herboriste", xp: 520,
      enLigne: false, vu: "hier", feuilles: 260, cotises: 60, anciennete: 140,
      roles: ["Compagnon (140 jours)", "Herboriste (depuis 35 jours)"] },
    { nom: "Ambroise de la Rive", role: "phyto", rang: "Phytogéographe", xp: 640,
      enLigne: false, vu: "il y a 5 jours", feuilles: 310, cotises: 55, anciennete: 160,
      roles: ["Compagnon (160 jours)", "Phytogéographe (depuis 20 jours)"] },
    { nom: "Léonce Haut-Vent", role: "guetteur", rang: "Cueilleur des chemins", xp: 280,
      enLigne: true, vu: "aujourd'hui", feuilles: 150, cotises: 45, anciennete: 110,
      roles: ["Compagnon (110 jours)", "Guetteur de migrations (depuis 15 jours)"] },
    { nom: "Perrine Ducoin", role: "compteur", rang: "Compagnon", xp: 150,
      enLigne: false, vu: "aujourd'hui", feuilles: 90, cotises: 30, anciennete: 85,
      roles: ["Compagnon (85 jours)", "Compteur d'oiseaux (depuis 10 jours)"] },
    { nom: "Josèphe Carrel", role: "compagnon", rang: "Compagnon", xp: 210,
      enLigne: false, vu: "hier", feuilles: 120, cotises: 30, anciennete: 64,
      roles: ["Compagnon (64 jours)"] },
    { nom: "Marius Ferchaud", role: "compagnon", rang: "Arpenteur", xp: 350,
      enLigne: true, vu: "aujourd'hui", feuilles: 180, cotises: 45, anciennete: 120,
      roles: ["Compagnon (120 jours)"] },
    { nom: "Berthe Nivelle", role: "compagnon", rang: "Compagnon", xp: 120,
      enLigne: false, vu: "il y a 2 jours", feuilles: 70, cotises: 20, anciennete: 40,
      roles: ["Compagnon (40 jours)", "nouvelle recrue"] },
    { nom: "Odon Sablon", role: "compagnon", rang: "Compagnon", xp: 95,
      enLigne: false, vu: "il y a une semaine", feuilles: 55, cotises: 15, anciennete: 28,
      roles: ["Compagnon (28 jours)", "nouvelle recrue"] },
    { nom: "Alix Tourneur", role: "compagnon", rang: "Arpenteur", xp: 480,
      enLigne: true, vu: "aujourd'hui", feuilles: 260, cotises: 60, anciennete: 210,
      roles: ["Compagnon (210 jours)"] },
    { nom: "Fabrice Muret", role: "compagnon", rang: "Compagnon", xp: 60,
      enLigne: false, vu: "aujourd'hui", feuilles: 35, cotises: 10, anciennete: 12,
      roles: ["Compagnon (12 jours)", "nouvelle recrue"] },
    { nom: "Benjamin", role: "compagnon", rang: null, xp: null, toi: true,
      enLigne: true, vu: "maintenant", feuilles: 0, cotises: 0, anciennete: 0,
      roles: ["Compagnon (aujourd'hui)", "nouvelle recrue"] }
  ];
  var MEMBRES_EXEMPLE = MEMBRES.slice();   // v0.2.72 : l'exemple se restaure quand le mode réel s'efface

  function membre(roleId) {
    for (var i = 0; i < MEMBRES.length; i++) {
      if (MEMBRES[i].role === roleId) return MEMBRES[i];
    }
    return null;
  }

  function compagnons() {
    var out = [];
    for (var i = 0; i < MEMBRES.length; i++) {
      if (MEMBRES[i].role === "compagnon") out.push(MEMBRES[i]);
    }
    return out;
  }

  // L'arpenteur lui-même : rang et XP réels si le jeu est là (badge
  // « toi » sur son nœud), Compagnon neuf sinon.
  function rangDuJoueur() {
    try {
      if (window.Core && typeof window.Core.rangTitre === "function") {
        var t = window.Core.rangTitre();
        if (t) return t;
      }
    } catch (e) {}
    return "Compagnon";
  }

  function xpDuJoueur() {
    try {
      if (window.Core && window.Core.data && typeof window.Core.data.xp === "number") {
        return window.Core.data.xp;
      }
    } catch (e) {}
    return 0;
  }

  function rangDe(m) {
    if (!m) return "Compagnon";
    if (m.toi) return rangDuJoueur();
    return m.rang || "Compagnon";
  }

  function xpDe(m) {
    if (!m) return 0;
    if (m.toi) return xpDuJoueur();
    return m.xp || 0;
  }

  function statutDe(m) {
    if (m && m.statut) return m.statut;   // v0.2.72 : le statut de passage dicté par le serveur
    return m && m.enLigne ? "en ligne" : "vu " + (m ? m.vu : "longtemps");
  }

  // ---------- Sceau gravé (à la place du portrait Total War) ----------

  function initiales(nom) {
    var petits = { "de": true, "des": true, "du": true, "la": true, "le": true, "les": true, "von": true, "van": true };
    var mots = String(nom || "").split(" ").map(function (m) {
      return m.replace(/^(l'|d')/i, "");
    }).filter(function (m) { return m.length > 0 && !petits[m.toLowerCase()]; });
    var s = (mots[0] || "?").charAt(0);
    if (mots.length > 1) s += mots[1].charAt(0);
    return s.toUpperCase();
  }

  // v0.2.83 : les paliers de renommée AMÉLIORENT LES SCEAUX : niveau 3 et
  // plus, un cercle plein de la couleur d'accent ; niveau 5, un second
  // cercle pointillé. La variable suit l'alliance affichée (l'exemple
  // garde le sceau sobre, niveau 1).
  var NIVEAU_ALLIANCE = 1;

  function sceauSVG(pal, couleur, nom) {
    return '<svg viewBox="0 0 40 40" aria-hidden="true">' +
      '<circle cx="20" cy="20" r="18.6" fill="' + pal.papier + '" stroke="' + pal.encre + '" stroke-width="1.3"/>' +
      (NIVEAU_ALLIANCE >= 3 ? '<circle cx="20" cy="20" r="17.2" fill="none" stroke="' + pal.accent + '" stroke-width="1.2"/>' : '') +
      '<circle cx="20" cy="20" r="14.6" fill="none" stroke="' + couleur + '" stroke-width="0.8" stroke-dasharray="2 1.6"/>' +
      (NIVEAU_ALLIANCE >= 5 ? '<circle cx="20" cy="20" r="16.2" fill="none" stroke="' + pal.accent + '" stroke-width="0.7" stroke-dasharray="0.9 2.4"/>' : '') +
      '<path d="M20 6 L22.4 17.6 L34 20 L22.4 22.4 L20 34 L17.6 22.4 L6 20 L17.6 17.6 Z" fill="' + couleur + '" opacity="0.35"/>' +
      '<path d="M20 10 L21.4 18.6 L30 20 L21.4 21.4 L20 30 L18.6 21.4 L10 20 L18.6 18.6 Z" fill="' + couleur + '"/>' +
      '<text x="20" y="23.6" text-anchor="middle" font-size="8.5" fill="' + pal.encre + '">' + initiales(nom) + '</text>' +
      '</svg>';
  }

  // ---------- La carte d'un membre (nœud de l'arbre ou feuille) ----------

  function creerCarte(pal, m, r, roleId, position) {
    var el = document.createElement("div");
    el.className = "arbre-noeud" +
      (roleId === "gm" ? " noeud-maitre" : "") +
      (roleId === "compagnon" ? " noeud-compagnon" : "");
    el.setAttribute("data-role", roleId);
    if (position) {
      el.style.left = Math.round(position.x - LARG / 2) + "px";
      el.style.top = Math.round(position.y) + "px";
    }
    el.style.width = LARG + "px";

    var sceau = document.createElement("span");
    sceau.className = "noeud-sceau";
    sceau.innerHTML = sceauSVG(pal, pal[r.couleur] || pal.encre, m ? m.nom : r.titre);
    el.appendChild(sceau);

    var nom = document.createElement("span");
    nom.className = "noeud-nom";
    nom.textContent = m ? m.nom : r.titre;
    el.appendChild(nom);

    var role = document.createElement("span");
    role.className = "noeud-role";
    role.textContent = r.titre +
      (m && m.roles && m.roles.indexOf("nouvelle recrue") !== -1 ? " · nouvelle recrue" : "");
    el.appendChild(role);

    var niveau = document.createElement("span");
    niveau.className = "noeud-niveau";
    niveau.textContent = rangDe(m) + " · " + xpDe(m) + " XP";
    el.appendChild(niveau);

    var statut = document.createElement("span");
    statut.className = "noeud-statut " + (m && m.enLigne ? "en-ligne" : "hors-ligne");
    statut.textContent = statutDe(m);
    el.appendChild(statut);

    if (m && m.toi) {
      var badge = document.createElement("span");
      badge.className = "noeud-toi";
      badge.textContent = "toi";
      el.appendChild(badge);
    }

    el.addEventListener("click", function () { ouvrirProfil(m, r); });

    if (position && aDesEnfants(roleId)) {
      var pli = document.createElement("button");
      pli.type = "button";
      pli.className = "noeud-pli" + (plies[roleId] ? " plie" : "");
      pli.title = plies[roleId] ? "Déplier la branche" : "Replier la branche";
      pli.textContent = plies[roleId] ? "▸" : "▾";
      pli.addEventListener("click", function (ev) {
        if (ev && ev.stopPropagation) ev.stopPropagation();
        plies[roleId] = !plies[roleId];
        dessiner();
      });
      el.appendChild(pli);
    }
    return el;
  }

  // ---------- Profil du membre ----------

  function ouvrirProfil(m, r) {
    var corps = $("profil-alliance");
    if (!m || !corps) return;
    var pal = palette();
    while (corps.firstChild) corps.removeChild(corps.firstChild);

    var carte = document.createElement("div");
    carte.className = "profil-carte";

    var tete = document.createElement("div");
    tete.className = "profil-tete";
    var sceau = document.createElement("span");
    sceau.className = "noeud-sceau";
    sceau.innerHTML = sceauSVG(pal, pal[r.couleur] || pal.encre, m.nom);
    tete.appendChild(sceau);
    var identite = document.createElement("div");
    identite.className = "profil-identite";
    var nom = document.createElement("strong");
    nom.textContent = m.nom + (m.toi ? " (toi)" : "");
    identite.appendChild(nom);
    var role = document.createElement("span");
    role.className = "profil-role";
    role.textContent = r.titre + " — étage " + (r.etage + 1) + " de l'alliance";
    identite.appendChild(role);
    tete.appendChild(identite);
    carte.appendChild(tete);

    var lignes = [
      statutDe(m),
      "Rang : " + rangDe(m) + " · " + xpDe(m) + " XP",
      "Feuilles découvertes : " + (m.feuilles == null ? "—" : m.feuilles),
      "Florins cotisés à la cagnotte : " + (m.cotises == null ? "—" : m.cotises),
      "Ancienneté : " + (m.anciennete == null ? "à la Guilde" : (m.anciennete === 0 ? "aujourd'hui" : m.anciennete + " jours")),
      "Rôles exercés : " + (m.roles || []).join(" ; ")
    ];
    for (var i = 0; i < lignes.length; i++) {
      var p = document.createElement("p");
      p.className = i === 0
        ? "profil-statut " + (m.enLigne ? "en-ligne" : "hors-ligne")
        : "profil-ligne";
      p.textContent = lignes[i];
      carte.appendChild(p);
    }

    var devoir = document.createElement("p");
    devoir.className = "profil-devoir";
    devoir.textContent = "Le sceau de " + r.titre + " : " + r.devoir + ".";
    carte.appendChild(devoir);

    var fermer = document.createElement("button");
    fermer.type = "button";
    fermer.className = "profil-fermer";
    fermer.textContent = "Refermer le profil";
    fermer.addEventListener("click", function () {
      while (corps.firstChild) corps.removeChild(corps.firstChild);
    });
    carte.appendChild(fermer);

    corps.appendChild(carte);
  }

  // ---------- L'arbre : mesure et pose (tidy tree) ----------

  var LARG = 140, HAUT = 96, GX = 16, GY = 56, MARGE = 14;
  var plies = {};   // roleId -> true : la branche est repliée

  function aDesEnfants(roleId) {
    for (var k in ROLES) {
      if (ROLES[k].parent === roleId) return true;
    }
    return false;
  }

  function enfants(roleId) {
    if (plies[roleId]) return [];
    var out = [];
    for (var k in ROLES) {
      if (ROLES[k].parent === roleId) out.push(k);
    }
    return out;
  }

  function largeur(roleId) {
    var en = enfants(roleId);
    if (!en.length) return LARG;
    var t = 0;
    for (var i = 0; i < en.length; i++) t += largeur(en[i]) + (i > 0 ? GX : 0);
    return Math.max(LARG, t);
  }

  function poser(roleId, gauche, prof, pos) {
    var l = largeur(roleId);
    pos[roleId] = { x: gauche + l / 2, y: MARGE + prof * (HAUT + GY) };
    var en = enfants(roleId);
    if (!en.length) return;
    var tl = 0;
    for (var i = 0; i < en.length; i++) tl += largeur(en[i]) + (i > 0 ? GX : 0);
    var gx = gauche + (l - tl) / 2;
    for (var j = 0; j < en.length; j++) {
      poser(en[j], gx, prof + 1, pos);
      gx += largeur(en[j]) + GX;
    }
  }

  function dessiner() {
    var plan = $("arbre-plan");
    if (!plan) return;
    while (plan.firstChild) plan.removeChild(plan.firstChild);

    var pal = palette();
    var pos = {};
    poser("gm", MARGE, 0, pos);

    var largeurArbre = largeur("gm") + 2 * MARGE;
    var bas = 0;
    for (var k in pos) bas = Math.max(bas, pos[k].y + HAUT);
    var hauteurArbre = bas + MARGE;

    // La bande des Compagnons : le corps de l'alliance, en rangées.
    var liste = compagnons();
    var nbComp = liste.length;
    var parRangee = Math.min(4, Math.max(1, nbComp));
    var ranges = Math.ceil(nbComp / parRangee);
    var largeurBande = parRangee * LARG + (parRangee - 1) * GX + 2 * MARGE;
    var W = Math.max(largeurArbre, largeurBande);
    var hauteurBande = 46 + ranges * (HAUT + 12);
    var topBande = hauteurArbre + GY;

    plan.style.width = W + "px";
    plan.style.height = (topBande + hauteurBande) + "px";

    // Les liens d'encre : une courbe du bas du parent au haut de l'enfant.
    var svgNS = "http://www.w3.org/2000/svg";
    var svg = document.createElementNS(svgNS, "svg");
    svg.setAttribute("class", "arbre-liens");
    svg.setAttribute("width", W);
    svg.setAttribute("height", hauteurArbre);
    for (var id in pos) {
      var parentId = ROLES[id].parent;
      if (!parentId || !pos[parentId]) continue;
      var a = pos[parentId], b = pos[id];
      var chemin = document.createElementNS(svgNS, "path");
      var y1 = Math.round(a.y + HAUT), y2 = Math.round(b.y);
      var mi = Math.round((y1 + y2) / 2);
      chemin.setAttribute("d",
        "M " + Math.round(a.x) + " " + y1 +
        " C " + Math.round(a.x) + " " + mi + ", " + Math.round(b.x) + " " + mi +
        ", " + Math.round(b.x) + " " + y2);
      chemin.setAttribute("fill", "none");
      chemin.setAttribute("stroke", pal.encre);
      chemin.setAttribute("stroke-width", "1.4");
      svg.appendChild(chemin);
    }
    plan.appendChild(svg);

    // Les nœuds de l'arbre, par-dessus les liens.
    for (var rid in pos) plan.appendChild(creerCarte(pal, membre(rid), ROLES[rid], rid, pos[rid]));

    // La bande des Compagnons, feuilles du corps de l'alliance.
    var bande = document.createElement("div");
    bande.className = "compagnons-bande";
    bande.style.left = MARGE + "px";
    bande.style.top = topBande + "px";
    bande.style.width = (W - 2 * MARGE) + "px";
    var titre = document.createElement("div");
    titre.className = "compagnons-titre";
    titre.textContent = "Les Compagnons (" + nbComp + ") — le corps de l'alliance, toute recrue entre directement Compagnon";
    bande.appendChild(titre);
    var rangees = document.createElement("div");
    rangees.className = "compagnons-rangees";
    for (var i = 0; i < liste.length; i++) {
      rangees.appendChild(creerCarte(pal, liste[i], ROLES.compagnon, "compagnon", null));
    }
    bande.appendChild(rangees);
    plan.appendChild(bande);
  }

  // ---------- Le volet : entête, arbre, profil, légende des étages ----------

  function paragraphe(texte) {
    var p = document.createElement("p");
    p.textContent = texte;
    return p;
  }

  function blocEtages() {
    var d = document.createElement("details");
    var s = document.createElement("summary");
    s.textContent = "Les étages de la Guilde";
    d.appendChild(s);
    d.appendChild(paragraphe("Cinq étages, du sceau le plus lourd au plus commun. Les quotas tiennent au rôle : un seul Grand Maître, au plus deux Chanceliers, un siège par conseiller, les officiers sans limite."));
    for (var i = 0; i < ORDRE_ARBRE.length; i++) {
      var r = ROLES[ORDRE_ARBRE[i]];
      d.appendChild(paragraphe("— " + r.titre + " : " + r.devoir + "."));
    }
    d.appendChild(paragraphe("— Compagnon : " + ROLES.compagnon.devoir + ". Pas de rang d'apprenti : le badge « nouvelle recrue », discret et sans aucune restriction, s'efface de lui-même au bout de quelques jours."));
    return d;
  }

  function blocEnLigne() {
    var d = document.createElement("details");
    var s = document.createElement("summary");
    s.textContent = "Le mode en ligne à venir";
    d.appendChild(s);
    d.appendChild(paragraphe("La v1 ouvrira les comptes (backend Supabase), les amis par code d'arpenteur et les alliances à cotisation. Deux règles déjà gravées : la position d'un arpenteur ne se partage jamais en continu, seul le mode Rencontre, activé volontairement, la montre à tous ses amis le temps de l'activation ; et un fragment de carte ne s'échange que s'il a été découvert ou acheté soi-même, un fragment reçu devient lié."));
    d.appendChild(paragraphe("Le pigeon voyageur portera les messages (1 à 5 jours de vol selon l'éloignement au moment de l'envoi, gratuit entre membres d'une même alliance, 10 florins sinon), et les expéditions trianguleront à plusieurs sur la carte d'alliance."));
    return d;
  }

  function remplir() {
    var corps = $("corps-alliance");
    if (!corps) return;
    while (corps.firstChild) corps.removeChild(corps.firstChild);
    MEMBRES = MEMBRES_EXEMPLE.slice();   // v0.2.72 : le retour à l'exemple restaure la distribution
    NIVEAU_ALLIANCE = 1;   // v0.2.83 : l'alliance d'exemple garde le sceau sobre

    corps.appendChild(paragraphe("Le grand livre de l'alliance : qui tient quel sceau, et où chacun marche. Le mode en ligne ouvrira ici la hiérarchie de ta propre coalition ; en attendant, la Guilde montre l'exemple d'une alliance telle qu'elle la dessinera."));

    var entete = document.createElement("div");
    entete.className = "alliance-entete";
    var nom = document.createElement("strong");
    nom.textContent = ALLIANCE_EXEMPLE.nom;
    entete.appendChild(nom);
    var devise = document.createElement("span");
    devise.className = "alliance-devise";
    devise.textContent = "« " + ALLIANCE_EXEMPLE.devise + " »";
    entete.appendChild(devise);
    var meta = document.createElement("span");
    meta.className = "alliance-meta";
    meta.textContent = "Cagnotte : " + ALLIANCE_EXEMPLE.cagnotte + " florins · " + MEMBRES.length + " membres · alliance d'exemple";
    entete.appendChild(meta);
    corps.appendChild(entete);

    var defile = document.createElement("div");
    defile.id = "arbre-alliance";
    defile.className = "arbre-defile";
    var plan = document.createElement("div");
    plan.id = "arbre-plan";
    plan.className = "arbre-plan";
    defile.appendChild(plan);
    corps.appendChild(defile);

    var profil = document.createElement("div");
    profil.id = "profil-alliance";
    corps.appendChild(profil);

    corps.appendChild(blocEtages());
    corps.appendChild(blocEnLigne());

    plies = {};
    dessiner();
  }

  // ---------- v0.2.72 : la fondation réelle (design « Alliances vivantes ») ----------

  var SUPABASE_URL = "https://kmhjsptstqzoqkujmptg.supabase.co";
  // Clé publique « anon » du projet, gravée dans l'app (v0.2.65) :
  // publique par design, ce sont les règles RLS du schéma qui protègent
  // la base. Le repli de scellement reste, si le projet migre un jour.
  var CLE_ANON = "sb_publishable_I1Puj8Jr2DkZWzvSWcr-Kg_yUVqMTYf";
  var CLE_STOCKEE = "guilde-cle-supabase";
  var CDN_SUPABASE = "https://unpkg.com/@supabase/supabase-js@2";

  var PRIX_FONDATION = 200;   // florins, sur la bourse locale (arbitré le 2026-12-26 : fondation modérée)

  var etatEnLigne = { client: null, alliance: null, amis: [], invitations: null, messageInvitation: null, messageFondation: null };

  function cle() {
    if (CLE_ANON) return CLE_ANON;
    try {
      return localStorage.getItem(CLE_STOCKEE) || "";
    } catch (e) { return ""; }
  }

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
    if (etatEnLigne.client) return Promise.resolve(etatEnLigne.client);
    var laCle = cle();
    if (!laCle) return Promise.reject(new Error("cle"));
    if (typeof navigator !== "undefined" && navigator.onLine === false) {
      return Promise.reject(new Error("hors_ligne"));
    }
    return chargerBibliotheque().then(function (sup) {
      // Le client partage la session persistée avec comptes.js et
      // voliere.js (même projet, même stockage) : auth.uid() vit.
      etatEnLigne.client = sup.createClient(SUPABASE_URL, laCle);
      return etatEnLigne.client;
    });
  }

  function sessionComptes() {
    try {
      if (window.COMPTES && typeof window.COMPTES.session === "function") {
        return window.COMPTES.session();
      }
    } catch (e) { /* comptes.js n'est pas là : mode exemple */ }
    return null;
  }

  // v0.2.100 : le grand livre PARLE. Le message fourre-tout « réseau
  // ou clé » mentait dès qu'une vraie erreur du serveur arrivait
  // (l'ami visible sur la carte et le volet rempli prouvaient le
  // contraire). Patron de la volière (erreurTexte), enrichi : les
  // codes du grand livre nomment leur remède.
  function expliquerGrandLivre(e) {
    var m = (e && typeof e.message === "string") ? e.message : "";
    if (m === "cle") return "la clé publique du projet manque (scelle-la aux Comptes)";
    if (m === "hors_ligne") return "l'appareil se croit hors ligne";
    if (m === "bibliotheque") return "la bibliothèque Supabase n'a pu être chargée";
    if (m.indexOf("PGRST202") !== -1 || m.indexOf("PGRST204") !== -1 ||
        m.indexOf("Could not find") !== -1) {
      return "le grand livre ne connaît pas cette page (fonction absente côté serveur) : recolle le schéma Supabase dans le SQL Editor (rejouable), puis reviens [" + m + "]";
    }
    if (m.indexOf("42501") !== -1 || m.indexOf("must be owner") !== -1) {
      return "le grand livre refuse la page (permissions) : recolle le schéma Supabase dans le SQL Editor (rejouable), puis reviens [" + m + "]";
    }
    if (m === "rpc") return "le grand livre a répondu sans raison";
    return m ? ("le grand livre dit : « " + m + " »") : "l'obstacle ne dit pas son nom (réseau ?)";
  }

  function bourseLocale() {
    try {
      if (window.Core && window.Core.data && typeof window.Core.data.florins === "number") {
        return window.Core.data.florins;
      }
    } catch (e) { /* sans Core, pas de bourse locale à débiter */ }
    return null;
  }

  function debiterLocal(n) {
    try {
      if (window.Core && typeof window.Core.ajouterFlorins === "function") {
        window.Core.ajouterFlorins(-n);
        return true;
      }
    } catch (e) { /* sans Core, la fondation se paie d'un remerciement */ }
    return false;
  }

  // Le registre du serveur, traduit pour l'arbre : le statut de passage
  // vient du serveur (jamais où, seulement quand). Les feuilles et les
  // cotises restent l'affaire de l'exemple : la Guilde ne tient pas les
  // comptes des bourses des autres.
  function membresPourArbre(a) {
    var maSession = sessionComptes();
    var monId = maSession && maSession.user ? maSession.user.id : null;
    var sortie = [];
    var liste = (a && a.membres) || [];
    for (var i = 0; i < liste.length; i++) {
      var m = liste[i];
      var roleId = ROLES[m.role] ? m.role : "compagnon";
      var jours = m.depuis ? Math.max(0, Math.floor((Date.now() / 1000 - m.depuis) / 86400)) : null;
      sortie.push({
        id: m.id,
        nom: m.pseudo,
        role: roleId,
        rang: m.rang || "Compagnon",
        xp: m.xp || 0,
        toi: m.id === monId,
        enLigne: m.passe === "en ligne",
        statut: m.passe || "jamais vu",
        feuilles: null,
        cotises: null,
        anciennete: jours,
        roles: [ROLES[roleId].titre + (jours == null ? " (à la Guilde)" : " (" + (jours === 0 ? "aujourd'hui" : jours + " jours") + ")")]
      });
    }
    return sortie;
  }

  // Le formulaire de fondation : nom unique au monde, citation sur la
  // banderole, 200 florins sur la bourse locale. Les classes des
  // Comptes (comptes-champ, comptes-action) font le décor, le module
  // reste autonome.
  function rendreFondation(corps) {
    while (corps.firstChild) corps.removeChild(corps.firstChild);

    // v0.2.97 : le mot du dernier geste sur une invitation, puis les
    // invitations reçues, AU-DESSUS de la fondation.
    if (etatEnLigne.messageFondation) {
      corps.appendChild(paragraphe(etatEnLigne.messageFondation));
      etatEnLigne.messageFondation = null;   // consommé au rendu
    }
    var blocInv = blocInvitationsRecues();
    if (blocInv) corps.appendChild(blocInv);

    corps.appendChild(paragraphe(
      "Aucune alliance encore à ton nom : la Guilde te laisse fonder la tienne. " +
      "Le nom est unique au monde (premier arrivé), la citation se grave sur la banderole, " +
      "et le sceau se paie " + PRIX_FONDATION + " florins, pris sur ta bourse locale. " +
      "Tu en serais le Grand Maître : le siège le plus lourd, celui qui signe."
    ));

    var carte = document.createElement("div");
    var champNom = document.createElement("input");
    champNom.type = "text";
    champNom.className = "comptes-champ";
    champNom.placeholder = "Le nom de l'alliance (3 à 24 caractères)";
    champNom.maxLength = 24;
    var champCitation = document.createElement("input");
    champCitation.type = "text";
    champCitation.className = "comptes-champ";
    champCitation.placeholder = "Citation ou dicton (facultatif, 80 caractères au plus)";
    champCitation.maxLength = 80;
    var bouton = document.createElement("button");
    bouton.type = "button";
    bouton.className = "comptes-action";
    bouton.textContent = "Fonder l'alliance (" + PRIX_FONDATION + " florins)";
    var message = document.createElement("p");
    var bourse = bourseLocale();
    if (bourse == null) {
      message.textContent = "La Guilde ne voit pas ta bourse : ouvre le jeu, puis reviens.";
    } else {
      message.textContent = "Ta bourse : " + bourse + " florins.";
    }
    carte.appendChild(champNom);
    carte.appendChild(champCitation);
    carte.appendChild(bouton);
    carte.appendChild(message);
    corps.appendChild(carte);

    bouton.addEventListener("click", function () {
      fonder(champNom.value, champCitation.value, function (t) { message.textContent = t; });
    });
  }

  // Fonder : le nom d'abord (le serveur arbitre l'unicité, premier
  // arrivé), les 200 florins ensuite, seulement si le grand livre a
  // gravé l'alliance. Un échec de débit n'annule rien : la Guilde
  // garde la fondation offerte à qui n'a pas de bourse locale.
  function fonder(nom, citation, dire) {
    var leNom = String(nom || "").trim();
    if (leNom.length < 3 || leNom.length > 24) {
      dire("Le nom doit compter de 3 à 24 caractères.");
      return;
    }
    var laCitation = String(citation || "").trim();
    if (laCitation.length > 80) {
      dire("La citation doit compter 80 caractères au plus.");
      return;
    }
    var bourse = bourseLocale();
    if (bourse == null) {
      dire("La Guilde ne voit pas ta bourse : ouvre le jeu, puis reviens.");
      return;
    }
    if (bourse < PRIX_FONDATION) {
      dire("Ta bourse est trop légère : il te faut " + PRIX_FONDATION + " florins, tu en as " + bourse + ".");
      return;
    }
    dire("Le grand livre grave ton sceau...");
    clientSupabase().then(function (client) {
      return client.rpc("creer_alliance", { nom: leNom, citation: laCitation });
    }).then(function (rep) {
      if (rep && rep.error) throw new Error((rep.error.code ? rep.error.code + " : " : "") + (rep.error.message || "rpc"));
      var verdict = rep && rep.data;
      if (verdict === "fondee") {
        if (debiterLocal(PRIX_FONDATION)) {
          dire("L'alliance « " + leNom + " » est fondée : " + PRIX_FONDATION +
            " florins posés sur la table, tu en es le Grand Maître.");
        } else {
          dire("L'alliance « " + leNom + " » est fondée : tu en es le Grand Maître.");
        }
        charger();
      } else if (verdict === "nom_pris") {
        dire("Ce nom est déjà pris : le monde est grand, les noms uniques. Choisis-en un autre.");
      } else if (verdict === "deja_membre") {
        dire("Tu es déjà engagé dans une alliance.");
        charger();
      } else if (verdict === "nom_invalide") {
        dire("Le nom doit compter de 3 à 24 caractères.");
      } else if (verdict === "citation_invalide") {
        dire("La citation doit compter 80 caractères au plus, et sans caractères de gravure.");
      } else if (verdict === "hors_session") {
        dire("Session refermée : reprends-la aux Comptes, puis reviens.");
      } else {
        dire("Le grand livre répond : " + verdict);
      }
    }).catch(function (e) {
      dire("Le grand livre reste fermé : " + expliquerGrandLivre(e) + ". La fondation attend.");
    });
  }

  // ---------- v0.2.97 : les invitations à l'alliance ----------
  // Toute main recrute, parmi les AMIS LIÉS seulement (patron du
  // Marché : le graphe des amis, distinct de celui de l'alliance).
  // Le pigeon voyageur vole 1 à 5 jours, la main à la main se tend à
  // 250 m pendant 15 minutes. La recrue entre Compagnon, sans
  // cotisation : tout est tranché côté serveur (security definer).

  function blocInviter(a) {
    var d = document.createElement("details");
    d.id = "inviter-alliance";
    var s = document.createElement("summary");
    s.textContent = "Inviter un arpenteur";
    d.appendChild(s);
    d.appendChild(paragraphe(
      "Toute main de l'alliance recrute : choisis un ami lié, le " +
      "pigeon voyageur lui porte le mot (vol de 1 à 5 jours), ou la " +
      "main se tend sur place (à 250 m, pendant 15 minutes). La " +
      "recrue entre Compagnon : la Guilde ne demande aucun florin."
    ));
    var message = document.createElement("p");
    d.appendChild(message);

    var amis = (etatEnLigne.amis || []).filter(function (l) { return l.statut === "accepte"; });

    if (!etatEnLigne.invitations) {
      message.textContent = "Le grand livre ne connaît pas encore les invitations : recolle le schéma Supabase (v0.2.97), puis reviens.";
      return d;
    }
    if (amis.length === 0) {
      message.textContent = "Aucun ami lié : l'alliance recrute parmi tes amis, lie-en un dans la volière 🕊 d'abord.";
      return d;
    }

    var carte = document.createElement("div");
    var choixAmi = document.createElement("select");
    choixAmi.className = "comptes-champ";
    for (var i = 0; i < amis.length; i++) {
      var opt = document.createElement("option");
      opt.value = amis[i].id;
      opt.textContent = amis[i].pseudo + " (" + amis[i].code_arpenteur + ")";
      choixAmi.appendChild(opt);
    }
    var choixCanal = document.createElement("select");
    choixCanal.className = "comptes-champ";
    var optPigeon = document.createElement("option");
    optPigeon.value = "pigeon";
    optPigeon.textContent = "Par pigeon (vol 1 à 5 jours, gratuit)";
    choixCanal.appendChild(optPigeon);
    var optDirect = document.createElement("option");
    optDirect.value = "direct";
    optDirect.textContent = "De la main à la main (à 250 m, 15 minutes, gratuit)";
    choixCanal.appendChild(optDirect);
    var bouton = document.createElement("button");
    bouton.type = "button";
    bouton.className = "comptes-action";
    bouton.textContent = "Inviter dans l'alliance";
    carte.appendChild(choixAmi);
    carte.appendChild(choixCanal);
    carte.appendChild(bouton);
    d.appendChild(carte);

    // Les invitations déjà posées, pour ne pas tendre deux fois la
    // même main.
    var envoyees = (Array.isArray(etatEnLigne.invitations.envoyees)) ? etatEnLigne.invitations.envoyees : [];
    for (var j = 0; j < envoyees.length; j++) {
      (function (inv) {
        d.appendChild(paragraphe(
          "Invitation posée à " + inv.invite + " : " +
          (inv.canal === "direct" ? "la main est tendue (250 m, 15 minutes)"
            : (inv.arrive ? "le pigeon est arrivé" : "le pigeon est en vol")) + "."
        ));
      })(envoyees[j]);
    }

    if (etatEnLigne.messageInvitation) {
      message.textContent = etatEnLigne.messageInvitation;
      etatEnLigne.messageInvitation = null;   // consommé au rendu
    }

    bouton.addEventListener("click", function () {
      inviterAmi(choixAmi.value, choixCanal.value, function (t) { message.textContent = t; });
    });
    return d;
  }

  function inviterAmi(idAmi, canal, dire) {
    if (!idAmi) {
      dire("Choisis un ami : le select ne retient personne.");
      return;
    }
    var pos = null;
    if (canal === "direct") {
      pos = positionActuelle();
      if (!pos) {
        dire("La position du moment reste muette : réactive-la, ou envoie plutôt le pigeon.");
        return;
      }
    }
    dire("Le mot part vers l'ami...");
    clientSupabase().then(function (client) {
      return client.rpc("inviter_dans_alliance", {
        invite: idAmi,
        canal: canal,
        latitude: pos ? pos.lat : null,
        longitude: pos ? pos.lon : null
      });
    }).then(function (rep) {
      if (rep && rep.error) throw new Error((rep.error.code ? rep.error.code + " : " : "") + (rep.error.message || "rpc"));
      var verdict = rep && rep.data;
      if (verdict === "invitation_posee") {
        etatEnLigne.messageInvitation = "L'invitation est posée : la main est tendue à 250 m, pendant 15 minutes.";
        charger();
      } else if (verdict && verdict.indexOf("invitation_posee_") === 0) {
        var jours = parseInt(verdict.substring("invitation_posee_".length), 10) || 3;
        etatEnLigne.messageInvitation = "Le pigeon voyageur s'envole : l'invitation arrive dans " + jours + " jour" + (jours > 1 ? "s" : "") + ".";
        charger();
      } else if (verdict === "pas_ami") {
        dire("Ce n'est plus un ami lié : l'invitation ne part pas.");
      } else if (verdict === "deja_membre") {
        dire("Cet arpenteur a déjà une alliance : les allégeances sont uniques.");
      } else if (verdict === "invitation_en_attente") {
        dire("Une invitation attend déjà entre vous : laisse-la vivre.");
      } else if (verdict === "sans_alliance") {
        dire("Tu n'as plus d'alliance : reprends ton siège, puis invite.");
        charger();
      } else if (verdict === "soi_meme") {
        dire("On ne s'invite pas soi-même : l'alliance se partage.");
      } else if (verdict === "canal_invalide") {
        dire("Ce canal ne dit rien à la Guilde : pigeon ou main à la main.");
      } else if (verdict === "coordonnees_invalides") {
        dire("La position du moment reste muette : réactive-la, ou envoie plutôt le pigeon.");
      } else if (verdict === "hors_session") {
        dire("Session refermée : reprends-la aux Comptes, puis reviens.");
      } else {
        dire("Le grand livre répond : " + verdict);
      }
    }).catch(function (e) {
      dire("Le grand livre reste fermé : " + expliquerGrandLivre(e) + ". L'invitation attend.");
    });
  }

  // Les invitations reçues : sans alliance, elles s'affichent au-dessus
  // de la fondation. Le pigeon non atterri se voit mais ne se lit pas.
  function blocInvitationsRecues() {
    if (!etatEnLigne.invitations) return null;
    var recues = (Array.isArray(etatEnLigne.invitations.recues)) ? etatEnLigne.invitations.recues : [];
    if (recues.length === 0) return null;
    var d = document.createElement("details");
    d.id = "invitations-recues";
    d.open = true;   // une invitation se lit tout de suite
    var s = document.createElement("summary");
    s.textContent = "On t'invite dans une alliance";
    d.appendChild(s);
    var message = document.createElement("p");
    d.appendChild(message);
    for (var i = 0; i < recues.length; i++) {
      (function (inv) {
        d.appendChild(paragraphe(
          "« " + inv.alliance + " » t'appelle, la main de " + inv.invitant + " : " +
          (inv.canal === "direct" ? "la main à la main, à 250 m, pendant 15 minutes"
            : (inv.arrive ? "le pigeon voyageur est posé sur ton perchoir"
              : "le pigeon voyageur est encore en vol")) + "."
        ));
        var carte = document.createElement("div");
        var boutonOui = document.createElement("button");
        boutonOui.type = "button";
        boutonOui.className = "comptes-action";
        boutonOui.textContent = "Accepter";
        var boutonNon = document.createElement("button");
        boutonNon.type = "button";
        boutonNon.className = "comptes-action";
        boutonNon.textContent = "Refuser";
        carte.appendChild(boutonOui);
        carte.appendChild(boutonNon);
        d.appendChild(carte);
        boutonOui.addEventListener("click", function () {
          repondreInvitation(inv.id, true, function (t) { message.textContent = t; });
        });
        boutonNon.addEventListener("click", function () {
          repondreInvitation(inv.id, false, function (t) { message.textContent = t; });
        });
      })(recues[i]);
    }
    return d;
  }

  function repondreInvitation(idInvitation, accepte, dire) {
    var pos = positionActuelle();
    dire(accepte ? "Tu tends la main..." : "Tu déclines poliment...");
    clientSupabase().then(function (client) {
      return client.rpc("repondre_invitation_alliance", {
        id_invitation: idInvitation,
        accepte: accepte,
        latitude: pos ? pos.lat : null,
        longitude: pos ? pos.lon : null
      });
    }).then(function (rep) {
      if (rep && rep.error) throw new Error((rep.error.code ? rep.error.code + " : " : "") + (rep.error.message || "rpc"));
      var verdict = rep && rep.data;
      if (verdict === "invitation_acceptee") {
        etatEnLigne.messageInvitation = "L'alliance t'ouvre ses rangs : tu entres compagnon, l'arbre se dessine.";
        charger();
      } else if (verdict === "invitation_refusee") {
        etatEnLigne.messageFondation = "L'invitation est déclinée : la Guilde n'en dit pas plus.";
        charger();
      } else if (verdict === "trop_loin") {
        dire("Trop loin : la main à la main se tend à 250 m au plus, rapproche-toi de ton invitant.");
      } else if (verdict === "trop_tot") {
        dire("Le pigeon voyageur n'est pas encore atterri : l'invitation s'ouvre à son arrivée.");
      } else if (verdict === "invitation_expiree") {
        dire("L'invitation a expiré entre-temps.");
      } else if (verdict === "deja_membre") {
        dire("Tu es déjà engagé dans une alliance.");
        charger();
      } else if (verdict === "pas_propose") {
        dire("L'invitation n'attend plus de réponse.");
      } else if (verdict === "pas_a_toi") {
        dire("Cette invitation ne t'est pas adressée.");
      } else if (verdict === "coordonnees_invalides") {
        dire("La position du moment reste muette : réactive-la, ou attends le pigeon.");
      } else if (verdict === "hors_session") {
        dire("Session refermée : reprends-la aux Comptes, puis reviens.");
      } else {
        dire("Le grand livre répond : " + verdict);
      }
    }).catch(function (e) {
      dire("Le grand livre reste fermé : " + expliquerGrandLivre(e) + ". La réponse attend.");
    });
  }

  // Charger : membre d'une alliance, l'arbre se remplit du registre
  // réel ; authentifié sans alliance, la fondation se propose ; sans
  // compte ou hors ligne, l'exemple reste en scène.
  function charger() {
    clientSupabase().then(function (client) {
      return client.rpc("mon_alliance");
    }).then(function (rep) {
      if (rep && rep.error) throw new Error("rpc");
      var a = rep && rep.data;
      // v0.2.97 : les invitations et les amis descendent AVANT le
      // rendu (le bloc Inviter et les invitations reçues s'appuient
      // dessus). Les invitations ne bloquent jamais : schéma non
      // recollé, le front vit sans (message affiché dans le bloc).
      clientSupabase().then(function (client) {
        return client.rpc("mes_invitations_alliance");
      }).then(function (rep2) {
        if (rep2 && rep2.error) throw new Error("rpc");
        etatEnLigne.invitations = rep2 && rep2.data ? rep2.data : null;
        return clientSupabase().then(function (client) {
          return client.rpc("mes_amis");   // v0.2.97 : le select des invités s'y puise
        });
      }).then(function (rep3) {
        etatEnLigne.amis = (rep3 && rep3.data && Array.isArray(rep3.data)) ? rep3.data : [];
      }).catch(function () {
        etatEnLigne.invitations = null;   // v0.2.97 : les invitations ne bloquent jamais
        etatEnLigne.amis = [];
      }).then(function () {
        if (!a) {
          etatEnLigne.alliance = null;
          var corps = $("corps-alliance");
          if (corps) rendreFondation(corps);
          majAvantPostesCarte(); // v0.2.93 : plus d'alliance, les campements lèvent le camp
          majFaisceauxEquipe(); // plus d'alliance, les faisceaux lèvent le camp
          return;
        }
        etatEnLigne.alliance = a;
        partageMort = false;   // v0.2.84 : l'alliance respire, la part cartographiée repart
        tirerAtlas();          // v0.2.85 : l'atlas des autres descend à son tour
        veillerAvantPoste();   // v0.2.86 : la couverture veille, un avant-poste proche à tout le monde
        majAvantPostesCarte(); // v0.2.93 : les campements ⛺ suivent la liste
        appliquerTriangulationsEquipe(a); // les cœurs validés rejoignent la carte, une fois
        majFaisceauxEquipe(); // les faisceaux vivants suivent la liste
        rendreAlliance(a);
      });
    }).catch(function () {
      remplir();
    });
  }

  // ---------- v0.2.77 : le Registre des Charges (design « Alliances vivantes », point (c)) ----------

  var CLE_CHARGES = "guilde-cartographes-charges-v1";
  var CHARGES_BASE = 2;   // v0.2.83 : chaque palier de renommée ouvre une place de Charge en plus

  // v0.2.83 : la place de Charges suit le NIVEAU de l'alliance (miroir
  // client du SQL niveau_alliance). Le niveau manque (exemple, données
  // anciennes) : il vaut 1.
  function chargesMax() {
    var a = etatEnLigne.alliance;
    var n = (a && a.niveau) ? a.niveau : 1;
    return CHARGES_BASE + Math.max(0, n - 1);
  }

  // La part de la récompense qui va à la CAISSE, par siège : plus le siège
  // est haut dans la hiérarchie, plus large va la Caisse (arbitré par
  // Benjamin le 2026-12-27 : « plus on monte dans la hiérarchie, moins on
  // gagne de florins proportionnellement » ; décalé le même jour en
  // v0.2.109 : « je suis grand maître et je touche 40 % des charges
  // alors que je devrais toucher 20 % et le reste aller à la guilde »,
  // toute l'échelle glisse d'un cran vers la Caisse).
  var PARTS_CAISSE = {
    compagnon: 40,
    eclaireur: 50, intendant: 50, marechal: 50,
    archiviste: 60, carto: 60, diplomate: 60, naturaliste: 60, ornitho: 60,
    tresorier: 70, chancelier: 70,
    gm: 80
  };

  // Les Charges de chaque siège : deux par siège au premier étage, chacune
  // branchée sur un moteur LOCAL déjà en jeu (les mêmes que les
  // commissions). Les moteurs qui n'existent pas encore (expéditions de
  // groupe, pactes territoriaux, nominations, achats collectifs, BirdNet)
  // attendront leurs briques : ici, pas de coquille vide, que du vrai.
  var CHARGES = {
    compagnon: [
      { id: "c_releve", nom: "Relevé d'alliance", texte: "Accomplis 3 commissions au nom de l'alliance.", cible: 3, source: "faites", montant: 90, xp: 30 },
      { id: "c_balise", nom: "Balisage de route", texte: "Pose 2 repères personnels sur la carte.", cible: 2, source: "marqueurs", montant: 60, xp: 20 }
    ],
    eclaireur: [
      { id: "e_vierge", nom: "Zone vierge", texte: "Dévoile 5 feuilles d'atlas.", cible: 5, source: "feuilles", montant: 100, xp: 30 },
      { id: "e_signal", nom: "Signalement", texte: "Ramasse 3 trouvailles sur les chemins.", cible: 3, source: "trouvailles", montant: 80, xp: 25 }
    ],
    intendant: [
      { id: "i_reserves", nom: "Les réserves", texte: "Verse 50 florins de dons à la Caisse commune.", cible: 50, source: "dons_florins", montant: 80, xp: 25 },
      { id: "i_sac", nom: "Plein sac", texte: "Réunis 2 objets dans ton sac.", cible: 2, source: "inventaire", montant: 60, xp: 20 }
    ],
    marechal: [
      { id: "m_defi", nom: "Défi des arpenteurs", texte: "Accomplis 4 commissions d'un trait.", cible: 4, source: "faites", montant: 120, xp: 40 },
      { id: "m_expedition", nom: "Petite expédition", texte: "Dévoile 6 feuilles d'atlas en marchant.", cible: 6, source: "feuilles", montant: 130, xp: 45 }
    ],
    archiviste: [
      { id: "a_cartotheque", nom: "La cartothèque", texte: "Dévoile 4 feuilles d'atlas.", cible: 4, source: "feuilles", montant: 100, xp: 30 },
      { id: "a_fiches", nom: "Registre des cartographes", texte: "Trouve 1 fiche de cartographe.", cible: 1, source: "fiches", montant: 80, xp: 25 }
    ],
    carto: [
      { id: "cc_mise", nom: "Mise au net", texte: "Ajuste 3 éléments mal posés de la carte.", cible: 3, source: "ajustements", montant: 110, xp: 35 },
      { id: "cc_tri", nom: "Triangulation d'équipe", texte: "Accomplis 2 commissions.", cible: 2, source: "faites", montant: 90, xp: 30 }
    ],
    diplomate: [
      { id: "d_pigeon", nom: "Pigeon inter-alliances", texte: "Envoie 2 pigeons voyageurs.", cible: 2, source: "pigeons", montant: 100, xp: 30 },
      { id: "d_parole", nom: "Porte-parole", texte: "Ajuste 2 éléments de la carte.", cible: 2, source: "ajustements", montant: 90, xp: 25 }
    ],
    tresorier: [
      { id: "t_comptes", nom: "Comptes justes", texte: "Verse 2 dons à la Caisse commune.", cible: 2, source: "dons_nombre", montant: 90, xp: 25 },
      { id: "t_appro", nom: "Approvisionnement", texte: "Verse 100 florins de dons (cumul).", cible: 100, source: "dons_florins", montant: 140, xp: 40 }
    ],
    chancelier: [
      { id: "ch_ordre", nom: "Bon ordre de marche", texte: "Accomplis 3 commissions.", cible: 3, source: "faites", montant: 100, xp: 30 },
      { id: "ch_noblesse", nom: "Noblesse de fonction", texte: "Verse 1 don à la Caisse commune.", cible: 1, source: "dons_nombre", montant: 70, xp: 20 }
    ],
    gm: [
      { id: "gm_grandeur", nom: "Grandeur de l'alliance", texte: "Verse 150 florins de dons à la Caisse (cumul).", cible: 150, source: "dons_florins", montant: 180, xp: 50 },
      { id: "gm_fondation", nom: "Fondation élargie", texte: "Accueille 1 nouveau membre dans l'alliance.", cible: 1, source: "membres", montant: 160, xp: 45 }
    ],
    naturaliste: [
      { id: "b_planches", nom: "Planches d'herbier", texte: "Identifie 2 plantes du Cabinet.", cible: 2, source: "referencements", montant: 100, xp: 30 },
      { id: "b_herbiervivant", nom: "Herbier vivant", texte: "Presse 1 planche dans l'herbier.", cible: 1, source: "planches", montant: 80, xp: 25 }
    ],
    ornitho: [
      { id: "o_airs", nom: "Le savoir des airs", texte: "Envoie 3 pigeons voyageurs.", cible: 3, source: "pigeons", montant: 110, xp: 30 },
      { id: "o_horizons", nom: "Regard aux horizons", texte: "Dévoile 4 feuilles d'atlas.", cible: 4, source: "feuilles", montant: 100, xp: 30 }
    ]
  };

  // Les sièges d'assistance portent les Charges de leur voie d'expertise.
  var SIEGES_ASSISTANTS = { herboriste: "naturaliste", phyto: "naturaliste", guetteur: "ornitho", compteur: "ornitho" };

  // Les voies d'expertise demandent un livre du récit (design, point (f) :
  // Botaniste au livre 2, Ornithologue au livre 3 ; au premier étage la
  // vérification reste locale, la base authentifiera plus tard).
  var PREREQUIS_LIVRE = { naturaliste: 2, ornitho: 3 };

  function etatCommissions() {
    try {
      if (window.Commissions && typeof window.Commissions.etatPourSauvegarde === "function") {
        return window.Commissions.etatPourSauvegarde() || {};
      }
    } catch (e) { /* sans le moteur, les compteurs liés restent à zéro */ }
    return {};
  }

  // Chaque source se lit dans l'état public du jeu, toujours défensivement :
  // le Registre ne doit jamais casser le volet si un moteur manque.
  function compterSource(source) {
    var etat = etatCommissions();
    if (source === "faites") return typeof etat.faites === "number" ? etat.faites : 0;
    if (source === "trouvailles") return (etat.trouvailles && Array.isArray(etat.trouvailles.ramassees)) ? etat.trouvailles.ramassees.length : 0;
    if (source === "inventaire") return Array.isArray(etat.inventaire) ? etat.inventaire.length : 0;
    if (source === "ajustements") return (etat.ajustements && typeof etat.ajustements === "object") ? Object.keys(etat.ajustements).length : 0;
    if (source === "fiches") return typeof etat.fiches === "number" ? etat.fiches : 0;
    if (source === "dons_florins") return etatCharges().donsFlorins;
    if (source === "dons_nombre") return etatCharges().donsNombre;
    if (source === "membres") return MEMBRES.length;
    try {
      if (source === "marqueurs") return (window.Core.data.marqueurs && Array.isArray(window.Core.data.marqueurs.liste)) ? window.Core.data.marqueurs.liste.length : 0;
      if (source === "feuilles") return Array.isArray(window.Core.data.feuilles) ? window.Core.data.feuilles.length : 0;
      if (source === "referencements") return (window.Core.data.naturaliste && typeof window.Core.data.naturaliste.referencements === "number") ? window.Core.data.naturaliste.referencements : 0;
      if (source === "planches") return (window.Core.data.naturaliste && Array.isArray(window.Core.data.naturaliste.herbier)) ? window.Core.data.naturaliste.herbier.length : 0;
      if (source === "pigeons") {
        if (window.VOLIERE && typeof window.VOLIERE.pigeons === "function") {
          var ps = window.VOLIERE.pigeons() || [];
          var n = 0;
          for (var i = 0; i < ps.length; i++) if (ps[i] && ps[i].sens === "envoye") n++;
          return n;
        }
      }
    } catch (e) { /* le jeu n'est pas encore ouvert : la source attend */ }
    return 0;
  }

  // L'état des Charges vit dans SON tiroir localStorage (module autonome) :
  // actives (avec la base de compte posée à la prise), reprises, et les
  // dons comptés depuis la v0.2.77 (branchés dans verser() au verdict
  // 'depose' : les dons d'avant ne se comptent pas, la Caisse non plus).
  function etatCharges() {
    var etat = { actives: [], reprises: {}, donsNombre: 0, donsFlorins: 0, primesDue: [] };
    try {
      var brut = localStorage.getItem(CLE_CHARGES);
      if (brut) {
        var lu = JSON.parse(brut);
        if (lu && typeof lu === "object") {
          if (Array.isArray(lu.actives)) etat.actives = lu.actives;
          if (lu.reprises && typeof lu.reprises === "object") etat.reprises = lu.reprises;
          if (typeof lu.donsNombre === "number") etat.donsNombre = lu.donsNombre;
          if (typeof lu.donsFlorins === "number") etat.donsFlorins = lu.donsFlorins;
          if (Array.isArray(lu.primesDue)) etat.primesDue = lu.primesDue;
        }
      }
    } catch (e) { /* Registre vierge : pas de Charges en cours */ }
    return etat;
  }

  function sauverEtatCharges(etat) {
    try { localStorage.setItem(CLE_CHARGES, JSON.stringify(etat)); } catch (e) { /* le Registre attend le stockage */ }
  }

  function compterDon(n) {
    var etat = etatCharges();
    etat.donsNombre += 1;
    etat.donsFlorins += n;
    sauverEtatCharges(etat);
  }

  function monRoleEffectif(a) {
    var r = (a && typeof a.mon_role === "string") ? a.mon_role : "compagnon";
    if (!ROLES[r]) r = "compagnon";
    if (SIEGES_ASSISTANTS[r]) r = SIEGES_ASSISTANTS[r];
    return r;
  }

  function chargeParId(id) {
    for (var role in CHARGES) {
      var liste = CHARGES[role];
      for (var i = 0; i < liste.length; i++) {
        if (liste[i].id === id) return { role: role, charge: liste[i] };
      }
    }
    return null;
  }

  function livreDuJoueur() {
    try {
      if (window.Core && window.Core.data && typeof window.Core.data.livre === "number") return window.Core.data.livre;
    } catch (e) {}
    return 1;
  }

  function prerequisTenu(role) {
    if (!PREREQUIS_LIVRE[role]) return true;
    return livreDuJoueur() >= PREREQUIS_LIVRE[role];
  }

  function prendreCharge(id) {
    var etat = etatCharges();
    if (etat.actives.length >= chargesMax()) return false;
    for (var i = 0; i < etat.actives.length; i++) {
      if (etat.actives[i].id === id) return false;
    }
    var trouve = chargeParId(id);
    if (!trouve) return false;
    etat.actives.push({ id: id, base: compterSource(trouve.charge.source), pris_le: Date.now() });
    sauverEtatCharges(etat);
    return true;
  }

  function abandonnerCharge(id) {
    var etat = etatCharges();
    var reste = [];
    for (var i = 0; i < etat.actives.length; i++) {
      if (etat.actives[i].id !== id) reste.push(etat.actives[i]);
    }
    etat.actives = reste;
    sauverEtatCharges(etat);
  }

  // La part Caisse d'une Charge : elle est frappée par la quête (elle ne
  // part jamais de la bourse du joueur), le RPC la porte à la Caisse et la
  // grave au journal au sens 'prime'. Si la Caisse est injoignable, la
  // prime reste due et se ressert à chaque passage au Registre.
  function verserPrime(montant, libelle, dire) {
    clientSupabase().then(function (client) {
      return client.rpc("verser_prime_charge", { montant: montant, libelle: libelle });
    }).then(function (rep) {
      if (rep && rep.error) throw new Error("rpc");
      var verdict = rep && rep.data;
      if (verdict === "prime_versee") {
        dire("La Caisse a reçu " + montant + " florins de prime : l'écriture est au journal.");
        charger();
      } else {
        garderPrimeDue(montant, libelle);
        dire("La Caisse refuse pour l'heure (" + verdict + ") : " + montant + " florins de prime attendent au Registre.");
      }
    }).catch(function () {
      garderPrimeDue(montant, libelle);
      dire("La Caisse est injoignable : " + montant + " florins de prime attendent au Registre, ils repartiront d'eux-mêmes.");
    });
  }

  function garderPrimeDue(montant, libelle) {
    var etat = etatCharges();
    etat.primesDue.push({ montant: montant, libelle: libelle });
    sauverEtatCharges(etat);
  }

  function resservirPrimesDue(dire) {
    var etat = etatCharges();
    if (!etat.primesDue.length) return;
    var premiere = etat.primesDue[0];
    var reste = etat.primesDue.slice(1);
    etat.primesDue = reste;
    sauverEtatCharges(etat);
    verserPrime(premiere.montant, premiere.libelle, dire);
  }

  // La réclamation : le compte est bon, la part joueur va à la bourse
  // locale et l'XP suit (moteurs locaux), la part Caisse part au RPC.
  function reclamerCharge(id, dire) {
    var trouve = chargeParId(id);
    if (!trouve) return;
    var charge = trouve.charge;
    var etat = etatCharges();
    var maLigne = null;
    for (var i = 0; i < etat.actives.length; i++) {
      if (etat.actives[i].id === id) maLigne = etat.actives[i];
    }
    if (!maLigne) return;
    var progres = compterSource(charge.source) - maLigne.base;
    if (progres < charge.cible) {
      dire("La Charge n'est pas remplie encore : " + Math.max(0, progres) + " sur " + charge.cible + ".");
      return;
    }
    var reste = [];
    for (var j = 0; j < etat.actives.length; j++) {
      if (etat.actives[j].id !== id) reste.push(etat.actives[j]);
    }
    etat.actives = reste;
    etat.reprises[id] = (etat.reprises[id] || 0) + 1;
    sauverEtatCharges(etat);
    var partCaisse = PARTS_CAISSE[trouve.role] || 40;
    var auJoueur = Math.floor(charge.montant * (100 - partCaisse) / 100);
    var aLaCaisse = charge.montant - auJoueur;
    try {
      if (window.Core && typeof window.Core.ajouterFlorins === "function") window.Core.ajouterFlorins(auJoueur);
      if (window.Core && typeof window.Core.ajouterXp === "function") window.Core.ajouterXp(charge.xp);
    } catch (e) { /* sans le jeu ouvert, la part locale attend */ }
    dire("Charge tenue : " + auJoueur + " florins pour ta bourse et " + charge.xp + " XP" +
      (aLaCaisse > 0 ? ", " + aLaCaisse + " florins pour la Caisse commune." : "."));
    if (aLaCaisse > 0) {
      verserPrime(aLaCaisse, charge.nom, dire);
    } else {
      charger();
    }
  }

  // Le bloc du volet : ton siège, tes Charges en cours, le catalogue de
  // ton siège, et la lecture des autres sièges (le Registre complet des
  // 12 rôles se voit, chacun ne prend que les siennes).
  function blocRegistre(a) {
    var d = document.createElement("details");
    d.id = "registre-charges";
    var s = document.createElement("summary");
    s.textContent = "Le Registre des Charges";
    d.appendChild(s);

    d.appendChild(paragraphe(
      "Chaque siège porte ses Charges, " + chargesMax() + " en cours au plus (une de plus par palier " +
      "de renommée), prises contre l'état de ta " +
      "carte (commissions, feuilles, repères, pigeons, herbier, dons...). La récompense se " +
      "partage entre ta bourse et la Caisse commune : plus le siège est haut, plus large " +
      "va la Caisse."
    ));

    var roleNu = (a && typeof a.mon_role === "string" && ROLES[a.mon_role]) ? a.mon_role : "compagnon";
    var role = monRoleEffectif(a);
    var etat = etatCharges();
    var message = document.createElement("p");

    // Le siège garde son titre propre : la voie d'expertise (le Naturaliste
    // pour l'Herboriste, l'Ornithologue pour le Guetteur) ne porte que les
    // Charges, pas le nom du siège.
    var siegeAffiche = ROLES[roleNu].titre +
      (roleNu !== role ? ", rattaché à la voie du " + ROLES[role].titre : "");
    var ligneSiege = paragraphe("Ton siège : " + siegeAffiche + ".");
    if (!prerequisTenu(role)) {
      ligneSiege.textContent = "Ton siège : " + siegeAffiche + ", mais il demande le livre " +
        PREREQUIS_LIVRE[role] + " : avance l'histoire pour en lever le sceau.";
    }
    d.appendChild(ligneSiege);
    d.appendChild(message);

    // Les Charges en cours
    if (etat.actives.length === 0) {
      d.appendChild(paragraphe(
        "Aucune Charge en cours : prends-en une (" + chargesMax() + " au plus), et le Registre comptera."
      ));
    } else {
      for (var i = 0; i < etat.actives.length; i++) {
        var active = etat.actives[i];
        var trouve = chargeParId(active.id);
        if (!trouve) continue;
        var charge = trouve.charge;
        var progres = Math.max(0, compterSource(charge.source) - active.base);
        var carte = document.createElement("div");
        carte.appendChild(paragraphe(
          "« " + charge.nom + " » : " + charge.texte + " " + Math.min(progres, charge.cible) + " / " + charge.cible +
          ". Prime : " + charge.montant + " fl (" + (100 - (PARTS_CAISSE[trouve.role] || 40)) + " % bourse, " +
          (PARTS_CAISSE[trouve.role] || 40) + " % Caisse) et " + charge.xp + " XP."
        ));
        var boutons = document.createElement("div");
        (function (activeRef) {
          var boutonPrendre = document.createElement("button");
          boutonPrendre.type = "button";
          boutonPrendre.className = "comptes-action";
          boutonPrendre.textContent = progres >= charge.cible ? "Réclamer la prime" : "Compter à nouveau";
          boutonPrendre.addEventListener("click", function () {
            var trouve2 = chargeParId(activeRef.id);
            if (!trouve2) return;
            var progres2 = Math.max(0, compterSource(trouve2.charge.source) - activeRef.base);
            if (progres2 >= trouve2.charge.cible) {
              reclamerCharge(activeRef.id, function (t) { message.textContent = t; });
            } else {
              message.textContent = "Le Registre recompte : " + progres2 + " sur " + trouve2.charge.cible + ".";
              if (etatEnLigne.alliance) rendreAlliance(etatEnLigne.alliance);
            }
          });
          var boutonQuitter = document.createElement("button");
          boutonQuitter.type = "button";
          boutonQuitter.className = "comptes-action";
          boutonQuitter.textContent = "Déposer la Charge";
          boutonQuitter.addEventListener("click", function () {
            abandonnerCharge(activeRef.id);
            message.textContent = "Charge déposée : le Registre n'en garde rancune.";
            if (etatEnLigne.alliance) rendreAlliance(etatEnLigne.alliance);
          });
          boutons.appendChild(boutonPrendre);
          boutons.appendChild(boutonQuitter);
        })(active);
        carte.appendChild(boutons);
        d.appendChild(carte);
      }
    }

    // Le catalogue de ton siège
    var liste = CHARGES[role] || [];
    for (var k = 0; k < liste.length; k++) {
      var deja = false;
      for (var m = 0; m < etat.actives.length; m++) {
        if (etat.actives[m].id === liste[k].id) deja = true;
      }
      if (deja) continue;
      var bouton = document.createElement("button");
      bouton.type = "button";
      bouton.className = "comptes-action";
      bouton.textContent = "Prendre : " + liste[k].nom;
      if (!prerequisTenu(role)) bouton.disabled = true;
      bouton.addEventListener("click", (function (id) {
        return function () {
          var prises = prendreCharge(id);
          if (prises) {
            message.textContent = "Charge prise : le Registre compte à partir de maintenant.";
          } else {
            message.textContent = "Le Registre n'ouvre que " + chargesMax() + " Charges à la fois.";
          }
          if (etatEnLigne.alliance) rendreAlliance(etatEnLigne.alliance);
        };
      })(liste[k].id));
      d.appendChild(bouton);
    }

    // La lecture des autres sièges : le Registre des 12 se lit en entier.
    var autres = document.createElement("details");
    var sAutres = document.createElement("summary");
    sAutres.textContent = "Les Charges des autres sièges";
    autres.appendChild(sAutres);
    var sieges = ORDRE_ARBRE.slice();
    sieges.push("compagnon");
    for (var w = 0; w < sieges.length; w++) {
      var rid = sieges[w];
      var effectif = SIEGES_ASSISTANTS[rid] || rid;
      var noms = [];
      var lautre = CHARGES[effectif] || [];
      for (var x = 0; x < lautre.length; x++) noms.push(lautre[x].nom);
      autres.appendChild(paragraphe(
        ROLES[rid].titre + (noms.length ? " : " + noms.join(", ") + "." : " : ses Charges attendent leur brique.")
      ));
    }
    d.appendChild(autres);

    // Les primes restées dues se resservent au passage
    d.addEventListener("toggle", function () {
      if (d.open) resservirPrimesDue(function (t) { message.textContent = t; });
    });

    // v0.2.95 : le rayon « Quêtes » de la roue arrive ici : le drapeau
    // posé par ouvrirRegistre() se consomme à la peinture du bloc (le
    // volet se rend après le retour du RPC, jamais avant).
    if (deplierRegistre) {
      deplierRegistre = false;
      d.open = true;
      try { d.scrollIntoView(); } catch (e) { /* le parchemin se suffit d'être ouvert */ }
    }

    return d;
  }

  // ---------- v0.2.79 : les nominations (design « Alliances vivantes », point (h)) ----------

  // Les sièges que chaque main peut proposer : le Grand Maître nomme
  // qui il veut (et transmet son titre), le Chancelier s'arrête sous
  // le rang de conseiller. Le serveur re-tranche à chaque appel : les
  // quotas (un Grand Maître, deux Chanceliers au plus, un seul
  // titulaire par siège de conseiller) vivent dans le schéma.
  function rolesNommables(monRole) {
    var tous = ["gm", "chancelier", "tresorier", "diplomate", "carto", "archiviste",
      "naturaliste", "ornitho", "marechal", "intendant", "eclaireur",
      "herboriste", "phyto", "guetteur", "compteur", "cartothequaire", "negociateur", "compagnon"];
    if (monRole === "gm") return tous;
    if (monRole === "chancelier") {
      return ["marechal", "intendant", "eclaireur",
        "herboriste", "phyto", "guetteur", "compteur", "compagnon"];
    }
    // v0.2.81 : chaque conseiller nomme (et rétrograde) ses
    // assistants, les sièges dont le sien est le parent dans l'arbre.
    // v0.2.114 : le Diplomate nomme le Négociateur de cartes,
    // l'Archiviste nomme le Cartothécaire.
    var siege = ROLES[monRole];
    if (siege && siege.etage === 2) {
      var assistants = [];
      for (var k in ROLES) {
        if (ROLES[k].parent === monRole) assistants.push(k);
      }
      assistants.push("compagnon");
      return assistants;
    }
    return [];
  }

  function blocNominations(a) {
    var d = document.createElement("details");
    d.id = "nominations-sieges";
    var s = document.createElement("summary");
    s.textContent = "Le grand livre des nominations";
    d.appendChild(s);

    d.appendChild(paragraphe(
      "Les sièges se nomment : le Grand Maître nomme qui il veut et peut transmettre " +
      "son titre (l'ancien rejoint le corps des Compagnons), le Chancelier nomme et " +
      "rétrograde sous le rang de conseiller, sans jamais toucher au Grand Maître, " +
      "et depuis la v0.2.81 chaque conseiller nomme et rétrograde ses assistants, " +
      "les sièges qui dépendent du sien dans l'arbre. " +
      "Un seul titulaire par siège de conseiller, deux Chanceliers au plus : la Cour " +
      "du serveur tranche toujours."
    ));
    var message = document.createElement("p");
    d.appendChild(message);

    var roleNu = (a && typeof a.mon_role === "string" && ROLES[a.mon_role]) ? a.mon_role : "compagnon";
    var nommables = rolesNommables(roleNu);
    var maSession = sessionComptes();
    var monId = maSession && maSession.user ? maSession.user.id : null;
    var membres = (a && Array.isArray(a.membres)) ? a.membres : [];

    if (nommables.length === 0) {
      d.appendChild(paragraphe(
        "Ton siège ne nomme pas : les nominations se lisent ici, elles se gravent plus haut."
      ));
    }
    for (var i = 0; i < membres.length; i++) {
      (function (m) {
        if (m.id === monId) return;
        if (nommables.length === 0) return;
        var carte = document.createElement("div");
        var titreActuel = ROLES[m.role] ? ROLES[m.role].titre : "Compagnon";
        carte.appendChild(paragraphe(m.pseudo + ", " + titreActuel + "."));
        var choix = document.createElement("select");
        choix.className = "comptes-champ";
        for (var r = 0; r < nommables.length; r++) {
          var rid = nommables[r];
          var opt = document.createElement("option");
          opt.value = rid;
          opt.textContent = ROLES[rid].titre +
            (rid === "gm" ? " (transmettre le titre)" : (rid === "compagnon" ? " (rétrograder)" : ""));
          choix.appendChild(opt);
        }
        var bouton = document.createElement("button");
        bouton.type = "button";
        bouton.className = "comptes-action";
        bouton.textContent = "Nommer";
        bouton.addEventListener("click", function () {
          message.textContent = "La Cour grave le sceau...";
          clientSupabase().then(function (c) {
            return c.rpc("nommer_membre", { membre: m.id, nouveau: choix.value });
          }).then(function (rep) {
            if (rep && rep.error) throw new Error((rep.error.code ? rep.error.code + " : " : "") + (rep.error.message || "rpc"));
            var verdict = rep && rep.data;
            if (verdict === "nomme") {
              message.textContent = m.pseudo + " est nommé au siège de " + ROLES[choix.value].titre + " : c'est à l'avant-poste qu'il l'acceptera.";
              charger();
            } else if (verdict === "retrograde") {
              message.textContent = m.pseudo + " redevient compagnon : l'annonce est épinglée au tableau de l'alliance.";
              charger();
            } else if (verdict === "siege_pris") {
              message.textContent = "Ce siège est déjà tenu : rétrograde son titulaire d'abord.";
            } else if (verdict === "interdit") {
              message.textContent = "La Cour refuse : ce siège dépasse ta main.";
            } else if (verdict === "deja") {
              message.textContent = m.pseudo + " tient déjà ce siège.";
            } else if (verdict === "soi_meme") {
              message.textContent = "On ne se nomme pas soi-même.";
            } else if (verdict === "hors_alliance") {
              message.textContent = "Cet arpenteur n'est plus de ton alliance.";
              charger();
            } else if (verdict === "pas_membre") {
              message.textContent = "Tu n'es plus inscrit dans cette alliance.";
              charger();
            } else if (verdict === "hors_session") {
              message.textContent = "Session refermée : reprends-la aux Comptes, puis reviens.";
            } else {
              message.textContent = "La Cour répond : " + verdict;
            }
            return null;
          }).catch(function (e) {
            message.textContent = "Le grand livre reste fermé : " + expliquerGrandLivre(e) + ". La nomination attend.";
          });
        });
        carte.appendChild(choix);
        carte.appendChild(bouton);
        d.appendChild(carte);
      })(membres[i]);
    }

    // Le journal de la Cour : les dix dernières nominations, hérité
    // de l'Archiviste, se lisent par tous.
    d.appendChild(paragraphe("Journal de la Cour :"));
    var journal = (a && Array.isArray(a.nominations)) ? a.nominations : [];
    if (journal.length === 0) {
      d.appendChild(paragraphe(
        "Aucune nomination encore : la Cour attend son premier sceau."
      ));
    } else {
      for (var j = 0; j < journal.length; j++) {
        var n = journal[j];
        var ancienTitre = ROLES[n.ancien] ? ROLES[n.ancien].titre : String(n.ancien);
        var nouveauTitre = ROLES[n.nouveau] ? ROLES[n.nouveau].titre : String(n.nouveau);
        d.appendChild(paragraphe(
          "« " + n.acteur + " » a nommé « " + n.membre + " » " + nouveauTitre +
          " (il tenait " + ancienTitre + "), le " +
          (n.quand ? new Date(n.quand * 1000).toLocaleDateString("fr-FR") : "—") + "."
        ));
      }
    }
    return d;
  }

  // ---------- v0.2.81 : les demandes de siège ----------

  // Les demandes de poste : un Compagnon demande un siège, la main
  // qui peut nommer à ce siège l'accepte ou la refuse. Une seule
  // demande en attente par arpenteur, le retrait se peut, et
  // l'acceptation repasse par la Cour (nommer_membre) : le client ne
  // fait que porter la demande et les verdicts du serveur.
  function blocDemandes(a) {
    var d = document.createElement("details");
    d.id = "demandes-sieges";
    var s = document.createElement("summary");
    s.textContent = "Les demandes de siège";
    d.appendChild(s);

    d.appendChild(paragraphe(
      "Un Compagnon peut demander un siège : la main qui peut le nommer " +
      "l'accepte ou la refuse ici. Une seule demande en attente à la fois, " +
      "une nouvelle chasse l'ancienne, et l'acceptation repasse par la " +
      "Cour : quotas et droits du serveur, comme toujours."
    ));
    var message = document.createElement("p");
    d.appendChild(message);

    var roleNu = (a && typeof a.mon_role === "string" && ROLES[a.mon_role]) ? a.mon_role : "compagnon";
    var nommables = rolesNommables(roleNu);
    var maSession = sessionComptes();
    var monId = maSession && maSession.user ? maSession.user.id : null;
    var demandes = (a && Array.isArray(a.demandes)) ? a.demandes : [];

    // Le Compagnon demande un siège, jamais celui du Grand Maître :
    // le titre se transmet, il ne se demande pas.
    if (roleNu === "compagnon") {
      var carteDemande = document.createElement("div");
      carteDemande.appendChild(paragraphe("Demander un siège :"));
      var choixSiege = document.createElement("select");
      choixSiege.className = "comptes-champ";
      for (var k in ROLES) {
        if (k === "gm" || k === "compagnon") continue;
        var opt = document.createElement("option");
        opt.value = k;
        opt.textContent = ROLES[k].titre;
        choixSiege.appendChild(opt);
      }
      var boutonDemande = document.createElement("button");
      boutonDemande.type = "button";
      boutonDemande.className = "comptes-action";
      boutonDemande.textContent = "Demander le siège";
      boutonDemande.addEventListener("click", function () {
        message.textContent = "La demande s'envole vers la Cour...";
        clientSupabase().then(function (c) {
          return c.rpc("demander_siege", { siege: choixSiege.value });
        }).then(function (rep) {
          if (rep && rep.error) throw new Error("rpc");
          var verdict = rep && rep.data;
          if (verdict === "demandee") {
            message.textContent = "Ta demande pour le siège de " + ROLES[choixSiege.value].titre + " attend la main qui le nomme.";
            charger();
          } else if (verdict === "siege_inconnu") {
            message.textContent = "Ce siège ne se demande pas.";
          } else if (verdict === "pas_compagnon") {
            message.textContent = "Seul un Compagnon demande : les sièges se donnent, ils ne se prennent pas.";
            charger();
          } else if (verdict === "hors_alliance") {
            message.textContent = "Tu n'es plus inscrit dans cette alliance.";
            charger();
          } else if (verdict === "hors_session") {
            message.textContent = "Session refermée : reprends-la aux Comptes, puis reviens.";
          } else {
            message.textContent = "La Cour répond : " + verdict;
          }
          return null;
        }).catch(function () {
          message.textContent = "La demande attend (réseau ou clé) : retente.";
        });
      });
      carteDemande.appendChild(choixSiege);
      carteDemande.appendChild(boutonDemande);
      d.appendChild(carteDemande);
    }

    d.appendChild(paragraphe("Demandes en attente :"));
    if (demandes.length === 0) {
      d.appendChild(paragraphe("Aucune demande en attente : les sièges se murmurent."));
    }
    for (var i = 0; i < demandes.length; i++) {
      (function (dem) {
        var carte = document.createElement("div");
        var titreSiege = ROLES[dem.siege] ? ROLES[dem.siege].titre : String(dem.siege);
        carte.appendChild(paragraphe(
          "« " + dem.pseudo + " » demande le siège de " + titreSiege +
          (dem.quand ? ", le " + new Date(dem.quand * 1000).toLocaleDateString("fr-FR") : "") + "."
        ));
        if (dem.demandeur === monId) {
          // sa propre demande se retire, elle ne se tranche pas.
          var boutonRetirer = document.createElement("button");
          boutonRetirer.type = "button";
          boutonRetirer.className = "comptes-action";
          boutonRetirer.textContent = "Retirer ma demande";
          boutonRetirer.addEventListener("click", function () {
            message.textContent = "La demande retourne au silence...";
            clientSupabase().then(function (c) {
              return c.rpc("retirer_demande", {});
            }).then(function (rep) {
              if (rep && rep.error) throw new Error("rpc");
              message.textContent = "Ta demande est retirée.";
              charger();
              return null;
            }).catch(function () {
              message.textContent = "Le retrait attend (réseau ou clé) : retente.";
            });
          });
          carte.appendChild(boutonRetirer);
        } else if (nommables.indexOf(dem.siege) !== -1) {
          // la main qui peut nommer à ce siège tranche.
          var boutonAccepter = document.createElement("button");
          boutonAccepter.type = "button";
          boutonAccepter.className = "comptes-action";
          boutonAccepter.textContent = "Accepter";
          boutonAccepter.addEventListener("click", function () {
            message.textContent = "La Cour pèse la demande...";
            clientSupabase().then(function (c) {
              return c.rpc("trancher_demande", { demande: dem.id, accepte: true });
            }).then(function (rep) {
              if (rep && rep.error) throw new Error("rpc");
              var verdict = rep && rep.data;
              if (verdict === "accepte") {
                message.textContent = "La Cour l'entend : « " + dem.pseudo + " » prendra le siège de " + titreSiege + " à l'avant-poste.";
                charger();
              } else if (verdict === "deja") {
                message.textContent = "Cette demande est déjà tranchée.";
                charger();
              } else if (verdict === "siege_pris") {
                message.textContent = "Ce siège est déjà tenu : rétrograde son titulaire d'abord.";
              } else if (verdict === "interdit") {
                message.textContent = "La Cour refuse : ce siège dépasse ta main.";
              } else if (verdict === "inconnu") {
                message.textContent = "Cette demande n'est plus sur la table.";
                charger();
              } else if (verdict === "hors_session") {
                message.textContent = "Session refermée : reprends-la aux Comptes, puis reviens.";
              } else {
                message.textContent = "La Cour répond : " + verdict;
              }
              return null;
            }).catch(function () {
              message.textContent = "La Cour reste fermée (réseau ou clé) : la demande attend.";
            });
          });
          var boutonRefuser = document.createElement("button");
          boutonRefuser.type = "button";
          boutonRefuser.className = "comptes-action";
          boutonRefuser.textContent = "Refuser";
          boutonRefuser.addEventListener("click", function () {
            message.textContent = "La Cour pèse la demande...";
            clientSupabase().then(function (c) {
              return c.rpc("trancher_demande", { demande: dem.id, accepte: false });
            }).then(function (rep) {
              if (rep && rep.error) throw new Error("rpc");
              var verdict = rep && rep.data;
              if (verdict === "refuse") {
                message.textContent = "La Cour refuse : la demande de « " + dem.pseudo + " » retourne au silence.";
                charger();
              } else if (verdict === "deja") {
                message.textContent = "Cette demande est déjà tranchée.";
                charger();
              } else if (verdict === "interdit") {
                message.textContent = "La Cour refuse : ce siège dépasse ta main.";
              } else {
                message.textContent = "La Cour répond : " + verdict;
              }
              return null;
            }).catch(function () {
              message.textContent = "La Cour reste fermée (réseau ou clé) : la demande attend.";
            });
          });
          carte.appendChild(boutonAccepter);
          carte.appendChild(boutonRefuser);
        }
        d.appendChild(carte);
      })(demandes[i]);
    }
    return d;
  }

  // ---------- v0.2.74 : le Comptoir de la Caisse commune ----------

  // ---------- v0.2.114 : la Cartothèque de l'alliance ----------

  var CARTE_TAILLE_MAX = 2 * 1024 * 1024;  // miroir client : le bucket garde 2 Mo par feuille
  var CARTES_CAP = 20;                     // miroir client du cap serveur : 20 cartes vivantes

  function urlCarte(fichier) {
    return SUPABASE_URL + "/storage/v1/object/public/cartes/" + String(fichier);
  }

  function vignetteCarte(c) {
    var pal = palette();
    var img = document.createElement("img");
    img.src = urlCarte(c.fichier);
    img.alt = c.titre || "feuille";
    img.style.maxWidth = "240px";
    img.style.maxHeight = "140px";
    img.style.border = "1px solid " + pal.encre;
    img.style.margin = "4px 0";
    return img;
  }

  function quandCarte(c) {
    return c.proposee_le ? new Date(c.proposee_le * 1000).toLocaleDateString("fr-FR") : "—";
  }

  // Le bloc du volet : les propositions des membres attendent la main
  // de l'Archiviste ou du Cartothécaire ; la galerie expose les
  // feuilles acceptées ; le Négociateur FIXE le prix, le Diplomate
  // met en vente et achète au Marché ; les trophées racontent les
  // cartes achetées chez les autres alliances.
  function blocCartotheque(a) {
    var d = document.createElement("details");
    d.id = "cartotheque-alliance";
    var s = document.createElement("summary");
    s.textContent = "La Cartothèque de l'alliance";
    d.appendChild(s);
    var message = document.createElement("p");
    d.appendChild(message);

    var roleNu = (a && typeof a.mon_role === "string" && ROLES[a.mon_role]) ? a.mon_role : "compagnon";
    var mainsExposition = ["archiviste", "cartothequaire", "gm"];
    var mainsPrix = ["negociateur", "gm"];
    var mainsVente = ["diplomate", "gm"];
    var monId = (a && typeof a.id === "number") ? a.id : null;
    var caisse = (a && typeof a.tresorerie === "number") ? a.tresorerie : 0;
    var cartes = (a && Array.isArray(a.cartes)) ? a.cartes : [];
    var marche = (a && Array.isArray(a.marche_cartes)) ? a.marche_cartes : [];
    var propositions = [], galerie = [], trophees = [], vendues = [];
    for (var i = 0; i < cartes.length; i++) {
      var c = cartes[i];
      if (c.vendue_a) {
        if (monId !== null && c.vendue_a === monId) trophees.push(c);
        else vendues.push(c);
      } else if (c.exposee) galerie.push(c);
      else propositions.push(c);
    }

    d.appendChild(paragraphe(
      "Les feuilles gravées par les membres se proposent ici : " +
      "l'Archiviste et le Cartothécaire les exposent dans la galerie, " +
      "ou les écartent. Le Négociateur FIXE le prix de vente (1 à " +
      "10 000 florins), le Diplomate met en vente et vend de Caisse " +
      "à Caisse : l'alliance acheteuse expose la carte comme un trophée."
    ));

    function demander(rpc, args, apres) {
      message.textContent = "La Cartothèque délibère...";
      clientSupabase().then(function (client) {
        return client.rpc(rpc, args);
      }).then(function (rep) {
        if (rep && rep.error) throw new Error("rpc");
        apres(rep && rep.data);
        return null;
      })["catch"](function (e) {
        message.textContent = "La Cartothèque attend (" + expliquerGrandLivre(e) + ").";
      });
    }

    function rafraichir(verdict) {
      message.textContent = verdict;
      charger();
    }

    // Les propositions : la main de l'exposition tranche.
    d.appendChild(paragraphe("Les propositions des membres :"));
    if (propositions.length === 0) {
      d.appendChild(paragraphe("Aucune proposition en attente : grave une feuille au bouton 🖼 Cartothèque."));
    }
    for (var p = 0; p < propositions.length; p++) {
      (function (prop) {
        var carte = document.createElement("div");
        carte.appendChild(vignetteCarte(prop));
        var texte = "« " + (prop.titre || "feuille") + " » par " + (prop.createur || "un arpenteur") +
          ", le " + quandCarte(prop) + ".";
        if (mainsExposition.indexOf(roleNu) === -1) {
          carte.appendChild(paragraphe(texte + " Elle attend l'Archiviste ou le Cartothécaire."));
        } else {
          carte.appendChild(paragraphe(texte));
          var boutonExposer = document.createElement("button");
          boutonExposer.type = "button";
          boutonExposer.className = "comptes-action";
          boutonExposer.textContent = "Exposer";
          boutonExposer.addEventListener("click", function () {
            demander("exposer_carte", { carte: prop.id }, rafraichir);
          });
          carte.appendChild(boutonExposer);
          var boutonEcarter = document.createElement("button");
          boutonEcarter.type = "button";
          boutonEcarter.className = "comptes-action";
          boutonEcarter.textContent = "Écarter";
          boutonEcarter.addEventListener("click", function () {
            demander("retirer_carte", { carte: prop.id }, rafraichir);
          });
          carte.appendChild(boutonEcarter);
        }
        d.appendChild(carte);
      })(propositions[p]);
    }

    // La galerie : les feuilles exposées, leur prix, la vente.
    d.appendChild(paragraphe("La galerie de l'alliance :"));
    if (galerie.length === 0) {
      d.appendChild(paragraphe("La galerie attend sa première feuille exposée."));
    }
    for (var g = 0; g < galerie.length; g++) {
      (function (feuille) {
        var carte = document.createElement("div");
        carte.appendChild(vignetteCarte(feuille));
        var ligne = "« " + (feuille.titre || "feuille") + " » par " + (feuille.createur || "un arpenteur") +
          ", le " + quandCarte(feuille) + "." +
          (typeof feuille.prix === "number" ? " Prix fixé : " + feuille.prix + " florins." : " Pas de prix encore.") +
          (feuille.en_vente ? " En vente au Marché." : "");
        carte.appendChild(paragraphe(ligne));
        if (mainsPrix.indexOf(roleNu) !== -1) {
          var boutonPrix = document.createElement("button");
          boutonPrix.type = "button";
          boutonPrix.className = "comptes-action";
          boutonPrix.textContent = "Fixer le prix";
          boutonPrix.addEventListener("click", function () {
            var demande = null;
            try { demande = window.prompt("Prix de vente de la feuille (1 à 10 000 florins) :", String(feuille.prix || "")); } catch (err) { demande = null; }
            if (demande === null) return;
            var n = parseInt(String(demande).trim(), 10);
            if (!isFinite(n) || Math.floor(n) !== n || n < 1 || n > 10000) {
              message.textContent = "Le prix se compte de 1 à 10 000 florins.";
              return;
            }
            demander("fixer_prix_carte", { carte: feuille.id, prix: n }, rafraichir);
          });
          carte.appendChild(boutonPrix);
        }
        if (mainsVente.indexOf(roleNu) !== -1) {
          var boutonVente = document.createElement("button");
          boutonVente.type = "button";
          boutonVente.className = "comptes-action";
          boutonVente.textContent = feuille.en_vente ? "Retirer de la vente" : "Mettre en vente";
          boutonVente.addEventListener("click", function () {
            demander("mettre_en_vente", { carte: feuille.id, vendre: !feuille.en_vente }, rafraichir);
          });
          carte.appendChild(boutonVente);
        }
        if (mainsExposition.indexOf(roleNu) !== -1) {
          var boutonRetirer = document.createElement("button");
          boutonRetirer.type = "button";
          boutonRetirer.className = "comptes-action";
          boutonRetirer.textContent = "Retirer de la galerie";
          boutonRetirer.addEventListener("click", function () {
            demander("retirer_carte", { carte: feuille.id }, rafraichir);
          });
          carte.appendChild(boutonRetirer);
        }
        d.appendChild(carte);
      })(galerie[g]);
    }

    if (vendues.length > 0) {
      var recit = [];
      for (var v = 0; v < vendues.length; v++) {
        recit.push("« " + (vendues[v].titre || "feuille") + " » à " + (vendues[v].acheteuse || "une autre alliance"));
      }
      d.appendChild(paragraphe("Feuilles vendues : " + recit.join(", ") + "."));
    }

    // Les trophées : les cartes achetées chez les autres alliances.
    d.appendChild(paragraphe("Les trophées de l'alliance :"));
    if (trophees.length === 0) {
      d.appendChild(paragraphe("Aucune carte achetée : le Diplomate peut en dénicher au Marché des cartes."));
    }
    for (var t = 0; t < trophees.length; t++) {
      (function (trophee) {
        var carte = document.createElement("div");
        carte.appendChild(vignetteCarte(trophee));
        carte.appendChild(paragraphe(
          "« " + (trophee.titre || "feuille") + " » par " + (trophee.createur || "un arpenteur") +
          " de " + (trophee.vendeuse || "une autre alliance") + ", le " + quandCarte(trophee) + "."
        ));
        d.appendChild(carte);
      })(trophees[t]);
    }

    // Le Marché : les cartes en vente chez les autres alliances.
    d.appendChild(paragraphe("Le Marché des cartes :"));
    if (marche.length === 0) {
      d.appendChild(paragraphe("Aucune carte en vente chez les autres alliances pour l'heure."));
    }
    for (var m = 0; m < marche.length; m++) {
      (function (vente) {
        var carte = document.createElement("div");
        carte.appendChild(vignetteCarte(vente));
        carte.appendChild(paragraphe(
          "« " + (vente.titre || "feuille") + " » par " + (vente.createur || "un arpenteur") +
          " de " + (vente.vendeuse || "une autre alliance") + " : " + vente.prix + " florins."
        ));
        if (mainsVente.indexOf(roleNu) !== -1) {
          var boutonAcheter = document.createElement("button");
          boutonAcheter.type = "button";
          boutonAcheter.className = "comptes-action";
          boutonAcheter.textContent = "Acheter (" + vente.prix + " fl)";
          boutonAcheter.addEventListener("click", function () {
            var oui = false;
            try { oui = window.confirm("La Caisse paiera " + vente.prix + " florins (elle tient " + caisse + "). Acheter la carte ?"); } catch (err) { oui = false; }
            if (!oui) return;
            demander("acheter_carte", { carte: vente.id }, rafraichir);
          });
          carte.appendChild(boutonAcheter);
        }
        d.appendChild(carte);
      })(marche[m]);
    }

    return d;
  }

  // Le dépôt public : le bouton 🖼 de script.js vient de graver le
  // PNG, la feuille part au bucket « cartes » (chemin
  // cartes/<alliance>/<horodatage>.png, 2 Mo au plus) puis le RPC
  // proposer_carte grave la proposition. Le volet décide ensuite.
  function proposerCarte(blob, titre) {
    return new Promise(function (resoudre, rejeter) {
      if (!blob || typeof blob.size !== "number" || blob.size < 1) {
        rejeter(new Error("feuille_vide"));
        return;
      }
      if (blob.size > CARTE_TAILLE_MAX) {
        rejeter(new Error("trop_lourde"));
        return;
      }
      clientSupabase().then(function (client) {
        var al = etatEnLigne.alliance;
        if (!al || typeof al.id !== "number") throw new Error("pas_alliance");
        var chemin = "cartes/" + al.id + "/" + String(Date.now()) + "-" +
          String(Math.floor(Math.random() * 1000000000)) + ".png";
        return client.storage.from("cartes").upload(chemin, blob, {
          contentType: "image/png",
          upsert: false
        }).then(function (rep) {
          if (rep && rep.error) throw new Error("depot");
          return client.rpc("proposer_carte", { titre: titre, fichier: chemin });
        });
      }).then(function (rep) {
        if (rep && rep.error) throw new Error("rpc");
        resoudre(rep && rep.data);
      })["catch"](rejeter);
    });
  }

  var DON_MAX = 1000;   // v0.2.77 : baissé de 10 000 à 1 000 (arbitré par Benjamin) : la main large, sans vider la bourse

  // Le Comptoir : la Caisse de l'alliance, ses dons volontaires et le
  // journal des écritures. Jamais de retrait personnel : l'alliance
  // n'est pas une banque, un membre qui part ne récupère rien.
  function blocComptoir(a) {
    var d = document.createElement("details");
    var s = document.createElement("summary");
    s.textContent = "Le Comptoir de la Caisse commune";
    d.appendChild(s);

    var caisse = (a && typeof a.tresorerie === "number") ? a.tresorerie : 0;
    d.appendChild(paragraphe(
      "La Caisse porte " + caisse + " florins. Elle se remplit par les dons " +
      "volontaires, la part des Charges et la cartographie des membres " +
      "(un demi-florin par feuille posée, versé par florins entiers) : pas de " +
      "cotisation obligatoire, et jamais de retrait personnel, l'alliance n'est pas " +
      "une banque, un membre qui part ne récupère rien."
    ));

    var carte = document.createElement("div");
    var champDon = document.createElement("input");
    champDon.type = "number";
    champDon.className = "comptes-champ";
    champDon.placeholder = "Montant du don (1 à " + DON_MAX + " florins)";
    champDon.min = "1";
    champDon.max = String(DON_MAX);
    var boutonDon = document.createElement("button");
    boutonDon.type = "button";
    boutonDon.className = "comptes-action";
    boutonDon.textContent = "Verser à la Caisse";
    var messageDon = document.createElement("p");
    var bourse = bourseLocale();
    if (bourse == null) {
      messageDon.textContent = "La Guilde ne voit pas ta bourse : ouvre le jeu, puis reviens.";
    } else {
      messageDon.textContent = "Ta bourse : " + bourse + " florins.";
    }
    carte.appendChild(champDon);
    carte.appendChild(boutonDon);
    carte.appendChild(messageDon);
    d.appendChild(carte);

    boutonDon.addEventListener("click", function () {
      verser(champDon.value, function (t) { messageDon.textContent = t; });
    });

    // Le journal des écritures : l'Archiviste le tiendra, il se lit déjà.
    d.appendChild(paragraphe("Journal des écritures :"));
    var ecritures = (a && Array.isArray(a.ecritures)) ? a.ecritures : [];
    if (ecritures.length === 0) {
      d.appendChild(paragraphe("Aucune écriture encore : la Caisse attend son premier don."));
    } else {
      for (var i = 0; i < ecritures.length; i++) {
        var e = ecritures[i];
        var quand = e.quand ? new Date(e.quand * 1000).toLocaleDateString("fr-FR") : "—";
        d.appendChild(paragraphe(quand + " : " + e.pseudo + " a versé " + e.montant +
          " florins" + (e.libelle ? " (" + e.libelle + ")" : "") + "."));
      }
    }
    return d;
  }

  // Verser à la Caisse : le don part de la bourse LOCALE, il ne touche
  // le serveur que par le RPC, qui l'inscrit à la Caisse et au journal.
  // Le débit local ne suit que le verdict 'depose'.
  function verser(montant, dire) {
    var n = parseInt(String(montant || "").trim(), 10);
    if (!isFinite(n) || Math.floor(n) !== n || n < 1 || n > DON_MAX) {
      dire("Le don compte de 1 à " + DON_MAX + " florins.");
      return;
    }
    var bourse = bourseLocale();
    if (bourse == null) {
      dire("La Guilde ne voit pas ta bourse : ouvre le jeu, puis reviens.");
      return;
    }
    if (bourse < n) {
      dire("Ta bourse est trop légère : il te faut " + n + " florins, tu en as " + bourse + ".");
      return;
    }
    dire("La Caisse compte ton offrande...");
    clientSupabase().then(function (client) {
      return client.rpc("deposer_a_la_caisse", { montant: n });
    }).then(function (rep) {
      if (rep && rep.error) throw new Error("rpc");
      var verdict = rep && rep.data;
      if (verdict === "depose") {
        compterDon(n); // v0.2.77 : le Registre des Charges compte les dons pour l'Intendant, le Trésorier et le Grand Maître
        if (debiterLocal(n)) {
          dire(n + " florins déposés à la Caisse commune : le journal en garde l'écriture.");
        } else {
          dire(n + " florins déposés à la Caisse commune.");
        }
        charger();
      } else if (verdict === "pas_membre") {
        dire("Tu n'es plus inscrit dans cette alliance.");
        charger();
      } else if (verdict === "montant_invalide") {
        dire("Le don compte de 1 à " + DON_MAX + " florins.");
      } else if (verdict === "hors_session") {
        dire("Session refermée : reprends-la aux Comptes, puis reviens.");
      } else {
        dire("Le Comptoir répond : " + verdict);
      }
    }).catch(function () {
      dire("Le Comptoir reste fermé (réseau ou clé) : le don attend.");
    });
  }

  // ---------- v0.2.83 : la renommée, les niveaux et la Boutique (design « Alliances vivantes », point (d)) ----------

  var RENOMMEE_PAR_CHARGE = 10;   // miroir client du SQL verser_prime_charge
  var PALIERS_RENOMMEE = [100, 300, 700, 1500];   // miroir client du SQL niveau_alliance
  var PRIME_MEMBRE_MAX = 1000;   // miroir client du SQL verser_prime_membre

  // Le catalogue de la Boutique : MIROIR CLIENT du catalogue gravé côté
  // serveur dans acheter_ornement (le serveur reste seul juge des prix,
  // le client n'affiche que l'étal).
  var ORNEMENTS_BOUTIQUE = [
    { id: "lauriers", nom: "Lauriers de la Guilde", emoji: "🌿", prix: 250 },
    { id: "etoile", nom: "Étoile du Méridien", emoji: "⭐", prix: 500 },
    { id: "rose", nom: "Rose des vents d'or", emoji: "🧭", prix: 1000 },
    { id: "couronne", nom: "Couronne du Grand Maître", emoji: "👑", prix: 2500 }
  ];

  // Les ornements GAGNÉS par les paliers de renommée (niveaux 2 et 4) :
  // déduits du niveau côté client, rien à graver. Les niveaux 3 et 5
  // améliorent le SCEAU (voir sceauSVG), pas la banderole.
  var ORNEMENTS_PALIER = [
    { niveau: 2, nom: "Gonfanon du Méridien", emoji: "🏳" },
    { niveau: 4, nom: "Banderole d'or", emoji: "🎗" }
  ];

  // La Boutique de l'Alliance : ornements de banderole achetés à la
  // CAISSE (le sceau du Grand Maître ou du Chancelier les veut, le
  // Trésorier reçoit accord_requis : simplification arbitrée, pas de
  // workflow d'approbation) et PRIMES aux membres (Grand Maître ou
  // Chancelier jusqu'à 1000 florins, Trésorier jusqu'à 100, jamais à
  // soi-même) : la prime se RÉCLAME, et c'est le verdict « prise » du
  // serveur qui crédite la bourse LOCALE, même patron que le colis du
  // pigeon (jamais d'écriture client avant le verdict).
  function blocBoutique(a) {
    var d = document.createElement("details");
    d.id = "boutique-alliance";
    var s = document.createElement("summary");
    s.textContent = "La Boutique de l'Alliance";
    d.appendChild(s);

    d.appendChild(paragraphe(
      "La Caisse pare l'alliance : les ornements de banderole s'achètent sur ses " +
      "florins (l'achat demande le sceau du Grand Maître ou du Chancelier), et les " +
      "primes récompensent un membre, qui vient la réclamer ici : elle rejoint sa bourse."
    ));

    var role = (a && typeof a.mon_role === "string" && ROLES[a.mon_role]) ? a.mon_role : "compagnon";
    var peutAcheter = (role === "gm" || role === "chancelier");
    var possedes = (a && Array.isArray(a.ornements)) ? a.ornements : [];

    // L'étal des ornements : au fronton si possédé, bouton d'achat sinon.
    d.appendChild(paragraphe("Ornements de banderole :"));
    for (var i = 0; i < ORNEMENTS_BOUTIQUE.length; i++) {
      (function (art) {
        var ligne = document.createElement("div");
        ligne.className = "boutique-ligne";
        var enStock = possedes.indexOf(art.id) >= 0;
        var etiquette = document.createElement("span");
        etiquette.textContent = art.emoji + " " + art.nom + " (" + art.prix +
          " florins)" + (enStock ? " : au fronton" : "");
        ligne.appendChild(etiquette);
        if (!enStock && peutAcheter) {
          var bouton = document.createElement("button");
          bouton.type = "button";
          bouton.className = "comptes-action";
          bouton.textContent = "Acheter pour la Caisse";
          var messageAchat = document.createElement("p");
          ligne.appendChild(bouton);
          ligne.appendChild(messageAchat);
          bouton.addEventListener("click", function () {
            messageAchat.textContent = "La Boutique grave l'ornement...";
            clientSupabase().then(function (client) {
              return client.rpc("acheter_ornement", { ornement: art.id });
            }).then(function (rep) {
              if (rep && rep.error) throw new Error("rpc");
              var verdict = rep && rep.data;
              if (verdict === "ornement_achete") {
                messageAchat.textContent = "L'ornement rejoint le fronton : " + art.prix + " florins pris à la Caisse.";
              } else if (verdict === "deja_achete") {
                messageAchat.textContent = "Cet ornement pare déjà le fronton.";
              } else if (verdict === "caisse_insuffisante") {
                messageAchat.textContent = "La Caisse est trop légère : il lui faut " + art.prix + " florins.";
              } else if (verdict === "accord_requis") {
                messageAchat.textContent = "L'achat demande le sceau du Grand Maître ou du Chancelier.";
              } else if (verdict === "article_inconnu") {
                messageAchat.textContent = "La Boutique ne connaît pas cet ornement.";
              } else if (verdict === "pas_membre") {
                messageAchat.textContent = "Tu n'es plus inscrit dans cette alliance.";
              } else if (verdict === "hors_session") {
                messageAchat.textContent = "Session refermée : reprends-la aux Comptes, puis reviens.";
              } else {
                messageAchat.textContent = "La Boutique répond : " + verdict;
              }
              charger();
            }).catch(function () {
              messageAchat.textContent = "La Boutique reste fermée (réseau ou clé) : l'ornement attend.";
            });
          });
        } else if (!enStock) {
          ligne.appendChild(paragraphe("(achat au sceau du Grand Maître ou du Chancelier)"));
        }
        d.appendChild(ligne);
      })(ORNEMENTS_BOUTIQUE[i]);
    }

    // Les primes aux membres : Grand Maître ou Chancelier jusqu'à 1000
    // florins, Trésorier jusqu'à 100 (le serveur tranchera pareil).
    var rolesPrime = (role === "gm" || role === "chancelier" || role === "tresorier");
    d.appendChild(paragraphe(
      "Primes aux membres :" +
      (rolesPrime ? "" : " (le versement demande le sceau du Grand Maître, du Chancelier ou du Trésorier)")
    ));
    if (rolesPrime) {
      var maSession = sessionComptes();
      var monId = maSession && maSession.user ? maSession.user.id : null;
      var liste = (a && Array.isArray(a.membres)) ? a.membres : [];
      var candidats = [];
      for (var j = 0; j < liste.length; j++) {
        if (liste[j].id !== monId) candidats.push(liste[j]);
      }
      if (candidats.length === 0) {
        d.appendChild(paragraphe("Aucun autre membre à récompenser pour l'heure."));
      } else {
        var carte = document.createElement("div");
        var champQui = document.createElement("select");
        champQui.className = "comptes-champ";
        for (var k = 0; k < candidats.length; k++) {
          (function (m) {
            var option = document.createElement("option");
            option.value = m.id;
            option.textContent = m.pseudo;
            champQui.appendChild(option);
          })(candidats[k]);
        }
        var champMontant = document.createElement("input");
        champMontant.type = "number";
        champMontant.className = "comptes-champ";
        champMontant.placeholder = "Montant de la prime (1 à " + PRIME_MEMBRE_MAX + " florins)";
        champMontant.min = "1";
        champMontant.max = String(PRIME_MEMBRE_MAX);
        var champLibelle = document.createElement("input");
        champLibelle.type = "text";
        champLibelle.className = "comptes-champ";
        champLibelle.placeholder = "Libellé (facultatif, 80 caractères au plus)";
        var boutonPrime = document.createElement("button");
        boutonPrime.type = "button";
        boutonPrime.className = "comptes-action";
        boutonPrime.textContent = "Verser la prime";
        var messagePrime = document.createElement("p");
        if (role === "tresorier") {
          messagePrime.textContent = "Le Trésorier ne signe que les primes jusqu'à 100 florins.";
        }
        carte.appendChild(champQui);
        carte.appendChild(champMontant);
        carte.appendChild(champLibelle);
        carte.appendChild(boutonPrime);
        carte.appendChild(messagePrime);
        d.appendChild(carte);
        boutonPrime.addEventListener("click", function () {
          var n = parseInt(String(champMontant.value || "").trim(), 10);
          if (!isFinite(n) || Math.floor(n) !== n || n < 1 || n > PRIME_MEMBRE_MAX) {
            messagePrime.textContent = "La prime compte de 1 à " + PRIME_MEMBRE_MAX + " florins.";
            return;
          }
          messagePrime.textContent = "La Cour signe la prime...";
          clientSupabase().then(function (client) {
            return client.rpc("verser_prime_membre", {
              beneficiaire: champQui.value,
              montant: n,
              libelle: String(champLibelle.value || "").slice(0, 80)
            });
          }).then(function (rep) {
            if (rep && rep.error) throw new Error("rpc");
            var verdict = rep && rep.data;
            if (verdict === "prime_versee") {
              messagePrime.textContent = n + " florins inscrits en prime : le membre viendra la réclamer.";
            } else if (verdict === "pas_soi_meme") {
              messagePrime.textContent = "On ne se prime pas soi-même : la Caisse n'est pas un miroir.";
            } else if (verdict === "interdit") {
              messagePrime.textContent = "Le versement demande le sceau du Grand Maître, du Chancelier ou du Trésorier.";
            } else if (verdict === "accord_requis") {
              messagePrime.textContent = "Au-delà de 100 florins, la prime demande le sceau du Grand Maître ou du Chancelier.";
            } else if (verdict === "destinataire_inconnu") {
              messagePrime.textContent = "Ce nom n'est pas inscrit dans ton alliance.";
            } else if (verdict === "montant_invalide") {
              messagePrime.textContent = "La prime compte de 1 à " + PRIME_MEMBRE_MAX + " florins.";
            } else if (verdict === "caisse_insuffisante") {
              messagePrime.textContent = "La Caisse est trop légère pour cette prime.";
            } else if (verdict === "pas_membre") {
              messagePrime.textContent = "Tu n'es plus inscrit dans cette alliance.";
            } else if (verdict === "hors_session") {
              messagePrime.textContent = "Session refermée : reprends-la aux Comptes, puis reviens.";
            } else {
              messagePrime.textContent = "La Cour répond : " + verdict;
            }
            charger();
          }).catch(function () {
            messagePrime.textContent = "La Cour reste fermée (réseau ou clé) : la prime attend.";
          });
        });
      }
    }

    // Mes primes en attente : elles se réclament ici, et c'est le verdict
    // « prise » qui crédite la bourse LOCALE (jamais avant).
    var primes = (a && Array.isArray(a.primes)) ? a.primes : [];
    for (var p = 0; p < primes.length; p++) {
      (function (pr) {
        if (!pr.a_moi || pr.prise) return;
        d.appendChild(paragraphe("Une prime t'attend : " + pr.montant + " florins de la part de " +
          pr.donateur + (pr.libelle ? " (" + pr.libelle + ")" : "") + "."));
        var boutonPrendre = document.createElement("button");
        boutonPrendre.type = "button";
        boutonPrendre.className = "comptes-action";
        boutonPrendre.textContent = "Prendre ma prime";
        var messagePrendre = document.createElement("p");
        var lignePrime = document.createElement("div");
        lignePrime.appendChild(boutonPrendre);
        lignePrime.appendChild(messagePrendre);
        d.appendChild(lignePrime);
        boutonPrendre.addEventListener("click", function () {
          messagePrendre.textContent = "La Guilde ouvre le registre des primes...";
          clientSupabase().then(function (client) {
            return client.rpc("prendre_prime", { la_prime: pr.id });
          }).then(function (rep) {
            if (rep && rep.error) throw new Error("rpc");
            var verdict = rep && rep.data;
            if (verdict === "prise") {
              var credited = false;
              try {
                if (window.Core && typeof window.Core.ajouterFlorins === "function") {
                  window.Core.ajouterFlorins(pr.montant);
                  credited = true;
                }
              } catch (e) { /* sans Core, la prime est prisée sans la bourse */ }
              messagePrendre.textContent = pr.montant + " florins de prime" +
                (credited ? " rejoignent ta bourse." : " sont notés à ton nom (la bourse n'est pas visible ici).");
            } else if (verdict === "deja_prise") {
              messagePrendre.textContent = "Prime déjà réclamée : le registre l'avait inscrit.";
            } else if (verdict === "introuvable") {
              messagePrendre.textContent = "Cette prime n'est plus au registre.";
            } else if (verdict === "interdit") {
              messagePrendre.textContent = "Cette prime porte un autre nom.";
            } else if (verdict === "hors_session") {
              messagePrendre.textContent = "Session refermée : reprends-la aux Comptes, puis reviens.";
            } else {
              messagePrendre.textContent = "Le registre répond : " + verdict;
            }
            charger();
          }).catch(function () {
            messagePrendre.textContent = "Le registre reste fermé (réseau ou clé) : la prime attend.";
          });
        });
      })(primes[p]);
    }

    // Le journal des primes : les dix dernières, l'Archiviste l'hérite.
    d.appendChild(paragraphe("Journal des primes :"));
    if (primes.length === 0) {
      d.appendChild(paragraphe("Aucune prime encore : la première récompense attend son inscription."));
    } else {
      for (var q = 0; q < primes.length; q++) {
        (function (pr) {
          var quand = pr.quand ? new Date(pr.quand * 1000).toLocaleDateString("fr-FR") : "—";
          d.appendChild(paragraphe(quand + " : " + pr.donateur + " a versé " + pr.montant +
            " florins à " + pr.beneficiaire + (pr.libelle ? " (" + pr.libelle + ")" : "") +
            (pr.prise ? ", réclamée." : ", en attente.")));
        })(primes[q]);
      }
    }
    return d;
  }

  // ---------- La Prime de la semaine (v0.2.115) : l'étage paie ----------
  // Arbitrage de Benjamin du 2026-12-27 : « plus on est bas dans la
  // hiérarchie, plus on remporte de florins (montant fixe) ». Chaque
  // semaine ISO (lundi à lundi), tout membre touche une prime fixe
  // selon son étage : Compagnon 200, officiers 160, conseillers 120,
  // Chancelier 80, Grand Maître 40. Le barème et la marque vivent au
  // serveur (montant_prime_hebdo, toucher_prime_hebdo, table
  // primes_hebdo) : la bourse LOCALE ne se crédite qu'au verdict
  // « touchee », même patron que prendre_prime.
  function blocPrimeHebdo(a) {
    var d = document.createElement("details");
    d.id = "prime-hebdo-alliance";
    var s = document.createElement("summary");
    s.textContent = "La Prime de la semaine";
    d.appendChild(s);
    d.appendChild(paragraphe(
      "Chaque lundi, la Guilde paie une prime fixe à chaque cartographe " +
      "d'alliance : plus le siège est bas, plus la prime est large " +
      "(Compagnon 200 florins, officiers 160, conseillers 120, Chancelier 80, " +
      "Grand Maître 40). Elle se touche ici, une fois par semaine."
    ));
    var ph = (a && a.prime_hebdo && typeof a.prime_hebdo === "object") ? a.prime_hebdo : null;
    if (!ph || typeof ph.montant !== "number") {
      d.appendChild(paragraphe(
        "Le registre de la semaine ne répond pas encore (le schéma Supabase " +
        "attend son recollage)."
      ));
      return d;
    }
    if (ph.touchee === true) {
      d.appendChild(paragraphe(
        "Prime de la semaine déjà touchée (" + ph.montant + " florins). " +
        "La prochaine arrive lundi."
      ));
      return d;
    }
    var bouton = document.createElement("button");
    bouton.type = "button";
    bouton.className = "comptes-action";
    bouton.textContent = "Toucher ma prime (" + ph.montant + " florins)";
    var message = document.createElement("p");
    bouton.addEventListener("click", function () {
      message.textContent = "Le registre ouvre la semaine...";
      clientSupabase().then(function (client) {
        return client.rpc("toucher_prime_hebdo", {});
      }).then(function (rep) {
        if (rep && rep.error) throw new Error("rpc");
        var verdict = rep && rep.data;
        if (verdict === "touchee") {
          var credited = false;
          try {
            if (window.Core && typeof window.Core.ajouterFlorins === "function") {
              window.Core.ajouterFlorins(ph.montant);
              credited = true;
            }
          } catch (e) { /* sans Core, la prime est notée sans la bourse */ }
          message.textContent = ph.montant + " florins de prime" +
            (credited ? " rejoignent ta bourse." : " sont notés à ton nom (la bourse n'est pas visible ici).");
        } else if (verdict === "deja_touchee") {
          message.textContent = "Prime déjà touchée : le registre l'avait inscrit.";
        } else if (verdict === "sans_alliance") {
          message.textContent = "Tu n'es plus inscrit dans cette alliance.";
        } else if (verdict === "hors_session") {
          message.textContent = "Session refermée : reprends-la aux Comptes, puis reviens.";
        } else {
          message.textContent = "Le registre répond : " + verdict;
        }
        charger();
      }).catch(function () {
        message.textContent = "Le registre reste fermé (réseau ou clé) : la prime attend.";
      });
    });
    d.appendChild(bouton);
    d.appendChild(message);
    return d;
  }

  // ---------- La Triangulation d'équipe : le faisceau part au grand livre ----------

  // v0.2.116 : la pose d'un faisceau pour l'alliance (le Core appelle
  // après sa photo) : le RPC garde les bornes, l'ancienne visée du
  // membre s'envole, et le verdict dit si le recoupement a validé.
  function poserViseeEquipe(lat, lon, cap, portee) {
    return clientSupabase().then(function (client) {
      return client.rpc("poser_visee_equipe", { latitude: lat, longitude: lon, le_cap: cap, portee: portee });
    }).then(function (rep) {
      if (rep && rep.error) throw new Error("rpc");
      var verdict = rep && rep.data;
      if (verdict === "triangulee") {
        try { window.Core.statut("Triangulation d'équipe validée : le cœur du recoupement rejoint la carte de tous, les viseurs touchent l'XP."); } catch (e) { /* sans Core, le volet dira tout */ }
      } else if (verdict === "visee_posee") {
        try { window.Core.statut("Faisceau posé : il vit 24 heures, un second arpenteur suffit à valider le recoupement."); } catch (e) { /* sans Core, le volet dira tout */ }
      } else if (verdict === "visee_invalide") {
        try { window.Core.statut("Le grand livre refuse ce faisceau (position, cap ou portée hors des bornes)."); } catch (e) { /* sans Core, le volet dira tout */ }
      } else if (verdict === "pas_membre") {
        try { window.Core.statut("Tu n'es plus inscrit dans cette alliance."); } catch (e) { /* sans Core, le volet dira tout */ }
      } else if (verdict === "hors_session") {
        try { window.Core.statut("Session refermée : reprends-la aux Comptes, puis reviens."); } catch (e) { /* sans Core, le volet dira tout */ }
      } else {
        try { window.Core.statut("Le grand livre répond : " + verdict); } catch (e) { /* sans Core, le volet dira tout */ }
      }
      charger();
      return verdict;
    })["catch"](function () {
      try { window.Core.statut("Le grand livre reste fermé (réseau ou clé) : le faisceau attend."); } catch (e) { /* le prochain passage réessaiera */ }
      return "reseau";
    });
  }

  // v0.2.116 : chaque triangulation validée par le grand livre rejoint
  // la carte de TOUS les membres : le cœur se révèle UNE FOIS (le
  // registre local garde les identifiants), l'XP ne paie que les
  // viseurs (a_moi vient du serveur, jamais du client).
  function appliquerTriangulationsEquipe(a) {
    var liste = (a && Array.isArray(a.triangulations)) ? a.triangulations : [];
    var registre = null;
    try {
      if (window.Core && window.Core.data && Array.isArray(window.Core.data.triangulationsEquipeAppliquees)) {
        registre = window.Core.data.triangulationsEquipeAppliquees;
      }
    } catch (e) { registre = null; }
    if (!registre) registre = [];
    var nouvelles = 0, xpGagne = 0, dernier = null, i, t;
    for (i = 0; i < liste.length; i++) {
      t = liste[i];
      if (typeof t.id !== "number" || registre.indexOf(t.id) !== -1) continue;
      if (typeof t.lat === "number" && typeof t.lon === "number" && typeof t.rayon === "number") {
        try {
          if (window.Core && typeof window.Core.revelerGuilde === "function") {
            window.Core.revelerGuilde(t.lat, t.lon, t.rayon);
          }
        } catch (e) { /* le cœur reviendra au prochain passage */ }
      }
      if (t.a_moi === true && typeof t.xp === "number") {
        try {
          if (window.Core && typeof window.Core.ajouterXp === "function") {
            window.Core.ajouterXp(t.xp);
            xpGagne += t.xp;
          }
        } catch (e) { /* sans Core, l'XP est notée sans le rang */ }
      }
      registre.push(t.id);
      nouvelles++;
      dernier = t;
    }
    if (nouvelles > 0) {
      try {
        if (window.Core) {
          window.Core.data.triangulationsEquipeAppliquees = registre;
          if (typeof window.Core.majBrouillard === "function") window.Core.majBrouillard();
          if (typeof window.Core.sauver === "function") window.Core.sauver();
          if (dernier && typeof window.Core.celebrer === "function") {
            window.Core.celebrer("Triangulation d'équipe validée",
              "Le cœur du recoupement, " + Math.round(dernier.rayon || 0) + " m de rayon, rejoint la carte de l'alliance" +
              (xpGagne > 0 ? " : +" + xpGagne + " XP pour ta part de viseur." : "."));
          }
        }
      } catch (e) { /* le prochain passage réessaiera proprement */ }
    }
  }

  // Le secteur d'un faisceau en plan local : sommet = position de
  // l'arpenteur, axe = cap, demi-ouverture 30 degrés, rayon = portée
  // (miroir client du serveur, qui échantillonne pareil).
  function secteurFaisceau(f, kx, ky) {
    var ouverture = 30 * Math.PI / 180;
    var cap = (f.cap || 0) * Math.PI / 180;
    var sx = f.lon * kx, sy = f.lat * ky;
    var portee = f.portee || 0;
    var points = [[sx, sy]];
    var i, a;
    // v0.2.119 : le cap est un AZIMUT (0 = nord, sens horaire) : en
    // plan local (x = est, y = nord), l'axe d'un cap pointe vers
    // (sin cap, cos cap), jamais (cos cap, sin cap) qui le peindrait
    // au cap miroir (90 - cap).
    for (i = 6; i >= -6; i--) {
      a = cap + ouverture * i / 6;
      points.push([sx + portee * Math.sin(a), sy + portee * Math.cos(a)]);
    }
    return points;
  }

  // v0.2.116 : le peintre des faisceaux de l'équipe (patron des
  // campements ⛺) : les secteurs vivants se peignent sur la carte en
  // tâche de fond, sans jamais ouvrir le volet.
  function majFaisceauxEquipe() {
    var c = null;
    try {
      if (window.Core && typeof window.Core.carte === "function") c = window.Core.carte();
    } catch (e) { c = null; } /* sans carte, le volet suffit */
    if (!c) return;
    if (typeof c.isStyleLoaded === "function" && !c.isStyleLoaded()) {
      peindreQuandLaFeuilleEstPosee(15);   // ~30 s : la feuille pose ses calques
      return;
    }
    var a = etatEnLigne.alliance;
    var faisceaux = (a && Array.isArray(a.visees_equipe)) ? a.visees_equipe : [];
    var coul = palette();
    var features = [];
    var latMoy = 0, i, j, f, kx, ky, pts, anneau;
    for (i = 0; i < faisceaux.length; i++) {
      if (typeof faisceaux[i].lat === "number") latMoy += faisceaux[i].lat;
    }
    latMoy = faisceaux.length ? latMoy / faisceaux.length : 0;
    kx = 111320 * Math.max(0.2, Math.cos(latMoy * Math.PI / 180));
    ky = 111320;
    for (i = 0; i < faisceaux.length; i++) {
      f = faisceaux[i];
      if (!f || typeof f.lat !== "number" || typeof f.lon !== "number") continue;
      pts = secteurFaisceau(f, kx, ky);
      anneau = [];
      for (j = 0; j < pts.length; j++) anneau.push([pts[j][0] / kx, pts[j][1] / ky]);
      anneau.push([pts[0][0] / kx, pts[0][1] / ky]); // l'anneau se referme
      features.push({
        type: "Feature",
        properties: { pseudo: f.pseudo || "Un arpenteur" },
        geometry: { type: "Polygon", coordinates: [anneau] }
      });
    }
    var data = { type: "FeatureCollection", features: features };
    if (!c.getSource("triangulation-equipe-src")) {
      if (!features.length) return;   /* sans faisceau vivant, rien à planter */
      c.addSource("triangulation-equipe-src", { type: "geojson", data: data });
    } else {
      c.getSource("triangulation-equipe-src").setData(data);
    }
    if (!c.getLayer("triangulation-equipe-faisceaux")) {
      c.addLayer({
        id: "triangulation-equipe-faisceaux", type: "fill", source: "triangulation-equipe-src",
        paint: { "fill-color": coul.accent, "fill-opacity": 0.10 }
      });
    }
    if (!c.getLayer("triangulation-equipe-contours")) {
      c.addLayer({
        id: "triangulation-equipe-contours", type: "line", source: "triangulation-equipe-src",
        layout: { "line-cap": "round", "line-join": "round" },
        paint: { "line-color": coul.accent, "line-width": 1.5, "line-dasharray": [6, 3], "line-opacity": 0.8 }
      });
    }
  }

  // ---------- La Triangulation de l'alliance (v0.2.116) : les faisceaux ----------
  function blocTriangulation(a) {
    var d = document.createElement("details");
    d.id = "triangulation-alliance";
    var s = document.createElement("summary");
    s.textContent = "La Triangulation de l'alliance";
    d.appendChild(s);
    d.appendChild(paragraphe(
      "La photo ouvre un FAISCEAU : un cône de 60 degrés depuis ta position, " +
      "à la portée de ton optique (chaque mètre d'altitude d'allonge, " +
      "l'Instrument du triangulateur étend). Il vit 24 heures ; quand les " +
      "faisceaux de DEUX ARPENTEURS DIFFÉRENTS se recoupent en une vraie " +
      "zone (15 000 m2 au moins), la triangulation se valide : le cœur " +
      "rejoint la carte de tous, chaque viseur touche l'XP et la Caisse " +
      "encaisse les florins. La cible est LIBRE : c'est le recoupement " +
      "qui dessine la zone."
    ));
    var bouton = document.createElement("button");
    bouton.type = "button";
    bouton.className = "comptes-action";
    bouton.textContent = "Viser pour l'alliance";
    bouton.addEventListener("click", function () {
      if (window.Core && typeof window.Core.viserEquipe === "function") {
        window.Core.viserEquipe();
      } else {
        d.appendChild(paragraphe(
          "Le Core de la Guilde n'écoute pas encore : recharge la page " +
          "(deux fois, le cache est têtu), puis revis."
        ));
      }
    });
    d.appendChild(bouton);
    var vivants = (a && Array.isArray(a.visees_equipe)) ? a.visees_equipe : [];
    if (vivants.length === 0) {
      d.appendChild(paragraphe("Aucun faisceau vivant : le premier arpenteur ouvre le bal."));
    } else {
      d.appendChild(paragraphe("Faisceaux vivants (24 heures) :"));
      for (var i = 0; i < vivants.length; i++) {
        var f = vivants[i];
        d.appendChild(paragraphe(
          (f.pseudo || "Un arpenteur") + " vise au cap " + Math.round(f.cap || 0) +
          " degrés, " + Math.round(f.portee || 0) + " m de portée."
        ));
      }
    }
    var triees = (a && Array.isArray(a.triangulations)) ? a.triangulations : [];
    if (triees.length > 0) {
      d.appendChild(paragraphe("Dernières triangulations validées :"));
      for (var j = 0; j < triees.length; j++) {
        var t = triees[j];
        d.appendChild(paragraphe(
          "Cœur de " + Math.round(t.rayon || 0) + " m de rayon, +" + (t.xp || 0) +
          " XP par viseur (" + (t.viseurs && t.viseurs.length ? t.viseurs.join(", ") : "l'alliance") + ")."
        ));
      }
    }
    return d;
  }

  // ---------- v0.2.84 : la part cartographiée de l'alliance (demande de Benjamin du 2026-12-27) ----------

  var FEUILLE_PART_FL = 0.5;   // le demi-florin par feuille, gravé aussi au serveur
  var FEUILLES_PAR_APPEL_MAX = 1000;   // miroir client de la borne anti-spam du RPC
  var partageEnCours = false;   // un seul vol de feuilles à la fois
  var clesEnAttente = [];       // les clés posées pendant un vol repartent après
  var partageMort = false;      // sans alliance (ou session morte) : silence jusqu'au rafraîchissement du volet

  // Chaque feuille NOUVELLE MARCHÉE (jamais le papier pré-cartographié
  // de la Guilde) posée par un membre verse un DEMI-FLORIN à la Caisse
  // commune : la cartographie de l'un profite à tous. Le client ne
  // crédite RIEN : il annonce les CLÉS de ses feuilles au RPC
  // cartographier_feuilles (morcelées par 1000), le serveur dédoublonne
  // par alliance, bank les demi-florins et verse à la Caisse par
  // florins entiers (1 florin toutes les 2 feuilles). Silencieux à
  // dessein : le GPS pose des feuilles à chaque pas, le Comptoir
  // racontera.
  function partagerFeuilles(cles) {
    if (!Array.isArray(cles) || cles.length < 1) return;
    for (var i = 0; i < cles.length; i++) {
      if (typeof cles[i] === "string") clesEnAttente.push(cles[i]);
    }
    if (partageMort || !sessionComptes()) return;
    if (partageEnCours) return;   // le vol en cours ramènera les siennes
    envoyerFeuilles();
  }

  function envoyerFeuilles() {
    if (clesEnAttente.length < 1) { partageEnCours = false; return; }
    partageEnCours = true;
    var morceau = clesEnAttente.splice(0, FEUILLES_PAR_APPEL_MAX);   // le reste attend le vol suivant
    var echec = false;
    clientSupabase().then(function (client) {
      return client.rpc("cartographier_feuilles", { cles: morceau });
    }).then(function (rep) {
      if (rep && rep.error) throw new Error("rpc");
      var verdict = rep && rep.data;
      if (verdict === "pas_membre" || verdict === "hors_session") {
        partageMort = true;   // on cesse d'annoncer jusqu'au rafraîchissement du volet
      }
      if (verdict === "objectif_atteint") {
        // v0.2.85 : l'expédition des feuilles a touché son objectif,
        // la récompense est à la Caisse : le statut le dit, le volet
        // se rafraîchit.
        try {
          if (window.Core && typeof window.Core.statut === "function") {
            window.Core.statut("L'expédition a atteint son objectif : la récompense rejoint la Caisse commune.");
          }
        } catch (e) { /* le statut attend le volet */ }
        charger();
      }
      // 'feuilles_partagees' : la Caisse encaisse, le Comptoir racontera.
      // 'montant_invalide' : silencieux, la borne du serveur est un garde-fou.
    }).catch(function () {
      // réseau ou clé : les feuilles retournent en file, le prochain pas
      // les relancera ; rien ne se perd, rien ne se crédite deux fois.
      echec = true;
      clesEnAttente = morceau.concat(clesEnAttente);
    }).then(function () {
      partageEnCours = false;
      // Le reste d'un envoi morcelé (plus de 1000 feuilles) repart seul
      // après un verdict ; après un échec, il attend le prochain pas.
      if (!echec && !partageMort && clesEnAttente.length > 0) envoyerFeuilles();
    });
  }

  // ---------- v0.2.85 : les expéditions et l'Atlas partagé (arbitrage de Benjamin du 2026-12-27) ----------

  var COUT_EXPEDITION = 200;    // miroir client : un jour d'expédition, gravé au serveur
  var EXPEDITION_HEURES = 24;   // miroir client : la durée gravée au serveur
  var ATLAS_CADENCE_MS = 60000; // le tirage de l'atlas se cadence à la minute
  var ATLAS_PAGE = 5000;        // miroir client de la page du RPC de tirage
  var atlasEnCours = false;     // un seul tirage d'atlas à la fois (hors pagination)
  var atlasDernier = 0;          // la dernière fois que l'atlas est descendu

  // Les types d'objectif que le lanceur peut choisir (le serveur grave
  // les mêmes) : les feuilles marchées, les quêtes de cartographe
  // rendues, les quêtes de naturaliste rendues, et la complète qui
  // mêle les trois métiers.
  // v0.2.113 : l'expédition complète compte 5 feuilles par membre,
  // 1 quête de cartographe et 1 quête de naturaliste par membre ; les
  // trois cibles se gravent au lancement et l'objectif ne tombe que
  // lorsque TOUTES sont atteintes.
  var TYPES_EXPEDITION = [
    { cle: "feuilles", nom: "Feuilles trouvées", detail: "10 feuilles nouvelles par membre" },
    { cle: "cartographe", nom: "Quêtes de cartographe", detail: "3 commissions rendues par membre" },
    { cle: "naturaliste", nom: "Quêtes de naturaliste", detail: "3 commissions de botanique par membre" },
    { cle: "complete", nom: "Expédition complète", detail: "5 feuilles, 1 quête de cartographe et 1 quête de naturaliste par membre" }
  ];

  function nomExpedition(cle) {
    for (var t = 0; t < TYPES_EXPEDITION.length; t++) {
      if (TYPES_EXPEDITION[t].cle === cle) return TYPES_EXPEDITION[t].nom;
    }
    return cle;
  }

  // L'atlas des autres membres : il se TIRE du serveur en pages de
  // 5000 (cadence d'une minute, un seul vol à la fois), le curseur
  // ne revient jamais en arrière, et Core.absorberAtlas lève le
  // brouillard sans payer la prime ni la part. Les feuilles reçues ne
  // repartent JAMAIS au RPC : seules TES feuilles marchées partagent.
  function tirerAtlas(direct) {
    var maintenant = Date.now();
    if (!direct && maintenant - atlasDernier < ATLAS_CADENCE_MS) return;
    if (!direct && atlasEnCours) return;
    if (partageMort || !sessionComptes()) return;
    atlasDernier = maintenant;
    atlasEnCours = true;
    var curseur = 0;
    try {
      if (window.Core && typeof window.Core.atlasCurseur === "function") {
        curseur = window.Core.atlasCurseur() || 0;
      }
    } catch (e) { curseur = 0; }
    clientSupabase().then(function (client) {
      return client.rpc("feuilles_de_l_alliance", { depuis: curseur });
    }).then(function (rep) {
      if (rep && rep.error) throw new Error("rpc");
      var rangee = (rep && Array.isArray(rep.data)) ? rep.data : [];
      if (rangee.length > 0) {
        var cles = [];
        var dernier = curseur;
        for (var i = 0; i < rangee.length; i++) {
          if (rangee[i] && typeof rangee[i].cle === "string") cles.push(rangee[i].cle);
          if (rangee[i] && typeof rangee[i].curseur === "number") dernier = rangee[i].curseur;
        }
        try {
          if (window.Core && typeof window.Core.absorberAtlas === "function") {
            window.Core.absorberAtlas(cles, dernier);
          }
        } catch (e) { /* l'atlas attend le prochain passage */ }
        if (rangee.length >= ATLAS_PAGE) tirerAtlas(true);   // la page suivante suit sans délai
      }
    }).catch(function () {
      // l'atlas attend le prochain passage du volet, rien ne se perd
    }).then(function () {
      atlasEnCours = false;
    });
  }

  // La quête rendue compte pour l'expédition du même métier :
  // commissions.js l'appelle au verdict de terminerCommission (les
  // commissions de botanique comptent naturaliste, les autres
  // cartographe). Le client honnête ne compte que les quêtes
  // réellement accomplies : la confiance est celle des feuilles.
  function annoncerQuete(type) {
    if (partageMort || !sessionComptes()) return;
    clientSupabase().then(function (client) {
      return client.rpc("rendre_quete", { metier: type });
    }).then(function (rep) {
      if (rep && rep.error) throw new Error("rpc");
      var verdict = rep && rep.data;
      if (verdict === "objectif_atteint") {
        try {
          if (window.Core && typeof window.Core.statut === "function") {
            window.Core.statut("L'expédition a atteint son objectif : la récompense rejoint la Caisse commune.");
          }
        } catch (e) { /* le statut attend le volet */ }
        charger();
      }
      // 'quete_comptee' : la marche avance, le volet le racontera.
      // 'sans_expedition' : silencieux, l'expédition finie ne compte plus.
    }).catch(function () { /* la Caisse attend : la quête ne se rend qu'une fois de toute façon */ });
  }

  // Le bloc des Expéditions : l'expédition en cours (objectif, marche,
  // compte à rebours, récompense) ou les lancements au sceau du
  // Grand Maître ou du Chancelier, patron de la Boutique.
  function blocExpeditions(a) {
    var d = document.createElement("details");
    d.id = "expeditions-alliance";
    var s = document.createElement("summary");
    s.textContent = "Les Expéditions de l'Alliance";
    d.appendChild(s);

    var role = (a && typeof a.mon_role === "string" && ROLES[a.mon_role]) ? a.mon_role : "compagnon";
    var peutLancer = (role === "gm" || role === "chancelier");
    var exp = (a && a.expedition && typeof a.expedition === "object") ? a.expedition : null;

    if (exp) {
      // L'expédition en cours : la marche, l'objectif, les heures qui
      // restent, et la récompense déjà tombée ou encore à prendre.
      var reste = Math.max(0, Math.floor(((exp.fin || 0) * 1000 - Date.now()) / 3600000));
      // v0.2.113 : l'expédition complète montre ses trois marches, les
      // autres leur compteur unique.
      var marcheTexte = (exp.marche || 0) + " sur " + (exp.objectif || 0);
      if (exp.type === "complete") {
        marcheTexte = (exp.marche || 0) + " sur " + (exp.objectif || 0) + " feuilles, " +
          (exp.pas_carto || 0) + " sur " + (exp.cible_carto || 0) + " quête(s) de cartographe, " +
          (exp.pas_nat || 0) + " sur " + (exp.cible_nat || 0) + " quête(s) de naturaliste";
      }
      d.appendChild(paragraphe(
        "L'expédition court encore " + reste + " h : " + nomExpedition(exp.type) +
        ", " + marcheTexte +
        (exp.atteinte
          ? ". L'objectif est tombé : les " + (exp.recompense || 0) + " florins de récompense sont à la Caisse."
          : ". Récompense de " + (exp.recompense || 0) + " florins à la Caisse si l'objectif tombe.") +
        " L'Atlas partagé est ouvert : les feuilles nouvelles marchées rejoignent la carte des membres."
      ));
    } else {
      d.appendChild(paragraphe(
        "La Caisse finance les expéditions : " + COUT_EXPEDITION + " florins pour " + EXPEDITION_HEURES +
        " h, l'objectif au choix du lanceur (feuilles trouvées, quêtes de cartographe, quêtes de naturaliste, ou l'expédition complète qui mêle les trois). " +
        "Pendant l'expédition, l'Atlas partagé ouvre aux membres la cartographie des uns et des autres, et l'objectif " +
        "tenu verse à la Caisse une récompense indexée sur la taille de l'alliance."
      ));
      if (peutLancer) {
        for (var i = 0; i < TYPES_EXPEDITION.length; i++) {
          (function (t) {
            var ligne = document.createElement("div");
            ligne.className = "boutique-ligne";
            var etiquette = document.createElement("span");
            etiquette.textContent = t.nom + " (" + t.detail + ")";
            ligne.appendChild(etiquette);
            var bouton = document.createElement("button");
            bouton.type = "button";
            bouton.className = "comptes-action";
            bouton.textContent = "Lancer (" + COUT_EXPEDITION + " fl)";
            var message = document.createElement("p");
            ligne.appendChild(bouton);
            ligne.appendChild(message);
            bouton.addEventListener("click", function () {
              message.textContent = "La Caisse arme l'expédition...";
              clientSupabase().then(function (client) {
                return client.rpc("lancer_expedition", { objectif: t.cle });
              }).then(function (rep) {
                if (rep && rep.error) throw new Error("rpc");
                var verdict = rep && rep.data;
                if (verdict === "expedition_lancee") {
                  message.textContent = "L'expédition part : " + t.nom + " pour " + EXPEDITION_HEURES +
                    " h, l'Atlas s'ouvre aux membres.";
                } else if (verdict === "expedition_en_cours") {
                  message.textContent = "Une expédition court déjà : elle finira d'elle-même.";
                } else if (verdict === "caisse_insuffisante") {
                  message.textContent = "La Caisse est trop légère : il lui faut " + COUT_EXPEDITION + " florins.";
                } else if (verdict === "accord_requis") {
                  message.textContent = "L'expédition demande le sceau du Grand Maître ou du Chancelier.";
                } else if (verdict === "objectif_invalide") {
                  message.textContent = "La Guilde ne connaît pas cet objectif.";
                } else if (verdict === "pas_membre") {
                  message.textContent = "Tu n'es plus inscrit dans cette alliance.";
                } else if (verdict === "hors_session") {
                  message.textContent = "Session refermée : reprends-la aux Comptes, puis reviens.";
                } else {
                  message.textContent = "La Guilde répond : " + verdict;
                }
                charger();
              }).catch(function () {
                message.textContent = "La Caisse est injoignable (réseau ou clé) : l'expédition attend.";
              });
            });
            d.appendChild(ligne);
          })(TYPES_EXPEDITION[i]);
        }
      } else {
        d.appendChild(paragraphe("(lancement au sceau du Grand Maître ou du Chancelier)"));
      }
    }
    return d;
  }

  // ---------- v0.2.86 : les avants-postes et le tableau (demande de Benjamin du 2026-12-27) ----------

  var AVANT_POSTE_RAYON_M = 250;        // sur place : le tableau se lit et s'écrit
  var AVANT_POSTE_PLANTATION_M = 1000;  // au-delà : le territoire manque d'un avant-poste
  var PLANTATION_CADENCE_MS = 300000;   // un essai de plantation au plus toutes les 5 min
  var AVANT_POSTES_MAX = 50;            // miroir client du cap serveur
  var dernierPlantage = 0;

  var tableauCurseur = 0;
  var tableauMessages = [];

  // La position du Core vient en [lon, lat] (le format de la carte) :
  // le module reste autonome, sans Core il n'y a pas de mesure.
  function positionActuelle() {
    try {
      if (window.Core && typeof window.Core.position === "function") {
        var p = window.Core.position();
        if (p && typeof p[0] === "number" && typeof p[1] === "number") {
          return { lon: p[0], lat: p[1] };
        }
      }
    } catch (e) {
      return null;
    }
    return null;
  }

  function distanceVers(lat, lon) {
    var p = positionActuelle();
    if (!p) return null;
    if (!window.Core || typeof window.Core.distanceMetres !== "function") return null;
    return window.Core.distanceMetres(p.lat, p.lon, lat, lon);
  }

  function avantPosteLePlusProche(a) {
    var postes = (a && Array.isArray(a.avant_postes)) ? a.avant_postes : [];
    var plusProche = null;
    var plusProcheM = Infinity;
    for (var i = 0; i < postes.length; i++) {
      var p = postes[i];
      if (!p || typeof p.lat !== "number" || typeof p.lon !== "number") continue;
      var m = distanceVers(p.lat, p.lon);
      if (m !== null && m < plusProcheM) {
        plusProcheM = m;
        plusProche = p;
      }
    }
    return (plusProche === null) ? null : { poste: plusProche, metres: plusProcheM };
  }

  // v0.2.105 : L'AVANT-POSTE T'ACCOSTE — chaque fix GPS (surFix de
  // script.js, garde défensive) passe la main ici. À 250 m du poste
  // le plus proche de MA vraie alliance, le volet s'ouvre DÉPLIÉ sur
  // le bloc « L'Avant-poste et le tableau » : UNE FOIS par poste
  // (posteAccoste), réarmé dès que l'arpenteur repasse au-delà du
  // rayon. Sans alliance ou sans poste : rien, et le souvenir
  // s'efface (l'exemple n'accoste jamais).
  function regarderApproche(lat, lon) {
    var a = etatEnLigne.alliance;
    if (!a || !Array.isArray(a.avant_postes) || !a.avant_postes.length) {
      posteAccoste = null;
      return;
    }
    var proche = avantPosteLePlusProche(a);
    if (!proche) { posteAccoste = null; return; }
    if (proche.metres > AVANT_POSTE_RAYON_M) {
      posteAccoste = null;   // reparti au-delà du rayon : le poste peut réaccoster
      return;
    }
    var identifiant = proche.poste && typeof proche.poste.id !== "undefined" ? proche.poste.id : null;
    if (identifiant === null) identifiant = (proche.poste && proche.poste.nom) || "poste";
    if (posteAccoste === identifiant) return;   // déjà accosté, le panneau a parlé
    posteAccoste = identifiant;
    deplierAvantPoste = true;
    ouvrir();
  }

  // La couverture veille : aucun avant-poste à 1 km, le volet en
  // PLANTE un, gratuit, sur le POI réel le plus proche (le chercheur
  // de Commissions), sinon un point des voies piétonnes, sinon la
  // position brute. La cadence évite de marteler le réseau.
  function veillerAvantPoste() {
    var a = etatEnLigne.alliance;
    if (!a) return;
    var maintenant = Date.now();
    if (maintenant - dernierPlantage < PLANTATION_CADENCE_MS) return;
    var postes = Array.isArray(a.avant_postes) ? a.avant_postes : [];
    if (postes.length >= AVANT_POSTES_MAX) return;
    var proche = avantPosteLePlusProche(a);
    if (proche && proche.metres <= AVANT_POSTE_PLANTATION_M) return;
    var p = positionActuelle();
    if (!p) return;
    dernierPlantage = maintenant;
    var suggestion = (window.Commissions && typeof window.Commissions.suggererAvantPoste === "function")
      ? window.Commissions.suggererAvantPoste(p.lat, p.lon).catch(function () { return null; })
      : Promise.resolve(null);
    suggestion.then(function (lieu) {
      var cible = lieu || p;
      var nom = (lieu && lieu.nom) || ("Avant-poste de " + (a.nom || "la Guilde"));
      return clientSupabase().then(function (c) {
        return c.rpc("planter_avant_poste", { latitude: cible.lat, longitude: cible.lon, nom: nom });
      });
    }).then(function (rep) {
      var verdict = rep && rep.data;
      if (verdict === "avant_poste_plante") {
        charger();   // l'avant-poste descend avec la liste
      } else if (verdict === "deja_la") {
        charger();   // un voisin l'a planté entre-temps : la liste suit
      }
    }).catch(function () {
      /* le terrain se garde : le prochain passage du volet réessaiera */
    });
  }

  // v0.2.93 : le campement ⛺ de chaque avant-poste se dresse sur la
  // carte, visible partout (patron des marqueurs de la Guilde : un
  // point sur le papier vierge ne dévoile jamais le terrain autour).
  // La source est DÉDIÉE et le calque posé paresseusement à la
  // première vraie alliance (patron majMarqueurs de la Rencontre) ;
  // script.js repeint le calque dans majPalette (garde getLayer).
  // v0.2.98 : la feuille de la carte peut ne pas encore être posée
  // quand le chargement de fond revient (MapLibre refuse addSource
  // avant « Style is not done loading », et l'exception tuerait le
  // rendu du volet en silence) : le peintre attend posément, à
  // essais bornés, puis chaque chargement repeint.
  function peindreQuandLaFeuilleEstPosee(essais) {
    var c = null;
    try {
      if (window.Core && typeof window.Core.carte === "function") c = window.Core.carte();
    } catch (e) { c = null; }
    if (!c) return; /* la carte n'existe pas : le volet suffira */
    var posee = true;
    try {
      if (typeof c.isStyleLoaded === "function") posee = !!c.isStyleLoaded();
    } catch (e) { posee = true; } /* carte disparue : tenter une fois */
    if (posee || essais <= 0) { majAvantPostesCarte(); return; }
    setTimeout(function () { peindreQuandLaFeuilleEstPosee(essais - 1); }, 2000);
  }

  // v0.2.99 : la tente de l'avant-poste, DESSINÉE (jamais plus
  // dépendante des glyphes de la police des tuiles) : assiette papier
  // cerclée d'encre pour se lire sur tout terrain, tente à sa porte.
  function donneesIconeAvantPoste() {
    var cv = document.createElement("canvas");
    cv.width = 48; cv.height = 48;
    var g = cv.getContext("2d");
    g.beginPath();
    g.arc(24, 26, 20, 0, Math.PI * 2);
    g.fillStyle = "#F3EAD8";
    g.fill();
    g.lineWidth = 2.5;
    g.strokeStyle = "#2E2618";
    g.stroke();
    g.beginPath();
    g.moveTo(24, 12);
    g.lineTo(38, 32);
    g.lineTo(10, 32);
    g.closePath();
    g.fillStyle = "#2E2618";
    g.fill();
    g.beginPath();
    g.moveTo(24, 20);
    g.lineTo(30, 32);
    g.lineTo(18, 32);
    g.closePath();
    g.fillStyle = "#F3EAD8";
    g.fill();
    return g.getImageData(0, 0, 48, 48);
  }

  function majAvantPostesCarte() {
    var c = null;
    try {
      if (window.Core && typeof window.Core.carte === "function") c = window.Core.carte();
    } catch (e) { c = null; } /* sans carte, le volet suffit */
    if (!c) return;
    // v0.2.98 : au démarrage de fond, la feuille n'est pas forcément
    // posée : attendre posément, le rendu du volet ne doit jamais
    // mourir d'une exception de MapLibre.
    if (typeof c.isStyleLoaded === "function" && !c.isStyleLoaded()) {
      peindreQuandLaFeuilleEstPosee(15);   // ~30 s : la feuille pose ses calques
      return;
    }
    var a = etatEnLigne.alliance;
    var postes = (a && Array.isArray(a.avant_postes)) ? a.avant_postes : [];
    var features = [];
    for (var i = 0; i < postes.length; i++) {
      var p = postes[i];
      if (!p || typeof p.lat !== "number" || typeof p.lon !== "number") continue;
      features.push({
        type: "Feature",
        geometry: { type: "Point", coordinates: [p.lon, p.lat] },
        properties: {
          role: "avant_poste",
          titre: p.nom || ("Avant-poste de " + (a.nom || "la Guilde")),
          lat: p.lat,
          lon: p.lon
        }
      });
    }
    var data = { type: "FeatureCollection", features: features };
    if (!c.getSource("avant-postes-src")) {
      if (!features.length) return; /* sans alliance réelle, rien à planter */
      c.addSource("avant-postes-src", { type: "geojson", data: data });
    } else {
      c.getSource("avant-postes-src").setData(data);
    }
    if (!c.getLayer("marqueurs-avant-poste")) {
      // v0.2.99 : la tente se DESSINE (patron des marqueurs de la
      // Guilde) : l'emoji texte dépendait de la police de glyphes des
      // tuiles, qui ignore le codepoint du ⛺ — la couche se posait,
      // rien ne paraissait. L'icône est posée avant le calque.
      if (typeof c.hasImage === "function" && !c.hasImage("avant-poste-tente") &&
          typeof c.addImage === "function") {
        try {
          c.addImage("avant-poste-tente", donneesIconeAvantPoste(), { pixelRatio: 2 });
        } catch (e) { /* l'icône suivra au prochain passage */ }
      }
      c.addLayer({
        id: "marqueurs-avant-poste", type: "symbol", source: "avant-postes-src",
        layout: {
          "icon-image": "avant-poste-tente",
          "icon-size": 1,
          "icon-allow-overlap": true
        }
      });
    }
  }

  // Le tableau descend en pages de 30 depuis le curseur ; reprendre
  // repart du début (après une écriture, le message neuf descend).
  function lireLeTableau(defile, reprendre) {
    if (reprendre) {
      tableauCurseur = 0;
      tableauMessages = [];
    }
    clientSupabase().then(function (c) {
      return c.rpc("lire_le_tableau", { depuis: tableauCurseur });
    }).then(function (rep) {
      if (rep && rep.error) throw new Error("rpc");
      var rangee = (rep && Array.isArray(rep.data)) ? rep.data : [];
      for (var i = 0; i < rangee.length; i++) {
        tableauMessages.push(rangee[i]);
        if (typeof rangee[i].id === "number" && rangee[i].id > tableauCurseur) {
          tableauCurseur = rangee[i].id;
        }
      }
      remplirTableau(defile);
    }).catch(function () {
      /* le tableau reste muet : le prochain passage réessaiera */
    });
  }

  function remplirTableau(defile) {
    while (defile.firstChild) defile.removeChild(defile.firstChild);
    if (tableauMessages.length === 0) {
      defile.appendChild(paragraphe("(le tableau est encore vierge : épingle le premier message)"));
      return;
    }
    for (var i = 0; i < tableauMessages.length; i++) {
      var m = tableauMessages[i];
      var ligne = document.createElement("p");
      var auteur = (typeof m.auteur === "string" && m.auteur) ? m.auteur : "L'Alliance";
      if (m.nature === "expedition" || m.nature === "role") {
        ligne.textContent = "⚑ " + auteur + " : " + m.texte;
      } else {
        ligne.textContent = auteur + " : " + m.texte;
      }
      defile.appendChild(ligne);
    }
  }

  // Le bloc du volet : à portée d'un avant-poste, le tableau se lit,
  // s'écrit et officialise ; sinon il indique le chemin. Un siège
  // nommé s'accepte ICI, en public.
  function blocAvantPoste(a) {
    var d = document.createElement("details");
    d.id = "avant-poste-alliance";
    var s = document.createElement("summary");
    s.textContent = "L'Avant-poste et le tableau";
    d.appendChild(s);

    var nomination = (a && a.ma_nomination && typeof a.ma_nomination === "object") ? a.ma_nomination : null;
    var titreNomination = null;
    if (nomination && nomination.nouveau && ROLES[nomination.nouveau]) {
      titreNomination = ROLES[nomination.nouveau].titre;
    } else if (nomination && typeof nomination.nouveau === "string") {
      titreNomination = nomination.nouveau;
    }
    var message = document.createElement("p");
    var proche = avantPosteLePlusProche(a);
    var surPlace = !!(proche && proche.metres <= AVANT_POSTE_RAYON_M);

    if (titreNomination) {
      d.appendChild(paragraphe(
        "Le siège de " + titreNomination + " t'attend : rends-toi à un avant-poste de " +
        "l'alliance pour l'accepter, la décision y sera publique."
      ));
    }

    if (surPlace) {
      d.appendChild(paragraphe(
        "Tu es à " + Math.round(proche.metres) + " m de " + (proche.poste.nom || "l'avant-poste") +
        " : le tableau de l'alliance est sous les yeux, tout ce qui s'y épingle est public."
      ));
      var defile = document.createElement("div");
      defile.id = "tableau-alliance-messages";
      d.appendChild(defile);
      remplirTableau(defile);
      lireLeTableau(defile);

      var suite = document.createElement("button");
      suite.type = "button";
      suite.className = "comptes-action";
      suite.textContent = "Charger la suite";
      suite.addEventListener("click", function () {
        lireLeTableau(defile);
      });
      d.appendChild(suite);

      var ligne = document.createElement("div");
      ligne.className = "boutique-ligne";
      var champ = document.createElement("input");
      champ.type = "text";
      champ.maxLength = 240;
      champ.placeholder = "Un message pour l'alliance (240 au plus)";
      var boutonEcrire = document.createElement("button");
      boutonEcrire.type = "button";
      boutonEcrire.className = "comptes-action";
      boutonEcrire.textContent = "Épingler au tableau";
      ligne.appendChild(champ);
      ligne.appendChild(boutonEcrire);
      d.appendChild(ligne);
      d.appendChild(message);
      boutonEcrire.addEventListener("click", function () {
        message.textContent = "";
        clientSupabase().then(function (c) {
          return c.rpc("ecrire_au_tableau", { texte: champ.value });
        }).then(function (rep) {
          if (rep && rep.error) throw new Error("rpc");
          var verdict = rep && rep.data;
          if (verdict === "message_ecrit") {
            champ.value = "";
            lireLeTableau(defile, true);
            message.textContent = "Le message est épinglé : l'alliance le lira aux avants-postes.";
          } else if (verdict === "texte_invalide") {
            message.textContent = "Le tableau refuse : un message s'écrit en 1 à 240 caractères.";
          } else if (verdict === "pas_membre") {
            message.textContent = "Tu n'es plus inscrit dans cette alliance.";
          } else if (verdict === "hors_session") {
            message.textContent = "Session refermée : reprends-la aux Comptes, puis reviens.";
          } else {
            message.textContent = "Le tableau répond : " + verdict;
          }
        }).catch(function () {
          message.textContent = "Le tableau est injoignable (réseau ou clé) : le message attend.";
        });
      });

      if (titreNomination) {
        var boutonSiege = document.createElement("button");
        boutonSiege.type = "button";
        boutonSiege.className = "comptes-action";
        boutonSiege.textContent = "Accepter le siège de " + titreNomination;
        boutonSiege.addEventListener("click", function () {
          message.textContent = "";
          clientSupabase().then(function (c) {
            return c.rpc("accepter_nomination", {});
          }).then(function (rep) {
            if (rep && rep.error) throw new Error("rpc");
            var verdict = rep && rep.data;
            if (verdict === "siege_accepte") {
              message.textContent = "Le siège est à toi : l'officialisation est épinglée au tableau.";
              charger();
            } else if (verdict === "siege_pris") {
              message.textContent = "Le siège s'est rempli pendant l'attente : la nomination est dépassée.";
            } else if (verdict === "caduc") {
              message.textContent = "Ton rôle a changé depuis la nomination : elle est dépassée.";
            } else if (verdict === "aucune_nomination") {
              message.textContent = "Aucune nomination ne t'attend.";
            } else if (verdict === "hors_session") {
              message.textContent = "Session refermée : reprends-la aux Comptes, puis reviens.";
            } else {
              message.textContent = "La Guilde répond : " + verdict;
            }
          }).catch(function () {
            message.textContent = "L'avant-poste est injoignable (réseau ou clé) : le siège attend.";
          });
        });
        d.appendChild(boutonSiege);
      }
    } else if (proche) {
      d.appendChild(paragraphe(
        "L'avant-poste le plus proche (" + (proche.poste.nom || "sans nom") + ") est à " +
        Math.round(proche.metres) + " m : le tableau ne se lit ni ne s'écrit qu'au pied d'un avant-poste."
      ));
      d.appendChild(message);
    } else {
      d.appendChild(paragraphe(
        "Le tableau de l'alliance vit dans les avants-postes, des lieux réels sur le terrain : " +
        "aucun n'est encore posé près d'ici, marche un peu, le volet en plantera un sur ton chemin."
      ));
      d.appendChild(message);
    }

    // v0.2.105 : le drapeau de l'avant-poste se consomme à la
    // peinture (patron deplierRegistre v0.2.95) : l'approche à
    // 250 m (regarderApproche) et le clic sur la tente ⛺
    // (ouvrirAvantPoste) ont posé deplierAvantPoste — le bloc
    // s'ouvre DÉPLIÉ, parchemin amené au regard.
    if (deplierAvantPoste) {
      deplierAvantPoste = false;
      d.open = true;
      try { d.scrollIntoView(); } catch (e) { /* déplié suffit */ }
    }
    return d;
  }

  function rendreAlliance(a) {
    var corps = $("corps-alliance");
    if (!corps) return;
    while (corps.firstChild) corps.removeChild(corps.firstChild);

    MEMBRES = membresPourArbre(a);

    // v0.2.83 : le niveau suit l'alliance affichée (les paliers 3 et 5
    // améliorent les sceaux de l'arbre).
    NIVEAU_ALLIANCE = a.niveau || 1;

    corps.appendChild(paragraphe(
      "L'arbre de ton alliance : qui tient quel sceau, et la dernière fois que chacun " +
      "est passé à la Guilde. Les sièges vides attendent leurs titulaires."
    ));

    var entete = document.createElement("div");
    entete.className = "alliance-entete";
    var nom = document.createElement("strong");
    nom.textContent = a.nom;
    entete.appendChild(nom);

    // v0.2.83 : les ornements du FRONTON, à côté du nom : ceux gagnés par
    // les paliers de renommée (déduits du niveau) et ceux achetés à la
    // Boutique (a.ornements, gravés au serveur).
    var fronton = [];
    for (var fo = 0; fo < ORNEMENTS_PALIER.length; fo++) {
      if (NIVEAU_ALLIANCE >= ORNEMENTS_PALIER[fo].niveau) fronton.push(ORNEMENTS_PALIER[fo].emoji);
    }
    var achetes = (Array.isArray(a.ornements)) ? a.ornements : [];
    for (var fa = 0; fa < ORNEMENTS_BOUTIQUE.length; fa++) {
      if (achetes.indexOf(ORNEMENTS_BOUTIQUE[fa].id) >= 0) fronton.push(ORNEMENTS_BOUTIQUE[fa].emoji);
    }
    if (fronton.length > 0) {
      var ornementSpan = document.createElement("span");
      ornementSpan.className = "alliance-fronton";
      ornementSpan.textContent = " " + fronton.join(" ");
      entete.appendChild(ornementSpan);
    }
    if (a.citation) {
      var devise = document.createElement("span");
      devise.className = "alliance-devise";
      devise.textContent = "« " + a.citation + " »";
      entete.appendChild(devise);
    }
    var meta = document.createElement("span");
    meta.className = "alliance-meta";
    var fondee = a.fondee_le ? new Date(a.fondee_le * 1000).toLocaleDateString("fr-FR") : "—";
    meta.textContent = "Niveau " + (a.niveau || 1) + " · Renommée " + (a.renommee || 0) +
      " · Caisse commune : " + (a.tresorerie || 0) + " florins · " + MEMBRES.length +
      (MEMBRES.length > 1 ? " membres" : " membre") + " · fondée le " + fondee;
    entete.appendChild(meta);
    corps.appendChild(entete);

    // v0.2.83 : la JAUGE DE RENOMMÉE : le chemin vers le prochain palier.
    // Pleine au niveau 5 (le dernier palier de la jauge gravée au serveur).
    var renommee = a.renommee || 0;
    var jauge = document.createElement("div");
    jauge.className = "alliance-jauge";
    var texteJauge;
    if (NIVEAU_ALLIANCE >= 5) {
      jauge.className = "alliance-jauge alliance-jauge-pleine";
      texteJauge = "Renommée " + renommee + " : l'alliance a passé le dernier palier de la jauge.";
    } else {
      var palierVise = PALIERS_RENOMMEE[NIVEAU_ALLIANCE - 1];
      var palierPrecedent = NIVEAU_ALLIANCE === 1 ? 0 : PALIERS_RENOMMEE[NIVEAU_ALLIANCE - 2];
      var part = (renommee - palierPrecedent) / (palierVise - palierPrecedent);
      if (part < 0) part = 0;
      if (part > 1) part = 1;
      var remplie = document.createElement("div");
      remplie.className = "alliance-jauge-remplie";
      remplie.style.width = Math.round(part * 100) + "%";
      jauge.appendChild(remplie);
      texteJauge = "Renommée " + renommee + " : prochain palier à " + palierVise +
        " points (niveau " + (NIVEAU_ALLIANCE + 1) + "), une place de Charge en plus.";
    }
    corps.appendChild(jauge);
    corps.appendChild(paragraphe(texteJauge + " Chaque Charge finie verse " + RENOMMEE_PAR_CHARGE + " points."));

    var defile = document.createElement("div");
    defile.id = "arbre-alliance";
    defile.className = "arbre-defile";
    var plan = document.createElement("div");
    plan.id = "arbre-plan";
    plan.className = "arbre-plan";
    defile.appendChild(plan);
    corps.appendChild(defile);

    var profil = document.createElement("div");
    profil.id = "profil-alliance";
    corps.appendChild(profil);

    // v0.2.82 : la volière de l'alliance niche dans le volet, entre
    // l'arbre et le Comptoir (le rayon 🕊 de la roue vient la déplier :
    // raccourci arbitré) ; garde défensive si le module manque.
    if (window.VOLIERE && typeof window.VOLIERE.blocAlliance === "function") {
      corps.appendChild(window.VOLIERE.blocAlliance());
    }

    corps.appendChild(blocComptoir(a));   // v0.2.74 : dons volontaires et journal des écritures
    corps.appendChild(blocBoutique(a));   // v0.2.83 : la Boutique (ornements à la Caisse, primes aux membres)
    corps.appendChild(blocPrimeHebdo(a));   // v0.2.115 : la Prime de la semaine (l'étage paie, le serveur marque)
    corps.appendChild(blocExpeditions(a));   // v0.2.85 : les Expéditions (objectifs, Atlas partagé)
    corps.appendChild(blocTriangulation(a));   // v0.2.116 : la Triangulation de l'alliance (les faisceaux)
    corps.appendChild(blocRegistre(a));  // v0.2.77 : le Registre des Charges (point (c) du design)
    corps.appendChild(blocNominations(a));  // v0.2.79 : les nominations (point (h) du design)
    corps.appendChild(blocDemandes(a));     // v0.2.81 : les demandes de siège (la main des conseillers)
    corps.appendChild(blocInviter(a));     // v0.2.97 : les invitations (toute main recrute parmi les amis liés)
    corps.appendChild(blocAvantPoste(a));   // v0.2.86 : l'avant-poste, le tableau et les sièges officialisés
    corps.appendChild(blocCartotheque(a));  // v0.2.114 : la Cartothèque de l'alliance (propositions, galerie, Marché, trophées)
    corps.appendChild(blocEtages());
    corps.appendChild(paragraphe(
      "La renommée grandit par les Charges et pare l'alliance ; restent aux briques suivantes " +
      "de la v1 les prêts de l'Intendant plafonnés par la Caisse, et les achats de cartes collectifs."
    ));

    plies = {};
    dessiner();
  }

  // v0.2.95 : le drapeau du rayon « Quêtes » de la roue. Le volet se
  // rend après le retour du RPC (charger() est asynchrone) : le
  // dépliage ne peut pas se faire AVANT la peinture, le drapeau vit
  // jusqu'à blocRegistre() (patron du drapeau de la volière, v0.2.82).
  var deplierRegistre = false;

  // v0.2.105 : le drapeau de l'avant-poste. Patron deplierRegistre :
  // l'approche (regarderApproche, fix GPS) et le clic sur la tente ⛺
  // (ouvrirAvantPoste) le posent, blocAvantPoste() le consomme à sa
  // peinture — le volet s'ouvre DÉPLIÉ sur le tableau. posteAccoste
  // retient le poste déjà accosté : UNE FOIS par poste, réarmé dès
  // que l'arpenteur repasse au-delà du rayon (jamais de spam en
  // marchant autour).
  var deplierAvantPoste = false;
  var posteAccoste = null;

  // Ouvre le volet : la même mécanique que les autres volets, en
  // autonome (le module ne dépend ni de Core ni de Commissions).
  function ouvrir() {
    var volets = document.querySelectorAll(".volet");
    for (var i = 0; i < volets.length; i++) volets[i].classList.add("cache");
    if ($("voile")) $("voile").classList.remove("cache");
    if ($("volet-alliance")) {
      $("volet-alliance").classList.remove("cache");
      // v0.2.72 : le volet suit la session — membre ou fondateur, il
      // montre la vraie alliance ; sans compte, l'exemple reste.
      // v0.2.105 : le mal du détour par les Comptes — la session vit
      // souvent SEULEMENT au grand livre (Supabase persiste) :
      // l'exemple se peint tout de suite, puis le grand livre parle
      // et charger() repeint le volet de la vraie alliance (patron
      // des perchoirs, la tâche de fond du démarrage v0.2.98).
      if (sessionComptes()) charger();
      else { dessiner(); chargerAuDemarrage(); }
    }
  }

  // v0.2.98 : AU DÉMARRAGE, l'Alliance charge en TÂCHE DE FOND, sans
  // ouvrir le volet : les campements ⛺ se peignent sur la carte dès la
  // feuille posée, et la couverture veille (le veilleur de v0.2.86
  // suit chaque chargement). La session vit en mémoire (restaurée aux
  // Comptes) OU au grand livre — Supabase persiste la session, la
  // Volière la demande déjà ainsi pour ses perchoirs : on la demande
  // SANS ouvrir le volet Comptes. Sans clé scellée, sans session, hors
  // ligne : silence, l'exemple reste l'exemple (aucun rendu inutile).
  function chargerAuDemarrage() {
    if (sessionComptes()) { charger(); return; }
    if (!cle()) return;
    if (typeof navigator !== "undefined" && navigator.onLine === false) return;
    clientSupabase().then(function (c) {
      return c.auth.getSession();
    }).then(function (rep) {
      if (rep && rep.data && rep.data.session) charger();
    }).catch(function () { /* pas de session au grand livre : l'exemple reste */ });
  }

  function demarrer() {
    remplir();
    // v0.2.66 : le bouton « 🛡 Alliance » de la barre déploie désormais
    // la roue des options du mode en ligne (roue.js) ; ce module ne le
    // câble plus. Le volet s'ouvre par window.ALLIANCE.ouvrir(), que la
    // roue appelle sur son rayon « Alliance ».
    // v0.2.72 : si une session vit déjà (restaurée aux Comptes), le
    // volet se remplit de la vraie alliance dès le départ.
    // v0.2.98 : le chargement part TOUJOURS en tâche de fond, session
    // en mémoire ou scellée au grand livre : les campements ⛺ se
    // peignent sur la carte sans jamais ouvrir le volet.
    chargerAuDemarrage();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", demarrer);
  } else {
    demarrer();
  }

  window.ALLIANCE = {
    ouvrir: ouvrir,
    // v0.2.77 : la roue ouvre le volet directement sur le Registre des
    // Charges (son rayon « Quêtes », design point (g)). v0.2.95 : le
    // drapeau vit jusqu'à la PEINTURE du Registre, jamais avant (le
    // volet se rend après le retour du RPC, une recherche DOM directe
    // ne trouvait qu'un bloc absent ou bientôt repeint).
    ouvrirRegistre: function () {
      deplierRegistre = true;
      ouvrir();
    },
    redessiner: dessiner,
    membres: function () { return MEMBRES.slice(); },
    roles: function () { return ROLES; },
    plis: function () { return plies; },
    rafraichir: charger,                                     // v0.2.72 : après un changement côté serveur
    alliance: function () { return etatEnLigne.alliance; },  // v0.2.72 : la vraie alliance, ou null
    // v0.2.84 : le Core annonce ici chaque feuille marchée, la Caisse
    // encaisse un demi-florin par feuille (partagée pour toute l'alliance).
    partagerFeuilles: partagerFeuilles,
    // v0.2.85 : les quêtes rendues comptent pour l'expédition du même
    // métier (commissions.js l'appelle, garde défensive s'il manque).
    annoncerQuete: annoncerQuete,
    // v0.2.105 : l'avant-poste t'accoste — le clic sur la tente ⛺ de
    // script.js ouvre le volet DÉPLIÉ sur le bloc de l'avant-poste
    // (le drapeau vit jusqu'à la peinture, patron deplierRegistre).
    ouvrirAvantPoste: function () {
      deplierAvantPoste = true;
      ouvrir();
    },
    // v0.2.105 : chaque fix GPS passe la main : à 250 m du poste le
    // plus proche, le panneau s'ouvre UNE FOIS par poste (réarmé
    // au-delà du rayon).
    regarderApproche: regarderApproche,
    // v0.2.114 : le Core propose ici la feuille gravée (le bouton 🖼
    // de script.js vient de graver le PNG) : le dépôt au bucket
    // « cartes » puis le RPC proposer_carte suivent, la Cartothèque
    // du volet décide.
    proposerCarte: proposerCarte,
    // Le Core pose ici le faisceau de l'alliance (la photo de
    // viserEquipe vient de fixer le cap) : le RPC poser_visee_equipe
    // garde les bornes, le verdict dit si le recoupement a validé.
    poserViseeEquipe: poserViseeEquipe
  };
})();
