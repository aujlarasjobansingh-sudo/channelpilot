import * as THREE from 'three';
import { SPECS, makeFigure, solve, skin, FINGERS } from './human.js';
import { G, hex, Shadow, figureMeshes } from './toon.js';
import { heroFace, HERO, manFace, BRUTE } from './face.js';
import { PAL, tex } from './cast.js';
const W = 1920, Hh = 1080; let r;
window.init = () => { THREE.ColorManagement.enabled = false; r = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); r.outputColorSpace = THREE.LinearSRGBColorSpace; r.autoClear = true; document.body.style.margin = 0; document.body.appendChild(r.domElement); window.sh = new Shadow(2048); window.hero = makeFigure(SPECS.hero); window.brute = makeFigure(SPECS.brute); window.worker = makeFigure(SPECS.worker); };
const stand = (S, yaw, o = {}) => ({ pelvis: [0, S.ankle + S.thL + S.shL - .012, 0], yaw, handR: { local: [.10, -(S.ua + S.fa) * .965, .05], d: [.02, -1, .10], t: [-.25, .1, 1] }, handL: { local: [.10, -(S.ua + S.fa) * .965, .05], d: [.02, -1, .10], t: [-.25, .1, 1] }, footR: { p: [0, 0], yaw: 0 }, footL: { p: [0, 0], yaw: 0 }, ...o });
export function place(S, P, x, z) { P.pelvis = [x, P.pelvis[1], z]; const a = P.yaw * Math.PI / 180, w = S.hip[0] + S.legOut; for (const [K, s] of [['R', -1], ['L', 1]]) { P['foot' + K] = { p: [x + Math.cos(a) * s * w, z - Math.sin(a) * s * w], yaw: P.yaw + s * 9 }; } return P; }
window.sheet = (mode) => {
  G.uShadeMul.value.set(.6, .5, .7); G.uSun.value.set(-.6, .65, .75).normalize(); G.uRimOn.value = 0;
  const scene = new THREE.Scene(); scene.background = new THREE.Color(...hex('#efe3d2').toArray());
  const cam = new THREE.PerspectiveCamera(mode.fov || 20, W / Hh, .05, 60); r.setSize(W, Hh, false); G.uH.value = Hh;
  cam.position.set(...mode.cam); cam.lookAt(...mode.at); cam.updateMatrixWorld(); G.uProjY.value = cam.projectionMatrix.elements[5]; G.uEye.value.copy(cam.position);
  const figs = [];
  for (const f of mode.figs) { const F = window[f.who], pal = f.pal ? { ...PAL[f.who], ...f.pal } : PAL[f.who]; const face = f.who === 'hero' ? heroFace(HERO[f.face || 'calm']) : manFace(BRUTE[f.face || 'rage'], 1024, f.who === 'brute' ? { scar: 1 } : { beard: false });
    const clone = { ...F, parts: F.parts.map(p => ({ ...p, wp: null, wn: null })) }; const M = figureMeshes(clone, pal, { faceTex: tex(face), outline: f.who === 'hero' ? .0065 : .0075 });
    const P = place(F.S, stand(F.S, f.yaw || 0, f.pose?.(FINGERS) || {}), f.x, f.z || 0); const s = solve(clone, P); skin(clone, s, f.only ? p => f.only.includes(p.name) || f.only.includes(p.tag) : null); if (f.only) M.list.forEach(l => { const v = f.only.includes(l.m.userData.part) || f.only.some(t => clone.parts.find(p => p.name === l.m.userData.part)?.tag === t); l.m.visible = l.o.visible = v; });
    M.update(); M.light(cam, new THREE.Vector3(f.x, 1.2, f.z || 0)); scene.add(M.grp); figs.push(s.log); }
  sh.render(r, scene, G.uSun.value, new THREE.Vector3(0, 1, 0), 4); r.setRenderTarget(null); r.render(scene, cam); return JSON.stringify(figs[0]);
};
