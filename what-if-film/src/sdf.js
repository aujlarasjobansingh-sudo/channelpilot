// Distance functions and a surface-nets mesher. Everything in metres.
export const V = {
  add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]],
  sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
  mul: (a, s) => [a[0] * s, a[1] * s, a[2] * s],
  mad: (a, b, s) => [a[0] + b[0] * s, a[1] + b[1] * s, a[2] + b[2] * s],
  dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  len: a => Math.hypot(a[0], a[1], a[2]),
  norm: a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; },
  lerp: (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t],
};
export const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; };
export const smax = (a, b, k) => -smin(-a, -b, k);
export const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
export function cone(a, b, r1, r2) { // tapered capsule
  const bax = b[0] - a[0], bay = b[1] - a[1], baz = b[2] - a[2], l2 = bax * bax + bay * bay + baz * baz;
  return (x, y, z) => {
    const px = x - a[0], py = y - a[1], pz = z - a[2];
    const t = clamp((px * bax + py * bay + pz * baz) / l2, 0, 1);
    return Math.hypot(px - bax * t, py - bay * t, pz - baz * t) - (r1 + (r2 - r1) * t);
  };
}
export function ellipsoid(c, r) {
  const m = Math.min(...r);
  return (x, y, z) => {
    const px = (x - c[0]) / r[0], py = (y - c[1]) / r[1], pz = (z - c[2]) / r[2];
    const k0 = Math.hypot(px, py, pz), k1 = Math.hypot(px / r[0], py / r[1], pz / r[2]);
    return k1 < 1e-6 ? -m : k0 * (k0 - 1) / k1;
  };
}
// box in a local frame (ax, ay, az unit axes), rounded
export function obox(c, ax, ay, az, h, r) {
  return (x, y, z) => {
    const p = [x - c[0], y - c[1], z - c[2]];
    const qx = Math.abs(V.dot(p, ax)) - h[0] + r, qy = Math.abs(V.dot(p, ay)) - h[1] + r, qz = Math.abs(V.dot(p, az)) - h[2] + r;
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0), Math.max(qz, 0)) + Math.min(Math.max(qx, qy, qz), 0) - r;
  };
}
// trunk: ellipse cross-sections stacked on y. rows: [y, halfWidth, halfDepth, zOffset]
export function trunk(rows) {
  const n = rows.length;
  return (x, y, z) => {
    let i = 0; while (i < n - 2 && y > rows[i + 1][0]) i++;
    const A = rows[i], B = rows[i + 1]; let t = clamp((y - A[0]) / (B[0] - A[0]), 0, 1); t = t * t * (3 - 2 * t);
    const w = A[1] + (B[1] - A[1]) * t, d = A[2] + (B[2] - A[2]) * t, zo = (A[3] || 0) + ((B[3] || 0) - (A[3] || 0)) * t;
    const px = x / w, pz = (z - zo) / d, k0 = Math.hypot(px, pz), k1 = Math.hypot(px / w, pz / d);
    const side = k1 < 1e-6 ? -Math.min(w, d) : k0 * (k0 - 1) / k1;
    const cap = Math.max(rows[0][0] - y, y - rows[n - 1][0]);
    return smax(side, cap, 0.06);
  };
}

export function mesh(f, lo, hi, h, project = 2) {
  const nx = Math.ceil((hi[0] - lo[0]) / h) + 1, ny = Math.ceil((hi[1] - lo[1]) / h) + 1, nz = Math.ceil((hi[2] - lo[2]) / h) + 1;
  const g = new Float32Array(nx * ny * nz); let p = 0;
  for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) g[p++] = f(lo[0] + i * h, lo[1] + j * h, lo[2] + k * h);
  const id = new Int32Array(nx * ny * nz).fill(-1), pos = [], idx = [];
  const at = (i, j, k) => i + nx * (j + ny * k);
  const E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    const v = []; let m = 0;
    for (let c = 0; c < 8; c++) { const q = g[at(i + (c & 1), j + ((c >> 1) & 1), k + (c >> 2))]; v.push(q); if (q < 0) m |= 1 << c; }
    if (m === 0 || m === 255) continue;
    let sx = 0, sy = 0, sz = 0, n = 0;
    for (const [a, b] of E) if ((v[a] < 0) !== (v[b] < 0)) {
      const t = v[a] / (v[a] - v[b]);
      sx += (a & 1) + ((b & 1) - (a & 1)) * t; sy += ((a >> 1) & 1) + (((b >> 1) & 1) - ((a >> 1) & 1)) * t; sz += (a >> 2) + ((b >> 2) - (a >> 2)) * t; n++;
    }
    id[at(i, j, k)] = pos.length / 3;
    pos.push(lo[0] + (i + sx / n) * h, lo[1] + (j + sy / n) * h, lo[2] + (k + sz / n) * h);
  }
  const quad = (a, b, c, d, flip) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; flip ? idx.push(a, c, b, a, d, c) : idx.push(a, b, c, a, c, d); };
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const s = g[at(i, j, k)] < 0;
    if (s !== (g[at(i + 1, j, k)] < 0)) quad(id[at(i, j - 1, k - 1)], id[at(i, j, k - 1)], id[at(i, j, k)], id[at(i, j - 1, k)], !s);
    if (s !== (g[at(i, j + 1, k)] < 0)) quad(id[at(i - 1, j, k - 1)], id[at(i - 1, j, k)], id[at(i, j, k)], id[at(i, j, k - 1)], !s);
    if (s !== (g[at(i, j, k + 1)] < 0)) quad(id[at(i - 1, j - 1, k)], id[at(i, j - 1, k)], id[at(i, j, k)], id[at(i - 1, j, k)], !s);
  }
  const N = pos.length / 3, P = new Float32Array(pos), M = new Float32Array(N * 3), e = h * 0.25;
  for (let a = 0; a < N; a++) {
    let x = P[a * 3], y = P[a * 3 + 1], z = P[a * 3 + 2], gx, gy, gz;
    for (let it = 0; it <= project; it++) {
      gx = (f(x + e, y, z) - f(x - e, y, z)) / (2 * e); gy = (f(x, y + e, z) - f(x, y - e, z)) / (2 * e); gz = (f(x, y, z + e) - f(x, y, z - e)) / (2 * e);
      const l2 = gx * gx + gy * gy + gz * gz || 1;
      if (it < project) { const d = clamp(f(x, y, z) / l2, -h * 0.5, h * 0.5) * 0.9; x -= gx * d; y -= gy * d; z -= gz * d; }
    }
    const l = Math.hypot(gx, gy, gz) || 1;
    P[a * 3] = x; P[a * 3 + 1] = y; P[a * 3 + 2] = z; M[a * 3] = gx / l; M[a * 3 + 1] = gy / l; M[a * 3 + 2] = gz / l;
  }
  return { pos: P, nor: M, idx: new Uint32Array(idx) };
}
