// Cenários do Meio-dia 01 no estilo "palco de frente": tudo desenhado de frente, contorno preto grosso,
// texturas (blocos, tábuas, azulejos), muitos objetos, luz limpa em pontos (sem neblina nem grão).
// Desenho 100% nosso. Quadro 1080x1920.
export const L = '#141019';
export const hash = (n) => { n = Math.sin(n * 127.1 + 311.7) * 43758.5453; return n - Math.floor(n); };
const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));

// ---------- primitivas ----------
export function ret(g, x, y, w, h, cor, lw = 6, r = 0) { g.beginPath(); if (r) g.roundRect(x, y, w, h, r); else g.rect(x, y, w, h); if (cor) { g.fillStyle = cor; g.fill(); } if (lw) { g.lineWidth = lw; g.strokeStyle = L; g.stroke(); } }
export function poli(g, pts, cor, lw = 6) { g.beginPath(); g.moveTo(...pts[0]); for (const p of pts.slice(1)) g.lineTo(...p); g.closePath(); if (cor) { g.fillStyle = cor; g.fill(); } if (lw) { g.lineWidth = lw; g.strokeStyle = L; g.stroke(); } }
export function circ(g, x, y, r, cor, lw = 6) { g.beginPath(); g.arc(x, y, r, 0, 6.2832); if (cor) { g.fillStyle = cor; g.fill(); } if (lw) { g.lineWidth = lw; g.strokeStyle = L; g.stroke(); } }
export function linha(g, pts, cor = L, lw = 4) { g.beginPath(); g.moveTo(...pts[0]); for (const p of pts.slice(1)) g.lineTo(...p); g.strokeStyle = cor; g.lineWidth = lw; g.lineCap = 'round'; g.stroke(); }
export function brilho(g, x, y, r, cor, a) { g.save(); g.globalCompositeOperation = 'lighter'; const gr = g.createRadialGradient(x, y, 1, x, y, r); gr.addColorStop(0, `rgba(${cor},${a})`); gr.addColorStop(1, `rgba(${cor},0)`); g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); g.restore(); }
export function texto(g, s, x, y, px, cor, peso = 'bold', fonte = '"Inter Display", sans-serif', al = 'center') { g.font = `${peso} ${px}px ${fonte}`; g.fillStyle = cor; g.textAlign = al; g.fillText(s, x, y); g.textAlign = 'left'; }
const JP = 'IPAGothic, sans-serif';
// faixa de sombra (cel) dentro de um retângulo: lado direito/baixo mais escuro
function sombraRet(g, x, y, w, h, cor, frac = 0.18, lado = 'dir') { g.fillStyle = cor; if (lado === 'dir') g.fillRect(x + w * (1 - frac), y, w * frac, h); else g.fillRect(x, y + h * (1 - frac), w, h * frac); }

// noite: escurece tudo e abre "buracos" de luz (luzes = [x, y, raio, força 0..1])
let _cv = null;
export function noite(g, luzes, escuro = 0.62, cor = '6,8,22') {
  if (!_cv) { _cv = document.createElement('canvas'); _cv.width = 1080; _cv.height = 1920; }
  const c = _cv.getContext('2d'); c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, 1080, 1920); c.fillStyle = `rgba(${cor},${escuro})`; c.fillRect(0, 0, 1080, 1920);
  c.globalCompositeOperation = 'destination-out';
  for (const [x, y, r, f0] of luzes) { const f = f0 * 0.82; const gr = c.createRadialGradient(x, y, r * 0.05, x, y, r); gr.addColorStop(0, `rgba(0,0,0,${f})`); gr.addColorStop(0.55, `rgba(0,0,0,${f * 0.55})`); gr.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = gr; c.fillRect(x - r, y - r, 2 * r, 2 * r); }
  g.drawImage(_cv, 0, 0);
}
// ---------- texturas ----------
export function blocos(g, x, y, w, h, base, seed = 1) {   // muro de blocos de concreto
  ret(g, x, y, w, h, base, 0); g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
  const bw = 120, bh = 60;
  for (let j = 0; j * bh < h; j++) for (let i = -1; i * bw < w + bw; i++) {
    const bx = x + i * bw + (j % 2) * bw / 2, by = y + j * bh, t = hash(i * 7 + j * 13 + seed);
    g.fillStyle = `rgba(255,255,255,${0.02 + t * 0.05})`; g.fillRect(bx + 3, by + 3, bw - 6, bh - 6);
    g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(bx + 3, by + bh - 12, bw - 6, 9);
    if (t > 0.86) { linha(g, [[bx + 30, by + 14], [bx + 44, by + 30], [bx + 40, by + 46]], 'rgba(0,0,0,.35)', 2); }
    g.strokeStyle = L; g.lineWidth = 3; g.strokeRect(bx, by, bw, bh);
  }
  g.restore(); g.lineWidth = 6; g.strokeStyle = L; g.strokeRect(x, y, w, h);
}
function telhado(g, x, y, w, cor, cor2) {   // beiral de telhas (kawara) com pontas redondas
  poli(g, [[x - 30, y + 60], [x + w + 30, y + 60], [x + w, y], [x, y]], cor, 6);
  for (let i = 0; i < w + 60; i += 44) { g.beginPath(); g.arc(x - 30 + i + 22, y + 60, 22, 0, Math.PI); g.fillStyle = cor2; g.fill(); g.lineWidth = 5; g.strokeStyle = L; g.stroke(); linha(g, [[x - 30 + i + 22, y + 4], [x - 30 + i + 22, y + 58]], 'rgba(0,0,0,.35)', 3); }
}
function janela(g, x, y, w, h, acesa, T = 0, seed = 0, cortina = '#b5644a') {
  ret(g, x - 10, y - 10, w + 20, h + 20, '#5a6070', 6);
  if (acesa) { const gr = g.createLinearGradient(0, y, 0, y + h); gr.addColorStop(0, '#ffd98e'); gr.addColorStop(1, '#f0a45a'); g.fillStyle = gr; g.fillRect(x, y, w, h);
    g.fillStyle = cortina; g.fillRect(x, y, w * 0.28, h); g.fillRect(x + w * 0.72, y, w * 0.28, h); g.fillStyle = 'rgba(0,0,0,.18)'; for (let i = 0; i < 4; i++) { g.fillRect(x + 8 + i * w * 0.06, y, 4, h); g.fillRect(x + w * 0.74 + i * w * 0.06, y, 4, h); } }
  else { g.fillStyle = '#1d2236'; g.fillRect(x, y, w, h); g.fillStyle = 'rgba(160,180,230,.12)'; poli(g, [[x + w * 0.1, y + h], [x + w * 0.4, y], [x + w * 0.55, y], [x + w * 0.25, y + h]], 'rgba(160,180,230,.12)', 0); }
  g.strokeStyle = L; g.lineWidth = 5; g.strokeRect(x, y, w, h); linha(g, [[x + w / 2, y], [x + w / 2, y + h]], L, 5);
  for (let i = 1; i < 3; i++) linha(g, [[x, y + h * i / 3], [x + w, y + h * i / 3]], 'rgba(20,16,25,.6)', 3);   // grade
  ret(g, x - 18, y + h + 8, w + 36, 14, '#6a7080', 5);
}
function arCond(g, x, y) {   // unidade externa do ar-condicionado
  ret(g, x, y, 200, 140, '#c9ccd2', 6, 8); circ(g, x + 72, y + 70, 52, '#9aa0a8', 5);
  for (let i = 0; i < 6; i++) { const a = i * 1.047; linha(g, [[x + 72, y + 70], [x + 72 + Math.cos(a) * 46, y + 70 + Math.sin(a) * 46]], '#6a7078', 4); }
  for (let i = 0; i < 5; i++) linha(g, [[x + 140, y + 30 + i * 18], [x + 186, y + 30 + i * 18]], '#8a9098', 4);
  ret(g, x + 20, y + 140, 20, 16, '#5a6070', 4); ret(g, x + 160, y + 140, 20, 16, '#5a6070', 4);
}
function vaso(g, x, y, s = 1, seed = 1) {   // vaso com planta
  for (let i = 0; i < 7; i++) { const a = -2.6 + i * 0.36 + hash(seed + i) * 0.2, len = (70 + hash(seed * 3 + i) * 50) * s;
    g.save(); g.translate(x, y - 40 * s); g.rotate(a + 1.57); g.beginPath(); g.ellipse(0, -len / 2, 14 * s, len / 2, 0, 0, 6.3); g.fillStyle = i % 2 ? '#2f6a4a' : '#3d8a5a'; g.fill(); g.lineWidth = 4; g.strokeStyle = L; g.stroke(); g.restore(); }
  poli(g, [[x - 44 * s, y - 50 * s], [x + 44 * s, y - 50 * s], [x + 34 * s, y], [x - 34 * s, y]], '#b86a3a', 5); ret(g, x - 50 * s, y - 62 * s, 100 * s, 16 * s, '#d07a44', 5);
}
// chuva: riscos + respingos no chão (y0 = linha do chão onde caem os respingos)
export function chuva(g, T, ny = [1500, 1900], forte = 1, seed = 0) {
  g.save(); g.lineCap = 'round';
  for (let i = 0; i < 170 * forte; i++) { const p = hash(i * 1.3 + seed), vel = 1700 + p * 1400, x = (hash(i * 2.1 + seed) * 1240 + T * 120) % 1240 - 80, y = (hash(i * 3.7 + seed) * 2300 + T * vel) % 2300 - 200, len = 24 + p * 40;
    g.strokeStyle = `rgba(200,215,240,${0.18 + p * 0.32})`; g.lineWidth = 1.5 + p * 1.5; g.beginPath(); g.moveTo(x, y); g.lineTo(x - len * 0.1, y + len); g.stroke(); }
  for (let i = 0; i < 40 * forte; i++) { const k = (T * 2.6 + hash(i * 5.3 + seed)) % 1, x = hash(i * 9.1 + seed) * 1080, y = ny[0] + hash(i * 4.4 + seed) * (ny[1] - ny[0]);
    g.strokeStyle = `rgba(200,215,240,${0.55 * (1 - k)})`; g.lineWidth = 2; g.beginPath(); g.ellipse(x, y, 4 + k * 20, 1.5 + k * 5, 0, 0, 6.3); g.stroke();
    if (k < 0.25) { g.fillStyle = `rgba(220,230,250,${0.7 * (1 - k * 4)})`; for (const s of [-1, 1]) { g.beginPath(); g.arc(x + s * k * 40, y - 14 * Math.sin(k * 12), 2.5, 0, 6.3); g.fill(); } } }
  g.restore();
}
function poca(g, x, y, w, h, refl) {   // poça d'água com reflexos (lista de [dx, cor, largura])
  g.save(); g.beginPath(); g.ellipse(x, y, w, h, 0, 0, 6.3); g.clip(); g.fillStyle = '#26304c'; g.fillRect(x - w, y - h, 2 * w, 2 * h);
  for (const [dx, cor, lw] of refl) { const gr = g.createLinearGradient(0, y - h, 0, y + h); gr.addColorStop(0, `rgba(${cor},.85)`); gr.addColorStop(1, `rgba(${cor},.1)`); g.fillStyle = gr; g.fillRect(x + dx - lw / 2, y - h, lw, 2 * h); }
  g.restore(); g.beginPath(); g.ellipse(x, y, w, h, 0, 0, 6.3); g.strokeStyle = 'rgba(140,160,200,.5)'; g.lineWidth = 3; g.stroke();
}
function poste(g, x, yTopo, yChao, T) {   // poste de concreto com cruzetas, isoladores, transformador e luminária
  const w = 44;
  ret(g, x - w / 2, yTopo, w, yChao - yTopo, '#7a7f8e', 6); g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(x + w / 2 - 14, yTopo + 3, 11, yChao - yTopo - 6);
  for (let k = 0; k < 8; k++) { const y = yChao - 300 + k * 37.5; ret(g, x - w / 2 - 4, y, w + 8, 37.5, k % 2 ? '#f2c230' : '#1c1a20', 0); } g.lineWidth = 6; g.strokeStyle = L; g.strokeRect(x - w / 2 - 4, yChao - 300, w + 8, 300);   // faixa zebrada
  ret(g, x - 46, yChao - 560, 92, 150, '#2a5ab0', 5, 6); texto(g, '夜見坂', x, yChao - 505, 30, '#fff', 'bold', JP); texto(g, '三丁目', x, yChao - 462, 26, '#fff', 'bold', JP); texto(g, '7-12', x, yChao - 425, 22, '#cfe0ff');   // placa de endereço
  for (const [yy, ww] of [[yTopo + 60, 300], [yTopo + 150, 240]]) { ret(g, x - ww / 2, yy, ww, 20, '#6a6f7c', 5); for (const dx of [-ww / 2 + 22, -ww / 2 + 70, ww / 2 - 70, ww / 2 - 22]) { ret(g, x + dx - 9, yy - 34, 18, 34, '#e8e6dc', 4, 6); } }
  ret(g, x + 30, yTopo + 220, 86, 140, '#9aa0aa', 6, 14); ret(g, x + 36, yTopo + 200, 74, 24, '#7a808a', 5, 6); linha(g, [[x + 22, yTopo + 260], [x + 30, yTopo + 260]], L, 6); texto(g, '50', x + 73, yTopo + 300, 24, '#2a2f38');   // transformador
  for (let i = 0; i < 4; i++) linha(g, [[x + 50 + i * 12, yTopo + 220], [x + 50 + i * 12, yTopo + 180]], '#222', 3);
  // degraus de metal
  for (let k = 0; k < 6; k++) { const y = yTopo + 420 + k * 90, s = k % 2 ? 1 : -1; ret(g, x + s * w / 2 - (s < 0 ? 26 : 0), y, 26, 10, '#5a5f6a', 4); }
}
function fios(g, x0, x1, ys, sag = 50) { for (const y of ys) { g.beginPath(); g.moveTo(x0, y); g.quadraticCurveTo((x0 + x1) / 2, y + sag, x1, y + 10); g.strokeStyle = L; g.lineWidth = 4; g.stroke(); } }
function espelhoCurva(g, x, y, yChao) {   // espelho convexo laranja de esquina
  ret(g, x - 12, y, 24, yChao - y, '#e8762a', 5); for (let k = 0; k < 4; k++) linha(g, [[x - 11, y + 200 + k * 60], [x + 11, y + 200 + k * 60]], 'rgba(0,0,0,.25)', 4);
  circ(g, x, y - 20, 96, '#e8762a', 6); const gr = g.createRadialGradient(x - 30, y - 50, 10, x, y - 20, 80); gr.addColorStop(0, '#9fb4d8'); gr.addColorStop(1, '#2a3554'); circ(g, x, y - 20, 78, null, 0); g.fillStyle = gr; g.fill(); g.lineWidth = 5; g.strokeStyle = L; g.stroke();
  g.save(); g.beginPath(); g.arc(x, y - 20, 76, 0, 6.3); g.clip(); g.fillStyle = 'rgba(20,24,40,.7)'; g.beginPath(); g.ellipse(x, y + 40, 90, 30, 0, 0, 6.3); g.fill();
  g.fillStyle = 'rgba(255,217,142,.8)'; g.fillRect(x - 70, y + 6, 140, 6); g.fillStyle = 'rgba(230,240,255,.7)'; g.beginPath(); g.arc(x + 20, y - 60, 6, 0, 6.3); g.fill(); g.restore();
  g.beginPath(); g.ellipse(x - 30, y - 62, 26, 12, -0.6, 0, 6.3); g.fillStyle = 'rgba(255,255,255,.5)'; g.fill();
  ret(g, x - 46, y + 80, 92, 34, '#f2f2ec', 4, 4); texto(g, '止まれ', x, y + 107, 24, '#c22a2a', 'bold', JP);
}
function bicicleta(g, x, y) {   // bicicleta encostada (mamachari)
  for (const dx of [-110, 110]) { circ(g, x + dx, y - 70, 70, null, 7); circ(g, x + dx, y - 70, 64, null, 0); g.strokeStyle = '#3a3f4a'; g.lineWidth = 3; for (let i = 0; i < 8; i++) { const a = i * 0.785; linha(g, [[x + dx, y - 70], [x + dx + Math.cos(a) * 64, y - 70 + Math.sin(a) * 64]], '#5a606a', 2); } circ(g, x + dx, y - 70, 8, '#8a909a', 3); }
  linha(g, [[x - 110, y - 70], [x - 20, y - 70], [x + 40, y - 170], [x - 50, y - 170], [x - 110, y - 70]], '#c23a4a', 12); linha(g, [[x - 20, y - 70], [x - 60, y - 190]], '#c23a4a', 12);
  linha(g, [[x + 40, y - 170], [x + 110, y - 70]], '#c23a4a', 12); linha(g, [[x + 40, y - 170], [x + 30, y - 230]], '#3a3f4a', 9); linha(g, [[x + 0, y - 232], [x + 70, y - 228]], '#3a3f4a', 9);
  ret(g, x - 92, y - 206, 70, 20, '#2a2a30', 5, 8); ret(g, x + 60, y - 236, 80, 54, '#6a7080', 5, 6);   // banco e cestinha
  for (let i = 0; i < 4; i++) linha(g, [[x + 66 + i * 20, y - 230], [x + 66 + i * 20, y - 186]], '#3a3f4a', 3);
}

// ===================== A) PONTO DE ÔNIBUS =====================
export const CHAO_A = 1470;
export function pontoOnibus(g, T, o = {}) {
  const Y = CHAO_A;
  // céu noturno com nuvens de chuva
  const ceu = g.createLinearGradient(0, 0, 0, 900); ceu.addColorStop(0, '#0d1228'); ceu.addColorStop(1, '#232c52'); g.fillStyle = ceu; g.fillRect(0, 0, 1080, 1100);
  for (let i = 0; i < 6; i++) { const x = (hash(i * 3) * 1400 + T * 6) % 1400 - 160, y = 60 + i * 50; g.fillStyle = `rgba(70,82,120,${0.18 + hash(i) * 0.12})`; g.beginPath(); g.ellipse(x, y, 260, 40, 0, 0, 6.3); g.fill(); }
  // casa ao fundo (fachada com telhado, janelas, ar-condicionado)
  ret(g, -20, 360, 1120, 740, '#3a4366', 6);
  g.fillStyle = 'rgba(0,0,0,.12)'; for (let y = 380; y < 1100; y += 34) g.fillRect(-20, y, 1120, 3);   // tábuas horizontais
  telhado(g, -20, 300, 1120, '#262b40', '#353b56');
  janela(g, 120, 440, 240, 200, true, T, 1); arCond(g, 440, 470);
  linha(g, [[540, 610], [540, 640], [580, 680], [580, 1000]], '#c9ccd2', 7);   // cano do ar
  janela(g, 700, 440, 150, 200, false, T, 2);
  // muro de blocos com vasos em cima
  blocos(g, -10, 1000, 1100, Y - 1000, '#5a6282', 3); ret(g, -10, 986, 1100, 22, '#6e7696', 6);
  vaso(g, 640, 986, 0.8, 2); vaso(g, 700, 986, 0.65, 5);
  // fios e poste
  fios(g, -40, 1120, [150, 175, 205], 60);
  poste(g, 985, 70, Y, T);
  // luminária do poste (LED, luz branca)
  ret(g, 850, 335, 140, 14, '#5a5f6a', 5); ret(g, 810, 332, 80, 28, '#3a3f4a', 5, 6); ret(g, 816, 358, 68, 8, '#f4f8ff', 3);
  espelhoCurva(g, 820, 640, Y);
  // ---- abrigo do ponto ----
  const X0 = 50, X1 = 560;
  ret(g, X0, 740, X1 - X0, 560, 'rgba(150,190,230,.16)', 6);   // vidro dos fundos
  g.save(); g.globalAlpha = 0.5; linha(g, [[X0 + 40, 760], [X0 + 180, 1280]], 'rgba(255,255,255,.35)', 10); linha(g, [[X0 + 210, 760], [X0 + 300, 1100]], 'rgba(255,255,255,.25)', 6); g.restore();
  // quadro de horários
  ret(g, 80, 790, 210, 290, '#eef0f2', 5, 4); ret(g, 80, 790, 210, 50, '#2a5ab0', 5, 4); texto(g, '時刻表', 185, 828, 30, '#fff', 'bold', JP);
  for (let i = 0; i < 7; i++) { texto(g, String(18 + i), 106, 876 + i * 28, 20, '#2a2f38', 'bold', '"JetBrains Mono", monospace'); for (let k = 0; k < 3; k++) if (hash(i * 3 + k) > 0.3) texto(g, String(10 + Math.floor(hash(i * 7 + k) * 49)).padStart(2, '0'), 160 + k * 42, 876 + i * 28, 18, i === 5 && k === 2 ? '#c22a2a' : '#4a5060', 'normal', '"JetBrains Mono", monospace'); linha(g, [[90, 882 + i * 28], [280, 882 + i * 28]], '#c8ccd2', 1.5); }
  // mapa de linhas
  ret(g, 320, 790, 220, 170, '#eef0f2', 5, 4);
  linha(g, [[340, 900], [400, 860], [470, 870], [520, 820]], '#2a9a5a', 7); linha(g, [[340, 840], [420, 880], [520, 930]], '#e8762a', 7);
  for (const [x, y] of [[340, 900], [400, 860], [470, 870], [520, 820], [420, 880]]) circ(g, x, y, 8, '#fff', 4); circ(g, 400, 860, 11, '#c22a2a', 4);
  texto(g, 'ROTA 23', 430, 816, 20, '#2a2f38', 'bold', '"JetBrains Mono", monospace');
  // bilhete colado com fita (o detalhe da história)
  g.save(); g.translate(400, 1060); g.rotate(-0.05); ret(g, -70, -40, 150, 170, '#efe7cf', 4); for (let i = 0; i < 5; i++) linha(g, [[-56, -12 + i * 24], [60 - (i === 4 ? 50 : hash(i) * 30), -12 + i * 24]], 'rgba(30,40,90,.75)', 4);
  g.fillStyle = 'rgba(30,40,90,.35)'; for (let i = 0; i < 4; i++) g.fillRect(-10 + i * 18, 92, 5, 18 + hash(i) * 20);
  for (const [dx, a] of [[-60, -0.6], [62, 0.6]]) { g.save(); g.translate(dx, -40); g.rotate(a); g.fillStyle = 'rgba(230,220,180,.75)'; g.fillRect(-26, -10, 52, 20); g.restore(); } g.restore();
  // banco
  ret(g, 90, 1250, 440, 30, '#8a5a3a', 5, 4); ret(g, 90, 1214, 440, 26, '#9a6a44', 5, 4); for (const x of [120, 480]) ret(g, x, 1280, 22, Y - 1280, '#4a5060', 5);
  // colunas, teto e calha
  ret(g, X0 - 16, 700, 26, Y - 700, '#8a92a2', 5); ret(g, X1 - 10, 700, 26, Y - 700, '#8a92a2', 5);
  ret(g, X0 - 40, 660, X1 - X0 + 80, 50, '#2f6a5a', 6, 6); ret(g, X0 - 40, 704, X1 - X0 + 80, 14, '#1f4a40', 5);
  ret(g, X0 + 40, 718, X1 - X0 - 80, 14, '#f2f8ff', 4, 6);   // lâmpada do abrigo
  // pingos caindo da borda do teto
  for (let i = 0; i < 9; i++) { const k = (T * 1.4 + hash(i * 2.2)) % 1, x = X0 - 20 + i * 70 + hash(i) * 20; g.fillStyle = 'rgba(200,220,250,.8)'; g.beginPath(); g.ellipse(x, 712 + k * (Y - 712), 3, 6, 0, 0, 6.3); g.fill(); }
  // placa do ponto
  const SX = 650; ret(g, SX - 9, 600, 18, Y - 600, '#9aa0aa', 5); circ(g, SX, 560, 84, '#f6f6f0', 6); g.beginPath(); g.arc(SX, 560, 66, 0, 6.3); g.lineWidth = 14; g.strokeStyle = '#2a5ab0'; g.stroke();
  texto(g, 'バス', SX, 578, 44, '#2a5ab0', 'bold', JP); ret(g, SX - 69, 660, 138, 80, '#2a5ab0', 5, 6); texto(g, '夜見坂', SX, 700, 28, '#fff', 'bold', JP); texto(g, 'Yomizaka', SX, 728, 18, '#cfe0ff');
  ret(g, SX - 39, Y - 30, 78, 30, '#6a7080', 5, 6);
  ret(g, SX - 62, 790, 124, 56, '#141218', 5, 6); texto(g, (o.relogioPisca && Math.floor(T * 1.6) % 2) ? '23 40' : '23:40', SX, 832, 36, '#ff4a3a', 'bold', '"JetBrains Mono", monospace');   // relógio digital
  // calçada, meio-fio e asfalto
  ret(g, -10, Y, 1100, 70, '#6a7290', 6); for (let x = -10; x < 1090; x += 110) linha(g, [[x, Y + 4], [x, Y + 66]], 'rgba(20,16,25,.45)', 3);
  ret(g, -10, Y + 70, 1100, 30, '#8a90a8', 6);
  const asf = g.createLinearGradient(0, Y + 100, 0, 1920); asf.addColorStop(0, '#20263c'); asf.addColorStop(1, '#141828'); g.fillStyle = asf; g.fillRect(0, Y + 100, 1080, 1920);
  for (let x = 40; x < 1080; x += 260) ret(g, x, 1760, 150, 22, '#c9c6b4', 4, 3);   // faixa da rua
  for (let i = 0; i < 40; i++) { g.fillStyle = 'rgba(255,255,255,.05)'; g.fillRect(hash(i) * 1080, Y + 120 + hash(i * 3) * 300, 6, 4); }
  poca(g, 260, 1680, 200, 34, [[-40, '220,240,255', 50], [60, '255,215,140', 26]]); poca(g, 800, 1640, 170, 26, [[-20, '230,245,255', 40]]); poca(g, 560, 1860, 240, 30, [[0, '200,220,255', 30]]);
  // ---- luz ----
  if (o.atores) o.atores(g);
  noite(g, [[300, 900, 640, 0.95], [850, 400, 420, 0.8], [800, Y, 420, 0.6], [240, 540, 300, 0.85], [300, Y + 60, 500, 0.6], [820, 610, 160, 0.5], [650, 818, 90, 0.7]], o.escuro ?? 0.86);
  brilho(g, 300, 740, 520, '210,235,255', 0.25); brilho(g, 850, 360, 300, '235,245,255', 0.35);
  g.save(); g.globalCompositeOperation = 'lighter'; const cone = g.createLinearGradient(0, 360, 0, Y); cone.addColorStop(0, 'rgba(220,235,255,.16)'); cone.addColorStop(1, 'rgba(220,235,255,.02)'); g.fillStyle = cone; poli(g, [[810, 360], [890, 360], [1080, Y + 60], [640, Y + 60]], null, 0); g.fill(); g.restore();
  brilho(g, 240, 540, 300, '255,200,120', 0.2);
  if (o.frente) o.frente(g);
  if (o.chuva !== false) chuva(g, T, [Y + 10, 1900], 1, 3);
}

// ===================== B) MÁQUINAS DE BEBIDA =====================
export const CHAO_B = 1580;
function lata(g, x, y, w, h, cor, rot) { ret(g, x, y + 8, w, h - 8, cor, 4, 6); ret(g, x + 4, y, w - 8, 12, '#c9ccd2', 3, 3); ret(g, x, y + h * 0.38, w, h * 0.26, rot, 3); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(x + 6, y + 14, 6, h - 24); }
function garrafa(g, x, y, w, h, cor, rot) { poli(g, [[x + w * 0.35, y + 14], [x + w * 0.65, y + 14], [x + w * 0.65, y + 26], [x + w, y + 48], [x + w, y + h], [x, y + h], [x, y + 48], [x + w * 0.35, y + 26]], cor, 4); ret(g, x + w * 0.3, y, w * 0.4, 16, '#f2f2f2', 3, 3); ret(g, x, y + h * 0.5, w, h * 0.24, rot, 3); g.fillStyle = 'rgba(255,255,255,.4)'; g.fillRect(x + 5, y + 52, 5, h - 60); }
export function maquinaBebida(g, x, y, w, h, corpo, nome, seed, T) {
  ret(g, x, y, w, h, corpo, 7, 10); sombraRet(g, x + 4, y + 4, w - 8, h - 8, 'rgba(0,0,0,.18)', 0.1);
  ret(g, x + 20, y + 20, w - 40, 70, '#f6f6f0', 5, 6); texto(g, nome, x + w / 2, y + 70, 40, corpo, '900');   // logotipo
  // vitrine acesa
  const vx = x + 20, vy = y + 108, vw = w - 40, vh = h * 0.5;
  const vit = g.createLinearGradient(0, vy, 0, vy + vh); vit.addColorStop(0, '#f4fbff'); vit.addColorStop(1, '#cfe6f4'); ret(g, vx, vy, vw, vh, null, 0); g.fillStyle = vit; g.fill(); g.lineWidth = 6; g.strokeStyle = L; g.stroke();
  const cores = [['#d22a2a', '#fff'], ['#2a7ad8', '#fff'], ['#f2b632', '#5a3a10'], ['#2a9a5a', '#e8f8ea'], ['#f4f4f0', '#2a7ad8'], ['#7a3ad8', '#ffd23a'], ['#e85a8a', '#fff'], ['#3a3a40', '#e8b030']];
  const nf = 3, nc = 6, cw = (vw - 30) / nc, rh = vh / nf;
  for (let r = 0; r < nf; r++) { for (let c = 0; c < nc; c++) { const k = Math.floor(hash(seed * 31 + r * 7 + c) * cores.length), [c1, c2] = cores[k], ix = vx + 15 + c * cw + cw * 0.15, iy = vy + r * rh + 18, iw = cw * 0.7, ih = rh - 80;
      if ((r + c + seed) % 3 === 0) garrafa(g, ix, iy, iw, ih, c1, c2); else lata(g, ix, iy + 20, iw, ih - 20, c1, c2);
      ret(g, ix - 4, iy + ih + 8, iw + 8, 22, '#1c1a20', 3, 3); texto(g, '¥' + (110 + Math.floor(hash(r * 5 + c + seed) * 6) * 10), ix + iw / 2, iy + ih + 26, 16, '#7dff9a', 'bold', '"JetBrains Mono", monospace');
      circ(g, ix + iw / 2, iy + ih + 46, 8, (Math.floor(T * 2 + c + r) % 5) ? '#ff5a4a' : '#ffd0c8', 3); }
    ret(g, vx, vy + (r + 1) * rh - 12, vw, 10, '#9aa6b0', 3); }
  // painel lateral: moedas, notas, visor
  const px = x + w - 150, py = vy + vh + 30;
  ret(g, x + 20, py, w - 200, 130, 'rgba(0,0,0,.18)', 4, 8); texto(g, 'つめた〜い', x + 20 + (w - 200) / 2, py + 56, 30, '#2a7ad8', 'bold', JP); texto(g, 'COLD', x + 20 + (w - 200) / 2, py + 96, 26, '#f6f6f0', '900');
  ret(g, px, py, 130, 54, '#1c1a20', 4, 6); texto(g, '0', px + 112, py + 40, 34, '#ff5a3a', 'bold', '"JetBrains Mono", monospace', 'right');
  ret(g, px + 30, py + 70, 70, 20, '#c9ccd2', 4, 4); ret(g, px + 58, py + 72, 14, 16, '#1c1a20', 0);    // moeda
  ret(g, px + 10, py + 104, 110, 22, '#c9ccd2', 4, 4); ret(g, px + 20, py + 111, 90, 7, '#1c1a20', 0);   // nota
  circ(g, px + 65, py + 156, 20, '#9aa0aa', 4);
  // boca de saída
  const by = y + h - 190; ret(g, x + 60, by, w - 120, 130, '#1c1a20', 6, 10); ret(g, x + 70, by + 10, w - 140, 50, '#3a3f4a', 4, 6); texto(g, 'とりだし口', x + w / 2, by + 104, 26, '#c9ccd2', 'bold', JP);
  ret(g, x + 10, y + h - 40, w - 20, 34, '#2a2a30', 5, 4);   // base
  // adesivos
  ret(g, x + 26, py + 150, 90, 46, '#f2c230', 4, 6); texto(g, 'SUICA OK', x + 71, py + 180, 16, '#1c1a20', '900');
}
function lixeiraReciclagem(g, x, y, cor, rotulo) { ret(g, x, y - 230, 140, 230, cor, 6, 10); circ(g, x + 70, y - 180, 32, '#1c1a20', 5); ret(g, x + 20, y - 120, 100, 50, '#f6f6f0', 4, 6); texto(g, rotulo, x + 70, y - 84, 26, cor, 'bold', JP); }
export function maquinas(g, T, o = {}) {
  const Y = CHAO_B;
  const ceu = g.createLinearGradient(0, 0, 0, 900); ceu.addColorStop(0, '#0d1228'); ceu.addColorStop(1, '#1d2546'); g.fillStyle = ceu; g.fillRect(0, 0, 1080, 1000);
  ret(g, -20, 200, 1120, 900, '#353d5e', 6); g.fillStyle = 'rgba(0,0,0,.12)'; for (let y = 220; y < 1100; y += 34) g.fillRect(-20, y, 1120, 3);
  telhado(g, -20, 140, 1120, '#262b40', '#353b56'); janela(g, 700, 300, 260, 200, true, T, 4, '#5a7a9a');
  blocos(g, -10, 820, 1100, Y - 820, '#555d7c', 7); ret(g, -10, 806, 1100, 22, '#6a7292', 6);
  fios(g, -40, 1120, [60, 90], 40);
  if (o.atrasDaMaquina) o.atrasDaMaquina(g);
  maquinaBebida(g, -10, 560, 440, Y - 560, '#2a62c8', 'AOZORA', 3, T);
  maquinaBebida(g, 440, 560, 440, Y - 560, '#c8302a', 'YORU COLA', 8, T);
  // chão
  ret(g, -10, Y, 1100, 60, '#646c8c', 6); ret(g, -10, Y + 60, 1100, 26, '#8a90a8', 6);
  const asf = g.createLinearGradient(0, Y + 86, 0, 1920); asf.addColorStop(0, '#20263c'); asf.addColorStop(1, '#141828'); g.fillStyle = asf; g.fillRect(0, Y + 86, 1080, 1920);
  poca(g, 360, 1760, 260, 40, [[-160, '200,230,255', 90], [100, '255,120,110', 70]]); poca(g, 900, 1840, 150, 24, [[0, '255,120,110', 40]]);
  // luz das máquinas espalhando
  if (o.atores) o.atores(g);
  noite(g, [[210, 860, 560, 0.95], [660, 860, 560, 0.95], [450, Y + 60, 620, 0.7], [830, 400, 260, 0.8], [950, 1250, 300, 0.55]], o.escuro ?? 0.86);
  brilho(g, 210, 880, 560, '190,225,255', 0.22); brilho(g, 660, 880, 560, '255,200,200', 0.14); brilho(g, 450, Y + 30, 560, '200,230,255', 0.14); brilho(g, 830, 400, 260, '255,200,120', 0.16);
  if (o.frente) o.frente(g);
  if (o.chuva !== false) chuva(g, T, [Y + 10, 1900], 0.9, 9);
}

// ===================== C) CORREDOR DA LOJA (prateleira de frente) =====================
export const CHAO_C = 1640;
function pacote(g, x, y, w, h, cor, cor2, seed) {   // saquinho de salgadinho/bala (formato de travesseiro)
  g.beginPath(); g.moveTo(x, y + 8); for (let i = 0; i <= 6; i++) g.lineTo(x + i * w / 6, y + (i % 2 ? 0 : 8)); g.lineTo(x + w, y + h - 8); for (let i = 6; i >= 0; i--) g.lineTo(x + i * w / 6, y + h - (i % 2 ? 0 : 8)); g.closePath();
  g.fillStyle = cor; g.fill(); g.lineWidth = 4; g.strokeStyle = L; g.stroke();
  circ(g, x + w / 2, y + h * 0.48, Math.min(w, h) * 0.26, cor2, 3); g.fillStyle = 'rgba(255,255,255,.3)'; g.fillRect(x + 6, y + 14, 5, h - 30);
  ret(g, x + w * 0.15, y + h * 0.76, w * 0.7, 8, 'rgba(255,255,255,.6)', 0);
}
function copoMacarrao(g, x, y, w, h, cor) { poli(g, [[x, y + 10], [x + w, y + 10], [x + w * 0.86, y + h], [x + w * 0.14, y + h]], '#f4f0e6', 4); ret(g, x - 4, y, w + 8, 14, '#d8d2c4', 4, 4); ret(g, x + w * 0.1, y + h * 0.35, w * 0.8, h * 0.3, cor, 3); }
function onigiri(g, x, y, s) { poli(g, [[x, y + s], [x + s * 0.5, y], [x + s, y + s]], '#f6f6f2', 4); ret(g, x + s * 0.28, y + s * 0.55, s * 0.44, s * 0.45, '#1c2a20', 3); ret(g, x + s * 0.1, y + s * 0.82, s * 0.8, s * 0.12, '#e84a3a', 0); }
export function corredorLoja(g, T, o = {}) {
  const Y = CHAO_C;
  // parede do fundo, teto com luminárias
  ret(g, -10, -10, 1100, 300, '#d9dde2', 0); for (let x = 0; x < 1080; x += 120) linha(g, [[x, 0], [x, 290]], 'rgba(0,0,0,.08)', 3);
  for (const x of [90, 610]) { const fl = (x === 610 && hash(Math.floor(T * 12)) > (o.pisca ?? 1)) ? 0.3 : 1; ret(g, x, 150, 380, 34, `rgba(250,252,255,${fl})`, 5, 6); brilho(g, x + 190, 170, 420, '235,245,255', 0.35 * fl); }
  ret(g, 300, 200, 480, 80, '#e84a3a', 6, 8); texto(g, 'おかし', 470, 258, 50, '#fff', 'bold', JP); texto(g, 'DOCES', 660, 256, 40, '#ffe0a0', '900');   // placa pendurada
  linha(g, [[340, 150], [340, 200]], '#6a7078', 3); linha(g, [[740, 150], [740, 200]], '#6a7078', 3);
  // gôndola
  ret(g, 20, 300, 1040, Y - 300, '#eef1f3', 7); ret(g, 20, 300, 1040, 30, '#2a9a5a', 6);
  const linhas = [380, 600, 820, 1040, 1260, 1480];
  for (let r = 0; r < linhas.length - 1; r++) {
    const y0 = linhas[r] + 10, hh = linhas[r + 1] - linhas[r] - 40;
    let x = 40; let k = 0;
    while (x < 1020) { const t = hash(r * 101 + k * 7.3), tipo = r === 2 ? 'copo' : r === 4 ? 'oni' : 'pac';
      if (tipo === 'copo') { const w = 110; if (x + w > 1030) break; copoMacarrao(g, x, y0 + hh - 140, w, 140, ['#e84a3a', '#f2b632', '#2a7ad8'][k % 3]); x += w + 14; }
      else if (tipo === 'oni') { const w = 96; if (x + w > 1030) break; onigiri(g, x, y0 + hh - 96, w); x += w + 18; }
      else { const w = 120 + t * 40; if (x + w > 1030) break; const pal = r === 3 ? [['#e86aa8', '#fff2a0'], ['#f2b632', '#e84a3a'], ['#ff8ac0', '#7a3ad8']] : [['#e84a3a', '#ffd23a'], ['#2a7ad8', '#ffffff'], ['#3aa860', '#ffe080'], ['#7a3ad8', '#ffd23a']]; const [c1, c2] = pal[k % pal.length];
        pacote(g, x, y0 + hh - 160 - t * 20, w, 160 + t * 20, c1, c2, k); x += w + 10; }
      k++; }
    // borda da prateleira com etiquetas de preço
    ret(g, 20, linhas[r + 1] - 30, 1040, 34, '#c9ced4', 5); for (let i = 0; i < 6; i++) { ret(g, 60 + i * 170, linhas[r + 1] - 26, 90, 26, '#ffe23a', 3, 2); texto(g, '¥' + (98 + Math.floor(hash(r * 9 + i) * 3) * 40), 105 + i * 170, linhas[r + 1] - 6, 18, '#c22a2a', '900'); }
  }
  // base e chão
  ret(g, 20, 1480, 1040, Y - 1480, '#9aa3aa', 6);
  const piso = g.createLinearGradient(0, Y, 0, 1920); piso.addColorStop(0, '#c9cfd2'); piso.addColorStop(1, '#aab2b8'); g.fillStyle = piso; g.fillRect(0, Y, 1080, 300);
  for (let i = 0; i < 9; i++) for (let j = 0; j < 4; j++) if ((i + j) % 2) { g.fillStyle = 'rgba(0,0,0,.07)'; g.fillRect(i * 130 - (j * 30), Y + j * 75, 130, 75); }
  linha(g, [[0, Y], [1080, Y]], L, 7);
  g.save(); g.globalAlpha = 0.18; g.translate(0, Y * 2); g.scale(1, -1); g.beginPath(); g.rect(0, Y - 200, 1080, 200); g.clip(); ret(g, 20, 1480, 1040, Y - 1480, '#9aa3aa', 0); g.restore();   // reflexo no piso
  if (o.atores) o.atores(g);
  // noite: loja quase vazia, luz levemente fria (sem neblina)
  noite(g, [[280, 300, 820, 0.62], [800, 300, 820, 0.62 * ((hash(Math.floor(T * 12)) > (o.pisca ?? 1)) ? 0.3 : 1)], [540, 1500, 700, 0.5]], o.escuro ?? 0.8, '10,14,30');
}

// ===================== ÔNIBUS (vista de lado, passando na frente) =====================
export function onibus(g, x, yChao, T) {   // x = frente do ônibus (anda para a direita), 1 m ≈ 342 px
  const w = 3300, h = 1000, y = yChao - h - 60, E = 0.78; g.save(); g.translate(x - w * E, yChao * (1 - E)); g.scale(E, E);
  ret(g, 0, y, w, h, '#a9b0ba', 8, 40); ret(g, 0, y + h - 300, w, 90, '#1f6a46', 6); ret(g, 0, y + h - 210, w, 30, '#f2b632', 5);
  ret(g, 0, y, w, 120, '#8f97a2', 6, 40);
  for (let i = 0; i < 9; i++) { const wx = 120 + i * 330; if (wx > w - 520) break; const gr = g.createLinearGradient(0, y + 150, 0, y + 520); gr.addColorStop(0, '#fff6d8'); gr.addColorStop(1, '#f0d89a'); ret(g, wx, y + 150, 290, 370, null, 0, 14); g.fillStyle = gr; g.fill(); g.lineWidth = 7; g.strokeStyle = L; g.stroke();
    ret(g, wx + 40, y + 400, 210, 120, '#3a6aa8', 5, 10); ret(g, wx + 40, y + 340, 210, 70, '#4a7ab8', 5, 10); for (let k = 0; k < 3; k++) linha(g, [[wx + 20 + k * 90, y + 160], [wx + 20 + k * 90, y + 230]], '#8a8a8a', 4); }
  // porta e frente
  ret(g, w - 500, y + 150, 200, 640, '#cfe2ea', 7, 10); linha(g, [[w - 400, y + 150], [w - 400, y + 790]], L, 5);
  ret(g, w - 270, y + 150, 230, 420, '#bcd6e4', 7, 30);
  ret(g, w - 270, y + 40, 230, 80, '#141218', 6, 8); texto(g, '回送', w - 155, y + 100, 56, '#ff9a2a', 'bold', 'IPAGothic, sans-serif');   // "fora de serviço"
  ret(g, 140, y + 40, 400, 70, '#141218', 6, 8); texto(g, '回送  NOT IN SERVICE', 340, y + 88, 36, '#ff9a2a', 'bold', 'IPAGothic, sans-serif');
  circ(g, w - 60, y + h - 170, 34, '#fff8d0', 6); brilho(g, w + 40, y + h - 170, 360, '255,240,200', 0.5);
  circ(g, 40, y + h - 170, 26, '#e82a2a', 6); brilho(g, 30, y + h - 170, 200, '255,50,50', 0.45);
  for (const wx of [600, w - 800]) { circ(g, wx, y + h + 10, 140, '#1c1a20', 8); circ(g, wx, y + h + 10, 70, '#8a909a', 6); circ(g, wx, y + h + 10, 18, '#1c1a20', 0); g.save(); g.translate(wx, y + h + 10); g.rotate(T * 14); for (let k = 0; k < 5; k++) { g.rotate(1.2566); linha(g, [[0, 20], [0, 60]], '#4a4f5a', 6); } g.restore(); }
  texto(g, '23', 1200, y + 90, 60, '#141218', '900');
  g.restore();
  // rastro de água e vento
  for (let i = 0; i < 14; i++) { const ly = yChao - 900 + hash(i) * 780, lx = x - w * 0.78 - 100 - hash(i * 3) * 400; linha(g, [[lx, ly], [lx - 200 - hash(i * 5) * 300, ly]], 'rgba(220,230,250,.35)', 4); }
}

// ===================== D) FIM DA RUA (perspectiva, com detalhe) =====================
export function camP({ cx = 0, ch = 1.5, f = 900, hz = 1000 } = {}) { const P = (x, y, z) => [540 + (x - cx) * f / z, hz - (y - ch) * f / z]; P.e = (z) => f / z; P.hz = hz; return P; }
const q4 = (g, P, a, b, c, d, cor, lw = 5) => poli(g, [P(...a), P(...b), P(...c), P(...d)], cor, lw);
export function ruaLonga(g, T, o = {}) {
  const P = o.P || camP(), hz = P.hz, luzes = [];
  const ceu = g.createLinearGradient(0, 0, 0, hz); ceu.addColorStop(0, '#0b1026'); ceu.addColorStop(1, '#2a3460'); g.fillStyle = ceu; g.fillRect(0, 0, 1080, hz + 4);
  circ(g, 860, 260, 60, 'rgba(220,226,240,.25)', 0);
  g.fillStyle = '#1a2038'; g.fillRect(0, hz - 4, 1080, 1920);   // chão base
  const Z1 = 90;
  // asfalto, calçadas e faixas
  q4(g, P, [-3.2, 0, 2], [3.2, 0, 2], [3.2, 0, Z1], [-3.2, 0, Z1], '#232a44', 0);
  for (const s of [-1, 1]) { q4(g, P, [s * 3.2, 0, 2], [s * 5, 0, 2], [s * 5, 0, Z1], [s * 3.2, 0, Z1], '#4a5272', 0); q4(g, P, [s * 3.2, 0, 2], [s * 3.35, 0.15, 2], [s * 3.35, 0.15, Z1], [s * 3.2, 0, Z1], '#6a7290', 0); }
  for (let z = 3; z < Z1; z += 5) q4(g, P, [-0.08, 0, z], [0.08, 0, z], [0.08, 0, z + 2.4], [-0.08, 0, z + 2.4], '#c9c6b4', 0);
  for (const s of [-1, 1]) q4(g, P, [s * 2.9, 0, 2], [s * 3.0, 0, 2], [s * 3.0, 0, Z1], [s * 2.9, 0, Z1], '#9a9a88', 0);
  // lados: muros de blocos e casas, do fundo para a frente
  const itens = [];
  for (const s of [-1, 1]) for (let z = 6, k = 0; z < Z1; z += 9, k++) {
    const z0 = z, z1 = z + 9, sd = s * 31 + k;
    itens.push({ z: z0, f: () => {
      const hcasa = 5.5 + hash(sd) * 2.5;
      q4(g, P, [s * 7.5, 0, z0], [s * 7.5, hcasa, z0], [s * 7.5, hcasa, z1], [s * 7.5, 0, z1], ['#353d60', '#3a4366', '#30385a'][k % 3], 4);   // fachada
      q4(g, P, [s * 7.5, hcasa, z0], [s * 6.8, hcasa + 1.2, z0], [s * 6.8, hcasa + 1.2, z1], [s * 7.5, hcasa, z1], '#20253a', 4);   // telhado
      for (let j = 0; j < 2; j++) { const za = z0 + 1.6 + j * 4, ac = hash(sd * 3 + j) > 0.5; q4(g, P, [s * 7.49, 3, za], [s * 7.49, 4.4, za], [s * 7.49, 4.4, za + 2], [s * 7.49, 3, za + 2], ac ? '#ffcf7a' : '#151a2c', 3); if (ac) luzes.push([...P(s * 7.4, 3.7, za + 1), 3 * P.e(za), 0.5]); }
      q4(g, P, [s * 5.2, 0, z0], [s * 5.2, 1.6, z0], [s * 5.2, 1.6, z1], [s * 5.2, 0, z1], '#58607e', 4);   // muro
      for (let zz = z0; zz < z1; zz += 0.8) { const a = P(s * 5.2, 0, zz), b = P(s * 5.2, 1.6, zz); linha(g, [a, b], 'rgba(20,16,25,.5)', Math.max(1, 0.03 * P.e(zz))); }
      for (const yy of [0.4, 0.8, 1.2]) linha(g, [P(s * 5.2, yy, z0), P(s * 5.2, yy, z1)], 'rgba(20,16,25,.45)', 2);
      q4(g, P, [s * 5.2, 1.6, z0], [s * 5.4, 1.7, z0], [s * 5.4, 1.7, z1], [s * 5.2, 1.6, z1], '#7a82a2', 3);
    } });
  }
  // postes à direita com luminárias; a mulher fica sob o poste em z = 38
  for (const z of [10, 24, 38, 52, 66, 80]) itens.push({ z: z - 0.1, f: () => {
    const [bx, by] = P(4.6, 0, z), [, ty] = P(4.6, 8.5, z), w = Math.max(3, 0.26 * P.e(z)); ret(g, bx - w / 2, ty, w, by - ty, '#7a7f8e', Math.max(2, w * 0.15));
    const [ax, ay] = P(4.6, 7.2, z), [lx, ly] = P(3.3, 7.3, z); linha(g, [[ax, ay], [lx, ly]], L, Math.max(2, w * 0.35));
    const on = (o.postes && o.postes[z] !== undefined) ? o.postes[z] : 1;
    ret(g, lx - w * 1.4, ly - w * 0.3, w * 2.2, w * 0.7, on > 0.5 ? '#f4f8ff' : '#3a3f4a', Math.max(1.5, w * 0.12), 3);
    if (on > 0.05) { luzes.push([lx, ly + (by - ly) * 0.6, (by - ly) * 0.9, 0.9 * on]); g.save(); g.globalCompositeOperation = 'lighter'; const [g1x, g1y] = P(1.8, 0, z), [g2x] = P(5.0, 0, z); const cone = g.createLinearGradient(0, ly, 0, g1y); cone.addColorStop(0, `rgba(220,235,255,${0.22 * on})`); cone.addColorStop(1, `rgba(220,235,255,${0.05 * on})`); g.fillStyle = cone; poli(g, [[lx - w, ly], [lx + w, ly], [g2x, g1y], [g1x, g1y]], null, 0); g.fill(); g.restore(); }
    for (const yy of [8.0, 8.3]) { const a = P(4.6, yy, z), b = P(4.6, yy, z + 14); linha(g, [a, b], L, 2); }
  } });
  // máquina de bebidas acesa ao longe (esquerda) e um carro parado
  itens.push({ z: 30, f: () => { q4(g, P, [-5.0, 0, 30], [-5.0, 1.8, 30], [-5.0, 1.8, 31], [-5.0, 0, 31], '#e9f4ff', 3); luzes.push([...P(-4.8, 1, 30.5), 2.6 * P.e(30), 0.8]); } });
  itens.push({ z: 18, f: () => { const a = P(-3.0, 0, 18), b = P(-3.0, 1.4, 18), c = P(-3.0, 0, 22.2); poli(g, [a, [a[0], b[1] + (a[1] - b[1]) * 0.45], [c[0], P(-3, 0.9, 22.2)[1]], c], '#5a2a3a', 4); poli(g, [P(-3.0, 0.75, 18.6), P(-3.0, 1.35, 19.2), P(-3.0, 1.35, 21), P(-3.0, 0.8, 21.6)], '#2a3050', 3); circ(g, ...P(-3, 0.3, 18.8), 0.3 * P.e(18.8), '#141218', 3); circ(g, ...P(-3, 0.3, 21.4), 0.3 * P.e(21.4), '#141218', 3); } });
  for (const ob of o.objetos || []) itens.push(ob);
  itens.sort((a, b) => b.z - a.z); for (const it of itens) it.f(g, P);
  // reflexos no asfalto molhado
  g.save(); g.globalCompositeOperation = 'lighter'; for (const z of [10, 24, 38, 52]) { const on = (o.postes && o.postes[z] !== undefined) ? o.postes[z] : 1; const [x, y] = P(3.3, 0, z), [, y2] = P(3.3, 0, z - 3); const gr = g.createLinearGradient(0, y, 0, y2); gr.addColorStop(0, `rgba(220,235,255,${0.45 * on})`); gr.addColorStop(1, 'rgba(220,235,255,0)'); g.save(); g.translate(x, (y + y2) / 2); g.scale(0.32 * P.e(z), Math.max(1, (y2 - y) / 2)); const rg = g.createRadialGradient(0, 0, 0, 0, 0, 1); rg.addColorStop(0, `rgba(220,235,255,${0.4 * on})`); rg.addColorStop(0.5, `rgba(200,220,255,${0.16 * on})`); rg.addColorStop(1, 'rgba(200,220,255,0)'); g.fillStyle = rg; g.beginPath(); g.arc(0, 0, 1, 0, 6.3); g.fill(); g.restore(); } g.restore();
  { const hz = P.hz, ng = g.createLinearGradient(0, hz - 260, 0, hz + 200); ng.addColorStop(0, 'rgba(60,72,110,0)'); ng.addColorStop(0.55, 'rgba(60,72,110,.55)'); ng.addColorStop(1, 'rgba(60,72,110,0)'); g.fillStyle = ng; g.fillRect(0, hz - 260, 1080, 460); }
  noite(g, luzes, o.escuro ?? 0.8);
  if (o.frente) o.frente(g, P);
  if (o.chuva !== false) chuva(g, T, [hz + 200, 1900], 1, 21);
}

// ===================== E) LOJA DE CONVENIÊNCIA POR FORA =====================
export const CHAO_E = 1500;
export function lojaFora(g, T, o = {}) {
  const Y = CHAO_E;
  const ceu = g.createLinearGradient(0, 0, 0, 400); ceu.addColorStop(0, '#0b1026'); ceu.addColorStop(1, '#1d2546'); g.fillStyle = ceu; g.fillRect(0, 0, 1080, 500);
  ret(g, -20, 160, 1120, Y - 160, '#d9dde2', 6);   // prédio
  ret(g, -20, 200, 1120, 70, '#2a9a5a', 6); ret(g, -20, 270, 1120, 40, '#f6f6f0', 5); ret(g, -20, 310, 1120, 50, '#e8762a', 6);
  ret(g, 300, 120, 480, 150, '#f6f6f0', 7, 12); texto(g, 'YORU MART', 540, 218, 74, '#2a9a5a', '900'); circ(g, 350, 195, 30, '#f2c230', 5); circ(g, 362, 186, 26, '#f6f6f0', 0);
  // vitrine: interior iluminado com prateleiras
  const VX = 30, VY = 400, VW = 1020, VH = Y - 470;
  ret(g, VX, VY, VW, VH, '#f6fbff', 0);
  for (let r = 0; r < 4; r++) { const sy = VY + 140 + r * 170; ret(g, VX, sy + 120, VW, 14, '#9aa6b0', 0); for (let i = 0; i < 16; i++) { const c = ['#e84a3a', '#f2b632', '#2a7ad8', '#3aa860', '#e86aa8', '#7a3ad8'][Math.floor(hash(r * 17 + i) * 6)]; ret(g, VX + 10 + i * 64, sy + 40 + hash(i + r) * 20, 50, 80 - hash(i + r) * 20, c, 3, 4); } }
  for (let i = 0; i < 3; i++) { ret(g, 80 + i * 300, VY + 30, 180, 30, '#ffffff', 3, 4); }   // luminárias internas
  ret(g, VX, Y - 210, VW, 140, '#c9ced4', 5);   // revisteiro sob a vitrine
  for (let i = 0; i < 14; i++) ret(g, VX + 14 + i * 72, Y - 250 + hash(i) * 20, 60, 90, ['#e84a3a', '#2a7ad8', '#f2b632', '#e86aa8'][i % 4], 3, 2);
  // cartazes colados
  g.save(); g.translate(150, 560); g.rotate(-0.04); ret(g, -80, -110, 160, 220, '#f2c230', 5, 4); texto(g, 'おでん', 0, -40, 40, '#c22a2a', 'bold', JP); circ(g, -30, 40, 28, '#e8a060', 4); circ(g, 30, 40, 24, '#f6f0e0', 4); linha(g, [[-60, 70], [60, 10]], '#8a5a3a', 5); g.restore();
  g.save(); g.translate(930, 600); g.rotate(0.05); ret(g, -70, -90, 140, 180, '#2a5ab0', 5, 4); texto(g, 'ATM', 0, -20, 46, '#fff', '900'); texto(g, '24h', 0, 40, 40, '#f2c230', '900'); g.restore();
  // porta automática (abre: o.abre 0..1)
  const op = cl(o.abre || 0), DX = 360, DW = 360, DY = 540;
  ret(g, DX - 10, DY - 20, DW + 20, Y - DY + 20, '#8a929c', 6);
  ret(g, DX, DY, DW, Y - DY, 'rgba(40,60,80,.25)', 0);   // vão aberto mostra o interior
  for (const s of [-1, 1]) { const px = s < 0 ? DX - op * DW * 0.45 : DX + DW / 2 + op * DW * 0.45; ret(g, px, DY, DW / 2, Y - DY, 'rgba(190,225,240,.55)', 6); linha(g, [[px + 30, DY + 40], [px + 90, DY + 300]], 'rgba(255,255,255,.6)', 8); ret(g, px + 40, DY + 420, DW / 2 - 80, 40, '#f6f6f0', 3, 4); texto(g, '自動ドア', px + DW / 4, DY + 450, 24, '#2a5ab0', 'bold', JP); }
  ret(g, DX + DW / 2 - 40, DY - 50, 80, 26, '#3a3f4a', 4, 6); circ(g, DX + DW / 2, DY - 37, 7, op > 0 ? '#ff3a2a' : '#5a2a2a', 0);   // sensor
  // pilares e calçada
  for (const x of [0, 1050]) ret(g, x - 20, 360, 50, Y - 360, '#c9ced4', 6);
  ret(g, -10, Y, 1100, 60, '#6a7290', 6); const asf = g.createLinearGradient(0, Y + 60, 0, 1920); asf.addColorStop(0, '#262d46'); asf.addColorStop(1, '#141828'); g.fillStyle = asf; g.fillRect(0, Y + 60, 1080, 400);
  for (const x of [80, 1000]) linha(g, [[x, Y + 60], [x - 60, 1920]], '#e8e6dc', 8);   // faixa do estacionamento
  // suporte de guarda-chuvas, lixeiras e balizas
  ret(g, 60, Y - 170, 150, 170, '#8a929c', 5, 6); for (let i = 0; i < 4; i++) { const c = ['#2a2f3a', '#c22a2a', '#e8e6dc', '#2a5ab0'][i]; linha(g, [[80 + i * 36, Y - 170], [88 + i * 36, Y - 360 + i * 10]], c, 14); linha(g, [[88 + i * 36, Y - 360 + i * 10], [100 + i * 36, Y - 380 + i * 10]], L, 6); }
  for (let i = 0; i < 3; i++) { const x = 790 + i * 92; ret(g, x, Y - 210, 84, 210, ['#2a9a5a', '#2a5ab0', '#e8762a'][i], 5, 8); circ(g, x + 42, Y - 160, 22, '#141218', 4); ret(g, x + 10, Y - 110, 64, 36, '#f6f6f0', 3, 4); texto(g, ['かん', 'びん', 'もえる'][i], x + 42, Y - 84, 18, '#141218', 'bold', JP); }
  for (const x of [250, 830]) { ret(g, x - 14, Y + 60, 28, 140, '#f2c230', 5, 10); ret(g, x - 14, Y + 100, 28, 30, '#141218', 0); }
  poca(g, 540, Y + 260, 360, 50, [[-120, '235,250,255', 160], [120, '235,250,255', 120], [0, '120,220,160', 40]]);
  if (o.atores) o.atores(g);
  noite(g, [[540, 900, 900, 0.95], [540, Y + 200, 600, 0.75], [540, 230, 500, 0.7]], o.escuro ?? 0.8);
  brilho(g, 540, 900, 700, '235,250,255', 0.18); brilho(g, 540, 230, 400, '200,255,220', 0.12);
  if (o.frente) o.frente(g);
  if (o.chuva !== false) chuva(g, T, [Y + 60, 1900], 1, 31);
}

// ===================== F) CAIXA VAZIO =====================
export function caixa(g, T, o = {}) {
  ret(g, -10, -10, 1100, 1940, '#d6dade', 0);
  for (const x of [60, 600]) { ret(g, x, 90, 420, 34, '#fafcff', 5, 6); }
  // parede de cigarros/produtos atrás do balcão
  ret(g, 60, 240, 960, 640, '#3a3f4a', 7);
  for (let r = 0; r < 6; r++) for (let i = 0; i < 16; i++) ret(g, 80 + i * 58, 262 + r * 100, 48, 74, ['#f6f6f0', '#2a5ab0', '#c22a2a', '#e8e6dc', '#2a9a5a', '#f2b632'][Math.floor(hash(r * 31 + i) * 6)], 3, 2);
  for (let r = 0; r < 6; r++) ret(g, 60, 336 + r * 100, 960, 10, '#9aa6b0', 3);
  ret(g, 760, 140, 200, 80, '#141218', 5, 8); texto(g, '23:45', 860, 198, 50, '#ff4a3a', 'bold', '"JetBrains Mono", monospace');   // relógio
  // balcão
  ret(g, -10, 1060, 1100, 640, '#e9ecef', 7); ret(g, -10, 1040, 1100, 40, '#2a9a5a', 6); for (let i = 0; i < 5; i++) linha(g, [[i * 240, 1080], [i * 240, 1700]], 'rgba(0,0,0,.08)', 4);
  // caixa registradora
  ret(g, 560, 860, 300, 190, '#2a2f3a', 7, 10); ret(g, 584, 880, 252, 110, '#7ad8a8', 5, 6); texto(g, '¥0', 820, 960, 56, '#1a3a2a', 'bold', '"JetBrains Mono", monospace', 'right');
  ret(g, 620, 760, 180, 100, '#3a3f4a', 6, 8); ret(g, 636, 774, 148, 70, '#203040', 4, 4);
  ret(g, 880, 960, 110, 90, '#3a3f4a', 6, 8); for (let i = 0; i < 3; i++) for (let k = 0; k < 3; k++) ret(g, 894 + k * 30, 972 + i * 24, 22, 16, '#9aa0aa', 2, 3);
  // estufa de frango frito
  ret(g, 60, 820, 420, 230, '#c9ced4', 7, 10); const est = g.createLinearGradient(0, 840, 0, 1030); est.addColorStop(0, '#ffe2a0'); est.addColorStop(1, '#f2a440'); ret(g, 80, 840, 380, 180, null, 0, 6); g.fillStyle = est; g.fill(); g.lineWidth = 5; g.strokeStyle = L; g.stroke();
  for (let i = 0; i < 5; i++) { for (let k = 0; k < 2; k++) { g.beginPath(); g.ellipse(120 + i * 72, 940 + k * 40, 30, 22, hash(i + k) - 0.5, 0, 6.3); g.fillStyle = '#c87a2a'; g.fill(); g.lineWidth = 4; g.strokeStyle = L; g.stroke(); } }
  ret(g, 120, 860, 120, 40, '#e84a3a', 3, 4); texto(g, 'からあげ', 180, 888, 22, '#fff', 'bold', JP);
  // sininho e plaquinha
  ret(g, 500, 1000, 50, 40, '#c9a24a', 4, 8); ret(g, 300, 1100, 480, 90, '#f6f6f0', 5, 8); texto(g, 'いらっしゃいませ', 540, 1160, 46, '#c22a2a', 'bold', JP);
  ret(g, 900, 1120, 120, 110, '#f6d8d8', 5, 8); texto(g, '募金', 960, 1190, 34, '#c22a2a', 'bold', JP);
  if (o.atores) o.atores(g);
  noite(g, [[270, 110, 700, 0.6], [810, 110, 700, 0.6], [270, 930, 300, 0.7]], o.escuro ?? 0.72, '10,14,30');
  brilho(g, 270, 930, 260, '255,200,120', 0.25);
}

// ===================== H) HOSTEL =====================
export const CHAO_H = 1500;
export function hostel(g, T, o = {}) {
  const Y = CHAO_H;
  const ceu = g.createLinearGradient(0, 0, 0, 600); ceu.addColorStop(0, '#0b1026'); ceu.addColorStop(1, '#1d2546'); g.fillStyle = ceu; g.fillRect(0, 0, 1080, 700);
  // prédio de 3 andares
  ret(g, 160, 120, 760, Y - 120, '#5a3a3a', 7); g.fillStyle = 'rgba(0,0,0,.14)'; for (let y = 140; y < Y; y += 40) g.fillRect(160, y, 760, 3);
  ret(g, 140, 90, 800, 40, '#2a2030', 6);
  for (let j = 0; j < 2; j++) for (let i = 0; i < 3; i++) janela(g, 220 + i * 240, 220 + j * 330, 160, 190, hash(i * 3 + j) > 0.45, T, i + j, '#5a7a9a');
  for (let j = 0; j < 2; j++) ret(g, 190, 430 + j * 330, 700, 18, '#2a2030', 5);   // sacadas
  // letreiro vertical aceso
  ret(g, 880, 260, 110, 520, '#f6f6f0', 7, 8); const lt = 'HOSTEL'; for (let i = 0; i < lt.length; i++) texto(g, lt[i], 935, 340 + i * 74, 62, '#c22a2a', '900');
  // entrada com noren e luz quente
  ret(g, 400, 1000, 280, Y - 1000, '#2a2030', 7); const ent = g.createLinearGradient(0, 1020, 0, Y); ent.addColorStop(0, '#ffdca0'); ent.addColorStop(1, '#e8a050'); ret(g, 420, 1020, 240, Y - 1020, null, 0); g.fillStyle = ent; g.fill();
  ret(g, 420, 1020, 240, 220, '#2a3a6a', 5); for (let i = 1; i < 3; i++) linha(g, [[420 + i * 80, 1020], [420 + i * 80, 1240]], L, 4); texto(g, '夜見', 540, 1150, 56, '#f6f6f0', 'bold', JP);
  ret(g, 380, 960, 320, 40, '#2a2030', 6);
  circ(g, 360, 1060, 34, '#c22a2a', 5); linha(g, [[360, 1026], [360, 1000]], L, 4); linha(g, [[332, 1060], [388, 1060]], 'rgba(0,0,0,.3)', 3);   // lanterna
  ret(g, 380, Y - 30, 320, 30, '#6a6f7c', 5);   // degrau
  // vasos, caixa de correio, bicicletas, muro
  vaso(g, 730, Y, 1, 4); vaso(g, 340, Y, 0.8, 6);
  ret(g, 760, 1120, 90, 120, '#c22a2a', 5, 8); ret(g, 774, 1150, 62, 10, '#141218', 0);
  blocos(g, -10, 1100, 170, Y - 1100, '#58607e', 11); blocos(g, 920, 1100, 170, Y - 1100, '#58607e', 13);
  ret(g, -10, Y, 1100, 60, '#6a7290', 6); const asf = g.createLinearGradient(0, Y + 60, 0, 1920); asf.addColorStop(0, '#262d46'); asf.addColorStop(1, '#141828'); g.fillStyle = asf; g.fillRect(0, Y + 60, 1080, 400);
  poca(g, 540, Y + 220, 260, 40, [[0, '255,215,150', 140], [-180, '255,120,110', 30]]);
  if (o.atores) o.atores(g);
  noite(g, [[540, 1250, 520, 0.95], [935, 520, 330, 0.8], [360, 1060, 200, 0.7], [540, Y + 200, 420, 0.6]], o.escuro ?? 0.84);
  brilho(g, 540, 1250, 420, '255,210,140', 0.25); brilho(g, 935, 520, 320, '255,120,110', 0.2);
  if (o.frente) o.frente(g);
  if (o.chuva !== false) chuva(g, T, [Y + 60, 1900], 1, 41);
}

// ===================== I) PORTA DO QUARTO (por dentro) =====================
export function porta(g, T, o = {}) {
  ret(g, -10, -10, 1100, 1940, '#c9b89a', 0); g.fillStyle = 'rgba(0,0,0,.06)'; for (let x = 0; x < 1080; x += 54) g.fillRect(x, 0, 3, 1920);   // papel de parede listrado
  ret(g, 170, 200, 740, 1720, '#6a4630', 8); ret(g, 200, 230, 680, 1690, '#8a5a3a', 6);
  for (const [y, h] of [[300, 560], [960, 800]]) ret(g, 260, y, 560, h, '#7a4e32', 5, 4);
  circ(g, 540, 360, 26, '#c9a24a', 5); circ(g, 540, 360, 10, '#141218', 0);   // olho mágico
  // corrente
  ret(g, 700, 560, 120, 30, '#b8b8b0', 5, 6); const ch = o.corrente ?? 0; for (let i = 0; i < 6; i++) { const t = i / 5; g.beginPath(); g.ellipse(620 + t * 90 * (1 - ch) + t * 100 * ch, 640 - Math.sin(t * Math.PI) * 50 * (1 - ch) - t * 70 * ch, 14, 9, 0.4, 0, 6.3); g.strokeStyle = '#9a9a92'; g.lineWidth = 6; g.stroke(); }
  // maçaneta e fechadura
  ret(g, 720, 920, 90, 260, '#c9a24a', 6, 10); circ(g, 765, 980, 40, '#d8b45a', 6); circ(g, 765, 1110, 18, '#141218', 0); ret(g, 759, 1110, 12, 40, '#141218', 0);
  if (o.chave) { g.save(); g.translate(765, 1120); g.rotate(-Math.PI / 2 * (o.chave)); ret(g, -8, -10, 16, 90, '#d8d8d0', 4, 3); circ(g, 0, 110, 34, '#d8d8d0', 5); circ(g, 0, 110, 10, '#8a5a3a', 0); g.restore(); }
  // trinco
  ret(g, 600, 820, 180, 50, '#9a9a92', 5, 8); ret(g, 600 + 120 * cl(o.trinco || 0), 828, 70, 34, '#d8d8d0', 4, 6);
  if (o.atores) o.atores(g);
  noite(g, [[540, 300, 1200, 0.7]], o.escuro ?? 0.6, '18,10,8'); brilho(g, 540, 200, 700, '255,200,140', 0.18);
}

// ===================== J) BANHEIRO COM ESPELHO EMBAÇADO =====================
export function banheiro(g, T, o = {}) {
  ret(g, -10, -10, 1100, 1940, '#cfe0e0', 0);
  for (let y = 0; y < 1920; y += 90) for (let x = 0; x < 1080; x += 90) { g.strokeStyle = 'rgba(40,60,60,.35)'; g.lineWidth = 3; g.strokeRect(x, y, 90, 90); }
  circ(g, 540, 120, 40, '#fff8e0', 6); brilho(g, 540, 120, 500, '255,230,170', 0.4); linha(g, [[540, 0], [540, 80]], L, 5);
  // espelho
  const MX = 170, MY = 260, MW = 740, MH = 980;
  ret(g, MX - 30, MY - 30, MW + 60, MH + 60, '#8a929c', 8, 14);
  const vid = g.createLinearGradient(0, MY, 0, MY + MH); vid.addColorStop(0, '#8aa0a8'); vid.addColorStop(1, '#5a6a72'); ret(g, MX, MY, MW, MH, null, 0); g.fillStyle = vid; g.fill();
  g.save(); g.beginPath(); g.rect(MX, MY, MW, MH); g.clip();
  for (let y = MY; y < MY + MH; y += 90) for (let x = MX; x < MX + MW; x += 90) { g.strokeStyle = 'rgba(40,60,60,.25)'; g.lineWidth = 3; g.strokeRect(x, y, 90, 90); }
  if (o.reflexo) o.reflexo(g);
  g.fillStyle = `rgba(225,232,234,${o.embacado ?? 0.6})`; g.fillRect(MX, MY, MW, MH);
  for (let i = 0; i < 18; i++) { const x = MX + hash(i * 3) * MW, y = MY + hash(i * 7) * MH; g.fillStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.ellipse(x, y, 6, 9, 0, 0, 6.3); g.fill(); }
  if (o.escrita) o.escrita(g, MX, MY, MW, MH);
  g.restore(); g.lineWidth = 8; g.strokeStyle = L; g.strokeRect(MX, MY, MW, MH);
  // pia, copo com escova, toalha
  ret(g, 120, 1320, 840, 120, '#f6f6f0', 7, 20); ret(g, 300, 1440, 480, 380, '#e9ecef', 7, 10); ret(g, 520, 1260, 40, 70, '#b8b8b0', 5, 8);
  ret(g, 220, 1220, 70, 100, 'rgba(160,220,240,.7)', 5, 8); linha(g, [[240, 1230], [230, 1130]], '#e84a3a', 8); linha(g, [[262, 1230], [276, 1140]], '#2a7ad8', 8);
  ret(g, 900, 1100, 120, 400, '#e8a0b0', 6, 10); linha(g, [[900, 1460], [1020, 1460]], 'rgba(0,0,0,.2)', 6);
  if (o.atores) o.atores(g);
  noite(g, [[540, 300, 1000, 0.8]], o.escuro ?? 0.74, '10,16,24');
}
