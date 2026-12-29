// Proef van api/web.js met echt internet (draait op GitHub): toont wat elke zoekvraag oplevert.
const { zoek } = require('../api/web.js');
(async () => {
  const regels = []; let goed = true;
  for (const [q, moet] of [['claude ai', /claude|anthropic/i], ['voetbal', /voetbal/i], ['leuke spelletjes', /spel/i], ['roblox', /roblox/i], ['minecraft', /minecraft/i], ['spelletjes', /spel/i], ['grappige dieren', /dier/i], ['auto kleurplaat', /kleur/i], ['dinosaurus', /dino/i], ['nos', /nos/i], ['weer nijverdal', /nijverdal|weer/i]]) {
    const log = [], t = Date.now(), u = await zoek(q, log), raak = u.items.filter((x) => moet.test(x.titel + x.url)).length;
    const ok = u.bron === 'bing' && raak >= 3; goed = goed && ok;
    regels.push((ok ? '✅ ' : '❌ ') + q + ' | ' + (u.bron || u.fout || 'niets') + ' ' + raak + '/' + u.items.length + ' raak, ' + (Date.now() - t) + ' ms | ' + log.join(' ') + ' | ' + u.items.map((x) => x.url.slice(0, 60) + (x.inApp ? ' [app]' : '')).slice(0, 5).join(' ; '));
  }
  console.log(regels.join('\n'));
  console.log('::notice title=Chromia zoeken::' + regels.join('\n').replace(/%/g, '%25').replace(/\n/g, '%0A'));
  process.exit(goed ? 0 : 1);
})();
