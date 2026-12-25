import { build } from 'esbuild'; import fs from 'fs';
fs.mkdirSync('dist', { recursive: true }); await build({ entryPoints: ['src/arena/main.js'], bundle: true, format: 'iife', outfile: 'dist/arena.js', loader: { '.woff2': 'dataurl' }, logLevel: 'error' });
fs.writeFileSync('dist/arena.html', '<!doctype html><meta charset=utf8><body><script src="arena.js"></script>');
