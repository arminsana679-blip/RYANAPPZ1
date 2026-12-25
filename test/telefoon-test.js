// Test de echte (live) app als telefoon, met echt internet.
// Alles gebeurt in een eigen testgroep: berichten, tekeningen en lijstjes komen nooit bij de echte familie.
const { chromium, devices } = require('playwright');
const fs = require('fs');
const URL_APP = process.env.APP_URL || 'https://ryanappz1.vercel.app/';
const FAMILIE = 'SANAFAM7Q2X';
const GROEP = 'TEST' + Math.random().toString(36).slice(2, 9).toUpperCase();
const uitslag = [];
fs.mkdirSync('schermen', { recursive: true });

function meld(naam, goed, info) {
  const regel = (goed ? '✅ ' : '❌ ') + naam + (info ? ' | ' + String(info).replace(/\s+/g, ' ').slice(0, 260) : '');
  uitslag.push(regel); console.log(regel);
}
// Iets wat vanaf GitHub niet te testen is (bijv. YouTube denkt dat we een robot zijn): geen fout, wel melden
function overslaan(naam, info) { const regel = '⚪ ' + naam + ' | ' + info; uitslag.push(regel); console.log(regel); }
async function wacht(p, f, ms = 15000, arg) {
  try { await p.waitForFunction(f, arg, { timeout: ms, polling: 300 }); return true; } catch (e) { return false; }
}
const tekst = (p, sel) => p.locator(sel).innerText().catch(() => '');

async function open(browser, naam, relay) {
  const c = await browser.newContext({ ...devices['Pixel 7'], locale: 'nl-NL', timezoneId: 'Europe/Amsterdam',
    permissions: ['geolocation', 'microphone'], geolocation: { latitude: 52.3667, longitude: 6.4667 } });
  if (relay) await c.addInitScript(() => { // bellen dwingen via de tussenserver, zoals op 4G
    const R = window.RTCPeerConnection;
    window.RTCPeerConnection = function (o) { return new R({ ...o, iceTransportPolicy: 'relay' }); };
  });
  const p = await c.newPage(); p.fouten = [];
  p.on('pageerror', (e) => { if (!/google\.com|youtube/.test(e.stack || '')) p.fouten.push(e.message); }); // fouten van andere websites tellen niet mee
  p.on('dialog', (d) => d.accept().catch(() => {}));
  let vervangen = 0;
  await p.route((u) => u.href.split('?')[0] === URL_APP, async (r) => {
    const a = await r.fetch(); const t = await a.text(); vervangen = t.split(FAMILIE).length - 1;
    await r.fulfill({ response: a, body: t.split(FAMILIE).join(GROEP) });
  });
  await p.goto(URL_APP);
  if (!vervangen || (await p.evaluate(() => FAMILIE_GROEP)) !== GROEP) throw new Error('testgroep niet actief, gestopt');
  await p.evaluate((n) => { spNaarApp(); inlogKies(n); for (const k of '1234') inlogToets(k); }, naam);
  await p.waitForTimeout(1000);
  return p;
}

(async () => {
  const browser = await chromium.launch({ channel: 'chrome', args: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream', '--autoplay-policy=no-user-gesture-required'] });
  const doe = async (naam, f, wie = 'Armin') => {
    let p; try { p = await open(browser, wie); await f(p); if (p.fouten.length) meld(naam + ': foutmelding in de app', false, [...new Set(p.fouten)].join(' / ')); }
    catch (e) { meld(naam, false, 'test liep vast: ' + e.message); }
    if (p) { await p.screenshot({ path: 'schermen/' + naam + '.jpg', type: 'jpeg', quality: 70 }).catch(() => {}); await p.context().close(); }
  };

  await Promise.all([
    doe('weer', async (p) => {
      await p.evaluate(() => homePagina('weer'));
      const ok = await wacht(p, () => /\d°/.test(document.getElementById('kwkWeerNu').innerText) && (document.getElementById('spNL').innerText.match(/°/g) || []).length > 4);
      meld('Weer', ok, await tekst(p, '#kwkWeerNu'));
    }),
    doe('internet', async (p) => {
      await p.evaluate(() => { homePagina('internet'); netBrowserOpen(netNaarUrl('dino')); });
      await p.waitForTimeout(6000);
      const fr = p.frames().filter((f) => f !== p.mainFrame()).map((f) => f.url());
      meld('Internet: Google in de app', fr.some((u) => /google/.test(u)), fr.join(' ').slice(0, 200));
    }),
    doe('winkels', async (p) => {
      await p.evaluate(() => homePagina('winkels'));
      await p.locator('[data-pagina=winkels] button:visible', { hasText: 'Lidl' }).first().click();
      const ok = await wacht(p, () => document.querySelectorAll('#wkLijst .wk-naam').length > 0, 30000);
      meld('Winkels: Lidl zoeken', ok, (await tekst(p, '#wkLijst')) || (await tekst(p, '#wkStatus')));
      if (!ok) return;
      await p.locator('#wkLijst button', { hasText: /navig/i }).first().click();
      const nav = await wacht(p, () => /min/.test(document.getElementById('wkNav').innerText) && document.querySelector('.leaflet-tile-loaded'), 25000);
      meld('Winkels: route en kaart', nav, await tekst(p, '#wkNav'));
    }),
    doe('bibliotheek', async (p) => {
      await p.evaluate(() => { homePagina('bieb'); document.getElementById('biebZoekIn').value = 'borre'; biebZoek(); });
      const ok = await wacht(p, () => BIEB.res.length > 0, 30000);
      meld('Bibliotheek: Borre zoeken', ok, ok ? await p.evaluate(() => BIEB.res.length + ' boeken') : await tekst(p, '[data-pagina=bieb]'));
      const d = await p.evaluate(() => fetch('/api/bieb?q=borre').then((r) => r.json()));
      meld('Bibliotheek: catalogus bibliotheek.nl', (d.items || []).length > 0, 'totaal ' + d.totaal + ' ' + (d.fout || ''));
      for (const isbn of ['9789089223159', '9789002265860']) {
        await p.evaluate((i) => { document.getElementById('biebZoekIn').value = i; biebZoek(); }, isbn);
        await p.waitForTimeout(9000);
        const n = await p.evaluate(() => BIEB.res.map((b) => b.titel).join(', '));
        meld('Bibliotheek: barcode ' + isbn, !!n, n);
      }
    }),
    doe('filmpjes', async (p) => {
      await p.evaluate(() => { homePagina('video'); document.getElementById('vidZoekIn').value = 'dinosaurus voor kinderen'; vidZoek(); });
      const ok = await wacht(p, () => vid.lijst.length > 0, 20000);
      meld('Filmpjes: zoeken', ok, ok ? await p.evaluate(() => vid.lijst.length + ': ' + vid.lijst[0].titel) : await tekst(p, '#vidMelding'));
      await p.evaluate(() => vidSpeel(vid.lijst[0] || { id: 'aqz-KE-bpKQ', titel: 'Test', kanaal: '', duur: '' }));
      const sp = await wacht(p, () => { try { return vid.speler.getCurrentTime() > 1; } catch (e) { return false; } }, 30000);
      const st = await p.evaluate(() => { try { return 'staat ' + vid.speler.getPlayerState() + ' tijd ' + vid.speler.getCurrentTime(); } catch (e) { return 'geen speler'; } });
      if (!sp && /bot bent|not a bot/.test((await Promise.all(p.frames().map((f) => f.locator('body').innerText({ timeout: 1000 }).catch(() => '')))).join(' '))) overslaan('Filmpjes: speelt af', 'YouTube laat deze testcomputer niet kijken');
      else meld('Filmpjes: speelt af', sp, st + ' ' + (await tekst(p, '#vidInfo')) + ' ' + (await p.frames().find((f) => /youtube/.test(f.url()))?.locator('body').innerText().catch(() => '') || ''));
    }),
    doe('muziek', async (p) => {
      await p.evaluate(() => { homePagina('muziek'); document.getElementById('muzZoekIn').value = 'Frozen'; muzZoek(); });
      const ok = await wacht(p, () => muz.lijst.length > 0, 20000);
      meld('Muziek: zoeken', ok, await tekst(p, '#muzMelding')); if (!ok) return;
      const yt = await p.evaluate(() => fetch('/api/yt?q=' + encodeURIComponent('Frozen Let it go')).then((r) => r.json()));
      meld('Muziek: hele liedjes vinden', (yt.ids || []).length > 0, JSON.stringify(yt));
      await p.evaluate(() => muzSpeel(0));
      const sp = await wacht(p, () => { try { if (muzYt.aan && muzYt.speler.getCurrentTime() > 1) return true; } catch (e) {} return document.getElementById('muzAudio').currentTime > 1; }, 40000);
      meld('Muziek: speelt af', sp, await p.evaluate(() => (muzYt.aan ? 'YouTube' : '30 sec voorproefje') + ' - ' + document.getElementById('muzSpelerInfo').textContent));
      await p.evaluate(() => { muzYtStop(); muzSpeelVoorproef(); });
      meld('Muziek: voorproefje als reserve', await wacht(p, () => document.getElementById('muzAudio').currentTime > 1, 12000));
    }),
    doe('radio', async (p) => {
      await p.evaluate(() => homePagina('radio')); const goed = [], fout = [];
      for (const id of await p.evaluate(() => RADIO_ZENDERS.map((z) => z.id))) {
        await p.evaluate((i) => radioKies(i), id);
        (await wacht(p, () => radioAudio && !radioAudio.paused && radioAudio.currentTime > 0.5, 14000) ? goed : fout).push(id);
        await p.evaluate(() => radioStop());
      }
      meld('Radio: zenders spelen', !fout.length, goed.length + ' werken; niet: ' + (fout.join(', ') || 'geen'));
      await p.evaluate(() => { document.getElementById('radioZoek').value = 'Oost'; radioZoeken(); });
      meld('Radio: zoeken', await wacht(p, () => /▶️/.test(document.getElementById('radioZoekUit').innerText), 15000));
    }),
    (async () => { // twee telefoons: chat, tekenen, samen spelen, bellen
      let a, b; try {
        const turn = await fetch(URL_APP + 'api/turn').then((r) => r.json()).then((d) => ({ n: [].concat(d.iceServers || []).length, fout: d.fout ? `${d.fout} (vorm Key ID goed: ${d.idVormGoed}, vorm geheime code goed: ${d.codeVormGoed})` : '' })).catch(() => ({ n: 0, fout: 'geen antwoord' }));
        [a, b] = await Promise.all([open(browser, 'Armin', turn.n > 0), open(browser, 'Faro', turn.n > 0)]);
        const ver = (p) => wacht(p, () => chatNet && chatNet.lijnen.some((l) => l.open), 20000);
        const va = await ver(a), vb = await ver(b);
        meld('Chat: verbinding met de servers', va && vb, await a.evaluate(() => chatNet.lijnen.map((l) => l.url + ' ' + l.open).join(', ')));
        for (const p of [a, b]) await p.evaluate(() => homePagina('chat'));
        await a.evaluate(() => { document.getElementById('chatTyp').value = 'Test hallo'; chatStuur(); });
        meld('Chat: bericht komt aan', await wacht(b, () => /Test hallo/.test(document.getElementById('chatLijst').innerText)));
        meld('Bellen: tussenserver voor 4G ingesteld', turn.n > 0, turn.n + ' servers ' + turn.fout);
        await a.waitForTimeout(3000);
        await a.evaluate(() => belStart());
        const gaat = await wacht(b, () => bel && bel.staat === 'gaat', 15000); meld('Bellen: gaat over', gaat);
        if (gaat) { await b.evaluate(() => belOpnemen());
          const pr = await wacht(a, () => bel && bel.staat === 'praten', 25000) && await wacht(b, () => bel && bel.staat === 'praten', 5000);
          await a.waitForTimeout(6000);
          const by = pr ? await b.evaluate(async () => { let n = 0; (await bel.pc.getStats()).forEach((r) => { if (r.type === 'inbound-rtp') n += r.bytesReceived || 0; }); return n; }) : 0;
          meld('Bellen: gesprek met geluid' + (turn.n ? ' via tussenserver' : ' op hetzelfde netwerk'), pr && by > 0, by + ' bytes geluid; ' + (await tekst(a, '#belStatus'))); }
        await a.evaluate(() => belOphangen());
        for (const p of [a, b]) await p.evaluate(() => homePagina('tekenen'));
        await a.waitForTimeout(4000); await a.evaluate(() => tkIkTeken());
        meld('Tekenen & raden: ander ziet de ronde', await wacht(b, () => !!tk.ronde));
        const w = await a.evaluate(() => tk.ronde.woord); await b.evaluate((x) => { document.getElementById('tkRaadIn').value = x; tkRaad(); }, w);
        meld('Tekenen & raden: goed geraden', await wacht(b, () => !!(tk.ronde && tk.ronde.klaar)));
        await a.evaluate(() => homePagina('samen'));
        await wacht(a, () => /^\d{4}$/.test(document.getElementById('homeMijnCode').textContent.trim()), 15000);
        const code = await a.evaluate(() => document.getElementById('homeMijnCode').textContent.trim());
        await b.evaluate((c) => { homePagina('samen'); document.getElementById('homeSpelCode').value = c; pfOnlineVanStart(false); }, code);
        meld('Samen spelen: beide in het spel', await wacht(a, () => pfRunning, 20000) && await wacht(b, () => pfRunning, 5000), 'code ' + code);
        for (const p of [a, b]) if (p.fouten.length) meld('Samen: foutmelding in de app', false, [...new Set(p.fouten)].join(' / '));
      } catch (e) { meld('Samen (2 telefoons)', false, 'test liep vast: ' + e.message); }
    })(),
  ]);
  await browser.close();
  const goed = uitslag.filter((r) => r.startsWith('✅')).length;
  const kop = goed + ' van ' + uitslag.length + ' goed';
  console.log('::notice title=' + kop + '::' + uitslag.join('\n').replace(/%/g, '%25').replace(/\r/g, '').replace(/\n/g, '%0A'));
  if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, '## ' + kop + '\n\n' + uitslag.join('\n\n') + '\n');
  process.exit(uitslag.some((r) => r.startsWith('❌')) ? 1 : 0);
})();
