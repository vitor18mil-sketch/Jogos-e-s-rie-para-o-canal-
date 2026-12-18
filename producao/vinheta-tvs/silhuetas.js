// Silhuetas provisórias dos 8 primeiros monstros (serão trocadas pelos desenhos completos).
// Cada uma desenha numa caixa de 200×200 unidades centrada em (0,0), escalada para a tela.
const forma = (g, pts) => { g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) { const p = pts[i]; if (p.length === 2) g.lineTo(p[0], p[1]); else if (p.length === 4) g.quadraticCurveTo(p[0], p[1], p[2], p[3]); else g.bezierCurveTo(...p); } g.closePath(); };
const SOMBRA = '#020304';
function olhos(g, pts, cor, r = 3.2) { g.fillStyle = cor; g.shadowColor = cor; g.shadowBlur = 14; for (const [x, y] of pts) { g.beginPath(); g.ellipse(x, y, r, r * 0.7, 0, 0, 6.3); g.fill(); } g.shadowBlur = 0; }
function caixa(desenho) { return (g, w, h, t) => { const k = Math.min(w, h) / 200; g.save(); g.scale(k, k); g.fillStyle = SOMBRA; desenho(g, t); g.restore(); }; }

export const SILHUETAS = [
  // 0 Curupira: menino baixo, cabelo de fogo, pés virados para trás
  caixa((g, t) => {
    for (let i = 0; i < 7; i++) { const a = -1.2 + i * 0.4, fl = Math.sin(t * 9 + i * 1.7) * 6; g.fillStyle = i % 2 ? '#ff7a1a' : '#ffb21f'; g.shadowColor = '#ff7a1a'; g.shadowBlur = 18;
      forma(g, [[Math.sin(a) * 24 - 9, -46], [Math.sin(a) * 40 + fl, -70 - Math.cos(a) * 30], [Math.sin(a) * 24 + 9, -46]]); g.fill(); } g.shadowBlur = 0; g.fillStyle = SOMBRA;
    g.beginPath(); g.ellipse(0, -36, 24, 26, 0, 0, 6.3); g.fill();
    forma(g, [[-20, -12], [20, -12], [24, 50], [-24, 50]]); g.fill();
    g.lineWidth = 11; g.lineCap = 'round'; g.strokeStyle = SOMBRA; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 18, -6); g.lineTo(s * 34, 30); g.stroke(); g.beginPath(); g.moveTo(s * 10, 48); g.lineTo(s * 12, 92); g.lineTo(s * 12 - 16, 96); g.stroke(); }
    olhos(g, [[-9, -38], [9, -38]], '#ffd34a');
  }),
  // 1 Cuca: corcunda, cabeça de jacaré, cabelo comprido, garras
  caixa((g) => {
    forma(g, [[-50, 98], [-56, 20, -40, -36, 0, -44], [30, -50, 52, -20, 50, 98]]); g.fill();
    forma(g, [[-6, -40], [-30, -78], [14, -88], [76, -70], [80, -58], [20, -52]]); g.fill();   // focinho comprido
    forma(g, [[-30, -78], [-60, -30, -66, 30], [-44, 30], [-36, -20, -14, -50]]); g.fill();   // cabelo
    g.strokeStyle = SOMBRA; g.lineWidth = 9; g.lineCap = 'round'; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 34, 0); g.quadraticCurveTo(s * 70, 30, s * 62, 70); g.stroke(); for (let k = -1; k <= 1; k++) { g.lineWidth = 4; g.beginPath(); g.moveTo(s * 62, 70); g.lineTo(s * 62 + k * 7, 84); g.stroke(); } g.lineWidth = 9; }
    olhos(g, [[6, -76], [20, -78]], '#c8ff3a', 3.6);
  }),
  // 2 Kuchisake-onna: mulher de casaco longo, cabelo liso, máscara
  caixa((g) => {
    forma(g, [[-30, -20], [-46, 98], [46, 98], [30, -20]]); g.fill();
    g.beginPath(); g.ellipse(0, -52, 22, 27, 0, 0, 6.3); g.fill();
    forma(g, [[-26, -66], [-32, -10], [-24, 40], [-14, -40], [14, -40], [24, 40], [32, -10], [26, -66], [0, -86]]); g.fill();
    g.fillStyle = '#d9dde0'; g.beginPath(); g.roundRect(-14, -48, 28, 20, 6); g.fill();   // máscara
    olhos(g, [[-8, -58], [8, -58]], '#ff3b3b', 3);
  }),
  // 3 Banshee: figura flutuante de capuz, manto rasgado, boca aberta
  caixa((g, t) => {
    const b = Math.sin(t * 2) * 5; g.translate(0, b);
    forma(g, [[0, -84], [36, -80, 44, -30], [56, 40], [40, 60], [30, 44], [20, 74], [6, 52], [-8, 80], [-20, 50], [-34, 66], [-44, 38], [-56, 40], [-44, -30, -36, -80, 0, -84]]); g.fill();
    g.strokeStyle = SOMBRA; g.lineWidth = 8; g.lineCap = 'round'; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 34, -20); g.quadraticCurveTo(s * 80, -40, s * 82, -76); g.stroke(); }
    g.fillStyle = '#9fd8ff'; g.shadowColor = '#9fd8ff'; g.shadowBlur = 16; g.beginPath(); g.ellipse(0, -38, 6, 10, 0, 0, 6.3); g.fill(); g.shadowBlur = 0;
    olhos(g, [[-9, -56], [9, -56]], '#e6f6ff', 3.4);
  }),
  // 4 Minotauro: ombros largos, cabeça de touro com chifres
  caixa((g) => {
    forma(g, [[-74, 98], [-80, 10, -60, -20, -30, -28], [30, -28], [60, -20, 80, 10, 74, 98]]); g.fill();
    g.beginPath(); g.ellipse(0, -50, 28, 30, 0, 0, 6.3); g.fill(); forma(g, [[-18, -40], [18, -40], [14, -12], [-14, -12]]); g.fill();
    for (const s of [-1, 1]) { forma(g, [[s * 22, -66], [s * 70, -70, s * 72, -100], [s * 56, -76, s * 26, -56]]); g.fill(); forma(g, [[s * 26, -54], [s * 46, -62], [s * 30, -46]]); g.fill(); }
    olhos(g, [[-11, -54], [11, -54]], '#ff5a1f', 3.6);
  }),
  // 5 SCP-173: estátua de concreto, cabeça grande e corpo afunilado
  caixa((g) => {
    forma(g, [[-30, -20], [-44, 40, -30, 96], [30, 96], [44, 40, 30, -20]]); g.fill();
    g.beginPath(); g.ellipse(0, -52, 40, 38, 0, 0, 6.3); g.fill();
    g.strokeStyle = SOMBRA; g.lineWidth = 11; g.lineCap = 'round'; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 30, -6); g.lineTo(s * 46, 50); g.stroke(); }
    g.fillStyle = '#c0402a'; g.shadowColor = '#c0402a'; g.shadowBlur = 8; for (const s of [-1, 1]) { g.beginPath(); g.arc(s * 14, -58, 7, 0, 6.3); g.fill(); } g.fillStyle = '#3a6a2a'; g.fillRect(-14, -40, 28, 5); g.shadowBlur = 0;
  }),
  // 6 Smiler: só um sorriso e olhos no escuro
  caixa((g, t) => {
    const b = 0.9 + Math.sin(t * 3) * 0.04; g.scale(b, b);
    olhos(g, [[-30, -40], [30, -40]], '#f4f4f4', 9);
    g.fillStyle = '#f4f4f4'; g.shadowColor = '#ffffff'; g.shadowBlur = 16; forma(g, [[-62, -6], [0, 70, 62, -6], [0, 26]]); g.fill(); g.shadowBlur = 0;
    g.strokeStyle = SOMBRA; g.lineWidth = 3; for (let i = -5; i <= 5; i++) { g.beginPath(); g.moveTo(i * 10, 0); g.lineTo(i * 10, 40 - Math.abs(i) * 6); g.stroke(); }
  }),
  // 7 O Comprido (original do canal): altíssimo e magro, curvado para caber, braços até o chão
  caixa((g) => {
    g.strokeStyle = SOMBRA; g.lineCap = 'round';
    g.lineWidth = 16; g.beginPath(); g.moveTo(-6, 98); g.lineTo(-4, -30); g.quadraticCurveTo(0, -80, 30, -86); g.stroke();
    g.lineWidth = 9; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 4, 98); g.lineTo(s * 10, 20); g.stroke(); g.beginPath(); g.moveTo(4, -52); g.quadraticCurveTo(s * 40, -10, s * 30 + 6, 96); g.stroke(); }
    g.beginPath(); g.ellipse(40, -80, 13, 17, 0.5, 0, 6.3); g.fill();
    olhos(g, [[38, -82], [47, -78]], '#ffffff', 2.4);
  }),
];
