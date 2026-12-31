// 🏙️ De stad van Blaze Karts: het 3D-eiland, de mensen, het licht en het geluid. De race zelf staat in kart.js.
(function(){
'use strict';
const CODE='2580'; // de code om het spel te openen
const $=id=>document.getElementById(id),{PI,sin,cos,abs,min,max,hypot,floor,random,sign}=Math;
const klem=(v,a,b)=>v<a?a:v>b?b:v,kies=a=>a[floor(random()*a.length)],tussen=(a,b)=>a+random()*(b-a);
const hoekV=(a,b)=>{let d=(b-a)%(2*PI);if(d>PI)d-=2*PI;if(d<-PI)d+=2*PI;return d;};

// ── Bewaren ──
let wie='Armin';try{wie=localStorage.getItem('la_actieve_gebruiker')||'Armin';}catch(e){}
const SLEUTEL='la_kart_'+wie;
let bew={geld:0,wie:'ryan',kart:'flits',kleur:'',baan:0,niveau:1,heb:{},best:{},bekers:{},muziek:true,geluid:true};
try{const o=JSON.parse(localStorage.getItem(SLEUTEL)||'null');if(o&&typeof o==='object')bew=Object.assign(bew,o);else{const v=JSON.parse(localStorage.getItem('la_stad_'+wie)||'null');if(v&&v.geld>0)bew.geld=min(5000,floor(v.geld));if(v&&v.wie==='lina')bew.wie='lina';}}catch(e){}
function bewaar(){try{localStorage.setItem(SLEUTEL,JSON.stringify(bew));}catch(e){}}

// ── 3D-basis ──
const doek=$('wereld');let R;
try{R=new THREE.WebGLRenderer({canvas:doek,antialias:true,powerPreference:'high-performance'});}
catch(e){$('slotFout').textContent='Dit apparaat kan geen 3D laten zien.';}
const terug=()=>{if(parent!==window)parent.postMessage('stad-dicht','*');else location.href='index.html';};
$('slotTerug').onclick=$('kTerug').onclick=()=>{bewaar();terug();};
if(!R)return;
const S=new THREE.Scene(),cam=new THREE.PerspectiveCamera(62,1,.2,2600);
R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=1.08;R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;
let scherp=min(devicePixelRatio||1,1.75);
function maat(){const w=innerWidth,h=innerHeight;R.setPixelRatio(scherp);R.setSize(w,h,false);cam.aspect=w/h;cam.fov=w<h?64:52;cam.updateProjectionMatrix();}
addEventListener('resize',maat);maat();
const hemi=new THREE.HemisphereLight('#f3f1ea','#a08a66',1.7),zon=new THREE.DirectionalLight('#ffe2b0',3.2);const TEL=matchMedia('(pointer:coarse)').matches;
zon.castShadow=true;zon.shadow.mapSize.set(TEL?1024:2048,TEL?1024:2048);Object.assign(zon.shadow.camera,{left:-60,right:60,top:60,bottom:-60,near:1,far:320});zon.shadow.bias=-.0005;zon.shadow.normalBias=.035;
S.add(hemi,zon,zon.target);S.fog=new THREE.Fog('#bfe0f5',TEL?170:230,TEL?1000:1900);
const RUISG=`float hs(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float rs(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return rs(p)*.5+rs(p*2.1+7.)*.27+rs(p*4.3+3.)*.15+rs(p*8.7)*.08;}`;
const zonR=new THREE.Vector3(.48,.42,.62).normalize(),luchtU={boven:{value:new THREE.Color('#2f7fd0')},onder:{value:new THREE.Color('#f3d9bd')},zonK:{value:new THREE.Color('#ffdca0')},zonR:{value:zonR},t:{value:0},wolk:{value:1}};
const lucht=new THREE.Mesh(new THREE.SphereGeometry(700,24,16),new THREE.ShaderMaterial({uniforms:luchtU,side:THREE.BackSide,depthWrite:false,fog:false,vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'varying vec3 d;uniform vec3 boven,onder,zonK,zonR;uniform float t,wolk;'+RUISG+`void main(){vec3 n=normalize(d);float h=max(n.y,0.);vec3 k=mix(onder,boven,pow(smoothstep(0.,.62,h),.55));float z=max(dot(n,zonR),0.);k+=zonK*(pow(z,9.)*.28+pow(z,900.)*6.);
  if(n.y>.03){vec2 q=n.xz/(n.y+.12)*1.5+t*.004;float w=smoothstep(.5,.78,fb(q))*smoothstep(.03,.2,n.y);k=mix(k,mix(vec3(1.),zonK,.35)*mix(.12,1.,wolk),w*.72);}
  gl_FragColor=vec4(k,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  }`}));lucht.renderOrder=-1;lucht.frustumCulled=false;
{const T=new THREE.Scene();T.add(lucht);const vl=new THREE.Mesh(new THREE.CircleGeometry(600,20),new THREE.MeshBasicMaterial({color:'#77736a'}));vl.rotation.x=-PI/2;vl.position.y=-12;T.add(vl);R.toneMapping=THREE.NoToneMapping;S.environment=new THREE.PMREMGenerator(R).fromScene(T,0,1,1000).texture;R.toneMapping=THREE.ACESFilmicToneMapping;}
S.add(lucht);

// ── Bouwer: plakt veel blokjes aan elkaar tot één vorm (snel op telefoons) ──
let tijd=0;
class Bouw{
  constructor(){this.p=[];this.n=[];this.c=[];this.u=[];this.s=[];this.soort=0;}
  vorm(g,m,kleur){g=g.index?g.toNonIndexed():g.clone();if(m)g.applyMatrix4(m);const k=new THREE.Color(kleur),P=g.attributes.position,N=g.attributes.normal;
    for(let i=0;i<P.count;i++){this.p.push(P.getX(i),P.getY(i),P.getZ(i));this.n.push(N.getX(i),N.getY(i),N.getZ(i));this.c.push(k.r,k.g,k.b);this.u.push(0,0);this.s.push(this.soort);}return this;}
  blok(x,y,z,w,h,d,kleur,ry=0,rx=0){return this.vorm(new THREE.BoxGeometry(w,h,d),mat(x,y,z,rx,ry,0),kleur);}
  buis(x,y,z,r1,r2,h,kleur,n=8,rx=0,rz=0){return this.vorm(new THREE.CylinderGeometry(r1,r2,h,n),mat(x,y,z,rx,0,rz),kleur);}
  bol(x,y,z,r,kleur,n=1){return this.vorm(new THREE.IcosahedronGeometry(r,n),mat(x,y,z),kleur);}
  vier(a,b,c,d,n,kleur,uv){const k=new THREE.Color(kleur),v=[a,b,c,a,c,d],u=uv||[0,0,0,0,0,0,0,0],w=[0,1,2,0,2,3];
    v.forEach((q,i)=>{this.p.push(...q);this.n.push(...n);this.c.push(k.r,k.g,k.b);this.u.push(u[w[i]*2],u[w[i]*2+1]);this.s.push(this.soort);});return this;}
  als(n,doe){const o=this.soort;this.soort=n;doe(this);this.soort=o;return this;}
  vlak(x,z,w,d,y,kleur){w/=2;d/=2;return this.vier([x-w,y,z+d],[x+w,y,z+d],[x+w,y,z-d],[x-w,y,z-d],[0,1,0],kleur);}
  klaar(){const g=new THREE.BufferGeometry(),f=(n,a,s)=>g.setAttribute(n,new THREE.BufferAttribute(new Float32Array(a),s));f('position',this.p,3);f('normal',this.n,3);f('color',this.c,3);f('uv',this.u,2);f('soort',this.s,1);return g;}
}
const _q=new THREE.Quaternion(),_e=new THREE.Euler();
function mat(x,y,z,rx=0,ry=0,rz=0,s=1){_e.set(rx,ry,rz);return new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),_q.setFromEuler(_e),new THREE.Vector3(s,s,s));}
const MAT=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.78,metalness:0,envMapIntensity:.55});
const LAK=new THREE.MeshPhysicalMaterial({vertexColors:true,side:THREE.DoubleSide,roughness:.36,metalness:.3,clearcoat:TEL?0:1,clearcoatRoughness:.06,envMapIntensity:1.15});
const GLAS=new THREE.MeshStandardMaterial({color:'#0c1218',roughness:.05,metalness:.6,envMapIntensity:1.1,transparent:true,opacity:.55,side:THREE.DoubleSide});
// de stad krijgt per soort ondergrond een eigen structuur: 1 stoeptegels, 2 gras, 3 asfalt, 4 zand, 5 blad, 6 dakpannen, 7 schors, 8 pleister, 9 rots, 10 baksteen
const foto=(n,kleur,herhaal=true)=>{const t=new THREE.TextureLoader().load('stad/'+n);if(herhaal)t.wrapS=t.wrapT=THREE.RepeatWrapping;if(kleur)t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=TEL?4:8;return t;};
const korrelU={value:foto('korrel.webp')},grasU={value:foto('gras.webp',true)};
const BAKSTEEN=`float bak(vec2 q,float ver,out float kl){vec2 b=vec2(.46,.155);float rij=floor(q.y/b.y);q.x+=mod(rij,2.)*b.x*.5;vec2 c=fract(q/b),i=floor(q/b);vec2 e=min(c,1.-c)*b;float v=smoothstep(.004,.02,min(e.x,e.y));kl=mix(1.,.72+.5*hs(i+.5),ver);return mix(.9,v,ver);}`;
const RELIEF=`
  {vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition);vec3 a1=cross(sy,normal),a2=cross(normal,sx);float dt=dot(sx,a1);vec3 gr=sign(dt)*(dFdx(hoogte)*a1+dFdy(hoogte)*a2);float gl=length(gr),gm=abs(dt)*.55;gr*=min(1.,gm/max(gl,1e-9));normal=normalize(max(abs(dt),1e-9)*normal-gr*reliefV);normal=normalize(normal+scheef);}`;
// echte kamers achter het glas (parallax), zonder extra blokjes
const dagU={value:1};
const KAMER=`float oR=-1.,oM=0.;vec3 oE=vec3(0.),oL=vec3(-1.);
vec3 kamer(vec2 c,vec2 cel,vec3 d,float win){vec2 f=fract(c);vec3 q=vec3((d.x>0.?1.-f.x:f.x)/max(abs(d.x),1e-3),(d.y>0.?1.-f.y:f.y)/max(abs(d.y),1e-3),1./max(d.z,1e-3));float t=min(q.x,min(q.y,q.z)),h=hs(cel+.7);vec3 p=vec3(f+d.xy*t,d.z*t);
  vec3 w=mix(vec3(.62,.58,.5),mix(vec3(.5,.56,.6),vec3(.66,.5,.36),fract(h*7.)),.7),k;
  if(t==q.y)k=d.y>0.?vec3(.7)+1.6*step(abs(p.x-.5),.3)*step(abs(p.z-.45),.12):vec3(.23,.17,.12);
  else{vec2 a=t==q.z?p.xy:vec2(p.z,p.y);k=w*(t==q.z?1.:.72);float id=hs(cel+(t==q.z?1.3:d.x>0.?4.1:7.7));
    if(win>.5){vec2 g=a*vec2(9.,6.),i=floor(g),e=fract(g);float in1=step(.12,a.y)*step(a.y,.8);vec3 go=vec3(hs(i+cel),hs(i+cel+3.1),hs(i+cel+9.2));k=mix(k,mix(vec3(.2,.15,.1),mix(vec3(dot(go,vec3(.33))),go,.45)*.75,step(.14,e.y)*step(e.y,.55+.4*go.x)*step(.08,e.x)),in1);}
    else{float r=step(abs(a.x-.3-.4*id),.17);k=mix(k,vec3(.16,.12,.09)*(.6+id),r*step(a.y,.3+.35*id));k=mix(k,mix(vec3(.6,.4,.2),vec3(.2,.4,.6),id),step(abs(a.x-.75+.4*id),.09)*step(abs(a.y-.62),.12));}}
  return k*mix(.75,.2,p.z)*(.22+.75*step(.6,h));}`;
const GLAZEN=['#8fb0c4','#6f8fa3','#9db3b0','#7f97ad'],BAND=['#f2ece0','#e9ddd0','#dfe3e2','#f0dccb'],gevel=k=>BAK.includes(k)?1:GLAZEN.includes(k)?2:BAND.includes(k)?3:0;
const structuur=(m,muur)=>{m.onBeforeCompile=q=>{q.uniforms.korrel=korrelU;q.uniforms.gras=grasU;q.vertexShader=q.vertexShader.replace('#include <common>','#include <common>\nattribute float soort;varying float vS;varying vec3 vW;').replace('#include <project_vertex>','#include <project_vertex>\nvS=soort;vW=(modelMatrix*vec4(transformed,1.)).xyz;');
  q.fragmentShader=q.fragmentShader.replace('#include <common>','#include <common>\nvarying float vS;varying vec3 vW;uniform sampler2D korrel,gras;'+RUISG+BAKSTEEN+(muur?KAMER:'')).replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>'+RELIEF).replace('#include <color_fragment>',`#include <color_fragment>
  float hoogte=0.,reliefV=0.;vec3 scheef=vec3(0.);
  {float af=length(vViewPosition),ver=smoothstep(90.,10.,af),dicht=smoothstep(38.,5.,af);vec3 gn=normalize(cross(dFdx(vW),dFdy(vW)));vec2 p=abs(gn.y)>.6?vW.xz:vec2(abs(gn.x)>abs(gn.z)?vW.z:vW.x,vW.y);reliefV=ver;float bk;`+(muur?`
  float raam=texture2D(metalnessMap,vMetalnessMapUv).b,wand=texture2D(metalnessMap,vMetalnessMapUv).r;vec2 cel=floor(vMapUv*4.)+floor(vW.xz*.02);float hc=hs(cel+.5);
  float g=fb(p*.23),d=texture2D(korrel,p*.31).g*2.;vec3 w=diffuseColor.rgb*(.8+.4*g)*mix(1.,d,.45*ver);
  if(vS>.5&&vS<1.5){float v=bak(p,dicht,bk);w=mix(diffuseColor.rgb*vec3(.62,.6,.58)+.05,w*bk,v);hoogte+=v*.012;}
  w*=1.-.3*smoothstep(.45,.85,fb(vec2(p.x*1.3,p.y*.09+3.)))*(.4+.6*ver);w*=mix(.62,1.,smoothstep(0.,2.6,vW.y-.18));
  hoogte+=texture2D(korrel,p*.31).g*.014;reliefV*=wand;
  vec3 kz=sampledDiffuseColor.rgb;diffuseColor.rgb=mix(kz*(raam>.5?.55+.9*hc:.82),w,wand);
  scheef=raam*vec3(hc-.5,hs(cel+3.1)-.5,0.)*.07;
  {vec3 zb=normalize(vW-cameraPosition),T=vec3(gn.z,0.,-gn.x);vec3 zk=vec3(dot(zb,T)/3.2,zb.y/3.4,max(-dot(zb,gn),.05)/4.5);float nab=smoothstep(${TEL?'45.,25.':'95.,55.'},af),fr=pow(1.-clamp(-dot(zb,gn),0.,1.),3.);vec2 c=vMapUv*4.;float lw=max(fwidth(c.x),fwidth(c.y));vec3 donker=vec3(.05,.065,.075)*(.5+hc);
   if(vS>3.5){vec2 q=vec2(dot(vW,T)/4.,(vW.y-.2)/3.7);vec3 k=nab>0.?kamer(q,floor(q),vec3(zk.x*.8,zk.y*.92,zk.z*.8),1.):donker;diffuseColor.rgb=vec3(.1);oE=mix(donker,k,nab)*.85*(1.-.7*fr);oR=.04;oM=.0;scheef=vec3(0.);reliefV=0.;}
   else if(vS>1.5){bool gl=vS<2.5;vec2 e=fract(c),i=floor(c);float hv=hs(i+floor(vW.xz*.02)+.5),st,rand;
     if(gl){float sx=min(e.x,1.-e.x),s2=abs(e.x-.5);st=max(1.-smoothstep(.018,.018+lw,min(sx,s2)),1.-smoothstep(.02,.02+lw,min(e.y,1.-e.y)));rand=step(e.y,.24);}
     else{st=1.-smoothstep(.014,.014+lw,min(abs(e.x-.25),abs(e.x-.75)));rand=1.-smoothstep(.36,.36+lw,e.y)+smoothstep(.9-lw,.9,e.y);rand=min(rand,1.);}
     st*=1.-smoothstep(.25,.6,lw);
     if(gl){vec3 tint=diffuseColor.rgb;vec3 g1=mix(tint*1.15,tint*.6,rand);diffuseColor.rgb=mix(g1*(.75+.5*hv),vec3(.42,.44,.46),st);oR=mix(.05+.05*hv,.45,st);oM=mix(.92,.5,st);reliefV=0.;scheef=(1.-st)*vec3(hv-.5,hs(i+3.1)-.5,0.)*.035;
       if(nab>0.&&rand<.5)oE=kamer(c,i,zk,0.)*.3*nab*(1.-st)*(1.-fr);oL=step(.62,hs(i+1.7))*vec3(1.,.8,.5)*(1.-st)*(1.-rand)*.55;}
     else{vec3 mu=diffuseColor.rgb/max(kz,vec3(.05));vec3 w2=pow(vColor,vec3(1.))*(.82+.36*g)*mix(1.,d,.4*ver)*(1.-.22*smoothstep(.45,.85,fb(vec2(p.x*1.3,p.y*.09+3.))));w2*=1.-.35*smoothstep(.3,.36,e.y)*step(e.y,.37);
       diffuseColor.rgb=mix(mix(vec3(.13,.17,.19)*(.7+.6*hv),vec3(.2,.21,.22),st),w2,rand);oR=mix(mix(.05,.5,st),.88,rand);oM=mix(.75*(1.-st),0.,rand);reliefV=ver*rand;hoogte=texture2D(korrel,p*.31).g*.014;scheef=(1.-rand)*vec3(hv-.5,0.,0.)*.04;
       float gord=step(.6,hv)*step(abs(e.x-.5),.5)*step(.36,e.y);if(nab>0.&&rand<.5)oE=kamer(c,i,zk,0.)*.34*nab*(1.-st)*(1.-fr);oL=step(.55,hs(i+1.7))*vec3(1.,.78,.48)*(1.-rand)*(1.-st)*.6;}}
   else if(raam>.5&&dot(kz,vec3(.33))<.13){diffuseColor.rgb=vec3(.12,.155,.175)*(.7+.6*hc);if(nab>0.)oE=kamer(c,floor(c),zk,0.)*.34*nab*(1.-fr);}}`:`
  float g=fb(p*.13);
  if(vS>10.5){float d=texture2D(korrel,p*.4).r,e=texture2D(korrel,p*.06).g;vec2 q=abs(fract(p/vec2(6.,6.))-.5)*6.;float naad=smoothstep(2.985,2.965,max(q.x,q.y));diffuseColor.rgb*=(.72+.5*g)*mix(1.,d*2.,.5*ver)*mix(1.,e*2.,.4)*mix(1.,.6+.4*naad,ver);float vl=smoothstep(.62,.8,fb(p*.6+9.));diffuseColor.rgb*=1.-.3*vl;hoogte=d*.008+naad*.01;}
  else if(vS>9.5){float v=bak(p,dicht,bk);diffuseColor.rgb=mix(diffuseColor.rgb*.6+.05,diffuseColor.rgb*bk*(.8+.4*g),v);hoogte=v*.012;}
  else if(vS>8.5){float a=texture2D(korrel,p*.12).g,b=texture2D(korrel,p.yx*.37).g;diffuseColor.rgb*=(.55+.8*g)*(a+b)*mix(.6,1.,smoothstep(-.4,.5,gn.y));hoogte=(a+b*.3)*.1;}
  else if(vS>7.5){float d=texture2D(korrel,p*.31).g;diffuseColor.rgb*=(.8+.4*g)*mix(1.,d*2.,.45*ver);hoogte=d*.014;}
  else if(vS>6.5){float d=texture2D(korrel,vec2(atan(gn.x,gn.z)*.32,vW.y*.42)).b;diffuseColor.rgb*=.25+1.5*d;hoogte=d*.03;}
  else if(vS>5.5){float rij=vW.y/.21;vec2 c=vec2(abs(gn.x)>abs(gn.z)?vW.z:vW.x,rij);float f=fract(rij),k=abs(fract(c.x/.3+.5*mod(floor(rij),2.))-.5)*2.;diffuseColor.rgb*=(.75+.5*g)*mix(1.,(.62+.5*f)*(.8+.25*sqrt(1.-k*k*.9))*(.8+.4*hs(floor(vec2(c.x/.3,rij)))),dicht*.9+.1);hoogte=(f*.03+sqrt(1.-k*k*.95)*.03)*dicht;}
  else if(vS>4.5){float b=rs(vW.xy*3.6+vW.z*2.3);diffuseColor.rgb*=mix(.92,.5+.95*b,.35+.65*ver)*(.8+.4*g);}
  else if(vS>3.5){float d=texture2D(korrel,p*.22).r;diffuseColor.rgb*=(.86+.28*g)*mix(1.,d*2.,.6*ver);hoogte=d*.03+rs(p*1.7)*.05;}
  else if(vS>2.5){float d=texture2D(korrel,p*.55).r,e=texture2D(korrel,p.yx*.09).g;diffuseColor.rgb*=(.66+.55*g)*mix(1.,d*2.,.85*ver)*mix(1.,e*2.,.45);
    vec2 lap=floor(p/vec2(9.,5.)+.13);float l=step(.86,hs(lap));vec2 lf=abs(fract(p/vec2(9.,5.)+.13)-.5);diffuseColor.rgb*=1.-.22*l*step(max(lf.x*1.1,lf.y*1.4),.38);
    float sch=1.-smoothstep(.002,.007,abs(fb(p*.5+3.)-.5));sch*=smoothstep(.5,.62,rs(p*.07+2.));diffuseColor.rgb*=1.-.4*ver*sch;float olie=smoothstep(.66,.86,rs(p*.9+20.))*smoothstep(.5,.7,rs(p*.11));diffuseColor.rgb*=1.-.3*olie*ver;scheef.xy+=(texture2D(korrel,p*1.7).rg-.5)*.12*dicht;
    {vec2 pc=vec2(17.,23.),pi2=floor(p/pc),po=(fract(p/pc)-.5)*pc-(vec2(hs(pi2),hs(pi2+4.))-.5)*8.;float pr=length(po);if(pr<.42&&hs(pi2+7.)>.45){float ri=step(.36,pr);vec2 ru=abs(fract(po*9.)-.5);diffuseColor.rgb=mix(vec3(.075,.07,.065)*(.7+.9*step(.2,max(ru.x,ru.y))),vec3(.03),ri);hoogte=step(.2,max(ru.x,ru.y))*.006;}}hoogte=d*.012-sch*.01*ver;}
  else if(vS>1.5){vec3 t=texture2D(gras,p*.36).rgb,u=texture2D(gras,p.yx*.083).rgb;diffuseColor.rgb*=mix(vec3(1.),t/vec3(.056,.064,.027),.8)*mix(vec3(1.),u/vec3(.056,.064,.027),.35)*(.5+.75*g)*.72;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.16,.12,.06)*(.6+g),smoothstep(.6,.75,g)*.45);hoogte=t.g*.03;}
  else if(vS>.5){vec2 mt=vec2(.8,.8),i=floor(p/mt),f=abs(fract(p/mt)-.5)*mt;float vo=1.-smoothstep(.375,.392,max(f.x,f.y)),d=texture2D(korrel,p*.4+hs(i)).g;diffuseColor.rgb*=(.74+.4*g)*(.86+.24*hs(i+.5))*mix(1.,d*2.,.55*ver)*mix(1.,vo*.55+.45,dicht);
    float kauw=smoothstep(.93,.97,rs(p*5.));diffuseColor.rgb*=1.-.25*kauw*ver;hoogte=(vo*.012+d*.01)*dicht;}
  else {float d=texture2D(korrel,p*.5).g;diffuseColor.rgb*=(.84+.3*g)*mix(1.,d*2.,.3*ver);hoogte=d*.006;}`)+'}');if(muur){q.fragmentShader=q.fragmentShader.replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nif(oR>=0.)roughnessFactor=oR;').replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\nif(oR>=0.)metalnessFactor=oM;').replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\nif(oR>=0.)totalEmissiveRadiance=oL.x<0.?vec3(0.):emissive*oL;totalEmissiveRadiance+=oE*dagU;').replace('#include <common>','#include <common>\nuniform float dagU;'),q.uniforms.dagU=dagU;}};m.customProgramCacheKey=()=>'st'+(muur?1:0);return m;};
const steenStof=()=>structuur(new THREE.MeshStandardMaterial({vertexColors:true,roughness:.88,metalness:0,envMapIntensity:.5})),MATS=steenStof();
// bladeren: echte takjes als kaartjes, met wind
const windU={value:0};
function bladStof(map,zwaai){const m=new THREE.MeshStandardMaterial({map,vertexColors:true,alphaTest:.42,side:THREE.DoubleSide,roughness:.7,envMapIntensity:.5});m.onBeforeCompile=q=>{q.uniforms.wind=windU;q.vertexShader=q.vertexShader.replace('#include <common>','#include <common>\nuniform float wind;').replace('#include <begin_vertex>',`#include <begin_vertex>
  {vec3 w=transformed;
  #ifdef USE_INSTANCING
  w=(instanceMatrix*vec4(transformed,1.)).xyz;
  #endif
  transformed.x+=${zwaai};transformed.z+=.6*(${zwaai});}`);q.fragmentShader=q.fragmentShader.replace('#include <normal_fragment_maps>','normal=normalize(vNormal);').replace('#include <opaque_fragment>','outgoingLight+=diffuseColor.rgb*vec3(.07,.09,.02)*reflectedLight.directDiffuse;\n#include <opaque_fragment>');};m.customProgramCacheKey=()=>'blad'+zwaai;return m;}
const MATBLAD=bladStof(foto('blad.webp',true,false),'sin(wind*1.7+w.x*.7+w.z*.5+w.y*.9)*.045');

// ── De stad ──
const N=8,P=64,WEG=8,BINNEN=24,HUIS=20.2,RAND=372,WB=380,SW=290,X=i=>(i-N/2)*P,BX=a=>(a-(N-1)/2)*P;
let zaad=20260;const rnd=()=>{zaad=(zaad*16807)%2147483647;return zaad/2147483647;},rk=a=>a[floor(rnd()*a.length)],rt=(a,b)=>a+rnd()*(b-a);
const dozen=Array.from({length:N*N},()=>[]),schansen=[];
let mal=null;const LAAG={},OUD=[];function doos(x,z,w,d,h){if(mal){mal.d.push({x0:x-w/2,x1:x+w/2,z0:z-d/2,z1:z+d/2,h});return;}const a=floor((x+N*P/2)/P),b=floor((z+N*P/2)/P);if(dozen[b*N+a])dozen[b*N+a].push({x0:x-w/2,x1:x+w/2,z0:z-d/2,z1:z+d/2,h});}
const wallen=[];const BRUG=[[0,-32,1],[0,96,-1],[1,-32,1],[1,96,-1],[0,160,1],[1,-160,-1]];
const inBlok=(x,z)=>{if(buiten(x,z))return LAND.nieuw(vakA(x),vakA(z))&&abs(x-BX(vakA(x)))<BINNEN&&abs(z-BX(vakA(z)))<BINNEN;const a=((x+N*P/2)%P+P)%P-P/2,b=((z+N*P/2)%P+P)%P-P/2;return abs(x)<N*P/2&&abs(z)<N*P/2&&abs(a)<BINNEN&&abs(b)<BINNEN;};
const opSnelweg=(x,z)=>{const m=max(abs(x),abs(z));return m>277&&m<303;};
const ring=(x,z)=>max(abs(x),abs(z)),buiten=(x,z)=>ring(x,z)>=312,vakA=v=>floor(v/P+N/2);
const bruggen=[];
function grond(x,z,hy){if(buiten(x,z))return LAND.grond(x,z);let y=inBlok(x,z)?.18:0;if(hy!==undefined&&ring(x,z)>256)for(const b of bruggen)if(x>=b.x0&&x<=b.x1&&z>=b.z0&&z<=b.z1){const h=b.f(x,z);if(h<=hy+1.15&&h>y)y=h;}
  for(const s of schansen){const dx=x-s.x,dz=z-s.z,l=dx*sin(s.h)+dz*cos(s.h),b=dx*cos(s.h)-dz*sin(s.h);if(abs(b)<s.b/2&&abs(l)<s.l/2)y=max(y,y+(l/s.l+.5)*s.hoog);}return y;}
const RUIT=4; // vakjes per textuur
function ramen(wat){const Q=TEL?256:512,U=Q/128,c=document.createElement('canvas');c.width=c.height=Q*4;const g=c.getContext('2d');g.fillStyle=wat==='lamp'?'#000':wat==='glans'?'rgb(255,225,0)':'#fff';g.fillRect(0,0,Q*4,Q*4);let s=7;
  for(let y=0;y<4;y++)for(let x=0;x<4;x++){s=(s*73+41)%101;const ru=(a,b,w,h,k)=>{g.fillStyle=k;g.fillRect(x*Q+a*U,y*Q+b*U,w*U,h*U);},vl=(a,b,w,h,...k)=>{const q=g.createLinearGradient(0,y*Q+b*U,0,y*Q+(b+h)*U);k.forEach((e,i)=>q.addColorStop(i/(k.length-1),e));g.fillStyle=q;g.fillRect(x*Q+a*U,y*Q+b*U,w*U,h*U);};
    if(wat==='lamp'){if(s%5<2)vl(26,25,76,74,s%2?'#ffc470':'#ffe2ad',s%2?'#b8691f':'#c99a55');}
    else if(wat==='glans'){ru(20,17,88,86,'rgb(0,120,0)');ru(14,102,100,7,'rgb(0,200,0)');ru(26,25,76,74,'rgb(0,14,215)');for(const a of [62])ru(a,25,4,74,'rgb(0,110,0)');if(s%3===0)ru(26,46,76,3,'rgb(0,110,0)');}
    else{vl(20,17,88,86,'#8f8b84','#e9e5dd','#f4f1ea');vl(26,25,76,74,'#41596b','#22323f','#121b22');
      if(s%4===0){vl(26,25,20,74,'#8d877c','#d8d1c3');vl(84,25,18,74,'#8d877c','#cfc8ba');for(let q=0;q<5;q++){ru(28+q*4,25,1,74,'#0002');ru(86+q*4,25,1,74,'#0002');}}
      if(s%7===1){vl(26,25,76,30,'#a49d8e','#ddd6c6');for(let q=0;q<9;q++)ru(26,28+q*3.2,76,.7,'#0003');}
      if(s%5===2){ru(34,78,9,21,'#5b4a38');ru(70,70,16,29,'#3b4a3a');g.fillStyle='#4c6a3c';g.beginPath();g.arc(x*Q+78*U,y*Q+70*U,9*U,0,7);g.fill();}
      ru(62,25,4,74,'#e9e5dd');ru(65,25,1.5,74,'#0005');if(s%3===0){ru(26,46,76,3,'#e9e5dd');ru(26,49,76,1.2,'#0005');}
      vl(26,25,76,9,'#000a','#0000');vl(26,25,5,74,'#0005','#0003');ru(14,102,100,7,'#dcd7cc');ru(14,102,100,1.5,'#fbf8f1');vl(16,109,96,7,'#0007','#0000');}}
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;if(wat!=='glans')t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t;}
const GL=ramen('glans'),RK=ramen(),RL=ramen('lamp'),raamStof=()=>structuur(new THREE.MeshStandardMaterial({vertexColors:true,map:RK,roughnessMap:GL,metalnessMap:GL,roughness:1,metalness:1,envMapIntensity:.85,emissiveMap:RL,emissive:'#ffffff',emissiveIntensity:0}),true),MATRAAM=raamStof();
const BAK=['#9a5340','#a9634c','#7f4435','#c9a877','#b98a63','#8d6a58'];
const winkelRuit=(m,x,z,w,h,y,ri)=>{const u0=30/512,u1=60/512,v0=1-95/512,v1=1-60/512,a=w/2;m.als(4,()=>m.vier([x-a*ri,y,z],[x+a*ri,y,z],[x+a*ri,y+h,z],[x-a*ri,y+h,z],[0,0,ri],'#fff',[u0,v0,u1,v0,u1,v1,u0,v1]));};
const eigenRnd=(x,z)=>{let q=(abs(floor(x*37.3)*7919+floor(z*53.7)*104729)%2147483000)+1;const f=()=>{q=(q*16807)%2147483647;return q/2147483647;};f();f();return f;};
const stuk={};function vak(x,z){if(mal)return mal;const k=floor((x+512)/128)+'_'+floor((z+512)/128);return stuk[k]||(stuk[k]={g:new Bouw(),m:new Bouw(),b:new Bouw()});}
function gebouw(x,z,w,d,h,kleur,dak='#8b8f98',y0=.18){const {g,m}=vak(x,z),a=w/2,b=d/2,y1=y0+h,lg=mal?mal.l:(LAAG[vakA(x)+','+vakA(z)]=LAAG[vakA(x)+','+vakA(z)]||[]),nu=max(1,Math.round(w/3.2))/RUIT,nd=max(1,Math.round(d/3.2))/RUIT,nh=max(1,Math.round(h/3.4))/RUIT;
  m.soort=gevel(kleur);lg.push(mal?[x,z,w,d,h,kleur,y0]:[x-BX(vakA(x)),z-BX(vakA(z)),w,d,h,kleur,y0]);const w4=(p,q,n,u)=>m.vier([p[0],y0,p[1]],[q[0],y0,q[1]],[q[0],y1,q[1]],[p[0],y1,p[1]],n,kleur,[0,0,u,0,u,nh,0,nh]);
  w4([x-a,z+b],[x+a,z+b],[0,0,1],nu);w4([x+a,z-b],[x-a,z-b],[0,0,-1],nu);w4([x+a,z+b],[x+a,z-b],[1,0,0],nd);w4([x-a,z-b],[x-a,z+b],[-1,0,0],nd);
  g.vlak(x,z,w,d,y1,dak);doos(x,z,w,d,y1);return y1;}
function dakrand(x,z,w,d,y,kl){const g=vak(x,z).g;g.blok(x,y+.3,z+d/2-.2,w,.7,.4,kl).blok(x,y+.3,z-d/2+.2,w,.7,.4,kl).blok(x+w/2-.2,y+.3,z,.4,.7,d,kl).blok(x-w/2+.2,y+.3,z,.4,.7,d,kl).blok(x,y-.12,z,w+.5,.22,d+.5,kl).blok(x,y-.34,z,w+.24,.16,d+.24,kl);}
function boom(x,z,s=1,vast=true){for(let i=0;i<16;i++)rnd();const {g,b}=vak(x,z),f=eigenRnd(x,z),V=(a,c)=>a+f()*(c-a),es=f()<.45?.5:0,tint=kies2(f,['#ffffff','#e9f2cf','#f6eec4','#d5e8c8']);
  g.als(7,()=>{g.buis(x,1.5*s,z,.13*s,.25*s,3*s,'#8a7763',9);for(let i=0;i<4;i++){const a=i*1.6+f();g.buis(x+sin(a)*.42*s,3.35*s,z+cos(a)*.42*s,.035*s,.09*s,1.6*s,'#7d6b58',5,cos(a)*.62,-sin(a)*.62);}});
  const n=TEL?26:44,U=new THREE.Vector3(),W=new THREE.Vector3(),C=new THREE.Vector3(),k=new THREE.Color();
  for(let i=0;i<n;i++){const h=1-2*(i+.5)/n,a=i*2.4,r0=Math.sqrt(1-h*h),r=V(.5,1),D=[sin(a)*r0,h,cos(a)*r0],B=V(1.5,2.1)*s/2;C.set(x+D[0]*r*1.75*s,4.45*s+D[1]*r*1.45*s,z+D[2]*r*1.75*s);
    U.set(D[0]+V(-.6,.6),D[1]*.8+V(.1,.8),D[2]+V(-.6,.6)).normalize();W.set(V(-1,1),V(-.4,.4),V(-1,1)).cross(U).normalize();k.set(tint).multiplyScalar(.45+.55*r*(.72+.28*D[1]));
    const q=(p,o)=>[C.x+W.x*p*B+U.x*o*B,C.y+W.y*p*B+U.y*o*B,C.z+W.z*p*B+U.z*o*B],N=new THREE.Vector3(D[0],D[1]+.35,D[2]).normalize().toArray();b.vier(q(-1,-1),q(1,-1),q(1,1),q(-1,1),N,k,[es+.005,.508,es+.495,.508,es+.495,.995,es+.005,.995]);}
  if(vast)doos(x,z,.7,.7,5);}
const kies2=(f,a)=>a[floor(f()*a.length)];
function palm(x,z,h=rt(6,9)){const {g,b:bl}=vak(x,z),a=rnd()*6,b=rt(.2,.9);for(let i=0;i<10;i++)rnd();const f=eigenRnd(x,z);let px=x,pz=z;g.als(7,()=>{g.vorm(rooster((u,v)=>{const o=b*u*u,w=.125+.1*(1-u)**2+(u<.06?.08*(1-u/.06):0)+.012*(floor(u*18+.5)%2),q=v*2*PI;return[x+sin(a)*o+sin(q)*w,h*u,z+cos(a)*o+cos(q)*w];},18,9,true),null,'#a08b74');g.buis(x+sin(a)*b,h-.12,z+cos(a)*b,.2,.13,.5,'#8d8a58',8);});px=x+sin(a)*b;pz=z+cos(a)*b;
  const n=TEL?12:17;for(let i=0;i<n;i++){const w=i*2.4+a,laag=i/n,l=2.7+f()*.7,op=1.15-laag*1.25,s=sin(w),c=cos(w),P=[];let r=.05,y=h+.05,hk=op;for(let q=0;q<=4;q++){P.push([r,y]);r+=cos(hk)*l/4;y+=sin(hk)*l/4;hk-=.42+.1*f();}
    const k=new THREE.Color(laag>.85?'#cdb27a':'#e6f0cf').multiplyScalar(.95-laag*.3);
    for(let q=0;q<4;q++)for(const zij of [1,-1]){const br=.62,zk=.2,pt=(i2,o)=>[px+s*P[i2][0]+c*o*zij*br,P[i2][1]-(o?zk:0),pz+c*P[i2][0]-s*o*zij*br],u0=.02+q*.24,u1=u0+.24,v=.25,v2=.25+zij*.235;bl.vier(pt(q,0),pt(q+1,0),pt(q+1,1),pt(q,1),new THREE.Vector3(s*.5,.85,c*.5).normalize().toArray(),k,[u0,v,u1,v,u1,v2,u0,v2]);}}}
function bord(tekst,x,y,z,ry,w,h,bg,fg){const c=document.createElement('canvas');c.width=512;c.height=Math.round(512*h/w);const g=c.getContext('2d');g.fillStyle=bg;g.fillRect(0,0,512,c.height);g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';let f=c.height*.62;g.font='900 '+f+'px system-ui,sans-serif';const b=g.measureText(tekst).width;if(b>470){f*=470/b;g.font='900 '+f+'px system-ui,sans-serif';}g.fillText(tekst,256,c.height/2+f*.04);
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:t,fog:true}));m.position.set(x,y,z);m.rotation.y=ry;mal?mal.extra.push(m):S.add(m);}
const KL=['#e8dcc4','#9a5340','#d8cbb4','#c9a877','#c8c9c6','#e9b99a','#8d6a58','#dfd8cb','#b98a63','#aeb8bd','#a9634c','#efe6d2'];
function huizenrij(x,z,lang,ri){ // rij grachtenhuizen; ri: kant waar de voordeur zit
  let l=-lang/2;while(l<lang/2-4){const w=min(rt(5.2,7),lang/2-l),h=rt(7,12.5),k=rk([...BAK,...BAK,'#e8dcc4','#e9b99a','#d8dcd8','#c7d2cc']),d=9,zij=ri%2===1,cx=x+(zij?0:l+w/2),cz=z+(zij?l+w/2:0),g=vak(cx,cz).g;
    const y=gebouw(cx,cz,zij?d:w-.12,zij?w-.12:d,h,k,'#7a3f35');
    // puntdak
    const a=w/2,b=d/2,t=y+3.4,M=mat(cx,0,cz,0,zij?PI/2:0,0),V=(...q)=>new THREE.Vector3(...q).applyMatrix4(M).toArray(),n=(...q)=>new THREE.Vector3(...q).normalize().transformDirection(M).toArray(),dk=rk(['#a4473a','#7d4038','#5d6570','#b45a3f']);
    g.als(6,()=>{const ov=.3,yo=y-ov*3.4/a;g.vier(V(-a-ov,yo,b+.25),V(0,t+.02,b+.25),V(0,t+.02,-b-.25),V(-a-ov,yo,-b-.25),n(-3.4,a,0),dk);g.vier(V(a+ov,yo,-b-.25),V(0,t+.02,-b-.25),V(0,t+.02,b+.25),V(a+ov,yo,b+.25),n(3.4,a,0),dk);});g.soort=BAK.includes(k)?10:8;
    g.vier(V(-a,y,b),V(a,y,b),V(0,t,b),V(0,t,b),n(0,0,1),k);g.vier(V(a,y,-b),V(-a,y,-b),V(0,t,-b),V(0,t,-b),n(0,0,-1),k);g.soort=0;
    const wb=(X,Y,Z,W,H,D,K)=>g.vorm(new THREE.BoxGeometry(W,H,D),M.clone().multiply(mat(X,Y,Z)),K),vk=ri===0||ri===1?1:-1;for(const e of [1,-1]){wb(0,y-.05,e*(b+.1),w-.1,.28,.3,'#efe9dc');wb(0,.5,e*(b+.05),w-.1,.75,.16,'#6f6a63');const q=e*(b+.03);g.vorm(new THREE.CircleGeometry(.48,18),M.clone().multiply(mat(0,y+1.25,q,0,e<0?PI:0)),'#efe9dc');g.vorm(new THREE.CircleGeometry(.36,18),M.clone().multiply(mat(0,y+1.25,q+e*.012,0,e<0?PI:0)),'#1b2731');}wb(a*.45,t-.5,-b*.3,.7,1.9,.7,'#8a5143');wb(a*.45,t+.5,-b*.3,.85,.14,.85,'#d5cfc3');
    const vx=[0,1,0,-1][ri],vz=[1,0,-1,0][ri],zx=zij?0:-a*.4,zz=zij?-a*.4:0;g.blok(cx+vx*4.55+zx,1.38,cz+vz*4.55+zz,zij?.2:1.3,2.4,zij?1.3:.2,rk(['#2c5a4b','#27406b','#7a2f33','#333'])).blok(cx+vx*4.54+zx,1.5,cz+vz*4.54+zz,zij?.14:1.7,2.75,zij?1.7:.14,'#efe9dc').blok(cx+vx*4.9+zx,.27,cz+vz*4.9+zz,zij?.8:1.7,.2,zij?1.7:.8,'#8f8a82').blok(cx+vx*4.66+zx+(zij?0:.45),1.4,cz+vz*4.66+zz+(zij?.45:0),.07,.07,.07,'#d9b65a');
    l+=w;}
}
const golf=(()=>{const n=128,c=document.createElement('canvas');c.width=c.height=n;const g=c.getContext('2d'),I=g.createImageData(n,n),W=[[3,1,1],[1,4,.8],[-5,3,.55],[7,-6,.35],[2,9,.3],[-11,5,.2]];for(let y=0;y<n;y++)for(let x=0;x<n;x++){let dx=0,dy=0;for(const [a,b,h] of W){const q=cos((a*x+b*y)/n*2*PI+a*b)*h;dx+=q*a*.09;dy+=q*b*.09;}const l=hypot(dx,dy,1),i=(y*n+x)*4;I.data[i]=127-dx/l*127;I.data[i+1]=127-dy/l*127;I.data[i+2]=127+127/l;I.data[i+3]=255;}g.putImageData(I,0,0);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(110,110);return t;})();
const golf2=golf.clone();golf2.repeat.set(2.6,2.6);const WATER=new THREE.MeshStandardMaterial({color:'#1d5a66',roughness:.08,metalness:.3,envMapIntensity:1.2,normalMap:golf2,normalScale:new THREE.Vector2(.1,.1)});
function vijver(x,z,r0,y){const m=new THREE.Mesh(new THREE.CircleGeometry(r0,36),WATER);m.rotation.x=-PI/2;m.position.set(x,y,z);m.receiveShadow=true;mal?mal.extra.push(m):S.add(m);}
const GRASBLOK={};
const LAND=window.BlazeLand({THREE,S,TEL,Bouw,MATS,korrelU,grasU,RUISG,RELIEF,steenStof,raamStof,gevel});
function nieuwBlok(soort,x,z,g){const onder=(k,q=1)=>g.als(q,()=>g.vlak(x,z,41,41,.2,k)),lig=(a,b)=>g.blok(x+a,.45,z+b,.7,.1,1.9,'#f3efe6').blok(x+a,.62,z+b-.75,.7,.3,.1,'#f3efe6',0,-.5),haag=(a,b,w,d,h=1.1)=>{g.als(5,()=>g.blok(x+a,.2+h/2,z+b,w,h,d,'#4c6b34'));doos(x+a,z+b,w,d,h+.2);};
  if(soort==='wolken'){onder('#aaa69d');const k=rk([...GLAZEN,...GLAZEN,...BAND,'#d9d2c4','#b9a892']),v=floor(rnd()*3),kr='#d6d2c8';
    if(v<2){const h=rt(70,125);let y=gebouw(x,z,33,33,rt(9,14),'#cfc8ba');dakrand(x,z,33,33,y,kr);const w=v?20:24;let y2=gebouw(x,z,w,w,h*.62,k,'#6f757b',y);dakrand(x,z,w,w,y2,kr);const y3=gebouw(x,z,w-6,w-6,h*.38,k,'#6f757b',y2);dakrand(x,z,w-6,w-6,y3,kr);g.blok(x,y3+1.4,z,5,2.8,6,'#8d9399').buis(x+2,y3+9,z,.12,.28,15,'#c4ccd2',6);for(const e of [-1,1]){g.blok(x+e*(w/2+.12),y+h*.31,z,.3,h*.62,1,kr).blok(x,y+h*.31,z+e*(w/2+.12),1,h*.62,.3,kr);}}
    else{for(const e of [-1,1]){const h=rt(55,115),y=gebouw(x+e*9.7,z+e*4,16,24,h,k,'#6f757b');dakrand(x+e*9.7,z+e*4,16,24,y,kr);g.blok(x+e*9.7,y+1.2,z+e*4,6,2.4,8,'#8d9399');}g.als(2,()=>g.vlak(x+9,z-14,16,9,.22,'#6d8f45'));boom(x+6,z-15,.8);boom(x+13,z-14,.9);boom(x-10,z+16,.8);}
    g.blok(x,2.6,z+17.2,14,.25,2,'#23262a');}
  if(soort==='hotel'){onder('#d8c9ad');const k=rk([...BAND,'#f0d3bf','#cfe3de','#f1e0b4']),h=rt(17,38),y=gebouw(x,z-11,38,15,h,k);dakrand(x,z-11,38,15,y,'#f4f1ea');const n=Math.round(h/3.4),f=h/n;for(let q=1;q<n;q++)for(const e of [-14,-7,0,7,14])g.blok(x+e,.18+q*f,z-2.7,5.2,.18,1.7,'#f4f1ea').blok(x+e,.18+q*f+.55,z-1.9,5.2,.7,.05,'#b9d3d8');
    g.blok(x,3.4,z-1.6,9,.3,4,'#f4f1ea');for(const e of [-4,4])g.buis(x+e,1.8,z+.2,.12,.12,3.1,'#f4f1ea',8);g.blok(x+8,.28,z+9,15,.16,9,'#efe9da');g.als(0,()=>g.vlak(x+8,z+9,13.4,7.4,.37,'#2f9fb0'));for(let q=0;q<5;q++)lig(2+q*3,16.4);for(const [a,b] of [[-16,5],[-8,16],[-17,16],[18,3],[-4,6]])palm(x+a,z+b);haag(-19.6,10,1,18);bord(kies2(rnd,['HOTEL ZONNEKUST','HOTEL PALMZICHT','HOTEL OCEAAN','BLAZE HOTEL']),x,y-1.6,z-3.35,0,13,1.9,'#1c2024','#f4e9cf');}
  if(soort==='villa'){onder('#6d9545',2);const Z=[[-10.5,-10.5],[10.5,-10.5],[-10.5,10.5],[10.5,10.5]];for(const [a,b] of Z){const k=rk(['#efece4','#e6d8c3','#d9dcdc','#e9cdb4','#cfd6cf']),e=sign(b),t=rnd()<.5?1:-1,y=gebouw(x+a+t*1.5,z+b+e*2,12,9,3.5,k,'#5c5f63');g.blok(x+a+t*1.5,y+.1,z+b+e*2,12.8,.22,9.8,'#f1eee7');const y2=gebouw(x+a+t*3.5,z+b+e*2.6,7,7,3.1,k,'#5c5f63',y+.2);g.blok(x+a+t*3.5,y2+.1,z+b+e*2.6,7.9,.22,7.9,'#f1eee7');
      g.blok(x+a-t*2.5,.24,z+b-e*5.4,7,.12,4.4,'#e4dccb');g.vlak(x+a-t*2.5,z+b-e*5.4,5.8,3.2,.31,'#2f9fb0');g.vlak(x+a+t*5,z+b+e*8.2,3.2,4,.22,'#b9b2a4');haag(a,b*0+e*.55,17,.7,1);palm(x+a+t*7.6,z+b-e*5,rt(5,8));if(rnd()<.6)boom(x+a-t*7.6,z+b+e*7,.7);}haag(0,0,.7,38,1.2);}
  if(soort==='loods'){onder('#8f8d88',11);const kl=['#7a3b2e','#2f4f66','#9a7a3a','#4f5d52','#8b8f94','#a5a8a9'],bak=(a,b,y,ry)=>{const k=rk(kl),w=ry?6.1:2.45,d=ry?2.45:6.1;g.als(8,()=>g.blok(x+a,.2+1.3+y*2.62,z+b,w,2.58,d,k));if(!y)doos(x+a,z+b,w,d,2.8);for(let q=-2;q<3;q++)g.blok(x+a+(ry?q*1.15:0),1.5+y*2.62,z+b+(ry?0:q*1.15),ry?.08:w+.06,2.5,ry?d+.06:.08,k);},v=floor(rnd()*3);
    const hal=(a,b,w,d,h,k)=>{g.als(8,()=>g.blok(x+a,.2+h/2,z+b,w,h,d,k));doos(x+a,z+b,w,d,h+.2);(mal||{l:[]}).l.push([a,b,w,d,h,'#a39d92',.2]);g.vier([x+a-w/2-.3,h+.1,z+b+d/2+.3],[x+a+w/2+.3,h+.1,z+b+d/2+.3],[x+a+w/2+.3,h+2.2,z+b],[x+a-w/2-.3,h+2.2,z+b],[0,.95,.3],'#7d8489').vier([x+a+w/2+.3,h+.1,z+b-d/2-.3],[x+a-w/2-.3,h+.1,z+b-d/2-.3],[x+a-w/2-.3,h+2.2,z+b],[x+a+w/2+.3,h+2.2,z+b],[0,.95,-.3],'#737a7f');for(const e of [-1,1])g.vier([x+a+e*w/2,h+.1,z+b+d/2],[x+a+e*w/2,h+.1,z+b-d/2],[x+a+e*w/2,h+2.2,z+b],[x+a+e*w/2,h+2.2,z+b],[e,0,0],k).vier([x+a+e*w/2,h+.1,z+b-d/2],[x+a+e*w/2,h+.1,z+b+d/2],[x+a+e*w/2,h+2.2,z+b],[x+a+e*w/2,h+2.2,z+b],[e,0,0],k);for(let q=0;q<floor(w/7);q++)g.blok(x+a-w/2+4+q*7,2.3,z+b+d/2+.03,4.4,4.2,.1,'#4a5157');};
    if(v===0){hal(0,-9,38,20,8,'#b3ada0');for(let q=0;q<9;q++)for(let y=0;y<1+floor(rnd()*3);y++)bak(-17+q*4.2,12,y,false);}
    if(v===1){hal(-10,0,18,38,7,'#8fa0a6');for(let q=0;q<5;q++)for(const e of [6,14.5])for(let y=0;y<1+floor(rnd()*3);y++)bak(e,-16+q*7,y,true);}
    if(v===2){for(let q=0;q<4;q++)for(const e of [-16,-8.6])for(let y=0;y<1+floor(rnd()*3);y++)bak(e,-15+q*8,y,true);const c='#c79a34';for(const a of [-14,10])for(const b of [-15,15]){g.blok(x+a+4,8,z+b,.7,15.6,.7,c);doos(x+a+4,z+b,.9,.9,16);}g.blok(x+2,16,z-15,26,1.3,.9,c).blok(x+2,16,z+15,26,1.3,.9,c).blok(x+4,17.2,z,1.6,1.3,38,c).blok(x+4,15.6,z+3,3,2,3,'#33373c').blok(x+4,11.5,z+3,.08,7,.08,'#222');bak(4,3,2,false);hal(14,0,10,24,6,'#a39d92');}}
  if(soort==='parkeer'){onder('#5b5e62',3);for(const b of [-16,-3,3,16])for(let q=-6;q<=6;q++)g.vlak(x+q*3,z+b,.12,5,.225,'#e8e4da');for(const [a,b] of [[-10,0],[10,0]])g.buis(x+a,4,z+b,.08,.12,7.6,'#8d949b',8).blok(x+a,7.8,z+b,.3,.12,3,'#8b9196');for(const a of [-19,19])for(const b of [-12,0,12])boom(x+a,z+b,.7);}
  if(soort==='boerderij'){for(const [a,b,w,d,h,k,dk] of [[-4.5,-3,10,8,4.6,'#8d4a38','#4d3a33'],[5.5,3,8,14,5.4,'#6a4a34','#54585c']]){gebouw(x+a,z+b,w,d,h*.62,k,dk);const n=d>w,Y=h*.62+.18,T=Y+h*.6,u=n?w/2+.4:d/2+.4,l=n?d/2+.4:w/2+.4,P3=(p,q,y)=>n?[x+a+p,y,z+b+q]:[x+a+q,y,z+b-p];for(const e of [-1,1])g.als(6,()=>g.vier(P3(e*u,-e*l,Y-.2),P3(0,-e*l,T),P3(0,e*l,T),P3(e*u,e*l,Y-.2),n?[e*.7,.7,0]:[0,.7,-e*.7],dk));for(const e of [-1,1])g.vier(P3(-u+.4,e*(l-.4),Y),P3(u-.4,e*(l-.4),Y),P3(0,e*(l-.4),T-.1),P3(0,e*(l-.4),T-.1),n?[0,0,e]:[e,0,0],k).vier(P3(u-.4,e*(l-.4),Y),P3(-u+.4,e*(l-.4),Y),P3(0,e*(l-.4),T-.1),P3(0,e*(l-.4),T-.1),n?[0,0,e]:[e,0,0],k);}
    g.buis(x-8,3.2,z+7,1.6,1.6,6.4,'#b9bec2',18).buis(x-8,6.9,z+7,.2,1.65,1,'#9aa1a6',18);doos(x-8,z+7,3,3,7);for(let q=0;q<5;q++)g.buis(x-2+q*1.5,.72,z+9.5,.6,.6,1.1,'#c9a94f',14,0,PI/2);}}
const NBL=['wolken','hotel','villa','loods','parkeer','boerderij'];
function maakBlok(a,b,wens){const x=BX(a),z=BX(b),g=vak(x,z).g,naam=a+','+b;let soort=wens||{'3,3':'politie','4,4':'garage','1,1':'veld','4,3':'plein','3,4':'park','6,1':'molen','6,6':'schans','1,5':'park','0,3':'schans','2,6':'winkel','5,2':'winkel','4,5':'winkel','2,1':'waterval','5,4':'auto','3,5':'huis','6,4':'huis','4,2':'toren'}[naam]||rk(['huis','huis','flat','flat','toren','winkel']);
  if(NBL.includes(soort))nieuwBlok(soort,x,z,g);if(soort==='boerderij')return;
  g.als(1,()=>g.blok(x,.02,z,48,.32,48,'#c4bcae'));g.blok(x,.03,z,48.5,.26,48.5,'#a39d92');
  const onder=k=>g.als(['huis','park','veld','molen','waterval'].includes(soort)?2:1,()=>g.vlak(x,z,41,41,.2,k));
  if(['huis','park','molen','waterval'].includes(soort))GRASBLOK[a+','+b]=soort;
  if(soort==='huis'){onder('#6f9a48');huizenrij(x,z+15.6,40,0);huizenrij(x,z-15.6,40,2);huizenrij(x+15.6,z,20,1);huizenrij(x-15.6,z,20,3);boom(x-4,z-3);boom(x+5,z+4);}
  if(soort==='flat'){onder('#b9b4aa');for(const [i,j] of [[-1,-1],[1,-1],[-1,1],[1,1]]){const h=rt(11,30),w=rt(13,17),d=rt(13,17),k=rk(KL),cx=x+i*(HUIS-w/2),cz=z+j*(HUIS-d/2),y=gebouw(cx,cz,w,d,h,k);dakrand(cx,cz,w,d,y,'#cfc8ba');if(rnd()<.8){const nh=Math.round(h/3.4),fh=h/nh;for(let q=1;q<nh;q++)for(const s of [-1,1])g.blok(cx,.18+q*fh,cz+s*(d/2+.5),w*.8,.16,1.1,'#f4efe6').blok(cx,.18+q*fh+.5,cz+s*(d/2+1),w*.8,.75,.05,'#a9c6d4');}g.blok(cx+2,y+.8,cz-1,3,1.6,2.4,'#9aa1a8');}}
  if(soort==='toren'){onder('#bdb9b2');const k=rk([...GLAZEN,...BAND]),h=rt(34,56);let y=gebouw(x,z,30,30,9,k);const y2=gebouw(x,z,21,21,h,k,'#7e8a96',y);gebouw(x,z,13,13,7,'#fff6e6','#68737e',y2);g.buis(x,y2+12,z,.15,.3,10,'#d14b3c',5);for(const i of [-1,1])for(const j of [-1,1])boom(x+i*18,z+j*18,.8);}
  if(soort==='winkel'){onder('#c5b9a4');const nm=naam==='2,6'?["Faro's Pizza",'Bakker Bol','Fietsen & Zo']:naam==='5,2'?['IJs van Sana','Speelgoedhal','Burgerbar']:naam==='4,5'?['RYANAPPZ1','Kledingwinkel','Blasterwinkel']:['Kaasboer','Supermarkt','Boekwinkel'];
    [-13.4,0,13.4].forEach((o,i)=>{const k=rk(KL),y=gebouw(x+o,z+7,13,20,rt(6,9.5),k);dakrand(x+o,z+7,13,20,y,k);const s=rk(['#6e2620','#1f3f3f','#2a2c30','#2b3f5c']);for(let q=0;q<6;q++)g.blok(x+o-5+q*2,3.6,z+17.9,2,.18,2.2,q%2?'#fff6e6':s,0,.25);bord(nm[i],x+o,5.1,z+17.12,0,10,1.7,s,'#fff');{const m=vak(x+o,z+7).m;g.blok(x+o,2,z+17.03,11.6,3.7,.1,'#23282d');for(const [q,b] of [[-3.85,3.5],[3.85,3.5],[0,1.9]])winkelRuit(m,x+o+q,z+17.1,b,q?2.5:3,q?.95:.4,1);g.blok(x+o,.55,z+17.12,11.6,.6,.14,'#4a4440').blok(x+o,3.95,z+17.14,11.8,.22,.2,'#d9d3c7');}});for(let i=-2;i<3;i++)boom(x+i*8,z-14,.85);}
  if(soort==='politie'){onder('#b3bac3');const y=gebouw(x,z-6,34,20,10,'#dfe8f2');dakrand(x,z-6,34,20,y,'#2756a8');bord('POLITIE',x,8.4,z+4.12,0,16,2.4,'#2756a8','#fff');g.buis(x-12,8,z+14,.12,.15,16,'#ddd',6);g.blok(x-10,15.6,z+14,4,.75,.08,'#ae1c28').blok(x-10,14.9,z+14,4,.75,.08,'#f4f4f2').blok(x-10,14.2,z+14,4,.75,.08,'#21468b');}
  if(soort==='garage'){onder('#a8a49c');gebouw(x-9,z-9,20,18,8,'#8d6a58');gebouw(x+11,z-10,16,16,14,'#f3ead7');g.blok(x-9,2.8,z+.1,9,5.2,.3,'#4a5360');bord('Sana Garage',x-9,6.7,z+.15,0,14,1.9,'#1c2024','#e9e4d8');g.vlak(x-9,z+9,14,14,.24,'#8c8a86');}
  if(soort==='plein'){onder('#dcc9a6');for(let i=-2;i<3;i++)g.vlak(x+i*8,z,3,41,.22,'#cbb48c');g.buis(x,.6,z,6,6.3,1,'#a9b3ba',20).buis(x,2.2,z,.6,1,3,'#c4ccd2',10).buis(x,3.7,z,2.2,.5,.6,'#c4ccd2',14);doos(x,z,11,11,1.4);vijver(x,z,5.5,1.12);for(const i of [-1,1])for(const j of [-1,1]){boom(x+i*16,z+j*16);g.blok(x+i*9,.6,z+j*14,3,.2,.9,'#8a5a34').blok(x+i*9,.35,z+j*14,2.6,.4,.6,'#555');}}
  if(soort==='park'){onder('#6a9b45');g.vlak(x,z,4,41,.23,'#d9c79b').vlak(x,z,41,4,.24,'#d9c79b');g.buis(x+11,.2,z+11,6.75,6.9,.12,'#a79e8c',26);vijver(x+11,z+11,6.5,.27);for(let i=0;i<13;i++){const px=rt(-18,18),pz=rt(-18,18);if(abs(px)>3.4&&abs(pz)>3.4&&hypot(px-11,pz-11)>8)boom(x+px,z+pz,rt(.8,1.3));}for(let i=0;i<40;i++){const px=rt(-18,18),pz=rt(-19,-4);const bk=rk(['#ff8a1f','#ff5a6e','#ffd23f','#fff']);if(abs(px)>3)for(let q=0;q<6;q++)g.vorm(new THREE.SphereGeometry(.055,6,4),mat(x+px+sin(q*2.4)*.05*q,.42+.03*(q%3),z+pz+cos(q*2.4)*.05*q),bk);}}
  if(soort==='veld'){onder('#5b9a3e');for(let i=-3;i<4;i+=2)g.vlak(x+i*5.8,z,5.8,41,.22,'#64b352');g.vlak(x,z,.3,40,.26,'#fff');for(const s of [-1,1]){g.vlak(x+s*20,z,.3,40,.26,'#fff').vlak(x,z+s*20,40,.3,.26,'#fff');g.buis(x+s*19,1.5,z-3.5,.12,.12,2.8,'#fff',6).buis(x+s*19,1.5,z+3.5,.12,.12,2.8,'#fff',6).blok(x+s*19,2.9,z,.2,.2,7.2,'#fff');g.buis(x+s*20,7,z+s*20,.25,.35,14,'#ccc',6).blok(x+s*20,14,z+s*20,3,1.6,.5,'#fff6d8',PI/4);}}
  if(soort==='molen'){onder('#719f4a');['#ff5a4d','#ffd23f','#ff8ac0','#ff8a1f','#fff','#9a5bd0'].forEach((k,i)=>{for(let j=0;j<20;j++)for(const s of [-1,1])if(s*9>-20){g.blok(x-18+i*3,.55,z+s*(4+j*.75),.35,.5,.35,k);}});g.buis(x+10,6.5,z,3,5,12.6,'#8a4d38',8).buis(x+10,14,z,.6,3.3,2.8,'#4b4038',8);doos(x+10,z,8.5,8.5,15);g.blok(x+10,1.4,z+4.8,1.6,2.4,.5,'#2c5a4b');}
  if(soort==='waterval'){onder('#6a9b45');const rots=(a,y,b,q)=>{const o=new THREE.SphereGeometry(1,26,18),P=o.attributes.position,f=rnd()*9;for(let i=0;i<P.count;i++){const X=P.getX(i),Y=P.getY(i),Z=P.getZ(i),m=1+.15*sin(X*4+f)*cos(Z*3+f)+.11*cos(Y*6+Z*3+f)+.05*abs(sin(X*9+Y*7+f))-.05*abs(sin(Y*13-Z*8+f));P.setXYZ(i,P.getX(i)*m,P.getY(i)*m,P.getZ(i)*m);}o.scale(q,q*rt(1,1.25),q);o.computeVertexNormals();g.vorm(o,mat(x+a,y,z+b,0,rnd()*6),rk(['#8b8478','#7b766d','#98907f']));};
    g.als(9,()=>{for(let i=-3;i<=3;i++){rots(i*5.6,3,-13.5+abs(i)*.5,6);rots(i*5.2,9,-15,5.2);if(abs(i)<3)rots(i*5,14,-16,4.2);}for(let i=0;i<13;i++){const t=i/13*PI*2;if(cos(t)>-.7)rots(sin(t)*10.2,.2,3+cos(t)*8.6,rt(.7,1.5));}});
    vijver(x,z+3,9.7,.36);for(let i=0;i<9;i++)boom(x+rt(-17,17),z-17+rt(-1,1),rt(.5,.7),false);boom(x-16,z+12);boom(x+16,z+12);boom(x-17,z);boom(x+17,z+1);
    doos(x,z-14,40,13,17);for(const i of [-1,1])for(const j of [4,14])g.blok(x+i*13,.62,z+j,.6,.12,2.2,'#8a5a34').blok(x+i*13,.4,z+j,.4,.4,1.8,'#3b4048');bord('WATERVAL',x+11,1.7,z+19,0,4,.8,'#5b4632','#fff6e6');g.buis(x+9.4,.9,z+18.9,.07,.07,1.7,'#5b4632',6).buis(x+12.6,.9,z+18.9,.07,.07,1.7,'#5b4632',6);}
  if(soort==='auto'){onder('#c9c5bd');const y=gebouw(x,z-10,38,17,9,'#eef3f7');dakrand(x,z-10,38,17,y,'#e5533d');bord('AUTOWINKEL',x,7.4,z-1.4,0,18,2.4,'#e5533d','#fff');for(const o of [-13,-4.5,4.5,13])g.buis(x+o,.3,z+8,3.4,3.6,.3,'#3b4048',24);for(const o of [-19,19])for(let q=0;q<4;q++)g.buis(x+o,2.5,z-2+q*6,.05,.05,5,'#ddd',5).blok(x+o+.6,4.5,z-2+q*6,1.2,.8,.05,['#ff8a1f','#2f7dc4','#ffd23f','#e5533d'][q]);}
  if(soort==='schans'){onder('#8d9298');for(let i=-3;i<4;i++)g.vlak(x+i*5.5,z-15,.25,8,.23,'#fff');schans(x-9,z+2,0);schans(x+9,z+2,PI);}
  // lantaarns en stoepbomen
  for(const [i,j] of [[-1,-1],[1,1]]){const lx=x+i*22.6,lz=z+j*22.6;g.buis(lx,2.8,lz,.09,.13,5.4,'#3d4a58',6).bol(lx,5.65,lz,.3,'#efe6cf',2);}
  if(soort==='loods')return;
  if(soort!=='schans')for(const o of [-15,-5,5,15])palm(x+o,z+22.9*(o%2?1:-1)*(a%2?1:-1));
  if(soort!=='schans')for(const o of [-9,9]){const hx=x+22.9*(b%2?1:-1);palm(hx,z+o);g.blok(x-22.4*(b%2?1:-1),.62,z+o,.6,.12,2.2,'#8a5a34').blok(x-22.4*(b%2?1:-1),.4,z+o,.4,.4,1.8,'#3b4048');}
}
function schans(x,z,h,l=11,b=6.5,hoog=3){schansen.push({x,z,h,l,b,hoog});const g=vak(x,z).g,y=grond(x-sin(h)*(l/2-.01),z-cos(h)*(l/2-.01)),M=mat(x,y,z,0,h,0),V=(...q)=>new THREE.Vector3(...q).applyMatrix4(M).toArray(),n=(...q)=>new THREE.Vector3(...q).normalize().transformDirection(M).toArray(),a=b/2,L=l/2;
  for(let i=0;i<4;i++){const z0=-L+i*l/4,z1=z0+l/4,y0=i*hoog/4,y1=y0+hoog/4;g.vier(V(-a,y0,z0),V(-a,y1,z1),V(a,y1,z1),V(a,y0,z0),n(0,l,-hoog),i%2?'#8b8d8c':'#7d7f7f');}
  g.vier(V(-a,0,L),V(a,0,L),V(a,hoog,L),V(-a,hoog,L),n(0,0,1),'#5d5f60');g.vier(V(a,0,L),V(a,0,-L),V(a,0,-L),V(a,hoog,L),n(1,0,0),'#666869');g.vier(V(-a,0,-L),V(-a,0,L),V(-a,hoog,L),V(-a,0,-L),n(-1,0,0),'#666869');}
// een mal is een kant-en-klaar huizenblok; het eiland gebruikt die overal opnieuw, gedraaid
// Spullen op de stoep: prullenbakken, brandkranen, paaltjes, bloembakken, krantenkasten en kliko's
function stoepSpul(x,z){const g=vak(x,z).g,f=eigenRnd(x+3.7,z+9.1),R0=22.9;for(let k=0;k<4;k++){const zet=(u,doe)=>{const [a,b]=[[u,R0],[R0,-u],[-u,-R0],[-R0,u]][k];doe(x+a,z+b,k%2);};
  for(const u of [-17.5,-10,-3.5,4,11,17]){const w=f(),q=u+(f()-.5)*3;if(w<.2)zet(q,(a,b)=>g.buis(a,.62,b,.24,.2,.86,'#2c3a34',12).buis(a,1.07,b,.27,.27,.06,'#1b2420',12));
    else if(w<.32)zet(q,(a,b)=>g.buis(a,.5,b,.12,.14,.62,'#c9a227',10).bol(a,.84,b,.13,'#c9a227').buis(a,.6,b,.05,.05,.42,'#a5851d',8,PI/2).buis(a,.6,b,.05,.05,.42,'#a5851d',8,0,PI/2));
    else if(w<.5)zet(q,(a,b,o)=>{g.als(9,()=>g.blok(a,.42,b,o?.6:1.9,.48,o?1.9:.6,'#a49c90'));g.als(5,()=>{for(const e of [-.6,0,.6])g.bol(a+(o?0:e),.8,b+(o?e:0),.32,'#4d7136');});});
    else if(w<.62)zet(q,(a,b,o)=>{for(const [e,kl] of [[-.32,'#a33a2c'],[.32,'#2d5c86']])g.blok(a+(o?0:e),.72,b+(o?e:0),.46,.86,.42,kl).blok(a+(o?0:e),.24,b+(o?e:0),.3,.14,.3,'#24272a').blok(a+(o?0:e),.9,b+(o?e:0),.34,.34,.45,'#c9ced0');});
    else if(w<.74)zet(q,(a,b,o)=>{for(const [e,kl] of [[-.4,'#33463a'],[.4,'#3a3d40']])g.blok(a+(o?0:e),.68,b+(o?e:0),.56,.96,.6,kl).blok(a+(o?0:e),1.2,b+(o?e:0),.62,.08,.68,kl,0,.06);});
    else if(w<.86)zet(q,(a,b,o)=>{for(const e of [-1.2,0,1.2])g.buis(a+(o?0:e),.6,b+(o?e:0),.055,.065,.84,'#3b3f43',8).buis(a+(o?0:e),.93,b+(o?e:0),.068,.068,.07,'#d9d6cc',8);});}}}
function maakMal(soort){const M=mal={g:new Bouw(),m:new Bouw(),b:new Bouw(),d:[],l:[],extra:[]},g=M.g;maakBlok(3.5,3.5,soort);if(soort!=='boerderij')stoepSpul(BX(3.5),BX(3.5));
  if(soort!=='boerderij'){g.als(3,()=>g.vlak(0,28,64,8,0,'#54524e').vlak(0,-28,64,8,0,'#54524e').vlak(28,0,8,48,0,'#54524e').vlak(-28,0,8,48,0,'#54524e'));const zb=rnd()<.6;
    for(const e of [-1,1]){for(let q=-3;q<=3;q++){g.vlak(e*31.92,q*6,.16,3,.04,'#f4efe2').vlak(q*6,e*31.92,3,.16,.04,'#f4efe2');}if(zb)for(let q=0;q<4;q++){g.vlak(e*(31.4-q*2),-22.5,1,2.6,.045,'#f1ede2').vlak(22.5,e*(31.4-q*2),2.6,1,.045,'#f1ede2');}}}
  mal=null;const o={delen:[[M.g,MATS],[M.m,MATRAAM],[M.b,MATBLAD]].filter(q=>q[0].p.length).map(([q,m])=>[q.klaar(),m]),d:M.d,l:M.l,extra:M.extra,grond:{park:'#557a3a',villa:'#5f8340',huis:'#5f8340',loods:'#7d7b76',parkeer:'#55585c',hotel:'#c9bb9f'}[soort]||'#a39d92'};
  if(soort==='park')o.gras=(x,z)=>abs(x)<20&&abs(z)<20&&abs(x)>2.3&&abs(z)>2.3&&hypot(x-11,z-11)>7;return o;}
(function bouwStad(){
  const M=N*P/2+WEG,v=vak(0,0).g;
  const opOprit=(k,s,t,z)=>BRUG.some(([K,a,q])=>{if(K!==k||q!==s)return false;const d=sign(a-Math.round(a/128)*128),u=(t-a)*d;return u>-7&&u<46;});
  // snelweg rondom de stad, met opritten bij de even kruisingen
  {const zij=(k,doe)=>{for(const s of [-1,1])doe(k?(a,b,w,d,y,kl,q)=>vak(s*b,a).g.als(q,g=>g.vlak(s*b,a,d,w,y,kl)):(a,b,w,d,y,kl,q)=>vak(a,s*b).g.als(q,g=>g.vlak(a,s*b,w,d,y,kl)),s);};
   for(const k of [0,1])zij(k,(vl,s)=>{for(let i=-3;i<=3;i+=1){const a=i*88;vl(a,SW,88.2,24,0,'#a89f8f',11);for(let q=-7;q<=7;q++){vl(a+q*6,SW-6,3,.22,.035,'#f4efe2',0);vl(a+q*6,SW+6,3,.22,.035,'#f4efe2',0);}}
     if(k===0)for(const h of [-1,1])for(const e of [-1,1])vl(h*298,SW,8,24,0,'#a89f8f',11);
     for(const b of [-.35,.35])vl(0,SW+b,580,.2,.035,'#f2c230',0);vl(0,SW-11.4,556,.25,.035,'#f4efe2',0);vl(0,SW+11.4,602,.25,.035,'#f4efe2',0);
     for(let i=0;i<=N;i+=2)vl(X(i),271,16,14.2,0,'#a89f8f',11);for(let i=0;i<N;i+=2){vl((X(i)+X(i+2))/2,271,P*2-16,14,.02,'#6f9a48',2);}
     for(let i=1;i<N;i+=2)for(const o of [-22,0,22]){const a=X(i)+o;if(opOprit(k,s,a))continue;k?palm(s*271,a):palm(a,s*271);}
   });
   // betonnen muurtjes met openingen naar het strand, hoge lantaarns en groepjes palmen
   const muurtje=(k,a,b,len)=>{const [x,z]=k?[b,a]:[a,b],g=vak(x,z).g,M=mat(x,0,z,0,k?0:PI/2),v=new THREE.Shape();v.moveTo(-.34,0);v.lineTo(.34,0);v.lineTo(.3,.1);v.lineTo(.13,.38);v.lineTo(.09,.92);v.lineTo(-.09,.92);v.lineTo(-.13,.38);v.lineTo(-.3,.1);v.closePath();const e=new THREE.ExtrudeGeometry(v,{depth:len-.06,bevelEnabled:false});e.translate(0,0,-len/2+.03);g.als(11,()=>g.vorm(e,M,'#b9b1a2'));wallen.push(k?{x0:x-.34,x1:x+.34,z0:z-len/2,z1:z+len/2,h:.92}:{x0:x-len/2,x1:x+len/2,z0:z-.34,z1:z+.34,h:.92});};
   const gaten=[-128,0,128];
   for(const k of [0,1])for(const s of [-1,1]){for(let a=-300;a<300;a+=6){const m=a+3;if(!gaten.some(q=>abs(m-q)<11))muurtje(k,m,s*304,6);if(abs(m)<262){let dicht=true;for(let i=0;i<=N;i+=2)if(abs(m-X(i))<11)dicht=false;if(dicht)muurtje(k,m,s*276.6,6);}}
     for(let a=-264;a<=264;a+=44){if(opOprit(k,s,a))continue;const [x,z]=k?[s*305.2,a]:[a,s*305.2],g=vak(x,z).g,[ix,iz]=k?[-s,0]:[0,-s];g.buis(x,5,z,.09,.17,10,'#aab0b4',10).buis(x,.35,z,.3,.34,.7,'#b9b1a2',10);g.buis(x+ix*1.3,10.35,z+iz*1.3,.06,.07,2.9,'#aab0b4',8,iz*1.3,-ix*1.3);g.blok(x+ix*2.9,10.68,z+iz*2.9,k?.95:.3,.12,k?.3:.95,'#8b9196').blok(x+ix*2.9,10.6,z+iz*2.9,k?.7:.2,.05,k?.2:.7,'#fff6da');}
     for(let a=-280;a<=280;a+=40){const n=3+floor(eigenRnd(a,s*7+k)()*3),f=eigenRnd(a+k*3,s*11);for(let q=0;q<n;q++){const u=a+(f()-.5)*13,w=s*(309+f()*9);if(gaten.some(q=>abs(u-q)<9)||opOprit(k,s,u))continue;k?palm(w,u,5+f()*5):palm(u,w,5+f()*5);}}}
   const viaduct=(k,a,s)=>{const M=(x,z)=>k?[s*z,x]:[x,s*z],bl=(x,y,z,w,h,d,kl,so=11)=>{const [X0,Z0]=M(a+x,z),g=vak(X0,Z0).g;g.als(so,()=>k?g.blok(X0,y,Z0,d,h,w,kl):g.blok(X0,y,Z0,w,h,d,kl));};
     bl(0,6.55,287,9.6,.7,46,'#b3aa9a');bl(0,6.93,287,8.6,.06,46,'#55575a',3);for(const e of [-1,1]){bl(e*4.95,6.25,287,.2,.9,46,'#9f978a');for(const z of [270.5,290,305.8]){bl(e*3,3.1,z,.9,6.3,.9,'#aaa294');}}for(const z of [270.5,290,305.8])bl(0,5.95,z,8.6,.6,1.2,'#a39b8d');
     for(let q=-3;q<=3;q++)bl(0,6.97,287+q*6,.2,.03,3,'#f2c230',0);for(const z of [270.5,290,305.8])for(const e of [-3,3]){const [x0,z0]=M(a+e,z);wallen.push({x0:x0-.55,x1:x0+.55,z0:z0-.55,z1:z0+.55,h:6});}
     for(const e of [-1,1]){const zz=e<0?265.6:308.6,[x0,z0]=M(a,zz),g=vak(x0,z0).g;g.als(11,()=>g.blok(x0,3.1,z0,k?3:9,6.2,k?9:3,'#a89f8f'));wallen.push(k?{x0:x0-1.5,x1:x0+1.5,z0:z0-4.4,z1:z0+4.4,h:6}:{x0:x0-4.4,x1:x0+4.4,z0:z0-1.5,z1:z0+1.5,h:6});}
     // opritten: langs de snelweg omhoog, bovenaan de bocht om de brug op
     const dir=sign(a-Math.round(a/128)*128),Y=6.97,LEN=38,rh=(t0,t1,z0,z1)=>{const [p,q]=M(t0,z0),[u,v]=M(t1,z1);return{x0:min(p,u),x1:max(p,u),z0:min(q,v),z1:max(q,v)};},hoog=t=>klem(Y*(1-((t-a)*dir-5)/LEN),0,Y);
     bruggen.push({...rh(a-4.5,a+4.5,262,312),f:()=>Y});
     const kant2=(e,z0,z1)=>{const [X0,Z0]=M(a+e*4.6,(z0+z1)/2);const g=vak(X0,Z0).g;g.als(11,()=>k?g.blok(X0,Y+.42,Z0,z1-z0,1,.35,'#c2baaa'):g.blok(X0,Y+.42,Z0,.35,1,z1-z0,'#c2baaa'));wallen.push({...rh(a+e*4.6-.2,a+e*4.6+.2,z0,z1),l:4.5,h:8});};
     kant2(-dir,262.4,311.8);kant2(dir,274.4,304.6);
     for(const [z0,z1] of [[264.2,274.2],[304.8,311.8]]){const zm=(z0+z1)/2,[X0,Z0]=M(a,zm),g=vak(X0,Z0).g,bl=(t0,t1,za,zb,y0,y1,kl,so)=>{const q=rh(t0,t1,za,zb);g.als(so,()=>g.blok((q.x0+q.x1)/2,(y0+y1)/2,(q.z0+q.z1)/2,q.x1-q.x0,y1-y0,q.z1-q.z0,kl));};
       bl(a-4.7,a+4.7,z0,z1,6.1,Y,'#6a6b6c',3);const bz=z0<300?z0:z1;bl(a-4.7,a+4.7,bz-.17,bz+.17,Y-.1,Y+.92,'#c2baaa',11);wallen.push({...rh(a-4.7,a+4.7,bz-.2,bz+.2),l:4.5,h:8});
       bruggen.push({...rh(a+dir*4.4,a+dir*(LEN+5),z0,z1),f:k?(x,z)=>hoog(z):(x,z)=>hoog(x)});
       const n=19,pt=(t,y,z)=>{const [x,q]=M(t,z);return[x,y,q];},nr=(t,z)=>{const [x,q]=M(t,z);return[x,0,q];},vlk=(p,q,u,v,N,kl)=>{const e=[q[0]-p[0],q[1]-p[1],q[2]-p[2]],f=[u[0]-p[0],u[1]-p[1],u[2]-p[2]],c=[e[1]*f[2]-e[2]*f[1],e[2]*f[0]-e[0]*f[2],e[0]*f[1]-e[1]*f[0]];c[0]*N[0]+c[1]*N[1]+c[2]*N[2]>0?g.vier(p,q,u,v,N,kl):g.vier(v,u,q,p,N,kl);};
       for(let i=0;i<n;i++){const t0=a+dir*(4.6+i*(LEN+.4)/n),t1=a+dir*(4.6+(i+1)*(LEN+.4)/n),y0=hoog(t0),y1=hoog(t1);g.als(3,()=>vlk(pt(t0,y0,z0),pt(t1,y1,z0),pt(t1,y1,z1),pt(t0,y0,z1),[0,1,0],'#55575a'));vlk(pt(t0,y0+.03,zm-.1),pt(t1-(t1-t0)*.45,y1+(y0-y1)*.45+.03,zm-.1),pt(t1-(t1-t0)*.45,y1+(y0-y1)*.45+.03,zm+.1),pt(t0,y0+.03,zm+.1),[0,1,0],'#f2c230');
         for(const z of [z0,z1]){const u=z===z0?-1:1,N=nr(0,u*(1)),Nn=k?[s*u,0,0]:[0,0,s*u];g.als(11,()=>{vlk(pt(t0,0,z),pt(t1,0,z),pt(t1,y1+.9,z),pt(t0,y0+.9,z),Nn,'#a89f8f');vlk(pt(t0,y0,z-u*.3),pt(t1,y1,z-u*.3),pt(t1,y1+.9,z-u*.3),pt(t0,y0+.9,z-u*.3),Nn.map(q=>-q),'#b9b1a2');vlk(pt(t0,y0+.9,z),pt(t1,y1+.9,z),pt(t1,y1+.9,z-u*.3),pt(t0,y0+.9,z-u*.3),[0,1,0],'#c2baaa');});wallen.push({...rh(t0,t1,min(z,z-u*.3),max(z,z-u*.3)),h:max(y0,y1)+.95});}}}
   };
   for(const v of BRUG)viaduct(...v);
   const poort=(x,z,k,t1,t2)=>{const g=vak(x,z).g,b=(a,y,w,h,d,kl)=>k?g.blok(x,y,z+a,d,h,w,kl):g.blok(x+a,y,z,w,h,d,kl);for(const q of [-12.6,12.6])b(q,3.6,.4,7.4,.4,'#8d949b');b(0,7,25.6,.35,.35,'#8d949b');
     bord(t1,x+(k?.25:-6),7.1,z+(k?-6:.25),k?PI/2:0,10,2.2,'#1257a6','#fff');bord(t2,x+(k?-.25:6),7.1,z+(k?6:-.25),k?-PI/2:PI,10,2.2,'#1257a6','#fff');};
   poort(-110,SW,1,'Centrum','Strand');poort(96,SW,1,'Waterval','Centrum');poort(-96,-SW,1,'Strand','Waterval');poort(96,-SW,1,'Molen','Centrum');poort(SW,-96,0,'Molen','Strand');poort(SW,96,0,'Centrum','Autowinkel');poort(-SW,-96,0,'Waterval','Centrum');poort(-SW,96,0,'Strand','Pizza');}
  const strand=new THREE.Mesh(new Bouw().als(2,b=>b.vlak(0,0,640,640,-.06,'#74994a')).klaar(),MATS);strand.receiveShadow=true;S.add(strand);
  {const b=new Bouw();b.als(3,()=>{for(const e of [-1,1]){b.vlak(0,e*316,640,8,0,'#54524e').vlak(e*316,0,8,624,0,'#54524e');for(const o of [-128,0,128])b.vlak(o,e*307.5,16,9,.005,'#54524e').vlak(e*307.5,o,9,16,.005,'#54524e');}});for(const e of [-1,1])for(let q=-51;q<=51;q++){b.vlak(q*6,e*319.92,3,.16,.04,'#f4efe2').vlak(e*319.92,q*6,.16,3,.04,'#f4efe2');}const o=new THREE.Mesh(b.klaar(),MATS);o.receiveShadow=true;S.add(o);}
  const weg=new THREE.Mesh(new Bouw().als(3,b=>b.vlak(0,0,2*M,2*M,.0,'#54524e')).klaar(),MATS);weg.receiveShadow=true;S.add(weg);
  for(let i=0;i<=N;i++)for(let j=0;j<N;j++){const m=BX(j);for(let q=-3;q<=3;q++){vak(X(i),m).g.vlak(X(i),m+q*6,.3,3,.04,'#f4efe2');vak(m,X(i)).g.vlak(m+q*6,X(i),3,.3,.04,'#f4efe2');}
    if((i+j)%2)for(let q=-3;q<=3;q++){vak(X(i),m).g.vlak(X(i)+q*2,m-22.5,1,2.6,.045,'#fff');vak(m,X(i)).g.vlak(m+22.5,X(i)+q*2,2.6,1,.045,'#fff');}}
  for(let a=0;a<N;a++)for(let b=0;b<N;b++){maakBlok(a,b);stoepSpul(BX(a),BX(b));}
  for(let i=0;i<60;i++){const t=i/60*2*PI,s=311/max(abs(sin(t)),abs(cos(t))),px=sin(t)*s*.99,pz=cos(t)*s*.99,u=abs(px)>abs(pz)?pz:px;const kk=abs(px)>abs(pz)?1:0;if([-128,0,128].some(q=>abs(u-q)<11)||opOprit(kk,sign(kk?px:pz),u))continue;palm(px,pz);}
  for(const k in stuk){const O={ms:[],x:(+k.split('_')[0]-3.5)*128,z:(+k.split('_')[1]-3.5)*128,a:k.split('_')[0]*2,b:k.split('_')[1]*2,aan:null};OUD.push(O);for(const [b,m] of [[stuk[k].g,MATS],[stuk[k].m,MATRAAM],[stuk[k].b,MATBLAD]])if(b.p.length){const o=new THREE.Mesh(b.klaar(),m);o.castShadow=o.receiveShadow=true;o.matrixAutoUpdate=false;S.add(o);O.ms.push(o);}delete stuk[k];}
})();
// grassprieten rond de speler
const sprietG=(()=>{const b=new Bouw(),n=[0,1,0];for(const a of [0,1.05,2.1]){const s=sin(a)*.3,c=cos(a)*.3;b.vier([-s,0,-c],[s,0,c],[s,.4,c],[-s,.4,-c],n,'#fff',[0,0,1,0,1,1,0,1]);}return b.klaar();})(),SPR=TEL?500:1700;
const sprieten=new THREE.InstancedMesh(sprietG,bladStof((()=>{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');g.fillStyle='#5f7d35';g.fillRect(0,0,128,128);g.globalCompositeOperation='destination-out';g.fillRect(0,0,128,128);g.globalCompositeOperation='source-over';for(let i=0;i<34;i++){const x=6+i*3.5,h=50+random()*74,k=random()*34;g.fillStyle=`rgb(${84+k},${112+k},${46+k*.5})`;g.beginPath();g.moveTo(x-3,128);g.quadraticCurveTo(x-2,128-h*.6,x+tussen(-13,13),128-h);g.quadraticCurveTo(x+2,128-h*.5,x+3,128);g.fill();}const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t;})(),'sin(wind*2.3+w.x*1.3+w.z)*.07*position.y*2.'),SPR);sprieten.receiveShadow=true;sprieten.frustumCulled=false;sprieten.count=0;S.add(sprieten);
let grasX=1e9,grasZ=1e9;function grasTik(){if(hypot(sp.x-grasX,sp.z-grasZ)<4)return;grasX=sp.x;grasZ=sp.z;let n=0;const st=TEL?1:.62,r=TEL?16:21,m=new THREE.Matrix4(),k=new THREE.Color();
  for(let i=Math.ceil((sp.x-r)/st);i*st<sp.x+r&&n<SPR;i++)for(let j=Math.ceil((sp.z-r)/st);j*st<sp.z+r&&n<SPR;j++){const h=abs(sin(i*12.9898+j*78.233)*43758.5453)%1,h2=(h*97.13)%1,x=(i+h-.5)*st,z=(j+h2-.5)*st,D=hypot(x-sp.x,z-sp.z);if(D>r)continue;if(buiten(x,z)){if(!LAND.gras(x,z)||inMuur(x,grond(x,z)+.5,z))continue;const s=(.55+h2*.75)*klem((r-D)/5,.05,1);m.makeRotationY(h*6.3).scale(_v3g.set(s*1.25,s,s*1.25));m.setPosition(x,grond(x,z)-.02,z);sprieten.setMatrixAt(n,m);sprieten.setColorAt(n,k.setHSL(.24+h*.05,.3,.5+h2*.2));n++;continue;}const a=Math.round(x/P+3.5),b=Math.round(z/P+3.5),q=GRASBLOK[a+','+b];if(!q)continue;const dx=x-BX(a),dz=z-BX(b),g=q==='huis'?10.6:20;if(abs(dx)>g||abs(dz)>g||q==='park'&&(abs(dx)<2.3||abs(dz)<2.3||hypot(dx-11,dz-11)<6.8)||q==='waterval'&&(dz<-6||hypot(dx,dz-3)<10.8)||q==='molen'&&dx<-1||inMuur(x,.6,z))continue;
    const s=(.55+h2*.75)*klem((r-D)/5,.05,1);m.makeRotationY(h*6.3).scale(_v3g.set(s*1.25,s,s*1.25));m.setPosition(x,.19,z);sprieten.setMatrixAt(n,m);sprieten.setColorAt(n,k.setHSL(.24+h*.05,.3,.5+h2*.2));n++;}
  sprieten.count=n;sprieten.instanceMatrix.needsUpdate=true;if(sprieten.instanceColor)sprieten.instanceColor.needsUpdate=true;}
const _v3g=new THREE.Vector3();
// ── Het eiland ──
const MALLEN={},PLAATSEN=[];
(function bouwEiland(){for(const n of ['wolken0','wolken1','wolken2','flat0','flat1','toren0','toren1','winkel0','winkel1','park0','huis0','huis1','villa0','villa1','villa2','hotel0','hotel1','hotel2','loods0','loods1','loods2','parkeer0','boerderij0','boerderij1'])MALLEN[n]=maakMal(n.slice(0,-1));LAND.zetMal(MALLEN);LAND.bouwVer(MALLEN,LAAG);
  const los=f=>{mal={g:new Bouw(),m:new Bouw(),b:new Bouw(),d:[],l:[],extra:[]};f(mal);const M=mal;mal=null;return[[M.g,MATS],[M.b,MATBLAD]].filter(q=>q[0].p.length).map(([q,m])=>[q.klaar(),m]);},q=TEL?.5:1;
  LAND.maakBomen([{max:420*q,delen:los(()=>boom(0,0,1.15,false))},{max:420*q,delen:los(()=>{for(let i=0;i<5;i++)rnd();boom(0,.01,1.35,false);})},{max:200*q,delen:los(()=>palm(0,0,7.5))},
    {max:500*q,delen:los(({g})=>{g.als(7,()=>g.buis(0,1.4,0,.12,.24,3,'#5f4a38',7));g.als(5,()=>{for(let i=0;i<6;i++){const y=1.5+i*1.15,r0=2.1-i*.32;g.vorm(rooster((u,v)=>{const a=v*2*PI,t=1+.16*sin(v*2*PI*7+i*2);return[sin(a)*u*r0*t,y+1.7-u*(1.7+.25*sin(v*2*PI*7+i*2)),cos(a)*u*r0*t];},2,14,true),null,['#48683f','#527347','#42603b'][i%3]);}});})},
    {max:200*q,delen:los(({g})=>g.als(9,()=>{const o=new THREE.IcosahedronGeometry(1,3),p=o.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),m=1+.18*sin(x*3+1)*cos(z*4)+.12*sin(y*6+x*4)+.06*sin(z*13+y*9);p.setXYZ(i,x*m*1.2,y*m*.8,z*m);}o.computeVertexNormals();g.vorm(o,mat(0,.25,0),'#8d8578');}))},
    {max:1500*q,schaduw:false,delen:[[sprietG.clone().scale(1.6,3.6,1.6),sprieten.material]]}]);
  // zee: groen in het moeras, licht bij de kust, donker ver weg
  const g=new THREE.PlaneGeometry(7600,7600,76,76);g.rotateX(-PI/2);const p=g.attributes.position,u=g.attributes.uv,kl=new Float32Array(p.count*3),a=new THREE.Color('#0a3a54'),b=new THREE.Color('#17707f'),c=new THREE.Color('#3f6250'),k=new THREE.Color();for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),d=LAND.kustlijn(x,z);k.copy(a).lerp(b,klem((d+420)/420,0,1));if(d>60)k.lerp(c,klem((d-60)/120,0,1)*(x>0?1:.35));kl.set([k.r,k.g,k.b],i*3);u.setXY(i,x/2400,z/2400);}
  g.setAttribute('color',new THREE.BufferAttribute(kl,3));const zee=new THREE.Mesh(g,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.2,metalness:.2,envMapIntensity:1,normalMap:golf,normalScale:new THREE.Vector2(.34,.34)}));zee.material.onBeforeCompile=q=>{q.fragmentShader=q.fragmentShader.replace('#include <normal_fragment_maps>',THREE.ShaderChunk.normal_fragment_maps.replace('vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;','vec2 zu=vNormalMapUv,zs=zu-fract(zu*0.);float zv=length(vViewPosition);vec3 mapN=(texture2D(normalMap,zu*.37+.3).xyz*2.-1.)*.6+(texture2D(normalMap,vec2(zu.y,-zu.x)*1.7+.1).xyz*2.-1.)*.75+(texture2D(normalMap,zu*5.3).xyz*2.-1.)*.8*smoothstep(130.,10.,zv)+(texture2D(normalMap,vec2(-zu.y,zu.x)*13.).xyz*2.-1.)*.6*smoothstep(45.,4.,zv);mapN.xy*=mix(.45,1.,smoothstep(700.,60.,zv));'));};zee.position.y=LAND.ZEE;zee.receiveShadow=true;S.add(zee);
})();
function eilandTik(){const f=sp,ver=hypot(f.x-(eilandTik.x??1e9),f.z-(eilandTik.z??1e9))>140;eilandTik.x=f.x;eilandTik.z=f.z;LAND.tik(f.x,f.z,ver);for(const O of OUD){const aan=hypot(O.x-f.x,O.z-f.z)<(TEL?300:470);if(aan===O.aan)continue;O.aan=aan;for(const m of O.ms)m.visible=aan;for(const i of [0,1])for(const j of [0,1]){const a=O.a-4+i,b=O.b-4+j;if(a>=0&&b>=0&&a<N&&b<N)LAND.zetGat(a,b,aan);}}}

const wieken=new THREE.Mesh((()=>{const b=new Bouw();for(let i=0;i<4;i++){const M=mat(0,0,0,0,0,i*PI/2);b.vorm(new THREE.BoxGeometry(.3,9,.2),M.clone().multiply(mat(0,4.5,0)),'#5a4636');b.vorm(new THREE.BoxGeometry(1.7,7.4,.08),M.clone().multiply(mat(1,5,0)),'#fff6e6');}return b.klaar();})(),MAT);
wieken.position.set(BX(6)+10,13.4,BX(1)+3.8);wieken.castShadow=true;S.add(wieken);
const VAL={x:BX(2),z:BX(1)},valT=(()=>{const c=document.createElement('canvas');c.width=128;c.height=256;const g=c.getContext('2d');g.fillStyle='#8fd0ea';g.fillRect(0,0,128,256);for(let i=0;i<260;i++){g.fillStyle=`rgba(255,255,255,${.12+random()*.4})`;const h=20+random()*90,x=random()*128,y=random()*256,w=1+random()*4;g.fillRect(x,y,w,h);g.fillRect(x,y-256,w,h);}const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;t.repeat.set(1.6,1.3);return t;})();
{const g=new THREE.PlaneGeometry(8.5,17,8,16),p=g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i);p.setZ(i,y>5.5?-(y-5.5)*2.1:cos(p.getX(i)*1.1)*.25+(5.5-y)*.07);}g.computeVertexNormals();const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({map:valT,roughness:.2,transparent:true,opacity:.93,side:THREE.DoubleSide,envMapIntensity:.6}));m.position.set(VAL.x,9.8,VAL.z-5.6);S.add(m);}
// stoplichten op de helft van de kruisingen
const heeftLicht=(i,j)=>i>0&&j>0&&i<N&&j<N&&(i+j)%2===0,koppen=[],kleurLicht=(i,j,d)=>{const t=(tijd+(i*3+j*5)%4*4)%16,q=d%2?(t+8)%16:t;return q<6.5?2:q<8?1:0;};
const RI=[[0,-1],[1,0],[0,1],[-1,0]]; // noord, oost, zuid, west
{const b=new Bouw();for(let i=1;i<N;i++)for(let j=1;j<N;j++)if(heeftLicht(i,j))for(let d=0;d<4;d++){const [f,h]=RI[d],op=(a,r)=>[X(i)+f*a-h*r,X(j)+h*a+f*r],p=op(-10.6,8.7),q=op(-10.6,6.5),k=op(-10.6,4.4),w=d%2;b.buis(p[0],2.9,p[1],.08,.12,5.6,'#3b4048',7).blok(q[0],5.6,q[1],w?.12:4.6,.12,w?4.6:.12,'#3b4048').blok(k[0],5.1,k[1],w?.3:.44,1.3,w?.44:.3,'#15171a');const v=op(-10.8,4.4);koppen.push({i,j,d,x:v[0],z:v[1],s:-1});}
 const m=new THREE.Mesh(b.klaar(),MAT);m.castShadow=true;S.add(m);}
const lampen=new THREE.InstancedMesh(new THREE.SphereGeometry(.17,8,6),new THREE.MeshBasicMaterial({toneMapped:false}),koppen.length);lampen.frustumCulled=false;S.add(lampen);
function lichtTik(){const m=new THREE.Matrix4(),c=new THREE.Color();let om=false;koppen.forEach((k,n)=>{const q=kleurLicht(k.i,k.j,k.d);if(q===k.s)return;k.s=q;om=true;lampen.setMatrixAt(n,m.makeTranslation(k.x,5.5-q*.4,k.z));lampen.setColorAt(n,c.set(['#ff2a1f','#ffb300','#22e06a'][q]));});if(om){lampen.instanceMatrix.needsUpdate=true;lampen.instanceColor.needsUpdate=true;}}

// ── Botsen met muren ──
const rijVan=(x,z)=>{if(buiten(x,z))return LAND.doosRij(x,z);const a=vakA(x),b=vakA(z);return a>=0&&b>=0&&a<N&&b<N?dozen[b*N+a]:ring(x,z)>256?wallen:[];};
function duw(o,r,y=0){let raak=false;const rij=rijVan(o.x,o.z);for(const d of rij){if(y>d.h-.3||y<d.l||o.x<d.x0-r||o.x>d.x1+r||o.z<d.z0-r||o.z>d.z1+r)continue;const px=klem(o.x,d.x0,d.x1),pz=klem(o.z,d.z0,d.z1);let dx=o.x-px,dz=o.z-pz;const l=hypot(dx,dz);if(l>=r)continue;raak=true;
    if(l>1e-4){o.x=px+dx/l*r;o.z=pz+dz/l*r;o.nx=dx/l;o.nz=dz/l;}
    else{const k=[o.x-d.x0,d.x1-o.x,o.z-d.z0,d.z1-o.z],m=k.indexOf(min(...k));o.nx=[-1,1,0,0][m];o.nz=[0,0,-1,1][m];if(m===0)o.x=d.x0-r;if(m===1)o.x=d.x1+r;if(m===2)o.z=d.z0-r;if(m===3)o.z=d.z1+r;}}
  const G=LAND.grens,vx=klem(o.x,G.x0,G.x1),vz=klem(o.z,G.z0,G.z1);if(vx!==o.x||vz!==o.z){o.nx=sign(vx-o.x);o.nz=sign(vz-o.z);o.x=vx;o.z=vz;raak=true;}
  return raak;}
function inMuur(x,y,z){for(const d of rijVan(x,z))if(y<d.h&&!(y<d.l)&&x>d.x0&&x<d.x1&&z>d.z0&&z<d.z1)return d;return null;}

// ── Auto's ──
const SOORT={
  stad:{naam:'Stadsauto',l:4,b:1.9,top:35,trek:20,leven:100},sport:{naam:'Sportauto',l:4.3,b:2,top:52,trek:31,leven:90},bus:{naam:'Busje',l:5,b:2.1,top:31,trek:15,leven:140},
  truck:{naam:'Vrachtwagen',l:6.4,b:2.4,top:27,trek:12,leven:220},taxi:{naam:'Taxi',l:4.2,b:1.9,top:38,trek:22,leven:110},politie:{naam:'Politieauto',l:4.3,b:2,top:44,trek:26,leven:150},ijs:{naam:'IJscowagen',l:5,b:2.2,top:30,trek:15,leven:150},scooter:{naam:'Scooter',l:1.9,b:.8,top:25,trek:17,leven:80},race:{naam:'Raketracer',l:4.6,b:2.1,top:64,trek:42,leven:130},
  buggy:{naam:'Buggy',l:3.4,b:2.1,top:40,trek:32,leven:170,ruig:1},boot:{naam:'Speedboot',l:6.4,b:2.3,top:36,trek:15,leven:170,water:1},moeras:{naam:'Moerasboot',l:4.6,b:2.2,top:30,trek:17,leven:150,water:1},vlieg:{naam:'Watervliegtuig',l:7,b:2.4,top:62,trek:13,leven:140,lucht:1},jetski:{naam:'Jetski',l:2.9,b:1.1,top:38,trek:22,leven:120,water:1}};
const vormen={},PR={ // motorkap, dak, ruiten: hoogtes en plaatsen
  stad:{k:.88,v:.68,dak:1.48,a:[1.15,.35,-1.25,-1.72],kont:.95},taxi:{k:.88,v:.7,dak:1.45,a:[1.05,.3,-.95,-1.6],kont:.98},politie:{k:.88,v:.7,dak:1.46,a:[1.05,.3,-.95,-1.6],kont:.98},
  sport:{k:.74,v:.52,dak:1.17,a:[.85,-.1,-.8,-1.75],kont:.86},race:{k:.68,v:.44,dak:1.08,a:[1.1,.1,-.7,-1.9],kont:.84},bus:{k:1.05,v:.8,dak:2.02,a:[1.95,1.25,-2.3,-2.42],kont:1.05},ijs:{k:1.05,v:.8,dak:2.05,a:[1.95,1.25,-2.3,-2.42],kont:1.05}};
const dwars=(vorm,b,o={})=>{const g=new THREE.ExtrudeGeometry(vorm,Object.assign({depth:b,curveSegments:8,bevelEnabled:false},o));g.translate(0,0,-b/2);g.rotateY(-PI/2);return g;};
function scooterVorm(k){const lak=new Bouw(),b=new Bouw(),V=pt=>{const v=new THREE.Shape();v.moveTo(...pt[0]);for(const q of pt.slice(1))q.length===4?v.quadraticCurveTo(...q):v.lineTo(...q);v.closePath();return v;},rond=(pt,br,bv=.05)=>dwars(V(pt),br-2*bv,{bevelEnabled:true,bevelThickness:bv,bevelSize:.03,bevelSegments:3,bevelOffset:-.03});
  for(const z of [-.64,.68]){b.vorm(new THREE.TorusGeometry(.2,.062,10,24),mat(0,.255,z,0,PI/2),'#17181b');b.buis(0,.255,z,.15,.15,.07,'#b9c0c6',18,0,PI/2);b.buis(0,.255,z,.05,.05,.16,'#6d747b',10,0,PI/2);for(let q=0;q<5;q++)b.blok(0,.255+sin(q*1.257)*.09,z+cos(q*1.257)*.09,.075,.035,.13,'#2a2d32',0,-q*1.257);}
  lak.vorm(rond([[-.98,.62],[-.9,.44,-.62,.5],[-.36,.42,-.3,.28],[-.02,.28],[-.08,.5,-.14,.74],[-.9,.78],[-1.02,.74,-.98,.62]],.36),null,k);
  lak.vorm(rond([[-.1,.25],[.42,.25],[.5,.34],[-.1,.33]],.4,.03),null,k);lak.vorm(rond([[.38,.27],[.47,.3],[.62,.72,.56,1.0],[.48,1.02],[.5,.7,.38,.27]],.46,.03),null,k);
  lak.vorm(rond([[.46,.42],[.6,.56,.8,.5],[.98,.42,.97,.27],[.9,.4,.72,.43],[.58,.46,.46,.42]],.17,.03),null,k);
  b.vorm(new THREE.CapsuleGeometry(.15,.5,5,14).scale(1.05,1,.5),mat(0,.8,-.48,PI/2-.02),'#1d1b1a');b.blok(0,.345,.16,.3,.02,.44,'#2a2c30');
  b.buis(0,.66,.6,.032,.032,.86,'#8d949b',10,-.2);b.buis(0,1.08,.5,.018,.018,.66,'#30343a',8,0,PI/2);for(const i of [-1,1]){b.buis(i*.31,1.08,.5,.027,.027,.13,'#141518',10,0,PI/2);b.buis(i*.24,1.2,.52,.008,.008,.24,'#9aa1a8',6,0,i*-.3);b.vorm(new THREE.SphereGeometry(.065,12,8).scale(1,.75,.3),mat(i*.29,1.31,.52),'#30343a');b.bol(i*.15,.62,-.96,.03,'#ff9a2e',1);b.bol(i*.2,.92,.57,.03,'#ff9a2e',1);}
  lak.vorm(new THREE.SphereGeometry(.13,16,10).scale(1.15,.8,.9),mat(0,1.05,.55),k);b.vorm(new THREE.SphereGeometry(.085,14,10).scale(1,1,.4),mat(0,1.04,.655),'#fffdf2');b.blok(0,.66,-1,.16,.07,.05,'#c3141c').blok(0,.5,-.99,.17,.13,.02,'#3f7fd0');
  b.buis(.17,.33,-.7,.045,.055,.5,'#8d949b',10,PI/2);b.vorm(new THREE.BoxGeometry(.34,.3,.32),mat(0,1.0,-.93),'#22262b');
  return[[lak.klaar(),LAK],[b.klaar(),MAT]];}
// een glad vlak over een rooster van punten
function rooster(f,n,m,om){const P=[],I=[];for(let i=0;i<=n;i++)for(let j=0;j<=m;j++)P.push(...f(i/n,j/m,i,j));const w=m+1;for(let i=0;i<n;i++)for(let j=0;j<m;j++){const a=i*w+j,b=a+1,c=a+w,d=c+1;om?I.push(a,b,c,b,d,c):I.push(a,c,b,b,c,d);}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(P),3));g.setIndex(I);g.computeVertexNormals();return g;}
const TRANS=(()=>{let t=null;return()=>{if(t)return t;const c=document.createElement('canvas');c.width=1024;c.height=512;const g=c.getContext('2d');g.fillStyle='#eceae4';g.fillRect(0,0,1024,512);g.fillStyle='#0f6d62';g.fillRect(0,330,1024,70);g.fillStyle='#f0a02c';g.fillRect(0,404,1024,18);g.font='900 150px system-ui,sans-serif';g.textAlign='center';g.fillStyle='#0f6d62';g.fillText('SANA',512,190);g.font='800 84px system-ui,sans-serif';g.fillText('TRANSPORT',512,285);g.fillStyle='#0001';for(let i=0;i<16;i++)g.fillRect(i*64,0,3,512);const q=new THREE.CanvasTexture(c);q.colorSpace=THREE.SRGBColorSpace;q.anisotropy=8;return t=new THREE.MeshStandardMaterial({map:q,roughness:.5,envMapIntensity:.6});};})();
function wiel(b,x,z,wr,i,br=.24){b.vorm(new THREE.TorusGeometry(wr-.075,.082,10,26).scale(1,1,br/.17),mat(x,wr,z,0,PI/2),'#141518');b.buis(x,wr,z,wr-.1,wr-.1,br*.7,'#0d0e10',22,0,PI/2);b.vorm(new THREE.TorusGeometry(wr-.115,.018,6,26),mat(x+i*br*.42,wr,z,0,PI/2),'#c4c9cd');
  for(let q=0;q<10;q++){const a=q*.628+.1*(q%2);b.blok(x+i*br*.43,wr+sin(a)*(wr-.12)*.55,z+cos(a)*(wr-.12)*.55,.03,.035,wr-.14,'#b4babf',0,-a);}b.buis(x+i*br*.46,wr,z,.05,.05,.03,'#7d848a',12,0,PI/2);b.buis(x+i*br*.3,wr,z,(wr-.12)*.72,(wr-.12)*.72,.02,'#54585c',16,0,PI/2);}
const VT=window.BlazeVoertuig({THREE,Bouw,mat,rooster,dwars,wiel,LAK,MAT,GLAS});
// Echte auto: een CC BY-model met lak, velgen, ramen en lampen; ver weg een lichtere versie
const EA=window.STADAUTO,ECHT=EA?{sport:{m:[1.0,1.06,1.03],p2:'#141518'},race:{m:[1.04,1.0,1.1],p2:'#dcdad4'},politie:{m:[1.0,1.14,1.05],p2:'#10131a',deur:'#1d4796'},taxi:{m:[1.0,1.16,1.05],p2:'#17181b'},stad:{m:[.96,1.15,1.0],p2:'#1a1c20'}}:{};
const uit64=(t,T)=>{const b=atob(t),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new T(u.buffer);},EB={};
function echtDeel(w){if(EB[w])return EB[w];const o={};for(const g in EA[w]){const q=EA[w][g],p=uit64(q.p,Int16Array),i=uit64(q.i,Uint16Array),P=new Float32Array(p.length);for(let n=0;n<p.length;n++)P[n]=p[n]/10000-(n%3===2?.24:0);o[g]={p:P,n:uit64(q.n,Int8Array),c:uit64(q.c,Uint8Array),i};}delete EA[w];return EB[w]=o;}
function echtVorm(s,k){const E=ECHT[s],[mx,my,mz]=E.m,maak=w=>{const D=echtDeel(w),uit={};for(const g in D){const d=D[g],n=d.c.length,P=new Float32Array(n*3),N=new Float32Array(n*3),K=new Float32Array(n*3),pal=EA.pal.map(q=>q),kl=q=>new THREE.Color(q).toArray();if(g==='lak'){pal[0]=kl(k);pal[1]=kl(E.p2);pal[13]=kl(E.deur||k);}
    for(let i=0;i<n;i++){const j=i*3,c=pal[d.c[i]];P[j]=d.p[j]*mx;{const y=d.p[j+1];P[j+1]=y<.74?y:.74+(y-.74)*(1+(my-1)*2.8);}P[j+2]=d.p[j+2]*mz;let a=d.n[j]/mx,b=d.n[j+1]/my,e=d.n[j+2]/mz;const l=hypot(a,b,e)||1;N[j]=a/l;N[j+1]=b/l;N[j+2]=e/l;K[j]=c[0];K[j+1]=c[1];K[j+2]=c[2];}
    const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.BufferAttribute(P,3));G.setAttribute('normal',new THREE.BufferAttribute(N,3));G.setAttribute('color',new THREE.BufferAttribute(K,3));G.setIndex(new THREE.BufferAttribute(d.i,1));uit[g]=G;}return uit;};
  const H=maak('hi'),L=maak('lo'),M={lak:LAK,mat:MAT,glas:GLAS},l=[];for(const g of ['lak','mat','glas']){H[g].userData={hi:H[g],lo:L[g]};L[g].userData=H[g].userData;l.push([H[g],M[g]]);}
  const y=.74+.409*(1+(my-1)*2.8),b=new Bouw();H.lak.userData.wiel=[H.wL,H.wR];if(s==='taxi')b.blok(0,y+.11,-.3,.8,.2,.2,'#fff7cf').blok(0,y+.0,-.3,.6,.04,.27,'#0c0d0f');if(s==='politie')b.blok(0,y+.0,-.32,1.1,.05,.28,'#0c0d0f');if(b.p.length)l.push([b.klaar(),MAT]);return l;}
const VELG=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.32,metalness:.35,envMapIntensity:1});
// losse wielen: ze rollen en sturen echt
function wielen(a){const E=ECHT[a.s];a.wl=null;a.lod='';if(!E)return;const l=a.o.children.find(o=>o.isMesh&&o.geometry.userData.wiel);if(!l)return;const [L,Rr]=l.geometry.userData.wiel;a.wl=[[1,1.49],[-1,1.49],[1,-1.313],[-1,-1.313]].map(([i,z])=>{const m=new THREE.Mesh(i>0?L:Rr,VELG);m.rotation.order='YXZ';m.position.set(i*.98*E.m[0],.385,(z-.24)*E.m[2]);m.castShadow=true;m.userData.wiel=true;a.o.add(m);return m;});}
let lodT=0;function lodTik(dt){lodT-=dt;if(lodT>0)return;lodT=.3;const g=TEL?16:30;for(const a of autos){if(!ECHT[a.s]||!a.wl)continue;const D=hypot(a.x-cam.position.x,a.z-cam.position.z),w=D<g*(a.lod==='hi'?1.15:1)?'hi':'lo';if(a.lod===w)continue;a.lod=w;for(const o of a.o.children)if(o.isMesh&&!o.userData.eigen&&o.geometry.userData.hi)o.geometry=o.geometry.userData[w];if(a.wl){const heel=a.o.children.some(o=>o.userData.eigen);a.wl.forEach(m=>m.visible=w==='hi'||heel);}}}
function autoVorm(s,k){const sl=s+k;if(vormen[sl])return vormen[sl];if(ECHT[s])return vormen[sl]=echtVorm(s,k);if(s==='scooter')return vormen[sl]=scooterVorm(k);if(VT.vormen[s])return vormen[sl]=VT.vormen[s](k);const lak=new Bouw(),b=new Bouw(),gl=new Bouw(),extra=[],{l,b:w}=SOORT[s],L=l/2,wz=l*.305,wr=s==='truck'?.48:s==='bus'||s==='ijs'?.37:.35;
  if(s!=='truck')for(const i of [-1,1])for(const j of [-1,1])wiel(b,i*(w/2-.14),j*wz,wr,i);
  if(s==='truck'){const kop=(x0,y0,x1,y1,z0,z1,kl,bev=.09)=>{const v=new THREE.Shape(),q=bev;v.moveTo(x0+q,y0);v.lineTo(x1-q,y0);v.quadraticCurveTo(x1,y0,x1,y0+q);v.lineTo(x1,y1-q);v.quadraticCurveTo(x1,y1,x1-q,y1);v.lineTo(x0+q,y1);v.quadraticCurveTo(x0,y1,x0,y1-q);v.lineTo(x0,y0+q);v.quadraticCurveTo(x0,y0,x0+q,y0);const g=new THREE.ExtrudeGeometry(v,{depth:z1-z0-.12,bevelEnabled:true,bevelThickness:.06,bevelSize:.05,bevelOffset:-.05,bevelSegments:3,curveSegments:5});g.translate(0,0,z0+.06);lak.vorm(g,null,kl);};
    for(const i of [-1,1])for(const z of [L-1,-L+.75,-L+1.72])wiel(b,i*(w/2-.17),z,wr,i,.3);b.blok(0,.62,-.2,.9,.22,l-.6,'#1b1d21');
    kop(-w/2,.55,w/2,2.62,L-1.75,L-.02,k);kop(-w/2+.12,2.5,w/2-.12,3.05,L-1.75,L-.75,k,.2);
    gl.vorm(new THREE.BoxGeometry(w*.88,.82,.03),mat(0,1.98,L,-.03),'#fff');b.blok(0,1.98,L-.03,w*.93,.92,.04,'#101114',0,-.03);b.blok(0,1.52,L+.03,w*.8,.03,.03,'#1a1a1a');for(const i of [-1,1]){gl.vorm(new THREE.BoxGeometry(.03,.66,.82),mat(i*(w/2+.005),2,L-.78),'#fff');b.blok(i*(w/2-.005),2,L-.78,.02,.76,.92,'#101114');b.blok(i*(w/2+.17),1.95,L-.2,.09,.62,.2,'#17181b').blok(i*(w/2+.06),2.2,L-.2,.2,.03,.03,'#17181b');b.blok(i*(w/2+.01),1.45,L-1.2,.03,.04,.2,'#c9ced3');b.blok(i*(w/2-.12),.62,-.1,.1,.34,1.5,'#6d747b');
      b.vorm(new THREE.CapsuleGeometry(.075,.26,4,10),mat(i*w*.36,.92,L-.01,0,0,PI/2),'#fffdf2');b.blok(i*w*.37,.8,-L-.01,.34,.13,.05,'#b3121a');}
    for(let q=0;q<5;q++)b.blok(0,1.06+q*.095,L+.005,w*.62,.035,.05,'#15171a');b.blok(0,.66,L-.02,w*.98,.3,.16,'#24272c').blok(0,.68,L+.07,.52,.12,.02,'#f2c42f');for(let q=-2;q<3;q++)b.blok(q*.32,3.07,L-.95,.1,.05,.06,'#ffb03a');
    const z0=-L,z1=L-1.92,m=(z0+z1)/2,h=2.62,y=2.24;b.blok(0,y,m,w,h,z1-z0,'#e4e1da');for(const i of [-1,1]){for(const yy of [y-h/2+.05,y+h/2-.05])b.blok(i*w/2,yy,m,.05,.1,z1-z0+.03,'#a9aeb2');for(const zz of [z0,z1])b.blok(i*w/2,y,zz,.07,h,.07,'#a9aeb2');}b.blok(0,y,z0-.01,.03,h-.2,.02,'#777c80').blok(0,.8,z0+.02,w*.96,.12,.08,'#24272c').blok(0,.62,z0,.52,.12,.02,'#f2c42f');for(const i of [-1,1])b.buis(i*.18,y-.1,z0-.03,.02,.02,h-.4,'#8d9296',6);
    const V=new Bouw();for(const i of [-1,1]){const x=i*(w/2+.004),a=z1-.1,c=z0+.1,y0=y-h/2+.12,y1=y+h/2-.12;V.vier([x,y0,i>0?a:c],[x,y0,i>0?c:a],[x,y1,i>0?c:a],[x,y1,i>0?a:c],[i,0,0],'#fff',[0,0,1,0,1,1,0,1]);}extra.push([V.klaar(),TRANS()]);}
  else{const p=PR[s],[a0,a1,a2,a3]=p.a,hoog=s==='bus'||s==='ijs',ar=wr+.055,sport=s==='sport'||s==='race';
    // carrosserie: voor elke plek langs de auto een doorsnede
    const T=z=>{let t;if(z>a0){t=(z-a0)/(L-a0);t=p.k-(p.k-p.v-.03)*t**2.1;}else if(z>a3)t=p.kont+(p.k-p.kont)*(z-a3)/(a0-a3);else t=p.kont-.05*((a3-z)/(L+a3+.001))**2;const e=min(L-abs(z),.26)/.26;return t-(t-.56)*(1-e)**3*.8;},
     W=z=>{const u=max(0,abs(z)/L-.45)/.55,e=min(L-abs(z),.3)/.3;return w/2*(1-.09*u*u-(1-e)**2.6*.2);},O=z=>{const e=min(L-abs(z),.25)/.25;let y=.235+.13*(1-e)**2;for(const c of [wz,-wz]){const d=abs(z-c);if(d<ar)y=max(y,wr+Math.sqrt(ar*ar-d*d));}return y;},
     punt=(z,h,uit=0)=>{const t=T(z),W0=W(z),y0=O(z),rd=min(.13,(t-y0)*.4),ys=t-rd,zx=y=>{const q=klem((y-.235)/(t-.235),0,1);let x=W0*(q<.42?.945+.055*sin(q/.42*PI/2):1-.085*((q-.42)/.58)**2);if(q>.66)x+=.012;for(const c of [wz,-wz]){const d=hypot(z-c,y-wr)-ar;if(d<.1)x+=.028*(1-max(0,d)/.1)**1.5;}return x+uit;};
       if(h<=.6){const y=y0+(ys-y0)*h/.6;return[zx(y),y,z];}const xs=zx(ys);if(h<=.8){const a=(h-.6)/.2*PI/2;return[xs-rd*1.25*(1-cos(a)),ys+rd*sin(a)+uit*sin(a),z];}const a=(h-.8)/.2,x1=xs-rd*1.25;return[x1*(1-a),t+.035*(1-(1-a)**2)*(1-max(0,abs(z)-L+.3)/.3)+uit,z];};
    const Z=[];{const st=TEL?.15:.085;for(let z=-L;z<L-.001;z+=st)Z.push(z);Z.push(L);for(const c of [wz,-wz])for(const d of [ar,-ar,ar*.96,-ar*.96,ar*.8,-ar*.8])Z.push(c+d);for(const e of [.02,.05,.1])Z.push(L-e,-L+e);Z.sort((x,y)=>x-y);}
    const HH=[0,.06,.14,.24,.34,.42,.46,.5,.56,.6,.65,.7,.75,.8,.9,1],nz=Z.length-1;
    for(const i of [1,-1]){lak.vorm(rooster((u,v,a,c)=>{const q=punt(Z[a],HH[c]);return[q[0]*i,q[1],q[2]];},nz,HH.length-1,i<0),null,k);
      for(const e of [1,-1]){const z=e*L;lak.vorm(rooster((u,v)=>{const q=punt(z,u<1?u*.8:.8);return[q[0]*(1-v)*i,q[1]+(v>0?0:0),z];},8,1,i*e>0),null,k);}
      // donkere wielkasten
      for(const c of [wz,-wz])b.vorm(new THREE.CylinderGeometry(ar+.01,ar+.01,.42,20,1,true,-PI/2-.2,PI+.4),mat(i*(w/2-.25),wr,c,0,0,PI/2).multiply(mat(0,0,0,0,PI/2)),'#0b0c0d');}
    b.blok(0,.33,0,w*.8,.2,l*.9,'#121315');
    // strookje dat precies de carrosserie volgt
    const strook=(o,z0,z1,h0,h1,kl,uit=.006,n=10,m=3,zij=[1,-1])=>{for(const i of zij)o.vorm(rooster((u,v)=>{const q=punt(z0+(z1-z0)*u,h0+(h1-h0)*v,uit);return[q[0]*i,q[1],q[2]];},n,m,i<0),null,kl);},
     ophoogte=(z,y)=>{let a=0,c=.8;for(let q=0;q<14;q++){const m=(a+c)/2;punt(z,m)[1]<y?a=m:c=m;}return(a+c)/2;},
     vlakje=(o,z0,z1,y0,y1,kl,uit=.007,n=8)=>{for(const i of [1,-1])o.vorm(rooster((u,v)=>{const z=z0+(z1-z0)*u,q=punt(z,ophoogte(z,y0(u)+(y1(u)-y0(u))*v),uit);return[q[0]*i,q[1],q[2]];},n,3,i<0),null,kl);};
    const md=(a1+a2)/2-(hoog?-.9:.05),donker='#0c0d0f',ky=min(p.k,p.kont);
    vlakje(b,-wz+ar+.05,wz-ar-.05,()=>.245,()=>.31,donker);for(const z of [hoog?a0-.35:a0-.1,md,...(hoog?[]:[a3+.42])])vlakje(b,z-.006,z+.006,()=>.33,()=>ky-.06,donker,.004,1);vlakje(b,hoog?md:a3+.42,hoog?a0-.35:a0-.1,()=>.33,()=>.342,donker,.004,14);for(const z of hoog?[md+.2]:[md+.2,a3+.62])vlakje(b,z-.09,z+.09,()=>ky-.17,()=>ky-.14,'#c3c8cc',.018,2);
    // koplampen, grille, achterlichten
    const nh=p.v,lh=sport?.09:.13;vlakje(b,L-.34,L-.035,u=>nh-lh-.05+.05*(1-u),u=>nh-.045+.02*(1-u),'#15171a',.006);vlakje(b,L-.27,L-.06,u=>nh-lh-.015+.03*(1-u),u=>nh-.075+.01*(1-u),'#fdfbf2',.012);vlakje(b,-L+.035,-L+.3,()=>p.kont-.3,()=>p.kont-.16,'#a30f16',.008);vlakje(b,-L+.05,-L+.2,()=>p.kont-.245,()=>p.kont-.215,'#ff5a4d',.013);
    const voor=(z,e,x0,y0,b0,h0,kl,uit)=>b.blok(x0,y0,e*(L+uit),b0,h0,.03,kl);voor(0,1,0,sport?.4:.5,w*.56,sport?.2:.13,'#0e0f11',-.005);for(let q=0;q<3;q++)voor(0,1,0,(sport?.35:.465)+q*(sport?.05:.035),w*.54,.008,'#8b9196',.006);voor(0,1,0,.33,w*.62,.07,'#0e0f11',-.012);voor(0,1,0,.41,.5,.11,'#f2c42f',.012);voor(0,-1,0,.5,.5,.11,'#f2c42f',.01);voor(0,-1,0,.33,w*.66,.12,'#0e0f11',-.01);for(const i of [-1,1]){voor(0,-1,i*w*.27,p.kont-.225,w*.2,.12,'#a30f16',-.004);voor(0,1,i*w*.27,nh-.1,w*.14,.075,'#fdfbf2',-.012);b.buis(i*w*.27,.31,-L+.02,.045,.045,.12,'#9aa0a5',12,PI/2);}
    // cabine: gebogen ruiten met stijlen
    const wb=z=>W(z)*.915-.075,wt=wb(a1)-(hoog?.1:.2),yb=z=>T(z)-.015,yd=p.dak-.035,bol=.2,mix=(a,c,t)=>a+(c-a)*t;
    const zijP=i=>(u,t)=>{const z=mix(mix(a0,a3,u),mix(a1,a2,u),t);return[i*(mix(wb(mix(a0,a3,u)),wt*(1-.05*abs(2*u-1)**2),t)+.035*sin(t*PI)),mix(yb(z),yd-.05*abs(2*u-1)**3,t),z];},
     ruitP=(e)=>(u,t)=>{const x=2*u-1,A=e>0?a0:a3,B=e>0?a1:a2,z=mix(A,B,t);return[x*mix(wb(A),wt*.95,t),mix(yb(A),yd-.05,t)+.03*(1-x*x)*t,z+e*bol*(hoog?.5:1)*(1-x*x)*(1-t*.35)];};
    const deelV=(P,u0,u1,t0,t1,o,kl,om,uit=0,n=8,m=5)=>o.vorm(rooster((u,v)=>{const q=P(mix(u0,u1,u),mix(t0,t1,v));return[q[0]*(1+uit),q[1],q[2]];},n,m,om),null,kl);
    for(const i of [1,-1]){const Pz=zijP(i),om=i>0,ur=hoog?[[.03,.23],[.26,.49],[.52,.74],[.77,.96]]:[[.07,.475],[.525,.93]];const dicht=s==='ijs'?1:9;
      let u=0;ur.forEach(([x,y],q)=>{deelV(Pz,u,x,0,1,lak,k,om,0,2);if(q>=dicht)deelV(Pz,x,y,0,1,lak,k,om);else{deelV(Pz,x,y,0,.07,lak,k,om);deelV(Pz,x,y,.88,1,lak,k,om);deelV(Pz,x,y,.07,.88,gl,'#fff',om);for(const [c,d,e,f] of [[x,y,.055,.085],[x,y,.865,.89],[x-.006,x+.01,.055,.89],[y-.01,y+.006,.055,.89]])deelV(Pz,c,d,e,f,b,donker,om,.004,4,4);}u=y;});deelV(Pz,u,1,0,1,lak,k,om,0,2);
      const sp0=Pz(.05,.1);b.blok(sp0[0]+i*.07,sp0[1]+.03,sp0[2]-.05,.12,.025,.04,donker);lak.vorm(new THREE.SphereGeometry(1,12,9).scale(.1,.075,.06),mat(sp0[0]+i*.17,sp0[1]+.06,sp0[2]-.05),k);b.blok(sp0[0]+i*.17,sp0[1]+.06,sp0[2]-.105,.15,.1,.012,'#8a949b');}
    for(const e of [1,-1]){const Pr=ruitP(e),om=e<0;if(s==='ijs'&&e<0){deelV(Pr,0,1,0,1,lak,k,om);continue;}deelV(Pr,.045,.955,.05,.93,gl,'#fff',om,0,12,5);for(const [c,d,f,h] of [[0,.05,0,1],[.95,1,0,1]])deelV(Pr,c,d,f,h,lak,k,om,.002,2,5);deelV(Pr,.04,.96,.92,1,b,donker,om,0,12,2);deelV(Pr,.04,.96,0,.06,b,donker,om,0,12,2);}
    const fz=(x,e)=>(e>0?a1:a2)+e*bol*(hoog?.5:1)*(1-x*x)*.65;lak.vorm(rooster((u,v)=>{const x=2*u-1,z=mix(fz(x,-1),fz(x,1),v);return[x*(wt*(1-.05*abs(2*v-1)**2)),yd-.05*abs(2*v-1)**3*abs(x)-.05*(1-abs(x))*0+.05*(1-x*x)-(abs(2*v-1)**4)*.02,z];},14,10,true),null,s==='sport'?'#101114':k);
    // binnen: stoelen, dashboard, stuur
    const zs=hoog?a0-1.35:md-.38,zy=p.k-.02;for(const i of [-1,1]){b.vorm(new THREE.CapsuleGeometry(.17,.26,4,10).scale(1.15,1,.45),mat(i*.36,zy,zs,-.14),'#26282d');b.vorm(new THREE.CapsuleGeometry(.07,.12,4,8).scale(1,1,.6),mat(i*.36,zy+.3,zs-.05,0,0,PI/2),'#26282d');}if(!hoog&&!sport)b.vorm(new THREE.CapsuleGeometry(.15,.8,4,10).scale(1,1,.5),mat(0,zy,a2-.02,-.1,0,PI/2),'#26282d');
    b.blok(0,p.k-.05,(a0+a3)/2,w*.74,.05,(a0-a3)*.86,'#15161a').blok(0,p.k+.03,a0-.18,w*.72,.12,.3,'#1b1c20');b.vorm(new THREE.TorusGeometry(.17,.018,6,18),mat(.36,p.k+.1,a0-.42,-.5),'#17181b');
    if(sport){lak.vorm(new THREE.CapsuleGeometry(.05,w*.82,4,10).scale(.35,1,2.6),mat(0,p.kont+.2,-L+.2,0,0,PI/2),k);for(const i of [-1,1])b.blok(i*.6,p.kont+.08,-L+.24,.035,.24,.14,'#17181b');if(s==='race')for(const x of [-.17,.17])lak.vorm(rooster((u,v)=>{const z=mix(a0+.2,L-.06,u);return[x+(v-.5)*.16,punt(z,.97,.008)[1],z];},14,1,false),null,'#f4f2ec');}
    if(s==='taxi')b.blok(0,p.dak+.12,-.3,.55,.18,.22,'#fff7cf').blok(0,p.dak+.03,-.3,.6,.03,.27,donker);if(s==='taxi')vlakje(b,-L*.55,L*.5,()=>.62,()=>.7,'#1b1d21',.005,20);if(s==='politie'){vlakje(b,-L*.86,L*.8,()=>.6,()=>.68,'#e8761c',.005,26);vlakje(b,-L*.86,L*.8,()=>.7,()=>.79,'#1d4796',.005,26);b.blok(0,p.dak+.035,-.35,1.15,.04,.3,donker);}
    if(s==='ijs'){vlakje(b,-L*.8,L*.45,()=>.84,()=>.95,'#e56fa8',.006,20);b.vorm(new THREE.ConeGeometry(.3,.75,18),mat(0,2.45,-.3,PI),'#c98a45');b.bol(0,2.95,-.3,.34,'#fff6ea',3).bol(0,3.3,-.3,.24,'#f08fbb',3);b.blok(w/2-.02,1.52,-.6,.05,.62,1.5,'#1b2127').blok(w/2+.14,1.86,-.6,.36,.04,1.6,'#e56fa8',0);}}
  return vormen[sl]=[[lak.klaar(),LAK],[b.klaar(),MAT],[gl.klaar(),GLAS],...extra].filter(q=>q[0].attributes.position.count);}
const autos=[],VERF=['#7a1218','#1c4f86','#c98a1a','#e9e7e1','#2b5b4c','#2e3238','#8b9095','#a83a22','#14161a','#b9bec2'];
class Auto{ // geparkeerde auto naast de baan
 constructor(s,x,z,h,k=kies(VERF)){Object.assign(this,{s,x,z,h});this.k=k;this.o=new THREE.Group();for(const [g,m] of autoVorm(s,k)){const q=new THREE.Mesh(g,m);q.castShadow=true;this.o.add(q);}wielen(this);this.o.position.set(x,grond(x,z),z);this.o.rotation.y=h;S.add(this.o);autos.push(this);}
 weg(){S.remove(this.o);const i=autos.indexOf(this);if(i>=0)autos.splice(i,1);}
}

// ── Mensen ──
// Echte 3D-mensen (stad/mensen.js): huid met botten, elke mens krijgt eigen kleuren kleren, haar en huid
const LENGTE=1.17,LICHAAM={},MENSNAAM=['ryan','lina','m1','m2','m3','v1','v2','v3','boef','agent','m4','m5','m6','v4','v5','v6'],BEWEEG={};
{const ab=t=>{const b=atob(t),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u.buffer;},laad=new THREE.TextureLoader();
 for(const n of MENSNAAM){const d=window.STADMENS[n],vorm=l=>{const g=new THREE.BufferGeometry(),P=new Int16Array(ab(l.P)),q=new Float32Array(P.length);for(let i=0;i<P.length;i++)q[i]=P[i]/16000;g.setAttribute('position',new THREE.BufferAttribute(q,3));g.setAttribute('normal',new THREE.BufferAttribute(new Int8Array(ab(l.N)),4,true));g.setAttribute('uv',new THREE.BufferAttribute(new Uint16Array(ab(l.U)),2,true));g.setAttribute('skinIndex',new THREE.BufferAttribute(new Uint8Array(ab(l.SI)),4));g.setAttribute('skinWeight',new THREE.BufferAttribute(new Uint8Array(ab(l.SW)),4,true));g.setAttribute('deel',new THREE.BufferAttribute(new Uint8Array(ab(l.D)),1));g.setIndex(new THREE.BufferAttribute(new Uint16Array(ab(l.I)),1));return g;};
  const tex=(f,k)=>{const t=laad.load('stad/mens/'+f+'.webp');t.flipY=false;if(k)t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=k&&!TEL?8:4;return t;},L={botten:d.botten,inv:d.botten.map(b=>new THREE.Matrix4().makeTranslation(-b[0],-b[1],-b[2]))},een=(k,f)=>Object.defineProperty(L,k,{configurable:true,get(){const v=f();Object.defineProperty(L,k,{value:v});return v;}});
  een('hoog',()=>vorm(d.hoog));een('laag',()=>vorm(d.laag));const sp0=n==='ryan'||n==='lina';een('t',()=>tex(TEL||sp0?n:n+'-g',1));een('nt',()=>sp0||!TEL?tex(n+'-relief'):null);LICHAAM[n]=L;}
 for(const k in window.STADMENS.clips){const c=window.STADMENS.clips[k];BEWEEG[k]={F:c.F,T:c.T,Q:new Int16Array(ab(c.Q)),P:new Int16Array(ab(c.P))};}}
const mensBol=new THREE.Sphere(new THREE.Vector3(0,.9,0),1.5);
// de foto's van echte kleren blijven zoals ze zijn; een gekocht shirt kleurt alleen de stof van het bovenstuk
function mensStof(t,L){const m=new THREE.MeshStandardMaterial({map:L.t,normalMap:L.nt,normalScale:new THREE.Vector2(.8,-.8),roughness:.8,envMapIntensity:.6,alphaTest:.42});
  const U={kTop:{value:new THREE.Color(t.trui||'#fff')},kHemd:{value:new THREE.Color(t.hemd||'#f1eee6')},kPrint:{value:new THREE.Color(t.kPrint||'#f3efe2')},kBroek:{value:new THREE.Color(t.broek||'#fff')},verfK:{value:new THREE.Vector4(t.trui?1:0,t.broek?1:0,t.print||0,L.botten[6][1])},pet:{value:t.pet?L.botten[4][1]+.12:9}};
  m.onBeforeCompile=q=>{Object.assign(q.uniforms,U,{korrel:korrelU});q.vertexShader=q.vertexShader.replace('#include <common>','#include <common>\nattribute float deel;varying float vD;varying vec3 vP;').replace('#include <begin_vertex>','#include <begin_vertex>\nvD=deel;vP=position;');
    q.fragmentShader=q.fragmentShader.replace('#include <common>','#include <common>\nvarying float vD;varying vec3 vP;uniform vec3 kTop,kHemd,kBroek,kPrint;uniform vec4 verfK;uniform float pet;uniform sampler2D korrel;float mhuid;float mh(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}').replace('#include <map_fragment>',`#include <map_fragment>
    {vec3 c=diffuseColor.rgb;float l=dot(c,vec3(.3,.59,.11)),d=floor(vD+.5);mhuid=smoothstep(1.45,1.9,c.r/max(c.b,.004))*smoothstep(1.12,1.3,c.r/max(c.g,.004))*smoothstep(.03,.09,l);
    if(d==1.&&verfK.x>.5){vec3 st=kTop;if(verfK.z>.5&&verfK.z<1.5){vec2 q=vec2(vP.x+vP.z*.7,vP.y)*9.;for(int i=0;i<2;i++){vec2 k=floor(q),f=fract(q)-.5;float h=mh(k+float(i)*7.);vec2 o=f-(vec2(h,mh(k+3.))-.5)*.35;float r=length(o),a=atan(o.y,o.x)+h*6.;float bl=smoothstep(.02,-.02,r-.3*(.55+.45*abs(cos(a*2.5))));st=mix(st,mix(kPrint,kHemd,float(i)*.75)*(.72+.5*r*2.),bl*step(.18,h));q=q*1.3+5.3;}}
      else if(verfK.z>1.5&&verfK.z<2.5)st=mix(st,kPrint,step(.5,fract(vP.y*13.))*.85);
      diffuseColor.rgb=mix(st*mix(.42,1.2,sqrt(clamp(l,0.,1.))),c,mhuid);}
    if(d==2.&&verfK.y>.5)diffuseColor.rgb=mix(kBroek*mix(.4,1.3,sqrt(clamp(l,0.,1.))),c,mhuid);
    if((d==5.||d==4.)&&vP.y>pet&&l<.2&&d==5.)discard;if(d<4.&&d>.5)mhuid*=.6;else if(d==5.)mhuid=0.;else mhuid=max(mhuid,.3);}`)
    .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=vD>5.5?.12:vD>4.5?.5:mix(.9,.46+.14*texture2D(korrel,vMapUv*22.).g,mhuid);')
    .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
    {float na=smoothstep(9.,2.,length(vViewPosition));if(na>0.&&vD<5.5){vec3 kn=texture2D(korrel,vMapUv*(mhuid>.5?34.:52.)).rgb-.5;normal=normalize(normal+vec3(kn.r+kn.b,kn.g-kn.b,0.)*na*mix(.22,.13,mhuid));}}`)
    .replace('#include <opaque_fragment>',`outgoingLight+=diffuseColor.rgb*vec3(.10,.025,.012)*mhuid*reflectedLight.directDiffuse;
    #if NUM_DIR_LIGHTS > 0
    {float nl=dot(normal,directionalLights[0].direction),nv=clamp(dot(normal,normalize(vViewPosition)),0.,1.);float rand=smoothstep(-.32,.06,nl)*(1.-smoothstep(.06,.5,nl));outgoingLight+=diffuseColor.rgb*directionalLights[0].color*(vec3(.085,.022,.01)*rand*mhuid+vec3(.05)*pow(1.-nv,3.)*(1.-mhuid)*smoothstep(-.3,.4,nl));}
    #endif
    #include <opaque_fragment>`);};
  m.customProgramCacheKey=()=>'mens5'+(L.nt?1:0);return m;}
const petVorm={};function petG(k){return petVorm[k]||(petVorm[k]=(()=>{const b=new Bouw();b.vorm(new THREE.SphereGeometry(1,18,9,0,2*PI,0,PI*.5).scale(.112,.115,.138),mat(0,.115,.012,-.1),k);b.vorm(new THREE.CylinderGeometry(.092,.1,.012,16,1,false,-PI/2,PI),mat(0,.128,.125,.16),k);b.vorm(new THREE.SphereGeometry(.012,6,5),mat(0,.232,0),k);return b.klaar();})());}
function maakPop(t,speler){const L=LICHAAM[t.m||(t.vrouw?'lina':'ryan')],o=new THREE.Group(),l=new THREE.Group(),B=L.botten.map(()=>new THREE.Bone()),O=window.STADMENS.ouder;l.scale.setScalar(LENGTE*(t.maat||1));o.add(l);
  B.forEach((b,i)=>{const q=L.botten[i],v=O[i]<0?[0,0,0]:L.botten[O[i]];b.position.set(q[0]-v[0],q[1]-v[1],q[2]-v[2]);(O[i]<0?l:B[O[i]]).add(b);});
  const st=mensStof(t,L),m=new THREE.SkinnedMesh((speler||!TEL)&&!t.licht?L.hoog:L.laag,st),sk=new THREE.Skeleton(B,L.inv);m.boundingSphere=mensBol;m.castShadow=true;m.receiveShadow=!!speler||!TEL;l.add(m);m.bind(sk,new THREE.Matrix4());
  if(t.kop)B[4].scale.setScalar(t.kop);if(t.pet)B[4].add(new THREE.Mesh(petG(t.pet),MAT));
  const p={o,l,B,m,t,hy:L.botten[0][1],weg(){o.removeFromParent();sk.dispose();st.dispose();}};return p;}
// Echte, opgenomen bewegingen: stilstaan, lopen, rennen en dansen vloeien in elkaar over
const pasR=v=>v<1.6?3.7:v<4.4?3.7-(v-1.6)*.5:max(1.75,2.3-(v-4.4)*.18),mixQ=new Float32Array(68),mixP=[0,0,0],_mq=new THREE.Quaternion(),_me=new THREE.Euler();
function voegBij(c,fr,w,laatst){if(w<=.001)return;const F=c.F;fr=((fr%1)+1)%1*F;const i=floor(fr)%F,j=laatst&&i===F-1?i:(i+1)%F,t=fr-floor(fr),Q=c.Q,a=i*68,b=j*68;
  for(let k=0;k<68;k+=4){const o=a+k,p=b+k,s1=Q[o]*Q[p]+Q[o+1]*Q[p+1]+Q[o+2]*Q[p+2]+Q[o+3]*Q[p+3]<0?-t:t,u=1-t;let x=Q[o]*u+Q[p]*s1,y=Q[o+1]*u+Q[p+1]*s1,z=Q[o+2]*u+Q[p+2]*s1,q=Q[o+3]*u+Q[p+3]*s1;const g=(mixQ[k]*x+mixQ[k+1]*y+mixQ[k+2]*z+mixQ[k+3]*q<0?-w:w)/32767;mixQ[k]+=x*g;mixQ[k+1]+=y*g;mixQ[k+2]+=z*g;mixQ[k+3]+=q*g;}
  for(let k=0;k<3;k++)mixP[k]+=(c.P[i*3+k]*(1-t)+c.P[j*3+k]*t)*w/1e4;}
function loopPop(p,fase,snel,mik,zit){const B=p.B,x=(i,v)=>B[i].rotation.x=v;
  if(zit){B.forEach(b=>b.rotation.set(0,0,0));const s=sin(fase);x(11,-1.45);x(14,-1.3);x(12,.45);x(15,.3);x(1,.12);x(2,.18);x(4,.25);x(5,-.35);x(8,-.35);x(6,-.5);x(9,-.5);B[1].rotation.z=s*.1;B[4].rotation.z=s*.2;B[0].position.set(0,p.hy,0);p.lt=0;return;}
  const g=p.t.vrouw?'v_':'m_',C=k=>BEWEEG[g+k],f=fase/(2*PI);mixQ.fill(0);mixP[0]=mixP[1]=mixP[2]=0;
  if(p.dans){const c=C(p.dans)||C('dans');voegBij(c,(tijd-(p.dansT||0))/c.T,1,true);}
  else{const k=klem(snel/1.1,0,1),nr=p.o.id*7.3,u=(tijd+nr)%17;
    if(k<1){const kijk=C('kijk'),w=klem(min(u/.5,(kijk.T-u)/.5),0,1);voegBij(C('stil'),(tijd+nr)/C('stil').T,(1-k)*(1-w));voegBij(kijk,u/kijk.T,(1-k)*w,true);}
    const r=klem((snel-2)/1.8,0,1),q=klem((snel-4.6)/1.8,0,1);voegBij(C('loop'),f,k*(1-r));voegBij(C('ren'),f,k*r*(1-q));voegBij(C('snel'),f,k*r*q);}
  const dt=tijd-(p.lt||0),e=!p.lt||dt>.4?1:1-Math.exp(-16*max(0,dt));p.lt=tijd;
  for(let i=0;i<17;i++){_mq.set(mixQ[i*4],mixQ[i*4+1],mixQ[i*4+2],mixQ[i*4+3]).normalize();
    if(mik&&(i===1||i===2||i>=5&&i<=10||i===4)){if(i===5)_me.set(-1.15,0,-.42);else if(i===6)_me.set(-.35,0,0);else if(i===8)_me.set(-1.42,0,0);else if(i===9)_me.set(-.08,0,0);else _me.set(0,0,0);_mq.setFromEuler(_me);if(i===1){_q2.setFromEuler(_me.setFromQuaternion(B[0].quaternion,'YXZ').set(-_me.x*.8,-_me.y,-_me.z*.8,'YXZ'));_me.order='XYZ';_mq.copy(_q2);}}
    B[i].quaternion.slerp(_mq,e);}
  B[0].position.set(mixP[0],p.hy+mixP[1],mixP[2]);}
const _q2=new THREE.Quaternion();
const BURGER=()=>{const m=kies(['m1','m2','m3','m4','m5','m6','v1','v2','v3','v4','v5','v6']);return{m,vrouw:m[0]==='v'?1:0,trui:random()<.35?kies(['#c9b79a','#3f6f8f','#8c3f3a','#e6dfd0','#4d6b46','#2f3440','#c98a3a','#7d5a86','#b9c4cc','#d77f7f']):null,print:random()<.12?1:0,kPrint:kies(['#f3efe2','#e8c25a','#2b3a55']),broek:random()<.35?kies(['#33456a','#4d4036','#25282d','#8a8374']):null,maat:tussen(.95,1.04)};};
const sp={x:0,z:-560,y:0,h:0};let begonnen=false,bezig=false,klok=.3;

// ── Deeltjes ──
const _m=new THREE.Matrix4(),_c=new THREE.Color(),_v=new THREE.Vector3(),_v2=new THREE.Vector3(),_z=new THREE.Vector3(0,0,1);
const DN=TEL?300:520,deel=new THREE.InstancedMesh(new THREE.PlaneGeometry(.34,.34),new THREE.MeshBasicMaterial({transparent:true,opacity:.62,depthWrite:false,map:(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');for(let i=0;i<26;i++){const a=random()*6.28,q=random()*13,r=9+random()*11,x=32+cos(a)*q,y=32+sin(a)*q,v=g.createRadialGradient(x,y,0,x,y,r);v.addColorStop(0,'rgba(255,255,255,.3)');v.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=v;g.fillRect(0,0,64,64);}return new THREE.CanvasTexture(c);})()}),DN),dl=Array.from({length:DN},()=>({t:0}));deel.frustumCulled=false;S.add(deel);let dI=0;for(let i=0;i<DN;i++)deel.setColorAt(i,_c.set('#fff'));
const ROOK=new Set(['#444','#555','#9a9a9a','#333','#222','#666']),VUUR=new Set(['#ff8a2a','#ffb347','#ff5a1f','#ff8a1f']);function stof(x,y,z,kl,t=.5,kr=3,gr=1){const d=dl[dI];Object.assign(d,{x,y,z,gr,vx:tussen(-kr,kr),vy:tussen(.5,kr*1.4),vz:tussen(-kr,kr),t,T:t});if(ROOK.has(kl)){d.w=1;d.vx*=.25;d.vz*=.25;d.vy=tussen(1.1,2.4);d.t=d.T=t*tussen(1.5,2.3);}else if(VUUR.has(kl)&&kr<2){d.w=2;d.vx*=.3;d.vz*=.3;d.vy=tussen(.8,2);}else d.w=0;deel.setColorAt(dI,_c.set(kl));deel.instanceColor.needsUpdate=true;dI=(dI+1)%DN;}
const _c0=new THREE.Vector3(),_c1=new THREE.Vector3();function deelTik(dt){for(let i=0;i<DN;i++){const d=dl[i];if(d.t>0){d.t-=dt;if(!d.w)d.vy-=9*dt;d.x+=d.vx*dt;d.y+=d.vy*dt;d.z+=d.vz*dt;const u=max(0,d.t/d.T),s=(d.w===1?(1.1+(1-u)*3.6)*min(1,u*3):d.w===2?min(1,u*2.2)*2.1:u*1.2)*d.gr;_m.compose(_c0.set(0,0,0),cam.quaternion,_c1.setScalar(s)).setPosition(d.x,d.y,d.z);}else _m.makeScale(0,0,0);deel.setMatrixAt(i,_m);}deel.instanceMatrix.needsUpdate=true;}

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
    const n=ac.currentTime,k=(v%13)/13,t=48+min(v,45)*1.3+k*42;mo.o.frequency.setTargetAtTime(t,n,.06);mo.o2.frequency.setTargetAtTime(t/2,n,.06);mo.f.frequency.setTargetAtTime(260+gas*500+v*14,n,.08);mo.g.gain.setTargetAtTime(G.rijdt&&bezig?.055+gas*.04:0,n,.08);},
  dempen(){if(ac)uit.gain.value=bew.geluid?.8:0;},stil(s){if(ac)s?ac.suspend():ac.resume();}
};
let mT=0,mI=0;const LIED={bpm:112,akk:[[45,48,52],[41,45,48],[48,52,55],[43,47,50]],mel:[[69,0,72,76,0,74,72,0],[69,0,0,72,77,0,76,72],[67,0,72,76,0,79,76,0],[74,0,71,0,74,76,74,71],[81,0,79,76,0,72,76,0],[77,0,76,0,72,0,69,0],[76,79,0,76,72,0,67,72],[74,0,79,0,74,71,0,0]]};
const hz=m=>440*2**((m-69)/12);
function muziekTik(){if(!ac||!bew.muziek||ac.state!=='running'||document.hidden||!bezig&&!$('menu').classList.contains('aan')||appSpeelt()){mT=0;return;}const st=60/LIED.bpm/2;if(mT<ac.currentTime)mT=ac.currentTime+.05;
  while(mT<ac.currentTime+.35){const s=mI%8,m=floor(mI/8)%16,a=LIED.akk[m%4],n=LIED.mel[m%8][s];if(s%4===0)G.toon(120,.16,.5,'sine',42,mUit,mT);if(s%4===2)G.sis(.13,.2,1800,'highpass',mUit,mT);G.sis(.04,.07,7000,'highpass',mUit,mT);if([0,3,6].includes(s))G.toon(hz(a[0]-12),st*1.6,.26,'triangle',null,mUit,mT);if(s%2)a.forEach(q=>G.toon(hz(q+12),st*.8,.04,'sawtooth',null,mUit,mT));if(n&&m>=4)G.toon(hz(n),st*1.5,.09,'square',null,mUit,mT);mT+=st;mI++;}}
setInterval(muziekTik,120);

const oog=new THREE.Vector3(0,30,0),kijkP=new THREE.Vector3();
const K=k=>new THREE.Color(k),LU={boven:[K('#0a1230'),K('#2a78cf')],onder:[K('#26315c'),K('#e9dcc8')],avondB:K('#54509a'),avondO:K('#ff8d6a')};
function licht(dt){klok=(klok+dt/420)%1;const h=sin(klok*2*PI)*.9+.42,dag=klem(h*2.2+.45,0,1),rood=klem(1-abs(h-.12)*2.6,0,1);
  luchtU.boven.value.copy(LU.boven[0]).lerp(LU.boven[1],dag).lerp(LU.avondB,rood*.65);luchtU.onder.value.copy(LU.onder[0]).lerp(LU.onder[1],dag).lerp(LU.avondO,rood*.8);luchtU.zonK.value.set(dag<.25?'#5b6da8':'#ffd9a0');luchtU.wolk.value=dag;luchtU.t.value=tijd;windU.value=tijd;eilandTik();if(begonnen&&!TEL)grasTik();S.fog.color.copy(luchtU.onder.value);{const y=max(0,cam.position.y-8);S.fog.near=(TEL?170:230)+y*3;S.fog.far=(TEL?1000:1900)+y*9;}lucht.position.copy(cam.position);
  hemi.intensity=2.3-dag*1.0;zon.intensity=.9+dag*2.5;zon.color.set(dag<.25?'#9db4ff':'#ffe0b0').lerp(LU.avondO,rood*.5);const e=.34+dag*.66;MAT.envMapIntensity=.6*e;MATS.envMapIntensity=.5*e;MATBLAD.envMapIntensity=.5*e;sprieten.material.envMapIntensity=.4*e;MATRAAM.envMapIntensity=.9*e;LAK.envMapIntensity=1.1*e;GLAS.envMapIntensity=1.2*e;MATRAAM.emissiveIntensity=(1-dag)*1.3;dagU.value=.45+.55*dag;LAND.MATLAND.envMapIntensity=LAND.VER.land.envMapIntensity=LAND.VER.steen.envMapIntensity=.5*e;LAND.VER.raam.envMapIntensity=.9*e;LAND.VER.raam.emissiveIntensity=(1-dag)*1.3;golf.offset.set(tijd*.012,tijd*.008);golf2.offset.set(tijd*.03,tijd*.02);
  const f=begonnen?sp:{x:BX(4),z:BX(3)+32};const fy=(f.y||0)>4||(f.y||0)<-4?f.y:0;zon.target.position.set(f.x,fy,f.z);zon.position.set(f.x+zonR.x*130,fy+130*zonR.y+25,f.z+zonR.z*130);wieken.rotation.z=tijd*.7;}

// ── Spiegeling: ruiten en auto's laten de echte straat zien ──
const luchtEnv=S.environment;let stadEnv=null;
function spiegelStad(){const uit=[];S.traverse(o=>{if(o.isSkinnedMesh&&o.visible){o.visible=false;uit.push(o);}});const y=lucht.position.clone(),n=S.fog;S.fog=null;S.position.set(0,-7,0);lucht.position.set(0,0,0);const G0=new THREE.PMREMGenerator(R);try{stadEnv=G0.fromScene(S,0,.5,1500).texture;}catch(e){}S.fog=n;S.position.set(0,0,0);lucht.position.copy(y);S.updateMatrixWorld(true);for(const o of uit)o.visible=true;}
const inStad=(x,z)=>ring(x,z)<262||buiten(x,z)&&LAND.nieuw(vakA(x),vakA(z));
function spiegelTik(){if(!stadEnv)return;const e=inStad(cam.position.x,cam.position.z)&&cam.position.y<60?stadEnv:luchtEnv;if(S.environment!==e)S.environment=e;}

// ── Filmlaag: zachte schaduw in hoeken, gloed en filmkleuren (alleen op snelle computers) ──
let film=null;
function maakFilm(){const T=(o={})=>new THREE.WebGLRenderTarget(4,4,Object.assign({type:THREE.HalfFloatType,depthBuffer:false},o)),A=T({samples:4,depthBuffer:true}),H=T({type:THREE.UnsignedByteType}),B1=T(),B2=T();A.depthTexture=new THREE.DepthTexture(4,4);A.depthTexture.type=THREE.UnsignedIntType;
  const vl=new THREE.Mesh(new THREE.BufferGeometry()),sc=new THREE.Scene(),oc=new THREE.OrthographicCamera();vl.geometry.setAttribute('position',new THREE.BufferAttribute(new Float32Array([-1,-1,0,3,-1,0,-1,3,0]),3));vl.frustumCulled=false;sc.add(vl);
  const M=(u,f)=>new THREE.ShaderMaterial({uniforms:u,depthTest:false,depthWrite:false,fog:false,vertexShader:'varying vec2 u;void main(){u=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'varying vec2 u;\n'+f});
  const D='uniform sampler2D diepte;uniform mat4 inv;vec3 pos(vec2 q){vec4 p=inv*vec4(vec3(q,texture2D(diepte,q).r)*2.-1.,1.);return p.xyz/p.w;}\n',ud={diepte:{value:A.depthTexture},inv:{value:cam.projectionMatrixInverse}};
  const ao=M({...ud,pr:{value:cam.projectionMatrix}},D+`uniform mat4 pr;void main(){vec3 p=pos(u);if(p.z<-120.){gl_FragColor=vec4(1.);return;}vec3 n=normalize(cross(dFdx(p),dFdy(p)));vec2 q=mod(floor(gl_FragCoord.xy),4.);float r=fract(dot(q,vec2(.25,.0625))+q.x*q.y*.1875)*6.283,o=0.;p+=n*.03;
    for(int i=0;i<12;i++){float f=(float(i)+.5)/12.,a=r+float(i)*2.4;float h=1.-f*.9,w=sqrt(1.-h*h);vec3 t=normalize(abs(n.y)<.9?cross(n,vec3(0.,1.,0.)):cross(n,vec3(1.,0.,0.))),b=cross(n,t);vec3 s=p+(t*cos(a)*w+b*sin(a)*w+n*h)*(.12+1.1*f*f);vec4 c=pr*vec4(s,1.);vec2 e=c.xy/c.w*.5+.5;float z=pos(e).z;o+=step(s.z+.02,z)*smoothstep(2.2,.6,abs(p.z-z));}
    gl_FragColor=vec4(vec3(mix(1.-o/12.,1.,smoothstep(60.,120.,-p.z))),1.);}`),
  licht=M({b:{value:A.texture},px:{value:new THREE.Vector2()}},'uniform sampler2D b;uniform vec2 px;void main(){vec3 c=vec3(0.);for(int x=0;x<2;x++)for(int y=0;y<2;y++)c+=min(texture2D(b,u+(vec2(x,y)*2.-1.)*px).rgb,vec3(8.));c*=.25;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(.9,2.4,l),1.);}'),
  waas=M({b:{value:null},r:{value:new THREE.Vector2()}},'uniform sampler2D b;uniform vec2 r;void main(){vec3 c=vec3(0.);float t=0.;for(int i=-6;i<=6;i++){float w=exp(-float(i*i)/14.);c+=texture2D(b,u+r*float(i)).rgb*w;t+=w;}gl_FragColor=vec4(c/t,1.);}'),
  eind=M({...ud,b:{value:A.texture},a:{value:H.texture},g:{value:B1.texture},px:{value:new THREE.Vector2()}},D+`uniform sampler2D b,a,g;uniform vec2 px;void main(){float z=pos(u).z,o=0.,t=0.;for(int x=0;x<4;x++)for(int y=0;y<4;y++){vec2 q=u+(vec2(x,y)-1.5)*px;float w=exp(-abs(pos(q).z-z)*3.)+.001;o+=texture2D(a,q).r*w;t+=w;}o/=t;
    vec3 c=texture2D(b,u).rgb*mix(vec3(.17,.165,.18),vec3(1.),o)+texture2D(g,u).rgb*.42;gl_FragColor=vec4(c,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    vec3 k=gl_FragColor.rgb;k=mix(k,k*k*(3.-2.*k),.32);float l=dot(k,vec3(.3,.59,.11));k=mix(vec3(l),k,1.06)*mix(vec3(.985,1.,1.02),vec3(1.05,1.,.93),l);vec2 v=u-.5;k*=1.-dot(v,v)*.26;gl_FragColor=vec4(k,1.);}`);
  const doe=(m,t)=>{vl.material=m;R.setRenderTarget(t);R.render(sc,oc);};
  return{maat(){const v=R.getDrawingBufferSize(new THREE.Vector2()),w=v.x,h=v.y;A.setSize(w,h);H.setSize(w>>1,h>>1);B1.setSize(w>>2,h>>2);B2.setSize(w>>2,h>>2);licht.uniforms.px.value.set(1/w,1/h);eind.uniforms.px.value.set(2/w,2/h);this.w=w;this.h=h;},
    teken(){R.setRenderTarget(A);R.render(S,cam);R.shadowMap.autoUpdate=false;doe(ao,H);doe(licht,B1);for(const f of [1.3,2.6]){waas.uniforms.b.value=B1.texture;waas.uniforms.r.value.set(f*4/this.w,0);doe(waas,B2);waas.uniforms.b.value=B2.texture;waas.uniforms.r.value.set(0,f*4/this.h);doe(waas,B1);}doe(eind,null);R.shadowMap.autoUpdate=true;},
    weg(){[A,H,B1,B2].forEach(t=>t.dispose());R.setRenderTarget(null);}};}
if(!TEL)try{film=maakFilm();film.maat();addEventListener('resize',()=>film&&film.maat());}catch(e){film=null;}
// ── De klok van het spel ──
const W={THREE,S,cam,R,TEL,CODE,Bouw,mat,rooster,MAT,LAK,GLAS,MATS,grond,inMuur,inBlok,duw,maakPop,loopPop,BURGER,stof,deelTik,G,bew,bewaar,sp,Auto,autos,lodTik,LIED,terug,kijkP,LAND,eilandTik,lucht,stadAuto:!!EA,
  get tijd(){return tijd;},set tijd(v){tijd=v;},get bezig(){return bezig;},set bezig(v){bezig=v;},get begonnen(){return begonnen;},set begonnen(v){begonnen=v;},get klok(){return klok;},set klok(v){klok=v;}};
const spel=window.BlazeKarts(W);
let vorige=performance.now(),traag=0,beeld=0,stand=0;
function valTik(dt){valT.offset.y=tijd*.9;const D=hypot(VAL.x-sp.x,VAL.z-sp.z);if(D<70)for(let q=0;q<2;q++)if(random()<dt*30)stof(VAL.x+tussen(-4,4),.8,VAL.z-3.5+tussen(-1,1),kies(['#fff','#d8f1fb']),.9,2.4);}
function beeldje(nu){requestAnimationFrame(beeldje);const echt=min(.25,(nu-vorige)/1000);vorige=nu;spel.padTik(echt);if($('slot').classList.contains('aan')&&beeld>4)return;const dt=min(.1,echt);
  if(bezig){const n=Math.ceil(dt/.02);for(let i=0;i<n&&bezig;i++)spel.stap(dt/n);spel.beeld(dt);if(bezig)spel.hud(dt);}else if(spel.race.fase==='menu')spel.menuTik(dt);
  lichtTik();valTik(dt);licht(0);spel.camera(bezig?dt:0);
  if(beeld===3&&!stadEnv){const {x,z}=sp;sp.x=sp.z=0;eilandTik();spiegelStad();sp.x=x;sp.z=z;eilandTik();}spiegelTik();if(film)film.teken();else R.render(S,cam);beeld++;
  // te langzaam? dan minder scherp en daarna zonder schaduw
  if(bezig&&beeld>40){traag+=(echt-traag)*.04;if(traag>.034&&film){film.weg();film=null;traag=.02;beeld=5;}else if(traag>.034&&stand<4){stand++;traag=.02;beeld=5;if(stand===3){R.shadowMap.enabled=false;zon.castShadow=false;S.traverse(o=>{if(o.material)o.material.needsUpdate=true;});}else{scherp=max(.75,scherp*.78);maat();}}}}
requestAnimationFrame(beeldje);
if(location.hash==='#test')window.__kart={W,spel,...spel.test,get film(){return film;}};
})();
