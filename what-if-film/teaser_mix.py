# sound of the 42 s trailer: ElevenLabs voice + CC0 hits + music made here -> out/teaser/mix.wav
import json, subprocess, numpy as np
SR = 48000; T = 42; N = SR * T; R = np.random.default_rng(3); sync = json.load(open('assets/sfx/sync.json')); fx = np.zeros((N, 2)); mu = np.zeros((N, 2)); vo = np.zeros((N, 2)); db = lambda d: 10 ** (d / 20)
def load(p, rate=1.0, lp=0):
    af = f'aresample={SR},asetrate={int(SR * rate)},aresample={SR}' + (f',lowpass=f={lp}' if lp else ''); return np.frombuffer(subprocess.check_output(['ffmpeg', '-v', 'error', '-i', p, '-af', af, '-ac', '2', '-f', 'f32le', '-']), np.float32).reshape(-1, 2).copy()
def lay(bus, a, s, g=0, pan=0):
    i = int(s * SR); a = a if a.ndim == 2 else np.repeat(a[:, None], 2, 1)
    if i < 0: a = a[-i:]; i = 0
    a = a[:max(0, N - i)]; bus[i:i + len(a)] += a * db(g) * [1 - max(0, pan), 1 + min(0, pan)]
def c(n, s, g=0, rate=1.0, lp=0, pan=0, end=None):
    a = load(f'assets/sfx/{n}.flac', rate, lp); st = s - sync[n] / rate
    if end: a = a[:max(0, int((end - st) * SR))]; k = min(len(a), 2400); a[len(a) - k:] *= np.linspace(1, 0, k)[:, None]
    lay(fx, a, st, g, pan)
def band(x, a, b): f = np.fft.rfftfreq(len(x), 1 / SR) + 1e-3; g = 1 / np.sqrt((1 + (a / f) ** 4) * (1 + (f / b) ** 4)); return np.fft.irfft(np.fft.rfft(x, axis=0) * (g[:, None] if x.ndim > 1 else g), len(x), axis=0)
tt = lambda d: np.arange(int(d * SR)) / SR
def env(u, a, d, r): return np.clip(u / a, 0, 1) * np.where(u < d - r, 1, np.clip((d - u) / r, 0, 1))
def saw(f, u, ph=0): return 2 * ((f * u + ph) % 1) - 1
def braam(s, g, f=36.7, d=3.2): # the big brass note
    u = tt(d); y = np.zeros((len(u), 2))
    for m, a in ((1, 1), (2, .8), (3, .45), (4, .35)):
        for k in range(4): y[:, k % 2] += a * saw(f * m * (1 + (k - 1.5) * .004), u, R.random()) / 4
    y = np.tanh(band(y, 25, 900) * 1.6) * (env(u, .03, d, d * .75) ** 1.4)[:, None]; lay(mu, y, s, g)
def sub(s, g, f0=90, f1=28, d=2.6): u = tt(d); lay(fx, np.sin(2 * np.pi * np.cumsum(f1 + (f0 - f1) * np.exp(-u * 7)) / SR) * np.exp(-u * 1.7) * np.clip(u / .003, 0, 1), s, g)
def drum(s, g=0, f=62): u = tt(.7); y = np.sin(2 * np.pi * np.cumsum(f * (1 + 1.6 * np.exp(-u * 38))) / SR) * np.exp(-u * 7) + .35 * band(R.standard_normal(len(u)), 120, 1400) * np.exp(-u * 32); lay(mu, y, s, g, R.uniform(-.25, .25))
def pad(s, e, notes, g, lp=700, a=1.0, r=.8):
    u = tt(e - s); y = np.zeros((len(u), 2))
    for f in notes:
        for k in range(4): y[:, k % 2] += saw(f * (1 + (k - 1.5) * .003), u, R.random()) / (4 * len(notes))
    lay(mu, band(y, 40, lp) * env(u, a, e - s, r)[:, None], s, g)
def rise(s, e, g, f0=110, f1=880): # climbs and is cut dead
    u = tt(e - s); k = u / (e - s); y = .30 * saw(1, np.cumsum(f0 * (f1 / f0) ** (k ** 1.6)) / SR) * k ** 2 ; n = band(R.standard_normal((len(u), 2)), 500, 7000) * (k ** 3)[:, None] * .7; lay(fx, np.repeat(band(y, 80, 4000)[:, None], 2, 1) + n, s, g)
def boom(s, g=0): c('boom-hit-strong', s, 2 + g, .8); c('impact-deep-hard', s, 2 + g, .8); c('cinematic-metal-big', s, -4 + g, .75); sub(s, -5 + g)
def heart(s, g=-4):
    for d, k in ((0, 0), (.24, -4)): u = tt(.3); lay(fx, np.sin(2 * np.pi * np.cumsum(46 + 34 * np.exp(-u * 40)) / SR) * np.exp(-u * 13), s + d, g + k)
def tick(s, g=-20, r=1.0): c('click-button-firm', s, g, r)
# --- opening: heart, low air, the fist
for s in (.15, 1.15, 2.15, 3.15): heart(s)
pad(.2, 4.5, [36.7, 55, 73.4], -13, 320, 1.6, .4); boom(.12, -9); c('whoosh-slow-soft', 4.3, -8, .7); rise(3.0, 4.38, -14)
# --- eleven blows, each a little faster
HIT = [5.42, 5.86, 6.26, 6.62, 6.95, 7.24, 7.50, 7.74, 7.96, 8.16, 8.36]; braam(4.4, -8, 36.7, 1.5)
crowd = band(R.standard_normal((N, 2)), 250, 1500); x = np.arange(N) / SR; lay(fx, crowd * np.interp(x, [0, 4.35, 4.5, 8.3, 8.45, 9, 11.9, 24.85, 25, 29.2, 29.3, 42], [0, 0, .07, .13, .16, .012, 0, 0, .08, .16, 0, 0])[:, None], 0, 0)
for i, h in enumerate(HIT):
    L = i == 10; c('impact-heavy-soft', h, -2 + 2 * L, .9 + .03 * i); c('impact-deep-hard', h, -4 + 3 * L, 1.0 + .02 * (i % 3)); c('cinematic-metal-big', h, -13 + 5 * L, 1.3 + .05 * i, end=h + (1.4 if L else .3)); c('whoosh-medium-hard', h - .05, -13, 1.3 + .03 * i, end=h + .02); drum(h, -6)
    if L: sub(h, -6)
c('impact-light-hard', 8.75, -15, .7); c('impact-light-hard', 8.9, -18, .9, pan=.3)
# --- calm, then the card
pad(9.0, 13.6, [73.4, 87.3, 110], -19, 420, 1.2, .5); [heart(s, -9) for s in (9.4, 10.6, 11.4)]; c('foley-fabric-touch', 9.15, -14); boom(12.1, -4); braam(12.1, -12, 43.7, 1.7)
# --- childhood: a small music box
BOX = [587.3, 698.5, 880, 698.5, 587.3, 523.3, 440, 523.3, 587.3, 880, 1046.5, 880, 698.5, 587.3]
for i, f in enumerate(BOX): u = tt(1.5); lay(mu, sum(a * np.sin(2 * np.pi * f * m * u) * np.exp(-u * (3 + 2 * m)) for m, a in ((1, 1), (2.76, .3), (5.4, .12))), 13.5 + i * .31, -19, .3 * (-1) ** i)
pad(13.4, 18.0, [146.8, 174.6, 220], -23, 700, .8, .5); [c('foley-fabric-slide', s, -13, 1.1) for s in (14.2, 15.0)]; [c('foley-fabric-touch', 15.65 + k * .18, -17, 1.4) for k in range(5)]
# --- the count
k = 18.0; g = .24
while k < 19.75: tick(k, -13 + 5 * (k - 18) / 1.75, 1 + .5 * (k - 18)); k += g; g = max(.032, g * .87)
[c('foley-fabric-slide', q, -7, 1.3) or c('whoosh-medium-hard', q + .06, -13, 1.4) for q in (18.32, 18.70, 19.04, 19.34, 19.62)]; rise(17.9, 20.08, -8, 73, 587); boom(20.1, -5); c('bass-rumble-short', 20.4, 0, .7, end=21.7); [c('impact-light-hard', 20.25 + i * .11, -13 + R.uniform(-3, 2), .6 + R.random() * .5, pan=R.uniform(-.5, .5)) for i in range(11)]; pad(20.1, 21.7, [36.7, 38.9], -9, 500, .1, .1)
# --- scissors: almost nothing, a high string, one snip
u = tt(2.75); lay(mu, band(sum(saw(f, u, R.random()) for f in (880, 932.3)), 700, 2600) * (np.linspace(.2, 1, len(u)) ** 1.5) * .3, 21.65, -19); [heart(s, -5) for s in (21.8, 22.6, 23.3, 23.9)]; c('foley-plastic-slide', 22.1, -12, 1.2)
c('mechanical-switch-heavy', 24.40, 1, 1.5); c('impact-light-firm', 24.41, -3, 1.8); u = tt(.35); lay(fx, band(R.standard_normal(len(u)), 3000, 11000) * np.exp(-((u - .10) / .05) ** 2), 24.30, -6)
# --- the fast part: drums, brass on the cuts, one long climb
c('impact-deep-hard', 28.56, 0); CUT = [24.9, 25.5, 26.0, 26.5, 26.95, 27.4, 27.8, 28.15, 28.5, 28.85]
for i, s in enumerate(CUT): drum(s, 0); c('impact-heavy-soft', s, -5 + i * .3, .85); c('whoosh-medium-hard', s - .04, -12, 1.2 + .04 * i, end=s + .05); i in (0, 2, 5, 8) and braam(s, -7, [36.7, 36.7, 43.7, 0, 0, 49, 0, 0, 55, 0][i], 1.3)
s = 24.9; g = .20
while s < 29.2: drum(s, -9 + 4 * (s - 24.9) / 4.4, 88); s += g; g = max(.075, g * .955)
pad(24.9, 29.3, [73.4, 87.3, 110, 146.8], -12, 1300, .1, .02); rise(25.2, 29.3, -3, 82, 1175); c('riser-2s-strong', 29.27, -4, 1.0, end=29.3)
# --- hold the breath: only cloth, one heart, a ring in the ears
u = tt(4.2); lay(fx, np.sin(2 * np.pi * 3150 * u) * np.exp(-u * 1.0) * np.clip(u / .05, 0, 1), 29.32, -36); heart(30.2, -7); heart(31.5, -6); heart(32.5, -5); [c('foley-fabric-slide', s, -14, r) for s, r in ((30.4, .8), (31.8, .7), (32.6, .6))]
u = tt(.75); a = band(R.standard_normal((len(u), 2)), 200, 5000) * ((u / .75) ** 4)[:, None]; lay(fx, a, 32.85, -9) # air pulled in, then black
# --- title
boom(34.36, 5); braam(34.36, -1, 36.7, 4.6); drum(34.3, 3, 50); pad(34.4, 41.8, [73.4, 110, 146.8, 174.6], -15, 900, .5, 3); boom(38.6, -3); braam(38.6, -8, 43.7, 3.0)
# room on hits and music
u = tt(2.4); ir = np.stack([band(R.standard_normal(len(u)), 150, 4500) for _ in '12'], 1) * np.exp(-u * 3.0)[:, None]; ir /= np.sqrt((ir ** 2).sum(0)); M = 1 << 22
wet = lambda b, k: b + k * np.fft.irfft(np.fft.rfft(b, M, axis=0) * np.fft.rfft(ir, M, axis=0), M, axis=0)[:N]
hold = np.ones(N); a, b, e = int(29.3 * SR), int(29.62 * SR), int(33.6 * SR); hold[a:b] = np.linspace(1, .0, b - a); keep = fx.copy(); keep[:a] = 0; keep[e + 100:] = 0
bed = wet(fx, .22) + wet(mu, .28); h2 = np.interp(np.arange(N), [a, b, int(33.55 * SR), int(33.62 * SR), int(34.28 * SR), int(34.29 * SR)], [1, 0, 0, 0, 0, 1]); bed = bed * h2[:, None] + wet(keep, .15) * (1 - h2)[:, None]; bed[e:int(34.285 * SR)] = 0
for i, s in enumerate((1.35, 4.70, 9.40, 13.85, 18.20, 21.95, 35.0)): lay(vo, load(f'out/teaser/v{i}.mp3'), s)
rms = lambda q: np.sqrt((q[np.abs(q).max(1) > .01] ** 2).mean()); vo *= .13 / rms(vo); vo = wet(vo, .05)
en = np.convolve(np.abs(vo).max(1), np.ones(4800) / 4800, 'same'); talk = np.convolve((en > .012).astype(float), np.ones(4800) / 4800, 'same'); bed *= .30 / np.percentile(np.abs(bed).max(1), 97)
for s in (1.35, 4.70, 9.40, 13.85, 18.20, 21.95, 35.0): # every line stays 10 dB over the rest
    i, e = int((s - .15) * SR), int((s + 3.9) * SR); w = talk[i:e]; q = w > .5; far = 20 * np.log10(np.sqrt((vo[i:e][q] ** 2).mean()) / np.sqrt((bed[i:e][q] ** 2).mean())); d = min(0, far - 10); bed[i:e] *= (10 ** (d * w / 20))[:, None]; print('line at %.1f s: voice %.1f dB over, turned down %.1f' % (s, far, -d))
mix = np.tanh(1.1 * (vo + bed)); mix[-int(.4 * SR):] *= np.linspace(1, 0, int(.4 * SR))[:, None]
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-af', 'loudnorm=I=-14:TP=-1.5:LRA=14', '-ar', str(SR), 'out/teaser/mix.wav'], input=mix.astype(np.float32).tobytes(), check=True)
