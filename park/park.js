// 🎡 Speelgoedpark: tekening (zelf gemaakt, geen plaatjes van anderen) en indeling van Home.
(function(){
  const I='#17305c';
  const KL=['#e5383b','#ffd23f','#58c04f','#2f8fe0','#f5842b','#9b5de5','#ef5da8','#22b8a7'];
  function rad(x,y,R){
    let s='';
    for(let i=0;i<8;i++){const a=i*45;s+=`<path d="M0 0V${-R}" transform="rotate(${a})" stroke="#fff" stroke-width="6"/>`;}
    s+=`<circle r="${R}" fill="none" stroke="#e5383b" stroke-width="11"/><circle r="${R*.62}" fill="none" stroke="#ffd23f" stroke-width="6"/>`;
    for(let i=0;i<8;i++){const a=i*45;s+=`<g transform="rotate(${a}) translate(0 ${-R}) rotate(${-a})"><g class="pk-terug"><path d="M0 0V12" stroke="${I}" stroke-width="4"/><path d="M-21 12h42a0 0 0 0 1 0 0v17a15 15 0 0 1-15 15h-12a15 15 0 0 1-15-15z" fill="${KL[i]}"/><path d="M-25 12q25-20 50 0z" fill="#fff"/></g></g>`;}
    return `<g transform="translate(${x} ${y})"><path d="M0 0L-74 ${R+72}M0 0L74 ${R+72}" stroke="${I}" stroke-width="13" stroke-linecap="round"/><g class="pk-draai">${s}</g><circle r="17" fill="#ffd23f" stroke="${I}" stroke-width="6"/></g>`;
  }
  function wolk(x,y,s,k){return `<g transform="translate(${x} ${y}) scale(${s})"><g class="pk-wolk ${k||''}"><path d="M0 40a24 24 0 0 1 8-46 36 36 0 0 1 66-10 27 27 0 0 1 40 22 18 18 0 0 1-4 34z" fill="#fff"/></g></g>`;}
  function ballon(x,y,k,d){return `<g transform="translate(${x} ${y})"><g class="pk-ballon" style="animation-delay:${d}s"><path d="M0 30q-8 26 3 52" fill="none" stroke="${I}" stroke-width="2.5"/><ellipse rx="22" ry="27" fill="${k}"/><path d="M-5 31L0 24l5 7z" fill="${k}"/><ellipse cx="-8" cy="-10" rx="5" ry="8" fill="#fff" opacity=".55"/></g></g>`;}
  function tent(x,y,b,h,k1,k2){
    let d='',n=6,w=b/n;
    for(let i=0;i<n;i++){const l=-b/2+i*w;d+=`<path d="M0 ${-h}L${l} ${-h*.45}V0H${l+w}V${-h*.45}z" fill="${i%2?k2:k1}"/><path d="M${l} ${-h*.45}a${w/2} ${w/2} 0 0 0 ${w} 0z" fill="${i%2?k1:k2}"/>`;}
    return `<g transform="translate(${x} ${y})">${d}<path d="M-16 0V${-h*.24}a16 16 0 0 1 32 0V0z" fill="${I}"/><path d="M0 ${-h}v-30" stroke="${I}" stroke-width="5"/><path d="M0 ${-h-30}l30 9-30 9z" fill="#ffd23f"/></g>`;
  }
  function boom(x,y,s){return `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-6 0h12v-34h-12z" fill="#8a5a33"/><circle cy="-56" r="31" fill="#2f9142"/><circle cx="-10" cy="-64" r="13" fill="#4db35c"/></g>`;}
  function paard(x,k,c){return `<g transform="translate(${x} 0)"><path d="M0-92V-14" stroke="#ffd23f" stroke-width="5"/><g class="pk-paard ${c}"><path d="M-22-44q2-14 20-12 8 0 11-18l6-7 4 8 9 8-3 7-9-1q0 15-5 20l3 19h-7l-5-15h-13l-5 15h-7l4-19q-4-3-3-5z" fill="${k}"/></g></g>`;}
  const BAAN='M-40 404C80 404 120 250 205 214S320 330 385 330 470 150 560 150 640 356 735 356 850 300 930 300 1060 404 1260 404';
  function teken(){
    let palen='';
    [[150,262],[205,214],[260,240],[330,310],[440,290],[500,190],[560,150],[620,200],[680,318]].forEach(p=>palen+=`<path d="M${p[0]} ${p[1]}V450"/>`);
    let trein='';
    ['#ffd23f','#58c04f','#e5383b','#2f8fe0'].forEach((k,i)=>trein+=`<g><g transform="translate(0 -15)"><path d="M-19-12q0-4 5-4h28q5 0 5 4v9a11 11 0 0 1-11 11H-8a11 11 0 0 1-11-11z" fill="${k}"/><circle cy="-22" r="9" fill="#ffd9b0"/><path d="M-9-24a9 9 0 0 1 18 0z" fill="${I}"/></g><animateMotion dur="11s" begin="${-i*.27}s" repeatCount="indefinite" rotate="auto" calcMode="spline" keyPoints="0;1" keyTimes="0;1" keySplines=".4 .1 .6 .9" path="${BAAN}"/></g>`);
    return `<svg viewBox="0 0 1200 520" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">
<circle cx="716" cy="142" r="60" fill="#fff" opacity=".35"/><circle cx="716" cy="142" r="43" fill="#ffd23f"/>
${wolk(610,62,.8)}${wolk(1040,92,.8,'pk-wolk2')}${wolk(380,90,.7,'pk-wolk2')}${wolk(60,170,.7)}
<path d="M0 400Q170 320 360 385T760 372T1200 350V520H0z" fill="#8bd07f"/>
<g stroke="#fff" stroke-width="7">${palen}</g>
<path d="${BAAN}" fill="none" stroke="${I}" stroke-width="13"/><path d="${BAAN}" fill="none" stroke="#f5842b" stroke-width="7"/>
${trein}
${rad(960,232,148)}
<path d="M0 440Q260 400 560 436T1200 420V520H0z" fill="#58b850"/>
${tent(96,462,150,120,'#e5383b','#fff')}
${boom(214,458,.95)}${boom(740,452,.9)}${boom(1150,462,1.15)}${boom(1096,470,.8)}
<g transform="translate(610 476)"><path d="M-96-14H96V0H-96z" fill="#9b5de5"/><path d="M-9-118H9V-14H-9z" fill="#ffd9b0"/>${paard(-66,'#fff','')}${paard(-28,'#ef5da8','b')}${paard(32,'#22b8a7','c')}${paard(70,'#fff','b')}<path d="M0-178L-108-106H108z" fill="#ef5da8"/><path d="M0-178L-36-106H36z" fill="#fff"/><path d="M-108-106h216v10a18 18 0 0 1-36 0 18 18 0 0 1-36 0 18 18 0 0 1-36 0 18 18 0 0 1-36 0 18 18 0 0 1-36 0 18 18 0 0 1-36 0z" fill="#ffd23f"/><circle cy="-184" r="9" fill="#ffd23f"/></g>
${tent(408,478,128,100,'#2f8fe0','#ffd23f')}
<path d="M0 486Q300 462 620 484T1200 474V520H0z" fill="#4fb04a"/>
${ballon(300,330,'#ef5da8',0)}${ballon(334,306,'#ffd23f',-2)}${ballon(790,350,'#e5383b',-4)}${ballon(818,326,'#9b5de5',-1)}
</svg>`;
  }
  window.parkTeken=teken;
  if(!document.getElementById('welcomeScreen')){const f=document.getElementById('frame');if(f){const d=document.createElement('div');d.className='park-beeld';d.innerHTML=teken();f.prepend(d);}return;}
  const zet=(ouder)=>{if(!ouder)return;const d=document.createElement('div');d.className='park-beeld';d.innerHTML=teken();ouder.prepend(d);};
  zet(document.getElementById('homeBanner'));zet(document.getElementById('inlogLaag'));zet(document.getElementById('startPagina'));
  // Hetzelfde naambord ook boven het inloggen
  const bord=document.querySelector('#startPagina .park-bord'),laag=document.getElementById('inlogLaag');
  if(bord&&laag)laag.querySelector(':scope>.park-beeld').after(bord.cloneNode(true));

  // Kaarten per plein bij elkaar, met een bordje erboven
  const PLEINEN=[['spelen','🎠 Speelplein'],['kijken','🎪 Kijktent'],['luisteren','🎺 Muziekplein'],['praten','🎈 Praatplein'],['maken','🖍️ Maakplein'],['handig','🧰 Handige spullen']];
  const grid=document.getElementById('hkGrid');
  if(grid){
    PLEINEN.forEach(([t,naam])=>{
      const h=document.createElement('div');h.className='hk-plein';h.dataset.plein=t;h.textContent=naam;grid.append(h);
      grid.querySelectorAll('.hk-kaart[data-tab="'+t+'"]').forEach(k=>grid.append(k));
    });
    // Ook met het toetsenbord te openen
    grid.querySelectorAll('.hk-kaart').forEach(k=>{k.tabIndex=0;k.setAttribute('role','button');k.addEventListener('keydown',e=>{if(e.target===k&&(e.key==='Enter'||e.key===' ')){e.preventDefault();k.click();}});});
    const oud=window.homeKaartFilter;
    window.homeKaartFilter=function(){oud();grid.querySelectorAll('.hk-plein').forEach(h=>{h.style.display=[...grid.querySelectorAll('.hk-kaart[data-tab="'+h.dataset.plein+'"]')].some(k=>k.style.display!=='none')?'':'none';});};
    window.homeKaartFilter();
  }

  // De oude rode kleur gaat 1 keer weg; daarna wint een zelf gekozen kleur of foto weer
  const ws=document.getElementById('welcomeScreen');
  try{if(!localStorage.getItem('la_park_1')){localStorage.setItem('la_park_1','1');if(!localStorage.getItem('la_welcomeFoto'))localStorage.removeItem('la_welcomeKleur');}}catch(e){}
  function eigen(){let e=false;try{e=!!(localStorage.getItem('la_welcomeKleur')||localStorage.getItem('la_welcomeFoto'));}catch(x){}ws.classList.toggle('park-eigen',e);}
  window.parkTerug=function(){try{localStorage.removeItem('la_welcomeKleur');localStorage.setItem('la_welcomeFoto','');localStorage.setItem('la_welcomeFotoWissel','0');}catch(e){}ws.style.background='';eigen();try{fotoBgToonLijst();}catch(e){}};
  ['kiesWelkomKleur','fotoBgKies'].forEach(n=>{const f=window[n];if(typeof f==='function')window[n]=function(){const r=f.apply(this,arguments);eigen();return r;};});
  eigen();

  // Stilzetten als er een spel over Home heen ligt (scheelt batterij) of als iemand minder beweging wil
  const rustig=window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches;
  const beweeg=aan=>{document.body.classList.toggle('park-stil',!aan);document.querySelectorAll('.park-beeld svg').forEach(s=>{try{aan&&!rustig?s.unpauseAnimations():s.pauseAnimations();}catch(e){}});};
  window.addEventListener('blur',()=>beweeg(false));window.addEventListener('focus',()=>beweeg(true));
  if(rustig)beweeg(false);
})();
