/* Tren Urquiza horarios: guarda la página para usarla sin señal. */
var CACHE = 'urquiza-d0646ff408';
var CORE = ['./', './index.html', './privacidad.html', './terminos.html', './anunciar.html', './manifest.webmanifest', './favicon.svg', './icon-192.png', './icon-512.png', './apple-touch-icon.png'];

self.addEventListener('install', function(e){
  e.waitUntil(caches.open(CACHE).then(function(c){ return c.addAll(CORE); }).then(function(){ return self.skipWaiting(); }));
});

self.addEventListener('activate', function(e){
  e.waitUntil(caches.keys().then(function(keys){
    return Promise.all(keys.filter(function(k){ return k.indexOf('urquiza-') === 0 && k !== CACHE; }).map(function(k){ return caches.delete(k); }));
  }).then(function(){ return self.clients.claim(); }));
});

function pageKey(url){
  if (url.pathname.endsWith('privacidad.html')) return './privacidad.html';
  if (url.pathname.endsWith('terminos.html')) return './terminos.html';
  if (url.pathname.endsWith('anunciar.html')) return './anunciar.html';
  return './index.html';
}

self.addEventListener('fetch', function(e){
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  /* Lo que está en una subcarpeta del sitio (por ejemplo /rumbo/) es de otro proyecto: no se toca ni se guarda. */
  if (url.origin === self.location.origin){
    var base = new URL('./', self.location).pathname;
    if (url.pathname.indexOf(base) !== 0 || url.pathname.slice(base.length).indexOf('/') >= 0) return;
  }
  /* La página: primero internet (así llegan los horarios nuevos), si no hay señal, la copia guardada. */
  if (req.mode === 'navigate'){
    e.respondWith(fetch(req).then(function(res){
      /* solo se guarda una página que llegó bien (no un error ni una redirección, como /rumbo sin la barra final) */
      if (res.ok){ var copy = res.clone(); caches.open(CACHE).then(function(c){ c.put(pageKey(url), copy); }); }
      return res;
    }).catch(function(){
      return caches.match(pageKey(url));
    }));
    return;
  }
  /* Íconos y tipografías: la copia guardada, y se actualiza en segundo plano. */
  var mine = url.origin === self.location.origin;
  var fonts = url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com';
  if (mine || fonts){
    e.respondWith(caches.match(req).then(function(hit){
      var net = fetch(req).then(function(res){
        if (res && (res.ok || res.type === 'opaque')){ var copy = res.clone(); caches.open(CACHE).then(function(c){ c.put(req, copy); }); }
        return res;
      }).catch(function(){ return hit; });
      return hit || net;
    }));
  }
});
