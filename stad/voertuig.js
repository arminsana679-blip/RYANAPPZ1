// 🚤 Blaze Runners: buggy, speedboot, moerasboot en watervliegtuig (eigen vormen)
window.BlazeVoertuig=function(K){'use strict';
const {THREE,Bouw,mat,rooster,dwars,wiel,LAK,MAT,GLAS}=K,{PI,sin,cos,abs,min,max,hypot}=Math;
const V=(...a)=>new THREE.Vector3(...a);
const staaf=(b,p,q,r,k,n=8)=>{const a=V(...p),c=V(...q),d=c.clone().sub(a),l=d.length();b.vorm(new THREE.CylinderGeometry(r,r,l,n),new THREE.Matrix4().compose(a.add(c).multiplyScalar(.5),new THREE.Quaternion().setFromUnitVectors(V(0,1,0),d.normalize()),V(1,1,1)),k);};
const vlak=pt=>{const v=new THREE.Shape();v.moveTo(...pt[0]);for(const q of pt.slice(1))q.length===4?v.quadraticCurveTo(...q):v.lineTo(...q);v.closePath();return v;};
const rond=(pt,br,bv=.05)=>dwars(vlak(pt),br-2*bv,{bevelEnabled:true,bevelThickness:bv,bevelSize:.03,bevelSegments:3,bevelOffset:-.03});
const stoel=(b,x,y,z,k='#1c1d20')=>{b.vorm(new THREE.CapsuleGeometry(.09,.3,4,10).scale(1,1,2.3),mat(x,y,z,0,0,PI/2),k);b.vorm(new THREE.CapsuleGeometry(.09,.34,4,10).scale(2.3,1,1),mat(x,y+.36,z-.24,-.2),k);b.vorm(new THREE.CapsuleGeometry(.07,.1,4,10).scale(1,1,.8),mat(x,y+.74,z-.32,0,0,PI/2),k);};
function buggy(k){const lak=new Bouw(),b=new Bouw(),D='#1a1b1e',G='#c9ced2';
  for(const i of [-1,1])for(const z of [-1.18,1.22]){const x=i*.93,R=.47;b.vorm(new THREE.TorusGeometry(R-.15,.15,12,26).scale(1,1,1.15),mat(x,R,z,0,PI/2),'#17181a');for(let q=0;q<16;q++){const a=q*PI/8;for(const e of [-1,1])b.blok(x+e*.09,R+sin(a)*(R-.01),z+cos(a)*(R-.01),.13,.07,.07,'#101112',0,-a);}
    b.buis(x,R,z,.2,.2,.26,'#2b2d31',18,0,PI/2);b.vorm(new THREE.TorusGeometry(.2,.025,6,20),mat(x+i*.14,R,z,0,PI/2),G);for(let q=0;q<6;q++)b.blok(x+i*.145,R+sin(q*1.047)*.1,z+cos(q*1.047)*.1,.03,.04,.18,G,0,-q*1.047);
    staaf(b,[i*.32,.52,z],[x-i*.1,R,z],.035,'#55595e');staaf(b,[i*.32,.42,z*.86],[x-i*.1,R-.04,z],.03,'#55595e');staaf(b,[i*.42,1.0,z*.9],[x-i*.16,R+.04,z],.055,k,10);for(let q=0;q<6;q++){const t=q/6;b.vorm(new THREE.TorusGeometry(.07,.016,6,12),mat(i*.42+(x-i*.16-i*.42)*(.15+t*.6),1-(.96-R)*(.15+t*.6),z*(.9+.1*t),PI/2),'#d8dcdf');}
    lak.vorm(rooster((u,v)=>{const a=.35+u*2.35;return[x+(v-.5)*.42,R+sin(a)*(R+.12)*(1+.0*v),z+cos(a)*(R+.13)];},10,2),null,k);}
  lak.vorm(rond([[-1.35,.5],[-1.42,.82],[-.75,.86],[-.62,.56],[.55,.56],[.78,1.0],[1.35,.86,1.62,.66],[1.6,.46],[1.2,.36],[-1.1,.36]],1.0,.08),null,k);
  for(const i of [-1,1]){lak.vorm(rond([[-.85,.5],[-.7,.84],[-.1,.62],[.4,.62],[.82,.95],[.9,.5]],.1,.03).translate(i*.56,0,0),null,k);b.blok(i*.56,.44,0,.14,.1,1.7,D);}
  lak.vorm(rond([[.62,.98],[1.3,.9],[1.52,.78],[1.5,.72],[.62,.9]],.62,.03),null,'#e9e7e1');
  b.blok(0,.5,-.05,.98,.06,1.2,D);b.blok(0,.92,.68,1,.22,.1,D,0,-.3);stoel(b,.29,.6,-.22);stoel(b,-.29,.6,-.22);b.vorm(new THREE.TorusGeometry(.15,.018,8,20),mat(.29,1.06,.36,-.6),D);staaf(b,[.29,1.06,.36],[.29,.95,.62],.02,D);
  const A=.055,kg='#d7dadd';for(const i of [-1,1]){const x=i*.55,t=i*.47;staaf(b,[x,.95,.72],[t,1.72,.22],A*.6,kg);staaf(b,[t,1.72,.22],[t,1.76,-.62],A*.6,kg);staaf(b,[t,1.76,-.62],[x,.86,-.98],A*.6,kg);staaf(b,[t,1.74,-.4],[x,.62,-.55],A*.5,kg);staaf(b,[x,.9,-.55],[x,.86,.66],A*.5,kg);b.vorm(new THREE.CapsuleGeometry(.05,.16,4,10),mat(i*.36,.76,1.56,0,0,PI/2+i*.2),'#fffdf2');b.blok(i*.42,.74,-1.42,.2,.07,.05,'#c3141c');}
  for(const [y,z] of [[1.72,.22],[1.76,-.62],[.86,-.98]])staaf(b,[-.5,y,z],[.5,y,z],A*.6,kg);staaf(b,[-.47,1.72,.22],[.47,1.76,-.62],A*.4,kg);b.blok(0,1.8,-.2,1.0,.03,.86,D);b.blok(0,1.82,.24,.74,.09,.06,D);for(let q=-3;q<4;q++)b.vorm(new THREE.SphereGeometry(.035,8,6),mat(q*.1,1.82,.28),'#fff8dc');
  staaf(b,[-.42,.55,1.66],[.42,.55,1.66],.035,kg);staaf(b,[-.34,.8,1.6],[.34,.8,1.6],.03,kg);for(const i of [-1,1])staaf(b,[i*.34,.8,1.6],[i*.42,.42,1.62],.03,kg);
  b.buis(.2,.78,-1.45,.05,.06,.4,'#8d949b',10,PI/2-.2);b.blok(0,.78,-1.05,.6,.3,.45,'#33363b');for(let q=0;q<4;q++)b.blok(0,.95,-1.2+q*.1,.5,.03,.05,'#7f868c');
  return[[lak.klaar(),LAK],[b.klaar(),MAT]];}
// romp: doorsnede loopt van de linkerrand langs de kiel naar de rechterrand
const romp=(L,W,yd,yk,o={})=>rooster((u,v)=>{const z=-L+u*2*L,t=max(0,z/L-(o.recht||0))/(1-(o.recht||0)),w=max(.02,W*(1-t**(o.punt||2.3))),a=v*2-1,s=abs(a),k=yk+(yd+.12-yk)*t**(o.hef||2.6),d=yd+(o.boeg||.22)*t*t,kn=k+(d-k)*(o.knik||.42),x=s<.6?w*(o.kb||.84)*s/.6:w*((o.kb||.84)+(1-(o.kb||.84))*(s-.6)/.4),y=s<.6?k+(kn-k)*(s/.6):kn+(d-kn)*(s-.6)/.4;return[Math.sign(a)*x,y,z];},26,14,true);
function boot(k){const lak=new Bouw(),b=new Bouw(),gl=new Bouw(),L=3.2,W=1.12,yd=.62;const wl=(z,W2=W)=>{const t=max(0,z/L);return max(.02,W2*(1-t**2.3));},dh=z=>{const t=max(0,z/L);return yd+.22*t*t;};
  lak.vorm(romp(L,W,yd,-.42),null,'#f2f1ec');lak.vorm(rooster((u,v)=>{const z=-L+u*2*L*.985,w=wl(z);return[(w*.9+.013+ (w*.1)*v)*K2,dh(z)-.3+.24*v,z];},24,2),null,k);lak.vorm(rooster((u,v)=>{const z=-L+u*2*L*.985,w=wl(z);return[-(w*.9+.013+(w*.1)*v)*K2,dh(z)-.3+.24*v,z];},24,2),null,k);
  // dek voor, kuip achter
  lak.vorm(rooster((u,v)=>{const z=.55+u*(L-.56),w=wl(z);return[(v*2-1)*w,dh(z)+.1*(1-(v*2-1)**2)*(1-u),z];},12,8),null,'#f7f6f1');for(const i of [-1,1])lak.vorm(rooster((u,v)=>{const z=-L+u*(L+.6),w=wl(z);return[i*(w-.24*v),dh(z)+.03*sin(v*PI),z];},10,3),null,'#f7f6f1');
  b.vorm(rooster((u,v)=>{const z=-L+.02+u*(L+.55),w=wl(z)-.23;return[(v*2-1)*w,.16,z];},4,2),null,'#8a6d4c');for(const i of [-1,1])b.blok(i*(W-.25),.39,-1.3,.03,.48,3.8,'#e4e1d8');b.blok(0,.39,.56,1.75,.5,.05,'#e4e1d8');lak.vorm(new THREE.BoxGeometry(2.2,.5,.12),mat(0,.36,-L+.04),k);
  stoel(b,.42,.42,-.35,'#e9e4d6');stoel(b,-.42,.42,-.35,'#e9e4d6');b.vorm(new THREE.CapsuleGeometry(.14,1.3,4,10).scale(1,1,1.6),mat(0,.42,-2.15,0,0,PI/2),'#e9e4d6');b.vorm(new THREE.CapsuleGeometry(.1,1.3,4,10).scale(2,1,1),mat(0,.68,-2.42,0,0,PI/2),k);
  b.vorm(new THREE.CapsuleGeometry(.16,.5,5,12).scale(1,.8,1),mat(.42,.72,.42,0,0,PI/2),'#23262b');b.vorm(new THREE.TorusGeometry(.17,.02,8,22),mat(.42,.82,.2,-.5),'#17181b');
  gl.vorm(rooster((u,v)=>{const a=(u-.5)*2.3;return[sin(a)*(.98-.1*v),.72+.42*v,.35+cos(a)*.5-.28*v];},14,2),null,'#fff');staaf(b,[-.8,1.14,.28],[.8,1.14,.28],.0,'#ccc');b.vorm(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([0,.25,.5,.75,1].map(u=>{const a=(u-.5)*2.3;return V(sin(a)*.88,1.14,.07+cos(a)*.5);})),18,.016,6),null,'#cfd4d8');
  for(const i of [-1,1]){b.vorm(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[.95,.68,1.0],[.9,.98,1.3],[.62,1.05,2.2],[.1,1.08,2.95]].map(q=>V(i*q[0],q[1],q[2]))),16,.018,6),null,'#d5dade');staaf(b,[i*.72,.72,1.95],[i*.68,1.04,2.0],.014,'#d5dade');}
  lak.vorm(new THREE.CapsuleGeometry(.21,.3,5,14).scale(.9,1,1.2),mat(0,.9,-L-.18),'#1d2024');b.blok(0,.4,-L-.2,.14,.9,.3,'#2a2d32');b.buis(0,-.32,-L-.24,.06,.08,.5,'#2a2d32',10,PI/2);for(let q=0;q<3;q++)b.blok(sin(q*2.094)*.1,-.32+cos(q*2.094)*.1,-L-.48,.09,.2,.03,'#8d949b',0,0);
  return[[lak.klaar(),LAK],[b.klaar(),MAT],[gl.klaar(),GLAS]];}
const K2=1;
function moeras(k){const lak=new Bouw(),b=new Bouw(),L=2.3,W=1.08;lak.vorm(romp(L,W,.42,-.16,{recht:.35,punt:3.2,hef:1.6,kb:.95,knik:.25,boeg:.16}),null,'#a9afb2');b.vorm(rooster((u,v)=>{const z=-L+.03+u*(2*L-.35),t=max(0,z/L-.35)/.65,w=W*(1-t**3.2)-.04;return[(v*2-1)*w,.12+.3*t*t,z];},12,2),null,'#5c6360');for(const i of [-1,1])lak.vorm(rooster((u,v)=>{const z=-L+u*2*L*.97,t=max(0,z/L-.35)/.65,w=W*(1-t**3.2);return[i*(w+.02),.24+.16*t*t+.15*v,z];},16,1),null,k);
  b.blok(0,.45,.75,1.4,.34,.5,'#4a4f4e');b.vorm(new THREE.CapsuleGeometry(.1,1.1,4,10).scale(1,1,2),mat(0,.68,.75,0,0,PI/2),'#23262a');
  for(const i of [-1,1]){staaf(b,[i*.42,.14,.1],[i*.3,1.0,-.2],.028,'#c9ced2');staaf(b,[i*.42,.14,-.6],[i*.3,1.0,-.3],.028,'#c9ced2');}stoel(b,0,1.08,-.18);staaf(b,[.34,.95,0],[.34,1.45,.12],.018,'#1a1b1e');
  b.blok(0,.75,-1.0,.5,.55,.7,'#3a3e43');for(let q=0;q<4;q++)for(const i of [-1,1])b.buis(i*.32,.82,-1.25+q*.17,.09,.09,.2,'#7c838a',10,0,PI/2);b.buis(0,1.38,-1.25,.12,.12,.3,'#2a2d31',12,PI/2);
  const kg='#d3d7da';for(const z of [-1.18,-1.75])for(const r of [.98,.66,.34])b.vorm(new THREE.TorusGeometry(r,.014,6,36),mat(0,1.38,z),kg);for(let q=0;q<16;q++){const a=q*PI/8,x=sin(a),y=cos(a);staaf(b,[x*.98,1.38+y*.98,-1.18],[x*.98,1.38+y*.98,-1.75],.012,kg,5);staaf(b,[0,1.38,-1.18],[x*.98,1.38+y*.98,-1.18],.008,kg,4);}
  for(const i of [-1,1]){staaf(b,[i*.75,.2,-1.45],[i*.75,.75,-1.45],.03,kg);lak.vorm(new THREE.BoxGeometry(.04,1.5,.5),mat(i*.4,1.38,-2.05),k);}b.blok(0,2.1,-2.05,.9,.03,.05,kg).blok(0,.66,-2.05,.9,.03,.05,kg);
  return[[lak.klaar(),LAK],[b.klaar(),MAT]];}
function vlieg(k){const lak=new Bouw(),b=new Bouw(),gl=new Bouw(),wit='#f3f2ed';
  const prof=[[-4.1,.08,.12,1.75],[-3.6,.16,.22,1.7],[-2.2,.36,.42,1.5],[-1,.56,.66,1.35],[.2,.62,.76,1.3],[1.3,.6,.66,1.22],[2.1,.52,.54,1.16],[2.75,.4,.42,1.14],[2.95,.12,.12,1.14]];const pr=u=>{const f=u*(prof.length-1),i=min(prof.length-2,Math.floor(f)),t=f-i,s=t*t*(3-2*t);return prof[i].map((q,n)=>n?q+(prof[i+1][n]-q)*s:q+(prof[i+1][0]-q)*t);};
  const huid=(a0,a1,uit,u0=0,u1=1,n=40,m=20)=>rooster((u,v)=>{const [z,w,h,y]=pr(u0+(u1-u0)*u),a=a0+(a1-a0)*v,c=cos(a),s=sin(a),e=.78,f=q=>Math.sign(q)*abs(q)**e;return[f(s)*(w+uit),y+f(c)*(h+uit),z];},n,m,true);
  lak.vorm(huid(0,2*PI,0),null,wit);for(const i of [-1,1])lak.vorm(huid(i*1.75,i*2.35,.012,.02,.95,30,4),null,k);
  gl.vorm(huid(-1.2,1.2,.012,.575,.66,6,16),null,'#fff');for(const i of [-1,1])for(const [p,q] of [[.33,.39],[.41,.47],[.49,.56]])gl.vorm(huid(i*.85,i*1.45,.012,p,q,5,6),null,'#fff');
  const vleugel=(o,sp,ko,x0,y,z,kl,m)=>{const g=rooster((u,v)=>{const a=u*2*PI,s=v*2-1,c=ko*(1-.18*abs(s)**2),e=abs(s)>.96?.3:1;return[x0+s*sp,y+sin(a)*ko*.075*e*(1+.5*cos(a))+abs(s)*.12,z+cos(a)*c/2*(abs(s)>.98?.85:1)];},20,24,m);o.vorm(g,null,kl);};
  vleugel(lak,5.4,1.5,0,2.12,.35,wit);vleugel(lak,1.85,.85,0,1.82,-3.75,wit);for(const i of [-1,1])lak.vorm(new THREE.BoxGeometry(1.1,.02,1.25),mat(i*4.6,2.33,.35,0,0,i*.02),k);
  lak.vorm(rond([[-4.3,1.7],[-4.45,3.1],[-3.95,3.15],[-3.1,2.0],[-2.6,1.85]],.14,.04),null,k);
  for(const i of [-1,1]){staaf(b,[i*.55,.9,.4],[i*3.1,2.12,.4],.045,'#dfe2e4');staaf(b,[i*.5,.85,1.1],[i*1.15,.05,1.1],.045,'#aab0b4');staaf(b,[i*.5,.85,-.6],[i*1.15,.05,-.6],.045,'#aab0b4');staaf(b,[i*.5,.85,1.1],[i*1.15,.05,-.6],.02,'#aab0b4');
    lak.vorm(rooster((u,v)=>{const z=-2.5+u*5.3,t=abs(u-.55)/.55,w=.34*(1-max(0,t)**3.2)+.01,a=v*2*PI,up=u>.75?(u-.75)*1.2:0;return[i*1.15+sin(a)*w,-.18+up+cos(a)*(cos(a)>0?.2:.3)*(1-t**4*.9),z];},24,14,true),null,wit);lak.vorm(rooster((u,v)=>{const z=-1.9+u*4;return[i*1.15+(v-.5)*.3,.035,z];},4,1),null,k);
    for(const z of [-.5,1.7])b.vorm(new THREE.TorusGeometry(.12,.06,8,16),mat(i*1.15,-.42,z,0,PI/2),'#17181a');}
  b.vorm(new THREE.SphereGeometry(.2,14,10).scale(1,1,1.5),mat(0,1.14,3.0),'#2a2d31');for(const i of [-1,1])b.blok(i*.33,1.0,2.6,.1,.12,.5,'#2f3338');stoel(b,.28,.95,.75);
  return[[lak.klaar(),LAK],[b.klaar(),MAT],[gl.klaar(),GLAS]];}
function jetski(k){const lak=new Bouw(),b=new Bouw(),D='#1b1d20';lak.vorm(romp(1.45,.56,.36,-.26,{hef:2,boeg:.16}),null,'#eceae4');for(const i of [-1,1])lak.vorm(rooster((u,v)=>{const z=-1.45+u*2.8,t=max(0,z/1.45),w=max(.02,.56*(1-t**2.3));return[i*(w*.97+.012),.12+.16*t*t+.2*v,z];},18,2),null,k);
  lak.vorm(rooster((u,v)=>{const z=-1.43+u*2.86,t=max(0,z/1.45),w=max(.01,.55*(1-t**2.3)),a=v*2-1;return[a*w,.36+.16*t*t+(1-a*a)*(z<.2?.06:.06+.3*sin(min(1,(z-.2)/1.2)*PI)**.8),z];},24,10),null,k);
  b.vorm(new THREE.CapsuleGeometry(.17,.75,6,14).scale(1,1,1.05),mat(0,.5,-.5,PI/2),D);b.vorm(new THREE.CapsuleGeometry(.15,.2,6,14),mat(0,.62,-.95,PI/2-.25),D);b.vorm(new THREE.CapsuleGeometry(.12,.3,6,14).scale(1.1,1,1),mat(0,.74,.42,-.5),k);staaf(b,[-.36,1.0,.2],[.36,1.0,.2],.02,'#9aa1a7');for(const i of [-1,1]){staaf(b,[i*.24,1.0,.2],[i*.38,1.0,.18],.03,D);b.blok(i*.46,.4,-.4,.14,.04,1.5,D);b.vorm(new THREE.SphereGeometry(.07,10,8).scale(1,.7,.4),mat(i*.27,.86,.62),D);}b.blok(0,.9,.5,.3,.16,.03,'#2c3a44',0,-.6);b.buis(0,-.05,-1.47,.1,.12,.16,'#2a2d32',12,PI/2);
  return[[lak.klaar(),LAK],[b.klaar(),MAT]];}
const schroefG=(()=>{const b=new Bouw();for(const i of [0,1])b.vorm(new THREE.BoxGeometry(.14,2,.03),mat(0,0,0,0,0,i*PI/2),'#1c1e21');return b.klaar();})(),schijfM=new THREE.MeshBasicMaterial({color:'#cfd6db',transparent:true,opacity:.16,side:THREE.DoubleSide,depthWrite:false}),schijfG=new THREE.CircleGeometry(1,30);
return{vormen:{jetski,buggy,boot,moeras,vlieg},schroef(s){const o=new THREE.Group(),m=new THREE.Mesh(schroefG,MAT),d=new THREE.Mesh(schijfG,schijfM);o.add(m,d);o.blad=m;o.schijf=d;if(s==='vlieg')o.position.set(0,1.14,3.12);else{o.position.set(0,1.38,-1.48);o.scale.setScalar(.9);}return o;}};
};
