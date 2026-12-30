// /api/games?q=<woorden>&p=<bladzijde> -> { spellen:[{n,u,foto}], meer }
// Zoekt echte spellen in de openbare spellenlijst (sitemap) van CrazyGames en geeft alleen spellen terug
// waarvan CrazyGames de speel-link (/embed/) voor andere websites toestaat.
// /api/games?blad=<nr> -> { spellen:[[slug, naam]] } : een bladzijde van die lijst, een week bewaard door Vercel,
// zodat CrazyGames maar zelden iets van ons merkt. Er gaat niets over de gebruiker mee.
const UA = { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36', 'Accept-Language': 'en' };
const BLADEN = 60, PER = 8;
const net = (t) => t.replace(/<[^>]*>/g, ' ').replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
const vanSlug = (s) => s.split('-').filter(Boolean).map((w) => w[0].toUpperCase() + w.slice(1)).join(' ');
function leesBlad(html) {
  const uit = new Map();
  for (const m of html.matchAll(/<a\b[^>]*href="[^"]*\/game\/([\w-]+)"[^>]*>([\s\S]*?)<\/a>/g)) { const n = net(m[2]); if (!uit.has(m[1]) || !uit.get(m[1])) uit.set(m[1], n.length < 80 ? n : ''); }
  return [...uit].map(([s, n]) => [s, n || vanSlug(s)]);
}
async function haalBlad(nr) {
  const r = await fetch('https://www.crazygames.com/sitemap/games/' + nr, { headers: UA, signal: AbortSignal.timeout(8000) });
  if (r.status === 404) return [];
  if (!r.ok) throw new Error('blad ' + r.status);
  return leesBlad(await r.text());
}
let lijst = null; // blijft staan zolang deze server draait
async function alles(basis) {
  if (lijst && lijst.tot > Date.now()) return lijst;
  const bladen = [], rij = Array.from({ length: BLADEN }, (_, i) => i + 1); let mis = 0;
  await Promise.all(Array.from({ length: 12 }, async () => {
    while (rij.length) { const nr = rij.shift(); try { const r = await fetch(basis + '/api/games?blad=' + nr, { signal: AbortSignal.timeout(9000) }); if (!r.ok) throw 0; bladen[nr] = (await r.json()).spellen; } catch (e) { mis++; } }
  }));
  const l = [...new Map(bladen.flat().filter(Boolean)).entries()];
  const nieuw = { l, mis, tot: Date.now() + (mis ? 60000 : 6 * 3600000) };
  if (l.length) lijst = nieuw;
  return nieuw;
}
const plat = (t) => t.toLowerCase().normalize('NFD').replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();
// Nederlandse woorden voor soorten spellen
const NL = { racen: 'racing', race: 'rac', auto: 'car', autos: 'car', voetbal: 'soccer', voetballen: 'soccer', koken: 'cooking', puzzel: 'puzzle', puzzels: 'puzzle', school: 'school', ontsnappen: 'escape', vissen: 'fish', dieren: 'animal', paard: 'horse', paarden: 'horse', bouwen: 'build', vliegtuig: 'plane', trein: 'train', motor: 'moto', kat: 'cat', hond: 'dog', aankleden: 'dress', schaken: 'chess', dammen: 'checkers', basketbal: 'basketball', politie: 'police', boer: 'farm', boerderij: 'farm', rennen: 'run', springen: 'jump' };
function zoekIn(l, q) {
  const w = plat(q).split(' ').filter((x) => x && !/^(spel|spellen|spelletjes?|games?|de|het|een|the)$/.test(x)).map((x) => [x, NL[x]].filter(Boolean));
  if (!w.length) return [];
  const heel = plat(q), punt = [];
  for (const [s, n] of l) {
    const t = plat(n + ' ' + s.replace(/-/g, ' ')), raak = w.filter((v) => v.some((x) => (' ' + t).includes(' ' + x))).length;
    if (raak < w.length && !(w.length > 2 && raak >= w.length - 1)) continue;
    const naam = plat(n);
    punt.push([(naam === heel ? 100 : 0) + (naam.startsWith(heel) ? 40 : 0) + raak * 10 - naam.length / 20, s, n]);
  }
  return punt.sort((a, b) => b[0] - a[0]);
}
module.exports = async (req, res) => {
  const vraag = req.query || {}, basis = 'https://' + (process.env.VERCEL_PROJECT_PRODUCTION_URL || 'ryanappz1.vercel.app');
  if (vraag.blad) {
    const nr = parseInt(vraag.blad, 10);
    if (!(nr > 0 && nr <= BLADEN)) { res.status(400).json({ fout: 'blad' }); return; }
    try { const spellen = await haalBlad(nr); res.setHeader('Cache-Control', 's-maxage=604800, stale-while-revalidate=604800'); res.status(200).json({ spellen }); } catch (e) { res.setHeader('Cache-Control', 'no-store'); res.status(502).json({ fout: String(e.message || e).slice(0, 60) }); }
    return;
  }
  const q = String(vraag.q || '').trim().slice(0, 60), p = Math.min(Math.max(parseInt(vraag.p, 10) || 0, 0), 60);
  if (!q) { res.status(400).json({ fout: 'geen zoekwoord' }); return; }
  try {
    const { l, mis } = await alles(basis);
    if (!l.length) throw new Error('geen lijst');
    const gevonden = zoekIn(l, q), deel = gevonden.slice(p * PER, p * PER + PER); let onzeker = 0;
    const spellen = (await Promise.all(deel.map(async ([, s, n]) => {
      const u = 'https://www.crazygames.com/embed/' + s;
      try { const d = await fetch(basis + '/api/web?kan=' + encodeURIComponent(u) + '&foto=1', { signal: AbortSignal.timeout(9000) }).then((r) => r.json()); if (d.zeker === false) onzeker++; return d.inApp ? { n, u, foto: d.foto || '' } : null; } catch (e) { onzeker++; return null; }
    }))).filter(Boolean);
    res.setHeader('Cache-Control', mis || onzeker ? 's-maxage=30' : 's-maxage=86400');
    res.status(200).json({ spellen, meer: gevonden.length > (p + 1) * PER, totaal: l.length, mis, onzeker });
  } catch (e) { res.setHeader('Cache-Control', 'no-store'); res.status(502).json({ fout: 'zoeken lukt even niet' }); }
};
Object.assign(module.exports, { leesBlad, zoekIn });
