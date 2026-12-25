// Geeft tijdelijke TURN-gegevens (Cloudflare) aan de app, zodat bellen ook via 4G/5G werkt.
// De geheime sleutels staan NIET in de code, maar in Vercel:
//   Settings > Environment Variables: CF_TURN_KEY_ID en CF_TURN_API_TOKEN
// Na het wijzigen van een sleutel moet de app opnieuw live gezet worden; pas dan geldt hij.
// Sleutel voor het laatst vervangen: 25-12-2026.
module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const id = (process.env.CF_TURN_KEY_ID || '').trim(), token = (process.env.CF_TURN_API_TOKEN || '').trim();
  if (!id || !token) { res.status(200).json({ iceServers: [], fout: 'geen-sleutel' }); return; }
  try {
    const r = await fetch('https://rtc.live.cloudflare.com/v1/turn/keys/' + id + '/credentials/generate-ice-servers', {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
      body: JSON.stringify({ ttl: 86400 })
    });
    // Alleen het foutnummer van Cloudflare doorgeven (bijv. 401 = sleutel klopt niet), nooit de sleutel zelf
    // plus of de twee waarden de goede vorm hebben (Key ID = 32 tekens, geheime code = 64 tekens, 0-9 en a-f)
    if (!r.ok) {
      res.status(200).json({ iceServers: [], fout: 'cloudflare-' + r.status, idVormGoed: /^[0-9a-f]{32}$/i.test(id), codeVormGoed: /^[0-9a-f]{64}$/i.test(token) });
      return;
    }
    const d = await r.json();
    // Browsers blokkeren poort 53; die adressen weglaten scheelt wachttijd bij het verbinden
    const servers = [].concat(d.iceServers || []).map(s => ({ ...s, urls: [].concat(s.urls || []).filter(u => !/:53(\?|$)/.test(u)) }))
      .filter(s => s.urls.length);
    res.status(200).json({ iceServers: servers });
  } catch (e) {
    res.status(200).json({ iceServers: [], fout: 'mislukt' });
  }
};
