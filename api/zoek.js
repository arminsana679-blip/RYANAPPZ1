// Zoekt liedjes via de gratis iTunes-zoekdienst (reserve als de browser het niet zelf mag).
module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 's-maxage=3600');
  const q = String((req.query && req.query.q) || '').slice(0, 200).trim();
  if (!q) { res.status(200).json({ results: [] }); return; }
  try {
    const r = await fetch('https://itunes.apple.com/search?media=music&entity=song&limit=30&country=NL&term=' + encodeURIComponent(q));
    res.status(200).json(await r.json());
  } catch (e) {
    res.status(200).json({ results: [], fout: 'mislukt' });
  }
};
