// Ferramentas de DETALHE para o kit (pedido do criador, 21/12/2026: "o estilo de antes, com as cores, porém com mais detalhes e não tão chapado").
// Tudo em vetor, sem filter/blur. Formas no mesmo formato do kit: lista de pontos [x,y] | [cx,cy,x,y] | [c1x,c1y,c2x,c2y,x,y].
const forma = (g, pts) => { g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) { const p = pts[i]; if (p.length === 2) g.lineTo(p[0], p[1]); else if (p.length === 4) g.quadraticCurveTo(p[0], p[1], p[2], p[3]); else g.bezierCurveTo(p[0], p[1], p[2], p[3], p[4], p[5]); } g.closePath(); };
export const hash = (n) => { n = Math.sin(n * 127.1 + 311.7) * 43758.5453; return n - Math.floor(n); };

// converte uma forma (com curvas) numa lista de pontos retos
export function amostra(pts, por = 10) {
  const r = [[pts[0][0], pts[0][1]]]; let px = pts[0][0], py = pts[0][1];
  for (let i = 1; i <= pts.length; i++) {
    const p = pts[i % pts.length];
    if (p.length === 2) { r.push([p[0], p[1]]); px = p[0]; py = p[1]; }
    else if (p.length === 4) { for (let k = 1; k <= por; k++) { const t = k / por, u = 1 - t; r.push([u * u * px + 2 * u * t * p[0] + t * t * p[2], u * u * py + 2 * u * t * p[1] + t * t * p[3]]); } px = p[2]; py = p[3]; }
    else { for (let k = 1; k <= por; k++) { const t = k / por, u = 1 - t; r.push([u * u * u * px + 3 * u * u * t * p[0] + 3 * u * t * t * p[2] + t * t * t * p[4], u * u * u * py + 3 * u * u * t * p[1] + 3 * u * t * t * p[3] + t * t * t * p[5]]); } px = p[4]; py = p[5]; }
  }
  return r;
}
// borda de pelo: troca o contorno liso por tufos pontudos para fora (passo = distância entre tufos, amp = tamanho).
// onde(x, y) → false deixa aquele trecho liso (ex.: onde a cabeça cobre). cai = quanto os tufos pendem para baixo.
export function espeta(pts, amp, passo, sem = 1, onde = null, cai = 0.45) {
  const P = amostra(pts); let A = 0;
  for (let i = 0; i < P.length - 1; i++) A += P[i][0] * P[i + 1][1] - P[i + 1][0] * P[i][1];
  const sg = A >= 0 ? 1 : -1, r = []; let n = 0;
  for (let i = 0; i < P.length - 1; i++) {
    const [x0, y0] = P[i], [x1, y1] = P[i + 1], dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy); if (L < 0.01) continue;
    const ux = dx / L, uy = dy / L, nx = sg * uy, ny = -sg * ux, m = Math.max(1, Math.round(L / passo));
    for (let k = 0; k < m; k++) {
      const ax = x0 + dx * k / m, ay = y0 + dy * k / m, bx = x0 + dx * (k + 1) / m, by = y0 + dy * (k + 1) / m;
      r.push([ax, ay]);
      const mx = (ax + bx) / 2, my = (ay + by) / 2;
      if (!onde || onde(mx, my)) { const h = amp * (0.55 + 0.9 * hash(n * 1.37 + sem)); n++;
        r.push([mx + nx * h + ux * h * 0.25, my + ny * h + Math.abs(h) * cai]); }
    }
  }
  return r;
}
// luz (ou sombra) suave dentro de uma forma: gradiente radial em (x,y) raio r. cor 'r,g,b'.
export function luz(g, pts, x, y, r, cor = '255,240,215', a = 0.35, op = 'source-over') {
  g.save(); forma(g, pts); g.clip(); const gr = g.createRadialGradient(x, y, 0, x, y, r);
  gr.addColorStop(0, `rgba(${cor},${a})`); gr.addColorStop(1, `rgba(${cor},0)`); g.globalCompositeOperation = op; g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); g.restore();
}
// sombra em degradê linear dentro da forma (de (x0,y0) transparente até (x1,y1) com alfa a)
export function degrade(g, pts, x0, y0, x1, y1, cor = '20,10,20', a = 0.4) {
  g.save(); forma(g, pts); g.clip(); const gr = g.createLinearGradient(x0, y0, x1, y1);
  gr.addColorStop(0, `rgba(${cor},0)`); gr.addColorStop(1, `rgba(${cor},${a})`); g.fillStyle = gr; g.fillRect(Math.min(x0, x1) - 2000, Math.min(y0, y1) - 2000, 4000 + Math.abs(x1 - x0), 4000 + Math.abs(y1 - y0)); g.restore();
}
// pelagem: mechas curvas dentro da forma, em camadas (escuras, médias, claras). cores = [escura, clara, ponta]
export function pelagem(g, pts, caixa, n, cores, sem = 1, comp = 50, larg = 5, ang = 0) {
  const [x0, y0, x1, y1] = caixa; g.save(); forma(g, pts); g.clip(); g.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const x = x0 + hash(i * 1.71 + sem) * (x1 - x0), y = y0 + hash(i * 3.13 + sem * 2) * (y1 - y0), c = comp * (0.6 + 0.8 * hash(i * 5.3 + sem)), cur = (hash(i * 7.7 + sem) - 0.5) * c * 0.7;
    const cor = i % 5 === 0 ? cores[2] || cores[1] : i % 2 ? cores[1] : cores[0];
    g.strokeStyle = cor; g.lineWidth = larg * (0.6 + 0.7 * hash(i + sem * 9));
    const sx = Math.sin(ang), cx = Math.cos(ang);
    g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + cur * cx + c * 0.5 * sx, y + c * 0.5 * cx - cur * sx, x + cur * 0.4 * cx + c * sx, y + c * cx); g.stroke();
  }
  g.restore();
}
// tricô: fileiras de "v" (ponto de meia) dentro da forma
export function trico(g, pts, caixa, cor, passo = 22, larg = 3) {
  const [x0, y0, x1, y1] = caixa; g.save(); forma(g, pts); g.clip(); g.strokeStyle = cor; g.lineWidth = larg; g.lineCap = 'round'; g.lineJoin = 'round';
  for (let y = y0, f = 0; y < y1; y += passo * 0.9, f++) { g.beginPath(); for (let x = x0 + (f % 2) * passo * 0.5; x < x1; x += passo) { g.moveTo(x, y); g.lineTo(x + passo * 0.25, y + passo * 0.45); g.lineTo(x + passo * 0.5, y); } g.stroke(); }
  g.restore();
}
// faixa nórdica (barra de tricô): zigue-zague + losangos + pontinhos entre y e y+h, dentro da forma
export function faixaNordica(g, pts, x0, x1, y, h, fundo, cor1, cor2) {
  g.save(); forma(g, pts); g.clip(); g.fillStyle = fundo; g.fillRect(x0, y, x1 - x0, h);
  g.fillStyle = cor1; const p = h * 0.5;
  for (let x = x0; x < x1; x += p) { g.beginPath(); g.moveTo(x, y + h * 0.5); g.lineTo(x + p / 2, y + h * 0.18); g.lineTo(x + p, y + h * 0.5); g.lineTo(x + p / 2, y + h * 0.82); g.closePath(); g.fill(); }
  g.fillStyle = cor2; for (let x = x0 + p / 2; x < x1; x += p) { g.fillRect(x - h * 0.06, y + h * 0.44, h * 0.12, h * 0.12); }
  for (let x = x0; x < x1; x += h * 0.2) { g.fillRect(x, y + h * 0.02, h * 0.08, h * 0.08); g.fillRect(x, y + h * 0.9, h * 0.08, h * 0.08); }
  g.restore();
}
// rosa de Selbu (estrela de 8 pontas do tricô norueguês)
export function rosaSelbu(g, x, y, r, cor) {
  g.save(); g.translate(x, y); g.fillStyle = cor;
  for (let i = 0; i < 8; i++) { g.save(); g.rotate(i * Math.PI / 4); g.beginPath(); g.moveTo(0, -r * 0.12); g.lineTo(r * 0.34, -r * 0.5); g.lineTo(0, -r); g.lineTo(-r * 0.34, -r * 0.5); g.closePath(); g.fill(); g.restore(); }
  g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.rect(-r * 0.1, -r * 0.1, r * 0.2, r * 0.2); g.fill(); g.restore();
}
// brilho especular (faixa clara curta), para metal, couro, nariz etc.
export function reflexo(g, x0, y0, x1, y1, w, a = 0.7) {
  g.save(); g.strokeStyle = `rgba(255,255,245,${a})`; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); g.restore();
}
// costura (tracejado)
export function costura(g, pts, cor, w = 3, tr = [10, 8]) {
  g.save(); g.setLineDash(tr); g.strokeStyle = cor; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) { const p = pts[i]; if (p.length === 2) g.lineTo(p[0], p[1]); else g.quadraticCurveTo(p[0], p[1], p[2], p[3]); }
  g.stroke(); g.restore();
}
