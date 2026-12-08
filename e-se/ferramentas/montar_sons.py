"""Monta a biblioteca de sons da série "E SE...?" em e-se/sons/ (WAV 44,1 kHz mono).

Fontes (ver CREDITOS.csv):
- gravações já existentes no repositório (pasta sons/ do Ecos do Além: pacote "Universo", que é seu,
  e previews CC0 do Freesound);
- miau: Freesound #110011 (CC0), baixado do CDN;
- o resto é sintetizado aqui (sons de desenho: ding, tique, boing, pop, blub, zás, passarinhos, splat)
  e a trilha em loop (8 s, 120 bpm) é composta aqui. Tudo sem direitos de terceiros.

Os sons que estiverem em e-se/sons/pacote/ (pacote real enviado pelo criador) têm prioridade e não são refeitos.

Uso: python3 e-se/ferramentas/montar_sons.py   (refaz tudo; não apaga arquivos que você colocar à mão
com outros nomes). Para substituir um som por uma gravação sua, salve por cima com o mesmo nome
DEPOIS de rodar este script.
"""
import csv, os, subprocess, wave
import numpy as np

SR = 44100
AQUI = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.abspath(os.path.join(AQUI, '..', '..'))
SAIDA = os.path.join(RAIZ, 'e-se', 'sons')
LIB = os.path.join(RAIZ, 'sons')
rng = np.random.default_rng(7)


def salvar(nome, x):
    x = np.asarray(x, np.float64)
    pk = np.max(np.abs(x)) or 1
    x = x / pk * 0.89
    with wave.open(os.path.join(SAIDA, nome + '.wav'), 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((x * 32767).astype('<i2').tobytes())


def de_arquivo(nome, origem, inicio=0.0, dur=1.0, extra=''):
    af = 'silenceremove=start_periods=1:start_threshold=-40dB,atrim=%s:%s,afade=t=out:st=%s:d=0.12%s' % (
        inicio, inicio + dur, max(0, dur - 0.12), extra)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', origem, '-af', af, '-ar', str(SR), '-ac', '1',
                    os.path.join(SAIDA, nome + '.wav')], check=True)
    # normaliza o pico
    with wave.open(os.path.join(SAIDA, nome + '.wav')) as w:
        x = np.frombuffer(w.readframes(w.getnframes()), '<i2') / 32767
    salvar(nome, x)


def t_(d):
    return np.arange(int(d * SR)) / SR


def env(t, a=0.003, dec=0.2):
    return np.minimum(1, t / a) * np.exp(-t / dec)


def lowpass(x, fc):
    fc = np.broadcast_to(np.asarray(fc, float), x.shape)
    a = 1 - np.exp(-2 * np.pi * fc / SR)
    y = np.zeros_like(x); s = 0.0
    for i in range(len(x)):
        s += a[i] * (x[i] - s); y[i] = s
    return y


def sweep(t, f):
    return np.sin(2 * np.pi * np.cumsum(f) / SR)


# ---------------------------------------------------------------- sintetizados
def ding():
    t = t_(1.6)
    return sum(a * np.sin(2 * np.pi * 1318 * m * t) * np.exp(-t / d)
               for m, a, d in [(1, 1, 0.9), (2.0, 0.35, 0.4), (3.01, 0.2, 0.25), (4.2, 0.1, 0.15)]) * np.minimum(1, t / 0.002)


def tique():
    t = t_(0.12)
    return (np.sin(2 * np.pi * 3100 * t) * 0.6 + rng.normal(0, 1, len(t)) * 0.5) * np.exp(-t / 0.012)


def boing():
    t = t_(0.9)
    f = 180 + 120 * np.exp(-t / 0.08) + 40 * np.sin(2 * np.pi * 14 * t) * np.exp(-t / 0.4)
    return sweep(t, f) * env(t, 0.004, 0.3)


def pop():
    t = t_(0.09)
    return sweep(t, 900 * np.exp(-t / 0.02) + 180) * env(t, 0.001, 0.025)


def blub():
    x = np.zeros(int(1.5 * SR))
    for k in range(7):
        t0 = 0.05 + k * 0.18 + rng.uniform(-0.04, 0.04)
        f0 = rng.uniform(280, 520); d = rng.uniform(0.05, 0.09)
        t = t_(d)
        b = sweep(t, f0 * (1 + 4 * t / d)) * np.sin(np.pi * t / d) ** 1.5 * (0.9 - 0.08 * k)
        i = int(t0 * SR); x[i:i + len(b)] += b
    return x


def zas():
    t = t_(0.38)
    n = rng.normal(0, 1, len(t))
    fc = 400 + 7000 * np.sin(np.pi * np.clip(t / 0.3, 0, 1)) ** 2
    y = lowpass(n, fc) - lowpass(n, fc * 0.35)
    return y * np.sin(np.pi * np.clip(t / 0.38, 0, 1)) ** 2


def estrelas():
    x = np.zeros(int(1.8 * SR))
    for k in range(6):
        t = t_(0.09)
        b = sweep(t, 2600 + 1500 * t / 0.09) * np.sin(np.pi * t / 0.09)
        i = int((0.05 + k * 0.27 + (0.1 if k % 2 else 0)) * SR); x[i:i + len(b)] += b * (1 - 0.1 * k)
    return x


def splat():
    t = t_(0.45)
    n = rng.normal(0, 1, len(t))
    return lowpass(n, 2500 * np.exp(-t / 0.05) + 200) * env(t, 0.002, 0.09) + 0.6 * sweep(t, 140 * np.exp(-t / 0.1) + 50) * env(t, 0.002, 0.08)


def ploft():
    t = t_(0.5)
    n = rng.normal(0, 1, len(t))
    return 0.7 * lowpass(n, 900) * env(t, 0.002, 0.06) + sweep(t, 110 * np.exp(-t / 0.08) + 55) * env(t, 0.003, 0.12)


def pow_():
    t = t_(0.35)
    n = rng.normal(0, 1, len(t))
    return 0.8 * lowpass(n, 4000 * np.exp(-t / 0.03) + 300) * env(t, 0.001, 0.05) + sweep(t, 180 * np.exp(-t / 0.05) + 70) * env(t, 0.002, 0.09)


# ---------------------------------------------------------------- trilha (8 s, 120 bpm, loop perfeito)
def pluck(f, d, bright=0.5):
    n = int(SR / f); buf = rng.uniform(-1, 1, n)
    out = np.zeros(int(d * SR))
    for i in range(len(out)):
        v = buf[i % n]; out[i] = v
        buf[i % n] = 0.996 * (bright * v + (1 - bright) * buf[(i + 1) % n])
    return out * np.exp(-np.arange(len(out)) / SR / 0.6)


def trilha():
    L = int(8 * SR); x = np.zeros(L + SR)
    nota = lambda m: 440 * 2 ** ((m - 69) / 12)
    acordes = [[60, 64, 67, 72], [55, 59, 62, 67], [57, 60, 64, 69], [53, 57, 60, 65]]  # C G Am F
    baixos = [36, 43, 45, 41]
    ritmo = [0, 0.75, 1.0, 1.5, 2.25, 2.5, 3.0, 3.5]          # dedilhado de ukulele (em tempos)
    for c in range(4):
        for k, b in enumerate(ritmo):
            t0 = c * 2.0 + b * 0.5
            p = pluck(nota(acordes[c][k % 4] + 12), 0.7, 0.55) * (0.55 if k % 2 else 0.75)
            i = int(t0 * SR); x[i:i + len(p)] += p
        for b in (0, 2):
            t = t_(0.45); s = np.sin(2 * np.pi * nota(baixos[c]) * t) * env(t, 0.005, 0.25)
            i = int((c * 2.0 + b * 0.5) * SR); x[i:i + len(s)] += 0.9 * s
    for k in range(32):                                        # chocalho leve nos contratempos
        t = t_(0.06); s = rng.normal(0, 1, len(t)) * env(t, 0.002, 0.015) * (0.25 if k % 2 else 0.12)
        s = s - lowpass(s, 5000)
        i = int(k * 0.25 * SR); x[i:i + len(s)] += s
    x[:SR] += x[L:L + SR]                                      # o rabo volta para o começo: loop sem emenda
    return x[:L]


def main():
    os.makedirs(SAIDA, exist_ok=True)
    # sons que já vêm no pacote do criador (e-se/sons/pacote/) não são refeitos
    pacote = {f[:-4] for f in os.listdir(os.path.join(SAIDA, 'pacote')) if f.endswith('.wav')} if os.path.isdir(os.path.join(SAIDA, 'pacote')) else set()
    _salvar, _arq = salvar, de_arquivo
    globals()['salvar'] = lambda n, x: None if n in pacote else _salvar(n, x)
    globals()['de_arquivo'] = lambda n, *a, **k: None if n in pacote else _arq(n, *a, **k)
    U = os.path.join(LIB, '04_seus_sons_ja_prontos', 'sfx_universo_')
    cred = []
    for nome, fn in [('ding', ding), ('tique', tique), ('boing', boing), ('pop', pop), ('blub', blub),
                     ('zas', zas), ('estrelas', estrelas), ('splat', splat), ('ploft', ploft), ('pow', pow_),
                     ('trilha', trilha)]:
        salvar(nome, fn()); cred.append((nome, 'sintetizado por código (montar_sons.py)', 'próprio, sem direitos'))
    de_arquivo('vuuush', U + 'whoosh_3_lento_aereo.mp3', 0, 2.0)
    de_arquivo('swoosh', U + 'whoosh_1_rapido.mp3', 0, 0.9)
    de_arquivo('boom', U + 'impacto_1_boom_profundo.mp3', 0, 2.0)
    de_arquivo('tum', U + 'impacto_2_hit_cinematografico.mp3', 0, 0.9)
    de_arquivo('cabum', U + 'impacto_3_queda_sub_drop.mp3', 0, 2.0)
    for n in ('vuuush', 'swoosh', 'boom', 'tum', 'cabum'):
        cred.append((n, 'pacote "Universo" (sons/04_seus_sons_ja_prontos)', 'seu, sem direitos'))
    de_arquivo('crec', os.path.join(LIB, '03_freesound_CC0_preview', 'rachadura_madeira_1_CC0_freesound.mp3'), 0, 0.8)
    cred.append(('crec', 'Freesound, o_ciz (sons/03_freesound_CC0_preview)', 'CC0'))
    tmp = os.path.join(SAIDA, '_miau.mp3')
    if 'miau' not in pacote:
      subprocess.run(['curl', '-sS', '-o', tmp, 'https://cdn.freesound.org/previews/110/110011_1537422-hq.mp3'], check=True)
    de_arquivo('miau', tmp, 0, 1.4)
    if os.path.exists(tmp): os.remove(tmp)
    cred.append(('miau', 'Freesound #110011 "cat meow" https://freesound.org/s/110011/', 'CC0'))
    with open(os.path.join(SAIDA, 'CREDITOS.csv'), 'w', newline='', encoding='utf-8') as f:
        w = csv.writer(f); w.writerow(['arquivo', 'fonte', 'licenca'])
        w.writerows([(n + '.wav', a, b) for n, a, b in cred if n not in pacote])
        w.writerows([(n + '.wav', 'pacote do criador (ver pacote/README.md)', 'Mixkit Free License / CC0') for n in sorted(pacote)])
    print('ok:', sorted(os.listdir(SAIDA)))


if __name__ == '__main__':
    main()
