# sounds of the 70-second film; run by mix.py
hit, rel, click, pun, fl = T['hitF'], f0['slide'], T['clickF'], T['punchF'], T['flickF']; HITS = [pun, hit, fl, f0['crash']]; R = np.random.default_rng(4)
for i in range(-1, T['frames'] // 30 + 1): cue('whoosh-slow-soft', i * 30 + 20, -27 if i % 2 else -25, .30, 1500, (-.4, .4)[i % 2])
def windup(o, h, r, a, m):
    cue('foley-fabric-slide', o + 6, -13, .8, pan=.3); cue('whoosh-slow-hard', r + m * .62, -8, .82, pan=.2, end=a, fade=.12); cue('whoosh-medium-hard', h - 2, -5, 1.1, pan=.45, end=h, fade=.02)
# cold open: everything up to the blow, then nothing
cue('impact-light-firm', 5, -20, .55, 900, .3); cue('foley-fabric-slide', 12, -13, .72, pan=.3); windup(f0['over0'], T['stopF'], f0['ride0'], f0['arrive0'], n_['ride0']); cue('riser-2s-strong', T['stopF'], -17, 1.0, 5200, bus=music, end=T['stopF'] - 1, fade=.02)
# the first punch
cue('impact-light-firm', f0['tester'] + 4, -18, .6, 1200, .2); cue('foley-fabric-slide', f0['punch'] + 2, -13, .85, pan=.3); cue('whoosh-medium-hard', pun - 1, -7, 1.15, pan=.3, end=pun, fade=.02)
cue('boom-hit-strong', pun, -3, 1.05); cue('impact-deep-hard', pun, -1, 1.15); cue('impact-heavy-soft', pun, -3, 1.2); cue('bass-rumble-short', pun + 3, -9, .7, 300, end=pun + 40, fade=.6); cue('foley-fabric-touch', f0['pain'] + 5, -16, .8, pan=.2)
# inside: a spark travels and lands
cue('whoosh-slow-soft', f0['inside'] + n_['inside'] * .70, -12, 1.1, 2600); cue('impact-deep-hard', f0['inside'] + n_['inside'] * .86, -13, .7, 500); cue('impact-deep-hard', f0['inside2'] + 8, -15, .6, 400); cue('impact-deep-hard', f0['inside2'] + 20, -17, .6, 400)
def tick(f, db=-3): cue('click-button-firm', f, db, .9); cue('mechanical-switch-heavy', f, db - 4, 1.0)
tick(T['buyClick'])
# ten a day
def smash(f, db): cue('impact-heavy-soft', f, db, 1.1); cue('impact-deep-hard', f, db - 1, 1.2); cue('foley-wood-slide', f, db - 5, 1.1); [cue('impact-light-hard', f + 2 + k * 1.8 + R.random(), db - 8 - k, .9 + R.random() * .7, pan=R.random() - .5) for k in range(6)]
def punch(f, db): cue('whoosh-medium-hard', f - 1, db - 6, 1.2, end=f, fade=.02); cue('impact-deep-hard', f, db, 1.2); cue('impact-heavy-soft', f, db - 2, 1.3)
smash(f0['crate'] + 11, -5); cue('cinematic-metal-big', f0['barrel'] + 7, -8, 1.35, end=f0['barrel'] + 26, fade=.3); cue('impact-heavy-soft', f0['barrel'] + 7, -6, 1.0); punch(f0['punchB'] + 5, -4); smash(f0['crateB'] + 4, -4); punch(f0['punchC'] + 4, -3)
for k in range(0, n_['spin1'], 2): cue('click-button-firm', f0['spin1'] + k, -11, 1.3)
punch(f0['board'] + round(n_['board'] * .30), -5); cue('foley-fabric-slide', f0['lunch'] + 5, -17, .9); cue('impact-light-firm', f0['coward2'] + 8, -20, .6, 900)
# it adds up
for k in range(26): cue('impact-light-firm', f0['inside3'] + 4 + (n_['inside3'] + n_['inside4'] - 6) * (k / 25) ** .75, -25 + k * .28, .9 + k * .035, 3500, pan=R.random() - .5)
cue('bass-rumble-short', f0['eye'] + 2, -11, .55, 260, end=f0['spin2'], fade=.3)
q = 0.; m = n_['spin2'] - 12
while q < m: cue('click-button-firm', f0['spin2'] + q, -14 + 3 * q / m, 1.0 + .5 * q / m); q += 5 - 3.6 * q / m
tick(f0['spin2'] + m, -4)
# the blow, as in the test
windup(f0['over'], hit, f0['ride'], f0['arrive'], n_['ride']); cue('riser-2s-strong', hit - 2, -15, 1.0, 5200, bus=music, end=hit - 3, fade=.03)
for nm, db, r in (('boom-hit-strong', 1, .92), ('impact-deep-hard', 2, 1.0)): cue(nm, hit, db, r)
cue('cinematic-metal-big', hit, 1, 1.12, end=hit + 6, fade=.16); cue('cinematic-metal-big', hit, -5, .80, 620, end=rel + 4, fade=.3); cue('bass-rumble-short', hit + 4, -4, .7, 300, end=rel + 2, fade=.25)
cue('whoosh-medium-hard', rel, -15, 1.0); cue('foley-wood-slide', rel, -5, .62, pan=.25); cue('foley-plastic-slide', rel + 1, -13, .5, 3000, .3); cue('impact-heavy-soft', rel + 1, -7, .9, pan=.2)
for k in range(9): cue('impact-light-hard', rel + 2 + k * 1.9 + R.random() * 1.6, -14 - k * 1.1 - R.random() * 3, 1.0 + R.random() * .9, pan=R.random() * 1.2 - .6)
tick(click, -1)
# the bar lands, he walks back in
cue('cinematic-metal-big', f0['drop'] + 9, -5, 1.5, end=f0['drop'] + 30, fade=.4); cue('impact-light-hard', f0['drop'] + 13, -10, .8); cue('foley-fabric-slide', f0['loom'] + 8, -13, .7, pan=.2); cue('foley-fabric-slide', f0['finger'] + 4, -17, 1.0); cue('impact-light-firm', f0['finger'] + 16, -21, 1.6)
for q, (k, d) in enumerate(((.16, -9), (.38, -7), (.62, -4))): p = f0['loom'] + k * n_['loom']; cue('impact-heavy-soft', p, d, .72, pan=.3 - q * .1); cue('impact-deep-hard', p, d - 5, .7, 420, .3 - q * .1); cue('foley-fabric-slide', p - 5, -18, .8, pan=.25)
# one finger
cue('click-button-firm', fl, -2, .7); cue('boom-hit-strong', fl, 2, .80); cue('impact-deep-hard', fl, 3, .85); cue('bass-rumble-short', fl + 2, -2, .6, 320, end=fl + 44, fade=.4); cue('whoosh-slow-hard', f0['fly'] + 5, -5, .75, pan=.2, end=f0['crash'] + 2, fade=.1)
c = f0['crash'] + 1; cue('cinematic-metal-big', c, 1, .75, end=c + 34, fade=.6); cue('impact-heavy-soft', c, 1, .8); cue('boom-hit-strong', c, -2, .8); cue('cinematic-metal-big', c + 16, -3, .60, 1800, end=c + 48, fade=.6); cue('impact-deep-hard', c + 16, -2, .65)
for k in range(8): cue('impact-light-hard', c + 19 + k * 2.4 + R.random() * 2, -13 - k * 1.3, .7 + R.random() * .6, pan=R.random() - .5)
for k in range(7): cue('impact-light-hard', fl + 3 + k * 1.7 + R.random(), -10 - k * 1.2, .55 + R.random() * .3, pan=R.random() - .5) # the ground cracks
cue('foley-fabric-slide', T['scareF'] - 9, -15, 1.1, pan=-.3); cue('impact-light-firm', T['scareF'], -12, 1.5, pan=-.2); cue('impact-heavy-soft', T['scareF'] + 3, -13, .9, 1600, .35); cue('foley-fabric-slide', T['scareF'] + 2, -14, .7, pan=.4)
tick(T['backF'], -1); cue('foley-fabric-slide', f0['final'] + 8, -18, .85)
# ---- score: own synthesis. A soft low pulse and a held chord; it stops dead before each big hit
def score(a, b, chords, db, pulse=1., out=.05, grow=0.):
    a, b = a / 24, b / 24; n = int((b - a) * SR); t = np.arange(n) / SR; bar = 60 / 96 * 4; y = np.zeros((n, 2))
    for k in range(int(np.ceil((b - a) / bar))):
        ch = chords[k % len(chords)]; w = np.interp(t, [k * bar - .25, k * bar + .35, (k + 1) * bar - .25, (k + 1) * bar + .35], [0 if k else 1, 1, 1, 0], left=0, right=0)
        for j, m in enumerate(ch):
            hz = 440 * 2 ** ((m - 69) / 12)
            for d, pan in ((-.0025, .3), (.0025, .7)): y += (np.sum([np.sin(2 * np.pi * hz * (1 + d) * h * t + j) / h ** 2.1 for h in (1, 2, 3, 4)], 0) * w * .10)[:, None] * [1 - pan, pan]
        for e in range(8):
            s = int((k * bar + e * bar / 8) * SR)
            if s >= n: break
            u = np.arange(min(int(.30 * SR), n - s)) / SR; hz = 440 * 2 ** ((ch[0] - 12 - 69) / 12) * 2; y[s:s + len(u)] += (np.tanh(1.6 * np.sin(2 * np.pi * hz * u)) * np.exp(-u * 13) * np.minimum(1, u / .004) * pulse * (.34 if e % 4 == 0 else .20))[:, None]
    y *= (np.minimum(1, t / .5) * np.minimum(1, (b - a - t) / out) * 10 ** (grow * t / max(t[-1], .01) / 20))[:, None]; s = int(a * SR); y = y[:N - s]; music[s:s + len(y)] += y * 10 ** (db / 20)
Am, F, C, G, Dm, E_ = [45, 57, 60, 64], [41, 57, 60, 65], [48, 55, 60, 64], [43, 55, 59, 62], [38, 57, 62, 65], [40, 56, 59, 64]
score(f0['estab'], pun - 4, [Am, F], -17, .5); score(f0['inside'], f0['never'], [Am, F, C, G], -17); score(f0['never'], f0['spin2'], [Dm, Am, Dm, E_], -18, .4); score(f0['spin2'], hit - 5, [Am, F, Dm, E_], -16, 1.2, grow=4)
score(f0['drop'] + 14, f0['finger'] + 6, [Am, E_], -18, .8, out=.4); score(T['backF'] + 6, T['frames'], [F, G, Am], -16, .8, out=1.0)
