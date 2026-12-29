// 🏙️ Armin's Stad: eigen 3D-stadsspel. Alles (stad, auto's, mensen, geluid) wordt hier zelf gemaakt.
(function(){
'use strict';
const CODE='2580'; // de code om het spel te openen
const $=id=>document.getElementById(id),{PI,sin,cos,abs,min,max,hypot,floor,random,sign}=Math;
const klem=(v,a,b)=>v<a?a:v>b?b:v,kies=a=>a[floor(random()*a.length)],tussen=(a,b)=>a+random()*(b-a);
const hoekV=(a,b)=>{let d=(b-a)%(2*PI);if(d>PI)d-=2*PI;if(d<-PI)d+=2*PI;return d;};

// ── Bewaren ──
let wie='Armin';try{wie=localStorage.getItem('la_actieve_gebruiker')||'Armin';}catch(e){}
const SLEUTEL='la_stad_'+wie;
let bew={geld:0,missie:0,sterren:[],heb:{verf:1,kleerblauw:1},kleer:'kleerblauw',auto:'',muziek:true,geluid:true,klussen:0};
try{const o=JSON.parse(localStorage.getItem(SLEUTEL)||'null');if(o&&typeof o==='object')bew=Object.assign(bew,o);}catch(e){}
function bewaar(){try{localStorage.setItem(SLEUTEL,JSON.stringify(bew));}catch(e){}}

// ── 3D-basis ──
const doek=$('wereld');let R;
try{R=new THREE.WebGLRenderer({canvas:doek,antialias:true,powerPreference:'high-performance'});}
catch(e){$('slotFout').textContent='Dit apparaat kan geen 3D laten zien.';}
const terug=()=>{if(parent!==window)parent.postMessage('stad-dicht','*');else location.href='index.html';};
$('slotTerug').onclick=$('kTerug').onclick=()=>{bewaar();terug();};
if(!R)return;
const S=new THREE.Scene(),cam=new THREE.PerspectiveCamera(62,1,.3,900);
R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFShadowMap;
let scherp=min(devicePixelRatio||1,1.75);
function maat(){const w=innerWidth,h=innerHeight;R.setPixelRatio(scherp);R.setSize(w,h,false);cam.aspect=w/h;cam.fov=w<h?70:60;cam.updateProjectionMatrix();}
addEventListener('resize',maat);maat();
const hemi=new THREE.HemisphereLight('#dcefff','#8a7a5c',1.7),zon=new THREE.DirectionalLight('#fff1d2',2.6);
zon.castShadow=true;zon.shadow.mapSize.set(1024,1024);Object.assign(zon.shadow.camera,{left:-60,right:60,top:60,bottom:-60,near:1,far:260});zon.shadow.bias=-.0012;zon.shadow.normalBias=.12;
S.add(hemi,zon,zon.target);S.fog=new THREE.Fog('#bfe0f5',130,430);S.background=new THREE.Color('#bfe0f5');

// ── Bouwer: plakt veel blokjes aan elkaar tot één vorm (snel op telefoons) ──
class Bouw{
  constructor(){this.p=[];this.n=[];this.c=[];this.u=[];}
  vorm(g,m,kleur){g=g.index?g.toNonIndexed():g.clone();if(m)g.applyMatrix4(m);const k=new THREE.Color(kleur),P=g.attributes.position,N=g.attributes.normal;
    for(let i=0;i<P.count;i++){this.p.push(P.getX(i),P.getY(i),P.getZ(i));this.n.push(N.getX(i),N.getY(i),N.getZ(i));this.c.push(k.r,k.g,k.b);this.u.push(0,0);}return this;}
  blok(x,y,z,w,h,d,kleur,ry=0,rx=0){return this.vorm(new THREE.BoxGeometry(w,h,d),mat(x,y,z,rx,ry,0),kleur);}
  buis(x,y,z,r1,r2,h,kleur,n=8,rx=0,rz=0){return this.vorm(new THREE.CylinderGeometry(r1,r2,h,n),mat(x,y,z,rx,0,rz),kleur);}
  bol(x,y,z,r,kleur,n=1){return this.vorm(new THREE.IcosahedronGeometry(r,n),mat(x,y,z),kleur);}
  vier(a,b,c,d,n,kleur,uv){const k=new THREE.Color(kleur),v=[a,b,c,a,c,d],u=uv||[0,0,0,0,0,0,0,0],w=[0,1,2,0,2,3];
    v.forEach((q,i)=>{this.p.push(...q);this.n.push(...n);this.c.push(k.r,k.g,k.b);this.u.push(u[w[i]*2],u[w[i]*2+1]);});return this;}
  vlak(x,z,w,d,y,kleur){w/=2;d/=2;return this.vier([x-w,y,z+d],[x+w,y,z+d],[x+w,y,z-d],[x-w,y,z-d],[0,1,0],kleur);}
  klaar(){const g=new THREE.BufferGeometry(),f=(n,a,s)=>g.setAttribute(n,new THREE.BufferAttribute(new Float32Array(a),s));f('position',this.p,3);f('normal',this.n,3);f('color',this.c,3);f('uv',this.u,2);return g;}
}
const _q=new THREE.Quaternion(),_e=new THREE.Euler();
function mat(x,y,z,rx=0,ry=0,rz=0,s=1){_e.set(rx,ry,rz);return new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),_q.setFromEuler(_e),new THREE.Vector3(s,s,s));}
const MAT=new THREE.MeshLambertMaterial({vertexColors:true});

// ── De stad ──
const N=8,P=64,WEG=8,BINNEN=24,HUIS=20.2,RAND=292,X=i=>(i-N/2)*P,BX=a=>(a-(N-1)/2)*P;
let zaad=20260;const rnd=()=>{zaad=(zaad*16807)%2147483647;return zaad/2147483647;},rk=a=>a[floor(rnd()*a.length)],rt=(a,b)=>a+rnd()*(b-a);
const dozen=Array.from({length:N*N},()=>[]),schansen=[];
function doos(x,z,w,d,h){const a=floor((x+N*P/2)/P),b=floor((z+N*P/2)/P);if(dozen[b*N+a])dozen[b*N+a].push({x0:x-w/2,x1:x+w/2,z0:z-d/2,z1:z+d/2,h});}
const inBlok=(x,z)=>{const a=((x+N*P/2)%P+P)%P-P/2,b=((z+N*P/2)%P+P)%P-P/2;return abs(x)<N*P/2&&abs(z)<N*P/2&&abs(a)<BINNEN&&abs(b)<BINNEN;};
function grond(x,z){let y=inBlok(x,z)?.18:0;
  for(const s of schansen){const dx=x-s.x,dz=z-s.z,l=dx*sin(s.h)+dz*cos(s.h),b=dx*cos(s.h)-dz*sin(s.h);if(abs(b)<s.b/2&&abs(l)<s.l/2)y=max(y,y+(l/s.l+.5)*s.hoog);}return y;}
const RUIT=4; // vakjes per textuur
function ramen(lamp){const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');g.fillStyle=lamp?'#000':'#fff';g.fillRect(0,0,256,256);let s=7;
  for(let y=0;y<4;y++)for(let x=0;x<4;x++){s=(s*73+41)%101;const X0=x*64,Y0=y*64;
    if(lamp){if(s%3){g.fillStyle=s%2?'#ffd58a':'#ffe9bd';g.fillRect(X0+14,Y0+12,36,40);}}
    else{g.fillStyle='#e9e4da';g.fillRect(X0+10,Y0+8,44,48);g.fillStyle=s%2?'#47719a':'#3c6288';g.fillRect(X0+14,Y0+12,36,40);g.fillStyle='#7fa9cb';g.fillRect(X0+14,Y0+12,36,9);g.fillStyle='#e9e4da';g.fillRect(X0+30,Y0+12,4,40);g.fillStyle='#0002';g.fillRect(X0+8,Y0+56,48,4);}}
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t;}
const MATRAAM=new THREE.MeshLambertMaterial({vertexColors:true,map:ramen(false),emissiveMap:ramen(true),emissive:'#ffffff',emissiveIntensity:0});
const stuk={};function vak(x,z){const k=floor((x+300)/150)+'_'+floor((z+300)/150);return stuk[k]||(stuk[k]={g:new Bouw(),m:new Bouw()});}
function gebouw(x,z,w,d,h,kleur,dak='#8b8f98',y0=.18){const {g,m}=vak(x,z),a=w/2,b=d/2,y1=y0+h,nu=max(1,Math.round(w/3.2))/RUIT,nd=max(1,Math.round(d/3.2))/RUIT,nh=max(1,Math.round(h/3.4))/RUIT;
  const w4=(p,q,n,u)=>m.vier([p[0],y0,p[1]],[q[0],y0,q[1]],[q[0],y1,q[1]],[p[0],y1,p[1]],n,kleur,[0,0,u,0,u,nh,0,nh]);
  w4([x-a,z+b],[x+a,z+b],[0,0,1],nu);w4([x+a,z-b],[x-a,z-b],[0,0,-1],nu);w4([x+a,z+b],[x+a,z-b],[1,0,0],nd);w4([x-a,z-b],[x-a,z+b],[-1,0,0],nd);
  g.vlak(x,z,w,d,y1,dak);doos(x,z,w,d,y1);return y1;}
function dakrand(x,z,w,d,y,kl){const g=vak(x,z).g;g.blok(x,y+.3,z+d/2-.2,w,.7,.4,kl).blok(x,y+.3,z-d/2+.2,w,.7,.4,kl).blok(x+w/2-.2,y+.3,z,.4,.7,d,kl).blok(x-w/2+.2,y+.3,z,.4,.7,d,kl);}
function boom(x,z,s=1,vast=true){const g=vak(x,z).g,k=rk(['#4f9e45','#5fae4a','#3f8c48','#79b84e']);g.buis(x,1.3*s,z,.22*s,.32*s,2.6*s,'#7b5636',6);g.bol(x,3.6*s,z,1.7*s,k).bol(x+.8*s,3*s,z+.4*s,1.1*s,k).bol(x-.7*s,3.1*s,z-.5*s,1.15*s,k);if(vast)doos(x,z,.7,.7,5);}
function bord(tekst,x,y,z,ry,w,h,bg,fg){const c=document.createElement('canvas');c.width=512;c.height=Math.round(512*h/w);const g=c.getContext('2d');g.fillStyle=bg;g.fillRect(0,0,512,c.height);g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';let f=c.height*.62;g.font='900 '+f+'px system-ui,sans-serif';const b=g.measureText(tekst).width;if(b>470){f*=470/b;g.font='900 '+f+'px system-ui,sans-serif';}g.fillText(tekst,256,c.height/2+f*.04);
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:t,fog:true}));m.position.set(x,y,z);m.rotation.y=ry;S.add(m);}
const KL=['#e98d6b','#f1c77e','#8fb9c9','#d9705e','#f3ead7','#a9c29a','#c98fa0','#dcb48c','#7f9fc4'];
function huizenrij(x,z,lang,ri){ // rij grachtenhuizen; ri: kant waar de voordeur zit
  let l=-lang/2;while(l<lang/2-4){const w=min(rt(5.2,7),lang/2-l),h=rt(7,12.5),k=rk(KL),d=9,zij=ri%2===1,cx=x+(zij?0:l+w/2),cz=z+(zij?l+w/2:0),g=vak(cx,cz).g;
    const y=gebouw(cx,cz,zij?d:w-.12,zij?w-.12:d,h,k,'#7a3f35');
    // puntdak
    const a=w/2,b=d/2,t=y+3.4,M=mat(cx,0,cz,0,zij?PI/2:0,0),V=(...q)=>new THREE.Vector3(...q).applyMatrix4(M).toArray(),n=(...q)=>new THREE.Vector3(...q).normalize().transformDirection(M).toArray(),dk=rk(['#a4473a','#7d4038','#5d6570','#b45a3f']);
    g.vier(V(-a,y,b),V(0,t,b),V(0,t,-b),V(-a,y,-b),n(-3.4,a,0),dk);g.vier(V(a,y,-b),V(0,t,-b),V(0,t,b),V(a,y,b),n(3.4,a,0),dk);
    g.vier(V(-a,y,b),V(a,y,b),V(0,t,b),V(0,t,b),n(0,0,1),k);g.vier(V(a,y,-b),V(-a,y,-b),V(0,t,-b),V(0,t,-b),n(0,0,-1),k);
    const vx=[0,1,0,-1][ri],vz=[1,0,-1,0][ri],zx=zij?0:-a*.4,zz=zij?-a*.4:0;g.blok(cx+vx*4.55+zx,1.38,cz+vz*4.55+zz,zij?.2:1.3,2.4,zij?1.3:.2,rk(['#2c5a4b','#27406b','#7a2f33','#333']));
    l+=w;}
}
function maakBlok(a,b){const x=BX(a),z=BX(b),g=vak(x,z).g,naam=a+','+b;let soort={'3,3':'politie','4,4':'garage','1,1':'veld','4,3':'plein','3,4':'park','6,1':'molen','6,6':'schans','1,5':'park','0,3':'schans','2,6':'winkel','5,2':'winkel','4,5':'winkel'}[naam]||rk(['huis','huis','flat','flat','toren','winkel']);
  g.blok(x,.02,z,48,.32,48,'#c9c3b7');
  const onder=k=>g.vlak(x,z,41,41,.2,k);
  if(soort==='huis'){onder('#7fb45d');huizenrij(x,z+15.6,40,0);huizenrij(x,z-15.6,40,2);huizenrij(x+15.6,z,20,1);huizenrij(x-15.6,z,20,3);boom(x-4,z-3);boom(x+5,z+4);}
  if(soort==='flat'){onder('#b9b4aa');for(const [i,j] of [[-1,-1],[1,-1],[-1,1],[1,1]]){const h=rt(11,30),w=rt(13,17),d=rt(13,17),k=rk(KL),cx=x+i*(HUIS-w/2),cz=z+j*(HUIS-d/2),y=gebouw(cx,cz,w,d,h,k);dakrand(cx,cz,w,d,y,k);g.blok(cx+2,y+.8,cz-1,3,1.6,2.4,'#9aa1a8');}}
  if(soort==='toren'){onder('#bdb9b2');const k=rk(['#9cc3d9','#e8dcc6','#e3a47f','#b8c7d6']),h=rt(34,56);let y=gebouw(x,z,30,30,9,k);const y2=gebouw(x,z,21,21,h,k,'#7e8a96',y);gebouw(x,z,13,13,7,'#fff6e6','#68737e',y2);g.buis(x,y2+12,z,.15,.3,10,'#d14b3c',5);for(const i of [-1,1])for(const j of [-1,1])boom(x+i*18,z+j*18,.8);}
  if(soort==='winkel'){onder('#c5b9a4');const nm=naam==='2,6'?["Faro's Pizza",'Bakker Bol','Fietsen & Zo']:naam==='5,2'?['IJs van Sana','Speelgoedhal','Kapper Knip']:naam==='4,5'?['RYANAPPZ1','Muziekhuis','Bloemen']:['Kaasboer','Supermarkt','Boekwinkel'];
    [-13.4,0,13.4].forEach((o,i)=>{const k=rk(KL),y=gebouw(x+o,z+7,13,20,rt(6,9.5),k);dakrand(x+o,z+7,13,20,y,k);const s=rk(['#d1493f','#12636b','#e2912e','#355e9e']);for(let q=0;q<6;q++)g.blok(x+o-5+q*2,3.6,z+17.9,2,.18,2.2,q%2?'#fff6e6':s,0,.25);bord(nm[i],x+o,5.1,z+17.12,0,10,1.7,s,'#fff');});for(let i=-2;i<3;i++)boom(x+i*8,z-14,.85);}
  if(soort==='politie'){onder('#b3bac3');const y=gebouw(x,z-6,34,20,10,'#dfe8f2');dakrand(x,z-6,34,20,y,'#2756a8');bord('POLITIE',x,8.4,z+4.12,0,16,2.4,'#2756a8','#fff');g.buis(x-12,8,z+14,.12,.15,16,'#ddd',6);g.blok(x-10,15,z+14,4,2.2,.1,'#ff8a1f');}
  if(soort==='garage'){onder('#a8a49c');gebouw(x-9,z-9,20,18,8,'#ff9d45');gebouw(x+11,z-10,16,16,14,'#f3ead7');g.blok(x-9,2.8,z+.1,9,5.2,.3,'#4a5360');bord('Sana Garage',x-9,6.7,z+.15,0,14,1.9,'#123a6b','#ffb066');g.vlak(x-9,z+9,14,14,.24,'#8c8a86');}
  if(soort==='plein'){onder('#dcc9a6');for(let i=-2;i<3;i++)g.vlak(x+i*8,z,3,41,.22,'#cbb48c');g.buis(x,.6,z,6,6.3,1,'#a9b3ba',20).buis(x,1.05,z,5.4,5.4,.3,'#4fa8d8',20).buis(x,2.2,z,.6,1,3,'#c4ccd2',10).buis(x,3.7,z,2.2,.5,.6,'#c4ccd2',14);doos(x,z,11,11,1.4);for(const i of [-1,1])for(const j of [-1,1]){boom(x+i*16,z+j*16);g.blok(x+i*9,.6,z+j*14,3,.2,.9,'#8a5a34').blok(x+i*9,.35,z+j*14,2.6,.4,.6,'#555');}}
  if(soort==='park'){onder('#74b356');g.vlak(x,z,4,41,.23,'#d9c79b').vlak(x,z,41,4,.24,'#d9c79b');g.buis(x+11,.2,z+11,6.5,6.5,.12,'#4fa8d8',18);for(let i=0;i<13;i++){const px=rt(-18,18),pz=rt(-18,18);if(abs(px)>3.4&&abs(pz)>3.4&&hypot(px-11,pz-11)>8)boom(x+px,z+pz,rt(.8,1.3));}for(let i=0;i<40;i++){const px=rt(-18,18),pz=rt(-19,-4);if(abs(px)>3)g.bol(x+px,.4,z+pz,.22,rk(['#ff8a1f','#ff5a6e','#ffd23f','#fff']),0);}}
  if(soort==='veld'){onder('#58a548');for(let i=-3;i<4;i+=2)g.vlak(x+i*5.8,z,5.8,41,.22,'#64b352');g.vlak(x,z,.3,40,.26,'#fff');for(const s of [-1,1]){g.vlak(x+s*20,z,.3,40,.26,'#fff').vlak(x,z+s*20,40,.3,.26,'#fff');g.buis(x+s*19,1.5,z-3.5,.12,.12,2.8,'#fff',6).buis(x+s*19,1.5,z+3.5,.12,.12,2.8,'#fff',6).blok(x+s*19,2.9,z,.2,.2,7.2,'#fff');g.buis(x+s*20,7,z+s*20,.25,.35,14,'#ccc',6).blok(x+s*20,14,z+s*20,3,1.6,.5,'#fff6d8',PI/4);}}
  if(soort==='molen'){onder('#7dbb57');['#ff5a4d','#ffd23f','#ff8ac0','#ff8a1f','#fff','#9a5bd0'].forEach((k,i)=>{for(let j=0;j<20;j++)for(const s of [-1,1])if(s*9>-20){g.blok(x-18+i*3,.55,z+s*(4+j*.75),.35,.5,.35,k);}});g.buis(x+10,6.5,z,3,5,12.6,'#8a4d38',8).buis(x+10,14,z,.6,3.3,2.8,'#4b4038',8);doos(x+10,z,8.5,8.5,15);g.blok(x+10,1.4,z+4.8,1.6,2.4,.5,'#2c5a4b');}
  if(soort==='schans'){onder('#8d9298');for(let i=-3;i<4;i++)g.vlak(x+i*5.5,z-15,.25,8,.23,'#fff');schans(x-9,z+2,0);schans(x+9,z+2,PI);}
  // lantaarns en stoepbomen
  for(const [i,j] of [[-1,-1],[1,1]]){const lx=x+i*22.6,lz=z+j*22.6;g.buis(lx,2.8,lz,.09,.13,5.4,'#3d4a58',6).bol(lx,5.7,lz,.38,'#fff0b8',0);}
  if(soort!=='schans'&&soort!=='veld'&&rnd()<.75)for(const o of [-12,0,12])boom(x+o,z+22.6*rk([-1,1]),.6,false);
}
function schans(x,z,h,l=11,b=6.5,hoog=3){schansen.push({x,z,h,l,b,hoog});const g=vak(x,z).g,y=grond(x-sin(h)*(l/2-.01),z-cos(h)*(l/2-.01)),M=mat(x,y,z,0,h,0),V=(...q)=>new THREE.Vector3(...q).applyMatrix4(M).toArray(),n=(...q)=>new THREE.Vector3(...q).normalize().transformDirection(M).toArray(),a=b/2,L=l/2;
  for(let i=0;i<4;i++){const z0=-L+i*l/4,z1=z0+l/4,y0=i*hoog/4,y1=y0+hoog/4;g.vier(V(-a,y0,z0),V(-a,y1,z1),V(a,y1,z1),V(a,y0,z0),n(0,l,-hoog),i%2?'#fff6e6':'#ff8a1f');}
  g.vier(V(-a,0,L),V(a,0,L),V(a,hoog,L),V(-a,hoog,L),n(0,0,1),'#c45f12');g.vier(V(a,0,L),V(a,0,-L),V(a,0,-L),V(a,hoog,L),n(1,0,0),'#d96c15');g.vier(V(-a,0,-L),V(-a,0,L),V(-a,hoog,L),V(-a,0,-L),n(-1,0,0),'#d96c15');}
(function bouwStad(){
  const M=N*P/2+WEG,v=vak(0,0).g;
  const zee=new THREE.Mesh(new THREE.PlaneGeometry(2400,2400),new THREE.MeshLambertMaterial({color:'#3f9fcf'}));zee.rotation.x=-PI/2;zee.position.y=-1.4;S.add(zee);
  const strand=new THREE.Mesh(new Bouw().blok(0,-1.55,0,600,3,600,'#ecd49a').klaar(),MAT);strand.receiveShadow=true;S.add(strand);
  const weg=new THREE.Mesh(new Bouw().vlak(0,0,2*M,2*M,.0,'#565c66').klaar(),MAT);weg.receiveShadow=true;S.add(weg);
  for(let i=0;i<=N;i++)for(let j=0;j<N;j++){const m=BX(j);for(let q=-3;q<=3;q++){vak(X(i),m).g.vlak(X(i),m+q*6,.3,3,.04,'#f4efe2');vak(m,X(i)).g.vlak(m+q*6,X(i),3,.3,.04,'#f4efe2');}
    if((i+j)%2)for(let q=-3;q<=3;q++){vak(X(i),m).g.vlak(X(i)+q*2,m-22.5,1,2.6,.045,'#fff');vak(m,X(i)).g.vlak(m+22.5,X(i)+q*2,2.6,1,.045,'#fff');}}
  for(let a=0;a<N;a++)for(let b=0;b<N;b++)maakBlok(a,b);
  for(let i=0;i<46;i++){const t=i/46*2*PI,s=282/max(abs(sin(t)),abs(cos(t))),px=sin(t)*s,pz=cos(t)*s,g=vak(px,pz).g;g.buis(px,3,pz,.2,.35,6,'#a27848',6);for(let q=0;q<6;q++)g.blok(px+sin(q)*1.3,5.9,pz+cos(q)*1.3,.7,.12,2.8,'#4aa552',q,.35);}
  schans(0,274,PI/2);schans(-274,60,0);schans(274,-90,PI);
  for(const k in stuk){for(const [b,m] of [[stuk[k].g,MAT],[stuk[k].m,MATRAAM]])if(b.p.length){const o=new THREE.Mesh(b.klaar(),m);o.castShadow=o.receiveShadow=true;o.matrixAutoUpdate=false;S.add(o);}delete stuk[k];}
})();
const wieken=new THREE.Mesh((()=>{const b=new Bouw();for(let i=0;i<4;i++){const M=mat(0,0,0,0,0,i*PI/2);b.vorm(new THREE.BoxGeometry(.3,9,.2),M.clone().multiply(mat(0,4.5,0)),'#5a4636');b.vorm(new THREE.BoxGeometry(1.7,7.4,.08),M.clone().multiply(mat(1,5,0)),'#fff6e6');}return b.klaar();})(),MAT);
wieken.position.set(BX(6)+10,13.4,BX(1)+3.8);wieken.castShadow=true;S.add(wieken);
// wolken
const wolken=new THREE.Mesh((()=>{const b=new Bouw();for(let i=0;i<22;i++){const x=tussen(-420,420),z=tussen(-420,420),y=tussen(95,130);for(let q=0;q<4;q++)b.vorm(new THREE.IcosahedronGeometry(tussen(7,13),1),mat(x+q*10-15,y+tussen(-2,2),z+tussen(-5,5)),'#fff');}return b.klaar();})(),new THREE.MeshBasicMaterial({color:'#fff',transparent:true,opacity:.8,fog:false}));S.add(wolken);

// ── Botsen met muren ──
function duw(o,r,y=0){let raak=false;const a=floor((o.x+N*P/2)/P),b=floor((o.z+N*P/2)/P);
  if(a>=0&&b>=0&&a<N&&b<N)for(const d of dozen[b*N+a]){if(y>d.h-.3)continue;const px=klem(o.x,d.x0,d.x1),pz=klem(o.z,d.z0,d.z1);let dx=o.x-px,dz=o.z-pz;const l=hypot(dx,dz);if(l>=r)continue;raak=true;
    if(l>1e-4){o.x=px+dx/l*r;o.z=pz+dz/l*r;o.nx=dx/l;o.nz=dz/l;}
    else{const k=[o.x-d.x0,d.x1-o.x,o.z-d.z0,d.z1-o.z],m=k.indexOf(min(...k));o.nx=[-1,1,0,0][m];o.nz=[0,0,-1,1][m];if(m===0)o.x=d.x0-r;if(m===1)o.x=d.x1+r;if(m===2)o.z=d.z0-r;if(m===3)o.z=d.z1+r;}}
  for(const as of ['x','z'])if(abs(o[as])>RAND){o[as]=sign(o[as])*RAND;o.nx=as==='x'?-sign(o.x):0;o.nz=as==='z'?-sign(o.z):0;raak=true;}
  return raak;}
function inMuur(x,y,z){const a=floor((x+N*P/2)/P),b=floor((z+N*P/2)/P);if(a>=0&&b>=0&&a<N&&b<N)for(const d of dozen[b*N+a])if(y<d.h&&x>d.x0&&x<d.x1&&z>d.z0&&z<d.z1)return d;return null;}

// ── Auto's ──
const SOORT={
  stad:{naam:'Stadsauto',l:4,b:1.9,top:25,trek:13,leven:100},sport:{naam:'Sportauto',l:4.3,b:2,top:37,trek:22,leven:90},bus:{naam:'Busje',l:5,b:2.1,top:22,trek:10,leven:140},
  truck:{naam:'Vrachtwagen',l:6.4,b:2.4,top:20,trek:8,leven:220},taxi:{naam:'Taxi',l:4.2,b:1.9,top:27,trek:15,leven:110},politie:{naam:'Politieauto',l:4.3,b:2,top:32,trek:18,leven:150},ijs:{naam:'IJscowagen',l:5,b:2.2,top:21,trek:10,leven:150},race:{naam:'Raketracer',l:4.6,b:2.1,top:46,trek:30,leven:130}};
const vormen={};
function autoVorm(s,k){const sl=s+k;if(vormen[sl])return vormen[sl];const b=new Bouw(),{l,b:w}=SOORT[s],ruit='#28435e',L=l/2,wielZ=l*.31;
  for(const i of [-1,1])for(const j of [-1,1]){b.buis(i*(w/2-.12),.38,j*wielZ,.4,.4,.32,'#22252b',10,0,PI/2);b.buis(i*(w/2+.045),.38,j*wielZ,.2,.2,.02,'#cfd6dc',8,0,PI/2);}
  const cab=(z,y,ln,h,br,kl=k)=>{const g=new THREE.BoxGeometry(br,h,ln),p=g.attributes.position;for(let i=0;i<p.count;i++)if(p.getY(i)>0){p.setZ(i,p.getZ(i)*.68);p.setX(i,p.getX(i)*.86);}g.computeVertexNormals();b.vorm(g,mat(0,y,z),ruit);b.blok(0,y+h/2+.02,z,br*.87,.1,ln*.7,kl);};
  if(s==='truck'){b.blok(0,.75,0,w*.9,.4,l,'#3a3f48').blok(0,1.55,L-1,w,1.5,1.8,k).blok(0,2,L-.12,w*.86,.7,.1,ruit).blok(0,2.1,-1,w,2.5,l-2.2,'#f3ead7').blok(0,2.1,-1,w+.04,.4,l-2.3,k);}
  else if(s==='bus'||s==='ijs'){b.blok(0,.85,0,w,.8,l,k);cab(.1,1.7,l*.9,1,w*.96);if(s==='ijs'){b.blok(0,1.45,0,w+.03,.35,l*.8,'#ff8ac0').buis(0,2.75,.2,.42,.08,.8,'#e2a457',8).bol(0,3.4,.2,.5,'#fff').bol(0,3.85,.2,.32,'#ff8ac0');}}
  else if(s==='sport'||s==='race'){b.blok(0,.6,0,w,.45,l,k).blok(0,.86,-.5,w*.94,.2,l*.55,k);cab(-.25,1.12,2,.5,w*.8);b.blok(0,1.18,-L+.25,w*.95,.08,.45,k).blok(.6,1,-L+.25,.1,.3,.2,k).blok(-.6,1,-L+.25,.1,.3,.2,k).blok(0,.84,L-.9,.5,.03,1.6,'#fff6e6');if(s==='race')b.buis(.5,.7,-L-.1,.22,.28,.5,'#ccc',10,PI/2).buis(-.5,.7,-L-.1,.22,.28,.5,'#ccc',10,PI/2);}
  else{b.blok(0,.72,0,w,.62,l,k);cab(-.2,1.32,2.3,.62,w*.9);if(s==='taxi')b.blok(0,1.82,-.2,.8,.24,.35,'#fff');if(s==='politie')b.blok(0,.74,0,w+.03,.22,l*.8,'#ff8a1f').blok(0,.98,0,w+.02,.12,l*.8,'#2756a8');}
  const h=s==='truck'?1:.75;for(const i of [-1,1])b.blok(i*w*.34,h,L+.01,.38,.2,.05,'#fffbe0').blok(i*w*.34,h,-L-.01,.38,.18,.05,'#e0322c');
  return vormen[sl]=b.klaar();}
const zwaaiL=new THREE.BoxGeometry(.5,.18,.3),MR=new THREE.MeshBasicMaterial({color:'#ff3b30'}),MB=new THREE.MeshBasicMaterial({color:'#2f7bff'});
const autos=[],VERF=['#e5533d','#2f7dc4','#f0b429','#f3ead7','#3aa17e','#454c57','#8d5bb5','#e67fa5'];
class Auto{
  constructor(s,x,z,h,k=kies(VERF),ai=''){this.k=s==='taxi'?'#f7c325':s==='politie'?'#fff':s==='ijs'?'#fff6e6':k;Object.assign(this,{s,x,z,h,ai,y:0,vx:0,vz:0,vy:0,v:0,leven:SOORT[s].leven,wacht:0,kx:0,kz:0,pts:[],lucht:0,stuur:0});
    this.o=new THREE.Group();this.o.rotation.order='YXZ';this.m=new THREE.Mesh(autoVorm(s,this.k),MAT);this.m.castShadow=true;this.o.add(this.m);
    if(s==='politie'){this.l1=new THREE.Mesh(zwaaiL,MR);this.l2=new THREE.Mesh(zwaaiL,MB);this.l1.position.set(.3,1.82,-.2);this.l2.position.set(-.3,1.82,-.2);this.o.add(this.l1,this.l2);}
    this.y=grond(x,z);S.add(this.o);autos.push(this);this.zet();}
  zet(){this.o.position.set(this.x,this.y,this.z);this.o.rotation.set(-(this.helX||0),this.h,(this.helZ||0));}
  weg(){S.remove(this.o);const i=autos.indexOf(this);if(i>=0)autos.splice(i,1);}
  schade(n,door){if(this.kapot)return;this.leven-=n;if(this.leven<=0){this.kapot=true;knal(this.x,this.y+1,this.z);G.boem();
      if(door)misdaad(.6);if(sp.auto===this){stapUit(true);raakSpeler(18);roep('Auto kapot!','Zoek een andere auto');}else if(this.ai==='dief'&&this.opKapot)this.opKapot();this.weg();}}
}
const RI=[[0,-1],[1,0],[0,1],[-1,0]]; // noord, oost, zuid, west
const lijn=(i,j,d,a)=>({x:X(i)+RI[d][0]*a-RI[d][1]*4,z:X(j)+RI[d][1]*a+RI[d][0]*4});
function opWeg(a,i,j,d,t=.5){ // zet een auto op de rijbaan die van kruising i,j richting d gaat
  a.i=i+RI[d][0];a.j=j+RI[d][1];a.d=d;const p=lijn(i,j,d,8+t*46);a.x=p.x;a.z=p.z;a.h=Math.atan2(RI[d][0],RI[d][1]);a.pts=[lijn(a.i,a.j,d,-9.5)];a.v=8;a.y=0;a.kx=a.kz=0;}
const magR=(i,j,d)=>{const a=i+RI[d][0],b=j+RI[d][1];return a>=0&&b>=0&&a<=N&&b<=N;};
function volgende(a,doel,weg){let o=[0,1,2,3].filter(d=>magR(a.i,a.j,d)&&d!==(a.d+2)%4);if(!o.length)o=[(a.d+2)%4];let d=kies(o);
  if(doel){const f=q=>hypot(X(a.i+RI[q][0])-doel.x,X(a.j+RI[q][1])-doel.z);o.sort((p,q)=>f(p)-f(q));d=weg?o[o.length-1]:o[0];}
  const p=lijn(a.i,a.j,d,9.5);a.i+=RI[d][0];a.j+=RI[d][1];a.d=d;a.pts.push(p,lijn(a.i,a.j,d,-9.5));}
function willekeurigeWeg(r0,r1){for(let t=0;t<40;t++){const i=floor(random()*(N+1)),j=floor(random()*(N+1)),d=floor(random()*4);if(!magR(i,j,d))continue;const x=X(i)+RI[d][0]*32,z=X(j)+RI[d][1]*32,a=hypot(x-sp.x,z-sp.z);if(a>r0&&a<r1&&!autos.some(q=>hypot(q.x-x,q.z-z)<14))return[i,j,d];}return null;}
function stuurNaar(a,x,z,top,dt,draai=2.6){const w=Math.atan2(x-a.x,z-a.z),dh=hoekV(a.h,w);a.h+=klem(dh,-draai*dt,draai*dt)*min(1,abs(a.v)/4+.15);const v=top*(abs(dh)>.6?.5:1);a.v+=klem(v-a.v,-30*dt,(a.trek||11)*dt);}
function rijAI(a,dt){
  if(a.wacht>0){a.wacht-=dt;a.v*=.85;}
  const sx=sin(a.h),sz=cos(a.h),D=hypot(sp.x-a.x,sp.z-a.z);let top=13;
  if(a.ai==='agent'){top=20+ster()*1.3;a.trek=14;}
  if(a.ai==='dief'){top=D>75?11:20.5;a.trek=13;}
  if(a.ai==='agent'&&D<30&&a.wacht<=0){ // rechtstreeks achter je aan
    if(sp.auto||D>9)stuurNaar(a,sp.x,sp.z,sp.auto?top:min(top,D),dt,3);else a.v*=.9;a.pts.length=0;
    if(!sp.auto&&D<16&&a.v<7&&!a.leeg&&agenten.length<min(5,ster()+1)){a.leeg=true;const m=new Mens('agent',a.x+cos(a.h)*1.8,a.z-sin(a.h)*1.8);m.wagen=a;}
  }else{
    if(a.ai==='agent'&&!a.pts.length){let b=1e9;for(let i=0;i<=N;i++)for(let j=0;j<=N;j++){const q=hypot(X(i)-a.x,X(j)-a.z);if(q<b){b=q;a.i=i;a.j=j;}}a.d=-1;a.pts.push({x:X(a.i),z:X(a.j)});}
    if(a.pts.length<2)volgende(a,a.ai==='agent'||a.ai==='dief'?sp:null,a.ai==='dief');
    const p=a.pts[0],q=hypot(p.x-a.x,p.z-a.z);if(q<(a.ai==='rijder'?2:4.5)||((p.x-a.x)*sx+(p.z-a.z)*sz<0&&q<7))a.pts.shift();
    if(q<10&&a.ai==='rijder')top=8;
    // stop voor wat er voor je rijdt of loopt
    if(a.wacht<=0&&a.ai==='rijder'){let stop=false;const kijk=(x,z,b)=>{const dx=x-a.x,dz=z-a.z,v=dx*sx+dz*sz;if(v>0&&v<8+a.v*.25&&abs(dx*sz-dz*sx)<b)stop=true;};
      for(const b of autos)if(b!==a&&abs(b.x-a.x)<14&&abs(b.z-a.z)<14&&(b===sp.auto||b.ai!=='rijder'||abs(hoekV(a.h,b.h))<1.2))kijk(b.x,b.z,2);if(!sp.auto)kijk(sp.x,sp.z,1.7);
      a.stil=stop?(a.stil||0)+dt:0;if(stop&&a.stil<7)top=0;if(a.stil>1.4&&a.stil<1.45&&D<30)G.toeter(.25);if(a.stil>9)a.stil=0;}
    if(a.wacht<=0)stuurNaar(a,p.x,p.z,top,dt,a.ai==='rijder'?2.6:3.2);
  }
  if(a.ai==='agent'||a.ai==='dief'){a.vast=abs(a.v)>4&&hypot(a.x-(a.ox??a.x),a.z-(a.oz??a.z))<abs(a.v)*dt*.35?(a.vast||0)+dt:0;if(a.vast>.7){a.v=-9;a.vast=0;a.achter=.9;}if(a.achter>0){a.achter-=dt;a.v=-8;a.h+=1.3*dt;}}
  a.ox=a.x;a.oz=a.z;a.x+=(sin(a.h)*a.v+a.kx)*dt;a.z+=(cos(a.h)*a.v+a.kz)*dt;a.kx*=Math.exp(-4*dt);a.kz*=Math.exp(-4*dt);
  if(duw(a,1.5)){a.v*=.93;}
  const g=grond(a.x,a.z);a.y+=(g-a.y)*min(1,12*dt);
}
function rijSpeler(a,dt){const T=SOORT[a.s],gas=inv.y,st=inv.x;let sx=sin(a.h),sz=cos(a.h),f=a.vx*sx+a.vz*sz,z=-a.vx*sz+a.vz*sx;const opGrond=a.y<=grond(a.x,a.z)+.15,zand=max(abs(a.x),abs(a.z))>N*P/2+WEG+1,top=T.top*(zand?.65:1);
  if(opGrond){if(gas>.05){f+=T.trek*gas*(f<0?2.4:1-klem(f/top,0,1)**2)*dt;}else if(gas<-.05){f+=(f>0?-30:-T.trek*.8*(1-klem(-f/9,0,1)))*-gas*dt;}
    f*=Math.exp(-(gas?0.08:.55)*dt);if(f>top)f+=(top-f)*2*dt;if(inv.rem){f*=Math.exp(-1.1*dt);}z*=Math.exp(-(inv.rem?1.5:8)*dt);
    const r=2.7/(1+abs(f)*.026)*klem(f/8,-1,1);a.stuur+=(st-a.stuur)*min(1,9*dt);a.h-=a.stuur*r*(inv.rem?1.45:1)*dt;if(inv.rem&&abs(z)>5&&random()<.4)stof(a.x-sx*1.7,a.y+.2,a.z-sz*1.7,'#e8e8e8',.5);}
  // na het draaien blijft de snelheid in de oude richting: dat geeft het glijden
  const vx=f*sx-z*sz,vz=f*sz+z*sx;a.vx=vx;a.vz=vz;const vr=hypot(vx,vz),ox=a.x,oz=a.z;a.x+=vx*dt;a.z+=vz*dt;
  let g=grond(a.x,a.z);if(g-a.y>1){a.x=ox;a.z=oz;a.vx*=-.35;a.vz*=-.35;g=grond(ox,oz);}
  for(const q of [1,-1]){const o={x:a.x+sin(a.h)*q*T.l*.27,z:a.z+cos(a.h)*q*T.l*.27},x0=o.x,z0=o.z;if(duw(o,T.b*.55,a.y)){a.x+=o.x-x0;a.z+=o.z-z0;const vn=a.vx*o.nx+a.vz*o.nz;if(vn<0){a.vx-=1.35*vn*o.nx;a.vz-=1.35*vn*o.nz;if(vn<-7){a.schade(-vn*.55);G.bots(-vn/30);schud=min(.6,-vn/40);for(let i=0;i<5;i++)stof(o.x-o.nx,a.y+.8,o.z-o.nz,'#ffd98a',.3);}}}}
  if(a.y<=g+.02||g>a.y){const st0=(g-a.y)/dt;a.vy=klem(st0>0?st0:0,0,13);a.y=g;if(a.lucht>.65){roep('Sprong! +'+floor(a.lucht*20),'');verdien(floor(a.lucht*20));}a.lucht=0;if(st0<=.01)a.vy=0;}
  else{a.vy-=22*dt;a.y+=a.vy*dt;if(a.y>g+.4)a.lucht+=dt;else if(a.y<g)a.y=g;}
  const v2=grond(a.x+sin(a.h)*1.8,a.z+cos(a.h)*1.8),v1=grond(a.x-sin(a.h)*1.8,a.z-cos(a.h)*1.8),hel=a.lucht>.05?klem(a.vy*.03,-.3,.3):klem(Math.atan2(v2-v1,3.6),-.4,.4);a.helX=(a.helX||0)+(hel-(a.helX||0))*min(1,8*dt);a.helZ=(a.helZ||0)+(klem(-a.stuur*f*.0035,-.09,.09)-(a.helZ||0))*min(1,8*dt);
  a.v=a.vx*sin(a.h)+a.vz*cos(a.h);a.snel=vr;sp.x=a.x;sp.z=a.z;sp.y=a.y;sp.h=a.h;}
function botsAutos(){for(let i=0;i<autos.length;i++)for(let j=i+1;j<autos.length;j++){const a=autos[i],b=autos[j];if(abs(a.x-b.x)>7||abs(a.z-b.z)>7||abs(a.y-b.y)>1.6)continue;
  const ik=a===sp.auto||b===sp.auto;if(!ik&&a.ai==='rijder'&&b.ai==='rijder')continue;
  for(const p of [1,-1])for(const q of [1,-1]){const ax=a.x+sin(a.h)*p*SOORT[a.s].l*.26,az=a.z+cos(a.h)*p*SOORT[a.s].l*.26,bx=b.x+sin(b.h)*q*SOORT[b.s].l*.26,bz=b.z+cos(b.h)*q*SOORT[b.s].l*.26;let dx=bx-ax,dz=bz-az;const l=hypot(dx,dz)||.01,r=2.05-l;if(r<=0)continue;dx/=l;dz/=l;
    const sa=a===sp.auto?.35:b===sp.auto?.65:.5;a.x-=dx*r*sa;a.z-=dz*r*sa;b.x+=dx*r*(1-sa);b.z+=dz*r*(1-sa);
    const v=c=>c===sp.auto?[c.vx,c.vz]:[sin(c.h)*c.v+c.kx,cos(c.h)*c.v+c.kz],[avx,avz]=v(a),[bvx,bvz]=v(b),rel=(avx-bvx)*dx+(avz-bvz)*dz;
    if(rel>0){const s=(c,k)=>{if(c===sp.auto){c.vx+=dx*k*.55;c.vz+=dz*k*.55;}else{c.kx+=dx*k*.8;c.kz+=dz*k*.8;c.v*=.8;}};s(a,-rel);s(b,rel);
      if(rel>6){G.bots(rel/30);const c=a===sp.auto?b:a;if(ik){sp.auto.schade(rel*.35);if(sp.auto||c)c.schade(rel*(c.ai==='dief'?2:.9),true);schud=min(.5,rel/45);if(c.ai==='rijder'){c.wacht=1.6;if((c.boos||0)<tijd){c.boos=tijd+4;misdaad(.34);praat(c,kies(['Hé! Mijn auto!','Pas op!','Kijk uit joh!']));}}if(c.ai==='agent'&&(c.boos||0)<tijd){c.boos=tijd+3;misdaad(.3);}}stof((ax+bx)/2,a.y+.8,(az+bz)/2,'#ffd98a',.4);}}
  }}}

// ── Mensen ──
const HUID=['#f2c9a1','#d99e6b','#a86f45','#7a4a2c','#eab98c'],HAAR=['#2b1c14','#6b4226','#d9a441','#1c1c22','#a33b20'];
const mensen=[],agenten=[],boeven=[];
function mensVorm(t){const b=new Bouw(),p=PI;b.blok(0,1.12,0,.62,.72,.36,t.trui).blok(0,1.72,0,.42,.44,.42,t.huid);
  if(t.pet){b.blok(0,1.98,0,.47,.17,.47,t.pet).blok(0,1.92,.3,.42,.06,.22,t.pet);}else b.blok(0,1.95,-.02,.47,.16,.47,t.haar).blok(0,1.78,-.2,.46,.3,.1,t.haar);
  b.blok(.1,1.75,.215,.06,.08,.02,'#222').blok(-.1,1.75,.215,.06,.08,.02,'#222');if(t.band)b.blok(0,1.75,.2,.44,.12,.04,t.band).blok(.1,1.75,.225,.07,.07,.02,'#fff').blok(-.1,1.75,.225,.07,.07,.02,'#fff');if(t.tas)b.blok(0,1.15,-.28,.42,.5,.22,t.tas);if(t.streep)b.blok(0,1.15,0,.64,.14,.38,t.streep);
  const been=new Bouw().blok(0,-.33,0,.25,.68,.28,t.broek).blok(0,-.68,.05,.26,.14,.4,t.schoen||'#333').klaar(),arm=new Bouw().blok(0,-.22,0,.18,.5,.22,t.trui).blok(0,-.54,0,.16,.18,.18,t.huid),armB=new Bouw().blok(0,-.22,0,.18,.5,.22,t.trui).blok(0,-.54,0,.16,.18,.18,t.huid);
  if(t.blaster)armB.blok(0,-.72,.06,.16,.5,.2,'#ff8a1f').blok(0,-.98,.06,.1,.14,.12,'#37d6a4').blok(0,-.62,.24,.2,.2,.18,t.verf||'#2fb4ff');
  return{lijf:b.klaar(),been,arm:arm.klaar(),armB:armB.klaar()};}
function maakPop(t){const v=mensVorm(t),o=new THREE.Group(),m=g=>{const q=new THREE.Mesh(g,MAT);q.castShadow=true;o.add(q);return q;};const p={o,lijf:m(v.lijf),b1:m(v.been),b2:m(v.been),a1:m(v.arm),a2:m(v.armB)};p.b1.position.set(.16,.77,0);p.b2.position.set(-.16,.77,0);p.a1.position.set(.41,1.42,0);p.a2.position.set(-.41,1.42,0);return p;}
const vlekM={};function vlekMat(k){return vlekM[k]||(vlekM[k]=new THREE.MeshLambertMaterial({color:k}));}
const vlekG=new THREE.IcosahedronGeometry(.22,0);
function loopPop(p,fase,snel,mik,zit){const s=sin(fase)*min(1,snel/3.5)*.85;p.b1.rotation.x=zit?-1.45:s;p.b2.rotation.x=zit?-1.45:-s;p.a1.rotation.x=zit?-.5:-s;p.a2.rotation.x=mik?-1.5:zit?-.5:s;p.lijf.rotation.z=zit?sin(fase)*.12:0;}
class Mens{
  constructor(rol,x,z,extra){const t=rol==='agent'?{huid:kies(HUID),trui:'#27508f',broek:'#1e2f4d',pet:'#27508f',streep:'#ff8a1f',blaster:true,verf:'#2fb4ff'}:rol==='boef'?{huid:kies(HUID),trui:'#6a3d9a',broek:'#3a2a4f',pet:'#4b2a72',band:'#241433',blaster:true,verf:'#8ee03c'}:{huid:kies(HUID),trui:kies(KL),broek:kies(['#3c4f74','#5a4a3a','#2f3437','#7b8791']),haar:kies(HAAR),tas:random()<.25?kies(VERF):null};
    Object.assign(this,{rol,x,z,y:.18,h:random()*6,v:0,f:random()*6,leven:rol==='boef'?3:2,duizel:0,bang:0,schiet:tussen(.5,2),kx:0,kz:0,hop:0,vlekken:[],thuis:{x,z}},extra);
    this.p=maakPop(t);if(this.baas)this.p.o.scale.setScalar(1.7);S.add(this.p.o);(rol==='agent'?agenten:rol==='boef'?boeven:mensen).push(this);}
  weg(){S.remove(this.p.o);for(const l of [mensen,agenten,boeven]){const i=l.indexOf(this);if(i>=0)l.splice(i,1);}}
  naarStoep(){const a=klem(Math.round(this.x/P+3.5),0,7),b=klem(Math.round(this.z/P+3.5),0,7);this.a=a;this.b=b;const dx=this.x-BX(a),dz=this.z-BX(b);this.hk=abs(dx)>abs(dz)?(dx>0?1:3):(dz>0?2:0);this.ri=random()<.5?1:-1;}
  raak(k,hard=1){if(this.duizel>0&&this.rol!=='boef')return;const m=new THREE.Mesh(vlekG,vlekMat(k));m.position.set(tussen(-.25,.25),tussen(.9,1.8),tussen(-.2,.24));m.scale.set(tussen(.8,1.6),tussen(.6,1.3),tussen(.8,1.4));this.p.o.add(m);this.vlekken.push(m);if(this.vlekken.length>12)this.p.o.remove(this.vlekken.shift());
    this.leven-=hard;if(this.rol==='boef'){this.wakker=true;if(this.leven<=0&&!this.klaar){this.klaar=true;this.duizel=3;verdien(this.baas?250:25);if(this.opKlaar)this.opKlaar();}}
    else if(this.rol==='agent'){misdaad(.5);if(this.leven<=0){this.duizel=5;this.leven=2;}}
    else{misdaad(.25);this.bang=6;if(random()<.5)praat(this,kies(['Hihi, verf!','Hé, mijn trui!','Ik ben een kunstwerk!','Dat kriebelt!','Mama kijkt boos!']));if(this.leven<=0){this.duizel=3.5;this.leven=2;}}}
  tik(dt){const D=hypot(sp.x-this.x,sp.z-this.z);let vx=0,vz=0,mik=false;
    if(this.duizel>0){this.duizel-=dt;this.f+=dt*6;if(random()<dt*4)stof(this.x+tussen(-.4,.4),this.y+2.1,this.z+tussen(-.4,.4),'#ffe45c',.4);if(this.duizel<=0){if(this.klaar){for(let i=0;i<10;i++)stof(this.x,this.y+1,this.z,'#b58cff',.6);return this.weg();}if(this.rol==='mens'){this.vlekken.forEach(v=>this.p.o.remove(v));this.vlekken=[];}}}
    else if(this.rol==='mens'){
      if(this.bang>0){this.bang-=dt;const l=D||1;vx=(this.x-sp.x)/l*5.5;vz=(this.z-sp.z)/l*5.5;if(this.bang<=0)this.naarStoep();}
      else{if(this.a===undefined)this.naarStoep();const cx=BX(this.a),cz=BX(this.b),H=[[-22,-22],[22,-22],[22,22],[-22,22]],q=H[((this.ri>0?this.hk+1:this.hk)%4+4)%4],dx=cx+q[0]-this.x,dz=cz+q[1]-this.z,l=hypot(dx,dz);if(l<1){this.hk=(this.hk+this.ri+4)%4;}else{vx=dx/l*1.7;vz=dz/l*1.7;}}
    }else if(this.rol==='agent'){
      if(ster()===0){const w=this.wagen;if(!w||D>40||w.kapot){if(D>25)return this.weg();}else{const dx=w.x-this.x,dz=w.z-this.z,l=hypot(dx,dz);if(l<2.4){w.leeg=false;w.wacht=0;return this.weg();}vx=dx/l*5;vz=dz/l*5;}}
      else if(sp.auto&&D>14){if(this.wagen){this.wagen.leeg=false;}return this.weg();}
      else if(D>1.2){vx=(sp.x-this.x)/D*6.4;vz=(sp.z-this.z)/D*6.4;if(ster()>=3&&D>6&&D<24){mik=true;this.schiet-=dt;if(this.schiet<0){this.schiet=2.2;vuurVan(this,'#2fb4ff',5);}}}
    }else{ // boef van de Slijmbende
      if(D<30)this.wakker=true;const thuis=hypot(this.x-this.thuis.x,this.z-this.thuis.z);
      if(this.wakker&&D<38){mik=true;this.schiet-=dt;if(this.schiet<0&&D<28&&!inMuur((this.x+sp.x)/2,1.3,(this.z+sp.z)/2)){this.schiet=this.baas?.55:tussen(1.2,2.1);vuurVan(this,'#8ee03c',this.baas?9:6);}
        const l=D||1,r=D>13?1:D<7?-1:0,zij=sin(tijd*.7+this.f*0+this.thuis.x)*2.4;vx=(sp.x-this.x)/l*r*3+(sp.z-this.z)/l*zij;vz=(sp.z-this.z)/l*r*3-(sp.x-this.x)/l*zij;if(thuis>17){vx=(this.thuis.x-this.x)/thuis*3;vz=(this.thuis.z-this.z)/thuis*3;}}
      else if(thuis>4){vx=(this.thuis.x-this.x)/thuis*2;vz=(this.thuis.z-this.z)/thuis*2;}}
    // opzij springen voor auto's
    if(this.hop<=0&&this.duizel<=0)for(const c of autos){const vv=c===sp.auto?c.snel||0:abs(c.v);if(vv<5)continue;const dx=this.x-c.x,dz=this.z-c.z,s=c===sp.auto?[c.vx/vv,c.vz/vv]:[sin(c.h),cos(c.h)],v=dx*s[0]+dz*s[1],b=dx*s[1]-dz*s[0];if(v>-2&&v<2+vv*.32&&abs(b)<1.9){this.hop=.55;const r=b>=0?1:-1;this.kx=s[1]*r*11;this.kz=-s[0]*r*11;if(c===sp.auto){if(random()<.5)praat(this,kies(['Hé! Kijk uit!','Oeps!','Dit is een stoep!','Wááá!']));if((this.boos||0)<tijd&&inBlok(this.x,this.z)){this.boos=tijd+5;misdaad(.15);}this.bang=2;}break;}}
    if(this.hop>0)this.hop-=dt;const l=hypot(vx,vz);if(l>.1){this.h+=hoekV(this.h,mik?Math.atan2(sp.x-this.x,sp.z-this.z):Math.atan2(vx,vz))*min(1,10*dt);}else if(mik)this.h=Math.atan2(sp.x-this.x,sp.z-this.z);
    this.x+=(vx+this.kx)*dt;this.z+=(vz+this.kz)*dt;this.kx*=Math.exp(-3.5*dt);this.kz*=Math.exp(-3.5*dt);duw(this,.4);if(this.duizel<=0)this.f+=l*dt*2.6;
    this.y=grond(this.x,this.z);this.p.o.position.set(this.x,this.y+(this.hop>0?sin((.55-this.hop)/.55*PI)*1.1:0)-(this.duizel>0?.55*this.p.o.scale.x:0),this.z);this.p.o.rotation.y=this.h;loopPop(this.p,this.f,l,mik,this.duizel>0);}
}

// ── Speler ──
const KLEER={kleerblauw:{naam:'Blauwe trui',i:'👕',prijs:0,t:{trui:'#2f7dc4',broek:'#2c3547',pet:null}},kleeroranje:{naam:'Oranje fan',i:'🧡',prijs:150,t:{trui:'#ff8a1f',broek:'#f3ead7',pet:'#ff8a1f'}},kleerpiloot:{naam:'Racepak',i:'🏁',prijs:350,t:{trui:'#d8342c',broek:'#d8342c',pet:'#fff',streep:'#fff'}},kleergoud:{naam:'Gouden pak',i:'👑',prijs:1200,t:{trui:'#f2bd2b',broek:'#d79a12',pet:'#ffe27a',schoen:'#fff',tas:'#b2401f'}}};
const BLAST={verf:{naam:'Verfblaster',i:'🎨',prijs:0,wacht:.26,n:1,snel:52,uit:.012,kl:['#ff4f7b','#2fb4ff','#ffd23f'],info:'Schiet verfballen'},slijm:{naam:'Slijmspuit',i:'🟢',prijs:300,wacht:.09,n:1,snel:46,uit:.05,kl:['#8ee03c','#5fc22d'],hard:.5,info:'Heel snel'},confetti:{naam:'Confettikanon',i:'🎉',prijs:600,wacht:.75,n:9,snel:42,uit:.13,kl:['#ff4f7b','#ffd23f','#37d6a4','#2fb4ff','#b58cff'],hard:.7,info:'Negen ballen tegelijk'},ballon:{naam:'Waterballon',i:'🎈',prijs:900,wacht:.95,n:1,snel:27,uit:0,kl:['#2f7bff'],plof:6,hard:3,info:'Grote plons'}};
const WAGEN={wstad:{naam:'Eigen stadsauto',i:'🚙',prijs:250,s:'stad',k:'#37d6a4'},wsport:{naam:'Eigen sportauto',i:'🏎️',prijs:800,s:'sport',k:'#ff8a1f'},wtruck:{naam:'Eigen truck',i:'🚚',prijs:1000,s:'truck',k:'#123a6b'},wrace:{naam:'Raketracer',i:'🚀',prijs:2500,s:'race',k:'#8d2bd6'}};
const sp={x:BX(4)+14,z:BX(4)+22,y:.18,h:0,v:0,vy:0,f:0,leven:100,auto:null,wacht:0,mik:0,wapen:'verf',ver:0};let pop;
function kleedAan(){if(pop)S.remove(pop.o);pop=maakPop(Object.assign({huid:'#d99e6b',haar:'#2b1c14',blaster:true,verf:BLAST[sp.wapen].kl[0]},(KLEER[bew.kleer]||KLEER.kleerblauw).t));S.add(pop.o);}
kleedAan();
let camY=PI,camP=.33,camVrij=9,schud=0,tijd=0,bezig=false,klok=.2;
const inv={x:0,y:0,rem:false,schiet:false},toets={};
function loopSpeler(dt){const kr=hypot(inv.x,inv.y),fx=sin(camY),fz=cos(camY),top=7.6,wx=(-fz*inv.x+fx*inv.y)*top,wz=(fx*inv.x+fz*inv.y)*top;
  sp.vx=(sp.vx||0)+(wx-(sp.vx||0))*min(1,11*dt);sp.vz=(sp.vz||0)+(wz-(sp.vz||0))*min(1,11*dt);const ox=sp.x,oz=sp.z;sp.x+=sp.vx*dt;sp.z+=sp.vz*dt;duw(sp,.42,sp.y);
  for(const a of autos){if(abs(a.x-sp.x)>4||abs(a.z-sp.z)>4||sp.y>a.y+1.3)continue;const T=SOORT[a.s],s=sin(a.h),c=cos(a.h),dx=sp.x-a.x,dz=sp.z-a.z,l=dx*s+dz*c,b=dx*c-dz*s,hl=T.l/2+.4,hb=T.b/2+.4;if(abs(l)<hl&&abs(b)<hb){const pl=hl-abs(l),pb=hb-abs(b);if(pb<pl){const q=sign(b)*pb;sp.x+=c*q;sp.z-=s*q;}else{const q=sign(l)*pl;sp.x+=s*q;sp.z+=c*q;}
      const v=hypot(sin(a.h)*a.v+a.kx,cos(a.h)*a.v+a.kz);if(v>7&&(sp.au||0)<tijd){sp.au=tijd+1.2;raakSpeler(v*.8);sp.vx+=s*v;sp.vz+=c*v;sp.vy=5;sp.y+=.1;G.bots(.3);}}}
  let g=grond(sp.x,sp.z);if(g-sp.y>.9){sp.x=ox;sp.z=oz;g=grond(ox,oz);}
  if(inv.spring&&sp.y<=g+.05){sp.vy=7.4;sp.y+=.06;G.toon(300,.12,.12,'sine',520);}inv.spring=false;
  if(sp.y>g+.02||sp.vy>0){sp.vy-=20*dt;sp.y=max(g,sp.y+sp.vy*dt);if(sp.y<=g)sp.vy=0;}else sp.y=g;
  const v=hypot(sp.vx,sp.vz);sp.f+=v*dt*2.1;if(sp.mik>0){sp.mik-=dt;sp.h+=hoekV(sp.h,sp.mikH)*min(1,20*dt);}else if(kr>.1)sp.h+=hoekV(sp.h,Math.atan2(sp.vx,sp.vz))*min(1,12*dt);
  if(camVrij>1.2&&kr>.2)camY-=inv.x*1.5*dt;
  pop.o.position.set(sp.x,sp.y,sp.z);pop.o.rotation.y=sp.h;loopPop(pop,sp.f,v,sp.mik>0,false);if(sp.y>g+.1){pop.b1.rotation.x=-.6;pop.b2.rotation.x=.4;}}
function dichtsteAuto(){let b=null,d=4.8;for(const a of autos){const q=hypot(a.x-sp.x,a.z-sp.z)-(SOORT[a.s].l-4)*.4;if(q<d&&abs(a.y-sp.y)<2){d=q;b=a;}}return b;}
function stapIn(){const a=dichtsteAuto();if(!a)return roep('','Loop naar een auto toe');
  if(a.ai==='dief'){a.schade(1);return;}
  if(a.ai){const h=a.h+PI/2;if(a.ai==='rijder'){const m=new Mens('mens',a.x+sin(h)*2,a.z+cos(h)*2);m.bang=4;praat(m,kies(['Hé! Dat is mijn auto!','Kom terug met mijn auto!','Mijn boodschappen liggen er nog in!']));misdaad(1);}else misdaad(1.4);}
  a.vx=sin(a.h)*a.v;a.vz=cos(a.h)*a.v;a.ai='';a.geparkeerd=false;a.leeg=false;sp.auto=a;a.snel=0;a.kx=a.kz=0;pop.o.visible=false;camVrij=9;roep('',SOORT[a.s].naam);G.toon(150,.1,.2,'square');}
function stapUit(gooi){const a=sp.auto;if(!a)return;sp.auto=null;a.v=0;a.los=tijd;for(const q of [1,-1,1.8,-1.8]){const o={x:a.x+cos(a.h)*2.2*q,z:a.z-sin(a.h)*2.2*q};if(!duw(o,.45,a.y)||q===-1.8){sp.x=o.x;sp.z=o.z;break;}}sp.vx=sp.vz=0;sp.y=max(a.y,grond(sp.x,sp.z));sp.vy=gooi?6:0;pop.o.visible=true;G.motor(0,0);}
const eigen=()=>WAGEN[bew.auto];
function belAuto(){const w=eigen();if(!w)return roep('','Koop eerst een eigen auto in de winkel');if(sp.auto)return roep('','Je zit al in een auto');
  let b=null;for(let i=0;i<=N;i++)for(let j=0;j<=N;j++)for(let d=0;d<4;d++)if(magR(i,j,d))for(const t of [.15,.5,.85]){const p=lijn(i,j,d,8+t*46),q=hypot(p.x-sp.x,p.z-sp.z);if(q>5&&(!b||q<b.q)&&!autos.some(a=>!a.eigen&&hypot(a.x-p.x,a.z-p.z)<5))b={...p,q,h:Math.atan2(RI[d][0],RI[d][1])};}
  if(!b)return;autos.filter(a=>a.eigen).forEach(a=>a.weg());const a=new Auto(w.s,b.x,b.z,b.h,w.k);a.eigen=true;for(let i=0;i<14;i++)stof(b.x,1,b.z,'#fff',.7);G.toeter(.3);roep('','Je '+w.naam.toLowerCase()+' staat klaar!');}

// ── Verfballen, vlekken, deeltjes ──
const kogels=[],kG=new THREE.IcosahedronGeometry(.16,1);
function vuur(x,y,z,h,op,T,van,kl,schade){const m=new THREE.Mesh(kG,vlekMat(kl));m.position.set(x,y,z);if(T.plof)m.scale.setScalar(2.2);S.add(m);kogels.push({m,vx:sin(h)*T.snel*cos(op),vy:sin(op)*T.snel,vz:cos(h)*T.snel*cos(op),t:1.6,van,kl,T,schade});}
function vuurVan(m,kl,schade){const D=hypot(sp.x-m.x,sp.z-m.z),h=Math.atan2(sp.x-m.x,sp.z-m.z)+tussen(-.06,.06),y=1.35*m.p.o.scale.x;vuur(m.x+sin(h)*.9,m.y+y,m.z+cos(h)*.9,h,Math.atan2(sp.y+1.1-m.y-y,D)+D*.004,{snel:21},m,kl,schade);if(D<40)G.plop(.5);}
const mikpunten=()=>[...boeven.filter(b=>!b.klaar),...(ster()?agenten:[]),...mensen];
function schiet(dt){sp.wacht-=dt;if(!inv.schiet||sp.wacht>0)return;const T=BLAST[sp.wapen];sp.wacht=T.wacht;let h=sp.auto?camY:(camVrij<1.2||hypot(inv.x,inv.y)<.1)?camY:sp.h,op=T.plof?.28:.02;
  let b=null,bs=1e9;const y0=sp.y+(sp.auto?1.9:1.4);const pr=(o,y,f)=>{const dx=o.x-sp.x,dz=o.z-sp.z,d=hypot(dx,dz);if(d>42||d<.5)return;const hh=abs(hoekV(h,Math.atan2(dx,dz)));if(hh>.62*f)return;const s=(d+hh*30)/f;if(s<bs&&!inMuur(sp.x+dx*.5,1.4,sp.z+dz*.5)){bs=s;b={o,d,y};}};
  for(const m of mikpunten())if(m.duizel<=0)pr(m,(m.y||0)+1.15*m.p.o.scale.x,m.rol==='mens'?.55:1.6);for(const a of autos)if(a!==sp.auto&&(a.ai==='dief'||a.ai==='agent'))pr(a,a.y+1,a.ai==='dief'?1.7:.9);
  if(b){const dt0=b.d/T.snel,v=b.o.ai?[sin(b.o.h)*b.o.v,cos(b.o.h)*b.o.v]:[0,0],tx=b.o.x+v[0]*dt0,tz=b.o.z+v[1]*dt0;h=Math.atan2(tx-sp.x,tz-sp.z);op=Math.atan2(b.y-y0+4.5*dt0*dt0,b.d);}
  sp.mikH=h;sp.mik=.45;if(!sp.auto&&!b)sp.h=h;const uit=sp.auto?1.3:.8;for(let i=0;i<T.n;i++)vuur(sp.x+sin(h)*uit-cos(h)*.35,y0,sp.z+cos(h)*uit+sin(h)*.35,h+tussen(-T.uit,T.uit),op+tussen(-T.uit,T.uit),T,'ik',kies(T.kl),T.hard||1);G.plop(1);
  for(const m of mensen)if(!m.bang&&hypot(m.x-sp.x,m.z-sp.z)<14)m.bang=4;}
const VL=90,vlekD=new THREE.InstancedMesh(new THREE.CircleGeometry(.55,9),new THREE.MeshLambertMaterial({polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),VL);vlekD.frustumCulled=false;vlekD.receiveShadow=true;S.add(vlekD);let vlekI=0;const _m=new THREE.Matrix4(),_c=new THREE.Color(),_v=new THREE.Vector3(),_v2=new THREE.Vector3(),_z=new THREE.Vector3(0,0,1);
_m.makeScale(0,0,0);for(let i=0;i<VL;i++){vlekD.setMatrixAt(i,_m);vlekD.setColorAt(i,_c.set('#fff'));}
function vlek(x,y,z,nx,ny,nz,kl,s=1){_q.setFromUnitVectors(_z,_v.set(nx,ny,nz));_m.compose(_v.set(x+nx*.04,y+ny*.04,z+nz*.04),_q,_v2.setScalar(s*tussen(.8,1.4)));vlekD.setMatrixAt(vlekI,_m);vlekD.setColorAt(vlekI,_c.set(kl));vlekI=(vlekI+1)%VL;vlekD.instanceMatrix.needsUpdate=vlekD.instanceColor.needsUpdate=true;}
const DN=260,deel=new THREE.InstancedMesh(new THREE.BoxGeometry(.2,.2,.2),new THREE.MeshBasicMaterial(),DN),dl=Array.from({length:DN},()=>({t:0}));deel.frustumCulled=false;S.add(deel);let dI=0;for(let i=0;i<DN;i++)deel.setColorAt(i,_c.set('#fff'));
function stof(x,y,z,kl,t=.5,kr=3){const d=dl[dI];Object.assign(d,{x,y,z,vx:tussen(-kr,kr),vy:tussen(.5,kr*1.4),vz:tussen(-kr,kr),t,T:t});deel.setColorAt(dI,_c.set(kl));deel.instanceColor.needsUpdate=true;dI=(dI+1)%DN;}
function knal(x,y,z){for(let i=0;i<70;i++)stof(x,y,z,kies(['#ff8a1f','#ffd23f','#ff4f7b','#fff','#37d6a4','#2fb4ff']),tussen(.6,1.5),9);if(hypot(x-sp.x,z-sp.z)<25)schud=.6;}
function plons(k,x,y,z){for(let i=0;i<34;i++)stof(x,y+.3,z,kies(['#2f7bff','#8fd0ff','#fff']),.8,7);G.plons();for(const m of mikpunten())if(hypot(m.x-x,m.z-z)<k.T.plof){m.raak(k.kl,k.schade);const l=hypot(m.x-x,m.z-z)||1;m.kx=(m.x-x)/l*8;m.kz=(m.z-z)/l*8;}for(const a of [...autos])if(a!==sp.auto&&hypot(a.x-x,a.z-z)<k.T.plof)a.schade(35,true);}
function kogelTik(dt){for(let i=kogels.length-1;i>=0;i--){const k=kogels[i],p=k.m.position;k.t-=dt;k.vy-=9*dt;let weg=k.t<=0;const st=max(1,Math.ceil(hypot(k.vx,k.vz)*dt/.6));
  for(let s=0;s<st&&!weg;s++){p.x+=k.vx*dt/st;p.y+=k.vy*dt/st;p.z+=k.vz*dt/st;const g=grond(p.x,p.z);
    if(p.y<g+.05){vlek(p.x,g+.06,p.z,0,1,0,k.kl);weg=true;break;}
    const d=inMuur(p.x,p.y,p.z);if(d){const q=[p.x-d.x0,d.x1-p.x,p.z-d.z0,d.z1-p.z],m=q.indexOf(min(...q));vlek(m===0?d.x0:m===1?d.x1:p.x,p.y,m===2?d.z0:m===3?d.z1:p.z,[-1,1,0,0][m],0,[0,0,-1,1][m],k.kl);weg=true;break;}
    if(k.van==='ik'){for(const m of mikpunten()){const sc=m.p.o.scale.x;if(hypot(m.x-p.x,m.z-p.z)<.62*sc&&p.y<m.y+2.3*sc){if(!k.T.plof)m.raak(k.kl,k.schade);weg=true;break;}}
      if(!weg)for(const a of autos)if(a!==sp.auto&&abs(p.y-a.y-.9)<1.2&&hypot(a.x-p.x,a.z-p.z)<1.9){if(!k.T.plof)a.schade(a.ai==='dief'?9*k.schade:6*k.schade,true);if(a.ai==='rijder'&&(a.boos||0)<tijd){a.boos=tijd+4;misdaad(.2);}weg=true;break;}}
    else if(p.y<sp.y+2.1&&hypot(sp.x-p.x,sp.z-p.z)<(sp.auto?1.9:.6)){if(sp.auto)sp.auto.schade(k.schade*.7);else raakSpeler(k.schade);weg=true;}}
  if(weg){if(k.t>0||k.T.plof){for(let q=0;q<5;q++)stof(p.x,p.y,p.z,k.kl,.4);if(k.T.plof)plons(k,p.x,p.y,p.z);else if(hypot(p.x-sp.x,p.z-sp.z)<35)G.spat();}S.remove(k.m);kogels.splice(i,1);}}}
function deelTik(dt){for(let i=0;i<DN;i++){const d=dl[i];if(d.t>0){d.t-=dt;d.vy-=9*dt;d.x+=d.vx*dt;d.y+=d.vy*dt;d.z+=d.vz*dt;const s=max(0,d.t/d.T)*1.2;_m.makeScale(s,s,s).setPosition(d.x,d.y,d.z);}else _m.makeScale(0,0,0);deel.setMatrixAt(i,_m);}deel.instanceMatrix.needsUpdate=true;}

// ── Politie ──
let hitte=0,kwijt=0,pak=0;const ster=()=>min(5,floor(hitte+.001));
function misdaad(n){if(!bezig)return;const v=ster();hitte=min(5.9,hitte+n);kwijt=0;if(ster()>v){G.toon(620,.15,.2,'square',880);if(v===0)roep('','👮 De politie zoekt je! Rijd weg.');}}
function politieTik(dt){const n=ster(),ag=autos.filter(a=>a.ai==='agent');
  if(n){let zicht=1e9;for(const a of ag)zicht=min(zicht,hypot(a.x-sp.x,a.z-sp.z));for(const a of agenten)zicht=min(zicht,hypot(a.x-sp.x,a.z-sp.z));
    if(zicht>42)kwijt+=dt;else kwijt=max(0,kwijt-dt*2);if(kwijt>7){kwijt=0;hitte=n-1;if(n===1)hitte=0;G.toon(500,.2,.15,'sine',300);if(!hitte){roep('Ontsnapt!','De politie is je kwijt');}}
    if(ag.length<n+(n>3?1:0)&&(politieTik.w=(politieTik.w||0)-dt)<0){politieTik.w=3.5;const w=willekeurigeWeg(70,130);if(w){const a=new Auto('politie',0,0,0,'#fff','agent');opWeg(a,...w);}}
    let bij=false;const traag=sp.auto?(sp.auto.snel||0)<4:true;for(const m of agenten)if(m.duizel<=0&&hypot(m.x-sp.x,m.z-sp.z)<(sp.auto?3.6:2))bij=true;if(sp.auto)for(const a of ag)if(hypot(a.x-sp.x,a.z-sp.z)<5.5)bij=true;
    pak=klem(pak+(bij&&traag?dt/2.6:-dt/1.5),0,1);if(pak>=1)opgepakt();
  }else{pak=0;hitte=max(0,hitte-dt*.04);for(const a of ag){a.ai='rijder';a.trek=0;a.leeg=false;a.wacht=0;if(!a.pts.length||hypot(a.pts[0].x-a.x,a.pts[0].z-a.z)>70){a.ai='';a.geparkeerd=true;}}}}
function opnieuwBij(x,z,h){if(sp.auto){const a=sp.auto;stapUit();a.v=0;}Object.assign(sp,{x,z,y:.18,h,vx:0,vz:0,vy:0,leven:100});camY=h;hitte=0;pak=0;kwijt=0;[...agenten].forEach(a=>a.weg());autos.filter(a=>a.ai==='agent').forEach(a=>a.weg());kogels.forEach(k=>S.remove(k.m));kogels.length=0;}
function opgepakt(){const b=min(200,floor(bew.geld*.1));bew.geld-=b;bewaar();if(M)mislukt('');opnieuwBij(BX(3),BX(3)+15,0);roep('Gepakt!',b?'Boete: '+b+' munten':'Deze keer geen boete');G.toon(300,.5,.2,'sawtooth',90);}
function raakSpeler(n){sp.leven-=n;sp.auT=tijd;G.toon(180,.12,.15,'square',90);if(sp.leven<=0){if(M)mislukt('');opnieuwBij(BX(4)+4,BX(3)+21,0);roep('Uitgeteld!','Je bent weer opgeknapt op het plein');}}
function verdien(n){bew.geld+=n;bewaar();G.munt();}

// ── Missies ──
let M=null;const mid=(i,j,d)=>({x:X(i)+RI[d][0]*32-RI[d][1]*5,z:X(j)+RI[d][1]*32+RI[d][0]*5});
const kruis=(i,j)=>({x:X(i),z:X(j)});
const GARAGE={x:BX(4)-9,z:BX(4)+10};
function rit(o){ // langs punten rijden
  return{...o,n:0,start(){this.pt=o.punten[0];this.t=o.tijd;},tik(dt){if(this.t!==undefined){this.t-=dt;if(this.t<=0)return mislukt('De tijd is op');}
    const p=this.pt,D=hypot(p.x-sp.x,p.z-sp.z);if(D<(o.r||7)&&(!o.halt||(sp.auto?sp.auto.snel<6:true))&&(!o.auto||sp.auto)){this.n++;G.munt();if(o.erbij)this.t+=o.erbij;for(let i=0;i<16;i++)stof(p.x,1.5,p.z,'#ffd23f',.8,5);if(this.n>=o.punten.length)return gelukt();this.pt=o.punten[this.n];if(o.bij)roep('',o.bij(this.n));}},
    get tekst(){return(o.auto&&!sp.auto?'Pak eerst een auto. ':'')+o.doe(this.n);},get doel(){return this.pt;}};}
function bende(o){return{...o,r:1.2,start(){this.over=o.aantal;for(let i=0;i<o.aantal;i++){const b=i===0&&o.baas,t=i/o.aantal*2*PI,m=new Mens('boef',o.x+sin(t)*(b?0:9),o.z+cos(t)*(b?0:9),b?{baas:true}:{});if(b)m.leven=o.baas;m.opKlaar=()=>{if(!M)return;M.over--;if(M.over<=0)gelukt();};}},tik(){},get tekst(){return o.zeg+' Nog <b>'+this.over+'</b>.';},get doel(){const b=boeven.filter(q=>!q.klaar).sort((p,q)=>hypot(p.x-sp.x,p.z-sp.z)-hypot(q.x-sp.x,q.z-sp.z))[0];return b||{x:o.x,z:o.z};},stop(){[...boeven].forEach(b=>{if(!b.klaar)b.weg();});}};}
const MISSIES=[
 {naam:'Je eerste auto',geef:100,waar:{x:BX(4)+4,z:BX(4)+22},maak:()=>({start(){},tik(){if(sp.auto&&hypot(GARAGE.x-sp.x,GARAGE.z-sp.z)<8&&sp.auto.snel<8)gelukt();},get tekst(){return sp.auto?'Rijd naar <b>Sana Garage</b>.':'Loop naar een auto en druk op <b>Instap</b>.';},get doel(){if(sp.auto)return GARAGE;const a=autos.filter(q=>q.geparkeerd).sort((p,q)=>hypot(p.x-sp.x,p.z-sp.z)-hypot(q.x-sp.x,q.z-sp.z))[0];return a||null;}})},
 {naam:'Pizza voor iedereen',geef:150,waar:{x:BX(2),z:BX(6)+22},maak:()=>rit({punten:[mid(2,6,3),mid(1,4,0),mid(4,6,1),mid(3,7,1)],tijd:75,erbij:12,halt:true,auto:true,r:7,doe:n=>`Breng pizza <b>${n+1} van 4</b> weg en stop bij het licht.`,bij:()=>kies(['Mmm, lekker heet!','Dank je wel!','Met extra kaas!'])})},
 {naam:'De straatrace',geef:200,waar:{x:BX(5),z:BX(2)+22},maak:()=>rit({punten:[kruis(6,3),kruis(8,3),kruis(8,1),kruis(5,1),kruis(5,0),kruis(2,0),kruis(2,3),kruis(4,3),kruis(6,3)],tijd:48,erbij:6,auto:true,r:11,doe:n=>`Race! Poort <b>${n+1} van 9</b>.`})},
 {naam:'De Slijmbende',geef:250,waar:{x:BX(3),z:BX(4)+22},maak:()=>bende({x:BX(3),z:BX(4),aantal:5,zeg:'De Slijmbende zit in het park. Raak ze met verf!'})},
 {naam:'Taxi, taxi!',geef:300,waar:{x:BX(4)-10,z:BX(3)-22},maak:()=>rit({punten:[mid(5,4,0),mid(7,2,1),mid(6,5,2),mid(3,6,3),mid(2,3,0),mid(4,2,1)],tijd:70,erbij:17,halt:true,auto:true,r:7,doe:n=>n%2?`Breng de klant weg (<b>${(n+1)/2} van 3</b>).`:`Haal klant <b>${n/2+1} van 3</b> op.`,bij:n=>n%2?kies(['Snel, ik ben te laat!','Naar mijn oma graag!','Rustig aan hoor!']):'Klant blij, fooi verdiend!'})},
 {naam:'Raak ze kwijt',geef:350,waar:{x:BX(3)+15,z:BX(3)+22},maak:()=>({start(){hitte=3;roep('👮 Drie sterren!','Schud de politie af');},tik(){if(hitte<1)gelukt();},get tekst(){return 'Ontsnap aan de politie. Blijf uit de buurt tot de sterren weg zijn.';},doel:null})},
 {naam:'De ijscowagen is weg',geef:450,waar:{x:BX(5)+13,z:BX(2)-22},maak:()=>({start(){const w=willekeurigeWeg(50,95)||[4,2,1];const a=this.a=new Auto('ijs',0,0,0,'','dief');opWeg(a,...w);a.leven=170;a.opKapot=()=>{gelukt();};},tik(){if(hypot(this.a.x-sp.x,this.a.z-sp.z)>260)mislukt('De dief is ontsnapt');},get tekst(){return `Een dief heeft de ijscowagen! Ram hem of raak hem met verf: <b>${max(0,Math.ceil(this.a.leven/170*100))}%</b>.`;},get doel(){return this.a;},stop(){if(!this.a.kapot)this.a.weg();}})},
 {naam:'De Slijmbaas',geef:1000,waar:{x:BX(1),z:BX(1)+22},maak:()=>bende({x:BX(1),z:BX(1),aantal:8,baas:32,zeg:'De Slijmbaas zit op het voetbalveld. Versla hem en zijn bende!'})}
];
function klus(){ // na het verhaal: steeds nieuwe klussen
  const n=bew.klussen,rp=()=>{const i=1+floor(random()*(N-1)),j=1+floor(random()*(N-1));return mid(i,j,floor(random()*4));};
  return [{naam:'Pizzaklus',maak:()=>rit({punten:[rp(),rp(),rp()],tijd:60,erbij:18,halt:true,auto:true,doe:k=>`Breng pizza <b>${k+1} van 3</b> weg.`})},{naam:'Bende in de buurt',maak:()=>{const [a,b]=kies([[3,4],[1,5],[1,1],[4,3]]);return bende({x:BX(a)+(a===4?12:0),z:BX(b),aantal:min(9,4+floor(n/3)),zeg:'De Slijmbende is terug!'});}},{naam:'Nachtrace',maak:()=>{let i=4,j=4;const p=[];for(let k=0;k<8;k++){const d=kies([0,1,2,3].filter(q=>magR(i,j,q)));i+=RI[d][0];j+=RI[d][1];if(magR(i,j,d)){i+=RI[d][0];j+=RI[d][1];}p.push(kruis(i,j));}return rit({punten:p,tijd:32,erbij:7,auto:true,r:11,doe:k=>`Race! Poort <b>${k+1} van 8</b>.`});}}][n%3];}
const KLUSPLEK={x:BX(4)+4,z:BX(4)+22};
function missieNu(){return MISSIES[bew.missie]||{...klus(),geef:200+min(300,bew.klussen*20),waar:KLUSPLEK};}
let volg=missieNu(),pauzeM=0;
function startMissie(){M=volg.maak();M.info=volg;M.start();if(volg.naam!=='Raak ze kwijt')roep(volg.naam,'Beloning: '+volg.geef+' munten');G.toon(440,.12,.15,'triangle');setTimeout(()=>G.toon(660,.25,.15,'triangle'),130);}
function eindeM(){const m=M;M=null;if(m.stop)m.stop();pauzeM=3;return m;}
function gelukt(){if(!M)return;const m=eindeM();bew.geld+=m.info.geef;if(bew.missie<MISSIES.length)bew.missie++;else bew.klussen++;bewaar();volg=missieNu();G.feest();for(let i=0;i<60;i++)stof(sp.x+tussen(-3,3),sp.y+4,sp.z+tussen(-3,3),kies(['#ff8a1f','#ffd23f','#37d6a4','#ff4f7b','#2fb4ff']),1.6,6);roep(bew.missie===MISSIES.length&&!bew.klussen?'Jij bent de held van de stad!':'Gelukt! +'+m.info.geef,m.info.naam);}
function mislukt(t){if(!M)return;const m=eindeM();if(t){roep('Mislukt',t);G.toon(300,.5,.15,'triangle',120);}}

// lichtbundel, pijl en sterren om te zoeken
const bundel=new THREE.Mesh(new THREE.CylinderGeometry(2.6,2.6,16,24,1,true),new THREE.MeshBasicMaterial({color:'#ffb21f',transparent:true,opacity:.42,side:THREE.DoubleSide,depthWrite:false}));S.add(bundel);
const pijl=new THREE.Mesh(new Bouw().vorm(new THREE.ConeGeometry(.45,1.2,4),mat(0,0,.7,PI/2,0,0),'#ffb21f').blok(0,0,-.3,.3,.3,1,'#ffb21f').klaar(),new THREE.MeshBasicMaterial({vertexColors:true}));pijl.scale.setScalar(.55);S.add(pijl);
const sterG=(()=>{const s=new THREE.Shape();for(let i=0;i<10;i++){const r=i%2?.35:.8,a=i/10*2*PI;s[i?'lineTo':'moveTo'](sin(a)*r,cos(a)*r);}return new THREE.ExtrudeGeometry(s,{depth:.2,bevelEnabled:false});})(),sterM=new THREE.MeshBasicMaterial({color:'#ffd23f'});
const zoek=[[0,0],[7,0],[0,7],[7,7],[1,3],[3,1],[5,5],[6,3],[2,2],[1,6],[5,0],[7,4],[0,5],[4,7],[6,1],[3,4],[1,1],[4,3],[6,6],[2,5]].map(([a,b],i)=>{const o={x:BX(a)+(i%2?21.8:-21.8),z:BX(b)+(i%3-1)*14};if(i===14){o.x=BX(6)-17;o.z=BX(1)-19;}if(i===18){o.x=BX(6)-9;o.z=BX(6)+13;o.y=4.6;}o.m=new THREE.Mesh(sterG,sterM);o.m.position.set(o.x,o.y||1.6,o.z);o.m.visible=!bew.sterren.includes(i);S.add(o.m);return o;});
function missieTik(dt){zoek.forEach((o,i)=>{if(!o.m.visible)return;o.m.rotation.y=tijd*2;if(hypot(o.x-sp.x,o.z-sp.z)<2.6&&abs((o.y||1.6)-sp.y-1.2)<2.6){o.m.visible=false;bew.sterren.push(i);const n=bew.sterren.length;verdien(n===20?1000:50);roep('⭐ '+n+' van 20',n===20?'Alle sterren! +1000 munten':'Ster gevonden, +50');}});
  if(pauzeM>0)pauzeM-=dt;let d=null;if(M){M.tik(dt);if(M)d=M.doel;}else if(pauzeM<=0){d=volg.waar;if(hypot(d.x-sp.x,d.z-sp.z)<3.4&&(!sp.auto||sp.auto.snel<9)){startMissie();d=M&&M.doel;}}
  doelNu=d;bundel.visible=pijl.visible=!!d;if(d){bundel.position.set(d.x,8,d.z);bundel.scale.x=bundel.scale.z=(M&&M.r?M.r/3.4:1)*(1+sin(tijd*4)*.05);pijl.visible=hypot(d.x-sp.x,d.z-sp.z)>9;pijl.position.set(sp.x,sp.y+(sp.auto?3:2.7)+sin(tijd*4)*.12,sp.z);pijl.rotation.y=Math.atan2(d.x-sp.x,d.z-sp.z);}}
let doelNu=null;

// ── Verkeer en voetgangers bijhouden ──
function vulStad(){for(let i=0;i<22;i++){const d=floor(random()*4);const w=willekeurigeWeg(20,300);if(w){const a=new Auto(kies(['stad','stad','stad','sport','bus','truck','taxi','taxi']),0,0,0,undefined,'rijder');opWeg(a,w[0],w[1],w[2],random());}}
  [[4,4,2,'stad'],[4,4,0,'sport'],[3,3,1,'bus'],[5,2,2,'sport'],[2,6,2,'stad'],[1,1,1,'truck'],[6,6,3,'sport'],[3,4,3,'stad'],[4,3,1,'taxi'],[6,1,2,'stad'],[1,5,2,'bus'],[0,3,1,'race'],[5,6,1,'stad'],[2,2,2,'taxi']].forEach(([a,b,k,s],i)=>{const o=i%2?9:-11,p=[[o,-25.3,PI/2],[25.3,o,0],[o,25.3,-PI/2],[-25.3,o,PI]][k];const c=new Auto(s,BX(a)+p[0],BX(b)+p[1],p[2],s==='race'?'#e5533d':undefined);c.geparkeerd=true;});
  for(let i=0;i<24;i++){const a=floor(random()*N),b=floor(random()*N);new Mens('mens',BX(a)+kies([-22,22]),BX(b)+tussen(-20,20));}}
let schoon=0;
function verversStad(dt){schoon-=dt;if(schoon>0)return;schoon=.5;
  for(const a of [...autos]){const D=hypot(a.x-sp.x,a.z-sp.z);if(a===sp.auto||a.eigen||a.geparkeerd)continue;if(a.ai==='rijder'&&D>150){const w=willekeurigeWeg(85,145);if(w){opWeg(a,...w,random());a.wacht=0;a.stil=0;a.leven=SOORT[a.s].leven;}}else if(a.ai==='agent'&&D>190)a.weg();else if(!a.ai&&D>90&&a.los)a.weg();}
  if(autos.filter(a=>a.ai==='rijder').length<20){const w=willekeurigeWeg(85,150);if(w)opWeg(new Auto(kies(['stad','stad','sport','bus','taxi','truck']),0,0,0,undefined,'rijder'),...w);}
  for(const m of [...mensen])if(hypot(m.x-sp.x,m.z-sp.z)>95)m.weg();
  if(mensen.length<24){for(let t=0;t<8;t++){const a=klem(Math.round(sp.x/P+3.5)+floor(random()*5)-2,0,7),b=klem(Math.round(sp.z/P+3.5)+floor(random()*5)-2,0,7),x=BX(a)+kies([-22,22]),z=BX(b)+tussen(-20,20),D=hypot(x-sp.x,z-sp.z);if(D>35&&D<90){new Mens('mens',x,z);break;}}}}

// ── Geluid en muziek (zelf gemaakt) ──
let ac=null,uit,mUit,mo=null,ruis;
const appSpeelt=()=>{try{return parent!==window&&[...parent.document.querySelectorAll('audio,video')].some(a=>!a.paused&&!a.muted);}catch(e){return false;}};
const G={
  start(){if(ac){ac.resume();return;}try{ac=new(window.AudioContext||window.webkitAudioContext)();uit=ac.createGain();uit.gain.value=bew.geluid?.8:0;uit.connect(ac.destination);mUit=ac.createGain();mUit.gain.value=.5;mUit.connect(ac.destination);ruis=ac.createBuffer(1,ac.sampleRate*.6,ac.sampleRate);const d=ruis.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=random()*2-1;ac.resume();}catch(e){ac=null;}},
  toon(f,t,v,vorm='sine',naar,doel,wan){if(!ac)return;const o=ac.createOscillator(),g=ac.createGain(),n=wan||ac.currentTime;o.type=vorm;o.frequency.setValueAtTime(f,n);if(naar)o.frequency.exponentialRampToValueAtTime(naar,n+t);g.gain.setValueAtTime(v,n);g.gain.exponentialRampToValueAtTime(.001,n+t);o.connect(g).connect(doel||uit);o.start(n);o.stop(n+t+.02);},
  sis(t,v,f,soort='lowpass',doel,wan){if(!ac)return;const b=ac.createBufferSource(),q=ac.createBiquadFilter(),g=ac.createGain(),n=wan||ac.currentTime;b.buffer=ruis;q.type=soort;q.frequency.value=f;g.gain.setValueAtTime(v,n);g.gain.exponentialRampToValueAtTime(.001,n+t);b.connect(q).connect(g).connect(doel||uit);b.start(n);b.stop(n+t);},
  plop(v){G.toon(520,.09,.16*v,'sine',170);},spat(){G.sis(.1,.14,1500);},plons(){G.sis(.5,.4,900);G.toon(200,.3,.2,'sine',60);},boem(){G.sis(.6,.7,500);G.toon(110,.5,.5,'sine',35);},bots(k){G.sis(.22,min(.6,.15+k),800);G.toon(90,.15,min(.4,k),'square',45);},
  munt(){G.toon(880,.08,.12,'square');if(ac)G.toon(1320,.2,.12,'square',null,null,ac.currentTime+.08);},feest(){if(ac)[523,659,784,1047].forEach((f,i)=>G.toon(f,.3,.16,'triangle',null,null,ac.currentTime+i*.12));},
  toeter(t){G.toon(390,t,.12,'sawtooth');G.toon(490,t,.12,'sawtooth');},
  motor(v,gas){if(!ac)return;if(!mo){const o=ac.createOscillator(),o2=ac.createOscillator(),f=ac.createBiquadFilter(),g=ac.createGain();o.type='sawtooth';o2.type='square';f.type='lowpass';g.gain.value=0;o.connect(f);o2.connect(f);f.connect(g).connect(uit);o.start();o2.start();mo={o,o2,f,g};}
    const n=ac.currentTime,k=(v%13)/13,t=48+min(v,45)*1.3+k*42;mo.o.frequency.setTargetAtTime(t,n,.06);mo.o2.frequency.setTargetAtTime(t/2,n,.06);mo.f.frequency.setTargetAtTime(260+gas*500+v*14,n,.08);mo.g.gain.setTargetAtTime(sp.auto&&bezig?.07+gas*.05:0,n,.08);},
  sirene(aan){if(!ac)return;const n=ac.currentTime;if(aan&&(G.sT||0)<n){G.sT=n+1.1;const v=.055*aan;G.toon(680,.5,v,'triangle',700);G.toon(910,.5,v,'triangle',890,null,n+.55);}}
};
let mT=0,mI=0;const LIED={bpm:112,akk:[[45,48,52],[41,45,48],[48,52,55],[43,47,50]],mel:[[69,0,72,76,0,74,72,0],[69,0,0,72,77,0,76,72],[67,0,72,76,0,79,76,0],[74,0,71,0,74,76,74,71],[81,0,79,76,0,72,76,0],[77,0,76,0,72,0,69,0],[76,79,0,76,72,0,67,72],[74,0,79,0,74,71,0,0]]};
const hz=m=>440*2**((m-69)/12);
function muziekTik(){if(!ac||!bew.muziek||ac.state!=='running'||document.hidden||!bezig&&!$('menu').classList.contains('aan')||appSpeelt()){mT=0;return;}const st=60/LIED.bpm/2;if(mT<ac.currentTime)mT=ac.currentTime+.05;
  while(mT<ac.currentTime+.35){const s=mI%8,m=floor(mI/8)%16,a=LIED.akk[m%4],n=LIED.mel[m%8][s];if(s%4===0)G.toon(120,.16,.5,'sine',42,mUit,mT);if(s%4===2)G.sis(.13,.2,1800,'highpass',mUit,mT);G.sis(.04,.07,7000,'highpass',mUit,mT);if([0,3,6].includes(s))G.toon(hz(a[0]-12),st*1.6,.26,'triangle',null,mUit,mT);if(s%2)a.forEach(q=>G.toon(hz(q+12),st*.8,.04,'sawtooth',null,mUit,mT));if(n&&m>=4)G.toon(hz(n),st*1.5,.09,'square',null,mUit,mT);mT+=st;mI++;}}
setInterval(muziekTik,120);

// ── Schermen, teksten en kaart ──
let roepT=0;function roep(a,b){$('roep').innerHTML='';$('roep').append(a);if(b){const s=document.createElement('small');s.textContent=b;$('roep').append(s);}$('roep').style.opacity=1;roepT=2.8;}
const ballonnen=[];function praat(o,t){if(hypot(o.x-sp.x,o.z-sp.z)>28||ballonnen.length>3)return;const c=document.createElement('canvas');c.width=512;c.height=96;const g=c.getContext('2d');g.font='800 40px system-ui,sans-serif';const b=min(500,g.measureText(t).width+44);g.fillStyle='#fff6e6';g.beginPath();g.roundRect?g.roundRect(256-b/2,8,b,72,26):g.rect(256-b/2,8,b,72);g.fill();g.fillStyle='#0b2445';g.textAlign='center';g.textBaseline='middle';g.fillText(t,256,46);const x=new THREE.CanvasTexture(c);x.colorSpace=THREE.SRGBColorSpace;const s=new THREE.Sprite(new THREE.SpriteMaterial({map:x,depthTest:false,fog:false}));s.scale.set(6.4,1.2,1);S.add(s);ballonnen.push({s,o,t:2});}
const KS=2,kaart=document.createElement('canvas');kaart.width=kaart.height=600*KS;(()=>{const g=kaart.getContext('2d'),q=v=>(v+300)*KS;g.fillStyle='#ecd49a';g.fillRect(0,0,1200,1200);g.fillStyle='#5c6470';g.fillRect(q(-264),q(-264),528*KS,528*KS);const kl={'3,3':'#5b8fd6','4,4':'#ffb066','1,1':'#6cb95a','4,3':'#e2cfa8','3,4':'#7dbb5e','6,1':'#8fc968','1,5':'#7dbb5e','6,6':'#a5abb3','0,3':'#a5abb3'};
  for(let a=0;a<N;a++)for(let b=0;b<N;b++){g.fillStyle=kl[a+','+b]||'#d3ccbd';g.fillRect(q(BX(a)-24),q(BX(b)-24),96,96);g.fillStyle='#a99f8f';for(const d of dozen[b*N+a])if(d.x1-d.x0>4)g.fillRect(q(d.x0),q(d.z0),(d.x1-d.x0)*KS,(d.z1-d.z0)*KS);}
  g.font='44px system-ui';g.textAlign='center';g.textBaseline='middle';for(const [a,b,t] of [[3,3,'👮'],[4,4,'🔧'],[1,1,'⚽'],[2,6,'🍕'],[5,2,'🍦'],[6,1,'🌷'],[4,3,'⛲']])g.fillText(t,q(BX(a)),q(BX(b)));})();
function stip(g,x,y,r,k){g.fillStyle='#0b2445';g.beginPath();g.arc(x,y,r+2.5,0,7);g.fill();g.fillStyle=k;g.beginPath();g.arc(x,y,r,0,7);g.fill();}
function tekenMini(){const g=$('mini').getContext('2d'),R0=112,s=.85;g.save();g.clearRect(0,0,224,224);g.beginPath();g.arc(R0,R0,R0,0,7);g.clip();g.fillStyle='#3f9fcf';g.fillRect(0,0,224,224);g.translate(R0,R0);g.rotate(camY+PI);g.scale(s,s);g.drawImage(kaart,-(sp.x+300)*KS,-(sp.z+300)*KS);
  const pt=(o,r,k)=>stip(g,(o.x-sp.x)*KS,(o.z-sp.z)*KS,r,k);for(const a of autos)if(a.ai==='agent')pt(a,9,floor(tijd*4)%2?'#2f7bff':'#ff3b30');for(const b of boeven)if(!b.klaar)pt(b,7,'#a35be0');zoek.forEach(o=>{if(o.m.visible&&hypot(o.x-sp.x,o.z-sp.z)<65)pt(o,5,'#ffe45c');});for(const a of autos)if(a.eigen&&a!==sp.auto)pt(a,8,'#37d6a4');
  if(doelNu){let dx=(doelNu.x-sp.x)*KS,dz=(doelNu.z-sp.z)*KS;const l=hypot(dx,dz),mx=(R0-14)/s;if(l>mx){dx*=mx/l;dz*=mx/l;}stip(g,dx,dz,11,'#ffb21f');}g.restore();g.save();g.translate(R0,R0);g.rotate(-(sp.h-camY));g.fillStyle='#fff';g.strokeStyle='#0b2445';g.lineWidth=4;g.beginPath();g.moveTo(0,-15);g.lineTo(11,12);g.lineTo(0,6);g.lineTo(-11,12);g.closePath();g.stroke();g.fill();g.restore();}
function grootKaart(){pauze(false);const c=$('kaartGroot'),g=c.getContext('2d'),k=1056/600;g.drawImage(kaart,0,0,1056,1056);const pt=(o,r,kl)=>stip(g,(o.x+300)*k,(o.z+300)*k,r,kl);if(doelNu)pt(doelNu,15,'#ffb21f');for(const a of autos)if(a.eigen)pt(a,11,'#37d6a4');pt(sp,14,'#fff');g.fillStyle='#0b2445';g.font='900 26px system-ui';g.textAlign='center';g.fillText('jij',(sp.x+300)*k,(sp.z+300)*k-24);$('kaartLaag').classList.add('aan');}
$('kaartDicht').onclick=()=>{$('kaartLaag').classList.remove('aan');speel();};$('mini').onclick=grootKaart;
let oud={};function zetT(id,v,html){if(oud[id]!==v){oud[id]=v;$(id)[html?'innerHTML':'textContent']=v;}}
function hud(dt){zetT('geld','🪙 '+bew.geld);const n=ster();zetT('sterren',n?'⭐'.repeat(n):'');$('sterren').classList.toggle('knip',n>0&&kwijt>1);$('leven').firstChild.style.width=max(0,sp.auto?sp.auto.leven/SOORT[sp.auto.s].leven*100:sp.leven)+'%';$('leven').firstChild.style.background=(sp.auto?sp.auto.leven/SOORT[sp.auto.s].leven:sp.leven/100)<.35?'#ff5a4d':'';
  $('pak').style.display=pak>.02?'block':'none';$('pak').firstChild.style.width=pak*100+'%';
  let t='';if(M)t=M.tekst+(M.t!==undefined?' <b>⏱ '+max(0,Math.ceil(M.t))+'</b>':'');else if(pauzeM<=0)t='Volgende missie: <b>'+volg.naam+'</b>. Ga naar het gele licht.';if(doelNu&&t)t+=' '+Math.round(hypot(doelNu.x-sp.x,doelNu.z-sp.z))+' m';zetT('doelTekst',t,true);$('doel').style.visibility=t?'visible':'hidden';
  const a=!sp.auto&&dichtsteAuto();zetT('kAuto',sp.auto?'🚶<small>Uitstap</small>':'🚗<small>Instap</small>',true);$('kAuto').classList.toggle('kan',!!a);zetT('kSpring',sp.auto?'🛞<small>Slip</small>':'⬆️<small>Spring</small>',true);zetT('kSchiet',BLAST[sp.wapen].i+'<small>Schiet</small>',true);
  $('snel').style.display=sp.auto?'block':'none';if(sp.auto)zetT('snel',Math.round((sp.auto.snel||0)*3.6)+' km/u');if(roepT>0){roepT-=dt;if(roepT<=0)$('roep').style.opacity=0;}
  for(let i=ballonnen.length-1;i>=0;i--){const b=ballonnen[i];b.t-=dt;b.s.position.set(b.o.x,(b.o.y||0)+3.1,b.o.z);if(b.t<=0){S.remove(b.s);b.s.material.map.dispose();b.s.material.dispose();ballonnen.splice(i,1);}}}
function menuTekst(){$('menuTekst').textContent=bew.missie<MISSIES.length?`Missie ${bew.missie+1} van ${MISSIES.length}: ${MISSIES[bew.missie].naam}`:`Alle missies klaar! ${bew.klussen} klussen gedaan.`;$('menuTekst').append(` · ⭐ ${bew.sterren.length} van 20 · 🪙 ${bew.geld}`);$('kStart').textContent=begonnen?'Verder spelen':'Spelen';$('kMuziek').textContent=bew.muziek?'🎵 Muziek aan':'🎵 Muziek uit';$('kGeluid').textContent=bew.geluid?'🔊 Geluid aan':'🔇 Geluid uit';}
let begonnen=false;
function speel(){G.start();$('menu').classList.remove('aan');$('hud').classList.add('aan');if(!begonnen){camY=0;camVrij=9;begonnen=true;roep('Welkom in de stad!','Loop naar het gele licht');}bezig=true;doek.focus&&doek.focus();}
function pauze(menu=true){bezig=false;losAlles();G.motor(0,0);if(menu){menuTekst();$('menu').classList.add('aan');}}
$('kStart').onclick=speel;$('kPauze').onclick=()=>pauze();$('kBel').onclick=belAuto;
$('kMuziek').onclick=()=>{bew.muziek=!bew.muziek;bewaar();G.start();menuTekst();};$('kGeluid').onclick=()=>{bew.geluid=!bew.geluid;G.start();if(ac)uit.gain.value=bew.geluid?.8:0;bewaar();menuTekst();};
function winkel(){$('winkelGeld').textContent='Je hebt '+bew.geld+' munten. Verdien ze met missies en sterren.';const w=$('waren');w.textContent='';
  const rij=(id,o,info,aan,doe)=>{const d=document.createElement('div');d.className='waar';const s=document.createElement('span'),b=document.createElement('b'),i=document.createElement('small'),k=document.createElement('button');s.textContent=o.i;b.textContent=o.naam;i.textContent=info;const heb=bew.heb[id];k.textContent=aan?'Gekozen':heb?'Kies':'🪙 '+o.prijs;k.disabled=aan||(!heb&&bew.geld<o.prijs);k.onclick=()=>{if(!heb){bew.geld-=o.prijs;bew.heb[id]=1;G.feest();}doe();bewaar();winkel();};d.append(s,b,i,k);w.append(d);};
  for(const id in BLAST)rij(id,BLAST[id],BLAST[id].info,sp.wapen===id,()=>{sp.wapen=id;kleedNu();});for(const id in WAGEN)rij(id,WAGEN[id],'Bel hem met 📱',bew.auto===id,()=>{bew.auto=id;});for(const id in KLEER)rij(id,KLEER[id],'Kleren',bew.kleer===id,()=>{bew.kleer=id;kleedNu();});}
function kleedNu(){const v=pop.o.visible;kleedAan();pop.o.visible=v;pop.o.position.set(sp.x,sp.y,sp.z);pop.o.rotation.y=sp.h;}
$('kWinkel').onclick=()=>{winkel();$('menu').classList.remove('aan');$('winkel').classList.add('aan');};$('winkelDicht').onclick=()=>{$('winkel').classList.remove('aan');menuTekst();$('menu').classList.add('aan');};

// ── Slot met code ──
let getypt='';function slotTik(k){if(k==='⌫')getypt=getypt.slice(0,-1);else if(getypt.length<4)getypt+=k;$('slotFout').textContent='';[...$('stippen').children].forEach((s,i)=>s.classList.toggle('vol',i<getypt.length));
  if(getypt.length===4){if(getypt===CODE){$('slot').classList.remove('aan');G.start();menuTekst();$('menu').classList.add('aan');$('kStart').focus({preventScroll:true});}else{$('slotFout').textContent='Verkeerde code. Probeer het nog eens.';getypt='';setTimeout(()=>[...$('stippen').children].forEach(s=>s.classList.remove('vol')),250);}}}
for(const k of ['1','2','3','4','5','6','7','8','9','','0','⌫']){const b=document.createElement(k?'button':'span');if(k){b.textContent=k;if(k==='⌫')b.setAttribute('aria-label','Wissen');b.onclick=()=>slotTik(k);}$('toetsen').append(b);}

// ── Besturen ──
const wissel=()=>{const l=Object.keys(BLAST).filter(k=>bew.heb[k]);sp.wapen=l[(l.indexOf(sp.wapen)+1)%l.length];kleedNu();if(l.length<2)roep('','Meer blasters koop je in de winkel');else roep('',BLAST[sp.wapen].naam);};
const autoKnop=()=>{if(!bezig)return;if(sp.auto){if((sp.auto.snel||0)>14)return roep('','Rem eerst een beetje');stapUit();}else stapIn();};
addEventListener('keydown',e=>{if($('slot').classList.contains('aan')){if(/^\d$/.test(e.key))slotTik(e.key);if(e.key==='Backspace')slotTik('⌫');return;}
  const k=e.key.toLowerCase();if(bezig&&[' ','arrowup','arrowdown','arrowleft','arrowright'].includes(k))e.preventDefault();if(k==='escape'){if(bezig)pauze();return;}if(!bezig){if(k==='m'&&$('kaartLaag').classList.contains('aan'))$('kaartDicht').click();return;}
  document.body.classList.add('muis');if(!e.repeat){if(k==='e'||k==='enter')autoKnop();if(k==='q')wissel();if(k==='m')grootKaart();if(k==='h')G.toeter(.4);if(k===' ')inv.spring=true;}toets[k]=true;});
addEventListener('keyup',e=>{toets[e.key.toLowerCase()]=false;});
let stok=null,kijk=null,stX=0,stY=0,knSchiet=false,knRem=false;
function losAlles(){for(const k in toets)toets[k]=false;stok=kijk=null;stX=stY=0;knSchiet=knRem=false;inv.spring=false;zetStok(null);document.querySelectorAll('#knoppen .in').forEach(b=>b.classList.remove('in'));}
addEventListener('blur',losAlles);document.addEventListener('visibilitychange',()=>{if(document.hidden){if(bezig)pauze();if(ac)ac.suspend();}else if(ac)ac.resume();});
function zetStok(p){const s=$('stok');if(p){s.style.left=p.x-62+'px';s.style.top=p.y-62+'px';s.style.bottom='auto';}else{s.style.left=s.style.top=s.style.bottom='';}s.firstElementChild.style.transform=`translate(${stX*40}px,${-stY*40}px)`;}
doek.addEventListener('pointerdown',e=>{if(!bezig)return;try{doek.setPointerCapture(e.pointerId);}catch(_){}
  if(e.pointerType==='mouse')document.body.classList.add('muis');else document.body.classList.remove('muis');
  if(e.pointerType!=='mouse'&&e.clientX<innerWidth*.48&&e.clientY>innerHeight*.3&&!stok){stok={id:e.pointerId,x:e.clientX,y:e.clientY};stX=stY=0;zetStok(stok);}else if(!kijk)kijk={id:e.pointerId,x:e.clientX,y:e.clientY};});
doek.addEventListener('pointermove',e=>{if(stok&&e.pointerId===stok.id){let dx=(e.clientX-stok.x)/46,dy=(stok.y-e.clientY)/46;const l=hypot(dx,dy);if(l>1){dx/=l;dy/=l;}stX=dx;stY=dy;zetStok(stok);}else if(kijk&&e.pointerId===kijk.id){camY-=(e.clientX-kijk.x)*.0062;camP=klem(camP+(e.clientY-kijk.y)*.004,.06,1.1);kijk.x=e.clientX;kijk.y=e.clientY;camVrij=0;}});
const losP=e=>{if(stok&&e.pointerId===stok.id){stok=null;stX=stY=0;zetStok(null);}if(kijk&&e.pointerId===kijk.id)kijk=null;};doek.addEventListener('pointerup',losP);doek.addEventListener('pointercancel',losP);
function knop(id,neer,op){const b=$(id);b.addEventListener('pointerdown',e=>{e.preventDefault();try{b.setPointerCapture(e.pointerId);}catch(_){}b.classList.add('in');neer();});const l=()=>{b.classList.remove('in');if(op)op();};b.addEventListener('pointerup',l);b.addEventListener('pointercancel',l);}
knop('kSchiet',()=>knSchiet=true,()=>knSchiet=false);knop('kSpring',()=>{knRem=true;inv.spring=true;},()=>knRem=false);knop('kAuto',autoKnop);knop('kWissel',wissel);
addEventListener('contextmenu',e=>e.preventDefault());
function lees(){const t=(a,b)=>(toets[a]||toets[b]?1:0);let x=stX+t('d','arrowright')-t('a','arrowleft'),y=stY+t('w','arrowup')-t('s','arrowdown');const l=hypot(x,y);if(l>1&&!sp.auto){x/=l;y/=l;}
  if(sp.auto&&stok){ // duim opzij = sturen, maar wel gas houden
    if(abs(stX)<.12)x=0;if(abs(stX)>.35&&abs(stY)<.35)y=.75;else y=abs(stY)<.15?0:sign(stY)*min(1,abs(stY)*1.5);}
  inv.x=klem(x,-1,1);inv.y=klem(y,-1,1);inv.rem=knRem||!!toets[' '];inv.schiet=knSchiet||!!toets.f;}

// ── Camera ──
const oog=new THREE.Vector3(0,30,0),kijkP=new THREE.Vector3();
function camera(dt){if(!begonnen){const t=tijd*.05;cam.position.set(BX(4)+sin(t)*75,34,BX(3)+32+cos(t)*75);cam.lookAt(BX(4),6,BX(3)+32);return;}
  camVrij+=dt;let ver=6.2,hg=1.9;if(sp.auto){const a=sp.auto;ver=9.2+min(4,(a.snel||0)*.09)+(SOORT[a.s].l-4)*1.1;hg=2.1;if(camVrij>1.1){const d=a.v<-2?0:hoekV(camY,a.h);camY+=d*min(1,3.6*dt);camP+=(.24-camP)*min(1,2*dt);}}
  if(innerWidth<innerHeight)ver*=1.15;const cp=cos(camP),sh=sin(camP),bx=sp.x,by=sp.y+hg,bz=sp.z;let d=ver;for(let i=1;i<=14;i++){const q=ver*i/14;if(inMuur(bx-sin(camY)*cp*q,by+sh*q,bz-cos(camY)*cp*q)){d=max(1.4,q-ver/14-.3);break;}}
  sp.ver+=(d-sp.ver)*min(1,(d<sp.ver?22:4)*dt);d=sp.ver||d;oog.set(bx-sin(camY)*cp*d,max(by+sh*d,.6),bz-cos(camY)*cp*d);cam.position.copy(oog);if(schud>0){schud-=dt*1.4;cam.position.x+=tussen(-1,1)*max(0,schud)*.5;cam.position.y+=tussen(-1,1)*max(0,schud)*.4;}
  kijkP.set(bx+sin(camY)*2,by+.2,bz+cos(camY)*2);cam.lookAt(kijkP);pop.o.visible=!sp.auto&&d>1.2;}
const dagK=new THREE.Color('#bfe0f5'),nachtK=new THREE.Color('#1b2a52'),avondK=new THREE.Color('#ffb98a');
function licht(dt){klok=(klok+dt/420)%1;const h=sin(klok*2*PI)*.9+.42,dag=klem(h*2.2+.45,0,1),rood=klem(1-abs(h)*4.5,0,1);S.background.copy(nachtK).lerp(dagK,dag).lerp(avondK,rood*.6);S.fog.color.copy(S.background);hemi.intensity=.8+dag*1.35;zon.intensity=.35+dag*2.3;zon.color.set(dag<.3?'#a9c0ff':'#fff1d2');MATRAAM.emissiveIntensity=(1-dag)*1.1;wolken.material.opacity=.15+dag*.65;wolken.position.x=sin(tijd*.004)*80;
  const f=begonnen?sp:{x:BX(4),z:BX(3)+32};zon.target.position.set(f.x,0,f.z);zon.position.set(f.x+55,95,f.z+42);wieken.rotation.z=tijd*.7;}

// ── De klok van het spel ──
let vorige=performance.now(),traag=0,beeld=0,stand=0;
function stap(dt){tijd+=dt;lees();if(sp.auto)rijSpeler(sp.auto,dt);else loopSpeler(dt);
  for(const a of [...autos])if(a!==sp.auto&&!a.kapot){if(a.ai)rijAI(a,dt);else{a.x+=a.kx*dt;a.z+=a.kz*dt;const q=Math.exp(-4*dt);a.kx*=q;a.kz*=q;duw(a,1.5);a.y+=(grond(a.x,a.z)-a.y)*min(1,10*dt);}}
  botsAutos();for(const a of autos){a.zet();if(a.l1){const n=a.ai==='agent';a.l1.visible=!n||floor(tijd*6)%2===0;a.l2.visible=!n||floor(tijd*6)%2===1;}if(a.leven<SOORT[a.s].leven*.4&&random()<dt*12)stof(a.x+sin(a.h)*1.5,a.y+1.2,a.z+cos(a.h)*1.5,a.leven<SOORT[a.s].leven*.2?'#555':'#aaa',.9,1.4);}
  for(const l of [mensen,agenten,boeven])for(const m of [...l])m.tik(dt);schiet(dt);kogelTik(dt);deelTik(dt);politieTik(dt);missieTik(dt);verversStad(dt);if(!sp.auto&&tijd-(sp.auT||0)>4)sp.leven=min(100,sp.leven+9*dt);
  let s=0;if(ster())for(const a of autos)if(a.ai==='agent')s=max(s,1-hypot(a.x-sp.x,a.z-sp.z)/90);G.sirene(max(0,s));G.motor(sp.auto?sp.auto.snel||0:0,abs(inv.y));}
function beeldje(nu){requestAnimationFrame(beeldje);const echt=min(.25,(nu-vorige)/1000);vorige=nu;if($('slot').classList.contains('aan')&&beeld>2)return;let dt=min(.1,echt);
  if(bezig){const n=Math.ceil(dt/.034);for(let i=0;i<n&&bezig;i++)stap(dt/n);hud(dt);if(beeld%2===0)tekenMini();}else if(!begonnen)tijd+=dt;
  licht(bezig?dt:0);camera(dt);R.render(S,cam);beeld++;
  // te langzaam? dan minder scherp en daarna zonder schaduw
  if(bezig&&beeld>40){traag+=(echt-traag)*.04;if(traag>.034&&stand<4){stand++;traag=.02;beeld=0;if(stand===3){R.shadowMap.enabled=false;zon.castShadow=false;S.traverse(o=>{if(o.material)o.material.needsUpdate=true;});}else{scherp=max(.75,scherp*.78);maat();}}}}
vulStad();requestAnimationFrame(beeldje);
if(location.hash==='#test'){window.__instap=()=>stapIn();window.__uitstap=()=>stapUit();
window.__stad={zet(n){if(M)mislukt('');bew.missie=n;volg=missieNu();pauzeM=0;opnieuwBij(BX(4),BX(4)+22,0);},sp,autos,boeven,agenten,mensen,bew,inv,toets,stap,start:startMissie,misdaad,get M(){return M;},get volg(){return volg;},get ster(){return ster();},grond,inMuur,cam:(y,p)=>{camY=y;camP=p;camVrij=0;},klok:v=>{klok=v;}};}
})();
