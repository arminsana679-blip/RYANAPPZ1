// 🌊 Hoogwater: samen spelen via dezelfde gratis openbare doorgeefluiken (MQTT) als de chat. Alleen spelinformatie gaat eroverheen.
const MIJN=Math.random().toString(36).slice(2,9),BROKERS=window.HOOG_BROKERS||['wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt','wss://test.mosquitto.org:8081'];
function mqttLijn(url,topic,bij,klaar,weg){
 const tekstB=t=>{const b=new TextEncoder().encode(t);return[b.length>>8,b.length&255,...b];},pak=(type,body)=>{const len=[];let x=body.length;do{let d=x%128;x=x/128|0;if(x>0)d|=128;len.push(d);}while(x>0);return new Uint8Array([type,...len,...body]);};
 const v={open:false,dicht:false};let ws,buf=new Uint8Array(0);try{ws=new WebSocket(url,'mqtt');}catch(e){setTimeout(weg,0);return v;}
 ws.binaryType='arraybuffer';ws.onopen=()=>ws.send(pak(0x10,[...tekstB('MQTT'),4,2,0,30,...tekstB('ra1h-'+Math.random().toString(36).slice(2,12))]));
 ws.onmessage=e=>{const n=new Uint8Array(e.data),b=new Uint8Array(buf.length+n.length);b.set(buf);b.set(n,buf.length);buf=b;
  while(buf.length>=2){let m=1,len=0,i=1,d;do{if(i>=buf.length)return;d=buf[i++];len+=(d&127)*m;m*=128;}while(d&128);if(buf.length<i+len)return;const type=buf[0]>>4,q=(buf[0]>>1)&3,p=buf.slice(i,i+len);buf=buf.slice(i+len);
   if(type===2){if(p[1]){ws.close();return;}ws.send(pak(0x82,[0,1,...tekstB(topic),0]));}else if(type===9){v.open=true;v.ping=setInterval(()=>{try{ws.send(new Uint8Array([0xC0,0]));}catch(_){}},20000);klaar();}
   else if(type===3){const s=2+((p[0]<<8)|p[1])+(q?2:0);let o=null;try{o=JSON.parse(new TextDecoder().decode(p.slice(s)));}catch(_){}if(o)bij(o);}}};
 ws.onclose=ws.onerror=()=>{if(v.dicht)return;v.dicht=true;v.open=false;clearInterval(v.ping);weg();};
 v.stuur=o=>{if(v.open&&ws.bufferedAmount<60000)try{ws.send(pak(0x30,[...tekstB(topic),...new TextEncoder().encode(o)]));}catch(_){}};
 v.sluit=()=>{v.dicht=true;v.open=false;clearInterval(v.ping);try{ws.send(new Uint8Array([0xE0,0]));ws.close();}catch(_){}};return v;}
let berichtNr=0;function maakLijn(code,bij,stand){const L={dicht:false,open:0,lijnen:new Set()},gezien=new Set();
 const start=(url,n)=>{if(L.dicht)return;const l=mqttLijn(url,'ryanappz1/hoog/v1/'+code,o=>{if(L.dicht||!o||typeof o!=='object'||typeof o.van!=='string'||o.van===MIJN)return;const k=o.van+':'+o.nr;if(gezien.has(k))return;gezien.add(k);if(gezien.size>3000){let i=0;for(const x of gezien){if(i++>1500)break;gezien.delete(x);}}try{bij(o);}catch(e){console.warn('hoog-bericht',e);}},
  ()=>{L.open++;l.telt=1;stand();},()=>{L.lijnen.delete(l);if(l.telt)L.open--;stand();setTimeout(()=>start(url,n+1),min(15000,2000*(n+1)));});L.lijnen.add(l);};
 BROKERS.forEach(u=>start(u,0));L.stuur=o=>{const t=JSON.stringify({...o,van:MIJN,nr:++berichtNr});L.lijnen.forEach(l=>l.stuur&&l.stuur(t));};L.sluit=()=>{L.dicht=true;L.lijnen.forEach(l=>l.sluit&&l.sluit());};return L;}
