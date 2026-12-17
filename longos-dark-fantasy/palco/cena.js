// Teste Corpo-Seco (15 s, 1920×1080): André anda até a árvore seca com a lamparina,
// close de medo, as raízes se mexem em direção a ele. Sem vozes (a Muse coloca depois).
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { criarCenario, ARVORE } from './cenario.js';
import { criarAndre } from './personagem.js';
import { lerp, suave, clamp01 } from './util.js';

const L = 1920, A = 1080, FPS = 24, DUR = 15;

const canvas = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1);
renderer.setSize(L, A, false);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;

const cena = new THREE.Scene();
cena.fog = new THREE.FogExp2(0x0d1026, 0.034);
const cam = new THREE.PerspectiveCamera(38, L / A, 0.05, 200);

const cenario = criarCenario(cena);
const andre = criarAndre();
cena.add(andre.raiz);

// pós: brilho nas luzes, vinheta, grão, tom frio nas sombras, fade
const composer = new EffectComposer(renderer);
composer.setSize(L, A);
composer.addPass(new RenderPass(cena, cam));
composer.addPass(new UnrealBloomPass(new THREE.Vector2(L, A), 0.45, 0.5, 0.86));
const grade = new ShaderPass({
  uniforms: { tDiffuse: { value: null }, uT: { value: 0 }, uFade: { value: 1 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  fragmentShader: `uniform sampler2D tDiffuse; uniform float uT; uniform float uFade; varying vec2 vUv;
    float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)) + uT*7.13) * 43758.5453); }
    void main(){
      vec3 c = texture2D(tDiffuse, vUv).rgb;
      float l = dot(c, vec3(0.299,0.587,0.114));
      c = mix(c, c * vec3(0.82,0.88,1.18), (1.0 - smoothstep(0.0, 0.35, l)) * 0.6); // sombras índigo
      vec2 d = vUv - 0.5; d.x *= 1.25;
      c *= 1.0 - smoothstep(0.32, 0.85, length(d)) * 0.75;                         // vinheta
      c += (h(vUv * 1000.0) - 0.5) * 0.025;                                         // grão
      gl_FragColor = vec4(c * uFade, 1.0);
    }`,
});
composer.addPass(grade);
composer.addPass(new OutputPass());

// ---- roteiro de movimento -----------------------------------------------
const INI = new THREE.Vector3(-3.4, 0, 1.0);
const PARA = new THREE.Vector3(1.7, 0, -1.6);
const anguloPara = (de, para) => Math.atan2(para.x - de.x, para.z - de.z);
const virar = (a, b, k) => { let d = b - a; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return a + d * k; };

function posAndre(t) {
  const k = suave(0.3, 5.3, t) * 0.25 + clamp01((t - 0.3) / 5.0) * 0.75; // anda quase constante
  const p = INI.clone().lerp(PARA, Math.min(1, k));
  // passo para trás no fim
  const tras = suave(11.6, 12.6, t) * 0.55;
  const dir = PARA.clone().sub(ARVORE).setY(0).normalize();
  return p.add(dir.multiplyScalar(tras));
}

function estado(t) {
  const anda = t < 5.4 ? suave(0.1, 0.6, t) * (1 - suave(4.9, 5.4, t)) : 0;
  const fase = t * 7.2;
  const p = posAndre(t);
  const yAnda = anguloPara(INI, PARA);
  const yArv = anguloPara(PARA, ARVORE);
  const yaw = virar(yAnda, yArv, suave(5.0, 5.9, t));
  const medo = suave(6.6, 7.8, t) * 0.75 + suave(10.5, 12.0, t) * 0.25;
  const recua = suave(11.6, 12.0, t) * (1 - suave(12.4, 12.9, t));
  return { p, yaw, anda, fase, medo, recua };
}

const v3 = (x, y, z) => new THREE.Vector3(x, y, z);

function camera(t, e) {
  const cabeca = e.p.clone().add(v3(0, 1.45, 0));
  if (t < 6.0) { // plano aberto acompanhando
    const k = suave(0, 6, t);
    cam.fov = 38;
    cam.position.copy(v3(-1.6, 2.3, 6.6).lerp(v3(3.4, 2.0, 3.6), k));
    const alvo = cabeca.clone().lerp(ARVORE.clone().add(v3(0, 2.6, 0)), 0.35 + 0.15 * k);
    alvo.y -= 0.4;
    cam.lookAt(alvo);
  } else if (t < 9.6) { // close do rosto, vindo do lado da árvore
    const k = suave(6.0, 9.6, t);
    cam.fov = 32;
    const paraArv = ARVORE.clone().sub(e.p).setY(0).normalize();
    const lado = v3(-paraArv.z, 0, paraArv.x);
    const d = lerp(2.4, 1.8, k);
    cam.position.copy(cabeca).add(paraArv.multiplyScalar(d)).add(lado.multiplyScalar(0.55)).add(v3(0, -0.05, 0));
    cam.lookAt(cabeca.clone().add(v3(0, -0.02, 0)));
  } else { // câmera baixa entre as raízes, olhando para ele
    const k = suave(9.6, 15, t);
    cam.fov = 42;
    const daArv = e.p.clone().sub(ARVORE).setY(0).normalize();
    const lado = v3(-daArv.z, 0, daArv.x);
    cam.position.copy(ARVORE).add(daArv.clone().multiplyScalar(lerp(0.5, 0.8, k))).add(lado.multiplyScalar(-1.0)).setY(lerp(0.28, 0.36, k));
    cam.lookAt(e.p.clone().add(v3(0, lerp(0.55, 0.8, k), 0)));
  }
  cam.updateProjectionMatrix();
}

function quadro(t) {
  const e = estado(t);
  andre.raiz.position.copy(e.p);
  andre.raiz.rotation.y = e.yaw;
  andre.pose({ fase: e.fase, anda: e.anda, medo: e.medo, t, recua: e.recua });
  // lamparina falha quando as raízes chegam perto
  if (t > 12.8) {
    const falha = Math.sin(t * 47) > 0.55 || (t > 14.0 && Math.sin(t * 23) > 0);
    andre.luz.intensity *= falha ? 0.25 : 1;
  }
  const cresce = suave(9.9, 14.2, t);
  cenario.raizesVivas(cresce, e.p.clone(), t);
  camera(t, e);
  cenario.atualizar(t, cam);
  grade.uniforms.uT.value = t;
  grade.uniforms.uFade.value = suave(0, 0.8, t) * (1 - suave(14.3, 15, t));
  composer.render();
}

window.CENA = { L, A, FPS, DUR, quadroEm: (i) => quadro(i / FPS), tempo: (t) => quadro(t) };

if (!window.__CAPTURA) {
  const t0 = performance.now();
  renderer.setAnimationLoop(() => quadro(((performance.now() - t0) / 1000) % DUR));
}
