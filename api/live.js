// /api/live?k=UC... geeft het filmpje dat een YouTube-kanaal NU live uitzendt (voor 📺 TV kijken).
// Alleen kanalen uit tv-kijken.js worden hiermee geopend; de video speelt in de gewone YouTube-speler.
const KOP = {
  'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36',
  'Accept-Language': 'nl-NL,nl;q=0.9', Cookie: 'CONSENT=YES+1; SOCS=CAI'
};
async function nuLive(kanaal) {
  const r = await fetch('https://www.youtube.com/channel/' + kanaal + '/live?hl=nl&gl=NL', { headers: KOP, signal: AbortSignal.timeout(8000) });
  if (!r.ok) throw new Error('youtube-' + r.status);
  const h = await r.text();
  // Zendt het kanaal niet uit, dan komt de gewone kanaalpagina terug: die heeft geen currentVideoEndpoint
  const m = /"currentVideoEndpoint":\{.{0,400}?"videoId":"([\w-]{11})"/.exec(h) || /"videoDetails":\{"videoId":"([\w-]{11})"/.exec(h);
  if (!m || !/"isLive":true/.test(h)) return {};
  // oEmbed zegt of het filmpje in een andere app mag spelen
  const o = await fetch('https://www.youtube.com/oembed?format=json&url=' + encodeURIComponent('https://www.youtube.com/watch?v=' + m[1]), { signal: AbortSignal.timeout(5000) });
  if (!o.ok) return {};
  const d = await o.json();
  return { id: m[1], titel: String(d.title || '').slice(0, 200), kanaal: String(d.author_name || '').slice(0, 100) };
}
module.exports = async (req, res) => {
  const k = String((req.query && req.query.k) || '');
  if (!/^UC[\w-]{22}$/.test(k)) { res.status(400).json({ fout: 'kanaal' }); return; }
  try {
    const uit = await nuLive(k);
    res.setHeader('Cache-Control', 's-maxage=' + (uit.id ? 300 : 60));
    res.status(200).json(uit);
  } catch (e) { res.status(200).json({ fout: 'mislukt' }); }
};
module.exports.nuLive = nuLive;
