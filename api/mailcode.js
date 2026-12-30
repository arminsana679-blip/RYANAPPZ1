// Inloggen voor de Speelhal: code per e-mail, of met Google.
// GET  -> { aan, google } : is mailen ingesteld, en de (openbare) client-ID van Google uit GOOGLE_ID
// POST { mail }              -> stuurt een code van 6 cijfers, geeft { bon } terug (daar staat de code NIET leesbaar in)
// POST { google: <bewijs van Google> } -> { mail, naam } : laat Google zelf controleren of het bewijs echt en voor deze app is
// POST { mail, code, bon }   -> { goed: true|false }
// Nodig in Vercel: BREVO_KEY (geheime sleutel) en BREVO_VAN (het bevestigde afzender-adres). Er wordt niets bewaard.
const crypto = require('crypto');
const MINUTEN = 10, KEREN = 5;
const teken = (mail, code, tot, nr) => crypto.createHmac('sha256', 'speelhal:' + process.env.BREVO_KEY).update([mail, code, tot, nr].join('|')).digest('hex');
const gelijk = (a, b) => a.length === b.length && crypto.timingSafeEqual(Buffer.from(a), Buffer.from(b));
// Rem per server: tegen veel mails sturen en tegen codes raden
const teller = new Map();
function teVaak(sleutel, max, ms) {
  const nu = Date.now(), l = (teller.get(sleutel) || []).filter((t) => nu - t < ms);
  if (teller.size > 5000) teller.clear();
  l.push(nu); teller.set(sleutel, l); return l.length > max;
}
module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const aan = !!(process.env.BREVO_KEY && process.env.BREVO_VAN);
  if (req.method === 'GET') { res.status(200).json({ aan, google: process.env.GOOGLE_ID || '' }); return; }
  if (req.method !== 'POST') { res.status(405).json({ fout: 'kan niet' }); return; }
  let host = ''; try { host = new URL(req.headers.origin || '').host; } catch (e) {}
  if (!host || host !== req.headers.host) { res.status(403).json({ fout: 'kan niet' }); return; }
  let b = req.body; if (typeof b === 'string') { try { b = JSON.parse(b); } catch (e) { b = null; } }
  if (b && b.google) {
    if (!process.env.GOOGLE_ID) { res.status(503).json({ fout: 'uit' }); return; }
    try {
      const r = await fetch('https://oauth2.googleapis.com/tokeninfo?id_token=' + encodeURIComponent(String(b.google).slice(0, 4000)), { signal: AbortSignal.timeout(8000) }), g = await r.json();
      if (!r.ok || g.aud !== process.env.GOOGLE_ID || !/^(https:\/\/)?accounts\.google\.com$/.test(g.iss) || String(g.email_verified) !== 'true' || !(Number(g.exp) * 1000 > Date.now())) { res.status(401).json({ fout: 'google' }); return; }
      res.status(200).json({ mail: String(g.email).toLowerCase(), naam: String(g.given_name || '').slice(0, 20) });
    } catch (e) { res.status(502).json({ fout: 'google' }); }
    return;
  }
  if (!aan) { res.status(503).json({ fout: 'uit' }); return; }
  const mail = String((b && b.mail) || '').trim().toLowerCase(), ip = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim();
  if (mail.length > 120 || !/^[^\s@"'<>,;|]+@[^\s@"'<>,;|]+\.[a-z]{2,}$/.test(mail)) { res.status(400).json({ fout: 'mail' }); return; }
  if (b.code !== undefined) {
    const [tot, nr, hand] = String(b.bon || '').split('.');
    if (!hand || !(Number(tot) > Date.now())) { res.status(200).json({ goed: false, fout: 'oud' }); return; }
    if (teVaak('raad' + nr, KEREN, MINUTEN * 60000) || teVaak('raadip' + ip, 30, 3600000)) { res.status(429).json({ goed: false, fout: 'vaak' }); return; }
    res.status(200).json({ goed: gelijk(hand, teken(mail, String(b.code).replace(/\D/g, ''), tot, nr)) }); return;
  }
  if (teVaak('ip' + ip, 8, 3600000) || teVaak('mail' + mail, 3, 600000)) { res.status(429).json({ fout: 'vaak' }); return; }
  const code = String(crypto.randomInt(0, 1000000)).padStart(6, '0'), tot = Date.now() + MINUTEN * 60000, nr = crypto.randomBytes(8).toString('hex');
  try {
    const r = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST', signal: AbortSignal.timeout(8000), headers: { 'api-key': process.env.BREVO_KEY, 'content-type': 'application/json', accept: 'application/json' },
      body: JSON.stringify({ sender: { name: 'RYANAPPZ1 Speelhal', email: process.env.BREVO_VAN }, to: [{ email: mail }], subject: 'Je code voor de Speelhal: ' + code,
        textContent: 'Hoi!\n\nJe code voor de Speelhal is: ' + code + '\n\nDe code werkt ' + MINUTEN + ' minuten. Geef hem aan niemand anders.\n\nHeb jij dit niet gevraagd? Dan hoef je niets te doen.' }),
    });
    if (!r.ok) { console.error('brevo', r.status, (await r.text()).slice(0, 200)); res.status(502).json({ fout: 'mailen' }); return; }
    res.status(200).json({ bon: tot + '.' + nr + '.' + teken(mail, code, tot, nr) });
  } catch (e) { res.status(502).json({ fout: 'mailen' }); }
};
