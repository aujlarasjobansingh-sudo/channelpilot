// The film: who stands where, what every shot does. Times come from timing.json (word times), not from here.
import * as THREE from 'three';
import { V, clamp } from './sdf.js';
import { SPECS, makeFigure, solve, skin, FINGERS } from './human.js';
import { G, hex, figureMeshes, charMat, inkMat, flatMat } from './toon.js';
import { heroFace, HERO, manFace, BRUTE } from './face.js';
import { PAL, tex } from './cast.js';
import { BAR, barPoint, makeBar, makeCounter, closeHand, cylSdf, CNT } from './props.js';
import { rng } from './place.js';
const D = Math.PI / 180, ss = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, lin = (a, b, x) => clamp((x - a) / (b - a), 0, 1), out3 = t => 1 - Math.pow(1 - t, 3);
export const mix = (a, b, t) => typeof a === 'number' ? a + (b - a) * t : Array.isArray(a) ? a.map((v, i) => mix(v, b[i], t)) : typeof a === 'object' && a ? Object.fromEntries(Object.keys(a).map(k => [k, k in b ? mix(a[k], b[k], t) : a[k]])) : a;
const vfov = mm => 2 * Math.atan(10.125 / mm) / D;
export const HY = 1.229; // height of the blow

export class Film {
  constructor(T) {
    this.T = T; this.scene = new THREE.Scene(); this.faces = {};
    this.H = makeFigure(SPECS.hero); this.B = makeFigure(SPECS.brute);
    this.hm = figureMeshes(this.H, PAL.hero, { faceTex: this.face('hero', 'calm') }); this.bm = figureMeshes(this.B, PAL.brute, { faceTex: this.face('brute', 'rage'), outline: .0078 });
    this.bar = makeBar(); this.cnt = makeCounter(); this.cnt.setValue(36500); this.scene.add(this.hm.grp, this.bm.grp, this.bar.grp, this.cnt.grp);
    this.grips(); this.reset = () => { this.bm.grp.visible = true; }; this.crowd(); this.fx(); this.rad = this.neckRadius(); this.log = {};
  }
  face(w, k) { const id = w + k; return this.faces[id] ||= tex(w === 'hero' ? heroFace(HERO[k]) : manFace(BRUTE[k], 1024, w === 'worker' ? { beard: false } : { scar: 1 })); }
  setFace(m, w, k) { for (const l of m.list) if (l.m.material.uniforms.uFace.value) l.m.material.uniforms.uFace.value = this.face(w, k); }
  grips() {
    const hs = SPECS.brute.hand, base = this.brutePose(KEYS.contact, true), cl = { open: [[.42, .50, .76], [.50, .36, .80], [.55, .25, .80]], closed: [[.82, .20, .52], [.92, -.10, .34], [.72, -.30, -.62]] };
    const bs = cylSdf([0, 1, 0], [.098 * hs, 0, .0165 * hs + BAR.r + .0005], BAR.r, 9); this.gR = closeHand(this.B, 'R', bs, base, cl); this.gL = closeHand(this.B, 'L', bs, base, cl);
    const hb = this.heroPose({}), cs = cylSdf([0, 0, 1], [CNT.d, 0, CNT.n], CNT.r, CNT.h / 2), tp = cylSdf([0, 1, 0], [CNT.d, CNT.r + .013, CNT.n], .0095, .003);
    const s2 = p => Math.min(cs(p), tp(p)); const th = { open: [[.40, .86, .32], [.86, .55, .22], [.94, .10, .10]], closed: [[.42, .82, .34], [.92, .24, .20], [.86, -.60, .02]] };
    this.gH = closeHand(this.H, 'R', s2, hb, th); const tp2 = cylSdf([0, 1, 0], [CNT.d, CNT.r + .008, CNT.n], .0095, .003), s3 = p => Math.min(cs(p), tp2(p)); const h2 = closeHand(this.H, 'R', s3, hb, th); this.gHp = h2; this.gripReport = { barR: this.gR.rep, barL: this.gL.rep, counter: this.gH.rep, pressed: h2.rep };
  }
  neckRadius() { const s = solve(this.H, this.heroPose({})); skin(this.H, s, p => p.name === 'neck'); const p = this.H.parts.find(q => q.name === 'neck').wp, c = this.neckC = V.add(s.W.neck.o, [0, HY - s.W.neck.o[1], 0]); let r = 0; for (let i = 0; i < p.length; i += 3) if (Math.abs(p[i + 1] - HY) < BAR.r * .8 && Math.abs(p[i + 2] - c[2]) < .02) r = Math.max(r, p[i] - c[0]); return r; }
  heroPose({ t = 0, noCnt = false, extra, yaw = -34, look, arm = 0, press = 0, lift = 0, headRoll = 0, dip = 0 }) {
    const S = SPECS.hero, br = Math.sin(t * 1.9) * .0025, sway = Math.sin(t * .7) * .003, a = yaw * D, rot = (x, z) => [x * Math.cos(a) + z * Math.sin(a), -x * Math.sin(a) + z * Math.cos(a)], fr = rot(-.150, .035), fl = rot(.150, -.03);
    const G1 = this.gH, fing = G1 ? (press > 0 ? mix(G1.fingers, this.gHp.fingers, press) : G1.fingers) : FINGERS.relaxed;
    const hang = { local: [.095, -.468, .045], d: [.05, -1, .16], t: [-.30, .12, 1], pole: [.5, -.2, -1] }, up = { local: [-.10, -.135, .265], d: [-.86, .30, .42], t: [.36, .55, .78], pole: [.75, -1, -.25] };
    return { pelvis: [sway * .5 - .008 * Math.sin(a), S.ankle + S.thL + S.shL - .016 + br * .3 - dip, -.0], yaw, pelvisRot: [0, 0, 1.2], spine: [-1.5, 0, -1.6], chest: [1.5 + br * 200, 0, .4], look: look || [Math.sin(a), 0, Math.cos(a)], headRoll,
      handR: arm > 0 ? mix(hang, up, arm) : hang, handL: { local: [.10, -.470, .03], d: [.03, -1, .10], t: [-.30, .1, 1], pole: [.5, -.2, -1] }, fingersR: noCnt ? FINGERS.relaxed : fing, fingersL: FINGERS.relaxed, ...extra, footR: { p: fr, yaw: yaw - 14 }, footL: { p: fl, yaw: yaw + 12 } };
  }
  barDir(q) { const c = Math.cos(q.tilt * D); return [Math.sin(q.phi * D) * c, Math.sin(q.tilt * D), -Math.cos(q.phi * D) * c]; }
  brutePose(q, raw) {
    const S = SPECS.brute, P = { pelvis: q.pel, yaw: q.yaw, pelvisRot: [q.lean * .3, 0, q.roll || 0], spine: [q.lean * .35, q.twist * .45, -(q.roll || 0) * .5], chest: [q.lean * .35, q.twist * .55, -(q.roll || 0) * .5], footR: { p: q.fR, yaw: q.yR, pitch: q.pR || 0, y: q.uR || 0 }, footL: { p: q.fL, yaw: q.yL, pitch: q.pL || 0, y: q.uL || 0 }, clavR: q.clR || [0, 0, 0], clavL: q.clL || [0, 0, 0] };
    const root = solve(this.B, { ...P, handR: REST, handL: REST, look: [0, 0, 1] }), hd = root.W.head.o; P.look = q.look || V.sub([0, 1.42, 0], hd);
    if (q.free) { for (const K of 'RL') { const h = q['h' + K], sh = root.W['ua' + K].o, v = V.sub(h.w, sh), L = V.len(v), m = (S.ua + S.fa) * .985; P['hand' + K] = L > m ? { ...h, soft: 1, w: V.mad(sh, V.norm(v), m) } : { ...h, soft: 1 }; } P.fingersR = P.fingersL = q.fing || FINGERS.splay; return P; }
    const dir = this.barDir(q), butt = V.mad(q.grip, dir, -.21), hs = S.hand, off = .0165 * hs + BAR.r + .0005; this.barNow = { butt, dir };
    for (const [K, s] of [['R', .31], ['L', .13]]) { const pt = V.mad(butt, dir, s), sd = K === 'R' ? -1 : 1, sh = root.W['ua' + K].o; let pole = q['pole' + K] || [0, -1, .15]; { // turn the elbow until the wrist is comfortable; a soft minimum keeps it smooth in time
        const v = V.sub(pt, sh), L = V.len(v) * .9, u = V.norm(v), x = (S.ua ** 2 - S.fa ** 2 + L * L) / (2 * L), h = Math.sqrt(Math.max(0, S.ua ** 2 - x * x)), p0 = V.norm(V.sub(pole, V.mul(u, V.dot(pole, u)))), p1 = V.cross(u, p0); let a = 0, b = 0; for (let th = -100; th <= 100; th += 5) { const pp = V.add(V.mul(p0, Math.cos(th * D)), V.mul(p1, Math.sin(th * D))), f = V.norm(V.sub(V.mul(u, L), V.add(V.mul(u, x), V.mul(pp, h)))), bend = Math.asin(clamp(Math.abs(V.dot(f, dir)), 0, 1)) / D, w = Math.exp(-(Math.max(0, bend - 25) * .22 + th * th * .00035)); a += w * th; b += w; } const th = a / b; pole = V.add(V.mul(p0, Math.cos(th * D)), V.mul(p1, Math.sin(th * D))); }
      let d = V.norm(V.sub(V.sub(pt, sh), V.mul(dir, V.dot(V.sub(pt, sh), dir)))), wr;
      for (let i = 0; i < 9; i++) { const n = V.mul(V.cross(d, dir), sd); wr = V.sub(V.sub(pt, V.mul(d, .098 * hs)), V.mul(n, off)); const v = V.sub(wr, sh), L = V.len(v), u = V.norm(v), x = (S.ua ** 2 - S.fa ** 2 + L * L) / (2 * L), h = Math.sqrt(Math.max(0, S.ua ** 2 - x * x)); const pp = V.norm(V.sub(pole, V.mul(u, V.dot(pole, u)))), el = V.mad(V.mad(sh, u, x), pp, h); let nd = V.sub(wr, el); nd = V.norm(V.sub(nd, V.mul(dir, V.dot(nd, dir)))); d = V.norm(V.lerp(d, nd, .55)); }
      P['hand' + K] = { w: wr, d, t: dir, pole }; P['fingers' + K] = raw ? FINGERS.relaxed : this['g' + K].fingers; }
    return P;
  }
  crowd() {
    const W0 = this.W0 = makeFigure(SPECS.worker), R = rng(4); this.cr = [];
    const spots = [[3.4, -5.6, '#7d5a4e'], [4.3, -6.1, '#5d5566'], [2.3, -7.0, '#8f5a3c'], [5.2, -4.2, '#6b4450'], [4.6, 5.6, '#7d5a4e'], [3.5, 6.6, '#8f5a3c'], [1.3, 7.3, '#5d5566'], [-4.0, -6.3, '#6b4450'], [7.4, .2, '#8f5a3c']];
    spots.forEach(([x, z, c], i) => { const F = { ...W0, parts: W0.parts.map(p => ({ ...p, wp: null, wn: null })) }, v = hex(c), hx = k => '#' + [v.x * k[0], v.y * k[1], v.z * k[2]].map(a => Math.round(clamp(a, 0, 1) * 255).toString(16).padStart(2, '0')).join(''); const pal = { ...PAL.worker, shirt: [hx([1.12, 1.08, 1.05]), hx([.64, .55, .82])], ...(i % 3 === 1 ? { cap: ['#c98a3c', '#8a4c3c'] } : {}) }; const M = figureMeshes(F, pal, { faceTex: this.face('worker', 'stare'), outline: .007 }); const sc = .96 + R() * .10; M.grp.scale.setScalar(1); this.scene.add(M.grp); this.cr.push({ F, M, x, z, i, r: R(), sc, mode: '' }); });
  }
  poseCrowd(mode, t) { for (const c of this.cr) { const S = SPECS.worker, yaw = Math.atan2(.4 - c.x, .8 - c.z) / D + (c.r - .5) * 30, k = mode === 'shock' ? 1 : 0, w = S.hip[0] + S.legOut + .03, a = yaw * D; const j = c.i % 3; const hang = { local: [.09, -.545, .05], d: [.05, -1, .1], t: [-.25, .1, 1] }, cross = { local: [-.17, -.25, .25], d: [-1, .15, .1], t: [0, 1, .1], pole: [.8, -1, .1] }, headH = { local: [-.03, .24, .06], d: [-.55, .75, -.2], t: [-.4, -.4, -.8], pole: [1, .3, .6] }, back = { local: [.24, -.22, .30], d: [.3, .5, 1], t: [-.8, .5, 0], pole: [.6, -1, -.2] };
      const lau = mode === 'laugh', pnt = { local: [-.02, -.02, .54], d: [-.05, .02, 1], t: [-.2, 1, 0], pole: [.8, -1, 0] }, belly = { local: [-.15, -.36, .20], d: [-.95, .1, .25], t: [0, 1, .2], pole: [.9, -.7, -.3] }; const arm = lau ? (j === 1 ? belly : pnt) : k ? (j === 0 ? headH : j === 1 ? back : hang) : (j === 1 ? cross : hang); const br = Math.sin(t * 1.7 + c.r * 9) * .003;
      const P = { pelvis: [c.x - (k ? .10 * Math.sin(a) : 0), S.ankle + S.thL + S.shL - .015 - (k ? .05 : 0) + br, c.z - (k ? .10 * Math.cos(a) : 0)], yaw, spine: [lau ? -5 + 5 * Math.sin(t * 13 + c.r * 9) : k ? -7 : 1, 0, 0], chest: [k ? -6 : 1 + br * 300, 0, 0], look: V.sub([0, 1.45, .2], [c.x, 1.6, c.z]), handR: arm, handL: lau ? belly : j === 1 && !k ? { ...cross, local: [-.13, -.20, .22] } : arm, fingersR: lau && j !== 1 ? POINT : k ? FINGERS.splay : FINGERS.relaxed, fingersL: k ? FINGERS.splay : FINGERS.relaxed, footR: { p: [c.x - Math.cos(a) * w - (k ? .22 * Math.sin(a) : 0), c.z + Math.sin(a) * w - (k ? .22 * Math.cos(a) : 0)], yaw: yaw - 10 }, footL: { p: [c.x + Math.cos(a) * w, c.z - Math.sin(a) * w], yaw: yaw + 10 } };
      skin(c.F, solve(c.F, P)); c.M.update(); this.setFace(c.M, 'worker', lau ? 'laugh' : k ? 'shock' : 'stare'); } }
  fx() {
    this.fxg = new THREE.Group(); this.scene.add(this.fxg); const R = rng(8); this.sh = []; const geo = new THREE.OctahedronGeometry(1, 0), n = geo.attributes.position.count, sn = new Float32Array(n * 3), p = geo.attributes.position; for (let i = 0; i < n; i++) sn.set(new THREE.Vector3(p.getX(i), p.getY(i), p.getZ(i)).normalize().toArray(), i * 3); geo.setAttribute('aSN', new THREE.BufferAttribute(sn, 3)); geo.setAttribute('aLW', new THREE.BufferAttribute(new Float32Array(n).fill(1), 1));
    const ball = new THREE.SphereGeometry(1, 20, 14); ball.setAttribute('aSN', ball.attributes.normal); ball.setAttribute('aLW', new THREE.BufferAttribute(new Float32Array(ball.attributes.position.count).fill(1), 1)); this.ball = ball;
    const add = (g, l, s, ink, bias = 0) => { const m = new THREE.Mesh(g, charMat({ light: l, shade: s, rim: 0 })), o = new THREE.Mesh(g, inkMat(ink, { min: .8, max: 3.5, bias })); m.userData = { fx: 1, char: 1 }; o.userData = { fx: 1, char: 1, ink: 1 }; const q = new THREE.Group(); q.add(m, o); q.visible = false; this.fxg.add(q); q.m = m; return q; };
    // iron splinters from the grip (hands) and scale from the neck contact
    for (let i = 0; i < 44; i++) { const hand = i < 16, a = R() * 6.28, e = (R() - .25) * 1.6, v = 1.6 + R() * 4.6, q = add(geo, i % 4 ? '#fff6e2' : '#f0b13a', i % 4 ? '#cdb0b4' : '#a8642f', .0035); const big = R(); this.sh.push({ q, hand, v: [Math.cos(a) * v * .8 + (hand ? .8 : -.9), e * v * .62 + .7, Math.sin(a) * v * .8], s: [.0035 + big * .007, .014 + big * big * .055, .003 + big * .005], ax: new THREE.Vector3(R() - .5, R() - .5, R() - .5).normalize(), w: 4 + R() * 22, off: [(R() - .5) * .05, (R() - .5) * .04, (R() - .5) * .09] }); }
    this.cb = []; for (let i = 0; i < 16; i++) { const a = R() * 6.28, v = 1 + R() * 3.4; this.cb.push({ q: add(ball, "#fff6e2", "#d8b9b4", .003), v: [Math.abs(Math.cos(a)) * v * .7 + .2, R() * v * .7 + .3, Math.sin(a) * v], s: .003 + R() * .005 }); }
    // drawn dust: overlapping puffs
    this.pf = []; for (let i = 0; i < 96; i++) this.pf.push({ q: add(ball, '#f3c798', '#d9a07f', .007, .03), a: R(), b: R(), c: R(), d: R() });
    // arcs in the plane of the swing
    this.arc = [0, 1].map(k => { const g = new THREE.BufferGeometry(), N = 90; g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 6), 3)); const ix = []; for (let i = 0; i < N - 1; i++) ix.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); g.setIndex(ix); const m = new THREE.Mesh(g, flatMat('#fff6d6', { transparent: true })); m.frustumCulled = false; m.userData = { fx: 1, char: 1 }; m.visible = false; this.fxg.add(m); return { m, N }; });
    // thin air lines off the weapon
    this.air = Array.from({ length: 9 }, (_, i) => { const g = new THREE.BufferGeometry(), N = 26; g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 6), 3)); const ix = []; for (let j = 0; j < N - 1; j++) ix.push(j * 2, j * 2 + 1, j * 2 + 2, j * 2 + 1, j * 2 + 3, j * 2 + 2); g.setIndex(ix); const m = new THREE.Mesh(g, flatMat('#fff3d4', { transparent: true })); m.frustumCulled = false; m.userData = { fx: 1, char: 1 }; m.visible = false; this.fxg.add(m); return { m, N, r: [R(), R(), R(), R()] }; });
    // boot tracks
    this.track = [0, 1].map(() => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), flatMat('#5b2f3f')); m.visible = false; this.scene.add(m); return m; });
  }
  hideFx() { for (const s of [...this.sh, ...this.cb, ...this.pf]) s.q.visible = false; for (const a of [...this.arc, ...this.air]) a.m.visible = false; }
  burst(tau, origin, hand) { // tau: world seconds since the hit
    for (const s of this.sh) { const o = V.add(s.hand ? hand : origin, s.off), p = [o[0] + s.v[0] * tau, o[1] + s.v[1] * tau - 4.9 * tau * tau, o[2] + s.v[2] * tau]; s.q.visible = tau > .001 && p[1] > .01; s.q.position.set(...p); s.q.scale.set(...s.s); s.q.quaternion.setFromAxisAngle(s.ax, s.w * tau + s.v[0]); }
    for (const s of this.cb) { const p = [origin[0] + s.v[0] * tau, origin[1] + s.v[1] * tau - 4.9 * tau * tau, origin[2] + s.v[2] * tau]; s.q.visible = tau > .001 && p[1] > .01; s.q.position.set(...p); s.q.scale.setScalar(s.s); }
  }
  arcs(k, c, cam) { this.arc.forEach((a, j) => { const u = k - j * .16; a.m.visible = u > 0 && u < 1; if (!a.m.visible) return; const P = a.m.geometry.attributes.position, R = .30 + (j ? .30 : 0) + out3(u) * (.42 + j * .22), a0 = (j ? 2.35 : -1.0), span = (j ? 1.5 : 2.3) * (.55 + .45 * out3(u)); const px = 2 * Math.tan(cam.fov * D / 2) * cam.position.distanceTo(new THREE.Vector3(...c)) / 1080, w = 7.5 * px * (1 - u * u * .7); for (let i = 0; i < a.N; i++) { const t = i / (a.N - 1), th = a0 + (t - .5) * span, ww = w * Math.pow(Math.sin(t * Math.PI), .6) * .5; for (const s of [-1, 1]) { const r = R + s * ww * (1 + .3 * Math.sin(t * 9)); P.setXYZ(i * 2 + (s > 0 ? 1 : 0), c[0] + Math.cos(th) * r, c[1] + s * ww * .8 + Math.cos(th + 2.6) * r * .34, c[2] + Math.sin(th) * r); } } P.needsUpdate = true; a.m.material.uniforms.uA.value = 1 - ss(.65, 1, u); }); }
  dust(list, t) { let k = 0; const tw = Math.floor(t * 12) / 12; // on twos
    for (const e of list) { const age = tw - e.t; for (let i = 0; i < e.n; i++) { const s = this.pf[k++]; if (!s) return; if (age < 0 || age > e.life) { s.q.visible = false; continue; } const u = age / e.life, sp = out3(Math.min(1, age / (e.life * .8))), an = e.dir + (s.a - .5) * e.spread, d = sp * e.dist * (.35 + .65 * s.b), r = e.size * (.45 + .75 * s.c) * (u < .12 ? .5 + u * 4 : 1) * (1 - ss(.45, 1, u + s.d * .15)); s.q.visible = r > .004; s.q.position.set(e.p[0] + Math.sin(an) * d, Math.max(r * .55, e.p[1] + r * .5 + s.d * e.rise * sp), e.p[2] + Math.cos(an) * d); s.q.scale.set(r * 1.25, r * .80, r * 1.2); } } }

  apply({ hero, brute, bar, faceH, faceB, value, press = 0, cam }) {
    const hs = solve(this.H, hero); skin(this.H, hs); this.hm.update(); this.cnt.attach(hs.W, 'R', SPECS.hero, press); this.setFace(this.hm, 'hero', faceH); this.hs = hs; if (value) this.cnt.setValue(value);
    const bs = solve(this.B, brute); skin(this.B, bs); this.bm.update(); this.setFace(this.bm, 'brute', faceB); this.bs = bs; if (bar.wrap) { // the collar rests on the skin of the neck, wherever the neck has turned
      const w = this.H.parts.find(p => p.name === 'neck').wp; let m = -9; for (let i = 0; i < w.length; i += 3) if (Math.abs(w[i + 1] - HY) < BAR.r * .8) { const x = w[i] - bar.c[0], z = w[i + 2] - bar.c[2]; if (Math.abs(z) < .02) m = Math.max(m, x); } bar = { ...bar, c: [bar.c[0] + m - (bar.R - BAR.r) + .0012, bar.c[1], bar.c[2]] }; }
    this.bar.set(bar); return [hs, bs];
  }
}
export const POINT = { c: [[2, 4, 3], [78, 96, 60], [80, 98, 60], [82, 98, 60]], th: [[.72, .42, .55], [.70, -.10, .70], [.45, -.75, .45]] };
const REST = { local: [.1, -.6, .1], d: [0, -1, 0], t: [0, 0, 1] };
// the docker's key poses. Hero's neck is the origin; the bar lies along -z at contact and moves towards -x
export const KEYS = {
  start: { pel: [.66, .985, 1.60], yaw: 188, lean: 9, roll: 0, twist: -10, grip: [.74, 1.18, 1.18], phi: 62, tilt: 34, fR: [1.02, 1.80], yR: 172, fL: [.30, 1.42], yL: 212, poleR: [.6, -.9, .5], poleL: [-.2, -1, .4] },
  wind: { pel: [.80, .925, 1.68], yaw: 164, lean: 7, roll: 3, twist: -44, grip: [1.20, 1.60, 1.60], phi: 152, tilt: 38, fR: [1.02, 1.80], yR: 158, fL: [.30, 1.42], yL: 205, pL: 12, poleR: [.7, -.5, .8], poleL: [-.1, -1, -.1] },
  mid: { pel: [.70, .94, 1.60], yaw: 196, lean: 10, roll: 0, twist: -4, grip: [.60, 1.42, 1.12], phi: 78, tilt: 10, fR: [1.02, 1.80], yR: 176, pR: 14, fL: [.30, 1.42], yL: 215, poleR: [.5, -1, .5], poleL: [-.2, -1, .2] },
  contact: { pel: [.62, .935, 1.54], yaw: 214, lean: 13, roll: 0, twist: 22, grip: [.089, HY, 1.24], phi: 0, tilt: 0, fR: [1.02, 1.80], yR: 200, pR: 26, fL: [.30, 1.42], yL: 222, poleR: [.3, -1, .4], poleL: [.2, -1, .6] },
};
const FLUNG = (px, pz) => ({ pel: [px, .895, pz], yaw: 200, lean: -13, roll: 0, twist: 4, fR: [px + .28, pz + .28], yR: 176, fL: [px - .26, pz - .10], yL: 214, pL: 0 });

export { D, ss, lin, out3, vfov, FLUNG, REST };
