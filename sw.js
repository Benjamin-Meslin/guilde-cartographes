/* Service worker de La Guilde des Cartographes : coquille en cache, tuiles en direct. */
"use strict";

var CACHE = "guilde-cartographes-v0-2-68";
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
  "./amis.js",
  "./voliere.js",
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
      .then(function (c) { return c.addAll(ASSETS); })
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
      return fetch(e.request).then(function (reponse) {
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
