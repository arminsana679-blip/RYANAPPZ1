const { chromium } = require('playwright');
(async () => { const uit = [];
  const b = await chromium.launch({ channel: 'chrome' });
  await Promise.all(['https://www.disneyplus.com', 'https://www.disneyplus.com/nl-nl', 'https://www.disneyplus.com/identity/login', 'https://www.netflix.com', 'https://www.netflix.com/login', 'https://www.primevideo.com', 'https://nl.wikipedia.org', 'https://schooltv.nl'].map(async (u) => {
    const p = await (await b.newContext({ locale: 'nl-NL' })).newPage(); const fout = []; const kop = [];
    p.on('console', (m) => { if (/frame/i.test(m.text())) fout.push(m.text().slice(0, 220)); });
    p.on('response', (r) => { if (r.request().isNavigationRequest() && r.frame() !== p.mainFrame()) { const h = r.headers(); kop.push(r.status() + ' xfo=' + (h['x-frame-options'] || '-') + ' fa=' + ((/frame-ancestors[^;]*/i.exec(h['content-security-policy'] || '') || ['-'])[0]).slice(0, 120)); } });
    await p.goto('https://ryanappz1.vercel.app/').catch(() => {});
    await p.evaluate((x) => { spNaarApp(true); netBrowserOpen(x); }, u); await p.waitForTimeout(9000);
    const f = p.frames().find((x) => x !== p.mainFrame()); const t = f ? await f.evaluate(() => document.body.innerText.slice(0, 80)).catch(() => 'x') : 'geen';
    uit.push(u + ' | ' + kop.join(' > ') + ' | ' + (f ? f.url().slice(0, 60) : '') + ' | ' + t.replace(/\s+/g, ' ') + ' | ' + (fout[0] || ''));
  }));
  await b.close(); console.log('::notice title=proef::' + uit.join('%0A')); })();
