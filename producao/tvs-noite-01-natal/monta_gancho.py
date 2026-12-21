# Monta o gancho agressivo (bordão das TVs) a partir de uma tomada da ElevenLabs: corta as pausas pelo silêncio real
# (silencedetect) e acelera um pouco. Saída: narracao_11labs/A1G.wav (+ palavras em palavras.json['A1G']). Não gasta crédito.
# Uso: python3 monta_gancho.py A1T3
import sys, subprocess, re, json, numpy as np, soundfile as sf
k = sys.argv[1]; src = f'narracao_11labs/{k}.mp3'
GAPS = [0.16, 0.2, 0.45, 0.65]           # entre: "Duas tevês" | "um monstro te caça" | "o outro te salva" | "KRÂMPUS" | "Tômte"
# (criador, 21/12: nomes atropelados → respiro antes de cada nome; "Tômte" sussurrado +6 dB)
GANHO = [0, 0, 0, 0, 6]
TEMPO = 1.0                               # só o 1,10× do monta_previa (1,18× atropelava as palavras)
log = subprocess.run(['ffmpeg', '-v', 'info', '-i', src, '-af', 'silencedetect=n=-32dB:d=0.15', '-f', 'null', '-'], capture_output=True, text=True).stderr
ini = [float(x) for x in re.findall(r'silence_start: ([0-9.]+)', log)]; fim = [float(x) for x in re.findall(r'silence_end: ([0-9.]+)', log)]
dur = sf.info(src).duration if False else float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', src], capture_output=True, text=True).stdout)
falas, t0 = [], 0.0
for a, b in zip(ini, fim + [dur]):
    falas.append((t0, a)); t0 = b
if t0 < dur - 0.05: falas.append((t0, dur))
falas = [(max(0, a - 0.04), b + 0.06) for a, b in falas if b - a > 0.08]
assert len(falas) == 5, falas
a = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', src, '-ac', '1', '-ar', '44100', '-f', 'f32le', '-'], capture_output=True).stdout, np.float32)
partes = []
for j, (x, y) in enumerate(falas):
    if j: partes.append(np.zeros(int(GAPS[j - 1] * 44100), np.float32))
    partes.append(a[int(x * 44100):int(y * 44100)] * 10 ** (GANHO[j] / 20))
tmp = '/tmp/claude-0/s/618568905882/scratchpad/gancho/junto.wav'
sf.write(tmp, np.concatenate(partes), 44100)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', tmp, '-af', f'atempo={TEMPO:.4f},alimiter=limit=0.95', '-ar', '44100', '-ac', '1', 'narracao_11labs/A1G.wav'], check=True)
from faster_whisper import WhisperModel
m = WhisperModel('small', device='cpu', compute_type='int8')
x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', 'narracao_11labs/A1G.wav', '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'], capture_output=True).stdout, np.float32)
segs, _ = m.transcribe(x, language='pt', word_timestamps=True)
ws = [[w.word.strip(), round(w.start, 3), round(w.end, 3)] for s in segs for w in s.words]
assert len(ws) == 12, ws
P = json.load(open('narracao_11labs/palavras.json')); P['A1G'] = ws; json.dump(P, open('narracao_11labs/palavras.json', 'w'), ensure_ascii=False)
print(k, 'gancho', round(sf.info('narracao_11labs/A1G.wav').duration, 2), 's (fica', round(sf.info('narracao_11labs/A1G.wav').duration / 1.10, 2), 's no vídeo):', ' '.join(f'{w}@{b:.2f}' for w, b, _ in ws))
