const { verzamel } = require('../api/video.js');
(async () => {
  const uit = [];
  for (const q of ['voetbal', 'dino', 'dinosaurus voor kinderen']) { const d = await fetch('https://ryanappz1.vercel.app/api/video?q=' + encodeURIComponent(q)).then((r) => r.text()); uit.push('LIVE ' + q + ': ' + d.slice(0, 160)); }
  const t = await fetch('https://ryanappz1.vercel.app/api/turn'); uit.push('TURN ' + t.status + ' ' + Object.keys(await t.json()));
  for (const [n, pref] of [['beperkt', '; PREF=f2=8000000'], ['gewoon', ''], ['f2 anders', '; PREF=f2=8000000&hl=nl&gl=NL']]) {
    const h = await fetch('https://www.youtube.com/results?hl=nl&gl=NL&search_query=voetbal', { headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36', 'Accept-Language': 'nl-NL,nl;q=0.9', Cookie: 'CONSENT=YES+1; SOCS=CAI' + pref } }).then((r) => r.text());
    let v; try { v = verzamel(h); } catch (e) { v = { length: 'FOUT ' + e.message }; }
    const c = {}; for (const m of h.matchAll(/"(\w+(?:Renderer|ViewModel))":/g)) c[m[1]] = (c[m[1]] || 0) + 1;
    const i = h.indexOf('ytInitialData');
    uit.push(n + ' len ' + h.length + ' verzamel ' + v.length + ' | ' + h.slice(i - 30, i + 60).replace(/\s+/g, ' ') + ' | ' + JSON.stringify(Object.entries(c).sort((a, b) => b[1] - a[1]).slice(0, 14)) + ' | ' + (h.match(/"backgroundPromoRenderer".{0,300}/) || [''])[0]);
  }
  console.log('::notice title=diag::' + uit.join('\n').replace(/%/g, '%25').replace(/\n/g, '%0A'));
})();
