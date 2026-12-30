// Proef van api/web.js met echt internet (draait op GitHub): toont wat elke zoekvraag oplevert.
const LIVE = process.env.LIVE; // adres van de echte app: dan testen we de dienst zoals hij op Vercel draait
const zoek = LIVE ? (q) => fetch(LIVE + '/api/web?q=' + encodeURIComponent(q)).then((r) => r.json()) : require('../api/web.js').zoek;
(async () => {
  const regels = []; let goed = 0;
  for (const [q, moet] of [['claude ai', /claude|anthropic/i], ['voetbal', /voetbal/i], ['leuke spelletjes', /spel/i], ['roblox', /roblox/i], ['minecraft', /minecraft/i], ['spelletjes', /spel/i], ['grappige dieren', /dier/i], ['auto kleurplaat', /kleur/i], ['dinosaurus', /dino/i], ['nos', /nos/i], ['weer nijverdal', /nijverdal|weer/i]]) {
    const log = [], t = Date.now(), u = await zoek(q, log), raak = u.items.filter((x) => moet.test(x.titel + x.url)).length;
    const ok = u.bron === 'bing' && raak >= 3; goed += ok ? 1 : 0;
    regels.push((ok ? '✅ ' : '❌ ') + q + ' | ' + (u.bron || u.fout || 'niets') + ' ' + raak + '/' + u.items.length + ' raak, ' + (Date.now() - t) + ' ms | ' + log.join(' ') + ' | ' + u.items.map((x) => x.url.slice(0, 60) + (x.inApp ? ' [app]' : '')).slice(0, 5).join(' ; '));
  }
  if (LIVE) { // naam van een geplakt filmpje
    for (const link of ['https://www.youtube.com/watch?v=aqz-KE-bpKQ', 'https://open.spotify.com/track/4cOdK2wGLETKBW3PvgPWqT']) {
      const v = await fetch(LIVE + '/api/video?link=' + encodeURIComponent(link)).then((r) => r.json()), ok = !!v.titel; goed += ok ? 1 : 0;
      regels.push((ok ? '✅ ' : '❌ ') + 'naam van ' + link + ' | ' + JSON.stringify(v));
    }
  }
  console.log(regels.join('\n'));
  console.log('::notice title=Chromia zoeken::' + regels.join('\n').replace(/%/g, '%25').replace(/\n/g, '%0A'));
  // De zoekdienst van buiten geeft soms niets terug (dan toont de app Wikipedia): minstens 70% moet raak zijn
  process.exit(goed / regels.length >= 0.7 ? 0 : 1);
})();
