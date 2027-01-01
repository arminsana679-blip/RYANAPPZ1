// 🌊 Hoogwater: het eiland, de zee, de huizen, de bomen en waar je tegenaan loopt.
const CEL=3,NG=245,HALF=CEL*(NG-1)/2,TOP={x:24,z:-30};
const wr=dobbel(7741),PERM=Array.from({length:512},()=>wr());
const ruisje=(x,z)=>{const i=floor(x),j=floor(z),f=x-i,g=z-j,u=f*f*(3-2*f),v=g*g*(3-2*g),h=(a,b)=>PERM[(a*57+b*131&0x7fffffff)%512];return meng(meng(h(i,j),h(i+1,j),u),meng(h(i,j+1),h(i+1,j+1),u),v);};
const golfR=(x,z)=>{let s=0,a=.5;for(let i=0;i<4;i++){s+=a*ruisje(x,z);x=x*2.03+11;z=z*2.03+7;a*=.5;}return s/.9375;};
const PROFIEL=[[-1,-16],[-.12,-9],[0,-2.2],[.035,.9],[.12,3.4],[.19,9],[.37,13.5],[.47,25],[.61,28.5],[.71,42],[.8,45],[.89,58],[.93,60],[1.2,60.4]];
function ruweHoogte(x,z){const dx=x-TOP.x,dz=z-TOP.z,d=hypot(x,z),top=hypot(dx,dz),hoek=atan2(z,x);let r=meng(top,d,glad(60,260,d));r*=1+.1*sin(hoek*3+1.1)+.07*sin(hoek*5+.4);r+=(golfR(x*.011+40,z*.011+9)-.5)*70*glad(30,110,top);
 const t=1-r/312;let i=0;while(i<PROFIEL.length-2&&PROFIEL[i+1][0]<t)i++;const[a,ya]=PROFIEL[i],[b,yb]=PROFIEL[i+1],u=klem((t-a)/(b-a),0,1),y=meng(ya,yb,u*u*(3-2*u)*.5+u*.5);
 return y+(golfR(x*.035,z*.035)-.5)*5.5*glad(.05,.16,t)*(1-glad(.84,.9,t));}
// plekken met een eigen naam; de grond wordt er vlak gemaakt
const PLEK=[['Vissershaven',-226,92,34],['De Kassen',150,150,38],['Windveld',-60,212,36],['Glasblazerij',-172,-70,34],['Terrasdorp',118,-142,36],['Steengroeve',222,-10,32],['Sterrenwacht',-64,-14,26],['Wierbaai',-10,-262,30],['Lantaarnplein',76,62,28]].map(([naam,x,z,r])=>({naam,x,z,r,y:max(2.2,ruweHoogte(x,z))}));
PLEK.push({naam:'Vuurtoren',x:TOP.x,z:TOP.z,r:20,y:60});
function maakHoogte(x,z){let y=ruweHoogte(x,z);for(const p of PLEK){const d=hypot(x-p.x,z-p.z);if(d<p.r*1.9)y=meng(p.y,y,glad(p.r*.85,p.r*1.9,d));}return y;}
const HG=new Float32Array(NG*NG);for(let j=0;j<NG;j++)for(let i=0;i<NG;i++)HG[j*NG+i]=maakHoogte(i*CEL-HALF,j*CEL-HALF);
function hoogte(x,z){const u=klem((x+HALF)/CEL,0,NG-1.001),v=klem((z+HALF)/CEL,0,NG-1.001),i=u|0,j=v|0,f=u-i,g=v-j,k=j*NG+i,a=HG[k],b=HG[k+1],c=HG[k+NG],d=HG[k+NG+1];return f+g<1?a+(b-a)*f+(c-a)*g:d+(c-d)*(1-f)+(b-d)*(1-g);}
const helling=(x,z)=>hypot(hoogte(x+1.5,z)-hoogte(x-1.5,z),hoogte(x,z+1.5)-hoogte(x,z-1.5))/3;
{const P=new Float32Array(NG*NG*3),W=new Float32Array(NG*NG*3),I=[];for(let j=0;j<NG;j++)for(let i=0;i<NG;i++){const k=j*NG+i,x=i*CEL-HALF,z=j*CEL-HALF,y=HG[k],s=helling(x,z),n=golfR(x*.05+3,z*.05);P.set([x,y,z],k*3);const rots=glad(.55,.95,s+(n-.5)*.4),zand=(1-glad(2.2,4.6,y+(n-.5)*3))*(1-rots*.6);W.set([zand,rots,n],k*3);
  if(i<NG-1&&j<NG-1)I.push(k,k+NG,k+1,k+1,k+NG,k+NG+1);}
 const g=new T3.BufferGeometry();g.setAttribute('position',new T3.BufferAttribute(P,3));g.setAttribute('gew',new T3.BufferAttribute(W,3));g.setIndex(I);g.computeVertexNormals();
 const m=new T3.MeshStandardMaterial({roughness:.95});m.onBeforeCompile=q=>{q.uniforms.korrel=korrelU;q.uniforms.gras=grasU;q.uniforms.zee=zeeU;
  q.vertexShader=q.vertexShader.replace('#include <common>','#include <common>\nattribute vec3 gew;varying vec3 vG,vW;').replace('#include <begin_vertex>','#include <begin_vertex>\nvG=gew;vW=position;');
  q.fragmentShader=q.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vG,vW;uniform sampler2D korrel,gras;uniform float zee;').replace('#include <color_fragment>',`
  vec3 kA=texture2D(korrel,vW.xz*.16).rgb,kB=texture2D(korrel,vW.xz*.021+.3).rgb,kC=texture2D(korrel,vec2(vW.x+vW.z,vW.y*1.6)*.07).rgb;
  vec3 gr=texture2D(gras,vW.xz*.21).rgb*1.9+texture2D(gras,vW.xz*.037).rgb*.9;
  gr*=mix(vec3(.72,1.,.52),vec3(1.34,1.16,.62),smoothstep(.3,.72,vG.z+(kB.r-.5)*.7));
  vec3 za=vec3(.60,.47,.31)*(.72+.45*kA.r+.25*(kB.g-.4)),ro=mix(vec3(.20,.18,.16),vec3(.34,.29,.23),kC.g)*(.35+.8*kC.r+.5*kB.g);
  float wr=smoothstep(.35,.65,vG.y+(kA.g-.45)*.6),wz=smoothstep(.35,.65,vG.x+(kA.r-.45)*.5);
  vec3 kl=mix(mix(gr,za,wz),ro,wr);kl*=mix(.48,1.,smoothstep(zee-.1,zee+1.5,vW.y+kA.r*.5));diffuseColor.rgb=kl;`)
  .replace('#include <normal_fragment_maps>','{float na=smoothstep(60.,4.,length(vViewPosition));normal=normalize(normal+vec3(kA.r-.45,kA.g-.45,0.)*na*.55);}');};
 const t=new T3.Mesh(g,m);t.receiveShadow=true;S.add(t);}

// ── De zee: stijgt tijdens het spel. Ondiep is hij turkoois, langs de kant schuimt hij ──
const zeeMesh=(()=>{const D=new Uint16Array(NG*NG);for(let i=0;i<D.length;i++)D[i]=T3.DataUtils.toHalfFloat(HG[i]);const t=new T3.DataTexture(D,NG,NG,T3.RedFormat,T3.HalfFloatType);t.minFilter=t.magFilter=T3.LinearFilter;t.needsUpdate=true;
 const g=new T3.PlaneGeometry(2600,2600,TEL?60:110,TEL?60:110).rotateX(-PI/2);
 const m=new T3.ShaderMaterial({transparent:true,fog:false,uniforms:{t:tijdU,zee:zeeU,hg:{value:t},korrel:korrelU,zon:{value:ZON},mist:{value:MIST},ver:{value:new T3.Vector2(180,TEL?760:1050)}},
 vertexShader:'varying vec3 w;uniform float t;void main(){vec4 p=modelMatrix*vec4(position,1.);p.y+=sin(p.x*.05+t*.9)*.12+sin(p.z*.07-t*.7)*.1;w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
 fragmentShader:`varying vec3 w;uniform float t,zee;uniform sampler2D hg,korrel;uniform vec3 zon,mist;uniform vec2 ver;
 void main(){vec2 u=w.xz/${(HALF*2+CEL).toFixed(1)}+.5;float h=u.x<0.||u.y<0.||u.x>1.||u.y>1.?-20.:texture2D(hg,u).r,d=zee-h;
 vec3 V=cameraPosition-w;float af=length(V);V/=af;
 vec2 a=texture2D(korrel,w.xz*.031+t*vec2(.011,.006)).rg,b=texture2D(korrel,w.xz*.013-t*vec2(.005,.008)).gr,c=texture2D(korrel,w.xz*.11+t*vec2(-.02,.017)).rg;
 vec2 g=(a+b+c*.6-vec2(1.15))*mix(.5,.13,smoothstep(20.,260.,af));vec3 N=normalize(vec3(g.x,1.,g.y));
 float fr=pow(1.-max(dot(N,V),0.),4.)*.8+.05;vec3 wk=mix(vec3(.10,.55,.52),vec3(.015,.20,.30),smoothstep(.3,9.,d));wk*=.8+.35*max(dot(N,zon),0.);
 vec3 k=mix(wk,mix(mist,vec3(.30,.58,.72),.45),fr);k+=vec3(1.,.9,.7)*pow(max(dot(reflect(-V,N),zon),0.),140.)*1.6;
 float s=a.r+c.g*.7+sin(d*3.2-t*1.3)*.22,sch=smoothstep(1.5,0.,d)*smoothstep(.55,.95,s+smoothstep(.7,0.,d)*.6);k=mix(k,vec3(.95,.98,.96),clamp(sch,0.,1.));
 k=mix(k,mist,smoothstep(ver.x,ver.y,af));gl_FragColor=vec4(k,max(sch,mix(.5,.94,smoothstep(0.,4.,d)+fr*.4)));
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`});const z=new T3.Mesh(g,m);z.frustumCulled=false;z.renderOrder=2;S.add(z);return z;})();

// ── Botsen: alles waar je op staat of tegenaan loopt is een doos of een schuine trap ──
// helling 1: omhoog naar +x, 2: -x, 3: +z, 4: -z
const VAK=12,hok=new Map(),sl=(i,j)=>i*4096+j;
function hokLoop(b,f){for(let i=floor(b.x0/VAK);i<=floor(b.x1/VAK);i++)for(let j=floor(b.z0/VAK);j<=floor(b.z1/VAK);j++)f(sl(i+2000,j+2000));}
function doosBij(x0,x1,y0,y1,z0,z1,extra){const b={x0,x1,y0,y1,z0,z1,h:0,...extra};hokLoop(b,k=>{let l=hok.get(k);if(!l)hok.set(k,l=[]);l.push(b);});return b;}
function doosWeg(b){b.weg=1;hokLoop(b,k=>{const l=hok.get(k),i=l?l.indexOf(b):-1;if(i>=0)l.splice(i,1);});}
const LEEGH=[];const inHok=(x,z)=>hok.get(sl(floor(x/VAK)+2000,floor(z/VAK)+2000))||LEEGH;
const rondom=[];function dozenBij(x,z,r){rondom.length=0;const a=floor((x-r)/VAK),b=floor((x+r)/VAK),c=floor((z-r)/VAK),d=floor((z+r)/VAK);for(let i=a;i<=b;i++)for(let j=c;j<=d;j++){const l=hok.get(sl(i+2000,j+2000));if(l)for(const q of l)if((a===b&&c===d)||!rondom.includes(q))rondom.push(q);}return rondom;}
const trapY=(b,x,z)=>{const u=b.h===1?(x-b.x0)/(b.x1-b.x0):b.h===2?(b.x1-x)/(b.x1-b.x0):b.h===3?(z-b.z0)/(b.z1-b.z0):(b.z1-z)/(b.z1-b.z0);return meng(b.y0,b.y1,klem(u,0,1));};
let grondDing=null;
function grondOnder(x,z,y){let g=hoogte(x,z);grondDing=null;for(const b of dozenBij(x,z,.3)){if(b.boom||x<b.x0-.22||x>b.x1+.22||z<b.z0-.22||z>b.z1+.22)continue;const t=b.h?trapY(b,x,z):b.y1;if(t<=y+(b.h?.9:.55)&&t>g){g=t;grondDing=b;}}return g;}
// een straal door de wereld: geeft afstand en waar hij op stuit
function straal(ox,oy,oz,dx,dy,dz,ver){let best=ver,ding=null;
 for(let t=0,st=1;t<best;t+=st){const y=oy+dy*t-hoogte(ox+dx*t,oz+dz*t);if(y<0){let a=max(0,t-st),b=t;for(let i=0;i<7;i++){const m=(a+b)/2;if(oy+dy*m<hoogte(ox+dx*m,oz+dz*m))b=m;else a=m;}if(b<best){best=b;ding='grond';}break;}st=klem(y*.5,.7,7);if(dy>0&&oy+dy*t>75)break;}
 let i=floor(ox/VAK),j=floor(oz/VAK);const si=dx>0?1:-1,sj=dz>0?1:-1;let ti=dx?((i+(dx>0))*VAK-ox)/dx:1e9,tj=dz?((j+(dz>0))*VAK-oz)/dz:1e9;const di=dx?VAK/abs(dx):1e9,dj=dz?VAK/abs(dz):1e9;
 for(let t=0,n=0;t<best&&n<90;n++){const l=hok.get(sl(i+2000,j+2000));if(l)for(const b of l){let a=0,e=best;
   const as=(o,d,p,q)=>{if(abs(d)<1e-7)return o>=p&&o<=q;let u=(p-o)/d,v=(q-o)/d;if(u>v){const w=u;u=v;v=w;}if(u>a)a=u;if(v<e)e=v;return a<=e;};
   if(!as(ox,dx,b.x0,b.x1)||!as(oz,dz,b.z0,b.z1)||!as(oy,dy,b.y0,b.y1))continue;
   if(b.h){const f=u=>oy+dy*u-trapY(b,ox+dx*u,oz+dz*u),fa=f(a),fe=f(e);if(fa*fe>0)continue;a=meng(a,e,fa/(fa-fe||1));}
   if(a<best&&!(b.boom&&b.om)){best=a;ding=b;}}
  if(ti<tj){t=ti;ti+=di;i+=si;}else{t=tj;tj+=dj;j+=sj;}}
 return{t:best,ding};}

// ── Huizen en bouwsels ──
const H=new Bouw(),GL=new Bouw(),LAMP=new Bouw(),kistPlek=[],grondPlek=[];
const muurK=['#d9cdb4','#c98f6b','#8fa79b','#b9b2a2','#6f8794','#d4b27a'],dakK=['#7a3f2f','#3e4a4e','#5f4a35'];
// doos tekenen én laten botsen; alles in huizen staat recht op de x- en z-as
function blok(x,y,z,w,h,d,k,geenBots){H.doos(x,y,z,w,h,d,k);if(!geenBots)doosBij(x-w/2,x+w/2,y-h/2,y+h/2,z-d/2,z+d/2);}
function trap(x,z,y0,y1,w,len,dir,k){const n=Math.ceil((y1-y0)/.3),x0=dir<3?len/2:w/2,z0=dir<3?w/2:len/2;for(let i=0;i<n;i++){const u=(i+.5)/n-.5,s=dir%2?1:-1,y=y0+(i+1)*(y1-y0)/n;if(dir<3)H.doos(x+u*len*s,y-.16,z,len/n+.02,.34,w,k);else H.doos(x,y-.16,z+u*len*s,w,.34,len/n+.02,k);}doosBij(x-x0,x+x0,y0,y1,z-z0,z+z0,{h:dir});}
function muur(x,z,y,len,h,opX,k,deur,ramen){ // muur langs x (opX) of z, met deur en ramen
 const dik=.26,stuk=(a,b,ya,yb)=>{if(b-a<.05||yb-ya<.05)return;const m=(a+b)/2;opX?blok(x+m,y+(ya+yb)/2,z,b-a,yb-ya,dik,k):blok(x,y+(ya+yb)/2,z+m,dik,yb-ya,b-a,k);};
 const gat=[];if(deur)gat.push([-1.15,1.15,0,2.5]);if(ramen)for(const s of[-1,1]){const m=s*len*.32;if(len>6)gat.push([m-.85,m+.85,1.05,2.3]);}gat.sort((a,b)=>a[0]-b[0]);let a=-len/2;
 for(const g of gat){stuk(a,g[0],0,h);if(g[2]>0){stuk(g[0],g[1],0,g[2]);const m=(g[0]+g[1])/2;opX?H.doos(x+m,y+g[2]-.03,z,g[1]-g[0]+.2,.09,.42,'#efe8d8'):H.doos(x,y+g[2]-.03,z+m,.42,.09,g[1]-g[0]+.2,'#efe8d8');}stuk(g[0],g[1],g[3],h);a=g[1];}stuk(a,len/2,0,h);}
function huis(x,z,w,d,{lagen=1,k=muurK[0],dak=dakK[0],plat=0,y=null,deur=3}={}){
 y=y??max(hoogte(x-w/2,z-d/2),hoogte(x+w/2,z-d/2),hoogte(x-w/2,z+d/2),hoogte(x+w/2,z+d/2),hoogte(x,z))+.12;const L=3.2;blok(x,y-1.5,z,w+.5,3,d+.5,'#8d8577');
 for(let i=0;i<lagen;i++){const b=y+i*L;muur(x,z-d/2,b,w,L,1,k,!i&&deur&1,1);muur(x,z+d/2,b,w,L,1,k,!i&&deur&2,1);muur(x-w/2,z,b,d,L,0,k,0,1);muur(x+w/2,z,b,d,L,0,k,0,1);
  for(const[a,c]of[[-1,-1],[1,-1],[-1,1],[1,1]])H.doos(x+a*w/2,b+L/2,z+c*d/2,.42,L,.42,'#efe8d8');
  const v=b+L;if(i<lagen-1||plat){ // vloer met een gat voor de trap
const q=i%2?1:-1,tx=x+q*(w/2-1.1),gl=d-4.7;blok(tx,v,z-d/2+gl/2,2.2,.2,gl,'#8a6b48');blok(x-q*1.1,v,z,w-2.2,.2,d,'#8a6b48');trap(tx,z+d/2-2.6,b,v+.1,1.7,4.2,4,'#9b7a52');}
  kistPlek.push([x+w*.26,b+(i?.1:0),z+(i%2?-1:1)*d*.28]);if(i===0)grondPlek.push([x-w*.1,b,z-d*.25]);}
 const t=y+lagen*L;if(plat){for(const s of[-1,1]){blok(x,t+.45,z+s*d/2,w+.3,.9,.3,k);blok(x+s*w/2,t+.45,z,.3,.9,d,k);}grondPlek.push([x+1,t+.1,z]);}
 else{const hg=min(w,d)*.36,sh=new T3.Shape([new T3.Vector2(-.5,0),new T3.Vector2(.5,0),new T3.Vector2(0,1)]),e=new T3.ExtrudeGeometry(sh,{depth:1,bevelEnabled:false}).translate(0,0,-.5),lang=d>=w;H.vorm(e,mat(x,t,z,0,lang?0:PI/2,0,(lang?w:d)+1.2,hg,(lang?d:w)+1),dak);doosBij(x-w/2,x+w/2,t,t+hg*.45,z-d/2,z+d/2);doosBij(x-w/2,x+w/2,t-.15,t,z-d/2,z+d/2);}
 return y;}
function lantaarn(x,z,y=hoogte(x,z)){H.buis(x,y+1.7,z,.06,.1,3.4,'#33403f');H.doos(x+.35,y+3.35,z,.8,.07,.07,'#33403f');LAMP.bol(x+.68,y+3.08,z,.19,'#ffcf7a');doosBij(x-.1,x+.1,y,y+3.4,z-.1,z+.1);}
const houtK=['#8b6a45','#a07a4f','#77593a'];function krat(x,z,s=1.3,y=hoogte(x,z)){blok(x,y+s/2,z,s,s,s,houtK[(abs(x*7)|0)%3]);for(const a of[-1,1]){H.doos(x,y+s/2+a*s*.42,z,s*1.06,s*.13,s*1.06,'#5f452c');}}
const [HAV,KAS,WND,GLS,TER,STE,STR,WIE,LAN,VUU]=PLEK;
{// Vissershaven: huisjes en een lange steiger
 const p=HAV;huis(p.x,p.z-16,9,8,{k:muurK[1]});huis(p.x+14,p.z+2,8,9,{k:muurK[2],dak:dakK[1]});huis(p.x+2,p.z+15,10,8,{lagen:2,k:muurK[0]});
 const py=3.1;let x=p.x-14;for(let i=0;i<9;i++){blok(x-i*4,py,p.z,4.05,.25,3.4,houtK[i%3]);for(const s of[-1.5,1.5])H.buis(x-i*4,py-4,p.z+s,.16,.2,9,'#5f452c');}blok(x-34,py,p.z,8,.25,10,houtK[1]);kistPlek.push([x-34,py+.15,p.z+2.5]);krat(x-31.5,p.z-3.4,1.3,py+.12);
 for(const[a,b]of[[-8,-4],[-6,6],[8,-10]])krat(p.x+a,p.z+b);lantaarn(p.x-6,p.z-8);lantaarn(p.x+6,p.z+6);
 for(const[bx,bz]of[[x-16,p.z+5],[x-25,p.z-6]]){H.vorm(new T3.SphereGeometry(1,14,8,0,2*PI,PI/2,PI/2),mat(bx,1.1,bz,0,.2,0,3.2,1.3,1.1),'#b6503a');H.doos(bx+.4,1.5,bz,1.6,1,1.3,'#efe8d8');H.buis(bx-1,2.6,bz,.05,.07,3.4,'#5f452c');}}
{// De Kassen: glazen hallen vol groen
 const p=KAS;for(const[a,b]of[[-16,-10],[2,-10],[-16,14]]){const x=p.x+a,z=p.z+b,y=hoogte(x,z)+.1,w=11,d=17;blok(x,y-1,z,w,2.1,d,'#a59c8a');for(const s of[-1,1]){for(let i=-3;i<=3;i++)H.doos(x+s*w/2,y+1.6,z+i*d/6,.12,3.2,.12,'#e9eee8');GL.doos(x+s*w/2,y+1.6,z,.05,3.2,d,'#bfe9df');doosBij(x+s*w/2-.1,x+s*w/2+.1,y,y+3.2,z-d/2,z+d/2);for(const q of[-1,1]){GL.doos(x+q*3.5,y+1.6,z+s*d/2,4,3.2,.05,'#bfe9df');doosBij(x+q*3.5-2,x+q*3.5+2,y,y+3.2,z+s*d/2-.1,z+s*d/2+.1);}GL.doos(x+s*w*.25,y+4.2,z,.05,w*.56,d,'#bfe9df',0,0,s*1.18);}doosBij(x-w/2,x+w/2,y+3.2,y+3.5,z-d/2,z+d/2);H.doos(x,y+5.25,z,.16,.16,d,'#e9eee8');
  for(const s of[-1,1])for(let i=-2;i<=2;i++){H.doos(x+s*3.2,y+.3,z+i*3,1.6,.6,2.4,'#6b4b30');H.bol(x+s*3.2,y+.85,z+i*3,.7,i%2?'#4f7d3a':'#7c9a3d',1,.7,1.4,8);}doosBij(x-4,x-2.4,y,y+.7,z-7.2,z+7.2);doosBij(x+2.4,x+4,y,y+.7,z-7.2,z+7.2);kistPlek.push([x,y+.1,z+5]);grondPlek.push([x,y+.1,z-4]);}
 huis(p.x+14,p.z+14,9,9,{lagen:2,k:muurK[3],dak:dakK[1]});lantaarn(p.x+2,p.z+4);}
const wieken=[];{const p=WND;for(const[a,b]of[[-18,-8],[4,10],[20,-12]]){const x=p.x+a,z=p.z+b,y=hoogte(x,z);H.buis(x,y+5,z,1.7,3,11,'#e6dfcd',0,0,16);H.kegel(x,y+11.6,z,2.1,2.4,dakK[0],0,0,16);doosBij(x-2.1,x+2.1,y-1,y+12,z-2.1,z+2.1);const b2=new Bouw();for(let i=0;i<4;i++){const h=i*PI/2;b2.vorm(new T3.BoxGeometry(.16,7,.12).translate(0,3.5,0),mat(0,0,0,0,0,h),'#5f452c');b2.vorm(new T3.BoxGeometry(1.3,5.4,.05).translate(.6,4.1,0),mat(0,0,0,0,0,h),'#f0e7d2');}const w=new T3.Mesh(b2.klaar(),MATRUW);w.position.set(x,y+10,z+2.5);w.castShadow=true;S.add(w);wieken.push(w);kistPlek.push([x+3.4,y,z+2]);}
 huis(p.x-4,p.z-16,10,8,{k:muurK[5]});huis(p.x+10,p.z+24,8,8,{k:muurK[1],plat:1});}
{const p=GLS;huis(p.x,p.z,18,13,{lagen:2,k:'#a5573f',plat:1});for(const s of[-1,1]){const x=p.x+s*5,z=p.z-9.5,y=hoogte(x,z);H.buis(x,y+8,z,1,1.5,17,'#8a4634',0,0,14);doosBij(x-1.2,x+1.2,y-1,y+16,z-1.2,z+1.2);LAMP.bol(x,y+16.6,z,.55,'#ff9a4a');}huis(p.x+18,p.z+14,8,8,{k:muurK[3]});for(const[a,b]of[[-14,8],[-12,10],[14,-6],[-13,-5]])krat(p.x+a,p.z+b,1.5);lantaarn(p.x,p.z+12);}
{const p=TER;huis(p.x-14,p.z-10,9,9,{lagen:2,k:muurK[0]});huis(p.x+4,p.z-15,9,8,{k:muurK[5],dak:dakK[2]});huis(p.x+17,p.z-2,9,10,{lagen:2,k:muurK[4],dak:dakK[1]});huis(p.x-12,p.z+12,10,8,{k:muurK[1],plat:1});huis(p.x+6,p.z+15,8,8,{lagen:3,k:muurK[2],plat:1});lantaarn(p.x-2,p.z-2);lantaarn(p.x+6,p.z+4);krat(p.x-3,p.z+4);const y=hoogte(p.x,p.z);H.buis(p.x,y+.4,p.z,2.2,2.4,.9,'#a59c8a',0,0,20);GL.buis(p.x,y+.8,p.z,1.9,1.9,.15,'#59c3c0',0,0,20);doosBij(p.x-2,p.x+2,y-1,y+.85,p.z-2,p.z+2);}
{const p=STE;for(const[a,b,w,h,d]of[[-14,-12,7,4,5],[10,-14,9,6,6],[16,4,6,3.4,8],[-4,14,10,5,5],[-18,6,5,3,7]]){const x=p.x+a,z=p.z+b,y=hoogte(x,z);blok(x,y+h/2-.4,z,w,h,d,'#9b8f7e');blok(x+w*.2,y+h+.6,z,w*.5,2,d*.7,'#aa9c88');}trap(p.x+3,p.z-14,hoogte(p.x+3,p.z-14),hoogte(p.x+10,p.z-14)+5.6,3,6,1,houtK[0]);kistPlek.push([p.x+8,hoogte(p.x+10,p.z-14)+5.7,p.z-14],[p.x-14,hoogte(p.x-14,p.z-9),p.z-8]);const y=hoogte(p.x,p.z);for(const s of[-1,1])H.doos(p.x+s*1.6,y+6,p.z,.4,12,.4,'#c58a2c',0,0,-s*.12);H.doos(p.x+4,y+12,p.z,15,.5,.5,'#c58a2c');H.buis(p.x+10,y+9,p.z,.04,.04,6,'#222');krat(p.x+10,p.z,1.6,y+5);doosBij(p.x-2,p.x+2,y-1,y+12,p.z-.3,p.z+.3);huis(p.x-4,p.z-3-14,7,7,{k:muurK[3]});krat(p.x+5,p.z+5);krat(p.x+6.5,p.z+6,1);}
{const p=STR,y=huis(p.x,p.z,13,13,{lagen:1,k:'#dcd8cc',plat:1});H.vorm(new T3.SphereGeometry(4.4,26,12,0,5.4,0,PI/2),mat(p.x+1.4,y+3.3,p.z-.6,0,.5,0),'#8fa3a6');H.buis(p.x+2.4,y+6.4,p.z+1.4,.5,.7,5,'#33403f',.9,-.5,14);doosBij(p.x-2,p.x+4.6,y+3,y+7,p.z-4,p.z+2.6);huis(p.x+15,p.z+12,8,8,{k:muurK[4]});lantaarn(p.x-9,p.z+4);krat(p.x-9,p.z-8);}
{const p=WIE;huis(p.x-10,p.z,9,8,{k:muurK[2]});huis(p.x+10,p.z+6,8,9,{k:muurK[0],dak:dakK[1]});for(let i=0;i<4;i++){const x=p.x-12+i*7,z=p.z-14,y=hoogte(x,z);for(const s of[-1.2,1.2])H.buis(x+s,y+1.3,z,.07,.09,2.8,houtK[2]);H.doos(x,y+2.5,z,2.8,.08,.08,houtK[1]);for(let j=0;j<5;j++)H.doos(x-1+j*.5,y+1.75,z,.3,1.4,.05,j%2?'#55683a':'#6d7c3f');}kistPlek.push([p.x,hoogte(p.x,p.z-10),p.z-10]);krat(p.x+1,p.z+3);}
{const p=LAN;huis(p.x-13,p.z-8,9,9,{lagen:2,k:muurK[4]});huis(p.x+13,p.z-8,10,8,{k:muurK[1],plat:1});huis(p.x,p.z+15,12,8,{lagen:2,k:muurK[5],dak:dakK[2]});for(let i=0;i<8;i++)lantaarn(p.x+cos(i*PI/4)*8,p.z+sin(i*PI/4)*8);const y=hoogte(p.x,p.z);blok(p.x,y+.3,p.z,4,.9,4,'#a59c8a');kistPlek.push([p.x,y+.76,p.z]);}
let straalLicht;{const p=VUU,y=hoogte(p.x,p.z);for(let i=0;i<6;i++)H.buis(p.x,y+2.4+i*4.6,p.z,3.5-i*.36-.36,3.5-i*.36,4.6,i%2?'#b8452f':'#efe8d8',0,0,24);const t=y+27.6;H.buis(p.x,t+.1,p.z,2.6,2.2,.5,'#33403f',0,0,24);GL.buis(p.x,t+1.6,p.z,1.3,1.3,2.6,'#cdeee6',0,0,18);LAMP.bol(p.x,t+1.6,p.z,.85,'#ffe7a8');H.kegel(p.x,t+3.7,p.z,1.9,1.7,'#b8452f',0,0,18);doosBij(p.x-3,p.x+3,y-1,y+28,p.z-3,p.z+3);
 straalLicht=new T3.Mesh(new T3.ConeGeometry(7,90,20,1,true).rotateX(-PI/2).translate(0,0,45),new T3.MeshBasicMaterial({color:'#ffe9b0',transparent:true,opacity:.1,depthWrite:false,side:T3.DoubleSide,blending:T3.AdditiveBlending,fog:false}));straalLicht.position.set(p.x,t+1.6,p.z);S.add(straalLicht);
 for(const[a,b]of[[12,8],[-12,9],[2,-15]])krat(p.x+a,p.z+b,1.5);blok(p.x-13,y+.8,p.z-6,1,1.9,6,'#a59c8a');blok(p.x+13,y+.8,p.z-5,1,1.9,6,'#a59c8a');blok(p.x+1,y+.8,p.z+15,7,1.9,1,'#a59c8a');kistPlek.push([p.x+5,y,p.z+4],[p.x-6,y,p.z-4]);}
for(const[g,m,sch]of[[H,MATRUW,1],[LAMP,GLOED,0]]){const q=new T3.Mesh(g.klaar(),m);q.castShadow=!!sch;q.receiveShadow=!!sch;S.add(q);}
const MATGLAS=new T3.MeshStandardMaterial({vertexColors:true,transparent:true,opacity:.3,roughness:.06,metalness:.1,depthWrite:false,side:T3.DoubleSide});{const q=new T3.Mesh(GL.klaar(),MATGLAS);q.renderOrder=3;S.add(q);}

// ── Bomen, struiken, rotsen: je kunt er hout uit hakken ──
const bladTex=(()=>{const t=laad.load('stad/blad.webp');t.colorSpace=T3.SRGBColorSpace;t.anisotropy=4;return t;})();
const bladStof=new T3.MeshStandardMaterial({map:bladTex,alphaTest:.42,side:T3.DoubleSide,roughness:.75,vertexColors:true});bladStof.onBeforeCompile=q=>{q.uniforms.t=tijdU;q.vertexShader=q.vertexShader.replace('#include <common>','#include <common>\nuniform float t;').replace('#include <project_vertex>','{float s=max(0.,position.y-1.5)*.014;vec3 ip=instanceMatrix[3].xyz;transformed.x+=sin(t*1.5+ip.x+position.y*.6)*s;transformed.z+=cos(t*1.2+ip.z+position.x*.7)*s;}\n#include <project_vertex>');q.fragmentShader=q.fragmentShader.replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\nnormal=normalize(vNormal);');};
function kaarten(l){const p=[],n=[],u=[],k=[];for(const c of l){const m=mat(c.x,c.y,c.z,c.rx||0,c.ry||0,c.rz||0),h=c.h,w=c.w,pt=[[-w/2,0],[w/2,0],[w/2,h],[-w/2,h]].map(([a,b])=>new T3.Vector3(a,b,0).applyMatrix4(m)),[u0,v0,u1,v1]=c.uv;let uv=c.lig?[[u0,v0],[u0,v1],[u1,v1],[u1,v0]]:[[u0,v0],[u1,v0],[u1,v1],[u0,v1]];for(const i of[0,1,2,0,2,3]){const q=pt[i];p.push(q.x,q.y,q.z);u.push(...uv[i]);const v=new T3.Vector3(q.x,(q.y-c.my)*1.1+.6,q.z).normalize();n.push(v.x,v.y,v.z);const s=c.k*(.62+.38*klem(hypot(q.x,q.z)/c.R+.25*(q.y>c.my),0,1));k.push(s,s*(c.geel||1),s*.92);}}
 const g=new T3.BufferGeometry();g.setAttribute('position',new T3.Float32BufferAttribute(p,3));g.setAttribute('normal',new T3.Float32BufferAttribute(n,3));g.setAttribute('uv',new T3.Float32BufferAttribute(u,2));g.setAttribute('color',new T3.Float32BufferAttribute(k,3));return g;}
const EIK=[0,.52,.5,1],ES=[.5,.52,1,1],PALM=[0,.02,1,.5],br=dobbel(99),tu=(a,b)=>a+br()*(b-a);
const boomSoort=[
 {n:'eik',stam:new Bouw().buis(0,1.9,0,.17,.36,4,'#5b4835',0,0,8).buis(.5,3.8,.1,.07,.13,2,'#5b4835',0,-.6,6).buis(-.4,3.9,-.2,.07,.13,2,'#5b4835',.3,.5,6),blad:Array.from({length:TEL?24:40},()=>{const a=tu(0,6.28),y=tu(2.6,6.2),r=tu(.2,1)*sqrt(max(.1,1-((y-4.4)/2.4)**2))*2.1;return{x:cos(a)*r,y:y-1,z:sin(a)*r,ry:-a+PI/2+tu(-.6,.6),rx:tu(-.9,.5),rz:tu(-.5,.5),w:2.5,h:2.5,uv:EIK,k:tu(.8,1.15),my:4.2,R:2.6};})},
 {n:'palm',stam:(()=>{const b=new Bouw();for(let i=0;i<9;i++)b.buis(i*i*.018,.45+i*.86,0,.15-i*.004,.2-i*.007,.95,i%2?'#8b7355':'#7b6448',0,-i*.035,8);return b;})(),blad:Array.from({length:11},(_,i)=>({x:1.25,y:7.5,z:0,ry:i*2*PI/11,rx:tu(.95,1.75),w:1.5,h:4,uv:PALM,lig:1,k:tu(.85,1.1),my:6.8,R:3}))},
 {n:'berg',stam:new Bouw().buis(0,2.6,0,.1,.26,5.6,'#6d5f50',0,0,8),blad:Array.from({length:TEL?24:38},(_,i,a=i*2.4)=>{const u=i/(TEL?24:38),y=1.3+u*4.6,r=(1-u)*.9+.1;return{x:cos(a)*r*.4,y,z:sin(a)*r*.4,ry:-a+PI/2,rx:1.05-u*.75,w:1.7*(1.15-u*.5),h:2.5*(1.1-u*.55),uv:ES,k:tu(.62,.85),my:3.6,R:1.9};})}];
const bomen=[],vrij=(x,z,r)=>{for(const p of PLEK)if(hypot(x-p.x,z-p.z)<p.r*.95)return false;for(const b of dozenBij(x,z,r+1))if(x>b.x0-r&&x<b.x1+r&&z>b.z0-r&&z<b.z1+r)return false;return true;};
for(let i=0,n=0;i<5200&&n<(TEL?430:640);i++){const x=tu(-320,320),z=tu(-320,320),y=hoogte(x,z);if(y<1.6||y>58||helling(x,z)>.75||!vrij(x,z,1.6))continue;const bos=golfR(x*.018+70,z*.018);if(y>5&&bos<.47&&br()>.16)continue;const s=y<5?1:y>30?br()<.75?2:0:br()<.86?0:2;if(s===1&&br()>.34)continue;const m=tu(.85,1.4);bomen.push({x,y,z,s,m,d:tu(0,6.28),hp:3});doosBij(x-.3*m,x+.3*m,y-1,y+4*m,z-.3*m,z+.3*m,{boom:bomen[bomen.length-1]});n++;}
const _w0=new T3.Matrix4().makeScale(0,0,0);
boomSoort.forEach((b,s)=>{const l=bomen.filter(q=>q.s===s);b.ms=[new T3.InstancedMesh(b.stam.klaar(),MATRUW,l.length),new T3.InstancedMesh(kaarten(b.blad),bladStof,l.length)];l.forEach((q,i)=>{q.i=i;q.M=mat(q.x,q.y-.15,q.z,0,q.d,0,q.m);b.ms.forEach(m=>m.setMatrixAt(i,q.M));b.ms[1].setColorAt(i,_K.setHSL(.24+q.m*.03-(s===0&&q.d>5?.1:0),.25,.86));});b.ms.forEach(m=>{m.castShadow=true;m.frustumCulled=false;S.add(m);});b.ms[0].receiveShadow=true;});
function boomZet(b,op){for(const m of boomSoort[b.s].ms){m.setMatrixAt(b.i,op?b.M:_w0);m.instanceMatrix.needsUpdate=true;}b.om=!op;}
function bomenTerug(){for(const b of bomen){b.hp=3;if(b.om)boomZet(b,1);}for(const l of hok.values())for(const d of l)if(d.boom)d.om=0;}
{const g=new T3.IcosahedronGeometry(1,2),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),s=.72+.55*ruisje(x*1.7+20,y*1.7+z*1.3+20);p.setXYZ(i,x*s,y*s*.75,z*s);}g.computeVertexNormals();const k=new Float32Array(p.count*3).fill(1);g.setAttribute('color',new T3.BufferAttribute(k,3));const l=[];for(let i=0;i<1500&&l.length<170;i++){const x=tu(-325,325),z=tu(-325,325),y=hoogte(x,z);if(y<-1||y>58||!vrij(x,z,2)||(helling(x,z)<.4&&br()>.25))continue;const s=tu(.5,2.3);l.push(mat(x,y+s*.15,z,tu(-.3,.3),tu(0,6),0,s));if(s>.9)doosBij(x-s*.62,x+s*.62,y-1,y+s*.62,z-s*.62,z+s*.62);}const m=new T3.InstancedMesh(g,MATRUW,l.length);l.forEach((q,i)=>{m.setMatrixAt(i,q);m.setColorAt(i,_K.set('#8f867a').multiplyScalar(tu(.8,1.15)));});m.castShadow=m.receiveShadow=true;m.frustumCulled=false;S.add(m);}
// struikjes en varens, alleen om te zien
{const g=kaarten(Array.from({length:7},(_,i)=>({x:0,y:-.1,z:0,ry:i*.9,rx:i%2?.55:-.4,w:1.1,h:1.1,uv:i%2?ES:EIK,k:tu(.75,1.1),my:.2,R:.7}))),l=[];for(let i=0;i<9000&&l.length<(TEL?500:1500);i++){const x=tu(-310,310),z=tu(-310,310),y=hoogte(x,z);if(y<3.4||y>59||helling(x,z)>.8||golfR(x*.03+70,z*.03)<.45||!vrij(x,z,.6))continue;l.push(mat(x,y,z,0,tu(0,6),0,tu(.5,1.25)));}const m=new T3.InstancedMesh(g,bladStof,l.length);l.forEach((q,i)=>{m.setMatrixAt(i,q);m.setColorAt(i,_K.setHSL(tu(.18,.3),.3,.85));});m.frustumCulled=false;m.receiveShadow=true;S.add(m);}
// losse plekken voor spullen in het veld
{let n=0;for(let i=0;i<3000&&n<46;i++){const x=tu(-280,280),z=tu(-280,280),y=hoogte(x,z);if(y<2.5||helling(x,z)>.5||!vrij(x,z,1))continue;(n%3?grondPlek:kistPlek).push([x,y,z]);n++;}}
function wereldTik(dt,t){tijdU.value=t;zeeMesh.position.y=zeeU.value;for(const w of wieken)w.rotation.z+=dt*.6;straalLicht.rotation.y+=dt*.5;lucht.position.copy(cam.position);}
