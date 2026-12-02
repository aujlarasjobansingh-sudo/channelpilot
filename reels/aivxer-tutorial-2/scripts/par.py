"""par.py <ids comma>: render only these scenes (for parallel workers)"""
import sys, os, json, time
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
os.environ.setdefault("TUT_ROOT", os.getcwd())
import build, comps
from eng import render
ids = set(sys.argv[1].split(","))
for kind, sid, a, b, x in build.order():
    if sid not in ids: continue
    out = f"{build.ROOT}/shots/{sid}.mp4"; comps.SF.clear(); t0 = time.time()
    r = x(a, b - a); kw = r[3] if len(r) > 3 else {}
    render(out, b - a, r[1], r[0], **kw)
    for v in (r[2] if len(r) > 2 else []): v.close()
    json.dump(comps.SF, open(f"{build.ROOT}/shots/{sid}.sfx.json", "w"))
    print(f"{sid}: {b - a:.1f}s in {time.time() - t0:.0f}s", flush=True)
