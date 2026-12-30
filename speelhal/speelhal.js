// ── 🕹️ Speelhal: bestaande gratis spellen spelen in de app (Home > Spelen) ──
// Alleen spellen waarvan de makers toestaan dat ze in een andere website laden (gemeten met een echte browser, 2026-12-30).
// Eigen spellen toevoegen: link plakken, bewaart vanzelf in la_speelhal_eigen. Laatst gespeeld: la_speelhal_laatst.
(function(){
const ECHT=/vercel\.app$|^localhost$|^127\./.test(location.hostname);
// Elk spel heeft een echte foto in speelhal/fotos/. s = nummer op Scratch (mag van Scratch in andere apps; licentie CC BY-SA 2.0, maker staat bij m).
// t:1 = je speelt met toetsen, dus fijner op een computer.
const F='speelhal/fotos/';
const SPELLEN=[
  {g:'Bouwen',n:'Minecraft Classic',u:'https://classic.minecraft.net/',f:'minecraft',m:'Mojang',t:1},
  {g:'Bouwen',n:'Paper Minecraft',s:10128407,m:'griffpatch',t:1},
  {g:'Bouwen',n:'Toren bouwen',u:'https://iamkun.github.io/tower_game/',f:'toren',m:'iamkun'},
  {g:'Bouwen',n:'3D City',u:'https://lo-th.github.io/3d.city/',f:'city',m:'lo-th'},
  {g:'Racen en vliegen',n:'Nitro Racing',s:400349603,m:'alexandretherrien',t:1},
  {g:'Racen en vliegen',n:'Kart Racing',s:200339383,m:'Hobson-TV',t:1},
  {g:'Racen en vliegen',n:'Retro Racing',s:26999060,m:'griffpatch',t:1},
  {g:'Racen en vliegen',n:'HexGL',u:'https://hexgl.bkcore.com/play/',f:'hexgl',m:'BKcore',t:1},
  {g:'Racen en vliegen',n:'Vliegtuigje',u:'https://playcanv.as/p/JtL2iqIH/',f:'vliegtuig',m:'PlayCanvas'},
  {g:'Springen en avontuur',n:'Appel',s:60917032,m:'griffpatch',t:1},
  {g:'Springen en avontuur',n:'Cubes Adventures',s:349679464,m:'Coltroc',t:1},
  {g:'Springen en avontuur',n:'Miner Cat',s:336338957,m:'Coltroc',t:1},
  {g:'Springen en avontuur',n:'Cubes',s:948573479,m:'griffpatch',t:1},
  {g:'Springen en avontuur',n:'Level Eaten',s:704676520,m:'griffpatch',t:1},
  {g:'Springen en avontuur',n:'Scratchnapped Adventure',s:259993708,m:'griffpatch',t:1},
  {g:'Springen en avontuur',n:'Cloud Platformer',s:12785898,m:'griffpatch',t:1},
  {g:'Springen en avontuur',n:'Epic Ninja',s:21554369,m:'griffpatch',t:1},
  {g:'Springen en avontuur',n:'Snail',s:91723110,m:'griffpatch',t:1},
  {g:'Snelle spelletjes',n:'Penalty Shots',s:798648038,m:'yoshihome'},
  {g:'Snelle spelletjes',n:'Cater Cooking',s:398905211,m:'fluffkeys'},
  {g:'Snelle spelletjes',n:'Mosquito Game',s:1085596439,m:'dragondani8'},
  {g:'Snelle spelletjes',n:'The Worm Game',s:780204439,m:'Blue_Pumpkin'},
  {g:'Snelle spelletjes',n:'Taco Burp',s:478790208,m:'griffpatch',t:1},
  {g:'Snelle spelletjes',n:'Paper.io 2',u:'https://paper-io.com/',f:'paperio',m:'Voodoo'},
  {g:'Snelle spelletjes',n:'Pac-Man',u:'https://pacman.platzh1rsch.ch/',f:'pacman',m:'platzh1rsch'},
  {g:'Snelle spelletjes',n:'Dino rennen',u:'https://wayou.github.io/t-rex-runner/',f:'dino',m:'Chromium, wayou'},
  {g:'Snelle spelletjes',n:'Clumsy Bird',u:'https://ellisonleao.github.io/clumsy-bird/',f:'clumsy',m:'ellisonleao'},
  {g:'Puzzels',n:'Tetris',u:'https://tetris.com/play-tetris',f:'tetris',m:'Tetris'},
  {g:'Puzzels',n:'Little Alchemy 2',u:'https://littlealchemy2.com/',f:'alchemy',m:'Recloak'},
  {g:'Puzzels',n:'Train Journey 2',s:967881086,m:'Draiveri77-11'},
  {g:'Puzzels',n:'Puzzle Cabinet',s:714983063,m:'Legomariobros'},
  {g:'Puzzels',n:'15 Puzzle',s:538900996,m:'S-1014'},
  {g:'Puzzels',n:'Doolhof',s:11710850,m:'AlSweigart'},
  {g:'Puzzels',n:'Laser Connect',s:542588218,m:'WilderNaut',t:1},
  {g:'Puzzels',n:'Escape!',s:428510300,m:'Travister88',t:1},
  {g:'Puzzels',n:'Worm',s:1380568052,m:'-qorh-',t:1},
  {g:'Puzzels',n:'0h h1',u:'https://0hh1.com/',f:'ohhi',m:'Q42'}
].map(x=>Object.assign(x,{u:x.u||'https://scratch.mit.edu/projects/'+x.s+'/embed',foto:F+(x.f||x.s)+'.jpg',f:undefined}));
const EIGEN=[{n:"Armin's Stad",f:'stadOpen',foto:F+'stad.jpg'},{n:'Sluipnacht',f:'sluipOpen',foto:F+'sluip.jpg'},{n:'Knal Arena',f:'arenaOpen',foto:F+'arena.jpg'}];
const KLEUREN=['#ffb35c','#79c267','#6fb1ff','#c79bff','#ff9fb6','#8fd8d2'];
let vak=null,nu=null,weghalen=false;
// CrazyGames biedt zelf een speel-link (/embed/) aan voor andere websites; de gewone spelpagina weigert dat
function speelLink(h){
  const m=h.match(/^https?:\/\/(?:www\.|kids\.)?crazygames\.[a-z.]+\/(?:[a-z]{2}(?:[-_][a-z]{2})?\/)?(?:game|spel|spiel|jeu|juego|gioco|jogo|gra|embed)\/([\w-]+)/i)||
    h.match(/^https?:\/\/games\.crazygames\.com\/\w+\/([\w-]+)/i);
  return m?'https://www.crazygames.com/embed/'+m[1]:'';
}
const isCG=u=>/^https?:\/\/([\w-]+\.)*crazygames\.[a-z.]+(\/|$)/i.test(u);
const site=u=>{try{return new URL(u).hostname.replace(/^www\./,'');}catch(e){return 'De maker';}};
// Vraagt of een spel in de app mag en haalt de foto op. Er opent nooit vanzelf een andere website: mag het niet (nee), dan zegt de app dat zelf
async function nakijken(s){
  const d=await fetch('/api/web?kan='+encodeURIComponent(s.u)+'&foto=1').then(r=>r.json()),mag=d.inApp!==false||(isCG(s.u)&&d.zeker===false);
  const l=mijn(),x=l.find(y=>y.u===s.u);
  if(x){x.nee=!mag;delete x.apart;if(/^https:\/\//.test(d.foto||''))x.foto=d.foto;if(d.zeker!==false)x.ok=2;zet('la_speelhal_eigen',l);toon();}
  return mag;
}
// Eerder bewaarde spellen: CrazyGames omzetten naar de speel-link, en foto's en regels opnieuw nakijken
function oudeOmzetten(){
  const uit=[];let anders=false;
  mijn().forEach(s=>{const e=speelLink(s.u);
    if(e&&e!==s.u){anders=true;s.u=e;}
    if(s.apart){anders=true;delete s.apart;if(!isCG(s.u))s.nee=true;}
    if(uit.some(y=>y.u===s.u))anders=true;else uit.push(s);});
  if(anders)zet('la_speelhal_eigen',uit);
  if(ECHT)uit.filter(s=>s.ok!==2||speelLink(s.u)).forEach(s=>nakijken(s).catch(()=>{}));
}
const $=id=>document.getElementById(id);
const esc=t=>String(t==null?'':t).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const lees=k=>{try{const l=JSON.parse(localStorage.getItem(k)||'[]');return Array.isArray(l)?l:[];}catch(e){return [];}};
const zet=(k,l)=>{try{localStorage.setItem(k,JSON.stringify(l));return true;}catch(e){return false;}};
const mijn=()=>lees('la_speelhal_eigen').filter(s=>s&&/^https?:\/\//i.test(s.u));

function maak(){
  const st=document.createElement('style');
  st.textContent=`
#speelhal{position:fixed;inset:0;z-index:10040;display:none;overflow-y:auto;-webkit-overflow-scrolling:touch;background:#10302f;color:#fdf6e3;text-align:left}
#speelhal *{box-sizing:border-box}
#speelhal button{font-family:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent}
#speelhal button:focus-visible{outline:3px solid #fdf6e3;outline-offset:2px}
#speelhal .sh-in{width:min(980px,100%);margin:0 auto;padding:calc(12px + env(safe-area-inset-top)) 16px calc(60px + env(safe-area-inset-bottom))}
#speelhal .sh-pil{min-height:44px;padding:9px 16px;border-radius:12px;border:0;background:#1f4a48;color:#fdf6e3;font-size:15px;font-weight:600;white-space:nowrap}
#speelhal h1{font-size:36px;line-height:1.1;font-weight:800;letter-spacing:-1px;margin:22px 0 14px;color:#fdf6e3}
#speelhal h2{font-size:19px;font-weight:700;margin:28px 0 12px;color:#fdf6e3}
#speelhal form{display:flex;gap:6px;background:#fdf6e3;border-radius:14px;padding:5px}
#speelhal form:focus-within{box-shadow:0 0 0 3px #ffb35c}
#speelhal input{flex:1;min-width:0;border:0!important;outline:0;box-shadow:none!important;background:transparent!important;color:#10302f!important;-webkit-text-fill-color:#10302f;font-size:17px!important;padding:12px!important;font-family:inherit}
#speelhal input::placeholder{color:#55716f!important;-webkit-text-fill-color:#55716f;opacity:1}
#speelhal form button{border:0;border-radius:10px;min-height:46px;padding:0 16px;background:#ffb35c;color:#2b1700;font-size:16px;font-weight:700}
#speelhal .sh-meld{min-height:22px;margin:8px 2px 0;font-size:15px;line-height:1.45;color:#fdf6e3}
#speelhal .sh-rij{display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:14px}
#speelhal .sh-spel{position:relative;min-width:0}
#speelhal .sh-spel>button:first-child{display:block;width:100%;border:0;padding:0;border-radius:16px;overflow:hidden;background:#fdf6e3;color:#10302f;text-align:left}
#speelhal .sh-plaat{position:relative;display:flex;align-items:center;justify-content:center;aspect-ratio:4/3;font-size:48px}
#speelhal .sh-plaat img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block}
#speelhal details{margin-top:34px;font-size:15px;line-height:1.5;color:#fdf6e3}
#speelhal summary{min-height:44px;display:flex;align-items:center;cursor:pointer;font-weight:600}
#speelhal details ul{margin:0;padding-left:20px;columns:2 220px}
#speelhal details a{color:#ffcf94;display:inline-block;padding:3px 0}
#speelhal .sh-naam{display:block;padding:9px 12px 11px;font-size:15px;font-weight:700;line-height:1.25;overflow-wrap:anywhere}
#speelhal .sh-naam small{display:block;font-size:13px;font-weight:500;color:#3f5c5a}
#speelhal .sh-weg{position:absolute;top:2px;right:2px;width:42px;height:42px;border:0;background:none;padding:7px}
#speelhal .sh-weg i{display:block;width:28px;height:28px;line-height:28px;border-radius:50%;background:#10302f;color:#fdf6e3;font-size:13px;font-style:normal;text-align:center}
#shSpeler{position:fixed;inset:0;z-index:100000;display:none;flex-direction:column;background:#000}
#shSpeler .sh-balk{display:flex;align-items:center;gap:8px;padding:calc(6px + env(safe-area-inset-top)) 8px 6px;background:#10302f;color:#fdf6e3}
#shSpeler .sh-balk b{flex:1;min-width:0;font-size:15px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;text-align:center}
#shSpeler button{min-height:44px;padding:8px 14px;border-radius:12px;border:0;background:#1f4a48;color:#fdf6e3;font:600 15px/1.2 inherit;font-family:inherit;cursor:pointer;white-space:nowrap}
#shSpeler iframe{flex:1;width:100%;border:0;background:#fff}
@media(max-width:480px){#speelhal .sh-rij{grid-template-columns:1fr 1fr;gap:12px}#speelhal h1{font-size:31px}}`;
  document.head.appendChild(st);
  vak=document.createElement('div');vak.id='speelhal';vak.setAttribute('role','dialog');vak.setAttribute('aria-label','Speelhal');
  vak.innerHTML='<div class="sh-in"><button class="sh-pil" id="shTerug">← Terug</button><h1>Speelhal</h1>'+
    '<form id="shPlak"><input id="shIn" type="text" autocomplete="off" autocapitalize="off" aria-label="Plak de link van een spel" placeholder="Plak de link van een spel"><button>Toevoegen</button></form><div class="sh-meld" id="shMeld" role="status"></div>'+
    '<div id="shLijst"></div></div>';
  document.body.appendChild(vak);
  const sp=document.createElement('div');sp.id='shSpeler';
  sp.innerHTML='<div class="sh-balk"><button id="shStop">← Spellen</button><b id="shNaam"></b><button id="shGroot">⛶ Groot</button></div><div id="shVak" style="flex:1;display:flex;min-height:0"></div>';
  document.body.appendChild(sp);
  $('shTerug').onclick=()=>{vak.style.display='none';};
  $('shStop').onclick=stop;
  $('shGroot').onclick=()=>{const f=$('shVak'),g=f.requestFullscreen||f.webkitRequestFullscreen;if(g){const r=g.call(f);if(r&&r.catch)r.catch(()=>{});}};
  $('shPlak').onsubmit=e=>{e.preventDefault();toevoegen($('shIn').value);};
  // Plakken (Ctrl+V) bewaart meteen
  $('shIn').addEventListener('paste',e=>{const t=(e.clipboardData&&e.clipboardData.getData('text')||'').trim();if(t){e.preventDefault();$('shIn').value=t;toevoegen(t);}});
  $('shLijst').onclick=e=>{const b=e.target.closest('button');if(!b)return;
    if(b.id==='shWeghalen'){weghalen=!weghalen;toon();return;}
    if(b.dataset.weg){zet('la_speelhal_eigen',mijn().filter(s=>s.u!==b.dataset.weg));zet('la_speelhal_laatst',lees('la_speelhal_laatst').filter(u=>u!==b.dataset.weg));toon();return;}
    if(b.dataset.f){window[b.dataset.f]();return;} // opent boven de Speelhal, daarna kom je hier terug
    const s=alle().find(x=>x.u===b.dataset.u);if(s)speel(s);};
}
const alle=()=>mijn().concat(SPELLEN);
function tegel(s,weg){
  return '<div class="sh-spel"><button '+(s.f?'data-f="'+s.f+'"':'data-u="'+esc(s.u)+'"')+'><span class="sh-plaat" style="background:'+KLEUREN[s.n.length%KLEUREN.length]+'"><span aria-hidden="true">🎮</span>'+
    (s.foto?'<img src="'+esc(s.foto)+'" alt="" loading="lazy" referrerpolicy="no-referrer">':'')+'</span><span class="sh-naam">'+esc(s.n)+
    (s.nee?'<small>Mag niet in de app</small>':s.t?'<small>Met toetsenbord</small>':'')+'</span></button>'+(weg?'<button class="sh-weg" data-weg="'+esc(s.u)+'" aria-label="'+esc(s.n)+' weghalen"><i>✕</i></button>':'')+'</div>';
}
function toon(){
  const m=mijn(),a=alle(),laatst=lees('la_speelhal_laatst').map(u=>a.find(s=>s.u===u)).filter(s=>s&&!s.nee).slice(0,4);
  const deel=(t,l,weg)=>l.length?'<h2>'+t+'</h2><div class="sh-rij">'+l.map(s=>tegel(s,weg)).join('')+'</div>':'';
  // Op telefoon en tablet eerst de spellen die je met je vinger speelt
  const tik=matchMedia('(pointer:coarse)').matches,rij=l=>tik?l.filter(s=>!s.t).concat(l.filter(s=>s.t)):l;
  const open=$('shMakers')&&$('shMakers').open;
  $('shLijst').innerHTML=deel('Verder spelen',laatst)+deel('Mijn spellen',m,weghalen)+(m.length?'<button class="sh-pil" id="shWeghalen" style="margin-top:14px">'+(weghalen?'Klaar':'Spel weghalen')+'</button>':'')+
    deel('Onze eigen spellen',EIGEN.filter(s=>typeof window[s.f]==='function'))+
    [...new Set(SPELLEN.map(s=>s.g))].map(g=>deel(g,rij(SPELLEN.filter(s=>s.g===g)))).join('')+
    '<details id="shMakers"'+(open?' open':'')+'><summary>Wie maakte deze spellen?</summary><p>De spellen en foto\'s zijn van hun makers. Spellen van Scratch hebben de licentie <a href="https://creativecommons.org/licenses/by-sa/2.0/deed.nl" target="_blank" rel="noopener">CC BY-SA 2.0</a>.</p><ul>'+
    SPELLEN.map(s=>'<li><a href="'+esc(s.s?'https://scratch.mit.edu/projects/'+s.s+'/':s.u)+'" target="_blank" rel="noopener">'+esc(s.n)+'</a>: '+esc(s.m)+(s.s?' (Scratch)':'')+'</li>').join('')+'</ul></details>';
  // Foto weg of geblokkeerd: dan blijft het gekleurde vlak staan
  $('shLijst').querySelectorAll('img').forEach(i=>{i.onerror=()=>i.remove();});
}
function naamVan(u){
  const deel=decodeURIComponent(u.pathname).split('/').filter(x=>/[a-z]{3}/i.test(x)).pop()||'';
  const n=deel.replace(/\.\w+$/,'').replace(/[-_+]+/g,' ').trim()||u.hostname.replace(/^www\./,'');
  return (n.charAt(0).toUpperCase()+n.slice(1)).slice(0,40);
}
function toevoegen(t){
  const zeg=m=>{$('shMeld').textContent=m;};t=String(t).trim();
  if(!t){zeg('Plak eerst de link van een spel in het vak (Ctrl+V).');return;}
  let u=null;const link=(t.match(/https?:\/\/\S+/i)||[])[0]||(/^\S+\.[a-z]{2,}(\/\S*)?$/i.test(t)?'https://'+t:'');
  try{if(link)u=new URL(link);}catch(e){}
  if(!u){zeg('Dit is geen link. Ga naar het spel op internet, kopieer de link bovenin en plak die hier.');$('shIn').select();return;}
  // Speciale speel-links die deze websites zelf aanbieden voor andere websites
  let m;
  if((m=u.href.match(/scratch\.mit\.edu\/projects\/(\d+)/)))u=new URL('https://scratch.mit.edu/projects/'+m[1]+'/embed');
  const cg=speelLink(u.href);
  if(isCG(u.href)&&!cg){zeg('Dit is nog geen spel. Klik op CrazyGames eerst op een spel en kopieer dan de link bovenin.');$('shIn').select();return;}
  if(cg)u=new URL(cg);
  const naam=m?'Scratch-spel '+m[1]:naamVan(u);
  if(alle().some(s=>s.u===u.href)){zeg('Dit spel staat er al.');$('shIn').value='';return;}
  const s={n:naam,u:u.href},l=mijn();l.unshift(s);
  if(!zet('la_speelhal_eigen',l)){zeg('Bewaren lukt niet op dit apparaat.');return;}
  $('shIn').value='';zeg('✓ '+naam+' staat bij Mijn spellen.');toon();
  if(ECHT)nakijken(s).then(mag=>{if(!mag)zeg(naam+' mag van '+(cg?'CrazyGames':site(s.u))+' niet in een andere app. Kies hieronder een spel dat wel in de app speelt.');}).catch(()=>{});
}
function speel(s){
  zet('la_speelhal_laatst',[s.u].concat(lees('la_speelhal_laatst').filter(u=>u!==s.u)).slice(0,12));toon();
  if(!ECHT)return bericht(s.n,'Dit is het voorbeeld van je app. Hier is geen internet, dus spelen kan alleen in de echte app.','Open de echte app','https://ryanappz1.vercel.app');
  if(s.nee||(isCG(s.u)&&!speelLink(s.u))){const w=isCG(s.u)?'CrazyGames':site(s.u);
    return bericht(s.n,w+' laat dit spel niet in een andere app spelen. De spellen die al in de Speelhal staan, spelen wel gewoon in de app.','Toch naar '+w,isCG(s.u)?s.u.replace('/embed/','/game/'):s.u);}
  nu=s;$('shNaam').textContent=s.n;$('shSpeler').style.display='flex';
  // Het spel mag de app zelf niet wegsturen (geen allow-top-navigation); vanuit CrazyGames opent ook geen nieuw tabblad
  $('shVak').innerHTML='<iframe src="'+esc(s.u)+'" title="'+esc(s.n)+'" sandbox="allow-scripts allow-same-origin allow-forms'+(isCG(s.u)?'':' allow-popups')+' allow-modals allow-pointer-lock allow-orientation-lock" allow="autoplay; fullscreen; gamepad" allowfullscreen></iframe>';
  const f=$('shVak').firstChild;f.onload=()=>{try{f.focus();}catch(e){}};
}
function bericht(naam,tekst,knop,u){
  $('shNaam').textContent=naam;$('shSpeler').style.display='flex';
  $('shVak').innerHTML='<div style="margin:auto;max-width:420px;padding:24px;text-align:center;color:#fdf6e3;font-size:18px;line-height:1.5"><p style="margin:0 0 20px">'+esc(tekst)+'</p><button id="shToch">'+esc(knop)+'</button></div>';
  $('shToch').onclick=()=>window.open(u,'_blank','noopener');
}
function stop(){nu=null;if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});$('shVak').innerHTML='';$('shSpeler').style.display='none';}
window.speelhalOpen=function(){if(!vak)maak();weghalen=false;oudeOmzetten();toon();$('shMeld').textContent='';vak.style.display='block';vak.scrollTop=0;};
})();
