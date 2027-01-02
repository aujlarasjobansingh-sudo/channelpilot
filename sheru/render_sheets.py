"""python render_sheets.py <workdir> <turn|faces|poses> [name ...] [--draft]   -> transparent PNGs in <workdir>/out"""
import sys, math, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import rig as R, poses as PO, bpy
W, what, *rest = [a for a in sys.argv[1:] if a != "--draft"]; draft = "--draft" in sys.argv
arm = R.build(f"{W}/mesh.npz", f"{W}/tex"); key, cam = R.stage(samples=8 if draft else 24); p = R.Poser(arm)
r = bpy.context.scene.render; os.makedirs(f"{W}/out", exist_ok=True)

def view(deg, d=5.8, z=.96, lens=78, rise=.18, light=True):
    a = math.radians(deg); R.look(cam, (math.sin(a) * d, -math.cos(a) * d, z + rise), (0, 0, z), lens)
    key.rotation_euler = (R.Matrix.Rotation(a if light else 0, 3, "Z") @ R.Vector((.50, .95, -.62))).to_track_quat("-Z", "Y").to_euler()

def size(w, h):
    k = .45 if draft else 1; r.resolution_x, r.resolution_y = int(w * k), int(h * k)

def clean():
    for o in list(bpy.data.objects):
        if o.name.startswith("prop_"): bpy.data.objects.remove(o)
        elif o.name.startswith("Sheru_"): o.hide_render = False
    p.reset()

if what == "turn":
    PO.relaxed(p); size(760, 1280)
    for n, a in (("front", 0), ("three_quarter", 38), ("side", 90), ("back", 180)):
        if not rest or n in rest: view(a, lens=82); R.shot(f"{W}/out/turn_{n}.png")
elif what == "faces":
    PO.relaxed(p); size(760, 760)
    tilt = {"confused": 9, "smirk": -6, "laugh": 5, "sad": 7, "scared": 0}
    for n in rest:
        clean(); PO.relaxed(p); p.rot("head", y=tilt.get(n, 0)); R.set_face(f"{W}/tex/face_{n}.png")
        view(10, d=3.4, z=1.60, lens=150, rise=.05); R.shot(f"{W}/out/face_{n}.png")
elif what == "poses":
    size(1000, 1240)
    for n in rest or PO.POSES:
        clean(); f, e, a = PO.POSES[n]; f(p); R.set_face(f"{W}/tex/face_{e}.png"); view(a, lens=74, z=.95); R.shot(f"{W}/out/pose_{n}.png")
