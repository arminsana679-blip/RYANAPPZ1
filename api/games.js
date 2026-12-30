// /api/games?q=<woorden>&p=<bladzijde> -> { spellen:[{n,s,m}], meer }
// Zoekt spellen op Scratch (gratis, zonder reclame, mag in andere apps). Er gaat niets over de gebruiker mee.
async function zoek(q, p) {
  const vraag = async (tekst) => {
    const r = await fetch('https://api.scratch.mit.edu/search/projects?limit=40&offset=' + p * 40 + '&language=nl&mode=popular&q=' + encodeURIComponent(tekst), { headers: { 'User-Agent': 'Mozilla/5.0' }, signal: AbortSignal.timeout(7000) });
    if (!r.ok) throw new Error('scratch ' + r.status);
    const l = await r.json();
    return Array.isArray(l) ? l : [];
  };
  // "roblox" geeft ook tekenfilms; met "game" erbij komen de spellen eerst
  const soort = /\b(games?|spel(len|letjes?)?)\b/i.test(q), kaal = q.replace(/\b(spel(len|letjes?)?)\b/gi, 'game').trim();
  const uit = await Promise.allSettled(soort ? [vraag(kaal)] : [vraag(kaal + ' game'), vraag(kaal)]);
  if (uit.every((x) => x.status === 'rejected')) throw uit[0].reason;
  const gezien = new Set(), spellen = [];
  for (const x of uit) for (const s of x.value || []) {
    if (gezien.has(s.id) || !s.title || !s.author) continue;
    gezien.add(s.id); spellen.push({ n: String(s.title).slice(0, 60), s: s.id, m: String(s.author.username || '').slice(0, 30) });
  }
  return { spellen, meer: uit.some((x) => x.value && x.value.length === 40) };
}
module.exports = async (req, res) => {
  const q = String((req.query && req.query.q) || '').trim().slice(0, 60), p = Math.min(Math.max(parseInt(req.query && req.query.p, 10) || 0, 0), 100);
  if (!q) { res.status(400).json({ fout: 'geen zoekwoord' }); return; }
  try { const u = await zoek(q, p); res.setHeader('Cache-Control', 's-maxage=3600, stale-while-revalidate=86400'); res.status(200).json(u); } catch (e) { res.setHeader('Cache-Control', 'no-store'); res.status(502).json({ fout: 'zoeken lukt even niet' }); }
};
Object.assign(module.exports, { zoek });
