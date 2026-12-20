# Assobio do Silbón: uma nota de assobio humano real (Freesound 369296, CC0) esticada e afinada nota a nota.
# Gera assobio_*.wav (48 kHz mono) usados pelo som.py. Uso: python3 producao/tvs-02-silbon/assobio.py
import os, numpy as np, librosa, soundfile as sf
A = os.path.dirname(os.path.abspath(__file__)); SR = 48000
src = os.path.join(A, '../../sons/12_silbon_freesound_CC0/369296_Whistling_Tunes.mp3')
y, _ = librosa.load(src, sr=SR, mono=True, offset=5.76, duration=0.6)
y = y / (np.abs(y).max() + 1e-9)
base = librosa.effects.time_stretch(y, rate=0.6 / 5.0)            # nota sustentada de ~5 s
base = librosa.effects.pitch_shift(base, sr=SR, n_steps=-3)          # ~806 Hz: dó do Silbón
def ler(st, dur, semi, bend=None, vib=0.0, seed=0):
    """lê `dur` s da nota sustentada, afinada em `semi` semitons; bend(t)→semitons extra; vib = vibrato em semitons"""
    n = int(dur * SR); t = np.arange(n) / SR
    s = semi + (bend(t) if bend else 0) + vib * np.sin(2 * np.pi * 5.5 * t)
    pos = st * SR + np.cumsum(2 ** (s / 12)); pos = np.clip(pos, 0, len(base) - 2)
    out = np.interp(pos, np.arange(len(base)), base)
    a = int(0.03 * SR); env = np.ones(n); env[:a] = np.linspace(0, 1, a); env[-a:] = np.linspace(1, 0, a)
    return out * env
def frase(notas):   # [(t, dur, semi, bend, vib, vol)]
    fim = max(t + d for t, d, *_ in notas); o = np.zeros(int((fim + 0.1) * SR))
    for i, (t, d, s, b, v, vol) in enumerate(notas):
        x = ler(0.3 + i * 0.4, d, s, b, v) * vol; k = int(t * SR); o[k:k + len(x)] += x
    return o
scoop = lambda t: -1.2 * np.exp(-t / 0.05)   # entra a nota de baixo pra cima, como assobio de boca
SEMI = [0, 2, 4, 5, 7, 9, 11]
# 1) dó-ré-mi colado nas palavras do narrador (tempos relativos a 29.36)
T = [29.36, 29.55, 29.86, 30.16, 30.53, 30.98, 31.27]
doremi = frase([(t - T[0], (T[i + 1] - t + 0.06) if i < 6 else 0.75, SEMI[i], scoop, 0.15 if i == 6 else 0.05, 1) for i, t in enumerate(T)])
# 2) escala longe (devagar)
longe = frase([(i * 0.38, 0.42, s, scoop, 0.06, 1) for i, s in enumerate(SEMI)])
# 3) susto: nota "si" aguda puxada de baixo, longa
susto = ler(1.0, 1.1, 12, lambda t: -5 * np.exp(-t / 0.12), 0.25)
# 4) desafinado: descendo, torto, e escorregando no fim
desaf = frase([(i * 0.2, 0.24, s + (0.9 if i % 2 else -0.8), scoop, 0.3, 1) for i, s in enumerate(reversed(SEMI))]
              + [(1.4, 0.9, -1, lambda t: -9 * (t / 0.9) ** 1.5, 0.4, 1)])
# 5) três notas curtas (gancho e lembretes)
tres = frase([(i * 0.22, 0.26, s, scoop, 0.05, 1) for i, s in enumerate([0, 4, 7])])
for nome, x in [('doremi', doremi), ('longe', longe), ('susto', susto), ('desaf', desaf), ('tres', tres)]:
    sf.write(os.path.join(A, f'assobio_{nome}.wav'), (0.9 * x / np.abs(x).max()).astype(np.float32), SR)
    print(nome, round(len(x) / SR, 2), 's')
