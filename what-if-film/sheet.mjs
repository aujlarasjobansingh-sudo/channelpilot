import { createRequire } from 'module'; import path from 'path'; import fs from 'fs';
const { chromium } = createRequire('/')('playwright'); fs.mkdirSync('out', { recursive: true });
const b = await chromium.launch(), p = await b.newPage(); p.on('console', m => console.log(m.text())); p.on('pageerror', e => console.log('ERR', e.message));
await p.goto('file://' + path.resolve('dist/sheet.html')); await p.evaluate(() => init());
const modes = (await import(path.resolve(process.argv[2]))).default;
for (const [name, m] of Object.entries(modes)) { const t = Date.now(); const s = await p.evaluate(m => { const f = new Function('return ' + m)(); const L = sheet(f); return [L, document.querySelector('canvas').toDataURL('image/png')]; }, m); fs.writeFileSync(`out/${name}.png`, Buffer.from(s[1].split(',')[1], 'base64')); console.log(name, Date.now() - t, 'ms', s[0]); }
await b.close();
