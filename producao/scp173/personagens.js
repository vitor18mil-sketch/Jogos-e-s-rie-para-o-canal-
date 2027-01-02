// Personagens (desenho vetorial nosso). Base da Fita 01 + funcionários de macacão laranja do vídeo SCP-173.
// Origem (0,0) = centro do rosto; cabeça ≈ 340 × 560 px com k = 1. Luz: fluorescente de cima (amarelada).
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const LINHA = '#1e140c';

export const THEO = { tipo: 'theo', pele: '#8a5a3c', peleS: '#5e3a25', peleL: '#b07c55', cab: '#17100c', iris: '#3b2416',
  roupa: '#3a3e45', roupaS: '#272a30', roupaL: '#555a63' };
export const LUCAS = { tipo: 'lucas', pele: '#d6a57f', peleS: '#a97554', peleL: '#f0c9a2', cab: '#5e3f25', iris: '#4f6a45',
  gorro: '#6a1c22', gorroS: '#4a1217', roupa: '#3f5f88', roupaS: '#2b4466', roupaL: '#6585ad' };
export const LADRAO = { ...LUCAS, tipo: 'ladrao', pele: '#bdb7a2', peleS: '#8a846f', peleL: '#dcd7c2', iris: '#2c2a22' };
// funcionários (macacão laranja): RAFA (homem, cabelo raspado, barba curta) e NINA (mulher, cabelo preso)
export const RAFA = { tipo: 'rafa', macacao: true, pele: '#a8714c', peleS: '#76492d', peleL: '#c99470', cab: '#1a120d', iris: '#3a2416',
  roupa: '#c8622a', roupaS: '#8e3f17', roupaL: '#e4854a', cracha: 'D-4471' };
export const NINA = { tipo: 'nina', macacao: true, pele: '#e0b394', peleS: '#b0806a', peleL: '#f3d2b8', cab: '#2a1a12', iris: '#4d3a26',
  roupa: '#c8622a', roupaS: '#8e3f17', roupaL: '#e4854a', cracha: 'D-5390' };

function forma(g, pts) { g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) { const p = pts[i]; if (p.length === 2) g.lineTo(p[0], p[1]); else g.bezierCurveTo(p[0], p[1], p[2], p[3], p[4], p[5]); } g.closePath(); }
function contorno(g, w = 6) { g.strokeStyle = LINHA; g.lineWidth = w; g.stroke(); }

// ---------------- corpo (ombros e roupa) ----------------
function corpo(g, P, o) {
  const { T = 0, resp = 0 } = o;
  g.save(); g.translate(0, resp);
  const tronco = () => forma(g, [[-360, 1000], [-352, 470], [-344, 360, -220, 318, -90, 306], [90, 306], [220, 318, 344, 360, 352, 470], [360, 1000]]);
  tronco(); g.fillStyle = P.roupa; g.fill();
  g.save(); tronco(); g.clip();
  g.fillStyle = P.roupaS; g.beginPath(); g.moveTo(120, 306); g.bezierCurveTo(260, 340, 330, 420, 340, 520); g.lineTo(360, 1000); g.lineTo(170, 1000); g.closePath(); g.fill();
  const lz = g.createLinearGradient(0, 300, 0, 520); lz.addColorStop(0, 'rgba(255,236,170,.28)'); lz.addColorStop(1, 'rgba(255,236,170,0)'); g.fillStyle = lz; g.fillRect(-400, 300, 800, 220);
  if (P.tipo === 'theo') {   // moletom: costura raglan, bolso canguru, cordões
    g.strokeStyle = P.roupaS; g.lineWidth = 5; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 120, 320); g.quadraticCurveTo(s * 230, 420, s * 300, 620); g.stroke(); }
    g.strokeStyle = 'rgba(20,22,26,.6)'; g.lineWidth = 4; g.beginPath(); g.moveTo(-190, 820); g.quadraticCurveTo(0, 790, 190, 820); g.stroke();
  } else if (P.macacao) {    // macacão: gola larga, zíper, bolso com crachá, costuras
    g.fillStyle = P.roupaS; forma(g, [[-96, 306], [0, 430], [96, 306], [60, 306], [0, 380], [-60, 306]]); g.fill();
    g.fillStyle = P.peleS; forma(g, [[-60, 306], [0, 380], [60, 306]]); g.fill();
    for (const s of [-1, 1]) { forma(g, [[s * 70, 296], [s * 230, 326], [s * 170, 420], [s * 20, 440]]); g.fillStyle = P.roupaL; g.fill(); contorno(g, 5); }
    g.strokeStyle = '#3a3a3a'; g.lineWidth = 7; g.beginPath(); g.moveTo(0, 440); g.lineTo(0, 1000); g.stroke();
    g.strokeStyle = '#9a9a9a'; g.lineWidth = 2; g.setLineDash([4, 6]); g.beginPath(); g.moveTo(0, 440); g.lineTo(0, 1000); g.stroke(); g.setLineDash([]);
    g.strokeStyle = P.roupaS; g.lineWidth = 3; g.setLineDash([8, 7]); for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 120, 320); g.quadraticCurveTo(s * 240, 420, s * 300, 640); g.stroke(); } g.setLineDash([]);
    g.fillStyle = P.roupaS; g.fillRect(-250, 560, 150, 130); g.strokeStyle = 'rgba(60,25,8,.8)'; g.lineWidth = 4; g.strokeRect(-250, 560, 150, 130);
    g.fillStyle = '#e9e6dc'; g.fillRect(-236, 520, 122, 76); g.strokeStyle = '#555'; g.lineWidth = 3; g.strokeRect(-236, 520, 122, 76);
    g.fillStyle = '#222'; g.font = 'bold 26px monospace'; g.textAlign = 'center'; g.fillText(P.cracha, -175, 568); g.fillRect(-220, 578, 90, 6);
  } else {                   // jaqueta jeans: camiseta clara por dentro, lapelas, costuras duplas laranja, botões
    g.fillStyle = '#d9d4c6'; forma(g, [[-110, 306], [0, 420], [110, 306], [70, 1000], [-70, 1000]]); g.fill();
    g.fillStyle = 'rgba(120,110,95,.35)'; g.beginPath(); g.moveTo(-60, 306); g.quadraticCurveTo(0, 360, 60, 306); g.lineTo(60, 330); g.quadraticCurveTo(0, 380, -60, 330); g.fill();
    for (const s of [-1, 1]) {
      forma(g, [[s * 92, 300], [s * 200, 330], [s * 175, 470], [s * 118, 560], [s * 80, 420]]); g.fillStyle = P.roupaL; g.fill(); contorno(g, 5);
      g.strokeStyle = '#c9864a'; g.lineWidth = 2.5; g.setLineDash([9, 7]); g.beginPath(); g.moveTo(s * 112, 600); g.lineTo(s * 112, 1000); g.moveTo(s * 160, 640); g.lineTo(s * 290, 640); g.stroke(); g.setLineDash([]);
      g.fillStyle = '#c0a272'; g.beginPath(); g.arc(s * 128, 700, 9, 0, 6.28); g.fill();
    }
  }
  g.restore(); tronco(); contorno(g, 6);
  if (P.tipo === 'theo') for (const s of [-1, 1]) { const bal = Math.sin(T * 1.7 + s) * 6;   // cordões do capuz
    g.strokeStyle = '#c9c6bd'; g.lineWidth = 9; g.beginPath(); g.moveTo(s * 70, 350); g.quadraticCurveTo(s * 80 + bal, 480, s * 74 + bal, 600); g.stroke();
    g.fillStyle = '#8c8a84'; g.fillRect(s * 74 + bal - 7, 598, 14, 34); }
  // pescoço
  forma(g, [[-62, 150], [-70, 310], [-20, 345, 20, 345, 70, 310], [62, 150]]); g.fillStyle = P.peleS; g.fill(); contorno(g, 5);
  g.restore();
}

// ---------------- cabeça ----------------
function cabecaForma(g, alt = 1) { forma(g, [[0, -285], [110, -285, 170, -210, 170, -80], [170, 0, 162, 70 * alt, 140, 140 * alt], [115, 205 * alt, 70, 255 * alt, 0, 268 * alt], [-70, 255 * alt, -115, 205 * alt, -140, 140 * alt], [-162, 70 * alt, -170, 0, -170, -80], [-170, -210, -110, -285, 0, -285]]); }

export function pessoa(g, P, o) {
  const { x, y, k = 1, T = 0, medo = 0.4, panico = 0, olhar = [0, 0], vira = 0, inc = 0, pisca = 0, fala = 0, agudo = 0, tremor = 0, sorriso = 0, ofego = 0 } = o;
  const ladrao = P.tipo === 'ladrao', alt = ladrao ? 1.3 : 1;
  const tr = tremor ? [Math.sin(T * 47) * 3 * tremor, Math.cos(T * 39) * 2 * tremor] : [0, 0];
  const resp = ladrao ? 0 : Math.sin(T * (2.1 + 2.5 * panico)) * (4 + 5 * panico);
  g.save(); g.translate(x + tr[0], y + tr[1]); g.scale(k, k); g.lineJoin = 'round'; g.lineCap = 'round';
  const fx = vira * 34;
  // capuz (atrás da cabeça)
  if (P.tipo === 'theo') { g.save(); g.translate(fx * 0.3, 0);
    forma(g, [[-250, 330], [-262, 40], [-268, -250, -120, -380, 10, -378], [150, -380, 270, -250, 258, 40], [250, 330]]); g.fillStyle = P.roupa; g.fill(); contorno(g, 6);
    g.fillStyle = '#121316'; g.beginPath(); g.ellipse(0, -30, 212, 312, 0, 0, 6.28); g.fill(); g.restore(); }
  corpo(g, P, { T, resp: resp * 0.6 });
  g.rotate(inc);
  if (P.tipo === 'lucas' || ladrao || P.macacao) for (const s of [-1, 1]) {   // orelhas
    g.beginPath(); g.ellipse(s * 166 - fx * 0.5, -10, 24, 46, s * 0.12, 0, 6.28); g.fillStyle = s > 0 ? P.peleS : P.pele; g.fill(); contorno(g, 5); }
  // rosto
  cabecaForma(g, alt); g.fillStyle = P.pele; g.fill();
  g.save(); cabecaForma(g, alt); g.clip();
  g.fillStyle = P.peleS; g.beginPath(); g.moveTo(70 + fx, -285); g.bezierCurveTo(140 + fx, -120, 110 + fx, 60, 30 + fx, 300); g.lineTo(220, 300); g.lineTo(220, -285); g.closePath(); g.globalAlpha = 0.75; g.fill(); g.globalAlpha = 1;
  // luz de cima: testa e nariz claros, olhos e queixo no escuro
  let lg = g.createLinearGradient(0, -290, 0, 300); lg.addColorStop(0, 'rgba(255,238,175,.42)'); lg.addColorStop(0.35, 'rgba(255,238,175,.08)'); lg.addColorStop(0.62, 'rgba(30,20,8,.05)'); lg.addColorStop(1, 'rgba(30,20,8,.45)');
  g.fillStyle = lg; g.fillRect(-220, -300, 440, 620);
  g.fillStyle = ladrao ? 'rgba(30,28,20,.6)' : 'rgba(40,25,12,.3)'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(s * 66 + fx, -14, ladrao ? 70 : 62, (ladrao ? 52 : 40) + 10 * medo, 0, 0, 6.28); g.fill(); }   // órbitas
  g.fillStyle = 'rgba(40,25,12,.35)'; g.beginPath(); g.ellipse(fx * 0.8, 255 * alt, 130, 46, 0, 0, 6.28); g.fill();
  g.fillStyle = P.peleL; g.globalAlpha = 0.55; g.beginPath(); g.ellipse(fx * 0.6 - 10, -190, 90, 40, 0, 0, 6.28); g.fill(); g.beginPath(); g.ellipse(fx + 10, 20, 14, 46, 0, 0, 6.28); g.fill(); g.globalAlpha = 1;
  if (P.tipo === 'lucas') { const R = mulberry(5); g.fillStyle = 'rgba(140,80,45,.55)'; for (let i = 0; i < 46; i++) { const s = R() < 0.5 ? -1 : 1; g.beginPath(); g.arc(s * (40 + R() * 80) + fx, 30 + R() * 60 - Math.abs(R() * 20), 2 + R() * 2.5, 0, 6.28); g.fill(); } }
  if (P.tipo === 'theo') { const R = mulberry(9); g.fillStyle = 'rgba(25,15,10,.35)'; for (let i = 0; i < 160; i++) { const a = R() * Math.PI, r = 120 + R() * 30; g.fillRect(Math.cos(a) * r * 0.9 + fx * 0.8, 120 + Math.sin(a) * r * 0.85, 2, 3); } }
  if (ladrao) {   // pele que não serve: dobras no queixo e nas bochechas, costura na linha do cabelo
    g.strokeStyle = 'rgba(90,85,65,.7)'; g.lineWidth = 4;
    for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 150, 120); g.quadraticCurveTo(s * 120, 230, s * 40, 280); g.stroke(); g.beginPath(); g.moveTo(s * 130, 60); g.quadraticCurveTo(s * 100, 140, s * 110, 200); g.stroke(); }
    g.strokeStyle = 'rgba(110,40,40,.6)'; g.lineWidth = 3; g.beginPath(); g.moveTo(-160, -150); g.quadraticCurveTo(0, -200, 160, -150); g.stroke();
    for (let i = -150; i <= 150; i += 22) { g.beginPath(); g.moveTo(i, -168 - (1 - (i / 160) ** 2) * 18); g.lineTo(i + 6, -152 - (1 - (i / 160) ** 2) * 18); g.stroke(); }
  }
  g.restore();
  cabecaForma(g, alt); contorno(g, 6);
  // olhos
  const lag = o.lagrima ?? 0;
  const abre = ladrao ? 1 : (1 - pisca) * (1 - 0.25 * lag), ry = (ladrao ? 24 : 20) + 9 * medo + 6 * panico;
  for (const s of [-1, 1]) { const ex = s * 64 + fx, ey = -18;
    const olho = () => { g.beginPath(); g.moveTo(ex - 42, ey + 2); g.bezierCurveTo(ex - 24, ey - ry * 1.5, ex + 24, ey - ry * 1.5, ex + 42, ey - 2 * s); g.bezierCurveTo(ex + 24, ey + ry * 1.2, ex - 24, ey + ry * 1.2, ex - 42, ey + 2); g.closePath(); };
    g.save(); olho(); g.clip(); g.fillStyle = ladrao ? '#d9d4ad' : '#e6e0d2'; g.fillRect(ex - 50, ey - 50, 100, 100);
    if (lag > 0) { const rg = g.createRadialGradient(ex, ey, 10, ex, ey, 46); rg.addColorStop(0, 'rgba(200,60,50,0)'); rg.addColorStop(1, `rgba(200,60,50,${0.75 * lag})`); g.fillStyle = rg; g.fillRect(ex - 50, ey - 50, 100, 100); }
    const ix = ex + olhar[0] * 18 + fx * 0.1, iy = ey + olhar[1] * 9, ir = ladrao ? 11 : 17 - 3 * panico, pr = ladrao ? 3 : 8 - 4 * panico;
    g.fillStyle = P.iris; g.beginPath(); g.arc(ix, iy, ir, 0, 6.28); g.fill(); g.fillStyle = '#080504'; g.beginPath(); g.arc(ix, iy, pr, 0, 6.28); g.fill();
    if (!ladrao) { g.fillStyle = '#fffbe8'; g.beginPath(); g.arc(ix - 6, iy - 7, 4.5, 0, 6.28); g.fill(); }
    g.fillStyle = 'rgba(40,22,12,.4)'; g.fillRect(ex - 50, ey - 50, 100, 24);
    if (abre < 1) { g.fillStyle = P.pele; g.fillRect(ex - 50, ey - ry * 1.3, 100, ry * 2.6 * (1 - abre)); }
    g.restore();
    g.strokeStyle = LINHA; g.lineWidth = 7; g.beginPath(); g.moveTo(ex - 44, ey + 2); g.bezierCurveTo(ex - 24, ey - ry * 1.5, ex + 24, ey - ry * 1.5, ex + 46, ey - 4); g.lineTo(ex + 54, ey - 10); g.stroke();
    g.lineWidth = 3; g.beginPath(); g.moveTo(ex - 38, ey + 6); g.bezierCurveTo(ex - 20, ey + ry * 1.1, ex + 20, ey + ry * 1.1, ex + 40, ey + 2); g.stroke();
    g.strokeStyle = 'rgba(50,28,16,.6)'; g.lineWidth = 3; g.beginPath(); g.moveTo(ex - 36, ey - ry * 0.9 - 8); g.quadraticCurveTo(ex, ey - ry * 1.55 - 12, ex + 38, ey - ry * 0.9 - 10); g.stroke();
    g.strokeStyle = 'rgba(50,28,16,.45)'; g.beginPath(); g.moveTo(ex - 30, ey + ry * 1.1 + 10); g.quadraticCurveTo(ex, ey + ry * 1.1 + 20, ex + 30, ey + ry * 1.1 + 8); g.stroke();   // olheira
  }
  // sobrancelhas
  const cabBrow = P.tipo === 'lucas' || ladrao ? '#4a311c' : P.cab;
  for (const s of [-1, 1]) { const m = ladrao ? 0 : medo, ix = s * (24 - 4 * m) + fx, iy = -64 - 26 * m - 8 * panico - (ladrao ? 14 : 0), ox = s * 112 + fx, oy = -68 + 10 * m - (ladrao ? 14 : 0);
    g.fillStyle = cabBrow; g.beginPath(); g.moveTo(ix, iy + 2); g.quadraticCurveTo((ix + ox) / 2, Math.min(iy, oy) - 10, ox, oy + 2); g.lineTo(ox - s * 6, oy + 12); g.quadraticCurveTo((ix + ox) / 2, Math.min(iy, oy) + 3, ix, iy + 17); g.closePath(); g.fill();
    if (m > 0.5) { g.strokeStyle = 'rgba(60,32,20,.5)'; g.lineWidth = 3; g.beginPath(); g.moveTo(fx + s * 8, -90 - 20 * m); g.lineTo(fx + s * 14, -72 - 20 * m); g.stroke(); } }
  if (P.tipo === 'theo') { g.save(); g.translate(-88 + fx, -96 - 20 * medo); g.rotate(-0.25); g.fillStyle = '#d8c3a0'; g.fillRect(-34, -13, 68, 26); g.strokeStyle = 'rgba(90,70,45,.8)'; g.lineWidth = 3; g.strokeRect(-34, -13, 68, 26);
    g.fillStyle = 'rgba(150,120,90,.5)'; for (let i = -24; i <= 24; i += 8) for (let j = -6; j <= 6; j += 6) g.fillRect(i, j, 2, 2); g.fillStyle = 'rgba(120,30,25,.45)'; g.fillRect(-6, -6, 12, 12); g.restore(); }
  // nariz
  g.strokeStyle = LINHA; g.lineWidth = 5; g.beginPath(); g.moveTo(fx + 8, -30); g.quadraticCurveTo(fx + 22, 40, fx + 26, 64); g.quadraticCurveTo(fx + 20, 80, fx + 4, 78); g.stroke();
  g.lineWidth = 4; g.beginPath(); g.moveTo(fx - 30, 70); g.quadraticCurveTo(fx - 22, 82, fx - 10, 78); g.stroke();
  g.fillStyle = 'rgba(40,20,12,.55)'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(fx + s * 14, 74, 7, 4, 0, 0, 6.28); g.fill(); }
  // boca
  const mx = fx * 0.8, my = 152 * alt;
  if (ladrao && sorriso > 0) {   // sorriso largo demais
    const L = 120 + 60 * sorriso, ab = 10 + 40 * clamp(fala * 1.2) + 14 * sorriso;
    const bo = () => { g.beginPath(); g.moveTo(mx - L / 2, my - 22 * sorriso); g.quadraticCurveTo(mx, my + 8, mx + L / 2, my - 22 * sorriso); g.quadraticCurveTo(mx, my + ab * 1.6, mx - L / 2, my - 22 * sorriso); g.closePath(); };
    bo(); g.fillStyle = '#1a0807'; g.fill(); g.save(); bo(); g.clip(); g.fillStyle = '#e2dcc0';
    for (let i = -7; i <= 7; i++) { const tx = mx + i * L / 15; g.beginPath(); g.moveTo(tx - L / 32, my - 30); g.lineTo(tx + L / 32, my - 30); g.lineTo(tx, my + 4 + 6 * (1 - Math.abs(i) / 7)); g.fill(); }
    g.restore(); bo(); contorno(g, 5);
    g.strokeStyle = 'rgba(80,75,58,.7)'; g.lineWidth = 4; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(mx + s * L / 2, my - 22 * sorriso); g.quadraticCurveTo(mx + s * (L / 2 + 18), my - 50, mx + s * (L / 2 + 10), my - 80); g.stroke(); }
  } else {
    const ab = clamp(Math.max(fala * 1.1, ofego * (0.3 + 0.15 * Math.sin(T * 9)))), larg = 74 - 24 * clamp(agudo * 4) * ab, h = 4 + 52 * ab, cai = 8 * medo;
    if (ab < 0.08) { g.strokeStyle = LINHA; g.lineWidth = 6; g.beginPath(); g.moveTo(mx - larg / 2, my + cai); g.quadraticCurveTo(mx, my - 4, mx + larg / 2, my + cai); g.stroke(); }
    else { const bo = () => { g.beginPath(); g.moveTo(mx - larg / 2, my + cai); g.quadraticCurveTo(mx, my - h * 0.3, mx + larg / 2, my + cai); g.quadraticCurveTo(mx + larg * 0.42, my + h * 0.95, mx, my + h); g.quadraticCurveTo(mx - larg * 0.42, my + h * 0.95, mx - larg / 2, my + cai); g.closePath(); };
      bo(); g.fillStyle = '#250b09'; g.fill(); g.save(); bo(); g.clip(); if (ab > 0.2) { g.fillStyle = '#e4ded0'; g.fillRect(mx - larg, my - h * 0.3, larg * 2, h * 0.3 + 4); }
      if (ab > 0.4) { g.fillStyle = '#9b434b'; g.beginPath(); g.ellipse(mx, my + h, larg * 0.36, h * 0.32, 0, 0, 6.28); g.fill(); } g.restore(); bo(); contorno(g, 5); }
    g.strokeStyle = 'rgba(90,45,30,.55)'; g.lineWidth = 5; g.beginPath(); g.moveTo(mx - 18, my + 30 + 30 * ab); g.quadraticCurveTo(mx, my + 36 + 30 * ab, mx + 18, my + 30 + 30 * ab); g.stroke();
  }
  // cabelo / gorro
  if (P.tipo === 'theo') {
    const R = mulberry(3); for (let i = 0; i < 26; i++) { const a = -2.75 + i * (2.4 / 25), rx = 170, cx = Math.cos(a) * rx + fx * 0.4, cy = -60 + Math.sin(a) * 250 + R() * 16, r = 26 + R() * 12;
      g.fillStyle = P.cab; g.beginPath(); g.arc(cx, cy, r, 0, 6.28); g.fill(); g.strokeStyle = LINHA; g.lineWidth = 4; g.stroke();
      g.strokeStyle = 'rgba(150,130,100,.45)'; g.lineWidth = 3; g.beginPath(); g.arc(cx - 4, cy - 4, r * 0.55, 3.6, 5.2); g.stroke(); }
    g.save(); g.translate(fx * 0.3, 0); g.strokeStyle = P.roupaL; g.lineWidth = 34; g.beginPath(); g.ellipse(0, -30, 228, 326, 0, Math.PI * 1.08, Math.PI * 1.92); g.stroke();
    g.strokeStyle = LINHA; g.lineWidth = 5; g.beginPath(); g.ellipse(0, -30, 246, 343, 0, Math.PI * 1.06, Math.PI * 1.94); g.stroke(); g.beginPath(); g.ellipse(0, -30, 211, 309, 0, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); g.restore();
  } else if (P.tipo === 'rafa') {   // cabelo raspado + barba curta
    const cabelo = () => forma(g, [[-170, -60], [-172, -200, -110, -292, 0, -292], [110, -292, 172, -200, 170, -60], [150, -110], [120, -150], [60, -168, -60, -168, -120, -150], [-150, -110]]);
    cabelo(); g.fillStyle = P.cab; g.globalAlpha = 0.92; g.fill(); g.globalAlpha = 1;
    g.save(); cabelo(); g.clip(); const R = mulberry(12); g.fillStyle = 'rgba(120,100,80,.35)'; for (let i = 0; i < 500; i++) g.fillRect(-170 + R() * 340, -292 + R() * 240, 2, 2);
    g.fillStyle = 'rgba(255,240,200,.12)'; g.beginPath(); g.ellipse(-20, -250, 90, 30, 0, 0, 6.28); g.fill(); g.restore();
    g.save(); cabecaForma(g, 1); g.clip(); const R2 = mulberry(21); g.fillStyle = 'rgba(26,18,13,.55)';
    for (let i = 0; i < 900; i++) { const a = R2() * Math.PI, r = 110 + R2() * 70; const px = Math.cos(a) * r * 1.05 + fx * 0.8, py = 110 + Math.sin(a) * r * 0.95; if (Math.abs(px - fx * 0.8) < 60 && py < 190) continue; g.fillRect(px, py, 2.5, 3); }
    g.restore();
  } else if (P.tipo === 'nina') {   // cabelo preso num coque, repartido, mechas soltas
    g.fillStyle = P.cab; g.beginPath(); g.arc(30, -300, 74, 0, 6.28); g.fill(); contorno(g, 5);
    g.strokeStyle = 'rgba(120,90,70,.5)'; g.lineWidth = 3; for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(30, -300, 20 + i * 10, 3.6 + i * 0.3, 5.6 + i * 0.3); g.stroke(); }
    forma(g, [[-176, -20], [-186, -230, -100, -300, 10, -298], [120, -300, 190, -230, 178, -20], [160, -100], [150, -150, 80, -205, 20, -215], [-40, -210, -140, -160, -160, -90]]);
    g.fillStyle = P.cab; g.fill(); contorno(g, 5);
    g.strokeStyle = 'rgba(130,100,75,.45)'; g.lineWidth = 3; for (let i = -4; i <= 4; i++) { g.beginPath(); g.moveTo(10 + i * 4, -290); g.quadraticCurveTo(i * 38, -240, i * 40 - 10, -150 + Math.abs(i) * 10); g.stroke(); }
    g.strokeStyle = P.cab; g.lineWidth = 6; for (const [x0, bal] of [[-150, 0], [158, 1.3]]) { g.beginPath(); g.moveTo(x0, -120); g.quadraticCurveTo(x0 + 10 + 6 * Math.sin(T + bal), 0, x0 - 4, 90); g.stroke(); }
  } else {
    g.fillStyle = P.cab; for (const s of [-1, 1]) { forma(g, [[s * 176, -150], [s * 186, -40], [s * 160, -60], [s * 150, 0], [s * 140, -90], [s * 120, -150]]); g.fill(); contorno(g, 4); }
    g.fillStyle = P.cab; forma(g, [[-120, -150], [-80, -95], [-40, -130], [10, -92], [50, -128], [95, -100], [130, -150]]); g.fill(); contorno(g, 4);
    forma(g, [[-196, -130], [-205, -330, -90, -420, 0, -418], [90, -420, 205, -330, 196, -130]]); g.fillStyle = P.gorro; g.fill(); contorno(g, 6);
    g.strokeStyle = P.gorroS; g.lineWidth = 4; for (let i = -160; i <= 160; i += 26) { g.beginPath(); g.moveTo(i, -200); g.quadraticCurveTo(i * 0.75, -330, i * 0.3, -405); g.stroke(); }
    forma(g, [[-204, -210], [204, -210], [200, -120], [-200, -120]]); g.fillStyle = '#7a242a'; g.fill(); contorno(g, 6);
    g.strokeStyle = P.gorroS; g.lineWidth = 5; for (let i = -190; i <= 190; i += 19) { g.beginPath(); g.moveTo(i, -204); g.lineTo(i, -126); g.stroke(); }
    g.fillStyle = 'rgba(255,230,170,.18)'; g.fillRect(-200, -210, 400, 26);
  }
  // suor
  if (panico > 0.05 && !ladrao) for (const [sx, of] of [[150, 0], [-140, 0.5]]) { const sy = -140 + (((T + of) * 45) % 130); g.fillStyle = `rgba(230,240,255,${0.85 * panico})`; g.beginPath(); g.moveTo(sx + fx, sy - 18); g.quadraticCurveTo(sx + 14 + fx, sy + 6, sx + fx, sy + 11); g.quadraticCurveTo(sx - 14 + fx, sy + 6, sx + fx, sy - 18); g.fill(); }
  // olhos ardendo: pálpebra de baixo vermelha e lágrimas escorrendo
  if (lag > 0) for (const s of [-1, 1]) { const ex = s * 64 + fx, ey = -18;
    g.strokeStyle = `rgba(190,70,60,${0.7 * lag})`; g.lineWidth = 6; g.beginPath(); g.moveTo(ex - 36, ey + 10); g.quadraticCurveTo(ex, ey + 30, ex + 38, ey + 6); g.stroke();
    const desce = clamp(lag * 1.4) * (150 + 40 * Math.sin(T * 0.7 + s)), x0 = ex - s * 26;
    g.strokeStyle = `rgba(220,235,245,${0.6 * lag})`; g.lineWidth = 6; g.beginPath(); g.moveTo(x0, ey + 16); g.quadraticCurveTo(x0 - s * 6, ey + 16 + desce * 0.5, x0 - s * 2, ey + 16 + desce); g.stroke();
    g.fillStyle = `rgba(235,245,255,${0.85 * lag})`; g.beginPath(); g.arc(x0 - s * 2, ey + 22 + desce, 7, 0, 6.28); g.fill();
    g.fillStyle = `rgba(255,255,255,${0.9 * lag})`; g.beginPath(); g.arc(x0 - s * 4, ey + 19 + desce, 2.5, 0, 6.28); g.fill(); }
  // sangue transparente (o sinal do Skin-Stealer)
  if (ladrao && o.gota > 0) { const gy = -10 + o.gota * 220; g.strokeStyle = 'rgba(225,235,240,.55)'; g.lineWidth = 7; g.beginPath(); g.moveTo(60 + fx, -6); g.quadraticCurveTo(66 + fx, gy * 0.5, 62 + fx, gy); g.stroke();
    g.fillStyle = 'rgba(235,245,250,.75)'; g.beginPath(); g.arc(62 + fx, gy + 6, 9, 0, 6.28); g.fill(); g.fillStyle = 'rgba(255,255,255,.9)'; g.beginPath(); g.arc(59 + fx, gy + 3, 3, 0, 6.28); g.fill(); }
  g.restore();
}
function mulberry(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

// ---------------- Smiler: olhos e sorriso brilhando no escuro ----------------
export function smiler(g, x, y, s, a, T, sem = 0) {
  if (a <= 0.01) return; g.save(); g.translate(x, y); g.scale(s, s); g.globalAlpha = clamp(a);
  const tre = 0.6 + 0.4 * Math.sin(T * 7 + sem);
  g.shadowColor = 'rgba(235,245,255,.9)'; g.shadowBlur = 28; g.fillStyle = '#f4f7ff';
  for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(sd * 30, -40); g.quadraticCurveTo(sd * 62, -64 - 4 * tre, sd * 92, -44); g.quadraticCurveTo(sd * 62, -30, sd * 30, -40); g.fill(); }
  // sorriso: meia-lua larga, cheia de dentes
  g.beginPath(); g.moveTo(-130, 6); g.quadraticCurveTo(0, 40, 130, 6); g.quadraticCurveTo(0, 130, -130, 6); g.closePath(); g.fill();
  g.shadowBlur = 0; g.fillStyle = '#05050a';
  for (let i = -6; i <= 6; i++) { const tx = i * 18, top = 12 + 26 * (1 - (i / 7) ** 2) * 0.55, bot = 40 + 40 * (1 - (i / 7) ** 2); g.fillRect(tx - 1.6, top, 3.2, bot - top + 14); }
  g.fillRect(-120, 44 + 4 * tre, 240, 3);
  g.restore();
}
