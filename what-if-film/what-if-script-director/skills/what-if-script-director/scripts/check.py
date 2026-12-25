#!/usr/bin/env python3
"""check.py script.md : reads SHOT and VOICE lines and reports what breaks the pattern"""
import re, sys
t = open(sys.argv[1], encoding='utf8').read()
sec = lambda s: sum(float(v) * 60 ** i for i, v in enumerate(reversed(s.split(':'))))
S = re.findall(r'^\W*SHOT\s+(\w+)\s*\[([\d:.]+)\s*[-\u2013]\s*([\d:.]+)\](.*?)(?=^\W*SHOT\s|^#|\Z)', t, re.M | re.S)
if not S: sys.exit('No shots found. Write them as: SHOT 1 [0:00-0:02] ROLE: hook')
bad, words, sents, quiet, last = [], 0, [], 0, 0
for n, a, b, body in S:
    a, b = sec(a), sec(b); m = re.search(r'^\W*VOICE\W*:\W*(.*)$', body, re.M); v = m.group(1).strip() if m else None
    if b <= a: bad.append(f'shot {n}: end is not after start')
    if abs(a - last) > .05: bad.append(f'shot {n}: starts at {a:g} s but the last one ended at {last:g} s')
    last = b
    for k in ('PICTURE', 'CAMERA', 'SOUND'):
        if not re.search(rf'^\W*{k}\W*:', body, re.M): bad.append(f'shot {n}: no {k}')
    if v is None: bad.append(f'shot {n}: no VOICE line'); continue
    if re.match(r'(none|no voice)\b', v, re.I): quiet += b - a; continue
    w = len(re.findall(r"[^\W_][\w'\u2019-]*", v)); words += w; sents.append(v)
    if b > a and w / (b - a) > 4.2: bad.append(f'shot {n}: {w} words in {b - a:g} s is too fast to say')
full = ' '.join(sents); X = [x for x in re.split(r'(?<=[.!?\u0964])["\u201d]?\s+', full) if x.strip()]; L = [len(x.split()) for x in X]
if not L: sys.exit('No voice lines found.')
for x, n in zip(X, L):
    if n > 20: bad.append(f'{n} words in one sentence: {x[:60]}...')
for g in re.findall(r'\b(very|many|a lot|really|extremely|suddenly)\b', full, re.I): bad.append(f'vague word: {g}')
you = 100 * len(re.findall(r"\byou(r|rs|rself|'\w+)?\b", full, re.I)) / words
print(f'{len(S)} shots, {last:g} s, {last / len(S):.1f} s a shot | {words} words, {words / last * 60:.0f} a minute | {sum(L) / len(L):.1f} words a sentence | you: {you:.0f} per 100 (English only) | no voice: {quiet:g} s')
if sum(L) / len(L) > 9.5: bad.append('average sentence is over 9.5 words')
if words / last * 60 > 195: bad.append('over 195 words a minute')
if quiet < 1: bad.append('no silent moment for the release')
print('\n'.join('FIX ' + b for b in bad) or 'OK'); sys.exit(bool(bad))
