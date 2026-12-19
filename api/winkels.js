// Reservepad voor de pagina "Winkels open?", voor als de browser de kaart-servers zelf niet kan bereiken.
// /api/winkels?q=<overpass-vraag>      -> OpenStreetMap Overpass
// /api/winkels?nom=<nominatim-zoekvraag> -> OpenStreetMap Nominatim
const SERVERS = ['https://overpass-api.de/api/interpreter', 'https://overpass.private.coffee/api/interpreter', 'https://maps.mail.ru/osm/tools/overpass/api/interpreter'];
const UA = { 'User-Agent': 'ryanappz1-winkels/1.1 (+https://ryanappz1.vercel.app)' };
module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 's-maxage=120');
  const nom = String((req.query && req.query.nom) || '').slice(0, 1000);
  if (nom) {
    try {
      const r = await fetch('https://nominatim.openstreetmap.org/search?' + nom, { headers: UA });
      if (r.ok) { res.status(200).json(await r.json()); return; }
    } catch (e) {}
    res.status(200).json(null);
    return;
  }
  const q = String((req.query && req.query.q) || '').slice(0, 2000);
  if (!q.startsWith('[out:json]')) { res.status(400).json(null); return; }
  for (const s of SERVERS) {
    try {
      const r = await fetch(s, { method: 'POST', headers: Object.assign({ 'Content-Type': 'application/x-www-form-urlencoded' }, UA), body: 'data=' + encodeURIComponent(q) });
      if (!r.ok) continue;
      res.status(200).json(await r.json());
      return;
    } catch (e) {}
  }
  res.status(200).json(null);
};
