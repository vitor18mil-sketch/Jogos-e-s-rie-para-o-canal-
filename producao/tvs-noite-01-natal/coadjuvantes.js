// Coadjuvantes humanos da série "Roleta de TVs" (mesmo estilo dos protagonistas: chapado, sombra em dois tons, contorno grosso).
// Origem (0,0) = entre os pés, no chão; y para cima é negativo. Altura ≈ 700 com k = 1 (um pouco menor que a Lia e o Davi).
// senhora(g, o): a dona norueguesa da pousada (Noite 01, especial de Natal).
//   o.x, o.y, o.k; o.T (tempo); o.fala 0..1 (abre a boca); o.pisca 0..1; o.expr 'neutro' | 'serio' | 'medo'; o.olhar [x, y] -1..1
import { luz, degrade, trico, faixaNordica, rosaSelbu, reflexo, costura } from './detalhe.js';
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
  for (const s of [-1, 1]) { forma(g, [[s * 14, -36], [s * 80, -36], [s * 96, 4], [s * 8, 4]]); pinta(g, '#3a2a22', 6); reflexo(g, s * 26, -26, s * 60, -26, 5, 0.35); }
  g.save(); g.translate(0, resp);
  // saia comprida + avental branco com barra bordada
  const SA = [[-120, -330], [120, -330], [160, -30], [-160, -30]];
  cel(g, SA, saia, saiaS, 14, 8);
  g.save(); forma(g, SA); g.clip(); g.lineCap = 'round';
  for (const i of [-4, -2, 2, 4]) { g.strokeStyle = '#0e1428'; g.lineWidth = 7; g.beginPath(); g.moveTo(i * 26, -300); g.quadraticCurveTo(i * 30 + 4, -180, i * 36, -66); g.stroke(); g.strokeStyle = 'rgba(120,150,210,.45)'; g.lineWidth = 4; g.beginPath(); g.moveTo(i * 26 + 9, -296); g.quadraticCurveTo(i * 30 + 13, -180, i * 36 + 10, -70); g.stroke(); } g.restore();
  faixaNordica(g, SA, -170, 170, -66, 30, '#8a1f22', '#f1d27a', '#2a7a5a');
  degrade(g, SA, -40, -300, 100, -40, '5,5,20', 0.35);
  const av = [[-82, -320], [82, -320], [100, -60], [-100, -60]];
  cel(g, av, avental, aventalS, 10, 6, 6);
  g.save(); forma(g, av); g.clip(); g.fillStyle = verm; g.fillRect(-110, -110, 220, 20);
  g.fillStyle = '#f6d36a'; for (let i = 0; i < 9; i++) { const x = -96 + i * 24; forma(g, [[x, -100], [x + 8, -108], [x + 16, -100], [x + 8, -92]]); g.fill(); }
  // bordado de flores (rosemaling simples): ramos verdes, flores vermelhas e azuis
  const flor = (x, y, r, c) => { g.fillStyle = c; for (let i = 0; i < 5; i++) { const a = i * 1.2566; elip(g, x + Math.cos(a) * r * 0.6, y + Math.sin(a) * r * 0.6, r * 0.45, r * 0.3, a); g.fill(); } elip(g, x, y, r * 0.28, r * 0.28); g.fillStyle = '#f2c84a'; g.fill(); };
  g.strokeStyle = '#3a7a4a'; g.lineWidth = 3; g.lineCap = 'round';
  for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 10, -130); g.quadraticCurveTo(s * 40, -170, s * 70, -150); g.stroke(); g.fillStyle = '#3a7a4a'; elip(g, s * 46, -170, 10, 4, s * 0.6); g.fill(); elip(g, s * 26, -150, 9, 4, -s * 0.5); g.fill(); }
  flor(0, -136, 16, '#c4342e'); flor(-70, -150, 12, '#3a5a9a'); flor(70, -150, 12, '#3a5a9a');
  // bolso com costura
  g.strokeStyle = 'rgba(150,140,120,.9)'; g.lineWidth = 4; g.beginPath(); g.roundRect(20, -260, 54, 50, 6); g.stroke(); costura(g, [[26, -252], [68, -252]], '#c4342e', 2, [5, 4]);
  g.restore();
  // renda na barra do avental (bicos)
  for (let i = 0; i < 10; i++) { const x = -100 + i * 20 + 10; g.beginPath(); g.arc(x, -60, 10, 0, Math.PI); g.fillStyle = avental; g.fill(); g.strokeStyle = L; g.lineWidth = 3; g.stroke(); elip(g, x, -56, 2.5, 2.5); g.fillStyle = aventalS; g.fill(); }
  degrade(g, av, -60, -300, 60, -70, '120,110,90', 0.3);
  // tronco e xale de tricô com estrelas norueguesas
  cel(g, [[-112, -340], [-130, -480, -96, -540], [96, -540], [130, -480, 112, -340]], '#7a3a34', '#5a2a26', 12, 8);
  const xa = [[-150, -540], [150, -540], [120, -380], [0, -300], [-120, -380]];
  cel(g, xa, xale, xaleS, 12, 8);
  trico(g, xa, [-160, -550, 160, -300], 'rgba(10,35,25,.45)', 16, 2);
  faixaNordica(g, xa, -160, 160, -540, 26, '#e9e3d6', '#c4342e', '#1f4033');
  g.save(); forma(g, xa); g.clip();
  for (const [x, y] of [[-80, -466], [0, -416], [80, -466]]) { rosaSelbu(g, x, y, 24, '#ece6d8'); g.fillStyle = xale; g.fillRect(x - 3, y - 3, 6, 6); }
  g.fillStyle = 'rgba(236,230,216,.85)'; for (const [x, y] of [[-40, -460], [40, -460], [-80, -410], [80, -410], [0, -476]]) { g.fillRect(x - 3, y - 3, 6, 6); }
  g.restore(); luz(g, xa, -70, -510, 120, '200,255,220', 0.18); degrade(g, xa, 0, -480, 60, -320, '0,10,5', 0.35);
  for (let i = 0; i < 9; i++) { const x = -110 + i * 26; g.strokeStyle = xaleS; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, -390 + Math.abs(x) * 0.35); g.lineTo(x + 2, -350 + Math.abs(x) * 0.35); g.stroke(); }   // franja
  // braços e mãos juntas na frente do avental
  for (const s of [-1, 1]) { g.lineCap = 'round'; g.strokeStyle = L; g.lineWidth = 58; g.beginPath(); g.moveTo(s * 130, -520); g.quadraticCurveTo(s * 150, -400, s * 40, -300); g.stroke(); g.strokeStyle = xale; g.lineWidth = 44; g.stroke(); }
  for (const s of [-1, 1]) { g.save(); g.translate(s * 52, -318); g.rotate(s * 0.7); g.beginPath(); g.roundRect(-26, -12, 52, 24, 8); pinta(g, '#e9e3d6', 4); g.fillStyle = '#c4342e'; for (let i = -2; i <= 2; i++) g.fillRect(i * 9 - 2, -4, 5, 8); g.restore(); }
  elip(g, -20, -296, 36, 28); pinta(g, pele, 6); elip(g, 20, -300, 36, 28); pinta(g, pele, 6);
  g.strokeStyle = peleS; g.lineWidth = 3; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(4 + i * 10, -312); g.lineTo(8 + i * 10, -292); g.stroke(); }
  reflexo(g, -36, -308, -22, -312, 4, 0.4);
  // pescoço e cabeça
  forma(g, [[-34, -560], [34, -560], [30, -520], [-30, -520]]); pinta(g, peleS, 6);
  const hy = -650;
  // coque e trança em coroa (atrás)
  elip(g, 0, hy - 110, 70, 50); pinta(g, cab, 7);
  elip(g, 0, hy, 120, 112); pinta(g, pele, 7);
  const RO = [[-120, hy], [-120, hy - 120, 120, hy - 120, 120, hy], [120, hy + 120, -120, hy + 120, -120, hy]];
  luz(g, RO, -40, hy - 30, 110, '255,235,215', 0.4); degrade(g, RO, 0, hy + 20, 30, hy + 112, '150,80,60', 0.35);
  // cabelo branco preso, com trança passando por cima da cabeça
  cel(g, [[-122, hy + 10], [-128, hy - 110, -20, hy - 128], [20, hy - 128, 128, hy - 110, 122, hy + 10], [96, hy - 50, 40, hy - 70], [0, hy - 72], [-40, hy - 70, -96, hy - 50]], cab, cabS, 8, 6);
  g.strokeStyle = cabS; g.lineWidth = 5; for (let i = 0; i < 7; i++) { const x = -96 + i * 32; g.beginPath(); g.moveTo(x, hy - 100); g.quadraticCurveTo(x + 16, hy - 92, x + 28, hy - 106); g.stroke(); }
  g.lineWidth = 2.5; g.lineCap = 'round'; for (let i = 0; i < 12; i++) { const s = i < 6 ? -1 : 1, k = (i % 6) / 6; g.strokeStyle = i % 2 ? cabS : '#ffffff'; g.beginPath(); g.moveTo(s * (12 + k * 70), hy - 84 + k * 6); g.quadraticCurveTo(s * (40 + k * 80), hy - 70 + k * 10, s * (90 + k * 30), hy - 20 + k * 20); g.stroke(); }
  for (let i = 0; i < 6; i++) { const a = -2.6 + i * 0.32; g.strokeStyle = cabS; g.lineWidth = 3; g.beginPath(); g.arc(0, hy - 110, 50, a, a + 0.22); g.stroke(); }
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
  for (const s of [-1, 1]) { g.save(); g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.arc(s * 46, hy - 4, 24, 3.6, 4.3); g.stroke(); g.restore(); }
  // nariz e rugas
  forma(g, [[-6, hy + 6], [-14, hy + 40], [12, hy + 42]]); g.fillStyle = peleS; g.fill();
  g.strokeStyle = peleS; g.lineWidth = 4; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 82, hy - 18); g.lineTo(s * 94, hy - 10); g.stroke(); g.beginPath(); g.moveTo(s * 40, hy + 52); g.quadraticCurveTo(s * 50, hy + 62, s * 44, hy + 74); g.stroke(); }
  // boca (abre com a fala)
  const bo = 4 + fala * 22, by = hy + 66;
  if (bo > 8) { elip(g, 0, by, 22, bo / 2); pinta(g, '#5a1e1e', 5); elip(g, 0, by + bo * 0.25, 12, bo * 0.18); g.fillStyle = '#d46060'; g.fill(); }
  else { g.strokeStyle = L; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); const c = expr === 'medo' ? -8 : expr === 'serio' ? 2 : 8; g.moveTo(-22, by); g.quadraticCurveTo(0, by + c, 22, by); g.stroke(); }
  g.restore(); g.restore();
}
