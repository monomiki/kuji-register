/* 久印良品 会計 Service Worker */
var CACHE_NAME = 'kuji-register-v6';
var CORE = [
  './',
  './index.html',
  './style.css',
  './config.js',
  './app.js',
  './manifest.webmanifest',
  './assets/logo.png',
  './assets/icon-192.png',
  './assets/icon-512.png',
  './assets/apple-touch-icon.png'
];
var ITEM_IDS = [
  'tee-lapwing', 'tee-grus', 'tee-cygnet', 'tote-bag', 'folder', 'note',
  'cut-grus', 'cut-lapwing', 'cut-grus-lapwing', 'kiss-cut-l', 'mini-cut', 'cheki',
  'cut-mitsuki-a', 'cut-mitsuki-b', 'cut-mitsuki-c',
  'postcard-set', 'mug', 'acrylic-block', 'magnetic-sticker', 'cut-sticker-r',
  'cloth-pouch', 'coaster', 'kiss-cut-r', 'acrylic-stand-all', 'acrylic-stand-abc',
  'acrylic-keychain', 'acrylic-keychains-connecting'
];
ITEM_IDS.forEach(function (id) { CORE.push('./assets/items/' + id + '.png'); });

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE_NAME).then(function (cache) { return cache.addAll(CORE); })
      .then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) { return k !== CACHE_NAME; }).map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (event) {
  var req = event.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // config.js は最新を取りに行き、だめならキャッシュ（オフライン時）
  if (url.pathname.indexOf('/config.js') >= 0) {
    event.respondWith(
      fetch(req).then(function (res) {
        if (res && res.ok) {
          var copy = res.clone();
          caches.open(CACHE_NAME).then(function (cache) { cache.put(req, copy); });
        }
        return res;
      }).catch(function () { return caches.match(req); })
    );
    return;
  }

  // それ以外の同一オリジン資産はキャッシュ優先、背後で更新
  event.respondWith(
    caches.match(req).then(function (cached) {
      var fetchPromise = fetch(req).then(function (res) {
        if (res && res.ok) {
          var copy = res.clone();
          caches.open(CACHE_NAME).then(function (cache) { cache.put(req, copy); });
        }
        return res;
      }).catch(function () { return cached; });
      return cached || fetchPromise;
    })
  );
});
