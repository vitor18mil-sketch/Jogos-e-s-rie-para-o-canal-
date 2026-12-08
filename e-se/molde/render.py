"""Molde da série "E SE...?": lê o roteiro (JSON) de um episódio e gera o MP4 com áudio mixado.

Uso:
  python3 e-se/molde/render.py e-se/episodios/01-gravidade.json                 # vídeo completo
  python3 e-se/molde/render.py e-se/episodios/01-gravidade.json --quadros 2.5,8.1  # só PNGs nesses segundos

Formato fixo (não mudar por episódio): gancho em tela cheia -> tirinha de 6 quadros (só o ativo se mexe,
borda âmbar, zoom de 10%) -> final com os 6 acesos + pergunta -> transição que volta ao gancho (loop).
Tempos do roteiro: "t" de cena (0 = início do quadro 1). O gancho vem antes e tem tempos próprios.
"""
import argparse, hashlib, json, math, os, subprocess, sys, wave
import numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont

AQUI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, AQUI)
from sala import LW, LH, BG, LUZ, POSES  # noqa: E402

ESE = os.path.dirname(AQUI)
FONTE = os.path.join(ESE, 'fontes', 'Anton-Regular.ttf')
VOZ = os.path.join(ESE, 'vozes', 'pt_BR-faber-medium.onnx')
CACHE = os.path.join(ESE, 'cache')
SR = 44100

W, H, FPS = 1080, 1920, 24
PW, PH = 500, 432
COLX = [30, 550]
ROWY = [312, 754, 1196]
AMBER = (255, 176, 32)
FUNDO = (26, 20, 34)
HOOK_RECT = (30, 560, 1020, int(1020 * PH / PW))      # x, y, w, h do quadro em tela cheia no gancho


# ------------------------------------------------------------------ utilidades
def smooth(x):
    x = min(1.0, max(0.0, x)); return x * x * (3 - 2 * x)


def back(x):
    x = min(1.0, max(0.0, x)); c1 = 1.70158; c3 = c1 + 1
    return 1 + c3 * (x - 1) ** 3 + c1 * (x - 1) ** 2


def quique(x):
    x = min(1.0, max(0.0, x)); n, d = 7.5625, 2.75
    if x < 1 / d: return n * x * x
    if x < 2 / d: x -= 1.5 / d; return n * x * x + 0.75
    if x < 2.5 / d: x -= 2.25 / d; return n * x * x + 0.9375
    x -= 2.625 / d; return n * x * x + 0.984375


EASE = {'linear': lambda x: min(1.0, max(0.0, x)), 'suave': smooth, 'back': back, 'quique': quique,
        'queda': lambda x: min(1.0, max(0.0, x)) ** 2, 'corte': lambda x: 1.0 if x >= 1 else 0.0}


def lerp(a, b, t):
    return a + (b - a) * t


def fonte(px):
    return ImageFont.truetype(FONTE, px)


def texto_contorno(texto, px, cor, contorno=(0, 0, 0), borda=8, largura_max=None):
    """Imagem RGBA de texto com contorno; quebra linhas se passar de largura_max."""
    f = fonte(px)
    linhas = [texto]
    if largura_max:
        linhas, atual = [], ''
        for p in texto.split():
            cand = (atual + ' ' + p).strip()
            if f.getlength(cand) + 2 * borda > largura_max and atual:
                linhas.append(atual); atual = p
            else:
                atual = cand
        linhas.append(atual)
    alt = int(px * 1.18)
    larg = int(max(f.getlength(l) for l in linhas)) + 2 * borda + 4
    im = Image.new('RGBA', (larg, alt * len(linhas) + 2 * borda + int(px * 0.25)), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    for k, l in enumerate(linhas):
        x = (larg - f.getlength(l)) / 2
        d.text((x, borda + k * alt), l, font=f, fill=cor + (255,), stroke_width=borda, stroke_fill=contorno + (255,))
    return im


def colar(base, im, cx, cy, escala=1.0, alfa=1.0, rot=0.0):
    if escala <= 0.01 or alfa <= 0.01: return
    if abs(escala - 1) > 1e-3:
        im = im.resize((max(1, int(im.width * escala)), max(1, int(im.height * escala))), Image.BICUBIC)
    if abs(rot) > 0.2:
        im = im.rotate(rot, resample=Image.BICUBIC, expand=True)
    if alfa < 1:
        a = im.getchannel('A').point(lambda v: int(v * alfa)); im = im.copy(); im.putalpha(a)
    base.alpha_composite(im, (int(cx - im.width / 2), int(cy - im.height / 2)))


# ------------------------------------------------------------------ cena: atores com quadros-chave
class Ator:
    def __init__(self, nome, d):
        self.nome = nome
        self.z = d.get('z', 0)
        ks, ult = [], {'x': 0, 'y': 0, 'rot': 0, 'escala': 1}
        for k in sorted(d['keys'], key=lambda k: k['t']):
            ult = {**ult, **{c: k[c] for c in ('x', 'y', 'rot', 'escala') if c in k}}
            ks.append({**ult, 't': k['t'], 'ease': k.get('ease', 'suave')})
        self.keys = ks
        self.poses = sorted(d['poses'], key=lambda p: p[0])
        self.oscila = d.get('oscila', [])
        self.treme = d.get('treme', [])

    def estado(self, T):
        ks = self.keys
        if T <= ks[0]['t']:
            s = dict(ks[0])
        elif T >= ks[-1]['t']:
            s = dict(ks[-1])
        else:
            for a, b in zip(ks, ks[1:]):
                if a['t'] <= T < b['t']:
                    e = EASE[b['ease']]((T - a['t']) / max(1e-6, b['t'] - a['t']))
                    s = {c: lerp(a[c], b[c], e) for c in ('x', 'y', 'rot', 'escala')}
                    break
        for o in self.oscila:
            if T > o['de']:
                w = smooth((T - o['de']) / o.get('rampa', 1.2)) * (1 - smooth((T - o['ate']) / 0.3))
                v, f = o.get('vel', 1.0), o.get('fase', 0.0)
                s['x'] += w * o.get('ax', 1.5) * math.sin(0.9 * v * T + f)
                s['y'] += w * o.get('ay', 1.2) * math.sin(0.7 * v * T + 1.7 * f)
                s['rot'] += w * o.get('rot', 3) * math.sin(0.8 * v * T + f)
        for tr in self.treme:
            if tr['de'] < T < tr['ate']:
                k = (T - tr['de']) / (tr['ate'] - tr['de']) * tr.get('forca', 0.7)
                s['x'] += k * math.sin(T * 60 + self.z); s['y'] += 0.7 * k * math.sin(T * 47 + self.z)
        pose = self.poses[0][1]
        for t, p in self.poses:
            if T >= t: pose = p
        s['pose'] = pose
        return s


def por_sprite(img, spr, x, y, rot, escala):
    if abs(escala - 1) > 0.01:
        spr = spr.resize((max(1, round(spr.width * escala)), max(1, round(spr.height * escala))), Image.NEAREST)
    if abs(rot) > 0.6:
        spr = spr.rotate(-rot, resample=Image.NEAREST, expand=True)
    img.alpha_composite(spr, (int(round(x - spr.width / 2)), int(round(y - spr.height / 2))))


class Cena:
    def __init__(self, ep):
        self.atores = sorted([Ator(n, d) for n, d in ep['atores'].items()], key=lambda a: a.z)
        self.por_nome = {a.nome: a for a in self.atores}
        self.efeitos = ep.get('efeitos', [])
        self.parts = {}
        for i, ef in enumerate(self.efeitos):
            if ef['tipo'] == 'bolhas':
                r = np.random.default_rng(21 + i); n = ef.get('n', 30)
                self.parts[i] = [dict(ts=lerp(ef['de'], ef['ate'], k / n), v=r.uniform(7, 15), ang=r.uniform(-0.6, 0.6),
                                      rf=r.uniform(1.2, 2.5), ph=r.uniform(0, 6.3), tf=ef['queda'] + r.uniform(0, 0.3),
                                      yf=r.uniform(*ef.get('chao', [94, 106])), drift=r.uniform(-0.4, 0.1))
                                 for k in range(n)]
        self._cache = {}

    def _bolhas(self, d, i, ef, T):
        a = self.por_nome[ef['ator']]
        for b in self.parts[i]:
            if T < b['ts']: continue
            s = a.estado(b['ts'])
            th = math.radians(s['rot'])
            ox, oy = s['x'] + 5 * math.sin(th), s['y'] - 5 * math.cos(th)
            dx, dy = math.sin(th + b['ang']), -math.cos(th + b['ang'])

            def pos(t):
                dt = t - b['ts']; dist = b['v'] * 1.2 * (1 - math.exp(-dt / 1.2))
                return (ox + dx * dist + 1.2 * math.sin(1.3 * t + b['ph']),
                        oy + dy * dist + b['drift'] * dt * 3 + math.sin(1.1 * t + b['ph']))
            if T < b['tf']:
                x, y = pos(T); r = b['rf'] * min(1, 0.4 + (T - b['ts']) / 0.25)
                d.ellipse([x - r, y - r, x + r, y + r], fill=(98, 54, 30, 255))
                d.point((int(x - r * 0.4), int(y - r * 0.4)), fill=(220, 190, 160, 255))
            else:
                x0, y0 = pos(b['tf']); k = (T - b['tf']) / 0.35
                if k < 1:
                    y = lerp(y0, b['yf'], k * k); r = b['rf']
                    d.ellipse([x0 - r, y - r, x0 + r, y + r], fill=(98, 54, 30, 255))
                else:
                    d.ellipse([x0 - b['rf'] - 1, b['yf'] - 0.6, x0 + b['rf'] + 1, b['yf'] + 0.6], fill=(84, 44, 26, 255))

    def _estrelas(self, d, ef, T):
        if not (ef['de'] <= T < ef.get('ate', 1e9)): return
        s = self.por_nome[ef['ator']].estado(T)
        cx, cy = s['x'] + ef.get('dx', 0), s['y'] + ef.get('dy', -10)
        for k in range(3):
            a = T * 5 + k * 2.094
            x, y = cx + 8 * math.cos(a), cy + 2.5 * math.sin(a)
            c = (255, 230, 90, 255)
            d.point([(x, y), (x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1)], fill=c)

    def render(self, T):
        """Cena em baixa resolução (LH x LW x 3, float 0..1) com luz de fim de tarde."""
        key = round(T * FPS)
        if key in self._cache: return self._cache[key]
        fr = int(T * 12)
        img = BG.convert('RGBA')
        for a in self.atores:
            s = a.estado(T)
            por_sprite(img, POSES[s['pose']](fr), s['x'], s['y'], s['rot'], s['escala'])
        d = ImageDraw.Draw(img)
        for i, ef in enumerate(self.efeitos):
            if ef['tipo'] == 'bolhas': self._bolhas(d, i, ef, T)
            elif ef['tipo'] == 'estrelas': self._estrelas(d, ef, T)
        c = np.asarray(img.convert('RGB'), np.float32) / 255
        out = np.clip(c * (0.74 + LUZ) + LUZ * 0.08, 0, 1)
        if len(self._cache) > 400: self._cache.clear()
        self._cache[key] = out
        return out


# ------------------------------------------------------------------ câmera e acabamento do quadro
_vin = {}


def vinheta(w, h):
    if (w, h) not in _vin:
        yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
        r2 = ((xx / w - 0.5) / 0.5) ** 2 + ((yy / h - 0.5) / 0.5) ** 2
        _vin[(w, h)] = (1 - 0.32 * np.clip(r2, 0, 2) ** 1.3)[..., None]
    return _vin[(w, h)]


def vista(cena_lr, w, h, zoom, cx, cy, dx=0, dy=0):
    zoom = max(1.0, zoom)
    s = w / LW * zoom
    hw, hh = w / (2 * s), h / (2 * s)
    cx = min(max(cx, hw), LW - hw); cy = min(max(cy, hh), LH - hh)
    M = np.float32([[s, 0, w / 2 - s * cx + dx], [0, s, h / 2 - s * cy + dy]])
    img = cv2.warpAffine(cena_lr, M, (w, h), flags=cv2.INTER_NEAREST, borderMode=cv2.BORDER_REPLICATE)
    brilho = np.clip(img - 0.62, 0, 1)
    img = img + 0.55 * cv2.GaussianBlur(brilho, (0, 0), w / 45)
    return np.clip(img * vinheta(w, h), 0, 1)


def apagar(img):
    g = img.mean(axis=2, keepdims=True)
    return (img * 0.35 + g * 0.65) * 0.5


def moldura(img_f, ativo, numero):
    im = Image.fromarray((img_f * 255).astype(np.uint8)).convert('RGBA')
    d = ImageDraw.Draw(im)
    w, h = im.size
    b = 9 if ativo else 6
    d.rectangle([0, 0, w - 1, h - 1], outline=(AMBER if ativo else (8, 6, 10)) + (255,), width=b)
    if numero:
        r = 24; cx, cy = 14 + r, 14 + r
        d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=(AMBER if ativo else (235, 228, 214)) + (255,), outline=(0, 0, 0, 255), width=4)
        f = fonte(34); t = str(numero)
        d.text((cx - f.getlength(t) / 2, cy - 24), t, font=f, fill=(0, 0, 0, 255))
    return im


_sombra = {}


def sombra(w, h):
    if (w, h) not in _sombra:
        m = Image.new('L', (w + 80, h + 80), 0)
        ImageDraw.Draw(m).rectangle([40, 40, 40 + w, 40 + h], fill=170)
        m = Image.fromarray(cv2.GaussianBlur(np.asarray(m), (0, 0), 14))
        s = Image.new('RGBA', m.size, (0, 0, 0, 255)); s.putalpha(m)
        _sombra[(w, h)] = s
    return _sombra[(w, h)]


# ------------------------------------------------------------------ onomatopeias e textos
CORES = {'amarelo': ((255, 214, 0), (226, 40, 40)), 'vermelho': ((235, 36, 36), (255, 214, 0)),
         'branco': ((255, 255, 255), None)}
_txt = {}


def onomatopeia_img(texto, cor, px, estrela=True):
    k = (texto, cor, px, estrela)
    if k in _txt: return _txt[k]
    corl, fundo = CORES[cor]
    t = texto_contorno(texto, px, corl, borda=max(6, px // 14))
    if estrela and fundo:
        r = np.random.default_rng(abs(hash(texto)) % 2 ** 32)
        rx, ry = t.width * 0.62 + 30, t.height * 0.75 + 30
        im = Image.new('RGBA', (int(rx * 2 + 20), int(ry * 2 + 20)), (0, 0, 0, 0))
        cx, cy = im.width / 2, im.height / 2
        n = 16
        pts = []
        for i in range(n * 2):
            a = math.pi * i / n
            f = (1.0 if i % 2 == 0 else 0.68) * r.uniform(0.9, 1.08)
            pts.append((cx + rx * f * math.cos(a), cy + ry * f * math.sin(a)))
        d = ImageDraw.Draw(im)
        d.polygon(pts, fill=(0, 0, 0, 255))
        pts2 = [(cx + (x - cx) * 0.93, cy + (y - cy) * 0.9) for x, y in pts]
        d.polygon(pts2, fill=fundo + (255,))
        im.alpha_composite(t, (int(cx - t.width / 2), int(cy - t.height / 2)))
        t = im
    _txt[k] = t
    return t


# ------------------------------------------------------------------ narração (Piper) e áudio
def voz(texto, vel):
    os.makedirs(CACHE, exist_ok=True)
    h = hashlib.md5(('%s|%s' % (texto, vel)).encode()).hexdigest()[:12]
    p = os.path.join(CACHE, 'voz_%s.wav' % h)
    if not os.path.exists(p):
        subprocess.run([sys.executable, '-m', 'piper', '-m', VOZ, '-f', p, '--length-scale', str(vel)],
                       input=texto.encode(), check=True, capture_output=True)
    return p


def ler_wav(p):
    with wave.open(p) as w:
        sr, ch, n = w.getframerate(), w.getnchannels(), w.getnframes()
        x = np.frombuffer(w.readframes(n), '<i2').astype(np.float32) / 32767
    if ch > 1: x = x.reshape(-1, ch).mean(1)
    if sr != SR: x = np.interp(np.arange(int(len(x) * SR / sr)) * sr / SR, np.arange(len(x)), x)
    return x


def som(nome):
    for p in (os.path.join(ESE, 'sons', 'pacote', nome + '.wav'), os.path.join(ESE, 'sons', nome + '.wav')):
        if os.path.exists(p): return p
    raise FileNotFoundError('som não encontrado: ' + nome)


# ------------------------------------------------------------------ episódio
class Episodio:
    def __init__(self, path):
        self.ep = ep = json.load(open(path, encoding='utf-8'))
        self.cena = Cena(ep)
        self.g = ep['gancho']
        self.G = self.g['dur']
        self.Q = ep['quadros']
        assert len(self.Q) == 6, 'o formato pede exatamente 6 quadros'
        self.TF = self.Q[-1]['ate']                       # fim da cena
        self.F = ep.get('final', {}).get('dur', 2.0)
        self.LOOP = 0.35
        self.total = self.G + self.TF + self.F
        self.vel = ep.get('narracao_velocidade', 0.95)
        self.alvo = self.g.get('quadro', 3) - 1           # quadro de onde vem o gancho
        self.falas = []                                   # (inicio_video, dur, texto, legenda)
        for f in ep.get('narracao', []):
            tv = f['t'] if f.get('no_gancho') else self.G + f['t']
            p = voz(f['texto'], self.vel)
            self.falas.append((tv, len(ler_wav(p)) / SR, f['texto'], f.get('legenda', True), p))
        self.eventos = ep.get('eventos', [])
        self.header = self._header()
        self.fundo = self._fundo()

    # ---------- layout fixo
    def _fundo(self):
        im = Image.new('RGBA', (W, H), FUNDO + (255,)); d = ImageDraw.Draw(im)
        for y in range(0, H, 22):
            for x in range((y // 22) % 2 * 11, W, 22):
                d.ellipse([x - 2, y - 2, x + 2, y + 2], fill=(38, 30, 50, 255))
        return im

    def _header(self):
        im = Image.new('RGBA', (W, 312), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
        tag = 'E SE...? #%02d' % self.ep['numero']
        f = fonte(46); tw = f.getlength(tag)
        d.rounded_rectangle([W / 2 - tw / 2 - 22, 150, W / 2 + tw / 2 + 22, 210], 12, fill=AMBER + (255,), outline=(0, 0, 0, 255), width=4)
        d.text((W / 2 - tw / 2, 148), tag, font=f, fill=(0, 0, 0, 255))
        px = 66
        while fonte(px).getlength(self.ep['titulo']) > 1000: px -= 2
        t = texto_contorno(self.ep['titulo'], px, (255, 255, 255), borda=6)
        im.alpha_composite(t, (int(W / 2 - t.width / 2), 212))
        return im

    def rect(self, i):
        return COLX[i % 2], ROWY[i // 2], PW, PH

    # ---------- câmera do quadro i no tempo de cena T
    def camera(self, i, T):
        q = self.Q[i]
        cs = q['cortes']
        c = cs[0]
        for k in cs:
            if T >= k['t']: c = k
        dt = max(0.0, T - c['t'])
        z = c.get('zoom', 1.0) * (1 + c.get('deriva', 0.0) * dt)
        cx = c.get('centro', [LW / 2, LH / 2])[0] + c.get('pan', [0, 0])[0] * dt
        cy = c.get('centro', [LW / 2, LH / 2])[1] + c.get('pan', [0, 0])[1] * dt
        return z, cx, cy

    def impacto(self, T):
        """soco de zoom e tremida vindos das onomatopeias (tempo de cena)."""
        z, dx, dy = 0.0, 0.0, 0.0
        for e in self.eventos:
            dtt = T - e['t']
            if dtt < 0 or dtt > 0.6: continue
            if e.get('soco'):
                z += e['soco'] * math.exp(-dtt / 0.12)
            if e.get('tremida'):
                a = e['tremida'] * math.exp(-dtt / 0.15)
                dx += a * math.sin(dtt * 90); dy += a * math.cos(dtt * 71)
        return z, dx, dy

    def quadro_img(self, i, T, ativo, w=PW, h=PH, extra=(0, 0, 0)):
        q = self.Q[i]
        Tq = min(max(T, q['de']), q['ate'] - 1 / FPS)
        z, cx, cy = self.camera(i, Tq)
        img = vista(self.cena.render(Tq), w, h, z + extra[0], cx, cy, extra[1], extra[2])
        if not ativo: img = apagar(img)
        return moldura(img, ativo, i + 1)

    def ativo(self, T):
        for i, q in enumerate(self.Q):
            if q['de'] <= T < q['ate']: return i
        return 5

    # ---------- desenho de um frame
    def frame(self, v):
        im = self.fundo.copy()
        G, TF = self.G, self.TF
        if v < G:
            self._gancho(im, v)
        elif v < G + TF:
            self._tirinha(im, v - G)
        else:
            self._final(im, v - G - TF)
        return im

    def _texto_gancho(self, im, alfa=1.0):
        tag = texto_contorno('E SE...? #%02d' % self.ep['numero'], 44, AMBER, borda=5)
        colar(im, tag, W / 2, 150 + tag.height / 2, alfa=alfa)
        t = texto_contorno(self.g['texto'], 92, (255, 255, 255), borda=8, largura_max=1000)
        colar(im, t, W / 2, 225 + t.height / 2, alfa=alfa)

    def _hook_panel(self, T, rect, alfa_ui=1.0):
        x, y, w, h = [int(round(a)) for a in rect]
        z = self.g.get('zoom', 1.15) + self.impacto(T)[0]
        img = vista(self.cena.render(T), w, h, z * (1 + 0.03 * (T - self.g['T'])), *self.g.get('centro', [62, 54]))
        return moldura(img, True, None), x, y

    def _gancho(self, im, v):
        T = self.g['T'] + v
        k = smooth((v - (self.G - 0.28)) / 0.28)            # encolhe para o quadro de origem
        if k > 0:
            self._grade(im, -1, 0.0, alfa=min(1, 2 * k))
        r = [lerp(a, b, k) for a, b in zip(HOOK_RECT, self.rect(self.alvo))]
        p, x, y = self._hook_panel(T, r)
        im.alpha_composite(sombra(p.width, p.height), (x - 40 + 10, y - 40 + 14))
        im.alpha_composite(p, (x, y))
        if k < 0.5: self._texto_gancho(im, 1 - 2 * k)
        self._textos(im, v, None, gancho=True)
        self._legendas(im, v, None)

    def _grade(self, im, ativo, T, alfa=1.0, acesos=None):
        camada = Image.new('RGBA', (W, H), (0, 0, 0, 0))
        camada.alpha_composite(self.header)
        for i in range(6):
            if i == ativo: continue
            lit = acesos is not None and acesos[i] > 0
            p = self.quadro_img(i, T if lit else (self.Q[i]['de'] if T < self.Q[i]['de'] else T), lit)
            x, y, _, _ = self.rect(i)
            if lit and acesos[i] < 1:
                s = 1 + 0.06 * math.sin(math.pi * acesos[i])
                p = p.resize((int(PW * s), int(PH * s)), Image.BICUBIC); x -= (p.width - PW) // 2; y -= (p.height - PH) // 2
            camada.alpha_composite(p, (x, y))
        if alfa < 1:
            a = camada.getchannel('A').point(lambda q: int(q * alfa)); camada.putalpha(a)
        im.alpha_composite(camada)

    def _tirinha(self, im, T):
        i = self.ativo(T)
        self._grade(im, i, T)
        q = self.Q[i]
        s = 1 + 0.10 * back((T - q['de']) / 0.18)
        w, h = int(PW * s), int(PH * s)
        zi, dx, dy = self.impacto(T)
        p = self.quadro_img(i, T, True, w, h, (zi, dx * s * 2.2, dy * s * 2.2))
        x, y, _, _ = self.rect(i)
        x = x + PW // 2 - w // 2 + int(dx * 3); y = y + PH // 2 - h // 2 + int(dy * 3)
        x = min(max(x, 4), W - w - 4)
        im.alpha_composite(sombra(w, h), (x - 40 + 12, y - 40 + 16))
        im.alpha_composite(p, (x, y))
        self._textos(im, T, (x, y, w, h))
        self._legendas(im, self.G + T, i)

    def _final(self, im, u):
        T = self.TF + u                                    # a cena continua (gato pisca, estrelas giram)
        lim = self.F - self.LOOP
        if u < lim:
            acesos = [smooth((u - 0.07 * k) / 0.25) for k in range(6)]
            self._grade(im, -1, min(T, self.TF - 1 / FPS), acesos=[1 if a >= 1 else max(a, 1e-3) for a in acesos])
            # o quadro 6 segue vivo
            p = self.quadro_img(5, self.TF - 1 / FPS, True)
            im.alpha_composite(p, self.rect(5)[:2])
            self._cta(im, smooth(u / 0.3))
            self._legendas(im, self.G + T, 5)
        else:
            k = smooth((u - lim) / self.LOOP)              # volta para o gancho (loop)
            self._grade(im, -1, self.TF - 1 / FPS, alfa=1 - min(1, 2 * k), acesos=[1] * 6)
            r = [lerp(b, a, k) for a, b in zip(HOOK_RECT, self.rect(self.alvo))]
            p, x, y = self._hook_panel(self.g['T'], r)
            im.alpha_composite(sombra(p.width, p.height), (x - 40 + 10, y - 40 + 14))
            im.alpha_composite(p, (x, y))
            self._texto_gancho(im, max(0.0, 2 * k - 1))

    def _cta(self, im, a):
        texto = self.ep.get('final', {}).get('texto', "QUAL 'E SE' VOCÊ QUER VER? COMENTA.")
        px = 54
        while fonte(px).getlength(texto) > 940: px -= 2
        f = fonte(px); tw = f.getlength(texto)
        ban = Image.new('RGBA', (int(tw + 60), px + 44), (0, 0, 0, 0)); d = ImageDraw.Draw(ban)
        d.rounded_rectangle([0, 0, ban.width - 1, ban.height - 1], 14, fill=AMBER + (255,), outline=(0, 0, 0, 255), width=5)
        d.text((30, 12), texto, font=f, fill=(0, 0, 0, 255))
        colar(im, ban, W / 2, 1668 - ban.height / 2 - 6, escala=0.6 + 0.4 * back(a), alfa=min(1, a * 2))

    def _textos(self, im, T, rect, gancho=False):
        for e in self.eventos:
            if gancho != bool(e.get('no_gancho')): continue
            if 'texto' not in e: continue
            dur = e.get('dur', 0.9)
            u = T - e['t']
            if u < 0 or u > dur: continue
            estilo = e.get('estilo', 'onomatopeia')
            if estilo == 'contagem':
                t = onomatopeia_img(e['texto'], 'branco', 210, False)
            else:
                t = onomatopeia_img(e['texto'], e.get('cor', 'amarelo'), e.get('tam', 96))
            esc = back(u / 0.18) * (1 + 0.05 * math.sin(u * 14) * math.exp(-u * 3))
            alfa = 1 - smooth((u - (dur - 0.15)) / 0.15)
            esc *= 1 + 0.12 * smooth((u - (dur - 0.15)) / 0.15)
            if rect is None or e.get('tela'):
                px, py = e.get('pos', [0.5, 0.5]); cx, cy = px * W, py * H
            else:
                x, y, w, h = rect; px, py = e.get('pos', [0.5, 0.45]); cx, cy = x + px * w, y + py * h
            colar(im, t, cx, cy, escala=esc * 0.85, alfa=alfa, rot=e.get('rot', 0))

    def _legendas(self, im, v, i):
        for tv, dur, texto, leg, _ in self.falas:
            if not leg or not (tv <= v < tv + dur + 0.15): continue
            t = texto_contorno(texto.upper(), 58, (255, 255, 255), borda=7, largura_max=980)
            if i is None:
                cy = HOOK_RECT[1] + HOOK_RECT[3] + 130
            else:
                row = i // 2
                cy = ROWY[row] + PH + 18 + t.height / 2 if row < 2 else ROWY[row] - 18 - t.height / 2
            a = min(1, (v - tv) / 0.08)
            colar(im, t, W / 2, cy, escala=0.92 + 0.08 * min(1, (v - tv) / 0.1), alfa=a)

    # ---------- áudio
    def audio(self, saida):
        n = int(self.total * SR) + SR
        fx = np.zeros(n, np.float32); vz = np.zeros(n, np.float32)

        def put(buf, t, x, g):
            i = int(max(0, t) * SR); j = min(n, i + len(x)); buf[i:j] += x[:j - i] * g
        for e in self.eventos:
            if 'som' in e:
                tv = e['t'] if e.get('no_gancho') else self.G + e['t']
                put(fx, tv - 0.03, ler_wav(som(e['som'])), e.get('volume', 0.9))
        zas = ler_wav(som('zas'))
        for q in self.Q[1:]:
            put(fx, self.G + q['de'] - 0.05, zas, 0.45)
        put(fx, self.G - 0.3, zas, 0.6)
        put(fx, self.G + self.TF + self.F - self.LOOP, zas, 0.6)
        put(fx, self.G + self.TF, ler_wav(som('ding')), 0.5)
        for tv, dur, _, _, p in self.falas:
            put(vz, tv, ler_wav(p), 1.0)
        tr = self.ep.get('trilha', {})
        mus = np.zeros(n, np.float32)
        if tr.get('arquivo'):
            m = ler_wav(som(tr['arquivo'])); reps = n // len(m) + 1
            mus = np.tile(m, reps)[:n] * tr.get('volume', 0.3)
            gate = np.ones(n, np.float32)
            for a, b in tr.get('silencio', []):
                ia, ib = int((self.G + a) * SR), int((self.G + b) * SR)
                fd = int(0.08 * SR)
                gate[ia:ib] = 0
                gate[max(0, ia - fd):ia] = np.linspace(1, 0, ia - max(0, ia - fd))
                gate[ib:ib + fd] = np.linspace(0, 1, len(gate[ib:ib + fd]))
            env = np.abs(fx * 0.6 + vz)
            k = int(0.25 * SR)
            env = np.convolve(env, np.ones(k) / k, mode='same')
            duck = 1 - 0.65 * np.clip(env / 0.08, 0, 1)
            mus = mus * gate * duck
            fim = int(self.total * SR); fd = int(0.25 * SR)
            mus[fim - fd:fim] *= np.linspace(1, 0.3, fd)
        mix = (fx + vz * 1.1 + mus)[:int(self.total * SR)]
        pk = np.max(np.abs(mix))
        if pk > 0.95: mix = mix / pk * 0.95
        with wave.open(saida, 'wb') as w:
            w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
            st = np.repeat((mix * 32767).astype('<i2')[:, None], 2, axis=1)
            w.writeframes(st.tobytes())

    def quadros_chave(self):
        L = ['%5.2f s  gancho: %s' % (0, self.g['texto'])]
        for i, q in enumerate(self.Q):
            L.append('%5.2f s  quadro %d: %s' % (self.G + q['de'], i + 1, q.get('nome', '')))
        for e in self.eventos:
            if 'texto' in e:
                L.append('%5.2f s    %s %s' % ((e['t'] if e.get('no_gancho') else self.G + e['t']), e['texto'], ('+ som ' + e['som']) if 'som' in e else ''))
        for tv, dur, texto, _, _ in self.falas:
            L.append('%5.2f s    voz: "%s" (%.1f s)' % (tv, texto, dur))
        L.append('%5.2f s  final: 6 quadros acesos + pergunta' % (self.G + self.TF))
        L.append('%5.2f s  volta ao gancho (loop) / fim em %.2f s' % (self.total - self.LOOP, self.total))
        return '\n'.join(sorted(L, key=lambda s: float(s.split('s')[0])))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('roteiro')
    ap.add_argument('--saida', help='MP4 de saída (padrão: e-se/saida/<nome>.mp4)')
    ap.add_argument('--quadros', help='só salvar PNGs nesses segundos, ex.: 1.0,5.2')
    a = ap.parse_args()
    ep = Episodio(a.roteiro)
    nome = os.path.splitext(os.path.basename(a.roteiro))[0]
    pasta = os.path.join(ESE, 'saida'); os.makedirs(pasta, exist_ok=True)
    if a.quadros:
        for s in a.quadros.split(','):
            p = os.path.join(pasta, '%s_%05.2fs.png' % (nome, float(s)))
            ep.frame(float(s)).convert('RGB').save(p); print(p)
        return
    out = a.saida or os.path.join(pasta, nome + '.mp4')
    wav = os.path.join(CACHE, nome + '_mix.wav'); os.makedirs(CACHE, exist_ok=True)
    ep.audio(wav)
    nf = int(round(ep.total * FPS))
    cmd = ['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', '%dx%d' % (W, H), '-r', str(FPS),
           '-i', '-', '-i', wav, '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p',
           '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', out]
    pr = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    for f in range(nf):
        pr.stdin.write(ep.frame(f / FPS).convert('RGB').tobytes())
        if f % 48 == 0: print('frame %d/%d' % (f, nf), flush=True)
    pr.stdin.close(); pr.wait()
    lista = out.replace('.mp4', '_quadros_chave.txt')
    open(lista, 'w', encoding='utf-8').write(ep.quadros_chave() + '\n')
    print(out); print(lista)


if __name__ == '__main__':
    main()
