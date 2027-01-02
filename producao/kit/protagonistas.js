// Protagonistas da série "Roleta de TVs" (desenho vetorial nosso, estilo chapado com contorno grosso).
// LIA (menina) e DAVI (menino). Origem (0,0) = entre os pés, no chão; altura ≈ 760 px com k = 1.
// boneco(g, P, o): o.vista 'frente' | 'lado' | 'costas'; o.expr 'neutro' | 'medo' | 'grito' | 'alivio' | 'choro' | 'desconfiado' | 'surpreso' | 'sorriso'
// o.pisca 0..1, o.fala 0..1 (abre a boca), o.olhar [x,y] -1..1, o.passo -1..1 (pernas), o.bracos [esq, dir] em rad, o.suor 0..1, o.tremor, o.k, o.T
export const LINHA = '#16111a';
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));

export const LIA = { nome: 'Lia', tipo: 'lia', pele: '#9a6442', peleS: '#7b4c31', peleL: '#b47c57', cab: '#1d1311', cabL: '#3b2721', iris: '#3a2213',
  roupa: '#f2b632', roupaS: '#c88b1a', roupaL: '#ffd46a', camisa: '#ece6da', camisaS: '#c9c1b2', calca: '#2f405e', calcaS: '#22304a', tenis: '#f2efe8', tenisS: '#cfcac0', detalhe: '#d23a3a' };
export const DAVI = { nome: 'Davi', tipo: 'davi', pele: '#e2ae86', peleS: '#c28c68', peleL: '#f2c7a4', cab: '#4a2c1a', cabL: '#6e4630', iris: '#5a3a22',
  roupa: '#d8473a', roupaS: '#a8332a', roupaL: '#f06a5a', painel: '#24324f', camisa: '#efebe1', camisaS: '#cbc5b8', calca: '#5b616b', calcaS: '#454a52', tenis: '#2c2c2e', tenisS: '#1b1b1c', sola: '#efefea', detalhe: '#e3a12e' };

function forma(g, pts) { g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) { const p = pts[i]; if (p.length === 2) g.lineTo(p[0], p[1]); else if (p.length === 4) g.quadraticCurveTo(p[0], p[1], p[2], p[3]); else g.bezierCurveTo(p[0], p[1], p[2], p[3], p[4], p[5]); } g.closePath(); }
const pinta = (g, cor, w = 7) => { g.fillStyle = cor; g.fill(); g.strokeStyle = LINHA; g.lineWidth = w; g.stroke(); };
const circ = (g, x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, 6.2832); };
const elip = (g, x, y, rx, ry, rot = 0) => { g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, 6.2832); };
// membro: tubo arredondado com contorno (sombra num lado)
function tubo(g, pts, w, cor, corS) {
  g.lineCap = 'round'; g.lineJoin = 'round';
  g.strokeStyle = LINHA; g.lineWidth = w + 14; g.beginPath(); g.moveTo(...pts[0]); for (const p of pts.slice(1)) g.lineTo(...p); g.stroke();
  g.strokeStyle = cor; g.lineWidth = w; g.stroke();
  if (corS) { g.strokeStyle = corS; g.lineWidth = w * 0.3; g.beginPath(); g.moveTo(pts[0][0] + w * 0.28, pts[0][1]); for (const p of pts.slice(1)) g.lineTo(p[0] + w * 0.28, p[1]); g.stroke(); }
}
// nuvem de cachos (cabelo da Lia)
function cachos(g, cx, cy, r, n, cor, corL, seed = 1) {
  g.beginPath(); for (let i = 0; i <= n; i++) { const a = i / n * 6.2832, rr = r * (1 + 0.08 * Math.sin(i * 2.7 + seed)); const a2 = (i + 0.5) / n * 6.2832;
    if (i === 0) g.moveTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); else g.quadraticCurveTo(cx + Math.cos(a2 - 3.1416 / n) * rr * 1.18, cy + Math.sin(a2 - 3.1416 / n) * rr * 1.18, cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); }
  g.closePath(); pinta(g, cor, 7);
  if (corL) { g.strokeStyle = corL; g.lineWidth = 4; for (let i = 0; i < n; i += 2) { const a = i / n * 6.2832 + seed; g.beginPath(); g.arc(cx + Math.cos(a) * r * 0.55, cy + Math.sin(a) * r * 0.55, r * 0.18, a + 2, a + 4.5); g.stroke(); } }
}

// ================= ROSTO (frente) =================
function rosto(g, P, o, fx = 0) {
  const e = o.expr || 'neutro', T = o.T || 0, ol = o.olhar || [0, 0];
  const medo = { medo: 1, grito: 1.3, choro: 0.7, surpreso: 0.9 }[e] || 0;
  // bochechas
  g.fillStyle = 'rgba(220,90,80,.22)'; for (const s of [-1, 1]) { elip(g, s * 72 + fx, -528, 24, 14); g.fill(); }
  // olhos
  const fechado = e === 'alivio' ? 1 : 0, aperta = e === 'desconfiado' ? 0.45 : e === 'choro' ? 0.25 : 0;
  const ry = 34 + 8 * medo, rx = 28 + 4 * medo, piscar = clamp(Math.max(o.pisca || 0, fechado));
  for (const s of [-1, 1]) { const ex = s * 50 + fx, ey = -572;
    if (piscar > 0.85) { g.strokeStyle = LINHA; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); if (e === 'alivio') g.arc(ex, ey + 6, 22, 3.6, 5.8); else { g.moveTo(ex - 24, ey + 4); g.quadraticCurveTo(ex, ey + 14, ex + 24, ey + 4); } g.stroke(); continue; }
    elip(g, ex, ey, rx, ry); g.fillStyle = '#fbf8f1'; g.fill();
    g.save(); elip(g, ex, ey, rx, ry); g.clip();
    const ir = 17 - 5 * medo, px = ex + ol[0] * 9, py = ey + ol[1] * 10 + 3;
    circ(g, px, py, ir); g.fillStyle = P.iris; g.fill(); circ(g, px, py, ir * 0.55); g.fillStyle = '#0c0807'; g.fill();
    circ(g, px - ir * 0.35, py - ir * 0.4, ir * 0.3); g.fillStyle = '#fff'; g.fill();
    const lid = Math.max(piscar, aperta); if (lid > 0) { g.fillStyle = P.pele; g.fillRect(ex - 40, ey - ry - 2, 80, (ry * 2 + 4) * lid); if (e === 'desconfiado') { g.fillRect(ex - 40, ey + ry * 0.55, 80, ry); } }
    g.restore();
    elip(g, ex, ey, rx, ry); g.strokeStyle = LINHA; g.lineWidth = 6; g.stroke();
    if (lid > 0.05) { g.beginPath(); g.moveTo(ex - rx, ey - ry + (ry * 2) * lid); g.lineTo(ex + rx, ey - ry + (ry * 2) * lid); g.lineWidth = 6; g.stroke(); }
  }
  // sobrancelhas
  const sb = { neutro: [0, 0], sorriso: [-4, 0.05], medo: [-14, -0.32], grito: [-22, -0.4], alivio: [-6, 0.1], choro: [-10, -0.42], desconfiado: [6, 0.32], surpreso: [-26, 0] }[e] || [0, 0];
  for (const s of [-1, 1]) { const bx = s * 50 + fx, by = -628 + sb[0]; g.save(); g.translate(bx, by); g.rotate(s * sb[1] * (e === 'desconfiado' ? (s > 0 ? 1 : -0.4) : 1));
    g.fillStyle = P.cab; g.beginPath(); g.moveTo(-30, 5); g.quadraticCurveTo(0, -12, 30, 4); g.quadraticCurveTo(0, 2, -30, 12); g.closePath(); g.fill(); g.restore(); }
  // nariz
  g.strokeStyle = P.peleS; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(fx - 8, -536); g.quadraticCurveTo(fx + 2, -528, fx + 10, -536); g.stroke();
  // boca
  const mx = fx, my = -498, fala = clamp(o.fala || 0);
  const ab = { grito: 1, surpreso: 0.55, choro: 0.5, medo: 0.22 }[e] ?? 0, abre = Math.max(ab, fala * 0.8);
  g.lineCap = 'round'; g.lineJoin = 'round';
  if (abre < 0.08) { g.strokeStyle = LINHA; g.lineWidth = 7; g.beginPath();
    if (e === 'sorriso') { g.moveTo(mx - 28, my - 6); g.quadraticCurveTo(mx, my + 18, mx + 28, my - 6); }
    else if (e === 'alivio') { g.stroke(); g.beginPath(); g.ellipse(mx, my + 2, 11, 9, 0, 0, 6.3); g.fillStyle = '#3b0f14'; g.fill(); }
    else if (e === 'desconfiado') { g.moveTo(mx - 22, my + 4); g.lineTo(mx + 20, my - 4); }
    else { g.moveTo(mx - 18, my + 2); g.quadraticCurveTo(mx, my + 6, mx + 18, my + 2); }
    g.stroke(); }
  else { const w = 30 + 14 * abre - (e === 'surpreso' ? 10 : 0), h = 10 + 52 * abre;
    const bo = () => { g.beginPath(); if (e === 'medo' || e === 'choro') { g.moveTo(mx - w, my + 4); g.quadraticCurveTo(mx - w * 0.5, my - h * 0.3, mx, my); g.quadraticCurveTo(mx + w * 0.5, my - h * 0.3, mx + w, my + 4); g.quadraticCurveTo(mx, my + h * 1.2, mx - w, my + 4); } else elip(g, mx, my + h * 0.35, w, h * 0.75); };
    bo(); g.fillStyle = '#3b0f14'; g.fill(); g.save(); bo(); g.clip();
    if (abre > 0.35) { g.fillStyle = '#fbf8f1'; g.fillRect(mx - w, my - h, w * 2, h * 0.72); }
    g.fillStyle = '#c4505a'; elip(g, mx, my + h * 1.0, w * 0.6, h * 0.35); g.fill(); g.restore();
    bo(); g.strokeStyle = LINHA; g.lineWidth = 6; g.stroke(); }
  // lágrimas
  if (e === 'choro') for (const s of [-1, 1]) { const y0 = -540, d = 60 + ((T * 70 + s * 20) % 90);
    g.fillStyle = 'rgba(150,210,245,.9)'; g.beginPath(); g.moveTo(s * 34 + fx - 8, y0); g.quadraticCurveTo(s * 30 + fx, y0 + d, s * 34 + fx + 8, y0); g.fill();
    g.beginPath(); g.moveTo(s * 32 + fx, y0 + d - 14); g.quadraticCurveTo(s * 32 + fx + 12, y0 + d + 8, s * 32 + fx, y0 + d + 12); g.quadraticCurveTo(s * 32 + fx - 12, y0 + d + 8, s * 32 + fx, y0 + d - 14); g.fill(); }
  // suor
  if ((o.suor || 0) > 0.05) { const sy = -650 + ((T * 50) % 70); g.fillStyle = `rgba(170,215,245,${o.suor})`; g.beginPath(); g.moveTo(118 + fx, sy - 22); g.quadraticCurveTo(136 + fx, sy + 6, 118 + fx, sy + 12); g.quadraticCurveTo(100 + fx, sy + 6, 118 + fx, sy - 22); g.fill(); g.strokeStyle = LINHA; g.lineWidth = 4; g.stroke(); }
}

// ================= CABELO =================
function cabeloAtras(g, P, vista) {
  if (P.tipo === 'lia') cachos(g, vista === 'lado' ? -26 : 0, -588, 142, 24, P.cab, null, 4);   // volume atrás da cabeça
}
// recorte "tudo menos o rosto" (para o cabelo contornar a testa de forma natural)
function semRosto(g, cx, cy, rx, ry, corte = 1e4) { g.beginPath(); g.rect(-400, -1000, 800, corte - (-1000)); g.ellipse(cx, cy, rx, ry, 0, 0, 6.2832); g.clip('evenodd'); }
function puff(g, P, x, y) { cachos(g, x, y, 50, 11, P.cab, P.cabL, x); g.beginPath(); g.roundRect(x - 22, y + 34, 44, 18, 8); pinta(g, P.detalhe, 5); }
function cabeloFrente(g, P, vista) {
  if (P.tipo === 'lia') {
    if (vista === 'costas') { cachos(g, 0, -590, 138, 22, P.cab, P.cabL, 7); puff(g, P, -82, -730); puff(g, P, 82, -730); return; }
    if (vista === 'lado') { puff(g, P, -70, -734); g.save(); semRosto(g, 70, -546, 84, 94); cachos(g, -24, -596, 134, 22, P.cab, P.cabL, 5); g.restore(); return; }
    puff(g, P, -84, -730); puff(g, P, 84, -730);
    g.save(); semRosto(g, 0, -548, 112, 96); cachos(g, 0, -596, 138, 24, P.cab, P.cabL, 3); g.restore();
    // cachinhos na linha da testa
    g.strokeStyle = LINHA; g.lineWidth = 5; g.fillStyle = P.cab;
    for (let i = 0; i < 7; i++) { const a = Math.PI * (1.18 + i * 0.107), x = Math.cos(a) * 112, y = -548 + Math.sin(a) * 96; circ(g, x, y + 6, 15); g.fill(); g.beginPath(); g.arc(x, y + 6, 15, 0.2, 2.9); g.stroke(); }
    return;
  }
  // DAVI
  if (vista === 'costas') { g.save(); g.beginPath(); g.rect(-400, -1000, 800, 520); g.clip(); elip(g, 0, -582, 136, 130); pinta(g, P.cab, 7); g.restore();
    g.strokeStyle = LINHA; g.lineWidth = 7; g.beginPath(); g.moveTo(-122, -482); for (let i = 0; i <= 8; i++) g.lineTo(-122 + i * 30.5, -482 + (i % 2) * 16); g.stroke();
    g.fillStyle = P.cab; g.beginPath(); g.moveTo(-122, -484); for (let i = 0; i <= 8; i++) g.lineTo(-122 + i * 30.5, -484 + (i % 2) * 14); g.closePath(); g.fill();
    g.strokeStyle = P.cabL; g.lineWidth = 4; for (let i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(i * 36, -700); g.quadraticCurveTo(i * 42 + 8, -620, i * 34, -510); g.stroke(); } return; }
  if (vista === 'lado') {
    const borda = () => { g.moveTo(-140, -496); for (let i = 1; i <= 6; i++) g.lineTo(-140 + i * 22, -496 + (i % 2 ? 14 : 0)); };
    g.save(); elip(g, 0, -575, 122, 120); g.clip();   // só dentro da cabeça
    g.save(); semRosto(g, 72, -530, 78, 92); g.beginPath(); g.moveTo(-200, -900); g.lineTo(200, -900); g.lineTo(200, -560); g.lineTo(-8, -496); for (let i = 6; i >= 0; i--) g.lineTo(-140 + i * 22, -496 + (i % 2 ? 14 : 0)); g.lineTo(-200, -496); g.closePath(); g.fillStyle = P.cab; g.fill(); g.restore();
    g.fillStyle = P.cab; g.beginPath(); g.moveTo(10, -660); for (const [x, y] of [[34, -628], [52, -654], [70, -618], [88, -646], [104, -612], [120, -640], [130, -700], [0, -720]]) g.lineTo(x, y); g.closePath(); g.fill();   // franja
    g.strokeStyle = LINHA; g.lineWidth = 6; g.beginPath(); g.moveTo(10, -660); for (const [x, y] of [[34, -628], [52, -654], [70, -618], [88, -646], [104, -612], [120, -640]]) g.lineTo(x, y); g.stroke();
    g.beginPath(); borda(); g.stroke();
    g.save(); semRosto(g, 72, -530, 78, 92); g.beginPath(); g.moveTo(-8, -496); g.quadraticCurveTo(-4, -560, 10, -660); g.stroke(); g.restore();
    g.strokeStyle = P.cabL; g.lineWidth = 4; for (const x of [-60, -10]) { g.beginPath(); g.moveTo(x, -700); g.quadraticCurveTo(x - 20, -620, x - 40, -540); g.stroke(); }
    g.restore(); elip(g, 0, -575, 122, 120); g.strokeStyle = LINHA; g.lineWidth = 7; g.stroke();
    elip(g, -40, -560, 18, 26); pinta(g, P.pele, 5); g.strokeStyle = P.peleS; g.lineWidth = 4; g.beginPath(); g.arc(-40, -560, 9, 1.2, 5); g.stroke();   // orelha por cima do cabelo
    return; }
  g.beginPath(); g.moveTo(-134, -566); g.bezierCurveTo(-150, -700, -60, -748, 10, -744); g.bezierCurveTo(100, -742, 150, -690, 136, -580);
  for (const [x, y] of [[118, -600], [104, -650], [70, -612], [44, -664], [14, -618], [-22, -668], [-48, -616], [-84, -656], [-104, -606], [-124, -640]]) g.lineTo(x, y); g.closePath(); pinta(g, P.cab, 6);
  g.strokeStyle = P.cabL; g.lineWidth = 4; for (const [x, y] of [[-70, -712], [-20, -726], [40, -722]]) { g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 10, y + 24, x, y + 46); g.stroke(); }
}

// ================= CORPO =================
function pernas(g, P, o, lado, costas) {
  const ps = o.passo || 0, dz = lado ? 1 : 0;
  for (const s of (lado ? [1, -1] : [-1, 1])) { const sw = ps * s * (lado ? 70 : 10), hx = lado ? 0 : s * 34, hy = -215;
    const fx = hx + sw, fy = -50 + (lado ? -Math.max(0, -ps * s) * 26 : 0);
    tubo(g, [[hx, hy], [(hx + fx) / 2 + (lado ? 8 : 0), -130], [fx, fy]], 54, s > 0 || lado ? P.calca : P.calcaS, P.calcaS);
    // tênis
    const tx = fx + (lado ? 22 : s * 6), ty = fy + 22;
    if (costas) {   // tênis visto por trás: calcanhar, contraforte, lingueta e sola, sem cadarço
      const tx2 = fx + s * 2, ty2 = fy + 16;
      g.beginPath(); g.roundRect(tx2 - 34, ty2 - 30, 68, 50, [26, 26, 14, 14]); pinta(g, P.tenis, 6);
      g.save(); g.beginPath(); g.roundRect(tx2 - 34, ty2 - 30, 68, 50, [26, 26, 14, 14]); g.clip();
      g.fillStyle = P.tipo === 'lia' ? P.detalhe : P.tenisS; g.beginPath(); g.ellipse(tx2, ty2 + 8, 28, 22, 0, 3.1416, 6.2832); g.fill();   // contraforte do calcanhar
      g.fillStyle = P.sola || P.tenisS; g.fillRect(tx2 - 40, ty2 + 6, 80, 20); g.restore();
      g.beginPath(); g.roundRect(tx2 - 34, ty2 - 30, 68, 50, [26, 26, 14, 14]); g.strokeStyle = LINHA; g.lineWidth = 6; g.stroke();
      g.strokeStyle = LINHA; g.lineWidth = 4; g.beginPath(); g.moveTo(tx2 - 34, ty2 + 6); g.lineTo(tx2 + 34, ty2 + 6); g.stroke();
      g.beginPath(); g.roundRect(tx2 - 9, ty2 - 44, 18, 26, 7); pinta(g, P.tenisS, 4);   // lingueta de puxar
      continue;
    }
    elip(g, tx, ty, lado ? 50 : 40, 25); pinta(g, P.tenis, 6);
    g.fillStyle = P.sola || P.tenisS; g.beginPath(); g.ellipse(tx, ty + 12, lado ? 48 : 38, 10, 0, 0, 3.1416); g.fill();
    g.strokeStyle = P.tipo === 'lia' ? P.detalhe : '#efefea'; g.lineWidth = 4; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(tx - 12 + (lado ? 10 : 0), ty - 18 + i * 8); g.lineTo(tx + 12 + (lado ? 10 : 0), ty - 14 + i * 8); g.stroke(); }
  }
  // quadril (calça) que une as pernas ao tronco
  const hw = lado ? 52 : 78; g.beginPath(); g.moveTo(-hw, -236); g.lineTo(hw, -236); g.quadraticCurveTo(hw + 4, -180, hw - 14, -160); g.quadraticCurveTo(0, -150, -hw + 14, -160); g.quadraticCurveTo(-hw - 4, -180, -hw, -236); g.closePath(); pinta(g, P.calca, 7);
  if (!lado) { g.strokeStyle = P.calcaS; g.lineWidth = 4; g.beginPath(); g.moveTo(0, -200); g.lineTo(0, -156); g.stroke(); }
  if (costas) for (const s of [-1, 1]) {   // bolsos traseiros
    forma(g, [[s * 14, -194], [s * 58, -194], [s * 54, -166], [s * 36, -158], [s * 18, -166]]); pinta(g, P.calcaS, 4);
    g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 2; g.setLineDash([5, 5]); g.beginPath(); g.moveTo(s * 20, -188); g.lineTo(s * 52, -188); g.stroke(); g.setLineDash([]);
  }
}
function braco(g, P, o, s, ang, lado) {
  const sx = lado ? 0 : s * 72, sy = -370, L1 = 100, L2 = 86, dob = 0.35 + (o.dobra || 0);
  const ex = sx + Math.sin(ang) * L1 * (lado ? 1 : s), ey = sy + Math.cos(ang) * L1;
  const a2 = ang + dob, hx = ex + Math.sin(a2) * L2 * (lado ? 1 : s), hy = ey + Math.cos(a2) * L2;
  tubo(g, [[sx, sy], [ex, ey], [hx, hy]], 46, P.roupa, P.roupaS);
  if (P.tipo === 'davi') { g.strokeStyle = P.painel; g.lineWidth = 12; g.beginPath(); g.moveTo(sx + (lado ? -10 : s * -8), sy + 10); g.lineTo(ex, ey); g.stroke(); }
  g.fillStyle = P.roupaS; circ(g, hx - (hx - ex) * 0.12, hy - (hy - ey) * 0.12, 26); g.fill(); g.strokeStyle = LINHA; g.lineWidth = 6; g.stroke();   // punho
  circ(g, hx, hy + 8, 25); pinta(g, P.pele, 6);
}
function tronco(g, P, o, vista) {
  const lado = vista === 'lado', w = lado ? 66 : 96, wb = lado ? 62 : 90;
  forma(g, [[-w, -372], [-w - 4, -300, -wb - 4, -240, -wb, -196], [wb, -196], [wb + 4, -240, w + 4, -300, w, -372], [w * 0.6, -404, -w * 0.6, -404, -w, -372]]); pinta(g, P.roupa, 7);
  g.save(); forma(g, [[-w, -372], [-w - 4, -300, -wb - 4, -240, -wb, -196], [wb, -196], [wb + 4, -240, w + 4, -300, w, -372], [w * 0.6, -404, -w * 0.6, -404, -w, -372]]); g.clip();
  g.fillStyle = P.roupaS; g.fillRect(lado ? 18 : 40, -420, 80, 240); g.fillStyle = P.roupaL; g.fillRect(-w, -404, w * 2, 16);
  if (vista === 'frente') {
    g.fillStyle = P.camisa; forma(g, [[-30, -400], [30, -400], [24, -196], [-24, -196]]); g.fill(); g.fillStyle = P.camisaS; g.fillRect(8, -400, 22, 210);
    if (P.tipo === 'lia') { g.fillStyle = P.detalhe; circ(g, 0, -300, 16); g.fill(); g.fillStyle = P.camisa; circ(g, 0, -300, 7); g.fill(); }   // estampa: olho
    g.strokeStyle = LINHA; g.lineWidth = 5; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 30, -400); g.lineTo(s * 24, -196); g.stroke(); }
    g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 3; g.setLineDash([6, 6]); for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 36, -396); g.lineTo(s * 30, -200); g.stroke(); } g.setLineDash([]);
    for (const s of [-1, 1]) { g.strokeStyle = LINHA; g.lineWidth = 5; g.beginPath(); g.moveTo(s * 50, -270); g.lineTo(s * 74, -262); g.stroke(); }   // bolsos
    if (P.tipo === 'davi') { g.fillStyle = P.painel; g.fillRect(-w, -260, w - 30, 26); g.fillRect(30, -260, w - 30, 26); g.fillStyle = P.detalhe; g.fillRect(-82, -360, 12, 120); }   // faixa + alça da mochila
  }
  if (vista === 'costas') {
    g.strokeStyle = 'rgba(0,0,0,.4)'; g.lineWidth = 4; g.beginPath(); g.moveTo(0, -330); g.lineTo(0, -196); g.stroke();   // costura do meio
    for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 92, -340); g.quadraticCurveTo(s * 60, -330, s * 50, -390); g.stroke(); }   // costura das mangas
    g.fillStyle = P.roupaS; g.fillRect(-w, -222, w * 2, 26);   // barra da jaqueta
    if (P.tipo === 'lia') { g.fillStyle = P.detalhe; circ(g, 0, -275, 20); g.fill(); g.fillStyle = P.roupa; circ(g, 0, -275, 9); g.fill(); }
  }
  g.restore();
  // capuz / gola
  if (vista === 'costas') { forma(g, [[-76, -398], [-60, -420, 60, -420, 76, -398], [70, -350, 30, -318, 0, -316], [-30, -318, -70, -350, -76, -398]]); pinta(g, P.roupaS, 6);   // capuz dobrado
    g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 4; g.beginPath(); g.moveTo(-50, -392); g.quadraticCurveTo(0, -350, 50, -392); g.stroke(); }
  if (vista === 'frente') { forma(g, [[-70, -396], [-40, -430, 40, -430, 70, -396], [40, -386, -40, -386, -70, -396]]); pinta(g, P.roupaS, 6); }
  // cós da jaqueta
  g.fillStyle = P.roupaS; g.fillRect(-wb + 4, -214, wb * 2 - 8, 18); g.strokeStyle = LINHA; g.lineWidth = 5; g.strokeRect(-wb + 4, -214, wb * 2 - 8, 18);
}
function mochila(g, P, vista) {
  if (P.tipo !== 'davi') return;
  if (vista === 'costas') { g.beginPath(); g.roundRect(-74, -390, 148, 170, 30); pinta(g, P.detalhe, 7); g.beginPath(); g.roundRect(-52, -300, 104, 66, 16); pinta(g, '#c9871f', 5); g.fillStyle = LINHA; g.fillRect(-20, -300, 40, 6); }
  if (vista === 'lado') { g.beginPath(); g.roundRect(-118, -380, 64, 160, 24); pinta(g, P.detalhe, 7); }
}

// ================= CABEÇA =================
function cabeca(g, P, o, vista) {
  if (vista === 'costas') { if (P.tipo === 'davi') for (const s of [-1, 1]) { elip(g, s * 128, -566, 22, 32); pinta(g, P.pele, 6); } elip(g, 0, -575, 128, 118); pinta(g, P.pele, 7); cabeloFrente(g, P, vista); return; }
  if (vista === 'lado') {
    elip(g, 0, -575, 120, 118); pinta(g, P.pele, 7);
    g.beginPath(); g.moveTo(112, -560); g.quadraticCurveTo(142, -548, 116, -528); pinta(g, P.pele, 6);   // nariz
    // olho de perfil
    const e = o.expr || 'neutro', medo = { medo: 1, grito: 1.3, choro: 0.7, surpreso: 0.9 }[e] || 0, ry = 32 + 8 * medo;
    if ((o.pisca || 0) > 0.85 || e === 'alivio') { g.strokeStyle = LINHA; g.lineWidth = 7; g.beginPath(); g.moveTo(52, -566); g.quadraticCurveTo(66, -558, 82, -566); g.stroke(); }
    else { elip(g, 66, -572, 18, ry); g.fillStyle = '#fbf8f1'; g.fill(); g.save(); elip(g, 66, -572, 18, ry); g.clip(); circ(g, 74, -568, 14 - 4 * medo); g.fillStyle = P.iris; g.fill(); circ(g, 76, -568, 7); g.fillStyle = '#0c0807'; g.fill(); circ(g, 71, -574, 4); g.fillStyle = '#fff'; g.fill(); g.restore(); elip(g, 66, -572, 18, ry); g.strokeStyle = LINHA; g.lineWidth = 6; g.stroke(); }
    g.fillStyle = P.cab; g.beginPath(); g.moveTo(42, -620 - 10 * medo); g.quadraticCurveTo(66, -638 - 10 * medo, 92, -622 - 8 * medo); g.lineTo(90, -612 - 8 * medo); g.quadraticCurveTo(66, -624 - 10 * medo, 44, -610 - 10 * medo); g.fill();
    const ab = Math.max({ grito: 1, surpreso: 0.5, medo: 0.2 }[e] ?? 0, clamp(o.fala || 0) * 0.8);
    if (ab < 0.08) { g.strokeStyle = LINHA; g.lineWidth = 7; g.beginPath(); g.moveTo(78, -500); g.quadraticCurveTo(92, e === 'sorriso' ? -490 : -498, 104, -504); g.stroke(); }
    else { elip(g, 92, -500 + 10 * ab, 14, 8 + 24 * ab); pinta(g, '#3b0f14', 6); }
    g.fillStyle = 'rgba(220,90,80,.22)'; elip(g, 50, -526, 20, 12); g.fill();
    cabeloFrente(g, P, vista); return;
  }
  if (P.tipo === 'davi') for (const s of [-1, 1]) { elip(g, s * 128, -566, 22, 32); pinta(g, P.pele, 6); }
  elip(g, 0, -575, 130, 120); pinta(g, P.pele, 7);
  g.save(); elip(g, 0, -575, 130, 120); g.clip(); g.fillStyle = P.peleS; g.globalAlpha = 0.45; elip(g, 150, -560, 70, 140); g.fill(); g.globalAlpha = 1; g.restore();
  rosto(g, P, o);
  cabeloFrente(g, P, vista);
}

export function boneco(g, P, o = {}) {
  const { x = 0, y = 0, k = 1, vista = 'frente', espelha = false, T = 0, tremor = 0 } = o;
  g.save(); g.translate(x + (tremor ? Math.sin(T * 53) * 3 * tremor : 0), y); g.scale(espelha ? -k : k, k); g.lineJoin = 'round'; g.lineCap = 'round';
  const resp = Math.sin(T * 2.2) * 4;
  // sombra no chão
  g.fillStyle = 'rgba(0,0,0,.28)'; elip(g, 0, 0, 120, 18); g.fill();
  const br = o.bracos || [0.18, 0.18], lado = vista === 'lado';
  if (vista === 'costas') { pernas(g, P, o, false, true); g.translate(0, resp * 0.3); const oc = Object.assign({}, o, { dobra: -0.28 }); for (const s of [-1, 1]) g.save(), g.translate(s * 10, 0), braco(g, P, oc, s, 0.13, false), g.restore(); tronco(g, P, o, vista); mochila(g, P, vista); g.translate(0, resp * 0.5); tubo(g, [[0, -400], [0, -440]], 50, P.peleS); g.translate(0, 42); cabeloAtras(g, P, vista); cabeca(g, P, o, vista); g.restore(); return; }
  if (lado) { braco(g, P, o, 1, -br[1], true); mochila(g, P, vista); }
  pernas(g, P, o, lado);
  g.save(); g.translate(0, resp * 0.3);
  tronco(g, P, o, vista);
  if (!lado) { braco(g, P, o, -1, br[0], false); braco(g, P, o, 1, br[1], false); }
  if (lado) braco(g, P, o, 1, br[0], true);
  g.translate(0, resp * 0.5); tubo(g, [[lado ? 6 : 0, -398], [lado ? 6 : 0, -440]], 50, P.peleS); g.translate(0, 42); g.rotate(o.inclina || 0);
  cabeloAtras(g, P, vista); cabeca(g, P, o, vista);
  g.restore(); g.restore();
}
