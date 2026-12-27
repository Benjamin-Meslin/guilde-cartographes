/* La Guilde des Cartographes, v0.1 : les mini-jeux.
 * Chaque mini-jeu remplit un conteneur DOM et appelle fin(reussi, score).
 * Grimoire de chiffres (sudoku généré), Carte déchirée (puzzle),
 * Message chiffré (énigme), Croquis sur le vif (photo + tracé + score de ressemblance),
 * Fresque urbaine (photo d'un graffiti + tracé, même moteur que le croquis).
 * v0.2.39 : la Carte déchirée tire ses cartes dans le dossier cartes/ du
 * site (PNG de cartes anciennes, découverte par sondes, recadrage carré).
 * v0.2.42 : le Message chiffré déplie la page du Grand Registre qui éclaire
 * son énigme (énigmes érudit) et signale les énigmes de collection (fiche).
 * v0.2.50 : le carnet de croquis. Cinq encres habillent le tracé (la fidélité
 * se mesure désormais en luminance, l'encre en couleur compte), et le croquis
 * réussi se capture (photo sous le tracé, JPEG raisonnable) pour le Carnet
 * de la Guilde (carnet.js) : fin(reussi, score, capture).
 * v0.2.52 : le croquis botanique. Le même moteur décalque la photo
 * d'une plante pour Hortense la Botaniste en chef : la planche dessinée
 * rejoint l'onglet 🌱 Botaniste du carnet (commission du livre 2).
 * v0.2.59 : la Boîte de couleurs fines de la graineterie de Timothée
 * Sauvage étend la palette : cinq encres fines s'ajoutent aux cinq de
 * base quand le grainetier les a vendues (reglerEncresFines, appelé au
 * boot et à l'achat par commissions.js ; la fidélité se mesure
 * toujours en luminance, l'encre fine compte).
 * v0.2.91 : le dessin sans la photo. Le rendu réussi emporte un
 * QUATRIÈME argument, le dessin seul sur le papier (capturerDessin) :
 * le Carnet de croquis peut masquer la photo pour ne voir que le
 * dessin (fin(reussi, score, capture, dessin)).
 */
"use strict";

window.MiniJeux = (function () {
  var ENC = { papier: "#F3EAD8", encre: "#2E2618", accent: "#A03027" };

  // v0.2.59 : la Boîte de couleurs fines de la graineterie de Timothée
  // Sauvage (second livre). Cinq encres fines s'ajoutent aux cinq de base
  // quand le grainetier les a vendues ; commissions.js règle la bascule
  // au boot comme à l'achat (reglerEncresFines). La fidélité se mesure
  // toujours en luminance : l'encre fine compte comme les autres.
  var encresFinesPossedees = false;
  var ENCRES_FINES = [
    { nom: "🌹 Carmin de cochenille", couleur: "#9E3A50" },
    { nom: "🌊 Outremer", couleur: "#2E4E8E" },
    { nom: "🌿 Vert de sève", couleur: "#3E6E4E" },
    { nom: "🌰 Brun de noix", couleur: "#6E4E2E" },
    { nom: "🪶 Gris de futaie", couleur: "#8A8A80" }
  ];
  function reglerEncresFines(possede) {
    encresFinesPossedees = !!possede;
  }

  function sousTitre(conteneur, texte) {
    var p = document.createElement("p");
    p.className = "mini-jeu-note";
    p.textContent = texte;
    conteneur.appendChild(p);
  }

  function bouton(texte, classe, action) {
    var b = document.createElement("button");
    b.type = "button";
    b.textContent = texte;
    b.className = classe;
    b.addEventListener("click", action);
    return b;
  }

  function normaliser(t) {
    return (t || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9 ]/g, "")
      .replace(/\s+/g, " ")
      .trim();
  }

  // ==================================================================
  // GRIMOIRE DE CHIFFRES (sudoku 4x4, 6x6, 9x9, grille générée unique)
  // ==================================================================
  function boitesDe(n) {
    if (n === 4) return { w: 2, h: 2 };
    if (n === 6) return { w: 3, h: 2 };
    return { w: 3, h: 3 };
  }

  function candidats(grille, n, b, i) {
    var box = boitesDe(n);
    var res = [];
    for (var v = 1; v <= n; v++) {
      var ok = true;
      var l = Math.floor(i / n), c = i % n;
      for (var k = 0; k < n && ok; k++) {
        if (grille[l * n + k] === v || grille[k * n + c] === v) ok = false;
      }
      var bl = Math.floor(l / box.h) * box.h, bc = Math.floor(c / box.w) * box.w;
      for (var dl = 0; dl < box.h && ok; dl++) {
        for (var dc = 0; dc < box.w; dc++) {
          if (grille[(bl + dl) * n + (bc + dc)] === v) { ok = false; break; }
        }
      }
      if (ok) res.push(v);
    }
    return res;
  }

  function remplir(grille, n, i) {
    if (i === n * n) return true;
    if (grille[i] !== 0) return remplir(grille, n, i + 1);
    var cands = candidats(grille, n, -1, i);
    // melange deterministe simple
    for (var k = cands.length - 1; k > 0; k--) {
      var j = Math.floor(Math.random() * (k + 1));
      var t = cands[k]; cands[k] = cands[j]; cands[j] = t;
    }
    for (var a = 0; a < cands.length; a++) {
      grille[i] = cands[a];
      if (remplir(grille, n, i + 1)) return true;
      grille[i] = 0;
    }
    return false;
  }

  function compterSolutions(grille, n, i, limite) {
    if (i === n * n) return 1;
    if (grille[i] !== 0) return compterSolutions(grille, n, i + 1, limite);
    var total = 0;
    var cands = candidats(grille, n, -1, i);
    for (var a = 0; a < cands.length; a++) {
      grille[i] = cands[a];
      total += compterSolutions(grille, n, i + 1, limite - total);
      grille[i] = 0;
      if (total >= limite) return total;
    }
    return total;
  }

  function genererSudoku(n) {
    var solution = new Array(n * n).fill(0);
    remplir(solution, n, 0);
    var trous = n === 4 ? 8 : (n === 6 ? 16 : 40);
    var grille = solution.slice();
    var ordre = [];
    for (var i = 0; i < n * n; i++) ordre.push(i);
    for (var k = ordre.length - 1; k > 0; k--) {
      var j = Math.floor(Math.random() * (k + 1));
      var t = ordre[k]; ordre[k] = ordre[j]; ordre[j] = t;
    }
    var essais = 0;
    for (var a = 0; a < ordre.length && trous > 0 && essais < n * n * 2; a++) {
      var idx = ordre[a];
      if (grille[idx] === 0) continue;
      essais++;
      var garde = grille[idx];
      grille[idx] = 0;
      var test = grille.slice();
      if (compterSolutions(test, n, 0, 2) === 1) trous--;
      else grille[idx] = garde;
    }
    return { solution: solution, grille: grille };
  }

  function grimoire(conteneur, taille, fin) {
    conteneur.textContent = "";
    var n = taille === 9 ? 9 : (taille === 6 ? 6 : 4);
    sousTitre(conteneur, "Chaque chiffre de 1 à " + n + ", une seule fois par ligne, colonne et carré.");
    var jeu = genererSudoku(n);
    var box = boitesDe(n);

    var grille = document.createElement("div");
    grille.className = "grille-sudoku";
    grille.style.setProperty("--n", n);
    var cases = [];
    for (var i = 0; i < n * n; i++) {
      (function (idx) {
        var l = Math.floor(idx / n), c = idx % n;
        var cel = document.createElement("div");
        cel.className = "sudoku-case";
        if (jeu.grille[idx] !== 0) {
          cel.textContent = jeu.grille[idx];
          cel.classList.add("donnee");
        } else {
          var inp = document.createElement("input");
          inp.type = "text";
          inp.inputMode = "numeric";
          inp.maxLength = 1;
          inp.setAttribute("aria-label", "ligne " + (l + 1) + " colonne " + (c + 1));
          inp.addEventListener("input", function () {
            this.value = this.value.replace(/[^1-9]/g, "").slice(-1);
          });
          cel.appendChild(inp);
          cases.push({ cel: cel, inp: inp, idx: idx });
        }
        if (c % box.w === 0) cel.classList.add("bord-boite-gauche");
        if (l % box.h === 0) cel.classList.add("bord-boite-haut");
        grille.appendChild(cel);
      })(i);
    }
    conteneur.appendChild(grille);

    var retour = document.createElement("p");
    retour.className = "mini-jeu-retour";
    conteneur.appendChild(retour);

    var actions = document.createElement("div");
    actions.className = "mini-jeu-actions";
    actions.appendChild(bouton("Vérifier la grille", "btn-principal", function () {
      var vide = false;
      for (var a = 0; a < cases.length; a++) {
        if (!cases[a].inp.value) { vide = true; break; }
      }
      if (vide) {
        retour.textContent = "Des cases restent vides : le grimoire ne décroche pas.";
        return;
      }
      var juste = true;
      for (var b = 0; b < cases.length; b++) {
        if (parseInt(cases[b].inp.value, 10) !== jeu.solution[cases[b].idx]) { juste = false; cases[b].cel.classList.add("faux"); }
        else cases[b].cel.classList.remove("faux");
      }
      if (juste) fin(true, 100);
      else retour.textContent = "Le déclic n'a pas eu lieu : certains chiffres sonnent faux.";
    }));
    conteneur.appendChild(actions);
  }

  // ==================================================================
  // CARTE DÉCHIRÉE (puzzle : reconstituer la carte en morceaux)
  // ==================================================================
  // v0.2.39 : les cartes à recomposer sortent des archives de l'arpenteur.
  // Les PNG déposés dans le dossier cartes/ du site (carte-01.png,
  // carte-02.png..., numérotation continue à partir de 01, jusqu'à 50)
  // sont découverts par sondes : le premier numéro manquant arrête la
  // recherche (un site statique ne peut pas lister un dossier). Chaque
  // partie tire une carte au sort et la recadre en carré centré ; sans
  // aucune carte, la carte dessinée par l'Atlas reste le secours.
  var CARTES_DIR = "cartes/";
  var CARTES_MAX = 50;
  var cartesArchives = null; // découverte gardée pour la session

  function sonderCarte(url) {
    return new Promise(function (resoudre) {
      var im = document.createElement("img");
      im.onload = function () { resoudre(im); };
      im.onerror = function () { resoudre(null); };
      im.src = url;
    });
  }

  function chargerCartesArchives() {
    if (cartesArchives) return Promise.resolve(cartesArchives);
    cartesArchives = [];
    function sonderSuivante(i) {
      if (i > CARTES_MAX) return Promise.resolve(cartesArchives);
      var nom = CARTES_DIR + "carte-" + (i < 10 ? "0" : "") + i + ".png";
      return sonderCarte(nom).then(function (im) {
        if (!im) return Promise.resolve(cartesArchives);
        cartesArchives.push(im);
        return sonderSuivante(i + 1);
      });
    }
    return sonderSuivante(1);
  }

  // Le recadrage carré, centré : la carte ancienne garde ses proportions
  // (elle couvre le cadre, le dépassement tombe hors champ).
  function peindreCarteArchive(c, img) {
    var x = c.getContext("2d");
    var echelle = Math.max(c.width / img.width, c.height / img.height);
    var dw = img.width * echelle;
    var dh = img.height * echelle;
    x.drawImage(img, (c.width - dw) / 2, (c.height - dh) / 2, dw, dh);
  }

  function dessinerCarteProcedurale(c) {
    var x = c.getContext("2d");
    x.fillStyle = "#F3EAD8";
    x.fillRect(0, 0, c.width, c.height);
    // hachures de papier
    x.strokeStyle = "rgba(107,92,68,0.12)";
    x.lineWidth = 1;
    for (var i = -c.width; i < c.width; i += 14) {
      x.beginPath();
      x.moveTo(i, c.height);
      x.lineTo(i + c.width, 0);
      x.stroke();
    }
    // riviere
    x.strokeStyle = "#7FA8C9";
    x.lineWidth = 8;
    x.beginPath();
    x.moveTo(20, 60);
    x.bezierCurveTo(160, 20, 200, 180, 300, 140);
    x.bezierCurveTo(380, 110, 420, 300, 460, 280);
    x.stroke();
    // montagnes
    function mont(px, py, t) {
      x.fillStyle = "#EAE0C8";
      x.strokeStyle = "#8A7A5B";
      x.lineWidth = 2;
      x.beginPath();
      x.moveTo(px, py);
      x.lineTo(px + t, py);
      x.lineTo(px + t / 2, py - t * 0.9);
      x.closePath();
      x.fill();
      x.stroke();
    }
    mont(50, 300, 60);
    mont(100, 320, 80);
    mont(170, 330, 50);
    // route pointillee
    x.strokeStyle = "#C08A3E";
    x.lineWidth = 3;
    x.setLineDash([8, 6]);
    x.beginPath();
    x.moveTo(40, 420);
    x.quadraticCurveTo(200, 360, 280, 250);
    x.quadraticCurveTo(350, 170, 420, 120);
    x.stroke();
    x.setLineDash([]);
    // rose des vents
    x.strokeStyle = "#2E2618";
    x.lineWidth = 2;
    x.beginPath();
    x.arc(405, 45, 22, 0, Math.PI * 2);
    x.stroke();
    x.beginPath();
    x.moveTo(405, 20); x.lineTo(405, 70);
    x.moveTo(380, 45); x.lineTo(430, 45);
    x.moveTo(405, 20); x.lineTo(398, 32); x.lineTo(412, 32);
    x.closePath();
    x.fillStyle = "#A03027";
    x.fill();
    // noms de lieux
    x.fillStyle = "#2E2618";
    x.font = "italic 15px Georgia, serif";
    x.fillText("Rochef", 60, 285);
    x.fillText("Val-d'Encre", 290, 360);
    x.fillText("Le Perchoir", 330, 95);
    x.fillText("Rivière Aube", 140, 80);
    // cadre
    x.strokeStyle = "#2E2618";
    x.lineWidth = 4;
    x.strokeRect(4, 4, c.width - 8, c.height - 8);
  }

  function carteDechiree(conteneur, taille, fin) {
    conteneur.textContent = "";
    sousTitre(conteneur, "L'archiviste déplie une carte des archives...");
    chargerCartesArchives().then(function (cartes) {
    conteneur.textContent = "";
    var n = taille === 4 ? 4 : 3;
    sousTitre(conteneur, "Touche un fragment puis un autre pour les échanger. La vignette te sert de modèle.");
    var T = 480;
    var plein = document.createElement("canvas");
    plein.width = T;
    plein.height = T;
    if (cartes && cartes.length) {
      peindreCarteArchive(plein, cartes[Math.floor(Math.random() * cartes.length)]);
    } else {
      dessinerCarteProcedurale(plein); // secours : la carte dessinée par l'Atlas
    }
    var url = plein.toDataURL();

    // vignette modele
    var modele = document.createElement("img");
    modele.src = url;
    modele.className = "carte-modele";
    modele.alt = "Carte reconstituée attendue";
    conteneur.appendChild(modele);

    var grille = document.createElement("div");
    grille.className = "grille-puzzle";
    grille.style.setProperty("--n", n);
    var ordre = [];
    for (var i = 0; i < n * n; i++) ordre.push(i);
    // melange jusqu'a ce qu'aucune piece ne soit a sa place
    var ok = false;
    while (!ok) {
      for (var k = ordre.length - 1; k > 0; k--) {
        var j = Math.floor(Math.random() * (k + 1));
        var t = ordre[k]; ordre[k] = ordre[j]; ordre[j] = t;
      }
      ok = true;
      for (var a = 0; a < ordre.length; a++) if (ordre[a] === a) { ok = false; break; }
    }
    // La grille s'affiche plus petite que le canevas (min(320px, 80vw)) :
    // en pixels durs, chaque case ne montrait qu'un coin de son fragment
    // et la recomposition ne correspondait plus au modèle (v0.2.23). En
    // pourcentages, chaque case reçoit exactement son fragment, quelle que
    // soit la taille de l'écran : fond à n×100 %, position col/(n−1) et
    // rangée/(n−1) en % (astuce du puzzle CSS responsive).
    function positionFragment(el, f) {
      var col = f % n;
      var row = Math.floor(f / n);
      var pas = n > 1 ? n - 1 : 1;
      el.style.backgroundSize = (n * 100) + "% " + (n * 100) + "%";
      el.style.backgroundPosition = (col / pas * 100) + "% " + (row / pas * 100) + "%";
    }
    var cellules = [];
    var selection = -1;
    for (var pos = 0; pos < n * n; pos++) {
      (function (position) {
        var cel = document.createElement("button");
        cel.type = "button";
        cel.className = "puzzle-piece";
        var fragment = ordre[position];
        cel.style.backgroundImage = "url(" + url + ")";
        positionFragment(cel, fragment);
        cel.addEventListener("click", function () {
          if (selection === -1) {
            selection = position;
            cel.classList.add("choisi");
          } else if (selection === position) {
            selection = -1;
            cel.classList.remove("choisi");
          } else {
            var e1 = cellules[selection];
            var tmp = ordre[selection];
            ordre[selection] = ordre[position];
            ordre[position] = tmp;
            positionFragment(e1, ordre[selection]);
            positionFragment(cel, ordre[position]);
            e1.classList.remove("choisi");
            selection = -1;
            var resolu = true;
            for (var b = 0; b < ordre.length; b++) if (ordre[b] !== b) { resolu = false; break; }
            if (resolu) setTimeout(function () { fin(true, 100); }, 350);
          }
        });
        cellules.push(cel);
        grille.appendChild(cel);
      })(pos);
    }
    conteneur.appendChild(grille);
    });
  }

  // ==================================================================
  // MESSAGE CHIFFRÉ (énigme à réponse tapée)
  // ==================================================================
  function messageChiffre(conteneur, palier, enigme, fin) {
    conteneur.textContent = "";
    sousTitre(conteneur, "Réponse à taper. L'orthographe approximative est tolérée, l'approximation du sens non.");
    var carte = document.createElement("div");
    carte.className = "lettre-enigme";
    carte.textContent = enigme.question;
    conteneur.appendChild(carte);

    // v0.2.42 : l'énigme érudit cite sa page du Grand Registre (dossier
    // dépliant, sans quitter le mini-jeu) ; l'énigme de collection renvoie
    // à la fiche du cartographe, relisible au coffre ou dans le journal.
    if (enigme.registre && window.REGISTRE && window.REGISTRE.pages) {
      for (var pr = 0; pr < window.REGISTRE.pages.length; pr++) {
        if (window.REGISTRE.pages[pr].titre === enigme.registre) {
          var aide = document.createElement("details");
          aide.className = "aide-registre";
          var sommaire = document.createElement("summary");
          sommaire.textContent = "📖 Éclairage du Grand Registre";
          aide.appendChild(sommaire);
          var source = document.createElement("p");
          source.className = "aide-registre-source";
          source.textContent = "Page « " + window.REGISTRE.pages[pr].titre + " » du Grand Registre (bouton 📖 Registre) :";
          aide.appendChild(source);
          var parAide = window.REGISTRE.pages[pr].paragraphes;
          for (var pa = 0; pa < parAide.length; pa++) {
            var pp = document.createElement("p");
            pp.textContent = parAide[pa];
            aide.appendChild(pp);
          }
          conteneur.appendChild(aide);
          break;
        }
      }
    }
    if (enigme.fiche) {
      var noteCollection = document.createElement("p");
      noteCollection.className = "mini-jeu-note";
      noteCollection.textContent = "📜 Énigme de collection : elle honore un cartographe dont la fiche dort dans ton coffre (Sac → Coffre aux trésors) ou dans le journal. Relis-la si la mémoire tremble.";
      conteneur.appendChild(noteCollection);
    }

    var champ = document.createElement("input");
    champ.type = "text";
    champ.className = "champ-reponse";
    champ.placeholder = "La réponse est...";
    conteneur.appendChild(champ);

    var retour = document.createElement("p");
    retour.className = "mini-jeu-retour";
    conteneur.appendChild(retour);

    var essais = 0;
    var actions = document.createElement("div");
    actions.className = "mini-jeu-actions";
    actions.appendChild(bouton("Répondre", "btn-principal", function () {
      var rep = normaliser(champ.value);
      if (!rep) { retour.textContent = "Écris quelque chose : les archives détestent les pages blanches."; return; }
      var acceptees = enigme.reponses.map(normaliser);
      if (acceptees.indexOf(rep) !== -1) {
        fin(true, 100);
        return;
      }
      essais++;
      if (essais >= 3) {
        retour.textContent = "Non. Anselme soupire et murmure l'indice : « " + enigme.indice + " »";
      } else {
        retour.textContent = "Non, ce n'est pas cela. (" + essais + "/3 essais)";
      }
    }));
    actions.appendChild(bouton("Demander l'indice", "btn-secondaire", function () {
      retour.textContent = "Anselme fronce les sourcils, puis cède : « " + enigme.indice + " »";
    }));
    conteneur.appendChild(actions);
    setTimeout(function () { champ.focus(); }, 50);
  }

  // ==================================================================
  // CROQUIS SUR LE VIF (photo + tracé au doigt + score de ressemblance)
  // ==================================================================
  function dilater(masque, W, H) {
    var copie = masque.slice();
    for (var y = 0; y < H; y++) {
      for (var x = 0; x < W; x++) {
        if (masque[y * W + x]) continue;
        var voisin = false;
        for (var dy = -1; dy <= 1 && !voisin; dy++) {
          for (var dx = -1; dx <= 1; dx++) {
            var yy = y + dy, xx = x + dx;
            if (yy >= 0 && yy < H && xx >= 0 && xx < W && masque[yy * W + xx]) { voisin = true; break; }
          }
        }
        if (voisin) copie[y * W + x] = 1;
      }
    }
    return copie;
  }

  function scoreCroquis(photoCanvas, traceCanvas) {
    var W = 64, H = 48;
    var g = document.createElement("canvas");
    g.width = W;
    g.height = H;
    var gx = g.getContext("2d");
    gx.drawImage(photoCanvas, 0, 0, W, H);
    var d = gx.getImageData(0, 0, W, H).data;
    var lum = new Float32Array(W * H);
    for (var i = 0; i < W * H; i++) {
      lum[i] = 0.299 * d[i * 4] + 0.587 * d[i * 4 + 1] + 0.114 * d[i * 4 + 2];
    }
    var mag = new Float32Array(W * H);
    for (var y = 1; y < H - 1; y++) {
      for (var x = 1; x < W - 1; x++) {
        var gxx = lum[y * W + x + 1] - lum[y * W + x - 1];
        var gyy = lum[(y + 1) * W + x] - lum[(y - 1) * W + x];
        mag[y * W + x] = Math.sqrt(gxx * gxx + gyy * gyy);
      }
    }
    var tri = Array.prototype.slice.call(mag).sort(function (a, b) { return b - a; });
    var seuil = tri[Math.floor(tri.length * 0.22)] || 1;
    var masque = new Uint8Array(W * H);
    var nbMasque = 0;
    for (i = 0; i < W * H; i++) {
      if (mag[i] >= seuil) { masque[i] = 1; nbMasque++; }
    }
    var masqueD = dilater(dilater(masque, W, H), W, H);

    var t = document.createElement("canvas");
    t.width = W;
    t.height = H;
    var tx = t.getContext("2d");
    tx.fillStyle = "#FFFFFF";
    tx.fillRect(0, 0, W, H);
    tx.drawImage(traceCanvas, 0, 0, W, H);
    var td = tx.getImageData(0, 0, W, H).data;
    var trait = new Uint8Array(W * H);
    var nbTrait = 0;
    for (i = 0; i < W * H; i++) {
      // v0.2.50 : les encres en couleur comptent aussi. On mesure la
      // luminance du tracé sur le papier blanc, pas seulement le canal
      // rouge de l'encre noire : sanguine, indigo, vert et ocre marquent
      // le papier, un coup de craie pâle ne marque pas.
      var lt = 0.299 * td[i * 4] + 0.587 * td[i * 4 + 1] + 0.114 * td[i * 4 + 2];
      if (lt < 140) { trait[i] = 1; nbTrait++; }
    }
    if (nbTrait < 8 || nbMasque === 0) return 0;
    var traitD = dilater(dilater(trait, W, H), W, H);

    var bonnes = 0, couverts = 0;
    for (i = 0; i < W * H; i++) {
      if (trait[i] && masqueD[i]) bonnes++;
      if (masque[i] && traitD[i]) couverts++;
    }
    var precision = bonnes / nbTrait;
    var rappel = couverts / nbMasque;
    if (precision + rappel === 0) return 0;
    return Math.round((2 * precision * rappel / (precision + rappel)) * 100);
  }

  // v0.2.50 : le croquis réussi se capture pour le carnet. La photo et le
  // tracé s'assemblent sur une page de papier (JPEG raisonnable : le
  // carnet voyage dans la sauvegarde du navigateur, huit pages par onglet).
  function capturerCroquis(photo, trace) {
    try {
      var c = document.createElement("canvas");
      c.width = photo.width;
      c.height = photo.height;
      var x = c.getContext("2d");
      x.fillStyle = "#F3EAD8";
      x.fillRect(0, 0, c.width, c.height);
      x.drawImage(photo, 0, 0);
      x.drawImage(trace, 0, 0);
      if (typeof c.toDataURL !== "function") return null;
      return c.toDataURL("image/jpeg", 0.65);
    } catch (e) {
      return null;
    }
  }

  // v0.2.91 : le dessin seul, sur le papier de la Guilde, sans la photo.
  // Le carnet de croquis peut masquer la photo pour ne voir que le
  // dessin : encore faut-il que le dessin voyage. Même JPEG raisonnable
  // (le tracé sur papier plat se comprime mieux que la photo).
  function capturerDessin(trace) {
    try {
      var c = document.createElement("canvas");
      c.width = trace.width;
      c.height = trace.height;
      var x = c.getContext("2d");
      x.fillStyle = "#F3EAD8";
      x.fillRect(0, 0, c.width, c.height);
      x.drawImage(trace, 0, 0);
      if (typeof c.toDataURL !== "function") return null;
      return c.toDataURL("image/jpeg", 0.65);
    } catch (e) {
      return null;
    }
  }

  function moteurCroquis(conteneur, seuil, fin, textes) {
    conteneur.textContent = "";
    sousTitre(conteneur, textes.consigne);

    var L = 480, Ht = 360;
    var photo = document.createElement("canvas");
    photo.width = L;
    photo.height = Ht;
    var pctx = photo.getContext("2d");
    pctx.fillStyle = "#EAE0C8";
    pctx.fillRect(0, 0, L, Ht);
    var trace = document.createElement("canvas");
    trace.width = L;
    trace.height = Ht;
    var tctx = trace.getContext("2d");

    var empilement = document.createElement("div");
    empilement.className = "croquis-pile";
    photo.className = "croquis-photo";
    trace.className = "croquis-trace";
    empilement.appendChild(photo);
    empilement.appendChild(trace);
    conteneur.appendChild(empilement);

    // L'outil du trait au choix (v0.2.23) : feutre fin, marqueur moyen,
    // bombe aérosol épaisse. La fidélité s'en ressent : le feutre exige
    // du poignet, la bombe couvre large mais noie la précision.
    var epaisseur = 2;
    var OUTILS_CROQUIS = [
      { nom: "✒️ Feutre (fin)", largeur: 2 },
      { nom: "🖊️ Marqueur (moyen)", largeur: 5 },
      { nom: "🎨 Bombe aérosol (épais)", largeur: 12 }
    ];
    var barreOutils = document.createElement("div");
    barreOutils.className = "mini-jeu-actions";
    var boutonsOutils = [];
    for (var oi = 0; oi < OUTILS_CROQUIS.length; oi++) {
      (function (outil, rang) {
        var b = bouton(outil.nom, rang === 0 ? "btn-principal" : "btn-secondaire", function () {
          epaisseur = outil.largeur;
          for (var r = 0; r < boutonsOutils.length; r++) {
            boutonsOutils[r].className = r === rang ? "btn-principal" : "btn-secondaire";
          }
        });
        boutonsOutils.push(b);
        barreOutils.appendChild(b);
      })(OUTILS_CROQUIS[oi], oi);
    }
    conteneur.appendChild(barreOutils);

    // v0.2.50 : les encres du carnet. La Guilde fournit cinq encres : la
    // noire fait la fidélité, les quatre autres habillent le dessin. La
    // Boîte de couleurs fines du vendeur de botanique étendra la palette
    // quand le livre 2 ouvrira sa boutique.
    // v0.2.59 : c'est fait : la Boîte de couleurs fines de la graineterie
    // ajoute cinq encres fines à qui les possède (reglerEncresFines).
    var ENCRES_CROQUIS = [
      { nom: "🖤 Encre noire", couleur: "#1A1408" },
      { nom: "🩸 Sanguine", couleur: "#8B3A2E" },
      { nom: "🫐 Indigo", couleur: "#2E4A6E" },
      { nom: "🍃 Vert feuille", couleur: "#3E5A2E" },
      { nom: "🌾 Ocre", couleur: "#9A6A2E" }
    ];
    if (encresFinesPossedees) ENCRES_CROQUIS = ENCRES_CROQUIS.concat(ENCRES_FINES);
    var encreChoisie = ENCRES_CROQUIS[0].couleur;
    var barreEncres = document.createElement("div");
    barreEncres.className = "mini-jeu-actions";
    var boutonsEncres = [];
    for (var ei = 0; ei < ENCRES_CROQUIS.length; ei++) {
      (function (encreObjet, rangE) {
        var b = bouton(encreObjet.nom, rangE === 0 ? "btn-principal" : "btn-secondaire", function () {
          encreChoisie = encreObjet.couleur;
          for (var r2 = 0; r2 < boutonsEncres.length; r2++) {
            boutonsEncres[r2].className = r2 === rangE ? "btn-principal" : "btn-secondaire";
          }
        });
        boutonsEncres.push(b);
        barreEncres.appendChild(b);
      })(ENCRES_CROQUIS[ei], ei);
    }
    conteneur.appendChild(barreEncres);

    var photoChargee = false;
    var input = document.createElement("input");
    input.type = "file";
    input.accept = "image/*";
    input.capture = "environment";
    input.className = "cache-visuellement";
    input.addEventListener("change", function () {
      var f = input.files && input.files[0];
      if (!f) return;
      var img = new Image();
      var urlObj = URL.createObjectURL(f);
      img.onload = function () {
        // cadrage "cover"
        var ratio = Math.max(L / img.width, Ht / img.height);
        var w = img.width * ratio, h = img.height * ratio;
        pctx.fillStyle = "#EAE0C8";
        pctx.fillRect(0, 0, L, Ht);
        pctx.drawImage(img, (L - w) / 2, (Ht - h) / 2, w, h);
        tctx.clearRect(0, 0, L, Ht);
        photoChargee = true;
        retour.textContent = textes.okPhoto;
        URL.revokeObjectURL(urlObj);
      };
      img.onerror = function () {
        retour.textContent = "Photo illisible pour la guilde.";
        URL.revokeObjectURL(urlObj);
      };
      img.src = urlObj;
    });
    conteneur.appendChild(input);

    // tracé au doigt
    var dessine = false;
    var dernier = null;
    function pos(e) {
      var r = trace.getBoundingClientRect();
      return { x: (e.clientX - r.left) * (L / r.width), y: (e.clientY - r.top) * (Ht / r.height) };
    }
    function tracer(de, a) {
      tctx.strokeStyle = encreChoisie; // v0.2.50 : l'encre choisie
      tctx.lineWidth = epaisseur;
      tctx.lineCap = "round";
      tctx.lineJoin = "round";
      tctx.beginPath();
      tctx.moveTo(de.x, de.y);
      tctx.lineTo(a.x, a.y);
      tctx.stroke();
    }
    trace.addEventListener("pointerdown", function (e) {
      if (!photoChargee) { retour.textContent = "Prends d'abord la photo, arpenteur."; return; }
      dessine = true;
      dernier = pos(e);
      tracer(dernier, { x: dernier.x + 0.1, y: dernier.y });
      try { trace.setPointerCapture(e.pointerId); } catch (err) { /* capture optionnelle */ }
      e.preventDefault();
    });
    trace.addEventListener("pointermove", function (e) {
      if (!dessine) return;
      var p = pos(e);
      tracer(dernier, p);
      dernier = p;
      e.preventDefault();
    });
    function finTrait() { dessine = false; dernier = null; }
    trace.addEventListener("pointerup", finTrait);
    trace.addEventListener("pointercancel", finTrait);
    trace.addEventListener("pointerleave", function () { if (dessine) finTrait(); });

    var retour = document.createElement("p");
    retour.className = "mini-jeu-retour";
    retour.textContent = textes.retourInitial;
    conteneur.appendChild(retour);

    var actions = document.createElement("div");
    actions.className = "mini-jeu-actions";
    actions.appendChild(bouton(textes.libPhoto, "btn-principal", function () { input.click(); }));
    actions.appendChild(bouton("Effacer le tracé", "btn-secondaire", function () {
      tctx.clearRect(0, 0, L, Ht);
      retour.textContent = "Tracé effacé. À ton doigt.";
    }));
    actions.appendChild(bouton(textes.libRendre, "btn-principal", function () {
      if (!photoChargee) { retour.textContent = textes.sansPhoto; return; }
      var score = scoreCroquis(photo, trace);
      // v0.2.50 : la page réussie se capture pour le Carnet de la Guilde
      // (le verdict emporte un troisième argument : fin(reussi, score, capture)).
      // v0.2.91 : et un quatrième, le dessin seul (le carnet masque la photo).
      if (score >= seuil) fin(true, score, capturerCroquis(photo, trace), capturerDessin(trace));
      else retour.textContent = textes.tropBas + score + textes.retente;
    }));
    conteneur.appendChild(actions);
  }

  function croquis(conteneur, seuil, fin) {
    moteurCroquis(conteneur, seuil, fin, {
      consigne: "Prends une photo du paysage, puis repasse ses contours au doigt. Fidélité exigée : " + seuil + " %.",
      retourInitial: "Aucune photo pour l'instant.",
      okPhoto: "Photo reçue. Repasse les contours au doigt, puis rends le croquis.",
      libPhoto: "📸 Prendre la photo",
      libRendre: "Rendre le croquis",
      sansPhoto: "Sans photo, pas de croquis : la guilde n'achète pas l'encre au kilo.",
      tropBas: "Croquis rendu à ",
      retente: " % (il faut " + seuil + " %). La guilde est difficile, pas aveugle : retente."
    });
  }

  function graffiti(conteneur, seuil, fin) {
    moteurCroquis(conteneur, seuil, fin, {
      consigne: "Photographie le graffiti au plus près, puis repasse-le au doigt. Fidélité exigée : " + seuil + " %.",
      retourInitial: "Aucune photo. Trouve un graffiti : en ville, ils ne manquent pas.",
      okPhoto: "Photo reçue. Repasse le graffiti au doigt, puis rends ta fresque.",
      libPhoto: "📸 Photographier le graffiti",
      libRendre: "Rendre la fresque",
      sansPhoto: "Sans photo, pas de fresque : la guilde n'achète pas l'aérosol au kilo.",
      tropBas: "Fresque rendue à ",
      retente: " % (il faut " + seuil + " %). L'art est patient : retente."
    });
  }

  // v0.2.52 : le croquis botanique d'Hortense. Même moteur que le croquis
  // de paysage : la photo cadre une plante, l'encre décalque ses contours,
  // la planche dessinée rejoint l'onglet 🌱 Botaniste du carnet.
  function croquisBotanique(conteneur, seuil, fin) {
    moteurCroquis(conteneur, seuil, fin, {
      consigne: "Prends une photo de la plante, puis décalque-la à l'encre. Fidélité exigée : " + seuil + " %.",
      retourInitial: "Aucune plante en vue. Trouve-en une : elles poussent partout.",
      okPhoto: "Plante cadrée. Décalque ses contours au doigt, puis rends la planche.",
      libPhoto: "📸 Photographier la plante",
      libRendre: "Rendre la planche",
      sansPhoto: "Sans photo, pas de planche : Hortense n'achète pas les feuilles mortes.",
      tropBas: "Planche rendue à ",
      retente: " % (il faut " + seuil + " %). La plante ne bouge pas, elle t'attend : retente."
    });
  }

  function resetArchives() {
    cartesArchives = null; // harnais : chaque scénario redécouvre le dossier
  }

  return {
    grimoire: grimoire,
    carteDechiree: carteDechiree,
    messageChiffre: messageChiffre,
    croquis: croquis,
    graffiti: graffiti,
    croquisBotanique: croquisBotanique,
    reglerEncresFines: reglerEncresFines, // v0.2.59 : la Boîte de couleurs fines (harnais)
    normaliser: normaliser,
    _genererSudoku: genererSudoku,
    _compterSolutions: compterSolutions,
    // v0.2.39 : les cartes d'archive, pour l'harnais
    _resetArchives: resetArchives,
    _chargerCartesArchives: chargerCartesArchives,
    _sonderCarte: sonderCarte,
    _peindreCarteArchive: peindreCarteArchive,
    _nbCartesArchives: function () { return cartesArchives ? cartesArchives.length : -1; }
  };
})();
