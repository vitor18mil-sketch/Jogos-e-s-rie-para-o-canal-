// Personagens do Meio-dia 02 (El Silbón, Llanos da Venezuela/Colômbia). Desenho 100% nosso, no estilo do kit:
// chapado, sombra em dois tons, contorno preto grosso. Origem (0,0) = no chão, entre os pés; y para cima é negativo.
const L = '#16111a';
const forma = (g, pts) => { g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) { const p = pts[i]; if (p.length === 2) g.lineTo(p[0], p[1]); else if (p.length === 4) g.quadraticCurveTo(p[0], p[1], p[2], p[3]); else g.bezierCurveTo(p[0], p[1], p[2], p[3], p[4], p[5]); } g.closePath(); };
const traco = (g, pts) => { g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) { const p = pts[i]; if (p.length === 2) g.lineTo(p[0], p[1]); else if (p.length === 4) g.quadraticCurveTo(p[0], p[1], p[2], p[3]); else g.bezierCurveTo(p[0], p[1], p[2], p[3], p[4], p[5]); } };
const pinta = (g, cor, w = 7) => { g.fillStyle = cor; g.fill(); g.strokeStyle = L; g.lineWidth = w; g.lineJoin = 'round'; g.stroke(); };
const elip = (g, x, y, rx, ry, rot = 0) => { g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, 6.2832); };
const hash = (n) => { n = Math.sin(n * 127.1 + 311.7) * 43758.5453; return n - Math.floor(n); };
const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
function cel(g, pts, cor, corS, dx = 14, dy = 10, w = 7) {
  forma(g, pts); g.fillStyle = corS; g.fill();
  g.save(); forma(g, pts); g.clip(); g.translate(-dx, -dy); forma(g, pts); g.fillStyle = cor; g.fill(); g.restore();
  forma(g, pts); g.strokeStyle = L; g.lineWidth = w; g.lineJoin = 'round'; g.stroke();
}
function tubo(g, pts, w, cor, corS, lado = 1) {
  g.lineCap = 'round'; g.lineJoin = 'round';
  traco(g, pts); g.strokeStyle = L; g.lineWidth = w + 14; g.stroke(); g.strokeStyle = corS || cor; g.lineWidth = w; g.stroke();
  g.save(); g.translate(-lado * w * 0.16, -w * 0.06); traco(g, pts); g.strokeStyle = cor; g.lineWidth = w * 0.66; g.stroke(); g.restore();
}
function brilhoOlho(g, x, y, r, cor, t) {
  const p = 0.8 + 0.2 * Math.sin(t * 3.3 + x);
  g.save(); g.shadowColor = cor; g.shadowBlur = r * 4 * p; elip(g, x, y, r, r * 0.72); g.fillStyle = cor; g.fill(); g.fill(); g.shadowBlur = 0;
  elip(g, x - r * 0.2, y - r * 0.15, r * 0.4, r * 0.3); g.fillStyle = 'rgba(255,255,240,.95)'; g.fill(); g.restore();
}

// ======================= EL SILBÓN =======================
// o.t tempo; o.chapeu (padrão true); o.pose 'pe' | 'encolhido' (com medo, se protegendo) | 'sentado' (no telhado, contando ossos)
// o.invertido true: pendurado de cabeça para baixo (a cena gira 180°; o cabelo cai para o "alto" dele)
// o.assobio 0..1 (bico da boca acende); o.conta 0..1 (mão tirando um osso do saco)
const SB = { pele: '#6f6253', peleS: '#4d4339', cam: '#8d7f62', camS: '#655a44', calca: '#4a4236', calcaS: '#332d25', saco: '#9a7f52', sacoS: '#6e5a38',
  palha: '#c9a659', palhaS: '#97793a', fita: '#3a2a20', osso: '#e8dfc6', ossoS: '#bfb391', cab: '#1b1715' };
function osso(g, x, y, ang, len, w = 14) {
  g.save(); g.translate(x, y); g.rotate(ang);
  forma(g, [[-len / 2, -w * 0.35], [len / 2, -w * 0.35], [len / 2, w * 0.35], [-len / 2, w * 0.35]]); pinta(g, SB.osso, 4);
  for (const s of [-1, 1]) { elip(g, s * len / 2, -w * 0.4, w * 0.55, w * 0.5); pinta(g, SB.osso, 4); elip(g, s * len / 2, w * 0.4, w * 0.55, w * 0.5); pinta(g, SB.osso, 4); }
  g.fillStyle = SB.ossoS; g.fillRect(-len / 2, 0, len, w * 0.3); g.restore();
}
function sacoOssos(g, x, y, s = 1, t = 0, sw = 0) {   // saco de estopa mole, pendurado; (x,y) = boca do saco
  g.save(); g.translate(x, y); g.rotate(sw); g.scale(s, s);
  osso(g, -30, -40, -0.6, 160, 20); osso(g, 34, -50, 0.45, 140, 18); osso(g, 4, -64, -0.1, 120, 16);
  const sc = [[-70, -10], [-40, 6, 40, 6, 70, -10], [150, 120, 170, 320, 110, 420], [60, 470, -60, 470, -110, 420], [-170, 320, -150, 120, -70, -10]];
  cel(g, sc, SB.saco, SB.sacoS, 22, 14, 7);
  g.save(); forma(g, sc); g.clip();
  g.strokeStyle = 'rgba(70,50,24,.5)'; g.lineWidth = 5; g.lineCap = 'round';   // dobras do pano
  for (const [x0, y0, x1, y1, x2, y2] of [[-50, 40, -90, 200, -70, 360], [20, 30, 40, 180, 10, 300], [80, 120, 110, 260, 90, 380], [-120, 300, -40, 330, 20, 300]]) { g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(x1, y1, x2, y2); g.stroke(); }
  g.fillStyle = 'rgba(40,24,12,.4)'; elip(g, 40, 250, 44, 30, 0.4); g.fill(); elip(g, -80, 140, 26, 18, -0.3); g.fill();   // manchas
  g.fillStyle = 'rgba(60,40,18,.25)'; for (let i = 0; i < 40; i++) { g.fillRect(-150 + hash(i) * 300, hash(i * 3) * 460, 4, 4); }   // grão da estopa
  g.restore();
  // boca amarrada com corda
  g.strokeStyle = L; g.lineWidth = 16; g.beginPath(); g.moveTo(-72, -2); g.quadraticCurveTo(0, 18, 72, -2); g.stroke(); g.strokeStyle = '#7a5a2a'; g.lineWidth = 8; g.stroke();
  g.restore();
}
function chapeuLlanero(g, x, y, s = 1, rot = 0) {   // chapéu de palha de aba larga; sombra dura embaixo da aba
  g.save(); g.translate(x, y); g.rotate(rot);
  g.fillStyle = 'rgba(0,0,0,.55)'; elip(g, 0, 40 * s, 200 * s, 60 * s); g.fill();   // sombra da aba no rosto
  elip(g, 0, 0, 250 * s, 54 * s); pinta(g, SB.palhaS, 7);
  elip(g, 0, -8 * s, 242 * s, 42 * s); g.fillStyle = SB.palha; g.fill();
  g.save(); elip(g, 0, -8 * s, 242 * s, 42 * s); g.clip(); g.strokeStyle = 'rgba(120,90,30,.45)'; g.lineWidth = 3;
  for (let i = 0; i < 16; i++) { g.beginPath(); g.ellipse(0, -8 * s, (242 - i * 14) * s, (42 - i * 2.4) * s, 0, 0, 6.28); g.stroke(); }
  g.fillStyle = 'rgba(0,0,0,.25)'; forma(g, [[150 * s, -30 * s], [250 * s, -8 * s], [180 * s, 30 * s]]); g.fill(); g.restore();   // aba rasgada
  g.strokeStyle = SB.palhaS; g.lineWidth = 4; for (let i = 0; i < 11; i++) { const a = 0.1 + i * 0.3, ex = Math.cos(a) * 246 * s, ey = Math.sin(a) * 50 * s; g.beginPath(); g.moveTo(ex, ey); g.lineTo(ex + Math.cos(a) * 30 * s, ey + 12 * s + hash(i) * 12 * s); g.stroke(); }
  const copa = [[-96 * s, -12 * s], [-104 * s, -120 * s, -40 * s, -150 * s], [0, -134 * s], [40 * s, -150 * s, 104 * s, -120 * s, 96 * s, -12 * s]];
  cel(g, copa, SB.palha, SB.palhaS, 14 * s, 8 * s, 7);
  forma(g, [[-98 * s, -34 * s], [98 * s, -34 * s], [96 * s, -12 * s], [-96 * s, -12 * s]]); pinta(g, SB.fita, 5);
  g.restore();
}
// cabeça: rosto no escuro, UM olho amarelo brilhando, bico de assobio pequeno; cabelo fino e ralo.
// o.invertido: de cabeça para baixo (rosto virado, cabelo cai para baixo do quadro)
function cabecaSilbon(g, t, o) {
  const inv = !!o.invertido, ch = o.chapeu !== false && !inv, d = inv ? -1 : 1;
  const fios = (n, y0, comp, w) => { g.save(); g.lineCap = 'round'; for (let i = 0; i < n; i++) { const x0 = -70 + i * (140 / (n - 1)), sw = Math.sin(t * 1.3 + i * 0.9) * 8, len = comp * (0.6 + hash(i * 3.3) * 0.6);
    const ya = inv ? 70 : y0, yb = inv ? 70 + len : y0 + len; traco(g, [[x0, ya], [x0 + sw * 0.5 + (hash(i) - 0.5) * 30, (ya + yb) / 2, x0 + sw + (hash(i * 5) - 0.5) * 50, yb]]);
    g.strokeStyle = SB.cab; g.lineWidth = w * (0.6 + hash(i * 7) * 0.8); g.stroke(); } g.restore(); };
  fios(26, -70, 150, 4);   // cabelo de trás
  elip(g, 0, 0, 66, 90); pinta(g, '#0c0a09', 7);   // rosto na sombra
  fios(9, -80, 110, 3);   // fios da frente, ralos
  if (ch) chapeuLlanero(g, 0, -92, 1, -0.06);
  // olho que brilha (com halo), logo abaixo da aba; o outro é só um reflexo fraco
  g.save(); const p = 0.75 + 0.25 * Math.sin(t * 3.3); g.globalCompositeOperation = 'lighter'; const hl = g.createRadialGradient(22, -6 * d, 2, 22, -6 * d, 100); hl.addColorStop(0, `rgba(255,200,80,${0.6 * p})`); hl.addColorStop(1, 'rgba(255,200,80,0)'); g.fillStyle = hl; g.fillRect(-80, -110, 200, 220); g.restore();
  brilhoOlho(g, 22, -6 * d, 15, '#ffd04a', t);
  elip(g, -24, -6 * d, 7, 4); g.fillStyle = 'rgba(255,208,74,.25)'; g.fill();
  const a = o.assobio || 0;
  elip(g, 6, 50 * d, 9, 8); g.fillStyle = '#1e1411'; g.fill(); g.strokeStyle = `rgba(170,130,100,${0.3 + 0.5 * a})`; g.lineWidth = 4; g.stroke();
}
// mão de garra: dedos longos, ossudos, abertos e curvos
function garra(g, x, y, ang, s = 1, abre = 1) {
  g.save(); g.translate(x, y); g.rotate(ang); g.scale(s, s);
  for (let i = 0; i < 5; i++) { const a = (i - 2) * 0.22 * abre, len = i === 0 || i === 4 ? 90 : 130, cv = i < 2 ? -1 : 1;
    const p1 = [Math.sin(a) * len * 0.45, len * 0.45], p2 = [Math.sin(a) * len * 0.8 + cv * 10, len * 0.82], p3 = [Math.sin(a) * len + cv * 26, len + 4];
    tubo(g, [[0, 6], p1, p2, p3], 9, SB.pele, SB.peleS);
    g.fillStyle = '#d9cfb2'; forma(g, [[p3[0] - 5, p3[1] - 4], [p3[0] + cv * 14, p3[1] + 18], [p3[0] + 6, p3[1] - 2]]); g.fill(); g.strokeStyle = L; g.lineWidth = 3; g.stroke(); }
  elip(g, 0, 8, 30, 26); pinta(g, SB.pele, 5); g.restore();
}
function membro(g, pts, w, cor, corS, lado = 1) { tubo(g, pts, w, cor, corS, lado); }
export function silbon(g, o = {}) {
  const t = o.t || 0, r = Math.sin(t * 1.1) * 8, pose = o.pose || 'pe';
  if (pose === 'sentado') return silbonSentado(g, o);
  g.save();
  g.fillStyle = 'rgba(0,0,0,.35)'; elip(g, 0, 4, 200, 26); g.fill();
  const enc = pose === 'encolhido';
  // ---------- pernas (joelhos dobrados quando encolhido) ----------
  const quad = enc ? [-60, -760] : [0, -820];
  for (const s of [-1, 1]) {
    const joe = enc ? [s * 80 + 40, -440] : [s * 44, -440], pe = [s * 56, -60];
    membro(g, [[quad[0] + s * 40, quad[1]], joe, [pe[0], -130]], 40, s < 0 ? SB.calca : SB.calcaS, SB.calcaS, s);
    forma(g, [[pe[0] - 34, -160], [pe[0] + 34, -160], [pe[0] + 30, -110], [pe[0] + 12, -128], [pe[0] - 4, -106], [pe[0] - 20, -124], [pe[0] - 32, -108]]); pinta(g, SB.calca, 5);
    membro(g, [[pe[0], -114], [pe[0], -36]], 22, SB.pele, SB.peleS, s);
    forma(g, [[pe[0] - 22, -40], [pe[0] + s * 74, -30], [pe[0] + s * 104, -2], [pe[0] - 26, 4]]); pinta(g, SB.peleS, 5);
    g.strokeStyle = L; g.lineWidth = 3; for (let i = 0; i < 4; i++) { const dx = pe[0] + s * (56 + i * 12); g.beginPath(); g.moveTo(dx, -14); g.lineTo(dx + s * 8, -2); g.stroke(); } }
  g.save(); g.translate(0, r * 0.3);
  // ---------- coluna curvada: quadril → ombros (para a frente/direita), cabeça baixa sob o chapéu ----------
  const Q = quad, O = enc ? [-150, -1300] : [110, -1400], C = enc ? [-170, -1440] : [210, -1440], dirX = enc ? -1 : 1;
  // saco nas costas, por cima do ombro esquerdo (lado de trás)
  if (!o.semSaco) { const sx = enc ? 10 : O[0] - 190, sy = O[1] + 10; g.save(); membro(g, [[O[0] - 30 * dirX, O[1] - 10], [sx + 20, sy - 30]], 18, '#7a5a2a', '#5a3a1a'); g.restore(); sacoOssos(g, sx, sy, 1, t, (enc ? 0.3 : -0.25) + Math.sin(t * 1.3) * 0.04); }
  // tronco: camisa rasgada em curva
  const tr = [[Q[0] - 74, Q[1]], [Q[0] - 90, Q[1] - 300, O[0] - 150 * dirX, O[1] + 60, O[0] - 70 * dirX, O[1] - 40], [O[0], O[1] - 60, O[0] + 90 * dirX, O[1] - 20, O[0] + 90 * dirX, O[1] + 40],
    [O[0] + 40 * dirX, O[1] + 300, Q[0] + 80, Q[1] - 200, Q[0] + 74, Q[1]], [Q[0] + 50, Q[1] + 50], [Q[0] + 26, Q[1] + 18], [Q[0] + 6, Q[1] + 60], [Q[0] - 18, Q[1] + 20], [Q[0] - 46, Q[1] + 54]];
  cel(g, tr, SB.cam, SB.camS, 14, 10);
  g.save(); forma(g, tr); g.clip();
  g.fillStyle = 'rgba(40,30,18,.3)'; for (let i = 0; i < 6; i++) { elip(g, Q[0] - 40 + hash(i) * 120, Q[1] - 100 - hash(i * 3) * 480, 14 + hash(i * 7) * 16, 8 + hash(i * 5) * 10, hash(i) * 3); g.fill(); }
  g.strokeStyle = SB.camS; g.lineWidth = 4; for (let i = 0; i < 4; i++) { const y = Q[1] - 360 + i * 44; g.beginPath(); g.moveTo(Q[0] - 50, y); g.quadraticCurveTo(Q[0], y + 10, Q[0] + 50, y - 4); g.stroke(); }   // costelas marcando o pano
  g.fillStyle = SB.peleS; forma(g, [[Q[0] + 20, Q[1] - 240], [Q[0] + 44, Q[1] - 220], [Q[0] + 36, Q[1] - 180], [Q[0] + 16, Q[1] - 194]]); g.fill();
  g.restore();
  g.strokeStyle = L; g.lineWidth = 18; g.beginPath(); g.moveTo(Q[0] - 74, Q[1] - 30); g.quadraticCurveTo(Q[0], Q[1] - 14, Q[0] + 74, Q[1] - 30); g.stroke(); g.strokeStyle = '#7a5a2a'; g.lineWidth = 9; g.stroke();
  // braços longuíssimos (sem bolinhas nas juntas), mãos de garra abaixo dos joelhos
  const braco = (s) => {
    const ombro = [O[0] + s * 70 * (enc ? 0.6 : 1), O[1] + 10], sw = Math.sin(t * 1.4 + s) * 14;
    let P, ang;
    if (enc) { P = [ombro, [s * 60 - 30, O[1] + 300], [C[0] + 60 + s * 40, C[1] + 40]]; ang = Math.PI + s * 0.5; }
    else { P = [ombro, [ombro[0] + s * 60, O[1] + 420], [ombro[0] + s * 40 + sw, -440]]; ang = s * 0.1; }
    membro(g, [P[0], P[1]], 30, s < 0 ? SB.cam : SB.camS, SB.camS, s);
    membro(g, [P[1], P[2]], 22, s < 0 ? SB.pele : SB.peleS, SB.peleS, s);
    garra(g, P[2][0], P[2][1], ang, enc ? 0.9 : 1.15, enc ? 1.3 : 0.9);
  };
  if (!enc) braco(-1);
  membro(g, [[O[0] + 20 * dirX, O[1] - 30], [C[0], C[1] + 70]], 34, SB.peleS);
  g.save(); g.translate(C[0], C[1]); g.rotate(enc ? -0.35 : 0.22); cabecaSilbon(g, t, o); g.restore();
  if (enc) braco(-1);
  braco(1);
  g.restore();
  g.restore();
}
// sentado no telhado: joelhos altos de aranha, saco aberto ao lado, uma mão com um osso perto do rosto
function silbonSentado(g, o) {
  const t = o.t || 0, c = o.conta || 0;
  g.save();
  // saco aberto ao lado (esquerda)
  sacoOssos(g, -330, -180, 0.8, t, -0.2);
  for (const s of [-1, 1]) {   // coxas para cima, canelas para baixo
    membro(g, [[s * 40, 0], [s * 200, -560], [s * 240, 140]], 40, s < 0 ? SB.calca : SB.calcaS, SB.calcaS, s);
    membro(g, [[s * 240, 100], [s * 244, 190]], 22, SB.pele, SB.peleS, s);
    forma(g, [[s * 226, 180], [s * 320, 192], [s * 326, 220], [s * 226, 220]]); pinta(g, SB.peleS, 5); }
  const O = [40, -620], C = [120, -700];
  const tr = [[-74, 0], [-90, -300, -60, -560, -20, -650], [60, -700, 120, -640, 110, -600], [90, -300, 74, 0]];
  cel(g, tr, SB.cam, SB.camS, 14, 10);
  membro(g, [[-40, -600], [-240, -360], [-300, -200]], 24, SB.pele, SB.peleS, -1); garra(g, -300, -200, 0.6, 0.8, 0.8);   // mão no saco
  membro(g, [[60, -660], [C[0], C[1] + 70]], 30, SB.peleS);
  g.save(); g.translate(C[0], C[1]); g.rotate(0.3); cabecaSilbon(g, t, o); g.restore();
  // mão direita com um osso perto do rosto (sobe e desce contando)
  const hy = -480 - c * 140; membro(g, [[90, -600], [260, -400], [220, hy]], 24, SB.pele, SB.peleS, 1);
  osso(g, 230, hy - 60, 0.4 + c * 0.3, 130, 18); garra(g, 220, hy, Math.PI * 0.9, 0.75, 0.6);
  g.restore();
}
// pendurado de cabeça para baixo (susto). Origem = a viga no alto; joelhos dobrados presos na viga.
export function silbonPendurado(g, o = {}) {
  const t = o.t || 0, bal = Math.sin(t * 2) * 0.05;
  g.save(); g.rotate(bal);
  // pernas dobradas por cima da viga, pés descalços
  for (const s of [-1, 1]) { membro(g, [[s * 50, 260], [s * 70, -10], [s * 150, -120]], 38, s < 0 ? SB.calca : SB.calcaS, SB.calcaS, s);
    membro(g, [[s * 150, -120], [s * 170, -190]], 22, SB.pele, SB.peleS, s); forma(g, [[s * 150, -200], [s * 230, -210], [s * 236, -180], [s * 150, -176]]); pinta(g, SB.peleS, 5); }
  cel(g, [[-80, 230], [80, 230], [100, 640], [70, 740], [-70, 740], [-100, 640]], SB.cam, SB.camS, 14, 10);
  g.strokeStyle = L; g.lineWidth = 18; g.beginPath(); g.moveTo(-80, 260); g.quadraticCurveTo(0, 276, 80, 260); g.stroke(); g.strokeStyle = '#7a5a2a'; g.lineWidth = 9; g.stroke();
  for (const s of [-1, 1]) { membro(g, [[s * 80, 690], [s * 170, 980], [s * 160 + Math.sin(t * 2 + s) * 10, 1250]], 24, SB.pele, SB.peleS, s); garra(g, s * 160 + Math.sin(t * 2 + s) * 10, 1250, s * 0.15, 1.1, 1.4); }
  membro(g, [[0, 720], [0, 810]], 34, SB.peleS);
  g.save(); g.translate(0, 900); cabecaSilbon(g, t, Object.assign({}, o, { invertido: true, chapeu: false })); g.restore();
  g.restore();
}

// ======================= VACA (zebu branco dos Llanos, de lado, olhando para a direita) =======================
// o.olhos 0..1 (olho brilhando no escuro); o.empurra 0..1 (cabeça baixa empurrando)
export function vaca(g, o = {}) {
  const t = o.t || 0, emp = o.empurra || 0, cor = '#ece7dc', corS = '#bdb4a2', casco = '#2e2824';
  g.save();
  g.fillStyle = 'rgba(0,0,0,.3)'; elip(g, 0, 6, 330, 30); g.fill();
  // pernas: coxa grossa → joelho → canela fina → casco
  const perna = (x, c, tras) => { membroV(g, [[x, -330], [x + (tras ? -14 : 8), -170], [x + (tras ? 4 : 0), -50]], 64, 38, c, corS);
    forma(g, [[x - 22, -54], [x + 24, -54], [x + 28, 0], [x - 26, 0]]); pinta(g, casco, 5); linha2(g, x + 2, -54, x + 2, 0); };
  perna(-190, corS, true); perna(140, corS, false);
  perna(-130, cor, true); perna(200, cor, false);   // pernas da frente atrás do corpo: nascem embaixo do peito
  // rabo com tufo
  g.save(); g.lineCap = 'round'; traco(g, [[-300, -500], [-350, -380, -324 + Math.sin(t * 3) * 22, -240]]); g.strokeStyle = L; g.lineWidth = 16; g.stroke(); g.strokeStyle = cor; g.lineWidth = 8; g.stroke(); g.restore();
  elip(g, -326 + Math.sin(t * 3) * 22, -226, 18, 32); pinta(g, casco, 5);
  // corpo arredondado + corcova + barbela
  const corpo = [[-310, -440], [-320, -560, -200, -580, -60, -560], [20, -560], [40, -690, 190, -700, 210, -560], [290, -530, 300, -420, 270, -350], [250, -290, 120, -270, 20, -280], [-120, -270, -280, -280, -310, -440]];
  cel(g, corpo, cor, corS, 26, 20);
  g.save(); forma(g, corpo); g.clip(); g.fillStyle = 'rgba(140,128,110,.22)'; elip(g, -150, -410, 90, 50); g.fill(); elip(g, 120, -620, 50, 26); g.fill(); g.restore();
  const barb = [[220, -400], [250, -300, 230, -190, 200, -180], [170, -200, 190, -300, 170, -380]];
  cel(g, barb, cor, corS, 8, 6, 6);
  // cabeça
  g.save(); g.translate(300, -500 + emp * 140); g.rotate(0.4 + emp * 0.5);
  const cb = [[-50, -60], [30, -100, 120, -80, 170, -40], [210, 0, 214, 50, 170, 74], [100, 90, 20, 70, -40, 30]];
  cel(g, cb, cor, corS, 12, 10);
  // focinho largo cinza-escuro do zebu, com narinas
  forma(g, [[120, 0], [150, -14, 200, -8, 214, 20], [222, 52, 206, 82, 170, 82], [134, 82, 112, 60, 120, 0]]); pinta(g, '#4a4440', 6);
  for (const [nx, ny] of [[162, 30], [198, 26]]) { elip(g, nx, ny, 9, 13); g.fillStyle = '#16111a'; g.fill(); }
  g.strokeStyle = '#2a2420'; g.lineWidth = 4; g.beginPath(); g.moveTo(140, 66); g.quadraticCurveTo(172, 76, 204, 62); g.stroke();
  // chifres curtos e grossos
  for (const dx of [0, 40]) { forma(g, [[dx - 6, -72], [dx - 18, -130, dx + 8, -150], [dx + 24, -80]]); pinta(g, '#d6caa6', 5); }
  // orelha grande caída (zebu)
  const orelha = [[-10, -40], [-80, 0, -110, 90, -80, 140], [-50, 150, -20, 60, 10, 0]];
  cel(g, orelha, cor, corS, 8, 8, 6); forma(g, [[-30, 10], [-70, 60, -74, 110], [-40, 60]]); g.fillStyle = '#d9a8a0'; g.fill();
  if ((o.olhos || 0) > 0.05) { g.save(); g.globalCompositeOperation = 'lighter'; const hl = g.createRadialGradient(70, -20, 2, 70, -20, 110); hl.addColorStop(0, `rgba(255,214,90,${0.6 * o.olhos})`); hl.addColorStop(1, 'rgba(255,214,90,0)'); g.fillStyle = hl; g.fillRect(-40, -130, 220, 220); g.restore(); brilhoOlho(g, 70, -20, 20, '#ffd65a', t); }
  else { elip(g, 70, -20, 14, 12); g.fillStyle = '#1a1410'; g.fill(); elip(g, 66, -25, 4, 4); g.fillStyle = '#fff'; g.fill(); g.strokeStyle = '#8a8274'; g.lineWidth = 5; g.beginPath(); g.moveTo(52, -36); g.quadraticCurveTo(70, -42, 90, -36); g.stroke(); }
  g.restore();
  g.restore();
}
// olhos da vaca no escuro, de frente (dois)
export function olhosVaca(g, x, y, s, t, a = 1) {
  g.save(); g.translate(x, y); g.scale(s, s);
  for (const dx of [-90, 90]) { g.save(); g.globalCompositeOperation = 'lighter'; const hl = g.createRadialGradient(dx, 0, 2, dx, 0, 120); hl.addColorStop(0, `rgba(255,214,90,${0.55 * a})`); hl.addColorStop(1, 'rgba(255,214,90,0)'); g.fillStyle = hl; g.fillRect(dx - 120, -120, 240, 240); g.restore(); g.globalAlpha = a; brilhoOlho(g, dx, 0, 22, '#ffd65a', t + dx); g.globalAlpha = 1; }
  g.restore();
}
function membroV(g, pts, w0, w1, cor, corS) {   // perna que afina
  for (let i = 0; i < pts.length - 1; i++) { const w = w0 + (w1 - w0) * (i / (pts.length - 2 || 1)); tubo(g, [pts[i], pts[i + 1]], w, cor, corS); }
}
function linha2(g, x0, y0, x1, y1) { g.strokeStyle = L; g.lineWidth = 3; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); }

// ======================= PRINCESA (chihuahua de 2 kg, de frente) =======================
// o.tremor 0..1; o.late 0..1 (boca aberta); o.dorme true; o.pose 'sentada' (padrão) | 'pose' (heroína, peito estufado)
export function princesa(g, o = {}) {
  const t = o.t || 0, tr = (o.tremor || 0) * Math.sin(t * 60) * 3, late = o.late || 0, cor = '#d9a45e', corS = '#a9773a', claro = '#f2d4a2';
  g.save(); g.translate(tr, 0);
  g.fillStyle = 'rgba(0,0,0,.3)'; elip(g, 0, 4, 90, 14); g.fill();
  if (o.dorme) {   // enrolada dormindo
    cel(g, [[-90, 0], [-100, -80, 0, -96], [100, -80, 90, 0]], cor, corS, 10, 6);
    elip(g, 46, -34, 46, 38); pinta(g, cor, 6); forma(g, [[20, -60], [10, -130], [50, -70]]); pinta(g, cor, 5); forma(g, [[56, -66], [90, -124], [80, -56]]); pinta(g, cor, 5);
    g.strokeStyle = L; g.lineWidth = 4; for (const x of [34, 60]) { g.beginPath(); g.arc(x, -36, 7, 0.2, 2.9); g.stroke(); }
    forma(g, [[-20, -78], [0, -96], [20, -78], [0, -66]]); pinta(g, '#ff7ab0', 4);
    g.restore(); return;
  }
  const est = o.pose === 'pose' ? 1 : 0, enc = (o.tremor || 0) > 0.3 && !late ? 1 : 0;
  g.scale(1 + enc * 0.06, 1 - enc * 0.12);
  // corpo sentado + patinhas finas
  cel(g, [[-56, 0], [-70, -80, -40, -150], [40, -150], [70, -80, 56, 0]], cor, corS, 10, 6);
  elip(g, 0, -86, 30 + est * 8, 46); g.fillStyle = claro; g.fill();
  for (const s of [-1, 1]) { tubo(g, [[s * 22, -70], [s * 24, -6]], 12, cor, corS); elip(g, s * 26, -2, 12, 7); pinta(g, claro, 4); }
  // cabeça de maçã, olhos enormes, orelhas gigantes
  g.save(); g.translate(0, -186 - est * 6); g.rotate(est * -0.12);
  for (const s of [-1, 1]) { const ey = enc ? 70 : 0, ex = enc ? 40 : 0; forma(g, [[s * 30, -40], [s * (110 + ex), -150 + ey * 1.4], [s * 96, -20]]); pinta(g, cor, 6); forma(g, [[s * 40, -42], [s * (98 + ex), -122 + ey * 1.2], [s * 86, -30]]); g.fillStyle = '#e8a0a0'; g.fill(); }
  elip(g, 0, 0, 76, 64); pinta(g, cor, 7);
  elip(g, 0, 34, 34, 24); pinta(g, claro, 5);
  for (const s of [-1, 1]) { elip(g, s * 32, -6, 22, 24); g.fillStyle = '#15100d'; g.fill(); g.strokeStyle = L; g.lineWidth = 5; g.stroke(); elip(g, s * 32 - 7, -14, 8, 8); g.fillStyle = '#fff'; g.fill(); elip(g, s * 32 + 6, -2, 3, 3); g.fill(); }
  elip(g, 0, 22, 9, 6); g.fillStyle = L; g.fill();
  if (late > 0.05) { elip(g, 0, 42, 12, 6 + 12 * late); pinta(g, '#7a2030', 4); elip(g, 0, 46 + 6 * late, 7, 4 * late); g.fillStyle = '#ff8aa0'; g.fill(); }
  else { g.strokeStyle = L; g.lineWidth = 4; g.beginPath(); g.moveTo(-10, 40); g.quadraticCurveTo(0, 46, 10, 40); g.stroke(); }
  // laço rosa
  g.save(); g.translate(46, -54); g.rotate(0.3); for (const s of [-1, 1]) { forma(g, [[0, 0], [s * 34, -20], [s * 34, 20]]); pinta(g, '#ff6aa8', 4); } elip(g, 0, 0, 9, 9); pinta(g, '#ff9ac6', 4); g.restore();
  g.restore();
  g.restore();
}

// ======================= O VELHO (llanero, chapéu de palha, bigode branco) =======================
// o.T; o.fala 0..1; o.dorme true (olhos fechados); o.aponta 0..1 (braço direito apontando); o.ronco 0..1 (bolha)
// o.rede true: deitado na rede (de frente); senão em pé (sonâmbulo).
const VE = { pele: '#b07a52', peleS: '#8a5a3a', cam: '#f0ece2', camS: '#c9c2b2', calca: '#3a3a44', calcaS: '#2a2a32', bigode: '#f2efe8', palha: '#d4b46a', palhaS: '#a08440' };
function cabecaVelho(g, o) {
  const T = o.T || 0, fala = o.fala || 0;
  elip(g, 0, 0, 92, 102); pinta(g, VE.pele, 7);
  g.fillStyle = 'rgba(0,0,0,.12)'; elip(g, 30, 20, 60, 70); g.fill();
  // rugas, sobrancelhas brancas
  g.strokeStyle = VE.peleS; g.lineWidth = 4; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(-40, -58 + i * 12); g.quadraticCurveTo(0, -64 + i * 12, 40, -58 + i * 12); g.stroke(); }
  for (const s of [-1, 1]) { g.fillStyle = VE.bigode; forma(g, [[s * 12, -34], [s * 56, -42], [s * 60, -30], [s * 14, -26]]); g.fill(); g.strokeStyle = L; g.lineWidth = 3; g.stroke();
    if (o.dorme) { g.strokeStyle = L; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(s * 34 - 16, -8); g.quadraticCurveTo(s * 34, 2, s * 34 + 16, -8); g.stroke(); }
    else { elip(g, s * 34, -8, 13, 12); g.fillStyle = '#fbf8f1'; g.fill(); g.strokeStyle = L; g.lineWidth = 5; g.stroke(); elip(g, s * 34 + 2, -6, 6, 7); g.fillStyle = '#2a1a10'; g.fill(); } }
  // nariz grande
  forma(g, [[-6, -10], [-22, 32], [0, 40], [18, 32]]); pinta(g, VE.peleS, 5);
  // boca + bigodão branco
  const bo = 4 + fala * 26; elip(g, 0, 66, 22, bo / 2); pinta(g, '#4a1a16', 5);
  forma(g, [[0, 44], [40, 40, 74, 56, 70, 80], [50, 66, 20, 60], [0, 60], [-20, 60, -50, 66, -70, 80], [-74, 56, -40, 40]]); pinta(g, VE.bigode, 5);
  // orelhas
  for (const s of [-1, 1]) { elip(g, s * 92, 0, 16, 26); pinta(g, VE.pele, 5); }
  // chapéu de palha (aba menor que o do Silbón, bem cuidado)
  g.save(); g.translate(0, -70); elip(g, 0, 0, 170, 34); pinta(g, VE.palhaS, 6); elip(g, 0, -6, 164, 26); g.fillStyle = VE.palha; g.fill();
  cel(g, [[-80, -8], [-86, -90, -30, -110], [30, -110], [86, -90, 80, -8]], VE.palha, VE.palhaS, 12, 6, 6);
  forma(g, [[-82, -30], [82, -30], [80, -10], [-80, -10]]); pinta(g, '#8a2a2a', 4); g.restore();
  if ((o.ronco || 0) > 0.02) { const r = 10 + 30 * o.ronco; elip(g, 70, 70, r, r); g.fillStyle = 'rgba(200,230,255,.35)'; g.fill(); g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 3; g.stroke(); }
}
export function velho(g, o = {}) {
  const T = o.T || 0, k = o.k || 1, resp = Math.sin(T * 1.6) * 4;
  g.save(); g.translate(o.x || 0, o.y || 0); g.scale(k, k);
  if (o.rede) {   // rede listrada (de frente): o corpo afunda dentro, pés saem pela ponta direita, braço cai pela borda
    const bal = Math.sin(T * 0.9) * 10, B = (x) => x + bal, ap = o.aponta || 0;
    g.strokeStyle = '#d8c8a0'; g.lineWidth = 6; for (const s2 of [-1, 1]) { g.beginPath(); g.moveTo(s2 * 470, -560); g.lineTo(B(s2 * 320), -340); g.stroke(); }
    const fundo = [[B(-320), -340], [B(-120), -330, B(120), -330, B(320), -340], [B(120), -60, B(-120), -60, B(-320), -340]];
    const frente = [[B(-320), -340], [B(-120), -170, B(120), -170, B(320), -340], [B(120), -60, B(-120), -60, B(-320), -340]];
    const listras = (shape, escurece) => { g.save(); forma(g, shape); g.clip(); g.fillStyle = escurece ? '#7a2018' : '#c23a2a'; g.fillRect(-400, -420, 800, 400);
      for (let i = 0; i < 10; i++) { g.fillStyle = ['#f2b632', '#2a7a5a', '#f0ece2'][i % 3]; g.globalAlpha = escurece ? 0.5 : 1; g.fillRect(B(-360) + i * 78, -420, 24, 400); } g.globalAlpha = 1;
      if (!escurece) { g.fillStyle = 'rgba(0,0,0,.22)'; forma(g, [[B(-320), -340], [B(-120), -120, B(120), -120, B(320), -340], [B(120), -60, B(-120), -60, B(-320), -340]]); g.fill(); }
      g.restore(); forma(g, shape); g.strokeStyle = L; g.lineWidth = 7; g.stroke(); };
    g.save(); g.translate(0, resp * 0.3);
    listras(fundo, true);
    // corpo deitado: pernas até a ponta direita (pés com alpargatas para fora), tronco, cabeça afundada à esquerda
    tubo(g, [[B(40), -250], [B(220), -300], [B(300), -360]], 50, VE.calca, VE.calcaS);
    for (const dy of [0, 26]) { forma(g, [[B(290), -390 + dy], [B(350), -410 + dy], [B(360), -376 + dy], [B(296), -360 + dy]]); pinta(g, '#d8c8a0', 5); }
    cel(g, [[B(-160), -300], [B(-60), -330, B(60), -320, B(80), -270], [B(60), -210, B(-120), -210, B(-170), -240]], VE.cam, VE.camS, 10, 8);
    g.save(); g.translate(B(-210), -300); g.rotate(-0.25); g.scale(0.62, 0.62); cabecaVelho(g, o); g.restore();
    listras(frente, false);
    // franja presa na borda de baixo
    g.strokeStyle = '#f2b632'; g.lineWidth = 5; g.lineCap = 'round'; for (let i = 0; i <= 12; i++) { const u = i / 12, x = (1 - u) ** 3 * -320 + 3 * (1 - u) ** 2 * u * -120 + 3 * (1 - u) * u * u * 120 + u ** 3 * 320, y = (1 - u) ** 3 * -340 + 3 * (1 - u) ** 2 * u * -60 + 3 * (1 - u) * u * u * -60 + u ** 3 * -340;
      g.beginPath(); g.moveTo(B(x), y); g.lineTo(B(x), y + 46); g.stroke(); }
    // braço: cai pela borda da frente (ou aponta para cima)
    const ombro = [B(10), -262], cot = [B(90 + ap * 40), -190 - ap * 160], mao = [B(110 + ap * 140), -70 - ap * 300];
    tubo(g, [ombro, cot], 34, VE.cam, VE.camS); tubo(g, [cot, mao], 28, VE.pele, VE.peleS); elip(g, mao[0], mao[1], 22, 20); pinta(g, VE.pele, 5);
    g.restore(); g.restore(); return;
  }
  // em pé, sonâmbulo
  g.fillStyle = 'rgba(0,0,0,.3)'; elip(g, 0, 4, 150, 22); g.fill();
  for (const s of [-1, 1]) { tubo(g, [[s * 40, -320], [s * 44, -40]], 54, s < 0 ? VE.calca : VE.calcaS, VE.calcaS, s); forma(g, [[s * 44 - 34, -40], [s * 44 + s * 60, -36], [s * 44 + s * 66, 4], [s * 44 - 34, 4]]); pinta(g, '#d8c8a0', 5); }   // alpargatas
  g.save(); g.translate(0, resp);
  cel(g, [[-100, -320], [-120, -480, -100, -560], [100, -560], [120, -480, 100, -320]], VE.cam, VE.camS, 12, 8);
  for (let i = 0; i < 4; i++) { elip(g, 0, -520 + i * 50, 6, 6); g.fillStyle = '#9a9488'; g.fill(); }   // botões
  forma(g, [[-104, -330], [104, -330], [104, -300], [-104, -300]]); pinta(g, '#5a3a22', 5);   // cinto
  const ap = o.aponta || 0;
  tubo(g, [[-110, -540], [-140, -420], [-120, -300]], 40, VE.cam, VE.camS, -1); elip(g, -120, -290, 24, 22); pinta(g, VE.pele, 5);
  tubo(g, [[110, -540], [150 + ap * 70, -420 - ap * 60]], 40, VE.cam, VE.camS, 1); tubo(g, [[150 + ap * 70, -420 - ap * 60], [140 + ap * 200, -300 - ap * 230]], 34, VE.cam, VE.camS, 1); elip(g, 140 + ap * 206, -296 - ap * 234, 24, 22); pinta(g, VE.pele, 5);
  tubo(g, [[0, -560], [0, -600]], 46, VE.peleS);
  g.save(); g.translate(0, -690); cabecaVelho(g, o); g.restore();
  g.restore(); g.restore();
}

// ======================= O TURISTA (camisa florida, câmera no pescoço) =======================
// o.T; o.danca 0..1 (gira com a cadeira); o.expr 'feliz' | 'medo'
export function cadeira(g, x, y, s = 1, rot = 0) {   // cadeira de madeira com assento de couro (típica)
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s);
  for (const dx of [-70, 70]) { forma(g, [[dx - 10, -420], [dx + 10, -420], [dx + 12, 0], [dx - 12, 0]]); pinta(g, '#7a4a26', 5); }
  for (const dx of [-60, 60]) { forma(g, [[dx - 9, -200], [dx + 9, -200], [dx + 10, 0], [dx - 10, 0]]); pinta(g, '#6a3e1e', 5); }
  forma(g, [[-90, -220], [90, -220], [80, -180], [-80, -180]]); pinta(g, '#a06a3a', 5);
  forma(g, [[-70, -410], [70, -410], [70, -300], [-70, -300]]); pinta(g, '#8a5a32', 5);
  g.fillStyle = 'rgba(0,0,0,.15)'; g.fillRect(-60, -390, 120, 10); g.fillRect(-60, -340, 120, 10);
  g.restore();
}
export function turista(g, o = {}) {
  const T = o.T || 0, k = o.k || 1, d = o.danca || 0, sw = Math.sin(T * 5) * 0.12 * d, pele = '#f2b8a0', peleS = '#d88a74', medo = o.expr === 'medo';
  if (o.comCadeira !== false) cadeira(g, (o.x || 0) + 230 * k + Math.sin(T * 5) * 30 * d * k, (o.y || 0), 0.95 * k, -sw * 1.5 + 0.12);
  g.save(); g.translate(o.x || 0, o.y || 0); g.scale(k, k); g.rotate(sw - 0.1 * d);
  g.fillStyle = 'rgba(0,0,0,.3)'; elip(g, 0, 4, 140, 20); g.fill();
  // pernas de bermuda, meia branca e tênis
  for (const s of [-1, 1]) { const p = Math.sin(T * 10 + s) * 18 * d;
    tubo(g, [[s * 36, -300], [s * 40 + p, -40]], 44, pele, peleS, s); forma(g, [[s * 40 + p - 26, -90], [s * 40 + p + 26, -90], [s * 40 + p + 24, -40], [s * 40 + p - 24, -40]]); pinta(g, '#fff', 4);
    forma(g, [[s * 40 + p - 32, -40], [s * 40 + p + s * 60, -36], [s * 40 + p + s * 64, 4], [s * 40 + p - 32, 4]]); pinta(g, '#3a7ad8', 5);
    forma(g, [[s * 36 - 40, -360], [s * 36 + 40, -360], [s * 40 + 40, -230], [s * 40 - 40, -230]]); pinta(g, '#c8b88a', 5); }
  // barriga e camisa florida
  const cm = [[-120, -330], [-130, -500, -100, -570], [100, -570], [130, -500, 120, -330]];
  cel(g, cm, '#2ab0a0', '#1a8070', 12, 8);
  g.save(); forma(g, cm); g.clip(); for (let i = 0; i < 9; i++) { const fx = -100 + hash(i) * 200, fy = -560 + hash(i * 3) * 230; for (let p = 0; p < 5; p++) { const a = p * 1.256; elip(g, fx + Math.cos(a) * 14, fy + Math.sin(a) * 14, 11, 8, a); g.fillStyle = i % 2 ? '#ff6a8a' : '#ffd23a'; g.fill(); } elip(g, fx, fy, 6, 6); g.fillStyle = '#fff'; g.fill(); } g.restore();
  // braços segurando a cadeira como par de dança
  tubo(g, [[-110, -540], [-60, -620], [60, -660]], 38, pele, peleS, -1); tubo(g, [[110, -540], [200, -470], [260, -420]], 38, pele, peleS, 1);   // um braço no alto (par de dança), outro na "cintura" da cadeira
  // câmera no pescoço
  g.strokeStyle = L; g.lineWidth = 6; g.beginPath(); g.moveTo(-50, -580); g.lineTo(-10, -470); g.lineTo(40, -580); g.stroke();
  forma(g, [[-44, -500], [36, -500], [36, -440], [-44, -440]]); pinta(g, '#2a2a30', 5); elip(g, -4, -470, 18, 18); pinta(g, '#4a5a7a', 4);
  // cabeça: queimado de sol, óculos na testa, boné
  tubo(g, [[0, -570], [0, -610]], 44, peleS);
  g.save(); g.translate(0, -690);
  elip(g, 0, 0, 86, 92); pinta(g, pele, 7); g.fillStyle = 'rgba(230,80,70,.35)'; elip(g, 0, 10, 70, 30); g.fill();
  forma(g, [[-90, -30], [-80, -100, 0, -110], [80, -100, 90, -30]]); pinta(g, '#f2f2ea', 6); forma(g, [[40, -44], [120, -50, 160, -30], [150, -8, 40, -18]]); pinta(g, '#e8e8e0', 5);   // boné
  for (const s of [-1, 1]) { elip(g, s * 32, -46, 22, 14); pinta(g, '#2a2a30', 4); }   // óculos escuros na testa
  if (medo) { for (const s of [-1, 1]) { elip(g, s * 30, 4, 16, 20); g.fillStyle = '#fff'; g.fill(); g.strokeStyle = L; g.lineWidth = 5; g.stroke(); elip(g, s * 30, 6, 5, 5); g.fillStyle = L; g.fill(); } elip(g, 0, 50, 16, 20); pinta(g, '#5a1a16', 5); }
  else { for (const s of [-1, 1]) { g.strokeStyle = L; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.arc(s * 30, 6, 13, 3.5, 5.9); g.stroke(); } g.beginPath(); g.arc(0, 34, 28, 0.2, 2.9); g.fillStyle = '#5a1a16'; g.fill(); g.strokeStyle = L; g.lineWidth = 5; g.stroke(); }
  g.restore();
  g.restore();
}
