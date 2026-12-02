"""Shared helpers for aivxer Tutorial Part 2 scenes."""
from comps import *
import json, re as _re, random

WORDS = json.load(open(ROOT + "/vo/words.json"))
LINES = []
for ln in open(ROOT + "/vo/transcript.txt"):
    m = _re.match(r"\s*([\d.]+)-\s*([\d.]+)", ln)
    if m: LINES.append((float(m.group(1)), float(m.group(2))))
GREEN, RED, YEL, BLUE, CORAL, PURP, PINK = "#22c55e", "#ef4444", "#ffd23f", "#3b82f6", "#d97757", "#8b5cf6", "#ec4899"

def wt(word, after=0.0):
    w = word.lower()
    for s, t in WORDS:
        if t >= after - 1e-3 and s.lower().strip(",.?!'\":").startswith(w): return t
    raise KeyError(f"{word} after {after}")

def cut_at(word, after=0.0):
    """a cut point in the silence just before `word` (first occurrence after `after`)"""
    t = wt(word, after)
    prev_end = max([e for s, e in LINES if e <= t + .05] or [t - .2])
    return round((prev_end + t) / 2, 3) if t - prev_end < 1.0 else round(t - .12, 3)

def R(T0):
    def r(w, after=0.0): return wt(w, T0 + after) - T0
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
