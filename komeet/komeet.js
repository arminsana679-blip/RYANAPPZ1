// ── ☄️ Chromia (code heet komeet): eigen zoekpagina, te openen vanaf het startscherm (naast Enter) en vanaf Home ──
// Boven: websites zoeken via /api/web, resultaten staan in Chromia zelf; openen met netBrowserOpen uit index.html. Daaronder: YouTube zoeken via /api/video.
// Bewaarde websites staan in la_net_sites, dezelfde lijst als de pagina 🌍 Internet.
(function(){
const ECHT=/vercel\.app$|^localhost$|^127\./.test(location.hostname); // in de voorbeeldpagina is internet geblokkeerd
// Deze websites weigeren om in een andere app te laden: meteen in een eigen tabblad openen
const APART=/(^|\.)(youtube\.com|youtu\.be|google\.(com|nl)|facebook\.com|instagram\.com|tiktok\.com|netflix\.com|disneyplus\.com|primevideo\.com|amazon\.(com|nl|de)|claude\.ai|nos\.nl|jeugdjournaal\.nl|schooltv\.nl|buienradar\.nl|squla\.nl|roblox\.com|github\.com|whatsapp\.com)$/i;
const KLEUREN=['#ff8a3d','#ffc23d','#4cc9a6','#4da3ff','#b28dff','#ff6f91'];
const LOGO='<svg viewBox="0 0 120 60" aria-hidden="true"><defs><linearGradient id="kmStaart" x1="0" x2="1"><stop offset="0" stop-color="#ff8a3d" stop-opacity="0"/><stop offset="1" stop-color="#ffc23d"/></linearGradient></defs>'+
  '<path d="M4 50 Q58 44 92 12 L106 28 Q66 50 4 50Z" fill="url(#kmStaart)"/><circle cx="98" cy="20" r="12" fill="#fff3d6"/><circle cx="94" cy="17" r="2.6" fill="#ffc23d"/><circle cx="102" cy="24" r="1.8" fill="#ffc23d"/></svg>';
let vak=null,vraag=0,videos=[];
const $=id=>document.getElementById(id);
const esc=t=>String(t==null?'':t).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');

function maak(){
  const st=document.createElement('style');
  st.textContent=`
#komeet{position:fixed;inset:0;z-index:10040;display:none;overflow-y:auto;-webkit-overflow-scrolling:touch;color:#f4f1ff;text-align:center;
  background:radial-gradient(90% 55% at 82% -5%,#4a2f7a 0,transparent 70%),radial-gradient(80% 50% at 0 100%,#173b63 0,transparent 70%),#0d1030}
#komeet *{box-sizing:border-box}
#komeet button{font-family:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent}
#komeet button:focus-visible,#komeet a:focus-visible{outline:3px solid #ffc23d;outline-offset:2px}
#komeet .km-in{width:min(720px,100%);margin:0 auto;padding:calc(12px + env(safe-area-inset-top)) 16px calc(40px + env(safe-area-inset-bottom))}
#komeet .km-top{display:flex;justify-content:space-between;gap:8px}
#komeet .km-pil{border:1px solid rgba(255,255,255,.2);background:rgba(255,255,255,.08);color:#f4f1ff;border-radius:999px;padding:10px 16px;font-size:15px;font-weight:600;min-height:44px}
#komeet .km-logo{margin:4vh 0 22px}
#komeet .km-logo svg{width:112px;display:block;margin:0 auto -6px}
#komeet .km-logo b{font-size:46px;line-height:1.1;font-weight:800;letter-spacing:-1.5px;color:#fff}
#komeet form{display:flex;align-items:center;margin:0 0 12px;background:#fff;border-radius:18px;padding:5px;box-shadow:0 8px 28px rgba(0,0,0,.28)}
#komeet form:focus-within{box-shadow:0 0 0 3px #ffc23d}
#komeet form>span{padding:0 4px 0 12px;font-size:20px}
#komeet input{flex:1;min-width:0;width:100%;border:0!important;outline:0;box-shadow:none!important;background:transparent!important;color:#14142b!important;-webkit-text-fill-color:#14142b;font-size:17px!important;padding:12px 8px!important;font-family:inherit}
#komeet input::placeholder{color:#62627a!important;-webkit-text-fill-color:#62627a;opacity:1}
#komeet form button{border:0;border-radius:14px;min-height:46px;padding:0 18px;font-size:16px;font-weight:700;background:#ffc23d;color:#2a1a00}
#komeet #kmYt button{background:#d92d3a;color:#fff}
#komeet h2{font-size:17px;font-weight:700;margin:26px 0 12px;text-align:left;color:#fff}
#komeet .km-sites{display:grid;grid-template-columns:repeat(auto-fill,minmax(84px,1fr));gap:14px 8px}
#komeet .km-site{position:relative;min-width:0}
#komeet .km-site>button:first-child{width:100%;border:0;background:none;color:#f4f1ff;padding:0;font-size:13px}
#komeet .km-rond{display:flex;align-items:center;justify-content:center;width:62px;height:62px;margin:0 auto 7px;border-radius:20px;font-size:27px;font-weight:800;background:rgba(255,255,255,.12);color:#14142b}
#komeet .km-naam{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#komeet .km-plus .km-rond{background:none;border:2px dashed #ffc23d;color:#ffc23d;font-size:34px;font-weight:400}
#komeet .km-weg{position:absolute;top:-9px;left:calc(50% + 14px);width:32px;height:32px;border:0;background:none;padding:5px}
#komeet .km-weg i{display:block;width:22px;height:22px;line-height:22px;border-radius:50%;background:#2b2d55;color:#fff;font-size:11px;font-style:normal}
#komeet .km-melding{min-height:20px;font-size:15px;color:#d9d5f2;margin:6px 0;text-align:left}
#komeet .km-paneel{display:none;background:rgba(255,255,255,.09);border-radius:20px;padding:16px;margin:0 0 14px;text-align:left;font-size:15px;line-height:1.5}
#komeet .km-paneel form{margin:10px 0 0}
#komeet .km-paneel a{display:inline-flex;align-items:center;min-height:44px;margin:10px 8px 0 0;padding:0 16px;border-radius:14px;background:#ffc23d;color:#2a1a00;font-weight:700;text-decoration:none}
#komeet .km-films{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:16px}
#komeet .km-film{border:0;background:none;color:#f4f1ff;padding:0;text-align:left;font-size:14px}
#komeet .km-film span{position:relative;display:block;aspect-ratio:16/9;border-radius:14px;overflow:hidden;background:#23264f;margin-bottom:7px}
#komeet .km-film img{width:100%;height:100%;object-fit:cover;display:block}
#komeet .km-film em{position:absolute;right:6px;bottom:6px;background:rgba(0,0,0,.8);color:#fff;font-style:normal;font-size:12px;padding:1px 6px;border-radius:6px}
#komeet .km-film b{display:block;overflow-wrap:anywhere}
#komeet .km-film small{color:#c3bfe0;font-size:13px}
#komeet .km-webs{display:grid;gap:10px}
#komeet .km-web{display:block;text-align:left;text-decoration:none;color:#f4f1ff;padding:14px 16px 10px;line-height:1.4}
#komeet .km-webvak{background:rgba(255,255,255,.09);border-radius:18px;padding-bottom:14px;text-align:left}
#komeet .km-bewaar{margin:0 16px;min-height:44px;padding:0 16px;border-radius:999px;border:1px solid #ffc23d;background:none;color:#ffc23d;font-size:15px;font-weight:700}
#komeet .km-bewaar:disabled{border-color:rgba(255,255,255,.25);color:#d9d5f2;cursor:default}
#komeet .km-web small{display:block;color:#ffc23d;font-size:13px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#komeet .km-web b{display:block;font-size:17px;overflow-wrap:anywhere}
#komeet .km-web span{display:block;font-size:14px;color:#d9d5f2;margin-top:3px;overflow-wrap:anywhere}
#komeet .km-web i{display:block;font-style:normal;font-size:13px;color:#b9b4dc;margin-top:6px}
#komeet #kmKijk iframe{display:block;width:100%;aspect-ratio:16/9;border:0;border-radius:16px;background:#000}
#komeet .km-rij{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;margin:12px 0}
#komeet .km-rij h2{margin:0}
#komeet .km-rij a.km-pil{text-decoration:none;display:inline-flex;align-items:center}
@media(max-width:480px){#komeet .km-films{grid-template-columns:1fr 1fr;gap:14px 10px}#komeet .km-logo{margin-top:2vh}#komeet form>span{padding-left:8px}#komeet form button{padding:0 14px}}`;
  document.head.appendChild(st);
  vak=document.createElement('div');vak.id='komeet';vak.setAttribute('role','dialog');vak.setAttribute('aria-label','Chromia zoeken');
  vak.innerHTML='<div class="km-in"><div class="km-top"><button class="km-pil" id="kmTerug">← Terug</button><button class="km-pil" id="kmAccount" aria-expanded="false">👤 Google-account</button></div>'+
    '<div class="km-logo">'+LOGO+'<b>Chromia</b></div>'+
    '<div class="km-paneel" id="kmAccountVak"><b>Je Google-account</b><br>Inloggen doe je bij Google zelf, in een eigen tabblad. Typ je wachtwoord alleen daar, nooit in deze app. Daarna ben je ook op YouTube ingelogd in deze browser. Zonder account kun je hier gewoon als gast kijken.<br>'+
      '<a href="https://accounts.google.com/AddSession" target="_blank" rel="noopener">Inloggen bij Google</a><a href="https://www.youtube.com" target="_blank" rel="noopener">YouTube openen</a></div>'+
    '<form id="kmWeb"><span>🔎</span><input id="kmWebIn" type="text" enterkeyhint="search" autocomplete="off" autocapitalize="off" aria-label="Zoek websites" placeholder="Zoek een website"><button>Zoek</button></form>'+
    '<form id="kmYt"><span>▶️</span><input id="kmYtIn" type="text" enterkeyhint="search" autocomplete="off" aria-label="Zoek op YouTube" placeholder="Zoek op YouTube"><button>Zoek</button></form>'+
    '<div class="km-melding" id="kmMelding" role="status"></div>'+
    '<div id="kmKijk"></div><div id="kmFilms"></div>'+
    '<h2>Mijn websites</h2>'+
    '<div class="km-paneel" id="kmPlusVak"><b>Website bewaren</b><br>Typ het adres. De naam komt er vanzelf bij.<form id="kmPlus"><input id="kmPlusIn" type="text" inputmode="url" autocomplete="off" autocapitalize="off" aria-label="Adres van de website" placeholder="bijv. voetbal.nl"><button>Bewaar</button></form><div class="km-melding" id="kmPlusMeld" role="status"></div></div>'+
    '<div class="km-sites" id="kmSites"></div></div>';
  document.body.appendChild(vak);
  $('kmTerug').onclick=dicht;
  $('kmAccount').onclick=()=>$('kmAccount').setAttribute('aria-expanded',wissel('kmAccountVak'));
  $('kmWeb').onsubmit=e=>{e.preventDefault();const t=$('kmWebIn').value.trim();if(!t){meld('Typ eerst wat je wilt zoeken.');return;}
    $('kmWebIn').blur();const u=netNaarUrl(t);if(u===netZoekUrl(t))zoekWeb(t);else ga(u);};
  $('kmYt').onsubmit=e=>{e.preventDefault();zoekYt();};
  $('kmPlus').onsubmit=e=>{e.preventDefault();bewaar();};
  $('kmSites').onclick=e=>{const b=e.target.closest('button');if(!b)return;
    if(b.dataset.weg){netWeg(+b.dataset.weg);sites();}
    else if(b.dataset.plus){if(wissel('kmPlusVak')){$('kmPlusMeld').textContent='';$('kmPlusIn').focus();}}
    else if(b.dataset.u)ga(b.dataset.u);};
  $('kmFilms').onclick=e=>{const w=e.target.closest('a.km-web');
    if(w){e.preventDefault();$('kmKijk').innerHTML='';if(w.dataset.hier)netBrowserOpen(w.href);else openApart(w.href);return;}
    const bw=e.target.closest('[data-bewaar]');
    if(bw){if(zetErbij(new URL(bw.dataset.bewaar))){bw.textContent='✓ Bewaard';bw.disabled=true;}else meld('Bewaren lukt niet op dit apparaat.');return;}
    const b=e.target.closest('button');if(!b)return;if(b.dataset.sluit)filmsWeg();else speel(videos[+b.dataset.nr]);};
}
// Websites die niet in een app mogen (Netflix, YouTube...): op een computer in een venster boven de app, op een telefoon in een tabblad
const GROOT=()=>matchMedia('(min-width:900px) and (pointer:fine)').matches;
function openApart(u){
  if(!GROOT()){window.open(u,'_blank','noopener');return;}
  const b=Math.min(1100,screen.availWidth-120),h=Math.min(760,screen.availHeight-120);
  window.open(u,'_blank','noopener,popup,width='+b+',height='+h+',left='+Math.round((screen.availWidth-b)/2)+',top='+Math.round((screen.availHeight-h)/2));
}
const host=u=>{try{return new URL(u).hostname.replace(/^www\./,'');}catch(e){return '';}};
const zelfde=(a,b)=>String(a).replace(/\/$/,'')===String(b).replace(/\/$/,'');
const bewaard=u=>netEigen().concat(NET_STANDAARD).some(s=>zelfde(s.u,u));
// Zet een website bij Mijn websites; geeft false als het apparaat niet kan bewaren
function zetErbij(u){
  const l=netEigen();l.unshift({n:u.hostname.replace(/^www\./,''),u:u.href,i:'⭐'});
  try{localStorage.setItem('la_net_sites',JSON.stringify(l));}catch(e){return false;}
  sites();try{netToon();}catch(e){}return true;
}
function wissel(id){const p=$(id),open=p.style.display!=='block';p.style.display=open?'block':'none';return open;}
function meld(t){$('kmMelding').textContent=t;}
function ga(u){
  let h='';try{h=new URL(u).hostname;}catch(e){meld('Dit adres klopt niet. Kijk het nog eens na.');return;}
  meld('');
  if(!ECHT){window.open(u,'_blank','noopener');meld('In dit voorbeeld gaat de website open in een nieuw tabblad. In de echte app blijf je in Chromia.');return;}
  if(APART.test(h)){openApart(u);return;}
  $('kmKijk').innerHTML=''; // filmpje stopt als je naar een website gaat
  netBrowserOpen(u);
}
// ── Mijn websites ──
function sites(){
  const eigen=netEigen();
  const tegel=(s,i)=>{const naam=String(s.n||s.u);
    return '<div class="km-site"><button data-u="'+esc(s.u)+'" title="'+esc(naam)+'"><span class="km-rond" style="'+(i>=0?'background:'+KLEUREN[(naam.charCodeAt(0)||0)%KLEUREN.length]:'')+'">'+esc(i>=0?naam.charAt(0).toUpperCase():(s.i||'🌍'))+'</span><span class="km-naam">'+esc(naam)+'</span></button>'+
      (i>=0?'<button class="km-weg" data-weg="'+i+'" aria-label="'+esc(naam)+' weghalen"><i>✕</i></button>':'')+'</div>';};
  $('kmSites').innerHTML='<div class="km-site km-plus"><button data-plus="1"><span class="km-rond">+</span><span class="km-naam">Toevoegen</span></button></div>'+
    eigen.map(tegel).join('')+NET_STANDAARD.filter(s=>!eigen.some(e=>host(e.u)===host(s.u))).map(s=>tegel(s,-1)).join('');
}
function bewaar(){
  const t=$('kmPlusIn').value.trim();let u=null;
  try{u=new URL(netAdres(t));}catch(e){}
  if(!t||/\s/.test(t)||!u||!/^[^.].*\.[a-z0-9-]{2,}$/i.test(u.hostname)){$('kmPlusMeld').textContent='Typ een adres met een punt erin, zoals voetbal.nl';return;}
  if(netEigen().some(x=>zelfde(x.u,u.href))){$('kmPlusMeld').textContent='Deze website heb je al bewaard.';return;}
  if(!zetErbij(u)){$('kmPlusMeld').textContent='Bewaren lukt niet op dit apparaat.';return;}
  $('kmPlusIn').value='';$('kmPlusVak').style.display='none';
}
// ── Websites zoeken: resultaten in Chromia zelf, zonder Google en zonder account ──
function zoekWeb(q){
  filmsWeg();
  if(!ECHT){meld('In dit voorbeeld kan Chromia niet op internet zoeken. In de echte app op ryanappz1.vercel.app wel.');return;}
  const nr=++vraag;meld('Zoeken…');
  fetch('/api/web?q='+encodeURIComponent(q)).then(r=>r.json()).then(d=>{
    if(nr!==vraag)return;if(!d||d.fout||!Array.isArray(d.items))throw 0;
    const l=d.items.filter(x=>/^https?:\/\//i.test(x.url));
    if(!l.length){meld('Niets gevonden. Probeer een ander woord.');return;}
    meld(d.bron==='wikipedia'?'Nu alleen resultaten van Wikipedia. Probeer het straks nog eens voor meer websites.':'');
    $('kmFilms').innerHTML='<div class="km-rij"><h2>Gevonden websites</h2><button class="km-pil" data-sluit="1">✕ Sluiten</button></div><div class="km-webs">'+l.map(x=>{
      let h=x.url;try{h=new URL(x.url).hostname.replace(/^www\./,'');}catch(e){}
      const hier=x.inApp&&!APART.test(h);
      const heb=bewaard(x.url);
      return '<div class="km-webvak"><a class="km-web" href="'+esc(x.url)+'" target="_blank" rel="noopener"'+(hier?' data-hier="1"':'')+'><small>'+esc(h)+'</small><b>'+esc(x.titel)+'</b><span>'+esc(x.tekst)+'</span><i>'+(hier?'Opent hier in de app':GROOT()?'Opent in een venster boven de app':'Opent in een nieuw tabblad')+'</i></a><button class="km-bewaar" data-bewaar="'+esc(x.url)+'"'+(heb?' disabled':'')+' aria-label="'+esc(h)+' bewaren">'+(heb?'✓ Bewaard':'+ Bewaar')+'</button></div>';}).join('')+'</div><div class="km-rij"><a class="km-pil" href="https://www.google.com/search?safe=active&hl=nl&q='+encodeURIComponent(q)+'" target="_blank" rel="noopener">Niet gevonden? Zoek verder op Google</a></div>';
  }).catch(()=>{if(nr===vraag)meld('Zoeken lukt nu niet. Probeer het zo nog eens.');});
}
// ── YouTube ──
function zoekYt(){
  const q=$('kmYtIn').value.trim();if(!q){meld('Typ eerst wat je op YouTube wilt zoeken.');return;}
  $('kmYtIn').blur();filmsWeg();
  const link=q.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/|live\/))([\w-]{11})/);
  if(link){speel({id:link[1],titel:'Filmpje van je link'});return;}
  if(!ECHT){meld('In dit voorbeeld kan YouTube niet zoeken. In de echte app op ryanappz1.vercel.app wel.');return;}
  const nr=++vraag;meld('Zoeken…');
  fetch('/api/video?q='+encodeURIComponent(q)).then(r=>r.json()).then(d=>{
    if(nr!==vraag)return;if(!d||d.fout||!Array.isArray(d.videos))throw 0;
    videos=d.videos;if(!videos.length){meld('Niets gevonden. Probeer een ander woord.');return;}
    meld('');
    $('kmFilms').innerHTML='<div class="km-rij"><h2>Filmpjes</h2><button class="km-pil" data-sluit="1">✕ Sluiten</button></div><div class="km-films">'+videos.map((x,i)=>
      '<button class="km-film" data-nr="'+i+'"><span><img src="https://i.ytimg.com/vi/'+encodeURIComponent(x.id)+'/mqdefault.jpg" alt="" loading="lazy" onerror="this.remove()">'+(x.duur?'<em>'+esc(x.duur)+'</em>':'')+'</span><b>'+esc(x.titel)+'</b><small>'+esc(x.kanaal)+'</small></button>').join('')+'</div>';
  }).catch(()=>{if(nr===vraag)meld('Zoeken op YouTube lukt nu niet. Probeer het zo nog eens.');});
}
function filmsWeg(){vraag++;videos=[];$('kmFilms').innerHTML='';$('kmKijk').innerHTML='';meld('');}
function speel(x){
  if(!x)return;
  try{if(muzYt.aan)muzYtStop();document.getElementById('muzAudio').pause();}catch(e){}
  try{if(radioAudio&&!radioAudio.paused)radioStop();}catch(e){}
  const id=encodeURIComponent(x.id);
  $('kmKijk').innerHTML='<iframe src="https://www.youtube-nocookie.com/embed/'+id+'?autoplay=1&playsinline=1&rel=0" title="'+esc(x.titel)+'" allow="autoplay; fullscreen; encrypted-media; picture-in-picture" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>'+
    '<div class="km-rij"><h2>'+esc(x.titel)+'</h2><a class="km-pil" href="https://www.youtube.com/watch?v='+id+'" target="_blank" rel="noopener">Open op YouTube</a></div>';
  $('kmKijk').scrollIntoView({behavior:'smooth',block:'start'});
}
function dicht(){filmsWeg();vak.style.display='none';}
// Zoekbalk van de browser in de app: kom je uit Chromia, dan zoekt hij ook hier en niet bij Google
window.komeetZoekt=function(t){if(!vak||vak.style.display==='none')return false;netBrowserDicht();$('kmWebIn').value=t;zoekWeb(t);vak.scrollTop=0;return true;};
// Ook voor de pagina 🌍 Internet: opent websites die niet in een app mogen apart (true = gedaan)
window.komeetApart=function(u){if(!APART.test(host(u)))return false;openApart(u);return true;};
window.komeetOpen=function(){if(!vak)maak();sites();vak.style.display='block';vak.scrollTop=0;};
document.querySelectorAll('[data-komeet-logo]').forEach(e=>{e.innerHTML=LOGO.replace(/kmStaart/g,'kmStaartKnop');});
})();
