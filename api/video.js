// Zoekt filmpjes op YouTube (zonder sleutel) en geeft id, titel, kanaal en duur terug
// voor de pagina 🎬 Filmpjes kijken. De beperkte modus van YouTube staat aan (PREF f2).
const tekst = (t) => (t && (t.simpleText || t.content || (t.runs || []).map((r) => r.text).join(''))) || '';

function verzamel(html) {
  const uit = [], gezien = new Set();
  const erbij = (id, titel, kanaal, duur) => {
    if (/^[\w-]{11}$/.test(id || '') && titel && !gezien.has(id)) { gezien.add(id); uit.push({ id, titel, kanaal, duur }); }
  };
  const m = /ytInitialData\s*=\s*(\{[\s\S]*?\});\s*<\/script>/.exec(html);
  if (!m) return uit;
  const loop = (o) => {
    if (!o || typeof o !== 'object') return;
    if (Array.isArray(o)) { o.forEach(loop); return; }
    const v = o.videoRenderer;
    if (v) erbij(v.videoId, tekst(v.title), tekst(v.ownerText || v.longBylineText), tekst(v.lengthText));
    const l = o.lockupViewModel; // nieuwere opmaak van YouTube
    if (l && l.contentType === 'LOCKUP_CONTENT_TYPE_VIDEO') {
      const d = /"text":"(\d+(?::\d\d)+)"/.exec(JSON.stringify(l.contentImage || {}));
      const md = (l.metadata && l.metadata.lockupMetadataViewModel) || {};
      const k = /"metadataParts":\[\{"text":\{"content":"((?:[^"\\]|\\.)*)"/.exec(JSON.stringify(md));
      erbij(l.contentId, tekst(md.title), k ? JSON.parse('"' + k[1] + '"') : '', d ? d[1] : '');
    }
    Object.values(o).forEach(loop);
  };
  loop(JSON.parse(m[1]));
  return uit.slice(0, 24);
}

async function zoek(q) {
  const r = await fetch('https://www.youtube.com/results?hl=nl&gl=NL&search_query=' + encodeURIComponent(q), {
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36',
      'Accept-Language': 'nl-NL,nl;q=0.9,en;q=0.8',
      Cookie: 'CONSENT=YES+1; SOCS=CAI; PREF=f2=8000000'
    }
  });
  if (!r.ok) throw new Error('status ' + r.status);
  const html = await r.text();
  if (!html.includes('ytInitialData')) throw new Error('geen resultaten in de pagina');
  return verzamel(html);
}

module.exports = async (req, res) => {
  const q = String((req.query && req.query.q) || '').slice(0, 200).trim();
  if (!q) { res.status(200).json({ videos: [] }); return; }
  try {
    // YouTube geeft soms een lege pagina terug: dan nog een paar keer proberen.
    let videos = [], gelukt = false;
    for (let poging = 0; poging < 4 && !videos.length; poging++) {
      try { videos = await zoek(q); gelukt = true; } catch (e) {}
    }
    if (!gelukt) throw new Error('youtube niet bereikbaar');
    if (videos.length) res.setHeader('Cache-Control', 's-maxage=3600');
    res.status(200).json({ videos });
  } catch (e) {
    res.status(200).json({ videos: [], fout: 'mislukt' });
  }
};
module.exports.verzamel = verzamel;
