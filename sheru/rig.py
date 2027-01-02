"""Sheru - Blender side: materials, armature, skinning, posing, lights, rendering. Needs `bpy` (Blender 5.2)."""
import bpy, math, os
import numpy as np
from mathutils import Vector, Quaternion, Matrix
import model as M, face as F

SKIN, HAIR, INK = "#f7f4f0", "#231a20", "#15101a"


def lin(h, a=1.0):
    h = h.lstrip("#"); c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(((x + .055) / 1.055) ** 2.4 if x > .04045 else x / 12.92 for x in c) + (a,)


# ================================================================ materials
class NT:
    def __init__(s, m):
        m.use_nodes = True; s.t = m.node_tree; s.t.nodes.clear()
    def n(s, kind, ins=None, **kw):
        x = s.t.nodes.new(kind)
        for k, v in kw.items(): setattr(x, k, v)
        for k, v in (ins or {}).items():
            if isinstance(v, bpy.types.NodeSocket): s.t.links.new(v, x.inputs[k])
            else: x.inputs[k].default_value = v
        return x
    def mix(s, f, a, b, blend="MIX"):
        return s.n("ShaderNodeMix", {0: f, 6: a, 7: b}, data_type="RGBA", blend_type=blend).outputs[2]
    def math(s, op, a, b=0.0, clamp=False):
        return s.n("ShaderNodeMath", {0: a, 1: b}, operation=op, use_clamp=clamp).outputs[0]
    def step(s, v, a, b):
        return s.n("ShaderNodeMapRange", {0: v, 1: a, 2: b}, interpolation_type="SMOOTHSTEP").outputs[0]


def toon(name, color, shade=None, trim=None, image=None, uv="map", rim=.35, gloss=0.0):
    """Two-tone cel shading + soft gradient + rim light. trim = second colour where attribute 'trim' < 0."""
    m = bpy.data.materials.new(name); t = NT(m)
    base = t.n("ShaderNodeRGB").outputs[0]; base.default_value = lin(color)
    if trim:
        at = t.n("ShaderNodeAttribute", attribute_name="trim").outputs[2]
        base = t.mix(t.step(at, -.0006, .0006), lin(trim), base)
    if image:
        tx = t.n("ShaderNodeTexImage", {0: t.n("ShaderNodeUVMap", uv_map=uv).outputs[0]}, extension="CLIP", interpolation="Cubic")
        tx.image = bpy.data.images.load(image); tx.name = "FaceTex"
        mask = t.n("ShaderNodeAttribute", attribute_name="front").outputs[2]
        base = t.mix(t.math("MULTIPLY", tx.outputs[1], mask), base, tx.outputs[0])
    dif = t.n("ShaderNodeBsdfDiffuse", {0: (1, 1, 1, 1)})
    s2r = t.n("ShaderNodeShaderToRGB", {0: dif.outputs[0]}).outputs[0]
    lum = t.n("ShaderNodeRGBToBW", {0: s2r}).outputs[0]
    dark = t.mix(1.0, base, lin(shade or "#b48ba6"), "MULTIPLY")
    lit = t.mix(t.step(lum, .45, 1.15), t.mix(.13, base, dark), base)
    c = t.mix(t.step(lum, .27, .36), dark, lit)
    lw = t.n("ShaderNodeLayerWeight", {0: .5}).outputs[1]
    nrm = t.n("ShaderNodeNewGeometry").outputs[1]
    up = t.n("ShaderNodeVectorMath", {0: nrm, 1: (.55, .35, .55)}, operation="DOT_PRODUCT").outputs[1]
    r = t.math("MULTIPLY", t.step(lw, .70, .76), t.step(up, .12, .32))
    c = t.mix(t.math("MULTIPLY", r, rim), c, lin("#fff0d2"), "SCREEN")
    if gloss:
        g = t.n("ShaderNodeBsdfAnisotropic", {0: (1, 1, 1, 1), "Roughness": .34})
        gl = t.n("ShaderNodeRGBToBW", {0: t.n("ShaderNodeShaderToRGB", {0: g.outputs[0]}).outputs[0]}).outputs[0]
        c = t.mix(t.math("MULTIPLY", t.step(gl, .55, .75), gloss), c, lin("#8f7fa8"), "SCREEN")
    e = t.n("ShaderNodeEmission", {0: c})
    t.n("ShaderNodeOutputMaterial", {0: e.outputs[0]})
    return m


def ink():
    m = bpy.data.materials.new("Ink"); t = NT(m)
    lp = t.n("ShaderNodeLightPath").outputs[1]
    em = t.n("ShaderNodeEmission", {0: lin(INK)}).outputs[0]
    tr = t.n("ShaderNodeBsdfTransparent").outputs[0]
    t.n("ShaderNodeOutputMaterial", {0: t.n("ShaderNodeMixShader", {0: lp, 1: em, 2: tr}).outputs[0]})
    m.use_backface_culling = True; m.use_backface_culling_shadow = True
    return m


# ================================================================ skeleton
def bones():
    """name: (head, tail, parent, influence radius)"""
    B = {
        "hips":  ((0, 0, .88), (0, 0, .96), None, .13),
        "spine": ((0, 0, .96), (0, 0, 1.12), "hips", .14),
        "chest": ((0, 0, 1.12), (0, 0, 1.31), "spine", .15),
        "neck":  ((0, .016, 1.33), (0, .014, 1.43), "chest", .053),
        "head":  ((0, .014, 1.43), (0, .014, 1.78), "neck", .15)}
    for s, x in (("L", 1), ("R", -1)):
        m = lambda p: (p[0] * x, p[1], p[2])
        B[f"clav.{s}"] = (m((.03, .005, 1.300)), m(M.SH), "chest", .07)
        B[f"uparm.{s}"] = (m(M.SH), m(M.EL), f"clav.{s}", .045)
        B[f"forearm.{s}"] = (m(M.EL), m(M.WR), f"uparm.{s}", .035)
        B[f"hand.{s}"] = (m(M.WR), m(M.hp(.075, 0)), f"forearm.{s}", .04)
        for i, (b, mm, t, r) in enumerate(M.FING + [M.THUMB]):
            n = f"f{i + 1}" if i < 4 else "thumb"
            B[f"{n}a.{s}"] = (m(b), m(mm), f"hand.{s}", r)
            B[f"{n}b.{s}"] = (m(mm), m(t), f"{n}a.{s}", r)
        B[f"thigh.{s}"] = (m(M.HIP), m(M.KN), "hips", .08)
        B[f"shin.{s}"] = (m(M.KN), m(M.AN), f"thigh.{s}", .066)
        B[f"foot.{s}"] = (m(M.AN), m((M.FX, -.10, .03)), f"shin.{s}", .04)
    return B


def skin(ob, v, names, B, tau):
    """Analytic weights: softmax of distance to each bone's capsule."""
    if len(names) == 1:
        ob.vertex_groups.new(name=names[0]).add(range(len(v)), 1.0, "REPLACE"); return
    d = np.stack([M.cap(v, np.array(B[n][0]), np.array(B[n][1]), B[n][3]) for n in names], 1)
    w = np.exp(-(d - d.min(1, keepdims=True)) / tau); w[w < .02] = 0; w /= w.sum(1, keepdims=True)
    for j, n in enumerate(names):
        g = ob.vertex_groups.new(name=n); q = np.round(w[:, j] * 64).astype(int)
        for k in np.unique(q):
            if k: g.add(np.nonzero(q == k)[0].tolist(), k / 64, "REPLACE")


def build(mesh_npz, tex):
    for o in list(bpy.data.objects): bpy.data.objects.remove(o)
    sc = bpy.context.scene; B = bones()
    arm = bpy.data.objects.new("SheruRig", bpy.data.armatures.new("SheruRig")); sc.collection.objects.link(arm)
    bpy.context.view_layer.objects.active = arm; bpy.ops.object.mode_set(mode="EDIT")
    for n, (h, t, p, _) in B.items():
        b = arm.data.edit_bones.new(n); b.head, b.tail = h, t
        if p: b.parent = arm.data.edit_bones[p]
    bpy.ops.object.mode_set(mode="OBJECT"); arm.hide_render = True
    for pb in arm.pose.bones: pb.rotation_mode = "QUATERNION"

    K = ink(); warm = "#b9b0d2"
    mats = {
        "head": toon("Skin_Face", SKIN, warm, image=f"{tex}/face_normal.png"),
        "hair": toon("Hair", HAIR, "#8a7390", rim=.16, gloss=.16),
        "tee": toon("Tee", "#ffbe1f", "#d79a86", trim="#8f1f2c", image=f"{tex}/paw.png"),
        "jeans": toon("Jeans", "#33598f", "#8f86b4", trim="#e0a95a"),
        "arm": toon("Skin", SKIN, warm), "thread": toon("Kalava", "#d8202e", "#b98470"),
        "sole": toon("Sole", "#f4f1ea", "#b6a9cc", trim="#2f86d6"), "strap": toon("Strap", "#2f86d6", "#8f86b4")}
    mats["foot"] = mats["arm"]
    hand = lambda s: [f"forearm.{s}", f"hand.{s}"] + [f"{n}{k}.{s}" for n in ("f1", "f2", "f3", "f4", "thumb") for k in "ab"]
    G = {
        "head": (["neck", "head"], .02, .0052), "hair": (["head"], 0, .0050),
        "tee": (["hips", "spine", "chest", "clav.L", "clav.R", "uparm.L", "uparm.R"], .020, .0046),
        "jeans": (["hips", "thigh.L", "thigh.R", "shin.L", "shin.R"], .016, .0046),
        "arm": (lambda s: [f"uparm.{s}"] + hand(s), .0045, .0040),
        "thread": (lambda s: [f"forearm.{s}"], 0, .0022),
        "foot": (lambda s: [f"foot.{s}", f"shin.{s}"], .010, .0038),
        "sole": (lambda s: [f"foot.{s}"], 0, .0038), "strap": (lambda s: [f"foot.{s}"], 0, .0026)}
    Z = np.load(mesh_npz)
    for name, (bn, tau, width) in G.items():
        v0, t0 = Z[f"{name}_v"], Z[f"{name}_t"]
        for s in (("R",) if name == "thread" else ("L", "R") if M.PARTS[name]["mirror"] else ("",)):
            v, t = (v0, t0) if s != "R" else (v0 * [-1, 1, 1], t0[:, ::-1])
            me = bpy.data.meshes.new(name); me.from_pydata(v.tolist(), [], t.tolist())
            me.polygons.foreach_set("use_smooth", np.ones(len(t), bool))
            ob = bpy.data.objects.new(f"Sheru_{name}{'.' + s if s else ''}", me); sc.collection.objects.link(ob)
            if f"{name}_a" in Z: me.attributes.new("trim", "FLOAT", "POINT").data.foreach_set("value", Z[f"{name}_a"].astype("f"))
            if name in ("head", "tee"):
                q = M.to_local(v) if name == "head" else v; x0, c, span = (0, M.HZ, F.SPAN / 100) if name == "head" else (.085, 1.185, .135)
                uv = np.stack([(q[:, 0] - x0) / span + .5, (q[:, 2] - c) / span + .5], 1)
                idx = np.empty(len(me.loops), int); me.loops.foreach_get("vertex_index", idx)
                me.uv_layers.new(name="map").data.foreach_set("uv", uv[idx].ravel().astype("f"))
                fr = np.clip((.02 - v[:, 1]) / .05, 0, 1)
                if name == "head": fr *= np.clip((v[:, 2] - 1.43) / .03, 0, 1)
                me.attributes.new("front", "FLOAT", "POINT").data.foreach_set("value", fr.astype("f"))
            skin(ob, v, bn(s) if callable(bn) else bn, B, tau)
            ob.parent = arm; ob.modifiers.new("Rig", "ARMATURE").object = arm
            me.materials.append(mats[name]); me.materials.append(K)
            so = ob.modifiers.new("Outline", "SOLIDIFY")
            so.thickness, so.offset, so.use_flip_normals, so.use_rim, so.material_offset = width, 1, True, False, 1
    return arm


# ================================================================ posing
def upd(): bpy.context.view_layer.update()

class Poser:
    def __init__(s, arm): s.a = arm; s.p = arm.pose.bones
    def reset(s):
        for b in s.p: b.matrix_basis = Matrix()
        upd()
    def rot(s, n, x=0, y=0, z=0):
        """Rotate around world axes (degrees), on top of the current pose. x+ = lean forward, y+ = tilt to his left, z = turn."""
        b = s.p[n]; h = b.matrix.translation.copy()
        R = (Matrix.Rotation(math.radians(z), 4, "Z") @ Matrix.Rotation(math.radians(y), 4, "Y") @ Matrix.Rotation(math.radians(x), 4, "X"))
        b.matrix = Matrix.Translation(h) @ R @ Matrix.Translation(-h) @ b.matrix; upd()
    def move(s, x=0, y=0, z=0):
        b = s.p["hips"]; b.matrix = Matrix.Translation((x, y, z)) @ b.matrix; upd()
    def aim(s, n, d):
        b = s.p[n]; h = b.matrix.translation.copy(); cur = b.matrix.to_3x3().col[1].normalized()
        R = cur.rotation_difference(Vector(d).normalized()).to_matrix().to_4x4()
        b.matrix = Matrix.Translation(h) @ R @ Matrix.Translation(-h) @ b.matrix; upd()
    def ik(s, up, lo, target, pole):
        """Two-bone IK: end of `lo` reaches target, joint bends toward pole direction."""
        A = s.p[up].matrix.translation.copy(); T = Vector(target)
        a = (s.a.data.bones[up].length); b = s.a.data.bones[lo].length
        v = T - A; L = min(v.length, (a + b) * .999); v.normalize()
        pl = Vector(pole); pl = (pl - v * pl.dot(v)).normalized()
        c = max(-1, min(1, (a * a + L * L - b * b) / (2 * a * L)))
        J = A + v * (a * c) + pl * (a * math.sqrt(1 - c * c))
        s.aim(up, J - A); s.aim(lo, A + v * L - s.p[lo].matrix.translation)
    def arm(s, S, target, pole, hand=None, palm=None):
        """Place wrist; then point the hand along `hand` with the palm facing `palm`."""
        s.ik(f"uparm.{S}", f"forearm.{S}", target, pole)
        if hand: s.aim(f"hand.{S}", hand)
        if palm:
            b = s.p[f"hand.{S}"]; rest = s.a.data.bones[b.name].matrix_local.to_3x3()
            sx = 1 if S == "L" else -1
            loc = rest.inverted() @ Vector((M.PALM[0] * sx, 0, M.PALM[2]))
            ax = b.matrix.to_3x3().col[1].normalized()
            cur = b.matrix.to_3x3() @ loc; w = Vector(palm)
            cur = (cur - ax * cur.dot(ax)).normalized(); w = (w - ax * w.dot(ax)).normalized()
            ang = math.atan2(ax.dot(cur.cross(w)), cur.dot(w)); h = b.matrix.translation.copy()
            b.matrix = Matrix.Translation(h) @ Matrix.Rotation(ang, 4, ax) @ Matrix.Translation(-h) @ b.matrix; upd()
    def leg(s, S, ankle, pole=(0, -1, 0), toe=None):
        s.ik(f"thigh.{S}", f"shin.{S}", ankle, pole)
        sx = 1 if S == "L" else -1
        f = s.p[f"foot.{S}"]                       # foot keeps its rest orientation, optional toe-out / pitch (deg)
        out, pitch = toe or (8, 0); h = f.matrix.translation.copy()
        rest = s.a.data.bones[f.name].matrix_local.to_3x3()
        R = Matrix.Rotation(math.radians(out * sx), 3, "Z") @ Matrix.Rotation(math.radians(pitch), 3, "X") @ rest
        f.matrix = Matrix.Translation(h) @ R.to_4x4(); upd()
    def fingers(s, S, curl, thumb=10, spread=0):
        """curl: one number or 4 numbers (index..little) in degrees; thumb curls across the palm."""
        sx = 1 if S == "L" else -1
        cu = [curl] * 4 if isinstance(curl, (int, float)) else curl
        def bend(n, axis, deg):
            b = s.p[n]; ax = s.a.data.bones[n].matrix_local.to_3x3().inverted() @ Vector(axis)
            b.rotation_quaternion = Quaternion(ax, math.radians(deg)) @ b.rotation_quaternion
        for i, c in enumerate(cu):
            for k, g in (("a", .95), ("b", 1.15)):
                s.p[f"f{i + 1}{k}.{S}"].rotation_quaternion = (1, 0, 0, 0); bend(f"f{i + 1}{k}.{S}", (0, 1, 0), c * g * sx)
            if spread: bend(f"f{i + 1}a.{S}", (M.PALM[0] * sx, 0, M.PALM[2]), (1.5 - i) * -spread * sx)
        for k in "ab":
            s.p[f"thumb{k}.{S}"].rotation_quaternion = (1, 0, 0, 0)
            bend(f"thumb{k}.{S}", (M.D[0] * sx, 0, M.D[2]), -thumb * sx)
        upd()


def set_face(path):
    for m in bpy.data.materials:
        if m.name == "Skin_Face": m.node_tree.nodes["FaceTex"].image = bpy.data.images.load(path, check_existing=True)


# ================================================================ light / camera / render
def stage(res=(900, 1400), samples=24):
    sc = bpy.context.scene; r = sc.render
    r.engine = "BLENDER_EEVEE"; sc.eevee.taa_render_samples = samples
    r.resolution_x, r.resolution_y = res; r.film_transparent = True
    r.image_settings.file_format = "PNG"; r.image_settings.color_mode = "RGBA"
    sc.view_settings.view_transform = "Standard"; r.filter_size = 1.2
    w = bpy.data.worlds.new("W"); sc.world = w; w.use_nodes = True
    w.node_tree.nodes["Background"].inputs[0].default_value = (1, 1, 1, 1)
    w.node_tree.nodes["Background"].inputs[1].default_value = .10
    L = bpy.data.lights.new("Key", "SUN"); L.energy = 4.2; L.angle = math.radians(1.5)
    o = bpy.data.objects.new("Key", L); sc.collection.objects.link(o)
    o.rotation_euler = Vector((.50, .95, -.62)).to_track_quat("-Z", "Y").to_euler()
    c = bpy.data.objects.new("Cam", bpy.data.cameras.new("Cam")); sc.collection.objects.link(c); sc.camera = c
    return o, c

def look(cam, pos, at, lens=70):
    cam.data.lens = lens; cam.location = pos
    cam.rotation_euler = (Vector(at) - Vector(pos)).to_track_quat("-Z", "Y").to_euler(); upd()

def shot(path):
    bpy.context.scene.render.filepath = path; bpy.ops.render.render(write_still=True)
