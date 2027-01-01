// ── 🍿 Films kijken: films en tekenfilms van de echte makers (data-pagina="tv") ──
// hoe: 'kanaal' = filmpjes van één officieel YouTube-kanaal (c) via /api/kanaal, speelt in de app
//      (q = zoeken in dat kanaal, m = minimaal zoveel minuten, f = de titel moet hierop lijken),
//      'app' = site mag in de app staan, 'venster' = die site mag niet in een andere app.
// test/tv-test.js controleert met echt internet of alles nog klopt.
const ZENDERS=[
  {kop:'🧸 Tekenfilms',uitleg:'Gratis en hele afleveringen. Ze spelen hier in de app.',items:[
    {n:'Sonic',s:'Sonic Boom',i:'💙',k:'#1d4ed8',hoe:'kanaal',c:'UCDvtBarZLVTPYVNZV8FFI3Q',q:'Sonic Boom',m:10,f:'sonic'},
    {n:'Sonic X',s:'Engels',i:'🦔',k:'#1e40af',hoe:'kanaal',c:'UCzGf0DdUJVrsbcWL3e_tK1Q',q:'Sonic X EP',m:10,f:'sonic'},
    {n:'Sonic van vroeger',s:'Engels',i:'🌀',k:'#0369a1',hoe:'kanaal',c:'UCQeaaygt1I71F15PMa4QTZA',q:'Sonic full episode',m:10},
    {n:'Super Mario',s:'Engels',i:'🍄',k:'#b91c1c',hoe:'kanaal',c:'UCe_nAv6UfY5nn53UQHqm6Dg',q:'Super Show',m:10},
    {n:'Ladybug',s:'Nederlands',i:'🐞',k:'#be123c',hoe:'kanaal',c:'UCCFUKjvGTGygLg-Yh1TGd7A',q:'compilatie',m:5},
    {n:'Toy Story',s:'Stukjes van Pixar, Engels',i:'🤠',k:'#a16207',hoe:'kanaal',c:'UC_IRYSp4auq7hKLvziWVH6w',q:'Toy Story',m:1,f:'toy story|woody|buzz'},
    {n:'Tom en Jerry',s:'Bijna zonder praten',i:'🐭',k:'#c2410c',hoe:'kanaal',c:'UC9trsD1jCTXXtN3xIOIU8gg',q:'Tom and Jerry',m:10,f:'tom'},
    {n:'SpongeBob',s:'Nickelodeon Nederland',i:'🧽',k:'#854d0e',hoe:'kanaal',c:'UCTfMaiRjr3goFg_Iqie2I8g',q:'SpongeBob',m:10,f:'spongebob'},
    {n:'PAW Patrol',s:'Nederlands',i:'🐾',k:'#1d4ed8',hoe:'kanaal',c:'UCefhjBQbDVq0oqpoFBLuJrg',q:'volledige aflevering',m:10},
    {n:'Smurfen',s:'Nederlands',i:'🔵',k:'#0369a1',hoe:'kanaal',c:'UCeR6gZ7LpF-DB-d0clvwY4w',q:'Smurfen',m:10},
    {n:'Bluey',s:'Nederlands',i:'🐶',k:'#0f766e',hoe:'kanaal',c:'UCtjHPDNFNLi_f5MjukpAOWg',q:'',m:10},
    {n:'Masha en de Beer',s:'Nederlands',i:'🐻',k:'#9d174d',hoe:'kanaal',c:'UC_530SGfySfrsI5km21fiXw',q:'',m:5},
    {n:'Peppa Pig',s:'Nederlands',i:'🐷',k:'#be185d',hoe:'kanaal',c:'UCwNR9UNtcgzmRmNewxjsbmg',q:'hele afleveringen',m:10},
    {n:'Brandweerman Sam',s:'Nederlands',i:'🚒',k:'#b91c1c',hoe:'kanaal',c:'UClvCJEdBPQ1QJ6KEBlk-G4Q',q:'',m:10},
    {n:'Shaun het Schaap',s:'Zonder praten',i:'🐑',k:'#166534',hoe:'kanaal',c:'UCS7H8U-n5mINVJjJsaRtGHg',q:'',m:10},
    {n:'Looney Tunes',s:'Ook hele films, Engels',i:'🐰',k:'#6b21a8',hoe:'kanaal',c:'UCU0rIMU3k_AsVA8d6N1B03w',q:'Looney Tunes',m:10,f:'looney|bugs|daffy|tweety'}]},
  {kop:'🇳🇱 Meer tekenfilms in het Nederlands',uitleg:'Gratis, hier in de app.',items:[
    {n:'nijntje',s:'Nederlands',i:'🐰',k:'#c2410c',hoe:'kanaal',c:'UCKvUKaPt2KzudgmnvGewQcQ',q:'',m:8},
    {n:'Bob de Bouwer',s:'Nederlands',i:'👷',k:'#a16207',hoe:'kanaal',c:'UCdWFNmkVyNJox2INJd1BgUg',q:'',m:8},
    {n:'Dora',s:'Nick Jr. Nederland',i:'🎒',k:'#be185d',hoe:'kanaal',c:'UCx_C8BBLJ_s4-0cl54PZuiQ',q:'Dora',m:8,f:'dora'},
    {n:'Winx Club',s:'Nederlands',i:'🧚',k:'#9d174d',hoe:'kanaal',c:'UCtXohkmMPRcz9YuWyH69kUA',q:'volledige aflevering',m:8},
    {n:'Bing',s:'Nederlands',i:'🐇',k:'#166534',hoe:'kanaal',c:'UCatI71u-FprwKcBIbDqFWsg',q:'',m:8},
    {n:'CoComelon',s:'Liedjes, Nederlands',i:'🍉',k:'#0f766e',hoe:'kanaal',c:'UCT3w8xSeYPl1gFnkPwDV_dA',q:'',m:5},
    {n:'Teletubbies',s:'Nederlands',i:'🌈',k:'#6b21a8',hoe:'kanaal',c:'UCWPprpSRxT3Oz00d89v57XA',q:'',m:8},
    {n:'Super Wings',s:'Vliegtuigen',i:'✈️',k:'#b91c1c',hoe:'kanaal',c:'UCdtt14NJVm-wtOQESkAwlnA',q:'',m:8},
    {n:'Eenhoorn Academie',s:'Nederlands',i:'🦄',k:'#86198f',hoe:'kanaal',c:'UCu29M-BCszk5YFqMVJqg4bQ',q:'',m:8},
    {n:'Cartoon Network',s:'Nederland',i:'📺',k:'#334155',hoe:'kanaal',c:'UCceqaG2CbXdKeIV3wv7F-vA',q:'',m:8}]},
  {kop:'🦸 Helden en avontuur',uitleg:'Gratis, hier in de app. De meeste zijn Engels.',items:[
    {n:'Spider-Man',s:'En andere Marvel-helden',i:'🕷️',k:'#b91c1c',hoe:'kanaal',c:'UCxwitsUVNzwS5XBSC5UQV8Q',q:'Spider-Man full episode',m:8},
    {n:'Ninja Turtles',s:'Engels',i:'🐢',k:'#166534',hoe:'kanaal',c:'UCTsgmnXbWotzbR36vU0YPrA',q:'',m:8},
    {n:'Pokémon',s:'Engels',i:'⚡',k:'#a16207',hoe:'kanaal',c:'UC8wrbl5viYtQmRUgdFdf4ew',q:'full episode',m:8},
    {n:'Transformers',s:'Engels',i:'🤖',k:'#1e40af',hoe:'kanaal',c:'UCx7b66RpQRLuOXvItxy0Wxg',q:'',m:8},
    {n:'Batman en vrienden',s:'DC Kids, Engels',i:'🦇',k:'#334155',hoe:'kanaal',c:'UCyu8StPfZWapR6rfW_JgqcA',q:'',m:5},
    {n:'Ben 10',s:'Engels',i:'⌚',k:'#15803d',hoe:'kanaal',c:'UCoWgc1mqe-bcfb_lem7EyOg',q:'',m:8},
    {n:'PJ Masks',s:'Engels',i:'🌙',k:'#1d4ed8',hoe:'kanaal',c:'UCY2jUnU118sVkdj2xafiJ0g',q:'',m:8},
    {n:'Yu-Gi-Oh!',s:'Engels',i:'🃏',k:'#6b21a8',hoe:'kanaal',c:'UCZuVXrpKTUn_KEzRQgFgMWg',q:'',m:8},
    {n:'Hot Wheels',s:'Auto’s, Engels',i:'🏎️',k:'#c2410c',hoe:'kanaal',c:'UClbYzBq_iCnk4Vg4HF1MhfQ',q:'',m:8},
    {n:'Totally Spies',s:'Engels',i:'🕶️',k:'#be185d',hoe:'kanaal',c:'UCeuCusk31pZdvI8ap69A2DA',q:'',m:8},
    {n:'Code Lyoko',s:'Engels',i:'💻',k:'#0369a1',hoe:'kanaal',c:'UCn9zTBZVl6lu72s-6fXttZg',q:'',m:8},
    {n:'Powerpuff Girls',s:'Engels',i:'💗',k:'#9d174d',hoe:'kanaal',c:'UCInXezQxpWgrd7uPKeA6gPQ',q:'',m:8}]},
  {kop:'😂 Grappige tekenfilms',uitleg:'Gratis, hier in de app. In veel van deze filmpjes wordt bijna niet gepraat.',items:[
    {n:'Oggy',s:'En de kakkerlakken',i:'🐱',k:'#1d4ed8',hoe:'kanaal',c:'UC1ghHlhem7676hJfsyoON5Q',q:'',m:8},
    {n:'Zig en Sharko',s:'Bijna zonder praten',i:'🦈',k:'#0369a1',hoe:'kanaal',c:'UCK8bPFkXVfr_czCIEmZ8zYQ',q:'',m:8},
    {n:'Pink Panther',s:'Bijna zonder praten',i:'🐆',k:'#be185d',hoe:'kanaal',c:'UCFeUyPY6W8qX8w2o6oSiRmw',q:'',m:8},
    {n:'Garfield',s:'Engels',i:'😼',k:'#c2410c',hoe:'kanaal',c:'UCgDFVgTnw_W5DftgN2NQApQ',q:'',m:8},
    {n:'Pingu',s:'Bijna zonder praten',i:'🐧',k:'#334155',hoe:'kanaal',c:'UCM88mtSE0zRTn5ae4EbYcuw',q:'',m:8},
    {n:'Booba',s:'Zonder praten',i:'👾',k:'#0f766e',hoe:'kanaal',c:'UCKS1HX4moHCcDBZnM9k4giw',q:'',m:8},
    {n:'Larva',s:'Zonder praten',i:'🐛',k:'#a16207',hoe:'kanaal',c:'UCrFkS_LZfUIJw3YC7ghrKNQ',q:'',m:8},
    {n:'Popeye',s:'Engels',i:'💪',k:'#166534',hoe:'kanaal',c:'UCqvXAiNyn8pd9SVPclWfJTg',q:'',m:8},
    {n:'Woody Woodpecker',s:'Engels',i:'🐦',k:'#b91c1c',hoe:'kanaal',c:'UCB2aeGGPNj7l5Z71bYNqX-Q',q:'',m:8},
    {n:'Inspector Gadget',s:'Engels',i:'🔍',k:'#475569',hoe:'kanaal',c:'UCI-lg_sDdzBtYKVpebqasIA',q:'',m:8}]},
  {kop:'🎬 Films voor grote mensen',uitleg:'Gratis hele films. Kijk eerst samen of de film bij je leeftijd past. Speelt er een niet in Nederland? Kies dan een andere.',items:[
    {n:'Films op KIJK',s:'Gratis, met reclame',i:'🍿',k:'#5b21b6',hoe:'app',u:'https://www.kijk.nl/films'},
    {n:'Actie',s:'Engels',i:'💥',k:'#b91c1c',hoe:'kanaal',c:'UCjBkEAv-bOvEDwyQ-HQ4_EA',q:'',m:60},
    {n:'Bekende acteurs',s:'Engels',i:'⭐',k:'#a16207',hoe:'kanaal',c:'UCXSbCZCU50ijqaYTYe1AAtQ',q:'',m:60},
    {n:'Komedie',s:'Engels',i:'😂',k:'#c2410c',hoe:'kanaal',c:'UCXSbCZCU50ijqaYTYe1AAtQ',q:'comedy',m:60},
    {n:'Spanning',s:'Engels',i:'🕵️',k:'#334155',hoe:'kanaal',c:'UCGBzBkV-MinlBvHBzZawfLQ',q:'',m:60},
    {n:'Cowboyfilms',s:'Engels',i:'🤠',k:'#9a3412',hoe:'kanaal',c:'UCyJYCQ6WaEMhdZAuPo799bA',q:'',m:60},
    {n:'Familiefilms',s:'Voor samen, Engels',i:'👨‍👩‍👧',k:'#166534',hoe:'kanaal',c:'UCvRI1Nyvj9pAyHPzX7AviWQ',q:'',m:60}]},
  {kop:'🎟️ Nieuwe bioscoopfilms',uitleg:'Voorfilmpjes zijn gratis.',items:[
    {n:'Disney-voorfilmpjes',s:'Ook Toy Story 5',i:'🏰',k:'#1d4ed8',hoe:'kanaal',c:'UCHjX8DEVy6ECIRpdGYzHBSA',q:'Toy Story',m:0},
    {n:'Mario-film',s:'Voorfilmpjes van Nintendo',i:'🍄',k:'#b91c1c',hoe:'kanaal',c:'UCuXxydbUjhVtuBt58cI0V8Q',q:'Super Mario Galaxy Movie',m:0,f:'movie|film'}]},
  {kop:'💶 Films kopen op YouTube',uitleg:'De hele films van Toy Story, Sonic en Mario zijn niet gratis. Op YouTube kun je films kopen of huren. Vraag het eerst aan degene die betaalt. YouTube opent in een eigen venster.',items:[
    {n:'YouTube Films',s:'Film kopen of huren',i:'🛒',k:'#b91c1c',hoe:'venster',u:'https://www.youtube.com/feed/storefront'},
    {n:'Mijn YouTube-films',s:'Kijk je gekochte films',i:'▶️',k:'#b91c1c',hoe:'venster',u:'https://www.youtube.com/feed/storefront?bp=ogUCKAQ%3D'}]},
  {kop:'⚽ Voetbal',uitleg:'Gratis, hier in de app.',items:[
    {n:'🔴 Live voetbal',s:'Saudi Pro League op KIJK',i:'⚽',k:'#15803d',hoe:'app',u:'https://www.kijk.nl/programmas/saudi-pro-league'},
    {n:'Eredivisie',s:'Samenvattingen van ESPN',i:'🇳🇱',k:'#166534',hoe:'kanaal',c:'UCXnPiEv1DoUCDAqDUXT9shQ',q:'samenvatting',m:1,f:'samenvatting'}]}
];
function zendersToon(){
  const el=document.getElementById('zenderLijst');if(!el||el.childElementCount)return;
  const voorbeeld=!/vercel\.app$|^localhost$/.test(location.hostname);
  el.innerHTML=(voorbeeld?'<div class="kwk-kaart" style="text-align:left;font-size:13px;color:#fbbf24">⚠️ In deze voorbeeldpagina van Claude spelen de films niet. Open de echte app op ryanappz1.vercel.app.</div>':'')+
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
  if(z.hoe==='kanaal'){zenderKanaal(z);return;}
  if(window.komeetVenster)komeetVenster(z.u);else window.open(z.u,'_blank','noopener');
}
function zenderFilter(l,z){const r=z.f?l.filter(x=>new RegExp(z.f,'i').test(x.titel)):l;return r.length?r:l;}
function zenderKanaal(z){
  homePagina('video');const nr=++vid.vraag;vid.lijst=[];vidToonLijst();vidMeld('⏳ '+z.n+' zoeken...');
  fetch('/api/kanaal?k='+z.c+'&m='+z.m+'&q='+encodeURIComponent(z.q)).then(r=>r.json()).then(d=>{
    if(nr!==vid.vraag)return;
    if(!Array.isArray(d.videos)||!d.videos.length)throw 0;
    vid.lijst=zenderFilter(d.videos,z);vidToonLijst();vidMeld('🍿 '+z.n+': tik op een plaatje om te kijken.');
  }).catch(()=>{if(nr===vid.vraag)vidMeld('❌ '+z.n+' lukt even niet. Probeer het zo nog eens of kies iets anders.');});
}
