"""Sheru - geometry. Every part is a signed-distance field turned into a smooth mesh (marching cubes),
so shapes blend cleanly. Metres, Z up, he faces -Y, his left side is +X. Rest pose = 45 deg A-pose."""
import numpy as np
from skimage import measure

V = lambda *a: np.array(a, float)
HZ = 1.395                                        # face centre height
SH = V(.188, .005, 1.300)                        # left shoulder
D = V(1, 0, -1) / np.sqrt(2)                     # arm direction in rest pose
PALM = V(-1, 0, -1) / np.sqrt(2)                 # palm normal in rest pose
EL, WR = SH + D * .275, SH + D * .530            # elbow, wrist
HIP, KN, AN = V(.086, 0, .85), V(.100, -.004, .480), V(.106, .006, .10)


# ---------------------------------------------------------------- sdf helpers (P = (...,3))
def ln(a): return np.sqrt((a * a).sum(-1))
def sph(P, c, r): return ln(P - c) - r
def ell(P, c, r):
    q = P - c; r = np.asarray(r, float)
    k0, k1 = ln(q / r), ln(q / r ** 2)
    return k0 * (k0 - 1) / np.maximum(k1, 1e-6)
def cap(P, a, b, r1, r2=None):
    r2 = r1 if r2 is None else r2
    ab = b - a; t = np.clip(((P - a) @ ab) / (ab @ ab), 0, 1)
    return ln(P - a - t[..., None] * ab) - (r1 + (r2 - r1) * t)
def smin(a, b, k):
    h = np.clip(.5 + .5 * (b - a) / k, 0, 1)
    return b + (a - b) * h - k * h * (1 - h)
def smax(a, b, k): return -smin(-a, -b, k)
def scale(P, s, c=V(0, 0, 0)): return (P - c) * np.asarray(s, float) + c
def chain(P, pts, rs, k=.008):
    d = None
    for i in range(len(pts) - 1):
        e = cap(P, V(*pts[i]), V(*pts[i + 1]), rs[i], rs[i + 1])
        d = e if d is None else smin(d, e, k)
    return d
def bez(a, b, c, n=7):
    t = np.linspace(0, 1, n)[:, None]
    return (1 - t) ** 2 * V(*a) + 2 * t * (1 - t) * V(*b) + t * t * V(*c)


# ---------------------------------------------------------------- parts
HC, HO, HSC = V(0, .014, 1.415), V(0, .014, 1.135), V(.660, .690, .745)     # new neck joint, old one, head scale
def to_local(P): return (P - HC) / HSC + HO
def to_world(p): return (np.asarray(p) - HO) * HSC + HC
def f_head(W):
    P = to_local(W); A = np.stack([np.abs(P[..., 0]), P[..., 1], P[..., 2]], -1)
    d = ell(P, V(0, .012, HZ + .012), (.232, .222, .228))
    d = smin(d, ell(P, V(0, -.022, HZ - .135), (.178, .172, .158)), .09)
    ear = ell(A, V(.236, .030, HZ - .022), (.030, .046, .060))
    ear = smax(ear, -ell(A, V(.262, .012, HZ - .020), (.022, .026, .036)), .012)
    d = smin(d, ear, .014)
    d = smin(d, ell(P, V(0, -.222, HZ - .055), (.029, .034, .030)), .016)    # nose
    return smin(d * .69, cap(W, V(0, .018, 1.27), V(0, .014, 1.46), .056, .053), .022)


HAIRLINE = ([-.26, -.13, -.085, -.064, -.030, -.012, .060, .085, .16, .26],
            [.172, .165, .125, -.020, -.026, .062, .062, -.060, -.125, -.14])
def f_hair(W):
    P = to_local(W); ax = np.abs(P[..., 0]); A = np.stack([ax, P[..., 1], P[..., 2]], -1); O = V(0, 0, HZ)
    shell = ell(P, V(0, .020, HZ + .020), (.245, .236, .240))
    line = np.interp(P[..., 1], *HAIRLINE) + HZ
    d = smax(shell, (line - P[..., 2]) * .62, .012)
    # full volume on top, short faded sides; chunky locks sweep from his right-front to his left-back
    top = smax(ell(P, V(.005, .000, HZ + .190), (.196, .205, .112)), HZ + .150 - P[..., 2], .02)
    L = []
    for i, x in enumerate((-.150, -.088, -.022, .046, .108)):          # front quiff
        up = (.292, .322, .330, .312, .276)[i]
        L.append(((x, -.135, .186), (x - .045, -.232, up), (x + .120, -.085, up + .004), .046, .050, .012))
    for i, (x, y) in enumerate(((-.135, -.01), (-.065, .03), (.010, .02), (.080, .03))):   # second row
        L.append(((x, y - .05, .235), (x - .01, y, .335 - .2 * abs(x + .01)), (x + .120, y + .085, .262 - .35 * max(0, x)), .044, .046, .012))
    for i, x in enumerate((-.120, -.045, .035, .110)):                  # crown falling to the back
        L.append(((x, .07, .215), (x * 1.1, .185, .235), (x * 1.25 + .02, .205, .060 - .03 * (i % 2)), .050, .052, .030))
    L.append(((.020, .075, .270), (.000, .120, .395), (.085, .150, .372), .020, .017, .006))   # the springy cowlick
    locks = None
    for a, b, c, r0, r1, r2 in L:
        pts = bez(a, b, c, 9) + O; t = np.linspace(0, 1, 9)
        r = np.where(t < .5, r0 + (r1 - r0) * t * 2, r1 + (r2 - r1) * (np.maximum(t - .5, 0) * 2) ** 1.6)
        e = chain(P, pts, r, .012); locks = e if locks is None else smin(locks, e, .006)
    d = smin(smin(d, top, .020), locks, .010)
    return smax(d, -ell(A, V(.262, .030, HZ - .025), (.050, .055, .070)), .01) * .69   # room for ears


def _neckhole(P): return cap(P, V(0, .006, 1.372), V(0, -.010, 1.58), .061, .12)
def f_tee(P):
    A = np.stack([np.abs(P[..., 0]), P[..., 1], P[..., 2]], -1); u = (A - SH) @ D
    Q = scale(P, (1, 1.34, 1))
    d = smin(cap(Q, V(0, 0, .88), V(0, 0, 1.02), .164, .150), cap(Q, V(0, 0, 1.02), V(0, 0, 1.20), .150, .172), .05) / 1.17
    d = smin(d, cap(scale(P, (1, 1.15, 1)), V(-.125, 0, 1.270), V(.125, 0, 1.270), .064) / 1.07, .07)
    d = smin(d, cap(P, V(0, .004, 1.24), V(0, .010, 1.328), .100, .067), .03)
    sl = smax(cap(A, V(.160, .005, 1.285), SH + D * .22, .060, .070), u - .200, .008)
    sl = np.maximum(sl, -np.maximum(cap(A, SH, SH + D * .5, .056), .165 - u))
    d = smin(d, sl, .03)
    d = smax(d, .895 - P[..., 2], .010)
    return smax(d, -_neckhole(P), .006)
def trim_tee(P):
    ax = np.abs(P[..., 0]); u = (np.stack([ax, P[..., 1], P[..., 2]], -1) - SH) @ D
    return np.minimum(np.maximum(_neckhole(P) - .020, 1.285 - P[..., 2]), np.maximum(.180 - u, np.maximum(.23 - ax, 1.06 - P[..., 2])))


def f_jeans(P):
    A = np.stack([np.abs(P[..., 0]), P[..., 1], P[..., 2]], -1)
    d = cap(scale(P, (1, 1.26, 1)), V(0, 0, .880), V(0, 0, .98), .134, .126) / 1.13
    leg = smin(cap(A, HIP, KN, .088, .071), cap(A, KN, AN, .071, .066), .03)
    d = smax(smin(d, leg, .035), .068 - P[..., 2], .006)
    return np.maximum(d, -np.maximum(cap(A, KN, AN - V(0, 0, .1), .055), A[..., 2] - .100))
def trim_jeans(P): return np.minimum(np.abs(P[..., 2] - .094) - .0016, 1)      # hem stitching


# --- arm + hand (left); hand frame: u along the arm, v toward the thumb (-Y), n = palm normal
HV = V(0, -1, 0); HS = 1.16                       # HS = hand scale
def hp(u, v, n=0.0): return WR + (D * u + HV * v + PALM * n) * HS
FING = []                                          # (base, mid, tip, r)
for v, L, a in ((.0315, .060, .10), (.0105, .067, .03), (-.0105, .062, -.04), (-.0305, .050, -.12)):
    b = hp(.082, v); dr = D * np.cos(a) + HV * np.sin(a) + PALM * .10; dr /= np.linalg.norm(dr)
    FING.append((b, b + dr * L * .5 * HS, b + dr * L * HS, .0128 * HS))
_t = D * .62 + HV * .74 + PALM * .25; _t /= np.linalg.norm(_t)
THUMB = (hp(.030, .030, .006), hp(.030, .030, .006) + _t * .036 * HS, hp(.030, .030, .006) + _t * .068 * HS, .0142 * HS)
def f_arm(P):
    d = smin(cap(P, SH + D * .04, EL, .046, .040), cap(P, EL, WR, .040, .030), .012)
    q = (P - hp(.045, 0)) / HS
    pu, pv, pn = q @ D, q @ HV, q @ PALM
    w = .034 + .006 * np.clip(pu / .04, -1, 1)
    o = np.stack([np.abs(pu) - .030, np.abs(pv) - w + .014, np.abs(pn) - .003], -1)
    palm = (ln(np.maximum(o, 0)) + np.minimum(o.max(-1), 0) - .0155) * HS
    d = smin(d, palm, .026)
    fs = None
    for b, m, t, r in FING:
        f = smin(cap(P, b - (m - b) * .5, m, r, r * .98), cap(P, m, t, r * .98, r * .88), .004)
        fs = f if fs is None else smin(fs, f, .0025)
    d = smin(d, fs, .008)
    b, m, t, r = THUMB
    return smin(d, smin(cap(P, b, m, r * 1.1, r), cap(P, m, t, r, r * .9), .004), .012)
def f_thread(P):
    u = (P - WR) @ D
    d = None
    for c, dr in ((-.022, 0), (-.0135, .0008), (-.005, 0)):
        tilt = c + ((P - WR) @ HV) * .10
        e = np.sqrt(np.maximum(cap(P, EL, WR, .040, .030) - .001, -.02) ** 2 + (u - tilt) ** 2) - .0055
        d = e if d is None else np.minimum(d, e)
    return np.minimum(d, sph(P, WR - D * .013 + HV * .036, .0085))


# --- foot + hawai chappal (left)
FX = .108
TOES = [(-.0285, -.136, .0170), (-.0035, -.143, .0125), (.0165, -.137, .0115), (.0335, -.126, .0108), (.0485, -.111, .0100)]
def f_foot(P):
    d = cap(P, V(.104, .010, .20), V(.105, .014, .070), .040, .037)
    d = smin(d, cap(P, V(FX - .002, .034, .058), V(FX + .004, -.082, .050), .034, .030), .03)
    d = smin(d, ell(P, V(FX + .006, -.078, .046), (.054, .050, .024)), .02)
    for x, y, r in TOES:
        d = smin(d, cap(P, V(FX + x * .9, y + .04, .044), V(FX + x, y, .030 + r * .85), r * .95, r), .006)
    return smax(d, .030 - P[..., 2], .004)
def _sole2d(P):
    q = P[..., :2]
    def c2(a, b, r1, r2):
        a, b = np.array(a), np.array(b); ab = b - a; t = np.clip(((q - a) @ ab) / (ab @ ab), 0, 1)
        return np.sqrt(((q - a - t[..., None] * ab) ** 2).sum(-1)) - (r1 + (r2 - r1) * t)
    return smin(c2((FX - .002, .046), (FX + .006, -.090), .043, .058), c2((FX - .010, -.110), (FX + .016, -.100), .046, .046), .03)
def f_sole(P): return smax(_sole2d(P), np.abs(P[..., 2] - .0155) - .0155, .006)
def trim_sole(P): return .0165 - P[..., 2]        # <0 : upper white layer
def f_strap(P):
    q = P[..., :2]; lines = []
    toe = (FX - .0165, -.118)
    for path in ([toe, (FX - .030, -.075), (FX - .060, -.020)], [toe, (FX + .020, -.075), (FX + .060, -.015)]):
        pts = bez((*path[0], 0), (*path[1], 0), (*path[2], 0), 9)[:, :2]
        for a, b in zip(pts[:-1], pts[1:]):
            ab = b - a; t = np.clip(((q - a) @ ab) / (ab @ ab), 0, 1)
            lines.append(np.sqrt(((q - a - t[..., None] * ab) ** 2).sum(-1)))
    w = np.min(lines, 0) - .0085
    d = smax(smax(f_foot(P) - .0085, w, .006), .026 - P[..., 2], .003)
    return d


# ---------------------------------------------------------------- meshing
def mesh(f, lo, hi, h):
    ax = [np.arange(a, b + h, h) for a, b in zip(lo, hi)]
    G = np.empty([len(a) for a in ax], np.float32)
    X, Y = np.meshgrid(ax[0], ax[1], indexing="ij")
    for k0 in range(0, len(ax[2]), 24):                       # slabs keep memory low
        z = ax[2][k0:k0 + 24]
        P = np.stack([np.repeat(X[..., None], len(z), 2), np.repeat(Y[..., None], len(z), 2),
                      np.broadcast_to(z, X.shape + (len(z),))], -1)
        G[:, :, k0:k0 + 24] = f(P)
    v, t, _, _ = measure.marching_cubes(G, 0, spacing=(h, h, h))
    v = v + V(*[a[0] for a in ax])
    e = h * .25
    from scipy.sparse import coo_matrix
    i = np.concatenate([t[:, [0, 1]], t[:, [1, 2]], t[:, [2, 0]]]); i = np.concatenate([i, i[:, ::-1]])
    Adj = coo_matrix((np.ones(len(i)), (i[:, 0], i[:, 1])), (len(v), len(v))).tocsr(); deg = np.asarray(Adj.sum(1))
    for it in range(8):                                       # relax triangles (no slivers), then snap back onto the surface
        if it < 6: v = v + .6 * (Adj @ v / deg - v)
        g = np.stack([(f(v + e * E) - f(v - e * E)) / (2 * e) for E in np.eye(3)], -1)
        v = v - np.clip(f(v)[:, None] / np.maximum((g * g).sum(-1, keepdims=True), .2), -h, h) * g
    # make faces point outwards
    n = np.cross(v[t[:, 1]] - v[t[:, 0]], v[t[:, 2]] - v[t[:, 0]])
    if (n * g[t[:, 0]]).sum() < 0:
        t = t[:, ::-1]
    return v, t


def side(f, lo, hi, h, attr=None):
    return dict(f=f, lo=lo, hi=hi, h=h, attr=attr, mirror=True)
def mid(f, lo, hi, h, attr=None):
    return dict(f=f, lo=lo, hi=hi, h=h, attr=attr, mirror=False)

PARTS = {
    "head":  mid(f_head, (-.20, -.19, 1.25), (.20, .20, 1.80), .0042),
    "hair":  mid(f_hair, (-.20, -.21, 1.44), (.22, .24, 1.93), .0038),
    "tee":   mid(f_tee, (-.44, -.18, .87), (.44, .18, 1.40), .0052, trim_tee),
    "jeans": mid(f_jeans, (-.20, -.15, .05), (.20, .15, 1.14), .0058, trim_jeans),
    "arm":   side(f_arm, (.18, -.15, .73), (.74, .08, 1.35), .0038),
    "thread": side(f_thread, (.50, -.07, .87), (.62, .06, .99), .0021),
    "foot":  side(f_foot, (.03, -.18, .02), (.19, .09, .25), .0034),
    "sole":  side(f_sole, (.02, -.19, -.01), (.20, .12, .045), .0034, trim_sole),
    "strap": side(f_strap, (.02, -.16, .01), (.20, .03, .12), .0026),
}

def build(name):
    p = PARTS[name]; v, t = mesh(p["f"], p["lo"], p["hi"], p["h"])
    return v, t, (p["attr"](v) if p["attr"] else None)

if __name__ == "__main__":                                    # cache all meshes (parallel)
    import sys, time
    from concurrent.futures import ProcessPoolExecutor
    t0 = time.time()
    with ProcessPoolExecutor(4) as ex:
        R = dict(zip(PARTS, ex.map(build, PARTS)))
    np.savez_compressed(sys.argv[1], **{f"{n}_{k}": a for n, r in R.items() for k, a in zip("vta", r) if a is not None})
    print({n: len(r[0]) for n, r in R.items()}, round(time.time() - t0, 1), "s")
