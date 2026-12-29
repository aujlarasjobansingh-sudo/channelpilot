"""Desi Kahani 3D - made by Kirdaar Lab.  python3 tools/audio.py <episode>  -> build/mix.wav  (music bed, room tone, sound effects, ducking, -14 LUFS)
All sounds are synthesised here, so there is nothing to license.  story.json: shot.mood = calm|tense|peak|relief|dukh|end, shot.room = ghar|raat|sadak|gaadi|baarish; sfx: [{"at":ref,"s":name,"g":1,"p":0,"d":seconds}]"""
import sys,json,re,subprocess,numpy as np
from scipy.io import wavfile
from scipy.signal import butter,sosfilt
EP=sys.argv[1].rstrip('/');ST=json.load(open(EP+'/story.json'));TL=json.load(open(EP+'/build/timeline.json'));sr=48000;DUR=TL['dur'];N=int(DUR*sr);rng=np.random.default_rng(5);t=np.arange(N,dtype=np.float64)/sr
S={n:(a,b) for n,a,b in TL['shots']};LN={d['id']:d for d in TL['lines']};SH={s['id']:s for s in ST['shots']}
def ref(r):
    if not isinstance(r,str):return float(r)
    m=re.match(r'^(line:)?([\w-]+?)(\.end)?([+-][\d.]+)?$',r.strip());o=float(m[4] or 0)
    if m[1]:l=LN[m[2]];return (l['t1'] if m[3] else l['t0'])+o
    return S[m[2]][1 if m[3] else 0]+o
def bp(x,lo,hi,o=2):return sosfilt(butter(o,[lo,hi],'band',fs=sr,output='sos'),x)
def lp(x,f,o=2):return sosfilt(butter(o,f,'low',fs=sr,output='sos'),x)
def T(d):return np.arange(int(d*sr))/sr
def nz(d):return rng.standard_normal(int(d*sr))
def tone(fs,d,a=.005,r=.02):k=T(d);return sum(np.sin(2*np.pi*f*k) for f in fs)*np.minimum(1,np.minimum(k/a,(d-k)/r).clip(0))
def ding(f,d=.7,dec=6):k=T(d);return (np.sin(2*np.pi*f*k)+.4*np.sin(2*np.pi*f*2.76*k)*np.exp(-k*9))*np.exp(-k*dec)*np.minimum(1,k*400)
def boom(f=44,d=1.):k=T(d);return np.sin(2*np.pi*(f*k+18*(1-np.exp(-k*14))/14))*np.exp(-k*4.5/d)
def thump(f=95):k=T(.16);return np.sin(2*np.pi*f*k*(1-k*1.5))*np.exp(-k*32)+.3*bp(nz(.16),200,900)*np.exp(-k*60)
def whoosh(d=.3,f0=500,f1=2000):
    n=int(d*sr);k=np.arange(n)/n;x=nz(d);o=np.zeros(n);q=np.linspace(0,1,9)
    for a,b in zip(q[:-1],q[1:]):c=f0*(f1/f0)**((a+b)/2);o+=bp(x,c*.7,c*1.4)*np.clip(1-np.abs(k-(a+b)/2)*8,0,1)
    return o*np.sin(np.pi*k)**1.5
def seqs(parts,d):
    o=np.zeros(int(d*sr))
    for at,x,g in parts:
        i=int(at*sr);x=x[:max(0,len(o)-i)];o[i:i+len(x)]+=x*g
    return o
def crack():k=T(.6);x=bp(nz(.6),2500,11000)*np.exp(-k*9);return x+seqs([(.02+.05*i+.02*rng.random(),ding(2400+rng.random()*3800,.16,26),.25) for i in range(9)],.6)
def bark():k=T(.22);f=430-900*k;return np.tanh(3*(np.sin(2*np.pi*np.cumsum(f)/sr)+.6*bp(nz(.22),400,1800)))*np.sin(np.pi*np.clip(k/.22,0,1))**.6
SFX={ # name: (maker(duration), base gain)
 'ring':(lambda d:seqs([(i*1.6+j*.13,ding([784,988,1175,988,784,988,1175,1568][j],.35,9),.5) for i in range(int(d/1.6)+1) for j in range(8)],d),.10,2.4),
 'vibrate':(lambda d:np.tanh(3*np.sin(2*np.pi*150*T(d)))*(np.sin(2*np.pi*1.1*T(d))>0),.035,1.8),
 'message':(lambda d:seqs([(0,ding(1318,.5),.7),(.11,ding(1760,.6),.7)],.8),.07,.8),'tap':(lambda d:thump(420)[:3000],.18,.1),'pop':(lambda d:np.sin(2*np.pi*760*T(.07)*(1+3*T(.07)))*np.exp(-T(.07)*60),.17,.1),
 'dialtone':(lambda d:tone([400,425,450],d),.02,.6),'cut':(lambda d:seqs([(i*.28,tone([480,620],.14),1) for i in range(3)],.9),.035,.9),'beep':(lambda d:tone([1000],.12),.05,.12),
 'doorbell':(lambda d:seqs([(0,ding(659,1.2,3),1),(.42,ding(523,1.4,3),1)],1.9),.13,1.9),'knock':(lambda d:seqs([(0,thump(150),1),(.20,thump(140),1.1),(.42,thump(155),.9)],.7),.55,.7),'bang':(lambda d:seqs([(0,thump(80),1),(.0,boom(60,.5),.7),(.02,bp(nz(.3),150,900)*np.exp(-T(.3)*14),.5)],.6),.55,.6),
 'door':(lambda d:bp(nz(.7),250,900)*np.sin(np.pi*T(.7)/.7)*(.5+.5*np.sin(2*np.pi*(24*T(.7)+30*T(.7)**2))),.09,.7),'latch':(lambda d:seqs([(0,ding(1900,.08,50),1),(.07,thump(240),.8)],.3),.22,.3),'keys':(lambda d:seqs([(i*.055+.02*rng.random(),ding(3000+2600*rng.random(),.14,30),.5) for i in range(int(d/.055))],d+.2),.045,.6),
 'steps':(lambda d:seqs([(i*.52,thump(88+8*(i%2)),1) for i in range(int(d/.52)+1)],d+.2),.20,2.),'run':(lambda d:seqs([(i*.29,thump(98+10*(i%2)),1) for i in range(int(d/.29)+1)],d+.2),.26,1.5),
 'whoosh':(lambda d:whoosh(.32),.30,.3),'boom':(lambda d:boom(),.42,1.),'sting':(lambda d:sum(np.sin(2*np.pi*f*T(1.3)+i) for i,f in enumerate([466,494,698,739]))*np.exp(-T(1.3)*3.2)*(1-np.exp(-T(1.3)*90)),.030,1.3),'riser':(lambda d:whoosh(d,250,4200)*np.linspace(.2,1,int(d*sr)),.5,1.4),
 'heartbeat':(lambda d:seqs([(i*.86+j*.24,boom(52,.28),1-.3*j) for i in range(int(d/.86)+1) for j in(0,1)],d),.34,2.6),'tick':(lambda d:seqs([(i*.5,ding(2300 if i%2 else 2700,.03,90),1) for i in range(int(d/.5))],d),.05,3.),
 'glass':(lambda d:crack(),.16,.6),'cloth':(lambda d:bp(nz(.5),400,3200)*np.sin(np.pi*T(.5)/.5)**2,.12,.5),'thud':(lambda d:seqs([(0,thump(60),1),(.03,thump(75),.6)],.4),.75,.4),'bark':(lambda d:seqs([(i*.42+(.1*(i%2)),bark(),1) for i in range(max(1,int(d/.42)))],d),.10,1.2),
 'horn':(lambda d:np.tanh(2*tone([415,523],d)),.06,.4),'truckhorn':(lambda d:np.tanh(3*tone([220,277,330],d)),.09,1.2),'engine':(lambda d:np.tanh(sum(np.sin(2*np.pi*38*k*T(d)+k)/k for k in range(1,12)))*np.minimum(1,np.minimum(T(d),d-T(d))*3),.09,3.),'brake':(lambda d:(np.sin(2*np.pi*np.cumsum(1500-520*T(d)/d)/sr)+.8*bp(nz(d),900,3500))*np.sin(np.pi*T(d)/d)**.7,.08,.6),
 'siren':(lambda d:np.tanh(1.6*np.sin(2*np.pi*np.cumsum(820+330*np.sin(2*np.pi*.62*T(d)-1.2))/sr))*np.minimum(1,np.minimum(T(d)/1.0,(d-T(d))/.8)),.07,3.5),'spark':(lambda d:bp(nz(d),1800,9000)*(rng.random(int(d*sr))>.985).astype(float)*6+.4*np.tanh(4*np.sin(2*np.pi*100*T(d)))*np.exp(-T(d)*3),.10,.8),'gas':(lambda d:bp(nz(d),3500,9500)*np.minimum(1,np.minimum(T(d),d-T(d))*5),.05,2.5),'fire':(lambda d:lp(nz(d),700)*.6+bp(nz(d),900,5000)*(rng.random(int(d*sr))>.996)*9,.10,3.),'thunder':(lambda d:lp(nz(3),160)*np.exp(-T(3)*1.4)*8,.35,3.),'chime':(lambda d:seqs([(i*.12,ding(f,.8,5),1) for i,f in enumerate((784,988,1318))],1.2),.05,1.2),
}
L=np.zeros(N);R=np.zeros(N)
def put(x,at,g,p=0):
    i=int(at*sr)
    if i<0:x=x[-i:];i=0
    if i>=N or not len(x):return
    x=x[:N-i];L[i:i+len(x)]+=x*g*(1-p);R[i:i+len(x)]+=x*g*(1+p)
def gain(tab,key,df):
    x=[];y=[]
    for n,(a,b) in S.items():v=tab.get(SH[n].get(key,df),0);x+=[a+.05,max(a+.06,b-.05)];y+=[v,v]
    return np.interp(t,x,y)
bed=nz(DUR+.01)[:N]
g=gain(dict(ghar=1,gaadi=.3),'room',ST.get('room','ghar'));L+=lp(bed,220)*.020*g;R+=lp(np.roll(bed,777),220)*.020*g # room tone
g=gain(dict(raat=1,sadak=.45),'room',ST.get('room','ghar'));cr=np.sin(2*np.pi*4300*t)*np.clip(np.sin(2*np.pi*17*t),0,1)*np.clip(np.sin(2*np.pi*.7*t+1),0,1);L+=cr*.008*g+bp(bed,200,700)*.012*g;R+=np.roll(cr,9000)*.008*g+bp(np.roll(bed,900),200,700)*.012*g
g=gain(dict(gaadi=1),'room',ST.get('room','ghar'));en=lp(np.tanh(sum(np.sin(2*np.pi*(33+.8*np.sin(t*.5))*k*t+k)/k for k in range(1,8))),260)*.05*g;L+=en;R+=en
g=gain(dict(baarish=1),'room',ST.get('room','ghar'));L+=bp(bed,900,8000)*.028*g;R+=bp(np.roll(bed,1500),900,8000)*.028*g
dr=(np.sin(2*np.pi*49*t)+.6*np.sin(2*np.pi*51.9*t)+.35*np.sin(2*np.pi*98.5*t))*.042*gain(dict(tense=1.1,peak=1.7,dukh=.5,calm=.1),'mood','tense');L+=dr;R+=dr
beat=60/ST.get('bpm',108)/2
for n,(a,b) in S.items():
    m=SH[n].get('mood','tense');gg={'tense':.55,'peak':1.0}.get(m,0);x=np.ceil(a/beat)*beat
    while gg and x<b-.05:
        i=int(round(x/beat));k=T(.16);f=[55,55,65.4,55,55,55,51.9,55][i%8];put(np.tanh(2.2*(np.sin(2*np.pi*f*k)+.5*np.sin(4*np.pi*f*k)))*np.minimum(1,k*200)*np.exp(-k*22),x,.095*gg);x+=beat
P=dict(calm=([220,277.2,329.6],.008),relief=([220,277.2,329.6,440],.013),end=([196,246.9,293.7,392],.014),dukh=([174.6,207.7,261.6],.012))
for n,(a,b) in S.items():
    if SH[n].get('mood') in P:
        ns,g=P[SH[n]['mood']];i0=int(max(0,a-.2)*sr);i1=min(N,int((b+.3)*sr));k=t[i0:i1];e=np.clip((k-a+.2)/.6,0,1)*np.clip((b+.3-k)/.5,0,1)
        for i,f in enumerate(ns):p=2*np.pi*f*k+.4*np.sin(2*np.pi*(4.6+i*.3)*k+i);y=(np.sin(p)+.3*np.sin(2*p))*e*g;L[i0:i1]+=y*(1.15 if i%2 else .85);R[i0:i1]+=y*(.85 if i%2 else 1.15)
for n in list(S)[1:]:
    if not SH[n].get('nocut'):put(whoosh(.22,500,1600),S[n][0]-.08,.10)
for q in ST.get('sfx',[]):
    if q['s'] not in SFX:sys.exit(f"sfx '{q['s']}' nahi hai. Yeh hain: {', '.join(SFX)}")
    f,g,d=SFX[q['s']];put(f(q.get('d',d)),ref(q['at']),g*q.get('g',1),q.get('p',0))
vo=np.zeros(N);wet=np.zeros(N);ph=ST.get('phone_voices',[])
for d in TL['lines']:
    if TL.get('voice')=='silent':break
    _,a=wavfile.read(f"{EP}/build/vo/{d['id']}.wav");a=a/32768.;a=sosfilt(butter(2,85,'high',fs=sr,output='sos'),a);a=a/np.sqrt(np.mean(a[np.abs(a)>.03*np.abs(a).max()]**2));a=np.tanh(a*.62)*.40
    if d['who'] in ph:a=.18*a+1.15*bp(a,380,2900)
    i=int(d['t0']*sr);a=a[:N-i];vo[i:i+len(a)]+=a
    for dl,g in((.043,.10),(.079,.06)):
        q=i+int(dl*sr);z=a[:max(0,N-q)];wet[q:q+len(z)]+=z*g
e=lp(np.abs(vo),6);duck=1-.52*np.clip(e/.10,0,1);fo=np.clip((DUR-t)/.35,0,1);x=np.tanh(np.c_[L*duck+vo+lp(wet,2600),R*duck+vo+lp(wet,2600)]*fo[:,None]*.9)
wavfile.write(EP+'/build/mix0.wav',sr,(np.clip(x,-1,1)*32767).astype(np.int16))
r=subprocess.run(['ffmpeg','-hide_banner','-i',EP+'/build/mix0.wav','-af','loudnorm=I=-14:TP=-1.2:LRA=11:print_format=json','-f','null','-'],capture_output=True,text=True).stderr;j=json.loads(r[r.rindex('{'):r.rindex('}')+1])
subprocess.run(['ffmpeg','-y','-v','error','-i',EP+'/build/mix0.wav','-af',f"loudnorm=I=-14:TP=-1.2:LRA=11:measured_I={j['input_i']}:measured_TP={j['input_tp']}:measured_LRA={j['input_lra']}:measured_thresh={j['input_thresh']}:offset={j['target_offset']}:linear=true",'-ar','48000',EP+'/build/mix.wav'],check=True);print('mix ready',round(DUR,1),'s')
