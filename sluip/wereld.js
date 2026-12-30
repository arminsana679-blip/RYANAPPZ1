// 🏮 Sluipnacht, deel 1: de wereld. Huis, tuin, zolder, straat, school en figuren worden hier zelf gebouwd.
window.Wereld=function(R,TEL){
'use strict';
const {PI,sin,cos,abs,min,max,hypot,floor}=Math;
let zaad=77123;const rnd=()=>{zaad=(zaad*16807)%2147483647;return zaad/2147483647;},rt=(a,b)=>a+rnd()*(b-a),rk=a=>a[floor(rnd()*a.length)];
const S=new THREE.Scene(),V=(x,y,z)=>new THREE.Vector3(x,y,z);
const HOOG=2.6;

// ── Bouwer: plakt veel vormen aan elkaar tot één vorm (snel op telefoons) ──
const _q=new THREE.Quaternion(),_e=new THREE.Euler();
const mat=(x,y,z,rx=0,ry=0,rz=0,s=1)=>new THREE.Matrix4().compose(V(x,y,z),_q.setFromEuler(_e.set(rx,ry,rz)),V(s,s,s));
class Bouw{
  constructor(){this.p=[];this.n=[];this.c=[];this.s=[];this.soort=0;this.M=null;}
  vorm(g,m,kleur){g=g.index?g.toNonIndexed():g;if(m)g.applyMatrix4(m);if(this.M)g.applyMatrix4(this.M);const k=new THREE.Color(kleur),P=g.attributes.position,N=g.attributes.normal;
    for(let i=0;i<P.count;i++){this.p.push(P.getX(i),P.getY(i),P.getZ(i));this.n.push(N.getX(i),N.getY(i),N.getZ(i));this.c.push(k.r,k.g,k.b);this.s.push(this.soort);}return this;}
  // blok met zachte randen
  zb(x,y,z,w,h,d,kleur,r=.03,ry=0,rx=0,rz=0){r=min(r,w/2.01,h/2.01,d/2.01);const g=new THREE.BoxGeometry(1,1,1,3,3,3),P=g.attributes.position,N=g.attributes.normal,a=[w/2,h/2,d/2];
    for(let i=0;i<P.count;i++){const v=[P.getX(i),P.getY(i),P.getZ(i)],b=v.map((q,j)=>Math.sign(q)*(a[j]-r)),e=v.map(q=>abs(q)>.4?Math.sign(q):0),l=hypot(...e)||1;P.setXYZ(i,b[0]+e[0]/l*r,b[1]+e[1]/l*r,b[2]+e[2]/l*r);N.setXYZ(i,e[0]/l,e[1]/l,e[2]/l);}
    return this.vorm(g,mat(x,y,z,rx,ry,rz),kleur);}
  blok(x,y,z,w,h,d,kleur,ry=0,rx=0,rz=0){return this.vorm(new THREE.BoxGeometry(w,h,d),mat(x,y,z,rx,ry,rz),kleur);}
  buis(x,y,z,r1,r2,h,kleur,n=12,rx=0,rz=0){return this.vorm(new THREE.CylinderGeometry(r1,r2,h,n),mat(x,y,z,rx,0,rz),kleur);}
  pil(x,y,z,r,l,kleur,rx=0,rz=0){return this.vorm(new THREE.CapsuleGeometry(r,l,4,10),mat(x,y,z,rx,0,rz),kleur);}
  ell(x,y,z,a,b,c,kleur,n=3,rx=0,ry=0,rz=0){return this.vorm(new THREE.SphereGeometry(1,n*5,n*3).scale(a,b,c),mat(x,y,z,rx,ry,rz),kleur);}
  vier(a,b,c,d,n,kleur){const k=new THREE.Color(kleur),u=b.map((q,i)=>q-a[i]),v=c.map((q,i)=>q-a[i]),dot=(u[1]*v[2]-u[2]*v[1])*n[0]+(u[2]*v[0]-u[0]*v[2])*n[1]+(u[0]*v[1]-u[1]*v[0])*n[2];
    const N=V(...n);let L=(dot>=0?[a,b,c,a,c,d]:[a,c,b,a,d,c]).map(q=>V(...q));if(this.M){L.forEach(q=>q.applyMatrix4(this.M));N.transformDirection(this.M);}
    for(const q of L){this.p.push(q.x,q.y,q.z);this.n.push(N.x,N.y,N.z);this.c.push(k.r,k.g,k.b);this.s.push(this.soort);}return this;}
  vlak(x0,z0,x1,z1,y,kleur,op=1){return this.vier([x0,y,z0],[x1,y,z0],[x1,y,z1],[x0,y,z1],[0,op,0],kleur);}
  als(n,doe){const o=this.soort;this.soort=n;doe(this);this.soort=o;return this;}
  op(x,z,ry,doe,y=0){const o=this.M,m=mat(x,y,z,0,ry,0);this.M=o?o.clone().multiply(m):m;doe(this);this.M=o;return this;}
  klaar(){const g=new THREE.BufferGeometry(),f=(n,a,s)=>g.setAttribute(n,new THREE.BufferAttribute(new Float32Array(a),s));f('position',this.p,3);f('normal',this.n,3);f('color',this.c,3);f('soort',this.s,1);g.computeBoundingSphere();return g;}
}
// soorten: 1 planken, 2 tegels, 3 tapijt, 4 gras, 5 asfalt, 6 baksteen, 7 blad, 8 streepjesbehang, 9 licht, 10 stoeptegel, 11 bloemetjesbehang, 12 houtnerf, 13 dakpan
const U={voet:{value:V(0,0,0)},snij:{value:0},t:{value:0}};
const stof=(snij,extra)=>{const m=new THREE.MeshStandardMaterial(Object.assign({vertexColors:true,roughness:.86,metalness:0},extra));
  m.onBeforeCompile=q=>{Object.assign(q.uniforms,{uVoet:U.voet,uSnij:U.snij,uT:U.t});
    q.vertexShader=q.vertexShader.replace('#include <common>','#include <common>\nattribute float soort;varying float vS;varying vec3 vW;varying vec3 vNw;').replace('#include <project_vertex>','#include <project_vertex>\nvS=soort;vW=(modelMatrix*vec4(transformed,1.)).xyz;vNw=mat3(modelMatrix)*normal;');
    q.fragmentShader=q.fragmentShader.replace('#include <common>',`#include <common>
      varying float vS;varying vec3 vW;varying vec3 vNw;uniform vec3 uVoet;uniform float uSnij,uT;
      float hs(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
      float rs(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}`)
     .replace('#include <color_fragment>',`#include <color_fragment>
      ${snij?`if(uSnij>.5&&vW.y>uVoet.y+.7){vec3 e=uVoet+vec3(0.,.7,0.)-cameraPosition;float L=length(e);e/=L;float t=dot(vW-cameraPosition,e);float r=length(vW-cameraPosition-e*t);if(t<L-.25&&r<mix(1.75,1.35,hs(gl_FragCoord.xy)))discard;}`:''}
      vec3 N0=abs(vNw);vec2 w=N0.y>.6?vW.xz:(N0.x>N0.z?vW.zy:vW.xy);float s=floor(vS+.5),ver=smoothstep(26.,5.,length(vViewPosition)),g=rs(w*.7),f=rs(w*11.);
      if(s==1.){vec2 q=vec2(w.x/.17,w.y);float rij=floor(q.x),st=floor(q.y/1.5+hs(vec2(rij,3.))*4.);float k=hs(vec2(rij,st));diffuseColor.rgb*=.78+.34*k;diffuseColor.rgb*=1.+(rs(vec2(w.x*42.,w.y*2.4+k*9.))-.5)*.32*ver;diffuseColor.rgb*=1.-.4*ver*smoothstep(.44,.5,abs(fract(q.x)-.5));}
      else if(s==2.){vec2 q=fract(w/.4);diffuseColor.rgb*=.92+.12*hs(floor(w/.4));diffuseColor.rgb*=1.-.3*ver*step(.47,max(abs(q.x-.5),abs(q.y-.5)));}
      else if(s==3.){diffuseColor.rgb*=.86+.2*g+.3*(rs(w*48.)-.5)*ver;}
      else if(s==4.){diffuseColor.rgb*=.66+.5*g+.55*(rs(w*vec2(26.,17.))-.5)*ver;}
      else if(s==5.){diffuseColor.rgb*=.8+.3*g+.3*(rs(w*30.)-.5)*ver;}
      else if(s==6.){vec2 q=vec2(w.x/.24+.5*mod(floor(w.y/.085),2.),w.y/.085);diffuseColor.rgb*=.8+.32*hs(floor(q));vec2 r=fract(q);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.5,.45,.45),.55*ver*max(step(.94,r.x),step(.86,r.y)));}
      else if(s==7.){diffuseColor.rgb*=.5+.8*rs(vW.xy*5.+vW.z*4.);}
      else if(s==8.){diffuseColor.rgb*=1.-.13*step(.5,fract(w.x/.24))+.05*(f-.5);}
      else if(s==10.){diffuseColor.rgb*=.9+.14*hs(floor(w/.5));vec2 q=abs(fract(w/.5)-.5);diffuseColor.rgb*=1.-.3*ver*step(.47,max(q.x,q.y));}
      else if(s==11.){vec2 q=w/.42;q.x+=.5*mod(floor(q.y),2.);vec2 r=fract(q)-.5;float a=atan(r.y,r.x),b=length(r);float bl=smoothstep(.02,-.02,b-.17-.05*cos(a*5.));diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.35,.95,.8)+.05,bl*.55);diffuseColor.rgb*=1.-.3*smoothstep(.06,.04,b);}
      else if(s==12.){diffuseColor.rgb*=.84+.3*rs(vec2(w.x*3.+w.y*.6,w.y*26.));}
      else if(s==13.){vec2 q=vec2(vW.x/.3,vW.y/.16);diffuseColor.rgb*=.75+.3*hs(floor(vec2(q.x+.5*mod(floor(q.y),2.),q.y)));diffuseColor.rgb*=1.-.4*step(.82,fract(q.y))*ver;}
      else if(s!=9.)diffuseColor.rgb*=.94+.1*g;`)
     .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\nif(vS>8.5&&vS<9.5)totalEmissiveRadiance+=vColor*1.15;');};
  m.customProgramCacheKey=()=>'sluip'+snij;return m;};
const MAT=stof(true),MATP=stof(false),MATL=stof(true,{side:THREE.DoubleSide});

// ── Botsen: rechthoeken in vakjes ──
const VX=-80,VZ=-120,VC=4,vakken=new Map(),alles=[];
function doos(x0,x1,z0,z1,h,o={}){const d=Object.assign({x0,x1,z0,z1,h},o);alles.push(d);for(let a=floor((x0-VX)/VC);a<=floor((x1-VX)/VC);a++)for(let b=floor((z0-VZ)/VC);b<=floor((z1-VZ)/VC);b++){const k=a*1000+b;if(!vakken.has(k))vakken.set(k,[]);vakken.get(k).push(d);}return d;}
const buurt=(x,z)=>vakken.get(floor((x-VX)/VC)*1000+floor((z-VZ)/VC))||[];
function rond(x,z){const u=new Set();for(const dx of [-1.6,1.6])for(const dz of [-1.6,1.6])for(const d of buurt(x+dx,z+dz))u.add(d);return u;}
function duw(o,r,buk){let raak=false;for(const d of rond(o.x,o.z)){if(d.open||(buk&&d.onder))continue;const px=max(d.x0,min(o.x,d.x1)),pz=max(d.z0,min(o.z,d.z1)),dx=o.x-px,dz=o.z-pz,q=dx*dx+dz*dz;if(q>=r*r)continue;raak=true;
    if(q>1e-7){const l=Math.sqrt(q);o.x=px+dx/l*r;o.z=pz+dz/l*r;}else{const l=[o.x-d.x0,d.x1-o.x,o.z-d.z0,d.z1-o.z],i=l.indexOf(min(...l));if(i===0)o.x=d.x0-r;if(i===1)o.x=d.x1+r;if(i===2)o.z=d.z0-r;if(i===3)o.z=d.z1+r;}}return raak;}
function onder(x,z){for(const d of buurt(x,z))if(d.onder&&x>d.x0&&x<d.x1&&z>d.z0&&z<d.z1)return true;return false;}
function dicht(x,z,h=1.3){for(const d of buurt(x,z))if(!d.open&&d.h>h&&x>d.x0&&x<d.x1&&z>d.z0&&z<d.z1)return true;return false;}
function zicht(x0,z0,x1,z1,h){const l=hypot(x1-x0,z1-z0),n=Math.ceil(l/.14);for(let i=1;i<n;i++)if(dicht(x0+(x1-x0)*i/n,z0+(z1-z0)*i/n,h))return false;return true;}

// ── Gebouwen: kamers opgeven, de muren maakt hij zelf ──
const deuren=[],lampen=[],plekken={},gebouwen=[];
const groep=(naam)=>{const g=new THREE.Group();g.name=naam;S.add(g);return g;};
function gebouw(naam,ox,oz,kamers,gaten,o){
  const schil=new Bouw(),binnen=new Bouw(),plafond=new Bouw(),G={naam,ox,oz,groep:groep(naam),binnenG:new THREE.Group(),plafondG:new THREE.Group(),kamers:kamers.map(k=>({...k,x0:k.x0+ox,x1:k.x1+ox,z0:k.z0+oz,z1:k.z1+oz}))};
  G.x0=min(...G.kamers.map(k=>k.x0));G.x1=max(...G.kamers.map(k=>k.x1));G.z0=min(...G.kamers.map(k=>k.z0));G.z1=max(...G.kamers.map(k=>k.z1));
  G.groep.add(G.binnenG,G.plafondG);gebouwen.push(G);const M0=mat(ox,0,oz);[schil,binnen,plafond].forEach(b=>b.M=M0);
  const bij=(x,z)=>kamers.find(k=>x>k.x0&&x<k.x1&&z>k.z0&&z<k.z1),gedaan=new Set();
  for(const k of kamers){binnen.als(k.vs,b=>b.vlak(k.x0,k.z0,k.x1,k.z1,.02,k.vl));plafond.vlak(k.x0,k.z0,k.x1,k.z1,HOOG-.01,o.plafond||'#cfc8d8',-1);
    const mx=(k.x0+k.x1)/2,mz=(k.z0+k.z1)/2;if(k.lamp!==0){lampen.push({x:mx+ox,y:2.1,z:mz+oz,k:k.lk||'#ffbd73',i:k.lamp||9,G});binnen.op(mx,mz,0,b=>{plafond.buis(mx,2.45,mz,.015,.015,.3,'#2a2238',5);plafond.buis(mx,2.24,mz,.08,.23,.2,k.kap||'#e2773d',16);plafond.als(9,p=>p.ell(mx,2.15,mz,.09,.07,.09,k.lk||'#ffd79a',2));});}
    for(const [as,c,a,e] of [['x',k.z0,k.x0,k.x1],['x',k.z1,k.x0,k.x1],['z',k.x0,k.z0,k.z1],['z',k.x1,k.z0,k.z1]]){
      const kn=new Set([a,e]);for(const q of kamers)if(as==='x'?q.z0===c||q.z1===c:q.x0===c||q.x1===c)for(const v of as==='x'?[q.x0,q.x1]:[q.z0,q.z1])if(v>a&&v<e)kn.add(v);const L=[...kn].sort((x,y)=>x-y);
      for(let i=0;i<L.length-1;i++){const sl=as+c.toFixed(1)+'/'+L[i].toFixed(1)+'/'+L[i+1].toFixed(1);if(gedaan.has(sl))continue;gedaan.add(sl);wand(as,c,L[i],L[i+1]);}}}
  function wand(as,c,a,e){const m=(a+e)/2,D=.09,K=[as==='x'?bij(m,c-.2):bij(c-.2,m),as==='x'?bij(m,c+.2):bij(c+.2,m)];
    const gs=gaten.filter(g=>as==='x'?abs(g.z-c)<.05&&g.x>a&&g.x<e&&g.as!=='z':abs(g.x-c)<.05&&g.z>a&&g.z<e&&g.as!=='x').map(g=>({...g,op:as==='x'?g.x:g.z,b:g.b||1.05})).sort((p,q)=>p.op-q.op);
    const P=(l,y,d)=>as==='x'?[l,y,c+d]:[c+d,y,l],nr=q=>as==='x'?[0,0,q]:[q,0,0],ln=q=>as==='x'?[q,0,0]:[0,0,q];
    const stuk=(p,q,y0,y1)=>{for(const z of [-1,1]){const R=K[z<0?0:1],kl=R?R.kl:o.buiten,s=R?(R.s??0):(o.bs??6),d=z*D;const ps=[[y0,y1,kl,s]];
        if(R&&R.lam&&y0<.9){ps.length=0;ps.push([y0,min(.9,y1),R.lam,12]);if(y1>.9)ps.push([.9,y1,kl,s]);}
        for(const [u,v,kk,ss] of ps)schil.als(ss,b=>b.vier(P(p,u,d),P(q,u,d),P(q,v,d),P(p,v,d),nr(z),kk));
        if(R&&y0===0){const t=d+z*.02,h=.12;schil.vier(P(p,0,t),P(q,0,t),P(q,h,t),P(p,h,t),nr(z),R.plint||'#efe6da').vier(P(p,h,d),P(q,h,d),P(q,h,t),P(p,h,t),[0,1,0],R.plint||'#efe6da');}
        if(R&&R.lam&&y0<.9&&y1>.9){const t=d+z*.025;schil.vier(P(p,.88,t),P(q,.88,t),P(q,.94,t),P(p,.94,t),nr(z),R.plint||'#efe6da').vier(P(p,.94,d),P(q,.94,d),P(q,.94,t),P(p,.94,t),[0,1,0],R.plint||'#efe6da');}}
      schil.vier(P(p,y1,-D),P(q,y1,-D),P(q,y1,D),P(p,y1,D),[0,1,0],'#1d1733');if(y0>0)schil.vier(P(p,y0,-D),P(q,y0,-D),P(q,y0,D),P(p,y0,D),[0,-1,0],'#d8cdbf');
      if(y0===0&&y1===HOOG){if(p>a-.05)schil.vier(P(p,0,-D),P(p,2.1,-D),P(p,2.1,D),P(p,0,D),ln(-1),'#e6dccd');if(q<e+.05)schil.vier(P(q,0,-D),P(q,2.1,-D),P(q,2.1,D),P(q,0,D),ln(1),'#e6dccd');}
      if(y0<1){if(as==='x')doos(p+ox,q+ox,c-D+oz,c+D+oz,y1);else doos(c-D+ox,c+D+ox,p+oz,q+oz,y1);}};
    let l=a-(D-.001);const eind=e+(D-.001);
    for(const g of gs){const p=g.op-g.b/2,q=g.op+g.b/2;stuk(l,p,0,HOOG);l=q;
      if(g.t==='raam'){stuk(p,q,0,.95);stuk(p,q,2.05,HOOG);const w=q-p,wx=as==='x'?g.op:c,wz=as==='x'?c:g.op;if(as==='x')doos(p+ox,q+ox,c-D+oz,c+D+oz,HOOG);else doos(c-D+ox,c+D+ox,p+oz,q+oz,HOOG);
        const bui=K[1]?-1:1,ry=(as==='x'?0:PI/2)+(bui<0?PI:0);schil.op(wx,wz,ry,b=>{ // +z = buitenkant
          b.als(9,b=>b.vier([-w/2,.95,.02],[w/2,.95,.02],[w/2,2.05,.02],[-w/2,2.05,.02],[0,0,1],o.raam||'#ffb24d').vier([-w/2,.95,-.02],[w/2,.95,-.02],[w/2,2.05,-.02],[-w/2,2.05,-.02],[0,0,-1],'#233a72'));
          for(const z of [-.05,.05]){b.blok(0,1.5,z,.05,1.1,.04,'#f3ece0').blok(0,1.55,z,w,.045,.04,'#f3ece0');for(const s of [-1,1])b.blok(s*(w/2-.03),1.5,z*1.9,.07,1.12,.06,'#f3ece0');b.blok(0,2.04,z*1.9,w,.07,.06,'#f3ece0').blok(0,.96,z*2.6,w+.14,.05,.16,'#f3ece0');}
          const gk=g.gordijn||'#b5476a';for(const s of [-1,1])for(let i=0;i<4;i++)binnen.op(wx,wz,ry,b=>b.pil(s*(w/2+.16-i*.075),1.5,-.17,.045,1.35,gk));binnen.op(wx,wz,ry,b=>b.buis(0,2.26,-.17,.018,.018,w+.7,'#8a6a3a',8,0,PI/2));});
      }else{stuk(p,q,2.1,HOOG);const w=g.b;for(const z of [-1,1]){const t=z*(D+.02);for(const s of [p-.03,q+.03])schil.op(as==='x'?s:c+t,as==='x'?c+t:s,as==='x'?0:PI/2,b=>b.blok(0,1.06,0,.09,2.12,.04,'#f3ece0'));schil.op(as==='x'?g.op:c+t,as==='x'?c+t:g.op,as==='x'?0:PI/2,b=>b.blok(0,2.14,0,w+.15,.09,.04,'#f3ece0'));}
        if(g.t==='deur')deur(as,c,p,q,g);}}
    stuk(l,eind,0,HOOG);}
  function deur(as,c,p,q,g){const w=q-p-.02,b=new Bouw(),kl=g.kl||'#a5673f',b2=g.kl2||'#8c5433';b.soort=12;b.blok(w/2,1.04,0,w,2.06,.05,kl);for(const z of [-.03,.03])for(const y of [.55,1.5])b.zb(w/2,y,z,w*.68,y<1?.72:.86,.025,b2,.02);b.soort=0;for(const z of [-.07,.07])b.ell(w-.1,1,z,.035,.035,.035,'#e9b949',2);
    const h=new THREE.Group(),m=new THREE.Mesh(b.klaar(),MAT);m.castShadow=true;m.receiveShadow=true;h.add(m);const wx=(as==='x'?p+.01:c)+ox,wz=(as==='x'?c:q-.01)+oz,ry=as==='x'?0:PI/2;h.position.set(wx,0,wz);h.rotation.y=ry;G.groep.add(h);
    const d={id:g.id,naam:g.naam||'deur',slot:g.slot||null,h,ry,open:0,wil:0,kant:1,x:(as==='x'?(p+q)/2:c)+ox,z:(as==='x'?c:(p+q)/2)+oz,as,t:0};d.doos=as==='x'?doos(p+ox,q+ox,c-.06+oz,c+.06+oz,2.1,{deur:d}):doos(c-.06+ox,c+.06+ox,p+oz,q+oz,2.1,{deur:d});deuren.push(d);}
  // meubels: b = bouwer in het midden van het meubel, w/d = maat voor botsen
  G.zet=(x,z,ry,w,d,h,doe,op={})=>{binnen.op(x,z,ry,doe);if(w){const dw=abs(sin(ry))>.7,a=dw?d:w,c=dw?w:d;doos(x-a/2+ox,x+a/2+ox,z-c/2+oz,z+c/2+oz,h,op);}};
  G.plek=(id,x,z,y=1)=>{plekken[id]={x:x+ox,z:z+oz,y};};
  G.binnen=binnen;G.schil=schil;G.plafond=plafond;
  G.klaar=()=>{const m=(b,wie,sch)=>{const q=new THREE.Mesh(b.klaar(),MAT);q.castShadow=sch;q.receiveShadow=true;wie.add(q);};m(schil,G.groep,true);m(binnen,G.binnenG,true);m(plafond,G.plafondG,false);};
  return G;}

// ── Meubels ──
const HOUT='#9a6237',DH='#6b4026',M={
  bed:(kl,kl2,w=1.15,l=2.1)=>b=>{b.soort=12;for(const [x,z] of [[-1,-1],[1,-1],[-1,1],[1,1]])b.buis(x*(w/2-.06),.32,z*(l/2-.06),.045,.04,.64,DH);b.zb(0,.68,0,w,.12,l,HOUT).zb(0,.95,-l/2,w+.08,.95,.08,HOUT,.03).zb(0,.75,l/2,w+.08,.5,.08,HOUT,.03);b.soort=3;b.zb(0,.82,0,w-.06,.2,l-.12,'#f4eee6',.07);b.zb(0,.87,.28,w+.04,.2,l*.68,kl,.08).zb(0,.965,-l*.12,w+.05,.05,.3,kl2,.02);b.soort=0;if(w>1.5)for(const s of [-1,1])b.zb(s*w*.24,.98,-l*.36,w*.4,.14,.4,'#fff',.07);else b.zb(0,.98,-l*.36,w*.62,.14,.4,'#fff',.07);},
  bureau:(w=1.3,laptop=true)=>b=>{b.soort=12;b.zb(0,.74,0,w,.05,.62,HOUT);b.zb(w/2-.22,.37,0,.42,.7,.56,DH);b.blok(-w/2+.04,.36,0,.05,.72,.56,DH);for(const y of [.2,.42,.62])b.zb(w/2-.22,y,.285,.36,.17,.03,HOUT,.01);b.soort=0;for(const y of [.2,.42,.62])b.ell(w/2-.22,y,.315,.022,.022,.022,'#e9b949',1);if(laptop)M.laptop(b,-.15,.77);},
  laptop:(b,x,y)=>{b.zb(x,y+.01,.05,.36,.022,.25,'#3b4152',.008).zb(x,y+.14,-.1,.36,.24,.018,'#3b4152',.008,0,-.22);b.als(9,b=>b.blok(x,y+.142,-.088,.32,.2,.004,'#58c7ff',0,-.22));},
  stoel:(kl='#c2783f')=>b=>{b.soort=12;for(const [x,z] of [[-1,-1],[1,-1],[-1,1],[1,1]])b.buis(x*.17,.22,z*.17,.022,.018,.44,DH);b.zb(0,.46,0,.42,.05,.42,kl).zb(0,.78,-.19,.4,.3,.04,kl).buis(-.17,.62,-.19,.02,.02,.5,DH).buis(.17,.62,-.19,.02,.02,.5,DH);},
  tafel:(w,d,kl=HOUT)=>b=>{b.soort=12;b.zb(0,.76,0,w,.07,d,kl);for(const [x,z] of [[-1,-1],[1,-1],[-1,1],[1,1]])b.buis(x*(w/2-.1),.37,z*(d/2-.1),.05,.035,.74,DH);},
  kast:(w,h,kl=HOUT)=>b=>{b.soort=12;b.zb(0,h/2,0,w,h,.6,DH,.02);for(const s of [-1,1])b.zb(s*w/4,h/2,.3,w/2-.05,h-.14,.04,kl,.015);b.soort=0;for(const s of [-1,1])b.pil(s*.06,h/2,.345,.014,.12,'#e9b949');},
  boeken:(w,h)=>b=>{b.soort=12;b.blok(0,h/2,-.15,w,h,.03,DH);for(const s of [-1,1])b.blok(s*(w/2-.02),h/2,0,.04,h,.32,HOUT);const n=floor(h/.38);for(let i=0;i<=n;i++)b.blok(0,.03+i*(h-.06)/n,0,w,.035,.32,HOUT);b.soort=0;for(let i=0;i<n;i++){let x=-w/2+.07;while(x<w/2-.09){const d=rt(.03,.06),q=rt(.18,.29);if(rnd()<.88)b.blok(x+d/2,.05+i*(h-.06)/n+q/2,.02,d*.9,q,.21,rk(['#c8472f','#e2a33a','#2f7f86','#6a4b9a','#efe2c4','#3d6b45','#d86f8d','#27406f']));x+=d;}}},
  bank:(kl,w=2.1)=>b=>{b.soort=3;b.zb(0,.3,0,w,.3,.85,kl,.08).zb(0,.62,-.34,w,.62,.22,kl,.1);for(const s of [-1,1]){b.zb(s*(w/2-.02),.42,0,.22,.52,.88,kl,.1);b.zb(s*w*.21,.5,.05,w*.4,.17,.62,kl,.07);}b.soort=8;b.zb(-w*.3,.72,-.12,.4,.38,.14,'#f2c14e',.06,.2,-.3);},
  plant:(s=1)=>b=>{b.buis(0,.17*s,0,.19*s,.14*s,.34*s,'#d86a45',14);b.soort=7;for(let i=0;i<11;i++){const a=i*2.4,h=rt(.5,1.05)*s;b.ell(sin(a)*.2*s,.3*s+h*.5,cos(a)*.2*s,.07*s,h*.45,.03*s,rk(['#3f8f55','#58a868','#2f7a52']),2,cos(a)*.45,a,-sin(a)*.45);}},
  kluis:()=>b=>{b.zb(0,.38,0,.68,.72,.6,'#4a5468',.04).zb(0,.38,.3,.58,.62,.05,'#66728a',.02);b.buis(.06,.4,.34,.1,.1,.05,'#d6dbe6',20,PI/2);for(let i=0;i<3;i++)b.blok(.06,.4,.375,.2,.02,.015,'#8e98ad',0,0,i*PI/3);b.als(9,b=>b.blok(-.18,.52,.33,.12,.06,.01,'#ff5a4d'));for(const [x,z] of [[-1,-1],[1,-1],[-1,1],[1,1]])b.buis(x*.26,.02,z*.22,.04,.04,.05,'#2b303c',8);},
  kist:(kl='#b04a3a')=>b=>{b.soort=12;b.zb(0,.24,0,.95,.46,.55,kl,.03);b.vorm(new THREE.CylinderGeometry(.28,.28,.95,16,1,false,0,PI),mat(0,.46,0,0,0,PI/2),kl);b.soort=0;for(const s of [-1,1])b.zb(s*.36,.26,0,.07,.5,.58,'#e9b949',.01);b.zb(0,.42,.29,.14,.16,.05,'#e9b949',.02);},
  kleed:(w,d,k1,k2)=>b=>{b.soort=3;b.zb(0,.03,0,w,.03,d,k1,.012).zb(0,.036,0,w-.25,.03,d-.25,k2,.012).zb(0,.042,0,w-.4,.03,d-.4,k1,.012);},
  schilderij:(k1,k2,w=.7,h=.5)=>b=>{b.zb(0,1.6,0,w,h,.04,'#b98a3c',.012).blok(0,1.6,.022,w-.1,h-.1,.01,k1);b.ell(w*.12,1.6+h*.1,.025,.08,.08,.008,'#ffe9a8',2).ell(-w*.1,1.6-h*.32,.024,w*.32,h*.26,.008,k2,2);},
  aanrecht:(w,extra)=>b=>{b.soort=0;b.zb(0,.43,0,w,.86,.58,'#3f8c8a',.02);b.soort=2;b.zb(0,.89,.01,w,.05,.64,'#e9dfcf',.015);b.soort=0;const n=Math.round(w/.55);for(let i=0;i<n;i++){const x=-w/2+(i+.5)*w/n;b.zb(x,.45,.295,w/n-.05,.68,.025,'#57aaa5',.01).pil(x+w/n*.32,.66,.32,.011,.09,'#e9b949');}if(extra)extra(b);},
  koelkast:()=>b=>{b.zb(0,.92,0,.72,1.84,.66,'#f2ece2',.06).blok(0,1.22,.335,.68,.015,.01,'#b8afa2');b.pil(.26,1.5,.36,.015,.3,'#b9c2cf').pil(.26,.85,.36,.015,.4,'#b9c2cf');b.blok(-.12,1.52,.338,.16,.2,.006,'#fff3a6',0,0,.08).ell(-.12,1.6,.345,.018,.018,.012,'#e2463c',1);},
  doos:(k,s=.5)=>b=>{b.zb(0,s*.4,0,s,s*.8,s*.9,k,.015).blok(0,s*.805,0,.07,.006,s*.9,'#d9b884');},
  staande:()=>b=>{b.buis(0,.02,0,.16,.18,.04,DH,18).buis(0,.8,0,.015,.015,1.5,'#b98a3c',8);b.als(9,b=>b.buis(0,1.62,0,.13,.23,.3,'#ffc27a',18));},
};

// ── Het huis van Milo: beneden ──
const huis=gebouw('beneden',0,0,[
  {n:'woonkamer',x0:-8,z0:-1,x1:-2,z1:6,kl:'#7f3f5e',s:11,lam:'#54304a',vl:'#a86f43',vs:1,lamp:11},
  {n:'hal',x0:-2,z0:-1,x1:2,z1:6,kl:'#d59a4a',s:8,lam:'#7b4a2c',vl:'#94573a',vs:1},
  {n:'keuken',x0:2,z0:-1,x1:8,z1:6,kl:'#e9c46a',s:0,vl:'#d9cdb8',vs:2,lamp:11},
  {n:'werkkamer',x0:-8,z0:-6,x1:-2,z1:-1,kl:'#2f5d62',s:8,lam:'#5b3522',vl:'#7a4a30',vs:1},
  {n:'eetkamer',x0:-2,z0:-6,x1:8,z1:-1,kl:'#b5533c',s:11,lam:'#e6d3b3',vl:'#a86f43',vs:1,lamp:11}],
 [{x:0,z:6,t:'deur',slot:'huis',id:'voordeur',naam:'voordeur',kl:'#2f7f86',kl2:'#256a70',b:1.15},{x:-2,z:4.7,t:'deur'},{x:2,z:2.4,t:'deur'},{x:.85,z:-1,t:'open',b:1.7},{x:-7,z:-1,t:'deur'},{x:-2,z:-3.5,t:'deur'},{x:5.4,z:-1,t:'open',b:1.7},{x:6,z:-6,t:'deur',slot:'huis',id:'achterdeur',naam:'achterdeur',kl:'#2f7f86',kl2:'#256a70'},
  {x:-5,z:6,t:'raam',b:1.7},{x:5,z:6,t:'raam',b:1.5,gordijn:'#5aa9a4'},{x:-8,z:2.5,t:'raam',b:1.5},{x:8,z:2,t:'raam',b:1.4,gordijn:'#5aa9a4'},{x:-5,z:-6,t:'raam',b:1.4,gordijn:'#c98a3a'},{x:2.5,z:-6,t:'raam',b:1.6,gordijn:'#e6d3b3'},{x:-8,z:-3.5,t:'raam',b:1.2,gordijn:'#c98a3a'}],
 {buiten:'#a4553f'});
{const z=huis.zet;
 // hal met trap
 z(-1.35,1,0,1.2,3.9,2.4,b=>{b.soort=12;for(let i=0;i<13;i++){const y=(i+1)*.2;b.blok(0,y/2,1.8-i*.3,1.18,y,.3,i%2?'#8b5534':'#945c39').blok(0,y+.012,1.82-i*.3,1.2,.03,.33,'#b67a4a').als(3,b=>b.blok(0,y+.03,1.81-i*.3,.7,.02,.33,'#a03a4e'));}for(let i=0;i<13;i+=2)b.buis(.55,(i+1)*.2+.4,1.8-i*.3,.02,.02,.8,'#f3ece0',6);});
 z(.4,3.2,0,0,0,0,M.kleed(1.5,3.6,'#a03a4e','#e0b35a'));z(1.72,.5,-PI/2,1,.36,.8,b=>{b.soort=12;b.zb(0,.76,0,1,.05,.34,HOUT);for(const s of [-1,1])b.zb(s*.42,.37,0,.06,.74,.3,DH);b.soort=0;b.buis(-.2,.93,0,.07,.05,.28,'#5aa9a4',12);b.soort=7;for(let i=0;i<5;i++)b.ell(-.2+sin(i*1.3)*.09,1.18,cos(i*1.3)*.09,.06,.07,.06,rk(['#f2c14e','#ef7b6c','#fff']),2);});
 z(1.88,4.6,-PI/2,0,0,0,M.schilderij('#6fb1c9','#4e8a57'));z(1.88,5.4,-PI/2,0,0,0,b=>{for(let i=0;i<3;i++)b.buis(-.3+i*.3,1.7,.05,.015,.015,.1,'#e9b949',6,PI/2);b.zb(-.3,1.35,.1,.34,.7,.12,'#c94f3d',.06).zb(.3,1.4,.09,.3,.6,.12,'#31538f',.06);});
 // woonkamer
 z(-4.6,2,0,0,0,0,M.kleed(3.2,3.4,'#2f5d62','#d59a4a'));z(-4.6,2.9,PI,2.2,.9,.9,M.bank('#d9713c',2.2));z(-7.3,.7,PI/2,.9,.85,.9,M.bank('#5aa9a4',.95));z(-4.6,1.45,0,1.2,.65,.45,b=>{b.soort=12;b.zb(0,.42,0,1.2,.06,.62,DH);for(const s of [-1,1])b.zb(s*.45,.2,0,.07,.4,.5,DH);b.soort=0;b.buis(.25,.5,0,.045,.035,.1,'#fff',12).zb(-.25,.465,.05,.3,.03,.22,'#e2a33a',.01,.3);});
 z(-4.4,-.66,0,1.9,.42,.6,b=>{b.soort=12;b.zb(0,.27,0,1.9,.5,.4,DH);b.soort=0;b.zb(0,.98,-.02,1.35,.8,.06,'#171522',.02);b.als(9,b=>b.blok(0,.98,.014,1.25,.7,.004,'#3f6fd6').blok(-.2,.9,.018,.5,.3,.004,'#f2c14e').blok(.35,1.1,.018,.25,.25,.004,'#ef6b6b'));});
 z(-7.5,5.3,0,.5,.5,1,M.plant(1.3));z(-2.35,1.6,-PI/2,1.6,.34,2,M.boeken(1.6,2.1));z(-7.55,4.1,0,.4,.4,1.3,M.staande());z(-2.13,3.4,-PI/2,0,0,0,M.schilderij('#f2c14e','#c8472f',.8,.6));
 // keuken
 z(7.66,3.6,-PI/2,3.6,.62,.95,M.aanrecht(3.6,b=>{b.buis(.9,.925,.02,.1,.1,.012,'#2a2a33',18).buis(1.25,.925,.02,.1,.1,.012,'#2a2a33',18).buis(1.25,1.02,.02,.11,.1,.17,'#c94f3d',18);b.zb(-.6,.9,.02,.6,.05,.4,'#aeb9c6',.02).buis(-.6,1.05,-.2,.015,.015,.3,'#c9d2dc',8);b.zb(-1.4,1,0,.24,.2,.2,'#f2c14e',.05);}));
 z(7.82,3.6,-PI/2,0,0,0,b=>{for(let i=0;i<3;i++)b.zb(-1.35+i*.62,1.95,.02,.58,.62,.32,'#57aaa5',.02);});
 z(7.6,.95,-PI/2,.74,.7,1.9,M.koelkast());z(2.45,5.2,PI/2,1.2,.62,1.9,M.kast(1.2,1.95,'#57aaa5'));z(4.6,3.7,0,1.7,1,.8,M.tafel(1.7,1,'#d39a5e'),{onder:1});z(4.6,3.7,0,0,0,0,b=>{b.buis(0,.86,0,.17,.1,.12,'#fff',18);for(let i=0;i<5;i++)b.ell(sin(i*1.26)*.08,.94,cos(i*1.26)*.08,.055,.055,.055,rk(['#e2463c','#f2a13a','#7fb84a']),2);});
 z(3.45,3.9,PI/2,0,0,0,M.stoel('#57aaa5'));z(5.75,3.5,-PI/2,0,0,0,M.stoel('#57aaa5'));
 // werkkamer
 z(-5,-5.55,0,1.5,.65,.8,M.bureau(1.5));z(-5.1,-4.75,PI,0,0,0,M.stoel('#a03a4e'));z(-5,-3.4,0,0,0,0,M.kleed(2.8,1.9,'#8c3a45','#d6a75a'));z(-2.6,-5.6,0,.7,.62,.75,M.kluis());z(-7.8,-1.95,PI/2,0,0,0,M.schilderij('#33406f','#101a38'));z(-7.6,-5.3,PI/2,1.1,.34,2,M.boeken(1.1,2.1));z(-3.6,-1.32,PI,1.6,.36,2,M.boeken(1.6,2.1));
 // eetkamer
 z(2.2,-3.5,0,2.3,1.15,.8,M.tafel(2.3,1.15),{onder:1});for(const [x,q,r] of [[1.5,-4.35,0],[2.9,-4.35,0],[1.5,-2.65,PI],[2.9,-2.65,PI]])z(x,q,r,0,0,0,M.stoel());z(2.2,-3.5,0,0,0,0,b=>{b.zb(0,.805,0,.5,.02,1.16,'#e6d3b3',.005);for(const s of [-1,1])b.buis(s*.7,.81,0,.13,.1,.02,'#fff',18);b.buis(0,.92,0,.03,.04,.22,'#e9b949',10);b.als(9,b=>b.ell(0,1.08,0,.02,.045,.02,'#ffdf8a',2));});
 z(7.6,-3.2,-PI/2,1.4,.45,1,b=>{b.soort=12;b.zb(0,.45,0,1.4,.88,.42,DH);b.zb(-.35,.45,.21,.6,.7,.03,HOUT,.01).zb(.35,.45,.21,.6,.7,.03,HOUT,.01);b.soort=0;b.buis(.4,1,0,.09,.06,.24,'#5aa9a4',14).ell(-.35,.98,0,.1,.1,.1,'#e2a33a',3);});z(-1.6,-1.45,0,.5,.5,1,M.plant(1.2));
 huis.plek('briefje',7,.95);huis.plek('koekje',2.9,5.2,1);huis.plek('laptopPapa',-5.1,-5.1);huis.plek('kluisWerk',-2.6,-5.1,.5);huis.plek('trapOp',-1.35,3.5);huis.plek('trapOpUit',-.2,4.1);
}
// ── Boven ──
const BZ=-60,boven=gebouw('boven',0,BZ,[
  {n:'jouw kamer',x0:-8,z0:0,x1:-1.5,z1:6,kl:'#35679a',s:8,lam:'#e6d3b3',vl:'#a86f43',vs:1,lamp:11,kap:'#f2c14e'},
  {n:'overloop',x0:-1.5,z0:0,x1:2,z1:6,kl:'#d59a4a',s:8,lam:'#7b4a2c',vl:'#94573a',vs:1},
  {n:'gang boven',x0:-8,z0:-2.4,x1:8,z1:0,kl:'#d59a4a',s:8,lam:'#7b4a2c',vl:'#94573a',vs:1,lamp:10},
  {n:'slaapkamer van papa en mama',x0:2,z0:0,x1:8,z1:6,kl:'#a54f6d',s:11,vl:'#8d6a7e',vs:3},
  {n:'badkamer',x0:-8,z0:-6,x1:-2,z1:-2.4,kl:'#dff0ec',s:2,vl:'#6fa9a6',vs:2,lk:'#fff0d0',lamp:10},
  {n:'washok',x0:-2,z0:-6,x1:3,z1:-2.4,kl:'#c9b87a',s:0,vl:'#c9b9a4',vs:2},
  {n:'rommelkamer',x0:3,z0:-6,x1:8,z1:-2.4,kl:'#6d7f58',s:0,vl:'#7a4a30',vs:1}],
 [{x:-4,z:0,t:'deur',slot:'kamer',id:'kamerdeur',naam:'deur van je kamer',kl:'#e0b35a',kl2:'#c99538'},{x:.2,z:0,t:'open',b:2.2},{x:5,z:0,t:'deur'},{x:-5,z:-2.4,t:'deur',kl:'#e9e2d6',kl2:'#d6ccbc'},{x:.5,z:-2.4,t:'deur',kl:'#e9e2d6',kl2:'#d6ccbc'},{x:5.5,z:-2.4,t:'deur'},
  {x:-8,z:2.4,t:'raam',b:1.5,gordijn:'#f2c14e'},{x:-4,z:6,t:'raam',b:1.5,gordijn:'#f2c14e'},{x:5,z:6,t:'raam',b:1.8},{x:8,z:-1.2,t:'raam',b:1,gordijn:'#c98a3a'},{x:-5,z:-6,t:'raam',b:1,gordijn:'#8fd0c8'},{x:5.5,z:-6,t:'raam',b:1.1,gordijn:'#e6d3b3'}],
 {buiten:'#a4553f'});
{const z=boven.zet;
 z(-7.3,4.75,PI,1.2,2.15,.8,M.bed('#e2463c','#f2c14e'),{onder:1});z(-1.95,4.4,-PI/2,1.3,.65,.8,M.bureau(1.3));z(-2.7,4.5,PI/2,0,0,0,M.stoel('#f2c14e'));z(-4.7,3,0,0,0,0,M.kleed(2.8,2.4,'#e07b39','#f3d9a0'));z(-6.7,.42,0,1.3,.62,2,M.kast(1.3,2.05,'#5aa9a4'));z(-2.4,.28,0,1.4,.34,1.9,M.boeken(1.4,1.95));z(-7.55,1.35,PI/2,.95,.56,.7,M.kist());
 z(-5.35,.12,0,0,0,0,M.schilderij('#1f2b5c','#e2463c',.6,.75));z(-6.2,5.55,0,.5,.5,.5,b=>{b.buis(0,.12,0,.2,.22,.24,'#8a5a36',16);b.ell(0,.4,0,.17,.2,.15,'#b98352',3).ell(0,.7,0,.15,.14,.14,'#c9925e',3);for(const s of [-1,1])b.ell(s*.12,.82,0,.05,.05,.03,'#b98352',2).ell(s*.05,.73,.13,.018,.022,.01,'#1a1420',2);});
 z(-3.2,5.5,.4,0,0,0,b=>{b.zb(0,.1,0,.34,.1,.16,'#2f7bd0',.04).zb(-.02,.18,0,.18,.09,.13,'#fff',.03);for(const x of [-.1,.1])for(const q of [-.08,.08])b.buis(x,.05,q,.05,.05,.03,'#1a1420',12,PI/2);});z(-5.6,4.3,0,0,0,0,b=>b.ell(0,.14,0,.13,.13,.13,'#f2c14e',3).als(8,b=>b.ell(0,.14,0,.131,.05,.131,'#e2463c',3)));
 // overloop met trapgat
 z(1.38,4,0,1.2,3.6,1,b=>{b.vlak(-.58,-1.75,.58,1.8,.03,'#140e22');b.soort=12;for(const s of [-1])for(let i=0;i<10;i++)b.buis(s*.58,.45,-1.7+i*.38,.022,.022,.9,'#f3ece0',6);b.zb(-.58,.93,0,.07,.06,3.6,DH,.02);for(let i=0;i<4;i++)b.blok(0,.02-i*.001,-1.6+i*.3,1.1,.03,.26,['#8b5534','#6d4129','#4d2d1e','#301c16'][i]);});
 z(-1.3,3.5,PI/2,0,0,0,M.schilderij('#f0a878','#8a4f7d'));z(-1.1,5.5,0,.5,.5,1,M.plant(1.1));z(-6,-1.2,0,0,0,0,M.kleed(3.4,1.1,'#a03a4e','#e0b35a'));z(4,-1.2,0,0,0,0,M.kleed(3.4,1.1,'#a03a4e','#e0b35a'));z(-7.7,-1.2,PI/2,0,0,0,M.schilderij('#6fb1c9','#4e8a57'));z(2.5,-.14,PI,0,0,0,M.schilderij('#efe2c4','#7a4a7a',.5,.6));
 // papa en mama
 z(6.8,3.1,-PI/2,1.9,2.1,.85,M.bed('#7b5ea7','#f0c4c4',1.9,2.1),{onder:1});z(7.65,4.5,-PI/2,.5,.5,.6,b=>{b.soort=12;b.zb(0,.28,0,.5,.55,.45,DH);b.als(9,b=>b.buis(0,.78,0,.08,.13,.2,'#ffc27a',14));});z(2.45,3.4,PI/2,1.3,.65,.8,M.bureau(1.3));z(7,.42,0,1.7,.62,2,M.kast(1.7,2.1));z(4.2,3.2,0,0,0,0,M.kleed(1.8,2.6,'#5aa9a4','#f0c4c4'));
 // badkamer
 z(-7.4,-4.4,0,.85,1.9,.6,b=>{b.zb(0,.3,0,.85,.58,1.9,'#fff',.12);b.als(9,b=>b.blok(0,.575,0,.6,.02,1.6,'#3f8fb0'));for(let i=0;i<9;i++)b.ell(rt(-.25,.25),.6,rt(-.7,.7),rt(.05,.11),.06,rt(.05,.11),'#fff',2);b.ell(.1,.66,.3,.07,.06,.09,'#f2c14e',2).ell(.1,.74,.36,.045,.045,.045,'#f2c14e',2);b.buis(0,.75,-.88,.02,.02,.3,'#c9d2dc',8);});
 z(-3.4,-5.7,0,.7,.45,1,b=>{b.zb(0,.78,0,.66,.18,.44,'#fff',.07).buis(0,.36,-.05,.09,.12,.72,'#fff',14);b.zb(0,1.55,-.2,.62,.8,.03,'#e9b949',.012);b.als(9,b=>b.blok(0,1.55,-.182,.54,.72,.004,'#4a6b8f'));b.blok(.12,1.42,-.178,.16,.16,.004,'#fff3a6',0,0,-.1);});
 z(-2.45,-3.4,-PI/2,.42,.6,.8,b=>{b.zb(0,.2,.05,.24,.4,.4,'#fff',.09).ell(0,.42,.08,.2,.05,.25,'#f6f2ea',3).zb(0,.62,-.2,.42,.4,.18,'#fff',.05);});z(-5.5,-4.4,0,0,0,0,M.kleed(1.2,.8,'#fff','#8fd0c8'));
 // washok
 z(-1.4,-5.6,0,.65,.62,.9,b=>{b.zb(0,.44,0,.64,.86,.6,'#eef1f4',.05);b.buis(0,.45,.31,.2,.2,.04,'#9fb0c0',24,PI/2);b.buis(0,.45,.33,.15,.15,.03,'#22304a',24,PI/2);});z(-.65,-5.6,0,.65,.62,.9,b=>{b.zb(0,.44,0,.64,.86,.6,'#eef1f4',.05);b.buis(0,.45,.31,.2,.2,.04,'#9fb0c0',24,PI/2);b.buis(0,.45,.33,.15,.15,.03,'#41304a',24,PI/2);});
 z(2.2,-5.3,0,1.1,.7,.8,M.tafel(1.1,.7,'#e6d3b3'),{onder:1});z(2.2,-5.3,0,0,0,0,b=>{for(let i=0;i<4;i++)b.zb(-.2,.83+i*.07,0,.42,.07,.32,['#e2463c','#fff','#5aa9a4','#f2c14e'][i],.03);});
 // rommelkamer met zoldertrap
 z(7.3,-5.2,0,.8,1.1,2.4,b=>{b.soort=12;for(const s of [-1,1])b.blok(s*.34,1.35,-.05,.07,2.9,.1,HOUT,0,-.3);for(let i=0;i<9;i++)b.blok(0,.25+i*.3,.38-i*.093,.62,.05,.13,'#c98a52');});z(3.6,-5.5,0,.6,.55,.6,M.doos('#c99a5f',.6));z(4.3,-5.5,.2,.5,.5,.5,M.doos('#b98852',.48));z(3.55,-3.4,PI/2,1.2,.34,1.6,M.boeken(1.2,1.6));
 boven.plek('bed',-6.4,4,.9);boven.plek('kist',-6.9,1.35,.6);boven.plek('kledingkast',-6.6,1,1.1);boven.plek('boekenkast',-2.4,.75,1.1);boven.plek('bureau',-2.55,3.85,.8);boven.plek('raam',-7.6,2.4,1.5);boven.plek('kamerstart',-5,3);
 boven.plek('laptopMama',3.05,3.5);boven.plek('spiegel',-3.4,-5.2,1.4);boven.plek('trapAf',1.3,1.85);boven.plek('trapAfUit',.2,1);boven.plek('ladderOp',6.9,-4.25);boven.plek('ladderOpUit',5.9,-3.6);
}
// ── Zolder ──
const ZZ=-96,zolder=gebouw('zolder',0,ZZ,[{n:'zolder',x0:-7,z0:-4,x1:7,z1:4,kl:'#6e4a35',s:12,vl:'#8a5c3b',vs:1,lamp:12,kap:'#5a4a6a'}],[{x:-7,z:0,t:'raam',b:1.2,gordijn:'#6a5a7a'},{x:7,z:1.5,t:'raam',b:1.2,gordijn:'#6a5a7a'}],{buiten:'#7a4636',plafond:'#5b3c2c'});
{const z=zolder.zet;for(let i=0;i<5;i++)z(-5.6+i*2.8,0,0,0,0,0,b=>{b.soort=12;for(const s of [-1,1]){b.blok(0,1.95,s*3,.16,.16,2.5,DH,0,s*.55);b.blok(0,1.3,s*3.85,.16,2.6,.14,DH);}b.blok(0,2.5,0,.16,.16,4.4,DH);});
 z(5.7,2.9,0,1,1,.5,b=>{b.vlak(-.5,-.5,.5,.5,.03,'#140e22');b.soort=12;for(const [x,q,w,d] of [[-.52,0,.08,1.1],[.52,0,.08,1.1],[0,.52,1.1,.08]])b.zb(x,.25,q,w,.5,d,HOUT);});
 z(-6,-3.4,0,.7,.62,.75,M.kluis());z(-2.6,-3.4,0,.95,.56,.7,M.kist('#6a5a9a'));z(1.2,-3.45,0,1.1,.7,.6,M.doos('#c99a5f',.9));z(2.2,-3.4,.3,.6,.6,.5,M.doos('#b98852',.55));z(2.1,-3.4,.1,0,0,0,b=>b.op(0,0,.3,M.doos('#d2a56a',.42),.45));z(-5.9,3.2,.4,.8,.7,1,b=>{b.soort=12;b.pil(0,.55,0,.17,.4,'#d9a45c',PI/2);b.ell(0,.92,.42,.12,.22,.13,'#d9a45c',3,.5).ell(0,1.02,.56,.09,.09,.16,'#d9a45c',3);for(const s of [-1,1]){b.vorm(new THREE.TorusGeometry(.62,.035,6,16,1.7),mat(s*.18,.68,0,0,PI/2,-PI/2-.85),'#c8472f');for(const q of [-.25,.25])b.buis(s*.14,.3,q,.03,.03,.5,'#b98545',8);}b.soort=0;b.ell(0,1.02,.3,.03,.2,.08,'#c8472f',2);});
 z(3.8,-3.5,0,.7,.4,1.7,b=>{b.soort=12;b.zb(0,.95,0,.7,1.5,.06,DH,.02,0,-.1);b.als(9,b=>b.blok(0,.95,.045,.56,1.3,.004,'#33507a',0,-.1));});z(-.5,3.3,0,2,.8,.9,M.bank('#6a7a8a',2));z(0,0,0,0,0,0,M.kleed(3.4,2.2,'#6a5a9a','#d6a75a'));z(-4.2,3.3,0,.6,.5,.5,M.doos('#c99a5f',.5));
 z(4.2,3.45,0,.9,.4,1.2,M.boeken(.9,1.2));
 zolder.plek('kluisZolder',-6,-2.9,.5);zolder.plek('touw',-2.6,-2.9,.6);zolder.plek('ladderAf',5.7,1.95);zolder.plek('ladderAfUit',4.4,1.6);}
// ── Buren, oud huis en school ──
const oma=gebouw('oma',-26,0,[{n:'huis van oma Toos',x0:-6,z0:-5,x1:1,z1:5,kl:'#c97b8f',s:11,lam:'#efe2c4',vl:'#9a6237',vs:1,lamp:12},{n:'keuken van oma Toos',x0:1,z0:-5,x1:6,z1:5,kl:'#a9c49a',s:0,vl:'#e6dcc8',vs:2,lamp:11}],[{x:-2,z:5,t:'deur',kl:'#6d8f4e',kl2:'#5a7a3e'},{x:1,z:0,t:'open',b:1.6},{x:-6,z:0,t:'raam',b:1.6,gordijn:'#efe2c4'},{x:3.5,z:5,t:'raam',b:1.5,gordijn:'#c97b8f'},{x:-4.6,z:5,t:'raam',b:1.1,gordijn:'#efe2c4'},{x:-2.5,z:-5,t:'raam',b:1.5},{x:3.5,z:-5,t:'raam',b:1.5}],{buiten:'#d9b98a',bs:6});
{const z=oma.zet;z(-3,-2.4,0,2,.9,.9,M.bank('#8a5f9a',2));z(-3,-.8,0,0,0,0,M.kleed(3,2.2,'#8c3a45','#efe2c4'));z(-5.6,-3.6,PI/2,1.6,.34,2,M.boeken(1.6,2));z(-5.5,3.9,0,.5,.5,1,M.plant(1.2));z(-3,-4.88,0,0,0,0,M.schilderij('#f0c4c4','#6d8f4e'));z(5.66,-1,-PI/2,4,.62,.95,M.aanrecht(4,b=>{b.buis(.6,.96,0,.16,.16,.06,'#fff',20);for(let i=0;i<6;i++)b.ell(.6+sin(i)*.09,1.0,cos(i)*.09,.05,.018,.05,'#c98a42',2);}));z(3.2,1.5,0,1.4,.9,.8,M.tafel(1.4,.9,'#d39a5e'),{onder:1});z(2.1,1.5,PI/2,0,0,0,M.stoel('#c97b8f'));oma.plek('oma',2.2,-1.4);}
const sem=gebouw('sem',27,0,[{n:'huis van Sem',x0:-6,z0:-5,x1:0,z1:5,kl:'#4a4a8a',s:8,vl:'#6a5a7a',vs:3,lamp:9,lk:'#c79bff',kap:'#7b5ea7'},{n:'gamekamer van Sem',x0:0,z0:-5,x1:6,z1:5,kl:'#2f3a6a',s:0,vl:'#3d3a5a',vs:3,lamp:9,lk:'#8fb4ff',kap:'#e2463c'}],[{x:-3,z:5,t:'deur',kl:'#7b5ea7',kl2:'#674c92'},{x:0,z:1,t:'open',b:1.6},{x:-6,z:0,t:'raam',b:1.6},{x:3,z:5,t:'raam',b:1.6,gordijn:'#5a7ad0'},{x:6,z:0,t:'raam',b:1.6,gordijn:'#5a7ad0'}],{buiten:'#8c93b5',bs:0,raam:'#c9a2ff'});
{const z=sem.zet;z(-3,-2,0,2.2,.9,.9,M.bank('#e2463c'));z(-3,.2,0,0,0,0,M.kleed(3,2.2,'#7b5ea7','#8fd0c8'));z(3,-4.5,0,1.7,.65,.8,b=>{M.bureau(1.7,false)(b);b.soort=0;b.zb(-.1,1.12,-.15,.8,.5,.05,'#171522',.015);b.als(9,b=>b.blok(-.1,1.12,-.12,.74,.44,.004,'#e0409a').blok(-.25,1.05,-.117,.2,.2,.004,'#ffe066').blok(.1,1.2,-.117,.2,.12,.004,'#59e0c0'));b.zb(-.1,.775,.12,.5,.025,.17,'#2a2a3a',.008).zb(.62,.98,-.1,.22,.42,.4,'#1f1d2e',.02);});z(5.2,2.8,PI,1.2,2.1,.8,M.bed('#3f6fd6','#fff'),{onder:1});z(5.6,-2.4,-PI/2,1.6,.34,2,M.boeken(1.6,2));z(-5.6,-4.4,0,.5,.5,1,M.plant(1.2));sem.plek('semPc',3.9,-3.7);sem.plek('sem',2.4,-3.6);}
const schim=gebouw('schim',-49,0,[{n:'het donkere huis',x0:-6,z0:0,x1:6,z1:6,kl:'#4a5468',s:11,lam:'#33303f',vl:'#5a4a52',vs:1,lamp:6,lk:'#7fd6b0',kap:'#2a2a3a',plint:'#57506a'},{n:'de klokkenkamer',x0:-6,z0:-6,x1:0,z1:0,kl:'#4f3f63',s:8,vl:'#5a4a52',vs:1,lamp:6,lk:'#b48cff',kap:'#2a2a3a',plint:'#57506a'},{n:'de spiegelkamer',x0:0,z0:-6,x1:6,z1:0,kl:'#35535a',s:11,vl:'#4a4452',vs:1,lamp:6,lk:'#7fb4ff',kap:'#2a2a3a',plint:'#57506a'}],[{x:0,z:6,t:'deur',kl:'#3d3350',kl2:'#2e2640',b:1.3},{x:-3,z:0,t:'open',b:1.5},{x:3,z:0,t:'open',b:1.5},{x:0,z:-3.4,t:'open',b:1.5},{x:-4,z:6,t:'raam',b:1.3,gordijn:'#2e2640'},{x:4,z:6,t:'raam',b:1.3,gordijn:'#2e2640'},{x:-6,z:-3,t:'raam',b:1.3,gordijn:'#2e2640'},{x:6,z:-3,t:'raam',b:1.3,gordijn:'#2e2640'}],{buiten:'#4b4560',bs:12,raam:'#7dffb0',plafond:'#3a3448'});
{const z=schim.zet,klok=b=>{b.soort=12;b.zb(0,1.05,0,.5,2.1,.34,'#4a3040',.03);b.soort=0;b.als(9,b=>b.buis(0,1.7,.175,.17,.17,.02,'#e8dcb0',24,PI/2));b.blok(0,1.75,.19,.02,.1,.01,'#1a1420').blok(.04,1.7,.19,.09,.02,.01,'#1a1420');b.buis(0,1.05,.18,.07,.07,.02,'#b98a3c',18,PI/2).blok(0,1.25,.175,.015,.4,.01,'#b98a3c');};
 z(0,3.1,0,0,0,0,M.kleed(4,2.6,'#57305a','#8c7a5a'));z(-5.3,3,PI/2,2,.9,.9,M.bank('#5b4a7a',2));z(5.4,2.6,0,.6,1.4,.9,M.tafel(.6,1.4,'#5a4050'),{onder:1});z(1.4,.35,0,.5,.36,2,klok);z(-5.6,-5.6,0,.5,.36,2,klok);z(-4.4,-5.6,0,.5,.36,2,klok);z(-1.8,-5.6,0,.5,.36,2,klok);z(-3,-3,0,1.6,.9,.8,M.tafel(1.6,.9,'#5a4050'),{onder:1});
 for(const [x,q,r] of [[1.2,-5.6,.1],[3,-5.7,0],[5.6,-4.4,-PI/2],[5.6,-.8,-PI/2]])z(x,q,r,.9,.3,2,b=>{b.zb(0,1.1,0,.9,1.9,.07,'#8c7a5a',.02);b.als(9,b=>b.blok(0,1.1,.04,.74,1.72,.004,'#2c4a63'));});z(3.4,-3,0,.9,.9,.6,M.doos('#5a4a5a',.85));
 schim.plek('licht1',-5.3,1,.9);schim.plek('licht2',-3,-4.1,.9);schim.plek('licht3',4.6,-2,.9);schim.plek('schim',2,-2.4);}
const school=gebouw('school',0,94,[{n:'gang van de school',x0:-13,z0:-7,x1:13,z1:-3,kl:'#f0b44a',s:0,lam:'#2f7f86',vl:'#d9cdb8',vs:2,lamp:12},{n:'klas van juf Noor',x0:-13,z0:-3,x1:-2,z1:6,kl:'#8fc7bf',s:0,lam:'#efe2c4',vl:'#c98f58',vs:1,lamp:13},{n:'gymzaal',x0:-2,z0:-3,x1:13,z1:6,kl:'#e8a06a',s:0,lam:'#a5673f',vl:'#d9a45c',vs:1,lamp:13}],[{x:0,z:-7,t:'deur',b:1.4,kl:'#2f7f86',kl2:'#256a70'},{x:-7,z:-3,t:'deur',kl:'#e2463c',kl2:'#c23a30'},{x:6,z:-3,t:'open',b:2},...[-10,-6,6,10].map(x=>({x,z:-7,t:'raam',b:2,gordijn:'#f3ece0'})),{x:-13,z:1.5,t:'raam',b:2},{x:13,z:1.5,t:'raam',b:2},{x:-7,z:6,t:'raam',b:2.4},{x:6,z:6,t:'raam',b:2.4}],{buiten:'#c8663f'});
{const z=school.zet;for(let i=0;i<3;i++)for(let j=0;j<2;j++){z(-10.6+i*3,1+j*2.4,0,1.2,.6,.8,M.tafel(1.2,.6,'#e6c48a'),{onder:1});z(-10.6+i*3,1.75+j*2.4,PI,0,0,0,M.stoel(['#e2463c','#5aa9a4','#f2c14e'][i]));}
 z(-10.4,-2.86,0,0,0,0,b=>{b.zb(0,1.5,0,2.6,1.2,.05,'#8a5a36',.02).blok(0,1.5,.03,2.45,1.06,.01,'#25543f');b.als(9,b=>{for(let i=0;i<3;i++)b.blok(-.6+i*.45,1.7,.037,.3,.04,.002,'#cfe0d0').blok(-.4+i*.3,1.4,.037,.2,.04,.002,'#cfe0d0');});});z(-3,-1,-PI/2,1.4,.65,.8,M.bureau(1.4));z(-2.3,3.5,-PI/2,1.8,.34,1.6,M.boeken(1.8,1.6));for(let i=0;i<9;i++)z(-12.2+i*.6+(i>4?14:0),-3.4,PI,.58,.4,1.9,b=>{b.zb(0,.95,0,.55,1.9,.38,['#e2463c','#5aa9a4','#f2c14e'][i%3],.02);for(const y of [1.5,1.58,1.66])b.blok(0,y,.195,.3,.02,.01,'#1d1733');b.pil(.18,1,.2,.012,.08,'#f3ece0');});
 z(9,2,0,2.4,1.4,.4,b=>b.als(3,b=>b.zb(0,.15,0,2.4,.28,1.4,'#3f6fd6',.05)));z(2,4,0,1.4,.5,1.1,b=>{b.soort=12;for(let i=0;i<4;i++)b.zb(0,.14+i*.26,0,1.4-i*.08,.24,.5-i*.03,i===3?'#a5673f':'#e6c48a',.02);});for(let i=0;i<4;i++)z(11.5-i*.5,-1.8+i*.3,0,0,0,0,b=>b.ell(0,.17,0,.17,.17,.17,rk(['#e2463c','#f2c14e','#3f6fd6','#fff']),3));
 school.plek('juf',-6.6,-1.2);school.plek('schooldeur',0,-8.6);}

// ── Daken: alleen te zien als je buiten staat ──
function dak(G,verd,kl,muur,o={}){const b=new Bouw(),{x0,x1,z0,z1}=G,y0=HOOG,y1=y0+(verd?2.5:.15),mx=(x0+x1)/2,mz=(z0+z1)/2,w=x1-x0,d=z1-z0,D=.09;b.soort=o.bs??6;b.blok(mx,(y0+y1)/2,mz,w+2*D,y1-y0,d+2*D,muur);b.soort=0;
  if(verd)for(const [rij,z,r] of [[1,z1,0],[1,z0,PI]])for(const f of [-.33,0,.33])b.op(mx+f*w,z,r,b=>{b.als(9,b=>b.blok(0,y0+1.2,.1,1.2,1.2,.03,f===0&&!o.raam?'#28406f':o.raam||'#ffb24d'));b.blok(0,y0+1.2,.13,.05,1.2,.04,'#f3ece0').blok(0,y0+1.2,.13,1.2,.05,.04,'#f3ece0').blok(0,y0+.56,.18,1.45,.08,.22,'#f3ece0').blok(0,y0+1.85,.14,1.4,.1,.1,'#f3ece0');for(const s of [-1,1])b.zb(s*.82,y0+1.2,.12,.36,1.3,.05,o.luik||'#2f7f86',.01);});
  const n=o.nok||d*.36,u=.5,L=hypot(d/2+u,n*(1+u/(d/2)));const h=Math.atan2(n,d/2);for(const s of [-1,1]){b.als(13,b=>b.blok(mx,y1+n/2-n*u/d,mz+s*(d/4+u/2),w+.9,.16,L,kl,0,s*h));}
  b.soort=o.bs??6;for(const [x,q] of [[x0-D,-1],[x1+D,1]])b.vorm((()=>{const g=new THREE.BufferGeometry(),v=[x,y1,z0,x,y1,z1,x,y1+n,mz];g.setAttribute('position',new THREE.Float32BufferAttribute(q>0?[...v.slice(0,3),...v.slice(6),...v.slice(3,6)]:v,3));g.computeVertexNormals();return g;})(),null,muur);
  b.soort=6;b.blok(mx+w*.28,y1+n*.9,mz-d*.12,.7,1.6,.7,'#8a4a3a').als(0,b=>b.blok(mx+w*.28,y1+n*.9+.82,mz-d*.12,.85,.12,.85,'#5a4a52'));
  const m=new THREE.Mesh(b.klaar(),MATL);m.castShadow=true;m.receiveShadow=true;G.dak=m;S.add(m);}
dak(huis,true,'#4a3a5e','#a4553f');dak(oma,false,'#a5553a','#d9b98a',{nok:3.4});dak(sem,true,'#3a4a6a','#8c93b5',{bs:0,raam:'#c9a2ff',luik:'#7b5ea7'});dak(schim,true,'#2a2440','#4b4560',{bs:12,raam:'#7dffb0',luik:'#2a2440',nok:6});dak(school,true,'#8a3a34','#c8663f',{nok:3});

// ── Buiten: gras, straat, tuin, bomen ──
const buitenG=groep('buiten');{const g=new Bouw(),v=new Bouw(),blad=new Bouw();
 const G1='#4c7a4a';g.soort=4;g.vlak(-90,-40,90,120,-.02,G1);g.soort=5;const W=3.5,AS='#454257';for(const z of [17,77])g.vlak(-62-W,z-W,62+W,z+W,0,AS);for(const x of [-62,62])g.vlak(x-W,17+W,x+W,77-W,0,AS);
 g.soort=10;const ST='#8f8798';for(const [a,b,c,d] of [[-68,11.5,68,13.4],[-56.6,20.6,56.6,22.4],[-56.6,71.6,56.6,73.4],[-68,80.6,68,82.5]])g.vlak(a,b,c,d,.02,ST);for(const x of [-57.4,57.4])g.vlak(x-.9,20.6,x+.9,73.4,.021,ST);for(const x of [-67,67])g.vlak(x-.9,13.4,x+.9,80.6,.021,ST);
 g.soort=0;for(const z of [17,77])for(let x=-58;x<59;x+=4)g.vlak(x,z-.07,x+1.9,z+.07,.01,'#d9d2c4');for(const x of [-62,62])for(let z=22;z<72;z+=4)g.vlak(x-.07,z,x+.07,z+1.9,.01,'#d9d2c4');for(const x of [-6,14])for(let i=0;i<6;i++)g.vlak(x,13.9+i*1.1,x+2.6,14.4+i*1.1,.012,'#e6dfd2');
 g.soort=10;const PD='#b3a08c';for(const [a,b,c,d] of [[-.8,6.1,.8,11.5],[-28.8,5.1,-27.2,11.5],[23.2,5.1,24.8,11.5],[-49.8,6.1,-48.2,11.5],[-1.6,82.5,1.6,87]])g.vlak(a,b,c,d,.022,PD);g.soort=5;g.vlak(8.8,1,13.2,13.5,.024,'#6a6474');
 g.soort=10;g.vlak(-10,-9.4,8,-6.1,.02,'#a08a86');g.vlak(-1.2,22.4,1.2,71.6,.018,PD);g.vlak(-30,46,30,48,.017,PD);
 const vast=(x,z,w,d,h,o)=>doos(x-w/2,x+w/2,z-d/2,z+d/2,h,o);
 const hek=(x0,z0,x1,z1,kl='#efe6da')=>{const l=hypot(x1-x0,z1-z0),n=Math.round(l/.32),r=Math.atan2(-(z1-z0),x1-x0);for(let i=0;i<=n;i++)v.blok(x0+(x1-x0)*i/n,.5,z0+(z1-z0)*i/n,.13,1,.035,kl,r);for(const y of [.32,.72])v.blok((x0+x1)/2,y,(z0+z1)/2,l,.08,.05,kl,r);doos(min(x0,x1)-.08,max(x0,x1)+.08,min(z0,z1)-.08,max(z0,z1)+.08,1.05);};
 hek(-14,-20,14,-20);hek(-14,-20,-14,9);hek(14,-20,14,9);hek(-14,9,-1.4,9);hek(1.4,9,8.4,9);
 const boom=(x,z,s=1,k)=>{vast(x,z,.5*s,.5*s,3);v.soort=12;v.buis(x,1.1*s,z,.14*s,.24*s,2.2*s,'#6b4a3a',9);v.soort=0;blad.soort=7;const kl=k||rk(['#3f7a56','#4d8a52','#2f6a5a','#5f9450']);for(let i=0;i<6;i++){const a=i*1.05,r=i?.75*s:0;blad.ell(x+sin(a)*r,(2.9+(i?rt(-.4,.5):.7))*s,z+cos(a)*r,rt(.8,1.15)*s,rt(.7,1)*s,rt(.8,1.15)*s,kl,2);}};
 const struik=(x,z,s=1)=>{vast(x,z,.8*s,.8*s,.9);blad.soort=7;for(let i=0;i<3;i++)blad.ell(x+rt(-.3,.3)*s,.4*s,z+rt(-.3,.3)*s,.5*s,.48*s,.5*s,rk(['#3f7a56','#4d8a52']),2);v.soort=0;for(let i=0;i<4;i++)v.ell(x+rt(-.5,.5)*s,.7*s,z+rt(-.5,.5)*s,.06,.06,.06,rk(['#ff9fb2','#ffd76a','#fff']),1);};
 const lantaarn=(x,z)=>{vast(x,z,.2,.2,3);v.soort=0;v.buis(x,1.6,z,.05,.08,3.2,'#2f2a45',10).buis(x,.15,z,.13,.17,.3,'#2f2a45',10);v.als(9,b=>b.zb(x,3.35,z,.24,.34,.24,'#ffcf86',.05));v.buis(x,3.6,z,.02,.24,.2,'#2f2a45',10);lampen.push({x,y:3.1,z,k:'#ffb866',i:14});};
 for(const x of [-52,-36,-17,6.6,19,36,52]){lantaarn(x,12.4);lantaarn(x+4,81.6);}for(const z of [34,60]){lantaarn(-56.9,z);lantaarn(56.9,z);}lantaarn(-2,34);lantaarn(2,58);
 // tuin
 v.op(-10,-11,.35,b=>{b.soort=12;b.zb(0,.45,0,1.3,.9,1.4,'#d9713c',.02);for(const s of [-1,1])b.blok(s*.38,1.12,0,.95,.08,1.7,'#4a3a5e',0,0,-s*.75);b.soort=0;b.zb(0,.36,.71,.6,.7,.02,'#1d1733',.2);b.zb(0,.92,.76,.6,.16,.03,'#f3ece0',.02);});vast(-10,-11,1.5,1.6,1.2);
 v.op(9.8,-16.5,0,b=>{b.soort=12;b.zb(0,1.1,0,3.4,2.2,2.6,'#7f5a44',.02);for(const s of [-1,1])b.blok(0,2.55,s*.75,3.8,.1,1.75,'#4a3a5e',0,s*.55);b.zb(0,.95,1.31,1,1.9,.05,'#a5673f',.01);b.soort=0;b.ell(.35,.95,1.36,.035,.035,.035,'#e9b949',2);});vast(9.8,-16.5,3.5,2.7,2.4);
 v.op(-6,-15.5,0,b=>{b.soort=0;b.buis(0,.55,0,1.5,1.5,.05,'#1f2b5c',28);b.vorm(new THREE.TorusGeometry(1.52,.09,8,30),mat(0,.57,0,PI/2),'#f2c14e');for(let i=0;i<6;i++)b.buis(sin(i*1.047)*1.45,.28,cos(i*1.047)*1.45,.035,.035,.56,'#c9d2dc',8);});vast(-6,-15.5,2.6,2.6,.6);
 v.op(2.5,-15.5,0,b=>{b.soort=12;b.zb(0,2.2,0,3,.12,.12,'#c8472f');for(const s of [-1,1])for(const q of [-1,1])b.blok(s*1.45,1.1,q*.45,.1,2.35,.1,'#c8472f',0,-q*.38);b.soort=0;for(const x of [-.65,.65]){for(const s of [-.2,.2])b.buis(x+s,1.35,0,.01,.01,1.7,'#efe6da',5);b.zb(x,.5,0,.5,.05,.22,'#f2c14e',.02);}});for(const s of [-1,1])vast(2.5+s*1.45,-15.5,.3,1.2,2);
 boom(-12,-17,1.2);boom(12,-9,1.1);boom(-12,3,1);boom(-6,-18.4,.9);struik(-13,-6);struik(-5,7.6);struik(-3,7.6,.8);struik(3.2,7.6,.9);struik(6,7.7);struik(-9.4,5,.8);v.soort=0;v.op(1.9,11,0,b=>{b.zb(0,.55,0,.08,1.1,.08,DH);b.zb(0,1.18,0,.28,.26,.44,'#e2463c',.08);});
 // rest van de buurt
 for(let i=0;i<46;i++){const x=rt(-54,54),z=rt(25,69);if(abs(x)<3||abs(z-47)<2.5||(x>-22&&x<22&&z<41))continue;boom(x,z,rt(.9,1.5));}
 for(const [x,z] of [[-38,-6],[-37,5],[-17,-9],[-17.5,5],[18,-12],[18.5,6],[36,6],[37,-8],[-58,-8],[-60,5],[-14,86],[14,86],[-20,92],[20,94],[-19,102],[18,103],[56,-4],[40,-16],[-30,-14],[0,-26],[-50,-14]])boom(x,z,rt(1,1.5),x<-40?'#4a4a66':undefined);
 for(const x of [-33,-22,21,33])struik(x,7.5);
 const nephuis=(x,z,r,kl,dk)=>{v.op(x,z,r,b=>{b.soort=6;b.blok(0,2.4,0,9,4.8,8,kl);b.soort=13;for(const s of [-1,1])b.blok(0,6.1,s*2.25,9.8,.16,5.5,dk,0,s*.6);b.soort=6;for(const s of [-1,1])b.vier([s*4.5,4.8,-4],[s*4.5,4.8,4],[s*4.5,7.5,0],[s*4.5,7.5,0],[s,0,0],kl);b.soort=12;b.zb(0,1.05,4.02,1.1,2.1,.08,rk(['#2f7f86','#c8472f','#7b5ea7']),.02);b.soort=0;for(const [a,y] of [[-2.8,1.5],[2.8,1.5],[-2.8,3.7],[0,3.7],[2.8,3.7]]){b.als(9,b=>b.blok(a,y,4.02,1.3,1.15,.05,rnd()<.6?'#ffb24d':'#28406f'));b.blok(a,y,4.05,.05,1.15,.05,'#f3ece0').blok(a,y-.62,4.1,1.5,.08,.22,'#f3ece0');}});vast(x,z,abs(sin(r))>.7?8.2:9.2,abs(sin(r))>.7?9.2:8.2,6);};
 nephuis(-16,31,PI,'#b58a6a','#4a3a5e');nephuis(0+14,31,PI,'#7f8fa8','#6a3a44');nephuis(-36,31,PI,'#a8705a','#3a4a5a');nephuis(35,31,PI,'#c9a06a','#5a3a4a');nephuis(47,1,0,'#a4705f','#3a4a5a');nephuis(-40,64,0,'#8c93b5','#5a3a4a');nephuis(38,64,0,'#c0846a','#4a3a5e');
 // vijver en speeltuin in het park
 v.als(9,b=>b.buis(13,.01,56,5,5,.03,'#24507a',36));v.als(10,b=>b.vorm(new THREE.TorusGeometry(5.1,.22,6,36),mat(13,.05,56,PI/2),'#a59aa8'));vast(13,56,7.4,7.4,.4);for(let i=0;i<4;i++)v.op(10.5+i*1.3,55+i%2*1.6,i,b=>b.ell(0,.14,0,.2,.14,.3,'#fff',2).ell(0,.36,.22,.09,.09,.1,'#3f8f55',2).ell(0,.34,.34,.05,.02,.07,'#f2a13a',2));
 v.op(-12,56,0,b=>{b.soort=0;for(const [x,q] of [[-1,-1],[1,-1],[-1,1],[1,1]])b.buis(x*.7,1.2,q*.7,.06,.06,2.4,'#f2c14e',10);b.zb(0,1.5,0,1.5,.08,1.5,'#e2463c',.02);b.vorm(new THREE.ConeGeometry(1.3,.9,4),mat(0,2.8,0,0,PI/4),'#5aa9a4');b.blok(0,.75,1.75,.6,.05,2.4,'#5aa9a4',0,.65);});vast(-12,56.6,1.6,3.6,2);
 for(const [x,z] of [[-2.6,44],[2.6,50]]){v.op(x,z,PI/2,b=>{b.soort=12;for(let i=0;i<3;i++)b.zb(0,.45,-.16+i*.16,1.6,.05,.13,'#a5673f',.01);b.zb(0,.75,-.27,1.6,.3,.05,'#a5673f',.01,0,-.15);b.soort=0;for(const s of [-1,1])b.blok(s*.65,.22,0,.07,.44,.4,'#2f2a45');});vast(x,z,.5,1.6,.8);}
 // voor de school
 v.op(-7,83.8,PI,b=>{b.zb(0,1.4,0,4.4,1,.14,'#2f7f86',.04);for(const s of [-1,1])b.buis(s*1.8,.5,0,.07,.07,1,'#2f2a45',10);});vast(-7,83.8,4.4,.3,2);v.op(6,84,0,b=>{b.buis(0,2.5,0,.05,.06,5,'#c9d2dc',10);b.blok(.75,4.6,0,1.4,.28,.03,'#e2463c').blok(.75,4.32,0,1.4,.28,.03,'#fff').blok(.75,4.04,0,1.4,.28,.03,'#3f6fd6');});vast(6,84,.3,.3,4);
 const m=(b,s)=>{const q=new THREE.Mesh(b.klaar(),MAT);q.castShadow=s;q.receiveShadow=true;buitenG.add(q);};m(g,false);m(v,true);m(blad,true);}
{const c=document.createElement('canvas');c.width=512;c.height=116;const g=c.getContext('2d');g.fillStyle='#2f7f86';g.fillRect(0,0,512,116);g.fillStyle='#fff6e0';g.font='900 62px system-ui,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('Maanschool',256,62);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;const b=new THREE.Mesh(new THREE.PlaneGeometry(4.1,.93),new THREE.MeshStandardMaterial({map:t,emissive:'#fff',emissiveMap:t,emissiveIntensity:.5}));b.position.set(-7,1.4,83.7);b.rotation.y=PI;buitenG.add(b);}
[huis,boven,zolder,oma,sem,schim,school].forEach(g=>g.klaar());
// sterren en maan
const hemel=new THREE.Group();{const p=[];for(let i=0;i<700;i++){const a=rnd()*2*PI,h=rt(.05,1.4),r=380;p.push(cos(a)*cos(h)*r,sin(h)*r,sin(a)*cos(h)*r);}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));hemel.add(new THREE.Points(g,new THREE.PointsMaterial({color:'#dfe6ff',size:2,sizeAttenuation:false,fog:false,transparent:true})));
 const maan=new THREE.Mesh(new THREE.SphereGeometry(17,24,16),new THREE.MeshBasicMaterial({color:'#fff3cf',fog:false}));maan.position.set(-150,190,-250);hemel.add(maan);S.add(hemel);}

// ── Looproutes: rooster voor ouders, hond en de lamp ──
const C=.4,GX=-72,GZ=-112,GW=360,GH=560,dichtC=new Uint8Array(GW*GH),van=new Int32Array(GW*GH),stem=new Uint16Array(GW*GH),rijI=new Int32Array(GW*GH);let beurt=0;
const cel=(x,z)=>{const a=floor((x-GX)/C),b=floor((z-GZ)/C);return a<0||b<0||a>=GW||b>=GH?-1:b*GW+a;},cx=i=>GX+(i%GW+.5)*C,cz=i=>GZ+(floor(i/GW)+.5)*C;
for(const d of alles){if(d.deur)continue;const r=.24;for(let b=max(0,floor((d.z0-r-GZ)/C));b<=min(GH-1,floor((d.z1+r-GZ)/C));b++)for(let a=max(0,floor((d.x0-r-GX)/C));a<=min(GW-1,floor((d.x1+r-GX)/C));a++){const x=GX+(a+.5)*C,z=GZ+(b+.5)*C;if(x>d.x0-r&&x<d.x1+r&&z>d.z0-r&&z<d.z1+r)dichtC[b*GW+a]=1;}}
// in een deuropening is altijd ruimte
for(const d of deuren){for(let s=-2;s<=2;s++){const i=cel(d.x+(d.as==='z'?s*C:0),d.z+(d.as==='x'?s*C:0));dichtC[i]=0;}}
const vrijeCel=(x,z)=>{const i=cel(x,z);if(i<0)return -1;if(!dichtC[i])return i;let b=-1,q=9;for(let dz=-5;dz<=5;dz++)for(let dx=-5;dx<=5;dx++){const j=i+dz*GW+dx,h=hypot(dx,dz);if(j>0&&j<GW*GH&&!dichtC[j]&&h<q){q=h;b=j;}}return b;};
const LINK=[['trapOp','trapAf'],['ladderOp','ladderAf']],sprong=new Map();for(const [a,b] of LINK){const i=vrijeCel(plekken[a].x,plekken[a].z),j=vrijeCel(plekken[b].x,plekken[b].z);sprong.set(i,j);sprong.set(j,i);}
const BU=[1,-1,GW,-GW,GW+1,GW-1,-GW+1,-GW-1];
function pad(x0,z0,x1,z1,mag){const a=vrijeCel(x0,z0),e=vrijeCel(x1,z1);if(a<0||e<0)return null;beurt=(beurt+1)%65535;if(!beurt){stem.fill(0);beurt=1;}let k=0,n=0;rijI[n++]=e;stem[e]=beurt;van[e]=-1; // van achter naar voren, dan loopt de route vanzelf goed
  while(k<n){const i=rijI[k++];if(i===a)break;const gx=i%GW;if(gx<1||gx>GW-2)continue;for(let q=0;q<8;q++){const j=i+BU[q];if(j<0||j>=GW*GH||stem[j]===beurt||dichtC[j])continue;if(q>3){const dx=BU[q]===GW+1||BU[q]===-GW+1?1:-1,dz=BU[q]>0?GW:-GW;if(dichtC[i+dx]||dichtC[i+dz])continue;}if(mag&&!mag(cx(j),cz(j)))continue;stem[j]=beurt;van[j]=i;rijI[n++]=j;}
    const s=sprong.get(i);if(s!==undefined&&stem[s]!==beurt){stem[s]=beurt;van[s]=i;rijI[n++]=s;}}
  if(stem[a]!==beurt)return null;const L=[];for(let i=a;i!==-1;i=van[i])L.push({x:cx(i),z:cz(i)});return L;}
const vrijLijn=(x0,z0,x1,z1)=>{const l=hypot(x1-x0,z1-z0),n=Math.ceil(l/.2);if(l>9)return false;for(let i=1;i<=n;i++){const c=cel(x0+(x1-x0)*i/n,z0+(z1-z0)*i/n);if(c<0||dichtC[c])return false;}return true;};

// ── Figuren ──
function mens(t){const o=new THREE.Group(),r=new THREE.Group();o.add(r);const huid=t.huid||'#e9b48c',maak=(doe,wie,x=0,y=0,z=0)=>{const b=new Bouw();doe(b);const m=new THREE.Mesh(b.klaar(),MATP);m.castShadow=true;m.position.set(x,y,z);wie.add(m);return m;};
  const lijf=new THREE.Group();lijf.position.y=.78;r.add(lijf);
  const romp=maak(b=>{b.soort=t.streep?8:0;b.ell(0,.28,0,.2,.33,.145,t.jas,4).ell(0,.05,0,.185,.16,.15,t.jas,3);b.soort=0;if(t.rok)b.vorm(new THREE.CylinderGeometry(.17,.31,.62,18),mat(0,-.16,0),t.jas);if(t.riem)b.vorm(new THREE.TorusGeometry(.178,.03,8,20).scale(1,1,.8),mat(0,.09,0,PI/2),t.riem);b.ell(0,.52,0,.09,.09,.09,huid,2);if(t.kraag)b.vorm(new THREE.TorusGeometry(.11,.045,8,18),mat(0,.53,0,PI/2),t.kraag);for(const y of [.2,.32,.44])if(t.knoop)b.ell(0,y,.142,.016,.016,.01,t.knoop,1);},lijf);
  const kop=new THREE.Group();kop.position.y=.6;lijf.add(kop);const ks=t.kop||1;kop.scale.setScalar(ks);
  maak(b=>{b.ell(0,.17,0,.185,.205,.18,huid,4);for(const s of [-1,1]){b.ell(s*.185,.16,0,.03,.048,.03,huid,2).ell(s*.068,.19,.148,.043,.052,.03,'#fff',3).ell(s*.066,.186,.172,.021,.026,.013,'#2a1c1c',2).ell(s*.061,.195,.183,.007,.008,.005,'#fff',1);b.zb(s*.07,t.boos?.262:.268,.162,.075,.018,.02,t.haar||'#3a2620',.008,0,0,t.boos?s*.3:-s*.1);b.ell(s*.115,.11,.145,.03,.02,.012,'#ec9a84',2);}
    b.ell(0,.145,.187,.026,.026,.03,new THREE.Color(huid).multiplyScalar(.93).getStyle(),2);if(t.snor)for(const s of [-1,1])b.ell(s*.042,.105,.182,.05,.02,.02,t.haar,2,0,0,s*.25);b.ell(0,.068,.166,.045,.012,.012,'#9a4038',2);
    const H=t.haar;if(t.kapsel==='warrig'){b.ell(0,.27,-.035,.2,.135,.185,H,3);for(let i=0;i<9;i++){const a=-1.3+i*.33;b.ell(sin(a)*.13,.35+.03*(i%2),.07+cos(a)*.03,.055,.09,.05,H,2,.5,0,-a*.8);}for(const s of [-1,1])b.ell(s*.165,.22,-.04,.04,.09,.11,H,2);}
    if(t.kapsel==='kaal'){for(const s of [-1,1])b.ell(s*.165,.17,-.05,.045,.08,.12,H,2);b.ell(0,.17,-.14,.14,.09,.06,H,2);b.ell(.02,.375,0,.05,.03,.03,H,1);}
    if(t.kapsel==='krul'){b.ell(0,.26,-.04,.2,.14,.18,H,3);for(let i=0;i<9;i++){const a=i/9*2*PI;b.buis(sin(a)*.17,.3+(cos(a)<0?.02:.07),cos(a)*.13-.02,.052,.052,.11,t.rol||'#ff9fb2',10,0,PI/2);}}
    if(t.kapsel==='knot'){b.ell(0,.25,-.045,.198,.15,.175,H,3).ell(0,.42,-.06,.09,.08,.09,H,3);for(const s of [-1,1])b.ell(s*.17,.18,-.03,.035,.1,.09,H,2);}
    if(t.bril)for(const s of [-1,1])b.vorm(new THREE.TorusGeometry(.055,.009,6,18),mat(s*.068,.19,.186),'#3a3048');if(t.muts){b.als(8,b=>b.ell(0,.3,-.02,.195,.13,.185,t.muts,3));b.ell(.16,.42,-.1,.05,.05,.05,'#fff',2).ell(.1,.4,-.06,.09,.06,.07,t.muts,2);}},kop);
  const been=s=>{const g=new THREE.Group();g.position.set(s*.095,.78,0);r.add(g);maak(b=>{b.soort=t.streep?8:0;b.pil(0,-.32,0,.078,.46,t.broek);b.soort=0;b.ell(0,-.7,.055,.085,.075,.15,t.schoen||'#6a4a8a',3);if(t.pluis)b.ell(0,-.65,.12,.06,.045,.05,'#fff',2);},g);return g;},arm=s=>{const g=new THREE.Group();g.position.set(s*.215,.42,0);lijf.add(g);maak(b=>{b.soort=t.streep?8:0;b.pil(s*.02,-.16,0,.06,.24,t.jas,0,s*.06);b.soort=0;b.pil(s*.035,-.37,0,.045,.14,t.mouw?t.jas:huid);b.ell(s*.04,-.5,.01,.055,.065,.05,huid,2);},g);return g;};
  return{o,r,lijf,romp,kop,b1:been(-1),b2:been(1),a1:arm(-1),a2:arm(1),basis:t.lang||1,dik:1,schaal:1,fase:0};}
function schimPop(){const o=new THREE.Group(),r=new THREE.Group(),b=new Bouw();o.add(r);const K='#2c2447';b.vorm(new THREE.CylinderGeometry(.16,.5,1.7,20,6),mat(0,.95,0),K);b.ell(0,1.75,0,.24,.2,.2,K,4).ell(0,2.02,0,.2,.25,.2,'#1a1430',4);b.buis(0,2.2,0,.42,.42,.035,'#3a2f5c',24).buis(0,2.42,0,.17,.22,.42,'#3a2f5c',20).buis(0,2.27,0,.226,.23,.07,'#7fd6b0',20);b.als(9,b=>{for(const s of [-1,1])b.ell(s*.075,2.05,.175,.042,.055,.03,'#9dffd0',2);b.ell(0,1.94,.19,.05,.012,.012,'#9dffd0',2);});b.vorm(new THREE.TorusGeometry(.2,.06,8,20),mat(0,1.82,0,PI/2),'#7b5ea7');b.zb(.12,1.55,.2,.1,.5,.04,'#7b5ea7',.02);
  const m=new THREE.Mesh(b.klaar(),MATP);m.castShadow=true;r.add(m);const arm=s=>{const g=new THREE.Group();g.position.set(s*.24,1.72,0);r.add(g);const q=new Bouw();q.pil(s*.05,-.42,0,.06,.75,K,0,s*.1).ell(s*.1,-.92,0,.09,.1,.06,'#cfc8ea',2);const n=new THREE.Mesh(q.klaar(),MATP);n.castShadow=true;g.add(n);return g;};return{o,r,schim:true,a1:arm(-1),a2:arm(1),romp:m,basis:1,dik:1,schaal:1,fase:0};}
function hondPop(){const o=new THREE.Group(),r=new THREE.Group();o.add(r);const K='#b06a3a',D='#6d3d22',mk=(doe,wie,x=0,y=0,z=0)=>{const b=new Bouw();doe(b);const m=new THREE.Mesh(b.klaar(),MATP);m.castShadow=true;m.position.set(x,y,z);wie.add(m);return m;};
  const romp=mk(b=>{b.pil(0,0,0,.15,.58,K,PI/2).ell(0,-.03,.22,.155,.16,.2,'#e6c39a',3).ell(0,.06,-.12,.13,.12,.24,D,3);b.vorm(new THREE.TorusGeometry(.135,.028,8,18),mat(0,.08,.4,.5),'#e2463c').ell(0,-.06,.49,.03,.03,.02,'#f2c14e',2);},r,0,.33,0);
  const kop=new THREE.Group();kop.position.set(0,.5,.46);r.add(kop);mk(b=>{b.ell(0,.06,0,.14,.14,.15,K,4).ell(0,.01,.16,.075,.065,.12,'#e6c39a',3).ell(0,.045,.28,.032,.026,.022,'#1a1420',2);for(const s of [-1,1])b.ell(s*.135,.02,-.02,.035,.13,.08,D,3,0,0,s*.25).ell(s*.055,.1,.125,.026,.03,.018,'#fff',2).ell(s*.054,.1,.139,.015,.019,.012,'#1a1420',2);b.ell(0,-.05,.2,.03,.012,.05,'#ef7b86',2);},kop);
  const staart=new THREE.Group();staart.position.set(0,.42,-.42);r.add(staart);mk(b=>b.pil(0,.1,-.06,.028,.22,D,-.5),staart);const po=[];for(const [x,z] of [[-.09,.25],[.09,.25],[-.09,-.28],[.09,-.28]]){const g=new THREE.Group();g.position.set(x,.26,z);r.add(g);mk(b=>b.pil(0,-.11,0,.045,.12,K).ell(0,-.21,.03,.055,.04,.075,'#e6c39a',2),g);po.push(g);}
  return{o,r,romp,kop,staart,po,hond:true,basis:1,dik:1,schaal:1,fase:0};}
function autoPop(kleur){const o=new THREE.Group(),b=new Bouw(),r=[];const maak=k=>{const b=new Bouw();b.zb(0,.48,0,1.4,.42,2.7,k,.16).zb(0,.62,.85,1.28,.3,1,k,.14).zb(0,.62,-1,1.34,.34,.7,k,.14);b.als(8,b=>b.zb(0,.785,.85,.36,.02,.96,'#fff3cf',.008));b.zb(0,.62,-.1,1.05,.12,1,'#3a2f4a',.04).zb(0,.92,-.52,1,.62,.18,'#5b3a4a',.08);b.zb(0,1.0,.42,1.15,.36,.05,'#a9d6ea',.02,0,-.35);b.vorm(new THREE.TorusGeometry(.16,.025,8,20),mat(0,.93,.2,-.9),'#1d1733');b.als(9,b=>{for(const s of [-1,1])b.ell(s*.45,.6,1.33,.13,.13,.06,'#fff0b8',3).zb(s*.5,.62,-1.36,.2,.1,.03,'#ff4a3a',.01);});b.zb(0,.34,1.38,1.3,.13,.1,'#c9d2dc',.04).zb(0,.34,-1.38,1.3,.13,.1,'#c9d2dc',.04);b.blok(.6,1.3,-1.2,.02,1.2,.02,'#c9d2dc').blok(.6,1.78,-1.38,.015,.22,.34,'#f2c14e');return b.klaar();};
  const lak=new THREE.Mesh(maak(kleur),new THREE.MeshStandardMaterial().copy(MATP));lak.material.onBeforeCompile=MATP.onBeforeCompile;lak.material.customProgramCacheKey=MATP.customProgramCacheKey;lak.material.roughness=.4;lak.castShadow=true;o.add(lak);for(const [x,z] of [[-1,.88],[1,.88],[-1,-.88],[1,-.88]]){const g=new THREE.Group();g.position.set(x*.68,.31,z);const q=new Bouw();q.buis(0,0,0,.31,.31,.22,'#231d33',22,0,PI/2).buis(x*.06,0,0,.18,.18,.13,'#f3ece0',16,0,PI/2);for(let i=0;i<5;i++)q.blok(x*.13,sin(i*1.257)*.1,cos(i*1.257)*.1,.02,.05,.05,'#8c7a9a');const m=new THREE.Mesh(q.klaar(),MATP);m.castShadow=true;g.add(m);o.add(g);r.push(g);}
  return{o,r,verf(k){lak.geometry.dispose();lak.geometry=maak(k);}};}
function lumoPop(){const o=new THREE.Group(),b=new Bouw();b.buis(0,.17,0,.05,.13,.09,'#e9b949',14).buis(0,-.15,0,.12,.09,.06,'#e9b949',14);b.vorm(new THREE.TorusGeometry(.075,.014,6,18),mat(0,.27,0),'#e9b949');for(let i=0;i<4;i++)b.buis(sin(i*PI/2+.78)*.115,0,cos(i*PI/2+.78)*.115,.01,.01,.28,'#c9922e',6);for(const s of [-1,1]){b.ell(s*.042,.01,.1,.017,.026,.01,'#3a2010',2);b.ell(s*.17,.07,-.06,.1,.05,.012,'#fff4d6',2,0,s*.5,s*.5);}b.ell(0,-.045,.102,.022,.009,.008,'#3a2010',2);b.als(9,b=>b.ell(0,0,0,.1,.13,.1,'#ffd27a',3));o.add(new THREE.Mesh(b.klaar(),MATP));
  const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d'),q=g.createRadialGradient(64,64,4,64,64,64);q.addColorStop(0,'rgba(255,214,130,.75)');q.addColorStop(.35,'rgba(255,190,90,.24)');q.addColorStop(1,'rgba(255,180,80,0)');g.fillStyle=q;g.fillRect(0,0,128,128);const s=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));s.scale.setScalar(1.5);o.add(s);return o;}
return{S,U,MAT,MATP,MATL,Bouw,HOOG,deuren,lampen,plekken,gebouwen,G:{huis,boven,zolder,oma,sem,schim,school},buitenG,hemel,duw,onder,dicht,zicht,pad,vrijLijn,vrijeCel,cel,cx,cz,LINK,mens,schimPop,hondPop,autoPop,lumoPop,mat,TEL};
};
