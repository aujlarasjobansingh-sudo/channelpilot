"""Join raw voice parts, shorten pauses (no speed change), then polish: HPF, de-mud EQ, presence, de-ess, compression, -14 LUFS."""
import numpy as np, soundfile as sf, subprocess, sys
SR=48000; parts=["vo/raw/voice_1.wav","vo/raw/voice_2.wav"]
def load(p):
    subprocess.run(["ffmpeg","-loglevel","error","-y","-i",p,"-ar",str(SR),"-ac","1","/tmp/_v.wav"],check=True)
    return sf.read("/tmp/_v.wav",dtype="float32")[0]
MAXGAP=.28; MIN=.10   # pauses longer than MAXGAP become MAXGAP (sentence breaks keep a short breath)
out=[]
for k,p in enumerate(parts):
    x=load(p); hop=480; n=len(x)//hop
    e=np.array([np.sqrt(np.mean(x[i*hop:(i+1)*hop]**2)) for i in range(n)])
    thr=10**(-45/20); sp=e>thr
    # fill tiny holes (<60ms) inside speech
    i=0; segs=[]
    while i<n:
        if sp[i]:
            j=i
            while j<n and sp[j]: j+=1
            segs.append([i,j]); i=j
        else: i+=1
    m=[]
    for s in segs:
        if m and (s[0]-m[-1][1])*hop/SR<.06: m[-1][1]=s[1]
        else: m.append(s)
    pad=int(.04*SR)
    for a,(s,e2) in enumerate(m):
        a0=max(0,s*hop-pad); b0=min(len(x),e2*hop+pad)
        if a>0:
            gap=(s-m[a-1][1])*hop/SR
            g=min(gap,MAXGAP) if gap>MIN else gap
            out.append(np.zeros(int(max(0,g-.08)*SR),np.float32))
        seg=x[a0:b0].copy(); f=min(len(seg)//2,int(.01*SR))
        seg[:f]*=np.linspace(0,1,f); seg[-f:]*=np.linspace(1,0,f); out.append(seg)
    if k==0: out.append(np.zeros(int(.35*SR),np.float32))
y=np.concatenate(out); sf.write("vo/joined.wav",y,SR)
print("joined",round(len(y)/SR,1),"s")
af=("highpass=f=80,lowpass=f=15000,equalizer=f=250:t=q:w=1.2:g=-2.5,equalizer=f=3200:t=q:w=1.0:g=2.5,"
    "equalizer=f=10000:t=h:w=0.7:g=1.5,deesser=i=0.35,"
    "acompressor=threshold=-20dB:ratio=3:attack=8:release=120:makeup=3,"
    "alimiter=limit=0.89:level=disabled")
subprocess.run(["ffmpeg","-loglevel","error","-y","-i","vo/joined.wav","-af",af,"vo/polished_tmp.wav"],check=True)
subprocess.run(["ffmpeg","-loglevel","error","-y","-i","vo/polished_tmp.wav","-af","loudnorm=I=-14:TP=-1.5:LRA=9","-ar","48000","-ac","1","vo/voice_clean.wav"],check=True)
print("done")
