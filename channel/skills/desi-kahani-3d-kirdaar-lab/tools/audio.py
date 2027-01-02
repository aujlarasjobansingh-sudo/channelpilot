"""python3 audio.py <episode> : story.json + plan.json (sounds) + voices -> build/mix.wav (stereo, -14 LUFS, true peak <= -1.2 dB).
plan.json: amb {shot:[place,dB]}, sfx [[time,name,dB,{..}]], score [[time,music|null,{..}]]. Time = "shot+0.3", "shot.end-0.2", "line:id", "line:id.end". Sound names: see soundkit.py. Made by Kirdaar Lab."""
import sys,os,json,re,numpy as np
H=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,H)
import soundkit as K,voicefx as VF
EP=sys.argv[1].rstrip('/');TL=json.load(open(EP+'/build/timeline.json'));ST=json.load(open(EP+'/story.json'));P=json.load(open(EP+'/plan.json')) if os.path.exists(EP+'/plan.json') else {}
S={n:(a,b) for n,a,b in TL['shots']};LN={l['id']:l for l in TL['lines']}
VF.RM.setdefault('bazaar',VF.RM['sadak']);VF.RM.setdefault('hosp',dict(er=[(9,.55,-.6),(15,.5,.7),(24,.4,-.3),(37,.34,.5),(52,.25,-.8)],rt=.75,tail=.34,lp=5200,wet=-12.5,dry=''))
def ref(r):
    if not isinstance(r,str):return float(r)
    m=re.match(r'^(line:)?([\w-]+?)(\.end)?([+-][\d.]+)?$',r.strip());o=float(m[4] or 0);return ((LN[m[2]]['t1' if m[3] else 't0']) if m[1] else S[m[2]][1 if m[3] else 0])+o
def key(**k): # a car key on its ring: two or three small bright hits
    r=np.random.default_rng(5);o=K.Z(.9)
    for t,f,g in((0,2950,1.),(.055,3720,.7),(.13,3300,.5),(.21,4100,.25)):K.add(o,K.pan(K._ping(r,f*(1+.01*r.random()),.5,1.6)+K._ping(r,f*1.47,.5,3.)*.5,.15*(r.random()-.5)),t,g)
    return K.level(K.verb(o,'room',.12),-21,.1)
def scratch(d=1.5,**k): # pen on card
    r=np.random.default_rng(8);n=int(d*K.SR);e=np.abs(np.sin(np.arange(n)/K.SR*21+2*np.sin(np.arange(n)/K.SR*5)))**.7;x=K.bp(r.standard_normal(n),1800,6500)*e;return K.level(K.pan(K.fade(x,.02,.05)),-31,.2)
OWN={'KEY':key,'SCRATCH':scratch}
M=K.Mix((int(TL['dur']*K.SR)+.01)/K.SR);D=dict(ghar='fan',raat='night',sadak='road_night',gaadi='car_inside',baarish='road_night',bazaar='bazaar',hosp='hospital');R={s['id']:s.get('room',ST.get('room','ghar')) for s in ST['shots']};runs=[]
for n,(a,b) in S.items():
    am,g=P.get('amb',{}).get(n,[D.get(R[n],'room'),0])
    if runs and runs[-1][2:]==[am,g] and abs(runs[-1][1]-a)<.01:runs[-1][1]=b
    else:runs.append([a,b,am,g])
M.bed([r for r in runs if r[2]])
for q in P.get('sfx') or [[s['at'],K.OLD[s['s']][0],0,{**K.OLD[s['s']][1],**({'d':s['d']} if 'd' in s else {})}] for s in ST.get('sfx',[]) if s['s'] in K.OLD]:
    k=dict(q[3]) if len(q)>3 else {};M.put(OWN[q[1]](**k) if q[1] in OWN else q[1],ref(q[0]),q[2] if len(q)>2 else 0,**({} if q[1] in OWN else k))
# recorded music: plan.json "tracks": [[start, end, file in music/, seconds into the file, LUFS, {in, out}]]. Start the file on a phrase (a clear note after a pause), end on a cut or on a dying phrase
def track(f,at,d,lv,fi,fo):
    import subprocess;from scipy.signal import fftconvolve
    x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-ss',str(max(0,at-.03)),'-t',str(d+.03),'-i',f'{EP}/music/{f}','-ac','2','-ar',str(K.SR),'-f','f32le','-'],stdout=subprocess.PIPE,check=True).stdout,np.float32).reshape(-1,2).astype(float)
    w=int(.9*K.SR);e=np.sqrt(fftconvolve(np.pad((x**2).mean(1),(w//2,w-w//2-1),'reflect'),np.hanning(w)/np.hanning(w).sum(),'valid').clip(0))+1e-5;r=e/np.sqrt((e**2).mean());x=x*np.clip(r,.12,4)[:,None]**-.55   # soft notes come up, loud ones down
    x=x*K.db(lv-K.lufs(x));n=len(x);i,o=min(n,int(fi*K.SR)),min(n,int(fo*K.SR))
    if i:x[:i]*=(np.sin(np.linspace(0,np.pi/2,i))**2)[:,None]
    if o:x[-o:]*=(np.cos(np.linspace(0,np.pi/2,o))**2)[:,None]
    return x
for c in P.get('tracks',[]):
    o=dict(c[5]) if len(c)>5 else {};t0,t1=ref(c[0]),min(ref(c[1]),TL['dur']);K.add(M.mu,track(c[2],c[3],t1-t0,c[4],o.get('in',.02),o.get('out',.8)),max(0,t0-.03))
if P.get('score'):M.score([(ref(c[0]),c[1],*c[2:3]) for c in P['score']])
V,_=VF.voice_track(EP,M.n);M.vo=V*K.db(4)
y,st=M.render(stems=True,fout=ST.get('fadeOut',.6));K.save(EP+'/build/mix.wav',y)
vo=st['voice'];rest=y*0+st['fx']+st['music']+st['amb'];d=[]
for l in TL['lines']:
    i,j=int(l['t0']*K.SR),int(l['t1']*K.SR);d.append((round(float(10*np.log10((vo[i:j]**2).mean()/(rest[i:j]**2).mean())),1),l['id']))
print('mix ready',round(len(y)/K.SR,1),'s  LUFS',round(K.lufs(y),1),'TP',round(K.truepeak(y),1),' voice over the rest, lowest dB:',sorted(d)[:8])
if '--stems' in sys.argv:[K.save(f'{EP}/build/stem_{k}.wav',v*.5) for k,v in st.items()]
