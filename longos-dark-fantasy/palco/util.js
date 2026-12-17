// Utilidades do palco: aleatório com semente (tudo determinístico para gravar
// quadro a quadro) e texturas pintadas em canvas (madeira, terra, casca, telha, tecido).
import * as THREE from 'three';

export function semente(s) {
  return () => {
    s |= 0; s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const lerp = (a, b, k) => a + (b - a) * k;
export const clamp01 = (x) => Math.min(1, Math.max(0, x));
export const suave = (a, b, x) => { const k = clamp01((x - a) / (b - a)); return k * k * (3 - 2 * k); };

function tela(l, a, desenha, repete = [1, 1]) {
  const c = document.createElement('canvas');
  c.width = l; c.height = a;
  const g = c.getContext('2d');
  desenha(g, l, a);
  const tx = new THREE.CanvasTexture(c);
  tx.colorSpace = THREE.SRGBColorSpace;
  tx.wrapS = tx.wrapT = THREE.RepeatWrapping;
  tx.repeat.set(repete[0], repete[1]);
  tx.anisotropy = 8;
  return tx;
}

function manchas(g, l, a, r, n, cores, tam) {
  for (let i = 0; i < n; i++) {
    g.fillStyle = cores[Math.floor(r() * cores.length)];
    g.globalAlpha = 0.08 + r() * 0.25;
    const s = tam * (0.3 + r());
    g.beginPath();
    g.ellipse(r() * l, r() * a, s, s * (0.4 + r() * 0.8), r() * 3.14, 0, 6.29);
    g.fill();
  }
  g.globalAlpha = 1;
}

export function texTerra(rep = [6, 6]) {
  const r = semente(11);
  return tela(512, 512, (g, l, a) => {
    g.fillStyle = '#4a3a2a'; g.fillRect(0, 0, l, a);
    manchas(g, l, a, r, 900, ['#3a2c1f', '#5c4733', '#2c2118', '#6b5540'], 14);
    // pedrinhas
    for (let i = 0; i < 260; i++) {
      g.fillStyle = r() < 0.5 ? '#7a6a58' : '#251b13';
      g.globalAlpha = 0.5 + r() * 0.5;
      g.beginPath(); g.arc(r() * l, r() * a, 0.8 + r() * 2.2, 0, 6.29); g.fill();
    }
    g.globalAlpha = 1;
  }, rep);
}

export function texMadeira(cor = '#3f6f73', rep = [1, 1]) {
  // tábuas verticais com tinta azul-esverdeada descascando (casa simples do interior)
  const r = semente(23);
  return tela(512, 512, (g, l, a) => {
    const nt = 8, lt = l / nt;
    for (let i = 0; i < nt; i++) {
      const x = i * lt;
      g.fillStyle = '#6b4f36'; g.fillRect(x, 0, lt, a);
      for (let k = 0; k < 40; k++) { // veio
        g.strokeStyle = r() < 0.5 ? '#4e3826' : '#7d5e42';
        g.globalAlpha = 0.4; g.lineWidth = 1 + r() * 1.5;
        const xx = x + r() * lt;
        g.beginPath(); g.moveTo(xx, 0);
        g.bezierCurveTo(xx + (r() - 0.5) * 10, a * 0.3, xx + (r() - 0.5) * 10, a * 0.7, xx + (r() - 0.5) * 6, a);
        g.stroke();
      }
      g.globalAlpha = 1;
      g.fillStyle = cor; // tinta
      for (let y = 0; y < a; y += 6) {
        if (r() < 0.82) { g.globalAlpha = 0.75 + r() * 0.25; g.fillRect(x + 2, y, lt - 4, 6 + r() * 4); }
      }
      g.globalAlpha = 1;
      g.fillStyle = '#1c140e'; g.fillRect(x, 0, 3, a); // fresta
    }
    manchas(g, l, a, r, 160, ['#1e1a14', '#2a3a35'], 26); // sujeira e mofo
  }, rep);
}

export function texCasca(rep = [2, 3]) {
  const r = semente(37);
  return tela(256, 512, (g, l, a) => {
    g.fillStyle = '#3b332c'; g.fillRect(0, 0, l, a);
    for (let i = 0; i < 140; i++) {
      g.strokeStyle = ['#211b16', '#4d443b', '#5a5047', '#18130f'][Math.floor(r() * 4)];
      g.lineWidth = 1 + r() * 4; g.globalAlpha = 0.6;
      const x = r() * l;
      g.beginPath(); g.moveTo(x, 0);
      for (let y = 0; y <= a; y += 32) g.lineTo(x + Math.sin(y * 0.03 + i) * 6 + (r() - 0.5) * 6, y);
      g.stroke();
    }
    g.globalAlpha = 1;
  }, rep);
}

export function texTelha(rep = [4, 3]) {
  const r = semente(41);
  return tela(256, 256, (g, l, a) => {
    g.fillStyle = '#3a1f14'; g.fillRect(0, 0, l, a);
    const fl = 32;
    for (let y = 0; y < a; y += fl) for (let x = 0; x < l; x += 32) {
      const c = 90 + r() * 50;
      g.fillStyle = `rgb(${c + 30},${c * 0.5},${c * 0.32})`;
      g.beginPath(); g.ellipse(x + 16, y + fl * 0.55, 15, fl * 0.55, 0, 0, 6.29); g.fill();
      g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(x, y + fl - 4, 32, 4);
    }
    manchas(g, l, a, r, 120, ['#1d2a18', '#111'], 18); // limo
  }, rep);
}

export function texXadrez(base = '#4d5a3a', linha = '#2b3220', rep = [2, 2]) {
  // camisa xadrez gasta
  return tela(128, 128, (g, l, a) => {
    g.fillStyle = base; g.fillRect(0, 0, l, a);
    g.globalAlpha = 0.55; g.fillStyle = linha;
    for (let i = 0; i < l; i += 32) { g.fillRect(i, 0, 10, a); g.fillRect(0, i, l, 10); }
    g.globalAlpha = 0.25; g.fillStyle = '#c9b48a';
    for (let i = 16; i < l; i += 32) { g.fillRect(i, 0, 2, a); g.fillRect(0, i, l, 2); }
    g.globalAlpha = 1;
  }, rep);
}

export function texJeans(rep = [1, 2]) {
  const r = semente(53);
  return tela(128, 128, (g, l, a) => {
    g.fillStyle = '#2b3550'; g.fillRect(0, 0, l, a);
    for (let i = 0; i < 600; i++) {
      g.fillStyle = r() < 0.5 ? '#3a4766' : '#1f2638';
      g.fillRect(r() * l, r() * a, 1, 3);
    }
  }, rep);
}

export function texNevoa() {
  const r = semente(67);
  return tela(256, 256, (g, l, a) => {
    for (let i = 0; i < 60; i++) {
      const x = 40 + r() * 176, y = 70 + r() * 116, s = 25 + r() * 55;
      const gr = g.createRadialGradient(x, y, 0, x, y, s);
      gr.addColorStop(0, 'rgba(255,255,255,0.10)');
      gr.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = gr; g.fillRect(0, 0, l, a);
    }
  });
}
