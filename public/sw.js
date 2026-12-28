// Offline spielbar: erst Netz (mit kurzer Geduld), sonst der gespeicherte Stand
const V = 'findlinge-39', D = ['./', 'index.html', 'stil.css', 'manifest.webmanifest', 'icon-192.png', 'bild/auge.webp', 'bild/vorspann.bin', ...['naht0', 'naht1', 'nadel', 'verband', 'besteck', 'mikroskop'].map(n => `bild/hand-${n}.webp`), 'vendor/three.module.min.js', 'vendor/Reflector.js', 'vendor/BufferGeometryUtils.js', ...['haupt', 'kern', 'menschen','kopf','natur','kleidung','stoff','wespe','vogel','haut','kerbtier','gewehr','stein', 'wesen', 'welt', 'orte', 'daten', 'stand', 'ton', 'oberflaeche', 'blasen', 'kabine', 'haende', 'handform', 'kampf', 'geschichte', 'regie', 'gespraeche', 'neben','neben2','fahrten','fahrzeug','laeden','requisiten','szenenbild','moebel','strasse','raeume','lagen','leute','plakate','texte','wegweiser','szenendinge','vorspann','kapitel', 'einrichtung', 'arten', 'rig', 'gangdaten', 'gestendaten', 'gangkurven', 'karte', 'kleinzeug', 'tuer', 'hand', 'klang', 'steuerung', 'tieroptik', 'stimme', 'stimmliste', 'ausbau', 'wunden', 'front', 'naht', 'haar'].map(n => `js/${n}.js`), 'ton/bass.mp3', 'ton/blockfloete.mp3', 'ton/bratschen.mp3', 'ton/cello.mp3', 'ton/floete.mp3', 'ton/geigen.mp3', 'ton/glas.mp3', 'ton/hackbrett.mp3', 'ton/harfe.mp3', 'ton/horn.mp3', 'ton/klarinette.mp3', 'ton/klavier.mp3', 'ton/mundharmonika.mp3', 'ton/orgel.mp3', 'ton/pizz.mp3', 'ton/psalter.mp3', 'ton/schlag.mp3', 'ton/spic.mp3', 'ton/tremolo.mp3', 'ton/violine.mp3'];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(D)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n !== V).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.startsWith('/api/')) return;
  e.respondWith((async () => {
    const c = await caches.open(V), da = await c.match(e.request, { ignoreSearch: true });
    const netz = fetch(e.request).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; });
    if (!da) return netz;
    netz.catch(() => {});
    return Promise.race([netz.catch(() => da), new Promise(r => setTimeout(() => r(da), 2500))]);
  })());
});
