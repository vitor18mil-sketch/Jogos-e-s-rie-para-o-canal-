// Cenários do Meio-dia 02 (El Silbón): os Llanos à noite. Estilo "palco de frente" (contorno grosso, texturas, luz em pontos).
// Paleta própria: verde-oliva escuro + laranja das lâmpadas, céu enorme azul-petróleo com estrelas. Desenho 100% nosso.
import { L, hash, ret, poli, circ, linha, brilho, texto, noite } from './palco.js';
const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lin = (t, a, b) => cl((t - a) / (b - a));

// ---------- céu, estrelas, horizonte ----------
export function ceu(g, T, hz, o = {}) {
  const c = g.createLinearGradient(0, 0, 0, hz); c.addColorStop(0, '#061019'); c.addColorStop(0.6, '#0f2a34'); c.addColorStop(1, '#1d4448'); g.fillStyle = c; g.fillRect(-200, -200, 1480, hz + 204);
  for (let i = 0; i < 170; i++) { const x = hash(i * 1.7) * 1080, y = hash(i * 2.9) * hz * 0.92, r = 1 + hash(i * 5) * 2.6, tw = 0.45 + 0.55 * Math.abs(Math.sin(T * (0.6 + hash(i) * 2) + i));
    g.fillStyle = `rgba(235,245,255,${0.25 + 0.6 * tw * (1 - y / hz * 0.6)})`; g.beginPath(); g.arc(x, y, r, 0, 6.3); g.fill(); }
  // via láctea suave
  g.save(); g.globalCompositeOperation = 'lighter'; g.translate(540, hz * 0.35); g.rotate(-0.5); const v = g.createLinearGradient(0, -90, 0, 90); v.addColorStop(0, 'rgba(120,180,190,0)'); v.addColorStop(0.5, 'rgba(120,180,190,.10)'); v.addColorStop(1, 'rgba(120,180,190,0)'); g.fillStyle = v; g.fillRect(-900, -90, 1800, 180); g.restore();
  if (o.lua !== false) { const [lx, ly] = o.lua || [860, 230], r = o.luaR || 62, k = r / 62; brilho(g, lx, ly, 260 * k, '200,230,220', 0.22);
    if (o.luaR) { g.strokeStyle = 'rgba(220,235,220,.12)'; g.lineWidth = 30; g.beginPath(); g.arc(lx, ly, r * 1.75, 0, 6.3); g.stroke(); }
    circ(g, lx, ly, r, '#efe8c8', 6); circ(g, lx - 18 * k, ly - 10 * k, 12 * k, 'rgba(170,190,170,.6)', 0); circ(g, lx + 20 * k, ly + 18 * k, 8 * k, 'rgba(170,190,170,.6)', 0); circ(g, lx + 4 * k, ly - 30 * k, 6 * k, 'rgba(170,190,170,.5)', 0);
    if (o.nuvens) for (let i = 0; i < 3; i++) { const w = 420 + hash(i * 4) * 200, x0 = ((T * 12 + i * 560 + hash(i) * 200) % 1900) - 500, y = ly + 90 + i * 85 + hash(i * 9) * 30, np = 7;
      const puf = []; for (let j = 0; j < np; j++) { const u = j / (np - 1); puf.push([x0 + u * w, y - Math.sin(u * Math.PI) * (26 + hash(i * 7 + j) * 22), 30 + Math.sin(u * Math.PI) * (26 + hash(i + j * 3) * 20)]); }
      g.fillStyle = 'rgba(14,34,42,.8)'; g.beginPath(); for (const [px, py, r] of puf) { g.moveTo(px + r, py); g.arc(px, py, r, 0, 6.3); } g.rect(x0, y - 4, w, 30); g.fill();
      g.strokeStyle = 'rgba(200,230,215,.35)'; g.lineWidth = 4; for (const [px, py, r] of puf) { g.beginPath(); g.arc(px, py, r, Math.PI * 1.2, Math.PI * 1.8); g.stroke(); } } }
}
// ---------- vida da planície (pesquisa de design 20/12) ----------
function morichalLonge(g, hz, T, cor = '#1f3a37') {   // palmeiras pequenas e claras de atmosfera, sem contorno
  g.fillStyle = cor; g.strokeStyle = cor; g.lineCap = 'round';
  for (let i = 0; i < 13; i++) { const x = (i < 7 ? 380 : 40) + i * 62 + hash(i * 3.3) * 40, h = 60 + hash(i * 1.9) * 60, sw = Math.sin(T * 0.8 + i) * 2;
    g.lineWidth = 5; g.beginPath(); g.moveTo(x, hz + 4); g.lineTo(x + sw, hz - h); g.stroke();
    for (let j = 0; j < 9; j++) { const a = -Math.PI + j * (Math.PI / 8); g.save(); g.translate(x + sw, hz - h); g.rotate(a); g.beginPath(); g.ellipse(18, 0, 20, 4, 0.15, 0, 6.3); g.fill(); g.restore(); } }
}
function nevoa(g, hz, T, k = 1) {   // faixa luminosa no horizonte + bancos de névoa andando
  const n = g.createLinearGradient(0, hz - 260, 0, hz + 140); n.addColorStop(0, 'rgba(90,150,140,0)'); n.addColorStop(0.65, `rgba(90,150,140,${0.38 * k})`); n.addColorStop(1, 'rgba(90,150,140,0)'); g.fillStyle = n; g.fillRect(-10, hz - 260, 1100, 400);
  for (let i = 0; i < 5; i++) { const x = ((T * 8 + i * 300) % 1700) - 300, a = (0.10 + 0.03 * Math.sin(T * 0.5 + i)) * k;
    g.fillStyle = `rgba(140,190,180,${a})`; g.beginPath(); g.ellipse(x, hz - 10 + (i % 3) * 22, 350, 30, 0, 0, 6.3); g.fill(); }
}
function garca(g, x, y, s, T, i) {   // garça-branca voando
  const b = Math.sin(T * 5 + i) * 0.6; g.save(); g.translate(x, y); g.scale(s, s);
  g.strokeStyle = '#0a0f0c'; g.lineWidth = 3; g.fillStyle = '#e6ede4';
  for (const d of [-1, 1]) { const ty = -d * (14 + 22 * b * d); g.beginPath(); g.moveTo(-8, 0); g.quadraticCurveTo(-14, ty * 0.6, -6, ty * 1.6); g.quadraticCurveTo(4, ty * 0.8, 8, 0); g.closePath(); g.fill(); g.stroke(); }
  g.beginPath(); g.ellipse(0, 0, 18, 6, 0, 0, 6.3); g.fill(); g.stroke();
  g.beginPath(); g.moveTo(16, -2); g.bezierCurveTo(24, -10, 20, -12, 28, -14); g.stroke(); g.strokeStyle = '#d8a83a'; g.beginPath(); g.moveTo(28, -14); g.lineTo(38, -12); g.stroke();
  g.strokeStyle = '#0a0f0c'; g.beginPath(); g.moveTo(-16, 0); g.lineTo(-32, 3); g.stroke(); g.restore();
}
function garcas(g, T, topo) { for (let i = 0; i < 4; i++) { const x = ((T * 40 + i * 110) % 1600) - 250; garca(g, x, topo - x * 0.1 + i * 34 + (i % 2) * 22, 1.7, T, i); } }
function estero(g, hz, T, lx) {   // lagoa rasa refletindo a lua
  const y0 = hz + 30; g.fillStyle = '#1c3a40'; g.strokeStyle = L; g.lineWidth = 4; g.beginPath(); g.moveTo(380, y0 + 20);
  for (let x = 380; x <= 1100; x += 60) g.lineTo(x, y0 + 8 * Math.sin(x * 0.03)); g.lineTo(1100, y0 + 70); for (let x = 1100; x >= 380; x -= 60) g.lineTo(x, y0 + 66 + 6 * Math.sin(x * 0.05)); g.closePath(); g.fill(); g.stroke();
  for (let i = 0; i < 7; i++) { const w = 40 + 20 * Math.sin(T * 2 + i), y = y0 + 12 + i * 8; g.fillStyle = `rgba(239,232,200,${0.8 - i * 0.05})`; g.fillRect(lx - w / 2 + Math.sin(T * 3 + i) * 4, y, w, 3); }
  g.strokeStyle = '#0b140e'; g.lineWidth = 4; for (let i = 0; i < 9; i++) { const x = 400 + hash(i * 6.1) * 680, h = 30 + hash(i) * 30, sw = Math.sin(T * 1.4 + i) * 4; g.beginPath(); g.moveTo(x, y0 + 50); g.quadraticCurveTo(x, y0 + 20, x + sw, y0 + 50 - h); g.stroke(); }
}
function gado(g, hz, T, olhando) {   // zebus pastando no horizonte (ou parados, olhando)
  g.fillStyle = '#0f1c18';
  for (let i = 0; i < 4; i++) { const x = 120 + i * 95 + hash(i * 2) * 50, cab = olhando ? -10 : Math.sin(T * 0.7 + i) * 4 + 8;
    g.beginPath(); g.ellipse(x, hz - 18, 30, 13, 0, 0, 6.3); g.fill(); g.beginPath(); g.ellipse(x - 12, hz - 32, 9, 8, 0, 0, 6.3); g.fill();
    g.fillRect(x - 24, hz - 10, 5, 14); g.fillRect(x + 18, hz - 10, 5, 14); g.beginPath(); g.ellipse(x - 36, hz - 18 + cab, 9, 6, 0.4, 0, 6.3); g.fill(); g.fillRect(x - 36, hz - 24 + cab * 0.5, 12, 10); }
}
function caveira(g, x, y) {   // crânio de boi espetado no mourão
  g.save(); g.translate(x, y); g.strokeStyle = L; g.lineWidth = 4;
  for (const d of [-1, 1]) { g.fillStyle = '#d9d2bc'; g.beginPath(); g.moveTo(16 * d, -12); g.quadraticCurveTo(50 * d, -14, 54 * d, -40); g.quadraticCurveTo(44 * d, -20, 14 * d, -2); g.closePath(); g.fill(); g.stroke(); }
  poli(g, [[-20, -16], [20, -16], [14, 20], [8, 40], [-8, 40], [-14, 20]], '#d9d2bc', 4);
  circ(g, -9, 2, 6, '#0a0a0a', 0); circ(g, 9, 2, 6, '#0a0a0a', 0); linha(g, [[-3, 30], [-3, 36]], '#0a0a0a', 3); linha(g, [[3, 30], [3, 36]], '#0a0a0a', 3); g.restore();
}
// palmeira de moriche (tronco reto, leque de folhas em estrela)
export function moriche(g, x, yb, h, T, s = 1, cor = '#16261e', corL = '#22382a') {
  const sw = Math.sin(T * 0.9 + x) * 6 * s;
  g.lineCap = 'round'; g.strokeStyle = L; g.lineWidth = 26 * s + 10; g.beginPath(); g.moveTo(x, yb); g.quadraticCurveTo(x + 10 * s, yb - h * 0.5, x + sw, yb - h); g.stroke(); g.strokeStyle = cor; g.lineWidth = 26 * s; g.stroke();
  for (let i = 0; i < 6; i++) { g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 3; const yy = yb - h * (0.15 + i * 0.13); g.beginPath(); g.moveTo(x - 12 * s, yy); g.lineTo(x + 12 * s, yy - 4); g.stroke(); }
  const cx = x + sw, cy = yb - h;
  for (let i = 0; i < 13; i++) { const a = -Math.PI + i * (Math.PI / 12) + Math.sin(T * 1.2 + i) * 0.04, len = (130 + hash(i + x) * 50) * s;
    g.save(); g.translate(cx, cy); g.rotate(a); g.beginPath(); g.moveTo(0, -6 * s); g.quadraticCurveTo(len * 0.5, -22 * s, len, 6 * s * (a > -1.57 ? 1 : -1) + 20 * s); g.quadraticCurveTo(len * 0.5, 14 * s, 0, 6 * s); g.closePath();
    g.fillStyle = i % 2 ? cor : corL; g.fill(); g.strokeStyle = L; g.lineWidth = 4; g.stroke(); g.restore(); }
  // folhas secas pendendo
  for (let i = 0; i < 5; i++) { const a = 0.4 + i * 0.6; g.save(); g.translate(cx, cy + 10 * s); g.rotate(a + 1.2); poli(g, [[0, 0], [90 * s, -8 * s], [110 * s, 10 * s], [0, 10 * s]], '#3a3020', 3); g.restore(); }
  circ(g, cx, cy, 16 * s, '#3a2a1a', 4);
}
function tufos(g, y0, y1, T, n, cor, seed = 1) {   // capim balançando
  for (let i = 0; i < n; i++) { const x = hash(i * 3.1 + seed) * 1100 - 10, y = y0 + hash(i * 7.7 + seed) * (y1 - y0), h = 20 + hash(i * 1.3 + seed) * 50 * (0.5 + (y - y0) / (y1 - y0 + 1)), sw = Math.sin(T * 1.6 + i * 0.7) * 6;
    g.strokeStyle = cor; g.lineWidth = 3 + (y - y0) / (y1 - y0 + 1) * 3; g.lineCap = 'round';
    for (const d of [-8, 0, 8]) { g.beginPath(); g.moveTo(x + d, y); g.quadraticCurveTo(x + d * 1.5, y - h * 0.6, x + d * 2.2 + sw, y - h); g.stroke(); } }
}
function vagalumes(g, T, area, n = 18, seed = 3) {
  for (let i = 0; i < n; i++) { const k = (T * 0.07 + hash(i + seed)) % 1, x = area[0] + (hash(i * 2 + seed) * (area[2] - area[0]) + Math.sin(T * 0.8 + i) * 40), y = area[1] + hash(i * 5 + seed) * (area[3] - area[1]) + Math.cos(T * 0.6 + i) * 30, a = Math.max(0, Math.sin(T * 2 + i * 1.7));
    if (a > 0.05) { brilho(g, x, y, 30, '210,255,140', 0.45 * a); g.fillStyle = `rgba(235,255,170,${a})`; g.beginPath(); g.arc(x, y, 3.5, 0, 6.3); g.fill(); } }
}
function cerca(g, x0, x1, y, T) {   // cerca de arame com mourões tortos
  for (let x = x0; x < x1; x += 140) { const h = 120 + hash(x) * 20, inc = (hash(x * 3) - 0.5) * 0.12; g.save(); g.translate(x, y); g.rotate(inc); ret(g, -10, -h, 20, h, '#3a2c1e', 4); g.restore(); }
  for (const dy of [-95, -60, -25]) { g.strokeStyle = 'rgba(160,170,160,.5)'; g.lineWidth = 2; g.beginPath(); g.moveTo(x0, y + dy); for (let x = x0; x <= x1; x += 140) g.quadraticCurveTo(x + 70, y + dy + 8, x + 140, y + dy); g.stroke(); }
}

// ===================== A) A CASA DO VELHO (fachada de frente, varanda, rede, gerador) =====================
export const CHAO_A = 1520;
// o.luz 0..1 (lâmpada ligada pelo gerador); o.rede(g) desenha o velho na rede; o.atores(g); o.frente(g); o.gerador {queda 0..1}
export function casa(g, T, o = {}) {
  const Y = CHAO_A, luz = o.luz ?? 1, hz = 1180;
  ceu(g, T, hz, { lua: [900, 200] });
  // horizonte: capinzal escuro, palmeiras ao longe
  g.fillStyle = '#1a2a1e'; g.fillRect(-10, hz, 1100, Y - hz);
  morichalLonge(g, hz + 20, T); nevoa(g, hz + 20, T, 0.8);
  for (const [x, h, s] of [[60, 360, 0.7], [180, 300, 0.55], [990, 420, 0.8], [880, 260, 0.5]]) moriche(g, x, hz + 30, h, T, s, '#0f1c16', '#16261c');
  // casa de pau a pique com telhado de zinco
  const X0 = 110, X1 = 980, TOPO = 780;
  ret(g, X0, TOPO, X1 - X0, Y - TOPO, '#b4844e', 7);
  g.save(); g.beginPath(); g.rect(X0, TOPO, X1 - X0, Y - TOPO); g.clip();
  g.fillStyle = 'rgba(0,0,0,.08)'; for (let i = 0; i < 40; i++) { const x = X0 + hash(i) * (X1 - X0), y = TOPO + hash(i * 3) * (Y - TOPO); g.beginPath(); g.ellipse(x, y, 30 + hash(i * 5) * 40, 14, hash(i) * 3, 0, 6.3); g.fill(); }
  // reboco caído mostrando a taipa (varas cruzadas)
  for (const [px, py, pw, ph] of [[180, 1180, 150, 120], [610, 850, 120, 90], [840, 1260, 110, 110]]) { poli(g, [[px, py + 20], [px + 30, py], [px + pw, py + 10], [px + pw - 10, py + ph], [px + 10, py + ph - 10]], '#6a4a2a', 4);
    g.save(); g.beginPath(); g.rect(px, py, pw, ph); g.clip(); for (let i = -2; i < 8; i++) { linha(g, [[px + i * 26, py], [px + i * 26 + 40, py + ph]], '#3a2614', 6); linha(g, [[px, py + i * 22], [px + pw, py + i * 22 + 6]], '#4a3018', 5); } g.restore(); }
  g.restore();
  // janela com venezianas azuis e porta
  ret(g, 170, 900, 230, 230, '#20343a', 6); for (const s of [0, 1]) { ret(g, 170 + s * 115, 900, 115, 230, '#2a6a8a', 6); for (let i = 0; i < 8; i++) linha(g, [[176 + s * 115, 920 + i * 26], [279 + s * 115, 920 + i * 26]], '#1d4a60', 4); }
  ret(g, 700, 940, 170, Y - 940, '#5a3a22', 7); for (let i = 0; i < 4; i++) linha(g, [[700 + i * 42, 944], [700 + i * 42, Y - 4]], 'rgba(0,0,0,.3)', 4); circ(g, 850, 1240, 9, '#c9a24a', 3);
  // telhado de zinco ondulado, enferrujado
  poli(g, [[40, 800], [1050, 800], [990, 640], [100, 640]], '#7c8a90', 7);
  g.save(); g.beginPath(); g.moveTo(40, 800); g.lineTo(1050, 800); g.lineTo(990, 640); g.lineTo(100, 640); g.closePath(); g.clip();
  for (let x = 40; x < 1060; x += 30) { g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(x, 630, 12, 180); g.fillStyle = 'rgba(255,255,255,.08)'; g.fillRect(x + 14, 630, 6, 180); }
  for (const [rx, rw] of [[200, 140], [560, 90], [820, 160]]) { const gr = g.createLinearGradient(0, 640, 0, 800); gr.addColorStop(0, 'rgba(150,70,30,.0)'); gr.addColorStop(1, 'rgba(150,70,30,.65)'); g.fillStyle = gr; g.fillRect(rx, 640, rw, 170); }
  g.restore(); poli(g, [[40, 800], [1050, 800], [990, 640], [100, 640]], null, 7);
  // varanda: esteios de madeira, fio com a lâmpada
  for (const x of [120, 960]) { ret(g, x - 16, 800, 32, Y - 800, '#6a4a2a', 6); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(x + 4, 804, 10, Y - 808); }
  linha(g, [[560, 800], [560, 880]], L, 4);
  const acesa = luz * (o.pisca ? (hash(Math.floor(T * 14)) > 0.3 ? 1 : 0.3) : 1);
  circ(g, 560, 900, 22, acesa > 0.3 ? '#fff2c0' : '#5a5040', 5); ret(g, 548, 872, 24, 14, '#8a8a80', 4);
  // cabaças (taparas) penduradas e laço enrolado no esteio
  for (const [x, l] of [[250, 60], [300, 90]]) { linha(g, [[x, 800], [x, 800 + l]], L, 3); circ(g, x, 800 + l + 20, 20, '#8a6a3a', 4); circ(g, x, 800 + l - 2, 10, '#8a6a3a', 4); }
  for (let i = 0; i < 3; i++) { g.strokeStyle = L; g.lineWidth = 8; g.beginPath(); g.ellipse(960, 1150 + i * 8, 34, 52, 0.1 * i, 0, 6.3); g.stroke(); g.strokeStyle = '#c9a659'; g.lineWidth = 4; g.stroke(); }
  if (o.rede) o.rede(g);
  // piso de cimento da varanda e terreiro
  ret(g, 30, Y, 1020, 50, '#8a8274', 6); for (let x = 60; x < 1040; x += 160) linha(g, [[x, Y + 4], [x + 20, Y + 46]], 'rgba(0,0,0,.25)', 3);
  const ter = g.createLinearGradient(0, Y + 50, 0, 1920); ter.addColorStop(0, '#4a3a26'); ter.addColorStop(1, '#2a2418'); g.fillStyle = ter; g.fillRect(-10, Y + 50, 1100, 400);
  tufos(g, Y + 70, 1900, T, 40, '#3a4a2a', 7);
  // gerador a diesel (amarelo) com cano de escape e fumaça
  const q = o.gerador?.queda || 0;
  g.save(); g.translate(940, Y + 140); g.rotate(-q * 1.5); g.translate(-60, 0);
  ret(g, -110, -170, 220, 170, '#e0a82a', 7, 10); ret(g, -90, -150, 120, 90, '#2a2a30', 5, 6); for (let i = 0; i < 5; i++) linha(g, [[-84, -136 + i * 16], [24, -136 + i * 16]], '#5a5a60', 4);
  texto(g, 'DIESEL', 60, -110, 24, '#2a2a30', '900'); circ(g, 70, -60, 18, '#c22a2a', 4); ret(g, 80, -230, 18, 70, '#4a4a50', 5);
  ret(g, -120, -10, 240, 20, '#3a3a40', 5);
  g.restore();
  if (luz > 0.5 && q < 0.2) for (let i = 0; i < 6; i++) { const k = (T * 0.6 + i / 6) % 1; g.fillStyle = `rgba(160,160,150,${0.35 * (1 - k)})`; g.beginPath(); g.arc(900 + 30 + k * 40, Y - 100 - k * 260, 16 + k * 40, 0, 6.3); g.fill(); }
  linha(g, [[860, Y + 60], [700, Y + 30], [560, 900]], 'rgba(20,16,25,.7)', 4);   // fio do gerador até a lâmpada
  if (o.atores) o.atores(g);
  // luz: lâmpada laranja; lua fria
  const luzes = [[900, 200, 380, 0.6]]; if (acesa > 0.3) luzes.push([560, 980, 700, 0.95 * acesa], [560, Y + 120, 520, 0.6 * acesa]); if (o.luzes) luzes.push(...o.luzes);
  noite(g, luzes, o.escuro ?? (acesa > 0.3 ? 0.8 : 0.93), '4,10,14');
  if (acesa > 0.3) { brilho(g, 560, 900, 520, '255,170,80', 0.32 * acesa); brilho(g, 560, 900, 120, '255,230,170', 0.5 * acesa);
    g.save(); g.globalCompositeOperation = 'lighter'; const cn = g.createLinearGradient(0, 900, 0, Y + 200); cn.addColorStop(0, `rgba(255,170,80,${0.22 * acesa})`); cn.addColorStop(1, 'rgba(255,170,80,0)');
    g.fillStyle = cn; g.beginPath(); g.moveTo(530, 910); g.lineTo(590, 910); g.lineTo(820, Y + 200); g.lineTo(300, Y + 200); g.closePath(); g.fill(); g.restore();   // cone de luz
    for (let i = 0; i < 4; i++) { const a = T * 4 + i * 1.6, r = 30 + i * 7; g.fillStyle = '#fff2c0'; g.beginPath(); g.arc(560 + Math.cos(a) * r * 1.4, 900 + Math.sin(a * 1.3) * r * 0.8, 3, 0, 6.3); g.fill(); } }   // mariposas
  vagalumes(g, T, [0, hz, 1080, Y + 300], 14, 2);
  if (o.frente) o.frente(g);
}

// ===================== B) O CAMPO ABERTO (planície sem fim) =====================
export const CHAO_B = 1560;
// o.casaLonge (luz da casa ao fundo); o.silhueta {x, a} (vulto alto no horizonte); o.chapeu {x, y, s}; o.atores
export function campo(g, T, o = {}) {
  const hz = o.hz ?? 1220, Y = CHAO_B;
  const LUA = o.lua ?? [760, hz - 430], quieto = o.quieto;
  ceu(g, T, hz, { lua: LUA, luaR: o.lua ? 0 : 100, nuvens: true });
  if (!quieto) garcas(g, T, hz - 640);
  // planície em faixas (mais escuro perto)
  const pl = g.createLinearGradient(0, hz, 0, 1920); pl.addColorStop(0, '#26382a'); pl.addColorStop(0.3, '#1a2a1e'); pl.addColorStop(1, '#0e1810'); g.fillStyle = pl; g.fillRect(-10, hz, 1100, 1920 - hz);
  morichalLonge(g, hz, T); nevoa(g, hz, T); gado(g, hz, T, quieto);
  for (const [x, h, s] of [[90, 200, 0.45], [320, 140, 0.35], [760, 230, 0.5], [960, 170, 0.4]]) moriche(g, x, hz + 6, h, T, s, '#0c1812', '#132018');
  estero(g, hz, T, LUA[0]);
  if (o.casaLonge !== false) { const cx = o.casaLonge?.x ?? 640; poli(g, [[cx - 50, hz + 4], [cx + 50, hz + 4], [cx + 50, hz - 40], [cx - 50, hz - 40]], '#2a2a22', 3); poli(g, [[cx - 62, hz - 38], [cx + 62, hz - 38], [cx + 50, hz - 62], [cx - 50, hz - 62]], '#3a4448', 3);
    const ac = o.casaLonge?.luz ?? 1; if (ac > 0) { ret(g, cx - 10, hz - 30, 16, 16, '#ffcf7a', 2); brilho(g, cx, hz - 20, 80, '255,180,90', 0.4 * ac); } }
  cerca(g, -40, 1120, hz + 120, T); caveira(g, 240 + Math.sin(T) * 0, hz + 120 - 150);
  if (o.silhueta) { const { x, a = 1, h = 520 } = o.silhueta; g.save(); g.globalAlpha = a; g.fillStyle = '#05080a';
    g.beginPath(); g.ellipse(x, hz - h + 20, 70, 16, -0.05, 0, 6.3); g.fill(); poli(g, [[x - 22, hz - h + 20], [x + 22, hz - h + 20], [x + 26, hz - h - 20], [x - 26, hz - h - 20]], '#05080a', 0);   // chapéu
    poli(g, [[x - 14, hz - h + 40], [x + 22, hz - h + 40], [x + 20, hz - h * 0.45], [x + 12, hz + 4], [x + 4, hz + 4], [x, hz - h * 0.45], [x - 6, hz + 4], [x - 14, hz + 4]], '#05080a', 0);
    linha(g, [[x - 12, hz - h + 60], [x - 40, hz - h * 0.25]], '#05080a', 8); linha(g, [[x + 20, hz - h + 60], [x + 50, hz - h * 0.25]], '#05080a', 8);
    g.globalCompositeOperation = 'lighter'; brilho(g, x + 6, hz - h + 50, 14, '255,200,80', 0.9 * a); g.restore(); }
  tufos(g, hz + 30, 1900, T, 90, '#2e4428', 11);
  if (o.chapeu) { const { x, y, s } = o.chapeu; g.save(); g.translate(x, y); g.scale(s, s); chapeuGrande(g); g.restore(); }
  if (o.atores) o.atores(g);
  tufos(g, 1700, 1940, T, 26, '#22341e', 23);   // capim da frente, por cima dos pés
  if (o.moldura !== false) moriche(g, 70, 1960, 1350, T * 1.4, 1.5, '#0a1410', '#0d1a14');   // palmeira gigante na frente, cortada pela borda
  noite(g, [[LUA[0], LUA[1], o.lua ? 360 : 520, 0.65], [540, hz + 200, 900, 0.4], [200, hz - 40, 320, 0.3], [540, hz - 40, 320, 0.3], [880, hz - 40, 320, 0.3], ...(o.luzes || [])], o.escuro ?? 0.72, '4,10,14');
  const rl = T % 7, rk = hash(Math.floor(T / 7) + 3) > 0.35 && !quieto ? Math.max(cl(1 - rl / 0.12), 0.7 * cl(1 - Math.abs(rl - 0.3) / 0.1)) : 0;   // relâmpago seco no horizonte
  if (rk) brilho(g, 200 + hash(Math.floor(T / 7)) * 600, hz - 40, 380, '170,190,255', 0.14 * rk);
  vagalumes(g, T, [0, hz - 100, 1080, 1800], 22, 5);
  if (o.frente) o.frente(g);
}
function chapeuGrande(g) {   // o chapéu largado na grama (enorme), visto um pouco de cima
  g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(20, 30, 520, 120, 0, 0, 6.3); g.fill();
  g.beginPath(); g.ellipse(0, 0, 500, 120, 0, 0, 6.3); g.fillStyle = '#a8883e'; g.fill(); g.strokeStyle = L; g.lineWidth = 8; g.stroke();
  g.beginPath(); g.ellipse(0, -8, 486, 104, 0, 0, 6.3); g.fillStyle = '#c9a659'; g.fill();
  g.save(); g.beginPath(); g.ellipse(0, -8, 486, 104, 0, 0, 6.3); g.clip(); g.strokeStyle = 'rgba(120,90,30,.45)'; g.lineWidth = 4; for (let i = 0; i < 22; i++) { g.beginPath(); g.ellipse(0, -8, 486 - i * 20, 104 - i * 4.4, 0, 0, 6.3); g.stroke(); } g.restore();
  g.beginPath(); g.moveTo(-200, -20); g.bezierCurveTo(-210, -230, 210, -230, 200, -20); g.closePath(); g.fillStyle = '#c9a659'; g.fill(); g.strokeStyle = L; g.lineWidth = 8; g.stroke();
  g.fillStyle = '#97793a'; g.beginPath(); g.moveTo(60, -40); g.bezierCurveTo(100, -150, 170, -150, 200, -20); g.closePath(); g.fill();
  ret(g, -200, -70, 400, 44, '#3a2a20', 6, 6);
  g.strokeStyle = '#97793a'; g.lineWidth = 5; for (let i = 0; i < 16; i++) { const a = i * 0.39, ex = Math.cos(a) * 496, ey = Math.sin(a) * 118; g.beginPath(); g.moveTo(ex, ey); g.lineTo(ex * 1.07, ey * 1.07 + 14); g.stroke(); }
}

// ===================== C) A FESTA DA VILA (joropo) =====================
export const CHAO_C = 1560;
// o.musica 0..1 (músicos tocando); o.luzes 0..1 (pisca quando o medo chega); o.atores; o.vazia (todo mundo parou)
function musico(g, x, y, instr, T, toca, s = 1) {
  const bob = toca ? Math.sin(T * 7 + x) * 4 : 0;
  g.save(); g.translate(x, y); g.scale(s, s);
  ret(g, -50, -150, 100, 20, '#6a3e1e', 4); for (const dx of [-40, 40]) ret(g, dx - 6, -130, 12, 130, '#5a341a', 4);   // banco
  g.translate(0, bob);
  poli(g, [[-50, -150], [50, -150], [40, -330], [-40, -330]], '#e8e2d2', 6);   // camisa branca (liqui-liqui)
  for (let i = 0; i < 4; i++) circ(g, 0, -310 + i * 40, 4, '#c9c2b0', 2);
  circ(g, 0, -380, 46, '#a8744c', 6); poli(g, [[-90, -400], [90, -400], [80, -386], [-80, -386]], '#3a2a20', 5); poli(g, [[-44, -396], [44, -396], [36, -456], [-36, -456]], '#3a2a20', 5);   // sombrero escuro
  for (const s2 of [-1, 1]) { linha(g, [[s2 * 6 - 14, -372], [s2 * 6 + 2, -372]], L, 5); }
  if (instr === 'harpa') { g.save(); g.translate(70, -40); poli(g, [[0, 0], [30, -400], [90, -380], [140, -120], [40, 0]], '#8a5a2a', 7); for (let i = 0; i < 9; i++) linha(g, [[16 + i * 4, -30 - i * 4], [40 + i * 10, -360 + i * 26]], 'rgba(240,230,200,.7)', 2); g.restore();
    linha(g, [[40, -300], [100, -260 + Math.sin(T * 9) * 10 * toca]], L, 12); }
  else if (instr === 'cuatro') { g.save(); g.translate(0, -230); g.rotate(-0.5); g.beginPath(); g.ellipse(0, 0, 56, 44, 0, 0, 6.3); g.fillStyle = '#c98a3a'; g.fill(); g.strokeStyle = L; g.lineWidth = 6; g.stroke(); circ(g, 0, 0, 14, '#3a2414', 3); ret(g, 50, -10, 150, 20, '#5a341a', 4); g.restore();
    linha(g, [[-30, -260], [0, -230 + Math.sin(T * 12) * 14 * toca]], L, 12); }
  else { for (const s2 of [-1, 1]) { const my = -300 + Math.sin(T * 14 + s2) * 30 * toca; linha(g, [[s2 * 50, -290], [s2 * 90, my]], L, 12); circ(g, s2 * 92, my - 30, 26, s2 < 0 ? '#d8a030' : '#c23a2a', 5); } }
  g.restore();
}
let SOMBRA = null;
export function festa(g, T, o = {}) {
  const Y = CHAO_C, mus = o.musica ?? 1, lz = o.luzes ?? 1;
  ceu(g, T, 760, { lua: [160, 180] });
  // fachada da bodega (paredes caiadas, faixa verde) e mural
  ret(g, -10, 520, 1100, Y - 520, '#e2dccb', 7); ret(g, -10, Y - 300, 1100, 300, '#2a7a5a', 6);
  g.fillStyle = 'rgba(0,0,0,.06)'; for (let i = 0; i < 30; i++) { g.beginPath(); g.ellipse(hash(i) * 1080, 560 + hash(i * 3) * 600, 40, 16, 0, 0, 6.3); g.fill(); }
  poli(g, [[-20, 540], [1100, 540], [1060, 460], [20, 460]], '#9a4a2a', 7); for (let x = 20; x < 1080; x += 40) linha(g, [[x, 462], [x - 10, 538]], 'rgba(0,0,0,.25)', 4);   // telhas
  ret(g, 380, 600, 320, 90, '#f2c230', 6, 8); texto(g, 'BODEGA', 540, 664, 56, '#2a1a10', '900');
  ret(g, 90, 760, 200, 220, '#3a2a20', 6); ret(g, 790, 760, 200, 220, '#3a2a20', 6);   // janelas
  // tarima dos músicos
  ret(g, 140, 1180, 800, 40, '#6a3e1e', 6); for (const x of [160, 920]) ret(g, x - 12, 1220, 24, 90, '#5a341a', 4);
  // luz quente na parede embaixo do varal + sombras grandes dos músicos na parede (ficam mesmo quando eles somem)
  const pw = g.createRadialGradient(540, 760, 60, 540, 760, 720); pw.addColorStop(0, 'rgba(255,190,120,.25)'); pw.addColorStop(1, 'rgba(60,50,40,.25)'); g.fillStyle = pw; g.fillRect(-10, 540, 1100, Y - 840);
  if (!SOMBRA) { SOMBRA = document.createElement('canvas'); SOMBRA.width = 1080; SOMBRA.height = 1920; }
  const sg = SOMBRA.getContext('2d'); sg.setTransform(1, 0, 0, 1, 0, 0); sg.globalCompositeOperation = 'source-over'; sg.clearRect(0, 0, 1080, 1920);
  sg.translate(540, 1180); sg.scale(1.4, 1.4); sg.translate(-540 + 60 / 1.4, -1180 - 80 / 1.4);
  for (const [x, ins] of [[300, 'harpa'], [560, 'cuatro'], [790, 'maracas']]) { sg.save(); sg.translate(x, 1180); sg.rotate(Math.sin(T * 1.3 + x) * 0.03 * (o.vazia ? 3 : 1)); sg.translate(-x, -1180); musico(sg, x, 1180, ins, T, 1, 0.9); sg.restore(); }
  sg.setTransform(1, 0, 0, 1, 0, 0); sg.globalCompositeOperation = 'source-in'; sg.fillStyle = '#000'; sg.fillRect(0, 0, 1080, 1920);
  g.save(); g.beginPath(); g.rect(-10, 540, 1100, Y - 840); g.clip(); g.globalAlpha = 0.28; g.drawImage(SOMBRA, 0, 0); g.restore();
  // bandeirinhas de papel
  const cb = ['#e2483a', '#f2c230', '#3aa86a', '#3a7ad8', '#e070c0'];
  for (let i = 0; i < 22; i++) { const x = -20 + i * 52, y = 560 + Math.sin(i * 0.3) * 6, r = Math.sin(T * 2 + i) * 0.15; g.save(); g.translate(x, y); g.rotate(r); poli(g, [[-14, 0], [14, 0], [0, 30]], cb[i % 5], 3); g.restore(); }
  linha(g, [[-20, 560], [1100, 560]], L, 3);
  if (!o.vazia) { musico(g, 300, 1180, 'harpa', T, mus, 0.9); musico(g, 560, 1180, 'cuatro', T, mus, 0.9); musico(g, 790, 1180, 'maracas', T, mus, 0.9); }
  // chão de terra batida
  const ch = g.createLinearGradient(0, Y, 0, 1920); ch.addColorStop(0, '#6a5034'); ch.addColorStop(1, '#3a2c1c'); g.fillStyle = ch; g.fillRect(-10, Y, 1100, 400); linha(g, [[-10, Y], [1090, Y]], L, 7);
  for (let i = 0; i < 30; i++) { g.fillStyle = 'rgba(0,0,0,.12)'; g.beginPath(); g.ellipse(hash(i * 3) * 1080, Y + 40 + hash(i) * 330, 30, 8, 0, 0, 6.3); g.fill(); }
  // mesas e cadeiras vazias nas laterais
  for (const x of [80, 1000]) { ret(g, x - 70, Y - 120, 140, 20, '#8a5a32', 5); ret(g, x - 8, Y - 100, 16, 100, '#6a3e1e', 4); }
  if (o.atores) o.atores(g);
  // varal de lâmpadas coloridas em zigue-zague
  const cores = ['255,90,80', '255,210,80', '120,220,140', '120,180,255', '255,140,220'];
  const lamps = [];
  for (const [a, b] of [[[-20, 420], [1100, 520]], [[-20, 520], [1100, 400]]]) { g.strokeStyle = L; g.lineWidth = 3; g.beginPath(); g.moveTo(...a); g.quadraticCurveTo(540, (a[1] + b[1]) / 2 + 90, ...b); g.stroke();
    for (let i = 1; i < 14; i++) { const u = i / 14, x = (1 - u) ** 2 * a[0] + 2 * (1 - u) * u * 540 + u * u * b[0], y = (1 - u) ** 2 * a[1] + 2 * (1 - u) * u * ((a[1] + b[1]) / 2 + 90) + u * u * b[1] + 16; lamps.push([x, y, cores[(i + (a[1] > 450 ? 2 : 0)) % 5], i]); } }
  const L2 = []; for (const [x, y, c, i] of lamps) { const on = lz * (lz < 1 ? (hash(Math.floor(T * 12) + i) > 0.4 ? 1 : 0.15) : 1); circ(g, x, y, 13, on > 0.5 ? `rgb(${c})` : '#3a3a40', 4); if (on > 0.5) L2.push([x, y + 200, 360, 0.55 * on]); }
  noite(g, [...L2, [540, 1100, 700, 0.5 * lz]], o.escuro ?? 0.8, '6,8,14');
  for (const [x, y, c, i] of lamps) { const on = lz * (lz < 1 ? (hash(Math.floor(T * 12) + i) > 0.4 ? 1 : 0.15) : 1); if (on > 0.5) brilho(g, x, y, 70, c, 0.5); }
  vagalumes(g, T, [0, 700, 1080, 1400], 8, 9);
  for (let i = 0; i < 26; i++) { const k = (T * 0.05 + hash(i * 4.4)) % 1, x = hash(i * 2.2) * 1080 + Math.sin(T + i) * 20; g.fillStyle = `rgba(220,190,140,${0.3 * Math.sin(k * Math.PI)})`; g.beginPath(); g.arc(x, Y + 200 - k * 500, 2.5, 0, 6.3); g.fill(); }   // poeira na luz
  if (o.frente) o.frente(g);
}

// ===================== D) O TELHADO DE ZINCO (de baixo, contra a lua) =====================
// o.sentado(g) desenha o vulto no telhado; o.luzCasa
export function telhado(g, T, o = {}) {
  ceu(g, T, 1920, { lua: [560, 520] });
  brilho(g, 560, 520, 700, '190,230,215', 0.2);
  circ(g, 560, 520, 230, '#e4eed8', 8); for (const [x, y, r] of [[480, 460, 40], [630, 590, 30], [600, 430, 20], [500, 600, 18]]) circ(g, x, y, r, 'rgba(160,180,160,.5)', 0);
  // nuvem passando
  for (let i = 0; i < 3; i++) { const x = (T * 18 + i * 420) % 1500 - 300; g.fillStyle = 'rgba(14,30,36,.7)'; g.beginPath(); g.ellipse(x, 700 + i * 60, 220, 34, 0, 0, 6.3); g.fill(); }
  if (o.sentado) o.sentado(g);
  // telhado em duas águas, visto de baixo (zinco)
  poli(g, [[-40, 1160], [540, 900], [1120, 1160], [1120, 1240], [-40, 1240]], '#4a565c', 8);
  g.save(); g.beginPath(); g.moveTo(-40, 1160); g.lineTo(540, 900); g.lineTo(1120, 1160); g.lineTo(1120, 1240); g.lineTo(-40, 1240); g.closePath(); g.clip();
  for (let x = -40; x < 1120; x += 34) { g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(x, 880, 14, 380); g.fillStyle = 'rgba(200,230,220,.12)'; g.fillRect(x + 16, 880, 5, 380); }
  g.restore();
  ret(g, -40, 1230, 1160, 700, '#2a1e14', 7);   // parede da casa no escuro
  ret(g, 420, 1400, 240, 300, '#ffb85a', 7); for (const s of [0, 1]) ret(g, 420 + s * 120, 1400, 120, 300, null, 5); brilho(g, 540, 1550, 380, '255,170,80', 0.35);   // janela acesa
  noite(g, [[560, 520, 700, 0.7], [540, 1550, 420, 0.8]], 0.55, '2,8,12');
}

// ===================== E) DENTRO DA CASA (mesa com pimenta, sofá, janela, porta) =====================
export const CHAO_E = 1560;
// o.atores(g); o.porta(g) desenha algo no vão da porta (aberta, escura); o.luz 0..1
export function dentro(g, T, o = {}) {
  const Y = CHAO_E, luz = o.luz ?? 1;
  ret(g, -10, -10, 1100, Y + 10, '#c08e58', 0);
  g.fillStyle = 'rgba(0,0,0,.07)'; for (let i = 0; i < 30; i++) { g.beginPath(); g.ellipse(hash(i) * 1080, hash(i * 3) * Y, 40, 18, hash(i) * 3, 0, 6.3); g.fill(); }
  ret(g, -10, Y - 200, 1100, 200, '#7a5a3a', 6);   // barrado pintado
  // janela com a noite lá fora
  ret(g, 90, 520, 300, 330, '#0e2228', 7);
  g.save(); g.beginPath(); g.rect(90, 520, 300, 330); g.clip(); for (let i = 0; i < 14; i++) { g.fillStyle = 'rgba(230,240,255,.7)'; g.fillRect(100 + hash(i) * 280, 530 + hash(i * 3) * 160, 3, 3); }
  circ(g, 320, 600, 34, '#efe8c8', 4); brilho(g, 320, 600, 120, '200,230,220', 0.25);
  moriche(g, 150, 880, 190, T, 0.35, '#0a1612', '#0a1612'); moriche(g, 300, 880, 130, T, 0.28, '#0a1612', '#0a1612');
  const nj = g.createLinearGradient(0, 740, 0, 850); nj.addColorStop(0, 'rgba(138,176,168,0)'); nj.addColorStop(1, 'rgba(138,176,168,.35)'); g.fillStyle = nj; g.fillRect(90, 740, 300, 110); g.restore();
  linha(g, [[240, 520], [240, 850]], L, 7); linha(g, [[90, 685], [390, 685]], L, 7); ret(g, 70, 850, 340, 26, '#7a4a26', 6);
  for (const d of [-1, 1]) { const bx = d < 0 ? 80 : 400, w = Math.sin(T * 1.5 + d) * 12; g.beginPath(); g.moveTo(bx, 500); g.lineTo(bx - d * 70, 500); g.bezierCurveTo(bx - d * (50 + w), 650, bx - d * (90 - w), 760, bx - d * (40 + w), 870); g.lineTo(bx, 870); g.closePath(); g.fillStyle = '#b8442e'; g.fill(); g.strokeStyle = L; g.lineWidth = 6; g.stroke();
    for (let i = 0; i < 5; i++) circ(g, bx - d * (22 + (i % 2) * 18), 540 + i * 72, 7, '#f2c230', 2); }   // cortina florida balançando
  linha(g, [[60, 500], [420, 500]], '#5a3a22', 8);
  if (o.janela) { g.save(); g.beginPath(); g.rect(90, 520, 300, 330); g.clip(); o.janela(g); g.restore(); }
  // quadro torto da vaca premiada (piada) e calendário
  g.save(); g.translate(560, 420); g.rotate(0.06); ret(g, -90, -70, 180, 140, '#5a3a22', 8); ret(g, -74, -54, 148, 108, '#d8e0c0', 4); poli(g, [[-50, 30], [-40, -10], [20, -16], [40, 10], [40, 30]], '#f2f2ea', 3); circ(g, 40, -6, 12, '#f2f2ea', 3); g.restore();
  ret(g, 760, 340, 150, 190, '#f2f0e6', 5); ret(g, 760, 340, 150, 46, '#c22a2a', 5); texto(g, 'DIC', 835, 374, 28, '#fff', '900'); for (let i = 0; i < 4; i++) for (let j = 0; j < 5; j++) ret(g, 772 + j * 27, 400 + i * 30, 20, 20, null, 2);
  // porta aberta (vão escuro) à direita
  ret(g, 800, 640, 290, Y - 640, '#050608', 8);
  if (o.porta) { g.save(); g.beginPath(); g.rect(800, 640, 290, Y - 640); g.clip(); o.porta(g); g.restore();
    const lu = g.createLinearGradient(800, 0, 300, 0); lu.addColorStop(0, 'rgba(160,200,220,.14)'); lu.addColorStop(1, 'rgba(160,200,220,0)'); g.fillStyle = lu; g.beginPath(); g.moveTo(800, Y); g.lineTo(1090, Y); g.lineTo(700, 1920); g.lineTo(250, 1920); g.closePath(); g.fill();   // luar entrando
    for (let i = 0; i < 4; i++) { const k = ((T * 0.1 + i / 4) % 1); g.fillStyle = `rgba(150,190,190,${0.15 * Math.sin(k * Math.PI)})`; g.beginPath(); g.ellipse(960 - k * 500, Y + 10 + i * 6, 200, 22, 0, 0, 6.3); g.fill(); } }   // névoa fria rente ao chão
  ret(g, 800, 640, 290, Y - 640, null, 8);
  poli(g, [[800, 640], [700, 610], [700, Y + 40], [800, Y]], '#6a4426', 7); circ(g, 720, 1150, 9, '#c9a24a', 3);
  // lâmpada pendurada
  linha(g, [[540, -10], [540, 260]], L, 4); circ(g, 540, 282, 24, luz > 0.3 ? '#fff2c0' : '#5a5040', 5);
  // chão de cimento queimado vermelho
  ret(g, -10, Y, 1100, 400, '#8a3a2a', 7); for (let i = 0; i < 8; i++) linha(g, [[i * 150 - 40, Y], [i * 150 - 140, 1920]], 'rgba(0,0,0,.2)', 4);
  if (o.atores) o.atores(g);
  noite(g, [[540, 320, 900, 0.95 * luz], [540, Y, 700, 0.7 * luz], ...(o.luzes || [])], o.escuro ?? 0.72, '6,6,10');
  if (luz > 0.3) { brilho(g, 540, 282, 420, '255,180,90', 0.35 * luz); brilho(g, 540, 282, 80, '255,240,200', 0.6 * luz); }
  if (o.frente) o.frente(g);
}
export function mesa(g, x, y, s = 1) {   // mesa com toalha xadrez e o vidro de pimenta (ají)
  g.save(); g.translate(x, y); g.scale(s, s);
  for (const dx of [-200, 200]) ret(g, dx - 14, -260, 28, 260, '#5a341a', 5);
  poli(g, [[-260, -300], [260, -300], [280, -180], [-280, -180]], '#e8e2d2', 6);
  g.save(); g.beginPath(); g.moveTo(-260, -300); g.lineTo(260, -300); g.lineTo(280, -180); g.lineTo(-280, -180); g.closePath(); g.clip(); for (let i = -14; i < 14; i++) { g.fillStyle = 'rgba(200,50,50,.45)'; g.fillRect(i * 40, -310, 20, 140); } for (let j = 0; j < 4; j++) { g.fillStyle = 'rgba(200,50,50,.35)'; g.fillRect(-300, -300 + j * 36, 600, 16); } g.restore();
  g.restore();
}
export function vidroPimenta(g, x, y, s = 1, T = 0) {   // vidro de ají (pimentas vermelhas no vinagre)
  g.save(); g.translate(x, y); g.scale(s, s);
  ret(g, -60, -220, 120, 220, 'rgba(230,240,230,.35)', 7, 16); ret(g, -54, -150, 108, 144, 'rgba(220,170,60,.55)', 0, 12);
  for (let i = 0; i < 9; i++) { const px = -36 + (i % 3) * 30, py = -130 + Math.floor(i / 3) * 42; g.save(); g.translate(px, py); g.rotate(hash(i) * 2 - 1); poli(g, [[-8, -18], [8, -18], [4, 18], [0, 24], [-4, 18]], i % 4 ? '#d2281e' : '#e8781e', 3); linha(g, [[0, -18], [4, -28]], '#2a6a2a', 4); g.restore(); }
  ret(g, -66, -250, 132, 40, '#c22a2a', 6, 8); ret(g, -40, -110, 80, 50, '#f2e6c8', 4, 4); texto(g, 'AJÍ', 0, -76, 30, '#c22a2a', '900');
  g.fillStyle = 'rgba(255,255,255,.45)'; g.fillRect(-44, -200, 10, 170);
  g.restore();
}
export function sofa(g, x, y, s = 1) {   // sofá velho floral
  g.save(); g.translate(x, y); g.scale(s, s);
  ret(g, -300, -380, 600, 220, '#6a8a4a', 7, 30); ret(g, -340, -260, 120, 260, '#5a7a3a', 7, 30); ret(g, 220, -260, 120, 260, '#5a7a3a', 7, 30);
  ret(g, -230, -200, 460, 120, '#7a9a5a', 7, 16); ret(g, -260, -90, 520, 90, '#4a6a2a', 7, 10);
  g.save(); g.beginPath(); g.rect(-300, -380, 600, 300); g.clip(); for (let i = 0; i < 14; i++) { const fx = -280 + hash(i) * 560, fy = -360 + hash(i * 3) * 260; for (let p = 0; p < 5; p++) { g.fillStyle = 'rgba(240,200,120,.5)'; g.beginPath(); g.ellipse(fx + Math.cos(p * 1.256) * 10, fy + Math.sin(p * 1.256) * 10, 8, 5, p, 0, 6.3); g.fill(); } } g.restore();
  for (const dx of [-280, 280]) ret(g, dx - 14, 0, 28, 30, '#3a2a1a', 4);
  g.restore();
}

// ===================== TELA DO CELULAR (live) =====================
// conteudo(g, x, y, w, h) desenha o vídeo da live; o.vistos; o.titulo; o.comentarios [{nome, txt, k 0..1, cor}]; o.coracoes
export function celular(g, T, conteudo, o = {}) {
  const X = 140, Y = 180, W = 800, H = 1560;
  g.fillStyle = 'rgba(0,0,0,.5)'; g.beginPath(); g.roundRect(X + 20, Y + 30, W, H, 80); g.fill();
  ret(g, X, Y, W, H, '#14141a', 10, 80); ret(g, X + 26, Y + 26, W - 52, H - 52, '#000', 0, 60);
  g.save(); g.beginPath(); g.roundRect(X + 26, Y + 26, W - 52, H - 52, 60); g.clip();
  if (conteudo) conteudo(g, X + 26, Y + 26, W - 52, H - 52);
  const gr = g.createLinearGradient(0, Y + H - 640, 0, Y + H); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,.75)'); g.fillStyle = gr; g.fillRect(X, Y + H - 640, W, 640);
  // barra de cima: AO VIVO, vistos, título
  ret(g, X + 60, Y + 80, 190, 64, '#e8262e', 0, 12); texto(g, '● AO VIVO', X + 155, Y + 125, 32, '#fff', '900');
  g.font = '900 32px "Inter Display", sans-serif'; const vs = '👁 ' + (o.vistos ?? 3), vw = Math.max(150, g.measureText(vs).width + 44);
  ret(g, X + 266, Y + 80, vw, 64, 'rgba(0,0,0,.55)', 0, 12); texto(g, vs, X + 266 + vw / 2, Y + 125, 32, '#fff', '900');
  if (o.titulo) { g.font = '800 34px "Inter Display", sans-serif'; g.fillStyle = '#fff'; g.textAlign = 'left'; g.fillText(o.titulo, X + 64, Y + 196); }
  // comentários (o mais novo embaixo)
  const cs = (o.comentarios || []).filter((c) => (c.k ?? 1) > 0);
  let yy = Y + H - 200;
  for (let i = cs.length - 1; i >= 0; i--) { const c = cs[i], k = c.k ?? 1; g.save(); g.globalAlpha = Math.min(1, k * 1.5); g.translate(0, (1 - Math.min(1, k)) * 40);
    g.font = '700 40px "Inter Display", sans-serif'; const linhas = quebra(g, c.txt, W - 230); const hh = 70 + linhas.length * 50;
    ret(g, X + 50, yy - hh + 20, W - 100, hh, 'rgba(10,10,14,.72)', 0, 26);
    circ(g, X + 104, yy - hh + 76, 32, c.semFoto ? '#3a3a40' : (c.cor || '#e86aa8'), 4); if (c.semFoto) { circ(g, X + 104, yy - hh + 66, 11, '#6a6a70', 0); g.fillStyle = '#6a6a70'; g.beginPath(); g.arc(X + 104, yy - hh + 100, 20, Math.PI, 0); g.fill(); }
    g.font = '900 32px "Inter Display", sans-serif'; g.fillStyle = c.semFoto ? '#9a9aa8' : '#ffd21f'; g.textAlign = 'left'; g.fillText(c.nome, X + 152, yy - hh + 70);
    g.font = '700 40px "Inter Display", sans-serif'; g.fillStyle = '#fff'; linhas.forEach((l, j) => g.fillText(l, X + 152, yy - hh + 118 + j * 50));
    g.restore(); yy -= hh + 18; }
  for (let i = 0; i < (o.coracoes || 0); i++) { const k = (T * 0.7 + hash(i)) % 1; g.globalAlpha = 1 - k; texto(g, '❤', X + W - 110 + Math.sin(k * 8 + i) * 30, Y + H - 260 - k * 500, 54, '#ff4a6a'); g.globalAlpha = 1; }
  g.restore();
  ret(g, X + W / 2 - 90, Y + 40, 180, 30, '#14141a', 0, 15);   // câmera da frente
}
function quebra(g, s, w) { const ps = s.split(' '), out = []; let l = ''; for (const p of ps) { const t = l ? l + ' ' + p : p; if (g.measureText(t).width > w && l) { out.push(l); l = p; } else l = t; } if (l) out.push(l); return out; }

// notas musicais tremidas (o assobio): n notas subindo de (x,y); k 0..1 quantas já apareceram; torto: desafinado
export function notas(g, T, x, y, k, o = {}) {
  const N = 7, nomes = ['dó', 'ré', 'mi', 'fá', 'sol', 'lá', 'si'];
  for (let i = 0; i < N; i++) { const a = cl(k * N - i); if (a <= 0) continue; const tr = (o.torto ? 18 : 5) * Math.sin(T * 30 + i * 3), px = x + i * (o.dx ?? 90) + tr, py = y - i * (o.dy ?? 70) + (o.torto ? Math.sin(i * 2.3) * 60 : 0);
    g.save(); g.globalAlpha = a * (o.alpha ?? 1); g.translate(px, py); g.rotate(o.torto ? Math.sin(i * 1.7) * 0.6 : -0.1); const s = o.s ?? 1; g.scale(s, s);
    g.fillStyle = o.cor || '#ffd04a'; g.shadowColor = o.cor || '#ffd04a'; g.shadowBlur = 24; g.beginPath(); g.ellipse(0, 0, 26, 19, -0.4, 0, 6.3); g.fill(); g.fillRect(20, -110, 9, 110); g.beginPath(); g.moveTo(29, -110); g.quadraticCurveTo(70, -80, 50, -40); g.lineTo(29, -70); g.fill(); g.shadowBlur = 0;
    if (o.nomes) { g.font = '900 34px "Inter Display", sans-serif'; g.fillStyle = '#fff'; g.textAlign = 'center'; g.fillText(nomes[i], 0, 64); g.textAlign = 'left'; }
    g.restore(); }
}
