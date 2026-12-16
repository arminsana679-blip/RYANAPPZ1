// Zoekt op YouTube naar een liedje en geeft de video-id's terug (zonder sleutel),
// zodat de app het HELE liedje kan afspelen in een ingebouwde YouTube-speler.
module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 's-maxage=86400');
  const q = String((req.query && req.query.q) || '').slice(0, 200).trim();
  if (!q) { res.status(200).json({ ids: [] }); return; }
  try {
    const r = await fetch('https://www.youtube.com/results?hl=nl&gl=NL&search_query=' + encodeURIComponent(q), {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36',
        'Accept-Language': 'nl-NL,nl;q=0.9,en;q=0.8',
        Cookie: 'CONSENT=YES+1; SOCS=CAI'
      }
    });
    const html = await r.text();
    const ids = [];
    const re = /"videoRenderer":\{"videoId":"([\w-]{11})"/g;
    let m;
    while ((m = re.exec(html)) && ids.length < 8) if (!ids.includes(m[1])) ids.push(m[1]);
    if (!ids.length) {
      const re2 = /"videoId":"([\w-]{11})"/g;
      while ((m = re2.exec(html)) && ids.length < 8) if (!ids.includes(m[1])) ids.push(m[1]);
    }
    res.status(200).json({ ids });
  } catch (e) {
    res.status(200).json({ ids: [], fout: 'mislukt' });
  }
};
