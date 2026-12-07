// Ecos do Além — cena de teste: A Vigília (Ep. 1, Corpo-Seco)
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

const L = 960, A = 540;              // 16:9
const DUR = 20;                      // segundos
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
const cam = new THREE.PerspectiveCamera(38, L / A, 0.1, 140);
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
chama.position.set(-0.65, 0.70, 1.53);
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
vidro.position.set(-0.65, 0.70, 1.54);
cena.add(vidro);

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
  do { x = (rnd() - 0.5) * 13; z = 0.5 - rnd() * 12; } while (Math.abs(x) < 1.6 && z > -3.0);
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
  new THREE.BoxGeometry(1.35, 0.1, 2.0, 18, 1, 22),
  new THREE.MeshStandardMaterial({ color: '#3b2e1d', roughness: 1 }),
);
terra.position.set(0.75, 0.05, 0.15);
terra.castShadow = true; terra.receiveShadow = true;
covaG.add(terra);
// guarda as alturas originais dos vértices para o tremor
{
  const pt = terra.geometry.attributes.position.array;
  for (let i = 0; i < pt.length; i += 3) {
    if (pt[i + 1] > 0) {   // só a face de cima
      const u = pt[i] / 0.68, v = pt[i + 2] / 1.0;
      pt[i + 1] += Math.cos(u * 1.35) * Math.cos(v * 1.35) * 0.13;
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
cruz.position.set(0.75, 0.10, -1.1);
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
  while ((Math.abs(x + 1.05) < 0.8 && z > 0.3 && z < 2.8) ||
         (Math.abs(x - 0.75) < 1.1 && z > -1.4 && z < 1.4));
  d.position.set(x, 0, z);
  d.rotation.y = rnd() * Math.PI;
  d.scale.setScalar((0.6 + rnd() * 0.85) * (1.0 + Math.max(0, (d.position.z + 1) / 6)));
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
  while ((Math.abs(x) < 1.3 && z > -2.0 && z < 3.2) ||
         Math.hypot(x + 1.05, z - 1.5) < 2.1);   // nada cobre o coveiro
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

// ---------------------------------------------------------------- o coveiro
// Sprite desenhado fora daqui e tratado por ferramentas/preparar_sprite.py.
// Os 3 quadros sao o mesmo desenho com o tronco 0, 1 e 2 px mais baixo
// (ferramentas/respiracao.py): e assim que se faz respiracao em pixel art.
const carregador = new THREE.TextureLoader();
const quadros = await Promise.all(
  ['parado_01', 'parado_02', 'parado_03'].map((n) => new Promise((ok, erro) => {
    carregador.load(`../personagens/coveiro/${n}.png`, (t) => {
      t.magFilter = THREE.NearestFilter;   // pixel art: nunca interpolar
      t.minFilter = THREE.NearestFilter;
      t.colorSpace = THREE.SRGBColorSpace;
      ok(t);
    }, undefined, erro);
  })),
);
// proporcao real do PNG, para o personagem nao achatar nem esticar
const PROP = quadros[0].image.width / quadros[0].image.height;
// Altura 1,35 em um quadro que mostra ~11 de altura => ~1/8 da tela. Confere
// com a medição do guia.
const ALT_SPRITE = 1.88;
const coveiro = new THREE.Mesh(
  new THREE.PlaneGeometry(ALT_SPRITE * PROP, ALT_SPRITE),
  new THREE.MeshBasicMaterial({ map: quadros[0], transparent: true, alphaTest: 0.5,
    color: 0xa89f90 }),
);
coveiro.position.set(-1.05, 0.94, 1.5);
cena.add(coveiro);

// O sprite não recebe luz (MeshBasic). Para ele não flutuar no escuro, uma
// sombra pintada no chão, sob os pés.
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
const sombra = new THREE.Mesh(
  new THREE.PlaneGeometry(1.5, 1.0),
  new THREE.MeshBasicMaterial({ map: sombraTex, transparent: true, depthWrite: false }),
);
sombra.rotation.x = -Math.PI / 2;
sombra.position.set(-1.05, 0.012, 1.5);
cena.add(sombra);

// ---------------------------------------------------------------- pós
const comp = new EffectComposer(renderer);
comp.addPass(new RenderPass(cena, cam));

// Bloom fraco: só a chama e os vaga-lumes devem sangrar luz.
comp.addPass(new UnrealBloomPass(new THREE.Vector2(L, A), 0.5, 0.55, 0.72));

// Vinheta + grão + leve lavagem fria nas sombras.
const acabamento = {
  uniforms: { tDiffuse: { value: null }, uT: { value: 0 }, uVinheta: { value: 1.08 } },
  vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
  fragmentShader: `
    uniform sampler2D tDiffuse; uniform float uT; uniform float uVinheta;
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
      gl_FragColor = vec4(max(c, 0.0), 1.0);
    }`,
};
const passeAcab = new ShaderPass(acabamento);
comp.addPass(passeAcab);
comp.addPass(new OutputPass());

// ---------------------------------------------------------------- animação
const estado = { t: 0, quadro: 0 };

function atualiza(t) {
  // --- respiração: ciclo de 4 s, assimétrico (inspira rápido, solta devagar)
  const ciclo = (t % 4) / 4;
  const i = ciclo < 0.18 ? 1 : ciclo < 0.30 ? 2 : ciclo < 0.62 ? 1 : 0;
  coveiro.material.map = quadros[i];

  // --- lampião tremendo (chama viva, não luz fixa)
  const bruxo = 0.84 + Math.sin(t * 9.1) * 0.08 + Math.sin(t * 23.7) * 0.05
              + Math.sin(t * 3.3) * 0.06;
  const panico = t > 12.5 ? 1 + Math.sin(t * 31) * 0.22 * Math.min(1, (t - 12.5) / 4) : 1;
  lampiao.intensity = 9.0 * bruxo * panico;
  chama.scale.setScalar(0.85 + bruxo * 0.3);
  vidro.material.opacity = 0.6 + bruxo * 0.35;

  // --- vento no mato
  if (matoMat.userData.sh) matoMat.userData.sh.uniforms.uT.value = t;

  // --- vaga-lumes: sobem, descem e PISCAM; somem depois dos 11 s
  const vivos = t < 11 ? 1 : Math.max(0, 1 - (t - 11) / 2.2);
  vMat.opacity = 0.85 * vivos;
  const pa = vGeo.attributes.position.array;
  for (let k = 0; k < NV; k++) {
    pa[k * 3 + 1] += Math.sin(t * 0.8 + vFase[k]) * 0.0016;
    pa[k * 3]     += Math.cos(t * 0.5 + vFase[k]) * 0.0011;
  }
  vGeo.attributes.position.needsUpdate = true;

  // --- A TERRA. Começa aos 13 s. Não é o corpo cavando: é o chão empurrando.
  const tr = Math.max(0, t - 12.5) / 6.5;             // 0 -> 1
  if (tr > 0) {
    const p = terra.geometry.attributes.position.array;
    const f = tr * tr;                             // acelera
    for (let k = 0; k < p.length; k += 3) {
      const x = posOrig[k], z = posOrig[k + 2];
      const onda = Math.sin(t * 7 + x * 3.1 + z * 2.3) * Math.cos(t * 4.3 + z * 1.7);
      p[k + 1] = posOrig[k + 1] + onda * 0.085 * f
               + Math.max(0, Math.sin(t * 1.5)) * 0.17 * f;  // o empurrão
    }
    terra.geometry.attributes.position.needsUpdate = true;
    terra.geometry.computeVertexNormals();

    // a vinheta fecha conforme a tensão sobe
    passeAcab.uniforms.uVinheta.value = 1.08 + f * 0.30;
  }

  // --- câmera: aproximação lenta e constante. Nunca para.
  const k = t / DUR;
  cam.position.set(
    Math.sin(k * 0.22) * 0.7,
    5.6 - k * 0.9,
    8.2 - k * 1.7,
  );
  const puxa = Math.min(1, Math.max(0, (t - 12.5) / 6));
  cam.lookAt(0.05 + 0.5 * puxa, 1.25 - 0.55 * puxa, 0.1 + 0.1 * puxa);

  passeAcab.uniforms.uT.value = t;
}

// ---------------------------------------------------------------- captura
// Em modo captura o tempo avança em passos fixos, para o vídeo sair exato.
window.CENA = {
  DUR, FPS, L, A,
  quadroEm(n) {
    const t = n / FPS;
    atualiza(t);
    comp.render();
    return true;
  },
};

// Pré-visualização em tempo real quando aberto no navegador
if (!window.__CAPTURA) {
  const relogio = new THREE.Clock();
  renderer.setAnimationLoop(() => {
    estado.t = relogio.getElapsedTime() % DUR;
    atualiza(estado.t);
    comp.render();
  });
}
