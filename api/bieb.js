// Zoekt boeken in de catalogus van de Bibliotheek (bibliotheek.nl): titel, auteur, foto, leeftijd, bladzijdes.
// /api/bieb?q=borre%20jeroen%20aalbers&p=1  ->  { totaal, items:[...] }  (20 per pagina)
const ent = (s) => String(s || '')
  .replace(/<[^>]+>/g, ' ')
  .replace(/&#0*39;|&apos;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&')
  .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&nbsp;/g, ' ')
  .replace(/&#(\d+);/g, (m, n) => String.fromCharCode(+n))
  .replace(/\s+/g, ' ').trim();

function lees(html) {
  const m = html.match(/<span class="additional">\(van ([\d.]+)\)<\/span>/);
  const totaal = m ? +m[1].replace(/\./g, '') : 0;
  const i = html.indexOf('<ul class="plain rich-list"');
  if (i < 0) return { totaal, items: [] };
  const lijst = html.slice(i, html.indexOf('</ul>', i));
  const items = lijst.split(/<li\b[^>]*>/).slice(1).map((li) => {
    const href = (li.match(/href="(\/catalogus\/titel\.[^"]+)"/) || [])[1] || '';
    const titel = ent((li.match(/<span class="title">([\s\S]*?)<\/span>/) || [])[1]);
    if (!titel) return null;
    const auteur = ent((li.match(/<span class="creator">([\s\S]*?)<\/span>/) || [])[1]);
    const img = ((li.match(/<img src="([^"]+)"/) || [])[1] || '').replace(/&amp;/g, '&').replace(/width=\d+/, 'width=320');
    const over = ent((li.match(/<p class="maintext[^"]*">([\s\S]*?)<\/p>/) || [])[1]);
    const extra = [...li.matchAll(/<p class="additional[^"]*">([\s\S]*?)<\/p>/g)].map((x) => ent(x[1]));
    const info = extra.join(' | ');
    const blz = +((info.match(/(\d+) pagina/) || [])[1] || 0);
    const jaar = (info.match(/\b(19|20)\d\d\b/) || [''])[0];
    const vorm = extra[extra.length - 1] || '';
    return { id: 'n' + ((href.match(/titel\.([0-9X]+)/) || [])[1] || titel), titel, auteur, cover: img.startsWith('https://') ? img : '', over, blz, jaar, vorm,
      link: href ? 'https://www.bibliotheek.nl' + href : '' };
  }).filter(Boolean);
  return { totaal, items };
}

function aviUit(html) {
  const t = String(html || '').replace(/<script[\s\S]*?<\/script>/gi, ' ').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ');
  const m = t.match(/AVI[\s-]*(?:lees)?niveau\s*:?\s*(?:AVI[\s-]*)?(start|plus|[ME]\s?[3-7])\b/i) || t.match(/\bAVI[\s-]+(start|plus|[ME]\s?[3-7])\b/i);
  if (!m) return aviGeschat(t);
  const v = m[1].replace(/\s/g, '').toUpperCase();
  return v === 'START' ? 'Start' : v === 'PLUS' ? 'Plus' : v;
}
// Geen AVI op de pagina (zoals bij Borre)? Schat het uit "Groep 3 ; november" (de leesclub-maand).
// Begin van het schooljaar = begin-niveau, midden = M, eind = E.  Teruggeven met * = geschat.
function aviGeschat(t) {
  const m = t.match(/groep\s*([3-8])\s*[;,:-]?\s*(januari|februari|maart|april|mei|juni|juli|augustus|september|oktober|november|december)/i);
  if (!m) return '';
  const g = +m[1], maand = m[2].toLowerCase();
  const begin = ['augustus', 'september', 'oktober', 'november'].includes(maand);
  const midden = ['december', 'januari', 'februari', 'maart'].includes(maand);
  if (g >= 8) return 'Plus*';
  if (begin) return (g === 3 ? 'Start' : 'E' + (g - 1)) + '*';
  if (midden) return 'M' + g + '*';
  return 'E' + g + '*';
}
module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  // ?cover=PPN  ->  stuur door naar de echte kaft-foto van dat boek
  const ppn = String((req.query && req.query.cover) || '').replace(/[^0-9Xx]/g, '').slice(0, 12);
  if (ppn) {
    try {
      const r = await fetch('https://www.bibliotheek.nl/catalogus/titel.' + ppn + '.html', { headers: { 'User-Agent': 'Mozilla/5.0 (RYANAPPZ1 bibliotheek)' } });
      const html = await r.text();
      const m = html.match(new RegExp('https://leibniz\\.zbkb\\.nl/assets/id/PPN%3A' + ppn + '[^"\']*', 'i')) || html.match(/https:\/\/leibniz\.zbkb\.nl\/assets\/id\/[^"']+/);
      if (!m) throw new Error('geen kaft');
      res.setHeader('Cache-Control', 's-maxage=21600, stale-while-revalidate=3600');
      res.writeHead(302, { Location: m[0].replace(/&amp;/g, '&').replace(/width=\d+/, 'width=320') });
      res.end();
    } catch (e) { res.status(404).end(); }
    return;
  }
  // ?avi=PPN  ->  { avi: 'E4' }  (AVI-leesniveau van de pagina van dat boek)
  const aviPpn = String((req.query && req.query.avi) || '').replace(/[^0-9Xx]/g, '').slice(0, 12);
  if (aviPpn) {
    try {
      const r = await fetch('https://www.bibliotheek.nl/catalogus/titel.' + aviPpn + '.html', { headers: { 'User-Agent': 'Mozilla/5.0 (RYANAPPZ1 bibliotheek)' } });
      res.setHeader('Cache-Control', 's-maxage=604800, stale-while-revalidate=86400');
      res.status(200).json({ avi: aviUit(await r.text()) });
    } catch (e) { res.status(200).json({ avi: '' }); }
    return;
  }
  const q = String((req.query && req.query.q) || '').slice(0, 120).trim();
  const p = Math.max(1, Math.min(20, parseInt((req.query && req.query.p) || '1', 10) || 1));
  if (!q) { res.status(200).json({ totaal: 0, items: [] }); return; }
  const url = 'https://www.bibliotheek.nl/catalogus.catalogus' + (p > 1 ? '.' + p : '') + '.html?q=' + encodeURIComponent(q).replace(/%20/g, '+');
  try {
    const r = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0 (RYANAPPZ1 bibliotheek)', 'Accept-Language': 'nl-NL,nl' } });
    if (!r.ok) throw new Error('status ' + r.status);
    const data = lees(await r.text());
    res.setHeader('Cache-Control', 's-maxage=1800, stale-while-revalidate=600');
    res.status(200).json(data);
  } catch (e) {
    res.status(200).json({ totaal: 0, items: [], fout: 'mislukt' });
  }
};
module.exports.lees = lees;

module.exports.aviUit = aviUit;
