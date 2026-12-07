#!/usr/bin/env python3
"""Recorta uma folha de sprites (fundo magenta) em quadros prontos para a cena.

  - acha as linhas e os quadros sozinho (pelos vãos de magenta)
  - tira o fundo e a sombra arroxeada do chão (a cena desenha a sua própria)
  - reduz TODOS com a mesma escala (nunca um por um, senão o tamanho pula)
  - alinha os quadros de cada linha: pés no mesmo chão, cabeça no mesmo eixo
  - alfa duro (0 ou 255) e franja roxa corrigida

Uso:
  python3 ferramentas/recortar_folha.py FOLHA.jpg PASTA_SAIDA ESCALA nome_linha1 nome_linha2 ...
  (use "-" para pular uma linha; ESCALA ex.: 0.496 = 129 px -> 64 px)
  Acrescente ":base" ao nome para alinhar pelo apoio no chão em vez da cabeça
  (ex.: levantando:base) — para quem muda de deitado para de pé.
Ignora o canto inferior direito se lá houver um retrato (quadro escuro).
"""
import sys
import pathlib
import numpy as np
from PIL import Image

folha, saida, escala = sys.argv[1], pathlib.Path(sys.argv[2]), float(sys.argv[3])
nomes = sys.argv[4:]
saida.mkdir(parents=True, exist_ok=True)

im = Image.open(folha).convert('RGB')
a = np.array(im).astype(int)
r, g, b = a[..., 0], a[..., 1], a[..., 2]
magenta = (r > 120) & (b > 120) & (g < np.maximum(r, b) * 0.62)
fg = ~magenta

# retrato: bloco grande e escuro, não-magenta, no canto inferior direito
H, W = fg.shape
canto = fg[H // 2:, W * 2 // 3:]
if canto.mean() > 0.35:
    ys, xs = np.where(canto)
    fg[H // 2 + ys.min():, W * 2 // 3 + xs.min():] = False


def sem_ciscos(m, minimo=10):
    """Apaga pedacinhos soltos (resto da sombra do chão)."""
    m = m.copy(); A_, L_ = m.shape; visto = np.zeros_like(m)
    for y in range(A_):
        for x in range(L_):
            if m[y, x] and not visto[y, x]:
                pilha, comp = [(y, x)], []
                visto[y, x] = True
                while pilha:
                    cy, cx = pilha.pop(); comp.append((cy, cx))
                    for ny, nx in ((cy+1, cx), (cy-1, cx), (cy, cx+1), (cy, cx-1)):
                        if 0 <= ny < A_ and 0 <= nx < L_ and m[ny, nx] and not visto[ny, nx]:
                            visto[ny, nx] = True; pilha.append((ny, nx))
                if len(comp) < minimo:
                    for cy, cx in comp:
                        m[cy, cx] = False
    return m


def trechos(v, minimo, vao):
    out, ini, vazio, fim = [], None, 0, 0
    for i, x in enumerate(v):
        if x >= minimo:
            if ini is None:
                ini = i
            vazio, fim = 0, i
        elif ini is not None:
            vazio += 1
            if vazio > vao:
                out.append((ini, fim + 1)); ini = None
    if ini is not None:
        out.append((ini, fim + 1))
    return out


linhas = [l for l in trechos(fg.sum(1), 3, 4) if l[1] - l[0] > 30]
print(f'{len(linhas)} linhas')
for li, (y0, y1) in enumerate(linhas):
    nome = nomes[li] if li < len(nomes) else f'linha{li + 1}'
    if nome == '-':
        continue
    nome, _, modo = nome.partition(':')
    cols = [c for c in trechos(fg[y0:y1].sum(0), 2, 10) if c[1] - c[0] > 25]
    quadros = []
    for (x0, x1) in cols:
        sub = fg[y0:y1, x0:x1]
        ys, xs = np.where(sub)
        cy0, cy1 = y0 + ys.min(), y0 + ys.max() + 1
        cx0, cx1 = x0 + xs.min(), x0 + xs.max() + 1
        rgba = np.zeros((cy1 - cy0, cx1 - cx0, 4), np.uint8)
        rgba[..., :3] = a[cy0:cy1, cx0:cx1]
        rgba[..., 3] = np.where(fg[cy0:cy1, cx0:cx1], 255, 0)
        # sombra arroxeada no chão: só no quinto de baixo
        rr, gg, bb = (rgba[..., i].astype(int) for i in range(3))
        roxo = (bb > gg * 1.12) & (rr > gg * 1.05)
        roxo[: int(rgba.shape[0] * 0.80)] = False
        rgba[roxo, 3] = 0
        q = Image.fromarray(rgba, 'RGBA')
        q = q.crop(q.getbbox())
        q = q.resize((max(1, round(q.width * escala)), max(1, round(q.height * escala))),
                     Image.LANCZOS)
        p = np.array(q).astype(int)
        al = p[..., 3] >= 140
        p[..., 3] = np.where(al, 255, 0)
        rr, gg, bb = p[..., 0], p[..., 1], p[..., 2]
        franja = al & (rr > 70) & (bb > 70) & (gg < np.minimum(rr, bb) * 0.78)
        p[franja, 0] = (rr[franja] * 0.74).astype(int)
        p[franja, 2] = (bb[franja] * 0.74).astype(int)
        p[..., 3] = sem_ciscos(p[..., 3] > 0) * 255
        q = Image.fromarray(p.astype(np.uint8), 'RGBA')
        quadros.append(q.crop(q.getbbox()))

    # eixo da cabeça: média x dos pixels nas 5 linhas de cima
    def cabeca(q):
        m = np.array(q)[..., 3] > 0
        ys, xs = np.where(m)
        return xs[ys < ys.min() + 5].mean()

    def base(q):
        m = np.array(q)[..., 3] > 0
        ys, xs = np.where(m)
        return xs[ys > ys.max() - 4].mean()

    eixos = [(base if modo == 'base' else cabeca)(q) for q in quadros]
    esq = max(eixos)
    dir_ = max(q.width - e for q, e in zip(quadros, eixos))
    Lt = int(np.ceil(esq + dir_)) + 2
    At = max(q.height for q in quadros)
    for i, (q, e) in enumerate(zip(quadros, eixos)):
        tela = Image.new('RGBA', (Lt, At), (0, 0, 0, 0))
        tela.paste(q, (int(round(esq - e)) + 1, At - q.height), q)
        tela.save(saida / f'{nome}_{i + 1:02d}.png')
    print(f'  {nome}: {len(quadros)} quadros, {Lt}x{At}')
