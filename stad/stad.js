// 🏙️ Blaze Runners: eigen 3D-stadsspel. Alles (stad, auto's, mensen, geluid) wordt hier zelf gemaakt.
(function(){
'use strict';
const CODE='2580'; // de code om het spel te openen
const IC={auto:'<path d="M4 16v-3l2-5q.6-1.5 2-1.5h8q1.400 2 1.500l2 5v3zM4 16v2.500h3V16m10 0v2.500h3V16M7 13h.010M17 13h.010M5.500 10.500h13"/>'.replace('q1.400 2 1.500','q1.4 0 2 1.5'),deur:'<path d="M6 20V4h12v16M4 20h16M14.500 12v.500"/>',stap:'<circle cx="13" cy="4.500" r="1.800"/><path d="M12 8l-1 6 3 3 1 4M11 14l-2 3-2.500 3.500M12 8L8.500 10.500 8 13.500M12.500 9l2.500 2.500 3 .500"/>',spring:'<path d="M12 19V6m-5.500 5.500L12 6l5.500 5.500"/>',slip:'<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/><path d="M12 4v5M12 15v5M4 12h5M15 12h5"/>',richt:'<circle cx="12" cy="12" r="6.500"/><path d="M12 2.500v6M12 15.500v6M2.500 12h6M15.500 12h6"/>',wissel:'<path d="M5 9a7.500 7.500 0 0 1 13-1.500M19 4v4h-4M19 15a7.500 7.500 0 0 1-13 1.500M5 20v-4h4"/>',tel:'<rect x="7" y="3" width="10" height="18" rx="2"/><path d="M11 18h2"/>',mens:'<circle cx="12" cy="8" r="3.500"/><path d="M5 20q0-6.500 7-6.500t7 6.500"/>',pauze:'<path d="M9 6v12M15 6v12"/>',bom:'<circle cx="11" cy="14" r="6"/><path d="M15 10l2.500-2.500M17 5l1 2 2 1"/>',spuit:'<path d="M3 9h14v4H9l-1.500 6H4.500L6 13H3zM17 10.500h4M10 13v2.500"/>',ster:'<path d="M12 3.500l2.600 5.600 6 .700-4.500 4.100 1.300 6-5.400-3.100-5.400 3.100 1.300-6L3.400 9.800l6-.700z" fill="currentColor"/>'},ic=n=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+IC[n]+'</svg>';
const $=id=>document.getElementById(id),{PI,sin,cos,abs,min,max,hypot,floor,random,sign}=Math;
const klem=(v,a,b)=>v<a?a:v>b?b:v,kies=a=>a[floor(random()*a.length)],tussen=(a,b)=>a+random()*(b-a);
const hoekV=(a,b)=>{let d=(b-a)%(2*PI);if(d>PI)d-=2*PI;if(d<-PI)d+=2*PI;return d;};

// ── Bewaren ──
let wie='Armin';try{wie=localStorage.getItem('la_actieve_gebruiker')||'Armin';}catch(e){}
const SLEUTEL='la_stad_'+wie;
let bew={geld:509,missie:0,sterren:[],heb:{},wie:'ryan',look:{ryan:{shirt:'sblauw',pet:'geen'},lina:{shirt:'sroze',pet:'geen'}},huis:'',auto:'',muziek:true,geluid:true,klussen:0};
try{const o=JSON.parse(localStorage.getItem(SLEUTEL)||'null');if(o&&typeof o==='object')bew=Object.assign(bew,o);}catch(e){}
if(!bew.start509){bew.start509=1;bew.geld=max(509,bew.geld);if(bew.heb.kleeroranje)bew.heb.soranje=bew.heb.poranje=1;if(bew.heb.kleergoud)bew.heb.sgoud=1;}
Object.assign(bew.heb,{verf:1,bom:1,sblauw:1,sroze:1,swit:1,geen:1});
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
const hemi=new THREE.HemisphereLight('#dcefff','#8a7a5c',1.7),zon=new THREE.DirectionalLight('#ffe2b0',3.2);const TEL=matchMedia('(pointer:coarse)').matches;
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
const structuur=(m,muur)=>{m.onBeforeCompile=q=>{q.uniforms.korrel=korrelU;q.uniforms.gras=grasU;q.vertexShader=q.vertexShader.replace('#include <common>','#include <common>\nattribute float soort;varying float vS;varying vec3 vW;').replace('#include <project_vertex>','#include <project_vertex>\nvS=soort;vW=(modelMatrix*vec4(transformed,1.)).xyz;');
  q.fragmentShader=q.fragmentShader.replace('#include <common>','#include <common>\nvarying float vS;varying vec3 vW;uniform sampler2D korrel,gras;'+RUISG+BAKSTEEN).replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>'+RELIEF).replace('#include <color_fragment>',`#include <color_fragment>
  float hoogte=0.,reliefV=0.;vec3 scheef=vec3(0.);
  {float af=length(vViewPosition),ver=smoothstep(90.,10.,af),dicht=smoothstep(38.,5.,af);vec3 gn=normalize(cross(dFdx(vW),dFdy(vW)));vec2 p=abs(gn.y)>.6?vW.xz:vec2(abs(gn.x)>abs(gn.z)?vW.z:vW.x,vW.y);reliefV=ver;float bk;`+(muur?`
  float raam=texture2D(metalnessMap,vMetalnessMapUv).b,wand=texture2D(metalnessMap,vMetalnessMapUv).r;vec2 cel=floor(vMapUv*4.)+floor(vW.xz*.02);float hc=hs(cel+.5);
  float g=fb(p*.23),d=texture2D(korrel,p*.31).g*2.;vec3 w=diffuseColor.rgb*(.8+.4*g)*mix(1.,d,.45*ver);
  if(vS>.5){float v=bak(p,dicht,bk);w=mix(diffuseColor.rgb*vec3(.62,.6,.58)+.05,w*bk,v);hoogte+=v*.012;}
  w*=1.-.3*smoothstep(.45,.85,fb(vec2(p.x*1.3,p.y*.09+3.)))*(.4+.6*ver);w*=mix(.62,1.,smoothstep(0.,2.6,vW.y-.18));
  hoogte+=texture2D(korrel,p*.31).g*.014;reliefV*=wand;
  vec3 kz=sampledDiffuseColor.rgb;diffuseColor.rgb=mix(kz*(raam>.5?.55+.9*hc:.82),w,wand);
  scheef=raam*vec3(hc-.5,hs(cel+3.1)-.5,0.)*.07;`:`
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
    float sch=1.-smoothstep(.003,.011,abs(rs(p*.22)-.5));diffuseColor.rgb*=1.-.45*ver*sch*smoothstep(.45,.6,g);hoogte=d*.012-sch*.01*ver;}
  else if(vS>1.5){vec3 t=texture2D(gras,p*.36).rgb,u=texture2D(gras,p.yx*.083).rgb;diffuseColor.rgb*=mix(vec3(1.),t/vec3(.056,.064,.027),.8)*mix(vec3(1.),u/vec3(.056,.064,.027),.35)*(.5+.75*g)*.72;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.16,.12,.06)*(.6+g),smoothstep(.6,.75,g)*.45);hoogte=t.g*.03;}
  else if(vS>.5){vec2 mt=vec2(.8,.8),i=floor(p/mt),f=abs(fract(p/mt)-.5)*mt;float vo=1.-smoothstep(.375,.392,max(f.x,f.y)),d=texture2D(korrel,p*.4+hs(i)).g;diffuseColor.rgb*=(.74+.4*g)*(.86+.24*hs(i+.5))*mix(1.,d*2.,.55*ver)*mix(1.,vo*.55+.45,dicht);
    float kauw=smoothstep(.93,.97,rs(p*5.));diffuseColor.rgb*=1.-.25*kauw*ver;hoogte=(vo*.012+d*.01)*dicht;}
  else {float d=texture2D(korrel,p*.5).g;diffuseColor.rgb*=(.84+.3*g)*mix(1.,d*2.,.3*ver);hoogte=d*.006;}`)+'}');};m.customProgramCacheKey=()=>'st'+(muur?1:0);return m;};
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
const winkelRuit=(m,x,z,w,h,y,ri)=>{const u0=30/512,u1=60/512,v0=1-95/512,v1=1-60/512,a=w/2;m.vier([x-a*ri,y,z],[x+a*ri,y,z],[x+a*ri,y+h,z],[x-a*ri,y+h,z],[0,0,ri],'#fff',[u0,v0,u1,v0,u1,v1,u0,v1]);};
const eigenRnd=(x,z)=>{let q=(abs(floor(x*37.3)*7919+floor(z*53.7)*104729)%2147483000)+1;const f=()=>{q=(q*16807)%2147483647;return q/2147483647;};f();f();return f;};
const stuk={};function vak(x,z){if(mal)return mal;const k=floor((x+512)/128)+'_'+floor((z+512)/128);return stuk[k]||(stuk[k]={g:new Bouw(),m:new Bouw(),b:new Bouw()});}
function gebouw(x,z,w,d,h,kleur,dak='#8b8f98',y0=.18){const {g,m}=vak(x,z),a=w/2,b=d/2,y1=y0+h,lg=mal?mal.l:(LAAG[vakA(x)+','+vakA(z)]=LAAG[vakA(x)+','+vakA(z)]||[]),nu=max(1,Math.round(w/3.2))/RUIT,nd=max(1,Math.round(d/3.2))/RUIT,nh=max(1,Math.round(h/3.4))/RUIT;
  m.soort=BAK.includes(kleur)?1:0;lg.push(mal?[x,z,w,d,h,kleur,y0]:[x-BX(vakA(x)),z-BX(vakA(z)),w,d,h,kleur,y0]);const w4=(p,q,n,u)=>m.vier([p[0],y0,p[1]],[q[0],y0,q[1]],[q[0],y1,q[1]],[p[0],y1,p[1]],n,kleur,[0,0,u,0,u,nh,0,nh]);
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
const LAND=window.BlazeLand({THREE,S,TEL,Bouw,MATS,korrelU,grasU,RUISG,RELIEF,steenStof,raamStof});
function nieuwBlok(soort,x,z,g){const onder=(k,q=1)=>g.als(q,()=>g.vlak(x,z,41,41,.2,k)),lig=(a,b)=>g.blok(x+a,.45,z+b,.7,.1,1.9,'#f3efe6').blok(x+a,.62,z+b-.75,.7,.3,.1,'#f3efe6',0,-.5),haag=(a,b,w,d,h=1.1)=>{g.als(5,()=>g.blok(x+a,.2+h/2,z+b,w,h,d,'#4c6b34'));doos(x+a,z+b,w,d,h+.2);};
  if(soort==='wolken'){onder('#aaa69d');const k=rk(['#8fa7b8','#c9c2b4','#7d93a5','#b9a892','#a9b7bd','#d9d2c4']),v=floor(rnd()*3),kr='#d6d2c8';
    if(v<2){const h=rt(70,125);let y=gebouw(x,z,33,33,rt(9,14),'#cfc8ba');dakrand(x,z,33,33,y,kr);const w=v?20:24;let y2=gebouw(x,z,w,w,h*.62,k,'#6f757b',y);dakrand(x,z,w,w,y2,kr);const y3=gebouw(x,z,w-6,w-6,h*.38,k,'#6f757b',y2);dakrand(x,z,w-6,w-6,y3,kr);g.blok(x,y3+1.4,z,5,2.8,6,'#8d9399').buis(x+2,y3+9,z,.12,.28,15,'#c4ccd2',6);for(const e of [-1,1]){g.blok(x+e*(w/2+.12),y+h*.31,z,.3,h*.62,1,kr).blok(x,y+h*.31,z+e*(w/2+.12),1,h*.62,.3,kr);}}
    else{for(const e of [-1,1]){const h=rt(55,115),y=gebouw(x+e*9.7,z+e*4,16,24,h,k,'#6f757b');dakrand(x+e*9.7,z+e*4,16,24,y,kr);g.blok(x+e*9.7,y+1.2,z+e*4,6,2.4,8,'#8d9399');}g.als(2,()=>g.vlak(x+9,z-14,16,9,.22,'#6d8f45'));boom(x+6,z-15,.8);boom(x+13,z-14,.9);boom(x-10,z+16,.8);}
    g.blok(x,2.6,z+17.2,14,.25,2,'#23262a');}
  if(soort==='hotel'){onder('#d8c9ad');const k=rk(['#f0d3bf','#cfe3de','#f1e0b4','#e6c5c6','#e9e4d8']),h=rt(17,38),y=gebouw(x,z-11,38,15,h,k);dakrand(x,z-11,38,15,y,'#f4f1ea');const n=Math.round(h/3.4),f=h/n;for(let q=1;q<n;q++)for(const e of [-14,-7,0,7,14])g.blok(x+e,.18+q*f,z-2.7,5.2,.18,1.7,'#f4f1ea').blok(x+e,.18+q*f+.55,z-1.9,5.2,.7,.05,'#b9d3d8');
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
  if(soort==='toren'){onder('#bdb9b2');const k=rk(['#9cc3d9','#e8dcc6','#e3a47f','#b8c7d6']),h=rt(34,56);let y=gebouw(x,z,30,30,9,k);const y2=gebouw(x,z,21,21,h,k,'#7e8a96',y);gebouw(x,z,13,13,7,'#fff6e6','#68737e',y2);g.buis(x,y2+12,z,.15,.3,10,'#d14b3c',5);for(const i of [-1,1])for(const j of [-1,1])boom(x+i*18,z+j*18,.8);}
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
function maakMal(soort){const M=mal={g:new Bouw(),m:new Bouw(),b:new Bouw(),d:[],l:[],extra:[]},g=M.g;maakBlok(3.5,3.5,soort);
  if(soort!=='boerderij'){g.als(3,()=>g.vlak(0,28,64,8,0,'#4b4e54').vlak(0,-28,64,8,0,'#4b4e54').vlak(28,0,8,48,0,'#4b4e54').vlak(-28,0,8,48,0,'#4b4e54'));const zb=rnd()<.6;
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
  {const b=new Bouw();b.als(3,()=>{for(const e of [-1,1]){b.vlak(0,e*316,640,8,0,'#4b4e54').vlak(e*316,0,8,624,0,'#4b4e54');for(const o of [-128,0,128])b.vlak(o,e*307.5,16,9,.005,'#4b4e54').vlak(e*307.5,o,9,16,.005,'#4b4e54');}});for(const e of [-1,1])for(let q=-51;q<=51;q++){b.vlak(q*6,e*319.92,3,.16,.04,'#f4efe2').vlak(e*319.92,q*6,.16,3,.04,'#f4efe2');}const o=new THREE.Mesh(b.klaar(),MATS);o.receiveShadow=true;S.add(o);}
  const weg=new THREE.Mesh(new Bouw().als(3,b=>b.vlak(0,0,2*M,2*M,.0,'#4b4e54')).klaar(),MATS);weg.receiveShadow=true;S.add(weg);
  for(let i=0;i<=N;i++)for(let j=0;j<N;j++){const m=BX(j);for(let q=-3;q<=3;q++){vak(X(i),m).g.vlak(X(i),m+q*6,.3,3,.04,'#f4efe2');vak(m,X(i)).g.vlak(m+q*6,X(i),3,.3,.04,'#f4efe2');}
    if((i+j)%2)for(let q=-3;q<=3;q++){vak(X(i),m).g.vlak(X(i)+q*2,m-22.5,1,2.6,.045,'#fff');vak(m,X(i)).g.vlak(m+22.5,X(i)+q*2,2.6,1,.045,'#fff');}}
  for(let a=0;a<N;a++)for(let b=0;b<N;b++)maakBlok(a,b);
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
// steiger: loopt vanaf het strand het water in
function steiger(x,z,dx,dz){const D=(x,z)=>LAND.H(x,z);let t=0;while(t<900&&D(x+dx*t,z+dz*t)>LAND.ZEE-.35)t+=2;let e=t;while(e<t+70&&D(x+dx*e,z+dz*e)>LAND.ZEE-2.2)e+=2;const s0=t-9,s1=max(e+9,t+22),y=LAND.ZEE+1.05+max(0,D(x+dx*s0,z+dz*s0)-.2-LAND.ZEE-1.05)*.7,b=new Bouw(),n=[-dz,dx],pt=(s,o)=>[x+dx*s+n[0]*o,z+dz*s+n[1]*o];
  b.als(0,()=>{for(let s=s0;s<s1;s+=.5){const [a,c]=pt(s,0);b.blok(a,y-.05,c,dx?.44:3.4,.1,dx?3.4:.44,kies(['#8d7052','#7f6448','#98795a','#86694b']));}for(let s=s0+1;s<s1;s+=5)for(const o of [-1.6,1.6]){const [a,c]=pt(s,o);b.buis(a,y-1.6,c,.13,.15,5,'#5d4a38',8);}});
  const m=new THREE.Mesh(b.klaar(),MATS);m.castShadow=m.receiveShadow=true;S.add(m);const [ax,az]=pt(s0,-1.7),[bx,bz]=pt(s1,1.7);LAND.dekken.push({x0:min(ax,bx),x1:max(ax,bx),z0:min(az,bz),z1:max(az,bz),y});return{pt:(s,o)=>pt(s1-s,o),h:Math.atan2(dx,dz),begin:pt(s0,0)};}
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
  buggy:{naam:'Buggy',l:3.4,b:2.1,top:40,trek:32,leven:170,ruig:1},boot:{naam:'Speedboot',l:6.4,b:2.3,top:36,trek:15,leven:170,water:1},moeras:{naam:'Moerasboot',l:4.6,b:2.2,top:30,trek:17,leven:150,water:1},vlieg:{naam:'Watervliegtuig',l:7,b:2.4,top:62,trek:13,leven:140,lucht:1}};
const ZIT={buggy:[.29,.7,-.2],boot:[.42,.52,-.33],moeras:[0,1.18,-.14],vlieg:[.28,1.02,.78]};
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
function autoVorm(s,k){const sl=s+k;if(vormen[sl])return vormen[sl];if(s==='scooter')return vormen[sl]=scooterVorm(k);if(VT.vormen[s])return vormen[sl]=VT.vormen[s](k);const lak=new Bouw(),b=new Bouw(),gl=new Bouw(),extra=[],{l,b:w}=SOORT[s],L=l/2,wz=l*.305,wr=s==='truck'?.48:s==='bus'||s==='ijs'?.37:.35;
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
const WRAK=new THREE.MeshStandardMaterial({color:'#1a1816',roughness:.95});
const flits=new THREE.Mesh(new THREE.SphereGeometry(1,14,10),new THREE.MeshBasicMaterial({color:'#ffb24a',transparent:true,opacity:0,depthWrite:false}));S.add(flits);let flitsT=0;const wrakken=[];
function vuurbal(a){flits.position.set(a.x,a.y+1,a.z);flitsT=.4;const o=new THREE.Group();for(const c of a.o.children)if(c.isMesh&&c.geometry!==zwaaiL)o.add(new THREE.Mesh(c.geometry,WRAK));o.position.copy(a.o.position);o.rotation.copy(a.o.rotation);o.rotation.z+=.06;S.add(o);wrakken.push({o,t:14});if(wrakken.length>5)S.remove(wrakken.shift().o);}
function wrakTik(dt){flitsT=max(0,flitsT-dt);flits.visible=flitsT>0;flits.scale.setScalar(1+(.4-flitsT)*13);flits.material.opacity=flitsT*2;for(let i=wrakken.length-1;i>=0;i--){const w=wrakken[i];w.t-=dt;if(random()<dt*9)stof(w.o.position.x+tussen(-.8,.8),1.2,w.o.position.z+tussen(-1,1),kies(['#444','#666','#ff8a1f']),1.1,1.3);if(w.t<=0){S.remove(w.o);wrakken.splice(i,1);}}}
const zwaaiL=new THREE.BoxGeometry(.5,.12,.26),MR=new THREE.MeshBasicMaterial({color:'#ff3b30'}),MB=new THREE.MeshBasicMaterial({color:'#2f7bff'});
const autos=[],VERF=['#7a1218','#1c4f86','#c98a1a','#e9e7e1','#2b5b4c','#2e3238','#8b9095','#a83a22','#14161a','#b9bec2'];
class Auto{
  constructor(s,x,z,h,k=kies(VERF),ai=''){this.k=s==='taxi'?'#f7c325':s==='politie'?'#fff':s==='ijs'?'#fff6e6':k;Object.assign(this,{s,x,z,h,ai,y:0,vx:0,vz:0,vy:0,v:0,leven:SOORT[s].leven,wacht:0,kx:0,kz:0,pts:[],lucht:0,stuur:0});
    this.o=new THREE.Group();this.o.rotation.order='YXZ';for(const [g,m] of autoVorm(s,this.k)){const q=new THREE.Mesh(g,m);q.castShadow=true;this.o.add(q);}
    if(s==='politie'){this.l1=new THREE.Mesh(zwaaiL,MR);this.l2=new THREE.Mesh(zwaaiL,MB);this.l1.position.set(.3,1.56,-.35);this.l2.position.set(-.3,1.56,-.35);this.o.add(this.l1,this.l2);}
    if(s==='moeras'||s==='vlieg'){this.schr=VT.schroef(s);this.o.add(this.schr);}
    this.y=SOORT[s].water?LAND.ZEE:grond(x,z);if(SOORT[s].lucht)this.y=max(this.y,LAND.ZEE)+.5;S.add(this.o);autos.push(this);this.zet();}
  zet(){this.o.position.set(this.x,this.y,this.z);this.o.rotation.set(-(this.helX||0)-(this.scheef||0)*.5,this.h,(this.helZ||0)+(this.scheef||0));}
  weg(){for(const o of this.o.children)if(o.userData.eigen)o.geometry.dispose();if(this.ch){this.ch.weg();this.ch=null;}S.remove(this.o);const i=autos.indexOf(this);if(i>=0)autos.splice(i,1);}
  schade(n,door){if(this.kapot)return;if(this.brand)return;this.leven-=n;if(this.leven<=0&&sp.auto===this&&!this.echt&&!SOORT[this.s].water&&!SOORT[this.s].lucht&&this.s!=='scooter'){this.leven=1;this.brand=tijd+4.5;roep('Brand!','De motor is kapot. Stap snel uit!');G.boem();return;}if(this.leven<=0){this.kapot=true;knal(this.x,this.y+1,this.z);G.boem();vuurbal(this);
      if(door)misdaad(.6);if(sp.auto===this){stapUit(true);raakSpeler(18);roep('Auto kapot!','Zoek een andere auto');}else if(this.ai==='dief'&&this.opKapot)this.opKapot();this.weg();}}
}
const lijn=(i,j,d,a)=>({x:X(i)+RI[d][0]*a-RI[d][1]*4,z:X(j)+RI[d][1]*a+RI[d][0]*4});
function opWeg(a,i,j,d,t=.5){ // zet een auto op de rijbaan die van kruising i,j richting d gaat
  a.i=i+RI[d][0];a.j=j+RI[d][1];a.d=d;const p=lijn(i,j,d,8+t*46);a.x=p.x;a.z=p.z;a.h=Math.atan2(RI[d][0],RI[d][1]);a.pts=[Object.assign(lijn(a.i,a.j,d,-9.5),{st:[a.i,a.j,d]})];a.v=8;a.lus=null;a.y=grond(a.x,a.z);a.kx=a.kz=0;}
// ── Deuken: elke botsing drukt het blik verder in ──
function deuk(a,wx,wz,kracht){if(kracht<2||a.kapot||(a.deukT||0)>tijd)return;a.deukT=tijd+.25;a.deuken=(a.deuken||0)+1;const T=SOORT[a.s],s=sin(a.h),c=cos(a.h),dx=wx-a.x,dz=wz-a.z;let lx=dx*c-dz*s,lz=dx*s+dz*c;const L=T.l/2,B=T.b/2,q=max(abs(lx)/B,abs(lz)/L)||1;lx/=q;lz/=q;
  const diep=min(.46,.1+kracht*.02)*(a.deuken>12?.3:a.deuken>7?.6:1),straal=min(1.9,.85+kracht*.05),n=hypot(lx*.8,lz)||1,ix=-lx*.8/n,iz=-lz/n,hy=a.s==='truck'?1.1:.65,z0=random()*50;
  for(const o of a.o.children){if(!o.isMesh||o===a.l1||o===a.l2||o===a.schr)continue;if(!o.userData.eigen){o.geometry=o.geometry.clone();o.userData.eigen=true;}const g=o.geometry,P=g.attributes.position,N=g.attributes.normal,K=g.attributes.color,p=P.array,m=N.array,k=K&&K.array,lak=o.material===LAK;
    for(let i=0;i<p.length;i+=3){const x=p[i]-lx,y=(p[i+1]-hy)*.75,z=p[i+2]-lz,d=x*x+y*y+z*z;if(d>straal*straal)continue;if(o.material===MAT&&p[i+1]<.78&&abs(p[i])>B-.42&&!(abs(z)<.35&&abs(lz)>L-.1))continue;let w=1-d/straal/straal;w*=w;const r=sin(p[i]*9+z0)*cos(p[i+2]*8+p[i+1]*11+z0),r2=sin(p[i+2]*13+z0*2+p[i+1]*7);if(p[i]*ix+p[i+2]*iz>-.12)continue;
      p[i]+=(ix*diep+r*.055)*w;p[i+1]+=(r2*.045-.03)*w;p[i+2]+=(iz*diep+r2*.055)*w;m[i]+=r*w*.75;m[i+1]+=r2*w*.6;m[i+2]+=r*r2*w*.75;const l=hypot(m[i],m[i+1],m[i+2])||1;m[i]/=l;m[i+1]/=l;m[i+2]/=l;if(lak&&k&&r2*w>.25){k[i]=k[i]*.45+.05;k[i+1]=k[i+1]*.45+.05;k[i+2]=k[i+2]*.45+.055;}}
    P.needsUpdate=N.needsUpdate=true;if(K)K.needsUpdate=true;}
  for(let i=0;i<min(12,kracht*.7);i++)stof(wx+tussen(-.3,.3),a.y+.7,wz+tussen(-.3,.3),kies(['#ffd98a','#ffb24a','#c9ced2']),.45,4);for(let i=0;i<(kracht>9?2:1);i++)losStuk(a,wx,wz,lz>0?1:-1);kapotter(a);}
// Een botsing van de speler: altijd een hap uit de auto, na een stuk of zeven keer staat hij in brand
function klap(a,wx,wz,kracht){if(a.kapot||a.brand||kracht<2.5||(a.klapT||0)>tijd)return;a.klapT=tijd+.3;const T=SOORT[a.s].leven,voor=a.leven/T;a.schade(T*klem(.04+kracht*.0075,.06,.26));deuk(a,wx,wz,kracht);if(kracht>5&&!a.kapot){a.deukT=0;deuk(a,a.x-(wx-a.x)*.9+tussen(-.6,.6),a.z-(wz-a.z)*.9+tussen(-.6,.6),kracht*.45);}G.bots(min(1,.2+kracht/26));schud=min(.7,.12+kracht/34);
  const na=a.leven/T;if(a!==sp.auto||a.brand)return;if(voor>=.7&&na<.7)roep('Schade!','Je auto heeft deuken en barsten');else if(voor>=.42&&na<.42)roep('Pas op!','Er komt rook uit de motor');else if(voor>=.22&&na<.22)roep('Bijna kapot!','Ga naar Sana Garage of zoek een andere auto');}
function brandTik(dt){for(const a of [...autos])if(a.brand){for(let q=0;q<2;q++)if(random()<dt*40)stof(a.x+sin(a.h)*tussen(.4,1.9)+tussen(-.6,.6),a.y+1.1,a.z+cos(a.h)*tussen(.4,1.9)+tussen(-.6,.6),kies(['#ff8a2a','#ffb347','#ff5a1f','#333','#222','#444']),.9,1.6,tussen(1.2,2.8));if(tijd>a.brand){a.brand=0;a.leven=0;a.echt=true;a.schade(1);}}}
// ramen barsten, stukken vallen eraf, de auto zakt scheef
const BARST=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');g.fillStyle='#8a969c';g.fillRect(0,0,128,128);g.strokeStyle='#f2f7f9';for(let q=0;q<5;q++){const x=random()*128,y=random()*128;for(let i=0;i<11;i++){let a=i*.57+random()*.3,u=x,v=y;g.lineWidth=.6+random();g.beginPath();g.moveTo(u,v);for(let k=0;k<4;k++){a+=tussen(-.35,.35);u+=cos(a)*14;v+=sin(a)*14;g.lineTo(u,v);}g.stroke();}}const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;const m=new THREE.MeshStandardMaterial({color:'#dfe8ec',map:t,roughness:.35,metalness:.3,transparent:true,opacity:.62,side:THREE.DoubleSide});m.onBeforeCompile=q=>{q.vertexShader=q.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\nvMapUv=vec2(position.x+position.z,position.y)*.9;');};return m;})();
function kapotter(a){const p=a.leven/SOORT[a.s].leven;if(p<.62||a.deuken>4)for(const o of a.o.children)if(o.material===GLAS)o.material=BARST;a.scheef=p<.5?.06:0;}
const stukken=[];function losStuk(a,x,z,e){if(stukken.length>10){const o=stukken.shift();S.remove(o.m);}const m=new THREE.Mesh(new THREE.BoxGeometry(kies([.9,.5,.3]),.07,kies([.22,.4])),a.lakM||(a.lakM=new THREE.MeshStandardMaterial({color:random()<.6?a.k||'#888':'#1b1d20',roughness:.4,metalness:.3})));m.castShadow=true;m.position.set(x,a.y+.7,z);S.add(m);stukken.push({m,vx:a.vx*.4+tussen(-3,3),vy:tussen(2.5,5),vz:a.vz*.4+tussen(-3,3),r:tussen(-9,9),t:14});}
function stukTik(dt){for(let i=stukken.length-1;i>=0;i--){const o=stukken[i],p=o.m.position;o.t-=dt;if(o.vy!==null){o.vy-=16*dt;p.x+=o.vx*dt;p.y+=o.vy*dt;p.z+=o.vz*dt;o.m.rotation.x+=o.r*dt;o.m.rotation.z+=o.r*.7*dt;const g=grond(p.x,p.z,p.y);if(p.y<g+.05){p.y=g+.05;if(o.vy<-3){o.vy*=-.35;o.vx*=.6;o.vz*=.6;}else{o.vy=null;o.m.rotation.x=0;o.m.rotation.z=.08;}}}if(o.t<=0){S.remove(o.m);o.m.geometry.dispose();stukken.splice(i,1);}}}
function maakHeel(a){a.leven=SOORT[a.s].leven;a.brand=0;a.deuken=0;a.scheef=0;for(const o of [...a.o.children])if(o.isMesh&&o!==a.l1&&o!==a.l2){if(o.userData.eigen)o.geometry.dispose();a.o.remove(o);}for(const [g,m] of autoVorm(a.s,a.k)){const q=new THREE.Mesh(g,m);q.castShadow=true;a.o.add(q);}}
function garageTik(){const a=sp.auto;if(!a||hypot(GARAGE.x-sp.x,GARAGE.z-sp.z)>14||(a.snel||0)>3||a.leven>SOORT[a.s].leven*.97&&!a.deuken)return;if(bew.geld<25){if((garageTik.t||0)<tijd){garageTik.t=tijd+6;roep('','Maken kost € 25');}return;}bew.geld-=25;bewaar();maakHeel(a);for(let i=0;i<20;i++)stof(a.x+tussen(-1.5,1.5),a.y+1,a.z+tussen(-1.5,1.5),'#ffffff',.7);G.feest();roep('Als nieuw!','Je auto is gemaakt voor € 25');}
const magR=LAND.magR,knoopBij=(x,z)=>{let b=null,q=1e9;const i0=Math.round(x/P+4),j0=Math.round(z/P+4);for(let r=1;r<12&&!b;r+=2)for(let i=i0-r;i<=i0+r;i++)for(let j=j0-r;j<=j0+r;j++)if(LAND.inN(i,j)&&LAND.KW[LAND.ni(i,j)]){const d=hypot(X(i)-x,X(j)-z);if(d<q){q=d;b=[i,j];}}return b;};
function volgende(a,doel,weg){let o=[0,1,2,3].filter(d=>magR(a.i,a.j,d)&&d!==(a.d+2)%4);if(!o.length)o=[(a.d+2)%4];let d=kies(o);
  if(doel){const f=q=>hypot(X(a.i+RI[q][0])-doel.x,X(a.j+RI[q][1])-doel.z);o.sort((p,q)=>f(p)-f(q));d=weg?o[o.length-1]:o[0];}
  const p=lijn(a.i,a.j,d,9.5);a.i+=RI[d][0];a.j+=RI[d][1];a.d=d;a.pts.push(p,Object.assign(lijn(a.i,a.j,d,-9.5),{st:[a.i,a.j,d]}));}
// snelweg: buitenste banen linksom, binnenste rechtsom (rechts rijden)
const HK=[[-1,1],[1,1],[1,-1],[-1,-1]];
function lusVerder(a){const {r,b}=a.lus,n=a.lus.k,c=HK[n],v=HK[(n+(b?3:1))%4],w=HK[(n+(b?1:3))%4],o=11;a.pts.push({x:c[0]*r+(v[0]-c[0])/2*o,z:c[1]*r+(v[1]-c[1])/2*o},{x:c[0]*r+(w[0]-c[0])/2*o,z:c[1]*r+(w[1]-c[1])/2*o});a.lus.k=(n+(b?1:3))%4;}
function opLus(a,r0,r1){for(let t=0;t<50;t++){const b=random()<.5,r=kies(b?[293,299]:[281,287]),k=floor(random()*4),c=HK[k],v=HK[(k+(b?3:1))%4],q=tussen(.06,.94),x=(v[0]+(c[0]-v[0])*q)*r,z=(v[1]+(c[1]-v[1])*q)*r,D=hypot(x-sp.x,z-sp.z);if(D<r0||D>r1||autos.some(m=>m!==a&&hypot(m.x-x,m.z-z)<16))continue;
  Object.assign(a,{lus:{r,b,k},x,z,h:Math.atan2(c[0]-v[0],c[1]-v[1]),pts:[],v:18,y:0,kx:0,kz:0,stil:0,wacht:0});return true;}return false;}

function willekeurigeWeg(r0,r1){for(let t=0;t<40;t++){const i=Math.round(sp.x/P+4+tussen(-5,5)),j=Math.round(sp.z/P+4+tussen(-5,5)),d=floor(random()*4);if(!magR(i,j,d))continue;const x=X(i)+RI[d][0]*32,z=X(j)+RI[d][1]*32,a=hypot(x-sp.x,z-sp.z);if(a>r0&&a<r1&&!autos.some(q=>hypot(q.x-x,q.z-z)<14))return[i,j,d];}return null;}
function stuurNaar(a,x,z,top,dt,draai=2.6){const w=Math.atan2(x-a.x,z-a.z),dh=hoekV(a.h,w);a.h+=klem(dh,-draai*dt,draai*dt)*min(1,abs(a.v)/4+.15);const v=top*(abs(dh)>.6?.5:1);a.v+=klem(v-a.v,-30*dt,(a.trek||11)*dt);}
function rijAI(a,dt){
  if(a.wacht>0){a.wacht-=dt;a.v*=.85;}
  const sx=sin(a.h),sz=cos(a.h),D=hypot(sp.x-a.x,sp.z-a.z);let top=13;
  if(a.ai==='agent'){top=21+ster()*1.7;a.trek=15;}
  if(a.ai==='dief'){top=D>75?11:20.5;a.trek=13;}
  if(a.ai==='agent'&&D<(ring(sp.x,sp.z)>262&&!LAND.stad(vakA(sp.x),vakA(sp.z))?80:30)&&a.wacht<=0){ // rechtstreeks achter je aan
    if(sp.auto||D>9)stuurNaar(a,sp.x,sp.z,sp.auto?top:min(top,D),dt,3);else a.v*=.9;a.pts.length=0;
    if(!sp.auto&&D<16&&a.v<7&&!a.leeg&&agenten.length<ster()){a.leeg=true;const m=new Mens('agent',a.x+cos(a.h)*1.8,a.z-sin(a.h)*1.8);m.wagen=a;}
  }else{
    if(a.ai==='agent'&&!a.pts.length){const b=knoopBij(a.x,a.z);if(!b)return a.weg();a.i=b[0];a.j=b[1];a.d=-1;a.pts.push({x:X(a.i),z:X(a.j)});}
    if(a.lus&&a.ai==='rijder'){top=22;if(a.pts.length<2)lusVerder(a);}else if(a.pts.length<2)volgende(a,a.ai==='agent'||a.ai==='dief'?sp:null,a.ai==='dief');
    const p=a.pts[0],q=hypot(p.x-a.x,p.z-a.z);if(q<(a.ai==='rijder'?2:4.5)||((p.x-a.x)*sx+(p.z-a.z)*sz<0&&q<7))a.pts.shift();
    if(a.ai==='rijder'){if(a.lus){if(q<16)top=12;}else if(q<10)top=8;}
    const rood=a.ai==='rijder'&&p.st&&q<7.5&&q>1.8&&heeftLicht(p.st[0],p.st[1])&&kleurLicht(...p.st)!==2;
    // stop voor wat er voor je rijdt of loopt
    if(a.wacht<=0&&a.ai==='rijder'){let stop=false;const kijk=(x,z,b)=>{const dx=x-a.x,dz=z-a.z,v=dx*sx+dz*sz;if(v>0&&v<8+a.v*.25&&abs(dx*sz-dz*sx)<b)stop=true;};
      for(const b of autos)if(b!==a&&abs(b.x-a.x)<14&&abs(b.z-a.z)<14&&(b===sp.auto||b.ai!=='rijder'||abs(hoekV(a.h,b.h))<1.2))kijk(b.x,b.z,2);if(!sp.auto)kijk(sp.x,sp.z,1.7);
      if(rood&&!stop){top=0;a.stil=0;}a.stil=stop?(a.stil||0)+dt:0;if(stop&&a.stil<7)top=0;if(a.stil>1.4&&a.stil<1.45&&D<30)G.toeter(.25);if(a.stil>9)a.stil=0;}
    if(a.wacht<=0)stuurNaar(a,p.x,p.z,top,dt,a.ai==='rijder'?2.6:3.2);
  }
  if(a.ai==='agent'||a.ai==='dief'){a.vast=abs(a.v)>4&&hypot(a.x-(a.ox??a.x),a.z-(a.oz??a.z))<abs(a.v)*dt*.35?(a.vast||0)+dt:0;if(a.vast>.7){a.v=-9;a.vast=0;a.achter=.9;}if(a.achter>0){a.achter-=dt;a.v=-8;a.h+=1.3*dt;}}
  a.ox=a.x;a.oz=a.z;a.x+=(sin(a.h)*a.v+a.kx)*dt;a.z+=(cos(a.h)*a.v+a.kz)*dt;a.kx*=Math.exp(-4*dt);a.kz*=Math.exp(-4*dt);
  if(duw(a,1.5,a.y)){a.v*=.93;}
  let g=grond(a.x,a.z,a.y);if(g<LAND.ZEE-.6){a.x=a.ox;a.z=a.oz;a.v=-6;g=grond(a.x,a.z);}a.y+=(g-a.y)*min(1,12*dt);helling(a,dt,.0);
}
// de auto kantelt mee met de berg
function helling(a,dt,extra){const w=buiten(a.x,a.z)?1:0,s=sin(a.h),c=cos(a.h),x=w?klem(Math.atan2(grond(a.x+s*1.5,a.z+c*1.5)-grond(a.x-s*1.5,a.z-c*1.5),3),-.8,.8):0,z=w?klem(Math.atan2(grond(a.x+c,a.z-s)-grond(a.x-c,a.z+s),2),-.6,.6):0;a.helX=(a.helX||0)+(x-(a.helX||0))*min(1,9*dt);a.helZ=(a.helZ||0)+(z+extra-(a.helZ||0))*min(1,9*dt);}
const spat=(x,y,z,kr=3)=>{for(let q=0;q<3;q++)stof(x+tussen(-.25,.25),y,z+tussen(-.25,.25),kies(['#ffffff','#dcecef','#b9d6dc']),tussen(.35,.75),kr,tussen(.2,.5));};
function rijBoot(a,dt){const T=SOORT[a.s],gas=inv.y;let sx=sin(a.h),sz=cos(a.h),f=a.vx*sx+a.vz*sz,z=-a.vx*sz+a.vz*sx;
  if(gas>.05)f+=T.trek*gas*(1-klem(f/T.top,0,1)**2)*dt;else if(gas<-.05)f+=(f>0?-16:-6*(1-klem(-f/6,0,1)))*-gas*dt;f*=Math.exp(-(gas?.06:.35)*dt);z*=Math.exp(-(inv.rem?.7:2)*dt);if(inv.rem)f*=Math.exp(-.5*dt);
  a.stuur+=(inv.x-a.stuur)*min(1,5*dt);a.h-=a.stuur*1.75/(1+abs(f)*.02)*klem(f/7,-.6,1)*(inv.rem?1.4:1)*dt;a.vx=f*sx-z*sz;a.vz=f*sz+z*sx;const ox=a.x,oz=a.z;a.x+=a.vx*dt;a.z+=a.vz*dt;
  const L=T.l*.42,vast=(x,z)=>LAND.bodem(x,z)>LAND.ZEE+(a.s==='moeras'?.3:-.4)||LAND.dekken.some(d=>x>d.x0-.9&&x<d.x1+.9&&z>d.z0-.9&&z<d.z1+.9),v=hypot(a.vx,a.vz);
  if(vast(a.x+sin(a.h)*L,a.z+cos(a.h)*L)||vast(a.x-sin(a.h)*L*.8,a.z-cos(a.h)*L*.8)||duw({x:a.x,z:a.z},1)){a.x=ox;a.z=oz;const k=v>3?-.35:-1;a.vx=a.vx*k;a.vz=a.vz*k;if(v<=3){a.x-=sin(a.h)*sign(f||1)*dt*2;a.z-=cos(a.h)*sign(f||1)*dt*2;}if(v>8){a.schade(v*.5);G.bots(v/30);schud=min(.5,v/50);}}
  const t=klem(v/T.top,0,1);a.y=LAND.ZEE+.1+sin(tijd*1.7+a.x*.1)*.06+t*.16+sin(tijd*9)*.03*t;a.helX+=((t*(1-t)*.42+gas*.05+sin(tijd*1.3)*.015+sin(tijd*7+a.z*.3)*.03*t)-a.helX)*min(1,4*dt);a.helZ+=(-a.stuur*t*.42+sin(tijd*1.1)*.02-a.helZ)*min(1,4*dt);
  if(v>4)for(let q=0;q<(TEL?1:3);q++)if(random()<dt*50*t+.1){const e=kies([-1,1]);spat(a.x-sin(a.h)*L*tussen(-.5,1.2)+cos(a.h)*e*T.b*.45,LAND.ZEE+.2,a.z-cos(a.h)*L*tussen(-.5,1.2)-sin(a.h)*e*T.b*.45,1.5+t*3);}
  klaarRij(a,v);}
function klaarRij(a,v){a.v=a.vx*sin(a.h)+a.vz*cos(a.h);a.snel=v;sp.x=a.x;sp.z=a.z;sp.y=a.y;sp.h=a.h;}
// vliegen: gas geven, omhoog duwen is stijgen, loslaten is recht vooruit
function rijVlieg(a,dt){const T=SOORT.vlieg;let f=a.f||0;const vloer=max(grond(a.x,a.z),LAND.ZEE)+.5,op=a.y<=vloer+.05,gas=inv.y;a.stuur+=(inv.x-a.stuur)*min(1,4*dt);a.pit=a.pit||0;a.rol=a.rol||0;
  if(op){a.vloog=false;if(gas>.05)f+=T.trek*gas*(1-klem(f/46,0,1)**2)*dt;else if(gas<-.05)f=max(f>0?0:-5,f-(f>0?17:5)*dt);else f*=Math.exp(-.35*dt);a.h-=a.stuur*1.5*klem(f/8,-1,1)/(1+f*.03)*dt;a.pit+=((f>20&&gas>.05?.24:0)-a.pit)*min(1,3*dt);a.rol*=Math.exp(-5*dt);if(f>23&&gas>.05){a.y=vloer+.1;}else a.y=vloer;}
  else{a.vloog=true;const doel=gas<-.05?34:inv.rem?28:52;f+=klem(doel-f,-9*dt,9*dt)-sin(a.pit)*7*dt;f=max(f,24);const w=gas>.05?.42*gas:gas<-.05?.42*gas:-.015;a.pit+=(w-a.pit)*min(1,2.2*dt);if(a.y>330)a.pit=min(a.pit,0);a.rol+=(a.stuur*.85-a.rol)*min(1,3*dt);a.h-=a.rol*1.15*dt;}
  a.f=f;const ox=a.x,oz=a.z,cp=cos(a.pit);a.vx=sin(a.h)*f*cp;a.vz=cos(a.h)*f*cp;a.x+=a.vx*dt;a.z+=a.vz*dt;if(!op||f>23&&gas>.05)a.y+=sin(a.pit)*f*dt;const o={x:a.x,z:a.z};if(duw(o,2.2,a.y)){a.x=ox;a.z=oz;if(f>9){a.schade(f*2.2);G.bots(1);schud=.6;}a.f=f=-f*.25;a.h+=.4;a.pit=.3;if(a.kapot)return;}a.x=klem(a.x,LAND.grens.x0,LAND.grens.x1);a.z=klem(a.z,LAND.grens.z0,LAND.grens.z1);
  const v2=max(grond(a.x,a.z),LAND.ZEE)+.5;if(a.y<v2){if(a.vloog){const klap=-sin(a.pit)*f+(v2-a.y>.6?14:0);if(klap>11){a.schade(klap*3);G.bots(1);schud=.6;if(a.kapot)return;a.f*=.4;}else roep('Geland!','');a.vloog=false;}a.y=v2;a.pit=max(a.pit,0);}
  if(op&&v2<LAND.ZEE+.6&&f>5)for(const e of [-1,1])spat(a.x+cos(a.h)*e*1.15-sin(a.h)*2,LAND.ZEE+.1,a.z-sin(a.h)*e*1.15-cos(a.h)*2,3);
  a.helX=a.pit;a.helZ=a.rol;klaarRij(a,abs(f));}
function rijSpeler(a,dt){if(SOORT[a.s].water)return rijBoot(a,dt);if(SOORT[a.s].lucht)return rijVlieg(a,dt);const T=SOORT[a.s],gas=a.brand?0:inv.y,st=inv.x;let sx=sin(a.h),sz=cos(a.h),f=a.vx*sx+a.vz*sz,z=-a.vx*sz+a.vz*sx;const opGrond=a.y<=grond(a.x,a.z,a.y)+.15,zand=!T.ruig&&buiten(a.x,a.z)&&!LAND.stad(vakA(a.x),vakA(a.z))&&!LAND.opWeg(a.x,a.z),top=T.top*(zand?.55:1)*(.62+.38*klem(a.leven/T.leven*1.4,0,1));
  if(opGrond){if(gas>.05){f+=T.trek*gas*(f<0?2.4:1-klem(f/top,0,1)**2)*dt;}else if(gas<-.05){f+=(f>0?-30:-T.trek*.8*(1-klem(-f/9,0,1)))*-gas*dt;}
    if(buiten(a.x,a.z))f-=sin(a.helX||0)*(T.ruig?13:17)*dt;f*=Math.exp(-(gas?0.08:.55)*dt);if(f>top)f+=(top-f)*2*dt;if(inv.rem){f*=Math.exp(-1.1*dt);}z*=Math.exp(-(inv.rem?1.5:8)*dt);
    const r=2.7/(1+abs(f)*.026)*klem(f/8,-1,1);a.stuur+=(st-a.stuur)*min(1,9*dt);a.h-=a.stuur*r*(inv.rem?1.45:1)*dt;if(inv.rem&&abs(z)>5&&random()<.4)stof(a.x-sx*1.7,a.y+.2,a.z-sz*1.7,'#e8e8e8',.5);}
  // na het draaien blijft de snelheid in de oude richting: dat geeft het glijden
  const vx=f*sx-z*sz,vz=f*sz+z*sx;a.vx=vx;a.vz=vz;const vr=hypot(vx,vz),ox=a.x,oz=a.z;a.x+=vx*dt;a.z+=vz*dt;
  let g=grond(a.x,a.z,a.y);if(g-a.y>1){a.x=ox;a.z=oz;a.vx*=-.35;a.vz*=-.35;g=grond(ox,oz,a.y);}
  if(g<LAND.ZEE-.65){a.x=ox;a.z=oz;const v=hypot(a.vx,a.vz);a.vx*=-.3;a.vz*=-.3;g=grond(ox,oz);if(v>5){for(let q=0;q<12;q++)spat(ox+sx*2,LAND.ZEE+.3,oz+sz*2,5);G.plons();}if((a.nat||0)<tijd){a.nat=tijd+4;roep('','Te diep! Pak een boot');}}
  if(vr>6&&(zand||T.ruig)&&opGrond&&buiten(a.x,a.z)&&random()<dt*(T.ruig?55:25))stof(a.x-sx*1.6+tussen(-.8,.8),a.y+.25,a.z-sz*1.6+tussen(-.8,.8),g<LAND.ZEE+.2?'#d8e6e8':kies(['#8a6b48','#a58a63','#6f5536']),.8,2.6,tussen(.4,1.1));
  for(const q of [1,-1]){const o={x:a.x+sin(a.h)*q*T.l*.27,z:a.z+cos(a.h)*q*T.l*.27},x0=o.x,z0=o.z;if(duw(o,T.b*.55,a.y)){a.x+=o.x-x0;a.z+=o.z-z0;const vn=a.vx*o.nx+a.vz*o.nz;if(vn<0){a.vx-=1.35*vn*o.nx;a.vz-=1.35*vn*o.nz;if(vn<-9&&a.s==='scooter')a.af=true;if(vn<-2.5){klap(a,o.x-o.nx,o.z-o.nz,-vn);if(a.kapot)return;for(let i=0;i<5;i++)stof(o.x-o.nx,a.y+.8,o.z-o.nz,'#ffd98a',.3);}}}}
  if(a.y<=g+.02||g>a.y){const st0=(g-a.y)/dt;a.vy=klem(st0>0?st0:0,0,13);a.y=g;if(a.lucht>.65){roep('Sprong! +'+floor(a.lucht*20),'');verdien(floor(a.lucht*20));}a.lucht=0;if(st0<=.01)a.vy=0;}
  else if((buiten(a.x,a.z)||g>.3&&a.y<7.2)&&a.lucht<.05&&a.vy<5.5&&a.y-g<vr*dt*.75+.03){a.y=g;a.vy=0;}
  else{a.vy-=22*dt;a.y+=a.vy*dt;if(a.y>g+.4)a.lucht+=dt;else if(a.y<g)a.y=g;}
  const v2=grond(a.x+sin(a.h)*1.8,a.z+cos(a.h)*1.8,a.y),v1=grond(a.x-sin(a.h)*1.8,a.z-cos(a.h)*1.8,a.y),hel=a.lucht>.05?klem(a.vy*.03,-.3,.3):klem(Math.atan2(v2-v1,3.6),-.8,.8),dw=buiten(a.x,a.z)&&a.lucht<=.05?klem(Math.atan2(grond(a.x+cos(a.h),a.z-sin(a.h))-grond(a.x-cos(a.h),a.z+sin(a.h)),2),-.6,.6):0;a.helX=(a.helX||0)+(hel-(a.helX||0))*min(1,8*dt);a.helZ=(a.helZ||0)+((a.s==='scooter'?klem(a.stuur*f*.03,-.55,.55):klem(-a.stuur*f*.0035,-.09,.09))+dw-(a.helZ||0))*min(1,8*dt);
  a.v=a.vx*sin(a.h)+a.vz*cos(a.h);a.snel=vr;sp.x=a.x;sp.z=a.z;sp.y=a.y;sp.h=a.h;}
function botsAutos(){for(let i=0;i<autos.length;i++)for(let j=i+1;j<autos.length;j++){const a=autos[i],b=autos[j];if(abs(a.x-b.x)>7||abs(a.z-b.z)>7||abs(a.y-b.y)>1.6)continue;
  const ik=a===sp.auto||b===sp.auto;if(!ik&&a.ai==='rijder'&&b.ai==='rijder')continue;
  for(const p of [1,-1])for(const q of [1,-1]){const ax=a.x+sin(a.h)*p*SOORT[a.s].l*.26,az=a.z+cos(a.h)*p*SOORT[a.s].l*.26,bx=b.x+sin(b.h)*q*SOORT[b.s].l*.26,bz=b.z+cos(b.h)*q*SOORT[b.s].l*.26;let dx=bx-ax,dz=bz-az;const l=hypot(dx,dz)||.01,r=(a.s==='scooter'?.45:1.025)+(b.s==='scooter'?.45:1.025)-l;if(r<=0)continue;dx/=l;dz/=l;
    const sa=a===sp.auto?.35:b===sp.auto?.65:.5;a.x-=dx*r*sa;a.z-=dz*r*sa;b.x+=dx*r*(1-sa);b.z+=dz*r*(1-sa);
    const v=c=>c===sp.auto?[c.vx,c.vz]:[sin(c.h)*c.v+c.kx,cos(c.h)*c.v+c.kz],[avx,avz]=v(a),[bvx,bvz]=v(b),rel=(avx-bvx)*dx+(avz-bvz)*dz;
    if(rel>0){const s=(c,k)=>{if(c===sp.auto){c.vx+=dx*k*.55;c.vz+=dz*k*.55;}else{c.kx+=dx*k*.8;c.kz+=dz*k*.8;c.v*=.8;}};s(a,-rel);s(b,rel);
      if(rel>3.5){const mx=(ax+bx)/2,mz=(az+bz)/2;for(const c of [a,b])if(c===sp.auto)klap(c,mx,mz,rel);else deuk(c,mx,mz,rel*1.15);}
      if(rel>4.5){G.bots(rel/30);const c=a===sp.auto?b:a;if(ik){if(sp.auto||c)c.schade(rel*(c.ai==='dief'?2:2),true);if(ik&&sp.auto&&sp.auto.s==='scooter'&&rel>8)sp.auto.af=true;if(c.ai==='rijder'&&c.s==='scooter'&&!c.kapot){misdaad(.5);vanScooter(c);}if(c.ai==='rijder'&&!c.kapot){c.wacht=1.6;if((c.boos||0)<tijd){c.boos=tijd+4;misdaad(.34);praat(c,kies(['Hé! Mijn auto!','Pas op!','Kijk uit joh!']));}}if(c.ai==='agent'&&(c.boos||0)<tijd){c.boos=tijd+3;misdaad(.3);}}stof((ax+bx)/2,a.y+.8,(az+bz)/2,'#ffd98a',.4);}}
  }}}

// ── Mensen ──
const HUID=['#f2c9a1','#d99e6b','#a86f45','#7a4a2c','#eab98c'],HAAR=['#2b1c14','#6b4226','#d9a441','#1c1c22','#a33b20'];
const mensen=[],agenten=[],boeven=[];
// Echte 3D-mensen (stad/mensen.js): huid met botten, elke mens krijgt eigen kleuren kleren, haar en huid
const LENGTE=1.17,LICHAAM={},MENSNAAM=['ryan','lina','m1','m2','m3','v1','v2','v3','boef','agent'],BEWEEG={};
{const ab=t=>{const b=atob(t),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u.buffer;},laad=new THREE.TextureLoader();
 for(const n of MENSNAAM){const d=window.STADMENS[n],vorm=l=>{const g=new THREE.BufferGeometry(),P=new Int16Array(ab(l.P)),q=new Float32Array(P.length);for(let i=0;i<P.length;i++)q[i]=P[i]/16000;g.setAttribute('position',new THREE.BufferAttribute(q,3));g.setAttribute('normal',new THREE.BufferAttribute(new Int8Array(ab(l.N)),4,true));g.setAttribute('uv',new THREE.BufferAttribute(new Uint16Array(ab(l.U)),2,true));g.setAttribute('skinIndex',new THREE.BufferAttribute(new Uint8Array(ab(l.SI)),4));g.setAttribute('skinWeight',new THREE.BufferAttribute(new Uint8Array(ab(l.SW)),4,true));g.setAttribute('deel',new THREE.BufferAttribute(new Uint8Array(ab(l.D)),1));g.setIndex(new THREE.BufferAttribute(new Uint16Array(ab(l.I)),1));return g;};
  const tex=(f,k)=>{const t=laad.load('stad/mens/'+f+'.webp');t.flipY=false;if(k)t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=k&&!TEL?8:4;return t;},L={botten:d.botten,inv:d.botten.map(b=>new THREE.Matrix4().makeTranslation(-b[0],-b[1],-b[2]))},een=(k,f)=>Object.defineProperty(L,k,{configurable:true,get(){const v=f();Object.defineProperty(L,k,{value:v});return v;}});
  een('hoog',()=>vorm(d.hoog));een('laag',()=>vorm(d.laag));een('t',()=>tex(n,1));een('nt',()=>n==='ryan'||n==='lina'?tex(n+'-relief'):null);LICHAAM[n]=L;}
 for(const k in window.STADMENS.clips){const c=window.STADMENS.clips[k];BEWEEG[k]={F:c.F,T:c.T,Q:new Int16Array(ab(c.Q)),P:new Int16Array(ab(c.P))};}}
const mensBol=new THREE.Sphere(new THREE.Vector3(0,.9,0),1.5);
// de foto's van echte kleren blijven zoals ze zijn; een gekocht shirt kleurt alleen de stof van het bovenstuk
function mensStof(t,L){const m=new THREE.MeshStandardMaterial({map:L.t,normalMap:L.nt,normalScale:new THREE.Vector2(.8,-.8),roughness:.8,envMapIntensity:.6,alphaTest:.42});
  const U={kTop:{value:new THREE.Color(t.trui||'#fff')},kHemd:{value:new THREE.Color(t.hemd||'#f1eee6')},kPrint:{value:new THREE.Color(t.kPrint||'#f3efe2')},kBroek:{value:new THREE.Color(t.broek||'#fff')},verfK:{value:new THREE.Vector4(t.trui?1:0,t.broek?1:0,t.print||0,L.botten[6][1])},pet:{value:t.pet?L.botten[4][1]+.12:9}};
  m.onBeforeCompile=q=>{Object.assign(q.uniforms,U);q.vertexShader=q.vertexShader.replace('#include <common>','#include <common>\nattribute float deel;varying float vD;varying vec3 vP;').replace('#include <begin_vertex>','#include <begin_vertex>\nvD=deel;vP=position;');
    q.fragmentShader=q.fragmentShader.replace('#include <common>','#include <common>\nvarying float vD;varying vec3 vP;uniform vec3 kTop,kHemd,kBroek,kPrint;uniform vec4 verfK;uniform float pet;float mhuid;float mh(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}').replace('#include <map_fragment>',`#include <map_fragment>
    {vec3 c=diffuseColor.rgb;float l=dot(c,vec3(.3,.59,.11)),d=floor(vD+.5);mhuid=smoothstep(1.45,1.9,c.r/max(c.b,.004))*smoothstep(1.12,1.3,c.r/max(c.g,.004))*smoothstep(.03,.09,l);
    if(d==1.&&verfK.x>.5){vec3 st=kTop;if(verfK.z>.5&&verfK.z<1.5){vec2 q=vec2(vP.x+vP.z*.7,vP.y)*9.;for(int i=0;i<2;i++){vec2 k=floor(q),f=fract(q)-.5;float h=mh(k+float(i)*7.);vec2 o=f-(vec2(h,mh(k+3.))-.5)*.35;float r=length(o),a=atan(o.y,o.x)+h*6.;float bl=smoothstep(.02,-.02,r-.3*(.55+.45*abs(cos(a*2.5))));st=mix(st,mix(kPrint,kHemd,float(i)*.75)*(.72+.5*r*2.),bl*step(.18,h));q=q*1.3+5.3;}}
      else if(verfK.z>1.5&&verfK.z<2.5)st=mix(st,kPrint,step(.5,fract(vP.y*13.))*.85);
      diffuseColor.rgb=mix(st*mix(.42,1.2,sqrt(clamp(l,0.,1.))),c,mhuid);}
    if(d==2.&&verfK.y>.5)diffuseColor.rgb=mix(kBroek*mix(.4,1.3,sqrt(clamp(l,0.,1.))),c,mhuid);
    if((d==5.||d==4.)&&vP.y>pet&&l<.2&&d==5.)discard;if(d<4.&&d>.5)mhuid*=.6;else if(d==5.)mhuid=0.;else mhuid=max(mhuid,.3);}`)
    .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=vD>5.5?.25:mix(.92,.55,mhuid);')
    .replace('#include <opaque_fragment>','outgoingLight+=diffuseColor.rgb*vec3(.10,.025,.012)*mhuid*reflectedLight.directDiffuse;\n#include <opaque_fragment>');};
  m.customProgramCacheKey=()=>'mens4'+(L.nt?1:0);return m;}
const petVorm={};function petG(k){return petVorm[k]||(petVorm[k]=(()=>{const b=new Bouw();b.vorm(new THREE.SphereGeometry(1,18,9,0,2*PI,0,PI*.5).scale(.112,.115,.138),mat(0,.115,.012,-.1),k);b.vorm(new THREE.CylinderGeometry(.092,.1,.012,16,1,false,-PI/2,PI),mat(0,.128,.125,.16),k);b.vorm(new THREE.SphereGeometry(.012,6,5),mat(0,.232,0),k);return b.klaar();})());}
const blasterG={};function wapenG(k){return blasterG[k]||(blasterG[k]=(()=>{const b=new Bouw();b.blok(0,-.09,-.005,.034,.05,.13,'#17181b',0,.12).blok(0,-.17,.052,.036,.24,.052,'#24262a').buis(0,-.36,.062,.013,.013,.2,'#3a3d42',10).buis(0,-.3,.062,.02,.02,.1,'#1b1d20',10).blok(0,-.13,.088,.012,.09,.012,'#101114').blok(0,-.27,.09,.008,.02,.02,'#101114').blok(0,-.13,.012,.012,.05,.05,'#101114');b.vorm(new THREE.CapsuleGeometry(.026,.07,4,10),mat(0,-.19,.108),k);return b.klaar();})());}
function maakPop(t,speler){const L=LICHAAM[t.m||(t.vrouw?'lina':'ryan')],o=new THREE.Group(),l=new THREE.Group(),B=L.botten.map(()=>new THREE.Bone()),O=window.STADMENS.ouder;l.scale.setScalar(LENGTE*(t.maat||1));o.add(l);
  B.forEach((b,i)=>{const q=L.botten[i],v=O[i]<0?[0,0,0]:L.botten[O[i]];b.position.set(q[0]-v[0],q[1]-v[1],q[2]-v[2]);(O[i]<0?l:B[O[i]]).add(b);});
  const st=mensStof(t,L),m=new THREE.SkinnedMesh(speler||!TEL?L.hoog:L.laag,st),sk=new THREE.Skeleton(B,L.inv);m.boundingSphere=mensBol;m.castShadow=true;m.receiveShadow=!!speler;l.add(m);m.bind(sk,new THREE.Matrix4());
  if(t.kop)B[4].scale.setScalar(t.kop);if(t.pet)B[4].add(new THREE.Mesh(petG(t.pet),MAT));
  const p={o,l,B,m,t,hy:L.botten[0][1],wapen(k){const w=new THREE.Mesh(wapenG(k),MAT);B[10].add(w);return w;},weg(){o.removeFromParent();sk.dispose();st.dispose();}};if(t.blaster)p.wapen(t.verf||'#2fb4ff');return p;}
const vlekM={};function vlekMat(k){return vlekM[k]||(vlekM[k]=new THREE.MeshStandardMaterial({color:k,roughness:.2}));}
const vlekG=new THREE.IcosahedronGeometry(.1,1);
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
function stuurPop(p,ko){const B=p.B,x=(i,v)=>B[i].rotation.x=v;B.forEach(b=>b.rotation.set(0,0,0));if(p.open){for(const i of [11,14])B[i].scale.setScalar(1);B[0].position.y=p.hy;x(1,-.08);x(4,.08);for(const i of [11,14]){x(i,-1.42);x(i+1,1.25);B[i].rotation.z=i===11?.1:-.1;}for(const i of [5,8]){x(i,-.8);x(i+1,-.6);}return;}if(p.sc){B[0].position.y=p.hy;x(1,.1);x(2,.06);x(4,-.1);for(const [i,z] of [[11,1],[14,-1]]){x(i,-1.22);B[i].rotation.z=z*.12;x(i+1,1.2);}for(const [i,z] of [[5,1],[8,-1]]){x(i,-1.12);B[i].rotation.z=z*.06;x(i+1,-.14);}return;}for(const i of [11,14])B[i].scale.setScalar(.001);B[0].position.y=p.hy;x(1,ko?.55:-.12);x(4,ko?.6:.1);x(5,ko?-.2:-.75);x(8,ko?-.2:-.75);x(6,ko?-.2:-.65);x(9,ko?-.2:-.65);if(ko)B[4].rotation.z=.4;}
function losPop(p){for(const i of [11,14])p.B[i].scale.setScalar(1);p.B.forEach(b=>b.rotation.set(0,0,0));p.o.scale.setScalar(1);}
const kanZien=s=>!!PR[s]||s==='scooter'||!!ZIT[s];
function zetIn(p,a){p.open=!!ZIT[a.s];if(p.open){const z=ZIT[a.s];p.sc=false;p.o.scale.setScalar(.94);p.o.rotation.set(0,0,0);p.o.position.set(z[0],z[1]-p.hy*p.l.scale.x*.94,z[2]);a.o.add(p.o);return;}p.sc=a.s==='scooter';if(p.sc){p.o.scale.setScalar(.94);p.o.position.set(0,.93-p.hy*p.l.scale.x*.94,-.42);p.o.rotation.set(0,0,0);a.o.add(p.o);return;}const q=PR[a.s];p.o.scale.setScalar(.94);p.o.position.set(.36,q.dak-.06-(p.t.vrouw?.92:.99)-p.hy*LENGTE*.94+.0,(q.a[1]+q.a[2])/2+(a.s==='bus'||a.s==='ijs'?1.35:.12));p.o.rotation.set(0,0,0);a.o.add(p.o);}
const AGENT=()=>({m:'agent',maat:tussen(.98,1.03)});
const BURGER=()=>{const m=kies(['m1','m2','m3','v1','v2','v3']);return{m,vrouw:m[0]==='v'?1:0,trui:random()<.6?kies(['#c9b79a','#3f6f8f','#8c3f3a','#e6dfd0','#4d6b46','#2f3440','#c98a3a','#7d5a86','#b9c4cc','#d77f7f']):null,print:random()<.12?1:0,kPrint:kies(['#f3efe2','#e8c25a','#2b3a55']),broek:random()<.35?kies(['#33456a','#4d4036','#25282d','#8a8374']):null,maat:tussen(.95,1.04)};};
let chT=0;function chauffeurs(dt){chT-=dt;if(chT>0)return;chT=.25;for(const a of autos){if(!kanZien(a.s))continue;const D=hypot(a.x-sp.x,a.z-sp.z),wil=a!==sp.auto&&(a.ko||a.ai&&!a.leeg)&&D<(a.ch?58:46)*(a.s==='scooter'?2.2:1);if(wil&&!a.ch){a.wie=a.wie||(a.ai==='agent'?AGENT():a.ai==='dief'?{...BURGER(),trui:'#6a3d9a',pet:'#4b2a72'}:BURGER());a.ch=maakPop(a.wie);zetIn(a.ch,a);stuurPop(a.ch,a.ko);}else if(!wil&&a.ch){a.ch.weg();a.ch=null;}}}
class Mens{
  constructor(rol,x,z,extra){const t=extra&&extra.t||(rol==='agent'?{...AGENT(),blaster:true,verf:'#2fb4ff'}:rol==='boef'?{m:'boef',trui:'#6a3d9a',broek:'#2c2338',maat:tussen(.98,1.05),blaster:true,verf:'#8ee03c'}:BURGER());
    Object.assign(this,{rol,x,z,y:.18,h:random()*6,v:0,f:random()*6,leven:rol==='boef'?3:2,duizel:0,bang:0,schiet:tussen(.5,2),kx:0,kz:0,hop:0,vlekken:[],thuis:{x,z}},extra);
    this.p=maakPop(t);if(this.baas)this.p.o.scale.setScalar(1.7);S.add(this.p.o);(rol==='agent'?agenten:rol==='boef'?boeven:mensen).push(this);}
  weg(){this.p.weg();for(const l of [mensen,agenten,boeven]){const i=l.indexOf(this);if(i>=0)l.splice(i,1);}}
  naarStoep(){const a=Math.round(this.x/P+3.5),b=Math.round(this.z/P+3.5);this.a=a;this.b=b;const dx=this.x-BX(a),dz=this.z-BX(b);this.hk=abs(dx)>abs(dz)?(dx>0?1:3):(dz>0?2:0);this.ri=random()<.5?1:-1;}
  raak(k,hard=1){if((this.duizel>0||this.val)&&this.rol!=='boef')return;const m=new THREE.Mesh(vlekG,vlekMat(k));{const a=tussen(0,6.28);m.position.set(sin(a)*.17,tussen(-.12,.2),cos(a)*.11+.01);};m.scale.set(tussen(.8,1.6),tussen(.6,1.3),tussen(.8,1.4));this.p.B[2].add(m);this.vlekken.push(m);if(this.vlekken.length>12)this.vlekken.shift().removeFromParent();
    this.leven-=hard;if(this.rol==='boef'){this.wakker=true;if(this.leven<=0&&!this.klaar){this.klaar=true;this.duizel=3;verdien(this.baas?250:25);if(this.opKlaar)this.opKlaar();}}
    else if(this.rol==='agent'){misdaad(.5);if(this.leven<=0){this.duizel=5;this.leven=2;}}
    else{misdaad(.25);if(!this.vecht&&random()<.22){this.vecht=12;this.wapen=this.p.wapen('#ffd23f');praat(this,'Wacht maar, nu ik!');}else if(!this.vecht)this.bang=6;if(!this.vecht&&random()<.5)praat(this,kies(['Hihi, verf!','Hé, mijn shirt!','Ik ben een kunstwerk!','Dat kriebelt!','Mama kijkt boos!']));if(this.leven<=0){this.duizel=3.5;this.leven=2;}}}
  aanrijden(vx,vz,stil){const v=hypot(vx,vz);this.val={t:0,vx:vx*.75,vz:vz*.75,vy:min(6.5,2.6+v*.17),op:0,lig:0,d:sign(random()-.5)*tussen(.1,.5)};this.y+=.05;this.h=Math.atan2(-vx,-vz);this.hop=0;this.kx=this.kz=0;G.bots(min(.5,.12+v/60));for(let i=0;i<8;i++)stof(this.x,this.y+1,this.z,kies(['#fff','#ffe45c']),.5,3);if(stil)return;
    if(this.rol==='boef'){this.raak('#ffe45c',v>14?3:2);}else if(this.rol==='agent')misdaad(1);else misdaad(.3);}
  valTik(dt){const w=this.val,B=this.p.B,o=this.p.o,sc=o.scale.x,x=(i,q)=>B[i].rotation.x=q;w.t+=dt;w.vy-=17*dt;this.x+=w.vx*dt;this.z+=w.vz*dt;this.y+=w.vy*dt;const g=grond(this.x,this.z);if(duw(this,.4)){w.vx*=.3;w.vz*=.3;}if(this.y<=g){this.y=g;w.vy=w.vy<-4?-w.vy*.22:0;const f=Math.exp(-5*dt);w.vx*=f;w.vz*=f;if(w.t>.4)w.lig+=dt;}
    const duur=this.rol==='mens'?2.4:3.4;let k=min(1,w.t/.42);if(w.lig>duur)w.op+=dt/.9;const op=klem(w.op,0,1),e=op*op*(3-2*op);k*=1-e;o.rotation.order='YXZ';o.position.set(this.x,this.y+.13*k*sc,this.z);o.rotation.set(-PI/2*k,this.h,0);
    const los=1-klem(w.lig*2,0,1),z=sin(w.t*13)*los*.7,b=sin(op*PI);B.forEach(q=>q.rotation.set(0,0,0));B[0].position.set(0,this.p.hy-b*.32,0);x(11,-.5*los-.12+z*.5-b*1.25);x(14,-.25*los-.3-z*.5-b*.9);x(12,.5*los+.2+b*1.6);x(15,.3*los+.55+b*1.4);B[5].rotation.z=(.75+z*.4)*k;B[8].rotation.z=-(.9-z*.4)*k;x(5,-.9*los*k-b*.6);x(8,-.7*los*k-b*.6);x(6,-.5*k);x(9,-.3*k);x(1,b*.6);x(4,.3*los);B[4].rotation.y=w.d*k;B[1].rotation.y=w.d*.3*k;
    if(w.lig>.2&&op<.6&&random()<dt*5)stof(this.x-sin(this.h)*1.6*sc+tussen(-.3,.3),this.y+.7,this.z-cos(this.h)*1.6*sc+tussen(-.3,.3),'#ffe45c',.45,1.2);
    if(op>=1){this.val=null;o.rotation.set(0,this.h,0);if(this.klaar)return;if(this.rol==='mens'){this.bang=5;praat(this,kies(['Au! Ik ben oké!','Pfoe, niks gebroken!','Kijk toch uit joh!','Mijn mooie pak!']));}}}
  tik(dt){if(this.val&&!this.klaar)return this.valTik(dt);const D=hypot(sp.x-this.x,sp.z-this.z);let vx=0,vz=0,mik=false;
    if(this.duizel>0){this.duizel-=dt;this.f+=dt*6;if(random()<dt*4)stof(this.x+tussen(-.4,.4),this.y+2.1,this.z+tussen(-.4,.4),'#ffe45c',.4);if(this.duizel<=0){if(this.klaar){for(let i=0;i<10;i++)stof(this.x,this.y+1,this.z,'#b58cff',.6);return this.weg();}if(this.rol==='mens'){if(this.wapen){this.wapen.removeFromParent();this.wapen=null;this.vecht=0;}this.vlekken.forEach(v=>v.removeFromParent());this.vlekken=[];}}}
    else if(this.rol==='mens'&&this.vecht>0){this.vecht-=dt;if(this.vecht<=0||D>45){this.vecht=0;this.wapen.removeFromParent();this.wapen=null;this.naarStoep();}else{mik=true;const l=D||1,q=D>12?1:D<6?-1:0,zij=sin(tijd*.8+this.thuis.x)*1.8;vx=(sp.x-this.x)/l*q*3+(sp.z-this.z)/l*zij;vz=(sp.z-this.z)/l*q*3-(sp.x-this.x)/l*zij;this.schiet-=dt;if(this.schiet<0&&D<26){this.schiet=tussen(1.1,1.9);vuurVan(this,'#ffd23f',6);}}}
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
    if(sp.auto&&!this.klaar){const c=sp.auto,vv=c.snel||0;if(vv>4&&abs(c.y-this.y)<1.4){const T=SOORT[c.s],s=sin(c.h),k=cos(c.h),dx=this.x-c.x,dz=this.z-c.z;if(abs(dx*s+dz*k)<T.l/2+.35&&abs(dx*k-dz*s)<T.b/2+.3){this.aanrijden(c.vx,c.vz);c.vx*=.88;c.vz*=.88;schud=min(.35,vv/60);return;}}}
    if(this.hop<=0&&this.duizel<=0)for(const c of autos){if(c===sp.auto&&(this.sufT||0)>tijd)continue;const vv=c===sp.auto?c.snel||0:abs(c.v);if(vv<5)continue;const dx=this.x-c.x,dz=this.z-c.z,s=c===sp.auto?[c.vx/vv,c.vz/vv]:[sin(c.h),cos(c.h)],v=dx*s[0]+dz*s[1],b=dx*s[1]-dz*s[0];if(v>-2&&v<2+vv*.32&&abs(b)<1.9){if(c===sp.auto&&random()<.7){this.sufT=tijd+2.5;continue;}this.hop=.55;const r=b>=0?1:-1;this.kx=s[1]*r*11;this.kz=-s[0]*r*11;if(c===sp.auto){if(random()<.5)praat(this,kies(['Hé! Kijk uit!','Oeps!','Dit is een stoep!','Wááá!']));if((this.boos||0)<tijd&&inBlok(this.x,this.z)){this.boos=tijd+5;misdaad(.15);}this.bang=2;}break;}}
    if(this.hop>0)this.hop-=dt;const l=hypot(vx,vz);if(l>.1){this.h+=hoekV(this.h,mik?Math.atan2(sp.x-this.x,sp.z-this.z):Math.atan2(vx,vz))*min(1,10*dt);}else if(mik)this.h=Math.atan2(sp.x-this.x,sp.z-this.z);
    this.x+=(vx+this.kx)*dt;this.z+=(vz+this.kz)*dt;this.kx*=Math.exp(-3.5*dt);this.kz*=Math.exp(-3.5*dt);duw(this,.4);if(this.duizel<=0)this.f+=l*dt*pasR(l);
    this.y=grond(this.x,this.z,this.y);this.p.o.position.set(this.x,this.y+(this.hop>0?sin((.55-this.hop)/.55*PI)*1.1:0)-(this.duizel>0?.83*this.p.o.scale.x:0),this.z);this.p.o.rotation.y=this.h;loopPop(this.p,this.f,l,mik,this.duizel>0);}
}

// ── Speler ──
const FIG={ryan:{naam:'Ryan',i:'👦',t:{m:'ryan',maat:1}},lina:{naam:'Lina',i:'👧',t:{m:'lina',vrouw:1,maat:.99}}};
const SHIRT={sblauw:{naam:'Eigen kleren',i:'👕',prijs:0,t:{}},sroze:{naam:'Eigen kleren',i:'👕',prijs:0,t:{}},swit:{naam:'Wit T-shirt',i:'👕',prijs:0,t:{trui:'#eeebe3'}},soranje:{naam:'Oranje hawaïshirt',i:'🌺',prijs:25,t:{trui:'#d9661c',print:1,kPrint:'#fbe9c8',hemd:'#7d2417'}},sgroen:{naam:'Groen hawaïshirt',i:'🌴',prijs:25,t:{trui:'#1f5c48',print:1,kPrint:'#f0e6c4',hemd:'#d9604a'}},szwart:{naam:'Zwart bloemenshirt',i:'🖤',prijs:60,t:{trui:'#1f2125',print:1,kPrint:'#e9e6df',hemd:'#8f949b'}},srood:{naam:'Raceshirt',i:'🏁',prijs:150,t:{trui:'#b8241d',broek:'#26282d',print:2,kPrint:'#f1eee6'}},sgoud:{naam:'Gouden pak',i:'👑',prijs:900,t:{pak:1,trui:'#f2bd2b',broek:'#d79a12',hemd:'#fff6e6'}}};
const PET={geen:{naam:'Geen pet',i:'🙂',prijs:0},pblauw:{naam:'Blauwe pet',i:'🧢',prijs:15,t:{pet:'#2756a8'}},prood:{naam:'Rode pet',i:'🧢',prijs:15,t:{pet:'#d8342c'}},proze:{naam:'Roze pet',i:'🧢',prijs:15,t:{pet:'#ff8ac0'}},poranje:{naam:'Oranje pet',i:'🧢',prijs:15,t:{pet:'#ff8a1f'}},pzwart:{naam:'Zwarte pet',i:'🧢',prijs:20,t:{pet:'#1d1f24'}},pgoud:{naam:'Gouden pet',i:'👑',prijs:300,t:{pet:'#ffce3a'}}};
const BLAST={verf:{naam:'Verfpistool',i:'🎨',prijs:0,wacht:.26,n:1,snel:52,uit:.012,kl:['#ff4f7b','#2fb4ff','#ffd23f'],info:'Schiet verfballen'},slijm:{naam:'Slijmspuit',i:'🟢',prijs:300,wacht:.09,n:1,snel:46,uit:.05,kl:['#8ee03c','#5fc22d'],hard:.5,info:'Heel snel'},confetti:{naam:'Confettikanon',i:'🎉',prijs:600,wacht:.75,n:9,snel:42,uit:.13,kl:['#ff4f7b','#ffd23f','#37d6a4','#2fb4ff','#b58cff'],hard:.7,info:'Negen ballen tegelijk'},bom:{naam:'Verfbom',i:'💣',prijs:0,wacht:1.1,n:1,snel:25,uit:0,kl:['#ff8a1f'],plof:7,hard:3,auto:400,info:'Auto\'s gaan kapot'},ballon:{naam:'Waterballon',i:'🎈',prijs:900,wacht:.95,n:1,snel:27,uit:0,kl:['#2f7bff'],plof:6,hard:3,info:'Grote plons'}};
const WAGEN={wscooter:{naam:'Eigen scooter',i:'🛵',prijs:150,s:'scooter',k:'#e5533d'},wstad:{naam:'Eigen stadsauto',i:'🚙',prijs:400,s:'stad',k:'#37d6a4'},wsport:{naam:'Eigen sportauto',i:'🏎️',prijs:800,s:'sport',k:'#ff8a1f'},wbus:{naam:'Eigen busje',i:'🚐',prijs:600,s:'bus',k:'#e5533d'},wtruck:{naam:'Eigen truck',i:'🚚',prijs:1000,s:'truck',k:'#123a6b'},wrace:{naam:'Raketracer',i:'🚀',prijs:2500,s:'race',k:'#8d2bd6'}};
const sp={x:BX(4)+14,z:BX(4)+22,y:.18,h:0,v:0,vy:0,f:0,leven:100,auto:null,wacht:0,mik:0,wapen:'verf',ver:0};let pop;
function kleedAan(){if(pop)pop.weg();pop=maakPop(Object.assign({},FIG[bew.wie].t,(SHIRT[bew.look[bew.wie].shirt]||SHIRT.sblauw).t,(PET[bew.look[bew.wie].pet]||PET.geen).t,{blaster:true,verf:BLAST[sp.wapen].kl[0]}),true);zetPop();}
function zetPop(){const a=sp.auto;if(a&&kanZien(a.s)){losPop(pop);zetIn(pop,a);stuurPop(pop);pop.o.visible=true;}else{losPop(pop);S.add(pop.o);pop.o.visible=!a;}}
kleedAan();
let camY=PI,camP=.16,camVrij=9,schud=0,bezig=false,klok=.34;
const inv={x:0,y:0,rem:false,schiet:false},toets={};
function loopSpeler(dt){const kr=hypot(inv.x,inv.y),fx=sin(camY),fz=cos(camY),zwem=sp.nat,top=zwem?3.4:7.6,wx=(-fz*inv.x+fx*inv.y)*top,wz=(fx*inv.x+fz*inv.y)*top;
  sp.vx=(sp.vx||0)+(wx-(sp.vx||0))*min(1,11*dt);sp.vz=(sp.vz||0)+(wz-(sp.vz||0))*min(1,11*dt);const ox=sp.x,oz=sp.z;sp.x+=sp.vx*dt;sp.z+=sp.vz*dt;duw(sp,.42,sp.y);
  for(const a of autos){if(abs(a.x-sp.x)>4||abs(a.z-sp.z)>4||sp.y>a.y+1.3)continue;const T=SOORT[a.s],s=sin(a.h),c=cos(a.h),dx=sp.x-a.x,dz=sp.z-a.z,l=dx*s+dz*c,b=dx*c-dz*s,hl=T.l/2+.4,hb=T.b/2+.4;if(abs(l)<hl&&abs(b)<hb){const pl=hl-abs(l),pb=hb-abs(b);if(pb<pl){const q=sign(b)*pb;sp.x+=c*q;sp.z-=s*q;}else{const q=sign(l)*pl;sp.x+=s*q;sp.z+=c*q;}
      const v=hypot(sin(a.h)*a.v+a.kx,cos(a.h)*a.v+a.kz);if(v>7&&(sp.au||0)<tijd){sp.au=tijd+1.2;raakSpeler(v*.8);sp.vx+=s*v;sp.vz+=c*v;sp.vy=5;sp.y+=.1;G.bots(.3);}}}
  let g=grond(sp.x,sp.z,sp.y);sp.nat=g<LAND.ZEE-1.1;if(sp.nat)g=LAND.ZEE-1.12+sin(tijd*2)*.05;if(g-sp.y>.9){sp.x=ox;sp.z=oz;g=sp.nat?g:grond(ox,oz,sp.y);}
  if(sp.nat&&kr>.1&&random()<dt*9)spat(sp.x,LAND.ZEE+.1,sp.z,1.6);
  if(inv.spring&&sp.y<=g+.05){sp.vy=7.4;sp.y+=.06;G.toon(300,.12,.12,'sine',520);}inv.spring=false;
  if(sp.y>g+.02||sp.vy>0){sp.vy-=20*dt;sp.y=max(g,sp.y+sp.vy*dt);if(sp.y<=g)sp.vy=0;}else sp.y=g;
  const v=hypot(sp.vx,sp.vz);sp.f+=v*dt*pasR(v);if(sp.mik>0){sp.mik-=dt;sp.h+=hoekV(sp.h,sp.mikH)*min(1,20*dt);}else if(kr>.1)sp.h+=hoekV(sp.h,Math.atan2(sp.vx,sp.vz))*min(1,12*dt);
  if(camVrij>1.2&&kr>.2)camY-=inv.x*1.5*dt;
  pop.o.position.set(sp.x,sp.y,sp.z);pop.o.rotation.y=sp.h;loopPop(pop,sp.nat?tijd*4:sp.f,v,sp.mik>0,false);if(sp.nat){const B=pop.B,s=sin(tijd*3.2);B[5].rotation.set(-1.1,0,.5+.4*s);B[8].rotation.set(-1.1,0,-.5-.4*s);B[1].rotation.x=.25;B[4].rotation.x=-.3;}else if(sp.y>g+.1){pop.B[11].rotation.x=-.7;pop.B[12].rotation.x=.9;pop.B[14].rotation.x=.3;pop.B[15].rotation.x=.5;}}
function dichtsteAuto(){let b=null,d=4.8;for(const a of autos){const q=hypot(a.x-sp.x,a.z-sp.z)-max(0,SOORT[a.s].l-4)*.4;if(q<d&&abs(a.y-sp.y)<2){d=q;b=a;}}return b;}
function eruit(a,duizel=a.ko){const h=a.h+PI/2,ag=a.ai==='agent',m=new Mens(ag?'agent':'mens',a.x+sin(h)*1.7,a.z+cos(h)*1.7,{t:a.wie?{...a.wie,blaster:ag}:null});if(duizel){m.x=a.x;m.z=a.z;m.aanrijden(sin(h)*5+a.kx*.5,cos(h)*5+a.kz*.5,true);roep('',a.s==='scooter'?'De scooter is vrij!':'De bestuurder ligt eruit. Rijden!');}else{m.kx=sin(h)*7;m.kz=cos(h)*7;m.hop=.55;m.h=h;m.bang=5;if(!ag)praat(m,kies(a.s==='scooter'?['Hé! Dat is mijn scooter!','Kom terug met mijn scooter!']:['Hé! Dat is mijn auto!','Kom terug met mijn auto!','Mijn boodschappen liggen er nog in!']));misdaad(ag?1.4:1);}a.wie=null;if(a.ch){a.ch.weg();a.ch=null;}a.ko=false;}
function vanScooter(a){a.kx=sin(a.h)*a.v;a.kz=cos(a.h)*a.v;a.ai='';a.lus=null;a.los=tijd;a.v=0;eruit(a,true);}
function stapIn(){const a=dichtsteAuto();if(!a)return roep('','Loop naar een auto of scooter toe');
  if(a.ai==='dief'){a.schade(1);return;}
  if(a.ko||a.ai)eruit(a);if(SOORT[a.s].water||SOORT[a.s].lucht)setTimeout(()=>roep(SOORT[a.s].naam,SOORT[a.s].lucht?'Gas geven = stijgen. Naar beneden = landen':'Vaar het water op'),1300);
  a.vx=sin(a.h)*a.v;a.vz=cos(a.h)*a.v;a.ai='';a.geparkeerd=false;a.leeg=false;a.o.visible=true;sp.auto=a;a.snel=0;a.kx=a.kz=0;if(a.ch){a.ch.weg();a.ch=null;}a.ko=false;pak=0;zetPop();camVrij=9;roep('',SOORT[a.s].naam);G.toon(150,.1,.2,'square');}
function stapUit(gooi){const a=sp.auto;if(!a)return;if(a.s==='vlieg'&&a.y>max(grond(a.x,a.z),LAND.ZEE)+2&&!gooi)return roep('','Eerst landen!');sp.auto=null;zetPop();a.v=0;a.los=tijd;for(const q of [1,-1,1.8,-1.8]){const o={x:a.x+cos(a.h)*2.2*q,z:a.z-sin(a.h)*2.2*q};if(!duw(o,.45,a.y)||q===-1.8){sp.x=o.x;sp.z=o.z;break;}}if(SOORT[a.s].water||SOORT[a.s].lucht){let b=null,bq=1e9;for(let r=2.2;r<8;r+=1.4)for(let t=0;t<12;t++){const x=a.x+sin(t*PI/6)*r,z=a.z+cos(t*PI/6)*r;if(grond(x,z)>LAND.ZEE-.5&&r<bq&&!inMuur(x,a.y+1,z)){bq=r;b=[x,z];}}if(b){sp.x=b[0];sp.z=b[1];}a.vx=a.vz=0;a.f=0;}sp.vx=sp.vz=0;sp.y=max(a.y,grond(sp.x,sp.z,a.y));sp.vy=gooi?6:0;pop.o.visible=true;G.motor(0,0);}
const eigen=()=>WAGEN[bew.auto];
function belAuto(){const w=eigen();if(!w)return roep('','Koop eerst een auto in de Autowinkel');if(sp.auto)return roep('','Je zit al in een auto');
  let b=null;const i0=Math.round(sp.x/P+4),j0=Math.round(sp.z/P+4);for(let i=i0-4;i<=i0+4;i++)for(let j=j0-4;j<=j0+4;j++)for(let d=0;d<4;d++)if(magR(i,j,d))for(const t of [.15,.5,.85]){const p=lijn(i,j,d,8+t*46),q=hypot(p.x-sp.x,p.z-sp.z);if(q>5&&(!b||q<b.q)&&!autos.some(a=>!a.eigen&&hypot(a.x-p.x,a.z-p.z)<5))b={...p,q,h:Math.atan2(RI[d][0],RI[d][1])};}
  if(!b)return roep('','Hier is geen weg. Loop eerst naar een weg');autos.filter(a=>a.eigen).forEach(a=>a.weg());const a=new Auto(w.s,b.x,b.z,b.h,w.k);a.eigen=true;a.wg=bew.auto;for(let i=0;i<14;i++)stof(b.x,1,b.z,'#fff',.7);G.toeter(.3);roep('','Je '+w.naam.toLowerCase()+' staat klaar!');}

// ── Verfballen, vlekken, deeltjes ──
const kogels=[],kG=new THREE.IcosahedronGeometry(.16,1);
function vuur(x,y,z,h,op,T,van,kl,schade){const m=new THREE.Mesh(kG,vlekMat(kl));m.position.set(x,y,z);if(T.plof)m.scale.setScalar(2.2);S.add(m);kogels.push({m,vx:sin(h)*T.snel*cos(op),vy:sin(op)*T.snel,vz:cos(h)*T.snel*cos(op),t:1.6,van,kl,T,schade});}
function vuurVan(m,kl,schade){const D=hypot(sp.x-m.x,sp.z-m.z),h=Math.atan2(sp.x-m.x,sp.z-m.z)+tussen(-.06,.06),y=1.35*m.p.o.scale.x;vuur(m.x+sin(h)*.9,m.y+y,m.z+cos(h)*.9,h,Math.atan2(sp.y+1.1-m.y-y,D)+D*.004,{snel:21},m,kl,schade);if(D<40)G.plop(.5);}
const mikpunten=()=>[...boeven.filter(b=>!b.klaar),...(ster()?agenten:[]),...mensen];
function schiet(dt){sp.wacht-=dt;if(!inv.schiet||sp.wacht>0)return;const T=BLAST[sp.wapen];sp.wacht=T.wacht;let h=sp.auto?camY:(camVrij<1.2||hypot(inv.x,inv.y)<.1)?camY:sp.h,op=T.plof?.28:.02;
  let b=null,bs=1e9;const y0=sp.y+(sp.auto?1.9:1.4);const pr=(o,y,f)=>{const dx=o.x-sp.x,dz=o.z-sp.z,d=hypot(dx,dz);if(d>42||d<.5)return;const hh=abs(hoekV(h,Math.atan2(dx,dz)));if(hh>.62*f)return;const s=(d+hh*30)/f;if(s<bs&&!inMuur(sp.x+dx*.5,1.4,sp.z+dz*.5)){bs=s;b={o,d,y};}};
  for(const m of mikpunten())if(m.duizel<=0)pr(m,(m.y||0)+1.15*m.p.o.scale.x,m.rol==='mens'&&!m.vecht?.55:1.6);for(const a of autos)if(a!==sp.auto&&(a.ai||T.auto))pr(a,a.y+1.1,a.ai==='dief'?1.7:a.ai==='rijder'?.7:.9);
  if(b){const dt0=b.d/T.snel,v=b.o.ai?[sin(b.o.h)*b.o.v,cos(b.o.h)*b.o.v]:[0,0],tx=b.o.x+v[0]*dt0,tz=b.o.z+v[1]*dt0;h=Math.atan2(tx-sp.x,tz-sp.z);op=Math.atan2(b.y-y0+4.5*dt0*dt0,b.d);}
  sp.mikH=h;sp.mik=.45;if(!sp.auto&&!b)sp.h=h;const uit=sp.auto?1.3:.8;for(let i=0;i<T.n;i++)vuur(sp.x+sin(h)*uit-cos(h)*.35,y0,sp.z+cos(h)*uit+sin(h)*.35,h+tussen(-T.uit,T.uit),op+tussen(-T.uit,T.uit),T,'ik',kies(T.kl),T.hard||1);G.plop(1);
  for(const m of mensen)if(!m.bang&&hypot(m.x-sp.x,m.z-sp.z)<14)m.bang=4;}
const VL=90,vlekD=new THREE.InstancedMesh(new THREE.CircleGeometry(.55,9),new THREE.MeshStandardMaterial({roughness:.25,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),VL);vlekD.frustumCulled=false;vlekD.receiveShadow=true;S.add(vlekD);let vlekI=0;const _m=new THREE.Matrix4(),_c=new THREE.Color(),_v=new THREE.Vector3(),_v2=new THREE.Vector3(),_z=new THREE.Vector3(0,0,1);
_m.makeScale(0,0,0);for(let i=0;i<VL;i++){vlekD.setMatrixAt(i,_m);vlekD.setColorAt(i,_c.set('#fff'));}
function vlek(x,y,z,nx,ny,nz,kl,s=1){_q.setFromUnitVectors(_z,_v.set(nx,ny,nz));_m.compose(_v.set(x+nx*.04,y+ny*.04,z+nz*.04),_q,_v2.setScalar(s*tussen(.8,1.4)));vlekD.setMatrixAt(vlekI,_m);vlekD.setColorAt(vlekI,_c.set(kl));vlekI=(vlekI+1)%VL;vlekD.instanceMatrix.needsUpdate=vlekD.instanceColor.needsUpdate=true;}
const DN=TEL?300:520,deel=new THREE.InstancedMesh(new THREE.PlaneGeometry(.34,.34),new THREE.MeshBasicMaterial({transparent:true,opacity:.62,depthWrite:false,map:(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');for(let i=0;i<26;i++){const a=random()*6.28,q=random()*13,r=9+random()*11,x=32+cos(a)*q,y=32+sin(a)*q,v=g.createRadialGradient(x,y,0,x,y,r);v.addColorStop(0,'rgba(255,255,255,.3)');v.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=v;g.fillRect(0,0,64,64);}return new THREE.CanvasTexture(c);})()}),DN),dl=Array.from({length:DN},()=>({t:0}));deel.frustumCulled=false;S.add(deel);let dI=0;for(let i=0;i<DN;i++)deel.setColorAt(i,_c.set('#fff'));
const ROOK=new Set(['#444','#555','#9a9a9a','#333','#222','#666']),VUUR=new Set(['#ff8a2a','#ffb347','#ff5a1f','#ff8a1f']);function stof(x,y,z,kl,t=.5,kr=3,gr=1){const d=dl[dI];Object.assign(d,{x,y,z,gr,vx:tussen(-kr,kr),vy:tussen(.5,kr*1.4),vz:tussen(-kr,kr),t,T:t});if(ROOK.has(kl)){d.w=1;d.vx*=.25;d.vz*=.25;d.vy=tussen(1.1,2.4);d.t=d.T=t*tussen(1.5,2.3);}else if(VUUR.has(kl)&&kr<2){d.w=2;d.vx*=.3;d.vz*=.3;d.vy=tussen(.8,2);}else d.w=0;deel.setColorAt(dI,_c.set(kl));deel.instanceColor.needsUpdate=true;dI=(dI+1)%DN;}
function knal(x,y,z){for(let i=0;i<70;i++)stof(x,y,z,kies(['#ff8a1f','#ffd23f','#ff4f7b','#fff','#37d6a4','#2fb4ff']),tussen(.6,1.5),9);if(hypot(x-sp.x,z-sp.z)<25)schud=.6;}
function plons(k,x,y,z){for(let i=0;i<34;i++)stof(x,y+.3,z,kies(['#2f7bff','#8fd0ff','#fff']),.8,7);G.plons();for(const m of mikpunten())if(hypot(m.x-x,m.z-z)<k.T.plof){m.raak(k.kl,k.schade);const l=hypot(m.x-x,m.z-z)||1;m.kx=(m.x-x)/l*8;m.kz=(m.z-z)/l*8;}for(const a of [...autos])if(a!==sp.auto&&hypot(a.x-x,a.z-z)<k.T.plof)a.schade(k.T.auto||35,true);if(k.T.auto){flits.position.set(x,y+.5,z);flitsT=.35;G.boem();}}
function kogelTik(dt){for(let i=kogels.length-1;i>=0;i--){const k=kogels[i],p=k.m.position;k.t-=dt;k.vy-=9*dt;let weg=k.t<=0;const st=max(1,Math.ceil(hypot(k.vx,k.vz)*dt/.6));
  for(let s=0;s<st&&!weg;s++){p.x+=k.vx*dt/st;p.y+=k.vy*dt/st;p.z+=k.vz*dt/st;const g=grond(p.x,p.z,p.y);
    if(p.y<g+.05){vlek(p.x,g+.06,p.z,0,1,0,k.kl);weg=true;break;}
    const d=inMuur(p.x,p.y,p.z);if(d){const q=[p.x-d.x0,d.x1-p.x,p.z-d.z0,d.z1-p.z],m=q.indexOf(min(...q));vlek(m===0?d.x0:m===1?d.x1:p.x,p.y,m===2?d.z0:m===3?d.z1:p.z,[-1,1,0,0][m],0,[0,0,-1,1][m],k.kl);weg=true;break;}
    if(k.van==='ik'){for(const m of mikpunten()){const sc=m.p.o.scale.x;if(hypot(m.x-p.x,m.z-p.z)<.62*sc&&p.y<m.y+2.3*sc){if(!k.T.plof)m.raak(k.kl,k.schade);weg=true;break;}}
      if(!weg)for(const a of autos)if(a!==sp.auto&&abs(p.y-a.y-.9)<1.2&&hypot(a.x-p.x,a.z-p.z)<(a.s==='scooter'?1.1:1.9)){if(!k.T.plof)a.schade(a.ai==='dief'?9*k.schade:6*k.schade,true);if(a.ai==='rijder'&&!k.T.plof&&!a.kapot&&(a.rk=(a.rk||0)+k.schade)>=3){a.rk=0;a.ko=true;a.ai='';a.lus=null;a.los=tijd;a.kx=sin(a.h)*a.v;a.kz=cos(a.h)*a.v;a.v=0;for(let q=0;q<14;q++)stof(a.x,a.y+1.2,a.z,k.kl,.6,4);misdaad(.8);if(a.s==='scooter')eruit(a);else{if(a.ch)stuurPop(a.ch,true);roep('','Raak! Stap in en gooi de bestuurder eruit');}}
        else if(a.ai==='rijder'&&(a.boos||0)<tijd){a.boos=tijd+4;misdaad(.2);}weg=true;break;}}
    else if(p.y<sp.y+2.1&&hypot(sp.x-p.x,sp.z-p.z)<(sp.auto?1.9:.6)){if(sp.auto)sp.auto.schade(k.schade*.7);else raakSpeler(k.schade);weg=true;}}
  if(weg){if(k.t>0||k.T.plof){for(let q=0;q<5;q++)stof(p.x,p.y,p.z,k.kl,.4);if(k.T.plof)plons(k,p.x,p.y,p.z);else if(hypot(p.x-sp.x,p.z-sp.z)<35)G.spat();}S.remove(k.m);kogels.splice(i,1);}}}
const _c0=new THREE.Vector3(),_c1=new THREE.Vector3();function deelTik(dt){for(let i=0;i<DN;i++){const d=dl[i];if(d.t>0){d.t-=dt;if(!d.w)d.vy-=9*dt;d.x+=d.vx*dt;d.y+=d.vy*dt;d.z+=d.vz*dt;const u=max(0,d.t/d.T),s=(d.w===1?(1.1+(1-u)*3.6)*min(1,u*3):d.w===2?min(1,u*2.2)*2.1:u*1.2)*d.gr;_m.compose(_c0.set(0,0,0),cam.quaternion,_c1.setScalar(s)).setPosition(d.x,d.y,d.z);}else _m.makeScale(0,0,0);deel.setMatrixAt(i,_m);}deel.instanceMatrix.needsUpdate=true;}

// ── Politie ──
let rust=0,hitte=0,kwijt=0,pak=0;const ster=()=>min(5,floor(hitte+.001));
function misdaad(n){if(!bezig)return;const v=ster();hitte=min(5.9,hitte+n);kwijt=0;if(ster()>v){G.toon(620,.15,.2,'square',880);if(v===0){rust=tijd+5;roep('','👮 De politie komt eraan! Snel weg.');}}}
function politieTik(dt){const n=ster(),ag=autos.filter(a=>a.ai==='agent');
  if(n){let zicht=1e9;for(const a of ag)zicht=min(zicht,hypot(a.x-sp.x,a.z-sp.z));for(const a of agenten)zicht=min(zicht,hypot(a.x-sp.x,a.z-sp.z));
    if(zicht>42)kwijt+=dt;else kwijt=max(0,kwijt-dt*2);if(kwijt>6){kwijt=0;hitte=n-1;if(n===1)hitte=0;G.toon(500,.2,.15,'sine',300);if(!hitte){roep('Ontsnapt!','De politie is je kwijt');}}
    if(ag.length<n&&(politieTik.w=(politieTik.w||0)-dt)<0){politieTik.w=1.6;const w=willekeurigeWeg(70,130);if(w){const a=new Auto('politie',0,0,0,'#fff','agent');opWeg(a,...w);}}
    let bij=false;const traag=sp.auto?(sp.auto.snel||0)<4:true;for(const m of agenten)if(m.duizel<=0&&hypot(m.x-sp.x,m.z-sp.z)<(sp.auto?3.6:2))bij=true;if(sp.auto)for(const a of ag)if(hypot(a.x-sp.x,a.z-sp.z)<5.5)bij=true;
    pak=klem(pak+(bij&&traag&&tijd>rust?dt/5:-dt/1.2),0,1);if(pak>=1)opgepakt();
  }else{pak=0;hitte=max(0,hitte-dt*.04);for(const a of ag){a.ai='rijder';a.trek=0;a.leeg=false;a.wacht=0;if(!a.pts.length||hypot(a.pts[0].x-a.x,a.pts[0].z-a.z)>70){a.ai='';a.geparkeerd=true;}}}}
function opnieuwBij(x,z,h){if(sp.auto){const a=sp.auto;stapUit();a.v=0;}Object.assign(sp,{x,z,y:.18,h,vx:0,vz:0,vy:0,leven:100});camY=h;hitte=0;pak=0;kwijt=0;[...agenten].forEach(a=>a.weg());autos.filter(a=>a.ai==='agent').forEach(a=>a.weg());kogels.forEach(k=>S.remove(k.m));kogels.length=0;}
function opgepakt(){const b=min(200,floor(bew.geld*.1));bew.geld-=b;bewaar();if(M)mislukt('');opnieuwBij(BX(3),BX(3)+15,0);roep('Gepakt!',b?'Boete: '+b+' euro':'Deze keer geen boete');G.toon(300,.5,.2,'sawtooth',90);}
function raakSpeler(n){if(!bezig)return;sp.leven-=n;sp.auT=tijd;G.toon(180,.12,.15,'square',90);if(sp.leven<=0)spelAf();}
function spelAf(){if(M)mislukt('');pauze(false);$('afTekst').textContent=FIG[bew.wie].naam+' zit helemaal onder de verf. Het spel begint opnieuw met € 509. Je kleren, auto\'s, huizen en sterren houd je.';$('af').classList.add('aan');G.toon(300,.9,.2,'sawtooth',70);bew.missie=0;bew.klussen=0;bew.geld=509;bewaar();volg=missieNu();}
$('kOpnieuw').onclick=()=>{$('af').classList.remove('aan');const h=HUIZEN.find(q=>q.id===bew.huis);opnieuwBij(h?h.x:START.x,h?h.z:START.z,h?0:START.h);speel();roep('Nieuw spel!','Veel plezier, '+FIG[bew.wie].naam);};
function verdien(n){bew.geld+=n;bewaar();G.munt();}

// ── Missies ──
let M=null;const mid=(i,j,d)=>({x:X(i)+RI[d][0]*32-RI[d][1]*5,z:X(j)+RI[d][1]*32+RI[d][0]*5});
const kruis=(i,j)=>({x:X(i),z:X(j)});
const GARAGE={x:BX(4)-9,z:BX(4)+10};
function rit(o){ // langs punten rijden
  return{...o,n:0,start(){this.pt=o.punten[0];this.t=o.tijd;},tik(dt){if(this.t!==undefined&&!(o.soort&&this.mist)){this.t-=dt;if(this.t<=0)return mislukt('De tijd is op');}
    const p=this.pt,D=hypot(p.x-sp.x,p.z-sp.z);if(D<(o.r||7)&&(!o.halt||(sp.auto?sp.auto.snel<6:true))&&(!o.auto||sp.auto&&(!o.soort||sp.auto.s===o.soort))){this.n++;G.munt();if(o.erbij)this.t+=o.erbij;for(let i=0;i<16;i++)stof(p.x,1.5,p.z,'#ffd23f',.8,5);if(this.n>=o.punten.length)return gelukt();this.pt=o.punten[this.n];if(o.bij)roep('',o.bij(this.n));}},
    get mist(){return o.auto&&(!sp.auto||o.soort&&sp.auto.s!==o.soort);},get tekst(){return this.mist?'Pak eerst '+(o.soort?{boot:'een speedboot bij de steiger',buggy:'een buggy',vlieg:'het watervliegtuig bij de steiger'}[o.soort]:'een auto')+'.':o.doe(this.n);},get doel(){if(o.soort&&this.mist){let b=null,q=1e9;for(const a of autos)if(a.s===o.soort){const d=hypot(a.x-sp.x,a.z-sp.z);if(d<q){q=d;b=a;}}if(b)return b;}return this.pt;}};}
function bende(o){return{...o,r:1.2,start(){this.over=o.aantal;for(let i=0;i<o.aantal;i++){const b=i===0&&o.baas,t=i/o.aantal*2*PI,m=new Mens('boef',o.x+sin(t)*(b?0:9),o.z+cos(t)*(b?0:9),b?{baas:true}:{});if(b)m.leven=o.baas;m.opKlaar=()=>{if(!M)return;M.over--;if(M.over<=0)gelukt();};}},tik(){},get tekst(){return o.zeg+' Nog <b>'+this.over+'</b>.';},get doel(){const b=boeven.filter(q=>!q.klaar&&!q.buurt).sort((p,q)=>hypot(p.x-sp.x,p.z-sp.z)-hypot(q.x-sp.x,q.z-sp.z))[0];return b||{x:o.x,z:o.z};},stop(){[...boeven].forEach(b=>{if(!b.klaar&&!b.buurt)b.weg();});}};}
// boten, buggy's en vliegtuigen staan op vaste plekken klaar
const VAST=[];function zetVast(naam,s,x,z,h,k){VAST.push({s,x,z,h,k,t:0});}
{const st1=steiger(660,70,1,0),st2=steiger(652,1285,1,0),st3=steiger(-960,300,-1,0),st4=steiger(-1180,1000,-1,0);let top=[0,0,-1];for(let x=-1500;x<-500;x+=12)for(let z=-1650;z<-450;z+=12){const h=LAND.raw(x,z);if(h>top[2])top=[x,z,h];}
  for(const [S0,l] of [[st1,[['boot',4,3.4,'#b3282d'],['boot',13,-3.4,'#1f5f8f'],['boot',13,3.4,'#d08a2a']]],[st2,[['moeras',4,3,'#3f6b4a'],['moeras',10,-3,'#b0632c'],['boot',14,3.4,'#2b5b4c']]],[st3,[['boot',4,3.4,'#1c4f86']]],[st4,[['boot',5,-3.4,'#c98a1a']]]])for(const [a,b,c,k] of l){const q=S0.pt(b,c);zetVast('',a,q[0],q[1],S0.h,k);}
  for(const S0 of [st1,st3]){const q=S0.pt(-9,0);zetVast('','vlieg',q[0],q[1],S0.h,S0===st1?'#1f6f9f':'#b3282d');}
  const bg=(x,z,h,k)=>zetVast('','buggy',x,z,h,k);bg(-496,-820,-1.6,'#4f9a4a');bg(-496,-812,-1.6,'#c9762a');bg(-496,-804,-1.6,'#2f6fa8');bg(st3.begin[0]+14,st3.begin[1]+6,-1,'#4f9a4a');bg(664,80,1.6,'#c9762a');
  PLAATSEN.push({naam:'Garage',x:GARAGE.x,z:GARAGE.z+4},{naam:'Autowinkel',x:BX(5),z:BX(4)+28},{naam:'Boten en vliegtuig',x:st1.begin[0],z:st1.begin[1]},{naam:"Buggy's",x:-490,z:-812},{naam:'Bergtop',x:top[0],z:top[1]},{naam:'Moerasboten',x:st2.begin[0],z:st2.begin[1]},{naam:'Blauwe Meer',x:st3.begin[0],z:st3.begin[1]},{naam:'Skyline',x:0,z:-740},{naam:'Zonnedorp',x:-1216,z:832},{naam:'Noorddorp',x:64,z:-1728});}
// Hier begint het spel: op de Zonnekust, bij de boten en het vliegtuig
const START={x:PLAATSEN[2].x-20,z:PLAATSEN[2].z+3,h:1.2};
zetVast('','race',START.x+2,START.z+9,-PI/2,'#c4161c');zetVast('','buggy',START.x+1,START.z-9,-PI/2,'#d9822b');zetVast('','sport',START.x-9,START.z+9,-PI/2,'#e8b21e');
Object.assign(sp,{x:START.x,z:START.z,h:START.h,y:max(LAND.ZEE,grond(START.x,START.z))});
function vastTik(){for(const v of VAST){if(v.a&&!v.a.kapot&&autos.includes(v.a)){if(v.a===sp.auto)v.weg=true;continue;}if(v.a){v.a=null;v.t=tijd+25;}if(v.t<=tijd&&hypot(v.x-sp.x,v.z-sp.z)>(v.weg?120:0)){v.weg=false;v.a=new Auto(v.s,v.x,v.z,v.h,v.k);v.a.geparkeerd=true;v.a.vast=0;}}
  for(const v of VAST)if(v.weg&&v.a&&v.a!==sp.auto&&hypot(v.a.x-sp.x,v.a.z-sp.z)>260){v.a.weg();v.a=null;v.t=tijd;}}
const plaats=n=>PLAATSEN.find(p=>p.naam===n);
const MISSIES=[
 {naam:'Je eerste auto',geef:100,waar:{x:START.x+4,z:START.z+2},maak:()=>({start(){},tik(){if(sp.auto&&hypot(GARAGE.x-sp.x,GARAGE.z-sp.z)<14&&sp.auto.snel<14)gelukt();},get tekst(){return sp.auto?'Rijd naar <b>Sana Garage</b>.':'Loop naar een auto en druk op <b>Instap</b>.';},get doel(){if(sp.auto)return GARAGE;const a=autos.filter(q=>q.geparkeerd&&!SOORT[q.s].water&&!SOORT[q.s].lucht).sort((p,q)=>hypot(p.x-sp.x,p.z-sp.z)-hypot(q.x-sp.x,q.z-sp.z))[0];return a||null;}})},
 {naam:'Pizza voor iedereen',geef:150,waar:{x:BX(2),z:BX(6)+22},maak:()=>rit({punten:[mid(2,6,3),mid(1,4,0),mid(4,6,1),mid(3,7,1)],tijd:75,erbij:12,halt:true,auto:true,r:7,doe:n=>`Breng pizza <b>${n+1} van 4</b> weg en stop bij het licht.`,bij:()=>kies(['Mmm, lekker heet!','Dank je wel!','Met extra kaas!'])})},
 {naam:'De straatrace',geef:200,waar:{x:BX(5),z:BX(2)+22},maak:()=>rit({punten:[kruis(6,3),kruis(8,3),kruis(8,1),kruis(5,1),kruis(5,0),kruis(2,0),kruis(2,3),kruis(4,3),kruis(6,3)],tijd:48,erbij:6,auto:true,r:11,doe:n=>`Race! Poort <b>${n+1} van 9</b>.`})},
 {naam:'De Slijmbende',geef:250,waar:{x:BX(3),z:BX(4)+22},maak:()=>bende({x:BX(3),z:BX(4),aantal:5,zeg:'De Slijmbende zit in het park. Raak ze met verf!'})},
 {naam:'Taxi, taxi!',geef:300,waar:{x:BX(4)-10,z:BX(3)-22},maak:()=>rit({punten:[mid(5,4,0),mid(7,2,1),mid(6,5,2),mid(3,6,3),mid(2,3,0),mid(4,2,1)],tijd:70,erbij:17,halt:true,auto:true,r:7,doe:n=>n%2?`Breng de klant weg (<b>${(n+1)/2} van 3</b>).`:`Haal klant <b>${n/2+1} van 3</b> op.`,bij:n=>n%2?kies(['Snel, ik ben te laat!','Naar mijn oma graag!','Rustig aan hoor!']):'Klant blij, fooi verdiend!'})},
 {naam:'Raak ze kwijt',geef:350,waar:{x:BX(3)+15,z:BX(3)+22},maak:()=>({start(){hitte=3;roep('👮 Drie sterren!','Schud de politie af');},tik(){if(hitte<1)gelukt();},get tekst(){return 'Ontsnap aan de politie. Blijf uit de buurt tot de sterren weg zijn.';},doel:null})},
 {naam:'De ijscowagen is weg',geef:450,waar:{x:BX(5)+13,z:BX(2)-22},maak:()=>({start(){const w=willekeurigeWeg(50,95)||[4,2,1];const a=this.a=new Auto('ijs',0,0,0,'','dief');opWeg(a,...w);a.leven=170;a.opKapot=()=>{gelukt();};},tik(){if(hypot(this.a.x-sp.x,this.a.z-sp.z)>260)mislukt('De dief is ontsnapt');},get tekst(){return `Een dief heeft de ijscowagen! Ram hem of raak hem met verf: <b>${max(0,Math.ceil(this.a.leven/170*100))}%</b>.`;},get doel(){return this.a;},stop(){if(!this.a.kapot)this.a.weg();}})},
 {naam:'De Slijmbaas',geef:1000,waar:{x:BX(1),z:BX(1)+22},maak:()=>bende({x:BX(1),z:BX(1),aantal:8,baas:32,zeg:'De Slijmbaas zit op het voetbalveld. Versla hem en zijn bende!'})},
 {naam:'Weg uit de stad',geef:600,waar:{x:BX(4)+4,z:BX(4)+22},maak:()=>rit({punten:[{x:-320,z:128},{x:-1088,z:768},{x:-1216,z:832}],auto:true,r:10,doe:n=>n<2?'Rijd de stad uit naar <b>Zonnedorp</b>. Volg de gele lijn.':'Je bent er bijna!'})},
 {naam:'De bootrace',geef:800,waar:{x:plaats('Boten en vliegtuig').x-4,z:plaats('Boten en vliegtuig').z},maak:()=>rit({punten:[-60,-260,-460,-300,-40,230,460,250,70].map((z,i)=>{let x=500;while(LAND.H(x,z)>LAND.ZEE-5)x+=8;return{x:x+[25,45,35,110,130,110,35,60,25][i],z};}),tijd:75,erbij:12,soort:'boot',auto:true,r:15,doe:k=>`Vaar door boei <b>${k+1} van 9</b>.`})},
 {naam:'De berg op',geef:1000,waar:{x:-484,z:-796},maak:()=>rit({punten:[plaats('Bergtop')],tijd:130,soort:'buggy',auto:true,r:14,doe:()=>'Rijd met de buggy naar de <b>top van de Vuurberg</b>.'})},
 {naam:'Boven de wolken',geef:1500,waar:{x:plaats('Boten en vliegtuig').x-4,z:plaats('Boten en vliegtuig').z},maak:()=>rit({punten:[{x:1100,z:-300},{x:300,z:-740},{x:-900,z:-1000},{x:-1230,z:300},{x:0,z:300},{x:1000,z:60}],soort:'vlieg',auto:true,r:70,doe:k=>`Vlieg over plek <b>${k+1} van 6</b>.`})}
];
function klus(){ // na het verhaal: steeds nieuwe klussen
  const n=bew.klussen,rp=()=>{const i=1+floor(random()*(N-1)),j=1+floor(random()*(N-1));return mid(i,j,floor(random()*4));};
  return [{naam:'Pizzaklus',maak:()=>rit({punten:[rp(),rp(),rp()],tijd:60,erbij:18,halt:true,auto:true,doe:k=>`Breng pizza <b>${k+1} van 3</b> weg.`})},{naam:'Bende in de buurt',maak:()=>{const [a,b]=kies([[3,4],[1,5],[1,1],[4,3]]);return bende({x:BX(a)+(a===4?12:0),z:BX(b),aantal:min(9,4+floor(n/3)),zeg:'De Slijmbende is terug!'});}},{naam:'Nachtrace',maak:()=>{let i=4,j=4;const p=[];for(let k=0;k<8;k++){const d=kies([0,1,2,3].filter(q=>magR(i,j,q)));i+=RI[d][0];j+=RI[d][1];if(magR(i,j,d)){i+=RI[d][0];j+=RI[d][1];}p.push(kruis(i,j));}return rit({punten:p,tijd:32,erbij:7,auto:true,r:11,doe:k=>`Race! Poort <b>${k+1} van 8</b>.`});}},{naam:'Verre klus',maak:()=>{const p=kies(PLAATSEN.filter(q=>['Skyline','Zonnedorp','Noorddorp','Blauwe Meer','Moerasboten','Boten en vliegtuig'].includes(q.naam)));return rit({punten:[{x:p.x,z:p.z}],auto:true,halt:true,r:16,doe:()=>`Breng een pakje naar <b>${p.naam}</b>.`});}}][n%4];}
const KLUSPLEK={x:BX(4)+4,z:BX(4)+22};
function missieNu(){return MISSIES[bew.missie]||{...klus(),geef:200+min(300,bew.klussen*20),waar:KLUSPLEK};}
let volg=missieNu(),pauzeM=0;
function startMissie(){M=volg.maak();M.info=volg;M.start();if(volg.naam!=='Raak ze kwijt')roep(volg.naam,'Beloning: € '+volg.geef);G.toon(440,.12,.15,'triangle');setTimeout(()=>G.toon(660,.25,.15,'triangle'),130);}
function eindeM(){const m=M;M=null;if(m.stop)m.stop();pauzeM=3;return m;}
function gelukt(){if(!M)return;const m=eindeM();bew.geld+=m.info.geef;if(bew.missie<MISSIES.length)bew.missie++;else bew.klussen++;bewaar();volg=missieNu();G.feest();for(let i=0;i<60;i++)stof(sp.x+tussen(-3,3),sp.y+4,sp.z+tussen(-3,3),kies(['#ff8a1f','#ffd23f','#37d6a4','#ff4f7b','#2fb4ff']),1.6,6);roep(bew.missie===MISSIES.length&&!bew.klussen?'Jij bent de held van de stad!':'Gelukt! +'+m.info.geef,m.info.naam);}
function mislukt(t){if(!M)return;const m=eindeM();if(t){roep('Mislukt',t);G.toon(300,.5,.15,'triangle',120);}}

// winkels en huizen: loop naar het rondje en druk op de knop
const HUIZEN=[{id:'hrij',naam:'Rijtjeshuis',prijs:450,x:BX(3),z:BX(5)+21.6},{id:'hheer',naam:'Herenhuis',prijs:1500,x:BX(6),z:BX(4)+21.6},{id:'hpent',naam:'Penthouse',prijs:6000,x:BX(4),z:BX(2)+17.6}];
const plekken=[{soort:'eten',naam:"Faro's Pizza",i:'🍕',x:BX(2)-13.4,z:BX(6)+20},{soort:'eten',naam:'IJs van Sana',i:'🍦',x:BX(5)-13.4,z:BX(2)+20},{soort:'eten',naam:'Burgerbar',i:'🍔',x:BX(5)+13.4,z:BX(2)+20},{soort:'kleren',naam:'Kledingwinkel',i:'👕',x:BX(4),z:BX(5)+20},{soort:'blast',naam:'Blasterwinkel',i:'🎨',x:BX(4)+13.4,z:BX(5)+20},{soort:'auto',naam:'Autowinkel',i:'🚗',x:BX(5),z:BX(4)+14},...HUIZEN.map(h=>({soort:'huis',naam:h.naam,i:'🏠',x:h.x,z:h.z,h}))];
{const rg=new THREE.CylinderGeometry(1.25,1.25,.06,28),rm=new THREE.MeshBasicMaterial({color:'#37d6a4',transparent:true,opacity:.75});for(const p of plekken){const m=new THREE.Mesh(rg,rm);m.position.set(p.x,.24,p.z);S.add(m);const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');g.fillStyle='#0b2445';g.beginPath();g.arc(64,64,60,0,7);g.fill();g.font='66px system-ui';g.textAlign='center';g.textBaseline='middle';g.fillText(p.i,64,70);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;p.s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,toneMapped:false}));p.s.scale.setScalar(1.3);p.s.position.set(p.x,3.1,p.z);S.add(p.s);}}
let plekNu=null;function plekTik(){let b=null;for(const p of plekken){const D=hypot(p.x-sp.x,p.z-sp.z);p.s.visible=D<75;p.s.position.y=3.1+sin(tijd*2.5+p.x)*.12;if(!sp.auto&&D<2.3)b=p;}if(b&&b!==plekNu)roep('',b.naam);plekNu=b;}
function plekIn(p){pauze(false);winkelPlek=p;winkel();$('winkel').classList.add('aan');}
function toonzaal(){['stad','sport','bus','race'].forEach((k,i)=>{const w=Object.values(WAGEN).find(q=>q.s===k);const o=new THREE.Group();for(const [g,m] of autoVorm(k,w.k)){const q=new THREE.Mesh(g,m);q.castShadow=true;o.add(q);}o.position.set(BX(5)+[-13,-4.5,4.5,13][i],.45,BX(4)+8);o.rotation.y=.5;S.add(o);doos(o.position.x,o.position.z,3.4,4,2);});}
// de Slijmbuurt: hier wonen de slechteriken, kom je te dichtbij dan schieten ze
const BUURT={x:BX(7),z:BX(6),leeg:0};
function buurtTik(){const D=hypot(BUURT.x-sp.x,BUURT.z-sp.z),l=boeven.filter(b=>b.buurt);if(D>120)l.forEach(b=>b.weg());else if(D<85&&!l.length&&BUURT.leeg<tijd){BUURT.leeg=tijd+70;[[-22,-10],[-22,10],[0,22],[14,-22]].forEach(([a,b])=>new Mens('boef',BUURT.x+a,BUURT.z+b,{buurt:true}));if(D<60)roep('','Pas op: de Slijmbuurt!');}}

// lichtbundel, pijl en sterren om te zoeken
const bundel=new THREE.Mesh(new THREE.CylinderGeometry(2.6,2.6,16,24,1,true),new THREE.MeshBasicMaterial({color:'#ffb21f',transparent:true,opacity:.34,side:THREE.DoubleSide,depthWrite:false}));bundel.scale.y=.07;S.add(bundel);
const pijl=new THREE.Mesh((()=>{const v=new THREE.Shape();v.moveTo(-.34,-.16);v.lineTo(0,.2);v.lineTo(.34,-.16);v.lineTo(.34,.04);v.lineTo(0,.42);v.lineTo(-.34,.04);v.closePath();const g=new THREE.ShapeGeometry(v);g.rotateX(PI/2);return g;})(),new THREE.MeshBasicMaterial({color:'#f2c24a',transparent:true,opacity:.75,side:THREE.DoubleSide,depthWrite:false}));S.add(pijl);
const sterG=(()=>{const s=new THREE.Shape();for(let i=0;i<10;i++){const r=i%2?.35:.8,a=i/10*2*PI;s[i?'lineTo':'moveTo'](sin(a)*r,cos(a)*r);}return new THREE.ExtrudeGeometry(s,{depth:.12,bevelEnabled:true,bevelSize:.03,bevelThickness:.03,bevelSegments:2}).scale(.42,.42,.42);})(),sterM=new THREE.MeshStandardMaterial({color:'#e0b04a',metalness:.9,roughness:.25,emissive:'#7a5410',emissiveIntensity:.5});
const zoek=[[0,0],[7,0],[0,7],[7,7],[1,3],[3,1],[5,5],[6,3],[2,2],[1,6],[5,0],[7,4],[0,5],[4,7],[6,1],[3,4],[1,1],[4,3],[6,6],[2,5]].map(([a,b],i)=>{const o={x:BX(a)+(i%2?21.8:-21.8),z:BX(b)+(i%3-1)*14};if(i===14){o.x=BX(6)-17;o.z=BX(1)-19;}if(i===18){o.x=BX(6)-9;o.z=BX(6)+13;o.y=4.6;}o.m=new THREE.Mesh(sterG,sterM);o.m.position.set(o.x,o.y||1.6,o.z);o.m.visible=!bew.sterren.includes(i);S.add(o.m);return o;});
function missieTik(dt){zoek.forEach((o,i)=>{if(!o.m.visible)return;o.m.rotation.y=tijd*2;if(hypot(o.x-sp.x,o.z-sp.z)<2.6&&abs((o.y||1.6)-sp.y-1.2)<2.6){o.m.visible=false;bew.sterren.push(i);const n=bew.sterren.length;verdien(n===20?1000:50);roep('⭐ '+n+' van 20',n===20?'Alle sterren! +1000 euro':'Ster gevonden, +50');}});
  if(pauzeM>0)pauzeM-=dt;let d=null;if(M){M.tik(dt);if(M)d=M.doel;}else if(pauzeM<=0){d=volg.waar;if(hypot(d.x-sp.x,d.z-sp.z)<3.4&&(!sp.auto||sp.auto.snel<9)){startMissie();d=M&&M.doel;}}
  doelNu=d;routeTik(dt);bundel.visible=!!d;pijl.visible=!!(kaartDoel||d);if(!d&&kaartDoel)d=kaartDoel;if(d){bundel.visible=true;if(kaartDoel)d=kaartDoel;bundel.material.color.set(kaartDoel?'#b06cff':'#ffb21f');pijl.material.color.set(kaartDoel?'#c48bff':'#f2c24a');bundel.position.set(d.x,max(grond(d.x,d.z),LAND.ZEE)+.6,d.z);bundel.scale.x=bundel.scale.z=(kaartDoel?3:M&&M.r?min(M.r,20)/3.4:1)*(1+sin(tijd*4)*.05);pijl.visible=hypot(d.x-sp.x,d.z-sp.z)>9;const w=wijzer(d);{const q=sp.auto?4.2:2.5;pijl.position.set(sp.x+sin(w)*q,0,sp.z+cos(w)*q);pijl.position.y=max(grond(pijl.position.x,pijl.position.z),LAND.ZEE,sp.y>3&&!buiten(sp.x,sp.z)?grond(pijl.position.x,pijl.position.z,sp.y):-9)+.08;if(sp.auto&&sp.auto.vloog)pijl.visible=false;}pijl.rotation.y=w;}}
let doelNu=null,kaartDoel=null,routeNu=null,routeT=0;
// de weg wijzen: een route over de straten naar je doel
function routeTik(dt){const d=kaartDoel||doelNu;if(kaartDoel&&hypot(kaartDoel.x-sp.x,kaartDoel.z-sp.z)<13){roep('Je bent er!',kaartDoel.naam||'');G.feest();kaartDoel=null;routeNu=null;return;}
  routeT-=dt;if(!d||sp.auto&&(SOORT[sp.auto.s].water||sp.auto.vloog)||hypot(d.x-sp.x,d.z-sp.z)<28){routeNu=null;return;}if(routeT>0&&routeNu)return;if(routeT>0&&!routeNu&&routeT<.9)return;routeT=1;routeNu=LAND.route(sp.x,sp.z,d.x,d.z);}
function wijzer(d){let t=d;if(routeNu)for(const p of routeNu)if(hypot(p.x-sp.x,p.z-sp.z)>(p===routeNu[routeNu.length-1]?34:16)){t=p;break;}return Math.atan2(t.x-sp.x,t.z-sp.z);}
let wijkNu='';function wijkTik(){let b='',q=1e9;for(const [n,x,z] of LAND.NAMEN){const d=hypot(x-sp.x,z-sp.z);if(d<q){q=d;b=n;}}if(q>640&&LAND.soort(vakA(sp.x),vakA(sp.z))==='zee')b='OCEAAN';if(b!==wijkNu){if(wijkNu&&roepT<=0)roep('',b[0]+b.slice(1).toLowerCase());wijkNu=b;}}

// ── Verkeer en voetgangers bijhouden ──
function vulStad(){vastTik();for(let i=0;i<22;i++){const d=floor(random()*4);const w=willekeurigeWeg(20,300);if(w){const a=new Auto(i<5?'scooter':kies(['stad','stad','stad','sport','bus','truck','taxi','taxi']),0,0,0,undefined,'rijder');opWeg(a,w[0],w[1],w[2],random());}}
  [[4,4,2,'stad'],[4,4,0,'sport'],[3,3,1,'bus'],[5,2,2,'sport'],[2,6,2,'stad'],[1,1,1,'truck'],[6,6,3,'sport'],[3,4,3,'stad'],[4,3,1,'taxi'],[6,1,2,'stad'],[1,5,2,'bus'],[0,3,1,'race'],[5,6,1,'stad'],[2,2,2,'taxi']].forEach(([a,b,k,s],i)=>{const o=i%2?9:-11,p=[[o,-25.3,PI/2],[25.3,o,0],[o,25.3,-PI/2],[-25.3,o,PI]][k];const c=new Auto(s,BX(a)+p[0],BX(b)+p[1],p[2],s==='race'?'#e5533d':undefined);c.geparkeerd=true;});
  for(let i=0;i<9;i++)opLus(new Auto(kies(['truck','truck','bus','sport','stad','taxi']),0,0,0,undefined,'rijder'),0,900);
  [[4,4,11,23.6,.5],[4,4,-6,23.6,.4],[3,3,23.6,6,2],[4,3,-23.6,-4,1.8],[3,4,6,-23.6,.3],[5,4,23.6,-14,1.7],[2,6,-15,23.6,.5],[5,2,7,-23.6,.4],[4,5,-23.6,9,1.4],[2,1,14,23.6,.6],[6,4,-13,23.6,.4],[1,1,23.6,3,1.8],[6,6,-23.6,14,1.6]].forEach(([a,b,x,z,h])=>{const c=new Auto('scooter',BX(a)+x,BX(b)+z,h);c.geparkeerd=true;});
  toonzaal();for(let i=0;i<20;i++){const a=floor(random()*N),b=floor(random()*N);new Mens('mens',BX(a)+kies([-22,22]),BX(b)+tussen(-20,20));}}
let schoon=0;
// geparkeerde auto's langs de stoep in de nieuwe wijken
function straat(){if(!LAND.stad(vakA(sp.x),vakA(sp.z))&&ring(sp.x,sp.z)>260&&random()<.7)return;if(autos.filter(a=>a.straat).length>=(TEL?6:9))return;for(let t=0;t<6;t++){const a=vakA(sp.x)+floor(random()*5)-2,b=vakA(sp.z)+floor(random()*5)-2;if(!LAND.nieuw(a,b))continue;const o=kies([-14,-7,0,7,14]),k=floor(random()*4),p=[[o,-25.3,PI/2],[25.3,o,0],[o,25.3,-PI/2],[-25.3,o,PI]][k],x=BX(a)+p[0],z=BX(b)+p[1],D=hypot(x-sp.x,z-sp.z);if(D<45||D>150||autos.some(q=>hypot(q.x-x,q.z-z)<6))continue;const c=new Auto(kies(['stad','stad','stad','sport','sport','bus','taxi','scooter','truck']),x,z,p[2]);c.geparkeerd=true;c.straat=true;return;}}
function verversStad(dt){schoon-=dt;if(schoon>0)return;schoon=.5;
  for(const a of [...autos]){const D=hypot(a.x-sp.x,a.z-sp.z);if(a.geparkeerd){a.o.visible=D<360;if(a.straat&&D>170&&a!==sp.auto)a.weg();continue;}if(a===sp.auto||a.eigen)continue;if(a.ai==='rijder'&&a.lus){if(D>190&&max(abs(sp.x),abs(sp.z))>200)opLus(a,85,165);continue;}a.o.visible=D<420;if(a.ai==='rijder'&&D>150){const w=willekeurigeWeg(85,145);if(w){opWeg(a,...w,random());a.wacht=0;a.stil=0;a.leven=SOORT[a.s].leven;}else if(D>400)a.weg();}else if(a.ai==='agent'&&D>190)a.weg();else if(!a.ai&&D>90&&a.los)a.weg();}
  if(ring(sp.x,sp.z)<800&&autos.filter(a=>a.ai==='rijder'&&a.lus).length<9){const a=new Auto(kies(['truck','truck','bus','sport','stad','taxi']),0,0,0,undefined,'rijder');if(!opLus(a,90,900))a.weg();}
  buurtTik();if(autos.filter(a=>a.ai==='rijder'&&!a.lus).length<20){const w=willekeurigeWeg(85,150);if(w)opWeg(new Auto(kies(['stad','stad','sport','bus','taxi','truck','scooter','scooter']),0,0,0,undefined,'rijder'),...w);}
  for(const m of [...mensen])if(hypot(m.x-sp.x,m.z-sp.z)>95)m.weg();
  if(mensen.length<20){for(let t=0;t<8;t++){const a=Math.round(sp.x/P+3.5)+floor(random()*5)-2,b=Math.round(sp.z/P+3.5)+floor(random()*5)-2;if(!LAND.stad(a,b))continue;const x=BX(a)+kies([-22,22]),z=BX(b)+tussen(-20,20),D=hypot(x-sp.x,z-sp.z);if(D>35&&D<90){new Mens('mens',x,z);break;}}}
  straat();vastTik();wijkTik();}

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
const ballonnen=[];function praat(o,t){if(hypot(o.x-sp.x,o.z-sp.z)>28||ballonnen.length>3)return;const c=document.createElement('canvas');c.width=512;c.height=96;const g=c.getContext('2d');g.font='800 40px system-ui,sans-serif';const b=min(500,g.measureText(t).width+44);g.fillStyle='#0d0e11cc';g.beginPath();g.roundRect?g.roundRect(256-b/2,8,b,72,12):g.rect(256-b/2,8,b,72);g.fill();g.fillStyle='#f3f1ea';g.textAlign='center';g.textBaseline='middle';g.fillText(t,256,46);const x=new THREE.CanvasTexture(c);x.colorSpace=THREE.SRGBColorSpace;const s=new THREE.Sprite(new THREE.SpriteMaterial({map:x,depthTest:false,fog:false}));s.scale.set(3.4,.64,1);S.add(s);ballonnen.push({s,o,t:2});}
const eilandK=LAND.tekenKaart();
const KS=2,kaart=document.createElement('canvas');kaart.width=kaart.height=2*WB*KS;(()=>{const g=kaart.getContext('2d'),q=v=>(v+WB)*KS;g.fillStyle='#6d6552';g.fillRect(0,0,2*WB*KS,2*WB*KS);g.fillStyle='#a7a296';g.fillRect(q(-302),q(-302),604*KS,604*KS);g.fillStyle='#3a4536';g.fillRect(q(-278),q(-278),556*KS,556*KS);g.fillStyle='#8b8f94';for(let i=0;i<=N;i+=2){g.fillRect(q(X(i)-8),q(-280),16*KS,560*KS);g.fillRect(q(-280),q(X(i)-8),560*KS,16*KS);}g.fillStyle='#8b8f94';g.fillRect(q(-264),q(-264),528*KS,528*KS);const kl={'3,3':'#34507a','4,4':'#5c4a36','1,1':'#3f5638','4,3':'#55503f','3,4':'#3f5638','6,1':'#3f5638','2,1':'#3f5638','1,5':'#3f5638','6,6':'#44484e','0,3':'#44484e'};
  for(let a=0;a<N;a++)for(let b=0;b<N;b++){g.fillStyle=kl[a+','+b]||'#33373c';g.fillRect(q(BX(a)-24),q(BX(b)-24),96,96);g.fillStyle='#4a4f56';for(const d of dozen[b*N+a])if(d.x1-d.x0>4)g.fillRect(q(d.x0),q(d.z0),(d.x1-d.x0)*KS,(d.z1-d.z0)*KS);}
  g.fillStyle='#d8d2c4';for(const b of bruggen)g.fillRect(q(b.x0),q(b.z0),(b.x1-b.x0)*KS,(b.z1-b.z0)*KS);
  g.font='800 21px system-ui';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#e8e6e0';for(const [a,b,t] of [[3,3,'POLITIE'],[4,4,'GARAGE'],[1,1,'VELD'],[2,1,'WATERVAL'],[6,1,'MOLEN'],[3,4,'PARK'],[4,3,'PLEIN']])g.fillText(t,q(BX(a)),q(BX(b)));})();
function stip(g,x,y,r,k){g.fillStyle='#0c0d10';g.beginPath();g.arc(x,y,r+2,0,7);g.fill();g.fillStyle=k;g.beginPath();g.arc(x,y,r,0,7);g.fill();}
const inRect=(g,k,ox,oz)=>g.drawImage(kaart,(WB-320)*KS,(WB-320)*KS,640*KS,640*KS,(-320-ox)*k,(-320-oz)*k,640*k,640*k);
function lijnRoute(g,k,ox,oz,br){if(!routeNu)return;g.strokeStyle=kaartDoel?'#b06cff':'#ffb21f';g.lineWidth=br;g.lineJoin=g.lineCap='round';g.beginPath();routeNu.forEach((p,i)=>g[i?'lineTo':'moveTo']((p.x-ox)*k,(p.z-oz)*k));g.stroke();}
function tekenMini(){const g=$('mini').getContext('2d'),R0=112,ver=sp.auto&&sp.auto.vloog,s=ver?.3:sp.auto?.68:.85,E=1/LAND.KM*KS;g.save();g.fillStyle='#1a4459';g.fillRect(0,0,224,224);g.translate(R0,R0);g.rotate(camY+PI);g.scale(s,s);
  g.drawImage(eilandK,(LAND.X(LAND.A0)-sp.x)*KS,(LAND.X(LAND.B0)-sp.z)*KS,eilandK.width*E,eilandK.height*E);
  if(!ver&&ring(sp.x,sp.z)>200){const a0=vakA(sp.x),b0=vakA(sp.z);for(let a=a0-2;a<=a0+2;a++)for(let b=b0-2;b<=b0+2;b++){const c=LAND.cel.get(a*1000+b);if(!LAND.nieuw(a,b))continue;const x=(X(a)-sp.x)*KS,z=(X(b)-sp.z)*KS;g.fillStyle='#8b8f94';g.fillRect(x,z,128.5,128.5);g.fillStyle=/park\d/.test(LAND.soort(a,b))?'#3f5638':'#33373c';g.fillRect(x+16,z+16,96,96);if(c){g.fillStyle='#4a4f56';for(const d of c.d)if(d.x1-d.x0>3&&d.z1-d.z0>3)g.fillRect((d.x0-sp.x)*KS,(d.z0-sp.z)*KS,(d.x1-d.x0)*KS,(d.z1-d.z0)*KS);}}}
  if(ring(sp.x,sp.z)<560||ver)inRect(g,KS,sp.x,sp.z);lijnRoute(g,KS,sp.x,sp.z,9/s*.85);for(const v of VAST)if(v.a&&v.a!==sp.auto&&hypot(v.a.x-sp.x,v.a.z-sp.z)<(ver?400:110))stip(g,(v.a.x-sp.x)*KS,(v.a.z-sp.z)*KS,7/s*.85,'#5cc8ff');
  const pt=(o,r,k)=>stip(g,(o.x-sp.x)*KS,(o.z-sp.z)*KS,r,k);for(const a of autos)if(a.ai==='agent')pt(a,9,floor(tijd*4)%2?'#2f7bff':'#ff3b30');for(const b of boeven)if(!b.klaar)pt(b,7,'#a35be0');zoek.forEach(o=>{if(o.m.visible&&hypot(o.x-sp.x,o.z-sp.z)<65)pt(o,5,'#ffe45c');});for(const a of autos)if(a.eigen&&a!==sp.auto)pt(a,8,'#37d6a4');for(const q of plekken)if(hypot(q.x-sp.x,q.z-sp.z)<65)pt(q,6,'#37d6a4');
  for(const [doelN,kl] of [[doelNu,'#ffb21f'],[kaartDoel,'#b06cff']])if(doelN){let dx=(doelN.x-sp.x)*KS,dz=(doelN.z-sp.z)*KS;const l=max(abs(dx),abs(dz)),mx=(R0-20)/s;if(l>mx){dx*=mx/l;dz*=mx/l;}stip(g,dx,dz,11/s*.85,kl);}g.restore();g.save();g.translate(R0,R0);g.rotate(-(sp.h-camY));g.fillStyle='#fff';g.strokeStyle='#0b2445';g.lineWidth=4;g.beginPath();g.moveTo(0,-15);g.lineTo(11,12);g.lineTo(0,6);g.lineTo(-11,12);g.closePath();g.stroke();g.fill();g.restore();}
// grote kaart: slepen, inzoomen en een plek kiezen
const KV={x:0,z:0,s:.3,min:1056/(LAND.NB*P),sleep:new Map()};
function kaartRand(){const h=528/KV.s,x0=LAND.X(LAND.A0),x1=LAND.X(LAND.A0+LAND.NA),z0=LAND.X(LAND.B0),z1=LAND.X(LAND.B0+LAND.NB);KV.s=klem(KV.s,KV.min,2.4);KV.x=x1-x0<2*h?(x0+x1)/2:klem(KV.x,x0+h,x1-h);KV.z=z1-z0<2*h?(z0+z1)/2:klem(KV.z,z0+h,z1-h);}
function tekenGroot(){kaartRand();const c=$('kaartGroot'),g=c.getContext('2d'),k=KV.s,ox=KV.x-528/k,oz=KV.z-528/k,q=(x,z)=>[(x-ox)*k,(z-oz)*k];g.fillStyle='#184460';g.fillRect(0,0,1056,1056);g.imageSmoothingEnabled=true;g.drawImage(eilandK,...q(LAND.X(LAND.A0),LAND.X(LAND.B0)),eilandK.width/LAND.KM*k,eilandK.height/LAND.KM*k);inRect(g,k,ox,oz);lijnRoute(g,k,ox,oz,9);
  g.textAlign='center';g.textBaseline='middle';const schrijf=(t,x,y,f,kl='#f3f1ea')=>{g.font=f;g.lineWidth=6;g.lineJoin='round';g.strokeStyle='#0c0d10cc';g.strokeText(t,x,y);g.fillStyle=kl;g.fillText(t,x,y);};
  for(const p of PLAATSEN){const [x,y]=q(p.x,p.z);stip(g,x,y,9,'#5cc8ff');if(k>.5)schrijf(p.naam,x,y-26,'700 24px system-ui');}if(k>.8)for(const p of plekken){const [x,y]=q(p.x,p.z);stip(g,x,y,10,'#6fbf73');if(k>1.1)schrijf(p.naam,x,y-26,'600 22px system-ui');}
  if(k<1.2)for(const [n,x,z] of LAND.NAMEN)schrijf(n,...q(x,z+(k<.5?0:60)),'italic 800 '+(k<.35?25:30)+'px system-ui','#ffffff');for(const a of autos)if(a.eigen){const [x,y]=q(a.x,a.z);stip(g,x,y,11,'#6fbf73');}
  if(doelNu){const [x,y]=q(doelNu.x,doelNu.z);stip(g,x,y,14,'#ffb21f');}if(kaartDoel){const [x,y]=q(kaartDoel.x,kaartDoel.z);g.fillStyle='#b06cff';g.strokeStyle='#fff';g.lineWidth=4;g.beginPath();g.moveTo(x,y);g.bezierCurveTo(x-34,y-34,x-22,y-64,x,y-64);g.bezierCurveTo(x+22,y-64,x+34,y-34,x,y);g.fill();g.stroke();g.fillStyle='#fff';g.beginPath();g.arc(x,y-42,8,0,7);g.fill();}
  const [x,y]=q(sp.x,sp.z);g.save();g.translate(x,y);g.rotate(PI-sp.h);g.fillStyle='#fff';g.strokeStyle='#0c0d10';g.lineWidth=5;g.beginPath();g.moveTo(0,-20);g.lineTo(15,16);g.lineTo(0,8);g.lineTo(-15,16);g.closePath();g.stroke();g.fill();g.restore();
  let l=0;if(routeNu)routeNu.forEach((p,i)=>{const o=i?routeNu[i-1]:sp;l+=hypot(p.x-o.x,p.z-o.z);});$('kaartTekst').textContent=kaartDoel?'Naar '+(kaartDoel.naam||'jouw plek')+(l?': '+(l<1000?Math.round(l/10)*10+' m':(l/1000).toFixed(1).replace('.',',')+' km')+' rijden':''):'Tik op de kaart waar je naartoe wilt.';$('kaartWis').disabled=!kaartDoel;$('kaartDicht').textContent=kaartDoel?'Ga!':'Verder spelen';
  document.querySelectorAll('#plaatsen button').forEach(b=>b.classList.toggle('op',!!kaartDoel&&kaartDoel.naam===b.textContent));}
function kiesDoel(x,z,naam){if(!naam){let q=34/KV.s;for(const p of [...PLAATSEN,...plekken]){const d=hypot(p.x-x,p.z-z);if(d<q){q=d;x=p.x;z=p.z;naam=p.naam;}}}kaartDoel={x:klem(x,LAND.grens.x0+20,LAND.grens.x1-20),z:klem(z,LAND.grens.z0+20,LAND.grens.z1-20),naam};routeNu=hypot(x-sp.x,z-sp.z)>60?LAND.route(sp.x,sp.z,kaartDoel.x,kaartDoel.z):null;routeT=1;G.toon(700,.08,.12,'triangle',980);tekenGroot();}
function grootKaart(){pauze(false);if(!$('plaatsen').children.length)for(const p of PLAATSEN){const b=document.createElement('button');b.textContent=p.naam;b.onclick=()=>{KV.x=(p.x+sp.x)/2;KV.z=(p.z+sp.z)/2;KV.s=min(1,420/max(260,abs(p.x-sp.x),abs(p.z-sp.z)));kiesDoel(p.x,p.z,p.naam);};$('plaatsen').append(b);}KV.x=sp.x;KV.z=sp.z;KV.s=KV.min;tekenGroot();$('kaartLaag').classList.add('aan');}
{const c=$('kaartGroot'),punt=e=>{const b=c.getBoundingClientRect();return[(e.clientX-b.left)*1056/b.width,(e.clientY-b.top)*1056/b.height];},zoom=(f,x=528,y=528)=>{const wx=KV.x+(x-528)/KV.s,wz=KV.z+(y-528)/KV.s;KV.s=klem(KV.s*f,KV.min,2.4);KV.x=wx-(x-528)/KV.s;KV.z=wz-(y-528)/KV.s;tekenGroot();};let weg=0;
  c.addEventListener('pointerdown',e=>{try{c.setPointerCapture(e.pointerId);}catch(_){}if(!KV.sleep.size)weg=0;KV.sleep.set(e.pointerId,punt(e));});
  c.addEventListener('pointermove',e=>{const o=KV.sleep.get(e.pointerId);if(!o)return;const n=punt(e);if(KV.sleep.size===2){const a=[...KV.sleep.entries()].find(q=>q[0]!==e.pointerId)[1],f=hypot(n[0]-a[0],n[1]-a[1])/max(20,hypot(o[0]-a[0],o[1]-a[1]));weg=99;KV.sleep.set(e.pointerId,n);zoom(f,(n[0]+a[0])/2,(n[1]+a[1])/2);return;}weg+=hypot(n[0]-o[0],n[1]-o[1]);KV.sleep.set(e.pointerId,n);if(weg>14){KV.x-=(n[0]-o[0])/KV.s;KV.z-=(n[1]-o[1])/KV.s;tekenGroot();}});
  c.addEventListener('pointerup',e=>{const n=punt(e);if(KV.sleep.size===1&&KV.sleep.has(e.pointerId)&&weg<=14)kiesDoel(KV.x+(n[0]-528)/KV.s,KV.z+(n[1]-528)/KV.s);KV.sleep.delete(e.pointerId);});c.addEventListener('pointercancel',e=>KV.sleep.delete(e.pointerId));
  c.addEventListener('wheel',e=>{e.preventDefault();const n=punt(e);zoom(e.deltaY<0?1.2:1/1.2,...n);},{passive:false});$('kaartPlus').onclick=()=>zoom(1.5);$('kaartMin').onclick=()=>zoom(1/1.5);$('kaartWis').onclick=()=>{kaartDoel=null;routeNu=null;tekenGroot();};}
$('kaartDicht').onclick=()=>{$('kaartLaag').classList.remove('aan');speel();};$('mini').onclick=grootKaart;
let oud={};function zetT(id,v,html){if(oud[id]!==v){oud[id]=v;$(id)[html?'innerHTML':'textContent']=v;}}
function hud(dt){zetT('geld','€ '+bew.geld);const n=ster();zetT('sterren',n?ic('ster').repeat(n):'',true);$('sterren').classList.toggle('knip',n>0&&kwijt>1);$('leven').firstChild.style.width=max(0,sp.auto?sp.auto.leven/SOORT[sp.auto.s].leven*100:sp.leven)+'%';$('leven').firstChild.style.background=(sp.auto?sp.auto.leven/SOORT[sp.auto.s].leven:sp.leven/100)<.35?'#ff5a4d':'';
  $('pak').style.display=pak>.02?'block':'none';$('pak').firstChild.style.width=pak*100+'%';
  let t='';if(M)t=M.tekst+(M.t!==undefined?' <b>'+max(0,Math.ceil(M.t))+'</b>':'');else if(pauzeM<=0)t='Volgende missie: <b>'+volg.naam+'</b>. Ga naar de gele cirkel.';const afst=o=>{const d=hypot(o.x-sp.x,o.z-sp.z);return d<1000?Math.round(d)+' m':(d/1000).toFixed(1).replace('.',',')+' km';};if(kaartDoel)t='Route naar <b>'+(kaartDoel.naam||'jouw plek')+'</b>. '+afst(kaartDoel);else if(doelNu&&t)t+=' '+afst(doelNu);if(sp.auto&&sp.auto.vloog)t+=' Hoogte '+Math.round(sp.y-max(0,grond(sp.x,sp.z)))+' m';zetT('doelTekst',t,true);$('doel').style.visibility=t?'visible':'hidden';
  const a=!sp.auto&&dichtsteAuto();zetT('kAuto',sp.auto?ic('stap')+'<small>Uitstap</small>':plekNu?ic('deur')+'<small>Binnen</small>':ic('auto')+'<small>Instap</small>',true);$('kAuto').classList.toggle('kan',!!a||!!plekNu&&!sp.auto);zetT('kSpring',sp.auto?ic('slip')+'<small>Rem</small>':ic('spring')+'<small>Spring</small>',true);zetT('kSchiet',ic(sp.wapen==='bom'?'bom':'richt')+'<small>Schiet</small>',true);
  $('snel').style.display=sp.auto?'block':'none';if(sp.auto)zetT('snel',Math.round((sp.auto.snel||0)*3.6)+' km/u'+(sp.auto.brand?'<small>IN BRAND</small>':sp.auto.leven<SOORT[sp.auto.s].leven*.97?'<small>Schade '+Math.round(100-sp.auto.leven/SOORT[sp.auto.s].leven*100)+'%</small>':''),true);if(roepT>0){roepT-=dt;if(roepT<=0)$('roep').style.opacity=0;}
  for(let i=ballonnen.length-1;i>=0;i--){const b=ballonnen[i];b.t-=dt;b.s.position.set(b.o.x,(b.o.y||0)+2.5,b.o.z);if(b.t<=0){S.remove(b.s);b.s.material.map.dispose();b.s.material.dispose();ballonnen.splice(i,1);}}}
function menuTekst(){$('menuTekst').textContent=bew.missie<MISSIES.length?`Missie ${bew.missie+1} van ${MISSIES.length}: ${MISSIES[bew.missie].naam}`:`Alle missies klaar! ${bew.klussen} klussen gedaan.`;$('menuTekst').append(` · ${bew.sterren.length} van 20 sterren · € ${bew.geld}`);$('kStart').textContent=begonnen?'Verder spelen':'Spelen';$('kMuziek').textContent=bew.muziek?'Muziek aan':'Muziek uit';$('kGeluid').textContent=bew.geluid?'Geluid aan':'Geluid uit';}
let begonnen=false;
// Eerst een vlucht over het hele eiland; tikken of een toets slaat hem over
let vlucht=-1;const VLT=15,VLP=[[1150,70,420],[820,150,-80],[380,250,-330],[210,270,-900],[-330,380,-1250],[-560,330,-420],[60,190,520],[560,60,240]],VLK=[[640,40,60],[60,60,-300],[0,60,-760],[-700,130,-1080],[-980,180,-1050],[-120,20,-200],[260,20,60],[660,2,72]],VLN=['Zonnekust','Centrum','Skyline','Vuurberg','Vuurberg','Palmwijk','Industrie','Zonnekust'],vlA=new THREE.CatmullRomCurve3(VLP.map(q=>new THREE.Vector3(...q))),vlB=new THREE.CatmullRomCurve3(VLK.map(q=>new THREE.Vector3(...q)));let vlN='';
function welkom(){roep('Welkom op het eiland!','Loop naar de gele cirkel');}
function vluchtKlaar(){if(vlucht<0)return;vlucht=-1;vlN='';document.body.classList.remove('vlucht');bezig=true;welkom();}
function vluchtTik(dt){vlucht+=dt/VLT;if(vlucht>=1){vluchtKlaar();return;}const t=vlucht,n=VLN[min(7,Math.round(t*7))];vlA.getPoint(t,cam.position);vlB.getPoint(t,kijkP);cam.lookAt(kijkP);lucht.position.copy(cam.position);if(n!==vlN){vlN=n;$('vluchtNaam').textContent=n;}}
addEventListener('pointerdown',()=>{if(vlucht>.02)vluchtKlaar();});addEventListener('keydown',()=>{if(vlucht>.02)vluchtKlaar();});
function speel(){padSchoon();G.start();$('menu').classList.remove('aan');$('hud').classList.add('aan');if(!begonnen){camY=START.h;camVrij=9;begonnen=true;if(location.hash!=='#test'){vlucht=0;document.body.classList.add('vlucht');bezig=false;return;}welkom();}bezig=true;doek.focus&&doek.focus();}
function pauze(menu=true){bezig=false;losAlles();wielDicht();G.motor(0,0);if(menu){menuTekst();$('menu').classList.add('aan');}}
$('kStart').onclick=speel;$('kPauze').onclick=()=>pauze();$('kBel').onclick=belAuto;
$('kMuziek').onclick=()=>{bew.muziek=!bew.muziek;bewaar();G.start();menuTekst();};$('kGeluid').onclick=()=>{bew.geluid=!bew.geluid;G.start();if(ac)uit.gain.value=bew.geluid?.8:0;bewaar();menuTekst();};
let winkelPlek=null;
const ETEN=[['Pizza','🍕',12,60],['Hamburger','🍔',9,45],['Friet','🍟',5,30],['IJsje','🍦',3,20],['Broodje gezond','🥪',7,40],['Water','💧',2,10]];
function winkel(){const p=winkelPlek||{soort:'blast',naam:'Blasters',i:'🎨'};$('winkelKop').textContent=p.i+' '+p.naam;$('winkelGeld').textContent='Je hebt € '+bew.geld+(p.soort==='eten'?'. Leven: '+Math.round(sp.leven)+' van 100.':'.')+(winkelPlek?'':' Kleren, eten, auto\'s en huizen koop je in de stad. Kijk op de kaart.');const w=$('waren');w.textContent='';
  const vak1=(i,naam,info,knopT,uit,doe)=>{const d=document.createElement('div');d.className='waar';const s=document.createElement('span'),b=document.createElement('b'),k2=document.createElement('small'),k=document.createElement('button');s.textContent=i;b.textContent=naam;k2.textContent=info;k.textContent=knopT;k.disabled=uit;k.onclick=()=>{const n=[...w.querySelectorAll('button')].indexOf(k);doe();bewaar();winkel();const l=w.querySelectorAll('button');if(l[n]&&!l[n].disabled)l[n].focus();};d.append(s,b,k2,k);w.append(d);};
  const rij=(id,o,info,aan,doe)=>{const heb=bew.heb[id];vak1(o.i,o.naam,info,aan?'Gekozen':heb?'Kies':'€ '+o.prijs,aan||(!heb&&bew.geld<o.prijs),()=>{if(!heb){bew.geld-=o.prijs;bew.heb[id]=1;G.feest();}doe();});},L=bew.look[bew.wie];
  const kleren=alleenEigen=>{for(const id in SHIRT)if(!alleenEigen||bew.heb[id])rij(id,SHIRT[id],'Voor '+FIG[bew.wie].naam,L.shirt===id,()=>{L.shirt=id;kleedNu();});for(const id in PET)if(!alleenEigen||bew.heb[id])rij(id,PET[id],'Voor '+FIG[bew.wie].naam,L.pet===id,()=>{L.pet=id;kleedNu();});};
  if(p.soort==='blast')for(const id in BLAST)rij(id,BLAST[id],BLAST[id].info,sp.wapen===id,()=>{sp.wapen=id;kleedNu();});
  if(p.soort==='kleren')kleren(false);
  if(p.soort==='auto')for(const id in WAGEN)rij(id,WAGEN[id],'Bel hem met 📱',bew.auto===id,()=>{bew.auto=id;});
  if(p.soort==='eten')for(const [n,i,pr,l] of ETEN)vak1(i,n,'+'+l+' leven','€ '+pr,bew.geld<pr||sp.leven>=100,()=>{bew.geld-=pr;sp.leven=min(100,sp.leven+l);G.munt();});
  if(p.soort==='huis'){const h=p.h;if(!bew.heb[h.id])vak1('🏠',h.naam,'Slapen, omkleden en hier beginnen','€ '+h.prijs,bew.geld<h.prijs,()=>{bew.geld-=h.prijs;bew.heb[h.id]=1;bew.huis=h.id;G.feest();});else{vak1('🛏️','Slapen','Leven vol, politie weg','Slaap',false,()=>{sp.leven=100;hitte=0;klok=.04;$('winkel').classList.remove('aan');speel();roep('Goedemorgen!','');});vak1('🏠','Mijn thuis','Hier begin je opnieuw',bew.huis===h.id?'Gekozen':'Kies',bew.huis===h.id,()=>{bew.huis=h.id;});kleren(true);}}}
function wisselFig(){bew.wie=bew.wie==='ryan'?'lina':'ryan';bewaar();kleedNu();roep(FIG[bew.wie].naam,'Je speelt nu met '+FIG[bew.wie].naam);G.toon(500,.12,.15,'triangle',800);}
$('kFig').innerHTML=ic('mens');$('kBel').innerHTML=ic('tel');$('kPauze').innerHTML=ic('pauze');$('kWissel').innerHTML=ic('wissel');$('kFig').onclick=()=>{if(bezig)wisselFig();};
function kleedNu(){kleedAan();if(!sp.auto){pop.o.position.set(sp.x,sp.y,sp.z);pop.o.rotation.y=sp.h;}}
$('kWinkel').onclick=()=>{winkelPlek=null;winkel();$('menu').classList.remove('aan');$('winkel').classList.add('aan');};$('winkelDicht').onclick=()=>{$('winkel').classList.remove('aan');if(winkelPlek){const nieuw=winkelPlek.soort==='auto'&&eigen()&&!autos.some(a=>a.eigen&&a.wg===bew.auto);speel();if(nieuw)belAuto();return;}menuTekst();$('menu').classList.add('aan');};

// ── Slot met code ──
let getypt='';function slotTik(k){if(k==='⌫')getypt=getypt.slice(0,-1);else if(getypt.length<4)getypt+=k;$('slotFout').textContent='';[...$('stippen').children].forEach((s,i)=>s.classList.toggle('vol',i<getypt.length));
  if(getypt.length===4){if(getypt===CODE){$('slot').classList.remove('aan');G.start();menuTekst();$('menu').classList.add('aan');$('kStart').focus({preventScroll:true});}else{$('slotFout').textContent='Verkeerde code. Probeer het nog eens.';getypt='';setTimeout(()=>[...$('stippen').children].forEach(s=>s.classList.remove('vol')),250);}}}
for(const k of ['1','2','3','4','5','6','7','8','9','','0','⌫']){const b=document.createElement(k?'button':'span');if(k){b.textContent=k;if(k==='⌫')b.setAttribute('aria-label','Wissen');b.onclick=()=>slotTik(k);}$('toetsen').append(b);}

// ── Besturen ──
let wielAan=false,wielN=0;const wielLijst=()=>Object.keys(BLAST).filter(k=>bew.heb[k]);
function wissel(){if(wielAan)return wielDicht();const l=wielLijst();wielN=max(0,l.indexOf(sp.wapen));wielAan=true;tekenWiel();$('wiel').style.display='flex';}
function tekenWiel(){const w=$('wiel');w.textContent='';wielLijst().forEach((k,i)=>{const b=document.createElement('button'),s=document.createElement('small');b.textContent=BLAST[k].i;s.textContent=BLAST[k].naam;b.append(s);if(i===wielN)b.className='op';b.onclick=()=>{wielN=i;wielKies();};w.append(b);});}
function wielStap(d){const n=wielLijst().length;wielN=(wielN+d+n)%n;tekenWiel();G.toon(600,.04,.08,'square');}
function wielDicht(){wielAan=false;$('wiel').style.display='none';}
function wielKies(){sp.wapen=wielLijst()[wielN];kleedNu();wielDicht();roep('',BLAST[sp.wapen].naam);sp.wacht=.3;}
const autoKnop=()=>{if(!bezig)return;if(sp.auto){if((sp.auto.snel||0)>14&&!sp.auto.vloog)return roep('','Rem eerst een beetje');stapUit();}else if(plekNu)plekIn(plekNu);else stapIn();};
addEventListener('keydown',e=>{if($('slot').classList.contains('aan')){if(/^\d$/.test(e.key))slotTik(e.key);if(e.key==='Backspace')slotTik('⌫');return;}
  const k=e.key.toLowerCase();if(bezig&&[' ','arrowup','arrowdown','arrowleft','arrowright'].includes(k))e.preventDefault();if(k==='escape'){if(bezig)pauze();return;}if(!bezig){if(k==='m'&&$('kaartLaag').classList.contains('aan'))$('kaartDicht').click();return;}
  document.body.classList.add('muis');if(!e.repeat){if(k==='e'||k==='enter'){if(wielAan)wielKies();else autoKnop();}if(k==='q')wissel();if(k==='c')wisselFig();if(wielAan&&k==='arrowright')wielStap(1);if(wielAan&&k==='arrowleft')wielStap(-1);if(k==='m')grootKaart();if(k==='h')G.toeter(.4);if(k===' ')inv.spring=true;}toets[k]=true;});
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
const pad={x:0,y:0,schiet:false,gas:0,rem:0,hand:false,oud:[],wacht:0};
function padSchoon(){pad.oud=pad.oud.map(()=>true);}
const lagen=()=>['af','winkel','kaartLaag','menu','slot'].map($).find(l=>l.classList.contains('aan'));
function padTik(dt){let g=null;try{g=[...navigator.getGamepads()].find(q=>q&&q.connected);}catch(e){}
  if(!g){if(pad.er){pad.er=false;Object.assign(pad,{x:0,y:0,schiet:false,gas:0,rem:0,hand:false,oud:[]});if(bezig)pauze();}return;}
  if(!pad.er){pad.er=true;document.body.classList.add('muis','pad');roep('🎮 Controller gevonden','ZR = schieten, L = wapens');}
  const w=i=>g.buttons[i]?g.buttons[i].value||(g.buttons[i].pressed?1:0):0,nu=g.buttons.map((b,i)=>w(i)>.4),net=i=>!!nu[i]&&!pad.oud[i],dz=v=>abs(v||0)<.16?0:(v-sign(v)*.16)/.84,x=dz(g.axes[0]),y=-dz(g.axes[1]);
  const as=abs(x)>.6||abs(y)>.6;pad.wacht-=dt;const stapje=as&&pad.wacht<=0;if(as&&stapje)pad.wacht=.26;if(!as)pad.wacht=0;
  const re=net(15)||stapje&&x>.6,li=net(14)||stapje&&x<-.6,om=net(12)||stapje&&y>.6,nr=net(13)||stapje&&y<-.6;
  const laag=lagen();
  if(laag){pad.schiet=false;pad.x=pad.y=pad.gas=pad.rem=0;pad.hand=false;const k=[...laag.querySelectorAll('button')].filter(b=>!b.disabled&&b.offsetParent);let f=k.indexOf(document.activeElement);
    if(re||li||om||nr){if(f<0)f=0;else{const a=k[f].getBoundingClientRect(),cx=a.left+a.width/2,cy=a.top+a.height/2;let b=-1,bs=1e9;k.forEach((q,i)=>{if(i===f)return;const c=q.getBoundingClientRect(),dx=c.left+c.width/2-cx,dy=c.top+c.height/2-cy,v=re?dx:li?-dx:nr?dy:-dy,z=re||li?abs(dy):abs(dx);if(v<4)return;const sc=v+z*2.5;if(sc<bs){bs=sc;b=i;}});if(b>=0)f=b;}k[f].focus();k[f].scrollIntoView({block:'nearest'});}
    else if(net(0)||net(1)||net(9)&&laag.id==='menu'){const b=net(9)?$('kStart'):f>=0?k[f]:laag.id==='slot'?null:k.find(q=>q.classList.contains('groot'));if(b)b.click();}}
  else if(bezig){
    if(wielAan){pad.x=pad.y=pad.gas=pad.rem=0;pad.schiet=false;if(re||om)wielStap(1);if(li||nr)wielStap(-1);if(net(0)||net(1)||w(7)>.4&&!pad.oud[7])wielKies();else if(net(4))wielDicht();}
    else{pad.x=x;pad.y=y;pad.schiet=w(7)>.35&&!pad.blok;if(net(4))wissel();if(net(3)||net(2))autoKnop();if(net(12))wisselFig();if(net(13))belAuto();if(net(8))grootKaart();if(net(9))pauze();
      if(sp.auto){pad.gas=w(0);pad.rem=w(6);pad.hand=w(1)>.4||w(5)>.4;}else{pad.gas=pad.rem=0;pad.hand=false;if(net(0)||net(1))inv.spring=true;}
      const cx=dz(g.axes[2]),cy=dz(g.axes[3]);if(cx||cy){camY-=cx*2.7*dt;camP=klem(camP+cy*1.6*dt,.02,1.1);camVrij=0;}}}
  pad.blok=w(7)>.35&&(!bezig||wielAan||pad.blok);pad.oud=nu;}
function lees(){const t=(a,b)=>(toets[a]||toets[b]?1:0);let x=stX+pad.x+(wielAan?0:t('d','arrowright')-t('a','arrowleft')),y=stY+pad.y+t('w','arrowup')-t('s','arrowdown');const l=hypot(x,y);if(l>1&&!sp.auto){x/=l;y/=l;}
  if(sp.auto&&stok&&sp.auto.s==='vlieg'){if(abs(stX)<.12)x=0;y=sp.auto.vloog?(abs(stY)<.25?0:stY):max(stY,abs(stX)>.35?.6:stY);}else if(sp.auto&&stok){ // duim opzij = sturen, maar wel gas houden
    if(abs(stX)<.12)x=0;if(abs(stX)>.35&&abs(stY)<.35)y=.75;else y=abs(stY)<.15?0:sign(stY)*min(1,abs(stY)*1.5);}
  if(sp.auto&&(pad.x||pad.y||pad.gas||pad.rem)){if(pad.gas>.1)y=pad.gas;else if(pad.rem>.1)y=-pad.rem;else if(sp.auto.vloog)y=pad.y;else if(abs(pad.x)>.3&&abs(pad.y)<.5)y=.75;else y=sign(pad.y)*min(1,abs(pad.y)*1.4);}
  inv.x=klem(x,-1,1);inv.y=klem(y,-1,1);inv.rem=knRem||!!toets[' ']||pad.hand;inv.schiet=(knSchiet||!!toets.f||pad.schiet)&&!wielAan;}

// ── Camera ──
const oog=new THREE.Vector3(0,30,0),kijkP=new THREE.Vector3();
function camera(dt){if(!begonnen){const t=tijd*.035+1.3;cam.position.set(sin(t)*820,230,-250+cos(t)*900);cam.lookAt(0,40,-330);lucht.position.copy(cam.position);return;}if(vlucht>=0){vluchtTik(dt);if(vlucht>=0)return;}
  camVrij+=dt;let ver=2.75,hg=1.72,zijk=.46;if(sp.auto){const a=sp.auto;zijk=0;ver=(a.s==='scooter'?5.6:6.3)+min(3,(a.snel||0)*.075)+(SOORT[a.s].l-4)*1.1;hg=a.s==='scooter'?1.45:1.6;if(a.s==='vlieg'){ver=13+(a.vloog?3:0);hg=2.6;}if(SOORT[a.s].water){ver+=1.2;hg=1.9;}if(camVrij>1.1){const d=a.v<-2?0:hoekV(camY,a.h);camY+=d*min(1,3.6*dt);camP+=(.24-camP)*min(1,2*dt);}}
  if(innerWidth<innerHeight)ver*=1.15;const cp=cos(camP),sh=sin(camP),tel=innerWidth<innerHeight;if(tel)zijk*=.45;let bx=sp.x-cos(camY)*zijk,by=sp.y+hg,bz=sp.z+sin(camY)*zijk;if(zijk&&inMuur(bx-cos(camY)*.25,by,bz+sin(camY)*.25)){bx=sp.x;bz=sp.z;}let d=ver;for(let i=1;i<=14;i++){const q=ver*i/14;if(inMuur(bx-sin(camY)*cp*q,by+sh*q,bz-cos(camY)*cp*q)){d=max(.9,q-ver/14-.25);break;}}
  sp.ver+=(d-sp.ver)*min(1,(d<sp.ver?22:4)*dt);d=sp.ver||d;{const x=bx-sin(camY)*cp*d,z=bz-cos(camY)*cp*d;oog.set(x,max(by+sh*d,grond(x,z,by)+.5,LAND.ZEE+.45),z);}cam.position.copy(oog);if(schud>0){schud-=dt*1.4;cam.position.x+=tussen(-1,1)*max(0,schud)*.5;cam.position.y+=tussen(-1,1)*max(0,schud)*.4;}
  kijkP.set(bx+sin(camY)*2,by-(sp.auto?-.2:.16),bz+cos(camY)*2);cam.lookAt(kijkP);lucht.position.copy(cam.position);pop.o.visible=sp.auto?kanZien(sp.auto.s):d>1;}
const K=k=>new THREE.Color(k),LU={boven:[K('#0a1230'),K('#2a78cf')],onder:[K('#26315c'),K('#e9dcc8')],avondB:K('#54509a'),avondO:K('#ff8d6a')};
function licht(dt){klok=(klok+dt/420)%1;const h=sin(klok*2*PI)*.9+.42,dag=klem(h*2.2+.45,0,1),rood=klem(1-abs(h-.12)*2.6,0,1);
  luchtU.boven.value.copy(LU.boven[0]).lerp(LU.boven[1],dag).lerp(LU.avondB,rood*.65);luchtU.onder.value.copy(LU.onder[0]).lerp(LU.onder[1],dag).lerp(LU.avondO,rood*.8);luchtU.zonK.value.set(dag<.25?'#5b6da8':'#ffd9a0');luchtU.wolk.value=dag;luchtU.t.value=tijd;windU.value=tijd;eilandTik();if(begonnen)grasTik();S.fog.color.copy(luchtU.onder.value);{const y=max(0,cam.position.y-8);S.fog.near=(TEL?170:230)+y*3;S.fog.far=(TEL?1000:1900)+y*9;}lucht.position.copy(cam.position);
  hemi.intensity=1.4-dag*.1;zon.intensity=.9+dag*2.5;zon.color.set(dag<.25?'#9db4ff':'#ffe0b0').lerp(LU.avondO,rood*.5);const e=.34+dag*.66;MAT.envMapIntensity=.6*e;MATS.envMapIntensity=.5*e;MATBLAD.envMapIntensity=.5*e;sprieten.material.envMapIntensity=.4*e;MATRAAM.envMapIntensity=.9*e;LAK.envMapIntensity=1.1*e;GLAS.envMapIntensity=1.2*e;MATRAAM.emissiveIntensity=(1-dag)*1.3;LAND.MATLAND.envMapIntensity=LAND.VER.land.envMapIntensity=LAND.VER.steen.envMapIntensity=.5*e;LAND.VER.raam.envMapIntensity=.9*e;LAND.VER.raam.emissiveIntensity=(1-dag)*1.3;golf.offset.set(tijd*.012,tijd*.008);golf2.offset.set(tijd*.03,tijd*.02);
  const f=begonnen?sp:{x:BX(4),z:BX(3)+32};const fy=(f.y||0)>4||(f.y||0)<-4?f.y:0;zon.target.position.set(f.x,fy,f.z);zon.position.set(f.x+zonR.x*130,fy+130*zonR.y+25,f.z+zonR.z*130);wieken.rotation.z=tijd*.7;}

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
    vec3 c=texture2D(b,u).rgb*mix(vec3(.16,.17,.24),vec3(1.),o)+texture2D(g,u).rgb*.42;gl_FragColor=vec4(c,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    vec3 k=gl_FragColor.rgb;k=mix(k,k*k*(3.-2.*k),.32);float l=dot(k,vec3(.3,.59,.11));k=mix(vec3(l),k,1.06)*mix(vec3(.97,1.,1.04),vec3(1.04,1.,.95),l);vec2 v=u-.5;k*=1.-dot(v,v)*.26;gl_FragColor=vec4(k,1.);}`);
  const doe=(m,t)=>{vl.material=m;R.setRenderTarget(t);R.render(sc,oc);};
  return{maat(){const v=R.getDrawingBufferSize(new THREE.Vector2()),w=v.x,h=v.y;A.setSize(w,h);H.setSize(w>>1,h>>1);B1.setSize(w>>2,h>>2);B2.setSize(w>>2,h>>2);licht.uniforms.px.value.set(1/w,1/h);eind.uniforms.px.value.set(2/w,2/h);this.w=w;this.h=h;},
    teken(){R.setRenderTarget(A);R.render(S,cam);R.shadowMap.autoUpdate=false;doe(ao,H);doe(licht,B1);for(const f of [1.3,2.6]){waas.uniforms.b.value=B1.texture;waas.uniforms.r.value.set(f*4/this.w,0);doe(waas,B2);waas.uniforms.b.value=B2.texture;waas.uniforms.r.value.set(0,f*4/this.h);doe(waas,B1);}doe(eind,null);R.shadowMap.autoUpdate=true;},
    weg(){[A,H,B1,B2].forEach(t=>t.dispose());R.setRenderTarget(null);}};}
if(!TEL)try{film=maakFilm();film.maat();addEventListener('resize',()=>film&&film.maat());}catch(e){film=null;}
// ── De klok van het spel ──
let vorige=performance.now(),traag=0,beeld=0,stand=0;
function stap(dt){tijd+=dt;lees();if(sp.auto)rijSpeler(sp.auto,dt);else loopSpeler(dt);
  for(const a of [...autos])if(a!==sp.auto&&!a.kapot){if(a.ai)rijAI(a,dt);else{a.x+=a.kx*dt;a.z+=a.kz*dt;const q=Math.exp(-4*dt);a.kx*=q;a.kz*=q;if(SOORT[a.s].water||SOORT[a.s].lucht){a.y=max(LAND.ZEE,SOORT[a.s].lucht?grond(a.x,a.z):-9)+(SOORT[a.s].lucht?.5:.1)+sin(tijd*1.6+a.x)*.05;continue;}duw(a,1.5,a.y);a.y+=(grond(a.x,a.z,a.y)-a.y)*min(1,10*dt);helling(a,dt,0);}}
  botsAutos();if(sp.auto&&sp.auto.af){const a=sp.auto;a.af=false;stapUit(true);raakSpeler(8);roep('Au!','Je bent van de scooter gevallen');}for(const a of autos){a.zet();if(a.l1){const n=a.ai==='agent';a.l1.visible=!n||floor(tijd*6)%2===0;a.l2.visible=!n||floor(tijd*6)%2===1;}if(a.leven<SOORT[a.s].leven*.45&&random()<dt*(a.leven<SOORT[a.s].leven*.22?34:16))stof(a.x+sin(a.h)*1.5,a.y+1.2,a.z+cos(a.h)*1.5,a.leven<SOORT[a.s].leven*.2?kies(['#444','#555','#ff8a2a','#ffb347']):'#9a9a9a',.9,1.4);}
  for(const l of [mensen,agenten,boeven])for(const m of [...l])m.tik(dt);schiet(dt);kogelTik(dt);deelTik(dt);politieTik(dt);missieTik(dt);verversStad(dt);if(!sp.auto&&tijd-(sp.auT||0)>5&&sp.leven<50)sp.leven=min(50,sp.leven+6*dt);lichtTik();wrakTik(dt);stukTik(dt);brandTik(dt);garageTik();chauffeurs(dt);plekTik();valT.offset.y=tijd*.9;{const D=hypot(VAL.x-sp.x,VAL.z-sp.z);if(D<70)for(let q=0;q<2;q++)if(random()<dt*30)stof(VAL.x+tussen(-4,4),.8,VAL.z-3.5+tussen(-1,1),kies(['#fff','#d8f1fb']),.9,2.4);if(ac&&D<45&&(G.vT||0)<ac.currentTime){G.vT=ac.currentTime+.3;G.sis(.55,.09*(1-D/45),1400);}}
  let s=0;if(ster())for(const a of autos)if(a.ai==='agent')s=max(s,1-hypot(a.x-sp.x,a.z-sp.z)/90);G.sirene(max(0,s));G.motor(sp.auto?sp.auto.snel||0:0,abs(inv.y));if(sp.auto&&sp.auto.schr){const o=sp.auto.schr;o.blad.rotation.z+=dt*(8+(sp.auto.snel||0)*1.3);o.schijf.visible=(sp.auto.snel||0)>6;}}
function beeldje(nu){requestAnimationFrame(beeldje);const echt=min(.25,(nu-vorige)/1000);vorige=nu;if($('slot').classList.contains('aan')&&beeld>2){padTik(echt);return;}padTik(echt);let dt=min(.1,echt)*(wielAan?.2:1);
  if(bezig){const n=Math.ceil(dt/.034);for(let i=0;i<n&&bezig;i++)stap(dt/n);hud(dt);if(beeld%2===0)tekenMini();}else if(!begonnen||vlucht>=0)tijd+=dt;
  licht(bezig?dt:0);camera(dt);if(film)film.teken();else R.render(S,cam);beeld++;
  // te langzaam? dan minder scherp en daarna zonder schaduw
  if(bezig&&beeld>40){traag+=(echt-traag)*.04;if(traag>.034&&film){film.weg();film=null;traag=.02;beeld=0;}else if(traag>.034&&stand<4){stand++;traag=.02;beeld=0;if(stand===3){R.shadowMap.enabled=false;zon.castShadow=false;S.traverse(o=>{if(o.material)o.material.needsUpdate=true;});}else{scherp=max(.75,scherp*.78);maat();}}}}
vulStad();requestAnimationFrame(beeldje);
if(location.hash==='#test'){window.__instap=()=>stapIn();window.__uitstap=()=>stapUit();
window.__stad={loopPop,deuk,bruggen,stukken,maakHeel,S,LAND,PLAATSEN,VAST,MALLEN,kiesDoel,grootKaart,get route(){return routeNu;},get doel(){return kaartDoel;},Auto,plekken,plekIn,wisselFig,wissel,pad,cam3:cam,get film(){return film;},Mens,pop:()=>pop,BX,zetH:v=>{hitte=v;},R,zet(n){if(M)mislukt('');bew.missie=n;volg=missieNu();pauzeM=0;opnieuwBij(BX(4),BX(4)+22,0);},sp,autos,boeven,agenten,mensen,bew,inv,toets,stap,start:startMissie,misdaad,get M(){return M;},get volg(){return volg;},get ster(){return ster();},grond,inMuur,cam:(y,p)=>{camY=y;camP=p;camVrij=0;},klok:v=>{klok=v;}};}
})();
