// 🏁 Blaze Karts: eigen kartspel door de 3D-stad. Banen, karts, spullen, tegenstanders, schermen en besturing.
window.BlazeKarts=function(W){
'use strict';
const {THREE,S,cam,R,TEL,Bouw,mat,rooster,MAT,LAK,GLAS,MATS,grond,maakPop,loopPop,BURGER,stof,deelTik,G,bew,bewaar,sp,Auto,autos,lodTik,LIED,terug,kijkP,LAND}=W;
const $=id=>document.getElementById(id),{PI,sin,cos,abs,min,max,hypot,floor,random,sign,round}=Math;
const klem=(v,a,b)=>v<a?a:v>b?b:v,kies=a=>a[floor(random()*a.length)],tussen=(a,b)=>a+random()*(b-a),mix=(a,b,t)=>a+(b-a)*t;
const hoekV=(a,b)=>{let d=(b-a)%(2*PI);if(d>PI)d-=2*PI;if(d<-PI)d+=2*PI;return d;};
const X=i=>(i-4)*64,naar=(v,d,k,dt)=>v+(d-v)*(1-Math.exp(-k*dt));

// ── Racers, karts en banen ──
const RACERS=[{id:'ryan',naam:'Ryan',t:{m:'ryan'},k:'#1f6fd6'},{id:'lina',naam:'Lina',t:{m:'lina',vrouw:1,maat:.98},k:'#e0479e'},{id:'m1',naam:'Sem',t:{m:'m1'},k:'#2e9e5b'},{id:'v1',naam:'Noor',t:{m:'v1',vrouw:1},k:'#f08a24'},
  {id:'m4',naam:'Milan',t:{m:'m4'},k:'#d8342c'},{id:'v4',naam:'Yara',t:{m:'v4',vrouw:1},k:'#7a4bd0'},{id:'m5',naam:'Daan',t:{m:'m5'},k:'#e6b71e'},{id:'v5',naam:'Saar',t:{m:'v5',vrouw:1},k:'#17a3a8'}];
const KARTS={flits:{naam:'Flits',prijs:0,top:25.4,trek:15,stuur:1,massa:1,info:'Overal goed in'},krab:{naam:'Krab',prijs:0,top:24.7,trek:17.5,stuur:1.16,massa:.8,info:'Stuurt heel scherp'},beer:{naam:'Beer',prijs:0,top:26,trek:13,stuur:.9,massa:1.5,info:'Zwaar, duwt iedereen weg'},
  pijl:{naam:'Pijl',prijs:1000,top:26.5,trek:14.5,stuur:.97,massa:.95,info:'Heel hard op rechte stukken'},ster:{naam:'Ster',prijs:2500,top:26.4,trek:17,stuur:1.1,massa:1.15,info:'De beste kart, met goud'}};
const KLEUREN=['','#d8342c','#f08a24','#e6b71e','#2e9e5b','#17a3a8','#1f6fd6','#7a4bd0','#e0479e','#f2f0ea','#1b1d22'];
const KNAAM={'':'Eigen kleur','#d8342c':'Rood','#f08a24':'Oranje','#e6b71e':'Geel','#2e9e5b':'Groen','#17a3a8':'Turquoise','#1f6fd6':'Blauw','#7a4bd0':'Paars','#e0479e':'Roze','#f2f0ea':'Wit','#1b1d22':'Zwart'};
const NIVEAU=[{naam:'Rustig',f:.87,slim:.45},{naam:'Normaal',f:.955,slim:.75},{naam:'Snel',f:1.015,slim:1}];
const kn=l=>l.map(([i,j])=>[X(i),X(j)]);
const BANEN=[
  {id:'centrum',naam:'Centrum',info:'Bochten tussen de huizen',klok:.3,ronden:3,p:kn([[2,2],[5,2],[5,3],[6,3],[6,6],[3,6],[3,5],[2,5]]),start:.5,schans:[.565],pad:[.2,.45,.8]},
  {id:'kust',naam:'Zonnekust',info:'Langs hotels en de zee, bij zonsondergang',klok:.535,ronden:3,p:kn([[10,1],[10,5],[12,5],[12,7],[14,7],[14,1]]),start:.62,schans:[.77],pad:[.1,.35,.7,.93]},
  {id:'snelweg',naam:'Snelweg',info:'Volgas onder de bruggen door',klok:.2,ronden:3,p:[[0,64],[0,284],[284,284],[284,0],[64,0],[64,64]],breed:p=>max(abs(p[0]),abs(p[1]))>277?5.6:7.4,start:.04,schans:[.86],pad:[.26,.5,.66]},
  {id:'skyline',naam:'Skyline',info:'In het donker tussen de wolkenkrabbers',klok:.66,ronden:2,p:kn([[1,-6],[1,-9],[3,-9],[3,-11],[7,-11],[7,-8],[5,-8],[5,-6]]),start:.3,schans:[.42],pad:[.06,.36,.55,.9]}];

// ── Hulp voor modellen ──
// een glad, bol blok: p klein = hoekig, p groot = rond
function bolBlok(b,x,y,z,w,h,d,kl,p=.45,om,rx=0){const g=new THREE.SphereGeometry(1,26,16),P=g.attributes.position,f=v=>sign(v)*abs(v)**p;for(let i=0;i<P.count;i++){let u=[f(P.getX(i))*w/2,f(P.getY(i))*h/2,f(P.getZ(i))*d/2];if(om)u=om(...u);P.setXYZ(i,...u);}g.computeVertexNormals();return b.vorm(g,mat(x,y,z,rx),kl);}
function pijp(b,pts,r,kl,n=26){return b.vorm(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(q=>new THREE.Vector3(...q))),n,r,9,false),null,kl);}
function doekT(w,h,teken){const c=document.createElement('canvas');c.width=w;c.height=h;teken(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t;}
const donkerder=(k,f)=>'#'+new THREE.Color(k).multiplyScalar(f).getHexString();
const WG={};function wielG(r,b,kl){const s=[r,b,kl].join();if(WG[s])return WG[s];const g=new Bouw(),pr=[[r*.6,-b/2],[r*.86,-b/2],[r*.97,-b*.36],[r,-b*.2],[r,b*.2],[r*.97,b*.36],[r*.86,b/2],[r*.6,b/2]].map(q=>new THREE.Vector2(...q));
  g.vorm(new THREE.LatheGeometry(pr,30),mat(0,0,0,0,0,PI/2),'#1a1b1d');for(let i=0;i<22;i++){const a=i/22*2*PI;g.vorm(new THREE.BoxGeometry(b*.78,.012,.02),mat(0,cos(a)*r,sin(a)*r,a),'#0d0e0f');}
  g.vorm(new THREE.CylinderGeometry(r*.6,r*.6,b*.8,22,1,true),mat(0,0,0,0,0,PI/2),'#a9adb2');for(const e of [-1,1]){g.vorm(new THREE.TorusGeometry(r*.6,.014,6,24),mat(e*b*.44,0,0,0,PI/2),kl);g.vorm(new THREE.CylinderGeometry(r*.2,r*.2,.05,12),mat(e*b*.34,0,0,0,0,PI/2),kl);for(let i=0;i<5;i++){const a=i/5*2*PI;g.vorm(new THREE.BoxGeometry(.03,r*.5,.055),mat(e*b*.3,cos(a)*r*.38,sin(a)*r*.38,a),'#d5d8db');}}
  return WG[s]=g.klaar();}
const VELGM=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.5,metalness:.25});
const nrM={};const nummer=(n,k)=>nrM[n+k]||(nrM[n+k]=new THREE.MeshStandardMaterial({roughness:.4,map:doekT(128,128,g=>{g.fillStyle='#f6f4ee';g.fillRect(0,0,128,128);g.fillStyle=k;g.fillRect(0,0,128,10);g.fillRect(0,118,128,10);g.fillStyle='#15171b';g.font='italic 900 92px system-ui';g.textAlign='center';g.textBaseline='middle';g.fillText(n,60,70);})}));
const KV={};
const MAAT={flits:{r:.25,b:.24,s:.82},krab:{r:.27,b:.27,s:.86},beer:{r:.3,b:.36,s:.92},pijl:{r:.25,b:.26,s:.84},ster:{r:.27,b:.3,s:.86}};
function kartVorm(soort,k){const sl=soort+k;if(KV[sl])return KV[sl];const l=new Bouw(),b=new Bouw(),M=MAAT[soort],goud=soort==='ster'?'#e3ad2e':'#c9ccd0',d2=donkerder(k,.55),wit='#f4f2ec',zw='#191a1d';
  // onderstel
  b.blok(0,.13,.02,.86,.05,1.95,'#24262a');for(const e of [-1,1]){pijp(b,[[e*.42,.16,-.95],[e*.44,.16,0],[e*.34,.16,.95]],.03,'#3b3e44');}
  pijp(b,[[-.6,.2,-1.12],[-.62,.2,-1.24],[0,.22,-1.3],[.62,.2,-1.24],[.6,.2,-1.12]],.035,goud);for(const e of [-1,1])b.buis(e*.62,M.r,-.78,.028,.028,.5,'#777b80',8,0,PI/2);b.buis(0,M.r,-.78,.03,.03,M.s*2,'#5a5e63',8,0,PI/2);
  // zijkanten
  const pd=soort==='beer'?1.35:soort==='pijl'?.82:1;for(const e of [-1,1]){bolBlok(l,e*(.6+.02*pd),.29,-.02,.32*pd,.27*pd,1.02,k,.42,(x,y,z)=>[x-(z>0?e*z*.12:0),y*(1-max(0,z)*.35),z]);bolBlok(l,e*(.6+.02*pd),.29,-.02,.33*pd,.07,1.03,wit,.42,(x,y,z)=>[x-(z>0?e*z*.12:0),y,z]);bolBlok(b,e*.56,.4*(.8+.2*pd),-.46,.2,.14,.1,zw,.4);}
  // neus
  const nl=soort==='pijl'?1.3:soort==='krab'?.86:1.02,nw=soort==='pijl'?.56:soort==='beer'?.86:.68;
  bolBlok(l,0,.33,.86,nw,.3,nl,k,.5,(x,y,z)=>{const u=klem(z/nl+.5,0,1);return[x*(1.08-.34*u),y*(1.1-.55*u)-u*.09+.05,z];});
  bolBlok(l,0,.345,.87,.16,.31,nl*1.005,soort==='ster'?goud:wit,.5,(x,y,z)=>{const u=klem(z/nl+.5,0,1);return[x,y*(1.1-.55*u)-u*.09+.05,z];});
  if(soort!=='krab')bolBlok(l,0,.17,.98+nl*.42,1.34,.055,.34,d2,.4,(x,y,z)=>[x,y,z-abs(x)*.22]);else pijp(b,[[-.52,.18,1.02],[-.5,.3,1.3],[0,.33,1.38],[.5,.3,1.3],[.52,.18,1.02]],.035,goud);
  if(soort!=='krab')for(const e of [-1,1])bolBlok(l,e*.67,.24,.86+nl*.42,.04,.2,.36,k,.35);
  // stuurhuis, stoel
  bolBlok(l,0,.5,.44,.5,.2,.36,k,.6,(x,y,z)=>[x,y+z*-.25,z]);
  l.vorm(rooster((u,v)=>{const a=(v-.5)*2.5,s=.27+.03*u,rug=u>.42?(u-.42)/.58:0,zit=u<.42?u/.42:1;return[sin(a)*s*1.02,.25+rug*.5+(1-cos(a))*.17*(1-rug*.45),-.18-zit*.38-rug*.16+(1-cos(a))*.17*rug];},16,14,false),null,zw);
  l.vorm(rooster((u,v)=>{const a=(v-.5)*2.5,rug=.86+u*.16;return[sin(a)*.302,.25+rug*.5+(1-cos(a))*.17*(1-rug*.45),-.565-rug*.16+(1-cos(a))*.17*rug];},2,14,false),null,k);
  b.buis(0,.5,.33,.018,.018,.42,'#777',8,-.95);
  // motor met uitlaten
  bolBlok(b,.0,.42,-.98,.46,.3,.34,'#4a4e54',.3);for(let i=0;i<5;i++)b.blok(0,.36+i*.055,-.98,.5,.02,.37,'#8b9096');b.buis(-.13,.64,-.98,.075,.075,.09,goud,14).buis(.13,.64,-.98,.075,.075,.09,goud,14);
  for(const e of [-1,1]){pijp(b,[[e*.2,.4,-.9],[e*.36,.36,-1.02],[e*.38,.42,-1.2],[e*.36,.5,-1.42]],.055,'#d3d6d9');b.buis(e*.358,.515,-1.445,.068,.058,.08,'#5d6167',12,-.42+PI/2);}
  if(soort==='pijl'||soort==='ster'){for(const e of [-1,1])b.blok(e*.3,.8,-1.08,.03,.5,.12,zw,0,.12);bolBlok(l,0,1.05,-1.14,1.3,.05,.32,k,.35,null,-.16);for(const e of [-1,1])bolBlok(l,e*.65,1.04,-1.14,.035,.26,.4,soort==='ster'?goud:d2,.3);}
  if(soort==='krab'){pijp(b,[[-.36,.25,-.72],[-.36,1.0,-.86],[0,1.26,-.9],[.36,1.0,-.86],[.36,.25,-.72]],.035,k);pijp(b,[[-.3,1.12,-.89],[-.34,.6,-1.12],[-.36,.25,-1.2]],.026,goud);pijp(b,[[.3,1.12,-.89],[.34,.6,-1.12],[.36,.25,-1.2]],.026,goud);}
  if(soort==='beer'){for(const e of [-1,1])bolBlok(l,e*.72,.6,-.8,.46,.09,.78,k,.5,(x,y,z)=>[x,y-z*z*.9,z]);b.blok(0,.3,1.42,.9,.1,.05,'#c9ccd0');}
  if(soort==='flits')for(const e of [-1,1])bolBlok(l,e*.68,.565,-.8,.3,.05,.62,k,.5,(x,y,z)=>[x,y-z*z*.8,z]);
  return KV[sl]=[[l.klaar(),LAK],[b.klaar(),MAT]];}
const stuurG=(()=>{const b=new Bouw();b.vorm(new THREE.TorusGeometry(.145,.019,8,28),null,'#17181b');b.blok(0,0,0,.26,.03,.02,'#5a5e63').blok(0,-.06,0,.03,.12,.02,'#5a5e63');b.buis(0,0,.0,.04,.04,.03,'#d8342c',12,PI/2);return b.klaar();})();
const vlamT=doekT(64,128,g=>{const v=g.createLinearGradient(0,0,0,128);v.addColorStop(0,'rgba(255,255,255,1)');v.addColorStop(.25,'rgba(150,225,255,.95)');v.addColorStop(1,'rgba(40,120,255,0)');g.fillStyle=v;g.beginPath();g.moveTo(8,0);g.quadraticCurveTo(0,40,32,128);g.quadraticCurveTo(64,40,56,0);g.fill();});
const vlamM=new THREE.MeshBasicMaterial({map:vlamT,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,toneMapped:false}),vlamG=(()=>{const g=new THREE.PlaneGeometry(.3,1);g.translate(0,-.5,0);return g;})();
const schildM=new THREE.MeshStandardMaterial({color:'#7fd8ff',transparent:true,opacity:.2,roughness:.05,metalness:.2,depthWrite:false,emissive:'#3aa7ff',emissiveIntensity:.35}),schildG=new THREE.SphereGeometry(1.75,24,16);

// Zittend rijden: heupen laag, benen naar voren, handen aan het stuur; ze leunen mee in de bocht
function zitPop(p,st,t,b){const B=p.B,r=(i,x,y=0,z=0)=>B[i].rotation.set(x,y,z);for(const q of B)q.rotation.set(0,0,0);B[0].position.set(0,p.hy,0);const L=st*.2;
  r(1,-.16,0,L*.5);r(2,.06,0,L*.4);r(4,.12,-st*.3,-L*.7);r(11,-1.42,0,.16);r(14,-1.42,0,-.16);r(12,.62);r(15,.62);
  if(b>0){const z=sin(t*16)*.18;r(5,-2.7+z,0,.25);r(6,-.25);r(8,-.66,0,.3);r(9,-.6);if(b>1.5){r(8,-2.7-z,0,-.25);r(9,-.25);}}
  else{r(5,-.66-st*.16,0,-.3);r(6,-.6+st*.1);r(8,-.66+st*.16,0,.3);r(9,-.6-st*.1);}}

// ── De baan ──
let B=null;const baanG=new THREE.Group();S.add(baanG);
function maakLijn(D){const p=D.p,n=p.length,uit=[],br=D.breed||(()=>7.4),Rb=9;
  for(let i=0;i<n;i++){const a=p[(i+n-1)%n],b=p[i],c=p[(i+1)%n],e=(u,v)=>{const l=hypot(v[0]-u[0],v[1]-u[1]);return[(v[0]-u[0])/l,(v[1]-u[1])/l];},d0=e(a,b),d1=e(b,c),dr=d0[0]*d1[1]-d0[1]*d1[0];
    const A=[b[0]-d0[0]*Rb,b[1]-d0[1]*Rb],M=[A[0]+d1[0]*Rb,A[1]+d1[1]*Rb];for(let k=0;k<=12;k++){const t=k/12*PI/2;uit.push([M[0]-d1[0]*Rb*cos(t)+d0[0]*Rb*sin(t),M[1]-d1[1]*Rb*cos(t)+d0[1]*Rb*sin(t),sign(dr)]);}}
  let L=0;const l=[0];for(let i=0;i<uit.length;i++){const q=uit[(i+1)%uit.length];L+=hypot(q[0]-uit[i][0],q[1]-uit[i][1]);l.push(L);}
  const N=round(L/2),st=L/N,x=[],z=[],hw=[],bo=[];let k=0;const s0=D.start*L;for(let i=0;i<N;i++){let s=(s0+i*st)%L;if(s<l[k])k=0;while(l[k+1]<=s)k++;const a=uit[k],b=uit[(k+1)%uit.length],t=(s-l[k])/(l[k+1]-l[k]||1);x.push(mix(a[0],b[0],t));z.push(mix(a[1],b[1],t));hw.push(br([x[i],z[i]]));bo.push(hypot(b[0]-a[0],b[1]-a[1])<2?a[2]:0);}
  const w=i=>(i%N+N)%N,hw2=hw.map((_,i)=>{let s=0;for(let q=-6;q<=6;q++)s+=hw[w(i+q)];return s/13;}),tx=[],tz=[];for(let i=0;i<N;i++){const a=w(i-1),b=w(i+1),d=hypot(x[b]-x[a],z[b]-z[a]);tx.push((x[b]-x[a])/d);tz.push((z[b]-z[a])/d);}
  // ideale lijn voor de tegenstanders
  const o=new Float64Array(N);for(const [q,r] of [[14,120],[7,160],[3,160],[1,80]])for(let m=0;m<r;m++)for(let i=0;i<N;i++){const a=w(i-q),b=w(i+q),mx=(x[a]-tz[a]*o[a]+x[b]-tz[b]*o[b])/2-x[i],mz=(z[a]+tx[a]*o[a]+z[b]+tx[b]*o[b])/2-z[i];o[i]=klem(mix(o[i],-tz[i]*mx+tx[i]*mz,.5),-hw2[i]+2.1,hw2[i]-2.1);}
  const lx=x.map((v,i)=>v-tz[i]*o[i]),lz=z.map((v,i)=>v+tx[i]*o[i]),vm=[];for(let i=0;i<N;i++){const a=w(i-4),b=w(i+4),h0=Math.atan2(lx[i]-lx[a],lz[i]-lz[a]),h1=Math.atan2(lx[b]-lx[i],lz[b]-lz[i]),d=hypot(lx[b]-lx[a],lz[b]-lz[a])/2;vm.push(Math.sqrt(30/max(.0005,abs(hoekV(h0,h1))/d)));}
  return{D,N,L,st,x,z,tx,tz,hw:hw2,bo,o,lx,lz,vm,w};}
const pt=(i,lat)=>{const k=floor(i),t=i-k,a=B.w(k),b=B.w(k+1);const tx=mix(B.tx[a],B.tx[b],t),tz=mix(B.tz[a],B.tz[b],t);return{x:mix(B.x[a],B.x[b],t)-tz*lat,z:mix(B.z[a],B.z[b],t)+tx*lat,h:Math.atan2(tx,tz),i:a};};
const SCH={l:7,b:5.4,h:1.35};
function vloer(x,z,y){let g=grond(x,z,y);for(const s of B?B.schansen:[]){const dx=x-s.x,dz=z-s.z,l=dx*sin(s.h)+dz*cos(s.h),b=dx*cos(s.h)-dz*sin(s.h);if(abs(b)<SCH.b/2&&abs(l)<SCH.l/2)g+=(l/SCH.l+.5)**1.35*SCH.h;}return g;}
const pijlT=doekT(256,128,g=>{g.fillStyle='#14161a';g.fillRect(0,0,256,128);g.fillStyle='#ffc62b';for(const x of [18,98,178]){g.beginPath();g.moveTo(x,16);g.lineTo(x+30,16);g.lineTo(x+66,64);g.lineTo(x+30,112);g.lineTo(x,112);g.lineTo(x+36,64);g.fill();}});
const pijlM=new THREE.MeshStandardMaterial({map:pijlT,emissiveMap:pijlT,emissive:'#fff',emissiveIntensity:.35,roughness:.6}),blokT=doekT(128,32,g=>{g.fillStyle='#f4f2ec';g.fillRect(0,0,128,32);g.fillStyle='#15171b';for(let i=0;i<8;i++)for(let j=0;j<2;j++)if((i+j)%2)g.fillRect(i*16,j*16,16,16);});blokT.wrapS=THREE.RepeatWrapping;
const wegPijlM=new THREE.MeshBasicMaterial({transparent:true,opacity:.62,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,map:doekT(64,128,g=>{g.strokeStyle='#ffc62b';g.lineWidth=13;g.lineJoin='round';for(const y of [44,84,124]){g.beginPath();g.moveTo(8,y);g.lineTo(32,y-34);g.lineTo(56,y);g.stroke();}})});
const padT=doekT(128,256,g=>{g.fillStyle='#0b2f4a';g.fillRect(0,0,128,256);g.strokeStyle='#35d0ff';g.lineWidth=20;for(let y=-20;y<256;y+=64){g.beginPath();g.moveTo(12,y+58);g.lineTo(64,y+18);g.lineTo(116,y+58);g.stroke();}});padT.wrapT=THREE.RepeatWrapping;const padM=new THREE.MeshBasicMaterial({map:padT,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
const muntG=(()=>{const b=new Bouw();b.vorm(new THREE.CylinderGeometry(.34,.34,.07,26),mat(0,0,0,PI/2),'#f4bd2c');b.vorm(new THREE.TorusGeometry(.33,.045,8,28),null,'#ffd75e');b.vorm(new THREE.TorusGeometry(.13,.032,6,18,4.6),mat(.02,0,0,0,0,.85),'#b77f0c');b.blok(-.07,.035,0,.2,.03,.1,'#b77f0c').blok(-.07,-.035,0,.2,.03,.1,'#b77f0c');return b.klaar();})(),muntM=new THREE.MeshStandardMaterial({vertexColors:true,metalness:.55,roughness:.28,emissive:'#6b4300',emissiveIntensity:.7});
const doosG=(()=>{const b=new Bouw();bolBlok(b,0,0,0,1,.86,1,'#fff',.2);b.blok(0,.36,0,1.1,.2,1.1,'#f2f2f2');b.blok(0,.02,0,.2,.92,1.04,'#ffd23f').blok(0,.02,0,1.04,.92,.2,'#ffd23f').blok(0,.37,0,.22,.215,1.12,'#ffd23f').blok(0,.37,0,1.12,.215,.22,'#ffd23f');for(const e of [-1,1])b.vorm(new THREE.TorusGeometry(.17,.05,8,18),mat(e*.17,.6,0,0,0,e*.5),'#ffd23f');return b.klaar();})(),doosM=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.35,emissive:'#fff',emissiveIntensity:.08,envMapIntensity:.7});
const RECLAME=[['BLAZE KARTS','#14161a','#ff8a1f'],['VOLGAS!','#c8281f','#fff'],['RYAN RACING','#123f86','#fff'],['LINA SPEED','#b32a78','#fff'],['DRIFT!','#f2b21d','#17181b'],['STADSRACE','#1c6b46','#fff']];
function maakBaan(n){if(B&&B.n===n)return;const D=BANEN[n];for(const o of [...baanG.children]){baanG.remove(o);o.traverse(m=>{if(m.geometry&&!m.geometry.userData.blijf)m.geometry.dispose();if(m.userData.eigen){m.material.map&&m.material.map.dispose();m.material.dispose();}});}for(const a of [...autos])a.weg();
  B=maakLijn(D);B.n=n;B.schansen=[];const {N,w}=B,fr=f=>w(round((f-D.start+1)*N)),b=new Bouw(),lk=new Bouw();
  sp.x=B.x[0];sp.z=B.z[0];W.eilandTik();
  const rand=(i,e,extra)=>{const h=e*(B.hw[i]+extra);return[B.x[i]-B.tz[i]*h,B.z[i]+B.tx[i]*h];},gy=(x,z)=>grond(x,z,0);
  const nabij=i=>{for(let q=-7;q<=7;q++)if(B.bo[w(i+q)])return true;return false;};
  // geen hekken: de hele stad is open. Zwevende pijlen boven de weg en pijlen op het wegdek wijzen de race
  const pijlG=new THREE.PlaneGeometry(3.6,1.8),wegG=new THREE.PlaneGeometry(2.6,4.6);for(let i=0;i<N;i++)if(B.bo[i]&&!B.bo[w(i-1)]){const d=B.bo[i],k=w(i+4);for(const q of [-1,0,1]){const m=new THREE.Mesh(pijlG,pijlM);const x=B.x[k]+B.tx[w(i-3)]*7+B.tx[w(i+11)]*q*4.1,z=B.z[k]+B.tz[w(i-3)]*7+B.tz[w(i+11)]*q*4.1;m.position.set(x,gy(x,z)+4.9,z);m.rotation.y=Math.atan2(-B.tx[w(i-3)],-B.tz[w(i-3)]);if(d<0)m.scale.x=-1;baanG.add(m);}}
  pijlM.side=THREE.DoubleSide;
  for(let i=8;i<N-4;i+=16){if(B.schansen.length&&0)continue;if(B.bo[i])continue;const m=new THREE.Mesh(wegG,wegPijlM);m.rotation.order='YXZ';m.rotation.set(-PI/2,Math.atan2(B.tx[i],B.tz[i])+PI,0);m.position.set(B.x[i],gy(B.x[i],B.z[i])+.055,B.z[i]);baanG.add(m);}
  for(let i=20,k=0;i<N-6;i+=30,k++){if(nabij(i))continue;const a=rand(i,-1,3.2),c=rand(i,1,3.2),y=6.6,P=t=>[mix(a[0],c[0],t),y-sin(t*PI)*1.1,mix(a[1],c[1],t)];pijp(b,[0,.25,.5,.75,1].map(P),.015,'#e8e6e0',14);for(const q of [a,c])b.buis(q[0],3.35,q[1],.05,.07,6.7,'#c9ccd0',8);const ux=B.tx[i],uz=B.tz[i];for(let q=0;q<19;q++){const t0=(q+.2)/19,t1=(q+.8)/19,p0=P(t0),p1=P(t1),p2=P((t0+t1)/2);p2[1]-=.62;const kl=['#d8342c','#f2b21d','#2e9e5b','#1f6fd6','#f4f2ec'][(q+k)%5];b.vier(p0,p1,p2,p2,[ux,0,uz],kl).vier(p2,p1,p0,p0,[-ux,0,-uz],kl);}}
  // start en finish
  {const h=Math.atan2(B.tx[0],B.tz[0]),y=gy(B.x[0],B.z[0]),br=B.hw[0]+1.1,gr=new THREE.Group();gr.position.set(B.x[0],y,B.z[0]);gr.rotation.y=h;const f=new Bouw();for(const e of [-1,1]){for(const [u,v] of [[-.35,-.35],[.35,-.35],[.35,.35],[-.35,.35]])f.buis(e*br+u,3.3,v,.05,.05,6.6,'#d5d8db',8);for(let q=0;q<7;q++)for(const v of [-.35,.35]){f.blok(e*br,.5+q*.95,v,.95,.05,.05,'#b9bdc1',0,0);}f.blok(e*br,.3,0,1.3,.6,1.3,'#ff8a1f');}
   f.blok(0,6.5,0,br*2+.7,.08,.8,'#d5d8db').blok(0,5.0,0,br*2+.7,.08,.8,'#d5d8db');const fm=new THREE.Mesh(f.klaar(),MAT);fm.castShadow=true;gr.add(fm);
   const t=doekT(1024,96,(g,a,c)=>{g.fillStyle='#14161a';g.fillRect(0,0,a,c);for(let i=0;i<8;i++)for(let j=0;j<4;j++)if((i+j)%2){g.fillStyle='#f4f2ec';g.fillRect(i*24,j*24,24,24);g.fillRect(a-192+i*24,j*24,24,24);}g.fillStyle='#ff8a1f';g.font='italic 900 74px system-ui';g.textAlign='center';g.textBaseline='middle';g.fillText('BLAZE KARTS',a/2,c/2+5);}),tm=new THREE.MeshBasicMaterial({map:t});for(const e of [-1,1]){const m=new THREE.Mesh(new THREE.PlaneGeometry(br*2,1.4),tm);m.position.set(0,5.75,e*.42);m.rotation.y=e>0?0:PI;m.userData.eigen=1;gr.add(m);}
   const lg=new THREE.SphereGeometry(.3,16,12);B.lamp=[-1.5,-.5,.5,1.5].map(q=>{const m=new THREE.Mesh(lg,new THREE.MeshBasicMaterial({color:'#2a0a08',toneMapped:false}));m.position.set(q,4.6,-.3);m.userData.eigen=1;gr.add(m);return m;});f;const lk2=new Bouw();lk2.blok(0,4.6,-.1,4.2,.8,.3,'#17181b');gr.add(new THREE.Mesh(lk2.klaar(),MAT));
   const st=new THREE.Mesh(new THREE.PlaneGeometry(B.hw[0]*2,1.8),new THREE.MeshStandardMaterial({map:blokT.clone(),roughness:.8,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));st.material.map.repeat.set(3,1);st.material.map.needsUpdate=true;st.userData.eigen=1;st.rotation.x=-PI/2;st.position.y=.05;st.receiveShadow=true;gr.add(st);baanG.add(gr);}
  for(let k=0;k<8;k++){const q=startPlek(k),y=gy(q.x,q.z)+.052,s=sin(q.h),c=cos(q.h),v=(a,d)=>[q.x+s*d-c*a,y,q.z+c*d+s*a];b.vier(v(-1.2,1.5),v(1.2,1.5),v(1.2,1.36),v(-1.2,1.36),[0,1,0],'#fff');for(const e of [-1.2,1.08])b.vier(v(e,1.5),v(e+.12,1.5),v(e+.12,0),v(e,0),[0,1,0],'#fff');}
  // schansen, turbostroken
  for(const f of D.schans){const q=pt(fr(f),0),s={x:q.x,z:q.z,h:q.h};B.schansen.push(s);s.i=q.i;const M=mat(s.x,gy(s.x,s.z),s.z,0,s.h),V=(...a)=>new THREE.Vector3(...a).applyMatrix4(M).toArray(),n=(...a)=>new THREE.Vector3(...a).normalize().transformDirection(M).toArray(),a=SCH.b/2,n0=10,Y=t=>t**1.35*SCH.h+.01;
    for(let k=0;k<n0;k++){const t0=k/n0,t1=(k+1)/n0,z0=(t0-.5)*SCH.l,z1=(t1-.5)*SCH.l;b.vier(V(-a,Y(t0),z0),V(-a,Y(t1),z1),V(a,Y(t1),z1),V(a,Y(t0),z0),n(0,SCH.l,-SCH.h*1.3*t1),k%2?'#f2b21d':'#1b1d21');for(const e of [-1,1]){const A=V(e*a,0,z0),C=V(e*a,0,z1),E=V(e*a,Y(t1),z1),F=V(e*a,Y(t0),z0);e>0?b.vier(C,A,F,E,n(1,0,0),'#c8281f'):b.vier(A,C,E,F,n(-1,0,0),'#c8281f');}}
    b.vier(V(a,0,SCH.l/2),V(-a,0,SCH.l/2),V(-a,Y(1),SCH.l/2),V(a,Y(1),SCH.l/2),n(0,0,1),'#8b1d17');}
  B.pads=D.pad.map((f,k)=>{const i=fr(f),q=pt(i,klem((k%2?1:-1)*2.7,-B.hw[i]+2,B.hw[i]-2)),m=new THREE.Mesh(new THREE.PlaneGeometry(2.6,5.2),padM);m.rotation.order='YXZ';m.rotation.set(-PI/2,q.h+PI,0);m.position.set(q.x,gy(q.x,q.z)+.06,q.z);baanG.add(m);return q;});
  const mesh=new THREE.Mesh(b.klaar(),MATV);mesh.castShadow=mesh.receiveShadow=true;baanG.add(mesh);
  // cadeautjes en munten
  B.dozen=[];const rijN=5;for(let k=0;k<rijN;k++){let i=w(round((k+.55)/rijN*N));while(nabij(i)||B.schansen.some(s=>abs(((i-s.i+N*1.5)%N)-N/2)<14)||i<14)i=w(i+1);const m=B.hw[i]>6.5?4:3;for(let q=0;q<m;q++){const p=pt(i,(q-(m-1)/2)*(B.hw[i]*2-3)/m);B.dozen.push({...p,y:gy(p.x,p.z),t:0});}}
  B.munten=[];for(let i=26,k=0;i<N-10;i+=19,k++){for(let q=0;q<5;q++){const j=w(i+q*2);if(B.dozen.some(d=>abs(d.i-j)<4))continue;const p=pt(j,klem(k%3===0?B.o[j]:(k%3===1?-1:1)*3.2,-B.hw[j]+1.4,B.hw[j]-1.4));const s=B.schansen.find(s=>abs(s.i-j)<8);if(s)continue;B.munten.push({...p,y:gy(p.x,p.z),t:0});}}
  const im=(g,m,n)=>{const o=new THREE.InstancedMesh(g,m,n);g.userData.blijf=1;o.frustumCulled=false;o.castShadow=true;baanG.add(o);return o;};B.doosM=im(doosG,doosM,B.dozen.length);B.dozen.forEach((d,i)=>B.doosM.setColorAt(i,_c.set(['#e5463c','#2f7de0','#39b06a','#a05be0'][i%4])));B.muntM=im(muntG,muntM,B.munten.length);
  // geparkeerde auto's in de zijstraten, achter de afzetting
  if(W.stadAuto)for(let q=0;q<(TEL?5:10);q++){const i=floor((q+.5)/10*N),d=i;for(let t=0;t<40;t++){const j=w(d+t);if(!B.bo[j]||B.bo[w(j-1)])continue;const e=-B.bo[j],a=w(j+4),rx=B.tx[w(j-3)],rz=B.tz[w(j-3)],X0=B.x[w(j-3)]+rx*32-rz*e*-6,Z0=B.z[w(j-3)]+rz*32+rx*e*-6;if(autos.some(o=>hypot(o.x-X0,o.z-Z0)<14)||opBaan(X0,Z0,4)||W.inMuur(X0,.8,Z0)||grond(X0,Z0,0)<LAND.ZEE+.5)break;new Auto(kies(['stad','sport','taxi','stad']),X0,Z0,Math.atan2(rx,rz));break;}}
  // publiek achter de hekken
  B.publiek=[];for(let i=3,k=0;i<N;i+=i<18||i>N-14?2:5,k++){const e=k%2?1:-1,p=rand(i,e,1.35);if(opBaan(p[0],p[1],.9))continue;if(W.inMuur(p[0],1,p[1]))continue;B.publiek.push({x:p[0],z:p[1],i,h:Math.atan2(e*B.tz[i],-e*B.tx[i])});}
  tekenKaartje();}
const _c=new THREE.Color(),_m=new THREE.Matrix4(),_o=new THREE.Object3D();
const MATV=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.62,metalness:.05,side:THREE.DoubleSide,envMapIntensity:.5});
function opBaan(x,z,r){for(let i=0;i<B.N;i+=2)if(hypot(B.x[i]-x,B.z[i]-z)<B.hw[i]+r)return true;return false;}
const startPlek=k=>pt(B.N-3-k*2.1,(k%2?1:-1)*min(2.6,B.hw[0]*.4));

// ── Karts ──
const karts=[];
class Kart{
  constructor(r,soort,kleur,ik){Object.assign(this,{r,soort,kleur,ik,naam:r.naam,S:KARTS[soort],x:0,z:0,y:0,h:0,v:0,vx:0,vz:0,vy:0,st:0,in:{st:0,gas:0,rem:0,drift:false},i:0,s:0,ronde:0,lat:0});this.leeg();
    const M=MAAT[soort],o=this.o=new THREE.Group(),l=this.l=new THREE.Group();o.rotation.order=l.rotation.order='YXZ';o.add(l);for(const [g,m] of kartVorm(soort,kleur)){const q=new THREE.Mesh(g,m);q.castShadow=true;q.receiveShadow=true;l.add(q);}
    const nr=new THREE.Mesh(nrG,nummer(RACERS.indexOf(r)+1,kleur));nr.position.set(0,.545,.74);nr.rotation.x=-1.2;l.add(nr);const n2=new THREE.Mesh(nrG,nr.material);n2.position.set(0,.52,-1.19);n2.rotation.y=PI;n2.scale.setScalar(.9);l.add(n2);
    this.w=[[1,.78],[-1,.78],[1,-.78],[-1,-.78]].map(([e,z],i)=>{const q=new THREE.Mesh(wielG(M.r*(i<2?.92:1.08),M.b*(i<2?.85:1.15),kleur),VELGM);q.position.set(e*(M.s-(i<2?.12:0)),M.r*(i<2?.92:1.08),z);q.rotation.order='YXZ';q.castShadow=true;o.add(q);return q;});
    this.stuur=new THREE.Mesh(stuurG,MAT);this.stuur.rotation.order='YXZ';this.stuur.position.set(0,.66,.2);l.add(this.stuur);
    this.p=maakPop({...r.t},ik);this.p.o.scale.setScalar(.92);this.p.o.position.set(0,.4-this.p.hy*this.p.l.scale.x*.92,-.4);l.add(this.p.o);
    this.vl=[-1,1].map(e=>{const g=new THREE.Group();for(const a of [0,PI/2]){const q=new THREE.Mesh(vlamG,vlamM);q.rotation.y=a;g.add(q);}g.position.set(e*.36,.53,-1.47);g.rotation.x=PI/2+.25;g.visible=false;l.add(g);return g;});
    this.sch=new THREE.Mesh(schildG,schildM);this.sch.position.y=.75;this.sch.visible=false;o.add(this.sch);S.add(o);zitPop(this.p,0,0,0);}
  leeg(){Object.assign(this,{top:-1,cp:9,af:0,mist:false,boost:0,drift:0,lading:0,spin:0,glad:0,verf:0,schild:0,item:'',n:0,rol:0,munt:0,klaar:0,tijd:0,rTijd:0,best:0,lucht:false,sl:0,geb:0,gebT:0,vast:0,fout:0,ai:{b:tussen(-1.6,1.6),t:0,w:0,f:1},hop:0,itemT:tussen(1.5,4)});}
  zet(q){this.x=q.x;this.z=q.z;this.h=q.h;this.y=vloer(q.x,q.z,0);this.i=q.i;this.v=this.vx=this.vz=this.vy=0;this.meet();}
  weg(){this.p.weg();S.remove(this.o);}
  // de speler mag overal rijden: tien stukken van de baan moeten wel op volgorde
  meetVrij(){let i=0,b=1e9;for(let k=0;k<B.N;k++){const d=(this.x-B.x[k])**2+(this.z-B.z[k])**2;if(d<b){b=d;i=k;}}this.i=i;const dx=this.x-B.x[i],dz=this.z-B.z[i];this.lat=-dx*B.tz[i]+dz*B.tx[i];this.af=Math.sqrt(b)-B.hw[i];this.s=i+klem((dx*B.tx[i]+dz*B.tz[i])/B.st,-.5,.5);
    const c=floor(i/B.N*10);if(this.af<9&&c===(this.cp+1)%10){this.cp=c;if(c===0)this.ronde++;}this.mist=c!==this.cp;}
  meet(){if(this.ik)return this.meetVrij();let i=this.i,b=1e9;const w=B.w;for(let q=-9;q<=9;q++){const k=w(this.i+q),d=(this.x-B.x[k])**2+(this.z-B.z[k])**2;if(d<b){b=d;i=k;}}const d=i-this.i;if(d<-B.N/2)this.ronde++;else if(d>B.N/2)this.ronde--;this.i=i;const dx=this.x-B.x[i],dz=this.z-B.z[i];this.lat=-dx*B.tz[i]+dz*B.tx[i];this.s=i+klem((dx*B.tx[i]+dz*B.tz[i])/B.st,-.5,.5);}
  get weg0(){return this.ronde*B.N+(this.ik&&this.mist?(this.cp+(floor(this.i/B.N*10)===(this.cp+9)%10?0:1))/10*B.N:this.s);}
  raak(soort){if(this.klaar&&this.ik)return false;if(this.schild>0){this.schild=0;G.toon(900,.25,.15,'sine',300);for(let i=0;i<16;i++)stof(this.x,this.y+.9,this.z,'#9fe2ff',.5,5);return false;}if(this.glad>W.tijd)return false;
    this.spin=soort==='verf'?.75:1.1;this.spinD=kies([-1,1]);this.boost=0;this.drift=0;this.lading=0;this.glad=W.tijd+2.6;if(this.munt>0&&this.ik){this.munt=max(0,this.munt-3);}G.bots(this.ik?.5:.15);return true;}
  turbo(t){this.boost=max(this.boost,t);if(this.ik){G.sis(.5,.35,2600,'bandpass');G.toon(180,.45,.12,'sawtooth',620);schok=.18;}}
  tik(dt){const I=this.in,T=this.S,tijd=W.tijd;let {v}=this;this.boost=max(0,this.boost-dt);this.verf=max(0,this.verf-dt);this.schild=max(0,this.schild-dt);if(this.gebT>0&&(this.gebT-=dt)<=0)this.geb=0;
    const M=T.top*(this.ai.on?this.ai.f:1)*(1+.0035*min(10,this.munt))*(this.boost>0?1.34:1)*(this.verf>0?.86:1)*(this.ik&&this.boost<=0&&this.af>.8&&W.inBlok(this.x,this.z)?.85:1);
    if(this.spin>0){this.spin-=dt;v*=Math.exp(-2.6*dt);this.st*=.9;}
    else if(!this.lucht){if(I.rem>.05&&!(I.drift&&v>9)){v=v>.4?v-30*I.rem*dt:max(-7,v-9*dt);}else if(I.gas>.05||this.boost>0){const g=this.boost>0?1:I.gas;if(v<M)v+=(this.boost>0?44:T.trek)*g*max(.06,1-max(0,v/M)**2.2)*dt;}else v*=Math.exp(-.75*dt);if(v>M)v+=(M-v)*1.6*dt;}
    // slippen: langer glijden is een grotere turbo
    this.st=naar(this.st,this.spin>0?0:I.st,this.drift?7:9,dt);const st=this.st;
    if(I.drift&&!this.drift&&v>10&&abs(I.st)>.25&&this.spin<=0&&!this.lucht){this.drift=sign(I.st);this.lading=0;this.hop=.22;if(this.ik)G.sis(.2,.16,1500);}
    if(this.drift&&(!I.drift||v<7||this.spin>0)){const q=this.trap();if(q&&this.spin<=0&&v>=7)this.turbo([0,.65,1.15,1.8][q]);this.drift=0;this.lading=0;}
    let dr;if(this.drift){this.lading+=dt*(.75+.5*max(0,st*this.drift));dr=this.drift*(1.05+.72*st*this.drift);}else dr=st*(v<0?-1:1)*klem(abs(v)/6,0,1)*2.05/(1+abs(v)*.018);
    if(this.lucht)dr*=.35;this.h-=dr*T.stuur*dt;this.hop=max(0,this.hop-dt);
    const sx=sin(this.h),sz=cos(this.h),gr=this.lucht?.5:this.drift?4.2:this.spin>0?1.5:9.5;this.vx=naar(this.vx,sx*v,gr,dt);this.vz=naar(this.vz,sz*v,gr,dt);const ox=this.x,oz=this.z;this.x+=this.vx*dt;this.z+=this.vz*dt;this.v=v;if(this.ik)this.muur(ox,oz);v=this.v;this.meet();
    // de anderen blijven op de weg
    const G0=B.hw[this.i]+1.2;if(!this.ik&&abs(this.lat)>G0){const e=sign(this.lat),nx=-B.tz[this.i]*e,nz=B.tx[this.i]*e,vn=this.vx*nx+this.vz*nz,o=abs(this.lat)-G0;this.x-=nx*o;this.z-=nz*o;this.lat=e*G0;if(vn>0){this.vx-=nx*vn*1.25;this.vz-=nz*vn*1.25;const hard=vn;this.v=max(-3,this.vx*sx+this.vz*sz)*(1-min(.3,vn*.014));const tv=this.vx*B.tx[this.i]+this.vz*B.tz[this.i],doel=Math.atan2(B.tx[this.i],B.tz[this.i])+(tv<0&&v>0?PI:0);if(v>0)this.h+=klem(hoekV(this.h,doel),-1,1)*min(1,5*dt);if(hard>4){if(this.ik){G.bots(min(.5,hard/40));schok=max(schok,min(.4,hard/45));tril(min(1,hard/14),120);}for(let q=0;q<5;q++)stof(this.x+nx*.8,this.y+.4,this.z+nz*.8,kies(['#ffd23f','#fff','#ffb347']),.3,4,.4);if(hard>8){this.drift=0;this.lading=0;}}}}
    // op en neer
    const g=vloer(this.x,this.z,this.y);if(this.lucht){this.vy-=23*dt;this.y+=this.vy*dt;if(this.y<=g){this.y=g;this.lucht=false;const k=-this.vy;this.vy=0;if(k>3){this.klap=.16;for(let q=0;q<8;q++)stof(this.x+tussen(-.7,.7),g+.1,this.z+tussen(-.7,.7),'#c9c4b8',.4,2);if(this.ik){G.bots(.2);this.turbo(.7);}}}}
    else{const dy=(g-this.y)/dt;if(this.y-g>.25){this.lucht=true;this.vy=max(this.vy,2.2);if(this.ik){this.geb=2;this.gebT=.7;}}else{this.vy=klem(dy,-2,min(7.5,abs(v)*.3));this.y=g-this.y>.04&&g-this.y<.3?min(g,this.y+max(.03,dt*3)):g;}}
    // turbostrook
    for(const p of B.pads)if(abs(p.x-this.x)+abs(p.z-this.z)<5){const dx=this.x-p.x,dz=this.z-p.z,l=dx*sin(p.h)+dz*cos(p.h),b=dx*cos(p.h)-dz*sin(p.h);if(abs(l)<2.6&&abs(b)<1.7&&this.boost<.9&&!this.lucht)this.turbo(1.1);}
    if(this.schild>0||tijd<0)this.sch.scale.setScalar(1+sin(tijd*6)*.03);}
  // botsen met huizen, bomen en geparkeerde auto's; het water in is terug naar de weg
  muur(ox,oz){let nx=0,nz=0;const o={x:this.x,z:this.z};if(W.duw(o,.95,this.y)){nx=o.nx;nz=o.nz;this.x=o.x;this.z=o.z;}
    for(const a of autos){if(abs(a.x-this.x)>4||abs(a.z-this.z)>4)continue;for(const q of [-1.15,1.15]){const ax=a.x+sin(a.h)*q,az=a.z+cos(a.h)*q,dx=this.x-ax,dz=this.z-az,d=hypot(dx,dz)||.01;if(d<1.95){nx=dx/d;nz=dz/d;this.x=ax+nx*1.95;this.z=az+nz*1.95;}}}
    const g=vloer(this.x,this.z,this.y);if(g-this.y>1){this.x=ox;this.z=oz;const l=hypot(this.vx,this.vz)||1;nx=-this.vx/l;nz=-this.vz/l;}
    else if(g<LAND.ZEE-.65){for(let q=0;q<30;q++)stof(this.x+tussen(-1,1),LAND.ZEE+.3,this.z+tussen(-1,1),kies(['#fff','#bfe6f5']),.8,5);G.plons();roep('Plons!','Terug naar de weg');naarWeg(this);return;}
    if(nx||nz){const vn=-(this.vx*nx+this.vz*nz);if(vn>0){this.vx+=nx*vn*1.25;this.vz+=nz*vn*1.25;const sx=sin(this.h),sz=cos(this.h),v0=this.v;this.v=(this.vx*sx+this.vz*sz)*(1-min(.3,vn*.012));
        // schuin langs een muur: de neus draait mee
        if(v0>2&&vn<hypot(this.vx,this.vz)*1.6){const t=Math.atan2(this.vx,this.vz);this.h+=klem(hoekV(this.h,t),-1,1)*.12;}
        if(vn>4){G.bots(min(.5,vn/40));schok=max(schok,min(.4,vn/45));tril(min(1,vn/14),120);for(let q=0;q<5;q++)stof(this.x-nx*.8,this.y+.4,this.z-nz*.8,kies(['#ffd23f','#fff','#ffb347']),.3,4,.4);if(vn>8){this.drift=0;this.lading=0;}}}}}
  trap(){return this.lading>2.5?3:this.lading>1.45?2:this.lading>.65?1:0;}
  beeld(dt,cd){const o=this.o,v=this.v,T=W.tijd,q=this.trap();this.sl=naar(this.sl,this.drift?this.drift*.42:this.st*.07*klem(v/15,0,1),8,dt);let y=this.y+(this.hop>0?sin(this.hop/.22*PI)*.28:0);o.position.set(this.x,y,this.z);const dv=vloer(this.x+sin(this.h),this.z+cos(this.h),this.y)-vloer(this.x-sin(this.h),this.z-cos(this.h),this.y),pi=this.lucht?klem(this.vy*.03,-.18,.24):klem(Math.atan2(dv,2),-.5,.5);this.pi=naar(this.pi||0,pi,12,dt);
    o.rotation.set(-this.pi,this.h-this.sl+(this.spin>0?this.spin*this.spinD*11.4:0),0);this.klap=max(0,(this.klap||0)-dt);const tr=v>1||cd?sin(T*61+this.x)*.006:0;this.l.position.y=tr-(this.klap>0?sin(this.klap/.16*PI)*.07:0);this.l.rotation.z=naar(this.l.rotation.z,-this.st*.055*klem(v/14,0,1)-this.drift*.05,9,dt);this.l.rotation.x=naar(this.l.rotation.x,this.boost>0?-.07:this.in.rem>.1&&v>4?.05:0,8,dt);
    const ws=-this.st*.42+(this.drift?this.drift*.55:0);this.w.forEach((w,i)=>{w.rotation.x+=v/w.position.y*dt;if(i<2)w.rotation.y=ws;});this.stuur.rotation.set(-.62,0,this.st*1.15);
    const D=hypot(this.x-cam.position.x,this.z-cam.position.z);if(D<70)zitPop(this.p,this.st+this.drift*.35,T,this.geb);
    const vl=this.boost>0||cd>.4;for(const f of this.vl){f.visible=vl;if(vl)f.scale.set(1,tussen(.65,1.15)*(this.boost>0?1.25:.45),1);}this.sch.visible=this.schild>0;
    if(D<60){const bx=this.x-sin(this.h-this.sl)*.85,bz=this.z-cos(this.h-this.sl)*.85,cx=cos(this.h-this.sl),cz=-sin(this.h-this.sl);if(this.drift&&!this.lucht)for(const e of [-1,1]){if(random()<dt*40)stof(bx+cx*e*.8,this.y+.12,bz+cz*e*.8,'#d9d6cf',.5,1,1.1);if(q&&random()<dt*70)stof(bx+cx*e*.85,this.y+.15,bz+cz*e*.85,['','#48b8ff','#ff9a2e','#c56bff'][q],.32,3.4,.42);}
      if(this.verf>0&&random()<dt*14)stof(this.x+tussen(-.6,.6),this.y+1.4,this.z+tussen(-.6,.6),'#b04be0',.5,1.5,.5);if(this.boost>0&&random()<dt*30)stof(bx+tussen(-.4,.4),this.y+.45,bz+tussen(-.4,.4),'#8fdcff',.35,1.6,.6);}}
}
const nrG=new THREE.PlaneGeometry(.26,.24);
function botsKarts(){for(let i=0;i<karts.length;i++)for(let j=i+1;j<karts.length;j++){const a=karts[i],b=karts[j],dx=b.x-a.x,dz=b.z-a.z,d=hypot(dx,dz);if(d>1.75||d<.001||abs(a.y-b.y)>1.2)continue;const nx=dx/d,nz=dz/d,o=1.75-d,ma=a.S.massa,mb=b.S.massa,f=mb/(ma+mb);a.x-=nx*o*f;a.z-=nz*o*f;b.x+=nx*o*(1-f);b.z+=nz*o*(1-f);const r=(a.vx-b.vx)*nx+(a.vz-b.vz)*nz;if(r>0){const k=r*1.15;a.vx-=nx*k*f;a.vz-=nz*k*f;b.vx+=nx*k*(1-f);b.vz+=nz*k*(1-f);a.v=a.vx*sin(a.h)+a.vz*cos(a.h);b.v=b.vx*sin(b.h)+b.vz*cos(b.h);if(r>3&&(a.ik||b.ik)){G.bots(min(.35,r/40));schok=max(schok,.12);tril(.5,80);}if(r>3)for(let q=0;q<4;q++)stof((a.x+b.x)/2,a.y+.5,(a.z+b.z)/2,'#ffd23f',.25,4,.4);}}}

// ── Spullen uit de cadeautjes ──
const ICO={nitro:'<path d="M9 7h6v11q0 2-3 2t-3-2zM10 4h4v3h-4zM9 11h6M17 12l3-2M17 15h4"/>',nitro3:'<path d="M4 9h4v9q-2 2-4 0zM10 6h4v12q-2 2-4 0zM16 9h4v9q-2 2-4 0zM5 6.500h2M11 3.500h2M17 6.500h2"/>',ballon:'<path d="M12 3q7 8 7 12a7 6 0 0 1-14 0q0-4 7-12zM9 15q0 3 3 3.500"/>',drone:'<path d="M9 10h6v5H9zM9 10 5 7M15 10l4-3M9 15l-3 3M15 15l3 3M2 7h6M16 7h6M12 15v3"/>',zeep:'<path d="M4 15q0-3 4-3h8q4 0 4 3t-4 3H8q-4 0-4-3zM8 8a1.500 1.500 0 1 0 .1 0M14 5a2.200 2.200 0 1 0 .1 0"/>',schild:'<path d="M12 3l8 3v6q0 6-8 9-8-3-8-9V6z"/>',toeter:'<path d="M4 10v4h4l8 5V5L8 10zM19 9q2 3 0 6"/>'};
const icoon=k=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${ICO[k].replace(/(\d)\.(\d)00/g,'$1.$2')}</svg>`;
const ITEM={nitro:{naam:'Nitro',w:[2,5,5]},nitro3:{naam:'3x nitro',w:[0,1,5]},ballon:{naam:'Waterballon',w:[2,5,3]},drone:{naam:'Verfdrone',w:[0,3,4]},zeep:{naam:'Zeepplas',w:[6,3,0]},schild:{naam:'Schild',w:[5,2,1]},toeter:{naam:'Megatoeter',w:[2,2,2]}};
function geefItem(k){const p=k.plek,z=p<=2?0:p<=5?1:2,l=[];for(const n in ITEM)for(let q=0;q<ITEM[n].w[z];q++)l.push(n);k.item=kies(l);k.n=k.item==='nitro3'?3:1;k.itemT=tussen(1.2,5);if(k.ik)G.munt();}
const dingen=[],ballonG=(()=>{const b=new Bouw();b.vorm(new THREE.SphereGeometry(.42,18,14).scale(1,1.08,1),null,'#2f8bff');b.vorm(new THREE.ConeGeometry(.09,.14,10),mat(0,-.5,0),'#1f6fd6');return b.klaar();})(),ballonM=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.08,metalness:.1,transparent:true,opacity:.9});
const droneG=(()=>{const b=new Bouw();bolBlok(b,0,0,0,.6,.24,.7,'#26282d',.5);b.bol(0,-.16,.12,.17,'#c03be0',2);for(const x of [-1,1])for(const z of [-1,1]){b.blok(x*.33,.04,z*.33,.5,.04,.05,'#4a4e54',-x*z*PI/4);b.buis(x*.5,.1,z*.5,.04,.04,.1,'#8b9096',8);b.vorm(new THREE.TorusGeometry(.25,.018,6,20),mat(x*.5,.13,z*.5,PI/2),'#ff8a1f');b.blok(x*.5,.16,z*.5,.46,.012,.04,'#e8e8e8',x+z);}return b.klaar();})();
const zeepG=(()=>{const b=new Bouw();b.vorm(new THREE.CircleGeometry(1.25,26),mat(0,.03,0,-PI/2),'#cfeeff');for(let i=0;i<16;i++){const a=i*2.4,r=Math.sqrt(i/16)*1.1;b.vorm(new THREE.SphereGeometry(.1+(i%4)*.05,10,8),mat(cos(a)*r,.08,sin(a)*r),i%3?'#ffffff':'#bfe6ff');}return b.klaar();})(),zeepM=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.08,transparent:true,opacity:.85,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
function gebruik(k){if(!k.item||k.spin>0||k.rol>0||k.klaar)return;const n=k.item;k.n--;if(k.n<=0){k.item='';}k.geb=1;k.gebT=.45;k.itemT=tussen(1,4);
  if(n==='nitro'||n==='nitro3')k.turbo(1.35);
  else if(n==='schild'){k.schild=8;if(k.ik)G.toon(400,.3,.14,'sine',900);}
  else if(n==='toeter'){G.toeter(k.ik||bij(k,30)?.55:.01);for(let i=0;i<26;i++){const a=i/26*2*PI;stof(k.x+sin(a)*2,k.y+.8,k.z+cos(a)*2,'#ffe28a',.5,9,1);}for(const q of karts)if(q!==k&&hypot(q.x-k.x,q.z-k.z)<16)q.raak('klap')&&meld(k,q,'toeter');}
  else{const m=new THREE.Mesh(n==='ballon'?ballonG:n==='drone'?droneG:zeepG,n==='ballon'?ballonM:n==='drone'?MAT:zeepM);m.castShadow=n!=='zeep';S.add(m);const d={n,m,van:k,s:k.weg0+(n==='zeep'?-1.3:1.4),lat:k.lat,t:n==='zeep'?40:n==='drone'?9:2.6,v:max(k.v,10)+(n==='drone'?17:27),oud:0,x:0,z:0,y:0};if(n==='drone')d.doel=karts.filter(q=>q!==k&&!q.klaar&&q.weg0>k.weg0).sort((a,b)=>a.weg0-b.weg0)[0];if(k.ik&&n==='ballon'){let h=k.h,bs=.42;for(const q of karts){if(q===k)continue;const dx=q.x-k.x,dz=q.z-k.z,l=hypot(dx,dz),a=hoekV(k.h,Math.atan2(dx+q.vx*l/45,dz+q.vz*l/45));if(l<55&&abs(a)<bs){bs=abs(a);h=k.h+a;}}Object.assign(d,{recht:h,x:k.x+sin(h)*1.6,z:k.z+cos(h)*1.6});}if(k.ik&&n==='zeep')Object.assign(d,{x:k.x-sin(k.h)*2.6,z:k.z-cos(k.h)*2.6,vast:1});dingen.push(d);if(k.ik)G.plop(1);}}
const bij=(k,d)=>karts[0]&&hypot(k.x-karts[0].x,k.z-karts[0].z)<d;
function meld(a,b,n){if(a.ik)roep('Raak!',b.naam);else if(b.ik)roep('',a.naam+': '+ITEM[n].naam);}
function dingTik(dt){for(let i=dingen.length-1;i>=0;i--){const d=dingen[i];d.t-=dt;d.oud+=dt;let weg=d.t<=0;
    if(d.vast){d.vast=0;d.y=vloer(d.x,d.z,0)+.02;d.m.position.set(d.x,d.y,d.z);}
    if(d.recht!==undefined){d.x+=sin(d.recht)*d.v*dt;d.z+=cos(d.recht)*d.v*dt;d.y=vloer(d.x,d.z,d.van.y)+.75+abs(sin(d.oud*5))*.5;d.m.position.set(d.x,d.y,d.z);d.m.rotation.set(d.oud*6,d.recht,0);if(W.inMuur(d.x,d.y,d.z))weg=true;}
    else if(d.n==='zeep'){if(!d.x){const p=pt((d.s%B.N+B.N)%B.N,d.lat);Object.assign(d,{x:p.x,z:p.z,y:vloer(p.x,p.z,0)+.02});d.m.position.set(d.x,d.y,d.z);}d.m.scale.setScalar(min(1,d.oud*4));}
    else{if(d.doel&&d.n==='drone'){const r=d.doel.weg0-d.s;d.lat=naar(d.lat,d.doel.lat,r<18?5:1.5,dt);d.v=max(d.v,d.doel.v+9);}else if(d.n==='drone'){d.lat=naar(d.lat,0,1,dt);}d.s+=d.v*dt/B.st;const p=pt((d.s%B.N+B.N)%B.N,klem(d.lat,-B.hw[B.w(floor(d.s))]+.8,B.hw[B.w(floor(d.s))]-.8));d.x=p.x;d.z=p.z;const r=d.doel?klem((d.doel.weg0-d.s)/14,0,1):1;d.y=naar(d.y||1,vloer(p.x,p.z,0)+(d.n==='drone'?1+1.6*r:.75+abs(sin(d.oud*5))*.5),9,dt);d.m.position.set(d.x,d.y,d.z);d.m.rotation.set(d.n==='drone'?.25:d.oud*6,p.h,0);}
    if(!weg)for(const k of karts){if(k===d.van&&d.oud<1.2||k.klaar)continue;if(hypot(k.x-d.x,k.z-d.z)<(d.n==='zeep'?1.55:1.7)&&abs(k.y+.7-d.y)<2.6&&!(d.n==='drone'&&d.doel&&k!==d.doel)){weg=true;if(k.raak(d.n==='drone'?'verf':'')){if(k!==d.van)meld(d.van,k,d.n);if(d.n==='drone'){k.verf=4;if(k.ik)spatScherm();}}break;}}
    if(weg){if(d.n==='ballon'&&d.t>-1){for(let q=0;q<26;q++)stof(d.x,d.y+.2,d.z,kies(['#2f8bff','#9fd8ff','#fff']),.6,6,.9);if(bij(d,40))G.plons();}if(d.n==='drone'){for(let q=0;q<26;q++)stof(d.x,d.y,d.z,kies(['#c03be0','#ff8a1f','#ffd23f','#37d6a4']),.7,6,.9);if(bij(d,40))G.spat();}if(d.n==='zeep')for(let q=0;q<14;q++)stof(d.x,d.y+.3,d.z,'#e8f7ff',.7,3,.8);S.remove(d.m);dingen.splice(i,1);}}}
function dingWeg(){for(const d of dingen)S.remove(d.m);dingen.length=0;}
let spatT=0;function spatScherm(){spatT=3.6;const g=$('spat').getContext('2d');g.clearRect(0,0,320,180);for(let i=0;i<13;i++){const x=tussen(30,290),y=tussen(12,150),r=tussen(9,26);g.fillStyle=kies(['#c03be0','#ff8a1f','#ffd23f','#37d6a4']);g.beginPath();for(let q=0;q<=20;q++){const a=q/20*2*PI,s=r*(1+.3*sin(a*5+i));g.lineTo(x+cos(a)*s,y+sin(a)*s);}g.fill();g.beginPath();g.arc(x+r*1.4,y+r*.4,r*.22,0,7);g.arc(x-r*.7,y+r*1.4,r*.28,0,7);g.fill();g.fillRect(x-2.5,y,5,r*tussen(1.4,2.8));}}
function pakTik(dt){const T=W.tijd;B.dozen.forEach((d,i)=>{if(d.t>0)d.t-=dt;else for(const k of karts)if(abs(k.x-d.x)<1.5&&abs(k.z-d.z)<1.5&&k.y<d.y+2){d.t=5;if(bij(d,50))for(let q=0;q<14;q++)stof(d.x,d.y+1,d.z,kies(['#ffd23f','#e5463c','#2f7de0','#fff']),.6,4,.6);if(!k.item&&k.rol<=0&&!k.klaar){k.rol=k.ik?1.1:.8;if(k.ik)G.toon(500,.1,.12,'square',900);}break;}const s=d.t>0?klem(1-d.t*2,0,1):1;_o.position.set(d.x,d.y+.95+sin(T*2+i)*.1,d.z);_o.rotation.set(0,T*1.2+i,0);_o.scale.setScalar(max(.0001,s));_o.updateMatrix();B.doosM.setMatrixAt(i,_o.matrix);});B.doosM.instanceMatrix.needsUpdate=true;
  const ik=karts[0];B.munten.forEach((d,i)=>{if(d.t>0)d.t-=dt;else if(ik&&!ik.klaar&&hypot(ik.x-d.x,ik.z-d.z)<1.45&&ik.y<d.y+1.6){d.t=22;ik.munt++;race.pot+=2;G.toon(980,.07,.1,'square');G.toon(1470,.16,.09,'square');}_o.position.set(d.x,d.y+.62,d.z);_o.rotation.set(0,T*2.6+i*.3,0);_o.scale.setScalar(d.t>0?.0001:1);_o.updateMatrix();B.muntM.setMatrixAt(i,_o.matrix);});B.muntM.instanceMatrix.needsUpdate=true;padT.offset.y=-T*1.6%1;
  for(const k of karts)if(k.rol>0&&(k.rol-=dt)<=0)geefItem(k);}

// ── Tegenstanders ──
function denk(k,dt){const a=k.ai,N=B.N,ik=karts[0],ver=(ik.weg0-k.weg0)*B.st,niv=NIVEAU[bew.niveau];a.on=!k.ik;if(race.vrij)a.f=.78;else if(!k.ik){const plaatsF=k.kracht;a.f=niv.f*plaatsF*(1+klem(ver/220,-.075,.07));}
  a.t-=dt;if(a.t<0){a.t=tussen(1.5,4);a.b=tussen(-1.5,1.5);}
  let wijk=a.b;for(const d of dingen)if(d.n==='zeep'){const r=((d.s-k.weg0)%N+N)%N;if(r<16&&abs(d.lat-k.lat)<2&&random()<niv.slim)wijk=d.lat>0?-3:3;}
  for(const q of karts)if(q!==k){const r=q.weg0-k.weg0;if(r>.3&&r<6&&abs(q.lat-k.lat)<1.6&&q.v<k.v+1)wijk+=q.lat>k.lat?-1.8:1.8;}
  if(!k.item&&k.rol<=0){for(const d of B.dozen){const r=((d.i-k.s)%N+N)%N;if(r>2&&r<16&&d.t<=0){const la=-(d.x-B.x[d.i])*B.tz[d.i]+(d.z-B.z[d.i])*B.tx[d.i];if(a.d!==d.i){a.d=d.i;a.dl=la+(floor(random()*3)-1)*3;}wijk=klem(a.dl,-B.hw[d.i]+1.6,B.hw[d.i]-1.6)-B.o[d.i];break;}}}
  a.w=naar(a.w,wijk,2.2,dt);const vo=3+abs(k.v)*.32/B.st*1.15,j=B.w(round(k.s+vo)),lat=klem(B.o[j]+a.w,-B.hw[j]+1.5,B.hw[j]-1.5),tx=B.x[j]-B.tz[j]*lat,tz=B.z[j]+B.tx[j]*lat,dh=hoekV(k.h,Math.atan2(tx-k.x,tz-k.z));
  k.in.st=klem(-dh*2.6,-1,1);let vm=1e9;for(let q=1;q<16;q++)vm=min(vm,B.vm[B.w(k.i+q)]*1.05+q*1.1);k.in.gas=k.v<vm?1:0;k.in.rem=k.v>vm+4||abs(dh)>1.2&&k.v>12?.7:0;
  // door de bocht slippen de goede racers ook
  const sl=abs(dh)>.2&&abs(k.in.st)>.5&&k.v>15&&!k.lucht;if(!a.sl&&sl&&random()<niv.slim*dt*5)a.sl=1;if(a.sl){k.in.drift=true;if(k.drift&&sign(dh)===k.drift)k.in.st=-k.drift*.9;if(abs(dh)<.06||k.lading>1.6||!k.drift&&k.hop<=0){a.sl=0;k.in.drift=false;}}else k.in.drift=false;
  if(k.v<2){a.vast=(a.vast||0)+dt;if(a.vast>2){a.vast=0;terugOpBaan(k);}}else a.vast=0;
  if(k.item&&!k.ik){k.itemT-=dt;if(k.itemT<0){const v=karts.some(q=>{const r=q.weg0-k.weg0;return q!==k&&r>2&&r<22&&abs(q.lat-k.lat)<2.2;}),n=karts.some(q=>q!==k&&hypot(q.x-k.x,q.z-k.z)<11),ac=karts.some(q=>{const r=k.weg0-q.weg0;return r>1&&r<12;}),recht=B.vm[B.w(k.i+10)]>40&&!B.bo[B.w(k.i+6)],it=k.item;if(it==='ballon'?v:it==='toeter'?n:it==='zeep'?ac:it.startsWith('nitro')?recht:it==='drone'?k.plek>1:true)gebruik(k);else k.itemT=.4;if(k.itemT<-12)gebruik(k);}}}
// dichtstbijzijnde straat, ook ver van de racebaan
function naarWeg(k){if(!race.vrij){terugOpBaan(k);return;}let b=null,m=1e9;const i0=round(k.x/64+4),j0=round(k.z/64+4);for(let i=i0-6;i<=i0+6;i++)for(let j=j0-6;j<=j0+6;j++){if(![0,1,2,3].some(d=>LAND.magR(i,j,d)))continue;const x=X(i),z=X(j),d=hypot(x-k.x,z-k.z);if(d<m&&grond(x,z,0)>LAND.ZEE+.3){m=d;b=[x,z,[0,1,2,3].find(d=>LAND.magR(i,j,d))];}}
  if(!b){terugOpBaan(k);return;}const cp=k.cp;k.zet({x:b[0],z:b[1],h:[PI,PI/2,0,-PI/2][b[2]],i:0});k.cp=cp;k.drift=0;k.v=k.vx=k.vz=0;}
function terugOpBaan(k){if(k.ik&&k.mist){k.i=B.w(round((k.cp+.95)*B.N/10));k.lat=0;}const p=pt(k.i,klem(k.lat,-3,3));k.zet(p);k.drift=0;k.v=k.vx=k.vz=0;k.glad=W.tijd+1.5;}

// ── De race ──
const race={fase:'menu',t:0,pot:0,beker:null,uit:[]};let schok=0;
const tijdT=t=>{const m=floor(t/60),s=t-m*60;return m+':'+(s<10?'0':'')+s.toFixed(1).replace('.',',');};
function losKarts(){for(const k of karts)k.weg();karts.length=0;dingWeg();}
function maakVeld(){losKarts();const ik=RACERS.find(r=>r.id===bew.wie)||RACERS[0],rest=RACERS.filter(r=>r!==ik),ks=['flits','beer','krab','pijl','flits','ster','krab'];const k=new Kart(ik,bew.kart,bew.kleur||ik.k,true);karts.push(k);rest.forEach((r,i)=>{let kl=r.k;if(kl===k.kleur)kl=ik.k===k.kleur?'#f2f0ea':ik.k;const q=new Kart(r,ks[i],kl,false);q.kracht=1.012-i*.013+tussen(-.012,.012);karts.push(q);});}
function startRace(vrij){race.vrij=!!vrij;maakBaan(race.beker?race.beker.n:bew.baan);W.klok=B.D.klok;if(!karts.length||karts[0].menu||race.nieuw!==false)maakVeld();const rij=karts.slice(1).sort(()=>random()-.5),pl=race.beker&&race.beker.n?4:5;rij.splice(pl,0,karts[0]);rij.forEach((k,i)=>{k.leeg();k.ronde=-1;k.zet(startPlek(i));k.plek=i+1;});
  Object.assign(race,{fase:'vlucht',t:0,pot:0,uit:[],tel:4,ronden:B.D.ronden,laatst:0});podiumWeg();spatT=0;publiekLeeg();document.body.classList.toggle('vrij',race.vrij);if(vrij){race.fase='vrij';karts.slice(1).forEach((k,i)=>k.zet(pt(round((i+1)*B.N/8),0)));}W.begonnen=true;W.bezig=true;G.rijdt=true;for(const l of ['menu','uitslag','pauze'])$(l).classList.remove('aan');$('hud').classList.add('aan');document.body.classList.add('race');LIED.bpm=126;roep(vrij?'Vrij rijden':B.D.naam,vrij?'De hele stad is van jou':B.D.info);camV=0;camY=karts[0].y;camH=karts[0].h;losAlles();padSchoon();$('teller').textContent='';}
function volgorde(){const l=[...karts].sort((a,b)=>(a.klaar&&b.klaar?a.klaar-b.klaar:a.klaar?-1:b.klaar?1:b.weg0-a.weg0));l.forEach((k,i)=>k.plek=i+1);return l;}
let camH=0,camV=0,camY=0;
function stap(dt){W.tijd+=dt;const ik=karts[0],f=race.fase;race.t+=dt;lees();
  if(f==='vlucht'){if(race.t>4.2){race.fase='tel';race.t=0;race.n=4;}}
  if(race.fase==='tel'){const n=3-floor(race.t/1);if(n<race.n){race.n=n;if(n>0){teller(n);G.toon(440,.22,.22,'square');}else{teller('START!');G.toon(880,.6,.24,'square');}B.lamp.forEach((l,i)=>l.material.color.set(n<=0?'#23e06a':i<4-n?'#ff2a1f':'#2a0a08'));}if(inv.gas>.3){if(!race.gasT)race.gasT=race.t;}else race.gasT=0;if(n<=0){race.fase='race';race.t=0;if(race.gasT&&race.gasT>2.15&&race.gasT<2.8){ik.turbo(1.3);roep('Raketstart!','');}race.gasT=0;for(const k of karts)if(!k.ik&&random()<.35)k.turbo(tussen(.3,.8));}}
  const rijdt=race.fase==='race'||race.fase==='klaar'||race.fase==='podium'||race.fase==='vrij';
  if(rijdt){if(!ik.klaar){Object.assign(ik.in,{st:inv.st,gas:inv.gas,rem:inv.rem,drift:inv.drift});if(inv.item){gebruik(ik);}ik.ai.on=false;}else{denk(ik,dt);ik.in.gas*=.75;ik.ai.on=true;ik.ai.f=.8;}inv.item=false;
    for(const k of karts){if(!k.ik)denk(k,dt);k.tijd+=k.klaar?0:dt;const r0=k.ronde;k.tik(dt);if(race.fase!=='vrij'&&!k.klaar&&k.ronde>k.top){k.top=k.ronde;if(k.ronde>0){const rt=k.tijd-k.rTijd;k.rTijd=k.tijd;if(!k.best||rt<k.best)k.best=rt;}if(k.ronde>=race.ronden)finish(k);else if(k.ik&&k.ronde>0){roep(k.ronde===race.ronden-1?'Laatste ronde!':'Ronde '+(k.ronde+1),'');G.feest();if(k.ronde===race.ronden-1)LIED.bpm=146;}}}
    botsKarts();pakTik(dt);dingTik(dt);const F=$('fout');if(race.fase==='race'&&!ik.klaar){const kop=cos(hoekV(ik.h,Math.atan2(B.tx[ik.i],B.tz[ik.i])));ik.fout=ik.af<2&&kop<-.4&&ik.v>4&&ik.spin<=0?ik.fout+dt:0;const m=ik.fout>1.2?'Verkeerde kant op!':ik.mist&&ik.af<9&&floor(ik.i/B.N*10)!==(ik.cp+9)%10?'Stuk gemist: volg de pijl':'';F.textContent=m||F.textContent;F.classList.toggle('aan',!!m);wijs(ik,!!m||ik.af>4||ik.mist);}else wijs(ik,false);}
  else{for(const k of karts)k.in.st=0;pakTik(0);}
  volgorde();deelTik(dt);lodTik(dt);publiekTik(dt);G.motor(ik.v*1.25+(race.fase==='tel'?6+inv.gas*18:0),max(inv.gas,ik.boost>0?1:0));if(ik.drift&&(G.dT||0)<W.tijd){G.dT=W.tijd+.12;G.sis(.16,.07,3200,'bandpass');}
  sp.x=ik.x;sp.z=ik.z;sp.y=ik.y;sp.h=ik.h;
  if(race.fase==='klaar'&&race.t>3.4)naarPodium();if(race.fase==='podium')podiumTik(dt);}
// pijl boven je kart naar het volgende stuk van de baan
const wijsM=new THREE.Mesh((()=>{const s=new THREE.Shape();s.moveTo(0,.8);s.lineTo(.55,0);s.lineTo(.2,0);s.lineTo(.2,-.7);s.lineTo(-.2,-.7);s.lineTo(-.2,0);s.lineTo(-.55,0);const g=new THREE.ExtrudeGeometry(s,{depth:.14,bevelEnabled:true,bevelSize:.03,bevelThickness:.03,bevelSegments:2});g.rotateX(PI/2);return g;})(),new THREE.MeshStandardMaterial({color:'#ffc62b',emissive:'#ff8a1f',emissiveIntensity:.5,roughness:.4}));const wijsO=new THREE.Group();wijsO.rotation.order='YXZ';wijsO.add(wijsM);wijsM.visible=false;S.add(wijsO);
function wijs(k,aan){wijsM.visible=aan;if(!aan)return;const q=k.mist?pt(((k.cp+1.1)%10)/10*B.N,0):pt((k.s+8)%B.N,0);wijsO.position.set(k.x+sin(camH)*1.5,k.y+2.35+sin(W.tijd*5)*.06,k.z+cos(camH)*1.5);wijsO.rotation.set(-.75,camH,0);wijsO.scale.setScalar(.62);wijsM.rotation.y=Math.atan2(q.x-k.x,q.z-k.z)-camH;}
function finish(k){k.klaar=race.uit.length+1;race.uit.push(k);if(!k.ik)return;race.fase='klaar';race.t=0;const p=k.klaar;roep(p===1?'Gewonnen!':p+'e plaats',tijdT(k.tijd));G.feest();LIED.bpm=112;tril(1,400);for(let i=0;i<120;i++)stof(k.x+tussen(-6,6),k.y+tussen(2,6),k.z+tussen(-6,6),kies(['#ff4f7b','#ffd23f','#37d6a4','#2fb4ff','#fff']),tussen(1,2.4),3,.55);k.geb=2;k.gebT=3;$('fout').classList.remove('aan');}
const PUNT=[10,8,6,5,4,3,2,1];
// ── Podium ──
let podium=null;function podiumWeg(){if(podium){S.remove(podium.o);podium.o.traverse(m=>{if(m.isMesh&&!m.isSkinnedMesh&&m.geometry!==bekerG)m.geometry.dispose();});for(const p of podium.p)p.weg();podium=null;for(const k of karts)k.o.visible=true;}}
const bekerG=(()=>{const b=new Bouw();b.vorm(new THREE.LatheGeometry([[0,0],[.16,0],[.16,.05],[.05,.1],[.045,.2],[.1,.25],[.2,.36],[.23,.55],[.21,.55],[.17,.38],[0,.3]].map(q=>new THREE.Vector2(...q)),28),null,'#f1bb31');for(const e of [-1,1])b.vorm(new THREE.TorusGeometry(.09,.02,8,18,PI),mat(e*.21,.44,0,0,0,-e*PI/2),'#f1bb31');b.blok(0,-.04,0,.34,.1,.34,'#26282d');return b.klaar();})();
function naarPodium(){const ik=karts[0];
  // wie nog rijdt krijgt een geschatte tijd
  for(const k of volgorde())if(!k.klaar){k.tijd+=(race.ronden*B.N-k.weg0)*B.st/(k.S.top*.86);k.klaar=race.uit.length+1;race.uit.push(k);}
  race.fase='podium';race.t=0;const o=new THREE.Group(),q=pt(6,0);o.position.set(q.x,grond(q.x,q.z,0),q.z);o.rotation.y=q.h+PI;const b=new Bouw();[[0,1.05],[1.5,.7],[-1.5,.45]].forEach(([x,h],i)=>{b.blok(x,h/2,0,1.45,h,1.3,'#f4f2ec').blok(x,h-.06,0,1.5,.12,1.36,'#ff8a1f');});b.blok(0,.02,.2,7,.04,4,'#8d1f1a');const m=new THREE.Mesh(b.klaar(),MAT);m.castShadow=m.receiveShadow=true;o.add(m);
  [[0,1.05,'1','#f1bb31'],[1.5,.7,'2','#b9bfc6'],[-1.5,.45,'3','#c07a42']].forEach(([x,h,t,k])=>{const c=new THREE.Mesh(new THREE.PlaneGeometry(.4,.4),nummer(t,k));c.position.set(x,h*.45,.66);o.add(c);});
  const P=race.uit.slice(0,3).map((k,i)=>{const p=maakPop({...k.r.t},true);p.o.position.set([0,1.5,-1.5][i],[1.05,.7,.45][i],0);o.add(p.o);p.dans='dans';p.dansT=W.tijd-i*1.3;return p;});if(P[0]){const c=new THREE.Mesh(bekerG,LAK);c.position.set(0,.55,1.5);const z=new Bouw();z.blok(0,.25,1.5,.5,.5,.45,'#26282d');o.add(new THREE.Mesh(z.klaar(),MAT),c);}
  S.add(o);podium={o,p:P,h:q.h};for(const k of karts){k.o.visible=false;k.v=0;}toonUitslag();$('hud').classList.remove('aan');document.body.classList.remove('race');G.rijdt=false;G.motor(0,0);}
function podiumTik(dt){for(const p of podium.p)loopPop(p,0,0,false,false);const o=podium.o.position;if(random()<dt*22)stof(o.x+tussen(-3,3),o.y+4.5,o.z+tussen(-3,3),kies(['#ff4f7b','#ffd23f','#37d6a4','#2fb4ff','#fff']),2,1,.5);}
function toonUitslag(){const ik=karts[0],p=ik.klaar,prijs=[200,140,100,80,60,45,35,25][p-1]+race.pot,D=B.D,bk=race.beker;bew.geld+=prijs;const oud=bew.best[D.id];if(ik.best&&(!oud||ik.best<oud))bew.best[D.id]=round(ik.best*100)/100;
  if(bk)race.uit.forEach((k,i)=>bk.punt[k.r.id]=(bk.punt[k.r.id]||0)+PUNT[i]);const eind=bk&&bk.n===BANEN.length-1,l=$('lijst');l.textContent='';const rij=bk?[...race.uit].sort((a,b)=>bk.punt[b.r.id]-bk.punt[a.r.id]):race.uit;
  rij.forEach((k,i)=>{const r=document.createElement('li'),n=document.createElement('b'),s=document.createElement('span'),c=document.createElement('i');c.style.background=k.kleur;n.textContent=k.naam;s.textContent=bk?bk.punt[k.r.id]+' punten':tijdT(k.tijd);r.append(String(i+1),c,n,s);if(k.ik)r.className='ik';l.append(r);});
  let t=p===1?'Je bent eerste!':'Je bent '+p+'e geworden';if(eind){const w=rij.indexOf(ik)+1;t=w===1?'De beker is van jou!':'Je bent '+w+'e in de beker';if(w<=3){const h=bew.bekers[bew.niveau];if(!h||w<h)bew.bekers[bew.niveau]=w;bew.geld+=[600,350,200][w-1];}
    // op het podium staan nu de beste drie van de hele beker
    podium.p.forEach(x=>x.weg());podium.p=rij.slice(0,3).map((k,i)=>{const q=maakPop({...k.r.t},true);q.o.position.set([0,1.5,-1.5][i],[1.05,.7,.45][i],0);podium.o.add(q.o);q.dans='dans';q.dansT=W.tijd-i*1.3;return q;});}
  $('uitslagKop').textContent=t;$('uitslagInfo').textContent=(bk?`Race ${bk.n+1} van ${BANEN.length}: ${D.naam}. `:D.naam+'. ')+'Snelste ronde '+tijdT(ik.best||0)+'. Je krijgt € '+prijs+(eind&&rij.indexOf(ik)<3?' en € '+[600,350,200][rij.indexOf(ik)]+' extra':'')+'.';$('kNog').textContent=bk?(eind?'Nieuwe beker':'Volgende race'):'Nog een keer';bewaar();$('uitslag').classList.add('aan');$('kNog').focus({preventScroll:true});}
$('kNog').onclick=()=>{G.start();const b=race.beker;race.nieuw=true;if(b){if(b.n<BANEN.length-1){b.n++;race.nieuw=false;}else race.beker={n:0,punt:{}};}startRace();race.nieuw=true;};
$('kNaarMenu').onclick=$('kStop').onclick=()=>naarMenu();
function naarMenu(){if(race.vrij&&race.pot){bew.geld+=race.pot;race.pot=0;bewaar();}race.vrij=false;wijsM.visible=false;document.body.classList.remove('vrij');race.beker=null;race.fase='menu';W.bezig=false;G.rijdt=false;G.motor(0,0);podiumWeg();for(const l of ['uitslag','pauze'])$(l).classList.remove('aan');$('hud').classList.remove('aan');document.body.classList.remove('race');$('menu').classList.add('aan');LIED.bpm=112;menuKart();menuTekst();$('kStart').focus({preventScroll:true});}

// ── Publiek ──
const pub=[];function publiekLeeg(){for(const p of pub)p.s=-1;}
function publiekTik(dt){const n=TEL?4:9;if(pub.length<n&&W.tijd>.2&&(pub.t=(pub.t||0)-dt)<=0){pub.t=.25;const p=maakPop({...BURGER(),licht:1});p.m.castShadow=!TEL;S.add(p.o);p.o.visible=false;pub.push({p,s:-1});}
  const ik=karts[0];for(const q of pub){const P=q.s>=0?B.publiek[q.s]:null;let r=P?((P.i-ik.i)%B.N+B.N*1.5)%B.N-B.N/2:-99;if(!P||r<-7||r>62||q.b!==B){let b=-1;for(let k=0;k<B.publiek.length;k++){const c=B.publiek[k],d=((c.i-ik.i)%B.N+B.N*1.5)%B.N-B.N/2;if(d<(q.b===B?14:-3)||d>58||pub.some(o=>o!==q&&o.s===k&&o.b===B))continue;b=k;break;}q.s=b;q.b=B;q.p.o.visible=b>=0;if(b>=0){const c=B.publiek[b];q.p.o.position.set(c.x,grond(c.x,c.z,0),c.z);q.p.o.rotation.y=c.h;q.p.dans='dans';q.p.dansT=W.tijd-random()*6;q.p.lt=0;}}
    if(q.p.o.visible){const o=q.p.o.position;for(const c of karts){const dx=o.x-c.x,dz=o.z-c.z,l=hypot(dx,dz)||.1;if(l<2.6&&c.v>1){const m={x:o.x+dx/l*(2.7-l),z:o.z+dz/l*(2.7-l)};W.duw(m,.4,.2);o.x=m.x;o.z=m.z;q.hop=.45;}}q.hop=max(0,(q.hop||0)-dt);o.y=grond(o.x,o.z,0)+sin(q.hop/.45*PI)*.6;loopPop(q.p,0,0,false,false);}}}

// ── Camera ──
// schuif het beeld zo dat de kart midden in het vrije stuk naast het menu staat
function opzij(id){const l=$(id).firstElementChild.getBoundingClientRect().left||innerWidth;cam.rotateY(-Math.atan((1-l/innerWidth)*Math.tan(cam.fov*PI/360)*cam.aspect));}
function camera(dt){const ik=karts[0],T=W.tijd,smal=innerWidth<innerHeight;if(!ik)return;let fov=smal?68:58;schok=max(0,schok-dt);
  if(race.fase==='menu'){const t=T*.35,D=smal?5.6:innerHeight<560?6.2:5,x=ik.x,z=ik.z,h=ik.h+.75+sin(t)*.7;cam.position.set(x+sin(h)*D,ik.y+1.55,z+cos(h)*D);kijkP.set(x,ik.y+(smal?-.15:.75),z);cam.fov=smal?52:42;cam.updateProjectionMatrix();cam.lookAt(kijkP);if(!smal)opzij('menu');W.lucht.position.copy(cam.position);return;}
  if(race.fase==='podium'){const a=podium.h+PI+sin(T*.25)*.45,o=podium.o.position,D=smal?6.6:5.9;cam.position.set(o.x+sin(a)*D,o.y+1.7,o.z+cos(a)*D);kijkP.set(o.x,o.y+(smal?.6:1.45),o.z);cam.fov=smal?58:46;cam.updateProjectionMatrix();cam.lookAt(kijkP);if(!smal)opzij('uitslag');W.lucht.position.copy(cam.position);return;}
  if(race.fase==='vlucht'){const u=race.t/4.2,k=u*u*(3-2*u),p=pt(mix(34,-2,k),mix(2.5,0,k));const a=ik.h+PI*(1-k)*.0;cam.position.set(mix(p.x,ik.x-sin(a)*4.9,k),ik.y+mix(9,2.2,k),mix(p.z,ik.z-cos(a)*4.9,k));kijkP.set(ik.x+sin(ik.h)*mix(-6,4,k),ik.y+1,ik.z+cos(ik.h)*mix(-6,4,k));cam.fov=fov;cam.updateProjectionMatrix();cam.lookAt(kijkP);camH=ik.h;camV=0;camY=ik.y;W.lucht.position.copy(cam.position);return;}
  const om=inv.om?PI:0,vd=Math.atan2(ik.vx,ik.vz),doel=ik.v>5&&ik.spin<=0?ik.h+hoekV(ik.h,vd)*.35:ik.h;camH+=hoekV(camH,doel)*(1-Math.exp(-(ik.spin>0?2:6.5)*dt));camV=naar(camV,ik.boost>0?1:0,ik.boost>0?7:2.5,dt);camY=naar(camY,ik.y,ik.lucht?5:12,dt);
  let D=(smal?5.9:4.75)+camV*.7,a=camH+om,hg=smal?2.65:2.15;if(race.fase==='klaar'){a=camH+race.t*.9+PI*.15;D=4.6;hg=1.6;}
  let cx=ik.x-sin(a)*D,cz=ik.z-cos(a)*D;for(let q=1;q<=10;q++){const t=q/10,x=ik.x-sin(a)*D*t,z=ik.z-cos(a)*D*t;if(W.inMuur(x,camY+1+(hg-1)*t,z)){const u=max(.35,t-.14);cx=ik.x-sin(a)*D*u;cz=ik.z-cos(a)*D*u;break;}}
  cam.position.set(cx,max(camY+hg,grond(cx,cz,camY)+.7),cz);if(schok>0){cam.position.x+=tussen(-1,1)*schok*.22;cam.position.y+=tussen(-1,1)*schok*.18;}kijkP.set(ik.x+sin(a)*3.2,camY+(race.fase==='klaar'?.9:1.12),ik.z+cos(a)*3.2);if(race.fase==='klaar')kijkP.set(ik.x,ik.y+.9,ik.z);
  fov+=camV*13+klem(ik.v/27,0,1)*5;if(abs(cam.fov-fov)>.05){cam.fov=fov;cam.updateProjectionMatrix();}cam.lookAt(kijkP);if(ik.drift&&race.fase==='race')cam.rotateZ(ik.drift*.025);W.lucht.position.copy(cam.position);}

// ── Teksten en kaartje ──
let roepT=0;function roep(a,b){const r=$('roep');r.textContent=a;if(b){const s=document.createElement('small');s.textContent=b;r.append(s);}r.style.opacity=1;roepT=2.2;}
function teller(t){const e=$('teller');e.textContent=t;e.classList.remove('pop');void e.offsetWidth;e.classList.add('pop');if(t==='START!')setTimeout(()=>{if(e.textContent==='START!')e.textContent='';},900);}
const lijnen={};function kaartPad(D){if(lijnen[D.id])return lijnen[D.id];const L=B&&B.D===D?B:maakLijn(D),x0=min(...L.x),x1=max(...L.x),z0=min(...L.z),z1=max(...L.z),s=1/max(x1-x0,z1-z0);return lijnen[D.id]={L,f:(x,z)=>[.5+(x-(x0+x1)/2)*s,.5+(z-(z0+z1)/2)*s]};}
function tekenLijn(c,D,dik){const g=c.getContext('2d'),w=c.width,K=kaartPad(D),m=w*.14,q=(x,z)=>K.f(x,z).map(v=>m+v*(w-2*m));g.clearRect(0,0,w,w);for(const [b,k] of [[dik+6,'#0c0d10'],[dik,'#f3f1ea']]){g.strokeStyle=k;g.lineWidth=b;g.lineJoin='round';g.beginPath();K.L.x.forEach((x,i)=>g[i?'lineTo':'moveTo'](...q(x,K.L.z[i])));g.closePath();g.stroke();}const [a,b]=q(K.L.x[0],K.L.z[0]);g.save();g.translate(a,b);g.rotate(Math.atan2(K.L.tz[0],K.L.tx[0]));for(let i=0;i<4;i++)for(let j=0;j<2;j++){g.fillStyle=(i+j)%2?'#fff':'#ff8a1f';g.fillRect(-5+j*5,-dik*.9+i*dik*.45,5,dik*.45);}g.restore();return q;}
let mini=null,mQ=null;function tekenKaartje(){mini=mini||document.createElement('canvas');mini.width=mini.height=240;mQ=tekenLijn(mini,B.D,13);}
let eiland=null;function stadKaart(g){eiland=eiland||LAND.tekenKaart();const k=karts[0],s=.42,E=s/LAND.KM;g.save();g.beginPath();g.arc(120,120,114,0,7);g.fillStyle='#1a4459';g.fill();g.clip();g.translate(120,120);g.rotate(camH+PI);g.drawImage(eiland,(LAND.X(LAND.A0)-k.x)*s,(LAND.X(LAND.B0)-k.z)*s,eiland.width*E,eiland.height*E);if(max(abs(k.x),abs(k.z))<620){g.fillStyle='#8b8f94';g.fillRect((-302-k.x)*s,(-302-k.z)*s,604*s,604*s);g.fillStyle='#33373c';for(let a=0;a<8;a++)for(let b=0;b<8;b++)g.fillRect((X(a)+9-k.x)*s,(X(b)+9-k.z)*s,46*s,46*s);}for(const c of karts)if(!c.ik){g.fillStyle=c.kleur;g.beginPath();g.arc((c.x-k.x)*s,(c.z-k.z)*s,6,0,7);g.fill();}g.restore();g.save();g.translate(120,120);g.rotate(camH-k.h);g.fillStyle='#fff';g.strokeStyle='#0c0d10';g.lineWidth=4;g.beginPath();g.moveTo(0,-15);g.lineTo(11,12);g.lineTo(0,6);g.lineTo(-11,12);g.closePath();g.stroke();g.fill();g.restore();g.strokeStyle='#f3f1ea';g.lineWidth=5;g.beginPath();g.arc(120,120,114,0,7);g.stroke();}
let oud={};const zetT=(id,v)=>{if(oud[id]!==v){oud[id]=v;$(id).textContent=v;}},zetH=(id,v)=>{if(oud[id]!==v){oud[id]=v;$(id).innerHTML=v;}};
function hud(dt){const k=karts[0];zetH('plek',k.plek+'<small>e</small>');zetT('ronde',race.vrij?'Vrij rijden':'Ronde '+klem(k.ronde+1,1,race.ronden)+' van '+race.ronden);zetT('tijd',tijdT(k.tijd));zetT('munt','€ '+race.pot);zetT('snel',round(abs(k.v)*3.6)+' km/u');
  const it=k.rol>0?Object.keys(ITEM)[floor(W.tijd*12)%7]:k.item;zetH('vak',it?icoon(it)+(k.item==='nitro3'?'<b>'+k.n+'</b>':''):'');$('vak').className=k.rol>0?'rol':k.item?'vol':'';zetT('vakNaam',k.rol>0||!k.item?'':ITEM[k.item].naam);
  const q=k.trap(),f=k.drift?klem(k.lading/2.5,0,1):0;$('drift').style.opacity=k.drift?1:0;$('drift').firstElementChild.style.cssText=`width:${f*100}%;background:${['#e8e6e0','#48b8ff','#ff9a2e','#c56bff'][q]}`;
  if(roepT>0&&(roepT-=dt)<=0)$('roep').style.opacity=0;spatT=max(0,spatT-dt);$('spat').style.opacity=min(1,spatT*.6);
  const g=$('mini').getContext('2d');g.clearRect(0,0,240,240);if(race.vrij)return stadKaart(g);g.drawImage(mini,0,0);for(const c of [...karts].reverse()){const [x,z]=mQ(c.x,c.z),r=c.ik?11:8;g.fillStyle=c.ik?'#fff':'#0c0d10';g.beginPath();g.arc(x,z,r+3,0,7);g.fill();g.fillStyle=c.kleur;g.beginPath();g.arc(x,z,r,0,7);g.fill();}}

// ── Startscherm ──
function menuKart(){maakBaan(bew.baan);W.klok=B.D.klok;losKarts();const r=RACERS.find(q=>q.id===bew.wie)||RACERS[0],k=new Kart(r,KARTS[bew.kart]?bew.kart:'flits',bew.kleur||r.k,true);k.menu=true;k.zet(pt(3,0));karts.push(k);publiekLeeg();sp.x=k.x;sp.z=k.z;sp.y=k.y;W.begonnen=true;for(const l of B.lamp)l.material.color.set('#2a0a08');}
const RIJEN={racer:{l:RACERS.map(r=>r.id),get:()=>bew.wie,zet:v=>bew.wie=v,naam:v=>RACERS.find(r=>r.id===v).naam},kart:{l:Object.keys(KARTS),get:()=>bew.kart,zet:v=>bew.kart=v,naam:v=>KARTS[v].naam},kleur:{l:KLEUREN,get:()=>bew.kleur,zet:v=>bew.kleur=v,naam:v=>KNAAM[v]},baan:{l:BANEN.map((_,i)=>i),get:()=>bew.baan,zet:v=>bew.baan=v,naam:v=>BANEN[v].naam},niveau:{l:[0,1,2],get:()=>bew.niveau,zet:v=>bew.niveau=v,naam:v=>NIVEAU[v].naam}};
for(const n in RIJEN){const Q=RIJEN[n],e=document.querySelector(`[data-rij=${n}]`),[a,b]=e.querySelectorAll('button');const st=d=>{const i=max(0,Q.l.indexOf(Q.get()));Q.zet(Q.l[(i+d+Q.l.length)%Q.l.length]);G.start();G.toon(600,.05,.08,'square');if(n!=='niveau')menuKart();menuTekst();bewaar();};a.onclick=()=>st(-1);b.onclick=()=>st(1);}
const heeft=k=>!KARTS[k].prijs||bew.heb[k];
function menuTekst(){for(const n in RIJEN)document.querySelector(`[data-rij=${n}] b`).textContent=RIJEN[n].naam(RIJEN[n].get());const K=KARTS[bew.kart],D=BANEN[bew.baan],b=(n,v)=>{$(n).style.width=round(klem(v,.08,1)*100)+'%';};b('sTop',(K.top-24)/2.6);b('sTrek',(K.trek-11)/7);b('sStuur',(K.stuur-.8)/.4);$('kartInfo').textContent=K.info;
  $('baanInfo').textContent=D.info+'. '+D.ronden+' ronden.'+(bew.best[D.id]?' Jouw snelste ronde: '+tijdT(bew.best[D.id])+'.':'');tekenLijn($('baanKaart'),D,9);$('geld').textContent='€ '+bew.geld;const h=heeft(bew.kart),kan=bew.geld>=K.prijs;$('kStart').textContent=h?'Race!':kan?'Koop deze kart voor € '+K.prijs:'Deze kart kost € '+K.prijs;$('kStart').disabled=!h&&!kan;$('kBeker').disabled=$('kVrij').disabled=!h;$('kBeker').textContent='Beker: 4 races'+(bew.bekers[bew.niveau]?' ('+bew.bekers[bew.niveau]+'e)':'');
  $('kMuziek').textContent=bew.muziek?'Muziek aan':'Muziek uit';$('kGeluid').textContent=bew.geluid?'Geluid aan':'Geluid uit';}
$('kStart').onclick=()=>{G.start();if(!heeft(bew.kart)){const p=KARTS[bew.kart].prijs;if(bew.geld<p)return;bew.geld-=p;bew.heb[bew.kart]=1;bewaar();G.feest();menuTekst();return;}race.beker=null;race.nieuw=true;startRace();};
$('kVrij').onclick=()=>{G.start();race.beker=null;race.nieuw=true;startRace(true);};
$('kBeker').onclick=()=>{G.start();race.beker={n:0,punt:{}};race.nieuw=true;startRace();};
$('kMuziek').onclick=()=>{bew.muziek=!bew.muziek;G.start();bewaar();menuTekst();};$('kGeluid').onclick=()=>{bew.geluid=!bew.geluid;G.start();G.dempen();bewaar();menuTekst();};
$('kUitleg').onclick=()=>{$('menu').classList.remove('aan');$('uitleg').classList.add('aan');$('uitlegDicht').focus();};$('uitlegDicht').onclick=()=>{$('uitleg').classList.remove('aan');$('menu').classList.add('aan');};
$('spullen').innerHTML=[['nitro','Nitro: even keihard vooruit'],['nitro3','Drie keer nitro'],['ballon','Waterballon: gooi hem naar voren'],['drone','Verfdrone: zoekt de racer voor je'],['zeep','Zeepplas: leg hem achter je neer'],['schild','Schild: niemand kan je raken'],['toeter','Megatoeter: iedereen dichtbij schrikt']].map(([k,t])=>`<li>${icoon(k)}<span>${t}</span></li>`).join('');
function pauze(){if(!W.bezig||race.fase==='podium')return;W.bezig=false;G.motor(0,0);losAlles();$('pauze').classList.add('aan');$('kVerder').focus({preventScroll:true});}
$('kPauze').onclick=pauze;$('kVerder').onclick=()=>{$('pauze').classList.remove('aan');W.bezig=true;G.start();padSchoon();};$('kOpnieuw').onclick=()=>{if(race.beker)race.nieuw=false;startRace(race.vrij);race.nieuw=true;};

// ── Slot met code ──
let getypt='';function slotTik(k){if(k==='⌫')getypt=getypt.slice(0,-1);else if(getypt.length<4)getypt+=k;$('slotFout').textContent='';[...$('stippen').children].forEach((s,i)=>s.classList.toggle('vol',i<getypt.length));
  if(getypt.length===4){if(getypt===W.CODE){$('slot').classList.remove('aan');G.start();menuTekst();$('menu').classList.add('aan');$('kStart').focus({preventScroll:true});}else{$('slotFout').textContent='Verkeerde code. Probeer het nog eens.';getypt='';setTimeout(()=>[...$('stippen').children].forEach(s=>s.classList.remove('vol')),250);}}}
for(const k of ['1','2','3','4','5','6','7','8','9','','0','⌫']){const b=document.createElement(k?'button':'span');if(k){b.textContent=k;if(k==='⌫')b.setAttribute('aria-label','Wissen');b.onclick=()=>slotTik(k);}$('toetsen').append(b);}


// ── Besturen ──
const inv={st:0,gas:0,rem:0,drift:false,item:false,om:false},toets={},raak={st:0,drift:false,rem:false,aan:false};let stok=null;
const vlam=['arrowup','arrowdown','arrowleft','arrowright',' ','w','a','s','d'],lagen=()=>['uitslag','pauze','uitleg','menu','slot'].map($).find(l=>l.classList.contains('aan'));
addEventListener('keydown',e=>{const k=e.key.toLowerCase();document.body.classList.add('muis');document.body.classList.remove('pad');raak.aan=false;if($('slot').classList.contains('aan')){if(/^\d$/.test(k))slotTik(k);else if(k==='backspace')slotTik('⌫');return;}const laag=lagen();
  if(laag){if(k==='escape'&&laag.id==='pauze')$('kVerder').click();else if(k.startsWith('arrow')){e.preventDefault();G.start();beweeg(laag,k==='arrowright',k==='arrowleft',k==='arrowup',k==='arrowdown');}return;}
  if(vlam.includes(k))e.preventDefault();if(!W.bezig)return;if(!e.repeat){if('ef'.includes(k)||k==='enter'||k==='control'){inv.item=true;e.preventDefault();}if(k==='escape'||k==='p')pauze();if(k==='r'&&(race.fase==='race'||race.fase==='vrij'))naarWeg(karts[0]);if(race.fase==='vlucht'&&(k===' '||k==='enter'))race.t=4.3;}toets[k]=true;});
addEventListener('keyup',e=>{toets[e.key.toLowerCase()]=false;});
function losAlles(){for(const k in toets)toets[k]=false;stok=null;raak.st=0;raak.drift=raak.rem=false;inv.item=false;zetStok();document.querySelectorAll('#knoppen .in').forEach(b=>b.classList.remove('in'));}
addEventListener('blur',losAlles);document.addEventListener('visibilitychange',()=>{if(document.hidden){pauze();G.stil(true);}else G.stil(false);});addEventListener('contextmenu',e=>e.preventDefault());
function zetStok(){const s=$('stok');if(stok){s.style.left=stok.x-70+'px';s.style.top=stok.y-34+'px';s.style.bottom='auto';}else s.style.left=s.style.top=s.style.bottom='';s.firstElementChild.style.transform=`translateX(${raak.st*42}px)`;}
const doek=$('wereld');doek.addEventListener('pointerdown',e=>{if(!W.bezig)return;if(race.fase==='vlucht')race.t=4.3;if(e.pointerType==='mouse')return;document.body.classList.remove('muis','pad');raak.aan=true;try{doek.setPointerCapture(e.pointerId);}catch(_){}if(!stok&&e.clientX<innerWidth*.6){stok={id:e.pointerId,x:e.clientX,y:e.clientY};raak.st=0;zetStok();}});
doek.addEventListener('pointermove',e=>{if(stok&&e.pointerId===stok.id){const d=(e.clientX-stok.x)/48;if(abs(d)>1)stok.x=e.clientX-sign(d)*48;raak.st=klem(d,-1,1);zetStok();}});
const losP=e=>{if(stok&&e.pointerId===stok.id){stok=null;raak.st=0;zetStok();}};doek.addEventListener('pointerup',losP);doek.addEventListener('pointercancel',losP);
function knop(id,neer,op){const b=$(id);b.addEventListener('pointerdown',e=>{e.preventDefault();if(e.pointerType!=='mouse')raak.aan=true;try{b.setPointerCapture(e.pointerId);}catch(_){}b.classList.add('in');neer();});const l=()=>{b.classList.remove('in');if(op)op();};b.addEventListener('pointerup',l);b.addEventListener('pointercancel',l);}
knop('kDrift',()=>raak.drift=true,()=>raak.drift=false);knop('kRem',()=>raak.rem=true,()=>raak.rem=false);knop('kItem',()=>inv.item=true);$('vak').onclick=()=>inv.item=true;
const pad={er:false,st:0,gas:0,rem:0,drift:false,om:false,oud:[],wacht:0};let gpNu=null;function padSchoon(){pad.oud=pad.oud.map(()=>true);}
function tril(k,ms){try{gpNu&&gpNu.vibrationActuator&&gpNu.vibrationActuator.playEffect('dual-rumble',{duration:ms,strongMagnitude:k*.7,weakMagnitude:k});}catch(e){}}
// met pijltjes of een controller door de knoppen lopen
function beweeg(laag,re,li,om,nr){const k=[...laag.querySelectorAll('button')].filter(b=>!b.disabled&&b.offsetParent);let f=k.indexOf(document.activeElement);const rij=f>=0&&k[f].closest('.kies');if(rij&&(re||li)){rij.querySelectorAll('button')[re?1:0].click();return;}
  if(f<0)f=max(0,k.findIndex(b=>b.classList.contains('groot')));else{const a=k[f].getBoundingClientRect(),cx=a.left+a.width/2,cy=a.top+a.height/2;let b=-1,bs=1e9;k.forEach((q,i)=>{if(i===f||rij&&q.closest('.kies')===rij)return;const c=q.getBoundingClientRect(),dx=c.left+c.width/2-cx,dy=c.top+c.height/2-cy,v=re?dx:li?-dx:nr?dy:-dy,z=re||li?abs(dy):abs(dx);if(v<4)return;const sc=v+z*(re||li?2.5:.6);if(sc<bs){bs=sc;b=i;}});if(b>=0)f=b;}k[f].focus();k[f].scrollIntoView({block:'nearest'});}
function padTik(dt){let g=null;try{g=[...navigator.getGamepads()].find(q=>q&&q.connected);}catch(e){}gpNu=g;if(!g){if(pad.er){Object.assign(pad,{er:false,st:0,gas:0,rem:0,drift:false,om:false,oud:[]});document.body.classList.remove('pad');pauze();}return;}
  const w=i=>g.buttons[i]?g.buttons[i].value||(g.buttons[i].pressed?1:0):0,nu=g.buttons.map((b,i)=>w(i)>.4),net=i=>!!nu[i]&&!pad.oud[i],dz=v=>abs(v||0)<.14?0:(v-sign(v)*.14)/.86,x=dz(g.axes[0]),y=-dz(g.axes[1]);if(!pad.er){pad.er=true;document.body.classList.add('muis','pad');}
  if(nu.some(Boolean)||abs(x)>.3){document.body.classList.add('muis','pad');raak.aan=false;}const as=abs(x)>.6||abs(y)>.6;pad.wacht-=dt;const s=as&&pad.wacht<=0;if(s)pad.wacht=.26;if(!as)pad.wacht=0;const laag=lagen();
  if(laag){Object.assign(pad,{st:0,gas:0,rem:0,drift:false,om:false});const re=net(15)||s&&x>.6,li=net(14)||s&&x<-.6,om=net(12)||s&&y>.6,nr=net(13)||s&&y<-.6;if(re||li||om||nr)beweeg(laag,re,li,om,nr);else if(net(0)||net(9)){const f=document.activeElement,b=laag.contains(f)&&f.tagName==='BUTTON'&&!f.disabled?f:laag.id==='slot'?null:laag.querySelector('.groot');if(b)b.click();}else if(net(1)&&laag.id!=='menu'&&laag.id!=='slot')(laag.id==='pauze'?$('kVerder'):laag.id==='uitleg'?$('uitlegDicht'):$('kNaarMenu')).click();}
  else if(W.bezig){pad.st=klem(x+w(15)-w(14),-1,1);pad.gas=max(w(0),w(7)>.15&&!nu[5]?0:0);pad.rem=w(1);pad.drift=w(7)>.35||w(5)>.4;pad.om=w(3)>.4;if(net(4)||net(6)||net(2))inv.item=true;if(net(9))pauze();if(race.fase==='vlucht'&&net(0))race.t=4.3;}
  pad.oud=nu;}
function lees(){const t=(a,b)=>toets[a]||toets[b]?1:0;inv.st=klem(t('d','arrowright')-t('a','arrowleft')+pad.st+raak.st,-1,1);inv.rem=max(t('s','arrowdown'),pad.rem,raak.rem?1:0);inv.gas=max(t('w','arrowup'),pad.gas,raak.aan&&!raak.rem&&race.fase!=='tel'?1:0);inv.drift=!!(toets[' ']||toets.shift||pad.drift||raak.drift);inv.om=!!(toets.c||pad.om);}

maakBaan(klem(bew.baan|0,0,3));bew.baan=B.n;menuKart();
return{stap,hud,camera,padTik,race,karts,get baan(){return B;},menuTik(dt){W.tijd+=dt;const k=karts[0];if(k&&k.menu){k.in.st=sin(W.tijd*.9)*.5;k.st=k.in.st;k.beeld(dt,0);pakTik(0);publiekTik(dt);deelTik(dt);lodTik(dt);}},beeld(dt){const cd=race.fase==='tel'?.5:0;if(race.fase!=='podium')for(const k of karts)k.beeld(dt,cd);},
  test:{B:()=>B,inv,toets,raak,denk,startRace,naarPodium,gebruik,geefItem,BANEN,finish,pt,naarMenu,RACERS}};
};
