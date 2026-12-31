// ── 🕹️ Speelhal: bestaande gratis spellen spelen in de app (Home > Spelen) ──
// Alleen spellen waarvan de makers toestaan dat ze in een andere website laden (gemeten met een echte browser, 2026-12-30).
// Startscherm: 10 spellen (START). De rest vind je met zoeken: eerst de eigen lijst, dan echte spellen van CrazyGames via api/games.js (geen namaak van Scratch: dat wil de gebruiker niet).
// Inloggen is een profiel op dit apparaat (la_speelhal_profielen): e-mail + naam, nooit een wachtwoord. De e-mail gaat alleen naar api/mailcode.js om een code te sturen.
// Per profiel bewaard: la_speelhal_eigen__<e-mail> (geplakte links) en la_speelhal_laatst__<e-mail>. Een gast bewaart niets.
(function(){
const ECHT=/vercel\.app$|^localhost$|^127\./.test(location.hostname);
// Elk spel heeft een echte foto in speelhal/fotos/. s = nummer op Scratch (mag van Scratch in andere apps; licentie CC BY-SA 2.0, maker staat bij m).
// t:1 = je speelt met toetsen, dus fijner op een computer.
const F='speelhal/fotos/';
const SPELLEN=[
  {g:'Avontuur',n:'Schoolboy Escape Runaway',u:'https://www.crazygames.com/embed/schoolboy-escape-runaway',k:'schoolboy',m:'CrazyGames',foto:'https://imgs.crazygames.com/schoolboy-escape-runaway_16x9/20260210042614/schoolboy-escape-runaway_16x9-cover?metadata=none&quality=80&width=600&height=450&fit=crop'},
  {g:'Avontuur',n:'Schoolboy Escape 2',u:'https://playgama.com/export/game/schoolboy-escape-2',k:'schoolboy2',m:'Mirra Games',foto:'https://static.playgama.com/p-img/pg/schoolboy-escape-2/big_preview/ff5718a08a344b6d85e319632ec65366_og.jpg'},
  {g:'Avontuur',n:'Schoolboy Runaway: Room Escape',u:'https://playgama.com/export/game/schoolboy-runaway-room-escape',k:'schoolboyroom',m:'Pavel Divnenko',foto:'https://static.playgama.com/p-img/pg/schoolboy-runaway-room-escape/big_preview/9b9e3fdc39c24965aa1545974fa64602_og.jpg'},
  {g:'Avontuur',n:'Schoolboy Runaway: Graveyard Escape',u:'https://playgama.com/export/game/schoolboy-runaway-graveyard-escape',k:'schoolboygraf',m:'Welwise Studio',foto:'https://static.playgama.com/p-img/pg/schoolboy-runaway-graveyard-escape/big_preview/efbde01dcb0d4b7ebc06445e98705fab?width=1200'},
  {g:'Avontuur',n:'Stickman Escape School',u:'https://www.crazygames.com/embed/stickman-escape-school',k:'stickschool',m:'CrazyGames',foto:'https://imgs.crazygames.com/stickman-escape-school/20220802125849/stickman-escape-school-cover?metadata=none&quality=80&width=600&height=450&fit=crop'},
  {g:'Avontuur',n:'Escape the Dog',u:'https://www.crazygames.com/embed/escape-the-dog',k:'escapedog',m:'CrazyGames',foto:'https://imgs.crazygames.com/escape-the-dog/20221007101154/escape-the-dog-cover?metadata=none&quality=80&width=600&height=450&fit=crop'},
  {g:'Avontuur',n:'Escape from School 3D',u:'https://playgama.com/export/game/escape-from-school-3d',k:'school3d',m:'SoloGames',foto:'https://static.playgama.com/p-img/pg/escape-from-school-3d/big-preview/f52db69e1adf4b3cb31dd7ae7736fd0f_og.jpg'},
  {g:'Avontuur',n:'School Hide and Seek',z:'verstoppertje',u:'https://playgama.com/export/game/school-hide-and-seek',k:'schoolhide',m:'Mike Bursin',foto:'https://static.playgama.com/p-img/pg/preview/1548edad9da94099989927b54ec35e9f_og.jpg'},
  // Schoolboy Escape 3 en Escape from Vlogger weigeren elke andere website (gemeten 2026-12-31) en zijn op verzoek vervangen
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
].map(x=>Object.assign(x,{u:x.u||'https://scratch.mit.edu/projects/'+x.s+'/embed',foto:x.foto||F+(x.f||x.s)+'.jpg',k:x.k||String(x.f||x.s)}));
const START=['schoolboy','schoolboy2','schoolboyroom','schoolboygraf','subway','brawl','minecraft','10128407','escapedog','400349603','336338957','60917032','798648038','200339383','398905211','tetris','paperio'];
// Bekende echte spellen die niet binnen een andere app mogen: na een berichtje met een knop openen ze op hun eigen website
const ECHTE=[
  {z:/sub ?way|surfers/i,k:'subway',n:'Subway Surfers',foto:'https://img.poki-cdn.com/cdn-cgi/image/q=78,scq=50,width=600,height=600,fit=cover,f=png/51546e43d8d4e544f5a4fa0341d958d3/subway-surfers-logo.png',u:'https://poki.com/nl/g/subway-surfers',b:'Subway Surfers is nu open op Poki, in een nieuw venster of tabblad. Zie je niets? Druk dan op de knop.'},
  {z:/brawl/i,k:'brawl',n:'Brawl Stars',foto:'https://supercell.com/_next/static/media/games_thumbnail_brawlstars.59dcf516.jpg',l:'Alleen op telefoon en tablet',arena:1,android:'https://play.google.com/store/apps/details?id=com.supercell.brawlstars',ios:'https://apps.apple.com/app/id1229016807',u:'https://supercell.com/en/games/brawlstars/',b:'Brawl Stars bestaat alleen als app voor telefoon en tablet. Wil je nu spelen? Knal Arena zit wel in deze app en lijkt erop.'}
].map(x=>Object.assign(x,{echt:1}));
const KLEUREN=['#ffb35c','#79c267','#6fb1ff','#c79bff','#ff9fb6','#8fd8d2'];
let vak=null,nu=null,weghalen=false;
// CrazyGames biedt zelf een speel-link (/embed/) aan voor andere websites; de gewone spelpagina weigert dat
function speelLink(h){
  const m=h.match(/^https?:\/\/(?:www\.|kids\.)?crazygames\.[a-z.]+\/(?:[a-z]{2}(?:[-_][a-z]{2})?\/)?(?:game|spel|spiel|jeu|juego|gioco|jogo|gra|embed)\/([\w-]+)/i)||
    h.match(/^https?:\/\/games\.crazygames\.com\/\w+\/([\w-]+)/i);
  return m?'https://www.crazygames.com/embed/'+m[1]:'';
}
// Playgama: hun export-pagina's zijn bedoeld om in te sluiten (gemeten: spel en geluid werken); knoppen naar hun site openen niets
const isPG=u=>/^https:\/\/playgama\.com\//.test(u);
const isCG=u=>/^https?:\/\/([\w-]+\.)*crazygames\.[a-z.]+(\/|$)/i.test(u);
const site=u=>{try{return new URL(u).hostname.replace(/^www\./,'');}catch(e){return 'De maker';}};
// Vraagt of een spel in de app mag en haalt de foto op. Er opent nooit vanzelf een andere website: mag het niet (nee), dan zegt de app dat zelf
async function nakijken(s){
  const d=await fetch('/api/web?kan='+encodeURIComponent(s.u)+'&foto=1').then(r=>r.json()),mag=d.inApp!==false||(isCG(s.u)&&d.zeker===false);
  if(!mag&&isCG(s.u)){zet('la_speelhal_eigen',mijn().filter(y=>y.u!==s.u));zet('la_speelhal_laatst',laatst().filter(y=>y.u!==s.u));if(scherm==='profiel')toon();return false;}
  const l=mijn(),x=l.find(y=>y.u===s.u);
  if(x){x.nee=!mag;delete x.apart;if(/^https:\/\//.test(d.foto||''))x.foto=d.foto;if(d.zeker!==false)x.ok=2;zet('la_speelhal_eigen',l);if(scherm==='profiel')toon();}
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
  if(ECHT)uit.filter(s=>s.ok!==2||speelLink(s.u)).concat(laatst().filter(s=>isCG(s.u)&&!SPELLEN.concat(uit).some(y=>y.u===s.u))).forEach(s=>nakijken(s).catch(()=>{}));
}
const $=id=>document.getElementById(id);
const esc=t=>String(t==null?'':t).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const ruw=(k,leeg)=>{try{return JSON.parse(localStorage.getItem(k))||leeg;}catch(e){return leeg;}};
const zetRuw=(k,x)=>{try{localStorage.setItem(k,JSON.stringify(x));return true;}catch(e){return false;}};
const profielen=()=>{const p=ruw('la_speelhal_profielen',{});return {actief:p.actief||'',lijst:p.lijst&&typeof p.lijst==='object'?p.lijst:{}};};
let gast=false,geheugen={}; // een gast: alles alleen in het geheugen, weg na sluiten
const ik=()=>{if(gast)return null;const p=profielen(),x=Object.prototype.hasOwnProperty.call(p.lijst,p.actief)&&p.lijst[p.actief];return x?{mail:p.actief,naam:x.naam}:null;};
const lees=k=>{const p=ik(),l=p?ruw(k+'__'+p.mail,[]):geheugen[k];return Array.isArray(l)?l:[];};
const zet=(k,l)=>{const p=ik();if(p)return zetRuw(k+'__'+p.mail,l);geheugen[k]=l;return true;};
let scherm='start',mailNieuw='',gevonden=null,zoekNr=0;
// Weg: spellen die in de app "geen toegang" geven, ook als ze nog in een oud profiel staan (gemeten in echte Chrome)
const WEG=/play-games\.com|playhop\.|yandex\.|miniplay\.com|schoolboy-escape-3|vlogger/i;
const mijn=()=>lees('la_speelhal_eigen').filter(s=>s&&/^https?:\/\//i.test(s.u)&&!WEG.test(s.u)&&!(s.nee&&isCG(s.u)));

function maak(){
  const st=document.createElement('style');
  st.textContent=`
#speelhal{position:fixed;inset:0;z-index:10040;display:none;overflow-y:auto;-webkit-overflow-scrolling:touch;background:#000;color:#fff;text-align:left}
#speelhal *{box-sizing:border-box}
#speelhal button{font-family:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent}
#speelhal button:focus-visible{outline:3px solid #fff;outline-offset:2px}
#speelhal .sh-in{width:min(980px,100%);margin:0 auto;padding:calc(12px + env(safe-area-inset-top)) 16px calc(60px + env(safe-area-inset-bottom))}
#speelhal .sh-pil{min-height:44px;padding:9px 16px;border-radius:12px;border:0;background:#26272c;color:#fff;font-size:15px;font-weight:600;white-space:nowrap}
#speelhal .sh-kop{display:flex;justify-content:space-between;gap:10px}
#speelhal .sh-wie{display:flex;gap:8px;min-width:0}
#speelhal .sh-kop .sh-pil{flex:none;white-space:nowrap}
#speelhal .sh-kop .sh-ik{flex:0 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis}
#speelhal .sh-in2{max-width:420px;margin:0 auto}
#speelhal .sh-in2 form{margin:8px 0 0}
#speelhal .sh-in2 p{font-size:15px;line-height:1.5;color:#c9ccd4;margin:10px 2px}
#speelhal .sh-in2 label{display:block;font-size:17px;font-weight:600;margin-top:22px}
#speelhal .sh-breed{display:block;width:100%;min-height:52px;margin-top:10px;font-size:17px}
#speelhal h1{font-size:36px;line-height:1.1;font-weight:800;letter-spacing:-1px;margin:22px 0 14px;color:#fff}
#speelhal h2{font-size:19px;font-weight:700;margin:28px 0 12px;color:#fff}
#speelhal form{display:flex;gap:6px;background:#fff;border-radius:14px;padding:5px}
#speelhal form:focus-within{box-shadow:0 0 0 3px #ffb35c}
#speelhal input{flex:1;min-width:0;border:0!important;outline:0;box-shadow:none!important;background:transparent!important;color:#111!important;-webkit-text-fill-color:#111;font-size:17px!important;padding:12px!important;font-family:inherit}
#speelhal input::placeholder{color:#5d6069!important;-webkit-text-fill-color:#5d6069;opacity:1}
#speelhal form button{border:0;border-radius:10px;min-height:46px;padding:0 16px;background:#ffb35c;color:#2b1700;font-size:16px;font-weight:700}
#speelhal .sh-meld{min-height:22px;margin:8px 2px 0;font-size:15px;line-height:1.45;color:#fff}
#speelhal .sh-rij{display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:14px}
#speelhal .sh-spel{position:relative;min-width:0}
#speelhal .sh-spel>button:first-child{display:block;width:100%;border:0;padding:0;border-radius:16px;overflow:hidden;background:#17181c;color:#fff;text-align:left}
#speelhal .sh-plaat{position:relative;display:flex;align-items:center;justify-content:center;aspect-ratio:4/3;font-size:48px}
#speelhal .sh-plaat img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block}
#speelhal details{margin-top:34px;font-size:15px;line-height:1.5;color:#fff}
#speelhal summary{min-height:44px;display:flex;align-items:center;cursor:pointer;font-weight:600}
#speelhal details ul{margin:0;padding-left:20px;columns:2 220px}
#speelhal details a{color:#ffcf94;display:inline-block;padding:3px 0}
#speelhal .sh-naam{display:block;padding:9px 12px 11px;font-size:15px;font-weight:700;line-height:1.25;overflow-wrap:anywhere}
#speelhal .sh-naam small{display:block;font-size:13px;font-weight:500;color:#b4b7c0}
#speelhal .sh-weg{position:absolute;top:2px;right:2px;width:42px;height:42px;border:0;background:none;padding:7px}
#speelhal .sh-weg i{display:block;width:28px;height:28px;line-height:28px;border-radius:50%;background:#000;color:#fff;font-size:13px;font-style:normal;text-align:center}
#shSpeler{position:fixed;inset:0;z-index:100000;display:none;flex-direction:column;background:#000}
#shSpeler .sh-balk{display:flex;align-items:center;gap:8px;padding:calc(6px + env(safe-area-inset-top)) 8px 6px;background:#000;color:#fff}
#shSpeler .sh-balk b{flex:1;min-width:0;font-size:15px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;text-align:center}
#shSpeler button{min-height:44px;padding:8px 14px;border-radius:12px;border:0;background:#26272c;color:#fff;font:600 15px/1.2 inherit;font-family:inherit;cursor:pointer;white-space:nowrap}
#shSpeler iframe{flex:1;width:100%;border:0;background:#fff}
@media(max-width:480px){#speelhal .sh-rij{grid-template-columns:1fr 1fr;gap:12px}#speelhal h1{font-size:31px}}`;
  document.head.appendChild(st);
  vak=document.createElement('div');vak.id='speelhal';vak.setAttribute('role','dialog');vak.setAttribute('aria-label','Speelhal');
  vak.innerHTML='<div class="sh-in"><div class="sh-kop"><button class="sh-pil" id="shTerug">← Terug</button><span class="sh-wie"><button class="sh-pil sh-ik" id="shIk"></button><button class="sh-pil" id="shUit">Uitloggen</button></span></div><h1 id="shTitel">Speelhal</h1>'+
    '<form id="shPlak"><input id="shIn" type="text" autocomplete="off" autocapitalize="off" enterkeyhint="search" aria-label="Zoek een spel of plak een link" placeholder="Zoek een spel of plak een link"><button>Zoek</button></form><div class="sh-meld" id="shMeld" role="status"></div>'+
    '<div id="shLijst"></div></div>';
  document.body.appendChild(vak);
  const sp=document.createElement('div');sp.id='shSpeler';
  sp.innerHTML='<div class="sh-balk"><button id="shStop">← Spellen</button><b id="shNaam"></b><button id="shGroot">⛶ Groot</button></div><div id="shVak" style="flex:1;display:flex;min-height:0"></div>';
  document.body.appendChild(sp);
  $('shTerug').onclick=()=>{if(scherm==='start'||(scherm==='inlog'&&!ik()&&!gast))vak.style.display='none';else naar(scherm==='naam'||scherm==='code'?'inlog':'start');};
  $('shIk').onclick=()=>naar(ik()?'profiel':'inlog');
  $('shUit').onclick=()=>{const p=profielen();p.actief='';zetRuw('la_speelhal_profielen',p);gast=false;geheugen={};naar('inlog');};
  $('shStop').onclick=stop;
  $('shGroot').onclick=()=>{const f=$('shVak'),g=f.requestFullscreen||f.webkitRequestFullscreen;if(g){const r=g.call(f);if(r&&r.catch)r.catch(()=>{});}};
  let typT=0;$('shPlak').onsubmit=e=>{e.preventDefault();const t=$('shIn').value.trim();if(isLink(t))toevoegen(t);else if(t){clearTimeout(typT);$('shIn').blur();zoek(t);}};
  // Een link plakken (Ctrl+V) bewaart meteen
  // Zoekt al tijdens het typen, zodat je nooit het startscherm (met Minecraft) onder je zoekwoord ziet staan
  $('shIn').addEventListener('input',()=>{clearTimeout(typT);const t=$('shIn').value.trim();if(!t){if(scherm==='zoek')naar('start');return;}if(isLink(t)||/^https?:/i.test(t)||t.length<2)return;typT=setTimeout(()=>{if($('shIn').value.trim()===t&&(scherm==='start'||scherm==='zoek'))zoek(t);},350);});
  $('shIn').addEventListener('paste',e=>{const t=(e.clipboardData&&e.clipboardData.getData('text')||'').trim();if(isLink(t)){e.preventDefault();$('shIn').value=t;toevoegen(t);}});
  $('shLijst').onsubmit=e=>{e.preventDefault();const v=e.target.querySelector('input').value.trim();
    if(e.target.id==='shMail'){const m=v.toLowerCase();if(!/^[^\s@"'<>]+@[^\s@"'<>]+\.[a-z]{2,}$/.test(m)){$('shFout').textContent='Dit is geen goed e-mailadres. Er moet een @ in, zoals naam@gmail.com.';return;}
      metMail(m);}
    if(e.target.id==='shCode')codeNakijken(v);
    if(e.target.id==='shNaamKies'){if(!v){$('shFout').textContent='Typ eerst een naam.';return;}
      const m=mailNieuw||(ik()||{}).mail;if(!m)return;const p=profielen(),eerste=!Object.keys(p.lijst).length;p.lijst[m]={naam:v.slice(0,20)};
      if(!zetRuw('la_speelhal_profielen',p)){$('shFout').textContent='Bewaren lukt niet op dit apparaat.';return;}
      // Het eerste profiel krijgt de spellen die al op dit apparaat stonden
      if(eerste){for(const k of ['la_speelhal_eigen','la_speelhal_laatst']){const o=ruw(k,[]);if(Array.isArray(o)&&o.length)zetRuw(k+'__'+m,o);}}
      if(mailNieuw)inloggen(m);else naar('profiel');}};
  $('shLijst').onclick=e=>{const b=e.target.closest('button');if(!b)return;
    if(b.id==='shWeghalen'){weghalen=!weghalen;toon();return;}
    if(b.dataset.weg){zet('la_speelhal_eigen',mijn().filter(s=>s.u!==b.dataset.weg));zet('la_speelhal_laatst',laatst().filter(s=>s.u!==b.dataset.weg));toon();return;}
    if(b.dataset.wie){metMail(b.dataset.wie);return;}
    if(b.id==='shOpnieuw'){metMail(codeMail);return;}
    if(b.id==='shGoogleUit'){fout('Inloggen met Google komt eraan. Typ nu eerst je e-mail.');return;}
    if(b.id==='shMinecraft'){fout('Inloggen met Minecraft kan nog niet. Typ nu eerst je e-mail.');return;}
    if(b.id==='shGast'){gast=true;geheugen={};naar('start');return;}
    if(b.id==='shMeer'){zoek(gevonden.q,gevonden.p+1);return;}
    const s=alle().find(x=>x.u===b.dataset.u);if(s)speel(s);};
}
// Laatst gespeeld: hele spellen, zodat ook een gezocht spel terugkomt (vroeger stond er alleen het adres)
const laatst=()=>lees('la_speelhal_laatst').map(x=>typeof x==='string'?mijn().concat(SPELLEN).find(s=>s.u===x):x).filter(s=>s&&/^https:\/\//.test(s.u)&&s.n&&!WEG.test(s.u)&&!(s.nee&&isCG(s.u)));
const alle=()=>mijn().concat(SPELLEN,ECHTE,gevonden?gevonden.l:[],laatst());
const isLink=t=>/https?:\/\/\S+/i.test(t)||/^[\w-]+(\.[\w-]+)*\.[a-z]{2,}(\/\S*)?$/i.test(t);
function naar(x){scherm=x;if(x==='profiel')oudeOmzetten();weghalen=false;if(x!=='naam')mailNieuw=x==='inlog'?'':mailNieuw;if(x==='start'||x==='profiel'){mailNieuw='';gevonden=null;zoekNr++;$('shIn').value='';}$('shMeld').textContent='';toon();vak.scrollTop=0;}
// Inloggen met een code per e-mail (api/mailcode.js). Zolang de maildienst nog niet is ingesteld, gaat het zonder code verder.
let codeMail='',codeBon='',mailBezig=false;
const fout=t=>{const f=$('shFout');if(f)f.textContent=t;};
const verder=m=>{if(Object.prototype.hasOwnProperty.call(profielen().lijst,m))inloggen(m);else{mailNieuw=m;naar('naam');}};
const mailcode=b=>fetch('/api/mailcode',b?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(b)}:undefined).then(async r=>Object.assign({ok:r.ok},await r.json()));
// Google: de knop komt van Google zelf en laat de Google-accounts van deze computer zien. Werkt zodra GOOGLE_ID in Vercel staat.
let googleId=null,naamTip='';
async function googleKnop(){
  if(!ECHT)return;
  try{
    if(googleId===null)googleId=(await mailcode()).google||'';
    if(!googleId||scherm!=='inlog')return;
    if(!(window.google&&google.accounts&&google.accounts.id)){await new Promise((ja,nee)=>{const s=document.createElement('script');s.src='https://accounts.google.com/gsi/client?hl=nl';s.onload=ja;s.onerror=nee;document.head.appendChild(s);});}
    if(!googleKnop.klaar){google.accounts.id.initialize({client_id:googleId,callback:metGoogle});googleKnop.klaar=true;}
    const v=$('shGoogle');if(!v)return;
    v.innerHTML='';google.accounts.id.renderButton(v,{type:'standard',theme:'outline',size:'large',text:'signin_with',locale:'nl',width:Math.min(v.clientWidth||320,400)});
  }catch(e){}
}
async function metGoogle(antwoord){
  fout('Even wachten…');
  try{const d=await mailcode({google:antwoord.credential});if(scherm!=='inlog')return;if(!d.ok||!d.mail){fout('Inloggen met Google lukt nu niet. Probeer het nog een keer.');return;}naamTip=d.naam||'';verder(d.mail);}
  catch(e){fout('Geen verbinding. Kijk of je internet hebt.');}
}
async function metMail(m){
  if(mailBezig)return;mailBezig=true;const van=scherm;fout('Even wachten…');
  try{
    const aan=ECHT&&(await mailcode()).aan;if(scherm!==van)return;
    if(!aan){verder(m);return;}
    const d=await mailcode({mail:m});if(scherm!==van)return;
    naamTip='';if(!d.ok){fout(d.fout==='vaak'?'Je hebt al een paar keer een code gevraagd. Wacht 10 minuten en probeer het dan opnieuw.':'De mail sturen lukt nu niet. Probeer het straks nog een keer, of speel als gast.');return;}
    codeMail=m;codeBon=d.bon;naar('code');if(van==='code')fout('Er is een nieuwe code gestuurd.');
  }catch(e){if(scherm===van)fout('Geen verbinding. Kijk of je internet hebt.');}finally{mailBezig=false;}
}
async function codeNakijken(c){
  if(!/^\d{3}\s?\d{3}$/.test(c)){fout('De code heeft 6 cijfers.');return;}
  if(mailBezig)return;mailBezig=true;fout('Even kijken…');
  try{const d=await mailcode({mail:codeMail,code:c,bon:codeBon});if(scherm!=='code')return;
    if(d.goed)verder(codeMail);else fout(d.fout==='oud'?'Deze code is te oud. Vraag een nieuwe.':d.fout==='vaak'?'Te vaak geprobeerd. Vraag een nieuwe code.':'Dat is niet de goede code. Kijk nog eens in je mail.');
  }catch(e){fout('Geen verbinding. Kijk of je internet hebt.');}finally{mailBezig=false;}
}
function inloggen(m){const p=profielen();p.actief=m;zetRuw('la_speelhal_profielen',p);gast=false;geheugen={};naar('start');}
async function zoek(q,p){
  p=p||0;const nr=++zoekNr,w=q.toLowerCase().split(/\s+/).filter(x=>x&&!/^(spel|spellen|spelletjes?|games?)$/.test(x));
  // 'school boy' vindt ook 'Schoolboy'
  const eigen=mijn().concat(SPELLEN).filter(s=>{const t=(s.n+' '+(s.g||'')+' '+(s.z||'')).toLowerCase();return w.length&&(w.every(x=>t.includes(x))||t.replace(/[^a-z0-9]/g,'').includes(w.join('')));});
  const echt=ECHTE.filter(x=>x.z.test(q));
  if(!p){gevonden={q,p:0,l:echt.concat(eigen),meer:false,bezig:true};scherm='zoek';}else gevonden.bezig=true;
  $('shMeld').textContent='';
  toon();if(!p)vak.scrollTop=0;
  try{
    if(!ECHT)throw 0;
    if(!p)echt.filter(x=>!x.foto).forEach(x=>fetch('/api/web?kan='+encodeURIComponent(x.u)+'&foto=1').then(r=>r.json()).then(d=>{if(/^https:\/\//.test(d.foto||'')){x.foto=d.foto;if(nr===zoekNr)toon();}}).catch(()=>{}));
    const d=await fetch('/api/games?q='+encodeURIComponent(q)+'&p='+p).then(r=>{if(!r.ok)throw 0;return r.json();});
    if(nr!==zoekNr)return;
    const er=new Set(gevonden.l.map(s=>s.u));
    gevonden.l=gevonden.l.concat(d.spellen.filter(s=>speelLink(s.u)===s.u&&!er.has(s.u)));gevonden.p=p;gevonden.meer=!!d.meer;
  }catch(e){if(nr!==zoekNr)return;gevonden.fout=true;}
  gevonden.bezig=false;toon();
}
function tegel(s,weg){
  return '<div class="sh-spel"><button data-u="'+esc(s.u)+'"><span class="sh-plaat" style="background:'+KLEUREN[s.n.length%KLEUREN.length]+'"><span aria-hidden="true">🎮</span>'+
    (s.foto?'<img src="'+esc(s.foto)+'" alt="" loading="lazy" referrerpolicy="no-referrer">':'')+'</span><span class="sh-naam">'+esc(s.n)+
    (s.nee?'<small>Mag niet in de app</small>':s.echt?'<small>'+(s.l||'Opent op eigen website')+'</small>':isCG(s.u)?'<small>CrazyGames, 13+</small>':s.t?'<small>Met toetsenbord</small>':isPG(s.u)?'<small>Playgama</small>':s.s&&s.m?'<small>van '+esc(s.m)+'</small>':'')+'</span></button>'+(weg?'<button class="sh-weg" data-weg="'+esc(s.u)+'" aria-label="'+esc(s.n)+' weghalen"><i>✕</i></button>':'')+'</div>';
}
function toon(){
  const p=ik(),rij=(l,weg)=>'<div class="sh-rij">'+l.map(s=>tegel(s,weg)).join('')+'</div>',deel=(t,l,weg)=>l.length?'<h2>'+t+'</h2>'+rij(l,weg):'';
  const inlog=scherm==='inlog'||scherm==='naam'||scherm==='code';
  $('shIk').textContent=p?'👤 '+p.naam:'Inloggen';$('shIk').style.display=inlog?'none':'';$('shUit').style.display=p&&!inlog?'':'none';
  $('shPlak').style.display=inlog||scherm==='profiel'?'none':'';
  $('shTitel').textContent={inlog:'Wie speelt er?',code:'Kijk in je mail',naam:'Kies je naam',profiel:'Jouw profiel'}[scherm]||'Speelhal';
  const naamVeld=(knop,naam)=>'<label for="shNieuw">Welke naam wil je gebruiken?</label><form id="shNaamKies"><input id="shNieuw" type="text" maxlength="20" autocomplete="off" placeholder="Jouw profielnaam" value="'+esc(naam)+'"><button>'+knop+'</button></form><p id="shFout" role="alert"></p>';
  let h='';
  if(scherm==='inlog'){
    const l=Object.entries(profielen().lijst);
    h='<div class="sh-in2">'+l.map(([m,x])=>'<button class="sh-pil sh-breed" data-wie="'+esc(m)+'">👤 '+esc(x.naam)+'</button>').join('')+
      '<div id="shGoogle" style="min-height:62px;display:flex;justify-content:center;align-items:end"><button class="sh-pil sh-breed" id="shGoogleUit">Google</button></div><button class="sh-pil sh-breed" id="shMinecraft">Minecraft</button>'+
      '<label for="shAdres">'+(l.length?'Of typ een andere e-mail':'Of typ je e-mail')+'</label><form id="shMail" novalidate><input id="shAdres" type="email" autocomplete="email" autocapitalize="off" placeholder="naam@gmail.com"><button>Verder</button></form><p id="shFout" role="alert"></p>'+
      '<p>Gmail, Outlook, Ziggo of een andere e-mail: alles mag. We gebruiken je e-mail alleen om in te loggen. We vragen nooit om je wachtwoord.</p>'+
      '<button class="sh-pil sh-breed" id="shGast">Speel als gast</button><p>Als gast wordt er niets opgeslagen.</p></div>';
  }else if(scherm==='code')h='<div class="sh-in2"><p style="overflow-wrap:anywhere">We hebben een code gestuurd naar '+esc(codeMail)+'. Zie je niets? Kijk dan ook bij ongewenste mail.</p>'+
      '<label for="shCijfers">Typ de code</label><form id="shCode" novalidate><input id="shCijfers" type="text" inputmode="numeric" autocomplete="one-time-code" maxlength="7" placeholder="123456"><button>Verder</button></form><p id="shFout" role="alert"></p>'+
      '<button class="sh-pil sh-breed" id="shOpnieuw">Stuur een nieuwe code</button></div>';
  else if(scherm==='naam')h='<div class="sh-in2">'+naamVeld('Klaar',naamTip)+'</div>';
  else if(scherm==='profiel'&&p){
    const m=mijn(),v=laatst().filter(s=>!s.nee).slice(0,10);
    h='<div class="sh-in2"><p style="overflow-wrap:anywhere">E-mail: '+esc(p.mail)+'</p>'+naamVeld('Bewaar',p.naam)+'</div>'+deel('Verder spelen',v)+deel('Opgeslagen spellen',m,weghalen)+
      (m.length?'<button class="sh-pil" id="shWeghalen" style="margin-top:14px">'+(weghalen?'Klaar':'Spel weghalen')+'</button>':'')+
      '<p style="font-size:15px;line-height:1.5;color:#c9ccd4;margin:26px 2px 12px">Sommige spellen onthouden zelf je level in deze browser. Andere spellen beginnen altijd opnieuw. Dat bepaalt de maker van het spel.</p>';
  }else if(scherm==='zoek'){
    const g=gevonden;h='<h2>Zoeken: '+esc(g.q)+'</h2>'+(g.l.length?rij(g.l):'')+
      (g.bezig?'<p>Even zoeken…</p>':g.fout?'<p>'+(ECHT?'Verder zoeken lukt nu niet. Probeer het zo nog een keer.':'Zoeken naar meer games werkt alleen in de echte app.')+'</p>':!g.l.length?'<p>Niets gevonden. Probeer een ander woord.</p>':'')+
      (g.meer&&!g.bezig&&!g.fout?'<button class="sh-pil" id="shMeer" style="margin-top:16px">Meer games</button>':'');
  }else{
    h='<div style="margin-top:16px">'+rij(START.map(k=>SPELLEN.concat(ECHTE).find(s=>s.k===k)).filter(Boolean).slice(0,10))+'</div>'+
    '<details id="shMakers"><summary>Wie maakte deze spellen?</summary><p>De spellen en foto\'s zijn van hun makers. Spellen van Scratch hebben de licentie <a href="https://creativecommons.org/licenses/by-sa/2.0/deed.nl" target="_blank" rel="noopener">CC BY-SA 2.0</a>.</p><ul>'+
    SPELLEN.map(s=>'<li><a href="'+esc(s.s?'https://scratch.mit.edu/projects/'+s.s+'/':s.u)+'" target="_blank" rel="noopener">'+esc(s.n)+'</a>: '+esc(s.m)+(s.s?' (Scratch)':'')+'</li>').join('')+'</ul></details>';
  }
  $('shLijst').innerHTML=h;
  if(scherm==='inlog')googleKnop();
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
  let u=null;const link=(t.match(/https?:\/\/\S+/i)||[])[0]||(/^\S+\.[a-z]{2,}(\/\S*)?$/i.test(t)?'https://'+t:'');
  try{if(link)u=new URL(link);}catch(e){}
  if(!u){zeg('Dit is geen link. Ga naar het spel op internet, kopieer de link bovenin en plak die hier.');$('shIn').select();return;}
  // Speciale speel-links die deze websites zelf aanbieden voor andere websites
  let m;
  if((m=u.href.match(/scratch\.mit\.edu\/projects\/(\d+)/)))u=new URL('https://scratch.mit.edu/projects/'+m[1]+'/embed');
  const cg=speelLink(u.href);
  if(isCG(u.href)&&!cg){zeg('Dit is nog geen spel. Klik op CrazyGames eerst op een spel en kopieer dan de link bovenin.');$('shIn').select();return;}
  if(cg)u=new URL(cg);
  if(WEG.test(u.href)){zeg('Dit spel geeft in de app geen toegang. Zoek een ander spel, dat speelt wel in de app.');$('shIn').select();return;}
  const naam=m?'Scratch-spel '+m[1]:naamVan(u);
  const al=mijn().concat(SPELLEN).find(s=>s.u===u.href),laat=x=>{gevonden={q:x.n,p:0,l:[x],meer:false,bezig:false};zoekNr++;scherm='zoek';toon();};
  $('shIn').value='';
  if(al){zeg('Dit spel staat er al.');laat(al);return;}
  const s={n:naam,u:u.href},l=mijn();l.unshift(s);
  if(!zet('la_speelhal_eigen',l)){zeg('Bewaren lukt niet op dit apparaat.');return;}
  laat(s);zeg('✓ '+naam+(ik()?' is opgeslagen. Je vindt het terug in je profiel.':' staat klaar. Log in als je het wilt opslaan.'));
  if(ECHT)nakijken(s).then(mag=>{const x=mijn().find(y=>y.u===s.u);if(gevonden&&gevonden.l[0]===s){gevonden.l=x?[x]:[];toon();}if(!mag)zeg(naam+' mag van '+(cg?'CrazyGames':site(s.u))+' niet in een andere app. Zoek een spel dat wel in de app speelt.');}).catch(()=>{});
}
function speel(s){
  if(s.echt){ // Subway Surfers gaat bij de eerste klik meteen open; Brawl Stars gaat op een telefoon naar de winkel met de app
    const tel=navigator.userAgent,u=s.arena?(/Android/i.test(tel)?s.android:/iPhone|iPad/i.test(tel)?s.ios:s.u):s.u;
    bericht(s.n,s.b,'Open '+s.n,u,s.arena);if(!s.arena)buiten(u);return;}
  if(!s.nee)zet('la_speelhal_laatst',[{n:s.n,u:s.u,foto:s.foto,m:s.m,s:s.s,t:s.t}].concat(laatst().filter(x=>x.u!==s.u)).slice(0,20));
  if(!ECHT)return bericht(s.n,'Dit is het voorbeeld van je app. Hier is geen internet, dus spelen kan alleen in de echte app.','Open de echte app','https://ryanappz1.vercel.app');
  if(s.nee||(isCG(s.u)&&!speelLink(s.u))){const w=isCG(s.u)?'CrazyGames':site(s.u);
    return bericht(s.n,w+' laat dit spel niet in een andere app spelen. Zoek een ander spel, dat speelt wel in de app.','Toch naar '+w,isCG(s.u)?s.u.replace('/embed/','/game/'):s.u);}
  nu=s;$('shNaam').textContent=s.n;$('shSpeler').style.display='flex';
  // Het spel mag de app zelf niet wegsturen (geen allow-top-navigation); vanuit CrazyGames opent ook geen nieuw tabblad
  // De sterretjes zijn nodig: CrazyGames stuurt door naar een ander adres, en zonder * is het geluid daar geblokkeerd
  $('shVak').innerHTML='<iframe src="'+esc(s.u)+'" title="'+esc(s.n)+'" sandbox="allow-scripts allow-same-origin allow-forms'+(isCG(s.u)||isPG(s.u)?'':' allow-popups')+' allow-modals allow-pointer-lock allow-orientation-lock" allow="autoplay *; fullscreen *; gamepad *" allowfullscreen></iframe>';
  const f=$('shVak').firstChild;f.onload=()=>{try{f.focus();}catch(e){}};
}
function bericht(naam,tekst,knop,u,arena){
  $('shNaam').textContent=naam;$('shSpeler').style.display='flex';
  $('shVak').innerHTML='<div style="margin:auto;max-width:420px;padding:24px;text-align:center;color:#fff;font-size:18px;line-height:1.5"><p style="margin:0 0 20px">'+esc(tekst)+'</p>'+(arena?'<button id="shArena" style="margin:0 0 12px">Speel Knal Arena</button><br>':'')+'<a id="shToch" href="'+esc(u)+'" target="_blank" rel="noopener" style="display:inline-block;padding:10px 16px;border-radius:12px;background:#26262b;color:#fff;font-size:15px;text-decoration:none">'+esc(knop)+'</a></div>';
  if(arena)$('shArena').onclick=()=>{stop();vak.style.display='none';arenaOpen();};
  $('shToch').onclick=e=>{if(buiten(u))e.preventDefault();}; // lukt het venster niet, dan opent de gewone link
}
// Opent een website buiten de app: op een computer in een venster erboven, op een telefoon in een tabblad. Geeft false als de browser het tegenhoudt
function buiten(u){
  let o='';
  if(matchMedia('(min-width:900px) and (pointer:fine)').matches){
    const b=Math.min(1100,screen.availWidth-120),h=Math.min(760,screen.availHeight-120);
    o='popup,width='+b+',height='+h+',left='+Math.round((screen.availWidth-b)/2)+',top='+Math.round((screen.availHeight-h)/2);}
  const w=window.open('about:blank','_blank',o);if(!w)return false;
  try{w.opener=null;w.location.replace(u);}catch(e){}
  return true;
}
function stop(){nu=null;if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});$('shVak').innerHTML='';$('shSpeler').style.display='none';}
window.speelhalOpen=function(){if(!vak)maak();vak.style.display='block';naar(ik()||gast?'start':'inlog');};
speelhalOpen.proef={spellen:SPELLEN,speel}; // voor test/speelhal-test.js
})();
