"""The Sitter Episode 1 dialogue with ElevenLabs (eleven_v4 + audio tags) -> voices_rec/<id>.wav
The API key is injected by the session's network proxy (no key in code).
Usage: python3 eleven.py [ids...]   (default: all lines)
"""
import os, sys, json, subprocess, urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, 'voices_rec'); os.makedirs(os.path.join(OUT, 'mp3'), exist_ok=True)
VOICE = {'you': 'iP95p4xoKVk53GoZ742B',    # Chris   — POV sitter, casual young guy
         'tyler': 'TX3LPaxmHKxFdv7VOQHJ',  # Liam    — loud best friend
         'lily': 'cgSgspJ2msm6clMCkdW9',   # Jessica — young & playful (pitched up a touch in voices.py)
         'man': 'N2lVS1w4EtoT3dr4eOWO',    # Callum  — rough, desperate man at the glass
         'hale': 'EXAVITQu4vr4xnSDxMaL'}   # Sarah   — Mrs. Hale on the phone
LINES = {
    'l1': ('lily', "[whispers] [scared] [childlike] There's a man in my closet."),
    'y1': ('you', "[softly] [reassuring] See? No man. Just your clothes. Go to sleep."),
    't1': ('tyler', "[excited] [laughs] Bro, this house is insane. Their fridge has a TV."),
    'y2': ('you', "[annoyed] [quietly] You weren't even supposed to come here."),
    'y3': ('you', "[whispers] [tense] Tyler. There's someone outside."),
    't2': ('tyler', "[casual] [dismissive] Relax, it's probably a neighbor."),
    'y4': ('you', "[panicked] [shouting] Don't! Tyler, DON'T!"),
    'y5': ('you', "[whispers] [scared] He's going around back."),
    'y6': ('you', "[angry] [disbelief] Are you posting the ADDRESS?!"),
    't3': ('tyler', "[laughs] [careless] Chill. I've got like two hundred followers."),
    'y7': ('you', "[sighs] [relieved] Okay. Twenty minutes. We're fine."),
    'l2': ('lily', "[childlike] [innocent] [quietly] The man said he'll come back... when the bad lady is gone."),
    'y8': ('you', "[whispers] [uneasy] What bad lady?"),
    'l3': ('lily', "[childlike] [flat] Mommy."),
    't4': ('tyler', "[determined] [whispers] I'm going down there."),
    'y9': ('you', "[angry whisper] Her mom literally said NO."),
    't5': ('tyler', "[whispers] [curious] Then why is it open?"),
    't6': ('tyler', "[shaky] [whispers] Dude... you need to see this."),
    'y10': ('you', "[horrified whisper] Somebody's been living down here."),
    'm1': ('man', "[desperate] [shouting] Please! I'm her father! That woman took her from me. [angry] Bring her out. NOW!"),
    'l4': ('lily', "[childlike] [whispers] [hopeful] Daddy?"),
    'h1': ('hale', "[urgent] [firm] He has a restraining order. He's been sneaking into my house for weeks. Take Lily upstairs and lock yourselves in. I'm walking in now."),
    't7': ('tyler', "[frantic] [shouting] Bro, she called him DADDY! He's legit!"),
    'y11': ('you', "[angry] [commanding] NOBODY touches anything until I say so."),
    'y12': ('you', "[quietly] [ominous] One of them is lying."),
}
ids = sys.argv[1:] or list(LINES)
for lid in ids:
    spk, text = LINES[lid]
    body = json.dumps({'text': text, 'model_id': 'eleven_v4', 'voice_settings': {'stability': 0.45, 'similarity_boost': 0.8}}).encode()
    req = urllib.request.Request(f'https://api.elevenlabs.io/v1/text-to-speech/{VOICE[spk]}?output_format=mp3_44100_128',
                                 data=body, headers={'Content-Type': 'application/json', 'xi-api-key': 'proxy-injected'})
    mp3 = os.path.join(OUT, 'mp3', lid + '.mp3')
    with urllib.request.urlopen(req, timeout=120) as r, open(mp3, 'wb') as f: f.write(r.read())
    wav = os.path.join(OUT, lid + '.wav')
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', mp3, '-ar', '48000', '-ac', '1', wav], check=True)
    dur = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', wav], capture_output=True, text=True).stdout)
    print(f'{lid} {spk:5s} {dur:5.2f}s  {text}', flush=True)
