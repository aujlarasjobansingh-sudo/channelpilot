// "Galti bete ki, ilzaam beti par" - Kirdaar Lab. One function per shot: (u = seconds in the shot, D = its length)
import {THREE,V,put,actor,ghar,sadak,gaadi,light,frame,look,use,drawScreen,start,ss,lerp,phoneCam,mesh,rbox,cyl,canvasTex,hash,ref,SH,WIDE} from 'kit';
const G=ghar({time:'11:40'}),R=sadak(),C=gaadi();
const at=(shot,r)=>ref(r)-SH[shot][0];                       // a line's time inside its shot
// ---------- stain, dent and cream on the bumper ----------
const stain=new THREE.Group();stain.position.set(.06,.66,-2.305);C.g.add(stain);
{const dent=mesh(new THREE.SphereGeometry(.24,22,14),{c:'#aab2bf',kind:0},[0,.0,.014]);dent.scale.set(1.35,.80,.07);stain.add(dent);
 const t=canvasTex(1024,1024,(x,w,h)=>{const rd=(X,Y,r)=>{x.beginPath();for(let i=0;i<=40;i++){const a=i/40*6.283,q=r*(1+.16*Math.sin(a*3+X)+.10*Math.sin(a*7+Y));x.lineTo(X+Math.cos(a)*q*1.25,Y+Math.sin(a)*q);}x.fill();};
  x.fillStyle='#b81226';rd(500,400,205);rd(330,470,105);rd(690,360,110);for(let i=0;i<22;i++)rd(512+430*(hash(i)-.5)*2,420+330*(hash(i+40)-.5)*2,10+24*hash(i+80));
  for(const [X,l,r]of[[360,300,20],[450,420,26],[560,350,22],[660,230,18]]){x.fillRect(X-r,420,r*2,l);rd(X,420+l,r*1.25);}
  x.fillStyle='#f3e3d6';rd(560,350,52);rd(420,430,34);rd(660,400,24);x.fillStyle='#e0485a';rd(470,330,46);});
 const q=mesh(new THREE.PlaneGeometry(.62,.62),{c:'#d5dbe4',map:t,kind:0},[0,-.02,-.008]);q.rotation.y=Math.PI;
 const M=q.material;M.transparent=false;M.fragmentShader=M.fragmentShader.replace('if(uHasMap>.5&&pat<20.){vec4 m=texture(uMap,vUv);','if(uHasMap>.5&&pat<20.){vec4 m=texture(uMap,vUv);if(m.a<.5)discard;');stain.add(q);}
// ---------- cloth in Kabir's hand ----------
const cloth=new THREE.Group();C.g.add(cloth);
{for(let i=0;i<7;i++){const m=mesh(new THREE.SphereGeometry(1,14,10),{c:i%3===1?'#c3182a':'#e9e2d2'},[(hash(i)-.5)*.11,(hash(i+9)-.5)*.07,(hash(i+20)-.5)*.10]);m.scale.set(.050+.02*hash(i+3),.030,.045);cloth.add(m);}}
// ---------- the cake on the road ----------
const cake=new THREE.Group();cake.position.set(.62,0,-.62);R.g.add(cake);
{const box=mesh(rbox(.44,.03,.44,.01,2),{c:'#f6f1e6',kind:0},[0,.02,0]);cake.add(box);
 const b=mesh(new THREE.CylinderGeometry(.155,.175,.11,36),{c:'#f7e9da',kind:0},[0,.09,0]);b.rotation.set(.10,0,-.16);cake.add(b);
 for(let i=0;i<16;i++){const a=i/16*6.283+hash(i)*.3,r=.15+.09*hash(i*5),m=mesh(new THREE.SphereGeometry(1,14,10),{c:i%3?'#c3182a':'#f7e9da',kind:0},[Math.cos(a)*r,.045+.05*hash(i+7),Math.sin(a)*r]);const q=.028+.030*hash(i+2);m.scale.set(q*1.3,q*.7,q);cake.add(m);}
 const t=canvasTex(512,512,(x,w,h)=>{x.fillStyle='#c3182a';x.beginPath();x.arc(256,256,250,0,7);x.fill();x.strokeStyle='#f9efe2';x.lineWidth=14;x.beginPath();x.arc(256,256,222,0,7);x.stroke();x.fillStyle='#fff6ea';x.textAlign='center';x.font='900 42px Nunito';x.fillText('HAPPY BIRTHDAY',256,195);x.font='900 104px Nunito';x.fillStyle='#ffd34a';x.fillText('MEHER',256,325);});
 const top=mesh(new THREE.CircleGeometry(.153,40),{c:'#fff',map:t,kind:0},[.008,.150,-.004]);top.rotation.set(-Math.PI/2+.10,.16,Math.PI);cake.add(top);
 const lid=mesh(rbox(.44,.44,.02,.006,1),{c:'#e58aa0',kind:0},[-.05,.16,.34]);lid.rotation.x=.95;cake.add(lid);
 for(let i=0;i<5;i++){const c=cyl(V(0,0,0),V(.10,.004,.02),.007,{c:['#4aa3d8','#f0b93a','#6cc070'][i%3],kind:0});c.position.set(-.34+i*.13,.012,-.30-.05*hash(i));c.rotation.y=i*1.3;cake.add(c);}}
// ---------- helpers ----------
const CRY={sad:1.5,brow:.9,browA:-1.4,small:1,lid:.10,tear:1},RAGE={sad:.9,brow:-.9,browA:1.5,squint:.12,small:1};
const ch=(x,z,d=.62,y=1.5)=>[x,y,z-d];                      // look at somebody, but turned a little to the camera so the face is seen
const room=o=>{use(G);G.table.visible=false;light('lamp',o);};
const gali=o=>{use(R,C);light('raat',{points:[[[.9,2.1,-4.3],[.95,.86,.78],5.6],[[-1.6,1.7,-3.6],[.30,.40,.80],4.2]],...o});cloth.visible=false;};
const road=o=>{use(R);light('raat',{points:[[[1.1,2.2,-1.9],[.95,.86,.78],5.8],[[-1.9,1.6,-1.2],[.30,.42,.85],4.5]],...o});};
const haath=(id,i)=>{const h=actor(id).P.arms[i].h.g;h.updateWorldMatrix(true,false);const p=h.localToWorld(V(0,-.045,-.085));cloth.visible=true;cloth.position.copy(p);};
const M={x:.43,z:-3.02,ry:.98},D_={x:-.40,z:-3.02,ry:-.85};   // Mummy and Meher in front of the car
const PAPA={x:0,z:.15,floor:.02},MEH={x:.72,z:-.05,floor:.02,ry:-1.05};
start({
 hook(u,D){ gali();const a=at('hook','line:a2');
  put('mummy',{walk:{pts:[[1.15,-3.25],[.80,-3.12],[.43,-3.02]],t0:-.55,t1:.55,h1:.55},look:ch(-.40,-3.02,.50),face:[[0,'khush'],[a,'rahat']],R:'hang',L:[[0,'hang'],[.35,{to:[-.02,1.24,-3.30],pose:'open',gap:.05},.5],[a+.1,'hang'],[a+1.6,'explain']],lean:.10});
  put('didi',{...D_,ry:-.45,look:[[0,ch(.43,-3.02,.55)],[a+.5,[1.1,1.4,-2.9]],[a+1.5,ch(.43,-3.02,.55)]],face:[[0,'chinta'],[a-.3,'shock'],[a+.3,'dukh']],L:[[0,'hang'],[a+.05,'chest']],R:[[0,'hang'],[a+.55,{to:[.9,1.25,-1.9],pose:'point'}],[a+1.9,'hang']]});
  put('beta',{x:1.06,z:-1.75,ry:-.1,look:[[0,[1.0,.3,-3]],[a+.6,'didi'],[a+1.2,[1.3,.2,-3]]],face:'dar',L:'hang',R:'mouth'});
  frame({at:[.10,1.36,-3.0],w:1.62,h:1.12,az:-3,el:3,push:.88,orbit:7,tall:{w:1.46,at:[.10,1.42,-3.0]}}); },
 aaya(u,D){ room();actor('beta').give('R','chaabi');
  put('beta',{walk:{pts:[[-2.35,-.55],[-1.5,-.35],[-.70,-.10]],t0:-.9,t1:.75,h1:-.35},look:[[0,[.4,1.3,-.6]],[.7,ch(.66,.35,1.15)]],face:[[0,'dar'],[1.6,'shock'],[2.1,'dar']],L:[[0,'hang'],[1.7,'mouth']],R:[[0,'hang'],[.9,'explain']],lean:.12});
  put('mummy',{x:.20,z:.55,ry:.5,look:ch(-.70,-.10,.5),face:[[0,'normal'],[1.2,'shak']],L:'hang',R:'hang'});
  frame({at:[-.32,1.34,.0],w:1.75,h:1.08,az:-20,el:4,push:.86,orbit:-7,tall:{w:1.42,at:[-.28,1.40,.1]}}); },
 ruke(u,D){ room();const a=at('ruke','line:b3');actor('beta').give('R','chaabi');
  put('didi',{walk:{pts:[[.62,.75],[.25,.58],[-.10,.42]],t0:-.25,t1:.80,h1:.30},look:ch(-.85,.02,.25),face:[[0,'shock'],[.7,'chinta'],[a+.8,'shock']],R:[[0,'explain'],[a,'mouth']],L:'hang',lean:.12});
  put('beta',{x:-.85,z:.30,ry:-.35,look:[[0,ch(-.10,.42,.7)],[a-.1,[-.5,.4,-.6]]],face:[[0,'dar'],[a,{...CRY,tear:.6}]],L:[[0,'explain'],[a,'hang']],R:'hang'});
  frame({at:[-.50,1.40,.32],w:1.25,h:1.0,az:u<a-.08?-16:14,el:3,push:.90,orbit:5,tall:u<a-.08?{w:1.05,at:[-.30,1.74,.38]}:{w:.84,at:[-.72,1.52,.32]}}); },
 paani(u,D){ room();actor('mummy').give('L','glass');
  put('beta',{x:-.34,z:1.80,sit:.47,ry:-.15,look:[[0,[-.3,.5,.6]],[.9,[.25,1.1,.95]]],face:[[0,'dukh'],[1.4,'chinta']],L:'lap',R:[[0,'lap'],[1.5,{to:[-.06,1.02,1.34],pose:'grip',gap:.07},.6]],lean:.02+.06*ss((u-1.5)/.6)});
  put('mummy',{x:.42,z:1.80,sit:.47,ry:.35,look:ch(-.34,1.80,.55,1.2),face:'khush',L:[[0,'carry'],[.45,{to:[-.10,1.02,1.34],pose:'grip',up:[0,1,0]},.6]],R:[[0,'lap'],[1.5,'explain'],[2.6,'lap']],lean:.10});
  frame({at:[.06,1.30,1.68],w:1.5,h:1.0,az:-6,el:4,push:.88,orbit:8,tall:{w:1.28,at:[.06,1.30,1.68]}}); },
 subah(u,D){ room();const a=at('subah','line:c3');
  put('beta',{x:-.34,z:1.80,sit:.47,ry:-.1,look:[[0,'didi'],[a,'mummy']],face:'dar',L:'lap',R:'lap'});
  put('mummy',{x:.42,z:1.80,sit:.47,ry:.1,look:[[0,'didi']],face:[[0,'normal'],[a,'rahat'],[a+1.0,'khush']],L:'lap',R:[[0,'lap'],[a+.2,'explain'],[a+1.8,'lap']]});
  put('didi',{walk:{pts:[[.45,-.05],[.22,.28],[.02,.55]],t0:-.3,t1:.70,h1:2.75},look:'mummy',face:'shock',L:[[0,'hang'],[.2,'explain']],R:[[0,'hang'],[.15,{to:[-1.6,1.25,.2],pose:'point'}]],lean:.10});
  if(u<a-.05){frame({at:[.02,1.44,.62],w:1.05,h:.95,az:128,el:3,push:.90,orbit:-6,tall:{w:.92,at:[.02,1.42,.62]}});}
  else {actor('didi').root.visible=false;frame({at:[.34,1.26,1.66],w:.95,h:.82,az:8,el:1,push:.84,orbit:5,tall:{w:.86,at:[.32,1.26,1.66]}});} },
 phone1(u,D){ room();actor('didi').give('L','phone');drawScreen('incoming',{name:'PAPA',sub:'5 MISSED CALL'});const c=Math.min(1.35,D*.45);
  put('didi',{x:.10,z:.60,ry:.1,look:[[0,[.25,1.05,.2]],[c+.9,[.9,1.45,.0]]],L:'phone',R:[[0,'hang'],[c,'explain']],face:[[0,'shock'],[c+.4,'chinta']]});
  put('mummy',{x:.86,z:.90,ry:.35,look:ch(.10,.60,.5),L:'hips',R:'hang',face:'normal'});
  if(u<c)phoneCam('didi','L',{z:lerp(1.16,1.0,ss(u/c)),dy:.01});else frame({at:[.36,1.44,.72],w:1.45,h:1.0,az:-8,el:2,push:.90,orbit:-6,tall:{w:1.28,at:[.42,1.46,.72]}}); },
 kaat(u,D){ room();actor('didi').give('L','phone');const e=at('kaat','line:d2');drawScreen(u>e+.75?'call':'incoming',u>e+.75?{name:'CALL CUT',sub:'PAPA',px:80}:{name:'PAPA',sub:'5 MISSED CALL'});
  put('didi',{x:.10,z:.60,ry:-.30,look:[[0,ch(.80,.45,.5)],[e+.8,[.25,1.05,.2]],[e+1.5,ch(.80,.45,.5)]],L:'phone',R:'hang',face:[[0,'chinta'],[e+.8,'shock']]});
  put('mummy',{walk:{pts:[[.86,.90],[.84,.76],[.76,.62]],t0:-.1,t1:.70,h1:.55},look:[[0,ch(.10,.60,.6)],[e+.3,[.22,1.1,.1]],[e+1.0,ch(.10,.60,.6)]],R:'hips',L:[[0,'hang'],[.15,{to:[.27,1.12,.26],pose:'point'},.35],[e+1.1,'hang']],face:[[0,'normal'],[e+1.0,'khush']],lean:.08});
  frame({at:[.46,1.40,.50],w:1.35,h:.98,az:14,el:3,push:.86,orbit:6,tall:{w:1.16,at:[.45,1.46,.55]}}); },
 bumper(u,D){ gali();const a=at('bumper','line:e1'),b=at('bumper','line:e2');const w=u<a+.3?1:0;
  put('beta',{x:.58,z:-2.86,floor:.02,ry:2.45,look:[[0,[.08,.66,-2.3]],[a,[-.85,1.25,-3.35],.5],[a+1.0,[-.05,.85,-2.9]],[b,'mummy']],face:[[0,'dar'],[a+.5,'shak'],[b,'dar']],L:'lap',
   R:[[0,{to:[.14+.07*Math.sin(u*7),.68+.03*Math.cos(u*7),-2.36],pose:'grip',gap:.08}],[a+.15,'mouth',.5],[b+.9,{to:[.14,.68,-2.36],pose:'grip',gap:.08},.5]],lean:.16});haath('beta',1);
  put('mummy',{x:1.42,z:-2.72,ry:.95,look:[.55,.95,-3.15],L:'hips',R:[[0,'hang'],[b,'explain'],[b+1.1,'hang']],face:'normal'});
  if(u<b-.05)frame({at:[.48,.86,-2.72],w:1.15,h:.95,az:-46,el:7,push:.84,orbit:8,tall:{w:1.06,at:[.40,.82,-2.72]}});else frame({at:[1.0,1.20,-2.75],w:1.2,h:1.25,az:-38,el:-4,push:.92,orbit:4,tall:{w:1.15,at:[1.04,1.28,-2.75]}}); },
 ilzaam(u,D){ gali();put('mummy',{...M,look:'didi',face:'normal',L:'hang',R:'hang'});actor('didi').give('L','phone');
  put('didi',{...D_,ry:-.25,look:[[0,[1.1,1.3,-2.9]],[.9,ch(.43,-3.02,.8)]],face:{...RAGE},L:'hang',R:[[0,{to:[.9,1.15,-1.9],pose:'point'}],[1.0,'explain']]});
  put('beta',{x:1.16,z:-1.55,ry:-.1,look:[1.0,.3,-3],face:'dukh',L:'hang',R:'hang'});
  frame({at:[-.34,1.42,-3.02],w:1.05,h:.90,az:-9,el:2,push:.88,orbit:6,tall:{w:1.0,at:[-.18,1.44,-3.02]}}); },
 career(u,D){ gali();const e=at('career','line:f2.end');actor('didi').give('L','phone');
  put('mummy',{...M,x:.32,ry:.50,look:[[0,[1.1,1.3,-3.0]],[.7,ch(-.38,-3.02,.45)]],face:'khush',R:'hang',L:[[0,'hang'],[.5,{to:[-.02,1.26,-3.34],pose:'open',gap:.04},.6]],lean:.10});
  put('didi',{...D_,x:-.38,ry:-.35,look:[[0,ch(.32,-3.02,.55)],[e+.05,[.1,1.25,-4]]],face:[[0,'dukh'],[e-.25,{...CRY}]],L:'hang',R:'hang'});
  put('beta',{x:1.16,z:-1.55,ry:-.1,look:'didi',face:'dukh',L:'hang',R:'hang'});
  if(u<e)frame({at:[.10,1.40,-3.02],w:1.1,h:.90,az:3,el:2,push:.84,orbit:-7,tall:{w:1.12,at:[.04,1.46,-3.02]}});else frame({at:[-.38,1.44,-3.04],w:.72,h:.66,az:-10,el:1,push:.93,orbit:3,tall:{w:.72,at:[-.38,1.50,-3.04]}}); },
 phone6(u,D){ gali();const c=1.15;actor('didi').give('L','phone');drawScreen(u<c-.1?'incoming':'call',{name:'PAPA',sub:u<c-.1?'6TH CALL':'SPEAKER 00:0'+Math.max(1,Math.floor(u-c)+1)});const a=at('phone6','line:g1');
  put('didi',{...D_,ry:-.15,look:[[0,[-.25,1.05,-3.4]],[a+1.6,'cam']],L:'phone',R:[[0,'tap'],[c,'chest']],face:[[0,'himmat'],[a+1.0,'shak'],[a+1.8,'shock']]});
  put('mummy',{...M,x:.46,ry:.45,look:ch(-.40,-3.02,.55),face:[[0,'chinta'],[a+1.6,'shock']],L:[[0,'hang'],[c,'explain'],[a+1.7,'hang']],R:[[0,'hang'],[a+1.6,'mouth']]});
  put('beta',{walk:{pts:[[1.10,-1.9],[1.08,-2.25],[1.02,-2.55]],t0:.9,t1:1.9,h1:.25,acc:.25},look:ch(-.40,-3.02,.9),face:[[0,'dar'],[a+1.7,'shock']],L:'hang',R:'chest'});
  if(u<c)phoneCam('didi','L',{z:lerp(1.14,1.0,ss(u/c)),dy:.01});else frame({at:[.18,1.38,-2.95],w:1.75,h:1.08,az:5,el:3,push:.82,orbit:-7,tall:{w:1.66,at:[.28,1.42,-2.95]}}); },
 sun(u,D){ gali();const a=at('sun','line:g2'),e=at('sun','line:g2.end');
  put('beta',{x:.84,z:-2.80,ry:.08,look:[[0,ch(-.4,-3.0,.9)],[a+.55,[.80,1.05,-3.2]]],face:[[0,'dar'],[a+.8,'shock'],[e-.2,'dukh']],L:'hang',R:{to:[.78,1.16,-3.15],pose:'open',gap:.03,up:[0,1,0]},lean:.05});haath('beta',1);
  put('mummy',{x:.30,z:-2.66,ry:-.25,look:ch(.84,-2.80,.55,1.2),face:'shock',R:'mouth',L:'hang'});put('didi',{x:-.50,z:-2.9,ry:-.1,look:[[0,ch(.6,-2.95,.9)],[e-.5,'cam']],face:[[0,'shock'],[e,{...CRY}]],L:'phone',R:'mouth'});actor('didi').give('L','phone');drawScreen('call',{name:'PAPA',sub:'SPEAKER 00:05'});
  if(u<e-.55)frame({at:[.66,1.36,-2.85],w:1.05,h:.90,az:-3,el:5,push:.82,orbit:6,tall:{w:1.06,at:[.64,1.40,-2.85]}});else frame({at:[-.48,1.44,-2.92],w:.80,h:.72,az:-22,el:1,push:.90,orbit:3,tall:{w:.70,at:[-.48,1.44,-2.92]}}); },
 cake(u,D){ road();const k=ss(u/D);look([.62+lerp(.10,-.05,k),lerp(1.05,.84,k)*(WIDE?.8:1.12),-.62-lerp(.72,.58,k)],[.60,.08,-.58],38,0); },
 papa(u,D){ road();put('papa',{...PAPA,ry:-.20,look:[[0,[.55,.1,-.6]],[.9,ch(.72,-.05,.50,.9)]],face:[[0,'dukh'],[1.3,{sad:-.3,brow:.7,browA:-1.1,lid:.15}]],L:'lap',R:[[0,'chest'],[1.0,{to:[.37,.47,-.30],pose:'hold',gap:.04}]],lean:.12});
  put('didi',{...MEH,ry:.35,look:ch(0,.15,.75,.95),face:'dukh',L:[[0,'mouth'],[1.6,{to:[.35,.45,-.32],pose:'hold',gap:.05}]],R:'mouth',lean:.14});
  put('raahgir',{x:-.95,z:.95,ry:-.5,look:'papa',face:'chinta',L:'hang',R:'ear'});actor('raahgir').give('R','phone');drawScreen('call',{name:'112',sub:'AMBULANCE'});
  frame({at:[.34,.82,.05],w:1.5,h:1.05,az:-10,el:6,push:.86,orbit:7,tall:{w:1.42,at:[.34,.98,.05]}}); },
 kaun(u,D){ road();const a=at('kaun','line:h3');put('papa',{...PAPA,ry:-.1,look:[[0,[.5,1.3,-1.4]],[a+.3,ch(1.02,.45,1.2)]],face:[[0,'dukh'],[.5,'shak']],L:'lap',R:[[0,'lap'],[.3,'explain']],lean:.06});
  put('mummy',{walk:{pts:[[.42,1.62],[.34,1.38],[.28,1.15]],t0:-.1,t1:.9,h1:-.1},look:[[0,'papa'],[a-.25,ch(1.02,.45,.6)],[a+1.0,[.1,1.1,-.6]]],face:[[0,'chinta'],[a-.3,'normal'],[a+.5,'khush']],L:'hang',R:[[0,'chest'],[a-.1,{to:[.98,1.20,.55],pose:'point'}]]});
  put('beta',{x:-.42,z:1.25,ry:-.1,look:[[0,[-.3,.2,.2]],[a+.2,'mummy']],face:[[0,'dar'],[a+.2,'shock']],L:'hang',R:'hang'});put('didi',{x:1.02,z:.55,ry:.05,look:[[0,[.2,.9,-.4]],[a+.25,ch(.28,1.15,1.3)]],face:[[0,'dukh'],[a+.25,'shock']],L:'hang',R:[[0,'chest'],[a+.3,'mouth']]});
  if(u<a-.35)frame({at:[0,.84,.12],w:.95,h:.84,az:10,el:-2,push:.90,orbit:5,tall:{w:.86,at:[0,.86,.12]}});else frame({at:[.30,1.38,.95],w:1.85,h:1.10,az:-4,el:-2,push:.86,orbit:5,tall:{w:1.75,at:[.32,1.34,.95]}}); },
 ajeeb(u,D){ road();const e=at('ajeeb','line:h4.end'),w=e-.55;put('papa',{...PAPA,ry:-.05,look:[[0,[.9,1.2,-.9]],[1.1,[.2,1.2,-1.3]],[1.9,[-1.3,1.15,-.55]]],face:[[0,'shak'],[1.9,{sad:.5,brow:-.5,browA:1.0,squint:.15,lid:.10}]],L:'lap',R:[[0,'lap'],[1.7,'up'],[w-.2,'lap']],lean:.05});
  put('mummy',{x:.28,z:1.15,ry:-.1,look:[.05,1.0,-.5],face:[[0,'khush'],[1.2,'shock']],L:'hang',R:[[0,'hang'],[1.6,'chest']]});put('beta',{x:-.42,z:1.25,ry:-.05,look:[[0,[-.1,.9,-.3]],[w+.45,[-.5,.5,-.2]]],face:[[0,'dar'],[w,'shock'],[w+.7,{...CRY}]],L:'hang',R:[[0,'hang'],[w+.1,'mouth']]});put('didi',{x:1.02,z:.55,ry:.05,look:[.1,.95,-.6],face:'chinta',L:'hang',R:'hang'});
  if(u<w)frame({at:[0,.90,.12],w:.90,h:.78,az:-4,el:-3,push:.78,orbit:5,tall:{w:.82,at:[0,.92,.12]}});else frame({at:[-.42,1.44,1.22],w:.74,h:.68,az:-6,el:-1,push:.84,orbit:4,tall:{w:.72,at:[-.42,1.48,1.22]}}); },
 sach(u,D){ road();const a=at('sach','line:i2');
  put('papa',{...PAPA,ry:-.05,look:[[0,[-.3,1.1,-1.2]],[a+.2,[.5,1.2,-1.2]]],face:[[0,'shak'],[1.2,'dukh'],[a+.2,'gussa']],L:'lap',R:'lap'});
  put('beta',{walk:{pts:[[-.42,1.25],[-.50,.95],[-.54,.68]],t0:-.1,t1:.80,h1:-.10},look:[[0,[-.1,.9,-.4]],[a+.15,[.5,1.4,-.4]]],face:[[0,{...CRY}],[a+.15,{...CRY,open:.2}]],L:'hang',R:[[0,'hang'],[.7,'explain'],[a+.3,'hang']],lean:.10});
  put('mummy',{walk:{pts:[[.28,1.15],[.38,1.06],[.52,.98]],t0:a-.5,t1:a+.25,h1:-.15,acc:.2},look:[[0,[-.5,1.3,-.2]]],face:[[0,'shock'],[a-.15,'gussa']],L:[[0,'hang'],[a-.1,{to:[.16,1.16,.52],pose:'open',gap:.03},.35]],R:'hang',lean:.10*ss((u-a)/.4)});
  put('didi',{x:1.08,z:.55,ry:.05,look:[-.3,1.2,-.3],face:[[0,'shock'],[1.2,'dukh']],L:'hang',R:'mouth'});
  if(u<a-.06)frame({at:[-.50,1.38,.72],w:1.0,h:.88,az:-6,el:1,push:.82,orbit:5,tall:{w:.92,at:[-.48,1.40,.72]}});else frame({at:[.10,1.36,.85],w:1.5,h:1.0,az:4,el:1,push:.90,orbit:-4,tall:{w:1.62,at:[.14,1.14,.85]}}); },
 bas(u,D){ road();const b=D*.48;
  put('papa',{...PAPA,ry:-.10,look:[.45,1.25,-1.0],face:{...RAGE},L:'lap',R:[[0,'lap'],[.05,'stop',.25],[b,'point',.3]],lean:.10*ss(u/.3)});
  put('mummy',{x:.52,z:.98,ry:.0,look:[[0,[.1,.9,-.4]],[b+.6,[.3,.2,-.2]]],face:[[0,'shock'],[b+.6,'dukh']],L:'hang',R:[[0,'hang'],[.4,'mouth']]});put('beta',{x:-.60,z:.90,ry:-.1,look:[-.3,.3,-.2],face:{...CRY},L:'hang',R:'chest'});put('didi',{x:1.08,z:.55,ry:.05,look:[.1,.8,-.5],face:{...CRY},L:'hang',R:'chest'});
  if(u<b)frame({at:[0,.90,.10],w:.90,h:.80,az:-6,el:-3,push:.80,orbit:6,tall:{w:.84,at:[0,.92,.10]}});else frame({at:[.24,1.0,.50],w:1.7,h:1.25,az:-5,el:2,push:.90,orbit:4,tall:{w:1.50,at:[.26,1.06,.50]}}); },
 end(u,D){ road();const e=at('end','line:k1.end');
  put('papa',{...PAPA,ry:.0,look:[[0,[-.40,.85,-.9]],[1.7,[.55,1.1,-1.3]],[e+.2,[.55,.85,-.5]]],face:[[0,'dukh'],[1.7,'gussa'],[e+.2,{sad:-.3,brow:.5,browA:-1.0,lid:.2,tear:.7}]],L:[[0,'lap'],[.5,{to:[-.50,.62,-.02],pose:'open',gap:.04}]],R:[[0,'lap'],[e-.2,{to:[.38,.47,-.26],pose:'hold',gap:.04}]]});
  put('beta',{x:-.74,z:.12,floor:.02,ry:-.35,look:[[0,[-.2,.75,-.7]],[1.6,[-.5,.1,-.6]]],face:{...CRY},L:'namaste',R:'namaste',lean:.16,pitch:-.10});
  put('didi',{...MEH,x:.74,z:.10,ry:.35,look:[.15,.95,-.55],face:[[0,{...CRY}],[e,{sad:-.5,brow:.6,browA:-1.1,lid:.12,tear:1}]],L:'chest',R:{to:[.36,.45,-.28],pose:'hold',gap:.05},lean:.12});
  put('mummy',{x:.40,z:1.20,ry:.0,look:[[0,[.1,.9,-.2]],[1.9,[.35,.25,.2]]],face:[[0,'dukh'],[1.9,{...CRY,lid:.35}]],L:'chest',R:[[0,'hang'],[2.0,'mouth']],lean:.12});
  frame({at:[.0,.92,.35],w:2.1,h:1.35,az:-4,el:5,push:.80,orbit:9,tall:{w:1.78,at:[.0,1.10,.30]}}); },
 thumb(u){ gali();put('didi',{x:-.27,z:-3.10,ry:-.05,look:'cam',face:{...CRY,brow:.8},L:'hang',R:'hang'});
  put('mummy',{x:.36,z:-2.86,ry:.20,look:[-.25,1.5,-3.9],face:{sad:-1.1,brow:.3,lid:.14},L:{to:[.04,1.20,-3.22],pose:'point'},R:'hang'});put('beta',{x:-.86,z:-2.35,ry:-.1,look:[-.5,.8,-3.4],face:'dar',L:'hang',R:'hang'});
  frame({at:[.02,1.42,-3.0],w:1.2,h:.84,az:0,el:-1,push:1,orbit:0,wide:{dx:.26},tall:{w:1.22,at:[.0,1.72,-3.0]}}); },
});
