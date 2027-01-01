// Controleert met echt internet de adressen van 🍿 Films kijken (tv-kijken.js):
// bestaat de pagina nog, en mag een site met hoe:'app' nog steeds in de app staan?
// LIVE = adres van de echte app: dan vragen we het aan de dienst zoals hij op Vercel draait
const LIVE=process.env.LIVE,kanaal=LIVE?(k,q,m)=>fetch(LIVE+'/api/kanaal?k='+k+'&m='+m+'&q='+encodeURIComponent(q)).then(r=>r.json()):require('../api/kanaal.js').kanaal;
const fs=require('fs'),path=require('path'),{chromium}=require('playwright');
const {ZENDERS,zenderFilter}=new Function(fs.readFileSync(path.join(__dirname,'../tv-kijken.js'),'utf8')+';return {ZENDERS,zenderFilter};')();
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
  regels.push(...await Promise.all(ZENDERS.flatMap(g=>g.items).filter(z=>z.c).map(async(z,i)=>{
    await new Promise(r=>setTimeout(r,i*400));
    const d=await kanaal(z.c,z.q,z.m).catch(e=>({videos:[],fout:e.message})),l=zenderFilter(d.videos,z);
    const raak=!z.f||l.some(x=>new RegExp(z.f,'i').test(x.titel)),ok=l.length>0&&raak;if(!ok)fout++;
    return (ok?'✅ ':'❌ ')+z.n+' | '+l.length+' van '+((l[0]||{}).kanaal||d.fout)+' | '+l.slice(0,3).map(x=>x.duur+' '+x.titel.slice(0,45)).join(' ; ');
  })));
  await b.close();console.log(regels.join('\n'));
for(let i=0;i<regels.length;i+=12)console.log('::notice title=Films::'+regels.slice(i,i+12).join('\n').replace(/%/g,'%25').replace(/\n/g,'%0A'));
  process.exit(fout?1:0);
})();
