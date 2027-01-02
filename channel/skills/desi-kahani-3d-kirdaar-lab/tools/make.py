"""Desi Kahani 3D - made by Kirdaar Lab.
python3 tools/make.py <episode> setup                 install three.js once and check the tools
python3 tools/make.py <episode> cast                  one picture of everybody in this story
python3 tools/make.py <episode> stills  [--ratio R]   one picture per shot + a contact sheet
python3 tools/make.py <episode> check   [--ratio R]   levels 1 and 2: measure every frame for mistakes
python3 tools/make.py <episode> preview [--ratio R]   small fast video with sound
python3 tools/make.py <episode> final   [--ratio R]   full quality video (continues where it stopped)
R is 9:16 or 16:9 (default: "ratio" in story.json)"""
import sys,os,json,subprocess,shutil,glob
if len(sys.argv)<3:sys.exit(__doc__)
EP=os.path.abspath(sys.argv[1]);cmd=sys.argv[2];H=os.path.dirname(os.path.abspath(__file__));ENG=os.path.join(H,'..','engine')
def run(*a):
    if subprocess.run(a).returncode:sys.exit(1)
def setup():
    for b in('node','ffmpeg','npm'):
        if not shutil.which(b):sys.exit(b+' install nahi hai')
    try:import numpy,scipy
    except ImportError:run(sys.executable,'-m','pip','install','-q','numpy','scipy')
    if not os.path.exists(ENG+'/node_modules/three/build/three.module.js'):run('npm','i','--no-audit','--no-fund','--silent','--prefix',ENG)
setup()
if cmd=='setup':print('Sab ready hai');sys.exit()
run(sys.executable,H+'/people.py',EP)
ST=json.load(open(EP+'/story.json'));R=sys.argv[sys.argv.index('--ratio')+1] if '--ratio' in sys.argv else ST.get('ratio','9:16');tag='16x9' if R=='16:9' else '9x16';J=[H+'/render.js',EP,'--ratio',R]
FPS=sys.argv[sys.argv.index('--fps')+1] if '--fps' in sys.argv else '30';K2='--2k' in sys.argv   # --2k = 1440x2560 (or 2560x1440)
if not os.path.exists(EP+'/build/timeline.json'):run(sys.executable,H+'/voices.py',EP,'silent')
if cmd=='stills':
    D=f'{EP}/build/stills_{tag}';shutil.rmtree(D,ignore_errors=True);run('node',*J,'--still','all','--ow','960' if R=='16:9' else '540','--ss','1.3333');n=len(glob.glob(D+'/*.jpg'));c=4 if R=='16:9' else 6
    run('ffmpeg','-y','-v','error','-pattern_type','glob','-i',D+'/*.jpg','-vf',f"scale={'640' if R=='16:9' else '360'}:-2,tile={c}x{-(-n//c)}:padding=6",'-frames:v','1','-update','1',f'{EP}/build/sheet_{tag}.jpg');print(f'{EP}/build/sheet_{tag}.jpg')
elif cmd=='cast':run('node',H+'/render.js',EP,'--ratio','16:9','--ow','1280','--cast')
elif cmd=='check':sys.exit(subprocess.run(['node',H+'/check.js',EP,'--ratio',R]).returncode)
elif cmd in('preview','final'):
    dr=cmd=='preview'
    if not dr and '--force' not in sys.argv and subprocess.run(['node',H+'/check.js',EP,'--ratio',R]).returncode:sys.exit('Pehle GALTI wali lines theek karo, phir final chalao (--force se zabardasti).')
    import hashlib;D=f"{EP}/build/frames_{tag}";sig=hashlib.md5(b''.join(open(f,'rb').read() for f in sorted(glob.glob(ENG+'/*.js')+[EP+'/shots.js',EP+'/story.json',EP+'/build/timeline.json']))+(FPS+str(K2)).encode()).hexdigest()
    if not dr and os.path.isdir(D) and (open(D+'/sig').read() if os.path.exists(D+'/sig') else '')!=sig:shutil.rmtree(D)   # old frames never mix with a changed film
    if not dr:os.makedirs(D,exist_ok=True);open(D+'/sig','w').write(sig)
    if dr:shutil.rmtree(f'{EP}/build/frames_{tag}_draft',ignore_errors=True)
    run(sys.executable,H+'/audio.py',EP);run('node',*J,*(['--draft'] if dr else ['--fps',FPS,*(['--ow','2560' if tag=='16x9' else '1440','--ss','1'] if K2 else [])]));os.makedirs(EP+'/out',exist_ok=True)
    out=f"{EP}/out/{ST['slug']}_{tag}{'_preview' if dr else ''}.mp4"
    run('ffmpeg','-y','-v','error','-framerate','30' if dr else FPS,'-i',f"{EP}/build/frames_{tag}{'_draft' if dr else ''}/f_%06d.jpg",'-i',EP+'/build/mix.wav','-c:v','libx264','-preset','fast' if dr else 'medium','-crf','24' if dr else '18','-maxrate','40M' if K2 else '16M','-bufsize','60M' if K2 else '24M','-g',str(2*int(FPS)),'-pix_fmt','yuv420p','-vf','scale=in_range=pc:out_range=tv','-color_range','tv','-c:a','aac','-b:a','192k','-shortest','-movflags','+faststart','-metadata','comment=Desi Kahani 3D, made by Kirdaar Lab',out)
    if ST.get('thumb') and not dr:run('node',*J,'--thumb');shutil.copy(f'{EP}/build/thumbnail_{tag}.jpg',f"{EP}/out/{ST['slug']}_{tag}_thumbnail.jpg")
    print(out);r=subprocess.run([sys.executable,H+'/check_video.py',out,EP]).returncode
else:sys.exit(__doc__)
