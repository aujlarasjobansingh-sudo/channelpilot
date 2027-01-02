// Desi Kahani 3D engine - made by Kirdaar Lab
import {THREE,V,U,clamp,lerp,ss,key,hash,mat,mesh,halo,rbox,Tube,bend,ik,cyl,catmull,canvasTex,newId} from './core.js';
import {drawFace2} from './face2.js';
import {drawFace3,E3,eyeH,paintTorso} from './face3.js';
const UPV=V(0,1,0);
export function group(...c){const g=new THREE.Group();c.forEach(x=>x&&g.add(x));return g;}
const T=(pts,rad,o,ns=12,flat=1,up)=>mesh(new Tube(pts.length,ns).set(pts,rad,flat,up).g,o);
const add=(g,geo,o,p,r)=>{const m=mesh(geo,o,p);if(r)m.rotation.set(...r);g.add(m);return m;};
// ---------------- hands -----------------
const POSES={ hold:{c:[.16,.26,.22],sp:.05,th:[.28,.50]}, grip:{c:[1.0,1.25,.9],sp:.0,th:[.9,.6]}, rest:{c:[.35,.45,.3],sp:.06,th:[.35,.2]}, open:{c:[.08,.15,.12],sp:.12,th:[.14,.06]}, clutch:{c:[.75,.8,.5],sp:.05,th:[.6,.3]}, mobile:{c:[.0,.10,1.35],sp:.02,th:[.10,.10]}, point:{c:[1.35,1.5,1.0],sp:.0,th:[1.2,.7],idx:[.02,.05,.03]} };
export class Hand{ constructor(side,skin,s=1,v3=0){ this.side=side;this.v3=v3; const g=this.g=new THREE.Group(); this.s=s; g.scale.setScalar(s); const base=newId(); this.f=[]; 
   const palm=mesh(v3?rbox(.088,.044,.096,.021,4):rbox(.082,.034,.092,.016,4),{c:skin,id:base},[0,0,-.046]); g.add(palm); this.palm=palm;
   for(let i=0;i<5;i++){const t=new Tube(8,10);this.f.push(t);g.add(mesh(t.g,{c:skin,id:U.uPrem.value>.5&&!v3?base:base+1+i}));} this.pose('rest'); }
  mix(a,b,k){const A=POSES[a],B=POSES[b];const m=(x,y)=>x.map((v,i)=>lerp(v,y[i],k));this.build({c:m(A.c,B.c),sp:lerp(A.sp,B.sp,k),th:m(A.th,B.th),idx:m(A.idx||A.c,B.idx||B.c)});}
  pose(n){this.build(POSES[n]);}
  build(P){ const s=this.side; for(let i=0;i<4;i++){ const c=(i===0&&P.idx)?P.idx:P.c, L=[.040,.044,.041,.032][i],x=s*(-.030+i*.0205),sp=s*(-1.5+i)*P.sp; const p=[V(x,.002,-.078)]; let a=0,cur=p[0].clone(); 
      for(let j=0;j<3;j++){a+=c[j]*(1+i*.04);const l=L*[1.05,.78,.62][j];cur=cur.clone().add(V(Math.sin(sp)*Math.cos(a)*l,-Math.sin(a)*l,-Math.cos(a)*Math.cos(sp)*l));p.push(cur);} 
      const q=[];for(let k=0;k<8;k++)q.push(V(...catmull(p.map(v=>[v.x,v.y,v.z]),k/7))); this.f[i].set(q,[.0118,.0122,.0118,.0114,.0112,.0108,.0102,.0085].map(r=>r*(i===3?.86:1)*(this.v3?1.13:1)),1,V(1,0,.01)); }
    const [t1,t2]=P.th; const b=V(-s*.032,-.004,-.02), d=V(-s*Math.cos(t1)*.8,-Math.sin(t1)*.75,-.62).normalize(); const m=b.clone().addScaledVector(d,.042); const d2=V(d.x*Math.cos(t2)+s*Math.sin(t2)*.6,d.y-.2*t2,d.z-.35).normalize(); const e=m.clone().addScaledVector(d2,.036); const q=bend(b,m,e,8,.4); this.f[4].set(q,[.0155,.0150,.0140,.0135,.0132,.0128,.0118,.0095].map(r=>r*(this.v3?1.18:1))); }
  place(pos,fwd,up){ const z=fwd.clone().normalize().negate(); const x=new THREE.Vector3().crossVectors(up,z).normalize(); const y=new THREE.Vector3().crossVectors(z,x); this.g.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,y,z)); this.g.position.copy(pos); } }
// ---------------- face -----------------
export function drawFace(x,w,h,f,S){ // canvas maps .30m x .36m
  x.clearRect(0,0,w,h); const k=w/.30, X=m=>w/2+m*k, Y=m=>h/2-m*k; const f0={gx:0,gy:0,lid:0,brow:0,browA:0,open:0,wide:1,round:0,sweat:0,squint:0,...f};
  const ey=S.ey??.012,ex=S.ex||.050,R=S.eyeR||.0325,LO=S.low||0; x.lineCap='round';x.lineJoin='round';
  // cheeks
  for(const s of[-1,1]){const g=x.createRadialGradient(X(s*.070),Y(-.050),0,X(s*.070),Y(-.050),.030*k);g.addColorStop(0,S.cheek);g.addColorStop(1,S.cheek.replace(/[\d.]+\)$/,'0)'));x.fillStyle=g;x.fillRect(X(s*.070)-.03*k,Y(-.020),.06*k,.06*k);}
  if(S.stubble){x.save();x.filter='blur(12px)';x.fillStyle=S.stubble;x.beginPath();x.moveTo(X(-.10),Y(-.045-LO));x.quadraticCurveTo(X(-.05),Y(-.062-LO),X(-.036),Y(-.052-LO));x.quadraticCurveTo(X(0),Y(-.036-LO),X(.036),Y(-.052-LO));x.quadraticCurveTo(X(.05),Y(-.062-LO),X(.10),Y(-.045-LO));x.lineTo(X(.11),Y(-.2-LO));x.lineTo(X(-.11),Y(-.2-LO));x.fill();x.restore();}
  if(S.beard){x.fillStyle=S.beard;x.beginPath();x.moveTo(X(-.150),Y(-.010));x.quadraticCurveTo(X(-.112),Y(-.052-LO),X(-.060),Y(-.060-LO));x.quadraticCurveTo(X(0),Y(-.050-LO),X(.060),Y(-.060-LO));x.quadraticCurveTo(X(.112),Y(-.052-LO),X(.150),Y(-.010));x.lineTo(X(.150),Y(-.2));x.lineTo(X(-.150),Y(-.2));x.fill();x.fillStyle=S.lid;x.beginPath();x.ellipse(X(0),Y(-.080-LO),.036*k,.017*k,0,0,7);x.fill();}
  for(const s of[-1,1]){ const cx=X(s*ex),cy=Y(ey),r=R*k,ry=r*1.06; const top=lerp(-1.0,.72,clamp(f0.lid)),bot=lerp(1,.45,f0.squint);
    // soft socket shading so the eye sits in the face
    {const g=x.createRadialGradient(cx,cy,r*.9,cx,cy,r*1.42);g.addColorStop(0,'rgba(74,26,14,.34)');g.addColorStop(1,'rgba(74,26,14,0)');x.fillStyle=g;x.beginPath();x.arc(cx,cy,r*1.42,0,7);x.fill();}
    if(f0.lid>.9){x.fillStyle=S.lid;x.beginPath();x.ellipse(cx,cy,r,ry,0,0,7);x.fill();x.strokeStyle='#140c10';x.lineWidth=.0062*k;x.beginPath();x.arc(cx,cy-.010*k,r*.90,.14*Math.PI,.86*Math.PI);x.stroke();x.strokeStyle='rgba(90,36,20,.45)';x.lineWidth=.0022*k;x.beginPath();x.arc(cx,cy+r*.1,r*.95,1.2*Math.PI,1.8*Math.PI);x.stroke();}
    else{ x.save();x.beginPath();x.ellipse(cx,cy,r,ry,0,0,7);x.clip();
      // eyeball: bright centre, warm shaded rim
      let g=x.createRadialGradient(cx-r*.12,cy+r*.05,r*.30,cx,cy,r*1.06);g.addColorStop(0,'#ffffff');g.addColorStop(.62,'#fbf6f1');g.addColorStop(1,'#d9c8c0');x.fillStyle=g;x.fillRect(cx-r,cy-ry,2*r,2*ry);
      // iris: dark limbal ring, brown body, light crescent opposite the highlight, fine fibres
      const ix=cx+f0.gx*r*.40,iy=cy-f0.gy*r*.40; const ir=r*(S.iris||.555)*(f0.small?.90:1);
      g=x.createRadialGradient(ix,iy,ir*.70,ix,iy,ir*1.14);g.addColorStop(0,'rgba(50,22,16,.55)');g.addColorStop(1,'rgba(50,22,16,0)');x.fillStyle=g;x.beginPath();x.arc(ix,iy,ir*1.14,0,7);x.fill();
      x.save();x.beginPath();x.arc(ix,iy,ir,0,7);x.clip(); g=x.createRadialGradient(ix,iy,ir*.25,ix,iy,ir);g.addColorStop(0,S.ic[1]);g.addColorStop(.52,S.ic[0]);g.addColorStop(.80,S.ic[0]);g.addColorStop(1,'#1a0c08');x.fillStyle=g;x.fillRect(ix-ir,iy-ir,2*ir,2*ir);
      for(let i=0;i<44;i++){const a=i/44*Math.PI*2+hash(i)*.09,q=.80+.13*hash(i+50);x.strokeStyle=i%2?'rgba(226,150,88,.26)':'rgba(24,10,6,.24)';x.lineWidth=ir*.030;x.beginPath();x.moveTo(ix+Math.cos(a)*ir*.46,iy+Math.sin(a)*ir*.46);x.lineTo(ix+Math.cos(a)*ir*q,iy+Math.sin(a)*ir*q);x.stroke();}
      g=x.createRadialGradient(ix+ir*.30,iy+ir*.46,0,ix+ir*.30,iy+ir*.46,ir*.78);g.addColorStop(0,'rgba(214,132,74,.36)');g.addColorStop(1,'rgba(232,152,88,0)');x.fillStyle=g;x.fillRect(ix-ir,iy-ir,2*ir,2*ir);
      g=x.createLinearGradient(0,iy-ir,0,iy+ir*.2);g.addColorStop(0,'rgba(12,5,4,.55)');g.addColorStop(1,'rgba(12,5,4,0)');x.fillStyle=g;x.fillRect(ix-ir,iy-ir,2*ir,1.2*ir);x.restore();
      x.fillStyle='#080404';x.beginPath();x.arc(ix,iy,ir*(f0.small?.42:.48),0,7);x.fill();
      // catch lights
      x.fillStyle='#fff';x.beginPath();x.ellipse(ix-ir*.33,iy-ir*.38,ir*.27,ir*.30,-.5,0,7);x.fill();x.fillStyle='rgba(255,255,255,.88)';x.beginPath();x.arc(ix+ir*.36,iy+ir*.36,ir*.115,0,7);x.fill();
      // shadow of the upper lid on the eyeball
      g=x.createLinearGradient(0,cy-ry,0,cy-ry*.28);g.addColorStop(0,'rgba(70,34,40,.42)');g.addColorStop(1,'rgba(70,34,40,0)');x.fillStyle=g;x.fillRect(cx-r,cy-ry,2*r,ry*.75);
      x.fillStyle=S.lid;const ly=cy+top*ry;x.beginPath();x.moveTo(cx-r*1.1,cy-ry*1.2);x.lineTo(cx+r*1.1,cy-ry*1.2);const tilt=-f0.browA*s*r*.30*(f0.lid>.12?1:0);x.lineTo(cx+r*1.1,ly+tilt);x.quadraticCurveTo(cx,ly-r*.10,cx-r*1.1,ly-tilt);x.fill();if(f0.lid>.05){x.strokeStyle='#140c10';x.lineWidth=.005*k;x.beginPath();x.moveTo(cx+r*1.1,ly+tilt);x.quadraticCurveTo(cx,ly-r*.10,cx-r*1.1,ly-tilt);x.stroke();}
      if(f0.squint>0){x.fillStyle=S.lid;x.fillRect(cx-r,cy+bot*ry,2*r,ry);} x.restore();
      // lids: thin soft lower rim, thick tapering upper lash line, crease above
      x.strokeStyle='rgba(58,24,18,.85)';x.lineWidth=.0019*k;x.beginPath();x.ellipse(cx,cy,r,ry,0,0,7);x.stroke();
      x.fillStyle='#120a0d';x.beginPath();x.ellipse(cx,cy,r*1.015,ry*1.015,0,Math.PI*1.03,Math.PI*1.97);x.ellipse(cx,cy+ry*.085,r*1.0,ry*1.0,0,Math.PI*1.97,Math.PI*1.03,true);x.closePath();x.fill();
      x.strokeStyle='rgba(96,38,20,.50)';x.lineWidth=.0022*k;x.beginPath();x.ellipse(cx,cy-ry*.02,r*1.13,ry*1.15,0,Math.PI*1.20,Math.PI*1.80);x.stroke();
      x.strokeStyle='rgba(96,38,20,.34)';x.lineWidth=.0018*k;x.beginPath();x.ellipse(cx,cy+ry*.02,r*1.10,ry*1.13,0,Math.PI*.26,Math.PI*.74);x.stroke();
      if(S.lash){x.strokeStyle='#140c10';x.lineWidth=.0034*k;x.beginPath();x.moveTo(cx+s*r*.86,cy-ry*.5);x.lineTo(cx+s*r*1.20,cy-ry*.70);x.moveTo(cx+s*r*.98,cy-ry*.22);x.lineTo(cx+s*r*1.24,cy-ry*.36);x.stroke();} }
    // brows
    const by=cy-ry-(.0095+f0.brow*.011)*k,a=f0.browA*.0125*k; x.strokeStyle=S.brow;x.lineWidth=S.bw*k;x.beginPath();x.moveTo(cx-s*r*.92,by+a);x.quadraticCurveTo(cx+s*r*.1,by-.008*k,cx+s*r*1.0,by-a*.6+.004*k);x.stroke(); }
  // nose
  x.strokeStyle='rgba(70,28,20,.85)';x.lineWidth=.0026*k;x.beginPath();x.moveTo(X(-.009),Y(-.031-LO));x.quadraticCurveTo(X(.001),Y(-.040-LO),X(.010),Y(-.030-LO));x.stroke();
  if(S.nosepin){x.fillStyle='#ffe08a';x.beginPath();x.arc(X(.013),Y(-.030-LO),.0030*k,0,7);x.fill();}
  if(S.wrinkle){x.strokeStyle='rgba(90,40,30,.55)';x.lineWidth=.0022*k;for(const s of[-1,1]){x.beginPath();x.moveTo(X(s*.026),Y(-.040-LO));x.quadraticCurveTo(X(s*.042),Y(-.054-LO),X(s*.041),Y(-.074-LO));x.stroke();x.beginPath();x.moveTo(X(s*.078),Y(-.006-LO));x.lineTo(X(s*.092),Y(-.012-LO));x.moveTo(X(s*.077),Y(-.013-LO));x.lineTo(X(s*.090),Y(-.024-LO));x.stroke();}}
  if(S.bindi){x.fillStyle='#b3122e';x.beginPath();x.arc(X(0),Y(.050),.0052*k,0,7);x.fill();}
  if(S.mous){x.fillStyle=S.mous;x.beginPath();x.moveTo(X(-.044),Y(-.066-LO));x.quadraticCurveTo(X(-.022),Y(-.044-LO),X(0),Y(-.052-LO));x.quadraticCurveTo(X(.022),Y(-.044-LO),X(.044),Y(-.066-LO));x.quadraticCurveTo(X(.02),Y(-.066-LO),X(0),Y(-.063-LO));x.quadraticCurveTo(X(-.02),Y(-.066-LO),X(-.044),Y(-.066-LO));x.fill();}
  // mouth
  const my=Y(-.077-LO),o=clamp(f0.open),mw=(.021+.004*o)*f0.wide*(1-.35*f0.round)*k,mh=(.003+.021*o)*k; 
  if(o<.07){x.strokeStyle=S.lip;x.lineWidth=.0046*k;x.beginPath();x.moveTo(X(0)-mw,my+(f0.sad||0)*.006*k);x.quadraticCurveTo(X(0),my-(f0.sad||0)*.007*k+.002*k,X(0)+mw,my+(f0.sad||0)*.006*k);x.stroke();}
  else{ const p=()=>{x.beginPath();x.moveTo(X(0)-mw,my-mh*.15);x.quadraticCurveTo(X(0)-mw*.5,my-mh*.95,X(0),my-mh*.72);x.quadraticCurveTo(X(0)+mw*.5,my-mh*.95,X(0)+mw,my-mh*.15);x.quadraticCurveTo(X(0)+mw*.75,my+mh,X(0),my+mh);x.quadraticCurveTo(X(0)-mw*.75,my+mh,X(0)-mw,my-mh*.15);x.closePath();};
    x.save();p();x.clip();x.fillStyle='#4a0f16';x.fillRect(0,0,w,h);x.fillStyle='#e2606a';x.beginPath();x.ellipse(X(0),my+mh*1.0,mw*.62,mh*.62,0,0,7);x.fill();x.fillStyle='#fffaf0';x.fillRect(X(0)-mw,my-mh*1.1,mw*2,mh*(o<.3?.95:.62));x.restore();p();x.strokeStyle=S.lip;x.lineWidth=.0046*k;x.stroke(); }
  if(f0.sweat>0){x.globalAlpha=f0.sweat;for(const [a,b,r] of[[.083,.045,.0055],[-.085,.030,.0045],[.087,-.030,.004]]){x.fillStyle='#eaf6ff';x.beginPath();x.ellipse(X(a),Y(b-f0.sweatY*.012),r*k*.8,r*k*1.2,0,0,7);x.fill();}x.globalAlpha=1;} }
// ---------------- person -----------------
const RING=[[-.05,.150,.125],[.08,.160,.132],[.22,.150,.114],[.36,.170,.122],[.46,.185,.118],[.53,.168,.100],[.575,.112,.078],[.605,.070,.060],[.645,.060,.057]];
export class Person{ constructor(S){ this.S=S; const g=this.g=new THREE.Group(); const PR0=U.uPrem.value>.5,N=this.N=PR0&&S.v3!==0,bk=S.bulk||1,R=N?(S.ring||RING).filter(r=>r[0]<.47).map(r=>[r[0],r[1]*bk,r[2]*bk]).concat([[.500,.170*bk,.116],[.535,.138*bk,.102],[.560,.102*bk,.088],[.576,.080,.074],[.584,.060,.058]]):S.ring||RING; this.R=R;
    // torso
    const body=this.body=new THREE.Group(); g.add(body); const nu=40,nv=30,pos=[],uv=[],ix=[]; 
    this.tp=(u,v,off=0)=>{const [y,rx,rz]=catmull(R,v);const a=u*Math.PI*2;const cx=Math.sin(a),cz=Math.cos(a);return V(cx*(rx+off),y,cz*(rz+off)-.02*v-(N&&S.belly&&cz<0?-cz*S.belly*Math.exp(-(((y-.06)/.17)**2)):0))};
    for(let i=0;i<=nv;i++)for(let j=0;j<=nu;j++){const p=this.tp(j/nu,i/nv);pos.push(p.x,p.y,p.z);uv.push(j/nu,i/nv);if(i<nv&&j<nu){const a=i*(nu+1)+j,b=a+nu+1;ix.push(a,a+1,b,b,a+1,b+1);}}
    const tg=new THREE.BufferGeometry();tg.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));tg.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));tg.setIndex(ix);tg.computeVertexNormals(); {const n=tg.attributes.normal;for(let i=0;i<=nv;i++){const a=i*(nu+1),b=a+nu;const v=V(n.getX(a)+n.getX(b),n.getY(a)+n.getY(b),n.getZ(a)+n.getZ(b)).normalize();n.setXYZ(a,v.x,v.y,v.z);n.setXYZ(b,v.x,v.y,v.z);}}
    const tid=this.tid=newId();let tmap=null;if(N&&S.cloth3){const vOf=y=>{let a=0,b=1;for(let i=0;i<22;i++){const m=(a+b)/2;catmull(R,m)[0]<y?a=m:b=m;}return a;};const P=(X,y)=>{const v=vOf(y),rx=catmull(R,v)[1];return[1024*(.5+Math.asin(clamp(X/rx,-.99,.99))/Math.PI/2),1024*(1-v)];};tmap=canvasTex(1024,1024,paintTorso(S,P,S.neck||S.skin));}
    this.torso=mesh(tg,{c:S.top,pat:tmap?0:S.topPat||0,map:tmap,cloth:2,id:tid});body.add(this.torso); if(S.hem){const [hy,hrx,hrz]=R[0];const h=mesh(new THREE.TorusGeometry(N?1.0:.985,N?.036:.062,10,44),{c:S.hem});h.rotation.x=Math.PI/2;h.scale.set(hrx+.004,hrz+.004,.165);h.position.set(0,hy+.008,0);body.add(h);this.hemM=h;} 
    if(S.pallu)this.pallu();
    if(S.collar&&N){ const nr=(y)=>{let v=0;while(v<1&&catmull(R,v)[0]<y)v+=.01;return v;};for(const s of[-1,1]){const q=[];for(let i=0;i<9;i++){const k=i/8;q.push(this.tp(.5+s*lerp(.055,.46,k),nr(lerp(.535,.578,Math.min(1,k*2.2))),.016));}body.add(T(q,[.008,.022,.027,.027,.026,.025,.024,.023,.021],{c:S.collar},10,.45));} }
    else if(S.collar){ for(const s of[-1,1]){ const q=[];for(let i=0;i<9;i++){const k=i/8;q.push(this.tp(.5+s*lerp(.075,.42,k),lerp(.80,.955,Math.min(1,k*1.7)),.012));} body.add(T(q,[.006,.017,.021,.022,.022,.021,.020,.019,.018],{c:S.collar},10,.55)); } }
    if(S.hood&&N){body.add(T([V(-.060,.500,-.135),V(-.098,.545,-.085),V(-.118,.575,-.010),V(-.085,.590,.075),V(0,.590,.108),V(.085,.590,.075),V(.118,.575,-.010),V(.098,.545,-.085),V(.060,.500,-.135)],[.018,.032,.040,.048,.054,.048,.040,.032,.018],{c:S.hood},14));const hb=mesh(new THREE.SphereGeometry(1,24,18),{c:S.hood},[0,.480,.115]);hb.scale.set(.125,.110,.065);body.add(hb);}
    else if(S.hood)body.add(T([V(-.13,.52,-.02),V(-.10,.54,.06),V(0,.545,.10),V(.10,.54,.06),V(.13,.52,-.02)],[.03,.055,.065,.055,.03],{c:S.hood},12));
    const skin=S.skin; const skinId=newId();
    body.add(T([V(0,.53,-.018),V(0,.62,-.028),V(0,.72,-.03)],N?[.064,.050,.050].map(r=>r*(S.neckW||1)):[.052,.045,.047],{c:S.neck||skin,id:skinId}));
    // head
    const H=this.head=new THREE.Group(); const hS=(S.headS||1)*(N?1.12:1); H.position.set(0,.80+.10*(hS-1)+(N?.020:0),-.03);H.scale.setScalar(hS); body.add(H); 
    const PR=this.PR=U.uPrem.value>.5;const HD=this.HD=N?{...(S.shape==='oval'?{w:.138,dn:.178,up:.160,t:.15,strap:.099}:{w:.153,dn:.166,up:.160,t:.07,strap:.09}),...(S.head3||{})}:PR?({round:{w:.149,dn:.172,up:.157,t:.12,strap:.09},oval:{w:.133,dn:.184,up:.159,t:.11,strap:.099}}[S.shape]||{w:.140,dn:.170,up:.155,t:.16,strap:.092}):{round:{w:.160,dn:.158,up:.153,t:.05,strap:.079},oval:{w:.132,dn:.186,up:.158,t:.09,strap:.099}}[S.shape]||{w:.140,dn:.170,up:.155,t:.20,strap:.092};
    if(!S.full){ const hg=new THREE.SphereGeometry(1,40,32),p=hg.attributes.position; for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i);const d=Math.max(0,-y);const s=1-HD.t*d*d*(1+.6*d);x*=s*HD.w;z*=(z<0?.142:.150)*(1-.10*d*d);y*=y<0?HD.dn:HD.up;if(z<0&&y<0)z-=.012*Math.exp(-((y+HD.dn*.79)**2)/.0016)*Math.exp(-x*x/.0018);if(PR){const G=(v,c,q)=>Math.exp(-(((v-c)/q)**2));x*=1+.045*G(y,-.045,.045)-.035*G(y,.030,.030);if(z<0)z+=.008*G(y,.006,.022)*G(Math.abs(x),.050,.030)-.007*G(y,-.082,.022)*G(x,0,.034)-.004*G(y,.046,.018)*G(x,0,.075);}p.setXYZ(i,x,y,z);} hg.computeVertexNormals();
      this.tex=canvasTex(640,768); H.add(mesh(hg,{c:skin,pat:20,map:this.tex,id:newId()}));
      if(N){ // nose with its own ink line, 3D brows, 3D moustache
        const zf=this.zf=(X,Y)=>{const y=Y/(Y<0?HD.dn:HD.up),d=Math.max(0,-y),s1=1-HD.t*d*d*(1+.6*d),x=X/(s1*HD.w);return -Math.sqrt(Math.max(.02,1-x*x-y*y))*.150*(1-.10*d*d);};const nw=S.face.nose||1,ns=mesh(new THREE.SphereGeometry(1,24,18),{c:skin},[0,-.034,zf(0,-.034)-.004]);ns.scale.set(.0165*nw,.0205*(.5+.5*nw),.022);H.add(ns);
        const bm={c:S.face.brow};this.brows=[-1,1].map(s=>{const t=new Tube(7,10);H.add(mesh(t.g,bm));return{s,t};});if(S.face.mous){const o={c:S.face.mous,id:newId()};this.mou=[-1,1].map(s=>{const t=new Tube(9,12);H.add(mesh(t.g,o));return{s,t};});}this.face3d({}); }
      else if(PR){const q={c:skin,id:H.children[0].material.uniforms.uId.value},lo=-(S.face.low||0)*.5;const ns_=T([V(0,.016,-.131),V(0,-.004,-.141),V(0,-.022+lo,-.153),V(0,-.033+lo,-.156),V(0,-.042+lo,-.146)],[.0060,.0078,.0112,.0140,.0095],q,16),nn=ns_.geometry.attributes.normal;for(let i=0;i<nn.count;i++){const v=V(nn.getX(i),nn.getY(i),nn.getZ(i)-.95).normalize();nn.setXYZ(i,v.x,v.y,v.z);}H.add(ns_);}
      else add(H,rbox(.017,.020,.022,.0085,4),{c:skin,id:H.children[0].material.uniforms.uId.value},[0,-.027-(S.face.low||0),-.146]); }
    // helmet
    const hz=.006; if(S.cap){ const hr=mesh(new THREE.SphereGeometry(.1575,40,30),{c:S.hair,pat:26});hr.scale.set(HD.w/.146,1.0,1.02);hr.position.set(0,.012,.006);H.add(hr); const cp=mesh(new THREE.SphereGeometry(.166,44,32),{c:S.cap,pat:25});cp.scale.set(HD.w/.146,1.0,1.03);cp.position.set(0,N?.030:.012,.002);H.add(cp); const pg=new THREE.BufferGeometry(),pp=[],pi=[],n=20;for(let i=0;i<=n;i++){const k=i/n*2-1,a=k*.92,e=Math.sqrt(Math.max(0,1-Math.pow(Math.abs(k),3)));for(const [r,y]of[[.158,.006],[.158+.088*e,-.008-.012*e],[.158+.088*e,-.016-.012*e],[.158,-.004]])pp.push(Math.sin(a)*r*HD.w/.146,(N?.084:.066)+y,-Math.cos(a)*r*1.03);}for(let i=0;i<n;i++)for(let j=0;j<4;j++){const a=i*4+j,b=i*4+(j+1)%4;pi.push(a,b,a+4,b,b+4,a+4);}pg.setAttribute('position',new THREE.Float32BufferAttribute(pp,3));pg.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(pp.length/3*2),2));pg.setIndex(pi);pg.computeVertexNormals();H.add(mesh(pg,{c:S.cap})); for(const s of[-1,1]){const e=mesh(new THREE.SphereGeometry(.030,16,12),{c:skin},[s*(HD.w+.002),-.012,.004]);e.scale.set(.5,1.1,.8);H.add(e);} }
    else if(S.full){ const m=mesh(new THREE.SphereGeometry(.192,48,36),{c:S.helmet,pat:23}); m.scale.set(.98,1.05,1.06);m.position.set(0,.02,hz);H.add(m); H.add(T([V(-.11,-.13,-.12),V(0,-.135,-.195),V(.11,-.13,-.12)],[.035,.04,.035],{c:S.helmet},12)); this.visor=m; }
    else if(S.hair)this.hairdo(H,HD,skin);
    else{ const s=mesh(new THREE.SphereGeometry(.196,56,40),{c:S.helmet,pat:21,c2:S.stripe?2:0}); s.scale.set(.98,1.02,1.05);s.position.set(0,.028,hz);H.add(s); const l=mesh(new THREE.SphereGeometry(.183,48,32),{c:'#2b2430',pat:22}); l.scale.set(.98,1.02,1.045);l.position.set(0,.026,hz);H.add(l);
      // peak
      const pg=new THREE.BufferGeometry(),pp=[],pi=[],n=26; for(let i=0;i<=n;i++){const k=i/n*2-1,a=k*1.08,e=Math.sqrt(Math.max(0,1-Math.pow(Math.abs(k),3.2)));for(const [r,y]of[[.196,.018],[.196+.078*e,-.004-.010*e],[.196+.078*e,-.013-.010*e],[.196,.006]])pp.push(Math.sin(a)*r*.98,.088+y+.012*Math.cos(a),-Math.cos(a)*r*1.05+hz);} for(let i=0;i<n;i++)for(let j=0;j<4;j++){const a=i*4+j,b=i*4+(j+1)%4;pi.push(a,b,a+4,b,b+4,a+4);} pg.setAttribute('position',new THREE.Float32BufferAttribute(pp,3));pg.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(pp.length/3*2),2));pg.setIndex(pi);pg.computeVertexNormals(); H.add(mesh(pg,{c:S.peak}));
      for(const s of[-1,1]){const b=cyl(V(s*.186,.03,.01),V(s*.203,.03,.01),.017,{c:'#c9ccd6'});H.add(b);}
      const st=[];for(let i=0;i<13;i++){const a=(i/12-.5)*2;st.push(V(a*.135,-.105-HD.strap*Math.cos(a*Math.PI/2),-.03-.072*Math.cos(a*1.4)));}H.add(T(st,st.map(()=>.0068),{c:'#17141c'},8)); 
      if(S.glasses)for(const s of[-1,1]){const t=mesh(new THREE.TorusGeometry(S.face.eyeR+.0065,.0031,8,36),{c:S.glasses},[s*(S.face.ex+.0005),(S.face.ey??.012)-.001,-.1465]);t.rotation.y=-s*.28;H.add(t);} if(S.glasses)H.add(cyl(V(-.0105,.014,-.1605),V(.0105,.014,-.1605),.0031,{c:S.glasses}));
      if(S.tuft)for(const s of[-1,1])H.add(T([V(s*.004,.092,-.125),V(s*.045,.078,-.128),V(s*.088,.045,-.108),V(s*.105,.0,-.088)],[.010,.017,.014,.006],{c:S.tuft},10)); }
    // arms
    this.arms=[-1,1].map(s=>{const o={s};o.sl=new Tube(12,16);const m=mesh(o.sl.g,{c:S.sleeve||S.top,cloth:1,id:N&&(S.sleeve||S.top)===S.top?tid:undefined});g.add(m);o.cu=new Tube(3,14);g.add(mesh(o.cu.g,{c:S.cuff||S.sleeve||S.top}));o.wr=new Tube(3,12);o.h=new Hand(s,S.hand||skin,(S.hs||1.12)*(N?1.08:1),N);g.add(mesh(o.wr.g,{c:S.hand||skin,id:o.h.palm.material.uniforms.uId.value}));g.add(o.h.g);if(S.bangle){o.b=S.bangle.map(c=>{const t=new Tube(3,14);g.add(mesh(t.g,{c}));return t;});}return o;});
    this.legs=[]; }
  // bare-headed people: hair cap with a face opening + a style (side | spiky | pony | bun | braid | thin | curly), ears, optional glasses and earrings
  hairdo(H,HD,skin){ const S=this.S,h=S.hair,c=h.c||'#17121a',id=newId(),o={c,id}; if(h.style==='pagdi'){ const w={c:h.wrap||'#e08a2c'}; const d=mesh(new THREE.SphereGeometry(1,40,28),{...w,pat:28}); d.scale.set(HD.w+.030,.120,.182); d.position.set(0,.112,.016); H.add(d);
      for(let i=0;i<5;i++){ const y=.074+i*.027,k=Math.sqrt(Math.max(.08,1-((y-.074)/.150)**2)),tl=(i%2?1:-1)*.012,p=[]; for(let j=0;j<=28;j++){const a=j/28*Math.PI*2; p.push(V(Math.sin(a)*(HD.w+.026)*k,y+.020*Math.cos(a)+tl*Math.sin(a),-Math.cos(a)*.176*k+.016));} H.add(T(p,p.map(()=>.024-.0015*i),w,10,.9)); } }
    const g=new THREE.SphereGeometry(1,56,40);g.scale(HD.w+.011,HD.up+.014,.160);const N=this.N,top=N?(h.top3??(h.style==='thin'?.200:.182)):h.top??.150;
    const m=h.style==='ganja'||h.style==='pagdi'?new THREE.Group():mesh(g,{c,pat:27,id,c2:[this.PR?HD.w*1.24:h.w??(HD.w*.93),N?top:this.PR?top*.93:top,h.back??.115]});m.position.set(0,.004,.004);if(this.PR){m.scale.set(1.02,1.055,1.03);}H.add(m); const B=(x,y,z,r,sx=1,sy=1,sz=1,q=o)=>{const b=mesh(new THREE.SphereGeometry(r,24,18),q,[x,y,z]);b.scale.set(sx,sy,sz);H.add(b);return b;};
    for(const s of[-1,1]){B(s*(HD.w+.002),-.022,.006,N?.037:.031,.5,1.1,.8,{c:skin});if(S.earring){const e=mesh(new THREE.TorusGeometry(S.earring.r||.011,.0035,8,18),{c:S.earring.c||'#e9b949'},[s*(HD.w+.010),-.066,.000]);e.rotation.y=Math.PI/2;H.add(e);}}
    const tuft0=(p,r,fit,mo=o)=>H.add(T(p.map(([x,y,z])=>{if(fit){if(N)y=Math.min(y,.150);const e=1-(x/(HD.w+.012))**2-(y/(HD.up+.016))**2;z=-.163*Math.sqrt(Math.max(.02,e))+.004+(z-f)*0;}return V(x,y,z-(mo===o?0:.010));}),r,mo,10)); const tuft=(p,r,fit)=>{if(!this.PR)return tuft0(p,r,fit);const n=13,c=(a,j)=>catmull(a,j/(n-1));tuft0(Array.from({length:n},(_,j)=>c(p,j)),Array.from({length:n},(_,j)=>Math.max(.002,c(r.map(v=>[v]),j)[0])),fit);}; const f=-(.150), y0=top-.075;
    if(N&&h.grey)for(const s of[-1,1])for(const [a,b,r]of[[.965,.985,.0085],[.925,.945,.0070]])tuft0(Array.from({length:9},(_,j)=>{const k=j/8;return[s*(HD.w+.010)*lerp(a-.085,b,k**.8),lerp(.070,.000,k),0];}),[.003,.7,.95,1,1,.95,.8,.6,.2].map(q=>q*r),1,{c:h.grey,id:newId()});
    if(h.style==='side'&&N){for(const [a,b,c0,r]of[[-.086,.022,.100,1],[-.070,.040,.112,1.05],[-.050,.060,.108,.9]])tuft([[a,y0+b-.004,f],[a+.045,y0+b+.018,f],[a+.110,y0+b+.004,f],[c0+.010,y0+b-.040,f]],[.012*r,.024*r,.024*r,.006],1);}
    else if(h.style==='side')tuft([[-.085,y0+.030,f+.028],[-.02,y0+.046,f-.004],[.055,y0+.020,f+.010],[.098,y0-.030,f+.052]],[.008,.019,.018,.006],1);
    if(h.style==='quiff'){for(let r=0;r<3;r++)for(let i=0;i<6-r;i++){const q=i/(5-r)*2-1,a=1-q*q,z=-.118+r*.060+.050*q*q,j=hash(i*3+r*7);tuft([[q*.100-.012,.098+.040*a+r*.018,z+.010],[q*.106+.006,.146+.026*a+r*.010,z-.018+r*.010],[q*.108+.042+.014*j,.166+.028*a+.014*j-r*.006,z+.002+r*.016],[q*.108+.082+.020*j,.156+.026*a+.026*j-r*.010,z+.026+r*.02]],[.034,.034,.025,.003]);}for(const s of[-1,1])tuft([[s*.108,.075,-.080],[s*.126,.030,-.066],[s*.130,-.020,-.050]],[.020,.016,.005]);}
    if(h.style==='spiky')for(let i=0;i<9;i++){const a=(i/8-.5)*2.5,z=(i%2)*.05-.075,l=.030+.020*hash(i+3);tuft([[Math.sin(a)*.10,.105+.035*Math.cos(a),z],[Math.sin(a)*.128,.135+.045*Math.cos(a),z-.010],[Math.sin(a+.15)*(.145+l*.4),.150+.045*Math.cos(a)+l*.5,z-.020]],[.034,.022,.004]);}
    if(h.style==='curly')for(let i=0;i<34;i++){const a=i*2.4,q=Math.sqrt((i+.5)/34)*1.45;const x=Math.sin(a)*Math.sin(q),z=Math.cos(a)*Math.sin(q),y=Math.cos(q);if(z<-.55&&y<.55)continue;B(x*(HD.w+.012),y*(HD.up+.012)+.006,z*.158,.036);}
    if(N&&h.fringe){for(const [d,r]of[[0,1],[.016,1.1],[.032,.9]])tuft([[.040,y0+.052+d*.4,f],[-.010,y0+.040+d,f],[-.066,y0+.004+d,f],[-.112,y0-.058+d*.8,f]],[.010*r,.022*r,.022*r,.005],1);tuft([[.040,y0+.056,f],[.078,y0+.030,f],[.118,y0-.040,f]],[.010,.020,.005],1);for(const s of[-1,1])tuft([[s*(HD.w-.004),.055,-.026],[s*(HD.w+.009),-.010,-.036],[s*(HD.w+.004),-.075,-.034],[s*(HD.w-.016),-.122,-.050]],[.012,.014,.012,.003]);}
    else if(N&&(h.style==='pony'||h.style==='bun'||h.style==='braid'||h.style==='long')){for(const s of[-1,1])for(const [d,r]of[[0,1],[.022,1.1]])tuft([[0,y0+.046+d,f],[s*.050,y0+.034+d,f],[s*.104,y0-.016+d,f],[s*(HD.w+.002),y0-.080+d,f]],[.008*r,.020*r,.022*r,.008],1);if(h.sindoor)tuft0([[0,y0+.050,f],[0,y0+.072,f],[0,y0+.088,f]],[.0055,.0055,.003],1,{c:'#c8102e'});}
    else if(h.style==='pony'||h.style==='bun'||h.style==='braid')for(const s of[-1,1])tuft([[0,y0+.044,f+.018],[s*.050,y0+.030,f+.006],[s*.100,y0-.018,f+.044],[s*(HD.w+.004),y0-.075,f+.108]],[.008,.014,.014,.007],1);
    if(h.style==='bun'){B(0,h.by??.050,.182,h.r||.066,1,.95,.85);if(h.band)H.add(Object.assign(mesh(new THREE.TorusGeometry((h.r||.066)*.72,.010,8,24),{c:h.band},[0,h.by??.050,.150])));}
    if(h.style==='pony'){H.add(mesh(new THREE.TorusGeometry(.026,.012,8,20),{c:h.band||'#e0453a'},[0,.092,.158]));this.tail=new Tube(9,14);H.add(mesh(this.tail.g,o));this.swing(0,0);}
    if(h.style==='long'){for(const s of[-1,1])tuft([[0,y0+.044,f+.018],[s*.050,y0+.030,f+.006],[s*.100,y0-.018,f+.044],[s*(HD.w+.004),y0-.075,f+.108]],[.008,.014,.014,.007],1);H.add(T([V(0,.06,.105),V(0,-.06,.120),V(0,-.17,.118),V(0,-.27,.112),V(0,-.33,.104)],[HD.w*.92,HD.w*1.0,HD.w*.98,HD.w*.86,HD.w*.55],o,22,.46,V(1,0,0)));}
    if(h.style==='braid'){const n0=H.children.length;for(let i=0;i<8;i++)B(.070+.012*Math.sin(i*2.2),-.060-i*.044,.110-.018*i,.036-.0022*i,1,.86,.9);if(this.PR){const b=this.braid=new THREE.Group();b.position.set(.06,-.03,.10);for(const m of H.children.slice(n0)){m.position.sub(b.position);b.add(m);}H.add(b);}}
    if(S.glasses){const e3=N&&E3(S.face),q=e3?e3.rx+.0065:S.face.eyeR+.007,z=e3?-.1560:-.1475;for(const s of[-1,1]){const t=mesh(new THREE.TorusGeometry(q,N?.0042:.0033,8,S.square?4:36),{c:S.glasses},[s*((e3?e3.ex:S.face.ex)+.001),e3?e3.ey:(S.face.ey??.012),z]);if(e3)t.scale.set(1,e3.ry/e3.rx,1);if(S.square){t.rotation.z=Math.PI/4;t.scale.set(1.18,1.18,1);}t.rotation.y=-s*.26;H.add(t);}H.add(cyl(V(-.012,.012,z-.013),V(.012,.012,z-.013),.0032,{c:S.glasses}));} }
  swing(x,z){ if(!this.tail)return; const p=[];for(let i=0;i<9;i++){const k=i/8;p.push(V(x*k*k*.12,.095-.30*k*k-.02*k,.150+.085*Math.sin(k*2.2)+z*k*k*.10));}this.tail.set(p,[.020,.030,.036,.038,.037,.034,.028,.019,.006]); }
  pallu(){ const S=this.S,K=S.palluK||[[.28,.10],[.36,.36],[.455,.60],[.56,.815],[.665,.885],[.79,.83],[.90,.62],[.95,.34],[.96,.12]]; const n=44,m=10,pos=[],uv=[],ix=[]; const W=S.palluW||.066;
    const P=s=>{const [u,v]=catmull(K,s);return[u,v]}; for(let i=0;i<=n;i++){const s=i/n,[u,v]=P(s),[u2,v2]=P(Math.min(1,s+.01)),[u0,v0]=P(Math.max(0,s-.01));const c=this.tp(u,v),d=this.tp(u2,v2).sub(this.tp(u0,v0)).normalize();const e=.004,du=this.tp(u+e,v).sub(this.tp(u-e,v)),dv=this.tp(u,v+e).sub(this.tp(u,v-e)); const nn=new THREE.Vector3().crossVectors(dv,du).normalize();if(nn.dot(V(c.x,0,c.z))<0)nn.negate(); const side=new THREE.Vector3().crossVectors(d,nn).normalize(); 
        for(let j=0;j<=m;j++){const w=(j/m*2-1)*W; // step in uv space along side
          const a=side.dot(du)/du.lengthSq()*2*e,b=side.dot(dv)/dv.lengthSq()*2*e; const q=this.tp(u+a*w,clamp(v+b*w,0,1),.014+.004*Math.sin(j*2.1+s*9)); pos.push(q.x,q.y,q.z);uv.push(j/m,s);
          if(i<n&&j<m){const A=i*(m+1)+j,B=A+m+1;ix.push(A,A+1,B,B,A+1,B+1);} } }
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();
    const [base,mot,bor]=S.pallu; const tx=canvasTex(256,1536,(x,w,h)=>{x.fillStyle=base;x.fillRect(0,0,w,h);x.filter='blur(3px)';for(let r=0;r<30;r++)for(let c=0;c<3;c++){const X=60+c*68+(r%2)*30,Y=r*52+22;x.save();x.translate(X,Y);x.rotate(.6);x.fillStyle=mot;x.beginPath();x.ellipse(0,0,17,8,0,0,7);x.fill();x.beginPath();x.ellipse(14,-9,7,4,.8,0,7);x.fill();x.restore();}x.filter='none';x.fillStyle=bor;x.fillRect(0,0,24,h);x.fillRect(w-24,0,24,h);x.fillStyle='#e9b949';x.fillRect(26,0,5,h);x.fillRect(w-31,0,5,h);});
    this.body.add(mesh(g,{c:'#ffffff',map:tx})); }
  arm(i,hand,fwd,up,pose,pole,sh=0){ const a=this.arms[i],S=this.S,s=a.s; const so=this.shoulder(i,sh); const w=hand; const l1=S.l1||.29,l2=S.l2||.27; const E=ik(so,w,l1,l2,pole||V(s*.8,-.8,.35)); const dir=w.clone().sub(E).normalize(); const we=w.clone().addScaledVector(dir,-.055);
    if(this.PR)so.x-=s*.016;const pts=bend(so,E,we,12,.24);if(this.N)pts[0]=this.onBody(V(s*((S.shx||.168)-.062),(S.shy||.488)+sh+.008,-.018)); a.sl.set(pts,(S.sleeveR||(this.N?[.050,.071,.073,.068,.064,.063,.061,.058,.056,.054,.052,.050].map(r=>r*(S.armK||1)):this.PR?[.052,.068,.070,.064,.061,.061,.058,.055,.053,.051,.049,.047]:0)||[.066,.071,.068,.063,.060,.060,.058,.055,.053,.051,.049,.047]),1,V(.02,1,.3)); a.cu.set([we.clone().addScaledVector(dir,-.022),we.clone().addScaledVector(dir,-.002),we.clone().addScaledVector(dir,.016)],this.N?[.058,.059,.056].map(r=>r*(S.armK||1)):S.cuffR||[.051,.052,.049]); a.wr.set([we,w.clone().addScaledVector(dir,-.01),w.clone().addScaledVector(dir,.018)],this.N?[.036,.034,.036]:[.031,.028,.030]); if(a.b)a.b.forEach((t,k)=>t.set([.020,.026,.032].map(d=>we.clone().addScaledVector(dir,d+k*.013)),[.034,.0355,.034].map(r=>this.N?r+.005:r))); a.h.place(w,fwd,up); if(Array.isArray(pose))a.h.mix(...pose);else a.h.pose(pose); }
  face(f){ if(!this.tex)return; const c=this.tex.ctx.canvas; (this.N?drawFace3:U.uPrem.value>.5?drawFace2:drawFace)(this.tex.ctx,c.width,c.height,f,this.S.face); this.tex.needsUpdate=true; if(this.N)this.face3d(f); }
  // brows and moustache are real shapes: they show in profile and get an ink line
  face3d(f){ if(!this.brows)return;const S=this.S.face,e=E3(S),zf=this.zf,A=clamp(f.browA||0,-1.5,1.6),b=clamp(f.brow||0,-1,1.3),wm=!!S.lash,th=(S.bt||(wm?.0056:.0100)),y0=e.ey+e.ry*(f.small?1.08:1)+.0125+b*.0100-(f.lid>.5?.010:0);
    for(const {s,t}of this.brows){const p=[];for(let i=0;i<7;i++){const k=i/6,x=lerp(e.ex-.036,e.ex+.040,k),y=y0+(wm?.011:.006)*Math.sin(k*Math.PI*.85)-A*.0150*(1-k)*(1-k)+A*.0090*k-.005*k*k;p.push(V(s*x,y,zf(s*x,y)-.003));}t.set(p,[.62,.95,1.05,1,.86,.62,.30].map(r=>r*th),.62,V(0,0,1));}
    if(this.mou){const o=clamp(f.open||0),sm=clamp(-(f.sad||0)),K=S.mk||1;for(const {s,t}of this.mou){const q=[[.000,-.0665],[.012,-.0650],[.027,-.0680],[.042,-.0745],[.056,-.0800],[.068,-.0800],[.077,-.0735],[.082,-.0650],[.083,-.0585]].map(([x,y],i)=>{const X=x*K,Y=y+.0045*o+sm*.004*i/8;return V(s*X,Y,zf(s*X,Y)-.006);});t.set(q,[.0085,.0125,.0145,.0140,.0115,.0085,.0062,.0042,.0020].map(r=>r*K),.75,V(0,0,1));}} }
  // ---- bendable spine (movement layer). y .0 = hips, .56 = base of the neck. curl = forward, side = sideways, tw = twist along the back
  spine(y){ const H=.56,c=this.sp||{c:0,s:0,t:0},k=clamp(y/H),q=(a)=>Math.abs(a)<1e-4?[k*H,0]:[H/a*Math.sin(a*k),H/a*(1-Math.cos(a*k))],[yc,zc]=q(c.c),[,xs]=q(c.s);
    const M=new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(-c.c*k,c.t*k,c.s*k,'XZY'));M.setPosition(-xs,y<0?0:yc,-zc);const e=y<0?y:Math.max(0,y-H);if(e)M.multiply(new THREE.Matrix4().makeTranslation(0,e,0));return M; } // maps (x,0,z) of the ring at height y
  onBody(v){ return v.clone().setY(0).applyMatrix4(this.spine(v.y)).applyMatrix4(this.body.matrix); } // rest point -> place now (space of the person)
  shoulder(i,sh=0){ const s=i?1:-1;return this.onBody(V(s*(this.S.shx||.168),(this.S.shy||.488)+sh,-.018)); }
  deform(h){ if(this.sf?.n!==this.body.children.length){ this.sf={n:this.body.children.length,L:[]};for(const o of this.body.children){if(!o.isMesh||o===this.head)continue;if(!o.userData.rest){o.updateMatrix();o.geometry=o.geometry.clone().applyMatrix4(o.matrix);o.position.set(0,0,0);o.rotation.set(0,0,0);o.scale.set(1,1,1);o.userData.rest=[o.geometry.attributes.position.array.slice(),o.geometry.attributes.normal.array.slice()];}this.sf.L.push(o);} }
    const P=new THREE.Vector3(),N=new THREE.Vector3(),T_=[];for(let i=0;i<=56;i++){const M=this.spine(i*.0125);T_.push([M,new THREE.Matrix3().setFromMatrix4(M)]);}
    // legs in body space: the kurta front is pushed out by the thigh and the knee, so a leg never comes through the cloth
    let leg=null;if(this.legPts&&!h.sit&&!this.S.pallu&&this.R[0][0]<-.02){this.g.updateMatrix();const inv=this.g.matrix.clone().multiply(this.body.matrix).invert();leg=this.legPts.map(l=>l.map(p=>p.clone().applyMatrix4(inv)));}
    const drag=h.drag||0,low=this.R[0][0];
    for(const o of this.sf.L){const [p0,n0]=o.userData.rest,pa=o.geometry.attributes.position,na=o.geometry.attributes.normal;
      for(let i=0;i<pa.count;i++){let x=p0[i*3],y=p0[i*3+1],z=p0[i*3+2];N.set(n0[i*3],n0[i*3+1],n0[i*3+2]);
        if(this.S.pallu&&y<.16){const q=1-.05*clamp((.16-y)/.06);x*=q;z*=q;} /* the blouse edge stays under the saree */
        if(y<.10&&leg){let r=Math.hypot(x,z)||1e-4;const dx=x/r,dz=z/r,f=clamp((.10-y)/.09);if(o===this.hemM)r=1/Math.hypot(dx/this.R[0][1],dz/this.R[0][2]);let add=0;for(const l of leg)for(const q of l){const w=Math.abs(q.y-y);if(w>.085)continue;const rr=Math.sqrt(.0128-w*w*.5),al=q.x*dx+q.z*dz,cr=Math.abs(q.x*dz-q.z*dx);if(al<=0)continue;const e=Math.max(0,cr-rr*.80)/.075;add=Math.max(add,(al+(cr<rr?Math.sqrt(rr*rr-cr*cr):0)+.014-r)*Math.exp(-e*e)*ss((Math.hypot(q.x-(l===leg[0]?-.1:.1),q.z)-.05)/.09));} /* a straight standing leg does not push */x+=dx*add*f;z+=dz*add*f;const d=clamp(-y/Math.max(.05,-low));z+=drag*d*d*(.7+.3*Math.sin(x*16+(h.flap||0)));}
        if(y<=0){const M=T_[0];P.set(x,y,z);}else{const e=Math.min(55.999,y/.0125),a=Math.floor(e),t=e-a;P.set(x,0,z).applyMatrix4(T_[a][0]);const Q=this._q||=new THREE.Vector3();Q.set(x,0,z).applyMatrix4(T_[a+1][0]);P.lerp(Q,t);N.applyMatrix3(T_[a][1]);}
        pa.setXYZ(i,P.x,P.y,P.z);na.setXYZ(i,N.x,N.y,N.z);}
      pa.needsUpdate=na.needsUpdate=true;} }
  pose(h,light){ if(this.PR){const p=h.pitch||0;h={...h,pitch:p<-.16?-.16-.20*Math.tanh((-p-.16)/.20):p};} // h: lean, curl, side, twist, sway, y, yaw, pitch, roll, drag
    const L=h.lean||0,t=h.twist||0,w=h.sway||0;this.sp={c:clamp((h.curl||0)+L*.55,-.6,1.3),s:(h.side||0)+w*.6,t:t*.6};
    this.body.rotation.set(-L*.62,t*.45,w*.45,'YXZ');this.body.position.y=h.y||0;this.body.updateMatrix();
    const M=this.spine(.60),c=this.sp,hS=(this.S.headS||1)*(this.N?1.12:1),q=new THREE.Quaternion(),E=(a,b,c,o)=>new THREE.Quaternion().setFromEuler(new THREE.Euler(a,b,c,o)),tilt=E(-(L*.62+c.c),0,w*.45+c.s,'XZY');
    this.head.position.set(0,.20+(this.N?.020:0)+.10*(hS-1),-.03-(h.poke||0)).applyMatrix4(M);
    // the head stays level by itself: it takes only a quarter of the body's tilt, whatever way it is turned
    q.copy(this.body.quaternion).invert().multiply(new THREE.Quaternion().slerp(tilt,.25)).multiply(E(h.pitch||0,(h.yaw||0)+t*.15,h.roll||0,'YXZ'));this.head.quaternion.copy(q);
    if(this.braid){const B=(L*.62+c.c)*.9,f=h.yaw||0;/* the plait lies on the back: when the back bends, its end goes back with it */this.braid.rotation.set(-(h.pitch||0)*1.05-.14-B*Math.cos(f),0,-(h.roll||0)*.9+(h.hr||0)-B*Math.sin(f));}if(!light)this.deform(h); } }
// ---------------- wheels & vehicles -----------------
export function wheel(r,th,rim,o={}){ const g=new THREE.Group(); const t=mesh(new THREE.TorusGeometry(r-th*.5,th*.55,12,40),{c:'#1b1a22'});t.rotation.y=Math.PI/2;g.add(t); const s=new THREE.Group(); 
  const rm=mesh(new THREE.TorusGeometry(r-th*1.15,th*.17,8,36),{c:rim});rm.rotation.y=Math.PI/2;s.add(rm); const id=newId();for(let i=0;i<(o.sp||6);i++){const a=i/(o.sp||6)*Math.PI*2;s.add(cyl(V(0,0,0),V(0,Math.sin(a)*(r-th*1.2),Math.cos(a)*(r-th*1.2)),o.sr||.014,{c:rim,id:id}));} s.add(cyl(V(-.05,0,0),V(.05,0,0),.036,{c:rim}));
  if(o.knob){const ki=newId();for(let i=0;i<26;i++){const a=i/26*Math.PI*2;for(const x of[-.55,.55]){const b=mesh(rbox(th*.5,.030,.045,.006,1),{c:'#1b1a22',id:ki+(i%2)},[x*th*.5,Math.sin(a)*r*1.0,Math.cos(a)*r*1.0]);b.rotation.x=-a+Math.PI/2;s.add(b);}}} g.add(s);g.spin=s;return g; }
export function scooter(){ const g=new THREE.Group(),C='#e8573a',C2='#f3e4c6',D='#23212b'; 
  add(g,rbox(.46,.66,.12,.055,4),{c:C},[0,.66,-.60],[.10,0,0]); add(g,rbox(.25,.50,.05,.02),{c:C2},[0,.62,-.652],[.10,0,0]);
  for(const s of[-1,1])add(g,rbox(.018,.34,.02,.006),{c:'#b9b4ae'},[s*.075,.52,-.695],[.10,0,0]);
  // plate
  const pl=canvasTex(768,256,(x,w,h)=>{x.fillStyle='#fffdf6';x.fillRect(0,0,w,h);x.lineWidth=16;x.strokeStyle='#17151d';x.strokeRect(10,10,w-20,h-20);x.font='900 176px Nunito';x.textBaseline='middle';x.textAlign='center';x.fillStyle='#19c2b3';x.beginPath();x.roundRect(400,42,320,172,24);x.fill();x.fillStyle='#17151d';x.fillText('aiv',222,132);x.fillText('xer',560,132);}); g.plate=pl;
  const pm=mesh(new THREE.PlaneGeometry(.235,.080),{c:'#fff',map:pl},[0,0,-.0095]);pm.rotation.y=Math.PI;const pg_=group(mesh(rbox(.250,.095,.016,.007),{c:'#17151d'}),pm);pg_.position.set(0,.745,-.688);pg_.rotation.x=.10;g.add(pg_);
  add(g,rbox(.40,.165,.20,.07,5),{c:C},[0,1.03,-.60]); const hl=mesh(new THREE.SphereGeometry(.078,28,20),{c:'#fbfdff',em:.80},[0,1.035,-.692]);hl.scale.z=.35;g.add(hl); add(g,new THREE.TorusGeometry(.080,.009,8,32),{c:'#cfd3da'},[0,1.035,-.694]);
  for(const s of[-1,1])add(g,rbox(.062,.050,.05,.018),{c:'#f08a24',em:.12},[s*.190,1.03,-.675]);
  add(g,rbox(.21,.075,.13,.03),{c:D},[0,1.135,-.56],[-.35,0,0]);
  g.add(cyl(V(-.40,1.075,-.50),V(.40,1.075,-.50),.0165,{c:'#d9dce6'})); for(const s of[-1,1]){g.add(cyl(V(s*.25,1.075,-.50),V(s*.385,1.075,-.50),.022,{c:'#2c2933'}));add(g,new THREE.SphereGeometry(.026,14,10),{c:'#e8eaf0'},[s*.405,1.075,-.50]);g.add(T([V(s*.20,1.068,-.535),V(s*.29,1.062,-.565),V(s*.38,1.055,-.565)],[.010,.009,.011],{c:'#d9dce6'},8)); add(g,rbox(.062,.05,.055,.014),{c:D},[s*.215,1.080,-.50]);
    g.add(cyl(V(s*.225,1.09,-.50),V(s*.40,1.345,-.47),.0105,{c:'#1a1822'})); add(g,rbox(.190,.130,.032,.020),{c:'#1f2431'},[s*.425,1.385,-.47],[0,s*-.10,0]); }
  const fw=g.fw=wheel(.235,.085,'#bfc2cc',{sp:5,sr:.018});fw.position.set(0,.235,-.80);g.add(fw); {const q=[],n=30;for(let i=0;i<n;i++){const a=lerp(-.35,2.75,i/(n-1));q.push(V(0,.235+Math.sin(a)*.268,-.80-Math.cos(a)*.268));}g.add(T(q,q.map((_,i)=>.066*Math.min(1,.62+i*.10,.62+(n-1-i)*.10)),{c:C},16,.42,V(1,0,0)));} for(const s of[-1,1])g.add(cyl(V(s*.062,.24,-.80),V(s*.072,.62,-.67),.015,{c:'#c9ccd6'}));
  add(g,rbox(.36,.07,.52,.03),{c:D},[0,.315,-.27]); add(g,rbox(.40,.40,.84,.13,5),{c:C},[0,.53,.33]); add(g,rbox(.415,.045,.70,.02),{c:C2},[0,.50,.33]); add(g,rbox(.31,.10,.90,.045,4),{c:'#4a2b26'},[0,.765,.24]);
  const rw=g.rw=wheel(.235,.085,'#bfc2cc',{sp:5,sr:.018});rw.position.set(0,.235,.52);g.add(rw); add(g,rbox(.19,.085,.04,.02),{c:'#ff2a1c',em:.95},[0,.62,.752]); add(g,rbox(.20,.085,.02,.008),{c:'#fff4dc'},[0,.47,.752]); g.add(cyl(V(.15,.24,.15),V(.17,.27,.80),.045,{c:'#bfc2cc'}));
  for(const s of[-1,1])g.add(cyl(V(s*.17,.33,.18),V(s*.27,.33,.18),.013,{c:'#c9ccd6'}));
  g.glow=halo(1,'#ffffff',.40);g.glow.position.set(.015,1.035,-.74);g.add(g.glow); return g; }
export function bike(){ const g=new THREE.Group(),D='#25232b',M='#8f8478'; 
  const fw=g.fw=wheel(.35,.12,'#8b8b95',{sp:6,sr:.018,knob:1});fw.position.set(0,.35,-.82);const rw=g.rw=wheel(.35,.12,'#8b8b95',{sp:6,sr:.018,knob:1});rw.position.set(0,.35,.66);g.add(fw,rw);
  for(const s of[-1,1]){g.add(cyl(V(s*.095,.35,-.83),V(s*.095,1.06,-.52),.024,{c:'#b9a48d'}));g.add(cyl(V(s*.085,.36,.66),V(s*.09,.52,-.02),.022,{c:'#7b7680'}));g.add(cyl(V(s*.10,.42,.60),V(s*.11,.84,.42),.018,{c:'#b9a48d'}));}
  add(g,rbox(.25,.07,.09,.02),{c:D},[0,1.06,-.52]); g.add(cyl(V(-.40,1.13,-.44),V(.40,1.13,-.44),.0155,{c:'#4a4752'})); for(const s of[-1,1]){g.add(cyl(V(s*.27,1.13,-.44),V(s*.41,1.13,-.44),.021,{c:'#19181f'}));g.add(cyl(V(s*.2,1.12,-.47),V(s*.36,1.115,-.50),.007,{c:'#8b8b95'}));}
  const tk=mesh(new THREE.SphereGeometry(1,28,20),{c:'#3a4a35'},[0,.92,-.16]);tk.scale.set(.15,.135,.29);g.add(tk); add(g,rbox(.11,.012,.32,.004),{c:'#e07a28'},[0,1.052,-.14]);
  add(g,rbox(.25,.095,.66,.04),{c:'#5a3b2a'},[0,.885,.36]); add(g,rbox(.27,.12,.20,.03),{c:'#3a4a35'},[0,.86,.62]); add(g,rbox(.12,.07,.05,.02),{c:'#ff2418',em:.95},[0,.88,.735]);
  const id=newId();for(let i=0;i<6;i++)add(g,rbox(.27-.01*(i%2),.026,.30,.008,1),{c:'#a79a89',id:id+i},[0,.50+i*.036,-.09]); add(g,rbox(.24,.20,.36,.04),{c:'#6d665f'},[0,.40,-.03]);
  g.add(T([V(.12,.56,-.26),V(.17,.36,-.24),V(.175,.27,.0),V(.18,.32,.40),V(.19,.40,.82)],[.022,.026,.030,.044,.050],{c:'#b7aea4'},12));
  const h=mesh(new THREE.SphereGeometry(.105,28,20),{c:'#f4f7fb',em:1},[0,.95,-.68]);h.scale.z=.45;g.add(h);g.lamp=h; g.add(mesh(new THREE.TorusGeometry(.108,.013,8,36),{c:'#5b5963'},[0,.95,-.675])); const hs=mesh(new THREE.SphereGeometry(.112,24,16),{c:D},[0,.95,-.62]);hs.scale.z=.8;g.add(hs);
  add(g,rbox(.16,.03,.34,.012),{c:'#25232b'},[0,.735,-.86],[.15,0,0]);
  g.glow=halo(1,'#ffffff',.85);g.glow.position.set(0,.95,-.80);g.add(g.glow);g.glow2=halo(2,'#e8eeff',2.1);g.glow2.position.set(0,.98,1.1);g.add(g.glow2); return g; }
// ---------------- street (periodic) -----------------
export const LAMP_P=24, SEG=48;
class Batch{constructor(){this.p=[];this.n=[];this.u=[];this.c=[];this.i=[];this.t=[];this.x=[];this.id=300;}
  box(w,h,d,x,y,z,col,pat=0,o={}){ const g=new THREE.BoxGeometry(w,h,d);if(o.ry)g.rotateY(o.ry);if(o.rz)g.rotateZ(o.rz);if(o.rx)g.rotateX(o.rx);g.translate(x,y,z);this.geo(g,col,pat);}
  geo(g,col,pat=0){const c=new THREE.Color();c.setStyle(col,THREE.LinearSRGBColorSpace);const b=this.p.length/3,P=g.attributes.position,N=g.attributes.normal;this.id+=7;for(let i=0;i<P.count;i++){this.p.push(P.getX(i),P.getY(i),P.getZ(i));this.n.push(N.getX(i),N.getY(i),N.getZ(i));this.u.push(0,0);this.c.push(c.r,c.g,c.b);this.i.push(this.id);this.t.push(pat);}for(const k of g.index.array)this.x.push(k+b);}
  mesh(){const g=new THREE.BufferGeometry(),f=(n,a,s)=>g.setAttribute(n,new THREE.Float32BufferAttribute(a,s));f('position',this.p,3);f('normal',this.n,3);f('uv',this.u,2);f('aCol',this.c,3);f('aId',this.i,1);f('aPat',this.t,1);g.setIndex(this.x);return mesh(g,{kind:0,vc:1});}}
export function street(){ const g=new THREE.Group(),bO=new Batch(),bL=new Batch();bL.id=5300;let b=bO; const SG=['GUPTA TYRES','PIND DHABA','SHARMA STORE','VERMA SWEETS','NOOR TAILORS','CITY MOBILES','ROYAL BAKERY','KHAN FABRICS'],SC=['#8c2f22','#24603f','#17646b','#8a4a14','#3b3f86','#22527c','#7a2350','#5a2a7a']; const signs=[];
  const wall=['#b9a7c8','#c9b48a','#93a8bd','#c49a8c','#a9b79a','#b59bb0','#c4b9a4','#8f9cb8'];
  for(const s of[-1,1]){ b=s<0?bL:bO; b.box(2.2,.17,SEG,s*6.1,.085,0,'#8d8890',2); b.box(1.9,.02,SEG,s*6.25,.18,0,'#8b8790',0); let z=-SEG/2,i=0; while(z<SEG/2-.1){ const r=hash(i*3.1+s*7+5); const w=6, h=[4.2,7.4,8.6,5.6,7.8,4.6,9.2,6.6][(i+(s>0?0:3))%8], X=s*(7.2+3), cz=z+w/2, F=s*7.2, col=wall[(i*3+(s>0?1:4))%8];
        b.box(6,h,w-.04,X,h/2,cz,col,4); b.box(.35,.22,w,F-s*.12,h-.1,cz,'#8a8290'); b.box(.30,.16,w-.1,F-s*.13,3.55,cz,'#7d7686');
        const shop=(i%3!==1); if(shop){ b.box(.10,2.35,3.1,F-s*.03,1.36,cz-.7,'#a9abb4',1); b.box(.16,.14,3.3,F-s*.06,2.58,cz-.7,'#5d5966'); for(const e of[-1,1])b.box(.18,2.5,.12,F-s*.06,1.42,cz-.7+e*1.62,'#6b6674'); const k=(i+(s>0?2:5))%8; b.box(.14,.62,3.4,F-s*.10,3.02,cz-.7,SC[k]); signs.push([k,F-s*.178,3.02,cz-.7,s]); b.box(.10,2.0,.85,F-s*.03,1.17,cz+1.75,'#4a3038'); b.box(.7,.12,3.4,F-s*.42,.24,cz-.7,'#9a95a0'); }
        else { b.box(.10,2.1,1.0,F-s*.03,1.22,cz-1.6,'#5a2f30'); b.box(.12,.12,1.2,F-s*.05,2.33,cz-1.6,'#6b6674'); for(const e of[.2,1.9]){b.box(.08,1.0,.95,F-s*.02,1.75,cz+e,'#1d2030'); for(let q=-1;q<2;q++)b.box(.05,1.0,.04,F-s*.08,1.75,cz+e+q*.24,'#3a3742');} }
        if(h>5.5){ for(const e of[-1.5,1.3]){b.box(.08,1.25,1.0,F-s*.02,4.85,cz+e,(r>.6&&e>0)?'#3a4a7c':'#1d2030'); b.box(.14,.10,1.2,F-s*.05,4.18,cz+e,'#8a8290'); b.box(.05,1.25,.05,F-s*.08,4.85,cz+e,'#6b6674');} if(i%2){b.box(.95,.12,3.6,F-s*.45,3.92,cz,'#77717f'); b.box(.05,.05,3.6,F-s*.90,4.75,cz,'#2f2b38'); for(let q=0;q<13;q++)b.box(.03,.8,.03,F-s*.90,4.35,cz-1.8+q*.3,'#2f2b38');} }
        z+=w;i++; } }
  b=bO;
  // lamps on +x side (offset 0 => z=0 and 24)
  for(const lz of[12]){ b.box(.16,7.0,.16,5.35,3.5,lz,'#6b6472'); b.box(2.5,.07,.07,4.15,6.95,lz,'#4b4654',0); b.box(.62,.09,.26,3.0,6.86,lz,'#3a3640'); const h=halo(0,'#ff9a3c',2.3);h.position.set(3.0,6.72,lz);h.userData.lamp=1;g.add(h); const em=mesh(new THREE.BoxGeometry(.46,.05,.18),{c:'#ffd890',em:1,kind:0},[3.0,6.80,lz]);g.add(em); }
  for(const [x,y]of[[5.4,6.7],[5.55,6.4],[-6.4,6.9]])for(let k=0;k<4;k++){ b.box(.025,.025,12.02,x+.0,y-.10*(k%2),-18+k*12,'#17161f',0,{}); }
  g.add(bO.mesh()); const L=new THREE.Group(); L.add(bL.mesh()); g.add(L); g.userData.L=L;
  signs.forEach(([k,x,y,z,s])=>{ const t=signTex(SG[k]);const m=mesh(new THREE.PlaneGeometry(3.1,.5),{c:'#ffffff',map:t,kind:0,id:0,em:.16},[x,y,z]);m.material.uniforms.uColor.value.copy(new THREE.Vector3(...new THREE.Color().setStyle(SC[k],THREE.LinearSRGBColorSpace).toArray()));m.rotation.y=-s*Math.PI/2;m.material.uniforms.uId.value=9000+k;(s<0?L:g).add(m); });
  return g; }
const stc={};function signTex(s){ return stc[s]??=canvasTex(768,124,(x,w,h)=>{x.font='900 82px Nunito';x.textAlign='center';x.textBaseline='middle';x.fillStyle='#f4ead2';x.fillText(s,w/2,h/2+6);}); }
export function pump(){ const g=new THREE.Group(); const o={kind:0}; const A=(w,h,d,c,p,em=0)=>g.add(mesh(new THREE.BoxGeometry(w,h,d),{c,kind:0,em},p)); 
  A(9,.75,6,'#f2f4f8',[0,5.0,0],.85); A(9.05,.22,6.05,'#e0402c',[0,4.72,0],.9); for(const s of[-1,1])A(.35,4.7,.35,'#c9ccd6',[s*3,2.35,0],.25); A(8.4,.05,5.4,'#c4cde0',[0,4.58,0],.8); for(const s of[-1,0,1])for(const z of[-1.5,1.5])A(1.5,.03,.34,'#ffffff',[s*2.6,4.545,z],1); for(const s of[-1,1]){A(.9,1.7,.6,'#e0402c',[s*1.4,.95,0],.5);A(.7,.5,.62,'#eaf4ff',[s*1.4,1.35,.02],.9);}
  const t=canvasTex(1024,170,(x,w,h)=>{x.fillStyle='#f6f8fc';x.fillRect(0,0,w,h);x.fillStyle='#17315f';x.font='900 96px Nunito';x.textAlign='center';x.textBaseline='middle';x.fillText('PETROL PUMP 24x7',w/2,h/2+8);}); g.add(mesh(new THREE.PlaneGeometry(8.6,.70),{c:'#fff',map:t,kind:0,em:1},[0,5.06,3.02])); const h=halo(2,'#bfe0ff',13);h.position.set(0,4.2,1);g.add(h);
  // road-facing canopy sign
  { const s2=mesh(new THREE.PlaneGeometry(5.6,.70),{c:'#fff',map:t,kind:0,em:1},[4.53,5.06,0]); s2.rotation.y=Math.PI/2; g.add(s2); }
  // concrete forecourt with joints, from the road edge (x=+4.65) back to the boundary
  A(18.6,.04,30,'#a19ea8',[-4.65,.02,0]); for(const z of[-12,-6,0,6,12])A(18.6,.006,.06,'#8a8792',[-4.65,.043,z]); for(const x of[-10,-5,1])A(.06,.006,29.9,'#8a8792',[x,.043,0]);
  for(const s of[-1,1])A(1.3,.008,8,'#f2f4f8',[s*1.4+s*-.0,.046,0]);
  // kerb along the road with an entry and an exit
  for(const [z0,z1] of[[-15,-9.5],[-3,3],[9.5,15]]){A(.28,.18,z1-z0,'#cfccd6',[4.5,.09,(z0+z1)/2]);for(let z=z0+.5;z<z1;z+=1)A(.29,.185,.5,'#e0b232',[4.5,.09,z]);}
  // island kerb ends (yellow/black)
  for(const s of[-1,1])for(const z of[-.62,.62]){A(1.12,.17,.12,'#e8b530',[s*1.4,.085,z]);for(const q of[-.34,0,.34])A(.12,.175,.125,'#1b1a22',[s*1.4+q,.087,z]);}
  // dispenser price displays (amber digits)
  const dt=canvasTex(256,160,(x,w,hh)=>{x.fillStyle='#0d1410';x.fillRect(0,0,w,hh);x.fillStyle='#ffb43a';x.font='900 44px monospace';x.textAlign='right';x.fillText('1284.50',w-16,58);x.fillText('12.33',w-16,118);x.fillStyle='#7fd06a';x.font='700 22px monospace';x.textAlign='left';x.fillText('RS',14,50);x.fillText('L',14,110);});
  for(const s of[-1,1])for(const f of[-1,1]){const p=mesh(new THREE.PlaneGeometry(.5,.31),{c:'#fff',map:dt,kind:0,em:1},[s*1.4,1.36,f*.312]);if(f<0)p.rotation.y=Math.PI;g.add(p);}
  // mini mart with lit glass front facing the forecourt
  A(7,3.4,6,'#e7e3ec',[-10.4,1.7,-1.5],.12); A(7.2,.55,6.2,'#e0402c',[-10.4,3.5,-1.5],.55); A(.08,2.2,4.4,'#cfe9ff',[-6.88,1.3,-1.5],.9);
  for(const z of[-3.7,-1.5,.7])A(.12,2.3,.12,'#5b5866',[-6.84,1.3,z]);
  { const mt=canvasTex(512,96,(x,w,hh)=>{x.fillStyle='#e0402c';x.fillRect(0,0,w,hh);x.fillStyle='#fff';x.font='900 62px Nunito';x.textAlign='center';x.textBaseline='middle';x.fillText('FUEL MART',w/2,hh/2+4);}); const s3=mesh(new THREE.PlaneGeometry(4.6,.5),{c:'#fff',map:mt,kind:0,em:1},[-6.78,3.5,-1.5]); s3.rotation.y=Math.PI/2; g.add(s3); }
  // air & water point
  A(.42,1.25,.42,'#1f5fbf',[-5.6,.62,6.2],.15); A(.3,.2,.06,'#9fe3ff',[-5.6,1.0,6.42],.9);
  // tall price pylon at the roadside
  A(.32,7,.32,'#c9ccd6',[3.9,3.5,-10.5]); A(2.1,3.4,.36,'#f4f6fa',[3.9,5.6,-10.5],.6);
  { const pt=canvasTex(320,520,(x,w,hh)=>{x.fillStyle='#f4f6fa';x.fillRect(0,0,w,hh);x.fillStyle='#e0402c';x.fillRect(0,0,w,120);x.fillStyle='#fff';x.font='900 54px Nunito';x.textAlign='center';x.fillText('PETROL',w/2,58);x.fillText('PUMP',w/2,108);
      x.fillStyle='#17315f';x.font='900 40px Nunito';x.textAlign='left';x.fillText('PETROL',18,200);x.fillText('DIESEL',18,300);x.fillText('CNG',18,400);x.fillStyle='#0d1410';for(const yy of[160,260,360])x.fillRect(176,yy,128,56);x.fillStyle='#ffb43a';x.font='900 38px monospace';x.textAlign='right';x.fillText('104.2',298,201);x.fillText('92.15',298,301);x.fillText('76.59',298,401);x.fillStyle='#17315f';x.font='900 34px Nunito';x.textAlign='center';x.fillText('OPEN 24x7',w/2,490);});
    for(const f of[-1,1]){const p=mesh(new THREE.PlaneGeometry(1.95,3.2),{c:'#fff',map:pt,kind:0,em:.9},[3.9,5.6,-10.5+f*.19]);if(f<0)p.rotation.y=Math.PI;g.add(p);} }
  // boundary wall and trees behind the station
  A(.3,1.1,30,'#b9b2a6',[-14,.55,0]); for(const s of[-1,1])A(9,1.1,.3,'#b9b2a6',[-9.5,.55,s*15]);
  for(let z=-13;z<=13;z+=4.3){ A(.28,2.4,.28,'#5a3e2c',[-13.2,1.2,z]); g.add(mesh(new THREE.SphereGeometry(1.35,14,10),{c:'#2e5a3c',kind:0},[-13.2,3.2,z])); }
  return g; }
