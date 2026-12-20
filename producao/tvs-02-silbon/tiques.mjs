// Gera tiques.json (cliques e trava da roleta) com a mesma configuração do index.html.
import fs from 'node:fs';
const ctx = new Proxy({}, { get: (_, k) => k === 'createImageData' ? (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }) : () => ({ addColorStop() {} }) });
globalThis.document = { createElement: () => ({ getContext: () => ctx }) };
const { tiquesTVs, TVS_DUR } = await import('./roleta_tvs.js');
const CFG = { modo: 'dia', monstros: Array(9).fill(() => {}), escolhido: 8, travas: [2.62] };
fs.writeFileSync(new URL('./tiques.json', import.meta.url), JSON.stringify(Object.assign(tiquesTVs(CFG), { dur: 4.47 })));
console.log(TVS_DUR(CFG));
