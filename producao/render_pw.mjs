// Gravador de episódios com o Chromium/Playwright desta máquina (substitui o lemo-opuscar quando ele não está instalado).
// A página precisa seguir o contrato: window.render(t), window.DUR e window.READY.
// Uso:
//   node producao/render_pw.mjs <pasta> stills <t1> <t2> …          → <pasta>/stills/t_<t>.png
//   node producao/render_pw.mjs <pasta> video <saida.mp4> [ini] [dur] [workers]
// Antes, copie as dependências como o render.sh faz (comum.js, fontes, comum/*.js, kit/*.js).
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { spawn, execFileSync } from 'node:child_process';

const [, , pasta, modo, ...resto] = process.argv;
const RAIZ = path.resolve(pasta); const FPS = 24, W = 1080, H = 1920;
const TIPOS = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.ttf': 'font/ttf', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2' };
const srv = http.createServer((req, res) => {
  const f = path.join(RAIZ, decodeURIComponent(req.url.split('?')[0]));
  if (!f.startsWith(RAIZ) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': TIPOS[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(res);
});
await new Promise((r) => srv.listen(0, '127.0.0.1', r)); const URL0 = `http://127.0.0.1:${srv.address().port}/index.html`;
const browser = await chromium.launch({ args: ['--disable-gpu-vsync', '--font-render-hinting=none'] });

async function abre(ini = 0) {
  const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
  page.on('pageerror', (e) => console.error('ERRO NA PÁGINA:', e.message));
  await page.goto(`${URL0}?ini=${ini}${process.env.QS || ""}`); await page.waitForFunction(() => window.READY === true, null, { timeout: 120000 });
  return page;
}
const quadro = (page, t, fmt = 'image/jpeg') => page.evaluate(([t, fmt]) => { window.render(t); return document.getElementById('c').toDataURL(fmt, 0.95); }, [t, fmt]);

if (modo === 'stills') {
  const page = await abre(0); fs.mkdirSync(path.join(RAIZ, 'stills'), { recursive: true });
  for (const s of resto) { const b64 = (await quadro(page, +s, 'image/png')).split(',')[1]; fs.writeFileSync(path.join(RAIZ, 'stills', `t_${s}.png`), Buffer.from(b64, 'base64')); console.log('still', s); }
} else {
  const [saida, ini0 = '0', dur0, nw = '4'] = resto;
  const p0 = await abre(+ini0); const DUR = dur0 ? +dur0 : await p0.evaluate(() => window.DUR); await p0.close();
  // um ffmpeg só, recebendo os quadros em ordem; os workers desenham quadros intercalados (k, k+WK, …)
  // (juntar partes com o concat perdia 1 quadro por parte)
  const N = Math.round(DUR * FPS), WK = +nw, t0 = Date.now(); let feitos = 0, prox = 0; const pront = new Map(); let acorda = null;
  const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-',
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-pix_fmt', 'yuv420p', path.resolve(saida)], { stdio: ['pipe', 'inherit', 'inherit'] });
  const escritor = (async () => {
    while (prox < N) {
      if (!pront.has(prox)) { await new Promise((r) => (acorda = r)); continue; }
      const buf = pront.get(prox); pront.delete(prox); prox++;
      if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once('drain', r));
      if (prox % 240 === 0) console.log(`${prox}/${N} quadros, ${((Date.now() - t0) / 1000).toFixed(0)} s`);
    }
    ff.stdin.end(); await new Promise((r) => ff.on('close', r));
  })();
  await Promise.all([...Array(WK)].map(async (_, k) => {
    const page = await abre(+ini0);
    for (let i = k; i < N; i += WK) {
      while (i - prox > 8 * WK) await new Promise((r) => setTimeout(r, 5));   // não deixa a memória crescer
      pront.set(i, Buffer.from((await quadro(page, i / FPS)).split(',')[1], 'base64')); feitos++; if (acorda) { const a = acorda; acorda = null; a(); }
    }
    await page.close();
  }));
  await escritor; console.log('vídeo (sem som):', saida, `${N} quadros em ${((Date.now() - t0) / 1000).toFixed(0)} s`);
}
await browser.close(); srv.close();
