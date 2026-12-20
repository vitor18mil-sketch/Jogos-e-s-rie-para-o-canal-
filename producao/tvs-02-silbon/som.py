# Som do Meio-dia 02 (El Silbón): roleta + narração + ambiente dos Llanos + efeitos + trilha abafada sob a voz, −14 LUFS.
# Uso: python3 producao/tvs-02-silbon/som.py   →  producao/tvs-02-silbon/mix.wav
# Só gravações reais (CC0/PD) e o pacote do canal (sons/04). Créditos em sons/*/CREDITOS.txt.
# Os tempos são os do vídeo (narracao_final.wav já está no tempo final).
import os, subprocess, json, glob
A = os.path.dirname(os.path.abspath(__file__)); S = os.path.join(A, '../../sons')
DUR = 131.0
subprocess.run(['python3', os.path.join(A, '../vinheta-tvs/som.py'), os.path.join(A, 'tiques.json'), os.path.join(A, 'roleta.wav')], check=True)
ins, f, mix = [], [], []
def acha(pad):   # arquivo por id do Freesound (ou caminho); None se ainda não baixado
    if '/' in pad: return os.path.join(S, pad)
    g = glob.glob(os.path.join(S, '12_silbon_freesound_CC0', pad + '_*.mp3')); return g[0] if g else None
def entra(arq, loop=False):
    if arq is None: return None
    ins.extend((['-stream_loop', '-1'] if loop else []) + ['-i', arq]); return sum(1 for x in ins if x == '-i') - 1
ms = lambda x: int(max(0, x) * 1000)
n = [0]
def ev(src, t, vol=1.0, a=None, b=None, fx=''):
    n[0] += 1; k = f'e{n[0]}'
    tr = f'atrim={a}:{b},asetpts=PTS-STARTPTS,' if a is not None else ''
    f.append(f'[{src}]{tr}{fx + "," if fx else ""}volume={vol},adelay={ms(t)}:all=1[{k}]'); return f'[{k}]'
def uso(src, vezes): f.append(f'[{src}]asplit={vezes}' + ''.join(f'[{src}s{i}]' for i in range(vezes))); return [f'{src}s{i}' for i in range(vezes)]
PEND = {}
def evs(src, lista):
    if src is not None and lista: PEND.setdefault(src, []).extend(lista)
def faixas(pts, r=0.3):   # [(t0,t1,vol)] → expressão de volume com rampas
    e = '0'
    for t0, t1, v in pts: e = f'if(between(t,{t0},{t1}),{v}*min(1,min((t-{t0})/{r},({t1}-t)/{r})),{e})'
    return e

voz = entra(os.path.join(A, 'narracao_11labs/narracao_final.wav')); rol = entra(os.path.join(A, 'roleta.wav'))
P = lambda x: os.path.join(S, f'04_seus_sons_ja_prontos/sfx_universo_{x}.mp3')
grilo = entra(os.path.join(S, '07_curupira_freesound_CC0/868987_Night_Frogs_and_Crickets_Rorota_Trail_French_Guiana.mp3'), True)
vento = entra(os.path.join(S, '01_gravacoes_reais_PD-CC0/vento_uivando_CC0.mp3'), True)
corda = entra(os.path.join(S, '07_curupira_freesound_CC0/231438_hamp_rope_creaks.mp3'))
assob = entra(os.path.join(S, '07_curupira_freesound_CC0/241109_spooky_whistling_mp3.mp3'))
fogo = entra(os.path.join(S, '06_piloto_freesound_CC0/260554_Basic_Fire_whoosh.mp3'))
cor2 = entra(os.path.join(S, '06_piloto_freesound_CC0/22440_Single_Heartbeat_Clean_HQ_BeatSmith_wav.mp3'))
ossos = entra(os.path.join(S, '10_scp173_freesound_CC0/403646_Wood_Bones_Break_Slow_Juicy_02_ogg.mp3'))
estalos = entra(os.path.join(S, '01_gravacoes_reais_PD-CC0/estalos_ossos_madeira_fogo_PD.mp3'))
range_ = entra(os.path.join(S, '01_gravacoes_reais_PD-CC0/rangidos_madeira_PD.mp3'))
tenis = entra(os.path.join(S, '05_corpo_seco_freesound_CC0/218304_01-21_Footsteps__sneakers_on_gravel_and_leaves_wav.mp3'))
madeira = entra(os.path.join(S, '03_freesound_CC0_preview/rachadura_madeira_1_CC0_freesound.mp3'))
vaca = entra(acha('847404')); gera = entra(acha('169940')); gera2 = entra(acha('169940')); late = entra(acha('353106')); ronco = entra(acha('684528')); vidro = entra(acha('540451'))
nota = entra(acha('109354')); viol = entra(acha('562834')); mara = entra(acha('263891'), True); saco = entra(acha('221862'))
hit, boom, drop = entra(P('impacto_2_hit_cinematografico')), entra(P('impacto_1_boom_profundo')), entra(P('impacto_3_queda_sub_drop'))
st2, st3 = entra(P('stinger_2_cordas_agudas')), entra(P('stinger_3_sino_grave'))
gl1, gl2 = entra(P('glitch_1_estatica_tv_curta')), entra(P('glitch_2_digital'))
wh1, wh2 = entra(P('whoosh_1_rapido')), entra(P('whoosh_2_reverso_sombrio'))
ri1, ri2 = entra(P('riser_1_cordas_3s')), entra(P('riser_2_sub_grave_2s'))
clq, car = entra(P('clique_1_mouse')), entra(P('carimbo_2_medio'))
dro = entra(os.path.join(S, '04_seus_sons_ja_prontos/trilha_universo_trilha_02_drone_suspense_loop_30s.mp3'), True)
cur = entra(os.path.join(S, '04_seus_sons_ja_prontos/trilha_universo_trilha_03_misterio_curioso_loop_32s.mp3'), True)

mix.append(f'[{rol}]')
# --- camas ---
FORA = [(4.4, 6.05, 0.5), (12.6, 47.5, 0.45), (47.5, 57.9, 0.3), (57.9, 64.7, 0.45), (67.1, 82.75, 0.4), (119.9, 124.2, 0.55)]
TELA = [(6.0, 12.65, 0.2), (36.9, 41.3, 0.2), (80.6, 82.75, 0.2), (110.9, 120.0, 0.12)]
DENTRO = [(82.7, 110.95, 0.18)]
f.append(f'[{grilo}]atrim=0:{DUR},asplit=3[gA][gB][gC]')
f.append(f"[gA]highpass=f=150,volume='{faixas(FORA)}':eval=frame[gF]"); mix.append('[gF]')
f.append(f"[gB]lowpass=f=1500,volume='{faixas(TELA)}':eval=frame[gT]"); mix.append('[gT]')
f.append(f"[gC]lowpass=f=600,volume='{faixas(DENTRO)}':eval=frame[gD]"); mix.append('[gD]')
f.append(f"[{vento}]atrim=0:{DUR},lowpass=f=2000,volume='{faixas([(67.1, 77.4, 0.35), (119.9, 124.2, 0.3)])}':eval=frame[vt]"); mix.append('[vt]')
if gera is not None:   # gerador a diesel ligado perto da casa; desliga quando a vaca derruba
    f.append(f"[{gera}]atrim=8:22,asetpts=PTS-STARTPTS,aloop=loop=-1:size=2e6,atrim=0:{DUR},lowpass=f=900,volume='{faixas([(12.6, 20.9, 0.3), (6.0, 12.65, 0.08)])}':eval=frame[ger]"); mix.append('[ger]')
    evs(gera2, [(21.3, 0.35, 63.0, 66.6, 'lowpass=f=1200,afade=t=out:st=3:d=0.6')])
# festa: violão + maracas (música da vila), alta na festa, sumindo longe
if viol is not None:
    f.append(f"[{viol}]atrim=0:3.3,afade=t=out:st=3.2:d=0.1,aloop=loop=-1:size=2e6,atrim=0:{DUR},volume='{faixas([(47.4, 57.95, 0.55), (57.95, 61.6, 0.08)], 0.2)}':eval=frame[vio]"); mix.append('[vio]')
if mara is not None:
    f.append(f"[{mara}]atrim=0:{DUR},highpass=f=2000,volume='{faixas([(47.4, 57.95, 0.35)], 0.2)}':eval=frame[mar]"); mix.append('[mar]')
# trilhas: curiosa (sátira) e drone (tensão), abafadas
f.append(f"[{cur}]atrim=0:{DUR},lowpass=f=2500,volume='{faixas([(4.5, 27.4, 0.22), (47.4, 57.95, 0.28), (82.7, 97.4, 0.24), (107.3, 114.3, 0.22)])}':eval=frame[cur]")
f.append(f"[{dro}]atrim=0:{DUR},lowpass=f=1800,volume='{faixas([(27.4, 47.4, 0.3), (57.9, 77.3, 0.34), (78.7, 82.7, 0.3), (97.4, 107.3, 0.32), (114.3, 124.0, 0.32), (124.0, 131, 0.22)])}':eval=frame[dro]")
# --- efeitos ---
evs(corda, [(12.7, 0.5, 0.0, 6.5, 'afade=t=out:st=6:d=0.5'), (61.6, 0.25, 2.0, 5.0, 'afade=t=out:st=2.5:d=0.5')])   # rede balançando
evs(vaca, [(19.7, 0.4, None, None, 'lowpass=f=3000'), (26.62, 1.0, None, None, '')])                                  # muuu (entra; "ganha")
evs(madeira, [(21.3, 0.6, None, None, 'lowpass=f=2500')])                                                            # gerador tombando
evs(car, [(21.35, 0.5, None, None, 'lowpass=f=1500')])
evs(gl1, [(20.9, 0.35, None, None, 'afade=t=out:st=0.15:d=0.1')])                                                    # lâmpada apagando
evs(cor2, [(t, 0.45, None, None, 'lowpass=f=1200') for t in [23.8 + i * 0.6 for i in range(5)]])                       # duelo de olhares
evs(clq, [(11.98, 0.8, None, None, ''), (38.45, 0.8, None, None, ''), (81.05, 0.8, None, None, ''), (116.3, 0.8, None, None, '')])   # comentário chegando
# o assobio: dó-ré-mi com uma nota de assobio real afinada nota a nota (se baixada), senão o assobio arrepiante
DOREMI = [29.36, 29.55, 29.86, 30.16, 30.53, 30.98, 31.27]; SEMI = [0, 2, 4, 5, 7, 9, 11]
if nota is not None:
    evs(nota, [(t, 0.7, 0.05, 0.4, f'asetrate=44100*{2 ** (s / 12):.4f},aresample=44100,afade=t=out:st=0.25:d=0.1,aecho=0.8:0.6:120:0.25') for t, s in zip(DOREMI, SEMI)]
        + [(57.97 + i * 0.35, 0.18, 0.05, 0.4, f'asetrate=44100*{2 ** (s / 12):.4f},aresample=44100,lowpass=f=1500,aecho=0.8:0.8:300:0.4') for i, s in enumerate(SEMI)]
        + [(104.9 + i * 0.2, 0.6, 0.05, 0.3, f'asetrate=44100*{2 ** ((s + (1.6 if i % 2 else -1.3)) / 12):.4f},aresample=44100') for i, s in enumerate(reversed(SEMI))]   # desafinado
        + [(122.2 + i * 0.25, 0.12, 0.05, 0.4, f'asetrate=44100*{2 ** (s / 12):.4f},aresample=44100,lowpass=f=1200,aecho=0.8:0.9:400:0.5') for i, s in enumerate(SEMI[:3])])
else:
    evs(assob, [(28.7, 0.55, 0.0, 4.0, 'afade=t=out:st=3.5:d=0.5'), (57.97, 0.2, 0.0, 3.3, 'lowpass=f=1500,afade=t=out:st=2.5:d=0.8'),
                (104.9, 0.6, 1.0, 2.6, 'asetrate=44100*0.93,aresample=44100'), (122.2, 0.15, 0.0, 1.8, 'lowpass=f=1200')])
evs(wh1, [(32.0, 0.5, None, None, '')])                                                                                  # no ouvido!
evs(st2, [(40.0, 0.3, None, None, ''), (98.0, 0.3, None, None, '')])
evs(ri1, [(43.3, 0.25, None, None, 'afade=t=in:d=1')]); evs(boom, [(45.95, 0.5, None, None, ''), (124.0, 0.45, None, None, '')])
evs(ronco, [(62.9, 0.6, 0.0, 1.8, 'afade=t=out:st=1.4:d=0.4'), (82.75, 0.5, 0.0, 2.4, 'afade=t=out:st=2:d=0.4')])
evs(madeira, [(64.92, 0.9, None, None, '')]); evs(hit, [(64.95, 0.4, None, None, 'lowpass=f=2000')])                      # a cadeira cai
evs(range_, [(67.2, 0.5, 0.0, 5.0, 'afade=t=in:d=0.5,afade=t=out:st=4.5:d=0.5')])                                         # telhado de zinco
evs(ossos, [(t - 0.05, 0.6, None, None, 'lowpass=f=4000') for t in (68.63, 70.34, 71.67)])                                # cada osso contado
evs(saco, [(72.8, 0.5, 2.0, 5.0, 'lowpass=f=2500,afade=t=out:st=2.5:d=0.5')] if saco is not None else [])
evs(estalos, [(72.8, 0.4, 3.0, 6.0, 'afade=t=out:st=2.5:d=0.5')] if saco is None else [])
evs(drop, [(76.5, 0.3, None, None, '')])
evs(wh2, [(76.95, 0.7, None, None, '')]); evs(hit, [(77.42, 1.0, None, None, '')]); evs(st2, [(77.45, 0.5, None, None, '')])   # SUSTO
evs(tenis, [(78.8 + i * 0.2, 0.55, 12.4 + (i % 5) * 0.75, 12.4 + (i % 5) * 0.75 + 0.22, 'highpass=f=250') for i in range(9)])  # correndo
evs(hit, [(85.38, 0.45, None, None, 'afade=t=out:st=0.15:d=0.3'), (86.83, 0.45, None, None, 'afade=t=out:st=0.15:d=0.3')])
evs(st3, [(89.0, 0.3, None, None, '')])
evs(late, [(95.3, 0.8, 0.0, 1.2, ''), (99.6, 0.8, 1.5, 3.0, ''), (101.3, 0.8, 3.0, 4.5, '')])
evs(car, [(99.55, 0.6, None, None, '')]); evs(ri2, [(97.4, 0.35, None, None, '')])
evs(wh1, [(103.5, 0.7, None, None, '')]); evs(vidro, [(104.28, 0.8, None, None, '')]); evs(fogo, [(104.3, 0.7, None, None, '')])
evs(wh2, [(106.55, 0.5, None, None, '')])
evs(gl2, [(112.7, 0.4, None, None, '')]); evs(ri2, [(111.0, 0.25, None, None, '')])
evs(st3, [(117.2, 0.35, None, None, '')]); evs(gl1, [(119.85, 0.3, None, None, '')])
for src, lista in PEND.items():
    for nome, it in zip(uso(src, len(lista)), lista): mix.append(ev(nome, *it))
# --- mistura: trilha e efeitos abaixam sob a voz ---
f.append(f"[{voz}]apad,atrim=0:{DUR},aformat=channel_layouts=stereo,asplit=2[vz][vk]")
f.append(''.join(mix) + f'amix=inputs={len(mix)}:normalize=0,apad,atrim=0:{DUR}[fx]')
f.append(f"[dro][cur][fx]amix=inputs=3:normalize=0,aformat=channel_layouts=stereo[bed]")
f.append('[bed][vk]sidechaincompress=threshold=0.1:ratio=2.5:attack=60:release=700:knee=4[duck]')
f.append(f'[vz]apad,atrim=0:{DUR}[v2]')
f.append(f'[duck][v2]amix=inputs=2:normalize=0,aresample=192000,alimiter=limit=0.45:attack=2:release=60:level=disabled,aresample=48000,afade=t=out:st={DUR - 1.2}:d=1.2[s]')
out, pre = os.path.join(A, 'mix.wav'), os.path.join(A, 'mix_pre.wav')
subprocess.run(['ffmpeg', '-y', '-v', 'error', *ins, '-filter_complex', ';'.join(f), '-map', '[s]', '-ar', '48000', '-ac', '2', pre], check=True)
r = subprocess.run(['ffmpeg', '-hide_banner', '-i', pre, '-af', 'loudnorm=I=-14:TP=-2:LRA=11:print_format=json', '-f', 'null', '-'], capture_output=True, text=True).stderr
m = json.loads(r[r.rindex('{'):r.rindex('}') + 1])
ln = f"loudnorm=I=-14:TP=-2:LRA=11:measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}:measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true"
r2 = subprocess.run(['ffmpeg', '-y', '-hide_banner', '-i', pre, '-af', ln + ':print_format=json', '-ar', '48000', out], capture_output=True, text=True, check=True).stderr; os.remove(pre)
m2 = json.loads(r2[r2.rindex('{'):r2.rindex('}') + 1]); print('normalização:', m2['normalization_type'], 'saída', m2['output_i'], 'LUFS')
print('ok', out)
