"""Tutorial Part 2 — scenes p04 .. p20 (challenge -> how the skill was built, part 1)"""
from common import *
THEIR_P, THEIR_G = None, None
def their():
    return IMG("their_profile.png"), IMG("their_grid.png")

# p04: okay, fair point ... challenge accepted ... harder
def p04(T0, D):
    r = R(T0, D); t_ok, t_fair, t_made, t_me, t_acc, t_harder = r("okay"), r("fair"), r("made"), r("me"), r("accepted"), r("harder")
    t_said = r("said", d=t_me + .6)
    cam = drift(D, 1.0, 1.05)
    sfx(0, "whoosh_s", .5); cues([t_ok, t_fair, t_made], "pop", .5); sfx(t_acc - .35, "rise", .6); sfx(t_acc, "hit", .9); sfx(t_harder, "pop", .5)
    def draw(c, t):
        bg(c, "Notes")
        k1 = wk(t, t_ok - .1, .35) * (1 - lin(t, t_said - .1, t_said + .2))
        if k1 > 0:
            big_title(c, "Okay. Fair point.", 330, 120, k1)
            box(c, 560, 470, 800, 150, "I MADE this skill.", wk(t, t_made, .35) * k1, YEL, size=46)
            box(c, 560, 650, 800, 150, "If anyone can grow a page with it...", wk(t, t_me - 1.2, .35) * k1, size=34,
                sub="...it should be me, right?")
        k2 = wk(t, t_acc - .05, .25)
        c.save(); shake(c, t, t_acc, 20, .5)
        stamp(c, "CHALLENGE ACCEPTED", 960, 470, k2, RED, 100)
        c.restore()
        P(c, t, t_harder, 960, 700, "...and I made it even HARDER for myself", 34, "dot", RED)
        flash(c, t, t_acc, "#ffffff", .35, .3)
        bgdock(c, 4)
    return cam, draw

# p05: the rules
def p05(T0, D):
    r = R(T0, D)
    t7, tnew, tzero, tskill, ttarget, tvid, tfol, tweek = r("seven"), r("brand"), r("zero"), r("only"), r("target"), r("video"), r("1,000"), r("week")
    cam = Cam([(0, 960, 540, 1.0), (ttarget - .2, 960, 540, 1.0), (ttarget + .4, 960, 600, 1.06), (D, 960, 600, 1.08)])
    sfx(0, "whoosh", .7); cues([t7, tnew, tzero, tskill], "pop", .6); sfx(ttarget, "rise", .5); sfx(tvid + .3, "ding", .6); sfx(tfol + .2, "ding", .6); sfx(tweek, "hit", .6)
    rules = [(t7, "7 DAYS", "that's all I get", YEL), (tnew, "BRAND-NEW PAGE", "new Instagram account", "#ffffff"),
             (tzero, "0 FOLLOWERS · 0 POSTS", "starting from nothing", "#ffffff"), (tskill, "ONLY MY OWN SKILL", "no team, no animator", CORAL)]
    def draw(c, t):
        bg(c, "Notes")
        k = wk(t, .05, .35)
        with Pop(c, 160, 80, 1600, 860, k):
            panel(c, 160, 80, 1600, 860, 28)
            text(c, "THE 7-DAY CHALLENGE", 220, 160, 48, "d", "#ffffff")
            for i, (t0, s, sub, cc) in enumerate(rules):
                kk = wk(t, t0, .3)
                if kk <= 0: continue
                yy = 210 + i * 110
                c.saveLayerAlpha(None, int(255 * kk))
                rrect(c, 220, yy + 18 * (1 - eout(kk)), 760, 92, 18, "#1f1f25"); check(c, 266, yy + 46, 20, GREEN)
                text(c, s, 306, yy + 46, 32, "b", cc); text(c, sub, 306, yy + 80, 20, "m", "#a1a1aa"); c.restore()
            kt = wk(t, ttarget, .4)
            if kt > 0:
                c.saveLayerAlpha(None, int(255 * kt))
                rrect(c, 1030, 210, 670, 640, 24, "#241c08"); rrect_stroke(c, 1030, 210, 670, 640, 24, YEL, .9, 3)
                text(c, "TARGET", 1365, 290, 44, "d", YEL, 1, "c"); c.restore()
            bignum(c, "100K", 1365, 470, 140, "#ffffff", wk(t, tvid - .1, .4), sub="views on ONE video")
            text(c, "+", 1365, 600, 60, "d", YEL, wk(t, tfol - .3, .3), "c")
            bignum(c, "1,000", 1365, 730, 140, "#ffffff", wk(t, tfol - .1, .4), sub="followers")
        P(c, t, tweek, 960, 980, "IN ONE WEEK", 40, "dot", RED)
        bgdock(c, 5)
    return cam, draw

# p06: what happened next shocked me ... the whole story
def p06(T0, D):
    r = R(T0, D); t_sh, t_story = r("shocked"), r("whole")
    v = V(EP1, 40.0, 405, 720)
    cam = drift(D, 1.0, 1.05)
    sfx(0, "whoosh_s", .5); sfx(t_sh, "hit", .6); sfx(t_story, "whoosh", .6)
    def draw(c, t):
        bg(c, "Instagram")
        k = wk(t, .05, .4) * (1 - lin(t, t_story - .1, t_story + .3))
        if k > 0:
            c.saveLayerAlpha(None, int(255 * k))
            vwin(c, 300, 120, 720, v, int(t * FPS), "spoiler...")
            c.drawRect(skia.Rect.MakeXYWH(300, 158, 405, 720), paint(col("#000000", .35)))
            c.restore()
            bignum(c, "???K", 1260, 470, 170, YEL, wk(t, t_sh, .35), sub="what happened next shocked me too")
        ttl(c, t, t_story, "Let me tell you the whole story", 520, 90)
        bgdock(c, 2)
    return cam, draw, [v]

# p07: day zero, no idea
def p07(T0, D):
    r = R(T0, D); t_day, t_pc, t_idea, t_cook, t_fit, t_mot, t_lambo = r("day"), r("pc", d=1.2), r("idea"), r("cooking"), r("fitness"), r("quotes"), r("lamborghini")
    t_look = r("look", t_fit)
    cam = drift(D, 1.0, 1.04)
    sfx(0, "whoosh", .7); sfx(t_day, "hit", .6); sfx(t_idea, "sad", .5); cues([t_cook, t_fit, t_mot], "pop", .6); cues([t_cook + .9, t_look + .3, t_lambo], "click", .8)
    ideas = [(t_cook, "Cooking?", "I can't cook.", t_cook + .9), (t_fit, "Fitness?", "Bro, look at me.", t_look + .2),
             (t_mot, "Motivation quotes?", "A million pages + a guy next to a Lamborghini", t_lambo)]
    def draw(c, t):
        bg(c, "Notes")
        daytitle(c, t, t_day - .3, "DAY 0", "full motivation. I'm ready.", t1=t_idea - .4)
        if t > t_idea - .4:
            k = wk(t, t_idea - .4, .4)
            with Pop(c, 360, 120, 1200, 800, k):
                panel(c, 360, 120, 1200, 800, 26)
                text(c, "Page ideas", 420, 200, 44, "d", "#ffffff")
                if t < t_cook: text(c, "zero ideas...", 420, 300, 34, "m", "#8b8b96")
                for i, (t0, s, joke, tx) in enumerate(ideas):
                    kk = wk(t, t0, .3)
                    if kk <= 0: continue
                    yy = 250 + i * 200
                    c.saveLayerAlpha(None, int(255 * kk))
                    rrect(c, 420, yy, 1080, 170, 20, "#1f1f25")
                    text(c, s, 470, yy + 72, 46, "b", "#ffffff"); text(c, joke, 470, yy + 128, 28, "m", "#c9c9d1")
                    kx = wk(t, tx, .25)
                    if kx > 0:
                        p = paint(col(RED, kx), style="stroke", sw=8); c.drawLine(460, yy + 58, 460 + 600 * eout(kx), yy + 58, p)
                        cross(c, 1430, yy + 85, 34 * kx, RED)
                    c.restore()
        bgdock(c, 5)
    return cam, draw

# p08: doom scrolling
def p08(T0, D):
    r = R(T0, D); t_ig, t_doom, t_res, t_h1, t_h2, t_tea, t_back, t_cat, t_conf = r("instagram"), r("doom"), r("research"), r("one", 2), r("two"), r("tea"), r("back"), r("40"), r("confidence")
    cam = drift(D, 1.0, 1.06, 960, 540)
    sfx(0, "whoosh", .7); cues([t_res, t_h1, t_h2, t_tea, t_back, t_cat], "pop", .55); sfx(t_conf, "ding", .6)
    feed_cols = ["#f97316", "#8b5cf6", "#06b6d4", "#22c55e", "#ec4899", "#eab308", "#3b82f6", "#ef4444"]
    def feed(c2, x, y, w, h, t):
        sc = max(0, t - t_doom) * 900
        for i in range(60):
            yy = y + i * 330 - sc % (330 * 8) - 0
            cc = feed_cols[i % 8]
            rrect(c2, x + 14, yy + 14, w - 28, 300, 18, cc, .85)
            c2.drawCircle(x + 50, yy + 50, 18, paint(col("#ffffff", .8)))
            rrect(c2, x + 80, yy + 40, 140, 16, 8, "#ffffff", .7)
            if i % 3 == 1:  # cat
                cx_, cy_ = x + w / 2, yy + 180
                c2.drawCircle(cx_, cy_, 60, paint(col("#ffffff", .9)))
                for s in (-1, 1):
                    p = skia.Path(); p.moveTo(cx_ + s * 50, cy_ - 30); p.lineTo(cx_ + s * 58, cy_ - 90); p.lineTo(cx_ + s * 15, cy_ - 55); p.close()
                    c2.drawPath(p, paint(col("#ffffff", .9)))
                    c2.drawCircle(cx_ + s * 22, cy_ - 8, 8, paint(col("#222222")))
        mot = clamp(lin(t, t_doom, t_doom + .2)) * .35
        if mot > 0: c2.drawRect(skia.Rect.MakeXYWH(x, y, w, h), paint(col("#ffffff", mot * .15)))
    def draw(c, t):
        bg(c, "Instagram")
        phone(c, 760, 110, 400, 800, lambda c2, x, y, w, h: feed(c2, x, y, w, h, t), wk(t, t_ig - .2, .4))
        tag(c, "\"FOR RESEARCH\"", 380, 260, wk(t, t_res, .3), YEL, 32)
        hrs = 0 if t < t_h1 else (1 if t < t_h2 else 2 + (t - t_h2) * .4)
        if t > t_h1:
            kk = wk(t, t_h1, .3)
            with Pop(c, 1250, 180, 420, 160, kk):
                panel(c, 1250, 180, 420, 160, 22)
                text(c, "SCREEN TIME", 1290, 230, 24, "b", "#a1a1aa")
                text(c, f"{int(hrs)}h {int((hrs % 1) * 60):02d}m", 1290, 310, 64, "d", RED if hrs >= 2 else "#ffffff")
        P(c, t, t_tea, 1460, 420, "My tea went cold", 28, "cross", RED)
        P(c, t, t_back, 1460, 510, "Back started hurting", 28, "cross", RED)
        if t > t_cat:
            kk = wk(t, t_cat, .3)
            bignum(c, f"{int(count(t, t_cat, t_cat + 1.2, 1, 40))}", 470, 560, 150, "#ffffff", kk, sub="cat videos watched")
        ttl(c, t, t_conf - .4, "wasting time with confidence", 990, 54, YEL)
        bgdock(c, 2)
    return cam, draw

# p09: the reference video, 30.7M
def p09(T0, D):
    r = R(T0, D); t_vid, t_stu, t_fr, t_what, t_nice, t_views, t_W, t_30 = r("video"), r("student"), r("freezes"), r("what"), r("nice"), r("views"), r("what", r("literally")), r("30", r("out"))
    t_cart = r("tune", d=D - .6)
    v = V("ref.mp4", 0.2); v2 = V("ref.mp4", 118.6)
    cam = Cam([(0, 960, 540, 1.0), (t_views, 960, 540, 1.0), (t_views + .6, 1300, 470, 1.25), (t_W + 1.4, 1300, 470, 1.3), (D, 960, 540, 1.0)])
    sfx(0, "whoosh", .7); sfx(t_vid, "pop", .6); sfx(t_fr, "ding", .5); sfx(t_views + .8, "rise", .5); sfx(t_W, "hit", 1.0)
    def draw(c, t):
        bg(c, "Instagram")
        c.save(); shake(c, t, t_W, 26, .6)
        frz = t >= t_fr
        img = v2.frame(int((t - t_fr) * FPS)) if frz else v.frame(int(t * FPS))
        vwin(c, 380, 80, 800, None, 0, "a little 3D cartoon...", a=wk(t, t_vid - .2), sc=wsc(t, t_vid - .2), img=img)
        tag(c, "REFERENCE", 100, 160, wk(t, t_vid + .3))
        P(c, t, t_stu, 1500, 230, "First-person: you're the student", 28, "check")
        P(c, t, t_fr, 1500, 330, "It freezes and asks YOU", 28, "dot", YEL)
        P(c, t, t_what + .3, 1500, 430, "Open the door or keep it locked?", 28, "dot", YEL)
        kv = wk(t, t_views + .3, .5)
        if kv > 0:
            n = count(t, t_views + .3, t_views + 1.6, 0, 30.7)
            bignum(c, f"{n:.1f}M", 1300, 620, 170, YEL, kv, sub="views")
        stamp(c, "WHAT?!", 1350, 830, wk(t, t_W, .25), RED, 90, 6)
        c.restore()
        flash(c, t, t_W, "#ffffff", .3)
        bgdock(c, 2)
    return cam, draw, [v, v2]

# p10: their page — 217K / 21 posts / numbers
def p10(T0, D):
    prof, grid = their()
    r = R(T0, D); t_page, t_217, t_21, t_lunch, t_crazy = r("page"), r("217,000"), r("21"), r("lunch"), r("crazy")
    nums = [r("1.2"), r("2", r("1.2") + .3), r("4.6"), r("4.5"), r("4.4")]; t_click = r("clicked")
    WX, WY, WW, WH = 640, 60, 600, 860
    S = WW / 1224; PH, GH = 984 * S, 2107 * S; CH = WH - 38; SCR = PH + GH - CH
    def scroll(t): return SCR * eio(lin(t, t_crazy - .3, t_crazy + 1.0))
    cam = Cam([(0, 960, 540, 1.0), (t_217 - .3, 960, 540, 1.0), (t_217 + .2, WX + 640 * S, WY + 38 + 340 * S, 1.6),
               (t_lunch - .3, WX + 640 * S, WY + 38 + 340 * S, 1.62), (t_lunch + .4, 960, 540, 1.0), (D, 960, 540, 1.03)])
    sfx(0, "whoosh", .7); sfx(t_page, "pop", .5); sfx(t_217, "ding", .6); sfx(t_21 + .4, "pop", .6); sfx(t_lunch, "pop", .4); cues(nums, "pop", .6); sfx(t_click, "ding", .7)
    def page(c2, x, y, w, h, t):
        rrect(c2, x, y, w, h, 0, "#0c0f14"); sc = scroll(t)
        draw_img(c2, prof, x, y - sc, w, PH); draw_img(c2, grid, x, y + PH - sc, w, GH)
    def draw(c, t):
        bg(c, "Instagram")
        window(c, WX, WY, WW, WH, "Their page", a=wk(t, .05), sc=wsc(t, .05), content=lambda c2, x, y, w, h: page(c2, x, y, w, h, t), bg="#0c0f14")
        tag(c, "REFERENCE PAGE", WX - 330, 140, wk(t, .5))
        ky = wk(t, t_217, .4) * (1 - lin(t, t_lunch, t_lunch + .3))
        ann_circle(c, WX + 650 * S, WY + 38 + 340 * S, 62, ky)
        ann_circle(c, WX + 330 * S, WY + 38 + 340 * S, 50, wk(t, t_21 + .3, .4) * (1 - lin(t, t_lunch, t_lunch + .3)), "#ef4444")
        P(c, t, t_217, 380, 400, "217K followers", 34, "dot", YEL)
        P(c, t, t_21 + .2, 380, 500, "only 21 posts!", 34, "dot", RED)
        P(c, t, t_lunch, 380, 640, "I post more lunch stories than that", 24, "dot", "#9a9aa5")
        for i, (t0, s) in enumerate(zip(nums, ["1.2M", "2M", "4.6M", "4.5M", "4.4M"])):
            P(c, t, t0, 1560, 220 + i * 110, s + " views", 36, "dot", GREEN)
        bgdock(c, 2)
    return cam, draw

# p11: this is the niche — popular vs gold
def p11(T0, D):
    r = R(T0, D); t_niche, t_listen, t_pop, t_crowd, t_gold, t_huge, t_nobody = r("niche"), r("listen"), r("popular"), r("crowded"), r("gold"), r("huge"), r("nobody", d=D - .8)
    cam = drift(D, 1.0, 1.04)
    sfx(0, "whoosh", .7); sfx(t_niche, "hit", .7); sfx(t_listen, "ding", .5); cues([t_pop, t_gold], "pop", .6); sfx(t_huge, "rise", .4)
    rnd = random.Random(2); dots = [(rnd.uniform(0, 1), rnd.uniform(0, 1)) for _ in range(160)]
    def draw(c, t):
        bg(c, "Notes")
        k0 = wk(t, t_niche - .2, .4) * (1 - lin(t, t_pop - .4, t_pop - .1))
        big_title(c, "THIS IS THE NICHE.", 450, 140, k0, YEL)
        P(c, t, t_listen, 960, 620, "the most important part of this video", 32, "dot", RED, t1=t_pop - .4)
        if t > t_pop - .3:
            for j, (x, title, sub, t0, n, colr) in enumerate([(200, "POPULAR", "everybody is here", t_pop, 150, RED), (1000, "THE GOLD", "huge views, almost nobody", t_gold, 3, YEL)]):
                kk = wk(t, t0 - .2, .4)
                with Pop(c, x, 160, 720, 720, kk):
                    panel(c, x, 160, 720, 720, 26)
                    text(c, title, x + 360, 250, 58, "d", colr, 1, "c"); text(c, sub, x + 360, 300, 26, "m", "#c9c9d1", 1, "c")
                    nn = int(n * (eout(lin(t, t0 if j else t_crowd - .5, (t0 if j else t_crowd - .5) + 1.2))))
                    for i in range(nn):
                        dx, dy = dots[i]
                        c.drawCircle(x + 60 + dx * 600, 360 + dy * 470, 14 if j else 10, paint(col("#ffffff" if j else "#9a9aa5", .9)))
                    if j:
                        kz = wk(t, t_huge, .5)
                        if kz > 0:
                            text(c, "VIEWS", x + 360, 780, 30, "b", GREEN, kz, "c")
                            arrow(c, x + 600, 820, x + 600, 420, kz, GREEN, 10)
            P(c, t, t_crowd, 560, 930, "so crowded", 30, "cross", RED)
            P(c, t, t_nobody, 1360, 930, "almost nobody makes it", 30, "check", GREEN)
        bgdock(c, 5)
    return cam, draw

# p12: I checked — barely any pages; why? headache list
def p12(T0, D):
    r = R(T0, D); t_chk, t_barely, t_why, t_head = r("checked"), r("barely"), r("why"), r("headache")
    items = [("3D software", r("3d")), ("an animator", r("animator")), ("characters", r("characters")), ("voice actors", r("voice")), ("sound effects", r("sound")), ("editing", r("editing"))]
    t_team, t_days = r("team"), r("days")
    cam = drift(D, 1.0, 1.04)
    sfx(0, "whoosh", .7); sfx(t_chk, "pop", .5); sfx(t_barely, "sad", .4); sfx(t_head, "hit", .6); cues([tt for _, tt in items], "pop", .55); sfx(t_days, "ding", .5)
    def draw(c, t):
        bg(c, "Instagram")
        k = wk(t, t_chk - .2, .4) * (1 - lin(t, t_why - .2, t_why + .1))
        if k > 0:
            with Pop(c, 560, 140, 800, 700, k):
                panel(c, 560, 140, 800, 700, 24)
                rrect(c, 600, 180, 720, 64, 32, "#26262c"); text(c, "POV choice stories", 640, 222, 26, "m", "#ffffff")
                for i in range(2):
                    kk = wk(t, t_chk + .4 + i * .3, .3)
                    if kk > 0:
                        c.saveLayerAlpha(None, int(255 * kk)); rrect(c, 600, 280 + i * 120, 720, 100, 16, "#1f1f25")
                        c.drawCircle(650, 330 + i * 120, 30, paint(col(AVC[i]))); rrect(c, 700, 312 + i * 120, 300, 18, 9, "#ffffff", .6); c.restore()
                kb = wk(t, t_barely, .3)
                if kb > 0: text(c, "...and that's about it.", 960, 640, 40, "x", RED, kb, "c")
        if t > t_why - .2:
            ttl(c, t, t_why - .2, "Why? It's a HEADACHE.", 190, 90, RED)
            for i, (s, t0) in enumerate(items):
                x = 260 + (i % 3) * 470; y = 330 + (i // 3) * 220
                box(c, x, y, 420, 170, s, wk(t, t0, .3), "#ffffff", size=40)
            P(c, t, t_team, 960, 830, "a whole team", 36, "dot", YEL)
            P(c, t, t_days, 960, 930, "DAYS for one video", 36, "dot", RED)
        bgdock(c, 5)
    return cam, draw

# p13: but me? I don't need a team. I have a skill.
def p13(T0, D):
    r = R(T0, D); t_me, t_team, t_skill = r("me"), r("team"), r("skill", d=D - .6)
    cam = Cam([(0, 960, 540, 1.0), (t_skill - .1, 960, 540, 1.0), (t_skill + .4, 960, 540, 1.12), (D, 960, 540, 1.14)])
    sfx(0, "whoosh_s", .5); sfx(t_me, "pop", .5); sfx(t_team, "click", .8); sfx(t_skill, "hit", .9); sfx(t_skill + .05, "ding", .7)
    def draw(c, t):
        bg(c, "Claude")
        ttl(c, t, t_me - .1, "But me?", 300, 120, t1=t_skill - .3)
        k = wk(t, t_team, .3) * (1 - lin(t, t_skill - .3, t_skill))
        if k > 0:
            box(c, 560, 450, 800, 160, "I don't need a team.", k, size=56)
        ks = wk(t, t_skill - .1, .4)
        if ks > 0:
            with Pop(c, 610, 300, 700, 420, ks):
                panel(c, 610, 300, 700, 420, 30, "#1a1410")
                rrect_stroke(c, 610, 300, 700, 420, 30, CORAL, 1, 4)
                spark(c, 960, 440, 70, CORAL, rot=t)
                text(c, "I HAVE A SKILL.", 960, 640, 64, "d", "#ffffff", 1, "c")
        bgdock(c, 1)
    return cam, draw, [], dict(fade_out=0.0)

# p14: black monitor, "we're doing this", mom
def p14(T0, D):
    r = R(T0, D); t_closed, t_black, t_doing, t_mom, t_move = r("closed"), r("black"), r("we're"), r("mom"), r("move")
    cam = Cam([(0, 960, 540, 1.0), (t_doing - .3, 960, 500, 1.15), (t_mom - .2, 960, 500, 1.15), (t_mom + .3, 960, 540, 1.0), (D, 960, 540, 1.02)])
    sfx(0, "whoosh_s", .5); sfx(t_closed + .2, "click", .9); sfx(t_doing, "hit", .7); sfx(t_mom, "pop", .7); sfx(t_move, "whoosh", .6)
    def draw(c, t):
        bg(c, "Finder")
        off = lin(t, t_closed + .2, t_closed + .5)
        x, y, w, h = 360, 110, 1200, 720
        rrect(c, x - 20, y - 20, w + 40, h + 40, 26, "#111114"); rrect(c, 900, y + h + 20, 120, 110, 0, "#1a1a1e"); rrect(c, 760, y + h + 120, 400, 26, 12, "#1a1a1e")
        rrect(c, x, y, w, h, 10, "#050507")
        if off < 1:
            c.save(); c.clipRect(skia.Rect.MakeXYWH(x, y, w, h)); draw_img_cover(c, IMG("their_grid.png"), x, y, w, h, a=1 - off); c.restore()
        # reflection silhouette
        ks = wk(t, t_black, .5)
        if ks > 0:
            c.saveLayerAlpha(None, int(70 * ks))
            c.drawCircle(960, 430, 120, paint(col("#ffffff"))); rrect(c, 760, 560, 400, 300, 160, "#ffffff"); c.restore()
        kd = wk(t, t_doing - .1, .3)
        if kd > 0: text(c, "\"We're doing this.\"", 960, 360, 80, "d", "#ffffff", kd, "c")
        km = wk(t, t_mom, .35)
        if km > 0:
            with Pop(c, 1180, 600, 600, 170, km):
                panel(c, 1180, 600, 600, 170, 30, "#ffffff")
                text(c, "MOM", 1220, 650, 22, "b", PINK)
                text(c, "Who are you talking to??", 1220, 715, 38, "b", "#111111")
        P(c, t, t_move, 560, 960, "...let's move on.", 30, "dot", "#9a9aa5")
        bgdock(c, 0)
    return cam, draw

# p15: step one — the page
def p15(T0, D):
    r = R(T0, D); t_page, t_named, t_pov, t_logo, t_bio, t_main, t_done, t_zero, t_conf = r("page"), r("named"), r("pov", r("official") + .2), r("logo"), r("bio", d=r("logo") + .7), r("main"), r("done"), r("zero"), r("confident")
    prof = IMG("mypage.png"); logo = IMG("mylogo.png")
    name = "POVX Official"; bio1 = "YOU are the main character"; bio2 = "Animated POV thrillers & horror"
    cam = drift(D, 1.0, 1.04)
    sfx(0, "whoosh", .7); type_sfx(t_named + .2, name, 14); sfx(t_logo, "pop", .7); type_sfx(t_main - .4, bio1 + bio2, 30); sfx(t_done, "ding", .8); sfx(t_conf, "pop", .5)
    def screen(c2, x, y, w, h, t):
        rrect(c2, x, y, w, h, 0, "#000000")
        text(c2, "New account", x + 30, y + 90, 28, "b", "#ffffff")
        kl = wk(t, t_logo, .4)
        c2.drawCircle(x + w / 2, y + 230, 90, paint(col("#26262c")))
        if kl > 0:
            c2.save(); c2.translate(x + w / 2, y + 230); s = back(kl); c2.scale(s, s)
            c2.clipRRect(skia.RRect.MakeRectXY(skia.Rect.MakeXYWH(-90, -90, 180, 180), 90, 90), True)
            draw_img(c2, logo, -95, -95, 190, 190); c2.restore()
        text(c2, "Name", x + 30, y + 370, 18, "m", "#9a9aa5")
        rrect(c2, x + 24, y + 384, w - 48, 54, 12, "#1c1c22"); s, _ = typed(name, t, t_named + .2, 14); text(c2, s, x + 40, y + 420, 24, "b", "#ffffff")
        text(c2, "Bio", x + 30, y + 480, 18, "m", "#9a9aa5")
        rrect(c2, x + 24, y + 494, w - 48, 110, 12, "#1c1c22")
        b, _ = typed(bio1 + "|" + bio2, t, t_main - .4, 30); parts = b.split("|")
        for i, l in enumerate(parts): text(c2, l, x + 40, y + 534 + i * 34, 19, "m", "#ffffff")
        kd = wk(t, t_done, .3)
        if kd > 0:
            c2.drawRect(skia.Rect.MakeXYWH(x, y, w, h), paint(col("#000000", kd)))
            ig_page(c2, x, y + 20, w, h, prof)
            c2.drawRect(skia.Rect.MakeXYWH(x, y, w, h), paint(col("#000000", 0)))
    def draw(c, t):
        bg(c, "Instagram")
        ttl(c, t, .05, "STEP 1: THE PAGE", 140, 70, YEL)
        phone(c, 760, 190, 400, 760, lambda c2, x, y, w, h: screen(c2, x, y, w, h, t), wk(t, .1, .4))
        P(c, t, t_pov, 450, 420, "POV = your point of view", 30, "dot", YEL)
        P(c, t, t_logo, 450, 520, "made the logo", 30, "check")
        P(c, t, t_main, 450, 620, "wrote the bio", 30, "check")
        for i, s in enumerate(["0 posts", "0 followers"]):
            P(c, t, t_zero + i * .4, 1480, 420 + i * 100, s, 34, "dot", RED)
        P(c, t, t_conf, 1480, 640, "logo > my confidence", 28, "dot", "#9a9aa5")
        bgdock(c, 2)
    return cam, draw

# p16: step two — recreate this style
def p16(T0, D):
    r = R(T0, D); t_make, t_not, t_same, t_took, t_gave, t_rec = r("make"), r("not"), r("same"), r("took"), r("gave"), r("recreate")
    att = IMG("ref_0.2.png")
    msgs = [dict(role="user", text="Recreate this style.", t0=t_rec - .1, attach=att, attach_name="their_video.mp4")]
    cam = Cam([(0, 960, 540, 1.0), (t_gave, 960, 540, 1.0), (t_gave + .8, 1000, 360, 1.3), (D, 1000, 360, 1.34)])
    sfx(0, "whoosh", .7); cues([t_not, t_same], "pop", .5); sfx(t_gave, "click", .7); sfx(t_rec, "pop", .6)
    def draw(c, t):
        bg(c, "Claude")
        k1 = 1 - lin(t, t_took - .3, t_took)
        if k1 > 0:
            c.saveLayerAlpha(None, int(255 * k1))
            ttl(c, t, .05, "STEP 2: SAME STYLE", 300, 100, YEL)
            P(c, t, t_not, 700, 520, "not \"kind of similar\"", 34, "cross", RED)
            P(c, t, t_same, 1220, 520, "the SAME feel", 34, "check", GREEN)
            c.restore()
        if t > t_took - .3:
            chat_window(c, 230, 60, 1460, 880, t, msgs, a=wk(t, t_took - .3), sc=wsc(t, t_took - .3))
        bgdock(c, 1)
    return cam, draw

# p17: blew my mind — writes its own script like a scientist
def p17(T0, D):
    r = R(T0, D); t_blew, t_guess, t_script, t_sci = r("blew"), r("guess"), r("script"), r("scientist")
    lines = ["import cv2, numpy as np", "", "def analyze(video):", "    frames = split_into_frames(video)", "    sheets = contact_sheets(frames)",
             "    motion = optical_flow(frames)      # camera moves", "    palette = dominant_colours(frames)", "    subs = subtitle_timing(frames)",
             "    lens = fit_lens(frames)", "    return report(sheets, motion, palette, subs, lens)"]
    total = sum(len(l) for l in lines)
    cam = drift(D, 1.0, 1.05)
    sfx(0, "whoosh", .7); sfx(t_blew, "hit", .6); sfx(t_guess, "click", .7); type_sfx(t_script, "x" * 120, 50, 4, .7); sfx(t_sci, "ding", .6)
    def draw(c, t):
        bg(c, "Claude")
        kb = wk(t, 0, .3) * (1 - lin(t, t_guess - .2, t_guess + .1))
        big_title(c, "This blew my mind.", 470, 120, kb)
        if t > t_guess - .2:
            P(c, t, t_guess - .2, 960, 120, "it didn't just look and guess", 32, "cross", RED)
            rv = int(max(0, t - t_script) * 50)
            code_window(c, 300, 190, 1320, 640, lines, reveal=rv, title="analyze_reference.py", size=22, a=wk(t, t_script - .3), sc=wsc(t, t_script - .3))
            tag(c, "MEASURING, LIKE A SCIENTIST", 1180, 900, wk(t, t_sci, .3), YEL, 30)
        bgdock(c, 3)
    return cam, draw

# p18: frames -> contact sheets, optical flow -> camera moves
def p18(T0, D):
    r = R(T0, D); t_split, t_sheet, t_once, t_pix, t_cam, t_still, t_pan, t_snap = r("split"), r("contact"), r("once"), r("pixels"), r("camera"), r("still"), r("pan"), r("snap", d=D - .5)
    sheet = IMG("sheet.jpg"); v = V("ref.mp4", 2.0, 405, 720)
    cam = drift(D, 1.0, 1.04)
    sfx(0, "whoosh", .7); sfx(t_split, "pop", .6); sfx(t_sheet, "pop", .6); sfx(t_pix, "whoosh_s", .5); cues([t_still, t_pan], "pop", .6); sfx(t_snap, "whoosh_s", .8)
    def draw(c, t):
        bg(c, "Analysis")
        k1 = 1 - lin(t, t_pix - .4, t_pix - .1)
        if k1 > 0:
            c.saveLayerAlpha(None, int(255 * k1))
            vwin(c, 160, 140, 640, v, int(t * FPS), "their video", a=wk(t, 0))
            tag(c, "REFERENCE", 160, 110, wk(t, .3))
            arrow(c, 560, 470, 700, 470, wk(t, t_split, .4))
            ks = wk(t, t_sheet - .2, .5)
            if ks > 0: iwin(c, 720, 200, 1080, 480, sheet, "contact sheet — every scene at once", a=ks, sc=wsc(t, t_sheet - .2))
            P(c, t, t_split, 1260, 800, "split into frames", 28, "check")
            P(c, t, t_once, 1260, 890, "see every scene at once", 28, "check")
            c.restore()
        if t > t_pix - .4:
            k = wk(t, t_pix - .4, .4)
            with Pop(c, 200, 160, 1520, 720, k):
                panel(c, 200, 160, 1520, 720, 24)
                text(c, "Optical flow  ->  how the camera moves", 250, 230, 34, "b", "#ffffff")
                px0, py0, pw, ph = 260, 300, 1400, 460
                c.drawLine(px0, py0 + ph, px0 + pw, py0 + ph, paint(col("#ffffff", .3), style="stroke", sw=2))
                prog = clamp((t - t_cam) / 3.0)
                pth = skia.Path(); N = 200
                def fv(u):
                    if u < .25: return .03
                    if u < .55: return .03 + .35 * math.sin(math.pi * (u - .25) / .3)
                    if u < .75: return .04
                    if u < .82: return .03 + 1.0 * math.sin(math.pi * (u - .75) / .07)
                    return .03
                for i in range(int(N * prog) + 1):
                    u = i / N; X = px0 + pw * u; Y = py0 + ph - ph * .9 * fv(u)
                    (pth.moveTo if i == 0 else pth.lineTo)(X, Y)
                pp = paint(col(CORAL), style="stroke", sw=6); pp.setStrokeJoin(skia.Paint.kRound_Join); c.drawPath(pth, pp)
                for s, u, t0, cc in [("STILL", .12, t_still, "#9cdcfe"), ("SMOOTH SLOW PAN", .4, t_pan, GREEN), ("FAST SNAP", .785, t_snap, RED)]:
                    label(c, s, px0 + pw * u, py0 + (40 if s != "STILL" else ph - 80), wk(t, t0, .3), cc, 26)
        bgdock(c, 3)
    return cam, draw, [v]

# p19: real colours + subtitle timing
def p19(T0, D):
    r = R(T0, D); t_col, t_walls, t_desk, t_skin, t_subs, t_pops, t_big, t_long = r("colors"), r("walls"), r("desks"), r("skin"), r("subtitles"), r("pops"), r("big", d=r("pops") + 1.5), r("long")
    fr = IMG("ref_6.2.png")
    sw = [("#e9e4d8", "walls", t_walls), ("#c99a5b", "desks", t_desk), ("#f1c7a1", "skin", t_skin), ("#3d5a80", "", t_skin + .2), ("#222222", "outline", t_skin + .35)]
    cam = drift(D, 1.0, 1.04)
    sfx(0, "whoosh", .7); cues([t_walls, t_desk, t_skin], "pop", .6); sfx(t_subs, "whoosh_s", .5); cues([t_pops, t_big, t_long], "pop", .55)
    def draw(c, t):
        bg(c, "Analysis")
        iwin(c, 160, 120, 480, 760, fr, "frame", a=wk(t, 0), fx=.5)
        tag(c, "REFERENCE", 160, 100, wk(t, .3))
        k = wk(t, t_col - .2, .4)
        with Pop(c, 720, 120, 1040, 330, k):
            panel(c, 720, 120, 1040, 330, 22)
            text(c, "Real colours, picked from the video", 760, 180, 30, "b", "#ffffff")
            for i, (cc, nm, t0) in enumerate(sw):
                kk = wk(t, t0, .3)
                if kk <= 0: continue
                x = 760 + i * 195
                with Pop(c, x, 220, 170, 170, kk):
                    rrect(c, x, 220, 170, 150, 18, cc); rrect_stroke(c, x, 220, 170, 150, 18, "#ffffff", .3, 2)
                    text(c, nm, x + 85, 410, 22, "s", "#ffffff", 1, "c")
        k2 = wk(t, t_subs - .2, .4)
        with Pop(c, 720, 500, 1040, 380, k2):
            panel(c, 720, 500, 1040, 380, 22)
            text(c, "Subtitle timing", 760, 560, 30, "b", "#ffffff")
            words = ["Dead", "quiet.", "Just", "me", "and", "the", "crickets."]
            for i, wd in enumerate(words):
                kk = wk(t, t_pops + i * .18, .2)
                x = 760 + i * 140
                rrect(c, x, 600, 120, 40, 8, YEL if kk > 0 else "#2a2a30", .9 if kk else 1)
                if kk > 0: text(c, wd, x + 60, 700, 26 if i != 6 else 24, "b", "#ffffff", kk, "c")
            P(c, t, t_pops, 900, 790, "when it pops", 24, "check")
            P(c, t, t_big, 1150, 790, "how big", 24, "check")
            P(c, t, t_long, 1400, 790, "how long", 24, "check")
        bgdock(c, 3)
    return cam, draw

# p20: the lens
def p20(T0, D):
    r = R(T0, D); t_lens, t_fish, t_cheap, t_meas, t_stereo, t_basic, t_faces, t_know, t_one = r("lens"), r("fish"), r("cheap"), r("measured"), r("stereographic"), r("basically"), r("faces"), r("know"), r("found")
    cam = drift(D, 1.0, 1.04)
    sfx(0, "whoosh", .7); sfx(t_lens, "hit", .6); sfx(t_cheap, "click", .7); sfx(t_stereo, "ding", .8); sfx(t_know, "pop", .5); sfx(t_one, "pop", .5)
    def draw(c, t):
        bg(c, "Analysis")
        k0 = wk(t, 0, .4) * (1 - lin(t, t_fish - .1, t_fish + .2))
        if k0 > 0: big_title(c, "THE SECRET: THE LENS", 500, 110, k0, YEL)
        if t > t_fish - .1:
            for j, (x, kind, title, t0, ok) in enumerate([(240, "barrel", "cheap bulging fisheye", t_cheap, False), (1020, "stereo", "stereographic lens", t_stereo, True)]):
                kk = wk(t, (t_fish - .1) if j == 0 else t_meas, .4)
                with Pop(c, x, 160, 660, 640, kk):
                    panel(c, x, 160, 660, 640, 24)
                    grid_warp(c, x + 90, 210, 480, 480, kind, a=1)
                    text(c, title, x + 330, 760, 32, "b", RED if not ok else GREEN, 1, "c")
                if j == 0 and t > t_cheap: cross(c, x + 600, 220, 30 * wk(t, t_cheap, .3), RED)
                if j == 1 and t > t_stereo: check(c, x + 600, 220, 30, GREEN, wk(t, t_stereo, .3))
            P(c, t, t_basic, 960, 880, "shows a lot of the room, keeps faces normal", 30, "dot", YEL)
            P(c, t, t_know, 560, 980, "I didn't even know that was a thing", 26, "dot", "#9a9aa5")
            P(c, t, t_one, 1380, 980, "found from ONE video", 26, "check")
        bgdock(c, 3)
    return cam, draw
