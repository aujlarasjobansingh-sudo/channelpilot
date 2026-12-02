"""Shared helpers for aivxer Tutorial Part 2 scenes."""
from comps import *
import json, re as _re, random

WORDS = json.load(open(ROOT + "/vo/words.json"))
LINES = []
for ln in open(ROOT + "/vo/transcript.txt"):
    m = _re.match(r"\s*([\d.]+)-\s*([\d.]+)", ln)
    if m: LINES.append((float(m.group(1)), float(m.group(2))))
GREEN, RED, YEL, BLUE, CORAL, PURP, PINK = "#22c55e", "#ef4444", "#ffd23f", "#3b82f6", "#d97757", "#8b5cf6", "#ec4899"

def wt_exact(word, after=0.0, before=1e9):
    w = word.lower()
    for s, t in WORDS:
        if after - 1e-3 <= t <= before and s.lower().strip(",.?!'\":;") == w: return t
    raise KeyError(word)

def wt(word, after=0.0):
    w = word.lower()
    for s, t in WORDS:
        if t >= after - 1e-3 and s.lower().strip(",.?!'\":").startswith(w): return t
    raise KeyError(f"{word} after {after}")

def cut_at(word, after=0.0, old=False):
    """a cut point in the silence just before `word` (first occurrence after `after`)"""
    try: t = wt_exact(word, after, after + 30) if not old else wt(word, after)
    except KeyError: t = wt(word, after)
    prev_end = max([e for s, e in LINES if e <= t + .05] or [t - .2])
    if old: return round((prev_end + t) / 2, 3) if t - prev_end < 1.0 else round(t - .12, 3)
    for i, (s0, e0) in enumerate(LINES):
        if s0 - .05 <= t <= e0 + .05:
            if t - s0 < .6:   # first word of a phrase: cut just after the previous phrase (keeps words the ASR missed)
                return round(LINES[i - 1][1] + .1, 3) if i else 0.0
            return round(t - .06, 3)
    return round(t - .06, 3)

def R(T0, D=1e9):
    def r(w, after=0.0, d=None):
        try: v = wt_exact(w, T0 + after, T0 + D + .5) - T0
        except KeyError:
            try: v = wt(w, T0 + after) - T0
            except KeyError: v = 1e9
        if v > D + .5:
            print(f"  [warn] '{w}' not found in scene at {T0:.1f}", flush=True); v = d if d is not None else D * .5
        return v
    return r

def wk(t, t0, d=.3): return lin(t, t0, t0 + d)
def wsc(t, t0): return mix(.9, 1, back(lin(t, t0, t0 + .45)))
def P(c, t, t0, x, y, s, size=30, icon=None, icol=GREEN, align="c", bgc="#17171b", t1=None, fg="#ffffff"):
    k = wk(t, t0, .35)
    if t1 is not None: k *= 1 - lin(t, t1, t1 + .25)
    if k > 0: pill(c, x, y, s, size, k=min(1, k * 1.2), a=min(1, k * 1.5), icon=icon, icol=icol, align=align, bgc=bgc, fg=fg)
def ttl(c, t, t0, s, y=300, size=110, color="#ffffff", t1=None, sub=None, subt=None):
    k = wk(t, t0, .4)
    if t1 is not None: k *= 1 - lin(t, t1, t1 + .3)
    sk = 0
    if subt is not None: sk = wk(t, subt, .3) * (1 - (lin(t, t1, t1 + .3) if t1 else 0))
    if color.lower() not in ("#ffffff", "#fff") and k > 0:
        w_ = tw(s, size, "d") + size * .9; h_ = size * 1.35; e = mix(.7, 1, back(k))
        c.save(); c.translate(W / 2, y - size * .36); c.scale(e, e)
        rrect(c, -w_ / 2, -h_ / 2, w_, h_, h_ * .3, "#0d0d10", .78 * clamp(k * 3)); c.restore()
    big_title(c, s, y, size, k, color, sub=sub, subk=sk)
def cues(times, kind="pop", g=.5):
    for t in times: sfx(t, kind, g)

def shake(c, t, t0, amp=18, dur=.5, freq=38):
    if t0 <= t < t0 + dur:
        k = 1 - (t - t0) / dur; c.translate(math.sin(t * freq) * amp * k, math.cos(t * freq * 1.3) * amp * .7 * k)

def flash(c, t, t0, color="#ff2a2a", a=.45, dur=.35):
    k = lin(t, t0, t0 + dur)
    if 0 < k < 1: c.drawPaint(paint(col(color, a * (1 - k))))

def heart(c, x, y, s, color="#ff3b5c", a=1.0):
    p = skia.Path(); p.moveTo(x, y + s * .35)
    p.cubicTo(x - s * .9, y - s * .25, x - s * .45, y - s * .95, x, y - s * .45)
    p.cubicTo(x + s * .45, y - s * .95, x + s * .9, y - s * .25, x, y + s * .35); p.close()
    c.drawPath(p, paint(col(color, a)))

AVC = ["#f97316", "#8b5cf6", "#06b6d4", "#22c55e", "#ec4899", "#eab308", "#3b82f6"]
def avatar(c, x, y, r, name, i=0):
    c.drawCircle(x, y, r, paint(col(AVC[i % len(AVC)])))
    text(c, name[1].upper(), x, y + r * .36, r, "b", "#ffffff", 1, "c")

def comment(c, x, y, w, name, body, k=1.0, i=0, likes="", hl=0.0, size=24, thumb=None, words_k=None, when="2 days ago", red_from=99):
    """YouTube-style comment row (generic). returns height. words_k: per-word reveal fn(i)->alpha"""
    lines = wrap(body, size, w - 110 - (170 if thumb else 0), "m")
    h = 70 + len(lines) * size * 1.35 + (110 if thumb else 0) + 36
    if k <= 0: return h
    with Pop(c, x, y, w, h, k, s0=.92):
        rrect(c, x, y, w, h, 18, "#1c1c22", .97)
        if hl > 0:
            rrect(c, x, y, w, h, 18, "#ef4444", .10 * hl); rrect_stroke(c, x, y, w, h, 18, "#ef4444", .9 * hl, 3)
        avatar(c, x + 44, y + 46, 24, name, i)
        text(c, name, x + 84, y + 40, 20, "s", "#ffffff"); text(c, when, x + 92 + tw(name, 20, "s"), y + 40, 17, "m", "#8b8b96")
        yy = y + 74 + size * .3; wi = 0
        for ln in lines:
            if words_k is None: text(c, ln, x + 84, yy, size, "m", "#e9e9ef")
            else:
                xx = x + 84
                for wd in ln.split(" "):
                    a = words_k(wi); wi += 1
                    if a > 0: text(c, wd, xx, yy + 6 * (1 - a), size, "m", "#ffffff", a)
                    xx += tw(wd + " ", size, "m")
            yy += size * 1.35
        if thumb is not None: draw_img_cover(c, thumb, x + 84, yy - 10, 180, 100, r=10)
        fy = y + h - 22
        heart(c, x + 96, fy - 6, 13, "#9a9aa5"); text(c, likes, x + 114, fy, 17, "m", "#9a9aa5")
        text(c, "Reply", x + 190, fy, 17, "s", "#9a9aa5")
    return h

# ---------- more helpers ----------
def V(path, start, w=405, h=720):
    p = path if path.startswith("/") else (A + "/" + path)
    return Vid(p, start, w, h)
EP = "/home/user/channelpilot/reels/"
EP1 = EP + "gas-station-ep1/out/episode1_full.mp4"; EP2 = EP + "gas-station-ep2/out/episode2_fast_music.mp4"
SIG = EP + "signal-woods-ep1/out/signal_ep1.mp4"; EP3 = EP + "gas-station-ep3/out/episode3_finale.mp4"
S2E1 = EP + "s2-ep1-into-the-woods/out/s2e1_into_the_woods.mp4"; CB1 = EP + "code-black-ep1/out/codeblack_ep1.mp4"

def vwin(c, x, y, h, v, fi, title, a=1.0, sc=1.0, img=None):
    w = h * 9 / 16; im = img if img is not None else (v.frame(fi) if v else None)
    def f(c2, cx, cy, cw, ch):
        rrect(c2, cx, cy, cw, ch, 0, "#000000")
        if im is not None: draw_img(c2, im, cx, cy, cw, ch)
    window(c, x, y, w, h + 38, title, a=a, sc=sc, content=f, bg="#000000")
    return w

def iwin(c, x, y, w, h, img, title, a=1.0, sc=1.0, fx=.5, fy=.5):
    def f(c2, cx, cy, cw, ch): draw_img_cover(c2, img, cx, cy, cw, ch, fx=fx, fy=fy)
    window(c, x, y, w, h + 38, title, a=a, sc=sc, content=f, bg="#000000")

def label(c, s, x, y, k, color=YEL, size=26):
    if k > 0: pill(c, x, y, s, size, k=k, a=min(1, k * 2), icon="dot", icol=color, align="c", bgc="#111114")
def tag(c, s, x, y, k, color=YEL, size=26): ann_label(c, s, x, y, k, color, size)

def phone(c, x, y, w, h, content, k=1.0, s0=.9):
    if k <= 0: return
    with Pop(c, x, y, w, h, k, s0=s0):
        shadow(c, x - 14, y - 14, w + 28, h + 28, 54, .5, 40, 16)
        rrect(c, x - 14, y - 14, w + 28, h + 28, 54, "#0a0a0c"); rrect_stroke(c, x - 14, y - 14, w + 28, h + 28, 54, "#ffffff", .2, 2)
        rrect(c, x, y, w, h, 42, "#0f0f12")
        c.save(); c.clipRRect(skia.RRect.MakeRectXY(skia.Rect.MakeXYWH(x, y, w, h), 42, 42), True)
        content(c, x, y, w, h); c.restore()
        rrect(c, x + w / 2 - 55, y + 12, 110, 28, 14, "#000000")

def fmt(n):
    n = int(round(n))
    if n >= 1_000_000: return f"{n / 1e6:.1f}M"
    return f"{n:,}"
def count(t, t0, t1, a, b, ease=eout): return mix(a, b, ease(lin(t, t0, t1)))

def bignum(c, s, x, y, size, color, k, sub=None, align="c"):
    if k <= 0: return
    c.save(); e = back(min(1, k)); c.translate(x, y); c.scale(mix(.6, 1, e), mix(.6, 1, e))
    c.saveLayerAlpha(None, int(255 * clamp(k * 3)))
    sh = paint(col("#000000", .45)); sh.setMaskFilter(skia.MaskFilter.MakeBlur(skia.kNormal_BlurStyle, 10))
    f = font("d", size); w = f.measureText(s); ox = -w / 2 if align == "c" else 0
    c.drawString(s, ox + 4, 8, f, sh); text(c, s, ox, 0, size, "d", color)
    if sub: text(c, sub, ox + (w / 2 if align == "c" else 0), size * .55, size * .3, "s", "#ffffff", .9, "c" if align == "c" else "l")
    c.restore(); c.restore()

def pbar(c, x, y, w, h, frac, color=GREEN, k=1.0, lab=None, val=None, target=None):
    if k <= 0: return
    with Pop(c, x, y - 60, w, h + 60, k):
        if lab: text(c, lab, x, y - 18, 30, "b", "#ffffff")
        if val: text(c, val, x + w, y - 18, 34, "d", color, 1, "r")
        rrect(c, x, y, w, h, h / 2, "#16161a", .95); rrect_stroke(c, x, y, w, h, h / 2, "#ffffff", .25, 2)
        f = clamp(frac)
        if f > 0: rrect(c, x + 6, y + 6, max(h - 12, (w - 12) * f), h - 12, (h - 12) / 2, color)
        if target: text(c, target, x + w, y + h + 34, 22, "s", "#c9c9d1", 1, "r")

def daytitle(c, t, t0, s, sub=None, t1=None, color=YEL):
    k = wk(t, t0, .4)
    if t1 is not None: k *= 1 - lin(t, t1, t1 + .3)
    if k <= 0: return
    c.drawPaint(paint(col("#000000", .45 * clamp(k * 2))))
    big_title(c, s, 520, 230, k, color)
    if sub: text(c, sub, W / 2, 640, 44, "s", "#ffffff", clamp(k * 2), "c")

def stamp(c, s, x, y, k, color=RED, size=90, rot=-8):
    if k <= 0: return
    e = back(min(1, k), 2.2); sc = mix(2.2, 1, e)
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(sc, sc)
    c.saveLayerAlpha(None, int(255 * clamp(k * 3)))
    w = tw(s, size, "d") + 60; h = size * 1.4
    rrect(c, -w / 2, -h / 2, w, h, 16, "#0d0d10", .85); rrect_stroke(c, -w / 2, -h / 2, w, h, 16, color, 1, 8)
    text(c, s, 0, size * .36, size, "d", color, 1, "c")
    c.restore(); c.restore()

def box(c, x, y, w, h, s, k, color="#ffffff", bgc="#17171b", size=28, sub=None, accent=None):
    if k <= 0: return
    with Pop(c, x, y, w, h, k):
        panel(c, x, y, w, h, 20, bgc)
        if accent: rrect(c, x, y, w, 8, 4, accent)
        ls = wrap(s, size, w - 30, "b"); y0 = y + h / 2 - (len(ls) - 1) * size * .6 + size * .35 - (size * .45 if sub else 0)
        for i, l in enumerate(ls): text(c, l, x + w / 2, y0 + i * size * 1.2, size, "b", color, 1, "c")
        if sub: text(c, sub, x + w / 2, y0 + len(ls) * size * 1.2 + 4, size * .7, "m", "#bdbdc7", 1, "c")

def arrow(c, x0, y0, x1, y1, k, color="#ffffff", sw=6):
    if k <= 0: return
    xe, ye = mix(x0, x1, eout(k)), mix(y0, y1, eout(k))
    p = paint(col(color, .9), style="stroke", sw=sw); p.setStrokeCap(skia.Paint.kRound_Cap)
    c.drawLine(x0, y0, xe, ye, p)
    a = math.atan2(y1 - y0, x1 - x0); L = 22
    for s in (-1, 1): c.drawLine(xe, ye, xe - L * math.cos(a + s * .5), ye - L * math.sin(a + s * .5), p)

def emoji_face(c, x, y, r, mood="sad", k=1.0):
    if k <= 0: return
    c.saveLayerAlpha(None, int(255 * clamp(k)))
    c.drawCircle(x, y, r, paint(col("#ffcc33")))
    c.drawCircle(x - r * .35, y - r * .2, r * .1, paint(col("#3a2a00"))); c.drawCircle(x + r * .35, y - r * .2, r * .1, paint(col("#3a2a00")))
    p = paint(col("#3a2a00"), style="stroke", sw=r * .09); p.setStrokeCap(skia.Paint.kRound_Cap)
    if mood == "sad": c.drawArc(skia.Rect.MakeXYWH(x - r * .4, y + r * .25, r * .8, r * .5), 200, 140, False, p)
    else: c.drawArc(skia.Rect.MakeXYWH(x - r * .45, y - r * .05, r * .9, r * .6), 20, 140, False, p)
    c.restore()

def grid_warp(c, x, y, w, h, kind, a=1.0, n=10):
    cx, cy, R_ = x + w / 2, y + h / 2, w / 2
    def mp(u, v):
        rr = math.hypot(u, v)
        if rr < 1e-6: return cx, cy
        if kind == "barrel": s = (1 - .32 * rr * rr) * 1.05
        elif kind == "stereo": th = math.atan(rr * 1.6); s = (2 * math.tan(th / 2)) / (rr * 1.6) * 1.18
        else: s = 1
        return cx + u * s * R_ * .95, cy + v * s * R_ * .95
    pp = paint(col("#ffffff", .85 * a), style="stroke", sw=2.5)
    for i in range(n + 1):
        f = -1 + 2 * i / n; p1 = skia.Path(); p2 = skia.Path()
        for j in range(41):
            g = -1 + 2 * j / 40
            (p1.moveTo if j == 0 else p1.lineTo)(*mp(f, g)); (p2.moveTo if j == 0 else p2.lineTo)(*mp(g, f))
        c.drawPath(p1, pp); c.drawPath(p2, pp)

def ik(sx, sy, tx, ty, l1, l2, flip=1):
    d = min(math.hypot(tx - sx, ty - sy), l1 + l2 - 1e-3); a = math.atan2(ty - sy, tx - sx)
    cb = clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1); b = math.acos(cb)
    ex, ey = sx + l1 * math.cos(a - flip * b), sy + l1 * math.sin(a - flip * b)
    k = d / math.hypot(tx - sx, ty - sy) if math.hypot(tx - sx, ty - sy) > 0 else 1
    return ex, ey, sx + (tx - sx) * k, sy + (ty - sy) * k

def wave(c, x, y, w, h, t_abs, color="#ffffff", n=64, a=1.0, scale=1.0):
    bw = w / n
    for i in range(n):
        v = env_at(t_abs - (n - i) / 30.0); hh = max(4, h * clamp(v * scale, 0, 1))
        rrect(c, x + i * bw + 1, y + h / 2 - hh / 2, bw - 3, hh, (bw - 3) / 2, color, a)

def ig_page(c2, x, y, w, h, img, scroll=0.0):
    """draw a phone-screenshot image scaled to width w, scrolled"""
    s = w / img.width(); rrect(c2, x, y, w, h, 0, "#000000"); draw_img(c2, img, x, y - scroll, w, img.height() * s)
