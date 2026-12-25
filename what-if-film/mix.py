# voice + recorded CC0 sounds -> out/mix.wav at -14 LUFS. Every cue is a frame from timing.mjs.
import json, subprocess, re, numpy as np
SR = 48000; T = json.loads(subprocess.check_output(['node', '--input-type=module', '-e', "import('./timing.mjs').then(m=>console.log(JSON.stringify(m.timing())))"])); N = SR * T['frames'] // T['fps']; sync = json.load(open('assets/sfx/sync.json')); f0 = {s['id']: s['f0'] for s in T['shots']}; n_ = {s['id']: s['n'] for s in T['shots']}
def load(p, rate=1.0, lp=0, hp=0):
    af = [f'asetrate={int(SR*rate)}', f'aresample={SR}'] + ([f'lowpass=f={lp}'] * 2 if lp else []) + ([f'highpass=f={hp}'] if hp else [])
    return np.frombuffer(subprocess.check_output(['ffmpeg', '-v', 'error', '-i', p, '-af', f'aresample={SR},' + ','.join(af), '-ac', '2', '-f', 'f32le', '-']), np.float32).reshape(-1, 2).copy()
fx = np.zeros((N, 2)); music = np.zeros((N, 2)); vo = np.zeros((N, 2))
def cue(name, frame, db, rate=1.0, lp=0, pan=0, bus=None, end=None, fade=.02, lead=None):
    a = load(f'assets/sfx/{name}.flac', rate, lp); s = int(round(frame / T['fps'] * SR - (sync[name] / rate if lead is None else lead) * SR)); 
    if s < 0: a = a[-s:]; s = 0
    if end is not None: a = a[:max(0, int(end / T['fps'] * SR) - s)]; k = min(len(a), int(fade * SR)); a[len(a) - k:] *= np.linspace(1, 0, k)[:, None]
    a = a[:N - s] * 10 ** (db / 20) * np.array([1 - max(0, pan), 1 + min(0, pan)]); (fx if bus is None else bus)[s:s + len(a)] += a
hit, rel, click = T['hitF'], f0['slide'], T['clickF']
# air and water: a long soft breath, slowed down, overlapped
for i in range(-1, 9): cue('whoosh-slow-soft', i * 30 + 20, -25 if i % 2 else -23, .30, 1500, (-.4, .4)[i % 2])
# wind-up
cue('impact-light-firm', 5, -20, .55, 900, .3); cue('foley-fabric-slide', 12, -13, .72, pan=.3); cue('foley-fabric-touch', 27, -16, .8, pan=.3); cue('foley-fabric-slide', f0['over'] + 12, -13, .8)
cue('riser-2s-strong', hit - 2, -17, 1.0, 5200, bus=music, end=hit - 3, fade=.03)           # the only "music"; it is gone before the blow
cue('whoosh-slow-hard', f0['ride'] + n_['ride'] * .62, -8, .82, pan=.2, end=f0['arrive'], fade=.12); cue('whoosh-medium-hard', hit - 2, -5, 1.1, pan=.45, end=hit, fade=.02)
# the blow: boom + iron + crack on one frame. Then time slows: the top goes, the low stays
for nm, db, r in (('boom-hit-strong', 1, .92), ('impact-deep-hard', 2, 1.0)): cue(nm, hit, db, r)
cue('cinematic-metal-big', hit, 1, 1.12, end=hit + 6, fade=.16); cue('cinematic-metal-big', hit, -5, .80, 620, end=rel + 4, fade=.3); cue('bass-rumble-short', hit + 4, -4, .7, 300, end=rel + 2, fade=.25)
# time returns: boots, then the small landings one by one
cue('whoosh-medium-hard', rel, -15, 1.0); cue('foley-wood-slide', rel, -5, .62, pan=.25); cue('foley-plastic-slide', rel + 1, -13, .5, 3000, .3); cue('impact-heavy-soft', rel + 1, -7, .9, pan=.2)
R = np.random.default_rng(4)
for k in range(9): cue('impact-light-hard', rel + 2 + k * 1.9 + R.random() * 1.6, -14 - k * 1.1 - R.random() * 3, 1.0 + R.random() * .9, pan=R.random() * 1.2 - .6)
cue('cinematic-metal-big', f0['bored'] + 3, -23, 1.5, 2600, end=f0['bored'] + 22, fade=.4)  # the collar still hums
cue('foley-fabric-slide', f0['count'] + 3, -17, 1.0); cue('click-button-firm', click, -1, .9); cue('mechanical-switch-heavy', click, -5, 1.0); cue('impact-light-firm', click + 5, -19, 1.5); cue('foley-fabric-slide', f0['last'] + 6, -18, .85)
for k, t in T['voice'].items():
    a = load(f'out/voice/{k}.mp3', 1, 0, 70); s = int(t * SR); b = max(0, -s); a = a[b:]; s = max(0, s); e = min(N, s + len(a)); vo[s:e] += a[:e - s]
def lufs(x): 
    r = subprocess.run(['ffmpeg', '-hide_banner', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-af', 'ebur128=peak=true', '-f', 'null', '-'], input=x.astype(np.float32).tobytes(), capture_output=True).stderr.decode(); return float(re.findall(r'I:\s+(-?[\d.]+) LUFS', r)[-1]), float(re.findall(r'Peak:\s+(-?[\d.]+) dBFS', r)[-1])
vo *= 10 ** ((-15.5 - lufs(vo)[0]) / 20)
env = np.convolve(np.abs(vo).max(1), np.ones(int(.06 * SR)) / (.06 * SR), 'same'); talk = np.convolve((env > .012).astype(float), np.ones(int(.10 * SR)) / (.10 * SR), 'same')[:N, None]; duck = 10 ** (-8 * np.clip(talk, 0, 1) / 20)
hw = np.ones((N, 1)); a, b = int(hit / 24 * SR), int((hit + 8) / 24 * SR); hw_ = duck.copy(); hw_[a:b] = 1; quiet = np.full((N, 1), 10 ** (9 / 20)); quiet[a:b] = 1; quiet = np.apply_along_axis(lambda v: np.convolve(np.pad(v, 480, mode='edge'), np.ones(961) / 961, 'valid'), 0, quiet); bed = (fx + music) * hw_ * quiet
speak = env[:, None] > .012; r = lambda x: 20 * np.log10(np.sqrt((x[speak[:, 0]] ** 2).mean()) + 1e-9); gap = r(vo) - r(bed)
if gap < 9.5: q = np.where((np.arange(N) >= a) & (np.arange(N) < b), 1, 10 ** (-(9.5 - gap) * talk[:, 0] / 20)); bed *= q[:, None]
mix = vo + bed; print('voice over the rest while speaking: %.1f dB' % (r(vo) - r(bed)))
fo = int(.25 * SR); mix[-fo:] *= np.linspace(1, .0, fo)[:, None] ** .5
g = -14 - lufs(mix)[0]
for _ in range(4): # one gain and a look-ahead limiter
    y = mix * 10 ** (g / 20); pk = np.abs(y).max(1); c = 10 ** (-2.2 / 20); w = int(.004 * SR); need = np.minimum(1, c / np.maximum(pk, 1e-9)); from_ = np.lib.stride_tricks.sliding_window_view(np.pad(need, w, constant_values=1), 2 * w + 1).min(1); sm = np.convolve(np.pad(from_, w, mode='edge'), np.hanning(2 * w + 1) / np.hanning(2 * w + 1).sum(), 'valid'); y = y * np.minimum(sm, 1)[:, None]; L, P = lufs(y); g += -14 - L
print('film %.1f LUFS, peak %.1f dBTP' % (L, P)); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-c:a', 'pcm_s24le', 'out/mix.wav'], input=y.astype(np.float32).tobytes())
