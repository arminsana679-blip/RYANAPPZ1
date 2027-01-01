// 🌊 Hoogwater: eigen eilandspel. Dit bestand: beeld, licht, hulpjes en geluid.
const T3=THREE,{min,max,abs,sin,cos,PI,floor,hypot,sqrt,atan2,random}=Math,$=i=>document.getElementById(i);
const klem=(v,a,b)=>v<a?a:v>b?b:v,meng=(a,b,t)=>a+(b-a)*t,glad=(a,b,x)=>{x=klem((x-a)/(b-a),0,1);return x*x*(3-2*x);};
const TEST=location.hash.includes('test'),TEL=matchMedia('(pointer:coarse)').matches&&!matchMedia('(any-pointer:fine)').matches||location.hash.includes('tel');
// vaste toevalsgetallen: met hetzelfde zaadje krijgt iedereen hetzelfde eiland en dezelfde spullen
function dobbel(z){let a=z>>>0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
const S=new T3.Scene(),cam=new T3.PerspectiveCamera(62,1,.1,1600);S.add(cam);
const R=new T3.WebGLRenderer({canvas:$('wereld'),antialias:!TEL,powerPreference:'high-performance'});
R.outputColorSpace=T3.SRGBColorSpace;R.toneMapping=T3.ACESFilmicToneMapping;R.toneMappingExposure=1.02;R.shadowMap.enabled=true;R.shadowMap.type=T3.PCFSoftShadowMap;
let scherpte=min(devicePixelRatio||1,TEL?1.6:1.75);
function maat(){R.setPixelRatio(scherpte);R.setSize(innerWidth,innerHeight,false);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();}
addEventListener('resize',maat);maat();
const laad=new T3.TextureLoader(),foto=(n,kleur)=>{const t=laad.load('stad/'+n);t.wrapS=t.wrapT=T3.RepeatWrapping;if(kleur)t.colorSpace=T3.SRGBColorSpace;t.anisotropy=TEL?2:8;return t;};
const korrelU={value:foto('korrel.webp')},grasU={value:foto('gras.webp',1)},tijdU={value:0},zeeU={value:0};

// ── Lucht, zon en mist ──
const ZON=new T3.Vector3(.56,.5,.42).normalize(),MIST=new T3.Color('#bcd9dc');
S.fog=new T3.Fog(MIST,180,TEL?760:1050);
const lucht=new T3.Mesh(new T3.SphereGeometry(1300,32,20),new T3.ShaderMaterial({side:T3.BackSide,depthWrite:false,fog:false,uniforms:{t:tijdU,zon:{value:ZON},mist:{value:MIST},nacht:{value:0}},
 vertexShader:'varying vec3 r;void main(){r=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec3 r;uniform float t,nacht;uniform vec3 zon,mist;
 float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
 float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
 float f(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*n(p);p=p*2.07+3.1;a*=.5;}return s;}
 void main(){vec3 d=normalize(r);float y=max(d.y,0.);vec3 c=mix(mist,vec3(.13,.42,.66),pow(smoothstep(0.,.75,y),.62));
 float z=max(dot(d,zon),0.);c+=vec3(1.,.72,.42)*pow(z,9.)*.22+vec3(1.,.9,.7)*pow(z,900.)*6.;
 if(d.y>.02){vec2 p=d.xz/(d.y+.16)*1.5+t*.006;float w=smoothstep(.5,.82,f(p)),s=f(p+zon.xz*.22);c=mix(c,mix(vec3(1.,.97,.92),vec3(.62,.72,.79),smoothstep(.35,.75,s)),w*smoothstep(.02,.2,d.y)*.88);}
 vec3 nk=mix(mist,vec3(.01,.03,.08),pow(smoothstep(0.,.6,y),.6))+dot(c,vec3(.3))*.05;vec2 st=floor(d.xz/(y+.2)*90.);nk+=step(.9965,h(st))*smoothstep(.1,.3,y)*.7;nk+=vec3(.8,.9,1.)*smoothstep(.9988,.9993,z);c=mix(c,nk,nacht);gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`}));lucht.frustumCulled=false;lucht.renderOrder=-5;S.add(lucht);
{const p=new T3.PMREMGenerator(R),s=new T3.Scene();s.add(lucht);const g=new T3.Mesh(new T3.CircleGeometry(900,24).rotateX(-PI/2).translate(0,-40,0),new T3.MeshBasicMaterial({color:'#4f6b50'}));s.add(g);S.environment=p.fromScene(s,.02,.5,1500).texture;S.add(lucht);}
const hemi=new T3.HemisphereLight('#cfe9f2','#7d7455',.75),zon=new T3.DirectionalLight('#ffe7c4',3.1);S.add(hemi,zon,zon.target);
zon.castShadow=true;zon.shadow.mapSize.setScalar(TEL?1024:2048);{const c=zon.shadow.camera,w=TEL?34:52;c.left=c.bottom=-w;c.right=c.top=w;c.near=10;c.far=330;}zon.shadow.bias=-.0006;zon.shadow.normalBias=.05;
function zonVolg(x,y,z){const s=2;x=Math.round(x/s)*s;z=Math.round(z/s)*s;zon.target.position.set(x,y,z);zon.position.set(x+ZON.x*160,y+ZON.y*160,z+ZON.z*160);}

// ── Vormen samenvoegen tot één model ──
const _M=new T3.Matrix4(),_Q=new T3.Quaternion(),_E=new T3.Euler(),_P=new T3.Vector3(),_Z=new T3.Vector3(),_K=new T3.Color();
const mat=(x=0,y=0,z=0,rx=0,ry=0,rz=0,sx=1,sy=sx,sz=sx)=>new T3.Matrix4().compose(_P.set(x,y,z),_Q.setFromEuler(_E.set(rx,ry,rz)),_Z.set(sx,sy,sz));
class Bouw{constructor(){this.p=[];this.n=[];this.k=[];}
 vorm(g,m,kl){g=g.index?g.toNonIndexed():g;g.applyMatrix4(m||mat());const a=g.attributes.position.array,b=g.attributes.normal.array;_K.set(kl);for(let i=0;i<a.length;i++){this.p.push(a[i]);this.n.push(b[i]);}for(let i=0;i<a.length/3;i++)this.k.push(_K.r,_K.g,_K.b);return this;}
 doos(x,y,z,w,h,d,kl,ry=0,rx=0,rz=0){return this.vorm(new T3.BoxGeometry(w,h,d),mat(x,y,z,rx,ry,rz),kl);}
 buis(x,y,z,r1,r2,h,kl,rx=0,rz=0,n=12){return this.vorm(new T3.CylinderGeometry(r1,r2,h,n),mat(x,y,z,rx,0,rz),kl);}
 bol(x,y,z,r,kl,sx=1,sy=1,sz=1,n=14){return this.vorm(new T3.SphereGeometry(r,n,max(6,n*.7|0)),mat(x,y,z,0,0,0,sx,sy,sz),kl);}
 kegel(x,y,z,r,h,kl,rx=0,rz=0,n=10){return this.vorm(new T3.ConeGeometry(r,h,n),mat(x,y,z,rx,0,rz),kl);}
 klaar(){const g=new T3.BufferGeometry();g.setAttribute('position',new T3.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new T3.Float32BufferAttribute(this.n,3));g.setAttribute('color',new T3.Float32BufferAttribute(this.k,3));g.computeBoundingSphere();return g;}}
const MAT=new T3.MeshStandardMaterial({vertexColors:true,roughness:.82}),MATLAK=new T3.MeshStandardMaterial({vertexColors:true,roughness:.3,metalness:.15}),MATMETAAL=new T3.MeshStandardMaterial({vertexColors:true,roughness:.34,metalness:.85}),GLOED=new T3.MeshBasicMaterial({vertexColors:true,toneMapped:false});
// muren en hout krijgen nerf en vlekken uit de foto-textuur, zodat niets er als plastic uitziet
const ruwStof=(extra={})=>{const m=new T3.MeshStandardMaterial({vertexColors:true,roughness:.9,...extra});m.onBeforeCompile=q=>{q.uniforms.korrel=korrelU;q.uniforms.zee=zeeU;
 q.vertexShader=q.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vW;varying vec3 vNw;').replace('#include <project_vertex>','#include <project_vertex>\n{mat4 mm=modelMatrix;\n#ifdef USE_INSTANCING\nmm=modelMatrix*instanceMatrix;\n#endif\nvW=(mm*vec4(transformed,1.)).xyz;vNw=mat3(mm)*objectNormal;}');
 q.fragmentShader=q.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vW;varying vec3 vNw;uniform sampler2D korrel;uniform float zee;').replace('#include <color_fragment>',`#include <color_fragment>
 {vec3 a=abs(vNw);vec2 u=a.y>.7?vW.xz:a.x>a.z?vW.zy:vW.xy;vec3 k=texture2D(korrel,u*.23).rgb,k2=texture2D(korrel,u*.045).rgb;diffuseColor.rgb*=.62+.5*k.g+.34*(k2.r-.3);diffuseColor.rgb*=mix(.5,1.,smoothstep(zee,zee+.9,vW.y+k.r*.5));}`);};return m;};
const MATRUW=ruwStof();

// ── Geluid: alles zelf gemaakt met de computer ──
const G={ac:null,aan:true,muz:true,
 start(){if(this.ac){this.ac.resume();return;}try{const a=this.ac=new(window.AudioContext||window.webkitAudioContext)();this.uit=a.createGain();this.uit.gain.value=this.aan?.7:0;this.uit.connect(a.destination);const b=this.ruis=a.createBuffer(1,a.sampleRate*2,a.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=random()*2-1;
   const s=a.createBufferSource(),f=a.createBiquadFilter(),g=this.zee=a.createGain(),l=a.createOscillator(),lg=a.createGain();s.buffer=b;s.loop=true;f.type='lowpass';f.frequency.value=420;g.gain.value=.05;l.frequency.value=.11;lg.gain.value=.03;l.connect(lg).connect(g.gain);s.connect(f).connect(g).connect(this.uit);s.start();l.start();}catch(e){this.ac=null;}},
 zet(a){this.aan=a;if(this.ac)this.uit.gain.value=a?.7:0;},
 toon(f,t,v,vorm='sine',naar=0,wan=0){const a=this.ac;if(!a||!this.aan)return;const o=a.createOscillator(),g=a.createGain(),n=a.currentTime+wan;o.type=vorm;o.frequency.setValueAtTime(f,n);if(naar)o.frequency.exponentialRampToValueAtTime(naar,n+t);g.gain.setValueAtTime(.0001,n);g.gain.linearRampToValueAtTime(v,n+.006);g.gain.exponentialRampToValueAtTime(.0005,n+t);o.connect(g).connect(this.uit);o.start(n);o.stop(n+t+.03);},
 sis(t,v,f,soort='lowpass',wan=0){const a=this.ac;if(!a||!this.aan)return;const b=a.createBufferSource(),q=a.createBiquadFilter(),g=a.createGain(),n=a.currentTime+wan;b.buffer=this.ruis;q.type=soort;q.frequency.value=f;g.gain.setValueAtTime(v,n);g.gain.exponentialRampToValueAtTime(.0005,n+t);b.connect(q).connect(g).connect(this.uit);b.start(n,random());b.stop(n+t);},
 schot(k,ver){const v=1/(1+ver/22);if(v<.05)return;if(k==='donder'){this.sis(.3,.55*v,900);this.toon(150,.2,.4*v,'triangle',45);}else if(k==='verre'){this.sis(.45,.45*v,2200);this.toon(620,.3,.25*v,'sawtooth',70);}else if(k==='ploffer'){this.toon(190,.22,.45*v,'sine',70);this.sis(.12,.2*v,700);}else if(k==='hamer')this.sis(.1,.16*v,1500,'bandpass');else{this.toon(k==='kwik'?740:560,.09,.16*v,'square',130);this.sis(.07,.22*v,3200);}},
 tik(){this.toon(1250,.05,.14,'triangle',900);},kop(){this.toon(1700,.12,.18,'triangle',2300);},au(){this.toon(170,.16,.3,'triangle',80);},hak(){this.sis(.09,.35,650);this.toon(210,.08,.25,'triangle',110);},zet2(){this.toon(260,.07,.2,'triangle',180);this.sis(.06,.2,1100);},
 pak(){this.toon(520,.09,.14,'triangle');this.toon(780,.12,.14,'triangle',0,.07);},kist(){[392,523,659].forEach((f,i)=>this.toon(f,.25,.13,'triangle',0,i*.08));},drink(){this.toon(300,.1,.16,'sine',520);this.toon(340,.1,.16,'sine',600,.14);},
 flonk(){[784,988,1175,1568].forEach((f,i)=>this.toon(f,.35,.12,'sine',0,i*.07));},hoorn(){[98,147].forEach(f=>{this.toon(f,2.2,.22,'sawtooth',f*1.01);});},boem(){this.sis(.5,.6,500);this.toon(100,.45,.5,'sine',34);},win(){[523,659,784,1047,1319].forEach((f,i)=>this.toon(f,.6,.15,'triangle',0,i*.13));},af(){[392,330,262].forEach((f,i)=>this.toon(f,.4,.16,'triangle',0,i*.17));}};
// rustige eigen muziek in het menu
let muzT=0,muzI=0;setInterval(()=>{const a=G.ac;if(!a||!G.aan||!G.muz||a.state!=='running'||document.hidden||!document.body.classList.contains('inMenu')){muzT=0;return;}if(muzT<a.currentTime)muzT=a.currentTime+.05;while(muzT<a.currentTime+.4){const w=muzT-a.currentTime,m=(muzI>>3)%8,ak=[[50,57,62,65],[46,53,58,62],[53,60,65,69],[48,55,60,64],[50,57,62,65],[43,50,58,62],[46,53,58,65],[45,52,57,61]][m],hz=q=>440*2**((q-69)/12),s=muzI%8;if(!s)ak.slice(0,3).forEach(q=>G.toon(hz(q),2.3,.035,'triangle',0,w));if([0,2,3,5,6].includes(s))G.toon(hz(ak[(s*3+m)%4]+12),.5,.045,'sine',0,w);if(s===0||s===5)G.toon(hz(ak[0]-12),.5,.11,'sine',0,w);if(s%2)G.sis(.05,.025,6000,'highpass',w);muzT+=.29;muzI++;}},130);
