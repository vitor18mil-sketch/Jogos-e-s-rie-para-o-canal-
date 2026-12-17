// Dark fantasy em silhueta — teste do Corpo-Seco (imagens paradas).
// Personagem com proporção de gente, chapéu de palha e lamparina, recortado pela luz;
// árvore gigante retorcida contra a lua; névoa em camadas; filtro de pinceladas (Kuwahara).
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { semente, texTerra, texCasca, texNevoa } from '../palco/util.js';

const L = 1920, A = 1080;
const canvas = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(L, A, false);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 0.68;

const cena = new THREE.Scene();
const NEVOA = new THREE.Color(0x121a30);
cena.fog = new THREE.FogExp2(NEVOA, 0.055);
const cam = new THREE.PerspectiveCamera(45, L / A, 0.05, 300);
const std = (o) => new THREE.MeshStandardMaterial(o);
const v3 = (x, y, z) => new THREE.Vector3(x, y, z);
const ARV = v3(0, 0, -8);
const LUA_DIR = v3(0.32, 0.36, -1).normalize();

// ---------------------------------------------------------------- céu e lua
cena.add(new THREE.Mesh(new THREE.SphereGeometry(150, 48, 24), new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false, fog: false,
  uniforms: { lua: { value: LUA_DIR } },
  vertexShader: 'varying vec3 pv; void main(){ pv = position; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  fragmentShader: `uniform vec3 lua; varying vec3 pv;
    void main(){
      vec3 p = normalize(pv);
      float h = clamp(p.y*2.2, 0., 1.);
      vec3 c = mix(vec3(0.10,0.13,0.22), vec3(0.012,0.016,0.04), pow(h, 0.6));
      float d = dot(p, lua);
      c += vec3(0.75,0.80,0.95) * smoothstep(0.9968, 0.9973, d) * 1.2;          // lua grande
      c += vec3(0.30,0.36,0.55) * pow(max(d,0.), 30.) * 0.55;                    // halo largo
      c += vec3(0.20,0.24,0.40) * pow(max(d,0.), 4.) * 0.12;
      gl_FragColor = vec4(c, 1.);
    }`,
})));

// ---------------------------------------------------------------- chão
const chao = new THREE.Mesh(new THREE.PlaneGeometry(200, 200, 160, 160), std({ map: texTerra([30, 30]), color: 0x5a5048, roughness: 0.95 }));
chao.rotation.x = -Math.PI / 2;
{ const p = chao.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setZ(i, Math.sin(x * 0.4) * Math.cos(y * 0.3) * 0.12 + Math.sin(x * 1.7 + y) * 0.03); } chao.geometry.computeVertexNormals(); }
chao.receiveShadow = true; cena.add(chao);

// ---------------------------------------------------------------- galhos retorcidos
const casca = std({ map: texCasca([1, 3]), color: 0x4a423c, roughness: 0.95 });
function galhoTorto(r, ini, dir, comp, raio, nivel, grupo, curvar = 0.5) {
  const pts = [ini.clone()];
  let p = ini.clone(), d = dir.clone();
  const n = 7;
  for (let i = 0; i < n; i++) {
    d.add(v3((r() - 0.5) * curvar, (r() - 0.45) * curvar * 0.6, (r() - 0.5) * curvar)).normalize();
    p = p.clone().add(d.clone().multiplyScalar(comp / n));
    pts.push(p);
  }
  const curva = new THREE.CatmullRomCurve3(pts);
  const seg = 28, rad = 9;
  const geo = new THREE.TubeGeometry(curva, seg, raio, rad);
  const pa = geo.attributes.position;
  for (let j = 0; j < pa.count; j++) {
    const s = Math.floor(j / (rad + 1)) / seg, c = curva.getPoint(s), k = 1 - s * 0.72;
    pa.setXYZ(j, c.x + (pa.getX(j) - c.x) * k, c.y + (pa.getY(j) - c.y) * k, c.z + (pa.getZ(j) - c.z) * k);
  }
  geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, casca); m.castShadow = true; m.receiveShadow = true; grupo.add(m);
  if (nivel <= 0) return;
  const filhos = nivel >= 3 ? 3 : 2 + (r() < 0.6 ? 1 : 0);
  for (let i = 0; i < filhos; i++) {
    const s = 0.45 + r() * 0.5;
    const o = curva.getPoint(s), t = curva.getTangent(s);
    const nd = t.clone().add(v3((r() - 0.5) * 1.6, (r() - 0.1) * 0.8, (r() - 0.5) * 1.6)).normalize();
    galhoTorto(r, o, nd, comp * (0.5 + r() * 0.25), raio * (1 - s * 0.72) * 0.75, nivel - 1, grupo, curvar * 1.15);
  }
}

function arvore(pos, escala, sem, nivel = 4) {
  const r = semente(sem);
  const g = new THREE.Group(); g.position.copy(pos); g.scale.setScalar(escala);
  // tronco largo que se divide
  galhoTorto(r, v3(0, -0.3, 0), v3(0.05, 1, 0), 4.2, 0.95, 0, g, 0.25);
  const topo = v3(0.15, 3.6, 0);
  [[-1, 0.9, 0.25], [1, 0.8, -0.2], [0.2, 1, 0.8], [-0.4, 1, -0.8], [0.9, 0.5, 0.5]].forEach(([x, y, z], i) =>
    galhoTorto(r, topo.clone().add(v3(0, -i * 0.3, 0)), v3(x, y, z).normalize(), 3.6 + r() * 1.2, 0.5, nivel, g, 0.55));
  // raízes grossas abraçando o chão
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + r() * 0.3;
    galhoTorto(r, v3(Math.cos(a) * 0.5, 0.6, Math.sin(a) * 0.5), v3(Math.cos(a), -0.35, Math.sin(a)).normalize(), 2.5 + r() * 1.5, 0.42, 1, g, 0.3);
  }
  cena.add(g);
  return g;
}

const grande = arvore(ARV, 1.45, 5, 4);
// mata ao fundo em camadas (a névoa faz a profundidade)
const rf = semente(77);
for (let i = 0; i < 26; i++) {
  const ang = -1.2 + rf() * 2.4, dist = 18 + rf() * 40;
  arvore(v3(Math.sin(ang) * dist, 0, -8 - Math.cos(ang) * dist), 0.8 + rf() * 0.9, 100 + i, 2);
}
// árvores escuras de primeiro plano nas laterais (molduras)
arvore(v3(-9, 0, 2), 1.2, 300, 3);
arvore(v3(10, 0, -1), 1.1, 301, 3);

// raízes que se erguem como dedos (perto da câmera do plano 3)
const dedos = new THREE.Group(); cena.add(dedos);
{
  const r = semente(9);
  for (let i = 0; i < 6; i++) {
    const base = v3(-0.4 + (r() - 0.5) * 2.2, -0.05, -0.2 + r() * 1.0);
    galhoTorto(r, base, v3((r() - 0.5) * 0.6, 1, -0.5).normalize(), 0.6 + r() * 0.6, 0.05 + r() * 0.03, 0, dedos, 1.2);
  }
}

// ---------------------------------------------------------------- o Corpo-Seco no tronco
// corpo seco, magro, fundido na casca; braços que viram galhos; dois pontos de brasa
const corpoSeco = new THREE.Group();
{
  const pele = std({ color: 0x3b332c, roughness: 0.9 });
  const tronco = new THREE.Mesh(new THREE.CapsuleGeometry(0.22, 0.75, 6, 12), pele);
  tronco.position.set(0, 2.45, 0); tronco.scale.set(1, 1, 0.6);
  const costelas = [];
  for (let i = 0; i < 6; i++) { const c = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.022, 6, 16, Math.PI), pele); c.position.set(0, 2.75 - i * 0.09, 0.03); c.rotation.set(0, 0, Math.PI); c.scale.set(1, 0.4, 0.8); costelas.push(c); }
  const cabeca = new THREE.Mesh(new THREE.SphereGeometry(0.17, 16, 12), pele); cabeca.position.set(0.05, 3.25, 0.06); cabeca.scale.set(0.85, 1.15, 0.9); cabeca.rotation.z = 0.35;
  const olhos = [-1, 1].map((s) => { const o = new THREE.Mesh(new THREE.SphereGeometry(0.028, 8, 6), new THREE.MeshBasicMaterial({ color: 0xff6a24 })); o.position.set(0.05 + s * 0.06, 3.27 + s * 0.02, 0.2); return o; });
  const brasa = new THREE.PointLight(0xff5020, 0.35, 1.2, 2); brasa.position.set(0.05, 3.1, 0.45);
  corpoSeco.add(tronco, cabeca, ...costelas, ...olhos, brasa);
  const r = semente(31);
  [-1, 1].forEach((s) => galhoTorto(r, v3(0.2 * s, 2.85, 0), v3(s, 0.9, 0.2).normalize(), 2.2, 0.06, 1, corpoSeco, 0.7));
  corpoSeco.traverse((m) => { if (m.isMesh) m.castShadow = true; });
  corpoSeco.position.copy(ARV).add(v3(-0.15, 0, 1.05)); corpoSeco.scale.setScalar(1.1);
  cena.add(corpoSeco);
}

// ---------------------------------------------------------------- casa de taipa
const casa = new THREE.Group(); casa.position.set(-8.5, 0, -5.5); casa.rotation.y = 0.5;
{
  const parede = std({ color: 0x4d3f33, roughness: 1 });
  const c = new THREE.Mesh(new THREE.BoxGeometry(4.5, 2.4, 3.5), parede); c.position.y = 1.2; casa.add(c);
  [-1, 1].forEach((s) => { const t = new THREE.Mesh(new THREE.BoxGeometry(5.4, 0.15, 2.5), std({ color: 0x2b2018, roughness: 1 })); t.position.set(0, 2.95, s * 0.95); t.rotation.x = s * 0.6; casa.add(t); });
  const jan = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.6), new THREE.MeshBasicMaterial({ color: 0xff9a3c })); jan.position.set(0.9, 1.4, 1.76); casa.add(jan);
  const porta = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 1.7), new THREE.MeshBasicMaterial({ color: 0x9a5520 })); porta.position.set(-0.8, 0.85, 1.76); casa.add(porta);
  const l = new THREE.PointLight(0xff8a35, 6, 9, 1.6); l.position.set(0.3, 1.3, 2.6); casa.add(l);
  casa.traverse((m) => { if (m.isMesh && m !== jan && m !== porta) { m.castShadow = true; m.receiveShadow = true; } });
}
cena.add(casa);

// ---------------------------------------------------------------- o homem (proporção real)
function criarHomem() {
  const roupa = std({ color: 0x1a1714, roughness: 0.85 });
  const calca = std({ color: 0x15171c, roughness: 0.9 });
  const pele = std({ color: 0x6a4a36, roughness: 0.7 });
  const palha = std({ color: 0x6b5634, roughness: 0.9 });
  const metal = std({ color: 0x4a4038, roughness: 0.4, metalness: 0.8 });
  const h = new THREE.Group();
  const membro = (r1, r2, c, mat) => { const g = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, c, 10), mat); g.geometry.translate(0, -c / 2, 0); return g; };
  // pernas
  const pernas = [-1, 1].map((s) => {
    const coxa = new THREE.Group(); coxa.position.set(0.09 * s, 0.92, 0);
    const c = membro(0.075, 0.06, 0.46, calca); coxa.add(c);
    const joelho = new THREE.Group(); joelho.position.y = -0.46; coxa.add(joelho);
    joelho.add(membro(0.058, 0.045, 0.44, calca));
    const pe = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.07, 0.24), roupa); pe.position.set(0, -0.46, 0.05); joelho.add(pe);
    h.add(coxa); return { coxa, joelho };
  });
  // tronco: camisa larga (lathe)
  const perfil = [[0.27, 0.42], [0.24, 0.6], [0.2, 0.85], [0.18, 1.0], [0.2, 1.25], [0.22, 1.4], [0.15, 1.49], [0.06, 1.53]].map(([x, y]) => new THREE.Vector2(x, y));
  const tronco = new THREE.Mesh(new THREE.LatheGeometry(perfil, 24), std({ color: 0x1d1915, roughness: 0.9, side: THREE.DoubleSide })); tronco.scale.z = 0.72; h.add(tronco);
  const pescoco = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.05, 0.1, 8), pele); pescoco.position.y = 1.55; h.add(pescoco);
  const cabeca = new THREE.Group(); cabeca.position.y = 1.67; h.add(cabeca);
  const cr = new THREE.Mesh(new THREE.SphereGeometry(0.1, 20, 16), pele); cr.scale.set(0.85, 1.05, 0.95); cabeca.add(cr);
  const nariz = new THREE.Mesh(new THREE.ConeGeometry(0.02, 0.05, 6), pele); nariz.rotation.x = Math.PI / 2; nariz.position.set(0, -0.01, 0.1); cabeca.add(nariz);
  // chapéu de palha gasto, aba larga e torta
  const copa = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.11, 0.1, 16), palha); copa.position.y = 0.1; cabeca.add(copa);
  const aba = new THREE.Mesh(new THREE.LatheGeometry([[0.09,0.06],[0.16,0.055],[0.23,0.035],[0.29,0.0],[0.31,-0.02]].map(([x,y])=>new THREE.Vector2(x,y)), 32), std({ color: 0x5a4a2e, roughness: 0.95, side: THREE.DoubleSide })); aba.rotation.x = 0.1; cabeca.add(aba);
  // braços
  const bracos = [-1, 1].map((s) => {
    const omb = new THREE.Group(); omb.position.set(0.21 * s, 1.4, 0);
    omb.add(membro(0.055, 0.045, 0.3, roupa));
    const cot = new THREE.Group(); cot.position.y = -0.3; omb.add(cot);
    cot.add(membro(0.042, 0.035, 0.27, roupa));
    const mao = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 8), pele); mao.position.y = -0.3; cot.add(mao);
    h.add(omb); return { omb, cot };
  });
  // lamparina
  const lamp = new THREE.Group(); lamp.position.y = -0.33; bracos[1].cot.add(lamp);
  const vidro = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.1, 12, 1, true), new THREE.MeshBasicMaterial({ color: 0xffb060, transparent: true, opacity: 0.55, side: THREE.DoubleSide }));
  vidro.position.y = -0.09;
  const tampa = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.05, 0.04, 10), metal); tampa.position.y = -0.03;
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.06, 0.04, 12), metal); base.position.y = -0.16;
  const chama = new THREE.Mesh(new THREE.ConeGeometry(0.016, 0.05, 8), new THREE.MeshBasicMaterial({ color: 0xffe2a0 })); chama.position.y = -0.09;
  const luz = new THREE.PointLight(0xff9240, 7, 10, 1.7); luz.position.y = -0.06;
  luz.castShadow = true; luz.shadow.mapSize.set(1024, 1024); luz.shadow.bias = -0.003; luz.shadow.camera.near = 0.05;
  lamp.add(vidro, tampa, base, chama, luz);
  h.traverse((m) => { if (m.isMesh && m !== vidro && m !== chama) { m.castShadow = true; m.receiveShadow = true; } });

  function pose({ passo = 0, curvado = 0.1, ergue = 0.6, olhaCima = 0 }) {
    pernas[0].coxa.rotation.x = -passo * 0.5; pernas[0].joelho.rotation.x = passo * 0.35;
    pernas[1].coxa.rotation.x = passo * 0.35; pernas[1].joelho.rotation.x = 0.15 + passo * 0.25;
    bracos[0].omb.rotation.set(passo * 0.35, 0, -0.08); bracos[0].cot.rotation.x = -0.2;
    bracos[1].omb.rotation.set(-ergue, 0, 0.12); bracos[1].cot.rotation.x = -0.35;
    lamp.rotation.x = ergue + 0.35;
    tronco.rotation.x = curvado; cabeca.rotation.x = curvado * 0.6 - olhaCima;
    cabeca.position.z = curvado * 0.15;
  }
  return { h, pose };
}
const homem = criarHomem(); cena.add(homem.h);

// ---------------------------------------------------------------- mato
{
  const r = semente(21), n = 9000;
  const g = new THREE.ConeGeometry(0.025, 0.5, 3); g.translate(0, 0.25, 0);
  const im = new THREE.InstancedMesh(g, std({ color: 0x232a1e, roughness: 1 }), n);
  const o = new THREE.Object3D();
  for (let i = 0; i < n; i++) {
    const x = (r() - 0.5) * 50, z = -30 + r() * 40;
    if (Math.abs(x + 0.5) < 0.9 && z > -7 && z < 3) { o.scale.set(0, 0, 0); } else o.scale.set(1, 0.4 + r() * 1.4, 1);
    o.position.set(x, 0, z); o.rotation.set((r() - 0.5) * 0.5, r() * 6, (r() - 0.5) * 0.5); o.updateMatrix(); im.setMatrixAt(i, o.matrix);
  }
  im.receiveShadow = true; cena.add(im);
}

// ---------------------------------------------------------------- névoa rasteira
const texN = texNevoa();
const nevoas = [];
{
  const r = semente(4);
  for (let i = 0; i < 60; i++) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(14, 3.5), new THREE.MeshBasicMaterial({ map: texN, color: 0x6a78a8, transparent: true, opacity: 0.12, depthWrite: false, fog: false }));
    m.position.set((r() - 0.5) * 40, 0.3 + r() * 1.2, -30 + r() * 34); cena.add(m); nevoas.push(m);
  }
}

// raios de lua atravessando os galhos (aditivos)
const raios = new THREE.Group(); cena.add(raios);
{
  const c = document.createElement('canvas'); c.width = 64; c.height = 256;
  const g = c.getContext('2d'); const gr = g.createLinearGradient(0, 0, 0, 256);
  gr.addColorStop(0, 'rgba(255,255,255,0.0)'); gr.addColorStop(0.25, 'rgba(255,255,255,0.9)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 64, 256);
  const gx = g.createLinearGradient(0, 0, 64, 0); gx.addColorStop(0, 'rgba(0,0,0,1)'); gx.addColorStop(0.5, 'rgba(0,0,0,0)'); gx.addColorStop(1, 'rgba(0,0,0,1)');
  g.globalCompositeOperation = 'destination-out'; g.fillStyle = gx; g.fillRect(0, 0, 64, 256);
  const tx = new THREE.CanvasTexture(c);
  const r = semente(12);
  for (let i = 0; i < 7; i++) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(0.8 + r() * 1.5, 16), new THREE.MeshBasicMaterial({ map: tx, color: 0x6f7fc0, transparent: true, opacity: 0.09 + r() * 0.07, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, side: THREE.DoubleSide }));
    m.position.set(-3 + r() * 6, 5, -8 + (r() - 0.5) * 3);
    m.rotation.z = -0.25 + (r() - 0.5) * 0.25; m.rotation.y = (r() - 0.5) * 0.5;
    raios.add(m);
  }
}

// partículas: chuva fina e esporos flutuando
const esporos = new THREE.Points(new THREE.BufferGeometry(), new THREE.PointsMaterial({ color: 0xb0b8ff, size: 0.035, transparent: true, opacity: 0.7, depthWrite: false }));
{ const r = semente(3), n = 1500, p = new Float32Array(n * 3); for (let i = 0; i < n; i++) p.set([(r() - 0.5) * 30, r() * 8, -20 + r() * 26], i * 3); esporos.geometry.setAttribute('position', new THREE.BufferAttribute(p, 3)); }
cena.add(esporos);

// ---------------------------------------------------------------- luzes
cena.add(new THREE.HemisphereLight(0x2a3560, 0x070605, 0.2));
const lua = new THREE.DirectionalLight(0x9aa8ff, 2.2); // contraluz: a lua atrás da árvore
lua.position.copy(LUA_DIR).multiplyScalar(40).add(v3(0, 0, -8)); lua.target.position.set(0, 0, 0);
lua.castShadow = true; lua.shadow.mapSize.set(2048, 2048);
Object.assign(lua.shadow.camera, { left: -20, right: 20, top: 20, bottom: -20, near: 1, far: 100 });
lua.shadow.bias = -0.0006; lua.shadow.normalBias = 0.03;
cena.add(lua, lua.target);
const recorte = new THREE.DirectionalLight(0x6070c0, 0.8); recorte.position.set(-6, 4, -14); cena.add(recorte);

// ---------------------------------------------------------------- pós: pincel + cor
const composer = new EffectComposer(renderer);
composer.setSize(L, A);
composer.addPass(new RenderPass(cena, cam));
composer.addPass(new UnrealBloomPass(new THREE.Vector2(L, A), 0.65, 0.7, 0.8));
// Kuwahara: média da região de menor variação → manchas de tinta com bordas preservadas
const pincel = new ShaderPass({
  uniforms: { tDiffuse: { value: null }, res: { value: new THREE.Vector2(L, A) }, raio: { value: 5 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  fragmentShader: `uniform sampler2D tDiffuse; uniform vec2 res; uniform int raio; varying vec2 vUv;
    void main(){
      vec2 px = 2.0 / res;
      float w1 = fract(sin(dot(floor(vUv*vec2(320.,180.)), vec2(12.99,78.23)))*43758.5);
      float w2 = fract(sin(dot(floor(vUv*vec2(180.,320.)), vec2(39.34,11.13)))*24634.6);
      vec2 uv = vUv + (vec2(w1, w2) - 0.5) * px * 1.5;
      vec3 m[4]; vec3 s[4];
      for (int k = 0; k < 4; k++) { m[k] = vec3(0.); s[k] = vec3(0.); }
      for (int j = 0; j <= 5; j++) for (int i = 0; i <= 5; i++) {
        vec3 c;
        c = texture2D(tDiffuse, uv + vec2(float(-i), float(-j)) * px).rgb; m[0] += c; s[0] += c*c;
        c = texture2D(tDiffuse, uv + vec2(float(i), float(-j)) * px).rgb; m[1] += c; s[1] += c*c;
        c = texture2D(tDiffuse, uv + vec2(float(i), float(j)) * px).rgb; m[2] += c; s[2] += c*c;
        c = texture2D(tDiffuse, uv + vec2(float(-i), float(j)) * px).rgb; m[3] += c; s[3] += c*c;
      }
      float n = 36.0, best = 1e9; vec3 cor = vec3(0.);
      for (int k = 0; k < 4; k++) {
        vec3 mm = m[k] / n; vec3 vv = abs(s[k] / n - mm*mm);
        float v = vv.r + vv.g + vv.b;
        if (v < best) { best = v; cor = mm; }
      }
      gl_FragColor = vec4(cor, 1.);
    }`,
});
composer.addPass(pincel);
const grade = new ShaderPass({
  uniforms: { tDiffuse: { value: null }, t: { value: 0 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  fragmentShader: `uniform sampler2D tDiffuse; uniform float t; varying vec2 vUv;
    float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)) + t) * 43758.5453); }
    float ruido(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
      return mix(mix(h(i),h(i+vec2(1,0)),f.x), mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x), f.y); }
    void main(){
      vec3 c = texture2D(tDiffuse, vUv).rgb;
      float l = dot(c, vec3(0.299,0.587,0.114));
      c = mix(c * vec3(0.78,0.9,1.15), c, smoothstep(0.05, 0.5, l));      // sombras azul-petróleo
      c = mix(c, c * vec3(1.12,0.98,0.82), smoothstep(0.4, 0.9, l));      // luzes quentes
      // textura de tela / pincelada
      float tela = ruido(vUv * vec2(480., 270.)) * 0.6 + ruido(vUv * vec2(60., 180.)) * 0.4;
      c *= 0.93 + tela * 0.12;
      vec2 d = vUv - 0.5; d.x *= 1.2;
      c *= 1.0 - smoothstep(0.3, 0.8, length(d)) * 0.8;
      c += (h(vUv * 900.) - 0.5) * 0.02;
      gl_FragColor = vec4(c, 1.);
    }`,
});
composer.addPass(grade);
composer.addPass(new OutputPass());

// ---------------------------------------------------------------- planos
const PLANOS = {
  // 1: aberto — o homem pequeno no caminho, a árvore gigante contra a lua
  1: () => {
    homem.h.position.set(-1.6, 0, 0.5); homem.h.rotation.y = Math.PI * 0.97; homem.pose({ passo: 0.6, ergue: 0.5 });
    cam.fov = 42; cam.position.set(1.2, 1.5, 8.5); cam.lookAt(-0.6, 4.2, -8);
    corpoSeco.visible = false; dedos.visible = false;
  },
  // 2: por cima do ombro — ele parado diante da árvore, lamparina erguida
  2: () => {
    homem.h.position.set(-0.7, 0, -2.6); homem.h.rotation.y = Math.PI + 0.12; homem.pose({ ergue: 1.0, curvado: 0.05, olhaCima: 0.35 });
    cam.fov = 44; cam.position.set(-2.1, 1.45, 0.2); cam.lookAt(0.2, 3.4, -8);
    corpoSeco.visible = false; dedos.visible = false;
  },
  // 3: rosto sob a aba do chapéu, luz da lamparina por baixo; raízes se erguendo à frente
  3: () => {
    homem.h.position.set(-0.7, 0, -2.8); homem.h.rotation.y = Math.PI + 0.1; homem.pose({ ergue: 0.9, curvado: 0.12, olhaCima: 0.2 });
    cam.fov = 40; cam.position.set(-0.1, 0.3, 1.9); cam.lookAt(-0.5, 1.6, -4);
    corpoSeco.visible = false; dedos.visible = true;
  },
  // 4: a revelação — o corpo seco fundido no tronco, olhos de brasa
  4: () => {
    homem.h.position.set(-0.9, 0, -4.6); homem.h.rotation.y = Math.PI + 0.25; homem.pose({ ergue: 1.2, olhaCima: 0.45 });
    cam.fov = 34; cam.position.set(-2.0, 1.2, -3.0); cam.lookAt(-0.2, 3.0, -7.0);
    corpoSeco.visible = true; dedos.visible = false;
  },
};

function render(n) {
  PLANOS[n]();
  cam.updateProjectionMatrix();
  nevoas.forEach((m) => m.quaternion.copy(cam.quaternion));
  grade.uniforms.t.value = n;
  composer.render();
}
window.CENA = { L, A, plano: render, tempo: (n) => render(Math.max(1, Math.min(4, Math.round(n)))) };
if (!window.__CAPTURA) render(1);
