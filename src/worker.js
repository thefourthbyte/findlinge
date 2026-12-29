// Findlinge auf Cloudflare: liefert das Spiel aus und speichert Spielstände je Passkey.
// Kein Konto, keine E-Mail. Daten liegen in einem Durable Object (SQLite), das beim ersten Deploy von selbst entsteht.
// Schutz: Anmeldung nur mit Passkey, Sitzung im HttpOnly-Cookie, Schreiben nur von der eigenen Seite, Bremse je Adresse,
// auf Wunsch ein Zugangscode für neue Passkeys (in Cloudflare als Geheimnis ZUGANG anlegen).
const TE = new TextEncoder();
const b64 = b => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '');
const ub = s => Uint8Array.from(atob(String(s).replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
const zufall = n => b64(crypto.getRandomValues(new Uint8Array(n)));
const sha = async d => new Uint8Array(await crypto.subtle.digest('SHA-256', d));
const antwort = (o, status = 200, kopf = {}) => new Response(JSON.stringify(o), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff', 'content-security-policy': "default-src 'none'; frame-ancestors 'none'", 'referrer-policy': 'no-referrer', ...kopf } });
const TAGE = 180 * 864e5;
// Vergleich ohne Zeitunterschied, damit sich ein Code nicht Zeichen für Zeichen erraten lässt
const gleich = async (a, b) => { const [x, y] = await Promise.all([sha(TE.encode(String(a))), sha(TE.encode(String(b)))]); let d = 0; for (let i = 0; i < 32; i++) d |= x[i] ^ y[i]; return d === 0; };

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (!url.pathname.startsWith('/api/')) return env.ASSETS.fetch(req);
    if (!['GET', 'POST'].includes(req.method)) return antwort({ fehler: 'Nicht erlaubt' }, 405);
    if (req.method === 'POST' && req.headers.get('origin') !== url.origin) return antwort({ fehler: 'Falsche Herkunft' }, 403);
    if (req.method === 'POST' && Number(req.headers.get('content-length') || 0) > 200000) return antwort({ fehler: 'Zu groß' }, 413);
    return env.TRESOR.get(env.TRESOR.idFromName('findlinge')).fetch(req);
  },
};

export class Tresor {
  constructor(ctx, env) {
    this.env = env;
    this.takt = new Map();
    this.sql = ctx.storage.sql;
    this.sql.exec(`CREATE TABLE IF NOT EXISTS schluessel(id TEXT PRIMARY KEY, nutzer TEXT, spki TEXT, alg INTEGER, zaehler INTEGER);
      CREATE TABLE IF NOT EXISTS stand(nutzer TEXT, platz INTEGER, t INTEGER, s TEXT, PRIMARY KEY(nutzer, platz));
      CREATE TABLE IF NOT EXISTS sitzung(id TEXT PRIMARY KEY, nutzer TEXT, bis INTEGER);
      CREATE TABLE IF NOT EXISTS frage(id TEXT PRIMARY KEY, nutzer TEXT, bis INTEGER);`);
  }
  // Bremse: höchstens n Anfragen je Minute und Adresse. Steht nur im Arbeitsspeicher, wird nicht gespeichert
  zuviel(req, art, n) {
    const j = Date.now(), k = art + (req.headers.get('cf-connecting-ip') || '');
    if (this.takt.size > 5000) this.takt.clear();
    const L = (this.takt.get(k) || []).filter(t => j - t < 6e4);
    if (L.length >= n) return true;
    L.push(j); this.takt.set(k, L);
    return false;
  }
  eins(q, ...a) { return [...this.sql.exec(q, ...a)][0]; }
  async nutzer(req) {
    const c = (req.headers.get('cookie') || '').match(/(?:^|; )findlinge=([\w-]+)/)?.[1];
    if (!c) return null;
    const s = this.eins('SELECT nutzer FROM sitzung WHERE id=? AND bis>?', b64(await sha(TE.encode(c))), Date.now());
    return s ? s.nutzer : null;
  }
  async sitzung(nutzer, url) {
    const c = zufall(32);
    this.sql.exec('DELETE FROM sitzung WHERE bis<?', Date.now());
    this.sql.exec('INSERT INTO sitzung VALUES(?,?,?)', b64(await sha(TE.encode(c))), nutzer, Date.now() + TAGE);
    return this.keks(c, url);
  }
  keks(c, url) { return { 'set-cookie': `findlinge=${c}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${TAGE / 1000}${url.protocol === 'https:' ? '; Secure' : ''}` }; }
  // Kennung, an der ein Gerät merkt, ob es noch derselbe Passkey-Speicher ist
  async konto(nutzer) { return b64(await sha(TE.encode('konto' + nutzer))).slice(0, 16); }
  frage(nutzer) {
    const f = zufall(32);
    this.sql.exec('DELETE FROM frage WHERE bis<?', Date.now());
    // Eine Flut fremder Anfragen darf niemanden aussperren: Die ältesten fallen heraus
    this.sql.exec('DELETE FROM frage WHERE id NOT IN (SELECT id FROM frage ORDER BY bis DESC LIMIT 2000)');
    this.sql.exec('INSERT INTO frage VALUES(?,?,?)', f, nutzer, Date.now() + 3e5);
    return f;
  }
  // Prüft Herkunft, Einmal-Frage und Gegenstelle einer Passkey-Antwort
  async pruefe(b, typ, url) {
    const roh = ub(b.daten), c = JSON.parse(new TextDecoder().decode(roh));
    const f = this.eins('SELECT * FROM frage WHERE id=? AND bis>?', String(c.challenge), Date.now());
    this.sql.exec('DELETE FROM frage WHERE id=?', String(c.challenge));
    if (!f || c.type !== typ || c.origin !== url.origin) throw new Error('Anmeldung abgelaufen');
    const auth = ub(b.auth), rp = await sha(TE.encode(url.hostname));
    if (auth.length < 37 || !rp.every((v, i) => v === auth[i]) || (auth[32] & 5) !== 5) throw new Error('Passkey passt nicht zu dieser Adresse');
    return { f, roh, auth, zaehler: new DataView(auth.buffer).getUint32(33) };
  }
  async fetch(req) {
    const url = new URL(req.url), p = url.pathname.slice(5);
    try {
      if (this.zuviel(req, 'alle', 240) || /^(neu|login)/.test(p) && this.zuviel(req, 'tor', 30)) return antwort({ fehler: 'Zu viele Anfragen. Warte eine Minute.' }, 429, { 'retry-after': '60' });
      let b = {};
      if (req.method === 'POST') {
        const t = await req.text();
        if (t.length > 200000) return antwort({ fehler: 'Zu groß' }, 413);
        b = JSON.parse(t || '{}');
      }
      const ich = await this.nutzer(req);
      if (p === 'ich') {
        if (!ich) return antwort({ an: false });
        // Wer spielt, bleibt angemeldet: Die Sitzung verlängert sich bei jedem Start
        const c = req.headers.get('cookie').match(/(?:^|; )findlinge=([\w-]+)/)[1];
        this.sql.exec('UPDATE sitzung SET bis=? WHERE id=?', Date.now() + TAGE, b64(await sha(TE.encode(c))));
        return antwort({ an: true, konto: await this.konto(ich) }, 200, this.keks(c, url));
      }
      if (p === 'neu' && req.method === 'POST') {
        if (this.eins('SELECT COUNT(*) n FROM schluessel').n >= 100) return antwort({ fehler: 'Keine neuen Passkeys mehr möglich' }, 403);
        if (this.env.ZUGANG && !ich && !await gleich(b.code || '', this.env.ZUGANG)) {
          if (b.code && this.zuviel(req, 'code', 5)) return antwort({ fehler: 'Zu viele Versuche. Warte eine Minute.' }, 429);
          return antwort({ fehler: b.code ? 'Der Code stimmt nicht' : 'Hier braucht ein neuer Passkey einen Zugangscode' }, 403);
        }
        const nutzer = ich || zufall(16);
        return antwort({ frage: this.frage(nutzer), nutzer });
      }
      if (p === 'neu2' && req.method === 'POST') {
        const k = await this.pruefe(b, 'webauthn.create', url);
        if (k.f.nutzer !== b.nutzer || ![-7, -257].includes(b.alg)) throw new Error('Passkey ungültig');
        await this.schluessel(b.schluessel, b.alg);
        if (this.eins('SELECT id FROM schluessel WHERE id=?', String(b.id))) throw new Error('Passkey ist schon angelegt');
        this.sql.exec('INSERT INTO schluessel VALUES(?,?,?,?,?)', String(b.id), k.f.nutzer, String(b.schluessel), b.alg, k.zaehler);
        return antwort({ ok: 1, konto: await this.konto(k.f.nutzer) }, 200, await this.sitzung(k.f.nutzer, url));
      }
      if (p === 'login' && req.method === 'POST') return antwort({ frage: this.frage('') });
      if (p === 'login2' && req.method === 'POST') {
        const s = this.eins('SELECT * FROM schluessel WHERE id=?', String(b.id));
        if (!s) return antwort({ fehler: 'Dieser Passkey ist hier nicht bekannt. Lege zuerst einen neuen an.' }, 404);
        const k = await this.pruefe(b, 'webauthn.get', url), h = await sha(k.roh), d = new Uint8Array(k.auth.length + 32);
        d.set(k.auth); d.set(h, k.auth.length);
        const es = s.alg === -7, sig = es ? derZuRoh(ub(b.sig)) : ub(b.sig);
        const ok = await crypto.subtle.verify(es ? { name: 'ECDSA', hash: 'SHA-256' } : 'RSASSA-PKCS1-v1_5', await this.schluessel(s.spki, s.alg), sig, d);
        if (!ok) throw new Error('Signatur stimmt nicht');
        if (k.zaehler && k.zaehler <= s.zaehler) throw new Error('Passkey wurde kopiert');
        this.sql.exec('UPDATE schluessel SET zaehler=? WHERE id=?', k.zaehler, s.id);
        return antwort({ ok: 1, konto: await this.konto(s.nutzer) }, 200, await this.sitzung(s.nutzer, url));
      }
      if (p === 'raus' && req.method === 'POST') {
        const c = (req.headers.get('cookie') || '').match(/(?:^|; )findlinge=([\w-]+)/)?.[1];
        if (c) this.sql.exec('DELETE FROM sitzung WHERE id=?', b64(await sha(TE.encode(c))));
        return antwort({ ok: 1 }, 200, { 'set-cookie': 'findlinge=; Path=/; HttpOnly; SameSite=Strict; Max-Age=0' });
      }
      if (p === 'stand') {
        if (!ich) return antwort({ fehler: 'Nicht angemeldet' }, 401);
        if (req.method === 'GET') {
          const plaetze = [null, null, null];
          for (const r of this.sql.exec('SELECT * FROM stand WHERE nutzer=?', ich)) plaetze[r.platz] = { t: r.t, s: r.s ? JSON.parse(r.s) : null };
          return antwort({ plaetze });
        }
        const n = Number(b.platz), t = Number(b.t);
        if (![0, 1, 2].includes(n) || !(t > 0) || t > Date.now() + 864e5) return antwort({ fehler: 'Ungültiger Spielstand' }, 400);
        const alt = this.eins('SELECT t FROM stand WHERE nutzer=? AND platz=?', ich, n);
        // „basis“ ist der Stand, auf dem das Gerät aufbaut. Liegt hier inzwischen ein anderer, wird nichts überschrieben.
        if (alt && alt.t !== t && (b.basis === undefined ? alt.t > t : alt.t !== Number(b.basis))) return antwort({ ok: 0, neuer: alt.t });
        this.sql.exec('INSERT OR REPLACE INTO stand VALUES(?,?,?,?)', ich, n, t, b.s ? JSON.stringify(b.s) : null);
        return antwort({ ok: 1 });
      }
      return antwort({ fehler: 'Unbekannt' }, 404);
    } catch (e) {
      return antwort({ fehler: e.message || 'Fehler' }, 400);
    }
  }
  schluessel(spki, alg) {
    return crypto.subtle.importKey('spki', ub(spki), alg === -7 ? { name: 'ECDSA', namedCurve: 'P-256' } : { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
  }
}
// Passkeys liefern ECDSA-Signaturen in DER, WebCrypto erwartet r und s aneinandergehängt
function derZuRoh(d) {
  let i = d[1] & 128 ? 3 : 2; const aus = new Uint8Array(64);
  for (const o of [0, 32]) {
    const l = d[i + 1]; let v = d.slice(i + 2, i + 2 + l); i += 2 + l;
    while (v.length > 32) v = v.slice(1);
    aus.set(v, o + 32 - v.length);
  }
  return aus;
}
