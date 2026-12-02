from common import *

VO = "vo/vo48.wav"
OUT = "out/tutorial_part2.mp4"
MUSIC_DB = -31
LAST = IMG("last_thumb.jpg"); FAN1 = IMG("fan1.jpg"); FAN2 = IMG("fan2.jpg")

# ---------- p01: just chilling, reading the nice comments ----------
def p01(T0, D):
    r = R(T0)
    t_read, t_skill, t_nice, t_loved, t_q, t_sent, t_love = r("reading"), r("skill"), r("nice"), r("loved"), r("asked"), r("sent"), r("love")
    WX, WY, WW, WH = 520, 70, 880, 860
    cam = Cam([(0, 960, 540, 1.0), (t_read, 960, 540, 1.0), (t_read + .7, 960, 540, 1.05), (t_love - .3, 960, 560, 1.1),
               (t_love + .3, 960, 540, 1.0), (D, 960, 540, 1.03)])
    sfx(0, "whoosh", .7); sfx(.15, "pop", .5); sfx(t_read, "whoosh_s", .6); sfx(t_read + .15, "pop", .5)
    sfx(t_skill, "pop", .4); cues([t_nice, t_loved, t_q, t_sent], "pop", .5); sfx(t_love, "heart", .9)
    cms = [("@pixel.paul", "Bro this is the best Claude tutorial on YouTube", r("comments") + .3, "3.3K", None),
           ("@maya.creates", "This is insane bro, Claude made THAT?!", t_nice, "2.1K", None),
           ("@thenightshift", "Loved it. Subscribed instantly.", t_loved, "864", None),
           ("@devonlearns", "How do I add my ElevenLabs key? Mine skips the voices.", t_q, "312", None),
           ("@rk.edits", "Made my first video with it, check it out!", t_sent, "1.4K", FAN1)]
    def page(c2, x, y, w, h, t):
        rrect(c2, x, y, w, h, 0, "#0f0f12")
        draw_img_cover(c2, LAST, x + 30, y + 24, 300, 168, r=12)
        text(c2, "I made a Claude skill that makes", x + 352, y + 64, 26, "b", "#ffffff")
        text(c2, "viral POV videos", x + 352, y + 100, 26, "b", "#ffffff")
        text(c2, "aivxer  ·  last video", x + 352, y + 140, 19, "m", "#9a9aa5")
        text(c2, "Comments", x + 30, y + 250, 26, "b", "#ffffff")
        scroll = 150 * eio(lin(t, t_q - .5, t_q + .2)) + 170 * eio(lin(t, t_sent - .5, t_sent + .2))
        yy = y + 280 - scroll
        for i, (n, b, t0, l, th) in enumerate(cms):
            hh = comment(c2, x + 24, yy, w - 48, n, b, k=wk(t, t0, .4), i=i, likes=l, thumb=th)
            yy += hh + 16
    def draw(c, t):
        bg(c, "YouTube")
        ttl(c, t, .1, "One normal day...", 470, 120, t1=t_read - .3, sub="just chilling at home", subt=1.2)
        k = wk(t, t_read - .1, .4)
        if k > 0: window(c, WX, WY, WW, WH, "My last video  ·  Comments", a=k, sc=mix(.9, 1, back(k)), bg="#0f0f12",
                         content=lambda c2, x, y, w, h: page(c2, x, y, w, h, t))
        P(c, t, t_skill, 1640, 300, "My Claude skill", 30, "dot", CORAL, t1=t_nice)
        # love you guys: heart burst
        kl = wk(t, t_love, .5)
        if kl > 0:
            fade = 1 - lin(t, D - .35, D)
            c.drawPaint(paint(col("#000000", .55 * clamp(kl * 2) * fade)))
            rnd = random.Random(3)
            for j in range(16):
                ang = rnd.uniform(0, 2 * math.pi); dist = rnd.uniform(120, 420) * eout(kl)
                heart(c, 960 + math.cos(ang) * dist, 560 + math.sin(ang) * dist - 140 * kl, rnd.uniform(18, 40), "#ff3b5c", (1 - kl * .6) * fade)
            heart(c, 960, 580, 150 * back(min(1, kl * 1.4)), "#ff3b5c", fade)
            text(c, "LOVE YOU GUYS", 960, 800, 64, "d", "#ffffff", clamp(kl * 3) * fade, "c")
        bgdock(c, 2)
    return cam, draw

# ---------- p02: THE comment ----------
BODY = "Bro, you keep giving us this skill... why don't YOU use it yourself? Make your own page, grow it, and show us. Challenge yourself first."
def p02(T0, D):
    r = R(T0)
    t_this, t_said = r("this"), r("said")
    keys = [("bro", 0), ("you", 0), ("keep", 0), ("giving", 0), ("us", 0), ("this", 0), ("skill", 0), ("why", 0), ("don't", 0),
            ("you", 0), ("use", 0), ("it", 0), ("yourself", 0), ("make", 0), ("your", 0), ("own", 0), ("page", 0), ("grow", 0),
            ("it", 0), ("and", 0), ("show", 0), ("us", 0), ("challenge", 0), ("yourself", 0), ("first", 0)]
    times = []; a = t_said
    for w, _ in keys:
        tt = wt(w, T0 + a) - T0; times.append(tt); a = tt + .01
    t_ch = times[22]
    def wkf(t):
        return lambda i: wk(t, times[min(i, len(times) - 1)] - .05, .18)
    cam = Cam([(0, 960, 540, 1.0), (t_this - .1, 960, 540, 1.0), (t_this + .6, 960, 470, 1.32), (t_ch - .2, 960, 480, 1.36),
               (t_ch + .3, 960, 500, 1.48), (D, 960, 500, 1.52)])
    sfx(0, "whoosh_s", .5); sfx(t_this, "whoosh", .6); sfx(t_this + .3, "pop", .6); sfx(t_ch, "ding", .8); sfx(times[9], "pop", .4)
    def draw(c, t):
        bg(c, "YouTube")
        def page(c2, x, y, w, h):
            rrect(c2, x, y, w, h, 0, "#0f0f12")
            sc = 220 * eio(lin(t, 0, .8))
            yy = y + 30 - sc
            for i, (n, b) in enumerate([("@rk.edits", "Made my first video with it, check it out!"), ("@sana.reels", "The lens trick is genius.")]):
                yy += comment(c2, x + 24, yy, w - 48, n, b, i=i + 3, likes="98", k=1 - lin(t, t_this, t_this + .4) * .6) + 16
            kk = wk(t, t_this, .45)
            comment(c2, x + 24, y + 200 - 60 * (1 - eout(kk)), w - 48, "@just_a_viewer", BODY, k=kk, i=6, likes="4.7K", hl=wk(t, t_this + .3, .4),
                    size=27, words_k=wkf(t), when="1 day ago", red_from=22)
        window(c, 520, 70, 880, 860, "My last video  ·  Comments", bg="#0f0f12", content=page)
        bgdock(c, 2)
    return cam, draw

# ---------- p03: my ego got hurt + read it again ----------
def p03(T0, D):
    r = R(T0)
    t_ego, t_hurt, t_like = r("ego"), r("hurt"), r("like")
    t_once = r("once"); t_ag1 = r("again"); t_ag2 = r("again", t_ag1 + .1); t_closed = r("closed"); t_opened = r("opened")
    t_ag4 = r("again", r("read", t_opened) ); t_was = r("was", t_ag4)
    counts = [(t_once, 1), (t_ag1, 2), (t_ag2, 3), (t_ag4, 4)]
    cam = Cam([(0, 960, 540, 1.0), (t_like, 960, 540, 1.0), (t_like + .5, 960, 540, 1.0), (t_was - .2, 960, 540, 1.0), (D, 960, 520, 1.12)])
    sfx(0, "whoosh_s", .5); sfx(t_ego - .3, "rise", .5); sfx(t_hurt, "hit", 1.0); sfx(t_hurt + .02, "crack", .9); sfx(t_like + .2, "sad", .8)
    for tt, n in counts: sfx(tt, "pop", .6)
    sfx(t_closed + .2, "whoosh_s", .5); sfx(t_opened, "whoosh_s", .5); sfx(t_was, "ding", .5)
    def egobar(c, t):
        k = wk(t, t_ego - .4, .4) * (1 - lin(t, t_once - .4, t_once - .1))
        if k <= 0: return
        hp = 1.0 - .97 * eout(lin(t, t_hurt - .05, t_hurt + .45))
        c.save(); shake(c, t, t_hurt, 26, .6)
        with Pop(c, 460, 380, 1000, 260, k):
            text(c, "EGO", 480, 440, 64, "d", "#ffffff")
            text(c, f"{int(hp * 100)}%", 1440, 440, 54, "d", RED if hp < .5 else GREEN, 1, "r")
            rrect(c, 470, 470, 980, 70, 35, "#16161a"); rrect_stroke(c, 470, 470, 980, 70, 35, "#ffffff", .3, 3)
            colr = GREEN if hp > .6 else (YEL if hp > .3 else RED)
            rrect(c, 478, 478, max(30, 964 * hp), 54, 27, colr)
            if t >= t_hurt:   # cracks
                pp = paint(col("#ffffff", .85), style="stroke", sw=3); rnd = random.Random(5)
                for j in range(5):
                    x0 = 520 + j * 190; y0 = 470; pth = skia.Path(); pth.moveTo(x0, y0); x, y = x0, y0
                    for s in range(4): x += rnd.uniform(-30, 30); y += 18; pth.lineTo(x, y)
                    c.drawPath(pth, pp)
            ks = wk(t, t_hurt + .15, .3)
            if ks > 0: pill(c, 960, 580, "EGO: CRITICALLY DAMAGED", 30, k=ks, a=ks, icon="cross", icol=RED, align="c", bgc="#2a1212")
        c.restore()
    def phone(c, t):
        k = wk(t, t_once - .35, .4)
        if k <= 0: return
        closed = lin(t, t_closed + .1, t_closed + .45) * (1 - lin(t, t_opened - .05, t_opened + .3))
        x, y, w, h = 760, 110, 400, 800
        with Pop(c, x, y, w, h, k):
            rrect(c, x - 14, y - 14, w + 28, h + 28, 54, "#0a0a0c"); rrect_stroke(c, x - 14, y - 14, w + 28, h + 28, 54, "#ffffff", .2, 2)
            rrect(c, x, y, w, h, 42, "#0f0f12")
            c.save(); c.clipRRect(skia.RRect.MakeRectXY(skia.Rect.MakeXYWH(x, y, w, h), 42, 42), True)
            comment(c, x + 14, y + 140, w - 28, "@just_a_viewer", "...why don't YOU use it yourself? Challenge yourself first.", size=22, i=6, likes="4.7K", hl=1, when="1 day ago")
            if closed > 0:
                c.drawPaint(paint(col("#000000", closed)))
                text(c, "app closed", x + w / 2, y + h / 2, 26, "s", "#666670", closed, "c")
            c.restore()
            rrect(c, x + w / 2 - 60, y + 14, 120, 30, 15, "#000000")
        n = max([nn for tt, nn in counts if t >= tt] or [0])
        if n:
            kk = max(wk(t, tt, .3) for tt, nn in counts if nn == n)
            with Pop(c, 1240, 330, 360, 150, 1, s0=1):
                text(c, "TIMES READ", 1250, 360, 30, "b", "#d4d4dc")
                c.save(); s = mix(1.5, 1, back(kk)); c.translate(1250, 470); c.scale(s, s)
                text(c, f"x{n}", 0, 0, 120, "d", YEL); c.restore()
        if t >= t_was - .1:
            kw = wk(t, t_was - .1, .35)
            text(c, "and I was like...", 1250, 600, 46, "x", "#ffffff", kw, "l")
    def draw(c, t):
        bg(c, "YouTube")
        c.save(); shake(c, t, t_hurt, 22, .6)
        ttl(c, t, .05, "And guys...", 470, 110, t1=t_ego - .5)
        ttl(c, t, t_ego - .45, "my ego got hurt.", 290, 120, t1=t_once - .4, color="#ffffff")
        c.restore()
        egobar(c, t); phone(c, t)
        flash(c, t, t_hurt, "#ff2a2a", .5, .45)
        bgdock(c, 2)
    return cam, draw

from scenes_c import *
from scenes_d import *
from scenes_e import *

C1 = cut_at("and", 15.5, old=True); C2 = cut_at("and", 26.5, old=True); C3 = cut_at("okay", 36.8, old=True)
W_ = lambda w, a: wt(w, a)
CUTS = [("p05", "seven", 50), ("p06", "and", 64.5), ("p07", "so", 70.5), ("p08", "so", 89.5), ("p09", "and", 109.8), ("p10", "so", 139),
        ("p11", "this", 161), ("p12", "and", W_("checked", 173) - .8), ("p13", "but", W_("days", 185)), ("p14", "so", 194.8), ("p15", "page", 202),
        ("p16", "i", 223), ("p17", "and", 235), ("p18", "it", W_("split", 240) - .5), ("p19", "it", W_("picked", 255) - .5), ("p20", "then", 270),
        ("p21", "then", 289), ("p22", "characters", 306.5), ("p23", "the", W_("voices", 320) - .6), ("p24", "and", W_("every", 343) - .6),
        ("p25", "then", 357.5), ("p26", "oh", 360), ("p27", "okay", 389), ("p28", "day", 394.5), ("p29", "i", W_("went", 405) - .4),
        ("p30", "so", W_("sat", 420) - .6), ("p31", "so", W_("nah", 450) - 1.5), ("p32", "and", 480.5), ("p33", "and", W_("uploaded", 495) - .6),
        ("p34", "next", 511), ("p35", "comments", 529.5), ("p36", "day", 554), ("p37", "same", 583), ("p38", "and", W_("worked", 595) - 1.0),
        ("p39", "day", 611), ("p40", "completely", 647.5), ("p41", "challenge", 660), ("p42", "now", 677), ("p43", "the", 706.8),
        ("p44", "and", W_("funny", 726) - .5), ("p45", "here", 739), ("p46", "make", 768.5), ("p47", "okay", 790), ("p48", "and", 822.6),
        ("p49", "that's", 838)]
END = LINES[-1][1] + 1.6
_starts = [("p04", C3)] + [(sid, cut_at(w, a)) for sid, w, a in CUTS]
_fns = {k: v for k, v in globals().items() if k[:1] == "p" and k[1:].isdigit()}
SCENES = [("p01", 0.0, C1, p01), ("p02", C1, C2, p02), ("p03", C2, C3, p03)]
for i, (sid, st) in enumerate(_starts):
    en = _starts[i + 1][1] if i + 1 < len(_starts) else END
    SCENES.append((sid, st, en, _fns[sid]))
