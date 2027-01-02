// Desi Kahani 3D engine - made by Kirdaar Lab. Faces for "look":"premium": almond eyes, soft skin shading, real lips, lip shapes that follow the word.
import {clamp,lerp} from './core.js';
export function drawFace2(x,w,h,f,S){ x.clearRect(0,0,w,h);const k=w/.30,X=m=>w/2+m*k,Y=m=>h/2-m*k,f0={gx:0,gy:0,lid:0,brow:0,browA:0,open:0,wide:1,round:0,sad:0,sweat:0,squint:0,tear:0,...f};x.lineCap='round';x.lineJoin='round';
 const round=S.ex>.052,ex=round?.0530:.0490,ey=.006,A=(S.lash?.0350:.0325)*k,wm=!!S.lash,LO=(S.low||0)*.6,ink='#1a0e10',mY=-.0800-LO;
 const soft=(cx,cy,r,c,a,sy=1)=>{x.save();x.translate(X(cx),Y(cy));x.scale(1,sy);const g=x.createRadialGradient(0,0,0,0,0,r*k);g.addColorStop(0,`rgba(${c},${a})`);g.addColorStop(1,`rgba(${c},0)`);x.fillStyle=g;x.fillRect(-r*k,-r*k,2*r*k,2*r*k);x.restore();};
 for(const s of[-1,1]){ soft(s*.072,-.046,.040,'226,92,66',wm?.30:.20,.8);soft(s*.074,-.028,.020,'255,214,170',.16,.6); }          // cheeks + light on the cheekbone
 soft(0,.066,.060,'255,214,170',.10,.6);soft(0,-.006,.012,'255,220,180',.30,2.6);for(const s of[-1,1])soft(s*.016,-.004,.016,'92,36,18',.20,2.0);soft(0,-.052-LO*.5,.022,'92,36,18',.26,.45);soft(0,mY-.026,.026,'92,36,18',.24,.5);
 if(S.stubble)for(const s of[-1,0,1])soft(s*.05,mY-.02,.06,'40,24,22',.24,.7);
 if(S.beard){x.fillStyle=S.beard;x.beginPath();x.moveTo(X(-.150),Y(-.010));x.quadraticCurveTo(X(-.112),Y(-.052-LO),X(-.060),Y(-.060-LO));x.quadraticCurveTo(X(0),Y(-.050-LO),X(.060),Y(-.060-LO));x.quadraticCurveTo(X(.112),Y(-.052-LO),X(.150),Y(-.010));x.lineTo(X(.150),Y(-.2));x.lineTo(X(-.150),Y(-.2));x.fill();x.fillStyle=S.lid;x.beginPath();x.ellipse(X(0),Y(mY),.040*k,.020*k,0,0,7);x.fill();}
 const lid=clamp(f0.lid),wide=f0.small?1.14:1,hT=.0262*k*wide,hB=.0190*k*(1-.55*f0.squint);
 for(const s of[-1,1]){ const cx=X(s*ex),cy=Y(ey),top=lerp(-hT,hB*.78,lid*.98),ang=f0.browA*.0045*k*(1-lid),iX=cx-s*A,oX=cx+s*A,iY=cy+.0035*k,oY=cy-.0035*k;
  const upper=(d=0,out=0)=>{x.moveTo(iX-s*out,iY+d*.3);x.bezierCurveTo(cx-s*A*.62,cy+top*1.30+ang+d,cx+s*A*.42,cy+top*1.38-ang*.5+d,oX+s*out,oY+d*.3);};
  const lower=()=>x.bezierCurveTo(cx+s*A*.60,cy+hB*1.28,cx-s*A*.45,cy+hB*1.30,iX,iY);
  {const g=x.createRadialGradient(cx,cy,A*.5,cx,cy,A*1.45);g.addColorStop(0,'rgba(88,32,18,.34)');g.addColorStop(1,'rgba(88,32,18,0)');x.fillStyle=g;x.beginPath();x.ellipse(cx,cy-.003*k,A*1.45,A*1.25,0,0,7);x.fill();}
  if(lid<.93){x.save();x.beginPath();upper();lower();x.closePath();x.clip();
   let g=x.createRadialGradient(cx,cy,A*.3,cx,cy,A*1.05);g.addColorStop(0,'#fffdfa');g.addColorStop(.7,'#f6eee8');g.addColorStop(1,'#cdb3a9');x.fillStyle=g;x.fillRect(cx-A*1.1,cy-hT*1.5,A*2.2,hT*3);
   const ir=.0196*k*(f0.small?.90:1),ix=cx+f0.gx*A*.46,iy=cy-.0015*k-f0.gy*.010*k;
   g=x.createRadialGradient(ix,iy+ir*.35,ir*.10,ix,iy,ir);g.addColorStop(0,'#a8683a');g.addColorStop(.55,S.ic[0]);g.addColorStop(.86,S.ic[1]);g.addColorStop(1,'#120806');x.fillStyle=g;x.beginPath();x.arc(ix,iy,ir,0,7);x.fill();
   x.strokeStyle='rgba(236,170,110,.22)';x.lineWidth=ir*.035;for(let i=0;i<30;i++){const a=i/30*6.283;x.beginPath();x.moveTo(ix+Math.cos(a)*ir*.50,iy+Math.sin(a)*ir*.50);x.lineTo(ix+Math.cos(a)*ir*.82,iy+Math.sin(a)*ir*.82);x.stroke();}
   x.fillStyle='#070303';x.beginPath();x.arc(ix,iy,ir*(f0.small?.40:.47),0,7);x.fill();
   x.fillStyle='#fff';x.beginPath();x.ellipse(ix-ir*.34,iy-ir*.36,ir*.25,ir*.29,-.5,0,7);x.fill();x.fillStyle='rgba(255,255,255,.75)';x.beginPath();x.arc(ix+ir*.38,iy+ir*.40,ir*.12,0,7);x.fill();
   x.strokeStyle='rgba(44,16,18,.34)';x.lineWidth=.011*k;x.beginPath();upper(.002*k);x.stroke();
   x.fillStyle='rgba(206,110,98,.75)';x.beginPath();x.arc(iX+s*.002*k,iY,.0030*k,0,7);x.fill();
   if(f0.tear){x.fillStyle=`rgba(226,242,255,${.62*f0.tear})`;x.beginPath();x.ellipse(cx,cy+hB*.86,A*.72,.0036*k,0,0,7);x.fill();} x.restore();}
  // lids: crease, lash line that gets thicker outside, soft lower line
  x.strokeStyle='rgba(84,32,18,.55)';x.lineWidth=.0022*k;x.beginPath();x.moveTo(iX+s*A*.18,cy-hT*.92);x.bezierCurveTo(cx-s*A*.3,cy-hT*1.50+lid*hT*.25,cx+s*A*.5,cy-hT*1.50+lid*hT*.25,oX+s*A*.04,oY-hT*.42);x.stroke();
  x.strokeStyle=ink;x.lineWidth=(wm?.0046:.0034)*k;x.beginPath();upper();x.stroke();x.lineWidth=(wm?.0062:.0044)*k;x.beginPath();x.moveTo(cx+s*A*.42,cy+top*.90-ang*.3);x.quadraticCurveTo(cx+s*A*.80,cy+top*.58,oX,oY);x.stroke();
  if(wm){x.lineWidth=.0036*k;x.beginPath();x.moveTo(oX-s*.001*k,oY);x.quadraticCurveTo(oX+s*.006*k,oY-.003*k,oX+s*.011*k,oY-.010*k*(1-lid*1.5));x.moveTo(cx+s*A*.74,cy+top*.66);x.lineTo(cx+s*A*.98,cy+top*.95-.003*k);x.stroke();}
  x.strokeStyle='rgba(70,26,18,.60)';x.lineWidth=.0019*k;x.beginPath();x.moveTo(oX,oY);lower();x.stroke();
  // brow: a shape, thick inside, thin outside
  const by=cy-hT-(.0155+f0.brow*.0085)*k,a=f0.browA*.0105*k,bw=S.bw*k*(wm?.95:1.25),ix0=cx-s*A*.92,ox=cx+s*A*1.16;x.fillStyle=S.brow;x.beginPath();x.moveTo(ix0,by+a+bw*.45);x.quadraticCurveTo(ix0-s*.002*k,by+a-bw*.2,ix0+s*.004*k,by+a-bw*.50);x.quadraticCurveTo(cx+s*A*.30,by-.0105*k-bw*.35-a*.25,ox,by+.0035*k-a*.55);x.quadraticCurveTo(cx+s*A*.32,by-.0045*k+bw*.30-a*.15,ix0,by+a+bw*.45);x.fill();
  if(f0.browA>.5){x.strokeStyle='rgba(90,34,20,.55)';x.lineWidth=.0022*k;x.beginPath();x.moveTo(X(s*.0065),Y(.050));x.lineTo(X(s*.0075),Y(.034));x.stroke();}
  if(f0.tear){const q=((f0.sweatY||0)+(s>0?.45:0))%1,ty=cy+hB*1.1+q*.060*k;x.strokeStyle=`rgba(214,236,255,${.50*f0.tear})`;x.lineWidth=.0036*k;x.beginPath();x.moveTo(cx+s*A*.10,cy+hB*1.0);x.quadraticCurveTo(cx+s*A*.24,cy+hB+.02*k,cx+s*A*.20,ty);x.stroke();x.fillStyle=`rgba(236,247,255,${.95*f0.tear})`;x.beginPath();x.ellipse(cx+s*A*.20,ty,.0036*k,.0052*k,0,0,7);x.fill();}
 }
 // nostrils
 x.fillStyle='rgba(70,24,16,.70)';for(const s of[-1,1]){x.beginPath();x.ellipse(X(s*.0068),Y(-.0440-LO*.5),.0032*k,.0017*k,s*.5,0,7);x.fill();}
 if(S.nosepin){x.fillStyle='#ffe08a';x.beginPath();x.arc(X(.0135),Y(-.0355-LO*.5),.0028*k,0,7);x.fill();}
 const sad=f0.sad;if(S.wrinkle||sad<-.9||sad>1.1){x.strokeStyle=`rgba(96,40,24,${S.wrinkle?.5:.30})`;x.lineWidth=.0022*k;for(const s of[-1,1]){x.beginPath();x.moveTo(X(s*.024),Y(-.046-LO));x.quadraticCurveTo(X(s*.043),Y(-.058-LO),X(s*.045),Y(-.078-LO));x.stroke();if(S.wrinkle){x.beginPath();x.moveTo(X(s*.090),Y(.002));x.lineTo(X(s*.102),Y(-.004));x.stroke();}}}
 if(S.bindi){x.fillStyle='#c0142f';x.beginPath();x.arc(X(0),Y(.050),.0054*k,0,7);x.fill();}
 // mouth: corner height follows the feeling, opening follows the voice
 const o=clamp(f0.open),rd=clamp(f0.round),st=clamp(f0.stretch||0),W=(.0300*(1-.36*rd+.16*st+.10*clamp(-sad)))*k,c=clamp(sad,-1.5,1.5)*.0072*k,H=(.0235*o*(1-.35*st)+.002*(o>.03?1:0))*k,cy=Y(mY),uL=(wm?.0070:.0050)*k,lL=(wm?.0088:.0064)*k,cu=cy-c*.35-H*.28,cl=cy-c*.35+H*.95;
 const lip=S.lip;const co=cy+c*.75;
 x.fillStyle=lip;x.globalAlpha=wm?1:.72;x.beginPath();x.moveTo(X(0)-W,co);x.bezierCurveTo(X(0)-W*.55,cu-uL*.9,X(0)-W*.22,cu-uL*1.45,X(0),cu-uL*.72);x.bezierCurveTo(X(0)+W*.22,cu-uL*1.45,X(0)+W*.55,cu-uL*.9,X(0)+W,co);x.bezierCurveTo(X(0)+W*.55,cl+lL*1.35,X(0)-W*.55,cl+lL*1.35,X(0)-W,co);x.fill();x.globalAlpha=1;
 x.fillStyle='rgba(255,196,180,.30)';x.beginPath();x.ellipse(X(0),cl+lL*.50,W*.34,lL*.22,0,0,7);x.fill();
 if(H>.0015*k){x.save();x.beginPath();x.moveTo(X(0)-W*.90,co);x.bezierCurveTo(X(0)-W*.45,cu-H*.10,X(0)+W*.45,cu-H*.10,X(0)+W*.90,co);x.bezierCurveTo(X(0)+W*.50,cl+H*.22,X(0)-W*.50,cl+H*.22,X(0)-W*.90,co);x.closePath();x.fillStyle='#3a0d12';x.fill();x.clip();x.fillStyle='#c4525a';x.beginPath();x.ellipse(X(0),cl+H*.12,W*.52,H*.42,0,0,7);x.fill();x.fillStyle='#fbf5ee';const th=Math.min(H*.34,.0075*k);x.beginPath();x.roundRect(X(0)-W*.66,cu-H*.10-th*.2,W*1.32,th*1.25,th*.5);x.fill();if(f0.browA>.8&&o>.3)x.fillRect(X(0)-W*.5,cl+H*.05-th*.55,W,th*.6);x.restore();}
 else{x.strokeStyle='rgba(58,16,16,.92)';x.lineWidth=.0026*k;x.beginPath();x.moveTo(X(0)-W,co);x.quadraticCurveTo(X(0)-W*.4,cu,X(0),cu+.0008*k);x.quadraticCurveTo(X(0)+W*.4,cu,X(0)+W,co);x.stroke();}
 for(const s of[-1,1]){x.fillStyle='rgba(84,30,18,.42)';x.beginPath();x.arc(X(0)+s*W*1.04,co,.0026*k,0,7);x.fill();}
 if(S.mous){const q=cu-uL*.5-.0062*k;x.save();x.translate(0,q);x.scale(1,.74);x.translate(0,-q);x.fillStyle=S.mous;x.beginPath();x.moveTo(X(-.041),q+.0075*k);x.bezierCurveTo(X(-.030),q-.006*k,X(-.012),q-.0155*k,X(0),q-.0095*k);x.bezierCurveTo(X(.012),q-.0155*k,X(.030),q-.006*k,X(.041),q+.0075*k);x.bezierCurveTo(X(.026),q+.004*k,X(.012),q-.001*k,X(0),q-.0005*k);x.bezierCurveTo(X(-.012),q-.001*k,X(-.026),q+.004*k,X(-.041),q+.0075*k);x.fill();x.restore();}
 if(f0.sweat>.2){const q=f0.sweatY||0;x.fillStyle=`rgba(224,242,255,${.85*clamp(f0.sweat)*(q<.9?1:(1-q)*10)})`;x.beginPath();x.ellipse(X(.096),Y(.060-.050*q),.0034*k,.0052*k,0,0,7);x.fill();x.beginPath();x.ellipse(X(-.097),Y(.058-.040*((q+.5)%1)),.0028*k,.0042*k,0,0,7);x.fill();}
}
// letter being spoken -> [jaw, round, stretch]
const VZ={a:[1,0,.1],e:[.62,0,.7],i:[.42,0,1],o:[.85,.8,0],u:[.5,1,0],m:[.02,0,0],b:[.02,0,0],p:[.02,0,0],v:[.18,.1,.2],w:[.3,.9,0],f:[.15,0,.2],y:[.4,0,.7],r:[.45,.3,.1],l:[.5,0,.3],s:[.22,0,.6],t:[.35,0,.3],d:[.35,0,.3],n:[.35,0,.2],k:[.45,0,.2],g:[.45,0,.2],h:[.65,0,.1],j:[.3,.4,.2],c:[.3,.3,.3],z:[.25,0,.5]};
export function lips(L,t){ let J=0,R=0,S=0,n=0;for(let q=-2;q<=2;q++){const T=t+q*.032;for(const l of L)if(T>=l.t0&&T<=l.t1){let j=0;while(j+1<l.words.length&&l.words[j+1][1]<=T)j++;const s=(l.words[j][0].toLowerCase().match(/[a-z]/g)||['a']).join('').replace(/(.)\1+/g,'$1').replace(/([a-z])h/g,'$1'),a=l.words[j][1],b=Math.min((l.words[j+1]||[0,l.t1])[1],a+.13*s.length+.12),v=VZ[s[Math.min(s.length-1,Math.floor(clamp((T-a)/Math.max(.05,b-a),0,.999)*s.length))]]||VZ.a;J+=v[0];R+=v[1];S+=v[2];}n++;}return[J/n,R/n,S/n]; }
