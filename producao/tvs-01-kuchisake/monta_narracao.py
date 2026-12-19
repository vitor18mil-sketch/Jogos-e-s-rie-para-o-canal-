# Monta a narração do Meio-dia 01 a partir dos blocos da ElevenLabs (sem gastar crédito).
# Entrada: narracao_11labs/{A,B,C,D,E}.mp3 + palavras.json + testes_voz/expressivo_victor_abertura2.mp3 (falas 1-2).
# Faz: ganho fixo (ajustes do diretor de áudio), pausas longas encurtadas, ELA encaixada,
#      momentos "no ouvido" (esconderijo; ELA "bonita?" e "E agora?") (estéreo: sussurro seco e próximo num ouvido só) e aceleração leve sem mudar o tom.
# Saída: narracao_11labs/narracao_final.wav (estéreo 48 kHz) e narracao_final.mp3 (para ouvir).
# Uso: python3 producao/tvs-01-kuchisake/monta_narracao.py [velocidade]   (padrão 1.10)
import json, os, sys, subprocess, tempfile, numpy as np

A_ = os.path.dirname(os.path.abspath(__file__)); N = os.path.join(A_, 'narracao_11labs'); SR = 48000
VEL = float(sys.argv[1]) if len(sys.argv) > 1 else 1.10
db = lambda g: 10 ** (g / 20)
sil = lambda s: np.zeros(int(s * SR), np.float32)

def load(f, a=None, b=None, fi=0.015, fo=0.015):
    cmd = ['ffmpeg', '-v', 'error', '-i', f] + (['-ss', str(a)] if a is not None else []) + (['-to', str(b)] if b is not None else []) \
          + ['-ac', '1', '-ar', str(SR), '-f', 'f32le', '-']
    x = np.frombuffer(subprocess.run(cmd, capture_output=True, check=True).stdout, np.float32).copy()
    n = int(fi * SR); x[:n] *= np.linspace(0, 1, n); n = int(fo * SR); x[-n:] *= np.linspace(1, 0, n); return x

def filtra(x, filtro, canais=1):
    fd, t = tempfile.mkstemp(suffix='.f32'); os.close(fd); x.astype(np.float32).tofile(t)
    y = subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', str(canais), '-i', t, '-af', filtro,
                        '-ac', str(canais), '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    os.remove(t); return np.frombuffer(y, np.float32).copy()

def sussurro(x, seed=1):  # mesmo método do voz.py: envelope do espectro com fase aleatória (voz sem cordas vocais)
    n, h = 2048, 512; w = np.hanning(n).astype(np.float32); rng = np.random.default_rng(seed)
    pad = np.concatenate([np.zeros(n), x, np.zeros(n)]); out = np.zeros_like(pad); norm = np.zeros_like(pad)
    for i in range(0, len(pad) - n, h):
        mag = np.convolve(np.abs(np.fft.rfft(pad[i:i + n] * w)), np.ones(9) / 9, 'same')
        out[i:i + n] += np.fft.irfft(mag * np.exp(1j * rng.uniform(0, 2 * np.pi, len(mag)))) * w; norm[i:i + n] += w * w
    y = (out / np.maximum(norm, 1e-3))[n:n + len(x)].astype(np.float32)
    y = filtra(y, 'highpass=f=300,equalizer=f=3500:t=q:w=1:g=4')
    return y * (np.sqrt((x ** 2).mean()) / max(1e-6, np.sqrt((y ** 2).mean())))

def encurta(x, lim=0.7, alvo=0.5, thr=-45):  # pausas > lim viram alvo (pedido do diretor de áudio)
    fr = int(0.01 * SR); e = np.array([20 * np.log10(np.sqrt((x[i:i + fr] ** 2).mean()) + 1e-9) for i in range(0, len(x), fr)])
    q = e < thr; out = []; last = 0; i = 0
    while i < len(q):
        if q[i]:
            j = i
            while j < len(q) and q[j]: j += 1
            if (j - i) * 0.01 > lim and i > 0 and j < len(q):
                a, b = i * fr, j * fr; sobra = (b - a) - int(alvo * SR); out.append(x[last:a + int(alvo * SR) // 2]); last = a + int(alvo * SR) // 2 + sobra
            i = j
        else: i += 1
    out.append(x[last:]); return np.concatenate(out)

def ouvido(x, lado, ar=0.45):
    """Sussurro 'no ouvido': seco, grave de proximidade, mais ar, quase todo num ouvido só."""
    y = x * (1 - ar) + sussurro(x, 5) * ar * 1.1
    y = filtra(y, 'equalizer=f=140:t=q:w=1:g=5,equalizer=f=6500:t=q:w=1.5:g=3,acompressor=threshold=-26dB:ratio=3:attack=3:release=60')
    y = y * db(8)  # ganho de compensação (diretor de áudio: audível no celular em mono)
    perto = y * db(2)
    longe = filtra(np.concatenate([sil(0.0006), y])[:len(y)], 'lowpass=f=1200') * db(-14)  # sombra da cabeça
    return np.stack([perto, longe], 1) if lado == 'E' else np.stack([longe, perto], 1)

centro = lambda x: np.stack([x, x], 1) * db(-1.5)  # voz normal: no meio, um pouco abaixo para o ouvido se destacar
t = lambda s: int(s * SR)

# ---- abertura (falas 1-2, teste aprovado) ----
ab = os.path.join(A_, 'testes_voz/expressivo_victor_abertura2.mp3')
abertura = np.concatenate([load(ab, 0, 3.45, fo=0.03), sil(0.15), load(ab, 3.85, 5.75)]) * db(-3)
# ---- bloco A (3-17) ----
P = json.load(open(os.path.join(N, 'palavras.json'), encoding='utf-8'))
inicioA = [w for w in P['A'] if w[0].lower().startswith('último')][0][1] - 0.35  # tira o suspiro antes de 'O último ônibus' (retenção)
A = load(os.path.join(N, 'A.mp3'), inicioA); A[t(29.8 - inicioA):t(32.9 - inicioA)] *= db(-2); A[t(33.7 - inicioA):t(36.9 - inicioA)] *= db(-2)
# ---- bloco B (18-33): "Não se mexe… Não respira… Passos." no ouvido esquerdo ----
B = load(os.path.join(N, 'B.mp3'))
B1, B_ouv, B2 = B[:t(2.75)], B[t(2.75):t(8.55)], B[t(8.55):]
# ---- bloco C (34-41) ----
C = load(os.path.join(N, 'C.mp3'), fo=0.04)
# ---- bloco D (42-62): ELA "Eu… sou… bonita?" e "E agora?" no ouvido direito ("Perto demais" voltou ao centro) ----
D = load(os.path.join(N, 'D.mp3')); D[:t(2.75)] *= db(3)
D1, D_ouv, D2, D3 = D[:t(7.1)], D[t(7.1):t(9.1)], D[t(9.1):t(10.99)], D[t(10.99):t(44.0)]
D4 = D[t(44.0):]
E = os.path.join(N, 'E.mp3')
bonita = load(E, 6.00, 9.45, 0.02, 0.04)
for a, b in [(6.59, 7.01), (7.65, 8.46)]: bonita[t(a - 6):t(b - 6)] *= db(-10)
bonita *= db(13)
agora = load(E, 3.85, 5.00, 0.02, 0.04) * db(15)

# pausas: ajustes do analista de retenção (tempos finais ≈ fonte / VEL)
partes = [centro(abertura), centro(sil(0.3)), centro(encurta(A)), centro(sil(0.2)),
          centro(encurta(B1)), centro(sil(0.25)), ouvido(encurta(B_ouv, alvo=0.66), 'E'), centro(sil(0.2)), centro(encurta(B2)), centro(sil(0.2)),
          centro(encurta(C)), centro(sil(0.6)),
          centro(encurta(np.concatenate([D1, D_ouv, D2]), alvo=0.66)), centro(sil(0.5)),
          ouvido(bonita, 'D') * db(3), centro(sil(0.4)), centro(encurta(D3)), centro(sil(0.6)),
          ouvido(agora, 'D') * db(3), centro(sil(0.7)), centro(encurta(D4))]
x = np.concatenate(partes).astype(np.float32)

# aceleração leve sem mudar o tom
if abs(VEL - 1) > 1e-3: x = filtra(x.reshape(-1), f'rubberband=tempo={VEL}:pitch=1:channels=together', 2).reshape(-1, 2)
# ganho fixo para -16 LUFS e pico abaixo de -1,5 dB
raw = os.path.join(N, 'narracao_final.wav'); fd, tmp = tempfile.mkstemp(suffix='.f32'); os.close(fd); x.tofile(tmp)
med = subprocess.run(['ffmpeg', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', tmp, '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr
I = float([l for l in med.splitlines() if l.strip().startswith('I:')][-1].split()[1])
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', tmp, '-af',
                f'volume={-16 - I:.2f}dB,alimiter=limit=0.84:level=false', raw], check=True)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', raw, '-b:a', '192k', raw.replace('.wav', '.mp3')], check=True); os.remove(tmp)
print(f'velocidade {VEL}  duração {len(x) / SR:.1f} s  ->', raw)
