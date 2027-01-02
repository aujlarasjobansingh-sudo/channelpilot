"""Sheru's pose library. Each pose: (function(Poser), face expression, camera angle in degrees)."""
import math, bpy
from mathutils import Vector, Matrix
import rig as R, model as M

def stand(p, S="LR", curl=20):
    for s in S:
        x = 1 if s == "L" else -1
        p.arm(s, (.285 * x, -.030, .795), (.7 * x, 1, 0), (.10 * x, -.16, -1), (-x, 0, 0)); p.fingers(s, curl, 14)

def feet(p, w=.108, z=0.0):
    for s, x in (("L", 1), ("R", -1)): p.leg(s, (w * x, .006, .10 + z), toe=(10, 0))

def relaxed(p):
    stand(p); feet(p)

def wave(p):
    p.rot("head", y=7); stand(p, "L"); feet(p)
    p.arm("R", (-.430, -.11, 1.50), (-1, .2, -.9), (-.22, -.05, 1), (0, -1, 0)); p.fingers("R", 4, 0, 9)

def namaste(p):
    p.rot("chest", x=4); p.rot("head", x=9); feet(p, .095)
    for s, x in (("L", 1), ("R", -1)):
        p.arm(s, (.024 * x, -.280, 1.120), (x, .1, -.45), (0, -.16, 1), (-x, 0, 0)); p.fingers(s, 0, 4)

def laugh(p):
    p.rot("spine", x=-7); p.rot("head", x=-6, y=-8); feet(p, .125)
    p.arm("R", (-.270, -.460, 1.270), (-1, .2, -.5), (-.05, -1, .06), (.5, 0, -1)); p.fingers("R", [2, 78, 82, 84], 40)
    p.arm("L", (.215, -.170, 1.060), (1, .3, -.2), (-1, -.10, -.05), (0, 1, 0)); p.fingers("L", 14, 8)

def run(p):
    p.move(0, 0, -.03); p.rot("hips", x=9); p.rot("head", x=-10)
    p.leg("R", (-.10, -.340, .400), toe=(4, -14)); p.leg("L", (.10, .470, .420), toe=(0, 78))
    for s, x in (("L", 1), ("R", -1)):
        p.arm(s, (.450 * x, -.140, 1.500), (x, .3, -.9), (.25 * x, -.10, 1), (0, -1, 0)); p.fingers(s, 8, 0, 13)

def chappal(p):
    """The signature weapon: one hawai chappal comes off the foot."""
    p.rot("spine", x=5, y=-4); p.rot("head", x=3); p.move(0, -.01, -.02)
    p.leg("L", (.155, -.15, .10), toe=(8, 0)); p.leg("R", (-.155, .13, .085), toe=(20, 0))
    p.arm("L", (.265, -.430, 1.220), (1, .2, -.6), (-.10, -1, .05), (-.6, 0, -1)); p.fingers("L", [2, 78, 82, 84], 38)
    p.arm("R", (-.440, .000, 1.500), (-1, .3, -.8), (.05, -1, .18), (1, 0, 0)); p.fingers("R", 74, 46)
    b = p.p["hand.R"]; c = b.matrix @ Vector((0, .085, 0)) + Vector((.030, 0, 0))
    up = Vector((-.10, .30, 1)).normalized(); n = Vector((.25, -1, .30)); n = (n - up * n.dot(up)).normalized()
    Rm = Matrix((up.cross(n) * -1, -up, n)).transposed().to_4x4()             # sole: toe = -Y, top = +Z
    W = Matrix.Translation(c) @ Rm @ Matrix.Translation((M.FX, -.030, -.015))
    for k in ("sole", "strap"):
        o = bpy.data.objects[f"Sheru_{k}.R"]; o.hide_render = True
        q = bpy.data.objects.new("prop_" + k, o.data); bpy.context.scene.collection.objects.link(q)
        so = q.modifiers.new("Outline", "SOLIDIFY"); so.thickness, so.offset, so.use_flip_normals, so.use_rim, so.material_offset = .0036, 1, True, False, 1
        q.matrix_world = W

def phone(p):
    p.rot("chest", x=4); p.rot("neck", x=6); p.rot("head", x=9); stand(p, "R"); feet(p)
    p.arm("L", (.165, -.270, 1.130), (1, .5, -.8), (-.45, -.60, .55), (-.1, .7, .7)); p.fingers("L", 34, 26)
    b = p.p["hand.L"]; d = b.matrix.to_3x3().col[1].normalized(); n = Vector((-.1, .7, .7)); n = (n - d * n.dot(d)).normalized()
    c = b.matrix.translation + d * .105 + n * .036
    bpy.ops.mesh.primitive_cube_add(size=1); o = bpy.context.object; o.name = "prop_phone"
    o.data.transform(Matrix.Diagonal((.078, .165, .012, 1)))
    o.data.materials.append(R.toon("Phone", "#2b2f3a", rim=.5)); o.data.materials.append(bpy.data.materials["Ink"])
    bv = o.modifiers.new("b", "BEVEL"); bv.width, bv.segments = .006, 3
    so = o.modifiers.new("Outline", "SOLIDIFY"); so.thickness, so.offset, so.use_flip_normals, so.use_rim, so.material_offset = .0036, 1, True, False, 1
    o.matrix_world = Matrix.Translation(c) @ Matrix((d.cross(n), d, n)).transposed().to_4x4()

def shrug(p):
    for s, x in (("L", 1), ("R", -1)): p.rot(f"clav.{s}", y=-14 * x)
    p.rot("head", y=11); feet(p, .115)
    for s, x in (("L", 1), ("R", -1)):
        p.arm(s, (.420 * x, -.190, 1.190), (.35 * x, .5, -1), (.85 * x, -.45, .22), (0, -.25, 1)); p.fingers(s, 10, 0, 9)

def sit_sad(p):
    p.move(0, .12, -.735); p.rot("spine", x=10); p.rot("head", x=10, y=6)
    for s, x in (("L", 1), ("R", -1)): p.leg(s, (.110 * x, -.400, .10), pole=(.12 * x, -.25, 1), toe=(8, 0))
    p.arm("L", (.105, -.395, .400), (1, .2, -.1), (-1, -.25, -.1), (0, 1, -.2)); p.fingers("L", 16, 10)
    p.arm("R", (-.105, -.415, .350), (-1, .2, -.1), (1, -.25, -.1), (0, 1, -.2)); p.fingers("R", 16, 10)

def bhangra(p):
    p.move(.02, 0, -.035); p.rot("hips", y=-5); p.rot("head", y=-9)
    p.leg("R", (-.10, .006, .10), pole=(-.6, -1, 0), toe=(22, 0)); p.leg("L", (.250, -.230, .440), pole=(.9, -1, .2), toe=(28, 10))
    p.arm("R", (-.410, -.07, 1.520), (-1, .2, -.8), (.02, 0, 1), (0, -1, 0)); p.fingers("R", [2, 80, 84, 86], 44)
    p.arm("L", (.460, -.07, 1.430), (1, .2, -.8), (.30, 0, 1), (0, -1, 0)); p.fingers("L", [2, 80, 84, 86], 44)

POSES = {
    "wave": (wave, "happy", 12), "namaste": (namaste, "normal", -14), "laugh": (laugh, "laugh", 14), "chappal": (chappal, "angry", 20),
    "run": (run, "scared", -38), "phone": (phone, "bored", 30), "shrug": (shrug, "confused", 0), "sit_sad": (sit_sad, "sad", -28),
    "bhangra": (bhangra, "happy", 0)}
