# free voice for the arena film -> out/voice-arena/*.mp3 + words.json
import asyncio, json, os, ssl, edge_tts, edge_tts.communicate as c
ca = os.environ.get('SSL_CERT_FILE') or '/root/.ccr/ca-bundle.crt'
if os.path.exists(ca): c._SSL_CTX = ssl.create_default_context(cafile=ca)
OUT = 'out/voice-arena'; os.makedirs(OUT, exist_ok=True)
LINES = {'a': ('The strongest punch on Earth.', '+0%'), 'b': ("And you didn't even blink.", '+6%'), 'c': ('Welcome to the arena.', '+4%'), 'd': ('Sixty-four fighters.', '+4%'), 'p1': ('The Pale Cloak.', '+4%'), 'p2': ('Gentle Boulder.', '+2%'), 'p3': ('The Fuse.', '+0%'), 'p4': ("Don't shake his hand.", '+12%'),
 'e': ('Everyone here has a style.', '+6%'), 'f': ('Everyone except you.', '+0%'), 'g': ("You don't even have a belt.", '+8%'), 'h': ('And when you lose, yours goes on the wall.', '+20%'), 'i': ('The Grandmaster.', '+0%'), 'i2': ('Sixty years, never beaten.', '+14%'), 'j': ('His opponent?', '+4%'), 'k': ('Fast asleep.', '-2%'), 'l': ('That was the Sleeper.', '+4%'), 'm': ("He's never been awake for a win.", '+6%'), 'n': ("And you're next.", '-2%')}
async def one(k, tr):
    com, w = edge_tts.Communicate(tr[0], 'en-US-ChristopherNeural', rate=tr[1], pitch='-4Hz', boundary='WordBoundary', proxy=os.environ.get('HTTPS_PROXY')), []
    with open(f'{OUT}/{k}.mp3', 'wb') as f:
        async for ch in com.stream():
            if ch['type'] == 'audio': f.write(ch['data'])
            elif ch['type'] == 'WordBoundary': w.append([ch['text'], ch['offset'] / 1e7, (ch['offset'] + ch['duration']) / 1e7])
    return k, w
async def main():
    r = dict(await asyncio.gather(*[one(k, t) for k, t in LINES.items()])); json.dump(r, open(OUT + '/words.json', 'w'), indent=1)
    for k, w in r.items(): print(k, '%.2f-%.2f' % (w[0][1], w[-1][2]), ' '.join(a[0] for a in w))
asyncio.run(main())
