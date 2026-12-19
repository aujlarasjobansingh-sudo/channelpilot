// The Sitter E1 set: 1408 Maple Lane on a stormy night.
//  - Lily's bedroom (offset at x≈20): bed, closet with the swinging hanger + puddle, moon night-light, rainy window
//  - ground floor: kitchen + fridge note, living room + couch, front door + porch (house number), back sliding glass door,
//    stairs up to a landing, the basement door (bolt on the OUTSIDE)
//  - basement below: stairs down, boiler, the hidden room with a mattress, drawings and the photo wall
import { THREE, scene, M, noOutline, add, box, cyl, sph, capsule, canvasTex, texPlane, glowMat, glowSprite, F, rr, rnd } from './core.js';

export const EYE = 1.62;
export const S = {};
export const BED = { x0: 18.2, x1: 21.8, z0: -3.8, z1: 0.2, h: 2.6 };
export const HOUSE = { x0: -5, x1: 5, z0: -8, z1: 2, h: 2.7 };
export const FRONT = { x: -5, z: -1.2 };            // front door centre (left wall)
export const GLASSD = { x: 5, z: -3.3 };            // back sliding door centre (right wall)
export const BASE = { x: -0.6, z: -8 };             // basement door centre (back wall)
export const FRIDGE = new THREE.Vector3(-4.05, 0, -7.55);
export const LAND = new THREE.Vector3(4.45, 2.7, -7.45);   // top of the stairs
export const BY = -2.6;                              // basement floor height
const basic = (c, o = {}) => noOutline(new THREE.MeshBasicMaterial({ color: c, ...o }));
const tmat = (tex, o = {}) => { const m = new THREE.MeshToonMaterial({ map: tex, gradientMap: M('#000').gradientMap, ...o }); m.userData.outlineParameters = { visible: false }; return m; };
function plane(w, h, material, x, y, z, rx = 0, ry = 0) { const m = add(new THREE.Mesh(new THREE.PlaneGeometry(w, h), material)); m.position.set(x, y, z); m.rotation.set(rx, ry, 0); return m; }
const floorPlane = (w, d, material, x, y, z) => plane(w, d, material, x, y, z, -Math.PI / 2);

// ---------------------------------------------------------------- textures
const woodTex = (base = '#9a6a43', rep = [4, 4]) => { const t = canvasTex(512, 512, (g, w) => { g.fillStyle = base; g.fillRect(0, 0, w, w); for (let y = 0; y < w; y += 64) { g.fillStyle = `rgba(0,0,0,${0.05 + rnd() * 0.06})`; g.fillRect(0, y, w, 64); g.fillStyle = 'rgba(40,20,10,0.35)'; g.fillRect(0, y, w, 3); for (let k = 0; k < 3; k++) { const x = rnd() * w; g.fillRect(x, y, 3, 64); } } }); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); return t; };
const starWall = canvasTex(512, 512, (g, w) => { g.fillStyle = '#8f86c9'; g.fillRect(0, 0, w, w); g.fillStyle = 'rgba(255,240,180,0.55)';
  for (let i = 0; i < 40; i++) { const x = rnd() * w, y = rnd() * w, r = 6 + rnd() * 8; g.beginPath(); for (let k = 0; k < 10; k++) { const a = k * Math.PI / 5 - Math.PI / 2, rad = k % 2 ? r * 0.45 : r; g.lineTo(x + Math.cos(a) * rad, y + Math.sin(a) * rad); } g.fill(); } });
starWall.wrapS = starWall.wrapT = THREE.RepeatWrapping; starWall.repeat.set(3, 2);
const blanketTex = canvasTex(256, 256, (g, w) => { g.fillStyle = '#5b5fb5'; g.fillRect(0, 0, w, w); g.fillStyle = '#f5d23a'; for (let y = 16; y < w; y += 48) for (let x = 16 + (y / 48 % 2) * 24; x < w; x += 48) { g.beginPath(); g.arc(x, y, 6, 0, 7); g.fill(); } });
const sidingTex = (() => { const t = canvasTex(256, 256, (g, w) => { g.fillStyle = '#c9c3b4'; g.fillRect(0, 0, w, w); g.fillStyle = 'rgba(0,0,0,0.25)'; for (let y = 0; y < w; y += 32) g.fillRect(0, y + 28, w, 4); }); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(4, 3); return t; })();
const concTex = (() => { const t = canvasTex(256, 256, (g, w) => { g.fillStyle = '#8d8a84'; g.fillRect(0, 0, w, w); for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${rnd() > .5 ? 255 : 0},${rnd() > .5 ? 255 : 0},${rnd() > .5 ? 255 : 0},0.05)`; g.fillRect(rnd() * w, rnd() * w, 3, 3); } g.strokeStyle = 'rgba(0,0,0,0.25)'; g.lineWidth = 3; for (let y = 0; y < w; y += 64) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); } }); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 2); return t; })();

// ---------------------------------------------------------------- rain on the glass (animated, transparent)
export const rainTex = canvasTex(900, 600, () => {});
const streaks = [], drops = [];
for (let i = 0; i < 140; i++) streaks.push({ x: rnd() * 900, y: rnd() * 600, len: 20 + rnd() * 50, sp: 700 + rnd() * 600, a: 0.08 + rnd() * 0.18 });
for (let i = 0; i < 110; i++) drops.push({ x: rnd() * 900, y0: rnd() * 600, sp: 6 + rnd() * 28, r: 2.5 + rnd() * 4, ph: rnd() * 10 });
export function drawRain(t) {
  const g = rainTex.userData.canvas.getContext('2d'), w = 900, h = 600;
  g.clearRect(0, 0, w, h); g.fillStyle = 'rgba(12,18,30,0.10)'; g.fillRect(0, 0, w, h); g.lineCap = 'round';
  for (const s of streaks) { const y = ((s.y + t * s.sp) % (h + 80)) - 40, x = s.x + y * 0.08; g.strokeStyle = `rgba(200,215,240,${s.a})`; g.lineWidth = 2.2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + s.len * 0.08, y + s.len); g.stroke(); }
  for (const d of drops) { const y = (d.y0 + t * d.sp + 4 * Math.sin(t * 2 + d.ph)) % (h + 20);
    g.strokeStyle = 'rgba(170,190,220,0.18)'; g.lineWidth = d.r * 0.9; g.beginPath(); g.moveTo(d.x, Math.max(0, y - 30 - d.sp)); g.lineTo(d.x + 1, y); g.stroke();
    g.fillStyle = 'rgba(210,225,245,0.5)'; g.beginPath(); g.arc(d.x + 1, y, d.r, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,0.65)'; g.beginPath(); g.arc(d.x, y - d.r * 0.35, d.r * 0.35, 0, 7); g.fill(); }
  rainTex.needsUpdate = true;
  // falling rain curtains outside
  for (const c of S.curtains || []) c.material.map.offset.y = (t * c.userData.sp) % 1;
}
const glassMat = () => noOutline(new THREE.MeshBasicMaterial({ map: rainTex, transparent: true, depthWrite: false }));
const curtainTex = () => { const t = canvasTex(256, 512, (g, w, h) => { g.clearRect(0, 0, w, h); g.lineCap = 'round'; for (let i = 0; i < 160; i++) { const x = rnd() * w, y = rnd() * h, l = 30 + rnd() * 50; g.strokeStyle = `rgba(190,205,230,${0.15 + rnd() * 0.3})`; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 3, y + l); g.stroke(); } }); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
function rainCurtain(w, h, x, y, z, ry, sp = 2.2) { const tx = curtainTex(); tx.repeat.set(w / 2, h / 3); const m = plane(w, h, noOutline(new THREE.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false, side: THREE.DoubleSide })), x, y, z, 0, ry); m.userData.sp = sp; (S.curtains = S.curtains || []).push(m); return m; }

// ---------------------------------------------------------------- LILY'S BEDROOM
function buildBedroom() {
  const { x0, x1, z0, z1, h } = BED, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
  floorPlane(x1 - x0, z1 - z0, tmat(woodTex('#a8764c', [3, 3])), cx, 0, cz);
  box(x1 - x0, 0.06, z1 - z0, '#e7e2f2', cx, h, cz);
  const wm = tmat(starWall);
  for (const [w, x, z, ry] of [[z1 - z0, x0, cz, Math.PI / 2], [z1 - z0, x1, cz, -Math.PI / 2], [x1 - x0, cx, z1, Math.PI]]) plane(w, h, wm, x, h / 2, z, 0, ry);
  { const ca = 18.45, cb = 19.65; plane(ca - x0, h, wm, (x0 + ca) / 2, h / 2, z0, 0, 0); plane(x1 - cb, h, wm, (cb + x1) / 2, h / 2, z0, 0, 0); plane(cb - ca, h - 2.1, wm, (ca + cb) / 2, (h + 2.1) / 2, z0, 0, 0); }
  for (const [a, b] of [[[x0, 0, z0], [x1, 0, z0]], [[x0, 0, z0], [x0, 0, z1]], [[x1, 0, z0], [x1, 0, z1]], [[x0, h, z0], [x1, h, z0]], [[x0, 0, z0], [x0, h, z0]], [[x1, 0, z0], [x1, h, z0]]]) { const m = box(0.02, 0.02, 0.02, '#17171b'); m.visible = false; }
  // skirting
  box(x1 - x0, 0.1, 0.02, '#f2eee6', cx, 0.05, z0 + 0.01); box(0.02, 0.1, z1 - z0, '#f2eee6', x0 + 0.01, 0.05, cz); box(0.02, 0.1, z1 - z0, '#f2eee6', x1 - 0.01, 0.05, cz);
  // rug
  { const r = cyl(0.55, 0.55, 0.01, '#e7a0c0', 19.3, 0.005, -2.6, null, 40); r.material = basic('#6d5a86'); }
  // bed (head against the back wall, right side)
  const BX = 21.05;
  box(1.06, 0.3, 2.0, '#f2a7c3', BX, 0.2, -2.78);                 // frame
  box(0.98, 0.16, 1.92, '#f7f4ee', BX, 0.42, -2.78);              // mattress
  const bl = add(new THREE.Mesh(new THREE.BoxGeometry(1.04, 0.08, 1.3), tmat(blanketTex))); bl.position.set(BX, 0.53, -2.35); bl.material.userData.outlineParameters = { thickness: 0.0029, color: [0.08, 0.08, 0.09], alpha: 1 };
  box(1.06, 0.95, 0.08, '#f2a7c3', BX, 0.48, -3.74);              // headboard
  { const p = sph(0.22, '#ffffff', BX, 0.58, -3.45); p.scale.set(1.8, 0.45, 0.9); }
  // bunny plush
  S.bunny = new THREE.Group(); S.bunny.position.set(21.4, 0.6, -3.25); S.bunny.scale.setScalar(0.7); scene.add(S.bunny);
  sph(0.07, '#efe7e2', 0, 0.06, 0, S.bunny, 18); sph(0.055, '#efe7e2', 0, 0.16, 0, S.bunny, 18);
  for (const s of [-1, 1]) { const e = capsule(0.018, 0.07, '#efe7e2', S.bunny); e.position.set(s * 0.025, 0.26, 0); e.rotation.z = s * -0.2; }
  // nightstand + moon night-light
  box(0.42, 0.5, 0.4, '#f7f4ee', 21.5, 0.25, -1.45);
  S.moon = sph(0.08, '#bfe6ff', 21.5, 0.62, -1.45, null, 20); S.moon.material = basic('#c9ecff');
  S.moonGlow = glowSprite('#6fc2ff', 1.1); S.moonGlow.position.set(21.5, 0.64, -1.45); S.moonGlow.material.opacity = 0.35;
  S.nightLight = new THREE.PointLight('#7cc4ff', 2.4, 5.5, 1.2); S.nightLight.position.set(21.4, 0.8, -1.3); scene.add(S.nightLight);
  // window over the nightstand (right wall) with rain + curtains
  S.winBacks = S.winBacks || []; S.winBacks.push(plane(1.0, 1.1, basic('#1b2440'), x1 - 0.005, 1.55, -1.1, 0, -Math.PI / 2));
  S.bedWinGlass = plane(1.0, 1.1, glassMat(), x1 - 0.02, 1.55, -1.1, 0, -Math.PI / 2);
  for (const dz of [-0.52, 0.52]) box(0.06, 1.18, 0.06, '#ffffff', x1 - 0.03, 1.55, -1.1 + dz); for (const y of [0.98, 2.12]) box(0.08, 0.06, 1.1, '#ffffff', x1 - 0.03, y, -1.1); box(0.06, 1.1, 0.04, '#ffffff', x1 - 0.03, 1.55, -1.1);
  for (const s of [-1, 1]) { const c = box(0.05, 1.5, 0.3, '#f0b7d0', x1 - 0.1, 1.45, -1.1 + s * 0.68); }
  S.moonbeam = add(new THREE.Mesh(new THREE.PlaneGeometry(1.1, 2.0), glowMat('#9fc4ff', 0.06))); S.moonbeam.rotation.x = -Math.PI / 2; S.moonbeam.position.set(20.7, 0.012, -1.0);
  // toy shelf + drawings on the left wall
  box(0.3, 0.9, 1.0, '#f7f4ee', x0 + 0.15, 0.45, -1.1);
  for (const [dz, c] of [[-0.3, '#ff6b6b'], [0, '#5fe08f'], [0.3, '#f5d23a']]) box(0.16, 0.16, 0.16, c, x0 + 0.15, 0.98, -1.1 + dz);
  for (const [z, y] of [[-0.6, 1.6], [-1.6, 1.75]]) { const d = canvasTex(256, 200, (g, w, hh) => { g.fillStyle = '#fffdf6'; g.fillRect(0, 0, w, hh); g.lineWidth = 6; g.strokeStyle = '#3c8a52'; g.beginPath(); g.moveTo(0, 170); g.lineTo(w, 170); g.stroke(); g.fillStyle = '#f5d23a'; g.beginPath(); g.arc(210, 40, 26, 0, 7); g.fill(); g.strokeStyle = '#222'; g.lineWidth = 5; g.beginPath(); g.arc(90, 90, 18, 0, 7); g.stroke(); g.beginPath(); g.moveTo(90, 108); g.lineTo(90, 150); g.moveTo(90, 150); g.lineTo(75, 170); g.moveTo(90, 150); g.lineTo(105, 170); g.moveTo(70, 125); g.lineTo(110, 125); g.stroke(); }); texPlane(0.34, 0.27, d, x0 + 0.01, y, z, null, false).rotation.y = Math.PI / 2; }
  // the closet (bifold doors on the back wall, left side) — interior + dresses + the swinging hanger + puddle
  const CX = 19.05, CW = 1.2, CD = 0.62, CH = 2.1;
  box(CW + 0.2, 0.1, 0.1, '#ffffff', CX, CH + 0.05, z0 + 0.03); for (const s of [-1, 1]) box(0.1, CH, 0.1, '#ffffff', CX + s * (CW / 2 + 0.05), CH / 2, z0 + 0.03);
  const inner = '#3b3550';
  box(CW, CH, 0.04, inner, CX, CH / 2, z0 - CD); box(0.04, CH, CD, inner, CX - CW / 2, CH / 2, z0 - CD / 2); box(0.04, CH, CD, inner, CX + CW / 2, CH / 2, z0 - CD / 2); box(CW, 0.04, CD, inner, CX, CH, z0 - CD / 2);
  floorPlane(CW, CD, basic('#2c2738'), CX, 0.004, z0 - CD / 2);
  cyl(0.012, 0.012, CW - 0.06, '#c9ccd2', CX, 1.75, z0 - CD / 2, null, 10).rotation.z = Math.PI / 2;
  S.hangers = [];
  const dress = (x, col) => { const g = new THREE.Group(); g.position.set(x, 1.75, z0 - CD / 2); scene.add(g);
    const hk = add(new THREE.Mesh(new THREE.TorusGeometry(0.025, 0.004, 6, 12, Math.PI * 1.4), M('#c9ccd2', { thin: true })), g); hk.rotation.y = Math.PI / 2; hk.position.y = 0.02;
    const bar = box(0.008, 0.008, 0.32, '#c9ccd2', 0, -0.04, 0, g); bar.rotation.x = 0;
    if (col) { const d = add(new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.75, 18, 1, true), M(col)), g); d.position.y = -0.42; d.scale.set(0.45, 1, 1); d.material = d.material.clone(); d.material.side = THREE.DoubleSide; }
    return g; };
  [[18.6, '#e85d75'], [18.78, '#f5d23a'], [18.96, '#5fb0e8'], [19.42, '#9b6bd1'], [19.58, '#5fe08f']].forEach(([x, c]) => S.hangers.push(dress(x, c)));
  S.hanger = dress(19.19, null);                                   // the EMPTY one, still swinging
  S.puddle = add(new THREE.Mesh(new THREE.CircleGeometry(0.2, 24), noOutline(new THREE.MeshBasicMaterial({ color: '#4a6a9a', transparent: true, opacity: 0.75 })))); S.puddle.rotation.x = -Math.PI / 2; S.puddle.position.set(19.2, 0.008, z0 - 0.3); S.puddle.scale.set(1.3, 0.8, 1);
  S.puddleShine = add(new THREE.Mesh(new THREE.CircleGeometry(0.06, 16), noOutline(new THREE.MeshBasicMaterial({ color: '#cfe4ff', transparent: true, opacity: 0.6 })))); S.puddleShine.rotation.x = -Math.PI / 2; S.puddleShine.position.set(19.26, 0.01, z0 - 0.26);
  // two door leaves, hinged at the outer edges
  S.closet = [-1, 1].map(s => { const g = new THREE.Group(); g.position.set(CX + s * CW / 2, 0, z0 + 0.03); scene.add(g);
    const leaf = box(CW / 2 - 0.01, CH - 0.02, 0.035, '#fbf8f2', -s * (CW / 4), CH / 2, 0, g);
    for (const y of [0.55, 1.5]) box(CW / 2 - 0.12, 0.6, 0.01, '#efe9de', -s * (CW / 4), y, 0.022, g);
    sph(0.022, '#c9a640', -s * (CW / 2 - 0.07), 1.05, 0.04, g, 12);
    return g; });
  // fairy lights over the bed + LILY name sign + star mobile
  S.fairy = [];
  const fcols = ['#ffd36b', '#ff8fb8', '#8fd3ff', '#b8ff9a', '#ffd36b', '#d7a8ff'];
  for (let i = 0; i < 16; i++) { const k = i / 15, x = 20.35 + k * 1.4, y = 2.05 - 0.18 * Math.sin(k * Math.PI * 2) ** 2 - 0.1 * Math.sin(k * Math.PI);
    const b = sph(0.018, fcols[i % 6], x, y, z0 + 0.04, null, 8); b.material = basic(fcols[i % 6]); const gl = glowSprite(fcols[i % 6], 0.1); gl.position.set(x, y, z0 + 0.06); gl.material.opacity = 0.7; S.fairy.push(gl); }
  { const fl = new THREE.PointLight('#ffcf9a', 1.6, 3.5, 1.4); fl.position.set(21.05, 1.95, -3.4); scene.add(fl); S.fairyLight = fl; }
  const sign = canvasTex(512, 160, (g, w) => { const cols = ['#ff7eb6', '#f5d23a', '#5fe08f', '#6fb6ff']; g.font = F(900, 120); g.textAlign = 'center'; 'LILY'.split('').forEach((c, i) => { g.fillStyle = '#ffffff'; g.fillText(c, 98 + i * 105, 128); g.fillStyle = cols[i]; g.fillText(c, 94 + i * 105, 124); }); });
  texPlane(0.62, 0.2, sign, 21.05, 1.62, z0 + 0.02, null, true);
  { const mob = new THREE.Group(); mob.position.set(20.6, 2.25, -2.2); scene.add(mob); S.mobile = mob; cyl(0.004, 0.004, 0.35, '#e8e4f0', 0, 0.17, 0, mob, 6);
    box(0.5, 0.01, 0.01, '#e8e4f0', 0, 0, 0, mob); for (const [x, c] of [[-0.24, '#f5d23a'], [0.24, '#ff9fc0'], [0, '#8fd3ff']]) { const st = sph(0.05, c, x, -0.22 - Math.abs(x) * 0.3, 0, mob, 10); st.scale.set(1, 1, 0.4); cyl(0.002, 0.002, 0.2, '#e8e4f0', x, -0.1 - Math.abs(x) * 0.15, 0, mob, 4); } }
  // bookshelf of picture books by the door
  box(0.8, 1.1, 0.3, '#f7f4ee', 20.9, 0.55, z1 - 0.2); for (const y of [0.3, 0.68]) for (let i = 0; i < 6; i++) box(0.05 + (i % 3) * 0.015, 0.24, 0.2, ['#ff7eb6', '#6fb6ff', '#f5d23a', '#5fe08f', '#d7a8ff', '#ff9a5a'][i], 20.6 + i * 0.11, y + 0.12, z1 - 0.2);
  // door frame on the front wall (where we came in)
  box(0.9, 0.08, 0.05, '#ffffff', 19.6, 2.1, z1 - 0.02);
  // ceiling lamp (off)
  sph(0.18, '#f4efe0', cx, h - 0.08, cz, null, 20).scale.set(1, 0.4, 1);
}

// ---------------------------------------------------------------- GROUND FLOOR
function buildHouse() {
  const { x0, x1, z0, z1, h } = HOUSE, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
  floorPlane(x1 - x0, z1 - z0, tmat(woodTex('#9a6a43', [6, 6])), cx, 0, cz);
  // ceiling, with the stair opening on the right-back corner
  box(x1 - x0, 0.06, z1 + 5.6, '#d8cfbf', cx, h, (z1 - 5.6) / 2); box(6.0, 0.06, 2.4, '#d8cfbf', -2.0, h, -6.8);
  box(4.0, 0.06, 2.4, '#e9e2d4', 3.0, h + 2.6, -6.8); box(4.0, 2.6, 0.1, '#ddd0b6', 3.0, h + 1.3, -5.55); box(0.1, 2.6, 2.4, '#ddd0b6', 1.0, h + 1.3, -6.8);
  for (let x = 1.2; x < 5; x += 0.22) cyl(0.012, 0.012, 0.8, '#ffffff', x, h + 0.4, -5.65, null, 6); box(3.9, 0.05, 0.06, '#7a4a2a', 3.0, h + 0.82, -5.65);
  const wall = '#e9dcc4', wallM = M(wall);
  const W = (w, hh, d, x, y, z, c = wall) => box(w, hh, d, c, x, y, z);
  // back wall (z0) with the basement door gap
  const bd0 = BASE.x - 0.45, bd1 = BASE.x + 0.45;
  W(bd0 - x0, h, 0.12, (x0 + bd0) / 2, h / 2, z0 - 0.06); W(x1 - bd1, h, 0.12, (bd1 + x1) / 2, h / 2, z0 - 0.06); W(0.9, h - 2.1, 0.12, BASE.x, (h + 2.1) / 2, z0 - 0.06);
  // front wall (z1) with two windows
  W(x1 - x0, 0.9, 0.12, cx, 0.45, z1 + 0.06); W(x1 - x0, 0.6, 0.12, cx, h - 0.3, z1 + 0.06);
  S.frontWins = [];
  for (const [xa, xb] of [[x0, -3.2], [-1.6, 0.8], [2.4, x1]]) W(xb - xa, 1.2, 0.12, (xa + xb) / 2, 1.5, z1 + 0.06);
  for (const xw of [-2.4, 1.6]) { S.winBacks = S.winBacks || []; S.winBacks.push(plane(1.6, 1.2, basic('#141b2e'), xw, 1.5, z1 + 0.1, 0, Math.PI)); S.frontWins.push(plane(1.6, 1.2, glassMat(), xw, 1.5, z1 + 0.04, 0, Math.PI)); box(1.66, 0.06, 0.08, '#ffffff', xw, 0.9, z1); box(1.66, 0.06, 0.08, '#ffffff', xw, 2.1, z1); box(0.05, 1.2, 0.06, '#ffffff', xw, 1.5, z1); }
  // left wall (x0) with the front door gap
  const fd0 = FRONT.z - 0.5, fd1 = FRONT.z + 0.5;
  W(0.12, h, fd0 - z0, x0 - 0.06, h / 2, (z0 + fd0) / 2); W(0.12, h, z1 - fd1, x0 - 0.06, h / 2, (fd1 + z1) / 2); W(0.12, h - 2.1, 1.0, x0 - 0.06, (h + 2.1) / 2, FRONT.z);
  // right wall (x1) with the sliding glass door
  const gd0 = GLASSD.z - 1.0, gd1 = GLASSD.z + 1.0;
  W(0.12, h, gd0 - z0, x1 + 0.06, h / 2, (z0 + gd0) / 2); W(0.12, h, z1 - gd1, x1 + 0.06, h / 2, (gd1 + z1) / 2); W(0.12, h - 2.25, 2.0, x1 + 0.06, (h + 2.25) / 2, GLASSD.z);
  // wainscot stripe + skirting
  for (const [w, x, z, ry] of [[x1 - x0, cx, z0 + 0.005, 0], [z1 - z0, x0 + 0.005, cz, Math.PI / 2], [z1 - z0, x1 - 0.005, cz, -Math.PI / 2]]) { plane(w, 0.09, basic('#ffffff'), x, 0.05, z, 0, ry); plane(w, 0.05, basic('#cdbb98'), x, 0.95, z, 0, ry); }
  // ---- front door (opens inward, hinge at fd1) + deadbolt + peephole
  S.frontDoor = new THREE.Group(); S.frontDoor.position.set(x0 + 0.02, 0, fd1); scene.add(S.frontDoor);
  box(0.06, 2.08, 0.98, '#7a3b2e', 0, 1.04, -0.49, S.frontDoor);
  for (const [y, hh] of [[0.55, 0.7], [1.5, 0.8]]) for (const dz of [-0.26, -0.72]) box(0.02, hh, 0.34, '#6a3126', 0.04, y, dz, S.frontDoor);
  S.knob = sph(0.03, '#d8b54c', 0.07, 1.0, -0.88, S.frontDoor, 12); sph(0.03, '#d8b54c', -0.07, 1.0, -0.88, S.frontDoor, 12);
  S.deadbolt = box(0.03, 0.06, 0.03, '#d8b54c', 0.06, 1.3, -0.88, S.frontDoor);
  for (const z of [fd0 - 0.04, fd1 + 0.04]) box(0.16, 2.16, 0.08, '#ffffff', x0, 1.08, z); box(0.16, 0.08, 1.16, '#ffffff', x0, 2.14, FRONT.z);
  // ---- kitchen: fridge (with a TV screen!) + Mrs. Hale's note, counters, cabinets
  const F0 = FRIDGE;
  box(0.9, 1.85, 0.7, '#d9dde2', F0.x, 0.925, F0.z); box(0.012, 1.78, 0.01, '#9aa1a9', F0.x + 0.02, 0.93, F0.z + 0.356);
  for (const dx of [-0.08, 0.12]) box(0.025, 0.5, 0.04, '#b9bec5', F0.x + dx, 1.15, F0.z + 0.38);
  S.fridgeTV = plane(0.3, 0.2, basic('#4fa3ff'), F0.x + 0.24, 1.42, F0.z + 0.357);
  const noteTex = canvasTex(420, 380, (g, w, hh) => { g.fillStyle = '#fff7a8'; g.fillRect(0, 0, w, hh); g.fillStyle = 'rgba(0,0,0,0.06)'; g.fillRect(0, hh - 30, w, 30);
    g.fillStyle = '#1c2a6b'; g.font = F(900, 50); g.textAlign = 'center'; g.fillText("DON'T open", w / 2, 74); g.fillText('the door for', w / 2, 132); g.fillStyle = '#c62828'; g.font = F(900, 60); g.fillText('ANYONE.', w / 2, 200);
    g.fillStyle = '#1c2a6b'; g.font = F(800, 40); g.fillText('Back by 1.', w / 2, 262); g.font = F(700, 36); g.fillText('— Mrs. Hale ♡', w / 2, 320); });
  S.note = texPlane(0.29, 0.26, noteTex, F0.x - 0.3, 1.3, F0.z + 0.36, null, false); S.note.rotation.z = 0.04;
  sph(0.018, '#e2372f', F0.x - 0.3, 1.42, F0.z + 0.365, null, 10);
  for (const [x, w] of [[-2.9, 1.4], [-1.6, 1.2]]) { box(w, 0.9, 0.62, '#f2eee4', x, 0.45, z0 + 0.31); box(w + 0.02, 0.05, 0.66, '#3d4048', x, 0.92, z0 + 0.33); box(w, 0.7, 0.36, '#f2eee4', x, 2.05, z0 + 0.18); }
  cyl(0.02, 0.02, 0.25, '#c9ccd2', -2.7, 1.07, z0 + 0.16, null, 10);   // faucet
  // ---- living room: couch facing the kitchen (−x), coffee table, chips, lamp, rug, family photo
  floorPlane(2.6, 3.0, basic('#7d5a7a'), 0.25, 0.006, -3.4);
  const couch = new THREE.Group(); couch.position.set(1.05, 0, -3.4); scene.add(couch);
  box(0.9, 0.42, 2.3, '#4a6a8a', 0, 0.21, 0, couch); box(0.22, 0.85, 2.3, '#3f5c78', 0.36, 0.42, 0, couch);
  for (const s of [-1, 1]) box(0.9, 0.62, 0.2, '#3f5c78', 0, 0.31, s * 1.15, couch);
  for (const dz of [-0.55, 0.55]) box(0.66, 0.14, 1.02, '#55789a', -0.05, 0.48, dz, couch);
  box(0.7, 0.4, 1.1, '#b48a5a', -0.35, 0.2, -3.4); box(0.74, 0.04, 1.14, '#9b744a', -0.35, 0.41, -3.4);
  S.chips = new THREE.Group(); S.chips.position.set(-0.3, 0.5, -3.1); scene.add(S.chips); { const b = box(0.16, 0.2, 0.07, '#e2372f', 0, 0, 0, S.chips); b.rotation.z = 0.2; }
  S.lamp = new THREE.Group(); S.lamp.position.set(1.7, 0, -1.55); scene.add(S.lamp);
  cyl(0.015, 0.015, 1.5, '#2a2c31', 0, 0.75, 0, S.lamp, 8); S.lampShade = cyl(0.14, 0.2, 0.25, '#f5e6c4', 0, 1.55, 0, S.lamp); S.lampShade.material = S.lampShade.material.clone();
  S.lampLight = new THREE.PointLight('#ffcf8a', 5, 9, 1.3); S.lampLight.position.set(1.7, 1.5, -1.55); scene.add(S.lampLight);
  const fam = canvasTex(300, 240, (g, w, hh) => { g.fillStyle = '#7fb6d9'; g.fillRect(0, 0, w, hh); g.fillStyle = '#5ba35b'; g.fillRect(0, 170, w, 70);
    g.fillStyle = '#e8b896'; g.beginPath(); g.arc(120, 80, 30, 0, 7); g.fill(); g.fillStyle = '#5a3a22'; g.beginPath(); g.arc(120, 70, 32, Math.PI, 0); g.fill(); g.fillStyle = '#b23a5a'; g.fillRect(92, 110, 56, 80);
    g.fillStyle = '#f0c4a4'; g.beginPath(); g.arc(190, 130, 20, 0, 7); g.fill(); g.fillStyle = '#6b4226'; g.beginPath(); g.arc(190, 106, 12, 0, 7); g.fill(); g.fillStyle = '#8f86c9'; g.fillRect(174, 150, 32, 44); });
  { const fr = box(0.04, 0.5, 0.6, '#2a2c31', x1 - 0.04, 1.75, -6.4); texPlane(0.5, 0.4, fam, x1 - 0.065, 1.75, -6.4, null, false).rotation.y = -Math.PI / 2; }
  { const c = cyl(0.18, 0.18, 0.04, '#ffffff', x0 + 0.03, 2.05, -4.2); c.rotation.z = Math.PI / 2; }
  // TV on the front wall, media console
  box(1.5, 0.45, 0.4, '#3a2c24', -0.4, 0.23, z1 - 0.22); S.tv = box(1.3, 0.75, 0.05, '#0d0f14', -0.4, 1.2, z1 - 0.08); { const sc = plane(1.24, 0.69, basic('#11151c'), -0.4, 1.2, z1 - 0.112, 0, Math.PI); S.tvScreen = sc; }
  // bookshelf on the left wall (near the kitchen)
  { const bs = new THREE.Group(); bs.position.set(x0 + 0.2, 0, -4.4); bs.rotation.y = Math.PI / 2; scene.add(bs); box(1.2, 1.9, 0.36, '#6d533b', 0, 0.95, 0, bs);
    const bt = canvasTex(512, 512, (g, w) => { g.fillStyle = '#4a3828'; g.fillRect(0, 0, w, w); const cols = ['#b23a3a', '#2f5d9a', '#3c8a52', '#d9a33a', '#6b3f8f', '#e0dccd', '#c46a2c'];
      for (let row = 0; row < 4; row++) { let x = 8; const y0 = row * 128 + 10; while (x < w - 10) { const bw = 12 + rnd() * 18, bh = 80 + rnd() * 30; g.fillStyle = cols[Math.floor(rnd() * cols.length)]; g.fillRect(x, y0 + 108 - bh, bw, bh); x += bw + 2; } g.fillStyle = '#3a2a1c'; g.fillRect(0, y0 + 108, w, 10); } });
    texPlane(1.1, 1.8, bt, 0, 0.95, 0.185, bs, false); }
  // curtains on the front windows
  for (const xw of [-2.4, 1.6]) for (const s2 of [-1, 1]) { const c = box(0.35, 1.7, 0.08, '#8a3b4a', xw + s2 * 0.95, 1.35, z1 - 0.1); }
  // couch pillows + throw blanket
  for (const [dz, c] of [[-0.8, '#f5d23a'], [0.85, '#e85d75']]) { const p = box(0.14, 0.32, 0.32, c, 1.32, 0.68, -3.4 + dz); p.rotation.x = 0.2; }
  box(0.5, 0.06, 0.7, '#d9c49a', 1.15, 0.58, -2.75);
  // pictures on the walls
  for (const [x, y, z, ry, w, h, c] of [[-5 + 0.02, 1.7, -2.8, Math.PI / 2, 0.5, 0.4, '#5b7fae'], [-5 + 0.02, 1.6, -6.2, Math.PI / 2, 0.4, 0.5, '#c46a2c'], [3.0, 1.7, -7.94, 0, 0.6, 0.45, '#3c8a52']]) {
    const art = canvasTex(200, 160, (g, w2, h2) => { g.fillStyle = c; g.fillRect(0, 0, w2, h2); g.fillStyle = 'rgba(255,255,255,0.35)'; g.beginPath(); g.arc(w2 * 0.65, h2 * 0.35, 22, 0, 7); g.fill(); g.fillStyle = 'rgba(0,0,0,0.25)'; g.beginPath(); g.moveTo(0, h2); g.lineTo(w2 * 0.4, h2 * 0.45); g.lineTo(w2 * 0.7, h2 * 0.75); g.lineTo(w2, h2 * 0.5); g.lineTo(w2, h2); g.fill(); });
    const fr = plane(w + 0.06, h + 0.06, basic('#2a2c31'), x, y, z, 0, ry); const pic = texPlane(w, h, art, x + (ry ? 0.005 : 0), y, z + (ry ? 0 : 0.005), null, false); pic.rotation.y = ry; }
  // kitchen props: fruit bowl, kettle, cutting board
  { const bw = sph(0.14, '#e9e6dc', -3.2, 0.95, z0 + 0.35, null, 20); bw.scale.set(1, 0.4, 1); for (const [dx, c] of [[-0.05, '#e2372f'], [0.05, '#f5d23a'], [0, '#3c8a52']]) sph(0.045, c, -3.2 + dx, 1.0, z0 + 0.35 + dx * 0.4, null, 12); }
  cyl(0.08, 0.1, 0.2, '#c9ccd2', -1.9, 1.04, z0 + 0.3); box(0.35, 0.02, 0.22, '#b48a5a', -1.4, 0.955, z0 + 0.3);
  // plant by the glass door
  cyl(0.18, 0.14, 0.35, '#c46a2c', 4.5, 0.18, -1.7); for (let i = 0; i < 6; i++) { const l = sph(0.16, '#3c8a52', 4.5 + Math.cos(i) * 0.1, 0.55 + i * 0.07, -1.7 + Math.sin(i * 2) * 0.1, null, 12); l.scale.set(0.6, 1.3, 0.6); }
  // ceiling lights
  S.ceilLights = [];
  for (const [x, z] of [[-2.8, -5.5], [0.2, -3.4]]) { const d = sph(0.2, '#fff4d8', x, h - 0.06, z, null, 18); d.scale.set(1, 0.35, 1); d.material = basic('#fff4d8'); S.ceilLights.push(d); }
  S.roomLights = [new THREE.PointLight('#ffe2b0', 6, 10, 1.2), new THREE.PointLight('#ffe2b0', 6, 10, 1.2)]; S.roomLights[0].position.set(-2.8, 1.95, -5.5); S.roomLights[1].position.set(0.2, 1.95, -3.0); S.roomLights.forEach(l => scene.add(l));
  // ---- back sliding glass door + latch
  S.slideGlass = plane(1.96, 2.2, glassMat(), x1 + 0.005, 1.12, GLASSD.z, 0, -Math.PI / 2); S.slideGlass.renderOrder = 3;
  for (const dz of [-1.0, 0, 1.0]) box(0.08, 2.25, 0.07, '#e9e9e4', x1, 1.125, GLASSD.z + dz); for (const y of [0.03, 2.22]) box(0.1, 0.06, 2.05, '#e9e9e4', x1, y, GLASSD.z);
  S.latch = new THREE.Group(); S.latch.position.set(x1 - 0.05, 1.0, GLASSD.z + 0.06); scene.add(S.latch);
  box(0.03, 0.18, 0.04, '#c9ccd2', 0, 0, 0, S.latch); S.latchLever = box(0.03, 0.08, 0.02, '#8a8f98', -0.02, 0.03, 0, S.latch);
  // ---- stairs up (along the back wall, rising to +x) + the upstairs landing
  const N = 11, run = 0.29, rise = h / N, sx0 = 1.25;
  for (let i = 0; i < N; i++) { box(run, rise * (i + 1), 0.95, i % 2 ? '#8a5a35' : '#93623b', sx0 + run * (i + 0.5), rise * (i + 1) / 2, z0 + 0.6); }
  for (let i = 0; i < N; i += 2) cyl(0.015, 0.015, 0.85, '#ffffff', sx0 + run * (i + 0.5), rise * (i + 1) + 0.42, z0 + 1.05, null, 8);
  { const rl = box(run * N + 0.1, 0.05, 0.06, '#7a4a2a', sx0 + run * N / 2, h / 2 + 0.88, z0 + 1.05); rl.rotation.z = Math.atan2(h, run * N); }
  box(1.3, 0.12, 1.4, '#8a5a35', 4.35, h - 0.06, z0 + 0.7);                  // landing slab
  box(1.3, 2.6, 0.1, '#ddd0b6', 4.35, h + 1.3, z0 - 0.02); box(0.1, 2.6, 1.4, '#ddd0b6', x1 + 0.03, h + 1.3, z0 + 0.7); box(1.4, 0.06, 1.5, '#e9e2d4', 4.35, h + 2.6, z0 + 0.7);
  box(0.1, 2.6, 1.4, '#ddd0b6', 3.65, h + 1.3, z0 + 0.25).scale.set(1, 1, 0.35);
  S.landingLight = new THREE.PointLight('#7cc4ff', 1.6, 4, 1.3); S.landingLight.position.set(4.6, h + 0.6, z0 + 0.5); scene.add(S.landingLight);
  { const nl = sph(0.04, '#bfe6ff', 4.9, h + 0.3, z0 + 0.15, null, 12); nl.material = basic('#c9ecff'); }
  // ---- basement door (opens toward us, hinge on the left) + heavy bolt on THIS side
  S.baseDoor = new THREE.Group(); S.baseDoor.position.set(bd0 + 0.02, 0, z0 + 0.04); scene.add(S.baseDoor);
  box(0.86, 2.06, 0.05, '#f4f1ea', 0.43, 1.03, 0, S.baseDoor);
  for (const [y, hh] of [[0.55, 0.7], [1.5, 0.8]]) box(0.6, hh, 0.012, '#e6e1d6', 0.43, y, 0.03, S.baseDoor);
  sph(0.028, '#c9a640', 0.78, 1.0, 0.05, S.baseDoor, 12);
  S.boltPlate = box(0.16, 0.07, 0.02, '#3a3d44', 0.86, 1.62, 0.035, S.baseDoor); S.boltRod = box(0.22, 0.03, 0.03, '#6b6f78', 0.88, 1.62, 0.055, S.baseDoor);
  box(0.06, 0.09, 0.05, '#3a3d44', bd1 + 0.05, 1.62, z0 + 0.07);              // the keeper on the frame
  for (const x of [bd0 - 0.04, bd1 + 0.04]) box(0.08, 2.14, 0.1, '#ffffff', x, 1.07, z0 + 0.02); box(0.98, 0.08, 0.1, '#ffffff', BASE.x, 2.12, z0 + 0.02);
  // a "KEEP OUT" sign scribbled in crayon? no — a calm "Laundry" sign (Mrs. Hale's lie)
  const ls = canvasTex(256, 80, (g, w) => { g.fillStyle = '#f2eee4'; g.fillRect(0, 0, w, 80); g.fillStyle = '#5a4a3a'; g.font = F(700, 44); g.textAlign = 'center'; g.fillText('Laundry', w / 2, 56); });
  S.laundry = texPlane(0.32, 0.1, ls, 0.43, 1.85, 0.03, S.baseDoor, false);
}

// ---------------------------------------------------------------- OUTSIDE: porch, yard, rain
function buildOutside() {
  const { x0, x1, z0, z1, h } = HOUSE;
  const gm = basic('#1c2a22'); floorPlane(30, 60, gm, x0 - 15, -0.03, -4); floorPlane(30, 60, gm, x1 + 15, -0.03, -4); floorPlane(10, 20, gm, 0, -0.03, z1 + 10); floorPlane(10, 20, gm, 0, -0.03, -27);
  // exterior siding on the porch side + house number
  plane(z1 - z0, h + 0.4, tmat(sidingTex), x0 - 0.125, (h + 0.4) / 2, (z0 + z1) / 2, 0, -Math.PI / 2).material.side = THREE.FrontSide;
  // porch deck + roof + posts + steps
  floorPlane(3.0, 5.0, tmat(woodTex('#6e5a48', [2, 3])), x0 - 1.5, 0.005, -1.0);
  box(3.2, 0.1, 5.2, '#4a4038', x0 - 1.55, h + 0.05, -1.0); for (const z of [-3.4, 1.4]) cyl(0.07, 0.07, h, '#efe9de', x0 - 2.9, h / 2, z, null, 12);
  box(0.12, 0.9, 5.0, '#efe9de', x0 - 2.95, 0.45, -1.0).scale.set(1, 1, 1);
  S.porchLight = new THREE.PointLight('#ffcf8a', 3.2, 6, 1.3); S.porchLight.position.set(x0 - 0.3, 2.2, -0.2); scene.add(S.porchLight);
  { const pl = sph(0.07, '#ffe7b0', x0 - 0.15, 2.2, -0.2, null, 12); pl.material = basic('#ffe7b0'); }
  const num = canvasTex(400, 170, (g, w, hh) => { g.fillStyle = '#1b1d23'; rr(g, 0, 0, w, hh, 18); g.fill(); g.fillStyle = '#f5d23a'; g.font = F(900, 130); g.textAlign = 'center'; g.fillText('1408', w / 2, 128); });
  S.houseNum = texPlane(0.5, 0.21, num, x0 - 0.14, 1.75, 0.0, null, false); S.houseNum.rotation.y = -Math.PI / 2;
  // doormat + wet boot prints: from the mat → along the porch → round the corner toward the BACK
  floorPlane(0.6, 0.9, basic('#5a3a28'), x0 - 0.45, 0.01, FRONT.z);
  S.prints = [];
  const pts = []; for (let i = 0; i < 11; i++) { const k = i / 10; pts.push([x0 - 0.55 - k * 1.4 - (k > 0.6 ? 0 : 0), FRONT.z - 0.3 - k * 2.0]); }
  pts.forEach(([x, z], i) => { const p = add(new THREE.Mesh(new THREE.CapsuleGeometry(0.05, 0.12, 4, 10), noOutline(new THREE.MeshBasicMaterial({ color: '#141a26', transparent: true, opacity: 0.75 })))); p.rotation.set(-Math.PI / 2, 0, Math.atan2(-1.4, -2.0)); p.position.set(x + (i % 2 ? 0.09 : -0.09), 0.012, z); p.scale.set(1, 1, 0.1); S.prints.push(p); });
  // yard: fence, trees, a neighbour's far porch light
  for (let z = -16; z < 10; z += 0.5) box(0.08, 1.3, 0.12, '#3a3226', -12, 0.65, z);
  for (let x = -12; x < 14; x += 0.5) box(0.12, 1.3, 0.08, '#3a3226', x, 0.65, -16);
  for (let x = 8; x < 14; x += 0.5) box(0.12, 1.3, 0.08, '#3a3226', x, 0.65, 8);
  for (const [x, z, s] of [[-10, -9, 1.2], [-9, 4, 1.0], [9.5, -10, 1.3], [10, 2, 1.1], [7.5, -6, 0.9]]) { cyl(0.12 * s, 0.16 * s, 1.6 * s, '#2a1f18', x, 0.8 * s, z); const c = add(new THREE.Mesh(new THREE.ConeGeometry(1.2 * s, 3.2 * s, 10), M('#182a20')), null); c.position.set(x, 2.9 * s, z); }
  { const far = glowSprite('#ffcf8a', 0.8); far.position.set(-11, 2.0, 6); }
  plane(80, 14, basic('#182238'), 13.5, 6, -4, 0, -Math.PI / 2);   // night backdrop (hides the bedroom set far to the east)
  for (let z = -16; z < 9; z += 1.6) { const c = add(new THREE.Mesh(new THREE.ConeGeometry(1.0, 4.2, 24), basic('#0a120f'))); c.position.set(12.6, 2.1, z); }
  // backyard deck outside the glass door
  floorPlane(3.0, 4.0, tmat(woodTex('#5e4c3c', [2, 3])), x1 + 1.5, 0.004, GLASSD.z);
  S.yardLight = new THREE.PointLight('#9fb8e8', 1.4, 7, 1.2); S.yardLight.position.set(x1 + 1.6, 2.6, GLASSD.z); scene.add(S.yardLight);
  // rain curtains (beyond the porch roof, the back deck, outside the windows)
  rainCurtain(5.4, 4, x0 - 3.2, 2, -1.0, Math.PI / 2, 2.4); rainCurtain(5.4, 4, x0 - 5.0, 2, -1.0, Math.PI / 2, 2.0);
  rainCurtain(4, 4, x1 + 1.4, 2, GLASSD.z, Math.PI / 2, 2.2); rainCurtain(4, 4, x1 + 3.2, 2, GLASSD.z, Math.PI / 2, 1.9);
  rainCurtain(12, 4, 0, 2, z1 + 1.2, 0, 2.1);
}

// ---------------------------------------------------------------- BASEMENT
function buildBasement() {
  const y0 = BY, sx = BASE.x, z0 = HOUSE.z0;
  const cm = tmat(concTex);
  // stairwell down (from the door, going −z)
  const N = 12, run = 0.27, rise = -y0 / N;
  for (let i = 0; i < N; i++) box(0.9, 0.06, run, '#6b5a48', sx, -rise * (i + 1) + 0.0, z0 - 0.15 - run * (i + 0.5));
  for (let i = 0; i < N; i++) box(0.9, rise, 0.03, '#4a3e32', sx, -rise * (i + 0.5), z0 - 0.15 - run * i);
  const sz1 = z0 - 0.15 - run * N;
  for (const s of [-1, 1]) box(0.08, 3.0, -sz1 + z0 + 0.1, '#6e6a64', sx + s * 0.5, y0 + 1.4 + 0.6, (z0 + sz1) / 2);
  box(1.1, 0.08, -sz1 + z0, '#5a5650', sx, 0.0 - 0.04 + 0.0, (z0 + sz1) / 2).position.y = HOUSE.h - 0.2;
  // basement room
  const bx0 = -3.4, bx1 = 2.6, bz0 = -16.4, bz1 = sz1 - 0.05, bh = 2.4;
  floorPlane(bx1 - bx0, bz1 - bz0, cm, (bx0 + bx1) / 2, y0 + 0.003, (bz0 + bz1) / 2);
  for (const [w, x, z, ry] of [[bx1 - bx0, (bx0 + bx1) / 2, bz0, 0], [bz1 - bz0, bx0, (bz0 + bz1) / 2, Math.PI / 2], [bz1 - bz0, bx1, (bz0 + bz1) / 2, -Math.PI / 2], [bx1 - bx0, (bx0 + bx1) / 2, bz1, Math.PI]]) plane(w, bh, cm, x, y0 + bh / 2, z, 0, ry);
  box(bx1 - bx0, 0.06, bz1 - bz0, '#4a4640', (bx0 + bx1) / 2, y0 + bh, (bz0 + bz1) / 2);
  for (let x = bx0 + 0.6; x < bx1; x += 0.9) box(0.12, 0.18, bz1 - bz0, '#5a4a3a', x, y0 + bh - 0.12, (bz0 + bz1) / 2);   // joists
  // boiler + washer + boxes
  cyl(0.38, 0.38, 1.6, '#c9ccd2', 1.7, y0 + 0.8, -12.4); cyl(0.05, 0.05, 1.0, '#b87333', 1.7, y0 + 2.0, -12.4, null, 8);
  box(0.65, 0.85, 0.65, '#efefea', -2.8, y0 + 0.43, -11.9); { const d = cyl(0.2, 0.2, 0.02, '#3a3d44', -2.8, y0 + 0.5, -11.57); d.rotation.x = Math.PI / 2; }
  for (const [x, z, s] of [[2.1, -14.0, 0.5], [2.2, -14.6, 0.4], [1.9, -14.5, 0.35], [-3.0, -13.0, 0.45]]) box(s, s * 0.8, s, '#b48a5a', x, y0 + s * 0.4, z);
  S.bulb = sph(0.05, '#efe6c8', -0.2, y0 + bh - 0.3, -12.6, null, 12); cyl(0.004, 0.004, 0.25, '#222', -0.2, y0 + bh - 0.14, -12.6, null, 6);
  // the hidden room: a plywood partition with a gap, a kid mattress, drawings, the photo wall
  box(2.2, bh, 0.06, '#9b7a52', -2.3, y0 + bh / 2, -14.2); box(1.0, bh, 0.06, '#9b7a52', 0.9, y0 + bh / 2, -14.2); box(1.2, 0.5, 0.06, '#9b7a52', -0.6, y0 + bh - 0.25, -14.2);
  box(1.3, 0.14, 0.75, '#e8e1d0', -2.2, y0 + 0.07, -15.6); { const p = sph(0.16, '#ffffff', -2.65, y0 + 0.18, -15.62); p.scale.set(1.2, 0.45, 1.8); }
  { const bb = box(1.2, 0.05, 0.6, '#e7a0c0', -2.1, y0 + 0.16, -15.55); }
  sph(0.05, '#efe7e2', -1.7, y0 + 0.2, -15.4, null, 12);
  for (const [z, y, seed] of [[-14.6, -1.3, 1], [-15.1, -1.15, 2], [-15.6, -1.4, 3]]) {
    const d = canvasTex(256, 200, (g, w, hh) => { g.fillStyle = '#fffdf6'; g.fillRect(0, 0, w, hh); g.lineWidth = 6; g.strokeStyle = '#222';
      const fig = (x, big, c) => { g.strokeStyle = c; g.beginPath(); g.arc(x, big ? 70 : 100, big ? 22 : 14, 0, 7); g.stroke(); g.beginPath(); g.moveTo(x, big ? 92 : 114); g.lineTo(x, 160); g.moveTo(x, 160); g.lineTo(x - 14, 190); g.moveTo(x, 160); g.lineTo(x + 14, 190); g.moveTo(x - 20, 125); g.lineTo(x + 20, 125); g.stroke(); };
      fig(80, true, '#1f3fb0'); fig(150, false, '#d14b8a');
      if (seed === 2) { g.fillStyle = '#c62828'; g.font = F(900, 30); g.fillText('ME + DADDY', 40, 30); } else if (seed === 3) { fig(215, true, '#222'); g.strokeStyle = '#c62828'; g.lineWidth = 8; for (let k = 0; k < 6; k++) { g.beginPath(); g.moveTo(195, 40 + k * 10); g.lineTo(240, 60 + k * 6); g.stroke(); } } else { g.fillStyle = '#f5d23a'; g.beginPath(); g.arc(220, 36, 24, 0, 7); g.fill(); } });
    texPlane(0.34, 0.27, d, bx0 + 0.01, y, z, null, false).rotation.y = Math.PI / 2;
  }
  // the photo wall (Lily everywhere; Mrs. Hale's face scratched out)
  const pw = canvasTex(1400, 820, (g, w, hh) => {
    g.fillStyle = '#7a705f'; g.fillRect(0, 0, w, hh);
    let s2 = 21; const r2 = () => (s2 = (s2 * 16807) % 2147483647) / 2147483647;
    const kinds = ['park', 'school', 'sleep', 'mom', 'park', 'sleep', 'mom', 'school', 'window', 'mom', 'sleep', 'park', 'window', 'school', 'mom', 'sleep', 'park', 'mom', 'window', 'sleep', 'school', 'mom', 'park', 'sleep'];
    let i = 0;
    for (let row = 0; row < 4; row++) for (let col = 0; col < 6; col++) {
      const kind = kinds[i++ % kinds.length], x = 40 + col * 225 + (r2() - 0.5) * 30, y = 30 + row * 196 + (r2() - 0.5) * 24, a = (r2() - 0.5) * 0.22;
      g.save(); g.translate(x + 90, y + 85); g.rotate(a); g.translate(-90, -85);
      g.fillStyle = '#fbfaf4'; g.fillRect(0, 0, 180, 170); g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(4, 168, 176, 6);
      const bg = { park: '#7fb6d9', school: '#d9c49a', sleep: '#2a3156', mom: '#b9a3c9', window: '#1b2440' }[kind];
      g.fillStyle = bg; g.fillRect(10, 10, 160, 125);
      if (kind === 'park') { g.fillStyle = '#5ba35b'; g.fillRect(10, 100, 160, 35); }
      if (kind === 'school') { g.fillStyle = '#b23a3a'; g.fillRect(110, 30, 50, 70); }
      const lily = (cx, cy, sc) => { g.fillStyle = '#8f86c9'; g.fillRect(cx - 12 * sc, cy, 24 * sc, 34 * sc); g.fillStyle = '#f0c4a4'; g.beginPath(); g.arc(cx, cy - 10 * sc, 12 * sc, 0, 7); g.fill(); g.fillStyle = '#6b4226'; g.beginPath(); g.arc(cx, cy - 25 * sc, 7 * sc, 0, 7); g.fill(); g.beginPath(); g.arc(cx, cy - 13 * sc, 12.5 * sc, Math.PI, 0); g.fill(); };
      if (kind === 'sleep') { g.fillStyle = '#5b5fb5'; g.fillRect(25, 80, 130, 45); g.fillStyle = '#f0c4a4'; g.beginPath(); g.arc(45, 82, 13, 0, 7); g.fill(); g.fillStyle = '#6b4226'; g.beginPath(); g.arc(40, 75, 12, Math.PI, 0); g.fill(); }
      else if (kind === 'window') { g.strokeStyle = '#c9ccd2'; g.lineWidth = 5; g.strokeRect(40, 25, 100, 90); g.beginPath(); g.moveTo(90, 25); g.lineTo(90, 115); g.stroke(); lily(90, 65, 1.1); }
      else if (kind === 'mom') { lily(60, 85, 1.0); g.fillStyle = '#b23a5a'; g.fillRect(105, 70, 40, 65); g.fillStyle = '#e8b896'; g.beginPath(); g.arc(125, 50, 17, 0, 7); g.fill();
        g.strokeStyle = '#111'; g.lineWidth = 4; for (let k = 0; k < 14; k++) { g.beginPath(); g.moveTo(106 + r2() * 10, 30 + r2() * 40); g.lineTo(134 + r2() * 12, 30 + r2() * 40); g.stroke(); } g.strokeStyle = '#c62828'; g.lineWidth = 3; for (let k = 0; k < 5; k++) { g.beginPath(); g.moveTo(104, 32 + k * 8); g.lineTo(146, 40 + k * 6); g.stroke(); } }
      else lily(kind === 'park' ? 70 : 60, 80, 1.15);
      g.fillStyle = '#555'; g.font = F(600, 18); g.fillText(['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'][Math.floor(r2() * 7)] + ' ' + (1 + Math.floor(r2() * 12)) + ':' + String(Math.floor(r2() * 60)).padStart(2, '0'), 14, 158);
      g.restore();
      g.fillStyle = '#c62828'; g.beginPath(); g.arc(x + 90, y + 6, 7, 0, 7); g.fill();
    }
    // red string between a few of the pins
    g.strokeStyle = 'rgba(198,40,40,0.8)'; g.lineWidth = 3; g.beginPath(); g.moveTo(130, 36); g.lineTo(580, 232); g.lineTo(1030, 40); g.lineTo(805, 620); g.lineTo(355, 430); g.stroke();
  });
  S.photoWall = texPlane(2.6, 1.52, pw, -1.6, y0 + 1.35, bz0 + 0.01, null, false);
  for (const z of [-12.0, -13.4]) { const p = cyl(0.04, 0.04, bx1 - bx0, '#8a8f98', (bx0 + bx1) / 2, y0 + bh - 0.25, z, null, 10); p.rotation.z = Math.PI / 2; }
  box(0.4, 1.6, 1.2, '#6d533b', bx1 - 0.25, y0 + 0.8, -12.0).scale.set(1, 1, 1);
  for (let i = 0; i < 6; i++) cyl(0.08, 0.08, 0.16, ['#c62828', '#2f5d9a', '#e9e6dc'][i % 3], bx1 - 0.25, y0 + 0.5 + (i % 2) * 0.55, -12.4 + Math.floor(i / 2) * 0.35, null, 12);
  S.basementLights = [];
}

export function buildSet() { buildBedroom(); buildHouse(); buildOutside(); buildBasement(); }
