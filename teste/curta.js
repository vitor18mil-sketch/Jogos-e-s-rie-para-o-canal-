// Ecos do Além — CURTA VERTICAL (TikTok / Shorts): A Vigília (Ep. 1, Corpo-Seco)
//
// Roteiro do curta em episodios/01-corpo-seco-curta.md
//
// Alvos medidos em direcao-de-arte.md:
//   - menos de 5 % da tela acima de brilho 70
//   - base #0a0c08, lampião #e8a855 de alcance CURTO, luar #2a3a4a só em contorno
//   - personagem ocupando ~1/8 da altura do quadro
//   - câmera em 3/4 de cima (não isométrica)
//
// Referência de intenção: Enigma do Medo. Nada copiado — formas, paleta,
// cenário e personagem são próprios.

import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

const L = 540, A = 960;              // 9:16 (o vídeo final sai em 1080x1920)
const DUR = 76;                      // segundos
const FPS = 24;

const canvas = document.querySelector('#c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false });
renderer.setPixelRatio(1);
renderer.setSize(L, A);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;

const cena = new THREE.Scene();
cena.background = new THREE.Color('#070b0b');
// Névoa densa: o que está longe SOME. É o que faz a luz "não alcançar".
cena.fog = new THREE.FogExp2('#0a1413', 0.020);

// Câmera em 3/4 de cima: inclinada, vendo o chão e a frente do personagem.
const cam = new THREE.PerspectiveCamera(58, L / A, 0.1, 140);
cam.position.set(0, 5.6, 8.2);
cam.lookAt(0.05, 1.25, 0.1);

// ---------------------------------------------------------------- luz
// Quase nenhuma luz ambiente. O escuro é o estado normal.
cena.add(new THREE.HemisphereLight('#2a4a47', '#0c1412', 0.46));

// Luar: fraco, azul, só para desenhar contornos.
const luar = new THREE.DirectionalLight('#3d587a', 1.5);
luar.position.set(-8, 12, -6);
luar.castShadow = true;
luar.shadow.mapSize.set(1024, 1024);
luar.shadow.camera.left = -14; luar.shadow.camera.right = 14;
luar.shadow.camera.top = 14; luar.shadow.camera.bottom = -14;
luar.shadow.bias = -0.0015;
cena.add(luar);

// Lampião: a única luz de verdade. Alcance curto — regra do guia.
// O lampião é o que está DESENHADO no sprite (mão direita do coveiro); a luz
// sai exatamente de lá: 91 % da largura e 63 % da altura do PNG.
const lampiao = new THREE.PointLight('#e8a855', 9.0, 9.0, 1.7);
lampiao.position.set(-0.65, 0.70, 1.56);
lampiao.castShadow = true;
lampiao.shadow.mapSize.set(512, 512);
lampiao.shadow.bias = -0.004;
cena.add(lampiao);

// Brilho da chama por cima do vidro pintado: é o que o bloom faz sangrar.
const chama = new THREE.Mesh(
  new THREE.SphereGeometry(0.03, 8, 8),
  new THREE.MeshBasicMaterial({ color: '#ffd08a' }),
);

cena.add(chama);

// Halo quente e fraco em volta do vidro (aditivo, não ilumina nada).
const haloCv = document.createElement('canvas');
haloCv.width = haloCv.height = 64;
{
  const g = haloCv.getContext('2d');
  const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, 'rgba(255,190,110,0.55)');
  grad.addColorStop(0.35, 'rgba(232,140,60,0.18)');
  grad.addColorStop(1, 'rgba(232,140,60,0)');
  g.fillStyle = grad; g.fillRect(0, 0, 64, 64);
}
const vidro = new THREE.Mesh(
  new THREE.PlaneGeometry(0.42, 0.42),
  new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(haloCv), transparent: true,
    blending: THREE.AdditiveBlending, depthWrite: false }),
);

cena.add(vidro);

// Um rasgo de luar sobre a cova. Frio, fraco, de cima: desenha a terra e a
// cruz no escuro antes de o lampião chegar.
const rasgo = new THREE.SpotLight('#6d8fb5', 42, 16, 0.27, 0.9, 1.0);
rasgo.position.set(1.4, 8.5, -1.2);
rasgo.target.position.set(1.2, 0, 0.1);
rasgo.castShadow = true;
rasgo.shadow.mapSize.set(512, 512);
cena.add(rasgo, rasgo.target);

// ---------------------------------------------------------------- chão
const chao = new THREE.Mesh(
  new THREE.PlaneGeometry(90, 90, 64, 64),
  new THREE.MeshStandardMaterial({ color: '#2a2418', roughness: 1, metalness: 0 }),
);
{
  const pc = chao.geometry.attributes.position.array;
  for (let i = 0; i < pc.length; i += 3) {
    const x = pc[i], y = pc[i + 1];
    pc[i + 2] = Math.sin(x * 0.28) * Math.cos(y * 0.21) * 0.14
              + Math.sin(x * 0.07 + y * 0.09) * 0.4;
  }
  chao.geometry.computeVertexNormals();
}
chao.rotation.x = -Math.PI / 2;
chao.receiveShadow = true;
cena.add(chao);

// ---------------------------------------------------------------- lápides
const rnd = (() => { let s = 20261207; return () => (s = s * 1664525 + 1013904223 >>> 0) / 4294967296; })();

const matPedra = new THREE.MeshStandardMaterial({ color: '#5a5a52', roughness: 0.9 });
const lapides = new THREE.Group();
for (let i = 0; i < 40; i++) {
  const lg = 0.52 + rnd() * 0.3, alt = 0.85 + rnd() * 0.9;
  const p = new THREE.Mesh(new THREE.BoxGeometry(lg, alt, 0.16), matPedra);
  // espalhadas, mas nunca em cima da cova central
  let x, z;
  do { x = (rnd() - 0.5) * 13; z = 0.5 - rnd() * 12; } while ((x > -2.4 && x < 3.4 && z > -2.6) || (x < -0.2 && z > 0.0));
  p.position.set(x, alt / 2, z);
  p.rotation.z = (rnd() - 0.5) * 0.16;   // tortas: nada alinhado
  p.rotation.y = (rnd() - 0.5) * 0.5;
  p.castShadow = true; p.receiveShadow = true;
  lapides.add(p);
}
cena.add(lapides);

// ---------------------------------------------------------------- a cova
const covaG = new THREE.Group();
const terra = new THREE.Mesh(
  new THREE.BoxGeometry(2.7, 0.1, 1.15, 30, 1, 14),
  new THREE.MeshStandardMaterial({ color: '#3b2e1d', roughness: 1 }),
);
terra.position.set(0.7, 0.05, 0.2);
terra.castShadow = true; terra.receiveShadow = true;
covaG.add(terra);
// guarda as alturas originais dos vértices para o tremor
{
  const pt = terra.geometry.attributes.position.array;
  for (let i = 0; i < pt.length; i += 3) {
    if (pt[i + 1] > 0) {   // só a face de cima
      const u = pt[i] / 1.35, v = pt[i + 2] / 0.575;
      pt[i + 1] += Math.cos(u * 1.3) * Math.cos(v * 1.45) * 0.26
        + Math.sin(u * 9.0 + v * 4.0) * 0.025 + Math.sin(u * 17.0 - v * 11.0) * 0.015;
    }
  }
  terra.geometry.computeVertexNormals();
}
const posOrig = terra.geometry.attributes.position.array.slice();

const cruz = new THREE.Group();
const matMad = new THREE.MeshStandardMaterial({ color: '#2e2418', roughness: 1 });
const cv = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.95, 0.075), matMad);
cv.position.y = 0.47;
const ch = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.07, 0.07), matMad);
ch.position.y = 0.70;
cruz.add(cv, ch);
cruz.position.set(2.25, 0.06, -0.15);
cruz.rotation.z = 0.05;
cv.castShadow = ch.castShadow = true;
covaG.add(cruz);
cena.add(covaG);

// ---------------------------------------------------------------- mata ao fundo
// Sem isto o topo do quadro é só chão distante sumindo na névoa: parece vazio.
const matoFundo = new THREE.Group();
const matArv = new THREE.MeshStandardMaterial({ color: '#16211a', roughness: 1 });
for (let i = 0; i < 90; i++) {
  const alt = 2.4 + rnd() * 4.0;
  const t = new THREE.Mesh(new THREE.ConeGeometry(0.75 + rnd() * 0.9, alt, 5), matArv);
  const ang = (rnd() - 0.5) * 2.4 - Math.PI / 2;
  const raio = 15 + rnd() * 20;
  t.position.set(Math.cos(ang) * raio, alt / 2 - 0.3, Math.sin(ang) * raio - 2);
  t.rotation.y = rnd() * Math.PI;
  t.castShadow = true;
  matoFundo.add(t);
}
// muro baixo de pedra atrás das sepulturas
const muro = new THREE.Mesh(
  new THREE.BoxGeometry(26, 1.15, 0.35),
  new THREE.MeshStandardMaterial({ color: '#45443c', roughness: 1 }),
);
muro.position.set(0, 0.57, -13);
muro.castShadow = true; muro.receiveShadow = true;
matoFundo.add(muro);
cena.add(matoFundo);

// ---------------------------------------------------------------- mato alto
// InstancedMesh: muitas folhas por pouco custo. O vento as move por vértice.
const NG = 30000;
const folha = new THREE.PlaneGeometry(0.055, 0.82, 1, 6);
folha.translate(0, 0.41, 0);
const matoMat = new THREE.MeshStandardMaterial({
  color: '#24311f', roughness: 1, side: THREE.DoubleSide,
  transparent: true, alphaTest: 0.5,
});
// vento no vertex shader: quanto mais alto o vértice, mais ele balança
matoMat.onBeforeCompile = (sh) => {
  sh.uniforms.uT = { value: 0 };
  matoMat.userData.sh = sh;
  sh.vertexShader = sh.vertexShader
    .replace('#include <common>', `#include <common>
      uniform float uT;`)
    .replace('#include <begin_vertex>', `#include <begin_vertex>
      float alt = max(position.y, 0.0) / 0.82;
      transformed.x *= (1.0 - alt * 0.85);   // afina na ponta: vira capim, nao tabua
      vec4 wp = instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);
      float fase = wp.x * 0.7 + wp.z * 0.5;
      float sopro = sin(uT * 1.15 + fase) * 0.55 + sin(uT * 2.7 + fase * 1.9) * 0.2;
      transformed.x += sopro * alt * alt * 0.17;
      transformed.z += sopro * alt * alt * 0.07;`);
};
const mato = new THREE.InstancedMesh(folha, matoMat, NG);
mato.receiveShadow = true;
const d = new THREE.Object3D();
for (let i = 0; i < NG; i++) {
  let x, z;
  // só o caminho imediato do coveiro e o topo da cova ficam limpos
do { x = (rnd() - 0.5) * 60; z = 9 - rnd() * 56; }
  while ((x < -0.5 && x > -7 && z > 1.15 && z < 1.85) ||        // caminho
         (Math.abs(x + 1.05) < 0.6 && z > 1.0 && z < 2.6) ||     // onde ele para
         (Math.abs(x - 0.7) < 1.7 && z > -0.7 && z < 1.0) ||    // a cova
         z > 3.4);                                          // nada colado na câmera
  d.position.set(x, 0, z);
  d.rotation.y = rnd() * Math.PI;
  d.scale.setScalar((0.55 + rnd() * 0.6) * (1.0 + Math.max(0, (-d.position.z - 4) / 10)));
  d.updateMatrix();
  mato.setMatrixAt(i, d.matrix);
}
cena.add(mato);

// arbustos: massas escuras que quebram a leitura do chão
const arbusto = new THREE.InstancedMesh(
  new THREE.IcosahedronGeometry(0.55, 0),
  new THREE.MeshStandardMaterial({ color: '#1b2718', roughness: 1, flatShading: true }),
  900,
);
arbusto.castShadow = true; arbusto.receiveShadow = true;
for (let i = 0; i < 900; i++) {
  let x, z;
  do { x = (rnd() - 0.5) * 56; z = 8 - rnd() * 52; }
  while ((x > -2.0 && x < 3.6 && z > -2.2 && z < 3.2) ||
         (x < -0.5 && z > 0.2 && z < 2.8) || z > 5.5);   // nada cobre a cova nem o caminho
  d.position.set(x, 0.12 + rnd() * 0.2, z);
  d.rotation.set(rnd() * 3, rnd() * 3, rnd() * 3);
  const longe = Math.max(0, (-z - 6) / 34);
  const e = 1 + longe * 3.2;
  d.scale.set((0.6 + rnd() * 1.1) * e, (0.45 + rnd() * 0.6) * e, (0.6 + rnd() * 1.1) * e);
  d.updateMatrix();
  arbusto.setMatrixAt(i, d.matrix);
}
cena.add(arbusto);

// ---------------------------------------------------------------- vaga-lumes
const NV = 90;
const vPos = new Float32Array(NV * 3);
const vFase = new Float32Array(NV);
for (let i = 0; i < NV; i++) {
  vPos[i * 3] = (rnd() - 0.5) * 24;
  vPos[i * 3 + 1] = 0.25 + rnd() * 2.1;
  vPos[i * 3 + 2] = 4 - rnd() * 22;
  vFase[i] = rnd() * Math.PI * 2;
}
const vGeo = new THREE.BufferGeometry();
vGeo.setAttribute('position', new THREE.BufferAttribute(vPos, 3));
const vMat = new THREE.PointsMaterial({
  color: '#a8a858', size: 0.055, transparent: true, opacity: 0.85,
  blending: THREE.AdditiveBlending, depthWrite: false,
});
const vagalumes = new THREE.Points(vGeo, vMat);
cena.add(vagalumes);

const vPos0 = vPos.slice();

// ---------------------------------------------------------------- personagens
// Sprites desenhados fora daqui (Gemini) e recortados por
// ferramentas/recortar_folha.py. Cada linha da folha vira uma animação com
// quadros do mesmo tamanho, pés na borda de baixo.
const PX = 0.0367;                    // 1 pixel do sprite = 0,0367 unidade
const carregador = new THREE.TextureLoader();
function tex(url) {
  return new Promise((ok, erro) => carregador.load(url, (t) => {
    t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter;
    t.colorSpace = THREE.SRGBColorSpace; ok(t);
  }, undefined, erro));
}
// Do mesmo PNG, uma segunda textura só com a chama pintada (laranja forte na
// metade de baixo). Ela é somada por cima, sem escurecer: o vidro pintado
// acende e o bloom o faz sangrar — sempre no lugar certo, quadro a quadro.
function soChama(t) {
  const im = t.image, cv = document.createElement('canvas');
  cv.width = im.width; cv.height = im.height;
  const g = cv.getContext('2d'); g.drawImage(im, 0, 0);
  const d = g.getImageData(0, 0, cv.width, cv.height), px = d.data, W = cv.width;
  const laranja = (i) => px[i + 3] > 0 && Math.floor(i / 4 / W) > cv.height * 0.35 &&
    px[i] > 150 && px[i + 1] > 60 && px[i + 2] < 120 && px[i] > px[i + 1] * 1.25;
  // o núcleo da chama é o pixel laranja mais claro; só fica o que está colado nele
  let melhor = -1, nucleo = 0;
  for (let i = 0; i < px.length; i += 4) {
    if (laranja(i) && px[i] + px[i + 1] > melhor) { melhor = px[i] + px[i + 1]; nucleo = i / 4; }
  }
  const nx = nucleo % W, ny = Math.floor(nucleo / W);
  for (let i = 0; i < px.length; i += 4) {
    const x = (i / 4) % W, y = Math.floor(i / 4 / W);
    if (!laranja(i) || Math.hypot(x - nx, y - ny) > 4.5) px[i + 3] = 0;
  }
  g.putImageData(d, 0, 0);
  const c = new THREE.CanvasTexture(cv);
  c.magFilter = c.minFilter = THREE.NearestFilter; c.colorSpace = THREE.SRGBColorSpace;
  // onde a luz nasce: centro do pixel, em fração (x da esquerda, y a partir dos pés)
  c.userData.lamp = [(nx + 0.5) / W, 1 - (ny + 0.5) / cv.height];
  return c;
}
async function anim(pasta, nome, n, comChama = false) {
  const q = await Promise.all(Array.from({ length: n }, (_, i) =>
    tex(`../personagens/${pasta}/${nome}_${String(i + 1).padStart(2, '0')}.png`)));
  return { q, brilho: comChama ? q.map(soChama) : null,
           w: q[0].image.width * PX, h: q[0].image.height * PX };
}
const [cvParado, cvAndando, cvAssustado, csLevantando] = await Promise.all([
  anim('coveiro', 'parado', 3, true), anim('coveiro', 'andando', 5, true),
  anim('coveiro', 'assustado', 3, true), anim('corpo-seco', 'levantando', 6),
]);

function boneco(cor) {
  const g = new THREE.PlaneGeometry(1, 1); g.translate(0, 0.5, 0);   // pés em y = 0
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({
    transparent: true, alphaTest: 0.5, color: cor }));
  cena.add(m);
  return m;
}
function mostra(m, a, i, virado = 1) {
  m.material.map = a.q[i]; m.material.needsUpdate = true;
  m.scale.set(a.w * virado, a.h, 1);
}

// Sombra pintada no chão (o sprite não recebe luz)
const sombraCv = document.createElement('canvas');
sombraCv.width = sombraCv.height = 64;
{
  const g = sombraCv.getContext('2d');
  const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, 'rgba(0,0,0,0.62)');
  grad.addColorStop(0.55, 'rgba(0,0,0,0.26)');
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = grad; g.fillRect(0, 0, 64, 64);
}
const sombraTex = new THREE.CanvasTexture(sombraCv);
function sombraDe(larg) {
  const s = new THREE.Mesh(new THREE.PlaneGeometry(larg, larg * 0.55),
    new THREE.MeshBasicMaterial({ map: sombraTex, transparent: true, depthWrite: false }));
  s.rotation.x = -Math.PI / 2;
  cena.add(s);
  return s;
}

const coveiro = boneco(0xa89f90);
const chamaPintada = new THREE.Mesh(coveiro.geometry, new THREE.MeshBasicMaterial({
  transparent: true, blending: THREE.AdditiveBlending, depthWrite: false,
  color: new THREE.Color(2.2, 1.5, 0.9), toneMapped: false }));
cena.add(chamaPintada);
const sombraCov = sombraDe(1.4);
const PARADO_X = -0.95, CAMINHO_Z = 1.45;

const corpo = boneco(0x8f8676);
const sombraCorpo = sombraDe(2.2);
const CORPO_X = 0.7, CORPO_Z = 0.22;



// ---------------------------------------------------------------- pós
const comp = new EffectComposer(renderer);
comp.addPass(new RenderPass(cena, cam));

// Bloom fraco: só a chama e os vaga-lumes devem sangrar luz.
comp.addPass(new UnrealBloomPass(new THREE.Vector2(L, A), 0.5, 0.55, 0.72));

// Vinheta + grão + leve lavagem fria nas sombras.
const acabamento = {
  uniforms: { tDiffuse: { value: null }, uT: { value: 0 }, uVinheta: { value: 1.08 }, uFade: { value: 1 } },
  vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
  fragmentShader: `
    uniform sampler2D tDiffuse; uniform float uT; uniform float uVinheta; uniform float uFade;
    varying vec2 vUv;
    float ruido(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233))) * 43758.5453); }
    void main(){
      vec3 c = texture2D(tDiffuse, vUv).rgb;
      // piso: nada fica em preto puro. A referencia tem 99% dos pixels
      // visiveis numa faixa escura, nao num vazio.
      c = c + vec3(0.010, 0.030, 0.029) * (1.0 - smoothstep(0.0, 0.18, length(c)));
      // sombras puxadas para o verde-azulado #0a0c08 do guia
      c = mix(c, c * vec3(0.72, 0.95, 0.88), 1.0 - smoothstep(0.0, 0.35, length(c)));
      vec2 d = vUv - 0.5;
      float v = smoothstep(0.95, 0.22, length(d) * uVinheta);
      c *= mix(0.42, 1.0, v);
      c += (ruido(vUv * 700.0 + uT) - 0.5) * 0.022;   // grão
      gl_FragColor = vec4(max(c, 0.0) * uFade, 1.0);
    }`,
};
const passeAcab = new ShaderPass(acabamento);
comp.addPass(passeAcab);
comp.addPass(new OutputPass());

// ---------------------------------------------------------------- animação
const lerp = (a, b, k) => a + (b - a) * Math.min(1, Math.max(0, k));
const suave = (k) => { k = Math.min(1, Math.max(0, k)); return k * k * (3 - 2 * k); };

function atualiza(t) {
  // ===== O COVEIRO =====
  let cx, nomeAnim, a, qi, dx = 0;
  if (t < 10) {                                   // ainda fora do quadro
    cx = -6.5; a = cvAndando; qi = 0; nomeAnim = 'andando';
  } else if (t < 19) {                            // chega andando, cansado
    const k = (t - 10) / 9;
    cx = lerp(-5.2, PARADO_X, 1 - Math.pow(1 - k, 1.6));   // desacelera no fim
    a = cvAndando; nomeAnim = 'andando';
    qi = Math.floor(t * 6.5) % 5;
  } else if (t < 58) {                            // a vigília: só respira
    cx = PARADO_X; a = cvParado; nomeAnim = 'parado';
    const ciclo = (t % 4) / 4;
    qi = ciclo < 0.18 ? 1 : ciclo < 0.30 ? 2 : ciclo < 0.62 ? 1 : 0;
  } else {                                        // medo: recua
    a = cvAssustado; nomeAnim = 'assustado';
    qi = t < 61 ? 0 : t < 65.4 ? 1 : 2;
    cx = PARADO_X - 0.35 * suave((t - 61) / 1.2);
  }
  // passo: o corpo sobe 1 px nos quadros de passagem
  const pulo = nomeAnim === 'andando' && (qi === 1 || qi === 3) ? PX : 0;
  mostra(coveiro, a, qi);
  coveiro.position.set(cx, pulo, CAMINHO_Z);
  chamaPintada.material.map = a.brilho[qi]; chamaPintada.material.needsUpdate = true;
  chamaPintada.scale.copy(coveiro.scale);
  chamaPintada.position.set(cx, pulo, CAMINHO_Z + 0.005);
  sombraCov.position.set(cx, 0.012, CAMINHO_Z);

  // ===== O LAMPIÃO (sai da mão dele) =====
  const [fx, fy] = a.brilho[qi].userData.lamp;   // medido no próprio PNG
  let lx = cx + (fx - 0.5) * a.w, ly = fy * a.h, lz = CAMINHO_Z + 0.06;
  let vivo = 1;
  if (t > 65.6) {                                  // o lampião cai
    const k = suave((t - 65.6) / 0.35);
    ly = lerp(ly, 0.08, k); lx += 0.15 * k;
    vivo = t < 66.3 ? (Math.sin(t * 90) > 0 ? 0.7 : 0.15) : Math.max(0, 1 - (t - 66.3) / 0.25);
  }
  const bruxo = 0.84 + Math.sin(t * 9.1) * 0.08 + Math.sin(t * 23.7) * 0.05 + Math.sin(t * 3.3) * 0.06;
  const panico = t > 44 ? 1 + Math.sin(t * 31) * 0.22 * Math.min(1, (t - 44) / 4) : 1;
  lampiao.position.set(lx, ly, lz);
  lampiao.intensity = 9.0 * bruxo * panico * vivo * (t < 10 ? 0 : 1);
  chama.position.set(lx, ly, lz - 0.02);
  vidro.position.set(lx, ly, lz - 0.01);
  chama.visible = false;
  vidro.visible = t >= 10 && vivo > 0.05;
  chamaPintada.visible = t < 65.7;   // quando cai, o vidro pintado apaga junto
  chama.scale.setScalar(0.85 + bruxo * 0.3);
  vidro.material.opacity = (0.35 + bruxo * 0.25) * vivo;
  chamaPintada.material.color.setRGB(2.2 * bruxo, 1.5 * bruxo, 0.9 * bruxo);

  // ===== VENTO, VAGA-LUMES =====
  if (matoMat.userData.sh) matoMat.userData.sh.uniforms.uT.value = t;
  const vivos = t < 42 ? 1 : Math.max(0, 1 - (t - 42) / 1.6);   // os bichos param
  vMat.opacity = 0.85 * vivos;
  const pa = vGeo.attributes.position.array;
  for (let k = 0; k < NV; k++) {
    pa[k * 3 + 1] = vPos0[k * 3 + 1] + Math.sin(t * 0.8 + vFase[k]) * 0.12;
    pa[k * 3]     = vPos0[k * 3]     + Math.cos(t * 0.5 + vFase[k]) * 0.09;
  }
  vGeo.attributes.position.needsUpdate = true;

  // ===== A TERRA EMPURRA =====
  const tr = Math.min(1, Math.max(0, t - 44) / 10);
  const fimTremor = t > 56 ? Math.max(0, 1 - (t - 56) / 0.6) : 1;   // para de uma vez
  const f = tr * tr * fimTremor;
  const p = terra.geometry.attributes.position.array;
  for (let k = 0; k < p.length; k += 3) {
    const x = posOrig[k], z = posOrig[k + 2];
    const onda = Math.sin(t * 7 + x * 3.1 + z * 2.3) * Math.cos(t * 4.3 + z * 1.7);
    p[k + 1] = posOrig[k + 1] + onda * 0.085 * f + Math.max(0, Math.sin(t * 1.5)) * 0.17 * f;
  }
  terra.geometry.attributes.position.needsUpdate = true;
  terra.geometry.computeVertexNormals();
  cruz.rotation.z = 0.05 + Math.sin(t * 11) * 0.05 * f;

  // ===== O CORPO-SECO =====
  // 50–56 s: é posto para fora, deitado, aos trancos.
  // 58–63 s: levanta (6 quadros, travados, sem pressa).
  // 63,6 s: vira — e olha para o coveiro.
  let ci = 0, cy = -1.6;
  if (t > 50) {
    const k = suave((t - 50) / 6);
    const tranco = Math.floor((t - 50) * 2.2) / ((56 - 50) * 2.2);  // sobe em degraus
    cy = lerp(-1.6, 0.06, Math.min(k, tranco + 0.08)) + Math.sin(t * 40) * 0.012 * f;
  }
  if (t > 58) ci = 1;
  if (t > 59.4) ci = 2;
  if (t > 60.9) ci = 3;
  if (t > 61.9) ci = 4;
  if (t > 62.5) ci = 5;
  const virado = t > 63.6 ? -1 : 1;
  mostra(corpo, csLevantando, ci, virado);
  corpo.position.set(CORPO_X, cy, CORPO_Z);
  corpo.visible = t > 49;
  sombraCorpo.position.set(CORPO_X, 0.13, CORPO_Z + 0.05);
  sombraCorpo.visible = t > 56;

  // ===== CÂMERA =====
  // game: segue devagar. filme: cortes secos nos momentos de impacto.
  let px, py, pz, ax, ay, az;
  if (t < 10) {                       // abertura: a cova sozinha
    const k = suave((t - 2) / 8);
    px = lerp(1.6, 0.3, k); py = lerp(2.6, 6.4, k); pz = lerp(3.9, 9.6, k);
    ax = lerp(1.6, 0.3, k); ay = lerp(0.45, 0.55, k); az = lerp(-0.1, 0.7, k);
  } else if (t < 44) {                // a vigília: plano aberto, quase parado
    const k = (t - 10) / 34;
    px = 0.3 + Math.sin(k * 2.0) * 0.12; py = 6.4 - k * 0.5; pz = 9.6 - k * 0.8;
    ax = 0.3; ay = 0.55; az = 0.7;
  } else if (t < 58) {                // a terra: aproximação lenta, sem parar
    const k = suave((t - 44) / 14);
    px = lerp(0.3, 0.3, k); py = lerp(5.9, 4.6, k); pz = lerp(8.8, 7.2, k);
    ax = lerp(0.3, 0.35, k); ay = lerp(0.55, 0.45, k); az = lerp(0.6, 0.4, k);
    const sacode = 0.03 * f;
    px += Math.sin(t * 37) * sacode; py += Math.cos(t * 29) * sacode;
  } else if (t < 63.6) {              // CORTE: perto, baixo, ele levantando
    px = 1.6; py = 1.5; pz = 4.4;
    ax = 0.75; ay = 0.85; az = 0.1;
  } else {                            // CORTE: os dois. Ele olha.
    const k = (t - 63.6) / 4;
    px = -0.15; py = 3.4 - k * 0.15; pz = 7.2 - k * 0.3;
    ax = 0.0; ay = 0.65; az = 0.6;
  }
  cam.position.set(px, py, pz);
  cam.lookAt(ax, ay, az);

  // ===== ACABAMENTO =====
  passeAcab.uniforms.uVinheta.value = 1.08 + f * 0.30 + (t > 58 ? 0.15 : 0);
  // preto no começo (letreiro), abre aos 3 s; preto total quando o lampião cai
  let fade = suave((t - 2.6) / 2.4);
  if (t > 66.2) fade *= Math.max(0, 1 - (t - 66.2) / 0.4);
  passeAcab.uniforms.uFade.value = fade;
  passeAcab.uniforms.uT.value = t;
}

// ---------------------------------------------------------------- captura
window.CENA = {
  DUR, FPS, L, A,
  quadroEm(n) { atualiza(n / FPS); comp.render(); return true; },
};
if (!window.__CAPTURA) {
  const relogio = new THREE.Clock();
  renderer.setAnimationLoop(() => {
    atualiza(relogio.getElapsedTime() % DUR);
    comp.render();
  });
}
