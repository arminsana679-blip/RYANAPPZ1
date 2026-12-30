// 🏮 Sluipnacht, deel 2: het spel. Sluip uit huis, pak de sleutels, start de auto en rijd naar school.
(function(){
'use strict';
const $=id=>document.getElementById(id),{PI,sin,cos,abs,min,max,hypot,floor,random}=Math;
const klem=(v,a,b)=>v<a?a:v>b?b:v,kies=a=>a[floor(random()*a.length)],hoekV=(a,b)=>{let d=(b-a)%(2*PI);if(d>PI)d-=2*PI;if(d<-PI)d+=2*PI;return d;};
const schud=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=floor(random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;},cijfers=()=>String(1000+floor(random()*9000));

// ── Bewaren ──
let wie='Armin';try{wie=localStorage.getItem('la_actieve_gebruiker')||'Armin';}catch(e){}
const SLEUTEL='la_sluip_'+wie,MGEWOON=()=>({maat:{papa:1,mama:1,hond:1,schim:1,oma:1,juf:1,bas:1,jij:1},dik:{papa:0,mama:0,hond:0,schim:0,oma:0,juf:0,bas:0,jij:0},levens:0,onzichtbaar:0,snel:0,slaap:0,dag:0});
let bew={geluid:true,muziek:true,stem:true,boven:false,best:0,records:{},kleur:'#e2463c',m:MGEWOON(),spel:null};
try{const o=JSON.parse(localStorage.getItem(SLEUTEL)||'null');if(o&&typeof o==='object'){const m=MGEWOON(),n=o.m||{};bew=Object.assign(bew,o);bew.m=Object.assign(m,n,{maat:Object.assign(m.maat,n.maat),dik:Object.assign(m.dik,n.dik)});}}catch(e){}
function bewaar(){bew.spel=st;try{localStorage.setItem(SLEUTEL,JSON.stringify(bew));}catch(e){}}
const terug=()=>{bewaar();if(parent!==window)parent.postMessage('sluip-dicht','*');else location.href='index.html';};

const DING={kamersleutel:['🗝️','Sleutel van je kamer'],autosleutel:['🔑','Autosleutel'],huissleutel:['🏠','Huissleutel'],koekje:['🦴','Hondenkoekje'],touw:['🪢','Touw'],sokken:['🧦','Sluipsokken'],goud:['🗝️','Gouden sleutel'],zilver:['🔑','Zilveren sleutel']};
// de vier levels; in elk level zoek je sleutels en ontsnap je uit een ander gebouw
const LEVEL={huis:{naam:'Jouw huis',i:'🏠',uitleg:'Papa en mama letten op',start:'kamerstart',h:2.07,slot:['kamer','huis']},
 school:{naam:'School',i:'🏫',uitleg:'Juf Noor en meester Bas zoeken je',start:'schoolstart',h:PI,slot:['school'],plek:['schoolbureau','schoolkast','schoolkluisjes','schoolgym'],deur:[0,86.4],tekst:'De juf laat je nablijven!'},
 oma:{naam:'Oma Toos',i:'👵',uitleg:'Oma is oud, maar ze is snel',start:'omastart',h:PI,slot:['oma'],plek:['omakast','omakist','omaboeken','naaimachine'],deur:[-28,5.7],tekst:'Je moet bij oma blijven slapen!'},
 schim:{naam:'De killer',i:'👻',uitleg:'Het engste level. Hier komt hij wel achter je aan!',start:'schimstart',h:1.2,slot:['schim'],plek:['schimklok','schimspiegel','schimbank','schimtafel'],deur:[-49,6.7],tekst:'Je zit vast in het donkere huis!'}};
const SL={kamer:['kamersleutel'],huis:['huissleutel'],school:['goud','zilver'],oma:['goud','zilver'],schim:['goud','zilver']};
function nieuw(lv='huis'){const p=schud(LEVEL[lv].plek||['bed','kist','kledingkast','boekenkast']);return{level:lv,klaar:false,levens:3,tijd:0,heb:[],op:[],waar:lv==='huis'?{kamersleutel:p[0],autosleutel:p[1]}:{goud:p[0],zilver:p[1]},code:{laptopPapa:cijfers(),laptopMama:cijfers(),kluisWerk:cijfers(),kluisZolder:cijfers(),laptopSem:cijfers()},weet:[],los:[],lichtjes:[],buiten:false,school:false,schimKlaar:false,bezig:true};}
let st=bew.spel&&bew.spel.bezig?bew.spel:nieuw();if(!LEVEL[st.level])st.level='huis';const LV=()=>LEVEL[st.level];
const heb=d=>st.heb.includes(d),op=d=>st.op.includes(d),weet=d=>st.weet.includes(d);

// ── 3D ──
const doek=$('wereld'),TEL=matchMedia('(pointer:coarse)').matches;let R;
$('kTerug').onclick=terug;
try{R=new THREE.WebGLRenderer({canvas:doek,antialias:true,powerPreference:'high-performance'});}catch(e){$('menuTekst').textContent='Dit apparaat kan geen 3D laten zien.';$('kStart').hidden=$('kVerder').hidden=true;return;}
R.toneMapping=THREE.ACESFilmicToneMapping;R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;
const W=Wereld(R,TEL),{S,U,deuren,plekken,lampen}=W,cam=new THREE.PerspectiveCamera(70,1,.04,600);
let scherp=min(devicePixelRatio||1,1.75);function maat(){const w=innerWidth,h=innerHeight;R.setPixelRatio(scherp);R.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();}addEventListener('resize',maat);maat();
const hemi=new THREE.HemisphereLight('#9db4ff','#5a4060',1.2),maan=new THREE.DirectionalLight('#b9c8ff',1.5);maan.castShadow=true;maan.shadow.mapSize.set(TEL?1024:2048,TEL?1024:2048);Object.assign(maan.shadow.camera,{left:-20,right:20,top:20,bottom:-20,near:1,far:90});maan.shadow.bias=-.0006;maan.shadow.normalBias=.04;S.add(hemi,maan,maan.target);
S.fog=new THREE.Fog('#1b2350',25,130);S.background=new THREE.Color('#1b2350');
const bol=[0,1,2,3].map(()=>{const l=new THREE.PointLight('#ffbd73',0,11,1.5);S.add(l);return l;}),lumoL=new THREE.PointLight('#ffca7a',3,7,1.4);S.add(lumoL);

const jij=W.mens({jong:1,trui:'#2f6fb4',hoodie:1,broek:'#33425f',haar:'#5b3721',kapsel:'warrig',schoen:'#c23a30',zool:'#f1ece4',veter:'#f1ece4',oog:'#5a7a4a',kopmaat:1.3,lang:.76});S.add(jij.o);
const sp={x:0,z:0,h:0,y:0,buk:false,auto:false,loop:0,snel:0};
const auto=Object.assign(W.autoPop(bew.kleur),{x:11,z:7,h:0,v:0,stuur:0});S.add(auto.o);
const lumo=W.lumoPop();S.add(lumo);const lu={x:0,y:1.4,z:0};
const nacht=naam=>['beneden','boven','zolder'].includes(naam);
const zone=(x,z)=>z<-80?'zolder':z<-45?'boven':'buiten';
const thuis=(x,z)=>z<-45||(x>-14&&x<14&&z>-20&&z<9);
const kamer=(x,z)=>{for(const g of W.gebouwen)if(x>g.x0-.1&&x<g.x1+.1&&z>g.z0-.1&&z<g.z1+.1)return{g,k:g.kamers.find(k=>x>=k.x0&&x<=k.x1&&z>=k.z0&&z<=k.z1)||g.kamers[0]};return null;};

// ── Geluid en muziek (zelf gemaakt) ──
let ac=null,uit,mUit,ruis;
const G={start(){if(ac){ac.resume();return;}try{ac=new(window.AudioContext||window.webkitAudioContext)();uit=ac.createGain();uit.gain.value=bew.geluid?.8:0;uit.connect(ac.destination);mUit=ac.createGain();mUit.gain.value=.55;mUit.connect(ac.destination);ruis=ac.createBuffer(1,ac.sampleRate*.5,ac.sampleRate);const d=ruis.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=random()*2-1;}catch(e){ac=null;}},
 toon(f,t,v,vorm='sine',naar,na=0,doel){if(!ac)return;const o=ac.createOscillator(),g=ac.createGain(),n=ac.currentTime+na;o.type=vorm;o.frequency.setValueAtTime(f,n);if(naar)o.frequency.exponentialRampToValueAtTime(naar,n+t);g.gain.setValueAtTime(.0001,n);g.gain.linearRampToValueAtTime(v,n+.012);g.gain.exponentialRampToValueAtTime(.0008,n+t);o.connect(g).connect(doel||uit);o.start(n);o.stop(n+t+.03);},
 sis(t,v,f,na=0,doel){if(!ac)return;const b=ac.createBufferSource(),q=ac.createBiquadFilter(),g=ac.createGain(),n=ac.currentTime+na;b.buffer=ruis;q.type='lowpass';q.frequency.value=f;g.gain.setValueAtTime(v,n);g.gain.exponentialRampToValueAtTime(.001,n+t);b.connect(q).connect(g).connect(doel||uit);b.start(n);b.stop(n+t);},
 stap(v){G.sis(.07,v,sp.z<-45||kamer(sp.x,sp.z)?420:900);},deur(){G.toon(170,.28,.06,'sawtooth',95);G.sis(.12,.12,700,.2);},vind(){[659,880,1175].forEach((f,i)=>G.toon(f,.25,.14,'triangle',0,i*.09));},niks(){G.toon(220,.14,.1,'triangle',170);},fout(){G.toon(190,.3,.12,'square',120);},tik(){G.toon(700,.05,.07,'square');},
 schrik(){G.toon(330,.5,.16,'sawtooth',660);G.toon(349,.5,.14,'sawtooth',698);G.sis(.3,.25,2500);},gepakt(){[392,330,262,196].forEach((f,i)=>G.toon(f,.3,.17,'triangle',0,i*.16));},feest(){[523,659,784,1047,784,1047,1319].forEach((f,i)=>G.toon(f,.32,.16,'triangle',0,i*.12));},blaf(){G.toon(330,.09,.2,'square',180);G.toon(300,.1,.2,'square',150,.16);},
 motor(v){if(!ac)return;if(!G.m){const o=ac.createOscillator(),f=ac.createBiquadFilter(),g=ac.createGain();o.type='sawtooth';f.type='lowpass';f.frequency.value=420;g.gain.value=0;o.connect(f).connect(g).connect(uit);o.start();G.m={o,g};}G.m.o.frequency.setTargetAtTime(55+abs(v)*7,ac.currentTime,.06);G.m.g.gain.setTargetAtTime(sp.auto&&bezig?.09:0,ac.currentTime,.08);}};
// muziek: elk level een eigen liedje (sluip/muziek.js en sluip/muziek/*.mp3), snel als iemand je achterna zit
let mT=0,mI=0,mNu='',mKlaar=false;
const appSpeelt=()=>{try{return parent!==window&&[...parent.document.querySelectorAll('audio,video')].some(a=>!a.paused&&!a.muted);}catch(e){return false;}};
setInterval(()=>{
 if(!ac||!bew.muziek||ac.state!=='running'||document.hidden||appSpeelt()||!(bezig||['menu','levels'].some(x=>$(x).classList.contains('aan')))){mT=0;if(ac)SPELER.stop(ac);return;}
 if(!mKlaar){MUZIEK.begin(ac,mUit);mKlaar=true;}
 const jacht=bezig&&mensen.some(a=>a.st==='jaag'),lied=bezig&&sp.auto?'auto':bezig&&st&&MUZIEK.LIED[st.level]?st.level:'huis',nu=lied+jacht,n=ac.currentTime;
 mUit.gain.setTargetAtTime(window.speechSynthesis&&speechSynthesis.speaking?.25:.55,n,.12); // zachter als de lamp praat
 SPELER.laad(ac,'jacht');if(bezig&&st.level==='huis')SPELER.laad(ac,'auto');
 if(SPELER.speel(ac,mUit,jacht&&!SPELER.stuk.jacht&&SPELER.klaar.jacht?'jacht':lied)!=='stuk'){mT=0;return;}
 if(nu!==mNu){mNu=nu;mI=0;}
 if(mT<n)mT=n+.05;
 while(mT<n+.35)mT+=MUZIEK.stap(lied,mI++,mT,jacht);
},110);

// ── Teksten ──
let roepT=0,zegT=0,laatst='';
function roep(a,b){$('roep').textContent=a;if(b){const s=document.createElement('small');s.textContent=b;$('roep').append(s);}$('roep').style.opacity=1;roepT=2.8;}
function zeg(t,hard=true){$('lampTekst').textContent=t;$('lampZegt').classList.add('aan');zegT=7;if(!hard||!bew.stem||!bew.geluid||!window.speechSynthesis)return;try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang='nl-NL';const v=speechSynthesis.getVoices().find(v=>/^nl/i.test(v.lang));if(v)u.voice=v;u.pitch=1.35;u.rate=1.02;speechSynthesis.speak(u);}catch(e){}}

// ── Papa, mama, hond en de killer ──
class Wezen{
 constructor(id,naam,pop,o){Object.assign(this,{id,naam,pop,st:'rond',pad:null,i:0,wacht:1,opl:0,kwijt:0,hoor:0,her:0,h:0,v:0,stil:0},o);this.x=this.start[0];this.z=this.start[1];S.add(pop.o);
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(17*3),3));const ix=[];for(let i=1;i<16;i++)ix.push(0,i,i+1);g.setIndex(ix);this.licht=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:'#ffe08a',transparent:true,opacity:.2,depthWrite:false,side:THREE.DoubleSide,fog:false}));this.licht.frustumCulled=false;S.add(this.licht);}
 terug(){this.x=this.start[0];this.z=this.start[1];this.st='rond';this.pad=null;this.opl=0;this.wacht=1+random()*3;}
 get m(){return bew.m.maat[this.id];}
 naar(x,z){this.pad=W.pad(this.x,this.z,x,z,this.mag);this.i=0;return !!this.pad;}
 loop(dt,v){v*=this.m<.5?.62:this.m<.8?.85:this.m>1.8?.92:1;if(bew.m.dik[this.id])v*=.82;const L=this.pad;if(!L||this.i>=L.length){this.v=0;return true;}
  let n=this.i;for(let k=this.i;k<min(L.length,this.i+12);k++){if(k>this.i&&hypot(L[k].x-L[k-1].x,L[k].z-L[k-1].z)>3)break;if(W.vrijLijn(this.x,this.z,L[k].x,L[k].z))n=k;}
  if(n>this.i)this.i=n;let d=L[this.i];if(hypot(d.x-this.x,d.z-this.z)>14){this.x=d.x;this.z=d.z;this.i++;return false;}
  const dx=d.x-this.x,dz=d.z-this.z,l=hypot(dx,dz);if(l<.12){this.i++;return this.i>=L.length;}
  this.h+=klem(hoekV(this.h,Math.atan2(dx,dz)),-7*dt,7*dt);const s=min(l,v*dt);this.x+=dx/l*s;this.z+=dz/l*s;this.v=v;
  if(!this.hond)for(const q of deuren)if(q.wil===0&&hypot(q.x-this.x,q.z-this.z)<1.15&&zone(q.x,q.z)===zone(this.x,this.z)&&!(q.slot==='kamer'&&!st.los.includes('kamer')))opendeur(q,this);
  return false;}
 ziet(){if(bew.m.onzichtbaar||bew.m.slaap||veilig>0||sp.onder||zone(this.x,this.z)!==zone(sp.x,sp.z)||!this.mag(sp.x,sp.z))return 0;const d=hypot(sp.x-this.x,sp.z-this.z);let r=this.ver*(this.m<.5?.6:this.m<.8?.8:1);if(sp.buk)r*=.55;if(sp.auto)r*=1.2;if(d>r)return 0;const a=abs(hoekV(this.h,Math.atan2(sp.x-this.x,sp.z-this.z)));if(a>(this.hond?2:1.3)&&d>(sp.buk?.6:1.6))return 0;return W.zicht(this.x,this.z,sp.x,sp.z,sp.buk?.75:1.15)?1.25-d/r:0;}
 tik(dt){const p=this.pop,ver=hypot(sp.x-this.x,sp.z-this.z);if(bew.m.slaap){this.st='rond';this.pad=null;this.opl=0;this.v=0;this.teken(dt);return;}
  const z=this.ziet();if(z)this.opl=min(1.3,this.opl+dt*(2+z*4));else this.opl=max(0,this.opl-dt*.4);
  if(this.hond){this.hondTik(dt,z,ver);this.teken(dt);return;}
  if(this.schim&&st.level!=='schim'){this.schimTik(dt,z,ver);this.teken(dt);return;}
  if(!z&&!veilig&&!sp.buk&&sp.snel>1&&!heb('sokken')&&ver<3.4&&zone(this.x,this.z)===zone(sp.x,sp.z)&&this.st!=='jaag'&&W.zicht(this.x,this.z,sp.x,sp.z,2.3)){this.hoor+=dt;if(this.hoor>.9){this.hoor=0;this.zoek(sp.x,sp.z,'Hoor ik daar iets?');}}else this.hoor=max(0,this.hoor-dt*.5);
  if(this.opl>=1&&this.st!=='jaag'){this.st='jaag';this.kwijt=0;this.her=0;G.schrik();roep(this.naam+' ziet je!','Ren weg of kruip onder een bed of tafel');for(const a of mensen)if(a!==this)a.zoek(sp.x,sp.z);}
  if(this.st==='jaag'){if(z){this.kwijt=0;this.lx=sp.x;this.lz=sp.z;}else{this.kwijt+=dt;if(this.kwijt<2.2&&!sp.onder){this.lx=sp.x;this.lz=sp.z;}}
   this.her-=dt;if(this.her<=0){this.her=.35;this.naar(this.lx,this.lz);}const er=this.loop(dt,this.snel);
   if(ver<.62+.18*this.m&&!sp.onder&&veilig<=0&&zone(this.x,this.z)===zone(sp.x,sp.z)&&this.kwijt<1.2)return gepakt(this);
   if(!this.mag(sp.x,sp.z)||this.kwijt>6||(er&&this.kwijt>2.4)){this.st='kijk';this.stil=2.6;this.pad=null;this.opl=.2;roep('','Je bent ontsnapt aan '+this.naam);}
  }else if(this.st==='zoek'){if(this.loop(dt,this.snel*.72)){this.st='kijk';this.stil=2.4;}}
  else if(this.st==='kijk'){this.v=0;this.stil-=dt;this.h+=sin(tijd*2.1)*1.5*dt;if(this.stil<=0){this.st='rond';this.pad=null;this.wacht=.3;}}
  else if(this.wacht>0){this.wacht-=dt;this.v=0;this.h+=sin(tijd*1.3+this.x)*.7*dt;}
  else if(!this.pad){const r=kies(this.ronde);if(!this.naar(r[0],r[1]))this.wacht=1;}
  else if(this.loop(dt,this.rustig)){this.pad=null;this.wacht=1.5+random()*3.5;}
  this.teken(dt);}
 // de killer is eng, maar gaat nooit achter je aan (wens van de maker): hij loopt rond en kijkt je aan
 schimTik(dt,z,ver){this.opl=0;if((z||ver<2.6)&&!bew.m.onzichtbaar){if(!this.keek||tijd-this.keek>14){G.toon(98,1.6,.2,'sawtooth',92);G.toon(104,1.6,.16,'sawtooth',98);roep('De killer ziet je…','Hij kijkt je aan, maar hij doet niks');}this.keek=tijd;this.v=0;this.h+=klem(hoekV(this.h,Math.atan2(sp.x-this.x,sp.z-this.z)),-3*dt,3*dt);return;}
  if(this.wacht>0){this.wacht-=dt;this.v=0;}else if(!this.pad){this.naar(...kies(this.ronde))||(this.wacht=1);}else if(this.loop(dt,this.rustig)){this.pad=null;this.wacht=1+random()*2;}}
 zoek(x,z,t){if(this.st==='jaag'||bew.m.slaap||!this.mag(x,z))return;if(this.naar(x,z)){this.st='zoek';if(t&&zone(this.x,this.z)===zone(sp.x,sp.z))roep('',this.naam+': “'+t+'”');}}
 hondTik(dt,z,ver){this.blaf=(this.blaf||0)-dt;if(op('hond')){this.her-=dt;const bij=zone(sp.x,sp.z)==='buiten'&&!sp.auto&&this.mag(sp.x,sp.z);if(bij&&ver>1.8){if(this.her<=0){this.her=.5;this.naar(sp.x,sp.z);}this.loop(dt,3);}else this.v=0;return;}
  if(this.opl>=.8){this.her-=dt;if(this.her<=0){this.her=.4;this.naar(sp.x,sp.z);}if(ver>1.3)this.loop(dt,this.snel);else{this.v=0;this.h=Math.atan2(sp.x-this.x,sp.z-this.z);}if(this.blaf<=0){this.blaf=1.5;G.blaf();if(!this.riep)zeg('Worst blaft! Geef hem een koekje uit de keukenkast, dan is hij stil.');this.riep=1;for(const a of mensen)a.zoek(sp.x,sp.z);}}
  else if(this.wacht>0){this.wacht-=dt;this.v=0;}else if(!this.pad){this.naar(...kies(this.ronde))||(this.wacht=1);}else if(this.loop(dt,1.2)){this.pad=null;this.wacht=2+random()*4;}}
 teken(dt){const p=this.pop,s=this.m*p.basis,z=zone(this.x,this.z)===zone(sp.x,sp.z),D=hypot(this.x-cam.position.x,this.z-cam.position.z);p.o.visible=z&&D<60;p.o.position.set(this.x,0,this.z);p.o.rotation.y=this.h;p.r.scale.setScalar(s);beweeg(p,this.v,dt,bew.m.dik[this.id]);if(bew.m.slaap&&p.kop)p.kop.rotation.x=.45;else if(p.kop)p.kop.rotation.x*=.9;
  // lichtvlek op de grond: zo ver kan hij kijken
  const l=this.licht;l.visible=z&&!this.schim&&(bew.boven||this.st==='jaag')&&D<24&&!bew.m.slaap&&!(this.hond&&op('hond'));if(!l.visible)return;const P=l.geometry.attributes.position,r=this.ver*(this.m<.5?.6:this.m<.8?.8:1)*(sp.buk?.55:1);P.setXYZ(0,this.x,.06,this.z);for(let i=0;i<16;i++){const a=this.h-1+i*2/15;let d=.3;while(d<r&&!W.dicht(this.x+sin(a)*d,this.z+cos(a)*d,1.15))d+=.22;P.setXYZ(i+1,this.x+sin(a)*d,.06,this.z+cos(a)*d);}P.needsUpdate=true;l.material.color.set(this.st==='jaag'?'#ff4a3a':this.opl>.05||this.st==='zoek'?'#ff9a3a':'#ffe08a');l.material.opacity=bew.boven?.24:.13;}
}
function beweeg(p,v,dt,dik){p.dik+=((dik?1.75:1)-p.dik)*min(1,dt*6);p.fase+=dt*(v*3.1+.0001)/(p.r.scale.x||1)**.5;const k=min(1,v/1.6),s=sin(p.fase),A=.25+.12*min(v,4);if(p.hond)p.romp.scale.set(p.dik,1,1+(p.dik-1)*.25);
 if(p.hond){p.po.forEach((b,i)=>b.rotation.x=(i===0||i===3?s:-s)*A*k*1.3);p.po.forEach((b,i)=>b.position.x=(i%2?.09:-.09)*(1+(p.dik-1)*.5));p.staart.rotation.z=sin(tijd*(op('hond')?16:7))*.5;p.r.position.y=abs(s)*.03*k;return;}
 const kr=p.kruip||0,f=(p.dik-1)/.75,ren=v>2.4&&p!==jij?1:0,H=k*(p.rok?.62:1),z=p.zit;p.romp.scale.set(1+.2*f,1,1+.22*f);p.buik.visible=f>.02;p.buik.scale.set(1.12*f+.01,1.05*f+.01,1.08*f+.01);
 const pas=(b,kn,q)=>{const a=sin(q);b.rotation.x=z?-1.5:-a*(A+.06)*H-kr*1.35;kn.rotation.x=z?1.25:max(0,cos(q))*(.75+.35*ren)*H+.05+kr*1.9;b.scale.set(1+.32*f,1,1+.32*f);};pas(p.b1,p.k1,p.fase);pas(p.b2,p.k2,p.fase+PI);p.b1.position.x=-p.heup*(1+.28*f);p.b2.position.x=p.heup*(1+.28*f);
 p.a1.position.x=-p.schouder*(1+.2*f);p.a2.position.x=p.schouder*(1+.2*f);const zw=(a,e,q,kant)=>{const doel=z?-.95:ren?-1.25+sin(q)*.14:sin(q)*A*k*.95+.03;a.rotation.x+=(doel-a.rotation.x)*min(1,dt*12);a.rotation.z=kant*(.09+.3*f)*(ren||z?.3:1);e.rotation.x=z?-.35:ren?-.3:-.18-.35*k*max(0,-sin(q));};zw(p.a1,p.e1,p.fase,-1);zw(p.a2,p.e2,p.fase+PI,1);
 const zak=kr*.4;p.lijf.position.y=p.HEUP-zak+abs(cos(p.fase))*.022*k;p.b1.position.y=p.b2.position.y=p.HEUP-.02-zak;p.lijf.rotation.x=z?0:kr*.75+ren*.12+.02;p.lijf.rotation.y=sin(p.fase)*.07*k;p.lijf.scale.y=1+sin(tijd*1.7+p.HEUP*p.basis*9)*.004;p.kop.rotation.y=-p.lijf.rotation.y;if(p===jij)p.kop.rotation.x=-kr*.6;
}
const B=[[-4.6,.7],[0,2.4],[4,1],[-5,-2.6],[4.8,-2.2],[6.5,2.2],[-6.4,2]],BO=[[0,-56.5],[-5,-61.2],[5,-61.2],[4.4,-56],[-5,-64],[.6,-63.4],[4.6,-63.6],[-5,-57.4]];
const papa=new Wezen('papa','Papa',W.mens({trui:'#3f5b4a',boord:'#dfe5ea',broek:'#39455f',riem:1,haar:'#4a3222',kapsel:'kort',stoppel:.75,boos:1,oog:'#4b6b7c',schoen:'#4a3226',lang:1.03}),{start:[4,1],ronde:[...B,...B,[0,-61.2],[4,-61.2],[2,-9],[0,-97]],ver:10,snel:3.2,rustig:1.5,mag:thuis});
const mama=new Wezen('mama','Mama',W.mens({vrouw:1,open:1,jas:'#7b3345',trui:'#efe6da',broek:'#2d3142',haar:'#6a3f26',kapsel:'lang',boos:1,oog:'#6b4a2c',schoen:'#2a2024',lang:.96,huid:'#e0ab8c'}),{start:[4.6,-56],ronde:[...BO,...BO,...B.slice(0,4)],ver:9.5,snel:3.05,rustig:1.4,mag:thuis});
const worst=new Wezen('hond','Worst',W.hondPop(),{hond:true,start:[-8.6,-11],ronde:[[-9,-8],[-2,-12],[6,-10],[0,-18],[-12,0],[10.5,-2]],ver:6,snel:3.4,mag:(x,z)=>z>-20&&z<9&&x>-14&&x<14&&!(x>-8.2&&x<8.2&&z>-6.2&&z<6.2)});
const schim=new Wezen('schim','De killer',W.mens({huid:'#cdbbb0',jas:'#24232c',trui:'#3a3a42',knoop:'#6d6a60',lang2:1,broek:'#15151b',haar:'#17151a',kapsel:'kort',stoppel:.6,boos:1,oog:'#9fb4bd',hoed:'#1a1920',sjaal:'#5a1f2a',handschoen:'#0f0f13',schoen:'#0f0d0e',lang:1.09,neus:1.12}),{schim:true,start:[-47,-3.4],ronde:[[-49,3],[-53,1.4],[-45,4],[-52,-4.4],[-46,-1.4],[-47,-4.4]],ver:9,snel:3,rustig:1.2,mag:(x,z)=>x>-55.2&&x<-42.8&&z>-6.2&&z<6.1});
const in4=(x0,x1,z0,z1)=>(x,z)=>x>x0&&x<x1&&z>z0&&z<z1,JUF={vrouw:1,jas:'#2f6f74',trui:'#f3ece0',broek:'#2c2f42',haar:'#b07a3e',wenk:'#7d5429',kapsel:'staart',oog:'#4c7f86',schoen:'#33262a',lang:.97,huid:'#e3b094'};
const oma=new Wezen('oma','Oma Toos',W.mens({vrouw:1,open:1,jas:'#8d7aa0',trui:'#efe6da',rok:'#4d4a63',kous:'#b98f78',broek:'#4d4a63',haar:'#cfcbd0',wenk:'#a09a9c',kapsel:'knot',bril:1,schoen:'#4a3a3a',lang:.9,huid:'#e2b59c'}),{start:[-23.4,1.2],ronde:[[-23.4,1.2],[-28.8,3.8],[-22.4,-1.2],[-24.6,-3.6],[-28.6,-1.2],[-22,4]],ver:8,snel:2.75,rustig:1.05,mag:in4(-32.1,-19.9,-5.1,5.1)});
const juf=new Wezen('juf','Juf Noor',W.mens(JUF),{alleen:'school',start:[4,89],ronde:[[-11,89],[-5,89],[4,89],[11,89],[-7.5,92.6],[-3.4,95],[-9,97.6],[0,96]],ver:9,snel:3,rustig:1.4,mag:in4(-13.1,13.1,86.9,100.1)});
const bas=new Wezen('bas','Meester Bas',W.mens({trui:'#4a6f9a',boord:'#f1ece4',broek:'#5a4a3a',riem:1,haar:'#8a8078',kapsel:'kort',stoppel:.3,boos:1,bril:1,oog:'#4a5a4a',schoen:'#2a2024',lang:1.05,huid:'#d8a68a'}),{alleen:'school',start:[8,97],ronde:[[8,97.4],[3,92],[11,92.6],[0,95],[-6,95],[8,89],[-1,89]],ver:9,snel:3.1,rustig:1.35,mag:in4(-13.1,13.1,86.9,100.1)});
const mensen=[papa,mama,schim,oma,juf,bas],wezens=[papa,mama,schim,worst,oma,juf,bas];
// vrienden die blijven staan
const vast=[['juf',JUF,.2],['sem',{jong:1,trui:'#b8392f',hoodie:1,broek:'#3a3f52',haar:'#17120f',kapsel:'krul',kopmaat:1.3,huid:'#8a5636',oog:'#3a2416',lip:'#7a3a34',schoen:'#e9e4da',zool:'#e9e4da',veter:'#33425f',lang:.78},.3]].map(([id,t,h])=>{const p=W.mens(t);p.r.scale.setScalar(p.basis);p.o.position.set(plekken[id].x,0,plekken[id].z);p.o.rotation.y=h;S.add(p.o);return p;});
const licht=['licht1','licht2','licht3'].map(id=>{const l=W.lumoPop();l.scale.setScalar(.8);l.position.set(plekken[id].x,.95,plekken[id].z);S.add(l);l.id2=id;return l;});

// ── Deuren ──
function opendeur(d,wie){if(d.wil)return;d.wil=1;d.t=0;d.kant=d.as==='x'?(wie.z<d.z?-1:1):(wie.x<d.x?1:-1);if(hypot(d.x-sp.x,d.z-sp.z)<9)G.deur();}
function deurTik(dt){for(const d of deuren){if(d.wil){d.t+=dt;const bij=hypot(d.x-sp.x,d.z-sp.z)<1.2||wezens.some(a=>hypot(d.x-a.x,d.z-a.z)<1.3);if(d.t>3.2&&!bij&&!d.blijf){d.wil=0;if(hypot(d.x-sp.x,d.z-sp.z)<9)G.sis(.1,.14,500);}}
  d.open+=(d.wil-d.open)*min(1,dt*9);d.doos.open=d.wil===1;d.h.rotation.y=d.ry+d.open*1.62*(d.as==='x'?d.kant:-d.kant);}}
const opslot=d=>d.slot&&LV().slot.includes(d.slot)&&!st.los.includes(d.slot);
function klikDeur(d){if(!opslot(d)){if(d.wil){d.wil=0;}else opendeur(d,sp);return;}
 if(!SL[d.slot].every(heb)){G.fout();zeg(d.slot!=='kamer'&&d.slot!=='huis'?'Op slot! Je hebt de gouden en de zilveren sleutel nodig.':d.slot==='kamer'?'Op slot! Zoek eerst de sleutel. Ik wijs je de weg.':'Op slot! De huissleutel ligt in de kluis in de werkkamer.');return;}
 st.los.push(d.slot);G.vind();opendeur(d,sp);roep('Deur open!',d.slot==='kamer'?'Nu heel stil zijn. Papa en mama zijn thuis.':d.slot==='huis'?'De voordeur en achterdeur zijn van het slot.':'Snel naar buiten!');bewaar();}

// ── Dingen vinden en gebruiken ──
function pak(d){if(heb(d))return;st.heb.push(d);G.vind();roep(DING[d][0]+' '+DING[d][1]+'!');tekenVakjes();bewaar();}
const LEEG=['Hier ligt alleen een oude sok.','Niks. Wel een halve boterham.','Alleen stof en een knikker.','Hier zit niks in.'];
const zoekplek=(id,naam)=>({id,naam:'Zoek in '+naam,doe(){st.op.push(id);const w=Object.keys(st.waar).find(k=>st.waar[k]===id);if(w)pak(w);else{G.niks();roep('',kies(LEEG));}bewaar();},kan:()=>!op(id)&&(LV().plek||['bed','kist','kledingkast','boekenkast']).includes(id)});
function computer(id,titel,na){return()=>{if(weet('open_'+id))return na();toetsen(titel,st.code[id],()=>{st.weet.push('open_'+id);bewaar();na();});};}
const doet=[zoekplek('bed','je bed'),zoekplek('kist','de speelgoedkist'),zoekplek('kledingkast','de kledingkast'),zoekplek('boekenkast','de boekenkast'),
 ...[['schoolbureau','het bureau van de juf'],['schoolkast','de boekenkast'],['schoolkluisjes','de kluisjes'],['schoolgym','de gymkast'],['omakast','de kledingkast'],['omakist','de roze kist'],['omaboeken','de boekenkast'],['naaimachine','het naaibureau'],['schimklok','de oude klok'],['schimspiegel','de spiegel'],['schimbank','de bank'],['schimtafel','de tafel']].map(q=>zoekplek(...q)),
 {id:'bureau',naam:'Kijk op je laptop',doe:()=>blad('Jouw laptop','Agenda van Milo:\n\nMorgen: huisarrest 😩\nMaar vannacht is het sterrenfeest op school!\nAls ik er maar stil uit kom.')},
 {id:'raam',naam:'Klim uit het raam',kan:()=>true,doe(){if(!heb('touw')){G.fout();return zeg('Te hoog om te springen! Op zolder ligt een touw.');}zwart(()=>{zet(-10,2.4,-PI/2);naarBuiten();});}},
 {id:'briefje',naam:'Lees het briefje',doe(){leer('laptopPapa');blad('Briefje op de koelkast','Lieve schat,\nde code van mijn laptop is '+st.code.laptopPapa+'.\nNiet aan Milo vertellen!\n\nKus, Papa');}},
 {id:'koekje',naam:'Open de keukenkast',kan:()=>!heb('koekje')&&!op('hond'),doe:()=>pak('koekje')},
 {id:'laptopPapa',naam:'Laptop van papa',doe:computer('laptopPapa','Laptop van papa',()=>{leer('kluisWerk');blad('Laptop van papa','Geheime lijst van papa\n\nKluis werkkamer: '+st.code.kluisWerk+'\n(daar ligt de huissleutel)\n\nDropjes verstoppen voor mama!');})},
 {id:'kluisWerk',naam:'Open de kluis',kan:()=>!heb('huissleutel'),doe:()=>toetsen('Kluis in de werkkamer',st.code.kluisWerk,()=>pak('huissleutel'))},
 {id:'spiegel',naam:'Lees het gele briefje',doe(){leer('laptopMama');blad('Briefje op de spiegel','Niet vergeten!\nCode laptop mama: '+st.code.laptopMama);}},
 {id:'laptopMama',naam:'Laptop van mama',doe:computer('laptopMama','Laptop van mama',()=>{leer('kluisZolder');blad('Laptop van mama','Lijstje van mama\n\nKluis zolder: '+st.code.kluisZolder+'\n(daar liggen de sluipsokken)\n\nHet touw ligt in de paarse kist op zolder.');})},
 {id:'kluisZolder',naam:'Open de kluis',kan:()=>!heb('sokken'),doe:()=>toetsen('Kluis op zolder',st.code.kluisZolder,()=>{pak('sokken');zeg('Sluipsokken! Nu hoort niemand je lopen.');})},
 {id:'touw',naam:'Open de paarse kist',kan:()=>!heb('touw'),doe:()=>{pak('touw');zeg('Met dit touw kun je uit het raam van je kamer klimmen!');}},
 {id:'koekjes',naam:'Pak een koekje van oma',kan:()=>st.levens<3,doe(){st.levens=3;G.vind();roep('Mmm! 3/3 levens','Pas op, oma houdt haar koekjes in de gaten');bewaar();}},
 {id:'sem',naam:'Praat met Sem',doe(){leer('laptopSem');blad('Sem','Yo Milo! Wil je auto een andere kleur?\nDat kan op mijn computer.\n\nDe code is '+st.code.laptopSem+'.');}},
 {id:'semPc',naam:'Computer van Sem',doe:computer('laptopSem','Computer van Sem',kleuren)},
 {id:'juf',naam:'Praat met juf Noor',kan:()=>st.level==='huis',doe(){if(st.school)blad('Juf Noor','Wat fijn dat je er bent!\nKijk maar lekker rond.');else gehaald();}},
 ...['licht1','licht2','licht3'].map(id=>({id,naam:'Pak het lichtje',kan:()=>st.level==='huis'&&!st.lichtjes.includes(id),doe(){st.lichtjes.push(id);G.vind();if(st.lichtjes.length===3){st.schimKlaar=true;schim.st='rond';schim.pad=null;schim.opl=0;G.feest();blad('De killer','“Mijn lichtjes! Jij hebt ze gevonden…\nIk was boos omdat ik bang ben in het donker.\n\nDank je wel, Milo. Nu zijn we vrienden.”');}else roep('✨ '+st.lichtjes.length+' van 3 lichtjes');bewaar();}}))].map(d=>Object.assign(d,plekken[d.id]));
function leer(id){if(!weet(id)){st.weet.push(id);G.vind();}bewaar();}
function kleuren(){venster('Kies de kleur van je auto',v=>{const r=document.createElement('div');r.className='kleuren';for(const k of ['#e2463c','#f2a13a','#f2d13e','#3fae6a','#3f8fe0','#7b5ea7','#ff7fa8','#f3ece0']){const b=document.createElement('button');b.style.background=k;b.setAttribute('aria-label','Kleur '+k);b.onclick=()=>{bew.kleur=k;auto.verf(k);G.vind();bewaar();dichtV();roep('Mooie auto!');};r.append(b);}v.append(r);});}

let keuze=null;
function zoekKeuze(){keuze=null;if(sp.auto){keuze={naam:'Stap uit',doe:stapUit};return;}let b=1e9;const kijkX=-sin(camY),kijkZ=-cos(camY),wik=(x,z,r,o)=>{const d=hypot(x-sp.x,z-sp.z);if(d>r)return;const v=d<.3?1:((x-sp.x)*kijkX+(z-sp.z)*kijkZ)/d;if(!bew.boven&&v<.1&&d>.7)return;const s=d-(bew.boven?0:v*1.1);if(s<b){b=s;keuze=o;}};
 for(const d of doet)if((!d.kan||d.kan())&&abs(d.x-sp.x)<2)wik(d.x,d.z,1.45,d);
 for(const d of deuren)if(abs(d.x-sp.x)<2)wik(d.x,d.z,1.6,{naam:opslot(d)?'🔒 '+(SL[d.slot].every(heb)?'Maak open':'Op slot'):d.wil?'Doe dicht':'Doe open',doe:()=>klikDeur(d),x:d.x,z:d.z,deur:1});
 if(heb('koekje')&&!op('hond'))wik(worst.x,worst.z,2.6,{naam:'Geef Worst het koekje',doe(){st.op.push('hond');st.heb=st.heb.filter(q=>q!=='koekje');worst.opl=0;tekenVakjes();G.vind();roep('Worst is je vriend!','Hij blaft niet meer en loopt met je mee.');bewaar();}});
 const c=max(0,hypot(auto.x-sp.x,auto.z-sp.z)-1);if(c<1.3)wik(sp.x+(auto.x-sp.x)*.1,sp.z+(auto.z-sp.z)*.1,3,{naam:'Stap in de auto',doe:stapIn});}
function doeKnop(){if(!bezig||zwartT||val)return;zoekKeuze();if(keuze)keuze.doe();}
function stapIn(){if(!heb('autosleutel')){G.fout();return zeg('Je hebt de autosleutel nog niet. Die ligt in jouw kamer.');}sp.auto=true;sp.buk=false;camP=.32;G.motor(0);roep('Brrrm!','Omhoog is gas, opzij is sturen');naarBuiten();}
function stapUit(){if(abs(auto.v)>3)return roep('','Rem eerst een beetje');sp.auto=false;auto.v=0;const o={x:auto.x+cos(auto.h)*1.35,z:auto.z-sin(auto.h)*1.35};W.duw(o,.26);sp.x=o.x;sp.z=o.z;camP=bew.boven?.95:.05;G.motor(0);}
function naarBuiten(){if(st.buiten)return;if(zone(sp.x,sp.z)!=='buiten'||kamer(sp.x,sp.z))return;st.buiten=true;if(st.level!=='huis'){st.klaar=true;return gehaald();}G.feest();roep('Je bent buiten!','Pak je auto en rijd naar school');bewaar();}

// ── Gepakt, af en gehaald ──
let veilig=0,zwartT=0;
function zwart(doe,tekst){zwartT=1;$('zwart').classList.add('aan');$('zwartT').textContent=tekst||'';setTimeout(()=>{doe();camZacht=0;setTimeout(()=>{$('zwart').classList.remove('aan');zwartT=0;},tekst?1100:150);},380);}
function zet(x,z,h){const i=W.vrijeCel(x,z);sp.x=W.cx(i);sp.z=W.cz(i);sp.auto=false;camY=h===undefined?camY:h+PI;sp.h=h||0;sp.buk=false;auto.v=0;lu.x=sp.x;lu.z=sp.z;route=null;routeT=0;}
function naarStart(){const p=plekken[LV().start];zet(p.x,p.z,LV().h);veilig=4;wezens.forEach(a=>a.terug());}
let val=0;
function gepakt(a){if(zwartT||val)return;if(!bew.m.levens)st.levens--;G.gepakt();G.sis(.25,.4,500);bewaar();sp.buk=false;val=.01;a.v=0;tekenBloed();$('bloed').classList.add('aan');roep('Au!',a.naam+' heeft je gepakt');losAlles();const s0=st;
 setTimeout(()=>{if(st!==s0||!val)return;const door=a.naam+' heeft je gepakt.',weg=()=>{val=0;$('bloed').classList.remove('aan');};
  if(st.levens<=0){st.bezig=false;bezig=false;zwart(()=>{weg();$('eindTitel').textContent='Je bent af!';$('eindTekst').textContent=door+' Je levens zijn op. De sleutels liggen de volgende keer op een andere plek.';$('kEind').textContent='Opnieuw proberen';$('kVrij').hidden=true;laag('eind');});bewaar();return;}
  zwart(()=>{weg();naarStart();},'🩹 '+door+' Je viel en je knie bloedt. Pleister erop! Je hebt nog '+st.levens+' van 3 levens.');},1500);}
// rode druppels langs de rand van het scherm
function tekenBloed(){const c=$('bloed'),w=c.width=innerWidth,h=c.height=innerHeight,g=c.getContext('2d'),e=min(w,h);for(let i=0;i<30;i++){const kant=i%4,t=random(),d=random()**2*e*.2,x=kant===0?t*w:kant===1?t*w:kant===2?d:w-d,y=kant===0?d:kant===1?h-d*.7:t*h,r=e*(.012+random()*.035);g.fillStyle=kies(['#b3121ae0','#8f0d14e0','#c81d24d0']);g.beginPath();g.ellipse(x,y,r,r*(.8+random()*.5),random()*3,0,7);g.fill();for(let k=0;k<4;k++){g.beginPath();g.arc(x+(random()-.5)*r*5,y+(random()-.5)*r*5,r*.18*(random()+.4),0,7);g.fill();}if(kant===0||random()<.35){const l=r*(1.5+random()*4),b=r*.24;g.beginPath();g.roundRect(x-b,y,b*2,l,b);g.fill();g.beginPath();g.arc(x,y+l,b*1.45,0,7);g.fill();}}}
function gehaald(){const huisL=st.level==='huis';if(huisL)st.school=true;G.feest();const s=floor(st.tijd),oud=huisL?bew.best:bew.records[st.level],beter=!st.smokkel&&(!oud||s<oud);if(beter){if(huisL)bew.best=s;else bew.records[st.level]=s;}bewaar();pauzeer();$('eindTitel').textContent=huisL?'Gehaald! 🎉':'Ontsnapt! 🎉';$('eindTekst').textContent=(huisL?'Juf Noor: “Milo! Net op tijd voor het sterrenfeest!” ':'Je bent weg uit '+{school:'school',oma:'het huis van oma Toos',schim:'het huis van de killer'}[st.level]+'! ')+'Je deed er '+duur(s)+' over.'+(beter?' Dat is een record!':oud?' Je record is '+duur(oud)+'.':'');$('kEind').textContent='Kies een level';$('kVrij').hidden=false;laag('eind');}
const duur=s=>floor(s/60)+' min '+s%60+' sec';

// ── De lamp Lumo wijst de weg ──
const DOELHUIS=[ // [klaar?, plek, tekst]
 [()=>heb('kamersleutel')||st.los.includes('kamer'),()=>plekken[st.waar.kamersleutel],()=>'Zoek de sleutel van je kamer. Volg mij!'],
 [()=>heb('autosleutel'),()=>plekken[st.waar.autosleutel],()=>'Hier in je kamer ligt ook de autosleutel. Kom maar!'],
 [()=>st.los.includes('kamer'),()=>({x:-4,z:-59.4}),()=>'Goed zo! Maak nu de deur van je kamer open.'],
 [()=>st.buiten||heb('huissleutel')||weet('laptopPapa'),()=>plekken.briefje,()=>'Sluip naar beneden, naar de keuken. Op de koelkast hangt een briefje.'],
 [()=>st.buiten||heb('huissleutel')||weet('kluisWerk'),()=>plekken.laptopPapa,()=>'Ga naar de laptop van papa in de werkkamer. De code is '+st.code.laptopPapa+'.'],
 [()=>st.buiten||heb('huissleutel'),()=>plekken.kluisWerk,()=>'De huissleutel ligt in de kluis. De code is '+st.code.kluisWerk+'.'],
 [()=>st.buiten,()=>({x:0,z:6.6}),()=>'Je hebt de huissleutel! Ga snel door de voordeur naar buiten.'],
 [()=>st.school,()=>sp.auto?{x:0,z:80}:kamer(sp.x,sp.z)?.g.naam==='school'||hypot(sp.x,sp.z-84)<16?plekken.juf:hypot(auto.x,auto.z-78)<16?plekken.juf:{x:auto.x+(sp.x<auto.x?-1.35:1.35),z:auto.z},()=>sp.auto?'Rijd over de weg naar school. Ik vlieg voorop!':hypot(sp.x,sp.z-84)<16||kamer(sp.x,sp.z)?.g.naam==='school'?'Dit is je school! Ga naar juf Noor in de klas.':'Stap in je auto. Jij hebt de sleutel!'],
 [()=>st.schimKlaar,()=>plekken[['licht1','licht2','licht3'].find(l=>!st.lichtjes.includes(l))],()=>'Durf jij het donkere huis in? Pak de 3 lichtjes van de killer.'],
 [()=>false,()=>null,()=>'Je hebt alles gehaald! Speel lekker verder.']];
const DOELWEG=[[()=>heb('goud'),()=>plekken[st.waar.goud],()=>LV().tekst+' Zoek eerst de gouden sleutel. Volg mij!'],[()=>heb('zilver'),()=>plekken[st.waar.zilver],()=>'Goed! Nu de zilveren sleutel. Kom maar mee!'],[()=>st.klaar,()=>({x:LV().deur[0],z:LV().deur[1]}),()=>'Je hebt twee sleutels! Ren naar de voordeur en ga naar buiten.'],[()=>false,()=>null,()=>'Ontsnapt! Loop lekker rond of kies een ander level.']];
const DOEL={find:f=>(st.level==='huis'?DOELHUIS:DOELWEG).find(f)};
let route=null,routeT=0,doelT='';
function lampTik(dt){const n=DOEL.find(d=>!d[0]()),p=n[1](),t=n[2]();doelP=!!p;if(t!==doelT){const eerst=doelT==='';doelT=t;$('doelTekst').textContent=t;route=null;routeT=0;if(!eerst||bezig)zeg(t);}
 routeT-=dt;if(p&&routeT<=0){routeT=sp.auto?1:.6;route=W.pad(sp.x,sp.z,p.x,p.z,sp.auto?(x,z)=>opWeg(x,z)||hypot(x-sp.x,z-sp.z)<9:null)||W.pad(sp.x,sp.z,p.x,p.z);}
 let tx=sp.x-sin(camY)*1.2+cos(camY)*.55,tz=sp.z-cos(camY)*1.2-sin(camY)*.55,ty=1.25;
 if(p){ty=1.35;const ver=sp.auto?11:2.5;if(route&&route.length>1){let l=0,q=route[0],i=1;for(;i<route.length&&l<ver;i++){const s=hypot(route[i].x-q.x,route[i].z-q.z);if(s>3)break;if(l>1&&!W.vrijLijn(sp.x,sp.z,route[i].x,route[i].z)&&!sp.auto)break;l+=s;q=route[i];}tx=q.x;tz=q.z;if(i>=route.length){tx=p.x;tz=p.z;ty=(p.y||1)+.42;}}else{tx=p.x;tz=p.z;ty=(p.y||1)+.4;}}
 if(sp.auto)ty=2;if(zone(lu.x,lu.z)!==zone(tx,tz)||hypot(tx-lu.x,tz-lu.z)>16){lu.x=sp.x;lu.z=sp.z;}const k=min(1,dt*(sp.auto?6:3.2));lu.x+=(tx-lu.x)*k;lu.z+=(tz-lu.z)*k;lu.y+=(ty-lu.y)*k;
 lumo.position.set(lu.x,lu.y+sin(tijd*2.6)*.06,lu.z);lumo.rotation.y=Math.atan2(cam.position.x-lu.x,cam.position.z-lu.z);lumo.rotation.z=sin(tijd*2)*.08;const g=hypot(lu.x-cam.position.x,lu.z-cam.position.z);lumo.scale.setScalar((sp.auto?2:.62)*klem(g/1.1,.2,1));lumoL.position.set(lu.x,lu.y,lu.z);}
const opWeg=(x,z)=>(abs(z-17)<3||abs(z-77)<3)&&abs(x)<65||(abs(abs(x)-62)<3&&z>14&&z<80);

// ── Lopen en rijden ──
let doelP=false,tijd=0,camY=0,camP=.05,camZacht=0,bezig=false,begonnen=false,traptT=0;const inv={x:0,y:0};
const straal=()=>bew.m.maat.jij<.5?.16:.25;
function loopTik(dt){const v0=(sp.buk?1.55:3.3)*(bew.m.snel?1.75:1)*(bew.m.maat.jij<.5?.8:1),kr=min(1,hypot(inv.x,inv.y)),fx=-sin(camY),fz=-cos(camY),wx=-fz*inv.x+fx*inv.y,wz=fx*inv.x+fz*inv.y;
 const px=sp.x,pz=sp.z,o={x:sp.x,z:sp.z},n=Math.ceil(v0*dt/.12)||1;for(let i=0;i<n;i++){o.x+=wx*v0*dt/n;o.z+=wz*v0*dt/n;W.duw(o,straal(),sp.buk);}W.duw(o,straal(),sp.buk);
 if(hypot(o.x-auto.x,o.z-auto.z)<2){const c=cos(auto.h),s=sin(auto.h),dx=o.x-auto.x,dz=o.z-auto.z;let a=dx*c-dz*s,b=dx*s+dz*c;if(abs(a)<.95&&abs(b)<1.65){if(.95-abs(a)<1.65-abs(b))a=.95*Math.sign(a||1);else b=1.65*Math.sign(b||1);o.x=auto.x+a*c+b*s;o.z=auto.z-a*s+b*c;}}
 if(zone(o.x,o.z)==='buiten'){o.x=klem(o.x,-70,70);o.z=klem(o.z,-24,108);}sp.x=o.x;sp.z=o.z;sp.snel=hypot(sp.x-px,sp.z-pz)/max(dt,.001);
 sp.onder=sp.buk&&W.onder(sp.x,sp.z);if(kr>.1)sp.h+=klem(hoekV(sp.h,Math.atan2(wx,wz)),-10*dt,10*dt);
 sp.loop+=sp.snel*dt;if(sp.loop>(sp.buk?.75:1.25)){sp.loop=0;if(!heb('sokken'))G.stap(sp.buk?.04:.13);}
 traptT-=dt;if(traptT<=0&&!zwartT)for(const [a,b] of W.LINK)for(const [q,r] of [[a,b],[b,a]])if(hypot(sp.x-plekken[q].x,sp.z-plekken[q].z)<.5){traptT=1.5;zwart(()=>{const u=plekken[r+'Uit'],h=Math.atan2(u.x-plekken[r].x,u.z-plekken[r].z),jagers=mensen.filter(m=>m.st==='jaag');zet(u.x,u.z,h);traptT=1.2;for(const m of jagers){m.lx=sp.x;m.lz=sp.z;m.kwijt=0;m.her=0;}});return;}
 if(!st.buiten&&zone(sp.x,sp.z)==='buiten'&&!kamer(sp.x,sp.z))naarBuiten();}
function rijTik(dt){const a=auto,T=bew.m.snel?17:11;a.v+=inv.y*(a.v*inv.y<0?16:7)*dt;if(abs(inv.y)<.1)a.v*=Math.exp(-1.1*dt);a.v=klem(a.v,-4.5,T);a.stuur+=(inv.x-a.stuur)*min(1,dt*8);a.h-=a.stuur*klem(a.v/4,-1,1)*(2-min(.8,abs(a.v)/16))*dt;
 a.x+=sin(a.h)*a.v*dt;a.z+=cos(a.h)*a.v*dt;let raak=false;for(const s of [.8,-.8]){const o={x:a.x+sin(a.h)*s,z:a.z+cos(a.h)*s},ox=o.x,oz=o.z;if(W.duw(o,.72)){raak=true;a.x+=o.x-ox;a.z+=o.z-oz;}}if(raak){if(abs(a.v)>4)G.sis(.2,.35,600);a.v*=Math.exp(-7*dt);}
 a.x=klem(a.x,-69,69);a.z=klem(a.z,-23,107);sp.x=a.x;sp.z=a.z;sp.h=a.h;sp.snel=abs(a.v);sp.onder=false;camY+=hoekV(camY,a.h+PI)*min(1,dt*(kijk?0:2.6));G.motor(a.v);
 for(const w of a.r){w.rotation.x+=a.v*dt/.31;}}
function tekenJij(dt){const g=sp.auto,fp=!bew.boven&&!g;jij.o.visible=!fp;const m=bew.m.maat.jij*jij.basis;auto.o.position.set(auto.x,0,auto.z);auto.o.rotation.set(0,auto.h,-auto.stuur*auto.v*.004);if(fp)return;
 jij.r.scale.setScalar(m*(g?min(1,1/bew.m.maat.jij)*klem(bew.m.maat.jij,.5,1.3):1));if(g){jij.zit=1;jij.kruip=0;jij.o.rotation.x=0;jij.o.position.set(auto.x-sin(auto.h)*.28,.02,auto.z-cos(auto.h)*.28);jij.o.rotation.y=auto.h;beweeg(jij,0,dt,bew.m.dik.jij);return;}
 jij.o.position.set(sp.x,val*.1,sp.z);jij.o.rotation.set(val*1.45,sp.h,0,'YXZ');jij.zit=0;jij.kruip=(jij.kruip||0)+((sp.buk?1:0)-(jij.kruip||0))*min(1,dt*10);jij.r.scale.y=m*(sp.onder?.62:1);beweeg(jij,sp.snel,dt,bew.m.dik.jij);}
let oog=1.2;
function camera(dt){if(!begonnen){const t=tijd*.07+.4;cam.fov=cam.aspect<1?64:50;cam.position.set(sin(t)*24,9+sin(t*.7)*2,cos(t)*24+2);cam.lookAt(0,2.6,0);cam.updateProjectionMatrix();U.snij.value=0;return;}
 const m=bew.m.maat.jij,smal=cam.aspect<1;let f;U.voet.value.set(sp.x,0,sp.z);
 if(!bew.boven&&!sp.auto){const w=sp.onder?.36:sp.buk?min(.72,.62*m+.1):klem(1.2*m,.42,2.38);oog+=(w-oog)*min(1,dt*10);const b=sin(sp.loop/(sp.buk?.75:1.25)*2*PI)*.018*min(1,sp.snel/2);const vv=val*val*(3-2*val);cam.position.set(sp.x,(oog+b)*(1-vv)+.22*vv,sp.z);cam.rotation.set(-camP*(1-vv)+.25*vv,camY,vv*1.05,'YXZ');f=smal?78:68;U.snij.value=0;}
 else{const bin=!sp.auto&&kamer(sp.x,sp.z),D=(sp.auto?7.2:bin?6.6:8)*(smal?1.25:1)*klem(m,.8,1.4),p=klem(camP,.16,1.35),y=sp.auto?1.3:.8,tx=sp.x+sin(camY)*cos(p)*D,tz=sp.z+cos(camY)*cos(p)*D,ty=y+sin(p)*D,k=camZacht<3?1:min(1,dt*14);cam.position.x+=(tx-cam.position.x)*k;cam.position.y+=(ty-cam.position.y)*k;cam.position.z+=(tz-cam.position.z)*k;cam.up.set(0,1,0);cam.lookAt(sp.x,y,sp.z);f=smal?62:52;U.snij.value=1;}
 camZacht++;if(abs(cam.fov-f)>.1){cam.fov+=(f-cam.fov)*min(1,dt*8);cam.updateProjectionMatrix();}}

// ── Licht: maan, kamerlampen en wat er zichtbaar is ──
const NACHT=new THREE.Color('#1b2350'),BIN=new THREE.Color('#120e24'),DAG=new THREE.Color('#9fd3ee');let dagS=0;
function lichtTik(dt){const cx=begonnen?sp.x:0,cz=begonnen?sp.z:0,zn=begonnen?zone(cx,cz):'buiten',hier=begonnen&&kamer(cx,cz);dagS+=((bew.m.dag?1:0)-dagS)*min(1,dt*3);
 hemi.intensity=(hier?.95:1.25)+dagS*1.3;hemi.color.set('#9db4ff').lerp(new THREE.Color('#e6f3ff'),dagS);maan.intensity=(hier&&!bew.boven?.35:1.7)+dagS*1.9;maan.color.set('#b9c8ff').lerp(new THREE.Color('#ffe7bd'),dagS);
 maan.position.set(cx-22,34,cz-20);maan.target.position.set(cx,0,cz);const bg=S.background;bg.copy(zn==='buiten'?NACHT:BIN).lerp(DAG,dagS*(zn==='buiten'?1:.4));S.fog.color.copy(bg);W.hemel.visible=zn==='buiten';W.hemel.children[0].material.opacity=1-dagS;W.hemel.position.set(cam.position.x,0,cam.position.z);W.hemel.children[1].material.color.set(dagS>.5?'#ffe27a':'#fff3cf');R.toneMappingExposure=1.15;
 const L=lampen.map(l=>({l,d:hypot(l.x-cx,l.z-cz)+(l.G&&(!hier||hier.g!==l.G)?(begonnen&&l.G.binnenG.visible?3:99):0)})).filter(q=>q.d<15).sort((a,b)=>a.d-b.d);bol.forEach((b,i)=>{const q=L[i];if(!q){b.intensity=0;return;}b.position.set(q.l.x,q.l.y,q.l.z);b.color.set(q.l.k);b.intensity=q.l.i*klem((15-q.d)/7,0,1)*(1-dagS*.6);});lumoL.intensity=(sp.auto?9:3)*(1-dagS*.6)*(begonnen?1:0);
 const Z={boven:'boven',zolder:'zolder'};for(const g of W.gebouwen){const bz=Z[g.naam]||'buiten',z=bz===zn,in1=hier&&hier.g===g,bij=cx>g.x0-7&&cx<g.x1+7&&cz>g.z0-7&&cz<g.z1+7;g.groep.visible=z;g.binnenG.visible=z&&(in1||(begonnen&&bij&&bz==='buiten'));g.plafondG.visible=in1&&!bew.boven||(!!g.dak&&!in1);if(g.dak)g.dak.visible=z&&!in1;}
 W.buitenG.visible=zn==='buiten';auto.o.visible=zn==='buiten';for(const l of licht){l.visible=zn==='buiten'&&st.level==='huis'&&!st.lichtjes.includes(l.id2)&&hier&&hier.g.naam==='schim';l.position.y=1.15+sin(tijd*2+l.position.x)*.08;l.rotation.y=tijd;}
 vast.forEach((p,i)=>{p.o.visible=!!hier&&hier.g===[W.G.school,W.G.sem][i]&&!(i===0&&st.level==='school');if(p.o.visible){beweeg(p,0,dt,0);const h=Math.atan2(sp.x-p.o.position.x,sp.z-p.o.position.z);p.o.rotation.y+=klem(hoekV(p.o.rotation.y,h),-2*dt,2*dt);if(hypot(sp.x-p.o.position.x,sp.z-p.o.position.z)<4&&tijd%7<2.4){p.a2.rotation.x=-.35;p.a2.rotation.z=1.15;p.e2.rotation.set(-.2,0,1.35+sin(tijd*8)*.28);}else p.e2.rotation.z=0;}});}

// ── Scherm ──
const zetT=(e,t)=>{e=$(e);if(e.textContent!==t)e.textContent=t;};let doelPijl=0;
function tekenVakjes(){const v=$('vakjes');v.textContent='';for(let i=0;i<6;i++){const d=document.createElement('i'),n=st.heb[i];if(n){d.textContent=DING[n][0];d.title=DING[n][1];d.className='vol';}v.append(d);}}
const pr=new THREE.Vector3();
function hud(dt){zetT('levens',bew.m.levens?'3/3 ♾️':st.levens+'/3');roepT-=dt;if(roepT<=0)$('roep').style.opacity=0;zegT-=dt;if(zegT<=0)$('lampZegt').classList.remove('aan');zoekKeuze();const k=$('kDoe');k.classList.toggle('kan',!!keuze);zetT('doeNaam',keuze?keuze.naam:'Doe');
 $('kBuk').classList.toggle('in',sp.buk);$('kBuk').hidden=sp.auto;const o=max(0,...wezens.map(a=>a.hond&&op('hond')?0:a.opl)),j=mensen.some(a=>a.st==='jaag');$('oog').style.opacity=o>.04||j?1:0;$('oogV').style.width=min(1,o)*100+'%';$('oog').classList.toggle('jaag',j);zetT('oogT',j?'Ren!':sp.onder?'Verstopt':o>.5?'Pas op!':'Iemand kijkt');$('rand').className=j?'jaag':sp.onder?'onder':'';
 const h=kamer(sp.x,sp.z);zetT('plek',bew.m.slaap?'💤 Iedereen slaapt (M-menu)':bew.m.onzichtbaar?'🫥 Je bent onzichtbaar (M-menu)':sp.auto?Math.round(abs(auto.v)*4)+' km/u':h?h.k.n:zone(sp.x,sp.z)==='buiten'?(thuis(sp.x,sp.z)?'tuin':'buiten'):'');
 // pijltje naar de lamp als je de verkeerde kant op kijkt
 pr.set(lu.x,lu.y,lu.z).project(cam);const weg=pr.z>1||abs(pr.x)>1,p=$('pijl');p.style.opacity=weg&&doelP?1:0;if(weg){const a=hoekV(camY+PI,Math.atan2(lu.x-sp.x,lu.z-sp.z));p.style.left=a>0?'14px':'auto';p.style.right=a>0?'auto':'14px';p.textContent=a>0?'◀ 💡':'💡 ▶';}}

// ── Vensters ──
function laag(id){document.querySelectorAll('.laag').forEach(l=>l.classList.toggle('aan',l.id===id));$('hud').classList.toggle('aan',begonnen&&!id);if(id){const b=$(id).querySelector('button.groot:not([hidden]),button');if(b)b.focus({preventScroll:true});}}
function pauzeer(){bezig=false;losAlles();G.motor(0);}
function verder(){laag('');bezig=true;vorige=performance.now();}
function venster(titel,doe){pauzeer();$('vTitel').textContent=titel;const v=$('vIn');v.textContent='';doe(v);laag('venster');}
function dichtV(){if($('venster').classList.contains('aan'))verder();}$('vDicht').onclick=dichtV;
function blad(t,tekst){venster(t,v=>{const p=document.createElement('div');p.className='blad';p.textContent=tekst;v.append(p);});}
let tikF=null;
function toetsen(titel,code,goed){venster(titel,v=>{let g='';const s=document.createElement('div');s.className='code';const h=document.createElement('p');h.textContent='Weet je de code niet? Kijk in het M-menu.';const t=document.createElement('div');t.className='toetsen';const toon=()=>s.textContent=(g+'••••').slice(0,4).split('').join(' ');toon();
  tikF=k=>{if(k==='⌫')g=g.slice(0,-1);else if(g.length<4){g+=k;G.tik();}toon();if(g.length===4){if(g===code){tikF=null;$('venster').classList.remove('aan');verder();goed();}else{G.fout();h.textContent='Verkeerde code. Probeer het nog eens.';g='';setTimeout(toon,350);}}};
  for(const k of ['1','2','3','4','5','6','7','8','9','','0','⌫']){const b=document.createElement(k?'button':'span');if(k){b.textContent=k;b.onclick=()=>tikF&&tikF(k);if(k==='⌫')b.setAttribute('aria-label','Wissen');}t.append(b);}v.append(s,h,t);});}

// ── M-menu ──
const MATEN=[[.35,'Mini'],[.65,'Klein'],[1,'Gewoon'],[1.4,'Groot'],[2,'Reus']],WIE=[['papa','👨 Papa'],['mama','👩 Mama'],['hond','🐶 Hond Worst'],['schim','👻 Killer'],['oma','👵 Oma Toos'],['juf','👩‍🏫 Juf Noor'],['bas','👨‍🏫 Meester Bas'],['jij','🧒 Jij']];
const AAN=[['levens','Altijd 3 levens'],['onzichtbaar','Onzichtbaar'],['snel','Supersnel'],['slaap','Iedereen slaapt'],['dag','Het is dag']];
const CODES=[['laptopPapa','💻 Laptop van papa','werkkamer'],['laptopMama','💻 Laptop van mama','slaapkamer'],['laptopSem','🖥️ Computer van Sem','huis van Sem'],['kluisWerk','🔐 Kluis','werkkamer'],['kluisZolder','🔐 Kluis','zolder']];
function mMenu(){pauzeer();const f=$('mIn');f.textContent='';const el=(t,k,tx,wie)=>{const e=document.createElement(t);if(k)e.className=k;if(tx!==undefined)e.textContent=tx;(wie||f).append(e);return e;};
 const kn=el('div','mknop');const kaart=el('button','groot','🗺️ Kaart',kn);kaart.onclick=kaartOpen;const al=el('button','groot twee','🗝️ Geef alle sleutels',kn);al.onclick=()=>{for(const d of Object.keys(DING))if(!heb(d)&&!(d==='koekje'&&op('hond')))st.heb.push(d);tekenVakjes();G.vind();bewaar();al.textContent='✓ Je hebt alles';};
 el('h3','','Groot, klein of dik');for(const [id,n] of WIE){const r=el('div','wie');el('b','',n,r);const s=el('div','maten',undefined,r);for(const [m,t] of MATEN){const b=el('button',bew.m.maat[id]===m?'aan':'',t,s);b.onclick=()=>{bew.m.maat[id]=m;[...s.querySelectorAll('button:not(.dik)')].forEach(q=>q.classList.toggle('aan',q===b));G.tik();bewaar();};}const d=el('button','dik'+(bew.m.dik[id]?' aan':''),'Dik',s);d.setAttribute('aria-pressed',!!bew.m.dik[id]);d.onclick=()=>{bew.m.dik[id]=bew.m.dik[id]?0:1;d.classList.toggle('aan',!!bew.m.dik[id]);d.setAttribute('aria-pressed',!!bew.m.dik[id]);G.tik();bewaar();};}
 el('h3','','Aan of uit');const a=el('div','aanuit');for(const [k,t] of AAN){const b=el('button',bew.m[k]?'aan':'',t,a);b.setAttribute('aria-pressed',!!bew.m[k]);b.onclick=()=>{bew.m[k]=bew.m[k]?0:1;if(k==='levens'&&bew.m[k])st.levens=3;b.classList.toggle('aan',!!bew.m[k]);b.setAttribute('aria-pressed',!!bew.m[k]);G.tik();bewaar();};}
 el('h3','','Alle codes');const c=el('div','codes');for(const [k,t,w] of CODES){const r=el('div','',undefined,c),s=el('span','',t,r);el('small','',w,s);el('b','',st.code[k],r);}
 const g=el('button','stil','Alles weer gewoon');g.onclick=()=>{bew.m=MGEWOON();bewaar();mMenu();};laag('mlaag');$('mlaag').scrollTop=0;}
$('mDicht').onclick=verder;
const PLAATS=[['Jouw huis','🏠',50,17,()=>zet(0,9.8,PI)],['Jouw kamer','🛏️',69,17,()=>{zet(plekken.kamerstart.x,plekken.kamerstart.z,PI/2+.5);}],['Oma Toos','👵',31,17,()=>zet(-28,8,PI)],['Killer','👻',12,17,()=>zet(-49,9,PI)],['Sem','🎮',88,17,()=>zet(24,8,PI)],['Park','🌳',50,53,()=>zet(0,44,0)],['School','🏫',50,88,()=>zet(0,84.4,0)]];
function kaartOpen(){pauzeer();const k=$('kaart');k.querySelectorAll('button').forEach(b=>b.remove());for(const [n,i,x,z,doe] of PLAATS){const b=document.createElement('button');b.style.left=x+'%';b.style.top=z+'%';b.textContent=i;const s=document.createElement('small');s.textContent=n;b.append(s);b.onclick=()=>{st.smokkel=true;verder();zwart(()=>{doe();veilig=3;mensen.forEach(a=>{a.opl=0;if(a.st==='jaag'){a.st='rond';a.pad=null;}});if(n!=='Jouw kamer')naarBuiten();});};k.append(b);}laag('kaartlaag');}
$('kaartDicht').onclick=verder;

function knopT(){zetT('kGeluid',bew.geluid?'🔊 Geluid aan':'🔇 Geluid uit');zetT('kMuziek',bew.muziek?'🎵 Muziek aan':'🎵 Muziek uit');zetT('kStem',bew.stem?'💡 Lamp praat':'💡 Lamp is stil');zetT('kBeeld',bew.boven?'🎥 Van boven':'👁️ Door je ogen');}
$('kGeluid').onclick=()=>{bew.geluid=!bew.geluid;if(uit)uit.gain.value=bew.geluid?.8:0;if(!bew.geluid&&window.speechSynthesis)speechSynthesis.cancel();knopT();bewaar();};$('kMuziek').onclick=()=>{G.start();bew.muziek=!bew.muziek;knopT();bewaar();};$('kStem').onclick=()=>{bew.stem=!bew.stem;if(!bew.stem&&window.speechSynthesis)speechSynthesis.cancel();knopT();bewaar();};
function wisselBeeld(){bew.boven=!bew.boven;camP=bew.boven?.95:.05;camZacht=0;knopT();bewaar();}$('kBeeld').onclick=wisselBeeld;
function menu(){pauzeer();knopT();$('kVerder').hidden=!st.bezig||(!begonnen&&st.tijd<3);$('kStart').textContent=$('kVerder').hidden?'Spelen':'Nieuw spel';$('kStart').className=$('kVerder').hidden?'groot':'stil';$('menuTekst').textContent=bew.best?'Je record thuis: '+duur(bew.best):'Sluip ’s nachts het huis uit zonder dat papa en mama je zien.';laag('menu');}
function speel(vers,lv){G.start();if(vers){st=nieuw(lv||st.level);bew.m.slaap=bew.m.onzichtbaar=0;val=0;schim.start=st.level==='schim'?[-45,3.6]:[-47,-3.4];auto.x=11;auto.z=7;auto.h=0;bewaar();}begonnen=true;doelT='';tekenVakjes();if(vers||!sp.klaar){sp.klaar=1;if(st.buiten&&!vers)zet(0,9.8,PI);else naarStart();veilig=4;wezens.forEach(a=>a.terug());camP=bew.boven?.95:.05;}camZacht=0;verder();if(vers)roep(st.level==='huis'?'Je hebt huisarrest!':LV().naam,st.level==='huis'?'Zoek de sleutel en sluip naar buiten':'Zoek 2 sleutels en ontsnap');}
function kiesLevel(){pauzeer();const v=$('levelIn');v.textContent='';for(const k in LEVEL){const l=LEVEL[k],b=document.createElement('button'),r=k==='huis'?bew.best:bew.records[k];b.dataset.level=k;for(const [t,x] of [['i',l.i],['b',l.naam],['span',l.uitleg],['small',r?'Record: '+duur(r):'Nog niet gehaald']]){const e=document.createElement(t);e.textContent=x;b.append(e);}b.onclick=()=>speel(true,k);v.append(b);}laag('levels');}
$('levelTerug').onclick=menu;
$('kStart').onclick=kiesLevel;$('kVerder').onclick=()=>speel(false);$('kEind').onclick=()=>st.bezig?kiesLevel():speel(true,st.level);$('kVrij').onclick=()=>{verder();};

// ── Besturen ──
const toets={};let stok=null,kijk=null,stX=0,stY=0;
function losAlles(){for(const k in toets)toets[k]=false;stok=kijk=null;stX=stY=0;zetStok(null);}
function buk(){if(!bezig||sp.auto)return;if(sp.buk&&W.onder(sp.x,sp.z))return roep('','Kruip eerst onder het meubel uit');sp.buk=!sp.buk;}
addEventListener('keydown',e=>{const k=e.key.toLowerCase();if(!bezig){if($('venster').classList.contains('aan')){if(tikF&&/^\d$/.test(k))tikF(k);else if(tikF&&k==='backspace')tikF('⌫');else if(k==='escape')dichtV();}else if((k==='escape'||k==='m')&&($('mlaag').classList.contains('aan')||$('kaartlaag').classList.contains('aan')))verder();return;}
 if([' ','arrowup','arrowdown','arrowleft','arrowright'].includes(k))e.preventDefault();document.body.classList.add('muis');if(!e.repeat){if(k==='escape')return menu();if(k==='m')return mMenu();if(k==='e'||k==='enter'){e.preventDefault();return doeKnop();}if(k==='c'||k===' '||k==='control')buk();if(k==='v')wisselBeeld();if(k==='h')hulp();}toets[k]=true;});
addEventListener('keyup',e=>{toets[e.key.toLowerCase()]=false;});addEventListener('blur',losAlles);
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(bezig)menu();if(ac)ac.suspend();if(window.speechSynthesis)speechSynthesis.cancel();}else if(ac)ac.resume();});
function zetStok(p){const s=$('stok');if(p){s.style.left=p.x-60+'px';s.style.top=p.y-60+'px';s.style.bottom='auto';}else s.style.left=s.style.top=s.style.bottom='';s.firstElementChild.style.transform=`translate(${stX*38}px,${-stY*38}px)`;}
doek.addEventListener('pointerdown',e=>{if(!bezig)return;try{doek.setPointerCapture(e.pointerId);}catch(_){}document.body.classList.toggle('muis',e.pointerType==='mouse');if(e.pointerType!=='mouse'&&e.clientX<innerWidth*.45&&e.clientY>innerHeight*.3&&!stok){stok={id:e.pointerId,x:e.clientX,y:e.clientY};stX=stY=0;zetStok(stok);}else if(!kijk)kijk={id:e.pointerId,x:e.clientX,y:e.clientY,b:0};});
doek.addEventListener('pointermove',e=>{if(stok&&e.pointerId===stok.id){let dx=(e.clientX-stok.x)/44,dy=(stok.y-e.clientY)/44;const l=hypot(dx,dy);if(l>1){dx/=l;dy/=l;}stX=dx;stY=dy;zetStok(stok);}else if(kijk&&e.pointerId===kijk.id){const dx=e.clientX-kijk.x,dy=e.clientY-kijk.y;kijk.b+=abs(dx)+abs(dy);camY-=dx*.0062;camP=bew.boven||sp.auto?klem(camP+dy*.005,.16,1.35):klem(camP+dy*.0045,-1.1,1.2);kijk.x=e.clientX;kijk.y=e.clientY;}});
const losP=e=>{if(stok&&e.pointerId===stok.id){stok=null;stX=stY=0;zetStok(null);}if(kijk&&e.pointerId===kijk.id){if(kijk.b<6&&e.type==='pointerup'&&e.pointerType==='mouse')doeKnop();kijk=null;}};doek.addEventListener('pointerup',losP);doek.addEventListener('pointercancel',losP);addEventListener('contextmenu',e=>e.preventDefault());
const knop=(id,doe)=>$(id).addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();doe();});knop('kDoe',doeKnop);knop('kBuk',buk);$('kM').onclick=mMenu;$('kPauze').onclick=menu;$('kLamp').onclick=hulp;
function hulp(){if(bezig)zeg(doelT);}
function lees(dt){const t=(...a)=>a.some(k=>toets[k])?1:0;let x=stX+t('d')-t('a'),y=stY+t('w','arrowup')-t('s','arrowdown');const dr=t('arrowright')-t('arrowleft');if(sp.auto||bew.boven)x+=dr;else camY-=dr*2.1*dt;if(sp.auto&&stok){if(abs(stX)<.14)x=0;y=abs(stX)>.4&&abs(stY)<.35?.7:abs(stY)<.15?0:Math.sign(stY)*min(1,abs(stY)*1.4);}const l=hypot(x,y);if(l>1&&!sp.auto){x/=l;y/=l;}inv.x=klem(x,-1,1);inv.y=klem(y,-1,1);}

// ── De klok van het spel ──
let vorige=0,beeld=0,traag=.02,stand=0;
function stap(dt){tijd+=dt;if(val)val=min(1,val+dt*2.2);if(zwartT||val)return;st.tijd+=st.school||st.klaar?0:dt;veilig=max(0,veilig-dt);lees(dt);if(sp.auto)rijTik(dt);else loopTik(dt);for(const a of wezens){if(a.alleen&&a.alleen!==st.level){a.pop.o.visible=a.licht.visible=false;a.opl=0;a.st='rond';continue;}if(a.schim&&(st.schimKlaar||kamer(sp.x,sp.z)?.g.naam!=='schim')){a.opl=0;if(a.st!=='rond'){a.st='rond';a.pad=null;}a.v=0;if(st.schimKlaar)a.h+=klem(hoekV(a.h,Math.atan2(sp.x-a.x,sp.z-a.z)),-2*dt,2*dt);a.teken(dt);continue;}a.tik(dt);if(zwartT||val||!bezig)break;}deurTik(dt);}
let schimGezien=false;
function beeldje(nu){requestAnimationFrame(beeldje);const echt=min(.25,(nu-vorige)/1000);vorige=nu;if(!bezig&&begonnen&&beeld%6&&!zwartT){beeld++;return;}const dt=min(.1,echt);
 if(bezig){const n=Math.ceil(dt/.034)||1;for(let i=0;i<n&&bezig;i++)stap(dt/n);lampTik(dt);hud(dt);if(!schimGezien&&st.level==='huis'&&kamer(sp.x,sp.z)?.g.naam==='schim'&&!st.schimKlaar){schimGezien=true;G.toon(98,1.6,.2,'sawtooth',92);G.toon(104,1.6,.16,'sawtooth',98);roep('Het donkere huis…','Hier woont de killer');}}else if(!begonnen)tijd+=dt;
 U.t.value=tijd;tekenJij(dt);camera(dt);lichtTik(dt);R.render(S,cam);beeld++;
 if(bezig&&beeld>40){traag+=(echt-traag)*.04;if(traag>.034&&stand<4){stand++;traag=.02;beeld=0;if(stand===3){R.shadowMap.enabled=false;maan.castShadow=false;S.traverse(o=>{if(o.material)o.material.needsUpdate=true;});}else{scherp=max(.75,scherp*.78);maat();}}}}
tekenVakjes();menu();requestAnimationFrame(beeldje);
if(location.hash==='#test')window.__sluip={W,sp,wezens,auto,bew,inv,toets,R,stap,zet,speel,doeKnop,opendeur,deuren,doet,plekken,mMenu,kaartOpen,naarBuiten,DOEL,lu,get st(){return st;},get keuze(){zoekKeuze();return keuze;},cam:(y,p)=>{camY=y;camP=p;},get doel(){return doelT;},get bezig(){return bezig;},get val(){return val;},get level(){return st.level;},get veilig(){return veilig;},set veilig(v){veilig=v;},route:()=>route};
})();
