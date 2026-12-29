// Zoekt filmpjes op YouTube (zonder sleutel) en geeft id, titel, kanaal en duur terug
// voor de pagina 🎬 Filmpjes kijken. De beperkte modus van YouTube staat aan.
const { zoek } = require('./_youtube.js');
// /api/video?id=... geeft de naam van een filmpje (officiele oEmbed-dienst van YouTube).
module.exports = async (req, res) => {
  const id = String((req.query && req.query.id) || '');
  if (id) {
    let uit = {};
    if (/^[\w-]{11}$/.test(id)) try {
      const r = await fetch('https://www.youtube.com/oembed?format=json&url=' + encodeURIComponent('https://www.youtube.com/watch?v=' + id), { signal: AbortSignal.timeout(5000) });
      if (r.ok) { const d = await r.json(); uit = { titel: String(d.title || ''), kanaal: String(d.author_name || '') }; res.setHeader('Cache-Control', 's-maxage=86400'); }
    } catch (e) {}
    res.status(200).json(uit); return;
  }
  const q = String((req.query && req.query.q) || '').slice(0, 200).trim();
  if (!q) { res.status(200).json({ videos: [] }); return; }
  const uit = await zoek(q, true);
  if (uit.videos.length) res.setHeader('Cache-Control', 's-maxage=86400');
  res.status(200).json(uit);
};
