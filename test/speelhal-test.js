// Opent elk spel van de Speelhal met echt internet, in de echte speler, en kijkt of het spel laadt.
const fs=require('fs'),path=require('path'),{chromium}=require('playwright'),{kan}=require('../api/web.js');
(async()=>{
  const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']}),site='https://ryanappz1.vercel.app/';let fout=0;
  const c=await b.newContext({viewport:{width:1280,height:800}});
  await c.route(site+'**',r=>{const p=path.join(__dirname,'..',new URL(r.request().url()).pathname.replace(/\/$/,'/index.html'));
    fs.existsSync(p)?r.fulfill({path:p}):r.fulfill({status:404,body:''});});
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
  for(const u of ['https://poki.com/','https://www.google.com/','https://en.wikipedia.org/wiki/Game'])console.log('PROEF kan',u,await kan(u));
  await b.close();process.exit(fout?1:0);
})();
