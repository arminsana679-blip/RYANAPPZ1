// Zoekt op YouTube naar een liedje en geeft de video-id's terug (zonder sleutel),
// zodat de app het HELE liedje kan afspelen in een ingebouwde YouTube-speler.
const { zoek } = require('./_youtube.js');
module.exports = async (req, res) => {
  const q = String((req.query && req.query.q) || '').slice(0, 200).trim();
  if (!q) { res.status(200).json({ ids: [] }); return; }
  const uit = await zoek(q, false), ids = uit.videos.slice(0, 8).map((v) => v.id);
  // Alleen een gelukte zoekopdracht bewaren, anders blijft een liedje een dag lang 'niet gevonden'
  if (ids.length) res.setHeader('Cache-Control', 's-maxage=86400');
  res.status(200).json(uit.fout ? { ids, fout: uit.fout } : { ids });
};
