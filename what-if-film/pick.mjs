// frame numbers for a contact sheet: n per shot
import { timing } from './timing-long.mjs'; const ps = process.argv[2].split('/').map(Number), only = process.argv[3]?.split(','); console.log(timing().shots.filter(s => !only || only.includes(s.id)).flatMap(s => ps.map(p => s.f0 + Math.min(s.n - 1, Math.floor(p * s.n)))).join(','));
