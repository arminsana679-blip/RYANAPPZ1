// Zoekt websites voor ☄️ Chromia, zodat de resultaten in de app zelf staan. Strenge kinderfilter aan.
// /api/web?q=woorden -> { items: [{ titel, url, tekst, inApp }], bron }
// Eerst de RSS-zoekfeed van Bing, lukt dat niet dan de officiele zoekdienst van Wikipedia.
const UA = { 'User-Agent': 'Mozilla/5.0 (compatible; ryanappz1-chromia/1.0; +https://ryanappz1.vercel.app)', 'Accept-Language': 'nl-NL,nl;q=0.9,en;q=0.7' };
const haal = (u, ms) => fetch(u, { headers: UA, signal: AbortSignal.timeout(ms) });
const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };
const los = (t) => String(t || '').replace(/&(#x?[\da-f]+|\w+);/gi, (m, e) => {
  if (e[0] !== '#') return ENT[e.toLowerCase()] || m;
  const n = /^#x/i.test(e) ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
  return n > 0 && n < 0x110000 ? String.fromCodePoint(n) : '';
});
const kaal = (t) => los(los(t).replace(/<[^>]*>/g, '')).replace(/\s+/g, ' ').trim();

function leesRss(xml) {
  return (xml.match(/<item>[\s\S]*?<\/item>/g) || []).map((i) => {
    const veld = (n) => (new RegExp('<' + n + '>([\\s\\S]*?)</' + n + '>').exec(i) || [])[1];
    return { titel: kaal(veld('title')), url: los(veld('link')).trim(), tekst: kaal(veld('description')).slice(0, 220) };
  }).filter((x) => x.titel && /^https?:\/\//i.test(x.url));
}
// Bing geeft soms een lege lijst of iets heel anders terug: dan nog eens vragen met andere instellingen.
// De kinderfilter (adlt=strict) blijft altijd aan.
const BING = ['&setlang=nl&cc=NL', '', '&setlang=nl'];
const langste = (q) => q.toLowerCase().split(/[^\p{L}\p{N}]+/u).reduce((a, w) => (w.length > a.length ? w : a), '');
// Alleen resultaten waar het belangrijkste (langste) zoekwoord in voorkomt
function past(q) {
  const l = langste(q), w = l.length > 6 ? l.slice(0, -2) : l;
  return (x) => (x.titel + ' ' + x.url + ' ' + x.tekst).toLowerCase().includes(w);
}
async function viaBing(q, log) {
  let fout = '';
  const pogingen = BING.map((x) => [x, q]);
  // Helpt dat niet, dan alleen het belangrijkste woord: "leuke spelletjes" -> "spelletjes"
  if (langste(q) !== q.toLowerCase()) pogingen.push([BING[0], langste(q)], ['', langste(q)]);
  for (const [extra, vraag] of pogingen) {
    const naam = vraag + ' ' + (extra || 'kaal');
    try {
      const r = await haal('https://www.bing.com/search?format=rss&adlt=strict' + extra + '&q=' + encodeURIComponent(vraag), 3000);
      const alle = r.ok ? leesRss(await r.text()) : [], l = alle.filter(past(q));
      if (log) log.push(naam + '=' + l.length + '/' + alle.length);
      if (l.length > 2) return l;
      if (!r.ok) fout = 'bing-' + r.status;
    } catch (e) { fout = 'bing-mislukt'; if (log) log.push(naam + '=mislukt'); }
  }
  if (fout) throw new Error(fout);
  return [];
}
async function viaWikipedia(q) {
  const r = await haal('https://nl.wikipedia.org/w/api.php?action=query&list=search&format=json&srlimit=10&srsearch=' + encodeURIComponent(q), 6000);
  if (!r.ok) throw new Error('wikipedia-' + r.status);
  return ((await r.json()).query.search || []).map((x) => ({ titel: x.title, url: 'https://nl.wikipedia.org/wiki/' + encodeURIComponent(x.title.replace(/ /g, '_')), tekst: kaal(x.snippet) }));
}
// Mag deze website binnen een andere app geladen worden? Bij twijfel: nee, dan opent hij in een eigen tabblad.
function magInApp(koppen) {
  if (koppen.get('x-frame-options')) return false;
  const m = /frame-ancestors([^;]*)/i.exec(koppen.get('content-security-policy') || '');
  return !m || /(^|\s)(\*|https:)(\s|$)/.test(m[1]);
}
async function kijk(x) {
  if (!/^https:/i.test(x.url)) return { ...x, inApp: false };
  try {
    const r = await haal(x.url, 2500);
    const inApp = r.ok && /^https:/i.test(r.url) && magInApp(r.headers);
    if (r.body) r.body.cancel().catch(() => {});
    return { ...x, inApp };
  } catch (e) { return { ...x, inApp: false }; }
}
async function zoek(q, log) {
  const fouten = [];
  for (const [bron, f] of [['bing', viaBing], ['wikipedia', viaWikipedia]]) {
    try {
      const l = (await f(q, log)).slice(0, 12);
      if (l.length) return { items: await Promise.all(l.map(kijk)), bron };
      fouten.push(bron + '-niets');
    } catch (e) { fouten.push(/^(bing|wikipedia)-/.test(e.message) ? e.message : bron + '-mislukt'); }
  }
  return fouten.every((f) => f.endsWith('-niets')) ? { items: [] } : { items: [], fout: fouten.join(',') };
}
// /api/web?kan=<adres> -> { inApp: true|false } : mag dit spel in de Speelhal laden?
// Alleen gewone openbare https-adressen, ook na doorsturen; er gaat nooit inhoud terug.
const { lookup } = require('dns').promises;
const net = require('net');
function prive(ip) {
  if (net.isIPv4(ip)) { const [a, b] = ip.split('.').map(Number); return a === 0 || a === 10 || a === 127 || a >= 224 || (a === 169 && b === 254) || (a === 172 && b >= 16 && b < 32) || (a === 192 && b === 168) || (a === 100 && b >= 64 && b < 128); }
  return !/^[23]/.test(ip); // alleen gewone openbare IPv6
}
async function openbaar(u) {
  if (u.protocol !== 'https:' || u.port || net.isIP(u.hostname.replace(/[[\]]/g, '')) || !u.hostname.includes('.')) return false;
  const l = await lookup(u.hostname, { all: true });
  return l.length > 0 && l.every((x) => !prive(x.address));
}
// De foto die een website zelf aanbiedt om te delen (og:image), alleen een https-adres
async function ogFoto(r, u) {
  let t = '';
  try { const l = r.body.getReader(), d = new TextDecoder(); while (t.length < 300000 && !/<\/head>/i.test(t)) { const x = await l.read(); if (x.done) break; t += d.decode(x.value, { stream: true }); } l.cancel().catch(() => {}); } catch (e) {}
  const m = (t.match(/<meta[^>]+(?:property|name)=["'](?:og:image|twitter:image)["'][^>]*>/i) || [''])[0].match(/content=["']([^"']+)/i);
  try { const f = new URL(m[1].replace(/&amp;/g, '&'), u); return f.protocol === 'https:' ? f.href.slice(0, 500) : ''; } catch (e) { return ''; }
}
// Op welke pagina staat de foto van dit spel? De speel-link zelf heeft er vaak geen
function fotoPagina(a) {
  let m;
  if ((m = a.match(/^https:\/\/www\.crazygames\.com\/embed\/([\w-]+)/))) return 'https://www.crazygames.com/game/' + m[1];
  return a;
}
// uit.zeker = false als de website het nu even niet wil zeggen (te druk, storing, geen antwoord)
async function kan(adres, uit = {}) {
  uit.zeker = true;
  try {
    let u = new URL(adres);
    for (let i = 0; i < 5; i++) {
      if (!(await openbaar(u))) return false;
      const r = await fetch(u, { headers: UA, redirect: 'manual', signal: AbortSignal.timeout(4000) });
      const naar = r.status >= 300 && r.status < 400 && r.headers.get('location');
      if (naar) { u = new URL(naar, u); continue; } // een browser let alleen op het eindadres
      if (r.status === 429 || r.status === 403 || r.status >= 500) uit.zeker = false;
      if (uit.foto === true && r.ok) uit.foto = await ogFoto(r, u);
      else if (r.body) r.body.cancel().catch(() => {});
      return r.ok && magInApp(r.headers);
    }
  } catch (e) { uit.zeker = false; }
  return false;
}
module.exports = async (req, res) => {
  const adres = String((req.query && req.query.kan) || '').slice(0, 500);
  if (adres) {
    const wil = !!(req.query && req.query.foto), uit = {}, scratch = adres.match(/^https:\/\/scratch\.mit\.edu\/projects\/(\d+)/), fp = fotoPagina(adres);
    const f = { foto: wil && !scratch }, zelf = fp === adres;
    if (zelf) uit.foto = f.foto;
    const [inApp] = await Promise.all([kan(adres, uit), !zelf && f.foto ? kan(fp, f) : 0]);
    const foto = !wil ? '' : scratch ? 'https://uploads.scratch.mit.edu/get_image/project/' + scratch[1] + '_480x360.png' : zelf ? uit.foto : f.foto;
    res.setHeader('Cache-Control', uit.zeker ? 's-maxage=86400' : 'no-store'); res.status(200).json({ inApp, zeker: uit.zeker, foto: typeof foto === 'string' ? foto : '' }); return;
  }
  const q = String((req.query && req.query.q) || '').slice(0, 200).trim();
  if (!q) { res.status(200).json({ items: [] }); return; }
  const uit = await zoek(q);
  if (uit.items.length) res.setHeader('Cache-Control', uit.bron === 'bing' ? 's-maxage=3600' : 's-maxage=60');
  res.status(200).json(uit);
};
Object.assign(module.exports, { zoek, leesRss, magInApp, kan, prive });
