// Example episode for Desi Kahani 3D, made by Kirdaar Lab.  One function per shot: (u = seconds in the shot, D = shot length, t = film time)
import {put,actor,ghar,light,frame,use,drawScreen,videoCall,start,ss,lerp,phoneCam,WIDE} from 'kit';
const G=ghar({time:'9:40'}); 
const SOFA={x:.10,z:1.80};                                  // where Papa sits
const papa=o=>{const a=put('papa',{x:SOFA.x,z:SOFA.z,sit:.47,...o});return a;};
const phone=(side,on=true)=>actor('papa').give(side,on?'phone':null);
const caller=(o={})=>{videoCall('nakli',{face:'gussa',R:'point',L:'hang',...o});drawScreen('video',{name:o.n||'CYBER POLICE',sub:o.s||'VIDEO CALL 04:12'});};
const room=(o)=>{use(G);light('lamp',o);};
const P=[.10,1.36,1.62];                                     // Papa's head
const base=()=>{for(const q of['mummy','didi'])actor(q).give('R',null);phone('L');phone('R',false);};
start({
 hook(u,D){ room();base();papa({look:[.05,1.0,1.4],L:'phone',R:'lap',face:'dar'});caller({R:[[0,'point'],[1.5,'stop']],lean:.10});phoneCam('papa','L',{z:lerp(1.12,.98,ss(u/D)),dy:.012,dx:WIDE?-.075:0}); },
 papa1(u,D){ room();base();papa({look:[[0,[.04,1.06,1.25]],[1.5,[.4,1.4,-1]],[2.0,[.04,1.06,1.25]]],L:'phone',R:[[0,'lap'],[.5,'chest']],face:[[0,'shock'],[.9,'dar']],lean:.10});caller();
  frame({at:P,w:.86,h:.80,az:14,el:3,push:.86,orbit:-8,tall:{w:.80},wide:{dx:.34}}); },
 call1(u,D){ room();base();papa({look:[.05,1.0,1.4],L:'phone',R:'lap',face:'dar'});caller({R:'explain',face:'gussa',lean:.06});phoneCam('papa','L',{z:lerp(1.0,1.12,ss(u/D)),dy:.012}); },
 mummy1(u,D){ room();base();papa({look:[[0,[.04,1.06,1.25]],[1.4,'mummy']],L:'phone',R:'chest',face:[[0,'dar'],[1.5,'shock'],[2.0,'dar']],lean:.12});caller();
  put('mummy',{walk:{pts:[[1.75,-1.35],[1.55,-.10],[1.18,.95]],t0:-.5,t1:1.25,h1:1.80},look:'papa',R:[[0,'hang'],[1.2,'explain']],L:[[0,'hang'],[1.0,'hips']],face:'chinta'});
  frame({at:[.62,1.30,1.35],w:1.75,h:1.05,az:-12,el:5,push:.92,orbit:7,tall:{w:1.72,at:[.70,1.22,1.35]},wide:{h:1.24,at:[.66,1.36,1.35]}}); },
 papa2(u,D){ room();base();papa({look:[[0,'mummy'],[1.4,[-1.6,1.4,.5]],[1.9,'mummy']],L:'chest',R:[[0,'chest'],[.25,'mouth'],[1.0,'stop']],face:'dar',lean:.10,twist:-.10});
  put('mummy',{x:1.18,z:.95,ry:1.80,look:'papa',R:'chest',L:'hips',face:'chinta'});
  frame({at:[.16,1.33,1.62],w:1.0,h:.86,az:-32,el:3,push:.90,orbit:5,tall:{w:.86}}); },
 call2(u,D){ room({dim:.8});base();papa({look:[.05,1.0,1.4],L:'phone',R:'head',face:'dar'});caller({R:'point',L:'hips',lean:.22,s:'VIDEO CALL 09:58'});phoneCam('papa','L',{z:lerp(1.06,.84,ss(u/D)),dy:.022}); },
 pay(u,D){ room({dim:.8});base();const pr=u>D-.35;papa({look:[.05,1.02,1.25],L:'phone',R:'tap',face:'dar',lean:.10});drawScreen('pay',{amt:'₹2,00,000',to:'UNKNOWN A/C',btn:'BHEJO'});
  if(u<D*.45)phoneCam('papa','L',{z:lerp(1.30,1.16,ss(u/D*2)),dy:.006});else frame({at:P,w:.74,h:.70,az:-8,el:-2,push:.84,orbit:6}); },
 didi1(u,D){ room();base();const g=ss(u/.34);papa({look:[[0,[.05,1.02,1.25]],[.35,'didi']],L:'phone',R:[[0,'tap'],[.30,'chest']],face:[[0,'dar'],[.35,'shock'],[1.3,'chinta']],lean:.06});drawScreen('pay',{});
  put('didi',{x:-.60,z:1.80,sit:.47,ry:-.55,look:'papa',R:[[0,{to:[-.02,.98,1.36],pose:'open',gap:.10},.2],[1.35,'stop']],L:[[0,'hang'],[1.35,'explain']],face:'himmat',lean:.26*(1-.75*ss((u-1.1)/.5))});
  frame({at:[-.24,1.28,1.66],w:1.55,h:1.0,az:12,el:4,push:.90,orbit:-8,tall:{w:1.22,at:[-.24,1.24,1.66]}}); },
 beta1(u,D){ room();phone('L',false);actor('beta').give('L','phone');caller({face:'shak',s:'VIDEO CALL 11:30'});papa({look:'beta',L:'lap',R:'lap',face:'chinta'});
  put('didi',{x:-.60,z:1.80,sit:.47,ry:-.55,look:'beta',L:'lap',R:'lap',face:'khush'});
  put('beta',{x:.55,z:.05,ry:-.35,look:[[0,[.42,1.35,-.4]],[2.1,'didi'],[2.6,[.42,1.35,-.4]]],L:'phone',R:[[0,'hips'],[.9,'explain'],[2.2,'up']],face:[[0,'himmat'],[2.0,'khush']]});
  frame({at:[.38,1.50,.05],w:1.25,h:1.0,az:-10,el:2,push:.90,orbit:9,tall:{w:.96,at:[.46,1.56,.05]}}); },
 gira(u,D){ room();const d=ss((u-(D-1.25))/.5);actor('beta').give('L','phone');phone('L',false);papa({look:'beta',L:'lap',R:'lap'});put('beta',{x:.55,z:.05,ry:-.35,look:[.42,1.35,-.4],L:'phone',R:'hips',face:'khush'});
  caller({face:[[0,'dar'],[D-1.0,'shock']],R:[[0,'explain'],[D-1.0,'head']],L:[[0,'chest'],[D-.9,'stop']],drop:d,look:[[0,[299.4,1.6,-3]],[.9,[300.6,1.6,-3]],[D-1.1,[301,1.9,1]]],s:'VIDEO CALL 11:42'});
  phoneCam('beta','L',{z:lerp(1.12,1.0,ss(u/D)),dy:.010}); },
 mummy2(u,D){ room();actor('beta').give('L',null);phone('L',false);actor('mummy').give('L','phone');const cut=u>D-.5;caller({drop:1,face:'shock',R:'head',L:'stop'});if(cut)drawScreen('call',{name:'CALL CUT',sub:'11:58',px:80});
  put('mummy',{x:1.12,z:.32,ry:.10,look:[[0,[.95,1.2,-.35]],[2.2,'cam']],L:'phone',R:[[0,'hips'],[D-1.0,'tap']],face:[[0,'gussa'],[D-.45,'khush']]});
  put('beta',{x:.52,z:.30,ry:-.55,look:'mummy',L:'fold',R:'fold',face:'hansi'});papa({look:'mummy',L:'lap',R:'lap',face:'rahat'});
  frame({at:[.86,1.50,.32],w:1.3,h:1.0,az:-4,el:0,push:.90,orbit:-8,tall:{w:1.02,at:[1.00,1.58,.32]}}); },
 madad(u,D){ room();actor('mummy').give('L',null);phone('L',false);actor('didi').give('L','phone');drawScreen('dial',{num:'1930'});
  put('didi',{x:-.62,z:.55,ry:.10,look:[[0,[-.5,1.15,-.1]],[.8,'cam'],[2.6,[-.5,1.15,-.1]]],L:'phone',R:[[0,'tap'],[1.0,'up'],[2.6,'tap']],face:'himmat'});papa({look:'didi',L:'lap',R:'chest',face:'rahat'});put('mummy',{x:1.12,z:.32,ry:1.2,look:'didi',L:'hang',R:'chest',face:'khush'});
  frame({at:[-.40,1.48,.6],w:1.25,h:1.0,az:9,el:3,push:.92,orbit:8,tall:{w:.96,at:[-.66,1.58,.6]}}); },
 // thumbnail pose (not part of the film): big scared face, room for the words
 thumb(u){ room();base();papa({look:'cam',L:'phone',R:'head',face:{...{sad:1,brow:1.2,browA:-1,small:1},sweat:1,open:.5,round:.5},lean:.12});frame({at:P,w:.7,h:.62,az:6,el:-3,push:1,orbit:0,wide:{dx:.26,h:.60},tall:{w:.66,at:[P[0],1.50,P[2]]}}); },
 end(u,D){ room();actor('didi').give('L',null);phone('L',false);phone('R',false);papa({look:[[0,'mummy'],[.35,'cam']],L:'lap',R:[[0,'lap'],[.6,'up'],[3.6,'lap']],face:[[0,'rahat'],[2.6,'khush']],lean:.05});
  put('mummy',{x:.78,z:1.80,sit:.47,ry:.10,look:[[0,'papa'],[3.4,'cam']],face:'khush'});put('didi',{x:.42,z:2.56,ry:0,look:[[0,'papa'],[3.7,'cam']],L:'hang',R:'hang',face:'khush'});put('beta',{x:-.56,z:1.80,sit:.47,ry:-.10,look:[[0,'papa'],[4.0,'cam']],L:'fold',R:'fold',face:'khush'});
  frame({at:[.12,1.52,1.72],w:2.6,h:1.55,az:4,el:4,push:.92,orbit:-9,tall:{w:1.98,at:[.12,1.40,1.72]}}); },
});
