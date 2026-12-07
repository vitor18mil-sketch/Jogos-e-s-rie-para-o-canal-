"""Teste HD-2D do curta vertical: cenário em pixel art pintado (Muse v2) + coveiro.

Tudo que é pixel (cenário, frente, personagem) é composto em resolução de arte
(216x384) com posições inteiras e ampliado 5x sem suavizar: pixel sempre inteiro.
Luz, lanterna, neblina, vagalumes e vinheta são suaves, por cima, em 1080x1920.

Uso: python3 teste/curta2d.py [saida.mp4] [segundos]
"""
import subprocess, sys, math
import numpy as np
from PIL import Image, ImageFilter

RAIZ = __file__.rsplit('/teste/', 1)[0]
CEN = f'{RAIZ}/cenarios/corpo-seco/v2'
COV = f'{RAIZ}/personagens/coveiro'
SAIDA = sys.argv[1] if len(sys.argv) > 1 else f'{RAIZ}/teste/teste2d_video.mp4'
DUR = float(sys.argv[2]) if len(sys.argv) > 2 else 10.0
FPS = 30
PX = 5                      # pixels de tela por pixel de arte
CW, CH = 216, 384           # tela em pixels de arte
W, H = CW * PX, CH * PX     # 1080 x 1920
rng = np.random.default_rng(7)


def chave_magenta(rgb):
    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    return (r > 170) & (g < 110) & (b > 170)


def tira_franja(rgba):
    """Remove o roxo herdado do fundo magenta nas bordas (despill)."""
    a = rgba.astype(float)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    excesso = np.clip(np.minimum(r, b) - g, 0, None)
    a[..., 0] -= excesso * 0.6
    a[..., 2] -= excesso * 0.85
    return np.clip(a, 0, 255).astype(np.uint8)


# ---------- cenário (MEIO) em resolução de arte ----------
meio = Image.open(f'{CEN}/cemiterio_v_meio_v2b.png').convert('RGB')
MUNDO = np.asarray(meio.resize((meio.width // 3, meio.height // 3), Image.BOX)).astype(np.float32)
MH, MW = MUNDO.shape[:2]    # 1280 x 360

# ---------- FRENTE: tela inteira, um pouco maior para o paralaxe ----------
fr = np.asarray(Image.open(f'{CEN}/cemiterio_v_frente_v2a.png').convert('RGB'))
fa = (~chave_magenta(fr)).astype(np.uint8) * 255
fr = tira_franja(np.dstack([fr, fa]))
FW, FH = int(CW * 1.12), int(CH * 1.12)
FRENTE = np.asarray(Image.fromarray(fr, 'RGBA').resize((FW, FH), Image.BOX)).astype(np.float32)
FRENTE[..., 3] = np.where(FRENTE[..., 3] > 128, 255, 0)
FRENTE[..., :3] *= 0.5      # primeiro plano mais escuro (silhueta)

# ---------- sprites ----------
def carrega(nome):
    im = np.asarray(Image.open(f'{COV}/{nome}.png').convert('RGBA'))
    im = tira_franja(im).astype(np.float32)
    # casa com a paleta apagada do cenário: tira 30% da saturação
    cinza = im[..., :3].mean(-1, keepdims=True)
    im[..., :3] = (im[..., :3] * 0.7 + cinza * 0.3) * 0.92
    # lanterna: pixel laranja mais claro
    r, g, b, al = [im[..., i] for i in range(4)]
    s = np.where((al > 0) & (r > 150) & (g > 60) & (b < 120), r + g, -1)
    ly, lx = np.unravel_index(s.argmax(), s.shape)
    return im, (lx, ly)

ANDA = [carrega(f'andando_0{i}') for i in range(1, 6)]
PARA = [carrega(f'parado_0{i}') for i in (1, 2, 3, 2)]


def cola(base, spr, x, y):
    """Cola sprite RGBA com o canto superior-esquerdo em (x, y) inteiros."""
    h, w = spr.shape[:2]
    x0, y0 = max(x, 0), max(y, 0)
    x1, y1 = min(x + w, base.shape[1]), min(y + h, base.shape[0])
    if x1 <= x0 or y1 <= y0:
        return
    s = spr[y0 - y:y1 - y, x0 - x:x1 - x]
    a = s[..., 3:4] / 255.0
    base[y0:y1, x0:x1] = base[y0:y1, x0:x1] * (1 - a) + s[..., :3] * a


# ---------- trajeto do coveiro (pés), em pixels de arte do mundo ----------
Y_INI, Y_FIM = 1292.0, 995.0
T_ANDA0, T_ANDA1 = 0.6, DUR - 1.4   # anda, depois para e respira

def coveiro(t):
    u = np.clip((t - T_ANDA0) / (T_ANDA1 - T_ANDA0), 0, 1)
    u = u * u * (3 - 2 * u) * 0.25 + u * 0.75          # sai e chega devagar
    y = Y_INI + (Y_FIM - Y_INI) * u
    x = 183 + 5 * math.sin((Y_INI - y) / 90)            # acompanha a trilha
    andando = T_ANDA0 < t < T_ANDA1
    return x, y, andando

# ---------- neblina (ruído contínuo e repetível) ----------
def ruido(h, w, corte, seed):
    r = np.random.default_rng(seed).standard_normal((h, w))
    fy = np.fft.fftfreq(h)[:, None]; fx = np.fft.fftfreq(w)[None, :]
    f = np.exp(-(fx ** 2 + fy ** 2) / (2 * corte ** 2))
    n = np.real(np.fft.ifft2(np.fft.fft2(r) * f))
    return (n - n.min()) / (n.max() - n.min())

NEB1 = ruido(480, 270, 0.018, 1)
NEB2 = ruido(480, 270, 0.035, 2)

def amostra_neb(n, ox, oy):
    n = np.roll(n, (int(oy) % n.shape[0], int(ox) % n.shape[1]), (0, 1))
    return np.asarray(Image.fromarray((n * 255).astype(np.uint8)).resize((W, H), Image.BILINEAR)) / 255.0

# ---------- vagalumes ----------
NV = 9
VAG = [dict(x=rng.uniform(0, MW), y=rng.uniform(900, 1300), f=rng.uniform(.2, .5),
            ph=rng.uniform(0, 6.28), pis=rng.uniform(0.5, 1.4)) for _ in range(NV)]

# grades de coordenadas (tela)
YY, XX = np.mgrid[0:H, 0:W].astype(np.float32)
VINH = 1 - 0.55 * np.clip(((XX - W / 2) / (W * 0.62)) ** 2 + ((YY - H * 0.52) / (H * 0.6)) ** 2, 0, 1)
LUA = 0.82 + 0.28 * np.clip(1 - XX / W * 0.9 - YY / H * 0.35, 0, 1)   # lua fria vinda da esquerda
LUA = LUA[..., None] * np.array([0.88, 0.95, 1.12], np.float32)


def quadro(t, camy_prev):
    x, y, andando = coveiro(t)
    # câmera: coveiro a 62% da altura; presa às bordas do mundo; suave
    alvo = np.clip(y - CH * 0.62, 0, MH - CH)
    camy = alvo if camy_prev is None else camy_prev + (alvo - camy_prev) * 0.08
    camx = np.clip(x - CW / 2, 0, MW - CW)
    cx, cy = int(round(camx)), int(round(camy))

    tela = MUNDO[cy:cy + CH, cx:cx + CW].copy()

    # sombra de contato nos pés
    px, py = int(round(x)) - cx, int(round(y)) - cy
    sy, sx = np.ogrid[0:CH, 0:CW]
    som = np.clip(1 - (((sx - px) / 9.0) ** 2 + ((sy - py) / 2.6) ** 2), 0, 1) * 0.55
    tela *= (1 - som)[..., None]

    if andando:
        spr, lamp = ANDA[int(t * 9) % 5]
    else:
        spr, lamp = PARA[int(t * 2.2) % 4]
    sh, sw = spr.shape[:2]
    sx0, sy0 = px - sw // 2, py - sh
    cola(tela, spr, sx0, sy0)
    lampx, lampy = (sx0 + lamp[0] + 0.5) * PX, (sy0 + lamp[1] + 0.5) * PX

    # FRENTE com paralaxe (anda mais que o meio)
    desl = (camy - (MH - CH)) * 0.10
    ox = int(round((FW - CW) / 2 + (camx - (MW - CW) / 2) * 0.15))
    oy = int(round((FH - CH) + desl))
    oy = int(np.clip(oy, 0, FH - CH))
    f = FRENTE[oy:oy + CH, ox:ox + CW]

    # ---- amplia 5x sem suavizar ----
    img = np.repeat(np.repeat(tela, PX, 0), PX, 1)
    fimg = np.repeat(np.repeat(f, PX, 0), PX, 1)

    # ---- luz (suave) ----
    tremor = 1 + 0.05 * math.sin(t * 13.1) + 0.035 * math.sin(t * 23.7 + 1)
    d2 = (XX - lampx) ** 2 + ((YY - lampy) * 1.25) ** 2
    quente = np.exp(-d2 / (2 * 190.0 ** 2)) * 0.95 * tremor + np.exp(-d2 / (2 * 520.0 ** 2)) * 0.32
    luz = LUA * 1.02 + quente[..., None] * np.array([1.0, 0.62, 0.30], np.float32)
    img = img * luz

    # neblina rasteira, presa ao chão (segue a câmera) e derivando com o vento
    n1 = amostra_neb(NEB1, -t * 9 - camx * 0.75, -cy * 0.75 * PX / 4)
    n2 = amostra_neb(NEB2, t * 5 - camx * 0.75, -cy * 0.75 * PX / 4 + 40)
    neb = np.clip((n1 * 0.65 + n2 * 0.35 - 0.42) * 2.3, 0, 1) * 0.45
    cor_neb = np.array([62, 68, 72], np.float32) + quente[..., None] * np.array([45, 30, 15], np.float32)
    img = img * (1 - neb[..., None]) + cor_neb * neb[..., None]

    # primeiro plano por cima: desfocado (profundidade), pouca luz da lanterna
    fpil = Image.fromarray(fimg.astype(np.uint8), 'RGBA').filter(ImageFilter.GaussianBlur(3.5))
    fimg = np.asarray(fpil).astype(np.float32)
    fa = fimg[..., 3:4] / 255.0
    flit = fimg[..., :3] * (0.85 + 0.25 * quente[..., None])
    img = img * (1 - fa) + flit * fa

    # chama + vagalumes: brilho aditivo
    brilho = np.zeros((H, W), np.float32)
    brilho += np.exp(-d2 / (2 * 14.0 ** 2)) * 1.3 * tremor + np.exp(-d2 / (2 * 55.0 ** 2)) * 0.35
    for v in VAG:
        vx = (v['x'] + 6 * math.sin(t * v['f'] * 3 + v['ph']) - cx) * PX
        vy = (v['y'] + 4 * math.sin(t * v['f'] * 2.3 + v['ph'] * 2) - cy) * PX
        acende = max(0.0, math.sin(t * v['pis'] + v['ph'])) ** 2
        if acende < 0.02 or not (-40 < vx < W + 40 and -40 < vy < H + 40):
            continue
        dv = (XX - vx) ** 2 + (YY - vy) ** 2
        brilho += (np.exp(-dv / (2 * 4.0 ** 2)) * 1.2 + np.exp(-dv / (2 * 22.0 ** 2)) * 0.18) * acende
    img += brilho[..., None] * np.array([255, 190, 90], np.float32)

    # vinheta, granulação leve, fade
    img *= VINH[..., None]
    img += rng.normal(0, 3.0, (H // 2, W // 2, 1)).repeat(2, 0).repeat(2, 1)
    fade = min(1.0, t / 1.2, max(0.0, (DUR - t) / 0.8))
    img *= fade
    return np.clip(img, 0, 255).astype(np.uint8), camy


def main():
    n = int(DUR * FPS)
    ff = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24',
                           '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-', '-c:v', 'libx264',
                           '-preset', 'slow', '-crf', '20', '-pix_fmt', 'yuv420p', SAIDA],
                          stdin=subprocess.PIPE)
    camy = None
    lums = []
    for i in range(n):
        im, camy = quadro(i / FPS, camy)
        if i % 30 == 0:
            lums.append(float((0.2126 * im[..., 0] + 0.7152 * im[..., 1] + 0.0722 * im[..., 2]).mean()))
            Image.fromarray(im).save(SAIDA.replace('.mp4', f'_q{i:03d}.png'))
            print(f'quadro {i}/{n}  brilho {lums[-1]:.1f}', flush=True)
        ff.stdin.write(im.tobytes())
    ff.stdin.close(); ff.wait()
    print('brilho médio (sem fades):', np.mean(lums[1:-1]))


if __name__ == '__main__':
    main()
