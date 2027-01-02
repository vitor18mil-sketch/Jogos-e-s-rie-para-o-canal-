#!/bin/sh
# Som do piloto (56 s). Só gravações reais CC0/PD + pacote do canal. Voz do CapCut entra em 0.3 s, normalizada a -14 LUFS.
cd "$(dirname "$0")/../.." && S=sons && P=producao/sobreviver-01-corpo-seco && D=56
ffmpeg -y -loglevel error -i "$P/narracao_bruta.wav" -af "loudnorm=I=-14:TP=-1.5:LRA=11,adelay=300|300,apad=whole_dur=$D" -ar 48000 -ac 1 "$P/voz_norm.wav"
ffmpeg -y -loglevel error \
 -i "$S/05_corpo_seco_freesound_CC0/268962_Cicada_Insects_8_26_13_8_06_PM_wav.mp3" \
 -i "$S/01_gravacoes_reais_PD-CC0/vento_uivando_CC0.mp3" \
 -i "$S/03_freesound_CC0_preview/drone_tensao_terror_CC0_freesound.mp3" \
 -i "$S/05_corpo_seco_freesound_CC0/218304_01-21_Footsteps__sneakers_on_gravel_and_leaves_wav.mp3" \
 -i "$S/04_seus_sons_ja_prontos/sfx_universo_carimbo_1_pesado.mp3" \
 -i "$S/06_piloto_freesound_CC0/22440_Single_Heartbeat_Clean_HQ_BeatSmith_wav.mp3" \
 -i "$S/06_piloto_freesound_CC0/260554_Basic_Fire_whoosh.mp3" \
 -i "$S/03_freesound_CC0_preview/estalo_galho_3_CC0_freesound.mp3" \
 -i "$S/03_freesound_CC0_preview/rachadura_madeira_1_CC0_freesound.mp3" \
 -i "$S/01_gravacoes_reais_PD-CC0/estalos_ossos_madeira_fogo_PD.mp3" \
 -i "$S/04_seus_sons_ja_prontos/sfx_universo_carimbo_2_medio.mp3" \
 -i "$S/04_seus_sons_ja_prontos/sfx_universo_stinger_3_sino_grave.mp3" \
 -i "$P/voz_norm.wav" \
 -filter_complex "\
[0:a]aloop=loop=-1:size=2e6,atrim=0:7.2,asetpts=PTS-STARTPTS,volume='if(between(t,1.0,1.5),0,0.8)':eval=frame,afade=t=out:st=6.9:d=0.15[grilos];\
[1:a]aloop=loop=-1:size=2e6,atrim=0:$D,asetpts=PTS-STARTPTS,volume=0.22[vento];\
[1:a]atrim=20:23.5,asetpts=PTS-STARTPTS,lowpass=f=700,volume=1.4,afade=t=in:d=0.4,afade=t=out:st=2.8:d=0.6,adelay=23000|23000[sussurro];\
[2:a]aloop=loop=-1:size=2e6,atrim=0:$D,asetpts=PTS-STARTPTS,volume='0.45*(1-0.9*min(max((t-35.8)/2,0),1)*lt(t,43.3))*(if(between(t,43.3,49.9),0.55,1))*(1-min(max((t-54.5)/1.4,0),1))':eval=frame[drone];\
[3:a]atrim=0.45:1.1,asetpts=PTS-STARTPTS,asplit=5[s1][s2][s3][s4][s5];\
[s1]volume=1.6,adelay=4300|4300[p1];[s2]volume=1.6,adelay=4900|4900[p2];[s3]volume=1.6,adelay=5500|5500[p3];[s4]volume=2.4,adelay=29700|29700[p4];[s5]volume=2.4,adelay=30450|30450[p5];\
[4:a]asplit=4[k1][k2][k3][k4];[k1]adelay=8860|8860[c1];[k2]adelay=17940|17940[c2];[k3]adelay=26800|26800[c3];[k4]adelay=33950|33950[c4];\
[10:a]volume=0.9,asplit=3[m1][m2][m3];[m1]adelay=43340|43340[n1];[m2]adelay=45260|45260[n2];[m3]adelay=47240|47240[n3];\
[5:a]volume=1.6,asplit=3[h1][h2][h3];[h1]adelay=29500|29500[co1];[h2]adelay=30500|30500[co2];[h3]adelay=31500|31500[co3];\
[6:a]atrim=0:2.5,asetpts=PTS-STARTPTS,volume=1.4,adelay=31700|31700[chama];\
[7:a]volume=0.8,asplit=4[e1][e2][e3][e4];[e1]adelay=11000|11000[g1];[e2]adelay=15000|15000[g2];[e3]adelay=30450|30450[g3];[e4]volume=0.6,adelay=53600|53600[g4];\
[8:a]asplit=3[r1][r2][r3];[r1]volume=0.9,adelay=5000|5000[ra1];[r2]volume=0.8,asetrate=48000*0.7,aresample=48000,adelay=34000|34000[ra2];[r3]volume=1.4,asetrate=48000*0.75,aresample=48000,adelay=39800|39800[ra3];\
[9:a]atrim=10:13.3,asetpts=PTS-STARTPTS,afade=t=in:d=0.3,afade=t=out:st=3.0:d=0.3,volume=1.2,adelay=23000|23000[vib];\
[11:a]volume=0.6,adelay=41300|41300[sino];\
[grilos][vento][sussurro][drone][p1][p2][p3][p4][p5][c1][c2][c3][c4][n1][n2][n3][co1][co2][co3][chama][g1][g2][g3][g4][ra1][ra2][ra3][vib][sino]amix=inputs=29:normalize=0,atrim=0:$D,volume='if(between(t,42.45,43.3),0,1)':eval=frame[bgraw];\
[12:a]asplit=2[v][sc];[bgraw][sc]sidechaincompress=threshold=0.03:ratio=5:attack=20:release=300[bg];\
[bg][v]amix=inputs=2:normalize=0:weights=0.7 1.0,atrim=0:$D,alimiter=limit=0.89,loudnorm=I=-14:TP=-1.5:LRA=11,volume=1.0dB,alimiter=limit=0.89:level=false,afade=t=out:st=55.3:d=0.7[out]" \
 -map "[out]" -ar 48000 -ac 2 "$P/som.wav"
