# Som do episódio 3 — Como sobreviver à La Llorona (59 s). Só gravações reais CC0 + pacote do canal (sons/04).
# Voz do CapCut entra em 0,3 s, normalizada. Créditos: sons/08_llorona_freesound_CC0/CREDITOS.txt
# Uso: python3 producao/sobreviver-03-llorona/som.py   (precisa de tiques.json, gerado de comum/roleta.js)
import json, os, subprocess
R = os.path.abspath(os.path.join(os.path.dirname(__file__), '../..')); os.chdir(R)
P = 'producao/sobreviver-03-llorona'; S = 'sons'; L = f'{S}/08_llorona_freesound_CC0'; U = f'{S}/04_seus_sons_ja_prontos'; D = 59
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', f'{P}/narracao_bruta.wav', '-af', f'loudnorm=I=-14:TP=-1.5:LRA=11,adelay=300|300,apad=whole_dur={D}', '-ar', '48000', '-ac', '1', f'{P}/voz_norm.wav'], check=True)
# roleta: o tempo da vinheta foi esticado para casar com a fala (mesmos pontos de index.html)
ROL = [(3.0, 0), (4.44, 1.6), (7.84, 3.57), (8.27, 4.0)]
def video(r):
    for (a, ra), (b, rb) in zip(ROL, ROL[1:]):
        if r <= rb: return a + (b - a) * (r - ra) / (rb - ra)
    return ROL[-1][0]
tq = json.load(open(f'{P}/tiques.json')); cl, ult = [], -1
for x in tq['cliques']:
    v = video(x)
    if v - ult >= 0.05: cl.append(v); ult = v
ins, f, mix = [], [], []
def entra(arq): ins.extend(['-i', arq]); return len(ins) // 2 - 1
def ms(t): return int(t * 1000)
def solta(src, t, cadeia, nome): f.append(f'{src}{cadeia + "," if cadeia else ""}adelay={ms(t)}:all=1[{nome}]'); mix.append(f'[{nome}]')
lago = entra(f'{L}/445095_nature_at_the_lake_wav.mp3'); ondas = entra(f'{L}/352356_gentle_small_waves_lapping_on_shore_wav.mp3')
drone = entra(f'{S}/03_freesound_CC0_preview/drone_tensao_terror_CC0_freesound.mp3'); choro = entra(f'{L}/449439_woman_crying_wav.mp3')
fant1 = entra(f'{L}/884111_ghost_woman_1.mp3'); fant3 = entra(f'{L}/884113_ghost_woman_3.mp3'); passos = entra(f'{S}/07_curupira_freesound_CC0/376809_MUDDY_AND_WET_FOOTSTEPS_wav.mp3')
clique = entra(f'{U}/sfx_universo_clique_1_mouse.mp3'); carimbo = entra(f'{U}/sfx_universo_carimbo_1_pesado.mp3'); carimbo2 = entra(f'{U}/sfx_universo_carimbo_2_medio.mp3')
boom = entra(f'{U}/sfx_universo_impacto_1_boom_profundo.mp3'); hit = entra(f'{U}/sfx_universo_impacto_2_hit_cinematografico.mp3'); woosh = entra(f'{U}/sfx_universo_whoosh_1_rapido.mp3')
rev = entra(f'{U}/sfx_universo_whoosh_2_reverso_sombrio.mp3'); sino = entra(f'{U}/sfx_universo_stinger_3_sino_grave.mp3'); voz = entra(f'{P}/voz_norm.wav')
# camas: lago (mais baixo na roleta), ondinhas, drone
f.append(f"[{lago}]atrim=20:{20 + D},asetpts=PTS-STARTPTS,volume='0.9*if(between(t,3.0,8.6),0.25,1)*if(between(t,45.5,52.1),0.6,1)':eval=frame[lago]"); mix.append('[lago]')
f.append(f"[{ondas}]atrim=10:{10 + D},asetpts=PTS-STARTPTS,volume='0.7*if(between(t,3.0,8.6),0,1)':eval=frame[ondas]"); mix.append('[ondas]')
f.append(f"[{drone}]aloop=loop=-1:size=2e6,atrim=0:{D},asetpts=PTS-STARTPTS,volume='0.32*if(between(t,3.0,8.6),0.3,1)*(1+0.7*between(t,18.5,22.3)+0.7*between(t,33,35.7))':eval=frame,afade=t=out:st=57.5:d=1.5[drone]"); mix.append('[drone]')
# o choro: longe (abafado, com eco) ou perto (seco) — a regra do episódio
LONGE = 'lowpass=f=1100,aecho=0.8:0.7:260|520:0.35|0.2'; PERTO = 'highpass=f=150'
trechos = [  # (início no vídeo, início no arquivo, duração, cadeia, volume)
  (0.0, 11.0, 3.0, LONGE, 0.9), (11.2, 14.0, 3.2, LONGE, 1.0), (17.0, 3.0, 1.55, 'lowpass=f=800,aecho=0.8:0.8:400:0.4', 0.7),
  (18.55, 15.0, 1.1, PERTO, 1.6), (19.7, 11.0, 2.6, PERTO + ',aecho=0.8:0.3:60:0.2', 1.1), (27.2, 5.0, 2.3, 'lowpass=f=2500', 0.6),
  (31.3, 12.0, 1.6, PERTO, 1.0), (43.0, 8.0, 2.4, LONGE, 0.8)]
f.append(f'[{choro}]asplit={len(trechos)}' + ''.join(f'[ch{i}]' for i in range(len(trechos))))
for i, (t, a, d, c, v) in enumerate(trechos):
    rampa = f",volume='{v}*min(1,t/{d})':eval=frame" if t == 27.2 else f',volume={v}'
    solta(f'[ch{i}]', t, f'atrim={a}:{a + d},asetpts=PTS-STARTPTS,{c}{rampa},afade=t=in:d=0.15,afade=t=out:st={d - 0.35:.2f}:d=0.35', f'cho{i}')
solta(f'[{fant3}]', 34.9, 'atrim=0:1.4,asetpts=PTS-STARTPTS,volume=0.7,afade=t=out:st=1.0:d=0.4', 'lamento')       # ela ergue a cabeça
solta(f'[{fant1}]', 55.7, 'volume=0.45,lowpass=f=2000,aecho=0.8:0.6:300:0.35,afade=t=out:st=2.5:d=0.8', 'fim')        # o reflexo vira
# passos na lama (ele andando para a câmera)
f.append(f'[{passos}]atrim=2:6,asetpts=PTS-STARTPTS,volume=4,asplit=2[pa][pb]')
solta('[pa]', 19.7, 'atrim=0:2.5,afade=t=out:st=2.1:d=0.4', 'pas1'); solta('[pb]', 31.3, 'atrim=0:1.6,afade=t=out:st=1.2:d=0.4', 'pas2')
# roleta: cliques desacelerando + carimbos + whoosh do zoom
f.append(f'[{clique}]atrim=0:0.08,afade=t=out:st=0.05:d=0.03,volume=0.7,asplit={len(cl)}' + ''.join(f'[k{i}]' for i in range(len(cl))))
for i, t in enumerate(cl): f.append(f'[k{i}]adelay={ms(t)}:all=1[kd{i}]'); mix.append(f'[kd{i}]')
cartoes = [video(tq['carimbos'][0]), video(tq['carimbos'][1]), 14.4, 22.4, 29.5, 36.0]
f.append(f'[{carimbo}]asplit={len(cartoes)}' + ''.join(f'[cb{i}]' for i in range(len(cartoes))))
for i, t in enumerate(cartoes): solta(f'[cb{i}]', t, 'volume=1.1', f'carimbo{i}')
f.append(f'[{carimbo2}]volume=0.9,asplit=3[m0][m1][m2]')
for i, t in enumerate([45.78, 48.08, 50.06]): solta(f'[m{i}]', t, '', f'mini{i}')
solta(f'[{boom}]', cartoes[1], 'volume=0.55', 'boomrol')
f.append(f'[{woosh}]asplit=2[w0][w1]'); solta('[w0]', 2.85, 'volume=0.6', 'w0'); solta('[w1]', video(1.6), 'volume=0.45', 'w1')
solta(f'[{rev}]', 7.9, 'volume=0.5', 'rev')
# sustos
f.append(f'[{hit}]asplit=2[h0][h1]'); solta('[h0]', 18.55, 'volume=0.9', 'hit0'); solta('[h1]', 20.75, 'volume=0.6', 'hit1')
solta(f'[{sino}]', 35.0, 'volume=0.5', 'sino')
f.append(''.join(mix) + f'amix=inputs={len(mix)}:normalize=0,atrim=0:{D}[bgraw]')
f.append(f'[{voz}]asplit=2[v][sc]'); f.append('[bgraw][sc]sidechaincompress=threshold=0.03:ratio=5:attack=20:release=300[bg]')
f.append(f'[bg][v]amix=inputs=2:normalize=0:weights=0.7 1.0,atrim=0:{D},alimiter=limit=0.89,loudnorm=I=-14:TP=-1.5:LRA=11,volume=0.2dB,alimiter=limit=0.89:level=false,afade=t=out:st=58.2:d=0.8[out]')
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', *ins, '-filter_complex', ';'.join(f), '-map', '[out]', '-ar', '48000', '-ac', '2', f'{P}/som.wav'], check=True)
print(len(cl), 'cliques; cartões em', [round(c, 2) for c in cartoes])
