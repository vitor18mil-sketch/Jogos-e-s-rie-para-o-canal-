#!/bin/sh
# Som do piloto (57 s). Só gravações reais CC0/PD + pacote do canal. Voz do CapCut entra em 0.3 s, normalizada a -14 LUFS.
cd "$(dirname "$0")/../.." && S=sons && P=producao/sobreviver-01-corpo-seco
ffmpeg -y -loglevel error -i "$P/narracao_bruta.wav" -af "loudnorm=I=-14:TP=-1.5:LRA=11,adelay=300|300,apad=whole_dur=57" -ar 48000 -ac 1 "$P/voz_norm.wav"
ffmpeg -y -loglevel error \
 -i "$S/05_corpo_seco_freesound_CC0/268962_Cicada_Insects_8_26_13_8_06_PM_wav.mp3" \
 -i "$S/01_gravacoes_reais_PD-CC0/vento_uivando_CC0.mp3" \
 -i "$S/03_freesound_CC0_preview/drone_tensao_terror_CC0_freesound.mp3" \
 -i "$S/05_corpo_seco_freesound_CC0/218304_01-21_Footsteps__sneakers_on_gravel_and_leaves_wav.mp3" \
 -i "$S/04_seus_sons_ja_prontos/sfx_universo_carimbo_1_pesado.mp3" \
 -i "$S/06_piloto_freesound_CC0/22440_Single_Heartbeat_Clean_HQ_BeatSmith_wav.mp3" \
 -i "$S/06_piloto_freesound_CC0/260554_Basic_Fire_whoosh.mp3" \
 -i "$S/03_freesound_CC0_preview/estalo_galho_3_CC0_freesound.mp3" \
 -i "$P/voz_norm.wav" \
 -filter_complex "\
[0:a]atrim=0:3.8,asetpts=PTS-STARTPTS,volume='if(between(t,1.0,1.5),0,0.8)':eval=frame,afade=t=out:st=3.5:d=0.3[grilos];\
[1:a]aloop=loop=-1:size=2e6,atrim=0:57,asetpts=PTS-STARTPTS,volume=0.22[vento];\
[2:a]aloop=loop=-1:size=2e6,atrim=0:57,asetpts=PTS-STARTPTS,volume=0.45[drone];\
[3:a]atrim=0.45:1.1,asetpts=PTS-STARTPTS,volume=2.4,asplit=2[p1][p2];[p1]adelay=29700|29700[q1];[p2]adelay=30450|30450[q2];\
[4:a]volume=1.0,adelay=26800|26800[carimbo];\
[5:a]volume=1.6,asplit=3[h1][h2][h3];[h1]adelay=29500|29500[c1];[h2]adelay=30500|30500[c2];[h3]adelay=31500|31500[c3];\
[6:a]atrim=0:2.5,asetpts=PTS-STARTPTS,volume=1.4,adelay=31700|31700[chama];\
[7:a]volume=0.7,adelay=30450|30450[galho];\
[grilos][vento][drone][q1][q2][carimbo][c1][c2][c3][chama][galho]amix=inputs=11:normalize=0,atrim=0:57[bgraw];\
[8:a]asplit=2[v][sc];[bgraw][sc]sidechaincompress=threshold=0.03:ratio=5:attack=20:release=300[bg];\
[bg][v]amix=inputs=2:normalize=0:weights=0.7 1.0,atrim=0:57,alimiter=limit=0.89[out]" \
 -map "[out]" -ar 48000 -ac 2 "$P/som.wav"
