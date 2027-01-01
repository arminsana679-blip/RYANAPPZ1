// 💳 Pasjes: klantenkaarten en andere pasjes met een barcode of QR-code, net als in Wallet.
// Alles blijft op dit apparaat (localStorage la_pasjes_<gebruiker>). Geen bankpassen.
(function(){
  const KLEUREN=['#0a84ff','#16a34a','#dc2626','#f97316','#eab308','#8b3fd9','#db2777','#0f766e','#334155'];
  const WINKELS=[['Albert Heijn','#0284c7'],['Bibliotheek','#f97316'],['Kruidvat','#dc2626'],['Etos','#0f766e'],['HEMA','#b91c1c'],['IKEA','#1d4ed8'],['Jumbo','#ca8a04'],['Sportclub','#16a34a'],['Zwembad','#0891b2']];
  // soort -> naam voor mensen, en of het een vierkante (2D) code is
  const SOORTEN={ean13:'Barcode (EAN-13)',ean8:'Barcode (EAN-8)',upca:'Barcode (UPC-A)',code128:'Barcode (Code 128)',code39:'Barcode (Code 39)',code93:'Barcode (Code 93)',itf:'Barcode (ITF)',codabar:'Barcode (Codabar)',qr:'QR-code',pdf417:'PDF417',aztec:'Aztec',datamatrix:'Data Matrix'};
  const VIERKANT={qr:1,aztec:1,datamatrix:1};
  const VAN_BROWSER={ean_13:'ean13',ean_8:'ean8',upc_a:'upca',code_128:'code128',code_39:'code39',code_93:'code93',itf:'itf',codabar:'codabar',qr_code:'qr',pdf417:'pdf417',aztec:'aztec',data_matrix:'datamatrix'};
  const VAN_ZXING=['EAN13','EAN8','UPCA','Code128','Code39','Code93','ITF','Codabar','QRCode','PDF417','Aztec','DataMatrix'];
  const zxSoort=f=>{const k=String(f).toLowerCase().replace(/[^a-z0-9]/g,'');return k==='qrcode'?'qr':SOORTEN[k]?k:/^code39/.test(k)?'code39':/^itf/.test(k)?'itf':'qr';};
  const BASIS=(document.currentScript&&document.currentScript.src||'').replace(/[^/]*$/,'')||'pasjes/';
  let nieuw=null,open=null,weg=false,slot=null;
  const cam={stream:null,timer:null,nr:0};

  const esc=t=>String(t==null?'':t).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
  const el=id=>document.getElementById(id);
  const wie=()=>String(localStorage.getItem('la_actieve_gebruiker')||'Armin').replace(/[^\w-]/g,'_').slice(0,30)||'Armin';
  function lijst(){try{const l=JSON.parse(localStorage.getItem('la_pasjes_'+wie())||'[]');return Array.isArray(l)?l:[];}catch(e){return [];}}
  function bewaar(l){try{localStorage.setItem('la_pasjes_'+wie(),JSON.stringify(l));return true;}catch(e){showToast('😕 Bewaren lukt niet: het geheugen van je browser is vol');return false;}}
  function script(naam,klaar){return new Promise((ok,nee)=>{if(window[klaar])return ok();const s=document.createElement('script');s.src=BASIS+naam;s.onload=()=>window[klaar]?ok():nee(new Error(naam));s.onerror=()=>{s.remove();nee(new Error(naam));};document.head.appendChild(s);});}

  // 💥 De pas uit Knal Arena: het spel (arena.html) zet hem klaar en houdt hem bij, wij laten hem alleen zien.
  const KNAL=/^https:\/\/ryanappz1\.vercel\.app\/arena\.html\?pas=([\w-]+)$/;
  const knalSleutel=()=>'la_wallet_knal_'+(localStorage.getItem('la_actieve_gebruiker')||'Armin');
  function knalPas(){if(typeof arenaOpen!=='function')return null; // spel staat niet meer in de app
    try{const k=JSON.parse(localStorage.getItem(knalSleutel())||'null');if(!k||!KNAL.test(k.code))return null;
    return {id:'knal',knal:true,soort:'qr',code:k.code,naam:'Knal Arena',speler:String(k.naam||'').slice(0,30),held:String(k.held||'').slice(0,30),rang:String(k.rang||'').slice(0,30),bekers:Math.max(0,Math.round(+k.bekers)||0),
      kleur:/^#[0-9a-f]{6}$/i.test(k.kleur)?k.kleur:'#ff6b57',plaatje:/^data:image\/png;base64,[\w+/=]+$/.test(k.plaatje)?k.plaatje:''};}catch(e){return null;}}
  const vind=id=>id==='knal'?knalPas():lijst().find(x=>x.id===id);

  // ---- code tekenen ----
  function eanOk(c){if(!/^(\d{8}|\d{12}|\d{13})$/.test(c))return false;let t=0;const n=c.length;for(let i=0;i<n-1;i++)t+=+c[i]*((n-1-i)%2?3:1);return (10-t%10)%10===+c[n-1];}
  function soortVoor(code){return eanOk(code)?(code.length===13?'ean13':code.length===8?'ean8':'upca'):/^[\x20-\x7e]{1,40}$/.test(code)?'code128':'qr';}
  function svg(soort,code){
    const P=window.PasCode,o={text:code,scale:2,paddingwidth:0,paddingheight:0,includetext:false};
    if(soort==='codabar'){if(!/^[A-D].*[A-D]$/i.test(code))o.text='A'+code+'A';o.text=o.text.toUpperCase();return P.rationalizedCodabar(o,P.drawingSVG());}
    if(soort==='code93')o.includecheck=true;
    const maak={ean13:P.ean13,ean8:P.ean8,upca:P.upca,code128:P.code128,code39:P.code39,code93:P.code93,itf:P.interleaved2of5,qr:P.qrcode,pdf417:P.pdf417,aztec:P.azteccode,datamatrix:P.datamatrix}[soort]||P.code128;
    return maak(o,P.drawingSVG());
  }
  async function teken(doel,pas){
    try{await script('code-maken.js','PasCode');}catch(e){doel.textContent='😕 De code kon niet laden. Heb je internet?';return false;}
    let s;try{s=svg(pas.soort,pas.code);}catch(e){doel.textContent='😕 Van dit nummer kan ik geen '+(SOORTEN[pas.soort]||'code')+' maken.';return false;}
    doel.className='pj-code '+(VIERKANT[pas.soort]?'vierkant':pas.soort==='pdf417'?'breed':'streep');
    doel.innerHTML=doel.classList.contains('streep')?s.replace('<svg ','<svg preserveAspectRatio="none" '):s;return true;
  }

  // ---- de pagina met de stapel pasjes ----
  function biebPassen(){try{const p=biebStaat().inst.pasjes||{},heb=lijst().map(x=>x.code);return Object.keys(p).filter(n=>!heb.includes(p[n])).map(n=>({naam:n,code:p[n]}));}catch(e){return [];}}
  function toon(){
    const d=el('pjPagina');if(!d)return;const k=knalPas(),l=lijst().concat(k||[]),b=biebPassen();
    d.innerHTML=`<div class="pj-kop"><button class="pj-knop blauw" data-pj="nieuw">＋ Pasje toevoegen</button></div>`+
      (l.length?`<div class="pj-stapel">${l.map(p=>`<button class="pj-pas" data-pj="open" data-id="${esc(p.id)}" style="--pk:${esc(p.kleur)}"><b>${esc(p.naam)}</b>${p.plaatje?`<img src="${esc(p.plaatje)}" alt="">`:`<span>${p.knal?'💥':VIERKANT[p.soort]?'▦':'▮▯▮'}</span>`}</button>`).join('')}</div><div class="pj-klein">Tik op een pasje om de code te laten zien.</div>`
        :`<div class="pj-leeg"><div style="font-size:46px">💳</div><b>Nog geen pasjes</b><br>Scan je klantenkaart of bibliotheekpas. Daarna laat je hem op je telefoon zien bij de kassa.</div>`)+
      b.map((x,i)=>`<button class="pj-knop" data-pj="bieb" data-i="${i}">📚 Bibliotheekpasje van ${esc(x.naam)} erbij zetten</button>`).join('')+
      `<div class="pj-klein">Je pasjes staan alleen op dit apparaat. Bewaar je echte pas dus ook. Zet hier geen bankpas in: betalen kan niet met deze app.</div>`;
  }

  // ---- het venster ----
  function venster(html){let v=el('pjLaag');if(!v){v=document.createElement('div');v.id='pjLaag';v.innerHTML='<div id="pjVenster" role="dialog" aria-modal="true"></div>';document.body.appendChild(v);v.addEventListener('click',e=>{if(e.target===v)sluit();});v.addEventListener('click',klik);}
    v.style.display='flex';el('pjVenster').innerHTML=html;el('pjVenster').scrollTop=0;}
  function sluit(){camStop();slaapMag();open=null;nieuw=null;weg=false;const v=el('pjLaag');if(v){v.style.display='none';el('pjVenster').innerHTML='';}}
  const kop=t=>`<div class="pj-vkop"><b>${t}</b><button class="pj-x" data-pj="sluit" aria-label="Sluiten">✕</button></div>`;

  // stap 1: kiezen hoe
  function kies(melding){camStop();nieuw=null;
    venster(kop('Pasje toevoegen')+(melding?`<div class="pj-meld">${esc(melding)}</div>`:'')+
      `<button class="pj-knop blauw groot" data-pj="camera">📷 Kaart scannen</button>
       <label class="pj-knop groot">🖼️ Foto van de code kiezen<input id="pjFoto" type="file" accept="image/*" style="display:none"></label>
       <div class="pj-of">of typ het nummer dat op je pas staat</div>
       <form id="pjTypForm" style="display:flex;gap:8px"><input id="pjTyp" class="pj-in" autocomplete="off" maxlength="200" placeholder="Nummer van de pas"><button class="pj-knop blauw" style="margin:0;width:auto">Verder</button></form>
       <div id="pjTypFout" class="pj-fout"></div>`);
    el('pjTypForm').onsubmit=e=>{e.preventDefault();const c=el('pjTyp').value.trim();
      const kaal=c.replace(/[\s-]/g,'');
      if(kaal.length<3){el('pjTypFout').textContent='Typ het hele nummer.';return;}
      if(isBank(kaal)){el('pjTypFout').textContent='🛑 Dit lijkt een bankpas. Die mag hier niet in, want dat is niet veilig.';return;}
      const code=/^[\d\s-]+$/.test(c)?kaal:c;gevonden(soortVoor(code),code);};
    el('pjFoto').onchange=e=>{const f=e.target.files[0];if(f)vanFoto(f);};
  }
  function isBank(c){
    if(/^[A-Z]{2}\d{2}[A-Z]{4}\d{10}$/i.test(c))return true; // IBAN
    if(!/^(4|5[1-5]|2[2-7])\d+$/.test(c)||c.length!==16)return false;
    let t=0;for(let i=0;i<16;i++){let n=+c[i];if(i%2===0){n*=2;if(n>9)n-=9;}t+=n;}return t%10===0;}

  // ---- scannen ----
  function camStop(){cam.nr++;clearTimeout(cam.timer);if(cam.stream){cam.stream.getTracks().forEach(t=>t.stop());cam.stream=null;}}
  let lezerKlaar=null;
  async function maakLezer(){ // geeft een functie: canvas -> {soort,code} of null
    if('BarcodeDetector' in window){try{const f=(await BarcodeDetector.getSupportedFormats()).filter(x=>VAN_BROWSER[x]);
      if(f.includes('ean_13')&&f.includes('qr_code')&&f.includes('code_128')){const d=new BarcodeDetector({formats:f});
        return async c=>{const r=(await d.detect(c)).find(x=>x.rawValue);return r?{soort:VAN_BROWSER[r.format]||soortVoor(r.rawValue),code:r.rawValue}:null;};}}catch(e){}}
    await script('code-lezen.js','ZXingWASM');const Z=window.ZXingWASM;
    await Z.prepareZXingModule({overrides:{locateFile:p=>BASIS+p},fireImmediately:true});
    return async c=>{const r=(await Z.readBarcodes(c.getContext('2d').getImageData(0,0,c.width,c.height),{formats:VAN_ZXING,tryHarder:true,maxNumberOfSymbols:1})).find(x=>x.isValid&&x.text);
      return r?{soort:zxSoort(r.format),code:r.text}:null;};
  }
  function lezer(){return lezerKlaar||(lezerKlaar=maakLezer().catch(e=>{lezerKlaar=null;throw e;}));}
  async function camera(){
    camStop();const nr=cam.nr;
    venster(kop('📷 Kaart scannen')+`<div class="pj-klein" style="margin:0 0 8px">Houd de barcode of QR-code van je pas voor de camera.</div>
      <div class="pj-cam"><video id="pjVideo" playsinline muted autoplay></video><i></i></div><div id="pjCamStatus" class="pj-klein" role="status">⏳ Camera aanzetten…</div>
      <button class="pj-knop" data-pj="kies">← Anders toevoegen</button>`);
    const mis=t=>{if(nr===cam.nr)kies(t);};
    if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia)return mis('😕 De camera werkt hier niet. Kies een foto of typ het nummer.');
    let st;try{st=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'},width:{ideal:1920},height:{ideal:1080}},audio:false});}
    catch(e){return mis('😕 De camera mag niet aan of is er niet. Geef toestemming, kies een foto of typ het nummer.');}
    if(nr!==cam.nr){st.getTracks().forEach(t=>t.stop());return;}
    cam.stream=st;const v=el('pjVideo');v.srcObject=st;try{await v.play();}catch(e){}
    let lees;try{lees=await lezer();}catch(e){return mis('😕 De scanner kon niet laden. Heb je internet?');}
    if(nr!==cam.nr)return;el('pjCamStatus').textContent='🔎 Zoeken naar een code…';
    const c=document.createElement('canvas'),x=c.getContext('2d',{willReadFrequently:true});let vorige='';
    const stap=async()=>{if(nr!==cam.nr)return;
      if(v.videoWidth){const w=Math.min(1280,v.videoWidth);c.width=w;c.height=Math.round(v.videoHeight*w/v.videoWidth);x.drawImage(v,0,0,c.width,c.height);
        let r=null;try{r=await lees(c);}catch(e){}
        if(nr!==cam.nr)return;
        // pas goed als we twee keer precies hetzelfde lezen: zo komt er geen verkeerd nummer in
        if(r){const s=r.soort+r.code;if(s===vorige){try{navigator.vibrate&&navigator.vibrate(80);}catch(e){}gevonden(r.soort,r.code);return;}vorige=s;}}
      cam.timer=setTimeout(stap,120);};
    stap();
  }
  async function vanFoto(f){
    venster(kop('🖼️ Foto')+'<div class="pj-klein">🔎 Code zoeken in je foto…</div>');const nr=cam.nr,url=URL.createObjectURL(f);
    let r=null,fout='😕 Geen code gevonden in deze foto. Maak een scherpe foto van dichtbij, of typ het nummer.';
    try{const im=new Image();await new Promise((ok,nee)=>{im.onload=ok;im.onerror=nee;im.src=url;});const lees=await lezer();
      const c=document.createElement('canvas'),x=c.getContext('2d',{willReadFrequently:true}),g=Math.max(im.naturalWidth,im.naturalHeight);
      for(const m of [1600,1000,2400,600]){const s=Math.min(1,m/g);c.width=Math.max(1,Math.round(im.naturalWidth*s));c.height=Math.max(1,Math.round(im.naturalHeight*s));x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(im,0,0,c.width,c.height);r=await lees(c);if(r)break;}
    }catch(e){fout='😕 Deze foto kon ik niet lezen. Probeer een andere foto of typ het nummer.';}
    URL.revokeObjectURL(url);if(nr!==cam.nr)return;
    if(r)gevonden(r.soort,r.code);else kies(fout);
  }

  // stap 2: naam en kleur
  function gevonden(soort,code){
    camStop();
    const ka=KNAL.exec(code);if(ka&&typeof arenaOpen==='function'){sluit();arenaOpen(ka[1]);return;}
    if(soort==='upca'&&code.length===13)soort='ean13';
    const al=lijst().find(p=>p.code===code);if(al){showToast('Dit pasje heb je al');toonPas(al.id);return;}
    nieuw={soort,code,naam:'',kleur:KLEUREN[lijst().length%KLEUREN.length]};formulier();
  }
  function formulier(){
    const n=nieuw;
    venster(kop(n.id?'Pasje aanpassen':'✅ Code gevonden')+`<div class="pj-wit"><div id="pjVoorbeeld"></div><div class="pj-nr">${esc(n.code.slice(0,60))}</div></div>
      <form id="pjForm"><label class="pj-lab" for="pjNaam">Van welke winkel of club is de pas?</label><input id="pjNaam" class="pj-in" maxlength="30" autocomplete="off" placeholder="Bijv. Albert Heijn" value="${esc(n.naam)}">
      <div class="pj-chips">${WINKELS.map((w,i)=>`<button type="button" data-pj="winkel" data-i="${i}">${esc(w[0])}</button>`).join('')}</div>
      <div class="pj-lab">Kleur</div><div class="pj-kleuren" id="pjKleuren"></div><div id="pjFout" class="pj-fout"></div>
      <button class="pj-knop blauw groot">💾 Bewaren</button></form>`);
    kleuren();teken(el('pjVoorbeeld'),n);
    el('pjForm').onsubmit=e=>{e.preventDefault();n.naam=el('pjNaam').value.trim();if(!n.naam){el('pjFout').textContent='Typ eerst een naam.';el('pjNaam').focus();return;}
      const l=lijst();let id=n.id;
      if(id){const p=l.find(x=>x.id===id);if(p){p.naam=n.naam;p.kleur=n.kleur;}}
      else{id=Date.now().toString(36)+Math.random().toString(36).slice(2,6);l.push({id,naam:n.naam,kleur:n.kleur,soort:n.soort,code:n.code});}
      if(!bewaar(l))return;try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist().catch(()=>{});}catch(e2){}
      nieuw=null;toon();toonPas(id);showToast('💳 '+n.naam+' is bewaard');};
  }
  function kleuren(){const k=el('pjKleuren');if(!k)return;const alle=KLEUREN.includes(nieuw.kleur)?KLEUREN:[nieuw.kleur].concat(KLEUREN);k.innerHTML=alle.map((c,i)=>`<button type="button" data-pj="kleur" data-k="${esc(c)}" aria-label="Kleur ${i+1}" class="${c===nieuw.kleur?'aan':''}" style="background:${esc(c)}"></button>`).join('');}

  // ---- pasje laten zien bij de kassa ----
  function toonPas(id){
    const p=vind(id);if(!p)return sluit();camStop();open=id;weg=false;
    venster(`<div class="pj-kaart" style="--pk:${esc(p.kleur)}">${kop(esc(p.naam))}${p.knal?`<div class="pj-speler">${p.plaatje?`<img src="${esc(p.plaatje)}" alt="">`:''}<div><b>${esc(p.speler)}</b><br>${esc([p.held,p.rang].filter(Boolean).join(' · '))}<br>🏆 ${p.bekers} bekers</div></div>`:''}<div class="pj-wit groot"><div id="pjCode"></div>${p.knal?'':`<div class="pj-nr">${esc(p.code.slice(0,80))}</div>`}</div></div>
      <div class="pj-klein">${p.knal?'Laat een vriend deze code scannen.':'☀️ Zet je scherm lekker licht en houd de code voor de scanner.'}</div>
      <div style="display:flex;gap:8px">${p.knal?'':'<button class="pj-knop" data-pj="aanpassen">✏️ Aanpassen</button>'}<button class="pj-knop" id="pjWeg" data-pj="weg">🗑️ Weghalen</button></div>`);
    teken(el('pjCode'),p);wakker();
  }
  async function wakker(){try{if(!slot&&navigator.wakeLock){const s=await navigator.wakeLock.request('screen');if(!open||slot){s.release();return;}slot=s;s.addEventListener('release',()=>{if(slot===s)slot=null;});}}catch(e){}}
  function slaapMag(){const s=slot;slot=null;if(s)try{s.release();}catch(e){}}

  function klik(e){
    const k=e.target.closest('[data-pj]');if(!k)return;const d=k.dataset;
    if(d.pj==='sluit')sluit();
    else if(d.pj==='nieuw'||d.pj==='kies')kies();
    else if(d.pj==='camera')camera();
    else if(d.pj==='open')toonPas(d.id);
    else if(d.pj==='bieb'){const b=biebPassen()[+d.i];if(b){gevonden(soortVoor(b.code),b.code);if(nieuw){nieuw.kleur='#f97316';el('pjNaam').value=('Bibliotheek '+b.naam).slice(0,30);kleuren();}}}
    else if(d.pj==='winkel'){const w=WINKELS[+d.i];el('pjNaam').value=w[0];nieuw.kleur=w[1];kleuren();}
    else if(d.pj==='kleur'){nieuw.kleur=d.k;kleuren();}
    else if(d.pj==='aanpassen'){const p=lijst().find(x=>x.id===open);if(p){slaapMag();open=null;nieuw=Object.assign({},p);formulier();}}
    else if(d.pj==='weg'){if(!weg){weg=true;k.textContent='Zeker weten? Tik nog een keer';k.classList.add('rood');return;}
      if(open==='knal')localStorage.removeItem(knalSleutel());
      if(open==='knal'||bewaar(lijst().filter(x=>x.id!==open))){sluit();toon();showToast('🗑️ Pasje weggehaald');}}
  }
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){if(el('pjVideo')&&cam.stream)kies();}
    else if(open)wakker();});
  // het spel of een ander tabblad heeft een pas veranderd
  window.addEventListener('storage',e=>{if(e.key&&!/^la_(wallet_knal|pasjes)_/.test(e.key))return;toon();if(open){if(vind(open))toonPas(open);else sluit();}});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&el('pjLaag')&&el('pjLaag').style.display!=='none')sluit();});

  const st=document.createElement('style');st.textContent=`
#pjPagina{max-width:460px;margin:0 auto;text-align:left}
.pj-knop{display:block;width:100%;box-sizing:border-box;margin:8px 0;padding:12px 14px;border-radius:14px;border:1px solid rgba(255,255,255,.2);background:rgba(255,255,255,.12);color:#fff;font:700 15px/1.25 inherit;font-family:inherit;text-align:center;cursor:pointer}
.pj-knop.blauw{background:#0a84ff;border-color:#0a84ff}.pj-knop.rood{background:#dc2626;border-color:#dc2626}.pj-knop.groot{padding:16px;font-size:17px}
#pjPagina button:focus-visible,#pjLaag button:focus-visible,#pjLaag input:focus-visible{outline:3px solid #7cc4ff;outline-offset:2px}
.pj-stapel{margin-top:12px;padding-bottom:4px}
.pj-pas{display:flex;justify-content:space-between;align-items:flex-start;width:100%;height:150px;box-sizing:border-box;padding:16px 18px;border:0;border-top:1px solid rgba(255,255,255,.45);border-radius:18px;background:linear-gradient(160deg,rgba(255,255,255,.16),rgba(0,0,0,.22)),var(--pk);color:#fff;font-family:inherit;font-size:19px;text-align:left;box-shadow:0 -4px 14px rgba(0,0,0,.35);cursor:pointer;transition:transform .15s}
.pj-pas+.pj-pas{margin-top:-88px}.pj-pas:hover{transform:translateY(-6px)}.pj-pas b{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;text-shadow:0 1px 3px rgba(0,0,0,.4)}.pj-pas span{opacity:.8;font-size:15px;flex:none;margin-left:10px}
.pj-pas img{height:64px;margin:-8px 0 0 10px;flex:none}.pj-speler{display:flex;gap:12px;align-items:center;margin-bottom:12px;font-size:15px;line-height:1.4}.pj-speler img{height:84px}.pj-speler b{font-size:18px}
.pj-leeg{margin-top:12px;padding:26px 18px;border-radius:18px;border:2px dashed rgba(255,255,255,.3);background:rgba(15,23,42,.6);color:#e2e8f0;text-align:center;font-size:15px;line-height:1.5}
.pj-klein{margin:10px 2px;font-size:13px;line-height:1.45;color:#cbd5e1}#pjPagina>.pj-klein{background:rgba(15,23,42,.6);border-radius:10px;padding:8px 10px}
#pjLaag{position:fixed;inset:0;z-index:10040;display:none;align-items:center;justify-content:center;padding:12px;box-sizing:border-box;background:rgba(0,0,0,.75)}
#pjVenster{width:100%;max-width:440px;max-height:100%;overflow:auto;box-sizing:border-box;padding:16px;border-radius:22px;background:#0f172a;border:1px solid rgba(255,255,255,.15);color:#fff;text-align:left}
.pj-vkop{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:12px;font-size:20px}.pj-vkop b{overflow:hidden;text-overflow:ellipsis}
.pj-x{flex:none;width:40px;height:40px;border:0;border-radius:50%;background:rgba(255,255,255,.18);color:#fff;font-size:17px;cursor:pointer}
.pj-in{flex:1;width:100%;min-width:0;box-sizing:border-box;padding:12px;border-radius:12px;border:1px solid rgba(255,255,255,.3);background:rgba(0,0,0,.35);color:#fff;font-size:16px;font-family:inherit}
.pj-of{margin:14px 0 8px;text-align:center;color:#cbd5e1;font-size:14px}.pj-lab{display:block;margin:12px 0 6px;font-weight:700;font-size:14px}.pj-fout{min-height:18px;margin-top:6px;color:#fca5a5;font-size:14px}
.pj-meld{margin-bottom:8px;padding:10px;border-radius:12px;background:rgba(250,204,21,.15);color:#fde68a;font-size:14px}
.pj-cam{position:relative;aspect-ratio:4/3;border-radius:16px;overflow:hidden;background:#000}.pj-cam video{width:100%;height:100%;object-fit:cover}.pj-cam i{position:absolute;inset:18% 10%;border:3px solid #4ade80;border-radius:14px}
.pj-chips{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}.pj-chips button{padding:8px 12px;border-radius:999px;border:1px solid rgba(255,255,255,.2);background:rgba(255,255,255,.1);color:#fff;font:600 13px inherit;font-family:inherit;cursor:pointer}
.pj-kleuren{display:flex;flex-wrap:wrap;gap:8px}.pj-kleuren button{width:36px;height:36px;border-radius:50%;border:3px solid transparent;cursor:pointer}.pj-kleuren .aan{border-color:#fff}
.pj-kaart{margin:-4px -4px 0;padding:14px;border-radius:18px;background:linear-gradient(160deg,rgba(255,255,255,.16),rgba(0,0,0,.22)),var(--pk)}
.pj-wit{padding:16px 0 10px;border-radius:14px;background:#fff;color:#111;text-align:center;font-size:14px}.pj-wit.groot{padding-top:22px}
.pj-code svg{display:block;margin:0 auto}.pj-code.streep svg{width:84%;height:84px}.pj-code.breed svg{width:88%;height:auto}.pj-code.vierkant svg{width:130px;height:130px}
.pj-wit.groot .streep svg{height:130px}.pj-wit.groot .vierkant svg{width:min(66vw,260px);height:min(66vw,260px)}
.pj-nr{margin:12px 14px 0;font:600 15px ui-monospace,Menlo,Consolas,monospace;letter-spacing:1px;overflow-wrap:anywhere}
`;document.head.appendChild(st);
  document.addEventListener('click',e=>{if(e.target.closest('#pjPagina'))klik(e);});
  window.pjToon=toon;window.pjSluit=sluit;
})();
