// THE SITTER — Episode 1: "The Man in the Closet". POV babysitter at 1408 Maple Lane on a stormy night.
import { THREE, scene, camera, renderer, setFocal, projectLens, renderFrame, lens, D2R, sineIO, sineIn, easeOut, seg, lerp, box, sph, glowSprite, canvasTex, F, rr, noOutline, add } from './core.js';
import { buildSet, drawRain, EYE, BED, HOUSE, FRONT, GLASSD, BASE, FRIDGE, LAND, BY, S } from './set.js';
import { makeHand, poseHand, makeArm, placeArm, basisQuat, makeMaya, poseMaya, makeSam, poseSam } from './chars.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
await Promise.all([500, 600, 700, 800, 900].map(w => document.fonts.load(`${w} 40px Rubik`)));
const DLG = await (await fetch('out/dialogue.json')).json();
buildSet();
scene.background = new THREE.Color('#0d1322');
camera.far = 60; camera.updateProjectionMatrix();
const amb = new THREE.AmbientLight('#5a6aa8', 1.3); scene.add(amb);
const FREEZE = 112.0, DUR = 122;
const T = { OPEN: 5.25, CUT_K: 9.0, PHONE: 15.6, MOTION: 16.0, UP: 21.6, DOOR: 25.4, PORCH: 27.4, STORY: 33.0, IN: 38.6, LILY: 45.0, FLICK: 46.0, POWER: 53.0, CREAK: 55.0,
  TY: 62.0, DOWN: 66.6, TOP: 68.6, DM: 70.0, DESC: 75.6, REVEAL: 80.6, BANG: 88.0, HOOD: 89.2, PHOTO: 90.5, LWALK: 95.0, CALL: 99.4, LIGHTS: 99.8, LOCK: 106.6, SLAP: 109.2 };
const LIGHTNING = [2.3, 25.9, 46.3, 53.0, 88.0, 104.2];

// ---------------- cast
const lily = makeMaya({ scale: 0.62, headScale: 1.38, hood: '#ff9fc0', hoodDark: '#f08aae', legs: '#ff9fc0', skin: '#f0c4a4', hair: '#6b4226', bun: true, feet: '#ffffff', wet: false, blush: '#ff8aa8', lashes: true, seed: 5 });
lily.knife.visible = false;
const tyler = makeSam({ jacket: '#c0392b', jacketD: '#9e2b20', jeans: '#2f3f5c', skin: '#e2ae8b', hair: '#5a3a22', shoe: '#f2f2ee', cap: '#1f3460', capBrim: '#1f3460', stubble: false, seed: 3 });
const man = makeSam({ jacket: '#2b3a35', jacketD: '#1f2b27', jeans: '#23262e', skin: '#d8a27d', hair: '#3a2a20', shoe: '#2a2a2a', hood: '#2b3a35', hoodD: '#1f2b27', seed: 8 });
const handR = makeHand(1), handL = makeHand(-1), armR = makeArm(), armL = makeArm();
[armR, armL].forEach(a => { a.sleeve.material = a.sleeve.material.clone(); a.sleeve.material.color.set('#2f7f7a'); a.upper.material = a.sleeve.material; a.fore.material = a.sleeve.material; a.elbow.material = a.sleeve.material; });
// Tyler's phone light + the man's photo (him holding baby Lily)
tyler.phoneGlow.material.color.set('#ffffff');
const tyLight = new THREE.SpotLight('#f4f6ff', 0, 9, 0.5, 0.5, 1.2); scene.add(tyLight); scene.add(tyLight.target);
const tyGlow = glowSprite('#ffffff', 0.35); tyGlow.material.opacity = 0;
const photoTex = canvasTex(300, 360, (g, w, h) => { g.fillStyle = '#fbfaf4'; g.fillRect(0, 0, w, h); g.fillStyle = '#cfe0ea'; g.fillRect(16, 16, w - 32, h - 90);
  g.fillStyle = '#f2f2f2'; g.fillRect(16, 200, w - 32, 70); g.fillStyle = '#d8a27d'; g.beginPath(); g.arc(150, 110, 44, 0, 7); g.fill(); g.fillStyle = '#3a2a20'; g.beginPath(); g.arc(150, 92, 46, Math.PI, 0); g.fill();
  g.fillStyle = '#2b3a35'; g.fillRect(90, 152, 120, 120); g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(150, 200, 46, 30, 0, 0, 7); g.fill(); g.fillStyle = '#f0c4a4'; g.beginPath(); g.arc(128, 194, 18, 0, 7); g.fill();
  g.fillStyle = '#5a4a3a'; g.font = F(700, 26); g.textAlign = 'center'; g.fillText('Lily — day 1 ♡', w / 2, h - 30); });
const photoMesh = add(new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.36), noOutline(new THREE.MeshBasicMaterial({ map: photoTex })))); photoMesh.rotation.y = -Math.PI / 2; photoMesh.visible = false;

// ---------------- POV phone: doorbell feed / lock screen, flashlight on the back
const phone = new THREE.Group(); scene.add(phone);
box(0.074, 0.152, 0.009, '#1b1d23', 0, 0, 0, phone);
const phoneCanvas = canvasTex(360, 740, () => {});
const bellRT = new THREE.WebGLRenderTarget(360, 640);
const bellCam = new THREE.PerspectiveCamera(92, 360 / 640, 0.05, 40); bellCam.position.set(HOUSE.x0 - 0.2, 2.15, -0.35); bellCam.lookAt(HOUSE.x0 - 1.4, 1.0, -1.3);
const phoneMat = new THREE.ShaderMaterial({
  uniforms: { feed: { value: bellRT.texture }, ui: { value: phoneCanvas }, mode: { value: 0 }, time: { value: 0 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `uniform sampler2D feed, ui; uniform float mode, time; varying vec2 vUv;
    float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233)) + time * 31.0) * 43758.5453); }
    void main(){ vec4 u = texture2D(ui, vUv); vec3 c = u.rgb;
      if (mode > 0.5) { vec2 fv = (vUv - vec2(0.5, 0.56)) / vec2(1.0, 0.72); float r = length(fv); vec2 q = fv * (1.0 + 0.28 * r * r) + 0.5;
        if (q.x > 0.0 && q.x < 1.0 && q.y > 0.0 && q.y < 1.0 && abs(vUv.y - 0.56) < 0.36) { vec3 f = texture2D(feed, q).rgb; float y = dot(f, vec3(0.3, 0.59, 0.11));
          f = mix(vec3(y), f, 0.45) * vec3(0.85, 1.0, 0.95) * 1.25; f += (h(floor(vUv * vec2(180.0, 370.0))) - 0.5) * 0.12; c = mix(f, u.rgb, u.a); } }
      gl_FragColor = vec4(c, 1.0); }` });
phoneMat.userData.outlineParameters = { visible: false };
const phoneScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.067, 0.144), phoneMat); phoneScreen.position.z = 0.0052; phone.add(phoneScreen);
const flash = new THREE.SpotLight('#f4f6ff', 0, 12, 0.6, 0.75, 1.15); scene.add(flash); scene.add(flash.target);
function beamMesh(len, rad) { const g = new THREE.ConeGeometry(rad, len, 32, 1, true); g.translate(0, -len / 2, 0); g.rotateX(-Math.PI / 2);
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { op: { value: 0 }, len: { value: len } },
    vertexShader: 'varying vec3 vP; varying vec3 vN; varying vec3 vV; void main(){ vP=position; vec4 mv=modelViewMatrix*vec4(position,1.); vN=normalize(normalMatrix*normal); vV=normalize(-mv.xyz); gl_Position=projectionMatrix*mv; }',
    fragmentShader: 'uniform float op; uniform float len; varying vec3 vP; varying vec3 vN; varying vec3 vV; void main(){ float d=clamp(-vP.z/len,0.,1.); float rim=pow(abs(dot(vN,vV)),1.5); gl_FragColor=vec4(vec3(0.85,0.9,1.0)*op*rim*(1.-d)*(1.-d)*smoothstep(0.,0.06,d),1.); }' });
  const mesh = new THREE.Mesh(g, noOutline(m)); mesh.frustumCulled = false; scene.add(mesh); return mesh; }
const flashRay = new THREE.Raycaster(); flashRay.camera = camera;
const flashBeam = beamMesh(4.5, 1.5), tyBeam = beamMesh(4.0, 1.25);
const dust = (() => { let sd = 11; const rand = () => (sd = (sd * 16807) % 2147483647) / 2147483647; const n = 140, pos = new Float32Array(n * 3); for (let i = 0; i < n; i++) { pos[i * 3] = rand() * 2 - 1; pos[i * 3 + 1] = rand() * 2 - 1; pos[i * 3 + 2] = rand() * 2 - 1; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const p = new THREE.Points(g, noOutline(new THREE.PointsMaterial({ color: '#ffffff', size: 0.0045, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }))); p.frustumCulled = false; scene.add(p); p.userData.base = pos.slice(); return p; })();
function aimBeam(b, from, to, op) { b.visible = op > 0.001; if (!b.visible) return; b.position.copy(from); b.lookAt(to); b.material.uniforms.op.value = op; }
const flashGlow = glowSprite('#ffffff', 0.12, phone); flashGlow.position.set(-0.022, 0.06, -0.01); flashGlow.material.opacity = 0;
let phoneUi = '';
function drawPhoneUi(kind) {
  if (kind === phoneUi) return; phoneUi = kind;
  const g = phoneCanvas.userData.canvas.getContext('2d'), w = 360, h = 740;
  g.clearRect(0, 0, w, h);
  if (kind === 'bell') {
    g.fillStyle = 'rgba(0,0,0,0)'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#0d0f14'; g.fillRect(0, 0, w, 66); g.fillRect(0, h - 66, w, 66);
    g.fillStyle = '#fff'; g.font = F(700, 24); g.textAlign = 'left'; g.fillText('Front Door', 22, 44); g.fillStyle = '#ff3b30'; g.beginPath(); g.arc(w - 82, 36, 8, 0, 7); g.fill(); g.fillStyle = '#fff'; g.font = F(800, 22); g.fillText('LIVE', w - 66, 44);
    g.font = F(600, 20); g.fillStyle = '#c9ccd2'; g.fillText('11:52 PM  •  Motion detected', 22, h - 26);
  } else {
    const bg = g.createLinearGradient(0, 0, 0, h); bg.addColorStop(0, '#2b3d6b'); bg.addColorStop(1, '#101626'); g.fillStyle = bg; g.fillRect(0, 0, w, h);
    g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = F(300, 96); g.fillText(kind === 'late' ? '12:09' : '11:58', w / 2, 200); g.font = F(500, 24); g.fillText('Saturday, December 19', w / 2, 240);
    g.fillStyle = 'rgba(255,255,255,0.15)'; rr(g, 22, 300, w - 44, 110, 20); g.fill(); g.fillStyle = '#fff'; g.textAlign = 'left'; g.font = F(700, 22); g.fillText('Mrs. Hale', 42, 340); g.font = F(500, 20); g.fillText(kind === 'late' ? 'Do NOT let anyone go in the…' : 'Leaving the restaurant now 🙂', 42, 376);
  }
  phoneCanvas.needsUpdate = true;
}

// ============================================================ helpers
const wrapA = a => Math.atan2(Math.sin(a), Math.cos(a));
const yawTo = (from, to) => Math.atan2(to.x - from.x, to.z - from.z);
const camYawTo = (from, to) => Math.atan2(-(to.x - from.x), -(to.z - from.z)) / D2R;
const camPitchTo = (from, to) => Math.atan2(to.y - from.y, Math.hypot(to.x - from.x, to.z - from.z)) / D2R;
const unwrapNear = (a, ref) => a + 360 * Math.round((ref - a) / 360);
const mouthOf = (spk, t) => { const a = DLG.mouth[spk]; return (a && a[Math.floor(t * 30)]) || 0; };
const loc = (root, yaw, x, y, z) => root.clone().add(V(Math.cos(yaw) * x + Math.sin(yaw) * z, y, -Math.sin(yaw) * x + Math.cos(yaw) * z));
const camLocal = (x, y, z) => V(x, y, z).applyMatrix4(camera.matrixWorld);
const camDir = (x, y, z) => V(x, y, z).transformDirection(camera.matrixWorld);
const noise = (t, s) => Math.sin(t * 7.3 + s) * 0.5 + Math.sin(t * 13.1 + s * 2) * 0.3 + Math.sin(t * 23.7 + s * 3) * 0.2;
function gait(t, root, yaw, speed, phase0 = 0, scale = 1) {
  const ph = phase0 + t * (speed > 1.5 ? 2.7 : 1.8) * Math.PI * 2;
  const fwd = V(Math.sin(yaw), 0, Math.cos(yaw)), rt = V(Math.cos(yaw), 0, -Math.sin(yaw)), stride = Math.min(0.42, 0.18 * speed) * scale;
  const off = s => ph + (s > 0 ? Math.PI : 0);
  const foot = s => root.clone().add(rt.clone().multiplyScalar(s * 0.1 * scale)).add(fwd.clone().multiplyScalar(stride * Math.sin(off(s)))).add(V(0, Math.max(0, Math.cos(off(s))) * 0.13 * Math.min(1, speed) * scale, 0));
  const hand = s => root.clone().add(rt.clone().multiplyScalar(s * 0.26 * scale)).add(fwd.clone().multiplyScalar(-stride * 0.8 * Math.sin(off(s)) + 0.05)).add(V(0, 0.95 * scale, 0));
  return { footL: foot(-1), footR: foot(1), handL: hand(-1), handR: hand(1), bob: 0.03 * Math.abs(Math.sin(ph)) * scale };
}
const headLook = (root, yaw, lean, headH, pt) => {
  const dir = V(pt.x - root.x, pt.y - headH, pt.z - root.z);
  return { headYaw: Math.max(-1.3, Math.min(1.3, wrapA(Math.atan2(dir.x, dir.z) - yaw))), headPitch: Math.max(-0.75, Math.min(0.75, -Math.atan2(dir.y, Math.hypot(dir.x, dir.z)) - lean)) };
};
// keyframes: [[t, value], ...] → eased (sine in/out) between keys; values are V3 or numbers
const track = (t, keys) => {
  const cl = v => (typeof v === 'number' ? v : v.clone());
  if (t <= keys[0][0]) return cl(keys[0][1]);
  for (let i = 1; i < keys.length; i++) if (t <= keys[i][0]) { const k = sineIO(seg(t, keys[i - 1][0], keys[i][0])), a = keys[i - 1][1], b = keys[i][1]; return typeof a === 'number' ? lerp(a, b, k) : a.clone().lerp(b, k); }
  return cl(keys[keys.length - 1][1]);
};
function setVis(ch, v) { ch.root.visible = v; if (ch.shadow) ch.shadow.visible = v; [...ch.hands, ...(ch.feet || ch.boots || ch.shoes), ch.armL.a, ch.armL.j, ch.armL.b, ch.armR.a, ch.armR.j, ch.armR.b, ch.legL.a, ch.legL.j, ch.legL.b, ch.legR.a, ch.legR.j, ch.legR.b].forEach(m => m.visible = v); }
const headOf = ch => ch.head.getWorldPosition(V(0, 0, 0));
const flick = (t, a, b, rate = 17) => t > a && t < b && Math.sin(t * rate) * Math.sin(t * rate * 2.3) > 0.1;

// ============================================================ places
const LH = V(21.0, 0.95, -2.9), HNG = V(19.19, 1.6, -4.1), PUD = V(19.2, 0.3, -4.0);
const NOTE = V(FRIDGE.x - 0.3, 1.3, FRIDGE.z + 0.36);
const SEAT = V(0.95, 0, -2.95);
const PORCH = V(-5.95, 0, -1.05), NUM = S.houseNum.position.clone();
const BOLT = () => S.boltRod.getWorldPosition(V(0, 0, 0));
const GL = V(5.0, 1.45, -3.75), MANP = V(5.5, 0, -3.8);
const LATCH = S.latch.position.clone();

// ============================================================ CAMERA (shot list)
function shotCam(t) {
  if (t < T.CUT_K) {         // 1–2: Lily's room → the closet
    return { eye: track(t, [[0, V(20.45, 1.08, -1.75)], [3.9, V(20.4, 1.1, -1.85)], [4.9, V(19.5, 1.56, -2.62)], [9, V(19.45, 1.56, -2.7)]]),
      tgt: track(t, [[0, LH], [3.3, LH], [3.9, V(19.2, 1.3, -3.8)], [4.9, V(19.2, 1.08, -3.75)], [5.9, HNG], [7.0, HNG], [7.7, PUD], [8.0, PUD], [8.7, LH]]),
      f: track(t, [[0, 680], [3.3, 780], [3.9, 560], [5.9, 600], [7.0, 950], [7.7, 820], [8.0, 820], [8.7, 600]]) };
  }
  const TYH = headOf(tyler);
  if (t < T.PHONE) {         // 3: the fridge note → Tyler on the couch
    return { eye: track(t, [[9.0, V(-3.0, EYE, -6.05)], [10.8, V(-3.0, EYE, -6.1)], [13.0, V(-2.0, EYE, -5.0)], [15.6, V(-1.9, EYE, -4.9)]]),
      tgt: t < 10.6 ? NOTE : track(t, [[10.6, NOTE], [11.4, TYH]]).lerp(TYH, sineIO(seg(t, 11.4, 11.8))),
      f: track(t, [[9.0, 1250], [10.6, 1350], [11.4, 560], [15.6, 620]]) };
  }
  if (t < T.UP) {            // 4: doorbell feed on the phone
    const eye = V(-1.9, EYE, -4.9), d = TYH.clone().sub(eye); d.y = 0; d.normalize();
    const PH = eye.clone().add(d).add(V(0, -0.3, 0));
    return { eye, tgt: track(t, [[15.6, TYH], [16.1, PH], [18.6, PH], [19.3, TYH]]).lerp(TYH, t > 19.3 ? 1 : 0), f: track(t, [[15.6, 600], [16.1, 640], [18.6, 640], [19.3, 580]]) };
  }
  if (t < T.PORCH) {         // 5: Tyler opens the front door
    const door = V(-5.6, 1.3, -1.0);
    return { eye: track(t, [[21.5, V(-1.9, EYE, -4.9)], [23.0, V(-2.4, EYE, -3.6)], [25.4, V(-3.2, EYE, -2.4)], [27.4, V(-3.35, EYE, -2.3)]]),
      tgt: TYH.clone().lerp(door, sineIO(seg(t, 25.0, 25.6))), f: track(t, [[21.5, 580], [25.4, 560]]) };
  }
  if (t < T.STORY) {         // 6: the empty porch, boot prints round the corner
    return { eye: track(t, [[27.4, V(-4.75, EYE, -1.0)], [33, V(-4.95, EYE, -1.08)]]),
      tgt: track(t, [[27.4, V(-7.4, 1.25, -1.0)], [28.6, V(-7.4, 1.25, -1.2)], [29.5, V(-5.8, 0.0, -1.7)], [31.5, V(-7.0, 0.15, -3.4)], [33, V(-7.1, 0.2, -3.5)]]),
      f: track(t, [[27.4, 560], [28.6, 560], [29.5, 760], [31.5, 700]]) };
  }
  if (t < T.IN) {            // 7: Tyler films his story; the house number in frame
    return { eye: track(t, [[33, V(-7.2, EYE, -1.5)], [38.6, V(-7.1, EYE, -1.45)]]),
      tgt: track(t, [[33, TYH], [34.3, TYH], [34.9, NUM], [36.0, NUM], [36.6, TYH]]).lerp(TYH, t < 34.3 || t > 36.6 ? 1 : 0), f: track(t, [[33, 600], [34.3, 640], [34.9, 1100], [36.0, 1150], [36.6, 640]]) };
  }
  if (t < T.LILY) {          // 8: back inside, Mrs. Hale's text → the stairs
    const eye = V(-3.4, EYE, -2.0), PH = eye.clone().add(V(0.55, -0.32, -0.83));
    return { eye, tgt: track(t, [[38.6, PH], [43.4, PH], [44.4, V(4.4, 3.4, -7.4)]]), f: track(t, [[38.6, 640], [43.4, 640], [44.4, 600]]) };
  }
  const LYH = headOf(lily);
  if (t < T.POWER - 0.4) {   // 9: Lily at the top of the stairs
    return { eye: V(0.6, EYE, -5.0), tgt: LYH, f: track(t, [[45, 950], [52.4, 1250]]) };
  }
  if (t < T.TY) {            // 10: power cut, the basement door creaks open — bolt on the OUTSIDE
    return { eye: track(t, [[52.6, V(0.6, EYE, -5.0)], [56, V(0.2, EYE, -6.0)], [58, V(0.0, EYE, -6.6)], [62, V(-0.05, EYE, -6.7)]]),
      tgt: track(t, [[52.6, LYH], [53.3, LYH], [54.5, V(2.6, 1.8, -6.6)], [55.1, V(2.6, 1.7, -6.8)], [55.5, V(-0.6, 1.1, -8.0)], [57.2, V(-0.6, 1.2, -8.0)], [58.2, BOLT()], [60.4, BOLT()], [61.6, V(-0.6, 0.9, -8.6)]]),
      f: track(t, [[52.6, 1250], [53.3, 640], [55.5, 650], [57.2, 720], [58.2, 1350], [60.4, 1400], [61.6, 680]]) };
  }
  if (t < T.TOP) {           // 11: Tyler goes down
    return { eye: track(t, [[62, V(-0.05, EYE, -6.7)], [68.6, V(-0.25, EYE, -7.2)]]), tgt: TYH.clone().add(V(0, -0.1, 0)), f: track(t, [[62, 640], [66, 600]]) };
  }
  if (t < T.DESC) {          // 12: top of the basement stairs, his light bobbing below
    return { eye: V(-0.6, EYE, -8.35), tgt: track(t, [[68.6, V(-0.6, BY + 0.9, -11.5)], [72.0, V(-0.6, BY + 0.6, -12.0)], [75.6, V(-0.55, BY + 0.8, -12.3)]]), f: track(t, [[68.6, 640], [75.6, 760]]) };
  }
  if (t < T.BANG) {          // 13: down the stairs into the hidden room — the photo wall
    const bob = t < 79.2 ? 0.035 * Math.abs(Math.sin((t - 75.6) * 2.6 * Math.PI)) : 0;
    const eye = track(t, [[75.6, V(-0.6, EYE, -8.35)], [79.2, V(-0.6, BY + EYE, -11.7)], [80.6, V(-0.45, BY + EYE, -13.4)], [84, V(-0.6, BY + EYE, -13.75)], [88, V(-0.62, BY + EYE, -13.8)]]);
    eye.y -= bob;
    return { eye, tgt: track(t, [[75.6, V(-0.6, BY + 0.8, -12.3)], [79.2, V(-0.4, BY + 1.3, -14.2)], [80.6, V(-1.6, BY + 1.35, -16.4)], [82.6, V(-2.4, BY + 1.25, -16.4)], [84.0, V(-0.9, BY + 1.5, -16.4)], [85.5, TYH], [88, TYH]]).lerp(TYH, t > 85.5 ? 1 : 0),
      f: track(t, [[75.6, 600], [79.2, 560], [80.6, 600], [82.6, 640], [84.0, 900], [85.5, 600]]) };
  }
  const MH = headOf(man);
  if (t < T.LWALK) {         // 14: BANG — the man at the glass
    const PHO = V(5.06, 1.66, -3.72);
    return { eye: track(t, [[88, V(2.8, EYE, -2.95)], [95, V(3.2, EYE, -3.1)]]), tgt: track(t, [[88, GL], [89.0, MH], [90.4, MH], [91.0, PHO], [92.6, PHO], [93.4, MH]]).lerp(MH, (t > 89.0 && t < 90.4) || t > 93.4 ? 1 : 0),
      f: track(t, [[88, 600], [89.0, 900], [90.4, 950], [91.0, 1400], [92.6, 1450], [93.4, 900]]) };
  }
  const LYH2 = headOf(lily);
  if (t < T.CALL) {          // 15: Lily walks to the glass — "Daddy?"
    return { eye: V(2.9, EYE, -3.1), tgt: track(t, [[95, MH], [95.5, LYH2]]).lerp(LYH2, t > 95.5 ? 1 : 0).lerp(MH, sineIO(seg(t, 97.8, 98.8)) * 0.5), f: track(t, [[95, 700], [96, 620], [98.8, 640]]) };
  }
  if (t < T.LOCK) {          // 16: Mrs. Hale on speaker, headlights sweep the room
    const eye = V(2.9, EYE, -3.1), PH = eye.clone().add(V(0.9, -0.42, -0.1));
    return { eye, tgt: track(t, [[99.4, MH], [99.9, PH], [100.2, PH], [100.9, V(0.6, 1.4, 2.0)], [101.8, V(0.6, 1.4, 2.0)], [102.6, MH], [106.6, MH]]), f: track(t, [[99.4, 640], [100.2, 620], [100.9, 560], [102.6, 640]]) };
  }
  // 17: Tyler reaches for the latch — slap — hold it shut — pull back wide for the freeze
  return { eye: track(t, [[106.6, V(2.9, EYE, -3.1)], [109.0, V(3.75, EYE, -2.55)], [112, V(3.2, EYE, -2.15)]]),
    tgt: track(t, [[106.6, TYH], [108.8, TYH], [109.1, LATCH], [110.6, LATCH], [111.6, V(4.7, 1.05, -3.4)]]).lerp(TYH, t < 108.8 ? 1 : 0),
    f: track(t, [[106.6, 600], [108.8, 600], [109.1, 1100], [110.6, 1150], [111.6, 520]]) };
}
let lastYaw = 0;
function camAt(tReal) {
  const t = Math.min(tReal, FREEZE);
  const sc = shotCam(t);
  let yaw = unwrapNear(camYawTo(sc.eye, sc.tgt), lastYaw); lastYaw = yaw;
  let pitch = camPitchTo(sc.eye, sc.tgt);
  const jit = t > T.POWER ? 0.8 : 0.45;
  const c = { x: sc.eye.x, y: sc.eye.y, z: sc.eye.z, yaw: yaw + noise(t, 1) * jit, pitch: pitch + noise(t, 2) * jit * 0.8, roll: 0, f: sc.f };
  for (const [t0, a] of [[T.OPEN, 0.5], [T.DOOR + 0.1, 0.9], [T.POWER, 1.0], [T.CREAK, 0.5], [T.BANG, 2.2], [T.BANG + 0.45, 1.2], [T.SLAP, 1.8]]) {
    if (t > t0 && t < t0 + 0.45) { const d = t - t0; c.yaw += a * Math.exp(-d * 11) * Math.sin(d * 55); c.pitch += a * 0.7 * Math.exp(-d * 11) * Math.cos(d * 47); }
  }
  if (tReal > FREEZE) c.f *= 1 + 0.012 * Math.pow(Math.max(0, Math.sin((tReal - FREEZE) * Math.PI * 2 * 1.05)), 8);
  return c;
}

// ============================================================ LILY
function lilyAt(t) {
  const k = lily.k, mouth = Math.min(1, mouthOf('lily', t) * 1.2), POVc = camera.position.clone();
  const scared = { eyes: 1.15, worry: 0.9, mouthBase: 0.06 }, calm = { eyes: 0.95, worry: 0.2, mouthBase: 0.04 }, blank = { eyes: 1.05, worry: 0.0, mouthBase: 0.02, pupil: 0.8 };
  let p;
  const vis = t < T.CUT_K || (t > T.LILY && t < T.POWER + 1.0) || t > T.LWALK; setVis(lily, vis); lily.bunnyHeld = false;
  if (!vis) return;
  if (t < T.CUT_K) {        // sitting up in bed, blanket over the legs, pointing at the closet
    const root = V(21.0, 0.5, -3.05), yaw = -0.3;
    const pt = sineIO(seg(t, 1.9, 2.6)) * (1 - sineIO(seg(t, 4.4, 5.0)));
    p = { x: root.x, y: root.y, z: root.z, yaw, hipY: 0.06, lean: -0.05, footL: loc(root, yaw, -0.07, 0.03, 0.58), footR: loc(root, yaw, 0.07, 0.03, 0.58),
      handL: loc(root, yaw, -0.13, 0.32, 0.18), handR: loc(root, yaw, 0.12, 0.3, 0.16).lerp(loc(root, yaw, 0.2, 0.55, 0.3).lerp(V(19.6, 1.2, -3.8), 0.18), pt), expr: t < 6 ? scared : calm, shadow: false };
    if (pt > 0.2) p.handRdir = V(19.4, 1.0, -3.8).sub(p.handR).normalize();
    Object.assign(p, headLook(root, yaw, p.lean, root.y + 0.62, t > 1.8 && t < 5.2 ? V(19.2, 1.1, -3.9) : POVc));
  } else if (t < T.POWER + 1.0) {   // standing on the landing, bunny in hand, too calm
    const root = LAND.clone().add(V(-0.05, 0, 0.08)), yaw = yawTo(root, POVc);
    p = { x: root.x, y: root.y, z: root.z, yaw, hipY: 0.58, lean: 0.02, footL: loc(root, yaw, -0.07, 0, 0), footR: loc(root, yaw, 0.07, 0, 0.02),
      handL: loc(root, yaw, -0.13, 0.35, 0.05), handR: loc(root, yaw, 0.11, 0.38, 0.12), expr: blank };
    Object.assign(p, headLook(root, yaw, 0, root.y + 0.98, POVc));
  } else {                  // walks to the glass, then backs up beside us, holding our sleeve
    const A = V(1.6, 0, -5.6), B = V(4.05, 0, -3.0), C = V(3.95, 0, -2.68);
    let root, yaw, gt = null;
    if (t < 96.8) { const kk = seg(t, 95.0, 96.8); root = A.clone().lerp(B, kk); yaw = yawTo(A, B); gt = gait(t, root, yaw, 1.3, 0, k); }
    else if (t < 107.2) { root = B.clone(); yaw = yawTo(B, MANP); }
    else if (t < 108.4) { const kk = seg(t, 107.2, 108.4); root = B.clone().lerp(C, kk); yaw = yawTo(B, MANP); gt = gait(t, root, yaw, 0.8, 0, k); }
    else { root = C.clone(); yaw = yawTo(C, MANP); }
    p = { x: root.x, y: 0, z: root.z, yaw, hipY: 0.58 - (gt ? gt.bob : 0), lean: 0.03, footL: gt ? gt.footL : loc(root, yaw, -0.07, 0, 0), footR: gt ? gt.footR : loc(root, yaw, 0.07, 0, 0.02),
      handL: gt ? gt.handL.clone().setY(0.36) : loc(root, yaw, -0.13, 0.36, 0.05), handR: gt ? gt.handR.clone().setY(0.36) : loc(root, yaw, 0.12, 0.36, 0.06), expr: t > 99 ? scared : blank };
    if (t > 96.2 && t < 99) p.handR = loc(root, yaw, 0.1, 0.62, 0.26);                // reaching toward the glass
    if (t > 109.6) p.handL = POVc.clone().add(camDir(-0.16, -0.55, -0.22));            // holding our sleeve
    Object.assign(p, headLook(root, yaw, 0, 0.98, t > 109.6 ? MANP.clone().setY(1.6) : MANP.clone().setY(1.6)));
  }
  poseMaya(lily, p, t, mouth);
  if (t < T.CUT_K) [lily.legL.a, lily.legL.j, lily.legL.b, lily.legR.a, lily.legR.j, lily.legR.b, ...lily.feet].forEach(m => m.visible = false);
}

// ============================================================ TYLER
function tylerAt(t) {
  const mouth = Math.min(1, mouthOf('tyler', t) * 1.15), POVc = camera.position.clone();
  const chill = { eyes: 0.85, worry: -0.3, mouthBase: 0.08, smirk: 0 }, alert = { eyes: 1.15, worry: 0.6, mouthBase: 0.1 }, scared = { eyes: 1.3, worry: 1.3, mouthBase: 0.25 };
  const vis = t > T.CUT_K && !(t > T.TOP + 1.8 && t < 80.0); setVis(tyler, vis);
  tyLight.intensity = 0; tyGlow.material.opacity = 0;
  if (!vis) return;
  let p, tgt = POVc, light = false;
  if (t < T.UP) {           // on the couch eating chips
    const root = SEAT.clone(), yaw = -Math.PI / 2 + 0.25;
    const eat = t < 12.6 ? Math.max(0, Math.sin((t - 9) * 2.4)) : 0;
    p = { x: root.x, z: root.z, yaw, hipY: 0.66, lean: -0.12, footL: loc(root, yaw, -0.12, 0, 0.5), footR: loc(root, yaw, 0.14, 0, 0.52),
      handL: loc(root, yaw, -0.2, 0.62, 0.3), handR: loc(root, yaw, 0.16, 0.66 + 0.45 * eat, 0.34 - 0.08 * eat), expr: t > 18 ? alert : chill };
    if (t > 16 && t < 19.2) tgt = V(-1.9, 1.3, -4.9).add(V(0.3, -0.3, 0.3));
  } else if (t < T.PORCH) { // up, walks to the front door, opens it
    const A = SEAT.clone(), D = V(-4.45, 0, -1.55);
    let root, yaw, gt = null;
    if (t < 22.6) { root = A.clone().add(V(-0.15 * seg(t, 21.6, 22.6), 0, 0)); yaw = -Math.PI / 2; p = { hipY: lerp(0.66, 1.0, sineIO(seg(t, 21.6, 22.4))), lean: lerp(0.3, 0.05, seg(t, 21.8, 22.5)) }; }
    else if (t < 25.0) { const kk = seg(t, 22.6, 25.0); root = A.clone().lerp(D, kk); yaw = yawTo(A, D); gt = gait(t, root, yaw, 1.3); p = { hipY: 1.0 - gt.bob, lean: 0.05 }; }
    else { root = D.clone(); yaw = yawTo(D, V(-5, 0, -1.2)); p = { hipY: 1.0, lean: 0.03 }; }
    p = { ...p, x: root.x, z: root.z, yaw, footL: gt ? gt.footL : loc(root, yaw, -0.12, 0, 0), footR: gt ? gt.footR : loc(root, yaw, 0.13, 0, 0.03),
      handL: gt ? gt.handL : loc(root, yaw, -0.25, 0.92, 0.1), handR: gt ? gt.handR : loc(root, yaw, 0.25, 0.92, 0.1), expr: t > 23.6 ? { ...chill, smirk: 0.7 } : chill };
    if (t > 24.9) p.handR = S.knob.getWorldPosition(V(0, 0, 0));
    tgt = t < 23.4 ? POVc : V(-5.5, 1.5, -1.2);
  } else if (t < T.IN) {    // on the porch: looks around, then films his story (selfie with the house number)
    const root = PORCH.clone(), yaw = t < T.STORY ? -Math.PI / 2 : Math.atan2(-7.2 - root.x, -1.5 - root.z) * 0 + Math.PI / 2 * -1;
    const yy = t < T.STORY ? -Math.PI / 2 + 0.6 * Math.sin(t * 0.8) : yawTo(root, V(-7.2, 0, -1.5));
    p = { x: root.x, z: root.z, yaw: yy, hipY: 1.0, lean: 0.03, footL: loc(root, yy, -0.12, 0, 0), footR: loc(root, yy, 0.13, 0, 0.03), handL: loc(root, yy, -0.25, 0.92, 0.1), handR: loc(root, yy, 0.25, 0.92, 0.1), expr: chill };
    if (t > T.STORY) { const up = sineIO(seg(t, T.STORY, T.STORY + 0.6)); p.handL = loc(root, yy, -0.2, 0.92, 0.1).lerp(loc(root, yy, -0.05, 1.62, 0.55), up); p.handLdir = V(0, 0.3, 1).applyAxisAngle(V(0, 1, 0), yy); p.phone = up > 0.5; p.expr = { ...chill, smirk: t > 36.4 ? 0.8 : 0.4 }; }
    tgt = t < T.STORY ? V(-7.0, 0.4, -3.4) : t < 36.4 ? p.handL : POVc;
  } else if (t < T.LILY) {  // back on the couch, on his phone
    const root = SEAT.clone(), yaw = -Math.PI / 2 + 0.25;
    p = { x: root.x, z: root.z, yaw, hipY: 0.66, lean: 0.1, footL: loc(root, yaw, -0.12, 0, 0.5), footR: loc(root, yaw, 0.14, 0, 0.52), handL: loc(root, yaw, -0.06, 0.85, 0.32), handR: loc(root, yaw, 0.1, 0.7, 0.3), phone: true, expr: chill };
    tgt = loc(root, yaw, -0.06, 0.8, 0.4);
  } else if (t < T.TOP + 1.8) {  // power cut → beside us with his phone light → down the stairs
    const A = V(-1.05, 0, -6.95), D0 = V(-0.6, 0, -7.75);
    let root, yaw, gt = null;
    if (t < T.TY - 0.4) { root = V(-1.4, 0, -6.1); yaw = yawTo(root, V(-0.6, 0, -8)); }
    else if (t < T.DOWN) { root = A.clone(); yaw = yawTo(A, POVc); if (t > 65.4) yaw = lerp(yaw, yawTo(A, D0) + Math.PI * 0, sineIO(seg(t, 65.4, 66.4))); }
    else if (t < 67.4) { const kk = seg(t, T.DOWN, 67.4); root = A.clone().lerp(D0, kk); yaw = yawTo(A, D0); gt = gait(t, root, yaw, 1.0); }
    else { const kk = seg(t, 67.4, 70.4); const z = lerp(-8.2, -11.0, kk); root = V(-0.6, -Math.max(0, (-8.15 - z)) * (2.6 / 3.24), z); yaw = Math.PI; gt = gait(t, root, yaw, 0.9); }
    p = { x: root.x, y: root.y, z: root.z, yaw, hipY: 1.0 - (gt ? gt.bob : 0), lean: 0.06, footL: gt ? gt.footL : loc(root, yaw, -0.12, 0, 0), footR: gt ? gt.footR : loc(root, yaw, 0.13, 0, 0.03),
      handL: loc(root, yaw, -0.22, 1.02, 0.32), handR: gt ? gt.handR : loc(root, yaw, 0.25, 0.92, 0.1), handLdir: V(Math.sin(yaw), -0.15, Math.cos(yaw)), expr: t > 63.6 && t < 65.6 ? { ...chill, smirk: 0.8 } : alert, phone: true };
    light = t > T.POWER + 1.2;
    tgt = t < T.TY - 0.4 ? V(-0.6, 1.2, -8) : t > 65.6 ? V(-0.6, -1, -11) : POVc;
  } else {                  // in the hidden room (80+) / back upstairs (88+)
    let root, yaw;
    if (t < T.BANG) { root = V(-0.05, BY, -15.15); yaw = t < 85.0 ? Math.PI + 0.3 : lerp(Math.PI + 0.3, yawTo(root, POVc), sineIO(seg(t, 85.0, 85.6))); light = true; tgt = t < 85.0 ? V(-1.3, BY + 1.3, -16.4) : POVc; }
    else if (t < 106.6) { root = V(2.2, 0, -4.15); yaw = yawTo(root, MANP); light = true; tgt = t > 100.3 && t < 101.8 ? V(0.6, 1.4, 2.0) : t > 104.5 ? POVc : headOf(man); }
    else { const kk = seg(t, 106.6, 108.2), A = V(2.2, 0, -4.15), B = V(4.42, 0, -3.95); root = A.clone().lerp(B, kk); yaw = t < 108.2 ? yawTo(A, B) : yawTo(B, LATCH.clone().setY(0)); light = true; tgt = t < 108.2 ? POVc : headOf(man); }
    const walking = t > 106.6 && t < 108.2, gt = walking ? gait(t, root, yaw, 1.3) : null;
    p = { x: root.x, y: root.y, z: root.z, yaw, hipY: 1.0 - (gt ? gt.bob : 0), lean: 0.05, footL: gt ? gt.footL : loc(root, yaw, -0.12, 0, 0), footR: gt ? gt.footR : loc(root, yaw, 0.13, 0, 0.03),
      handL: loc(root, yaw, -0.22, 1.05, 0.34), handR: gt ? gt.handR : loc(root, yaw, 0.25, 0.92, 0.1), handLdir: V(Math.sin(yaw), 0.05, Math.cos(yaw)), phone: true,
      expr: t < T.BANG ? scared : t > 106.6 ? alert : scared };
    if (t > 108.2) { const r = sineIO(seg(t, 108.2, 108.7)), slapped = sineIO(seg(t, T.SLAP, T.SLAP + 0.15)); p.handR = loc(root, yaw, 0.25, 0.92, 0.1).lerp(LATCH.clone().add(V(-0.06, 0, 0.05)), r * (1 - slapped)).add(V(-0.15, -0.25, 0.1).multiplyScalar(slapped)); }
  }
  Object.assign(p, headLook(V(p.x, p.y || 0, p.z), p.yaw, p.lean, (p.y || 0) + p.hipY + 0.78, tgt));
  poseSam(tyler, p, t, mouth);
  tyler.phoneGlow.material.color.set(light ? '#ffffff' : '#9fc4ff');
  if (light) { tyler.phone.updateMatrixWorld(); const o = tyler.phone.localToWorld(V(0, 0.03, -0.12)); const fwd = V(Math.sin(p.yaw), -0.25, Math.cos(p.yaw)).normalize();
    tyLight.position.copy(o); tyLight.target.position.copy(o.clone().add(fwd.multiplyScalar(3))); tyLight.intensity = 9; tyGlow.position.copy(o); tyGlow.material.opacity = 0.9; }
}

// ============================================================ THE MAN
function manAt(t) {
  const mouth = Math.min(1, mouthOf('man', t) * 1.2);
  const atBell = t > 14.5 && t < 25.0, atGlass = t > T.BANG - 0.2;
  setVis(man, atBell || atGlass);
  if (!(atBell || atGlass)) return;
  let p;
  if (atBell) {               // on the porch, hood up, head down, not ringing; then slips round the side
    const A = V(-5.75, 0, -1.25), B = V(-7.2, 0, -4.6);
    let root = A.clone(), yaw = Math.PI / 2, gt = null;
    if (t > 21.0) { const kk = seg(t, 21.0, 24.5); root = A.clone().lerp(B, kk); yaw = yawTo(A, B); gt = gait(t, root, yaw, 1.2); }
    p = { x: root.x, z: root.z, yaw, hipY: 1.0 - (gt ? gt.bob : 0), lean: 0.08, footL: gt ? gt.footL : loc(root, yaw, -0.12, 0, 0), footR: gt ? gt.footR : loc(root, yaw, 0.13, 0, 0.03),
      handL: gt ? gt.handL : loc(root, yaw, -0.25, 0.88, 0.05), handR: gt ? gt.handR : loc(root, yaw, 0.25, 0.88, 0.05), headPitch: 0.35, headYaw: 0, hood: true, expr: { eyes: 0.8, worry: 0.4 } };
  } else {                    // at the back glass: palms slam, hood down, the photo, pleading
    const root = MANP.clone(), yaw = -Math.PI / 2;
    const slam = sineIO(seg(t, T.BANG - 0.15, T.BANG)), bob = Math.sin(t * 3.1) * 0.01;
    const palmL = V(5.04, 1.5, -4.08), palmR = V(5.04, 1.52, -3.5);
    p = { x: root.x, z: root.z, yaw, hipY: 1.0, lean: 0.12, footL: loc(root, yaw, -0.12, 0, 0), footR: loc(root, yaw, 0.13, 0, 0.03),
      handL: loc(root, yaw, -0.25, 0.9, 0.05).lerp(palmL, slam), handR: loc(root, yaw, 0.25, 0.9, 0.05).lerp(palmR, slam), handLdir: V(0, 1, 0), handRdir: V(0, 1, 0),
      hood: t < T.HOOD + 0.25, expr: { eyes: 1.2, worry: 1.4, mouthBase: 0.15 } };
    p.palmR = V(1, 0, 0);
    if (t > T.HOOD - 0.3 && t < T.HOOD + 0.5) { const k = Math.sin(seg(t, T.HOOD - 0.3, T.HOOD + 0.5) * Math.PI); p.handR = p.handR.clone().lerp(V(5.62, 1.95, -3.8), k); }
    if (t > T.PHOTO - 0.4 && t < 93.4) { const k = sineIO(seg(t, T.PHOTO - 0.4, T.PHOTO)) * (1 - sineIO(seg(t, 93.0, 93.4))); p.handR = p.handR.clone().lerp(V(5.14, 1.5, -3.72), k); p.handRdir = p.handRdir.clone().lerp(V(-1, 0.25, 0), k).normalize(); p.photo = k > 0.3; }
    if (t > 100.0) { p.handL = p.handL.clone().add(V(0, bob, 0)); }
    Object.assign(p, headLook(root, yaw, p.lean, 1.78, camera.position));
  }
  const ph = p.photo; p.photo = false;
  poseSam(man, p, t, mouth);
  if (man.hoodG) man.hoodG.userData.shadow.visible = p.hood;
  photoMesh.visible = !!ph; if (ph) { photoMesh.position.set(5.06, 1.66, -3.72); }
}

// ============================================================ POV hands + phone
function applyHand(h, s) { h.g.visible = s.vis; if (s.vis) { h.g.position.copy(s.pos); h.g.quaternion.copy(basisQuat(s.fd, s.pn)); poseHand(h, s.pose); h.g.updateMatrixWorld(); } }
function handsAt(t) {
  const R = { pos: V(0, 0, 0), fd: V(0, 0, -1), pn: V(0, -1, 0), pose: 'rest', vis: false };
  const L = { pos: V(0, 0, 0), fd: V(0, 0, -1), pn: V(0, -1, 0), pose: 'rest', vis: false };
  let ph = null;   // phone placement in camera space: [x, y, z, tiltX]
  // closet: right hand to the knob, swing the door open, let go
  if (t > 4.3 && t < 6.6) {
    const reach = sineIO(seg(t, 4.3, 5.0)), drop = sineIO(seg(t, 6.0, 6.6));
    const knob = S.closet[1].localToWorld(V(-(0.6 - 0.07), 1.05, 0.06));
    R.pos = camLocal(0.26, -0.5, -0.25).lerp(knob.clone().add(V(0.02, -0.01, 0.06)), reach * (1 - drop)); R.fd = V(-0.4, 0.1, -1).normalize(); R.pn = V(1, 0, 0); R.pose = reach > 0.8 && t < 6.0 ? 'grip' : 'hover'; R.vis = reach * (1 - drop) > 0.05;
  }
  // "Don't — Tyler, DON'T!" reaching out
  if (t > 23.6 && t < 25.6) { const k = sineIO(seg(t, 23.6, 24.0)) * (1 - sineIO(seg(t, 25.1, 25.6))); R.pos = camLocal(0.28, -0.5, -0.25).lerp(camLocal(0.08, -0.16, -0.45), k); R.fd = camDir(-0.1, 0.35, -1); R.pn = camDir(0, -0.3, -1); R.pose = 'open'; R.vis = k > 0.05; }
  // the phone: doorbell (15.6–19.4), Mrs. Hale's text (38.6–43.6), flashlight from the power cut on, the call (99.4–106.6)
  const up = (a, b) => sineIO(seg(t, a, a + 0.45)) * (1 - sineIO(seg(t, b - 0.45, b)));
  let k = 0, mode = 'lock';
  if (t > 15.5 && t < 19.6) { k = up(15.6, 19.6); mode = 'bell'; ph = [-0.025, -0.085, -0.25, 0.2]; }
  if (t > 38.5 && t < 44.0) { k = up(38.6, 44.0); mode = 'lock'; ph = [-0.025, -0.085, -0.26, 0.2]; }
  if (t > T.POWER + 0.6 && t < T.TOP) { k = sineIO(seg(t, T.POWER + 0.6, T.POWER + 1.1)) * (1 - sineIO(seg(t, T.TOP - 0.4, T.TOP))); mode = 'late'; ph = [-0.12, -0.26, -0.34, 0.9]; }
  if (t > T.TOP && t < T.BANG) { k = 1; mode = 'late'; ph = [-0.13, -0.27, -0.33, 0.95]; }
  if (t > T.BANG && t < T.CALL - 0.4) { k = 1; mode = 'late'; ph = [-0.14, -0.29, -0.33, 1.0]; }
  if (t > T.CALL - 0.4 && t < T.LOCK) { k = 1; mode = 'call'; const u = up(T.CALL, T.LOCK); ph = [lerp(-0.14, -0.04, u), lerp(-0.29, -0.12, u), lerp(-0.33, -0.31, u), lerp(1.0, 0.25, u)]; }
  if (t > T.LOCK) { k = 1; mode = 'late'; ph = [-0.15, -0.3, -0.33, 1.0]; }
  phone.visible = !!ph && k > 0.02;
  if (phone.visible) {
    const [x, y, z, tilt] = ph, off = (1 - k);
    phone.position.copy(camLocal(x, y - 0.25 * off, z + 0.05 * off));
    phone.quaternion.copy(camera.quaternion).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(-tilt, 0.12, 0.05)));
    phone.updateMatrixWorld();
    L.pos = phone.localToWorld(V(0.008, -0.055, -0.03)); L.fd = phone.localToWorld(V(0, 1, 0)).sub(phone.position).normalize(); L.pn = phone.localToWorld(V(0, 0, 1)).sub(phone.position).normalize(); L.pose = 'grip'; L.vis = true;
    drawPhoneUi(mode === 'bell' ? 'bell' : mode === 'call' ? 'late' : mode);
    phoneMat.uniforms.mode.value = mode === 'bell' ? 1 : 0;
  }
  // the slap + holding the latch shut
  if (t > T.SLAP - 0.25) {
    const hit = sineIO(seg(t, T.SLAP - 0.25, T.SLAP)), shake = t < FREEZE ? V(Math.sin(t * 51) * 0.003, Math.sin(t * 47) * 0.003, 0) : V();
    R.pos = camLocal(0.3, -0.5, -0.25).lerp(LATCH.clone().add(V(-0.06, 0.02, 0.07)).add(shake), hit); R.fd = V(0.6, 0.1, -0.8).normalize(); R.pn = V(1, 0, 0.2).normalize(); R.pose = hit > 0.85 ? 'grip' : 'open'; R.vis = true;
  }
  return { R, L };
}

// ============================================================ HUD
const titleEl = document.getElementById('title'), cardsEl = document.getElementById('cards'), subEl = document.getElementById('subtxt'), ctaEl = document.getElementById('cta');
function card(av, name, time, msg, col, avCol = '#f5d23a', cls = '', sub2 = '') {
  return `<div class="card ${cls}"><div class="row"><div class="av" style="background:${avCol}">${av}</div><div class="name">${name}</div><div class="time">${time}</div></div><div class="msg" style="color:${col}">${msg}</div>${sub2 ? `<div class="sub2">${sub2}</div>` : ''}</div>`;
}
const CARDS = [
  { id: 'bell', t0: T.MOTION, t1: 19.2, html: () => `<div class="card alert"><div class="hdr"><div class="tri"></div>MOTION — FRONT DOOR</div><div class="msg">Someone is standing at your door.</div></div>` },
  { id: 'story', t0: 33.7, t1: 38.4, html: () => card('T', 'tyler.k  •  Your story', 'now', 'babysitting in a mansion 😈', '#ffffff', '#6fb6ff', '', '📍 1408 Maple Ln  •  👁 3 views') },
  { id: 'hale1', t0: 39.0, t1: 44.2, html: () => card('H', 'Mrs. Hale', '11:58', 'Leaving the restaurant now 🙂 Is Lily asleep?', '#f5d23a') },
  { id: 'hale2', t0: 58.6, t1: 63.6, html: () => card('H', 'Mrs. Hale', '12:09', 'Also. Do NOT let anyone go in the basement.', '#f5d23a') },
  { id: 'dm', t0: T.DM, t1: 75.2, html: () => card('?', 'unknown_user', 'now', 'nice house. i see you 🙂', '#ff7a6e', '#c62828', 'dm', 'replied to tyler.k\'s story') },
  { id: 'call', t0: T.CALL + 0.1, t1: 106.4, html: t => card('📞', 'Mrs. Hale', `0:${String(Math.max(0, Math.floor(t - T.CALL))).padStart(2, '0')}`, 'On speaker…', '#5fe08f', '#2fae55', 'call') },
];
const cardEls = {};
function hudAt(t) {
  const a = easeOut(seg(t, 0.1, 0.5)), out = seg(t, 5.8, 6.2);
  titleEl.style.opacity = a * (1 - out); titleEl.style.transform = `translateX(${-12 * (1 - a)}px)`;
  const live = t < FREEZE ? CARDS.filter(c => t > c.t0 - 0.01 && t < c.t1 + 0.3) : [];
  let y = 0;
  for (const c of [...live].reverse()) {
    if (!cardEls[c.id]) { const d = document.createElement('div'); cardsEl.appendChild(d); cardEls[c.id] = d; }
    const el = cardEls[c.id]; el.innerHTML = c.html(t);
    const ci = easeOut(seg(t, c.t0, c.t0 + 0.22)), co = 1 - seg(t, c.t1, c.t1 + 0.3);
    const inner = el.firstChild; inner.style.opacity = ci * co; inner.style.top = `${y}px`;
    inner.style.transform = `translateY(${-24 * (1 - ci)}px) scale(${0.96 + 0.04 * ci})`;
    y += (inner.offsetHeight + 14) * ci * co;
  }
  for (const id in cardEls) if (!live.find(c => c.id === id)) { cardEls[id].remove(); delete cardEls[id]; }
  let sub = null;
  for (const l of DLG.lines) for (const c of l.chunks) if (t >= c.t0 && t < c.t1) sub = { c, spk: l.spk };
  subEl.textContent = sub ? sub.c.text : ''; subEl.className = sub ? sub.spk : '';
  if (sub) subEl.style.transform = `translateX(-50%) scale(${0.91 + 0.09 * easeOut(seg(t, sub.c.t0, sub.c.t0 + 0.1))})`;
  document.getElementById('sub').style.top = t > FREEZE + 0.3 ? '1150px' : '839px';
  ctaEl.style.display = t > FREEZE + 0.7 ? 'block' : 'none';
  if (t > FREEZE + 0.7) {
    const k = easeOut(seg(t, FREEZE + 0.7, FREEZE + 1.0)); ctaEl.querySelector('.q').style.transform = `scale(${0.85 + 0.15 * k})`; ctaEl.style.opacity = k;
    ctaEl.querySelectorAll('.btn').forEach((b, i) => { const kb = easeOut(seg(t, FREEZE + 0.9 + i * 0.15, FREEZE + 1.2 + i * 0.15)); b.style.transform = `scale(${0.8 + 0.2 * kb})`; b.style.opacity = kb; });
  }
}

// ============================================================ render
window.setHud = on => { document.getElementById('hud').style.display = on ? 'block' : 'none'; const r = document.getElementById('rainfx'); if (r) r.style.display = 'none'; };
const motionL = new THREE.SpotLight('#fff1d6', 0, 7, 0.75, 0.5, 1.1); motionL.position.set(5.5, 2.6, -3.3); motionL.target.position.set(5.4, 0.6, -3.35); scene.add(motionL); scene.add(motionL.target);
const motionBulb = glowSprite('#fff1d6', 0.5); motionBulb.position.set(5.25, 2.45, -3.3); motionBulb.material.opacity = 0;
const belowL = new THREE.PointLight('#e8eeff', 0, 6, 1.3); belowL.position.set(-0.6, BY + 1.0, -13.0); scene.add(belowL);
const headL = new THREE.SpotLight('#fff3c4', 0, 22, 0.35, 0.6, 1.0); scene.add(headL); scene.add(headL.target);
window.renderAt = (tReal) => {
  const t = Math.min(tReal, FREEZE);
  drawRain(t);
  // lightning
  let bolt = 0; for (const l of LIGHTNING) { const d = t - l; if (d > 0 && d < 0.5) bolt = Math.max(bolt, (d < 0.06 ? 1 : d > 0.12 && d < 0.18 ? 0.7 : 0) + Math.exp(-d * 9) * 0.3); }
  // lights: bedroom (night-light) / house warm (flicker 46, out at 53) / dark after the power cut
  const inBed = t < T.CUT_K, power = t < T.POWER && !flick(t, T.FLICK, T.FLICK + 0.9) && !flick(t, 52.2, T.POWER);
  if (inBed) { amb.color.set('#a3abd6'); amb.intensity = 1.55 + 1.2 * bolt; }
  else if (power) { amb.color.set('#fff1dc'); amb.intensity = 1.35 + 0.6 * bolt; }
  else { amb.color.set(t > T.DESC && t < T.BANG ? '#2a3046' : '#3a4a78'); amb.intensity = (t > T.DESC && t < T.BANG ? 0.45 : 0.8) + 1.4 * bolt; }
  S.roomLights.forEach(l => l.intensity = power ? 5 : 0); S.lampLight.intensity = power ? 5 : 0;
  S.ceilLights.forEach(d => d.material.color.set(power ? '#fff4d8' : '#5a5a58')); S.lampShade.material.color.set(power ? '#fff1c8' : '#8a826e');
  S.fridgeTV.material.color.set(power ? '#4fa3ff' : '#11151c');
  S.porchLight.intensity = power ? 3.2 : 0; S.landingLight.intensity = t < T.POWER + 1.0 ? 1.6 : 0;
  S.nightLight.intensity = 2.4 + 2 * bolt; S.yardLight.intensity = 1.4 + 4 * bolt;
  scene.background.set(bolt > 0.5 ? '#6f7fa8' : '#0d1322');
  S.frontWins.forEach(w => w.material.opacity = 1);
  // props: closet doors swing, the empty hanger keeps swinging, front door, basement door creaks open, latch
  const op = easeOut(seg(t, T.OPEN, T.OPEN + 0.55));
  S.closet[1].rotation.y = 1.45 * op; S.closet[0].rotation.y = 0.25 * op * 0;
  S.hanger.rotation.x = 0.22 * Math.sin(t * 3.2) * Math.exp(-Math.max(0, t - 6) * 0.08);
  S.frontDoor.rotation.y = t < T.IN ? -1.25 * easeOut(seg(t, T.DOOR, T.DOOR + 0.7)) : 0;
  S.baseDoor.rotation.y = t < T.CREAK ? 0 : -(0.55 * sineIO(seg(t, T.CREAK, 58.0)) + 0.75 * sineIO(seg(t, 66.2, 67.0)) * (t > T.TOP ? 1 : 0));
  S.latchLever.position.y = 0.03 - 0.05 * sineIO(seg(t, 108.5, 108.9)) * (1 - sineIO(seg(t, T.SLAP, T.SLAP + 0.2)));
  const mon = t > T.BANG - 0.3 ? 1 : 0; motionL.intensity = 9 * mon; motionBulb.material.opacity = 0.9 * mon;
  belowL.intensity = t > 70.2 && t < 80.5 ? 2.2 * (0.75 + 0.25 * Math.sin(t * 9)) : 0;
  // headlights sweeping through the front windows
  const hk = seg(t, T.LIGHTS, 103.5);
  headL.intensity = t > T.LIGHTS && t < FREEZE + 1 ? 14 * Math.sin(Math.min(1, hk * 1.4) * Math.PI * 0.5 + 0) : 0;
  headL.position.set(lerp(6, -3, hk), 1.2, 7); headL.target.position.set(lerp(-1, 4.5, hk), 0.8, -4);
  if (t > T.LIGHTS) S.frontWins.forEach(w => w.material.color.set('#ffffff'));
  // cast
  lilyAt(t); tylerAt(t); manAt(t);
  // camera
  const c = camAt(tReal);
  camera.position.set(c.x, c.y, c.z); camera.rotation.set(c.pitch * D2R, c.yaw * D2R, (c.roll || 0) * D2R); camera.updateMatrixWorld(); setFocal(c.f);
  const bf = new THREE.Matrix4().makeRotationY(c.yaw * D2R); bf.setPosition(c.x, c.y, c.z);
  const hs = handsAt(t); applyHand(handR, hs.R); applyHand(handL, hs.L);
  placeArm(armR, handR.g.localToWorld(V(0, 0.004, 0.045)), 1, bf, hs.R.vis);
  placeArm(armL, handL.g.localToWorld(V(0, 0.004, 0.045)), -1, bf, hs.L.vis);
  // POV flashlight after the power cut
  const fon = t > T.POWER + 0.9 && phone.visible;
  flash.intensity = 0; flashGlow.material.opacity = 0;
  if (fon) { const dir = flash.target.position.clone().sub(flash.position).normalize(); flashRay.set(flash.position, dir); flashRay.far = 3;
    const hit = flashRay.intersectObjects(scene.children, true).find(h => h.object.visible && !h.object.isSprite && !h.object.isPoints && h.object.material && !h.object.material.transparent && h.distance > 0.12);
    const d = hit ? hit.distance : 3; flash.intensity = 3.2 * Math.min(1, Math.max(0.22, (d / 1.8) ** 2)); }
  if (fon) { flash.position.copy(camLocal(-0.1, -0.2, -0.35)); flash.target.position.copy(camLocal(0.05, -0.15, -5)); }
  // doorbell feed render
  phoneMat.uniforms.time.value = t;
  if (phone.visible && phoneMat.uniforms.mode.value > 0.5) { const hid = [phone, handL.g, handR.g]; hid.forEach(m => m.visible = false); renderer.setRenderTarget(bellRT); renderer.render(scene, bellCam); renderer.setRenderTarget(null); hid.forEach(m => m.visible = true); applyHand(handR, hs.R); }
  // graphics pass: animated grain, volumetric beams, dust, fairy twinkle, lightning on windows
  lens.uniforms.time.value = t;
  aimBeam(flashBeam, flash.position, flash.target.position, 0);
  aimBeam(tyBeam, tyLight.position, tyLight.target.position, tyLight.intensity > 0.1 ? 0.07 * Math.min(1, tyLight.intensity / 3) : 0);
  { const src = tyLight.intensity > 0.1 ? tyLight : fon ? flash : null; dust.material.opacity = src ? 0.4 : 0;
    if (src) { const a = src.position, b = src.target.position, dir = b.clone().sub(a).normalize(), c = a.clone().addScaledVector(dir, 2.0), base = dust.userData.base, arr = dust.geometry.attributes.position.array;
      for (let i = 0; i < arr.length; i += 3) { arr[i] = c.x + base[i] * 1.1 + Math.sin(t * 0.3 + i) * 0.05; arr[i + 1] = c.y + base[i + 1] * 0.8 + ((t * 0.02 + base[i + 1]) % 0.2); arr[i + 2] = c.z + base[i + 2] * 1.1 + Math.cos(t * 0.27 + i) * 0.05; } dust.geometry.attributes.position.needsUpdate = true; } }
  if (S.fairy) S.fairy.forEach((g, i) => g.material.opacity = 0.45 + 0.35 * (0.5 + 0.5 * Math.sin(t * 2.1 + i * 1.7)));
  if (S.mobile) S.mobile.rotation.y = t * 0.25;
  if (S.winBacks) S.winBacks.forEach(w => w.material.color.setRGB(0.08 + 0.75 * bolt, 0.1 + 0.8 * bolt, 0.17 + 0.85 * bolt));
  // lens: cold tint in the dark, lightning flash, glare from Tyler's phone light / headlights
  const dark = t > T.POWER && !inBed ? 1 : 0;
  lens.uniforms.policeAmt.value = inBed ? 0.035 : 0.1 * dark; lens.uniforms.policeCol.value.set(0.3, 0.42, 1.0); lens.uniforms.policeDim.value = 0.06 * dark;
  lens.uniforms.glareAmt.value = 0;
  if (tyGlow.material.opacity > 0) { const gp = projectLens(tyGlow.position); const toCam = camera.position.clone().sub(tyGlow.position).normalize(); const fwd = tyLight.target.position.clone().sub(tyLight.position).normalize();
    if (gp) { lens.uniforms.glarePos.value.copy(gp); lens.uniforms.glareAmt.value = 0.08 + 0.5 * Math.max(0, fwd.dot(toCam)) ** 4; } }
  if (headL.intensity > 1) { const gp = projectLens(V(lerp(0.8, -1.8, hk), 1.4, 2.1)); if (gp && Math.abs(gp.x) < 500) { lens.uniforms.glarePos.value.copy(gp); lens.uniforms.glareAmt.value = Math.max(lens.uniforms.glareAmt.value, 0.25 * Math.sin(hk * Math.PI)); } }
  lens.uniforms.flash.value = 0.12 * bolt + (t > T.SLAP && t < T.SLAP + 0.05 ? 0.06 : 0);
  lens.uniforms.vign.value = 0.3 + 0.15 * dark + 0.55 * easeOut(seg(tReal, FREEZE - 0.15, FREEZE + 0.4));
  renderFrame();
  hudAt(tReal);
};
window.DURATION = DUR;
window.dbgProj = (x, y, z) => { const p = projectLens(V(x, y, z)); return p ? [p.x, p.y, camera.position.toArray(), camera.rotation.toArray()] : null; };
window.sceneReady = Promise.resolve(true);
