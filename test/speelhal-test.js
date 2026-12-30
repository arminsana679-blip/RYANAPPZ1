// Opent elk spel van de Speelhal met echt internet, in de echte speler, en kijkt of het spel laadt.
const fs=require('fs'),path=require('path'),{chromium}=require('playwright'),{kan}=require('../api/web.js');
(async()=>{
  const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']}),site='https://ryanappz1.vercel.app/';let fout=0;
  const c=await b.newContext({viewport:{width:1280,height:800}});
  const app=x=>x.route(site+'**',r=>{const p=path.join(__dirname,'..',new URL(r.request().url()).pathname.replace(/\/$/,'/index.html'));
    fs.existsSync(p)?r.fulfill({path:p}):r.fulfill({status:404,body:''});});
  await app(c);
  const p=await c.newPage();await p.goto(site,{waitUntil:'domcontentloaded'});await p.waitForTimeout(2000);await p.evaluate(()=>speelhalOpen());
  const lijst=await p.locator('#shLijst [data-u]').evaluateAll(l=>l.map(x=>x.dataset.u));
  await Promise.all(lijst.map(async u=>{
    const q=await c.newPage();let uit='';
    try{
      await q.goto(site,{waitUntil:'domcontentloaded'});await q.waitForTimeout(1500);await q.evaluate(()=>speelhalOpen());
      await q.locator('#shLijst [data-u="'+u+'"]').first().click();await q.waitForTimeout(12000);
      const f=await (await q.$('#shVak iframe')).contentFrame();
      const i=await f.evaluate(()=>({canvas:document.querySelectorAll('canvas').length,delen:document.querySelectorAll('body *').length,tekst:(document.body.innerText||'').replace(/\s+/g,' ').slice(0,90)}));
      const goed=/^https/.test(f.url())&&(i.canvas||i.delen>15);if(!goed)fout++;
      uit=(goed?'OK ':'FOUT ')+u+' '+JSON.stringify(i)+' app nog open: '+q.url().startsWith(site);
    }catch(e){fout++;uit='FOUT '+u+' '+e.message.slice(0,120);}
    console.log('PROEF',uit,'server zegt:',await kan(u));
  }));
  // CrazyGames: de speel-link van een toegevoegd spel mag in de app, een onbekend spel niet
  const cg=await Promise.all(['schoolboy-escape-runaway','smash-karts','geen-echt-spel'].map(n=>kan('https://www.crazygames.com/embed/'+n)));
  console.log('PROEF crazygames',cg.join(' '));if(cg.join()!=='true,true,false')fout++;
  // Speel twee CrazyGames-spellen zoals iemand ze toevoegt: het spel zelf moet in de app laden, zonder nieuw tabblad
  await Promise.all(['schoolboy-escape-runaway','slice-master','ragdoll-archers'].map(async n=>{
    // eigen browser-opslag per spel, anders overschrijven ze elkaars lijst
    const d=await b.newContext({viewport:{width:1280,height:800}});await app(d);const q=await d.newPage();let tabs=0;q.on('popup',()=>tabs++);
    await q.goto(site,{waitUntil:'domcontentloaded'});await q.waitForTimeout(1500);
    await q.evaluate(n=>{localStorage.setItem('la_speelhal_eigen',JSON.stringify([{n,u:'https://www.crazygames.com/game/'+n,apart:true}]));speelhalOpen();},n);
    await q.locator('#shLijst [data-u*="'+n+'"]').first().click();
    let spel=false;// eerst komt soms reclame
    for(let i=0;i<45&&!spel;i++){await q.waitForTimeout(1000);spel=q.frames().some(f=>/game-files\.crazygames\.com/.test(f.url()));}
    await q.mouse.click(640,440);await q.waitForTimeout(3000);
    const goed=spel&&!tabs&&q.url().startsWith(site);if(!goed)fout++;
    console.log('PROEF spel van crazygames',goed?'OK':'FOUT',n,'geladen:',spel,'nieuwe tabs:',tabs);
  }));
  for(const u of ['https://poki.com/','https://www.google.com/','https://en.wikipedia.org/wiki/Game'])console.log('PROEF kan',u,await kan(u));
  await b.close();process.exit(fout?1:0);
})();
