import { build } from 'esbuild'; import fs from 'fs';
fs.mkdirSync('dist', { recursive: true });
for (const [n, f] of [['sheet', 'src/sheet.js'], ['main', 'src/main.js'], ['arena', 'src/arena/main.js']]) if (!process.argv[2] || process.argv[2] === n) { await build({ entryPoints: [f], bundle: true, format: 'iife', outfile: `dist/${n}.js`, loader: { '.woff2': 'dataurl' }, logLevel: 'error' }); fs.writeFileSync(`dist/${n}.html`, `<!doctype html><meta charset=utf8><body><script src="${n}.js"></script>`); }
