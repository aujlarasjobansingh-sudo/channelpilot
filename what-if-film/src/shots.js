// Shot list. Every start time is computed from timing.json (word times).
import { V, clamp } from './sdf.js';
import { FINGERS } from './human.js';
import { BAR, barPoint, CNT } from './props.js';
import { KEYS, FLUNG, HY, mix, D, ss, lin, out3, vfov } from './film.js';
import { hex } from './toon.js';
import { rng } from './place.js';
const swing = p => p < .5 ? mix(KEYS.wind, KEYS.mid, p * 2) : mix(KEYS.mid, KEYS.contact, p * 2 - 1);
const yawDir = a => [Math.sin(a * D), 0, Math.cos(a * D)];
const orbit = (c, yaw, dist, y) => [c[0] + Math.sin(yaw * D) * dist, y, c[2] + Math.cos(yaw * D) * dist];
const shakeAt = (f, a, d = 5) => { const e = a * Math.exp(-f / d); return [Math.sin(f * 2.7) * e, Math.cos(f * 3.9) * e]; };

export function makeShots(film, T) {
  const C = film.neckC, R = film.rad + BAR.r - .0008, contactPt = [C[0] + film.rad, HY, C[2]];
  // put the contact key exactly on the skin of the neck
  KEYS.contact.grip = [C[0] + R, HY, C[2] + BAR.sc - .21];
  const S = T.shots, hitF = S.find(s => s.id === 'drawn').f0;
  const heroFaceAt = (i, base) => { for (const b of T.blinks) if (i >= b && i < b + 3.6) return i < b + .8 || i >= b + 2.6 ? 'half' : 'blink'; return base; };
  const stiff = q => film.brutePose(q);
  const wrapBar = tw => { const k = out3(clamp(tw / .15, 0, 1)); return { wrap: 1, c: C, o: [1, 0, 0], dir: [0, 0, -1], R, t1: 2.98 * k, t2: .10 * k, droop: .16 * ss(.05, .5, tw), quiver: Math.sin(tw * 95) * .035 * Math.exp(-tw * 2.6) }; };
  // after the hit: the hands are torn off and he ploughs backwards. tw = world seconds since the hit
  const cq = KEYS.contact, slide = tw => 1.42 * (1 - Math.exp(-tw / .30));
  const free = (tw, look = 0, i = 0) => {
    const d = slide(tw), px = .62 + .30 * d, pz = 1.54 + .95 * d, k = ss(0, .16, tw), f = FLUNG(px, pz), q = {};
    const src = { ...cq, fR: [cq.fR[0] + .30 * d, cq.fR[1] + .95 * d], fL: [cq.fL[0] + .30 * d, cq.fL[1] + .95 * d] };
    for (const n of ['pel', 'yaw', 'lean', 'roll', 'twist', 'fR', 'yR', 'fL', 'yL']) q[n] = mix(src[n], f[n], k); q.pR = 26 * (1 - k); const settle = ss(.5, 1.0, tw); q.lean = mix(q.lean, 5, settle); q.pel[1] -= .05 * settle + .035 * Math.sin(Math.PI * k);
    const a = yawDir(204), r = [-a[2], 0, a[0]], ch = [q.pel[0] - a[0] * .1 * (1 - settle), 1.62 - .05 * settle, q.pel[2] - a[2] * .1 * (1 - settle)], at = (x, y, z) => V.add(ch, V.add(V.add(V.mul(r, x), [0, y, 0]), V.mul(a, z))), tr = (n) => Math.sin(i * 2.3 + n) * .006;
    const g0 = film.g0, hi = { R: { w: at(.66, .26, .30), d: V.norm(V.add(V.mul(r, .5), [0, .85, 0])), t: V.mul(a, 1), pole: V.add(r, [0, -.8, 0]) }, L: { w: at(-.60, .16, .38), d: V.norm(V.add(V.mul(r, -.6), [0, .75, 0])), t: V.mul(a, 1), pole: V.add(V.mul(r, -1), [0, -.8, 0]) } };
    const lk = { R: { w: at(.27 + tr(0), -.36 + tr(1), .36), d: V.norm(V.add(V.mul(a, .8), [0, .55, 0])), t: r, pole: V.add(r, [0, -1.6, 0]) }, L: { w: at(-.27 + tr(2), -.36 + tr(3), .36), d: V.norm(V.add(V.mul(a, .8), [0, .55, 0])), t: V.mul(r, -1), pole: V.add(V.mul(r, -1), [0, -1.6, 0]) } };
    const k2 = ss(0, .13, tw), L2 = ss(.35, .9, tw) * look; for (const K of 'RL') q['h' + K] = mix(mix(g0['hand' + K], hi[K], k2), lk[K], L2);
    q.fing = mix(mix(film.gR.fingers, FINGERS.splay, ss(0, .07, tw)), FINGERS.open, L2 * .7); q.free = 1; q.look = V.sub(L2 > .5 && look > 1 ? lk.R.w : [0, 1.4, 0], [q.pel[0], 1.95, q.pel[2]]); return q;
  };
  film.g0 = film.brutePose({ ...KEYS.contact });
  film.g0 = { handR: film.g0.handR, handL: film.g0.handL };
  const bar0 = q => { film.brutePose(q); return { butt: film.barNow.butt, dir: film.barNow.dir }; };
  const tracks = tw => { const d = slide(tw); film.track.forEach((m, j) => { const f = j ? cq.fL : cq.fR; m.visible = d > .02; const a = Math.atan2(.30, .95); m.position.set(f[0] + .15 * d, .0045, f[1] + .475 * d); m.scale.set(.15, 1, d); m.rotation.y = a; }); };
  const dustAt = tw => { const d = slide(tw), f = [[cq.fR[0] + .30 * d, 0, cq.fR[1] + .95 * d + .10], [cq.fL[0] + .30 * d, 0, cq.fL[1] + .95 * d + .10]]; film.dust([...f.map(p => ({ p, t: Math.max(.02, tw - .16), n: 14, life: .55, dir: 200 * D, spread: 2.8, dist: .40, size: .062, rise: .13 })), ...[.05, .22].flatMap(q => f.map((_, j) => ({ p: [(j ? cq.fL : cq.fR)[0] + .30 * slide(q), 0, (j ? cq.fL : cq.fR)[1] + .95 * slide(q)], t: q, n: 15, life: .95, dir: .3, spread: 5.2, dist: .52, size: .085, rise: .24 })))], tw); };

  const RUN = {
    // 1 wide, low: calm hero, huge man winds up behind his own shoulder
    wide(f, n, i) { const u = f / n, p = ss(.05, .95, u), q = mix(KEYS.start, KEYS.wind, p); film.apply({ hero: film.heroPose({ t: i / 24, look: yawDir(-46) }), brute: stiff(q), bar: bar0(q), faceH: heroFaceAt(i, 'calm'), faceB: 'stare' }); film.poseCrowd('calm', i / 24); const e = ss(0, 1, u); return { cam: { pos: V.lerp([-3.75, .46, .70], [-3.25, .54, .66], e), at: V.lerp([.30, 1.24, .92], [.34, 1.25, .92], e), fov: vfov(28) } }; },
    // 2 over the hero's shoulder, up at the attacker
    over(f, n, i) { const u = f / n, q = { ...KEYS.wind }, k = ss(0, 1, u); q.phi += 7 * k; q.twist -= 4 * k; q.pel = V.add(q.pel, [.02 * k, -.015 * k, .02 * k]); film.apply({ hero: film.heroPose({ t: i / 24, look: yawDir(14) }), brute: stiff(q), bar: bar0(q), faceH: 'calm', faceB: 'rage' }); film.poseCrowd('calm', i / 24); return { cam: { pos: V.lerp([.56, 1.06, -.92], [.54, 1.08, -.78], k), at: [.60, 1.52, 1.6], fov: vfov(29) } }; },
    // 3 the lens rides on the end of the bar
    ride(f, n, i) { const P = g => .02 + .72 * Math.pow(clamp(g / (n - 1), -.1, 1), 1.25), at = g => { const q = swing(P(g)); film.brutePose(q); const { butt, dir } = film.barNow, tip = V.mad(butt, dir, 2.05), roll = 15 * (1 - ss(0, 1, g / n)); return [q, { pos: V.add(V.mad(tip, dir, .30), [0, .17, 0]), at: V.add(V.mad(butt, dir, .55), [0, .16, 0]), fov: vfov(25), roll }]; };
      const [, prev] = at(f - 1), [q, cam] = at(f); film.apply({ hero: film.heroPose({ t: i / 24 }), brute: stiff(q), bar: bar0(q), faceH: 'calm', faceB: 'rage' }); film.poseCrowd('calm', i / 24);
      film.air.forEach((a, j) => { a.m.visible = true; const s = .75 + a.r[0] * 1.2, len = .10 + a.r[1] * .16, up = (a.r[2] - .5) * .10, A = a.m.geometry.attributes.position; for (let k = 0; k < a.N; k++) { const t = k / (a.N - 1), qq = swing(Math.max(0, P(f) - .012 - t * len)); const d = film.barDir(qq), b = V.mad(qq.grip, d, -.21), p = V.add(V.mad(b, d, s), [0, up * t + .02 * Math.sin(t * 5 + j), 0]), w = .0022 * Math.pow(Math.sin(Math.PI * Math.min(1, t * .9 + .1)), .7); A.setXYZ(k * 2, p[0], p[1] + w, p[2]); A.setXYZ(k * 2 + 1, p[0], p[1] - w, p[2]); } A.needsUpdate = true; a.m.material.uniforms.uA.value = .85; });
      return { cam, smear: { prev, k: 1.5 }, shadowC: [.6, 0, 1.2] }; },
    // 4 beside the attacker's hands, along the bar at the calm face
    arrive(f, n, i) { const act = this.s.act || n, fz = this.s.freeze && f >= act - 1; if (fz) { i -= f - (act - 1); } const g = Math.min(f, act - 1); const p = clamp(.52 + .48 * Math.pow(g / act, .9), 0, 1), q = swing(p); film.apply({ hero: film.heroPose({ t: i / 24, look: yawDir(6) }), brute: stiff(q), bar: bar0(q), faceH: 'calm', faceB: 'rage' }); film.poseCrowd('calm', i / 24); film.bm.grp.visible = false; const e = f / act; return { cam: { pos: [-.12, 1.40, 1.42 - .14 * e], at: [.05, 1.415, 0], fov: vfov(38) }, after() { } }; },
    // 5 two drawn frames
    drawn(f, n, i) { const q = KEYS.contact; film.apply({ hero: film.heroPose({ t: i / 24 }), brute: stiff(q), bar: bar0(q), faceH: 'calm', faceB: 'rage' }); const dark = f < 1, bg = dark ? '#1d0a1c' : '#fff1d2', pal = dark ? { hero: '#fff1d2', brute: '#e2532f', bar: '#fff1d2' } : { hero: '#1d0a1c', brute: '#1d0a1c', bar: '#d8402a' }, inH = o => { let p = o; while (p) { if (p === film.hm.grp || p === film.cnt.grp) return 'hero'; if (p === film.bm.grp) return 'brute'; if (p === film.bar.grp) return 'bar'; p = p.parent; } return ''; };
      return { cam: { pos: [-4.15, 1.02, .58], at: [.3, 1.10, .60], fov: vfov(33), roll: dark ? -4 : 3 }, rough: 1, flat: { bg: hex(bg).toArray(), show: o => !!inH(o), col: o => hex(pal[inH(o)]).toArray() }, overlay: (x, pr) => strokes(x, pr(contactPt), dark, i) }; },
    // 6 slow motion round the neck
    slow(f, n, i) { const hold = 4, tw = f < hold ? .012 : .012 + (f - hold) / 24 * .125 + .09 * Math.pow(ss(n - 9, n, f), 2), u = f / n; film.apply({ hero: film.heroPose({ t: hitF / 24 }), brute: film.brutePose(free(tw)), bar: wrapBar(tw), faceH: f > 16 && f < 24 ? (f < 17.5 || f > 22 ? 'half' : 'blink') : f >= 24 ? 'bored' : 'calm', faceB: tw > .05 ? 'shock' : 'strain' }); film.poseCrowd('shock', i / 24); film.burst(tw * 1.25, contactPt, [C[0] + R, HY, C[2] + 1.22]); dustAt(tw); tracks(tw);
      const e = ss(0, 1, clamp((f - hold) / (n - hold), 0, 1)), yaw = mix(-79, -37, e), pos = orbit([.02, 0, .10], yaw, mix(2.02, 1.42, e), mix(1.10, 1.30, e)); const st = { cam: { pos, at: V.lerp([.05, 1.30, .46], [.02, 1.36, .10], e), fov: vfov(36), shake: shakeAt(f, .016) }, warm: .40 * (1 - ss(0, 9, f)) }; film.ring(lin(0, 15, f), contactPt, [0, .15, 1], .95); film.ring(lin(4, 24, f), contactPt, [.25, .1, 1], 1.35, 1); st.arcs = lin(0, 13, f); film.arcK = st.arcs; return st; },
    // 7 from the ground: boots plough back
    slide(f, n, i) { const tw = T.twSlide + f / 24, u = f / n; film.apply({ hero: film.heroPose({ t: i / 24 }), brute: film.brutePose(free(tw, 1, i)), bar: wrapBar(tw), faceH: 'bored', faceB: 'shock' }); film.poseCrowd('shock', i / 24); film.burst(tw * 1.25, contactPt, [C[0] + R, HY, C[2] + 1.22]); dustAt(tw); tracks(tw); return { cam: { pos: V.lerp([-1.05, .20, .95], [-.85, .17, 1.12], out3(u)), at: V.lerp([.80, .92, 2.42], [.94, .98, 2.66], out3(u)), fov: vfov(24), roll: -3 }, shadowC: [.8, 0, 2.2] }; },
    // 8 the bored face with the iron collar
    bored(f, n, i) { const tw = 1.2 + f / 24, e = ss(0, 1, f / n); film.apply({ hero: film.heroPose({ t: i / 24, look: V.lerp(yawDir(-30), yawDir(-22), e) }), brute: film.brutePose(free(tw, 1, i)), bar: wrapBar(tw), faceH: heroFaceAt(i, 'bored'), faceB: 'shock' }); film.poseCrowd('shock', i / 24); tracks(tw); return { cam: { pos: orbit([0, 0, 0], -47 + 3 * e, mix(1.52, 1.38, e), 1.36), at: [.015, 1.405, .02], fov: vfov(48) } }; },
    // 9 the thumb on the counter
    count(f, n, i) { const cl = T.clickF - this.f0(i, f), g = f - cl, press = g < -3 ? 0 : g < 0 ? (g + 3) / 3 : g < 3 ? 1 : 1 - ss(3, 7, g), v = 36500 + clamp((g + 1) / 4, 0, 1), tw = 2.3 + f / 24, e = ss(0, 1, f / n); film.apply({ hero: film.heroPose({ t: i / 24, arm: 1, press }), brute: film.brutePose(free(tw, 1, i)), bar: wrapBar(tw), faceH: 'bored', faceB: 'shock', value: v, press }); film.bar.grp.visible = false; film.poseCrowd('shock', i / 24); tracks(tw); const h = film.hs.W.haR, [d, t, nn] = h.f, c = V.add(h.o, V.add(V.mul(d, CNT.d), V.mul(nn, CNT.n))), dist = mix(.300, .262, e); return { cam: { pos: V.add(c, V.add(V.mul(nn, dist), V.add(V.mul(t, .060), V.mul(d, -.035 + .02 * e)))), at: V.add(c, V.add(V.mul(t, .012), V.mul(d, -.006))), up: t, fov: vfov(42) }, lightMix: 1, charSh: 0, lightC: V.add(c, V.mul(nn, -.2)) }; },
    // 10 past the docker's shaking hands: the hero looks into the lens
    last(f, n, i) { const tw = 3.4 + f / 24, e = ss(0, 1, f / n); film.apply({ hero: film.heroPose({ t: i / 24, yaw: -34, look: V.lerp(yawDir(-14), yawDir(19), ss(.08, .36, f / n)), arm: 1 - ss(0, .55, f / n) }), brute: film.brutePose(free(tw, 1, i)), bar: wrapBar(tw), faceH: heroFaceAt(i, 'bored'), faceB: 'shock', value: 36501 }); film.poseCrowd('shock', i / 24); tracks(tw); return { cam: { pos: V.lerp([.34, 1.50, 3.95], [.30, 1.46, 3.45], e), at: V.lerp([.26, 1.20, 0], [.20, 1.22, 0], e), fov: vfov(40) }, shadowC: [.5, 0, 1.4], shadowH: 8 }; },
  };
  film.KEYS = KEYS; film.RUN = RUN; film.tools = { wrapBar, free, slide, tracks, dustAt, C, R, contactPt, yawDir, orbit, shakeAt, strokes, heroFaceAt, swing, bar0, stiff };
  return { list: S, at(i) { const s = S.find(q => i >= q.f0 && i < q.f0 + q.n) || S[S.length - 1], f = i - s.f0; return { id: s.id, run(cam, setCam) { film.now = i / 24; film.hideFx(); film.track.forEach(m => m.visible = false); film.reset?.(s); if (!T.long && s.id !== 'count' && s.id !== 'last') film.cnt.setValue(36500); const st = RUN[s.fn || s.id].call({ f0: () => s.f0, s }, f, s.n, i); st.id = s.fn || s.id; setCam(st.cam); if (st.arcs > 0) film.arcs(st.arcs, contactPt, cam); return st; } }; } };
}

function strokes(x, [cx, cy], dark, seed) {
  const R = rng(dark ? 5 : 12), a = dark ? '#ffd06a' : '#d8402a', b = dark ? '#fff1d2' : '#1d0a1c'; x.lineCap = 'butt';
  const wedge = (an, r0, r1, w, col) => { const c = Math.cos(an), s = Math.sin(an), n = 9; x.fillStyle = col; x.beginPath(); const L = [], Rr = []; for (let i = 0; i <= n; i++) { const t = i / n, r = r0 + (r1 - r0) * t, h = w * Math.sin(Math.PI * Math.pow(t, .7)) * (.7 + R() * .6) + .8, bend = Math.sin(t * 2.6) * w * .7; L.push([cx + c * r - s * (h + bend), cy + s * r + c * (h + bend)]); Rr.unshift([cx + c * r + s * (h - bend), cy + s * r - c * (h - bend)]); } [...L, ...Rr].forEach((p, i) => i ? x.lineTo(...p) : x.moveTo(...p)); x.fill(); };
  // uneven strokes, mostly thrown away from the blow (to the left of the frame and up)
  for (const [an, r0, r1, w, c] of [[-2.75, 150, 620, 15, a], [-2.42, 175, 470, 8, b], [-2.05, 140, 520, 13, b], [-1.58, 190, 400, 6, a], [-1.18, 165, 560, 11, a], [2.86, 160, 540, 10, b], [2.52, 185, 420, 6, a], [3.10, 210, 760, 7, b], [-.80, 200, 380, 6, b], [2.15, 230, 390, 5, b]]) wedge(an + (R() - .5) * .08, r0, r1, w, c);
  const star = (r, col, sd) => { const Q = rng(sd), n = 11; x.fillStyle = col; x.beginPath(); for (let i = 0; i < n * 2; i++) { const an = i / (n * 2) * 6.283 + (Q() - .5) * .22, q = i % 2 ? r * (.34 + Q() * .12) : r * (.70 + Q() * .75); i ? x.lineTo(cx + Math.cos(an) * q, cy + Math.sin(an) * q) : x.moveTo(cx + Math.cos(an) * q, cy + Math.sin(an) * q); } x.closePath(); x.fill(); };
  star(118, dark ? '#e2532f' : '#1d0a1c', 3 + seed); star(82, dark ? '#fff1d2' : '#d8402a', 3 + seed); star(40, dark ? '#ffd06a' : '#fff1d2', 9 + seed);
}
