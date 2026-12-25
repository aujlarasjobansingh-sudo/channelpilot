import { build } from 'esbuild'; import fs from 'fs';
fs.mkdirSync('dist', { recursive: true });
for (const n of ['sheet', 'main']) if (fs.existsSync(`src/${n}.js`)) { await build({ entryPoints: [`src/${n}.js`], bundle: true, format: 'iife', outfile: `dist/${n}.js`, loader: { '.woff2': 'dataurl' }, logLevel: 'error' }); fs.writeFileSync(`dist/${n}.html`, `<!doctype html><meta charset=utf8><body><script src="${n}.js"></script>`); }
