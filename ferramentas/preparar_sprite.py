#!/usr/bin/env python3
"""Prepara um sprite gerado por IA para uso na cena.

Faz, nesta ordem:
  1. tira o fundo magenta (#FF00FF), tolerante ao ruído do JPEG
  2. apara até o personagem
  3. reduz para a altura alvo (reduzir apaga o ruído de compressão)
  4. corta para uma paleta limitada — é isso que vira pixel art de verdade
  5. deixa a borda nítida (alfa 0 ou 255, nunca meio a meio)

Uso: python3 ferramentas/preparar_sprite.py entrada.png saida.png [altura]
"""
import sys
import pathlib
from PIL import Image

ALTURA = int(sys.argv[3]) if len(sys.argv) > 3 else 48
CORES = int(sys.argv[4]) if len(sys.argv) > 4 else 28


def e_magenta(r, g, b):
    """Magenta: vermelho e azul altos, verde baixo. Tolerante ao JPEG."""
    return r > 120 and b > 120 and g < max(r, b) * 0.62


def main():
    ent, sai = pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2])
    im = Image.open(ent).convert('RGBA')
    px = im.load()
    L, A = im.size

    # 1. fundo fora
    for y in range(A):
        for x in range(L):
            r, g, b, _ = px[x, y]
            if e_magenta(r, g, b):
                px[x, y] = (0, 0, 0, 0)

    # 2. apara
    caixa = im.getbbox()
    if caixa:
        im = im.crop(caixa)

    # 3. reduz
    larg = max(1, round(im.width * ALTURA / im.height))
    im = im.resize((larg, ALTURA), Image.LANCZOS)

    # 4. paleta limitada (só nos pixels opacos)
    alfa = im.getchannel('A')
    rgb = im.convert('RGB').quantize(colors=CORES, method=Image.MEDIANCUT).convert('RGB')
    im = rgb.convert('RGBA')

    # 5. borda nítida
    im.putalpha(alfa.point(lambda v: 255 if v > 110 else 0))

    # resquícios de magenta na borda (franja do JPEG) viram transparente
    p2 = im.load()
    for y in range(im.height):
        for x in range(im.width):
            r, g, b, a = p2[x, y]
            if not a:
                continue
            if e_magenta(r, g, b):
                p2[x, y] = (0, 0, 0, 0)
            elif r > 70 and b > 70 and g < min(r, b) * 0.78:
                # franja roxa: resto da mistura com o fundo. Tira o excesso
                # de magenta em vez de apagar o pixel.
                p2[x, y] = (int(r * 0.74), g, int(b * 0.74), a)

    sai.parent.mkdir(parents=True, exist_ok=True)
    im.save(sai)
    cores = len({p[:3] for p in im.getdata() if p[3]})
    print(f'{sai}  {im.width}x{im.height}  {cores} cores')


if __name__ == '__main__':
    main()
