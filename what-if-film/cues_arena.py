# sounds of the arena film, in seconds; run by mix.py
F_ = lambda s: s * 24
HITS = [F_(2.275), F_(23.93), F_(29.65), F_(30.03)]; R = np.random.default_rng(7)
def c(name, s, db, rate=1.0, lp=0, pan=0, end=None, fade=.04, **k): cue(name, F_(s), db, rate, lp, pan, end=None if end is None else F_(end), fade=fade, **k)
def band(x, a, b): f = np.fft.rfftfreq(len(x), 1 / SR) + 1e-3; g = 1 / np.sqrt((1 + (a / f) ** 4) * (1 + (f / b) ** 4)); return np.fft.irfft(np.fft.rfft(x, axis=0) * (g[:, None] if x.ndim > 1 else g), len(x), axis=0)
def put(y, s, db, pan=0): a = int(s * SR); y = np.atleast_2d(y.T).T if y.ndim == 1 else y; y = np.repeat(y, 2, 1) if y.shape[1] == 1 else y; y = y[:N - a]; fx[a:a + len(y)] += y * 10 ** (db / 20) * np.array([1 - max(0, pan), 1 + min(0, pan)])
def curve(K): return np.interp(np.arange(N) / SR, [k[0] for k in K], [k[1] for k in K])
# the bowl is full of people: a murmur that swells with the blows and holds its breath for the kick
m = band(R.standard_normal((N, 2)), 260, 900) + .5 * band(R.standard_normal((N, 2)), 900, 2300); w = np.convolve(R.standard_normal(N // 4000 + 9), np.hanning(9) / 3, 'same'); m *= (1 + .35 * np.interp(np.arange(N) / 4000, np.arange(len(w)), w))[:, None]
fx += m * (10 ** (curve([(0, -34), (.9, -30), (2.2, -28), (2.28, -60), (2.44, -60), (2.5, -20), (3.6, -30), (4.4, -29), (5.6, -24), (7.0, -26), (7.2, -34), (11.4, -34), (11.6, -30), (14.6, -34), (16.2, -36), (18, -36), (19.1, -32), (19.7, -26), (19.95, -48), (23.8, -50), (23.93, -60), (24.02, -60), (24.1, -20), (24.6, -16), (25.0, -15), (25.3, -30), (28.1, -36), (28.6, -46), (28.95, -34), (29.6, -26), (29.7, -17), (30.02, -26), (30.1, -18), (30.5, -30), (30.85, -24), (31, -20)]) / 20))[:, None]
def big(s, k=0): c('boom-hit-strong', s, 1 + k, .92); c('impact-deep-hard', s, 2 + k, 1.0); c('impact-heavy-soft', s, -1 + k, 1.1)
def step(s, db, pan=0): c('impact-heavy-soft', s, db, .85, 1400, pan); c('foley-fabric-touch', s - .02, db - 5, .9, pan=pan)
def air(s, db, rate=1.1, pan=0, end=None): c('whoosh-medium-hard', s, db, rate, pan=pan, end=end)
# the iron fist
c('whoosh-slow-hard', .55, -7, .62, end=1.0, fade=.12); c('whoosh-slow-soft', .25, -9, .5, 1800, end=1.1, fade=.3); c('bass-rumble-short', .1, -8, .8, 320, end=1.5, fade=.4); hs = band(R.standard_normal((int(1.45 * SR), 2)), 3200, 9000); put(hs * np.linspace(.5, 1, len(hs))[:, None], .02, -29); air(1.0, -9, .9)
step(1.30, -3, -.2); c('impact-deep-hard', 1.30, -7, .8, 600); c('mechanical-switch-heavy', 1.41, -4, .8, pan=-.1); c('mechanical-switch-heavy', 1.46, -5, .95); c('whoosh-medium-hard', 1.50, -7, 1.3, end=1.56)
c('riser-2s-strong', 2.24, -14, 1.0, 5200, end=2.262, fade=.012); hb = np.sin(2 * np.pi * 52 * np.arange(int(.16 * SR)) / SR) * np.exp(-np.arange(int(.16 * SR)) / SR * 22); put(hb, 1.62, -8); put(hb, 1.82, -7); c('whoosh-slow-hard', 1.95, -10, 1.0, end=2.262, fade=.03); air(2.22, -6, 1.2, end=2.268)
big(2.275); c('cinematic-metal-big', 2.275, 0, 1.15, end=2.75, fade=.3); c('bass-rumble-short', 2.45, -4, .7, 300, end=3.4, fade=.5)
c('impact-heavy-soft', 2.46, -4, .7); c('impact-deep-hard', 2.70, -6, .7, 500); [c('impact-light-hard', 2.48 + k * .055 + R.random() * .05, -11 - k * .8, .6 + R.random() * .8, pan=R.random() - .5) for k in range(14)]
c('foley-fabric-slide', 3.16, -15, .9); [c('impact-light-hard', 3.1 + k * .12 + R.random() * .05, -24, 1.2 + R.random(), pan=R.random() - .5) for k in range(4)]
# the gauge gives up
for k, s in enumerate((3.96, 4.01, 4.05, 4.09, 4.14)): c('mechanical-switch-heavy', s, -8 + k * .6, 1.3 + R.random() * .5, pan=.1); c('click-button-firm', s + .015, -10, .8 + R.random() * .5)
q = int(.55 * SR); u = np.arange(q) / SR; put(np.sin(2 * np.pi * np.cumsum(320 * np.exp(-u * 4.5) + 34) / SR) * np.exp(-u * 3.5) * .5, 4.10, -13); c('impact-light-hard', 4.26, -13, .7); c('impact-light-hard', 4.33, -17, 1.0)
c('whoosh-slow-hard', 4.95, -6, .72, end=5.6, fade=.3); c('whoosh-slow-soft', 5.6, -6, .55, end=7.0, fade=.5); air(6.98, -9, .8)
# posters
for s, r in ((7.09, 1.), (8.44, .88), (9.94, .95)): air(s - .02, -6, 1.15, end=s); c('impact-heavy-soft', s, 0, r); c('impact-deep-hard', s, -4, r); c('foley-wood-slide', s, -11, .8); c('boom-hit-strong', s, -9, 1.1)
c('foley-fabric-slide', 7.74, -8, .75); c('foley-fabric-touch', 7.97, -7, .7); c('foley-plastic-slide', 8.55, -15, 1.0, pan=-.3); air(8.78, -8, 1.0, -.2); [c('impact-light-hard', 8.80 + k * .042 + R.random() * .03, -20 - k * .35, 1.4 + R.random() * .9, pan=R.random() * 1.2 - .7) for k in range(18)]; c('foley-plastic-slide', 10.0, -15, 1.05, pan=.3)
def zap(s, d, db): n = int(d * SR); g = (R.random(n // 160 + 1) > .45).repeat(160)[:n] * (.4 + .6 * R.random(n // 160 + 1).repeat(160)[:n]); t = np.arange(n) / SR; y = band((R.standard_normal(n) + 1.5 * np.sign(np.sin(2 * np.pi * 112 * t))) * g, 900, 8000); put(y * np.minimum(1, (d - t) / .05), s, db)
zap(10.05, .5, -31); zap(10.62, .30, -17); c('boom-hit-strong', 10.63, -8, 1.3); c('impact-light-hard', 10.64, -7, .8); fl_ = band(R.standard_normal(int(.75 * SR)), 180, 1100); put(fl_ * np.linspace(1, .5, len(fl_)), 10.72, -19)
# the board, the wall
air(11.45, -9, .9); c('whoosh-slow-hard', 11.88, -5, 1.0, end=12.3, fade=.2); [c('mechanical-switch-heavy', 12.2 + k * .075 + k * k * .0042, -17 + (k % 3), 1.5, pan=.15) for k in range(12)]; c('impact-light-firm', 13.32, -11, .7)
c('whoosh-slow-soft', 14.75, -13, .7); c('foley-fabric-slide', 15.76, -13, 1.0, pan=.2); c('foley-fabric-touch', 15.94, -9, .8)
for s in (16.45, 17.0, 17.5, 17.75): c('impact-light-hard', s, -4, 1.25); c('mechanical-switch-heavy', s, -6, .75); c('impact-heavy-soft', s, -9, 1.3)
snore = lambda s, d, db: put(band(R.standard_normal(int(d * SR)), 110, 520) * (.5 + .5 * np.sin(2 * np.pi * 27 * np.arange(int(d * SR)) / SR)) * np.sin(np.pi * np.arange(int(d * SR)) / int(d * SR)) ** 1.5, s, db)
# the bow, the run, the kick
snore(17.95, .26, -14); air(18.27, -5, 1.05, -.3); c('foley-fabric-slide', 18.62, -11, .8); c('foley-fabric-slide', 19.05, -12, 1.1); [step(s, d) for s, d in ((19.22, -9), (19.33, -8), (19.44, -7), (19.60, -4))]; air(19.76, -5, .95); c('foley-fabric-touch', 19.80, -8, 1.1); c('whoosh-slow-hard', 19.94, -7, .7, end=20.5, fade=.4); c('bass-rumble-short', 19.98, -19, .55, 220, end=23.6, fade=1.2)
def blip(s, d, a, b, db): t = np.arange(int(d * SR)) / SR; f = a + (b - a) * t / d; put(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / d) ** .6, s, db)
snore(20.95, .75, -13); blip(20.95, .42, 210, 330, -21); blip(21.45, .5, 320, 180, -23); snore(22.45, .62, -13); blip(22.45, .58, 190, 380, -20); [put(hb, s, -17 + k) for k, s in enumerate((21.9, 22.08, 22.6, 22.78, 23.2, 23.36))]
c('foley-fabric-slide', 23.42, -9, .8, pan=.2); c('riser-2s-strong', 23.90, -15, 1.0, 5200, end=23.915, fade=.012); air(23.88, -4, 1.0, .2, end=23.925)
big(23.93, 1); c('foley-fabric-touch', 24.05, -5, .6); air(24.44, -4, 1.0, -.2); c('impact-heavy-soft', 24.60, 0, .8); c('impact-deep-hard', 24.62, -5, .7, 600); c('foley-wood-slide', 24.64, -5, .6, pan=-.3); c('foley-fabric-slide', 24.72, -12, 1.2)
g_ = band(R.standard_normal((int(.42 * SR), 2)), 700, 2600); put(g_ * (np.sin(np.pi * np.linspace(0, 1, len(g_))) ** .7)[:, None], 24.86, -13) # everybody breathes in
# carried off
snore(25.3, .5, -21); snore(27.0, .6, -21); step(25.98, -10, .1); [step(25.35 + k * .31, -17, .5 - k * .12) for k in range(7)]; c('foley-fabric-slide', 27.5, -11, .7, pan=.2); c('foley-plastic-slide', 27.58, -11, .8, pan=-.3); sh = band(R.standard_normal(int(.42 * SR)), 2600, 8500); put(sh * np.sin(np.pi * np.linspace(0, 1, len(sh))) ** .5, 28.24, -17, -.3); blip(28.1, .8, 170, 420, -22); snore(28.1, .7, -19)
# once more
c('whoosh-slow-hard', 29.15, -10, .7, end=29.5, fade=.2); [step(28.98 + k * .16, -18, .3) for k in range(5)]; air(29.62, -4, 1.0, end=29.645); step(29.56, -6, -.2)
def steamy(s, d, db): h_ = band(R.standard_normal((int(d * SR), 2)), 2600, 8000); put(h_ * np.linspace(1, 0, len(h_))[:, None] ** 1.5, s, db)
big(29.65); c('cinematic-metal-big', 29.65, -2, 1.25, end=29.90, fade=.1); steamy(29.70, .22, -21)
c('foley-fabric-slide', 29.93, -12, 1.2, pan=-.4); air(30.0, -5, 1.15, -.3, end=30.025); big(30.03, -1); c('cinematic-metal-big', 30.03, -3, 1.15, end=30.6, fade=.4); steamy(30.06, .6, -20); [c('mechanical-switch-heavy', 30.12 + k * .11, -13 - k, 1.0 + .2 * k, pan=-.2) for k in range(4)]; c('foley-plastic-slide', 30.34, -13, .7, pan=-.2)
c('whoosh-slow-hard', 30.90, -5, .95, pan=-.4); c('whoosh-slow-soft', 30.80, -8, .8, 2600, end=31.03)
# ---- score: own synthesis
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
score(F_(.0), F_(2.26), [Am, F], -17, 1.3, grow=5); score(F_(4.42), F_(7.05), [F, G], -15, .9, out=.15); score(F_(7.09), F_(11.42), [Am, F, C, G], -16, 1.3); score(F_(11.45), F_(16.25), [Dm, Am, F, E_], -18, .5); score(F_(16.27), F_(19.85), [Am, E_], -18, .7); score(F_(20.0), F_(23.85), [Dm, E_], -23, 0, out=.03); score(F_(25.2), F_(28.9), [F, C, G], -18, .6); score(F_(28.95), F_(29.60), [E_], -15, 1.4, out=.02, grow=5); score(F_(30.1), F_(31.03), [Am], -16, .8)
