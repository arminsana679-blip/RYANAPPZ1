// 🌊 Hoogwater: mensen, skins, wapens en vliegers. De lichamen komen uit Microsoft Rocketbox (MIT, zie stad/mensen-licentie.txt); kleding en uitrusting zijn eigen werk.
const LENGTE=1.06,LIJF={},BEWEEG={},OUDER=STADMENS.ouder;
{const ab=t=>{const b=atob(t),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u.buffer;};
 for(const n in STADMENS){const d=STADMENS[n];if(!d.botten)continue;const vorm=l=>{const g=new T3.BufferGeometry(),P=new Int16Array(ab(l.P)),q=new Float32Array(P.length);for(let i=0;i<P.length;i++)q[i]=P[i]/16000;g.setAttribute('position',new T3.BufferAttribute(q,3));g.setAttribute('normal',new T3.BufferAttribute(new Int8Array(ab(l.N)),4,true));g.setAttribute('uv',new T3.BufferAttribute(new Uint16Array(ab(l.U)),2,true));g.setAttribute('skinIndex',new T3.BufferAttribute(new Uint8Array(ab(l.SI)),4));g.setAttribute('skinWeight',new T3.BufferAttribute(new Uint8Array(ab(l.SW)),4,true));g.setAttribute('deel',new T3.BufferAttribute(new Uint8Array(ab(l.D)),1));g.setIndex(new T3.BufferAttribute(new Uint16Array(ab(l.I)),1));return g;};
  const tex=(f,k)=>{const t=laad.load('stad/mens/'+f+'.webp');t.flipY=false;if(k)t.colorSpace=T3.SRGBColorSpace;t.anisotropy=4;return t;},L={botten:d.botten,inv:d.botten.map(b=>new T3.Matrix4().makeTranslation(-b[0],-b[1],-b[2]))},een=(k,f)=>Object.defineProperty(L,k,{configurable:true,get(){const v=f();Object.defineProperty(L,k,{value:v});return v;}}),sp=n==='ryan'||n==='lina';
  een('hoog',()=>vorm(d.hoog));een('laag',()=>vorm(d.laag));een('t',()=>tex(TEL||sp?n:n+'-g',1));een('nt',()=>TEL?null:tex(n+'-relief'));LIJF[n]=L;}
 for(const k in STADMENS.clips){const c=STADMENS.clips[k];BEWEEG[k]={F:c.F,T:c.T,Q:new Int16Array(ab(c.Q)),P:new Int16Array(ab(c.P))};}}
const mensBol=new T3.Sphere(new T3.Vector3(0,.9,0),1.6);
// stof: kleurt alleen de kleren; patroon 1 strepen, 2 schubben, 3 gloeiende barsten, 4 lichtlijnen, 5 kleurverloop
const PATROON={streep:1,schub:2,barst:3,lijn:4,verloop:5};
function mensStof(s,L){const m=new T3.MeshStandardMaterial({map:L.t,normalMap:L.nt,normalScale:new T3.Vector2(.8,-.8),roughness:.8,envMapIntensity:.7,alphaTest:.42});
 const U={kT:{value:new T3.Color(s.trui||'#fff')},kB:{value:new T3.Color(s.broek||'#fff')},k2:{value:new T3.Color(s.k2||'#fff')},zet:{value:new T3.Vector4(s.trui?1:0,s.broek?1:0,PATROON[s.patroon]||0,s.kaal?L.botten[4][1]+.1:9)},flits:{value:0},tt:tijdU};m.U=U;
 m.onBeforeCompile=q=>{Object.assign(q.uniforms,U);q.vertexShader=q.vertexShader.replace('#include <common>','#include <common>\nattribute float deel;varying float vD;varying vec3 vP;').replace('#include <begin_vertex>','#include <begin_vertex>\nvD=deel;vP=position;');
  q.fragmentShader=q.fragmentShader.replace('#include <common>','#include <common>\nvarying float vD;varying vec3 vP;uniform vec3 kT,kB,k2;uniform vec4 zet;uniform float flits,tt;vec3 gl;float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}')
  .replace('#include <map_fragment>',`#include <map_fragment>
  {vec3 c=diffuseColor.rgb;gl=vec3(0.);float l=dot(c,vec3(.3,.59,.11)),d=floor(vD+.5),hu=smoothstep(1.45,1.9,c.r/max(c.b,.004))*smoothstep(1.12,1.3,c.r/max(c.g,.004))*smoothstep(.03,.09,l);
  bool top=d==1.&&zet.x>.5,br=d==2.&&zet.y>.5;if(top||br){vec3 k=top?kT:kB;vec2 u=vec2(vP.x+vP.z*.8,vP.y);float p=zet.z;
   if(p>.5&&p<1.5)k=mix(k,k2,step(.55,fract(vP.y*9.))*(top?.9:0.));
   else if(p>1.5&&p<2.5){vec2 g=u*vec2(27.,36.);g.x+=.5*mod(floor(g.y),2.);vec2 f=fract(g)-vec2(.5,.95);float r=length(f);k=mix(k,mix(k,k2,.75),smoothstep(.55,.98,r));k*=.8+.4*smoothstep(1.,.4,r);}
   else if(p>2.5&&p<3.5){vec2 g=u*8.;vec2 i=floor(g),f=fract(g);float a=9.,b=9.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 o=vec2(x,y);float e=length(o+vec2(h1(i+o),h1(i+o+7.))-f);if(e<a){b=a;a=e;}else if(e<b)b=e;}float s=smoothstep(.13,.0,b-a);gl=k2*s*(1.3+.7*sin(tt*2.+vP.y*9.))*(1.-hu);}
   else if(p>3.5&&p<4.5){float s=max(smoothstep(.016,.006,abs(fract(vP.y*4.2+abs(vP.x)*1.4)-.5)/4.2),smoothstep(.012,.004,abs(abs(vP.x)-.1))*(top?1.:0.));gl=k2*s*1.7*(1.-hu);}
   else if(p>4.5)k=mix(k2,k,smoothstep(.75,1.4,vP.y));
   diffuseColor.rgb=mix(k*mix(.42,1.25,sqrt(clamp(l,0.,1.))),c,hu);}
  if(d==5.&&vP.y>zet.w)discard;}`)
  .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=gl+vec3(1.,.35,.25)*flits;');};
 m.customProgramCacheKey=()=>'hw'+(L.nt?1:0);return m;}

// ── Uitrusting aan hoofd, borst en schouders (botten 4, 2, 5 en 8) ──
const UIT={
 duikhelm(a){const m=new Bouw(),g=new Bouw();m.bol(0,.115,.03,.185,'#b98a3c',1,1.05,1);m.buis(0,-.04,.02,.17,.2,.07,'#8d6528',0,0,20);m.vorm(new T3.TorusGeometry(.105,.02,8,22),mat(0,.12,.175),'#d9ad58');for(const s of[-1,1])m.vorm(new T3.TorusGeometry(.055,.014,8,16),mat(s*.17,.13,.05,0,s*PI/2,0),'#d9ad58');for(let i=0;i<8;i++)m.bol(cos(i*PI/4)*.105,.12+sin(i*PI/4)*.105,.19,.012,'#f0d48c',1,1,1,6);g.bol(0,.12,.13,.095,'#7ff0de',1,1,.7);a(4,m,MATMETAAL);a(4,g,GLOED);},
 flessen(a){const m=new Bouw();for(const s of[-1,1]){m.buis(s*.085,.02,-.19,.07,.07,.36,'#b98a3c',0,0,14);m.bol(s*.085,.2,-.19,.07,'#d9ad58');}m.buis(0,.23,-.19,.02,.02,.17,'#8d6528',0,PI/2,8);a(2,m,MATMETAAL);},
 koraal(a){const m=new Bouw();for(let i=0;i<7;i++){const h=-1.2+i*.4,l=.11+.05*(i%2);m.buis(sin(h)*.11,.2+cos(h)*.06,-.01,.008,.02,l,i%2?'#ff8f74':'#e8604a',0,-h*.7,7);m.bol(sin(h)*(.11+l*.45),.2+cos(h)*.06+l*.42,-.01,.018,'#ffc2ad',1,1,1,7);}a(4,m,MATLAK);const p=new Bouw();p.bol(.03,.02,0,.115,'#e8604a',1.1,.8,1.15);p.bol(.07,-.04,0,.09,'#ff8f74',1,.8,1.1);a(5,p,MATLAK);const q=new Bouw();q.bol(-.03,.02,0,.115,'#e8604a',1.1,.8,1.15);q.bol(-.07,-.04,0,.09,'#ff8f74',1,.8,1.1);a(8,q,MATLAK);},
 lavamasker(a){const m=new Bouw(),g=new Bouw();m.bol(0,.115,.025,.15,'#1d1a1c',1,1.15,1.05);for(const s of[-1,1]){m.kegel(s*.13,.24,.0,.035,.2,'#2c272a',0,-s*.7,8);g.doos(s*.05,.125,.172,.055,.014,.02,'#ff7a2a',0,0,s*.3);}for(let i=-1;i<2;i++)g.doos(i*.035,.045,.168,.01,.045,.02,'#ffae3a');a(4,m,MATLAK);a(4,g,GLOED);for(const s of[1,-1]){const p=new Bouw();p.kegel(s*.03,.07,0,.09,.16,'#231f22',0,-s*.8,7);a(s>0?5:8,p,MATLAK);}},
 vleugels(a){for(const s of[-1,1]){const m=new Bouw();for(let i=0;i<7;i++){const h=s*(.5+i*.26),l=.62-i*.045;m.vorm(new T3.SphereGeometry(1,8,6),mat(s*.06+sin(h)*l*.5,.1+cos(h)*l*.5-.12,-.17-i*.012,0,0,-h,.055,l*.5,.012),i<2?'#4d5b66':i%2?'#dfe6e8':'#aebac0');}a(2,m,MAT);}},
 motvleugels(a){for(const s of[-1,1]){const m=new Bouw(),g=new Bouw();m.vorm(new T3.SphereGeometry(1,12,8),mat(s*.3,.16,-.18,0,s*.25,-s*.75,.17,.36,.012),'#4b3566');m.vorm(new T3.SphereGeometry(1,12,8),mat(s*.22,-.2,-.17,0,s*.25,-s*2.1,.13,.27,.012),'#65447f');g.vorm(new T3.SphereGeometry(1,12,8),mat(s*.38,.24,-.18,0,s*.25,-s*.75,.06,.08,.02),'#ffc870');g.vorm(new T3.SphereGeometry(1,12,8),mat(s*.27,-.25,-.17,0,s*.25,-s*2.1,.04,.06,.02),'#8ff0e4');a(2,m,MAT);a(2,g,GLOED);}const t=new Bouw(),u=new Bouw();for(const s of[-1,1]){t.buis(s*.07,.29,.05,.006,.01,.17,'#3a2850',.25,-s*.5,6);u.bol(s*.11,.365,.07,.018,'#ffc870');}a(4,t,MAT);a(4,u,GLOED);},
 lampkap(a){const m=new Bouw(),g=new Bouw();m.buis(0,.215,.01,.135,.155,.06,'#e6b31e',0,0,20);m.buis(0,.185,.03,.2,.215,.018,'#e6b31e',0,0,24);g.buis(0,.285,.01,.065,.065,.085,'#ffe9a0',0,0,14);m.kegel(0,.355,.01,.095,.06,'#b8452f',0,0,16);a(4,m,MATLAK);a(4,g,GLOED);},
 kapitein(a){const m=new Bouw();m.buis(0,.205,-.005,.16,.135,.07,'#f2efe6',0,0,24);m.buis(0,.16,0,.135,.135,.045,'#1c2b3e',0,0,24);m.vorm(new T3.CylinderGeometry(.13,.14,.012,18,1,false,-PI/2,PI),mat(0,.142,.06,.25),'#14171c');m.bol(0,.175,.135,.022,'#e0b24a');a(4,m,MATLAK);},
 kompas(a){const m=new Bouw();m.buis(0,.02,-.19,.19,.19,.04,'#c99a3a',PI/2,0,28);m.buis(0,.02,-.215,.16,.16,.02,'#f3ead2',PI/2,0,28);a(2,m,MATMETAAL);const n=new Bouw();n.kegel(0,.08,-.235,.022,.13,'#c8402c',0,0,4);n.kegel(0,-.04,-.235,.022,.13,'#26323b',0,PI,4);a(2,n,MATLAK);},
 hoed(a){const m=new Bouw();m.buis(0,.165,.005,.27,.28,.015,'#5d4a2f',0,0,26);m.buis(0,.225,-.005,.115,.14,.12,'#6b5638',0,0,20);m.buis(0,.185,-.005,.142,.143,.025,'#2f3b25',0,0,20);a(4,m,MAT);},
 rugzak(a){const m=new Bouw();m.doos(0,.0,-.2,.32,.4,.17,'#7a5a34');m.doos(0,-.06,-.3,.24,.2,.06,'#8e6d42');m.buis(0,.25,-.2,.07,.07,.42,'#c9b58c',0,PI/2,14);for(const s of[-1,1])m.doos(s*.11,.04,-.29,.03,.34,.02,'#3a2b18');a(2,m,MAT);},
 doek(a){const m=new Bouw();m.vorm(new T3.SphereGeometry(.132,18,8,0,2*PI,0,PI*.47),mat(0,.11,.01,-.14,0,0,1,1.05,1.12),'#c8402c');m.bol(0,.1,-.14,.028,'#a83322');m.kegel(.03,.04,-.16,.03,.12,'#c8402c',.3,2.8,6);a(4,m,MAT);},
 bont(a){const m=new Bouw();for(let i=0;i<14;i++){const h=i*2*PI/14;m.bol(sin(h)*.155,.2+abs(h-PI)*-.012,cos(h)*.12,.055,i%2?'#f4f1ea':'#dcd7cc',1,1,1,7);}a(2,m,MAT);UIT.bril(a);},
 bril(a){const m=new Bouw(),g=new Bouw();for(const s of[-1,1]){m.buis(s*.046,.175,.118,.042,.046,.035,'#3a2b18',PI/2-.2,0,16);g.buis(s*.046,.178,.137,.032,.032,.006,'#ffb04a',PI/2-.2,0,16);}m.vorm(new T3.TorusGeometry(.128,.012,6,24),mat(0,.165,.005,PI/2),'#2b2119');a(4,m,MATLAK);a(4,g,GLOED);},
 schort(a){const g=new Bouw();for(let i=0;i<3;i++)g.bol(-.13+i*.13,-.2,.15,.032,['#ffb04a','#6fe3d2','#ff7d6a'][i]);a(1,g,GLOED);},
 helm(a){const m=new Bouw(),g=new Bouw();m.bol(0,.11,.01,.165,'#15191f',1,1.08,1.1,22);g.vorm(new T3.SphereGeometry(.168,20,6,PI*.18,PI*.64,PI*.42,PI*.13),mat(0,.11,.014,0,0,0,1.01,1.08,1.11),'#35f0c8');m.doos(0,.27,-.02,.02,.05,.22,'#35f0c8');a(4,m,MATLAK);a(4,g,GLOED);},
 lantaarns(a){for(const s of[-1,1]){const m=new Bouw(),g=new Bouw();m.buis(s*.2,-.02,.06,.035,.035,.014,'#2f3b3f');m.buis(s*.2,-.13,.06,.035,.035,.014,'#2f3b3f');g.bol(s*.2,-.075,.06,.042,s>0?'#ff8fb0':'#8ff0e4');a(0,m,MATLAK);a(0,g,GLOED);}const c=new Bouw(),l=new Bouw();for(let i=0;i<9;i++){const h=i*2*PI/9;c.kegel(sin(h)*.125,.235,cos(h)*.13,.016,.09,'#e0b24a',0,0,5);l.bol(sin(h)*.125,.285,cos(h)*.13,.012,['#ff8fb0','#8ff0e4','#ffd36a'][i%3],1,1,1,7);}c.vorm(new T3.TorusGeometry(.128,.011,6,26),mat(0,.19,0,PI/2),'#e0b24a');a(4,c,MATMETAAL);a(4,l,GLOED);},
 koker(a){const m=new Bouw();m.buis(.05,.05,-.19,.06,.05,.42,'#5b4128',0,.35,12);for(let i=0;i<3;i++)m.buis(-.03-i*.025,.3,-.19+i*.02,.005,.005,.2,'#c9b58c',0,.35,5);a(2,m,MAT);}
};
// rugzakken: vervangen wat een skin zelf op zijn rug heeft
const OPRUG=['flessen','vleugels','motvleugels','kompas','rugzak','koker'];
Object.assign(UIT,{
 r_schelp(a){const m=new Bouw();for(let i=0;i<9;i++){const h=-1.2+i*.3;m.vorm(new T3.SphereGeometry(1,8,6),mat(sin(h)*.13,-.02+cos(h)*.15,-.2,0,0,-h,.038,.17,.05),i%2?'#f3c9a8':'#e08f73');}m.bol(0,-.15,-.2,.07,'#c96f58',1.3,.8,.8);a(2,m,MATLAK);},
 r_kreeft(a){const m=new Bouw(),g=new Bouw();for(const y of[-.17,.17])m.doos(0,y,-.22,.34,.03,.22,'#7a5a34');for(const s of[-1,1])for(const z of[-.12,-.32])m.buis(s*.155,0,z,.013,.013,.34,'#a5824f',0,0,6);for(let i=-1;i<2;i++)m.buis(i*.08,0,-.325,.007,.007,.34,'#d8c9a8',0,0,5);m.bol(0,-.07,-.22,.085,'#d4513a',1.1,.6,1);for(const s of[-1,1]){m.bol(s*.1,-.02,-.27,.04,'#e0694f',1,1.3,.7,8);g.bol(s*.03,0,-.3,.012,'#fff',1,1,1,6);}a(2,m,MATLAK);a(2,g,GLOED);},
 r_mand(a){const m=new Bouw(),g=new Bouw();for(let i=0;i<5;i++)m.buis(0,-.17+i*.07,-.22,.145+i*.012,.135+i*.012,.066,i%2?'#a9834a':'#c29b5c',0,0,14);for(let i=0;i<5;i++)m.bol(cos(i*1.3)*.09,.17,-.22+sin(i*1.3)*.07,.05,['#e8604a','#f3eef8','#7c9a3d'][i%3],1,1,1,9);g.bol(0,.21,-.22,.045,'#8ff0e4');a(2,m,MAT);a(2,g,GLOED);},
 r_lamp(a){const m=new Bouw(),g=new Bouw();m.buis(0,-.15,-.22,.11,.13,.05,'#33403f',0,0,8);m.kegel(0,.2,-.22,.14,.12,'#b8452f',0,0,8);for(let i=0;i<4;i++)m.buis(cos(i*1.57+.78)*.1,.01,-.22+sin(i*1.57+.78)*.1,.01,.01,.3,'#33403f',0,0,5);g.buis(0,.01,-.22,.07,.07,.24,'#ffe3a0');a(2,m,MATLAK);a(2,g,GLOED);},
 r_zon(a){const m=new Bouw(),g=new Bouw();m.buis(0,.04,-.19,.14,.14,.04,'#c9952e',PI/2,0,26);for(let i=0;i<12;i++){const h=i*PI/6;m.kegel(sin(h)*.21,.04+cos(h)*.21,-.19,.03,i%2?.1:.16,'#e0b24a',0,-h,4);}g.buis(0,.04,-.215,.085,.085,.02,'#ffb04a',PI/2,0,20);a(2,m,MATMETAAL);a(2,g,GLOED);},
 tijkroon(a){const m=new Bouw(),g=new Bouw();m.vorm(new T3.TorusGeometry(.127,.016,8,28),mat(0,.185,0,PI/2),'#dfe9ea');for(let i=0;i<7;i++){const h=-1.35+i*.45,l=.17-abs(i-3)*.022;m.vorm(new T3.SphereGeometry(1,8,6),mat(sin(h)*.128,.2+l*.55,cos(h)*.128,0,h,-.35,.022,l*.62,.014),i%2?'#3fa9b8':'#1f6f8a');g.bol(sin(h)*.135,.2+l*1.1,cos(h)*.135,.014,'#bff6ff',1,1,1,7);}a(4,m,MATMETAAL);a(4,g,GLOED);const p=new Bouw(),q=new Bouw();for(const[b,s]of[[p,1],[q,-1]])for(let i=0;i<3;i++)b.vorm(new T3.SphereGeometry(1,10,6),mat(s*(.01+i*.035),.06-i*.045,0,0,0,-s*(.5+i*.25),.1,.035,.1),i%2?'#3fa9b8':'#cfe3e6');a(5,p,MATMETAAL);a(8,q,MATMETAAL);}
});
const RUG=[{id:'',naam:'Van je skin',prijs:0},{id:'schelp',naam:'Jakobsschelp',prijs:110},{id:'kreeft',naam:'Kreeftenkooi',prijs:220},{id:'mand',naam:'Strandvondst',stap:3},{id:'lamp',naam:'Torenlamp',stap:9},{id:'zon',naam:'Zonnerad',stap:21}];
// ── Skins: prijs in schelpen, of met een opdracht te verdienen. Nooit voor echt geld ──
const SKINS=[
 {id:'ryan',naam:'Ryan',m:'ryan',prijs:0,over:'Altijd klaar voor de start.'},
 {id:'lina',naam:'Lina',m:'lina',v:1,prijs:0,over:'Snelle voeten, koel hoofd.'},
 {id:'jutter',naam:'Jutter Mees',m:'m1',trui:'#c7b083',broek:'#5a4a36',uit:['doek','rugzak'],prijs:120,over:'Vindt elke ochtend iets op het strand.'},
 {id:'woud',naam:'Boswachter Tijn',m:'m3',trui:'#4c6138',broek:'#3b3a28',uit:['hoed','koker'],prijs:160,over:'Kent iedere boom bij naam.'},
 {id:'loods',naam:'Loods Noor',m:'v2',v:1,trui:'#e9e6dc',k2:'#20375a',patroon:'streep',broek:'#20375a',uit:['kapitein'],prijs:200,over:'Brengt elk schip veilig binnen.'},
 {id:'glas',naam:'Glasblazer Ilse',m:'v1',v:1,trui:'#7c3d28',k2:'#e88f3c',patroon:'verloop',broek:'#3b2c26',uit:['bril','schort'],prijs:280,over:'Maakt lampen die nooit uitgaan.'},
 {id:'ijs',naam:'IJsvanger Bram',m:'m2',trui:'#a9c6d3',k2:'#f2f5f4',patroon:'verloop',broek:'#3f5a6b',uit:['bont'],prijs:340,over:'Heeft het nooit koud.'},
 {id:'neon',naam:'Nachtrijder Juna',m:'v6',v:1,trui:'#171b22',broek:'#171b22',k2:'#35f0c8',patroon:'lijn',uit:['helm'],prijs:480,over:'Zie je pas als het te laat is.'},
 {id:'duiker',naam:'Duiker Diep',m:'m4',trui:'#6b5638',broek:'#5a4730',uit:['duikhelm','flessen'],prijs:560,over:'Komt van de bodem van de zee.'},
 {id:'storm',naam:'Stormvogel Yara',m:'v5',v:1,trui:'#5d7180',k2:'#eef2f2',patroon:'schub',broek:'#39454f',uit:['vleugels'],prijs:640,over:'Zweeft op de hardste wind.'},
 {id:'koraal',naam:'Koraalridder Senna',m:'v4',v:1,trui:'#2e7d86',k2:'#ff8f74',patroon:'schub',broek:'#1f5a63',uit:['koraal'],prijs:760,over:'Gegroeid op het oudste rif.'},
 {id:'lava',naam:'Lavawacht',m:'m5',trui:'#1e1a1c',broek:'#1e1a1c',k2:'#ff6a1f',patroon:'barst',uit:['lavamasker'],kaal:1,prijs:900,over:'Bewaakt het vuur onder het eiland.'},
 {id:'mot',naam:'Nachtvlinder Mila',m:'v3',v:1,trui:'#3a2850',k2:'#b884d8',patroon:'verloop',broek:'#2b1f3d',uit:['motvleugels'],prijs:1100,over:'Vliegt altijd naar het licht.'},
 {id:'wachter',naam:'Vuurtorenwachter',m:'boef',trui:'#e6b31e',broek:'#2c3a44',uit:['lampkap'],eis:['uitgeschakeld',25],over:'Schakel 25 spelers uit.'},
 {id:'kapitein',naam:'Kompaskapitein',m:'m6',trui:'#20375a',k2:'#e0b24a',patroon:'streep',broek:'#1a2433',uit:['kapitein','kompas'],eis:['gewonnen',1],over:'Win één keer.'},
 {id:'meester',naam:'Flonkermeester',m:'m4',trui:'#4a2f63',k2:'#2e7d86',patroon:'verloop',broek:'#1f3d47',uit:['lantaarns'],eis:['soorten',10],over:'Vang 10 soorten Flonkers.'},
 {id:'tij',naam:'Getijdenheer Aram',m:'m2',trui:'#1f5f78',k2:'#bfeaf0',patroon:'schub',broek:'#143f52',uit:['tijkroon'],eis:['stap',30],over:'Haal stap 30 van de schatkaart.'}];
const SKIN=Object.fromEntries(SKINS.map(s=>[s.id,s]));
function maakPop(id,mooi,rug=''){const s=SKIN[id]||SKINS[0],L=LIJF[s.m],o=new T3.Group(),l=new T3.Group(),B=L.botten.map(()=>new T3.Bone());l.scale.setScalar(LENGTE);o.add(l);
 B.forEach((b,i)=>{const q=L.botten[i],v=OUDER[i]<0?[0,0,0]:L.botten[OUDER[i]];b.position.set(q[0]-v[0],q[1]-v[1],q[2]-v[2]);(OUDER[i]<0?l:B[OUDER[i]]).add(b);});
 const st=mensStof(s,L),m=new T3.SkinnedMesh(mooi?L.hoog:L.laag,st),sk=new T3.Skeleton(B,L.inv);m.boundingSphere=mensBol;m.castShadow=true;m.receiveShadow=!!mooi;l.add(m);m.bind(sk,new T3.Matrix4());
 const lijst=(s.uit||[]).filter(u=>!rug||!OPRUG.includes(u));if(rug&&UIT['r_'+rug])lijst.push('r_'+rug);
 for(const u of lijst){const C=UIT[u].c||(UIT[u].c=(()=>{const r=[];UIT[u]((i,b,mt)=>r.push([i,b.klaar(),mt]));return r;})());for(const[i,g,mt]of C){const q=new T3.Mesh(g,mt);q.castShadow=mt!==GLOED;B[i].add(q);}}
 const p={o,l,B,m,st,v:s.v,hy:L.botten[0][1],lt:0,fase:0,nr:random()*50,w:null,wk:'',
  wapen(k,z=0){const s=k+z;if(p.wk===s)return;p.wk=s;if(p.w)p.w.removeFromParent();p.w=k?wapenModel(k,z):null;if(p.w)B[10].add(p.w);},
  weg(){o.removeFromParent();sk.dispose();st.dispose();}};return p;}

// ── Echte opgenomen bewegingen, vloeiend gemengd ──
const mQ=new Float32Array(68),mP=[0,0,0],_mq=new T3.Quaternion(),_me=new T3.Euler();
function voegBij(c,fr,w){if(w<=.001)return;const F=c.F;fr=((fr%1)+1)%1*F;const i=floor(fr)%F,j=(i+1)%F,t=fr-floor(fr),Q=c.Q,a=i*68,b=j*68;
 for(let k=0;k<68;k+=4){const o=a+k,p=b+k,s=Q[o]*Q[p]+Q[o+1]*Q[p+1]+Q[o+2]*Q[p+2]+Q[o+3]*Q[p+3]<0?-t:t,u=1-t,x=Q[o]*u+Q[p]*s,y=Q[o+1]*u+Q[p+1]*s,z=Q[o+2]*u+Q[p+2]*s,q=Q[o+3]*u+Q[p+3]*s,g=(mQ[k]*x+mQ[k+1]*y+mQ[k+2]*z+mQ[k+3]*q<0?-w:w)/32767;mQ[k]+=x*g;mQ[k+1]+=y*g;mQ[k+2]+=z*g;mQ[k+3]+=q*g;}
 for(let k=0;k<3;k++)mP[k]+=(c.P[i*3+k]*(1-t)+c.P[j*3+k]*t)*w/1e4;}
// st: snel, mik (pitch of null), hak (0-1), doe ('vlieg','zwem','juich','dans','val'), draai = looprichting t.o.v. kijkrichting
function beweegPop(p,dt,st,t){const g=p.v?'v_':'m_',C=k=>BEWEEG[g+k],v=st.snel||0;p.fase+=dt*v/max(1.6,2.9-v*.05);mQ.fill(0);mP[0]=mP[1]=mP[2]=0;const doe=st.doe;
 const ds=DANSI[doe]!==undefined;if(doe==='juich'||doe==='feest'){const c=doe==='juich'&&C('juich')||C('dans');voegBij(c,t/c.T,1);}
 else{const k=klem(v/1.1,0,1),r=klem((v-2)/1.8,0,1),q=klem((v-4.6)/1.8,0,1),c=C('stil');voegBij(c,(t+p.nr)/c.T,1-k);voegBij(C('loop'),p.fase,k*(1-r));voegBij(C('ren'),p.fase,k*r*(1-q));voegBij(C('snel'),p.fase,k*r*q);}
 const e=1-Math.exp(-15*dt),mik=st.mik!=null,B=p.B,hk=st.hak||0;
 for(let i=0;i<17;i++){_mq.set(mQ[i*4],mQ[i*4+1],mQ[i*4+2],mQ[i*4+3]).normalize();let z=null;
  if(doe==='vlieg'){z=[[.35],[.1],[0],[0],[-.25],[-2.75,0,.25],[-.3],[0],[-2.75,0,-.25],[-.3],[0],[.25,0,.08],[.35],[.4],[.05,0,-.08],[.5],[.4]][i];}
  else if(doe==='zwem'){const s=sin(t*4);z=i===0?[1.15]:i===4?[-.75]:i===5?[-2.3+s*.6,0,.3]:i===8?[-2.3-s*.6,0,-.3]:i===11?[s*.45]:i===14?[-s*.45]:[.1];}
  else if(doe==='lucht'&&i>=11)z=[[-.75],[1.1],[.3],[.15],[.75],[.5]][i-11];
  else if(ds)z=dansStand(doe,i,t);
  if(!z&&mik&&(i===1||i===2||i===4||i>=5&&i<=10)){const a=st.mik;z=i===5?[-1.12-a,0,-.5]:i===6?[-.4]:i===8?[-1.42-a]:i===9?[-.08]:i===2?[-a*.0]:i===4?[-a*.5]:[0];}
  if(!z&&hk>0&&(i===8||i===9))z=i===8?[-2.6+(1-hk)*2.1,0,-.15]:[-.5*hk];
  if(z){_mq.setFromEuler(_me.set(z[0]||0,z[1]||0,z[2]||0));if(mik&&i===1){_me.setFromQuaternion(B[0].quaternion,'YXZ');_me.set(-_me.x*.8,-_me.y,-_me.z*.8,'YXZ');_mq.setFromEuler(_me);_me.order='XYZ';}}
  B[i].quaternion.slerp(_mq,hk>0&&i===8?min(1,e*2.2):e);}
 if(st.draai){_mq.setFromEuler(_me.set(0,st.draai,0));B[0].quaternion.premultiply(_mq);}
 B[0].position.set(mP[0],p.hy+mP[1]+(ds?dansZak(doe,t):0),mP[2]);}

// ── Straalwapens: eigen ontwerpen. Ze schieten gloeiend zeelicht; wie leeg is, zweeft weg in een luchtbel ──
const GRAAD=['Gewoon','Goed','Zeldzaam','Topstuk'],GK=['#d9dfd6','#3fd0bd','#ff9a3d','#ff5f8f'];
const WAPEN={hamer:{naam:'Jutterhamer',dmg:22,tempo:.42,ver:2.9},
 kwik:{naam:'Kwik',dmg:21,tempo:.2,mag:14,laad:1.1,spr:.011,ver:170,soort:'Pistool'},
 ratel:{naam:'Ratel',dmg:14,tempo:.1,mag:32,laad:1.9,spr:.021,ver:200,auto:1,soort:'Snelvuur'},
 donder:{naam:'Donder',dmg:10,kogels:9,tempo:.85,mag:5,laad:2.1,spr:.062,ver:45,soort:'Breedschot'},
 verre:{naam:'Verre',dmg:84,tempo:1.25,mag:4,laad:2.4,spr:.001,ver:420,zoom:3.4,soort:'Verrekijker'},
 ploffer:{naam:'Ploffer',dmg:62,tempo:.95,mag:3,laad:2.5,spr:.004,ver:150,soort:'Plofbel'}};
// hamers: andere vorm, zelfde kracht
const HAMERS=[{naam:'Jutterhamer',prijs:0},{naam:'Ankerhaak',stap:6},{naam:'Roeispaan',stap:18},{naam:'Sterrenhamer',stap:25}];
const wG={};function wapenModel(k,z){const s=k+z;if(!wG[s]){const a=new Bouw(),g=new Bouw(),D='#2b3236',L='#59656a',H='#8b6a45',K=GK[z];
  if(k==='hamer'&&z===1){a.buis(0,0,.16,.018,.02,.66,L,PI/2);a.vorm(new T3.TorusGeometry(.15,.026,8,20,PI),mat(0,0,.36,PI/2,0,PI/2).multiply(mat(0,0,0,0,0,PI)),D);for(const s of[-1,1])a.kegel(0,s*.15,.33,.045,.1,D,-PI/2);a.vorm(new T3.TorusGeometry(.04,.012,6,14),mat(0,0,-.2),L);g.bol(0,0,.5,.03,'#ff9a3d');}
  else if(k==='hamer'&&z===2){a.buis(0,0,.12,.018,.02,.7,H,PI/2);a.vorm(new T3.SphereGeometry(1,12,8),mat(0,0,.55,0,0,0,.022,.1,.2),'#c9a877');for(const q of[.44,.52,.6])a.doos(0,0,q,.05,.19,.025,'#b8452f');}
  else if(k==='hamer'&&z===3){a.buis(0,0,.16,.018,.022,.62,'#2e4a66',PI/2);a.bol(0,0,.46,.06,'#c9952e');for(let i=0;i<5;i++){const h=i*2*PI/5;a.kegel(0,sin(h)*.11,.46+cos(h)*.11,.045,.13,'#ffe08a',PI/2-h);}g.bol(.05,0,.46,.03,'#fff2b0');g.bol(-.05,0,.46,.03,'#fff2b0');}
  else if(k==='hamer'){a.buis(0,.0,.16,.018,.022,.62,H,PI/2);a.buis(0,0,.44,.06,.06,.22,D,0,0,10);a.buis(0,.12,.44,.07,.05,.05,L);a.kegel(0,-.15,.44,.05,.12,L,PI);}
  else{a.doos(0,-.06,.0,.035,.13,.05,H,0,.25);
   if(k==='kwik'){a.doos(0,.03,.09,.045,.06,.24,D);a.buis(0,.035,.24,.016,.016,.1,L,PI/2);g.buis(0,.07,.07,.016,.016,.14,K,PI/2);}
   if(k==='ratel'){a.doos(0,.03,.14,.055,.075,.4,D);a.buis(0,.04,.44,.016,.02,.24,L,PI/2);a.doos(0,.0,-.16,.04,.09,.2,H);a.doos(0,-.07,.2,.035,.13,.06,L,0,-.2);g.bol(0,.1,.1,.042,K,1,1,2.2);g.buis(0,.04,.57,.02,.02,.02,K,PI/2);}
   if(k==='donder'){for(const s of[-1,1])a.buis(s*.03,.04,.3,.026,.03,.44,L,PI/2);a.doos(0,.02,.06,.075,.09,.22,D);a.doos(0,-.01,-.15,.045,.1,.22,H,0,.15);g.buis(0,.085,.2,.02,.02,.3,K,PI/2);a.buis(0,.035,.53,.07,.045,.05,D,PI/2);}
   if(k==='verre'){a.doos(0,.02,.12,.045,.07,.5,H);a.buis(0,.035,.6,.013,.018,.6,D,PI/2);a.buis(0,.11,.1,.026,.026,.26,D,PI/2);g.buis(0,.11,.235,.022,.022,.01,K,PI/2);g.buis(0,.035,.9,.018,.018,.03,K,PI/2);a.doos(0,-.01,-.2,.04,.11,.2,H);}
   if(k==='ploffer'){a.buis(0,.04,.18,.075,.06,.5,D,PI/2,0,16);a.buis(0,.04,.44,.095,.08,.06,L,PI/2,0,16);g.bol(0,.14,.1,.07,K);g.bol(0,.04,.44,.06,K,1,1,.4);a.doos(0,-.01,-.16,.05,.1,.16,H);}}
  wG[s]=[a.klaar(),g.klaar()];}
 const q=new T3.Group(),m=new T3.Mesh(wG[s][0],MATLAK);m.castShadow=true;q.add(m,new T3.Mesh(wG[s][1],GLOED));q.rotation.x=PI/2;q.position.set(.005,-.07,.02);return q;}
// ── Vliegers ──
const VLIEGERS=[{id:'zeil',naam:'Zeildoek',k:['#e9e2cf','#b8452f'],prijs:0},{id:'rog',naam:'Nachtrog',k:['#22324a','#4fd0c0'],prijs:140},{id:'blad',naam:'Palmblad',k:['#5f8a3c','#d5c85a'],prijs:180},{id:'vuur',naam:'Avondvuur',k:['#d9482f','#ffb347'],prijs:260},{id:'parel',naam:'Parelmoer',k:['#e6d6ee','#8fd6dd'],prijs:420},{id:'tij',naam:'Springtij',k:['#1f6f8a','#dff6f8'],stap:15}];
const vlG={};function maakVlieger(id){const v=VLIEGERS.find(q=>q.id===id)||VLIEGERS[0];if(!vlG[v.id]){const b=new Bouw(),n=8;for(let i=-n;i<n;i++){const u=(i+.5)/n,br=1.05-abs(u)*.72;b.doos(u*1.95,1.05-u*u*.62,-.1+abs(u)*-.35,.25,.03,br*1.25,v.k[(abs(i+.5)|0)%2?0:1],0,.12,-u*.62);}b.buis(0,1.0,-.1,.025,.025,1.5,'#3a2b18',PI/2);for(const s of[-1,1]){b.buis(s*.34,.5,.05,.012,.012,1.1,'#3a2b18',0,s*.28,6);}b.buis(0,.0,.05,.018,.018,.8,'#3a2b18',0,PI/2,8);for(let i=0;i<5;i++)b.doos(0,.95-i*.03,-1.05-i*.3,.16,.02,.14,v.k[i%2],PI/4);vlG[v.id]=b.klaar();}
 const m=new T3.Mesh(vlG[v.id],MATVL);m.castShadow=true;return m;}
const MATVL=new T3.MeshStandardMaterial({vertexColors:true,roughness:.7,side:T3.DoubleSide});
