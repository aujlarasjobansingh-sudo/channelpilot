"""python render_real.py <workdir> <look> <face|body> <w> <h> <samples>"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import real, rig as R, poses as PO, bpy
W, look, shot, w, h, s = sys.argv[1:7]; deg = (sys.argv + ["10"])[7] if len(sys.argv) > 7 else "10"; arm = real.build(W, look); cam = real.stage((int(w), int(h)), int(s), look); p = R.Poser(arm)
PO.stand(p); PO.feet(p)
if look != "normal": p.rot("head", y=7 if look == "creepy" else 13, x=4)
if shot == "face": R.look(cam, (.34, -1.75, 1.60), (0, 0, 1.575), 98)
else:
    import math; arm.rotation_euler.z = -math.radians(float(deg)); R.upd(); R.look(cam, (0, -4.95, 1.25), (0, 0, .90), 62)
os.makedirs(f"{W}/out", exist_ok=True); R.shot(f"{W}/out/real_{look}_{shot}{deg if shot == "body" else ""}.png")
