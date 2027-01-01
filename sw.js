/* Keeps the game on the device so it opens without internet. New versions are fetched whenever there is a connection. */
const CACHE = 'khuli-sarak-v1';
const FILES = ['./', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('khuli-sarak-') && n !== CACHE).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin || !u.href.startsWith(self.registration.scope)) return;
  const key = r.mode === 'navigate' ? './' : r;
  e.respondWith(caches.open(CACHE).then(async c => {
    const net = fetch(r).then(async a => { if (a.ok) await c.put(key, a.clone()); return a; });
    const old = await c.match(key);
    if (!old) return net;
    e.waitUntil(net.catch(() => {}));
    /* wait briefly for the newest version, then open the saved one */
    return Promise.race([net.catch(() => old), new Promise(ok => setTimeout(ok, 4000, old))]);
  }));
});
