// 👤 Accounts op dit apparaat: met je e-mail of als gast.
// Iedereen heeft eigen gegevens: bij het wisselen gaan alle gegevens van de een in een eigen vakje (la_acc_d_<id>) en komen die van de ander terug.
// Het wisselen gebeurt bij het laden, vóór de rest van de app, zodat niets door elkaar loopt. Alles blijft op dit apparaat.
// la_acc_actief = nieuw (nog nooit ingelogd) | oud (gegevens van vóór de e-mail-login) | gast | m_<id>
(function(){
  const P='la_acc_',ACT=P+'actief',LIJST=P+'lijst',VAK=P+'d_',GAST='Gast',DB='ryanappz1_achtergronden';
  const ls=localStorage,lees=(k,x)=>{try{return JSON.parse(ls.getItem(k))||x;}catch(e){return x;}};
  const schoon=n=>String(n||'').replace(/[^\w-]/g,'_').slice(0,30);
  const alles=()=>{const o={};for(let i=0;i<ls.length;i++){const k=ls.key(i);if(!k.startsWith(P))o[k]=ls.getItem(k);}return o;};
  const actief=()=>ls.getItem(ACT)||'';
  const lijst=()=>lees(LIJST,{});
  // Namen van vroeger (Armin, Faro, eigen naam) waar nog gegevens van zijn
  function namen(d){
    const uit=new Set();
    for(const k in d){const m=k.match(/^la_(?:muziek_fav|muziek_playlists|video_fav)_(?!per_)(.+)$/);if(m&&!/^(\[\]|\{\}|null|)$/.test(d[k]))uit.add(m[1]);}
    if(d.la_actieve_gebruiker)uit.add(schoon(d.la_actieve_gebruiker));
    uit.delete(GAST);return [...uit];
  }
  const hernoem=(d,van,naar)=>{const o={};for(const k in d)o[van&&k.endsWith('_'+van)?k.slice(0,-van.length)+naar:k]=d[k];return o;};
  function splits(d,naam,id){ // alles van deze naam gaat mee, wat van een ander is blijft liggen
    const ander=namen(d).filter(n=>n!==naam),mee={},rest={};
    for(const k in d)(ander.some(n=>k.endsWith('_'+n))?rest:mee)[k]=d[k];
    const o=hernoem(mee,naam,id);if(!o.la_chat_naam)o.la_chat_naam=naam;
    return [o,rest];
  }
  function wissel(w){
    const act=actief(),hier=alles(),voor={};for(let i=0;i<ls.length;i++){const k=ls.key(i);voor[k]=ls.getItem(k);}
    const gast=w.naar==='gast',wie=gast?GAST:w.naar,slot=ls.getItem(VAK+w.naar);
    let nieuw={},bewaar=act==='gast'||act==='nieuw'||!act?null:hier,oudVak;
    if(act===w.naar&&!gast)return;
    if(slot&&!gast)nieuw=JSON.parse(slot);
    else if(act==='nieuw')nieuw=hernoem(hier,GAST,wie);
    else if(w.neem&&!gast){const bron=act==='oud'?hier:lees(VAK+'oud',{}),s=splits(bron,w.neem,wie);nieuw=s[0];oudVak=Object.keys(s[1]).length?s[1]:null;if(act==='oud')bewaar=null;}
    else nieuw={la_acht_vak:wie};
    nieuw.la_actieve_gebruiker=wie;if(gast)nieuw.la_acht_vak=GAST;
    if(!nieuw.la_chat_naam||nieuw.la_chat_naam===GAST)nieuw.la_chat_naam=gast?GAST:'Speler '+(100+Math.floor(Math.random()*900));
    if(w.land)nieuw.la_land=w.land;
    if(w.groep&&!nieuw.la_familie)nieuw.la_chat_groep=w.groep;
    try{
      Object.keys(hier).forEach(k=>ls.removeItem(k));ls.removeItem(VAK+w.naar);
      if(bewaar)ls.setItem(VAK+act,JSON.stringify(bewaar));
      if(oudVak)ls.setItem(VAK+'oud',JSON.stringify(oudVak));else if(oudVak===null)ls.removeItem(VAK+'oud');
      for(const k in nieuw)ls.setItem(k,nieuw[k]);
      if(!gast){const l=lijst();l[w.naar]={mail:w.mail};ls.setItem(LIJST,JSON.stringify(l));}
      ls.setItem(ACT,w.naar);
    }catch(e){ // opslag vol: alles terugzetten zoals het was
      ls.clear();for(const k in voor)ls.setItem(k,voor[k]);
      try{sessionStorage.removeItem('la_na_familie');sessionStorage.setItem('la_acc_fout','1');}catch(x){}
      return;
    }
    if(act==='gast')try{indexedDB.deleteDatabase(DB+'_'+GAST);}catch(e){}
  }
  try{
    if(!actief())ls.setItem(ACT,ls.getItem('la_actieve_gebruiker')?'oud':'nieuw');
    const q=sessionStorage.getItem('la_wissel');
    if(q){sessionStorage.removeItem('la_wissel');wissel(JSON.parse(q));}
    // een gast bewaart niets: app dicht geweest = leeg beginnen
    else if(actief()==='gast'&&!sessionStorage.getItem('la_gast'))wissel({naar:'gast'});
    if(actief()==='gast')sessionStorage.setItem('la_gast','1');
  }catch(e){}
  // in een ander tabblad is iemand anders ingelogd: hier ook opnieuw beginnen
  addEventListener('storage',e=>{if(e.key===ACT&&e.newValue!==e.oldValue)location.reload();});
  window.account={
    actief,gast:()=>actief()==='gast',
    mail:()=>(lijst()[actief()]||{}).mail||'',
    fotoDb:()=>{const v=ls.getItem('la_acht_vak');return DB+(v?'_'+v:'');},
    id:async mail=>{const b=new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode('ryanappz1|'+mail)));return 'm_'+[...b.slice(0,10)].map(x=>x.toString(16).padStart(2,'0')).join('');},
    kent:id=>actief()===id||!!ls.getItem(VAK+id),
    land:id=>{if(actief()===id)return ls.getItem('la_land')||'';return lees(VAK+id,{}).la_land||'';},
    oudeNamen:()=>namen(actief()==='oud'?alles():lees(VAK+'oud',{})),
    // naar: 'gast' of id; daarna opnieuw laden en meteen de app in
    ga:w=>{let g='';try{g=sessionStorage.getItem('la_uitnodiging')||'';sessionStorage.removeItem('la_uitnodiging');}catch(e){}
      if(g)w.groep=g;sessionStorage.setItem('la_wissel',JSON.stringify(w));sessionStorage.setItem('la_na_familie','1');location.reload();}
  };
})();
