"""soundkit.py - original cinematic SFX + Indian-flavoured underscore for our 3D shorts.
numpy / scipy / soundfile only, 48 kHz stereo float arrays (n,2), deterministic (same call -> same samples).
CC0 recordings in ./samples (see samples/LICENCES.md) give real strings, flute, piano, drums, tyres, metal, glass, feet; if that folder is
missing every function falls back to pure synthesis, so nothing breaks.
  import soundkit as K
  x = K.sfx('crash')                     # any name in K.SFX;  K.sfx('engine', 4, mode='accel')
  a = K.ambience('bazaar', 12)           # any name in K.AMB
  m = K.music('guilt', 23.5)             # any name in K.CUES, any length
  s = K.score([(0,'tension'),(10.8,'shock'),(13,'guilt')], 40)     # hard-synced, cross-faded cue list
  mix = K.Mix(40); mix.put('crash',10.8,0); mix.voice(vo,t0); mix.bed(...); mix.score(...); K.save('mix.wav', mix.render())
"""
import os, glob, json, zlib, functools, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, lfilter, fftconvolve, resample_poly, stft
SR = 48000
HERE = os.path.dirname(os.path.abspath(__file__)); SDIR = os.environ.get('SOUNDKIT_SAMPLES', os.path.join(HERE, 'samples'))
# ------------------------------------------------------------------ basics
def _rng(*k): return np.random.default_rng(zlib.crc32(repr(k).encode()))
def T(d): return np.arange(max(1, int(round(d*SR))))/SR
def db(x): return 10**(x/20)
@functools.lru_cache(512)
def _sos(kind, f, o):
    f = np.clip(np.atleast_1d(f), 8, SR*.47); return butter(o, f if len(f) > 1 else f[0], kind, fs=SR, output='sos')
def lp(x, f, o=2): return sosfilt(_sos('low', f, o), x, axis=0)
def hp(x, f, o=2): return sosfilt(_sos('high', f, o), x, axis=0)
def bp(x, a, b, o=2): return sosfilt(_sos('band', (a, b), o), x, axis=0)
def res(x, f, q):                                   # 2-pole resonator, unity peak
    w = 2*np.pi*f/SR; a = np.sin(w)/(2*q); return lfilter(np.array([a, 0, -a])/(1+a), [1, -2*np.cos(w)/(1+a), (1-a)/(1+a)], x, axis=0)
def peq(x, f, g, q=1.):                             # peaking EQ, g in dB
    A = db(g/2); w = 2*np.pi*f/SR; a = np.sin(w)/(2*q); return lfilter(np.array([1+a*A, -2*np.cos(w), 1-a*A])/(1+a/A), np.array([1+a/A, -2*np.cos(w), 1-a/A])/(1+a/A), x, axis=0)
def noise(r, n, tilt=0.):                           # tilt dB/oct: 0 white, -3 pink, -6 brown
    x = r.standard_normal(n)
    if tilt:
        X = np.fft.rfft(x); f = np.maximum(np.fft.rfftfreq(n, 1/SR), 20); X *= (f/1000)**(tilt/6.02); x = np.fft.irfft(X, n); x /= x.std()+1e-12
    return x
def wander(r, n, hz, lo=0., hi=1.):                 # smooth random curve lo..hi, about hz changes/s
    m = max(4, int(n/SR*hz)+4); k = r.random(m); x = np.linspace(0, m-3.001, n); i = x.astype(int); u = x-i; u = u*u*(3-2*u); return lo+(hi-lo)*(k[i]*(1-u)+k[i+1]*u)
def fade(x, a=.005, r=.02):
    n = len(x); A = min(n, max(1, int(a*SR))); R = min(n, max(1, int(r*SR))); w = np.ones(n); w[:A] *= np.sin(np.linspace(0, np.pi/2, A))**2; w[n-R:] *= np.cos(np.linspace(0, np.pi/2, R))**2
    return x*(w[:, None] if x.ndim == 2 else w)
def pan(x, p=0.):                                   # mono -> stereo, constant power, p -1..1 (scalar or curve), tiny ITD
    if x.ndim == 2: return x
    a = (np.clip(p, -1, 1)+1)*np.pi/4; L, R = x*np.cos(a), x*np.sin(a)
    if np.isscalar(p) and abs(p) > .05:
        k = int(abs(p)*.0006*SR)
        if k and len(x) > k:
            if p > 0: L = np.r_[np.zeros(k), L[:-k]]
            else: R = np.r_[np.zeros(k), R[:-k]]
    return np.c_[L, R]*1.0
def wide(f, *a):                                    # f(rng)->mono, two decorrelated runs -> natural stereo width
    return f
def add(o, x, at=0., g=1.):                         # o[at]+=x (stereo target, clipped to length)
    i = int(round(at*SR))
    if x.ndim == 1 and o.ndim == 2: x = pan(x)
    if i < 0: x = x[-i:]; i = 0
    n = min(len(x), len(o)-i)
    if n > 0: o[i:i+n] += x[:n]*g
    return o
def Z(d): return np.zeros((max(1, int(round(d*SR))), 2))
def sat(x, k=1.5): return np.tanh(x*k)/np.tanh(k)
def nrm(x, p=.9): return x*(p/(np.abs(x).max()+1e-9))
def sweep(f): return np.sin(2*np.pi*np.cumsum(f)/SR)
# ------------------------------------------------------------------ measurement (BS.1770)
def kw(x):
    x = x if x.ndim == 2 else np.c_[x, x]
    y = lfilter([1.53512485958697, -2.69169618940638, 1.19839281085285], [1, -1.69065929318241, .73248077421585], x, axis=0)
    return lfilter([1, -2, 1], [1, -1.99004745483398, .99007225036621], y, axis=0)
def loud(x, win=.4, hop=.1):                        # loudness curve (LUFS per window)
    y = (kw(x)**2).sum(1) if x.ndim == 2 else (kw(x)**2).sum(1); w = int(win*SR)
    if len(y) < w: y = np.r_[y, np.zeros(w-len(y))]
    c = np.r_[0, np.cumsum(y)]; i = np.arange(0, len(y)-w+1, max(1, int(hop*SR))); return -.691+10*np.log10((c[i+w]-c[i])/w+1e-12)
def lufs(x):
    l = loud(x); e = 10**(l/10); g = e[l > -70]
    if not len(g): return -99.
    t = 10*np.log10(g.mean())-10; g = e[(l > -70) & (l > t)]; return 10*np.log10(g.mean())
def level(x, target, win=.2): return x*db(target-loud(x, win, .02).max())     # set loudest `win` seconds to target LUFS
def truepeak(x): return 20*np.log10(max(np.abs(resample_poly(x[i:i+SR*10], 4, 1, axis=0)).max() for i in range(0, len(x), SR*10))+1e-12)
BANDS = [('<60', 0, 60), ('60-120', 60, 120), ('120-250', 120, 250), ('250-500', 250, 500), ('500-1k', 500, 1e3), ('1-2k', 1e3, 2e3), ('2-4k', 2e3, 4e3), ('4-8k', 4e3, 8e3), ('8k+', 8e3, 24e3)]
def measure(x):
    m = x.mean(1) if x.ndim == 2 else x; n = min(4096, len(m)); f, t, Zz = stft(m, SR, nperseg=n); P = (abs(Zz)**2).mean(1); P = P/(P.sum()+1e-20); c = np.cumsum(P)
    o = dict(dur=round(len(x)/SR, 2), lufs=round(float(lufs(x)), 1), mom_max=round(float(loud(x).max()), 1), tp=round(float(truepeak(x)), 1), rms=round(float(20*np.log10(m.std()+1e-9)), 1), phone=round(float(20*np.log10(bp(m, 300, 9000).std()+1e-9)), 1))
    o.update(median_hz=int(f[np.searchsorted(c, .5)]), top_bin=round(float(P.max()), 3), bands={k: round(100*float(P[(f >= a) & (f < b)].sum()), 1) for k, a, b in BANDS})
    if x.ndim == 2: o['side_mid'] = round(float(20*np.log10((x[:, 0]-x[:, 1]).std()/((x[:, 0]+x[:, 1]).std()+1e-9)+1e-9)), 1)
    return o
# ------------------------------------------------------------------ rooms (convolution reverb, synthetic stereo impulse responses)
ROOMS = dict(room=(.38, .004, 5200, .9, 9), tile=(.75, .006, 7000, .8, 12), hall=(2.3, .022, 4200, .5, 8), plate=(1.5, .006, 6500, .2, 0), corridor=(1.7, .010, 4800, 1., 16), street=(.9, .030, 3600, 1., 7), car=(.10, .002, 4200, 1.2, 5), far=(1.9, .05, 1900, .6, 6))
@functools.lru_cache(32)
def _ir(kind):
    rt, pre, hf, er, ne = ROOMS[kind]; r = _rng('ir', kind); n = int((rt*1.15+pre)*SR); t = np.arange(n)/SR; o = np.zeros((n, 2))
    for c in range(2):
        for lo, hi, k in ((60, 400, 1.05), (400, 1600, 1.), (1600, 5000, .72), (5000, 15000, .42)):
            o[:, c] += bp(r.standard_normal(n), lo, hi, 1)*10**(-3*t/(rt*k))*(.6 if lo > 4000 else 1)
    o *= (1-np.exp(-t/.012))[:, None]; o = lp(o, hf, 1); o /= np.sqrt((o**2).sum(0).mean())
    p = int(pre*SR); o = np.r_[np.zeros((p, 2)), o[:n-p]]
    for i in range(ne):
        k = int((pre*.5+(.07 if kind == 'street' else .03)*r.random()+(.004 if kind == 'car' else .008)*i)*SR)
        if k < n: o[k, r.integers(2)] += er*.35*(1-i/(ne+4))*r.choice([-1, 1])
    return hp(o, 90)
def verb(x, kind='room', wet=.25, tail=True):
    x = pan(x) if x.ndim == 1 else x; h = _ir(kind); y = np.c_[fftconvolve(x[:, 0], h[:, 0]), fftconvolve(x[:, 1], h[:, 1])]*wet; y[:len(x)] += x; return y if tail else y[:len(x)]
# ------------------------------------------------------------------ recordings (CC0) + sampler
@functools.lru_cache(400)
def samp(name):
    p = os.path.join(SDIR, name+'.flac')
    if not os.path.exists(p): return None
    return sf.read(p)[0]
@functools.lru_cache(64)
def names(prefix): return tuple(sorted(os.path.relpath(p, SDIR)[:-5].replace(os.sep, '/') for p in glob.glob(os.path.join(SDIR, prefix+'*.flac'))))
def pick(r, prefix):
    n = names(prefix); return samp(n[r.integers(len(n))]) if n else None
def rate(x, k):                                     # varispeed (k>1 = higher + shorter)
    if abs(k-1) < 1e-4: return x
    return np.interp(np.arange(0, len(x)-1, k), np.arange(len(x)), x)
TUNE = {'strings': {83: -17}, 'grand-piano': {22: -20, 26: -13, 30: -14, 42: -11, 102: 10}, 'upright-bass': {28: -16, 45: -25, 56: -29, 59: -14}, 'violin': {67: 14, 84: -19, 88: 16, 91: -18}, 'french-horn': {33: -12}}
def _zone(inst, m):
    ks = [int(n.split('/')[-1]) for n in names(inst+'/')]
    if not ks: return None, 0
    k = min(ks, key=lambda a: (abs(a-m), a)); return samp(f'{inst}/{k}'), m-k-TUNE.get(inst, {}).get(k, 0)/100
@functools.lru_cache(256)
def _steady(inst, key, secs):                       # endless sustain: real attack + jittered cross-faded loop grains
    x = samp(f'{inst}/{key}'); r = _rng('steady', inst, key); n = int(secs*SR); a = int(.30*SR); e = int(min(len(x)/SR*.68, 2.1)*SR); g = int(.55*SR); xf = int(.30*SR)
    env = np.sqrt(np.maximum(lp(x**2, 3, 1), 1e-9)); ref = np.sqrt(np.mean(x[a:e]**2)); y = x.copy(); y[a:] *= np.clip(ref/env[a:], .5, 3); o = np.zeros(n+e+g+SR); o[:e] = y[:e]; o[e-xf:e] *= np.cos(np.linspace(0, np.pi/2, xf)); p = e-xf
    while p < n:
        L = int((.9+.5*r.random())*SR); s = a+int(r.random()*max(1, e-a-L)); q = y[s:s+min(L, e-s)].copy(); L = len(q); f = min(xf, L//2-1); q[:f] *= np.sin(np.linspace(0, np.pi/2, f)); q[-f:] *= np.cos(np.linspace(0, np.pi/2, f)); o[p:p+L] += q; p += L-f
    return o[:n]
def _osc_sus(m, d, kind):                           # fallback sustain (no samples)
    f = 440*2**((m-69)/12); t = T(d); r = _rng('osc', m, kind); v = 1+.003*np.sin(2*np.pi*5.1*t+r.random()*6)*np.clip(t*2, 0, 1); ph = 2*np.pi*np.cumsum(f*v)/SR; K = 4 if kind == 'flute' else 14
    x = sum(np.sin(k*ph+r.random()*6)/k**(2.1 if kind == 'flute' else 1.25) for k in range(1, K) if k*f < 9000); return x*.3+(.02*bp(noise(r, len(t)), 900, 5000) if kind == 'flute' else 0)
def sus(inst, m, d, att=.12, rel=.35, vib=0., seed=0):   # one sustained note (mono)
    r = _rng('sus', inst, m, seed); n = int((d+rel)*SR); ks = [int(a.split('/')[-1]) for a in names(inst+'/')]
    if ks:
        k = min(ks, key=lambda a: abs(a-m)); ra = 2**((m-k-TUNE.get(inst, {}).get(k, 0)/100)/12); t = np.arange(n)/SR; q = ra*2**((vib*np.sin(2*np.pi*(5.2+.5*r.random())*t+6*r.random())*np.clip(t*1.6-.3, 0, 1)+5*wander(r, n, 1.5, -1, 1))/1200)
        pos = np.cumsum(q)+int(.02*SR*r.random()); secs = float(np.ceil(pos[-1]/SR/4)*4+1); b = _steady(inst, k, secs); x = np.interp(pos, np.arange(len(b)), b)
    else: x = _osc_sus(m, d+rel, inst)[:n]
    return fade(x, att, rel)
def struck(inst, m, d=3., rel=.25, v=.8):           # piano / pizz bass note
    x, k = _zone(inst, m)
    if x is None:
        t = T(d); f = 440*2**((m-69)/12); return fade(sum(np.sin(2*np.pi*f*j*np.sqrt(1+4e-4*j*j)*t)*np.exp(-t*(.9+.5*j))/j**1.3 for j in range(1, 9))*.4, .003, rel)
    x = rate(x, 2**(k/12))[:int(round(d*SR))]; return lp(fade(x, .001, rel), 1400+7500*v**1.5, 1)*v
def lead(inst, notes, glide=.07, breath=.0, vib=18, seed=0, tail=.5):
    """legato solo line read from ONE continuous sustain with a moving read speed -> true slides (meend), delayed vibrato, bow/breath dips.
    notes = [(t, dur, midi, vel, ornament)] ornament: '' | 'm' long slide in | 'k' kan (grace from above) | 'g' gamak shake"""
    notes = sorted(notes); E = max(a+b for a, b, *_ in notes)+tail; n = int(E*SR); t = np.arange(n)/SR; r = _rng('lead', inst, seed, len(notes)); pit = np.zeros(n); amp = np.zeros(n); prev = None; chiff = np.zeros(n)
    for (a, d, m, v, *o) in notes:
        o = o[0] if o else ''; i, j = int(a*SR), min(n, int((a+d)*SR)); pit[i:] = m; joined = prev is not None and a-prev[0] < .06
        if joined:
            g = int((.20 if o == 'm' else glide)*SR); u = np.linspace(0, 1, g); u = u*u*(3-2*u); i0 = max(0, i-g//3); L = min(g, n-i0); pit[i0:i0+L] = prev[1]+(m-prev[1])*u[:L]
        elif o == 'm': g = int(.16*SR); L = min(g, n-i); pit[i:i+L] = m-2*(1-np.linspace(0, 1, g)[:L])**2
        if o == 'k': g = int(.055*SR); pit[i:i+g] += 2*(1-np.linspace(0, 1, g)[:len(pit[i:i+g])])
        k = t[i:j]-a
        if o == 'g' and len(k): pit[i:j] += .55*np.sin(2*np.pi*5.6*k)*np.clip(k*3, 0, 1)*np.clip((d-k)*4, 0, 1)
        pit[i:j] += vib/100*np.sin(2*np.pi*(4.9+.4*np.sin(a))*k)*np.clip((k-.30)*2.2, 0, 1); e = (1-np.exp(-k/(.035 if joined else .07)))*(1-.18*np.clip(k/max(d, .1), 0, 1))*v
        if joined: e *= 1-.35*np.exp(-k/.03)
        amp[i:j] = e; q = int(.07*SR); z = chiff[i:i+q]; z += v*np.exp(-np.arange(len(z))/SR/.02)*(.5 if joined else 1); prev = (a+d, m)
    amp = lp(np.maximum(amp, 0), 14, 1); base = int(round(np.median([x[2] for x in notes]))); ks = [int(a.split('/')[-1]) for a in names(inst+'/')]
    if ks:
        k = min(ks, key=lambda a: abs(a-base)); q = 2**((pit-k-TUNE.get(inst, {}).get(k, 0)/100)/12); q[pit == 0] = 1; pos = np.cumsum(q)+.25*SR; b = _steady(inst, k, float(np.ceil(pos[-1]/SR/4)*4+1)); x = np.interp(pos, np.arange(len(b)), b)
    else:
        f = 440*2**((np.where(pit == 0, base, pit)-69)/12); ph = 2*np.pi*np.cumsum(f)/SR; x = sum(np.sin(h*ph)/h**(2.2 if inst == 'flute' else 1.3) for h in range(1, 5 if inst == 'flute' else 12))*.35
    x = x*amp
    if breath: w = noise(r, n); x = x+breath*(bp(w, 900, 6500, 1)*amp*.10+bp(w, 1800, 7000, 1)*chiff*.35)
    return x
# ------------------------------------------------------------------ plucked / struck strings by modal synthesis (stiff string, strike-point comb, two detuned strings)
@functools.lru_cache(512)
def santoor(m, v=.8, d=2.2, seed=0):
    f = 440*2**((m-69)/12); t = T(d); r = _rng('san', m, seed); x = np.zeros(len(t)); N = min(22, int(11000/f))
    for s in range(3):
        fs = f*2**((s-1)*3.2*(.7+.6*r.random())/1200)
        for k in range(1, N+1):
            fk = fs*k*np.sqrt(1+2.2e-4*k*k); a = abs(np.sin(np.pi*k*.11))*np.exp(-k*(.23-.10*v))/k**.35; x += a*np.sin(2*np.pi*fk*t+r.random()*.6)*(.72*np.exp(-t*(2.2+.55*k+f/400))+.28*np.exp(-t*(.9+.28*k)))
    n = int(.03*SR); kn = bp(r.standard_normal(n), 900, 5200)*np.exp(-np.arange(n)/SR/.004); x[:n] += kn*.8*v; x = res(x, 310, 1.2)*.35+res(x, 720, 1.)*.25+x; return fade(nrm(x, .5)*v, .0006, .25)
@functools.lru_cache(64)
def tanpura_str(m, d=4.5, seed=0):                  # jivari buzz: partials bloom one after another
    f = 440*2**((m-69)/12); t = T(d); r = _rng('tan', m, seed); x = np.zeros(len(t))
    for k in range(1, int(min(34, 7000/f))+1):
        pk = .03+.055*k**.85; e = (1-np.exp(-t/(.006+pk*.35)))*np.exp(-t*(.55+.045*k)); x += e*np.sin(2*np.pi*f*k*(1+3e-5*k*k)*t+r.random()*6)*k**-.45*(1+.9*np.exp(-((k-9)/5)**2))
    return fade(nrm(x, .5), .002, 1.2)
def tanpura(d, sa=50, beat=.95, seed=0):
    o = Z(d+5); k = 0; t = 0.
    while t < d: add(o, pan(tanpura_str([sa-5, sa, sa, sa-12][k % 4], 4.5, k % 8), [-.35, .15, .3, -.1][k % 4]), t, [.8, .7, .7, 1.][k % 4]); t += beat*(1.25 if k % 4 == 3 else 1); k += 1
    return fade(o[:int(round(d*SR))], .8, .8)
# ------------------------------------------------------------------ drums (real frame drum / darbuka / cajon, layered + tuned down)
def _drum(name, k, d): x = samp('percussion/'+str(name)); return None if x is None else fade(rate(x, k)[:int(round(d*SR))], .0005, min(.15, d/3))
@functools.lru_cache(64)
def taiko(v=1., seed=0):
    r = _rng('tk', seed); t = T(1.5); x = .85*np.sin(2*np.pi*(62*t+26*(1-np.exp(-t*24))/24))*np.exp(-t*4.2)+.35*np.sin(2*np.pi*(118*t+30*(1-np.exp(-t*30))/30))*np.exp(-t*7)+.5*bp(noise(r, len(t)), 180, 1800)*np.exp(-t*42)
    for nm, k, g in ((41, .72*(1+.02*r.random()), .8), (45, .6, .45), (38, .7, .35*v)):
        s = _drum(nm, k, 1.4)
        if s is not None: n = min(len(s), len(x)); x[:n] += s[:n]*g
    return nrm(sat(x, 1.1+.8*v), .9)*v
@functools.lru_cache(256)
def dhol(stroke, v=.8, seed=0):                     # 'dha' bass+treble, 'ge' bass glide, 'na' rim, 'ti' light, 'ka' dead
    r = _rng('dh', stroke, seed); d = .6; t = T(d); x = np.zeros(len(t)); j = 1+.015*(r.random()-.5)
    if stroke in ('dha', 'ge'): x += .8*np.sin(2*np.pi*np.cumsum(88+34*(1-np.exp(-t*9))+30*np.exp(-t*60))/SR)*np.exp(-t*8.5)
    L = dict(dha=((48, .82, .8), (50, .95, .7)), ge=((48, .75, .9),), na=((50, 1.0, 1.), (66, 1.1, .3)), ti=((51, 1.05, .8),), ka=((51, .85, .7), (47, 1.0, .3)))[stroke]
    for nm, k, g in L:
        s = _drum(nm, k*j, d)
        if s is None: s = bp(noise(r, len(t)), 500, 3500)*np.exp(-t*45)+.6*np.sin(2*np.pi*(190 if nm == 48 else 410)*t)*np.exp(-t*22)
        n = min(len(s), len(x)); x[:n] += s[:n]*g
    return nrm(sat(x, 1.2), .8)*v
def perc(nm, v=.5, k=1., d=1.): s = _drum(nm, k, d); return np.zeros(10) if s is None else s*v
# ================================================================== SOUND EFFECTS
SFX = {}; AMB = {}; CUES = {}
def reg(name, dur, lv, tab=SFX):                    # dur = default seconds, lv = loudest 200 ms in LUFS at gain 0
    def w(f): tab[name] = (f, dur, lv); return f
    return w
PHONE = dict(crash=.55, door_burst=.48, thud=.30, car_door=.38, boom=.26, sub_drop=.14, heartbeat=.20, steps=.55, run=.50, grab=.60, engine=.50, passby=.55, box_fall=.50)   # share of energy that must sit above 250 Hz (phones play nothing below ~200)
def phone_balance(x, r):
    h = hp(x, 250, 3); l = x-h; a, b = (h**2).sum(), (l**2).sum()
    if a/(a+b+1e-12) >= r: return x
    k = hp(sat(l/(np.abs(l).max()+1e-9), 3.5), 250, 2)*np.abs(l).max(); h = h+k*min(.8, .9*(1-a/(a+b)/r)); a = (h**2).sum(); g = np.sqrt(r/(1-r)*b/(a+1e-12)); return l+h*min(g, 8.)
def sfx(name, d=None, seed=0, **kw):
    f, dd, lv = SFX[name]; x = f(_rng(name, seed), float(d or dd), **kw); x = pan(x) if x.ndim == 1 else x; x = hp(x, 32)
    if name in PHONE: x = phone_balance(x, PHONE[name])
    x = level(x, lv); pk = np.abs(x).max(); return limiter(x, -.5) if pk > .9 else x
def passby(x, v=14., dist=3.5, at=.5, lr=1, air=1.):        # moving source: real doppler by variable delay, 1/r gain, pan, air absorption
    n = len(x); t = np.arange(n)/SR; tc = at*n/SR; X = v*(t-tc); rr = np.sqrt(X**2+dist**2); dl = (rr-dist)/343; y = np.interp(np.clip(t-dl, 0, None)*SR, np.arange(n), x); g = (dist/rr)**1.15
    far = np.clip((rr-dist)/45, 0, 1)*air; y = y*(1-far)+lp(y, 1300, 1)*far; return pan(y*g, lr*np.clip(X/(dist*2.5), -1, 1)*.9)
def _motor(r, rpm, load, cyl=4, rough=.12):         # firing-pulse engine: uneven cylinders, cycle jitter, exhaust + block resonances, gas noise gated by pulses
    n = len(rpm); f = rpm/60*cyl/2; ph = np.cumsum(f*(1+rough*.12*wander(r, n, 30, -1, 1)))/SR; k = ph.astype(int); u = ph-k; cy = 1+rough*1.6*(r.random(cyl)-.5); jit = 1+rough*(r.random(k[-1]+2)-.5)*1.5; a = cy[k % cyl]*jit[k]
    dt = u/np.maximum(f, 1); p = a*np.exp(-dt/.0035)*(1-np.exp(-dt/.0003)); nz = noise(r, n, -1.5)*a*np.exp(-dt/.006)
    ex = p-np.convolve(p, np.ones(64)/64, 'same')*.6; ex = ex-ex.mean(); x = 1.1*res(ex, 92, 1.3)+1.*res(ex, 185, 1.6)+.9*res(ex, 340, 1.8)+.55*res(ex, 620, 1.5)+.35*res(ex, 1250, 1.2)+.16*bp(ex, 1800, 5200)
    x = x/(x.std()+1e-9)*.35; x = sat(x+load*.10*bp(nz, 250, 3800), 1.2+1.3*np.mean(load)); return x*(.45+.55*load)
def _rpm(d, mode, r):
    n = int(round(d*SR)); t = np.arange(n)/SR
    if mode in ('accel', 'gears'):
        rpm = np.zeros(n); load = np.ones(n); a = 0.; g = 0; base = 1900.
        while a < d:
            L = [1.15, 1.5, 2.0, 2.8][min(g, 3)]; i, j = int(a*SR), min(n, int((a+L)*SR)); u = (t[i:j]-a)/L; rpm[i:j] = base+(4700-base)*(1-(1-u)**1.5); s = min(n, j+int(.16*SR)); nb = 2700.+150*g
            if s > j: w = np.linspace(0, 1, int(.16*SR))[:s-j]; rpm[j:s] = 4700+(nb-4700)*w; load[j:s] = .15
            a += L+.16; base = nb; g += 1
        load = lp(load, 9, 1)
    elif mode == 'idle': rpm = 820+45*wander(r, n, 2.5, -1, 1); load = np.full(n, .25)
    elif mode == 'start': rpm = np.interp(t, [0, .5, .62, .85, 1.4, d+2], [230, 250, 900, 1900, 1000, 840]); load = np.interp(t, [0, .5, .6, .9, 1.5, d+2], [.1, .1, 1, .8, .3, .25])
    elif mode == 'stop': rpm = np.interp(t, [0, d*.75, d], [3300, 1100, 820]); load = np.interp(t, [0, .1, d], [.8, .12, .2])
    else: rpm = 2900+220*wander(r, n, .7, -1, 1); load = np.full(n, .6)
    return rpm, load
@reg('engine', 4, -19)
def _engine(r, d, mode='accel', inside=False, near=0.):     # mode idle|start|accel|cruise|stop ; inside=True for cabin shots
    rpm, load = _rpm(d, mode, r); x = _motor(r, rpm, load); n = len(x); sp = np.clip((rpm-900)/4000, 0, 1); road = bp(noise(r, n, -3), 90, 1400, 1)*.16*sp; y = np.c_[x+road, x+bp(noise(r, n, -3), 90, 1400, 1)*.16*sp]
    if inside:
        y = lp(y, 1500, 1)*.9+np.c_[bp(noise(r, n, -4), 70, 420, 1), bp(noise(r, n, -4), 70, 420, 1)]*.20+np.c_[bp(noise(r, n), 500, 2600, 1), bp(noise(r, n), 500, 2600, 1)]*.030*wander(r, n, 1.2, .5, 1)[:, None]; y = verb(y, 'car', .5, False)
    else: y = verb(y, 'street', .12, False)
    return fade(y, .06, .15)
@reg('passby', 3.2, -17)
def _passby(r, d, kind='car', speed=17., lr=1, horn=False):
    n = int(round(d*SR))
    if kind == 'scooter': x = _motor(r, np.full(n, 4700.)+300*wander(r, n, .8, -1, 1), np.full(n, .7), 2, .3); x = hp(x, 130)+.3*bp(x, 900, 3000)
    elif kind == 'auto': x = _motor(r, np.full(n, 2500.)+200*wander(r, n, .6, -1, 1), np.full(n, .8), 2, .55); x = res(x, 420, 1.3)*1.4+x*.6
    elif kind == 'truck': x = _motor(r, np.full(n, 1500.)+80*wander(r, n, .6, -1, 1), np.full(n, .9), 6, .25)+.25*bp(noise(r, n, -3), 80, 900, 1)
    else: x = _motor(r, np.full(n, 3300.)+150*wander(r, n, .6, -1, 1), np.full(n, .7))+.45*bp(noise(r, n, -2), 250, 3200, 1)
    if horn: add2 = _horn_raw(r, 1.1, 'car'); i = int(n*.22); x[i:i+len(add2)] += add2[:max(0, n-i)]*.9
    return fade(verb(passby(x, speed, 3.2, .5, lr), 'street', .18, False), .15, .25)
def _horn_raw(r, d, kind):
    t = T(d); F = dict(car=(412, 517), scooter=(610,), auto=(345,), truck=(233, 277, 349))[kind]; x = np.zeros(len(t))
    for f in F:
        v = 1+.004*wander(r, len(t), 9, -1, 1)-.05*np.exp(-t/.02); ph = np.cumsum(f*v)/SR; x += sum(np.sin(2*np.pi*k*ph+k)*[1, .9, .8, .5, .45, .3, .22, .15, .1, .07][k-1] for k in range(1, 11) if k*f < 9000)
    x = sat(x/len(F)*.5, 1.6); x = res(x, 1100, .9)*.7+res(x, 2400, 1.2)*.6+x*.35; x += .015*bp(noise(r, len(t)), 800, 5000); return fade(x, .012, .05)*.5
@reg('horn', .55, -19)
def _horn(r, d, kind='car', double=False):
    x = _horn_raw(r, d, kind)
    if double: x = np.r_[x[:int(.16*SR)]*np.r_[np.ones(int(.14*SR)), np.linspace(1, 0, int(.16*SR)-int(.14*SR))], np.zeros(int(.07*SR)), x]
    return verb(x, 'street', .35)
@reg('pressure_horn', 1.6, -20)
def _ph(r, d): o = Z(d); [add(o, fade(sat(sum(np.sin(2*np.pi*f*k*T(.19)+k)/k**.8 for k in range(1, 8)), 1.5), .01, .03), i*.2, .5) for i, f in enumerate([587, 740, 880, 740, 587, 740, 880, 1175][:int(d/.2)])]; return verb(bp(o, 400, 5000), 'street', .5)
@reg('screech', 1.4, -15)
def _screech(r, d, lr=0.):                          # tyre stick-slip: recorded skid (CC0) over a low rubber scrape, pitch falls as the car slows
    n = int(round(d*SR)); o = np.zeros((n, 2)); u = np.linspace(0, 1, n); s = pick(r, 'fsd50k/tire_skid-4')
    for c, off in ((0, .0), (1, .035)):
        x = np.zeros(n)
        if s is not None:
            a = int((.3+off)*SR); b = np.interp(a+np.cumsum(1.18-.30*u)*min(1, (len(s)-a-10)/(1.2*n)), np.arange(len(s)), s); x += b
            q = samp('fsd50k/tire_skid-2'); k = min(n, len(q)); x[:k] += q[:k]*.9
        for f0, g in ((1050, .10), (1420, .07), (2150, .035)):
            f = f0*(1.06-.22*u)*(1+.018*wander(r, n, 55, -1, 1)+.02*wander(r, n, 6, -1, 1)); x += g*sweep(f)*wander(r, n, 28, .2, 1)*(1 if s is not None else 4)
        o[:, c] = x+.13*bp(noise(r, n, -2), 260, 1500, 1)*(1-.4*u)
    return verb(fade(sat(nrm(o), 1.1), .03, .09), 'street', .22)
def _ping(r, f, d, q=1.): t = T(d); return sum(np.sin(2*np.pi*f*m*t+r.random()*6)*g*np.exp(-t*(7+f*m/260)*q) for m, g in ((1, 1), (1.72, .6), (2.63, .45), (3.9, .25)) if f*m < 15000)
def _glass(r, d, n=46, big=1.):                     # break transient + shower of shards that lands late and sparse
    o = Z(d); w = noise(r, int(.16*SR)); add(o, hp(w, 2400)*np.exp(-T(.16)*26)*.5)
    for i in range(3):
        s = pick(r, 'impact/glass-heavy' if i else 'impact/glass-medium')
        if s is not None: add(o, pan(rate(s, 1.15+.4*r.random()), r.uniform(-.6, .6)), .012*i, .55*big)
    for i in range(n):
        a = min(d-.1, r.exponential(.24)+(.02 if i % 3 else .28)); f = 1900*2**(r.random()*2.1); add(o, pan(_ping(r, f, .16)*np.r_[r.standard_normal(40)*0+1, np.ones(int(.16*SR)-40)], r.uniform(-.9, .9)), a, .085*(.3+r.random())*np.exp(-a*1.1))
        if i % 5 == 0:
            s = pick(r, 'impact/glass-light')
            if s is not None: add(o, pan(rate(s, 1.1+.7*r.random()), r.uniform(-.9, .9)), a, .30*np.exp(-a*1.2))
    return o
@reg('glass', 1.3, -19)
def _g(r, d): return verb(_glass(r, d), 'street', .15)
@reg('crash', 2.6, -8.5)
def _crash(r, d, body=True, glass=1., metal=1.):    # car hit: crack -> body thud -> crumpling metal -> glass -> boom -> debris
    o = Z(d); t = T(1.5); th = np.sin(2*np.pi*(74*t+62*(1-np.exp(-t*30))/30))*np.exp(-t*8); bm = np.sin(2*np.pi*(47*t+22*(1-np.exp(-t*12))/12))*np.exp(-t*4.2)
    add(o, fade(sat(th*1.4+bm*.9, 2.6), .0003, .6), 0, .62); add(o, bp(noise(r, int(.25*SR), -1), 130, 900)*np.exp(-T(.25)*19), 0, .55); add(o, noise(r, int(.03*SR))*np.exp(-T(.03)*190), 0, .55)
    for i in range(3 if body else 2):
        s = pick(r, 'impact/punch-heavy' if body else 'impact/wood-heavy')
        if s is not None: add(o, pan(rate(s, .62+.1*i), (-.3, .3, 0)[i]), .004*i, .75)
    if metal:
        for i in range(9):                          # crumple = many real metal hits packed in 180 ms, slowed down
            s = pick(r, ('impact/plate-heavy', 'impact/metal-heavy', 'impact/tin-medium')[i % 3]); a = .002+.19*r.random()**1.6
            if s is not None: s = rate(s, .6+.55*r.random()); add(o, pan(s+2.6*hp(s, 1100), r.uniform(-.7, .7)), a, metal*.45*np.exp(-a*4))
        m = int(.42*SR); k = bp(noise(r, m, -1), 500, 4200)*(r.random(m) > .0).astype(float)*wander(r, m, 120, 0, 1)**3*np.exp(-T(.42)*8); add(o, pan(k*2.6, -.15), .01, metal)
    if glass: add(o, _glass(r, min(d, 1.6), 40), .035, 1.5*glass)
    for a in (.62, .81, .93, 1.25):                 # bumper piece + hub cap settle
        s = pick(r, 'impact/plate-medium' if a < 1 else 'impact/tin-medium')
        if s is not None and a < d-.2: add(o, pan(rate(s, .8+.3*r.random()), r.uniform(-.8, .8)), a, .16)
    o = sat(nrm(o, 1.), 2.1); return fade(verb(o, 'street', .30)[:int((d+.6)*SR)], .0005, .5)
@reg('thud', .7, -14)
def _thud(r, d, k=1.):                              # body / heavy thing lands
    t = T(d); x = np.sin(2*np.pi*(62*t+40*(1-np.exp(-t*35))/35))*np.exp(-t*11)+.5*lp(noise(r, len(t)), 700)*np.exp(-t*26); o = pan(sat(x, 1.8))*.6
    for n, g, a in (('impact/soft-heavy', .8, 0), ('impact/punch-heavy', .5, .01), ('foley/cloth', .5, .05)):
        s = pick(r, n)
        if s is not None: add(o, rate(s, .72*k), a, g)
    return verb(o, 'street', .12)
@reg('box_fall', .9, -20)
def _box(r, d):                                     # cake box drops and slides on the road
    o = Z(d); [add(o, pan(rate(s, .9), p), a, g) for a, g, p, s in ((0, 1., 0, pick(r, 'impact/soft-heavy')), (.17, .5, .2, pick(r, 'impact/wood-medium')), (.27, .25, .3, pick(r, 'impact/soft-heavy'))) if s is not None]
    k = int(.35*SR); add(o, pan(bp(noise(r, k), 500, 4200, 1)*np.sin(np.linspace(0, np.pi, k))**1.5*wander(r, k, 40, .3, 1)*.16, .35), .2); return verb(o, 'street', .15)
@reg('heartbeat', 3., -17)
def _heart(r, d, bpm=92, to=None):                  # lub-dub with 110-250 Hz overtones so a phone speaker plays it
    o = Z(d+.5); t = T(.34); a = 0.; 
    while a < d:
        b = bpm+((to or bpm)-bpm)*a/d
        for dl, f, g in ((0, 54, 1.), (.145+8/b, 66, .68)):
            x = np.sin(2*np.pi*(f*t+30*(1-np.exp(-t*28))/28))*np.exp(-t*15); x = sat(x*(1-np.exp(-t/.004)), 3.2)+.55*lp(noise(r, len(t)), 320)*np.exp(-t*32)*.5; x = x+.9*bp(x, 110, 380, 1); add(o, x, a+dl+.006*r.random(), g*(.93+.1*r.random()))
        a += 60/b
    return fade(verb(lp(o, 900, 1), 'room', .10, False)[:int(round(d*SR))], .004, .12)
@reg('riser', 1.6, -17)
def _riser(r, d, dark=False):                       # ends on a dead stop: put it so that riser end == hit
    n = int(round(d*SR)); u = np.linspace(0, 1, n); o = np.zeros((n, 2)); ctr = 280*(5200/280)**(u**1.4)
    for c in range(2):
        w = noise(r, n, -1.5); acc = 0
        for k in range(10): f0 = 280*(5200/280)**((k+.5)/10); acc = acc+bp(w, f0*.72, f0*1.4, 1)*np.exp(-(np.log2(ctr/f0)/.55)**2)
        o[:, c] = acc*.5
        for m in (50, 57, 62, 63, 69):              # bowed cluster sliding up
            f = 440*2**((m-69+ (12*u**2.2)+.15*c+.1*wander(r, n, 5, -1, 1))/12); ph = np.cumsum(f)/SR; o[:, c] += .05*lp(2*(ph % 1)-1, 2600, 1)
    o *= ((.03+u**2.3)*(1-.35*u*(.5+.5*np.sin(2*np.pi*np.cumsum(5+13*u**2)/SR))))[:, None]; return fade(o, .05, .012)
@reg('sub_drop', 1.8, -15)
def _sub(r, d): t = T(d); f = 31+66*np.exp(-t*2.3); x = sweep(f)*np.exp(-t*1.9/d*1.4); return np.c_[sat(x, 2.4), sat(x, 2.4)]*.8+.12*lp(pan(noise(r, len(t))), 500)*np.exp(-t*9)[:, None]
@reg('boom', 2.2, -13)
def _boom(r, d): o = Z(d+1); add(o, taiko(1., 3)); add(o, taiko(.9, 4), .012, .8); add(o, _sub(r, d), 0, .6); return fade(verb(o, 'hall', .5)[:int((d+.8)*SR)], .001, .6)
@reg('drone', 6., -25)
def _drone(r, d, root=38):                          # slow tension bed: low celli, bowed metal, breathing
    n = int(round(d*SR)); o = Z(d)
    for i, (m, g) in enumerate(((root, 1.), (root+7, .45), (root+12, .5), (root+13, .28), (root+24, .10))): add(o, pan(dry5(sus('cello' if m >= 36 else 'strings', m, d, min(1.2, d/3), min(1.2, d/3), 0, i), m)[:n]*wander(r, n, .35, .45, 1), (-.5, .5, -.2, .6, 0)[i]), 0, g)
    for c in range(2): o[:, c] += .06*res(noise(r, n, -3), 233, 30)*wander(r, n, .5)+.05*res(noise(r, n, -3), 622, 45)*wander(r, n, .4)+.05*bp(noise(r, n, -4), 90, 500, 1)
    return fade(verb(o, 'hall', .4, False), min(.8, d/4), min(.8, d/4))
@reg('ears', 2.5, -27)
def _ears(r, d): n = int(round(d*SR)); t = np.arange(n)/SR; e = np.exp(-t*2.2/d); return np.c_[[res(noise(r, n), f, 60)*e for f in (3150, 3320)]].T*2+lp(pan(noise(r, n, -4)), 300)*.05    # after-crash ringing, noise band not a sine
STEP = dict(road=('footsteps/concrete', 1.0, 'street', .10), tile=('footsteps/concrete', 1.22, 'tile', .22), wood=('footsteps/wood', 1., 'room', .2), soft=('footsteps/carpet', 1., 'room', .12))
def _step(r, surf, v=1., run=False):
    pre, k, rm, w = STEP[surf]; s = pick(r, pre); t = T(.20); o = .30*np.sin(2*np.pi*(95*t+20*(1-np.exp(-t*50))/50))*np.exp(-t*38)*(1.6 if run else 1)
    if s is not None: s = rate(s, k*(.93+.14*r.random())); o = np.r_[o, np.zeros(max(0, len(s)-len(o)))]; o[:len(s)] += s*.7+2.2*hp(s, 1100)
    else: o += bp(noise(r, len(t)), 400, 3800)*np.exp(-t*60)*.4
    g = int(.07*SR); e = bp(r.standard_normal(g), 1400, 7000)*np.sin(np.linspace(0, np.pi, g))**2; i = int((.018+.03*r.random())*SR); o = np.r_[o, np.zeros(max(0, i+g-len(o)))]; o[i:i+g] += e*(.09 if surf == 'road' else .03)*(.5+r.random())   # grit
    if surf == 'tile': q = int(.05*SR); o[:q] += _ping(r, 1750+300*r.random(), .05, 6)*.16
    return o*v
@reg('steps', 2., -23)
def _steps(r, d, surf='road', every=.52, run=False, lr=(-.15, .15), swell=0.):
    every = .285 if run and every == .52 else every; o = Z(d+.5); a = .0; i = 0
    while a < d: q = a/d; add(o, pan(_step(r, surf, (1.15 if run else 1)*(.8+.3*r.random())*(.92 if i % 2 else 1)*(1+swell*(q-.5)*1.6), run), lr[0]+(lr[1]-lr[0])*q+(.08 if i % 2 else -.08)), a); a += every*(.95+.1*r.random()); i += 1
    rm, w = STEP[surf][2:]; return fade(verb(o, rm, w, False), .0005, .1)
@reg('run', 1.6, -20)
def _run(r, d, surf='road', **k):
    o = _steps(r, d, surf, .285, True, **k); n = len(o); t = np.arange(n)/SR; cl = bp(pan(noise(r, n)), 900, 4500, 1)*(np.clip(np.sin(2*np.pi*t/.57), 0, 1)**3*.018)[:, None]; return o+cl
@reg('cloth', .5, -26)
def _cloth(r, d, k=1.):
    o = Z(d+.2); n = int(round(d*SR)); add(o, pan(bp(noise(r, n), 350, 5200, 1)*np.sin(np.pi*np.linspace(0, 1, n))**2*wander(r, n, 26, .15, 1)*.16)); s = pick(r, 'foley/cloth'); 
    if s is not None: add(o, pan(rate(s, .9*k), -.1), .02, .8)
    return verb(o, 'room', .08)
@reg('grab', .45, -19)
def _grab(r, d):                                    # hand closes on an arm / collar: smack + cloth twist
    o = Z(d+.2); 
    for n, k, a, g in (('impact/soft-heavy', 1.35, 0, .7), ('impact/punch-heavy', 1.5, .004, .35), ('foley/cloth', 1.1, .015, .9), ('foley/handle-small', 1., .09, .35)):
        s = pick(r, n)
        if s is not None: add(o, rate(s, k), a, g)
    t = T(.06); add(o, bp(noise(r, len(t)), 700, 3200)*np.exp(-t*75)*.35); return verb(o, 'room', .10)
@reg('wipe', 1.2, -25)
def _wipe(r, d):                                    # wet cloth on car paint
    o = Z(d); a = 0.; i = 0
    while a < d-.2: L = .30+.06*r.random(); n = int(L*SR); w = noise(r, n); e = np.sin(np.pi*np.linspace(0, 1, n))**.8; x = bp(w, 500, 3600, 1)*e*.3+.10*sweep((720+(260 if i % 2 else -180)*np.linspace(0, 1, n))*(1+.02*wander(r, n, 60, -1, 1)))*e*wander(r, n, 45)**2; add(o, pan(x, (-.3, .3)[i % 2]), a); a += L*1.05; i += 1
    return verb(o, 'street', .08, False)
@reg('door_burst', 1.3, -13)
def _burst(r, d):                                   # shoulder on door: latch snaps, door flies, hits the wall, rattles
    o = Z(d); t = T(.35); add(o, sat(np.sin(2*np.pi*(82*t+50*(1-np.exp(-t*35))/35))*np.exp(-t*13), 2.), 0, .5)
    for n, k, a, g, p in (('impact/wood-heavy', .62, 0, 1., 0), ('doors/metal-latch', .9, .012, .6, .2), ('impact/wood-heavy', .75, .018, .7, -.2), ('doors/creak', 1.7, .05, .16, .1), ('impact/wood-heavy', .55, .24, .8, .45), ('impact/plate-medium', .9, .25, .22, .5), ('impact/wood-medium', .8, .37, .25, .4), ('impact/wood-medium', .85, .46, .13, .4)):
        s = pick(r, n)
        if s is not None: s = rate(s, k); add(o, pan(s+1.8*hp(s, 1000), p), a, g)
    n = int(.25*SR); add(o, pan(bp(noise(r, n, -2), 200, 1800, 1)*np.sin(np.pi*np.linspace(0, 1, n))*.12, .2), .03); return fade(verb(sat(nrm(o), 1.4), 'tile', .30), .0005, .2)
@reg('door', 1., -21)
def _door(r, d): o = Z(d+.4); [add(o, pan(rate(s, k), .15), a, g) for s, k, a, g in ((pick(r, 'doors/metal-latch'), 1., 0, .5), (pick(r, 'doors/creak'), 1., .08, .16), (pick(r, 'doors/close'), .9, .12+.35*d, .9)) if s is not None]; return verb(o, 'tile', .2)
@reg('latch', .35, -24)
def _latch(r, d): o = Z(d); [add(o, rate(s, k), a, g) for s, k, a, g in ((pick(r, 'doors/metal-click'), 1., 0, .8), (pick(r, 'doors/metal-latch'), 1.1, .05, .6)) if s is not None]; add(o, _ping(r, 2100, .08, 4)*.2, .05); return verb(o, 'room', .12)
@reg('car_door', .6, -17)
def _cardoor(r, d, open=False):                     # two-stage 'kha-thunk'
    o = Z(d+.2); t = T(.3); a = .05 if not open else .0
    if not open: add(o, sat(np.sin(2*np.pi*(78*t+30*(1-np.exp(-t*40))/40))*np.exp(-t*16), 1.8), a, .6); add(o, bp(noise(r, len(t), -3), 120, 900)*np.exp(-t*30), a, .5)
    for n, k, b, g in (('doors/metal-latch', .8, a, .55), ('doors/metal-click', .8, 0, .5), ('impact/soft-heavy', .85, a, .0 if open else .7), ('impact/plate-medium', .6, a+.01, .05 if open else .22)):
        s = pick(r, n)
        if s is not None: add(o, rate(s, k), b, g)
    return verb(o, 'street', .10)
@reg('vibrate', 1.6, -23)
def _vib(r, d, table=True):                         # motor + loose rattle against wood
    t = T(d); g = ((t % .82) < .5).astype(float); g = lp(g, 30, 1); f = 168*(1-.15*np.exp(-(t % .82)/.05)); ph = np.cumsum(f)/SR; x = (sweep(f)+.7*np.sin(4*np.pi*ph+1)+.4*np.sin(6*np.pi*ph))*.4
    if table: u = ph % 1; k = ph.astype(int); a = .4+.6*_rng('rat', 1).random(k[-1]+2)[k]; x = x*.5+a*np.exp(-u/f*900)*(res(noise(r, len(t)), 480, 3)*1.6+res(noise(r, len(t)), 1250, 4)*1.3+.25*bp(noise(r, len(t)), 1800, 5000))*.5
    return verb(pan(fade(x*g, .004, .03)), 'room', .12)
# ---- story motif (original, 8 notes, in Sa = D). Same tune is Papa's ringtone, santoor in the happy cue, minor bansuri in guilt, cello in release, piano at the end
MOTIF = [(0, .5, 4), (.5, .5, 7), (1, 1, 9), (2, .5, 12), (2.5, .5, 9), (3, 1.5, 14), (4.5, .5, 12), (5, 1, 7), (6, .5, 9), (6.5, .5, 7), (7, 1, 4)]
MINOR = {0: 0, 2: 2, 4: 3, 5: 5, 7: 7, 9: 8, 11: 10, 12: 12, 14: 14, 16: 15}
@reg('ringtone', 3., -20)
def _ring(r, d, bpm=168, far=False):                # Papa's phone: marimba-bell tone through a small speaker
    o = Z(d+.6); b = 60/bpm; k = 0
    while k*9*b < d:
        for a, L, m in MOTIF:
            at = (k*9+a)*b
            if at < d: f = 440*2**((74+m-69)/12); t = T(.5); x = (np.sin(2*np.pi*f*t)+.5*np.sin(2*np.pi*f*2*t+.4)*np.exp(-t*6)+.34*np.sin(2*np.pi*f*3.93*t)*np.exp(-t*22)+.12*np.sin(2*np.pi*f*9.2*t)*np.exp(-t*60))*np.exp(-t*7)*(1-np.exp(-t/.0012)); add(o, pan(fade(x, .001, .08)), at, .4)
        k += 1
    o = bp(sat(o, 1.6), 480, 6500); o = res(o, 1900, 1.1)*.5+o; return fade(verb(o[:int(round(d*SR))], 'far' if far else 'room', .7 if far else .15), .001, .15)
@reg('whoosh', .45, -24)
def _whoosh(r, d, up=True):
    n = int(round(d*SR)); u = np.linspace(0, 1, n); o = Z(d); s = pick(r, 'foley/woosh'); c = 420*(3200/420)**(u if up else 1-u)
    for ch in range(2):
        w = noise(r, n, -1); o[:, ch] = sum(bp(w, f*.7, f*1.45, 1)*np.exp(-(np.log2(c/f)/.6)**2) for f in (420, 760, 1380, 2500))*np.sin(np.pi*u**1.3)**2*.4*np.cos((u-(ch))*np.pi/2.4)
    if s is not None: add(o, pan(rate(s, .8)), 0, .25)
    return fade(o, .01, .05)
@reg('pour', 1.8, -26)
def _pour(r, d):                                    # water into a steel glass: bubbles whose pitch climbs as it fills
    o = Z(d); N = int(d*150)
    for i in range(N): a = d*.96*r.random(); u = a/d; f = (650+900*u)*2**(r.normal()*.38); L = .02+.05*r.random(); t = T(L); add(o, pan(np.sin(2*np.pi*f*(t+1.8*t*t))*np.exp(-t*(3.5/L))*(1-np.exp(-t/.001)), r.uniform(-.3, .3)), a, .10*(.2+r.random()**2))
    n = len(o); o += np.c_[bp(noise(r, n), 1800, 7000, 1), bp(noise(r, n), 1800, 7000, 1)]*.012; return fade(verb(o, 'room', .15, False), .05, .15)
@reg('glass_set', .5, -24)
def _gs(r, d): o = Z(d+.3); add(o, _ping(r, 1480, .35, .8)*.4); s = pick(r, 'impact/wood-medium'); _ = None if s is None else add(o, rate(s, 1.3), 0, .6); return verb(o, 'room', .2)
@reg('beep', 3., -27)
def _beep(r, d, bpm=78): o = Z(d); t = T(.13); [add(o, fade(np.sin(2*np.pi*930*t)+.3*np.sin(2*np.pi*1860*t+1)+.12*np.sin(2*np.pi*2790*t), .008, .03), a, .25) for a in np.arange(.1, d-.15, 60/bpm)]; return verb(lp(o, 4200, 1), 'corridor', .45, False)
@reg('siren', 6., -19)
def _siren(r, d, go='pass', lr=1, wail=.33):        # go: pass|near|away ; horn-loudspeaker tone, doppler, street echo
    n = int(round((d+.5)*SR)); t = np.arange(n)/SR; u = .5-.5*np.cos(2*np.pi*wail*t); f = 640+760*u**.8; ph = np.cumsum(f)/SR; x = sum(np.sin(2*np.pi*k*ph+k*k)*g for k, g in enumerate((1, .55, .5, .25, .2, .12, .07), 1)); x = sat(x*.5, 2.); x = res(x, 1250, .8)+.6*res(x, 2500, 1.)+.25*x
    x = passby(x[:n], 15, 9, dict(**{'pass': .5, 'near': .95, 'away': .05})[go], lr)[:int(round(d*SR))]; return fade(verb(x, 'far', .5, False), .5, .6)
def _bark(r, f0): d = .17+.07*r.random(); t = T(d); u = t/d; f = f0*(1+.5*np.sin(np.pi*u**.6))*(1+.03*wander(r, len(t), 90, -1, 1)); ph = np.cumsum(f)/SR; g = np.exp(-((ph % 1)*7)); x = g-g.mean()+.5*noise(r, len(t))*g; F = 650+450*np.sin(np.pi*u); x = res(x, 720, 4)+.8*res(x, 1350, 5)+.35*res(x, 2700, 5)+.1*x; return fade(x, .008, .06)*np.sin(np.pi*u**.5)
@reg('dogs', 4., -30)
def _dogs(r, d): 
    o = Z(d+.2); a = .1+.2*r.random()
    while a < d-.4: f0 = r.choice([230, 310, 390]); p = r.uniform(-.8, .8); k = r.integers(2, 5); [add(o, pan(_bark(r, f0), p), a+i*(.30+.05*r.random()), .7+.3*r.random()) for i in range(k)]; a += k*.33+.5+1.6*r.random()
    return fade(verb(lp(o, 2600, 1), 'far', 1.3, False), .005, .4)
# ================================================================== AMBIENCES  (one per place, loop-free, any length)
def ambience(name, d, seed=0, lv=None): f, _, l = AMB[name]; x = f(_rng('amb', name, seed), float(d)); x = x*db((l if lv is None else lv)-lufs(x if len(x) > SR*.5 else np.tile(x, (8, 1)))); return fade(hp(x, 45), min(.25, d/4), min(.25, d/4))
def _bedsamp(r, n, k):                               # long stereo bed from a 15 s CC0 traffic recording, two different read points
    s = samp(f'fsd50k/traffic-{k}')
    if s is None: return np.c_[noise(r, n, -4), noise(r, n, -4)]*.1
    o = np.zeros((n, 2)); xf = int(1.5*SR); L = len(s)
    for c in range(2):
        p = -int(r.random()*L*.6)
        while p < n: w = s.copy(); w[:xf] *= np.sin(np.linspace(0, np.pi/2, xf)); w[-xf:] *= np.cos(np.linspace(0, np.pi/2, xf)); a, b = max(0, p), min(n, p+L); o[a:b, c] += w[a-p:b-p]; p += L-xf
    return o
def _cricket(r, n, f, per, pul, pp): # one insect: groups of short pulses, slight pitch sag
    t = np.arange(n)/SR; x = np.zeros(n); a = per*r.random(); pl = T(pul*1.0); 
    while a < n/SR:
        for i in range(pp): k = int((a+i*pul*1.35)*SR); q = np.sin(2*np.pi*f*(1+.004*r.normal())*(pl-.35*pl*pl))*np.sin(np.pi*pl/pul)**1.5; q = q[:max(0, n-k)]; x[k:k+len(q)] += q*(.55+.45*i/pp)
        a += per*(.9+.25*r.random())
    return x*wander(r, n, .25, .25, 1)
@reg('night', 0, -38, AMB)
def _night(r, d):
    n = int(round(d*SR)); o = Z(d)
    for f, per, pul, pp, p, g in ((4350, .62, .018, 4, -.7, .22), (4720, .74, .016, 3, .65, .18), (3650, 1.15, .024, 5, .15, .10), (5150, .48, .012, 3, -.25, .07), (2750, 2.6, .05, 2, .8, .06)): add(o, pan(_cricket(r, n, f, per, pul, pp), p), 0, g)
    o = verb(o, 'street', .25, False); o += np.c_[bp(noise(r, n, -4), 80, 700, 1), bp(noise(r, n, -4), 80, 700, 1)]*.05*wander(r, n, .2, .5, 1)[:, None]+bp(_bedsamp(r, n, 1), 90, 900, 1)*.10
    if d > 5: add(o, _dogs(r, min(d-2, 5)), 1.5, .35)
    return o
def _murmur(r, n, N=22, lang=0):                     # unintelligible crowd: N glottal talkers, syllable formants, random pauses and places
    o = np.zeros((n, 2)); t = np.arange(n)/SR; V = np.array([(730, 1150, 2500), (300, 2200, 2950), (530, 1850, 2500), (400, 850, 2400), (620, 1250, 2550)])
    for i in range(N):
        f0 = r.choice([r.uniform(95, 150), r.uniform(180, 260)]); f = f0*(1+.16*wander(r, n, 2.2, -1, 1)+.01*wander(r, n, 20, -1, 1)); ph = np.cumsum(f)/SR; u = ph % 1; src = np.where(u < .6, np.sin(np.pi*u/.6)**2, 0); src = np.diff(src, 2, prepend=[0, 0]); src = src/(src.std()+1e-9)+.10*r.standard_normal(n); syl = np.clip(np.sin(2*np.pi*np.cumsum(r.uniform(3.4, 5)*(1+.3*wander(r, n, 2, -1, 1)))/SR)+.25, 0, 1)*(wander(r, n, .8) > .38); syl = lp(syl.astype(float), 14, 1); x = 0; w = wander(r, n, 4); e = r.integers(5, size=2)
        for m, g in ((w, e[0]), (1-w, e[1])): x = x+m*sum(res(src, F*(1.15 if f0 > 170 else 1), 7)*q for F, q in zip(V[g], (1, .9, .5)))
        o += pan(x*syl, r.uniform(-1, 1))*r.uniform(.4, 1)
    return o
@reg('murmur', 0, -34, AMB)
def _mur(r, d): return verb(_murmur(r, int(round(d*SR))), 'street', .4, False)
@reg('bazaar', 0, -31, AMB)
def _bazaar(r, d):
    n = int(round(d*SR)); o = _bedsamp(r, n, 3)*.22; m = _murmur(r, n, 18); o += verb(lp(m, 3800, 1), 'street', .5, False)*(.030/(m.std()+1e-9)); a = .3*r.random(); i = 0
    while a < d: k = ('scooter', 'auto', 'scooter', 'car')[i % 4]; x = _passby(r, 3.0, k, 9+4*r.random(), (-1, 1)[i % 2]); add(o, x, a-.5, .42/(np.abs(x).max()+1e-9)*.9); a += 2.1+2.2*r.random(); i += 1
    a = .8+r.random()
    while a < d-.5: h = _horn(r, .16+.35*r.random(), r.choice(['scooter', 'car', 'auto']), r.random() < .45); add(o, pan(lp(h.mean(1), 2400, 1), r.uniform(-.9, .9)), a, .38+.30*r.random()); a += 1.3+2.4*r.random()
    a = 1.5*r.random()
    while a < d: s = pick(r, r.choice(['impact/tin-medium', 'impact/plate-medium', 'impact/wood-medium'])); _ = None if s is None else add(o, verb(pan(s, r.uniform(-.8, .8)), 'street', .6), a, .11); a += 1.2+2*r.random()
    return o
@reg('road_day', 0, -34, AMB)
def _rd(r, d):
    n = int(round(d*SR)); o = _bedsamp(r, n, 2)*.6; a = .5*r.random(); i = 0
    while a < d: x = _passby(r, 3.4, ('car', 'scooter', 'truck')[i % 3], 15, (1, -1)[i % 2]); add(o, x, a-.6, .22/(np.abs(x).max()+1e-9)); a += 2.6+2.5*r.random(); i += 1
    return o
@reg('road_night', 0, -36, AMB)
def _rn(r, d):
    o = _night(r, d); o = o/(o.std()+1e-9)*.03; x = bp(_bedsamp(r, len(o), 4), 80, 1500, 1); o += x/(x.std()+1e-9)*.030; a = 2+2*r.random()
    while a < d-1: p = lp(_passby(r, 4., 'car', 13, r.choice([-1, 1])), 1600, 1); add(o, p, a, .06/(p.std()+1e-9)*.5); a += 5+4*r.random()
    return o
@reg('fan', 0, -37, AMB)
def _fan(r, d):                                     # Indian living room: ceiling fan blades, motor hum, faint bearing tick, far street
    n = int(round(d*SR)); t = np.arange(n)/SR; rev = 2*np.pi*3.1*t*(1); bl = .62+.38*np.cos(3*rev+.3*np.sin(rev)); o = np.zeros((n, 2))
    for c in range(2): o[:, c] = bp(noise(r, n, -3), 110, 900, 1)*(.62+.38*np.cos(3*rev+.3*np.sin(rev)+c*1.1))*.10+bp(noise(r, n, -2), 900, 4200, 1)*bl*.018
    hum = sum(np.sin(2*np.pi*100*k*t+k)*g for k, g in ((1, .010), (2, .007), (3, .004), (4, .002)))*wander(r, n, .5, .7, 1); o += hum[:, None]; k = np.exp(-((t*3.1) % 1)/3.1*220)*res(noise(r, n), 2300, 9)*.06; o[:, 1] += k; return verb(o, 'room', .2, False)+lp(_bedsamp(r, n, 4), 420, 1)*.035
@reg('hospital', 0, -36, AMB)
def _hosp(r, d):
    n = int(round(d*SR)); o = np.c_[bp(noise(r, n, -3), 120, 1800, 1), bp(noise(r, n, -3), 120, 1800, 1)]*.05; add(o, _beep(r, d, 74), 0, .6); m = lp(_murmur(r, n, 6), 1500, 1); o += verb(m, 'corridor', 1., False)*(.022/(m.std()+1e-9)); a = 1+r.random()
    while a < d-1: s = _steps(r, min(1.8, d-a), 'tile', .5, lr=(-.8, .8)); add(o, verb(s, 'corridor', .8), a, .10); a += 4+3*r.random()
    if d > 4: t = T(1.1); [add(o, verb(pan(np.exp(-t*3)*(np.sin(2*np.pi*f*t)+.3*np.sin(2*np.pi*2*f*t))*(1-np.exp(-t/.004))), 'corridor', .9), 2.2+i*.55, .05) for i, f in enumerate((659, 523))]
    return o
@reg('car_inside', 0, -32, AMB)
def _ci(r, d): return _engine(r, d, 'cruise', True)
@reg('room', 0, -44, AMB)
def _rm(r, d): n = int(round(d*SR)); return np.c_[bp(noise(r, n, -4), 70, 900, 1), bp(noise(r, n, -4), 70, 900, 1)]*.1
# ================================================================== MUSIC   Sa = D.  Everything shares the key, so any two cues cross-fade cleanly
CH = dict(D=(50, 57, 62, 66), G=(43, 55, 59, 62), A=(45, 57, 61, 64), Bm=(47, 54, 59, 62), Em=(40, 55, 59, 64), Dm=(50, 57, 62, 65), Gm=(43, 55, 58, 62), Bb=(46, 53, 58, 62), F=(41, 53, 57, 60), C=(48, 52, 55, 60), Eb=(39, 55, 58, 63), Asus=(45, 57, 62, 64), D5=(38, 50, 57, 62))
class Song:                                         # stems with their own reverb send
    def __init__(s, d, tail=3.): s.d = d; s.n = int((d+tail)*SR); s.b = {}
    def __call__(s, stem, x, t, g=1., p=0.):
        if t >= s.d+.01: return
        o = s.b.setdefault(stem, np.zeros((s.n, 2))); add(o, pan(x, p) if x.ndim == 1 else x, t, g)
    def mix(s, sends, eq={}):
        o = np.zeros((s.n, 2)); w = np.zeros((s.n, 2))
        for k, x in s.b.items(): x = eq[k](x) if k in eq else x; o += x; w += x*sends.get(k, .2)
        return o+verb(w, 'hall', 1., False)-w
def dry5(x, root): return peq(x, 440*2**((root-69)/12)*5, -15, 3.5)       # low open strings ring a strong major third (5th harmonic): remove it under minor cues
def pad(s, t, d, notes, g=.2, att=.6, rel=.8, inst='strings', stem='str', seed=0, vib=6):       # section: each note twice, detuned + spread
    for i, m in enumerate(notes):
        for k, p in ((0, -.55), (1, .55)): s(stem, sus(inst if m >= 36 else 'cello', m+(.05 if k else -.05), d, att, rel, vib, seed*7+i*2+k), t, g*(.8 if i else 1.), p*(.4 if i == 0 else 1)*(1 if i % 2 else -1))
def groove(s, t, beat, bars, pat, g=.3, hum=.006, stem='dh', seed=0, p=.05):
    r = _rng('gr', seed, pat); st = pat.split(); M = {'D': 'dha', 'G': 'ge', 'N': 'na', 't': 'ti', 'k': 'ka'}
    for b in range(bars):
        for i, c in enumerate(st):
            if c in M: v = (.95 if i % 4 == 0 else .72)*(.85+.2*r.random()); s(stem, dhol(M[c], round(v, 2), int(r.integers(6))), t+(b*len(st)+i)*beat+hum*r.normal(), g, p+(.18 if c in 'Ntk' else -.1))
def _mot(t, beat, minor=False, base=62, v=.8, orn=None, n=11): return [(t+a*beat, L*beat*.98, base+(MINOR.get(m, m) if minor else m), v*(1 if a % 2 == 0 else .88), (orn or {}).get(i, '')) for i, (a, L, m) in enumerate(MOTIF[:n])]
def reg_cue(name, lv): return reg(name, 0, lv, CUES)
def music(cue, d, seed=0, fin=.02, fout=None, lv=None, **kw):
    """any length d (+ natural ring-out tail is kept: result is d+tail long; use score() or [:int(round(d*SR))])"""
    f, _, l = CUES[cue]; x = f(_rng('cue', cue, seed), float(d), **kw); n = int(round(d*SR)); x = hp(x, 32); k = loud(x).max() if d < 1 or cue == 'shock' else max(lufs(x[:n]), loud(x[:n]).max()-5); x = x*db((l if lv is None else lv)-k); fo = min(d/2, fout if fout else .0)
    if fo: m = int(fo*SR); w = np.ones(len(x)); w[n-m:n] = np.cos(np.linspace(0, np.pi/2, m)); w[n:] = 0; x = x*w[:, None]
    return fade(x, fin, .3)
@reg_cue('happy', -23)
def _happy(r, d, bpm=92):                           # evening at home: santoor motif, dholak keherwa, warm strings, bansuri answers
    s = Song(d); b = 60/bpm; prog = ['D', 'D', 'G', 'D', 'Bm', 'G', 'A', 'D']; s('tan', tanpura(d+1, 50, b*1.0), 0, .11); bar = 0; t = 0.
    while t < d:
        c = CH[prog[bar % 8]]; pad(s, t, 4*b, c[1:], .075, .45, .7, seed=bar % 8); s('bass', struck('upright-bass', c[0], 1.6), t, .15); s('bass', struck('upright-bass', c[0], 1., v=.6), t+2.5*b, .11)
        for i in range(8):                          # rolling santoor arpeggio under the tune
            if (i % 4 != 0): s('sanA', santoor(c[1+(i*2) % 3]+12, .42, 2.2, i % 3), t+i*b/2+.004*r.normal(), .09, .35)
        if bar: groove(s, t, b/2, 1, 'D . N t . G N t' if bar % 4 != 3 else 'D . N t D N G N', .13, seed=bar % 5); [s('shk', perc(82, .35 if i % 2 else .2, 1., .3), t+i*b/2+.004*r.normal(), .25, -.4) for i in range(8)]
        if bar % 2 == 0: s('bell', perc(52, .5), t, .10, .3)
        if bar % 4 == 0:
            for a, L, m, v, o in _mot(t, b, base=74): s('san', santoor(m, .8, 2.2, 1), a, .24, -.15); (s('san', santoor(m, .45, 2.2, 2), a+b/4, .10, -.25) if L > b*.9 else None)
        if bar % 4 == 2 and t+6*b < d+4: s('ban', lead('flute', [(t2, L, m, v, o) for t2, L, m, v, o in [(0, b*1.5, 69, .8, 'm'), (b*1.5, b*.5, 71, .7, ''), (b*2, b, 74, .9, 'k'), (b*3, b*1, 71, .7, ''), (b*4, b*.5, 69, .7, ''), (b*4.5, b*.5, 66, .7, ''), (b*5, b*2.2, 69, .8, 'm')]], breath=.5, seed=bar), t, .22, .12)
        t += 4*b; bar += 1
    return s.mix(dict(tan=.15, str=.35, san=.28, sanA=.35, ban=.45, dh=.10, bell=.5, bass=.06, shk=.1))
@reg_cue('tension', -24)
def _tension(r, d, bpm=104, build=1.):              # muted cello pulse, low hits, high string nerve; grows by itself
    s = Song(d); b = 60/bpm; t = 0.; i = 0; seq = [0, 0, 0, 3, 0, 0, 1, 0, 0, 0, 0, 3, 5, 3, 1, 0]; N = d/(b/2)
    for k, (m, g) in enumerate(((38, .16), (45, .07))): s('str', dry5(sus('cello', m, d, .8, 1., 0, k), m), 0, g, (-.3, .3)[k])
    while t < d:
        u = i/max(N, 1)*build; acc = (i % 8 == 0)*.35+(i % 4 == 0)*.15; m = 50+seq[i % 16]; v = .5+acc+.25*u
        x = sus('cello', m, .07, .006, .10, 0, i % 4); s('ost', x, t+.004*r.normal(), .30*v, -.25); s('ost', dry5(sus('cello', m-12, .08, .006, .10, 0, i % 3), m-12), t, .26*v, .2)
        if u > .25: s('ost', sus('strings', m+12, .05, .005, .09, 0, i % 3), t, .11*v*min(1, (u-.25)*3), .5)
        if i % 8 == 0: s('tk', taiko(round(.5+.35*min(u, 1), 1), i % 3), t, .24)
        if i % 8 == 6 and u > .4: s('tk', taiko(.4, 5), t, .16, .3)
        s('tick', perc(77 if i % 2 else 76, .5, 1.3, .15), t, .05+.02*(i % 4 == 0), .5); i += 1; t += b/2
    hi = np.linspace(0, 1, int(round((d+.5)*SR)))
    for m, p in ((74, -.7), (75, .7), (81, .1)): x = sus('violin', m, d, min(3, d*.5), .5, 10, m); trem = .72+.28*np.sin(2*np.pi*7.3*np.arange(len(x))/SR+m); s('hi', x*trem*np.linspace(.15, 1, len(x)), 0, .035*(.6 if m == 81 else 1), p)
    return s.mix(dict(str=.3, ost=.16, tk=.25, hi=.6, tick=.3))
@reg_cue('shock', -15)
def _shock(r, d):                                   # one hit, then the air goes out: cluster + falling strings over a hollow drone
    s = Song(d, 3.5); s('tk', taiko(1., 0), 0, .55); s('tk', taiko(1., 2), .03, .45, .3); s('sub', _sub(r, 2.2), 0, .28)
    for m, v in ((26, 1.), (33, .8), (38, .9), (39, .7), (51, .35)): s('pn', struck('grand-piano', m, 4., 1., v), 0, .30, (m-38)/40)
    L = min(max(d, 1.2), 5.)
    for i, m in enumerate((62, 63, 68, 69, 75)):    # cluster that sinks a semitone and dies
        x = sus('strings', m, L, .02, .8, 14, i); k = 2**(-np.linspace(0, 1, len(x))**1.6*1.2/12); x = np.interp(np.cumsum(k), np.arange(len(x)), x); s('str', x*np.exp(-np.arange(len(x))/SR*1.5/L*1.3), 0, .13, (i-2)*.38)
    for m in (38, 45): s('dr', dry5(sus('cello', m, d, .4, 1.2, 0, 3), m), .15, .13*(1 if m == 38 else .5), .2)
    t = 2.4
    while t < d-.4: s('pn', struck('grand-piano', 26, 3.5, 1., .5), t, .22); s('hi', santoor(74+int(r.choice([0, 1, 8])), .35, 2.2), t+.9, .05, r.uniform(-.6, .6)); t += 2.6
    return s.mix(dict(tk=.35, pn=.4, str=.6, dr=.3, sub=0., hi=1.))
@reg_cue('guilt', -26)
def _guilt(r, d, bpm=58):                           # quiet: felt piano, minor motif on bansuri, thin strings, tanpura far behind
    s = Song(d, 4); b = 60/bpm; prog = ['Dm', 'Bb', 'Gm', 'Asus', 'Dm', 'F', 'Gm', 'A']; t = 0.; bar = 0; s('tan', lp(tanpura(d+1, 50, 1.25), 2200, 1), 0, .05)
    while t < d:
        c = CH[prog[bar % 8]]; pad(s, t, 4*b, c[1:], .038+.012*min(bar, 3), 1.1, 1.4, seed=bar % 8, vib=8); s('ba', sus('cello', c[0] if c[0] >= 38 else c[0]+12, 4*b, 1., 1.2, 4, bar % 4), t, .11, .15)
        for a, m, v in ((0, c[0], .5), (1, c[2]+12, .42), (1.5, c[1]+12, .32), (2.5, c[3]+12, .45), (3.5, c[2]+12, .3)): s('pn', struck('grand-piano', m, 3.6, .8, v), t+a*b+.012*r.random(), .42, (m-62)/50)
        if bar % 4 == 1 or (bar == 0 and d < 9 and d > 4): q = _mot(0, b*.94, True, 62+(0), .75, {0: 'm', 2: 'm', 5: 'k', 7: 'm', 10: 'g'}); s('ban', lead('flute', q, breath=.8, vib=22, seed=bar), t+b*.5, .20, -.1)
        t += 4*b; bar += 1
    return s.mix(dict(tan=.5, str=.5, pn=.35, ban=.6))
@reg_cue('anger', -21)
def _anger(r, d, bpm=116):                          # dhol + frame drums stack up, cello riff, brass swells; ends on a hit if end is on the beat
    s = Song(d); b = 60/bpm; prog = ['Dm', 'Dm', 'Bb', 'C', 'Dm', 'Eb', 'Gm', 'A']; t = 0.; bar = 0; riff = [0, 0, 7, 0, 3, 0, 2, 3]; B = max(1, d/(4*b))
    while t < d:
        u = bar/B; c = CH[prog[bar % 8]]; root = (c[0]-38) % 12+38
        for i in range(8):
            m = root+riff[i] if bar % 4 != 3 else root+[0, 2, 3, 5, 7, 8, 10, 11][i]; v = .75+.25*(i % 4 == 0); s('ost', sus('cello', m, .12, .005, .10, 0, i), t+i*b/2, .28*v, -.2); s('ost', sus('cello', m+12, .09, .005, .10, 0, i), t+i*b/2, .17*v, .3)
            if u > .3: s('ost', sus('strings', m+24, .08, .005, .09, 0, i % 4), t+i*b/2, .11*v, .55)
        groove(s, t, b/4, 1, ['D . . N . . G . D . N . G . N t', 'D . t N . t G N D . N t G N N t'][min(1, int(u*2+.3))], .22+.08*u, seed=bar % 4); s('tk', taiko(.9, bar % 3), t, .30); s('tk', taiko(.75, 1+bar % 3), t+2.5*b, .22, .25); s('tk', taiko(.6, 4), t+1.5*b, .15*min(1, u*2), -.3)
        if bar % 2 == 0: pad(s, t, 8*b, c[1:3], .07+.07*u, 2.2, .3, 'french-horn', 'hn', bar % 4)
        pad(s, t, 4*b, [x+12 for x in c[1:]], .03+.06*u, .5, .4, seed=bar % 8); t += 4*b; bar += 1
    return s.mix(dict(ost=.14, dh=.12, tk=.25, hn=.45, str=.4))
@reg_cue('release', -23)
def _release(r, d, bpm=66):                         # tears: motif on solo cello, then bansuri above, strings open minor -> major
    s = Song(d, 4); b = 60/bpm; prog = ['Bm', 'G', 'D', 'A', 'Bm', 'G', 'Em', 'A', 'D', 'G', 'D', 'A']; t = 0.; bar = 0
    while t < d:
        c = CH[prog[bar % 12]]; w = min(1, .55+bar*.11); pad(s, t, 4*b, c[1:], .075*w, .8, 1.1, seed=bar % 12, vib=12); s('ba', sus('cello', c[0] if c[0] >= 38 else c[0]+12, 4*b, .5, .8, 5, bar % 4), t, .30*w, .1); pad(s, t, 4*b, [c[2]+12], .03*w, 1.2, 1., 'violin', seed=bar % 5, vib=16)
        for i in range(8): s('hp', santoor([c[1], c[2], c[3], c[1]+12, c[2]+12, c[1]+12, c[3], c[2]][i]+12, .38, 2.2, i % 3), t+i*b/2+.008*r.random(), .085*w, -.45+.12*i)
        s('pn', struck('grand-piano', c[0]-(12 if c[0] > 45 else 0), 4., 1., .7), t, .55)
        if bar % 4 == 0: s('vc', lead('cello', _mot(0, b, False, 50, .9, {2: 'm', 5: 'm', 7: 'm', 10: 'g'}), glide=.10, vib=26, seed=bar), t, .30, .12)
        if bar % 4 == 2 or (bar % 4 == 0 and bar): s('ban', lead('flute', [(0, 1.5*b, 73 if prog[bar % 12] == 'A' else 74, .8, 'm'), (1.5*b, .5*b, 76, .7, ''), (2*b, 2*b, 78, .9, 'm'), (4*b, b, 76, .8, ''), (5*b, .5*b, 74, .7, ''), (5.5*b, 2.3*b, 71 if bar % 8 == 2 else 69, .8, 'g')], breath=.6, seed=bar), t, .17, -.2)
        if bar and bar % 4 == 0: s('tk', taiko(.5, 1), t, .18); [s('bell', perc(52, .5), t, .08, .4)]
        t += 4*b; bar += 1
    return s.mix(dict(str=.5, ba=.3, hp=.5, vc=.45, ban=.55, pn=.35, tk=.4, bell=.6))
@reg_cue('ending', -24)
def _ending(r, d, bpm=62):                          # last words: piano motif alone, strings bloom, last Sa rings exactly at the end of the cue
    s = Song(d, 5); b = 60/bpm; E = max(1.2, d-1.6); prog = ['D', 'G', 'D', 'Bm', 'G', 'Asus']; t = 0.; bar = 0; s('tan', tanpura(d+2, 50, 1.2), 0, .08)
    while t < E-.3:
        c = CH[prog[bar % 6]]; L = min(4*b, E-t); pad(s, t, L, c[1:], .05+.012*min(bar, 3), .9, 1.1, seed=bar % 6, vib=10)
        if bar % 2 == 0:
            for a, l, m, v, o in _mot(t, b, False, 62, .6):
                if a < E-.15: s('pn', struck('grand-piano', m, 3.6, 1., v), a, .46, .1); s('pn', struck('grand-piano', m-12, 3., 1., .35), a, .18, -.2) if l > b*.9 else None
        s('pn', struck('grand-piano', c[0], 4., 1., .6), t, .55, -.25); s('ba', sus('cello', c[0] if c[0] >= 38 else c[0]+12, L, .7, 1., 5, bar % 4), t, .12, .15)
        if bar % 2 == 1 and L > 3*b: s('ban', lead('flute', [(0, b, 69, .7, 'm'), (b, b, 74, .8, ''), (2*b, min(2, L/b-2)*b, 71, .7, 'g')], breath=.7, seed=bar), t, .16, -.15)
        t += 4*b; bar += 1
    for i, m in enumerate((38, 50, 57, 62, 66, 74)): s('pn', struck('grand-piano', m, 4., 1.5, .55), E+.022*i, .34, (m-56)/40)
    pad(s, E, 1.6, CH['D'][1:], .07, .3, 2.2); [s('hp', santoor(m, .5, 2.2), E+.05*i, .10, -.5+.15*i) for i, m in enumerate((74, 78, 81, 86))]; return s.mix(dict(tan=.4, str=.5, pn=.4, ban=.6, hp=.8))
def score(cues, dur, xf=.6, ring=1.6, seed=0):
    """cues = [(t, name) or (t, name, {lv:-22, xf:.3, cut:True, ...cue kwargs})], name None = silence.  Each cue starts ON t (downbeat lands there), rings over the next one; cut=True stops it dead at the next cue."""
    o = Z(dur); cues = sorted(cues, key=lambda c: c[0])
    for i, c in enumerate(cues):
        if c[1] is None: continue
        k = dict(c[2]) if len(c) > 2 else {}; t = c[0]; e = cues[i+1][0] if i+1 < len(cues) else dur; x_f = k.pop('xf', xf); cut = k.pop('cut', False); x = music(c[1], max(.4, e-t), seed=seed+i, fin=.01 if c[1] in ('shock', 'anger') or i == 0 and t == 0 else min(x_f, .4), **k); n = int((e-t)*SR); R = int((.03 if cut else ring)*SR); x = x[:n+R]; w = np.ones(len(x)); m = len(x)-n
        if m > 0: w[n:] = np.cos(np.linspace(0, np.pi/2, m))**2
        add(o, x*w[:, None], t)
    return fade(o, .005, .05)
# ================================================================== MIXER
def limiter(x, ceil=-1.2, look=.004, rel=.09):
    c = db(ceil-.1); up = np.abs(resample_poly(x, 4, 1, axis=0)).max(1); n = len(x); pk = up[:n*4].reshape(n, 4).max(1); g = np.minimum(1, c/np.maximum(pk, 1e-9)); L = int(look*SR)
    from scipy.ndimage import minimum_filter1d, uniform_filter1d
    g = minimum_filter1d(g, 2*L+1); a = np.exp(-1/(rel*SR)); inv = 1-g
    B = 32; m = int(np.ceil(n/B)); v = np.zeros(m); q = np.array([inv[i*B:(i+1)*B].max() for i in range(m)]); a2 = a**B; s = 0.
    for i in range(m): s = max(q[i], s*a2); v[i] = s
    h = 1-np.maximum(np.interp(np.arange(n), np.arange(m)*B+B/2, v), inv); return x*np.minimum(uniform_filter1d(h, L), 1)[:, None]
def space_voice(a, place='room'):                   # glue the dry voice into the place
    k, w = dict(room=('room', .10), ghar=('tile', .07), raat=('street', .08), sadak=('street', .10), gaadi=('car', .22), hospital=('corridor', .12)).get(place, ('room', .08)); return verb(a, k, w)
def phone_voice(a): a = bp(a, 380, 3300, 2); return sat(a/(np.abs(a).max()+1e-9)*.9, 2.)*np.abs(a).max()*.9
class Mix:
    def __init__(s, dur): s.dur = dur; s.n = int(dur*SR); s.vo, s.fx, s.mu, s.am = (np.zeros((s.n, 2)) for _ in range(4)); s.log = []
    def voice(s, a, t, place='room', phone=False, lv=-16.):
        a = a.mean(1) if a.ndim == 2 else a; a = hp(a, 85); a = phone_voice(a) if phone else peq(peq(a, 260, -1.5, .8), 3200, 2., .8); e = np.sqrt(lp(a*a, 12, 1).clip(1e-9)); thr = np.percentile(e, 80)*.8; a = a*np.where(e > thr, (np.maximum(e, 1e-6)/thr)**-.35, 1); add(s.vo, space_voice(a*db(lv-lufs(a)), 'none' if phone else place), t)
    def put(s, name, t, g=0., p=None, d=None, seed=None, **k):       # g in dB relative to the kit's own calibrated level
        x = sfx(name, d, seed if seed is not None else len(s.log), **k) if isinstance(name, str) else name
        if p: x = np.c_[x[:, 0]*min(1, 1-p), x[:, 1]*min(1, 1+p)]
        add(s.fx, x, t, db(g)); s.log.append((round(t, 2), name if isinstance(name, str) else 'array', g))
    def bed(s, plan):                               # [(t0, t1, ambience, dB offset)]
        for a, b, n, g in plan: add(s.am, ambience(n, b-a+.25, lv=AMB[n][2]+g), a-.12)
    def score(s, cues, **k): s.mu += score(cues, s.dur, **k)
    def render(s, lufs_t=-14., fx_g=-5., mu_g=-2.5, am_g=2.5, duck_mu=6.5, duck_fx=2.5, duck_am=4., fxduck=5., stems=False, fout=.6):
        s.fx, s.mu, s.am = s.fx*db(fx_g), s.mu*db(mu_g), s.am*db(am_g); e = np.sqrt(lp((s.vo**2).sum(1), 9, 1).clip(0)); act = np.clip(e/db(-32), 0, 1); B = 480; m = len(act)//B+1; q = np.array([act[i*B:(i+1)*B].max() if i*B < len(act) else 0 for i in range(m)]); v = 0.; y = np.zeros(m)
        for i in range(m): v += (q[i]-v)*(.16 if q[i] > v else .025); y[i] = v                # 60 ms down, 400 ms back up
        env = np.interp(np.arange(s.n), np.arange(m)*B, np.r_[y[6:], [0]*6]); f = np.sqrt(lp((s.fx**2).sum(1), 6, 1).clip(0)); fe = np.clip((20*np.log10(f+1e-6)+22)/10, 0, 1)
        mu = s.mu; dip = peq(peq(mu, 1800, -5, .6), 3200, -3, .8); mu = (mu*(1-env[:, None])+dip*env[:, None])*db(-duck_mu*env-fxduck*fe)[:, None]; fx = s.fx*db(-duck_fx*env)[:, None]; am = s.am*db(-duck_am*env)[:, None]; x = s.vo+fx+mu+am; x = fade(x, .003, fout); g = lufs_t-lufs(x)
        for _ in range(3): y = limiter(sat2(x*db(g))); g += lufs_t-lufs(y)
        y = limiter(sat2(x*db(g))); k = db(g); s.stems = dict(voice=s.vo*k, fx=fx*k, music=mu*k, amb=am*k); return (y, s.stems) if stems else y
def sat2(x, k=.8):                                  # soft knee above -5 dBFS only
    a = np.abs(x); t = .56; return np.where(a > t, np.sign(x)*(t+(k-t+.18)*np.tanh((a-t)/(k-t+.18))), x)
def save(p, x): sf.write(p, np.clip(x, -1, 1), SR, subtype='PCM_16')
OLD = dict(ring=('ringtone', {}), steps=('steps', {}), run=('run', {}), boom=('boom', {}), bang=('door_burst', {}), door=('door', {}), latch=('latch', {}), whoosh=('whoosh', {}), riser=('riser', {}), heartbeat=('heartbeat', {}), glass=('glass', {}), cloth=('cloth', {}), thud=('thud', {}), truckhorn=('horn', dict(kind='truck')), horn=('horn', {}), engine=('engine', {}), brake=('screech', {}), siren=('siren', {}), vibrate=('vibrate', {}), bark=('dogs', {}))   # old audio.py names
