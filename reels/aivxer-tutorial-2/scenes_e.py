"""Tutorial Part 2 — scenes p35 .. p49"""
from common import *

# p35: comment chaos + challenge check
def p35(T0, D):
    r = R(T0, D); t_ch, t_k1, t_k2, t_k3, t_exact, t_check, t_done, t_d1, t_almost, t_still, t_half = (r("comments"), r("keep"), r("no"), r("why"), r("exactly"), r("check"),
        r("done"), r("day", r("done")), r("almost"), r("still"), r("half"))
    cms = [("@lena.k", "KEEP IT LOCKED, the girl has a knife!", t_k1, 0), ("@marcus_92", "No bro, the cop is FAKE. Look at the roof!", t_k2, 3), ("@quietkid", "Why is nobody talking about the radio?!", t_k3, 5)]
    cam = drift(D, 1.0, 1.03)
    sfx(0, "whoosh", .7); cues([a for _, _, a, _ in cms], "pop", .6); sfx(t_check, "pop", .5); sfx(t_done, "ding", .9); sfx(t_d1, "hit", .6); sfx(t_still, "pop", .5)
    def draw(c, t):
        bg(c, "Instagram")
        k1 = 1 - lin(t, t_check - .3, t_check)
        if k1 > 0:
            c.saveLayerAlpha(None, int(255 * k1))
            ttl(c, t, 0, "The comments: total chaos", 140, 70, RED)
            for i, (n, b, t0, ci) in enumerate(cms):
                comment(c, 260 + i * 140, 230 + i * 210, 1100, n, b, k=wk(t, t0 - .1, .35), i=ci, likes=["2.8K", "3.1K", "1.9K"][i], size=30)
            P(c, t, t_exact, 960, 960, "exactly what I wanted", 32, "check")
            c.restore()
        if t > t_check - .3:
            k = wk(t, t_check - .3, .4)
            with Pop(c, 260, 140, 1400, 760, k):
                panel(c, 260, 140, 1400, 760, 26)
                text(c, "CHALLENGE CHECK", 960, 230, 54, "d", YEL, 1, "c")
                text(c, "1 video with 100K views", 330, 360, 40, "b", "#ffffff")
                kd = wk(t, t_done, .3)
                if kd > 0: check(c, 1540, 345, 34, GREEN, kd); text(c, "DONE", 1490, 362, 40, "d", GREEN, kd, "r")
                P(c, t, t_d1, 960, 450, "on DAY ONE!", 34, "dot", YEL)
                pbar(c, 330, 640, 1260, 70, .5 * wk(t, t_still, 1.0), YEL, wk(t, t_still - .2, .3), "1,000 followers", "~500 / 1,000")
                P(c, t, t_half, 960, 810, "half done. half left.", 30, "dot", "#c9c9d1")
                P(c, t, t_almost, 960, 540, "(I almost replied to that comment...)", 24, "dot", "#9a9aa5", t1=t_still)
        bgdock(c, 2)
    return cam, draw

# p36: day 2 — part two
def p36(T0, D):
    r = R(T0, D); t_day, t_cheat, t_tells, t_voted, t_froze, t_unlock, t_wrong, t_fight, t_run, t_bang, t_seat, t_new, t_open, t_hw = (r("day"), r("cheat"), r("literally"), r("voted"),
        r("froze"), r("unlock"), r("wrong"), r("fighting"), r("run"), r("banging"), r("seat"), r("new"), r("open"), r("highway"))
    clips = [(t_unlock - .2, 0.0), (t_wrong - .2, 8.0), (t_fight - .2, 12.0), (t_run - .2, 28.0), (t_bang - .2, 50.0), (t_seat - .2, 54.0), (t_new - .2, 76.0)]
    vs = [Vid(EP2, s, 405, 720) for _, s in clips]
    cam = drift(D, 1.0, 1.03)
    sfx(0, "whoosh", .7); sfx(t_day, "hit", .7); sfx(t_cheat, "ding", .6); sfx(t_voted, "pop", .6); cues([a for a, _ in clips], "whoosh_s", .4)
    def draw(c, t):
        bg(c, "Instagram")
        daytitle(c, t, t_day - .2, "DAY 2", t1=t_cheat - .2)
        if t_cheat - .3 < t < t_unlock - .3:
            stamp(c, "CHEAT CODE", 960, 300, wk(t, t_cheat, .3), YEL, 90, -4)
            P(c, t, t_tells, 960, 520, "the audience tells you what to make next", 34, "dot", YEL)
            P(c, t, t_voted, 640, 660, "comments voted", 30, "check")
            P(c, t, t_froze, 1280, 660, "Part 2 starts where Part 1 froze", 30, "check")
        if t >= t_unlock - .3:
            idx = max([i for i, (a, _) in enumerate(clips) if t >= a] or [0])
            vwin(c, 300, 80, 820, vs[idx], int((t - clips[idx][0]) * FPS), "Gas Station · Part 2", a=wk(t, t_unlock - .3), sc=wsc(t, t_unlock - .3))
            for i, (s, t0, cc) in enumerate([("you unlock the door", t_unlock, "#ffffff"), ("everything goes wrong", t_wrong, RED), ("they start fighting", t_fight, "#ffffff"),
                                              ("you run into the rain", t_run, "#ffffff"), ("banging from the police car", t_bang, YEL), ("someone locked in the back seat", t_seat, YEL)]):
                P(c, t, t0, 1440, 170 + i * 90, s, 26, "dot", cc)
            P(c, t, t_open, 1300, 760, "OPEN THE CAR DOOR", 32, "dot", GREEN)
            P(c, t, t_hw, 1600, 860, "RUN TO THE HIGHWAY", 32, "dot", RED)
        bgdock(c, 2)
    return cam, draw, vs

# p37: same process -> 111K, 900 followers
def p37(T0, D):
    r = R(T0, D); t_same, t_gem, t_cl, t_out, t_blew, t_111, t_900 = r("same"), r("gemini"), r("claude"), r("video"), r("blew", d=r("video") + 1), r("111,000"), r("900")
    cam = drift(D, 1.0, 1.03)
    sfx(0, "whoosh", .7); cues([t_gem, t_cl, t_out], "pop", .6); sfx(t_111, "ding", .8); sfx(t_900, "pop", .7)
    def draw(c, t):
        bg(c, "Notes")
        ttl(c, t, 0, "Same process", 160, 80)
        for i, (s, t0, cc) in enumerate([("Story with Gemini", t_gem, "#8ab4f8"), ("Story into Claude", t_cl, CORAL), ("Video out", t_out, GREEN)]):
            box(c, 180 + i * 560, 250, 440, 160, s, wk(t, t0, .35), cc, size=38)
            if i: arrow(c, 180 + i * 560 - 100, 330, 180 + i * 560 - 20, 330, wk(t, t0, .3))
        kv = wk(t, t_blew - .2, .4)
        if kv > 0:
            n = count(t, t_blew - .2, t_111 + .3, 0, 111000)
            bignum(c, fmt(n), 700, 640, 160, YEL, kv, sub="views on Part 2")
        pbar(c, 1130, 620, 600, 66, .5 + .4 * wk(t, t_900, 1.0), YEL, wk(t, t_900 - .3, .3), "followers", "~900 / 1,000")
        bgdock(c, 5)
    return cam, draw

# p38: power of a series
def p38(T0, D):
    r = R(T0, D); t_well, t_back, t_power, t_reason, t_miss, t_900, t_close, t_smell = r("worked"), r("came"), r("power"), r("reason"), r("miss"), r("900"), r("close"), r("smell")
    cam = Cam([(0, 960, 540, 1.0), (t_900 - .2, 960, 540, 1.0), (t_smell + .3, 960, 600, 1.12), (D, 960, 600, 1.13)])
    sfx(0, "whoosh", .7); sfx(t_power, "ding", .7); cues([t_power + .2, t_power + .5, t_power + .8], "pop", .5); sfx(t_900, "pop", .6); sfx(t_smell, "rise", .5)
    def draw(c, t):
        bg(c, "Notes")
        P(c, t, t_back, 960, 160, "Part 1 viewers came back looking for Part 2", 32, "check")
        ttl(c, t, t_power - .2, "THE POWER OF A SERIES", 300, 80, YEL)
        for i, (s, cc) in enumerate([("PART 1", "#ffffff"), ("PART 2", "#ffffff"), ("FINALE", YEL)]):
            t0 = t_power + .2 + i * .3
            box(c, 260 + i * 520, 380, 360, 160, s, wk(t, t0, .35), cc, size=48)
            if i: arrow(c, 260 + i * 520 - 140, 460, 260 + i * 520 - 30, 460, wk(t, t0, .3))
        P(c, t, t_reason, 960, 620, "every part = a reason to follow", 34, "dot", GREEN)
        pbar(c, 460, 820, 1000, 70, .9, YEL, wk(t, t_900 - .2, .3), "900 followers", "so close...")
        bgdock(c, 5)
    return cam, draw

# p39: day 3 — 80s sci-fi
def p39(T0, D):
    r = R(T0, D); t_day, t_test, t_any, t_changed, t_80, t_1986, t_bmx, t_walk, t_lights, t_glow, t_two, t_basement, t_woods, t_same, t_friend, t_trap = (r("day"), r("test"), r("anything"),
        r("changed"), r("80s"), r("1986"), r("bmx"), r("walkie"), r("streetlight"), r("glow"), r("two"), r("basement"), r("woods"), r("same"), r("best", r("one")), r("trap"))
    clips = [(t_80 - .2, 0.0), (t_walk - .2, 8.0), (t_lights - .2, 16.0), (t_glow - .2, 32.0), (t_basement - .2, 42.0), (t_woods - .2, 58.0), (t_friend - .2, 66.0)]
    vs = [Vid(SIG, s, 405, 720) for _, s in clips]
    cam = drift(D, 1.0, 1.03)
    sfx(0, "whoosh", .7); sfx(t_day, "hit", .7); cues([t_test, t_any], "pop", .5); cues([a for a, _ in clips], "whoosh_s", .4); sfx(t_trap, "hit", .6)
    def draw(c, t):
        bg(c, "Instagram")
        daytitle(c, t, t_day - .2, "DAY 3", t1=t_test - .1)
        if t_test - .2 < t < t_80 - .3:
            ttl(c, t, t_test - .2, "Is this a one-time thing?", 400, 80)
            ttl(c, t, t_any, "...or can the skill make ANYTHING?", 560, 64, YEL)
        if t >= t_80 - .3:
            idx = max([i for i, (a, _) in enumerate(clips) if t >= a] or [0])
            vwin(c, 300, 80, 820, vs[idx], int((t - clips[idx][0]) * FPS), "80s sci-fi horror · Episode 1", a=wk(t, t_80 - .3), sc=wsc(t, t_80 - .3))
            P(c, t, t_80, 1440, 160, "completely new topic", 28, "check")
            for i, (s, t0, cc) in enumerate([("1986 · BMX ride home at night", t_1986, "#ffffff"), ("best friend on a walkie-talkie", t_walk, "#9cdcfe"),
                                              ("streetlights die, one by one", t_lights, "#ffffff"), ("red glow behind the power plant", t_glow, RED),
                                              ("radio: \"It's not me!\"", t_basement, "#9cdcfe"), ("same voice from the woods", t_woods, YEL)]):
                P(c, t, t0, 1440, 260 + i * 90, s, 26, "dot", cc)
            P(c, t, t_friend, 1300, 860, "one is your best friend", 30, "check")
            P(c, t, t_trap, 1600, 950, "one is a trap", 30, "cross", RED)
        bgdock(c, 2)
    return cam, draw, vs

# p40: different world -> 31K -> crossed 1,000
def p40(T0, D):
    r = R(T0, D); t_world, t_chars, t_lights, t_synth, t_all, t_day, t_31, t_cross = r("completely"), r("characters"), r("lights"), r("soundtrack", d=r("lights") + .8), r("all"), r("one"), r("31,000"), r("crossed")
    v = Vid(SIG, 20.0, 405, 720)
    cam = drift(D, 1.0, 1.04)
    sfx(0, "whoosh_s", .5); cues([t_chars, t_lights, t_synth], "pop", .55); sfx(t_31, "ding", .7); sfx(t_cross, "hit", .8)
    def draw(c, t):
        bg(c, "Instagram")
        vwin(c, 200, 120, 760, v, int(t * FPS), "a completely different world", a=wk(t, 0))
        for i, (s, t0) in enumerate([("different characters", t_chars), ("different lights", t_lights), ("80s synth soundtrack", t_synth)]):
            P(c, t, t0, 1300, 200 + i * 100, s, 30, "check")
        P(c, t, t_all, 1300, 500, "the skill made all of it", 30, "dot", CORAL)
        kv = wk(t, t_day, .4)
        if kv > 0: bignum(c, fmt(count(t, t_day, t_31 + .3, 0, 31000)), 1300, 720, 130, YEL, kv, sub="views")
        kc = wk(t, t_cross - .2, .4)
        if kc > 0:
            fol = count(t, t_cross - .2, t_cross + .8, 900, 1000)
            pbar(c, 1000, 900, 640, 56, fol / 1000, GREEN if fol >= 999 else YEL, kc, None, f"{int(fol):,} followers")
        bgdock(c, 2)
    return cam, draw, [v]

# p41: challenge complete
def p41(T0, D):
    r = R(T0, D); t_comp, t_100, t_479, t_1000, t_1183, t_seven, t_three, t_guy, t_thank, t_hurt, t_grew = (r("challenge"), r("100,000"), r("479,000"), r("1,000"), r("1,183"), r("seven"), r("three"),
        r("guy"), r("thank"), r("hurt"), r("grew"))
    cam = drift(D, 1.0, 1.03)
    sfx(0, "whoosh", .7); sfx(t_comp, "hit", 1.0); sfx(t_comp + .05, "ding", .9); sfx(t_479, "ding", .7); sfx(t_1183, "ding", .7); sfx(t_three, "hit", .7); sfx(t_thank, "heart", .8)
    def draw(c, t):
        bg(c, "Notes")
        k0 = wk(t, t_comp - .1, .3) * (1 - lin(t, t_100 - .4, t_100 - .1))
        c.save(); shake(c, t, t_comp, 18, .5)
        stamp(c, "CHALLENGE COMPLETE", 960, 480, k0, GREEN, 110, -5)
        c.restore()
        flash(c, t, t_comp, "#ffffff", .35)
        if t > t_100 - .4:
            k = wk(t, t_100 - .4, .4) * (1 - lin(t, t_guy - .3, t_guy))
            if k > 0:
                with Pop(c, 260, 120, 1400, 760, k):
                    panel(c, 260, 120, 1400, 760, 26)
                    text(c, "TARGET", 760, 210, 34, "b", "#a1a1aa", 1, "c"); text(c, "WE GOT", 1300, 210, 34, "b", YEL, 1, "c")
                    for i, (tg, got, t0, t1) in enumerate([("100K views", "479K", t_100, t_479), ("1,000 followers", "1,183", t_1000, t_1183)]):
                        yy = 360 + i * 200
                        text(c, tg, 760, yy, 54, "x", "#ffffff", wk(t, t0, .3), "c")
                        bignum(c, got, 1300, yy + 10, 100, GREEN, wk(t, t1, .35))
                    ks = wk(t, t_seven, .3)
                    if ks > 0:
                        text(c, "7 days", 760, 790, 54, "x", "#ffffff", ks, "c")
                        bignum(c, "3 DAYS", 1300, 800, 90, YEL, wk(t, t_three, .35))
            if t > t_guy - .3:
                kk = wk(t, t_guy - .3, .4)
                comment(c, 560, 200, 800, "@just_a_viewer", "Bro, you keep giving us this skill... why don't YOU use it yourself? Challenge yourself first.", k=kk, i=6, likes="4.7K", hl=1, size=26, when="1 day ago")
                kh = wk(t, t_thank, .4)
                if kh > 0:
                    heart(c, 960, 640, 90 * back(min(1, kh * 1.4)), "#ff3b5c", 1)
                    text(c, "Thank you, bro. Seriously.", 960, 800, 50, "d", "#ffffff", kh, "c")
                    text(c, "You hurt my ego, but you grew my page.", 960, 880, 36, "s", YEL, wk(t, t_hurt, .3), "c")
        bgdock(c, 5)
    return cam, draw

# p42: honest — not every video blows up
def p42(T0, D):
    r = R(T0, D); t_honest, t_not, t_kept, t_fin, t_s2, t_school, t_norm, t_hit, t_lying = r("honest"), r("not"), r("kept"), r("finale"), r("season"), r("school"), r("normal"), r("hit"), r("lying")
    vids = [("episode3_finale.jpg", "Gas Station finale", "~30K", t_fin, GREEN), ("s2e1_into_the_woods.jpg", "Season 2 · Ep 1", "~9K", t_s2, YEL), ("codeblack_ep1.jpg", "New school story", "~5K", t_school, "#c9c9d1")]
    cam = drift(D, 1.0, 1.03)
    sfx(0, "whoosh", .7); sfx(t_not, "pop", .5); cues([a for *_, a, _ in vids], "pop", .6); sfx(t_lying, "click", .8)
    def draw(c, t):
        bg(c, "Instagram")
        ttl(c, t, 0, "Let me be honest", 150, 80, t1=None)
        P(c, t, t_not, 960, 250, "not every video blows up", 34, "dot", RED)
        for i, (img, nm, v, t0, cc) in enumerate(vids):
            x = 300 + i * 460
            kk = wk(t, t0 - .1, .35)
            if kk > 0:
                iwin(c, x, 330, 330, 420, IMG(img), nm, a=kk, sc=wsc(t, t0 - .1), fy=.4)
                bignum(c, v, x + 165, 870, 70, cc, kk, sub="views")
        P(c, t, t_norm, 560, 1000, "and that's totally normal", 28, "check")
        P(c, t, t_lying, 1360, 1000, "\"every video goes viral\" = a lie", 28, "cross", RED)
        bgdock(c, 2)
    return cam, draw

# p43: skill doesn't guarantee views; consistency; 651K dashboard
def p43(T0, D):
    r = R(T0, D); t_guar, t_noth, t_lets, t_team, t_days, t_cons, t_now, t_651 = r("guarantee"), r("nothing"), r("let"), r("team"), r("days"), r("consistently"), r("right"), r("651,000")
    prof = IMG("mypage.png")
    S = 520 / prof.width()
    cam = Cam([(0, 960, 540, 1.0), (t_651 - .3, 960, 540, 1.0), (t_651 + .3, 1340, 400, 1.35), (D, 1340, 400, 1.37)])
    sfx(0, "whoosh", .7); sfx(t_guar, "click", .8); cues([t_lets, t_team, t_days], "pop", .5); sfx(t_cons, "ding", .5); sfx(t_now, "whoosh_s", .5); sfx(t_651, "ding", .8)
    def draw(c, t):
        bg(c, "Instagram")
        t1 = t_651 - .3
        P(c, t, t_guar, 480, 220, "guarantees views", 34, "cross", RED, t1=t1)
        P(c, t, t_noth, 480, 320, "(nothing does)", 26, "dot", "#9a9aa5", t1=t1)
        for i, (s, t0) in enumerate([("good-looking videos, again and again", t_lets), ("no team", t_team), ("no days per video", t_days)]):
            P(c, t, t0, 480, 460 + i * 100, s, 28, "check", t1=t1)
        P(c, t, t_cons, 480, 820, "consistent + right niche = growth", 30, "dot", YEL, t1=t1)
        if t > t_now - .3:
            def f(c2, x, y, w, h): ig_page(c2, x, y, w, h, prof, 40)
            window(c, 1080, 60, 520, 900, "Instagram  ·  POVX Official", a=wk(t, t_now - .3), sc=wsc(t, t_now - .3), content=f, bg="#000000")
            ka = wk(t, t_651, .4)
            if ka > 0: rrect_stroke(c, 1092, 418, 496, 74, 14, GREEN, ka, 5)
            P(c, t, t_651 + .1, 1340, 500, "651K views · last 30 days", 26, "dot", GREEN)
        bgdock(c, 2)
    return cam, draw

# p44: brands messaging
def p44(T0, D):
    r = R(T0, D); t_funny, t_msg, t_two, t_old, t_ai, t_doom = r("funny"), r("started"), r("two"), r("old"), r("ai"), r("doom")
    dms = [("Brand partnerships", "Hi! We'd love to sponsor a POV episode...", t_msg), ("Creator team", "Are you open to a paid collab?", t_two), ("Marketing", "Love your page! Rates for a story post?", t_two + .6)]
    cam = drift(D, 1.0, 1.04)
    sfx(0, "whoosh_s", .5); cues([a for *_, a in dms], "ding", .6); cues([t_old, t_ai, t_doom], "pop", .5)
    def screen(c2, x, y, w, h, t):
        rrect(c2, x, y, w, h, 0, "#000000"); text(c2, "Messages", x + 30, y + 90, 26, "b", "#ffffff")
        for i, (n, m, t0) in enumerate(dms):
            kk = wk(t, t0, .3)
            if kk <= 0: continue
            yy = y + 130 + i * 120
            c2.saveLayerAlpha(None, int(255 * kk))
            rrect(c2, x + 16, yy, w - 32, 104, 16, "#16161a")
            c2.drawCircle(x + 60, yy + 52, 28, paint(col(AVC[i + 2])))
            text(c2, n, x + 102, yy + 42, 20, "b", "#ffffff")
            for j, l in enumerate(wrap(m, 16, w - 140)[:2]): text(c2, l, x + 102, yy + 68 + j * 22, 16, "m", "#c9c9d1")
            c2.drawCircle(x + w - 36, yy + 52, 7, paint(col("#0095f6")))
            c2.restore()
    def draw(c, t):
        bg(c, "Instagram")
        ttl(c, t, 0, "...and the funny part?", 470, 90, t1=t_msg - .3)
        if t > t_msg - .3:
            phone(c, 300, 110, 420, 800, lambda c2, x, y, w, h: screen(c2, x, y, w, h, t), wk(t, t_msg - .3, .4))
            text(c, "BRANDS ARE MESSAGING", 1250, 260, 56, "d", YEL, wk(t, t_msg, .3), "c")
            for i, (s, t0) in enumerate([("a page a few days old", t_old), ("made completely with AI", t_ai), ("by a guy who was mostly doom-scrolling", t_doom)]):
                P(c, t, t0, 1250, 420 + i * 120, s, 32, "check" if i < 2 else "dot", GREEN if i < 2 else YEL)
            tag(c, "names hidden", 300, 960, wk(t, t_msg + .5), "#9a9aa5", 20)
        bgdock(c, 2)
    return cam, draw

# lessons
def lesson_card(c, t, t0, n, title, sub, cc, x, y, w=820, h=180):
    k = wk(t, t0, .35)
    if k <= 0: return
    with Pop(c, x, y, w, h, k):
        panel(c, x, y, w, h, 24); rrect(c, x, y, 12, h, 6, cc)
        text(c, str(n), x + 70, y + h / 2 + 40, 110, "d", cc, 1, "c")
        text(c, title, x + 150, y + 78, 42, "x", "#ffffff")
        for i, l in enumerate(wrap(sub, 24, w - 180)[:2]): text(c, l, x + 150, y + 122 + i * 30, 24, "m", "#c9c9d1")

def p45(T0, D):
    r = R(T0, D); t_less, t1, t_gap, t_fight, t_hook, t_act, t_fri, t3, t_end, t_green, t_turns = (r("lessons"), r("one"), r("gap"), r("fight"), r("first", d=r("fight") + 1.3), r("action"),
        r("friday"), r("three"), r("end"), r("green"), r("turns"))
    cam = drift(D, 1.0, 1.02)
    sfx(0, "whoosh", .7); cues([t1, t_hook - .6, t_end], "pop", .7); sfx(t_fri, "ding", .5); sfx(t_turns, "ding", .5)
    def draw(c, t):
        bg(c, "Notes")
        ttl(c, t, 0, "THE LESSONS", 130, 80, YEL)
        P(c, t, t_less + .5, 960, 210, "these work for any page", 26, "dot", "#c9c9d1")
        lesson_card(c, t, t1, 1, "Find the gap", "Huge views, very few creators. Don't fight a million people.", GREEN, 140, 290)
        lesson_card(c, t, t_hook - .6, 2, "Hook in the first second", "Start in the action. Time + place on screen. No long intros.", YEL, 960, 290)
        kf = wk(t, t_fri, .3)
        if kf > 0:
            with Pop(c, 1060, 500, 600, 110, kf):
                rrect(c, 1060, 500, 600, 110, 16, "#000000", .7); text(c, "FRIDAY · 2:14 AM", 1090, 570, 48, "x", YEL)
        lesson_card(c, t, t_end, 3, "End on a choice", "Green or red, both dangerous. Viewers become commenters.", RED, 540, 680, 840)
        if t > t_turns:
            arrow(c, 1420, 860, 1640, 860, wk(t, t_turns, .4), GREEN); text(c, "more reach", 1530, 840, 24, "b", GREEN, wk(t, t_turns + .3, .3), "c")
        bgdock(c, 5)
    return cam, draw

def p46(T0, D):
    r = R(T0, D); t_series, t_five, t_post, t_six, t_label, t_own, t_copy = r("make"), r("five"), r("post"), r("six"), r("label"), r("own"), r("copy")
    cam = drift(D, 1.0, 1.02)
    sfx(0, "whoosh_s", .5); cues([t_series, t_five, t_six], "pop", .7); sfx(t_label, "ding", .5); sfx(t_copy, "click", .7)
    def draw(c, t):
        bg(c, "Notes")
        ttl(c, t, 0, "THE LESSONS", 130, 80, YEL)
        lesson_card(c, t, t_series - .2, 4, "Make it a series", "Part 1, Part 2, the finale. Every part is a reason to follow.", PURP, 140, 250)
        lesson_card(c, t, t_five, 5, "Post regularly", "The skill helps: one video doesn't take days anymore.", BLUE, 960, 250)
        lesson_card(c, t, t_six, 6, "Honest + original", "AI voices -> turn on the AI label. Your own characters + stories.", CORAL, 540, 500, 840)
        kl = wk(t, t_label, .3)
        if kl > 0:
            with Pop(c, 640, 740, 640, 90, kl):
                rrect(c, 640, 740, 640, 90, 45, "#17171b"); text(c, "AI info  ·  label turned on", 700, 798, 30, "s", "#ffffff")
                rrect(c, 1190, 762, 70, 44, 22, GREEN); c.drawCircle(1238, 784, 17, paint(col("#ffffff")))
        P(c, t, t_copy - .6, 700, 920, "learn their style", 28, "check")
        P(c, t, t_copy, 1220, 920, "don't copy their characters", 28, "cross", RED)
        bgdock(c, 5)
    return cam, draw

# p47: giveaway
def p47(T0, D):
    r = R(T0, D); t_comm, t_count, t_free, t_how, t_best, t_tell, t_sub, t_tg, t_desc, t_week, t_send, t_ann, t_next = (r("comment"), r("count"), r("free"), r("how"), r("best"), r("tell"),
        r("subscribed"), r("telegram"), r("description"), r("week"), r("send"), r("announce"), r("next"))
    steps = [(t_best, "Leave the BEST comment", "not just \"nice video\""), (t_tell, "What page or story would you make?", ""), (t_sub, "Subscribe", ""), (t_tg, "Join Telegram + WhatsApp", "links in the description")]
    cam = drift(D, 1.0, 1.03)
    sfx(0, "whoosh", .7); sfx(t_free, "hit", .7); sfx(t_free + .05, "ding", .8); cues([a for a, *_ in steps], "pop", .6); sfx(t_week, "pop", .5); sfx(t_ann, "ding", .6); sfx(t_next, "rise", .5)
    def draw(c, t):
        bg(c, "YouTube")
        ttl(c, t, 0, "Before you go...", 140, 70, t1=t_free - .4)
        P(c, t, t_comm, 960, 260, "a comment started this whole challenge", 30, "dot", "#c9c9d1", t1=t_free - .4)
        if t > t_free - .3:
            kg = wk(t, t_free - .3, .4)
            with Pop(c, 140, 120, 760, 780, kg):
                panel(c, 140, 120, 760, 780, 28, "#1a1410"); rrect_stroke(c, 140, 120, 760, 780, 28, YEL, .9, 3)
                text(c, "GIVEAWAY", 520, 220, 64, "d", YEL, 1, "c")
                text(c, "3", 520, 480, 260, "d", "#ffffff", 1, "c")
                text(c, "people get my skill", 520, 560, 40, "x", "#ffffff", 1, "c"); text(c, "FOR FREE", 520, 630, 56, "d", GREEN, 1, "c")
                kw = wk(t, t_week, .3)
                if kw > 0:
                    text(c, "in 1 week: 3 best comments win", 520, 740, 28, "s", "#ffffff", kw, "c")
                    text(c, "winners announced on Telegram", 520, 790, 26, "m", "#c9c9d1", wk(t, t_ann, .3), "c")
            for i, (t0, s, sub) in enumerate(steps):
                kk = wk(t, t0, .3)
                if kk <= 0: continue
                yy = 180 + i * 165
                c.saveLayerAlpha(None, int(255 * kk))
                rrect(c, 980, yy + 16 * (1 - eout(kk)), 800, 135, 20, "#17171b", .95); rrect_stroke(c, 980, yy, 800, 135, 20, "#ffffff", .1, 1.2)
                c.drawCircle(1040, yy + 67, 30, paint(col(YEL))); text(c, str(i + 1), 1040, yy + 80, 34, "d", "#111111", 1, "c")
                text(c, s, 1090, yy + (62 if sub else 80), 32, "b", "#ffffff")
                if sub: text(c, sub, 1090, yy + 102, 22, "m", "#a1a1aa")
                c.restore()
            P(c, t, t_next, 1380, 900, "maybe your comment = my next challenge", 26, "dot", CORAL)
        bgdock(c, 2)
    return cam, draw

# p48: get the skill
def p48(T0, D):
    r = R(T0, D); t_wait, t_exact, t_paid, t_low, t_bonus, t_link, t_web, t_up, t_write, t_start = (r("wait"), r("exact"), r("paid", d=.6), r("low"), r("bonus"), r("link"), r("website"),
        r("upload"), r("write"), r("start"))
    logo = IMG("mylogo.png")
    cam = drift(D, 1.0, 1.03)
    sfx(0, "whoosh", .7); sfx(t_exact, "pop", .7); sfx(t_low, "ding", .6); sfx(t_bonus, "pop", .7); sfx(t_link, "click", .7); sfx(t_web, "click", .7); cues([t_up, t_write, t_start], "pop", .6)
    def draw(c, t):
        bg(c, "Claude")
        P(c, t, t_wait, 960, 120, "grow your own page like this", 30, "dot", "#c9c9d1")
        k = wk(t, t_exact - .2, .4)
        with Pop(c, 220, 200, 760, 640, k):
            panel(c, 220, 200, 760, 640, 28, "#1a1410"); rrect_stroke(c, 220, 200, 760, 640, 28, CORAL, 1, 4)
            spark(c, 600, 340, 70, CORAL, rot=t * .5)
            text(c, "POV 3D Animation Skill", 600, 480, 46, "d", "#ffffff", 1, "c")
            text(c, "the exact skill I used  ·  by aivxer", 600, 530, 26, "m", "#c9c9d1", 1, "c")
            kb = wk(t, t_bonus, .3)
            if kb > 0:
                rrect(c, 300, 580, 600, 90, 18, "#241c08"); rrect_stroke(c, 300, 580, 600, 90, 18, YEL, .9, 2)
                text(c, "+ BONUS: viral script prompt", 600, 637, 32, "x", YEL, kb, "c")
            P(c, t, t_low, 600, 740, "price kept really low", 28, "check")
        for i, (s, t0, ic) in enumerate([("Link in the description", t_link, "dot"), ("or on my website", t_web, "dot")]):
            P(c, t, t0, 1420, 300 + i * 110, s, 34, ic, YEL)
        for i, (s, t0) in enumerate([("1. Upload it to Claude", t_up), ("2. Write your story with the prompt", t_write), ("3. Start posting", t_start)]):
            box(c, 1080, 520 + i * 125, 680, 100, s, wk(t, t0, .3), "#ffffff", size=30)
        bgdock(c, 1)
    return cam, draw

# p49: outro
def p49(T0, D):
    r = R(T0, D); t_that, t_thank, t_tag, t_want, t_comm, t_worry, t_video, t_see, t_bye = r("that's"), r("thank"), r("tag"), r("really"), r("comment"), r("worry"), r("video", r("worry")), r("see", r("worry")), r("bye")
    logo = IMG("mylogo.png")
    cam = drift(D, 1.0, 1.05)
    sfx(0, "whoosh", .7); sfx(t_thank, "heart", .7); sfx(t_tag, "pop", .6); sfx(t_comm, "hit", .4); sfx(t_video, "ding", .7); sfx(t_bye, "whoosh", .6)
    def draw(c, t):
        bg(c, "YouTube")
        kb = wk(t, t_see - .2, .4)
        if kb > 0: c.saveLayerAlpha(None, int(255 * (1 - kb)))
        ttl(c, t, 0, "That's it for today!", 300, 110, t1=t_comm - .3, sub="thank you so much for watching", subt=t_thank)
        P(c, t, t_tag, 960, 560, "made a video with the skill? TAG ME", 34, "dot", YEL, t1=t_comm - .3)
        if t > t_comm - .3:
            comment(c, 460, 220, 1000, "@future_you", "Bro, your next video is mid.", k=wk(t, t_comm - .3, .35), i=2, likes="12", size=30, when="just now")
            kk = wk(t, t_worry, .3)
            if kk > 0:
                text(c, "don't worry...", 960, 560, 48, "x", "#ffffff", kk, "c")
                text(c, "I'll just turn it into a video.", 960, 650, 60, "d", YEL, wk(t, t_video - .4, .3), "c")
        if kb > 0: c.restore()
        if kb > 0:
            c.drawPaint(paint(col("#000000", .55 * kb)))
            big_title(c, "SEE YOU IN THE NEXT ONE", 470, 100, kb, "#ffffff")
            with Pop(c, 860, 560, 200, 200, kb):
                spark(c, 960, 660, 80, CORAL, rot=t * .6)
            text(c, "aivxer", 960, 840, 44, "d", CORAL, kb, "c")
        bgdock(c, 2)
    return cam, draw, [], dict(fade_out=1.0)
