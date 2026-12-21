// Cenários da Noite 01 (Natal: Krampus x Tomte): vila alpina na neve, pousada, celeiro, porta, floresta.
// Paleta própria: azul-gelo da neve + laranja das tochas e da lareira; vermelho só nos olhos/língua do Krampus e no gorro do tomte.
// Estilo "palco de frente" do kit (contorno grosso, textura, luz em pontos). Desenho 100% nosso.
import { L, hash, ret, poli, circ, linha, brilho, texto, noite } from './palco.js';
const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));

// ---------- céu, montanhas, neve caindo ----------
export function ceuNeve(g, T, hz, o = {}) {
  const c = g.createLinearGradient(0, 0, 0, hz); c.addColorStop(0, '#050a1c'); c.addColorStop(0.55, '#0f1e3e'); c.addColorStop(1, '#2a4270'); g.fillStyle = c; g.fillRect(-200, -200, 1480, hz + 204);
  for (let i = 0; i < 120; i++) { const x = hash(i * 1.7) * 1080, y = hash(i * 2.9) * hz * 0.7, r = 1 + hash(i * 5) * 2.2, tw = 0.4 + 0.6 * Math.abs(Math.sin(T * (0.5 + hash(i) * 2) + i));
    g.fillStyle = `rgba(230,240,255,${0.2 + 0.55 * tw})`; g.beginPath(); g.arc(x, y, r, 0, 6.3); g.fill(); }
  if (o.lua !== false) { const [lx, ly] = o.lua || [820, 250]; brilho(g, lx, ly, 300, '190,215,255', 0.25); circ(g, lx, ly, 64, '#e8eefa', 6); circ(g, lx - 20, ly - 12, 12, 'rgba(160,180,215,.6)', 0); circ(g, lx + 18, ly + 20, 9, 'rgba(160,180,215,.6)', 0); }
  // nuvens de neve passando devagar
  for (let i = 0; i < 3; i++) { const w = 520, x0 = ((T * 10 + i * 620) % 2000) - 600, y = 330 + i * 120;
    g.fillStyle = 'rgba(30,48,86,.75)'; g.beginPath(); for (let j = 0; j < 7; j++) { const u = j / 6; g.moveTo(x0 + u * w + 40, y); g.arc(x0 + u * w, y - Math.sin(u * Math.PI) * 30, 34 + Math.sin(u * Math.PI) * 26, 0, 6.3); } g.fill();
    g.strokeStyle = 'rgba(190,210,245,.3)'; g.lineWidth = 4; for (let j = 0; j < 7; j++) { const u = j / 6; g.beginPath(); g.arc(x0 + u * w, y - Math.sin(u * Math.PI) * 30, 34 + Math.sin(u * Math.PI) * 26, Math.PI * 1.2, Math.PI * 1.8); g.stroke(); } }
  montanhas(g, hz);
}
function montanhas(g, hz) {
  const cama = (pts, cor, neve, y0) => { poli(g, [[-40, hz + 10], ...pts, [1120, hz + 10]], cor, 5);
    g.save(); g.beginPath(); g.moveTo(-40, hz + 10); for (const p of pts) g.lineTo(...p); g.lineTo(1120, hz + 10); g.closePath(); g.clip();
    for (let i = 1; i < pts.length - 1; i++) { const [x, y] = pts[i]; if (y > y0) continue; const h = 70 + hash(i * 3.1) * 60;
      g.fillStyle = neve; g.beginPath(); g.moveTo(x, y - 4); g.lineTo(x - h * 0.8, y + h); g.lineTo(x - h * 0.45, y + h * 0.8); g.lineTo(x - h * 0.2, y + h * 1.05); g.lineTo(x + h * 0.1, y + h * 0.78); g.lineTo(x + h * 0.4, y + h * 1.0); g.lineTo(x + h * 0.75, y + h); g.closePath(); g.fill(); }
    g.restore(); };
  cama([[0, hz - 380], [120, hz - 520], [230, hz - 420], [360, hz - 610], [470, hz - 470], [600, hz - 560], [720, hz - 430], [860, hz - 640], [980, hz - 480], [1080, hz - 540]], '#2c4068', '#b8c9e6', hz - 380);
  cama([[0, hz - 200], [140, hz - 300], [260, hz - 220], [400, hz - 330], [540, hz - 250], [680, hz - 340], [820, hz - 230], [960, hz - 320], [1080, hz - 240]], '#1b2a48', '#8ea4cc', hz - 200);
  const n = g.createLinearGradient(0, hz - 220, 0, hz + 20); n.addColorStop(0, 'rgba(120,150,200,0)'); n.addColorStop(1, 'rgba(120,150,200,.35)'); g.fillStyle = n; g.fillRect(-10, hz - 220, 1100, 240);
}
// flocos caindo (o.T0 congela a neve: silêncio)
export function neve(g, T, k = 1, perto = false) {
  for (let i = 0; i < (perto ? 40 : 150) * k; i++) { const v = 50 + hash(i * 3.3) * 90, r = perto ? 5 + hash(i) * 6 : 1.5 + hash(i * 7.1) * 3.5;
    const y = ((hash(i * 1.9) * 2100 + T * v) % 2100) - 100, x = ((hash(i * 4.7) * 1200 + Math.sin(T * 0.8 + i) * 26 + T * 14) % 1200) - 60;
    g.fillStyle = `rgba(240,246,255,${perto ? 0.85 : 0.5 + 0.4 * hash(i * 9)})`; g.beginPath(); g.arc(x, y, r, 0, 6.3); g.fill(); }
}
// ---------- peças ----------
export function pinheiro(g, x, base, h, cor = '#123024', corN = '#d6e2f2', s = 1) {
  const n = 5; ret(g, x - 12 * s, base - h * 0.12, 24 * s, h * 0.14, '#3a2418', 4);
  for (let i = 0; i < n; i++) { const y = base - h * 0.1 - i * h * 0.17, w = (n - i) * h * 0.09 + 20;
    poli(g, [[x - w, y], [x + w, y], [x, y - h * 0.3]], cor, 5);
    g.fillStyle = corN; g.beginPath(); g.moveTo(x - w * 0.86, y - 4); g.quadraticCurveTo(x - w * 0.4, y - h * 0.08, x, y - h * 0.26); g.quadraticCurveTo(x - w * 0.1, y - h * 0.1, x - w * 0.86, y - 4); g.fill(); }
}
export function tocha(g, x, y, T, s = 1, acesa = 1) {
  g.save(); g.translate(x, y); g.scale(s, s);
  ret(g, -10, -260, 20, 260, '#4a2c1a', 5); ret(g, -24, -300, 48, 46, '#2a2226', 5);
  if (acesa) { const f = 1 + 0.18 * Math.sin(T * 17 + x) + 0.1 * Math.sin(T * 31);
    poli(g, [[-26, -300], [26, -300], [10 * f, -380 * f + 20], [0, -420 * f + 40], [-12, -370 * f + 30]], '#ff8a2a', 4);
    poli(g, [[-12, -304], [12, -304], [0, -370 * f + 40]], '#ffe07a', 0);
    for (let i = 0; i < 3; i++) { const k = (T * 1.3 + i / 3 + hash(x)) % 1; g.fillStyle = `rgba(255,190,90,${1 - k})`; g.beginPath(); g.arc(Math.sin(i + T * 3) * 16, -380 - k * 160, 4, 0, 6.3); g.fill(); } }
  g.restore();
}
// chalé alpino: parede de baixo de alvenaria branca, de cima de madeira; sacada; telhado com neve; janelas quentes
function chale(g, x, base, w, h, seed, T, luz = 1, cor = '#6a3e22') {
  const tet = base - h, t2 = base - h * 0.48;
  ret(g, x, t2, w, base - t2, '#d8d2c4', 6); g.fillStyle = 'rgba(80,90,120,.25)'; g.fillRect(x + w * 0.8, t2, w * 0.2, base - t2);
  ret(g, x, tet, w, t2 - tet, cor, 6); g.save(); g.beginPath(); g.rect(x, tet, w, t2 - tet); g.clip(); for (let yy = tet + 26; yy < t2; yy += 26) linha(g, [[x, yy], [x + w, yy]], 'rgba(0,0,0,.28)', 3); g.restore();
  // janelas
  const nj = Math.max(2, Math.round(w / 150)); for (let r = 0; r < 2; r++) for (let i = 0; i < nj; i++) {
    const jx = x + (i + 0.5) * w / nj - 34, jy = r ? t2 + (base - t2) * 0.3 : tet + (t2 - tet) * 0.3, ac = hash(seed * 7 + i * 3 + r) > 0.35 ? luz : 0;
    ret(g, jx, jy, 68, 80, ac ? '#ffcf7a' : '#1a2238', 5); linha(g, [[jx + 34, jy], [jx + 34, jy + 80]], L, 4); linha(g, [[jx, jy + 40], [jx + 68, jy + 40]], L, 4);
    for (const sx of [-26, 68]) ret(g, jx + sx, jy - 2, 26, 84, seed % 2 ? '#2f5a48' : '#8a2a24', 4);
    ret(g, jx - 8, jy + 82, 84, 18, '#5a3a22', 4); poli(g, [[jx - 10, jy + 82], [jx + 86, jy + 82], [jx + 70, jy + 70], [jx - 4, jy + 72]], '#eef3fb', 3);
    if (ac) brilho(g, jx + 34, jy + 40, 110, '255,180,90', 0.35 * ac); }
  // sacada
  const sy = t2 - 10; ret(g, x - 14, sy, w + 28, 16, '#4a2c1a', 5);
  for (let i = 0; i <= w / 22; i++) { const bx = x - 6 + i * 22; poli(g, [[bx, sy - 60], [bx + 14, sy - 60], [bx + 12, sy], [bx + 2, sy]], '#7a4a28', 3); }
  ret(g, x - 14, sy - 70, w + 28, 14, '#4a2c1a', 5); poli(g, [[x - 16, sy - 70], [x + w + 16, sy - 70], [x + w + 8, sy - 84], [x - 8, sy - 82]], '#eef3fb', 3);
  // telhado com neve grossa e pingentes de gelo
  const ap = tet - w * 0.32; poli(g, [[x - 50, tet + 8], [x + w / 2, ap], [x + w + 50, tet + 8]], '#3a2a2a', 6);
  poli(g, [[x - 58, tet + 2], [x + w / 2, ap - 14], [x + w + 58, tet + 2], [x + w + 40, tet + 22], [x + w / 2, ap + 18], [x - 40, tet + 22]], '#eef3fb', 6);
  g.fillStyle = 'rgba(120,150,200,.35)'; g.beginPath(); g.moveTo(x + w / 2, ap + 18); g.lineTo(x + w + 40, tet + 22); g.lineTo(x + w + 50, tet + 10); g.lineTo(x + w / 2, ap - 4); g.fill();
  for (let i = 0; i < 9; i++) { const px = x - 30 + i * (w + 60) / 8, l = 18 + hash(seed + i) * 30; poli(g, [[px - 6, tet + 20], [px + 6, tet + 20], [px, tet + 20 + l]], '#cfe0f5', 3); }
}
function igreja(g, x, base, T, hora) {
  ret(g, x - 70, base - 620, 140, 620, '#e2dccd', 6); g.fillStyle = 'rgba(80,90,120,.25)'; g.fillRect(x + 40, base - 620, 30, 620);
  // cúpula de cebola de cobre verde com neve
  poli(g, [[x - 80, base - 620], [x + 80, base - 620], [x + 70, base - 650], [x - 70, base - 650]], '#3a2a2a', 5);
  g.beginPath(); g.moveTo(x - 70, base - 650); g.bezierCurveTo(x - 110, base - 720, x - 20, base - 760, x, base - 840); g.bezierCurveTo(x + 20, base - 760, x + 110, base - 720, x + 70, base - 650); g.closePath(); g.fillStyle = '#3f7a64'; g.fill(); g.strokeStyle = L; g.lineWidth = 6; g.stroke();
  g.fillStyle = '#eef3fb'; g.beginPath(); g.moveTo(x - 64, base - 700); g.quadraticCurveTo(x, base - 760, x + 64, base - 700); g.quadraticCurveTo(x, base - 724, x - 64, base - 700); g.fill();
  linha(g, [[x, base - 840], [x, base - 900]], L, 6); linha(g, [[x - 18, base - 880], [x + 18, base - 880]], L, 6);
  // relógio
  const cy = base - 520; circ(g, x, cy, 52, '#f4efe0', 6); circ(g, x, cy, 44, null, 2);
  for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; linha(g, [[x + Math.sin(a) * 36, cy - Math.cos(a) * 36], [x + Math.sin(a) * 42, cy - Math.cos(a) * 42]], L, 4); }
  const [hh, mm] = (hora || '23:48').split(':').map(Number), am = mm / 60 * 2 * Math.PI, ah = ((hh % 12) + mm / 60) / 12 * 2 * Math.PI;
  linha(g, [[x, cy], [x + Math.sin(ah) * 24, cy - Math.cos(ah) * 24]], L, 7); linha(g, [[x, cy], [x + Math.sin(am) * 38, cy - Math.cos(am) * 38]], L, 5); circ(g, x, cy, 6, L, 0);
  ret(g, x - 26, base - 400, 52, 90, '#ffcf7a', 5, 26); brilho(g, x, base - 360, 120, '255,190,100', 0.3);
  ret(g, x - 34, base - 130, 68, 130, '#4a2c1a', 6, 30);
}
// ===================== A) A VILA (rua do desfile) =====================
export const CHAO_V = 1500;
// o.hora '23:48'; o.desfile(g); o.atores(g); o.frente(g); o.parado (neve suspensa = T fixo); o.tochas (0 apaga); o.escuro; o.luzes; o.treno [x, y, s]
export function vila(g, T, o = {}) {
  const hz = 1120, Y = CHAO_V, Tn = o.parado ?? T;
  ceuNeve(g, Tn, hz, { lua: o.lua });
  for (let i = 0; i < 14; i++) pinheiro(g, 20 + i * 80 + hash(i) * 30, hz + 20, 130 + hash(i * 3) * 70, '#14283a', '#9fb2d6', 0.6);
  if (o.igreja !== false) igreja(g, 560, hz + 60, T, o.hora);
  chale(g, 250, hz + 90, 190, 260, 3, T, 0.9, '#5a3420'); chale(g, 720, hz + 90, 200, 270, 4, T, 0.9, '#6a3e22');
  // rua de neve com sulcos de trenó, ficando mais clara perto
  const ch = g.createLinearGradient(0, hz + 80, 0, 1920); ch.addColorStop(0, '#8fa4c8'); ch.addColorStop(0.4, '#c3d0e6'); ch.addColorStop(1, '#e6edf8'); g.fillStyle = ch; g.fillRect(-10, hz + 80, 1100, 1920 - hz);
  for (const [a, b] of [[500, 380], [520, 470], [600, 720], [620, 810]]) linha(g, [[a, hz + 90], [b < 540 ? b - 200 : b + 200, 1920]], 'rgba(90,110,150,.35)', 10);
  for (let i = 0; i < 60; i++) { const x = hash(i * 2.3) * 1080, y = hz + 100 + hash(i * 4.1) * 820; g.fillStyle = 'rgba(120,140,180,.18)'; g.beginPath(); g.ellipse(x, y, 30 + hash(i) * 50, 6 + hash(i * 3) * 6, 0, 0, 6.3); g.fill(); }
  // chalés grandes da frente, cortados pelas bordas
  chale(g, -120, Y + 40, 300, 560, 1, T, 1, '#6a3e22'); chale(g, 900, Y + 40, 300, 560, 2, T, 1, '#5a3420');
  const tochas = o.tochas ?? 1, TT = [[330, hz + 200, 0.6], [760, hz + 200, 0.6], [200, Y + 120, 1], [880, Y + 120, 1]];
  for (const [x, y, s] of TT) tocha(g, x, y, o.parado ?? T, s, tochas);
  if (o.treno) treno(g, ...o.treno);
  if (o.pegadas) pegadas(g, o.pegadas);
  if (o.desfile) o.desfile(g);
  if (o.atores) o.atores(g);
  neve(g, Tn);
  const luzes = [[820, 250, 360, 0.5], [560, hz - 240, 200, 0.5], [345, hz + 210, 360, 0.6], [585, hz + 210, 360, 0.5]];
  if (tochas) for (const [x, y, s] of TT) luzes.push([x, y - 330 * s, 420 * s, 0.85 * tochas]);
  if (o.luzes) luzes.push(...o.luzes);
  noite(g, luzes, o.escuro ?? 0.72, '4,8,24');
  if (tochas) for (const [x, y, s] of TT) brilho(g, x, y - 340 * s, 260 * s, '255,150,60', 0.3 * tochas);
  if (o.frente) o.frente(g);
  neve(g, Tn, 1, true);
}
// ===================== B) A COZINHA DA POUSADA =====================
export const CHAO_K = 1560;
// o.pote 'aberto'|'fechado'|null; o.tigela 0..1 (mingau); o.relogio 'HH:MM'; o.atores; o.frente; o.fogo 0..1; o.janela (fora: neve); o.escuro
export function cozinha(g, T, o = {}) {
  const Y = CHAO_K, fogo = o.fogo ?? 1;
  const pa = g.createLinearGradient(0, 0, 0, Y); pa.addColorStop(0, '#5a3420'); pa.addColorStop(1, '#7a4a2c'); g.fillStyle = pa; g.fillRect(-10, -10, 1100, Y + 10);
  for (let x = 0; x < 1100; x += 90) { linha(g, [[x, 0], [x, Y]], 'rgba(0,0,0,.3)', 4); for (let i = 0; i < 4; i++) { const y = hash(x + i) * Y; g.strokeStyle = 'rgba(40,20,10,.25)'; g.lineWidth = 3; g.beginPath(); g.ellipse(x + 45, y, 14, 6, 0, 0, 6.3); g.stroke(); } }
  ret(g, -10, 260, 1100, 34, '#3a2214', 6);   // viga
  // janela com a noite de neve
  const jx = 620, jy = 420, jw = 300, jh = 360;
  g.save(); g.beginPath(); g.rect(jx, jy, jw, jh); g.clip(); g.translate(jx, jy); g.scale(jw / 1080, jh / 1500); ceuNeve(g, T, 900, { lua: [700, 260] }); g.fillStyle = '#c8d6ec'; g.fillRect(0, 900, 1080, 600); pinheiro(g, 200, 1100, 500, '#14283a', '#9fb2d6'); pinheiro(g, 820, 1100, 420, '#14283a', '#9fb2d6'); neve(g, T, 0.6, true); g.restore();
  ret(g, jx, jy, jw, jh, null, 10); linha(g, [[jx + jw / 2, jy], [jx + jw / 2, jy + jh]], '#4a2c1a', 12); linha(g, [[jx, jy + jh / 2], [jx + jw, jy + jh / 2]], '#4a2c1a', 12);
  ret(g, jx - 20, jy + jh, jw + 40, 26, '#4a2c1a', 6); g.fillStyle = 'rgba(230,240,255,.8)'; g.beginPath(); g.ellipse(jx + jw / 2, jy + jh - 6, jw / 2 - 10, 16, 0, Math.PI, 0); g.fill();
  // prateleira de pratos pintados (rosemaling)
  ret(g, 120, 480, 380, 18, '#3a2214', 5); ret(g, 120, 700, 380, 18, '#3a2214', 5);
  for (let i = 0; i < 4; i++) for (const yy of [400, 620]) { const px = 170 + i * 92, c = ['#2a4f86', '#8a2a24', '#2f5a48', '#c9a24a'][(i + yy) % 4]; circ(g, px, yy, 40, '#efe6d0', 5); circ(g, px, yy, 28, null, 0);
    g.fillStyle = c; for (let k = 0; k < 6; k++) { const a = k * 1.047 + i; g.beginPath(); g.ellipse(px + Math.cos(a) * 16, yy + Math.sin(a) * 16, 9, 5, a, 0, 6.3); g.fill(); } circ(g, px, yy, 7, '#c4342e', 0); }
  // relógio de parede de madeira (cuco simples)
  if (o.relogio) { const cx = 540, cy = 560; poli(g, [[cx - 70, cy - 40], [cx, cy - 120], [cx + 70, cy - 40], [cx + 70, cy + 90], [cx - 70, cy + 90]], '#6a3e22', 6); circ(g, cx, cy + 20, 46, '#f4efe0', 5);
    const [hh, mm] = o.relogio.split(':').map(Number), am = mm / 60 * 6.283, ah = ((hh % 12) + mm / 60) / 12 * 6.283;
    linha(g, [[cx, cy + 20], [cx + Math.sin(ah) * 22, cy + 20 - Math.cos(ah) * 22]], L, 7); linha(g, [[cx, cy + 20], [cx + Math.sin(am) * 34, cy + 20 - Math.cos(am) * 34]], L, 5);
    for (const d of [-20, 20]) { linha(g, [[cx + d, cy + 90], [cx + d, cy + 200]], '#c9a24a', 3); poli(g, [[cx + d - 10, cy + 200], [cx + d + 10, cy + 200], [cx + d + 6, cy + 240], [cx + d - 6, cy + 240]], '#c9a24a', 3); } }
  // lareira de pedra à esquerda
  poli(g, [[-20, 760], [300, 760], [300, Y], [-20, Y]], '#8a8478', 6);
  for (let i = 0; i < 18; i++) { const x = -10 + (i % 6) * 54 + (Math.floor(i / 6) % 2) * 24, y = 780 + Math.floor(i / 6) * 70; ret(g, x, y, 50, 60, i % 3 ? '#9a9488' : '#7a7468', 3, 8); }
  g.fillStyle = '#140a08'; g.beginPath(); g.moveTo(30, Y); g.lineTo(30, 1060); g.quadraticCurveTo(140, 960, 250, 1060); g.lineTo(250, Y); g.fill(); g.strokeStyle = L; g.lineWidth = 6; g.stroke();
  ret(g, -30, 730, 360, 40, '#4a2c1a', 6);
  if (fogo > 0) { for (let i = 0; i < 5; i++) { const fx = 70 + i * 34, h = (90 + 40 * Math.sin(T * 9 + i * 2)) * fogo; poli(g, [[fx - 24, Y - 40], [fx + 24, Y - 40], [fx + 6, Y - 40 - h], [fx, Y - 60 - h]], i % 2 ? '#ff8a2a' : '#ffb84a', 3); }
    poli(g, [[50, Y - 30], [220, Y - 50], [230, Y - 30], [60, Y - 14]], '#3a2214', 4); }
  // chão de tábuas
  const ch = g.createLinearGradient(0, Y, 0, 1920); ch.addColorStop(0, '#6a4228'); ch.addColorStop(1, '#3a2418'); g.fillStyle = ch; g.fillRect(-10, Y, 1100, 1920 - Y); ret(g, -10, Y, 1100, 10, '#2a1a10', 0);
  for (let i = -6; i < 14; i++) linha(g, [[540 + i * 70, Y], [540 + i * 160, 1920]], 'rgba(0,0,0,.28)', 3);
  if (o.mesa !== false) mesaPousada(g, 760, Y + 150, 1, o);
  if (o.atores) o.atores(g);
  const luzes = [[140, 1100, 700, 0.95 * fogo], [770, 600, 320, 0.4], [760, Y, 520, 0.55]]; if (o.luzes) luzes.push(...o.luzes);
  noite(g, luzes, o.escuro ?? 0.62, '12,6,10');
  if (fogo > 0) { brilho(g, 140, Y - 80, 420, '255,140,50', (0.3 + 0.06 * Math.sin(T * 11)) * fogo); }
  if (o.frente) o.frente(g);
}
function mesaPousada(g, x, y, s, o) {
  g.save(); g.translate(x, y); g.scale(s, s);
  for (const dx of [-230, 200]) ret(g, dx, -10, 30, 230, '#4a2c1a', 5);
  poli(g, [[-300, -40], [300, -40], [280, 20], [-280, 20]], '#b42c28', 6);
  g.save(); g.beginPath(); g.rect(-300, -40, 600, 60); g.clip(); g.fillStyle = 'rgba(255,255,255,.35)'; for (let i = -6; i < 7; i++) g.fillRect(i * 50, -40, 22, 60); g.restore();
  if (o.tigela !== undefined && o.tigela !== null) tigela(g, -120, -50, 1, o.tigela, 0);
  if (o.pote) pote(g, 110, -46, 1, o.pote === 'aberto');
  g.restore();
}
// tigela de madeira com mingau (cheia 0..1) e vapor
export function tigela(g, x, y, s = 1, cheia = 1, T = 0) {
  g.save(); g.translate(x, y); g.scale(s, s);
  g.beginPath(); g.moveTo(-70, -40); g.quadraticCurveTo(-64, 20, 0, 22); g.quadraticCurveTo(64, 20, 70, -40); g.closePath(); g.fillStyle = '#8a5a30'; g.fill(); g.strokeStyle = L; g.lineWidth = 6; g.stroke();
  for (let i = 0; i < 3; i++) linha(g, [[-52 + i * 10, -30 + i * 14], [52 - i * 10, -30 + i * 14]], 'rgba(0,0,0,.2)', 3);
  g.beginPath(); g.ellipse(0, -40, 70, 14, 0, 0, 6.3); g.fillStyle = cheia > 0.05 ? '#f0e2c0' : '#4a2c1a'; g.fill(); g.stroke();
  if (cheia > 0.05) { g.beginPath(); g.ellipse(4, -42, 18, 5, 0, 0, 6.3); g.fillStyle = '#f6c84a'; g.fill(); g.fillStyle = '#a0602a'; for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(-40 + i * 16, -40 + (i % 2) * 4, 2.5, 0, 6.3); g.fill(); }
    for (let i = 0; i < 3; i++) { const k = (T * 0.5 + i / 3) % 1; g.strokeStyle = `rgba(240,240,250,${0.4 * (1 - k)})`; g.lineWidth = 5; g.beginPath(); g.moveTo(-20 + i * 20, -50 - k * 90); g.quadraticCurveTo(-10 + i * 20 + Math.sin(T * 2 + i) * 10, -70 - k * 90, -20 + i * 20, -90 - k * 90); g.stroke(); } }
  else { reflexoMadeira(g); }
  g.restore();
}
function reflexoMadeira(g) { g.strokeStyle = 'rgba(255,230,190,.4)'; g.lineWidth = 3; g.beginPath(); g.ellipse(0, -40, 50, 8, 0, 3.4, 5.6); g.stroke(); }
// pote de manteiga de barro com tampa (aberto mostra a manteiga)
export function pote(g, x, y, s = 1, aberto = false) {
  g.save(); g.translate(x, y); g.scale(s, s);
  g.beginPath(); g.moveTo(-44, -70); g.quadraticCurveTo(-60, -10, -40, 4); g.lineTo(40, 4); g.quadraticCurveTo(60, -10, 44, -70); g.closePath(); g.fillStyle = '#c9a070'; g.fill(); g.strokeStyle = L; g.lineWidth = 6; g.stroke();
  g.fillStyle = '#2a4f86'; for (let i = 0; i < 5; i++) { g.beginPath(); g.ellipse(-30 + i * 15, -34, 5, 9, 0, 0, 6.3); g.fill(); } linha(g, [[-48, -50], [48, -50]], '#2a4f86', 4); linha(g, [[-50, -18], [50, -18]], '#2a4f86', 4);
  if (aberto) { g.beginPath(); g.ellipse(0, -70, 44, 10, 0, 0, 6.3); g.fillStyle = '#f6d36a'; g.fill(); g.stroke(); }
  else { g.beginPath(); g.ellipse(0, -72, 50, 12, 0, 0, 6.3); g.fillStyle = '#a07a50'; g.fill(); g.stroke(); circ(g, 0, -86, 10, '#a07a50', 5); }
  g.restore();
}
// sino de vaca de latão
export function sino(g, x, y, s = 1, rot = 0) {
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s);
  poli(g, [[-30, 0], [30, 0], [44, 92], [-44, 92]], '#d4a23c', 6); g.fillStyle = 'rgba(120,70,10,.35)'; g.beginPath(); g.moveTo(10, 0); g.lineTo(30, 0); g.lineTo(44, 92); g.lineTo(20, 92); g.fill();
  g.fillStyle = '#9a7428'; g.fillRect(-42, 72, 84, 8); linha(g, [[-16, 10], [-24, 74]], 'rgba(255,255,240,.75)', 7);
  g.beginPath(); g.arc(0, -6, 10, Math.PI, 0); g.strokeStyle = L; g.lineWidth = 8; g.stroke(); circ(g, 0, 98, 11, '#3a2a14', 4);
  g.restore();
}
// trenó de madeira (esconderijo)
export function treno(g, x, y, s = 1) {
  g.save(); g.translate(x, y); g.scale(s, s);
  g.strokeStyle = L; g.lineWidth = 16; g.lineCap = 'round'; g.beginPath(); g.moveTo(-320, 0); g.lineTo(260, 0); g.quadraticCurveTo(340, 0, 330, -80); g.stroke(); g.strokeStyle = '#8a8a96'; g.lineWidth = 8; g.stroke();
  for (const dx of [-240, -40, 160]) ret(g, dx, -90, 20, 90, '#4a2c1a', 5);
  poli(g, [[-300, -260], [240, -260], [280, -90], [-300, -90]], '#8a2a24', 7);
  g.save(); g.beginPath(); g.rect(-300, -260, 580, 170); g.clip(); g.strokeStyle = '#e0b24a'; g.lineWidth = 5; for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(-200 + i * 110, -180, 30, 0, 6.3); g.stroke(); } g.restore();
  poli(g, [[-310, -270], [250, -270], [260, -250], [-310, -250]], '#eef3fb', 4);
  g.restore();
}
// pegadas na neve: casco fendido e pé humano alternados ao longo de uma linha [[x,y,s]...]
export function pegadas(g, lista) {
  lista.forEach(([x, y, s], i) => { g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = 'rgba(60,80,130,.55)';
    if (i % 2 === 0) { g.beginPath(); g.ellipse(-12, 0, 12, 22, -0.1, 0, 6.3); g.fill(); g.beginPath(); g.ellipse(12, 0, 12, 22, 0.1, 0, 6.3); g.fill(); }
    else { g.beginPath(); g.ellipse(0, 6, 16, 26, 0, 0, 6.3); g.fill(); for (let k = 0; k < 5; k++) { g.beginPath(); g.arc(-16 + k * 8, -26 - (k === 0 ? 4 : 0), 5, 0, 6.3); g.fill(); } }
    g.restore(); });
}
// fantasiado do desfile (perchten/krampus de festa): silhueta de pelo com máscara de chifres segurando tocha. o.semMascara: rosto humano, máscara na mão
export function fantasiado(g, x, y, s, T, o = {}) {
  g.save(); g.translate(x, y); g.scale(s, s); const b = Math.sin(T * 4 + x) * 6, C = o.cor || '#160e12';
  g.fillStyle = C; g.beginPath(); g.moveTo(-90, 0); for (let i = 0; i <= 12; i++) { const u = i / 12; g.lineTo(-90 + u * 180 + (i % 2 ? 0 : 0), (i % 2 ? -30 : 0)); } g.lineTo(80, -420); g.lineTo(-80, -420); g.closePath(); g.fill();
  for (let i = 0; i < 14; i++) { const yy = -400 + i * 28, ww = 92 + (i % 3) * 8; g.beginPath(); g.moveTo(-ww, yy); g.lineTo(-ww - 18, yy + 22); g.lineTo(-ww + 6, yy + 20); g.fill(); g.beginPath(); g.moveTo(ww, yy); g.lineTo(ww + 18, yy + 22); g.lineTo(ww - 6, yy + 20); g.fill(); }
  g.translate(0, b);
  if (!o.semMascara) { g.beginPath(); g.ellipse(0, -470, 62, 74, 0, 0, 6.3); g.fill();
    for (const sd of [-1, 1]) { g.strokeStyle = o.chifre || '#3a2e2a'; g.lineWidth = 18; g.lineCap = 'round'; g.beginPath(); g.moveTo(sd * 30, -520); g.quadraticCurveTo(sd * 80, -640, sd * 150, -610); g.stroke(); }
    if (o.olhos) { brilho(g, -22, -480, 26, '255,60,30', 0.9 * o.olhos); brilho(g, 22, -480, 26, '255,60,30', 0.9 * o.olhos); circ(g, -22, -480, 6, '#ff8a4a', 0); circ(g, 22, -480, 6, '#ff8a4a', 0); } }
  else { circ(g, 0, -470, 50, C, 0); g.beginPath(); g.ellipse(0, -506, 58, 18, 0, 0, 6.3); g.fill();
    g.save(); g.translate(-120, -260); g.rotate(-0.5); g.beginPath(); g.ellipse(0, 0, 46, 56, 0, 0, 6.3); g.fill(); g.strokeStyle = C; g.lineWidth = 12; g.beginPath(); g.moveTo(-20, -40); g.quadraticCurveTo(-60, -110, -110, -90); g.moveTo(20, -40); g.quadraticCurveTo(50, -110, 100, -90); g.stroke(); g.restore(); }
  if (o.tocha !== false) { g.strokeStyle = C; g.lineWidth = 30; g.beginPath(); g.moveTo(80, -380); g.lineTo(150, -470); g.stroke(); g.restore(); tocha(g, x + 150 * s, y + (b - 330) * s, T, 0.75 * s); return; }
  g.restore();
}
// ===================== C) O CELEIRO (vermelho escandinavo) =====================
export const CHAO_C = 1460;
// o.tigela 0..1 (mingau) | null; o.atores; o.frente; o.escuro; o.parado
export function celeiro(g, T, o = {}) {
  const hz = 1080, Y = CHAO_C, Tn = o.parado ?? T;
  ceuNeve(g, Tn, hz, { lua: [200, 300] });
  for (let i = 0; i < 12; i++) pinheiro(g, 40 + i * 90 + hash(i * 5) * 30, hz + 30, 160 + hash(i * 2) * 80, '#102434', '#90a6cc', 0.6);
  const X0 = 210, X1 = 930, TOP = 640;
  ret(g, X0, TOP, X1 - X0, Y - TOP, '#8a2a22', 7);
  g.save(); g.beginPath(); g.rect(X0, TOP, X1 - X0, Y - TOP); g.clip(); for (let x = X0 + 36; x < X1; x += 36) linha(g, [[x, TOP], [x, Y]], 'rgba(0,0,0,.3)', 4); for (let i = 0; i < 30; i++) { g.fillStyle = 'rgba(255,255,255,.05)'; g.fillRect(X0 + hash(i) * 700, TOP + hash(i * 3) * 800, 8, 60); } g.restore();
  poli(g, [[X0 - 60, TOP + 10], [570, 380], [X1 + 60, TOP + 10]], '#3a2a2a', 7);
  poli(g, [[X0 - 70, TOP + 4], [570, 360], [X1 + 70, TOP + 4], [X1 + 50, TOP + 26], [570, 400], [X0 - 50, TOP + 26]], '#eef3fb', 6);
  // portas grandes com X, moldura branca
  ret(g, 400, 940, 340, Y - 940, '#7a2420', 7); for (const [a, b] of [[400, 570], [570, 740]]) { ret(g, a, 940, b - a, Y - 940, null, 7); linha(g, [[a + 10, 950], [b - 10, Y - 10]], '#efe6d2', 12); linha(g, [[b - 10, 950], [a + 10, Y - 10]], '#efe6d2', 12); }
  ret(g, 390, 930, 360, 18, '#efe6d2', 5); ret(g, 490, 660, 160, 140, '#1a1420', 6); linha(g, [[570, 660], [570, 800]], '#efe6d2', 8); linha(g, [[490, 730], [650, 730]], '#efe6d2', 8);
  ret(g, 840, 980, 26, 60, '#2a2226', 4); circ(g, 853, 1056, 20, '#ffcf7a', 5); brilho(g, 853, 1056, 160, '255,180,90', 0.5);   // lampião
  const ch = g.createLinearGradient(0, Y, 0, 1920); ch.addColorStop(0, '#b4c4de'); ch.addColorStop(1, '#e6edf8'); g.fillStyle = ch; g.fillRect(-10, Y - 20, 1100, 1940 - Y);
  g.fillStyle = '#eef3fb'; g.beginPath(); g.moveTo(-10, Y - 10); for (let x = 0; x <= 1100; x += 60) g.quadraticCurveTo(x + 30, Y - 30 - hash(x) * 20, x + 60, Y - 10); g.lineTo(1100, Y + 30); g.lineTo(-10, Y + 30); g.fill();
  // cerca de madeira na neve
  for (let x = -20; x < 1100; x += 110) { ret(g, x, Y + 40, 22, 160, '#5a3a22', 5); poli(g, [[x - 4, Y + 40], [x + 26, Y + 40], [x + 22, Y + 28], [x, Y + 28]], '#eef3fb', 3); } ret(g, -20, Y + 80, 1120, 16, '#5a3a22', 5); ret(g, -20, Y + 150, 1120, 16, '#5a3a22', 5);
  if (o.tigela !== undefined && o.tigela !== null) tigela(g, 570, Y + 330, 1.1, o.tigela, T);
  if (o.atores) o.atores(g);
  neve(g, Tn);
  noite(g, [[200, 300, 360, 0.5], [853, 1056, 520, 0.95], [570, Y + 300, 380, 0.5], ...(o.luzes || [])], o.escuro ?? 0.7, '4,8,24');
  if (o.frente) o.frente(g);
  neve(g, Tn, 1, true);
}
// ===================== D) A PORTA (de dentro da pousada olhando para fora) =====================
// o.maos {k: 0 firme .. 1 escorregou}; o.fora(g) desenha o que está lá fora (escuro); o.parado
export function porta(g, T, o = {}) {
  const Tn = o.parado ?? T;
  g.fillStyle = '#0a1024'; g.fillRect(-10, -10, 1100, 1940);
  g.save(); g.beginPath(); g.rect(300, 300, 480, 1400); g.clip(); ceuNeve(g, Tn, 900, { lua: false }); g.fillStyle = '#9fb2d6'; g.fillRect(0, 900, 1080, 1100); for (let i = 0; i < 6; i++) pinheiro(g, 280 + i * 110, 960, 220, '#102434', '#90a6cc', 0.6);
  if (o.fora) o.fora(g); neve(g, Tn, 0.8); g.restore();
  const pa = g.createLinearGradient(0, 0, 1080, 0); pa.addColorStop(0, '#7a4a2c'); pa.addColorStop(0.3, '#5a3420'); pa.addColorStop(0.7, '#5a3420'); pa.addColorStop(1, '#7a4a2c');
  g.fillStyle = pa; g.beginPath(); g.rect(-10, -10, 1100, 1940); g.rect(780, 300, -480, 1400); g.fill('evenodd');
  for (let x = 0; x < 1100; x += 90) { if (x > 290 && x < 790) continue; linha(g, [[x, 0], [x, 1920]], 'rgba(0,0,0,.28)', 4); }
  ret(g, 250, 250, 580, 50, '#3a2214', 7); ret(g, 250, 250, 50, 1500, '#4a2c1a', 7); ret(g, 780, 250, 50, 1500, '#4a2c1a', 7); ret(g, 230, 1700, 620, 40, '#3a2214', 7);
  g.fillStyle = '#6a4228'; g.fillRect(-10, 1740, 1100, 200);
  if (o.maos) { const k = o.maos.k || 0;
    for (const s of [-1, 1]) { const bx = s < 0 ? 300 : 780, y = 1180 + k * 160 + (s > 0 ? 30 : 0), dx = -s * (10 + k * 70);
      g.save(); g.translate(bx + dx, y); g.scale(-s, 1);
      for (let i = 0; i < 4; i++) { const yy = -54 + i * 30, len = 64 - k * 40 - (i === 3 ? 12 : 0); g.lineCap = 'round'; g.strokeStyle = L; g.lineWidth = 34; g.beginPath(); g.moveTo(10, yy); g.lineTo(-len, yy + k * 8); g.stroke(); g.strokeStyle = '#e8b48a'; g.lineWidth = 22; g.stroke();
        g.fillStyle = '#f6e6d8'; g.beginPath(); g.ellipse(-len + 4, yy + k * 8, 7, 5, 0, 0, 6.3); g.fill(); }
      g.restore(); } }
  noite(g, [[540, 1000, 900, 0.75], [540, 1400, 500, 0.5]], o.escuro ?? 0.45, '10,6,12');
  brilho(g, 540, 1500, 600, '255,160,80', 0.18);
  if (o.frente) o.frente(g);
}
// ===================== E) A FLORESTA DE PINHEIROS =====================
export function floresta(g, T, o = {}) {
  const hz = 1100;
  ceuNeve(g, T, hz, { lua: [760, 300] });
  for (let i = 0; i < 16; i++) pinheiro(g, -40 + i * 75 + hash(i * 3) * 30, hz + 40, 300 + hash(i) * 150, '#0e2030', '#7a92bc', 0.7);
  const ch = g.createLinearGradient(0, hz, 0, 1920); ch.addColorStop(0, '#8ea2c6'); ch.addColorStop(1, '#d8e2f2'); g.fillStyle = ch; g.fillRect(-10, hz + 30, 1100, 1920 - hz);
  if (o.atores) o.atores(g);
  for (let i = 0; i < 9; i++) { const x = hash(i * 7 + 1) * 1080, y = 1250 + i * 75; g.fillStyle = '#b8c8e4'; g.beginPath(); g.ellipse(x, y, 90 + hash(i) * 60, 22, 0, 0, 6.3); g.fill(); }   // montinhos de neve
  for (const [x, h] of [[-60, 1150], [1140, 1200]]) pinheiro(g, x, 1960, h, '#08141e', '#6a80a8');
  // raios de lua entre as árvores
  g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 3; i++) { const x = 380 + i * 160; const gr = g.createLinearGradient(x, 300, x - 200, 1800); gr.addColorStop(0, 'rgba(150,180,240,.10)'); gr.addColorStop(1, 'rgba(150,180,240,0)'); g.fillStyle = gr; g.beginPath(); g.moveTo(x, 300); g.lineTo(x + 60, 300); g.lineTo(x - 140, 1800); g.lineTo(x - 260, 1800); g.fill(); } g.restore();
  neve(g, T);
  noite(g, [[760, 300, 420, 0.5], [540, 1400, 700, 0.4], ...(o.luzes || [])], o.escuro ?? 0.74, '4,8,24');
  neve(g, T, 1, true);
}
