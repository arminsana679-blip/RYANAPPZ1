// Zoekt filmpjes op YouTube (zonder sleutel) en geeft id, titel, kanaal en duur terug
// voor de pagina 🎬 Filmpjes kijken. De beperkte modus van YouTube staat aan.
const { zoek } = require('./_youtube.js');
module.exports = async (req, res) => {
  const q = String((req.query && req.query.q) || '').slice(0, 200).trim();
  if (!q) { res.status(200).json({ videos: [] }); return; }
  const uit = await zoek(q, true);
  if (uit.videos.length) res.setHeader('Cache-Control', 's-maxage=86400');
  res.status(200).json(uit);
};
