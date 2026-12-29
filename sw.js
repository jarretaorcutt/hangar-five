// Keeps Hangar Five working without the internet. It only runs after somebody presses "Save it for offline" on app.html.
// The newest file from the network comes first. The saved copy steps in when there is no network, or when it takes too long.
const NAME = 'hangar-five', HOME = new URL('./', self.location).href;
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
// Never makes the store itself: when somebody removes the saved copy, it stays removed.
const store = async () => await caches.has(NAME) ? caches.open(NAME) : null;
const saved = async r => { const c = await store(); if (!c) return undefined; return await c.match(r, { ignoreSearch: true }) || (r.mode === 'navigate' ? await c.match(new URL('404.html', HOME).href) : undefined); };
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET' || !r.url.startsWith(HOME) || r.headers.has('range')) return;
  e.respondWith((async () => {
    const net = fetch(r).then(async a => { if (a.status === 200) { const b = a.clone(), u = new URL(r.url); u.search = u.hash = ''; e.waitUntil(store().then(c => c?.put(u.href, b)).catch(() => {})); } return a; });
    const late = new Promise(go => setTimeout(go, 6000)).then(() => saved(r)); late.catch(() => {}); net.catch(() => {});
    try { const a = await Promise.race([net, late]) || await net; if (a.status < 500) return a; return await saved(r) || a; } catch (x) { const a = await saved(r); if (a) return a; throw x; }
  })());
});
