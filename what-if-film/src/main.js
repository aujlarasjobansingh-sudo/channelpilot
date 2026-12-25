import * as THREE from 'three';
import anton from '@fontsource/anton/files/anton-latin-400-normal.woff2';
import { G, hex, Shadow } from './toon.js';
import { buildPlace } from './place.js';
import { Film } from './film.js';
import { makeShots } from './shots.js';
import { addLong } from './long.js';
import { BAR, barPoint, CNT } from './props.js';
let r, film, shots, sh, cam, quad, qs, qc, rtA, rtB, rtC, acc, W, H;
const FS = 'varying vec2 u;void main(){u=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}';
const blur = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { t: { value: null }, z: { value: null }, inv: { value: new THREE.Matrix4() }, prev: { value: new THREE.Matrix4() }, k: { value: 1 } }, vertexShader: FS, fragmentShader: 'varying vec2 u;uniform sampler2D t,z;uniform mat4 inv,prev;uniform float k;void main(){float d=min(texture2D(z,u).r,.99999);vec4 w=inv*vec4(vec3(u,d)*2.-1.,1.);w/=w.w;vec4 p=prev*w;vec2 v=(u-(p.xy/p.w*.5+.5))*k;float L=length(v);if(p.w<.05)v=vec2(.12,0.);v*=min(1.,.22/max(L,1e-4));vec3 c=vec3(0.);float n=0.;for(int i=0;i<40;i++){float s=(float(i)+.5)/40.-.5;c+=texture2D(t,clamp(u+v*s,.001,.999)).rgb;n+=1.;}gl_FragColor=vec4(c/n,1.);}' });
const post = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { t: { value: null }, o: { value: null }, oOn: { value: 0 }, warm: { value: 0 }, rough: { value: 0 }, seed: { value: 0 }, dim: { value: 1 }, k: { value: 1 }, vig: { value: 1 }, tK: { value: 0 }, tD: { value: new THREE.Vector3() }, tL: { value: new THREE.Vector3(1, 1, 1) } }, vertexShader: FS, fragmentShader: `varying vec2 u;uniform sampler2D t,o;uniform float oOn,warm,rough,seed,dim,k,vig,tK; uniform vec3 tD,tL;
float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1))+seed)*43758.5);} float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){vec2 q=u;if(rough>0.){vec2 a=u*vec2(1.78,1.)*70.;q+=(vec2(n(a),n(a+9.))-.5)*.0045*rough+(vec2(n(a*4.),n(a*4.+5.))-.5)*.0022*rough;}vec4 c4=texture2D(t,q); vec3 c=c4.rgb; if(tK>0.){ float l=dot(c,vec3(.34,.50,.16)); c=mix(c,mix(tD,tL,smoothstep(.10,.92,l)),tK*mix(.16,1.,c4.a)); }
 if(warm>0.)c=mix(c,1.-(1.-c)*(1.-vec3(1.,.70,.34)*.85),warm*smoothstep(.05,1.,u.y));
 vec2 e=(u-.5)*vec2(1.05,1.);c*=1.-vig*.22*smoothstep(.30,.80,length(e));
 if(oOn>.5){vec4 s=texture2D(o,u);c=mix(c,s.rgb/max(s.a,.001),s.a);} gl_FragColor=vec4(c*dim,k);}` });
const copy = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { t: { value: null }, k: { value: 1 } }, transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, vertexShader: FS, fragmentShader: 'varying vec2 u;uniform sampler2D t;uniform float k;void main(){gl_FragColor=texture2D(t,u)*k;}' });
function pass(m, target) { quad.material = m; r.setRenderTarget(target); r.render(qs, qc); }
window.boot = async (w, h, T) => {
  W = w; H = h; const f = new FontFace('Anton', `url(${anton})`); document.fonts.add(await f.load());
  THREE.ColorManagement.enabled = false; r = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true }); r.outputColorSpace = THREE.LinearSRGBColorSpace; r.setSize(w, h, false); r.autoClear = false; document.body.appendChild(r.domElement);
  const rt = (s, depth) => new THREE.WebGLRenderTarget(w, h, { samples: s, ...(depth ? { depthTexture: new THREE.DepthTexture(w, h, THREE.UnsignedIntType) } : {}) }); rtA = rt(4); rtB = rt(4, true); rtC = rt(0); acc = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, depthBuffer: false });
  quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); quad.frustumCulled = false; qs = new THREE.Scene(); qs.add(quad); qc = new THREE.Camera();
  G.uSun.value.set(.42, .36, -.83).normalize(); G.uHazeC.value.set(0, 1, 0); sh = new Shadow(4096); cam = new THREE.PerspectiveCamera(35, w / h, .04, 900); cam.updateMatrixWorld();
  window.LONG = T.long; film = new Film(T); film.camRef = cam; window.film = film; film.world = buildPlace(); film.scene.add(film.world); shots = makeShots(film, T); if (T.long) addLong(film, T); window.shots = shots; return JSON.stringify({ grips: film.gripReport, neck: film.rad, frames: T.frames });
};
const setCam = (c, jx = 0, jy = 0) => { cam.fov = c.fov; cam.position.set(...c.pos); cam.up.set(...(c.up || [0, 1, 0])); cam.lookAt(...c.at); if (c.roll) cam.rotateZ(c.roll * Math.PI / 180); if (c.shake) { cam.rotateX(c.shake[0]); cam.rotateY(c.shake[1]); } cam.setViewOffset(W, H, jx, jy, W, H); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); G.uEye.value.copy(cam.position); G.uProjY.value = cam.projectionMatrix.elements[5]; G.uH.value = H; };
const vis = (f) => film.scene.traverse(o => { if (o.isMesh) { if (o.userData.v0 === undefined) o.userData.v0 = o.visible; o.visible = !!(o.userData.v0 && f(o)); } });
const unvis = () => film.scene.traverse(o => { if (o.isMesh && o.userData.v0 !== undefined) { o.visible = o.userData.v0; delete o.userData.v0; } });
const JIT = [[0, 0], [.35, -.2], [-.2, .35], [-.35, -.3]];
window.draw = (i, passes = 1, noWorld) => {
  const S = shots.at(i), st = S.run(cam, setCam); // poses, meshes, effects
  G.uTime.value = i / 24; G.uCharSh.value = st.charSh ?? 1; film.world.userData.near.visible = st.id === 'wide'; r.setClearColor(0x000000, 1); r.shadowMap.enabled = false;
  if (!st.flat) { sh.render(r, film.scene, G.uSun.value, new THREE.Vector3(...(st.shadowC || [.4, 0, .6])), st.shadowH || 7.5); }
  r.setRenderTarget(acc); r.setClearColor(0, 0); r.clear();
  for (let p = 0; p < passes; p++) {
    setCam(st.cam, ...JIT[p]); film.hm.light(cam, new THREE.Vector3(0, 1.3, 0), st.lightMix, st.lightC && new THREE.Vector3(...st.lightC)); film.bm.light(cam, new THREE.Vector3(...film.bs.W.chest.o)); film.em?.light(cam, new THREE.Vector3(.1, 1.2, 1)); for (const c of film.cr) c.M.light(cam, new THREE.Vector3(c.x, 1.2, c.z)); const L = film.hm.list.find(l => !l.hero).m.material.uniforms.uHeadL.value; film.scene.traverse(o => { if (o.userData.char && o.material.uniforms.uHeadL && !o.userData.part) o.material.uniforms.uHeadL.value.copy(L); });
    r.setClearColor(new THREE.Color(...(st.flat ? st.flat.bg : [0, 0, 0])), 1);
    if (st.flat) { vis(o => o.userData.char && !o.userData.fx && st.flat.show(o)); film.scene.traverse(o => { if (o.isMesh && o.visible && o.material.uniforms?.uFlat) { o.material.uniforms.uFlat.value = 1; o.material.uniforms.uFlatC.value.set(...st.flat.col(o)); } }); r.setRenderTarget(rtA); r.clear(); r.render(film.scene, cam); film.scene.traverse(o => { if (o.isMesh && o.material.uniforms?.uFlat) o.material.uniforms.uFlat.value = 0; }); unvis(); }
    else if (st.smear) { vis(o => !o.userData.char || film.cr.some(c => c.M.grp === o.parent)); r.setRenderTarget(rtB); r.clear(); r.render(film.scene, cam); unvis(); const vp = new THREE.Matrix4().multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); blur.uniforms.inv.value.copy(vp).invert(); setCam(st.smear.prev, ...JIT[p]); blur.uniforms.prev.value.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); setCam(st.cam, ...JIT[p]); blur.uniforms.t.value = rtB.texture; blur.uniforms.z.value = rtB.depthTexture; blur.uniforms.k.value = st.smear.k;
      r.setRenderTarget(rtA); r.clear(); pass(blur, rtA); r.clearDepth(); vis(o => o.userData.char && !film.cr.some(c => c.M.grp === o.parent)); r.setRenderTarget(rtA); r.render(film.scene, cam); unvis(); }
    else { r.setRenderTarget(rtA); r.clear(); r.render(film.scene, cam); }
    copy.uniforms.t.value = rtA.texture; copy.uniforms.k.value = 1 / passes; pass(copy, acc);
  }
  const u = post.uniforms; u.t.value = acc.texture; u.warm.value = st.warm || 0; u.rough.value = st.rough || 0; u.seed.value = i % 7; u.vig.value = st.flat ? 0 : 1; u.tK.value = st.tint ? st.tint.k : 0; if (st.tint) { u.tD.value.copy(hex(st.tint.d)); u.tL.value.copy(hex(st.tint.l)); } u.oOn.value = 0; let ot; if (st.overlay) { const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'); x.scale(W / 1920, H / 1080); st.overlay(x, v => { const q = new THREE.Vector3(...v).project(cam); return [(q.x * .5 + .5) * 1920, (.5 - q.y * .5) * 1080]; }); ot = new THREE.CanvasTexture(c); ot.premultiplyAlpha = true; u.o.value = ot; u.oOn.value = 1; }
  pass(post, null); ot?.dispose(); return JSON.stringify(st.log || {});
};
window.png = () => r.domElement.toDataURL('image/png').split(',')[1];
// ---- measurements for checks.mjs, from the finished skin
window.measure = i => {
  const S = shots.at(i), st = S.run(cam, setCam), V3 = THREE.Vector3, H0 = film.H, B0 = film.B, part = (F, n) => F.parts.find(p => p.name === n), o = { i, id: st.id };
  const lineOf = () => { const b = film.bar.state, P = []; for (let k = 0; k <= 164; k++) P.push(barPoint(b, k / 164 * BAR.L)[0]); return P; }, L = lineOf();
  const dBar = (F, name, z) => { const w = part(F, name).wp; let m = 9; for (let k = 0; k < w.length; k += 3) { if (z && !z(w[k], w[k + 1], w[k + 2])) continue; for (let j = 0; j < 164; j++) { const a = L[j], b = L[j + 1], dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], px = w[k] - a[0], py = w[k + 1] - a[1], pz = w[k + 2] - a[2]; if (Math.abs(px) + Math.abs(py) + Math.abs(pz) > m + .1) continue; const t = Math.max(0, Math.min(1, (px * dx + py * dy + pz * dz) / (dx * dx + dy * dy + dz * dz))); m = Math.min(m, Math.hypot(px - dx * t, py - dy * t, pz - dz * t) - BAR.r); } } return m; };
  const held = ['wide', 'over', 'ride', 'arrive', 'drawn'].includes(st.id), hit = ['drawn', 'slow', 'slide', 'bored', 'count', 'last'].includes(st.id);
  if (held) for (const K of 'RL') { const f = [0, 1, 2, 3, 4].map(q => dBar(B0, 'finger' + q + K)); o['grip' + K] = Math.max(...f); const pm = dBar(B0, 'arm' + K); if (Math.min(...f, pm) < -.006) o['grip' + K] = Math.min(...f, pm); }
  if (hit) { o.neck = dBar(H0, 'neck'); o.barHead = dBar(H0, 'head'); o.barShirt = Math.min(...['shirt', 'collar', 'armR', 'armL', 'finger0R', 'finger1R', 'finger4R'].map(n => dBar(H0, n))); }
  { const h = film.hs.W.haR, c = [CNT.d, 0, CNT.n]; let m = 9; for (const n of ['armR', 'finger0R', 'finger1R', 'finger2R', 'finger3R', 'finger4R']) { const w = part(H0, n).wp; for (let k = 0; k < w.length; k += 3) { const v = [w[k] - h.o[0], w[k + 1] - h.o[1], w[k + 2] - h.o[2]], q = h.f.map((f, j) => v[0] * f[0] + v[1] * f[1] + v[2] * f[2] - c[j]), r = Math.hypot(q[0], q[1]) - CNT.r, e = Math.abs(q[2]) - CNT.h / 2; m = Math.min(m, Math.min(Math.max(r, e), 0) + Math.hypot(Math.max(r, 0), Math.max(e, 0))); } } o.counterSkin = m; }
  const lg = s => Math.max(s.log.overR, s.log.overL, s.log.legoverR, s.log.legoverL); o.over = Math.max(lg(film.hs), lg(film.bs)); o.ov = JSON.stringify([film.hs.log, film.bs.log].map(l => ['overR','overL','legoverR','legoverL'].map(k => +(l[k]*1e3).toFixed(0)))); o.wrist = Math.max(film.hs.log.wristR, film.hs.log.wristL, film.bs.log.wristR, film.bs.log.wristL); o.wr = [film.hs.log.wristR, film.hs.log.wristL, film.bs.log.wristR, film.bs.log.wristL].map(Math.round);
  o.hfR = film.hs.W.toR.o; o.hfL = film.hs.W.toL.o; o.bfR = film.bs.W.toR.o; o.bfL = film.bs.W.toL.o;
  const hd = film.hs.W.head, hf = hd.f[1], hc = new V3(...hd.o), v = new V3().subVectors(cam.position, hc).normalize(); o.face = Math.acos(v.dot(new V3(...hf))) * 180 / Math.PI; if (film.testerLog) { const g = film.testerLog; o.tOver = Math.max(g.overR, g.overL, g.legoverR, g.legoverL); o.tWrist = Math.max(g.wristR, g.wristL); o.tl = ['overR', 'overL', 'legoverR', 'legoverL', 'wristR', 'wristL'].map(k => +(g[k] * (k[0] === 'w' ? 1 : 1000)).toFixed(0)); } return o;
};
