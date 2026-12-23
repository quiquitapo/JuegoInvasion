// Invasión 2.0: deja el juego guardado para jugar sin conexión.
// La página se pide primero a la red (para recibir las novedades) y, sin
// conexión, sale la copia guardada; la música y los iconos, de la copia.
const CACHE = 'invasion-v3';          // al cambiarlo se tira lo viejo (los iconos de antes, por ejemplo)
const BASICOS = ['./', './index.html', './manifest.webmanifest', './iconos/icono-192.png?v=3', './iconos/icono-512.png?v=3', './iconos/icono-maskable-512.png?v=3', './iconos/icono-180.png?v=3',
                 './musica/registro.mp3', './musica/ajustes.mp3', './musica/omnidroide.mp3', './musica/centurion.mp3'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => Promise.all(BASICOS.map(u => c.add(u).catch(() => {})))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request;
  // el servidor (salas en línea y ranking) va siempre por la red: guardado, la sala no cambiaría nunca
  if (new URL(r.url).pathname.includes('/api/')) return;
  if (r.method !== 'GET' || r.headers.has('range') || new URL(r.url).origin !== location.origin) return;
  if (r.mode === 'navigate' || r.destination === 'document'){
    e.respondWith(fetch(r).then(res => { const cp = res.clone(); caches.open(CACHE).then(c => c.put('./index.html', cp)); return res; })
      .catch(() => caches.match('./index.html').then(m => m || caches.match('./'))));
    return;
  }
  e.respondWith(caches.match(r).then(m => m || fetch(r).then(res => {
    if (res.ok && res.type === 'basic'){ const cp = res.clone(); caches.open(CACHE).then(c => c.put(r, cp)); }
    return res;
  })));
});
