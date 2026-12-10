// Offline support: cache everything on install and serve it from the cache.
// Updates: bump CACHE whenever a file changes. The browser checks sw.js on launch; a changed file installs
// a fresh copy of every file (below), and the page reloads into it at the menu (see the bottom of index.html).
// PERF: no background re-download of every file on each launch (the version bump already delivers updates).
const CACHE = 'ramparts-v30';
const FILES = ['./', './index.html', './manifest.json', './icon-180.png', './icon-192.png', './icon-512.png'];

self.addEventListener('install', e => {
  // cache: 'reload' skips the browser's HTTP cache, so a new version never gets installed with stale files
  e.waitUntil(caches.open(CACHE)
    .then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))
    .then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// cache first; anything not cached (shouldn't happen) comes from the network
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(hit => hit || fetch(e.request)));
});
