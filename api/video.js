// Zoekt filmpjes op YouTube (zonder sleutel) en geeft id, titel, kanaal en duur terug
// voor de pagina 🎬 Filmpjes kijken. De beperkte modus van YouTube staat aan.
const { zoek } = require('./_youtube.js');
// /api/video?link=... geeft de naam van een filmpje of liedje (officiele oEmbed-diensten van YouTube, Spotify en TikTok).
const NAMEN = {
  'www.youtube.com': 'https://www.youtube.com/oembed?format=json&url=',
  'open.spotify.com': 'https://open.spotify.com/oembed?url=',
  'www.tiktok.com': 'https://www.tiktok.com/oembed?url='
};
module.exports = async (req, res) => {
  const link = String((req.query && req.query.link) || '').slice(0, 300);
  if (link) {
    let uit = {};
    try {
      const dienst = NAMEN[new URL(link).hostname];
      const r = dienst && await fetch(dienst + encodeURIComponent(link), { signal: AbortSignal.timeout(5000) });
      if (r && r.ok) { const d = await r.json(); uit = { titel: String(d.title || '').slice(0, 200), kanaal: String(d.author_name || '').slice(0, 100) }; res.setHeader('Cache-Control', 's-maxage=86400'); }
    } catch (e) {}
    res.status(200).json(uit); return;
  }
  const q = String((req.query && req.query.q) || '').slice(0, 200).trim();
  if (!q) { res.status(200).json({ videos: [] }); return; }
  const uit = await zoek(q, true);
  if (uit.videos.length) res.setHeader('Cache-Control', 's-maxage=86400');
  res.status(200).json(uit);
};
