// Opent elk spel van de Speelhal met echt internet, in de echte speler, en kijkt of het spel laadt.
const fs=require('fs'),path=require('path'),{chromium}=require('playwright'),web=require('../api/web.js'),{kan}=web;
(async()=>{
  const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']}),site='https://ryanappz1.vercel.app/';let fout=0;
  const c=await b.newContext({viewport:{width:1280,height:800}});
  const app=x=>x.route(site+'**',r=>{const p=path.join(__dirname,'..',new URL(r.request().url()).pathname.replace(/\/$/,'/index.html'));
    fs.existsSync(p)?r.fulfill({path:p}):r.fulfill({status:404,body:''});});
  await app(c);
  const p=await c.newPage();await p.goto(site,{waitUntil:'domcontentloaded'});await p.waitForTimeout(2000);
  const spellen=await p.evaluate(()=>speelhalOpen.proef.spellen.filter(s=>!s.echt).map(s=>({u:s.u,foto:s.foto}))),lijst=spellen.map(s=>s.u);
  for(const {foto:f} of spellen)if(!/^https:/.test(f)&&!fs.existsSync(path.join(__dirname,'..',f))){fout++;console.log('PROEF FOUT foto mist',f);}
  // Zes tegelijk, anders wordt de computer te traag
  const rij=[...new Set(lijst)];await Promise.all(Array.from({length:6},async()=>{while(rij.length){
    const u=rij.shift(),q=await c.newPage();let uit='';
    try{
      await q.goto(site,{waitUntil:'domcontentloaded'});await q.waitForTimeout(1500);await q.evaluate(()=>speelhalOpen());
      await q.evaluate(u=>speelhalOpen.proef.speel(speelhalOpen.proef.spellen.find(s=>s.u===u)),u);await q.waitForTimeout(12000);
      const f=await (await q.$('#shVak iframe')).contentFrame();
      const i=await f.evaluate(()=>({geluidMag:document.featurePolicy?document.featurePolicy.allowsFeature('autoplay'):null,canvas:document.querySelectorAll('canvas').length,delen:document.querySelectorAll('body *').length,tekst:(document.body.innerText||'').replace(/\s+/g,' ').slice(0,90)}));
      const goed=/^https/.test(f.url())&&i.geluidMag!==false&&(i.canvas||i.delen>15);if(!goed)fout++;
      uit=(goed?'OK ':'FOUT ')+u+' '+JSON.stringify(i)+' app nog open: '+q.url().startsWith(site);
    }catch(e){fout++;uit='FOUT '+u+' '+e.message.slice(0,120);}
    console.log('PROEF',uit,'server zegt:',await kan(u));await q.close().catch(()=>{});
  }}));
  // CrazyGames: de speel-link van een toegevoegd spel mag in de app, een onbekend spel niet
  const cg=await Promise.all(['schoolboy-escape-runaway','smash-karts','geen-echt-spel'].map(n=>kan('https://www.crazygames.com/embed/'+n)));
  console.log('PROEF crazygames',cg.join(' '));if(cg.join()!=='true,true,false')fout++;
  // Speel twee CrazyGames-spellen zoals iemand ze toevoegt: het spel zelf moet in de app laden, zonder nieuw tabblad
  await Promise.all(['schoolboy-escape-runaway','slice-master','ragdoll-archers'].map(async n=>{
    // eigen browser-opslag per spel, anders overschrijven ze elkaars lijst
    const d=await b.newContext({viewport:{width:1280,height:800}});await app(d);const q=await d.newPage();let tabs=0;q.on('popup',()=>tabs++);
    await q.goto(site,{waitUntil:'domcontentloaded'});await q.waitForTimeout(1500);
    await q.evaluate(n=>{localStorage.setItem('la_speelhal_profielen',JSON.stringify({actief:'proef@voorbeeld.nl',lijst:{'proef@voorbeeld.nl':{naam:'Proef'}}}));localStorage.setItem('la_speelhal_eigen__proef@voorbeeld.nl',JSON.stringify([{n,u:'https://www.crazygames.com/game/'+n,apart:true}]));speelhalOpen();},n);await q.click('#shIk');
    await q.locator('#shLijst [data-u*="'+n+'"]').first().click();
    let spel=false;// eerst komt soms reclame
    for(let i=0;i<45&&!spel;i++){await q.waitForTimeout(1000);spel=q.frames().some(f=>/game-files\.crazygames\.com/.test(f.url()));}
    await q.mouse.click(640,440);await q.waitForTimeout(3000);
    const goed=spel&&!tabs&&q.url().startsWith(site);if(!goed)fout++;
    console.log('PROEF spel van crazygames',goed?'OK':'FOUT',n,'geladen:',spel,'nieuwe tabs:',tabs);
  }));
  // De spellenlijst van CrazyGames moet leesbaar blijven, en zoeken moet het echte spel bovenaan zetten
  const {leesBlad,zoekIn}=require('../api/games.js'),blad=leesBlad(await fetch('https://www.crazygames.com/sitemap/games/8',{headers:{'User-Agent':'Mozilla/5.0 Chrome/126.0'}}).then(r=>r.text()));
  if(blad.length<50||zoekIn([...blad,['schoolboy-escape-runaway','Schoolboy Escape: Runaway']],'schoolboy Escape. runaway')[0][1]!=='schoolboy-escape-runaway')fout++;console.log('PROEF spellenlijst',blad.length,JSON.stringify(blad.slice(0,3)));
  const foto=async u=>{let uit;await web({query:{kan:u,foto:'1'}},{setHeader(){},status(){return this;},json(x){uit=x;}});return uit;};
  for(const u of ['https://www.crazygames.com/embed/slice-master','https://poki.com/nl/g/subway-surfers','https://scratch.mit.edu/projects/60917032/embed'])console.log('PROEF foto',u,JSON.stringify(await foto(u)));
  for(const u of ['https://poki.com/','https://www.google.com/','https://en.wikipedia.org/wiki/Game'])console.log('PROEF kan',u,await kan(u));
  await b.close();process.exit(fout?1:0);
})();
