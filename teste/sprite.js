// Sprite do coveiro em pixel art, desenhado por código.
//
// Diretrizes (direcao-de-arte.md):
//  - Silhueta escura com poucos acentos de luz. O escuro esconde o resto.
//  - Pixels pequenos com sombreado suave: lê-se como ilustração, não como 8 bits.
//  - Proporção levemente estilizada, cabeça grande (~1:4).
//  - Respiração no parado: o peito sobe e desce, os ombros acompanham.
//
// Nada aqui é copiado de outro jogo: as formas e a paleta são próprias.

export const PAL = {
  vazio:    null,
  contorno: '#0b0a08', // quase preto, o contorno some no fundo
  chapeu:   '#241c14',
  chapeuLz: '#3a2e20', // lado iluminado pelo lampião
  rosto:    '#6b4f3a',
  rostoLz:  '#8f6b4c',
  barba:    '#9a9284', // grisalha, não branca: branco vira mancha no escuro
  camisa:   '#4a3f30',
  camisaLz: '#6b5a42',
  calca:    '#2a241c',
  calcaLz:  '#3d342a',
  bota:     '#1a1512',
  mao:      '#7a5a42',
  metal:    '#c8a24a', // fivela: o segundo acento quente
};

const K = Object.keys(PAL);
const C = {};
K.forEach((n, i) => (C[n] = i));

// Linha do sprite escrita como texto, um caractere por pixel.
const MAPA = {
  '.': 'vazio', '#': 'contorno', 'h': 'chapeu', 'H': 'chapeuLz',
  'r': 'rosto', 'R': 'rostoLz', 'b': 'barba', 'c': 'camisa',
  'C': 'camisaLz', 'p': 'calca', 'P': 'calcaLz', 'o': 'bota',
  'm': 'mao', 'f': 'metal',
};

// 16 x 24 px. Visão 3/4: vemos o rosto e o chão.
// Luz vindo da direita (lampião na mão esquerda do espectador).
const BASE = [
  '................',
  '.....######.....',
  '....#hhhhHH#....',
  '...#hhhhhHHH#...',
  '..##########H#..',
  '.....#rrrR#.....',
  '.....#r##R#.....', // olhos: dois vazios escuros
  '.....#rrrR#.....',
  '......#bb#......', // barba branca, o acento claro
  '.....#bbbb#.....',
  '....##cccC##....',
  '...#ccccccCC#...',
  '...#ccccccCC#...',
  '...#mccccfCC#...', // mão esquerda + fivela
  '....#ccccCC#....',
  '....#pppPPP#....',
  '....#pppPPP#....',
  '....#pppPPP#....',
  '....#pp##PP#....',
  '....#pp..PP#....',
  '....#pp..PP#....',
  '...#oo#..#oo#...',
  '...#oo#..#oo#...',
  '...####..####...',
];

export const LARGURA = 16;
export const ALTURA = 24;

function paraIndices(linhas) {
  const out = new Uint8Array(LARGURA * ALTURA);
  for (let y = 0; y < ALTURA; y++) {
    const linha = linhas[y] || '.'.repeat(LARGURA);
    for (let x = 0; x < LARGURA; x++) {
      out[y * LARGURA + x] = C[MAPA[linha[x]] ?? 'vazio'];
    }
  }
  return out;
}

// Desloca uma faixa de linhas verticalmente. É assim que a respiração é feita:
// não se redesenha o corpo, move-se o tronco 1 px. Barato e convincente.
function deslocaFaixa(linhas, de, ate, dy) {
  const out = linhas.slice();
  if (dy === 0) return out;
  const faixa = linhas.slice(de, ate);
  for (let i = 0; i < faixa.length; i++) {
    const destino = de + i + dy;
    if (destino >= de && destino < ate) out[destino] = faixa[i];
  }
  return out;
}

/**
 * Quadros da respiração (personagem parado).
 * O ciclo é lento — ~4 s — e assimétrico: inspira rápido, solta devagar.
 * É o que separa "parado" de "congelado".
 */
export function quadrosRespiracao() {
  return [
    paraIndices(BASE),                            // repouso
    paraIndices(deslocaFaixa(BASE, 10, 15, -1)),  // peito sobe 1 px
    paraIndices(deslocaFaixa(BASE, 9, 15, -1)),   // ombros acompanham
    paraIndices(deslocaFaixa(BASE, 10, 15, -1)),
  ];
}

/**
 * Ciclo de caminhada de 4 quadros: contato, passagem, contato, passagem.
 * Princípio da skill pixel-art-sprites: o personagem não pode "crescer e
 * encolher" — a cabeça sobe no máximo 1 px na passagem.
 */
export function quadrosCaminhada() {
  const pernaA = BASE.slice();
  pernaA[21] = '...#oo#...##....';
  pernaA[22] = '...#oo#..##.....';
  pernaA[23] = '...####..##.....';

  const pernaB = BASE.slice();
  pernaB[21] = '....##...#oo#...';
  pernaB[22] = '.....##..#oo#...';
  pernaB[23] = '.....##..####...';

  const passagem = deslocaFaixa(BASE, 1, 20, -1); // corpo sobe 1 px
  const passagem2 = passagem.slice();
  passagem2[21] = '....######......';
  passagem2[22] = '.....####.......';
  passagem2[23] = '.....####.......';

  return [paraIndices(pernaA), paraIndices(passagem2),
          paraIndices(pernaB), paraIndices(passagem2)];
}

/** Converte um quadro de índices em pixels RGBA para textura. */
export function paraRGBA(indices) {
  const dados = new Uint8Array(LARGURA * ALTURA * 4);
  for (let i = 0; i < indices.length; i++) {
    const cor = PAL[K[indices[i]]];
    // DataTexture lê de baixo para cima: inverte a linha, senão o sprite
    // sai de cabeça para baixo.
    const x = i % LARGURA, y = (ALTURA - 1) - Math.floor(i / LARGURA);
    const o = (y * LARGURA + x) * 4;
    if (!cor) { dados[o + 3] = 0; continue; }
    dados[o]     = parseInt(cor.slice(1, 3), 16);
    dados[o + 1] = parseInt(cor.slice(3, 5), 16);
    dados[o + 2] = parseInt(cor.slice(5, 7), 16);
    dados[o + 3] = 255;
  }
  return dados;
}
