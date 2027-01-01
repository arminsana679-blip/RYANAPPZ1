// 🧰 Klok, Weer, Kalender en Mijn tekst in de speelgoedpark-stijl (uiterlijk: park/handig.css)
(function(){
  const $=id=>document.getElementById(id),ws=$('welcomeScreen');
  if(!ws||typeof window.homePagina!=='function')return;
  const PAGINAS=['klok','weer','kalender','tekst'];let open='';

  // ── Klok: speelgoedklok met echte wijzers, en de tijd in woorden ──

  let cijfers='';
  for(let i=1;i<=12;i++){const a=i*Math.PI/6,x=150+98*Math.sin(a),y=170-98*Math.cos(a);cijfers+=`<text x="${x.toFixed(1)}" y="${(y+10).toFixed(1)}" text-anchor="middle" font-size="29" font-weight="600" fill="#17305c">${i}</text>`;}
  let rand='';for(let i=0;i<12;i++){const a=i*Math.PI/6;rand+=`<circle cx="${(150+131*Math.sin(a)).toFixed(1)}" cy="${(170-131*Math.cos(a)).toFixed(1)}" r="7" fill="${i%2?'#ffd23f':'#fff'}"/>`;}
  $('kwkTijd').insertAdjacentHTML('beforebegin',`<svg id="hgWijzers" viewBox="0 0 300 330" aria-hidden="true" style="font-family:var(--parkletter)">
<path d="M92 300l-22 26M208 300l22 26" stroke="#17305c" stroke-width="16" stroke-linecap="round"/><circle cx="74" cy="42" r="30" fill="#ffd23f"/><circle cx="226" cy="42" r="30" fill="#ffd23f"/><path d="M150 34V16" stroke="#17305c" stroke-width="12" stroke-linecap="round"/>
<circle cx="150" cy="170" r="146" fill="#e5383b"/>${rand}<circle cx="150" cy="170" r="118" fill="#fff"/>${cijfers}
<g id="hgUur"><path d="M150 176V112" stroke="#17305c" stroke-width="13" stroke-linecap="round"/></g><g id="hgMin"><path d="M150 180V86" stroke="#2f8fe0" stroke-width="9" stroke-linecap="round"/></g><g id="hgSec"><path d="M150 190V78" stroke="#e5383b" stroke-width="3.5" stroke-linecap="round"/></g><circle cx="150" cy="170" r="10" fill="#ffd23f" stroke="#17305c" stroke-width="4"/></svg>`);
  $('kwkTijd').insertAdjacentHTML('afterend','<div id="hgWoorden"></div>');
  const GETAL=['','één','twee','drie','vier','vijf','zes','zeven','acht','negen','tien','elf','twaalf','dertien','veertien'];
  function woorden(h,m){
    const u=x=>GETAL[((x+11)%12)+1],n=x=>GETAL[x];
    if(m===0)return u(h)+' uur';if(m<15)return n(m)+' over '+u(h);if(m===15)return 'kwart over '+u(h);
    if(m<30)return n(30-m)+' voor half '+u(h+1);if(m===30)return 'half '+u(h+1);
    if(m<45)return n(m-30)+' over half '+u(h+1);if(m===45)return 'kwart voor '+u(h+1);return n(60-m)+' voor '+u(h+1);
  }
  window.hgWoorden=woorden;
  function wijzers(){
    if(open!=='klok')return;const d=new Date(),h=d.getHours(),m=d.getMinutes(),s=d.getSeconds();
    const zet=(id,g)=>$(id).setAttribute('transform',`rotate(${g} 150 170)`);
    zet('hgUur',(h%12)*30+m/2);zet('hgMin',m*6+s/10);zet('hgSec',s*6);
    const w='Het is '+woorden(h,m),el=$('hgWoorden');if(el.textContent!==w)el.textContent=w;
  }
  setInterval(wijzers,1000);

  // ── Weer: een getekende lucht die past bij het weer van nu ──
  const WOLK=(x,y,s,k)=>`<g transform="translate(${x} ${y}) scale(${s})"><g class="hg-drijf" fill="${k}"><circle cx="34" cy="30" r="26"/><circle cx="72" cy="20" r="34"/><circle cx="110" cy="32" r="25"/><rect x="10" y="30" width="125" height="27" rx="13"/></g></g>`;
  const ZON='<g stroke="#ffd23f" stroke-width="11" stroke-linecap="round">'+[0,1,2,3,4,5,6,7].map(i=>`<path d="M470 24v-15" transform="rotate(${i*45} 470 82)"/>`).join('')+'</g><circle cx="470" cy="82" r="43" fill="#ffd23f"/><circle cx="456" cy="76" r="5" fill="#17305c"/><circle cx="484" cy="76" r="5" fill="#17305c"/><path d="M454 92q16 15 32 0" fill="none" stroke="#17305c" stroke-width="5" stroke-linecap="round"/>';
  // Het patroon staat er twee keer, 300 boven elkaar, en valt precies 300: zo zie je geen sprong
  function vallen(soort){let r='';for(let i=0;i<46;i++)for(const op of [0,-300]){const x=(i*97)%600,y=(i*i*53+i*31)%300+op;r+=soort==='sneeuw'?`<circle cx="${x}" cy="${y}" r="5" fill="#fff"/>`:`<path d="M${x} ${y}l-5 17" stroke="#dff3ff" stroke-width="5" stroke-linecap="round"/>`;}
    return `<g class="hg-val ${soort}">${r}</g>`;}
  const LUCHT={
    zon:['#3fb0f2','Lekker weer om buiten te spelen! ☀️',()=>ZON+WOLK(60,50,.8,'#fff')],
    half:['#6cbff0','Zon en wolken: prima weer voor buiten. ⛅',()=>ZON+WOLK(360,80,1,'#fff')+WOLK(70,40,.9,'#fff')],
    wolk:['#9db9d0','Veel wolken, maar het is droog. ☁️',()=>WOLK(40,40,1.1,'#fff')+WOLK(240,20,1.2,'#eef3f8')+WOLK(410,60,1,'#fff')],
    mist:['#b9c6d1','Mist! Pas goed op in het verkeer. 🌫️',()=>WOLK(120,40,1.2,'#dfe7ee')+'<g stroke="#fff" stroke-width="15" stroke-linecap="round" opacity=".75"><path d="M40 130H420M150 160H560M30 190H380"/></g>'],
    regen:['#5d85a8','Neem je regenjas of paraplu mee! ☔',()=>vallen('')+WOLK(60,20,1.2,'#dfe7ee')+WOLK(330,10,1.4,'#eef3f8')],
    sneeuw:['#8fb4d6','Sneeuw! Doe je handschoenen aan. ⛄',()=>vallen('sneeuw')+WOLK(60,20,1.2,'#eef3f8')+WOLK(340,10,1.3,'#fff')],
    onweer:['#3d4f78','Onweer! Blijf lekker binnen. ⛈️',()=>vallen('')+WOLK(90,20,1.4,'#b9c6d1')+WOLK(330,20,1.3,'#dfe7ee')+'<path d="M300 96l-32 52h24l-14 44 48-60h-26l18-36z" fill="#ffd23f"/>']};
  const SOORT=[['zon','☀🌤'],['half','⛅'],['wolk','☁'],['mist','🌫'],['regen','🌦🌧'],['sneeuw','🌨❄'],['onweer','⛈']];
  const weerKaart=$('kwkWeerNu').closest('.kwk-kaart');
  weerKaart.insertAdjacentHTML('afterbegin','<svg id="hgLucht" viewBox="0 0 600 240" aria-hidden="true"></svg>');
  $('kwkWeerNu').insertAdjacentHTML('afterend','<div id="hgTip"></div>');
  function lucht(){
    const sp=$('kwkWeerNu').querySelector('span'),e=sp?[...sp.textContent][0]:'',gevonden=SOORT.find(s=>e&&s[1].includes(e));
    const l=LUCHT[gevonden?gevonden[0]:'half'],sneeuw=gevonden&&gevonden[0]==='sneeuw';
    $('hgLucht').innerHTML=`<rect width="600" height="240" fill="${l[0]}"/>${l[2]()}<path d="M0 206Q150 172 320 200T600 188V240H0z" fill="${sneeuw?'#fff':'#4fb04a'}"/><g transform="translate(96 196)"><path d="M-34 0V-34H34V0z" fill="#ffd9b0"/><path d="M-44-32L0-70 44-32z" fill="#e5383b"/><path d="M-9 0V-21H9V0z" fill="#17305c"/></g><g fill="#2f7f2a"><path d="M196 198l20-52 20 52zM232 200l15-40 15 40z"/></g>`;
    $('hgTip').textContent=gevonden?l[1]:'';
  }
  new MutationObserver(lucht).observe($('kwkWeerNu'),{childList:true});lucht();

  // ── Mijn tekst: op een bord, in een kleur die je zelf kiest ──
  const BORD=[['Rood','#c9252b','#fff'],['Geel','#ffd23f','#17305c'],['Blauw','#1f6fb8','#fff'],['Groen','#2f7f2a','#fff'],['Paars','#7a3fc4','#fff'],['Roze','#f9a8cf','#17305c']];
  const toon=$('homeBerichtToon'),kaart=toon.closest('.kwk-kaart');
  const bord=document.createElement('div');bord.id='hgBord';bord.innerHTML='<div id="hgLeeg">Hier komt jouw tekst!</div>';bord.prepend(toon);kaart.before(bord);
  $('homeBerichtIn').insertAdjacentHTML('afterend','<div id="hgKleuren" role="group" aria-label="Kleur van het bord">'+BORD.map((k,i)=>`<button type="button" data-i="${i}" aria-label="${k[0]}" title="${k[0]}" style="background:${k[1]}"></button>`).join('')+'</div>');
  function kleur(i,bewaar){const k=BORD[i]||BORD[0];bord.style.setProperty('--bord',k[1]);bord.style.setProperty('--bordtekst',k[2]);
    $('hgKleuren').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(BORD[b.dataset.i]===k)));
    if(bewaar)try{localStorage.setItem('la_home_tekst_kleur',i);}catch(e){}}
  $('hgKleuren').addEventListener('click',e=>{const b=e.target.closest('button');if(b)kleur(+b.dataset.i,true);});
  let k0=0;try{k0=+localStorage.getItem('la_home_tekst_kleur')||0;}catch(e){}kleur(k0);
  const leeg=()=>{$('hgLeeg').style.display=toon.textContent?'none':'block';};
  new MutationObserver(leeg).observe(toon,{childList:true,characterData:true,subtree:true});leeg();
  // Tijdens het typen zie je de tekst meteen op het bord; pas bij Opslaan wordt hij bewaard
  $('homeBerichtIn').addEventListener('input',e=>{const t=e.target.value.trim();toon.textContent=t;toon.style.display=t?'block':'none';$('homeBerichtMelding').textContent='';});

  const oud=window.homePagina;
  window.homePagina=function(naam){const r=oud.apply(this,arguments);open=PAGINAS.includes(naam)?naam:'';ws.classList.toggle('hg',!!open);wijzers();return r;};
})();
