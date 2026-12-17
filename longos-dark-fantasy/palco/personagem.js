// André — personagem de cabeça grande (estilo 3D estilizado), feito só com código.
// Descrição fixa: homem de ~30 anos, pele morena, cabelo preto em mechas,
// camisa xadrez verde-musgo gasta, calça jeans, botina marrom, lamparina na mão direita.
import * as THREE from 'three';
import { texXadrez, texJeans } from './util.js';

const std = (o) => new THREE.MeshStandardMaterial(o);

function sombra(o) { o.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); return o; }

export function criarAndre() {
  const pele = std({ color: 0xb27a55, roughness: 0.62 });
  const pele2 = std({ color: 0x9a6446, roughness: 0.7 });
  const cabelo = std({ color: 0x17110c, roughness: 0.45 });
  const camisa = std({ map: texXadrez(), roughness: 0.9 });
  const jeans = std({ map: texJeans(), roughness: 0.95 });
  const couro = std({ color: 0x4a2e1a, roughness: 0.55 });
  const metal = std({ color: 0x5b5146, roughness: 0.35, metalness: 0.8 });

  const raiz = new THREE.Group();
  const corpo = new THREE.Group(); // tudo que balança ao andar
  raiz.add(corpo);

  // pernas (pivô no quadril)
  const pernas = [-1, 1].map((s) => {
    const piv = new THREE.Group(); piv.position.set(0.11 * s, 0.6, 0);
    const p = new THREE.Mesh(new THREE.CapsuleGeometry(0.1, 0.36, 6, 14), jeans); p.position.y = -0.25;
    const bota = new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 0.12, 6, 12), couro);
    bota.rotation.x = Math.PI / 2; bota.position.set(0, -0.53, 0.05); bota.scale.set(1.15, 1, 0.8);
    piv.add(p, bota); corpo.add(piv); return piv;
  });

  // tronco
  const quadril = new THREE.Mesh(new THREE.SphereGeometry(0.21, 20, 14), jeans); quadril.position.y = 0.6; quadril.scale.set(1.05, 0.7, 0.8); corpo.add(quadril);
  const tronco = new THREE.Mesh(new THREE.CapsuleGeometry(0.23, 0.26, 8, 20), camisa);
  tronco.position.y = 0.84; tronco.scale.set(1, 1, 0.78);
  const cinto = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.03, 8, 24), couro);
  cinto.rotation.x = Math.PI / 2; cinto.position.y = 0.6; cinto.scale.set(1.1, 0.85, 1);
  const fivela = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.05, 0.02), metal); fivela.position.set(0, 0.6, 0.165);
  const gola = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.035, 8, 20), camisa);
  gola.rotation.x = Math.PI / 2; gola.position.y = 1.06;
  const pescoco = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.085, 0.14, 12), pele); pescoco.position.y = 1.1;
  const botoes = [0.95, 0.85, 0.75].map((y) => { const b = new THREE.Mesh(new THREE.SphereGeometry(0.012, 6, 6), std({ color: 0xd8cfb8 })); b.position.set(0, y, 0.175); return b; });
  corpo.add(tronco, cinto, fivela, gola, pescoco, ...botoes);

  // braços (pivô no ombro)
  const bracos = [-1, 1].map((s) => {
    const piv = new THREE.Group(); piv.position.set(0.25 * s, 0.98, 0);
    const ombro = new THREE.Mesh(new THREE.SphereGeometry(0.095, 14, 12), camisa);
    const manga = new THREE.Mesh(new THREE.CapsuleGeometry(0.08, 0.2, 6, 12), camisa); manga.position.y = -0.13;
    piv.add(ombro);
    const ante = new THREE.Mesh(new THREE.CapsuleGeometry(0.062, 0.14, 6, 12), pele); ante.position.y = -0.32;
    const mao = new THREE.Mesh(new THREE.SphereGeometry(0.07, 14, 12), pele); mao.position.y = -0.44; mao.scale.set(1, 1.1, 0.85);
    piv.add(manga, ante, mao); piv.rotation.z = 0.1 * s; corpo.add(piv); return piv;
  });

  // lamparina na mão direita
  const lamp = new THREE.Group(); lamp.position.set(0, -0.5, 0);
  const alca = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.008, 6, 16, Math.PI), metal); alca.position.y = 0.0;
  const tampa = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.07, 0.05, 12), metal); tampa.position.y = -0.04;
  const vidro = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.13, 14, 1, true),
    new THREE.MeshStandardMaterial({ color: 0xffd9a0, transparent: true, opacity: 0.25, roughness: 0.1, emissive: 0xff9a40, emissiveIntensity: 0.6, side: THREE.DoubleSide }));
  vidro.position.y = -0.13;
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.08, 0.06, 14), metal); base.position.y = -0.22;
  const chama = new THREE.Mesh(new THREE.ConeGeometry(0.022, 0.07, 10), new THREE.MeshBasicMaterial({ color: 0xffd27a }));
  chama.position.y = -0.13;
  const luz = new THREE.PointLight(0xff9a45, 5, 9, 1.6);
  luz.castShadow = true; luz.shadow.mapSize.set(512, 512); luz.shadow.bias = -0.004; luz.shadow.camera.near = 0.1;
  luz.position.y = -0.1;
  lamp.add(alca, tampa, vidro, base, chama, luz);
  bracos[1].add(lamp);

  // cabeça
  const cabeca = new THREE.Group(); cabeca.position.y = 1.44; corpo.add(cabeca);
  const cranio = new THREE.Mesh(new THREE.SphereGeometry(0.42, 40, 32), pele); cranio.scale.set(1, 0.97, 0.95);
  const orelhas = [-1, 1].map((s) => { const o = new THREE.Mesh(new THREE.SphereGeometry(0.075, 12, 10), pele); o.position.set(0.4 * s, -0.03, 0); o.scale.set(0.6, 1, 0.8); return o; });
  const nariz = new THREE.Mesh(new THREE.SphereGeometry(0.04, 14, 12), pele); nariz.position.set(0, -0.07, 0.405); nariz.scale.set(1, 0.8, 0.9);
  const barba = new THREE.Mesh(new THREE.SphereGeometry(0.425, 32, 16, 0, Math.PI * 2, Math.PI * 0.62, Math.PI * 0.3),
    new THREE.MeshStandardMaterial({ color: 0x2a1c14, transparent: true, opacity: 0.32, roughness: 1 }));
  barba.scale.set(1, 0.97, 0.95);
  cabeca.add(cranio, nariz, ...orelhas);

  // olhos
  const olhos = [-1, 1].map((s) => {
    const g = new THREE.Group(); g.position.set(0.15 * s, 0.02, 0.355);
    const branco = new THREE.Mesh(new THREE.SphereGeometry(0.085, 20, 16), std({ color: 0xf2ece2, roughness: 0.3 }));
    branco.scale.set(0.95, 1.15, 0.5);
    const iris = new THREE.Mesh(new THREE.SphereGeometry(0.046, 18, 14), std({ color: 0x3b2414, roughness: 0.25 }));
    iris.position.z = 0.03; iris.scale.set(1, 1.1, 0.5);
    const pupila = new THREE.Mesh(new THREE.SphereGeometry(0.022, 12, 10), std({ color: 0x050302, roughness: 0.2 }));
    pupila.position.z = 0.052; pupila.scale.set(1, 1.1, 0.4);
    const brilho = new THREE.Mesh(new THREE.SphereGeometry(0.014, 8, 8), new THREE.MeshBasicMaterial({ color: 0xffffff }));
    brilho.position.set(0.016, 0.02, 0.06);
    g.add(branco, iris, pupila, brilho);
    cabeca.add(g);
    return { g, iris, pupila, brilho };
  });
  const sobr = [-1, 1].map((s) => {
    const m = new THREE.Mesh(new THREE.CapsuleGeometry(0.022, 0.1, 4, 8), cabelo);
    m.rotation.z = Math.PI / 2; m.position.set(0.15 * s, 0.15, 0.375); return m;
  });
  const boca = new THREE.Mesh(new THREE.SphereGeometry(0.05, 16, 12), std({ color: 0x3a1412, roughness: 0.6 }));
  boca.position.set(0, -0.19, 0.375); boca.scale.set(1.3, 0.22, 0.4);
  cabeca.add(...sobr, boca);

  // cabelo: volume no topo e na nuca + franja em mechas achatadas caindo na testa
  const touca = new THREE.Mesh(new THREE.SphereGeometry(0.452, 40, 24, 0, Math.PI * 2, 0, Math.PI * 0.5), cabelo);
  touca.rotation.x = -0.42; touca.position.set(0, 0.03, -0.03); touca.scale.set(1.02, 1.05, 1.02);
  cabeca.add(touca);
  const r = (i) => Math.sin(i * 91.7) * 0.5 + 0.5;
  for (let i = 0; i < 9; i++) { // franja
    const a = -0.9 + (i / 8) * 1.8;
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 10), cabelo);
    m.scale.set(0.55, 0.32, 1.2);
    m.position.set(Math.sin(a) * 0.36, 0.25 + r(i) * 0.03 - Math.abs(a) * 0.05, Math.cos(a) * 0.3);
    m.rotation.set(-0.9 - r(i + 2) * 0.3, a, (r(i + 5) - 0.5) * 0.5);
    cabeca.add(m);
  }
  for (let i = 0; i < 14; i++) { // textura de mechas no topo
    const a = (i / 14) * Math.PI * 2, el = 0.9 + r(i + 9) * 0.4;
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), cabelo);
    m.scale.set(0.5, 0.3, 1.1);
    m.position.set(Math.sin(a) * Math.cos(el) * 0.42, Math.sin(el) * 0.44 + 0.02, Math.cos(a) * Math.cos(el) * 0.42 - 0.05);
    m.lookAt(new THREE.Vector3(Math.sin(a) * 2, -1, Math.cos(a) * 2 - 0.5));
    cabeca.add(m);
  }
  const costeletas = [-1, 1].map((s) => { const c = new THREE.Mesh(new THREE.CapsuleGeometry(0.03, 0.1, 4, 8), cabelo); c.position.set(0.39 * s, 0.07, 0.08); c.rotation.z = 0.15 * s; return c; });
  cabeca.add(...costeletas);

  sombra(raiz);
  cabeca.traverse((m) => { if (m.isMesh) m.receiveShadow = false; });
  const preench = new THREE.PointLight(0xffa868, 0.0, 2.2, 2); preench.position.set(0.25, -0.35, 0.7); cabeca.add(preench);
  barba.castShadow = false;
  [vidro, chama].forEach((m) => { m.castShadow = false; });

  // ---- pose -------------------------------------------------------------
  // fase: ciclo de passo; anda: 0..1; medo: 0..1; t: tempo (tremor, piscar, chama)
  function pose({ fase = 0, anda = 0, medo = 0, t = 0, olhar = 0, recua = 0 }) {
    const s = Math.sin(fase);
    pernas[0].rotation.x = s * 0.55 * anda - recua * 0.35;
    pernas[1].rotation.x = -s * 0.55 * anda + recua * 0.2;
    bracos[0].rotation.x = -s * 0.45 * anda + medo * 0.35;
    bracos[0].rotation.z = -0.1 - medo * 0.15;
    // braço da lamparina erguido à frente; com medo, levanta mais
    bracos[1].rotation.x = -0.75 - medo * 0.45 + s * 0.08 * anda;
    lamp.rotation.x = -bracos[1].rotation.x; // lamparina fica de pé
    corpo.position.y = Math.abs(Math.cos(fase)) * 0.035 * anda;
    corpo.rotation.x = 0.05 * anda - medo * 0.08 - recua * 0.1;

    const trem = medo * 0.012;
    cabeca.rotation.set(-medo * 0.12 + Math.sin(t * 37) * trem, olhar + Math.sin(t * 29) * trem, Math.sin(t * 2.1) * 0.03 * (1 - medo));
    corpo.position.x = Math.sin(t * 41) * trem * 0.6;

    // olhos arregalam, pupila encolhe, sobrancelha sobe por dentro, boca abre
    const pisca = (t % 3.7 < 0.12 && medo < 0.5) ? 0.12 : 1;
    olhos.forEach((o) => {
      o.g.scale.set(1 + medo * 0.12, (1 + medo * 0.25) * pisca, 1);
      o.pupila.scale.set(1 - medo * 0.45, 1.1 - medo * 0.5, 0.4);
      o.iris.scale.set(1 - medo * 0.15, 1.1 - medo * 0.15, 0.5);
    });
    sobr[0].rotation.z = Math.PI / 2 - medo * 0.45; sobr[1].rotation.z = Math.PI / 2 + medo * 0.45;
    sobr.forEach((m) => { m.position.y = 0.15 + medo * 0.05; });
    boca.scale.set(1.3 - medo * 0.4, 0.22 + medo * 0.75, 0.4);

    // chama tremendo
    const f = 0.75 + 0.15 * Math.sin(t * 13.1) + 0.1 * Math.sin(t * 31.7 + 1.3) + 0.06 * Math.sin(t * 71.3);
    chama.scale.set(1, f, 1);
    luz.intensity = 4.2 * f;
    preench.intensity = 0.9 * f;
  }

  return { raiz, pose, cabeca, luz, lamp, preench };
}
