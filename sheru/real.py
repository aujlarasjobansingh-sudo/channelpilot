"""Realistic Sheru: PBR skin / cloth, real eyeballs, teeth and strand hair on the same rig."""
import bpy, math, numpy as np
from mathutils import Vector, Matrix
import rig as R, model as M, real_head as H

def pbr(name, color, rough=.6, bump=0, scale=300, fold=0, sss=0, trim=None, spec=.5, sheen=0, var=0):
    m = bpy.data.materials.new(name); t = R.NT(m); c = t.n("ShaderNodeRGB").outputs[0]; c.default_value = R.lin(color)
    if trim:
        c = t.mix(t.step(t.n("ShaderNodeAttribute", attribute_name="trim").outputs[2], -.0006, .0006), R.lin(trim), c)
    pos = t.n("ShaderNodeTexCoord").outputs[3]
    if var:
        nv = t.n("ShaderNodeTexNoise", {"Vector": pos, "Scale": 9, "Detail": 5}).outputs[0]
        c = t.mix(t.math("MULTIPLY", t.step(nv, .35, .7), var), c, (.9, .9, 1, 1), "MULTIPLY" if var < 0 else "SOFT_LIGHT")
    b = t.n("ShaderNodeBsdfPrincipled", {"Base Color": c, "Roughness": rough, "Specular IOR Level": spec, "Subsurface Weight": sss, "Sheen Weight": sheen})
    b.inputs["Subsurface Radius"].default_value = (1, .35, .18); b.inputs["Subsurface Scale"].default_value = .006
    if bump:
        nz = t.n("ShaderNodeTexNoise", {"Vector": pos, "Scale": scale, "Detail": 4}).outputs[0]
        nb = t.n("ShaderNodeBump", {"Height": nz, "Strength": bump, "Distance": .002})
        if fold:                                             # soft cloth wrinkles
            fz = t.n("ShaderNodeTexNoise", {"Vector": t.n("ShaderNodeMapping", {0: pos, 3: (1, 1, 2.1)}).outputs[0], "Scale": 6.5, "Detail": 2, "Distortion": 1.1}).outputs[0]
            t.t.links.new(t.n("ShaderNodeBump", {"Height": fz, "Strength": fold, "Distance": .05}).outputs[0], nb.inputs["Normal"])
        t.t.links.new(nb.outputs[0], b.inputs["Normal"])
    t.n("ShaderNodeOutputMaterial", {0: b.outputs[0]}); return m, t, c, b

SKIN = "#b58561"
def face_mat(ghost):
    m, t, c, b = pbr("Skin_Real", "#b9b4ac" if ghost else SKIN, .47, .22, 420, .22)
    a = lambda n: t.n("ShaderNodeAttribute", attribute_name="c_" + n).outputs[2]
    nz = t.n("ShaderNodeTexNoise", {"Vector": t.n("ShaderNodeTexCoord").outputs[3], "Scale": 900, "Detail": 2}).outputs[0]
    c = t.mix(t.math("MULTIPLY", a("flush"), .10 if ghost else .30), c, R.lin("#b4553c"))
    c = t.mix(t.math("MULTIPLY", a("dark"), .80 if ghost else .30), c, R.lin("#3b2430" if ghost else "#6d4030"))
    c = t.mix(t.math("MULTIPLY", a("beard"), t.math("ADD", .18, t.math("MULTIPLY", t.step(nz, .48, .58), .42))), c, R.lin("#2a1d1b"))
    c = t.mix(t.math("MULTIPLY", a("lip"), .75), c, R.lin("#6e4a55" if ghost else "#9c5347"))
    c = t.mix(t.math("MULTIPLY", a("scalp"), .88), c, R.lin("#140e0d")); c = t.mix(a("inner"), c, R.lin("#2a0708"))
    t.t.links.new(c, b.inputs["Base Color"]); return m

def obj(name, v, t, mat, attrs=None):
    me = bpy.data.meshes.new(name); me.from_pydata(v.tolist(), [], t.tolist()); me.polygons.foreach_set("use_smooth", np.ones(len(t), bool))
    for k, a in (attrs or {}).items(): me.attributes.new(k, "FLOAT", "POINT").data.foreach_set("value", a.astype("f"))
    me.materials.append(mat); o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o); return o

def strands(name, pts, r0, mat):
    """pts: (n, k, 3) world positions -> hair curves with tapered radius."""
    n, k, _ = pts.shape; cu = bpy.data.hair_curves.new(name); cu.add_curves([k] * n)
    cu.attributes["position"].data.foreach_set("vector", pts.reshape(-1).astype("f"))
    rad = cu.attributes.get("radius") or cu.attributes.new("radius", "FLOAT", "POINT")
    rad.data.foreach_set("value", np.tile(r0 * (1 - np.linspace(0, 1, k) ** 2 * .85), n).astype("f"))
    cu.materials.append(mat); o = bpy.data.objects.new(name, cu); bpy.context.scene.collection.objects.link(o); return o

def grow(root, nrm, flow, length, k, lift, rng, jitter=.12, stick=None):
    """Integrate strands from the surface: start along the normal, bend into the flow direction."""
    d = nrm * lift[:, None] + flow; P = [root]; L = length[:, None] / (k - 1)
    wob = rng.normal(0, jitter, root.shape)
    for i in range(k - 1):
        f = (i + 1) / (k - 1); dirn = nrm * (lift * (1 - f) ** 1.3)[:, None] + flow + wob * f
        dirn /= np.linalg.norm(dirn, axis=1, keepdims=True); p = P[-1] + dirn * L
        if stick is not None:
            dist = stick(p); g = np.stack([stick(p + e) - stick(p - e) for e in np.eye(3) * .1], 1) / .2
            p = p + g * np.maximum(0, .12 - dist)[:, None]
        P.append(p)
    return np.stack(P, 1)

def hair(Z, L, mat, head):
    rng = np.random.default_rng(7); v, t = Z["head_v"], Z["head_t"]; P = (v - H.ORG) / H.CM
    tri = P[t]; ce = tri.mean(1); nr = np.cross(tri[:, 1] - tri[:, 0], tri[:, 2] - tri[:, 0]); ar = np.linalg.norm(nr, axis=1); nr /= ar[:, None] + 1e-9
    sk = lambda p: H.skull(p, L); w = lambda p: p * H.CM + H.ORG; out = []
    def pick(mask, n, weight=1):
        pr = ar * mask * weight; i = rng.choice(len(t), n, p=pr / pr.sum()); b = rng.dirichlet((1, 1, 1), n)
        return (tri[i] * b[..., None]).sum(1), nr[i]
    # scalp: long side-swept top, short sides
    near = np.abs(sk(ce)) < .25; g = (H.hairline(ce) > 0) & near
    r, n = pick(g, 15000, .5 + (ce[:, 2] > 5) * 1.0)
    top = np.clip((r[:, 2] - 4.6) / 2.8, 0, 1); frontness = np.clip((-r[:, 1] - 1) / 6, 0, 1)
    cl = np.round(r / 1.25) ; h = np.sin(cl @ np.array([12.99, 78.23, 37.7])) * 43758.5; h = h - np.floor(h); h2 = np.mod(h * 7.13, 1)
    flow = np.stack([.55 * top + (h - .5) * 1.1, .55 + .35 * (1 - top) + (h2 - .5) * .7, -.9 * (1 - top) + .10 * top], 1)
    length = .9 + top * (3.9 + 1.6 * frontness) * (.68 + .6 * h)
    out.append(strands("hair_top", w(grow(r, n, flow, length, 9, .25 + top * (1.5 + 1.1 * frontness), rng, .16, sk)), .00042, mat))
    # eyebrows
    ax = np.abs(ce[:, 0]); by = 2.05 + .55 * np.sin(np.clip((ax - 1.1) / 4.4, 0, 1) * 2.3) + L.get("brow", 0)
    bw = np.interp(ax, [.9, 1.6, 3.5, 5.6], [.24, .38, .30, .05]); m = (np.abs(ce[:, 2] - by) < bw) & (ax > 1.0) & (ax < 5.0) & (ce[:, 1] < -3) & near
    r, n = pick(m, 620); sx = np.sign(r[:, 0]); f = np.stack([sx, .35 + 0 * sx, np.interp(np.abs(r[:, 0]), [1, 2, 5], [.9, .25, -.25])], 1)
    out.append(strands("hair_brow", w(grow(r, n, f, rng.uniform(.55, .95, len(r)), 5, np.full(len(r), .45), rng, .18)), .00030, mat))
    # moustache + chin stubble
    mm, mid, mw = H.mouth2d(ce[:, 0], ce[:, 2], L); q = np.abs(ce[:, 0])
    m = (ce[:, 2] > mid) & (mm > .48) & (mm < 1.55 - .17 * q) & (q < mw * .93) & (ce[:, 2] < -4.5) & (ce[:, 1] < -5)
    r, n = pick(m, 1700); f = np.stack([np.sign(r[:, 0]) * .75, .1 + 0 * r[:, 0], -.8 + 0 * r[:, 0]], 1)
    out.append(strands("hair_mo", w(grow(r, n, f, rng.uniform(.25, .48, len(r)), 4, np.full(len(r), .6), rng, .2)), .00024, mat))
    bc = Z["c_beard"][t].mean(1); r, n = pick(bc > .25, 5000, bc); f = np.stack([0 * r[:, 0], .1 + 0 * r[:, 0], -1 + 0 * r[:, 0]], 1)
    out.append(strands("hair_beard", w(grow(r, n, f, rng.uniform(.10, .26, len(r)), 3, np.full(len(r), .9), rng, .25)), .00018, mat))
    # eyelashes
    for s in (-1, 1):
        for up, nn in ((1, 90), (0, 45)):
            u = rng.uniform(-.95, .95, nn); z = .10 * u + (L["hu"] * (1 - np.abs(u) ** 2.2) if up else -L["hl"] * (1 - u ** 2))
            x = u * 1.50; yy = -np.sqrt(np.maximum(1.50 ** 2 - x ** 2 - z ** 2, .02)); r = np.stack([s * (H.EYE[0] + x), H.EYE[1] + yy, z], 1)
            f = np.stack([s * u * .6, -1 + 0 * u, (.25 if up else -.5) + 0 * u], 1); f /= np.linalg.norm(f, axis=1)[:, None]
            out.append(strands("hair_lash", w(grow(r, np.tile([0, 0, 1. if up else -1.], (nn, 1)), f, np.full(nn, .55 if up else .28), 4, np.full(nn, -.2), rng, .08)), .00022, mat))
    return out

def eye_mat(ghost, tiny=False):
    m = bpy.data.materials.new("Eye"); t = R.NT(m); p = t.n("ShaderNodeTexCoord").outputs[3]
    s = t.n("ShaderNodeSeparateXYZ", {0: p}).outputs; rr = t.math("SQRT", t.math("ADD", t.math("MULTIPLY", s[0], s[0]), t.math("MULTIPLY", s[2], s[2])))
    rr = t.math("ADD", rr, t.math("MULTIPLY", t.math("GREATER_THAN", s[1], 0.0), 9.0))
    ri, pu = (.40, .10) if ghost else (.42, .10) if tiny else (.50, .21)
    nz = t.n("ShaderNodeTexNoise", {"Vector": p, "Scale": 7, "Detail": 4}).outputs[0]
    iris = t.mix(t.step(nz, .3, .7), R.lin("#3a1d0e"), R.lin("#7a4722")) if not ghost else t.mix(t.step(nz, .3, .7), R.lin("#8a9aa0"), R.lin("#d6dfe0"))
    white = t.mix(t.math("MULTIPLY", t.step(rr, .6, 1.1), .55 if ghost else .30), R.lin("#e9e3dc"), R.lin("#b5524a"))
    c = t.mix(t.step(rr, ri - .03, ri + .03), iris, white); c = t.mix(t.math("MULTIPLY", t.math("SUBTRACT", t.step(rr, ri - .13, ri), t.step(rr, ri, ri + .05)), .8), c, R.lin("#120a08"))
    c = t.mix(t.step(rr, pu - .02, pu + .02), R.lin("#050304"), c)
    b = t.n("ShaderNodeBsdfPrincipled", {"Base Color": c, "Roughness": .28, "Coat Weight": 1.0, "Coat Roughness": .02}); t.n("ShaderNodeOutputMaterial", {0: b.outputs[0]}); return m

def build(W, look):
    ghost = False; arm = R.build(f"{W}/mesh.npz", f"{W}/tex"); L = H.LOOKS[look]; Z = np.load(f"{W}/head_{look}.npz")
    for n in ("Sheru_head", "Sheru_hair"): bpy.data.objects.remove(bpy.data.objects[n])
    sk = pbr("Skin_Body", "#a9a59e" if ghost else SKIN, .5, .18, 300, .18)[0]
    mats = dict(arm=sk, foot=sk, tee=pbr("Tee", "#c08d1f", .85, .35, 900, fold=.38, sheen=.3, trim="#5e1a20")[0], jeans=pbr("Jeans", "#2b4468", .85, .5, 700, fold=.28, sheen=.2)[0],
                thread=pbr("Kalava", "#a3141d", .8)[0], sole=pbr("Sole", "#d8d4ca", .6, trim="#2a6cab")[0], strap=pbr("Strap", "#2a6cab", .45)[0])
    for o in bpy.data.objects:
        if o.name.startswith("Sheru_"):
            o.modifiers.remove(o.modifiers["Outline"]); o.data.materials.clear(); o.data.materials.append(mats[o.name[6:].split(".")[0]])
    parts = [obj("Sheru_head", Z["head_v"], Z["head_t"], face_mat(ghost), {k: Z[k] for k in Z if k.startswith("c_")})]
    if "teeth_v" in Z: parts.append(obj("Sheru_teeth", Z["teeth_v"], Z["teeth_t"], pbr("Teeth", "#b8ab86" if ghost else "#ddd3bb", .22, sss=.1)[0]))
    em = eye_mat(ghost, look == "ghost")
    for s in (-1, 1):
        bpy.ops.mesh.primitive_uv_sphere_add(segments=48, ring_count=24); e = bpy.context.object; e.name = "Sheru_eye"; bpy.ops.object.shade_smooth()
        e.data.materials.append(em); e.scale = (H.ER * H.CM,) * 3; e.location = H.ORG + H.EYE * [s, 1, 1] * H.CM
        e.rotation_euler = (math.radians(2), 0, math.radians(-s * (1.5 if not ghost else -1))); parts.append(e)
    hm = bpy.data.materials.new("HairReal"); t = R.NT(hm)
    t.n("ShaderNodeOutputMaterial", {0: t.n("ShaderNodeBsdfPrincipled", {"Base Color": R.lin("#1b1210"), "Roughness": .45, "Specular IOR Level": .35}).outputs[0]})
    parts += hair(Z, L, hm, parts[0]); R.upd()
    for o in parts:                                        # rigid on the head bone
        mw = o.matrix_world.copy(); o.parent, o.parent_type, o.parent_bone = arm, "BONE", "head"; R.upd(); o.matrix_world = mw
    return arm

def area(name, loc, at, e, size, col):
    l = bpy.data.lights.new(name, "AREA"); l.energy, l.size, l.color = e, size, R.lin(col)[:3]; o = bpy.data.objects.new(name, l)
    bpy.context.scene.collection.objects.link(o); o.location = loc; o.rotation_euler = (Vector(at) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()

def stage(res, samples, look, engine="CYCLES"):
    sun, cam = R.stage(res, samples); bpy.data.objects.remove(sun); sc = bpy.context.scene; sc.render.film_transparent = False
    sc.render.engine = engine; sc.cycles.samples = samples; sc.cycles.use_denoising = True; sc.cycles.max_bounces = 5
    sc.view_settings.view_transform = "AgX"; sc.view_settings.look = "AgX - Medium High Contrast"; g = False; at = (0, 0, 1.5)
    bg = sc.world.node_tree.nodes["Background"].inputs; bg[0].default_value = R.lin("#16202c" if g else "#b9c3cf"); bg[1].default_value = .7 if g else .45
    if g:
        area("under", (.25, -1.3, .55), at, 26, .5, "#bfe0d0"); area("rim", (-1.2, 1.1, 2.3), at, 70, .7, "#6fa8ff")
    else:
        area("key", (-1.5, -2.0, 2.7), at, 95, 1.1, "#fff0dd"); area("fill", (1.9, -1.9, 1.6), at, 24, 1.6, "#dbe8ff"); area("rim", (1.1, 1.7, 2.6), at, 40, 1.0, "#ffe6c8")
    bpy.ops.mesh.primitive_plane_add(size=14, location=(0, 2.4, 2), rotation=(math.pi / 2, 0, 0)); bpy.context.object.data.materials.append(pbr("Wall", "#10161d" if g else "#6f8f97", .9)[0])
    bpy.ops.mesh.primitive_plane_add(size=14, location=(0, 0, 0)); bpy.context.object.data.materials.append(pbr("Floor", "#10161d" if g else "#8b8378", .8)[0])
    return cam
