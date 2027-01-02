# Som da roleta de TVs: TVs ligando, chiado de fundo, troca de canal em cada pulo, trava com estouro de chiado,
# as outras TVs desligando e o zumbido da TV que sobrou. (Noite: duas travas + raio de chiado.)
# Uso: python3 producao/vinheta-tvs/som.py tiques.json saida.wav   (tiques = window.TIQUES() da página)
import json, subprocess, sys, os
A = os.path.dirname(os.path.abspath(__file__))
F = os.path.join(A, '../../sons/11_roleta_tvs_freesound_CC0'); P = os.path.join(A, '../../sons/04_seus_sons_ja_prontos')
t = json.load(open(sys.argv[1])); out = sys.argv[2]; dur = t['dur']; tr = t['travas']; ult = tr[-1]; noite = len(tr) > 1
ins = []; f = []; mix = []
def entra(arq): ins.extend(['-i', arq]); return len(ins) // 2 - 1
est, burst, canal, liga, desl, zum = (entra(f'{F}/{x}.mp3') for x in (478760, 881756, 472372, 616850, 881762, 818513))
clq, boom, glitch = entra(f'{P}/sfx_universo_clique_1_mouse.mp3'), entra(f'{P}/sfx_universo_impacto_1_boom_profundo.mp3'), entra(f'{P}/sfx_universo_glitch_2_digital.mp3')
ms = lambda x: int(max(0, x) * 1000)
# chiado de fundo: sobe com as TVs ligando e corta quando as outras apagam
f.append(f'[{est}]atrim=0:{ult + 0.6},volume=0.35,afade=t=in:st=0:d=0.5,afade=t=out:st={ult + 0.05}:d=0.4,adelay={ms(t["liga"])}:all=1[est]'); mix.append('[est]')
f.append(f'[{liga}]atrim=0.25:1.0,asetpts=PTS-STARTPTS,volume=1.4,adelay={ms(t["liga"])}:all=1[lig]'); mix.append('[lig]')
# troca de canal em cada pulo (pedacinhos diferentes do chiado) + clique
cl = []; u = -1
for x in t['cliques']:
    if x - u >= 0.05: cl.append(x); u = x
f.append(f'[{canal}]asplit={len(cl)}' + ''.join(f'[c{i}]' for i in range(len(cl))))
f.append(f'[{clq}]atrim=0:0.08,afade=t=out:st=0.05:d=0.03,asplit={len(cl)}' + ''.join(f'[k{i}]' for i in range(len(cl))))
for i, x in enumerate(cl):
    o = (i * 0.11) % 0.6
    f.append(f'[c{i}]atrim={o}:{o + 0.09},asetpts=PTS-STARTPTS,afade=t=out:st=0.06:d=0.03,volume=0.9,adelay={ms(x)}:all=1[C{i}]'); mix.append(f'[C{i}]')
    f.append(f'[k{i}]volume=0.6,adelay={ms(x)}:all=1[K{i}]'); mix.append(f'[K{i}]')
# travas: estouro de chiado + pancada grave
f.append(f'[{burst}]asplit={len(tr)}' + ''.join(f'[b{i}]' for i in range(len(tr))))
f.append(f'[{boom}]asplit={len(tr)}' + ''.join(f'[o{i}]' for i in range(len(tr))))
for i, x in enumerate(tr):
    f.append(f'[b{i}]volume=1.3,adelay={ms(x)}:all=1[B{i}]'); mix.append(f'[B{i}]')
    f.append(f'[o{i}]volume={0.9 if i == len(tr) - 1 else 0.6},adelay={ms(x)}:all=1[O{i}]'); mix.append(f'[O{i}]')
f.append(f'[{desl}]volume=1.1,adelay={ms(ult + 0.08)}:all=1[des]'); mix.append('[des]')
f.append(f'[{zum}]atrim=0:{dur - ult},volume=0.5,afade=t=in:st=0:d=0.3,adelay={ms(ult + 0.2)}:all=1[zum]'); mix.append('[zum]')
if noite: f.append(f'[{glitch}]volume=0.8,adelay={ms(ult + 0.85)}:all=1[gl]'); mix.append('[gl]')
f.append(''.join(mix) + f'amix=inputs={len(mix)}:normalize=0,apad,atrim=0:{dur},alimiter=limit=0.89,afade=t=out:st={dur - 0.4}:d=0.4[s]')
subprocess.run(['ffmpeg', '-y', '-v', 'error', *ins, '-filter_complex', ';'.join(f), '-map', '[s]', '-ar', '48000', '-ac', '2', out], check=True)
print(len(cl), 'cliques', tr)
