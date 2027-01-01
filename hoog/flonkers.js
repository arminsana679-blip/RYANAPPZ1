// 🌊 Hoogwater: de Flonkers. Kleine eilandwezentjes met een eigen lichtje en een eigen kracht. Alles zelf bedacht.
// zeld: 0 gewoon, 1 goed, 2 zeldzaam, 3 topstuk
const FLONKERS=[
 {id:'slib',naam:'Slibbel',k:['#7d8f4e','#d8d79a','#ffe07a'],lijf:[1,.8,1.25],oor:'kieuw',staart:'lang',rug:'',zeld:0,kracht:'snel',tekst:'Je rent sneller'},
 {id:'kiezel',naam:'Kiezelaar',k:['#8b8f93','#c9ccc8','#8fe0ff'],lijf:[1.15,.95,1.1],oor:'rond',staart:'bol',rug:'keien',zeld:0,kracht:'bouw',tekst:'Bouwen kost de helft'},
 {id:'mos',naam:'Mosmoel',k:['#4f7440','#a9c36b','#c8ff8a'],lijf:[1.1,1,1],oor:'blad',staart:'kort',rug:'pad',zeld:0,kracht:'hout',tekst:'Dubbel hout bij het hakken'},
 {id:'dauw',naam:'Dauwtje',k:['#8cc7d8','#eef8f6','#bff6ff'],lijf:[.9,1.05,.9],oor:'druppel',staart:'kort',rug:'',zeld:0,kracht:'adem',tekst:'Zeewater doet minder pijn'},
 {id:'pluim',naam:'Pluimpoot',k:['#d9a066','#f6e3c0','#ffd0a0'],lijf:[1,1.05,.95],oor:'veer',staart:'veer',rug:'',zeld:0,kracht:'zacht',tekst:'Je valt altijd zacht'},
 {id:'zout',naam:'Zoutneus',k:['#e8ded2','#ffffff','#ffb9c9'],lijf:[1,.9,1.15],oor:'lang',staart:'bol',rug:'',zeld:0,kracht:'magneet',tekst:'Spullen komen naar je toe'},
 {id:'schelp',naam:'Schelpert',k:['#d77f63','#f7d5b8','#ffcf7a'],lijf:[1.1,.8,1.1],oor:'steel',staart:'',rug:'schelp',zeld:1,kracht:'pantser',tekst:'Je parelpantser groeit langzaam aan'},
 {id:'knis',naam:'Knisper',k:['#3e4a63','#9fb0d8','#ffe94a'],lijf:[.9,.95,1.1],oor:'hoorn',staart:'schicht',rug:'stekel',zeld:1,kracht:'laad',tekst:'Je laadt veel sneller'},
 {id:'brom',naam:'Brommelbes',k:['#6b3f78','#d7a5d2','#ff9ae0'],lijf:[1.15,1.1,1.05],oor:'rond',staart:'kort',rug:'bes',zeld:1,kracht:'genees',tekst:'Je geneest vanzelf'},
 {id:'zeil',naam:'Zeilvin',k:['#2f7f88','#bfe7d7','#7dfff0'],lijf:[.95,.9,1.3],oor:'kieuw',staart:'vin',rug:'zeil',zeld:1,kracht:'sprong',tekst:'Je springt veel hoger'},
 {id:'spoor',naam:'Spoorzoeker',k:['#a8652f','#f2dcb5','#ff8a4a'],lijf:[.95,.95,1.15],oor:'lang',staart:'pluim',rug:'',zeld:1,kracht:'speur',tekst:'Je ziet manden op de kaart'},
 {id:'schim',naam:'Schemer',k:['#3a3350','#7f74a6','#b6a2ff'],lijf:[.85,1.1,.9],oor:'blad',staart:'lang',rug:'',zeld:2,kracht:'stil',tekst:'Anderen zien je later'},
 {id:'goud',naam:'Goudkuif',k:['#c9952e','#fff0b8','#fff2a0'],lijf:[1,1,1],oor:'veer',staart:'pluim',rug:'stekel',zeld:2,kracht:'buit',tekst:'Meer spullen uit elke mand'},
 {id:'anker',naam:'Ankerik',k:['#31536b','#b7cfd6','#ff7a5a'],lijf:[1.25,.95,1.15],oor:'hoorn',staart:'vin',rug:'keien',zeld:2,kracht:'taai',tekst:'Je krijgt minder schade'},
 {id:'zon',naam:'Zonnestaart',k:['#e0562f','#ffd9a0','#fff07a'],lijf:[1,1,1.1],oor:'hoorn',staart:'vlam',rug:'zeil',zeld:3,kracht:'raak',tekst:'Je schoten zijn sterker'},
 {id:'maan',naam:'Maanvin',k:['#dfe3f2','#9fa9dc','#c8d4ff'],lijf:[1,1.05,1.2],oor:'kieuw',staart:'vin',rug:'maan',zeld:3,kracht:'terug',tekst:'Eén keer per spel sta je weer op'}];
const FLONK=Object.fromEntries(FLONKERS.map(f=>[f.id,f]));
const MATFL=new T3.MeshStandardMaterial({vertexColors:true,roughness:.55}),MATGLANS=new T3.MeshStandardMaterial({vertexColors:true,roughness:.18,metalness:.75,envMapIntensity:1.5});
const flG={};
function flonkVorm(id){if(flG[id])return flG[id];const f=FLONK[id],[A,C,L]=f.k,a=new Bouw(),g=new Bouw(),st=new Bouw(),sg=new Bouw(),[lx,ly,lz]=f.lijf,D=new T3.Color(A).multiplyScalar(.55).getStyle();
 // lijf en kop zijn één ronde vorm, met een lichte buik, korte poten en een stevige snuit
 a.bol(0,.24,-.05,.17,A,lx,ly,lz,20);a.bol(0,.215,-.03,.155,C,lx*.9,ly*.88,lz*.95,18);a.bol(0,.42,.13,.15,A,1.05,.92,1,20);a.bol(0,.385,.235,.075,C,1.25,.75,.9,14);a.bol(0,.412,.3,.018,'#2a2024',1.5,1,1,8);
 for(const s of[-1,1]){a.bol(s*.082,.455,.235,.035,'#14181c',1,1.15,.7,12);g.bol(s*.074,.472,.262,.011,'#ffffff',1,1,.6,7);for(const z of[-.16,.07]){a.buis(s*.1*lx,.09,z*lz,.042,.05,.14,A,0,0,9);a.bol(s*.1*lx,.03,z*lz+.018,.052,D,1,.6,1.25,9);}
  const o=f.oor,X=s*.1,Y=.53,Z=.1;
  if(o==='lang'){a.bol(s*.11,.62,.06,.045,A,1,2.9,.55);a.bol(s*.113,.62,.082,.028,C,1,2.7,.4);}
  if(o==='rond'){a.bol(s*.12,.54,.1,.062,A,1,1,.55);a.bol(s*.12,.54,.125,.038,C,1,1,.4);}
  if(o==='blad'){a.kegel(s*.16,.57,.06,.055,.24,A,-.25,-s*.9,4);a.kegel(s*.155,.565,.078,.03,.17,C,-.25,-s*.9,4);}
  if(o==='kieuw')for(let i=0;i<3;i++){a.bol(s*(.19+.01*i),.5-i*.065,.06,.022,L,2.6,.8,.7,8);}
  if(o==='druppel'){a.bol(s*.07,.57,.08,.03,A,1,2,1);g.bol(s*.075,.64,.08,.026,L);}
  if(o==='veer')for(let i=0;i<3;i++)a.bol(s*(.05+i*.045),.58-i*.03,.05,.022,i%2?C:A,1,3.2,.7,8);
  if(o==='steel'){a.buis(s*.075,.58,.15,.012,.016,.14,A,0,-s*.25,7);a.bol(s*.093,.655,.15,.034,'#14181c');g.bol(s*.088,.665,.178,.01,'#fff');}
  if(o==='hoorn'){a.kegel(s*.11,.59,.08,.035,.18,'#efe4cc',-.35,-s*.55,9);}}
 const r=f.rug;
 if(r==='keien')for(const[x,y,z,q]of[[0,.4,-.12,.08],[.09,.36,-.2,.055],[-.09,.35,-.05,.06],[-.03,.33,-.26,.05]])a.bol(x*lx,y*ly,z,q,'#6d7073',1.1,.8,1,6);
 if(r==='pad'){a.buis(.0,.43,-.12,.025,.035,.12,'#efe4cc');a.vorm(new T3.SphereGeometry(.13,16,8,0,2*PI,0,PI/2),mat(0,.46,-.12,0,0,0,1,.75,1),'#c8553a');for(let i=0;i<5;i++)a.bol(cos(i*1.26)*.075,.525,-.12+sin(i*1.26)*.075,.019,'#fff4dc',1,.6,1,7);a.bol(.11,.38,-.22,.045,'#c8553a',1,.7,1,8);}
 if(r==='schelp')for(let i=0;i<5;i++)a.vorm(new T3.TorusGeometry(.13-i*.022,.055-i*.006,10,20),mat(0,.33+i*.05,-.13,PI/2-.25),i%2?C:'#b85c44');
 if(r==='stekel')for(let i=0;i<5;i++)a.kegel(0,.4*ly-abs(i-1.5)*.02,-.02-i*.065,.028,.13-i*.012,L,-.5,0,6);
 if(r==='bes')for(let i=0;i<11;i++){const h=i*2.4,q=sqrt(i/11)*.12;a.bol(cos(h)*q*lx,.41-q*.35,-.1+sin(h)*q,.045,i%3?'#552c66':'#8a4a93',1,1,1,9);}
 if(r==='zeil'){for(let i=0;i<6;i++){const u=i/5;a.bol(0,.4+sin(u*PI)*.11,.03-u*.3,.03,i%2?L:A,.35,3.2*sin(u*PI)+1.2,1.1,8);}}
 if(r==='maan'){a.vorm(new T3.TorusGeometry(.12,.03,8,20,PI*1.2),mat(0,.48,-.12,0,PI/2,.0,1),'#f4f1ff');g.bol(0,.48,-.12,.04,L);}
 // staart draait los mee; het lichtje zit altijd aan het eind
 const s=f.staart;let ex=0,ey=.0,ez=-.16;
 if(s==='lang'||s==='schicht'||s==='vlam'||s==='vin')for(let i=0;i<7;i++){const u=i/6;ez=-.04-u*.27;ey=sin(u*2.2)*.16*(s==='schicht'&&i%2?.6:1);st.bol(0,ey,ez,.05*(1-u*.55),A,1,1,1.2,10);}
 if(s==='vin')for(const q of[-1,1])st.bol(0,ey+q*.06,ez-.03,.05,L,.25,1.7,.9,9);
 if(s==='vlam')for(let i=0;i<4;i++)sg.kegel(sin(i*2)*.03,ey+.08+i*.02,ez+cos(i*2)*.03,.035,.15,i%2?'#ffb33a':'#ff6a2a',0,sin(i)*.3,7);
 if(s==='bol'){ey=.05;ez=-.1;st.bol(0,ey,ez,.07,C);}
 if(s==='kort'){ey=.06;ez=-.1;st.bol(0,.03,-.05,.045,A,1,1,1.6);}
 if(s==='veer'||s==='pluim')for(let i=0;i<6;i++){const u=i/5;ez=-.05-u*.2;ey=.03+u*.19;st.bol(0,ey,ez,(s==='pluim'?.075:.05)*(.6+sin(u*PI)*.7),i>3?C:A,s==='veer'?.5:1,1,1,10);}
 sg.bol(ex,ey+.045,ez-.035,.042,L);
 const sp=dobbel(id.charCodeAt(0)*31+id.length);for(let i=0;i<7;i++){const h=sp()*6.28,y=sp()*.5+.3;a.bol(cos(h)*.163*lx*sqrt(1-(y-.3)**2),.24+.15*ly*y,-.05+sin(h)*.165*lz*sqrt(1-(y-.3)**2),.02+sp()*.014,D,1,1,1,7);}
 return flG[id]=[a,g,st,sg].map(q=>q.p.length?q.klaar():null);}
function maakFlonk(id,glans){const[a,g,st,sg]=flonkVorm(id),o=new T3.Group(),M=glans?MATGLANS:MATFL,l=new T3.Mesh(a,M);l.castShadow=true;o.add(l,new T3.Mesh(g,GLOED));const s=new T3.Group();s.position.set(0,.26,-.05-.15*FLONK[id].lijf[2]);if(st)s.add(new T3.Mesh(st,M));s.add(new T3.Mesh(sg,GLOED));o.add(s);o.staart=s;o.nr=random()*9;return o;}
function flonkTik(o,t,loop){const u=t+o.nr;o.staart.rotation.y=sin(u*(loop?9:3))*.4;o.staart.rotation.x=sin(u*2.1)*.12;const q=loop?abs(sin(u*9))*.07:0;o.children[0].position.y=o.children[1].position.y=q;const k=1+sin(u*2.6)*.018;o.children[0].scale.set(1/k,k,1/k);}
// hoe vaker gevangen, hoe sterker: 3 keer = sterker, 6 keer = glans
const flSterk=n=>n>=6?1.6:n>=3?1.3:1;
