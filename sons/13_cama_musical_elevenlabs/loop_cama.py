# Faz o loop sem emenda da cama B (ponto achado por correlação: 10 ciclos do motivo, 1,000 → 38,080 s) com crossfade de 1 s.
# Uso: python3 -I sons/13_cama_musical_elevenlabs/loop_cama.py  →  cama_loop.wav (estéreo 44,1 kHz, −20 LUFS)
import os, numpy as np, soundfile as sf, subprocess
A = os.path.dirname(os.path.abspath(__file__)); tmp = os.path.join(A, '_b.wav')
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', os.path.join(A, 'cama_B_ninar.mp3'), '-ar', '44100', tmp], check=True)
y, sr = sf.read(tmp); os.remove(tmp)
a, b, cf = int(1.0 * sr), int(38.080226757 * sr), int(1.0 * sr)
corpo = y[a:b].copy(); w = np.sin(np.linspace(0, np.pi / 2, cf))[:, None]
corpo[:cf] = y[a:a + cf] * w + y[b:b + cf] * w[::-1]   # equal-power: o fim do loop continua no começo
sf.write(os.path.join(A, '_l.wav'), corpo, sr)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', os.path.join(A, '_l.wav'), '-af', 'loudnorm=I=-20:TP=-3:LRA=7', '-ar', '44100', os.path.join(A, 'cama_loop.wav')], check=True)
os.remove(os.path.join(A, '_l.wav')); print('ok cama_loop.wav', round(len(corpo) / sr, 2), 's')
