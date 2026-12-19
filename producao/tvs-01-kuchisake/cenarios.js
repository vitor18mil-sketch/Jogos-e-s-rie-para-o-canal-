// Cenários do Meio-dia 01 (Kuchisake-onna): rua residencial japonesa à noite com chuva, loja de conveniência, closes.
// Desenho vetorial nosso, em perspectiva de um ponto (mundo em metros: x lateral, y altura, z profundidade).
export const L = '#16111a';
export const hash = (n) => { n = Math.sin(n * 127.1 + 311.7) * 43758.5453; return n - Math.floor(n); };
export const ease = (x) => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x);
export const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const lerp = (a, b, k) => a + (b - a) * k;
const quad = (g, p) => { g.beginPath(); g.moveTo(...p[0]); for (const q of p.slice(1)) g.lineTo(...q); g.closePath(); };
export function camera({ cx = 0, ch = 1.6, f = 900, hz = 880, ox = 540 } = {}) {
  const P = (x, y, z) => [ox + (x - cx) * f / z, hz - (y - ch) * f / z]; P.f = f; P.hz = hz; P.esc = (z) => f / z; return P;
}
// ---------- elementos da rua ----------
function predio(g, P, lado, z0, z1, h, cor, seed, luzes = 1) {
  const x = lado * 5.6, x2 = lado * 12;
  // frente (virada para a câmera) e fachada (virada para a rua)
  quad(g, [P(x, 0, z0), P(x2, 0, z0), P(x2, h, z0), P(x, h, z0)]); g.fillStyle = cor[1]; g.fill();
  quad(g, [P(x, 0, z0), P(x, h, z0), P(x, h, z1), P(x, 0, z1)]); g.fillStyle = cor[0]; g.fill(); g.strokeStyle = 'rgba(0,0,0,.5)'; g.lineWidth = 2; g.stroke();
  // janelas na fachada
  const nz = Math.max(1, Math.round((z1 - z0) / 1.6)), ny = Math.max(1, Math.floor((h - 1) / 2.6));
  for (let i = 0; i < nz; i++) for (let j = 0; j < ny; j++) {
    const za = z0 + (i + 0.25) * (z1 - z0) / nz, zb = z0 + (i + 0.75) * (z1 - z0) / nz, ya = 1.2 + j * 2.6, yb = ya + 1.3;
    const r = hash(seed * 31 + i * 7 + j * 13), acesa = r < 0.28 * luzes;
    quad(g, [P(x, ya, za), P(x, yb, za), P(x, yb, zb), P(x, ya, zb)]);
    g.fillStyle = acesa ? (r < 0.12 ? '#ffcf7a' : '#bfe0ff') : '#0a0d18'; g.globalAlpha = acesa ? 0.9 : 1; g.fill(); g.globalAlpha = 1;
  }
  // beiral do telhado
  quad(g, [P(x, h, z0), P(x - lado * 0.4, h + 0.25, z0), P(x - lado * 0.4, h + 0.25, z1), P(x, h, z1)]); g.fillStyle = '#05070d'; g.fill();
}
function poste(g, P, x, z, lamp, T, intens) {
  const [bx, by] = P(x, 0, z), [tx, ty] = P(x, 8.4, z), w = Math.max(2, 0.24 * P.esc(z));
  g.fillStyle = '#0c0e14'; g.fillRect(bx - w / 2, ty, w, by - ty);
  const [c1x, c1y] = P(x - 0.9, 7.6, z), [c2x] = P(x + 0.9, 7.6, z); g.fillRect(c1x, c1y - w * 0.3, c2x - c1x, w * 0.6);   // travessa
  for (const dx of [-0.7, 0.7]) { const [ix, iy] = P(x + dx, 7.6, z); g.fillStyle = '#3a3f4a'; g.fillRect(ix - w * 0.2, iy - w * 0.9, w * 0.4, w * 0.9); g.fillStyle = '#0c0e14'; }
  if (lamp) { // braço e luminária voltados para a rua
    const [ax, ay] = P(x, 6.2, z), [lx, ly] = P(x - Math.sign(x) * 1.2, 6.3, z);
    g.strokeStyle = '#0c0e14'; g.lineWidth = Math.max(1.5, w * 0.35); g.beginPath(); g.moveTo(ax, ay); g.lineTo(lx, ly); g.stroke();
    g.fillStyle = intens > 0.05 ? `rgba(235,242,255,${0.5 + intens * 0.5})` : '#2a2f3a'; g.beginPath(); g.ellipse(lx, ly + w * 0.2, w * 0.9, w * 0.35, 0, 0, 6.3); g.fill();
    if (intens > 0.02) {
      g.save(); g.globalCompositeOperation = 'lighter';
      const R = 3.2 * P.esc(z), gl = g.createRadialGradient(lx, ly, 2, lx, ly, R * 0.6); gl.addColorStop(0, `rgba(220,235,255,${0.55 * intens})`); gl.addColorStop(1, 'rgba(220,235,255,0)'); g.fillStyle = gl; g.fillRect(lx - R, ly - R, R * 2, R * 2);
      // cone de luz até o chão
      const [g1x, g1y] = P(x - Math.sign(x) * 2.6, 0, z - 1.2), [g2x, g2y] = P(x + Math.sign(x) * 0.2, 0, z + 1.2);
      const cone = g.createLinearGradient(lx, ly, lx, g1y); cone.addColorStop(0, `rgba(200,220,255,${0.22 * intens})`); cone.addColorStop(1, `rgba(200,220,255,${0.05 * intens})`);
      g.fillStyle = cone; quad(g, [[lx - w * 0.6, ly], [lx + w * 0.6, ly], [Math.max(g1x, g2x), (g1y + g2y) / 2], [Math.min(g1x, g2x), (g1y + g2y) / 2]]); g.fill();
      const [cx, cy] = P(x - Math.sign(x) * 1.2, 0, z), poca = g.createRadialGradient(cx, cy, 2, cx, cy, 2.4 * P.esc(z)); poca.addColorStop(0, `rgba(200,220,255,${0.35 * intens})`); poca.addColorStop(1, 'rgba(200,220,255,0)');
      g.fillStyle = poca; g.beginPath(); g.ellipse(cx, cy, 2.6 * P.esc(z), 0.7 * P.esc(z) * (P.hz > 0 ? 1 : 1), 0, 0, 6.3); g.fill(); g.restore();
    }
  }
}
function fios(g, P, x, zs) {
  g.strokeStyle = 'rgba(8,10,16,.9)'; g.lineWidth = 1.6;
  for (const dy of [7.6, 7.9, 8.3]) for (let i = 0; i < zs.length - 1; i++) {
    const a = P(x, dy, zs[i]), b = P(x, dy, zs[i + 1]), m = P(x, dy - 0.45, (zs[i] + zs[i + 1]) / 2);
    g.beginPath(); g.moveTo(...a); g.quadraticCurveTo(m[0], m[1] + (m[1] - (a[1] + b[1]) / 2), ...b); g.stroke();
  }
  // fios atravessando a rua
  for (const z of zs.filter((_, i) => i % 2 === 0)) { const a = P(x, 8.3, z), b = P(-5.8, 6.5, z + 2); g.beginPath(); g.moveTo(...a); g.quadraticCurveTo((a[0] + b[0]) / 2, Math.max(a[1], b[1]) + 30 * P.esc(z) / 100, ...b); g.stroke(); }
}
export function maquina(g, P, x, z0, cor, T, seed) {   // máquina de bebidas na calçada, frente virada para a rua
  const xf = x + 0.6 * Math.sign(-x), h = 1.85, z1 = z0 + 1;
  quad(g, [P(x, 0, z0), P(xf, 0, z0), P(xf, h, z0), P(x, h, z0)]); g.fillStyle = cor; g.fill();                       // lateral
  quad(g, [P(xf, 0, z0), P(xf, h, z0), P(xf, h, z1), P(xf, 0, z1)]); g.fillStyle = '#e9f4ff'; g.fill();                 // frente acesa
  const pt = (u, v) => { const z = z0 + u * (z1 - z0); return P(xf, v * h, z); };
  quad(g, [pt(0.06, 0.45), pt(0.06, 0.95), pt(0.94, 0.95), pt(0.94, 0.45)]); g.fillStyle = '#cfe6f6'; g.fill();
  const cores = ['#d23a3a', '#2a7ad8', '#f2b632', '#3aa860', '#ffffff', '#8a4ad8'];
  for (let r = 0; r < 3; r++) for (let i = 0; i < 6; i++) { const u0 = 0.1 + i * 0.135, v0 = 0.52 + r * 0.14; quad(g, [pt(u0, v0), pt(u0, v0 + 0.09), pt(u0 + 0.08, v0 + 0.09), pt(u0 + 0.08, v0)]); g.fillStyle = cores[(i + r * 2 + seed) % 6]; g.fill(); }
  quad(g, [pt(0.1, 0.06), pt(0.1, 0.18), pt(0.9, 0.18), pt(0.9, 0.06)]); g.fillStyle = '#1a1d24'; g.fill();               // saída
  quad(g, [pt(0, 0), pt(0, 1), pt(1, 1), pt(1, 0)]); g.strokeStyle = L; g.lineWidth = Math.max(1.5, 0.05 * P.esc(z0)); g.stroke();
  // brilho na calçada molhada
  g.save(); g.globalCompositeOperation = 'lighter'; const [cx, cy] = pt(0.5, 0), gl = g.createRadialGradient(cx, cy, 2, cx, cy, 2.2 * P.esc(z0 + 0.5));
  gl.addColorStop(0, 'rgba(170,215,255,.35)'); gl.addColorStop(1, 'rgba(170,215,255,0)'); g.fillStyle = gl; g.fillRect(cx - 400, cy - 300, 800, 600);
  const [fx, fy] = pt(0.5, 0.75), gl2 = g.createRadialGradient(fx, fy, 2, fx, fy, 1.4 * P.esc(z0 + 0.5)); gl2.addColorStop(0, 'rgba(200,230,255,.25)'); gl2.addColorStop(1, 'rgba(200,230,255,0)'); g.fillStyle = gl2; g.fillRect(fx - 400, fy - 400, 800, 800); g.restore();
}
function abrigo(g, P, z0, z1, T) {   // ponto de ônibus de vidro na calçada esquerda
  const xa = -5.0, xb = -3.5;
  quad(g, [P(xa, 0.15, z0), P(xa, 2.35, z0), P(xa, 2.35, z1), P(xa, 0.15, z1)]); g.fillStyle = 'rgba(150,190,220,.16)'; g.fill(); g.strokeStyle = '#2a3140'; g.lineWidth = 3; g.stroke();
  // bilhete colado no vidro
  const b = [P(xa + 0.01, 1.3, 7.4), P(xa + 0.01, 1.6, 7.4), P(xa + 0.01, 1.6, 7.7), P(xa + 0.01, 1.3, 7.7)]; quad(g, b); g.fillStyle = '#e8e2cf'; g.fill();
  // relógio/quadro de horários
  const q = [P(xa + 0.01, 1.2, 6.2), P(xa + 0.01, 1.9, 6.2), P(xa + 0.01, 1.9, 6.8), P(xa + 0.01, 1.2, 6.8)]; quad(g, q); g.fillStyle = '#dfe6ee'; g.fill();
  quad(g, [P(xa - 0.1, 2.35, z0 - 0.2), P(xb + 0.2, 2.45, z0 - 0.2), P(xb + 0.2, 2.45, z1 + 0.2), P(xa - 0.1, 2.35, z1 + 0.2)]); g.fillStyle = '#1b2030'; g.fill(); g.strokeStyle = '#0b0e16'; g.stroke();
  for (const z of [z0, z1]) { const [bx, by] = P(xb, 0, z), [, ty] = P(xb, 2.4, z); g.fillStyle = '#2a3140'; g.fillRect(bx - 2, ty, Math.max(3, 0.07 * P.esc(z)), by - ty); }
  quad(g, [P(-4.9, 0.45, z0 + 0.4), P(-4.5, 0.45, z0 + 0.4), P(-4.5, 0.45, z1 - 0.4), P(-4.9, 0.45, z1 - 0.4)]); g.fillStyle = '#3a4252'; g.fill();   // banco
  // placa do ponto
  const [sx, sy] = P(-3.4, 0, z0 - 0.4), [, sy2] = P(-3.4, 2.3, z0 - 0.4), r = 0.32 * P.esc(z0 - 0.4); g.fillStyle = '#20242e'; g.fillRect(sx - 2, sy2, 4, sy - sy2);
  g.beginPath(); g.arc(sx, sy2, r, 0, 6.3); g.fillStyle = '#e8eef4'; g.fill(); g.lineWidth = r * 0.25; g.strokeStyle = '#2a7ad8'; g.stroke();
  g.fillStyle = '#2a7ad8'; g.font = `bold ${Math.round(r * 0.7)}px IPAGothic, sans-serif`; g.textAlign = 'center'; g.fillText('バス', sx, sy2 + r * 0.25); g.textAlign = 'left';
  // luz fria do abrigo
  g.save(); g.globalCompositeOperation = 'lighter'; const [lx, ly] = P(-4.3, 2.3, (z0 + z1) / 2), gl = g.createRadialGradient(lx, ly, 2, lx, ly, 2.6 * P.esc((z0 + z1) / 2)); gl.addColorStop(0, 'rgba(190,220,255,.3)'); gl.addColorStop(1, 'rgba(190,220,255,0)'); g.fillStyle = gl; g.fillRect(lx - 600, ly - 200, 1200, 900); g.restore();
}
// rua completa. o: { cam, T, postes: {z: intensidade}, objetos: [{z, desenha(g,P)}], abrigo, maquinas, chuva, neblina }
export function rua(g, o) {
  const P = o.cam || camera(), T = o.T || 0, hz = P.hz;
  const ceu = g.createLinearGradient(0, 0, 0, hz); ceu.addColorStop(0, '#04060c'); ceu.addColorStop(1, '#131b2e'); g.fillStyle = ceu; g.fillRect(0, 0, 1080, hz + 2);
  const chao = g.createLinearGradient(0, hz, 0, 1920); chao.addColorStop(0, '#141a28'); chao.addColorStop(1, '#07090f'); g.fillStyle = chao; g.fillRect(0, hz, 1080, 1920 - hz);
  // calçadas (meio-fio) e faixas
  g.strokeStyle = 'rgba(120,140,170,.25)'; g.lineWidth = 3; for (const x of [-3.2, 3.2]) { g.beginPath(); g.moveTo(...P(x, 0, 1.2)); g.lineTo(...P(x, 0, 200)); g.stroke(); }
  g.strokeStyle = 'rgba(230,230,210,.35)'; for (let z = 2; z < 80; z += 4) { const a = P(0, 0, z), b = P(0, 0, z + 1.8); g.lineWidth = Math.max(1, 0.12 * P.esc(z)); g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); }
  // reflexos no asfalto molhado (riscos verticais sob as luzes)
  g.save(); g.globalCompositeOperation = 'lighter';
  for (const [x, y, z, cor, a] of o.reflexos || []) { const [sx, sy] = P(x, 0, z), [, ly] = P(x, y, z), len = (sy - ly) * 0.9, w = 0.5 * P.esc(z);
    const gr = g.createLinearGradient(0, sy, 0, sy + len); gr.addColorStop(0, `rgba(${cor},${a})`); gr.addColorStop(1, `rgba(${cor},0)`); g.fillStyle = gr; g.fillRect(sx - w / 2, sy, w, len); }
  g.restore();
  // itens ordenados do fundo para a frente, com neblina entre eles
  const itens = [];
  const PR = [[-1, 2, 9, 7, 1], [-1, 9, 17, 9.5, 2], [-1, 17, 26, 6.5, 3], [-1, 26, 38, 8.5, 4], [-1, 38, 52, 7, 5], [-1, 52, 70, 9, 6],
              [1, 2, 11, 8, 7], [1, 11, 20, 6, 8], [1, 20, 31, 9, 9], [1, 31, 44, 7.5, 10], [1, 44, 60, 8.5, 11], [1, 60, 75, 6.5, 12]];
  const cores = [['#121829', '#0c1120'], ['#161c2c', '#0e1322'], ['#10151f', '#0a0e18']];
  for (const [l, z0, z1, h, s] of PR) itens.push({ z: z0, f: () => predio(g, P, l, z0, z1, h, cores[s % 3], s, o.luzes ?? 1) });
  itens.push({ z: 80, f: () => { quad(g, [P(-12, 0, 80), P(12, 0, 80), P(12, 10, 80), P(-12, 10, 80)]); g.fillStyle = '#0c1020'; g.fill(); } });
  const ZP = [5, 13, 21, 29, 37, 45, 53, 61]; itens.push({ z: 61.5, f: () => fios(g, P, 4.8, ZP) });
  for (const z of ZP) { const lamp = z === 13 || z === 37 || z === 61; itens.push({ z, f: () => poste(g, P, 4.8, z, lamp, T, (o.postes && o.postes[z] !== undefined) ? o.postes[z] : lamp ? 1 : 0) }); }
  if (o.maquinas !== false) { itens.push({ z: 11, f: () => maquina(g, P, -5.3, 11, '#2a5fb0', T, 1) }); itens.push({ z: 12.05, f: () => maquina(g, P, -5.3, 12.05, '#b8302a', T, 3) }); }
  if (o.abrigo !== false) itens.push({ z: 6, f: () => abrigo(g, P, 6, 8.6, T) });
  for (const ob of o.objetos || []) itens.push({ z: ob.z, f: () => ob.desenha(g, P) });
  itens.sort((a, b) => b.z - a.z);
  let zAnt = 200; const neb = o.neblina ?? 1;
  for (const it of itens) { const dz = zAnt - it.z; if (dz > 0.2) { g.fillStyle = `rgba(22,30,48,${(1 - Math.exp(-dz / 28)) * 0.55 * neb})`; g.fillRect(0, 0, 1080, 1920); } zAnt = it.z; it.f(); }
  if (o.chuva !== false) chuva(g, T, o.chuvaForte || 1);
}
export function chuva(g, T, forte = 1, seed = 0) {
  g.save(); g.lineCap = 'round';
  for (let i = 0; i < 160 * forte; i++) { const prof = hash(i * 1.3 + seed), vel = 1400 + prof * 1600, x = (hash(i * 2.1 + seed) * 1300 + T * 140) % 1300 - 110, y = (hash(i * 3.7 + seed) * 2200 + T * vel) % 2200 - 140, len = 18 + prof * 46;
    g.strokeStyle = `rgba(190,210,235,${0.12 + prof * 0.25})`; g.lineWidth = 1 + prof * 1.6; g.beginPath(); g.moveTo(x, y); g.lineTo(x - len * 0.12, y + len); g.stroke(); }
  for (let i = 0; i < 26 * forte; i++) { const k = (T * 2.2 + hash(i * 5.3 + seed)) % 1, x = hash(i * 9.1 + seed) * 1080, y = 1200 + hash(i * 4.4 + seed) * 700;
    g.strokeStyle = `rgba(190,210,235,${0.35 * (1 - k)})`; g.lineWidth = 1.5; g.beginPath(); g.ellipse(x, y, 4 + k * 22, 1 + k * 5, 0, 0, 6.3); g.stroke(); }
  g.restore();
}
// fundo de close: luzes desfocadas da rua (bokeh) + chuva
export function bokeh(g, T, base = ['#0a0f1c', '#141c30'], cores = ['170,210,255', '255,200,120', '230,240,255'], seed = 1) {
  const gr = g.createLinearGradient(0, 0, 0, 1920); gr.addColorStop(0, base[0]); gr.addColorStop(1, base[1]); g.fillStyle = gr; g.fillRect(0, 0, 1080, 1920);
  g.save(); g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 22; i++) { const x = hash(i * 7.7 + seed) * 1080 + Math.sin(T * 0.3 + i) * 10, y = 200 + hash(i * 3.1 + seed) * 1100, r = 40 + hash(i * 1.9 + seed) * 110, c = cores[i % cores.length];
    const b = g.createRadialGradient(x, y, r * 0.2, x, y, r); b.addColorStop(0, `rgba(${c},${0.10 + hash(i) * 0.08})`); b.addColorStop(0.8, `rgba(${c},${0.06})`); b.addColorStop(1, `rgba(${c},0)`); g.fillStyle = b; g.beginPath(); g.arc(x, y, r, 0, 6.3); g.fill(); }
  g.restore();
}
// ---------- loja de conveniência (interior em perspectiva) ----------
export function loja(g, o) {
  const P = o.cam || camera({ ch: 1.6, hz: 760 }), T = o.T || 0, pisca = o.pisca ?? 1;
  g.fillStyle = '#c9d2d6'; g.fillRect(0, 0, 1080, 1920);
  // teto, chão xadrez e paredes do corredor
  quad(g, [P(-3, 3, 1), P(3, 3, 1), P(3, 3, 14), P(-3, 3, 14)]); g.fillStyle = '#dfe5e8'; g.fill();
  quad(g, [P(-3, 0, 1), P(3, 0, 1), P(3, 0, 14), P(-3, 0, 14)]); g.fillStyle = '#d8dcd8'; g.fill();
  for (let z = 1; z < 14; z += 0.6) for (let x = -3; x < 3; x += 0.6) if ((Math.round(z / 0.6) + Math.round(x / 0.6)) % 2) { quad(g, [P(x, 0, z), P(x + 0.6, 0, z), P(x + 0.6, 0, z + 0.6), P(x, 0, z + 0.6)]); g.fillStyle = '#b9bfbd'; g.fill(); }
  quad(g, [P(-3, 0, 14), P(3, 0, 14), P(3, 3, 14), P(-3, 3, 14)]); g.fillStyle = '#e8ecee'; g.fill();
  // geladeiras no fundo
  for (let i = 0; i < 5; i++) { const x0 = -2.6 + i * 1.04; quad(g, [P(x0, 0.1, 13.9), P(x0 + 0.98, 0.1, 13.9), P(x0 + 0.98, 2.2, 13.9), P(x0, 2.2, 13.9)]); g.fillStyle = '#eef6fb'; g.fill(); g.strokeStyle = '#8a959c'; g.lineWidth = 2; g.stroke(); }
  // lâmpadas fluorescentes
  for (let z = 2; z < 14; z += 2.4) { const fl = (z === 6.8 && hash(Math.floor(T * 14)) > pisca) ? 0.25 : 1; quad(g, [P(-0.3, 2.98, z), P(0.3, 2.98, z), P(0.3, 2.98, z + 1.2), P(-0.3, 2.98, z + 1.2)]); g.fillStyle = `rgba(255,255,255,${fl})`; g.fill(); }
  // prateleiras dos dois lados (corredor das balas)
  for (const s of [-1, 1]) for (let z = 1.5; z < 12; z += 2.2) {
    const x = s * 1.1, x2 = s * 2.6;
    quad(g, [P(x, 0, z), P(x, 1.7, z), P(x, 1.7, z + 2), P(x, 0, z + 2)]); g.fillStyle = '#eef1f2'; g.fill(); g.strokeStyle = '#9aa3a8'; g.lineWidth = 2; g.stroke();
    quad(g, [P(x, 0, z), P(x2, 0, z), P(x2, 1.7, z), P(x, 1.7, z)]); g.fillStyle = '#c4cacd'; g.fill();
    for (let r = 0; r < 4; r++) { const y = 0.15 + r * 0.42; quad(g, [P(x, y, z), P(x, y + 0.04, z), P(x, y + 0.04, z + 2), P(x, y, z + 2)]); g.fillStyle = '#8a9398'; g.fill();
      for (let k = 0; k < 7; k++) { const za = z + 0.1 + k * 0.27, hh = 0.22 + hash(z * 9 + r * 3 + k + s) * 0.12, c = ['#e85a3a', '#f2b632', '#d8a03a', '#3aa0d8', '#e86aa8', '#7ac85a'][Math.floor(hash(k * 3.3 + r + z + s) * 6)];
        quad(g, [P(x, y + 0.05, za), P(x, y + 0.05 + hh, za), P(x, y + 0.05 + hh, za + 0.22), P(x, y + 0.05, za + 0.22)]); g.fillStyle = c; g.fill(); } }
  }
  for (const ob of (o.objetos || []).sort((a, b) => b.z - a.z)) ob.desenha(g, P);
  // loja quase fechada: luz baixa, só as fluorescentes brilham
  g.save(); g.globalCompositeOperation = 'multiply'; g.fillStyle = o.tom || '#4c5662'; g.fillRect(0, 0, 1080, 1920); g.restore();
  g.save(); g.globalCompositeOperation = 'lighter'; for (let z = 2; z < 14; z += 2.4) { const [x, y] = P(0, 2.98, z + 0.6), r = 2.2 * P.esc(z + 0.6), gl = g.createRadialGradient(x, y, 2, x, y, r); gl.addColorStop(0, 'rgba(220,240,235,.09)'); gl.addColorStop(1, 'rgba(220,240,235,0)'); g.fillStyle = gl; g.fillRect(x - r, y - r, 2 * r, 2 * r); } g.restore();
}
// pele de câmera de segurança: cinza-azulado, granulado, linhas, texto
export function cctv(g, T, cam, hora, ruidoCv) {
  g.save(); g.globalCompositeOperation = 'saturation'; g.fillStyle = 'hsl(0,0%,50%)'; g.fillRect(0, 0, 1080, 1920); g.restore();
  g.save(); g.globalCompositeOperation = 'multiply'; g.fillStyle = '#9fc4c0'; g.fillRect(0, 0, 1080, 1920); g.restore();
  g.save(); g.globalAlpha = 0.18; g.imageSmoothingEnabled = false; g.drawImage(ruidoCv[Math.floor(T * 24) % ruidoCv.length], 0, 0, 1080, 1920); g.restore();
  g.fillStyle = 'rgba(0,0,0,.18)'; for (let y = (T * 60) % 6; y < 1920; y += 6) g.fillRect(0, y, 1080, 2);
  const v = g.createRadialGradient(540, 960, 500, 540, 960, 1150); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.75)'); g.fillStyle = v; g.fillRect(0, 0, 1080, 1920);
  g.font = 'bold 44px "JetBrains Mono", monospace'; g.fillStyle = '#f2f2ea'; g.shadowColor = '#000'; g.shadowBlur = 6;
  g.fillText(cam, 170, 330); g.fillText(hora, 170, 386); if (Math.floor(T * 2) % 2) { g.fillStyle = '#ff3a2a'; g.beginPath(); g.arc(860, 316, 14, 0, 6.3); g.fill(); g.fillStyle = '#f2f2ea'; g.fillText('REC', 790 - 100, 330); }
  g.shadowBlur = 0;
}
// bala dura âmbar
export function bala(g, x, y, r, rot = 0) {
  g.save(); g.translate(x, y); g.rotate(rot); g.beginPath(); g.ellipse(0, 0, r, r * 0.82, 0, 0, 6.3); g.fillStyle = '#e8932a'; g.fill(); g.lineWidth = Math.max(2, r * 0.18); g.strokeStyle = L; g.stroke();
  g.beginPath(); g.ellipse(-r * 0.3, -r * 0.28, r * 0.32, r * 0.2, -0.5, 0, 6.3); g.fillStyle = 'rgba(255,240,200,.8)'; g.fill(); g.restore();
}
