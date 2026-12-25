# teaser voice: each line once from ElevenLabs, then laid on the 35 s timeline
import json,os,subprocess as sp
def edge(t,f):
    import ssl,edge_tts,edge_tts.communicate as c
    ca='/root/.ccr/ca-bundle.crt'
    if os.path.exists(ca): c._SSL_CTX=ssl.create_default_context(cafile=ca)
    edge_tts.Communicate(t,'en-US-ChristopherNeural',rate='-6%',pitch='-6Hz',proxy=os.environ.get('HTTPS_PROXY')).save_sync(f)
OUT='out/teaser/draft' if os.environ.get('DRAFT') else 'out/teaser'; os.makedirs(OUT,exist_ok=True)
V='nPczCjzI2devNBz1zQrb'
L=[(.3,4.3,"Day three thousand, six hundred and fifty."),(4.3,8.3,"The strongest man alive hits you eleven times."),(8.5,12.3,"You keep your right hand in your pocket."),(12.3,18,"Because every punch you never threw... is still in there."),(18.4,23,"Ten years. One punch."),(23.4,27,"And tonight, someone cuts the tape."),(31.3,35,"What if you saved one punch for ten years?")]
print('characters',sum(len(l[2]) for l in L))
for i,(a,b,t) in enumerate(L):
    f=f'{OUT}/v{i}.mp3'
    if not os.path.exists(f):
        if os.environ.get('DRAFT'): edge(t,f)
        else:
            r=sp.run(['curl','-s','-w','%{http_code}','-o',f,f'https://api.elevenlabs.io/v1/text-to-speech/{V}?output_format=mp3_44100_128','-H','xi-api-key: x','-H','content-type: application/json','-d',json.dumps(dict(text=t,model_id='eleven_multilingual_v2',seed=7,voice_settings=dict(stability=.42,similarity_boost=.8,style=.35)))],capture_output=True,text=True).stdout
            if r!='200': print(r,open(f,errors='ignore').read()[:300]); os.remove(f); raise SystemExit(1)
    d=float(sp.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f],capture_output=True,text=True).stdout); print(i,a,round(a+d,2),'OK' if a+d<=b+.3 else 'LATE')
I=[x for i in range(len(L)) for x in('-i',f'{OUT}/v{i}.mp3')]
F=';'.join(f'[{i}]adelay={int(l[0]*1000)}:all=1[a{i}]' for i,l in enumerate(L))+';'+''.join(f'[a{i}]' for i in range(len(L)))+f'amix={len(L)}:normalize=0,loudnorm=I=-16:TP=-1.5,apad[o]'
sp.run(['ffmpeg','-v','error','-y',*I,'-filter_complex',F,'-map','[o]','-t','35','-ar','48000','-b:a','192k',OUT+'/teaser-voice.mp3'],check=True)
