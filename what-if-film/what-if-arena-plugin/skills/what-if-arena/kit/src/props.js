import * as THREE from 'three';
import { V, clamp } from './sdf.js';
import { solve, skin, FINGERS } from './human.js';
import { hex, charMat, inkMat, G } from './toon.js';
import { tex } from './cast.js';

// ---------------------------------------------------------------- iron bar
export const BAR = { L: 2.05, r: .022, sc: 1.45 };
// straight: {butt, dir}. wrapped: {c (neck centre), o (outward), dir, R, t1 (tip angle), t2 (handle angle)}
export function barPoint(b, s) {
  if (!b.wrap) { const u = b.vib ? b.vib(s) : 0; return [V.add(V.mad(b.butt, b.dir, s), [0, u, 0]), b.dir]; }
  const { c, o, dir, R, t1, t2 } = b, sg = s >= BAR.sc ? 1 : -1, len = Math.abs(s - BAR.sc), T = sg > 0 ? t1 : t2, a = Math.min(len / R, T), rest = Math.max(0, len - R * T), d = V.mul(dir, sg);
  const ca = Math.cos(a), sa = Math.sin(a), p = V.add(c, V.add(V.mul(o, R * ca), V.mul(d, R * sa))), tg = V.add(V.mul(o, -sa), V.mul(d, ca));
  let q = V.mad(p, tg, rest); const w = b.quiver ? b.quiver * Math.pow(rest, 1.6) : 0, drop = (b.droop || 0) * Math.pow(rest, 1.7) * (sg < 0 ? 1 : .4); q = V.add(q, [0, w - drop, 0]); return [q, V.mul(tg, sg)];
}
export function makeBar() {
  const n = 132, m = 14, g = new THREE.BufferGeometry(), P = new Float32Array((n + 2) * m * 3), N = new Float32Array((n + 2) * m * 3), lw = new Float32Array((n + 2) * m).fill(1), ix = [];
  for (let i = 0; i < n + 1; i++) for (let j = 0; j < m; j++) { const a = i * m + j, b = i * m + (j + 1) % m, c = a + m, d = b + m; ix.push(a, c, b, b, c, d); }
  const pa = new THREE.BufferAttribute(P, 3), na = new THREE.BufferAttribute(N, 3); g.setAttribute('position', pa); g.setAttribute('normal', na); g.setAttribute('aSN', na); g.setAttribute('aLW', new THREE.BufferAttribute(lw, 1)); g.setIndex(ix);
  const mt = new THREE.Mesh(g, charMat({ light: '#b7a6a8', shade: '#5f4f66', rim: 1 })), ik = new THREE.Mesh(g, inkMat(.0075)), grp = new THREE.Group(); mt.userData = { cast: 1, char: 1 }; ik.userData = { ink: 1, char: 1 }; mt.frustumCulled = ik.frustumCulled = false; grp.add(mt, ik);
  return { grp, mt, ik, set(b) { this.state = b; for (let i = 0; i < n + 2; i++) { const cap = i === 0 || i === n + 1, k = clamp(i - 1, 0, n - 1), s = k / (n - 1) * BAR.L, [p, t] = barPoint(b, s); let u = V.norm(V.cross(t, [0, 1, 0])); const v = V.cross(u, t); for (let j = 0; j < m; j++) { const a = j / m * Math.PI * 2, d = V.add(V.mul(u, Math.cos(a)), V.mul(v, Math.sin(a))), r = cap ? .0001 : BAR.r, q = V.mad(p, d, r), nn = cap ? V.mul(t, i ? 1 : -1) : d, o = (i * m + j) * 3; for (let e = 0; e < 3; e++) { P[o + e] = q[e]; N[o + e] = nn[e]; } } } pa.needsUpdate = na.needsUpdate = true; } };
}

// ---------------------------------------------------------------- brass tally counter, held like a stopwatch
export const CNT = { d: .083, r: .037, h: .024, n: .0165 + .012 + .001 }; // centre in hand space
export function counterFace(v, size = 1024) { // v may be fractional: the wheels roll
  const c = document.createElement('canvas'); c.width = c.height = size; const x = c.getContext('2d'), S = size, h = S / 2; const disc = (r, col) => { x.fillStyle = col; x.beginPath(); x.arc(h, h, r * h, 0, 7); x.fill(); };
  disc(1, '#0d0a17'); disc(.965, '#e7ad4f'); disc(.86, '#a8642f'); disc(.835, '#f3c468');
  x.save(); x.beginPath(); x.arc(h, h, .835 * h, 0, 7); x.clip(); x.fillStyle = '#d99a42'; x.beginPath(); x.moveTo(S, 0); x.lineTo(S, S); x.lineTo(0, S); x.quadraticCurveTo(S * .62, S * .72, S, 0); x.fill();
  x.strokeStyle = 'rgba(128,70,36,.55)'; x.lineWidth = 5; for (const [a, b, l, m] of [[.2, .28, .33, .24], [.70, .80, .80, .74], [.58, .2, .66, .23], [.24, .74, .30, .79]]) { x.beginPath(); x.moveTo(a * S, b * S); x.lineTo(l * S, m * S); x.stroke(); } x.restore();
  x.fillStyle = '#0d0a17'; x.beginPath(); x.roundRect(S * .135, S * .375, S * .73, S * .25, 26); x.fill();
  const w = S * .134, y0 = S * .395, H = S * .21, n = 5; x.font = `${H * .94 | 0}px Anton, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle';
  for (let i = 0; i < n; i++) { const p = Math.pow(10, n - 1 - i), low = v % p / p, q = Math.floor(v / p), roll = i === n - 1 ? v % 1 : Math.max(0, (low - (1 - 1 / p)) * p); const X = S * .155 + i * (w + S * .0045); x.save(); x.beginPath(); x.roundRect(X, y0, w, H, 8); x.clip(); x.fillStyle = i === n - 1 ? '#c4472f' : '#f6ecd8'; x.fillRect(X, y0, w, H);
    x.fillStyle = i === n - 1 ? '#fff4de' : '#1b1424'; for (const k of [0, 1]) x.fillText(String((q + k) % 10), X + w / 2, y0 + H * .54 + (k - roll) * H); x.fillStyle = 'rgba(40,18,40,.30)'; x.fillRect(X, y0, w, H * .13); x.restore(); }
  x.fillStyle = '#6b3a24'; x.font = `${S * .115 | 0}px Anton, sans-serif`; x.fillText('HITS', h, S * .27); x.font = `${S * .05 | 0}px Anton, sans-serif`; if (!window.LONG) x.fillText('10 YEARS', h, S * .725);
  return c;
}
export function makeCounter() {
  const grp = new THREE.Group(), add = (g, light, shade, map, ink = .0035) => { const n = g.attributes.position.count; g.setAttribute('aLW', new THREE.BufferAttribute(new Float32Array(n).fill(1), 1)); const p = g.attributes.position, sn = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const v = new THREE.Vector3(p.getX(i), p.getY(i) * 2.4, p.getZ(i)).normalize(); sn.set([v.x, v.y, v.z], i * 3); } g.setAttribute('aSN', new THREE.BufferAttribute(sn, 3)); const m = new THREE.Mesh(g, charMat({ light, shade })), o = new THREE.Mesh(g, inkMat(ink, { max: 7 })); m.userData = { cast: 1, char: 1 }; o.userData = { ink: 1, char: 1 }; const q = new THREE.Group(); q.add(m, o); grp.add(q); return q; };
  // local axes: x = digits' right (-d), y = n (face), z = -(t) ; built in (d,t,n) by the matrix below
  const body = add(new THREE.CylinderGeometry(CNT.r, CNT.r, CNT.h, 48), '#e7ad4f', '#a05c30');
  const face = new THREE.Mesh(new THREE.CircleGeometry(CNT.r * .985, 64), new THREE.ShaderMaterial({ uniforms: { t: { value: null }, uFlat: { value: 0 }, uFlatC: { value: new THREE.Vector3() } }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 u;uniform sampler2D t;uniform float uFlat;uniform vec3 uFlatC;void main(){vec4 c=texture2D(t,u);gl_FragColor=vec4(uFlat>.5?uFlatC:c.rgb,1.);}' })); face.rotation.x = -Math.PI / 2; face.position.y = CNT.h / 2 + .0004; face.userData = { char: 1 }; grp.add(face);
  const stem = add(new THREE.CylinderGeometry(.0055, .0055, .016, 16), '#c98a3c', '#8a4c2c', null, .0025), cap = add(new THREE.CylinderGeometry(.0095, .0095, .006, 20), '#f3c468', '#a8642f', null, .0025); stem.rotation.x = cap.rotation.x = Math.PI / 2;
  const cache = {}; grp.matrixAutoUpdate = false;
  return { grp, face, setValue(v) { const k = v.toFixed(3); if (!cache[k]) { cache[k] = tex(counterFace(v)); } face.material.uniforms.t.value = cache[k]; },
    attach(W, K, S, press = 0) { const h = W['ha' + K], [d, t, n] = h.f, o = V.add(h.o, V.add(V.mul(d, CNT.d * S.hand), V.mul(n, CNT.n))); const X = V.mul(d, K === 'R' ? -1 : 1), Y = n, Z = V.cross(X, Y); grp.matrix.set(X[0], Y[0], Z[0], o[0], X[1], Y[1], Z[1], o[1], X[2], Y[2], Z[2], o[2], 0, 0, 0, 1); grp.matrixWorldNeedsUpdate = true; stem.position.set(0, 0, -(CNT.r + .005 - press * .005)); cap.position.set(0, 0, -(CNT.r + .013 - press * .005)); } };
}

// ---------------------------------------------------------------- closing a hand on a thing: skin, not bones
export function handLocal(F, sol, K, name) { const p = F.parts.find(q => q.name === name), h = sol.W['ha' + K], o = []; for (let i = 0; i < p.wp.length; i += 3) { const v = V.sub([p.wp[i], p.wp[i + 1], p.wp[i + 2]], h.o); o.push([V.dot(v, h.f[0]), V.dot(v, h.f[1]), V.dot(v, h.f[2])]); } return o; }
export function closeHand(F, K, sdf, basePose, th) {
  const c = [0, 1, 2, 3].map(() => [0, 0, 0]), rep = {}; let tk = 0; const lerpT = k => th.open.map((a, i) => V.lerp(a, th.closed[i], k));
  const eval1 = nm => { const P = { ...basePose, ['fingers' + K]: { c, th: lerpT(tk) } }, s = solve(F, P); skin(F, s, p => p.name === nm); return handLocal(F, s, K, nm); };
  const part = i => F.parts.find(q => q.name === 'finger' + i + K), dom = (p, i) => +(p.bi[i][0][0].match(/^[ft]\d?(\d)[RL]$/)?.[1] ?? -1);
  for (let i = 0; i < 4; i++) { const p = part(i), nm = p.name; for (let j = 0; j < 3; j++) { const lim = [92, 104, 80][j], min = () => { const L = eval1(nm); let m = 9; for (let q = 0; q < L.length; q++) if (dom(p, q) >= j) m = Math.min(m, sdf(L[q])); return m; }; let a = 0, hit = false; while (a < lim) { c[i][j] = a; if (min() < -.0005) { hit = true; break; } a += 4; } if (hit) { let lo = Math.max(0, a - 4), hi = a; for (let q = 0; q < 6; q++) { const m = (lo + hi) / 2; c[i][j] = m; min() < -.0005 ? hi = m : lo = m; } c[i][j] = lo; } } }
  { const nm = 'finger4' + K; const min = () => Math.min(...eval1(nm).map(sdf)); let hit = false; for (tk = 0; tk <= 1; tk += .05) if (min() < -.0005) { hit = true; break; } if (hit) { let lo = Math.max(0, tk - .05), hi = tk; for (let q = 0; q < 6; q++) { tk = (lo + hi) / 2; min() < -.0005 ? hi = tk : lo = tk; } tk = lo; } else tk = 1; }
  for (let i = 0; i < 5; i++) rep['f' + i] = Math.min(...eval1('finger' + i + K).map(sdf)) * 1000; rep.tk = tk;
  return { fingers: { c, th: lerpT(tk) }, rep };
}
export const cylSdf = (axis, c, r, h) => p => { const v = V.sub(p, c), a = V.dot(v, axis), q = Math.sqrt(Math.max(0, V.dot(v, v) - a * a)) - r, e = Math.abs(a) - h; return Math.min(Math.max(q, e), 0) + Math.hypot(Math.max(q, 0), Math.max(e, 0)); };
