// Desi Kahani 3D - made by Kirdaar Lab.   node tools/check.js <episode> [--ratio 9:16|16:9] [--level 1|2] [--json]
// Measures every frame without drawing it. Level 1: story, text, framing. Level 2: movement. Level 3 is tools/check_video.py (finished file).
const http=require('http'),fs=require('fs'),path=require('path'),os=require('os');const {spawnSync}=require('child_process');
let pw;for(const m of['playwright','playwright-core',path.join((spawnSync('npm',['root','-g']).stdout||'').toString().trim(),'playwright')]){try{pw=require(m);break;}catch(e){}}
if(!pw){console.error('Playwright nahi mila');process.exit(1);}
const a=process.argv.slice(2),ep=path.resolve(a[0]),opt=(k,d)=>{const i=a.indexOf(k);return i>=0?a[i+1]:d};
const eng=path.join(__dirname,'..','engine'),st=JSON.parse(fs.readFileSync(ep+'/story.json')),TL=JSON.parse(fs.readFileSync(ep+'/build/timeline.json'));
const ratio=opt('--ratio',st.ratio||'9:16'),level=opt('--level','all');
const T={'.html':'text/html','.js':'text/javascript','.json':'application/json','.woff2':'font/woff2'};
const srv=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);const base=u.startsWith('/ep/')?ep:eng;if(u.startsWith('/ep/'))u=u.slice(3);const p=path.join(base,path.normalize(u));if(!p.startsWith(base)||!fs.existsSync(p)||fs.statSync(p).isDirectory()){r.writeHead(404);return r.end();}r.writeHead(200,{'content-type':T[path.extname(p)]||'application/octet-stream'});fs.createReadStream(p).pipe(r);});
const src=fs.readFileSync(__dirname+'/render.js','utf8'),url=/goto\(`([^`]+)`/.exec(src)[1];
const R=[];const seen={};
const say=(lv,sev,shot,t,msg,fix)=>{const k=lv+shot+msg.replace(/[\d.]+/g,'#');if(seen[k]){seen[k].n++;seen[k].to=t;return;}R.push(seen[k]={level:lv,sev,shot,t:+t.toFixed(2),to:t,n:1,msg,fix});};
const sub=(p,q)=>p.map((v,i)=>v-q[i]),len=v=>Math.hypot(...v),dist=(p,q)=>len(sub(p,q));
(async()=>{await new Promise(r=>srv.listen(0,'127.0.0.1',r));
 const exe=['/opt/pw-browsers/chromium'].find(f=>fs.existsSync(f)&&fs.statSync(f).isFile());
 const DET=[],N=Math.round(TL.dur*30),J=Math.min(os.cpus().length,4),F=[];
 await Promise.all(Array.from({length:J},async(_,j)=>{const b=await pw.chromium.launch({...(exe?{executablePath:exe}:{}),args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage();
  p.on('pageerror',e=>say(1,'galti','-',0,'Code error: '+e.message,'shots.js theek karo'));
  const ow=ratio==='16:9'?480:270,ss='1';await p.goto(new Function('srv','ow','ss','ratio','wide','W','H','return `'+url+'`')(srv,ow,ss,ratio,ratio==='16:9',0,0));await p.waitForFunction('window.READY||window.ready||window.probe',null,{timeout:60000});
  const s=Math.floor(N*j/J),e=Math.floor(N*(j+1)/J);for(let i=s;i<e;i+=40){const L=await p.evaluate(([i,e])=>{const o=[];for(let f=i;f<Math.min(e,i+40);f++)o.push(probe((f+.0001)/30));return o;},[i,e]);L.forEach((x,k)=>F[i+k]=x);}  // the same moment must look the same in every worker, whatever was drawn before it
  if(j===0)DET.push(...await p.evaluate(N=>{const o=[];for(let f=N-1;f>0;f-=23)o.push([f,probe((f+.0001)/30)]);return o;},N));await b.close();}));
 for(const [i,x] of DET){const f=F[i];let bad=dist(x.cam,f.cam)>.0004?'camera':'';for(const id of new Set([...Object.keys(f.A),...Object.keys(x.A)])){const A=f.A[id],B=x.A[id];if(!A||!B){bad=id+' kabhi hai kabhi nahi';break;}if(dist(A.head,B.head)>.0004||dist(A.fwd,B.fwd)>.0008||A.hands.some((h,k)=>dist(h,B.hands[k])>.0006)||A.hold.join()!==B.hold.join()){bad=id;break;}}if(bad)say(2,'galti',f.n,i/30,`Frame ka order badalne se ${bad} badal jaata hai (video kaanpegi)`,'har shot mein sab kuch khud set karo: put, give, darwaza, light');}
 srv.close();
 const shotAt=t=>TL.shots.find(s=>t>=s[1]&&t<s[2])||TL.shots.at(-1),need=l=>level==='all'||+level===l;
 // ---------- level 1: story, text, framing
 if(need(1)){
  for(const s of st.shots){const d=TL.shots.find(x=>x[0]===s.id);if(!d)continue;const L=d[2]-d[1];if(L>7.5)say(1,'dekho',s.id,d[1],`Shot ${L.toFixed(1)} s lamba hai`,'do shots mein baanto');if(L<1.1)say(1,'dekho',s.id,d[1],`Shot sirf ${L.toFixed(1)} s ka hai`,'min badhao');
   for(const l of s.lines||[]){const r=l.ro.trim().split(/\s+/).length,v=(l.dv||'').trim().split(/\s+/).length;if(l.dv&&r!==v)say(1,'galti',s.id,d[1],`Line ${l.id}: roman ${r} shabd, devanagari ${v}`,'dono barabar karo');if(r>16)say(1,'dekho',s.id,d[1],`Line ${l.id} mein ${r} shabd`,'chhoti karo');}}
  F.forEach((f,i)=>{const t=i/30,W=f.W,H=f.H,sh=f.n;const tx=f.rc||[];
   for(const r of tx){if(r.x<8||r.y<8||r.x+r.w>W-8||r.y+r.h>H-8)say(1,'galti',sh,t,`Text screen se bahar: "${r.s}"`,'line chhoti karo ya jagah badlo');}
   for(let q=0;q<tx.length;q++)for(let w=q+1;w<tx.length;w++){const p=tx[q],o=tx[w];if(p.k===o.k&&p.k!=='card')continue;const ix=Math.min(p.x+p.w,o.x+o.w)-Math.max(p.x,o.x),iy=Math.min(p.y+p.h,o.y+o.h)-Math.max(p.y,o.y);if(ix>4&&iy>4)say(1,'galti',sh,t,`Do text ek doosre par: "${p.s}" + "${o.s}"`,'time ya jagah badlo');}
   for(const id in f.A){const A=f.A[id];if(!A.scr||A.remote||A.hidden)continue;const [x,y,r]=A.scr;if(x<-r||x>W+r||y<-r||y>H+r)continue;const big=r/Math.min(W,H);
    for(const q of tx){const ex=x-Math.max(q.x,Math.min(x,q.x+q.w)),ey=y-Math.max(q.y,Math.min(y,q.y+q.h)),k=r*.62;if(ex*ex+ey*ey<k*k&&A.facing>.1)say(1,'galti',sh,t,`${q.k} "${q.s.slice(0,24)}" ${id} ke chehre par hai`,q.k==='title'?'hud.title ka y, wx ya wy badlo':'frame({at}) ko upar karo taaki chehra neeche aaye');}
   }
   const l=TL.lines.find(l=>t>=l.t0&&t<l.t1);if(l){const A=f.A[l.who];const m=t-l.t0;if(m>.25&&A&&!A.remote&&A.scr&&!A.hidden){const [x,y,r]=A.scr;if(x<r*.55||x>W-r*.55||y<r*.55||y>H-r*.55){if(x>-r&&x<W+r)say(1,'galti',sh,t,`${l.who} bol raha hai par chehra kat raha hai`,'frame ka w/h badhao ya at badlo');}else if(r/Math.min(W,H)<.035)say(1,'dekho',sh,t,`${l.who} bolte waqt bahut chhota dikh raha hai`,'camera paas lao');}}
  });
  const w=TL.lines.reduce((n,l)=>n+(l.words?.length||0),0);const c=(st.hud?.cards||[]);if(!c.some(x=>x.style==='fact'||x.style==='ok'))say(1,'dekho','-',0,'Fact card nahi hai','sach + source ka card lagao');if(!st.hud?.end&&!st.hud?.noend)say(1,'dekho','-',0,'End sawaal nahi hai','hud.end lagao');
 }
 // ---------- level 2: movement
 if(need(2)){ const key=(i)=>F[i].n;
  const prevCut={};let cutI=0;
  for(let i=1;i<N;i++){const f=F[i],g=F[i-1],t=i/30,sh=f.n;if(key(i)!==key(i-1)){
     for(const id in f.A){const A=f.A[id],B=g.A[id];if(!B||A.remote||B.remote)continue;const d=Math.hypot(A.root[0]-B.root[0],A.root[2]-B.root[2]);const vis=(P,W,H)=>P.scr&&P.scr[0]>0&&P.scr[0]<W&&P.scr[1]>0&&P.scr[1]<H;const same=st.shots.find(s=>s.id===sh)?.cut!=='time'&&f.place===g.place&&vis(A,f.W,f.H)&&vis(B,g.W,g.H);if(d>(A.walk||B.walk?1.3:.45)&&same)say(2,'dekho',sh,t,`${id} cut par ${d.toFixed(2)} m khisak gaya`,'dono shots mein jagah ek rakho, ya shot par "cut":"time" likho agar samay badla hai');}
     cutI=i;continue;}
   const h=i-2>=cutI&&key(i-2)===sh?F[i-2]:null,h3=i-3>=cutI&&key(i-3)===sh?F[i-3]:null;const v=dist(f.cam,g.cam);
   const fast=st.shots.find(s=>s.id===sh)?.fast; /* a shot marked "fast":1 follows a car or a runner: world speed is not a mistake there */
   if(fast&&v<=1.2){}else if(v>.40){if(i-cutI<15)say(2,'galti',sh,t,`Camera aadhe second mein do baar kooda`,'ek hi cut rakho');cutI=i;continue;}if(v>.12&&!fast)say(2,'galti',sh,t,`Camera ek frame mein ${v.toFixed(2)} m kooda`,'frame/look ko smooth karo');
   if(h&&h3&&!fast){const a1=sub(sub(f.dir,g.dir),sub(g.dir,h.dir)),a0=sub(sub(g.dir,h.dir),sub(h.dir,h3.dir));const j=len(sub(a1,a0));if(j>.006)say(2,'galti',sh,t,`Camera kaanp raha hai (${(j*1000).toFixed(1)})`,'shake hatao ya kam karo');}
   for(const id in f.A){const A=f.A[id],B=g.A[id];if(!B)continue;const C=h?.A[id],D=h3?.A[id];if(A.remote)continue;
    const on=A.scr&&A.scr[0]>-A.scr[2]*3&&A.scr[0]<f.W+A.scr[2]*3;if(!on)continue;
    const rv=dist(A.root,B.root)*30;if(rv>5&&!fast)say(2,'galti',sh,t,`${id} ek jhatke mein sarka (${rv.toFixed(1)} m/s)`,'walk use karo');
    A.hands.forEach((p,k)=>{const hv=dist(p,B.hands[k])*30;if(hv-(fast||A.walk?rv:0)>4.2)say(2,'galti',sh,t,`${id} ka ${k?'daayan':'baayan'} haath bahut tez (${hv.toFixed(1)} m/s)`,'gesture ke beech zyada waqt do');
      if(C&&D&&!fast){const j=len(sub(sub(sub(p,B.hands[k]),sub(B.hands[k],C.hands[k])),sub(sub(B.hands[k],C.hands[k]),sub(C.hands[k],D.hands[k]))));if(j>.035)say(2,'galti',sh,t,`${id} ka haath jhatka khaata hai (${(j*100).toFixed(1)} cm)`,'pose ka badlav aaram se karo');}});
    const ang=Math.acos(Math.min(1,Math.max(-1,A.fwd.reduce((q,v,k)=>q+v*B.fwd[k],0))))*30*57.3;if(ang>430)say(2,'galti',sh,t,`${id} ka sir ${ang.toFixed(0)} deg/s ghooma`,'look badalne ka waqt aage-peeche karo');
    A.feet.forEach((p,k)=>{const q=B.feet[k],r=C?.feet[k];if(!r)return;const low=Math.min(p[1],q[1])-Math.min(A.root[1],B.root[1])<.075&&Math.abs(p[1]-q[1])<.0015&&Math.abs(q[1]-r[1])<.0015,sl=Math.hypot(p[0]-q[0],p[2]-q[2])*30;if(low&&sl>.12&&!A.sit)say(2,'galti',sh,t,`${id} ka pair zameen par phisal raha hai (${sl.toFixed(2)} m/s)`,'walk ki speed 1.0-1.4 m/s rakho');});
    if(i%6===0)for(const [n,lo,hi] of f.solid){const m=.03;A.hands.forEach((p)=>{if(p.every((v,k)=>v>lo[k]+m&&v<hi[k]-m)&&n!=='sofa'&&n!=='chair')say(2,'galti',sh,t,`${id} ka haath ${n} ke andar hai`,'haath ka target upar karo');});if(!A.sit&&n!=='lamp'){const x=A.root[0],z=A.root[2];if(x>lo[0]+.05&&x<hi[0]-.05&&z>lo[2]+.05&&z<hi[2]-.05)say(2,'galti',sh,t,`${id} ${n} ke andar khada hai`,'x/z badlo');}}
   }
   if(i%6===0){const L=Object.entries(f.A).filter(([,A])=>!A.remote);for(let p=0;p<L.length;p++)for(let q=p+1;q<L.length;q++){const d=dist(L[p][1].head,L[q][1].head);if(d<.27)say(2,'galti',sh,t,`${L[p][0]} aur ${L[q][0]} ke sir ek doosre mein ghus rahe hain`,'0.45 m door rakho');const b=Math.hypot(L[p][1].root[0]-L[q][1].root[0],L[p][1].root[2]-L[q][1].root[2]);if(b<.30)say(2,'galti',sh,t,`${L[p][0]} aur ${L[q][0]} ek hi jagah khade hain`,'x/z badlo');}}
  }
  // nothing moves for a whole second = looks frozen
  for(let i=30;i<N;i++){if(key(i)!==key(i-30))continue;let m=0;for(let k=i-29;k<=i;k+=3){m=Math.max(m,dist(F[k].cam,F[k-1].cam)*30);for(const id in F[k].A)if(F[k-1].A[id])m=Math.max(m,dist(F[k].A[id].head,F[k-1].A[id].head)*30,...F[k].A[id].hands.map((p,q)=>dist(p,F[k-1].A[id].hands[q])*30));}if(m<.004)say(2,'dekho',key(i),i/30,'1 second se kuch nahi hil raha','push/orbit ya koi harkat do');}
 }
 for(let i=R.length-1;i>=0;i--)if(R[i].n<5&&/chehra kat|chehre par/.test(R[i].msg))R.splice(i,1);
 const o={'galti':0,'dekho':1};R.sort((p,q)=>p.level-q.level||o[p.sev]-o[q.sev]||p.t-q.t);fs.writeFileSync(`${ep}/build/check_${ratio.replace(':','x')}.json`,JSON.stringify(R,null,1));
 if(a.includes('--json'))console.log(JSON.stringify(R));else{for(const r of R)console.log(`L${r.level} ${r.sev.toUpperCase()} [${r.shot} ${r.t.toFixed(2)}s${r.n>1?`-${r.to.toFixed(2)}s x${r.n}`:''}] ${r.msg} -> ${r.fix}`);console.log(`${N} frames naape, ${ratio}: ${R.filter(r=>r.sev==='galti').length} galti, ${R.filter(r=>r.sev==='dekho').length} dekhne layak`);}
 process.exit(R.some(r=>r.sev==='galti')?2:0);
})().catch(e=>{console.error(e.message||e);process.exit(1)});
