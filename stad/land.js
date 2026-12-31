// 🗺️ Blaze Runners: het grote eiland rond de stad. Hoogtes, wegen, wijken, natuur, kaart en route.
window.BlazeLand=function(K){'use strict';
const {THREE,S,TEL,Bouw}=K,{PI,sin,cos,abs,min,max,hypot,floor,imul}=Math;
const P=64,NA=62,NB=74,A0=-27,B0=-33,ZEE=-1.4,X=i=>(i-4)*P,BX=a=>(a-3.5)*P;
const sm=(a,b,v)=>{v=(v-a)/(b-a);v=v<0?0:v>1?1:v;return v*v*(3-2*v);};
const hs=(i,j)=>{let h=imul(i|0,374761393)+imul(j|0,668265263)|0;h=imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967296;};
const vn=(x,z)=>{const i=floor(x),j=floor(z);let u=x-i,v=z-j;u=u*u*(3-2*u);v=v*v*(3-2*v);const a=hs(i,j),b=hs(i+1,j),c=hs(i,j+1),d=hs(i+1,j+1);return a+(b-a)*u+(c-a+(a-b-c+d)*u)*v;};
const fb=(x,z,o=3)=>{let s=0,k=.5,t=0;for(let i=0;i<o;i++){s+=vn(x,z)*k;t+=k;k*=.5;x=x*2.03+17.1;z=z*2.03+5.7;}return s/t;};
// wijken: [a0,a1,b0,b1,naam]
const WIJK=[[-4,11,-14,-2,'skyline'],[-11,-2,-1,9,'palmwijk'],[-3,11,9,15,'haven'],[9,13,-1,8,'kust'],[-17,-14,15,17,'zonnedorp'],[3,6,-25,-23,'noorddorp']];
const NAMEN=[['CENTRUM',0,0],['SKYLINE',0,-740],['PALMWIJK',-690,40],['INDUSTRIE',40,560],['ZONNEKUST',490,20],['ZONNEDORP',-1220,810],['NOORDDORP',64,-1760],['VUURBERG',-980,-1050],['KROKOMOERAS',650,1330],['BLAUWE MEER',-1230,300],['BOSRAND',-560,1130]];
const VEEL={skyline:['wolken0','wolken1','wolken2','wolken0','wolken1','flat0','flat1','toren0','toren1','winkel0','park0','hotel1'],palmwijk:['villa0','villa1','villa2','villa0','villa1','villa2','huis0','park0','winkel1','flat0'],haven:['loods0','loods1','loods2','loods0','loods1','flat1','winkel0','parkeer0','huis1'],kust:['hotel0','hotel1','hotel2','hotel0','hotel2','winkel1','park0','toren1','parkeer0'],zonnedorp:['huis0','villa1','huis1','winkel1','park0','villa2'],noorddorp:['huis1','villa0','winkel0','huis0','park0']};
const RECHT=[[-1,8,-1,8],...WIJK].map(r=>[X(r[0]),X(r[1]+1),X(r[2]),X(r[3]+1)]);
const afstand=(x,z)=>{let d=1e9;for(const r of RECHT){const u=max(r[0]-x,x-r[1],0),v=max(r[2]-z,z-r[3],0);d=min(d,hypot(u,v));}return d;};
const kustlijn=(x,z,D)=>{const u=abs(x/(x>0?1120-330*Math.exp(-(((z-60)/560)**2)):1690)),v=abs(z/(z<0?2060:2130)),r=(u**2.4+v**2.4)**(1/2.4);return max((1-r)*1150+(fb(x/420+3,z/420,3)-.5)*560,150-D*.75);};
const berg=(x,z)=>1-hypot(x+980,z+1050)/760+(fb(x/350,z/350+8,2)-.5)*.35;
const moeras=(x,z)=>1-sm(.72,1.05,hypot((x-650)/500,(z-1330)/430)+(fb(x/200,z/200,2)-.5)*.4);
const meer=(x,z)=>1-sm(120,235,hypot(x+1230,(z-300)*.9)+(fb(x/130,z/130,2)-.5)*130);
function raw(x,z,uit){const D=afstand(x,z),c=kustlijn(x,z,D);if(uit){uit.c=c;uit.D=D;uit.q=uit.w=uit.moeras=uit.meer=0;}if(c<-80)return -9;
  let h=c>=60?0:-9*(1-sm(-80,60,c));const F=sm(20,240,D)*sm(50,260,c);if(F<=0)return h;
  h+=F*20*max(0,fb(x/300,z/300,3)-.36)/.64;const q=berg(x,z);if(q>0){const r=1-abs(2*fb(x/190,z/190,4)-1);h+=F*q**1.3*230*(.3+.8*r);}
  const l=x<-900&&abs(z-300)<400?meer(x,z):0;if(l>0)h+=(-5.5-h)*l;const w=x>50&&z>800?moeras(x,z)*sm(20,120,c):0;if(w>0)h+=(-2.1+(fb(x/70,z/70,3)-.5)*8-h)*w;
  if(uit){uit.q=q*F;uit.w=max(w,l*.5);uit.moeras=w;uit.meer=l;}return h;}
// soort per vak
const ci=(a,b)=>(b-B0)*NA+a-A0,binnen=(a,b)=>a>=A0&&b>=B0&&a<A0+NA&&b<B0+NB;
const T=new Array(NA*NB),SOORT={};{const u={};for(let b=B0;b<B0+NB;b++)for(let a=A0;a<A0+NA;a++){let t;const r=hs(a*7+3,b*13+5);
  if(a>=-1&&a<=8&&b>=-1&&b<=8)t=a>=0&&b>=0&&a<8&&b<8?'oud':'ring';
  else{const w=WIJK.find(q=>a>=q[0]&&a<=q[1]&&b>=q[2]&&b<=q[3]);if(w){const l=VEEL[w[4]];let k=floor(r*l.length);t=l[k];if(w[4]==='skyline'&&(b<=-13||a<=-3||a>=10)&&/wolken/.test(t))t='flat'+(k%2);if(a>-17&&T[ci(a-1,b)]===t)t=l[(k+3)%l.length];}
  else{let diep=0,laag=1e9;for(const [i,j] of [[0,0],[-30,-30],[30,-30],[-30,30],[30,30]]){const h=raw(BX(a)+i,BX(b)+j,u);laag=min(laag,h);if(h<-5)diep++;}const h=raw(BX(a),BX(b),u);
    if(diep===5)t='zee';else if(u.moeras>.35)t='moeras';else if(u.meer>.02)t='meer';else if(laag<-.4||u.c<75)t='strand';else if(u.q>.06)t='berg';else if(vn(a/5+40,b/5)>.52)t='bos';else t=r<.42?'akker':r<.55?'boerderij':'wei';}}
  T[ci(a,b)]=t;}}
const LANDS=new Set(['oud','ring','zee','moeras','meer','strand','berg','bos','akker','boerderij','wei']);
const soort=(a,b)=>binnen(a,b)?T[ci(a,b)]:'zee',stad=(a,b)=>{const t=soort(a,b);return t==='oud'||!LANDS.has(t);},nieuw=(a,b)=>!LANDS.has(soort(a,b));
// wegennet
const MA=NA+1,MB=NB+1,ni=(i,j)=>(j-B0)*MA+i-A0,WH=new Uint8Array(MA*MB),WV=new Uint8Array(MA*MB),KH=new Float32Array(MA*MB),KW=new Uint8Array(MA*MB),RI=[[0,-1],[1,0],[0,1],[-1,0]];
const inN=(i,j)=>i>=A0&&j>=B0&&i<A0+MA&&j<B0+MB;
const weg=(i,j,d)=>{const a=i+RI[d][0],b=j+RI[d][1];if(!inN(i,j)||!inN(a,b))return false;return !!(d===0?WV[ni(i,b)]:d===2?WV[ni(i,j)]:d===1?WH[ni(i,j)]:WH[ni(a,j)]);};
{const u={};for(let j=B0;j<B0+MB;j++)for(let i=A0;i<A0+MA;i++)KH[ni(i,j)]=max(0,raw(X(i),X(j)));
  const land5=k=>((k+1)%5+5)%5===0;
  const kan=(i,j,a,b)=>{for(let t=0;t<=4;t++){const x=X(i)+(X(a)-X(i))*t/4,z=X(j)+(X(b)-X(j))*t/4,h=raw(x,z,u);if(u.c<52||u.meer>.05||h<-3.6)return false;}return abs(KH[ni(i,j)]-KH[ni(a,b)])<11;};
  for(let j=B0;j<B0+MB;j++)for(let i=A0;i<A0+MA;i++){const oud=i>=0&&i<=8&&j>=0&&j<=8;
    if(i<A0+NA&&(nieuw(i,j)||nieuw(i,j-1)||oud&&i<8||land5(j)&&!(i>=-1&&i<9&&j>=0&&j<=8)&&kan(i,j,i+1,j)))WH[ni(i,j)]=1;
    if(j<B0+NB&&(nieuw(i,j)||nieuw(i-1,j)||oud&&j<8||land5(i)&&!(j>=-1&&j<9&&i>=0&&i<=8)&&kan(i,j,i,j+1)))WV[ni(i,j)]=1;}
  // kruisingen met de snelweg: hier kun je de stad uit
  for(const q of [2,4,6]){WH[ni(-1,q)]=WH[ni(8,q)]=WV[ni(q,-1)]=WV[ni(q,8)]=2;}
  for(let r=0,om=true;om&&r<200;r++){om=false;for(let j=B0;j<B0+MB;j++)for(let i=A0;i<A0+MA;i++){const o=[0,1,2,3].filter(d=>weg(i,j,d));if(o.length!==1)continue;om=true;const d=o[0];if(d===0)WV[ni(i,j-1)]=0;if(d===2)WV[ni(i,j)]=0;if(d===1)WH[ni(i,j)]=0;if(d===3)WH[ni(i-1,j)]=0;}}
  for(let i=9;i<14;i++)WH[ni(i,24)]=1; // dijk naar de moerasboten
  const q=[[4,4]],z=new Uint8Array(MA*MB);z[ni(4,4)]=1;while(q.length){const [i,j]=q.pop();for(let d=0;d<4;d++)if(weg(i,j,d)){const a=i+RI[d][0],b=j+RI[d][1];if(!z[ni(a,b)]){z[ni(a,b)]=1;q.push([a,b]);}}}
  for(let k=0;k<z.length;k++)if(!z[k])WH[k]=WV[k]=0;for(let j=B0;j<B0+MB;j++)for(let i=A0;i<A0+MA;i++)KW[ni(i,j)]=[0,1,2,3].some(d=>weg(i,j,d))?1:0;}
const magR=(i,j,d)=>{if(!weg(i,j,d))return false;const a=i+RI[d][0],b=j+RI[d][1];return (d%2?WH[ni(min(i,a),j)]:WV[ni(i,min(j,b))])!==2;};
// hoogte van de grond
function H(x,z,uit){const a=floor(x/P+4),b=floor(z/P+4);if(!binnen(a,b))return -9;const t=T[ci(a,b)];if(!LANDS.has(t)||t==='oud'||t==='ring'){if(uit){uit.c=200;uit.q=uit.w=uit.moeras=uit.meer=0;}return 0;}
  let h=raw(x,z,uit);const u=x-X(a),v=z-X(b);let sw=0,so=0,mw=0;const bij=(d,p)=>{if(d>=26)return;const w=1-sm(8,26,d);mw=max(mw,w);sw+=w*w;so+=w*w*p;};
  const n00=KH[ni(a,b)],n10=KH[ni(a+1,b)],n01=KH[ni(a,b+1)],n11=KH[ni(a+1,b+1)],tu=sm(10,54,u),tv=sm(10,54,v),U=P-u,V=P-v;
  if(WH[ni(a,b)])bij(v,n00+(n10-n00)*tu);if(WH[ni(a,b+1)])bij(V,n01+(n11-n01)*tu);if(WV[ni(a,b)])bij(u,n00+(n01-n00)*tv);if(WV[ni(a+1,b)])bij(U,n10+(n11-n10)*tv);
  if(KW[ni(a,b)])bij(max(u,v),n00);if(KW[ni(a+1,b)])bij(max(U,v),n10);if(KW[ni(a,b+1)])bij(max(u,V),n01);if(KW[ni(a+1,b+1)])bij(max(U,V),n11);
  if(sw>0)h+=(so/sw-h)*mw;if(uit)uit.wegw=mw;
  if(t==='boerderij'){const w=1-sm(12.5,23,max(abs(u-32),abs(v-32)));if(w>0)h+=(max(0,raw(BX(a),BX(b)))-h)*w;}
  return h;}
const opWeg=(x,z)=>{const a=floor(x/P+4),b=floor(z/P+4);if(!binnen(a,b))return false;const u=x-X(a),v=z-X(b);return v<8&&!!(WH[ni(a,b)]||u<8&&KW[ni(a,b)])||P-v<8&&!!(WH[ni(a,b+1)]||KW[ni(a,b+1)]&&(u<8||u>56))||u<8&&!!WV[ni(a,b)]||P-u<8&&!!(WV[ni(a+1,b)]||v<8&&KW[ni(a+1,b)]);};
// steigers
const dekken=[],VRIJ=[[748,28,13],[750,112,9],[752,142,9],[785,75,14]]; // hier geen palmen
// ── Kleuren en stof van de grond ──
const C=k=>new THREE.Color(k).toArray();
const kZ=C('#dcc394'),kN=C('#8d7c5a'),kG=C('#6d8f45'),kG2=C('#86984e'),kB=C('#4f7038'),kR=C('#857a6a'),kR2=C('#a59a88'),kM=C('#5d6b35'),kD=C('#8f6a45'),kW=C('#c9ad5e'),kP=C('#7a5b3c'),kGr=C('#6f9d3f');
const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
function kleur(x,z,h,ny,u,a,b,uit){const n=vn(x/37,z/37),t=soort(a,b);let k=mix(kG,kG2,n),gr=1,ro=0,za=0;const zandig=max(1-sm(.1,1.6,h+n*.8)*1,0)*(u.moeras>.3?0:u.c<140||u.meer>.01?1:0);
  if(t==='bos')k=mix(kG,kB,.7);if(t==='akker'){const r=hs(a,b*3+1);k=r<.35?kW:r<.6?kP:kGr;if(r>=.35&&r<.6){ro=0;za=.6;gr=.4;}}
  if(u.moeras>.2){k=mix(k,kM,min(1,u.moeras*1.3));if(h<ZEE+.25){k=kN;za=.5;gr=.5;}}
  if(u.q>.02){const s=sm(.86,.68,ny)+sm(70,110,h+n*30);const w=min(1,s);k=mix(mix(k,kB,min(1,u.q*2)),mix(kR,kR2,n),w);ro=w;gr=1-w;const p=abs(fb(x/170+9,z/170,2)-.5);if(p<.03&&u.wegw<.3){const w2=1-sm(.014,.03,p);k=mix(k,kD,w2);za=w2;gr*=1-w2;ro*=1-w2;}}
  if(zandig>0){k=mix(k,h<ZEE?kN:kZ,min(1,zandig*1.4));za=max(za,min(1,zandig*1.4));gr*=1-za;ro*=1-za;}
  uit[0]=k;uit[1]=gr;uit[2]=ro;uit[3]=za;return uit;}
const landStof=()=>{const m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.95,metalness:0,envMapIntensity:.45});m.onBeforeCompile=q=>{q.uniforms.korrel=K.korrelU;q.uniforms.gras=K.grasU;q.vertexShader=q.vertexShader.replace('#include <common>','#include <common>\nattribute vec3 gew;varying vec3 vG;varying vec3 vW;varying vec3 vNw;').replace('#include <project_vertex>','#include <project_vertex>\nvG=gew;vNw=normal;vW=(modelMatrix*vec4(transformed,1.)).xyz;');
  q.fragmentShader=q.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vG;varying vec3 vW;varying vec3 vNw;uniform sampler2D korrel,gras;'+K.RUISG).replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>'+K.RELIEF).replace('#include <color_fragment>',`#include <color_fragment>
  float hoogte=0.,reliefV=0.;vec3 scheef=vec3(0.);{float af=length(vViewPosition),ver=smoothstep(90.,10.,af);reliefV=ver;vec2 p=vW.xz;float g=fb(p*.13),g2=fb(p*.021+4.);vec3 b=diffuseColor.rgb;
  vec3 t=texture2D(gras,p*.36).rgb,u=texture2D(gras,p.yx*.083).rgb;vec3 cg=b*mix(vec3(1.),t/vec3(.056,.064,.027),.8)*mix(vec3(1.),u/vec3(.056,.064,.027),.35)*(.5+.75*g)*.8;
  vec3 aw=pow(abs(normalize(vNw)),vec3(4.));aw/=aw.x+aw.y+aw.z;float r1=texture2D(korrel,p*.07).g*aw.y+texture2D(korrel,vW.zy*.07).g*aw.x+texture2D(korrel,vW.xy*.07).g*aw.z,r2=texture2D(korrel,p.yx*.27).g*aw.y+texture2D(korrel,vW.yz*.27).g*aw.x+texture2D(korrel,vW.yx*.27).g*aw.z;vec3 cr=b*(.5+.9*g)*(r1+r2);
  float z1=texture2D(korrel,p*.22).r;vec3 cz=b*(.84+.3*g)*mix(1.,z1*2.,.6*ver);
  diffuseColor.rgb=(cg*vG.x+cr*vG.y+cz*vG.z)*(.78+.44*g2);hoogte=t.g*.05*vG.x+(r1+r2*.4)*.022*vG.y+(z1*.03+rs(p*1.7)*.05)*vG.z;}`);};m.customProgramCacheKey=()=>'land';return m;};
const MATLAND=landStof();
// verre versie: verdwijnt waar de mooie versie staat
const gatD=new Uint8Array(NA*NB*4),gatT={value:new THREE.DataTexture(gatD,NA,NB)};gatT.value.needsUpdate=true;
const gat=m=>{const o=m.onBeforeCompile,c=m.customProgramCacheKey();m.onBeforeCompile=q=>{o(q);q.uniforms.gatT=gatT;q.fragmentShader=q.fragmentShader.replace('void main() {',`uniform sampler2D gatT;\nvoid main() {if(texture2D(gatT,(vW.xz-vec2(${X(A0)}.,${X(B0)}.))/vec2(${NA*P}.,${NB*P}.)).r>.5)discard;`);};m.customProgramCacheKey=()=>c+'gat';return m;};
const VER={land:gat(landStof()),steen:gat(K.steenStof()),raam:gat(K.raamStof())};
const zetGat=(a,b,v)=>{const i=ci(a,b)*4;gatD[i]=v?255:0;gatT.value.needsUpdate=true;};
class Grond{constructor(){this.p=[];this.n=[];this.c=[];this.g=[];this.i=[];}
  punt(x,y,z,n,k){this.p.push(x,y,z);this.n.push(n[0],n[1],n[2]);this.c.push(k[0][0],k[0][1],k[0][2]);this.g.push(k[1],k[2],k[3]);return this.p.length/3-1;}
  klaar(){const g=new THREE.BufferGeometry(),f=(n,a)=>g.setAttribute(n,new THREE.BufferAttribute(new Float32Array(a),3));f('position',this.p);f('normal',this.n);f('color',this.c);f('gew',this.g);g.setIndex(this.i);return g;}}
const draaiD=(d,r)=>{const c=[1,0,-1,0][r],s=[0,1,0,-1][r],f=(x,z)=>[x*c+z*s,-x*s+z*c],[ax,az]=f(d.x0,d.z0),[bx,bz]=f(d.x1,d.z1);return{x0:min(ax,bx),x1:max(ax,bx),z0:min(az,bz),z1:max(az,bz),h:d.h};};
const kant=(a,b)=>floor(hs(a*3+1,b*5+2)*4);
function bouwVer(mallen,laagOud){const GR=12,u={},uit=[];
  for(let B=0;B<NB;B+=GR)for(let A=0;A<NA;A+=GR){const G=new Grond(),st=new Bouw(),ra=new Bouw();
    for(let b=B0+B;b<min(B0+B+GR,B0+NB);b++)for(let a=A0+A;a<min(A0+A+GR,A0+NA);a++){const t=T[ci(a,b)],x=BX(a),z=BX(b);if(t==='zee'||t==='ring')continue;
      const doosjes=(l,r)=>{const c=[1,0,-1,0][r],s=[0,1,0,-1][r];for(const [px,pz,w,d,h,kl,y0] of l){const X0=x+px*c+pz*s,Z0=z-px*s+pz*c,W=(r%2?d:w)/2,D=(r%2?w:d)/2,y1=y0+h,nh=max(1,Math.round(h/3.4))/4,q=(p,q,n,b)=>{const u=max(1,Math.round(b/3.2))/4;ra.soort=K.gevel(kl);ra.vier([p[0],y0,p[1]],[q[0],y0,q[1]],[q[0],y1,q[1]],[p[0],y1,p[1]],n,kl,[0,0,u,0,u,nh,0,nh]);};
        q([X0-W,Z0+D],[X0+W,Z0+D],[0,0,1],W*2);q([X0+W,Z0-D],[X0-W,Z0-D],[0,0,-1],W*2);q([X0+W,Z0+D],[X0+W,Z0-D],[1,0,0],D*2);q([X0-W,Z0-D],[X0-W,Z0+D],[-1,0,0],D*2);st.vlak(X0,Z0,W*2,D*2,y1,'#85888c');}};
      if(!LANDS.has(t)||t==='oud'){const m=mallen[t];if(t!=='oud')st.vlak(x,z,64,64,-.02,'#54524e');st.vlak(x,z,48,48,.16,t==='oud'?'#8f8b80':m.grond);doosjes(t==='oud'?laagOud[a+','+b]||[]:m.l,t==='oud'?0:kant(a,b));continue;}
      const n=4,st0=P/n,ix=[];for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){const px=X(a)+i*st0,pz=X(b)+j*st0,h=H(px,pz,u),hx=H(px+6,pz)-h,hz=H(px,pz+6)-h,l=hypot(hx,hz,6),nn=[-hx/l,6/l,-hz/l];const aa=min(max(a,floor(px/P+4)),a),q=kleur(px,pz,h,nn[1],u,aa,b,[]);ix.push(G.punt(px,h-.1,pz,nn,q));}
      for(let j=0;j<n;j++)for(let i=0;i<n;i++){const q=j*(n+1)+i;G.i.push(ix[q],ix[q+n+1],ix[q+1],ix[q+1],ix[q+n+1],ix[q+n+2]);}
      if(WH[ni(a,b)]){const n=4;for(let i=0;i<n;i++){const x0=X(a)+i*16,x1=x0+16,y0=H(x0,X(b))+.35,y1=H(x1,X(b))+.35;st.vier([x0,y0,X(b)+6],[x1,y1,X(b)+6],[x1,y1,X(b)-6],[x0,y0,X(b)-6],[0,1,0],'#55585c');}}
      if(WV[ni(a,b)]){for(let i=0;i<4;i++){const z0=X(b)+i*16,z1=z0+16,y0=H(X(a),z0)+.35,y1=H(X(a),z1)+.35;st.vier([X(a)-6,y1,z1],[X(a)+6,y1,z1],[X(a)+6,y0,z0],[X(a)-6,y0,z0],[0,1,0],'#55585c');}}
      if(t==='bos'||t==='berg'||t==='moeras'){const n=t==='bos'?7:t==='berg'?4:2;st.als(5,()=>{for(let i=0;i<n;i++){const px=X(a)+10+hs(a*31+i,b)*44,pz=X(b)+10+hs(a,b*29+i)*44,h=H(px,pz);if(h<0||h>105)continue;const s=3+hs(i,a+b)*2.5;st.vorm(new THREE.IcosahedronGeometry(1,0),new THREE.Matrix4().compose(new THREE.Vector3(px,h+s*.75,pz),new THREE.Quaternion(),new THREE.Vector3(s,s*1.15,s)),t==='berg'?'#33502f':'#456b33');}});}
      if(t==='boerderij')doosjes(mallen.boerderij0.l.map(q=>{q=[...q];q[6]+=H(x,z);return q;}),kant(a,b));}
    for(const [g,m,l] of [[G,VER.land,G.p.length],[st,VER.steen,st.p.length],[ra,VER.raam,ra.p.length]])if(l){const o=new THREE.Mesh(g.klaar(),m);o.matrixAutoUpdate=false;S.add(o);uit.push(o);}}
  return uit;}
// ── Mooie vakken rond de speler ──
const cel=new Map(),sl=(a,b)=>a*1000+b;let MAL=null;
function hoogteUit(c,x,z){let u=(x-c.x0)/4,v=(z-c.z0)/4;const i=min(15,floor(u)),j=min(15,floor(v));u-=i;v-=j;const h=c.H,q=j*17+i;return u+v<1?h[q]+(h[q+1]-h[q])*u+(h[q+17]-h[q])*v:h[q+18]+(h[q+17]-h[q+18])*(1-u)+(h[q+1]-h[q+18])*(1-v);}
function grond(x,z){for(const d of dekken)if(x>d.x0&&x<d.x1&&z>d.z0&&z<d.z1)return d.y;const a=floor(x/P+4),b=floor(z/P+4);if(nieuw(a,b)){return abs(x-BX(a))<24&&abs(z-BX(b))<24?.18:0;}const c=cel.get(sl(a,b));return c&&c.H?hoogteUit(c,x,z):H(x,z);}
const bomen=[];// {delen,max,im}
const MT=new THREE.Matrix4(),QT=new THREE.Quaternion(),VT=new THREE.Vector3(),ST=new THREE.Vector3(),OP=new THREE.Vector3(0,1,0),KT=new THREE.Color();
function laad(a,b){const t=soort(a,b),c={a,b,t,d:[],bos:[],x0:X(a),z0:X(b),o:new THREE.Group()};cel.set(sl(a,b),c);if(t==='zee'){return c;}
  const x=BX(a),z=BX(b);
  if(!LANDS.has(t)){const m=MAL[t],r=kant(a,b);for(const [g,s] of m.delen){const o=new THREE.Mesh(g,s);o.castShadow=o.receiveShadow=true;c.o.add(o);}for(const e of m.extra)c.o.add(e.clone());c.o.position.set(x,0,z);c.o.rotation.y=r*PI/2;c.r=r;c.d=m.d.map(q=>{const d=draaiD(q,r);d.x0+=x;d.x1+=x;d.z0+=z;d.z1+=z;return d;});}
  else{const n=16,W=n+3,h=new Float32Array(W*W),u={},inf=[];c.H=new Float32Array(17*17);const e=.001;
    for(let j=0;j<W;j++)for(let i=0;i<W;i++){const px=c.x0+(i-1)*4,pz=c.z0+(j-1)*4,bin=i>0&&j>0&&i<W-1&&j<W-1,q=bin?{}:null;h[j*W+i]=H(i===W-2?px-e:px,j===W-2?pz-e:pz,q);if(bin){inf[(j-1)*17+i-1]=q;c.H[(j-1)*17+i-1]=h[j*W+i];}}
    const G=new Grond(),r0=WH[ni(a,b)],r1=WH[ni(a,b+1)],r2=WV[ni(a,b)],r3=WV[ni(a+1,b)],kn=[KW[ni(a,b)],KW[ni(a+1,b)],KW[ni(a,b+1)],KW[ni(a+1,b+1)]];
    const vrij=(i,j)=>{const v=j<2,w=j>13,l=i<2,k=i>13;return v&&r0||w&&r1||l&&r2||k&&r3||v&&l&&kn[0]||v&&k&&kn[1]||w&&l&&kn[2]||w&&k&&kn[3];};
    for(let j=0;j<17;j++)for(let i=0;i<17;i++){const q=(j+1)*W+i+1,nx=h[q-1]-h[q+1],nz=h[q-W]-h[q+W],l=hypot(nx,8,nz),nn=[nx/l,8/l,nz/l];const k=kleur(c.x0+i*4,c.z0+j*4,h[q],nn[1],inf[j*17+i],a,b,[]);G.punt(c.x0+i*4,h[q],c.z0+j*4,nn,k);c.gr=c.gr||new Uint8Array(289);c.gr[j*17+i]=k[1]>.75&&t!=='akker'?1:0;}
    for(let j=0;j<16;j++)for(let i=0;i<16;i++){if(vrij(i,j))continue;const q=j*17+i;G.i.push(q,q+17,q+1,q+1,q+17,q+18);}
    const o=new THREE.Mesh(G.klaar(),MATLAND);o.receiveShadow=true;c.o.add(o);c.eigen=[o];
    if(r0||r1||r2||r3||kn.some(v=>v)){const B=new Bouw(),hh=(i,j)=>c.H[j*17+i];const vk=(i,j,i2,j2,kl,s,y=0)=>B.als(s,()=>B.vier([c.x0+i*4,hh(i,j2)+y,c.z0+j2*4],[c.x0+i2*4,hh(i2,j2)+y,c.z0+j2*4],[c.x0+i2*4,hh(i2,j)+y,c.z0+j*4],[c.x0+i*4,hh(i,j)+y,c.z0+j*4],[0,1,0],kl));
      for(let j=0;j<16;j++)for(let i=0;i<16;i++)if(vrij(i,j))vk(i,j,i+1,j+1,'#5a5854',3);
      const lijn=(hor,q,bi)=>{for(let k=2;k<14;k++){const w=bi*.17,y=(k%2?.05:null);const zet=(p0,p1)=>{const f=(s,p)=>hor?[c.x0+s*4,hh(s,q)+.05,p]:[p,hh(q,s)+.05,c.z0+s*4];const A=f(k,p1),Bq=f(k+1,p1),Cq=f(k+1,p0),D=f(k,p0);const op=hor?(p1>p0):(p1<p0);op?B.vier(A,Bq,Cq,D,[0,1,0],p0===base||p1===base?'#e9b93a':'#ece7da'):B.vier(D,Cq,Bq,A,[0,1,0],p0===base||p1===base?'#e9b93a':'#ece7da');};const base=hor?c.z0+q*4:c.x0+q*4;if(y)zet(base,base+w);const r=base+bi*6.9;zet(r,r+bi*.16);}};
      if(r0)lijn(true,0,1);if(r1)lijn(true,16,-1);if(r2)lijn(false,0,1);if(r3)lijn(false,16,-1);
      const o2=new THREE.Mesh(B.klaar(),K.MATS);o2.receiveShadow=true;c.o.add(o2);c.eigen.push(o2);}
    if(t==='boerderij'){const m=MAL['boerderij'+(kant(a,b)%2)],r=kant(b,a),y=grond(x,z)-.12,g=new THREE.Group();for(const [q,s] of m.delen){const o=new THREE.Mesh(q,s);o.castShadow=o.receiveShadow=true;g.add(o);}g.position.set(x,y,z);g.rotation.y=r*PI/2;c.o.add(g);for(const q of m.d){const d=draaiD(q,r);c.d.push({x0:d.x0+x,x1:d.x1+x,z0:d.z0+z,z1:d.z1+z,h:d.h+y});}}
    // bomen, stenen en riet
    const N0={bos:TEL?9:17,berg:TEL?6:11,wei:3,akker:2,boerderij:3,moeras:TEL?4:7,strand:5,meer:4}[t]||0;let s=0;const rr=()=>hs(a*131+(s+=7),b*97+s*3);
    const zetB=(k,px,pz,sc,hard,mn=0,mx=1e9)=>{if(VRIJ.some(q=>hypot(px-q[0],pz-q[1])<q[2]))return;if(px-c.x0<11&&r2||c.x0+P-px<11&&r3||pz-c.z0<11&&r0||c.z0+P-pz<11&&r1||px-c.x0<10&&pz-c.z0<10||c.x0+P-px<10&&c.z0+P-pz<10||px-c.x0<10&&c.z0+P-pz<10||c.x0+P-px<10&&pz-c.z0<10)return;const y=hoogteUit(c,px,pz);if(y<mn||y>mx)return;if(t==='boerderij'&&max(abs(px-x),abs(pz-z))<16)return;c.bos.push([k,px,y-.08,pz,sc,rr()*6.28]);if(hard)c.d.push({x0:px-hard,x1:px+hard,z0:pz-hard,z1:pz+hard,h:y+(k>=4?hard*.9:5)});};
    for(let i=0;i<N0;i++){const px=c.x0+3+rr()*58,pz=c.z0+3+rr()*58,q=rr();
      if(t==='strand')zetB(2,px,pz,.8+q*.5,.35,.0);else if(t==='berg'){const y=hoogteUit(c,px,pz);zetB(q<.75&&y<112?3:4,px,pz,q<.75?.8+q:.8+q*1.6,q<.75?.4:1.1,.3);}
      else if(t==='moeras')zetB(q<.6?0:2,px,pz,.8+q*.4,.4,-1);else if(t==='bos')zetB(q<.4?0:q<.75?1:3,px,pz,.9+q*.6,.4,.1);else zetB(q<.5?0:1,px,pz,.9+q*.5,.4,.1);}
    if(t==='moeras'||t==='meer')for(let i=0;i<(TEL?26:70);i++){const px=c.x0+rr()*64,pz=c.z0+rr()*64,y=hoogteUit(c,px,pz);if(y>ZEE-.55&&y<ZEE+.75)c.bos.push([5,px,y-.1,pz,1+rr(),rr()*6]);}}
  S.add(c.o);c.o.updateMatrixWorld(true);c.o.traverse(o=>{o.matrixAutoUpdate=false;});zetGat(a,b,true);return c;}
function gooi(c){S.remove(c.o);if(c.eigen)for(const o of c.eigen)o.geometry.dispose();cel.delete(sl(c.a,c.b));if(c.t!=='zee')zetGat(c.a,c.b,false);}
function plant(){const n=bomen.map(()=>0);for(const c of cel.values())for(const [k,x,y,z,s,r] of c.bos){const B=bomen[k];if(n[k]>=B.max)continue;MT.compose(VT.set(x,y,z),QT.setFromAxisAngle(OP,r),ST.setScalar(s));for(const m of B.im)m.setMatrixAt(n[k],MT);n[k]++;}
  bomen.forEach((B,k)=>{for(const m of B.im){m.count=n[k];m.visible=n[k]>0;m.instanceMatrix.needsUpdate=true;}});}
const R0=TEL?165:255;let la=1e9,lb=0,rij=[],plantT=0,vuil=false;
function tik(x,z,alles){const a=floor(x/P+4),b=floor(z/P+4);
  if(a!==la||b!==lb){la=a;lb=b;const r=Math.ceil(R0/P);rij=[];for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++){const q=hypot(i,j)*P;if(q>R0+20||!binnen(a+i,b+j))continue;const t=soort(a+i,b+j);if(t==='oud'||t==='ring'||cel.has(sl(a+i,b+j)))continue;rij.push([q,a+i,b+j]);}rij.sort((p,q)=>q[0]-p[0]);
    for(const c of [...cel.values()])if(hypot(c.a-a,c.b-b)*P>R0+95){gooi(c);vuil=true;}}
  const t0=performance.now();while(rij.length&&(alles||performance.now()-t0<(TEL?3:4))){const [,i,j]=rij.pop();if(!cel.has(sl(i,j))){laad(i,j);vuil=true;}}
  if(vuil&&(alles||(plantT=plantT+1)>12)){plantT=0;vuil=false;plant();}}
function maakBomen(l){l.forEach(({delen,max:mx,schaduw})=>bomen.push({max:mx,im:delen.map(([g,m])=>{const o=new THREE.InstancedMesh(g,m,mx);o.frustumCulled=false;o.count=0;o.castShadow=!TEL&&schaduw!==false;o.receiveShadow=true;S.add(o);return o;})}));}
const gras=(x,z)=>{const a=floor(x/P+4),b=floor(z/P+4),c=cel.get(sl(a,b));if(!c)return false;if(c.gr){const i=Math.round((x-c.x0)/4),j=Math.round((z-c.z0)/4);return !!c.gr[j*17+i]&&!opWeg(x,z);}
  const m=MAL[c.t];if(!m||!m.gras)return false;const k=[1,0,-1,0][c.r],s=[0,1,0,-1][c.r],u=x-BX(a),v=z-BX(b),px=u*k-v*s,pz=u*s+v*k;return m.gras(px,pz);};
const bodem=(x,z)=>{const a=floor(x/P+4),b=floor(z/P+4);if(nieuw(a,b))return 0;const c=cel.get(sl(a,b));return c&&c.H?hoogteUit(c,x,z):H(x,z);};
const doosRij=(x,z)=>{const c=cel.get(sl(floor(x/P+4),floor(z/P+4)));return c?c.d:[];};
// ── Route over de wegen (kortste weg) ──
function route(x,z,dx,dz){const mr=max(abs(x),abs(z));if(mr>266&&mr<306){ // op de snelweg: eerst naar de dichtste afrit
    const af=v=>max(-128,min(128,Math.round(v/128)*128)),lang=abs(z)>abs(x),ex=lang?af(x):x,ez=lang?z:af(z);if(hypot(ex-x,ez-z)>9){const r=routeWeg(ex,ez,dx,dz);return r&&[{x:ex,z:ez},...r];}}
  return routeWeg(x,z,dx,dz);}
function routeWeg(x,z,dx,dz){const best=(x,z)=>{let b=null,q=1e9;const i0=Math.round(x/P+4),j0=Math.round(z/P+4);for(let r=0;r<22&&!b;r+=r<3?3:5)for(let i=i0-r-1;i<=i0+r+1;i++)for(let j=j0-r-1;j<=j0+r+1;j++)if(inN(i,j)&&KW[ni(i,j)]){const d=hypot(X(i)-x,X(j)-z);if(d<q){q=d;b=[i,j];}}return b;};
  const s=best(x,z),e=best(dx,dz);if(!s||!e)return null;const van=new Int32Array(MA*MB).fill(-1),D=new Float32Array(MA*MB).fill(1e9),ri=new Int8Array(MA*MB).fill(-1),bak=[[]];const zet=(k,d)=>{const i=floor(d/16);(bak[i]=bak[i]||[]).push([k,d]);};
  const E=ni(e[0],e[1]),B=ni(s[0],s[1]);D[B]=0;zet(B,0);for(let i=0;i<bak.length;i++){const l=bak[i];if(!l)continue;while(l.length){const [k,d]=l.pop();if(d>D[k])continue;if(k===E){i=bak.length;break;}const ki=k%MA+A0,kj=floor(k/MA)+B0;for(let r=0;r<4;r++)if(weg(ki,kj,r)){const n=ni(ki+RI[r][0],kj+RI[r][1]),nd=d+P+(ri[k]>=0&&ri[k]!==r?16:0);if(nd<D[n]){D[n]=nd;van[n]=k;ri[n]=r;zet(n,nd);}}}}
  if(D[E]>1e8)return null;if(E===B)return[{x:dx,z:dz}];const p=[];for(let k=E;k>=0;k=van[k]){p.push({x:X(k%MA+A0),z:X(floor(k/MA)+B0)});if(k===B)break;}p.reverse();
  // niet eerst terug of te ver door
  const knip=(p,x,z)=>{while(p.length>1){const [a,b]=p,l=hypot(b.x-a.x,b.z-a.z),t=((x-a.x)*(b.x-a.x)+(z-a.z)*(b.z-a.z))/l/l,o=abs((x-a.x)*(b.z-a.z)-(z-a.z)*(b.x-a.x))/l;if(t>0&&o<26){p[0]={x:a.x+(b.x-a.x)*min(1,t),z:a.z+(b.z-a.z)*min(1,t)};if(t>=1){p.shift();continue;}}break;}};
  knip(p,x,z);p.reverse();knip(p,dx,dz);p.reverse();p.push({x:dx,z:dz});return p;}
// ── De kaart als tekening ──
const KM=.5;function tekenKaart(){const c=document.createElement('canvas');c.width=NA*P*KM;c.height=NB*P*KM;const g=c.getContext('2d'),q=(v,o)=>(v-o)*KM,ox=X(A0),oz=X(B0),n=TEL?16:8,u={};
  const w=NA*P/n,h=NB*P/n,I=g.createImageData(w,h),D=I.data,L=(x,z)=>raw(x,z,u);
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){const x=ox+(i+.5)*n,z=oz+(j+.5)*n,y=L(x,z),k=(j*w+i)*4;let r;const t=T[ci(floor(x/P+4),floor(z/P+4))];
    if(y<ZEE){const d=sm(-9,-1.4,y);r=u.moeras>.3?[44,82,72]:[24+d*26,68+d*42,94+d*36];}else{r=u.moeras>.3?[78,92,58]:y<.25&&u.c<130?[196,178,132]:t==='bos'?[62,86,56]:t==='akker'?[128,124,78]:[88,108,70];
      if(u.q>.02){const s=(raw(x+n,z)-raw(x-n,z)+raw(x,z+n)-raw(x,z-n))/n*.45,m=min(1,y/120);r=[88+m*70,104+m*48,72+m*68].map(v=>v*(1-s*.55));}}
    D[k]=r[0];D[k+1]=r[1];D[k+2]=r[2];D[k+3]=255;}
  const t=document.createElement('canvas');t.width=w;t.height=h;t.getContext('2d').putImageData(I,0,0);g.imageSmoothingEnabled=true;g.drawImage(t,0,0,c.width,c.height);
  for(let b=B0;b<B0+NB;b++)for(let a=A0;a<A0+NA;a++)if(nieuw(a,b)){g.fillStyle='#565a5f';g.fillRect(q(X(a),ox),q(X(b),oz),32,32);const m=T[ci(a,b)];g.fillStyle=/park/.test(m)&&!/parkeer/.test(m)?'#4f6e45':/villa|huis/.test(m)?'#4d5a45':'#33373c';g.fillRect(q(X(a)+9,ox),q(X(b)+9,oz),23,23);}
  g.strokeStyle='#d9d5c8';g.lineWidth=2.6;g.beginPath();for(let j=B0;j<B0+MB;j++)for(let i=A0;i<A0+MA;i++){if(WH[ni(i,j)]&&!(nieuw(i,j)&&nieuw(i,j-1))){g.moveTo(q(X(i),ox),q(X(j),oz));g.lineTo(q(X(i+1),ox),q(X(j),oz));}if(WV[ni(i,j)]&&!(nieuw(i,j)&&nieuw(i-1,j))){g.moveTo(q(X(i),ox),q(X(j),oz));g.lineTo(q(X(i),ox),q(X(j+1),oz));}}g.stroke();
  return c;}
return{P,NA,NB,A0,B0,ZEE,X,BX,KM,NAMEN,T,H,raw,bodem,kustlijn:(x,z)=>kustlijn(x,z,afstand(x,z)),soort,stad,nieuw,weg,magR,opWeg,grond,tik,gras,doosRij,route,tekenKaart,dekken,cel,maakBomen,bouwVer,zetGat,gatT,MATLAND,VER,kant,KW,ni,inN,hs,fb,zetMal:m=>{MAL=m;},
  grens:{x0:X(A0)+70,x1:X(A0+NA)-70,z0:X(B0)+70,z1:X(B0+NB)-70}};
};
