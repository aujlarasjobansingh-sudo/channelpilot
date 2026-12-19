"""SFX + original score for THE SITTER, Episode 1, mixed with out/dialogue.wav
-> out/mix.wav (two-pass loudnorm to -14 LUFS, -1.5 dBTP). Everything is synthesised here (royalty-free). Timings mirror scene.js."""
import os, json, subprocess
import numpy as np
import soundfile as sf
from scipy import signal

HERE = os.path.dirname(os.path.abspath(__file__))
SR = 48000; DUR = 122.0; N = int(SR * DUR)
t = np.arange(N) / SR
rng = np.random.default_rng(37)
L = np.zeros(N); R = np.zeros(N); ML = np.zeros(N); MR = np.zeros(N)
FREEZE = 112.0
T = dict(OPEN=5.25, CUT_K=9.0, PHONE=15.6, MOTION=16.0, UP=21.6, DOOR=25.4, PORCH=27.4, STORY=33.0, IN=38.6, LILY=45.0, FLICK=46.0, POWER=53.0, CREAK=55.0,
         TY=62.0, DOWN=66.6, TOP=68.6, DM=70.0, DESC=75.6, REVEAL=80.6, BANG=88.0, HOOD=89.2, PHOTO=90.5, LWALK=95.0, CALL=99.4, LIGHTS=99.8, LOCK=106.6, SLAP=109.2)
LIGHTNING = [2.3, 25.9, 46.3, 53.0, 88.0, 104.2]

def sos(kind, f, order=4): return signal.butter(order, f, btype=kind, fs=SR, output='sos')
def bp(x, lo, hi, o=2): return signal.sosfilt(sos('band', [lo, hi], o), x)
def lp(x, f, o=4): return signal.sosfilt(sos('low', f, o), x)
def hp(x, f, o=4): return signal.sosfilt(sos('high', f, o), x)
def db(x): return 10 ** (x / 20)
def noise(n): return rng.standard_normal(n)
def env_ar(n, a, r):
    e = np.ones(n); a = max(1, min(int(a * SR), n)); r = max(1, min(int(r * SR), n))
    e[:a] = np.linspace(0, 1, a); e[-r:] *= np.linspace(1, 0, r); return e
def expdec(n, k): return np.exp(-np.linspace(0, k, n))
def seg(a, b): return np.clip((t - a) / (b - a), 0, 1)
def place(st, clip, g=1.0, pan=0.0, bus='sfx'):
    BL, BR = (L, R) if bus == 'sfx' else (ML, MR)
    i = int(st * SR)
    if i >= N or i + len(clip) <= 0: return
    if i < 0: clip = clip[-i:]; i = 0
    n = min(len(clip), N - i)
    BL[i:i + n] += clip[:n] * g * np.sqrt(0.5 * (1 - pan)) * 1.414
    BR[i:i + n] += clip[:n] * g * np.sqrt(0.5 * (1 + pan)) * 1.414
def whoosh(dur, lo=300, hi=2500, g=-27):
    n = int(SR * dur); return bp(noise(n), lo, hi) * np.sin(np.linspace(0, np.pi, n)) ** 2 * db(g)
def impact(dur, f0, g, bright=0.5):
    n = int(SR * dur); tt = np.arange(n) / SR
    return (np.sin(2 * np.pi * f0 * tt * (1 - 0.3 * tt / dur)) * np.exp(-tt * 18) + hp(noise(n), 1500) * np.exp(-tt * 60) * bright) * db(g)
def step(g, hard=False):
    n = int(SR * 0.12); tt = np.arange(n) / SR
    return (lp(np.sin(2 * np.pi * 95 * tt) * np.exp(-tt * 40), 600) * 0.8 + bp(noise(n), 250, 2500) * np.exp(-tt * 50) * (1.0 if hard else 0.6)) * db(g)
def creak(dur, f0=180, g=-20, seed=0):
    n = int(SR * dur); tt = np.arange(n) / SR; r2 = np.random.default_rng(seed)
    f = f0 * (1 + 0.25 * np.sin(2 * np.pi * 0.7 * tt) + 0.05 * r2.standard_normal(n).cumsum() / np.sqrt(n))
    ph = np.cumsum(f) / SR; x = signal.sawtooth(2 * np.pi * ph) * (0.6 + 0.4 * (np.sin(2 * np.pi * 23 * tt) > 0))
    return bp(x, 300, 3200) * env_ar(n, 0.08, 0.2) * db(g)
def ping(f1, f2, g):
    n = int(SR * 0.5); tt = np.arange(n) / SR
    return (np.sin(2 * np.pi * f1 * tt) * np.exp(-tt * 9) * (tt < 0.12) + np.sin(2 * np.pi * f2 * tt) * np.exp(-(tt - 0.12).clip(0) * 7) * (tt >= 0.12)) * db(g)
def thunder(g, dur=4.5, seed=0):
    n = int(SR * dur); tt = np.arange(n) / SR; r2 = np.random.default_rng(seed)
    crack = hp(r2.standard_normal(n), 800) * np.exp(-tt * 18) * 0.5
    roll = lp(r2.standard_normal(n), 180) * (np.exp(-tt * 0.9) * (0.7 + 0.3 * np.sin(2 * np.pi * 1.3 * tt))) * 3
    return (crack + roll) * env_ar(n, 0.01, 1.2) * db(g)

frz = seg(FREEZE, FREEZE + 0.05)
# ---------------------------------------------------------------- rain: muffled indoors, loud with the front door open, quieter in the basement
rain_raw = bp(noise(N), 400, 9000) * 0.5 + lp(noise(N), 500) * 0.6
inside = lp(rain_raw, 1800) * db(-27)
outside = rain_raw * db(-22)
open_k = seg(T['DOOR'], T['DOOR'] + 0.4) * (1 - seg(T['IN'] - 0.05, T['IN']))
base_k = seg(T['DESC'], 79.0) * (1 - seg(T['BANG'] - 0.02, T['BANG']))
glass_k = seg(T['BANG'], T['BANG'] + 0.1)
bed_k = 1 - seg(T['CUT_K'] - 0.02, T['CUT_K'])
rainmix = inside * (1 - open_k) * (1 - 0.7 * base_k) * (1 + 0.6 * glass_k) * (1 - 0.3 * bed_k) + outside * open_k
rainmix *= (1 - 0.9 * frz)
L += rainmix; R += rainmix * 0.95
for i, lt in enumerate(LIGHTNING): place(lt + 0.35 + 0.2 * (i % 2), thunder(-4 if lt in (25.9, 53.0, 88.0) else -10, 4.5, i), pan=rng.uniform(-.3, .3))
# fridge/house hum while the power is on (not in the bedroom)
hum = (lp(noise(N), 140) * 0.5 + np.sin(2 * np.pi * 60 * t) * 0.15) * db(-34) * (1 - bed_k) * (1 - seg(T['POWER'], T['POWER'] + 0.3)); L += hum; R += hum
# ---------------------------------------------------------------- 1–2: the closet
place(4.95, hp(noise(int(SR * .06)), 2500) * expdec(int(SR * .06), 9), db(-20), -0.2)                                  # knob
place(T['OPEN'], creak(0.6, 240, -19, 1), pan=-0.2); place(T['OPEN'] + 0.45, impact(0.2, 120, -22, 0.3), pan=-0.2)
for k in range(5):                                                                                                         # hanger squeak each swing
    st = 5.8 + k * 0.98; n = int(SR * 0.18); tt = np.arange(n) / SR
    place(st, (np.sin(2 * np.pi * 2600 * tt) + 0.5 * np.sin(2 * np.pi * 3900 * tt)) * np.exp(-tt * 28) * db(-30 - k * 2), pan=-0.25)
for st in (7.35, 8.05, 8.7): n = int(SR * 0.2); tt = np.arange(n) / SR; place(st, np.sin(2 * np.pi * (1200 + 900 * np.exp(-tt * 40)) * tt) * np.exp(-tt * 35) * db(-24), pan=-0.3)   # drip
# ---------------------------------------------------------------- 3–5: kitchen, chips, doorbell, the front door
for st in (9.62, 12.25): place(st, bp(noise(int(SR * .35)), 1500, 7000) * (np.abs(np.sin(np.linspace(0, 20, int(SR * .35)))) ** 3) * db(-24), pan=0.3)   # crunch
place(T['PHONE'], whoosh(0.35, 500, 4000, -26)); place(T['MOTION'], ping(1568, 2093, -14))
place(T['UP'], creak(0.5, 120, -24, 2), pan=0.3)
for k in range(8): place(22.6 + k * 0.3, step(-21), pan=0.2 - 0.08 * k)
place(T['DOOR'] - 0.4, hp(noise(int(SR * .08)), 2000) * expdec(int(SR * .08), 10), db(-14), -0.5)                     # deadbolt
place(T['DOOR'], whoosh(0.8, 200, 5000, -14), pan=-0.5); place(T['DOOR'], creak(0.6, 150, -22, 3), pan=-0.5)
for k in range(6): place(30.0 + k * 0.5, step(-26), pan=-0.3)
place(T['STORY'] + 0.6, ping(880, 1320, -24), pan=0.2)                                                                     # story "bloop"
place(T['IN'], impact(0.4, 70, -10, 0.4)); place(T['IN'] + 0.05, hp(noise(int(SR * .05)), 2500) * expdec(int(SR * .05), 9), db(-18))   # door shut + lock
place(39.0, ping(1318, 1760, -16))
# ---------------------------------------------------------------- 9–10: Lily, the flicker, the power cut, the creak
def buzz(a, b, g):
    n = int(SR * (b - a)); tt = np.arange(n) / SR
    x = (np.sign(np.sin(2 * np.pi * 120 * tt)) * 0.4 + hp(noise(n), 3000) * 0.5) * (np.sin(2 * np.pi * 17 * tt) * np.sin(2 * np.pi * 39 * tt) > 0.1)
    return x * env_ar(n, 0.01, 0.05) * db(g)
place(T['FLICK'], buzz(T['FLICK'], T['FLICK'] + 0.9, -24)); place(52.2, buzz(52.2, T['POWER'], -22))
n = int(SR * 1.6); tt = np.arange(n) / SR; place(T['POWER'], lp(np.sin(2 * np.pi * (60 - 40 * tt / 1.6) * tt), 300) * np.exp(-tt * 1.8) * db(-8))   # power-down
place(T['POWER'] + 0.9, hp(noise(int(SR * .04)), 2500) * expdec(int(SR * .04), 8), db(-20), -0.3)                     # flashlight click
place(T['CREAK'], creak(3.0, 140, -14, 4), pan=-0.1)
place(58.6, ping(1318, 1760, -16))
# ---------------------------------------------------------------- 11–13: Tyler goes down; the DM; the stairs; the room
for k in range(4): place(T['DOWN'] + k * 0.3, step(-21), pan=-0.1)
place(66.2, creak(0.9, 130, -18, 5))
for k in range(7): st = 67.4 + k * 0.42; place(st, step(-20 - k * 1.5, True)); place(st + 0.03, creak(0.25, 200 + 30 * k, -30, 10 + k))
place(T['DM'], ping(740, 554, -15))
for k in range(9): st = 75.8 + k * 0.4; place(st, step(-17, True)); place(st + 0.04, creak(0.3, 170 + 20 * k, -26, 20 + k))
for k in range(4): place(79.4 + k * 0.38, step(-20))
# ---------------------------------------------------------------- 14–17: the glass, the call, the car, the slap
place(T['BANG'] - 0.3, hp(noise(int(SR * .05)), 2500) * expdec(int(SR * .05), 8), db(-22), 0.6)                        # motion light click
for st in (T['BANG'], T['BANG'] + 0.45): place(st, lp(impact(0.5, 70, -2, 0.9), 3000), pan=0.5); place(st, bp(noise(int(SR * .4)), 1500, 6000) * expdec(int(SR * .4), 10) * db(-12), pan=0.5)   # BANG on glass
place(T['HOOD'], bp(noise(int(SR * .4)), 800, 5000) * np.sin(np.linspace(0, np.pi, int(SR * .4))) * db(-24), pan=0.5)
place(T['PHOTO'], impact(0.2, 300, -18, 0.6), pan=0.5)
for st in (93.6, 94.4, 101.2, 102.1, 103.0, 105.5): place(st, lp(impact(0.3, 90, -12, 0.6), 2500), pan=0.5)            # palms on the glass
for k in range(7): place(T['LWALK'] + k * 0.26, step(-26), pan=-0.2 + 0.1 * k)
for k in range(3): place(T['CALL'] - 0.2 + k * 0.16, ping(1046, 1046, -24))
place(T['CALL'] + 0.35, ping(660, 990, -20))
n = int(SR * 5.5); tt = np.arange(n) / SR                                                                                  # car pulling in: engine + wet tyres
car = (lp(signal.sawtooth(2 * np.pi * (38 + 6 * np.sin(tt)) * tt), 300) * 0.8 + bp(noise(n), 300, 3000) * 0.5) * np.sin(np.linspace(0, np.pi, n)) ** 1.2
place(T['LIGHTS'] - 0.3, car * db(-16), pan=-0.6)
place(104.8, impact(0.4, 80, -12, 0.3), pan=-0.7)                                                                          # car door
for k in range(6): place(106.7 + k * 0.27, step(-19), pan=0.3)
n = int(SR * 0.5); place(108.6, bp(noise(n), 1500, 6000) * (np.sin(np.linspace(0, 40, n)) > 0.3) * expdec(n, 3) * db(-18), pan=0.4)   # latch rattle
place(T['SLAP'] - 0.12, whoosh(0.2, 600, 5000, -16)); place(T['SLAP'], (hp(noise(int(SR * .12)), 900) * expdec(int(SR * .12), 14)) * db(-2), pan=0.3)   # SLAP
place(T['SLAP'] + 0.15, impact(0.3, 140, -10, 0.5), pan=0.4)                                                               # lock clunk
# ---------------------------------------------------------------- SCORE (original, made in code)
def mtof(m): return 440 * 2 ** ((m - 69) / 12)
def saw(f, n): ph = (np.arange(n) / SR * f) % 1.0; return 2 * ph - 1
def braam(g, dur=3.5, root=26):
    n = int(SR * dur); tt = np.arange(n) / SR
    x = sum(saw(mtof(root + iv), n) * (1 + 0.003 * k) for k, iv in enumerate((0, 7, 12, 13)))
    return lp(x, 900) * np.exp(-tt * 0.9) * env_ar(n, 0.02, 1.0) * db(g) + np.sin(2 * np.pi * 36 * tt) * np.exp(-tt * 1.5) * db(g + 4)
def musicbox(st, notes, step_s, g, detune=0.0):
    for k, m in enumerate(notes):
        if m is None: continue
        n = int(SR * 1.4); tt = np.arange(n) / SR; f = mtof(m) * (1 + detune * np.sin(k))
        place(st + k * step_s, (np.sin(2 * np.pi * f * tt) + 0.35 * np.sin(2 * np.pi * 2 * f * tt) + 0.12 * np.sin(2 * np.pi * 3.01 * f * tt)) * np.exp(-tt * 3.2) * db(g), bus='mus')
LULL = [76, 79, 83, 81, 79, 76, 74, 76, 79, 84, 83, 79]
musicbox(0.2, LULL, 0.7, -24)                                                       # the lullaby in Lily's room
pad = lambda notes, a, b, g, cut=1500: lp(sum(np.sin(2 * np.pi * mtof(m) * t + i) for i, m in enumerate(notes)), cut) * seg(a, a + 1.0) * (1 - seg(b - 0.6, b)) * db(g)
x = pad((45, 52, 57, 60), 9.0, 15.6, -33); ML += x; MR += x                         # light living-room pad
x = pad((38, 45, 46), 15.6, 25.4, -27, 600); ML += x; MR += x                       # unease (the doorbell)
place(T['DOOR'], braam(-18, 2.5, 28), bus='mus')
x = pad((38, 45, 50, 51), 27.4, 38.6, -29, 700); ML += x; MR += x
x = pad((48, 55, 60, 64), 38.8, 44.8, -30); ML += x; MR += x                        # false relief
musicbox(45.6, [76, 79, 83, None, 82, 79, 75], 0.75, -27, detune=0.02)              # detuned lullaby reprise on the landing
place(51.3, braam(-14, 3.0, 26), bus='mus')                                         # "Mommy."
x = pad((26, 33, 38, 39), T['POWER'], 62.0, -25, 450); ML += x; MR += x             # dread after the power cut
str_ = lp(sum(saw(mtof(m) * (1 + 0.002 * i), N) for i, m in enumerate((57, 58, 63))), 2200) * seg(55, 57) * (1 - seg(61.6, 62.0)) * db(-32); ML += str_; MR += str_ * 0.9
for st in np.arange(62.0, 75.6, 0.86):                                              # low heartbeat pulse
    n = int(SR * .4); tt = np.arange(n) / SR; place(st, lp(np.sin(2 * np.pi * 48 * tt) * np.exp(-tt * 18), 200), db(-17), bus='mus')
n = int(SR * (T['REVEAL'] - 75.6)); tt = np.arange(n) / SR
place(75.6, lp(saw(55 * 2 ** (tt / tt[-1] * 1.5), n) + bp(noise(n), 800, 6000) * (tt / tt[-1]) * 0.6, 2600) * (tt / tt[-1]) ** 1.8 * db(-21), bus='mus')   # riser down the stairs
n = int(SR * 1.6); tt = np.arange(n) / SR
viol = sum(saw(mtof(m) * (1 + 0.004 * np.sin(2 * np.pi * 6 * tt)), n) for m in (88, 89, 94)) * np.exp(-tt * 1.8) * env_ar(n, 0.01, 0.4)
place(T['REVEAL'], hp(viol, 1500) * db(-17), bus='mus'); place(T['REVEAL'], braam(-10, 4.0, 25), bus='mus')
cl = sum(np.sin(2 * np.pi * mtof(m) * t + i) for i, m in enumerate((81, 82, 88))) * seg(81, 83) * (1 - seg(87.6, 88.0)) * db(-36); ML += cl; MR += cl
musicbox(84.0, [76, None, 79, None, 75], 0.8, -30, detune=0.04)
place(T['BANG'], braam(-9, 3.5, 26), bus='mus')
beat = 60 / 112; st = 89.0; k = 0                                                   # driving pulse through the confrontation
while st < 111.9:
    n = int(SR * beat * 0.45); g = -21 + 5 * min(1, (st - 89) / 22)
    place(st, lp(saw(mtof([33, 33, 36, 31][(k // 4) % 4]), n), 800) * env_ar(n, 0.01, 0.1) * db(g), bus='mus')
    if k % 4 == 0: n = int(SR * .3); tt = np.arange(n) / SR; place(st, np.sin(2 * np.pi * 52 * tt * (1 - tt)) * np.exp(-tt * 13), db(g + 6), bus='mus')
    st += beat * 0.5; k += 1
x = lp(sum(saw(mtof(m) * (1 + 0.003 * i), N) for i, m in enumerate((45, 52, 57, 58))), 1200) * seg(95, 98) * (1 - seg(111.9, 112.0)) * db(-31); ML += x; MR += x
place(T['SLAP'], braam(-13, 2.0, 29), bus='mus')
n = int(SR * (FREEZE - 106.6)); tt = np.arange(n) / SR
place(106.6, lp(saw(55 * 2 ** (tt / tt[-1] * 2.0), n) + bp(noise(n), 800, 6000) * (tt / tt[-1]) * 0.8, 3000) * (tt / tt[-1]) ** 1.6 * db(-19), bus='mus')
# freeze: hard stop, deep hit, cold pad + loud heartbeat
n = int(SR * 3.5); tt = np.arange(n) / SR; place(FREEZE, np.sin(2 * np.pi * 36 * tt) * np.exp(-tt * 1.4) * 1.2 + lp(noise(n), 300) * np.exp(-tt * 3) * 0.4, db(-5), bus='mus')
n = int(SR * (DUR - FREEZE - 0.6)); tt = np.arange(n) / SR
place(FREEZE + 0.6, lp(sum(np.sin(2 * np.pi * mtof(m) * tt + i) for i, m in enumerate((45, 52, 57, 60))), 1200) * env_ar(n, 1.5, 2.0) * db(-25), bus='mus')
def heartbeat(g):
    n = int(SR * 0.55); tt = np.arange(n) / SR
    b = lambda d: np.where(tt >= d, np.sin(2 * np.pi * 52 * (tt - d)) * np.exp(-(tt - d) * 16), 0)
    return lp(b(0) + 0.75 * b(0.17), 200) * db(g)
for st in np.arange(FREEZE + 0.3, DUR - 0.6, 0.95): place(st, heartbeat(-9), bus='mus')
L *= (1 - 0.85 * frz); R *= (1 - 0.85 * frz)

# ---------------------------------------------------------------- mix with dialogue (duck sfx + music under voices)
dlg, sr = sf.read(os.path.join(HERE, 'out', 'dialogue.wav'), always_2d=True)
dlg = dlg[:N]; dlg = np.pad(dlg, ((0, N - len(dlg)), (0, 0)))
denv = signal.sosfilt(sos('low', 6, 2), np.abs(dlg.mean(1))); denv = np.clip(denv / (denv.max() + 1e-9) * 6, 0, 1)
duck_s = 1 - 0.35 * denv; duck_m = 1 - 0.5 * denv
mix = np.stack([L * duck_s * db(-2) + ML * duck_m * db(-1) + dlg[:, 0] * db(2.0), R * duck_s * db(-2) + MR * duck_m * db(-1) + dlg[:, 1] * db(2.0)], 1)
mix *= 0.9 / np.max(np.abs(mix))
fade = np.clip((DUR - t) / 0.5, 0, 1)[:, None] * np.clip(t / 0.05, 0, 1)[:, None]
raw = os.path.join(HERE, 'out', 'mix_raw.wav'); sf.write(raw, (mix * fade).astype(np.float32), SR, subtype='PCM_24')
comp = os.path.join(HERE, 'out', 'mix_comp.wav')
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', raw, '-af', 'acompressor=threshold=0.12:ratio=3:attack=4:release=160:makeup=1.6,alimiter=limit=0.89:attack=2:release=60', comp], check=True)
meas = subprocess.run(['ffmpeg', '-hide_banner', '-i', comp, '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json', '-f', 'null', '-'], capture_output=True, text=True).stderr
m = json.loads(meas[meas.rindex('{'):meas.rindex('}') + 1])
af = (f"loudnorm=I=-14:TP=-1.5:LRA=11:measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}"
      f":measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true")
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', comp, '-af', af, '-ar', '48000', os.path.join(HERE, 'out', 'mix.wav')], check=True)
print('wrote out/mix.wav')
