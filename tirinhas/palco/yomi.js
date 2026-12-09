// Palco 3D do mito de Izanagi e Izanami (Kojiki): o salão de Yomi e a ladeira Yomotsu-hirasaka.
// Dois estilos no mesmo cenário: personagens em voxel ou sprites 2D em pixel art (HD-2D).
// window.render({cena: 'chama'|'pedra', estilo: 'voxel'|'2d', t, w, h, cam, estado}) -> dataURL PNG
// estado (cena chama): braco 0 baixo → 1 mão no laço esquerdo do cabelo → 2 erguido; chama 0..1 (acesa);
//   raios 0..1 (os oito deuses do trovão); ergue 0..1 (Izanami ergue a cabeça); medo 0/1;
//   izanagiPos, izanagiRot, respira (fase).
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true });
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.45;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.appendChild(renderer.domElement);
const camera = new THREE.PerspectiveCamera(45, 1, 0.05, 100);
const D = THREE.MathUtils.degToRad;
const lerp = (a, b, k) => a + (b - a) * k;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));

let seed = 11;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const hex = (r, g, b) => `rgb(${r | 0},${g | 0},${b | 0})`;
function tex(w, h, draw, rep = [1, 1]) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.magFilter = t.minFilter = THREE.NearestFilter;
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); t.colorSpace = THREE.SRGBColorSpace; return t;
}
const mat = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.9, flatShading: true, ...o });
function box(w, h, d, m, x, y, z, parent) {
  const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), typeof m === 'number' ? mat(m) : m);
  b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; parent.add(b); return b;
}
const grupo = (p, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); p.add(g); return g; };
function ruido(base, k) { return (g, w, h) => { for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const n = (rnd() - 0.5) * k; g.fillStyle = hex(base[0] + n, base[1] + n, base[2] + n); g.fillRect(x, y, 1, 1); } }; }

// ------------------------------------------------------------------ cenas
const cenas = {};
// --- o salão de Yomi: paredes de pedra empilhada, pilares e vigas de madeira enegrecida, raízes pendendo
//     do teto, chão de lajes, névoa baixa e cinza flutuando. Escuro total até a chama acender.
{
  const s = new THREE.Scene(); s.background = new THREE.Color(0x020203); s.fog = new THREE.FogExp2(0x050408, 0.075);
  const tLaje = tex(32, 32, (g, w, h) => {
    ruido([54, 50, 56], 16)(g, w, h); g.fillStyle = hex(22, 20, 26);
    for (let i = 0; i < 32; i += 16) { g.fillRect(0, i, 32, 1); g.fillRect((i * 5) % 32 + 3, i, 1, 16); g.fillRect((i * 5 + 19) % 32, i, 1, 16); }
  }, [7, 7]);
  const chao = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), new THREE.MeshStandardMaterial({ map: tLaje, roughness: 0.75, metalness: 0.05 }));
  chao.rotation.x = -Math.PI / 2; chao.receiveShadow = true; s.add(chao);
  const mPedra = [0x3a3540, 0x302c36, 0x433d48, 0x2a2630].map((c) => mat(c));
  function parede(x0, x1, z0, z1, alt) {          // pedras empilhadas, um pouco desalinhadas
    const n = Math.max(Math.abs(x1 - x0), Math.abs(z1 - z0));
    for (let y = 0; y < alt; y += 0.42) for (let u = 0; u < n; u += 0.55 + rnd() * 0.3) {
      const k = u / n, w = 0.5 + rnd() * 0.35, h = 0.38 + rnd() * 0.08;
      const b = box(Math.abs(x1 - x0) > 0.1 ? w : 0.5, h, Math.abs(z1 - z0) > 0.1 ? w : 0.5, mPedra[(rnd() * 4) | 0],
        lerp(x0, x1, k) + (rnd() - 0.5) * 0.08, y + h / 2, lerp(z0, z1, k) + (rnd() - 0.5) * 0.12, s);
      b.rotation.y = (rnd() - 0.5) * 0.12;
    }
  }
  parede(-4.2, 4.2, -3.7, -3.7, 3.8); parede(-4.0, -4.0, -3.6, 3.0, 3.8); parede(4.0, 4.0, -3.6, 3.0, 3.8);
  const mMad = new THREE.MeshStandardMaterial({ map: tex(8, 32, ruido([44, 32, 26], 14)), roughness: 0.85 });
  for (const [x, z] of [[-2.3, -2.6], [2.5, -2.6], [-3.3, 0.2], [3.3, 0.2]]) box(0.36, 3.8, 0.36, mMad, x, 1.9, z, s);
  box(5.6, 0.3, 0.4, mMad, 0.1, 3.65, -2.6, s); box(0.3, 0.3, 3.4, mMad, -2.8, 3.65, -1.2, s); box(0.3, 0.3, 3.4, mMad, 2.9, 3.65, -1.2, s);
  const mRaiz = mat(0x2a2018);
  for (let i = 0; i < 26; i++) {                  // raízes pendendo do teto
    const x = -3.5 + rnd() * 7, z = -3.4 + rnd() * 4.5, l = 0.4 + rnd() * 1.3;
    const r = box(0.05 + rnd() * 0.05, l, 0.05, mRaiz, x, 3.9 - l / 2, z, s); r.rotation.z = (rnd() - 0.5) * 0.3;
    if (rnd() < 0.5) box(0.04, l * 0.5, 0.04, mRaiz, x + 0.08, 3.9 - l * 0.75, z, s);
  }
  for (let i = 0; i < 16; i++) {                 // pedras soltas no chão (longe dos dois, para não tapar a cena)
    const x = -3.4 + rnd() * 6.8, z = -3.2 + rnd() * 5.5, w = 0.2 + rnd() * 0.35, h = 0.12 + rnd() * 0.1, d = 0.2 + rnd() * 0.3, ry = rnd() * 3;
    if (Math.hypot(x - 0.55, z + 0.95) < 1.9 || Math.hypot(x + 1.35, z - 1.15) < 1.4) continue;
    box(w, h, d, mPedra[i % 4], x, 0.07, z, s).rotation.y = ry;
  }
  // névoa baixa: planos com ruído suave, iluminados pela chama
  const tNevoa = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
    for (let i = 0; i < 40; i++) {
      const x = 8 + rnd() * 48, y = 20 + rnd() * 24, r = 6 + rnd() * 14, gr = g.createRadialGradient(x, y, 0, x, y, r);
      gr.addColorStop(0, 'rgba(255,255,255,0.18)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
    }
    return new THREE.CanvasTexture(c);
  })();
  const nevoas = [];
  for (let i = 0; i < 9; i++) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 1.1), new THREE.MeshStandardMaterial({ map: tNevoa, transparent: true, opacity: 0.3, depthWrite: false, color: 0x9a94a8 }));
    m.userData.base = [-3 + rnd() * 6, 0.25 + rnd() * 0.35, -3 + rnd() * 5]; m.userData.v = 0.05 + rnd() * 0.08; s.add(m); nevoas.push(m);
  }
  // cinza flutuando (cor calculada pela distância até a chama)
  const N = 160, pos = new Float32Array(N * 3), cor = new Float32Array(N * 3), base = [];
  for (let i = 0; i < N; i++) base.push([-3.5 + rnd() * 7, rnd() * 3.4, -3.3 + rnd() * 5.5, rnd() * 6.28]);
  const gPo = new THREE.BufferGeometry(); gPo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); gPo.setAttribute('color', new THREE.BufferAttribute(cor, 3));
  const po = new THREE.Points(gPo, new THREE.PointsMaterial({ size: 2, sizeAttenuation: false, vertexColors: true, transparent: true, opacity: 0.9, depthWrite: false, fog: true }));
  s.add(po);
  const hemi = new THREE.HemisphereLight(0x2a2c50, 0x060508, 0.6); s.add(hemi);
  const contra = new THREE.DirectionalLight(0x6878b8, 0.9); contra.position.set(1, 4, -6); s.add(contra);   // fio de luz fria de fundo
  // fio de luz fria que entra pela porta do salão, atrás de Izanagi (ele veio de fora)
  const porta = new THREE.SpotLight(0x7484b8, 6, 0, 0.42, 1, 1.2); porta.position.set(-3.6, 3.6, 5.8); porta.target.position.set(-1.2, 0, 0.9);
  porta.castShadow = true; porta.shadow.mapSize.set(1024, 1024); porta.shadow.bias = -0.002; s.add(porta, porta.target);
  cenas.chama = { s, chao, nevoas, po, base, hemi, contra, porta };
}
// --- a ladeira Yomotsu-hirasaka (amanhecer de um lado, escuridão de Yomi do outro), a pedra e o pessegueiro
{
  const s = new THREE.Scene(); s.background = new THREE.Color(0xd8a890); s.fog = new THREE.Fog(0xc8a098, 7, 20);
  const tTerra = tex(32, 32, ruido([92, 80, 62], 18), [8, 8]);
  const chao = new THREE.Mesh(new THREE.PlaneGeometry(20, 20), new THREE.MeshStandardMaterial({ map: tTerra, roughness: 1 }));
  chao.rotation.x = -Math.PI / 2; chao.receiveShadow = true; s.add(chao);
  const mRocha = [mat(0x5a5560), mat(0x4a4650), mat(0x6a6470)];
  for (let i = 0; i < 70; i++) {
    const x = 0.8 + rnd() * 4, y = rnd() * 4.2, z = -2.6 - rnd() * 1.5; if (Math.abs(x - 2.2) < 1.0 && y < 2.2) continue;
    const sz = 0.6 + rnd() * 1.1; const b = box(sz, sz, sz, mRocha[i % 3], x, y, z, s); b.rotation.set(rnd(), rnd(), rnd());
  }
  const escuro = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 2.4), new THREE.MeshBasicMaterial({ color: 0x020104 }));
  escuro.position.set(2.2, 1.1, -2.9); s.add(escuro);
  const pedra = new THREE.Mesh(new THREE.IcosahedronGeometry(1.25, 1), mat(0x6e6874)); pedra.scale.set(1, 0.95, 0.8);
  pedra.castShadow = pedra.receiveShadow = true; s.add(pedra);
  const arv = grupo(s, -2.4, 0, -1.4);
  box(0.25, 1.6, 0.25, mat(0x5a3a26), 0, 0.8, 0, arv);
  for (let i = 0; i < 14; i++) box(0.5 + rnd() * 0.3, 0.4, 0.5 + rnd() * 0.3, mat(i % 2 ? 0x5a8a4a : 0x4a7a3e), -0.6 + rnd() * 1.2, 1.6 + rnd() * 0.8, -0.5 + rnd(), arv);
  for (let i = 0; i < 6; i++) box(0.14, 0.14, 0.14, mat(0xf0a080, { emissive: 0x301008 }), -0.55 + rnd() * 1.1, 1.45 + rnd() * 0.7, 0.05 + rnd() * 0.4, arv);
  const sol = new THREE.DirectionalLight(0xffc890, 2.6); sol.position.set(-6, 5, 4); sol.target.position.set(1, 0, -2);
  sol.castShadow = true; sol.shadow.mapSize.set(1024, 1024); Object.assign(sol.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6 });
  s.add(sol, sol.target, new THREE.HemisphereLight(0x9ab0e0, 0x3a3028, 0.7));
  cenas.pedra = { s, chao, pedra, escuro };
}

// ------------------------------------------------------------------ personagens: voxel
const C = { pele: 0xecc8a4, cab: 0x1a161c, branco: 0xece8dc, brancoS: 0xc4beb2, hakama: 0xd6d0c4, verm: 0x962c28, verde: 0x3caa6e, ferro: 0x969ca4 };
function izanagiVoxel() {
  const root = new THREE.Group();
  const quadril = grupo(root, 0, 0.82, 0);
  for (const sx of [-1, 1]) {           // hakama larga, amarrada abaixo do joelho
    const p = grupo(quadril, sx * 0.13, 0, 0);
    box(0.25, 0.5, 0.28, C.hakama, 0, -0.22, 0, p); box(0.21, 0.04, 0.23, C.verm, 0, -0.5, 0, p);
    box(0.13, 0.2, 0.14, C.brancoS, 0, -0.62, 0, p); box(0.15, 0.07, 0.24, 0x101010, 0, -0.75, 0.04, p);
  }
  const tronco = grupo(quadril, 0, 0, 0);
  box(0.5, 0.56, 0.3, C.branco, 0, 0.3, 0, tronco); box(0.52, 0.07, 0.32, C.verm, 0, 0.08, 0, tronco);
  box(0.06, 0.16, 0.02, C.verm, -0.08, -0.03, 0.16, tronco);
  box(0.03, 0.3, 0.02, 0xb0aaa0, 0.03, 0.38, 0.155, tronco);                       // gola cruzada
  for (let i = 0; i < 7; i++) box(0.035, 0.045, 0.02, C.verde, -0.12 + i * 0.04, 0.5 - (i === 0 || i === 6 ? 0.02 : 0), 0.16, tronco);
  const esp = box(0.04, 0.04, 0.8, mat(C.ferro, { metalness: 0.6, roughness: 0.35 }), 0.3, 0.05, 0.05, tronco); esp.rotation.x = D(-70);
  const braco = [], mao = [];
  for (const sx of [-1, 1]) {
    const o = grupo(tronco, sx * 0.33, 0.52, 0);
    box(0.2, 0.5, 0.22, C.branco, 0, -0.22, 0, o); box(0.25, 0.12, 0.27, C.brancoS, 0, -0.44, 0, o);   // manga larga
    mao.push(box(0.1, 0.1, 0.1, C.pele, 0, -0.53, 0, o)); braco.push(o);
  }
  const pente = box(0.02, 0.09, 0.02, mat(0x96643a), 0, -0.6, 0.02, braco[1]);      // dente do pente na mão esquerda
  const cabeca = grupo(tronco, 0, 0.82, 0);
  box(0.36, 0.38, 0.34, C.pele, 0, 0, 0, cabeca); box(0.4, 0.12, 0.38, C.cab, 0, 0.2, 0, cabeca); box(0.4, 0.3, 0.08, C.cab, 0, 0.08, -0.17, cabeca);
  box(0.04, 0.06, 0.38, C.cab, 0, 0.27, 0, cabeca);
  for (const sx of [-1, 1]) {           // mizura: laço de cabelo e cordão branco
    box(0.08, 0.22, 0.13, C.cab, sx * 0.22, -0.12, 0, cabeca);
    box(0.09, 0.035, 0.14, 0xdcd6c8, sx * 0.22, -0.03, 0, cabeca);
  }
  const pentePeca = box(0.1, 0.03, 0.06, mat(0x96643a), 0.22, 0.04, 0.06, cabeca);    // o pente preso no laço esquerdo
  const olhos = [], sob = [];
  for (const sx of [-1, 1]) {
    olhos.push(box(0.06, 0.05, 0.02, 0xf4f0e8, sx * 0.08, 0.02, 0.172, cabeca));
    box(0.03, 0.04, 0.02, 0x101010, sx * 0.08, 0.015, 0.176, cabeca);
    sob.push(box(0.09, 0.025, 0.02, C.cab, sx * 0.08, 0.075, 0.175, cabeca));
  }
  const boca = box(0.09, 0.025, 0.02, 0x8a4a46, 0, -0.1, 0.175, cabeca);
  return Object.assign(root, { quadril, tronco, braco, mao, cabeca, olhos, sob, boca, pente, pentePeca });
}
function izanamiVoxel() {
  const root = new THREE.Group();
  const roupa = mat(0x6a6274), roupaE = mat(0x4a4452), pele = mat(0xa4ae9a), cab = mat(0x120e14), cabL = mat(0x241e28);
  box(0.9, 0.28, 0.75, roupa, 0, 0.14, 0, root);                      // pernas dobradas sob a roupa
  for (let i = 0; i < 9; i++) box(0.1 + rnd() * 0.1, 0.06, 0.1, roupaE, -0.42 + i * 0.1, 0.03, 0.36 + rnd() * 0.05, root);   // barra rasgada
  for (let i = 0; i < 10; i++) box(0.2 + rnd() * 0.3, 0.025, 0.2 + rnd() * 0.3, cab, (rnd() - 0.5) * 1.2, 0.012, -0.35 + rnd() * 0.5, root);   // cabelo espalhado no chão
  const tr = grupo(root, 0, 0.28, -0.12); tr.rotation.x = D(28);
  box(0.52, 0.56, 0.34, roupa, 0, 0.27, 0, tr);
  for (let i = 0; i < 7; i++) box(0.06, 0.05, 0.01, 0x2a2430, -0.2 + rnd() * 0.4, 0.05 + rnd() * 0.45, 0.175, tr);   // rasgos
  box(0.13, 0.07, 0.15, pele, -0.24, 0.035, 0.34, root); box(0.13, 0.07, 0.15, pele, 0.22, 0.035, 0.32, root);    // mãos
  const cabeca = grupo(tr, 0, 0.66, 0.04);
  box(0.34, 0.36, 0.32, pele, 0, 0, 0, cabeca);
  box(0.4, 0.42, 0.4, cab, 0, 0.04, -0.02, cabeca);                    // cabelo cobre a cabeça e o rosto
  for (let i = 0; i < 8; i++) {
    if (i === 4) continue;                                             // uma fresta entre os fios
    box(0.05, 0.55 + rnd() * 0.35, 0.05, i % 2 ? cab : cabL, -0.19 + i * 0.054, -0.36, 0.19 + rnd() * 0.03, cabeca);
  }
  for (const sx of [-1, 1]) box(0.12, 0.8, 0.32, cab, sx * 0.22, -0.42, 0, cabeca);
  const olho = box(0.04, 0.025, 0.01, mat(0xdde4d0, { emissive: 0x2a3028 }), 0.03, -0.02, 0.165, cabeca);
  return Object.assign(root, { tr, cabeca, olho });
}
// ------------------------------------------------------------------ personagens: sprites 2D (billboard que recebe luz)
const carregador = new THREE.TextureLoader();
const PX = 1.9 / 72;                    // metros por pixel de sprite (Izanagi tem 72 px = 1,9 m)
function sprite(arquivo, wpx, hpx) {
  const t = carregador.load('/tirinhas/sprites/' + arquivo); t.magFilter = t.minFilter = THREE.NearestFilter; t.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(wpx * PX, hpx * PX),
    new THREE.MeshStandardMaterial({ map: t, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 1 }));
  m.geometry.translate(0, hpx * PX / 2, 0); m.castShadow = true;
  m.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: t, alphaTest: 0.5 });
  m.userData.px = [wpx, hpx];
  return m;
}
function folha(lista, wpx, hpx) {      // várias poses no mesmo lugar; só uma fica visível
  const g = new THREE.Group(); g.poses = {};
  for (const n of lista) { const m = sprite(n + '.png', wpx, hpx); m.visible = false; g.add(m); g.poses[n] = m; }
  g.mostra = (n) => { for (const k in g.poses) g.poses[k].visible = k === n; return g.poses[n]; };
  return g;
}
const P = {
  voxel: { izanagi: izanagiVoxel(), izanami: izanamiVoxel() },
  '2d': {
    izanagi: folha(['izanagi_costas_baixo', 'izanagi_costas_pente', 'izanagi_costas_ergue', 'izanagi_frente_ergue', 'izanagi_frente_medo'], 40, 72),
    izanami: folha(['izanami_a', 'izanami_b'], 44, 52),
  },
};
function pixelMundo(m, u, v) {          // ponto de um pixel do sprite no mundo (para pôr a chama na mão)
  const [w, h] = m.userData.px; m.updateMatrixWorld(true);
  return new THREE.Vector3((u + 0.5 - w / 2) * PX, (h - v) * PX, 0.01).applyMatrix4(m.matrixWorld);
}

// ------------------------------------------------------------------ chama do dente do pente e os deuses do trovão
const chama = new THREE.Group();
const fogo = new THREE.Group(); chama.add(fogo);
const fogoNucleo = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.08, 0.05), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.0, 0.85, 0.5).multiplyScalar(2.4) }));
const fogoBorda = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.12, 0.08), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.0, 0.45, 0.12).multiplyScalar(1.4), transparent: true, opacity: 0.7 }));
fogoNucleo.position.y = 0.04; fogoBorda.position.y = 0.055; fogo.add(fogoBorda, fogoNucleo);
const faiscas = []; for (let i = 0; i < 6; i++) { const f = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.018, 0.018), new THREE.MeshBasicMaterial({ color: new THREE.Color(1, 0.6, 0.2).multiplyScalar(3) })); chama.add(f); faiscas.push(f); }
const luzChama = new THREE.PointLight(0xff9a48, 0, 0, 1.25); luzChama.position.y = 0.06; luzChama.castShadow = true;
luzChama.shadow.mapSize.set(1024, 1024); luzChama.shadow.bias = -0.004; luzChama.shadow.radius = 3; chama.add(luzChama);

const raios = new THREE.Group(); const mRaio = new THREE.LineBasicMaterial({ color: new THREE.Color(0.62, 0.78, 1.0).multiplyScalar(2.2) });
const luzRaio = new THREE.PointLight(0x8aa8ff, 0, 0, 2); luzRaio.position.set(0, 0.6, 0.5); raios.add(luzRaio);
// Kojiki: oito deuses do trovão (cabeça, peito, ventre, baixo-ventre, mãos e pés). Pontos sobre o corpo sentado.
const PONTOS_TROVAO = [[0, 1.05, 0.2], [0, 0.72, 0.18], [0, 0.45, 0.3], [0, 0.22, 0.4], [-0.26, 0.08, 0.42], [0.24, 0.08, 0.4], [-0.4, 0.12, 0.2], [0.42, 0.12, 0.2]];
function atualizaRaios(t, k) {
  while (raios.children.length > 1) raios.remove(raios.children[1]);
  if (k <= 0) { luzRaio.intensity = 0; return; }
  let s2 = Math.floor(t * 14) * 97 + 5; const r2 = () => ((s2 = (s2 * 16807) % 2147483647) / 2147483647);
  for (const [x, y, z] of PONTOS_TROVAO) {
    if (r2() > k * 0.85) continue;
    for (let n = 0; n < 1; n++) {
      const pts = []; let p = new THREE.Vector3(x, y, z);
      for (let q = 0; q < 4; q++) { pts.push(p.clone()); p = p.add(new THREE.Vector3((r2() - 0.5) * 0.09, (r2() - 0.3) * 0.08, (r2() - 0.5) * 0.05)); }
      raios.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), mRaio));
    }
  }
  luzRaio.intensity = k * (0.2 + r2() * 0.45);
}

// ------------------------------------------------------------------ pós-processamento por cena
const compos = {};
for (const k in cenas) {
  const c = new EffectComposer(renderer); c.addPass(new RenderPass(cenas[k].s, camera));
  const b = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.7, 0.55, 0.75); c.addPass(b); c.addPass(new OutputPass());
  compos[k] = { c, b };
}

function viraParaCamera(g) {            // sprites 2D giram só no eixo vertical para encarar a câmera
  const p = new THREE.Vector3(); g.getWorldPosition(p);
  g.rotation.y = Math.atan2(camera.position.x - p.x, camera.position.z - p.z);
}
function deFrente(pos, rotY) {          // a câmera está na frente do personagem?
  const f = new THREE.Vector3(Math.sin(rotY), 0, Math.cos(rotY));
  return f.dot(new THREE.Vector3(camera.position.x - pos[0], 0, camera.position.z - pos[2])) > 0;
}
const IZANAGI = [-1.35, 0, 1.15], IZANAMI = [0.55, 0, -0.95];
const rumo = (a, b) => Math.atan2(b[0] - a[0], b[2] - a[2]);

window.render = async function (spec) {
  const e = spec.estado || {}, t = spec.t || 0, estilo = spec.estilo || 'voxel', nome = spec.cena || 'chama';
  const cena = cenas[nome]; const s = cena.s;
  renderer.setSize(spec.w, spec.h, false); compos[nome].c.setSize(spec.w, spec.h);
  camera.aspect = spec.w / spec.h; camera.fov = spec.cam?.fov || 45;
  camera.position.set(...spec.cam.pos); camera.lookAt(new THREE.Vector3(...spec.cam.alvo)); camera.updateProjectionMatrix();
  for (const est of ['voxel', '2d']) for (const k in P[est]) { const g = P[est][k]; if (g.parent) g.parent.remove(g); }
  if (chama.parent) chama.parent.remove(chama); if (raios.parent) raios.parent.remove(raios);
  const pp = P[estilo];
  if (nome === 'chama') {
    const posG = e.izanagiPos || IZANAGI, rotG = e.izanagiRot ?? rumo(posG, IZANAMI) * 180 / Math.PI;
    const resp = Math.sin((e.respira ?? t) * 2.4);
    const zg = pp.izanagi; s.add(zg); zg.position.set(...posG); zg.rotation.y = D(rotG);
    const zm = pp.izanami; s.add(zm); zm.position.set(...IZANAMI); zm.rotation.y = rumo(IZANAMI, posG);
    const b = e.braco ?? 0, ergue = e.ergue ?? 0, medo = e.medo ?? 0;
    const mao = new THREE.Vector3();
    if (estilo === 'voxel') {
      // braço esquerdo: baixo (8°) → mão no laço de cabelo (-163°) → ao lado do rosto, como tocha (-212°)
      const az = b <= 1 ? lerp(8, -163, b) : lerp(-163, -190, b - 1);
      zg.braco[1].rotation.set(D(b <= 1 ? lerp(0, 10, b) : lerp(10, 45, b - 1)), 0, D(az));
      zg.braco[0].rotation.set(D(medo ? -25 : -6), 0, D(medo ? -25 : -6));
      zg.pente.visible = b > 0.9; zg.pentePeca.visible = b < 0.9;
      zg.tronco.position.y = 0.006 * resp; zg.tronco.rotation.x = D(medo ? -9 : 0);
      zg.cabeca.rotation.set(D(medo ? -6 : 3), 0, 0);
      for (const o of zg.olhos) o.scale.set(1, medo ? 1.8 : 1, 1);
      for (const o of zg.sob) o.position.y = medo ? 0.1 : 0.075;
      zg.boca.scale.set(medo ? 0.8 : 1, medo ? 3 : 1, 1);
      zg.updateMatrixWorld(true); zg.mao[1].getWorldPosition(mao); mao.y += 0.09;
      zm.tr.rotation.x = D(lerp(28, 10, ergue)); zm.cabeca.rotation.x = D(lerp(28, 2, ergue)); zm.olho.visible = ergue > 0.5;
      zm.tr.position.y = 0.28 + 0.004 * Math.sin(t * 1.3);
    } else {
      const frente = deFrente(posG, D(rotG));
      const pose = frente ? (medo ? 'izanagi_frente_medo' : 'izanagi_frente_ergue')
        : b < 0.5 ? 'izanagi_costas_baixo' : b < 1.5 ? 'izanagi_costas_pente' : 'izanagi_costas_ergue';
      const m = zg.mostra(pose); viraParaCamera(zg);
      m.scale.y = 1 + 0.008 * resp;
      mao.copy(pixelMundo(m, frente ? 35 : 5, 12)); mao.y += 0.02;
      // a chama fica um pouco à frente do corpo (para onde ele olha), como no voxel
      mao.add(new THREE.Vector3(Math.sin(D(rotG)), 0, Math.cos(D(rotG))).multiplyScalar(0.12));
      zm.mostra(ergue > 0.5 ? 'izanami_b' : 'izanami_a'); viraParaCamera(zm);
    }
    // a chama do dente do pente
    const k = e.chama ?? 0;
    if (k > 0) {
      s.add(chama); chama.position.copy(mao);
      const fl = 1 + 0.16 * Math.sin(t * 23) * Math.sin(t * 7.3) + 0.08 * Math.sin(t * 41 + 1);
      luzChama.intensity = 8 * k * fl * (e.forca ?? 1);
      fogo.scale.set(k * (0.9 + 0.2 * Math.sin(t * 29)), k * fl * (1 + 0.25 * Math.sin(t * 17)), k * (0.9 + 0.2 * Math.cos(t * 31)));
      faiscas.forEach((f, i) => { const ph = (t * 1.3 + i / 6) % 1; f.position.set(0.04 * Math.sin(i * 7 + t * 3), 0.1 + ph * 0.35, 0.04 * Math.cos(i * 5 + t * 2)); f.visible = k > 0.6; f.scale.setScalar(1 - ph); });
    } else luzChama.intensity = 0;
    // os deuses do trovão
    s.add(raios); raios.position.set(...IZANAMI); raios.rotation.y = zm.rotation.y; atualizaRaios(t, e.raios ?? 0);
    // névoa e cinza
    for (const n of cena.nevoas) { const [x, y, z] = n.userData.base; n.position.set(x + Math.sin(t * n.userData.v * 6 + x) * 0.4, y, z); n.lookAt(camera.position.x, y, camera.position.z); }
    const a = cena.po.geometry.attributes.position.array, c = cena.po.geometry.attributes.color.array;
    for (let i = 0; i < cena.base.length; i++) {
      const [x, y, z, ph] = cena.base[i];
      const px = x + 0.15 * Math.sin(t * 0.7 + ph), py = (y + t * 0.06) % 3.4, pz = z + 0.15 * Math.cos(t * 0.5 + ph);
      a[i * 3] = px; a[i * 3 + 1] = py; a[i * 3 + 2] = pz;
      const d = Math.hypot(px - mao.x, py - mao.y, pz - mao.z), luz = k > 0 ? clamp(1.6 / (d * d + 0.3)) * k : 0;
      c[i * 3] = 0.05 + luz * 1.0; c[i * 3 + 1] = 0.05 + luz * 0.6; c[i * 3 + 2] = 0.07 + luz * 0.3;
    }
    cena.po.geometry.attributes.position.needsUpdate = cena.po.geometry.attributes.color.needsUpdate = true;
    cena.hemi.intensity = 0.45 - 0.2 * k; cena.contra.intensity = 0.7 - 0.3 * k; cena.porta.intensity = 6 - 2.5 * k;
    compos[nome].b.strength = 0.35 + 0.12 * k;
  } else {
    const zg = pp.izanagi; s.add(zg); zg.position.set(...(e.izanagiPos || [0.85, 0, -1.15])); zg.rotation.y = D(e.izanagiRot ?? 125);
    if (estilo === 'voxel') { for (const b2 of zg.braco) b2.rotation.set(D(-80), 0, 0); zg.tronco.rotation.x = D(12); zg.cabeca.rotation.y = D(-20); }
    else { zg.mostra('izanagi_costas_baixo'); viraParaCamera(zg); }
    cena.pedra.position.set(...(e.pedraPos || [2.2, 1.15, -2.3]));
  }
  compos[nome].c.render();
  return renderer.domElement.toDataURL('image/png');
};
// espera as texturas dos sprites
const todas = () => Object.values(P['2d']).flatMap((g) => Object.values(g.poses));
await new Promise((ok) => { const tm = setInterval(() => { if (todas().every((m) => m.material.map.image && m.material.map.image.complete)) { clearInterval(tm); ok(); } }, 50); });
window.pronto = true;
