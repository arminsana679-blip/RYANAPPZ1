// Zoeken op YouTube zonder sleutel, gebruikt door /api/video en /api/yt.
// Eerst via de zoekdienst van YouTube zelf, daarna via de gewone zoekpagina: weigert de ene, dan werkt de andere vaak nog.
const tekst = (t) => (t && (t.simpleText || t.content || (t.runs || []).map((r) => r.text).join(''))) || '';

function verzamel(data) {
  const uit = [], gezien = new Set();
  const erbij = (id, titel, kanaal, duur) => {
    if (/^[\w-]{11}$/.test(id || '') && titel && !gezien.has(id)) { gezien.add(id); uit.push({ id, titel, kanaal, duur }); }
  };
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
  loop(data);
  return uit.slice(0, 24);
}


const KOP = {
  'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36',
  'Accept-Language': 'nl-NL,nl;q=0.9,en;q=0.8'
};

async function viaDienst(q, beperkt) {
  const r = await fetch('https://www.youtube.com/youtubei/v1/search?prettyPrint=false', {
    method: 'POST',
    headers: { ...KOP, 'Content-Type': 'application/json' },
    body: JSON.stringify({ query: q, context: { client: { clientName: 'WEB', clientVersion: '2.20250101.00.00', hl: 'nl', gl: 'NL' }, user: { enableSafetyMode: !!beperkt } } })
  });
  if (!r.ok) throw new Error('dienst-' + r.status);
  return verzamel(await r.json());
}

async function viaPagina(q, beperkt) {
  const r = await fetch('https://www.youtube.com/results?hl=nl&gl=NL&search_query=' + encodeURIComponent(q), {
    headers: { ...KOP, Cookie: 'CONSENT=YES+1; SOCS=CAI' + (beperkt ? '; PREF=f2=8000000' : '') }
  });
  if (!r.ok) throw new Error('pagina-' + r.status);
  const m = /ytInitialData\s*=\s*(\{[\s\S]*?\});\s*<\/script>/.exec(await r.text());
  if (!m) throw new Error('pagina-leeg');
  return verzamel(JSON.parse(m[1]));
}

// Geeft { videos } of, als YouTube nergens antwoord geeft, { videos: [], fout }
async function zoek(q, beperkt) {
  const fouten = [];
  for (const manier of [viaDienst, viaPagina, viaDienst]) {
    try { const videos = await manier(q, beperkt); if (videos.length) return { videos }; fouten.push('niets'); }
    catch (e) { fouten.push(/^(dienst|pagina)-/.test(e.message) ? e.message : 'mislukt'); }
  }
  return fouten.every((f) => f === 'niets') ? { videos: [] } : { videos: [], fout: fouten.join(',') };
}
module.exports = { zoek, viaDienst, viaPagina, verzamel };
