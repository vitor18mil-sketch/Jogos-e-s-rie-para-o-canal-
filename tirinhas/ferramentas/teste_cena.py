"""Vídeo-teste de uma cena do mito (Kojiki): Izanagi acende o dente do pente no salão de Yomi e vê Izanami.

Mesma cena nos dois estilos, para o criador escolher: voxel e 2D pixel art (sprites no cenário 3D).
Sem voz (a narração é gravada no CapCut). Sons reais CC0 do Freesound (tirinhas/sons/CREDITOS.csv).

Uso:
  python3 tirinhas/ferramentas/teste_cena.py voxel            -> tirinhas/saida/teste_yomi_voxel.mp4
  python3 tirinhas/ferramentas/teste_cena.py 2d --quadros 1.2,3.5,6,8.5,11   (só imagens para conferir)
"""
import argparse, json, os, subprocess, sys
import numpy as np
from PIL import Image

RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
SONS = os.path.join(RAIZ, 'tirinhas', 'sons')
SAIDA = os.path.join(RAIZ, 'tirinhas', 'saida')
CACHE = os.path.join(RAIZ, 'tirinhas', 'cache')
W, H, F, FPS = 1080, 1920, 3, 24
DUR = 12.6
IZANAGI, IZANAMI = np.array([-1.35, 0, 1.15]), np.array([0.55, 0, -0.95])


def suave(x):
    x = min(1.0, max(0.0, x)); return x * x * (3 - 2 * x)


def trecho(t, a, b):
    return suave((t - a) / (b - a))


def L(a, b, k):
    return [float(x + (y - x) * k) for x, y in zip(a, b)]


# planos (cortes estilo filme; a câmera anda devagar dentro de cada um)
PLANOS = [
    (0.0, 4.6, dict(pos=([-3.3, 2.7, 4.7], [-2.85, 2.45, 4.0]), alvo=([0.1, 0.8, -0.6], [0.3, 0.75, -0.8]), fov=52)),     # por cima do ombro
    (4.6, 7.8, dict(pos=([-1.0, 1.55, 1.55], [-0.7, 1.35, 1.15]), alvo=([0.55, 0.62, -0.95], [0.55, 0.6, -0.95]), fov=52)),  # Izanami
    (7.8, 10.2, dict(pos=([0.05, 1.75, 0.1], [-0.08, 1.72, 0.25]), alvo=([-1.35, 1.3, 1.15], [-1.5, 1.28, 1.3]), fov=55)),   # o rosto dele
    (10.2, DUR, dict(pos=([1.55, 1.25, -2.35], [1.45, 1.35, -2.2]), alvo=([-1.4, 0.9, 1.4], [-1.7, 0.9, 1.7]), fov=50)),   # por trás dela, ele recua
]


def camera(t):
    for a, b, c in PLANOS:
        if a <= t < b or (b == DUR and t >= a):
            k = suave((t - a) / (b - a)) * 0.85 + (t - a) / (b - a) * 0.15
            return {'pos': L(*c['pos'], k), 'alvo': L(*c['alvo'], k), 'fov': c['fov']}


def estado(t):
    b = 0.0
    if t >= 0.8: b = trecho(t, 0.8, 1.5)
    if t >= 2.0: b = 1 + trecho(t, 2.0, 2.5)
    afasta = 0.35 * trecho(t, 9.0, 9.8) + 0.9 * trecho(t, 10.4, 12.4)
    rumo = (IZANAGI - IZANAMI) / np.linalg.norm(IZANAGI - IZANAMI)
    pos = IZANAGI + rumo * afasta
    return {
        'braco': round(b, 4), 'chama': round(trecho(t, 2.5, 3.1), 4),
        'raios': round(trecho(t, 5.1, 5.6), 4), 'ergue': round(trecho(t, 6.6, 7.5), 4),
        'medo': 1 if t >= 7.8 else 0, 'izanagiPos': [round(float(x), 4) for x in pos],
        'forca': (0.6 if 7.8 <= t < 10.2 else 1.0) - 0.25 * trecho(t, 11.6, 12.6),   # no close a chama está perto da câmera
    }


def pedidos(estilo, tempos):
    return [{'nome': f'{estilo}_{i:04d}', 'cena': 'chama', 'estilo': estilo, 't': round(t, 4), 'w': W // F, 'h': H // F,
             'cam': camera(t), 'estado': estado(t)} for i, t in tempos]


def renderiza(estilo, tempos, pasta):
    os.makedirs(pasta, exist_ok=True)
    arq = os.path.join(pasta, 'pedidos.json')
    json.dump(pedidos(estilo, tempos), open(arq, 'w'))
    subprocess.run(['node', os.path.join(RAIZ, 'e-se', 'palco3d', 'capturar.mjs'), arq, pasta, '/tirinhas/palco/yomi.html'], check=True)


VIN = None


def acabamento(png, t, i):
    """Amplia sem suavizar, vinheta, grão de filme e fade de entrada/saída."""
    global VIN
    im = np.asarray(Image.open(png).convert('RGB').resize((W, H), Image.NEAREST)).astype(np.float32)
    if VIN is None:
        y, x = np.mgrid[0:H, 0:W]; r = np.hypot((x - W / 2) / (W / 2), (y - H / 2) / (H / 2))
        VIN = (1 - 0.55 * np.clip(r - 0.45, 0, 1) ** 1.4)[..., None].astype(np.float32)
    rng = np.random.default_rng(i)
    g = rng.normal(0, 3.5, (H // 3, W // 3, 1)).astype(np.float32).repeat(3, 0).repeat(3, 1)
    fade = min(1.0, t / 0.7) * min(1.0, max(0.0, (DUR - t) / 0.8))
    im = (im * VIN + g) * fade
    return np.clip(im, 0, 255).astype(np.uint8)


# ------------------------------------------------------------------ áudio
SR = 48000


def ler(nome, ini=0.0):
    a = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'quiet', '-i', os.path.join(SONS, nome), '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'],
                                     capture_output=True).stdout, np.float32).reshape(-1, 2)
    return a[int(ini * SR):]


def rms_norm(a, db):
    r = np.sqrt((a ** 2).mean()) + 1e-9
    return a * (10 ** (db / 20) / r)


def pico_norm(a, db):
    return a * (10 ** (db / 20) / (np.abs(a).max() + 1e-9))


def audio(destino):
    n = int(DUR * SR); mix = np.zeros((n, 2), np.float32); tt = np.arange(n) / SR

    def poe(a, t0, env=None):
        i = int(t0 * SR); a = a[:max(0, n - i)]
        if env is not None: a = a * env[i:i + len(a), None]
        mix[i:i + len(a)] += a

    def laco(a, t0, t1):
        reps = int(np.ceil((t1 - t0) * SR / len(a))) + 1
        return np.tile(a, (reps, 1))[:int((t1 - t0) * SR)]

    k_chama = np.array([trecho(t, 2.5, 3.1) for t in tt[::480]]).repeat(480)[:n]
    poe(laco(rms_norm(ler('drone.mp3', 8.0), -24), 0, DUR), 0)
    poe(rms_norm(ler('gota.mp3', 1.8)[:int(6 * SR)], -34), 0)
    poe(pico_norm(ler('estalo.mp3', 0.3), -8), 1.92)                       # o dente do pente quebra
    poe(pico_norm(ler('acende.mp3'), -5), 2.42)                            # a chama pega
    perto = np.where((tt >= 7.8) & (tt < 10.2), 1.6, 1.0).astype(np.float32)
    poe(laco(rms_norm(ler('fogo.mp3', 1.0), -30), 2.5, DUR), 2.5, k_chama * perto)
    poe(pico_norm(ler('impacto.mp3'), -5), 4.58)                           # corte para Izanami
    k_raio = np.array([trecho(t, 5.1, 5.6) * (1.0 if 4.6 <= t < 7.8 else 0.55) for t in tt[::480]]).repeat(480)[:n]
    poe(laco(rms_norm(ler('raio.mp3'), -24), 5.1, DUR), 5.1, k_raio)
    poe(pico_norm(ler('coracao.mp3'), -9)[:int(4.8 * SR)], 7.8)            # coração dele
    poe(pico_norm(ler('impacto.mp3'), -12), 10.18)
    fade = np.minimum(1, tt / 0.5) * np.clip((DUR - tt) / 1.0, 0, 1)
    mix *= fade[:, None]
    mix = np.tanh(mix * 2.3) / 1.35
    mix.astype(np.float32).tofile(destino)


def video(estilo):
    tempos = [(i, i / FPS) for i in range(int(DUR * FPS))]
    pasta = os.path.join(CACHE, estilo)
    renderiza(estilo, tempos, pasta)
    os.makedirs(SAIDA, exist_ok=True)
    wav = os.path.join(CACHE, f'audio_{estilo}.f32'); audio(wav)
    out = os.path.join(SAIDA, f'teste_yomi_{estilo}.mp4')
    ff = subprocess.Popen(['ffmpeg', '-y', '-v', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
                           '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', wav,
                           '-c:v', 'libx264', '-preset', 'medium', '-crf', '21', '-pix_fmt', 'yuv420p',
                           '-af', 'alimiter=limit=0.8:level=false', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', out], stdin=subprocess.PIPE)
    for i, t in tempos:
        ff.stdin.write(acabamento(os.path.join(pasta, f'{estilo}_{i:04d}.png'), t, i).tobytes())
    ff.stdin.close(); ff.wait()
    print('ok', out)


if __name__ == '__main__':
    ap = argparse.ArgumentParser(); ap.add_argument('estilo', choices=['voxel', '2d']); ap.add_argument('--quadros')
    a = ap.parse_args()
    if a.quadros:
        ts = [float(x) for x in a.quadros.split(',')]
        pasta = os.path.join(CACHE, 'quadros_' + a.estilo)
        renderiza(a.estilo, list(enumerate(ts)), pasta)
        for i, t in enumerate(ts):
            Image.fromarray(acabamento(os.path.join(pasta, f'{a.estilo}_{i:04d}.png'), t, i)).save(os.path.join(pasta, f'q_{t:05.2f}.png'))
        print('quadros em', pasta)
    else:
        video(a.estilo)
