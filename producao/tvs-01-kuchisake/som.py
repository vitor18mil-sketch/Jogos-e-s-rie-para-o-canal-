# Som do Meio-dia 01 (Kuchisake-onna): roleta + voz tratada + ambiente + efeitos + trilha abafada sob a voz, −14 LUFS.
# Uso: python3 producao/tvs-01-kuchisake/som.py   →  producao/tvs-01-kuchisake/mix.wav
# Só gravações reais (CC0/PD) e o pacote do canal (sons/04). Créditos em sons/*/CREDITOS.txt.
import os, subprocess, json
A = os.path.dirname(os.path.abspath(__file__)); S = os.path.join(A, '../../sons'); DUR = 135.0
subprocess.run(['python3', os.path.join(A, '../vinheta-tvs/som.py'), os.path.join(A, 'tiques.json'), os.path.join(A, 'roleta.wav')], check=True)
ins, f, mix = [], [], []
def entra(arq, loop=False):
    ins.extend((['-stream_loop', '-1'] if loop else []) + ['-i', os.path.join(S, arq) if not arq.startswith('/') else arq]); return sum(1 for x in ins if x == '-i') - 1
ms = lambda x: int(max(0, x) * 1000)
n = [0]
def ev(src, t, vol=1.0, a=None, b=None, fx=''):
    """coloca um trecho [a,b] do som src no tempo t"""
    n[0] += 1; k = f'e{n[0]}'
    tr = f'atrim={a}:{b},asetpts=PTS-STARTPTS,' if a is not None else ''
    f.append(f'[{src}]{tr}{fx + "," if fx else ""}volume={vol},adelay={ms(t)}:all=1[{k}]'); return f'[{k}]'
def uso(src, vezes): f.append(f'[{src}]asplit={vezes}' + ''.join(f'[{src}s{i}]' for i in range(vezes))); return [f'{src}s{i}' for i in range(vezes)]
PEND = {}
def evs(src, lista):   # lista de (t, vol, a, b, fx); cada fonte é dividida uma vez só no fim
    PEND.setdefault(src, []).extend(lista)

voz = entra(os.path.join(A, 'voz.wav')); rol = entra(os.path.join(A, 'roleta.wav'))
chuva = entra('01_gravacoes_reais_PD-CC0/chuva_e_trovao_PD.mp3', True)
rua = entra('05_corpo_seco_freesound_CC0/645452_walking_home_at_night_03_22_summer_dirt_gravel_cars_gate_wav.mp3')
cor = entra('05_corpo_seco_freesound_CC0/763084_Dog_Chain_Rattling__2_.mp3')
cor2 = entra('06_piloto_freesound_CC0/22440_Single_Heartbeat_Clean_HQ_BeatSmith_wav.mp3')
pas = entra('07_curupira_freesound_CC0/376809_MUDDY_AND_WET_FOOTSTEPS_wav.mp3')
tes = entra('07_curupira_freesound_CC0/432141_Rifle_or_shotgun_reload_wav.mp3')
fus = entra('09_backrooms_freesound_CC0/552380_Fluorescent_Light_Switch_Fuse_wav.mp3')
res = entra('09_backrooms_freesound_CC0/619900_breath.mp3')
hum = entra('09_backrooms_freesound_CC0/776265_SFX-Room_Light__Fluroscent__Hum.mp3', True)
tranca = entra('10_scp173_freesound_CC0/407321_metal_heavy_dungeon_heavy_metal_prison_d.mp3')
quarto = entra('10_scp173_freesound_CC0/454170_room_tone_quiet_low_ceiling_cellar_unfin.mp3')
zum = entra('11_roleta_tvs_freesound_CC0/818513.mp3')
mac = entra('01_gravacoes_reais_PD-CC0/macaneta_rangendo_PD.mp3')
P = lambda x: f'04_seus_sons_ja_prontos/sfx_universo_{x}.mp3'
hit, boom, drop = entra(P('impacto_2_hit_cinematografico')), entra(P('impacto_1_boom_profundo')), entra(P('impacto_3_queda_sub_drop'))
st1, st2, st3 = entra(P('stinger_1_piano_dissonante')), entra(P('stinger_2_cordas_agudas')), entra(P('stinger_3_sino_grave'))
gl1, gl3 = entra(P('glitch_1_estatica_tv_curta')), entra(P('glitch_3_radio_sintonizando'))
wh1, wh2, wh3 = entra(P('whoosh_1_rapido')), entra(P('whoosh_2_reverso_sombrio')), entra(P('whoosh_3_lento_aereo'))
ri2, ri3 = entra(P('riser_2_sub_grave_2s')), entra(P('riser_3_theremin_2s5'))
pan, clq = entra(P('foto_3_bater_na_mesa')), entra(P('clique_1_mouse'))
car = entra(P('carimbo_1_pesado'))
dro = entra('04_seus_sons_ja_prontos/trilha_universo_trilha_02_drone_suspense_loop_30s.mp3', True)

mix.append(f'[{rol}]')
# --- camas (volume por trecho; 108.1–109.4 é silêncio total) ---
def faixas(pts):   # [(t0,t1,vol)] → expressão de volume com rampas de 0.25 s
    e = '0'
    for t0, t1, v in pts: e = f'if(between(t,{t0},{t1}),{v}*min(1,min((t-{t0})/0.25,({t1}-t)/0.25)),{e})'
    return e
fora = [(5.1, 59.6, 0.55), (87.2, 108.1, 0.55), (109.4, 120.4, 0.45)]
dentro = [(59.4, 87.4, 0.16), (120.2, 128.5, 0.09)]
f.append(f'[{chuva}]atrim=0:{DUR},asplit=2[cA][cB]')
f.append(f"[cA]volume='{faixas(fora)}':eval=frame[chF]"); mix.append('[chF]')
f.append(f"[cB]lowpass=f=700,volume='{faixas(dentro)}':eval=frame[chD]"); mix.append('[chD]')
f.append(f"[{hum}]atrim=0:{DUR},highpass=f=90,volume='{faixas([(59.4, 69.15, 0.5), (69.15, 70.15, 0.15), (70.15, 87.3, 0.5)])}':eval=frame[hum]"); mix.append('[hum]')
f.append(f"[{quarto}]atrim=0:9,volume=0.6,afade=t=in:d=0.3,afade=t=out:st=8:d=1,adelay={ms(120.3)}:all=1[qto]"); mix.append('[qto]')
# trilha: drone grave abafado, mais alto na tensão, some no preto e no fim
f.append(f"[{dro}]atrim=0:{DUR},lowpass=f=1800,volume='{faixas([(5.3, 23.5, 0.22), (23.5, 59.4, 0.32), (59.4, 93.4, 0.28), (93.4, 108.1, 0.42), (109.4, 128.4, 0.34), (129.0, 135, 0.25)])}':eval=frame[dro]")
# --- efeitos (tempo, volume, trecho, filtros) ---
evs(rua, [(5.25, 0.9, 60.0, 63.2, 'lowpass=f=900,afade=t=out:st=2.2:d=1')])          # ônibus indo embora
evs(tes, [(t, 0.55, 0.45, 0.75, 'highpass=f=1500,asetrate=48000*1.25,aresample=48000') for t in (24.6, 25.4, 26.0, 26.9, 27.6)])   # tesoura abrindo/fechando
evs(st2, [(28.85, 0.35, None, None, ''), (103.6, 0.45, None, None, '')])
evs(fus, [(39.75, 0.8, 0.0, 2.9, 'afade=t=out:st=2.4:d=0.5')])                              # poste piscando
evs(cor2, [(t, 0.85, None, None, 'lowpass=f=300') for t in [42.6 + i * 0.75 for i in range(7)] + [93.6 + i * 0.6 for i in range(10)] + [111.1 + i * 0.55 for i in range(6)]])
evs(res, [(42.7, 0.6, 3.0, 5.4, 'afade=t=in:d=0.2,afade=t=out:st=2:d=0.4'), (54.15, 0.8, 8.0, 10.0, 'afade=t=out:st=1.5:d=0.5')])
evs(pas, [(48.0 + i * 0.59, 0.7 - i * 0.03, 2.0 + (i % 4) * 0.7, 2.0 + (i % 4) * 0.7 + 0.35, 'highpass=f=700,equalizer=f=3000:t=q:w=1:g=5') for i in range(10)])   # salto no asfalto molhado
evs(wh3, [(57.9, 0.35, None, None, 'lowpass=f=2500')])                                         # porta automática
evs(gl1, [(61.1, 0.5, None, None, ''), (66.9, 0.7, None, None, ''), (76.4, 0.5, None, None, ''), (109.4, 0.6, None, None, '')])
evs(hit, [(67.7, 0.9, None, None, ''), (93.45, 1.0, None, None, '')])
evs(wh1, [(69.1, 0.7, None, None, ''), (117.15, 0.6, None, None, '')])
evs(pan, [(71.95, 0.9, None, None, '')])
evs(cor, [(73.3, 0.6, 1.0, 2.4, 'highpass=f=2500,afade=t=out:st=1:d=0.4'), (117.5, 0.55, 3.0, 4.2, 'highpass=f=2500,afade=t=out:st=0.8:d=0.4')])   # balas espalhando
evs(clq, [(78.8 + i * 0.27, 0.35, None, None, 'highpass=f=1200') for i in range(8)])           # ela catando, uma por uma
evs(pas, [(84.7 + i * 0.32, 0.5, 10.0 + i * 0.4, 10.3 + i * 0.4, 'highpass=f=200') for i in range(8)] + [(118.5 + i * 0.3, 0.6, 20.0 + i * 0.4, 20.3 + i * 0.4, 'highpass=f=200') for i in range(6)])
evs(mac, [(86.6, 0.6, 0.0, 1.2, 'afade=t=out:st=0.9:d=0.3')])
evs(zum, [(90.45 + i * 0.333, 1.0, 1.0, 1.2, 'lowpass=f=220,volume=3,afade=t=in:d=0.02,afade=t=out:st=0.17:d=0.03') for i in range(9)])   # celular vibrando
evs(st1, [(93.5, 0.6, None, None, '')])
evs(wh2, [(94.6, 0.6, None, None, '')])
evs(ri2, [(98.6, 0.6, None, None, '')])
evs(ri3, [(105.6, 0.5, None, None, '')])
evs(boom, [(114.42, 0.9, None, None, ''), (129.0, 0.7, None, None, '')])
evs(drop, [(108.05, 0.45, None, None, 'afade=t=out:st=0.9:d=0.2')])
evs(car, [(120.25, 0.9, None, None, 'lowpass=f=1500')])                                         # porta batendo
evs(tes, [(120.95, 0.7, 0.0, 0.35, 'highpass=f=800')])                                           # chave
evs(tranca, [(121.45, 0.7, 0.0, 0.8, 'afade=t=out:st=0.6:d=0.2')])                                # tranca
evs(st3, [(126.35, 0.6, None, None, '')])
evs(gl3, [(129.0, 0.25, None, None, 'afade=t=out:st=1.5:d=0.8')])
# tesoura nos "não" e no brilho
evs(tes, [(28.9, 0.8, 0.45, 0.8, 'highpass=f=2000'), (103.62, 0.9, 0.45, 0.8, 'highpass=f=1500'), (104.3, 0.9, 0.45, 0.8, 'highpass=f=1500')])
for src, lista in PEND.items():
    for nome, it in zip(uso(src, len(lista)), lista): mix.append(ev(nome, *it))
# --- mistura: trilha e efeitos abaixam sob a voz ---
f.append(f'[{voz}]asplit=2[vz][vk]')
f.append(''.join(mix) + f'amix=inputs={len(mix)}:normalize=0,apad,atrim=0:{DUR}[fx]')
f.append('[dro][fx]amix=inputs=2:normalize=0[bed]')
f.append('[bed][vk]sidechaincompress=threshold=0.05:ratio=4:attack=20:release=300[duck]')
f.append(f'[vz]apad,atrim=0:{DUR}[v2]')
f.append(f'[duck][v2]amix=inputs=2:normalize=0,afade=t=out:st={DUR - 1.2}:d=1.2[s]')
out, pre = os.path.join(A, 'mix.wav'), os.path.join(A, 'mix_pre.wav')
subprocess.run(['ffmpeg', '-y', '-v', 'error', *ins, '-filter_complex', ';'.join(f), '-map', '[s]', '-ar', '48000', '-ac', '2', pre], check=True)
# loudnorm em duas passadas (linear) para cravar −14 LUFS
r = subprocess.run(['ffmpeg', '-hide_banner', '-i', pre, '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json', '-f', 'null', '-'], capture_output=True, text=True).stderr
m = json.loads(r[r.rindex('{'):r.rindex('}') + 1])
ln = f"loudnorm=I=-14:TP=-1.5:LRA=11:measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}:measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true"
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', pre, '-af', ln, '-ar', '48000', out], check=True); os.remove(pre)
print('ok', out)
