import * as THREE from 'three';
export const hex = h => { const n = parseInt(h.slice(1), 16); return new THREE.Vector3((n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255); };
export const INK = hex('#0d0a17');
// uniforms every material shares
export const G = {
  uSun: { value: new THREE.Vector3(.5, .5, .5).normalize() }, uEye: { value: new THREE.Vector3() }, uShadowM: { value: new THREE.Matrix4() }, uShadowT: { value: null }, uShadowOn: { value: 1 }, uTexel: { value: 1 / 4096 },
  uShadeMul: { value: new THREE.Vector3(.60, .47, .66) }, uHaze: { value: hex('#f4a866') }, uHazeR: { value: new THREE.Vector2(9, 95) }, uHazeC: { value: new THREE.Vector3() }, uH: { value: 1080 }, uProjY: { value: 1 }, uPaint: { value: null }, uTime: { value: 0 }, uRim: { value: hex('#f6c17c') }, uRimOn: { value: 1 }, uCharSh: { value: 1 },
};
const COMMON = `
uniform vec3 uSun,uEye,uShadeMul,uHaze,uHazeC,uRim; uniform vec2 uHazeR; uniform float uShadowOn,uTexel,uTime,uRimOn; uniform mat4 uShadowM; uniform sampler2D uShadowT,uPaint;
float shadowAt(vec3 w, vec3 n){ if(uShadowOn<.5) return 1.; vec4 s=uShadowM*vec4(w+n*.012,1.); vec3 c=s.xyz*.5+.5; if(c.x<0.||c.x>1.||c.y<0.||c.y>1.||c.z>1.) return 1.;
 float b=.0007,r=0.; vec2 f=fract(c.xy/uTexel-.5), i=(floor(c.xy/uTexel-.5)+.5)*uTexel;
 float a0=step(c.z-b,texture2D(uShadowT,i).r),a1=step(c.z-b,texture2D(uShadowT,i+vec2(uTexel,0.)).r),a2=step(c.z-b,texture2D(uShadowT,i+vec2(0.,uTexel)).r),a3=step(c.z-b,texture2D(uShadowT,i+vec2(uTexel)).r);
 r=mix(mix(a0,a1,f.x),mix(a2,a3,f.x),f.y); float w2=max(fwidth(r),.12); return smoothstep(.5-w2*.5,.5+w2*.5,r); }
float shadowSoft(vec3 w, vec3 n){ if(uShadowOn<.5) return 1.; vec4 s=uShadowM*vec4(w+n*.017,1.); vec3 c=s.xyz*.5+.5; if(c.x<0.||c.x>1.||c.y<0.||c.y>1.||c.z>1.) return 1.;
 vec2 q=c.xy/uTexel-.5, f=fract(q), i=(floor(q)+.5)*uTexel; float r=0.,t=0.; for(int y=-2;y<=3;y++) for(int x=-2;x<=3;x++){ vec2 o=vec2(float(x),float(y)); vec2 k=max(vec2(0.),1.-abs(o-f)/3.); float a=k.x*k.y; r+=a*step(c.z-.0008,texture2D(uShadowT,i+o*uTexel).r); t+=a; } r/=t; float g=max(fwidth(r),.05); return smoothstep(.5-g,.5+g,r); }
vec3 haze(vec3 c, vec3 w){ float d=distance(w,uHazeC); float h=smoothstep(uHazeR.x,uHazeR.y,d); return mix(c,uHaze,h*.86); }
`;
const VERT = `
attribute vec3 aCol; attribute vec3 aBind; varying vec3 vW,vN,vC,vB; varying vec2 vUv;
void main(){ vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; vN=mat3(modelMatrix)*normal; vC=aCol; vB=aBind; vUv=uv; gl_Position=projectionMatrix*viewMatrix*w; }`;

// characters: flat two tones, own light, rim, optional drawn face
export function charMat({ light, shade, face, c, r, head, crescent = 42, rim = 1, noShadow, decal, gloss = 0, cloth = 0 }) {
  return new THREE.ShaderMaterial({
    uniforms: { ...G, uL: { value: hex(light) }, uS: { value: hex(shade) }, uFace: { value: face || null }, uFC: { value: new THREE.Vector4(...(c || [0, 0, 0]), r || 1) }, uHeadL: { value: new THREE.Vector3(0, 0, 1) }, uRk: { value: rim }, uFlat: { value: 0 }, uFlatC: { value: new THREE.Vector3() }, uDec: { value: decal?.map || null }, uDC: { value: new THREE.Vector4(...(decal?.c || [0, 0, 0]), decal?.h || 1) }, uGl: { value: gloss }, uCl: { value: cloth } },
    defines: { ...(decal ? { DEC: 1 } : {}), ...(face ? { FACE: 1 } : {}), ...(head ? { HEAD: 1 } : {}), ...(noShadow ? { NOSH: 1 } : {}) },
    vertexShader: VERT,
    fragmentShader: COMMON + `
uniform float uCharSh; uniform vec3 uL,uS,uHeadL,uFlatC; uniform float uRk,uFlat; uniform sampler2D uFace,uDec; uniform vec4 uFC,uDC; uniform float uGl,uCl; varying vec3 vW,vN,vC,vB; varying vec2 vUv;
void main(){ vec3 N=normalize(vN), Vv=normalize(uEye-vW);
 vec3 S=uHeadL; float d=dot(N,S); 
#ifdef HEAD
 float th=0.;
#else
 float th=.10;
#endif
 float w=fwidth(d)*.75+.002; float lit=smoothstep(th-w,th+w,d);
#ifndef NOSH
 lit*=mix(1.,shadowSoft(vW,N),uCharSh);
#endif
 float core=1.-smoothstep(-.52-w,-.52+w,d);
 vec3 col=mix(uS*(1.-.17*core*(1.-lit)),uL,lit);
#ifndef HEAD
 col*=mix(vec3(.93,.90,1.),vec3(1.035,1.02,.985),smoothstep(-.7,.8,N.y));
 col+=uS*vec3(.34,.20,.10)*smoothstep(.15,.95,-N.y)*(1.-lit);
#else
 col*=mix(vec3(.95,.935,.985),vec3(1.),smoothstep(-.9,.2,N.y));
#endif
 if(uCl>0.){ vec2 q=vB.xy*2.3+vB.z*.9; float p=texture2D(uPaint,q).r, p2=texture2D(uPaint,q*3.1+.4).r; col*=1.+uCl*((floor(p*4.)/3.-.5)*.13+(step(.63,p2)-step(p2,.30))*.035); }
#ifdef DEC
 { vec2 q=(vB.xy-uDC.xy)/uDC.w; if(abs(q.x)<1.&&abs(q.y)<1.){ float bk=step(vB.z,-.012); vec2 t=vec2((q.x*.5+.5)*.5+bk*.5,q.y*.5+.5); vec3 k=texture2D(uDec,t).rgb; col*=mix(k,vec3(1.),smoothstep(.022,.0,abs(vB.z+.012))*.0); } }
#endif
 if(uGl>0.){ vec3 Hh=normalize(S+Vv*1.1); float g=pow(max(dot(N,Hh),0.),70.); float gw=fwidth(g)+.004; col=mix(col,1.-(1.-col)*(1.-vec3(1.,.90,.74)*uGl),smoothstep(.62-gw,.62+gw,g)*lit); }
 float nv=dot(N,Vv); vec3 side=normalize(uSun-Vv*dot(uSun,Vv)); float beh=smoothstep(.35,-.25,dot(uSun,Vv)); float ed=mix(.17,.33,beh); float rm=smoothstep(ed,ed-.05,nv)*smoothstep(.28,.38,dot(N,side))*uRk*uRimOn*mix(.62,1.,beh); col=mix(col,uRim,rm);
#ifdef FACE
 vec3 q=(vB-uFC.xyz)/uFC.w; if(q.z>.05){ vec4 f=texture2D(uFace,q.xy*.5+.5); col=mix(col,f.rgb/max(f.a,.001)*mix(vec3(.80,.74,.88),vec3(1.),lit),f.a); }
#endif
 if(uFlat>.5) col=uFlatC;
 gl_FragColor=vec4(col,0.); }`,
  });
}
// world: vertex colour x painted noise x optional map
export function worldMat({ map, paint = 1, scale = .35, unlit, side = THREE.FrontSide, ripple } = {}) {
  return new THREE.ShaderMaterial({
    uniforms: { ...G, uMap: { value: map || null }, uPk: { value: paint }, uPs: { value: scale } }, side, defines: { ...(map ? { MAP: 1 } : {}), ...(unlit ? { UNLIT: 1 } : {}) }, vertexShader: VERT,
    fragmentShader: COMMON + `
uniform sampler2D uMap; uniform float uPk,uPs; varying vec3 vW,vN,vC,vB; varying vec2 vUv;
void main(){ vec3 N=normalize(vN); vec3 a=abs(N); vec3 col=vC;
#ifdef MAP
 col*=texture2D(uMap,vUv).rgb;
#endif
 vec2 puv=a.y>.6?vW.xz:(a.x>a.z?vW.zy:vW.xy); float p=texture2D(uPaint,puv*uPs).r; float p2=texture2D(uPaint,puv*uPs*3.7+.37).r; col*=1.+uPk*(floor(p*4.)/3.-.5)*.16+uPk*(step(.62,p2)*.05-step(p2,.3)*.05);
#ifndef UNLIT
 float d=dot(N,uSun); float w=fwidth(d)+.002; float lit=smoothstep(.06-w,.06+w,d)*shadowAt(vW,N); col=mix(col*uShadeMul,col,lit);
#endif
 gl_FragColor=vec4(haze(col,vW),1.); }`,
  });
}
export function inkMat(width, { haze = 0, color = INK, min = 1.2, max = 6, bias = 0 } = {}) {
  return new THREE.ShaderMaterial({
    uniforms: { ...G, uW: { value: width }, uBias: { value: bias }, uInk: { value: color }, uHz: { value: haze }, uMM: { value: new THREE.Vector2(min, max) }, uFlat: { value: 0 }, uFlatC: { value: new THREE.Vector3() } }, side: THREE.BackSide,
    vertexShader: `attribute vec3 aSN; attribute float aLW; uniform float uW,uH,uProjY,uBias; uniform vec2 uMM; varying vec3 vW;
void main(){ vec3 p=(modelMatrix*vec4(position,1.)).xyz; vec3 n=normalize(mat3(modelMatrix)*aSN); vec4 c=projectionMatrix*viewMatrix*vec4(p,1.); float px=uW*uProjY/max(c.w,.01)*uH*.5; float k=uH/1080.; p+=n*uW*aLW*clamp(px,uMM.x*k,uMM.y*k)/px; vW=p; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); gl_Position.z+=uBias*gl_Position.w; }`,
    fragmentShader: COMMON + `uniform vec3 uInk,uFlatC; uniform float uHz,uFlat; varying vec3 vW; void main(){ vec3 c=uInk; if(uHz>.5) c=haze(c,vW); if(uFlat>.5) c=uFlatC; gl_FragColor=vec4(c,1.); }`,
  });
}
export const depthMat = new THREE.ShaderMaterial({ vertexShader: 'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'void main(){gl_FragColor=vec4(1.);}', side: THREE.DoubleSide });
export const flatMat = (c, o = {}) => new THREE.ShaderMaterial({ uniforms: { ...G, uC: { value: typeof c === 'string' ? hex(c) : c }, uA: { value: o.alpha ?? 1 } }, side: THREE.DoubleSide, transparent: !!o.transparent, depthWrite: !o.transparent, depthTest: o.depthTest ?? true, vertexShader: 'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform vec3 uC;uniform float uA;void main(){gl_FragColor=vec4(uC,uA);}' });

export class Shadow {
  constructor(size = 4096) { this.size = size; this.rt = new THREE.WebGLRenderTarget(size, size, { depthTexture: new THREE.DepthTexture(size, size, THREE.UnsignedIntType), minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }); this.cam = new THREE.OrthographicCamera(-8, 8, 8, -8, .1, 80); G.uShadowT.value = this.rt.depthTexture; G.uTexel.value = 1 / size; }
  render(r, scene, sun, center, half) {
    const c = this.cam; c.left = c.bottom = -half; c.right = c.top = half; c.position.copy(center).addScaledVector(sun, 40); c.up.set(0, 1, 0); c.lookAt(center); c.updateProjectionMatrix(); c.updateMatrixWorld();
    G.uShadowM.value.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse);
    const hid = []; scene.traverse(o => { if (o.isMesh && o.visible && !o.userData.cast) { o.visible = false; hid.push(o); } });
    scene.overrideMaterial = depthMat; r.setRenderTarget(this.rt); r.clear(); r.render(scene, c); scene.overrideMaterial = null; r.setRenderTarget(null); hid.forEach(o => o.visible = true);
  }
}

// a figure from human.js as meshes; call update() after skin()
const tint = (s, k = .30) => hex(s).multiplyScalar(k).addScaledVector(INK, .62);
export function figureMeshes(F, pal, { faceTex, outline = .0065, headOutline = .015, rim = 1, noHeadShadow = true, decals = {} } = {}) {
  const grp = new THREE.Group(), list = [], S = F.S;
  for (const p of F.parts) {
    const g = new THREE.BufferGeometry(), n = p.pos.length / 3; p.wp ||= new Float32Array(n * 3); p.wn ||= new Float32Array(n * 3);
    const pa = new THREE.BufferAttribute(p.wp, 3), na = new THREE.BufferAttribute(p.wn, 3); pa.setUsage(THREE.DynamicDrawUsage); na.setUsage(THREE.DynamicDrawUsage);
    g.setAttribute('position', pa); g.setAttribute('normal', na); g.setAttribute('aSN', na); g.setAttribute('aLW', new THREE.BufferAttribute(p.lw, 1)); g.setIndex(new THREE.BufferAttribute(p.idx, 1));
    const [l, s] = pal[p.color]; const hero = p.color === 'head';
    g.setAttribute('aBind', new THREE.BufferAttribute(p.pos, 3));
    const m = new THREE.Mesh(g, charMat({ light: l, shade: s, face: p.face ? faceTex : null, c: p.face?.c, r: p.face?.r, head: hero, noShadow: hero && noHeadShadow, rim, decal: decals[p.name] || decals[p.name.replace(/[RL]$/, '')], gloss: { metal: .9, hair: .16, belt: .22, shoe: .25, accent: .7, skin: S.kind === 'hero' ? 0 : .20 }[p.color] || 0, cloth: { shirt: 1, trousers: .9, cap: .9, skin: S.kind === 'hero' ? 0 : .35, belt: .8, shoe: .8 }[p.color] || 0 })); m.userData = { cast: 1, char: 1, part: p.name };
    const o = new THREE.Mesh(g, inkMat(hero || p.name === 'mark' ? headOutline * (hero ? 1 : .5) : outline, { color: tint(s), bias: /^arm/.test(p.name) ? .0003 : 0 })); o.userData = { ink: 1, char: 1, part: p.name };
    m.frustumCulled = o.frustumCulled = false; grp.add(m, o); list.push({ m, o, pa, na, hero });
  }
  return { grp, list, F, update() { for (const l of list) { l.pa.needsUpdate = l.na.needsUpdate = true; } },
    // the figure's own light: head crescent from the lens, body from the sun turned towards the lens
    light(cam, center, mixK = .72, c2) { const v = new THREE.Vector3().subVectors(cam.position, c2 || center).normalize(), s = G.uSun.value, right = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 0), up = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 1);
      const sx = s.dot(right) >= 0 ? 1 : -1, side = right.clone().multiplyScalar(sx * .86).addScaledVector(up, .50).normalize(), mk = a => v.clone().multiplyScalar(Math.cos(a * Math.PI / 180)).addScaledVector(side, Math.sin(a * Math.PI / 180)).normalize();
      const h = mk(43), b = s.clone().lerp(mk(mixK > .9 ? 48 : 62), mixK).normalize(); for (const l of list) l.m.material.uniforms.uHeadL.value.copy(l.hero ? h : b); } };
}
