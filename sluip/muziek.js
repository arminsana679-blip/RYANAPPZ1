// Sluipnacht: eigen muziek, live gemaakt met WebAudio. Elk level heeft een eigen liedje.
// Een maat heeft 16 stapjes. In melodie en akkoorden staat een teken voor een toon van de toonladder (0-9, a-e), een punt is stil.
const MUZIEK=(()=>{
 const MINEUR=[0,2,3,5,7,8,10],SPOOK=[0,2,3,5,7,8,11],MAJEUR=[0,2,4,5,7,9,11];
 const LIED={
  huis:{naam:'Op je tenen',bpm:114,toon:57,ladder:MINEUR,akkoord:[0,5,6,4],klank:'pluk',swing:0,
   boem:'x.....x.x.......',klap:'....x.......x..x',bas:'x..x..x.x..x..o.',
   a:['0.2.4..2.4.7.4..','5.7.9..7.5.4.5..','6.8.6..4.3.4.6..','4...8.6.4.3.1...'],
   b:['7..7..9.7...4...','9..9..a.9...7...','8..8..a.8...6...','8.6.4.6.8...4...']},
  school:{naam:'Nablijven',bpm:124,toon:60,ladder:MAJEUR,akkoord:[0,4,5,3],klank:'fluit',swing:0,
   boem:'x...x...x...x...',klap:'....x.......x...',bas:'..x...x...x...xo',
   a:['4.4.2.4.7...4...','6.6.4.6.8...6...','7.7.5.7.9...7...','5.7.5.3.1.3.1...'],
   b:['7...9.7.4.2.4...','8...b.8.6.4.6...','9...7.5.7.9.7...','a.9.7.5.7...5...']},
  oma:{naam:'Breinaalden',bpm:116,toon:53,ladder:MAJEUR,akkoord:[0,5,3,4],klank:'orgel',swing:.3,
   boem:'x.......x.x.....',klap:'....x.......x...',bas:'x...o...x...o.x.',
   a:['7.9.b...9.7.4...','7.9.c...9.7.5...','7.a.c...a.7.5...','8.b.8.6.4.6.8...'],
   b:['b..b..9.7.......','c..c..9.7.......','a..a..7.5.......','b.a.8.6.8.......']},
  schim:{naam:'Donkere gang',bpm:102,toon:50,ladder:SPOOK,akkoord:[0,0,5,4],klank:'spook',swing:0,
   boem:'x..x......x.....',klap:'........x.......',bas:'x..x..x...x..xo.',
   a:['7.......9...8...','7.......4.......','5...7...9.......','8...6...4.......'],
   b:['7.9.b...9.......','7.9.b...c.......','c...9...7.......','b...8.6.4.......']},
  auto:{naam:'Nachtrit',bpm:128,toon:52,ladder:MINEUR,akkoord:[0,5,2,6],klank:'zaag',swing:0,
   boem:'x...x...x...x...',klap:'....x.......x...',bas:'..xx..xx..xx..xo',
   a:['7..9..b...9.7...','9..7..5...7.9...','b..9..b...d.b...','a..8..6...8.a...'],
   b:['b.b..b.9.7.9.b..','c.c..c.9.7.9.c..','d.d..d.b.9.b.d..','d.c..a.8.a.8.6..']}};
 const hz=m=>440*2**((m-69)/12);
 const graad=(l,g)=>l.toon+l.ladder[g%7]+12*Math.floor(g/7);
 let c=null,uit,echo,ruis;
 function begin(ac,doel){
  c=ac;const druk=ac.createDynamicsCompressor();druk.threshold.value=-16;druk.ratio.value=5;druk.attack.value=.004;druk.release.value=.16;
  uit=ac.createGain();uit.gain.value=.8;uit.connect(druk).connect(doel);
  echo=ac.createGain();echo.gain.value=.28;const d=ac.createDelay(1),f=ac.createBiquadFilter(),t=ac.createGain();d.delayTime.value=.33;f.type='lowpass';f.frequency.value=2400;t.gain.value=.35;
  echo.connect(d);d.connect(f);f.connect(uit);f.connect(t);t.connect(d);
  ruis=ac.createBuffer(1,ac.sampleRate*.4,ac.sampleRate);const r=ruis.getChannelData(0);for(let i=0;i<r.length;i++)r[i]=Math.random()*2-1;}
 function toon(f,n,t,v,vorm,o={}){
  const g=c.createGain(),q=c.createBiquadFilter();q.type='lowpass';q.frequency.setValueAtTime(o.open||6000,n);if(o.dicht)q.frequency.exponentialRampToValueAtTime(o.dicht,n+t);
  g.gain.setValueAtTime(.0001,n);g.gain.linearRampToValueAtTime(v,n+(o.aan||.006));if(o.houd)g.gain.setValueAtTime(v,n+t*.6);g.gain.exponentialRampToValueAtTime(.0006,n+t);
  for(const x of o.stem||[0]){const s=c.createOscillator();s.type=vorm;s.frequency.setValueAtTime(f,n);s.detune.value=x;if(o.val)s.frequency.exponentialRampToValueAtTime(o.val,n+(o.valT||t));s.connect(q);s.start(n);s.stop(n+t+.03);}
  q.connect(g).connect(uit);if(o.echo)g.connect(echo);}
 function sis(n,t,v,soort,f){const b=c.createBufferSource(),q=c.createBiquadFilter(),g=c.createGain();b.buffer=ruis;q.type=soort;q.frequency.value=f;g.gain.setValueAtTime(v,n);g.gain.exponentialRampToValueAtTime(.001,n+t);b.connect(q).connect(g).connect(uit);b.start(n);b.stop(n+t);}
 const boem=(n,v)=>{toon(150,n,.3,v,'sine',{val:44,valT:.11,aan:.002});sis(n,.015,v*.25,'highpass',1500);};
 const klap=(n,v)=>{for(const x of [0,.012,.024])sis(n+x,x>.02?.14:.02,v,'bandpass',1500);};
 const zing={
  pluk:(f,n,v)=>{toon(f,n,.28,v,'triangle',{echo:1});toon(f*2,n,.1,v*.35,'square',{open:3000,echo:1});},
  fluit:(f,n,v)=>toon(f,n,.26,v*.62,'square',{open:2600,stem:[-5,5],echo:1}),
  orgel:(f,n,v)=>{toon(f,n,.24,v*.8,'triangle',{houd:1,echo:1});toon(f*2,n,.24,v*.4,'sine',{houd:1});toon(f*3,n,.12,v*.18,'sine');},
  spook:(f,n,v)=>{toon(f,n,.8,v*.9,'sine',{stem:[-9,9],aan:.05,echo:1});toon(f*2.01,n,.5,v*.18,'triangle',{echo:1});},
  zaag:(f,n,v)=>toon(f,n,.3,v*.42,'sawtooth',{open:4200,dicht:900,stem:[-12,0,12],echo:1})};
 const tel=(l,jacht)=>jacht?Math.max(152,l.bpm*1.3):l.bpm;
 // speelt stapje i van een liedje op tijd n; geeft terug hoe lang het stapje duurt
 function stap(naam,i,n,jacht){
  const l=LIED[naam],d=60/tel(l,jacht)/4,s=i%16,maat=Math.floor(i/16),deel=Math.floor(maat/8)%4,m=maat%4,ak=l.akkoord[m],rust=!jacht&&deel===2&&maat%8<4;
  if(!jacht&&s%2)n+=d*l.swing;
  const root=graad(l,ak)-12*(graad(l,ak)>=57?2:1);
  if(jacht){ // achtervolging: hard, snel, rollende bas
   if(s%4===0)boem(n,.75);if(s%8===4)klap(n,.4);sis(n,s%4===2?.07:.025,s%4===2?.16:.07,'highpass',7500);
   if(s%4)toon(hz(root),n,d*1.1,.3,'sawtooth',{open:900,dicht:220});
   const g=ak+[0,2,4,7][(s+m)%4];if(s%2===0||maat%2)toon(hz(graad(l,g)+12),n,d*1.3,.085,'square',{open:3200,echo:1});
   if(s===0&&maat%2===0)toon(hz(graad(l,ak)+12),n,d*7,.09,'sawtooth',{val:hz(graad(l,ak)+13),stem:[-14,14],open:2600,houd:1});
   if(maat%4===3&&s>11)klap(n,.16+.06*(s-11));
   return d;}
  if(!rust){if(l.boem[s]==='x')boem(n,.7);if(l.klap[s]==='x')klap(n,.3);if(s%2===0)sis(n,s%4===2?.06:.025,s%4===2?.12:.06,'highpass',7500);else if(deel%2)sis(n,.02,.04,'highpass',8500);}
  if(maat%8===7&&s>11)klap(n,.1+.06*(s-11));
  if(l.bas[s]!=='.'){const o=l.bas[s]==='o'?12:0;toon(hz(root+o),n,d*2.2,.36,'triangle',{});toon(hz(root+o),n,d*1.8,.2,'sawtooth',{open:900,dicht:200});}
  if(s===0||(s===8&&deel!==2))for(const x of [0,2,4])toon(hz(graad(l,ak+x)),n,d*(naam==='schim'?14:6),.035,'sawtooth',{open:1100,stem:[-8,8],aan:.03,houd:1});
  const teken=(deel%2?l.b:l.a)[m][s];
  if(teken!=='.'&&!(maat<4&&naam==='schim'))zing[l.klank](hz(graad(l,parseInt(teken,16))+(deel===2||l.toon<56?12:0)),n,.2);
  return d;}
 return{LIED,begin,stap};
})();
