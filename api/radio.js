// Zoekt radiozenders via radio-browser.info, vanaf de server van Vercel.
// Zo werkt zoeken ook als de browser die site zelf niet mag bereiken.
// Gebruik: /api/radio?q=qmusic  of  /api/radio?q=NPO%20Radio%202&land=NL
const SERVERS = ['https://de1.api.radio-browser.info', 'https://nl1.api.radio-browser.info', 'https://at1.api.radio-browser.info', 'https://fi1.api.radio-browser.info'];
module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 's-maxage=600');
  res.setHeader('Access-Control-Allow-Origin', '*');
  const q = String((req.query && req.query.q) || '').slice(0, 80).trim();
  const land = String((req.query && req.query.land) || '').replace(/[^A-Za-z]/g, '').slice(0, 2);
  if (!q) { res.status(200).json([]); return; }
  const pad = '/json/stations/search?name=' + encodeURIComponent(q) + (land ? '&countrycode=' + land : '') + '&limit=40&order=votes&reverse=true&hidebroken=true';
  for (const s of SERVERS) {
    try {
      const r = await fetch(s + pad, { headers: { 'User-Agent': 'ryanappz1-radio/1.0' } });
      if (!r.ok) continue;
      const d = await r.json();
      res.status(200).json((d || []).map(x => ({ name: x.name, url_resolved: x.url_resolved, url: x.url, country: x.country, countrycode: x.countrycode })));
      return;
    } catch (e) {}
  }
  res.status(200).json(null);
};
