// Coadjuvantes humanos da série "Roleta de TVs" (mesmo estilo dos protagonistas: chapado, sombra em dois tons, contorno grosso).
// Origem (0,0) = entre os pés, no chão; y para cima é negativo. Altura ≈ 700 com k = 1 (um pouco menor que a Lia e o Davi).
// senhora(g, o): a dona norueguesa da pousada (Noite 01, especial de Natal).
//   o.x, o.y, o.k; o.T (tempo); o.fala 0..1 (abre a boca); o.pisca 0..1; o.expr 'neutro' | 'serio' | 'medo'; o.olhar [x, y] -1..1
const L = '#16111a';
const forma = (g, pts) => { g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) { const p = pts[i]; if (p.length === 2) g.lineTo(p[0], p[1]); else if (p.length === 4) g.quadraticCurveTo(p[0], p[1], p[2], p[3]); else g.bezierCurveTo(p[0], p[1], p[2], p[3], p[4], p[5]); } g.closePath(); };
const elip = (g, x, y, rx, ry, rot = 0) => { g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, 6.2832); };
const pinta = (g, cor, w = 7) => { g.fillStyle = cor; g.fill(); g.strokeStyle = L; g.lineWidth = w; g.lineJoin = 'round'; g.stroke(); };
function cel(g, pts, cor, corS, dx = 14, dy = 10, w = 7) {
  forma(g, pts); g.fillStyle = corS; g.fill();
  g.save(); forma(g, pts); g.clip(); g.translate(-dx, -dy); forma(g, pts); g.fillStyle = cor; g.fill(); g.restore();
  forma(g, pts); g.strokeStyle = L; g.lineWidth = w; g.lineJoin = 'round'; g.stroke();
}

export function senhora(g, o = {}) {
  const T = o.T || 0, k = o.k || 1, fala = o.fala || 0, pisca = o.pisca || 0, expr = o.expr || 'neutro', [ox, oy] = o.olhar || [0, 0];
  const pele = '#efc6a8', peleS = '#d29c7e', cab = '#eeeae4', cabS = '#c3bdb4', xale = '#2f5a48', xaleS = '#1f4033', saia = '#24304e', saiaS = '#18203a',
    avental = '#f1ede2', aventalS = '#cfc8b8', verm = '#c4342e', resp = Math.sin(T * 1.8) * 4;
  g.save(); g.translate(o.x || 0, o.y || 0); g.scale(k, k);
  g.fillStyle = 'rgba(0,0,0,.3)'; elip(g, 0, 4, 150, 22); g.fill();
  // sapatos
  for (const s of [-1, 1]) { forma(g, [[s * 14, -36], [s * 80, -36], [s * 96, 4], [s * 8, 4]]); pinta(g, '#3a2a22', 6); }
  g.save(); g.translate(0, resp);
  // saia comprida + avental branco com barra bordada
  cel(g, [[-120, -330], [120, -330], [160, -30], [-160, -30]], saia, saiaS, 14, 8);
  const av = [[-82, -320], [82, -320], [100, -60], [-100, -60]];
  cel(g, av, avental, aventalS, 10, 6, 6);
  g.save(); forma(g, av); g.clip(); g.fillStyle = verm; g.fillRect(-110, -110, 220, 20);
  g.fillStyle = '#f6d36a'; for (let i = 0; i < 9; i++) { const x = -96 + i * 24; forma(g, [[x, -100], [x + 8, -108], [x + 16, -100], [x + 8, -92]]); g.fill(); } g.restore();
  // tronco e xale de tricô com estrelas norueguesas
  cel(g, [[-112, -340], [-130, -480, -96, -540], [96, -540], [130, -480, 112, -340]], '#7a3a34', '#5a2a26', 12, 8);
  const xa = [[-150, -540], [150, -540], [120, -380], [0, -300], [-120, -380]];
  cel(g, xa, xale, xaleS, 12, 8);
  g.save(); forma(g, xa); g.clip(); g.fillStyle = '#e9e3d6';
  const estrela = (x, y, r) => { for (let i = 0; i < 8; i++) { g.save(); g.translate(x, y); g.rotate(i * Math.PI / 4); forma(g, [[0, 0], [r * 0.3, -r * 0.5], [0, -r], [-r * 0.3, -r * 0.5]]); g.fill(); g.restore(); } };
  for (const [x, y] of [[-80, -470], [0, -420], [80, -470], [-40, -370], [40, -370]]) estrela(x, y, 22);
  g.restore();
  for (let i = 0; i < 9; i++) { const x = -110 + i * 26; g.strokeStyle = xaleS; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, -390 + Math.abs(x) * 0.35); g.lineTo(x + 2, -350 + Math.abs(x) * 0.35); g.stroke(); }   // franja
  // braços e mãos juntas na frente do avental
  for (const s of [-1, 1]) { g.lineCap = 'round'; g.strokeStyle = L; g.lineWidth = 58; g.beginPath(); g.moveTo(s * 130, -520); g.quadraticCurveTo(s * 150, -400, s * 40, -300); g.stroke(); g.strokeStyle = xale; g.lineWidth = 44; g.stroke(); }
  elip(g, -20, -296, 36, 28); pinta(g, pele, 6); elip(g, 20, -300, 36, 28); pinta(g, pele, 6);
  // pescoço e cabeça
  forma(g, [[-34, -560], [34, -560], [30, -520], [-30, -520]]); pinta(g, peleS, 6);
  const hy = -650;
  // coque e trança em coroa (atrás)
  elip(g, 0, hy - 110, 70, 50); pinta(g, cab, 7);
  elip(g, 0, hy, 120, 112); pinta(g, pele, 7);
  // cabelo branco preso, com trança passando por cima da cabeça
  cel(g, [[-122, hy + 10], [-128, hy - 110, -20, hy - 128], [20, hy - 128, 128, hy - 110, 122, hy + 10], [96, hy - 50, 40, hy - 70], [0, hy - 72], [-40, hy - 70, -96, hy - 50]], cab, cabS, 8, 6);
  g.strokeStyle = cabS; g.lineWidth = 5; for (let i = 0; i < 7; i++) { const x = -96 + i * 32; g.beginPath(); g.moveTo(x, hy - 100); g.quadraticCurveTo(x + 16, hy - 92, x + 28, hy - 106); g.stroke(); }
  // bochechas rosadas
  for (const s of [-1, 1]) { elip(g, s * 64, hy + 34, 24, 16); g.fillStyle = 'rgba(226,110,100,.55)'; g.fill(); }
  // olhos atrás de óculos redondos
  const ab = expr === 'medo' ? 1.35 : expr === 'serio' ? 0.75 : 1, fe = Math.max(0, 1 - pisca);
  for (const s of [-1, 1]) {
    const ex = s * 46 + ox * 6, ey = hy - 4 + oy * 4;
    if (fe > 0.15) { elip(g, s * 46, hy - 4, 18 * ab, 15 * ab * fe); g.fillStyle = '#fbf8f1'; g.fill(); elip(g, ex, ey, 9, 9 * fe); g.fillStyle = '#3a5a7a'; g.fill(); elip(g, ex - 3, ey - 3, 3, 3); g.fillStyle = '#fff'; g.fill(); }
    else { g.strokeStyle = L; g.lineWidth = 5; g.beginPath(); g.moveTo(s * 46 - 14, hy - 4); g.quadraticCurveTo(s * 46, hy + 4, s * 46 + 14, hy - 4); g.stroke(); }
    elip(g, s * 46, hy - 4, 32, 30); g.strokeStyle = '#7a5a3a'; g.lineWidth = 6; g.stroke();   // aro dos óculos
    // sobrancelha
    const inc = expr === 'serio' ? -0.35 : expr === 'medo' ? 0.4 : 0.05;
    g.save(); g.translate(s * 46, hy - 48); g.rotate(s * inc); g.strokeStyle = cabS; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); g.moveTo(-20, 0); g.lineTo(20, 0); g.stroke(); g.restore();
  }
  g.strokeStyle = '#7a5a3a'; g.lineWidth = 5; g.beginPath(); g.moveTo(-14, hy - 6); g.lineTo(14, hy - 6); g.stroke();
  // nariz e rugas
  forma(g, [[-6, hy + 6], [-14, hy + 40], [12, hy + 42]]); g.fillStyle = peleS; g.fill();
  g.strokeStyle = peleS; g.lineWidth = 4; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 82, hy - 18); g.lineTo(s * 94, hy - 10); g.stroke(); g.beginPath(); g.moveTo(s * 40, hy + 52); g.quadraticCurveTo(s * 50, hy + 62, s * 44, hy + 74); g.stroke(); }
  // boca (abre com a fala)
  const bo = 4 + fala * 22, by = hy + 66;
  if (bo > 8) { elip(g, 0, by, 22, bo / 2); pinta(g, '#5a1e1e', 5); elip(g, 0, by + bo * 0.25, 12, bo * 0.18); g.fillStyle = '#d46060'; g.fill(); }
  else { g.strokeStyle = L; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); const c = expr === 'medo' ? -8 : expr === 'serio' ? 2 : 8; g.moveTo(-22, by); g.quadraticCurveTo(0, by + c, 22, by); g.stroke(); }
  g.restore(); g.restore();
}
