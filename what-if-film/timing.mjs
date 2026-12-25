// word times (out/voice/words.json) -> where each line sits -> every cut and the hit. Nothing is typed in by frame.
import fs from 'fs';
export const FPS = 24, FRAMES = 240;
export function timing() {
  const w = JSON.parse(fs.readFileSync(new URL('./out/voice/words.json', import.meta.url))), F = s => Math.round(s * FPS), at = {};
  const beg = k => w[k][0][1], end = k => w[k][w[k].length - 1][2], word = (k, n) => at[k] + w[k].find(q => q[0].toLowerCase().startsWith(n))[1], put = (k, t) => { at[k] = t - beg(k); return at[k] + end(k); }; // t = when the first word is heard
  let e = put('l1', .32); e = put('l2', e + .26); e = put('l3', e + .14); const neckEnd = e;
  const cut = { wide: 0, over: F(at.l2 + beg('l2')) - 2, ride: F(at.l3 + beg('l3')) - 2 };
  cut.drawn = F(neckEnd) + 1; cut.arrive = cut.drawn - 9; cut.slow = cut.drawn + 2; // the hit lands as "neck" ends
  put('l5', 10 - .16 - (end('l5') - beg('l5'))); const l5 = at.l5 + beg('l5'); e = put('l4', l5 - .42 - (end('l4') - beg('l4')));
  cut.slide = F(word('l4', 'punch')) - 2; cut.bored = F(word('l4', 'four')) - 2; cut.count = F(e) - 6; const clickF = F(l5 - .20); cut.last = F(word('l5', 'ten')) - 2;
  const ord = ['wide', 'over', 'ride', 'arrive', 'drawn', 'slow', 'slide', 'bored', 'count', 'last'], shots = ord.map((id, i) => ({ id, f0: cut[id], n: (i < ord.length - 1 ? cut[ord[i + 1]] : FRAMES) - cut[id] })), nS = cut.slide - cut.slow;
  return { frames: FRAMES, fps: FPS, shots, twSlide: .012 + (nS - 4) / 24 * .125 + .09, clickF, hitF: cut.drawn, voice: at, blinks: [14, cut.bored + 9, cut.last + 16] };
}
if (process.argv[1]?.endsWith('timing.mjs')) { const T = timing(); console.table(T.shots.map(s => ({ ...s, at: (s.f0 / 24).toFixed(2), sec: (s.n / 24).toFixed(2) }))); console.log(T.voice, 'click', T.clickF, 'hit', T.hitF); }
