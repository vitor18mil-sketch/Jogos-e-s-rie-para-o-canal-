#!/usr/bin/env python3
"""Extrai sprites de uma folha gerada por IA e os deixa usáveis.

Resolve os problemas típicas dessas folhas:
  - fundo xadrez "falso" (pixels pintados, não transparência de verdade)
  - molduras e rótulos desenhados em volta de cada quadro
  - resolução e alinhamento irregulares entre quadros
  - paleta com dezenas de milhares de cores

Uso:
  python3 ferramentas/extrair_sprites.py folha.jpg x y largura altura n_quadros nome
"""
import sys
import pathlib
from PIL import Image

ALTURA_ALVO = 48          # altura do sprite final, em pixels
CORES = 24                # paleta limitada


def e_fundo(p):
    """Xadrez cinza do 'fundo transparente' falso, e o cinza das molduras."""
    r, g, b = p[:3]
    sat = max(r, g, b) - min(r, g, b)
    lum = (r + g + b) / 3
    return sat < 26 and 104 < lum < 186


def limpa(im):
    """Tira o fundo por preenchimento a partir das bordas.

    Só remove fundo que ENCOSTA na borda: assim um cinza dentro do
    personagem (a barba, por exemplo) é preservado.
    """
    im = im.convert('RGBA')
    L, A = im.size
    px = im.load()
    visto = [[False] * A for _ in range(L)]
    fila = []
    for x in range(L):
        for y in (0, A - 1):
            fila.append((x, y))
    for y in range(A):
        for x in (0, L - 1):
            fila.append((x, y))
    while fila:
        x, y = fila.pop()
        if x < 0 or y < 0 or x >= L or y >= A or visto[x][y]:
            continue
        if not e_fundo(px[x, y]):
            continue
        visto[x][y] = True
        px[x, y] = (0, 0, 0, 0)
        fila += [(x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)]
    return im


def recorta(im):
    """Apara até o que sobrou do personagem."""
    caixa = im.getbbox()
    return im.crop(caixa) if caixa else im


def reduz(im, altura=ALTURA_ALVO):
    """Reduz para a altura alvo. Reduzir ajuda: apaga o ruído do JPEG."""
    l = max(1, round(im.width * altura / im.height))
    return im.resize((l, altura), Image.LANCZOS)


def paleta(im, n=CORES):
    """Corta para poucas cores — é o que faz virar pixel art de verdade."""
    rgb = im.convert('RGB').quantize(colors=n, method=Image.MEDIANCUT)
    rgb = rgb.convert('RGBA')
    rgb.putalpha(im.getchannel('A').point(lambda v: 255 if v > 128 else 0))
    return rgb


def main():
    if len(sys.argv) != 9:
        sys.exit(__doc__)
    folha, x, y, l, a, n, nome = (sys.argv[1], *map(int, sys.argv[2:7]), sys.argv[7])
    destino = pathlib.Path(sys.argv[8])
    destino.mkdir(parents=True, exist_ok=True)

    sh = Image.open(folha).convert('RGBA')
    passo = l / n
    for i in range(n):
        q = sh.crop((round(x + i * passo), y, round(x + (i + 1) * passo), y + a))
        q = paleta(reduz(recorta(limpa(q))))
        saida = destino / f'{nome}_{i + 1:02d}.png'
        q.save(saida)
        print(f'{saida}  {q.size[0]}x{q.size[1]}')


if __name__ == '__main__':
    main()
