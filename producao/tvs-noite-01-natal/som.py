# Som do Noite 01 (Natal: Krampus x Tomte): roleta + narração + vento alpino + sinos/correntes/multidão + cama do canal, −14 LUFS.
# Uso: python3 producao/tvs-noite-01-natal/som.py   →  producao/tvs-noite-01-natal/mix.wav
# Só gravações reais CC0 (sons/14_natal_freesound_CC0 e pacotes anteriores) + a cama musical do canal. Créditos em sons/*/CREDITOS.txt.
# Os tempos vêm das palavras da narração final (W(i) = início da palavra i), como no index.html.
import os, subprocess, json, glob
A = os.path.dirname(os.path.abspath(__file__)); S = os.path.join(A, '../../sons')
PAL = json.load(open(os.path.join(A, 'narracao_11labs/palavras_final.json')))
W = lambda i: PAL[i][1]
WF = lambda i: PAL[i][2]
FIM_VOZ = WF(278); SINO_FINAL = FIM_VOZ + 1.25; DUR = round(SINO_FINAL + 0.9, 3)
subprocess.run(['node', os.path.join(A, 'tiques.mjs')], check=True, capture_output=True)
subprocess.run(['python3', os.path.join(A, '../vinheta-tvs/som.py'), os.path.join(A, 'tiques.json'), os.path.join(A, 'roleta.wav')], check=True)
ins, f, mix = [], [], []
def acha(id_, pasta='14_natal_freesound_CC0'):
    g = glob.glob(os.path.join(S, pasta, f'{id_}_*.mp3')); return g[0] if g else None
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
    for t0, t1, v in pts: e = f'if(between(t,{t0:.3f},{t1:.3f}),{v}*min(1,min((t-{t0:.3f})/{r},({t1:.3f}-t)/{r})),{e})'
    return e
GRAVE = 'aresample=48000,asetrate=36000,aresample=48000'          # sino grande: o mesmo sino gravado, mais grave e pesado

voz = entra(os.path.join(A, 'narracao_11labs/narracao_final.wav')); rol = entra(os.path.join(A, 'roleta.wav'))
P = lambda x: os.path.join(S, f'04_seus_sons_ja_prontos/sfx_universo_{x}.mp3')
vento = entra(os.path.join(S, '01_gravacoes_reais_PD-CC0/vento_uivando_CC0.mp3'), True)
ventoC = entra(acha(623604), True)                       # vento batendo na casa (dentro)
lareira = entra(acha(549208), True); tocha = entra(acha(848457), True)
multi = entra(acha(405308), True)                        # multidão da festa (alemão/inglês, murmúrio)
rebanho = entra(acha(517468), True)                      # sinos ao longe (lá fora, a noite toda)
ovelhas = entra(acha(725351))                            # muitos sinos chegando (o desfile)
sino = entra(acha(231275))                               # um sino grande sacudido (o cinto do Krampus)
treno = entra(acha(369506)); plim = entra(acha(791512))  # guizos; "plim" de um sino pequeno
igreja = entra(acha(578543))
corr = entra(acha(611672)); arrasta = entra(acha(663920))
risada = entra(acha(405613)); risada2 = entra(acha(609909))
porta = entra(acha(658072)); passos = entra(acha(611277)); tigela = entra(acha(481837))
vaca = entra(acha('847404', '12_silbon_freesound_CC0'))
cor = entra(os.path.join(S, '06_piloto_freesound_CC0/22440_Single_Heartbeat_Clean_HQ_BeatSmith_wav.mp3'))
range_ = entra(os.path.join(S, '01_gravacoes_reais_PD-CC0/rangidos_madeira_PD.mp3'))
hit, boom, drop = entra(P('impacto_2_hit_cinematografico')), entra(P('impacto_1_boom_profundo')), entra(P('impacto_3_queda_sub_drop'))
st2, st3 = entra(P('stinger_2_cordas_agudas')), entra(P('stinger_3_sino_grave'))
gl1 = entra(P('glitch_1_estatica_tv_curta'))
wh1, wh2, wh3 = entra(P('whoosh_1_rapido')), entra(P('whoosh_2_reverso_sombrio')), entra(P('whoosh_3_lento_aereo'))
ri1, ri2 = entra(P('riser_1_cordas_3s')), entra(P('riser_2_sub_grave_2s'))
clq = entra(P('clique_1_mouse'))
cama = entra(os.path.join(S, '13_cama_musical_elevenlabs/cama_loop_C.wav'), True)

mix.append(f'[{rol}]')
# --- tempos dos planos (iguais aos do index.html) ---
VILA0, COZ, CEL, POTE, RI, DONA, SINOS, DESF, MASC, PEG, CESTO, TRENO, CEL_ON, CORR, PORTA, ECO, DACASA, PUXA, SIL, ZERO, VAZIA, TOMTE, OLHO, KRI, GIRA, ATRAS, VOA, CONTA0, FLOR, ACABOU, TCLOSE, POTE2, ESQ, SOMBRA, VACA, PERG = (
    W(12) - 0.1, W(25), W(48), W(52), W(57), W(58), W(75), W(80), W(86), W(96), W(101), W(113), W(126) + 0.1, W(128), W(137), W(145), W(148), W(150),
    W(155), W(157) - 0.25, W(160), W(171), W(180), W(182), W(187), W(195), W(202), W(204), W(215), W(228), W(230), W(239), W(246), W(248), W(259), W(262))
NUM = [W(i) for i in range(208, 215)]
# --- camas de ambiente: fora (vento alto), dentro (lareira + vento abafado); silêncio total no plano 16 ---
FORA = [(VILA0, COZ, 0.5), (CEL, POTE, 0.45), (RI, DESF, 0.4), (PEG, SIL, 0.45), (VAZIA, KRI, 0.25), (KRI, ACABOU, 0.4), (PERG, FIM_VOZ + 0.2, 0.35)]
DENTRO = [(COZ, CEL, 0.5), (POTE, RI, 0.45), (ACABOU, TCLOSE, 0.4), (POTE2, PERG, 0.45)]
f.append(f"[{vento}]atrim=0:{DUR},lowpass=f=2200,volume='{faixas(FORA)}':eval=frame[vt]"); mix.append('[vt]')
f.append(f"[{ventoC}]atrim=0:{DUR},lowpass=f=900,volume='{faixas(DENTRO)}':eval=frame[vc]"); mix.append('[vc]')
f.append(f"[{lareira}]atrim=0:{DUR},volume='{faixas([(COZ, CEL, 1.2), (POTE, RI, 1.1), (ACABOU, TCLOSE, 0.9), (POTE2, PERG, 1.0)], 0.15)}':eval=frame[lr]"); mix.append('[lr]')
f.append(f"[{tocha}]atrim=0:{DUR},volume='{faixas([(VILA0, COZ, 0.25), (DESF, PEG, 0.45), (TRENO, SIL, 0.3), (KRI, FLOR, 0.25)], 0.2)}':eval=frame[tc]"); mix.append('[tc]')
f.append(f"[{multi}]atrim=0:{DUR},highpass=f=180,volume='{faixas([(DESF, W(93), 0.55), (W(93), W(94) + 0.4, 0.15)], 0.25)}':eval=frame[mt]"); mix.append('[mt]')
# sinos ao longe: antes de qualquer imagem do Krampus (regra: se você ouve, ele está vindo); somem no silêncio e na fuga
f.append(f"[{rebanho}]atrim=0:{DUR},highpass=f=900,lowpass=f=5000,volume='{faixas([(VILA0, COZ, 2.0), (CEL, POTE, 7.0), (DONA, SINOS, 2.5), (PEG, TRENO, 2.0)], 0.4)}':eval=frame[rb]"); mix.append('[rb]')
# --- cama musical do canal: sobe na roleta, na entrada do tomte e na contagem; silêncio no plano 16 e antes do sino final ---
CAMA = [(0, VILA0 + 0.3, 0.85), (VILA0 + 0.3, SINOS, 0.45), (SINOS, CEL_ON, 0.5), (CEL_ON, SIL - 0.3, 0.55), (VAZIA + 0.8, TOMTE, 0.3),
        (TOMTE, KRI, 0.6), (KRI, CONTA0, 0.5), (CONTA0, NUM[-1] + 0.6, 0.75), (NUM[-1] + 0.6, FLOR + 0.6, 0.3), (FLOR + 0.6, SOMBRA, 0.42), (SOMBRA, FIM_VOZ + 0.1, 0.55)]
f.append(f"[{cama}]atrim=0:{DUR},equalizer=f=2000:t=o:w=2:g=-3,lowpass=f=6000,volume='{faixas(CAMA, 0.2)}':eval=frame[dro]")
# --- efeitos ---
evs(igreja, [(VILA0 + 0.05, 0.45, None, None, 'aecho=0.8:0.7:400:0.3')])      # relógio da torre
evs(clq, [(CEL_ON, 0.9, None, None, '')])                                                                       # o celular acende
evs(gl1, [(CEL_ON + 0.02, 0.25, None, None, 'afade=t=out:st=0.1:d=0.1')])
evs(range_, [(CEL, 0.35, 0.0, 1.6, 'afade=t=out:st=1.2:d=0.4'), (DONA, 0.35, 2.0, 3.5, 'afade=t=out:st=1.1:d=0.4')])  # porta do celeiro / da cozinha
evs(tigela, [(CEL + 0.25, 0.5, 0.45, 1.1, 'afade=t=out:st=0.5:d=0.15'), (VAZIA + 0.4, 0.35, 0.45, 1.0, 'afade=t=out:st=0.45:d=0.1,aecho=0.8:0.6:300:0.3')])
# sinos que abafam a fala da dona: entram em cima do "não saia da…"
evs(sino, [(W(74) - 0.25, 1.0, 0.4, 4.4, GRAVE + ',afade=t=out:st=3.5:d=0.6'), (W(74) - 0.1, 0.8, 7.5, 10.5, 'afade=t=out:st=2.5:d=0.5'),
           (W(74) + 0.05, 0.7, 12.5, 15.0, GRAVE + ',afade=t=out:st=2:d=0.5')])
evs(treno, [(W(74) - 0.2, 0.9, None, None, GRAVE), (W(75) + 0.3, 0.6, None, None, '')])
evs(ovelhas, [(DESF - 0.3, 0.9, 120.0, 128.5, 'highpass=f=400,afade=t=in:d=0.6,afade=t=out:st=7.8:d=0.7')])  # o desfile
evs(sino, [(DESF + 0.2, 0.45, 0.4, 4.4, GRAVE + ',afade=t=out:st=3.5:d=0.5'), (DESF + 3.6, 0.4, 7.5, 10.5, GRAVE + ',afade=t=out:st=2.3:d=0.5')])
MENOS = W(95) - 0.45   # "Menos" começa aqui na fala
evs(st2, [(MENOS + 0.05, 0.4, None, None, '')]); evs(drop, [(MENOS, 0.4, None, None, '')])                  # "menos um"
evs(cor, [(t, 0.5, None, None, 'lowpass=f=1200') for t in [W(95) + 0.6 + i * 0.75 for i in range(3)]])
evs(passos, [(PEG + 0.2, 0.7, 2.0, 5.5, 'afade=t=out:st=3:d=0.5')])                                             # marca de casco
evs(range_, [(CESTO, 0.45, 5.0, 8.5, 'afade=t=in:d=0.3,afade=t=out:st=3:d=0.5')])                               # cesto de vime rangendo
evs(st3, [(W(110), 0.3, None, None, '')])
# os sinos passam... e PARAM (corte seco)
PARA = W(124)   # os sinos param seco aqui
evs(sino, [(t0, v, a, b, GRAVE + f',atrim=0:{PARA - t0:.3f},afade=t=out:st={PARA - t0 - 0.03:.3f}:d=0.03' + extra) for t0, v, a, b, extra in
           [(W(120) - 0.2, 0.55, 0.4, 4.4, ',afade=t=in:d=0.8'), (W(121), 0.5, 12.5, 15.0, ''), (W(123) - 0.6, 0.55, 7.5, 10.5, '')]])
evs(cor, [(t, 0.6, None, None, 'lowpass=f=1100') for t in [W(124) + 0.35 + i * 0.62 for i in range(3)]])
# a corrente enrola e arrasta
evs(corr, [(W(129) - 0.05, 0.9, 0.0, 1.0, 'afade=t=out:st=0.85:d=0.15'), (W(134), 0.8, 2.0, 6.0, 'afade=t=out:st=3.4:d=0.6')])
evs(arrasta, [(W(134) + 0.1, 0.8, 16.5, 19.6, 'afade=t=out:st=2.5:d=0.6')])
evs(passos, [(W(134) + 0.1, 0.9, 20.0, 23.0, 'afade=t=out:st=2.4:d=0.6')])
evs(sino, [(W(134) + 0.1, 0.5, 7.5, 10.5, GRAVE + ',afade=t=out:st=2.4:d=0.5')])
evs(hit, [(W(134) + 0.05, 0.5, None, None, 'lowpass=f=2500')]); evs(wh1, [(W(134) - 0.15, 0.5, None, None, '')])
# a porta: batente, corrente esticada, dedos escorregando
evs(porta, [(PORTA + 0.05, 0.55, 2.7, 3.6, 'lowpass=f=3000')])
evs(corr, [(PORTA + 1.2, 0.55, 8.5, 12.5, 'afade=t=out:st=3.4:d=0.6'), (PUXA, 0.8, 15.0, 19.0, 'afade=t=out:st=3.3:d=0.6')])
evs(range_, [(PUXA, 0.6, 9.0, 12.0, 'afade=t=out:st=2.5:d=0.5')])
evs(sino, [(PORTA + 0.3, 0.35, 12.5, 15.0, GRAVE), (PUXA + 0.1, 0.5, 0.4, 3.2, GRAVE + ',afade=t=out:st=2.4:d=0.4')])
evs(wh2, [(ECO - 0.3, 0.45, None, None, '')]); evs(st2, [(W(152) + 0.3, 0.35, None, None, '')])
# 16 — SILÊNCIO: trilha, ambiente e efeitos cortam seco em SIL (só a voz fica); voltam no plano 17
# 17–18 — o tomte: nenhum som dele, de propósito (a regra). Só o "acender" dos olhos.
evs(wh3, [(OLHO - 0.3, 0.4, None, None, '')]); evs(ri2, [(OLHO - 1.2, 0.3, None, None, '')])   # nada de sino no tomte
# 19 — o Krampus ri; balança a corrente no nada
evs(risada, [(W(184) - 0.15, 0.85, 4.0, 7.5, GRAVE + ',afade=t=out:st=3:d=0.5')])
evs(wh3, [(GIRA - 0.2, 0.55, None, None, '')]); evs(corr, [(GIRA - 0.1, 0.7, 2.0, 5.0, 'afade=t=out:st=2.5:d=0.5')])
evs(sino, [(KRI + 0.2, 0.45, 12.5, 15.0, GRAVE), (GIRA, 0.45, 7.5, 10.5, GRAVE + ',afade=t=out:st=2.4:d=0.5')])
# 20 — ele aparece atrás, segura a corrente; o Krampus voa por cima da cerca
evs(wh2, [(ATRAS - 0.4, 0.6, None, None, '')]); evs(corr, [(W(198), 0.75, 0.0, 1.0, 'afade=t=out:st=0.8:d=0.2')])
evs(ri2, [(VOA - 1.6, 0.3, None, None, '')]); evs(wh1, [(VOA, 0.7, None, None, '')])
evs(boom, [(CONTA0 - 0.05, 0.6, None, None, '')]); evs(hit, [(CONTA0 - 0.05, 0.7, None, None, '')])
evs(sino, [(VOA + 0.1, 0.5, 0.4, 2.0, GRAVE + ',afade=t=out:st=1.3:d=0.3')])
# 21 — um sino arrancado por número: guizo + "plim" seco + o sino batendo na neve
evs(treno, [(t + 0.02, 0.75, None, None, GRAVE) for t in NUM])
evs(plim, [(t + 0.12, 1.0, None, None, 'aecho=0.8:0.5:120:0.25') for t in NUM])
evs(passos, [(t + 0.3, 0.9, 6.0, 6.35, '') for t in NUM])
evs(sino, [(t + 0.05, 0.35, 0.4, 1.1, GRAVE + ',afade=t=out:st=0.5:d=0.2') for t in NUM])
evs(st2, [(NUM[-1] + 0.15, 0.18, None, None, 'afade=t=out:st=0.6:d=0.4')])
# 22 — some na floresta: mudo (só passos fugindo, sem sino)
evs(passos, [(FLOR + 2.5, 0.5, 30.0, 34.0, 'afade=t=out:st=3:d=1')])
# 23–24 — acabou (lareira); o tomte não sorri
evs(cor, [(t, 0.5, None, None, 'lowpass=f=1100') for t in [W(232) + i * 0.8 for i in range(3)]])
# 25 — o pote fechado; "você esqueceu"
evs(st3, [(POTE2 + 0.1, 0.35, None, None, '')]); evs(hit, [(W(247) + 0.1, 0.45, None, None, 'lowpass=f=2000')])
# 26 — a sombra cresce; a vaca (abafada, longe) e o golpe
evs(ri1, [(VACA - 3.2, 0.25, None, None, 'afade=t=in:d=1')])
evs(vaca, [(WF(261) + 0.02, 1.1, None, None, 'lowpass=f=1200,aecho=0.8:0.8:300:0.4')])
evs(boom, [(WF(261) + 0.55, 0.4, None, None, '')])
# 28 — 1 s de silêncio e um sino toca sozinho lá fora (o oitavo?)
evs(sino, [(SINO_FINAL, 3.0, 0.4, 2.2, GRAVE + ',aecho=0.8:0.85:350|700:0.4|0.25,afade=t=out:st=0.45:d=0.4')])
for src, lista in PEND.items():
    if not lista: continue
    for nome, it in zip(uso(src, len(lista)), lista): mix.append(ev(nome, *it))
# --- mistura: trilha e efeitos abaixam sob a voz; silêncio total no plano 16 (corte seco) ---
CORTE = f"volume='if(between(t,{SIL:.3f},{VAZIA:.3f}),0,1)':eval=frame"
f.append(f"[{voz}]apad,atrim=0:{DUR},aformat=channel_layouts=stereo,asplit=2[vz][vk]")
f.append(''.join(mix) + f'amix=inputs={len(mix)}:normalize=0,apad,atrim=0:{DUR}[fx]')
f.append(f"[dro][fx]amix=inputs=2:normalize=0,aformat=channel_layouts=stereo,equalizer=f=770:t=q:w=1.5:g=-14:enable='between(t,{NUM[-1] + 0.5:.3f},{FLOR + 0.45:.3f})'[bed]")   # tom de ~770 Hz que cobria o "Sem"
f.append('[bed][vk]sidechaincompress=threshold=0.1:ratio=2.5:attack=60:release=700:knee=4[duck0]')
f.append(f'[duck0]{CORTE}[duck]')
SO_FUNDO = os.environ.get('SO_FUNDO')   # diagnóstico: só o fundo (sem voz, sem normalizar)
if SO_FUNDO: f.append('[vz]volume=0[vz0]')
f.append(f'[duck][{"vz0" if SO_FUNDO else "vz"}]amix=inputs=2:normalize=0,aresample=192000,alimiter=limit=0.45:attack=2:release=60:level=disabled,aresample=48000[s]')
out, pre = os.path.join(A, 'mix.wav'), os.path.join(A, 'mix_pre.wav')
subprocess.run(['ffmpeg', '-y', '-v', 'error', *ins, '-filter_complex', ';'.join(f), '-map', '[s]', '-ar', '48000', '-ac', '2', pre], check=True)
if SO_FUNDO: os.replace(pre, SO_FUNDO); raise SystemExit(0)
r = subprocess.run(['ffmpeg', '-hide_banner', '-i', pre, '-af', 'loudnorm=I=-14:TP=-2:LRA=11:print_format=json', '-f', 'null', '-'], capture_output=True, text=True).stderr
m = json.loads(r[r.rindex('{'):r.rindex('}') + 1])
ln = f"loudnorm=I=-14:TP=-2:LRA=11:measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}:measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true"
r2 = subprocess.run(['ffmpeg', '-y', '-hide_banner', '-i', pre, '-af', ln + ':print_format=json', '-ar', '48000', out], capture_output=True, text=True, check=True).stderr; os.remove(pre)
m2 = json.loads(r2[r2.rindex('{'):r2.rindex('}') + 1]); print('normalização:', m2['normalization_type'], 'saída', m2['output_i'], 'LUFS')
print('ok', out, 'dur', DUR)
