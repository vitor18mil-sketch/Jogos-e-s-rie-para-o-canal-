# Som da Fita 01 (Backrooms, 80,6 s). Só gravações reais CC0 + pacote do canal (sons/04).
# Créditos: sons/09_backrooms_freesound_CC0/CREDITOS.txt   Uso: python3 producao/backrooms-01-fita/som.py
import os, subprocess
R = os.path.abspath(os.path.join(os.path.dirname(__file__), '../..')); os.chdir(R)
P = 'producao/backrooms-01-fita'; S = 'sons'; B = f'{S}/09_backrooms_freesound_CC0'; U = f'{S}/04_seus_sons_ja_prontos'; D = 80.6
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', f'{P}/narracao.wav', '-af', f'loudnorm=I=-14:TP=-1.5:LRA=11,apad=whole_dur={D}', '-ar', '48000', '-ac', '1', f'{P}/voz_norm.wav'], check=True)
ins, f, mix = [], [], []
def entra(a): ins.extend(['-i', a]); return len(ins) // 2 - 1
def solta(src, t, cadeia, nome): f.append(f'{src}{cadeia + "," if cadeia else ""}adelay={int(t * 1000)}:all=1[{nome}]'); mix.append(f'[{nome}]')
hum = entra(f'{B}/776265_SFX-Room_Light__Fluroscent__Hum.mp3'); hum2 = entra(f'{B}/637542_fluorescent_light_hum_buzz2_flac.mp3')
drone = entra(f'{S}/03_freesound_CC0_preview/drone_tensao_terror_CC0_freesound.mp3'); pulsa = entra(f'{S}/03_freesound_CC0_preview/drone_pulsante_terror_CC0_freesound.mp3')
passos = entra(f'{B}/801034_SFX_Indoor_CarpetSteps.mp3'); fus = entra(f'{B}/552380_Fluorescent_Light_Switch_Fuse_wav.mp3'); resp = entra(f'{B}/619900_breath.mp3')
est = entra(f'{U}/sfx_universo_glitch_1_estatica_tv_curta.mp3'); radio = entra(f'{U}/sfx_universo_glitch_3_radio_sintonizando.mp3'); dig = entra(f'{U}/sfx_universo_glitch_2_digital.mp3')
hit = entra(f'{U}/sfx_universo_impacto_2_hit_cinematografico.mp3'); sub = entra(f'{U}/sfx_universo_impacto_3_queda_sub_drop.mp3'); boom = entra(f'{U}/sfx_universo_impacto_1_boom_profundo.mp3')
cordas = entra(f'{U}/sfx_universo_stinger_2_cordas_agudas.mp3'); riser = entra(f'{U}/sfx_universo_riser_1_cordas_3s.mp3'); rev = entra(f'{U}/sfx_universo_whoosh_2_reverso_sombrio.mp3')
clique = entra(f'{U}/sfx_universo_clique_1_mouse.mp3'); carimbo = entra(f'{U}/sfx_universo_carimbo_2_medio.mp3'); voz = entra(f'{P}/voz_norm.wav')
# zumbido das lâmpadas: liga/desliga com a história (para em "se ele parar", some no escuro, para de vez em 59,56)
LIGA = '+'.join(f'between(t,{a},{b})' for a, b in [(0, 24.4), (25.1, 26.94), (37.6, 59.56)])
f.append(f"[{hum}]aloop=loop=-1:size=2e6,atrim=0:{D},asetpts=PTS-STARTPTS,highpass=f=60,volume='1.4*({LIGA})*if(between(t,7.9,13.85)+between(t,44.75,47.5)+between(t,55.1,57.8),0.6,1)':eval=frame[hum]"); mix.append('[hum]')
f.append(f"[{hum2}]aloop=loop=-1:size=2e6,atrim=0:{D},asetpts=PTS-STARTPTS,volume='0.5*({LIGA})*(1+1.5*between(t,57.8,59.56))':eval=frame[hum2]"); mix.append('[hum2]')
# camas de tensão: sobem no escuro
f.append(f"[{drone}]aloop=loop=-1:size=2e6,atrim=0:{D},asetpts=PTS-STARTPTS,volume='0.22*(1+1.2*between(t,26.9,37.6)+1.4*between(t,61,66.2)+0.6*between(t,53.5,61))':eval=frame,afade=t=out:st=66.0:d=0.3[drone]"); mix.append('[drone]')
f.append(f"[{pulsa}]aloop=loop=-1:size=2e6,atrim=0:{D},asetpts=PTS-STARTPTS,volume='0.35*(between(t,26.9,37.6)+between(t,57.8,66.2))':eval=frame[pulsa]"); mix.append('[pulsa]')
# passos no carpete (andando), corrida curta e avanço rápido
f.append(f'[{passos}]asplit=4[p0][p1][p2][p3]')
solta('[p0]', 13.85, 'atrim=2:12.4,asetpts=PTS-STARTPTS,volume=1.6,afade=t=in:d=0.3,afade=t=out:st=10.0:d=0.4', 'pas0')
solta('[p1]', 25.1, 'atrim=4:5.6,asetpts=PTS-STARTPTS,atempo=2.0,volume=2.4', 'pas1')
solta('[p2]', 37.9, 'atrim=8:15,asetpts=PTS-STARTPTS,volume=1.6,afade=t=in:d=0.3,afade=t=out:st=6.4:d=0.4', 'pas2')
solta('[p3]', 49.3, 'atrim=15:16.3,asetpts=PTS-STARTPTS,volume=1.4,afade=t=out:st=0.9:d=0.3', 'pas3')
# luzes: estalo ao apagar (26,94 e 60,98), lanterna desligando (31,3), luz voltando (37,6)
f.append(f'[{fus}]asplit=3[fu0][fu1][fu2]')
solta('[fu0]', 26.9, 'atrim=0:1.2,asetpts=PTS-STARTPTS,volume=1.6,afade=t=out:st=0.8:d=0.4', 'fus0')
solta('[fu1]', 60.95, 'atrim=0:1.2,asetpts=PTS-STARTPTS,volume=1.8,afade=t=out:st=0.8:d=0.4', 'fus1')
solta('[fu2]', 37.55, 'atrim=3:4.2,asetpts=PTS-STARTPTS,volume=1.2,afade=t=out:st=0.8:d=0.4', 'fus2')
solta(f'[{clique}]', 31.28, 'atrim=0:0.1,volume=1.4', 'lant')
# fita: chiado nos cortes, rádio no avanço rápido, estática grande no fim da fita
CORTES = [4.3, 7.9, 13.85, 21.55, 24.25, 25.1, 25.75, 44.75, 51.1, 53.55, 55.1, 57.8]
f.append(f'[{est}]asplit={len(CORTES) + 2}' + ''.join(f'[e{i}]' for i in range(len(CORTES) + 2)))
for i, t in enumerate(CORTES): solta(f'[e{i}]', t - 0.03, 'atrim=0:0.12,asetpts=PTS-STARTPTS,volume=0.35', f'ec{i}')
solta(f'[e{len(CORTES)}]', 16.15, 'atrim=0:0.45,asetpts=PTS-STARTPTS,volume=0.5', 'egl')
solta(f'[e{len(CORTES) + 1}]', 66.15, 'atrim=0:1.25,asetpts=PTS-STARTPTS,volume=1.1,afade=t=out:st=0.85:d=0.4', 'efim')
solta(f'[{radio}]', 47.5, 'atrim=0:1.8,asetpts=PTS-STARTPTS,volume=0.55,afade=t=out:st=1.4:d=0.4', 'ff')
solta(f'[{dig}]', 25.1, 'atrim=0:0.6,asetpts=PTS-STARTPTS,volume=0.4', 'corra')
# cartões das regras
f.append(f'[{carimbo}]asplit=3[c0][c1][c2]')
for i, t in enumerate([21.6, 25.8, 37.7]): solta(f'[c{i}]', t, 'volume=0.8', f'car{i}')
# sustos e viradas
solta(f'[{hit}]', 0.3, 'volume=0.7', 'hit0')                                   # os dedos
f.append(f'[{cordas}]asplit=2[s0][s1]'); solta('[s0]', 28.15, 'volume=0.6', 'st0'); solta('[s1]', 62.9, 'volume=0.75', 'st1')   # primeiro sorriso
f.append(f'[{sub}]asplit=2[u0][u1]'); solta('[u0]', 36.0, 'volume=0.6', 'sub0'); solta('[u1]', 65.0, 'volume=0.9', 'sub1')
solta(f'[{boom}]', 55.12, 'volume=0.85', 'virada')                              # "só que o Lucas..."
solta(f'[{riser}]', 57.9, 'volume=0.6,afade=t=out:st=2.6:d=0.4', 'ris')
solta(f'[{rev}]', 74.1, 'volume=0.6', 'perto')
# respiração bem perto do microfone
solta(f'[{resp}]', 70.2, 'atrim=3:9,asetpts=PTS-STARTPTS,highpass=f=120,lowpass=f=6000,volume=2.2,afade=t=in:d=0.6,afade=t=out:st=5.0:d=0.6', 'resp')
f.append(''.join(mix) + f'amix=inputs={len(mix)}:normalize=0,atrim=0:{D}[bgraw]')
f.append(f'[{voz}]asplit=2[v][sc]'); f.append('[bgraw][sc]sidechaincompress=threshold=0.03:ratio=5:attack=20:release=300[bg]')
f.append(f'[bg][v]amix=inputs=2:normalize=0:weights=0.7 1.0,atrim=0:{D},alimiter=limit=0.89,loudnorm=I=-14:TP=-1.5:LRA=11,alimiter=limit=0.89:level=false,afade=t=out:st=79.9:d=0.7[out]')
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', *ins, '-filter_complex', ';'.join(f), '-map', '[out]', '-ar', '48000', '-ac', '2', f'{P}/som.wav'], check=True)
print('ok')
