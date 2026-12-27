/* Service worker de La Guilde des Cartographes : coquille en cache, tuiles en direct. */
"use strict";

var CACHE = "guilde-cartographes-v0-2-90";
var ASSETS = [
  "./",
  "./index.html",
  "./style.css",
  "./script.js",
  "./histoire.js",
  "./mini-jeux.js",
  "./registre.js",
  "./almanach.js",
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
