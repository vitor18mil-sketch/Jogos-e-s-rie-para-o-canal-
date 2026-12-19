// Roleta de TVs (Formato 4). Parede de TVs antigas com chiado; monstros pulam de tela em tela até uma travar.
// roletaTVs(g, T, cfg)  cfg = { modo: 'dia'|'noite', monstros: [fn(g, w, h, t)], escolhido, escolhido2 }
//   cada monstro desenha centrado em (0,0) numa caixa w×h (y para baixo), já dentro do recorte da tela.
// tiquesTVs(cfg) → { cliques:[s], travas:[s] } para o som.  TVS_DUR(cfg) = duração da vinheta.
const LINHA = '#16111a';
// parede: x, y (topo), w, h, rotação (graus), carcaça, antena
const TVS = [
  [60, 1300, 330, 260, -1, 'madeira'], [400, 1320, 300, 240, 0.5, 'cinza'], [710, 1290, 320, 270, 1, 'bege'],
  [80, 1080, 280, 220, 1.5, 'escura'], [370, 1040, 350, 280, -0.5, 'madeira'], [730, 1080, 270, 210, -1.5, 'vermelha'],
  [110, 880, 250, 200, -2, 'bege'], [380, 810, 300, 230, 1, 'escura'], [700, 860, 290, 220, 0, 'cinza'],
  [150, 710, 220, 170, 2, 'cinza', 1], [420, 630, 240, 180, -1, 'madeira', 1], [700, 680, 230, 180, 1.5, 'escura', 1],
];
const CARC = { madeira: ['#7a5232', '#5a3a22'], cinza: ['#8d8c88', '#66655f'], bege: ['#cdbf9f', '#a3957a'], escura: ['#3d3c42', '#29282d'], vermelha: ['#a8392f', '#7a2620'], azul: ['#3a6fb0', '#27507f'] };
const CANAL = [3, 7, 11, 4, 9, 13, 2, 5, 8, 12, 6, 10];
const ALVO_DIA = 4, ALVO_V = 3, ALVO_S = 8;   // TV que trava (dia) / vilão / salvador
const ini = 0.6;

// ---------- aleatório determinístico ----------
const hash = (n) => { n = Math.sin(n * 127.1 + 311.7) * 43758.5453; return n - Math.floor(n); };
const ease = (x) => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x);
const eOut = (x) => x <= 0 ? 0 : x >= 1 ? 1 : 1 - Math.pow(1 - x, 3);
const lerp = (a, b, k) => a + (b - a) * k;

// chiado: 8 quadros de ruído pré-gerados
const RUIDO = [];
for (let k = 0; k < 8; k++) {
  const c = document.createElement('canvas'); c.width = 180; c.height = 140; const x = c.getContext('2d'), im = x.createImageData(180, 140);
  for (let i = 0; i < im.data.length; i += 4) { const v = hash(i * 0.37 + k * 1013.7) * 255; const l = (Math.floor(i / 720) + k) % 9 === 0 ? 40 : 0; im.data[i] = im.data[i + 1] = im.data[i + 2] = Math.min(255, v + l); im.data[i + 3] = 255; }
  x.putImageData(im, 0, 0); RUIDO.push(c);
}

// ---------- agenda dos pulos ----------
function pulos(lado, fim, alvo, escolhido, nM, semente) {
  const ts = []; let t = ini, dt = 0.055;
  while (t < fim) { ts.push(t); t += dt; dt *= 1.11; }
  ts[ts.length - 1] = fim; const n = ts.length;
  const cand = TVS.map((_, i) => i).filter((i) => lado === 0 || (lado < 0 ? TVS[i][0] + TVS[i][2] / 2 < 540 : TVS[i][0] + TVS[i][2] / 2 >= 540));
  const out = []; let ant = -1;
  for (let k = 0; k < n; k++) {
    let tv = k === n - 1 ? alvo : cand[Math.floor(hash(k * 7.3 + semente) * cand.length)];
    if (tv === ant || (k === n - 2 && tv === alvo)) tv = cand[(cand.indexOf(tv) + 1 + (tv === alvo ? 1 : 0)) % cand.length];
    if (k < n - 1 && tv === alvo) tv = cand[(cand.indexOf(tv) + 1) % cand.length];
    out.push({ t: ts[k], tv, m: ((escolhido - (n - 1 - k)) % nM + nM * 50) % nM }); ant = tv;
  }
  return out;
}
function agenda(cfg) {
  const nM = cfg.monstros.length;
  if (cfg._ag) return cfg._ag;
  cfg._ag = cfg.modo === 'noite'
    ? (() => { const [a, b] = cfg.travas || [2.75, 3.55]; return { cur: [pulos(-1, a, ALVO_V, cfg.escolhido, nM, 3.1), pulos(1, b, ALVO_S, cfg.escolhido2, nM, 9.7)], travas: [a, b] }; })()
    : (() => { const [a] = cfg.travas || [3.0]; return { cur: [pulos(0, a, ALVO_DIA, cfg.escolhido, nM, 5.3)], travas: [a] }; })();
  return cfg._ag;
}
// cfg.travas: tempo(s) em que a TV trava (casar com a voz dizendo o nome); cfg.nomes / cfg.subs: teletexto na TV travada
export const TVS_DUR = (cfg) => { const tr = cfg.travas || (cfg.modo === 'noite' ? [2.75, 3.55] : [3.0]); return tr[tr.length - 1] + (cfg.modo === 'noite' ? 1.65 : 1.4); };
export function tiquesTVs(cfg) { const a = agenda(cfg); return { cliques: a.cur.flatMap((c) => c.map((p) => p.t)).sort((x, y) => x - y), travas: a.travas, liga: ini - 0.45 }; }

// ---------- desenho ----------
function rr(g, x, y, w, h, r) { g.beginPath(); g.roundRect(x, y, w, h, r); }
function carcaca(g, w, h, tipo, ant, luzLed) {
  const [c, cs] = CARC[tipo];
  if (ant) { g.strokeStyle = LINHA; g.lineWidth = 9; g.lineCap = 'round'; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(w * 0.5, 4); g.lineTo(w * 0.5 + s * w * 0.32, -h * 0.5); g.stroke(); g.strokeStyle = '#9a9a96'; g.lineWidth = 4; g.stroke(); g.strokeStyle = LINHA; g.lineWidth = 9; g.fillStyle = '#9a9a96'; g.beginPath(); g.arc(w * 0.5 + s * w * 0.32, -h * 0.5, 7, 0, 6.3); g.fill(); g.lineWidth = 4; g.stroke(); g.lineWidth = 9; }
    rr(g, w * 0.36, -16, w * 0.28, 22, 10); g.fillStyle = '#4a4a4e'; g.fill(); g.lineWidth = 6; g.stroke(); }
  rr(g, 0, 0, w, h, 22); g.fillStyle = c; g.fill();
  g.fillStyle = cs; rr(g, 0, h * 0.82, w, h * 0.18, [0, 0, 22, 22]); g.fill(); g.fillRect(w - 12, 10, 8, h - 20);
  rr(g, 0, 0, w, h, 22); g.strokeStyle = LINHA; g.lineWidth = 7; g.stroke();
  // pés
  g.fillStyle = LINHA; g.fillRect(w * 0.12, h - 2, w * 0.12, 10); g.fillRect(w * 0.76, h - 2, w * 0.12, 10);
  // painel lateral: botões e alto-falante
  const px = w * 0.77; g.fillStyle = cs; rr(g, px, h * 0.1, w * 0.18, h * 0.7, 10); g.fill(); g.lineWidth = 4; g.stroke();
  for (let i = 0; i < 2; i++) { const by = h * (0.22 + i * 0.19); g.fillStyle = '#2a2a2e'; g.beginPath(); g.arc(px + w * 0.09, by, w * 0.045, 0, 6.3); g.fill(); g.stroke(); g.strokeStyle = '#bbb'; g.lineWidth = 3; g.beginPath(); g.moveTo(px + w * 0.09, by); g.lineTo(px + w * 0.09 + Math.cos(i * 2 + 0.6) * w * 0.035, by + Math.sin(i * 2 + 0.6) * w * 0.035); g.stroke(); g.strokeStyle = LINHA; g.lineWidth = 4; }
  g.strokeStyle = 'rgba(0,0,0,.45)'; g.lineWidth = 3; for (let i = 0; i < 4; i++) { const ly = h * (0.6 + i * 0.045); g.beginPath(); g.moveTo(px + w * 0.03, ly); g.lineTo(px + w * 0.15, ly); g.stroke(); }
  g.fillStyle = luzLed; g.beginPath(); g.arc(px + w * 0.09, h * 0.74, 5, 0, 6.3); g.fill();
}
const TELA = (w, h) => [w * 0.06, h * 0.09, w * 0.68, h * 0.72];
// conteúdo da tela. est: { tipo: 'chiado'|'monstro', m, liga (0..1), desliga (0..1), flash, tint }
function tela(g, w, h, est, T, i, cfg) {
  const [x, y, sw, sh] = TELA(w, h), r = Math.min(sw, sh) * 0.16;
  rr(g, x - 6, y - 6, sw + 12, sh + 12, r + 4); g.fillStyle = '#1d1c20'; g.fill(); g.strokeStyle = LINHA; g.lineWidth = 6; g.stroke();
  g.save(); rr(g, x, y, sw, sh, r); g.clip();
  g.fillStyle = '#07090b'; g.fillRect(x, y, sw, sh);
  // ligar/desligar: a imagem se espreme numa linha e num ponto
  let ky = 1, kx = 1;
  if (est.liga < 1) { ky = Math.max(0.01, ease(est.liga * 1.4 - 0.2)); kx = Math.min(1, est.liga * 3); }
  if (est.desliga > 0) { const d = est.desliga; ky = d < 0.5 ? Math.max(0.012, 1 - ease(d * 2)) : 0.012; kx = d < 0.5 ? 1 : Math.max(0, 1 - ease((d - 0.5) * 2)); }
  if (kx > 0.001) {
    g.save(); g.translate(x + sw / 2, y + sh / 2); g.scale(kx, ky);
    if (est.tipo === 'monstro') {
      const fc = est.fundo || cfg.monstros[est.m].fundo || ['#3d6f78', '#0a1a1f']; const fg = g.createRadialGradient(0, 0, 0, 0, 0, Math.max(sw, sh) * 0.6); fg.addColorStop(0, fc[0]); fg.addColorStop(1, fc[1]); g.fillStyle = fg; g.fillRect(-sw / 2, -sh / 2, sw, sh);
      const jit = (hash(Math.floor(T * 24) + i) - 0.5) * (est.estavel ? 2 : 10);
      g.save(); g.translate(jit, 0); cfg.monstros[est.m](g, sw, sh, T); g.restore();
      g.globalAlpha = est.estavel ? 0.10 : 0.28; g.imageSmoothingEnabled = false; g.drawImage(RUIDO[(Math.floor(T * 24) + i * 3) % 8], -sw / 2, -sh / 2, sw, sh); g.globalAlpha = 1;
    } else {
      g.imageSmoothingEnabled = false; g.drawImage(RUIDO[(Math.floor(T * 24) + i * 3) % 8], -sw / 2, -sh / 2, sw, sh);
      // fantasma de monstro passando no chiado, às vezes
      const fz = hash(Math.floor(T * 3) * 13 + i * 5.1);
      if (fz > 0.86 && cfg.monstros.length) { g.globalAlpha = 0.22; cfg.monstros[Math.floor(fz * 97) % cfg.monstros.length](g, sw, sh, T); g.globalAlpha = 1; }
    }
    if (est.flash > 0) { g.fillStyle = `rgba(255,255,255,${est.flash})`; g.fillRect(-sw / 2, -sh / 2, sw, sh); }
    g.restore();
    if (est.desliga > 0.5) { g.fillStyle = `rgba(255,255,255,${0.9 * (1 - (est.desliga - 0.5) * 2)})`; g.beginPath(); g.arc(x + sw / 2, y + sh / 2, 6 + 30 * kx, 0, 6.3); g.fill(); }
  }
  // cor do fósforo, linhas de varredura, curvatura
  g.globalCompositeOperation = 'multiply'; g.fillStyle = est.tint; g.fillRect(x, y, sw, sh); g.globalCompositeOperation = 'source-over';
  g.fillStyle = 'rgba(0,0,0,.28)'; const passo = Math.max(3, sh / 60); for (let ly = y + ((T * 40) % passo); ly < y + sh; ly += passo) g.fillRect(x, ly, sw, passo * 0.45);
  const bv = g.createRadialGradient(x + sw / 2, y + sh / 2, Math.min(sw, sh) * 0.3, x + sw / 2, y + sh / 2, Math.max(sw, sh) * 0.75); bv.addColorStop(0, 'rgba(0,0,0,0)'); bv.addColorStop(1, 'rgba(0,0,0,.75)'); g.fillStyle = bv; g.fillRect(x, y, sw, sh);
  const br = g.createLinearGradient(x, y, x + sw * 0.6, y + sh * 0.6); br.addColorStop(0, 'rgba(255,255,255,.16)'); br.addColorStop(0.5, 'rgba(255,255,255,0)'); g.fillStyle = br; g.fillRect(x, y, sw, sh);
  if (est.nome && est.kNome > 0) {   // teletexto com o nome, digitado letra a letra
    const by = y + sh * 0.7, n = Math.ceil(est.nome.length * Math.min(1, est.kNome * 1.6)), m = Math.ceil((est.sub || '').length * Math.max(0, Math.min(1, est.kNome * 1.6 - 0.6)));
    g.fillStyle = 'rgba(0,0,0,.72)'; g.fillRect(x, by, sw, sh * 0.3);
    g.fillStyle = '#7dff8a'; g.shadowColor = '#7dff8a'; g.shadowBlur = 10; g.textAlign = 'center';
    g.font = `bold ${Math.round(sh * 0.11)}px "JetBrains Mono", monospace`; g.fillText(est.nome.slice(0, n).toUpperCase() + (n < est.nome.length && Math.floor(est.kNome * 12) % 2 ? '█' : ''), x + sw / 2, by + sh * 0.13);
    g.font = `${Math.round(sh * 0.065)}px "JetBrains Mono", monospace`; g.fillStyle = '#c8ffd0'; g.fillText((est.sub || '').slice(0, m), x + sw / 2, by + sh * 0.235); g.shadowBlur = 0; g.textAlign = 'left';
  }
  if (est.osd) { g.font = `bold ${Math.round(sh * 0.1)}px "JetBrains Mono", monospace`; g.fillStyle = '#7dff8a'; g.shadowColor = '#7dff8a'; g.shadowBlur = 8; g.fillText(est.osd, x + sw * 0.07, y + sh * 0.17); g.shadowBlur = 0; }
  g.restore();
}

export function roletaTVs(g, T, cfg) {
  const noite = cfg.modo === 'noite', A = agenda(cfg), travas = A.travas, ultTrava = travas[travas.length - 1];
  g.setTransform(1, 0, 0, 1, 0, 0);
  // quarto
  const fundo = g.createLinearGradient(0, 0, 0, 1920); fundo.addColorStop(0, '#0b0c12'); fundo.addColorStop(0.8, '#13141c'); fundo.addColorStop(0.81, '#0c0b0e'); fundo.addColorStop(1, '#060607');
  g.fillStyle = fundo; g.fillRect(0, 0, 1080, 1920);
  g.fillStyle = 'rgba(255,255,255,.025)'; for (let x = 0; x < 1080; x += 60) g.fillRect(x, 0, 26, 1555);   // papel de parede listrado
  // câmera: aproximação lenta + tremor na trava
  const s = 1.2 + 0.08 * ease(T / ultTrava); let sx = 0, sy = 0;
  for (const tr of travas) { const k = T - tr; if (k > 0 && k < 0.35) { const a = (1 - k / 0.35) * 14; sx += (hash(T * 91) - 0.5) * a; sy += (hash(T * 57 + 3) - 0.5) * a; } }
  g.setTransform(s, 0, 0, s, 540 - 540 * s + sx, 960 - 1095 * s + sy);
  // cabos no chão
  g.strokeStyle = '#050506'; g.lineWidth = 9; for (let k = 0; k < 5; k++) { g.beginPath(); g.moveTo(120 + k * 190, 1560); g.bezierCurveTo(200 + k * 150, 1660, 60 + k * 230, 1720, 300 + k * 120, 1900); g.stroke(); }
  // estado de cada TV
  const ests = TVS.map((tv, i) => {
    const liga = Math.min(1, Math.max(0, (T - (0.05 + hash(i * 3.3) * 0.4)) / 0.22));
    const lado = tv[0] + tv[2] / 2 < 540 ? 0 : 1;
    const tint = noite ? (lado === 0 ? '#ff9a8c' : '#8cc6ff') : '#c4e4ff';
    return { tipo: 'chiado', liga, desliga: 0, flash: 0, tint, m: 0 };
  });
  const travadas = [];
  A.cur.forEach((cur, ci) => {
    let p = null; for (const q of cur) if (q.t <= T) p = q;
    const tr = travas[ci];
    if (p) { const e = ests[p.tv]; if (noite) e.fundo = ci === 0 ? ['#7a2a22', '#1e0707'] : ['#2a4f86', '#081226']; e.tipo = 'monstro'; e.m = p.m; if (cfg.nomes && T >= tr) { e.nome = cfg.nomes[ci]; e.sub = cfg.subs && cfg.subs[ci]; e.kNome = (T - tr - 0.25) / 0.9; } e.flash = Math.max(0, 0.55 - (T - p.t) * 6); e.estavel = T >= tr; e.osd = 'CH ' + String(CANAL[p.tv]).padStart(2, '0');
      if (T >= tr) { e.flash = Math.max(e.flash, 1 - (T - tr) * 4);  travadas.push({ i: p.tv, tr, ci }); } }
  });
  // depois da última trava as outras apagam
  ests.forEach((e, i) => { if (!travadas.some((v) => v.i === i)) e.desliga = Math.min(1, Math.max(0, (T - ultTrava - 0.05 - hash(i * 5.7) * 0.25) / 0.3)); });
  // luz que as telas jogam no quarto
  g.globalCompositeOperation = 'lighter';
  TVS.forEach((tv, i) => { const e = ests[i], on = e.liga * (1 - e.desliga) * (e.tipo === 'monstro' ? 1.3 : 0.75); if (on <= 0) return;
    const cx = tv[0] + tv[2] * 0.4, cy = tv[1] + tv[3] * 0.45, R = tv[2] * 1.1, cor = noite ? (cx < 540 ? '255,70,50' : '60,140,255') : '120,190,255';
    const lg = g.createRadialGradient(cx, cy, 10, cx, cy, R); lg.addColorStop(0, `rgba(${cor},${0.16 * on})`); lg.addColorStop(1, `rgba(${cor},0)`); g.fillStyle = lg; g.fillRect(cx - R, cy - R, R * 2, R * 2); });
  g.globalCompositeOperation = 'source-over';
  // TVs (as travadas por último, pois depois crescem)
  const fim = (ci) => noite ? [[110, 300, 860, 650], [110, 1060, 860, 650]][ci] : [60, 520, 960, 740];
  const ordem = TVS.map((_, i) => i).sort((a, b) => (travadas.some((v) => v.i === a) ? 1 : 0) - (travadas.some((v) => v.i === b) ? 1 : 0));
  for (const i of ordem) {
    const tv = TVS[i]; let [x, y, w, h, rot, tipo, ant] = tv;
    const tvT = travadas.find((v) => v.i === i);
    if (tvT) { const k = eOut((T - ultTrava - 0.35) / 0.55); if (k > 0) { const f = fim(tvT.ci); g.save(); g.setTransform(1, 0, 0, 1, sx, sy);
        const ix = lerp(540 - (540 - x) * s, f[0], k), iy = lerp(960 - (1095 - y) * s, f[1], k), iw = lerp(w * s, f[2], k), ih = lerp(h * s, f[3], k);
        x = ix; y = iy; w = iw; h = ih; rot = rot * (1 - k);
        g.translate(x + w / 2, y + h / 2); g.rotate(rot * Math.PI / 180); g.translate(-w / 2, -h / 2);
        carcaca(g, w, h, noite && k > 0.3 ? (tvT.ci ? 'azul' : 'vermelha') : tipo, ant && k < 0.5, noite ? (tvT.ci ? '#4aa8ff' : '#ff4a3a') : '#ff3b2f'); tela(g, w, h, ests[i], T, i, cfg); g.restore(); continue; } }
    const e = ests[i];
    g.save(); g.translate(x + w / 2, y + h / 2); g.rotate(rot * Math.PI / 180); g.translate(-w / 2, -h / 2);
    carcaca(g, w, h, tipo, ant, e.liga > 0.5 && e.desliga < 0.6 ? '#ff3b2f' : '#401010'); tela(g, w, h, e, T, i, cfg);
    // a carcaça fica no escuro: só a borda perto da tela recebe luz
    g.fillStyle = `rgba(4,4,8,${0.35 + 0.35 * e.desliga})`; rr(g, -4, -4, w + 8, h + 8, 24); g.fill();
    g.restore();
  }
  // noite: raio de chiado entre o vilão e o salvador
  const kr = ease((T - ultTrava - 0.85) / 0.2);
  if (noite && kr > 0) { g.save(); g.setTransform(1, 0, 0, 1, sx, sy); g.globalCompositeOperation = 'lighter';
    for (let r = 0; r < 3; r++) { g.beginPath(); let px = 60; g.moveTo(px, 1000); const fr = Math.floor(T * 18) + r * 31;
      while (px < 1020) { px += 40 + hash(px + fr) * 50; g.lineTo(px, 1000 + (hash(px * 1.7 + fr) - 0.5) * 70); }
      g.strokeStyle = r ? `rgba(${r === 1 ? '255,90,70' : '90,160,255'},${0.6 * kr})` : `rgba(240,240,255,${0.9 * kr})`; g.lineWidth = r ? 9 : 4; g.shadowColor = '#fff'; g.shadowBlur = 20; g.stroke(); }
    g.restore(); }
  g.setTransform(1, 0, 0, 1, 0, 0);
  const esc = ease((T - ultTrava - 0.1) / 0.6);
  if (esc > 0) { /* o fundo já apagou junto com as TVs */ }
  // vinheta e grão
  const v = g.createRadialGradient(540, 960, 380, 540, 960, 1250); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.8)'); g.fillStyle = v; g.fillRect(0, 0, 1080, 1920);
  if (noite) { const lr = g.createLinearGradient(0, 0, 1080, 0); lr.addColorStop(0, 'rgba(255,40,30,.08)'); lr.addColorStop(0.5, 'rgba(0,0,0,0)'); lr.addColorStop(1, 'rgba(40,120,255,.08)'); g.fillStyle = lr; g.fillRect(0, 0, 1080, 1920); }
}
