#!/bin/sh
# Som comum dos testes de estilo (10 s). Só gravações reais CC0/PD e sons do pacote do canal.
cd "$(dirname "$0")/.." && S=sons
ffmpeg -y -loglevel error \
 -i "$S/05_corpo_seco_freesound_CC0/268962_Cicada_Insects_8_26_13_8_06_PM_wav.mp3" \
 -i "$S/01_gravacoes_reais_PD-CC0/vento_uivando_CC0.mp3" \
 -i "$S/03_freesound_CC0_preview/drone_tensao_terror_CC0_freesound.mp3" \
 -i "$S/01_gravacoes_reais_PD-CC0/estalos_ossos_madeira_fogo_PD.mp3" \
 -i "$S/03_freesound_CC0_preview/rachadura_madeira_1_CC0_freesound.mp3" \
 -i "$S/03_freesound_CC0_preview/estalo_galho_3_CC0_freesound.mp3" \
 -i "$S/04_seus_sons_ja_prontos/sfx_universo_stinger_2_cordas_agudas.mp3" \
 -i "$S/04_seus_sons_ja_prontos/sfx_universo_foto_3_bater_na_mesa.mp3" \
 -i "$S/04_seus_sons_ja_prontos/sfx_universo_riser_2_sub_grave_2s.mp3" \
 -filter_complex "\
[0:a]atrim=0:3,afade=t=out:st=2.45:d=0.08,volume=0.9[a0];\
[1:a]atrim=5:15,asetpts=PTS-STARTPTS,volume=0.35,afade=t=out:st=9.3:d=0.4[a1];\
[2:a]atrim=0:7,asetpts=PTS-STARTPTS,afade=t=in:d=2.5,volume=0.8,adelay=2800|2800[a2];\
[3:a]atrim=10:14,asetpts=PTS-STARTPTS,afade=t=in:d=0.3,afade=t=out:st=3.6:d=0.4,volume=1.2,adelay=3200|3200[a3];\
[4:a]atrim=0:2.5,asetpts=PTS-STARTPTS,volume=1.1,adelay=4300|4300[a4];\
[5:a]asplit=5[o1][o2][o3][o4][o5];\
[o1]adelay=7000|7000[b1];[o2]adelay=7300|7300[b2];[o3]adelay=7600|7600[b3];[o4]adelay=7900|7900[b4];[o5]adelay=8200|8200[b5];\
[6:a]volume=0.9,adelay=8550|8550[a6];\
[7:a]volume=1.3,adelay=9400|9400[a7];\
[8:a]volume=0.9,adelay=5000|5000[a8];\
[a0][a1][a2][a3][a4][b1][b2][b3][b4][b5][a6][a7][a8]amix=inputs=13:normalize=0,atrim=0:10,alimiter=limit=0.9,loudnorm=I=-14:TP=-1.5[out]" \
 -map "[out]" -ar 48000 -ac 2 testes-estilos/som.wav
