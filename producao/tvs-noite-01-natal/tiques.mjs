// Gera tiques.json (cliques e travas da roleta da noite) com a mesma configuração do index.html.
import fs from 'node:fs';
const ctx = new Proxy({}, { get: (_, k) => k === 'createImageData' ? (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }) : () => ({ addColorStop() {} }) });
globalThis.document = { createElement: () => ({ getContext: () => ctx }) };
const { tiquesTVs } = await import('./roleta_tvs.js');
const { MONSTROS } = await import('./monstros.js');
const PAL = JSON.parse(fs.readFileSync(new URL('./narracao_11labs/palavras_final.json', import.meta.url)));
const W = (i) => PAL[i][1];
const iK = MONSTROS.findIndex((m) => m.id === 'krampus'), iT = MONSTROS.findIndex((m) => m.id === 'tomte');
const CFG = { modo: 'noite', monstros: MONSTROS.map(() => () => {}), escolhido: iK, escolhido2: iT, travas: [W(10) + 0.02, W(11) + 0.02] };
fs.writeFileSync(new URL('./tiques.json', import.meta.url), JSON.stringify(Object.assign(tiquesTVs(CFG), { dur: W(12) - 0.1 })));
console.log('ok', CFG.travas);
