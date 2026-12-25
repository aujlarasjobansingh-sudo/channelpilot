// the 60-90 s film. Lines are placed one after another; "gap" is the silence before a line; every shot hangs on a word or on a silent stretch.
import fs from 'fs';
export const FPS = 24;
export function timing() {
  const w = JSON.parse(fs.readFileSync(new URL('./out/voice-long/words.json', import.meta.url))), F = s => Math.round(s * FPS), at = {}, st = {}, en = {};
  const gap = { a1: .32, a2: .24, a3: .14, b: .95, c1: .50, c2: .26, d1: 1.45, d2: .24, e1: .50, e2: .30, f1: .40, f2: .85, f3: .30, g1: 2.55, g2: .22, h1: .42, h2: .20, i1: 1.15, i2: .42, j1: .85, j2: .20, k: 5.15, l1: 1.75, l2: .20, l3: .22, m: 6.00, n: .42 };
  let t = 0; for (const k of Object.keys(gap)) { const b = w[k][0][1], e = w[k][w[k].length - 1][2]; st[k] = t + gap[k]; at[k] = st[k] - b; en[k] = t = st[k] + e - b; }
  const word = (k, n, q = 0) => at[k] + w[k].filter(v => v[0].toLowerCase().startsWith(n))[q][1], L = k => F(st[k]) - 2, FR = F(t + 1.15), S = [], add = (id, f0, fn, o) => S.push({ id, f0, fn: fn || id, ...o });
  // cold open, stopped just before the blow
  add('wide', 0); add('over0', L('a2'), 'over'); add('ride0', L('a3'), 'ride'); const stop = F(en.a3) + 1; add('arrive0', stop - 9, 'arrive', { act: 9, freeze: 7 });
  // ten years earlier
  add('estab', stop + 9); add('newguy', L('c1')); add('tester', L('c2')); const p = F(en.c2) + 3; add('punch', p); add('pdrawn', p + 17); add('pafter', p + 19); add('pain', L('d2')); add('inside', L('e1')); add('inside2', L('e2'));
  add('buy', L('f1')); const buyClick = F(en.f1) + 3; add('crate', L('f2')); add('barrel', L('f3')); const m = F(en.f3) + 8; add('punchB', m); add('crateB', m + 14); add('punchC', m + 28); add('spin1', m + 41); add('board', L('g1')); add('lunch', L('g2')); add('never', L('h1')); add('coward', L('h2')); add('coward2', F(en.h2) + 2);
  add('inside3', L('i1')); add('inside4', F(word('i1', 'energy')) - 2); add('eye', L('i2')); add('spin2', L('j1'));
  // the blow again, and now it goes on
  const h = F(en.j2) + 4; add('over', h); add('ride', h + 13); add('arrive', h + 33); add('drawn', h + 42); add('slow', h + 44); add('slide', h + 88); add('bored', L('k')); add('count', F(word('k', 'five')) - 2, null, {}); const clickF = F(en.k) + 1;
  const d = clickF + 11; add('drop', d); add('loom', d + 19); add('loomup', L('l2')); add('finger', L('l3')); const k = F(en.l3) + 6; add('fdrawn', k); add('launch', k + 2); add('fly', k + 40); add('crash', k + 57); add('stunned', k + 97); add('counter', F(st.m) - 12); const backF = F(st.m); add('final', L('n'));
  S.forEach((s, i) => { s.n = (i < S.length - 1 ? S[i + 1].f0 : FR) - s.f0; }); const g = id => S.find(s => s.id === id);
  const fin = g('final'), jolts = [g('crate').f0 + 11, g('barrel').f0 + 7, g('punchB').f0 + 5, g('crateB').f0 + 4, g('punchC').f0 + 4, g('board').f0 + Math.round(g('board').n * .30)]; return { long: 1, scareF: fin.f0 + Math.round(fin.n * .76), jolts, frames: FR, fps: FPS, shots: S, twSlide: .012 + (g('slow').n - 4) / 24 * .125 + .09, clickF, buyClick, backF, stopF: stop, hitF: g('drawn').f0, punchF: g('pdrawn').f0, flickF: k, voice: at, blinks: [14, g('newguy').f0 + 20, g('lunch').f0 + 14, g('bored').f0 + 14, g('final').f0 + 26] };
}
if (process.argv[1]?.endsWith('timing-long.mjs')) { const T = timing(); console.log(T.shots.map(s => `${s.id}@${(s.f0 / 24).toFixed(1)}+${(s.n / 24).toFixed(2)}${s.n < 2 ? ' BAD' : ''}`).join('  ')); console.log(T.frames, 'frames', (T.frames / 24).toFixed(1), 's'); }
