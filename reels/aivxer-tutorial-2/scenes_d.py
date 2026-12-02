"""Tutorial Part 2 — scenes p21 .. p34"""
from common import *

# p21: rebuilt in 3D from code
def p21(T0, D):
    r = R(T0, D); t_reb, t_stock, t_gen, t_room, t_shapes, t_flat, t_lens, t_real = r("rebuilt"), r("stock"), r("image"), r("room"), r("shapes"), r("flat"), r("lens"), r("real", d=D - .8)
    v = V(EP1, 18.0, 405, 720)
    cam = drift(D, 1.0, 1.04)
    sfx(0, "whoosh", .7); sfx(t_reb, "pop", .6); cues([t_stock, t_gen], "click", .8); sfx(t_shapes, "pop", .6); sfx(t_lens, "whoosh_s", .6); sfx(t_real, "ding", .5)
    def shapes(c, x, y, w, h, t):
        # stylised blocks building up
        rnd = random.Random(4)
        cols = ["#e9e4d8", "#c99a5b", "#d94f4f", "#4f83d9", "#f1c7a1", "#7bc47f"]
        for i in range(14):
            kk = wk(t, t_shapes + i * .08, .3)
            if kk <= 0: continue
            bx = x + rnd.uniform(20, w - 160); by = y + rnd.uniform(60, h - 160); s = rnd.uniform(60, 140)
            c.saveLayerAlpha(None, int(255 * kk))
            if i % 3 == 0: c.drawCircle(bx + s / 2, by + s / 2, s / 2, paint(col(cols[i % 6])))
            else: rrect(c, bx, by, s, s * .8, 8, cols[i % 6])
            if t > t_flat: (c.drawCircle(bx + s / 2, by + s / 2, s / 2, paint(col("#111111"), style="stroke", sw=6)) if i % 3 == 0 else rrect_stroke(c, bx, by, s, s * .8, 8, "#111111", 1, 6))
            c.restore()
    def draw(c, t):
        bg(c, "Code")
        ttl(c, t, t_reb - .2, "Rebuilt in 3D — from code", 130, 70)
        P(c, t, t_stock, 380, 260, "no stock footage", 30, "cross", RED)
        P(c, t, t_gen, 380, 360, "no image generator", 30, "cross", RED)
        k = wk(t, t_room - .3, .4)
        with Pop(c, 180, 440, 760, 480, k):
            panel(c, 180, 440, 760, 480, 22)
            text(c, "simple 3D shapes", 220, 490, 26, "b", "#ffffff"); shapes(c, 200, 500, 720, 400, t)
        P(c, t, t_flat, 560, 970, "flat cartoon colours + thick black outlines", 26, "check")
        kv = wk(t, t_lens - .2, .4)
        if kv > 0:
            vwin(c, 1180, 120, 760, v, int((t - t_lens) * FPS), "+ the wide lens on top", a=kv, sc=wsc(t, t_lens - .2))
            arrow(c, 960, 680, 1150, 560, kv)
        P(c, t, t_real, 1395, 980, "a real lens on a real camera", 26, "dot", YEL)
        bgdock(c, 3)
    return cam, draw, [v]

# p22: faces + inverse kinematics
def p22(T0, D):
    r = R(T0, D); t_faces, t_sc, t_ang, t_wor, t_cry, t_ik, t_smart, t_hand, t_elbow, t_lock, t_walkie, t_door = (r("faces"), r("scared"), r("angry"), r("worried"), r("cry"), r("inverse"),
        r("smart"), r("hand"), r("elbow"), r("lock"), r("walkie"), r("door"))
    faces = [("f_maya.png", "scared", t_sc), ("f_cop.png", "angry", t_ang), ("f_leo.png", "worried", t_wor), ("maya.png", "crying", t_cry)]
    tp = Path2([(0, 560, 380), (t_hand, 560, 380), (t_hand + .7, 740, 300), (t_elbow + .5, 680, 560), (t_elbow + 1.3, 460, 520), (D, 600, 330)])
    cam = drift(D, 1.0, 1.03)
    sfx(0, "whoosh", .7); cues([t_sc, t_ang, t_wor, t_cry], "pop", .55); sfx(t_ik, "whoosh_s", .6); sfx(t_hand, "click", .6); cues([t_lock, t_walkie, t_door], "pop", .5)
    def draw(c, t):
        bg(c, "Characters")
        k1 = 1 - lin(t, t_ik - .3, t_ik)
        if k1 > 0:
            c.saveLayerAlpha(None, int(255 * k1))
            ttl(c, t, 0, "Proper faces", 150, 80)
            for i, (nm, s, t0) in enumerate(faces):
                kk = wk(t, t0 - .1, .35)
                if kk > 0:
                    x = 180 + i * 400
                    iwin(c, x, 260, 340, 480, IMG(nm), s, a=kk, sc=wsc(t, t0 - .1), fy=.35)
                    P(c, t, t0, x + 170, 840, s, 30, "dot", [YEL, RED, BLUE, "#9cdcfe"][i])
            c.restore()
        if t > t_ik - .3:
            k = wk(t, t_ik - .3, .4)
            with Pop(c, 120, 90, 820, 820, k):
                panel(c, 120, 90, 820, 820)
                text(c, "Inverse kinematics", 160, 150, 34, "b", "#ffffff")
                text(c, "sounds smart... it's simple", 160, 195, 22, "m", "#a1a1aa", wk(t, t_smart, .3))
                sx, sy = 280, 680; tx, ty = tp.at(t)
                ex, ey, hx, hy = ik(sx, sy, tx, ty, 270, 250)
                pa = paint(col("#c94a5a"), style="stroke", sw=46); pa.setStrokeCap(skia.Paint.kRound_Cap)
                c.drawLine(sx, sy, ex, ey, pa); c.drawLine(ex, ey, hx, hy, pa)
                for (x, y, s) in ((sx, sy, "shoulder"), (ex, ey, "elbow")):
                    c.drawCircle(x, y, 14, paint(col("#ffffff"))); text(c, s, x + 22, y + 40, 22, "s", "#d4d4d8")
                c.drawCircle(hx, hy, 28, paint(col("#e8b48a")))
                kk = wk(t, t_hand, .3)
                if kk > 0:
                    c.drawCircle(tx, ty, 18, paint(col(YEL, kk), style="stroke", sw=4))
                    text(c, "\"hand, go there\"", tx - 110, ty - 34, 26, "s", YEL, kk)
            for i, (nm, t0, s) in enumerate([("fan1.jpg", t_lock, "press a lock button"), ("sig_20.4.png", t_walkie, "hold a walkie-talkie"), ("sig_60.png", t_door, "grab a handle")]):
                if t > t_lock - .3:
                    x = 1000 + i * 300
                    iwin(c, x, 200, 270, 480, IMG(nm), s.split()[-1], a=wk(t, t0 - .2), sc=wsc(t, t0 - .2))
                    P(c, t, t0, x + 135, 780, s, 20, "check")
        bgdock(c, 0)
    return cam, draw

# p23: voices — ElevenLabs
def p23(T0, D):
    r = R(T0, D); t_v, t_emo, t_wh, t_pan, t_cry, t_cuts, t_eff, t_wt, t_mf, t_cr, t_mouth = (r("voices"), r("emotions"), r("whispering"), r("panicking"), r("crying"),
        r("cuts"), r("effects"), r("walkie"), r("muffled"), r("creepy"), r("mouths", d=D - 1.2))
    cam = drift(D, 1.0, 1.03)
    sfx(0, "whoosh", .7); cues([t_wh, t_pan, t_cry], "pop", .55); sfx(t_cuts, "click", .8); cues([t_wt, t_mf, t_cr], "pop", .6); sfx(t_mouth, "ding", .5)
    lines = [(t_wh, "[whispers]", "Don't open it...", "#9cdcfe"), (t_pan, "[panicked]", "LOCK THE DOOR!", RED), (t_cry, "[crying]", "Please... help me.", PINK)]
    def draw(c, t):
        bg(c, "ElevenLabs")
        ttl(c, t, 0, "Voices: ElevenLabs", 120, 70)
        k = wk(t, t_emo - .3, .4)
        with Pop(c, 140, 190, 820, 470, k):
            panel(c, 140, 190, 820, 470, 22)
            text(c, "every line, with emotions", 180, 250, 28, "b", "#ffffff")
            for i, (t0, tg, s, cc) in enumerate(lines):
                kk = wk(t, t0, .3)
                if kk <= 0: continue
                yy = 290 + i * 115
                c.saveLayerAlpha(None, int(255 * kk))
                rrect(c, 180, yy, 740, 95, 16, "#1f1f25"); text(c, tg, 210, yy + 58, 28, "mono", cc); text(c, s, 470, yy + 58, 28, "b", "#ffffff"); c.restore()
        k2 = wk(t, t_cuts - .2, .4)
        with Pop(c, 140, 700, 820, 220, k2):
            panel(c, 140, 700, 820, 220, 22)
            text(c, "cuts out the silences", 180, 750, 26, "b", "#ffffff")
            cut = eio(lin(t, t_cuts + .3, t_cuts + 1.2))
            segs = [(0, .2), (.35, .55), (.75, 1.0)]; X0, WW_ = 190, 720; pos = 0
            for i, (a, b) in enumerate(segs):
                gap = (segs[i][0] - (segs[i - 1][1] if i else 0)) * WW_
                pos += gap * (1 - cut)
                w_ = (b - a) * WW_
                for j in range(int(w_ / 12)):
                    hh = 20 + 50 * abs(math.sin(j * 1.7 + i))
                    rrect(c, X0 + pos + j * 12, 840 - hh / 2, 8, hh, 4, GREEN)
                pos += w_
        for i, (s, t0, cc) in enumerate([("through a walkie-talkie", t_wt, "#9cdcfe"), ("muffled behind a glass door", t_mf, YEL), ("creepy school speaker", t_cr, RED)]):
            P(c, t, t0, 1420, 260 + i * 120, s, 30, "dot", cc)
        km = wk(t, t_mouth - .2, .4)
        if km > 0:
            with Pop(c, 1150, 620, 540, 300, km):
                panel(c, 1150, 620, 540, 300, 22)
                text(c, "mouths move automatically", 1190, 670, 24, "b", "#ffffff")
                o = clamp(env_at(T0 + t) * 1.2)
                c.drawCircle(1300, 800, 90, paint(col("#f1c7a1"))); c.drawCircle(1270, 770, 9, paint(col("#111111"))); c.drawCircle(1330, 770, 9, paint(col("#111111")))
                rrect(c, 1270, 815 - 30 * o, 60, 12 + 60 * o, 6 + 30 * o, "#3a0f12")
                wave(c, 1420, 760, 240, 90, T0 + t, GREEN, 26)
        bgdock(c, 4)
    return cam, draw

# p24: SFX + music in code
def p24(T0, D):
    r = R(T0, D); t_sfx, t_rain, t_door, t_heart, t_hor, t_orig, t_copy, t_thanks = r("sound"), r("rain"), r("door"), r("heartbeat"), r("horror"), r("original"), r("copyright"), r("thank")
    code = ["def rain(dur):", "    noise = random.normal(0, 1, n)", "    return bandpass(noise, 800, 6000)", "", "def door_slam():", "    return thud(55) + crack(0.4)", "",
            "def heartbeat(bpm=72):", "    return lub() + dub(0.18)", "", "def horror_score(dur):", "    return drone(C2) + strings(minor) + hits()"]
    cam = drift(D, 1.0, 1.04)
    sfx(0, "whoosh", .7); sfx(t_door, "hit", .5); sfx(t_heart, "hit", .35); sfx(t_heart + .45, "hit", .3); sfx(t_copy, "click", .8); sfx(t_thanks, "ding", .7)
    def draw(c, t):
        bg(c, "Code")
        ttl(c, t, 0, "Every sound + all the music: code", 120, 64)
        code_window(c, 120, 190, 980, 640, code, reveal=int(max(0, t - .3) * 60), title="sfx.py", size=22, a=wk(t, .1))
        for i, (s, t0) in enumerate([("rain", t_rain), ("door slams", t_door), ("heartbeat", t_heart), ("horror sounds", t_hor)]):
            P(c, t, t0, 1420, 240 + i * 100, s, 32, "check")
        P(c, t, t_orig, 1420, 660, "ALL ORIGINAL", 40, "dot", YEL)
        ks = wk(t, t_copy, .3)
        stamp(c, "NO COPYRIGHT STRIKES", 1420, 800, ks, GREEN, 46, -5)
        P(c, t, t_thanks, 960, 960, "my channel says: thank you, Claude", 30, "dot", CORAL)
        bgdock(c, 3)
    return cam, draw

# p25: packed into one skill
def p25(T0, D):
    r = R(T0, D); t_pack, t_up, t_story, t_whole = r("packed"), r("upload"), r("story"), r("whole")
    v = V(EP1, 100.0, 405, 720)
    cam = drift(D, 1.0, 1.04)
    sfx(0, "whoosh", .7); sfx(t_pack, "pop", .7); sfx(t_up, "click", .7); sfx(t_story, "pop", .6); sfx(t_whole, "ding", .7)
    def draw(c, t):
        bg(c, "Claude")
        ttl(c, t, 0, "...all of it, packed into ONE skill", 150, 70)
        k = wk(t, t_pack, .4)
        with Pop(c, 180, 330, 380, 420, k):
            panel(c, 180, 330, 380, 420, 26, "#1a1410"); rrect_stroke(c, 180, 330, 380, 420, 26, CORAL, 1, 4)
            spark(c, 370, 480, 50, CORAL); text(c, "pov-3d-animation", 370, 620, 26, "b", "#ffffff", 1, "c"); text(c, ".zip", 370, 660, 24, "m", "#a1a1aa", 1, "c")
        arrow(c, 590, 540, 740, 540, wk(t, t_up, .4))
        box(c, 770, 420, 340, 240, "Claude", wk(t, t_up, .35), CORAL, size=44, sub="+ your story")
        arrow(c, 1140, 540, 1290, 540, wk(t, t_story + .4, .4))
        kv = wk(t, t_whole - .3, .4)
        if kv > 0: vwin(c, 1330, 140, 720, v, int((t - t_whole) * FPS), "the whole video", a=kv, sc=wsc(t, t_whole - .3))
        bgdock(c, 1)
    return cam, draw, [v]

# p26: updated the skill (v3)
def p26(T0, D):
    r = R(T0, D); t_one, t_comm, t_2d, t_key, t_fair, t_3d, t_check, t_sand, t_asks, t_fix, t_compl, t_welc = (r("one"), r("comments"), r("2d"), r("key"), r("fair"), r("3d", r("fair")),
        r("checks"), r("sandbox"), r("asks"), r("fix"), r("complained"), r("welcome"))
    fixes = [(t_3d, "Always makes REAL 3D"), (t_check, "Checks 3D works before starting"), (t_sand, "Works inside Claude's own sandbox"),
             (t_asks, "Asks for your ElevenLabs key first"), (t_fix + -.8, "Tells you exactly what to fix")]
    cam = drift(D, 1.0, 1.03)
    sfx(0, "whoosh", .7); sfx(t_one, "ding", .5); cues([t_2d, t_key], "pop", .6); cues([a for a, _ in fixes], "pop", .55); sfx(t_compl, "click", .7); sfx(t_welc, "ding", .8)
    def draw(c, t):
        bg(c, "Claude")
        ttl(c, t, 0, "Oh, one more thing...", 140, 70, t1=t_comm - .3)
        if t > t_comm - .4:
            ttl(c, t, t_comm - .4, "SKILL UPDATED: v3", 140, 76, YEL)
            comment(c, 160, 240, 620, "@tryhard.tom", "It made a 2D video, not 3D like yours?", k=wk(t, t_2d - .3, .4), i=1, likes="211", size=24)
            comment(c, 160, 450, 620, "@neha.makes", "It never asked for my ElevenLabs key.", k=wk(t, t_key - .3, .4), i=4, likes="187", size=24)
            P(c, t, t_fair, 470, 700, "fair enough.", 30, "dot", "#9a9aa5")
            for i, (t0, s) in enumerate(fixes):
                kk = wk(t, t0, .3)
                if kk <= 0: continue
                yy = 250 + i * 110
                c.saveLayerAlpha(None, int(255 * kk))
                rrect(c, 900, yy + 16 * (1 - eout(kk)), 860, 90, 18, "#17171b", .95); rrect_stroke(c, 900, yy, 860, 90, 18, "#ffffff", .1, 1.2)
                check(c, 945, yy + 45, 20, GREEN); text(c, s, 985, yy + 56, 32, "s", "#ffffff"); c.restore()
            P(c, t, t_compl, 960, 900, "You complained, I fixed it.", 34, "dot", CORAL)
            P(c, t, t_welc, 960, 990, "You're welcome.", 30, "check")
        bgdock(c, 1)
    return cam, draw

# p27: skill ready, page ready, ego still hurt
def p27(T0, D):
    r = R(T0, D); t_sk, t_pg, t_ego = r("go", d=.4), r("page"), r("ego")
    cam = drift(D, 1.0, 1.05)
    sfx(0, "whoosh_s", .5); cues([t_sk, t_pg], "ding", .6); sfx(t_ego, "sad", .5)
    def draw(c, t):
        bg(c, "Notes")
        for i, (s, t0, ok) in enumerate([("Skill ready", t_sk, True), ("Page ready", t_pg, True)]):
            kk = wk(t, t0, .3)
            if kk <= 0: continue
            with Pop(c, 560, 220 + i * 150, 800, 120, kk):
                panel(c, 560, 220 + i * 150, 800, 120, 20); check(c, 620, 280 + i * 150, 28, GREEN); text(c, s, 680, 296 + i * 150, 48, "b", "#ffffff")
        ke = wk(t, t_ego, .3)
        if ke > 0:
            pbar(c, 560, 640, 800, 60, .35, YEL, ke, "Ego", "still a bit hurt")
        bgdock(c, 5)
    return cam, draw

# p28: day one — the dangerous thought
def p28(T0, D):
    r = R(T0, D); t_day, t_hard, t_skill, t_dec, t_dang, t_first = r("day"), r("honestly"), r("skill"), r("deciding"), r("dangerous"), r("first", d=D - .8)
    cam = Cam([(0, 960, 540, 1.0), (t_dang - .2, 960, 540, 1.0), (t_first + .3, 960, 540, 1.12), (D, 960, 540, 1.14)])
    sfx(0, "whoosh", .7); sfx(t_day, "hit", .7); sfx(t_skill, "pop", .5); sfx(t_dec, "pop", .5); sfx(t_dang - .2, "rise", .6); sfx(t_first, "ding", .7)
    def draw(c, t):
        bg(c, "Notes")
        daytitle(c, t, t_day - .2, "DAY 1", t1=t_hard + .5)
        if t > t_hard + .4:
            box(c, 300, 260, 600, 180, "Making the video", wk(t, t_hard + .4, .35), size=40, sub="easy: the skill does it")
            box(c, 1020, 260, 600, 180, "Deciding WHAT to make", wk(t, t_dec, .35), YEL, size=40, sub="the hard part")
        kd = wk(t, t_dang, .4)
        if kd > 0:
            with Pop(c, 360, 520, 1200, 300, kd):
                panel(c, 360, 520, 1200, 300, 26, "#24120f"); rrect_stroke(c, 360, 520, 1200, 300, 26, RED, .9, 3)
                text(c, "a dangerous thought...", 960, 600, 32, "s", "#ffb4a8", 1, "c")
                text(c, "What if I finish the WHOLE challenge", 960, 690, 46, "x", "#ffffff", 1, "c")
                text(c, "with the very first video?", 960, 760, 46, "x", YEL, wk(t, t_first - .6, .3), "c")
        bgdock(c, 5)
    return cam, draw

# p29: studied the page — the pattern
def p29(T0, D):
    r = R(T0, D); t_back, t_why, t_pat, t_norm, t_wrong, t_door, t_choice = r("went"), r("which"), r("pattern"), r("normal"), r("wrong"), r("door"), r("choice")
    steps = [("Normal, boring moment", t_norm, "#9cdcfe"), ("Something goes wrong", t_wrong, YEL), ("Someone is at a door", t_door, CORAL), ("A choice: both feel bad", t_choice, RED)]
    prof, grid = IMG("their_profile.png"), IMG("their_grid.png")
    cam = drift(D, 1.0, 1.03)
    sfx(0, "whoosh", .7); sfx(t_pat, "ding", .6); cues([a for _, a, _ in steps], "pop", .6)
    def draw(c, t):
        bg(c, "Instagram")
        k1 = 1 - lin(t, t_pat - .2, t_pat + .2) * .75
        iwin(c, 140, 140, 560, 760, grid, "studying their page", a=wk(t, 0) * k1, fy=.3)
        tag(c, "REFERENCE", 140, 120, wk(t, .3) * k1)
        P(c, t, t_why, 420, 990, "which ones went viral, and why?", 26, "dot", YEL, t1=t_pat)
        ttl(c, t, t_pat - .2, "THE PATTERN", 150, 80, YEL)
        for i, (s, t0, cc) in enumerate(steps):
            y = 260 + i * 170
            box(c, 820, y, 860, 130, s, wk(t, t0, .35), cc, size=40, accent=cc)
            if i: arrow(c, 1250, y - 36, 1250, y - 6, wk(t, t0, .3), "#ffffff", 5)
        bgdock(c, 2)
    return cam, draw

# p30: viral script prompt + gemini
def p30(T0, D):
    r = R(T0, D)
    t_gem, t_prompt, t_paste, t_topic, t_plan, t_six = r("brainstorming", d=.5), r("special"), r("paste"), r("topic"), r("plan"), r("six")
    parts = [("Normal moment", r("normal"), "#9cdcfe"), ("Red flag", r("red"), RED), ("False hope", r("false"), GREEN), ("Peak tension", r("tension"), YEL),
             ("50/50 twist", r("50-50", d=r("tension") + 1), PURP), ("Freeze-frame choice", r("freeze"), CORAL)]
    t_col, t_notif, t_free = r("subtitle"), r("notification"), r("free")
    cam = drift(D, 1.0, 1.03)
    sfx(0, "whoosh", .7); sfx(t_prompt, "pop", .6); sfx(t_paste, "click", .7); cues([a for _, a, _ in parts], "pop", .55); cues([t_col, t_notif], "pop", .5); sfx(t_free, "ding", .8)
    def draw(c, t):
        bg(c, "Gemini")
        k = wk(t, 0, .4)
        with Pop(c, 120, 90, 700, 520, k):
            panel(c, 120, 90, 700, 520, 24, "#131314")
            text(c, "my viral script prompt", 160, 150, 30, "b", "#ffffff")
            for i, nm in enumerate(["Gemini", "ChatGPT", "Claude"]):
                P(c, t, t_paste + i * .25, 240 + i * 200, 230, nm, 24, "check", GREEN)
            s, _ = typed("Topic: night shift at a gas station...", t, t_topic, 30)
            rrect(c, 160, 300, 620, 70, 14, "#2a2a2c"); text(c, s, 180, 345, 22, "m", YEL)
            kp = wk(t, t_plan, .4)
            if kp > 0:
                text(c, "-> full story plan, ~2 minutes", 160, 430, 28, "b", "#ffffff", kp)
                for j in range(5): rrect(c, 160, 460 + j * 26, 600 - j * 70, 14, 7, "#ffffff", .25 * kp)
        text(c, "6 PARTS", 1300, 140, 50, "d", YEL, wk(t, t_six, .3), "c")
        for i, (s, t0, cc) in enumerate(parts):
            y = 180 + i * 110
            box(c, 900, y, 800, 92, f"{i + 1}.  {s}", wk(t, t0, .3), cc, size=36, accent=cc)
        if t > t_col - .2:
            kk = wk(t, t_col - .2, .4)
            with Pop(c, 120, 650, 700, 300, kk):
                panel(c, 120, 650, 700, 300, 22)
                text(c, "every character gets a subtitle colour", 160, 705, 24, "b", "#ffffff")
                for i, (nm, cc) in enumerate([("You", "#ffffff"), ("Girl", PINK), ("Cop", BLUE), ("Phone", YEL)]):
                    text(c, nm, 200 + i * 160, 770, 30, "x", cc)
                kn = wk(t, t_notif, .35)
                if kn > 0:
                    rrect(c, 160, 810, 620, 100, 18, "#2a2410"); text(c, "! LOCAL ALERT", 190, 850, 22, "b", YEL, kn); text(c, "the twist comes in a phone notification", 190, 888, 22, "m", "#ffffff", kn)
        stamp(c, "FREE WITH THE SKILL", 1300, 900, wk(t, t_free, .3), GREEN, 44, -4)
        bgdock(c, 2)
    return cam, draw

# p31: the story (gas station ep1)
def p31(T0, D):
    r = R(T0, D); t_nah, t_two, t_girl, t_lock, t_hit, t_police, t_bang, t_dang, t_whisp, t_look, t_radio = (r("nah"), r("two", r("picked")), r("girl"), r("lock"), r("hit"),
        r("police"), r("bangs"), r("dangerous"), r("whispers"), r("look", r("cop")), r("radio"))
    clips = [(0, 0.0), (t_two - .2, 2.0), (t_girl - .2, 20.0), (t_hit - .2, 31.0), (t_police - .2, 56.0), (t_bang - .2, 62.0), (t_whisp - .2, 46.0), (t_look - .2, 70.0)]
    v = Vid(EP1, 0.0, 405, 720); vs = [Vid(EP1, s, 405, 720) for _, s in clips]
    cam = drift(D, 1.0, 1.03)
    sfx(0, "whoosh", .7); cues([t_nah], "pop", .4); cues([a for a, _ in clips[1:]], "whoosh_s", .4)
    subs = [(t_two, "2:00 AM. Night shift. Alone."), (t_girl, "\"Lock the door! A car is following me!\""), (t_police, "A police car pulls in..."),
            (t_bang, "\"She's the dangerous one. Open the door.\""), (t_whisp, "\"That's not a real cop.\""), (t_look, "No number on the roof. No radio.")]
    def draw(c, t):
        bg(c, "Instagram")
        if t < t_two - .3:
            for i, s in enumerate(["nah...", "nah...", "ooh, maybe this..."]):
                kk = wk(t, t_nah + i * .7, .25)
                text(c, s, 960, 380 + i * 120, 70, "d", YEL if i == 2 else "#ffffff", kk, "c")
        else:
            idx = max([i for i, (a, _) in enumerate(clips) if t >= a] or [0])
            vv = vs[idx]
            vwin(c, 300, 80, 820, vv, int((t - clips[idx][0]) * FPS), "Gas Station · Episode 1", a=wk(t, t_two - .3), sc=wsc(t, t_two - .3))
            tag(c, "THE STORY I PICKED", 1000, 160, wk(t, t_two, .3))
            cur = [s for a, s in subs if t >= a]
            if cur:
                s = cur[-1]; a = [a for a, x in subs if x == s][0]
                ls = wrap(s, 40, 700, "x")
                for i, l in enumerate(ls): text(c, l, 1180, 470 + i * 56, 40, "x", "#ffffff", wk(t, a, .25))
        bgdock(c, 2)
    return cam, draw, vs

# p32: who's lying? -> claude made it
def p32(T0, D):
    r = R(T0, D); t_pocket, t_who, t_unlock, t_gave, t_prev, t_yes, t_full = r("pocket"), r("who's"), r("unlock"), r("gave"), r("preview"), r("yes"), r("full")
    items = [("store", r("store")), ("rain on the glass", r("rain")), ("police lights", r("police")), ("characters", r("characters")), ("voices", r("voices")),
             ("subtitles", r("subtitles")), ("music", r("music")), ("end buttons", r("buttons")), ("EVERYTHING", r("everything"))]
    v1 = Vid(EP1, 84.0, 405, 720); v2 = Vid(EP1, 112.0, 405, 720)
    cam = Cam([(0, 960, 540, 1.0), (t_gave - .3, 960, 540, 1.0), (t_gave + .5, 1050, 420, 1.3), (D, 1050, 460, 1.32)])
    sfx(0, "whoosh_s", .5); sfx(t_who, "ding", .6); sfx(t_gave, "click", .7); sfx(t_yes, "pop", .7); cues([a for _, a in items], "pop", .45)
    def draw(c, t):
        bg(c, "Claude")
        if t < t_gave - .3:
            vv = v2 if t > t_who else v1
            vwin(c, 300, 80, 820, vv, int((t - (t_who if t > t_who else 0)) * FPS), "Gas Station · Episode 1", a=wk(t, 0))
            P(c, t, t_pocket, 1450, 300, "...something in her pocket", 30, "dot", RED)
            ttl(c, t, t_who, "So who's lying?", 470, 80)
            P(c, t, t_unlock, 1450, 620, "UNLOCK THE DOOR", 34, "dot", GREEN)
            P(c, t, t_unlock + .7, 1450, 720, "KEEP IT LOCKED", 34, "dot", RED)
        else:
            msgs = [dict(role="user", text="Here's my story. Use the POV 3D skill.", t0=t_gave - .2),
                    dict(role="ai", text="Here's a 10-second preview first. Want the full episode?", t0=t_prev),
                    dict(role="user", text="Yes!", t0=t_yes),
                    dict(role="ai", text="Rendering the full episode...", t0=t_full, busy=True, items=[(s, a + .3, a) for s, a in items[:-1]])]
            chat_window(c, 160, 60, 1600, 900, t, msgs, a=wk(t, t_gave - .3), sc=wsc(t, t_gave - .3))
            stamp(c, "EVERYTHING", 1500, 880, wk(t, items[-1][1], .3), GREEN, 50, -4)
        bgdock(c, 1)
    return cam, draw, [v1, v2]

# p33: uploaded it, expected nothing
def p33(T0, D):
    r = R(T0, D); t_up, t_cap, t_choice, t_post, t_exp, t_zero, t_mom, t_insta, t_down = r("uploaded"), r("caption"), r("green"), r("post"), r("expected"), r("zero"), r("mom"), r("instagram"), r("phone")
    thumb = IMG("fan1.jpg")
    cam = drift(D, 1.0, 1.04)
    sfx(0, "whoosh", .7); type_sfx(t_cap, "x" * 40, 30); sfx(t_post, "click", .9); sfx(t_post + .1, "ding", .6); sfx(t_exp, "sad", .4); sfx(t_mom, "pop", .5); sfx(t_down, "click", .6)
    def screen(c2, x, y, w, h, t):
        rrect(c2, x, y, w, h, 0, "#000000"); text(c2, "New reel", x + 30, y + 90, 26, "b", "#ffffff")
        draw_img_cover(c2, thumb, x + 30, y + 120, 140, 250, r=12)
        s, _ = typed("A girl runs in screaming... who's lying? Comment green or red", t, t_cap, 30)
        for i, l in enumerate(wrap(s, 18, w - 220)[:5]): text(c2, l, x + 190, y + 150 + i * 26, 18, "m", "#ffffff")
        kk = wk(t, t_choice, .3)
        if kk > 0:
            text(c2, "GREEN: UNLOCK", x + 190, y + 320, 18, "b", GREEN, kk); text(c2, "RED: KEEP LOCKED", x + 190, y + 350, 18, "b", RED, kk)
        pr = t > t_post
        rrect(c2, x + 30, y + h - 110, w - 60, 64, 14, "#0095f6" if not pr else GREEN)
        text(c2, "Share" if not pr else "Posted", x + w / 2, y + h - 68, 26, "b", "#ffffff", 1, "c")
        if t > t_down: c2.drawRect(skia.Rect.MakeXYWH(x, y, w, h), paint(col("#000000", lin(t, t_down, t_down + .4))))
    def draw(c, t):
        bg(c, "Instagram")
        phone(c, 760, 110, 400, 800, lambda c2, x, y, w, h: screen(c2, x, y, w, h, t), wk(t, t_up - .2, .4))
        P(c, t, t_exp, 440, 330, "I expected... nothing", 32, "dot", "#9a9aa5")
        P(c, t, t_zero, 440, 430, "0 followers", 32, "dot", RED)
        km = wk(t, t_mom, .35)
        if km > 0:
            with Pop(c, 1240, 300, 560, 220, km):
                panel(c, 1240, 300, 560, 220, 24)
                text(c, "Who's even going to see this?", 1280, 370, 28, "b", "#ffffff")
                text(c, "My mom?", 1280, 430, 34, "x", PINK)
                text(c, "She doesn't even have Instagram.", 1280, 480, 22, "m", "#c9c9d1", wk(t, t_insta - .4, .3))
        P(c, t, t_down, 1500, 640, "phone down. back to work.", 28, "dot", "#9a9aa5")
        bgdock(c, 2)
    return cam, draw

# p34: next morning — 400K views
def p34(T0, D):
    r = R(T0, D); t_morn, t_open, t_crazy, t_notif, t_400, t_night, t_today, t_479, t_500 = r("next"), r("opened"), r("crazy"), r("notifications"), r("400,000"), r("overnight"), r("today"), r("479,000"), r("500")
    cam = Cam([(0, 960, 540, 1.0), (t_400 - .2, 960, 540, 1.0), (t_400 + .4, 1100, 520, 1.08), (t_today - .2, 1100, 520, 1.08), (t_today + .3, 960, 540, 1.0), (D, 960, 540, 1.02)])
    sfx(0, "whoosh", .7); sfx(t_morn, "ding", .5)
    for i in range(14): sfx(t_crazy + i * .17, "ding", .45)
    sfx(t_400, "hit", .8); sfx(t_479, "ding", .8); sfx(t_500, "pop", .7)
    notes = ["liked your reel", "commented: KEEP IT LOCKED", "started following you", "commented: the cop is fake!", "shared your reel", "liked your reel", "started following you", "commented: PART 2??"]
    def screen(c2, x, y, w, h, t):
        rrect(c2, x, y, w, h, 0, "#000000"); text(c2, "Notifications", x + 30, y + 90, 26, "b", "#ffffff")
        n = int(max(0, t - t_crazy) / .17)
        for i in range(min(n, 30)):
            j = n - 1 - i; yy = y + 120 + i * 78
            if yy > y + h: break
            c2.drawCircle(x + 50, yy + 30, 22, paint(col(AVC[j % 7]))); text(c2, f"user{(j * 37) % 900 + 100}", x + 84, yy + 24, 17, "b", "#ffffff"); text(c2, notes[j % 8], x + 84, yy + 48, 16, "m", "#c9c9d1")
    def draw(c, t):
        bg(c, "Instagram")
        ttl(c, t, 0, "Next morning...", 470, 100, t1=t_open + .2)
        if t > t_open:
            phone(c, 380, 110, 400, 800, lambda c2, x, y, w, h: screen(c2, x, y, w, h, t), wk(t, t_open, .4))
            kv = wk(t, t_400 - .5, .4)
            if kv > 0:
                n = count(t, t_400 - .5, t_400 + .4, 0, 400000) if t < t_today else count(t, t_today, t_479 + .4, 400000, 479000)
                bignum(c, fmt(n), 1320, 470, 170, YEL, kv, sub="views")
            P(c, t, t_night, 1320, 620, "OVERNIGHT · on a brand-new page", 30, "dot", RED, t1=t_today - .2)
            P(c, t, t_today, 1320, 620, "today: 479,000 views", 34, "check", t1=None)
            P(c, t, t_500, 1320, 740, "+500 followers from ONE video", 34, "dot", GREEN)
        bgdock(c, 2)
    return cam, draw
