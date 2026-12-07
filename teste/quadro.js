// Renderiza UM quadro da cena. Para iterar rápido sem gravar o vídeo inteiro.
// Uso: node quadro.js <segundo> <saida.png>
const { chromium } = require('playwright');
const http = require('http');
const path = require('path');
const fs = require('fs');

// Serve a partir da raiz do projeto: a cena carrega sprites de ../personagens.
const RAIZ = path.join(__dirname, '..');
// Qual cena gravar: PAGINA=teste/curta.html node ... (padrão: a vigília 16:9)
const PAGINA = process.env.PAGINA || 'teste/index.html';
const TIPOS = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png' };
const SEG = Number(process.argv[2] ?? 8);
const SAIDA = process.argv[3] || path.join(__dirname, 'quadro.png');

(async () => {
  const srv = http.createServer((req, res) => {
    const rel = decodeURIComponent(req.url.split('?')[0]).replace(/^\/+/, '') || 'teste/index.html';
    const arq = path.join(RAIZ, rel);
    if (!arq.startsWith(RAIZ) || !fs.existsSync(arq) || fs.statSync(arq).isDirectory()) {
      res.writeHead(404).end(''); return;
    }
    res.writeHead(200, { 'Content-Type': TIPOS[path.extname(arq)] || 'application/octet-stream' });
    fs.createReadStream(arq).pipe(res);
  });
  await new Promise((ok) => srv.listen(0, '127.0.0.1', ok));

  const nav = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader'] });
  const pag = await nav.newPage({ viewport: { width: 960, height: 540 } });
  const erros = [];
  pag.on('pageerror', (e) => erros.push(String(e)));
  pag.on('console', (m) => m.type() === 'error' && erros.push(m.text()));

  await pag.addInitScript(() => { window.__CAPTURA = true; });
  await pag.goto(`http://127.0.0.1:${srv.address().port}/${PAGINA}`);
  await pag.waitForFunction(() => window.CENA, null, { timeout: 30000 });
  // a tela do navegador do tamanho exato do quadro (16:9 ou 9:16)
  const dims = await pag.evaluate(() => [window.CENA.L, window.CENA.A]);
  await pag.setViewportSize({ width: dims[0], height: dims[1] });

  const fps = await pag.evaluate(() => window.CENA.FPS);
  await pag.evaluate((n) => window.CENA.quadroEm(n), Math.round(SEG * fps));
  await (await pag.$('#c')).screenshot({ path: SAIDA });

  await nav.close(); srv.close();
  if (erros.length) { console.error(erros.slice(0, 5).join('\n')); process.exit(1); }
  console.log(SAIDA);
})();
