# voice + own beat + CC0 hits -> out/reel/mix.wav
import numpy as np, subprocess, sys
from scipy.signal import butter, sosfilt
SR=44100;D=59.6;N=int(SR*D);R=np.random.default_rng(4)
def load(f): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout,np.float32).astype(float)
voice=np.zeros(N);v=load(sys.argv[1]);voice[:len(v)]=v[:N]
fx=np.zeros((N,2));mu=np.zeros((N,2))
def put(b,x,t,g=1,pan=0):
    i=int(t*SR)
    if i<0:x=x[-i:];i=0
    x=x[:N-i]
    if len(x):b[i:i+len(x),0]+=x*g*np.sqrt((1-pan)/2)*1.41;b[i:i+len(x),1]+=x*g*np.sqrt((1+pan)/2)*1.41
C={}
def s(n):
    if n not in C:
        x=load(f'assets/sfx/{n}.flac');C[n]=x/np.abs(x).max()
    return C[n]
def hit(n,t,g,pan=0):  # peak lands on t
    x=s(n);put(fx,x,t-min(np.abs(x).argmax()/SR,1.9),g,pan)
f=lambda x,k,ty:sosfilt(butter(2,k,ty,fs=SR,output='sos'),x)
# music: 140 bpm, A minor, dark and bouncy
B=60/140;T=lambda d:np.arange(int(d*SR))/SR
t=T(.3);kick=np.sin(2*np.pi*(48*t+ 9*(1-np.exp(-t*30))))*np.exp(-t*11)
t=T(.18);clap=f(R.normal(size=len(t)),[900,6000],'band')*np.exp(-t*24);hat=f(R.normal(size=int(.05*SR)),7000,'high')*np.exp(-T(.05)*90)
note=lambda m:440*2**((m-69)/12)
def pluck(m,d=.28):
    t=T(d);w=sum(np.sin(2*np.pi*note(m)*k*t)/k*np.exp(-t*(7+5*k)) for k in(1,2,3,4));return w*(1-np.exp(-t*400))
def bass(m,d):
    t=T(d);return np.tanh(2.2*np.sin(2*np.pi*note(m)*t)+.5*np.sin(4*np.pi*note(m)*t))*np.minimum(1,(d-t)*30)*(1-np.exp(-t*200))
root=[33,33,29,31];ch=[[69,72,76,81],[69,72,76,84],[65,69,72,77],[67,71,74,79]]
quiet=lambda x:x<.95 or 6.45<x<7.0 or 33.0<x<34.0 or 38.2<x<38.56 or x>53.9
for i in range(int(D/(B/2))):
    x=.98+i*B/2;b=i//2;br=(b//4)%4
    if x>57.6 or quiet(x):continue
    full=x>7 and not 15.9<x<18.5 and not 27.1<x<29.2
    if i%2==0 and (b%4==0 or full and b%4 in(2,)) or (full and i%8==5):put(mu,kick,x,.9)
    if i%8==4:put(mu,clap,x,.34)
    if full:put(mu,hat,x,.10 if i%2 else .17,.25)
    if i%8 in(0,3,6):put(mu,bass(root[br],B*(1.3 if i%8 else 1.4)),x,.30)
    put(mu,pluck(ch[br][[0,2,1,3,2,1,3,2][i%8]]),x,.15,.4*(-1)**i)
for k in range(8):   # heartbeat before the punch
    x=54+k*.45
    if x<57.4:put(mu,kick,x,.8);put(mu,kick,x+.14,.45)
t=T(2.4);put(mu,sum(np.sin(2*np.pi*note(m)*t) for m in(33,45,52))*np.exp(-t*1.6),57.68,.3)
# hits
for x,g in[(.16,1),(7.0,.8),(19.33,.75),(20.12,.75),(34.02,.9),(39.02,.6),(50.36,.7),(57.68,1.1)]:hit('impact-deep-hard',x,.55*g);hit('cinematic-metal-big',x,.22*g);hit('boom-hit-strong',x,.42*g)
for x in[39.42,48.42,17.3,58.32]:hit('impact-heavy-soft',x,.4)
for x in[.92,6.06,7.62,11.15,15.95,18.6,21.7,27.08,33.1,34.8,38.45,42.35,45.27,51.65,53.98]:hit('whoosh-medium-hard',x,.34,(-1)**int(x*7)*.3)
for x in[3.95,9.28,16.55,18.1,24.35,29.25,43.6,47.65,49.0,52.95]:hit('whoosh-slow-soft',x,.3)
for x in[1.75,8.5,11.55,12.9,13.5,14.6,15.02,22.45,27.95,37.65,40.45,42.6,46.0,47.15,49.25]+[20.66+i*.13 for i in range(3)]:hit('impact-light-firm',x,.3)
for x in[24.72,35.42,36.12,36.62,37.42,44.45,44.85,48.42,52.6,53.2,26.07]:hit('click-button-firm',x,.42)
for k in range(9):put(fx,s('foley-plastic-slide')[:3000],2.5+.6*(k/9)**1.6,.25)
for a,b in[(3.98,5.0),(9.32,10.4)]:                       # counter ticks slow down, then ding
    for k in range(22):put(fx,hat,a+(b-a)*(k/22)**1.5,.5,(-1)**k*.3)
    put(fx,pluck(81,.6)+pluck(88,.6),b+.05,.22)
for a,n,d in[(25.0,20,.95),(29.3,28,3.35),(47.86,5,.5)]:
    for k in range(n):put(fx,s('mechanical-switch-heavy')[:5000],a+d*k/n+R.uniform(-.01,.01),.16,R.uniform(-.3,.3))
for x in[26.1,37.65,44.85]:put(fx,pluck(76,.5),x,.2);put(fx,pluck(83,.6),x+.08,.2)
for x in[34.0,38.56,57.62]:hit('riser-2s-strong',x-.03,.32)
hit('bass-rumble-short',57.0,.4)
# voice on top: duck the bed under it
v=f(voice,80,'high');e=np.sqrt(f(v**2,6,'low').clip(0));du=1-.62*np.clip(e/.09,0,1)
rms=lambda x:np.sqrt((x**2).mean());mu*=.08/rms(mu);fx*=1.4;vv=v/rms(v)*.16
L=np.zeros((N,2));L+=vv[:,None];L+=mu*du[:,None];L+=fx*(.62*(.45+.55*du))[:,None]
L[-int(.12*SR):]*=np.linspace(1,0,int(.12*SR))[:,None]
print('voice/bed dB while speaking',20*np.log10(rms(vv[e>.05])/rms(((mu+0)*du[:,None]+fx*(.62*(.45+.55*du))[:,None])[e>.05])))
import wave
L=np.tanh(L*1.0/.95)*.95;L/=max(1,np.abs(L).max()/.97)
w=wave.open('out/reel/mix.wav','w');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((L*32767).astype('<i2').tobytes())
