# free voice with word times -> out/voice/*.mp3, out/voice/words.json
import asyncio, json, os, ssl, sys
import edge_tts, edge_tts.communicate as c
ca = os.environ.get('SSL_CERT_FILE') or '/root/.ccr/ca-bundle.crt'
if os.path.exists(ca): c._SSL_CTX = ssl.create_default_context(cafile=ca)
VOICE, RATE, PITCH = (sys.argv[1:] + ['en-US-ChristopherNeural', '-6%', '-4Hz'][len(sys.argv) - 1:])[:3]
LINES = {'l1': ('An iron bar.', RATE), 'l2': ('Full swing.', RATE), 'l3': ('Straight at your neck.', RATE), 'l4': ("A heavyweight's punch: four thousand newtons.", '+7%'), 'l5': ("You've stored ten years of them.", '+4%')}
async def one(k, tr):
    t, rate = tr
    com, words = edge_tts.Communicate(t, VOICE, rate=rate, pitch=PITCH, boundary='WordBoundary', proxy=os.environ.get('HTTPS_PROXY')), []
    with open(f'out/voice/{k}.mp3', 'wb') as f:
        async for ch in com.stream():
            if ch['type'] == 'audio': f.write(ch['data'])
            elif ch['type'] == 'WordBoundary': words.append([ch['text'], ch['offset'] / 1e7, (ch['offset'] + ch['duration']) / 1e7])
    return k, words
async def main():
    r = dict(await asyncio.gather(*[one(k, t) for k, t in LINES.items()])); json.dump(r, open('out/voice/words.json', 'w'), indent=1)
    for k, w in r.items(): print(k, ' '.join(f'{a}@{b:.2f}-{e:.2f}' for a, b, e in w))
asyncio.run(main())
