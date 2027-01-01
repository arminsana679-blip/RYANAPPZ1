// Controleert met echt internet de adressen van 📺 TV kijken (tv-kijken.js):
// bestaat de pagina nog, en mag een site met hoe:'app' nog steeds in de app staan?
const fs=require('fs'),path=require('path'),{chromium}=require('playwright');
const ZENDERS=new Function(fs.readFileSync(path.join(__dirname,'../tv-kijken.js'),'utf8')+';return ZENDERS;')();
(async()=>{
  const b=await chromium.launch({channel:'chrome'}).catch(()=>chromium.launch());
  const c=await b.newContext({locale:'nl-NL',timezoneId:'Europe/Amsterdam'});
  const regels=[];let fout=0;
  for(const z of ZENDERS.flatMap(g=>g.items).filter(z=>z.u)){
    const p=await c.newPage();let ok=false,uit='';
    try{
      const r=await p.goto(z.u,{timeout:30000,waitUntil:'domcontentloaded'}),h=r.headers();
      const dicht=!!h['x-frame-options']||/frame-ancestors/.test(h['content-security-policy']||'');
      ok=r.status()<400&&!(z.hoe==='app'&&dicht);uit=r.status()+' '+p.url()+(dicht?' [niet in app]':' [mag in app]')+' '+(await p.title()).slice(0,50);
    }catch(e){uit=e.message.split('\n')[0];}
    await p.close();if(!ok)fout++;regels.push((ok?'✅ ':'❌ ')+z.n+' | '+uit);
  }
  await b.close();console.log(regels.join('\n'));
  console.log('::notice title=TV-adressen::'+regels.join('\n').replace(/%/g,'%25').replace(/\n/g,'%0A'));
  process.exit(fout?1:0);
})();
