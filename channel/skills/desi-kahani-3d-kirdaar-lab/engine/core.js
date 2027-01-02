// Desi Kahani 3D engine - made by Kirdaar Lab
import * as THREE from 'three';
export {THREE};
export const V=(x,y,z)=>new THREE.Vector3(x,y,z);
export const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
export const lerp=(a,b,k)=>a+(b-a)*k;
export const ss=x=>{x=clamp(x);return x*x*(3-2*x)};
// keyed value: [[t,v],...]; smooth ease between keys, optional overshoot
export function key(t,ks,over=0){ if(t<=ks[0][0])return ks[0][1];
  for(let i=1;i<ks.length;i++){ if(t<ks[i][0]){const k=(t-ks[i-1][0])/(ks[i][0]-ks[i-1][0]);let e=ss(k);if(over)e+=Math.sin(k*Math.PI)*over*k;return lerp(ks[i-1][1],ks[i][1],e);} }
  return ks[ks.length-1][1]; }
export const hash=n=>{const s=Math.sin(n*127.1+3.7)*43758.5453;return s-Math.floor(s)};
export const U={ // shared uniforms
  uCam:{value:V(0,0,0)}, uKeyDir:{value:V(0,.5,-1).normalize()}, uKeyCol:{value:V(.7,.62,.6)}, uChAmb:{value:V(.5,.42,.52)},
  uSky:{value:new THREE.Vector3(12/255,19/255,43/255)}, uFog:{value:.017}, uWAmb:{value:V(.105,.145,.40)},
  uLampP:{value:24}, uLampO:{value:0}, uLampI:{value:1}, uLampCh:{value:1}, uScroll:{value:0}, uRX:{value:0}, uFac:{value:.10}, uShM:{value:new THREE.Matrix4()}, uShT:{value:null}, uPass:{value:0}, uShOn:{value:0}, uPrem:{value:0}, uSkyT:{value:V(.035,.045,.15)}, uSkyH:{value:V(.20,.13,.30)}, uStars:{value:1}, uRim:{value:V(.30,.42,.85)},
  sP:{value:Array.from({length:8},(_,i)=>i).map(()=>V(0,-50,0))}, sD:{value:Array.from({length:8},(_,i)=>i).map(()=>V(0,-1,0))}, sC:{value:Array.from({length:8},(_,i)=>i).map(()=>V(0,0,0))}, sA:{value:Array.from({length:8},(_,i)=>i).map(()=>V(.5,.8,10))},
  uB:{value:Array.from({length:8}).map(()=>new THREE.Vector4(0,0,1,-99))}, uGrad:{value:new THREE.Vector4(.8,1.5,.62,0)} };
const VS=`
in vec3 aCol; in float aId; in float aPat;
out vec3 vW; out vec3 vN; out vec2 vUv; out vec3 vL; out vec3 vC; out float vI; out float vP; out vec3 vNv;
uniform float uVC;
void main(){ vL=position; vUv=uv; vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; vN=normalize(mat3(modelMatrix)*normal);
 vNv=normalize(mat3(viewMatrix)*vN); if(uVC>.5){vC=aCol;vI=aId;vP=aPat;}else{vC=vec3(1.);vI=0.;vP=0.;}
 gl_Position=projectionMatrix*viewMatrix*w; }`;
const FS=`precision highp float;
layout(location=0) out vec4 o0; layout(location=1) out vec4 o1;
in vec3 vW; in vec3 vN; in vec2 vUv; in vec3 vL; in vec3 vC; in float vI; in float vP; in vec3 vNv;
uniform vec3 uCam,uKeyDir,uKeyCol,uChAmb,uSky,uWAmb,uColor,uColor2; uniform float uFog,uLampP,uLampO,uLampI,uLampCh,uId,uKind,uPat,uEmis,uHasMap,uVC,uScroll,uRX,uFac,uPass,uShOn,uCloth; uniform mat4 uShM; uniform sampler2D uShT;
uniform vec3 sP[8]; uniform vec3 sD[8]; uniform vec3 sC[8]; uniform vec3 sA[8]; uniform vec4 uB[8]; uniform vec4 uGrad;
uniform sampler2D uMap; uniform float uPrem; uniform vec3 uRim;
float h21(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float shadow(vec3 P,vec3 N){ if(uShOn<.5)return 1.; vec4 q=uShM*vec4(P+N*.014,1.); vec3 p=q.xyz*.5+.5; if(p.x<.01||p.y<.01||p.x>.99||p.y>.99||p.z>1.)return 1.; float s=0.; if(uPrem>.5){ vec2 t=p.xy*1536.-.5,f=fract(t); ivec2 b=ivec2(floor(t)); float r=p.z-.0011; vec4 wx=vec4(1.-f.x,1.,1.,f.x),wy=vec4(1.-f.y,1.,1.,f.y); for(int j=0;j<4;j++)for(int i=0;i<4;i++)s+=wx[i]*wy[j]*step(r,texelFetch(uShT,b+ivec2(i-1,j-1),0).r); return s/9.; } for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++)s+=step(p.z-.0011,texture(uShT,p.xy+vec2(i,j)*1.5/1536.).r); return s/9.; }
float rbox(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
void main(){
 vec3 N=normalize(vN); { float vd=dot(N,normalize(uCam-vW)); bool ff=vd>.15?true:(vd<-.15?false:gl_FrontFacing); if(!ff)N=-N; } /* software renderers sometimes report the wrong side for big clipped triangles: one dark frame */ vec3 a=uColor*vC; float em=uEmis; float eye=0.;
 float pat=uVC>.5?vP:uPat; vec3 G=vec3(vW.x-uRX,vW.y,vW.z-uScroll);
 if(uHasMap>.5&&pat<20.){vec4 m=texture(uMap,vUv);a=mix(a,m.rgb,m.a);}
 if(pat==1.){float f=fract(vW.y*8.);a*=mix(.62,1.,smoothstep(.0,.22,f)*smoothstep(1.,.86,f));}
 else if(pat==2.){float z=G.z;a=mod(floor(z/.9),2.)<.5?vec3(.80,.62,.12):vec3(.12,.12,.15); if(N.y>.6)a=mix(a,vec3(.5,.48,.46),.15);}
 else if(pat==3.){a=vec3(.57,.55,.54); float n=ns(G.xz*.55)*.6+ns(G.xz*1.7)*.4; a*=1.-.20*smoothstep(.50,.72,n); float sp=ns(G.xz*11.); a*=1.-.10*smoothstep(.74,.90,sp); a*=.965+.07*ns(G.xz*37.);
   float z=mod(G.z,6.); if(abs(G.x)<.07&&z<2.2)a=vec3(.93,.92,.9);
   for(int i=0;i<8;i++){vec2 q=vW.xz-uB[i].xy; float cb=cos(uB[i].w),sb=sin(uB[i].w); q=vec2(q.x*cb-q.y*sb,q.x*sb+q.y*cb)/vec2(.27,1.02*uB[i].z); a*=mix(.34,1.,smoothstep(.30,1.05,length(q)+step(uB[i].w,-50.)*9.));}}
 else if(pat==4.){a*=1.-.12*step(.5,fract(vW.y*.33))-.06*step(.55,ns(G.zy*.9));}
 // interiors: 5 floor tiles, 6 painted wall with darker lower band, 7 plain prop, 8 wood
 else if(pat==5.){ vec2 q=abs(fract(vW.xz/uColor2.x)-.5); a*=1.-.22*smoothstep(.485,.495,max(q.x,q.y)); a*=.95+.08*ns(vW.xz*2.3); for(int i=0;i<8;i++){vec2 b=(vW.xz-uB[i].xy)/(.30*uB[i].z); a*=mix(.45,1.,smoothstep(.25,1.05,length(b)+step(uB[i].w,-50.)*9.));} }
 else if(pat==6.){ if(vW.y<uColor2.x)a*=vec3(.66,.62,.66); a*=1.-.30*smoothstep(.012,.006,abs(vW.y-uColor2.x)); a*=.94+.09*ns(vec2(vW.x+vW.z,vW.y)*1.1); }
 else if(pat==8.){ float w=ns(vec2((vL.x+vL.z)*3.,vL.y*26.)); a*=.88+.18*w; }
 else if(pat==28.){ if(vL.z<-.15&&vL.y<-.20)discard; a*=1.-.10*step(.6,fract(vL.y*7.+vL.x*1.5)); }
 else if(pat==27.){ float q=length(vec2(vL.x/uColor2.x,(vL.y+.075)/uColor2.y)); float zf=.012+.34*max(0.,-vL.y); if(vL.z<zf&&q<1.)discard; if(vL.y<-uColor2.z)discard; if(uPrem<.5)a*=1.-.07*step(.70,fract(vL.x*22.+vL.z*8.+vL.y*4.)); else { float an=atan(vL.x,-vL.z); a*=.90+.20*ns(vec2(an*19.,vL.y*5.)); float y0=vL.y-.108+.010*sin(an*6.); a+=vec3(.085,.085,.13)*smoothstep(.022,.014,abs(y0))*(.35+.65*ns(vec2(an*26.,3.))); } }
 // head: planar face map (faces -Z)
 else if(pat==20.){vec2 f=vec2(.5-vL.x/.30,.5+(vL.y)/.36); if(vL.z<-.01&&f.x>0.&&f.x<1.){vec4 m=texture(uMap,f);a=mix(a,m.rgb,m.a);eye=m.a*step(.6,dot(m.rgb,vec3(.33)));}}
 else if(pat==21.||pat==22.||pat==23.){ // helmet shell / liner with face opening
   float w=pat==22.?.112:.132, top=pat==22.?.052:.078; if(vL.y<(pat==22.?-.128:-.140))discard;
   if(vL.z<.045&&rbox(vL.xy-vec2(0.,top-.25),vec2(w,.25),.075)<0.&&pat!=23.)discard;
   if(pat==21.){ float an=atan(vL.x,vL.z); 
     if(uColor2.x>1.5){float s=abs(vL.x);if(vL.y>0.&&((s>.014&&s<.030)))a=vec3(.97,.93,.86);}
     else {float yy=vL.y; if(yy>.088&&yy<.134){float c=mod(floor(an*7.)+floor((yy-.088)/.023),2.);a=c<.5?vec3(.97,.95,.9):vec3(.10,.11,.16);}} }
   if(pat==23.){ float an=abs(atan(vL.x,-vL.z)); if(an<1.02&&vL.y>-.055&&vL.y<.06){float g=(vL.y+.055)/.115;a=mix(vec3(.55,.16,.05),vec3(1.,.62,.14),g);em=.30+uEmis;
        float st=abs(vL.x*.5+vL.y-.035);a+=vec3(.5,.45,.35)*smoothstep(.007,.003,st)*step(vL.x,.05); if(uColor2.y>.5){vec2 q=vL.xy-vec2(uColor2.z,.0); float d1=length(q-vec2(-.030,.004)),d2=length(q-vec2(.004,-.004)); if(q.y<-.012&&q.y>-.05&&abs(q.x+.013)<.040)a=vec3(.35,.12,.10); if(d1<.021)a=vec3(.50,.30,.80); if(d2<.022)a=vec3(.08,.62,.58); if(min(d1,d2)<.022&&q.y<-.001)a=mix(a,vec3(.80,.54,.32),.9);}} 
        else if(abs(vL.x)>.05&&abs(vL.x)<.064&&vL.y>.06)a=vec3(.75,.38,.12);} }
 else if(pat==25.){ if(vL.y<.050)discard; if(vL.z<-.02&&abs(vL.x)<.045&&vL.y>.070&&vL.y<.125)a=vec3(.97,.95,.90); }
 else if(pat==26.){ if(vL.y<-.066||vL.z<-.050+.55*max(0.,.030-vL.y)*max(0.,.030-vL.y)*9.+.12*max(0.,.03-vL.y))discard; }
 else if(pat==24.){ // open jacket over tee
   float u=vUv.x,v=vUv.y; float w=.040+.055*smoothstep(.35,.95,v); float d=abs(u-.5); if(d<w){a=vec3(.95,.93,.84);} else if(d<w+.012)a*=.62; else if(v>.52&&v<.545&&d>.11&&d<.2)a*=.6; if(v<.10)a*=.7;}
 if(uCloth>1.5&&uColor2.y>0.&&vL.y<uColor2.y-1.)discard;
 if(uPass>.5){o0=vec4(1.);o1=vec4(0.);return;}
 float fold=0.; if(uCloth>.5){ float u=vUv.x*6.28318,v=vUv.y; if(uCloth<1.5){ float md=exp(-pow((v-.50)/.20,2.))+.55*exp(-pow((v-.93)/.10,2.)); float w=sin(v*46.+2.4*sin(u+.6)+1.2*sin(u*2.)); fold=w*md; float ln=(uPrem>.5?smoothstep(.982,.992,w)*.8:smoothstep(.93,.995,w))*md*smoothstep(.1,.7,sin(u*1.+v*9.)*.5+.5); a*=1.-.42*ln; float seam=smoothstep(.012,.004,abs(v-.075)); a*=1.-.35*seam; }
   else { float sd=abs(sin(u)); float w=sin(v*30.+5.*sd+1.5*sin(u*3.)); float md=smoothstep(.45,.95,sd)*(exp(-pow((v-.42)/.20,2.))+.8*exp(-pow((v-.80)/.10,2.))); fold=w*md; a*=1.-.40*(uPrem>.5?smoothstep(.978,.990,w)*.7:smoothstep(.93,.995,w))*md; } }
 // --- lighting ---
 vec3 L; vec3 view=normalize(uCam-vW);
 if(uKind>.5){ float nd=dot(N,uKeyDir)+fold*.16; float sh=shadow(vW,N); if(pat==20.)sh=mix(.62,1.,sh); float s=smoothstep(-.12,.42,nd)*sh; float g=mix(uGrad.z,1.,smoothstep(uGrad.x,uGrad.y,vW.y));
   if(uPrem>.5){ bool fc=pat==20.; float cs=smoothstep(.38,.62,shadow(vW,N)); if(fc)cs=mix(.55,1.,cs); s=smoothstep(.0,.13,nd-fold*.07+(fc?.27:.05))*cs; g=mix(1.,g,.45); L=uChAmb*(fc?1.30:1.04)*mix(vec3(.90,.84,1.),vec3(1.),g)+uKeyCol*s*g; }
   else { L=uChAmb*mix(vec3(.92,.72,.92),vec3(1.),g)+uKeyCol*s*g; float rim=pow(1.-max(dot(N,view),0.),3.); L+=rim*.10*vec3(.7,.75,1.); } }
 else { float t=(.86+.14*N.y+.10*abs(N.z))*mix(1.,.52,smoothstep(3.2,8.5,vW.y)); L=uWAmb*t; float wl=step(5.5,abs(vW.x-uRX))*smoothstep(8.5,1.0,vW.y)*(1.-smoothstep(18.,64.,length(vW-uCam))); L+=vec3(1.05,.95,1.10)*uFac*wl*(abs(N.x)>.5?1.:.55); }
 float wsh=1.; if(uPrem>.5&&uKind<.5&&em<.5){ wsh=smoothstep(.38,.62,shadow(vW,N)); if(pat==0.||pat==7.||pat==8.||pat==4.||pat==1.)L=L*.92+uKeyCol*.34*smoothstep(.0,.10,dot(N,uKeyDir))*wsh; }
 // sodium street lamps, periodic
 { float lz=floor((vW.z-uLampO)/uLampP+.5)*uLampP+uLampO; vec3 lp=vec3(3.0+uRX,6.6,lz); vec3 d=lp-vW; float r=length(d); d/=r;
   float c=smoothstep(.70,.80,d.y); c*=mix(.72,1.,smoothstep(.78,.97,d.y)); float nl=uKind>.5?smoothstep(-.5,.75,dot(N,d)):(.42+.58*max(dot(N,d),0.));
   if(uPrem>.5){ float e=smoothstep(.780,.790,d.y)*.42+smoothstep(.915,.925,d.y)*.58; float n2=uKind>.5?mix(.35,1.,smoothstep(.0,.16,dot(N,d))):(.35+.65*max(dot(N,d),0.)); L+=(uKind>.5?vec3(.50,.33,.15):vec3(1.0,.60,.20))*e*n2*uLampI*(uKind>.5?uLampCh:1.)*step(vW.y,6.4); }
   else { if(uKind<.5)L*=mix(vec3(1.),vec3(1.,.8,.30),c*uLampI); L+=vec3(1.42,.80,.30)*c*nl*uLampI*(uKind>.5?uLampCh:1.)*step(vW.y,6.4); } }
 if(uKind<.5&&abs(N.y)<.5){ float lz=floor((vW.z-uLampO)/uLampP+.5)*uLampP+uLampO; float dz=(vW.z-lz)/6.5; float wx=vW.x-uRX; float w=exp(-dz*dz)*(uPrem>.5?mix(.42,1.,smoothstep(-2.5,2.5,wx)):(wx>0.?1.:.42))*smoothstep(6.6,2.2,vW.y)*(.75+.25*smoothstep(0.,1.6,vW.y)); if(uPrem>.5)L+=vec3(.50,.27,.10)*w*uLampI; else { L*=mix(vec3(1.),vec3(1.,.8,.4),w*.8*uLampI); L+=vec3(.92,.52,.24)*w*uLampI; } }
 for(int i=0;i<8;i++){ vec3 d=sP[i]-vW; float r=length(d); d/=r; float c=smoothstep(sA[i].x,sA[i].y,dot(-d,sD[i])); float at=clamp(1.-r/sA[i].z,0.,1.); at*=at; float nl=uKind>.5?smoothstep(-.35,.7,dot(N,d)):(.3+.7*max(dot(N,d),0.)); if(uPrem>.5)nl=uKind>.5?mix(pat==20.?.50:.30,.85,smoothstep(-.06,.20,dot(N,d))):nl*.72; L+=sC[i]*c*at*nl; }
 if(uPrem>.5){ float m=max(L.r,max(L.g,L.b)),t0=uKind>.5?.86:.70,tw=.24; float k=m<t0?m:t0+tw*(1.-exp(-(m-t0)/tw)); L*=k/max(m,1e-4); if(uKind<.5&&em<.5){ bool fl=pat==3.||(pat>=5.&&pat<9.); L*=mix(fl?vec3(.44,.45,.66):vec3(.66,.66,.80),vec3(1.),wsh); } }
 else if(uKind>.5){ float m=max(L.r,max(L.g,L.b)); float k=m<.96?m:.96+.18*(1.-exp(-(m-.96)/.18)); L*=k/max(m,1e-4); }
 else if(pat==3.||(pat>=5.&&pat<9.)){ float sh=shadow(vW,N); L*=mix(vec3(.40,.38,.52),vec3(1.),sh); }
 vec3 hi=vec3(0.); if(uPrem>.5){ // "look":"premium": finer surfaces, soft highlights, light around the edges of people
   vec3 Vd=normalize(uCam-vW); float near=smoothstep(7.,2.,length(vW-uCam)); float gl=14.,am=.05;
   if(uKind<.5){ if(pat==5.){gl=46.;am=.16;a*=.97+.07*ns(vW.xz*vec2(5.,21.));} else if(pat==8.){gl=30.;am=.20;a*=.90+.17*ns(vec2((vL.x+vL.z)*5.,vL.y*44.));} else if(pat==6.){am=.03;a*=1.+.05*near*(ns(vec2(vW.x+vW.z,vW.y)*26.)-.5);} else if(pat==3.){gl=26.;am=.22*smoothstep(.35,.7,ns(vW.xz*.8));} else if(uHasMap>.5)am=0.; else {gl=34.;am=.07;} }
   else if(pat>=20.||uHasMap>.5)am=.03;
   if(am>0.){ for(int i=0;i<8;i++){ vec3 d=sP[i]-vW; float r=length(d); d/=r; float c=smoothstep(sA[i].x,sA[i].y,dot(-d,sD[i])),at=clamp(1.-r/sA[i].z,0.,1.); hi+=sC[i]*c*at*am*pow(max(dot(N,normalize(d+Vd)),0.),gl); } hi+=uKeyCol*am*.8*pow(max(dot(N,normalize(normalize(uKeyDir)+Vd)),0.),gl); }
   if(uKind>.5&&eye<.5){ float fr=1.-max(dot(N,Vd),0.); vec3 rd=normalize(vec3(-uKeyDir.x,.35,-uKeyDir.z*.4)); hi+=(a*.75+.10)*uRim*smoothstep(.60,.68,fr)*smoothstep(.15,.35,dot(N,rd)); }
   hi*=1.-em; }
 vec3 col=a*L+hi; col=mix(col,a*max(L,vec3(.80)),eye); col=mix(col,a,em);
 col=col/(1.+max(max(col.r,max(col.g,col.b))-1.,0.)*.6);
 float dist=length(vW-uCam); float fg=(1.-exp(-max(dist-3.,0.)*uFog))*(1.-em*.85); if(uKind>.5)fg*=.75; col=mix(col,uSky,fg);
 o0=vec4(col,uPrem>.5?em:1.); float id=uVC>.5?vI:uId; vec3 n=normalize(vNv); if(!gl_FrontFacing)n=-n;
 o1=vec4(n.xy*.5+.5,floor(id/256.)/255.,mod(id,256.)/255.); }`;
let nextId=7; export const newId=()=>{nextId+=37;return nextId%65000};
export function mat(o={}){ const c=new THREE.Color(); c.setStyle(o.c||'#ffffff',THREE.LinearSRGBColorSpace);
  return new THREE.ShaderMaterial({glslVersion:THREE.GLSL3,vertexShader:VS,fragmentShader:FS,side:o.side??THREE.DoubleSide,
   uniforms:{...U,uColor:{value:V(c.r,c.g,c.b)},uColor2:{value:Array.isArray(o.c2)?V(...o.c2):V(o.c2||0,0,0)},uId:{value:o.id??newId()},uKind:{value:o.kind??1},uPat:{value:o.pat||0},uEmis:{value:o.em||0},uMap:{value:o.map||null},uHasMap:{value:o.map?1:0},uVC:{value:o.vc?1:0},uCloth:{value:o.cloth||0}}}); }
export function mesh(g,o,p){ const m=new THREE.Mesh(g,o.isMaterial?o:mat(o)); if(p)m.position.set(...p); m.frustumCulled=false; return m; }
// additive / alpha sprites (never touch the id buffer)
export function halo(kind,color,size){ const c=new THREE.Color();c.setStyle(color,THREE.LinearSRGBColorSpace);
 const m=new THREE.ShaderMaterial({glslVersion:THREE.GLSL3,transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,blendEquation:THREE.AddEquation,
  uniforms:{c:{value:V(c.r,c.g,c.b)},k:{value:kind},i:{value:1},uPrem:U.uPrem},
  vertexShader:`out vec2 u; void main(){u=uv*2.-1.; vec4 p=modelViewMatrix*vec4(0.,0.,0.,1.); vec2 s=vec2(length(modelMatrix[0].xyz),length(modelMatrix[1].xyz)); p.xy+=position.xy*s; gl_Position=projectionMatrix*p;}`,
  fragmentShader:`precision highp float; layout(location=0) out vec4 o0; layout(location=1) out vec4 o1; in vec2 u; uniform vec3 c; uniform float k,i,uPrem;
   void main(){ float r=length(u); if(r>1.)discard; float a; vec3 col=c;
    if(k<.5&&uPrem>.5){ a=.50*pow(1.-r,2.4)+.75*exp(-r*r*60.); }
    else if(k<.5){ a=(.34*pow(1.-r,1.1)+.26)*smoothstep(1.,.94,r); a+=.42*exp(-abs(u.x)*11.)*smoothstep(1.,.0,abs(u.y))*.8; }       // sodium lamp disc + streak
    else if(k<1.5){ a=pow(1.-r,1.9)*.95+smoothstep(.17,.06,r); }                         // headlight
    else { a=pow(1.-r,1.35)*.72; }
    a=clamp(a*i,0.,1.); o0=vec4(col*a,a*.92); o1=vec4(0.); }`});
 const q=new THREE.Mesh(new THREE.PlaneGeometry(1,1),m); q.scale.setScalar(size); q.frustumCulled=false; q.renderOrder=5; return q; }
// ---------- geometry ----------
export function rbox(w,h,d,r=.02,s=3){ // rounded box
  r=Math.min(r,w/2-1e-4,h/2-1e-4,d/2-1e-4); const g=new THREE.BoxGeometry(1,1,1,s*2+1,s*2+1,s*2+1); const p=g.attributes.position,n=g.attributes.normal; const hw=[w/2,h/2,d/2]; const N=s*2+1;
  for(let i=0;i<p.count;i++){ const v=[p.getX(i),p.getY(i),p.getZ(i)], o=[0,0,0], c=[0,0,0]; for(let k=0;k<3;k++){ const idx=Math.round((v[k]+.5)*N); const lo=idx<=s; const f=lo?idx/s:(N-idx)/s; /*0 at face,1 at inner*/ const sg=lo?-1:1; c[k]=sg*(hw[k]-r); o[k]=sg*Math.tan((1-f)*Math.PI/4); }
    const l=Math.hypot(...o)||1; p.setXYZ(i,c[0]+o[0]/l*r,c[1]+o[1]/l*r,c[2]+o[2]/l*r); n.setXYZ(i,o[0]/l,o[1]/l,o[2]/l); }
  return g; }
export class Tube{ constructor(nr,ns=14){ this.nr=nr;this.ns=ns; const g=this.g=new THREE.BufferGeometry(); const c=(nr+2)*(ns+1); g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(c*3),3)); g.setAttribute('normal',new THREE.BufferAttribute(new Float32Array(c*3),3)); g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(c*2),2));
   const ix=[]; for(let i=0;i<nr+1;i++)for(let j=0;j<ns;j++){const a=i*(ns+1)+j,b=a+ns+1;ix.push(a,a+1,b,b,a+1,b+1);} g.setIndex(ix); }
  set(pts,rad,flat=1,upHint=V(0,1,.001)){ const {nr,ns}=this,P=this.g.attributes.position,N=this.g.attributes.normal,UV=this.g.attributes.uv; let nx=null;
   const T=new THREE.Vector3(),b=new THREE.Vector3(),q=new THREE.Vector3(); let k=0;
   for(let ii=0;ii<nr+2;ii++){ const i=clamp(ii-1,0,nr-1),cap=(ii===0||ii===nr+1)?1:0; T.subVectors(pts[Math.min(i+1,nr-1)],pts[Math.max(i-1,0)]).normalize();
     if(!nx){nx=new THREE.Vector3().crossVectors(upHint,T);if(nx.lengthSq()<1e-6)nx.set(1,0,0);nx.normalize();} else {nx.addScaledVector(T,-nx.dot(T)).normalize();}
     b.crossVectors(T,nx); const r=cap?1e-4:rad[i]; const cs=ii===0?-1:1;
     for(let j=0;j<=ns;j++){const a=j/ns*Math.PI*2,c=Math.cos(a),s=Math.sin(a); q.copy(pts[i]).addScaledVector(nx,c*r).addScaledVector(b,s*r*flat); if(cap)q.addScaledVector(T,cs*rad[i]*.45); P.setXYZ(k,q.x,q.y,q.z);
       q.set(0,0,0).addScaledVector(nx,c*(cap?0:1)).addScaledVector(b,s*(cap?0:1)/flat).addScaledVector(T,cap?cs:0).normalize(); N.setXYZ(k,q.x,q.y,q.z); UV.setXY(k,j/ns,ii/(nr+1)); k++; } }
   P.needsUpdate=N.needsUpdate=UV.needsUpdate=true; return this; } }
export function bend(A,B,C,n=11,round=.38){ // A->B->C with rounded joint
  const p1=B.clone().lerp(A,round),p2=B.clone().lerp(C,round),o=[]; const m=n-1; for(let i=0;i<n;i++){const s=i/m; if(s<.3)o.push(A.clone().lerp(p1,s/.3)); else if(s>.7)o.push(p2.clone().lerp(C,(s-.7)/.3)); else {const k=(s-.3)/.4; o.push(p1.clone().multiplyScalar((1-k)*(1-k)).addScaledVector(B,2*k*(1-k)).addScaledVector(p2,k*k));}} return o; }
export function ik(S,H,l1,l2,pole){ const d=new THREE.Vector3().subVectors(H,S); let L=d.length(); const m=(l1+l2)*.999; if(L>m){L=m;} const dir=d.normalize(); const a=(l1*l1-l2*l2+L*L)/(2*L),h=Math.sqrt(Math.max(0,l1*l1-a*a)); const p=pole.clone().addScaledVector(dir,-pole.dot(dir)).normalize(); return S.clone().addScaledVector(dir,a).addScaledVector(p,h); }
export const cyl=(A,B,r,o,r2=r)=>{const t=new Tube(2,12).set([A,B],[r,r2]);return mesh(t.g,o)};
export function catmull(arr,s){ const n=arr.length-1,x=clamp(s)*n,i=Math.min(n-1,Math.floor(x)),f=x-i; const g=j=>arr[clamp(j,0,n)]; const a=g(i-1),b=g(i),c=g(i+1),d=g(i+2); return b.map((_,k)=>.5*((2*b[k])+(-a[k]+c[k])*f+(2*a[k]-5*b[k]+4*c[k]-d[k])*f*f+(-a[k]+3*b[k]-3*c[k]+d[k])*f*f*f)); }
export function canvasTex(w,h,draw){ const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');draw&&draw(x,w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.NoColorSpace;t.anisotropy=4;t.ctx=x;t.generateMipmaps=true;return t; }
// ---------- renderer ----------
export function makeRenderer(W,H,mw=900,mh=700){ const R=new THREE.WebGLRenderer({antialias:false,preserveDrawingBuffer:true}); R.setPixelRatio(1);R.setSize(W,H,false); R.outputColorSpace=THREE.LinearSRGBColorSpace; R.autoClear=false;
 const mk=(w,h)=>{const r=new THREE.WebGLMultipleRenderTargets(w,h,2,{minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter,type:THREE.UnsignedByteType});r.depthTexture=new THREE.DepthTexture(w,h);r.depthTexture.type=THREE.UnsignedIntType;return r};
 const main=mk(W,H),mir=mk(mw,mh); main.texture[0].minFilter=main.texture[0].magFilter=THREE.LinearFilter; const mirOut=new THREE.WebGLRenderTarget(mw,mh,{minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter});
 const pm=new THREE.ShaderMaterial({glslVersion:THREE.GLSL3,depthTest:false,depthWrite:false,uniforms:{c:{value:null},d:{value:null},z:{value:null},px:{value:new THREE.Vector2()},w:{value:1.5},nf:{value:new THREE.Vector2()},vig:{value:.10},b:{value:null},prem:{value:0},bar:{value:0},dof:{value:new THREE.Vector2(999,0)},cw:{value:new THREE.Matrix3()},pr:{value:new THREE.Vector2()},skT:U.uSkyT,skH:U.uSkyH,stars:U.uStars},
  vertexShader:`out vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}`,
  fragmentShader:`precision highp float;in vec2 u;out vec4 o;uniform sampler2D c,d,z,b;uniform vec2 px,nf,dof;uniform float w,vig,prem,stars,bar;
   vec2 lens(vec2 p){vec2 q=(p-.5)*vec2(px.y/px.x,1.)*2.;float a=px.y/px.x;return .5+(p-.5)*(1.+bar*dot(q,q))/(1.+bar*(1.+a*a));} uniform mat3 cw; uniform vec2 pr; uniform vec3 skT,skH;
   float hs(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
   vec3 skyAt(vec2 u){ vec3 r=normalize(cw*vec3((u*2.-1.)/pr,-1.)); float e=clamp(r.y,0.,1.); vec3 s=mix(skH,skT,smoothstep(.0,.42,e)); vec2 g=vec2(atan(r.x,-r.z)*26.,r.y*30.),i=floor(g),f=fract(g)-.5; float q=hs(i); vec2 o=vec2(hs(i+7.),hs(i+19.))*.7-.35; s+=stars*step(.80,q)*smoothstep(.055,.02,length(f-o))*vec3(.55,.60,.75)*smoothstep(.10,.35,e); return s; }
   float lz(vec2 p){float q=texture(z,p).r*2.-1.;return 2.*nf.x*nf.y/(nf.y+nf.x-q*(nf.y-nf.x));}
   float E(vec2 a,vec4 m,float zm){ vec4 s=texture(d,a); float e=step(.0012,abs(s.b-m.b)+abs(s.a-m.a)); vec2 n1=m.rg*2.-1.,n2=s.rg*2.-1.; vec3 A=vec3(n1,sqrt(max(0.,1.-dot(n1,n1)))),B=vec3(n2,sqrt(max(0.,1.-dot(n2,n2)))); float c=smoothstep(.42,.80,1.-dot(A,B)); return max(e,c*.85); }
   void main(){ vec2 u0=u; vec2 u=lens(u0); vec4 m=texture(d,u); float zm=lz(u); vec3 col=texture(c,u).rgb; float bl=clamp((zm-dof.x)/(dof.x*1.6),0.,1.); if(bl>.02&&dof.y>0.){ vec3 s=col; float n=1.; for(int i=0;i<16;i++){float a=float(i)*2.39996,q=sqrt((float(i)+.5)/16.); vec2 p=u+vec2(cos(a),sin(a))*q*dof.y*bl*px; float zz=lz(p); float k=step(dof.x*.8,zz); s+=texture(c,p).rgb*k; n+=k;} col=s/n; } vec4 B=prem>.5?texture(b,u):vec4(0.,0.,0.,1.); if(prem>.5&&zm>nf.y*.9){ vec4 q=texture(c,u); float k=1.-clamp(q.a,0.,1.); col=q.rgb+skyAt(u)*k; } col*=mix(vec3(.66,.63,.76),vec3(1.),B.a); vec3 base=col; float zn=zm; float e=0.; float t=0.; 
    for(int i=0;i<8;i++){float a=float(i)*.7853982+.39; vec2 q=vec2(cos(a),sin(a)); vec2 p=u+q*px*w; e+=E(p,m,zm); zn=min(zn,lz(p)); e+=E(u+q*px*w*.5,m,zm)*.8; }
    e=smoothstep(.6,3.6,e); float lu=dot(base,vec3(.3,.5,.2)); e*=mix(1.,prem>.5?.45:.30,smoothstep(12.,60.,zn)); if(prem<.5)e*=mix(1.,mix(.28,1.,smoothstep(.09,.30,lu)),smoothstep(4.5,8.,zn)); e*=1.-.75*bl*step(.5,dof.y); vec3 ink=prem>.5?base*.07+vec3(.008,.007,.018):base*vec3(.17,.12,.17)+vec3(.012,.006,.012); col=mix(col,ink,e);
    if(prem>.5){ col=clamp(col,0.,1.); col=1.-(1.-col)*(1.-B.rgb*.40); float l=dot(col,vec3(.3,.55,.15)),mx=max(col.r,max(col.g,col.b)),st=(mx-min(col.r,min(col.g,col.b)))/max(mx,.02); col=max(vec3(0.),mix(vec3(l),col,mix(1.16,1.0,smoothstep(.35,.85,st)))); col=mix(col,col*col*(3.-2.*col),.34); col=col*vec3(.955,.955,.94)+vec3(.030,.032,.050); }
    vec2 v=u0-.5; col*=1.-vig*(1.+.3*prem)*smoothstep(.35,.85,length(v*vec2(.9,1.))); o=vec4(col,1.); }`});
 // glow (rgb) and soft contact shadow (a), made small and blurred
 const qm=()=>new THREE.WebGLRenderTarget(Math.round(W/4),Math.round(H/4),{minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,depthBuffer:false}); let q1=null,q2=null;
 const QV=`out vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}`;
 const gm=new THREE.ShaderMaterial({glslVersion:THREE.GLSL3,depthTest:false,depthWrite:false,uniforms:{c:{value:null},z:{value:null},nf:{value:new THREE.Vector2()},pr:{value:new THREE.Vector2()}},vertexShader:QV,
  fragmentShader:`precision highp float;in vec2 u;out vec4 o;uniform sampler2D c,z;uniform vec2 nf,pr; float lz(vec2 p){float q=texture(z,p).r*2.-1.;return 2.*nf.x*nf.y/(nf.y+nf.x-q*(nf.y-nf.x));}
   void main(){ vec2 s=.25/vec2(textureSize(c,0))*4.; vec3 b=vec3(0.); for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){vec4 q=texture(c,u+vec2(i,j)*s);b+=q.rgb*smoothstep(.35,.9,q.a)*smoothstep(.45,.85,max(q.r,max(q.g,q.b)));} b/=9.;
    float zm=lz(u),oc=0.; if(zm<30.){ for(int i=0;i<12;i++){ float a=float(i)*2.39996,q=sqrt((float(i)+.5)/12.),R=.13*q; vec2 e=vec2(cos(a)*pr.x,sin(a)*pr.y)*R/zm*.5; float za=lz(u+e),zb=lz(u-e),M=.16; float ka=1.-smoothstep(M*.5,M,zm-za),kb=1.-smoothstep(M*.5,M,zm-zb); float k=(zm-2./(1./za+1./zb))*ka*kb; oc+=smoothstep(.006,.07,k); } oc/=12.; }
    o=vec4(b,1.-clamp(oc*1.5,0.,.85)); }`});
 const bm=new THREE.ShaderMaterial({glslVersion:THREE.GLSL3,depthTest:false,depthWrite:false,uniforms:{c:{value:null},s:{value:new THREE.Vector2()}},vertexShader:QV,
  fragmentShader:`precision highp float;in vec2 u;out vec4 o;uniform sampler2D c;uniform vec2 s;void main(){vec4 t=vec4(0.);float n=0.,m=0.;for(int i=-9;i<=9;i++){float x=float(i),g=exp(-x*x/36.),h=exp(-x*x/3.);vec4 q=texture(c,u+s*x);t.rgb+=q.rgb*g;t.a+=q.a*h;n+=g;m+=h;}o=vec4(t.rgb/n,t.a/m);}`});
 const ps=new THREE.Scene(); ps.add(new THREE.Mesh(new THREE.PlaneGeometry(2,2),pm)); ps.children[0].frustumCulled=false; const pc=new THREE.Camera();
 const sky=new THREE.Color().setRGB(12/255,19/255,43/255,THREE.LinearSRGBColorSpace);
 const sm=mk(1536,1536),sc_=new THREE.OrthographicCamera(-2.7,2.7,2.7,-2.7,.1,15),dummy=new THREE.DataTexture(new Uint8Array([255,255,255,255]),1,1);dummy.needsUpdate=true;U.uShT.value=dummy;
 function shadowPass(scene,center,dir,hide,half=2.7){ const v=hide.map(o=>o.visible);hide.forEach(o=>o.visible=false);sc_.left=-half;sc_.right=half;sc_.top=half;sc_.bottom=-half;sc_.updateProjectionMatrix();sc_.position.copy(center).addScaledVector(dir,7);sc_.up.set(Math.abs(dir.y)>.97?1:0,Math.abs(dir.y)>.97?0:1,0);sc_.lookAt(center);sc_.updateMatrixWorld();U.uShT.value=dummy;U.uShOn.value=0;U.uPass.value=1;R.setRenderTarget(sm);R.setClearColor(sky,1);R.clear(true,true,true);R.render(scene,sc_);U.uPass.value=0;hide.forEach((o,i)=>o.visible=v[i]);U.uShM.value.multiplyMatrices(sc_.projectionMatrix,sc_.matrixWorldInverse);U.uShT.value=sm.depthTexture;U.uShOn.value=1; }
 function draw(scene,cam,rt,out,lw){ cam.updateMatrixWorld(); const P_=U.uPrem.value>.5;if(P_)sky.setRGB(U.uSky.value.x,U.uSky.value.y,U.uSky.value.z,THREE.LinearSRGBColorSpace); U.uCam.value.setFromMatrixPosition(cam.matrixWorld); R.setRenderTarget(rt); R.setClearColor(sky,P_?0:1); R.clear(true,true,true); R.render(scene,cam);
   pm.uniforms.c.value=rt.texture[0];pm.uniforms.d.value=rt.texture[1];pm.uniforms.z.value=rt.depthTexture;pm.uniforms.px.value.set(1/rt.width,1/rt.height);pm.uniforms.w.value=lw;pm.uniforms.nf.value.set(cam.near,cam.far);
   const pr=U.uPrem.value>.5&&out===null;pm.uniforms.prem.value=pr?1:0;if(pr){ q1??=qm();q2??=qm();const fs=ps.children[0],e=cam.projectionMatrix.elements;gm.uniforms.c.value=rt.texture[0];gm.uniforms.z.value=rt.depthTexture;gm.uniforms.nf.value.set(cam.near,cam.far);gm.uniforms.pr.value.set(e[0],e[5]);pm.uniforms.pr.value.set(e[0],e[5]);pm.uniforms.cw.value.setFromMatrix4(cam.matrixWorld);
    fs.material=gm;R.setRenderTarget(q1);R.render(ps,pc);fs.material=bm;const k=H/4/480;bm.uniforms.c.value=q1.texture;bm.uniforms.s.value.set(1.4*k/q1.width,0);R.setRenderTarget(q2);R.render(ps,pc);bm.uniforms.c.value=q2.texture;bm.uniforms.s.value.set(0,1.4*k/q1.height);R.setRenderTarget(q1);R.render(ps,pc);fs.material=pm;pm.uniforms.b.value=q1.texture; } R.setRenderTarget(out); R.render(ps,pc); }
 return {R,main,mir,mirOut,draw,sky,shadowPass,pm}; }

// C1-smooth monotone curve through [[t,v],...]: no stop-and-go at the keys
export function curve(t,ks){ const n=ks.length; if(t<=ks[0][0])return ks[0][1]; if(t>=ks[n-1][0])return ks[n-1][1]; const d=[],m=[]; for(let i=0;i<n-1;i++)d.push((ks[i+1][1]-ks[i][1])/(ks[i+1][0]-ks[i][0])); m[0]=ks.v0??d[0]; m[n-1]=ks.v1??0; for(let i=1;i<n-1;i++)m[i]=d[i-1]*d[i]<=0?0:2*d[i-1]*d[i]/(d[i-1]+d[i]); let i=0; while(t>ks[i+1][0])i++; const h=ks[i+1][0]-ks[i][0],s=(t-ks[i][0])/h,s2=s*s,s3=s2*s; return ks[i][1]*(2*s3-3*s2+1)+h*m[i]*(s3-2*s2+s)+ks[i+1][1]*(-2*s3+3*s2)+h*m[i+1]*(s3-s2); }
// two-wheel vehicle: front axle follows ground path f(s)->[x,z]; rear axle is dragged behind it. Returns pose, lean, wheel travel, speed.
export function ride(f,u,{fr,re,h0=0,from=-.6,lean=1}){ const WB=fr+re,dt=1/120; let F=f(from),B=[F[0]+Math.sin(h0)*WB,F[1]+Math.cos(h0)*WB],trav=0,ln=0,vel=0,h=h0; const n=Math.max(0,Math.round((u-from)/dt)); for(let i=1;i<=n;i++){ const G=f(from+i*dt),dx=G[0]-F[0],dz=G[1]-F[1]; const ux=B[0]-G[0],uz=B[1]-G[1],l=Math.hypot(ux,uz)||1; const Bn=[G[0]+ux/l*WB,G[1]+uz/l*WB]; const hn=Math.atan2(ux/l,uz/l); let dh=hn-h; dh=Math.atan2(Math.sin(dh),Math.cos(dh)); const fw=-(dx*Math.sin(hn)+dz*Math.cos(hn)); trav+=fw; vel=fw/dt; const tgt=clamp(dh/dt*Math.abs(vel)*.055,-.42,.42)*lean; ln+=(tgt-ln)*(1-Math.exp(-dt*9)); h+=dh; F=G; B=Bn; } return {x:F[0]+Math.sin(h)*fr,z:F[1]+Math.cos(h)*fr,h,lean:ln,trav,vel}; }
