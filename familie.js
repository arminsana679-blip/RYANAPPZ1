// 🔑 Familiewoord: alleen apparaten met hetzelfde geheime woord zitten samen in de familiegroep.
// Het woord staat nooit in de code en gaat nooit over internet; alleen wat eruit berekend is blijft op dit apparaat (la_familie).
// Alles wat over de gratis, openbare MQTT-servers gaat (chat, bellen, tekenen, muziek, bieb, tv) wordt met slotMaak op slot gezet.
(function(){
  const TEK='ABCDEFGHJKLMNPQRSTUVWXYZ23456789',enc=new TextEncoder(),dec=new TextDecoder();
  const code=b=>[...b].map(x=>TEK[x%32]).join('');
  const naar64=b=>{let s='';for(const x of b)s+=String.fromCharCode(x);return btoa(s);};
  const van64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
  async function rek(tekst,zout,keer,bits){
    const k=await crypto.subtle.importKey('raw',enc.encode(tekst),'PBKDF2',false,['deriveBits']);
    return new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:enc.encode(zout),iterations:keer},k,bits));
  }
  const netjes=w=>String(w||'').normalize('NFC').trim().toLowerCase().replace(/\s+/g,' ');
  // Geeft uitleg terug als het woord te makkelijk te raden is, anders ''
  window.familieTeMakkelijk=w=>{
    const t=netjes(w),over=t.replace(/armin|faro|sana|ryan(appz1?)?|mikael|familie|1234|2580/g,'').replace(/[^\p{L}\p{N}]/gu,'');
    if(t.length<10)return 'Maak het langer: minstens 10 letters. Bijvoorbeeld drie woorden achter elkaar.';
    if(new Set(over).size<5)return 'Dit is te makkelijk te raden. Kies andere woorden, niet jullie namen.';
    return '';
  };
  window.familieZet=async w=>{localStorage.setItem('la_familie',code(await rek(netjes(w),'ryanappz1-familie-1',600000,96)));};
  window.familieIs=()=>/^[A-Z2-9]{12}$/.test(localStorage.getItem('la_familie')||'');
  // Zonder familiewoord heeft elk apparaat een eigen, geheime groep
  window.familieGroep=()=>{
    if(window.familieIs())return localStorage.getItem('la_familie');
    let l=localStorage.getItem('la_familie_los')||'';
    if(!/^[A-Z2-9]{12}$/.test(l)){l=code(crypto.getRandomValues(new Uint8Array(12)));localStorage.setItem('la_familie_los',l);}
    return l;
  };
  // Slot voor een groep: geheim adres + sleutel, allebei berekend uit de groepscode. Spelcodes van 4 cijfers blijven open.
  const sloten={};
  window.slotMaak=topic=>{
    const d=topic.match(/^(ryanappz1\/[a-z]+\/v\d+)\/([A-Z0-9]{6,12})(\/.*)?$/);
    if(!d)return Promise.resolve({topic,dicht:async o=>enc.encode(JSON.stringify(o)),open:async b=>JSON.parse(dec.decode(b))});
    return sloten[d[2]+d[1]+(d[3]||'')]||(sloten[d[2]+d[1]+(d[3]||'')]=(async()=>{
      const r=await rek(d[2],'ryanappz1-slot-1',200000,384),sleutel=await crypto.subtle.importKey('raw',r.slice(0,32),'AES-GCM',false,['encrypt','decrypt']);
      const t=d[1].replace(/v\d+$/,'slot1')+'/'+code(r.slice(32,48))+(d[3]||''),bij=enc.encode(t);
      return {topic:t,
        dicht:async o=>{const iv=crypto.getRandomValues(new Uint8Array(12));
          const c=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:bij},sleutel,enc.encode(JSON.stringify(o))));return enc.encode(JSON.stringify({i:naar64(iv),c:naar64(c)}));},
        open:async b=>{const m=JSON.parse(dec.decode(b));
          return JSON.parse(dec.decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:van64(m.i),additionalData:bij},sleutel,van64(m.c))));}};
    })());
  };
})();
