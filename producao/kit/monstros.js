// Coleção de monstros do canal (desenho vetorial nosso: chapado, sombra em dois tons, contorno grosso, olhos que brilham).
// Cada monstro: { id, nome, origem, quadro: [cx, cy, altura] (enquadramento na TV), fundo: [centro, borda], desenha(g, o) }
// Origem (0,0) = no chão, entre os pés; y para cima é negativo. o.t = tempo (s) para respiração, chamas, cabelo etc.
// emTV(m) → função (g, w, h, t) para a roleta de TVs.
import { espeta, luz, degrade, pelagem, trico, faixaNordica, rosaSelbu, reflexo, costura } from './detalhe.js';
const L = '#16111a';
const forma = (g, pts) => { g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) { const p = pts[i]; if (p.length === 2) g.lineTo(p[0], p[1]); else if (p.length === 4) g.quadraticCurveTo(p[0], p[1], p[2], p[3]); else g.bezierCurveTo(p[0], p[1], p[2], p[3], p[4], p[5]); } g.closePath(); };
const traco = (g, pts) => { g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) { const p = pts[i]; if (p.length === 2) g.lineTo(p[0], p[1]); else if (p.length === 4) g.quadraticCurveTo(p[0], p[1], p[2], p[3]); else g.bezierCurveTo(p[0], p[1], p[2], p[3], p[4], p[5]); } };
const pinta = (g, cor, w = 7) => { g.fillStyle = cor; g.fill(); g.strokeStyle = L; g.lineWidth = w; g.lineJoin = 'round'; g.stroke(); };
const elip = (g, x, y, rx, ry, rot = 0) => { g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, 6.2832); };
const hash = (n) => { n = Math.sin(n * 127.1 + 311.7) * 43758.5453; return n - Math.floor(n); };
// preenchimento com sombra em dois tons: a forma deslocada para cima-esquerda deixa uma lua de sombra embaixo-direita
function cel(g, pts, cor, corS, dx = 16, dy = 12, w = 7) {
  forma(g, pts); g.fillStyle = corS; g.fill();
  g.save(); forma(g, pts); g.clip(); g.translate(-dx, -dy); forma(g, pts); g.fillStyle = cor; g.fill(); g.restore();
  forma(g, pts); g.strokeStyle = L; g.lineWidth = w; g.lineJoin = 'round'; g.stroke();
}
// membro: tubo com contorno e sombra num lado
function tubo(g, pts, w, cor, corS, lado = 1) {
  g.lineCap = 'round'; g.lineJoin = 'round';
  traco(g, pts); g.strokeStyle = L; g.lineWidth = w + 14; g.stroke(); g.strokeStyle = corS || cor; g.lineWidth = w; g.stroke();
  g.save(); g.translate(-lado * w * 0.16, -w * 0.06); traco(g, pts); g.strokeStyle = cor; g.lineWidth = w * 0.66; g.stroke(); g.restore();
}
// mecha de cabelo: fita que afina ao longo da linha central pts (lista de [x,y])
function fita(g, pts, w0, cor, corS, w = 6) {
  const E = [], D = [];
  for (let i = 0; i < pts.length; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], n = Math.hypot(dx, dy) || 1, k = w0 * (1 - i / (pts.length - 1)) ** 0.8 + 1;
    E.push([pts[i][0] - dy / n * k, pts[i][1] + dx / n * k]); D.push([pts[i][0] + dy / n * k, pts[i][1] - dx / n * k]); }
  const P = [...E, ...D.reverse()]; cel(g, P, cor, corS || cor, 3, 4, w);
}
const curva = (x0, y0, x1, y1, onda, fase, n = 10) => { const r = []; for (let i = 0; i <= n; i++) { const k = i / n; r.push([x0 + (x1 - x0) * k + Math.sin(k * 5 + fase) * onda * k, y0 + (y1 - y0) * k + Math.cos(k * 4 + fase) * onda * 0.4 * k]); } return r; };
function olhoBrilho(g, x, y, rx, ry, cor, t, rot = 0, pupila = null) {
  const p = 0.8 + 0.2 * Math.sin(t * 3.1 + x);
  g.save(); g.shadowColor = cor; g.shadowBlur = 34 * p; elip(g, x, y, rx, ry, rot); g.fillStyle = cor; g.fill(); g.fill(); g.shadowBlur = 0;
  elip(g, x - rx * 0.15, y - ry * 0.15, rx * 0.55, ry * 0.5, rot); g.fillStyle = 'rgba(255,255,235,.85)'; g.fill();
  if (pupila === 'fenda') { elip(g, x, y, rx * 0.16, ry * 0.85, rot); g.fillStyle = L; g.fill(); }
  else if (pupila === 'ponto') { elip(g, x, y, rx * 0.22, rx * 0.22); g.fillStyle = L; g.fill(); }
  elip(g, x, y, rx, ry, rot); g.strokeStyle = L; g.lineWidth = 5; g.stroke(); g.restore();
}
// dentes pontudos ao longo de uma linha (x0→x1 em y), apontando para dir (1 baixo, -1 cima)
function dentes(g, x0, y0, x1, y1, n, alt, dir = 1, cor = '#f3ecd6') {
  g.beginPath(); for (let i = 0; i < n; i++) { const a = i / n, b = (i + 1) / n, m = (a + b) / 2, h = alt * (0.75 + 0.5 * hash(i * 3.7 + x0));
    g.moveTo(x0 + (x1 - x0) * a, y0 + (y1 - y0) * a); g.lineTo(x0 + (x1 - x0) * m, y0 + (y1 - y0) * m + h * dir); g.lineTo(x0 + (x1 - x0) * b, y0 + (y1 - y0) * b); }
  g.fillStyle = cor; g.fill(); g.strokeStyle = L; g.lineWidth = 4; g.lineJoin = 'round'; g.stroke();
}
function sombraChao(g, w) { g.fillStyle = 'rgba(0,0,0,.35)'; elip(g, 0, 4, w, w * 0.14); g.fill(); }
function mao(g, x, y, ang, tam, cor, corS, garra = '#e9e2c8', dedos = 4, abre = 0.5) {
  g.save(); g.translate(x, y); g.rotate(ang);
  for (let i = 0; i < dedos; i++) { const a = (i / (dedos - 1) - 0.5) * abre * 2; const ex = Math.sin(a) * tam * 1.1, ey = Math.cos(a) * tam * 1.1;
    tubo(g, [[0, 0], [ex * 0.6, ey * 0.6], [ex, ey]], tam * 0.28, cor, corS);
    if (garra) { g.save(); g.translate(ex, ey); g.rotate(-a); forma(g, [[-tam * 0.12, 0], [0, tam * 0.42], [tam * 0.12, 0]]); pinta(g, garra, 4); g.restore(); } }
  elip(g, 0, tam * 0.1, tam * 0.42, tam * 0.36); pinta(g, cor, 6); g.restore();
}

// ======================= 1. CURUPIRA (Brasil) =======================
function curupira(g, o) {
  const t = o.t || 0, r = Math.sin(t * 2.4) * 4;
  const pele = '#9a6440', peleS = '#73482c', peleL = '#b8805a';
  sombraChao(g, 130);
  // pé virado para trás: dedos apontam para a esquerda (o corpo olha para a direita)
  const pe = (x, cor, cs) => { forma(g, [[x + 22, -46], [x + 34, -18, x + 30, 2], [x - 50, 6], [x - 78, 6, x - 86, -8], [x - 70, -24], [x - 20, -34]]); pinta(g, cor, 6);
    g.save(); forma(g, [[x + 22, -46], [x + 34, -18, x + 30, 2], [x - 50, 6], [x - 78, 6, x - 86, -8], [x - 70, -24], [x - 20, -34]]); g.clip(); g.fillStyle = cs; g.fillRect(x - 90, -6, 140, 20); g.restore();
    g.strokeStyle = L; g.lineWidth = 3.5; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(x - 62 + i * 9, 4); g.lineTo(x - 56 + i * 9, -12); g.stroke(); } };
  pe(-34, peleS, '#5a3620'); tubo(g, [[-20, -300], [-36, -160], [-30, -40]], 46, peleS, '#5a3620');
  tubo(g, [[22, -300], [34, -160], [20, -40]], 50, pele, peleS); pe(20, pele, peleS);
  // braço de trás
  g.save(); g.translate(0, r);
  tubo(g, [[-46, -450], [-84, -370], [-76, -290]], 40, peleS, '#5a3620'); mao(g, -76, -290, 0.1, 34, peleS, '#5a3620', '#e0d2b0', 4, 0.35);
  // tronco
  cel(g, [[-52, -470], [-62, -380, -48, -300], [50, -300], [64, -380, 56, -470], [20, -488, -20, -488, -52, -470]], pele, peleS, 14, 10);
  g.strokeStyle = peleS; g.lineWidth = 4; g.beginPath(); g.moveTo(-26, -420); g.quadraticCurveTo(-4, -404, 4, -424); g.moveTo(10, -424); g.quadraticCurveTo(26, -404, 40, -420); g.stroke();
  // colar de sementes vermelhas
  for (let i = 0; i < 9; i++) { const a = 0.35 + i * 0.3; elip(g, Math.cos(a) * 46, -470 + Math.sin(a) * 30, 8, 8); pinta(g, i % 3 ? '#b8231c' : '#2a1a12', 3); }
  // saia de folhas
  for (let i = 0; i < 11; i++) { const x = -60 + i * 12.5, bal = Math.sin(t * 3 + i) * 3, cor = i % 2 ? '#3f8a3a' : '#2c6a2c';
    forma(g, [[x - 12, -320], [x - 18 + bal, -260, x - 4 + bal, -222], [x + 14 + bal, -262, x + 12, -320]]); pinta(g, cor, 4);
    g.strokeStyle = '#1e4a1e'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(x, -316); g.lineTo(x + bal * 0.6, -236); g.stroke(); }
  g.beginPath(); g.roundRect(-62, -332, 126, 22, 8); pinta(g, '#7a5a2e', 5); g.strokeStyle = '#4a3418'; g.lineWidth = 3; for (let i = 0; i < 8; i++) { g.beginPath(); g.moveTo(-54 + i * 16, -330); g.lineTo(-46 + i * 16, -312); g.stroke(); }
  // braço da frente: chama com a mão ("vem")
  tubo(g, [[48, -452], [104, -404], [118, -476]], 42, pele, peleS);
  g.strokeStyle = '#3f8a3a'; g.lineWidth = 7; g.beginPath(); g.moveTo(92, -424); g.lineTo(112, -408); g.stroke();
  mao(g, 118, -478, Math.PI + 0.2, 34, pele, peleS, '#e0d2b0', 4, 0.42);
  // pescoço e cabeça
  tubo(g, [[6, -480], [8, -516]], 40, peleS, '#5a3620');
  const cx = 14, cy = -606;
  // chamas de trás
  const chama = (i, n, esc, frente) => { const a = -1.35 + i / (n - 1) * 2.7, sw = Math.sin(t * 7 + i * 1.9) * 12, h = (frente ? 70 : 120 + 50 * hash(i * 5.1)) * esc;
    const bx = cx + Math.sin(a) * 86, by = cy - Math.cos(a) * 82 + (frente ? 14 : 0);
    const tx = bx + Math.sin(a) * h * 0.55 + sw, ty = by - Math.cos(a) * h * 0.35 - h * 0.7;
    const cor = [['#c42c16', '#f2781e', '#ffd34a'], ['#d63a18', '#ff9a26', '#ffe27a']][Math.floor(i) % 2];
    for (let c = 0; c < 3; c++) { const k = 1 - c * 0.3, w = 30 * esc * k;
      forma(g, [[bx - w, by], [bx - w * 0.8 + (tx - bx) * 0.4, by + (ty - by) * 0.5, bx + (tx - bx) * k, by + (ty - by) * k], [bx + w * 0.8 + (tx - bx) * 0.5, by + (ty - by) * 0.4, bx + w, by]]);
      g.fillStyle = cor[c]; g.fill(); if (c === 0) { g.strokeStyle = L; g.lineWidth = 5; g.stroke(); } } };
  g.save(); g.shadowColor = '#ff7a1a'; g.shadowBlur = 40; for (let i = 0; i < 9; i++) chama(i, 9, 1, false); g.restore();
  for (let i = 0; i < 9; i++) chama(i, 9, 1, false);
  // orelhas
  for (const s of [-1, 1]) { forma(g, [[cx + s * 84, cy - 6], [cx + s * 118, cy - 40], [cx + s * 96, cy + 26]]); pinta(g, s > 0 ? pele : peleS, 6); }
  elip(g, cx, cy, 92, 98); g.fillStyle = peleS; g.fill(); g.save(); elip(g, cx, cy, 92, 98); g.clip(); elip(g, cx - 16, cy - 12, 92, 98); g.fillStyle = pele; g.fill(); g.restore(); elip(g, cx, cy, 92, 98); g.strokeStyle = L; g.lineWidth = 7; g.stroke();
  // chamas da frente (franja)
  for (let i = 0; i < 6; i++) chama(i + 0.5, 7, 0.7, true);
  // rosto (3/4 para a direita): sobrancelhas, olhos de fenda, sorriso de dentes finos
  const fx = cx + 20;
  g.strokeStyle = L; g.lineWidth = 9; g.lineCap = 'round'; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(fx + s * 54, cy - 46); g.lineTo(fx + s * 14, cy - 30); g.stroke(); }
  olhoBrilho(g, fx - 34, cy - 8, 20, 17, '#ffb21f', t, 0, 'fenda'); olhoBrilho(g, fx + 34, cy - 8, 20, 17, '#ffb21f', t, 0, 'fenda');
  g.fillStyle = peleS; elip(g, fx + 6, cy + 22, 9, 6); g.fill();
  forma(g, [[fx - 52, cy + 40], [fx + 4, cy + 86, fx + 62, cy + 36], [fx + 4, cy + 58]]); pinta(g, '#3a0e10', 6);
  dentes(g, fx - 44, cy + 44, fx + 54, cy + 41, 9, 14, 1);
  g.strokeStyle = L; g.lineWidth = 5; g.beginPath(); g.moveTo(fx - 58, cy + 34); g.lineTo(fx - 50, cy + 44); g.moveTo(fx + 66, cy + 30); g.lineTo(fx + 60, cy + 40); g.stroke();
  // faíscas subindo
  for (let i = 0; i < 10; i++) { const k = (t * 0.6 + hash(i) ) % 1; g.fillStyle = `rgba(255,${180 + 60 * hash(i + 3)},60,${1 - k})`; elip(g, cx + (hash(i * 9) - 0.5) * 220 + Math.sin(t * 3 + i) * 14, cy - 140 - k * 260, 5, 5); g.fill(); }
  g.restore();
}

// ======================= 2. CUCA (Brasil) =======================
function cuca(g, o) {
  const t = o.t || 0, r = Math.sin(t * 1.8) * 5; g.save(); g.translate(-90, 0);
  const esc = '#5f8a3a', escS = '#43682a', escL = '#7ea84c', barriga = '#cfc58e';
  sombraChao(g, 230);
  // rabo de jacaré saindo da saia
  const rb = Math.sin(t * 2) * 10;
  cel(g, [[-120, -40], [-220, -30, -300, -10 + rb], [-380, -20 + rb], [-300, 10 + rb, -200, 6], [-110, 0]], esc, escS, 6, 10);
  for (let i = 0; i < 6; i++) { const x = -150 - i * 36, y = -36 + i * 2 + rb * i / 6; forma(g, [[x - 10, y + 4], [x, y - 16], [x + 10, y + 4]]); pinta(g, escS, 4); }
  // cajado com ervas e frasco
  g.save(); g.translate(0, r * 0.3);
  tubo(g, [[262, -860], [256, -500], [262, 0]], 22, '#6e4a2a', '#4e3218');
  forma(g, [[248, -880], [262, -920], [290, -900], [276, -860]]); pinta(g, '#6e4a2a', 6);
  g.strokeStyle = '#3a2a18'; g.lineWidth = 3; g.beginPath(); g.moveTo(262, -840); g.lineTo(240, -790); g.moveTo(262, -840); g.lineTo(290, -800); g.stroke();
  for (let i = 0; i < 5; i++) { const sw = Math.sin(t * 2.2 + i) * 5; forma(g, [[236 + i * 6 + sw, -790], [228 + i * 7 + sw, -720], [248 + i * 6 + sw, -730]]); pinta(g, i % 2 ? '#6a7a3a' : '#8a6a3a', 3); }
  g.beginPath(); g.roundRect(280 + Math.sin(t * 2.2) * 4, -800, 30, 44, 10); pinta(g, '#5aa08a', 5); g.fillStyle = '#b4ffe0'; g.globalAlpha = 0.6 + 0.3 * Math.sin(t * 4); elip(g, 295 + Math.sin(t * 2.2) * 4, -772, 9, 11); g.fill(); g.globalAlpha = 1;
  g.restore();
  g.save(); g.translate(0, r);
  // manto corcunda
  const manto = [[-180, 0], [-200, -320, -170, -640, -50, -720], [40, -740, 120, -690, 140, -620], [170, -360, 200, -140, 184, 0], [150, -18], [116, 4], [84, -16], [40, 6], [0, -14], [-44, 6], [-86, -16], [-130, 4]];
  cel(g, manto, '#4b2e46', '#331e30', 24, 14);
  g.save(); forma(g, manto); g.clip();
  for (const [x, y, w, h] of [[-120, -300, 70, 80], [60, -160, 60, 60]]) { g.beginPath(); g.rect(x, y, w, h); pinta(g, '#6a4a3a', 4); g.strokeStyle = '#d8c8a0'; g.lineWidth = 2.5; g.setLineDash([7, 6]); g.strokeRect(x + 7, y + 7, w - 14, h - 14); g.setLineDash([]); }
  g.strokeStyle = '#2a1828'; g.lineWidth = 5; for (const x of [-100, -20, 70]) { g.beginPath(); g.moveTo(x, -560); g.quadraticCurveTo(x + 10, -300, x - 6, -20); g.stroke(); }
  g.restore();
  // xale
  cel(g, [[-70, -720], [60, -730], [140, -630], [60, -520], [-10, -440], [-60, -560], [-130, -620]], '#7a2a2a', '#561c1c', 12, 10);
  for (let i = 0; i < 7; i++) { g.strokeStyle = '#561c1c'; g.lineWidth = 4; g.beginPath(); g.moveTo(-40 + i * 14, -470 - i * 8); g.lineTo(-44 + i * 14, -440 - i * 8); g.stroke(); }
  // cabelo grisalho escorrido pelas costas
  const fio = (x0, y0, x1, y1, i) => { const sw = Math.sin(t * 1.6 + i) * 8; g.lineCap = 'round'; traco(g, [[x0, y0], [(x0 + x1) / 2 - 40 + sw, (y0 + y1) / 2, x1 + sw, y1]]); g.strokeStyle = L; g.lineWidth = 24; g.stroke(); g.strokeStyle = i % 2 ? '#b9b3a8' : '#9a948a'; g.lineWidth = 12; g.stroke(); };
  const ond = Math.sin(t * 1.4) * 8;
  cel(g, [[170, -812], [80, -812, -20, -760], [-110, -690, -160 + ond, -540], [-176 + ond, -420], [-140 + ond, -456], [-130 + ond, -400], [-104 + ond, -470], [-80 + ond, -420], [-66, -520], [0, -640, 80, -700], [130, -730]], '#aaa498', '#7f7a70', 14, 10);
  g.strokeStyle = '#7f7a70'; g.lineWidth = 4; g.lineCap = 'round'; for (let i = 0; i < 5; i++) { traco(g, [[140 - i * 10, -790 + i * 6], [20 - i * 20, -760 + i * 14, -110 - i * 8 + ond, -520 + i * 10]]); g.stroke(); }
  // braço e mão no cajado
  tubo(g, [[90, -650], [180, -560], [242, -520]], 56, '#4b2e46', '#331e30');
  mao(g, 250, -512, -1.9, 34, esc, escS, '#e9e2c8', 4, 0.5);
  // cabeça de jacaré
  const hx = 0, hy = 0;
  cel(g, [[96, -756], [150, -806], [240, -790], [330, -752], [404, -730], [414, -706], [396, -690], [220, -684], [110, -672]], esc, escS, 10, 10);
  cel(g, [[116, -676], [390, -690], [398, -672], [330, -652], [170, -642], [120, -652]], barriga, '#a89f6a', 6, 6);
  dentes(g, 170, -688, 390, -692, 11, 16, 1); dentes(g, 180, -676, 380, -684, 9, -14, 1);
  for (let i = 0; i < 7; i++) { const x = 170 + i * 30; elip(g, x, -790 + i * 6, 10, 7); pinta(g, escL, 3); }
  elip(g, 396, -726, 10, 7); pinta(g, escS, 4); elip(g, 396, -728, 3, 2); g.fillStyle = L; g.fill();
  // sobrancelha pesada e olho amarelo
  forma(g, [[148, -812], [200, -836], [234, -810], [190, -800]]); pinta(g, escS, 5);
  olhoBrilho(g, 192, -790, 18, 15, '#e8ff3a', t, 0, 'fenda');
  for (let i = 0; i < 4; i++) fita(g, curva(130 + i * 16, -806, 104 + i * 8, -610 + i * 16, 14, t * 1.5 + i, 8), 11, i % 2 ? '#aaa498' : '#9a948a', '#7f7a70', 5);
  g.restore(); g.restore();
}

// ======================= 3. KUCHISAKE-ONNA (Japão) =======================
function kuchisake(g, o) {
  const t = o.t || 0, r = Math.sin(t * 1.6) * 3;
  const casaco = '#c9b48a', casacoS = '#a08c66', pele = '#efe4dc', peleS = '#d2c4bc', cab = '#221f2e', cabL = '#575272';
  const ag = o.agacha ? 1 : 0, dyA = ag * 230;
  sombraChao(g, ag ? 190 : 150);
  // pernas e sapatos (em pé, ou agachada: joelhos dobrados para os lados, sob o casaco)
  for (const s of [-1, 1]) { const fx = ag ? s * 96 : s * 38;
    if (ag) tubo(g, [[s * 40, -150], [s * 132, -170], [fx, -46]], 34, '#2a2430', '#1a161e'); else tubo(g, [[s * 34, -280], [s * 36, -150], [s * 38, -46]], 34, '#2a2430', '#1a161e');
    forma(g, [[fx - 22, -50], [fx + 22, -50], [fx + 26 * s, -8], [fx + 30 * s, 4], [fx - 26 * s, 4]]); pinta(g, '#9a1f2a', 5); }
  g.save(); g.translate(0, r + dyA);
  // cabelo de trás (longo e liso até a cintura)
  const sw = Math.sin(t * 1.3) * 6;
  const cabTras = [[-96, -940], [-150, -800, -158 + sw, -560], [-80, -540], [0, -560], [80, -540], [158 + sw, -560], [150, -800, 96, -940], [0, -1000]];
  cel(g, cabTras, cab, '#100e16', 10, 6);
  g.save(); forma(g, cabTras); g.clip(); g.strokeStyle = cabL; g.lineWidth = 3; for (let i = 0; i < 12; i++) { const x = -140 + i * 25; g.beginPath(); g.moveTo(x * 0.6, -960); g.quadraticCurveTo(x * 1.05, -760, x + sw, -560); g.stroke(); } g.restore();
  tubo(g, [[0, -770], [0, -830]], 50, '#b9aaa6', '#9a8c8a');
  // casaco
  const cs = [[-118, -770], [-150, -500, -176, -240], [0, -226], [176, -240], [150, -500, 118, -770], [40, -790], [-40, -790]];
  cel(g, cs, casaco, casacoS, 18, 10);
  g.save(); forma(g, cs); g.clip();
  g.strokeStyle = casacoS; g.lineWidth = 5; g.beginPath(); g.moveTo(0, -560); g.lineTo(-10, -230); g.moveTo(-60, -520); g.quadraticCurveTo(-70, -380, -90, -240); g.moveTo(80, -520); g.quadraticCurveTo(96, -380, 110, -240); g.stroke();
  g.restore();
  for (const s of [-1, 1]) { elip(g, s * 104, -746, 46, 38); pinta(g, casaco, 6); }
  // lapelas e gola levantada
  for (const s of [-1, 1]) { cel(g, [[s * 12, -560], [s * 92, -770], [s * 70, -820], [s * 40, -800], [s * 30, -700]], casaco, casacoS, 6 * s, 6); }
  for (const [x, y] of [[-34, -640], [34, -640], [-38, -590], [38, -590]]) { elip(g, x, y, 9, 9); pinta(g, '#5a4630', 4); }
  // cinto com fivela e pontas
  g.beginPath(); g.roundRect(-138, -566, 276, 30, 8); pinta(g, casacoS, 5);
  g.beginPath(); g.roundRect(-26, -572, 52, 42, 6); pinta(g, '#3a3036', 5); g.beginPath(); g.roundRect(-14, -560, 28, 18, 3); g.fillStyle = casacoS; g.fill();
  forma(g, [[30, -540], [52, -440], [74, -446], [56, -540]]); pinta(g, casacoS, 5);
  // braço esquerdo (da tela) segurando a tesoura, solto ao lado do corpo
  const alta = o.tesoura === 'alta', ab = (o.abre || 0) * 0.32;
  const desenhaMaoTesoura = () => {
  if (alta) tubo(g, [[-112, -750], [-176, -640], [-96, -700]], 52, casaco, casacoS); else tubo(g, [[-112, -750], [-150, -620], [-158, -480]], 52, casaco, casacoS);
  // tesoura grande
  g.save(); if (alta) { g.translate(-90, -730); g.rotate(Math.PI + 0.25); } else { g.translate(-160, -440); g.rotate(0.06 + Math.sin(t * 1.1) * 0.02); }
  for (const s of [-1, 1]) { g.save(); g.rotate(s * ab); forma(g, [[s * 4, 0], [s * 16, 40], [s * 8, 220], [s * -2, 236], [s * -6, 40]]); pinta(g, s > 0 ? '#c8ccd2' : '#9aa0a8', 5); g.restore(); }
  g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 3; g.beginPath(); g.moveTo(10, 50); g.lineTo(6, 200); g.stroke();
  for (const s of [-1, 1]) { elip(g, s * 22, -24, 18, 24); g.strokeStyle = L; g.lineWidth = 16; g.stroke(); g.strokeStyle = '#2a2a30'; g.lineWidth = 8; g.stroke(); }
  elip(g, 0, 8, 7, 7); pinta(g, '#7a7f88', 3);
  g.restore();
  const punho = (x, y, a) => { g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.roundRect(-30, -24, 60, 50, 16); pinta(g, pele, 5);
    g.strokeStyle = L; g.lineWidth = 3.5; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(-28 + i * 0, -8 + i * 13); g.quadraticCurveTo(-14, -12 + i * 13, -4, -6 + i * 13); g.stroke(); }
    g.beginPath(); g.ellipse(18, -20, 14, 11, 0.5, 0, 6.3); g.fillStyle = peleS; g.fill(); g.stroke(); g.restore(); };
  if (alta) punho(-96, -716, Math.PI + 0.25); else punho(-160, -462, 0.06);
  };
  if (!alta) desenhaMaoTesoura();
  // cabeça
  elip(g, 0, -890, 72, 90); g.fillStyle = peleS; g.fill(); g.save(); elip(g, 0, -890, 72, 90); g.clip(); elip(g, -10, -900, 72, 90); g.fillStyle = pele; g.fill(); g.restore(); elip(g, 0, -890, 72, 90); g.strokeStyle = L; g.lineWidth = 7; g.stroke();
  // olheiras e olhos arregalados, íris vermelha pequena
  g.fillStyle = 'rgba(90,60,110,.35)'; for (const s of [-1, 1]) { elip(g, s * 30, -884, 26, 14); g.fill(); }
  for (const s of [-1, 1]) { elip(g, s * 30, -900, 24, 16); pinta(g, '#fbf6f0', 5); g.save(); g.shadowColor = '#ff2a2a'; g.shadowBlur = 16; elip(g, s * 30 + Math.sin(t * 0.7) * 3, -900, 7, 7); g.fillStyle = '#d4161e'; g.fill(); g.restore(); elip(g, s * 30 + Math.sin(t * 0.7) * 3, -900, 3, 3); g.fillStyle = L; g.fill();
    if (o.pisca > 0) { g.save(); elip(g, s * 30, -900, 25, 17); g.clip(); g.fillStyle = pele; g.fillRect(s * 30 - 26, -918, 52, 34 * Math.min(1, o.pisca)); g.strokeStyle = L; g.lineWidth = 5; g.beginPath(); g.moveTo(s * 30 - 26, -918 + 34 * Math.min(1, o.pisca)); g.lineTo(s * 30 + 26, -918 + 34 * Math.min(1, o.pisca)); g.stroke(); g.restore(); }
    g.strokeStyle = L; g.lineWidth = 7; g.beginPath(); g.moveTo(s * 8, -918); g.quadraticCurveTo(s * 30, -926, s * 56, -912); g.stroke(); }
  // máscara cirúrgica (e o corte que escapa pelas bordas)
  g.strokeStyle = '#d9dde0'; g.lineWidth = 4; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 62, -856); g.quadraticCurveTo(s * 80, -870, s * 72, -900); g.stroke(); }
  forma(g, [[-62, -870], [0, -884, 62, -870], [66, -808], [0, -790, -66, -808]]); pinta(g, '#e6eaec', 6);
  g.strokeStyle = '#b7bec3'; g.lineWidth = 3.5; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(-60, -854 + i * 18); g.quadraticCurveTo(0, -862 + i * 18, 60, -854 + i * 18); g.stroke(); }
  g.strokeStyle = '#a3142a'; g.lineWidth = 3; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 66, -836); g.quadraticCurveTo(s * 72, -842, s * 76, -852); g.stroke(); }
  // franja reta e mechas laterais na frente
  forma(g, [[-76, -900], [-80, -990, 80, -990, 76, -900], [76, -926], [40, -918], [0, -926], [-40, -918], [-76, -926]]); pinta(g, cab, 6);
  for (const s of [-1, 1]) { cel(g, [[s * 64, -950], [s * 86, -880, s * 92 + sw * 0.5, -620], [s * 64, -610], [s * 64, -760, s * 58, -880]], cab, '#07060a', 4 * s, 4); }
  g.strokeStyle = cabL; g.lineWidth = 3; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(-50 + i * 24, -976); g.lineTo(-52 + i * 24, -932); g.stroke(); }
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(s * (68 + i * 6), -920); g.quadraticCurveTo(s * (80 + i * 4), -800, s * (78 + i * 4) + sw * 0.5, -640); g.stroke(); }
  g.strokeStyle = 'rgba(160,150,200,.22)'; g.lineWidth = 4; g.beginPath(); g.arc(-14, -930, 62, -2.4, -1.5); g.stroke();
  // braço direito (da tela) levando a mão à máscara
  if (ag) { const mx = 170 + (o.maoX || 0), my = -250 + (o.maoY || 0); tubo(g, [[112, -750], [200 + (o.maoX || 0) * 0.3, -540], [mx, my]], 50, casaco, casacoS, -1);
    g.save(); g.translate(mx, my + 14); g.beginPath(); g.roundRect(-26, -18, 52, 40, 14); pinta(g, pele, 5); g.strokeStyle = L; g.lineWidth = 3.5; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(-16 + i * 14, 8); g.lineTo(-16 + i * 14, 24); g.stroke(); } g.restore(); }
  else if (o.maoMascara === false) { tubo(g, [[112, -750], [150, -620], [156, -480]], 50, casaco, casacoS, -1); g.save(); g.translate(156, -462); g.beginPath(); g.roundRect(-24, -22, 48, 48, 14); pinta(g, pele, 5); g.strokeStyle = L; g.lineWidth = 3.5; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(-12 + i * 12, 8); g.lineTo(-12 + i * 12, 24); g.stroke(); } g.restore(); }
  else { const pu = (o.puxa || 0) * 26;
  tubo(g, [[112, -750], [176, -650 + pu], [100, -820 + pu]], 50, casaco, casacoS, -1);
  g.save(); g.translate(78, -836 + pu); g.rotate(-0.4); g.beginPath(); g.roundRect(-14, -24, 34, 44, 12); pinta(g, pele, 5); g.strokeStyle = L; g.lineWidth = 3.5; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(-12, -14 + i * 12); g.lineTo(-2, -14 + i * 12); g.stroke(); } g.restore(); }
  if (alta) desenhaMaoTesoura();
  g.restore();
}

// ======================= 4. BANSHEE (Irlanda) =======================
function banshee(g, o) {
  const t = o.t || 0, b = Math.sin(t * 1.5) * 14, vento = (i) => Math.sin(t * 2.2 + i * 0.7) * 22;
  const pele = '#dfeef2', peleS = '#a9c3cc', manto = '#5a6e66', mantoS = '#3d4f48', cab = '#dfe8ee', cabS = '#9fb3be';
  // aura
  const au = g.createRadialGradient(0, -700, 40, 0, -700, 520); au.addColorStop(0, 'rgba(160,220,255,.28)'); au.addColorStop(1, 'rgba(160,220,255,0)'); g.fillStyle = au; g.fillRect(-520, -1220, 1040, 1040);
  g.save(); g.translate(0, b);
  // cabelo esvoaçando para a esquerda
  for (let i = 0; i < 8; i++) { const y0 = -980 + i * 22, len = 300 + hash(i * 3) * 160;
    fita(g, curva(10 - i * 6, y0, -len, y0 + 200 + i * 40, 110, t * 2.2 + i * 0.8, 16), 30 - i, i % 2 ? cab : '#c4d2da', cabS, 5); }
  // capuz caído atrás da cabeça
  cel(g, [[-96, -800], [-130, -900, -90, -1020], [0, -1060], [90, -1020], [130, -900, 96, -800], [60, -830], [-60, -830]], mantoS, '#2c3a35', 10, 8);
  // manto em farrapos até virar névoa
  const fr = []; for (let i = 0; i <= 10; i++) { const x = 170 - i * 34, y = -170 + (i % 2 ? 90 : 0) + Math.sin(t * 2 + i) * 16 + (hash(i) * 50); fr.push([x + Math.sin(t * 1.7 + i) * 8, y]); }
  cel(g, [[-130, -790], [-200, -560, -210, -200], ...fr.map(([x, y]) => [x * 1.15, y]).reverse(), [210, -200], [200, -560, 130, -790], [60, -830], [-60, -830]], manto, mantoS, 22, 10);
  g.strokeStyle = mantoS; g.lineWidth = 5; for (const x of [-120, 110]) { g.beginPath(); g.moveTo(x * 0.8, -740); g.quadraticCurveTo(x * 1.1, -480, x * 1.2, -230); g.stroke(); }
  // vestido verde por dentro
  cel(g, [[-50, -760], [-70, -400, -60, -200], [0, -150], [60, -200], [70, -400, 50, -760]], '#7e9a8a', '#5f7a6b', 10, 8);
  // fios de névoa embaixo
  g.save(); g.globalAlpha = 0.5; for (let i = 0; i < 7; i++) { const x = -150 + i * 50; traco(g, [[x, -150], [x + vento(i), -60, x - 20 + vento(i + 2), 40]]); g.strokeStyle = '#cfe6ee'; g.lineWidth = 10 - i % 3 * 2; g.lineCap = 'round'; g.stroke(); } g.restore();
  // braço erguido com dedos longos
  tubo(g, [[-96, -770], [-200, -820], [-270, -930]], 28, pele, peleS);
  cel(g, [[-100, -790], [-190, -830], [-230, -760], [-180, -740]], manto, mantoS, 6, 6);
  for (let i = 0; i < 4; i++) { const a = -2.4 + i * 0.32; tubo(g, [[-270, -930], [-270 + Math.cos(a) * 50, -930 + Math.sin(a) * 50], [-270 + Math.cos(a - 0.3) * 96, -930 + Math.sin(a - 0.3) * 96]], 10, pele, peleS); }
  // outro braço com o pente de prata
  tubo(g, [[96, -770], [190, -700], [230, -760]], 28, pele, peleS);
  cel(g, [[100, -790], [190, -710], [170, -670], [110, -720]], manto, mantoS, 6, 6);
  g.save(); g.translate(240, -790); g.rotate(-0.5); g.beginPath(); g.roundRect(-34, -10, 68, 22, 6); pinta(g, '#c8d4dc', 5); g.strokeStyle = L; g.lineWidth = 3; for (let i = 0; i < 8; i++) { g.beginPath(); g.moveTo(-28 + i * 8, 12); g.lineTo(-28 + i * 8, 30); g.stroke(); } g.restore();
  elip(g, 232, -768, 20, 18); pinta(g, pele, 5);
  // cabeça: rosto magro, boca aberta no lamento, olhos vermelhos de chorar
  tubo(g, [[0, -820], [0, -850]], 34, peleS);
  forma(g, [[-62, -930], [-70, -1000, 70, -1000, 62, -930], [56, -860], [30, -800], [0, -780], [-30, -800], [-56, -860]]); g.fillStyle = peleS; g.fill();
  g.save(); g.clip(); g.translate(-10, -8); forma(g, [[-62, -930], [-70, -1000, 70, -1000, 62, -930], [56, -860], [30, -800], [0, -780], [-30, -800], [-56, -860]]); g.fillStyle = pele; g.fill(); g.restore();
  forma(g, [[-62, -930], [-70, -1000, 70, -1000, 62, -930], [56, -860], [30, -800], [0, -780], [-30, -800], [-56, -860]]); g.strokeStyle = L; g.lineWidth = 7; g.stroke();
  g.strokeStyle = peleS; g.lineWidth = 4; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 46, -890); g.quadraticCurveTo(s * 40, -860, s * 46, -836); g.stroke(); }
  for (const s of [-1, 1]) { elip(g, s * 26, -918, 22, 16); g.fillStyle = '#2a3a44'; g.fill(); olhoBrilho(g, s * 26, -918, 12, 9, '#ff4a4a', t); g.strokeStyle = 'rgba(160,30,40,.6)'; g.lineWidth = 4; g.beginPath(); g.moveTo(s * 26, -906); g.quadraticCurveTo(s * 30, -870, s * 24, -840); g.stroke(); }
  const ab = 0.85 + 0.15 * Math.sin(t * 5);
  elip(g, 0, -846, 17, 30 * ab); pinta(g, '#1a0e14', 6); elip(g, 0, -836, 9, 14 * ab); g.fillStyle = '#4a1824'; g.fill();
  // franja de cabelo prateado
  cel(g, [[-70, -940], [-74, -1010, 74, -1010, 70, -940], [40, -966], [0, -950], [-40, -966]], cab, cabS, 6, 6);
  // ondas do grito
  g.strokeStyle = 'rgba(200,240,255,.35)'; g.lineWidth = 5; for (let i = 0; i < 3; i++) { const k = (t * 0.8 + i / 3) % 1; g.globalAlpha = 1 - k; g.beginPath(); g.ellipse(0, -846, 30 + k * 220, 20 + k * 120, 0, 0.3, 2.84); g.stroke(); } g.globalAlpha = 1;
  g.restore();
}

// ======================= 5. MINOTAURO (Grécia) =======================
function minotauro(g, o) {
  const t = o.t || 0, r = Math.sin(t * 2) * 6;
  const pelo = '#6a4630', peloS = '#4a301f', peloL = '#8a6040', fucinho = '#a07a5a', bronze = '#c9923a', bronzeS = '#94662a';
  sombraChao(g, 230);
  const meandro = (x, y, w, h, cor) => { g.strokeStyle = cor; g.lineWidth = 4; g.beginPath(); for (let px = x; px < x + w - h; px += h * 1.2) { g.moveTo(px, y + h); g.lineTo(px, y); g.lineTo(px + h * 0.8, y); g.lineTo(px + h * 0.8, y + h * 0.6); g.lineTo(px + h * 0.4, y + h * 0.6); } g.stroke(); };
  // pernas de touro com cascos
  for (const s of [-1, 1]) { tubo(g, [[s * 62, -480], [s * 92, -300], [s * 62, -150], [s * 72, -40]], 74, s < 0 ? pelo : peloS, peloS, s);
    for (let i = 0; i < 4; i++) { g.strokeStyle = peloS; g.lineWidth = 4; g.beginPath(); g.moveTo(s * 70 - 18 + i * 10, -380 + i * 30); g.lineTo(s * 70 - 10 + i * 10, -350 + i * 30); g.stroke(); }
    forma(g, [[s * 72 - 42, -46], [s * 72 + 42, -46], [s * 72 + 50, 4], [s * 72 - 50, 4]]); pinta(g, '#2e2622', 6); g.strokeStyle = L; g.lineWidth = 5; g.beginPath(); g.moveTo(s * 72, -30); g.lineTo(s * 72, 4); g.stroke(); }
  g.save(); g.translate(0, r);
  // tanga com borda de meandro
  cel(g, [[-120, -520], [120, -520], [96, -340], [0, -320], [-96, -340]], '#8f2a22', '#6a1c16', 10, 8);
  g.save(); forma(g, [[-120, -520], [120, -520], [96, -340], [0, -320], [-96, -340]]); g.clip(); g.fillStyle = '#d4a43a'; g.fillRect(-130, -372, 260, 30); meandro(-124, -368, 250, 20, '#6a1c16'); g.restore();
  g.beginPath(); g.roundRect(-128, -548, 256, 38, 10); pinta(g, '#5a3a20', 6); elip(g, 0, -529, 26, 26); pinta(g, bronze, 5); elip(g, 0, -529, 12, 12); g.strokeStyle = bronzeS; g.lineWidth = 4; g.stroke();
  // tronco musculoso
  const tr = [[-100, -530], [-130, -700, -200, -840], [-150, -930, 150, -930, 200, -840], [130, -700, 100, -530]];
  cel(g, tr, pelo, peloS, 24, 14);
  g.strokeStyle = peloS; g.lineWidth = 6; g.lineCap = 'round';
  g.beginPath(); g.moveTo(-110, -820); g.quadraticCurveTo(-50, -760, 0, -800); g.quadraticCurveTo(50, -760, 110, -820); g.stroke();
  for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(-40, -720 + i * 50); g.quadraticCurveTo(-20, -706 + i * 50, 0, -716 + i * 50); g.quadraticCurveTo(20, -706 + i * 50, 40, -720 + i * 50); g.stroke(); }
  g.beginPath(); g.moveTo(0, -790); g.lineTo(0, -580); g.stroke();
  forma(g, [[-40, -870], [-20, -820], [0, -850], [20, -820], [40, -870], [0, -890]]); g.fillStyle = peloL; g.fill();
  // braços enormes com braceletes de bronze
  tubo(g, [[-190, -860], [-250, -720], [-262, -580]], 92, pelo, peloS);
  g.beginPath(); g.roundRect(-282, -770, 70, 34, 8); pinta(g, bronze, 5); meandro(-276, -764, 60, 16, bronzeS);
  // machado de duas lâminas (labrys)
  tubo(g, [[-262, -980], [-262, -180]], 22, '#7a5230', '#563820');
  for (const s of [-1, 1]) { cel(g, [[-262, -900], [-262 + s * 110, -980, -262 + s * 140, -880], [-262 + s * 116, -800, -262 + s * 140, -720], [-262, -780]], bronze, bronzeS, 10 * s, 8);
    g.strokeStyle = '#f0c870'; g.lineWidth = 4; g.beginPath(); g.moveTo(-262 + s * 124, -870); g.quadraticCurveTo(-262 + s * 104, -800, -262 + s * 124, -740); g.stroke(); }
  mao(g, -262, -560, 0, 40, pelo, peloS, '#2e2622', 4, 0.3);
  tubo(g, [[190, -860], [264, -720], [220, -600]], 92, pelo, peloS, -1);
  g.beginPath(); g.roundRect(218, -790, 70, 34, 8); pinta(g, bronze, 5); meandro(224, -784, 60, 16, bronzeS);
  elip(g, 216, -586, 46, 40); pinta(g, peloS, 6); g.strokeStyle = L; g.lineWidth = 4; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(186 + i * 18, -610); g.lineTo(190 + i * 18, -576); g.stroke(); }
  // cabeça de touro
  const hy = -1010;
  for (const s of [-1, 1]) { // chifres
    cel(g, [[s * 70, hy - 50], [s * 190, hy - 70, s * 250, hy - 170], [s * 268, hy - 200], [s * 220, hy - 110, s * 140, hy - 20], [s * 80, hy - 10]], '#e8dcc0', '#bfb293', 8 * s, 6);
    g.save(); forma(g, [[s * 70, hy - 50], [s * 190, hy - 70, s * 250, hy - 170], [s * 268, hy - 200], [s * 220, hy - 110, s * 140, hy - 20], [s * 80, hy - 10]]); g.clip(); g.fillStyle = '#3a2e24'; elip(g, s * 262, hy - 196, 40, 40); g.fill();
    g.strokeStyle = '#a89a7a'; g.lineWidth = 4; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(s * (110 + i * 30), hy - 70 - i * 20); g.lineTo(s * (100 + i * 30), hy - 20 - i * 26); g.stroke(); } g.restore();
    // orelhas
    cel(g, [[s * 96, hy - 30], [s * 170, hy - 20], [s * 120, hy + 12]], peloS, '#36221a', 4 * s, 4); }
  cel(g, [[-96, hy - 60], [-110, hy + 20, -70, hy + 60], [-60, hy + 110, 60, hy + 110, 70, hy + 60], [110, hy + 20, 96, hy - 60], [50, hy - 100, -50, hy - 100, -96, hy - 60]], pelo, peloS, 14, 10);
  cel(g, [[-66, hy + 40], [-72, hy + 110, 72, hy + 110, 66, hy + 40], [30, hy + 20, -30, hy + 20, -66, hy + 40]], fucinho, '#7e5c40', 8, 6);
  for (const s of [-1, 1]) { elip(g, s * 26, hy + 72, 12, 16, s * 0.3); g.fillStyle = '#2a1a12'; g.fill(); }
  // franja de pelo entre os chifres
  forma(g, [[-60, hy - 80], [-30, hy - 40], [-10, hy - 70], [10, hy - 34], [30, hy - 70], [60, hy - 40], [70, hy - 86], [0, hy - 110]]); pinta(g, peloS, 5);
  // olhos vermelhos sob a testa franzida
  for (const s of [-1, 1]) { olhoBrilho(g, s * 50, hy - 10, 16, 12, '#ff3a1a', t, s * 0.3); forma(g, [[s * 22, hy - 26], [s * 80, hy - 40], [s * 78, hy - 22]]); pinta(g, peloS, 4); }
  // vapor saindo das narinas
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const k = (t * 0.9 + i / 3 + (s > 0 ? 0.5 : 0)) % 1; g.fillStyle = `rgba(230,230,240,${0.45 * (1 - k)})`; elip(g, s * (30 + k * 70), hy + 96 + k * 40, 14 + k * 30, 10 + k * 18); g.fill(); }
  g.restore();
}

// ======================= 6. SCP-173 (Fundação SCP, CC BY-SA 3.0) =======================
function scp173(g, o) {
  const t = o.t || 0, conc = '#8f8b84', concS = '#6b6862', concL = '#aaa69e';
  sombraChao(g, 170);
  const pontinhos = (pts, n, seed) => { g.save(); forma(g, pts); g.clip(); for (let i = 0; i < n; i++) { g.fillStyle = hash(i + seed) > 0.5 ? 'rgba(0,0,0,.18)' : 'rgba(255,255,255,.14)'; elip(g, -220 + hash(i * 2.1 + seed) * 440, -900 + hash(i * 3.3 + seed) * 900, 2 + hash(i) * 4, 2 + hash(i) * 3); g.fill(); } g.restore(); };
  const racha = (pts) => { g.strokeStyle = 'rgba(30,26,24,.8)'; g.lineWidth = 3.5; g.lineJoin = 'miter'; g.beginPath(); g.moveTo(...pts[0]); for (const p of pts.slice(1)) g.lineTo(...p); g.stroke(); };
  // pernas e pés em bloco
  for (const s of [-1, 1]) { tubo(g, [[s * 44, -300], [s * 50, -160], [s * 48, -50]], 62, conc, concS, s); const p = [[s * 48 - 44, -56], [s * 48 + 44, -56], [s * 48 + 50, 0], [s * 48 - 50, 0]]; cel(g, p, conc, concS, 6, 6); }
  // tronco esculpido, afunilando
  const tr = [[-100, -600], [-118, -450, -84, -300], [-70, -280], [70, -280], [84, -300], [118, -450, 100, -600], [40, -636, -40, -636, -100, -600]];
  cel(g, tr, conc, concS, 22, 12); pontinhos(tr, 160, 1);
  racha([[-60, -560], [-40, -520], [-52, -480], [-30, -430]]); racha([[50, -400], [70, -360], [58, -330]]);
  g.fillStyle = 'rgba(70,40,30,.35)'; elip(g, -20, -330, 60, 26); g.fill();
  // braço esquerdo inteiro
  tubo(g, [[-96, -580], [-128, -440], [-114, -320]], 50, conc, concS);
  const mE = [[-140, -330], [-88, -330], [-92, -268], [-136, -268]]; cel(g, mE, conc, concS, 6, 6);
  // braço direito quebrado com vergalhões
  tubo(g, [[96, -580], [128, -470]], 52, conc, concS, -1);
  forma(g, [[106, -480], [150, -486], [144, -464], [154, -450], [130, -446], [120, -456], [102, -450]]); pinta(g, concS, 5);
  g.lineCap = 'round'; for (const [a, b, c, d] of [[118, -460, 150, -400], [132, -458, 176, -420], [126, -456, 132, -380]]) { g.beginPath(); g.moveTo(a, b); g.quadraticCurveTo((a + c) / 2 + 10, (b + d) / 2, c, d); g.strokeStyle = L; g.lineWidth = 12; g.stroke(); g.strokeStyle = '#8a4a22'; g.lineWidth = 6; g.stroke(); }
  // cabeça grande
  const cab = []; for (let i = 0; i < 24; i++) { const a = i / 24 * 6.2832; cab.push([Math.cos(a) * (110 + 6 * Math.sin(i * 1.7)), -730 + Math.sin(a) * (112 + 5 * Math.cos(i * 2.3))]); }
  cel(g, cab, conc, concS, 18, 14); pontinhos(cab, 120, 7);
  racha([[60, -820], [40, -790], [56, -760], [36, -720]]);
  // rosto em tinta spray: olhos vermelhos e boca verde, com escorridos
  const spray = (fn, cor, w) => { g.save(); g.strokeStyle = cor; g.shadowColor = cor; g.shadowBlur = 10; g.lineCap = 'round'; for (let k = 0; k < 3; k++) { g.globalAlpha = 0.45 + k * 0.2; g.lineWidth = w * (1.4 - k * 0.3); fn(); } g.restore(); };
  for (const s of [-1, 1]) { spray(() => { g.beginPath(); g.arc(s * 40, -748, 22, 0, 6.2832); g.stroke(); }, '#b8231c', 10);
    g.fillStyle = '#9a1c16'; for (let i = 0; i < 3; i++) { const x = s * 40 - 14 + i * 14, h = 20 + hash(i + s) * 40; g.beginPath(); g.roundRect(x - 2.5, -730, 5, h, 3); g.fill(); elip(g, x, -730 + h, 4, 5); g.fill(); } }
  spray(() => { g.beginPath(); g.moveTo(-50, -680); g.quadraticCurveTo(0, -664, 54, -684); g.stroke(); }, '#3f7a2a', 9);
  g.fillStyle = '#356a22'; for (let i = 0; i < 4; i++) { const x = -40 + i * 28, h = 16 + hash(i * 7) * 30; g.beginPath(); g.roundRect(x - 2.5, -676, 5, h, 3); g.fill(); }
  spray(() => { g.beginPath(); g.moveTo(-84, -800); g.lineTo(-60, -790); g.moveTo(66, -800); g.lineTo(90, -808); }, '#3f7a2a', 6);
}

// ======================= 7. SMILER (Backrooms, CC BY-SA 3.0) =======================
function smiler(g, o) {
  const t = o.t || 0;
  // massa de escuridão fumegante
  for (let i = 0; i < 26; i++) { const a = i / 26 * 6.2832, rr = 260 + 60 * Math.sin(t * 1.3 + i * 2.1), x = Math.cos(a) * rr * 1.1, y = -420 + Math.sin(a) * rr * 0.9;
    g.fillStyle = i % 2 ? '#0b0b11' : '#111119'; elip(g, x, y, 120 + 30 * hash(i), 110 + 30 * hash(i + 4)); g.fill(); }
  g.fillStyle = '#050508'; elip(g, 0, -420, 330, 300); g.fill();
  g.strokeStyle = '#0b0b11'; g.lineCap = 'round'; for (let i = 0; i < 8; i++) { const a = i / 8 * 6.2832 + 0.3; g.lineWidth = 26 - i; traco(g, [[Math.cos(a) * 300, -420 + Math.sin(a) * 260], [Math.cos(a) * 420 + Math.sin(t * 2 + i) * 40, -420 + Math.sin(a) * 360, Math.cos(a + 0.4) * 520, -420 + Math.sin(a + 0.4) * 440 + Math.cos(t * 1.5 + i) * 30]]); g.stroke(); }
  const p = 0.85 + 0.15 * Math.sin(t * 2.5);
  // olhos sem pupila, inclinados
  g.save(); g.shadowColor = '#ffffff'; g.shadowBlur = 50 * p; g.fillStyle = '#f6f6f2';
  for (const s of [-1, 1]) { forma(g, [[s * 70, -540], [s * 140, -600, s * 230, -560], [s * 150, -520, s * 70, -540]]); g.fill(); g.fill(); }
  g.restore();
  // sorriso enorme: duas fileiras de dentes
  g.save(); g.shadowColor = '#ffffff'; g.shadowBlur = 40 * p;
  forma(g, [[-260, -420], [-120, -300, 120, -300, 260, -420], [140, -230, -140, -230, -260, -420]]); g.fillStyle = '#16060a'; g.fill(); g.shadowBlur = 0;
  g.save(); g.clip();
  g.beginPath(); for (let i = 0; i < 18; i++) { const a = i / 18, b = (i + 1) / 18, xa = -260 + 520 * a, xb = -260 + 520 * b, ya = -420 + Math.sin(a * 3.1416) * 120, yb = -420 + Math.sin(b * 3.1416) * 120, m = (xa + xb) / 2;
    g.moveTo(xa, ya - 30); g.lineTo(m, (ya + yb) / 2 + 44 - Math.abs(a - 0.5) * 40); g.lineTo(xb, yb - 30); } g.fillStyle = '#f4f2ea'; g.fill(); g.strokeStyle = '#8a8a86'; g.lineWidth = 3; g.stroke();
  g.beginPath(); for (let i = 0; i < 16; i++) { const a = i / 16, b = (i + 1) / 16, xa = -230 + 460 * a, xb = -230 + 460 * b, ya = -380 + Math.sin(a * 3.1416) * 160, yb = -380 + Math.sin(b * 3.1416) * 160, m = (xa + xb) / 2;
    g.moveTo(xa, ya + 30); g.lineTo(m, (ya + yb) / 2 - 40 + Math.abs(a - 0.5) * 30); g.lineTo(xb, yb + 30); } g.fillStyle = '#e8e6dc'; g.fill(); g.stroke();
  g.restore(); g.restore();
  // baba escorrendo
  g.fillStyle = 'rgba(230,230,220,.6)'; for (const x of [-80, 40]) { const k = (t * 0.4 + (x > 0 ? 0.5 : 0)) % 1; g.beginPath(); g.roundRect(x - 3, -260, 6, 40 + k * 80, 3); g.fill(); }
}

// ======================= 8. O COMPRIDO (original do canal) =======================
function comprido(g, o) {
  const t = o.t || 0, r = Math.sin(t * 1.2) * 8;
  const pele = '#9c968e', peleS = '#716b64', peleL = '#b8b2a9';
  sombraChao(g, 150);
  // pernas finíssimas e pés compridos
  for (const s of [-1, 1]) { tubo(g, [[s * 30, -720], [s * 50, -380], [s * 36, -40]], 30, s < 0 ? pele : peleS, peleS, s);
    elip(g, s * 50, -380, 22, 26); pinta(g, peleS, 5);
    for (let i = 0; i < 4; i++) tubo(g, [[s * 36, -34], [s * 36 + s * (30 + i * 4), -16 + i * 4], [s * 36 + s * (70 + i * 6), -2]], 8, pele, peleS); }
  g.save(); g.translate(0, r * 0.3);
  // trapos escuros na cintura
  for (let i = 0; i < 8; i++) { const x = -60 + i * 17, sw = Math.sin(t * 2 + i) * 10; forma(g, [[x - 10, -730], [x + 10, -730], [x + 8 + sw, -560 - hash(i) * 60], [x - 4 + sw, -540 - hash(i) * 60]]); pinta(g, i % 2 ? '#2b2628' : '#3a3336', 4); }
  g.beginPath(); g.roundRect(-70, -760, 140, 40, 12); pinta(g, '#2b2628', 5);
  // tronco esquelético, corcunda (inclinado para a frente)
  const tr = [[-56, -740], [-70, -1000, -110, -1220], [-40, -1290, 80, -1290, 130, -1220], [70, -1000, 56, -740]];
  cel(g, tr, pele, peleS, 14, 10);
  g.strokeStyle = peleS; g.lineWidth = 5; g.lineCap = 'round'; for (let i = 0; i < 6; i++) for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 8, -1180 + i * 40); g.quadraticCurveTo(s * 50, -1172 + i * 40, s * (66 - i * 3), -1140 + i * 40); g.stroke(); }
  g.beginPath(); g.moveTo(0, -1200); g.lineTo(0, -900); g.stroke();
  // braços longuíssimos com junta a mais, dedos de aranha
  const braco = (s) => { const sw = Math.sin(t * 1.4 + s) * 10; const P = [[s * 100, -1230], [s * 150, -1040], [s * 140 + sw, -820], [s * 150 + sw, -600]];
    tubo(g, P, 30, s < 0 ? pele : peleS, peleS, s); for (const p of P.slice(1, 3)) { elip(g, p[0], p[1], 20, 22); pinta(g, peleS, 5); }
    for (let i = 0; i < 5; i++) { const a = (i - 2) * 0.16; const [hx, hy] = P[3]; tubo(g, [[hx, hy], [hx + Math.sin(a) * 70 + s * 4, hy + 60], [hx + Math.sin(a) * 110 + s * 10, hy + 150 + (i === 2 ? 30 : 0)]], 9, pele, peleS);
      g.fillStyle = '#2a2624'; elip(g, hx + Math.sin(a) * 110 + s * 10, hy + 152 + (i === 2 ? 30 : 0), 5, 8); g.fill(); }
    elip(g, P[3][0], P[3][1], 22, 26); pinta(g, pele, 5); };
  braco(-1); braco(1);
  // pescoço comprido torto e cabeça alongada
  tubo(g, [[40, -1260], [60, -1320], [50, -1360]], 30, peleS);
  g.save(); g.translate(50, -1440); g.rotate(0.22);
  const cb = [[0, -100], [62, -100, 64, 20], [60, 80, 0, 110], [-60, 80, -64, 20], [-62, -100, 0, -100]];
  cel(g, cb, pele, peleS, 10, 8);
  for (let i = 0; i < 6; i++) { const x = -24 + i * 10, sd = x < 6 ? -1 : 1, sw = Math.sin(t * 1.5 + i) * 6; traco(g, [[x, -98], [x + sd * 50, -90, x + sd * 66 + sw, 30 + hash(i) * 60]]); g.strokeStyle = '#1c1a1c'; g.lineWidth = 5; g.lineCap = 'round'; g.stroke(); }
  // olhos ocos com pontinho branco
  for (const s of [-1, 1]) { elip(g, s * 26, -14, 18, 26); g.fillStyle = '#060506'; g.fill(); g.strokeStyle = L; g.lineWidth = 5; g.stroke();
    g.save(); g.shadowColor = '#fff'; g.shadowBlur = 14; elip(g, s * 26 + Math.sin(t * 0.5) * 3, -10, 4, 4); g.fillStyle = '#ffffff'; g.fill(); g.restore(); }
  // boca vertical
  forma(g, [[-8, 30], [0, 24], [8, 30], [10, 96], [0, 104], [-10, 96]]); pinta(g, '#140c0e', 5);
  g.fillStyle = '#e8e2d0'; for (let i = 0; i < 5; i++) { forma(g, [[-9, 38 + i * 12], [-2, 42 + i * 12], [-9, 46 + i * 12]]); g.fill(); forma(g, [[9, 40 + i * 12], [2, 44 + i * 12], [9, 48 + i * 12]]); g.fill(); }
  g.restore();
  g.restore();
}

// ======================= 9. KRAMPUS (folclore alpino) =======================
// o.lingua 0..1 (quanto a língua sai), o.ri 0..1 (boca aberta rindo/rugindo)
function krampus(g, o) {
  const t = o.t || 0, r = Math.sin(t * 2.2) * 6, lg = o.lingua ?? 1, ri = o.ri ?? 0.4;
  // pelo marrom-escuro com pontas cor de ferrugem (cor à mostra, sem ficar preto chapado)
  const pelo = '#3e2b26', peloS = '#24181a', peloL = '#6e4a3c', peloP = '#9a6440', pele = '#8a3a2a', peleS = '#5a2219', chif = '#e2d4b4', chifS = '#9c8a68';
  const lat = '#d4a23c', latS = '#8f6a22', vime = '#b08a50', vimeS = '#6e5028';
  const PEL = [peloS, peloL, peloP];
  sombraChao(g, 240);
  const franja = (x0, x1, y, alt, n, fase = 0) => { const p = []; for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n; p.push([x, y + (i % 2 ? alt * (0.7 + 0.5 * hash(i + fase)) : 0)]); } return p; };
  g.save(); g.translate(0, r);
  // cesto de vime nas costas: trama "por cima / por baixo" em xadrez de dois tons
  const ces = [[-300, -1130], [-60, -1170], [-20, -700], [-250, -660]];
  cel(g, ces, vime, vimeS, 14, 10);
  g.save(); forma(g, ces); g.clip();
  for (let i = 0; i < 9; i++) for (let j = 0; j < 8; j++) if ((i + j) % 2) { g.fillStyle = 'rgba(90,60,25,.35)'; g.fillRect(-300 + j * 36, -1150 + i * 56, 36, 56); }
  g.strokeStyle = vimeS; g.lineWidth = 6;
  for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(-320, -1140 + i * 56); g.quadraticCurveTo(-170, -1120 + i * 56, -20, -1170 + i * 56); g.stroke(); }
  for (let i = 0; i < 8; i++) { g.beginPath(); g.moveTo(-290 + i * 36, -1160); g.lineTo(-250 + i * 30, -650); g.stroke(); }
  g.restore(); degrade(g, ces, -60, -900, -300, -900, '30,15,5', 0.5);
  elip(g, -180, -1150, 124, 22, -0.15); pinta(g, '#140e10', 7);
  for (let i = 0; i < 4; i++) { g.strokeStyle = L; g.lineWidth = 12; g.lineCap = 'round'; const x1 = -260 + i * 26, y1 = -1250 - hash(i) * 50; g.beginPath(); g.moveTo(-230 + i * 30, -1150); g.lineTo(x1, y1); g.stroke(); g.strokeStyle = '#e4ddcb'; g.lineWidth = 6; g.stroke(); }
  g.restore();
  // pernas: canela fina de bode + coxa peluda e desgrenhada
  for (const s of [-1, 1]) {
    tubo(g, [[s * 70, -500], [s * 112, -330], [s * 58, -170], [s * 74, -46]], 70, s < 0 ? pelo : peloS, peloS, s);
    g.strokeStyle = peloL; g.lineWidth = 4; g.lineCap = 'round'; for (let i = 0; i < 6; i++) { const y = -240 + i * 32; g.beginPath(); g.moveTo(s * 60 - 14 + i * 2, y); g.lineTo(s * 62 - 6 + i * 2, y + 22); g.stroke(); }
    const cx = [[s * 26, -540], [s * 160, -540], [s * 170, -380], [s * 120, -250], [s * 30, -300]];
    const C = espeta(cx, 30, 34, 7 + s, (x, y) => y > -520, 0.6); cel(g, C, s < 0 ? pelo : peloS, peloS, 10 * s, 8, 6);
    pelagem(g, C, [s < 0 ? -175 : 20, -540, s < 0 ? -20 : 175, -240], 34, PEL, 11 + s, 46, 5);
  }
  forma(g, [[-118, -52], [-30, -52], [-24, 4], [-124, 4]]); pinta(g, '#1e1517', 6);
  reflexo(g, -108, -40, -84, -40, 6, 0.35);
  g.strokeStyle = '#4a3a3a'; g.lineWidth = 5; g.beginPath(); g.moveTo(-74, -48); g.lineTo(-74, 4); g.stroke();
  const pe = [[40, -60], [110, -64], [176, -22], [182, 4], [38, 4]];
  cel(g, pe, pele, peleS, 6, 4); luz(g, pe, 100, -50, 60, '255,190,150', 0.35);
  g.strokeStyle = peleS; g.lineWidth = 3; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(90 + i * 22, -50 + i * 6); g.lineTo(130 + i * 14, -26 + i * 4); g.stroke(); }   // tendões
  for (let i = 0; i < 4; i++) { elip(g, 150 + i * 9, -4 - i * 2, 9, 8); pinta(g, pele, 4); elip(g, 152 + i * 9, -8 - i * 2, 4, 3); g.fillStyle = '#d8c8a8'; g.fill(); }
  g.save(); g.translate(0, r);
  // saiote de pelo na cintura (borda desgrenhada)
  const sai = espeta([[-160, -590], [160, -600], [170, -470], [-170, -460]], 44, 30, 3, (x, y) => y > -560, 0.9);
  cel(g, sai, pelo, peloS, 12, 8); pelagem(g, sai, [-180, -600, 180, -420], 60, PEL, 5, 50, 5);
  // tronco curvado para a frente, borda de pelo
  const tr0 = [[-140, -560], [-170, -760, -230, -900], [-150, -1000, 150, -1010, 220, -910], [170, -760, 140, -560]];
  const tr = espeta(tr0, 26, 34, 9, (x, y) => y > -900 && y < -580);
  cel(g, tr, pelo, peloS, 26, 16);
  degrade(g, tr, -120, -900, 200, -620, '15,5,10', 0.45);
  pelagem(g, tr, [-240, -1000, 240, -560], 120, PEL, 2, 54, 5);
  luz(g, tr, -120, -880, 200, '255,200,160', 0.18);
  // juba de pelo nos ombros, bem desgrenhada
  const ju0 = [[-250, -900], [-180, -1010], [180, -1020], [260, -900], ...franja(250, -250, -860, 70, 16, 3)];
  const ju = espeta(ju0, 30, 36, 4, (x, y) => y > -990, 0.7);
  cel(g, ju, pelo, peloS, 14, 8);
  pelagem(g, ju, [-280, -1030, 280, -780], 110, PEL, 8, 50, 5);
  luz(g, ju, -150, -980, 170, '255,200,160', 0.2);
  // corrente atravessada no peito + cinto de sinos (metal com brilho)
  const elos = (x0, y0, x1, y1, n) => { for (let i = 0; i <= n; i++) { const k = i / n, x = x0 + (x1 - x0) * k, y = y0 + (y1 - y0) * k + Math.sin(k * 3.14) * 30, a = Math.atan2(y1 - y0, x1 - x0) + (i % 2 ? 1.57 : 0);
    elip(g, x, y, 20, 12, a); g.strokeStyle = L; g.lineWidth = 13; g.stroke(); g.strokeStyle = '#8a8a96'; g.lineWidth = 6; g.stroke();
    g.save(); g.translate(x, y); g.rotate(a); g.strokeStyle = 'rgba(235,240,255,.85)'; g.lineWidth = 2.5; g.beginPath(); g.ellipse(0, 0, 20, 12, 0, 3.6, 4.6); g.stroke(); g.restore(); } };
  elos(-190, -900, 150, -600, 13);
  elos(-150, -590, 150, -590, 12);
  for (const [x, k] of [[-110, 1], [-20, 1.25], [80, 1]]) {
    const sw = Math.sin(t * 5 + x) * 0.18; g.save(); g.translate(x, -580); g.rotate(sw); g.scale(k, k);
    const S = [[-30, 0], [30, 0], [44, 92], [-44, 92]];
    cel(g, S, lat, latS, 6, 4); degrade(g, S, -20, 0, 40, 60, '80,40,0', 0.45);
    g.fillStyle = '#9a7428'; g.fillRect(-40, 70, 80, 8);   // aro
    reflexo(g, -16, 10, -24, 74, 7, 0.75); reflexo(g, 18, 14, 22, 40, 3, 0.4);
    g.beginPath(); g.arc(0, -6, 10, Math.PI, 0); g.strokeStyle = L; g.lineWidth = 8; g.stroke(); g.strokeStyle = '#8a8a96'; g.lineWidth = 3; g.stroke();
    elip(g, 0, 98, 12, 10); pinta(g, '#3a2a14', 4); g.restore(); }
  // braço esquerdo com o feixe de varas
  tubo(g, [[-200, -880], [-260, -720], [-250, -520]], 74, pelo, peloS);
  for (let i = 0; i < 9; i++) { const y = -840 + i * 36; g.strokeStyle = i % 2 ? peloL : peloP; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.moveTo(-278 + (i % 3) * 8, y); g.quadraticCurveTo(-292, y + 16, -300 + (i % 2) * 6, y + 30); g.stroke(); }   // tufos soltos do braço
  for (let i = 0; i < 7; i++) { g.strokeStyle = L; g.lineWidth = 14; g.lineCap = 'round'; const a = -0.35 + i * 0.1; g.beginPath(); g.moveTo(-250, -440); g.lineTo(-250 + Math.sin(a) * 420, -440 - Math.cos(a) * 420); g.stroke(); g.strokeStyle = i % 2 ? '#e6dfcf' : '#cfc6b0'; g.lineWidth = 7; g.stroke();
    g.strokeStyle = '#2a2420'; g.lineWidth = 4; for (let j = 1; j < 4; j++) { const d = j * 100; g.beginPath(); g.moveTo(-256 + Math.sin(a) * d, -440 - Math.cos(a) * d); g.lineTo(-244 + Math.sin(a) * d, -440 - Math.cos(a) * d); g.stroke(); } }
  g.beginPath(); g.roundRect(-282, -530, 64, 40, 8); pinta(g, '#9a2a22', 5); costura(g, [[-276, -510], [-224, -510]], '#e8c06a', 3, [6, 6]);
  elip(g, -250, -470, 52, 46); pinta(g, pele, 6); luz(g, [[-302, -516], [-198, -516], [-198, -424], [-302, -424]], -266, -486, 40, '255,190,150', 0.4);
  g.strokeStyle = L; g.lineWidth = 5; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(-226, -500 + i * 24); g.quadraticCurveTo(-206, -490 + i * 24, -214, -474 + i * 24); g.stroke(); }
  // braço direito pendurado, comprido, segurando a ponta da corrente que arrasta
  tubo(g, [[200, -880], [282, -680], [270, -380]], 70, pelo, peloS, -1);
  for (let i = 0; i < 9; i++) { const y = -840 + i * 40; g.strokeStyle = i % 2 ? peloL : peloP; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.moveTo(296 + (i % 3) * 4, y); g.quadraticCurveTo(318, y + 16, 316 + (i % 2) * 6, y + 32); g.stroke(); }
  elos(272, -350, 360, 0, 9);
  mao(g, 270, -390, -0.15, 74, pele, peleS, '#efe6cc', 4, 0.55);
  // cabeça
  const hx = 30, hy = -1060;
  for (const s of [-1, 1]) {   // chifres de bode, com anéis em relevo e ponta clara
    const C = [[hx + s * 30, hy - 80], [hx + s * 10, hy - 280, hx + s * 150, hy - 420], [hx + s * 290, hy - 380], [hx + s * 200, hy - 360, hx + s * 120, hy - 260], [hx + s * 110, hy - 140, hx + s * 100, hy - 40]];
    cel(g, C, chif, chifS, 10 * s, 8);
    degrade(g, C, hx + s * 200, hy - 370, hx + s * 60, hy - 60, '70,45,20', 0.55);
    g.save(); forma(g, C); g.clip(); g.lineCap = 'round';
    for (let i = 0; i < 9; i++) { const k = i / 9, ax = hx + s * (20 + k * 120), ay = hy - 110 - k * 260, bx = hx + s * (100 + k * 110), by = hy - 90 - k * 230;
      g.strokeStyle = 'rgba(90,70,40,.8)'; g.lineWidth = 6; g.beginPath(); g.moveTo(ax, ay); g.quadraticCurveTo((ax + bx) / 2, (ay + by) / 2 - 16, bx, by); g.stroke();
      g.strokeStyle = 'rgba(255,250,235,.55)'; g.lineWidth = 3; g.beginPath(); g.moveTo(ax, ay - 8); g.quadraticCurveTo((ax + bx) / 2, (ay + by) / 2 - 24, bx, by - 8); g.stroke(); }
    g.restore();
    reflexo(g, hx + s * 150, hy - 400, hx + s * 230, hy - 392, 5, 0.6);
    const O = [[hx + s * 90, hy - 20], [hx + s * 210, hy + 10], [hx + s * 110, hy + 40]];
    cel(g, O, pelo, peloS, 4 * s, 4);
    elip(g, hx + s * 150, hy + 14, 34, 8, s * 0.2); g.fillStyle = pele; g.fill(); elip(g, hx + s * 150, hy + 15, 22, 4, s * 0.2); g.fillStyle = peleS; g.fill(); }
  // rosto: focinho de bode, pele avermelhada com relevo
  const ro = [[hx - 100, hy - 70], [hx - 110, hy + 40, hx - 70, hy + 130], [hx - 40, hy + 210, hx + 40, hy + 210, hx + 70, hy + 130], [hx + 110, hy + 40, hx + 100, hy - 70], [hx + 50, hy - 120, hx - 50, hy - 120, hx - 100, hy - 70]];
  cel(g, ro, pele, peleS, 14, 10);
  luz(g, ro, hx - 40, hy - 50, 120, '255,170,120', 0.35);
  degrade(g, ro, hx, hy + 60, hx, hy + 200, '40,5,5', 0.5);
  pelagem(g, ro, [hx - 110, hy - 120, hx + 110, hy - 70], 26, ['#6a2a1e', '#a85038'], 21, 30, 3);   // pelinho na testa
  g.strokeStyle = peleS; g.lineWidth = 4; g.lineCap = 'round';
  for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(hx - 26, hy + 24 + i * 12); g.quadraticCurveTo(hx, hy + 18 + i * 12, hx + 26, hy + 24 + i * 12); g.stroke(); }   // rugas do focinho
  for (const s of [-1, 1]) { g.beginPath(); g.moveTo(hx + s * 70, hy + 20); g.quadraticCurveTo(hx + s * 78, hy + 60, hx + s * 66, hy + 96); g.stroke(); }
  const bar = espeta([[hx - 70, hy + 150], [hx + 70, hy + 150], [hx + 50, hy + 290], [hx + 10, hy + 250], [hx - 10, hy + 300], [hx - 30, hy + 250], [hx - 56, hy + 280]], 16, 26, 13, (x, y) => y > hy + 170, 0.9);
  cel(g, bar, pelo, peloS, 6, 6); pelagem(g, bar, [hx - 80, hy + 150, hx + 80, hy + 320], 30, PEL, 17, 40, 4);
  // olhos (com sombra funda em volta) e sobrancelha óssea
  for (const s of [-1, 1]) { elip(g, hx + s * 44, hy - 18, 36, 26, s * 0.25); g.fillStyle = 'rgba(40,5,5,.55)'; g.fill();
    olhoBrilho(g, hx + s * 44, hy - 20, 22, 15, '#ff5a1a', t, s * 0.25, 'fenda');
    const B = [[hx + s * 8, hy - 30], [hx + s * 50, hy - 70], [hx + s * 92, hy - 62], [hx + s * 82, hy - 40]]; forma(g, B); pinta(g, peleS, 4);
    reflexo(g, hx + s * 40, hy - 58, hx + s * 70, hy - 62, 3, 0.35); }
  for (const s of [-1, 1]) { elip(g, hx + s * 16, hy + 66, 8, 12, s * 0.3); g.fillStyle = '#2a0e0a'; g.fill(); }
  reflexo(g, hx - 6, hy + 50, hx + 8, hy + 48, 5, 0.45);
  // boca: sorriso largo com presas; abre com o.ri
  const ab = 24 + ri * 60, my = hy + 120;
  const B = [[hx - 84, my - 20], [hx + 84, my - 20], [hx + 60, my + ab], [hx - 60, my + ab]];
  forma(g, B); pinta(g, '#1a0606', 6); luz(g, B, hx, my + ab, 60, '160,30,40', 0.6);
  dentes(g, hx - 80, my - 18, hx + 80, my - 18, 9, 30, 1);
  dentes(g, hx - 58, my + ab - 2, hx + 58, my + ab - 2, 7, 24, -1);
  if (lg > 0) { const comp = 60 + lg * 340, sw = Math.sin(t * 3.2) * 40 * lg;
    fita(g, [[hx, my + 10], [hx + sw * 0.3, my + comp * 0.35], [hx - sw * 0.6, my + comp * 0.7], [hx + sw, my + comp]], 28, '#e0405a', '#9e2034', 6);
    g.strokeStyle = '#9e2034'; g.lineWidth = 4; g.beginPath(); g.moveTo(hx, my + 20); g.lineTo(hx + sw * 0.2, my + comp * 0.5); g.stroke();
    reflexo(g, hx - 10 + sw * 0.2, my + comp * 0.3, hx - 14 + sw * 0.1, my + comp * 0.5, 4, 0.55); }
  g.restore();
}

// ======================= 10. TOMTE / NISSE (folclore escandinavo) =======================
// Pequeno (altura ≈ 560 com k = 1; em cena, usar k ≈ 0,35–0,45 ao lado de uma pessoa). o.raiva 0..1 acende os olhos sob o gorro.
function tomte(g, o) {
  const t = o.t || 0, r = Math.sin(t * 2.6) * 4, raiva = o.raiva ?? 0;
  const la = '#8d8a86', laS = '#64615e', barba = '#f4f1e8', barbaS = '#c6c1b4', gor = '#cf3530', gorS = '#8a1d1a', bota = '#6a4428', botaS = '#3e2818', pele = '#eab79a', peleS = '#c98e72';
  sombraChao(g, 150);
  // botas de couro de bico virado, com costura e brilho
  for (const s of [-1, 1]) { const B = [[s * 22, -70], [s * 92, -70], [s * 104, -16], [s * 150, -36], [s * 148, 4], [s * 18, 4]];
    cel(g, B, bota, botaS, 6 * s, 4); g.fillStyle = '#2a1a10'; g.fillRect(s > 0 ? 18 : -150, -6, 132, 10);
    costura(g, [[s * 30, -56], [s * 88, -56]], '#c8a070', 3, [7, 6]); reflexo(g, s * 40, -62, s * 70, -62, 5, 0.35); }
  g.save(); g.translate(0, r);
  // túnica de lã em sino, com textura de tricô e barra nórdica vermelha
  const tu = [[-110, -360], [-150, -200, -170, -70], [0, -50], [170, -70], [150, -200, 110, -360]];
  cel(g, tu, la, laS, 14, 10);
  trico(g, tu, [-180, -370, 180, -50], 'rgba(60,55,50,.35)', 20, 2.5);
  faixaNordica(g, tu, -180, 180, -112, 44, '#a82a26', '#efe6d2', '#2a3a5a');
  // remendo costurado
  const rem = [[70, -270], [124, -276], [128, -214], [74, -210]]; cel(g, rem, '#6a7a8a', '#4a5868', 4, 4, 5); costura(g, [[78, -262], [118, -266], [120, -222], [80, -218], [78, -262]], '#e8dcc0', 2.5, [6, 5]);
  degrade(g, tu, -60, -300, 160, -60, '20,15,20', 0.35);
  g.beginPath(); g.roundRect(-150, -170, 300, 34, 8); pinta(g, '#4e3420', 5); costura(g, [[-140, -153], [140, -153]], '#b8905a', 2.5, [8, 6]);
  g.beginPath(); g.roundRect(-22, -176, 44, 46, 6); pinta(g, '#d6a640', 5); g.beginPath(); g.roundRect(-10, -164, 20, 22, 4); g.fillStyle = '#4e3420'; g.fill(); reflexo(g, -14, -170, -14, -140, 4, 0.7);
  // bracinhos com punho canelado e luvas de lã com pontinhos
  for (const s of [-1, 1]) { tubo(g, [[s * 110, -330], [s * 168, -250], [s * 176, -170]], 50, '#7c7975', '#585550', s);
    g.save(); g.translate(s * 175, -190); g.rotate(-s * 0.1); g.beginPath(); g.roundRect(-30, -12, 60, 24, 8); pinta(g, '#efe6d2', 4); g.strokeStyle = '#c6bca4'; g.lineWidth = 3; for (let i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(i * 10, -8); g.lineTo(i * 10, 8); g.stroke(); } g.restore();
    elip(g, s * 168, -158, 30, 26); pinta(g, gorS, 5); g.fillStyle = '#efe6d2'; for (const [dx, dy] of [[-10, -8], [8, -10], [0, 4], [-12, 10], [12, 8]]) { elip(g, s * 168 + dx, -158 + dy, 3, 3); g.fill(); } }
  // barba enorme, ondulada, com mechas em dois tons
  const ba0 = [[-100, -400], [-150, -300, -120, -170], [-80, -120], [-50, -150], [-20, -100], [10, -140], [40, -96], [70, -136], [110, -110], [150, -230, 100, -400]];
  const ba = ba0;
  cel(g, ba, barba, barbaS, 10, 8);
  g.save(); forma(g, ba); g.clip(); g.lineCap = 'round';
  for (let i = 0; i < 16; i++) { const x = -110 + i * 14 + hash(i) * 6, w = Math.sin(i * 1.3) * 12;
    g.strokeStyle = i % 2 ? barbaS : '#dcd6c8'; g.lineWidth = i % 2 ? 4 : 3; g.beginPath(); g.moveTo(x, -370); g.bezierCurveTo(x + w, -310, x - w, -230, x + w * 0.5, -120); g.stroke();
    g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 2; g.beginPath(); g.moveTo(x + 5, -350); g.quadraticCurveTo(x + 5 + w, -300, x + 3, -260); g.stroke(); }
  g.restore(); degrade(g, ba, 0, -380, 40, -110, '120,110,100', 0.35);
  for (const s of [-1, 1]) { const Bi = [[0, -392], [s * 60, -404], [s * 104, -370], [s * 70, -360], [s * 30, -370]]; cel(g, Bi, barba, barbaS, 4 * s, 4);
    g.strokeStyle = barbaS; g.lineWidth = 2.5; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(s * (20 + i * 22), -392 + i * 4); g.quadraticCurveTo(s * (40 + i * 22), -384, s * (56 + i * 18), -372 + i * 2); g.stroke(); } }
  for (const s of [-1, 1]) { elip(g, s * 62, -424, 26, 18); g.fillStyle = '#e78a7a'; g.fill(); }
  // gorro vermelho comprido, de tricô, com dobras
  const go = [[-140, -440], [-150, -560, -60, -660], [40, -740, 150, -720], [210, -700, 220, -620], [190, -640, 140, -660], [80, -600, 120, -470], [134, -440]];
  cel(g, go, gor, gorS, 16, 10);
  trico(g, go, [-160, -750, 230, -440], 'rgba(110,15,15,.45)', 18, 2.5);
  g.save(); forma(g, go); g.clip(); g.strokeStyle = 'rgba(90,10,10,.7)'; g.lineWidth = 6; g.lineCap = 'round';
  for (const [a, b, c, d] of [[-90, -470, -40, -600], [-20, -480, 10, -640], [60, -500, 70, -660]]) { g.beginPath(); g.moveTo(a, b); g.quadraticCurveTo(a + 30, (b + d) / 2, c, d); g.stroke(); }
  g.restore();
  luz(g, go, -60, -620, 140, '255,190,170', 0.3); degrade(g, go, 40, -620, 160, -480, '60,0,0', 0.4);
  const dob = [[-150, -474], [140, -474], [140, -430], [-150, -430]];
  g.beginPath(); g.roundRect(-150, -474, 290, 44, 20); pinta(g, '#b42c28', 6);
  g.save(); g.beginPath(); g.roundRect(-150, -474, 290, 44, 20); g.clip(); g.strokeStyle = 'rgba(90,10,10,.6)'; g.lineWidth = 4; for (let x = -140; x < 140; x += 16) { g.beginPath(); g.moveTo(x, -470); g.lineTo(x, -434); g.stroke(); } g.restore();
  luz(g, dob, -80, -470, 90, '255,200,180', 0.3);
  elip(g, 218, -612, 24, 24); pinta(g, '#f2ebde', 5); g.strokeStyle = '#cfc6b4'; g.lineWidth = 3; for (let i = 0; i < 6; i++) { const a = i * 1.05; g.beginPath(); g.moveTo(218 + Math.cos(a) * 6, -612 + Math.sin(a) * 6); g.lineTo(218 + Math.cos(a) * 18, -612 + Math.sin(a) * 18); g.stroke(); }
  // sobrancelhas peludas e olhos na sombra da aba (brilham com raiva)
  for (const s of [-1, 1]) { cel(g, [[s * 18, -432], [s * 70, -446], [s * 108, -424], [s * 64, -420]], barba, barbaS, 3 * s, 3, 5);
    g.strokeStyle = barbaS; g.lineWidth = 2; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(s * (34 + i * 20), -438 + i * 2); g.lineTo(s * (46 + i * 20), -430 + i * 2); g.stroke(); }
    if (raiva > 0.05) { g.save(); g.globalAlpha = Math.min(1, raiva); olhoBrilho(g, s * 50, -414, 13, 7, '#ffd23a', t, 0, 'ponto'); g.restore(); }
    else { g.fillStyle = '#16111a'; elip(g, s * 50, -414, 10, 4); g.fill(); } }
  // nariz de batata com volume
  const na = [[-40, -400], [-40, -440, 40, -440, 40, -400], [40, -360, -40, -360, -40, -400]];
  elip(g, 0, -400, 40, 34); pinta(g, pele, 6); luz(g, na, -14, -414, 40, '255,235,220', 0.6); degrade(g, na, 0, -400, 20, -366, '160,70,60', 0.45);
  elip(g, -12, -414, 10, 7); g.fillStyle = 'rgba(255,255,255,.7)'; g.fill();
  g.restore();
}

export const MONSTROS = [
  { id: 'curupira', nome: 'Curupira', origem: 'Folclore brasileiro', quadro: [30, -560, 520], fundo: ['#2f6a3a', '#08180c'], desenha: curupira },
  { id: 'cuca', nome: 'Cuca', origem: 'Folclore brasileiro', quadro: [170, -690, 660], fundo: ['#5a3a6a', '#140a18'], desenha: cuca },
  { id: 'kuchisake', nome: 'Kuchisake-onna', origem: 'Lenda urbana japonesa', quadro: [0, -820, 470], fundo: ['#6a5a74', '#120e16'], desenha: kuchisake },
  { id: 'banshee', nome: 'Banshee', origem: 'Folclore irlandês', quadro: [-20, -830, 600], fundo: ['#3f6a74', '#08141a'], desenha: banshee },
  { id: 'minotauro', nome: 'Minotauro', origem: 'Mitologia grega', quadro: [0, -930, 780], fundo: ['#7a4a2a', '#1a0c06'], desenha: minotauro },
  { id: 'scp173', nome: 'SCP-173', origem: 'Fundação SCP (CC BY-SA 3.0)', quadro: [0, -610, 620], fundo: ['#5a5e5a', '#101210'], desenha: scp173 },
  { id: 'smiler', nome: 'Smiler', origem: 'Backrooms (CC BY-SA 3.0)', quadro: [0, -420, 720], fundo: ['#3a3a20', '#060604'], desenha: smiler },
  { id: 'comprido', nome: 'O Comprido', origem: 'Original do canal', quadro: [50, -1270, 560], fundo: ['#4a4a5a', '#0a0a10'], desenha: comprido },
  { id: 'krampus', nome: 'Krampus', origem: 'Folclore alpino', quadro: [0, -760, 1000], fundo: ['#6a2a22', '#140606'], desenha: krampus },
  { id: 'tomte', nome: 'Tomte', origem: 'Folclore escandinavo', quadro: [20, -380, 520], fundo: ['#2a4a6a', '#060c14'], desenha: tomte },
];
// adaptador para a roleta: desenha o monstro enquadrado numa caixa w×h centrada em (0,0)
export function emTV(m) {
  const f = (g, w, h, t) => { const [cx, cy, alt] = m.quadro, k = h / alt; g.save(); g.scale(k, k); g.translate(-cx, -cy); m.desenha(g, { t }); g.restore(); };
  f.fundo = m.fundo; return f;
}
