# Som da vinheta da roleta: cliques desacelerando (agulha e fita), carimbo em cada parada, whoosh no zoom.
# Uso: python3 producao/vinheta-roleta/som.py tiques.json saida.wav   (tiques.json vem de tiques(cfg) em comum/roleta.js)
import json, subprocess, sys, os
S = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../sons/04_seus_sons_ja_prontos')
t = json.load(open(sys.argv[1])); out = sys.argv[2]
cl, ult = [], -1
for x in t['cliques']:
    if x - ult >= 0.045: cl.append(x); ult = x            # no máximo ~22 cliques por segundo
ins = ['-i', f'{S}/sfx_universo_clique_1_mouse.mp3', '-i', f'{S}/sfx_universo_carimbo_1_pesado.mp3',
       '-i', f'{S}/sfx_universo_whoosh_1_rapido.mp3', '-i', f'{S}/sfx_universo_impacto_1_boom_profundo.mp3']
f = [f'[0]atrim=0:0.08,afade=t=out:st=0.05:d=0.03,volume=0.7,asplit={len(cl)}' + ''.join(f'[c{i}]' for i in range(len(cl)))]
mix = []
for i, x in enumerate(cl):
    f.append(f'[c{i}]adelay={int(x*1000)}:all=1[d{i}]'); mix.append(f'[d{i}]')
f.append('[1]asplit=2[k0][k1]')
for i, x in enumerate(t['carimbos']): f.append(f'[k{i}]adelay={int(x*1000)}:all=1,volume=1.2[K{i}]'); mix.append(f'[K{i}]')
f.append('[2]adelay=1550:all=1,volume=0.6[w]'); mix.append('[w]')
f.append(f'[3]adelay={int(t["carimbos"][1]*1000)}:all=1,volume=0.5[b]'); mix.append('[b]')
f.append(''.join(mix) + f'amix=inputs={len(mix)}:normalize=0,apad,atrim=0:4.5,alimiter=limit=0.89,afade=t=out:st=4.1:d=0.4[o]')
subprocess.run(['ffmpeg', '-y', '-v', 'error', *ins, '-filter_complex', ';'.join(f), '-map', '[o]', '-ar', '48000', '-ac', '2', out], check=True)
print(len(cl), 'cliques')
