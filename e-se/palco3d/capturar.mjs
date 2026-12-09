// Abre o palco 3D no Chromium headless e renderiza uma lista de pedidos.
// Uso: node e-se/palco3d/capturar.mjs pedidos.json pasta_saida [/caminho/da/pagina.html]
// pedidos.json: [{"nome": "x", "t": 0, "w": 360, "h": 640, "cam": {...}, "estado": {...}}, ...]
// Cada imagem sai em baixa resolução (w x h); quem monta o vídeo amplia sem suavizar.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const TIPOS = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json' };

const [, , arqPedidos, saida, pagina = '/e-se/palco3d/index.html'] = process.argv;
const pedidos = JSON.parse(fs.readFileSync(arqPedidos, 'utf8'));
fs.mkdirSync(saida, { recursive: true });

const srv = http.createServer((req, res) => {
  const p = path.join(RAIZ, decodeURIComponent(req.url.split('?')[0]));
  if (!p.startsWith(RAIZ) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': TIPOS[path.extname(p)] || 'application/octet-stream' });
  fs.createReadStream(p).pipe(res);
});
await new Promise((ok) => srv.listen(0, '127.0.0.1', ok));
const porta = srv.address().port;

const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage();
page.on('console', (m) => { if (m.type() === 'error') console.error('[palco]', m.text()); });
page.on('pageerror', (e) => console.error('[palco]', e.message));
await page.goto(`http://127.0.0.1:${porta}${pagina}`);
await page.waitForFunction(() => window.pronto === true, null, { timeout: 60000 });

const t0 = Date.now();
for (const [i, ped] of pedidos.entries()) {
  const url = await page.evaluate((s) => window.render(s), ped);
  const nome = ped.nome || String(i).padStart(5, '0');
  fs.writeFileSync(path.join(saida, nome + '.png'), Buffer.from(url.split(',')[1], 'base64'));
  if (i % 24 === 0) console.log(`${i + 1}/${pedidos.length}  ${((Date.now() - t0) / 1000).toFixed(1)} s`);
}
await browser.close(); srv.close();
console.log('ok', pedidos.length, 'imagens em', saida);
