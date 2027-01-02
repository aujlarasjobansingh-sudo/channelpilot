"""Desi Kahani 3D - made by Kirdaar Lab.   python3 tools/check_video.py <video.mp4> [episode]
Level 3: looks at the finished file. Lag (repeated or frozen frames), single-frame flashes, flicker, black frames, dark faces, playback problems, sound level, gaps. Also makes review sheets to look at."""
import sys,os,json,subprocess,re,numpy as np
F=sys.argv[1];EP=sys.argv[2].rstrip('/') if len(sys.argv)>2 else None;OUT=[]
say=lambda sev,t,m,fix:OUT.append((sev,t,m,fix))
P=json.loads(subprocess.check_output(['ffprobe','-v','error','-show_streams','-show_format','-of','json',F]));V=next(s for s in P['streams'] if s['codec_type']=='video');A=next((s for s in P['streams'] if s['codec_type']=='audio'),None)
fps=eval(V['r_frame_rate'].replace('/','/1.0/') if V['r_frame_rate'].count('/')>1 else V['r_frame_rate']);dur=float(P['format']['duration'])
W,H=(160,90) if int(V['width'])>int(V['height']) else (90,160)
raw=subprocess.Popen(['ffmpeg','-v','error','-i',F,'-vf',f'scale={W}:{H}:flags=area,format=gray','-f','rawvideo','-'],stdout=subprocess.PIPE).stdout.read();X=np.frombuffer(raw,np.uint8).reshape(-1,H,W).astype(np.float32);n=len(X)
d=np.abs(X[1:]-X[:-1]).mean((1,2));mx=np.abs(X[1:]-X[:-1]).max((1,2));d2=np.abs(X[2:]-X[:-2]).mean((1,2));m=X.mean((1,2))
cuts=set();TL=None
if EP and os.path.exists(EP+'/build/timeline.json'):TL=json.load(open(EP+'/build/timeline.json'));cuts={round(s[1]*fps) for s in TL['shots']}
near=lambda i:any(abs(i-c)<=1 for c in cuts)
# --- lag
md=np.array([np.median(d[max(0,i-4):i+5]) for i in range(len(d))]);hi=np.array([np.percentile(d[max(0,i-4):i+5],70) for i in range(len(d))])
same=(mx<1.0)|((d<.30*hi)&(hi>.15)&(d<.25));same[[i for i in range(len(d)) if near(i) or near(i+1)]]=False;k=int(same.sum())   # a repeated frame, also after compression
if k>n*.04:say('GALTI',float(np.argmax(same))/fps,f'{k} frames pichhle jaise hi hain ({100*k/n:.0f}%): video atakti dikhegi','har shot mein push/orbit do, 30 fps par render karo')
run=0
for i,s in enumerate(same):
    run=run+1 if s else 0
    if run==int(.7*fps):say('GALTI',i/fps,'0.7 second se tasveer jami hui hai','push/orbit ya koi harkat do')
for i in range(1,len(d)-1):
    if d[i-1]>2.2 and d[i]>2.2 and d2[i-1]<.40*min(d[i-1],d[i]) and not near(i):say('GALTI',i/fps,'Ek frame ki jhalak (flash) aati hai','us frame ko dobara render karo; shot mein sab kuch khud set hona chahiye')
f=m-np.convolve(np.pad(m,4,'edge'),np.ones(9)/9,'valid');bad=[i for i in range(6,n-6) if not any(near(j) for j in range(i-5,i+6)) and np.sum(np.diff(np.sign(f[i-5:i+6]))!=0)>=8 and np.abs(f[i-5:i+6]).max()>1.2]
if bad:say('DEKHO',bad[0]/fps,f'Roshni jhilmila rahi hai ({len(bad)} frames)','light dheere badlo')
bl=np.where(m<7)[0]
if len(bl)>3:say('GALTI',bl[0]/fps,f'{len(bl)} frames bilkul kaale hain','light badhao')
dk=np.where(m<26)[0]
if len(dk)>fps:say('DEKHO',dk[0]/fps,f'{len(dk)/fps:.1f} s bahut andhera hai','phone par dikhna chahiye: dim badhao ya point light do')
# --- file
if min(abs(fps-30),abs(fps-60))>.01 or V['avg_frame_rate']!=V['r_frame_rate']:say('GALTI',0,f"Frame rate barabar nahi ({V['avg_frame_rate']})",'dobara encode karo')
if V.get('pix_fmt')!='yuv420p':say('GALTI',0,'pix_fmt '+V.get('pix_fmt','?'),'yuv420p chahiye, warna phone par nahi chalegi')
with open(F,'rb') as fh:h=fh.read(64)
if b'moov' not in h[:64] and h.find(b'mdat')>=0:say('GALTI',0,'faststart nahi hai: online ruk kar chalegi','-movflags +faststart')
pk=subprocess.check_output(['ffprobe','-v','error','-select_streams','v','-show_entries','packet=pts_time,size','-of','csv=p=0',F],text=True);S=np.zeros(int(dur)+2)
for l in pk.split():
    q=l.split(',');S[int(float(q[0]))]+=int(q[1])*8/1e6
if S.max()>24:say('GALTI',int(S.argmax()),f'Ek second mein {S.max():.0f} Mbit: kamzor phone par atkegi','-maxrate 16M -bufsize 24M')
if abs(n/fps-dur)>.25:say('GALTI',0,f'Picture {n/fps:.2f} s, file {dur:.2f} s','audio aur frames ki lambai milao')
# --- sound
if not A:say('GALTI',0,'Awaaz nahi hai','audio.py chalao')
else:
    t=subprocess.run(['ffmpeg','-hide_banner','-nostats','-i',F,'-vn','-af','ebur128=peak=true,silencedetect=n=-52dB:d=1.6','-f','null','-'],capture_output=True,text=True).stderr
    I=float(re.findall(r'I:\s+(-?[\d.]+) LUFS',t)[-1]);pkv=float(re.findall(r'Peak:\s+(-?[\d.]+)',t)[-1])
    if not -16<=I<=-12:say('GALTI',0,f'Awaaz {I} LUFS hai','-14 ke paas rakho')
    if pkv>-.3:say('GALTI',0,f'Awaaz phat sakti hai (peak {pkv} dB)','limiter -1 dB')
    for s in re.findall(r'silence_start: ([\d.]+)',t):
        if float(s)<dur-1:say('DEKHO',float(s),'1.6 s se zyada poori khamoshi','room sound ya music do')
if TL:
    if abs(TL['dur']-dur)>.3:say('GALTI',0,f"Video {dur:.1f} s, story {TL['dur']:.1f} s",'dobara final chalao')
    for l in TL['lines']:
        if l.get('words') and abs(l['words'][0][1]-l['t0'])>.45:say('DEKHO',l['t0'],f"Line {l['id']}: caption awaaz se alag shuru hota hai",'voices.py retime')
OUT.sort(key=lambda o:(o[0]!='GALTI',o[1]))
for s,t,mm,fx in OUT:print(f'L3 {s} [{t:.2f}s] {mm} -> {fx}')
print(f"{os.path.basename(F)}: {V['width']}x{V['height']}, {fps:g} fps, {dur:.1f} s, {n} frames, jame hue {k}, peak {S.max():.0f} Mbit/s"+(f', {I} LUFS' if A else '')+f" | {sum(o[0]=='GALTI' for o in OUT)} galti, {sum(o[0]=='DEKHO' for o in OUT)} dekhne layak")
# --- review sheets: 2 pictures per second, 24 per sheet
D=os.path.join(EP or os.path.dirname(F),'build','review_'+os.path.splitext(os.path.basename(F))[0]);os.makedirs(D,exist_ok=True)
for q in os.listdir(D):os.remove(os.path.join(D,q))
w,tile=(420,'4x6') if W>H else (300,'8x3')
subprocess.run(['ffmpeg','-y','-v','error','-i',F,'-vf',f'fps=2,scale={w}:-2,tile={tile}:padding=4','-q:v','4',D+'/sheet_%02d.jpg'],check=True);print('Dekhne ke liye:',D)
sys.exit(2 if any(o[0]=='GALTI' for o in OUT) else 0)
