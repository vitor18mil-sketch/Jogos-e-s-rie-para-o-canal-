"""Monta um curta em "quadros vivos" a partir de imagens prontas + um roteiro JSON.

Cada cena: uma imagem com câmera suave (desce, aproxima, recua), tremor, chama de
lampião tremendo (ou apagando), neblina andando, vaga-lumes, vinheta e granulação.
Por cima: textos, balão de fala e título. Depois mistura os sons do roteiro.

Onde a imagem ainda não existe, entra um cartão "FALTA quadro XX" (para testar).

Uso:
  python3 ferramentas/montar_quadros.py episodios/01-corpo-seco-montagem.json saida.mp4
  opções: --rapido (540x960, para conferir)  --de 28 --ate 44 (só um trecho)
          --previa PASTA (salva 1 imagem do meio de cada cena)  --sem-som
"""
import argparse, json, math, os, subprocess, sys, tempfile
from multiprocessing import Pool
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FONTE_IT = '/usr/share/fonts/truetype/crosextra/Caladea-Italic.ttf'
FONTE_BOLD = '/usr/share/fonts/truetype/crosextra/Caladea-Bold.ttf'
W = H = FPS = None
ALVO_LUFS = -17.0
CFG = None
CENAS = []          # cenas preparadas (imagem carregada etc.)


# ---------------------------------------------------------------- utilidades
def suave(u):
    u = min(max(u, 0.0), 1.0)
    return (u * u * (3 - 2 * u)) * 0.7 + u * 0.3       # sai e chega devagar, sem parar


def ruido(h, w, corte, seed):
    r = np.random.default_rng(seed).standard_normal((h, w))
    fy = np.fft.fftfreq(h)[:, None]; fx = np.fft.fftfreq(w)[None, :]
    n = np.real(np.fft.ifft2(np.fft.fft2(r) * np.exp(-(fx ** 2 + fy ** 2) / (2 * corte ** 2))))
    return ((n - n.min()) / (n.max() - n.min())).astype(np.float32)


def lum(img):
    return float((0.2126 * img[..., 0] + 0.7152 * img[..., 1] + 0.0722 * img[..., 2]).mean())


def cartao_falta(ident):
    im = Image.new('RGB', (768, 1365))
    g = np.linspace(18, 52, 1365, dtype=np.float32)[:, None, None] * np.array([1, 0.9, 0.8])
    im = Image.fromarray(np.broadcast_to(g, (1365, 768, 3)).astype(np.uint8))
    d = ImageDraw.Draw(im)
    f = ImageFont.truetype(FONTE_BOLD, 72)
    d.text((384, 640), f'FALTA\nquadro {ident}', font=f, fill=(150, 130, 110), anchor='mm', align='center')
    return im


def acha_luz(im):
    """Ponto quente mais claro da imagem (chama de lampião/vela), em fração."""
    p = im.resize((im.width // 8, im.height // 8), Image.BOX).filter(ImageFilter.GaussianBlur(2))
    a = np.asarray(p).astype(np.float32)
    nota = a.mean(-1) * (1 + np.clip(a[..., 0] - a[..., 2], 0, None) / 60)
    y, x = np.unravel_index(nota.argmax(), nota.shape)
    return (x + 0.5) / a.shape[1], (y + 0.5) / a.shape[0]


def camada_texto(texto, tam, fonte=FONTE_IT, cor=(228, 216, 192), larg=0.8):
    """RGBA (float) do texto com sombra suave, centralizado num retângulo justo."""
    f = ImageFont.truetype(fonte, tam)
    linhas, atual = [], ''
    for p in texto.split(' '):
        teste = (atual + ' ' + p) if atual else p
        if f.getlength(teste) > W * larg and atual:
            linhas.append(atual); atual = p
        else:
            atual = teste
    linhas.append(atual)
    txt = '\n'.join(linhas)
    d0 = ImageDraw.Draw(Image.new('L', (1, 1)))
    x0, y0, x1, y1 = d0.multiline_textbbox((0, 0), txt, font=f, align='center', spacing=tam // 4)
    m = tam
    tw, th = int(x1 - x0 + 2 * m), int(y1 - y0 + 2 * m)
    sombra = Image.new('L', (tw, th)); ImageDraw.Draw(sombra).multiline_text(
        (m - x0, m - y0 + tam // 14), txt, font=f, fill=255, align='center', spacing=tam // 4)
    sombra = np.asarray(sombra.filter(ImageFilter.GaussianBlur(tam / 7))).astype(np.float32) / 255 * 0.85
    letra = Image.new('L', (tw, th)); ImageDraw.Draw(letra).multiline_text(
        (m - x0, m - y0), txt, font=f, fill=255, align='center', spacing=tam // 4)
    letra = np.asarray(letra).astype(np.float32) / 255
    a = np.clip(letra + sombra * (1 - letra), 0, 1)
    rgb = np.array(cor, np.float32) * (letra / np.maximum(a, 1e-4))[..., None]
    return np.dstack([rgb, a])


def camada_balao(texto):
    """Balão de fala em pixel art (desenhado pequeno e ampliado sem suavizar)."""
    px = max(2, W // 216)
    f = ImageFont.truetype(FONTE_IT, int(70 / px))
    d0 = ImageDraw.Draw(Image.new('L', (1, 1)))
    x0, y0, x1, y1 = d0.textbbox((0, 0), texto, font=f)
    pw, ph = int(x1 - x0) + 14, int(y1 - y0) + 10
    im = Image.new('RGBA', (pw + 2, ph + 8), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.rounded_rectangle((1, 1, pw, ph), radius=4, fill=(232, 224, 204, 255), outline=(24, 18, 14, 255))
    cx = pw // 2
    d.polygon([(cx - 3, ph - 1), (cx + 3, ph - 1), (cx, ph + 6)], fill=(232, 224, 204, 255))
    d.line([(cx - 3, ph), (cx, ph + 6), (cx + 3, ph)], fill=(24, 18, 14, 255))
    d.text((7 - x0, 5 - y0), texto, font=f, fill=(30, 22, 18, 255))
    a = np.asarray(im).astype(np.float32)
    a = np.repeat(np.repeat(a, px, 0), px, 1)
    a[..., 3] = np.where(a[..., 3] > 127, 1.0, 0.0)
    return a


def cola(img, camada, cx, cy, alfa):
    """Cola camada RGBA centrada em (cx, cy)."""
    h, w = camada.shape[:2]
    x, y = int(round(cx - w / 2)), int(round(cy - h / 2))
    x0, y0, x1, y1 = max(x, 0), max(y, 0), min(x + w, W), min(y + h, H)
    if x1 <= x0 or y1 <= y0 or alfa <= 0:
        return
    s = camada[y0 - y:y1 - y, x0 - x:x1 - x]
    a = s[..., 3:4] * alfa
    img[y0:y1, x0:x1] = img[y0:y1, x0:x1] * (1 - a) + s[..., :3] * a


def janela(t0, t1, t, fade=0.5):
    if t < t0 or t > t1:
        return 0.0
    return min(1.0, (t - t0) / fade, (t1 - t) / fade)


# ---------------------------------------------------------------- preparação
def prepara(cfg, largura):
    global W, H, FPS, CFG, NEB1, NEB2, YY, XX, VINH
    CFG = cfg
    W, H, FPS = largura, largura * 16 // 9, cfg.get('fps', 30)
    pasta = os.path.join(RAIZ, cfg['imagens'])
    rng = np.random.default_rng(3)
    for c in cfg['cenas']:
        c = dict(c)
        if c.get('img'):
            esc = [f'{pasta}/quadro_{c["img"]}.png'] + [f'{pasta}/quadro_{c["img"]}_{v}.png' for v in 'abcdefgh']
            arq = next((a for a in esc if os.path.exists(a)), None)
            c['falta'] = arq is None
            c['im'] = cartao_falta(c['img']) if arq is None else Image.open(arq).convert('RGB')
            c['arq'] = arq
            if c.get('luz') == 'auto':
                c['luz'] = acha_luz(c['im'])
        c['vag'] = [dict(x=rng.uniform(.05, .95), y=rng.uniform(.45, .95), f=rng.uniform(.2, .5),
                         ph=rng.uniform(0, 6.28), pis=rng.uniform(.6, 1.5)) for _ in range(c.get('vagalumes', 0))]
        if c.get('texto'):
            c['tx'] = camada_texto(c['texto']['t'], int(W * 0.07))
        if c.get('balao'):
            c['bl'] = camada_balao(c['balao']['t'])
        if c.get('titulo'):
            a, b, s = c['titulo']
            c['tt'] = [camada_texto('   '.join(' '.join(w) for w in a.split()), int(W * 0.04), FONTE_BOLD, (170, 150, 120)),
                       camada_texto(b, int(W * 0.12), FONTE_BOLD, (214, 196, 160), larg=0.95),
                       camada_texto(s, int(W * 0.05))]
        CENAS.append(c)
    NEB1, NEB2 = ruido(H // 4, W // 4, 0.018, 1), ruido(H // 4, W // 4, 0.035, 2)
    YY, XX = np.mgrid[0:H, 0:W].astype(np.float32)
    VINH = 1 - 0.5 * np.clip(((XX - W / 2) / (W * 0.65)) ** 2 + ((YY - H * 0.5) / (H * 0.62)) ** 2, 0, 1)


def amostra_neb(n, ox, oy):
    n = np.roll(n, (int(oy) % n.shape[0], int(ox) % n.shape[1]), (0, 1))
    return np.asarray(Image.fromarray((n * 255).astype(np.uint8)).resize((W, H), Image.BILINEAR)).astype(np.float32) / 255


def tremor(c, t):
    tr = c.get('tremor')
    if not tr:
        return 0.0, 0.0, 0.0
    u = (t - c['ini']) / (c['fim'] - c['ini'])
    amp = tr['amp'] * W / 1080
    if tr['tipo'] == 'pazada':
        fase = (t - c['ini']) % tr['periodo']
        k = amp * math.exp(-fase * 7)
        return k * 0.3 * math.sin(fase * 31), k * math.sin(fase * 47), amp
    if tr['tipo'] == 'cresce':
        k = amp * u * u
    else:  # impacto
        k = amp * math.exp(-(t - c['ini']) * 3.2)
    return (k * (math.sin(t * 41.3) + 0.6 * math.sin(t * 67.1 + 2)) / 1.6,
            k * (math.sin(t * 37.7 + 1) + 0.6 * math.sin(t * 59.3)) / 1.6, amp)


# ---------------------------------------------------------------- um quadro
def quadro(i):
    t = i / FPS
    c = next((c for c in CENAS if c['ini'] <= t < c['fim']), CENAS[-1])
    img = np.zeros((H, W, 3), np.float32)
    dia = c.get('dia', False)
    luzxy = None

    if 'im' in c:
        im = c['im']; iw, ih = im.size
        u = suave((t - c['ini']) / (c['fim'] - c['ini']))
        cam = c.get('cam', {'de': [.5, .5, 1], 'para': [.5, .5, 1]})
        cx, cy, z = [a + (b - a) * u for a, b in zip(cam['de'], cam['para'])]
        dx, dy, amp = tremor(c, t)
        z *= 1 + 2.4 * amp / W
        s0 = max(W / iw, H / ih)
        ww, hh = W / (s0 * z), H / (s0 * z)
        x0 = min(max(cx * iw - ww / 2, 0), iw - ww) - dx / (s0 * z)
        y0 = min(max(cy * ih - hh / 2, 0), ih - hh) - dy / (s0 * z)
        x0, y0 = min(max(x0, 0), iw - ww), min(max(y0, 0), ih - hh)
        img = np.asarray(im.resize((W, H), Image.BICUBIC, box=(x0, y0, x0 + ww, y0 + hh))).astype(np.float32)
        esc = W / ww

        def tela(fx, fy):
            return (fx * iw - x0) * esc, (fy * ih - y0) * esc

        # chama tremendo
        if c.get('luz'):
            lx, ly = tela(*c['luz']); luzxy = (lx, ly)
            trem = 0.06 * math.sin(t * 13.1) + 0.04 * math.sin(t * 23.7 + 1) + 0.025 * math.sin(t * 41.9 + 3)
            d2 = (XX - lx) ** 2 + (YY - ly) ** 2
            perto = np.exp(-d2 / (2 * (0.2 * W) ** 2))
            img *= (1 + trem * 2.2 * perto + 0.05 * np.exp(-d2 / (2 * (0.5 * W) ** 2)) * trem)[..., None]
            img += (np.exp(-d2 / (2 * (0.012 * W) ** 2)) * (0.35 + trem * 3))[..., None] * np.array([255, 200, 120], np.float32)

        # lampião apagando: a cena some com ele
        ap = c.get('apaga')
        if ap:
            v = (t - ap['ini']) / (ap['fim'] - ap['ini'])
            if v > 0:
                gag = 0.55 + 0.45 * abs(math.sin(t * 29)) * abs(math.sin(t * 11.3))
                img *= max(0.0, 1 - v) ** 1.5 * (gag if v < 0.95 else 1)

        # neblina andando com o vento
        nb = c.get('neblina', 0)
        if nb:
            n1 = amostra_neb(NEB1, -t * 9 * W / 1080, t * 1.5)
            n2 = amostra_neb(NEB2, t * 5 * W / 1080, 20)
            neb = np.clip((n1 * .65 + n2 * .35 - .40) * 2.3, 0, 1) * nb * (0.45 + 0.55 * YY / H)
            cor = np.array([150, 150, 148] if dia else [60, 66, 72], np.float32)
            cor = np.broadcast_to(cor, img.shape).copy()
            if luzxy:
                q = np.exp(-((XX - luzxy[0]) ** 2 + (YY - luzxy[1]) ** 2) / (2 * (0.25 * W) ** 2))
                cor += q[..., None] * np.array([70, 42, 18], np.float32)
            img = img * (1 - neb[..., None]) + cor * neb[..., None]

        # vaga-lumes
        r = int(0.03 * W)
        for v in c['vag']:
            acende = max(0.0, math.sin(t * v['pis'] + v['ph'])) ** 2
            if acende < 0.02:
                continue
            vx = v['x'] * W + 0.02 * W * math.sin(t * v['f'] * 3 + v['ph'])
            vy = v['y'] * H + 0.012 * H * math.sin(t * v['f'] * 2.3 + 2 * v['ph'])
            ax, ay = int(vx), int(vy)
            sl = (slice(max(ay - r, 0), min(ay + r, H)), slice(max(ax - r, 0), min(ax + r, W)))
            dv = (XX[sl] - vx) ** 2 + (YY[sl] - vy) ** 2
            g = (np.exp(-dv / (2 * (0.0037 * W) ** 2)) * 1.1 + np.exp(-dv / (2 * (0.02 * W) ** 2)) * 0.16) * acende
            img[sl] += g[..., None] * np.array([230, 220, 110], np.float32)

        # textos presos ao cenário (balão)
        if c.get('balao'):
            b = c['balao']; bx, by = tela(*b['pos'])
            cola(img, c['bl'], bx, by, 1.0 if b['ini'] <= t < b['fim'] else 0.0)

        img *= VINH[..., None] ** (0.6 if dia else 1.0)

    if c.get('titulo'):
        rel = t - c['ini']
        neb = amostra_neb(NEB1, -t * 6, 0) * 26
        img += neb[..., None] * np.array([0.8, 0.85, 0.9], np.float32)
        saida = min(1.0, max(0.0, (c['fim'] - t) / 1.2))
        for cam, y, t0 in zip(c['tt'], (0.40, 0.48, 0.58), (0.6, 1.4, 3.0)):
            cola(img, cam, W / 2, H * y, min(1.0, max(0.0, (rel - t0) / 1.0)) * saida)

    # granulação + fade de entrada/saída da cena
    g = np.random.default_rng(i).normal(0, 2.0 if dia else 3.2, (H // 2, W // 2, 1)).astype(np.float32)
    img += np.repeat(np.repeat(g, 2, 0), 2, 1)
    fade = 1.0
    if c.get('fade_in'):
        fade = min(fade, (t - c['ini']) / c['fade_in'])
    if c.get('fade_out'):
        fade = min(fade, (c['fim'] - t) / c['fade_out'])
    img *= max(0.0, min(1.0, fade))

    if c.get('texto'):
        tx = c['texto']
        cola(img, c['tx'], W / 2, H * (0.5 if 'im' not in c else 0.80), janela(tx['ini'], tx['fim'], t, 0.6))

    out = np.clip(img, 0, 255).astype(np.uint8)
    return out.tobytes(), (lum(out[::4, ::4]) if i % 10 == 0 else None)


# ---------------------------------------------------------------- som
def monta_som(cfg, video, saida, t_de, t_ate):
    S = os.path.join(RAIZ, 'sons')
    entradas, filtros, rot = ['-i', video], [], []
    for k, s in enumerate(cfg['sons']):
        ini = s['ini'] - t_de
        dur = s.get('dur')
        if ini >= t_ate - t_de or (dur and ini + dur <= 0):
            continue
        if s.get('laco'):
            entradas += ['-stream_loop', '-1']
        de = s.get('de', 0) + max(0.0, -ini)
        if dur:
            dur -= max(0.0, -ini)
        ini = max(0.0, ini)
        entradas += ['-ss', str(de)] + (['-t', str(dur)] if dur else []) + ['-i', f'{S}/{s["arq"]}']
        n = len(rot) + 1
        f = f'[{n}:a]aresample=48000,aformat=channel_layouts=stereo,volume={s.get("vol", 1)}'
        if s.get('fade_in'):
            f += f',afade=t=in:st=0:d={s["fade_in"]}'
        if s.get('fade_out') and dur:
            f += f',afade=t=out:st={max(0, dur - s["fade_out"])}:d={s["fade_out"]}'
        f += f',adelay={int(ini * 1000)}:all=1[s{n}]'
        filtros.append(f); rot.append(f'[s{n}]')
    if not rot:
        subprocess.run(['cp', video, saida], check=True); return
    filtros.append(f'{"".join(rot)}amix=inputs={len(rot)}:normalize=0:duration=longest,'
                   f'atrim=0:{t_ate - t_de},alimiter=limit=0.89[a]')
    wav = tempfile.NamedTemporaryFile(suffix='.wav', delete=False).name
    subprocess.run(['ffmpeg', '-v', 'error', '-y'] + entradas +
                   ['-filter_complex', ';'.join(filtros), '-map', '[a]', wav], check=True)
    # sonoridade: mede e leva a ALVO_LUFS (terror precisa de silêncio: não comprime)
    r = subprocess.run(['ffmpeg', '-nostats', '-i', wav, '-af', 'ebur128', '-f', 'null', '-'],
                       capture_output=True, text=True).stderr
    medido = float(r.rsplit('I:', 1)[1].split('LUFS')[0])
    ganho = ALVO_LUFS - medido
    print(f'som: {medido:.1f} LUFS -> {ALVO_LUFS} (ganho {ganho:+.1f} dB)')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', video, '-i', wav, '-map', '0:v', '-map', '1:a',
                    '-af', f'volume={ganho:.2f}dB,alimiter=limit=0.79:attack=2:release=80',
                    '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', saida], check=True)
    os.remove(wav)


# ---------------------------------------------------------------- principal
def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('montagem'); ap.add_argument('saida')
    ap.add_argument('--rapido', action='store_true'); ap.add_argument('--sem-som', action='store_true')
    ap.add_argument('--de', type=float, default=0); ap.add_argument('--ate', type=float, default=None)
    ap.add_argument('--previa', default='')
    a = ap.parse_args()
    cfg = json.load(open(a.montagem))
    prepara(cfg, 540 if a.rapido else 1080)
    ate = a.ate if a.ate is not None else cfg['duracao']

    for c in CENAS:
        if 'im' in c:
            print(f"cena {c['ini']:>4}–{c['fim']:<4} quadro {c['img']}: "
                  f"{'FALTA (cartão provisório)' if c['falta'] else os.path.relpath(c['arq'], RAIZ)}")

    if a.previa:
        os.makedirs(a.previa, exist_ok=True)
        for c in CENAS:
            i = int((c['ini'] + c['fim']) / 2 * FPS)
            b, _ = quadro(i)
            Image.frombytes('RGB', (W, H), b).save(f"{a.previa}/cena_{c['ini']:05.1f}.png")
        print('prévias em', a.previa)
        return

    tmp = tempfile.NamedTemporaryFile(suffix='.mp4', delete=False).name
    ff = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24',
                           '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-', '-c:v', 'libx264',
                           '-preset', 'medium', '-crf', '19', '-pix_fmt', 'yuv420p', tmp], stdin=subprocess.PIPE)
    idx = range(int(a.de * FPS), int(ate * FPS))
    brilho = {}
    with Pool(os.cpu_count()) as pool:
        for n, (b, l) in enumerate(pool.imap(quadro, idx, chunksize=4)):
            ff.stdin.write(b)
            if l is not None:
                t = idx[n] / FPS
                c = next((c for c in CENAS if c['ini'] <= t < c['fim']), CENAS[-1])
                brilho.setdefault((c['ini'], c.get('img')), []).append(l)
            if n % (FPS * 5) == 0:
                print(f'  {idx[n] / FPS:5.1f} s', flush=True)
    ff.stdin.close(); ff.wait()

    print('brilho médio por cena (meta 25–45 nas cenas de noite):')
    for (ini, img), ls in brilho.items():
        m = float(np.mean(ls[1:-1] or ls))
        aviso = '' if img is None or 25 <= m <= 45 else '  <- fora da meta'
        print(f'  {ini:>4}s  quadro {img or "—":>3}  {m:5.1f}{aviso}')

    if a.sem_som:
        os.replace(tmp, a.saida)
    else:
        monta_som(cfg, tmp, a.saida, a.de, ate); os.remove(tmp)
    print('pronto:', a.saida)


if __name__ == '__main__':
    main()
