/* Rakendus avaneb ka nõrga internetiga: võta uus versioon võrgust, kui 4 sekundiga vastust ei ole, siis telefoni mälust.
   Kliendi andmeid siin ei hoita: skripti (script.google.com) päringud lähevad alati otse võrku. */
var MALU = 'heli-62f4cf9';
var FAILID = ['./', 'manifest.webmanifest', 'ikoon-192.png', '../fondid/fraunces-latin.woff2', '../fondid/nunito-sans-latin.woff2', '../pildid/qr-broneeri.svg'];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(MALU).then(function (c) { return c.addAll(FAILID); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (k) {
    return Promise.all(k.filter(function (x) { return x.indexOf('heli-') === 0 && x !== MALU; }).map(function (x) { return caches.delete(x); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || /\.apk$|versioon\.txt$/.test(u.pathname)) return;
  e.respondWith(new Promise(function (ok, viga) {
    var valmis = false;
    function malust(err) {
      if (valmis) return;
      caches.match(e.request, { ignoreSearch: true }).then(function (r) {
        if (r && !valmis) { valmis = true; ok(r); } else if (!r && err) viga(err);
      });
    }
    var t = setTimeout(malust, 4000);
    fetch(e.request).then(function (r) {
      clearTimeout(t);
      if (r.ok) { var koopia = r.clone(); caches.open(MALU).then(function (c) { c.put(e.request, koopia); }); }
      if (!valmis) { valmis = true; ok(r); }
    }, function (err) { clearTimeout(t); malust(err); });
  }));
});
