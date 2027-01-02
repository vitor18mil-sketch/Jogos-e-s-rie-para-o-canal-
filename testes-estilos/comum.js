// Base comum dos 5 testes de estilo: a mesma cena de 10 s, o mesmo tempo, o mesmo esqueleto.
// Quadro vertical 1080x1920. Cada estilo só decide COMO desenhar.
export const W = 1080, H = 1920, DUR = 10;
export const CHAO = 1330;          // linha do chão
export const COVA = 600;           // x da cova
export const LAMP = { x: 165, y: CHAO + 80 };

export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const lin = (t, a, b) => clamp((t - a) / (b - a));
export const ease = x => x * x * (3 - 2 * x);
export const mix = (a, b, k) => a + (b - a) * k;

// ruído determinístico
export function hash(n) { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }
export function noise(x) { const i = Math.floor(x), f = x - i; return mix(hash(i), hash(i + 1), ease(f)) * 2 - 1; }
export function rng(seed) { let s = seed >>> 0 || 1; return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; }

// ---- linha do tempo ----
// 0–2.5 noite viva (vaga-lumes, grilos) · 2.5 grilos param · 3–5 terra treme
// 5–7 o corpo é empurrado para fora · 7–8.5 levanta em degraus · 8.5–9 vira a cabeça
// 8.9–9.9 letreiro · 9.4 lampião cai · 9.6 apaga · 9.85 preto
export function cena(t) {
  const vida = 1 - lin(t, 2.3, 2.7);                 // vaga-lumes
  const tremor = lin(t, 3, 3.6) * (1 - lin(t, 6.8, 7.2));
  const emerge = ease(lin(t, 4.8, 6.9));              // sai da terra
  // levanta em 6 degraus travados (7.0, 7.3, ... 8.5)
  const deg = t < 7 ? 0 : Math.min(6, Math.floor((t - 7) / 0.3) + 1);
  const levanta = deg / 6;
  const vira = ease(lin(t, 8.55, 8.95));             // cabeça vira para a câmera
  const olhos = lin(t, 8.8, 9.0);
  const lampQueda = ease(lin(t, 9.4, 9.6));
  let luz = 1 + 0.08 * noise(t * 7) + 0.04 * Math.sin(t * 23);
  if (t > 9.6) luz *= t < 9.8 ? (Math.sin(t * 90) > 0 ? 0.6 : 0.1) : 0;
  const texto = lin(t, 8.9, 9.05) * (1 - lin(t, 9.85, 9.95));
  const preto = lin(t, 9.8, 9.9);
  // câmera (coordenadas do mundo): plano geral que aproxima devagar; corte seco em 8.5 para perto dele
  let cam = { cx: 540, cy: 1090, z: 1.22 + 0.1 * ease(lin(t, 0, 8.4)) };
  if (t >= 8.5) cam = { cx: COVA + 190, cy: 1040 - 20 * lin(t, 8.5, 10), z: 1.5 + 0.06 * lin(t, 8.5, 10) };
  const sx = tremor * 9 * noise(t * 31), sy = tremor * 7 * noise(t * 29 + 9);
  return { t, vida, tremor, emerge, levanta, deg, vira, olhos, lampQueda, luz, texto, preto, cam, sx, sy };
}

// ---- esqueleto do Corpo-Seco ----
// Pose em pé (pés na origem, para cima = -y). Seco, comprido, braços até o joelho.
const EM_PE = {
  pe1: [-22, 0], pe2: [24, 0], joe1: [-26, -135], joe2: [28, -135],
  quad: [0, -270], peito: [0, -440], pesc: [0, -490], cab: [0, -535],
  omb1: [-46, -455], omb2: [46, -455], cot1: [-60, -335], cot2: [62, -335],
  mao1: [-54, -215], mao2: [58, -215],
};
export const CABECA_R = 40;

// devolve os pontos no mundo: deitado (rodado 90° sobre os pés, cabeça para a esquerda)
// e afundado na terra até emergir; depois levanta rígido como uma tábua.
export function esqueleto(c, escala = 1) {
  const ang = (-Math.PI / 2) * (1 - c.levanta);       // 0 = em pé; -90° = deitado
  const baseX = COVA + 230 * escala, baseY = CHAO - 8;
  const afunda = (1 - c.emerge) * 90 * escala;
  const tre = c.tremor * 3;
  const P = {};
  for (const [k, [x, y]] of Object.entries(EM_PE)) {
    const X = x * escala, Y = y * escala;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    P[k] = [baseX + X * ca - Y * sa + tre * noise(c.t * 40 + x), baseY + X * sa + Y * ca + afunda * (c.levanta < 1 ? 1 : 0)];
  }
  // ao levantar, os pés ficam onde estavam e o corpo gira sobre eles
  return { P, ang, r: CABECA_R * escala };
}

// lista de "ossos" para desenhar (pares de pontos + largura)
export const OSSOS = [
  ['pe1', 'joe1', 15], ['joe1', 'quad', 17], ['pe2', 'joe2', 15], ['joe2', 'quad', 17],
  ['quad', 'peito', 34], ['peito', 'pesc', 16], ['pesc', 'cab', 12],
  ['omb1', 'cot1', 12], ['cot1', 'mao1', 10], ['omb2', 'cot2', 12], ['cot2', 'mao2', 10],
  ['omb1', 'omb2', 18],
];

// vaga-lumes: posições fixas que flutuam
export function vagalumes(t, n = 26) {
  const r = rng(7), out = [];
  for (let i = 0; i < n; i++) {
    const x0 = 120 + r() * 840, y0 = 820 + r() * 560, f = 0.3 + r() * 0.5, fase = r() * 6.28;
    out.push({ x: x0 + 30 * Math.sin(t * f + fase), y: y0 + 20 * Math.cos(t * f * 1.3 + fase), a: 0.5 + 0.5 * Math.sin(t * 3 * f + fase) });
  }
  return out;
}

export const FRASE = 'NUNCA DEIXE ELE TE TOCAR';

// contrato da biblioteca: READY, DUR, render(t), TEXTS(t)
export function contrato(render, textos) {
  window.DUR = DUR;
  window.render = render;
  window.TEXTS = textos || (t => { const c = cena(t); return c.texto > 0.5 ? [{ id: 'regra', text: FRASE, x0: 90, y0: 1560, x1: 990, y1: 1680 }] : []; });
  document.fonts.ready.then(() => { render(0); window.READY = true; });
}

// aplica a câmera no contexto 2D (âncora no centro da tela)
export function camera(g, c, ancY = H / 2) {
  g.translate(W / 2 + c.sx, ancY + c.sy); g.scale(c.cam.z, c.cam.z); g.translate(-c.cam.cx, -c.cam.cy);
}

// silhueta cheia do Corpo-Seco (preenche com o fillStyle atual). extra = engorda o contorno (para halos)
export function silhueta(g, S, extra = 0) {
  const { P, ang, r } = S, e = extra;
  const membro = (a, b, w0, w1) => {           // membro afinando, com nó na junta
    const [x0, y0] = P[a], [x1, y1] = P[b], L = Math.hypot(x1 - x0, y1 - y0) || 1, nx = -(y1 - y0) / L, ny = (x1 - x0) / L;
    g.beginPath(); g.moveTo(x0 + nx * (w0 / 2 + e), y0 + ny * (w0 / 2 + e)); g.lineTo(x1 + nx * (w1 / 2 + e), y1 + ny * (w1 / 2 + e));
    g.lineTo(x1 - nx * (w1 / 2 + e), y1 - ny * (w1 / 2 + e)); g.lineTo(x0 - nx * (w0 / 2 + e), y0 - ny * (w0 / 2 + e)); g.fill();
    g.beginPath(); g.arc(x0, y0, w0 * 0.62 + e, 0, 6.28); g.fill();
  };
  membro('pe1', 'joe1', 9, 13); membro('joe1', 'quad', 14, 20); membro('pe2', 'joe2', 9, 13); membro('joe2', 'quad', 14, 20);
  membro('omb1', 'cot1', 13, 9); membro('cot1', 'mao1', 10, 7); membro('omb2', 'cot2', 13, 9); membro('cot2', 'mao2', 10, 7);
  membro('pesc', 'cab', 11, 13);
  // tronco: ombros largos, cintura fina, curvado
  const pt = (k, dx, dy) => { const ca = Math.cos(ang), sa = Math.sin(ang); return [P[k][0] + dx * ca - dy * sa, P[k][1] + dx * sa + dy * ca]; };
  g.beginPath();
  for (const q of [pt('omb1', -6 - e, -4 - e), pt('peito', -30 - e, 40), pt('quad', -24 - e, 0), pt('quad', -20 - e, 30 + e), pt('quad', 22 + e, 30 + e), pt('quad', 26 + e, 0), pt('peito', 32 + e, 40), pt('omb2', 6 + e, -4 - e), pt('pesc', 0, -6 - e)]) g.lineTo(q[0], q[1]);
  g.closePath(); g.fill();
  // trapos pendurados da cintura
  g.beginPath(); for (const [dx, dy] of [[-26, 20], [-30, 95], [-14, 70], [-4, 110], [8, 64], [22, 100], [28, 20]]) { const q = pt('quad', dx * 1 + Math.sign(dx) * e, dy + e); g.lineTo(q[0], q[1]); } g.closePath(); g.fill();
  // dedos compridos
  for (const m of ['mao1', 'mao2']) for (let i = -1; i <= 1; i++) { const a = pt(m, i * 4, 0), b = pt(m, i * 7, 38 - Math.abs(i) * 6); g.lineWidth = 4 + e * 2; g.strokeStyle = g.fillStyle; g.lineCap = 'round'; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); }
  // cabeça: crânio alongado + mandíbula
  g.save(); g.translate(P.cab[0], P.cab[1]); g.rotate(ang);
  g.beginPath(); g.ellipse(0, -6, r * 0.78 + e, r * 0.95 + e, 0, 0, 6.28); g.fill();
  g.beginPath(); g.moveTo(-r * 0.6 - e, 8); g.lineTo(-r * 0.35 - e, r * 1.15 + e); g.lineTo(r * 0.35 + e, r * 1.15 + e); g.lineTo(r * 0.6 + e, 8); g.fill();
  // cabelo ralo e seco
  g.lineWidth = 2 + e; g.strokeStyle = g.fillStyle; for (let i = -4; i <= 4; i++) { g.beginPath(); g.moveTo(i * 6, -r * 0.85); g.quadraticCurveTo(i * 9, -r * 1.2, i * 12 + 6, -r * 1.05 - Math.abs(i) * 2); g.stroke(); }
  g.restore();
}
// onde ficam os olhos (no mundo), dado quanto ele virou
export function olhosPos(S, vira) { const { P, r } = S; return [[P.cab[0] - 13 * vira, P.cab[1] - 2], [P.cab[0] + 13 * vira, P.cab[1] - 2]]; }
