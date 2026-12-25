import * as THREE from 'three';
export const PAL = {
  hero: { head: ['#f8f6f2', '#b8b0d0'], skin: ['#f8f6f2', '#b8b0d0'], ink: ['#17121f', '#0d0a17'], shirt: ['#17a99d', '#0f6b7c'], collar: ['#0f7f7f', '#0b5568'], trousers: ['#3a3650', '#24203a'], shoe: ['#2b2636', '#191424'], sole: ['#f2ead9', '#a79cc0'], accent: ['#f0b13a', '#a8642f'] },
  brute: { skin: ['#e0976a', '#9a4f55'], shirt: ['#6b2a38', '#3f1830'], trousers: ['#59566b', '#353049'], shoe: ['#4a2c28', '#2a1822'], sole: ['#2a2028', '#17111c'], belt: ['#3b2229', '#22131f'], metal: ['#e9b45c', '#96592f'], hair: ['#33202a', '#1c111d'] },
  worker: { skin: ['#dd9a72', '#95535a'], glove: ['#dd9a72', '#95535a'], shirt: ['#7d5a4e', '#4b3344'], trousers: ['#4d4557', '#2f2840'], shoe: ['#3a262a', '#22151f'], sole: ['#2a2028', '#17111c'], belt: ['#33202a', '#1e121d'], hair: ['#33202a', '#1c111d'], cap: ['#5a4650', '#362838'] },
};
export const tex = c => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.NoColorSpace; t.anisotropy = 4; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; return t; };
