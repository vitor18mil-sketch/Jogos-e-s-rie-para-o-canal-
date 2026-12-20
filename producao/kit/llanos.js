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
function sacoOssos(g, x, y, s = 1, t = 0, sw = 0) {
  g.save(); g.translate(x, y); g.rotate(sw);
  // ossos saindo pela boca do saco
  osso(g, -40 * s, -250 * s, -0.5, 150 * s, 18 * s); osso(g, 20 * s, -270 * s, 0.35, 130 * s, 16 * s); osso(g, -6 * s, -280 * s, -0.08, 110 * s, 14 * s);
  const sc = [[-120 * s, -220 * s], [-60 * s, -250 * s, 60 * s, -250 * s, 120 * s, -220 * s], [170 * s, -60 * s, 120 * s, 40 * s], [0, 70 * s], [-120 * s, 40 * s], [-170 * s, -60 * s, -120 * s, -220 * s]];
  cel(g, sc, SB.saco, SB.sacoS, 16 * s, 10 * s, 7);
  g.save(); forma(g, sc); g.clip(); g.strokeStyle = 'rgba(60,44,20,.35)'; g.lineWidth = 3;   // trama da juta
  for (let i = -8; i < 9; i++) { g.beginPath(); g.moveTo(i * 22 * s, -260 * s); g.lineTo(i * 22 * s + 30 * s, 80 * s); g.stroke(); }
  for (let j = 0; j < 14; j++) { g.beginPath(); g.moveTo(-180 * s, -240 * s + j * 24 * s); g.lineTo(180 * s, -230 * s + j * 24 * s); g.stroke(); }
  // remendo e manchas
  g.fillStyle = 'rgba(40,28,16,.35)'; elip(g, 50 * s, -40 * s, 40 * s, 26 * s, 0.4); g.fill(); g.restore();
  // amarração
  g.strokeStyle = L; g.lineWidth = 16 * s; g.beginPath(); g.moveTo(-90 * s, -210 * s); g.quadraticCurveTo(0, -190 * s, 90 * s, -210 * s); g.stroke(); g.strokeStyle = '#7a5a2a'; g.lineWidth = 8 * s; g.stroke();
  g.restore();
}
function chapeuLlanero(g, x, y, s = 1, rot = 0) {   // chapéu de palha de aba larga (aba em elipse vista um pouco de baixo)
  g.save(); g.translate(x, y); g.rotate(rot);
  elip(g, 0, 0, 240 * s, 52 * s); pinta(g, SB.palhaS, 7);
  elip(g, 0, -8 * s, 232 * s, 40 * s); g.fillStyle = SB.palha; g.fill();
  g.save(); elip(g, 0, -8 * s, 232 * s, 40 * s); g.clip(); g.strokeStyle = 'rgba(120,90,30,.45)'; g.lineWidth = 3;   // trança da palha
  for (let i = 0; i < 16; i++) { g.beginPath(); g.ellipse(0, -8 * s, (232 - i * 14) * s, (40 - i * 2.4) * s, 0, 0, 6.28); g.stroke(); } g.restore();
  // fiapos soltos na aba
  g.strokeStyle = SB.palhaS; g.lineWidth = 4; for (let i = 0; i < 9; i++) { const a = 0.2 + i * 0.34, ex = Math.cos(a) * 236 * s, ey = Math.sin(a) * 48 * s; g.beginPath(); g.moveTo(ex, ey); g.lineTo(ex + Math.cos(a) * 26 * s, ey + 10 * s + hash(i) * 10 * s); g.stroke(); }
  const copa = [[-96 * s, -12 * s], [-104 * s, -120 * s, -40 * s, -150 * s], [0, -138 * s], [40 * s, -150 * s, 104 * s, -120 * s, 96 * s, -12 * s]];
  cel(g, copa, SB.palha, SB.palhaS, 14 * s, 8 * s, 7);
  forma(g, [[-98 * s, -34 * s], [98 * s, -34 * s], [96 * s, -12 * s], [-96 * s, -12 * s]]); pinta(g, SB.fita, 5);
  g.restore();
}
// rosto sempre no escuro: cabeça escura, um olho brilhando, boca em bico
function cabecaSilbon(g, t, o) {
  const inv = !!o.invertido, ch = o.chapeu !== false && !inv;
  // cabelo comprido e ralo (cai por cima do rosto; invertido: cai para o alto dele)
  const dir = inv ? -1 : 1;
  g.save(); g.lineCap = 'round';
  for (let i = 0; i < 15; i++) { const x0 = -64 + i * 9.5, sw = Math.sin(t * 1.3 + i * 0.7) * 10, len = 170 + hash(i * 3) * 120;
    traco(g, [[x0, -60 * dir], [x0 + sw * 0.5, 40 * dir, x0 + sw + (x0 < 0 ? -10 : 10), (len - 60) * dir]]); g.strokeStyle = SB.cab; g.lineWidth = 7 + hash(i) * 4; g.stroke(); }
  g.restore();
  elip(g, 0, 0, 72, 96); pinta(g, '#100d0c', 7);   // rosto na sombra
  // olho: um só brilha (o outro some no escuro)
  brilhoOlho(g, 24, -14 * dir, 13, '#ffcf6a', t);
  elip(g, -26, -14 * dir, 9, 6); g.fillStyle = 'rgba(255,207,106,.18)'; g.fill();
  // boca em bico de assobio
  const a = o.assobio || 0;
  elip(g, 4, 46 * dir, 15, 13); g.fillStyle = '#2a1c18'; g.fill(); g.strokeStyle = `rgba(190,150,110,${0.35 + 0.5 * a})`; g.lineWidth = 6; g.stroke();
  elip(g, 4, 46 * dir, 5, 5); g.fillStyle = '#000'; g.fill();
  // mechas da frente por cima do rosto (deixam o olho aparecer)
  g.save(); g.lineCap = 'round';
  for (const [x0, x1] of [[-50, -64], [-30, -40], [-6, -14], [48, 60], [62, 74]]) { traco(g, [[x0, -80 * dir], [x0 + 4, 10 * dir, x1 + Math.sin(t + x0) * 4, 120 * dir]]); g.strokeStyle = SB.cab; g.lineWidth = 9; g.stroke(); }
  g.restore();
  if (ch) chapeuLlanero(g, 0, -56, 1, -0.06);
}
export function silbon(g, o = {}) {
  const t = o.t || 0, r = Math.sin(t * 1.1) * 8, pose = o.pose || 'pe';
  g.save();
  g.fillStyle = 'rgba(0,0,0,.35)'; if (pose === 'pe' || pose === 'encolhido') { elip(g, 0, 4, 190, 26); g.fill(); }
  const enc = pose === 'encolhido' ? 1 : 0, sent = pose === 'sentado';
  // ---------- pernas ----------
  if (sent) {   // pernas dobradas de aranha: joelhos acima dos ombros
    for (const s of [-1, 1]) { tubo(g, [[s * 40, -40], [s * 170, -560], [s * 210, 120]], 40, s < 0 ? SB.calca : SB.calcaS, SB.calcaS, s);
      elip(g, s * 172, -560, 30, 32); pinta(g, SB.calcaS, 5);
      tubo(g, [[s * 210, 60], [s * 212, 150]], 22, SB.pele, SB.peleS, s);   // canela nua (calça arregaçada)
      forma(g, [[s * 196, 140], [s * 300, 150], [s * 306, 176], [s * 196, 176]]); pinta(g, SB.peleS, 5); }
  } else {
    const kx = enc * 50;
    for (const s of [-1, 1]) { tubo(g, [[s * 40, -820 + enc * 40], [s * 60 + kx * s * 0.4, -420 + enc * 30], [s * 50, -110]], 40, s < 0 ? SB.calca : SB.calcaS, SB.calcaS, s);
      // barra rasgada arregaçada
      forma(g, [[s * 50 - 34, -150], [s * 50 + 34, -150], [s * 50 + 30, -100], [s * 50 + 12, -118], [s * 50 - 4, -96], [s * 50 - 20, -114], [s * 50 - 32, -98]]); pinta(g, SB.calca, 5);
      tubo(g, [[s * 50, -104], [s * 50, -34]], 22, SB.pele, SB.peleS, s);
      // pé descalço, ossudo
      forma(g, [[s * 50 - 20, -40], [s * 50 + s * 70, -30], [s * 50 + s * 96, -4], [s * 50 - 24, 4]]); pinta(g, SB.peleS, 5);
      for (let i = 0; i < 4; i++) { const dx = s * 50 + s * (58 + i * 10); elip(g, dx, -4, 7, 6); g.fillStyle = SB.pele; g.fill(); g.strokeStyle = L; g.lineWidth = 3; g.stroke(); } }
  }
  // ---------- tronco (comprido, magro, corcunda) ----------
  g.save(); g.translate(0, sent ? 0 : r * 0.3);
  const base = sent ? -40 : -800 + enc * 40, topo = base - 640 + enc * 60, inc = enc ? -60 : 30;
  // corda na cintura
  // camisa rasgada
  const tr = [[-70, base], [-80, base - 300, -100 + inc * 0.3, topo + 60], [-60 + inc, topo], [60 + inc, topo], [100 + inc * 0.3, topo + 60, 80, base - 300, 70, base],
    [52, base + 46], [30, base + 20], [10, base + 60], [-14, base + 22], [-40, base + 52]];
  cel(g, tr, SB.cam, SB.camS, 14, 10);
  g.save(); forma(g, tr); g.clip();
  g.fillStyle = 'rgba(40,30,18,.3)'; for (let i = 0; i < 5; i++) { elip(g, -40 + hash(i) * 90, base - 100 - hash(i * 3) * 440, 14 + hash(i * 7) * 16, 8 + hash(i * 5) * 10, hash(i) * 3); g.fill(); }   // manchas
  g.fillStyle = SB.peleS; forma(g, [[20, base - 260], [44, base - 240], [36, base - 200], [16, base - 214]]); g.fill();   // rasgo mostrando a costela
  g.strokeStyle = SB.camS; g.lineWidth = 4; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(-50, base - 380 + i * 40); g.quadraticCurveTo(0, base - 370 + i * 40, 46, base - 384 + i * 40); g.stroke(); }   // costelas marcando o pano
  g.restore();
  g.strokeStyle = L; g.lineWidth = 18; g.beginPath(); g.moveTo(-72, base - 30); g.quadraticCurveTo(0, base - 14, 72, base - 30); g.stroke(); g.strokeStyle = '#7a5a2a'; g.lineWidth = 9; g.stroke();
  // alça do saco atravessada no peito
  g.strokeStyle = L; g.lineWidth = 22; g.beginPath(); g.moveTo(-60 + inc, topo + 20); g.lineTo(70, base - 120); g.stroke(); g.strokeStyle = '#7a5a2a'; g.lineWidth = 12; g.stroke();
  // saco nas costas (aparece pelo lado direito)
  if (!sent && !o.semSaco) sacoOssos(g, 170, base - 120, 1, t, Math.sin(t * 1.3) * 0.04);
  // ---------- braços longuíssimos ----------
  const braco = (s) => {
    const ox = s * 80 + inc, oy = topo + 30, sw = Math.sin(t * 1.4 + s) * 12;
    let P;
    if (enc) P = [[ox, oy], [s * 170, oy + 200], [s * 60 + inc, oy - 40]];                       // mãos na frente do rosto
    else if (sent && s > 0) P = [[ox, oy], [s * 200, oy + 220], [s * 250 + (o.conta || 0) * 40, oy + 160 - (o.conta || 0) * 120]];
    else if (sent) P = [[ox, oy], [s * 180, oy + 260], [s * 230, oy + 470]];
    else P = [[ox, oy], [s * 140, oy + 320], [s * 150 + sw, oy + 640]];
    tubo(g, P, 30, s < 0 ? SB.cam : SB.camS, SB.camS, s);
    tubo(g, [P[1], P[2]], 24, s < 0 ? SB.pele : SB.peleS, SB.peleS, s);
    elip(g, P[1][0], P[1][1], 22, 22); pinta(g, SB.peleS, 5);
    // mão ossuda de dedos compridos
    const [hx, hy] = P[2], ang = Math.atan2(P[2][1] - P[1][1], P[2][0] - P[1][0]) - Math.PI / 2;
    g.save(); g.translate(hx, hy); g.rotate(ang);
    for (let i = 0; i < 4; i++) { const a = (i - 1.5) * 0.18; tubo(g, [[0, 0], [Math.sin(a) * 50, 50], [Math.sin(a) * 74, 104 + (i === 1 ? 14 : 0)]], 9, SB.pele, SB.peleS); }
    elip(g, 0, 8, 26, 22); pinta(g, SB.pele, 5); g.restore();
    if (sent && s > 0 && (o.conta || 0) > 0.05) osso(g, hx + 10, hy + 80, 0.5, 110, 16);
  };
  braco(-1);
  // pescoço e cabeça
  const hx = inc * 0.9, hy = topo - 130 + enc * 20;
  tubo(g, [[inc * 0.6, topo + 10], [hx, hy + 60]], 34, SB.peleS);
  g.save(); g.translate(hx, hy); g.rotate(enc ? 0.25 : 0.06); cabecaSilbon(g, t, o); g.restore();
  braco(1);
  if (sent) sacoOssos(g, -230, -20, 0.8, t, -0.08);
  g.restore();
  g.restore();
}
// pendurado de cabeça para baixo (para o susto): desenha só do peito para cima, invertido; origem = o ponto onde as pernas somem no alto
export function silbonPendurado(g, o = {}) {
  const t = o.t || 0, bal = Math.sin(t * 2) * 0.05;
  g.save(); g.rotate(bal);
  // tronco descendo do alto
  cel(g, [[-80, -40], [80, -40], [100, 420], [70, 520], [-70, 520], [-100, 420]], SB.cam, SB.camS, 14, 10);
  // braços pendurados (dedos abertos)
  for (const s of [-1, 1]) { tubo(g, [[s * 80, 470], [s * 160, 760], [s * 150, 1040]], 28, SB.pele, SB.peleS, s);
    g.save(); g.translate(s * 150, 1040); for (let i = 0; i < 4; i++) { const a = (i - 1.5) * 0.22; tubo(g, [[0, 0], [Math.sin(a) * 50, 50], [Math.sin(a) * 80, 110]], 9, SB.pele, SB.peleS); } elip(g, 0, 8, 26, 22); pinta(g, SB.pele, 5); g.restore(); }
  tubo(g, [[0, 500], [0, 590]], 34, SB.peleS);
  g.save(); g.translate(0, 690); g.rotate(Math.PI); cabecaSilbon(g, t, Object.assign({}, o, { invertido: false, chapeu: false })); g.restore();
  g.restore();
}

// ======================= VACA (zebu branco dos Llanos, de lado, olhando para a direita) =======================
// o.olhos 0..1 (olhos brilhando no escuro); o.empurra 0..1 (cabeça baixa empurrando)
export function vaca(g, o = {}) {
  const t = o.t || 0, emp = o.empurra || 0, cor = '#e9e4da', corS = '#bfb8aa', escura = '#7a746a';
  g.save();
  g.fillStyle = 'rgba(0,0,0,.3)'; elip(g, 0, 6, 330, 30); g.fill();
  // pernas
  for (const [x, c] of [[-200, corS], [-150, cor], [150, corS], [200, cor]]) { tubo(g, [[x, -300], [x + 6, -150], [x, -40]], 40, c, corS); forma(g, [[x - 24, -40], [x + 24, -40], [x + 26, 0], [x - 26, 0]]); pinta(g, '#3a3430', 5); }
  // rabo
  g.save(); g.lineCap = 'round'; traco(g, [[-290, -480], [-330, -360, -310 + Math.sin(t * 3) * 20, -230]]); g.strokeStyle = L; g.lineWidth = 16; g.stroke(); g.strokeStyle = cor; g.lineWidth = 8; g.stroke(); g.restore();
  elip(g, -312 + Math.sin(t * 3) * 20, -220, 18, 30); pinta(g, '#3a3430', 5);
  // corpo + corcova + barbela
  const corpo = [[-300, -500], [-120, -540], [40, -560], [80, -660, 170, -660, 200, -560], [260, -520], [280, -380], [240, -290], [60, -270], [-200, -280], [-300, -330]];
  cel(g, corpo, cor, corS, 20, 14);
  forma(g, [[230, -380], [250, -300, 220, -220], [180, -230], [200, -300]]); pinta(g, corS, 5);   // barbela
  g.fillStyle = 'rgba(120,110,96,.2)'; elip(g, -80, -420, 70, 40); g.fill();
  // cabeça
  g.save(); g.translate(290, -500 + emp * 120); g.rotate(0.35 + emp * 0.5);
  const cb = [[-40, -60], [80, -80], [180, -30], [200, 40], [150, 70], [20, 60], [-40, 20]];
  cel(g, cb, cor, corS, 12, 8);
  elip(g, 170, 30, 34, 30); pinta(g, '#cfa49a', 5); elip(g, 160, 30, 6, 8); g.fillStyle = L; g.fill(); elip(g, 182, 26, 6, 8); g.fill();   // focinho
  // orelha caída comprida (zebu) e chifrinhos
  forma(g, [[-10, -30], [-70, 40], [-60, 100], [-20, 40]]); pinta(g, corS, 5);
  forma(g, [[10, -70], [0, -120], [30, -76]]); pinta(g, '#d8cfb4', 4); forma(g, [[50, -78], [56, -128], [74, -80]]); pinta(g, '#d8cfb4', 4);
  // olho
  if ((o.olhos || 0) > 0.05) brilhoOlho(g, 70, -20, 16, `rgba(230,255,200,${o.olhos})`, t);
  else { elip(g, 70, -20, 13, 11); g.fillStyle = '#1a1410'; g.fill(); elip(g, 66, -24, 4, 4); g.fillStyle = '#fff'; g.fill(); g.strokeStyle = escura; g.lineWidth = 4; g.beginPath(); g.moveTo(54, -34); g.lineTo(88, -36); g.stroke(); }
  g.restore();
  g.restore();
}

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
  const est = o.pose === 'pose' ? 1 : 0;
  // corpo sentado + patinhas finas
  cel(g, [[-56, 0], [-70, -80, -40, -150], [40, -150], [70, -80, 56, 0]], cor, corS, 10, 6);
  elip(g, 0, -86, 30 + est * 8, 46); g.fillStyle = claro; g.fill();
  for (const s of [-1, 1]) { tubo(g, [[s * 22, -70], [s * 24, -6]], 12, cor, corS); elip(g, s * 26, -2, 12, 7); pinta(g, claro, 4); }
  // cabeça de maçã, olhos enormes, orelhas gigantes
  g.save(); g.translate(0, -186 - est * 6); g.rotate(est * -0.12);
  for (const s of [-1, 1]) { forma(g, [[s * 30, -40], [s * 110, -150], [s * 96, -20]]); pinta(g, cor, 6); forma(g, [[s * 40, -42], [s * 98, -122], [s * 86, -30]]); g.fillStyle = '#e8a0a0'; g.fill(); }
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
  if (o.rede) {   // rede listrada pendurada (de frente), o velho deitado dentro, braço caindo para fora
    const bal = Math.sin(T * 0.9) * 10;
    g.strokeStyle = '#d8c8a0'; g.lineWidth = 6; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 470, -560); g.lineTo(s * 300 + bal, -330); g.stroke(); }
    const rd = [[-320 + bal, -340], [-120 + bal, -150, 120 + bal, -150, 320 + bal, -340], [300 + bal, -260], [120 + bal, -60, -120 + bal, -60, -300 + bal, -260]];
    g.save(); g.translate(0, resp * 0.3);
    // velho deitado (cabeça à esquerda, apoiada)
    g.save(); g.translate(-170 + bal, -300); g.rotate(-0.35); g.scale(0.85, 0.85); cabecaVelho(g, o); g.restore();
    cel(g, [[-110 + bal, -300], [200 + bal, -290], [210 + bal, -230], [-100 + bal, -220]], VE.cam, VE.camS, 10, 6);
    cel(g, rd, '#c23a2a', '#8a2620', 10, 8);
    g.save(); forma(g, rd); g.clip(); for (let i = 0; i < 9; i++) { g.fillStyle = ['#f2b632', '#2a7a5a', '#f0ece2'][i % 3]; g.fillRect(-340 + bal + i * 80, -360, 26, 320); } g.restore();
    forma(g, rd); g.strokeStyle = L; g.lineWidth = 7; g.stroke();
    // franja da rede
    g.strokeStyle = '#f2b632'; g.lineWidth = 5; for (let i = 0; i < 14; i++) { const x = -260 + bal + i * 40; g.beginPath(); g.moveTo(x, -150 + Math.abs(x - bal) * 0.15 * -1 + 60); g.lineTo(x, -100 + Math.abs(x - bal) * 0.15 * -1 + 60); g.stroke(); }
    // braço pendurado para fora (ou apontando)
    const ap = o.aponta || 0;
    tubo(g, [[60 + bal, -250], [150 + bal + ap * 120, -150 - ap * 200], [160 + bal + ap * 280, -60 - ap * 260]], 34, VE.cam, VE.camS);
    elip(g, 160 + bal + ap * 280, -50 - ap * 260, 24, 22); pinta(g, VE.pele, 5);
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
  tubo(g, [[110, -540], [150 + ap * 120, -430 - ap * 130], [140 + ap * 260, -300 - ap * 260]], 40, VE.cam, VE.camS, 1); elip(g, 140 + ap * 266, -296 - ap * 264, 24, 22); pinta(g, VE.pele, 5);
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
  g.save(); g.translate(o.x || 0, o.y || 0); g.scale(k, k); g.rotate(sw);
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
  tubo(g, [[-110, -540], [-180, -450], [-120, -380]], 38, pele, peleS, -1); tubo(g, [[110, -540], [180, -470], [140, -400]], 38, pele, peleS, 1);
  // câmera no pescoço
  g.strokeStyle = L; g.lineWidth = 6; g.beginPath(); g.moveTo(-50, -580); g.lineTo(-10, -470); g.lineTo(40, -580); g.stroke();
  forma(g, [[-44, -500], [36, -500], [36, -440], [-44, -440]]); pinta(g, '#2a2a30', 5); elip(g, -4, -470, 18, 18); pinta(g, '#4a5a7a', 4);
  // cabeça: queimado de sol, óculos na testa, boné
  tubo(g, [[0, -570], [0, -610]], 44, peleS);
  g.save(); g.translate(0, -690);
  elip(g, 0, 0, 86, 92); pinta(g, pele, 7); g.fillStyle = 'rgba(230,80,70,.35)'; elip(g, 0, 10, 70, 30); g.fill();
  forma(g, [[-90, -30], [-80, -100, 0, -110], [80, -100, 90, -30]]); pinta(g, '#f2f2ea', 6); forma(g, [[40, -40], [150, -30], [150, -10], [40, -20]]); pinta(g, '#e8e8e0', 5);   // boné
  for (const s of [-1, 1]) { elip(g, s * 32, -46, 22, 14); pinta(g, '#2a2a30', 4); }   // óculos escuros na testa
  if (medo) { for (const s of [-1, 1]) { elip(g, s * 30, 4, 16, 20); g.fillStyle = '#fff'; g.fill(); g.strokeStyle = L; g.lineWidth = 5; g.stroke(); elip(g, s * 30, 6, 5, 5); g.fillStyle = L; g.fill(); } elip(g, 0, 50, 16, 20); pinta(g, '#5a1a16', 5); }
  else { for (const s of [-1, 1]) { g.strokeStyle = L; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.arc(s * 30, 6, 13, 3.5, 5.9); g.stroke(); } g.beginPath(); g.arc(0, 34, 28, 0.2, 2.9); g.fillStyle = '#5a1a16'; g.fill(); g.strokeStyle = L; g.lineWidth = 5; g.stroke(); }
  g.restore();
  g.restore();
  if (o.comCadeira !== false) cadeira(g, (o.x || 0) + 30 * k + Math.sin(T * 5) * 30 * d * k, (o.y || 0) - 30 * k, 0.95 * k, -sw * 1.5 + 0.08);
}
