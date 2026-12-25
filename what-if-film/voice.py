# free voice with word times -> out/voice/*.mp3, out/voice/words.json
import asyncio, json, os, ssl, sys
import edge_tts, edge_tts.communicate as c
ca = os.environ.get('SSL_CERT_FILE') or '/root/.ccr/ca-bundle.crt'
if os.path.exists(ca): c._SSL_CTX = ssl.create_default_context(cafile=ca)
VOICE, RATE, PITCH = (sys.argv[1:] + ['en-US-ChristopherNeural', '-6%', '-4Hz'][len(sys.argv) - 1:])[:3]
LONG = os.environ.get('FILM') == 'long'; OUT = 'out/voice-long' if LONG else 'out/voice'; os.makedirs(OUT, exist_ok=True)
LINES = {'l1': ('An iron bar.', RATE), 'l2': ('Full swing.', RATE), 'l3': ('Straight at your neck.', RATE), 'l4': ("A heavyweight's punch: four thousand newtons.", '+7%'), 'l5': ("You've stored ten years of them.", '+4%')}
if LONG: LINES = {'a1': ('An iron bar.', RATE), 'a2': ('Full swing.', RATE), 'a3': ('Straight at your neck.', RATE), 'b': ('Ten years earlier.', RATE), 'c1': ("You're the new guy on the docks.", '+4%'), 'c2': ('And somebody decides to test you.', '+4%'),
  'd1': ('That should have broken your jaw.', '+2%'), 'd2': ('You felt nothing.', '-4%'), 'e1': ("The hit didn't bounce off. It went in.", '+4%'), 'e2': ('And it stayed there.', '-2%'), 'f1': ('So you bought a counter.', '+2%'), 'f2': ('Ten hits a day.', '+0%'), 'f3': ('Every day.', '-2%'),
  'g1': ("One heavyweight's punch was measured at four thousand newtons.", '+6%'), 'g2': ('You take ten like it before lunch.', '+4%'), 'h1': ('But you never hit back.', '+0%'), 'h2': ('So they call you a coward.', '+2%'), 'i1': ("Here's what they forgot. Energy never disappears.", '+2%'), 'i2': ('It waits.', '-10%'),
  'j1': ('Ten years.', '-4%'), 'j2': ('Thirty-six thousand, five hundred hits.', '+2%'), 'k': ('Make that thirty-six thousand, five hundred and one.', '+4%'), 'l1': ('And today,', '-2%'), 'l2': ('for the first time,', '+0%'), 'l3': ('you give one back.', '-6%'), 'm': ('One.', '-10%'), 'n': ('Thirty-six thousand, five hundred to go.', '-2%')}
async def one(k, tr):
    t, rate = tr
    com, words = edge_tts.Communicate(t, VOICE, rate=rate, pitch=PITCH, boundary='WordBoundary', proxy=os.environ.get('HTTPS_PROXY')), []
    with open(f'{OUT}/{k}.mp3', 'wb') as f:
        async for ch in com.stream():
            if ch['type'] == 'audio': f.write(ch['data'])
            elif ch['type'] == 'WordBoundary': words.append([ch['text'], ch['offset'] / 1e7, (ch['offset'] + ch['duration']) / 1e7])
    return k, words
async def main():
    r = dict(await asyncio.gather(*[one(k, t) for k, t in LINES.items()])); json.dump(r, open(OUT + '/words.json', 'w'), indent=1)
    for k, w in r.items(): print(k, ' '.join(f'{a}@{b:.2f}-{e:.2f}' for a, b, e in w))
asyncio.run(main())
