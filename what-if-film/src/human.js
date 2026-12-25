// One-skin people: distance functions -> mesh -> weights, plus the pose solver (IK for arms and legs).
import { V, smin, smax, clamp, cone, ellipsoid, obox, trunk, mesh } from './sdf.js';
const ss = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const Q = Math.SQRT1_2;

export const SPECS = {
  hero: {
    kind: 'hero', shoulder: [0.166, 1.108], ua: 0.26, fa: 0.24, hip: [0.088, 0.76], legOut: 0.055, th: 0.34, sh: 0.35, ankle: 0.07,
    neckY: 1.16, headY: 1.475, headR: 0.225, hand: 1.0, foot: [0.10, 0.05],
    trunk: [[0.66, 0.132, 0.095], [0.76, 0.143, 0.102], [0.86, 0.134, 0.094], [0.98, 0.141, 0.096, 0.004], [1.08, 0.148, 0.096], [1.155, 0.112, 0.076, -0.006], [1.19, 0.068, 0.058, -0.008]],
    armR: [0.052, 0.040, 0.030], legR: [0.080, 0.062, 0.050], neckR: 0.066,
  },
  brute: {
    kind: 'brute', shoulder: [0.285, 1.70], ua: 0.37, fa: 0.34, hip: [0.125, 1.04], legOut: 0.07, th: 0.48, sh: 0.47, ankle: 0.09,
    neckY: 1.80, headY: 1.985, headR: 0.13, hand: 1.42, foot: [0.16, 0.075],
    trunk: [[0.92, 0.19, 0.14], [1.04, 0.205, 0.150], [1.20, 0.192, 0.150, 0.012], [1.38, 0.225, 0.158, 0.008], [1.58, 0.268, 0.168, 0.004], [1.72, 0.205, 0.120, -0.015], [1.79, 0.11, 0.085, -0.02]],
    armR: [0.092, 0.068, 0.046], legR: [0.120, 0.082, 0.062], neckR: 0.088,
  },
  worker: {
    kind: 'worker', shoulder: [0.185, 1.42], ua: 0.29, fa: 0.27, hip: [0.092, 0.92], legOut: 0.05, th: 0.42, sh: 0.41, ankle: 0.09,
    neckY: 1.50, headY: 1.655, headR: 0.112, hand: 1.0, foot: [0.115, 0.055],
    trunk: [[0.80, 0.155, 0.11], [0.92, 0.165, 0.12], [1.08, 0.150, 0.112], [1.30, 0.180, 0.122], [1.45, 0.160, 0.095, -0.008], [1.52, 0.09, 0.07, -0.01]],
    armR: [0.058, 0.046, 0.034], legR: [0.085, 0.060, 0.048], neckR: 0.055,
  },
};

// finger rows in hand space (d along, t thumb side, n out of the palm)
const FING = [[0.084, 0.031, 0, 7, .033, .023, .019, .0118], [0.089, 0.0105, 0, 2, .037, .025, .020, .0122], [0.086, -0.0105, 0, -3, .034, .023, .019, .0116], [0.078, -0.030, 0, -9, .026, .019, .016, .0102]];
const THUMB = { base: [0.022, 0.026, 0.004], dir: [0.66, 0.70, 0.27], seg: [0.040, 0.031, 0.024], r: 0.0138 };

export function makeFigure(S) {
  const F = { S, parts: [], bones: {}, side: {} };
  const bone = (n, o, a, e) => { F.bones[n] = { o, f: frame(a, e) }; };
  const up = [0, 1, 0], fwd = [0, 0, 1];
  const yP = S.hip[1], yS = S.trunk[2][0], yC = S.trunk[3][0];
  bone('pelvis', [0, yP, 0], up, fwd); bone('spine', [0, yS, 0], up, fwd); bone('chest', [0, yC, 0], up, fwd);
  bone('neck', [0, S.neckY, 0], up, fwd); bone('head', [0, S.headY - S.headR * (S.kind === 'hero' ? 0.9 : 0.75), 0], up, fwd); bone('mark', [0, S.headY + S.headR * .92, 0], up, fwd);
  for (const [K, s] of [['R', -1], ['L', 1]]) {
    const d = [s * Q, -Q, 0], n = [-s * Q, -Q, 0], t = [0, 0, 1];
    const sh = [s * S.shoulder[0], S.shoulder[1], 0], el = V.mad(sh, d, S.ua), wr = V.mad(el, d, S.fa);
    bone('ua' + K, sh, d, [0, 0, -1]); bone('fa' + K, el, d, [0, 0, -1]); F.bones['ha' + K] = { o: wr, f: [d, t, n] };
    const hs = p => V.add(wr, V.add(V.add(V.mul(d, p[0] * S.hand), V.mul(t, p[1] * S.hand)), V.mul(n, p[2] * S.hand)));
    const hv = p => V.norm(V.add(V.add(V.mul(d, p[0]), V.mul(t, p[1])), V.mul(n, p[2])));
    const fingers = [];
    FING.forEach((r, i) => {
      const a = r[3] * Math.PI / 180, dir = [Math.cos(a), Math.sin(a), 0], P = [[r[0], r[1], 0]];
      for (let j = 0; j < 3; j++) P.push(V.mad(P[j], dir, r[4 + j]));
      const sd = [-Math.sin(a), Math.cos(a), 0];
      for (let j = 0; j < 3; j++) F.bones[`f${i}${j}${K}`] = { o: hs(P[j]), f: [hv(dir), hv(sd), n] };
      fingers.push({ P, r: r[7], dir, sd });
    });
    { const dir = V.norm(THUMB.dir), P = [THUMB.base]; for (let j = 0; j < 3; j++) P.push(V.mad(P[j], dir, THUMB.seg[j]));
      const sd = V.norm(V.sub([0, 0, 1], V.mul(dir, dir[2]))), nn = V.cross(dir, sd);
      for (let j = 0; j < 3; j++) F.bones[`t${j}${K}`] = { o: hs(P[j]), f: [hv(dir), hv(sd), hv(nn)] };
      fingers.push({ P, r: THUMB.r, dir, sd, thumb: 1 }); }
    const hip = [s * S.hip[0], S.hip[1], 0], an = [s * (S.hip[0] + S.legOut), S.ankle, 0], ld = V.norm(V.sub(an, hip));
    const L = V.len(V.sub(an, hip)), kn = V.mad(hip, ld, L * S.th / (S.th + S.sh));
    S.thL = L * S.th / (S.th + S.sh); S.shL = L - S.thL;
    bone('th' + K, hip, ld, fwd); bone('sh' + K, kn, ld, fwd); bone('ft' + K, an, fwd, up); bone('to' + K, [an[0], 0.03, S.foot[0] * 0.95], fwd, up);
    F.side[K] = { s, d, n, t, sh, el, wr, hs, hv, fingers, hip, kn, an, ld };
  }
  build(F); return F;
}

function frame(a, e) { a = V.norm(a); let y = V.sub(e, V.mul(a, V.dot(e, a))); if (V.len(y) < 1e-4) y = Math.abs(a[1]) < .9 ? V.sub([0, 1, 0], V.mul(a, a[1])) : [1, 0, 0]; y = V.norm(y); return [a, y, V.cross(a, y)]; }

function build(F) {
  const S = F.S, H = S.kind === 'hero', B = S.kind === 'brute', W = S.kind === 'worker', O = S.o || {}; // O: what a dressed person wears
  const tr0 = trunk(S.trunk), nk = S.neckR, [tx, ty] = S.shoulder;
  // trapezius: a slope from the neck to each shoulder instead of a notch
  const trap = [-1, 1].map(s => cone([s * nk * .55, S.neckY - (H ? .012 : B ? .062 : .01), -.012], [s * tx * .92, ty + (H ? .012 : B ? .006 : .015), -.006], H ? .040 : B ? .070 : .045, H ? .038 : B ? .066 : .043));
  const tr = (x, y, z) => y < ty - .2 ? tr0(x, y, z) : smin(tr0(x, y, z), trap[x < 0 ? 0 : 1](x, y, z), B ? .07 : .04);
  const neck = cone([0, S.neckY - 0.05, -0.008], [0, S.headY, H ? 0 : 0.004], nk, nk * 0.94);
  const arm = {}, leg = {}, shoe = {};
  for (const K of 'RL') {
    const q = F.side[K], [r0, r1, r2] = S.armR, d = q.d;
    const up1 = B ? cone(q.sh, q.el, .074, .056) : cone(q.sh, q.el, r0, r1), lo = B ? cone(q.el, q.wr, .058, r2) : cone(q.el, q.wr, r1, r2);
    const palm = obox(q.hs([0.046, 0, 0]), q.d, q.t, q.n, [0.046 * S.hand, 0.041 * S.hand, 0.0165 * S.hand], 0.0155 * S.hand);
    const heel = cone(q.hs([0.0, 0, 0]), q.hs([0.03, 0, 0]), r2 * .93, 0.024 * S.hand);
    // the docker's arm: a round shoulder cap, biceps in front, triceps behind, a forearm that swells below the elbow; tight joins leave a crease between them
    const at = (u, v, w) => V.add(V.add(V.mad(q.sh, d, u), V.mul(q.n, v)), V.mul(q.t, w)), mus = (u, v, w, r, tilt = 0) => { const c = at(u, v, w), a = V.norm(V.mad(d, q.t, tilt)), e = ellipsoid([0, 0, 0], r), b = V.norm(V.sub(q.t, V.mul(a, V.dot(q.t, a)))), n = q.n; return (x, y, z) => { const p = [x - c[0], y - c[1], z - c[2]]; return e(V.dot(p, a), V.dot(p, b), V.dot(p, n)); }; };
    const bul = (H || W) ? null : [[mus(.235, .004, .036, [.118, .058, .064]), .022], [mus(.205, -.004, -.034, [.135, .056, .068], -.06), .022], [mus(.050, -.010, .002, [.140, .104, .104]), .016], [mus(S.ua + .095, .004, .016, [.125, .060, .066]), .030], [mus(S.ua + .100, -.002, -.026, [.120, .046, .056]), .026]];
    arm[K] = (x, y, z) => {
      let v = smin(up1(x, y, z), lo(x, y, z), 0.03);
      if (bul) for (const [b, k] of bul) v = smin(v, b(x, y, z), k);
      return smin(smin(v, heel(x, y, z), 0.02), palm(x, y, z), 0.022);
    };
    arm[K].bare = (x, y, z) => { let v = smin(up1(x, y, z), lo(x, y, z), 0.03); if (bul) for (const [b, k] of bul) v = smin(v, b(x, y, z), k); return v; };
    const [l0, l1, l2] = S.legR, th = cone(q.hip, q.kn, l0, l1), sh = cone(q.kn, q.an, l1, l2);
    const calf = ellipsoid(V.add(V.mad(q.kn, q.ld, S.sh * 0.3), [0, 0, -l1 * .25]), [l1 * .9, S.sh * .34, l1 * .98]);
    leg[K] = (x, y, z) => smin(smin(th(x, y, z), sh(x, y, z), 0.03), calf(x, y, z), 0.03);
    const fx = q.an[0], [fl, fw] = S.foot, ah = S.ankle;
    const f1 = cone([fx, ah * .62, -fl * .35], [fx, ah * .55, fl * .5], fw * .95, fw * .98), f2 = cone([fx, ah * .55, fl * .5], [fx + q.s * .004, ah * .42, fl * 1.02], fw, fw * .8);
    const shaftTop = O.bare ? ah + .10 : H ? ah + .03 : ah + (B ? .20 : .14), shaft = cone(q.an, V.mad(q.an, q.ld, -(shaftTop - ah)), l2 * 1.12 + (B ? .012 : .006), l2 * 1.2 + (B ? .016 : .008));
    shoe[K] = (x, y, z) => smax(smin(smin(f1(x, y, z), f2(x, y, z), .03), shaft(x, y, z), .04), -(y - 0.002), .012);
    if (O.bare) { const u = fl / .115, X = (a, y, z) => [fx - q.s * a * u, y * u, z * u], F0 = [ellipsoid(X(0, .034, -.046), [.034 * u, .036 * u, .046 * u]), cone(X(0, .078, -.012), X(.004, .036, .080), .034 * u, .028 * u), ellipsoid(X(.004, .026, .100), [.044 * u, .025 * u, .042 * u]), cone(q.an, V.mad(q.an, q.ld, -.18), l2 * .98, l2 * 1.06), ellipsoid(X(-.030, .080, -.004), [.012, .014, .014]), ellipsoid(X(.030, .086, .002), [.012, .014, .014])], T0 = [0, 1, 2, 3, 4].map(i => { const a = .031 - i * .0168, z = .128 - i * i * .0022, L = i ? .030 - i * .003 : .036, r = i ? .0098 - i * .0006 : .0138; return cone(X(a, .018, z), X(a * 1.08, i ? .013 : .016, z + L), r * u, r * .92 * u); });
      shoe[K] = (x, y, z) => { let v = F0[0](x, y, z); for (let i = 1; i < 6; i++) v = smin(v, F0[i](x, y, z), i < 4 ? .030 : .010); let t = T0[0](x, y, z); for (let i = 1; i < 5; i++) t = smin(t, T0[i](x, y, z), .0035); return smax(smin(v, t, .009), -(y - .002), .008); }; }
    shoe[K].top = shaftTop;
  }
  // -------- weights
  const wTrunk = y => { const p = S.hip[1], s0 = S.trunk[2][0], c0 = S.trunk[3][0], n0 = S.neckY, h0 = S.headY - S.headR * (H ? .95 : .85); const m = .05 * S.headY / 1.4;
    const a = ss(s0 - m, s0 + m, y), b = ss(c0 - m, c0 + m, y), c = ss(n0 - .03, n0 + .03, y), e = ss(h0 - .02, h0 + .03, y);
    return [['pelvis', 1 - a], ['spine', a * (1 - b)], ['chest', a * b * (1 - c)], ['neck', a * b * c * (1 - e)], ['head', a * b * c * e]]; };
  const armW = (p) => { const K = p[0] < 0 ? 'R' : 'L', q = F.side[K], u = V.dot(V.sub(p, q.sh), q.d), r = S.armR[0];
    const off = V.len(V.sub(V.sub(p, q.sh), V.mul(q.d, u))); const lo = S.o ? ((S.o.sg || 0) + (S.o.flare || 0) + .012) * ss(.03, .13, u) : 0, prox = 1 - ss(r * 1.5 + lo, r * 2.3 + lo, off); const g = ss(-r * .9, r * 1.5, u) * prox;
    const e = ss(S.ua - .035, S.ua + .035, u), w = ss(S.ua + S.fa - .016, S.ua + S.fa + .012, u);
    return [g, [['ua' + K, 1 - e], ['fa' + K, e * (1 - w)], ['ha' + K, e * w]]]; };
  const legW = (p) => { const K = p[0] < 0 ? 'R' : 'L', q = F.side[K], g = ss(S.hip[1] + .05, S.hip[1] - .07, p[1]) , u = V.dot(V.sub(p, q.hip), q.ld);
    const k = ss(S.thL - .045, S.thL + .045, u), o = K === 'R' ? 'L' : 'R', mid = .5 * (1 - ss(0, .02, Math.abs(p[0])));
    return [g, [['th' + K, (1 - k) * (1 - mid)], ['th' + o, (1 - k) * mid], ['sh' + K, k]]]; };
  const wBody0 = p => { const [g, A] = armW(p); const T = wTrunk(p[1]); return [...A.map(([b, w]) => [b, w * g]), ...T.map(([b, w]) => [b, w * (1 - g)])]; };
  // the docker's shoulder is a ball in an armhole: torso, vest and braces follow the trunk, the whole arm follows the arm
  const wRigid = (p, k) => { const o = {}; for (const [n, v] of wTrunk(p[1])) if (n === 'neck' || n === 'head') { o[n] = v * k; o.chest = (o.chest || 0) + v * (1 - k); } else o[n] = (o[n] || 0) + v; return Object.entries(o); }; // the neck turns, the shoulders under it do not
  const wVest = B ? p => wRigid(p, 0) : wBody0, wBody = B ? p => wRigid(p, 1 - ss(.085, .150, Math.hypot(p[0], p[2]))) : wBody0, wArm = p => { const K = p[0] < 0 ? 'R' : 'L', q = F.side[K], u = V.dot(V.sub(p, q.sh), q.d), e = ss(S.ua - .05, S.ua + .05, u), w = ss(S.ua + S.fa - .016, S.ua + S.fa + .012, u); return [['ua' + K, 1 - e], ['fa' + K, e * (1 - w)], ['ha' + K, e * w]]; };
  const wLegs = p => { const [g, A] = legW(p); const T = wTrunk(p[1]); return [...A.map(([b, w]) => [b, w * g]), ...T.map(([b, w]) => [b, w * (1 - g)])]; };
  const add = (name, f, lo, hi, h, wf, o = {}) => {
    const m = mesh(f, lo, hi, h * (S.res || 1), o.project ?? 2), n = m.pos.length / 3, bi = new Array(n);
    const lw = new Float32Array(n);
    for (let i = 0; i < n; i++) { const p = [m.pos[i * 3], m.pos[i * 3 + 1], m.pos[i * 3 + 2]]; let w = wf(p).filter(a => a[1] > .004).sort((a, b) => b[1] - a[1]).slice(0, 4); const s = w.reduce((a, b) => a + b[1], 0); bi[i] = w.map(([b, v]) => [b, v / s]); lw[i] = o.line ? o.line(p) : 1; }
    if (o.relax) relaxW(m, bi, o.relax);
    F.parts.push({ name, color: o.color, ...m, bi, lw, face: o.face, tag: o.tag });
  };
  const rigid = b => () => [[b, 1]];
  const sx = S.shoulder[0], sy = S.shoulder[1];
  // -------- skin: neck and arms
  const collarY = S.neckY + (H ? 0.012 : W ? .02 : -0.02);
  add('neck', H ? (x, y, z) => smax(neck(x, y, z), S.neckY - .028 - y, .006) : (x, y, z) => smax(smin(neck(x, y, z), tr(x, y, z), .05), (B ? sy - .30 : S.neckY + (H ? .012 : O.gi ? -.26 : -.055)) - y, .01), [-(B ? .42 : .2), B ? sy - .32 : S.neckY - (O.gi ? .29 : .08), -.22], [(B ? .42 : .2), S.headY + (H ? -.12 : .01), .24], B ? .011 : .009, wBody, { color: 'skin' });
  const cutU = H ? 0.105 : B ? -1 : (O.sleeve ?? S.ua + S.fa - .035) - .05;
  for (const K of 'RL') {
    const q = F.side[K], u = (x, y, z) => (x - q.sh[0]) * q.d[0] + (y - q.sh[1]) * q.d[1];
    const ext = S.ua + S.fa + .12 * S.hand, ex = ext * Q, pad = B ? .15 : .07;
    const lo = [Math.min(q.sh[0], q.sh[0] + q.s * ex) - pad, sy - ex - pad, -pad], hi = [Math.max(q.sh[0], q.sh[0] + q.s * ex) + pad, sy + pad, pad];
    const f = B ? arm[K] : (x, y, z) => smax(arm[K](x, y, z), cutU - u(x, y, z), .004);
    add('arm' + K, f, lo, hi, B ? .0075 : .006, B ? wArm : wBody, { color: W ? 'glove' : 'skin', tag: 'arm' + K, relax: H ? 14 : 0 });
    q.fingers.forEach((fg, i) => {
      const P = fg.P.map(q.hs), r = fg.r * S.hand, c = [cone(P[0], P[1], r * 1.04, r), cone(P[1], P[2], r, r * .95), cone(P[2], P[3], r * .95, r * .80)];
      const ff = (x, y, z) => smin(smin(c[0](x, y, z), c[1](x, y, z), .004), c[2](x, y, z), .004);
      const lo = [0, 1, 2].map(a => Math.min(...P.map(p => p[a])) - r * 1.5), hi = [0, 1, 2].map(a => Math.max(...P.map(p => p[a])) + r * 1.5);
      const dir = V.norm(V.sub(P[3], P[0])), L1 = V.len(V.sub(P[1], P[0])), L2 = V.len(V.sub(P[2], P[0])), nm = fg.thumb ? ['t0', 't1', 't2'] : [0, 1, 2].map(j => `f${i}${j}`), m = r * .9;
      add('finger' + i + K, ff, lo, hi, W ? (O.fres || .009) : .0034 * S.hand, p => { const u = V.dot(V.sub(p, P[0]), dir), a = ss(L1 - m, L1 + m, u), b = ss(L2 - m, L2 + m, u), h = fg.thumb ? 0 : 1 - ss(-r * .8, r * .6, u); return [['ha' + K, h], [nm[0] + K, (1 - a) * (1 - h)], [nm[1] + K, a * (1 - b)], [nm[2] + K, a * b]]; },
        { color: W ? 'glove' : 'skin', tag: 'hand' + K, line: p => ss(-.2 * L1, L1 * .75, V.dot(V.sub(p, P[0]), dir)) });
    });
  }
  // -------- clothes
  const wave = (x, z, a) => a * Math.sin(Math.atan2(x, z) * 5 + 1) ;
  const legs = (x, y, z) => smin(leg.R(x, y, z), leg.L(x, y, z), .02);
  const hipCut = S.hip[1] + (H ? .075 : .09);
  const g = H ? .009 : B ? .013 : O.tg ?? .012;
  add('trousers', (x, y, z) => { const b = smin(smax(tr(x, y, z), S.hip[1] - .1 - y, .03), legs(x, y, z), .035); const cuffK = x < 0 ? 'R' : 'L'; const flare = g + .010 * ss(S.ankle + .16, S.ankle + .03, y) * (H ? 1 : .3) + (O.tflare || 0) * ss(S.hip[1] - .10, S.ankle + .10, y); return smax(smax(b - flare, y - hipCut, .012), shoe[cuffK].top - (O.bare ? -.03 : .045) - y + wave(x - (x < 0 ? -1 : 1) * .14, z, .003), .008); },
    [-(S.hip[0] + S.legOut + S.legR[0] + .08 + (O.tflare || 0)), S.ankle - .02, -.24 - (O.deep || 0)], [S.hip[0] + S.legOut + S.legR[0] + .08 + (O.tflare || 0), hipCut + .03, .24 + (O.deep || 0)], B ? .014 : .0105, wLegs, { color: 'trousers' });
  for (const K of 'RL') { const q = F.side[K], fx = q.an[0], [fl, fw] = S.foot;
    const wf = p => { const a = ss(.03, .06, p[2] - fl * .55), s = ss(S.ankle + .02, S.ankle + .07, p[1]); return [['sh' + K, s], ['ft' + K, (1 - s) * (1 - a)], ['to' + K, (1 - s) * a]]; };
    const lo = [fx - fw * 1.7, -.01, -fl * .5 - fw * 1.4], hi = [fx + fw * 1.7, shoe[K].top + .06, fl + fw * 1.3];
    add('shoe' + K, (x, y, z) => smax(shoe[K](x, y, z), .018 - y, .004), lo, hi, O.bare ? .0058 : .0095, wf, { color: O.bare ? 'glove' : 'shoe', tag: 'foot' + K });
    if (!O.bare)
 add('sole' + K, (x, y, z) => smax(smax(shoe[K](x, y, z) - .006, y - .026, .004), -y, .004), lo, [hi[0], .05, hi[2]], .0095, wf, { color: 'sole', tag: 'foot' + K }); }
  if (H || W) {
    const sleeve = H ? .135 : O.sleeve ?? S.ua + S.fa - .035, hem = S.hip[1] + (H ? -.005 : O.hem ?? .028), sg = H ? .012 : O.sg ?? .020;
    const fS = (x, y, z) => {
      const K = x < 0 ? 'R' : 'L', q = F.side[K], u = (x - q.sh[0]) * q.d[0] + (y - q.sh[1]) * q.d[1];
      const a = smax(arm[K].bare(x, y, z) - sg - (H ? .007 : .005) * ss(0, sleeve, u) - (O.flare || 0) * ss(.08, sleeve, u) + (O.cuff ? .55 * sg * ss(sleeve - .05, sleeve - .02, u) : 0), u - sleeve, .006), b = H ? Math.min(tr(x, y, z) - .013 - .010 * ss(1.0, hem, y), smin(smax(tr(x, y, z), S.hip[1] - .1 - y, .03), legs(x, y, z), .035) - .023) : O.gi ? smin(tr(x, y, z), smax(legs(x, y, z), y - S.hip[1] - .02, .04), .07) - sg - .016 * ss(S.hip[1] + .06, hem, y) : tr(x, y, z) - sg - (O.noFlare ? 0 : .012) * ss(S.trunk[2][0] + .05, hem, y);
      let v = smin(a, b, H ? .060 : .045); v = smax(v, hem + wave(x, z, .006) - y, .008);
      if (O.gi) { v = smax(v, nk + .010 - Math.hypot(x, z + .006), .004); if (z > -.02) v = smax(v, (y - (S.neckY - .235)) * .40 - Math.abs(x) * .92, .004); }
      if (O.vneck && z > -.01) v = smax(v, .072 - Math.hypot(x, (y - S.neckY - .012) * .9), .004);
      return H ? smax(v, nk + .006 - Math.hypot(x, z + .003), .004) : v;
    };
    const ex = sx + (sleeve + .08) * Q + .05;
    const wS = O.gi || O.long ? p => { const y = p[1], k = .78 * ss(S.hip[1] + .06, S.hip[1] - .07, y) * ss(S.trunk[0][1] + .17, S.trunk[0][1] + .11, Math.abs(p[0])); if (k < .01) return wBody(p); const a = legW([p[0], Math.min(y, S.hip[1] - .07), p[2]])[1]; return [...wBody(p).map(([b, w]) => [b, w * (1 - k)]), ...a.map(([b, w]) => [b, w * k])]; } : wBody, eb = (O.flare || 0) + (O.sg || 0) + (O.deep || 0);
    add('shirt', fS, [-ex - eb, Math.min(hem, sy - (sleeve + .1) * Q) - .04 - eb, -.2 - eb], [ex + eb, sy + .16 + eb, .2 + eb], H ? .0095 : O.sres || .013, wS, { color: 'shirt' });
    if (H) { // collar band
      add('collar', (x, y, z) => smax(Math.abs(Math.hypot(x, z + .003) - (nk + .0135)) - .0105, Math.abs(y - (S.neckY + .024)) - .021, .008), [-.11, S.neckY - .02, -.11], [.11, S.neckY + .06, .11], .0052, rigid('chest'), { color: 'collar' });
      const q = F.side.L, wb = V.mad(q.wr, q.d, -.035); // wristband, the accent
      add('band', (x, y, z) => { const u = V.dot([x - wb[0], y - wb[1], z], q.d); return smax(arm.L.bare(x, y, z) - .009, Math.abs(u) - .017, .006); }, V.add(wb, [-.07, -.07, -.07]), V.add(wb, [.07, .07, .07]), .005, rigid('faL'), { color: 'accent' });
    } else {
      if (!O.noCollar) add('collar', (x, y, z) => { const q = Math.hypot(x, z * .95), c = y - S.neckY; return smax(Math.abs(q - (nk + .018 + (O.sg ? .012 : 0) + c * .3)) - .011, Math.abs(c - .028) - .035 * (O.collarH || 1), .008); }, [-.12, S.neckY - .06, -.13], [.12, S.neckY + .09, .13].map(v => v + .02), .008, rigid('neck'), { color: O.collarC || 'trousers' });
      if (!O.noBelt) add('belt', (x, y, z) => smax(tr(x, y, z) - (O.beltOut || .038), Math.abs(y - (S.hip[1] + .07)) - .02, .008), [-.25, S.hip[1] + .02, -.2], [.25, S.hip[1] + .12, .2], .01, wLegs, { color: 'belt' });
    }
  }
  if (B) {
    const pec = [-1, 1].map(s => ellipsoid([s * .115, 1.575, .125], [.135, .095, .062])), belly = ellipsoid([0, 1.26, .05], [.17, .17, .135]);
    const torso = (x, y, z) => smin(smin(smin(tr(x, y, z), pec[0](x, y, z), .05), pec[1](x, y, z), .05), belly(x, y, z), .05);
        add('shirt', (x, y, z) => { let v = torso(x, y, z) - .013; const nk2 = (1 - Math.hypot(x / .118, (y - 1.92) / (z > 0 ? .275 : .20))) * .11; v = smax(v, nk2, .006); v = smax(v, Math.abs(x) - .226 + .34 * ss(1.52, 1.72, y) * .12, .008); return smax(v, 1.06 - y, .01); },
      [-.32, 1.02, -.26], [.32, 1.90, .28], .0105, wVest, { color: 'shirt' });
    for (const s of [-1, 1]) add('brace' + s, (x, y, z) => smax(torso(x, y, z) - .022, Math.abs(x - s * (.150 - .02 * ss(1.1, 1.7, y))) - .020, .005), [s * .14 - .05, 1.08, -.26], [s * .14 + .05, 1.90, .28], .0072, wVest, { color: 'belt' });
    add('belt', (x, y, z) => smax(smin(tr(x, y, z), belly(x, y, z), .05) - .028, Math.abs(y - 1.115) - .034, .010), [-.32, 1.04, -.26], [.32, 1.19, .28], .012, wLegs, { color: 'belt' });
    add('buckle', obox([0, 1.112, .195], [1, 0, 0], [0, 1, 0], [0, 0, 1], [.052, .042, .012], .008), [-.08, 1.05, .16], [.08, 1.18, .23], .007, wLegs, { color: 'metal' });
    for (const K of 'RL') { const q = F.side[K], c = V.mad(q.wr, q.d, -.075); add('bracer' + K, (x, y, z) => { const u = (x - c[0]) * q.d[0] + (y - c[1]) * q.d[1]; return smax(arm[K].bare(x, y, z) - .013, Math.abs(u) - .062, .008); }, V.add(c, [-.15, -.15, -.12]), V.add(c, [.15, .15, .12]), .0085, rigid('fa' + K), { color: 'belt' }); }
  }
  buildHead(F, add, rigid, neck);
}

// spread bone weights along the surface, so a raised arm bends the shoulder instead of tearing a corner out of it
function relaxW(m, bi, it) { const n = bi.length, nb = Array.from({ length: n }, () => []), I = m.idx; for (let i = 0; i < I.length; i += 3) for (const [a, b] of [[0, 1], [1, 2], [2, 0]]) nb[I[i + a]].push(I[i + b]); const names = [...new Set(bi.flatMap(w => w.map(a => a[0])))], K = names.length, ix = Object.fromEntries(names.map((k, i) => [k, i])); let A = new Float32Array(n * K), B2 = new Float32Array(n * K); bi.forEach((w, i) => w.forEach(([k, v]) => A[i * K + ix[k]] = v));
  for (let t = 0; t < it; t++) { for (let i = 0; i < n; i++) { const L = nb[i], c = L.length; for (let k = 0; k < K; k++) { let s = 0; for (let j = 0; j < c; j++) s += A[L[j] * K + k]; B2[i * K + k] = c ? A[i * K + k] * .4 + s / c * .6 : A[i * K + k]; } } [A, B2] = [B2, A]; }
  for (let i = 0; i < n; i++) { const w = names.map((k, j) => [k, A[i * K + j]]).filter(a => a[1] > .004).sort((a, b) => b[1] - a[1]).slice(0, 5), s = w.reduce((a, b) => a + b[1], 0); bi[i] = w.map(([k, v]) => [k, v / s]); } }

function buildHead(F, add, rigid) {
  const S = F.S, c = [0, S.headY, 0], R = S.headR;
  if (S.kind === 'hero') {
    add('head', ellipsoid(c, [R, R, R]), V.add(c, [-R - .03, -R - .03, -R - .03]), V.add(c, [R + .03, R + .03, R + .03]), .0135, rigid('head'), { color: 'head', face: { c, r: R } });
    // his mark: a small bolt that grows out of the skull
    const P = [[.004, R - .03, -.01], [-.030, R + .052, -.004], [.026, R + .058, .006], [-.012, R + .135, 0]].map(p => V.add(c, p));
    const k = [cone(P[0], P[1], .026, .019), cone(P[1], P[2], .0185, .0165), cone(P[2], P[3], .0165, .0035)];
    add('mark', (x, y, z) => Math.min(k[0](x, y, z), k[1](x, y, z), k[2](x, y, z)), V.add(c, [-.07, R - .06, -.05]), V.add(c, [.07, R + .16, .05]), .0055, p => { const a = ss(c[1] + R - .01, c[1] + R + .05, p[1]); return [['head', 1 - a], ['mark', a]]; }, { color: 'ink', project: 1 });
    return;
  }
  const B = S.kind === 'brute', k = S.o?.headK ?? (B ? 1 : .86), q = (x, y, z) => V.add(c, [x * k, y * k, z * k]);
  const cr = ellipsoid(q(0, .035, -.012), [.094 * k, .108 * k, .112 * k]), jaw = obox(q(0, -.062, .022), [1, 0, 0], [0, 1, 0], [0, 0, 1], [.068 * k, .052 * k, .066 * k], .030 * k), chin = ellipsoid(q(0, -.103, .062), [.040 * k, .026 * k, .030 * k]);
  const nose = cone(q(0, .022, .098), q(0, -.022, .124), .0125 * k, .0185 * k), nw = [-1, 1].map(s => ellipsoid(q(s * .016, -.026, .108), [.013 * k, .011 * k, .014 * k]));
  const brow = [-1, 1].map(s => cone(q(s * .012, .038, .101), q(s * .066, .046, .074), .0165 * k, .013 * k)), cheek = [-1, 1].map(s => ellipsoid(q(s * .058, -.012, .066), [.028 * k, .022 * k, .028 * k])), ear = [-1, 1].map(s => ellipsoid(q(s * .097, .004, -.008), [.014 * k, .032 * k, .022 * k]));
  const skull = (x, y, z) => { let v = smin(cr(x, y, z), jaw(x, y, z), .05 * k); v = smin(v, chin(x, y, z), .03 * k); for (const s of [0, 1]) { v = smin(v, brow[s](x, y, z), .018 * k); v = smin(v, cheek[s](x, y, z), .03 * k); } return v; };
  const head = (x, y, z) => { let v = smin(skull(x, y, z), nose(x, y, z), .012 * k); for (const s of [0, 1]) { v = smin(v, nw[s](x, y, z), .008 * k); v = smin(v, ear[s](x, y, z), .008 * k); } return v; };
  add('head', head, q(-.13, -.15, -.15), q(.13, .17, .17), B ? .0062 : .009, rigid('head'), { color: 'skin', face: { c, r: .13 * k } });
  if (S.o?.hair) return dressHead(F, add, rigid, { c, k, q, cr, jaw, chin }, S.o);
  const chunk = (x, y, z, a) => a * (Math.abs(((Math.atan2(x, z) * 9 / Math.PI + 10) % 1) - .5) - .25);
  if (B) {
    // hair: one cut shape, swept back; shaved sides; full angular beard
    const top = [cone(q(0, .125, .070), q(0, .150, -.02), .040, .052), cone(q(0, .150, -.02), q(0, .085, -.13), .052, .040), cone(q(-.03, .118, .066), q(-.036, .125, -.07), .036, .042), cone(q(.03, .118, .066), q(.036, .125, -.07), .036, .042), cone(q(0, .085, -.13), q(0, .035, -.165), .034, .010)];
    add('hair', (x, y, z) => { let v = 9; for (const t of top) v = smin(v, t(x, y, z), .02); v += .006 * Math.sin(x * 210 / 1); return smin(v, smax(cr(x, y, z) - .005, .055 * k + c[1] - y - (z > .02 ? -.06 : .06), .01), .01); }, q(-.13, -.06, -.24), q(.13, .24, .15), .0068, rigid('head'), { color: 'hair' });
    const lip = [-1, 1].map(s => cone(q(s * .006, -.046, .112), q(s * .050, -.070, .082), .0125, .008));
    add('beard', (x, y, z) => {
      const lx = x - c[0], ly = y - c[1], lz = z - c[2]; let v = smin(jaw(x, y, z), chin(x, y, z), .03) - .013 - .0035 * Math.sin(lx * 260) ;
      v = smin(v, cone0(lx, ly, lz), .04); const line = -.052 + 2.2 * Math.max(0, Math.abs(lx) - .046) + (lz < .02 ? .05 : 0); v = smax(v, ly - line, .006);
      const mouth = Math.hypot(lx / .043, (ly + .070) / .0185) - 1; if (lz > .05) v = smax(v, -mouth * .012, .003);
      return Math.min(v, lip[0](x, y, z), lip[1](x, y, z));
    }, q(-.13, -.25, -.08), q(.13, .06, .17), .0062, rigid('head'), { color: 'hair' });
  } else {
    add('hair', (x, y, z) => smax(cr(x, y, z) - .010, (z - c[2] > .03 ? .062 : -.02) * k + c[1] - y, .01), q(-.14, -.06, -.16), q(.14, .18, .15), .010, rigid('head'), { color: 'hair' });
    add('cap', (x, y, z) => smin(smax(ellipsoid(q(0, .075, -.012), [.112 * k, .085 * k, .125 * k])(x, y, z), c[1] + .068 * k - y, .008), smax(ellipsoid(q(0, .074, .085), [.080 * k, .012 * k, .075 * k])(x, y, z), 0 * x - 1, .001), .006), q(-.15, .03, -.17), q(.15, .20, .21), .009, rigid('head'), { color: 'cap' });
  }
}
// hair and beards for everybody who is not the docker or a plain worker
function dressHead(F, add, rigid, { c, k, q, cr, jaw, chin }, o) {
  const L = f => (x, y, z) => f((x - c[0]) / k, (y - c[1]) / k, (z - c[2]) / k) * k, E = (a, r) => ellipsoid(a, r), hr = o.hres || .0085, put = (n, f, lo, hi, col = 'hair', bone = 'head') => add(n, L(f), q(...lo), q(...hi), hr, rigid(bone), { color: col });
  const shell = E([0, .040, -.014], [.112, .118, .128]), open = E([0, -.050, .135], [.086, .112, .115]);
  const H = {
    mop: () => { const s2 = E([0, .044, -.012], [.124, .126, .138]), tuft = [cone([.02, .14, 0], [.05, .195, -.01], .028, .004), cone([-.02, .15, .02], [-.045, .205, .03], .026, .003), cone([-.06, .12, -.03], [-.115, .150, -.05], .028, .004)]; put('hair', (x, y, z) => { const a = Math.atan2(x, z); let v = s2(x, y, z) - .0045 * Math.sin(a * 15) * ss(.16, .06, y); v = smax(v, -open(x * .90, y - .020 + .010 * Math.sin(x * 105 + 1) + .008 * Math.sin(x * 47), z), .006); v = smax(v, -.092 + .012 * Math.sin(a * 11) - y, .006); for (const t of tuft) v = smin(v, t(x, y, z), .018); return v; }, [-.17, -.14, -.18], [.17, .24, .16]); },
    bald: () => put('hair', (x, y, z) => { const a = Math.atan2(x, z); return smax(smax(E([0, .02, -.016], [.110, .112, .126])(x, y, z) - .003 * Math.sin(a * 22 + y * 60), Math.abs(y - .002) - .044, .010), z - .012, .008); }, [-.15, -.08, -.17], [.15, .08, .05]),
    slick: () => { const bun = E([0, .112, -.112], [.032, .032, .034]); put('hair', (x, y, z) => { let v = shell(x, y, z) + .003 - .0022 * Math.sin(Math.atan2(x, y + .03) * 24); v = smax(v, -E([0, -.022, .112], [.112, .124, .126])(x, y, z), .005); v = smax(v, -.048 - y, .006); return smin(v, bun(x, y, z), .016); }, [-.15, -.08, -.18], [.15, .18, .15]); put('tie', (x, y, z) => smax(Math.abs(Math.hypot(x, y - .118) - .018) - .006, Math.abs(z + .138) - .010, .003), [-.04, .08, -.17], [.04, .16, -.11], 'belt'); },
    fade: () => put('hair', (x, y, z) => smax(E([0, .044, -.014], [.104, .114, .120])(x, y, z), -E([0, -.036, .128], [.098, .108, .100])(x, y, z), .006) + (y < .0 ? -y * .4 : 0), [-.14, -.10, -.17], [.14, .19, .14]),
    long: () => put('hair', (x, y, z) => { const a = Math.atan2(x, z); let v = smin(shell(x, y, z), cone([0, .02, -.045], [0, -.20, -.050], .100, .078)(x, y, z), .05) - .003 * Math.sin(a * 17); return smax(v, -smin(open(x, y, z), cone([0, -.10, .13], [0, -.30, .13], .10, .12)(x, y, z), .04), .006); }, [-.17, -.30, -.19], [.17, .20, .15]),
    bun: () => put('hair', (x, y, z) => smin(smax(shell(x, y, z) - .0025 * Math.sin(Math.atan2(x, y) * 20), -open(x, y - .010, z), .006), E([0, .175, -.030], [.044, .040, .044])(x, y, z), .010) + Math.max(0, -.07 - y) * 2, [-.15, -.12, -.17], [.15, .24, .15]),
    mohawk: () => put('hair', (x, y, z) => { const a = Math.atan2(y, z); return smax(smax(Math.hypot(y - .02, z + .012) - .185 - .018 * Math.abs(Math.sin(a * 9)), Math.abs(x) - .017, .006), -(cr0(x, y, z) + .006), .004) + (y < .02 ? .05 : 0); }, [-.05, .0, -.24], [.05, .26, .22]),
    afro: () => put('hair', (x, y, z) => smax(E([0, .070, -.020], [.160, .150, .160])(x, y, z) - .006 * Math.sin(x * 70) * Math.sin(y * 70) * Math.sin(z * 70), -E([0, -.050, .150], [.088, .115, .130])(x, y, z), .008), [-.20, -.12, -.21], [.20, .25, .17]),
    hood: () => put('hood', (x, y, z) => smax(smin(E([0, .030, -.020], [.142, .150, .150])(x, y, z), cone([0, -.10, -.03], [0, -.17, -.03], .12, .12)(x, y, z), .05), -E([0, -.030, .150], [.090, .125, .130])(x, y, z), .008), [-.19, -.32, -.21], [.19, .21, .16], 'shirt'),
    none: () => {},
  }, cr0 = E([0, .035, -.012], [.094, .108, .112]);
  H[o.hair]();
  if (o.beard) { const long = o.beard === 'long' ? .13 : 0, lip = [-1, 1].map(s => cone(q(s * .006, -.046, .112), q(s * .052, -.074, .080), .0135 * k, .008 * k)), tip = cone(q(0, -.10, .058), q(0, -.150 - long, .072 + long * .2), .050 * k, (long ? .006 : .030) * k), out = o.beard === 'thin' ? .006 : .017;
    add('beard', (x, y, z) => { const lx = (x - c[0]) / k, ly = (y - c[1]) / k, lz = (z - c[2]) / k; let v = smin(jaw(x, y, z), chin(x, y, z), .03) - (out + .003 * Math.sin(lx * 170 + 1)) * k; if (o.beard !== 'thin') v = smin(v, tip(x, y, z), .04); const line = -.050 + 2.0 * Math.max(0, Math.abs(lx) - .046) + (lz < .02 && !long ? .05 : 0); v = smax(v, (ly - line) * k, .006); if (long) v = smax(v, (.034 - lz) * k, .008); if (lz > .05) v = smax(v, -(Math.hypot(lx / .036, (ly + .070) / .014) - 1) * .012 * k, .003); return Math.min(v, lip[0](x, y, z), lip[1](x, y, z)); }, q(-.14, -.20 - long, -.08), q(.14, .06, .18), o.hres || .0085, rigid('head'), { color: 'hair' }); }
}
const _bc = cone([0, -.10, .062], [0, -.205, .066], .046, .010); const cone0 = (x, y, z) => _bc(x, y, z);

// ------------------------------------------------------------------ pose
const rx = a => { const c = Math.cos(a), s = Math.sin(a); return [[1, 0, 0], [0, c, s], [0, -s, c]]; };
const ry = a => { const c = Math.cos(a), s = Math.sin(a); return [[c, 0, -s], [0, 1, 0], [s, 0, c]]; };
const rz = a => { const c = Math.cos(a), s = Math.sin(a); return [[c, s, 0], [-s, c, 0], [0, 0, 1]]; };
const mv = (m, v) => [m[0][0] * v[0] + m[1][0] * v[1] + m[2][0] * v[2], m[0][1] * v[0] + m[1][1] * v[1] + m[2][1] * v[2], m[0][2] * v[0] + m[1][2] * v[1] + m[2][2] * v[2]];
const mm = (a, b) => [mv(a, b[0]), mv(a, b[1]), mv(a, b[2])];
const D = Math.PI / 180;
export const euler = e => mm(ry(e[1] * D), mm(rx(e[0] * D), rz(e[2] * D))); // [pitch forward, yaw, roll] degrees
const trans = m => [[m[0][0], m[1][0], m[2][0]], [m[0][1], m[1][1], m[2][1]], [m[0][2], m[1][2], m[2][2]]];
export { mv, mm, frame };

export const FINGERS = {
  relaxed: { c: [[14, 20, 14], [17, 24, 16], [20, 26, 18], [24, 28, 20]], th: [[.80, .50, .33], [.90, .30, .32], [.95, .18, .28]] },
  open: { c: [[4, 6, 4], [2, 5, 4], [3, 6, 4], [6, 8, 6]], th: [[.62, .74, .26], [.72, .66, .2], [.80, .58, .16]] },
  splay: { c: [[-8, 14, 10], [-10, 12, 10], [-8, 14, 12], [-4, 18, 14]], th: [[.40, .86, .30], [.58, .78, .2], [.72, .66, .2]] },
  fist: { c: [[78, 98, 62], [80, 100, 62], [82, 100, 62], [84, 100, 62]], th: [[.72, .42, .55], [.60, -.25, .76], [.30, -.90, .30]] },
};

export function solve(F, P) {
  const S = F.S, B = F.bones, W = {}, log = {};
  const set = (n, o, f) => { W[n] = { o, f }; };
  const root = mm(ry((P.yaw || 0) * D), euler(P.pelvisRot || [0, 0, 0]));
  const rel = (a, b) => V.sub(B[b].o, B[a].o);
  const I = [[1, 0, 0], [0, 1, 0], [0, 0, 1]]; const R = {};
  const put = (n, o, m) => { R[n] = { o, m }; set(n, o, B[n].f.map(v => mv(m, v))); };
  put('pelvis', P.pelvis, root);
  const sp = mm(root, euler(P.spine || [0, 0, 0])); put('spine', V.add(P.pelvis, mv(root, rel('pelvis', 'spine'))), sp);
  const ch = mm(sp, euler(P.chest || [0, 0, 0])); put('chest', V.add(R.spine.o, mv(sp, rel('spine', 'chest'))), ch);
  const no = V.add(R.chest.o, mv(ch, rel('chest', 'neck')));
  let hm = mm(ch, euler(P.head || [0, 0, 0]));
  if (P.look) { // face a world direction
    const z = V.norm(P.look), x = V.norm(V.cross([0, 1, 0], z)), y = V.cross(z, x); hm = mm([x, y, z], rz((P.headRoll || 0) * D));
  }
  const half = (a, b) => { const z = V.norm(V.add(a[2], b[2])), y0 = V.norm(V.add(a[1], b[1])), x = V.norm(V.cross(y0, z)); return [x, V.cross(z, x), z]; };
  const nm = half(ch, hm); put('neck', no, nm); put('head', V.add(no, mv(nm, rel('neck', 'head'))), hm); put('mark', V.add(R.head.o, mv(hm, rel('head', 'mark'))), P.hair ? mm(hm, euler(P.hair)) : hm);
  for (const K of 'RL') {
    const q = F.side[K], cl = P['clav' + K] || [0, 0, 0];
    const sh = V.add(R.chest.o, mv(ch, V.add(V.sub(q.sh, B.chest.o), cl)));
    const H = P['hand' + K]; let wr, d, t;
    if (H.local) { wr = V.add(sh, mv(ch, [H.local[0] * q.s, H.local[1], H.local[2]])); d = mv(ch, [H.d[0] * q.s, H.d[1], H.d[2]]); t = mv(ch, [H.t[0] * q.s, H.t[1], H.t[2]]); } else { wr = H.w; d = H.d; t = H.t; }
    d = V.norm(d); t = V.norm(V.sub(t, V.mul(d, V.dot(t, d)))); let n = V.mul(V.cross(d, t), q.s);
    const pole = H.local ? mv(ch, [(H.pole || [.3, -.4, -1])[0] * q.s, (H.pole || [.3, -.4, -1])[1], (H.pole || [.3, -.4, -1])[2]]) : H.pole;
    const [mid, end, over] = ik(sh, wr, S.ua, S.fa, pole); log['over' + K] = over;
    if (H.soft) { const f = V.norm(V.sub(end, mid)), an = Math.acos(clamp(V.dot(f, d), -1, 1)) / D; if (an > 50) { d = V.norm(V.lerp(f, d, 50 / an * .92)); t = V.norm(V.sub(t, V.mul(d, V.dot(t, d)))); n = V.mul(V.cross(d, t), q.s); } }
    const ax = V.norm(V.sub(mid, sh)), bx = V.norm(V.sub(end, mid));
    let e = V.sub(mid, V.lerp(sh, end, .5)); if (V.len(e) < .004) e = pole;
    set('ua' + K, sh, frame(ax, e)); const fe = frame(bx, e)[1], ft = frame(bx, V.mul(t, -1))[1];
    set('fa' + K, mid, frame(bx, V.dot(fe, ft) < -.8 ? fe : V.add(fe, V.mul(ft, .9)))); set('ha' + K, end, [d, t, n]);
    log['wrist' + K] = Math.acos(clamp(V.dot(bx, d), -1, 1)) / D; log['elbow' + K] = 180 - Math.acos(clamp(V.dot(ax, bx), -1, 1)) / D;
    const fp = P['fingers' + K] || FINGERS.relaxed, w = p => V.add(end, V.add(V.add(V.mul(d, p[0] * S.hand), V.mul(t, p[1] * S.hand)), V.mul(n, p[2] * S.hand))), wv = p => V.add(V.add(V.mul(d, p[0]), V.mul(t, p[1])), V.mul(n, p[2]));
    FING.forEach((r, i) => { const g = q.fingers[i]; let o = g.P[0], a = 0; for (let j = 0; j < 3; j++) { a += fp.c[i][j] * D; const k = 1 - .75 * clamp(a / 1.5, 0, 1); const y = r[3] * D * k; const bd = [Math.cos(y), Math.sin(y), 0], dir = [bd[0] * Math.cos(a), bd[1], bd[0] * Math.sin(a)], dn = V.norm(dir); let sd = V.norm(V.sub([0, 1, 0], V.mul(dn, dn[1]))); const nn = V.cross(dn, sd); set(`f${i}${j}${K}`, w(o), [wv(dn), wv(sd), wv(nn)]); o = V.mad(o, dn, r[4 + j]); } });
    { let o = THUMB.base; for (let j = 0; j < 3; j++) { const dn = V.norm(fp.th[j]), sd = V.norm(V.sub([0, 0, 1], V.mul(dn, dn[2]))), nn = V.cross(dn, sd); set(`t${j}${K}`, w(o), [wv(dn), wv(sd), wv(nn)]); o = V.mad(o, dn, THUMB.seg[j]); } }
    const ftp = P['foot' + K], fy = (ftp.yaw || 0) * D, pit = (ftp.pitch || 0) * D; // pitch > 0: heel up
    const fm = mm(ry(fy), rx(pit)), toe = [0, .03, S.foot[0] * .95];
    const an = !ftp.p ? null : pit > 0 ? V.add([ftp.p[0], (ftp.y || 0), ftp.p[1]], V.add(mv(ry(fy), toe), mv(fm, V.sub([0, S.ankle, 0], toe)))) : V.add([ftp.p[0], (ftp.y || 0), ftp.p[1]], mv(fm, [0, S.ankle, 0]));
    const hip = V.add(P.pelvis, mv(root, V.sub(q.hip, B.pelvis.o)));
    if (ftp.local || ftp.w) { const g = v => mv(root, [v[0] * q.s, v[1], v[2]]), wv2 = ftp.world ? v => v : g, tgt = ftp.w || V.add(hip, g(ftp.local)), pl = wv2(ftp.pole || [0, .2, 1]), [k2, a2, l2] = ik(hip, tgt, S.thL, S.shL, pl); log['legover' + K] = ftp.free ? 0 : l2; const d2 = V.sub(k2, V.lerp(hip, a2, .5)), p2 = V.len(d2) < .012 ? pl : d2, fz = V.norm(wv2(ftp.f || [0, 0, 1])), fr2 = frame(fz, wv2(ftp.u || [0, 1, 0]));
      set('th' + K, hip, frame(V.sub(k2, hip), p2)); set('sh' + K, k2, frame(V.sub(a2, k2), p2)); set('ft' + K, a2, fr2); const c2 = (ftp.curl || 0) * D, tf = V.add(V.mul(fr2[0], Math.cos(c2)), V.mul(fr2[1], Math.sin(c2))); set('to' + K, V.add(a2, V.add(V.mul(fr2[0], S.foot[0] * .95), V.mul(fr2[1], .03 - S.ankle))), frame(tf, V.sub(V.mul(fr2[1], Math.cos(c2)), V.mul(fr2[0], Math.sin(c2))))); continue; }
    const [kn, ae, lo] = ik(hip, an, S.thL, S.shL, V.add(mv(ry(fy), [0, 0, 1]), V.mul(mv(root, [0, 0, 1]), .5))); log['legover' + K] = lo;
    const kd = V.sub(kn, V.lerp(hip, ae, .5)), kp = V.len(kd) < .01 ? mv(ry(fy), [0, 0, 1]) : kd;
    set('th' + K, hip, frame(V.sub(kn, hip), kp)); set('sh' + K, kn, frame(V.sub(ae, kn), kp));
    set('ft' + K, ae, frame(fm[2], fm[1])); const tm = pit > 0 ? ry(fy) : fm; set('to' + K, V.add(ae, mv(fm, V.sub(toe, [0, S.ankle, 0]))), frame(tm[2], tm[1]));
  }
  const M = {};
  for (const n in W) { const bf = trans(B[n].f), wf = W[n].f; // wf * bf^T : columns
    const r = [0, 1, 2].map(i => { const e = [bf[i][0], bf[i][1], bf[i][2]]; return V.add(V.add(V.mul(wf[0], e[0]), V.mul(wf[1], e[1])), V.mul(wf[2], e[2])); });
    M[n] = [r, V.sub(W[n].o, mv(r, B[n].o))]; }
  return { M, W, R, log };
}
function ik(a, b, l1, l2, pole) {
  let v = V.sub(b, a), L = V.len(v), over = Math.max(0, L - (l1 + l2)); const u = V.norm(v); L = clamp(L, Math.abs(l1 - l2) + .02, (l1 + l2) * .9995);
  const x = (l1 * l1 - l2 * l2 + L * L) / (2 * L), h = Math.sqrt(Math.max(0, l1 * l1 - x * x));
  let p = V.sub(pole, V.mul(u, V.dot(pole, u))); p = V.len(p) < 1e-4 ? [0, -1, 0] : V.norm(p);
  return [V.mad(V.mad(a, u, x), p, h), V.mad(a, u, L), over];
}
// skin the mesh on the processor: the checks read the same vertices the picture does
export function skin(F, pose, only) {
  for (const p of F.parts) {
    if (only && !only(p)) continue;
    const n = p.pos.length / 3, P = p.wp || (p.wp = new Float32Array(n * 3)), N = p.wn || (p.wn = new Float32Array(n * 3));
    for (let i = 0; i < n; i++) {
      const x = p.pos[i * 3], y = p.pos[i * 3 + 1], z = p.pos[i * 3 + 2], a = p.nor[i * 3], b = p.nor[i * 3 + 1], c = p.nor[i * 3 + 2];
      let X = 0, Y = 0, Z = 0, A = 0, Bb = 0, C = 0; const w = p.bi[i];
      for (let j = 0; j < w.length; j++) { const [m, t] = pose.M[w[j][0]], k = w[j][1];
        X += k * (m[0][0] * x + m[1][0] * y + m[2][0] * z + t[0]); Y += k * (m[0][1] * x + m[1][1] * y + m[2][1] * z + t[1]); Z += k * (m[0][2] * x + m[1][2] * y + m[2][2] * z + t[2]);
        A += k * (m[0][0] * a + m[1][0] * b + m[2][0] * c); Bb += k * (m[0][1] * a + m[1][1] * b + m[2][1] * c); C += k * (m[0][2] * a + m[1][2] * b + m[2][2] * c); }
      const l = Math.hypot(A, Bb, C) || 1; P[i * 3] = X; P[i * 3 + 1] = Y; P[i * 3 + 2] = Z; N[i * 3] = A / l; N[i * 3 + 1] = Bb / l; N[i * 3 + 2] = C / l;
    }
  }
}
