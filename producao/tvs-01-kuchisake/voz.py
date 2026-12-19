# Tratamento da narração (Meio-dia 01, Kuchisake-onna).
# Entrada: audio/narrador.m4a + audio/ela.m4a (CapCut) e os tempos das palavras (faster-whisper) em audio/*_palavras.json.
# Faz: pausas dramáticas (reticências e antes das revelações), sussurro misturado nas falas de tensão,
#      ênfase nas palavras fortes, falas dela (mais grave, lenta, sussurrada, com eco) encaixadas no lugar,
#      cadeia de voz (EQ, compressor, de-esser) e −16 LUFS.
# Saída: voz.wav (48 kHz mono) e voz_tempos.json (tempo novo de cada palavra, para legenda e animação).
# Uso: python3 producao/tvs-01-kuchisake/voz.py
import json, os, subprocess, tempfile, numpy as np
A = os.path.dirname(os.path.abspath(__file__)); SR = 48000
def carrega(f, filtro=None):
    cmd = ['ffmpeg', '-v', 'error', '-i', f] + (['-af', filtro] if filtro else []) + ['-ac', '1', '-ar', str(SR), '-f', 'f32le', '-']
    return np.frombuffer(subprocess.run(cmd, capture_output=True, check=True).stdout, np.float32).copy()
def salva(x, f): subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', f], input=x.astype(np.float32).tobytes(), check=True)
def filtra(x, filtro):
    fd, t = tempfile.mkstemp(suffix='.wav'); os.close(fd); salva(x, t); y = carrega(t, filtro); os.remove(t); return y

# ---------- sussurro: mantém o envelope do espectro e troca a fase por ruído (voz sem cordas vocais) ----------
def sussurro(x, seed=1):
    n, h = 2048, 512; w = np.hanning(n).astype(np.float32); rng = np.random.default_rng(seed)
    pad = np.concatenate([np.zeros(n), x, np.zeros(n)]); out = np.zeros_like(pad); norm = np.zeros_like(pad)
    for i in range(0, len(pad) - n, h):
        X = np.fft.rfft(pad[i:i + n] * w); mag = np.abs(X)
        mag = np.convolve(mag, np.ones(9) / 9, 'same')              # alisa a harmônica: sobra só o "formato" da voz
        Y = mag * np.exp(1j * rng.uniform(0, 2 * np.pi, len(mag)))
        out[i:i + n] += np.fft.irfft(Y) * w; norm[i:i + n] += w * w
    y = (out / np.maximum(norm, 1e-3))[n:n + len(x)]
    y = filtra(y, 'highpass=f=350,equalizer=f=3500:t=q:w=1:g=4')
    return y * (np.sqrt((x ** 2).mean()) / max(1e-6, np.sqrt((y ** 2).mean())))
def reverb(x, seg=1.6, mix=0.3, seed=3):
    rng = np.random.default_rng(seed); L = int(seg * SR); t = np.arange(L) / SR
    ir = rng.standard_normal(L) * np.exp(-t * 6.9 / seg); ir[:int(0.012 * SR)] = 0; ir /= np.sqrt((ir ** 2).sum())
    m = 1 << int(np.ceil(np.log2(len(x) + L))); y = np.fft.irfft(np.fft.rfft(x, m) * np.fft.rfft(ir, m), m)[:len(x) + L]
    return np.concatenate([x, np.zeros(L)]) * (1 - mix) + y * mix

# ---------- narrador ----------
nar = carrega(os.path.join(A, 'audio/narrador.m4a'))
W = json.load(open(os.path.join(A, 'audio/narrador_palavras.json')))
fr = int(0.01 * SR); ener = np.array([np.sqrt((nar[i:i + fr] ** 2).mean()) for i in range(0, len(nar), fr)])
def corte(i):  # ponto mais silencioso entre o fim da palavra i e o começo da i+1
    a = W[i][2] - 0.06; b = (W[i + 1][1] if i + 1 < len(W) else W[i][2] + 0.3) + 0.04
    ia, ib = int(a * 100), max(int(a * 100) + 1, int(b * 100)); return (ia + int(np.argmin(ener[ia:ib]))) / 100

# pausa extra depois da palavra (índice → segundos); 'ELA:n' encaixa a fala n dela ali
PAUSA = {5: .5, 7: .9, 11: .35, 14: .4, 23: .15, 26: .3, 36: .3, 42: .2, 45: .8, 50: .5, 53: .4, 57: .2, 58: .35, 60: .6, 62: .8,
         70: .3, 78: .4, 81: .2, 83: .5, 84: .6, 87: .3, 89: .6, 97: .2, 100: .2, 102: .7, 103: .3, 106: .2, 107: .3, 112: .6,
         113: .6, 116: .7, 123: .2, 127: .4, 130: .6, 136: .15, 140: .3, 141: .3, 145: .6, 146: .6, 148: .4, 149: .7, 154: .1,
         157: .35, 162: .4, 167: .2, 171: .3, 174: .4, 181: .5, 193: .4, 199: .3, 200: .5, 203: .2, 205: .8, 210: .9, 213: .3,
         215: .3, 217: (.35, 0, 1.0), 220: .3, 222: .4, 225: .3, 229: .9, 233: .6, 235: .3, 238: .8, 240: .4, 243: .5, 249: .3,
         251: .6, 252: .15, 253: .15, 254: 1.0, 262: (.35, 1, 1.3), 265: .4}
# só os momentos de impacto ficam com pausa longa; o resto fica curtinho (a voz do CapCut já respira entre as frases)
IMPACTO = {5: .4, 7: .7, 45: .6, 62: .5, 84: .45, 89: .35, 102: .35, 145: .35, 146: .45, 149: .35, 205: .4, 210: .6,
           229: .5, 233: .35, 238: .5, 251: .35, 254: .6}
PAUSA = {i: (IMPACTO[i] if i in IMPACTO else (p if isinstance(p, tuple) else round(p * 0.25, 3))) for i, p in PAUSA.items()}
PAUSA[217] = (.3, 0, .6); PAUSA[262] = (.3, 1, .8)
# sussurro misturado (palavras de..até → quanto)
SUSS = [(37, 45, .35), (79, 84, .55), (141, 146, .6), (206, 217, .5), (263, 268, .45)]
# palavras fortes (+dB)
FORTE = [13, 14, 17, 36, 48, 62, 84, 89, 98, 101, 143, 146, 149, 157, 171, 179, 203, 210, 220, 225, 238, 240, 251, 254, 265, 268]

# ganho por amostra: ênfase nas palavras fortes, transição suave
gan = np.ones(len(nar), np.float32)
for i in FORTE: a, b = int(W[i][1] * SR), int(W[i][2] * SR); gan[a:b] = 10 ** (2.5 / 20)
k = np.hanning(int(0.06 * SR)); gan = np.convolve(gan, k / k.sum(), 'same').astype(np.float32); nar = nar * gan
# sussurro: mistura por trecho
sus = sussurro(nar); mix = np.zeros(len(nar), np.float32)
for a, b, q in SUSS: mix[int((W[a][1] - .05) * SR):int((W[b][2] + .1) * SR)] = q
k = np.hanning(int(0.15 * SR)); mix = np.convolve(mix, k / k.sum(), 'same')
nar = nar * (1 - mix * 0.8) + sus * mix * 1.1

# ---------- ela: mais grave, mais lenta, sussurrada, dobrada e com eco ----------
ela = carrega(os.path.join(A, 'audio/ela.m4a'), 'rubberband=pitch=0.82:tempo=0.8')
E = json.load(open(os.path.join(A, 'audio/ela_palavras.json')))
falas = []
for a, b in [(0, 2), (3, 4)]:
    s = ela[max(0, int((E[a][1] / 0.8 - .05) * SR)):int((E[b][2] / 0.8 + .15) * SR)]
    s = s * np.minimum(1, np.minimum(np.arange(len(s)), np.arange(len(s))[::-1]) / (0.02 * SR))
    grave = filtra(s, 'rubberband=pitch=0.6') * 0.35                           # camada grave por baixo
    v = s * 0.45 + sussurro(s, 7) * 0.9 + grave
    r = reverb(v, 1.8 if a == 0 else 2.6, 0.35 if a == 0 else 0.5); cauda = int((0.5 if a == 0 else 0.9) * SR)
    r = r[:len(v) + cauda]; r[-cauda:] *= np.linspace(1, 0, cauda) ** 2; falas.append(r)

# ---------- monta: corta o narrador nos pontos de pausa e encaixa as falas ----------
pedacos, tempos, ini, desl = [], [], 0.0, 0.0
pontos = sorted(PAUSA)
for i in pontos:
    c = corte(i); p = PAUSA[i]; pedacos.append(nar[int(ini * SR):int(c * SR)])
    for j, w in enumerate(W):
        if ini <= w[1] < c: tempos.append({'p': w[0], 'i': round(w[1] + desl, 3), 'f': round(w[2] + desl, 3)})
    if isinstance(p, tuple):
        antes, n, depois = p; pedacos.append(np.zeros(int(antes * SR))); fala = falas[n]
        t0 = c + desl + antes; pal = ['Eu', 'sou', 'bonita?'] if n == 0 else ['E', 'agora?']; src = E[:3] if n == 0 else E[3:]
        for w, s in zip(pal, src): tempos.append({'p': w, 'i': round(t0 + (s[1] - src[0][1]) / 0.8, 3), 'f': round(t0 + (s[2] - src[0][1]) / 0.8, 3), 'ela': 1})
        pedacos.append(fala); pedacos.append(np.zeros(int(depois * SR))); desl += antes + len(fala) / SR + depois
    else: pedacos.append(np.zeros(int(p * SR))); desl += p
    ini = c
pedacos.append(nar[int(ini * SR):]); pedacos.append(np.zeros(int(1.0 * SR)))
for w in W:
    if w[1] >= ini: tempos.append({'p': w[0], 'i': round(w[1] + desl, 3), 'f': round(w[2] + desl, 3)})
voz = np.concatenate(pedacos).astype(np.float32)
# cadeia final: limpa grave, calor, presença, de-esser, compressor suave, −16 LUFS
voz = filtra(voz, 'highpass=f=70,equalizer=f=140:t=q:w=1:g=2,equalizer=f=3200:t=q:w=1.2:g=1.5,deesser=i=0.4,'
                  'acompressor=threshold=0.08:ratio=3:attack=8:release=120:makeup=1.6,loudnorm=I=-16:TP=-1.5:LRA=9')
salva(voz, os.path.join(A, 'voz.wav'))
json.dump({'dur': round(len(voz) / SR, 3), 'palavras': tempos}, open(os.path.join(A, 'voz_tempos.json'), 'w'), ensure_ascii=False, indent=0)
print('voz.wav', round(len(voz) / SR, 2), 's,', len(tempos), 'palavras')
