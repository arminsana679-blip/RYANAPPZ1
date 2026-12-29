const { leesRss } = require('../api/web.js');
(async () => { const uit = [];
  const v = ['&setlang=nl&cc=NL', '', '&cc=NL', '&setlang=nl', '&mkt=nl-BE', '&mkt=en-US', '&cc=US&setlang=en', '&setmkt=nl-NL', '&count=30', '&first=1', '&qs=n&form=QBRE'];
  await Promise.all(['leuke spelletjes', 'spelletjes', 'online spelletjes spelen', 'grappige dieren', 'voetbal'].map(async (q) => { const r1 = [];
    for (const x of v) { const c = []; for (let i = 0; i < 2; i++) { try { const r = await fetch('https://www.bing.com/search?format=rss&adlt=strict' + x + '&q=' + encodeURIComponent(q), { headers: { 'User-Agent': 'Mozilla/5.0 (compatible; ryanappz1-chromia/1.0; +https://ryanappz1.vercel.app)', 'Accept-Language': 'nl-NL,nl;q=0.9' } }); const l = leesRss(await r.text()); c.push(l.length + (l[0] && !i ? '(' + l[0].url.slice(8, 40) + ')' : '')); } catch (e) { c.push('x'); } } r1.push((x || 'kaal') + '=' + c.join('/')); }
    uit.push(q + ' | ' + r1.join('  ')); }));
  console.log('::notice title=proef::' + uit.join('%0A')); })();
