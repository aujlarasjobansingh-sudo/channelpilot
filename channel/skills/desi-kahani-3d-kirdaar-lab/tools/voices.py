"""Desi Kahani 3D - made by Kirdaar Lab.
python3 tools/voices.py <episode> check            key + credits + how many characters this script needs
python3 tools/voices.py <episode> eleven           ElevenLabs voices (only new or changed lines are generated)
python3 tools/voices.py <episode> files            use your own recordings: <episode>/voice/<line id>.wav|mp3|m4a
python3 tools/voices.py <episode> silent           no voice, timing guessed from the text (for previews)
Writes <episode>/build/timeline.json. The key is read from the environment variable ELEVENLABS_API_KEY; it is never printed or saved."""
import sys,os,json,base64,subprocess,hashlib,urllib.request,urllib.error,numpy as np
from scipy.io import wavfile
EP=sys.argv[1].rstrip('/');mode=sys.argv[2] if len(sys.argv)>2 else 'eleven';SR=48000
subprocess.run([sys.executable,os.path.join(os.path.dirname(os.path.abspath(__file__)),'people.py'),EP],check=True)
ST=json.load(open(EP+'/story.json'));B=EP+'/build';os.makedirs(B+'/vo',exist_ok=True)
DEF=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'voice_cast.json')))
API='https://api.elevenlabs.io/v1'
def who(w):
    q=ST.get('cast',{}).get(w,{});c=dict(DEF.get(q.get('like',w),DEF['_']));c.update({k:v for k,v in q.items() if k in('name','color','voice')});return c
LN=[(s,l) for s in ST['shots'] for l in s.get('lines',[])]
ids=[l['id'] for _,l in LN];assert len(set(ids))==len(ids),'line id do baar aaya hai'
for _,l in LN:
    if len(l['ro'].split())!=len(l['dv'].split()):sys.exit(f"Line {l['id']}: roman mein {len(l['ro'].split())} shabd, devanagari mein {len(l['dv'].split())}. Dono barabar chahiye:\n  {l['ro']}\n  {l['dv']}")
def req(path,body=None):
    h={'Content-Type':'application/json'};k=os.environ.get('ELEVENLABS_API_KEY')
    if k:h['xi-api-key']=k.strip()
    try:return json.load(urllib.request.urlopen(urllib.request.Request(API+path,data=json.dumps(body).encode() if body else None,headers=h),timeout=180))
    except urllib.error.HTTPError as e:
        try:d=json.load(e).get('detail',{});m=d.get('message') if isinstance(d,dict) else str(d)
        except Exception:m=''
        tip={401:'Key galat hai ya mili nahi.',402:'Yeh voice aapke plan mein API se nahi chalti. story.json mein premade voice rakho.',403:'Key ko yeh kaam karne ki permission nahi hai, ya network ne api.elevenlabs.io roka hai.',429:'Thoda ruk kar dobara chalao, ya credits khatam hain.'}.get(e.code,'')
        sys.exit(f'ElevenLabs error {e.code}. {tip} {m or ""}')
    except urllib.error.URLError as e:sys.exit(f'api.elevenlabs.io tak nahi pahunche: {e.reason}')
def text(l):return (l.get('tag','')+' '+l['dv']).strip()
def sig(l):return hashlib.sha1((text(l)+who(l['who'])['voice']).encode()).hexdigest()[:16]
need=[l for _,l in LN if not(os.path.exists(f"{B}/vo/{l['id']}.json") and json.load(open(f"{B}/vo/{l['id']}.json")).get('sig')==sig(l))]
if mode=='check':
    n=sum(len(text(l)) for l in need)
    s=req('/user/subscription');left=s['character_limit']-s['character_count'];print(f"Key chal rahi hai. Plan: {s['tier']}. Bache hue credits: {left}. Is script ko lagbhag {n} chahiye ({len(need)} lines).")
    if s['tier']=='free':print('Free plan: commercial use allowed nahi hai aur ElevenLabs ko credit dena hota hai. Paise wali videos ke liye paid plan lo.')
    if n>left:print('Credits kam padenge.')
    sys.exit(0)
def load(f):
    subprocess.run(['ffmpeg','-y','-v','error','-i',f,'-ar',str(SR),'-ac','1','-c:a','pcm_s16le',B+'/_t.wav'],check=True);_,a=wavfile.read(B+'/_t.wav');return a.astype(np.float64)/32768
def trim(a):
    i=np.where(np.abs(a)>.02*np.abs(a).max())[0];s=max(0,i[0]-900);return a[s:i[-1]+2200],s
def save(id,a,meta):wavfile.write(f'{B}/vo/{id}.wav',SR,(np.clip(a,-1,1)*32767).astype(np.int16));json.dump(meta,open(f'{B}/vo/{id}.json','w'))
if mode=='eleven':
    model=ST.get('voice_model','eleven_v4')
    for l in need:
        r=req(f"/text-to-speech/{who(l['who'])['voice']}/with-timestamps?output_format=mp3_44100_128",{'text':text(l),'model_id':model,'voice_settings':{'stability':l.get('stability',.5),'similarity_boost':.8}})
        f=f"{B}/vo/{l['id']}.mp3";open(f,'wb').write(base64.b64decode(r['audio_base64']));a,o=trim(load(f));al=r.get('alignment') or {};tx=''.join(al.get('characters',[]));w=l['dv'].split();p=tx.find(w[0],len(l.get('tag','')));ws=[]
        for q in w:
            j=tx.find(q,p) if p>=0 else -1
            if j<0:ws=None;break
            ws.append(max(0,al['character_start_times_seconds'][j]-o/SR));p=j+len(q)
        save(l['id'],a,dict(sig=sig(l),words=ws));print(l['id'],l['who'],round(len(a)/SR,2),'s',flush=True)
elif mode=='files':
    for _,l in LN:
        f=next((f"{EP}/voice/{l['id']}{e}" for e in('.wav','.mp3','.m4a','.ogg') if os.path.exists(f"{EP}/voice/{l['id']}{e}")),None)
        if not f:sys.exit(f"voice/{l['id']}.wav nahi mili")
        a,_=trim(load(f));save(l['id'],a,dict(sig='file',words=None))
elif mode=='silent':
    for _,l in LN:
        d=.35+.068*len(l['ro'])+.10*sum(c in ',.!?…' for c in l['ro']);t=np.arange(int(d*SR))/SR;save(l['id'],np.sin(2*np.pi*3.4*t)**2*1e-4*np.sin(2*np.pi*160*t)+0,dict(sig='silent',words=None))
elif mode!='retime':sys.exit(__doc__)
T=0;S=[];D=[]
for s in ST['shots']:
    c=0
    for l in s.get('lines',[]):
        _,a=wavfile.read(f"{B}/vo/{l['id']}.wav");a=a/32768.;d=len(a)/SR;at=l.get('at','+.18' if c else .15);t0=c+float(at[1:]) if isinstance(at,str) else at;w=l['ro'].split();W=json.load(open(f"{B}/vo/{l['id']}.json"))['words']
        if not W:x=[len(q)+1+(2.5 if q[-1] in ',!.?…' else 0) for q in w];cu=np.r_[0,np.cumsum(x)]/sum(x);W=[float(cu[i]*d) for i in range(len(w))]
        h=SR//30;env=np.array([np.sqrt(np.mean(a[i*h:(i+1)*h]**2)) for i in range(max(1,len(a)//h))]);env=np.convolve(np.clip(env/max(1e-6,np.percentile(env,92)),0,1)**.8,[.2,.6,.2],'same');p=who(l['who'])
        D.append(dict(id=l['id'],who=l['who'],sp=p['name'],c=p['color'],shot=s['id'],t0=round(T+t0,3),t1=round(T+t0+d,3),words=[[q,round(T+t0+W[i],3)] for i,q in enumerate(w)],env=[round(float(e),3) for e in env]));c=t0+d
    L=np.ceil(max(s.get('min',1.5),c+s.get('pad',.3))*30)/30;S.append([s['id'],round(T,4),round(T+L,4)]);T+=L
json.dump(dict(shots=S,lines=D,dur=round(T,4),voice=mode),open(B+'/timeline.json','w'),ensure_ascii=False);print(f'Total {T:.1f} s, {len(S)} shots, {len(D)} lines')
for s in ST['shots']:
    if s.get('chapter'):t=next(x[1] for x in S if x[0]==s['id']);print(f"{int(t//60)}:{int(t%60):02d} {s['chapter']}")
