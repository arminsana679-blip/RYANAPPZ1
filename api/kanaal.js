// /api/kanaal?k=UC...&q=zoekwoord&m=minuten geeft filmpjes van precies één YouTube-kanaal (voor 🍿 Films kijken).
// Zo komen er alleen filmpjes van de echte makers in beeld. m = minimale lengte in minuten.
const { verzamel } = require('./_youtube.js');
const KOP = {
  'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36',
  'Accept-Language': 'nl-NL,nl;q=0.9', Cookie: 'CONSENT=YES+1; SOCS=CAI'
};
const seconden = (d) => String(d || '').split(':').reduce((s, x) => s * 60 + (+x || 0), 0);
async function pagina(pad) {
  const r = await fetch('https://www.youtube.com/channel/' + pad + (pad.includes('?') ? '&' : '?') + 'hl=nl&gl=NL', { headers: KOP, signal: AbortSignal.timeout(4000) });
  if (!r.ok) throw new Error('youtube-' + r.status);
  const h = await r.text(), m = /ytInitialData\s*=\s*(\{[\s\S]*?\});\s*<\/script>/.exec(h);
  if (!m) throw new Error('youtube-leeg');
  const naam = (/"channelMetadataRenderer":\{"title":"((?:[^"\\]|\\.)*)"/.exec(h) || [])[1];
  return { naam: naam ? JSON.parse('"' + naam + '"') : '', videos: verzamel(JSON.parse(m[1])) };
}
async function kanaal(k, q, min) {
  const lang = (l) => l.filter((v) => seconden(v.duur) >= min * 60);
  const pad = k + (q ? '/search?query=' + encodeURIComponent(q) : '/videos');
  // YouTube geeft soms even niets terug: dan nog een keer, en daarna de nieuwste filmpjes van het kanaal
  let p, videos = [], fout;
  for (const weg of [pad, pad, k + '/videos']) {
    try { p = await pagina(weg); videos = lang(p.videos); if (videos.length) break; } catch (e) { fout = e; }
  }
  if (!p) throw fout;
  return { videos: videos.map((v) => ({ ...v, kanaal: p.naam || v.kanaal })) };
}
module.exports = async (req, res) => {
  const k = String((req.query && req.query.k) || ''), q = String((req.query && req.query.q) || '').slice(0, 80), m = Math.min(90, +(req.query && req.query.m) || 0);
  if (!/^UC[\w-]{22}$/.test(k)) { res.status(400).json({ videos: [], fout: 'kanaal' }); return; }
  try {
    const uit = await kanaal(k, q, m);
    if (uit.videos.length) res.setHeader('Cache-Control', 's-maxage=21600');
    res.status(200).json(uit);
  } catch (e) { res.status(200).json({ videos: [], fout: String(e.message).slice(0, 60) }); }
};
module.exports.kanaal = kanaal;
