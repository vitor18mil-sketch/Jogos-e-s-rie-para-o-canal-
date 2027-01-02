// VINHETA DA ROLETA (abertura dos episódios a partir do 03): bússola sobre o mapa-múndi escolhe o país,
// caça-níquel de cartões escolhe a criatura. Uso: import { roleta, tiques, ROLETA_DUR } from './roleta.js';
//   roleta(g, T, cfg) desenha em espaço de tela (1080×1920) no tempo T (0..ROLETA_DUR).
//   cfg = { pais: 'BRA', arquivo: '03', criaturas: ['SACI', ...], escolhida: 'CUCA' }
// tiques(cfg) devolve os instantes dos cliques (para o som). Estilo Dossiê Sombrio: cartões e carimbos da série.
import { PAISES } from './mapa_paises.js';
export const ROLETA_DUR = 4.0;
const W = 1080, H = 1920, PAPEL = '#E8E0C8', VERM = '#C8102E', TXT = '#F2EFE6', NOITE = '#0B0E14', NOITE2 = '#11141C';
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lin = (t, a, b) => clamp((t - a) / (b - a)), ease = x => x * x * (3 - 2 * x);
const saida = x => 1 - Math.pow(1 - x, 3);                                   // desacelera até parar
const T_BUS = [0.15, 1.55], T_ZOOM = [1.6, 2.3], T_SLOT = [2.15, 3.55];

// ---------- mapa ----------
const ESC = 2.9, MAPA_Y = 800;                                                // px por grau; centro vertical do mapa
const proj = (lon, lat) => [W / 2 + (lon + 10) * ESC, MAPA_Y - (lat - 5) * ESC];
function centro(iso) {   // centro do maior polígono do país (média dos pontos)
  const p = PAISES[iso]; let best = p.r[0]; for (const r of p.r) if (r.length > best.length) best = r;
  let x = 0, y = 0; for (const [lo, la] of best) { x += lo; y += la; } return [x / best.length, y / best.length];
}
function desenhaMapa(g, destaque, brilho, T) {
  for (const iso in PAISES) {
    const p = PAISES[iso], ehO = iso === destaque;
    g.beginPath(); for (const r of p.r) { r.forEach(([lo, la], i) => { const [x, y] = proj(lo, la); i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.closePath(); }
    if (ehO && brilho > 0) { g.save(); g.shadowColor = VERM; g.shadowBlur = 40 * brilho; g.fillStyle = `rgba(200,16,46,${0.35 + 0.55 * brilho * (0.85 + 0.15 * Math.sin(T * 9))})`; g.fill(); g.restore(); }
    else { g.fillStyle = '#1b2231'; g.fill(); }
    g.strokeStyle = ehO && brilho > 0 ? '#ff6a6a' : '#2f394f'; g.lineWidth = ehO && brilho > 0 ? 2.5 : 1; g.stroke();
  }
}
function grade(g) {   // meridianos e paralelos finos (cara de mapa de arquivo)
  g.strokeStyle = 'rgba(80,95,125,.18)'; g.lineWidth = 1;
  for (let lo = -180; lo <= 180; lo += 30) { const [x] = proj(lo, 0); g.beginPath(); g.moveTo(x, MAPA_Y - 90 * ESC); g.lineTo(x, MAPA_Y + 90 * ESC); g.stroke(); }
  for (let la = -60; la <= 80; la += 30) { const [, y] = proj(0, la); g.beginPath(); g.moveTo(-200, y); g.lineTo(W + 200, y); g.stroke(); }
}
// ---------- bússola ----------
function anguloAgulha(T, alvo) {   // gira ~5 voltas e para exatamente no alvo
  const u = saida(lin(T, T_BUS[0], T_BUS[1])); return alvo - (1 - u) * Math.PI * 2 * 5;
}
function bussola(g, cx, cy, R, ang, alfa) {
  g.save(); g.globalAlpha = alfa; g.translate(cx, cy);
  g.fillStyle = 'rgba(11,14,20,.55)'; g.beginPath(); g.arc(0, 0, R, 0, 6.28); g.fill();
  g.strokeStyle = PAPEL; g.lineWidth = 4; g.beginPath(); g.arc(0, 0, R, 0, 6.28); g.stroke();
  g.lineWidth = 1.5; g.beginPath(); g.arc(0, 0, R - 14, 0, 6.28); g.stroke();
  for (let i = 0; i < 72; i++) { const a = i / 72 * 6.283, l = i % 18 === 0 ? 22 : i % 6 === 0 ? 14 : 7; g.lineWidth = i % 18 === 0 ? 3 : 1.5;
    g.beginPath(); g.moveTo(Math.cos(a) * (R - 14), Math.sin(a) * (R - 14)); g.lineTo(Math.cos(a) * (R - 14 - l), Math.sin(a) * (R - 14 - l)); g.stroke(); }
  g.fillStyle = PAPEL; g.font = '800 30px "Inter Display"'; g.textAlign = 'center'; g.textBaseline = 'middle';
  for (const [t, a] of [['N', -Math.PI / 2], ['L', 0], ['S', Math.PI / 2], ['O', Math.PI]]) g.fillText(t, Math.cos(a) * (R - 58), Math.sin(a) * (R - 58));
  g.rotate(ang);   // agulha: ponta vermelha aponta para o país
  g.fillStyle = VERM; g.beginPath(); g.moveTo(R - 70, 0); g.lineTo(0, -16); g.lineTo(0, 16); g.closePath(); g.fill();
  g.fillStyle = PAPEL; g.beginPath(); g.moveTo(-(R - 90), 0); g.lineTo(0, -16); g.lineTo(0, 16); g.closePath(); g.fill();
  g.fillStyle = NOITE2; g.beginPath(); g.arc(0, 0, 11, 0, 6.28); g.fill(); g.strokeStyle = PAPEL; g.lineWidth = 3; g.stroke();
  g.restore();
}
// ---------- cartões (padrão da série) ----------
function papel(g, w, h) {
  g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(-w / 2 + 14, -h / 2 + 18, w, h);
  g.fillStyle = PAPEL; g.beginPath(); const nx = Math.round(w / 21), ny = Math.round(h / 21);
  for (let i = 0; i <= nx; i++) g.lineTo(-w / 2 + i * w / nx, -h / 2 + (i % 2) * 7);
  for (let i = 0; i <= ny; i++) g.lineTo(w / 2 - (i % 2) * 7, -h / 2 + i * h / ny);
  for (let i = 0; i <= nx; i++) g.lineTo(w / 2 - i * w / nx, h / 2 - (i % 2) * 7);
  for (let i = 0; i <= ny; i++) g.lineTo(-w / 2 + (i % 2) * 7, h / 2 - i * h / ny);
  g.fill(); g.strokeStyle = VERM; g.lineWidth = 10; g.strokeRect(-w / 2 + 30, -h / 2 + 30, w - 60, h - 60); g.lineWidth = 3; g.strokeRect(-w / 2 + 48, -h / 2 + 48, w - 96, h - 96);
}
function batida(g, t, t0, cx, cy, esc, desenho) {
  const e = lin(t, t0, t0 + 0.12); if (e <= 0) return;
  const s = 1 + 0.35 * (1 - ease(e)), tr = t < t0 + 0.35 ? 6 * (1 - lin(t, t0 + 0.12, t0 + 0.35)) * Math.sin(t * 140) : 0;
  g.save(); g.translate(cx + tr, cy); g.rotate(-0.035 * (1 - ease(e)) - 0.012); g.scale(s * esc, s * esc); desenho(); g.restore();
}
function carimbo(g, txt, x, y, rot, tam = 46) { g.save(); g.translate(x, y); g.rotate(rot); g.strokeStyle = VERM; g.fillStyle = VERM; g.globalAlpha *= 0.88;
  g.font = `900 ${tam}px "Inter Display"`; g.textAlign = 'center'; g.textBaseline = 'middle'; const w = g.measureText(txt).width + 50; g.lineWidth = 6; g.strokeRect(-w / 2, -tam * 0.85, w, tam * 1.7); g.fillText(txt, 0, 3); g.restore(); }
// ---------- caça-níquel ----------
const ITEM = 150, VOLTAS = 3;
function fita(cfg) { const L = cfg.criaturas, k = L.indexOf(cfg.escolhida); return { L, alvo: VOLTAS * L.length + k }; }
function posSlot(T, cfg) { const { alvo } = fita(cfg); return alvo * saida(lin(T, T_SLOT[0], T_SLOT[1])); }
function slot(g, T, cfg, cy) {
  const { L } = fita(cfg), pos = posSlot(T, cfg), vel = Math.abs(posSlot(T + 0.02, cfg) - pos) / 0.02, parou = T >= T_SLOT[1];
  const w = 860, h = 440;
  g.save(); g.translate(W / 2, cy); papel(g, w, h);
  g.fillStyle = NOITE2; g.font = '800 34px "JetBrains Mono"'; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.fillText('CRIATURA', -w / 2 + 74, -h / 2 + 100);
  // janela da fita
  const jw = w - 150, jh = 230, jy = 30; g.fillStyle = '#d8cfb4'; g.fillRect(-jw / 2, jy - jh / 2, jw, jh);
  g.save(); g.beginPath(); g.rect(-jw / 2, jy - jh / 2, jw, jh); g.clip();
  const base = Math.floor(pos), frac = pos - base;
  for (let d = -2; d <= 2; d++) { const idx = ((base + d) % L.length + L.length) % L.length, y = jy + (d - frac) * ITEM, nome = L[idx], ehAlvo = parou && d === 0;
    let tam = 92; g.font = `900 ${tam}px "Inter Display"`; while (g.measureText(nome).width > jw - 60 && tam > 40) { tam -= 4; g.font = `900 ${tam}px "Inter Display"`; }
    g.textAlign = 'center'; g.textBaseline = 'middle';
    const borr = clamp(vel / 40) * 3;                                                     // rastro de movimento quando gira rápido
    for (let k = borr > 0.3 ? 3 : 0; k >= 0; k--) { g.globalAlpha = k ? 0.18 : 1; g.fillStyle = ehAlvo ? VERM : NOITE2; g.fillText(nome, 0, y - k * borr * 9); }
    g.globalAlpha = 1; }
  const sg = g.createLinearGradient(0, jy - jh / 2, 0, jy + jh / 2); sg.addColorStop(0, 'rgba(17,20,28,.55)'); sg.addColorStop(0.3, 'rgba(17,20,28,0)'); sg.addColorStop(0.7, 'rgba(17,20,28,0)'); sg.addColorStop(1, 'rgba(17,20,28,.55)');
  g.fillStyle = sg; g.fillRect(-jw / 2, jy - jh / 2, jw, jh); g.restore();
  g.strokeStyle = NOITE2; g.lineWidth = 4; g.strokeRect(-jw / 2, jy - jh / 2, jw, jh);
  g.fillStyle = VERM; for (const sx of [-1, 1]) { g.beginPath(); g.moveTo(sx * (jw / 2 + 4), jy); g.lineTo(sx * (jw / 2 + 26), jy - 16); g.lineTo(sx * (jw / 2 + 26), jy + 16); g.closePath(); g.fill(); }   // setas da linha de parada
  g.restore();
  if (parou) batida(g, T, T_SLOT[1] + 0.02, W / 2 + 250, cy - 170, 1, () => carimbo(g, 'ESCOLHIDA', 0, 0, 0.16, 40));
}
// ---------- a vinheta ----------
export function roleta(g, T, cfg) {
  const [lo, la] = centro(cfg.pais), [px, py] = proj(lo, la), cx = W / 2, cy = MAPA_Y;
  const alvo = Math.atan2(py - cy, px - cx), z = 1 + 1.9 * ease(lin(T, T_ZOOM[0], T_ZOOM[1])), escurece = 0.55 * ease(lin(T, T_ZOOM[0] + 0.2, T_ZOOM[1]));
  const brilho = ease(lin(T, T_BUS[1], T_BUS[1] + 0.15));
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = NOITE; g.fillRect(0, 0, W, H);
  // mapa (com zoom no país escolhido)
  g.save(); const fx = cx + (px - cx) * ease(lin(T, T_ZOOM[0], T_ZOOM[1])), fy = cy + (py - cy) * ease(lin(T, T_ZOOM[0], T_ZOOM[1]));
  g.translate(cx, cy); g.scale(z, z); g.translate(-fx, -fy); grade(g); desenhaMapa(g, cfg.pais, brilho, T); g.restore();
  { const vg = g.createRadialGradient(cx, cy, 300, cx, cy, 760); vg.addColorStop(0, 'rgba(11,14,20,0)'); vg.addColorStop(1, 'rgba(11,14,20,1)'); g.fillStyle = vg; g.fillRect(0, 0, W, H); }   // vinheta: bordas do mapa somem no escuro
  // bússola (some no zoom)
  bussola(g, cx, cy, 250, anguloAgulha(T, alvo), 1 - ease(lin(T, T_ZOOM[0], T_ZOOM[0] + 0.35)));
  if (escurece > 0) { g.fillStyle = `rgba(6,8,12,${escurece})`; g.fillRect(0, 0, W, H); }
  // cabeçalho
  g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.fillStyle = TXT; g.globalAlpha = 0.9 * lin(T, 0, 0.2); g.font = '700 30px "JetBrains Mono"'; g.fillText(`ARQUIVO ${cfg.arquivo} · ROLETA`, 150, 300);
  g.fillStyle = VERM; g.fillRect(150, 316, 120, 6); g.globalAlpha = 1;
  // legenda de baixo: o que está sendo sorteado (com reticências animadas)
  const fase = T < T_BUS[1] ? 'SORTEANDO O PAÍS' : T >= T_SLOT[0] && T < T_SLOT[1] ? 'SORTEANDO A CRIATURA' : '';
  if (fase) { g.textAlign = 'center'; g.fillStyle = TXT; g.globalAlpha = 0.85 * lin(T, 0.1, 0.3); g.font = '700 38px "JetBrains Mono"';
    g.fillText(fase + '.'.repeat(1 + Math.floor(T * 6) % 3), W / 2, 1560); g.globalAlpha = 1; }
  // país: carimbo com o nome
  const nome = (cfg.nomePais || PAISES[cfg.pais].n).toUpperCase();
  if (T < T_SLOT[0] + 0.1) { const sai = 1 - lin(T, T_SLOT[0] - 0.15, T_SLOT[0] + 0.1); g.globalAlpha = sai;
    batida(g, T, T_BUS[1] + 0.05, W / 2, 1290, 1, () => { papel(g, 700, 230); g.fillStyle = NOITE2; g.font = '800 30px "JetBrains Mono"'; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillText('PAÍS', 0, -36);
      let tam = 104; g.font = `900 ${tam}px "Inter Display"`; while (g.measureText(nome).width > 560 && tam > 50) { tam -= 4; g.font = `900 ${tam}px "Inter Display"`; } g.fillStyle = VERM; g.fillText(nome, 0, 62); });
    g.globalAlpha = 1; }
  // caça-níquel
  if (T >= T_SLOT[0]) { const e = ease(lin(T, T_SLOT[0], T_SLOT[0] + 0.25)); g.save(); g.globalAlpha = e; g.translate(0, (1 - e) * 120); slot(g, T, cfg, 1000); g.restore();
    g.globalAlpha = lin(T, T_SLOT[0], T_SLOT[0] + 0.2); g.textAlign = 'center'; g.fillStyle = TXT; g.font = '800 44px "Inter Display"'; g.fillText(nome, W / 2, 700); g.globalAlpha = 1; }
  g.restore();
}
// instantes dos cliques: cada passo da agulha (30°) e cada nome que passa na fita
export function tiques(cfg) {
  const o = [], [lo, la] = centro(cfg.pais), [px, py] = proj(lo, la), alvo = Math.atan2(py - MAPA_Y, px - W / 2);
  let ult = null; for (let t = T_BUS[0]; t <= T_BUS[1]; t += 0.004) { const k = Math.floor(anguloAgulha(t, alvo) / (Math.PI / 6)); if (ult !== null && k !== ult) o.push(+t.toFixed(3)); ult = k; }
  ult = null; for (let t = T_SLOT[0]; t <= T_SLOT[1]; t += 0.004) { const k = Math.floor(posSlot(t, cfg) + 0.5); if (ult !== null && k !== ult) o.push(+t.toFixed(3)); ult = k; }
  return { cliques: o, carimbos: [T_BUS[1] + 0.05, T_SLOT[1] + 0.02] };
}
