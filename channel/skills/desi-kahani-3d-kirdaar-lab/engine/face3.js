// Desi Kahani 3D engine - made by Kirdaar Lab. Big expressive faces ("v3"): tall eyes, skin lids, 3D brows, 3D moustache, large mouth.
// Eye size is measured against the head: eye width ~.27 and height ~.32 of the head's width.
import {clamp,lerp} from './core.js';
export const E3=S=>{const o=(S.ex||.05)<.052;return{rx:.0410,ry:.0480,ex:o?.0505:.0570,ey:.010,rest:.13,...(S.lash?{rx:.0420,ry:.0490,rest:.10}:{}),...(S.e3||{})};};
// how open the eye is for this feeling: 1 = full circle
export const eyeH=f=>f.small?(f.tear?1.02:1.08):1;
export function drawFace3(x,w,h,f,S){ x.clearRect(0,0,w,h);const k=w/.30,X=m=>w/2+m*k,Y=m=>h/2-m*k,f0={gx:0,gy:0,lid:0,brow:0,browA:0,open:0,wide:1,round:0,sad:0,sweat:0,squint:0,tear:0,...f};x.lineCap='round';x.lineJoin='round';
 const e=E3(S),wm=!!S.lash,ink='#150b0d',mY=S.my??(S.mous?-.0970:-.0900),sad=clamp(f0.sad,-1.5,1.5);
 const soft=(cx,cy,r,c,a,sy=1)=>{x.save();x.translate(X(cx),Y(cy));x.scale(1,sy);const g=x.createRadialGradient(0,0,0,0,0,r*k);g.addColorStop(0,`rgba(${c},${a})`);g.addColorStop(1,`rgba(${c},0)`);x.fillStyle=g;x.fillRect(-r*k,-r*k,2*r*k,2*r*k);x.restore();};
 const up=clamp(-sad)*.006; // cheeks rise with a smile
 for(const s of[-1,1])soft(s*.086,-.062+up,.042,'222,70,48',wm?.42:.30,.80);
 soft(0,.085,.070,'255,214,160',.14,.6);soft(0,mY-.038,.030,'92,36,18',.20,.5);
 if(S.stubble)for(const s of[-1,0,1])soft(s*.05,mY-.02,.07,'40,24,22',.30,.8);
 if(S.beard){x.fillStyle=S.beard;x.beginPath();x.moveTo(X(-.150),Y(-.005));x.quadraticCurveTo(X(-.112),Y(-.058),X(-.055),Y(-.066));x.quadraticCurveTo(X(0),Y(-.056),X(.055),Y(-.066));x.quadraticCurveTo(X(.112),Y(-.058),X(.150),Y(-.005));x.lineTo(X(.150),Y(-.2));x.lineTo(X(-.150),Y(-.2));x.fill();x.fillStyle=S.lid;x.beginPath();x.ellipse(X(0),Y(mY),.046*k,.026*k,0,0,7);x.fill();}
 const wide=eyeH(f0),rest=f0.small?(f0.tear?.10:0):e.rest*(1-clamp(f0.brow)*.7)+clamp(-f0.brow)*.12,lid=clamp(Math.max(f0.lid*.92+(f0.lid<.9?rest*(1-f0.lid):0),f0.lid>.9?1:0)),sq=clamp(f0.squint*.9+clamp(-sad-.3)*.22);
 for(const s of[-1,1]){ const cx=X(s*e.ex),cy=Y(e.ey),rx=e.rx*k*(f0.small?1.04:1),ry=e.ry*k*wide;
  soft(s*e.ex,e.ey,e.rx*1.55,'110,40,18',.30,e.ry/e.rx);
  const ly=lerp(cy-ry,cy+ry*.62,lid),by=lerp(cy+ry,cy+ry*.30,sq),tilt=f0.browA*s*rx*.20*(1-lid)*(f0.small&&!f0.tear?.3:1); // lid line follows the brow: angry = down inside, sad = down outside
  if(lid>.93){ x.fillStyle=S.lid;x.beginPath();x.ellipse(cx,cy,rx,ry,0,0,7);x.fill();soft(s*e.ex,e.ey+.01,e.rx,'255,210,160',.16,.8);x.strokeStyle=ink;x.lineWidth=.0062*k;x.beginPath();x.moveTo(cx-rx*.96,cy+ry*.22);x.quadraticCurveTo(cx,cy+ry*(.62+.2*clamp(sad)-.95*clamp(-sad-.4)),cx+rx*.96,cy+ry*.22);x.stroke();if(wm)for(const q of[.55,.95]){x.lineWidth=.0040*k;x.beginPath();x.moveTo(cx+s*rx*q,cy+ry*(.46-.24*q));x.lineTo(cx+s*rx*(q+.26),cy+ry*(.66-.26*q));x.stroke();} }
  else{ x.save();x.beginPath();x.ellipse(cx,cy,rx,ry,0,0,7);x.clip();
   let g=x.createRadialGradient(cx,cy+ry*.1,rx*.5,cx,cy,ry*1.05);g.addColorStop(0,'#ffffff');g.addColorStop(.75,'#fbf5ee');g.addColorStop(1,'#d8c2b6');x.fillStyle=g;x.fillRect(cx-rx,cy-ry,2*rx,2*ry);
   const ir=rx*(S.iris||.66)*(f0.small?(f0.tear?.95:.84):1),ix=cx+f0.gx*rx*.42,iy=cy+ry*.04-f0.gy*ry*.36;
   x.fillStyle=S.ic[1];x.beginPath();x.arc(ix,iy,ir,0,7);x.fill();
   g=x.createRadialGradient(ix,iy+ir*.55,ir*.05,ix,iy+ir*.15,ir*.92);g.addColorStop(0,S.ic[2]||'#b8743c');g.addColorStop(.6,S.ic[0]);g.addColorStop(1,S.ic[1]);x.fillStyle=g;x.beginPath();x.arc(ix,iy,ir*.88,0,7);x.fill();
   x.fillStyle='#090405';x.beginPath();x.arc(ix,iy,ir*(f0.small?.44:.54),0,7);x.fill();
   x.fillStyle='#fff';x.beginPath();x.ellipse(ix-ir*.36,iy-ir*.40,ir*.29,ir*.33,-.5,0,7);x.fill();x.beginPath();x.arc(ix+ir*.40,iy+ir*.42,ir*.15,0,7);x.fill();
   x.fillStyle='rgba(60,24,26,.26)';x.beginPath();x.moveTo(cx-rx*1.1,cy-ry*1.2);x.lineTo(cx+rx*1.1,cy-ry*1.2);x.lineTo(cx+rx*1.1,ly-tilt+ry*.24);x.quadraticCurveTo(cx,ly+ry*.02,cx-rx*1.1,ly+tilt+ry*.24);x.fill();
   if(f0.tear){x.fillStyle=`rgba(196,230,255,${.80*f0.tear})`;x.beginPath();x.ellipse(cx,cy+ry*.98,rx*.86,ry*.20,0,0,7);x.fill();}
   // upper and lower skin lids
   x.fillStyle=S.lid;x.beginPath();x.moveTo(cx-rx*1.1,cy-ry*1.2);x.lineTo(cx+rx*1.1,cy-ry*1.2);x.lineTo(cx+rx*1.1,ly-tilt+ry*.16);x.quadraticCurveTo(cx,ly-ry*.10,cx-rx*1.1,ly+tilt+ry*.16);x.closePath();x.fill();
   if(sq>.03){x.beginPath();x.moveTo(cx-rx*1.1,cy+ry*1.2);x.lineTo(cx+rx*1.1,cy+ry*1.2);x.lineTo(cx+rx*1.1,by+ry*.10);x.quadraticCurveTo(cx,by-ry*.16,cx-rx*1.1,by+ry*.10);x.fill();x.strokeStyle='rgba(50,18,16,.85)';x.lineWidth=.0026*k;x.beginPath();x.moveTo(cx+rx*1.1,by+ry*.10);x.quadraticCurveTo(cx,by-ry*.16,cx-rx*1.1,by+ry*.10);x.stroke();}
   if(lid>.03){x.strokeStyle=ink;x.lineWidth=(wm?.0092:.0068)*k;x.beginPath();x.moveTo(cx+rx*1.1,ly-tilt+ry*.16);x.quadraticCurveTo(cx,ly-ry*.10,cx-rx*1.1,ly+tilt+ry*.16);x.stroke();}
   x.restore();
   x.strokeStyle='rgba(44,16,14,.92)';x.lineWidth=.0022*k;x.beginPath();x.ellipse(cx,cy,rx,ry,0,0,7);x.stroke();
   if(lid<=.03){x.strokeStyle=ink;x.lineWidth=(wm?.0066:.0048)*k;x.beginPath();x.ellipse(cx,cy,rx,ry,0,Math.PI*1.10,Math.PI*1.90);x.stroke();}
   if(wm){ const yy=Math.max(ly+ry*.16-tilt*s,cy-ry*.62),q=Math.sqrt(Math.max(0,1-((yy-cy)/ry)**2))*rx;x.strokeStyle=ink;for(const [a,l,d]of[[0,.34,.30],[.16,.30,.14]]){x.lineWidth=.0050*k;x.beginPath();x.moveTo(cx+s*q*(1+a*.10),yy+ry*a);x.quadraticCurveTo(cx+s*(q+rx*l*.7),yy+ry*(a-d*.3),cx+s*(q+rx*l),yy+ry*(a-d));x.stroke();} }
  }
  if(f0.tear){const q=((f0.sweatY||0)+(s>0?.45:0))%1,tx=cx+s*rx*.25,y0=cy+ry*.96,ty=y0+(.012+q*.075)*k;x.strokeStyle=`rgba(206,234,255,${.72*f0.tear})`;x.lineWidth=.0075*k;x.beginPath();x.moveTo(tx,y0);x.quadraticCurveTo(tx+s*.008*k,(y0+ty)/2,tx+s*.004*k,ty);x.stroke();x.fillStyle=`rgba(240,249,255,${.97*f0.tear})`;x.beginPath();x.ellipse(tx+s*.004*k,ty,.0068*k,.0092*k,0,0,7);x.fill();}
 }
 if(f0.browA>.5){x.strokeStyle='rgba(80,28,16,.75)';x.lineWidth=.0034*k;for(const s of[-1,1]){x.beginPath();x.moveTo(X(s*.0075),Y(.082));x.quadraticCurveTo(X(s*.011),Y(.070),X(s*.0085),Y(.058));x.stroke();}}
 if((f0.browA<-.6&&!S.young)||S.wrinkle){x.strokeStyle='rgba(96,38,20,.42)';x.lineWidth=.0026*k;for(const q of[0,1]){x.beginPath();x.moveTo(X(-.030+.006*q),Y(.104+.013*q));x.quadraticCurveTo(X(0),Y(.110+.013*q),X(.030-.006*q),Y(.104+.013*q));x.stroke();}}
 if(S.nosepin){x.fillStyle='#ffd84a';x.beginPath();x.arc(X(.0205),Y(-.0420),.0042*k,0,7);x.fill();}
 if(S.wrinkle||(!S.young&&(sad<-.9||sad>.9))){x.strokeStyle='rgba(96,38,20,.50)';x.lineWidth=.0030*k;for(const s of[-1,1]){x.beginPath();x.moveTo(X(s*.034),Y(-.056));x.quadraticCurveTo(X(s*.058),Y(-.072),X(s*.054),Y(mY-.006));x.stroke();}}
 if(S.bindi){x.fillStyle='#d0112c';x.beginPath();x.arc(X(0),Y(S.bindiY??.076),.0100*k,0,7);x.fill();x.fillStyle='#f6c453';x.beginPath();x.arc(X(0),Y((S.bindiY??.076)+.0165),.0030*k,0,7);x.fill();}
 // mouth: a third of the face wide, opens like the voice
 const o=clamp(f0.open),rd=clamp(f0.round),st=clamp(f0.stretch||0),W=(.0400*(S.mw||1)*(1-.42*rd+.16*st+.14*clamp(-sad)))*k,c=sad*.0105*k,H=(.0440*o*(1-.30*st)+(o>.03?.003:0))*k,cy=Y(mY),co=cy+c*.8,lT=(wm?.0092:.0058)*k,cu=cy-c*.45-H*.30,cl=cy-c*.45+H*.80;
 if(H>.0022*k){ const P=()=>{x.beginPath();x.moveTo(X(0)-W,co);x.bezierCurveTo(X(0)-W*.62,cu-H*.16,X(0)-W*.25,cu-H*.20,X(0),cu-H*.10);x.bezierCurveTo(X(0)+W*.25,cu-H*.20,X(0)+W*.62,cu-H*.16,X(0)+W,co);x.bezierCurveTo(X(0)+W*.72,cl+H*.42,X(0)-W*.72,cl+H*.42,X(0)-W,co);x.closePath();};
  P();x.strokeStyle=S.lip;x.lineWidth=lT*2;x.stroke();x.fillStyle='#35090f';x.fill();x.save();P();x.clip();x.fillStyle='#d9535c';x.beginPath();x.ellipse(X(0),cl+H*.16,W*.58,H*.40,0,0,7);x.fill();x.fillStyle='#fffaf2';const th=Math.min(H*.36,.0115*k);x.beginPath();x.roundRect(X(0)-W*.78,cu-H*.20,W*1.56,th+H*.12,th*.45);x.fill();if(f0.browA>.8&&o>.25){x.beginPath();x.roundRect(X(0)-W*.6,cl+H*.10-th*.5,W*1.2,th,th*.4);x.fill();}x.restore();P();x.strokeStyle='rgba(38,10,12,.95)';x.lineWidth=.0024*k;x.stroke(); }
 else{ if(wm){x.fillStyle=S.lip;x.beginPath();x.moveTo(X(0)-W*.92,co);x.bezierCurveTo(X(0)-W*.5,cu-lT*.9,X(0)-W*.2,cu-lT*1.45,X(0),cu-lT*.75);x.bezierCurveTo(X(0)+W*.2,cu-lT*1.45,X(0)+W*.5,cu-lT*.9,X(0)+W*.92,co);x.bezierCurveTo(X(0)+W*.5,cl+lT*1.5,X(0)-W*.5,cl+lT*1.5,X(0)-W*.92,co);x.fill();}
  else soft(0,mY-.012,.030,'120,34,24',.34,.4);
  x.strokeStyle='rgba(44,12,14,.96)';x.lineWidth=(wm?.0036:.0052)*k;x.beginPath();x.moveTo(X(0)-W,co);x.bezierCurveTo(X(0)-W*.45,cu,X(0)+W*.45,cu,X(0)+W,co);x.stroke(); }
 for(const s of[-1,1]){x.strokeStyle='rgba(84,30,18,.60)';x.lineWidth=.0030*k;x.beginPath();x.moveTo(X(0)+s*W*1.05,co-.004*k);x.quadraticCurveTo(X(0)+s*W*1.12,co,X(0)+s*W*1.05,co+.004*k);x.stroke();}
 if(f0.sweat>.2){const q=f0.sweatY||0,d=(a,b,r,z)=>{x.fillStyle=`rgba(236,247,255,${.95*clamp(f0.sweat)*(z<.9?1:(1-z)*10)})`;x.beginPath();x.moveTo(X(a),Y(b)-r*2.1*k);x.quadraticCurveTo(X(a)+r*1.2*k,Y(b)-r*.3*k,X(a)+r*k,Y(b)+r*.2*k);x.arc(X(a),Y(b)+r*.2*k,r*k,0,Math.PI);x.quadraticCurveTo(X(a)-r*1.2*k,Y(b)-r*.3*k,X(a),Y(b)-r*2.1*k);x.fill();};d(.108,.072-.060*q,.0062,q);d(-.110,.066-.050*((q+.5)%1),.0052,(q+.5)%1);}
}
// clothes painted once on the torso. P(x,y): metres on the chest as the camera sees it -> canvas pixel.
export function paintTorso(S,P,n){ return (x,w,h)=>{ const k=w/1.07,c=S.cloth3||{},L=(a)=>{x.beginPath();a.forEach(([X,Y],i)=>{const q=P(X,Y);i?x.lineTo(...q):x.moveTo(...q);});},line=(a,col,lw)=>{L(a);x.strokeStyle=col;x.lineWidth=lw*k;x.stroke();},fill=(a,col)=>{L(a);x.closePath();x.fillStyle=col;x.fill();},dot=(X,Y,r,col)=>{const q=P(X,Y);x.fillStyle=col;x.beginPath();x.arc(q[0],q[1],r*k,0,7);x.fill();};
  x.lineCap=x.lineJoin='round';x.fillStyle=S.top;x.fillRect(0,0,w,h);const arc=(rx,y0,d,m=24)=>Array.from({length:m+1},(_,i)=>{const a=(i/m*2-1);return[rx*Math.sin(a*Math.PI/2),y0-d*Math.cos(a*Math.PI/2)];});
  if(c.butti)for(let r=0;r<26;r++)for(let i=0;i<20;i++){const X=(i+(r%2)*.5)/20*w,Y=(r+.5)/26*h;x.fillStyle=c.butti;x.beginPath();x.ellipse(X,Y,.0050*k,.0085*k,0,0,7);x.fill();}
  if(c.stripe)for(let i=0;i<w;i+=.040*k){x.fillStyle=c.stripe;x.fillRect(i,0,.007*k,h);}
  if(c.check){x.fillStyle=c.check;for(let i=0;i<w;i+=.046*k)x.fillRect(i,0,.0028*k,h);for(let i=0;i<h;i+=.046*k)x.fillRect(0,i,w,.0028*k);}
  const top=.600;
  if(c.vest){ const v=c.vest,B=v.base,y0=.315;fill([[-.088,top],[-.060,.49],[-.022,y0+.04],[0,y0],[.022,y0+.04],[.060,.49],[.088,top]],B);line([[0,.53],[0,y0]],'rgba(90,60,30,.55)',.0035);for(const y of[.50,.445,.39])dot(0,y,.0062,v.btn);line([[-.088,top],[-.060,.49],[-.022,y0+.04],[0,y0],[.022,y0+.04],[.060,.49],[.088,top]],v.edge,.010);line([[0,y0],[0,-.16]],v.edge,.005);for(let i=0;i<4;i++){const y=y0-.050-i*.085;dot(.016,y,.0098,'rgba(20,6,8,.5)');dot(.016,y+.001,.0084,v.btn);}fill([[.070,.392],[.128,.400],[.128,.384],[.070,.376]],v.edge);fill([[.080,.395],[.092,.428],[.100,.404],[.110,.430],[.120,.399]],v.sq);for(const s of[-1,1])line([[s*.050,.075],[s*.125,.092]],v.edge,.009); }
  if(c.neck){ const [rx,d]=c.neck,A=arc(rx,top,d);fill(A,n);fill(A.map(([X,Y])=>[X,Y]).concat([[rx,top]]),n);line(A.map(([X,Y])=>[X*.86,Y+.020]),'rgba(90,34,16,.30)',.010);line(A,c.trim,.012);if(c.trim2)line(arc(rx+.014,top,d+.014),c.trim2,.0045);}
  if(c.yoke){ const Y0=top-c.neck[1]-.012;line([[0,Y0],[0,Y0-.17]],c.yoke,.030);line([[0,Y0],[0,Y0-.17]],S.top,.019);for(let i=0;i<5;i++)dot(0,Y0-.016-i*.034,.0068,c.yoke);for(const s of[-1,1])for(let i=0;i<5;i++){dot(s*.030,Y0-.010-i*.036,.0052,c.yoke);} }
  if(c.mala){ const A=arc(c.mala[0],top,c.mala[1],44);A.forEach(([X,Y],i)=>dot(X,Y,.0046,i%4===0?'#f0c04a':'#1a1014'));dot(0,top-c.mala[1]-.008,.0135,'#a87418');dot(0,top-c.mala[1]-.008,.0110,'#f2c64e'); }
  if(c.hoodie){ const q=c.hoodie;line([[-.10,-.02],[-.075,.085],[.075,.085],[.10,-.02]],q.line,.0055);for(const s of[-1,1]){line([[s*.034,.56],[s*.040,.47],[s*.036,.405+.02*s]],'#f4ead8',.0090);dot(s*.036,.400+.02*s,.0090,'#f4ead8');}
   if(q.num){const a=P(0,.262),sc=k*.00100;x.save();x.translate(a[0],a[1]);x.textAlign='center';x.textBaseline='middle';x.font=`900 ${Math.round(150*sc)}px Nunito`;x.lineJoin='round';x.lineWidth=20*sc;x.strokeStyle=q.line;x.strokeText(q.num,0,0);x.fillStyle=q.col;x.fillText(q.num,0,0);x.restore();} }
  if(c.shirt){ const q=c.shirt;line([[0,.56],[0,-.2]],q.line,.0040);line([[.016,.56],[.016,-.2]],q.line,.0022);for(let i=0;i<7;i++)dot(.008,.48-i*.085,.0068,q.btn);line([[.060,.40],[.060,.325],[.094,.310],[.128,.325],[.128,.40],[.060,.40]],q.line,.0036); }
 }; }
