// Palco 3D do mito de Izanagi e Izanami (Kojiki): o salão de Yomi e a ladeira Yomotsu-hirasaka.
// Dois estilos no mesmo cenário: personagens em voxel ou sprites 2D em pixel art (HD-2D).
// window.render({cena: 'chama'|'pedra', estilo: 'voxel'|'2d', t, w, h, cam, estado}) -> dataURL PNG
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true });
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.1;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.appendChild(renderer.domElement);
const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
const D = THREE.MathUtils.degToRad;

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
// --- o salão de Yomi (escuro, pilares de madeira enegrecida, chão de pedra, névoa)
{
  const s = new THREE.Scene(); s.background = new THREE.Color(0x05040a); s.fog = new THREE.FogExp2(0x0a0812, 0.09);
  const tPedra = tex(32, 32, (g, w, h) => { ruido([46, 42, 50], 14)(g, w, h); g.fillStyle = hex(26, 24, 30); for (let i = 0; i < 32; i += 8) { g.fillRect(0, i, 32, 1); g.fillRect((i * 3) % 32, i, 1, 8); } }, [6, 6]);
  const chao = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), new THREE.MeshStandardMaterial({ map: tPedra, roughness: 1 }));
  chao.rotation.x = -Math.PI / 2; chao.receiveShadow = true; s.add(chao);
  const mRocha = [mat(0x2a2630), mat(0x221f28), mat(0x332e38)];
  for (let i = 0; i < 90; i++) {           // paredes de rocha irregulares
    const a = rnd() * Math.PI * 1.3 + Math.PI * 0.85, r = 4.5 + rnd() * 1.5, sz = 0.6 + rnd() * 1.2;
    const b = box(sz, sz * (1 + rnd()), sz, mRocha[i % 3], Math.cos(a) * r, rnd() * 3, Math.sin(a) * r - 1, s); b.rotation.set(rnd(), rnd(), rnd());
  }
  const mPilar = new THREE.MeshStandardMaterial({ map: tex(8, 32, ruido([40, 30, 26], 12)), roughness: 0.9 });
  for (const x of [-1.6, 1.6]) box(0.42, 4, 0.42, mPilar, x, 2, -2.2, s);
  box(4.4, 0.4, 0.5, mPilar, 0, 3.8, -2.2, s);
  for (let i = 0; i < 12; i++) box(0.3 + rnd() * 0.4, 0.15, 0.3 + rnd() * 0.4, mRocha[i % 3], -3 + rnd() * 6, 0.07, -1 + rnd() * 4, s);
  s.add(new THREE.HemisphereLight(0x302848, 0x080608, 0.25));
  cenas.chama = { s, chao };
}
// --- a ladeira Yomotsu-hirasaka (amanhecer de um lado, escuridão de Yomi do outro), a pedra e o pessegueiro
{
  const s = new THREE.Scene(); s.background = new THREE.Color(0xd8a890); s.fog = new THREE.Fog(0xc8a098, 7, 20);
  const tTerra = tex(32, 32, ruido([92, 80, 62], 18), [8, 8]);
  const chao = new THREE.Mesh(new THREE.PlaneGeometry(20, 20), new THREE.MeshStandardMaterial({ map: tTerra, roughness: 1 }));
  chao.rotation.x = -Math.PI / 2; chao.receiveShadow = true; s.add(chao);
  const mRocha = [mat(0x5a5560), mat(0x4a4650), mat(0x6a6470)];
  for (let i = 0; i < 70; i++) {           // encosta rochosa com a boca da caverna
    const x = 0.8 + rnd() * 4, y = rnd() * 4.2, z = -2.6 - rnd() * 1.5; if (Math.abs(x - 2.2) < 1.0 && y < 2.2) continue;
    const sz = 0.6 + rnd() * 1.1; const b = box(sz, sz, sz, mRocha[i % 3], x, y, z, s); b.rotation.set(rnd(), rnd(), rnd());
  }
  const escuro = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 2.4), new THREE.MeshBasicMaterial({ color: 0x020104 }));
  escuro.position.set(2.2, 1.1, -2.9); s.add(escuro);
  const pedra = new THREE.Mesh(new THREE.IcosahedronGeometry(1.25, 1), mat(0x6e6874)); pedra.scale.set(1, 0.95, 0.8);
  pedra.castShadow = pedra.receiveShadow = true; s.add(pedra);
  // pessegueiro no pé da ladeira (Kojiki: Izanagi pega três pêssegos dele)
  const arv = grupo(s, -2.4, 0, -1.4);
  box(0.25, 1.6, 0.25, mat(0x5a3a26), 0, 0.8, 0, arv);
  for (let i = 0; i < 14; i++) box(0.5 + rnd() * 0.3, 0.4, 0.5 + rnd() * 0.3, mat(i % 2 ? 0x5a8a4a : 0x4a7a3e), -0.6 + rnd() * 1.2, 1.6 + rnd() * 0.8, -0.5 + rnd(), arv);
  const pessegos = [];
  for (let i = 0; i < 6; i++) pessegos.push(box(0.14, 0.14, 0.14, mat(0xf0a080, { emissive: 0x301008 }), -0.55 + rnd() * 1.1, 1.45 + rnd() * 0.7, 0.05 + rnd() * 0.4, arv));
  const sol = new THREE.DirectionalLight(0xffc890, 2.6); sol.position.set(-6, 5, 4); sol.target.position.set(1, 0, -2);
  sol.castShadow = true; sol.shadow.mapSize.set(1024, 1024); Object.assign(sol.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6 });
  s.add(sol, sol.target, new THREE.HemisphereLight(0x9ab0e0, 0x3a3028, 0.7));
  cenas.pedra = { s, chao, pedra, escuro };
}

// ------------------------------------------------------------------ personagens: voxel
const C = { pele: 0xecc8a4, cab: 0x1a161c, branco: 0xece8dc, brancoS: 0xc4beb2, hakama: 0xd6d0c4, verm: 0x962c28, verde: 0x3caa6e, ferro: 0x969ca4 };
function izanagiVoxel() {
  const r = { root: new THREE.Group() };
  r.quadril = grupo(r.root, 0, 0.82, 0);
  for (const sx of [-1, 1]) {           // hakama larga, amarrada abaixo do joelho
    const p = grupo(r.quadril, sx * 0.13, 0, 0);
    box(0.24, 0.5, 0.26, C.hakama, 0, -0.22, 0, p); box(0.2, 0.04, 0.22, C.verm, 0, -0.5, 0, p);
    box(0.13, 0.2, 0.14, C.brancoS, 0, -0.62, 0, p); box(0.15, 0.07, 0.24, 0x101010, 0, -0.75, 0.04, p);
  }
  r.tronco = grupo(r.quadril, 0, 0, 0);
  box(0.5, 0.56, 0.3, C.branco, 0, 0.3, 0, r.tronco); box(0.52, 0.07, 0.32, C.verm, 0, 0.08, 0, r.tronco);
  for (let i = 0; i < 5; i++) box(0.04, 0.05, 0.02, C.verde, -0.1 + i * 0.05, 0.5, 0.16, r.tronco);
  const esp = box(0.04, 0.04, 0.8, mat(C.ferro, { metalness: 0.5, roughness: 0.4 }), -0.3, 0.05, 0.05, r.tronco); esp.rotation.x = D(-70);
  r.braco = []; r.mao = [];
  for (const sx of [-1, 1]) {
    const o = grupo(r.tronco, sx * 0.33, 0.52, 0);
    box(0.2, 0.5, 0.22, C.branco, 0, -0.22, 0, o); box(0.24, 0.12, 0.26, C.brancoS, 0, -0.44, 0, o);   // manga larga
    r.mao.push(box(0.1, 0.1, 0.1, C.pele, 0, -0.53, 0, o)); r.braco.push(o);
  }
  r.cabeca = grupo(r.tronco, 0, 0.82, 0);
  box(0.36, 0.38, 0.34, C.pele, 0, 0, 0, r.cabeca); box(0.4, 0.12, 0.38, C.cab, 0, 0.2, 0, r.cabeca); box(0.4, 0.3, 0.08, C.cab, 0, 0.08, -0.17, r.cabeca);
  for (const sx of [-1, 1]) {           // mizura
    box(0.07, 0.2, 0.12, C.cab, sx * 0.215, -0.12, 0, r.cabeca);
    box(0.08, 0.03, 0.13, 0xdcd6c8, sx * 0.215, -0.04, 0, r.cabeca);
  }
  for (const sx of [-1, 1]) { box(0.07, 0.05, 0.02, 0x101010, sx * 0.08, 0.02, 0.175, r.cabeca); box(0.09, 0.025, 0.02, C.cab, sx * 0.08, 0.07, 0.175, r.cabeca); }
  box(0.09, 0.025, 0.02, 0xa86860, 0, -0.1, 0.175, r.cabeca);
  return Object.assign(r.root, { braco: r.braco, mao: r.mao, tronco: r.tronco, cabeca: r.cabeca });
}
function izanamiVoxel() {
  const r = { root: new THREE.Group() };
  const roupa = mat(0x544c5c), pele = mat(0x8c9684), cab = mat(0x141016);
  box(0.8, 0.3, 0.7, roupa, 0, 0.15, 0, r.root);                       // pernas dobradas sob a roupa
  const tr = grupo(r.root, 0, 0.3, -0.12); tr.rotation.x = D(28);
  box(0.5, 0.55, 0.32, roupa, 0, 0.27, 0, tr);
  box(0.12, 0.1, 0.12, pele, -0.22, -0.02, 0.3, r.root); box(0.12, 0.1, 0.12, pele, 0.2, 0.0, 0.28, r.root);
  const cabeca = grupo(tr, 0, 0.7, 0.05); cabeca.rotation.x = D(25);
  box(0.34, 0.36, 0.32, pele, 0, 0, 0, cabeca);
  box(0.4, 0.42, 0.4, cab, 0, 0.04, -0.02, cabeca);                    // cabelo cobre a cabeça e o rosto
  for (let i = 0; i < 7; i++) box(0.06, 0.5 + rnd() * 0.3, 0.06, cab, -0.18 + i * 0.06, -0.35, 0.17 + rnd() * 0.04, cabeca);
  for (const sx of [-1, 1]) box(0.12, 0.7, 0.3, cab, sx * 0.22, -0.4, 0, cabeca);
  for (let i = 0; i < 6; i++) box(0.05, 0.04, 0.01, 0x2e2a34, -0.2 + rnd() * 0.4, 0.05 + rnd() * 0.4, 0.165, tr);   // rasgos
  return r.root;
}
// ------------------------------------------------------------------ personagens: sprites 2D (billboard que recebe luz)
const carregador = new THREE.TextureLoader();
function sprite(arquivo, altura, aspecto) {
  const t = carregador.load('/tirinhas/sprites/' + arquivo); t.magFilter = t.minFilter = THREE.NearestFilter; t.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(altura * aspecto, altura),
    new THREE.MeshStandardMaterial({ map: t, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 1 }));
  m.geometry.translate(0, altura / 2, 0); m.castShadow = true;
  m.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: t, alphaTest: 0.5 });
  const g = new THREE.Group(); g.add(m); g.userData.plano = m; return g;
}
const P = {
  voxel: { izanagi: izanagiVoxel(), izanami: izanamiVoxel() },
  '2d': { izanagi: sprite('izanagi_costas.png', 1.9, 30 / 54), izanagiE: sprite('izanagi_empurra.png', 1.9, 30 / 54), izanami: sprite('izanami_yomi.png', 1.3, 32 / 40) },
};

// ------------------------------------------------------------------ chama do dente do pente e os deuses do trovão
const chama = new THREE.Group();
const fogo = new THREE.Mesh(new THREE.IcosahedronGeometry(0.06, 0), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.0, 0.6, 0.2).multiplyScalar(3) }));
chama.add(fogo);
const luzChama = new THREE.PointLight(0xffa050, 4, 14, 1.15); luzChama.castShadow = true; luzChama.shadow.mapSize.set(512, 512); luzChama.shadow.bias = -0.003; chama.add(luzChama);
const raios = new THREE.Group(); const mRaio = new THREE.LineBasicMaterial({ color: new THREE.Color(0.6, 0.75, 1.0).multiplyScalar(3) });
const luzRaio = new THREE.PointLight(0x8aa8ff, 0, 4, 2); raios.add(luzRaio);
function atualizaRaios(t, n, raio) {
  while (raios.children.length > 1) raios.remove(raios.children[1]);
  let s2 = Math.floor(t * 12) * 97 + 5; const r2 = () => ((s2 = (s2 * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < n; i++) {
    if (r2() < 0.35) continue;
    const pts = []; let p = new THREE.Vector3((r2() - 0.5) * raio, r2() * raio * 1.2, (r2() - 0.5) * raio * 0.6);
    for (let k = 0; k < 5; k++) { pts.push(p.clone()); p = p.add(new THREE.Vector3((r2() - 0.5) * 0.18, (r2() - 0.5) * 0.18, (r2() - 0.5) * 0.1)); }
    raios.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), mRaio));
  }
  luzRaio.intensity = 0.6 + r2() * 1.2;
}

// ------------------------------------------------------------------ pós-processamento por cena
const compos = {};
for (const k in cenas) {
  const c = new EffectComposer(renderer); c.addPass(new RenderPass(cenas[k].s, camera));
  const b = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.6, 0.6, 0.8); c.addPass(b); c.addPass(new OutputPass());
  compos[k] = { c, b };
}

function vira(g, estilo) {     // sprites 2D giram só no eixo vertical para encarar a câmera
  if (estilo !== '2d') return;
  const p = new THREE.Vector3(); g.getWorldPosition(p);
  g.rotation.y = Math.atan2(camera.position.x - p.x, camera.position.z - p.z);
}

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
    const zg = estilo === '2d' ? pp.izanagi : pp.izanagi; s.add(zg); zg.position.set(...(e.izanagiPos || [-1.75, 0, 0.55])); zg.rotation.y = D(e.izanagiRot ?? 125);
    if (estilo === 'voxel') { zg.braco[0].rotation.set(D(-160), 0, D(10)); zg.braco[1].rotation.set(D(-10), 0, D(-8)); zg.cabeca.rotation.y = 0; } if (false) {  zg.braco[0].rotation.set(D(-10), 0, D(8)); zg.cabeca.rotation.y = D(10); }
    const zm = pp.izanami; s.add(zm); zm.position.set(...(e.izanamiPos || [0.8, 0, -1.0])); zm.rotation.y = D(e.izanamiRot ?? 20);
    // a chama na mão erguida
    const mao = new THREE.Vector3();
    if (estilo === 'voxel') { zg.updateMatrixWorld(true); zg.mao[0].getWorldPosition(mao); mao.y += 0.12; }
    else { vira(zg, estilo); zg.updateMatrixWorld(true); mao.set(0.27 * 1.9 * 30 / 54 * 0.9, 1.9 * 0.98, 0.02).applyMatrix4(zg.userData.plano.matrixWorld); }
    s.add(chama); chama.position.copy(mao);
    const fl = 1 + 0.18 * Math.sin(t * 23) * Math.sin(t * 7.3) + 0.08 * Math.sin(t * 41);
    luzChama.intensity = (e.chama ?? 7) * fl; fogo.scale.setScalar(fl * (1 + 0.3 * Math.sin(t * 31)));
    s.add(raios); raios.position.set(zm.position.x, 0.1, zm.position.z); atualizaRaios(t, e.raios ?? 8, 0.9);
    vira(zm, estilo);
  } else {
    const zg = estilo === '2d' ? pp.izanagiE : pp.izanagi; s.add(zg); zg.position.set(...(e.izanagiPos || [0.85, 0, -1.15])); zg.rotation.y = D(e.izanagiRot ?? 125);
    if (estilo === 'voxel') { for (const b of zg.braco) b.rotation.set(D(-80), 0, 0); zg.tronco.rotation.x = D(12); zg.cabeca.rotation.y = D(-20); }
    vira(zg, estilo);
    cena.pedra.position.set(...(e.pedraPos || [2.2, 1.15, -2.3]));
    s.add(raios); raios.position.set(2.2, 0.4, -2.9); atualizaRaios(t, e.raios ?? 3, 0.6);
  }
  compos[nome].c.render();
  return renderer.domElement.toDataURL('image/png');
};
// espera as texturas dos sprites
await new Promise((ok) => { const tm = setInterval(() => { if (Object.values(P['2d']).every((g) => g.userData.plano.material.map.image && g.userData.plano.material.map.image.complete)) { clearInterval(tm); ok(); } }, 50); });
window.pronto = true;
