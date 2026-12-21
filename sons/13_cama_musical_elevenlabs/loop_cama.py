# Faz o loop sem emenda da cama B (ponto achado por correlação: 10 ciclos do motivo, 1,000 → 38,080 s) com crossfade de 1 s.
# Uso: python3 -I sons/13_cama_musical_elevenlabs/loop_cama.py [B|C]  →  cama_loop.wav (B) / cama_loop_C.wav (C) (estéreo 44,1 kHz, −20 LUFS)
# C (terror): 6 ciclos do motivo de 6 s, 2,5 → 38,506 s (achado por correlação do espectro, 0,957).
import os, sys, numpy as np, soundfile as sf, subprocess
V = sys.argv[1] if len(sys.argv) > 1 else 'B'
CFG = {'B': ('cama_B_ninar.mp3', 1.0, 38.080226757, 'cama_loop.wav'), 'C': ('cama_C_terror.mp3', 2.5, 38.506, 'cama_loop_C.wav')}[V]
A = os.path.dirname(os.path.abspath(__file__)); tmp = os.path.join(A, '_b.wav')
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', os.path.join(A, CFG[0]), '-ar', '44100', tmp], check=True)
y, sr = sf.read(tmp); os.remove(tmp)
a, b, cf = int(CFG[1] * sr), int(CFG[2] * sr), int(1.0 * sr)
corpo = y[a:b].copy(); w = np.sin(np.linspace(0, np.pi / 2, cf))[:, None]
corpo[:cf] = y[a:a + cf] * w + y[b:b + cf] * w[::-1]   # equal-power: o fim do loop continua no começo
sf.write(os.path.join(A, '_l.wav'), corpo, sr)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', os.path.join(A, '_l.wav'), '-af', 'loudnorm=I=-20:TP=-3:LRA=7', '-ar', '44100', os.path.join(A, CFG[3])], check=True)
os.remove(os.path.join(A, '_l.wav')); print('ok', CFG[3], round(len(corpo) / sr, 2), 's')
