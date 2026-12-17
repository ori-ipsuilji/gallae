// 앱 파일만 저장해 두고, 인터넷이 없을 때 꺼내 씁니다. 지도와 검색은 저장하지 않습니다.
const C = 'gallae-v12';
const FILES = ['./', 'index.html', 'style.css', 'app.js', 'show.js', 'spots.js', 'today.js', 'plan.js', 'picks.js', 'ask.js', 'ai.js', 'guides.js', 'icon.svg', 'icon-192.png', 'manifest.webmanifest', 'vendor/leaflet.js', 'vendor/leaflet.css', 'vendor/Sortable.min.js', 'vendor/lz-string.min.js'];
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('gallae-') && x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok) { const copy = r.clone(); e.waitUntil(caches.open(C).then(c => c.put(e.request, copy))); }
    return r;
  }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
