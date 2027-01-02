// "Galti bete ki, ilzaam beti par". One function per shot: (u = seconds in the shot, D = its length)
import {THREE,V,put,dolly,halo,U,now,actor,ghar,sadak,gaadi,light,frame,look,use,drawScreen,start,ss,lerp,phoneCam,mesh,rbox,cyl,canvasTex,hash,ref,SH,WIDE} from 'kit';
const G=ghar({time:'11:40'}),R=sadak(),C=gaadi();
const at=(shot,r)=>ref(r)-SH[shot][0];                       // a line's time inside its shot
// ---------- stain, dent and cream on the bumper ----------
const stain=new THREE.Group();stain.position.set(.06,.66,-2.305);C.g.add(stain);
{const dent=mesh(new THREE.SphereGeometry(.24,22,14),{c:'#aab2bf',kind:0},[0,.0,.014]);dent.scale.set(1.35,.80,.07);dent.visible=false;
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
// ---------- the closed cake box Papa carries, and the pieces that fly ----------
const dabba=new THREE.Group();R.g.add(dabba);
{dabba.add(mesh(rbox(.34,.17,.34,.012,2),{c:'#e58aa0',kind:0}),mesh(rbox(.35,.172,.05,.004,1),{c:'#fff3e4',kind:0}),mesh(rbox(.05,.172,.35,.004,1),{c:'#fff3e4',kind:0}));
 for(const s of[-1,1]){const b=mesh(new THREE.SphereGeometry(1,16,10),{c:'#c3182a',kind:0},[s*.045,.105,0]);b.scale.set(.05,.028,.026);b.rotation.z=s*.5;dabba.add(b);}}
const bits=Array.from({length:18},(_,i)=>{const m=mesh(new THREE.SphereGeometry(1,12,8),{c:['#c3182a','#f7e9da','#f0b93a'][i%3],kind:0}),q=.022+.030*hash(i+2);m.scale.set(q*.9,q*.75,q*.75);R.g.add(m);return m;});
const dust=Array.from({length:12},(_,i)=>{const h=halo(2,'#8f86a0',1);R.g.add(h);return h;});
const flash=halo(2,'#fff4d8',1);R.g.add(flash);
// ---------- Papa's bandage after the accident ----------
const PW=.172,PD=.172,PY=.082,PZ=.004;const patti=new THREE.Group();{const t=mesh(new THREE.CylinderGeometry(1,1.02,1,56,1,true),{c:'#f6f1e6',kind:0});t.scale.set(PW,.042,PD);patti.add(t);const q=mesh(new THREE.SphereGeometry(1,16,10),{c:'#c3182a',kind:0},[.070,.0,-PD*.90]);q.scale.set(.022,.014,.010);patti.add(q);patti.position.set(0,PY,PZ);patti.rotation.x=.10;actor('papa').P.head.add(patti);}
// ---------- helpers ----------
const CRY={sad:1.15,brow:.9,browA:-1.4,small:1,lid:.10,tear:1},RAGE={sad:.9,brow:-.9,browA:1.5,squint:.12,small:1};
const ch=(x,z,d=.62,y=1.5)=>[x,y,z-d];                      // look at somebody, but turned a little to the camera so the face is seen
const WH=C.g.children.filter(c=>c.spin);
const kar=(x,z,ry=0,o={})=>{C.g.position.set(x,o.y||0,z);C.g.rotation.set(o.dip||0,ry,0,'YXZ');for(const w of WH)w.spin.rotation.x=(o.roll??z)/.33;stain.visible=!!o.stain;cloth.visible=false;C.g.updateMatrixWorld(true);};
const inC=(x,y,z)=>C.g.localToWorld(V(x,y,z));
const hide=()=>{dabba.visible=false;cake.visible=false;flash.visible=false;for(const m of[...bits,...dust])m.visible=false;patti.visible=false;};
const drv=(o)=>{const p=inC(.40,0,-.12);put('beta',{x:p.x,z:p.z,ry:C.g.rotation.y,y:.33,sit:C.sitH-.33,L:'wheel',R:'wheel',...o});};
const beams=(k=1)=>[-.62,.62].map(s=>[inC(s,.82,-2.4).toArray(),inC(s*1.3,.35,-11).toArray(),[1.5*k,1.35*k,1.0*k],.80,.95,17]);
const room=o=>{use(G);G.table.visible=false;light('lamp',o);patti.visible=false;};
const gali=(o={})=>{use(R,C);hide();kar(0,0,0,{stain:1});light('raat',{points:[[[.9,2.1,-4.3],[.95,.86,.78],5.6],[[-1.6,1.7,-3.6],[.30,.40,.80],4.2]],...o});};
const road=(o={})=>{use(R);hide();cake.visible=true;patti.visible=true;light('raat',{points:[[[1.1,2.2,-1.9],[.95,.86,.78],5.8],[[-1.9,1.6,-1.2],[.30,.42,.85],4.5]],...o});};
const raste=(car=1)=>{if(car)use(R,C);else use(R);hide();};
const haath=(id,i)=>{const h=actor(id).P.arms[i].h.g;h.updateWorldMatrix(true,false);const p=h.localToWorld(V(0,-.045,-.085));cloth.visible=true;cloth.position.copy(C.g.worldToLocal(p));};
const pakad=id=>{const A=actor(id),a=A.P.arms.map(h=>{h.h.g.updateWorldMatrix(true,false);return h.h.g.localToWorld(V(0,-.02,-.10));});dabba.visible=true;dabba.position.copy(a[0]).add(a[1]).multiplyScalar(.5).add(V(0,.085,0));dabba.rotation.set(0,A.root.rotation.y,0);};
const leta=()=>{put('papa',{x:-.35,z:.30,L:'hang',R:'hang',face:'band'});const r=actor('papa').root;r.rotation.set(Math.PI/2,0,0);r.position.set(-.35,.17,.30);r.updateMatrixWorld(true);};   // he lies on the road, feet to the camera
const M={x:.43,z:-3.02,ry:.98},D_={x:-.40,z:-3.02,ry:-.85};   // Mummy and Meher in front of the car
const PAPA={x:0,z:.15,floor:.02},MEH={x:.72,z:-.05,floor:.02,ry:.35};
const cab=(k=1)=>light('raat',{points:[[inC(.05,1.55,-1.5).toArray(),[.62*k,.74*k,1.05*k],3.2],[inC(1.5,1.9,-.9).toArray(),[1.05,.72,.38],3.6]],beams:beams(.9)});
const bhaagPath=new THREE.CatmullRomCurve3([V(1.9,0,7.6),V(1.95,0,4),V(1.85,0,0),V(1.0,0,-9),V(-1.2,0,-22),V(-1.6,0,-60)],false,'centripetal');
start({
 drive(u,D){ raste();const z=32-13.5*u;kar(-1.7+.25*Math.sin(u*2.2),z,.04*Math.cos(u*2.2));light('raat',{points:[[[-3.2,2.0,z-5],[.75,.72,.85],6]],beams:beams()});
  drv({look:[[0,inC(.1,1.2,-.6).toArray()]],face:'hansi',L:{to:inC(.02,1.30,-.62).toArray(),pose:'mobile',gap:.02}});actor('beta').give('L','phone');
  dolly([[0,[-2.6,.42,-7.2],[.2,.80,-1.5],46],[1.0,[-1.1,.55,-5.2],[.1,.90,-1.0],46],[D,[1.3,.95,-4.0],[.25,1.05,-.6],44]],{off:[-1.7,0,z],dof:0,sh:4.5,hand:.010}); },
 selfie(u,D){ raste();const z=30-13.5*u,x=-1.7+.22*Math.sin(u*1.7);kar(x,z,.035*Math.cos(u*1.7));cab(1+.15*Math.sin(z*.5));actor('beta').give('L','phone');drawScreen('call',{name:'ROHAN',sub:'VIDEO CALL',px:84});
  drv({look:[[0,inC(.06,1.36,-.95).toArray()],[1.5,inC(.5,1.3,-6).toArray()],[1.9,inC(.06,1.36,-.95).toArray()]],face:'hansi',L:{to:inC(.02,1.30,-.58).toArray(),pose:'mobile',gap:.02,fwd:[1,.16,-.1],up:[0,-.8,-1]},lean:.02+.02*Math.sin(u*9)*.5});C.wheel.rotation.z=.25*Math.sin(u*1.7);
  dolly([[0,[-.62,1.46,-1.75],[.34,1.30,-.1],46],[D,[.02,1.52,-1.45],[.38,1.34,-.1],42]],{off:[x,0,z],dof:[3,9],hand:.012}); },
 rasta(u,D){ raste(0);const k=ss((u-1.5)/1.0);light('raat',{points:[[[2.4,2.4,1.9],[.95,.86,.78],5.5]],beams:k>.01?[[[-1.0,.8,15],[1.2,1.0,0],[1.9*k,1.7*k,1.3*k],.90,.97,24]]:[]});
  put('papa',{walk:{pts:[[4.3,.42],[2.6,.30],[1.0,.20]],t0:-.2,t1:D+.2,h1:null},look:[[0,[-3,1.35,.2]],[1.9,[-2.2,1.3,5]]],face:'khush',L:'tray',R:'tray',lean:.03});pakad('papa');
  dolly([[0,[4.6,1.05,1.95],[3.9,1.05,.30],40],[1.2,[4.5,1.25,2.1],[2.5,1.10,.30],42],[D,[3.3,1.45,2.0],[1.2,1.15,.25],42]],{hand:.010}); },
 takA(u,D){ raste();const z=34-13.5*u;kar(-1.7,z,.02);cab();actor('beta').give('L','phone');drawScreen('call',{name:'ROHAN',sub:'VIDEO CALL',px:84});
  drv({look:inC(.06,1.18,-.72).toArray(),face:{...{sad:-1.4,open:.35,brow:.4,lid:.10}},L:{to:inC(.05,1.22,-.56).toArray(),pose:'mobile',gap:.02}});
  dolly([[0,[2.0,1.50,-1.35],[.28,1.30,-.20],40],[D,[1.65,1.46,-1.45],[.30,1.30,-.20],36]],{off:[-1.7,0,z],dof:[3,9],hand:.012}); },
 takB(u,D){ raste();const z=21-12.8*u-.6*u*u;kar(-1.5,z,.01,{dip:-.02*ss((u-.8)/.2)});light('raat',{points:[[[-1.2,1.6,2.0],[.9,.84,.66],4.0]],beams:beams(1.15)});
  put('papa',{x:-1.35,z:.20,ry:1.45,look:[[0,[-5,1.4,1.4]],[.25,[-2.6,1.4,6]],[.72,[-5,1.3,-4]]],face:'shock',R:'tray',L:'tray',lean:.03-.10*ss((u-.7)/.3)});pakad('papa');
  dolly([[0,[.30,1.42,-.80],[-.1,1.00,-9],48],[D,[.22,1.42,-1.0],[.08,1.02,-9],44]],{off:[-1.5,0,z],dof:0,sh:3.4,hand:.004,shake:[.6,.05,.8]}); },
 takC(u,D){ raste();const z=5.6-1.2*u;kar(-1.5,z,.06,{dip:-.05});cab(1.5);drv({look:inC(.3,1.1,-6).toArray(),face:'shock',lean:.10*ss(u/.3)});
  dolly([[0,[.12,1.46,-1.60],[.40,1.38,-.1],36],[D,[.30,1.45,-1.25],[.40,1.38,-.1],34]],{off:[-1.5,0,z],dof:[2.4,9]}); },
 takD(u,D){ raste();kar(-.9,6.0-.5*Math.exp(-u*5),.20,{dip:-.03*Math.exp(-u*2)});leta();light('raat',{points:[[[.9,1.9,-1.9],[1.0,.90,.78],5.2]],beams:beams(.9)});
  const T=1.25,k=Math.min(1,u/T),a=V(-1.0,1.25,.3),b=V(.62,.10,-.62);
  if(u<T){dabba.visible=true;dabba.position.set(lerp(a.x,b.x,k),lerp(a.y,b.y,k)+4*1.75*k*(1-k),lerp(a.z,b.z,k));dabba.rotation.set(u*4.4,u*2.1,u*3.1);}else cake.visible=true;
  bits.forEach((m,i)=>{const e=u<T?u:u-T,g=u<T?2.2:5.0;m.visible=u<T?i<9:true;const o=u<T?a:b,vx=(hash(i)-.35)*(u<T?1.9:1.5),vy=u<T?2.0+1.6*hash(i+5):1.1+1.2*hash(i+5),vz=-(hash(i+9)-.3)*1.5;m.position.set(o.x+vx*e,Math.max(.02,o.y+vy*e-g*e*e*.5*1.6),o.z+vz*Math.min(e,.7));});
  const f=Math.exp(-u*16);flash.visible=f>.02;flash.position.set(-.6,1.3,-1.0);flash.scale.setScalar(7);flash.material.uniforms.i.value=1.3*f;
  dust.forEach((h,i)=>{h.visible=true;h.position.set(-.9+(hash(i)-.5)*2.6,.25+.5*u*hash(i+4),3.6+(hash(i+8)-.5)*1.2);h.scale.setScalar(.9+1.2*u);h.material.uniforms.i.value=.16*Math.exp(-u*1.1);});
  dolly([[0,[1.9,.55,-3.9],[-.7,1.55,0],44],[.60,[1.75,.45,-3.5],[-.1,2.35,-.3],44],[T,[1.5,.40,-2.7],[.55,.45,-.55],42],[D,[1.25,.36,-2.15],[.55,.28,-.45],40]],{shake:[0,.22,.5],dof:[4.2,8]}); },
 ruka(u,D){ raste();kar(-.9,6.0,.20);leta();cake.visible=true;bits.forEach((m,i)=>{m.visible=true;m.position.set(.62+(hash(i)-.35)*1.0,.02,-.62-(hash(i+9)-.3)*.9);});light('raat',{points:[[[1.5,2.0,.4],[.95,.84,.74],5.0]],beams:beams(.8)});
  put('beta',{walk:{pts:[[.15,5.6],[.62,4.4],[.66,2.75]],t0:0,t1:1.45,run:1,h1:.25},look:[[0,[.3,.4,1.2]],[2.9,[3.5,1.3,1.5]],[3.5,[-3.5,1.3,1.2]]],face:[[0,'dar'],[1.3,'shock'],[2.9,{...CRY,tear:0}]],L:[[0,'hang'],[1.35,'sir',.4]],R:[[0,'hang'],[1.5,'sir',.4]],lean:.03+.10*ss((u-1.3)/.4)});
  dolly([[0,[1.75,.30,-2.5],[.15,.75,2.2],44],[1.4,[1.55,.42,-2.1],[.45,.90,2.6],44],[D,[1.05,1.18,-.05],[.62,1.18,2.75],40]],{dof:[5.0,8],hand:.010}); },
 dekha(u,D){ raste();kar(-.9,6.0,.20);cab(.8);drv({look:[[0,inC(-2.5,1.2,-1.4).toArray()],[.65,inC(3.2,1.25,-1.6).toArray()],[1.35,inC(.3,1.1,-6).toArray()]],face:'dar',R:[[0,'wheel']]});
  const p=inC(.05,1.46,-1.75),q=inC(.30,1.46,-1.35),t=inC(.40,1.35,-.1);dolly([[0,p.toArray(),t.toArray(),42],[D,q.toArray(),t.toArray(),38]],{dof:[2.6,9],hand:.014}); },
 bhaaga(u,D){ raste();const k=Math.max(0,u-.15),s=7.2*k*k*.62+1.0*k,c=bhaagPath,L=c.getLength(),d=Math.min(.999,s/L),p=c.getPointAt(d),g=c.getTangentAt(d);kar(p.x,p.z,Math.atan2(-g.x,-g.z),{dip:.035*Math.exp(-k*2)*ss(k/.15),roll:-s});leta();cake.visible=true;bits.forEach((m,i)=>{m.visible=true;m.position.set(.62+(hash(i)-.35)*1.0,.02,-.62-(hash(i+9)-.3)*.9);});
  light('raat',{points:[[[-1.4,2.2,1.6],[.80,.76,.82],5.5]],beams:beams(.9)});drv({look:inC(.3,1.1,-6).toArray(),face:'dar'});
  dust.forEach((h,i)=>{const w=u-.2-i*.10;h.visible=w>0;const q=c.getPointAt(Math.min(.999,Math.max(0,(7.2*.62*Math.pow(Math.max(0,.05+i*.10),2)+.1)/L)));h.position.set(q.x+(hash(i)-.5)*1.2,.22+.35*Math.max(0,w),q.z+2.2);h.scale.setScalar(.7+1.1*Math.max(0,w));h.material.uniforms.i.value=.22*Math.exp(-Math.max(0,w)*1.5);});
  dolly([[0,[-1.5,.42,5.0],[1.3,.85,2.2],48],[.9,[-1.4,.55,4.8],[1.2,.80,-1.0],48],[D,[-.9,1.25,4.5],[.25,.42,-1.3],46]],{dof:0,sh:4.0,hand:.010,shake:[.55,.06,.5]}); },
 pahuncha(u,D){ raste();const k=Math.min(1,u/1.35),z=15*Math.pow(1-k,2.0);kar(0,z,0,{stain:1,dip:-.035*ss((u-.4)/.5)*(1-ss((u-1.35)/.25))});light('raat',{points:[[[.9,2.1,-4.3],[.95,.86,.78],5.6],[[3.6,2.3,-2.6],[.85,.74,.62],5.0]],beams:beams(.8*(1-ss((u-1.5)/.3)))});
  if(u<1.52)drv({look:inC(.3,1.1,-6).toArray(),face:'dar'});else put('beta',{walk:{pts:[[1.15,-.55],[1.9,-1.9],[4.9,-2.3]],t0:1.50,t1:3.25,run:1},look:[[0,[9,1.3,-2.6]]],face:'dar'});
  dolly([[0,[-1.5,.42,-5.6],[.1,.75,1.5],46],[.95,[-1.1,.55,-4.5],[.08,.70,-1.6],44],[1.38,[-.10,1.08,-3.42],[.08,.50,-2.3],38],[1.66,[-.10,1.10,-3.46],[.10,.50,-2.3],38],[2.4,[-.6,1.25,-5.1],[2.0,1.05,-2.0],46],[D,[-.1,1.40,-5.3],[4.0,1.10,-2.3],46]],{dof:[7,8],sh:4.0,hand:.008}); },
 aaya(u,D){ room();const o=ss(u/.22)*1.45-1.1*ss((u-1.2)/1.2);G.door.rotation.y=o;actor('beta').give('R','chaabi');
  put('beta',{walk:{pts:[[-3.80,-.92],[-2.3,-.78],[-.72,-.10]],t0:-.05,t1:1.45,run:1,h1:-.55},look:[[0,[.2,1.3,-.2]],[1.3,[-.5,.5,-.8]],[2.0,ch(.20,.35,.9)]],face:[[0,'dar'],[2.6,{...CRY,tear:.5}]],L:[[0,'hang'],[1.3,'chest']],R:[[0,'hang'],[2.3,'explain'],[3.6,'hang']],lean:.03+.20*ss((u-1.1)/.4)*(1-.6*ss((u-2.0)/.6))+.02*Math.sin(u*8)*ss((u-1.1)/.3)});
  put('mummy',{walk:{pts:[[2.35,1.05],[1.3,.75],[.22,.42]],t0:.45,t1:2.35,h1:.62},look:[[0,[-2.8,1.3,-.8]],[1.2,ch(-.72,-.10,.35)]],face:[[0,'shock'],[1.2,'chinta'],[3.4,'shak']],L:[[0,'hang'],[2.3,{to:[-.38,1.18,-.05],pose:'hold',gap:.05}]],R:'hang'});
  dolly([[0,[.35,1.35,-2.35],[-3.0,1.15,-.85],46],[1.15,[.85,1.40,-2.55],[-.95,1.15,-.10],46],[2.5,[.30,1.45,-2.50],[-.20,1.22,.10],44],[D,[-.35,1.46,-2.05],[-.36,1.27,.05],42]],{face:{beta:ss((u+1.2)/2.4),mummy:ss((u-.9)/2.8)},hand:.010}); },
 ruke(u,D){ room();actor('beta').give('R','chaabi');
  put('didi',{walk:{pts:[[2.95,-1.20],[1.7,-1.05],[.42,-.72]],t0:-.15,t1:1.05,run:1,h1:1.05},look:ch(-.72,-.10,.25),face:[[0,'shock'],[.9,'gussa']],R:[[0,'hang'],[1.0,'explain'],[2.2,'hang']],L:[[0,'hang'],[1.6,'explain']],lean:.10});
  put('beta',{x:-.72,z:-.10,ry:-.75,look:[[0,[1.5,1.4,-1]],[.9,ch(.42,-.72,.2)]],face:[[0,'dar']],L:'hang',R:'hang',lean:.08});put('mummy',{x:.22,z:.42,ry:.55,look:[[0,[2,1.4,-1]],[.8,ch(.42,-.72,.3)]],face:'normal',L:'hang',R:'hang'});
  dolly([[0,[-1.35,1.45,-2.35],[2.1,1.20,-1.1],46],[1.0,[-1.45,1.42,-2.35],[.15,1.22,-.55],44],[D,[-1.05,1.44,-2.15],[.25,1.28,-.62],38]],{face:{didi:ss((u-.5)/.6)},hand:.010}); },
 bhaag(u,D){ room();actor('beta').give('R','chaabi');const e=at('bhaag','line:b3.end');
  put('beta',{x:-.72,z:-.10,ry:-.25,look:[[0,ch(.1,-.72,.6)],[.5,[-.6,.7,-.9]],[1.5,ch(-.3,-.9,.9)],[e,[-.7,.5,-.9]]],face:{...CRY},L:[[0,'hang'],[e-.1,'mouth']],R:[[0,'hang'],[.9,'explain'],[e-.3,'hang']],lean:.10+.10*ss((u-e)/.5)});
  put('mummy',{x:.22,z:.42,ry:.55,look:ch(-.72,-.10,.4),face:[[0,'normal'],[e-.2,'rahat']],L:'hang',R:'hang'});
  dolly([[0,[.35,1.50,-2.25],[-.62,1.22,-.05],40],[D,[-.45,1.45,-1.72],[-.68,1.28,-.08],34]],{face:{beta:1},up:.09,hand:.010}); },
 paani(u,D){ room();actor('mummy').give('L','glass');
  put('beta',{x:-.34,z:1.80,sit:.47,ry:-.12,look:[[0,[-.3,.5,.6]],[1.2,[.35,1.2,.8]]],face:[[0,{...CRY}],[1.6,'chinta']],L:'lap',R:[[0,'lap'],[1.55,{to:[-.02,1.02,1.34],pose:'grip',gap:.07},.5]],lean:.10-.06*ss((u-1.2)/.6)});
  put('mummy',{walk:{pts:[[.98,.42],[.80,.80],[.42,1.16]],t0:-.25,t1:1.25,h1:1.05},look:ch(-.34,1.80,.55,1.15),face:'khush',L:[[0,'carry'],[1.45,{to:[-.02,1.04,1.32],pose:'grip',up:[0,1,0]},.6]],R:[[0,'hang'],[2.1,{to:[-.20,1.10,1.58],pose:'hold',gap:.05},.6]],lean:.05+.12*ss((u-1.1)/.5)});
  dolly([[0,[-1.55,1.25,-1.15],[1.2,1.05,.5],46],[1.3,[-1.50,1.25,-.75],[.10,1.05,1.45],44],[D,[-.75,1.28,-.55],[-.02,1.08,1.55],40]],{face:{mummy:1,beta:1},hand:.008}); },
 sadak(u,D){ room();put('didi',{walk:{pts:[[1.35,-.10],[-.2,-.55],[-1.72,-.80]],t0:.0,t1:1.65,run:1,h1:1.5},look:[[0,[-3,1.3,-.9]],[.5,[.6,1.3,-1.6]],[1.3,[-2.9,1.3,-1.1]]],face:{...CRY,tear:.4,open:.2},R:[[0,'hang'],[1.5,{to:[-2.7,1.1,-.9],pose:'open'}]],L:'hang',lean:.06});
  put('beta',{x:-.34,z:1.80,sit:.47,ry:-.12,look:'didi',face:'dar',L:'lap',R:'lap'});const x=actor('didi').root.position.x;
  dolly([[0,[-1.9,1.40,-2.0],[-.15,1.20,.1],46],[1.5,[-1.05,1.42,-1.75],[.0,1.25,.0],42],[D,[-.95,1.45,-1.55],[.05,1.30,.0],38]],{face:{didi:1},hold:.3,off:[Math.max(x,-1.72),0,-.55],hand:.014}); },
 subah(u,D){ room();const a=at('subah','line:c3');G.door.rotation.y=.75*(1-ss((u-.05)/.38));
  put('mummy',{walk:{pts:[[-1.9,.55],[-2.45,-.10],[-2.62,-.86]],t0:-.7,t1:.42,h1:-1.15},look:[[0,[-3,1.2,-.9]],[.5,ch(-1.62,-.80,.35)]],face:[[0,'normal'],[a+.5,'khush']],L:[[0,'hang'],[.1,{to:[-3.0,1.35,-.55],pose:'open'},.3],[.95,'hang']],R:[[0,'hang'],[a+.5,'explain'],[a+2.2,'hang']]});
  put('didi',{x:-1.62,z:-.80,ry:1.15,look:ch(-2.62,-.86,.1),face:[[0,'shock'],[a+.8,{...CRY}]],L:[[0,'hang'],[a+1.0,'chest']],R:'hang'});
  dolly([[0,[-.55,1.50,-2.15],[-2.6,1.20,-.75],44],[1.0,[-.75,1.48,-2.25],[-2.45,1.26,-.80],42],[D,[-1.35,1.46,-2.30],[-2.45,1.30,-.82],38]],{face:{mummy:1},hold:.5,hand:.008}); },
 phone1(u,D){ room();actor('didi').give('L','phone');drawScreen('incoming',{name:'PAPA',ini:'P',sub:'5 MISSED CALL',time:'11:42'});put('didi',{x:-1.62,z:-.80,ry:.55,look:[-1.7,1.05,-1.2],L:'phone',R:'hang',face:'shock'});phoneCam('didi','L',{z:lerp(1.25,.98,ss(u/D)),dy:.01}); },
 phone2(u,D){ room();actor('didi').give('L','phone');drawScreen('incoming',{name:'PAPA',ini:'P',sub:'5 MISSED CALL',time:'11:42'});
  put('didi',{x:-1.62,z:-.80,ry:.60,look:[[0,[-1.75,1.05,-1.25]],[.95,ch(-2.55,-.86,.25)]],L:'phone',R:[[0,'hang'],[.9,'explain']],face:[[0,'shock'],[.9,{...CRY,tear:.5}]],lean:.06});
  put('mummy',{x:-2.55,z:-.72,ry:-.95,look:ch(-1.62,-.80,.4),face:'normal',L:'hips',R:'hang'});
  dolly([[0,[-2.35,1.48,-2.35],[-1.72,1.22,-.80],40],[D,[-1.55,1.46,-2.45],[-1.90,1.25,-.80],40]],{face:{didi:1},up:.07,hand:.010}); },
 kaat(u,D){ room();const s=.52;actor(u<s?'didi':'mummy').give('L','phone');drawScreen(u>1.0?'call':'incoming',u>1.0?{name:'CALL CUT',sub:'PAPA',px:80}:{name:'PAPA',ini:'P',sub:'5 MISSED CALL'});const e=at('kaat','line:d2.end');
  put('mummy',{x:-2.55,z:-.72,ry:-.85,look:[[0,[-1.8,1.1,-1.15]],[.7,[-2.5,1.05,-1.2]],[1.3,ch(-1.62,-.80,.5)]],face:[[0,'gussa'],[1.1,'normal'],[2.0,'khush']],L:[[0,'hang'],[.08,{to:[-1.86,1.20,-1.10],pose:'clutch',gap:.06},.34],[.60,'phone',.4]],R:[[0,'hips'],[1.7,'explain'],[e,'hang']],lean:.14-.10*ss((u-.6)/.4)});
  put('didi',{x:-1.62,z:-.80,ry:.70,look:[[0,ch(-2.55,-.8,.2)],[.55,[-2.4,1.1,-1.2]],[1.5,ch(-2.55,-.8,.3)]],face:[[0,{...CRY,tear:.4}],[.5,'shock']],L:[[0,'phone'],[.55,{to:[-2.15,1.15,-1.15],pose:'open'},.3],[1.3,'hang']],R:[[0,'hang'],[1.4,'chest']]});
  dolly([[0,[-1.35,1.48,-2.50],[-2.02,1.20,-.85],40],[.6,[-1.60,1.46,-2.45],[-2.10,1.20,-.90],38],[D,[-2.10,1.46,-2.45],[-2.30,1.27,-.78],36]],{face:{mummy:1,didi:1-ss((u-.5)/3.0)},up:.07,hand:.010}); },
 bahar(u,D){ gali();put('mummy',{walk:{pts:[[3.9,-2.45],[2.3,-2.9],[.55,-3.10]],t0:-.2,t1:D+.2},look:[-1,1.2,-3.4],face:'normal',L:'hang',R:'hang'});put('beta',{walk:{pts:[[4.95,-3.55],[3.5,-3.95],[1.95,-4.05]],t0:-.1,t1:D+.2},look:[[0,[0,.5,-2.6]],[1.2,[3,1.2,-5]]],face:'dar',L:'hang',R:'hang'});haath('beta',1);
  put('didi',{walk:{pts:[[4.95,-1.55],[3.7,-2.0],[2.3,-2.25]],t0:.0,t1:D+.2},look:[[0,'mummy']],face:'gussa',L:'hang',R:'hang'});
  dolly([[0,[1.7,.75,-5.3],[4.0,1.05,-2.6],46],[1.2,[.3,1.15,-5.9],[2.7,1.10,-2.9],46],[D,[-1.0,1.35,-5.9],[1.45,1.05,-3.0],44]],{face:{mummy:1,beta:1,didi:.9},hand:.012}); },
 bumper(u,D){ gali();const a=at('bumper','line:e1');
  put('beta',{x:.58,z:-2.86,floor:.02,ry:2.45,look:[[0,[.08,.66,-2.3]],[a,[-.85,1.25,-3.35],.5],[a+1.0,[-.05,.85,-2.9]]],face:[[0,'dar'],[a+.5,'shak']],L:'lap',R:[[0,{to:[.14+.07*Math.sin(u*7),.68+.03*Math.cos(u*7),-2.36],pose:'grip',gap:.08}],[a+.15,'mouth',.5]],lean:.16});haath('beta',1);
  put('mummy',{x:1.42,z:-2.72,ry:.95,look:[.55,.95,-3.15],L:'hips',R:'hang',face:'normal'});
  dolly([[0,[-.35,.55,-3.45],[.12,.68,-2.35],40],[.9,[-.75,.72,-4.10],[.30,.78,-2.60],40],[D,[-.95,1.05,-4.25],[.46,.86,-2.80],36]],{face:{beta:ss(u/2.1)},hand:.010}); },
 pochh(u,D){ gali();put('beta',{x:.58,z:-2.86,floor:.02,ry:2.45,look:[[0,'mummy'],[1.0,[.08,.66,-2.3]]],face:'dar',L:'lap',R:[[0,'mouth'],[.9,{to:[.14,.68,-2.36],pose:'grip',gap:.08},.5]],lean:.16});haath('beta',1);
  put('mummy',{x:1.42,z:-2.72,ry:.75,look:[.55,.95,-3.35],L:'hips',R:[[0,'hang'],[.1,{to:[.55,1.0,-2.9],pose:'point'}],[1.4,'hang']],face:'normal',lean:.08});
  dolly([[0,[-.35,.80,-4.75],[1.05,1.15,-2.75],40],[D,[.25,.88,-4.55],[1.12,1.22,-2.75],38]],{hand:.010}); },
 bolna(u,D){ gali();const s=2.15;actor(u<s?'mummy':'didi').give(u<s?'L':'R','chaabi');
  put('mummy',{walk:{pts:[[1.20,-2.62],[.85,-2.85],[.40,-3.02]],t0:-.35,t1:1.05,h1:.62},look:ch(-.40,-3.02,.55),face:'khush',R:[[0,'hang'],[2.5,{to:[-.20,1.33,-3.06],pose:'hold',gap:.05}]],L:[[0,'hang'],[1.1,{to:[-.02,1.06,-3.34],pose:'grip',gap:.03},.6],[2.3,'hang']],lean:.10});
  put('didi',{...D_,ry:-.55,look:[[0,[1.3,1.4,-2.8]],[.8,ch(.40,-3.02,.55)],[1.8,[.0,1.0,-3.4]],[2.5,ch(.40,-3.02,.55)]],face:[[0,'chinta'],[1.7,'shock']],L:'hang',R:[[0,'hang'],[1.5,{to:[-.04,1.02,-3.36],pose:'open',gap:.05},.5],[2.6,'chest']]});
  put('beta',{x:1.16,z:-1.62,ry:-.1,look:[1.0,.3,-3],face:'dar',L:'hang',R:'mouth'});
  dolly([[0,[1.55,1.50,-5.35],[.75,1.20,-2.9],42],[1.2,[.55,1.46,-5.45],[.08,1.20,-3.0],42],[D,[-.65,1.44,-5.05],[.03,1.24,-3.02],38]],{face:{mummy:1,didi:1},hand:.010}); },
 main(u,D){ gali();actor('didi').give('R','chaabi');const a=at('main','line:a2');
  put('didi',{...D_,ry:-.35,look:[[0,ch(.43,-3.02,.55)],[a+.9,[1.1,1.4,-2.3]],[a+1.9,ch(.43,-3.02,.55)]],face:[[0,'shock'],[a+.5,'gussa']],L:[[0,'chest'],[a+.85,{to:[1.0,1.25,-1.9],pose:'point'}],[a+2.1,'hang']],R:'hang',lean:.08});
  put('mummy',{...M,x:.40,look:ch(-.40,-3.02,.5),face:'rahat',L:'hang',R:'hang'});put('beta',{x:1.16,z:-1.62,ry:-.1,look:[[0,'didi'],[a+1.3,[1.2,.3,-3]]],face:'dar',L:'hang',R:'hang'});
  dolly([[0,[.55,1.50,-4.75],[-.34,1.26,-3.02],40],[D,[.15,1.44,-4.95],[.05,1.26,-2.9],40]],{face:{didi:1,mummy:ss((u-.3)/1.9)},hand:.012}); },
 ilzaam(u,D){ gali();actor('didi').give('R','chaabi');put('mummy',{...M,x:.40,look:'didi',face:'normal',L:'hang',R:'hang'});
  put('didi',{...D_,ry:-.30,look:[[0,ch(.40,-3.02,.9)],[1.9,[.0,1.35,-4.4]]],face:{...RAGE,tear:.5},R:[[0,'hang'],[1.2,'chest']],L:[[0,'hang'],[.15,{to:[.95,1.2,-2.1],pose:'point'}],[1.3,'explain']],lean:.12});put('beta',{x:1.16,z:-1.62,ry:-.1,look:[1.0,.3,-3],face:'dukh',L:'hang',R:'hang'});
  dolly([[0,[-1.35,1.38,-4.85],[-.10,1.26,-3.0],40],[D,[-.55,1.42,-4.55],[-.28,1.32,-3.02],34]],{face:{didi:1},hold:.5,hand:.012}); },
 career(u,D){ gali();const e=at('career','line:f2.end');actor('didi').give('R','chaabi');
  put('mummy',{...M,x:.32,ry:.55,look:[[0,ch(-.38,-3.02,.45)]],face:'khush',R:'hang',L:[[0,'hang'],[.4,{to:[-.20,1.36,-3.10],pose:'hold',gap:.05},.6],[e+.3,'hang']],lean:.12});
  put('didi',{...D_,x:-.38,ry:-.35,look:[[0,ch(.32,-3.02,.55)],[e-.1,[.1,1.25,-4]]],face:[[0,'dukh'],[e-.25,{...CRY}]],L:'hang',R:'hang'});put('beta',{x:1.16,z:-1.62,ry:-.1,look:'didi',face:'dukh',L:'hang',R:'hang'});
  dolly([[0,[-.55,1.46,-4.95],[.18,1.27,-3.0],38],[e-.35,[-.20,1.45,-4.70],[.16,1.30,-3.0],36],[e+.25,[.05,1.45,-4.55],[-.32,1.33,-3.02],32],[D,[-.10,1.44,-4.25],[-.37,1.36,-3.02],30]],{face:{mummy:1-ss((u-e+1.5)/2.4),didi:ss((u-e+1.9)/2.5)},hand:.008}); },
 phone6(u,D){ gali();actor('mummy').give('L','phone');drawScreen('incoming',{name:'PAPA',ini:'P',sub:'6TH CALL',time:'11:49'});put('mummy',{...M,look:[.3,1.05,-3.4],L:'phone',R:'tap',face:'chinta'});phoneCam('mummy','L',{z:lerp(1.22,.96,ss(u/D)),dy:.01}); },
 raahgir(u,D){ road();leta();patti.visible=false;actor('raahgir').give('R','phone');drawScreen('call',{name:'GHAR',sub:'00:04'});
  put('raahgir',{x:.42,z:1.10,floor:.02,ry:.55,look:[[0,[-.35,.3,1.2]],[.7,[.0,.9,-1.4]],[2.2,[-.35,.3,1.2]]],face:'chinta',R:'ear',L:{to:[-.16,.42,1.15],pose:'open',gap:.04},lean:.20});
  dolly([[0,[1.95,.38,-2.1],[.35,.50,.3],44],[1.4,[1.55,.55,-1.5],[.30,.66,.8],42],[D,[.95,.90,-.95],[.34,.78,1.05],38]],{face:{raahgir:1},hold:.4,hand:.012,dof:[4,8]}); },
 sun(u,D){ gali();const e=at('sun','line:g2.end');actor('mummy').give('L','phone');drawScreen('call',{name:'PAPA',sub:'SPEAKER 00:07'});actor('didi').give('R','chaabi');
  put('mummy',{...M,x:.44,ry:.35,look:[[0,[.25,1.1,-3.5]],[1.4,ch(-.40,-3.02,.7)]],face:[[0,'chinta'],[1.1,'shock']],L:'phone',R:[[0,'hang'],[1.2,'mouth']]});
  put('didi',{...D_,ry:-.25,look:[[0,[.25,1.1,-3.5]],[e-.7,[-.2,1.4,-4.6]]],face:[[0,'chinta'],[.9,'shock'],[e-.2,{...CRY}]],L:[[0,'hang'],[1.5,'mouth']],R:'hang'});
  put('beta',{walk:{pts:[[1.16,-1.62],[1.12,-2.1],[1.06,-2.55]],t0:.2,t1:1.3,h1:.35},look:[[0,[.25,1.1,-3.5]]],face:[[0,'dar'],[1.3,'shock']],L:'hang',R:[[0,'hang'],[1.6,'sir']]});
  dolly([[0,[1.35,1.45,-5.7],[.50,1.20,-2.9],44],[1.6,[.35,1.45,-5.5],[.25,1.22,-2.95],42],[D,[-.25,1.44,-4.45],[-.40,1.33,-3.02],34]],{face:{mummy:1-ss((u-e+2.2)/3.0),didi:ss((u-.2)/2.8)},hand:.010}); },
 cake(u,D){ road();leta();patti.visible=false;dolly([[0,[1.55,.28,-2.0],[.45,.12,-.5],40],[1.0,[1.1,.62,-1.65],[.60,.10,-.6],38],[D,[.66,.95,-1.18],[.61,.09,-.60],36]],{in:0,hand:.006}); },
 daud(u,D){ road();cake.visible=false;const z0=26;put('didi',{walk:{pts:[[.3,z0],[.1,z0-8],[.3,z0-3.1*(D+.6)]],t0:-.3,t1:D+.3,run:1},look:[.3,1.2,z0-30],face:{...CRY,open:.15},lean:.05});const p=actor('didi').root.position;
  light('raat',{points:[[[p.x+1.2,2.2,p.z-2.2],[.95,.86,.78],5.2],[[p.x-1.9,1.7,p.z-1.2],[.30,.42,.85],4.5]]});
  dolly([[0,[2.3,1.10,-2.6],[.0,1.05,0],44],[D*.5,[.6,1.25,-3.5],[0,1.08,0],42],[D,[-.7,1.40,-2.5],[0,1.24,0],38]],{off:[p.x,0,p.z],hand:.016,dof:[5,9]}); },
 papa(u,D){ road();const k=ss((u+.05)/.7);
  put('papa',{...PAPA,ry:-.20,look:[[0,[.55,.1,-.6]],[.45,ch(.72,-.05,.50,.9)]],face:[[0,'dukh'],[1.3,{sad:-.3,brow:.7,browA:-1.1,lid:.15}]],L:'lap',R:[[0,'chest'],[1.5,{to:[.37,.47,-.30],pose:'hold',gap:.04}]],lean:.12});
  put('didi',{...MEH,x:lerp(.84,.72,k),y:lerp(.07,0,k),look:ch(0,.15,.75,.95),face:{...CRY},L:[[0,'explain'],[.9,'mouth'],[1.8,{to:[.35,.45,-.32],pose:'hold',gap:.05}]],R:[[0,'explain'],[.8,'mouth']],lean:.14});
  put('raahgir',{x:-.95,z:.95,ry:-.5,look:'papa',face:'chinta',L:'hang',R:'ear'});actor('raahgir').give('R','phone');drawScreen('call',{name:'112',sub:'AMBULANCE'});
  dolly([[0,[-.55,.95,-1.95],[.05,.84,.12],36],[1.0,[-.85,1.05,-2.55],[.34,.78,.05],38],[D,[.15,1.00,-2.10],[.36,.80,.05],34]],{face:{papa:1,didi:1},hold:.6,hand:.010}); },
 kaun(u,D){ road();put('papa',{...PAPA,ry:-.1,look:[[0,ch(.72,-.05,.5,.9)],[.3,[.5,1.3,-1.4]]],face:[[0,'dukh'],[.5,'shak']],L:'lap',R:[[0,'lap'],[.3,'explain']],lean:.06});put('didi',{...MEH,look:'papa',face:'dukh',L:'chest',R:'lap'});
  put('mummy',{walk:{pts:[[.95,3.2],[.55,2.1],[.28,1.15]],t0:-.3,t1:1.5,h1:-.1},look:'papa',face:'chinta',L:'hang',R:[[0,'hang'],[1.4,'chest']]});put('beta',{walk:{pts:[[-.10,3.5],[-.35,2.3],[-.48,1.30]],t0:-.2,t1:1.7,h1:-.1},look:[-.2,.9,.1],face:'dar',L:'hang',R:'hang'});
  dolly([[0,[1.05,.80,-2.15],[.08,1.00,.3],44],[D,[.10,.74,-1.85],[.0,1.02,.25],42]],{face:{papa:1,mummy:ss((u-.3)/1),beta:ss((u-.3)/1)},hold:.4,up:.10,hand:.010}); },
 meher(u,D){ road();const a=at('meher','line:h3');put('papa',{...PAPA,ry:-.1,look:[[0,'mummy'],[a+.5,ch(.72,-.05,.5,.9)]],face:'shak',L:'lap',R:'lap'});put('didi',{...MEH,ry:.15,look:[[0,'papa'],[a+.15,[.45,1.5,-.1]]],face:[[0,'dukh'],[a+.15,'shock'],[a+.9,{...CRY}]],L:[[0,'chest'],[a+.3,'chest']],R:'lap'});
  put('mummy',{x:.28,z:1.15,ry:-.1,look:[[0,'papa'],[a-.2,[.55,.9,-.1]],[a+.7,[.1,1.0,-.5]]],face:[[0,'chinta'],[a-.2,'normal'],[a+.4,'khush']],L:'hang',R:[[0,'chest'],[a-.3,{to:[.62,1.05,.35],pose:'point'},.4]],lean:.08});put('beta',{x:-.48,z:1.30,ry:-.1,look:[[0,[-.3,.2,.2]],[a+.2,'mummy']],face:[[0,'dar'],[a+.2,'shock']],L:'hang',R:'hang'});
  dolly([[0,[-.55,1.15,-2.3],[.30,1.12,.6],42],[D,[.05,1.10,-1.75],[.46,1.10,.5],40]],{face:{mummy:1,didi:1},hand:.010}); },
 ajeeb(u,D){ road();put('papa',{...PAPA,ry:-.05,look:[[0,ch(.28,1.15,1.6,1.2)],[1.1,[.2,1.2,-1.3]],[2.2,[-.75,1.15,-.85]]],face:[[0,'shak'],[1.9,{sad:.5,brow:-.5,browA:1.0,squint:.15,lid:.10}]],L:'lap',R:[[0,'lap'],[1.7,'up'],[D-.4,'lap']],lean:.05});
  put('mummy',{x:.28,z:1.15,ry:-.1,look:[.05,1.0,-.5],face:[[0,'khush'],[1.5,'shock']],L:'hang',R:[[0,'hang'],[1.8,'chest']]});put('beta',{x:-.48,z:1.30,ry:-.05,look:[-.1,.9,-.3],face:[[0,'dar'],[2.0,'shock']],L:'hang',R:'hang'});put('didi',{...MEH,look:'papa',face:'chinta',L:'chest',R:'lap'});
  dolly([[0,[1.0,1.00,-2.05],[.05,.92,.15],40],[1.8,[.45,.95,-1.75],[.0,.92,.15],36],[D,[-.10,.92,-1.30],[-.02,.90,.15],32]],{face:{papa:1},hand:.008}); },
 yaad(u,D){ raste();const z=8-5*u;kar(-1.5,z,.0);cab(1.35);drv({look:inC(.3,1.2,-6).toArray(),face:'shock'});dolly([[0,[-.1,1.30,-4.3],[.25,1.20,-.5],40],[D,[.32,1.44,-1.45],[.40,1.38,-.1],34]],{off:[-1.5,0,z],dof:0,sh:3.4}); },
 sach(u,D){ road();const a=at('sach','line:i1');put('papa',{...PAPA,ry:-.05,look:[-.5,1.3,-.9],face:'shak',L:'lap',R:'lap'});put('didi',{...MEH,look:[-.4,1.3,-.5],face:'dukh',L:'chest',R:'lap'});
  put('beta',{walk:{pts:[[-.48,1.60],[-.62,1.15],[-.68,.62]],t0:.0,t1:1.1,h1:-.10},look:[[0,[-.1,.9,-.4]],[a+1.6,[-.3,1.0,-1.2]]],face:{...CRY},L:[[0,'hang'],[a+1.3,'chest']],R:[[0,'hang'],[a+.1,'explain'],[a+2.2,'chest']],lean:.12});
  put('mummy',{x:.28,z:1.25,ry:-.1,look:'beta',face:[[0,'shock'],[2.4,'gussa']],L:'hang',R:'hang'});
  dolly([[0,[.25,1.20,-1.95],[-.42,1.16,.9],42],[1.4,[-.30,1.38,-1.55],[-.60,1.26,.65],40],[D,[-.78,1.44,-1.25],[-.66,1.31,.62],34]],{face:{beta:1},hand:.012}); },
 chup(u,D){ road();put('beta',{x:-.68,z:.62,ry:-.10,look:[[0,[-.3,1.0,-1]],[.15,[.3,1.45,.2]]],face:{...CRY,open:.2},L:'chest',R:'hang'});put('didi',{...MEH,look:'mummy',face:'shock',L:'chest',R:'lap'});
  put('mummy',{walk:{pts:[[.28,1.25],[.16,1.05],[.02,.80]],t0:-.35,t1:.55,h1:.35},look:ch(-.68,.62,.30),face:'gussa',L:[[0,'hang'],[.0,{to:[-.42,1.30,.45],pose:'open',gap:.05},.3]],R:'hang',lean:.12});
  dolly([[0,[.85,1.30,-1.95],[-.15,1.24,.75],42],[D,[.35,1.42,-1.55],[-.18,1.28,.72],38]],{face:{mummy:1,beta:1},hand:.014}); },
 bas(u,D){ road();cake.visible=false;const k=ss((u-.05)/.60),a=at('bas','line:j1');
  put('papa',{x:-.42,z:.20,ry:-1.05,y:lerp(-.62,0,k),look:ch(.62,.30,.28),face:{...RAGE},L:[[0,'hang'],[1.5,{to:[-1.05,1.15,-.1],pose:'open'},.45],[2.9,'hang']],R:[[0,'hang'],[.35,{to:[.25,1.38,.02],pose:'point',gap:.03},.35]],lean:.12+.04*Math.sin(u*6)*ss((u-.4)/.3)});
  put('mummy',{x:.72,z:.32,ry:.95,look:[[0,ch(-.42,.20,.25)],[2.2,[.3,.5,-.2]]],face:[[0,'shock'],[2.2,'dukh']],L:'hang',R:[[0,'hang'],[.5,'chest']],lean:-.05*ss((u-.3)/.3)});
  put('didi',{x:-1.12,z:.78,ry:-.35,look:'papa',face:{...CRY},L:'hang',R:'mouth'});put('beta',{x:1.28,z:1.10,ry:.3,look:[[0,'papa'],[1.6,[1.0,.3,0]]],face:{...CRY},L:'hang',R:'hang'});
  dolly([[0,[.30,1.05,-1.55],[-.38,.95,.2],36],[.9,[.55,1.38,-2.45],[-.05,1.24,.25],42],[2.0,[.15,1.42,-2.65],[.0,1.25,.25],40],[D,[-.25,1.42,-2.05],[-.30,1.30,.2],36]],{face:{papa:1,mummy:.8*ss((u-.35)/1.5)*(1-ss((u-1.9)/1.9))},hold:.6,hand:.012,shake:[.35,.012,.4]}); },
 end(u,D){ road();cake.visible=false;const e=at('end','line:k1.end');
  put('papa',{x:-.18,z:.10,ry:-.10,look:[[0,ch(.85,1.5,1.9,1.35)],[1.8,[.1,1.35,-2.4]],[e,ch(.46,.05,.55)]],face:[[0,'dukh'],[1.7,'gussa'],[e,{sad:-.5,brow:.5,browA:-1.0,lid:.18,tear:.7}]],L:'hang',R:[[0,'hang'],[.3,{to:[.36,1.28,.02],pose:'hold',gap:.05},.6]]});
  put('didi',{x:.46,z:.08,ry:.20,look:[[0,'papa'],[1.6,[.3,1.2,-1.6]],[e,ch(-.18,.10,.5)]],face:[[0,{...CRY}],[e+.1,{sad:-.5,brow:.6,browA:-1.1,lid:.12,tear:1}]],L:'chest',R:'hang',lean:.05});
  put('mummy',{x:1.25,z:1.65,ry:.25,look:[[0,'papa'],[2.0,[.9,.2,.6]]],face:[[0,'dukh'],[2.0,{...CRY,lid:.3}]],L:'hang',R:'chest'});put('beta',{x:-1.10,z:1.55,ry:-.2,look:[[0,'papa'],[1.6,[-.9,.2,.6]]],face:{...CRY},L:'namaste',R:'namaste',lean:.10});
  dolly([[0,[1.05,1.40,-2.75],[.18,1.20,.2],42],[2.0,[.10,1.42,-2.75],[.10,1.24,.15],40],[D,[-.45,1.44,-2.25],[.10,1.28,.1],36]],{face:{papa:1,didi:1},hand:.008}); },
 jaana(u,D){ road({points:[[[.6,2.4,-4.6],[.85,.78,.74],6.5],[[2.6,1.8,3.2],[1.1*(.5+.5*Math.sin(u*5)),.10,.16],6.5],[[-2.6,1.8,3.2],[.10,.22,1.2*(.5-.5*Math.sin(u*5))],6.5]]});
  put('papa',{walk:{pts:[[-.62,.30],[-.66,-2.0],[-.60,-4.9]],t0:-.2,t1:D+.3},look:[[0,[-.6,1.3,-8]],[1.4,'didi'],[3.0,[-.6,1.3,-12]]],face:{sad:-.4,brow:.3,browA:-.8,lid:.16,tear:.5},R:'hang',L:'hang'});put('didi',{walk:{pts:[[-.02,.35],[-.06,-2.0],[0,-4.9]],t0:-.2,t1:D+.3},look:[[0,[0,1.2,-8]],[2.0,'papa'],[3.4,[0,1.2,-12]]],face:{sad:-.4,brow:.5,browA:-1.0,lid:.12,tear:1},L:'hang',R:'hang'});
  put('mummy',{x:1.15,z:1.75,ry:.15,look:[[0,'papa'],[2.0,[.9,.1,.6]]],face:{...CRY,lid:.25},L:'hang',R:[[0,'hang'],[1.2,'mouth']],lean:.10});put('beta',{x:.52,z:1.25,floor:.02,ry:.1,look:[[0,'papa'],[2.2,[.5,.1,.4]]],face:{...CRY},L:'namaste',R:'namaste',lean:.18});
  dolly([[0,[.55,1.30,-3.1],[-.20,1.10,.4],44],[2.2,[.75,1.75,-6.4],[-.05,1.02,-1.2],44],[D,[.95,3.10,-9.6],[.10,.85,-2.6],44]],{dof:0,sh:4.6,hand:.006}); },
 thumb(u){ gali();put('didi',{x:-.27,z:-3.10,ry:-.05,look:'cam',face:{...CRY,brow:.8},L:'hang',R:'hang'});
  put('mummy',{x:.36,z:-2.86,ry:.20,look:[-.25,1.5,-3.9],face:{sad:-1.1,brow:.3,lid:.14},L:{to:[.04,1.20,-3.22],pose:'point'},R:'hang'});put('beta',{x:-.86,z:-2.35,ry:-.1,look:[-.5,.8,-3.4],face:'dar',L:'hang',R:'hang'});
  frame({at:[.02,1.42,-3.0],w:1.2,h:.84,az:0,el:-1,push:1,orbit:0,wide:{dx:.26},tall:{w:1.22,at:[.0,1.72,-3.0]}}); },
});
