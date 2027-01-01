// Controleert met echt internet de adressen van 📺 TV kijken (tv-kijken.js):
// bestaat de pagina nog, en mag een site met hoe:'app' nog steeds in de app staan?
// LIVE = adres van de echte app: dan vragen we het aan de dienst zoals hij op Vercel draait
const LIVE=process.env.LIVE,nuLive=LIVE?k=>fetch(LIVE+'/api/live?k='+k).then(r=>r.json()):require('../api/live.js').nuLive;
const fs=require('fs'),path=require('path'),{chromium}=require('playwright');
const ZENDERS=new Function(fs.readFileSync(path.join(__dirname,'../tv-kijken.js'),'utf8')+';return ZENDERS;')();
const raam=require('http').createServer((a,r)=>{r.setHeader('content-type','text/html');r.end('<iframe width=1200 height=700 allow="autoplay; fullscreen; encrypted-media" src="'+decodeURIComponent(a.url.slice(2)).replace(/"/g,'')+'"></iframe>');}).listen(8080);
(async()=>{
  const b=await chromium.launch({channel:'chrome',args:['--autoplay-policy=no-user-gesture-required']}).catch(()=>chromium.launch());
  const c=await b.newContext({locale:'nl-NL',timezoneId:'Europe/Amsterdam'});
  const regels=[];let fout=0;
  for(const z of ZENDERS.flatMap(g=>g.items).filter(z=>z.u)){
    const p=await c.newPage();let ok=false,uit='';
    try{
      const r=await p.goto(z.u,{timeout:30000,waitUntil:'domcontentloaded'}),h=r.headers();
      const dicht=!!h['x-frame-options']||/frame-ancestors/.test(h['content-security-policy']||'');
      ok=r.status()<400&&!(z.hoe==='app'&&dicht);uit=r.status()+' '+p.url()+(dicht?' [niet in app]':' [mag in app]')+' '+(await p.title()).slice(0,50);
    }catch(e){uit=e.message.split('\n')[0];}
    if(ok&&z.speelt){ // echt in een ander venster zetten en kijken of het beeld loopt
      await p.goto('http://localhost:8080/?'+encodeURIComponent(z.u)).catch(()=>{});await p.waitForTimeout(14000);let t=0;
      for(const f of p.frames())t=Math.max(t,await f.evaluate(()=>Math.max(0,...[...document.querySelectorAll('video')].map(v=>v.videoWidth?v.currentTime:0))).catch(()=>0));
      uit+=t>0?' ▶️ speelt':' ⏸️ speelt niet vanzelf';
    }
    await p.close();if(!ok)fout++;regels.push((ok?'✅ ':'❌ ')+z.n+' | '+uit);
  }
  for(const z of ZENDERS.flatMap(g=>g.items).filter(z=>z.c)){
    const d=await nuLive(z.c).catch(e=>({fout:e.message}));regels.push((d.id?'✅ ':'⚠️ ')+z.n+' | '+JSON.stringify(d).slice(0,110));
  }
  await b.close();console.log(regels.join('\n'));
  console.log('::notice title=TV-adressen::'+regels.join('\n').replace(/%/g,'%25').replace(/\n/g,'%0A'));
  process.exit(fout?1:0);
})();
