// The arena film: boots the picture, draws one frame at any time.
import * as THREE from 'three';
import { makeTeaser } from './teaser.js';
import { makeReel } from './reel.js';
import anton from '@fontsource/anton/files/anton-latin-400-normal.woff2';
import { G, hex, Shadow } from '../toon.js';
import { FS, blur, post, lens, bright, gauss, rays, copy } from '../passes.js';
import { buildArena } from './place.js';
import { Stage } from './stage.js';
import { makeShots } from './shots.js';
import { begin2 } from './flash.js';
let r, stage, shots, sh, cam, quad, qs, qc, rtA, rtB, rtC, rtD, qA, qB, qR, acc, W, H, backT;
const pass = (m, target) => { quad.material = m; r.setRenderTarget(target); r.render(qs, qc); }, clamp01 = x => Math.max(0, Math.min(1, x)), JIT = [[0, 0], [.35, -.2], [-.2, .35], [-.35, -.3]];
const paste = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor, uniforms: { t: { value: null } }, vertexShader: FS, fragmentShader: 'varying vec2 u;uniform sampler2D t;void main(){gl_FragColor=texture2D(t,u);}' });
window.boot = async (w, h) => {
  W = w; H = h; const f = new FontFace('Anton', `url(${anton})`); document.fonts.add(await f.load());
  THREE.ColorManagement.enabled = false; r = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true }); r.outputColorSpace = THREE.LinearSRGBColorSpace; r.setSize(w, h, false); r.autoClear = false; document.body.appendChild(r.domElement);
  const rt = s => new THREE.WebGLRenderTarget(w, h, { samples: s, depthTexture: new THREE.DepthTexture(w, h, THREE.UnsignedIntType) }), half = (a, b) => new THREE.WebGLRenderTarget(a, b, { type: THREE.HalfFloatType, depthBuffer: false }); rtA = rt(4); rtB = rt(4); rtC = half(w, h); rtD = half(w, h); acc = half(w, h); [qA, qB, qR] = [0, 1, 2].map(() => half(w >> 2, h >> 2));
  quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); quad.frustumCulled = false; qs = new THREE.Scene(); qs.add(quad); qc = new THREE.Camera(); sh = new Shadow(4096); cam = new THREE.PerspectiveCamera(35, w / h, .04, 900); cam.updateMatrixWorld();
  G.uHaze.value.copy(hex('#8fa3d8')); G.uHazeR.value.set(16, 62); G.uHazeC.value.set(-2, 0, 0);
  stage = new Stage(buildArena()); stage.cam = cam; window.stage = stage; shots = makeShots(stage); if (window.TEASER) shots = makeTeaser(stage); if (window.REEL) shots = makeReel(stage, makeTeaser(stage).api); window.shots = shots; return shots.info();
};
const setCam = (c, jx = 0, jy = 0) => { cam.fov = c.fov; cam.near = c.near || .04; cam.position.set(...c.pos); cam.up.set(...(c.up || [0, 1, 0])); cam.lookAt(...c.at); if (c.roll) cam.rotateZ(c.roll * Math.PI / 180); if (c.shake) { cam.rotateX(c.shake[0]); cam.rotateY(c.shake[1]); } const t = (stage.film ?? stage.now), h = c.hand ?? 1; cam.rotateX(h * (.0011 * Math.sin(t * 1.7) + .0007 * Math.sin(t * 3.9 + 1))); cam.rotateY(h * (.0013 * Math.sin(t * 1.3 + 2) + .0006 * Math.sin(t * 4.3))); cam.setViewOffset(W, H, jx, jy, W, H); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); G.uEye.value.copy(cam.position); G.uProjY.value = cam.projectionMatrix.elements[5]; G.uH.value = H; };
const vis = f => stage.scene.traverse(o => { if (o.isMesh) { if (o.userData.v0 === undefined) o.userData.v0 = o.visible; o.visible = !!(o.userData.v0 && f(o)); } }), unvis = () => stage.scene.traverse(o => { if (o.isMesh && o.userData.v0 !== undefined) { o.visible = o.userData.v0; delete o.userData.v0; } });
const canvasTex = draw => { const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'); const [vw, vh] = H > W ? [1080, 1920] : [1920, 1080]; x.scale(W / vw, H / vh); draw(x, v => { const q = new THREE.Vector3(...v).project(cam); return [(q.x * .5 + .5) * vw, (.5 - q.y * .5) * vh]; }); const t = new THREE.CanvasTexture(c); t.premultiplyAlpha = true; return t; };
// drawn pages: no lights, no lens, straight onto paper. grab(t) is the arena at that moment as a picture
let flatC, flatOn = false; const kept = {}, spare = [];
const grab = t => { const k = t.toFixed(3); if (kept[k]) return kept[k]; const keep = [30.58, 29.7, 30.35, 3.1].includes(t), c = keep ? document.createElement('canvas') : spare[0] ||= document.createElement('canvas'); c.width = W; c.height = H; stage.raw = 1; try { window.draw(t * 24, 1); } finally { stage.raw = 0; } c.getContext('2d').drawImage(r.domElement, 0, 0); if (keep) kept[k] = c; return c; };
window.draw = (i, passes = 1) => {
  const S = shots.at(i), st = S.run(cam, setCam); flatOn = !!st.flat;
  if (st.flat) { if (!flatC) { flatC = document.createElement('canvas'); flatC.width = W; flatC.height = H; } begin2(); const x = flatC.getContext('2d'); x.setTransform(W / 1920, 0, 0, H / 1080, 0, 0); x.imageSmoothingQuality = 'high'; st.flat(x, grab); flatOn = true; return '{}'; } G.uTime.value = i / 24; G.uCharSh.value = st.charSh ?? 1; G.uSun.value.set(...(st.sun || [.42, .55, .55])).normalize(); r.shadowMap.enabled = false;
  sh.render(r, stage.scene, G.uSun.value, new THREE.Vector3(...(st.shadowC || [0, 0, 0])), st.shadowH || 6);
  setCam(st.cam); stage.cull(cam);
  // cut-out: characters only, over black and over white; the difference is the alpha
  if (st.cut) { stage.light(cam, st); vis(o => o.userData.char); const one = c => { r.setRenderTarget(rtA); r.setClearColor(c, 1); r.clear(); r.render(stage.scene, cam); r.setRenderTarget(null); r.setClearColor(0, 1); r.clear(); copy.uniforms.t.value = rtA.texture; copy.uniforms.k.value = 1; pass(copy, null); const k = document.createElement('canvas'); k.width = W; k.height = H; const x = k.getContext('2d', { willReadFrequently: true }); x.drawImage(r.domElement, 0, 0); return [x, x.getImageData(0, 0, W, H)]; }; const [x, a] = one(0x000000), [, b] = one(0xffffff); unvis(); const p = a.data, q = b.data; for (let i = 0; i < p.length; i += 4) { const al = 255 - Math.max(q[i] - p[i], q[i + 1] - p[i + 1], q[i + 2] - p[i + 2]); if (al > 3) for (let c = 0; c < 3; c++) p[i + c] = Math.min(255, p[i + c] * 255 / al); p[i + 3] = al > 3 ? al : 0; } x.putImageData(a, 0, 0); window.cutC = x.canvas; return '{}'; }
  if (st.mirror) { const m = st.mirror, k = [W, H]; const o = m.rt ||= stage.mirrorRT; W = H = 1024; const asp = cam.aspect; cam.aspect = 1; setCam(m.cam); stage.light(cam, st); const hid = (m.hide || []).filter(a => a.grp.visible); hid.forEach(a => a.grp.visible = false); m.before?.(); r.setRenderTarget(o); r.setClearColor(0x000000, 1); r.clear(); r.render(stage.scene, cam); m.after?.(); hid.forEach(a => a.grp.visible = true); cam.aspect = asp; [W, H] = k; r.setRenderTarget(null); }
  r.setRenderTarget(acc); r.setClearColor(0, 0); r.clear(); let bt;
  for (let p = 0; p < passes; p++) {
    setCam(st.cam, ...JIT[p]); stage.light(cam, st); r.setClearColor(0x000000, 1); if (st.back && !bt) bt = canvasTex(st.back);
    if (st.smear || st.back) { vis(o => !o.userData.char); r.setRenderTarget(rtB); r.clear(); r.render(stage.scene, cam); unvis(); const vp = new THREE.Matrix4().multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); blur.uniforms.inv.value.copy(vp).invert(); setCam(st.smear?.prev || st.cam, ...JIT[p]); blur.uniforms.prev.value.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); setCam(st.cam, ...JIT[p]); blur.uniforms.t.value = rtB.texture; blur.uniforms.z.value = rtB.depthTexture; blur.uniforms.k.value = st.smear?.k || 0;
      r.setRenderTarget(rtA); r.clear(); pass(blur, rtA); if (bt) { paste.uniforms.t.value = bt; pass(paste, rtA); } r.clearDepth(); vis(o => o.userData.char); r.setRenderTarget(rtA); r.render(stage.scene, cam); unvis(); }
    else { r.setRenderTarget(rtA); r.clear(); r.render(stage.scene, cam); }
    copy.uniforms.t.value = rtA.texture; copy.uniforms.k.value = 1 / passes; pass(copy, acc);
  }
  const u = post.uniforms, k = H / 1080, foc = st.focus ?? new THREE.Vector3(...st.cam.at).distanceTo(cam.position); lens.uniforms.near.value = cam.near; lens.uniforms.t.value = acc.texture; lens.uniforms.z.value = rtA.depthTexture; lens.uniforms.foc.value = foc; lens.uniforms.ap.value = st.smear || st.bw ? 0 : (st.ap ?? clamp01((4.2 - foc) / 3.2) * 13) * k; lens.uniforms.mx.value = Math.max(2, Math.min(lens.uniforms.ap.value, 26 * k)); lens.uniforms.px.value.set(1 / W, 1 / H); pass(lens, rtC);
  let ot; if (st.overlay) ot = canvasTex(st.overlay);
  u.t.value = rtC.texture; u.warm.value = 0; u.dim.value = 1; u.rough.value = st.rough || 0; u.seed.value = Math.floor(i) % 7; u.vig.value = 1; u.bw.value = st.bw ? 1 : 0; u.tK.value = st.tint ? st.tint.k : 0; if (st.tint) { u.tD.value.copy(hex(st.tint.d)); u.tL.value.copy(hex(st.tint.l)); } u.oOn.value = ot ? 1 : 0; u.o.value = ot || null;
  u.fr.value = Math.round(i * 2.5) % 97; u.pre.value = 1; u.gr.value = 0; pass(post, rtD); u.pre.value = 0; u.oOn.value = 0; u.rough.value = 0; u.tK.value = 0; u.bw.value = 0;
  bright.uniforms.t.value = rtD.texture; bright.uniforms.z.value = rtA.depthTexture; bright.uniforms.all.value = 0; bright.uniforms.px.value.set(1 / W, 1 / H); pass(bright, qA); u.sunP.value.set(-.2, 1.2, st.bw ? 0 : .55); u.rk.value = 0; u.rayT.value = qR.texture; u.asp.value = W / H;
  for (const w of [1, 2.6]) { gauss.uniforms.t.value = qA.texture; gauss.uniforms.d.value.set(w * 4 * k / W, 0); pass(gauss, qB); gauss.uniforms.t.value = qB.texture; gauss.uniforms.d.value.set(0, w * 4 * k / H); pass(gauss, qA); }
  u.t.value = rtD.texture; u.bl.value = qA.texture; u.bk.value = st.bw ? 0 : st.glow ?? .34; u.gr.value = st.bw ? 0 : 1; u.vig.value = st.bw ? 0 : 1; u.dim.value = st.dim ?? 1; pass(post, null); ot?.dispose(); bt?.dispose(); return JSON.stringify(st.log || {});
};
window.png = j => (flatOn ? flatC : r.domElement).toDataURL(j ? 'image/jpeg' : 'image/png', .98).split(',')[1];
window.joints = i => { const S = shots.at(i); if (S.flat) return { id: S.id, p: {} }; S.run(cam, setCam); const p = { lens: cam.position.toArray() }; for (const [n, a] of Object.entries(stage.actors)) if (a.grp.visible && a.sol) for (const b of ['head', 'haR', 'haL', 'ftR', 'ftL', 'faR', 'faL']) p[n + ' ' + b] = a.sol.W[b].o; return { id: S.id, p }; };
window.measure = i => { const S = shots.at(i); if (S.flat) return { i, id: S.id, a: {} }; S.run(cam, setCam); const o = { i, id: S.id, a: {} }; for (const [n, a] of Object.entries(stage.actors)) if (a.grp.visible && a.sol) { const l = a.sol.log, c = a.sol.R.chest.m[2], h = a.sol.R.head.m[2]; let low = 9; for (const q of a.F.parts) if (q.wp) for (let k = 1; k < q.wp.length; k += 9) low = Math.min(low, q.wp[k]); o.a[n] = { over: Math.max(l.overR, l.overL, l.legoverR || 0, l.legoverL || 0), wr: Math.max(l.wristR, l.wristL), turn: Math.acos(Math.max(-1, Math.min(1, c[0] * h[0] + c[1] * h[1] + c[2] * h[2]))) * 57.3, low }; } return o; };
