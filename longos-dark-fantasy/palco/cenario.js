// Quintal do interior à noite: casa de tábuas, árvore seca, raízes vivas,
// bananeira, cerca, mato, neblina, chuva fina e vaga-lumes.
import * as THREE from 'three';
import { semente, texTerra, texMadeira, texCasca, texTelha, texNevoa } from './util.js';

const std = (o) => new THREE.MeshStandardMaterial(o);
const sombra = (m, c = true, r = true) => { m.traverse((o) => { if (o.isMesh) { o.castShadow = c; o.receiveShadow = r; } }); return m; };

export const ARVORE = new THREE.Vector3(4.2, 0, -4.2);

export function criarCenario(cena) {
  const r = semente(7);
  const anim = []; // funções (t) => void

  // ---- céu e fundo --------------------------------------------------------
  const ceu = new THREE.Mesh(new THREE.SphereGeometry(80, 32, 16), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: {},
    vertexShader: 'varying vec3 p; void main(){ p = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `varying vec3 p;
      void main(){
        float h = clamp(p.y*1.6+0.05, 0., 1.);
        vec3 c = mix(vec3(0.10,0.11,0.22), vec3(0.015,0.018,0.05), h);
        vec3 lua = normalize(vec3(0.35,0.42,-0.84));
        float d = dot(p, lua);
        c += vec3(0.55,0.6,0.9) * smoothstep(0.9985, 0.9992, d) * 1.6;   // disco da lua
        c += vec3(0.20,0.22,0.40) * pow(max(d,0.), 60.) * 0.9;           // halo
        gl_FragColor = vec4(c, 1.);
      }`,
  }));
  cena.add(ceu);

  // silhueta da mata no fundo (cartões em camadas)
  for (let camada = 0; camada < 3; camada++) {
    const dist = 26 + camada * 9;
    const forma = new THREE.Shape();
    forma.moveTo(-60, -2);
    for (let x = -60; x <= 60; x += 1.5) forma.lineTo(x, 3 + camada * 1.6 + Math.sin(x * 0.37 + camada) * 1.2 + r() * 2.2 + (r() < 0.08 ? 3 : 0));
    forma.lineTo(60, -2);
    const m = new THREE.Mesh(new THREE.ShapeGeometry(forma), new THREE.MeshBasicMaterial({ color: new THREE.Color().setHSL(0.66, 0.35, 0.03 + camada * 0.018), fog: false }));
    m.position.set(0, 0, -dist);
    cena.add(m);
  }

  // ---- chão ---------------------------------------------------------------
  const terra = texTerra([10, 10]);
  const chao = new THREE.Mesh(new THREE.PlaneGeometry(70, 70, 120, 120), std({ map: terra, roughness: 0.95, color: 0x9a8b78 }));
  chao.rotation.x = -Math.PI / 2;
  const pos = chao.geometry.attributes.position;
  for (let i = 0; i < pos.count; i++) { // ondulações e poças rasas
    const x = pos.getX(i), y = pos.getY(i);
    pos.setZ(i, Math.sin(x * 0.7) * Math.cos(y * 0.5) * 0.05 + Math.sin(x * 2.3 + y * 1.7) * 0.015);
  }
  chao.geometry.computeVertexNormals();
  chao.receiveShadow = true;
  cena.add(chao);

  // poças que refletem a lua
  const poca = std({ color: 0x0b0e1a, roughness: 0.3, metalness: 0.5 });
  [[0.6, -1.4, 0.9], [2.6, 0.6, 0.6], [-2, 1.5, 0.7], [5.6, -1.6, 0.8]].forEach(([x, z, s]) => {
    const p = new THREE.Mesh(new THREE.CircleGeometry(s, 24), poca);
    p.rotation.x = -Math.PI / 2; p.position.set(x, 0.035, z); p.scale.set(1.4, 0.8, 1); p.receiveShadow = true;
    cena.add(p);
  });

  // ---- casa de tábuas -----------------------------------------------------
  const casa = new THREE.Group(); casa.position.set(-6.2, 0, -3.4); casa.rotation.y = 0.35;
  const parede = std({ map: texMadeira('#3f6f73', [2, 1]), roughness: 0.85 });
  const madeira = std({ map: texMadeira('#5a4330', [1, 1]), roughness: 0.9 });
  const corpoCasa = new THREE.Mesh(new THREE.BoxGeometry(5, 2.8, 4), parede); corpoCasa.position.y = 1.4 + 0.25;
  const base = new THREE.Mesh(new THREE.BoxGeometry(5.3, 0.3, 4.3), std({ color: 0x55504a, roughness: 1 })); base.position.y = 0.12;
  casa.add(corpoCasa, base);
  // telhado de duas águas
  const telha = std({ map: texTelha([5, 3]), roughness: 0.8 });
  [-1, 1].forEach((s) => {
    const t = new THREE.Mesh(new THREE.BoxGeometry(6.2, 0.12, 2.75), telha);
    t.position.set(0, 3.55, s * 1.1); t.rotation.x = s * 0.55; casa.add(t);
  });
  const oitao = new THREE.Shape(); oitao.moveTo(-2, 0); oitao.lineTo(0, 1.25); oitao.lineTo(2, 0);
  [-1, 1].forEach((s) => {
    const o = new THREE.Mesh(new THREE.ShapeGeometry(oitao), parede);
    o.position.set(s * 2.5, 3.05, 0); o.rotation.y = s * Math.PI / 2; casa.add(o);
  });
  // varanda na frente (+z)
  const piso = new THREE.Mesh(new THREE.BoxGeometry(5, 0.12, 1.6), madeira); piso.position.set(0, 0.3, 2.8); casa.add(piso);
  [-2.3, -0.8, 0.8, 2.3].forEach((x) => { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 2.6, 8), madeira); p.position.set(x, 1.6, 3.5); casa.add(p); });
  const telhaV = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.1, 1.9), telha); telhaV.position.set(0, 2.95, 2.8); telhaV.rotation.x = 0.18; casa.add(telhaV);
  // porta e janela acesa
  const porta = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.9, 0.08), madeira); porta.position.set(-1.1, 1.3, 2.01); casa.add(porta);
  const janelaLuz = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.8), new THREE.MeshBasicMaterial({ color: 0xffa64d }));
  janelaLuz.position.set(1.0, 1.75, 2.02); casa.add(janelaLuz);
  [[1.0, 2.17, 1.05, 0.08], [1.0, 1.33, 1.05, 0.08], [0.53, 1.75, 0.08, 0.92], [1.47, 1.75, 0.08, 0.92], [1.0, 1.75, 0.05, 0.8], [1.0, 1.75, 0.9, 0.05]]
    .forEach(([x, y, w, h]) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.06), madeira); b.position.set(x, y, 2.05); casa.add(b); });
  const luzJanela = new THREE.PointLight(0xff9440, 3.2, 7, 1.8); luzJanela.position.set(1.0, 1.8, 2.6); casa.add(luzJanela);
  // banco e balde na varanda
  const banco = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.08, 0.35), madeira); banco.position.set(-0.2, 0.75, 2.4); casa.add(banco);
  const balde = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.13, 0.32, 14), std({ color: 0x6d6a62, metalness: 0.6, roughness: 0.4 })); balde.position.set(2.0, 0.52, 3.0); casa.add(balde);
  sombra(casa);
  janelaLuz.castShadow = false;
  cena.add(casa);
  anim.push((t) => { luzJanela.intensity = 3.0 + Math.sin(t * 9.3) * 0.15 + Math.sin(t * 23.1) * 0.1; });

  // ---- árvore seca --------------------------------------------------------
  const casca = std({ map: texCasca([2, 3]), roughness: 0.95, color: 0x8a8079 });
  const arvore = new THREE.Group(); arvore.position.copy(ARVORE);
  const ra = semente(99);
  function galho(ini, dir, comp, raio, nivel) {
    const fim = ini.clone().add(dir.clone().multiplyScalar(comp));
    const g = new THREE.Mesh(new THREE.CylinderGeometry(raio * 0.62, raio, comp, 10, 3), casca);
    g.position.copy(ini).add(fim).multiplyScalar(0.5);
    g.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
    arvore.add(g);
    const no = new THREE.Mesh(new THREE.SphereGeometry(raio * 0.64, 10, 8), casca); no.position.copy(fim); arvore.add(no);
    if (nivel <= 0 || raio < 0.03) return;
    const n = nivel > 3 ? 2 : 2 + (ra() < 0.5 ? 1 : 0);
    for (let i = 0; i < n; i++) {
      const nd = dir.clone().add(new THREE.Vector3((ra() - 0.5) * 1.6, (ra() - 0.2) * 0.9, (ra() - 0.5) * 1.6)).normalize();
      if (nd.y < -0.1) nd.y = 0.1;
      galho(fim, nd.normalize(), comp * (0.62 + ra() * 0.2), raio * 0.62, nivel - 1);
    }
  }
  // tronco torto em três segmentos
  let p0 = new THREE.Vector3(0, 0, 0);
  const segs = [[0.05, 1, 0.02, 1.6, 0.75], [-0.15, 1, 0.1, 1.5, 0.6], [0.2, 1, -0.1, 1.2, 0.48]];
  segs.forEach(([x, y, z, c, rr]) => { const d = new THREE.Vector3(x, y, z).normalize(); const f = p0.clone().add(d.clone().multiplyScalar(c)); const g = new THREE.Mesh(new THREE.CylinderGeometry(rr * 0.8, rr, c, 14, 4), casca); g.position.copy(p0).add(f).multiplyScalar(0.5); g.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d); arvore.add(g); const no = new THREE.Mesh(new THREE.SphereGeometry(rr * 0.8, 12, 10), casca); no.position.copy(f); arvore.add(no); p0 = f; });
  galho(p0, new THREE.Vector3(-0.6, 1, 0.2).normalize(), 2.2, 0.36, 5);
  galho(p0, new THREE.Vector3(0.7, 0.9, -0.1).normalize(), 2.4, 0.38, 5);
  galho(p0, new THREE.Vector3(0.1, 1, 0.6).normalize(), 1.8, 0.28, 4);
  galho(new THREE.Vector3(0, 2.2, 0), new THREE.Vector3(-1, 0.45, 0.3).normalize(), 1.8, 0.22, 4);
  // buraco escuro no tronco (como uma boca)
  const oco = new THREE.Mesh(new THREE.SphereGeometry(0.28, 16, 12), new THREE.MeshBasicMaterial({ color: 0x020102 }));
  oco.position.set(-0.08, 1.35, 0.62); oco.scale.set(0.7, 1.3, 0.3); arvore.add(oco);
  // musgo / barba-de-velho pendurada
  const musgo = new THREE.MeshStandardMaterial({ color: 0x4a5546, roughness: 1, transparent: true, opacity: 0.45, side: THREE.DoubleSide });
  const pend = [];
  arvore.updateMatrixWorld(true);
  for (let i = 0; i < 18; i++) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(0.035, 0.5 + ra() * 0.6, 1, 4), musgo);
    m.geometry.translate(0, -(0.35 + ra() * 0.4), 0);
    m.position.set((ra() - 0.5) * 3, 3.6 + ra() * 1.5, (ra() - 0.5) * 2);
    m.rotation.y = ra() * 3; arvore.add(m); pend.push(m);
  }
  anim.push((t) => pend.forEach((m, i) => { m.rotation.z = Math.sin(t * 1.3 + i) * 0.12; m.rotation.x = Math.sin(t * 0.9 + i * 2) * 0.08; }));
  sombra(arvore); oco.castShadow = false;
  cena.add(arvore);

  // raízes fixas
  const raizMat = std({ map: texCasca([1, 4]), roughness: 0.95, color: 0x6e655e });
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2 + ra() * 0.4;
    const L = 1.5 + ra() * 1.8;
    const pts = [];
    for (let k = 0; k <= 6; k++) { const d = (k / 6) * L; pts.push(new THREE.Vector3(Math.cos(a) * (0.5 + d) + Math.sin(k * 1.7) * 0.12, 0.35 * (1 - k / 6) - 0.04, Math.sin(a) * (0.5 + d))); }
    const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.16, 8), raizMat);
        // afinar a ponta
    const pa = m.geometry.attributes.position, cur = new THREE.CatmullRomCurve3(pts);
    for (let v = 0; v < pa.count; v++) {
      const seg = Math.floor(v / 9) / 24, c = cur.getPoint(seg);
      const k = 1 - seg * 0.85;
      pa.setXYZ(v, c.x + (pa.getX(v) - c.x) * k, c.y + (pa.getY(v) - c.y) * k, c.z + (pa.getZ(v) - c.z) * k);
    }
    m.geometry.computeVertexNormals();
    m.position.copy(ARVORE); sombra(m); cena.add(m);
  }

  // raízes VIVAS: rastejam em direção a um alvo e se enrolam
  const vivas = [];
  for (let i = 0; i < 4; i++) {
    const m = new THREE.Mesh(new THREE.BufferGeometry(), raizMat);
    m.castShadow = true; m.receiveShadow = true; cena.add(m);
    vivas.push({ m, lado: (i - 1.5) * 0.55, fase: i * 1.9, esp: 0.15 + (i % 2) * 0.05 });
  }
  // cresce: 0..1 ; alvo: Vector3 no chão ; t: tempo
  function raizesVivas(cresce, alvo, t) {
    vivas.forEach((v, idx) => {
      const ini = ARVORE.clone().add(new THREE.Vector3(-0.55, 0.15, 0.45));
      const dirAlvo = alvo.clone().sub(ini); dirAlvo.y = 0;
      const dist = dirAlvo.length(); dirAlvo.normalize();
      const lado = new THREE.Vector3(-dirAlvo.z, 0, dirAlvo.x);
      const L = Math.max(0.3, dist * (0.25 + 0.6 * cresce) - idx * 0.15);
      const pts = [];
      const N = 10;
      for (let k = 0; k <= N; k++) {
        const u = k / N;
        const ond = Math.sin(u * 7 - t * 2.4 + v.fase) * 0.35 * u;
        const p = ini.clone().add(dirAlvo.clone().multiplyScalar(L * u)).add(lado.clone().multiplyScalar(v.lado * (0.4 + u) + ond));
        // a ponta se ergue e se enrola como um dedo
        p.y = 0.05 + Math.max(0, u - 0.7) * (0.9 + 0.5 * Math.sin(t * 3 + v.fase)) * cresce + 0.08 * Math.sin(u * 9 + t * 3.1 + v.fase) * u;
        pts.push(p);
      }
      const curva = new THREE.CatmullRomCurve3(pts);
      const geo = new THREE.TubeGeometry(curva, 40, v.esp, 8);
      const pa = geo.attributes.position;
      for (let j = 0; j < pa.count; j++) {
        const seg = Math.floor(j / 9) / 40, c = curva.getPoint(seg), k = 1 - seg * 0.9;
        pa.setXYZ(j, c.x + (pa.getX(j) - c.x) * k, c.y + (pa.getY(j) - c.y) * k, c.z + (pa.getZ(j) - c.z) * k);
      }
      geo.computeVertexNormals();
      v.m.geometry.dispose(); v.m.geometry = geo;
      v.m.visible = cresce > 0.001;
    });
  }

  // ---- bananeira, cerca, mato --------------------------------------------
  const folhaMat = std({ color: 0x25402a, roughness: 0.8, side: THREE.DoubleSide });
  function bananeira(x, z, s) {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s);
    const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.2, 2.2, 10), std({ color: 0x4b5233, roughness: 0.9 })); tr.position.y = 1.1; g.add(tr);
    const folhas = [];
    for (let i = 0; i < 7; i++) {
      const f = new THREE.Group(); f.position.y = 2.1; f.rotation.y = (i / 7) * Math.PI * 2;
      const geo = new THREE.PlaneGeometry(0.5, 1.9, 2, 8); geo.translate(0, 0.95, 0);
      const pp = geo.attributes.position; // curvar a folha para baixo e rasgar as bordas
      for (let k = 0; k < pp.count; k++) { const y = pp.getY(k); pp.setZ(k, -y * y * 0.25); pp.setX(k, pp.getX(k) * (1 - Math.abs(Math.sin(y * 7)) * 0.3)); }
      geo.computeVertexNormals();
      const m = new THREE.Mesh(geo, folhaMat); m.rotation.x = 0.9 + Math.sin(i) * 0.2; f.add(m); g.add(f); folhas.push(m);
    }
    anim.push((t) => folhas.forEach((m, i) => { m.rotation.x = 0.9 + Math.sin(i) * 0.2 + Math.sin(t * 1.4 + i) * 0.06; }));
    sombra(g); cena.add(g);
  }
  bananeira(-2.6, -6.5, 1.1); bananeira(8.5, -2.8, 1.0); bananeira(-9.5, 1.5, 1.2);

  const cercaMat = std({ map: texMadeira('#4a3a2c'), roughness: 1 });
  for (let i = 0; i < 16; i++) {
    const x = -4 + i * 1.3, z = -8.2 + Math.sin(i) * 0.2;
    const p = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.2 + r() * 0.3, 0.12), cercaMat);
    p.position.set(x, 0.6, z); p.rotation.z = (r() - 0.5) * 0.15; sombra(p); cena.add(p);
  }
  [0.5, 0.95].forEach((y) => { const v = new THREE.Mesh(new THREE.BoxGeometry(20.5, 0.06, 0.04), cercaMat); v.position.set(5.75, y, -8.15); v.rotation.z = 0.01; sombra(v); cena.add(v); });

  // mato: tufos instanciados que balançam
  const tufo = new THREE.ConeGeometry(0.03, 0.45, 4); tufo.translate(0, 0.22, 0);
  const NT = 2200;
  const mato = new THREE.InstancedMesh(tufo, std({ color: 0x3a4a2e, roughness: 1 }), NT);
  const base0 = [];
  const tmp = new THREE.Object3D();
  for (let i = 0; i < NT; i++) {
    let x, z; // longe da trilha entre a casa e a árvore
    do { x = (r() - 0.5) * 30; z = -9 + r() * 16; } while (Math.abs(z - (-1.4 + (x - 0) * -0.25)) < 1.2 && x > -4 && x < 5);
    base0.push([x, z, r() * 3, 0.6 + r() * 0.9, (r() - 0.5) * 0.3]);
  }
  mato.receiveShadow = true; mato.castShadow = false;
  cena.add(mato);
  anim.push((t) => {
    base0.forEach(([x, z, ry, s, inc], i) => {
      tmp.position.set(x, 0, z); tmp.rotation.set(inc + Math.sin(t * 1.7 + x * 0.6) * 0.12, ry, Math.sin(t * 1.3 + z) * 0.1);
      tmp.scale.set(1, s, 1); tmp.updateMatrix(); mato.setMatrixAt(i, tmp.matrix);
    });
    mato.instanceMatrix.needsUpdate = true;
  });

  // pedras
  for (let i = 0; i < 25; i++) {
    const p = new THREE.Mesh(new THREE.DodecahedronGeometry(0.1 + r() * 0.2, 0), std({ color: 0x55514c, roughness: 0.9 }));
    p.position.set((r() - 0.5) * 20, 0.04, -8 + r() * 12); p.scale.y = 0.5; p.rotation.y = r() * 3; sombra(p); cena.add(p);
  }

  // ---- neblina em camadas -------------------------------------------------
  const texN = texNevoa();
  const nevoas = [];
  for (let i = 0; i < 26; i++) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(12, 3), new THREE.MeshBasicMaterial({ map: texN, color: 0x6a73a8, transparent: true, opacity: 0.12, depthWrite: false, fog: false }));
    m.position.set((r() - 0.5) * 30, 0.4 + r() * 0.8, -10 + r() * 14);
    cena.add(m); nevoas.push({ m, v: 0.15 + r() * 0.25, x0: m.position.x });
  }
  const camRef = { cam: null };
  anim.push((t) => nevoas.forEach((n) => {
    n.m.position.x = ((n.x0 + t * n.v + 15) % 30) - 15;
    if (camRef.cam) {
      n.m.quaternion.copy(camRef.cam.quaternion);
      const d = n.m.position.distanceTo(camRef.cam.position);
      n.m.material.opacity = 0.14 * Math.min(1, Math.max(0, (d - 3) / 4)); // some perto da câmera
    }
  }));

  // ---- chuva fina --------------------------------------------------------
  const NC = 5000, H = 12;
  const chuvaGeo = new THREE.BufferGeometry();
  const cp = new Float32Array(NC * 6);
  const semC = [];
  for (let i = 0; i < NC; i++) semC.push([(r() - 0.5) * 26, r() * H, -10 + r() * 18, 7 + r() * 3]);
  chuvaGeo.setAttribute('position', new THREE.BufferAttribute(cp, 3));
  const chuva = new THREE.LineSegments(chuvaGeo, new THREE.LineBasicMaterial({ color: 0x9aa6d6, transparent: true, opacity: 0.32, fog: false }));
  chuva.frustumCulled = false;
  cena.add(chuva);
  anim.push((t) => {
    for (let i = 0; i < NC; i++) {
      const [x, y0, z, v] = semC[i];
      const y = H - ((y0 + t * v) % H);
      const dx = 0.05; // vento leve
      cp.set([x + dx * y * 0.1, y, z, x + dx * y * 0.1 - 0.02, y - 0.22, z], i * 6);
    }
    chuvaGeo.attributes.position.needsUpdate = true;
  });

  // ---- vaga-lumes ---------------------------------------------------------
  const vl = [];
  const vlMat = new THREE.MeshBasicMaterial({ color: 0xd9ff7a });
  for (let i = 0; i < 45; i++) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.025, 6, 6), vlMat.clone());
    const c = [(r() - 0.5) * 18 + 1, 0.4 + r() * 2.5, -8 + r() * 10, r() * 6];
    cena.add(m); vl.push({ m, c });
  }
  anim.push((t) => vl.forEach(({ m, c }) => {
    m.position.set(c[0] + Math.sin(t * 0.5 + c[3]) * 0.8, c[1] + Math.sin(t * 0.8 + c[3] * 2) * 0.3, c[2] + Math.cos(t * 0.4 + c[3]) * 0.8);
    const b = Math.max(0, Math.sin(t * 1.6 + c[3] * 3));
    m.material.color.setRGB(0.85 * b, 1.0 * b, 0.48 * b);
  }));

  // ---- luzes --------------------------------------------------------------
  cena.add(new THREE.HemisphereLight(0x3a4380, 0x0c0906, 0.55));
  const lua = new THREE.DirectionalLight(0x8a96ff, 0.9);
  lua.position.set(12, 18, -20); lua.target.position.set(0, 0, -2);
  lua.castShadow = true; lua.shadow.mapSize.set(2048, 2048);
  Object.assign(lua.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16, near: 1, far: 70 });
  lua.shadow.bias = -0.0008; lua.shadow.normalBias = 0.02;
  cena.add(lua, lua.target);
  // contraluz frio atrás da árvore (recorta a silhueta)
  const contra = new THREE.SpotLight(0x5e6cff, 25, 22, 0.6, 0.7, 1.5);
  contra.position.set(6, 6, -12); contra.target.position.copy(ARVORE);
  cena.add(contra, contra.target);

  return {
    atualizar(t, cam) { camRef.cam = cam; anim.forEach((f) => f(t)); },
    raizesVivas,
  };
}
