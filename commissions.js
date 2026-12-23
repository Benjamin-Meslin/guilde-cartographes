/* La Guilde des Cartographes, v0.1 : moteur de commissions et histoire.
 * Commissions secondaires générées autour du joueur (POI OpenStreetMap via Overpass,
 * monde partagé), chapitres de l'histoire principale, PNJ, journal, marqueurs.
 */
"use strict";

window.Commissions = (function () {
  var Core = null;
  var H = null;
  var MJ = null;

  var RAYON_ACTIVATION_M = 60;
  var NB_MAX_ACTIVES = 3;
  var RAYON_ACTION_M = 1500;
  var XP_PALIERS = [10, 25, 50, 100];
  var FL_PALIERS = [10, 20, 35, 60];

  var etat = {
    actives: [],
    faites: 0,
    chapitre: 1,
    chapitresFinis: [],
    lettreLue: false,
    rendezVous: null,
    chapitreSurPlace: false,
    itineraire: null
  };

  var derniereGeneration = 0;
  var generationEnCours = false;
  var dernierePosGeneration = null;

  // ------------------------------------------------------------------
  // Utilitaires
  // ------------------------------------------------------------------
  function $(id) { return document.getElementById(id); }

  function choisir(tableau) {
    return tableau[Math.floor(Math.random() * tableau.length)];
  }

  function distanceVers(poi) {
    var p = Core.position();
    if (!p) return null;
    return Core.distanceMetres(p[1], p[0], poi.lat, poi.lon);
  }

  function versChaine(d) {
    if (d === null || d === undefined) return "distance inconnue";
    if (d < 1000) return Math.round(d) + " m";
    return (d / 1000).toFixed(1) + " km";
  }

  function nomPoi(e, libelle) {
    var nom = (e.tags && (e.tags.name || e.tags.operator)) || null;
    return nom ? nom : libelle + " n°" + e.id;
  }

  function coordonnees(e) {
    if (e.lat !== undefined && e.lon !== undefined) return { lat: e.lat, lon: e.lon };
    if (e.center) return { lat: e.center.lat, lon: e.center.lon };
    return null;
  }

  // ------------------------------------------------------------------
  // Volets (overlays)
  // ------------------------------------------------------------------
  function fermerVolets() {
    $("voile").classList.add("cache");
    var volets = document.querySelectorAll(".volet");
    for (var i = 0; i < volets.length; i++) volets[i].classList.add("cache");
  }

  function afficherVolet(id) {
    fermerVolets();
    $("voile").classList.remove("cache");
    $(id).classList.remove("cache");
  }

  // ------------------------------------------------------------------
  // Overpass : le monde partagé
  // ------------------------------------------------------------------
  function overpass(lat, lon, categories, rayon) {
    var q = "[out:json][timeout:25];(";
    for (var i = 0; i < categories.length; i++) {
      var cat = H.CATEGORIES[categories[i]];
      q += "nwr(around:" + rayon + "," + lat.toFixed(5) + "," + lon.toFixed(5) + ")" + cat.filtre + ";";
    }
    q += ");out center 60;";
    var url = "https://overpass-api.de/api/interpreter?data=" + encodeURIComponent(q);
    return fetch(url).then(function (r) {
      if (!r.ok) throw new Error("HTTP " + r.status);
      return r.json();
    }).then(function (data) {
      var res = {};
      for (var a = 0; a < categories.length; a++) res[categories[a]] = [];
      for (var b = 0; b < (data.elements || []).length; b++) {
        var e = data.elements[b];
        var co = coordonnees(e);
        if (!co) continue;
        for (var c = 0; c < categories.length; c++) {
          var cle = categories[c];
          if (res[cle].length < 60 && e.tags && poiCorrespond(e, cle)) {
            res[cle].push({ id: e.type + e.id, lat: co.lat, lon: co.lon, nom: nomPoi(e, H.CATEGORIES[cle].libelle) });
            break;
          }
        }
      }
      return res;
    });
  }

  function poiCorrespond(e, cle) {
    var t = e.tags;
    switch (cle) {
      case "banc": return t.amenity === "bench";
      case "fontaine": return t.amenity === "fountain";
      case "arbre": return t.natural === "tree";
      case "pointDeVue": return t.tourism === "viewpoint";
      case "oeuvre": return t.tourism === "artwork";
      case "mairie": return t.amenity === "townhall";
      default: return false;
    }
  }

  function plusProche(pool, lat, lon) {
    var meilleur = null, dMin = Infinity;
    for (var i = 0; i < pool.length; i++) {
      var d = Core.distanceMetres(lat, lon, pool[i].lat, pool[i].lon);
      if (d < dMin) { dMin = d; meilleur = pool[i]; }
    }
    return meilleur;
  }

  // ------------------------------------------------------------------
  // Génération des commissions secondaires
  // ------------------------------------------------------------------
  function palierCourant() {
    return Core.palier(); // 0..3
  }

  function parametresType(type, palier) {
    switch (type) {
      case "reperage":
        return { cat: H.REPERAGES[palier].cat };
      case "grimoire":
        return { taille: [4, 6, 6, 9][palier] };
      case "carteDechiree":
        return { taille: 3 };
      case "messageChiffre":
        var banque = [];
        for (var i = 0; i < H.ENIGMES.length; i++) {
          if (H.ENIGMES[i].palier <= palier + 1) banque.push(H.ENIGMES[i]);
        }
        return { enigme: choisir(banque) };
      case "croquis":
        return { seuil: [50, 50, 70, 85][palier] };
      case "itineraire":
        return { etapes: [2, 3, 3, 4][palier] };
      default:
        return {};
    }
  }

  var TITRES_TYPES = {
    reperage: { lettre: "R", pnj: "ysolt" },
    grimoire: { lettre: "G", pnj: "anselme" },
    messageChiffre: { lettre: "M", pnj: "anselme" },
    croquis: { lettre: "C", pnj: "ysolt" },
    carteDechiree: { lettre: "D", pnj: "anselme" },
    itineraire: { lettre: "I", pnj: "ysolt" }
  };

  function titreCommission(type, params, palier) {
    switch (type) {
      case "reperage": return "Repérage : " + H.CATEGORIES[params.cat].libelle;
      case "grimoire": return "Grimoire de chiffres (" + params.taille + "×" + params.taille + ")";
      case "carteDechiree": return "Carte déchirée";
      case "messageChiffre": return "Message chiffré";
      case "croquis": return "Croquis sur le vif (" + params.seuil + " %)";
      case "itineraire": return "Itinéraire de l'arpenteur (" + params.etapes + " étapes)";
      default: return "Commission";
    }
  }

  function generer(force) {
    var p = Core.position();
    if (!p && Core.carte()) p = [Core.carte().getCenter().lng, Core.carte().getCenter().lat];
    if (!p) { Core.statut("Aucune position : la Guilde ne sait où t'envoyer."); return; }
    if (etat.actives.length >= NB_MAX_ACTIVES && !force) return;
    if (!force && Date.now() - derniereGeneration < 60000) return;
    if (generationEnCours) return;
    generationEnCours = true;

    var palier = palierCourant();
    overpass(p[1], p[0], ["banc", "fontaine", "arbre", "pointDeVue", "oeuvre"], RAYON_ACTION_M)
      .then(function (pools) {
        derniereGeneration = Date.now();
        dernierePosGeneration = p;
        composer(pools, palier);
        generationEnCours = false;
      })
      .catch(function () {
        generationEnCours = false;
        Core.statut("Overpass injoignable : les commissions attendront un peu.");
      });
  }

  function composer(pools, palier) {
    var typesPresents = {};
    for (var i = 0; i < etat.actives.length; i++) typesPresents[etat.actives[i].type] = true;

    var plans = [];
    // repérage
    var catRep = H.REPERAGES[palier].cat;
    if (!typesPresents.reperage && pools[catRep] && pools[catRep].length) {
      plans.push({ type: "reperage", poi: choisir(pools[catRep]) });
    }
    // croquis
    var ciblesCroquis = (pools.pointDeVue || []).concat(pools.oeuvre || [], pools.fontaine || []);
    if (!typesPresents.croquis && ciblesCroquis.length) {
      plans.push({ type: "croquis", poi: choisir(ciblesCroquis) });
    }
    // grimoire
    var tables = (pools.banc || []).concat(pools.oeuvre || []);
    if (!typesPresents.grimoire && tables.length) {
      plans.push({ type: "grimoire", poi: choisir(tables) });
    }
    // message chiffre
    if (!typesPresents.messageChiffre && tables.length) {
      plans.push({ type: "messageChiffre", poi: choisir(tables) });
    }
    // carte déchirée
    if (!typesPresents.carteDechiree && tables.length) {
      plans.push({ type: "carteDechiree", poi: choisir(tables) });
    }
    // itinéraire
    var nbEtapes = [2, 3, 3, 4][palier];
    var fond = (pools.banc || []).concat(pools.fontaine || [], pools.pointDeVue || [], pools.oeuvre || []);
    if (!typesPresents.itineraire && fond.length >= nbEtapes) {
      var etapes = [];
      var base = choisir(fond);
      etapes.push(base);
      var reste = fond.filter(function (f) { return f.id !== base.id; });
      // trier par distance a l'etape precedente pour un itineraire qui se suit
      while (etapes.length < nbEtapes && reste.length) {
        reste.sort(function (a, b) {
          return Core.distanceMetres(etapes[etapes.length - 1].lat, etapes[etapes.length - 1].lon, a.lat, a.lon) -
                 Core.distanceMetres(etapes[etapes.length - 1].lat, etapes[etapes.length - 1].lon, b.lat, b.lon);
        });
        var suivant = reste.shift();
        etapes.push(suivant);
      }
      if (etapes.length === nbEtapes) plans.push({ type: "itineraire", etapes: etapes });
    }

    // melanger puis remplir jusqu'a 3
    for (var m = plans.length - 1; m > 0; m--) {
      var j = Math.floor(Math.random() * (m + 1));
      var t = plans[m]; plans[m] = plans[j]; plans[j] = t;
    }
    var ajoutees = 0;
    for (var k = 0; k < plans.length && etat.actives.length < NB_MAX_ACTIVES; k++) {
      var plan = plans[k];
      var params = parametresType(plan.type, palier);
      var meta = TITRES_TYPES[plan.type];
      var c = {
        id: "c" + Date.now() + "-" + Math.floor(Math.random() * 100000),
        type: plan.type,
        palier: palier,
        params: params,
        poi: plan.poi || null,
        etapes: plan.etapes || null,
        etape: 0,
        titre: titreCommission(plan.type, params, palier),
        lettre: meta.lettre,
        pnj: meta.pnj,
        xp: XP_PALIERS[palier],
        florins: plan.type === "itineraire" ? FL_PALIERS[palier] * 2 : FL_PALIERS[palier],
        surPlace: false
      };
      etat.actives.push(c);
      ajoutees++;
    }
    if (ajoutees > 0) {
      Core.statut(ajoutees + " commission(s) de la Guilde affichée(s) sur ta carte.");
      Core.sauver();
      majMarqueurs();
      if ($("volet-journal") && !$("volet-journal").classList.contains("cache")) majJournal();
    } else {
      Core.statut("Aucun POI de la Guilde trouvé autour de toi (zone trop vierge ?).");
    }
  }

  // ------------------------------------------------------------------
  // Marqueurs sur la carte
  // ------------------------------------------------------------------
  function cibleCommission(c) {
    if (c.type === "itineraire") return c.etapes[Math.min(c.etape, c.etapes.length - 1)];
    return c.poi;
  }

  function majMarqueurs() {
    var carte = Core.carte();
    if (!carte || !carte.getSource("commissions")) return;
    var features = [];
    for (var i = 0; i < etat.actives.length; i++) {
      var c = etat.actives[i];
      var cible = cibleCommission(c);
      if (!cible) continue;
      features.push({
        type: "Feature",
        geometry: { type: "Point", coordinates: [cible.lon, cible.lat] },
        properties: { role: "commission", lettre: c.lettre, titre: c.titre }
      });
    }
    var rv = rendezVousActif();
    if (rv) {
      features.push({
        type: "Feature",
        geometry: { type: "Point", coordinates: [rv.lon, rv.lat] },
        properties: { role: "histoire", lettre: "H", titre: "Rendez-vous de la Guilde" }
      });
    }
    carte.getSource("commissions").setData({ type: "FeatureCollection", features: features });
  }

  function rendezVousActif() {
    if (etat.chapitre > H.CHAPITRES.length) return null;
    var ch = H.CHAPITRES[etat.chapitre - 1];
    if (!etat.lettreLue) return null;
    if (ch.type === "itineraire" && etat.itineraire && etat.itineraire.etapes.length) {
      return etat.itineraire.etapes[Math.min(etat.itineraire.etape, etat.itineraire.etapes.length - 1)];
    }
    return etat.rendezVous;
  }

  // ------------------------------------------------------------------
  // Proximité (sur chaque fix GPS)
  // ------------------------------------------------------------------
  function surFix(lat, lon) {
    var changements = false;

    // commissions actives
    for (var i = etat.actives.length - 1; i >= 0; i--) {
      var c = etat.actives[i];
      if (c.type === "reperage") {
        var d = Core.distanceMetres(lat, lon, c.poi.lat, c.poi.lon);
        if (d <= RAYON_ACTIVATION_M) {
          terminerCommission(c);
          changements = true;
        }
        continue;
      }
      if (c.type === "itineraire") {
        var cible = c.etapes[c.etape];
        var di = Core.distanceMetres(lat, lon, cible.lat, cible.lon);
        if (di <= RAYON_ACTIVATION_M) {
          c.etape++;
          if (c.etape >= c.etapes.length) {
            Core.statut("Dernière étape atteinte !");
            terminerCommission(c);
          } else {
            Core.statut("Étape " + c.etape + "/" + c.etapes.length + " validée. Encre sèche, cap sur la suivante.");
            Core.sauver();
            majMarqueurs();
          }
          changements = true;
        }
        continue;
      }
      if (!c.surPlace) {
        var dj = Core.distanceMetres(lat, lon, c.poi.lat, c.poi.lon);
        if (dj <= RAYON_ACTIVATION_M) {
          c.surPlace = true;
          Core.sauver();
          ouvrirFicheCommission(c);
          changements = true;
        }
      }
    }

    // histoire
    var ch = chapitreCourant();
    if (ch && etat.lettreLue) {
      if (ch.type === "itineraire" && etat.itineraire) {
        var it = etat.itineraire;
        var cibleH = it.etapes[it.etape];
        var dih = Core.distanceMetres(lat, lon, cibleH.lat, cibleH.lon);
        if (dih <= RAYON_ACTIVATION_M) {
          it.etape++;
          if (it.etape >= it.etapes.length) {
            terminerChapitre(ch);
          } else {
            Core.statut("Étape " + (it.etape + 1) + "/" + it.etapes.length + " des pas de Théodore validée.");
            Core.sauver();
            majMarqueurs();
          }
          changements = true;
        }
      } else if (ch.type !== "itineraire") {
        var rv = etat.rendezVous;
        if (rv && !etat.chapitreSurPlace) {
          var dr = Core.distanceMetres(lat, lon, rv.lat, rv.lon);
          if (dr <= RAYON_ACTIVATION_M) {
            etat.chapitreSurPlace = true;
            Core.sauver();
            ouvrirDialogueHistoire();
            changements = true;
          }
        }
      }
    }
    if (changements && $("volet-journal") && !$("volet-journal").classList.contains("cache")) majJournal();
  }

  function surMoveend() {
    var p = Core.position();
    if (!p) return;
    if (etat.actives.length >= NB_MAX_ACTIVES) return;
    if (dernierePosGeneration) {
      var d = Core.distanceMetres(p[1], p[0], dernierePosGeneration[1], dernierePosGeneration[0]);
      if (d < 500) return;
    }
    generer(false);
  }

  // ------------------------------------------------------------------
  // Fiche d'une commission (sur place)
  // ------------------------------------------------------------------
  function ouvrirFicheCommission(c) {
    var pnj = H.PNJ[c.pnj];
    var corps = $("corps-commission");
    corps.textContent = "";
    var entete = document.createElement("div");
    entete.className = "pnj-bande";
    entete.innerHTML = '<span class="pnj-emoji">' + pnj.emoji + '</span><div><strong>' + pnj.nom + '</strong><br><em>' + pnj.role + '</em></div>';
    corps.appendChild(entete);
    var replique = document.createElement("p");
    replique.className = "pnj-replique";
    replique.textContent = "« " + choisir(pnj.salutations) + " »";
    corps.appendChild(replique);
    var titre = document.createElement("h3");
    titre.textContent = c.titre;
    corps.appendChild(titre);
    var consigne = document.createElement("p");
    consigne.textContent = consigneType(c);
    corps.appendChild(consigne);
    var gain = document.createElement("p");
    gain.className = "mini-jeu-note";
    gain.textContent = "Récompense : " + c.xp + " XP et " + c.florins + " florins.";
    corps.appendChild(gain);
    var actions = document.createElement("div");
    actions.className = "mini-jeu-actions";
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "btn-principal";
    btn.textContent = "Commencer la commission";
    btn.addEventListener("click", function () {
      lancerMiniJeu(c, null);
    });
    actions.appendChild(btn);
    corps.appendChild(actions);
    afficherVolet("volet-commission");
  }

  function consigneType(c) {
    switch (c.type) {
      case "grimoire": return "Assieds-toi et remplis la grille du grimoire.";
      case "carteDechiree": return "Reconstitue la carte en échangeant les fragments.";
      case "messageChiffre": return "Déchiffre le message et tape la réponse.";
      case "croquis": return "Prends une photo du paysage et croque ses contours.";
      default: return "";
    }
  }

  function lancerMiniJeu(c, messageEchec) {
    var conteneur = $("mini-jeu-conteneur");
    var retour = $("mini-jeu-titre");
    retour.textContent = c.titre;
    conteneur.textContent = "";
    var ecran = document.createElement("div");
    conteneur.appendChild(ecran);
    if (messageEchec) {
      var note = document.createElement("p");
      note.className = "mini-jeu-retour";
      note.textContent = messageEchec;
      conteneur.appendChild(note);
    }
    afficherVolet("volet-mini-jeu");
    var fin = function (reussi, score) {
      if (reussi) {
        terminerCommission(c, score);
      } else {
        var pnj = H.PNJ[c.pnj];
        lancerMiniJeu(c, pnj.nom + " : « " + pnj.encouragement + " »");
      }
    };
    switch (c.type) {
      case "grimoire":
        MJ.grimoire(ecran, c.params.taille, fin);
        break;
      case "carteDechiree":
        MJ.carteDechiree(ecran, c.params.taille, fin);
        break;
      case "messageChiffre":
        MJ.messageChiffre(ecran, c.params.palier, c.params.enigme, fin);
        break;
      case "croquis":
        MJ.croquis(ecran, c.params.seuil, fin);
        break;
      default:
        fin(false, 0);
    }
  }

  function terminerCommission(c, score) {
    var index = etat.actives.indexOf(c);
    if (index !== -1) etat.actives.splice(index, 1);
    etat.faites++;
    var pnj = H.PNJ[c.pnj];
    Core.ajouterXp(c.xp);
    Core.ajouterFlorins(c.florins);
    Core.statut("Commission rendue" + (score !== undefined && score !== 100 ? " (" + score + " %)" : "") + " : " + choisir(pnj.felicitations) + " +" + c.xp + " XP, +" + c.florins + " fl.");
    Core.sauver();
    majMarqueurs();
    fermerVolets();
    if ($("volet-journal") && !$("volet-journal").classList.contains("cache")) majJournal();
    if (etat.faites === 1) {
      setTimeout(function () {
        Core.statut("Capucine Rey murmure : « Des florins qui dorment ? Passe me voir... quand ma boutique ouvrira. »");
      }, 6000);
    }
    if (etat.actives.length < NB_MAX_ACTIVES) generer(false);
  }

  // ------------------------------------------------------------------
  // Histoire principale
  // ------------------------------------------------------------------
  function chapitreCourant() {
    if (etat.chapitre > H.CHAPITRES.length) return null;
    return H.CHAPITRES[etat.chapitre - 1];
  }

  function rangNecessaire(ch) {
    return Core.TITRES()[ch.requisRang].titre;
  }

  function lireLettre() {
    var ch = chapitreCourant();
    if (!ch) return;
    var corps = $("corps-lettre");
    corps.textContent = "";
    var pnj = H.PNJ[ch.pnj];
    var entete = document.createElement("div");
    entete.className = "pnj-bande";
    entete.innerHTML = '<span class="pnj-emoji">' + pnj.emoji + '</span><div><strong>' + pnj.nom + '</strong><br><em>' + pnj.role + '</em></div>';
    corps.appendChild(entete);
    var papier = document.createElement("div");
    papier.className = "lettre-papier";
    var lignes = ch.lettre.split("\n");
    for (var i = 0; i < lignes.length; i++) {
      var p = document.createElement("p");
      if (lignes[i] === "") p.className = "lettre-vide"; else p.textContent = lignes[i];
      papier.appendChild(p);
    }
    corps.appendChild(papier);
    var actions = document.createElement("div");
    actions.className = "mini-jeu-actions";
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "btn-principal";
    if (ch.type === "itineraire") btn.textContent = "Se mettre en route";
    else if (ch.type === "reperage") btn.textContent = "Aller au repère";
    else btn.textContent = "Se rendre au rendez-vous";
    btn.addEventListener("click", function () {
      organiserMission(ch);
    });
    actions.appendChild(btn);
    corps.appendChild(actions);
    if (!etat.lettreLue) {
      etat.lettreLue = true;
      Core.sauver();
      majMarqueurs();
    }
    afficherVolet("volet-lettre");
  }

  function organiserMission(ch) {
    var p = Core.position();
    if (!p && Core.carte()) p = [Core.carte().getCenter().lng, Core.carte().getCenter().lat];
    if (!p) { Core.statut("Sans position, la Guilde ne peut fixer le rendez-vous."); return; }

    if (ch.type === "reperage") {
      // le repère : un banc autour du joueur
      overpass(p[1], p[0], [ch.cat], RAYON_ACTION_M)
        .then(function (pools) {
          var pool = pools[ch.cat] || [];
          if (!pool.length) { Core.statut("Aucun repère trouvé autour de toi : déplace-toi et relis la lettre."); return; }
          etat.rendezVous = plusProche(pool, p[1], p[0]);
          Core.sauver();
          majMarqueurs();
          fermerVolets();
          Core.statut("Le repère est marqué sur ta carte : " + etat.rendezVous.nom + ", " + versChaine(distanceVers(etat.rendezVous)) + ".");
          majJournal();
        })
        .catch(function () {
          Core.statut("Overpass injoignable : le repère attendra un meilleur moment.");
        });
      return;
    }

    if (ch.type === "itineraire") {
      overpass(p[1], p[0], ["banc", "fontaine", "pointDeVue", "oeuvre"], RAYON_ACTION_M)
        .then(function (pools) {
          var fond = (pools.banc || []).concat(pools.fontaine || [], pools.pointDeVue || [], pools.oeuvre || []);
          if (fond.length < ch.etapes) { Core.statut("Pas assez de lieux pour l'itinéraire autour de toi."); return; }
          var etapes = [];
          var base = plusProche(fond, p[1], p[0]);
          etapes.push(base);
          var reste = fond.filter(function (f) { return f.id !== base.id; });
          while (etapes.length < ch.etapes && reste.length) {
            reste.sort(function (a, b) {
              return Core.distanceMetres(etapes[etapes.length - 1].lat, etapes[etapes.length - 1].lon, a.lat, a.lon) -
                     Core.distanceMetres(etapes[etapes.length - 1].lat, etapes[etapes.length - 1].lon, b.lat, b.lon);
            });
            etapes.push(reste.shift());
          }
          etat.itineraire = { etapes: etapes, etape: 0 };
          Core.sauver();
          majMarqueurs();
          fermerVolets();
          Core.statut("Les pas de Théodore : " + etapes.length + " étapes. La première est marquée sur ta carte.");
          majJournal();
        })
        .catch(function () {
          Core.statut("Overpass injoignable : l'itinéraire attendra.");
        });
      return;
    }

    if (ch.type === "epilogue") {
      overpass(p[1], p[0], ["mairie"], 3000)
        .then(function (pools) {
          var pool = pools.mairie || [];
          if (pool.length) {
            etat.rendezVous = plusProche(pool, p[1], p[0]);
          } else {
            etat.rendezVous = { id: "ici", lat: p[1], lon: p[0], nom: "ici même" };
          }
          Core.sauver();
          majMarqueurs();
          fermerVolets();
          Core.statut("Rendez-vous : " + etat.rendezVous.nom + ", " + versChaine(distanceVers(etat.rendezVous)) + ".");
          majJournal();
        })
        .catch(function () {
          etat.rendezVous = { id: "ici", lat: p[1], lon: p[0], nom: "ici même" };
          Core.sauver();
          majMarqueurs();
          Core.statut("Rendez-vous fixé ici même.");
        });
      return;
    }

    // chapitres de table : le rendez-vous au comptoir le plus plausible
    overpass(p[1], p[0], ["mairie", "banc", "fontaine"], 2500)
      .then(function (pools) {
        var pool = (pools.mairie || []).concat(pools.fontaine || [], pools.banc || []);
        if (!pool.length) {
          etat.rendezVous = { id: "ici", lat: p[1], lon: p[0], nom: "ici même" };
        } else {
          etat.rendezVous = plusProche(pool, p[1], p[0]);
        }
        Core.sauver();
        majMarqueurs();
        fermerVolets();
        Core.statut("Rendez-vous : " + etat.rendezVous.nom + ", " + versChaine(distanceVers(etat.rendezVous)) + ".");
        majJournal();
      })
      .catch(function () {
        etat.rendezVous = { id: "ici", lat: p[1], lon: p[0], nom: "ici même" };
        Core.sauver();
        majMarqueurs();
        Core.statut("Rendez-vous fixé ici même.");
      });
  }

  function ouvrirDialogueHistoire() {
    var ch = chapitreCourant();
    if (!ch) return;
    var pnj = H.PNJ[ch.pnj];
    var corps = $("corps-commission");
    corps.textContent = "";
    var entete = document.createElement("div");
    entete.className = "pnj-bande";
    entete.innerHTML = '<span class="pnj-emoji">' + pnj.emoji + '</span><div><strong>' + pnj.nom + '</strong><br><em>' + pnj.role + '</em></div>';
    corps.appendChild(entete);
    var replique = document.createElement("p");
    replique.className = "pnj-replique";
    replique.textContent = "« " + choisir(pnj.salutations) + " »";
    corps.appendChild(replique);
    var titre = document.createElement("h3");
    titre.textContent = "Chapitre " + ch.id + " : " + ch.titre;
    corps.appendChild(titre);
    var texte = document.createElement("p");
    texte.textContent = ch.surPlace;
    corps.appendChild(texte);
    var actions = document.createElement("div");
    actions.className = "mini-jeu-actions";
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "btn-principal";
    btn.textContent = ch.type === "epilogue" ? "Recevoir l'hommage de la Guilde" : "Commencer la mission";
    btn.addEventListener("click", function () {
      lancerMissionHistoire(ch);
    });
    actions.appendChild(btn);
    corps.appendChild(actions);
    afficherVolet("volet-commission");
  }

  function lancerMissionHistoire(ch) {
    if (ch.type === "epilogue") {
      terminerChapitre(ch);
      return;
    }
    if (ch.type === "reperage") {
      // le repère est atteint : le dialogue confirme la mission sur place
      terminerChapitre(ch);
      return;
    }
    if (ch.type === "itineraire") {
      Core.statut("La mission se valide en marchant. Suis les marqueurs.");
      fermerVolets();
      return;
    }
    var conteneur = $("mini-jeu-conteneur");
    $("mini-jeu-titre").textContent = "Chapitre " + ch.id + " : " + ch.titre;
    conteneur.textContent = "";
    var ecran = document.createElement("div");
    conteneur.appendChild(ecran);
    afficherVolet("volet-mini-jeu");
    var fin = function (reussi, score) {
      if (reussi) {
        terminerChapitre(ch, score);
      } else {
        var pnj = H.PNJ[ch.pnj];
        var note = document.createElement("p");
        note.className = "mini-jeu-retour";
        note.textContent = pnj.nom + " : « " + pnj.encouragement + " » Retente, arpenteur.";
        conteneur.insertBefore(note, conteneur.firstChild);
      }
    };
    switch (ch.type) {
      case "carteDechiree":
        MJ.carteDechiree(ecran, ch.taille, fin);
        break;
      case "messageChiffre":
        MJ.messageChiffre(ecran, ch.palier, choisirEnigmePalier(ch.palier), fin);
        break;
      case "croquis":
        MJ.croquis(ecran, ch.seuil, fin);
        break;
      case "grimoire":
        MJ.grimoire(ecran, ch.taille, fin);
        break;
      default:
        fin(false, 0);
    }
  }

  function choisirEnigmePalier(palier) {
    var banque = [];
    for (var i = 0; i < H.ENIGMES.length; i++) {
      if (H.ENIGMES[i].palier === palier) banque.push(H.ENIGMES[i]);
    }
    if (!banque.length) banque = H.ENIGMES;
    return choisir(banque);
  }

  function terminerChapitre(ch, score) {
    var pnj = H.PNJ[ch.pnj];
    Core.ajouterXp(ch.xp);
    Core.ajouterFlorins(ch.florins);
    etat.chapitresFinis.push(ch.id);
    etat.chapitre++;
    etat.lettreLue = false;
    etat.rendezVous = null;
    etat.chapitreSurPlace = false;
    etat.itineraire = null;
    Core.sauver();
    majMarqueurs();
    fermerVolets();
    Core.statut("Chapitre « " + ch.titre + " » accompli : +" + ch.xp + " XP, +" + ch.florins + " fl. " + ch.succes);
    if (etat.chapitre <= H.CHAPITRES.length) {
      setTimeout(function () {
        Core.statut("Une nouvelle missive de la Guilde t'attend au Journal.");
      }, 6000);
    } else {
      setTimeout(function () {
        Core.statut("L'Atlas est réuni. La Guilde te regarde marcher, arpenteur.");
      }, 6000);
    }
    majJournal();
  }

  // ------------------------------------------------------------------
  // Journal
  // ------------------------------------------------------------------
  function majJournal() {
    var corps = $("corps-journal");
    corps.textContent = "";

    // Progression
    var info = document.createElement("div");
    info.className = "journal-bloc";
    var t = Core.rangTitre();
    info.innerHTML = "<strong>" + t + "</strong> · " + Core.data.xp + " XP · " + Core.data.florins + " florins · " +
      etat.faites + " commission(s) rendue(s) · " + etat.chapitresFinis.length + "/" + H.CHAPITRES.length + " chapitre(s)";
    corps.appendChild(info);

    // Histoire
    var hist = document.createElement("div");
    hist.className = "journal-bloc";
    var titreH = document.createElement("h3");
    titreH.textContent = "📜 L'histoire de la Guilde";
    hist.appendChild(titreH);
    var ch = chapitreCourant();
    if (!ch) {
      hist.appendChild(texteBloc("L'Atlas aux pages manquantes est une histoire finie. Le monde, lui, reste à cartographier : les commissions continuent."));
    } else if (Core.rangIndex() < ch.requisRang) {
      hist.appendChild(texteBloc("Le récit attend que tu gagnes le titre de " + rangNecessaire(ch) + ". (Rends des commissions pour monter de rang.)"));
    } else {
      var ligne = document.createElement("p");
      ligne.textContent = "Chapitre " + ch.id + " : " + ch.titre + " — " + H.PNJ[ch.pnj].nom;
      hist.appendChild(ligne);
      var et = etat;
      if (!et.lettreLue) {
        hist.appendChild(boutonBloc("Lire la lettre", "btn-principal", function () { lireLettre(); }));
      } else if (ch.type === "itineraire" && et.itineraire) {
        hist.appendChild(texteBloc("Étape " + (et.itineraire.etape + 1) + "/" + et.itineraire.etapes.length + " : " + et.itineraire.etapes[et.itineraire.etape].nom + " (" + versChaine(distanceVers(et.itineraire.etapes[et.itineraire.etape])) + ")"));
        hist.appendChild(boutonBloc("Relire la lettre", "btn-secondaire", function () { lireLettre(); }));
      } else if (ch.type === "reperage" || ch.type === "itineraire") {
        hist.appendChild(texteBloc(ch.consigne));
        hist.appendChild(boutonBloc("Relire la lettre", "btn-secondaire", function () { lireLettre(); }));
      } else if (et.chapitreSurPlace) {
        hist.appendChild(boutonBloc("Ouvrir le dialogue", "btn-principal", function () { ouvrirDialogueHistoire(); }));
      } else if (et.rendezVous) {
        hist.appendChild(texteBloc("Rendez-vous : " + et.rendezVous.nom + " (" + versChaine(distanceVers(et.rendezVous)) + ")"));
        hist.appendChild(boutonBloc("Relire la lettre", "btn-secondaire", function () { lireLettre(); }));
      } else {
        hist.appendChild(texteBloc(ch.consigne));
        hist.appendChild(boutonBloc("Relire la lettre", "btn-secondaire", function () { lireLettre(); }));
      }
    }
    corps.appendChild(hist);

    // Commissions
    var com = document.createElement("div");
    com.className = "journal-bloc";
    var titreC = document.createElement("h3");
    titreC.textContent = "🎯 Commissions de la Guilde (" + etat.actives.length + "/" + NB_MAX_ACTIVES + ")";
    com.appendChild(titreC);
    if (!etat.actives.length) {
      com.appendChild(texteBloc("Aucune commission en cours. Appuie sur « Chercher des commissions »."));
    }
    for (var i = 0; i < etat.actives.length; i++) {
      (function (c) {
        var item = document.createElement("div");
        item.className = "journal-commission";
        var cible = cibleCommission(c);
        var d = distanceVers(cible);
        var distTxt = c.surPlace ? "tu es sur place !" : "à " + versChaine(d);
        var etapeTxt = c.type === "itineraire" ? " · étape " + (c.etape + 1) + "/" + c.etapes.length : "";
        var ligne1 = document.createElement("p");
        ligne1.textContent = "[" + c.lettre + "] " + c.titre + " — " + (cible ? cible.nom : "?") + " (" + distTxt + ")" + etapeTxt;
        item.appendChild(ligne1);
        com.appendChild(item);
      })(etat.actives[i]);
    }
    com.appendChild(boutonBloc("Chercher des commissions", "btn-secondaire", function () { generer(true); setTimeout(majJournal, 1500); }));
    corps.appendChild(com);
  }

  function texteBloc(t) {
    var p = document.createElement("p");
    p.textContent = t;
    return p;
  }

  function boutonBloc(t, classe, action) {
    var b = document.createElement("button");
    b.type = "button";
    b.className = classe;
    b.textContent = t;
    b.addEventListener("click", action);
    return b;
  }

  function ouvrirJournal() {
    majJournal();
    afficherVolet("volet-journal");
  }

  // ------------------------------------------------------------------
  // Init
  // ------------------------------------------------------------------
  function init(core) {
    Core = core;
    H = window.HISTOIRE;
    MJ = window.MiniJeux;
    if (Core.data.commissions) {
      var lu = Core.data.commissions;
      etat.actives = lu.actives || [];
      etat.faites = lu.faites || 0;
      etat.chapitre = lu.chapitre || 1;
      etat.chapitresFinis = lu.chapitresFinis || [];
      etat.lettreLue = !!lu.lettreLue;
      etat.rendezVous = lu.rendezVous || null;
      etat.chapitreSurPlace = !!lu.chapitreSurPlace;
      etat.itineraire = lu.itineraire || null;
    }

    $("btn-journal").addEventListener("click", ouvrirJournal);
    $("btn-commissions").addEventListener("click", function () {
      generer(true);
      ouvrirJournal();
    });
    $("voile").addEventListener("click", fermerVolets);
    var fermers = document.querySelectorAll("[data-fermer]");
    for (var i = 0; i < fermers.length; i++) {
      fermers[i].addEventListener("click", fermerVolets);
    }

    majMarqueurs();
    if (!etat.lettreLue && etat.chapitre === 1) {
      Core.statut("Une missive de la Guilde t'attend : ouvre le Journal (📜).");
    }
    if (etat.actives.length < NB_MAX_ACTIVES) generer(false);
  }

  return {
    init: init,
    surFix: surFix,
    surMoveend: surMoveend,
    etatPourSauvegarde: function () { return etat; },
    sauver: function () {
      Core.data.commissions = etat;
      Core.sauver();
    },
    majMarqueurs: majMarqueurs,
    ouvrirJournal: ouvrirJournal,
    _test: {
      lireLettre: lireLettre,
      organiserMission: organiserMission,
      ouvrirDialogueHistoire: ouvrirDialogueHistoire,
      lancerMissionHistoire: lancerMissionHistoire,
      chapitreCourant: chapitreCourant,
      generer: generer,
      composer: composer,
      etat: function () { return etat; }
    }
  };
})();
