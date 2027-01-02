// "Galti bete ki, ilzaam beti par" (v3). One function per shot: u = seconds in the shot, D = its length
import {THREE,V,put,dolly,halo,U,actor,sadak,gaadi,light,use,drawScreen,start,ss,lerp,mesh,rbox,cyl,Tube,canvasTex,hash,ref,SH,shot,pov,ots,past,onLens,mkMirror,mirror,mkGlass,cam,chaabi,screen as KITSCREEN,S as KSC} from 'kit';
import {newId} from '/core.js';
const EX=[];
import {bazaar,baithak,aangan,aspataal,mahaul} from 'sets2';
import {ward,diningTable} from 'sets3';
const C=gaadi(),Z=bazaar(),H=baithak({time:'9:20'}),A=aangan(),N=aspataal(),RD=sadak(),W=ward(),M=diningTable();H.g.add(M);M.position.set(.1,0,.15);H.table.visible=false;
H.party.visible=false;
const K={kind:0},PI=Math.PI,at=(shot,r)=>ref(r)-SH[shot][0];
const grp=(p,...m)=>{const g=new THREE.Group();if(m.length)g.add(...m);if(p)p.add(g);return g;};
// ---------- props ----------
const GOLD='#eab53c',PINK='#ee9db0',CREAM='#fff0e0',LAL='#c8203a';
const ribbon=(pts,w=.017,c=GOLD)=>{const n=pts.length,t=new Tube(n,8);t.set(pts.map(p=>V(...p)),pts.map(()=>w),.16,V(1,0,0));return mesh(t.g,{c,...K});};
const naam=(big)=>canvasTex(big?900:700,420,(x,w,h)=>{const g=x.createLinearGradient(0,0,w,h);g.addColorStop(0,'#f8d77c');g.addColorStop(.5,'#f0bf4a');g.addColorStop(1,'#dd9f2c');x.fillStyle=g;x.fillRect(0,0,w,h);x.strokeStyle='#a86f18';x.lineWidth=9;x.strokeRect(22,22,w-44,h-44);x.fillStyle='#4a1420';x.font='700 250px Caveat';x.textAlign='center';x.textBaseline='middle';if(!big)x.fillText('Meher',w/2+10,h/2-6);});
// gold tag with Papa's handwriting; faces +z
const TAGT=naam();
const mkTag=(s=1)=>{const g=new THREE.Group(),w=.150*s,h=.090*s;g.add(mesh(rbox(w+.006,h+.006,.005,.003,1),{c:'#b9801f',...K}));for(const q of[1,-1]){const m=mesh(new THREE.PlaneGeometry(w,h),{c:'#fff',map:TAGT,...K},[0,0,q*.0032]);if(q<0)m.rotation.y=PI;g.add(m);}return g;};
const CHOC='#5b2c19',MALAI='#fffaf0',SPONGE='#e3a865';
const ball=(g,x,y,z,a,b,c,col,id)=>{const m=mesh(new THREE.SphereGeometry(1,16,12),{c:col,...K,...(id?{id,em:.34}:{})},[x,y,z]);m.scale.set(a,b,c);g.add(m);return m;};
// smeared cream: a few flat dabs that run into each other, not one round ball
const kreem=(g,list)=>{const id=newId();list.forEach(([x,y,z,r,c],n)=>{if(c===LAL){ball(g,x,y,z,r*.62,r*.62,r*.55,LAL);return;}for(let i=0;i<5;i++){const a=i*1.9+n,d=r*(i?.62:0),q=r*(i?.34+.26*hash(n*7+i):.66);const m=ball(g,x+Math.cos(a)*d*1.35,y+Math.sin(a)*d*.7,z,q*1.45,q*.85,r*.26,MALAI,id);m.rotation.z=.5*Math.sin(n*2+i);}});return g;};
// o.cut = angle of the slice that is gone (shows the layers), o.candle
const mkCake=(R0=.108,H0=.098,o={})=>{const g=new THREE.Group(),cut=o.cut||0,a0=o.a0||0,L=2*PI-cut,cy=(r,h,c,y,r2)=>{const m=mesh(new THREE.CylinderGeometry(r2||r,r,h,56,1,false,a0,L),{c,...K},[0,y,0]);g.add(m);};
 for(const [r,h,y,c]of[[R0*1.34,.008,.004,'#d9a53f'],[R0*1.24,.006,.011,'#fffdf8']])g.add(mesh(new THREE.CylinderGeometry(r,r,h,64),{c,...K},[0,y,0]));
 const y0=.014;cy(R0,H0,'#ffeccb',y0+H0/2);cy(R0*1.012,.016,'#f39ab0',y0+H0*.50);cy(R0*1.03,.016,CHOC,y0+H0+.004,R0*1.0);
 const on=a=>{const q=((a-a0)%(2*PI)+2*PI)%(2*PI);return q<L-.04&&(cut?q>.06:true);},P=(a,r)=>[Math.sin(a)*r,Math.cos(a)*r];
 for(let i=0;i<15;i++){const a=i/15*2*PI+.10*hash(i),l=.014+.032*hash(i*3+1);if(!on(a))continue;const [x,z]=P(a,R0*1.004),m=ball(g,x,y0+H0+.004-l/2,z,.0125,l/2+.010,.0085,CHOC);m.rotation.y=a;}
 for(let i=0;i<22;i++){const a=i/22*2*PI;if(!on(a))continue;const [x,z]=P(a,R0*1.03);ball(g,x,y0+.010,z,.0165,.0125,.0165,MALAI);}
 for(let i=0;i<9;i++){const a=i/9*2*PI+.12;if(!on(a))continue;const [x,z]=P(a,R0*.74),y=y0+H0+.012;ball(g,x,y+.006,z,.0225,.011,.0225,MALAI);ball(g,x,y+.018,z,.0155,.009,.0155,MALAI);if(i%2)ball(g,x,y+.030,z,.0075,.008,.0075,MALAI);else{ball(g,x,y+.034,z,.0125,.0125,.0125,LAL);}}
 if(cut)for(const a of[a0,a0+L]){const w=new THREE.Group();w.rotation.y=a;const f=(h,c,y,e=0)=>{const m=mesh(new THREE.BoxGeometry(.003,h,R0-.002),{c,...K},[a===a0?-.0005-e:.0005+e,y,R0/2]);w.add(m);};f(H0,SPONGE,y0+H0/2);f(.013,MALAI,y0+H0*.34,.0012);f(.013,'#f39ab0',y0+H0*.66,.0012);g.add(w);}
 if(o.candle){const y=y0+H0+.010;g.add(cyl(V(0,y,0),V(0,y+.088,0),.0078,{c:'#ffffff',...K}));for(let i=0;i<4;i++)g.add(cyl(V(0,y+.008+i*.021,0),V(0,y+.018+i*.021,0),.0084,{c:'#f0577c',...K}));g.add(cyl(V(0,y+.088,0),V(.003,y+.103,0),.0022,{c:'#2a2026',...K}));}
 return g;};
// the cake box
const mkDabba=()=>{const g=new THREE.Group();g.add(mesh(rbox(.34,.17,.34,.012,2),{c:PINK,...K}),mesh(rbox(.346,.03,.346,.010,2),{c:'#f9c8d2',...K},[0,.072,0]),mesh(rbox(.350,.176,.040,.004,1),{c:GOLD,...K}),mesh(rbox(.040,.176,.350,.004,1),{c:GOLD,...K}));for(const s of[-1,1]){const b=mesh(new THREE.TorusGeometry(.036,.013,8,20),{c:GOLD,...K},[s*.042,.105,0]);b.scale.set(1.15,.62,1);b.rotation.y=.3*s;g.add(b);}g.add(mesh(new THREE.SphereGeometry(.016,12,8),{c:'#d79a26',...K},[0,.100,0]));const t=mkTag(.92);t.position.set(.06,.045,-.186);t.rotation.set(-.12,PI,.10);g.add(t);g.userData.tag=t;return g;};
const dabba=mkDabba();Z.g.add(dabba);
// the broken cake on the road
const cake=new THREE.Group();Z.g.add(cake);
{const box=mesh(rbox(.46,.02,.46,.01,2),{c:'#fdf3ea',...K},[0,.012,0]);cake.add(box);const b=mkCake(.150,.110,{cut:1.5,a0:2.4});b.position.set(-.02,.03,0);b.rotation.set(.13,0,-.17);cake.add(b);
 const pc=new THREE.Group();pc.add(mesh(rbox(.12,.07,.10,.012,2),{c:SPONGE,...K}),mesh(rbox(.124,.014,.104,.005,1),{c:'#f39ab0',...K}),mesh(rbox(.126,.016,.106,.006,1),{c:CHOC,...K},[0,.040,0]));pc.position.set(.27,.05,-.16);pc.rotation.set(.3,.6,.5);cake.add(pc);
 kreem(cake,[[.20,.04,-.24,.06],[-.22,.04,-.25,.05],[.10,.05,-.25,.022,LAL],[-.27,.04,-.10,.024,LAL]]);
 const lid=mesh(rbox(.44,.44,.02,.006,1),{c:PINK,...K},[-.05,.16,.36]);lid.rotation.x=.95;cake.add(lid);}
// small new cake with one candle that is not lit
const mini=mkCake(.108,.098,{candle:1});W.g.add(mini);
// car front: grille, number plate, ribbon with tag, stain, dent
{const g=grp(C.g);g.position.set(0,0,-2.30);g.add(mesh(rbox(.86,.20,.03,.03,2),{c:'#161a26',...K},[0,.685,0]));for(let i=0;i<4;i++)g.add(mesh(rbox(.82,.014,.02,.004,1),{c:'#8b93a6',...K},[0,.618+i*.045,-.016]));
 const pl=canvasTex(512,128,(x,w,h)=>{x.fillStyle='#f6f4ec';x.fillRect(0,0,w,h);x.strokeStyle='#1a1a22';x.lineWidth=8;x.strokeRect(8,8,w-16,h-16);x.fillStyle='#16161e';x.font='900 74px Nunito';x.textAlign='center';x.textBaseline='middle';x.fillText('HR 26 K 7040',w/2,h/2+4);});
 for(const [z,ry]of[[-.022,PI],[4.72,0]]){const p=mesh(new THREE.PlaneGeometry(.50,.125),{c:'#fff',map:pl,...K},[0,z>0?.60:.47,z]);p.rotation.y=ry;g.add(p);}}
const atka=new THREE.Group();atka.position.set(.17,.70,-2.335);C.g.add(atka);const atTag=mkTag(1);atTag.rotation.y=PI;atka.add(atTag);
const phita=new Tube(10,8),phitaM=mesh(phita.g,{c:GOLD,...K}),phita2=new Tube(10,8),phitaM2=mesh(phita2.g,{c:GOLD,...K});C.g.add(phitaM,phitaM2);
const TC=kreem(new THREE.Group(),[[-.050,-.018,.008,.030],[.035,.020,.008,.024],[.060,-.022,.007,.018,LAL],[-.020,.026,.006,.016]]);TC.rotation.y=PI;atka.add(TC);
const hawa=(u,w=1,on=true)=>{for(const [q,m,s]of[[phita,phitaM,1],[phita2,phitaM2,-1]]){m.visible=on;const p=[];for(let i=0;i<10;i++){const e=i/9;p.push(V(.17-.075*s*(1-e*.4)+s*.035*e,.72-.20*e*(1-.5*w)+.012*w*Math.sin(u*17+i*.9+s),-2.345-.16*w*e-.035*w*e*Math.sin(u*14+i*1.1+s*2)));}q.set(p,p.map(()=>.017),.16,V(1,0,0));}atka.visible=on;atka.rotation.set(-.10*w+.10*w*Math.sin(u*13),0,.10+.08*w*Math.sin(u*11));};
const daag=kreem(grp(C.g),[[.02,.80,-2.305,.055,CREAM],[-.10,.76,-2.305,.035,LAL],[.34,.78,-2.303,.040,CREAM],[.30,.60,-2.33,.028,LAL],[-.16,.56,-2.30,.022,CREAM]]);
// mirror + windscreen
const mir=mkMirror(.40,.150);{const g=grp(C.g,mesh(rbox(.44,.185,.05,.03,3),{c:'#14161f',...K}),cyl(V(0,.09,-.01),V(0,.20,-.05),.012,{c:'#14161f',...K}));mir.position.set(0,0,.031);g.add(mir);g.position.set(-.02,1.585,-.86);g.rotation.set(.10,.30,0);C.mg=g;}
const sheesha=mkGlass(1.50,.95,.18);sheesha.position.set(0,1.38,-.92);sheesha.rotation.x=-.65;C.g.add(sheesha);
// the ribbon that flies over the bonnet while he runs away (same ribbon as in the grille)
const UR=new Tube(16,8),URM=mesh(UR.g,{c:GOLD,...K}),URT=mkTag(1.1);C.g.add(URM,URT);URM.visible=URT.visible=false;
const urta=u=>{atka.visible=false;phitaM.visible=phitaM2.visible=false;URM.visible=URT.visible=true;const w=ss(u/.9),p=[];for(let i=0;i<16;i++){const e=i/15;p.push(V(.10+.10*e+.035*e*Math.sin(u*12-i*.7),.97+.17*e*w+.045*e*Math.sin(u*15-i*.8),-2.16-.72*e));}UR.set(p,p.map(()=>.022),.14,V(1,0,0));URT.position.set(.10,1.005+.012*Math.sin(u*19),-2.10);URT.rotation.set(-PI/2+.55+.10*Math.sin(u*17),0,.16);};
// wet cloth, pen, notes, key on the floor, flying bits
const kapda=new THREE.Group();KSC.add(kapda);{const q=new THREE.SphereGeometry(1,40,26),P=q.attributes.position;for(let i=0;i<P.count;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i),a=Math.atan2(z,x),f=1+.13*Math.sin(a*7+y*3)+.09*Math.sin(a*11-y*5+1)+.08*Math.sin(x*6+z*4);P.setXYZ(i,x*f*.078,y*f*.030,z*f*.062);}q.computeVertexNormals();kapda.add(mesh(q,{c:'#9cc4d6',...K}));
 for(const [x,z,a]of[[.018,.012,.5]]){const t=new Tube(7,10),p=[];for(let i=0;i<7;i++){const e=i/6;p.push(V(x+.012*Math.sin(e*4),-.005-.105*e,z+.010*Math.sin(e*5)));}t.set(p,p.map((_,i)=>.050+.006*Math.sin(i*1.7)),.20,V(Math.cos(a),0,Math.sin(a)));kapda.add(mesh(t.g,{c:'#86b2c6',...K}));}}
const pen=grp(Z.g,cyl(V(0,0,0),V(.05,.10,.03),.0055,{c:'#1e3f8a',...K}),cyl(V(0,0,0),V(.007,.014,.004),.0035,{c:'#d9dce6',...K}));
const bits=Array.from({length:26},(_,i)=>{const m=mesh(new THREE.SphereGeometry(1,12,8),{c:[LAL,MALAI,SPONGE,CHOC,MALAI,SPONGE][i%6],...K}),q=i%6?.018+.026*hash(i+2):.017;m.scale.set(q*.9,q*.75,q*.75);Z.g.add(m);return m;});
// ---------- helpers ----------
const CRY={sad:1.15,brow:.9,browA:-1.4,small:1,lid:.10,tear:1},NAM={sad:.8,brow:.7,browA:-1.2,lid:.06,tear:.5},RAGE={sad:.9,brow:-.9,browA:1.5,squint:.12,small:1},MITHA={sad:-.85,brow:.25,lid:.14},JAM={sad:-.5,brow:.9,browA:-.5,wide:1.1};
const WH=C.g.children.filter(c=>c.spin);
const kar=(x,z,ry=0,o={})=>{URM.visible=URT.visible=false;C.g.position.set(x,o.y||0,z);C.g.rotation.set(o.dip||0,ry,0,'YXZ');for(const w of WH)w.spin.rotation.x=(o.roll??z)/.33;C.g.updateMatrixWorld(true);daag.visible=!!o.hit;hawa(o.u||0,o.w??0,!!o.hit&&o.tag!==0);sheesha.visible=!!o.glass;C.mg.visible=!!o.glass;for(const h of C.lights)h.visible=o.on!==0;};
const inC=(x,y,z)=>C.g.localToWorld(V(x,y,z)),inA=(x,y,z)=>inC(x,y,z).toArray();
const drv=o=>{const p=inC(.40,0,-.12);put('beta',{x:p.x,z:p.z,ry:C.g.rotation.y,y:.33,sit:C.sitH-.33,L:'wheel',R:'wheel',...o});};
const beams=(k=1)=>[-.62,.62].map(s=>[inA(s,.82,-2.4),inA(s*1.3,.35,-11),[1.5*k,1.35*k,1.0*k],.80,.95,17]);
const chhupa=()=>{for(const m of[dabba,cake,kapda,pen,mini,LT,PH,PHM,TB,DB,patti,...EX,...bits])m.visible=false;Z.crowd.visible=true;};
const jagah=(R,m,o={},car=1)=>{for(const l of actor('papa').L)l.f.visible=true;PL(actor('papa'),true);if(car)use(R,C);else use(R);chhupa();mahaul(m,o);};
const pakad=(m,id,dy=.085,o={})=>{const q=actor(id),a=q.P.arms.map(h=>{h.h.g.updateWorldMatrix(true,false);return h.h.g.localToWorld(V(0,-.02,-.10));});m.visible=true;m.position.copy(a[0]).add(a[1]).multiplyScalar(.5).add(V(0,dy,0));m.rotation.set(0,q.root.rotation.y+(o.ry||0),0);};
const mutthi=(m,id,i,o=[0,-.045,-.085])=>{const h=actor(id).P.arms[i].h.g;h.updateWorldMatrix(true,false);m.visible=true;m.position.copy(h.localToWorld(V(...o)));};
const leta=(x,z,ry=0,y=.17)=>{put('papa',{x,z,L:'hang',R:'hang',face:'band',mood:0,auto:0});const r=actor('papa').root;r.rotation.set(PI/2,0,ry);r.position.set(x,y,z);r.updateMatrixWorld(true);};
const SHOTS={
// ===================== 1. gate =====================
 h1(u,D){ const z=-2.0-1.5*(1-Math.exp(-Math.max(0,u)*7))-.10*Math.exp(-u*5)*Math.sin(u*16);jagah(A,'aanganShaam',{beams:[]});kar(0,z,0,{glass:1,dip:-.05*Math.exp(-u*4)*Math.cos(u*13)});A.gateL.rotation.y=1.5;A.gateR.rotation.y=-1.5;
  const b=inC(0,0,-2.3);light_(b.x,b.z);put('didi',{x:.10,z:b.z-.34,ry:PI,look:'beta',face:[[0,'shock'],[.2,RAGE]],R:{to:inA(-.20,1.0,-2.14),pose:'open',gap:.02,up:[0,1,0]},L:{to:inA(.36,1.0,-2.14),pose:'open',gap:.02,up:[0,1,0]},lean:.34,drop:.12});
  drv({look:'didi',face:'shock'});pov('beta',{look:inA(.16,1.24,-2.6),fov:58,fwd:.06,hand:1.2,kick:[.16,1,.3],roll:-3,dof:0}); },
 h2(u,D){ jagah(A,'aanganShaam');kar(0,-1.5,0,{});A.gateL.rotation.y=1.5;A.gateR.rotation.y=-1.5;actor('didi').give('R',u>.95?'chaabi':null);light_(.4,-2.6);
  const key=inA(.22,1.06,-.80),up=inA(.72,1.50,-.62);drv({look:[[0,key],[.9,'didi']],face:[[0,'shock'],[.7,'gussa']],L:'wheel',R:[[0,'wheel'],[1.15,{to:up,pose:'open',gap:.10}]],twist:-.15});
  put('didi',{x:1.30,z:-1.72,ry:PI/2+.12,look:[[0,key],[1.0,'beta']],face:RAGE,R:[[0,{to:inA(.60,1.2,-.6),pose:'grip',gap:.05}],[.25,{to:key,pose:'grip',gap:.05},.35],[.85,{to:[1.34,1.62,-1.95],pose:'grip',gap:.02,fwd:[-.2,.9,-.2]},.4]],L:{to:inA(.88,1.0,-.30),pose:'grip',gap:.05},lean:u<.9?.26:.12});
  shot([[0,{on:{beta:1,didi:.7},face:.25,fov:72,az:-46,el:4,x:.50,y:.40,roll:5}],[1.0,{on:{beta:1,didi:.8},face:.27,fov:70,az:-40,el:2,x:.50,y:.40,roll:-2}]],{hand:1.1,dof:0}); },
 h3(u,D){ jagah(A,'aanganShaam');kar(0,-1.5,0,{});A.gateL.rotation.y=1.5;A.gateR.rotation.y=-1.5;light_(1.5,-1.6);
  const m=[1.36,1.16,-1.40],w=inA(.92,1.24,-.10);actor('didi').give('R',u<1.0?'chaabi':null);actor('mummy').give('L',u>=1.0&&u<2.35?'chaabi':null);actor('beta').give('L',u>2.35?'chaabi':null);
  drv({look:[[0,'didi'],[1.3,w]],face:[[0,'gussa'],[1.6,'hansi']],L:[[0,'wheel'],[1.7,{to:w,pose:'open',gap:.05}],[2.5,'wheel']]});
  put('didi',{x:1.42,z:-1.92,ry:PI+.12,look:[[0,'mummy'],[1.05,m],[2.0,'mummy']],face:NAM,R:[[0,{to:m,pose:'grip',gap:.04}],[1.5,'hang',.6]],L:'hang'});
  put('mummy',{x:1.46,z:-.82,ry:.08,look:[[0,m],[.65,'didi']],face:MITHA,L:[[0,{to:m,pose:'hold',gap:.03}],[1.5,{to:w,pose:'grip',gap:.02},.6],[2.6,'hang',.6]],R:[[0,{to:m,pose:'hold',gap:.02}],[1.9,{to:'didi.gaal',pose:'hold',gap:.05,up:[.3,.2,-1]},.5]],lean:.06});
  if(u<.95)shot([[0,{on:[1.38,1.16,-1.38],d:.80,fov:62,az:58,el:30,x:.5,y:.52,roll:-5}],[.95,{on:[1.38,1.18,-1.38],d:.70,fov:62,az:50,el:26,x:.5,y:.52,roll:-3}]],{hand:0.30,dof:0});
  else ots('didi','mummy',{side:1,back:.50,out:.40,fov:lerp(62,54,ss((u-.95)/2.4)),x:.55,y:.38,roll:2,hand:0.30,dof:0}); },
 h4(u,D){ jagah(A,'aanganShaam');const e=ss(u/1.2)*u;kar(-.25-1.1*e*e*.5,-3.7-2.2*e,.42*e);A.gateL.rotation.y=1.5;A.gateR.rotation.y=-1.5;drv({look:inA(0,1.2,-5),face:'hansi'});light_(.9,-3.0,1);
  put('didi',{x:.75,z:-2.35,ry:PI+.15,look:[[0,[.1,1.2,-5]],[.45,[.62,1.02,-1.95]]],face:NAM,R:[[0,{to:[.50,1.24,-2.72],pose:'open',gap:.05,fwd:[-.1,.35,-1],up:[0,1,.3]}],[.6,{to:[.62,1.05,-2.62],pose:'rest',gap:.05,fwd:[-.1,-.1,-1],up:[0,1,0]},.6]],L:'hang',curl:.06});
  shot([[0,{on:'didi',face:.27,fov:70,az:176,el:2,x:.60,y:.36}],[D,{on:'didi',face:.31,fov:70,az:172,el:6,x:.60,y:.36}]],{hand:.7,dof:[4,7]}); },
// ===================== 2. cake shop =====================
 d1(u,D){ jagah(Z,'bazaar',{points:[[[3.1,1.9,-1.7],[.75,.62,.42],2.4]]},0);put('papa',{x:2.22,z:-1.66,ry:-PI/2+.10,look:[[0,[3.5,1.60,-1.2]],[1.15,[2.72,1.18,-1.62]]],face:[[0,MITHA],[1.3,{sad:-.6,brow:.5,browA:-.6}]],R:[[0,'explain'],[1.1,{to:[2.66,1.30,-1.50],pose:'hold',gap:.03}]],L:{to:[2.72,1.26,-1.84],pose:'hold',gap:.03}});
  shot([[0,{on:'papa',face:.28,fov:72,az:100,el:0,x:.52,y:.40}],[D,{on:'papa',face:.34,fov:72,az:90,el:-1,x:.50,y:.40}]],{hand:.7,dof:0}); },
 dn(u,D){ jagah(Z,'bazaar',{points:[[[2.5,1.9,-1.9],[.7,.6,.45],2.2]]},0);dabba.visible=true;dabba.position.set(3.02,1.318,-1.20);dabba.rotation.set(0,PI/2-.25,0);dabba.userData.tag.visible=false;
  likhna(u/1.5);LT.visible=true;LT.position.set(2.72,1.2365,-1.62);LT.scale.setScalar(1.7);LT.rotation.set(-PI/2,0,-PI/2);const e=Math.min(1,Math.max(0,u/1.5)),tip=V(2.70+.030*Math.sin(e*40)*(e<1?1:0),1.248,-1.62-.15+.31*e);
  put('papa',{x:1.92,z:-1.64,ry:-PI/2,look:LT.position.toArray(),face:MITHA,lean:-.02,R:{to:[tip.x-.075,tip.y+.050,tip.z+.055],pose:'clutch',gap:.02,fwd:[.70,-.35,-.60],up:[-.2,1,-.3]},L:{to:[2.56,1.25,-1.92],pose:'open',gap:.05,fwd:[.9,-.2,.3],up:[0,1,0]},mood:0});
  pen.visible=true;pen.position.copy(tip);pen.rotation.y=2.6;
  shot([[0,{on:[2.74,1.25,-1.62],d:.78,fov:58,az:-90+12,el:76,x:.5,y:.50,roll:-5}],[D,{on:[2.74,1.25,-1.62],d:.86,fov:56,az:-90+4,el:78,x:.5,y:.50,roll:2}]],{hand:.5,dof:0}); },
 d2(u,D){ dukan(u);ots('papa','cakewala',{side:1,back:.46,out:.42,fov:64,x:.56,y:.36,up:.0,roll:2,hand:.7,dof:0}); },
 db(u,D){ dukan(u+2.3);shot([[0,{on:'papa',face:.33,fov:68,az:84,el:-3,x:.50,y:.40}],[D,{on:'papa',face:.37,fov:66,az:80,el:-3,x:.50,y:.41}]],{hand:.5,dof:0}); },
 d3(u,D){ jagah(Z,'bazaar',{},0);put('papa',{walk:{pts:[[.9,1.4],[.5,-.2],[.15,-2.2]],t0:-.4,t1:D+.5},look:[[0,[.5,1.15,-5]],[.6,[.2,1.55,-8]]],face:{sad:-.55,brow:.4,browA:-.7,lid:.10},L:'carry',R:'carry'});pakad(dabba,'papa');dabba.userData.tag.visible=true;
  const p=actor('papa').root.position;shot([[0,{on:'papa',face:.20,fov:76,az:10,el:-12,x:.5,y:.33}],[D,{on:'papa',face:.26,fov:76,az:-4,el:-14,x:.5,y:.33}]],{hand:1.3,dof:0,push:0}); },
// ===================== 3. car =====================
 c1(u,D){ use(RD,C);chhupa();const z=46-10*u;kar(-1.7,z,.02*Math.sin(u*2));light('raat',{points:[[inA(0,1.5,-.9),[.55,.66,1.0],2.2]],beams:beams(1.3)});const a=actor('beta');a.give('L','phone');if(u<.42)drawScreen('incoming',{name:'MUMMY',ini:'M',sub:'INCOMING CALL',time:'9:04'});else drawScreen('call',{name:'MUMMY',sub:'00:0'+(1+Math.floor(u)),px:92,time:'9:04'});
  drv({look:inA(.3,1.0,-6),L:{to:inA(.17,1.27,-.56),pose:'mobile',gap:.02,fwd:[1,.16,-.1],up:[0,-.8,-1]}});C.wheel.rotation.z=.18*Math.sin(u*2);
  pov('beta',{look:inA(.22,1.02,-3),fov:82,fwd:.02,hand:1.8,sh:5,dof:0}); },
 c2(u,D){ jagah(Z,'bazaarRaat');Z.crowd.visible=false;const z=13-7*u;kar(-.45,z,0,{glass:1});mahaul('bazaarRaat',{points:[[[-.1,1.7,0],[.9,.84,.66],3.6],[inA(.1,1.4,-.9),[.45,.55,.95],1.9]],beams:beams(1.3)});drv({look:inA(.30,.98,-.85),face:{sad:-.5,lid:.1,brow:.1}});
  put('papa',{walk:{pts:[[1.5,-.35],[.75,-.15],[-.05,.1]],t0:-.5,t1:D+.3},look:[[0,[.0,1.1,-1]],[D-.38,[0,1.4,9]]],face:[[0,MITHA],[D-.34,'shock']],L:'carry',R:'carry'});pakad(dabba,'papa');
  const c=inC(.16,1.40,.02),t=inC(.02,1.24,-4);shot([[0,{on:t.toArray(),d:c.distanceTo(t),fov:64,az:180-Math.atan2(c.x-t.x,c.z-t.z)*57.3,el:Math.asin((c.y-t.y)/c.distanceTo(t))*57.3,x:.5,y:.60}]],{push:0,hand:1.1,dof:0,sh:5,kick:[D-.30,1,.3]});
  mirror(mir,inA(-.02,1.52,-.84),inA(.38,1.43,-.15),15); },
 c3(u,D){ jagah(Z,'bazaarRaat');Z.crowd.visible=false;kar(-.35,5.2-3*u,0);mahaul('bazaarRaat',{points:[[[-.5,1.2,2.4],[2.1,1.9,1.4],4.4]],beams:beams(1)});const P={x:-.05,z:.10,ry:PI-.15,look:[-.3,1.4,5],face:'shock',L:'carry',lean:-.06};put('papa',P);
  shot([[0,{on:'papa',face:.36,fov:78,az:172,el:-12,x:.56,y:.40,roll:-9}],[D,{on:'papa',face:.46,fov:78,az:174,el:-14,x:.56,y:.42,roll:-12}]],{hand:2,kick:[0,1,.3],dof:0});
  put('papa',{...P,R:{to:onLens(.30,.66,.36),pose:'open',gap:.10,fwd:[0,1,.15],up:[0,0,-1]}}); },
 // the hit, slow motion: he is thrown, the box opens in the air
 c4(u,D){ jagah(Z,'bazaarRaat');Z.crowd.visible=false;const h=.30,w=Math.max(0,u-h),z=u<h?2.95-7.5*(h-u)*-1*-1:2.95;const zc=u<h?2.95+5.5*(h-u):2.95-1.55*(1-Math.exp(-w*3.2));kar(-.35,zc,0,{dip:-.045*Math.exp(-w*2.5)*(u>h?1:.4),hit:u>h,u,w:.5});
  mahaul('bazaarRaat',{points:[[[.9,1.9,-1.9],[1.0,.86,.66],5.5],[inA(0,.9,-3),[1.3,1.1,.8],3.5]],beams:beams(1)});
  const g=ss(w/1.05),x=-.05+.25*g,z1=.10-3.0*(1-Math.exp(-w*2.6));put('papa',{x:0,z:0,look:u<h?[-.3,1.4,5]:null,face:u<h?'shock':'band',mood:0,auto:0,L:u<h?'bachao':[[0,'why']],R:u<h?'bachao':[[0,'why']]});const r=actor('papa').root;
  const a=Math.min(1,w/.62);if(u<h){r.position.set(-.05,0,.10);r.rotation.set(0,PI-.15,0);}else{const fy=Math.max(.17,.15+1.15*Math.sin(PI*Math.min(1,w/.78))*.8);r.rotation.set(PI/2*Math.min(1,.25+a*.9),0,-.5*a-.15,'XYZ');r.position.set(x,w<.78?fy:.17,z1);}r.updateMatrixWorld(true);
  dabba.visible=w<.95;if(u<h)pakad(dabba,'papa');else{const t=w;dabba.position.set(.25+.75*t,1.1+2.7*t-3.9*t*t,-.3-2.9*t);dabba.rotation.set(t*6,t*4,t*3);}dabba.userData.tag.visible=u<h;
  bits.forEach((m,i)=>{const t=w-.05-.12*hash(i);m.visible=t>0&&t<1.6;if(!m.visible)return;const v=[(hash(i)-.4)*3,1.6+2.4*hash(i+5),-1.6-2.6*hash(i+9)];m.position.set(.1+v[0]*t,Math.max(.02,1.0+v[1]*t-4.2*t*t),-.2+v[2]*Math.min(t,.85));});
  cam_floor(u,w); },
// ===================== 4. road =====================
 r1(u,D){ jagah(Z,'bazaarRaat');sadakSeen(u);kar(-.35,1.4,0,{hit:1,u,w:.25});mahaul('bazaarRaat',{points:[[[.4,1.9,-.4],[.95,.84,.72],4.0]],beams:beams(.8)});leta(.20,-2.9,-.15);
  put('beta',{x:1.02,z:-.15,ry:.28,look:[[0,[.3,.2,-2.4]],[1.9,[.1,1.3,-5]],[2.5,[.3,.2,-2.4]]],face:[[0,'shock'],[.9,{...CRY,tear:.4,sweat:1}]],L:[[0,'head'],[1.0,'chest']],R:{to:inA(.86,1.02,-1.25),pose:'open',gap:.03,up:[0,1,0]},lean:-.02,curl:.12});
  shot([[0,{on:'beta',face:.085,fov:84,az:16,el:-16,x:.56,y:.34,roll:6}],[.5,{on:'beta',face:.09,fov:84,az:16,el:-16,x:.56,y:.34,roll:5}],[1.8,{on:'beta',face:.23,fov:80,az:4,el:-17,x:.56,y:.34,roll:2}],[D,{on:'beta',face:.26,fov:80,az:2,el:-17,x:.56,y:.35,roll:0}]],{hand:1.2,dof:0}); },
 r2(u,D){ jagah(Z,'bazaarRaat');sadakSeen(u);kar(-.35,1.4,0,{hit:1,u,w:.25});mahaul('bazaarRaat',{points:[[[1.2,2.0,-4.4],[.95,.80,.6],4.5]],beams:beams(.8)});leta(.20,-2.9,-.15);
  put('cakewala',{walk:{pts:[[2.1,-9.2],[1.6,-7.6],[1.1,-5.6],[.95,-4.2]],t0:-.6,t1:D+.2,run:1},look:[-.1,1.3,1],face:RAGE,L:'hang',R:'stop'});
  shot([[0,{on:'cakewala',face:.18,fov:78,az:176,el:-12,x:.52,y:.36,roll:-4}],[D,{on:'cakewala',face:.33,fov:78,az:168,el:-12,x:.50,y:.38,roll:-7}]],{hand:1.8,dof:0,push:0}); },
 // he runs: the ribbon flutters in the grille right at the lens, Papa stays behind on the road
 r3(u,D){ jagah(Z,'bazaarRaat');sadakSeen(u);const e=Math.max(0,u-.55),d=2.6*e*e;kar(-.35,1.4+d,.0,{hit:1,u,w:Math.min(1,.2+e),roll:1.4+d,dip:.03*Math.min(1,e*2)});mahaul('bazaarRaat',{points:[[[.4,2.0,-2.4],[.95,.80,.62],4.5],[inA(.2,1.0,-3.1),[1.0,.9,.7],2.2]],beams:beams(.5)});leta(.20,-2.9,-.15);put('cakewala',{x:1.05,z:-1.55,floor:.02,ry:1.9,look:[[0,'papa'],[.9,inA(0,1,-2)]],face:'shock',L:{to:'papa.head',pose:'hold',gap:.05},R:[[0,'lap'],[.9,'stop']]});
  drv({look:[[0,inA(.3,1.3,-4)],[.4,inA(.9,1.35,3)]],face:CRY});
  urta(u);const c=inC(.14,1.24,-1.80),t=inC(.16,.66,-4.2);shot([[0,{on:t.toArray(),d:c.distanceTo(t),fov:82,az:180-Math.atan2(c.x-t.x,c.z-t.z)*57.3,el:Math.asin((c.y-t.y)/c.distanceTo(t))*57.3,x:.5,y:.50,roll:5}]],{push:0,hand:1.8,dof:0,sh:4}); },
 r4(u,D){ jagah(Z,'bazaarRaat',{points:[[[.9,1.8,-5.0],[.95,.80,.62],3.6]]});sadakSeen(u);kar(-.9-.6*u,13+6*u,.0,{hit:1,u,w:1});leta(.20,-2.9,-.15);put('cakewala',{x:.92,z:-1.45,floor:.02,ry:PI/2+.5,look:[[0,[-.8,.8,9]],[.55,'papa']],face:[[0,'shock'],[.6,'chinta']],L:{to:'papa.head',pose:'hold',gap:.04},R:{to:'papa.shL',pose:'hold',gap:.04},curl:.14});
  shot([[0,{on:{cakewala:1},face:.20,fov:82,az:-118,el:28,x:.46,y:.34,roll:6}],[D,{on:{cakewala:1},face:.24,fov:80,az:-108,el:20,x:.46,y:.35,roll:3}]],{hand:1.0,dof:0}); },
// ===================== 5. home: nobody remembered the birthday =====================
 e1(u,D){ ghar_();H.door.rotation.y=1.25*ss((u+.15)/.3);put('beta',{walk:{pts:[[-3.05,-1.0],[-2.5,-.92],[-2.0,-.80]],t0:-.3,t1:1.1,h1:-PI/2-.15},look:[[0,[0,1.2,-.3]],[.7,[-.6,1.45,-.95]]],face:[[0,'shock'],[.5,{...CRY,sweat:1}]],L:[[0,'hang'],[.5,'head'],[2.4,'chest']],R:[[0,'hang'],[1.3,'why'],[3.2,'mouth']],curl:.12});
  shot([[0,{on:'beta',face:.20,fov:74,az:84,el:-4,x:.52,y:.38,roll:5}],[1.2,{on:'beta',face:.30,fov:72,az:74,el:-7,x:.50,y:.40,roll:2}],[D,{on:'beta',face:.35,fov:66,az:66,el:-7,x:.50,y:.42,roll:-2}]],{hand:1.1,dof:0}); },
 e2(u,D){ ghar_();H.door.rotation.y=1.25;const b=[-1.95,-.80];put('beta',{x:b[0],z:b[1],ry:-PI/2,look:[-.9,1.5,-.8]});const MM={x:-.86,z:-.62,ry:PI/2-.02,look:[[0,[-1.95,1.52,-.80]],[.8,[-2.9,1.5,-1.0]],[1.35,[-1.95,1.52,-.80]]],face:{sad:.3,brow:.3,browA:.1,squint:.10},lean:.14};put('mummy',MM);put('didi',{x:-.48,z:-1.16,ry:PI/2+.14,look:[-1.95,1.52,-.80],face:'shock',L:'chest',R:[[0,'hang'],[.55,'why']],lean:.10});
  pov('beta',{look:[-.9,1.42,-.80],fov:74,roll:-3,hand:1.4,dof:0});put('mummy',{...MM,R:{to:'beta.shL',pose:'hold',gap:.05},L:{to:'beta.shR',pose:'hold',gap:.05}}); },
 e3(u,D){ ghar_();const s=M.at(0);kursi('beta',0,{look:[[0,[.3,1.0,-.6]],[.9,[.1,1.2,-1.2]]],face:{...CRY,sweat:1},L:'lap',R:'lap',curl:.05});put('mummy',{x:s.x-.52,z:s.z+.10,ry:-1.15,look:'beta',face:MITHA,R:{to:'beta.shR',pose:'hold',gap:.05},L:{to:'beta.armR',pose:'hold',gap:.05},lean:.16});
  shot([[0,{on:{beta:1,mummy:.25},face:.28,fov:66,az:14,el:4,x:.50,y:.42}],[D,{on:{beta:1,mummy:.15},face:.33,fov:64,az:10,el:2,x:.50,y:.43}]],{hand:.6,dof:[3.5,7]}); },
 e4(u,D){ ghar_();kursi('beta',0,{look:[-.6,1.3,-.2],face:CRY,L:'lap',R:'lap',curl:.2});const g=u>1.15,d=[-1.25,-.62];actor('didi').give('L',g?null:'phone');screenNo(u);
  const MM={x:-.52,z:-.30,ry:PI/2-.20,look:[[0,[-1.1,1.15,-.5]],[1.0,[-1.25,1.52,-.62]]],face:{...MITHA,sad:-.5},L:'hang',lean:.12};put('mummy',MM);const DD={x:d[0],z:d[1],ry:-PI/2-.25,look:[[0,[-.6,1.1,-.5]],[1.1,[-.52,1.5,-.30]]],face:'shock',auto:0,mood:0};put('didi',DD);
  const k=ss((u-.95)/.45);pov('didi',{look:[-.55,lerp(1.37,1.49,k),lerp(-.50,-.33,k)],fov:lerp(74,84,k),roll:lerp(-3,2,k),hand:0.28,dof:0});
  FRY=DD.ry;const ph=onLens(.47,.60,.44);const E4D={...DD,L:[[0,{to:ph,pose:'mobile',gap:0,fwd:frame_(1,.16,-.1),up:frame_(0,-.5,-1)}],[1.15,'hang',.3]],R:[[0,{to:onLens(.74,.78,.38),pose:'point',gap:0}],[.25,{to:onLens(.60,.70,.40),pose:'point',gap:0},.2],[.5,{to:onLens(.74,.80,.38),pose:'point',gap:0},.2],[.80,'hang',.35]]};put('didi',E4D);
  // the phone goes from her hand into Mummy's without a jump: same place, same turn, then Mummy pulls it away
  const A0=V(ph[0]-.025,ph[1]-.01,ph[2]+.115),kk=ss((u-1.22)/.55),TO=A0.clone().lerp(V(-.72,.96,-.86),kk);PHM.visible=g;
  if(g){if(!PHM.children.length)for(const c of actor('didi').give('L','phone').children)PHM.add(c.clone());actor('didi').give('L',null);PHM.matrix.fromArray([-.208,.024,1.115,0,.862,.722,.145,0,-.707,.874,-.15,0,ph[0]-.041+TO.x-A0.x,ph[1]+.038+TO.y-A0.y,ph[2]+.146+TO.z-A0.z,1]);PHM.matrixWorldNeedsUpdate=true;}
  put('mummy',{...MM,R:[[0,'hang'],[.5,{to:TO.toArray(),pose:'clutch',gap:0,fwd:[.25,.15,.95],up:[.55,.8,-.25]},.5]]}); },
// ===================== 6. the deal =====================
 s1(u,D){ ghar_();khana_(u,{face:[[0,{sad:-.4,lid:.35}],[1.75,MITHA]],look:[[0,roti_],[1.7,'didi']],L:{to:[-.34,.89,.60],pose:'clutch',gap:.03,fwd:[.75,-.15,-.65],up:[-.25,1,-.1]},R:[[0,{to:[-.20,.89,.60],pose:'clutch',gap:.03,fwd:[-.75,-.15,-.65],up:[.25,1,-.1]}],[.9,{to:[-.10,.95,.56],pose:'clutch',gap:.03,fwd:[-.70,.1,-.70],up:[.25,1,-.1]},.25]]});
  shot([[0,{on:{mummy:1,beta:.25},face:.29,fov:66,az:-10,el:-5,x:.50,y:.38}],[1.5,{on:{mummy:1,beta:.15},face:.31,fov:66,az:-14,el:-5,x:.50,y:.39}],[D,{on:'mummy',face:.40,fov:62,az:-18,el:-5,x:.50,y:.42}]],{hand:.5,dof:[3.2,8]}); },
 s2(u,D){ ghar_();khana_(u,{look:'didi',face:MITHA});didi_(u,{face:[[0,'shock'],[.9,NAM]],R:[[0,'hang'],[.2,'me']],look:'mummy'});
  shot([[0,{on:'didi',face:.34,fov:66,az:126,el:-7,x:.50,y:.40,roll:-4}],[D,{on:'didi',face:.42,fov:62,az:120,el:-7,x:.50,y:.42,roll:-6}]],{hand:.7,dof:[3,8]}); },
 s3(u,D){ ghar_();const k=u>1.85;khana_(u,{look:[[0,'beta'],[.5,'didi'],[1.3,'beta']],face:MITHA,R:[[0,{to:[-.10,1.02,.55],pose:'hold',gap:.03}],[.25,{to:'beta.shL',pose:'hold',gap:.05},.5],[1.5,{to:[-.10,.96,.55],pose:'hold',gap:.03},.5]]},{face:{...CRY,tear:.6},look:[.1,.9,.3],yaw:k?0:-.2});didi_(u,{face:NAM,look:[[0,'mummy'],[2.9,[-.4,.7,.2]]],R:[[0,'me'],[2.2,'hang']]});
  if(!k)shot([[0,{on:{mummy:1,beta:.8},face:.25,fov:70,az:6,el:-3,x:.50,y:.38}],[1.85,{on:{mummy:1,beta:.8},face:.27,fov:70,az:2,el:-3,x:.50,y:.38}]],{hand:.5,dof:0});
  else shot([[1.85,{on:'didi',face:.36,fov:64,az:122,el:-4,x:.50,y:.41,roll:3}],[D,{on:'didi',face:.45,fov:60,az:116,el:-4,x:.50,y:.44,roll:2}]],{hand:.5,dof:[3,8]}); },
 s4(u,D){ ghar_();kursi('beta',0,{look:[.3,.8,.1],face:CRY,L:'lap',R:'lap',curl:.25});const MM={x:-.28,z:-.58,ry:PI/2-.05,look:[-1.28,1.50,-.66],face:[[0,MITHA],[2.9,{sad:-.95,brow:.3,lid:.2}]],L:'hang',lean:.10};put('mummy',MM);put('didi',{x:-1.30,z:-.66,ry:-PI/2,look:[-.62,1.5,-.62],face:NAM,L:'hang',R:'hang',auto:0,mood:0});
  pov('didi',{look:[-.28,1.50,-.60],fov:lerp(72,65,ss(u/D)),roll:lerp(3,-3,ss(u/D)),hand:0.21,dof:0});put('mummy',{...MM,R:[[0,'hang'],[.3,'explain',.55],[1.5,'why',.5],[2.5,'hang',.6]]}); },
 s5(u,D){ ghar_();kursi('beta',0,{look:[.3,.8,.1],face:CRY,L:'lap',R:'lap',curl:.25});actor('mummy').give('R','phone');screenNo(9);const MM={x:-.55,z:-.20,ry:.35,look:[-.95,1.42,-1.35],face:[[0,{sad:.1,lid:.22,brow:.15}],[1.0,{sad:-.5,lid:.2,brow:.1}]],L:'hang',lean:.05};put('mummy',MM);
  shot([[0,{on:'mummy',face:.30,fov:74,az:-20,el:-12,x:.60,y:.36,roll:4}],[D,{on:'mummy',face:.36,fov:72,az:-16,el:-12,x:.62,y:.38,roll:6}]],{hand:.7,dof:0});FRY=MM.ry;const pq={pose:'mobile',gap:0,fwd:frame_(-1,-.10,.05),up:frame_(0,.1,-1)};put('mummy',{...MM,R:[[0,{to:onLens(.33,.86,.62),...pq}],[.1,{to:onLens(.36,.66,.58),...pq},.45]]}); },
 s6(u,D){ ghar_();kursi('beta',0,{look:[[0,'didi'],[.7,[.4,.75,.5]]],face:CRY,L:'lap',R:'lap',curl:.2});kursi('mummy',1,{look:'didi',face:MITHA,L:'lap',R:'lap'});didi_(u,{look:[[0,'beta'],[1.0,[-.5,.6,.2]]],face:[[0,NAM],[.7,CRY]],L:'hang',R:'hang',pitch:-.12*Math.sin(Math.min(1,Math.max(0,(u-1.15)/.6))*PI)});
  ots('beta','didi',{side:-1,back:.50,out:.42,fov:44,x:.46,y:.38,up:.06,roll:-3,hand:.5,dof:[4,8]}); },
 s7(u,D){ ghar_();screenNo(9);PH.visible=true;PH.position.set(-.06,.765,-.02);PH.rotation.set(-PI/2,0,PI+.25);kursi('beta',0,{look:[.3,.8,.1],L:'lap',R:'lap'});put('mummy',{x:-.95,z:-.55,ry:-2.3,look:[-.1,.8,0],R:[[0,{to:[-.06,.80,-.02],pose:'hold',gap:.03}],[.35,{to:[-.55,1.05,-.45],pose:'hold',gap:.03},.5]],L:'hang'});
  shot([[0,{on:[-.04,.77,.0],d:.66,fov:56,az:10,el:66,x:.5,y:.52,roll:-6}],[D,{on:[-.05,.77,-.02],d:.44,fov:54,az:4,el:72,x:.5,y:.50,roll:2}]],{hand:.5,dof:0}); },
// ===================== 7. washing the car on her birthday =====================
 g1(u,D){ aangan_(u);const m=[-2.14,1.12,-3.62];put('didi',{x:-2.52,z:-3.86,ry:-PI/2-.35,look:[[0,m],[1.2,'mummy']],face:NAM,R:{to:m,pose:u<1.0?'open':'grip',gap:.05,up:[0,1,0]},L:'hang'});put('mummy',{x:-1.66,z:-3.42,ry:PI/2-.42,look:[[0,m],[.9,'didi']],face:MITHA,L:[[0,{to:[-2.10,1.20,-3.60],pose:'hold',gap:.03}],[1.5,'hang']],R:[[0,{to:[-2.12,1.06,-3.58],pose:'hold',gap:.03}]],lean:.12});
  kapda.visible=true;kapda.position.set(m[0],m[1]+.045+.10*(1-ss(u/.35)),m[2]);shot([[0,{on:[-2.10,1.16,-3.60],d:.74,fov:66,az:6,el:42,x:.5,y:.52}],[.75,{on:[-2.10,1.20,-3.60],d:.78,fov:66,az:6,el:34,x:.5,y:.54}],[1.4,{on:{mummy:1,didi:.9},face:.27,fov:70,az:4,el:-2,x:.5,y:.38}]],{hand:.6,dof:0}); },
 g2(u,D){ aangan_(u);BAL.visible=true;mahaul('aangan',{points:[[[-.6,4.9,-8.6],[.95,.74,.52],3.6]]});put('padosan',{x:-1.0,z:-10.4,y:3.0,ry:PI,look:[[0,[-1.0,2,-5]],[.3,[-2.2,1.2,-3.6]]],face:'hansi',L:{to:[-.72,4.02,-10.13],pose:'grip',gap:.03},R:[[0,'hang'],[.1,'wave']],lean:.12});
  shot([[0,{on:'padosan',face:.25,fov:74,az:176,el:-26,x:.50,y:.38,roll:-4}],[D,{on:'padosan',face:.29,fov:72,az:172,el:-24,x:.50,y:.38,roll:-2}]],{hand:.7,dof:0}); },
 gt(u,D){ aangan_(u);dhona(u,{ry:-2.1});put('mummy',{x:-1.55,z:-3.45,ry:1.9,look:[[0,'didi'],[.35,[-1.0,4.2,-9.5]]],face:[[0,MITHA],[.5,JAM]],L:'hips',R:'hang'});
  shot([[0,{on:{didi:1,mummy:.8},face:.135,fov:80,az:14,el:52,x:.5,y:.40,roll:-7}],[D,{on:{didi:1,mummy:.7},face:.165,fov:78,az:6,el:44,x:.5,y:.40,roll:-3}]],{hand:.6,dof:0}); },
 g3(u,D){ aangan_(u);dhona(9,{look:'mummy',face:NAM});const e=at('g3','line:u10');put('mummy',{x:-1.62,z:-4.15,ry:-.30,look:[[0,[-1.0,3.9,-9.5]],[1.3,[-1.9,1.0,-5.4]],[2.2,'didi']],face:[[0,JAM],[1.5,{sad:.35,brow:.5,browA:-.5,lid:.2}]],L:[[0,'hang'],[.2,'explain'],[1.4,'chest']],R:'hang'});
  shot([[0,{on:{mummy:1},face:.30,fov:70,az:12,el:-4,x:.62,y:.39}],[D,{on:{mummy:1},face:.37,fov:66,az:8,el:-5,x:.62,y:.41}]],{hand:.5,dof:0}); },
// ===================== 8. the tag =====================
 t1(u,D){ aangan_(u);const t=inA(.17,.72,-2.36),w=u<1.0?[t[0]-.34+.16*Math.sin(u*9),t[1]+.10,t[2]-.02]:t;dhona(u,{R:[[0,{to:w,pose:'grip',gap:.05}],[1.4,{to:[t[0]-.02,1.16,t[2]-.20],pose:'grip',gap:.04},.5]],look:[[0,inA(-.1,.8,-2.3)],[1.15,t],[1.6,[t[0],1.14,t[2]-.2]]],face:[[0,NAM],[1.3,'shak'],[1.9,'shock']],lean:.16,poke:.03});mutthi(kapda,'didi',1,[0,-.05,-.10]);kapda.visible=u<1.35;if(u>=1.35){mutthi(TS,'didi',1,[0,-.03,-.13]);TS.rotation.set(0,PI/2,.2);}
  shot([[0,{on:[-2.36,1.08,-3.28],d:1.75,fov:74,az:108,el:3,x:.5,y:.46,roll:3}],[1.1,{on:[-2.36,1.04,-3.24],d:1.60,fov:74,az:110,el:3,x:.5,y:.46,roll:2}],[D,{on:[-2.40,1.14,-3.22],d:1.25,fov:70,az:114,el:4,x:.5,y:.48,roll:0}]],{hand:.7,dof:0}); },
 t2(u,D){ aangan_(u,{tag:0});const DD={x:-2.3,z:-3.75,ry:PI,look:[-2.3,1.1,-3.4],L:'hang',R:'hang'};put('didi',DD);pov('didi',{look:[-2.3,1.10,-3.18],fov:60,fwd:.24,roll:-3,hand:.7,dof:0});FRY=PI;const c=onLens(.50,.44,.52);TB.visible=true;TB.scale.setScalar(1.3);TB.position.set(...c);TB.quaternion.copy(cam.quaternion);TB.rotateZ(.06*Math.sin(u*2));
  const k=ss((u-.15)/.75);TBK.position.set(-.085+.24*k,-.02*k,0);TBK.scale.setScalar(1+.15*k);const th=V(-.10+.24*k,-.06-.20*ss((u-.85)/.3),.02).applyQuaternion(cam.quaternion).add(V(...c));
  put('didi',{...DD,L:{to:onLens(.12,.72,.50),pose:'hold',gap:.02,fwd:frame_(.5,.8,-.2),up:frame_(0,0,-1)},R:{to:th.toArray(),pose:'point',gap:.05,fwd:frame_(-.35,.85,-.25),up:frame_(0,.1,1)}}); },
 tm(u,D){ aangan_(u,{tag:0});const h=[-2.02,1.22,-4.16];put('didi',{x:-2.15,z:-3.80,ry:.10,look:[[0,h],[.35,[-1.5,1.5,-5.2]]],face:[[0,'shak'],[.5,NAM]],R:{to:[h[0]+.045,h[1]-.025,h[2]+.015],pose:'clutch',gap:.02,fwd:[-.75,.45,-.45],up:[.35,.1,1]},L:{to:[h[0]-.145,h[1]-.025,h[2]+.015],pose:'clutch',gap:.02,fwd:[.75,.45,-.45],up:[-.35,.1,1]}});TS.visible=true;TS.position.set(h[0]-.05,h[1]+.055,h[2]-.03);TS.rotation.set(0,.05,.06);put('mummy',{x:-1.45,z:-3.05,ry:.35,look:'didi',face:'shock',L:'hang',R:'chest'});
  shot([[0,{on:'didi',face:.31,fov:68,az:4,el:-3,x:.56,y:.37}],[D,{on:'didi',face:.36,fov:66,az:2,el:-4,x:.57,y:.38}]],{hand:.5,dof:0}); },
 t3(u,D){ aangan_(u,{tag:0});A.door.rotation.y=-1.1;put('beta',{x:.80,z:1.45,ry:.15,y:.02,look:[[0,[-2.0,1.2,-4]],[1.5,[.4,.5,.9]]],face:[[0,'shock'],[1.1,CRY]],L:[[0,'hang'],[.9,'head']],R:[[0,'hang'],[1.25,'head']],drop:.14*ss((u-1.2)/.8),curl:.10});
  shot([[0,{on:'beta',face:.25,fov:72,az:-10,el:-6,x:.50,y:.38,roll:-4}],[D,{on:'beta',face:.41,fov:64,az:-4,el:-7,x:.50,y:.42,roll:2}]],{hand:.8,dof:0}); },
 t4(u,D){ aangan_(u,{tag:0});mahaul('aangan',{points:[[[-.9,2.1,-3.8],[.75,.55,.38],3.4]]});put('cakewala',{walk:{pts:[[.35,-7.2],[.15,-5.9],[-.25,-4.7]],t0:-.9,t1:.95,h1:PI-.30},look:[-1.9,1.4,-3.2],face:{...NAM,tear:0,sweat:1,open:.1},L:'carry',R:'carry',curl:.10});pakad(DB,'cakewala',.06);
  shot([[0,{on:'cakewala',face:.22,fov:74,az:-168,el:-4,x:.50,y:.37}],[D,{on:'cakewala',face:.32,fov:70,az:-162,el:-4,x:.50,y:.38}]],{hand:.9,dof:0}); },
 t5(u,D){ aangan_(u,{tag:0});put('didi',{x:-2.05,z:-3.75,ry:.15,look:[[0,[-.4,1.5,-4.9]],[.9,[-1.95,1.0,-4.3]],[1.5,[-.4,1.5,-4.9]]],face:[[0,'shock'],[.8,CRY]],R:{to:[-1.99,1.16,-4.02],pose:'hold',gap:.03},L:[[0,'hang'],[.7,'mouth']]});TS.visible=true;TS.position.set(-2.03,1.17,-4.09);TS.rotation.set(0,.1,-.12);
  shot([[0,{on:'didi',face:.34,fov:66,az:14,el:-5,x:.50,y:.39,roll:3}],[D,{on:'didi',face:.52,fov:58,az:8,el:-5,x:.50,y:.45,roll:-3}]],{hand:.5,dof:0}); },
 t6(u,D){ aangan_(u,{tag:0});put('mummy',{x:-1.35,z:-3.2,ry:-.15,look:[[0,[-.4,1.5,-4.9]],[.5,[-1.3,1.0,-3.7]]],face:[[0,'shock'],[.6,CRY]],L:[[0,'hang'],[.2,'mouth']],R:{to:[-1.18,1.08,-3.56],pose:'open',gap:.03,up:[0,1,0]},drop:.10*ss(u)});KEY.visible=true;KEY.position.set(-1.20,1.165,-3.56);KEY.rotation.set(PI/2,0,.5);
  put('beta',{x:-.35,z:-1.6,ry:.2,look:[-.4,.4,-3],face:CRY,L:'head',R:'head'});shot([[0,{on:{mummy:1},face:.30,fov:72,az:-8,el:8,x:.44,y:.36,roll:-5}],[D,{on:{mummy:1},face:.34,fov:70,az:-4,el:10,x:.44,y:.37,roll:-2}]],{hand:.8,dof:0}); },
// ===================== 9. hospital =====================
 b1(u,D){ jagah(N,'aspataal',{},0);put('didi',{walk:{pts:[[.35,9.5],[.15,6],[-.15,2],[-.2,-3]],t0:-.2,t1:D+.7,run:1},look:[-.3,1.45,-8],face:CRY,L:'hang',R:'hang'});put('nurse',{walk:{pts:[[1.05,-1],[1.1,4.5]],t0:0,t1:3},look:'didi'});
  shot([[0,{on:'didi',face:.17,fov:80,az:-6,el:-12,x:.50,y:.34,roll:-3}],[D,{on:'didi',face:.27,fov:80,az:6,el:-14,x:.50,y:.35,roll:4}]],{hand:2.0,dof:0,push:0}); },
 b2(u,D){ ward_();papa_(u,{face:[[0,{lid:.5,sad:.3}],[.6,{sad:-.55,brow:.5,browA:-.9,lid:.18,tear:.4}]],look:[[0,[.9,1.4,0]],[.5,'didi']]});put('didi',{x:.10,z:.98,ry:-PI/2-.55,sit:.46,look:PM,face:CRY,R:{to:[.66,.96,1.12],pose:'hold',gap:.03},L:{to:[.70,.90,1.00],pose:'hold',gap:.03},lean:.16});TS.visible=true;TS.position.set(.62,.98,1.00);TS.rotation.set(-.9,0,.3);put('mummy',{x:-.95,z:-.55,ry:-2.2,look:[.9,1.0,1.8],face:'chinta',L:'chest',R:'hang'});
  shot([[0,{on:PM,d:1.60,fov:68,az:-6,el:6,x:.44,y:.38,roll:-4}],[D,{on:PM,d:1.02,fov:62,az:-2,el:2,x:.50,y:.42,roll:0}]],{hand:.5,dof:0}); },
 q1(u,D){ ward_();papa_(u,{look:[.3,1.5,-.8]});sab(u,{c:{look:[[0,[.35,1.0,-1.2]],[.9,[.9,1.0,1.8]],[1.7,'mummy']],L:{to:[.28,1.16,-.50],pose:'hold',gap:.03},R:[[0,{to:[.36,1.25,-.49],pose:'point',gap:.01,fwd:[-.35,-.55,.45]}],[.9,{to:[.33,1.215,-.51],pose:'point',gap:.01,fwd:[-.35,-.55,.45]},.3],[1.6,{to:[.16,1.24,-.34],pose:'open',gap:.03,fwd:[-.45,.35,.85],up:[.2,1,-.2]},.35]]}});DI.visible=true;DI.position.set(.33,1.17,-.50);DI.rotation.set(-.6,.3,0);
  shot([[0,{on:'police',face:.24,fov:76,az:160,el:-12,x:.55,y:.34,roll:3}],[D,{on:'police',face:.31,fov:72,az:168,el:-12,x:.55,y:.36,roll:1}]],{hand:.6,dof:0}); },
 q2(u,D){ ward_();papa_(u);sab(u,{d:{look:[[0,'police'],[1.4,[-.2,1.3,-1.3]]],face:NAM},m:{lean:.16,look:'didi',face:MITHA,L:'hang',R:{to:'didi.shL',pose:'hold',gap:.05}}});
  shot([[0,{on:{didi:1,mummy:.8},face:.30,fov:66,az:8,el:-3,x:.50,y:.39}],[D,{on:{didi:1,mummy:.7},face:.37,fov:62,az:4,el:-3,x:.50,y:.41}]],{hand:.5,dof:0}); },
 q3(u,D){ ward_();papa_(u);sab(u,{d:{look:[[0,[-.2,1.2,-1.3]],[.85,'mummy'],[2.1,'police']],face:[[0,NAM],[.8,{sad:.25,brow:.3,browA:-.6,tear:.8,lid:.08}],[2.2,{sad:.15,brow:-.1,browA:.3,tear:.8}]],R:[[0,'hang'],[.35,{to:'didi.shL',pose:'hold',gap:.07},.35],[1.0,'hang',.6]]},m:{look:'didi',face:[[0,MITHA],[1.3,'shock']],L:'hang',R:[[0,{to:'didi.shL',pose:'hold',gap:.05}],[.75,'hang',.4]],lean:lerp(.14,0,ss((u-.7)/.6))}});
  shot([[0,{on:{didi:1,mummy:.45},face:.33,fov:64,az:4,el:-3,x:.50,y:.40}],[1.1,{on:{didi:1,mummy:.25},face:.37,fov:62,az:2,el:-4,x:.52,y:.42}],[D,{on:'didi',face:.47,fov:58,az:0,el:-5,x:.50,y:.45}]],{hand:.35,dof:0,push:0}); },
 q4(u,D){ ward_();papa_(u);const k=at('q4','line:m8')+1.5;sab(u,{d:{look:[[0,'police'],[k-.1,'mummy'],[k+.5,'police']],face:{sad:.2,brow:-.3,browA:.7,tear:.7},R:[[0,'hang'],[.15,{to:[-1.3,1.35,-.1],pose:'point',gap:.02},.4],[k-.35,'hang',.3]],L:[[0,'hang'],[k-.2,'explain']]},m:{look:[[0,'didi'],[k+.3,'police']],face:[[0,'shock'],[k+.5,CRY]],L:'hang',R:[[0,'chest'],[k+.4,'mouth']]},b:{face:[[0,NAM],[.7,CRY]],L:'hang',R:[[0,'hang'],[.9,'head']],look:[[0,'didi'],[.8,[-.9,.3,-.9]]]}});
  shot([[0,{on:{didi:1},face:.27,fov:74,az:28,el:-7,x:.42,y:.38,roll:3}],[k-.25,{on:{didi:1},face:.30,fov:72,az:24,el:-7,x:.42,y:.39,roll:2}],[k+.35,{on:{mummy:1,didi:.25},face:.33,fov:66,az:8,el:-4,x:.52,y:.41,roll:-2}],[D,{on:{mummy:1},face:.38,fov:64,az:4,el:-4,x:.52,y:.42,roll:-3}]],{hand:.6,dof:0}); },
 q5(u,D){ ward_();papa_(u,{face:{sad:.9,brow:.6,browA:-1.2,lid:.2,tear:.6},look:[.2,1.0,1.2]});put('beta',{x:.10,z:1.12,floor:.26,ry:-PI/2+.05,look:[[0,[.7,1.0,1.2]],[.7,PM],[2.7,[.7,.95,1.1]]],face:[[0,CRY],[2.3,{...CRY,lid:.5}]],L:{to:[.60,.845,1.14],pose:'clutch',gap:.02,fwd:[.80,-.10,-.55],up:[0,1,0]},R:{to:[.60,.870,1.00],pose:'clutch',gap:.02,fwd:[.80,-.10,.45],up:[0,1,0]},curl:.03});put('mummy',{x:-.75,z:.35,ry:-1.9,look:'beta',face:CRY,L:'mouth',R:'hang'});
  shot([[0,{on:[.26,1.16,1.04],d:1.25,fov:74,az:72,el:6,x:.46,y:.40,roll:-4}],[D,{on:[.28,1.14,1.03],d:.98,fov:70,az:62,el:4,x:.46,y:.42,roll:0}]],{hand:.5,dof:0}); },
 q6(u,D){ ward_();papa_(u,{face:[[0,{sad:1.0,brow:.4,browA:-1.0,lid:.12,tear:.8}],[.9,{sad:1.1,lid:.7,tear:1,brow:.3,browA:-1}]],look:[[0,[-.8,1.3,.2]],[.6,[1.7,1.05,.3],.5]]});put('beta',{x:.10,z:1.12,floor:.26,ry:-PI/2,look:PM,face:CRY,L:{to:[.56,.88,1.16],pose:'hold',gap:.02},R:'lap',curl:.05});
  shot([[0,{on:PM,d:1.06,fov:62,az:-16,el:-2,x:.50,y:.42}],[D,{on:PM,d:.90,fov:60,az:-8,el:-2,x:.50,y:.43}]],{hand:.4,dof:0}); },
 q7(u,D){ ward_();papa_(u);sab(u,{c:{look:'mummy',L:'hang',R:[[0,'hang'],[.1,{to:[-1.3,1.25,-1.0],pose:'open',gap:.03}]],face:'himmat'},m:{x:-.62,z:.42,look:'police',face:'shock',ry:-.95}},1);
  ots('mummy','police',{side:1,back:.46,out:.42,fov:62,x:.56,y:.37,roll:-2,hand:.5,dof:0}); },
 q8(u,D){ ward_();papa_(u);sab(u,{m:{x:-.62,z:.42,ry:-.5,look:'police',face:[[0,'shock'],[1.0,NAM]],R:[[0,'chest'],[.15,'me']],L:{to:[-.95,1.12,.12],pose:'grip',gap:.03}}},1);actor('mummy').give('L','chaabi');
  shot([[0,{on:'mummy',face:.33,fov:66,az:34,el:-5,x:.50,y:.40,roll:-3}],[D,{on:'mummy',face:.44,fov:60,az:30,el:-5,x:.50,y:.43,roll:-7}]],{hand:.7,dof:0}); },
 qk(u,D){ ward_();KEY.visible=true;KEY.scale.setScalar(1.35);const T0=.30,x=-.55,z=-.25;let y,r;if(u<T0){const e=u/T0;y=.9-.9*e*e+.012;r=e*5;}else{const w=u-T0,b=.12*Math.max(0,Math.sin(Math.min(1,w/.26)*PI));y=.012+b;r=5+1.3*Math.min(1,w/.3);}KEY.position.set(x+.12*Math.min(1,Math.max(0,u-T0)/.3),y,z);KEY.rotation.set(PI/2*Math.min(1,u/T0),0,r);
  put('mummy',{x:-.62,z:.42,ry:-.4,look:[-.5,0,-.2],face:'shock',L:'hang',R:'hang'});put('police',{x:.35,z:-.95,ry:2.6,look:[-.5,0,-.2],L:'hang',R:'hang'});
  shot([[0,{on:[x+.06,.06,z],d:.78,fov:72,az:20,el:14,x:.5,y:.60,roll:-6}],[D,{on:[x+.10,.03,z],d:.50,fov:66,az:12,el:22,x:.5,y:.58,roll:2}]],{hand:.5,dof:0,kick:[T0,.14,.25]}); },
// ===================== 10. the wish =====================
 f0(u,D){ ward_(1);papa_(u,{face:{sad:-.6,lid:.14},look:'cakewala'});put('cakewala',{walk:{pts:[[-1.5,-1.3],[-.6,-.7],[-.05,-.15]],t0:-.5,t1:1.2,h1:PI-.45},look:[[0,[.1,1.3,1.1]]],face:'hansi',L:'carry',R:'carry'});pakad(mini,'cakewala',.01);didi2(u,{look:'cakewala',lean:.02});
  shot([[0,{on:'cakewala',face:.21,fov:74,az:160,el:-2,x:.50,y:.36}],[D,{on:'cakewala',face:.27,fov:72,az:164,el:0,x:.50,y:.37}]],{hand:.8,dof:0}); },
 f1(u,D){ ward_(1);papa_(u,{face:{sad:-.6,brow:.4,browA:-.5,lid:.14},look:'nurse'});didi2(u,{look:'nurse'});put('nurse',{x:1.74,z:.95,ry:.45+PI,look:[[0,[1.58,1.75,1.62]],[.55,[.0,1.2,-.1]],[1.6,[1.58,1.75,1.62]]],face:{lid:.28,sad:.15},L:{to:[1.54,1.60,1.50],pose:'hold',gap:.03},R:{to:[1.60,1.44,1.46],pose:'hold',gap:.03}});put('cakewala',{x:-.05,z:-.15,ry:PI-.45,look:'nurse',face:JAM,L:'carry',R:'carry'});pakad(mini,'cakewala',.01);
  shot([[0,{on:'nurse',face:.28,fov:72,az:-62,el:-4,x:.46,y:.37}],[D,{on:'nurse',face:.33,fov:68,az:-56,el:-4,x:.46,y:.39}]],{hand:.5,dof:0}); },
 f2(u,D){ ward_(1);const w=[.56,1.02,1.02];papa_(u,{face:{sad:-1.0,brow:.4,browA:-.6,lid:.16,tear:.5},look:[[0,w],[1.0,'didi']],L:{to:[w[0]+.045,w[1]-.045,w[2]+.03],pose:'clutch',gap:.02,fwd:[-.75,.15,-.55],up:[0,-1,.1]},R:{to:[w[0]+.075+.012*Math.sin(u*7),w[1]+.045,w[2]+.01],pose:'clutch',gap:.02,fwd:[-.85,-.10,-.35],up:[.1,1,0]}});didi2(u,{R:{to:w,pose:'rest',gap:.0},face:{sad:-.5,brow:.6,browA:-1,tear:1,lid:.1}});RB.visible=true;RB.position.set(w[0]-.075,w[1]+.01,w[2]-.01);RB.rotation.set(0,.5,0);
  shot([[0,{on:w,d:.62,fov:62,az:-4,el:26,x:.5,y:.52,roll:-4}],[.8,{on:w,d:.60,fov:62,az:-2,el:24,x:.5,y:.52,roll:-3}],[1.7,{on:PM,d:1.10,fov:62,az:-14,el:0,x:.52,y:.41}],[D,{on:PM,d:.98,fov:60,az:-10,el:0,x:.52,y:.42}]],{hand:.4,dof:0}); },
 f3(u,D){ ward_(1);papa_(u,{face:{sad:-1.0,brow:.4,browA:-.7,lid:.14,tear:.6},look:'didi'});const b=.95;put('cakewala',{x:.10,z:.02,ry:PI-.6,look:'didi'});actor('cakewala').root.visible=false;
  didi2(u,{x:.30,z:1.02,ry:-.25,look:[[0,[.42,1.1,.5]],[1.4,[-.1,1.35,-.4]]],face:[[0,{sad:-.3,lid:.1,tear:.6,brow:.4,browA:-.8}],[.25,{lid:1,sad:-.2,tear:.7,brow:.3,browA:-.7}],[.75,{lid:1,round:1,open:.18,brow:.4,tear:.8}],[1.35,{sad:-1.3,open:.22,tear:1,brow:.5,browA:-1,lid:.25}]],lean:lerp(.05,.14,ss((u-.35)/.3)),L:'carry',R:'carry'},1);pakad(mini,'didi',.01);
  shot([[0,{on:{didi:1},face:.26,fov:72,az:-6,el:-10,x:.50,y:.34}],[D,{on:{didi:1},face:.285,fov:72,az:4,el:-7,x:.50,y:.31}]],{hand:.5,dof:0}); },
 // they leave; the key stays on the floor
 f4(u,D){ jagah(N,'aspataal',{},0);KEY.visible=true;KEY.scale.setScalar(1.25);KEY.position.set(.10,.016,1.50);KEY.rotation.set(PI/2,0,.7);const go=(id,x,d)=>put(id,{walk:{pts:[[x,.2-d],[x*.9,-2.2-d],[x*.7,-5.4]],t0:-.5,t1:D+2.4-d},look:id==='mummy'&&0?0:[x*.5,1.1,-9],L:'hang',R:'hang'});go('police',.55,.2);go('mummy',-.15,.0);go('beta',-.75,.35);
  shot([[0,{on:[.10,.03,1.45],d:.72,fov:72,az:180,el:13,x:.5,y:.76}],[D,{on:[.08,.03,1.45],d:1.35,fov:72,az:180,el:14,x:.5,y:.80}]],{hand:.3,dof:0,push:0}); },
 thumb(u){ aangan_(u,{tag:0});mahaul('aangan',{points:[[[-1.5,2.0,-5.4],[1.2,1.04,.86],5],[[.4,1.9,-3.4],[1.0,.18,.14],4.2]]});const c=[-1.30,0,-3.9];
  put('didi',{x:c[0]+.30,z:c[2],ry:.05,look:'cam',face:{...CRY,tear:1,brow:1.0,open:.25},L:'hang',R:{to:[c[0]+.24,1.06,c[2]-.34],pose:'hold',gap:.03},lean:.03});TS.visible=true;TS.scale.setScalar(1.7);TS.position.set(c[0]+.24,1.05,c[2]-.42);TS.rotation.set(0,0,.08);
  put('mummy',{x:c[0]-.33,z:c[2]+.05,ry:-.35,look:[c[0]+.36,1.5,c[2]-.45],face:{...RAGE},L:'hips',R:{to:[c[0]-.06,1.20,c[2]-.42],pose:'point',fwd:[1,.35,.10],up:[0,1,-.3]},lean:.10});
  put('beta',{x:c[0]-.03,z:c[2]+1.0,ry:0,look:[c[0],1.3,c[2]-2],face:'dar',L:'hang',R:'mouth'});
  shot([[0,{on:[c[0]+.02,1.30,c[2]],d:2.45,fov:44,az:0,el:-2,x:.5,y:.61,roll:3}]],{push:0,hand:0,dof:0}); },
};
// helper bodies used above
function light_(x,z,k=.8){ A.g.position.z=0;A.gate.visible=true;mahaul('aanganShaam',{points:[[[x+.3,2.1,z-1.0],[.55*k,.42*k,.30*k],3.4]]}); }
const LT=new THREE.Group();Z.g.add(LT);const LX=canvasTex(700,420);{const q=mesh(new THREE.PlaneGeometry(.26,.156),{c:'#fff',map:LX,...K});LT.add(mesh(rbox(.268,.164,.006,.004,1),{c:'#b9801f',...K},[0,0,-.005]),q,ribbon([[-.13,.02,-.004],[-.20,.05,.002],[-.28,.01,-.004],[-.40,.03,-.004]],.014),ribbon([[-.13,-.02,-.004],[-.19,-.06,.002],[-.30,-.09,-.004],[-.38,-.15,-.004]],.014));}
let LK=-1;function likhna(k){ k=Math.round(Math.max(0,Math.min(1,k))*40)/40;if(k===LK)return;LK=k;const x=LX.ctx,w=700,h=420;const g=x.createLinearGradient(0,0,w,h);g.addColorStop(0,'#f8d77c');g.addColorStop(.5,'#f0bf4a');g.addColorStop(1,'#dd9f2c');x.fillStyle=g;x.fillRect(0,0,w,h);x.strokeStyle='#a86f18';x.lineWidth=9;x.strokeRect(22,22,w-44,h-44);x.save();x.beginPath();x.rect(0,0,110+k*500,h);x.clip();x.fillStyle='#4a1420';x.font='700 250px Caveat';x.textAlign='center';x.textBaseline='middle';x.fillText('Meher',w/2+10,h/2-6);x.restore();LX.needsUpdate=true; }
function sadakSeen(u){ Z.crowd.visible=false;cake.visible=true;cake.position.set(1.0,0,-3.25);cake.rotation.y=.4;bits.forEach((m,i)=>{m.visible=true;m.position.set(.7+1.0*(hash(i)-.3),.015,-2.9-1.0*hash(i+9));}); }
function cam_floor(u,w){ shot([[0,{on:[.05,.95,-.3],d:3.3,fov:80,az:34,el:-8,x:.5,y:.46,roll:-5}],[.30,{on:[.05,.95,-.4],d:3.3,fov:80,az:36,el:-8,x:.5,y:.46,roll:-8}],[1.5,{on:[.25,.50,-2.2],d:2.9,fov:76,az:40,el:2,x:.5,y:.52,roll:4}]],{hand:1,kick:[.30,1.0,.5],dof:0,push:0}); }
function dukan(u){ jagah(Z,'bazaar',{points:[[[2.5,1.9,-3.4],[.5,.42,.3],2.6]]},0);for(const c of[Z.crowd])c.visible=true;put('papa',{x:2.02,z:-2.86,ry:-PI/2-.35,look:[[0,[2.5,1.2,-3.0]],[.35,'cakewala'],[2.55,[2.5,1.05,-3.1]]],face:[[0,MITHA],[2.5,{sad:.55,brow:.5,browA:-1.0,lid:.14}]],L:'carry',R:'carry'});pakad(dabba,'papa',.085);dabba.userData.tag.visible=true;
 put('cakewala',{x:3.12,z:-3.62,ry:PI/2+.62,look:[[0,'papa'],[1.9,[2.5,1.1,-3.1]]],face:'hansi',R:[[0,'hang'],[.2,'up'],[1.2,'explain'],[2.3,'hang']],L:'hips'}); }
let FRY=0;const frame_=(r,u,b)=>V(r,u,b).applyQuaternion(cam.quaternion).applyAxisAngle(V(0,1,0),-FRY).toArray();       // direction on the screen: right, up, towards us
function ghar_(o={}){ jagah(H,'baithak',o,0);H.door.rotation.y=0;M.chairs.forEach(c=>c.visible=true);M.chairs[3].visible=false; }
const kursi=(id,i,o)=>put(id,{...M.at(i),sit:.46,...o});
const roti_=[-.26,.80,.55];
function khana_(u,m={},b={}){ kursi('beta',0,{look:[.35,.8,.3],face:{...CRY,tear:.6},L:'lap',R:'lap',curl:.22,...b});kursi('mummy',1,{L:'lap',R:'lap',face:MITHA,...m});if(!actor('didi').put||1)didi_(u,{}); }
function didi_(u,o){ put('didi',{x:-1.22,z:-.42,ry:-PI/2-.35,look:'mummy',face:NAM,L:'hang',R:'hang',...o}); }
let SN='';function screenNo(u){ const n=u>=9?'108':u<.15?'1':u<.42?'10':'108';if(n!==SN||1){SN=n;drawScreen('dial',{num:n,time:'9:31'});} }
// a phone that lies somewhere (same screen)
const PHM=new THREE.Group();PHM.matrixAutoUpdate=false;KSC.add(PHM);const PH=new THREE.Group();H.g.add(PH);PH.add(mesh(rbox(.088,.176,.013,.012,3),{c:'#2b3350'}));{const p=mesh(new THREE.PlaneGeometry(.078,.160),{c:'#fff',map:KITSCREEN.tex,em:1},[0,0,.0072]);PH.add(p);}
const BAL=new THREE.Group();A.g.add(BAL);{BAL.position.set(-1.0,3.0,-9.55);BAL.add(mesh(rbox(2.6,.14,1.1,.02,2),{c:'#d8a86a',...K},[0,-.07,.1]),mesh(rbox(2.6,.06,.07,.02,2),{c:'#3a2f4a',...K},[0,1.02,.55]),mesh(rbox(1.0,2.0,.06,.02,2),{c:'#ffcf7a',...K,em:.8},[-.1,1.0,-.62]),mesh(rbox(3.2,3.4,.10,.02,2),{c:'#8a5a86',...K},[0,1.4,-.72]));for(let i=0;i<14;i++)BAL.add(cyl(V(-1.24+i*.19,0,.55),V(-1.24+i*.19,1.0,.55),.013,{c:'#3a2f4a',...K}));for(let i=0;i<3;i++)BAL.add(mesh(rbox(.40,.55,.02,.01,2),{c:['#4aa3d8','#f0b93a','#e0608a'][i],...K},[.55+i*.42-.5*(i===0),1.75,-.45]));}
function aangan_(u,o={}){ jagah(A,'aangan',{points:[[[-1.6,2.3,-4.6],[.50,.40,.30],3.6]]});kar(-2.55,-.55,0,{hit:1,u:u*.35,w:.06,on:0,tag:o.tag});BAL.visible=false;A.g.position.z=-.85;A.gate.visible=false;A.door.rotation.y=0; }
function dhona(u,o={}){ const w=inC(-.18+.20*Math.sin(u*6),1.0,-2.16).toArray();put('didi',{x:-2.45,z:-3.62,ry:PI,look:[[0,w],[.35,[-1.0,4.2,-9.5]]],face:[[0,NAM],[.5,'shock']],R:{to:w,pose:'grip',gap:.05,up:[0,1,0]},L:'hang',lean:.12,...o});mutthi(kapda,'didi',1,[0,-.05,-.08]); }
// big tag for the insert, and the small one she carries afterwards
const TB=mkTag(1.55);KSC.add(TB);const TBK=kreem(new THREE.Group(),[[0,.012,.010,.046],[.035,-.018,.010,.036],[-.045,-.006,.010,.036],[.062,.026,.014,.024,LAL]]);TB.add(TBK);TB.add(ribbon([[-.115,.03,-.004],[-.17,.06,0],[-.24,.03,0],[-.33,.07,0]],.016),ribbon([[-.115,-.03,-.004],[-.17,-.07,0],[-.25,-.10,0],[-.30,-.18,0]],.016));
const TS=new THREE.Group();{const t=mkTag(.95);t.rotation.y=PI;TS.add(t);TS.add(ribbon([[.07,.01,0],[.11,-.05,-.01],[.10,-.14,0],[.13,-.22,0]],.013));S_(TS);}
const KEY=chaabi();S_(KEY);KEY.children.forEach(m=>m.material.uniforms&&0);
const RB=new THREE.Group();{const q=mesh(new THREE.TorusGeometry(.040,.012,8,24),{c:GOLD,...K});q.scale.set(1,1,1.1);q.rotation.y=PI/2;RB.add(q);for(const s of[-1,1]){const b=mesh(new THREE.TorusGeometry(.020,.007,8,16),{c:GOLD,...K},[0,.052,s*.024]);b.rotation.y=PI/2;b.scale.set(1.2,.7,1);RB.add(b);}RB.add(ribbon([[0,.045,0],[.01,.01,-.045],[.0,-.05,-.055]],.010));S_(RB);}
function wrist(m,id,i){ const h=actor(id).P.arms[i].h.g;h.updateWorldMatrix(true,false);h.matrixWorld.decompose(m.position,m.quaternion,new THREE.Vector3());m.position.copy(h.localToWorld(V(0,.01,.035)));m.rotateY(PI/2); }
const DB=mkDabba();KSC.add(DB);DB.scale.set(1,.62,1);DB.rotation.z=.1;DB.children.filter(c=>c!==DB.userData.tag).slice(2).forEach(c=>c.visible=false);DB.userData.tag.visible=false;kreem(DB,[[.08,.03,-.185,.05],[-.09,-.02,-.18,.04,LAL],[.12,.10,-.10,.05]]);
const DI=mesh(rbox(.17,.02,.24,.006,2),{c:'#2c4f8a',...K});S_(DI);DI.add(mesh(rbox(.155,.022,.225,.004,1),{c:'#f6f0e0',...K},[0,.004,0]));
function S_(m){ EX.push(m);KSC.add(m); }
// Papa in bed: half sitting, plaster on the leg, bandage
const PM=[.90,1.50,1.60];
const PW=.153,PD=.150,patti=new THREE.Group();{const t=mesh(new THREE.CylinderGeometry(.80,1,1,56,1,true),{c:'#f6f1e6',...K});t.scale.set(PW,.042,PD);patti.add(t);const q=mesh(new THREE.SphereGeometry(1,16,10),{c:'#c3182a',...K},[.070,0,-PD*.80]);q.scale.set(.022,.014,.010);patti.add(q);patti.position.set(0,.116,.002);patti.rotation.x=.05;actor('papa').P.head.add(patti);}
function ward_(n){ jagah(W,'ward',{},0);W.blanket.visible=false;W.cover.visible=true;patti.visible=true;W.door.rotation.y=0; }
const PLS=new THREE.Group();W.g.add(PLS);PLS.add(cyl(V(1.06,.80,1.12),V(1.10,.80,.36),.085,{c:'#fbf8ef',...K},.068),mesh(rbox(.13,.24,.11,.05,4),{c:'#fbf8ef',...K},[1.10,.87,.31]),mesh(rbox(.10,.07,.05,.02,3),{c:'#c9793c',...K},[1.10,.98,.285]));for(let i=0;i<5;i++)PLS.add(cyl(V(1.066+i*.008,.80,1.02-i*.14),V(1.067+i*.008,.80,1.005-i*.14),.0885-i*.0035,{c:'#d9d6ca',...K}));
function papa_(u,o={}){ W.cover.position.set(.90,.60,1.34);W.cover.scale.set(1,.82,.80);PLS.visible=true;put('papa',{x:.90,z:1.46,y:.06,sit:.60,ry:0,L:'lap',R:'lap',lean:-.13,auto:0,face:{sad:.6,brow:.4,browA:-.8,lid:.16},...o});const a=actor('papa');a.L.forEach(l=>{l.f.visible=false;l.t.g&&0;});PL(a,false); }
const PL=(a,v)=>{a.root.children.forEach(c=>{if(a.L.some(l=>l.t.g===c.geometry))c.visible=v;});};
// the circle round the bed: c constable, d Meher, m Mummy, b Kabir, k cake man
function sab(u,o={},near){ put('police',{x:.42,z:-.92,ry:PI+.45,look:'didi',face:{lid:.18},L:'hang',R:'hang',...o.c});put('didi',{x:-.20,z:.32,ry:-.18,look:'police',face:NAM,L:'hang',R:'hang',...o.d,...(near?{x:-.05,z:1.0,ry:-1.2,look:'mummy',L:'hang',R:'hang',face:{sad:.2,brow:.1,tear:.5}}:{})});put('mummy',{x:-.66,z:.62,ry:-.45,look:'didi',face:'chinta',L:'hang',R:'hang',...o.m});put('beta',{x:-1.38,z:.10,ry:-.95,look:'didi',face:CRY,L:'hang',R:'hang',...o.b});put('cakewala',{x:1.35,z:-1.35,ry:PI+.1,look:'didi',face:'chinta',L:'hang',R:'hang'}); }
function didi2(u,o={}){ put('didi',{x:.16,z:1.02,ry:-PI/2-.45,sit:.46,look:PM,face:{sad:-.4,brow:.5,browA:-.9,tear:.6},L:'lap',R:'lap',lean:.10,...o}); }
start(SHOTS);
