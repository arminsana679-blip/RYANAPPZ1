// Reservepad voor de pagina "Winkels open?": stuurt de zoekvraag door naar OpenStreetMap (Overpass),
// voor als de browser die servers zelf niet kan bereiken.
// Gebruik: /api/winkels?q=<overpass-vraag>
const SERVERS = ['https://overpass-api.de/api/interpreter', 'https://overpass.private.coffee/api/interpreter', 'https://overpass.kumi.systems/api/interpreter'];
module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 's-maxage=120');
  const q = String((req.query && req.query.q) || '').slice(0, 2000);
  if (!q.startsWith('[out:json]')) { res.status(400).json(null); return; }
  for (const s of SERVERS) {
    try {
      const r = await fetch(s, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'User-Agent': 'ryanappz1-winkels/1.0' }, body: 'data=' + encodeURIComponent(q) });
      if (!r.ok) continue;
      res.status(200).json(await r.json());
      return;
    } catch (e) {}
  }
  res.status(200).json(null);
};
