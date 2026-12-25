// Drawn faces. Units: half a head, y up.
const INK = '#0d0a17';
function base(size) { const c = document.createElement('canvas'); c.width = c.height = size; const x = c.getContext('2d'); x.translate(size / 2, size / 2); x.scale(size / 2, -size / 2); x.lineCap = 'round'; x.lineJoin = 'round'; return [c, x]; }
const line = (x, pts, w, col = INK) => { x.strokeStyle = col; x.lineWidth = w; x.beginPath(); pts.forEach((p, i) => i ? x.lineTo(...p) : x.moveTo(...p)); x.stroke(); };
const curve = (x, a, b, c, w, col = INK) => { x.strokeStyle = col; x.lineWidth = w; x.beginPath(); x.moveTo(...a); x.quadraticCurveTo(...b, ...c); x.stroke(); };
const oval = (x, cx, cy, rx, ry, col) => { x.fillStyle = col; x.beginPath(); x.ellipse(cx, cy, rx, ry, 0, 0, 7); x.fill(); };
// p: {lid 0..1, browIn, browUp, wow, mouth, gaze:[x,y]}
export const HERO = {
  calm: { lid: 0, browIn: 0, browUp: 0, mouth: 'line' }, bored: { lid: .45, browIn: 0, browUp: -.015, mouth: 'bored' }, angry: { lid: .16, browIn: -.09, browUp: -.02, mouth: 'line' },
  wow: { wow: 1, lid: 0, browIn: .02, browUp: .09, mouth: 'o' }, worried: { lid: .05, browIn: .09, browUp: .02, mouth: 'worry' }, blink: { lid: 1, browIn: 0, browUp: -.02, mouth: 'line' }, half: { lid: .72, browIn: 0, browUp: -.018, mouth: 'line' }, smirk: { lid: .40, browIn: 0, browUp: 0, mouth: 'smirk' },
};
export function heroFace(p, size = 1024) {
  const [c, x] = base(size), g = p.gaze || [0, 0];
  for (const s of [-1, 1]) {
    const ex = s * .27 + g[0] * .035, ey = .02 + g[1] * .03, rx = .098, ry = .135;
    if (p.lid >= .95) curve(x, [s * .27 - .105, ey - .02], [s * .27, ey - .085], [s * .27 + .105, ey - .02], .042);
    else if (p.wow) { oval(x, ex, ey, .150, .165, INK); oval(x, ex, ey, .122, .137, '#fff'); oval(x, ex, ey, .038, .044, INK); }
    else {
      x.save(); const top = ey + ry - p.lid * 2 * ry; x.beginPath(); x.rect(s * .27 - .3, ey - .4, .6, top - (ey - .4)); x.clip();
      oval(x, ex, ey, rx, ry, INK); oval(x, ex - s * .034, ey + Math.min(.055, .055 - p.lid * .19), .035, .035, '#fff'); x.restore();
      if (p.lid > .03) { const w = rx * Math.sqrt(Math.max(.1, 1 - Math.pow((top - ey) / ry, 2))) + .03; line(x, [[ex - w, top - .004], [ex + w, top - .004]], .036); }
    }
    const by = .255 + p.browUp, a = by + p.browIn; line(x, [[s * .14, a], [s * .40, by + (p.browIn < 0 ? .02 : p.browIn > 0 ? -.02 : 0)]], .060);
  }
  const m = p.mouth;
  if (m === 'line') line(x, [[-.10, -.23], [.10, -.23]], .042); else if (m === 'bored') curve(x, [-.10, -.238], [0, -.222], [.10, -.245], .042);
  else if (m === 'o') { oval(x, 0, -.27, .066, .082, INK); oval(x, 0, -.285, .036, .042, '#8c2f3e'); } else if (m === 'O') { oval(x, 0, -.30, .085, .105, INK); oval(x, 0, -.325, .050, .058, '#8c2f3e'); } else if (m === 'smile') curve(x, [-.105, -.215], [0, -.275], [.105, -.215], .042); else if (m === 'open') { const lip = () => { x.beginPath(); x.moveTo(-.155, -.205); x.quadraticCurveTo(0, -.225, .155, -.205); x.quadraticCurveTo(.13, -.375, 0, -.38); x.quadraticCurveTo(-.13, -.375, -.155, -.205); x.closePath(); }; x.save(); x.translate(0, -.21); x.scale(1.18, 1.15); x.translate(0, .21); lip(); x.fillStyle = '#4a1522'; x.fill(); x.save(); x.clip(); oval(x, 0, -.385, .10, .060, '#d2606a'); x.fillStyle = '#fff'; x.fillRect(-.2, -.243, .4, .05); x.restore(); lip(); x.lineWidth = .034; x.lineJoin = 'round'; x.strokeStyle = INK; x.stroke(); x.restore(); } else if (m === 'worry') curve(x, [-.10, -.26], [0, -.19], [.10, -.26], .042); else if (m === 'smirk') curve(x, [-.10, -.24], [.03, -.255], [.115, -.195], .042);
  return c;
}
// the big docker: drawn seriously
export const BRUTE = { rage: { open: .8, brow: -.05, pupil: .034, mouth: 'teeth' }, shock: { open: 1.35, brow: .055, pupil: .019, mouth: 'gape' }, strain: { open: .55, brow: -.07, pupil: .03, mouth: 'teeth' }, laugh: { open: .42, brow: .02, pupil: .03, mouth: 'laugh' }, stare: { open: .85, brow: -.02, pupil: .034, mouth: 'shut' } };
export function manFace(p, size = 1024, o = {}) {
  const [c, x] = base(size), hair = o.hair || '#241722', sk = o.line || '#7a3d42';
  for (const s of [-1, 1]) {
    const cx = s * .335, cy = .085, w = .165, h = .078 * (p.open || .8);
    if (p.closed) { const dn = p.closed === 'pain'; if (dn) { line(x, [[cx - s * .12, cy - .01], [cx + s * .15, cy + .07]], .036); line(x, [[cx - s * .12, cy - .02], [cx + s * .14, cy - .07]], .030); } else { curve(x, [cx - s * w, cy + .02], [cx, cy - .13], [cx + s * (w + .02), cy + .03], .044); for (const a of [.1, .55, .95]) line(x, [[cx + s * w * a, cy - .045 + a * .03], [cx + s * (w * a + .035), cy - .095 + a * .035]], .016); curve(x, [cx - s * .12, cy - .12], [cx, cy - .17], [cx + s * .14, cy - .10], .014, sk); } const b = cy + (dn ? .13 : .20); x.fillStyle = hair; x.beginPath(); x.moveTo(cx - s * .20, b - (dn ? .05 : -.02)); x.lineTo(cx - s * .19, b + .05); x.lineTo(cx + s * .08, b + .10); x.lineTo(cx + s * .20, b + .01); x.lineTo(cx + s * .05, b + .04); x.closePath(); x.fill(); if (o.blush) oval(x, s * .47, -.17, .13, .075, 'rgba(214,96,92,.26)'); continue; }
    x.save(); x.beginPath(); x.moveTo(cx - s * w, cy - .025); x.quadraticCurveTo(cx - s * .04, cy + h * 1.5, cx + s * w, cy + .025); x.quadraticCurveTo(cx + s * .05, cy - h * 1.35, cx - s * w, cy - .025); x.closePath(); x.fillStyle = '#fbf1e4'; x.fill(); x.clip();
    const g = p.gaze || [0, 0]; oval(x, cx - s * .012 + g[0] * .05, cy + g[1] * .03, p.pupil * 1.9, p.pupil * 2.1, '#4b2b1c'); oval(x, cx - s * .012 + g[0] * .05, cy + g[1] * .03, p.pupil, p.pupil * 1.1, INK); oval(x, cx - s * .012 + g[0] * .05 - .018, cy + g[1] * .03 + .02, .014, .014, '#fff');
    x.fillStyle = 'rgba(60,25,50,.35)'; x.fillRect(cx - .3, cy + h * .35, .6, .2); x.restore();
    x.strokeStyle = INK; x.lineWidth = .042; x.beginPath(); x.moveTo(cx - s * (w + .005), cy - .03); x.quadraticCurveTo(cx - s * .04, cy + h * 1.5, cx + s * (w + .02), cy + .02); x.stroke();
    curve(x, [cx - s * w * .5, cy - h * .75], [cx + s * .04, cy - h * 1.3], [cx + s * w, cy + .01], .018);
    curve(x, [cx - s * .13, cy - .135], [cx + s * .02, cy - .19], [cx + s * .16, cy - .11], .016, sk);
    // brow: a cut shape
    const b = cy + .175 + p.brow * .4; x.fillStyle = hair; x.beginPath(); x.moveTo(cx - s * .225, b + p.brow - .02); x.lineTo(cx - s * .215, b + p.brow + .075); x.lineTo(cx + s * .09, b + .105); x.lineTo(cx + s * .215, b - .01); x.lineTo(cx + s * .05, b + .035); x.closePath(); x.fill();
    if (p.brow < 0) line(x, [[s * .045, .215], [s * .075, .33]], .018, sk);
  }
  if (p.brow > 0) for (const y of [.46, .54]) curve(x, [-.26, y], [0, y + .035], [.26, y], .016, sk);
  if (o.scar) { line(x, [[-.47, .27], [-.40, .02], [-.44, -.16]], .024, '#a5505a'); line(x, [[-.48, .10], [-.38, .12]], .016, '#a5505a'); }
  if (o.beard !== false) {
    if (p.mouth === 'teeth') { oval(x, 0, -.53, .27, .092, '#2a0f1c'); x.fillStyle = '#f7ead6'; x.beginPath(); x.roundRect(-.215, -.572, .43, .080, .03); x.fill(); for (let i = -3; i <= 3; i++) line(x, [[i * .062, -.575], [i * .062, -.49]], .009, '#6b4048'); line(x, [[-.21, -.533], [.21, -.533]], .010, '#6b4048'); }
    else if (p.mouth === 'roar') { x.save(); x.translate(0, -.50); x.scale(1.16, 1.20); x.translate(0, .50); x.fillStyle = '#2a0f1c'; x.strokeStyle = '#2a0f1c'; x.lineWidth = .03; x.beginPath(); x.moveTo(-.27, -.50); x.quadraticCurveTo(0, -.42, .27, -.50); x.quadraticCurveTo(.27, -.86, 0, -.90); x.quadraticCurveTo(-.27, -.86, -.27, -.50); x.fill(); x.stroke(); x.save(); x.clip(); oval(x, 0, -.86, .17, .13, '#c4525c'); x.fillStyle = '#f7ead6'; x.fillRect(-.3, -.545, .6, .085); x.beginPath(); x.moveTo(-.20, -.53); x.lineTo(-.11, -.53); x.lineTo(-.155, -.60); x.moveTo(.20, -.53); x.lineTo(.11, -.53); x.lineTo(.155, -.60); x.fill(); x.restore();  x.restore(); } else if (p.mouth === 'grin') { x.fillStyle = '#f7ead6'; x.strokeStyle = '#2a0f1c'; x.lineWidth = .022; x.beginPath(); x.moveTo(-.29, -.47); x.quadraticCurveTo(0, -.57, .29, -.47); x.quadraticCurveTo(.15, -.74, 0, -.74); x.quadraticCurveTo(-.15, -.74, -.29, -.47); x.fill(); x.stroke(); for (const i of [-.16, -.08, 0, .08, .16]) line(x, [[i, -.52], [i, -.72]], .010, '#6b4048'); line(x, [[-.2, -.62], [.2, -.62]], .010, '#6b4048'); } else if (p.mouth === 'gape') { oval(x, 0, -.56, .19, .145, '#2a0f1c'); oval(x, 0, -.635, .11, .055, '#9c3f4a'); x.fillStyle = '#f7ead6'; x.beginPath(); x.roundRect(-.12, -.470, .24, .040, .015); x.fill(); } else line(x, [[-.17, -.525], [.17, -.525]], .03);
  } else { if (p.mouth === 'laugh' || p.mouth === 'teeth') { const L = p.mouth === 'laugh'; x.fillStyle = '#2a0f1c'; x.beginPath(); x.moveTo(-.24, L ? -.40 : -.45); x.quadraticCurveTo(0, L ? -.47 : -.44, .24, L ? -.40 : -.45); x.quadraticCurveTo(.16, L ? -.72 : -.60, 0, L ? -.72 : -.60); x.quadraticCurveTo(-.16, L ? -.72 : -.60, -.24, L ? -.40 : -.45); x.fill(); x.save(); x.clip(); x.fillStyle = '#f7ead6'; x.fillRect(-.3, L ? -.50 : -.62, .6, L ? .12 : .2); if (!L) line(x, [[-.3, -.525], [.3, -.525]], .012, '#6b4048'); x.restore(); } else if (p.mouth === 'gape') { oval(x, 0, -.52, .12, .13, '#2a0f1c'); oval(x, 0, -.585, .07, .045, '#9c3f4a'); } else if (p.mouth === 'grit') { x.fillStyle = '#f7ead6'; x.strokeStyle = '#2a0f1c'; x.lineWidth = .02; x.beginPath(); x.roundRect(-.17, -.56, .34, .10, .03); x.fill(); x.stroke(); line(x, [[-.17, -.51], [.17, -.51]], .012, '#6b4048'); } else if (p.mouth !== 'none') line(x, [[-.13, -.50], [.13, -.50]], .03); curve(x, [-.07, -.62], [0, -.64], [.07, -.62], .014, sk); }
  return c;
}
