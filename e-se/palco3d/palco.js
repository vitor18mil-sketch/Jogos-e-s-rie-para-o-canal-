// Palco 3D da série "E SE...?": sala de estar low-poly com texturas pixeladas, luz de pôr do sol,
// personagens em voxel (rapaz e gato) e o sol. Renderizado em baixa resolução e ampliado sem
// suavizar (visual HD-2D / voxel). Controlado de fora por window.render(spec) -> dataURL PNG.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(1);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.25;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x1c1226);
scene.fog = new THREE.Fog(0x1a1020, 14, 30);
const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);

// ------------------------------------------------------------------ utilidades
let seed = 7;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
function tex(w, h, draw, rep = [1, 1]) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'); draw(g, w, h);
  const t = new THREE.CanvasTexture(c);
  t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter;
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
const hex = (r, g, b) => `rgb(${r | 0},${g | 0},${b | 0})`;
function mat(color, o = {}) {
  return new THREE.MeshStandardMaterial({ color, roughness: 0.85, metalness: 0, flatShading: true, ...o });
}
function box(w, h, d, m, x = 0, y = 0, z = 0, parent = null) {
  const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), typeof m === 'number' ? mat(m) : m);
  b.position.set(x, y, z); b.castShadow = true; b.receiveShadow = true;
  if (parent) parent.add(b);
  return b;
}
function grupo(parent, x = 0, y = 0, z = 0) {
  const g = new THREE.Group(); g.position.set(x, y, z); if (parent) parent.add(g); return g;
}

// ------------------------------------------------------------------ texturas pixeladas
const tChao = tex(32, 32, (g) => {
  const tons = [[150, 92, 54], [138, 84, 48], [160, 100, 60], [144, 88, 52]];
  for (let r = 0; r < 4; r++) {
    const [a, b, c] = tons[r];
    for (let y = r * 8; y < r * 8 + 8; y++) for (let x = 0; x < 32; x++) {
      const k = (rnd() - 0.5) * 14; g.fillStyle = hex(a + k, b + k * 0.7, c + k * 0.5); g.fillRect(x, y, 1, 1);
    }
    g.fillStyle = hex(96, 56, 34); g.fillRect(0, r * 8 + 7, 32, 1);
    g.fillRect(((r * 13) % 28) + 2, r * 8, 1, 7);
  }
}, [8, 6]);
const tParede = tex(32, 32, (g) => {
  for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) {
    const k = (rnd() - 0.5) * 10; g.fillStyle = hex(214 + k, 160 + k, 110 + k * 0.6); g.fillRect(x, y, 1, 1);
  }
  g.fillStyle = hex(190, 132, 90);
  for (let x = 2; x < 32; x += 8) for (let y = 3; y < 32; y += 8) { g.fillRect(x, y, 2, 2); g.fillRect(x + 4, y + 4, 1, 1); }
}, [6, 3]);
const tRodape = tex(16, 8, (g) => {
  g.fillStyle = hex(120, 70, 42); g.fillRect(0, 0, 16, 8);
  g.fillStyle = hex(170, 110, 70); g.fillRect(0, 0, 16, 1);
  g.fillStyle = hex(92, 52, 32); g.fillRect(0, 7, 16, 1); g.fillRect(8, 1, 1, 6);
}, [10, 1]);
const tTapete = tex(48, 48, (g) => {
  const cx = 24, cy = 24;
  for (let y = 0; y < 48; y++) for (let x = 0; x < 48; x++) {
    const r = Math.hypot(x - cx + 0.5, y - cy + 0.5);
    if (r > 23.5) continue;
    const c = r > 21 ? [120, 38, 40] : r > 18 ? [226, 200, 150] : r > 13 ? [166, 56, 52] : r > 10 ? [226, 200, 150] : [190, 72, 60];
    const k = (rnd() - 0.5) * 12; g.fillStyle = hex(c[0] + k, c[1] + k, c[2] + k); g.fillRect(x, y, 1, 1);
  }
  g.fillStyle = hex(226, 200, 150);
  for (let a = 0; a < 8; a++) { const x = cx + Math.cos(a * 0.785) * 15.5, y = cy + Math.sin(a * 0.785) * 15.5; g.fillRect(x - 1, y - 1, 2, 2); }
});
const tSofa = tex(16, 16, (g) => {
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
    const k = (rnd() - 0.5) * 16 + ((x + y) % 4 === 0 ? -10 : 0);
    g.fillStyle = hex(176 + k, 74 + k * 0.5, 52 + k * 0.4); g.fillRect(x, y, 1, 1);
  }
}, [2, 2]);
const tMadeira = tex(16, 16, (g) => {
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
    const k = (rnd() - 0.5) * 12 + (y % 5 === 0 ? -14 : 0);
    g.fillStyle = hex(150 + k, 92 + k * 0.7, 56 + k * 0.5); g.fillRect(x, y, 1, 1);
  }
});
let tvFrame = 0;
const tvCanvas = document.createElement('canvas'); tvCanvas.width = 32; tvCanvas.height = 20;
const tTV = new THREE.CanvasTexture(tvCanvas);
tTV.magFilter = tTV.minFilter = THREE.NearestFilter; tTV.colorSpace = THREE.SRGBColorSpace;
function desenhaTV(t) {
  const g = tvCanvas.getContext('2d');
  for (let y = 0; y < 20; y++) { const f = y / 20; g.fillStyle = hex(110 + 70 * f, 180 + 40 * f, 236); g.fillRect(0, y, 32, 1); }
  g.fillStyle = hex(92, 164, 84);
  for (let x = 0; x < 32; x++) { const hh = 4 + Math.round(1.6 * Math.sin(x * 0.6)); g.fillRect(x, 20 - hh, 1, hh); }
  const sx = (t * 6) % 36 - 2; g.fillStyle = hex(255, 236, 120); g.fillRect(sx, 3, 3, 3);
  const bx = 4 + Math.abs(((t * 14) % 48) - 24); const by = 13 - Math.abs(Math.sin(t * 6)) * 5;
  g.fillStyle = hex(230, 70, 60); g.fillRect(bx, by, 2, 2);
  g.fillStyle = 'rgba(0,0,0,0.18)'; for (let y = 0; y < 20; y += 2) g.fillRect(0, y, 32, 1);
  tTV.needsUpdate = true;
}
const ceuCanvas = document.createElement('canvas'); ceuCanvas.width = 64; ceuCanvas.height = 64;
const tCeu = new THREE.CanvasTexture(ceuCanvas);
tCeu.magFilter = tCeu.minFilter = THREE.NearestFilter; tCeu.colorSpace = THREE.SRGBColorSpace;
function desenhaCeu(noite) {
  const g = ceuCanvas.getContext('2d');
  for (let y = 0; y < 64; y++) {
    const f = y / 63;
    const dia = [150 + 105 * f, 80 + 120 * f, 150 - 40 * f];
    const nt = [14 + 20 * f, 14 + 16 * f, 40 + 30 * f];
    g.fillStyle = hex(...dia.map((v, i) => v + (nt[i] - v) * noite)); g.fillRect(0, y, 64, 1);
  }
  if (noite > 0.3) {
    const s = new Uint32Array([3, 9, 17, 22, 30, 37, 44, 51, 58, 61]);
    g.fillStyle = `rgba(255,250,220,${(noite - 0.3) / 0.7})`;
    s.forEach((x, i) => g.fillRect(x, (i * 7) % 34 + 2, 1, 1));
  }
  tCeu.needsUpdate = true;
}

// ------------------------------------------------------------------ sala
const sala = grupo(scene);
const RX = 4, RZ = 3, RH = 3.4;
const chao = new THREE.Mesh(new THREE.PlaneGeometry(2 * RX, 2 * RZ), new THREE.MeshStandardMaterial({ map: tChao, roughness: 0.9 }));
chao.rotation.x = -Math.PI / 2; chao.receiveShadow = true; sala.add(chao);
const mParede = new THREE.MeshStandardMaterial({ map: tParede, roughness: 0.95 });
// parede do fundo com o vão da janela (x 0.9..3.1, y 1.0..2.7)
const JX0 = 0.9, JX1 = 3.1, JY0 = 1.0, JY1 = 2.7;
box(JX0 + RX, RH, 0.2, mParede, (-RX + JX0) / 2, RH / 2, -RZ - 0.1, sala);
box(RX - JX1, RH, 0.2, mParede, (JX1 + RX) / 2, RH / 2, -RZ - 0.1, sala);
box(JX1 - JX0, JY0, 0.2, mParede, (JX0 + JX1) / 2, JY0 / 2, -RZ - 0.1, sala);
box(JX1 - JX0, RH - JY1, 0.2, mParede, (JX0 + JX1) / 2, (RH + JY1) / 2, -RZ - 0.1, sala);
box(0.2, RH, 2 * RZ, mParede, -RX - 0.1, RH / 2, 0, sala);
const mRod = new THREE.MeshStandardMaterial({ map: tRodape, roughness: 0.8 });
box(2 * RX, 0.22, 0.06, mRod, 0, 0.11, -RZ + 0.02, sala);
box(0.06, 0.22, 2 * RZ, mRod, -RX + 0.02, 0.11, 0, sala);
// janela: moldura, peitoril, cruz, vidro, cortinas
const mMold = mat(0x6a3e26);
box(JX1 - JX0 + 0.2, 0.12, 0.3, mMold, (JX0 + JX1) / 2, JY0 - 0.02, -RZ + 0.05, sala);
box(JX1 - JX0 + 0.2, 0.1, 0.24, mMold, (JX0 + JX1) / 2, JY1 + 0.03, -RZ - 0.02, sala);
box(0.1, JY1 - JY0, 0.24, mMold, JX0 - 0.03, (JY0 + JY1) / 2, -RZ - 0.02, sala);
box(0.1, JY1 - JY0, 0.24, mMold, JX1 + 0.03, (JY0 + JY1) / 2, -RZ - 0.02, sala);
const cruzV = box(0.07, JY1 - JY0, 0.08, mMold, (JX0 + JX1) / 2, (JY0 + JY1) / 2, -RZ - 0.05, sala);
const cruzH = box(JX1 - JX0, 0.07, 0.08, mMold, (JX0 + JX1) / 2, (JY0 + JY1) / 2, -RZ - 0.05, sala);
const vidro = new THREE.Mesh(new THREE.PlaneGeometry(JX1 - JX0, JY1 - JY0),
  new THREE.MeshBasicMaterial({ color: 0xffe6c0, transparent: true, opacity: 0.08 }));
vidro.position.set((JX0 + JX1) / 2, (JY0 + JY1) / 2, -RZ - 0.06); sala.add(vidro);
const cacos = grupo(sala);
for (let i = 0; i < 16; i++) {
  const c = box(0.08 + rnd() * 0.1, 0.02, 0.06 + rnd() * 0.1, new THREE.MeshStandardMaterial({ color: 0xcfe8ff, roughness: 0.1, transparent: true, opacity: 0.7 }),
    1.2 + rnd() * 1.8, 0.01, -2.6 + rnd() * 1.4, cacos);
  c.rotation.y = rnd() * 3;
}
cacos.visible = false;
const mCort = mat(0xaa4436);
box(0.4, 2.1, 0.12, mCort, JX0 - 0.25, 1.9, -RZ + 0.12, sala);
box(0.4, 2.1, 0.12, mCort, JX1 + 0.25, 1.9, -RZ + 0.12, sala);
box(JX1 - JX0 + 1.2, 0.08, 0.08, mat(0x5a341f), (JX0 + JX1) / 2, 2.98, -RZ + 0.14, sala);
// lá fora: céu, cidade
const ceu = new THREE.Mesh(new THREE.PlaneGeometry(24, 12), new THREE.MeshBasicMaterial({ map: tCeu, fog: false }));
ceu.position.set(2, 3, -12); scene.add(ceu);
const cidade = grupo(scene); const janelasVizinhos = [];
const mPredio = new THREE.MeshBasicMaterial({ color: 0x4a2a52, fog: false });
const mJanApagada = new THREE.MeshBasicMaterial({ color: 0x2c1a36, fog: false });
for (let i = 0; i < 12; i++) {
  const w = 0.8 + rnd() * 0.9, h = 0.8 + rnd() * 2.2, x = -4 + i * 0.9 + rnd() * 0.3;
  box(w, h, 0.5, mPredio, x, h / 2 - 0.5, -9 - rnd() * 1.5, cidade);
  for (let k = 0; k < 3; k++) {
    const j = new THREE.Mesh(new THREE.PlaneGeometry(0.14, 0.18), mJanApagada.clone());
    j.position.set(x - w / 4 + (k % 2) * w / 2, h - 0.8 - k * 0.45, -8.7); cidade.add(j); janelasVizinhos.push(j);
  }
}
// quadro na parede (abstrato, sem texto)
const quadro = grupo(sala, -0.6, 2.2, -RZ + 0.04);
box(1.0, 0.75, 0.06, mat(0x6e4228), 0, 0, 0, quadro);
box(0.86, 0.61, 0.02, mat(0xf2ce82), 0, 0, 0.035, quadro);
box(0.24, 0.24, 0.02, mat(0xe06440), 0.08, 0.08, 0.05, quadro);
box(0.7, 0.16, 0.02, mat(0x7c9664), 0, -0.2, 0.05, quadro);

// rack + TV (canto esquerdo do fundo, virada para o sofá)
const rack = grupo(sala, -2.7, 0, -2.3); rack.rotation.y = 0.55;
const mMad = new THREE.MeshStandardMaterial({ map: tMadeira, roughness: 0.8 });
box(1.7, 0.55, 0.6, mMad, 0, 0.32, 0, rack);
box(0.06, 0.4, 0.02, mat(0x5c3622), 0, 0.32, 0.31, rack);
box(0.08, 0.08, 0.04, mat(0xe6be64), -0.12, 0.34, 0.32, rack); box(0.08, 0.08, 0.04, mat(0xe6be64), 0.12, 0.34, 0.32, rack);
const tv = grupo(rack, 0, 0.6, 0);
box(1.3, 0.85, 0.22, mat(0x302c3a), 0, 0.5, 0, tv);
const tela = new THREE.Mesh(new THREE.PlaneGeometry(1.12, 0.68), new THREE.MeshBasicMaterial({ map: tTV, color: 0xbbbbbb }));
tela.position.set(0, 0.5, 0.115); tv.add(tela);
box(0.4, 0.06, 0.3, mat(0x302c3a), 0, 0.03, 0, tv);
const luzTV = new THREE.PointLight(0x7fd0ff, 1.2, 4, 2); luzTV.position.set(0, 0.5, 0.6); tv.add(luzTV);

// sofá (direita), virado para a TV e um pouco para a câmera
const sofa = grupo(sala, 2.3, 0, -0.9); sofa.rotation.y = -0.75;
const mSofa = new THREE.MeshStandardMaterial({ map: tSofa, roughness: 0.95 });
box(2.2, 0.45, 0.95, mSofa, 0, 0.32, 0, sofa);
box(2.2, 0.75, 0.3, mSofa, 0, 0.75, -0.38, sofa);
box(0.28, 0.65, 0.95, mSofa, -1.1, 0.42, 0, sofa); box(0.28, 0.65, 0.95, mSofa, 1.1, 0.42, 0, sofa);
box(0.95, 0.14, 0.75, mat(0xd26e4e), -0.48, 0.6, 0.08, sofa); box(0.95, 0.14, 0.75, mat(0xd26e4e), 0.48, 0.6, 0.08, sofa);
box(0.42, 0.42, 0.14, mat(0xe8b840), 0.7, 0.85, -0.18, sofa).rotation.z = 0.2;
for (const x of [-1.0, 1.0]) for (const z of [-0.38, 0.38]) box(0.1, 0.1, 0.1, mat(0x5c3622), x, 0.05, z, sofa);

// mesa de centro, xícara, tapete
const tapete = new THREE.Mesh(new THREE.CircleGeometry(1.7, 32), new THREE.MeshStandardMaterial({ map: tTapete, roughness: 1, transparent: true }));
tapete.rotation.x = -Math.PI / 2; tapete.position.set(0.1, 0.012, 0.6); tapete.scale.set(1.25, 0.85, 1); tapete.receiveShadow = true; sala.add(tapete);
const mesa = grupo(sala, 0.4, 0, 0.3);
box(1.5, 0.1, 0.8, mMad, 0, 0.5, 0, mesa);
for (const x of [-0.65, 0.65]) for (const z of [-0.32, 0.32]) box(0.09, 0.45, 0.09, mat(0x5c3622), x, 0.23, z, mesa);
const xicara = grupo(mesa, 0.35, 0.55, 0.1);
box(0.16, 0.18, 0.16, mat(0xe8e0d0), 0, 0.09, 0, xicara);
const cafe = box(0.13, 0.01, 0.13, mat(0x5a3018), 0, 0.18, 0, xicara);
box(0.05, 0.1, 0.03, mat(0xe8e0d0), 0.1, 0.09, 0, xicara);
const vapor = grupo(xicara, 0, 0.2, 0); vapor.visible = false;
for (let i = 0; i < 4; i++) box(0.04, 0.04, 0.04, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.5 }), (i % 2) * 0.05 - 0.02, i * 0.08, 0, vapor);

// ------------------------------------------------------------------ rapaz em voxel
const C = { pele: 0xf0c49c, peleS: 0xd49e78, cabelo: 0x3a2824, camisa: 0x408aa8, camisaS: 0x2c6482, calca: 0x363e68, tenis: 0xeeeef2, olho: 0xffffff, pupila: 0x18121a, boca: 0x7a2832 };
function montaRapaz() {
  const r = { root: grupo(scene) };
  r.quadril = grupo(r.root, 0, 0.62, 0);
  r.tronco = grupo(r.quadril, 0, 0, 0);
  box(0.46, 0.5, 0.26, C.camisa, 0, 0.27, 0, r.tronco);
  box(0.46, 0.06, 0.27, C.camisaS, 0, 0.03, 0, r.tronco);
  box(0.18, 0.04, 0.02, C.camisaS, 0, 0.44, 0.13, r.tronco);
  r.cabecaG = grupo(r.tronco, 0, 0.54, 0);
  box(0.12, 0.08, 0.12, C.peleS, 0, 0.02, 0, r.cabecaG);
  r.cabeca = grupo(r.cabecaG, 0, 0.26, 0);
  box(0.44, 0.42, 0.4, C.pele, 0, 0, 0, r.cabeca);
  box(0.48, 0.14, 0.44, C.cabelo, 0, 0.21, -0.01, r.cabeca);
  box(0.48, 0.3, 0.1, C.cabelo, 0, 0.08, -0.19, r.cabeca);
  box(0.06, 0.2, 0.38, C.cabelo, -0.22, 0.08, -0.02, r.cabeca); box(0.06, 0.2, 0.38, C.cabelo, 0.22, 0.08, -0.02, r.cabeca);
  box(0.2, 0.06, 0.06, C.cabelo, -0.08, 0.13, 0.2, r.cabeca);
  r.fios = grupo(r.cabeca, 0, 0.28, 0); r.fios.visible = false;
  for (let i = 0; i < 5; i++) box(0.05, 0.16, 0.05, C.cabelo, -0.18 + i * 0.09, 0, -0.02 + (i % 2) * 0.08, r.fios);
  r.olhos = [];
  for (const x of [-0.1, 0.1]) {
    const o = grupo(r.cabeca, x, 0.02, 0.205);
    box(0.1, 0.1, 0.02, new THREE.MeshStandardMaterial({ color: C.olho, roughness: 0.5 }), 0, 0, 0, o);
    const p = box(0.05, 0.06, 0.02, C.pupila, 0.015, -0.005, 0.012, o);
    r.olhos.push({ g: o, p });
  }
  r.boca = box(0.1, 0.035, 0.02, C.boca, 0, -0.12, 0.205, r.cabeca);
  box(0.05, 0.05, 0.03, C.peleS, 0, -0.04, 0.215, r.cabeca);
  r.oculos = grupo(r.cabeca, 0, 0.02, 0.225); r.oculos.visible = false;
  const mOc = new THREE.MeshStandardMaterial({ color: 0x0c0c10, roughness: 0.15, metalness: 0.4 });
  box(0.15, 0.11, 0.03, mOc, -0.1, 0, 0, r.oculos); box(0.15, 0.11, 0.03, mOc, 0.1, 0, 0, r.oculos);
  box(0.42, 0.03, 0.03, mOc, 0, 0.04, 0, r.oculos);
  r.fuligem = grupo(r.cabeca, 0, 0, 0); r.fuligem.visible = false;
  box(0.45, 0.43, 0.41, new THREE.MeshStandardMaterial({ color: 0x1a1414, roughness: 1 }), 0, -0.005, 0, r.fuligem);
  r.olhosFuligem = grupo(r.fuligem, 0, 0.02, 0.21);
  for (const x of [-0.1, 0.1]) { box(0.08, 0.08, 0.02, new THREE.MeshBasicMaterial({ color: 0xffffff }), x, 0, 0, r.olhosFuligem); box(0.04, 0.04, 0.02, new THREE.MeshBasicMaterial({ color: 0x111111 }), x, 0, 0.01, r.olhosFuligem); }
  r.fumaca = grupo(r.cabeca, 0, 0.35, 0); r.fumaca.visible = false;
  for (let i = 0; i < 5; i++) box(0.07, 0.07, 0.07, new THREE.MeshStandardMaterial({ color: 0x9a9aa0, transparent: true, opacity: 0.7 }), 0, i * 0.1, 0, r.fumaca);
  r.braco = []; r.antebraco = [];
  for (const s of [-1, 1]) {
    const om = grupo(r.tronco, s * 0.3, 0.44, 0);
    box(0.13, 0.26, 0.14, C.camisa, 0, -0.12, 0, om);
    const co = grupo(om, 0, -0.25, 0);
    box(0.12, 0.22, 0.13, C.pele, 0, -0.1, 0, co);
    box(0.13, 0.08, 0.14, C.pele, 0, -0.24, 0, co);
    r.braco.push(om); r.antebraco.push(co);
  }
  r.garfo = grupo(r.antebraco[1], 0, -0.26, 0.05); r.garfo.visible = false;
  box(0.03, 0.03, 0.7, mat(0xb8b8c0, { metalness: 0.6, roughness: 0.3 }), 0, 0, 0.35, r.garfo);
  r.marsh = box(0.1, 0.1, 0.1, mat(0xfff4ea), 0, 0, 0.72, r.garfo);
  r.perna = []; r.canela = [];
  for (const s of [-1, 1]) {
    const q = grupo(r.quadril, s * 0.12, 0, 0);
    box(0.17, 0.3, 0.18, C.calca, 0, -0.15, 0, q);
    const j = grupo(q, 0, -0.3, 0);
    box(0.16, 0.26, 0.17, C.calca, 0, -0.13, 0, j);
    box(0.18, 0.08, 0.28, C.tenis, 0, -0.29, 0.04, j);
    r.perna.push(q); r.canela.push(j);
  }
  return r;
}
const rapaz = montaRapaz();

// ------------------------------------------------------------------ gato em voxel
const G = { pelo: 0xe88e38, listra: 0xb05c24, claro: 0xfae0b2, rosa: 0xf08c96, olho: 0xc8f060 };
function montaGato() {
  const g = { root: grupo(scene) };
  g.corpoG = grupo(g.root, 0, 0, 0);
  g.corpo = grupo(g.corpoG, 0, 0.2, 0);
  box(0.26, 0.2, 0.46, G.pelo, 0, 0.02, 0, g.corpo);
  box(0.2, 0.06, 0.4, G.claro, 0, -0.08, 0.01, g.corpo);
  for (const z of [-0.12, 0, 0.12]) box(0.27, 0.04, 0.05, G.listra, 0, 0.1, z, g.corpo);
  g.pernas = [];
  for (const [x, z] of [[-0.08, 0.16], [0.08, 0.16], [-0.08, -0.16], [0.08, -0.16]]) {
    const p = grupo(g.corpo, x, -0.06, z);
    box(0.07, 0.14, 0.07, G.pelo, 0, -0.07, 0, p); box(0.08, 0.04, 0.09, G.claro, 0, -0.14, 0.01, p);
    g.pernas.push(p);
  }
  g.cabeca = grupo(g.corpo, 0, 0.1, 0.27);
  box(0.24, 0.2, 0.2, G.pelo, 0, 0.02, 0, g.cabeca);
  box(0.12, 0.06, 0.06, G.claro, 0, -0.04, 0.1, g.cabeca);
  box(0.04, 0.03, 0.02, G.rosa, 0, -0.01, 0.135, g.cabeca);
  for (const s of [-1, 1]) {
    const e = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.1, 4), mat(G.pelo)); e.position.set(s * 0.08, 0.16, -0.01); e.rotation.y = Math.PI / 4; e.castShadow = true; g.cabeca.add(e);
    box(0.03, 0.04, 0.01, G.rosa, s * 0.08, 0.15, 0.03, g.cabeca);
  }
  g.olhos = [];
  for (const x of [-0.06, 0.06]) {
    const o = grupo(g.cabeca, x, 0.04, 0.101);
    box(0.06, 0.06, 0.01, new THREE.MeshStandardMaterial({ color: G.olho, emissive: 0x405000, roughness: 0.4 }), 0, 0, 0, o);
    box(0.02, 0.05, 0.01, 0x101010, 0, 0, 0.006, o);
    g.olhos.push(o);
  }
  g.rabo = [];
  let pai = grupo(g.corpo, 0, 0.06, -0.23);
  for (let i = 0; i < 5; i++) {
    box(0.06, 0.06, 0.1, i === 4 ? G.listra : G.pelo, 0, 0, -0.05, pai);
    const n = grupo(pai, 0, 0, -0.1); g.rabo.push(pai); pai = n;
  }
  // modo "pompom": bola de pelo arrepiado
  g.pompom = grupo(g.root, 0, 0.42, 0); g.pompom.visible = false;
  const cores = [G.pelo, 0xf09a44, 0xd8802e, G.listra];
  const geo = new THREE.BoxGeometry(0.11, 0.11, 0.11);
  const mats = cores.map((c) => mat(c));
  for (let x = -4; x <= 4; x++) for (let y = -4; y <= 4; y++) for (let z = -4; z <= 4; z++) {
    const d = Math.hypot(x, y, z); if (d > 4.2 || d < 3.0) continue;
    const m = new THREE.Mesh(geo, mats[Math.floor(rnd() * 4)]);
    const j = 1 + (rnd() - 0.5) * 0.25; m.position.set(x * 0.09 * j, y * 0.09 * j, z * 0.09 * j);
    m.rotation.set(rnd(), rnd(), rnd()); m.castShadow = true; g.pompom.add(m);
  }
  g.pomOlhos = grupo(g.pompom, 0, 0.05, 0.4);
  for (const x of [-0.09, 0.09]) { box(0.08, 0.08, 0.02, new THREE.MeshStandardMaterial({ color: G.olho, emissive: 0x405000 }), x, 0, 0, g.pomOlhos); box(0.03, 0.07, 0.02, 0x101010, x, 0, 0.012, g.pomOlhos); }
  box(0.05, 0.03, 0.02, G.rosa, 0, -0.07, 0.01, g.pomOlhos);
  return g;
}
const gato = montaGato();

// ------------------------------------------------------------------ o sol e a lua
const solG = grupo(scene);
const solMesh = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.0, 0.62, 0.22).multiplyScalar(1.35), fog: false }));
solG.add(solMesh);
const halo = new THREE.Mesh(new THREE.IcosahedronGeometry(1.35, 1), new THREE.MeshBasicMaterial({ color: 0xffa040, transparent: true, opacity: 0.1, depthWrite: false, fog: false }));
solG.add(halo);
const luzSol = new THREE.PointLight(0xffa850, 0, 9, 1.8); luzSol.castShadow = true; luzSol.shadow.mapSize.set(512, 512); luzSol.shadow.bias = -0.004;
solG.add(luzSol);
const lua = grupo(scene, 2, 1.85, -3.6); lua.visible = false;
box(1.1, 1.1, 0.3, new THREE.MeshBasicMaterial({ color: 0xd8dcf0 }), 0, 0, 0, lua);
box(0.22, 0.22, 0.05, new THREE.MeshBasicMaterial({ color: 0xb0b4cc }), -0.3, 0.3, 0.16, lua);
box(0.16, 0.16, 0.05, new THREE.MeshBasicMaterial({ color: 0xb0b4cc }), 0.32, -0.32, 0.16, lua);
for (const x of [-0.22, 0.22]) { box(0.16, 0.1, 0.05, new THREE.MeshBasicMaterial({ color: 0x202030 }), x, 0.08, 0.17, lua); box(0.24, 0.05, 0.05, new THREE.MeshBasicMaterial({ color: 0x202030 }), x, 0.2, 0.17, lua).rotation.z = x > 0 ? 0.4 : -0.4; }
box(0.34, 0.06, 0.05, new THREE.MeshBasicMaterial({ color: 0x202030 }), 0, -0.22, 0.17, lua);
const luzLua = new THREE.PointLight(0x9fb4ff, 0, 6, 2); luzLua.position.set(0, 0, 1); lua.add(luzLua);

const D0 = THREE.MathUtils.degToRad;
// nuvem de fumaça/explosão (estado: fumaca = {pos:[x,y,z], k:0..1})
const nuvem = grupo(scene); const nuvemDir = [];
for (let i = 0; i < 26; i++) {
  const c = box(0.12, 0.12, 0.12, new THREE.MeshBasicMaterial({ color: i % 3 ? 0x8a8288 : 0xffb040, transparent: true, opacity: 1 }), 0, 0, 0, nuvem);
  c.castShadow = false; const a = rnd() * 6.28, b = rnd() * 3.14;
  nuvemDir.push([Math.sin(b) * Math.cos(a), Math.abs(Math.cos(b)) * 0.8 + 0.2, Math.sin(b) * Math.sin(a), 0.6 + rnd() * 0.8]);
}
nuvem.visible = false;
// ------------------------------------------------------------------ luzes da cena
const hemi = new THREE.HemisphereLight(0x9a7ab8, 0x4a3020, 0.9); scene.add(hemi);
const sol = new THREE.DirectionalLight(0xff9a40, 2.6);
sol.position.set(4.5, 4.2, -9); sol.target.position.set(0.5, 0, 1); scene.add(sol, sol.target);
sol.castShadow = true; sol.shadow.mapSize.set(1024, 1024);
Object.assign(sol.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 1, far: 25 }); sol.shadow.bias = -0.0015;
const preench = new THREE.PointLight(0xffb070, 5, 12, 1.6); preench.position.set(-0.5, 3.0, 3.2); scene.add(preench);
const chave = new THREE.SpotLight(0xffc890, 14, 9, D0(38), 0.6, 1.4); chave.position.set(-0.6, 3.4, 1.8); chave.target.position.set(1.6, 0.7, -0.6);
chave.castShadow = true; chave.shadow.mapSize.set(512, 512); chave.shadow.bias = -0.002; scene.add(chave, chave.target);

// poeira flutuando no feixe de luz
const NP = 70; const pg = new THREE.BufferGeometry(); const pp = new Float32Array(NP * 3); const pbase = [];
for (let i = 0; i < NP; i++) { pbase.push([0.9 + rnd() * 2.0, 0.6 + rnd() * 1.9, -2.8 + rnd() * 2.2, rnd() * 6]); }
pg.setAttribute('position', new THREE.BufferAttribute(pp, 3));
const poeira = new THREE.Points(pg, new THREE.PointsMaterial({ color: 0xffd090, size: 0.028, transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending }));
scene.add(poeira);

// ------------------------------------------------------------------ pós-processamento
const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.55, 0.6, 0.82);
composer.addPass(bloom);
composer.addPass(new OutputPass());

// ------------------------------------------------------------------ estado (chamado de fora)
const D = THREE.MathUtils.degToRad;
function aplicaRapaz(e, t) {
  const r = rapaz;
  r.root.position.set(...(e.pos || [2.1, 0, -0.7])); r.root.rotation.set(D(e.rotX || 0), D(e.rotY ?? -45), D(e.rotZ || 0));
  const respira = Math.sin(t * 2.2) * 0.012;
  const pose = e.pose || 'sentado';
  for (let i = 0; i < 2; i++) { r.perna[i].rotation.set(0, 0, 0); r.canela[i].rotation.set(0, 0, 0); r.braco[i].rotation.set(0, 0, 0); r.antebraco[i].rotation.set(0, 0, 0); }
  r.quadril.position.y = 0.62; r.tronco.rotation.set(0, 0, 0); r.cabecaG.rotation.set(0, 0, 0);
  if (pose === 'sentado') {
    r.quadril.position.y = 0.66;
    for (let i = 0; i < 2; i++) { r.perna[i].rotation.x = D(-88); r.canela[i].rotation.x = D(88); r.braco[i].rotation.set(D(-20), 0, D(i ? -12 : 12)); r.antebraco[i].rotation.x = D(-35); }
    r.tronco.rotation.x = D(-6) + respira;
  } else if (pose === 'flutua') {
    const k = t * 7;
    for (let i = 0; i < 2; i++) { const s = i ? 1 : -1; r.perna[i].rotation.x = D(-30 + 35 * Math.sin(k + i * Math.PI)); r.canela[i].rotation.x = D(40 + 25 * Math.sin(k + i * Math.PI + 1)); r.braco[i].rotation.set(D(-20 + 20 * Math.sin(k * 0.8 + i)), 0, D(s * -(70 + 20 * Math.sin(k + i)))); r.antebraco[i].rotation.x = D(-30); }
  } else if (pose === 'em_pe') {
    for (let i = 0; i < 2; i++) { r.braco[i].rotation.z = D(i ? -6 : 6); }
    r.tronco.rotation.x = respira;
  } else if (pose === 'assando') {
    r.quadril.position.y = 0.66;
    for (let i = 0; i < 2; i++) { r.perna[i].rotation.x = D(-88); r.canela[i].rotation.x = D(88); }
    r.braco[0].rotation.set(D(-20), 0, D(12)); r.antebraco[0].rotation.x = D(-35);
    r.braco[1].rotation.set(D(-75), 0, D(-10)); r.antebraco[1].rotation.x = D(-10);
    r.tronco.rotation.x = D(10);
  }
  r.cabecaG.rotation.set(D(e.cabecaX || 0), D(e.cabecaY || 0), D(e.cabecaZ || 0));
  const pisca = e.pisca ?? ((t % 3.1) < 0.12);
  const ol = e.olhar || [0, 0];
  for (const o of r.olhos) { o.g.scale.y = pisca ? 0.15 : (e.olhoArregalado ? 1.4 : 1); o.p.position.x = 0.015 + ol[0] * 0.025; o.p.position.y = -0.005 + ol[1] * 0.02; }
  r.boca.scale.set(e.bocaAberta ? 0.8 : 1, e.bocaAberta ? 3 : 1, 1);
  r.fios.visible = !!e.arrepiado; r.oculos.visible = !!e.oculos; r.oculos.position.y = 0.02 + (e.oculosY || 0); r.fuligem.visible = !!e.fuligem; r.fumaca.visible = !!e.fuligem;
  if (e.fuligem) { r.olhosFuligem.scale.y = (t % 1.4) < 0.1 ? 0.1 : 1; r.fumaca.children.forEach((c, i) => { c.position.set(Math.sin(t * 3 + i) * 0.06, ((t * 0.4 + i * 0.1) % 0.5), 0); c.material.opacity = 0.7 * (1 - c.position.y / 0.5); }); }
  r.garfo.visible = !!e.garfo; r.marsh.material.color.set(e.marshQueimado ? 0x2a1a12 : 0xfff4ea);
}
function aplicaGato(e, t) {
  const g = gato;
  g.root.position.set(...(e.pos || [-0.9, 0.012, 1.3])); g.root.rotation.set(D(e.rotX || 0), D(e.rotY ?? 30), D(e.rotZ || 0));
  const pom = !!e.pompom;
  g.corpoG.visible = !pom; g.pompom.visible = pom;
  if (pom) {
    const s = e.pomEscala ?? 1; g.pompom.scale.setScalar(s * (1 + 0.03 * Math.sin(t * 9))); g.pompom.position.y = 0.4 * s + (e.pomPulo || 0);
    g.pomOlhos.scale.y = (t % 2.3) < 0.1 ? 0.1 : 1; return;
  }
  const pose = e.pose || 'deitado';
  g.corpo.position.y = 0.2; g.corpo.rotation.set(0, 0, 0);
  g.pernas.forEach((p) => p.rotation.set(0, 0, 0));
  if (pose === 'deitado') {
    g.corpo.position.y = 0.1 + Math.sin(t * 2) * 0.006;
    g.pernas.forEach((p, i) => { p.rotation.x = D(i < 2 ? -80 : 80); });
  } else if (pose === 'andando') {
    g.pernas.forEach((p, i) => { p.rotation.x = D(30 * Math.sin(t * 10 + [0, Math.PI, Math.PI, 0][i])); });
    g.corpo.position.y = 0.2 + Math.abs(Math.sin(t * 10)) * 0.015;
  } else if (pose === 'tapa') {
    g.corpo.rotation.x = D(-25);
    g.pernas[1].rotation.x = D(-110 + 40 * Math.sin(t * 20));
  }
  g.cabeca.rotation.set(D(e.cabecaX || 0), D(e.cabecaY || 0), 0);
  g.rabo.forEach((s, i) => { s.rotation.set(D(18 + 6 * Math.sin(t * 2.5 + i)), D(12 * Math.sin(t * 1.8 + i * 0.7)), 0); });
  const pisca = (t % 2.7) < 0.1;
  g.olhos.forEach((o) => { o.scale.y = pisca ? 0.15 : 1; });
}

window.render = async function (spec) {
  const e = spec.estado || {}; const t = spec.t || 0;
  renderer.setSize(spec.w, spec.h, false); composer.setSize(spec.w, spec.h);
  camera.aspect = spec.w / spec.h; camera.fov = spec.cam?.fov || 38;
  camera.position.set(...(spec.cam?.pos || [0.3, 6.2, 9.4])); camera.lookAt(new THREE.Vector3(...(spec.cam?.alvo || [0.3, 0.7, -0.4])));
  camera.updateProjectionMatrix();
  // céu / noite
  const noite = e.noite || 0; desenhaCeu(noite);
  janelasVizinhos.forEach((j, i) => j.material.color.set(noite > 0.3 + (i % 5) * 0.12 ? 0xffd27a : 0x2c1a36));
  sol.intensity = 2.6 * (1 - noite); hemi.intensity = 0.9 * (1 - noite * 0.5); chave.intensity = 14 * (1 - noite * 0.75); preench.intensity = 5 * (1 - noite * 0.6); hemi.color.set(noite > 0.5 ? 0x4a4a8a : 0x8a6aa8);
  // sol
  const s = e.sol || { pos: [2.0, 1.6, -7], raio: 0.55 };
  solG.position.set(...s.pos); solG.scale.setScalar(s.raio); solG.rotation.set(t * 0.3, t * 0.5, 0);
  halo.scale.setScalar(1 + 0.06 * Math.sin(t * 5)); halo.material.opacity = 0.09 + 0.03 * Math.sin(t * 7);
  const dentro = s.pos[2] > -3.2;
  luzSol.intensity = (s.luz ?? (dentro ? 2.6 : 0)) + (e.clarao || 0) * 8;
  // vidro e cacos
  vidro.visible = !e.vidroQuebrado; cruzV.visible = cruzH.visible = !e.vidroQuebrado; cacos.visible = !!e.vidroQuebrado;
  // lua
  lua.visible = !!e.lua; if (e.lua) { lua.position.set(...e.lua.pos); luzLua.intensity = e.lua.luz ?? 1.5; }
  if (e.mesa) mesa.position.set(e.mesa[0], 0, e.mesa[1]); else mesa.position.set(0.4, 0, 0.3);
  // TV, café
  desenhaTV(t); luzTV.intensity = 1.0 + 0.3 * Math.sin(t * 13) * Math.sin(t * 5.3);
  vapor.visible = !!e.cafeFervendo;
  if (e.cafeFervendo) vapor.children.forEach((c, i) => { c.position.y = ((t * 0.5 + i * 0.08) % 0.35); c.position.x = Math.sin(t * 4 + i) * 0.04; });
  cafe.position.y = 0.18 + (e.cafeFervendo ? Math.abs(Math.sin(t * 25)) * 0.015 : 0);
  // personagens
  aplicaRapaz(e.rapaz || {}, t); aplicaGato(e.gato || {}, t);
  if (e.fumaca && e.fumaca.k > 0 && e.fumaca.k < 1) {
    nuvem.visible = true; nuvem.position.set(...e.fumaca.pos); const k = e.fumaca.k;
    nuvem.children.forEach((c, i) => { const d = nuvemDir[i]; const r = 0.55 * d[3] * Math.sqrt(k);
      c.position.set(d[0] * r, d[1] * r, d[2] * r); c.scale.setScalar(1 + 1.5 * k); c.material.opacity = 1 - k;
      if (i % 3 === 0) c.material.color.set(k < 0.3 ? 0xffd060 : 0x504848); });
  } else nuvem.visible = false;
  // poeira
  for (let i = 0; i < NP; i++) { const b = pbase[i]; pp[i * 3] = b[0] + 0.15 * Math.sin(t * 0.3 + b[3]); pp[i * 3 + 1] = b[1] + 0.1 * Math.sin(t * 0.4 + b[3] * 2); pp[i * 3 + 2] = b[2] + 0.1 * Math.cos(t * 0.35 + b[3]); }
  pg.attributes.position.needsUpdate = true; poeira.material.opacity = 0.55 * (1 - noite);
  bloom.strength = (spec.bloom ?? (dentro ? 0.32 : 0.55)) + (e.clarao || 0) * 0.6;
  composer.render();
  return renderer.domElement.toDataURL('image/png');
};
window.pronto = true;
