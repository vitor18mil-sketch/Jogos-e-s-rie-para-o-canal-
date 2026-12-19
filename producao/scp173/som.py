# Som do "Não pisque" (SCP-173, 76,4 s). Só gravações reais CC0 + pacote do canal (sons/04).
# Créditos: sons/10_scp173_freesound_CC0/CREDITOS.txt e sons/09_backrooms_freesound_CC0/CREDITOS.txt
# Uso: python3 producao/scp173/som.py
import os, subprocess
R = os.path.abspath(os.path.join(os.path.dirname(__file__), '../..')); os.chdir(R)
P = 'producao/scp173'; S = 'sons'; B = f'{S}/09_backrooms_freesound_CC0'; C = f'{S}/10_scp173_freesound_CC0'; U = f'{S}/04_seus_sons_ja_prontos'; D = 76.4
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', f'{P}/narracao.wav', '-af', f'loudnorm=I=-14:TP=-1.5:LRA=11,apad=whole_dur={D}', '-ar', '48000', '-ac', '1', f'{P}/voz_norm.wav'], check=True)
ins, f, mix = [], [], []
def entra(a): ins.extend(['-i', a]); return len(ins) // 2 - 1
def solta(src, t, cadeia, nome): f.append(f'{src}{cadeia + "," if cadeia else ""}adelay={int(t * 1000)}:all=1[{nome}]'); mix.append(f'[{nome}]')
porao = entra(f'{C}/454170_room_tone_quiet_low_ceiling_cellar_unfin.mp3'); hum = entra(f'{B}/637542_fluorescent_light_hum_buzz2_flac.mp3')
drone = entra(f'{S}/03_freesound_CC0_preview/drone_tensao_terror_CC0_freesound.mp3'); pulsa = entra(f'{S}/03_freesound_CC0_preview/drone_pulsante_terror_CC0_freesound.mp3')
pedra = entra(f'{C}/802691_Stone_heavy_Scraping_concrete.mp3'); bloco = entra(f'{C}/578489_Dragging_a_cinderblock_across_concrete_h.mp3')
osso = entra(f'{C}/403646_Wood_Bones_Break_Slow_Juicy_02_ogg.mp3'); porta = entra(f'{C}/407321_metal_heavy_dungeon_heavy_metal_prison_d.mp3')
fus = entra(f'{B}/552380_Fluorescent_Light_Switch_Fuse_wav.mp3'); resp = entra(f'{B}/619900_breath.mp3')
est = entra(f'{U}/sfx_universo_glitch_1_estatica_tv_curta.mp3'); radio = entra(f'{U}/sfx_universo_glitch_3_radio_sintonizando.mp3'); dig = entra(f'{U}/sfx_universo_glitch_2_digital.mp3')
hit = entra(f'{U}/sfx_universo_impacto_2_hit_cinematografico.mp3'); sub = entra(f'{U}/sfx_universo_impacto_3_queda_sub_drop.mp3'); boom = entra(f'{U}/sfx_universo_impacto_1_boom_profundo.mp3')
cordas = entra(f'{U}/sfx_universo_stinger_2_cordas_agudas.mp3'); riser = entra(f'{U}/sfx_universo_riser_1_cordas_3s.mp3'); sino = entra(f'{U}/sfx_universo_stinger_3_sino_grave.mp3')
carimbo = entra(f'{U}/sfx_universo_carimbo_2_medio.mp3'); voz = entra(f'{P}/voz_norm.wav')
# porão: gotas e cano chiando o tempo todo; some no "sem sinal"
f.append(f"[{porao}]aloop=loop=-1:size=3e6,atrim=0:{D},asetpts=PTS-STARTPTS,volume='1.6*(1-between(t,68.8,{D}))':eval=frame[porao]"); mix.append('[porao]')
# zumbido da lâmpada: desliga nos apagões
LIGA = '+'.join(f'between(t,{a},{b})' for a, b in [(0, 49.92), (51.56, 67.86), (68.0, 68.8)])
f.append(f"[{hum}]aloop=loop=-1:size=2e6,atrim=0:{D},asetpts=PTS-STARTPTS,highpass=f=80,volume='0.45*({LIGA})*(1+0.8*between(t,47.3,49.92))':eval=frame[hum]"); mix.append('[hum]')
f.append(f"[{drone}]aloop=loop=-1:size=2e6,atrim=0:{D},asetpts=PTS-STARTPTS,volume='0.18*(1+0.8*between(t,15.8,21)+1.0*between(t,47.3,57.2)+1.8*between(t,57.2,68.8))':eval=frame,afade=t=out:st=68.7:d=0.3[drone]"); mix.append('[drone]')
f.append(f"[{pulsa}]aloop=loop=-1:size=2e6,atrim=0:{D},asetpts=PTS-STARTPTS,volume='0.4*between(t,57.2,67.86)':eval=frame[pulsa]"); mix.append('[pulsa]')
# concreto arrastando: no gancho, na cabeça que virou, no apagão e quando a câmera pisca
f.append(f'[{pedra}]asplit=3[pe0][pe1][pe2]')
solta('[pe0]', 2.9, 'atrim=0.4:0.75,asetpts=PTS-STARTPTS,volume=1.1,afade=t=out:st=0.25:d=0.1', 'arr0')
solta('[pe1]', 50.0, 'atrim=0.4:1.6,asetpts=PTS-STARTPTS,volume=1.3,afade=t=out:st=1.0:d=0.2', 'arr1')
solta('[pe2]', 67.8, 'atrim=7.5:7.75,asetpts=PTS-STARTPTS,volume=1.3,afade=t=out:st=0.18:d=0.07', 'arr2')
solta(f'[{bloco}]', 18.2, 'atrim=6.5:7.0,asetpts=PTS-STARTPTS,volume=1.6,afade=t=out:st=0.35:d=0.15', 'cab')
solta(f'[{osso}]', 50.85, 'volume=1.4', 'estalo')
# porta de aço: destrava, abre, fecha
f.append(f'[{porta}]asplit=3[po0][po1][po2]')
solta('[po0]', 20.8, 'atrim=0.3:1.2,asetpts=PTS-STARTPTS,volume=4', 'dest')
solta('[po1]', 21.1, 'atrim=4.9:6.6,asetpts=PTS-STARTPTS,volume=4,afade=t=out:st=1.3:d=0.4', 'abre')
solta('[po2]', 24.0, 'atrim=15.3:16.1,asetpts=PTS-STARTPTS,volume=4.5,afade=t=out:st=0.6:d=0.2', 'fecha')
# lâmpada falhando
f.append(f'[{fus}]asplit=3[fu0][fu1][fu2]')
solta('[fu0]', 30.3, 'atrim=0:1.6,asetpts=PTS-STARTPTS,volume=1.2,afade=t=out:st=1.2:d=0.4', 'fus0')
solta('[fu1]', 47.4, 'atrim=0:2.5,asetpts=PTS-STARTPTS,volume=1.5', 'fus1')
solta('[fu2]', 51.5, 'atrim=3:4.2,asetpts=PTS-STARTPTS,volume=1.3,afade=t=out:st=0.8:d=0.4', 'fus2')
# câmera: rebobinar, falhas nos cortes, sem sinal
solta(f'[{radio}]', 3.62, 'atrim=0:0.45,asetpts=PTS-STARTPTS,volume=0.6', 'rew')
CORTES = [24.35, 27.55, 39.85, 42.05, 44.55, 46.4, 47.3, 59.55, 61.35, 62.9, 64.45, 65.5]
f.append(f'[{est}]asplit={len(CORTES) + 3}' + ''.join(f'[e{i}]' for i in range(len(CORTES) + 3)))
for i, t in enumerate(CORTES): solta(f'[e{i}]', t - 0.03, 'atrim=0:0.1,asetpts=PTS-STARTPTS,volume=0.3', f'ec{i}')
solta(f'[e{len(CORTES)}]', 18.25, 'atrim=0:0.2,asetpts=PTS-STARTPTS,volume=0.5', 'egl')
solta(f'[e{len(CORTES) + 1}]', 68.8, 'atrim=0:0.7,asetpts=PTS-STARTPTS,volume=1.1,afade=t=out:st=0.4:d=0.3', 'efim')
solta(f'[e{len(CORTES) + 2}]', 67.86, 'atrim=0:0.14,asetpts=PTS-STARTPTS,volume=0.9', 'episca')
solta(f'[{dig}]', 2.98, 'atrim=0:0.3,asetpts=PTS-STARTPTS,volume=0.5', 'dig0')
f.append(f'[{carimbo}]asplit=3[c0][c1][c2]')
for i, t in enumerate([21.02, 24.38, 30.14]): solta(f'[c{i}]', t, 'volume=0.7', f'car{i}')
# sustos
solta(f'[{hit}]', 2.98, 'volume=0.75', 'hit0')
solta(f'[{boom}]', 51.56, 'volume=0.8', 'volta')
solta(f'[{sub}]', 54.9, 'volume=0.8', 'dois')
solta(f'[{riser}]', 65.0, 'volume=0.55,afade=t=out:st=2.6:d=0.3', 'ris')
solta(f'[{cordas}]', 68.0, 'volume=0.85', 'fim')
solta(f'[{sino}]', 74.9, 'volume=0.6', 'comenta')
solta(f'[{resp}]', 59.4, 'atrim=3:9,asetpts=PTS-STARTPTS,highpass=f=120,lowpass=f=6000,volume=1.2,afade=t=in:d=0.6,afade=t=out:st=5.4:d=0.5', 'resp')
f.append(''.join(mix) + f'amix=inputs={len(mix)}:normalize=0,atrim=0:{D}[bgraw]')
f.append(f'[{voz}]asplit=2[v][sc]'); f.append('[bgraw][sc]sidechaincompress=threshold=0.03:ratio=5:attack=20:release=300[bg]')
f.append(f'[bg][v]amix=inputs=2:normalize=0:weights=0.7 1.0,atrim=0:{D},alimiter=limit=0.89,loudnorm=I=-14:TP=-1.5:LRA=11,alimiter=limit=0.89:level=false,afade=t=out:st=75.8:d=0.6[out]')
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', *ins, '-filter_complex', ';'.join(f), '-map', '[out]', '-ar', '48000', '-ac', '2', f'{P}/som.wav'], check=True)
print('ok')
