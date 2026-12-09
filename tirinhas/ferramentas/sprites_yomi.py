"""Sprites em pixel art (desenhados por código) do mito de Izanagi e Izanami, estilo 2D (HD-2D).

Roupas inspiradas no Japão antigo (período Kofun, haniwa): túnica branca (kinu) de mangas largas,
hakama amarrada abaixo do joelho, cabelo em "mizura" (dois laços ao lado das orelhas), contas magatama,
espada reta. Kojiki: Izanagi quebra um dente do pente preso no laço ESQUERDO do cabelo e o acende.
Izanami em Yomi: sentada, curvada, o cabelo cobrindo o rosto. Sem gore; a decomposição é só sugerida.

Uso: python3 tirinhas/ferramentas/sprites_yomi.py  -> tirinhas/sprites/*.png
Escala: Izanagi 40x72 px (= 1,9 m no palco); Izanami sentada 44x52.
"""
import os
from PIL import Image, ImageDraw

AQUI = os.path.dirname(os.path.abspath(__file__))
SAIDA = os.path.join(AQUI, '..', 'sprites')

CONTORNO = (18, 12, 20)
PELE, PELES, PELEE = (238, 200, 162), (206, 160, 124), (168, 120, 96)
CAB, CABL = (28, 22, 30), (58, 50, 66)
CORDAO = (222, 214, 196)
BR, BRS, BRE = (238, 234, 222), (204, 198, 186), (160, 152, 144)
HK, HKS, HKE = (216, 208, 194), (176, 168, 156), (138, 130, 122)
VERM, VERMS = (158, 46, 40), (110, 30, 30)
VERDE, VERDEL = (52, 160, 104), (120, 214, 160)
PRETO = (20, 16, 22)
FERRO, FERROL = (128, 136, 146), (196, 204, 214)
MADEIRA = (150, 100, 58)


def contorno(im):
    """Contorno escuro de 1 px em volta da silhueta (dá acabamento de sprite)."""
    px = im.load(); w, h = im.size; marcar = []
    for y in range(h):
        for x in range(w):
            if px[x, y][3] == 0 and any(0 <= x + dx < w and 0 <= y + dy < h and px[x + dx, y + dy][3] > 0
                                        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))):
                marcar.append((x, y))
    for x, y in marcar:
        px[x, y] = CONTORNO + (255,)
    return im


class Pincel:
    def __init__(self, w, h):
        self.im = Image.new('RGBA', (w, h), (0, 0, 0, 0)); self.d = ImageDraw.Draw(self.im)

    def r(self, x0, y0, x1, y1, c):
        self.d.rectangle([x0, y0, x1, y1], fill=c + (255,))

    def p(self, pts, c):
        self.d.polygon(pts, fill=c + (255,))

    def l(self, pts, c, w=1):
        self.d.line(pts, fill=c + (255,), width=w)

    def e(self, box, c):
        self.d.ellipse(box, fill=c + (255,))

    def px(self, x, y, c):
        self.d.point((x, y), fill=c + (255,))


# ------------------------------------------------------------------ Izanagi
def pernas(P, tons):
    hk, hks, hke = tons
    P.p([(10, 46), (30, 46), (32, 60), (21, 60), (20, 52), (19, 60), (8, 60)], hk)   # hakama larga
    P.p([(24, 46), (30, 46), (32, 60), (25, 60)], hks)
    P.l([(20, 48), (20, 59)], hke); P.l([(13, 50), (12, 59)], hks); P.l([(27, 50), (28, 59)], hke)
    P.r(9, 60, 18, 61, VERM); P.r(22, 60, 31, 61, VERM); P.r(9, 61, 18, 61, VERMS); P.r(22, 61, 31, 61, VERMS)
    P.r(11, 62, 16, 67, BRS); P.r(24, 62, 29, 67, BRS); P.r(15, 62, 16, 67, BRE); P.r(28, 62, 29, 67, BRE)
    P.r(10, 68, 17, 71, PRETO); P.r(23, 68, 30, 71, PRETO)


def tunica(P, tons, frente=True):
    br, brs, bre = tons
    P.p([(11, 25), (29, 25), (31, 47), (9, 47)], br)
    P.p([(24, 25), (29, 25), (31, 47), (25, 47)], brs)
    if frente:                                       # gola cruzada (esquerda sobre direita)
        P.l([(17, 25), (23, 36)], bre); P.l([(23, 25), (20, 30)], bre)
        for i, x in enumerate((14, 16, 18, 20, 22, 24, 26)):     # colar de magatama
            y = 27 + (1 if i in (0, 6) else 0)
            P.r(x, y, x + 1, y + 1, VERDE); P.px(x, y, VERDEL)
    else:
        P.l([(20, 26), (20, 46)], bre); P.l([(14, 30), (13, 45)], brs)
    P.r(9, 40, 31, 42, VERM); P.r(9, 42, 31, 42, VERMS)          # faixa vermelha
    P.r(17, 42, 18, 46, VERM)                                    # ponta do laço


def braco_baixo(P, lado, tons):
    br, brs, bre = tons
    if lado == 'e':     # lado esquerdo da imagem
        P.p([(11, 26), (6, 29), (4, 44), (10, 45), (11, 34)], br); P.l([(6, 31), (5, 43)], brs)
        P.r(4, 43, 10, 45, brs); P.r(5, 46, 8, 49, PELE); P.r(7, 46, 8, 49, PELES)
    else:
        P.p([(29, 26), (34, 29), (36, 44), (30, 45), (29, 34)], brs); P.l([(34, 31), (35, 43)], bre)
        P.r(30, 43, 36, 45, bre); P.r(32, 46, 35, 49, PELES); P.r(34, 46, 35, 49, PELEE)


def braco_ergue(P, lado, tons, chama=True):
    """Braço dobrado, a mão ao lado do rosto segurando o dente do pente aceso (como uma tocha)."""
    br, brs, bre = tons
    if lado == 'd':
        P.p([(28, 26), (35, 30), (37, 24), (36, 19), (33, 19), (33, 25), (28, 23)], brs)
        P.l([(35, 29), (36, 21)], bre)
        P.r(33, 16, 37, 20, PELE); P.r(36, 16, 37, 20, PELES)
        if chama: P.l([(35, 12), (35, 16)], MADEIRA)
    else:
        P.p([(12, 26), (5, 30), (3, 24), (4, 19), (7, 19), (7, 25), (12, 23)], br)
        P.l([(5, 29), (4, 21)], brs)
        P.r(3, 16, 7, 20, PELE); P.r(6, 16, 7, 20, PELES)
        if chama: P.l([(5, 12), (5, 16)], MADEIRA)


def braco_pente(P, tons):
    """De costas: a mão esquerda (lado esquerdo da imagem) sobe até o laço de cabelo esquerdo."""
    br, brs, bre = tons
    P.p([(12, 26), (6, 28), (5, 22), (8, 15), (11, 16), (10, 23), (13, 24)], br)
    P.l([(6, 27), (6, 22)], brs)


def mizura(P):
    for cx in (10, 30):                                # laços de cabelo ao lado das orelhas
        P.e([cx - 3, 13, cx + 2, 25], CAB); P.e([cx - 2, 15, cx + 1, 23], CABL); P.e([cx - 1, 17, cx, 21], CAB)
        P.r(cx - 3, 15, cx + 2, 16, CORDAO); P.r(cx - 3, 16, cx + 2, 16, BRS)


def cabeca_frente(P, expr='normal'):
    P.r(17, 21, 23, 25, PELES)                           # pescoço
    P.r(13, 7, 27, 21, PELE); P.r(24, 8, 27, 21, PELES); P.r(14, 21, 26, 22, PELES)
    P.r(12, 3, 28, 8, CAB); P.r(12, 8, 13, 13, CAB); P.r(27, 8, 28, 12, CAB); P.r(15, 4, 24, 4, CABL)
    P.r(19, 3, 21, 9, CAB)                               # risca do meio
    mizura(P)
    if expr == 'medo':
        P.r(15, 10, 17, 10, CAB); P.r(22, 10, 24, 10, CAB)               # sobrancelhas erguidas
        P.r(15, 12, 17, 14, (250, 248, 240)); P.r(22, 12, 24, 14, (250, 248, 240))
        P.px(16, 13, PRETO); P.px(23, 13, PRETO)
        P.r(19, 14, 20, 16, PELES)
        P.r(18, 18, 21, 20, (70, 30, 34)); P.r(19, 19, 20, 20, (120, 50, 50))   # boca aberta
    else:
        P.r(15, 11, 17, 11, CAB); P.r(22, 11, 24, 11, CAB)
        P.r(15, 13, 17, 13, PRETO); P.r(22, 13, 24, 13, PRETO); P.px(16, 12, (250, 248, 240))
        P.r(19, 14, 20, 16, PELES); P.r(18, 18, 21, 18, (170, 104, 96))


def cabeca_costas(P):
    P.r(17, 21, 23, 25, PELES)
    P.e([12, 2, 28, 22], CAB); P.r(14, 12, 26, 21, CAB)
    P.l([(15, 5), (18, 4), (22, 4), (25, 5)], CABL); P.l([(17, 7), (23, 7)], CABL)   # brilho do cabelo preso
    mizura(P)


def espada(P, lado):
    if lado == 'd':
        P.r(28, 38, 30, 41, MADEIRA); P.l([(30, 41), (36, 56)], FERRO, 2); P.l([(31, 41), (36, 54)], FERROL)
    else:
        P.r(10, 38, 12, 41, MADEIRA); P.l([(10, 41), (4, 56)], FERRO, 2); P.l([(9, 41), (4, 54)], FERROL)


def izanagi(pose):
    """poses: costas_baixo, costas_pente, costas_ergue (de costas) e frente_medo, frente_ergue (de frente)."""
    P = Pincel(40, 72)
    costas = pose.startswith('costas')
    tunT = (BRS, BRE, BRE) if costas else (BR, BRS, BRE)
    hkT = (HKS, HKE, HKE) if costas else (HK, HKS, HKE)
    pernas(P, hkT)
    tunica(P, tunT, frente=not costas)
    if costas:
        espada(P, 'e')
        braco_baixo(P, 'd', tunT)
        if pose == 'costas_baixo': braco_baixo(P, 'e', tunT)
        elif pose == 'costas_pente': braco_pente(P, tunT)
        else: braco_ergue(P, 'e', tunT)
        cabeca_costas(P)
        if pose == 'costas_pente':                      # a mão por cima do laço esquerdo, tirando o pente
            P.r(7, 12, 11, 16, PELES); P.r(7, 12, 9, 14, PELE)
            P.l([(9, 11), (12, 8)], MADEIRA); P.l([(10, 11), (13, 8)], CORDAO)
    else:
        espada(P, 'd')
        braco_baixo(P, 'e', tunT)
        braco_ergue(P, 'd', tunT)
        cabeca_frente(P, 'medo' if pose == 'frente_medo' else 'normal')
    return contorno(P.im)


# ------------------------------------------------------------------ Izanami em Yomi
def izanami(variante='a'):
    """a: cabeça baixa, cabelo cobrindo tudo.  b: a cabeça se ergue um pouco; entre os fios, um olho pálido."""
    P = Pincel(44, 52)
    R1, R2, R3 = (106, 98, 116), (82, 74, 92), (56, 50, 64)          # roupa apodrecida (cinza-arroxeado)
    PM, PMS = (164, 174, 154), (124, 132, 116)                        # pele sem vida (sem ferida, sem sangue)
    P.p([(3, 51), (8, 40), (36, 40), (41, 51)], CAB)                 # cabelo comprido espalhado no chão
    P.p([(6, 51), (10, 33), (17, 24), (27, 24), (33, 33), (38, 51)], R1)   # corpo sentado, curvado
    P.p([(25, 24), (33, 33), (38, 51), (28, 51)], R2)
    P.p([(6, 51), (10, 44), (16, 51)], R2); P.p([(30, 51), (34, 44), (38, 51)], R3)
    for x, y, l in ((12, 38, 3), (20, 44, 4), (29, 40, 2), (15, 30, 2), (31, 47, 3), (9, 48, 2)):   # rasgos
        P.l([(x, y), (x + l, y + 1)], R3)
    for x in range(7, 38, 3):                                        # barra esfarrapada
        P.l([(x, 50), (x + 1, 51)], R3)
    P.r(11, 45, 15, 47, PM); P.r(14, 45, 15, 47, PMS); P.r(29, 45, 33, 47, PMS)   # mãos no chão
    for x in (11, 13, 29, 31):
        P.px(x, 48, PMS)
    cy = 12 - (3 if variante == 'b' else 0)
    P.e([14, cy, 30, cy + 16], CAB)                                  # cabeça curvada, cabelo sobre o rosto
    P.p([(14, cy + 7), (9, 40), (15, 40), (18, cy + 12)], CAB)
    P.p([(30, cy + 7), (35, 41), (29, 40), (26, cy + 12)], CAB)
    P.p([(17, cy + 10), (27, cy + 10), (26, 36), (18, 36)], CAB)
    for x in (16, 19, 24, 28):
        P.l([(x, cy + 6), (x - 1 + (x % 3), 38)], CABL)
    if variante == 'b':                                              # fresta no cabelo: rosto cinza e um olho
        P.p([(20, cy + 9), (24, cy + 9), (23, cy + 19), (21, cy + 19)], PMS)
        P.r(21, cy + 10, 23, cy + 16, PM)
        P.r(22, cy + 12, 23, cy + 12, (226, 232, 214)); P.px(22, cy + 12, (40, 30, 30))
        P.l([(21, cy + 9), (21, cy + 19)], CAB)
    else:
        P.l([(22, cy + 12), (22, cy + 20)], PMS)
    return contorno(P.im)


def main():
    os.makedirs(SAIDA, exist_ok=True)
    for f in os.listdir(SAIDA):
        if f.endswith('.png'): os.remove(os.path.join(SAIDA, f))
    for pose in ('costas_baixo', 'costas_pente', 'costas_ergue', 'frente_medo', 'frente_ergue'):
        izanagi(pose).save(os.path.join(SAIDA, f'izanagi_{pose}.png'))
    izanami('a').save(os.path.join(SAIDA, 'izanami_a.png'))
    izanami('b').save(os.path.join(SAIDA, 'izanami_b.png'))
    print('ok', sorted(os.listdir(SAIDA)))


if __name__ == '__main__':
    main()
