# Junta os blocos da ElevenLabs na ordem do roteiro, cortando pela transcrição (narracao_11labs/palavras.json),
# pausas máx. 0,5 s (exceções marcadas), eco da dona na fala 14, contagem espaçada; acelera 1,10x.
# Saída: narracao_11labs/narracao_final.wav, palavras_final.json, previa_narracao_completa.mp3. Não gasta crédito.
import json, subprocess, os
import soundfile as sf
P = json.load(open('narracao_11labs/palavras.json'))
S = '/tmp/claude-0/s/618568905882/scratchpad/natal'; os.makedirs(S, exist_ok=True)
lim = lambda s: s.lower().strip('.,!?…;:"“”')
def idx(b, palavra, n=1):
    k = 0
    for i, w in enumerate(P[b]):
        if lim(w[0]) == palavra:
            k += 1
            if k == n: return i
    raise SystemExit(f'não achei {palavra} em {b}: {[w[0] for w in P[b]]}')
def trecho(b, i0=0, i1=None, antes=0.5, fx=None, gap=0.5, cada=None):
    return dict(b=b, i0=i0, i1=len(P[b]) if i1 is None else i1, antes=antes, fx=fx, gap=gap, cada=cada)
ECO = 'volume=8dB,aecho=0.8:0.75:200|420:0.6|0.4'
GANHO = {'D1': 4, 'D2': 4}
CAUDA = 1.0   # cauda do eco correndo por cima da pausa
ordem = [
    trecho('A1G', antes=0.0, gap=9),   # gancho agressivo (monta_gancho.py, tomada A1T3; o A1 antigo era arrastado)
    trecho('A2', antes=0.75, gap=0.35),
    trecho('D1', antes=0.4),
    trecho('B', antes=0.4),
    trecho('D2', antes=0.35),
    trecho('C1', antes=0.6),
    trecho('C2', antes=0.5),
    trecho('E', 0, idx('E', 'da', 2)),
    trecho('D2', idx('D2', 'não', 2), antes=0.35, fx=ECO),          # fala 14: "não saia da…" (eco da dona)
    trecho('E', idx('E', 'da', 2), antes=0.0),
    trecho('F', 0, idx('F', 'o', 2), antes=0.9),                        # 16: "Aí… silêncio. Nem o vento."
    trecho('F', idx('F', 'o', 2), antes=1.45),                           # 1 s de silêncio total antes do 17
    trecho('G1', antes=0.6),
    trecho('G2', antes=0.5, cada=0.62),                              # contagem: um número por vez
    trecho('G3', antes=0.6),
    trecho('H', 0, idx('H', 'na', 2), antes=0.8),
    trecho('H', idx('H', 'na', 2), idx('H', 'você', 3), antes=0.7),  # 26 (sussurro)
    trecho('H', idx('H', 'você', 3), antes=0.8),                     # 27 pergunta
]
PAD0, PAD1 = 0.06, 0.12
pedacos = []   # (bloco, ini, fim, silencio_antes, fx, palavras)
for o in ordem:
    ws = P[o['b']][o['i0']:o['i1']]; run = None
    for j, w in enumerate(ws):
        ant = ws[j - 1] if j else None
        maxgap = o['cada'] if o['cada'] else o['gap']
        if run and not o['cada'] and w[1] - ant[2] <= maxgap:
            run[2] = w[2]; run[5].append(w); continue
        if run: pedacos.append(run)
        g = o['antes'] if not ant else (o['cada'] if o['cada'] else min(w[1] - ant[2], maxgap))
        run = [o['b'], w[1], w[2], g, o['fx'], [w]]
    pedacos.append(run)
lista = []; t = 0.0; saida = []
for k, (b, a, z, gap, fx, ws) in enumerate(pedacos):
    a0 = max(0.0, a - PAD0)
    ultimo = ws[-1] is P[b][-1]   # fim do bloco: leva até o fim do arquivo (não corta a cauda da voz)
    sil = max(0.0, gap - (PAD0 + PAD1 if k else 0))
    if sil > 0:
        f = f'{S}/s{k:03d}.wav'; subprocess.run(['ffmpeg','-v','error','-y','-f','lavfi','-i','anullsrc=r=44100:cl=mono','-t',f'{sil:.3f}',f],check=True); lista.append(f); t += sf.info(f).duration
    f = f'{S}/p{k:03d}.wav'
    af = f"volume={GANHO.get(b, 0)}dB," + (fx + f',apad=pad_dur={CAUDA}' if fx else 'anull')
    fim = [] if ultimo and not fx else ['-to', f'{z + PAD1:.3f}']
    arq = f'narracao_11labs/{b}.wav' if b == 'A1G' else f'narracao_11labs/{b}.mp3'
    subprocess.run(['ffmpeg','-v','error','-y','-i',arq,'-ss',f'{a0:.3f}',*fim,'-af',af,'-ac','1','-ar','44100',f],check=True)
    lista.append(f)
    for w in ws: saida.append([w[0], round((t + w[1] - a0) / 1.10, 3), round((t + w[2] - a0) / 1.10, 3), b])
    t += sf.info(f).duration   # duração real (o fim do bloco pode cortar antes do previsto)
open(f'{S}/lista.txt','w').write(''.join(f"file '{x}'\n" for x in lista))
subprocess.run(['ffmpeg','-v','error','-y','-f','concat','-safe','0','-i',f'{S}/lista.txt','-af','atempo=1.10,apad=pad_dur=0.6,loudnorm=I=-16:TP=-1.5','-ar','44100','narracao_11labs/narracao_final.wav'],check=True)
json.dump(saida, open('narracao_11labs/palavras_final.json','w'), ensure_ascii=False)
subprocess.run(['ffmpeg','-v','error','-y','-i','narracao_11labs/narracao_final.wav','-b:a','160k','narracao_11labs/previa_narracao_completa.mp3'],check=True)
import soundfile as sf; print('duração', round(sf.info('narracao_11labs/narracao_final.wav').duration, 2), 's; palavras', len(saida))
