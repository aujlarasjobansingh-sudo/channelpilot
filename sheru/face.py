"""Sheru's 2D face, drawn as a transparent texture that is projected on the 3D head.
Units: centimetres on the head, origin = face centre, y up. Every expression is a dict of numbers,
so expressions can be tweened for animation."""
import math, skia

SPAN = 56.0                      # texture covers 56 x 56 cm
INK = "#1d1118"
SKIN = "#f7f4f0"
SKIN_DK = "#8d83a3"

BASE = dict(
    ring=False, lid=0.0, low=0.0, lid_ang=0.0,           # upper / lower lid closure 0..1, lid tilt (deg, + = angry)
    lid_r=None,                                # optional different closure for the image-right eye
    eye=1.0, iris=1.0, look=(0.0, 0.0),
    brow_y=0.0, brow_ang=0.0, brow_r=None,     # brow_r = (dy, ang) override for the image-right brow
    mouth="smile", mw=1.0, mo=0.5, mx=0.0,
    blush=0.0, tears=0.0, sweat=0.0, closed=None)

EXPR = {
    "normal":   dict(),
    "laugh":    dict(closed="happy", brow_y=1.6, mouth="open", mw=1.25, mo=1.0, blush=0.30),
    "shocked":  dict(ring=True, brow_y=4.2, brow_ang=-6, mouth="o", mo=1.0),
    "angry":    dict(lid=0.34, lid_ang=17, brow_y=-3.6, brow_ang=21, mouth="grit", mo=0.8, blush=0.45),
    "sad":      dict(lid=0.16, lid_ang=-15, brow_y=.6, brow_ang=-20, mouth="frown", mw=0.9, tears=1.0, look=(0, -1.0)),
    "smirk":    dict(lid=0.40, brow_y=-1.4, brow_r=(2.4, -7), mouth="smirk", look=(1.3, 0)),
    "confused": dict(lid=0.36, lid_r=0.0, brow_y=-2.2, brow_ang=9, brow_r=(2.6, -8), mouth="wavy", look=(.9, 1.2)),
    "scared":   dict(ring=True, eye=1.06, iris=0.8, brow_y=3.4, brow_ang=-18, mouth="grit", mw=1.15, mo=0.75, sweat=1.0, blush=0.0),
    "bored":    dict(lid=0.54, brow_y=-1.4, brow_ang=-2, mouth="flat", look=(0, -0.8)),
    "talk":     dict(mouth="open", mw=0.85, mo=0.6, brow_y=0.8),
    "happy":    dict(mouth="grin", mw=1.15, mo=0.7, brow_y=1.0),
    "blink":    dict(closed="blink"),
}


def col(h, a=1.0):
    h = h.lstrip("#")
    return skia.Color4f(*[int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)], a)


def fill(h, a=1.0, blur=0):
    p = skia.Paint(Color4f=col(h, a), AntiAlias=True)
    if blur:
        p.setMaskFilter(skia.MaskFilter.MakeBlur(skia.kNormal_BlurStyle, blur))
    return p


def line(h, w, a=1.0):
    return skia.Paint(Color4f=col(h, a), AntiAlias=True, Style=skia.Paint.kStroke_Style, StrokeWidth=w,
                      StrokeCap=skia.Paint.kRound_Cap, StrokeJoin=skia.Paint.kRound_Join)


def oval(cx, cy, rx, ry):
    return skia.Rect.MakeLTRB(cx - rx, cy - ry, cx + rx, cy + ry)


def quad(*pts):
    p = skia.Path(); p.moveTo(*pts[0])
    for i in range(1, len(pts) - 1, 2):
        p.quadTo(*pts[i], *pts[i + 1])
    return p


def draw_eye(c, side, P):
    """Solid ink eyes (simple, grown-up); wide-open ringed eyes only when he is shocked / scared."""
    cx, cy = 8.3 * side, .6
    if P["closed"]:
        s = 1 if P["closed"] == "happy" else -.6
        c.drawPath(quad((cx - 4.4, cy - 1.4 * s), (cx, cy + 5.6 * s), (cx + 4.4, cy - 1.4 * s)), line(INK, 1.35)); return
    lid = P["lid_r"] if (side > 0 and P["lid_r"] is not None) else P["lid"]
    lx, ly = P["look"]
    if P["ring"]:
        k = P["eye"]
        c.drawOval(oval(cx, cy + .6, 5.3 * k, 6.5 * k), fill("#ffffff")); c.drawOval(oval(cx, cy + .6, 5.3 * k, 6.5 * k), line(INK, 1.0))
        r = 1.75 * P["iris"]; c.drawOval(oval(cx + lx - side * .5, cy + .6 + ly, r, r * 1.1), fill(INK)); return
    rx, ry = 2.75 * P["eye"], 4.1 * P["eye"]; ex, ey = cx + lx, cy + ly * .6
    top = ey + ry - 2 * ry * max(0, lid)
    c.save(); c.translate(ex, top); c.rotate(P["lid_ang"] * side)
    if lid > 0:
        c.clipRect(skia.Rect.MakeLTRB(-12, -24, 12, 0), skia.ClipOp.kIntersect, True)
    c.rotate(-P["lid_ang"] * side); c.translate(-ex, -top)
    c.drawOval(oval(ex, ey, rx, ry), fill(INK))
    c.drawOval(oval(ex - rx * .30, min(ey + ry * .40, top - 1.5), rx * .30, rx * .34), fill("#ffffff")); c.restore()
    if lid > 0:
        c.save(); c.translate(cx, top); c.rotate(P["lid_ang"] * side); c.drawLine(-4.3, 0, 4.3, 0, line(INK, 1.15)); c.restore()


def draw_brow(c, side, P):
    dy, ang = P["brow_y"], P["brow_ang"]
    if side > 0 and P["brow_r"]:
        dy, ang = P["brow_r"]
    c.save(); c.translate(8.9 * side, 9.8 + dy); c.rotate(ang * side); c.scale(side, 1)
    p = skia.Path()                                    # thick, slightly bushy
    p.moveTo(-6.0, -1.3); p.cubicTo(-6.4, .2, -5.9, 1.3, -5.0, 1.6)
    p.cubicTo(-1, 2.9, 3.0, 2.6, 6.9, -.9); p.cubicTo(3.4, .5, -1, .3, -6.0, -1.3); p.close()
    c.drawPath(p, fill(INK)); c.drawPath(p, line(INK, .55)); c.restore()


def mouth_shape(c, path, teeth_top, tongue, teeth_bot=None):
    c.save(); c.clipPath(path, True); c.drawPaint(fill("#5a1420"))
    if tongue:
        c.drawOval(oval(*tongue), fill("#e8655f"))
    if teeth_top is not None:
        c.drawRect(skia.Rect.MakeLTRB(-20, teeth_top, 20, 10), fill("#fffaf2"))
    c.restore(); c.drawPath(path, line(INK, .95))


def draw_mouth(c, P):
    k, w, o = P["mouth"], P["mw"], P["mo"]
    c.save(); c.translate(P["mx"], -13.0)
    if k == "smile":
        c.drawPath(quad((-5.6 * w, .9), (0, -3.6), (5.6 * w, .9)), line(INK, 1.05))
        c.drawPath(quad((-6.5 * w, .5), (-5.9 * w, 1.2), (-5.0 * w, 1.6)), line(INK, .8))
        c.drawPath(quad((6.5 * w, .5), (5.9 * w, 1.2), (5.0 * w, 1.6)), line(INK, .8))
    elif k in ("open", "grin"):
        W, H = 6.6 * w, 9.6 * o
        p = skia.Path(); p.moveTo(-W, 1.8); p.quadTo(0, .4, W, 1.8)
        p.cubicTo(W * .95, -H * .75, W * .45, -H, 0, -H); p.cubicTo(-W * .45, -H, -W * .95, -H * .75, -W, 1.8); p.close()
        if k == "grin":
            mouth_shape(c, p, -H - 2, None); c.drawPath(quad((-W * .9, -H * .28), (0, -H * .5), (W * .9, -H * .28)), line("#b9a7a4", .4))
        else:
            mouth_shape(c, p, -1.7, (0, -H, W * .62, H * .42))
    elif k == "o":
        p = skia.Path(); p.addOval(oval(0, -2.2, 3.9 * w, 5.6 * o)); mouth_shape(c, p, None, (0, -7.4, 3, 2.6))
    elif k == "grit":
        W, H = 6.6 * w, 3.3 * o
        p = skia.Path(); p.addRRect(skia.RRect.MakeRectXY(skia.Rect.MakeLTRB(-W, -H - .6, W, H - .6), 2.3, 2.3))
        mouth_shape(c, p, -20, None)
        c.save(); c.clipPath(p, True)
        c.drawLine(-W, -.6, W, -.6, line(INK, .5))
        for i in range(-3, 4):
            c.drawLine(i * W / 3.6, -9, i * W / 3.6, 9, line(INK, .42))
        c.restore()
    elif k == "frown":
        c.drawPath(quad((-5.0 * w, -2.6), (0, 2.6), (5.0 * w, -2.6)), line(INK, 1.05))
        c.drawPath(quad((-1.9, -4.0), (0, -4.7), (1.9, -4.0)), line(SKIN_DK, .7))
    elif k == "smirk":
        c.drawPath(quad((-4.6, -1.3), (2.6, -2.9), (7.0, 2.5)), line(INK, 1.05))
        c.drawPath(quad((6.1, 3.5), (7.5, 2.9), (8.0, 1.5)), line(INK, .8))
    elif k == "wavy":
        c.drawPath(quad((-5.4, -1.6), (-3.2, 1.6), (-.8, -.6), (1.6, -2.8), (5.4, .5)), line(INK, 1.05))
    elif k == "flat":
        c.drawLine(-4.6, -.8, 4.6, -.8, line(INK, 1.05))
    c.restore()


def draw(path, expr="normal", size=2048, **over):
    P = dict(BASE); P.update(EXPR.get(expr, {})); P.update(over)
    s = skia.Surface(size, size); c = s.getCanvas(); c.clear(skia.Color4f(0, 0, 0, 0))
    c.translate(size / 2, size / 2); c.scale(size / SPAN, -size / SPAN); c.translate(0, -1.6)
    # soft young-man stubble on jaw + upper lip
    jaw = skia.Path(); jaw.moveTo(-21, -3); jaw.cubicTo(-16, -7, -11, -7.2, -7, -7.0)
    jaw.quadTo(0, -5.8, 7, -7.0); jaw.cubicTo(11, -7.2, 16, -7, 21, -3); jaw.lineTo(24, -30); jaw.lineTo(-24, -30); jaw.close()
    c.drawPath(jaw, fill("#55506a", .26, 1.5))
    for sx in (-1, 1):
        c.drawOval(oval(14.0 * sx, -6.0, 4.4, 2.9), fill("#e0533f", P["blush"], 1.3))
    # light moustache
    for sx in (-1, 1):
        c.save(); c.scale(sx, 1); p = skia.Path(); p.moveTo(.5, -8.2)
        p.cubicTo(3, -7.2, 6, -8.0, 7.8, -10.4); p.cubicTo(5, -9.9, 2.4, -9.9, .5, -9.6); p.close()
        c.drawPath(p, fill("#1d1720", .88, .10)); c.restore()
    for sx in (-1, 1):
        draw_eye(c, sx, P); draw_brow(c, sx, P)
    draw_mouth(c, P)
    if P["tears"]:
        for sx in (-1, 1):
            p = skia.Path(); p.moveTo(10.5 * sx, -5.4); p.cubicTo(7.8 * sx, -10.5, 8.6 * sx, -13, 10.6 * sx, -13)
            p.cubicTo(12.8 * sx, -13, 13.2 * sx, -10.5, 10.5 * sx, -5.4); p.close()
            c.drawPath(p, fill("#8fdcff")); c.drawPath(p, line("#2a6f9e", .5))
    if P["sweat"]:
        for x, y, k in ((-17.2, 10.5, 1.0), (17.4, 5.5, .8)):
            c.save(); c.translate(x, y); c.scale(k, k); p = skia.Path(); p.moveTo(0, 3.6)
            p.cubicTo(-2.9, -.6, -2.0, -3, 0, -3); p.cubicTo(2.0, -3, 2.9, -.6, 0, 3.6); p.close()
            c.drawPath(p, fill("#8fdcff")); c.drawPath(p, line("#2a6f9e", .5)); c.restore()
    s.makeImageSnapshot().save(path, skia.kPNG)


def draw_paw(path, size=1024):
    """Lion-paw print on the t-shirt (Sheru = little lion). Texture covers 30 x 30 cm."""
    s = skia.Surface(size, size); c = s.getCanvas(); c.clear(skia.Color4f(0, 0, 0, 0))
    c.translate(size / 2, size / 2); c.scale(size / 30, -size / 30)
    f = fill("#8f1f2c")
    p = skia.Path(); p.moveTo(0, 1.6); p.cubicTo(3.0, 1.6, 5.2, -1.6, 4.6, -3.6); p.cubicTo(4.0, -5.3, 1.8, -4.3, 0, -4.3)
    p.cubicTo(-1.8, -4.3, -4.0, -5.3, -4.6, -3.6); p.cubicTo(-5.2, -1.6, -3.0, 1.6, 0, 1.6); p.close(); c.drawPath(p, f)
    for x, y, a in ((-5.3, 1.1, 24), (-2.1, 4.1, 8), (2.1, 4.1, -8), (5.3, 1.1, -24)):
        c.save(); c.translate(x, y); c.rotate(a); c.drawOval(oval(0, 0, 1.4, 2.0), f); c.restore()
    s.makeImageSnapshot().save(path, skia.kPNG)


if __name__ == "__main__":
    import sys, os
    out = sys.argv[1]; os.makedirs(out, exist_ok=True)
    for e in EXPR:
        draw(f"{out}/face_{e}.png", e)
    draw_paw(f"{out}/paw.png")
