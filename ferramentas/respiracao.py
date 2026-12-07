#!/usr/bin/env python3
"""Gera os quadros de respiracao a partir de um sprite parado.

A tecnica e a mesma do pixel art classico: nao se redesenha o personagem.
Baixa-se a faixa de cima (chapeu, cabeca, ombros, peito) em 1 e 2 px.
As pernas e as botas NAO se mexem — se mexerem, ele parece crescer.

Uso: python3 ferramentas/respiracao.py parado_01.png [corte]
     corte = fracao da altura que faz parte do "tronco" (padrao 0.56)
Escreve parado_02.png (1 px) e parado_03.png (2 px) ao lado da entrada.
"""
import sys
import pathlib
from PIL import Image

ent = pathlib.Path(sys.argv[1])
corte_frac = float(sys.argv[2]) if len(sys.argv) > 2 else 0.56

base = Image.open(ent).convert('RGBA')
L, A = base.size
corte = int(A * corte_frac)

for n, desloc in ((2, 1), (3, 2)):
    novo = Image.new('RGBA', (L, A), (0, 0, 0, 0))
    # pernas e pes: parados
    novo.paste(base.crop((0, corte, L, A)), (0, corte))
    # tronco e cabeca: descem `desloc` px
    novo.paste(base.crop((0, 0, L, corte)), (0, desloc))
    sai = ent.with_name(ent.stem[:-2] + f'{n:02d}' + ent.suffix)
    novo.save(sai)
    print(sai, f'(-{desloc} px)')
