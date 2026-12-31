/* Keeps the whole game and its three lessons on this device. After the first visit it needs no internet.
   It answers only for pages in this folder. A request to any other server is refused. */
importScripts('files.js');
const NAME = self.GAME_FILES.name;
self.addEventListener('install', e => e.waitUntil(caches.open(NAME).then(c => c.addAll(self.GAME_FILES.files.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(l => Promise.all(l.filter(k => k.startsWith('hangar-five-game-') && k !== NAME).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (!/^https?:$/.test(u.protocol)) return;
  if (u.origin !== location.origin) { e.respondWith(new Response('', { status: 403, statusText: 'The game asks no other server' })); return; }
  if (e.request.method !== 'GET') return;
  const at = u.origin + u.pathname.replace(/\/$/, '/index.html');
  e.respondWith(caches.open(NAME).then(c => c.match(at)).then(r => r || fetch(e.request)));
});
