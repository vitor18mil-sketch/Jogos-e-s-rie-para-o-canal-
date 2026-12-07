// Grava a cena quadro a quadro com Chromium e monta o vídeo com ffmpeg.
// Uso: node gravar.js [saida.mp4]
const { chromium } = require('playwright');
const { execFileSync } = require('child_process');
const http = require('http');
const path = require('path');
const fs = require('fs');

// Serve a partir da raiz do projeto: a cena carrega sprites de ../personagens.
const RAIZ = path.join(__dirname, '..');
// Qual cena gravar: PAGINA=teste/curta.html node ... (padrão: a vigília 16:9)
const PAGINA = process.env.PAGINA || 'teste/index.html';
const TIPOS = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png' };

function servidor() {
  const s = http.createServer((req, res) => {
    const rel = decodeURIComponent(req.url.split('?')[0]).replace(/^\/+/, '') || 'teste/index.html';
    const arq = path.join(RAIZ, rel);
    if (!arq.startsWith(RAIZ) || !fs.existsSync(arq) || fs.statSync(arq).isDirectory()) {
      res.writeHead(404).end('nao encontrado');
      return;
    }
    res.writeHead(200, { 'Content-Type': TIPOS[path.extname(arq)] || 'application/octet-stream' });
    fs.createReadStream(arq).pipe(res);
  });
  return new Promise((ok) => s.listen(0, '127.0.0.1', () => ok(s)));
}
const QUADROS = path.join(__dirname, 'quadros');
const SAIDA = process.argv[2] || path.join(__dirname, 'vigilia.mp4');

(async () => {
  fs.rmSync(QUADROS, { recursive: true, force: true });
  fs.mkdirSync(QUADROS, { recursive: true });

  const navegador = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader'] });
  const pagina = await navegador.newPage({ viewport: { width: 960, height: 540 } });

  const erros = [];
  pagina.on('console', (m) => m.type() === 'error' && erros.push(m.text()));
  pagina.on('pageerror', (e) => erros.push(String(e)));

  await pagina.addInitScript(() => { window.__CAPTURA = true; });
  const srv = await servidor();
  await pagina.goto(`http://127.0.0.1:${srv.address().port}/${PAGINA}`);
  await pagina.waitForFunction(() => window.CENA, null, { timeout: 30000 });
  // a tela do navegador do tamanho exato do quadro (16:9 ou 9:16)
  const dims = await pagina.evaluate(() => [window.CENA.L, window.CENA.A]);
  await pagina.setViewportSize({ width: dims[0], height: dims[1] });

  const { DUR, FPS } = await pagina.evaluate(() => ({ DUR: window.CENA.DUR, FPS: window.CENA.FPS }));
  const total = Math.round(DUR * FPS);
  console.log(`Gravando ${total} quadros (${DUR}s a ${FPS}fps)...`);

  const alvo = await pagina.$('#c');
  for (let n = 0; n < total; n++) {
    await pagina.evaluate((i) => window.CENA.quadroEm(i), n);
    await alvo.screenshot({ path: path.join(QUADROS, `q${String(n).padStart(4, '0')}.png`) });
    if (n % 24 === 0) process.stdout.write(`  ${n}/${total}\r`);
  }
  console.log(`  ${total}/${total} quadros`);

  await navegador.close();
  srv.close();

  if (erros.length) {
    console.error('\nErros no console:');
    erros.slice(0, 10).forEach((e) => console.error('  ' + e));
    process.exit(1);
  }

  execFileSync('ffmpeg', [
    '-v', 'error', '-y', '-framerate', String(FPS),
    '-i', path.join(QUADROS, 'q%04d.png'),
    '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '17',
    SAIDA,
  ], { stdio: 'inherit' });

  console.log('Vídeo: ' + SAIDA);
})();
