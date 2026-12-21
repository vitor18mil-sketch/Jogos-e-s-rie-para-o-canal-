// "Volume": deixa qualquer personagem do kit menos chapado sem mudar o desenho.
// volume(g, desenha, o): desenha o personagem numa camada à parte (com a mesma transformação de g) e aplica:
//   1) sombra suave (gradiente na direção da luz, multiplicado só dentro da silhueta);
//   2) brilho suave do lado da luz (screen);
//   3) luz de recorte (rim light) na borda do lado da luz — e um contraluz fraco do outro lado;
//   4) textura fina (grão) para tirar o aspecto de plástico.
// Sem filter/blur (trava o render). o.luz = [dx, dy] direção DE ONDE vem a luz (padrão: cima-esquerda);
// o.rim = cor rgb 'r,g,b' da luz principal; o.contra = cor do contraluz; o.forca 0..1.
let CAM = null, TMP = null, GRAO = null, BOR = null;
function camada(c, w, h) { if (!c) c = document.createElement('canvas'); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } const x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; x.clearRect(0, 0, w, h); return c; }
function grao() {
  if (GRAO) return GRAO; GRAO = document.createElement('canvas'); GRAO.width = GRAO.height = 256; const x = GRAO.getContext('2d'), im = x.createImageData(256, 256);
  let s = 12345; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < im.data.length; i += 4) { const v = 110 + r() * 36; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255; }
  x.putImageData(im, 0, 0); return GRAO;
}
export function volume(g, desenha, o = {}) {
  const W = g.canvas.width, H = g.canvas.height, M = g.getTransform();
  const [lx, ly] = o.luz || [-0.55, -0.85], forca = o.forca ?? 1, rim = o.rim || '255,236,200', contra = o.contra || '140,190,255';
  CAM = camada(CAM, W, H); const c = CAM.getContext('2d'); c.setTransform(M); desenha(c); c.setTransform(1, 0, 0, 1, 0, 0);
  // caixa da silhueta (aprox.) para orientar o gradiente: usa o.caixa [x0,y0,x1,y1] em coordenadas locais, senão a tela toda
  const cx = o.caixa || [-400, -1600, 400, 0];
  const p0 = M.transformPoint(new DOMPoint(cx[0], cx[1])), p1 = M.transformPoint(new DOMPoint(cx[2], cx[3]));
  const mx = (p0.x + p1.x) / 2, my = (p0.y + p1.y) / 2, R = Math.hypot(p1.x - p0.x, p1.y - p0.y) / 2;
  const ax = mx + lx * R, ay = my + ly * R, bx = mx - lx * R, by = my - ly * R;
  TMP = camada(TMP, W, H); const t = TMP.getContext('2d');
  // 1+2) sombra e brilho suaves
  t.drawImage(CAM, 0, 0);
  const sg = t.createLinearGradient(ax, ay, bx, by); sg.addColorStop(0, 'rgb(255,255,255)'); sg.addColorStop(0.55, 'rgb(255,255,255)'); sg.addColorStop(1, `rgb(${Math.round(255 - 50 * forca)},${Math.round(255 - 50 * forca)},${Math.round(255 - 38 * forca)})`);
  t.globalCompositeOperation = 'multiply'; t.fillStyle = sg; t.fillRect(0, 0, W, H);
  const hg = t.createLinearGradient(ax, ay, mx, my); hg.addColorStop(0, `rgba(${rim},${0.28 * forca})`); hg.addColorStop(1, `rgba(${rim},0)`);
  t.globalCompositeOperation = 'screen'; t.fillStyle = hg; t.fillRect(0, 0, W, H);
  // 4) grão
  t.globalCompositeOperation = 'overlay'; t.globalAlpha = 0.15 * forca; t.fillStyle = t.createPattern(grao(), 'repeat'); t.fillRect(0, 0, W, H); t.globalAlpha = 1;
  t.globalCompositeOperation = 'destination-in'; t.drawImage(CAM, 0, 0);   // devolve a silhueta exata
  // 3) luz de recorte DENTRO do contorno: faixa entre w e w+k de profundidade, medida a partir da borda do lado da luz
  const esc = Math.hypot(M.a, M.b), w = (o.contorno ?? 7) * esc * 0.9, k = Math.max(2.5, (o.largura ?? 9) * esc);
  const faixa = (cor, ux, uy, kk, a) => { const b = BOR = camada(BOR, W, H), x = b.getContext('2d');
    x.drawImage(CAM, 0, 0); x.globalCompositeOperation = 'destination-in'; x.drawImage(CAM, ux * w, uy * w);
    x.globalCompositeOperation = 'destination-out'; x.drawImage(CAM, ux * (w + kk), uy * (w + kk));
    x.globalCompositeOperation = 'source-in'; x.fillStyle = `rgba(${cor},${a})`; x.fillRect(0, 0, W, H); t.globalCompositeOperation = 'screen'; t.drawImage(b, 0, 0); };
  const n = Math.hypot(lx, ly) || 1;
  if (o.recorte) { faixa(rim, -lx / n, -ly / n, k, 0.45 * forca); faixa(contra, lx / n, ly / n, k * 0.6, 0.22 * forca); }   // desligado por padrão: lia como contorno duplo
  t.globalCompositeOperation = 'source-over';
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(TMP, 0, 0); g.restore();
}
