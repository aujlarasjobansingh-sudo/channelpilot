"""voicefx.py - voice post-processing for Desi Kahani 3D (numpy + scipy + ffmpeg, no API calls).
  python3 voicefx.py mix  <episode> <out.wav> [--fx fx.json]     every line of build/timeline.json -> one stereo voice track + <out>.duck.npy
  python3 voicefx.py one  <in.wav|mp3> <out.wav> who room "[tags]" [key=value ...]     a single file (keys: phone dist pan semi formant lvl)
  python3 voicefx.py pick "<devanagari>" who "[tags]" take1.mp3 take2.mp3 ...           rank several takes by numbers
Per-line overrides: story.json line "fx":{...} or --fx {"g1":{"phone":0},...}. In audio.py: from voicefx import voice_track."""
import sys,os,json,subprocess,numpy as np
from scipy.io import wavfile
from scipy.signal import butter,sosfilt,fftconvolve,lfilter
SR=48000
# character: EQ (ffmpeg), formant ratio (<1 = bigger/older body), centre pitch in Hz (only used by pick)
CH={'papa':dict(eq='equalizer=f=130:t=q:w=1:g=2.5,equalizer=f=380:t=q:w=1.2:g=-2,equalizer=f=2800:t=q:w=1:g=2',formant=.95,f0=120),
 'mummy':dict(eq='equalizer=f=350:t=q:w=1.2:g=-2,equalizer=f=2400:t=q:w=1:g=3.5,equalizer=f=8000:t=h:w=.7:g=1.5',formant=.97,f0=205),
 'didi':dict(eq='equalizer=f=300:t=q:w=1:g=-2.5,equalizer=f=3600:t=q:w=1:g=1.5',formant=1.04,f0=275),
 'beta':dict(eq='equalizer=f=220:t=q:w=1:g=-3,equalizer=f=3200:t=q:w=1:g=2.5',formant=1.06,f0=190),
 '_':dict(eq='equalizer=f=300:t=q:w=1:g=-2,equalizer=f=3000:t=q:w=1:g=2',formant=1.,f0=140)}
# place: early reflections (ms, gain, pan -1..1), tail RT60 s, tail gain, wet low-pass, wet level dB (wet vs dry), dry EQ
RM={'ghar':dict(er=[(7,.55,-.6),(11,.45,.7),(17,.38,-.3),(23,.30,.5),(31,.22,-.8)],rt=.38,tail=.30,lp=5500,wet=-12,dry=''),
 'gaadi':dict(er=[(1.9,.8,-.5),(3.1,.7,.6),(4.6,.5,-.2),(6.4,.35,.3)],rt=.07,tail=.35,lp=4200,wet=-8,dry='equalizer=f=260:t=q:w=1.4:g=3.5,lowpass=f=8500'),
 'raat':dict(er=[(34,.5,-.7),(58,.42,.8),(93,.28,-.4)],rt=.55,tail=.10,lp=3000,wet=-17,dry='highpass=f=120'),
 'sadak':dict(er=[(71,.5,.8),(118,.4,-.8),(187,.30,.4),(260,.16,-.3)],rt=.95,tail=.09,lp=2600,wet=-15,dry='highpass=f=120'),
 'baarish':dict(er=[(34,.5,-.7),(58,.42,.8)],rt=.5,tail=.08,lp=2600,wet=-18,dry='highpass=f=140')}
LV=[(('scream','shout','furious','yell'),4),(('whisper',),-5),(('weak','quiet','in pain','softly','ashamed'),-3),(('desperate','angry','panic','urgent','breaking down','excited','shocked'),2),(('calm','sweet','gentle','sad','warm','cold'),-1)]
def level(tag):
    t=(tag or '').lower();return next((g for ks,g in LV if any(k in t for k in ks)),0)
def read(f):
    r=subprocess.run(['ffmpeg','-v','error','-i',f,'-ar',str(SR),'-ac','1','-f','f32le','-'],capture_output=True,check=True).stdout;return np.frombuffer(r,np.float32).astype(np.float64)
def ff(a,af):
    if not af:return a
    r=subprocess.run(['ffmpeg','-v','error','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-af',af,'-ar',str(SR),'-ac','1','-f','f32le','-'],input=a.astype(np.float32).tobytes(),capture_output=True,check=True).stdout;return np.frombuffer(r,np.float32).astype(np.float64)
def bq(x,f,lo=0,o=2):return sosfilt(butter(o,f,'high' if lo else 'low',fs=SR,output='sos'),x)
def loud(a): # K-weighted loudness of the voiced part only, dB
    k=lfilter([1.53512485958697,-2.69169618940638,1.19839281085285],[1,-1.69065929318241,.73248077421585],a);k=lfilter([1,-2,1],[1,-1.99004745483398,.99007225036621],k)
    h=SR//50;n=max(1,len(k)//h);p=np.array([np.mean(k[i*h:(i+1)*h]**2) for i in range(n)])+1e-12;return 10*np.log10(np.mean(p[p>p.max()*10**-2.5]))
def formants(a,q): # moves the spectral envelope (throat size) by ratio q, pitch untouched
    w=2048;hp=512;W=np.hanning(w+1)[:-1]**.5;x=np.r_[np.zeros(w),a,np.zeros(w*2)];n=(len(x)-w)//hp+1;X=np.fft.rfft(np.stack([x[i*hp:i*hp+w]*W for i in range(n)]),axis=1)
    c=np.fft.irfft(np.log(np.abs(X)+1e-7),axis=1);L=70;c[:,L:-L+1]=0;E=np.fft.rfft(c,axis=1).real;k=np.arange(E.shape[1])/q;i=np.minimum(k.astype(int),E.shape[1]-2);f=np.minimum(k-i,1);D=np.clip(E[:,i]*(1-f)+E[:,i+1]*f-E,-2.1,2.1);D[:,:4]=0
    Y=np.fft.irfft(X*np.exp(D),axis=1)*W;o=np.zeros(len(x))
    for j in range(n):o[j*hp:j*hp+w]+=Y[j]
    return o[w:w+len(a)]/2
def shift(a,semi=0,formant=1.): # pitch by semitones (rubberband, envelope kept), formants by ratio; length unchanged
    n=len(a)
    if abs(semi)>.05:a=ff(a,f'rubberband=pitch={2**(semi/12):.6f}:formant=preserved:transients=smooth');a=np.r_[a,np.zeros(max(0,n-len(a)))][:n]
    return formants(a,formant) if abs(formant-1)>.005 else a
_IR={}
def ir(room):
    if room in _IR:return _IR[room]
    q=RM[room];n=int((q['rt']*1.2+.3)*SR);h=np.zeros((n,2));r=np.random.default_rng(11)
    for ms,g,p in q['er']:i=int(ms*SR/1000);h[i]+=[g*np.sqrt((1-p)/2),g*np.sqrt((1+p)/2)]
    i0=int(q['er'][0][0]*SR/1000);k=np.arange(n-i0)/SR;h[i0:]+=r.standard_normal((n-i0,2))*(10**(-3*k/q['rt'])*(1-np.exp(-k*250)))[:,None]*q['tail']*.06
    h=np.stack([bq(bq(h[:,c],q['lp']),180,1) for c in(0,1)],1);h/=np.sqrt((h**2).sum()/2);_IR[room]=h;return h
def phone(a): # handset: 300-3400 Hz, 8 kHz sampling, mu-law grit, small line noise
    a=a/max(1e-6,np.abs(a).max());x=ff(a,'highpass=f=320:p=2,highpass=f=320:p=2,lowpass=f=3300:p=2,lowpass=f=3300:p=2,equalizer=f=1700:t=q:w=1:g=5,acompressor=threshold=-24dB:ratio=5:attack=3:release=60:makeup=3,aresample=8000,aresample=48000')
    x=np.r_[x,np.zeros(max(0,len(a)-len(x)))][:len(a)];x/=max(1e-6,np.abs(x).max());m=np.sign(x)*np.log1p(255*np.abs(x))/np.log(256);m=np.round(m*48)/48;x=np.sign(m)*(256**np.abs(m)-1)/255
    return bq(bq(x+np.random.default_rng(3).standard_normal(len(x))*.0016,3600,o=4),280,1,4)
def process(a,who,room,tag='',base=-20.,**o):
    """mono in -> stereo out (longer than the input by the reverb tail). base = loudness of a 'normal' line, tags move it -5..+4 dB"""
    c=CH.get(who,CH['_']);room=room if room in RM else 'ghar';q=RM[room];n=len(a);a=a*np.minimum(1,np.minimum(np.arange(n)/240,(n-np.arange(n))/720))
    a=shift(a,o.get('semi',0),o.get('formant',c['formant']));lv=o.get('lvl',level(tag));d=float(o.get('dist',.25 if lv<4 else .45));a=a*10**((-20-loud(a))/20)
    if o.get('phone'):y=phone(a);y*=10**((base+lv-1.5-loud(y))/20);wet=-26
    else:
        y=ff(a,','.join(x for x in('highpass=f=85',c['eq'],q['dry'],'deesser=i=0.35:m=0.5:f=0.5','acompressor=threshold=-22dB:ratio=2.5:attack=8:release=120:knee=6',f'lowpass=f={int(16000-9000*max(0,d-.25))}') if x))
        y=np.r_[y,np.zeros(max(0,n-len(y)))][:n];y*=10**((base+lv-4*max(0,d-.25)-loud(y))/20);wet=q['wet']+(3 if lv>=4 else -3 if lv<=-5 else 0)+10*max(0,d-.25)
    h=ir(room);w=np.stack([fftconvolve(y,h[:,i]) for i in(0,1)],1)*10**(wet/20);p=float(o.get('pan',0))*.5;out=w;out[:n,0]+=y*np.sqrt(1-p);out[:n,1]+=y*np.sqrt(1+p);k=np.abs(out)>.7;out[k]=np.sign(out[k])*(.7+.25*np.tanh((np.abs(out[k])-.7)/.25));return out # only peaks above -3 dB are rounded
def voice_track(EP,N,fx=None):
    """returns (stereo voice track, duck key 0..1 that is the same for a whisper and a shout)"""
    TL=json.load(open(EP+'/build/timeline.json'));ST=json.load(open(EP+'/story.json'));SH={s['id']:s for s in ST['shots']};LL={l['id']:l for s in ST['shots'] for l in s.get('lines',[])};V=np.zeros((N,2));K=np.zeros(N)
    for d in TL['lines']:
        l=LL[d['id']];room=SH[d['shot']].get('room',ST.get('room','ghar'));o=dict(phone=d['who'] in ST.get('phone_voices',[]));o.update(l.get('fx',{}));o.update((fx or {}).get(d['id'],{}));f=f"{EP}/build/vt/{d['id']}.wav";a=read(f if os.path.exists(f) else f"{EP}/build/vo/{d['id']}.wav")
        y=process(a,d['who'],o.pop('room',room),l.get('tag',''),**o);i=max(0,int(d['t0']*SR));y=y[:max(0,N-i)];V[i:i+len(y)]+=y
        e=np.sqrt(np.maximum(0,bq(a**2,8)));e/=np.percentile(e,90)+1e-9;e=np.clip(e*1.6,0,1)[:N-i];K[i:i+len(e)]=np.maximum(K[i:i+len(e)],e)
    K=lfilter([1-np.exp(-1/(.12*SR))],[1,-np.exp(-1/(.12*SR))],K);return V,np.clip(K*1.15,0,1)
# ---- take picker ----
def f0track(a,lo=75,hi=650):
    def run(x,lo,hi,sr=12000):
        w=int(.045*sr);hp=int(.01*sr);o=[];pk=np.abs(x).max();win=np.hanning(w);R0=np.fft.irfft(np.abs(np.fft.rfft(win,2*w))**2)[:w];A=int(sr/hi);B=min(w-2,int(sr/lo));lag=np.arange(A,B)
        for i in range(0,len(x)-w,hp):
            s=x[i:i+w]-x[i:i+w].mean()
            if np.sqrt(np.mean(s**2))<.05*pk:continue
            r=np.fft.irfft(np.abs(np.fft.rfft(s*win,2*w))**2)[:w];r=r/r[0]*(R0[0]/np.maximum(R0,R0[0]*.05));j=int(np.argmax(r[A:B]-.04*np.log2(lag/A)))
            if r[A+j]>.5:o.append(sr/(A+j))
        return np.array(o)
    x=ff(a,'aresample=12000,aresample=48000')[::4];f=run(x,lo,hi)
    if len(f)>8:q1,q3=np.percentile(f,[25,75]);f=run(x,max(lo,.72*q1),min(hi,1.9*q3)) # second pass kills octave jumps
    return f
def syl(dv):
    M='ािीुूृेैोौॉॅ';V='अआइईउऊएऐओऔऑ';n=0
    for w in dv.split():
        w=[c for c in w if '\u0900'<=c<='\u097f' and c not in '।॥़ंँ'];k=0
        for i,c in enumerate(w):
            nx=w[i+1] if i+1<len(w) else ''
            k+=c in V or ('क'<=c<='ह' and (nx in M if nx else k==0) or ('क'<=c<='ह' and nx!='' and nx not in M and nx!='्'))
        n+=max(1,k)
    return n
def stats(a,dv):
    h=SR//100;e=np.array([np.sqrt(np.mean(a[i*h:(i+1)*h]**2)) for i in range(len(a)//h)])+1e-9;db=20*np.log10(e);v=db>np.percentile(db,97)-30;i=np.where(v)[0];run=m=0;pz=0
    for x in v[i[0]:i[-1]]:
        if x:pz+=run*(run>=15);m=max(m,run);run=0
        else:run+=1
    sp=(i[-1]-i[0]+1)/100;f=f0track(a);f=f if len(f)>4 else np.array([1.]);return dict(f0=float(np.median(f)),rng=float(12*np.log2(np.percentile(f,95)/np.percentile(f,5))),rate=syl(dv)/max(.1,sp-pz/100),gap=m/100,clip=float(np.mean(np.abs(a)>.985)*100),sec=sp)
def score(s,who,tag):
    lv=level(tag);t=(tag or '').lower();whis='whisper' in t;want=CH.get(who,CH['_'])['f0']*2**({4:8,2:4,0:1,-1:0,-3:-1,-5:0}[lv]/12);rate={4:5.6,2:5.6,0:5.0,-1:5.0,-3:3.9,-5:5.0}[lv];rg={4:9,2:11,0:9,-1:8,-3:7,-5:4}[lv]
    return -(0 if whis else 1.0*max(0,abs(12*np.log2(s['f0']/want))-2))-3*abs(np.log2(s['rate']/rate))*2-.5*max(0,rg-s['rng'])-.4*max(0,s['rng']-rg-7)-6*max(0,s['gap']-.45)-20*s['clip']
if __name__=='__main__':
    m=sys.argv[1] if len(sys.argv)>1 else ''
    if m=='mix':
        EP,out=sys.argv[2].rstrip('/'),sys.argv[3];fx=json.load(open(sys.argv[5])) if len(sys.argv)>5 else None;N=int(json.load(open(EP+'/build/timeline.json'))['dur']*SR);V,K=voice_track(EP,N,fx);wavfile.write(out,SR,(np.clip(V,-1,1)*32767).astype(np.int16));np.save(out+'.duck.npy',K[::480].astype(np.float32));print('voice track',round(N/SR,1),'s, peak',round(20*np.log10(np.abs(V).max()),1),'dBFS')
    elif m=='one':
        a=read(sys.argv[2]);o={k:float(v) for k,v in(x.split('=') for x in sys.argv[7:])};y=process(a,sys.argv[4],sys.argv[5],sys.argv[6],**o);wavfile.write(sys.argv[3],SR,(np.clip(y,-1,1)*32767).astype(np.int16))
    elif m=='pick':
        R=[]
        for f in sys.argv[5:]:s=stats(read(f),sys.argv[2]);R.append((score(s,sys.argv[3],sys.argv[4]),f,s))
        for q,f,s in sorted(R,key=lambda r:-r[0]):print(f"{q:7.2f}  {os.path.basename(f):24} "+' '.join(f'{k}={v:.2f}' for k,v in s.items()))
    else:sys.exit(__doc__)
