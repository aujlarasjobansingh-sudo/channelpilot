"""Sheru's realistic head. Sculpted in centimetres (x = his left, -y = front, z = up, origin = eye level), scaled by CM."""
import numpy as np
import model as M
from model import V, ln, sph, ell, cap, smin, smax

CM, ORG = .0120, V(0, -.010, 1.580)
EYE, ER = V(3.25, -6.75, 0), 1.28
LOOKS = {   # smile 0..1, mouth opening (cm), lid heights, brow lift, cheek raise
    "normal": dict(sm=.55, op=.0, hu=.60, hl=.40, ck=.35),
    "creepy": dict(sm=1.0, op=1.75, hu=.84, hl=.56, ck=.85),
    "ghost":  dict(sm=1.25, op=2.1, hu=1.02, hl=.74, ck=.7)}

def mouth2d(x, z, L):
    """Signed 'distance' to the mouth opening in the face plane (negative = inside)."""
    w = 2.55 + 1.55 * L["sm"]; t = np.clip(np.abs(x) / w, 0, 1.6)
    mid = -6.75 + 1.25 * L["sm"] * t ** 2 - .10 * L["sm"]
    h = (.5 * L["op"] + .02) * np.sqrt(np.clip(1 - t ** 2.4, 0, 1))
    return np.maximum(np.abs(z - mid) - h, (np.abs(x) - w) * .9), mid, w

def eye2d(ax, z, L):
    u = np.clip((ax - EYE[0]) / 1.50, -1.3, 1.3); tilt = .10 * u
    return np.maximum(z - tilt - L["hu"] * (1 - np.abs(u) ** 2.2), tilt - L["hl"] * (1 - u ** 2) - z) * .85

def skull(P, L):
    """Face without eye / mouth openings."""
    A = np.stack([np.abs(P[..., 0]), P[..., 1], P[..., 2]], -1)
    d = ell(P, V(0, 1.4, 3.3), (7.5, 9.3, 8.1))
    d = smin(d, ell(P, V(0, -2.4, -2.8), (6.25, 6.5, 8.0)), 2.6)
    d = smin(d, cap(A, V(4.9, .6, -5.6), V(1.3, -6.1, -9.7), 1.75, 1.75), 2.4)
    d = smin(d, ell(P, V(0, -7.1, -9.9), (1.9, 1.6, 1.5)), 1.5)                          # chin
    d = smin(d, ell(P, V(0, -6.1, -6.3), (3.5, 2.9, 2.9)), 1.6)                          # muzzle
    d = smin(d, ell(A, V(4.2, -5.75, -2.5 + .5 * L["ck"]), (2.1, 1.7 + .45 * L["ck"], 1.5)), 1.5)   # cheekbones
    d = smin(d, cap(A, V(1.3, -7.75, 1.75), V(4.9, -6.35, 1.85), .95, .8), 1.2)         # brow ridge
    d = smax(d, -ell(A, V(3.1, -9.0, -.05), (2.0, 1.75, 1.15)), 1.1)                    # sockets
    n = smin(cap(P, V(0, -8.1, .9), V(0, -10.5, -3.1), .62, .78), sph(P, V(0, -10.75, -3.45), .98), .6)
    n = smin(n, ell(A, V(1.22, -9.55, -3.85), (.72, .95, .68)), .45)
    n = smax(n, -ell(A, V(.62, -10.1, -4.55), (.36, .62, .42)), .22)
    d = smin(d, n, .75)
    fold = ln(np.stack([A[..., 0] - np.interp(A[..., 2], [-6.5, -3.9], [4.0 + .7 * L["sm"], 1.9]), 0 * A[..., 0], 0 * A[..., 0]], -1))
    d = d + .28 * L["ck"] * np.exp(-(fold / .33) ** 2) * (A[..., 2] > -7) * np.clip((-3.4 - A[..., 2]) * 1.5, 0, 1) * (A[..., 1] < -3)
    return d

def f_head(W, L):
    P = (W - ORG) / CM; A = np.stack([np.abs(P[..., 0]), P[..., 1], P[..., 2]], -1)
    d0 = skull(P, L); front = A[..., 1] < -3
    m, mid, w = mouth2d(P[..., 0], P[..., 2], L)
    lipw = np.where(P[..., 2] > mid, .42, .56) * np.sqrt(np.clip(1.15 - (A[..., 0] / w) ** 2, .02, 1))
    lips = np.maximum(d0 - .30 * np.sqrt(np.clip(1.1 - (A[..., 0] / w) ** 2, 0, 1)), m - lipw)
    d = np.where(front, smin(d0, lips, .28), d0)
    d = np.where(front, smax(d, -np.maximum(m, -(d0 + 3.2)), .12), d)                     # open mouth
    e = eye2d(A[..., 0], A[..., 2], L); E = sph(A, EYE, 0)
    lid = smax(E - 1.52, -np.maximum(e, A[..., 1] - EYE[1]), .07)
    d = smin(d, lid, .30)
    d = smax(d, -np.maximum(e, E - 2.3), .07); d = smax(d, -(E - ER - .02), .04)
    q = A - V(7.35, 1.1, -1.2); q = q @ np.array([[.90, -.43, 0], [.43, .90, 0], [0, 0, 1]])   # ears
    ear = ell(q, V(0, 0, 0), (.62, 1.75, 3.0)); ear = smin(ear, ell(q, V(0, -.2, -2.2), (.5, .95, .95)), .5)
    ear = smax(ear, -ell(q, V(.75, -.15, .25), (.62, 1.15, 2.1)), .25)
    ear = smin(ear, ell(q, V(.25, -1.35, -.5), (.4, .42, .65)), .25)
    d = smin(d, ear, .45) * CM
    nk = cap(W, V(0, .020, 1.26), V(0, .012, 1.50), .061, .055)
    nk = smin(nk, cap(np.stack([np.abs(W[..., 0]), W[..., 1], W[..., 2]], -1), V(.02, .035, 1.385), V(.095, .022, 1.300), .026, .024), .03)   # trapezius
    nk = smin(nk, ell(W, V(0, -.040, 1.398), (.009, .009, .013)), .020)                     # adam's apple
    return smin(d, nk, .022)

def f_teeth(W, L):
    P = (W - ORG) / CM; x, z = P[..., 0], P[..., 2]
    d0 = skull(P, L); m, mid, w = mouth2d(x, z, L)
    gap = mid - .30 * L["op"] - .02
    s = smax(np.abs(d0 + 1.0) - .32, np.maximum(np.abs(z - gap) - 1.25, np.abs(x) - 3.9), .1)
    k = np.array([0, .88, 1.60, 2.30, 2.95, 3.55]); g = np.min(np.abs(np.abs(x)[..., None] - k), -1)
    s = s + .11 * np.exp(-(g / .055) ** 2) + .13 * np.exp(-((z - gap) / .07) ** 2)
    s = s + np.where((x > .88) & (x < 1.60) & (z > gap), .16, 0)                          # one tooth sits back: funny grin
    return s * CM

def colours(v, L):
    """Vertex masks: lip, mouth interior, flush, beard shadow, scalp."""
    P = (v - ORG) / CM; x, y, z = P.T; ax = np.abs(x); d0 = skull(P, L); m, mid, w = mouth2d(x, z, L)
    s = lambda t, a, b: np.clip((t - a) / (b - a), 0, 1)
    front = s(-y, 3, 4)
    lip = s(-m, -.62, -.42) * front * s(1.03 - ax / w, 0, .08)
    inner = s(-d0, .55, .95) * front * (z < -3)
    bl = lambda c, r: np.exp(-(((P - V(*c)) / r) ** 2).sum(1))
    Q = P.copy(); Q[:, 0] = ax; bq = lambda c, r: np.exp(-(((Q - V(*c)) / r) ** 2).sum(1))
    flush = np.clip(.8 * bq((4.6, -6.2, -3.4), 2.0) + .9 * bl((0, -10.8, -3.6), 1.3) + .8 * bq((7.9, 1, -1.5), 2.2), 0, 1)
    jaw = s(-z, 3.6 - 0, 5.6) * s(-y, -2.5, .5) * s(z, -13, -11.0)
    side = s(ax, 4.6, 5.6) * s(-y, -2, 0) * s(-z, -1, 1) * s(z, -13, -11)
    beard = np.clip(np.maximum(jaw * np.clip(1.15 - bq((4.0, -7, -4.2), 1.7), 0, 1), side), 0, 1) * s(m, .5, .9)
    dark = bq((3.25, -8.2, -1.25), (1.6, 1.5, .75)) + .7 * bq((3.2, -8.2, .6), (1.9, 1.5, .8))
    return dict(lip=lip, inner=inner, flush=flush, beard=beard, dark=np.clip(dark, 0, 1), scalp=s(hairline(P), -.5, .5))

def hairline(P):
    """> 0 where scalp hair grows."""
    y, z = P[..., 1], P[..., 2]
    line = np.interp(y, [-9, -6.5, -4.6, -3.0, -1.9, -1.0, 0, 2.8, 3.6, 6, 10], [7.3, 6.9, 5.2, 1.6, -2.2, -2.4, 2.2, 2.3, -2.5, -5.5, -6.0])
    return z - line

def build(look):
    L = LOOKS[look]
    lo, hi = ORG + V(-9.3, -12.6, -13.5) * CM, ORG + V(9.3, 11.5, 12.2) * CM; lo[2] = 1.28
    v, t = M.mesh(lambda P: f_head(P, L), lo, hi, .00205)
    r = dict(head_v=v, head_t=t, **{"c_" + k: a for k, a in colours(v, L).items()})
    if L["op"] > 0:
        lo, hi = ORG + V(-4.4, -10.5, -10) * CM, ORG + V(4.4, -2.5, -3.2) * CM
        r["teeth_v"], r["teeth_t"] = M.mesh(lambda P: f_teeth(P, L), lo, hi, .0011)
    return r

if __name__ == "__main__":
    import sys
    for k in sys.argv[2:]: np.savez(f"{sys.argv[1]}/head_{k}.npz", **build(k))
