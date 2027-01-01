// ── 📺 TV kijken: echte zenders via hun eigen websites ──
// hoe: 'app' = site mag in de app staan, 'film' = filmpjes in de speler van de app, 'venster' = de zender staat zichzelf niet toe in een andere app.
// test/tv-test.js controleert met echt internet of de adressen en 'app' nog kloppen.
const ZENDERS=[
  {kop:'▶️ Kijk hier in de app',uitleg:'Gratis. Je blijft in de app.',items:[
    {n:'KIJK',s:'Programma’s van SBS6, Net5, Veronica en SBS9',i:'📺',k:'#5b21b6',hoe:'app',u:'https://www.kijk.nl/'},
    {n:'Films',s:'Films op KIJK, met reclame',i:'🍿',k:'#be123c',hoe:'app',u:'https://www.kijk.nl/films'},
    {n:'Eredivisie',s:'Samenvattingen van ESPN',i:'⚽',k:'#15803d',hoe:'film',q:'ESPN NL Eredivisie samenvatting'},
    {n:'Europees voetbal',s:'Doelpunten Champions League',i:'🏆',k:'#1d4ed8',hoe:'film',q:'Champions League samenvatting highlights'},
    {n:'Oranje',s:'Samenvattingen Nederlands elftal',i:'🦁',k:'#c2410c',hoe:'film',q:'OnsOranje highlights Nederland'},
    {n:'Jeugdjournaal',s:'Het nieuws in filmpjes',i:'📰',k:'#0369a1',hoe:'film',q:'NOS Jeugdjournaal'},
    {n:'TV-gids',s:'Wat is er nu op tv?',i:'🗓️',k:'#475569',hoe:'app',u:'https://www.tvgids.nl/'}]},
  {kop:'🔴 Live tv, gratis',uitleg:'Geen account nodig. Deze zenders willen niet ín een andere app staan. Ze openen daarom in een eigen venster, en de app blijft open.',items:[
    {n:'NPO 1',s:'Nieuws, sport en Oranje live',i:'1️⃣',k:'#c2410c',hoe:'venster',u:'https://npo.nl/start/live/npo1'},
    {n:'NPO 2',s:'Documentaires en nieuws',i:'2️⃣',k:'#0f766e',hoe:'venster',u:'https://npo.nl/start/live/npo2'},
    {n:'NPO 3',s:'Series, films en jeugd',i:'3️⃣',k:'#a21caf',hoe:'venster',u:'https://npo.nl/start/live/npo3'},
    {n:'NPO 1 extra',s:'Nog meer van NPO 1',i:'➕',k:'#9a3412',hoe:'venster',u:'https://npo.nl/start/live/npo1-extra'},
    {n:'NPO 2 extra',s:'Nog meer van NPO 2',i:'➕',k:'#115e59',hoe:'venster',u:'https://npo.nl/start/live/npo2-extra'},
    {n:'NPO Nieuws',s:'Politiek en nieuws',i:'🏛️',k:'#1e40af',hoe:'venster',u:'https://npo.nl/start/live/npo-politiek-en-nieuws'},
    {n:'TV Oost',s:'Overijssel en Nijverdal',i:'📍',k:'#b91c1c',hoe:'venster',u:'https://www.oost.nl/tv/tv-oost/live'}]},
  {kop:'💶 Alleen met een abonnement',uitleg:'Hier moet je voor betalen en inloggen. Vraag het eerst aan degene die betaalt.',items:[
    {n:'RTL live',s:'RTL 4, 5, 7 en 8 via Videoland',i:'📺',k:'#334155',hoe:'venster',u:'https://www.videoland.com/nl'},
    {n:'NLZIET',s:'RTL, SBS en NPO live',i:'📺',k:'#334155',hoe:'venster',u:'https://www.nlziet.nl/nl/'},
    {n:'ESPN',s:'Eredivisie en KNVB Beker live',i:'⚽',k:'#334155',hoe:'venster',u:'https://www.espn.nl/'},
    {n:'Ziggo Sport',s:'Champions League live',i:'🏆',k:'#334155',hoe:'venster',u:'https://www.ziggosport.nl/'},
    {n:'Viaplay',s:'Premier League live',i:'🏴',k:'#334155',hoe:'venster',u:'https://viaplay.com/nl-nl/'}]}
];
function zendersToon(){
  const el=document.getElementById('zenderLijst');if(!el||el.childElementCount)return;
  const voorbeeld=!/vercel\.app$|^localhost$/.test(location.hostname);
  el.innerHTML=(voorbeeld?'<div class="kwk-kaart" style="text-align:left;font-size:13px;color:#fbbf24">⚠️ In deze voorbeeldpagina van Claude speelt de tv niet. Open de echte app op ryanappz1.vercel.app.</div>':'')+
  ZENDERS.map((g,a)=>'<div class="kwk-kaart" style="text-align:left;margin-top:10px"><div class="kwk-titel">'+g.kop+'</div>'+
    '<div style="font-size:13px;color:#cbd5e1;margin-bottom:10px;line-height:1.4">'+g.uitleg+'</div>'+
    '<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,140px),1fr));gap:8px">'+
    g.items.map((z,b)=>'<button class="zender" onclick="zenderOpen('+a+','+b+')" style="background:'+z.k+';color:#fff;border:none;border-radius:14px;padding:12px 10px;cursor:pointer;text-align:left;font-family:inherit;display:flex;flex-direction:column;gap:3px;min-width:0">'+
      '<span style="font-size:22px">'+z.i+'</span><b style="font-size:15px">'+z.n+(z.hoe==='venster'?' <span aria-hidden="true" style="opacity:.7">↗</span>':'')+'</b><span style="font-size:12px;line-height:1.3;opacity:.9">'+z.s+'</span></button>').join('')+'</div></div>').join('');
}
function zenderStil(){ // muziek en radio uit, anders hoor je alles door elkaar
  try{if(muzYt.aan)muzYtStop();document.getElementById('muzAudio').pause();}catch(e){}
  try{if(radioAudio&&!radioAudio.paused)radioStop();}catch(e){}
}
function zenderOpen(a,b){
  const z=ZENDERS[a].items[b];zenderStil();
  if(z.hoe==='app'){netBrowserOpen(z.u);return;}
  if(z.hoe==='film'){homePagina('video');document.getElementById('vidZoekIn').value=z.q;vidZoek();return;}
  if(window.komeetVenster)komeetVenster(z.u);else window.open(z.u,'_blank','noopener');
}
