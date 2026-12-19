# Mapa de tempos da narração nova (ElevenLabs) × vídeo antigo, e dados das legendas.
# Entrada: narracao_11labs/narracao_final.wav + episodios/tvs-01-kuchisake-narracao.md (falas, janelas antigas e palavras fortes).
# Saída: tempo.js (âncoras para o vídeo), dados.js (palavras/legendas), tempo_falas.json (início/fim de cada fala, novo e antigo).
# Uso: python3 producao/tvs-01-kuchisake/tempo_novos.py
import json, os, re, subprocess, unicodedata, difflib, numpy as np
A = os.path.dirname(os.path.abspath(__file__)); RAIZ = os.path.join(A, '../..')
CORTADAS = {5, 13, 27, 45}
md = open(os.path.join(RAIZ, 'episodios/tvs-01-kuchisake-narracao.md'), encoding='utf-8').read()
FALAS = []
for l in md.splitlines():
    m = re.match(r'^\| (\d+)[^|]*\| ([\d,]+) – ([\d,]+) \| ([^|]+)\| ([^|]+)\|', l)
    if not m: continue
    n = int(m.group(1))
    if n in CORTADAS: continue
    FALAS.append({'n': n, 'ini_old': float(m.group(2).replace(',', '.')), 'fim_old': float(m.group(3).replace(',', '.')),
                  'ela': 'ELA' in m.group(4), 'texto': m.group(5).strip()})
def norm(s):
    s = unicodedata.normalize('NFD', s.lower()); s = ''.join(c for c in s if unicodedata.category(c) != 'Mn')
    return re.sub(r'[^a-z0-9]', '', s)
NUM = {'20': 'vinte', '10': 'dez', '23': 'vinte'}
# palavras esperadas (texto da legenda) com marca de forte (**…**)
ESP = []
for k, f in enumerate(FALAS):
    forte = False
    for tok in f['texto'].split():
        if tok.startswith('**'): forte = True
        limpo = tok.replace('**', '')
        ESP.append({'p': limpo, 'fala': k, 'forte': forte or tok.startswith('**'), 'ela': f['ela']})
        if tok.endswith('**') or tok.endswith('**.') or tok.endswith('**?') or re.search(r'\*\*[^\w]*$', tok): forte = False
# transcrição da narração nova
from faster_whisper import WhisperModel
import soundfile as sf
w = os.path.join(A, 'narracao_11labs/narracao_final.wav')
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', w, '-ac', '1', '-ar', '16000', '/tmp/claude-0/s/618568905882/scratchpad/nf.wav'], check=True)
x, _ = sf.read('/tmp/claude-0/s/618568905882/scratchpad/nf.wav', dtype='float32'); DUR_VOZ = len(x) / 16000
segs, _ = WhisperModel('small', compute_type='int8').transcribe(x, language='pt', word_timestamps=True,
    initial_prompt='Kuchisake-onna. hostel, máquina de bebidas, loja de conveniência.')
OUV = [(w.word.strip(), w.start, w.end) for s in segs for w in s.words]
a = [norm(e['p']) for e in ESP]; b = [NUM.get(norm(o[0]), norm(o[0])) for o in OUV]
for e in ESP: e['i'] = e['f'] = None
for op, i1, i2, j1, j2 in difflib.SequenceMatcher(None, a, b, autojunk=False).get_opcodes():
    if op == 'equal' or (op == 'replace' and i2 - i1 == j2 - j1):
        for k in range(i2 - i1): ESP[i1 + k]['i'], ESP[i1 + k]['f'] = OUV[j1 + k][1], OUV[j1 + k][2]
    elif op == 'replace':   # blocos de tamanhos diferentes: espalha o intervalo
        t0, t1 = OUV[j1][1], OUV[j2 - 1][2]
        for k in range(i2 - i1): ESP[i1 + k]['i'] = t0 + (t1 - t0) * k / (i2 - i1); ESP[i1 + k]['f'] = t0 + (t1 - t0) * (k + 1) / (i2 - i1)
# palavras sem tempo: interpola entre vizinhas
idx = [k for k, e in enumerate(ESP) if e['i'] is not None]
faltam = [k for k, e in enumerate(ESP) if e['i'] is None]
for k in faltam:
    ant = max([j for j in idx if j < k], default=None); pos = min([j for j in idx if j > k], default=None)
    t0 = ESP[ant]['f'] if ant is not None else 0; t1 = ESP[pos]['i'] if pos is not None else t0 + 0.4
    ESP[k]['i'], ESP[k]['f'] = t0, max(t0 + 0.15, t1)
print('palavras sem tempo (interpoladas):', [ESP[k]['p'] for k in faltam])
for k, f in enumerate(FALAS):
    ws = [e for e in ESP if e['fala'] == k]; f['ini'] = round(ws[0]['i'], 3); f['fim'] = round(ws[-1]['f'], 3)
# vídeo novo: cartão final dura o mesmo que no antigo depois da última fala
ult = FALAS[-1]; TOTAL_OLD = 135.0; TOTAL = round(ult['ini'] + (TOTAL_OLD - ult['ini_old']), 2)
ANC = [[0.0, 0.0]] + [[f['ini'], f['ini_old']] for f in FALAS[1:]] + [[TOTAL, TOTAL_OLD]]
for i in range(1, len(ANC)):  # mantém crescente
    assert ANC[i][0] > ANC[i - 1][0] and ANC[i][1] > ANC[i - 1][1], ('âncora fora de ordem', FALAS[i - 1]['n'] if i - 1 < len(FALAS) else 'fim', ANC[i - 1], ANC[i])
json.dump({'total': TOTAL, 'dur_voz': DUR_VOZ, 'ancoras': ANC, 'falas': FALAS}, open(os.path.join(A, 'tempo_falas.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
open(os.path.join(A, 'tempo.js'), 'w').write('// gerado por tempos_novos.py: vídeo novo (narração ElevenLabs) → tempo do vídeo antigo\n'
    f'export const TOTAL_NOVO = {TOTAL};\nexport const ANC = {json.dumps(ANC)};\n'
    'export function antigo(t) { if (t <= ANC[0][0]) return ANC[0][1]; for (let i = 1; i < ANC.length; i++) if (t <= ANC[i][0]) { const [a0, b0] = ANC[i - 1], [a1, b1] = ANC[i]; return b0 + (b1 - b0) * (t - a0) / (a1 - a0); } const [a, b] = ANC[ANC.length - 1]; return b + (t - a); }\n')
# legendas (mesma regra do gera_dados.py)
pal = [{'p': e['p'], 'i': round(e['i'], 3), 'f': round(e['f'], 3), 'forte': e['forte'], 'ela': int(e['ela']), 'sem': FALAS[e['fala']]['n'] == 2} for e in ESP]
grupos, g = [], []
for j, w_ in enumerate(pal):
    g.append(j); prox = pal[j + 1] if j + 1 < len(pal) else None
    fim = w_['p'][-1] in '.,?!:…"' or len(g) == 3 or prox is None or prox['i'] - w_['f'] > 0.45 or prox['ela'] != w_['ela'] or ESP[j]['fala'] != ESP[j + 1]['fala'] if prox else True
    if fim: grupos.append(g); g = []
G = []
for k, g in enumerate(grupos):
    ini = pal[g[0]]['i'] - 0.05
    fim = min(pal[g[-1]]['f'] + 0.5, pal[grupos[k + 1][0]]['i'] - 0.05) if k + 1 < len(grupos) else pal[g[-1]]['f'] + 0.8
    G.append({'ini': round(ini, 3), 'fim': round(fim, 3), 'w': g})
open(os.path.join(A, 'dados.js'), 'w').write('// gerado por tempos_novos.py\nexport const DUR_VOZ = %s;\nexport const PAL = %s;\nexport const GRUPOS = %s;\n' % (round(DUR_VOZ, 3), json.dumps(pal, ensure_ascii=False), json.dumps(G)))
print('total do vídeo novo', TOTAL, 's |', len(pal), 'palavras,', len(G), 'grupos')
for f in FALAS: print(f"{f['n']:3d} antigo {f['ini_old']:6.1f} novo {f['ini']:6.2f}  {f['texto'][:40]}")
