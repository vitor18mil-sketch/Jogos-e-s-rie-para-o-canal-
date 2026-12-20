# Junta os blocos da ElevenLabs na ordem do roteiro, cortando pela transcrição (palavras.json),
# acelera 1,10x e gera previa_narracao_completa.mp3. Não gasta crédito.
import json, subprocess, os
P = json.load(open('narracao_11labs/palavras.json'))
S = '/tmp/claude-0/s/618568905882/scratchpad/silbon'; os.makedirs(S, exist_ok=True)
def corte(b, i0, i1):
    """palavras i0..i1-1 do bloco b; corta no meio do silêncio entre palavras."""
    w = P[b]
    ini = 0.0 if i0 == 0 else (w[i0-1][2] + w[i0][1]) / 2
    fim = None if i1 >= len(w) else (w[i1-1][2] + w[i1][1]) / 2
    return (b, ini, fim)
def idx(b, palavra, n=1):
    k = 0
    for i, w in enumerate(P[b]):
        if w[0].lower().strip('.,!?') == palavra:
            k += 1
            if k == n: return i
    raise SystemExit(f'não achei {palavra} em {b}')
A, C, D, E, V1, V2 = (len(P[x]) for x in ['A','C','D','E','V1','V2'])
ordem = [
    corte('A', idx('A', 'e'), A),   # 0a/0b vêm do gancho gritado (opcoes_gancho/2_gancho_gritado.mp3)
    corte('V1', 0, idx('V1', 'se')),                 # 3b
    corte('B', 0, len(P['B'])),
    corte('C', 0, idx('C', 'o', 3) if False else [i for i,w in enumerate(P['C']) if w[0].lower()=='o' and P['C'][i+1][0].lower()=='velho'][0]),
    corte('V1', idx('V1', 'se'), idx('V1', 'cachorro')),   # 13a
    corte('C', [i for i,w in enumerate(P['C']) if w[0].lower()=='o' and P['C'][i+1][0].lower()=='velho'][0], C),
    corte('D', 0, idx('D', 'dormindo') + 1),
    corte('V1', idx('V1', 'cachorro'), V1),           # 18b
    corte('D', idx('D', 'dormindo') + 1, D),
    corte('E', 0, idx('E', 'some') + 1),
    corte('V2', 0, 2),                                # 22b (1ª tomada)
    corte('E', idx('E', 'some') + 1, E),
]
# --- pausas (diretor de áudio, 21/12/2026): todo intervalo > 0,5 s vira 0,5 s; sustos/piadas 1,0 s; contagem 0,7 s
PAD0, PAD1 = 0.06, 0.12
LONGAS = {('B','do'), ('D','dois'), ('E','e'), ('E','você')}
def alvo(b, w_ant, w):
    p = w[0].lower().strip('.,!?…')
    if b == 'C' and p == 'longe' and w_ant and w_ant[0].lower().startswith('sempre'): return 1.0
    if (b, p) in LONGAS and w_ant:
        a = w_ant[0].lower()
        if (p == 'do' and 'grama' in a) or (p == 'dois' and 'princesa' in a) or (p == 'e' and 'dois' in a) or (p == 'você' and 'assobia' in a or p=='você' and 'sobia' in a):
            return 1.0
    if b == 'C' and p in ('2', '3', 'dois', 'três'): return 0.7
    return 0.5
GANHO = {'V2': 5.0}
trechos = []   # (bloco, ini, fim, silencio_antes)
saida_pal = []
for (b, ini, fim) in ordem:
    ws = [w for w in P[b] if w[1] >= ini - 0.01 and (fim is None or w[2] <= fim + 0.01)]
    run = None
    for j, w in enumerate(ws):
        ant = ws[j-1] if j else None
        if run and w[1] - ant[2] <= alvo(b, ant, w):
            run[2] = w[2]; run[4].append(w)
        else:
            if run: trechos.append(run)
            gap = 0.5 if not ant else min(w[1] - ant[2], alvo(b, ant, w))
            if not trechos and not run: gap = 0.0
            run = [b, w[1], w[2], gap, [w]]
    trechos.append(run)
lista = []; t = 0.0
for k, (b, a, z, gap, ws) in enumerate(trechos):
    a0 = max(0.0, a - PAD0); z0 = z + PAD1
    sil = max(0.0, gap - PAD0 - PAD1)
    if sil > 0:
        o = f'{S}/s{k:03d}.wav'
        subprocess.run(['ffmpeg','-v','error','-y','-f','lavfi','-i','anullsrc=r=44100:cl=mono','-t',f'{sil:.3f}',o],check=True)
        lista.append(o); t += sil
    o = f'{S}/p{k:03d}.wav'
    af = f"volume={GANHO.get(b,0)}dB"
    subprocess.run(['ffmpeg','-v','error','-y','-i',f'narracao_11labs/{b}.mp3','-ss',f'{a0:.3f}','-to',f'{z0:.3f}','-af',af,'-ac','1','-ar','44100',o],check=True)
    lista.append(o)
    for w in ws: saida_pal.append([w[0], round((t + w[1]-a0)/1.10, 3), round((t + w[2]-a0)/1.10, 3), b])
    t += z0 - a0
open(f'{S}/lista.txt', 'w').write(''.join(f"file '{x}'\n" for x in lista))
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', f'{S}/lista.txt',
                '-af', 'atempo=1.10,loudnorm=I=-16:TP=-1.5', '-ar', '44100', f'{S}/corpo.wav'], check=True)
# gancho gritado (sem atempo) + respiro + corpo
GANCHO, RESPIRO = 'opcoes_gancho/2_gancho_gritado.mp3', 0.35
subprocess.run(['ffmpeg','-v','error','-y','-i',GANCHO,'-ac','1','-ar','44100',f'{S}/gancho.wav'],check=True)
subprocess.run(['ffmpeg','-v','error','-y','-f','lavfi','-i','anullsrc=r=44100:cl=mono','-t',str(RESPIRO),f'{S}/resp.wav'],check=True)
open(f'{S}/l2.txt','w').write(''.join(f"file '{S}/{x}'\n" for x in ['gancho.wav','resp.wav','corpo.wav']))
subprocess.run(['ffmpeg','-v','error','-y','-f','concat','-safe','0','-i',f'{S}/l2.txt','-ar','44100','narracao_11labs/narracao_final.wav'],check=True)
import soundfile as sf
dg = sf.info(f'{S}/gancho.wav').duration
GP = [['Hoje', 0.0, 0.32], ['o', 0.32, 0.4], ['pesadelo…', 0.4, 1.08], ['sintonizou', 1.26, 2.1], ['em', 2.1, 2.26], ['VOCÊ!!!', 2.26, 2.72], ['El', 3.12, 3.32], ['SILBÓN!!!', 3.32, 3.95]]  # whisper no gancho
saida_pal = [w + ['G'] for w in GP] + [[w[0], round(w[1] + dg + RESPIRO, 3), round(w[2] + dg + RESPIRO, 3), w[3]] for w in saida_pal]
json.dump(saida_pal, open('narracao_11labs/palavras_final.json','w'), ensure_ascii=False)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', 'narracao_11labs/narracao_final.wav', '-b:a', '160k',
                'narracao_11labs/previa_narracao_completa.mp3'], check=True)
