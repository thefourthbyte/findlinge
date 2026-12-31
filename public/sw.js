// Offline spielbar. Jede Fassung liegt vollständig in einem eigenen Lager und wird nur als Ganzes benutzt, damit sich alte und neue Dateien nie mischen
const V = 'findlinge-55', D = ['./', 'index.html', 'stil.css', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png', 'bild/auge.webp', 'bild/vorspann.bin', ...['naht0', 'naht1', 'nadel', 'verband', 'besteck', 'mikroskop', 'stethoskop', 'impfung', 'pflege', 'kugel', 'fieber', 'arznei', 'abschied', 'papiere', 'zeichnung', 'roentgen', 'flasche', 'infusion'].map(n => `bild/hand-${n}.webp`), 'vendor/three.module.min.js', ...['haupt', 'kern', 'menschen','kopf','kopfzeug','natur','kleidung','stoff','wespe','vogel','haut','kerbtier','gewehr','stein', 'wesen', 'welt', 'orte', 'daten', 'stand', 'ton', 'oberflaeche', 'blasen', 'kabine', 'haende', 'handform', 'kampf', 'geschichte', 'regie', 'gespraeche', 'neben','neben2','fahrten','fahrzeug','laeden','requisiten','szenenbild','moebel','strasse','hof','fernglas','wappen','raeume','lagen','leute','plakate','texte','wegweiser','szenendinge','vorspann','kapitel', 'einrichtung', 'arten', 'rig', 'gangdaten', 'gestendaten', 'gangkurven', 'karte', 'kleinzeug', 'tuer', 'hand', 'klang', 'steuerung', 'tieroptik', 'stimme', 'stimmliste', 'ausbau', 'wunden', 'front', 'naht', 'haar', 'netz', 'strecke', 'tankstelle', 'verkauf', 'fahnen', 'hochsitz', 'bahnhof', 'triebwagen', 'zwischenorte', 'neben3', 'raeder', 'fuhrpark', 'lage', 'tastatur', 'offline', 'spiegel', 'formen'].map(n => `js/${n}.js`), 'ton/bass.mp3', 'ton/blockfloete.mp3', 'ton/bratschen.mp3', 'ton/cello.mp3', 'ton/floete.mp3', 'ton/geigen.mp3', 'ton/glas.mp3', 'ton/hackbrett.mp3', 'ton/harfe.mp3', 'ton/horn.mp3', 'ton/klarinette.mp3', 'ton/klavier.mp3', 'ton/mundharmonika.mp3', 'ton/orgel.mp3', 'ton/pizz.mp3', 'ton/psalter.mp3', 'ton/schlag.mp3', 'ton/spic.mp3', 'ton/tremolo.mp3', 'ton/violine.mp3'];
// Stimmen liegen in einem eigenen Lager und bleiben bei Aktualisierungen erhalten. Neu geladen wird nur, was sich geändert hat
const ST = 'findlinge-stimmen';
// Programm, Schrift und Gestaltung müssen vollständig da sein. Bilder und Klänge dürfen nachkommen, falls sie noch nicht hochgeladen sind
const KERN = D.filter(u => !/^(bild|ton)\//.test(u)), REST = D.filter(u => /^(bild|ton)\//.test(u)), frisch = u => new Request(u, { cache: 'reload' });
self.addEventListener('install', e => e.waitUntil((async () => {
  const c = await caches.open(V);
  await c.addAll(KERN.map(frisch));
  await Promise.allSettled(REST.map(u => c.add(frisch(u))));
  await self.skipWaiting();
})()));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n !== V && n !== ST).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.startsWith('/api/')) return;
  if (u.pathname.includes('/stimme/')) return e.respondWith(stimme(e.request, u));
  e.respondWith((async () => {
    const c = await caches.open(V), da = await c.match(e.request, { ignoreSearch: true });
    if (da) return da;
    const r = await fetch(e.request);
    if (r.ok && r.status === 200) c.put(e.request, r.clone()).catch(() => {});
    return r;
  })());
});
async function stimme(q, u) {
  const c = await caches.open(ST), da = await c.match(q);
  if (da) return da;
  const r = await fetch(q);
  if (r.ok) {
    const k = r.clone();
    for (const a of await c.keys()) if (new URL(a.url).pathname === u.pathname) await c.delete(a);
    await c.put(q, k);
  }
  return r;
}
