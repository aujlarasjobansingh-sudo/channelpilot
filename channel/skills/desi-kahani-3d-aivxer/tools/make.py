"""Desi Kahani 3D - made by aivxer.
python3 tools/make.py <episode> setup                 install three.js once and check the tools
python3 tools/make.py <episode> stills  [--ratio R]   one picture per shot + a contact sheet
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
ST=json.load(open(EP+'/story.json'));R=sys.argv[sys.argv.index('--ratio')+1] if '--ratio' in sys.argv else ST.get('ratio','9:16');tag='16x9' if R=='16:9' else '9x16';J=[H+'/render.js',EP,'--ratio',R]
if not os.path.exists(EP+'/build/timeline.json'):run(sys.executable,H+'/voices.py',EP,'silent')
if cmd=='stills':
    D=f'{EP}/build/stills_{tag}';shutil.rmtree(D,ignore_errors=True);run('node',*J,'--still','all','--ow','960' if R=='16:9' else '540','--ss','1.3333');n=len(glob.glob(D+'/*.jpg'));c=4 if R=='16:9' else 6
    run('ffmpeg','-y','-v','error','-pattern_type','glob','-i',D+'/*.jpg','-vf',f"scale={'640' if R=='16:9' else '360'}:-2,tile={c}x{-(-n//c)}:padding=6",'-frames:v','1','-update','1',f'{EP}/build/sheet_{tag}.jpg');print(f'{EP}/build/sheet_{tag}.jpg')
elif cmd in('preview','final'):
    dr=cmd=='preview'
    if dr:shutil.rmtree(f'{EP}/build/frames_{tag}_draft',ignore_errors=True)
    run(sys.executable,H+'/audio.py',EP);run('node',*J,*(['--draft'] if dr else []));os.makedirs(EP+'/out',exist_ok=True)
    out=f"{EP}/out/{ST['slug']}_{tag}{'_preview' if dr else ''}.mp4"
    run('ffmpeg','-y','-v','error','-framerate','30','-i',f"{EP}/build/frames_{tag}{'_draft' if dr else ''}/f_%06d.jpg",'-i',EP+'/build/mix.wav','-c:v','libx264','-preset','fast' if dr else 'medium','-crf','24' if dr else '18','-pix_fmt','yuv420p','-vf','scale=in_range=pc:out_range=tv','-color_range','tv','-c:a','aac','-b:a','192k','-shortest','-movflags','+faststart','-metadata','comment=Desi Kahani 3D, made by aivxer',out)
    if ST.get('thumb') and not dr:run('node',*J,'--thumb');shutil.copy(f'{EP}/build/thumbnail_{tag}.jpg',f"{EP}/out/{ST['slug']}_{tag}_thumbnail.jpg")
    print(out)
else:sys.exit(__doc__)
